import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { gantryAudio } from './audio';
import { MiniGameId } from './types';

interface MiniGamesModalProps {
  initialGame: MiniGameId;
  completed: MiniGameId[];
  onComplete: (id: MiniGameId) => void;
  onClose: () => void;
}

type TimMode = 'air' | 'pad' | 'paste';

interface StageConfig {
  id: number;
  name: string;
  setpoint: number;
  ceilingActive: boolean;
  disturbPeriod: number; // 0 = disabled
  disturbDur: number;
  disturbPower: number; // °C/s
  hint: string;
}

const STAGES: StageConfig[] = [
  {
    id: 1,
    name: 'Cold Boot',
    setpoint: 37.0,
    ceilingActive: false,
    disturbPeriod: 0,
    disturbDur: 0,
    disturbPower: 0,
    hint: 'Reach 37.0 ± 0.2 °C and hold for 2.5 s. Switch TIM to Pad or Paste for faster heat transfer.',
  },
  {
    id: 2,
    name: 'Step Response',
    setpoint: 39.2,
    ceilingActive: true,
    disturbPeriod: 0,
    disturbDur: 0,
    disturbPower: 0,
    hint: 'Step up to 39.2 ± 0.2 °C without crossing the 41.5 °C ISO/FDA ceiling. Add Kd to damp overshoot.',
  },
  {
    id: 3,
    name: 'Chamber Airflow',
    setpoint: 36.8,
    ceilingActive: true,
    disturbPeriod: 3.2,
    disturbDur: 1.0,
    disturbPower: -2.2,
    hint: 'Hold 36.8 ± 0.2 °C through periodic cold airflow pulses. Bump Ki and use Paste TIM to recover fast.',
  },
];

const HOLD_TARGET = 2.5;
const CEILING_C = 41.5;
const BAND_C = 0.2;
const STORAGE_BEST = 'lukasothen_pid_best_v1';
const TIM_COUPLING: Record<TimMode, number> = {
  air: 0.75,
  pad: 1.45,
  paste: 2.4,
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** FLIR Ironbow-inspired color mapping from 30 °C (indigo) -> magenta -> amber -> 42 °C (white-hot). */
function ironbowColor(tempC: number): string {
  const u = clamp((tempC - 30) / 12, 0, 1);
  if (u < 0.28) {
    const k = u / 0.28;
    const r = Math.round(18 + k * 96);
    const g = Math.round(12 + k * 14);
    const b = Math.round(78 + k * 76);
    return `rgb(${r},${g},${b})`;
  }
  if (u < 0.56) {
    const k = (u - 0.28) / 0.28;
    const r = Math.round(114 + k * 116);
    const g = Math.round(26 + k * 54);
    const b = Math.round(154 - k * 94);
    return `rgb(${r},${g},${b})`;
  }
  if (u < 0.82) {
    const k = (u - 0.56) / 0.26;
    const r = Math.round(230 + k * 25);
    const g = Math.round(80 + k * 128);
    const b = Math.round(60 - k * 18);
    return `rgb(${r},${g},${b})`;
  }
  const k = (u - 0.82) / 0.18;
  const r = 255;
  const g = Math.round(208 + k * 47);
  const b = Math.round(42 + k * 195);
  return `rgb(${r},${g},${b})`;
}

function getRank(score: number): 'S' | 'A' | 'B' {
  if (score >= 2800) return 'S';
  if (score >= 1950) return 'A';
  return 'B';
}

interface TelemetrySnapshot {
  stageIdx: number;
  setpoint: number;
  temp: number;
  heaterTemp: number;
  pwm: number;
  hold: number;
  score: number;
  bestScore: number;
  faults: number;
  disturbing: boolean;
  faultFlash: number;
  stageBanner: string;
  complete: boolean;
  rank: 'S' | 'A' | 'B' | null;
}

export function MiniGamesModal({ completed, onComplete, onClose }: MiniGamesModalProps) {
  const [kp, setKp] = useState(1.2);
  const [ki, setKi] = useState(0.05);
  const [kd, setKd] = useState(0.0);
  const [tim, setTim] = useState<TimMode>('air');
  const [running, setRunning] = useState(true);
  const [runId, setRunId] = useState(0);

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BEST);
      const n = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  });

  const [ui, setUi] = useState<TelemetrySnapshot>({
    stageIdx: 0,
    setpoint: STAGES[0].setpoint,
    temp: 31.0,
    heaterTemp: 31.0,
    pwm: 0,
    hold: 0,
    score: 0,
    bestScore,
    faults: 0,
    disturbing: false,
    faultFlash: 0,
    stageBanner: '',
    complete: false,
    rank: null,
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paramsRef = useRef({ kp, ki, kd, tim, running });
  paramsRef.current = { kp, ki, kd, tim, running };

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const bestScoreRef = useRef(bestScore);
  bestScoreRef.current = bestScore;

  // Manual impulse queue for Sandbox / post-clear disturbance testing
  const manualPulseRef = useRef<{ power: number; ttl: number }>({ power: 0, ttl: 0 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    let tHeater = 31.0;
    let tImplant = 31.0;
    let prevTemp = 31.0;
    let dFiltered = 0;
    let integral = 0;
    let pwm = 0;

    let stageIdx = 0;
    let stageTime = 0;
    let stagePeakOvershoot = 0;
    let hold = 0;
    let score = 0;
    let faults = 0;
    let complete = false;
    let faultFlash = 0;
    let faultCooldown = 0;
    let stageBanner = '';
    let bannerTimer = 0;
    let tickAccum = 0;
    let disturbClock = 0;
    let uiAccum = 0;

    const histLen = 200;
    const hist: number[] = Array(histLen).fill(31.0);
    const spHist: number[] = Array(histLen).fill(STAGES[0].setpoint);
    const distHist: boolean[] = Array(histLen).fill(false);

    manualPulseRef.current = { power: 0, ttl: 0 };

    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const { kp: p, ki: iGain, kd: dGain, tim: m, running: isRunning } = paramsRef.current;
      const stage = STAGES[Math.min(stageIdx, STAGES.length - 1)];
      const setpoint = stage.setpoint;
      let disturbing = false;

      if (isRunning) {
        stageTime += dt;
        if (faultFlash > 0) faultFlash = Math.max(0, faultFlash - dt * 1.8);
        if (faultCooldown > 0) faultCooldown = Math.max(0, faultCooldown - dt);
        if (bannerTimer > 0) {
          bannerTimer -= dt;
          if (bannerTimer <= 0) stageBanner = '';
        }

        // Scheduled airflow disturbance on Stage 3
        let qDisturb = 0;
        if (stage.disturbPeriod > 0) {
          disturbClock = (disturbClock + dt) % stage.disturbPeriod;
          if (disturbClock >= stage.disturbPeriod - stage.disturbDur) {
            qDisturb += stage.disturbPower;
            disturbing = true;
          }
        }

        // Manual pulse (available anytime, especially after clearing all stages)
        if (manualPulseRef.current.ttl > 0) {
          qDisturb += manualPulseRef.current.power;
          manualPulseRef.current.ttl = Math.max(0, manualPulseRef.current.ttl - dt);
          disturbing = true;
        }

        // 2-substep 2nd-order thermal plant integration for crisp stability
        const subSteps = 2;
        const subDt = dt / subSteps;
        const kTim = TIM_COUPLING[m];

        for (let s = 0; s < subSteps; s++) {
          const err = setpoint - tImplant;
          const dTemp = (tImplant - prevTemp) / subDt;
          prevTemp = tImplant;
          dFiltered = dFiltered * 0.8 + dTemp * 0.2;

          const rawCmd = p * err + iGain * integral - dGain * dFiltered;
          pwm = clamp(rawCmd / 8.0, 0, 1);

          // Conditional anti-windup
          const unsaturated = pwm > 0 && pwm < 1;
          const drivesOut = (pwm >= 1 && err < 0) || (pwm <= 0 && err > 0);
          if (unsaturated || drivesOut) {
            integral = clamp(integral + err * subDt, -10, 14);
          }

          const coolImplant = (tImplant - 25.0) * 0.22;
          const coolHeater = (tHeater - 25.0) * 0.12;
          const qTransfer = kTim * (tHeater - tImplant);

          const dHeater = pwm * 18.0 - qTransfer * 0.8 - coolHeater;
          const dImplant = qTransfer - coolImplant + qDisturb;

          tHeater = clamp(tHeater + dHeater * subDt, 25.0, 65.0);
          tImplant = clamp(tImplant + dImplant * subDt, 25.0, 45.0);
        }

        hist.push(tImplant);
        hist.shift();
        spHist.push(setpoint);
        spHist.shift();
        distHist.push(disturbing);
        distHist.shift();

        if (!complete) {
          stagePeakOvershoot = Math.max(stagePeakOvershoot, tImplant - setpoint);

          // Safety ceiling fault check (Stage 2 & Stage 3)
          if (stage.ceilingActive && tImplant >= CEILING_C && faultCooldown <= 0) {
            faults += 1;
            score = Math.max(0, score - 150);
            hold = 0;
            faultFlash = 1;
            faultCooldown = 1.1;
            stageBanner = 'OVER-TEMP FAULT (-150)';
            bannerTimer = 1.4;
            gantryAudio.pidFault();
          }

          // Lock band check
          if (Math.abs(tImplant - setpoint) <= BAND_C) {
            hold = Math.min(HOLD_TARGET, hold + dt);
            tickAccum += dt;
            if (tickAccum >= 0.26) {
              tickAccum = 0;
              gantryAudio.pidTick(hold / HOLD_TARGET);
            }
            if (hold >= HOLD_TARGET) {
              const speedBonus = Math.round(clamp(16 - stageTime, 0, 16) * 28);
              const overshootPenalty = Math.round(clamp(stagePeakOvershoot - 0.35, 0, 4) * 65);
              const stagePts = Math.max(250, 750 + speedBonus - overshootPenalty);
              score += stagePts;
              hold = 0;
              stageTime = 0;
              stagePeakOvershoot = 0;
              disturbClock = 0;

              if (stageIdx + 1 >= STAGES.length) {
                complete = true;
                stageBanner = `RUN COMPLETE · +${stagePts}`;
                bannerTimer = 3.2;
                gantryAudio.pidStageClear();
                if (score > bestScoreRef.current) {
                  bestScoreRef.current = score;
                  setBestScore(score);
                  try {
                    localStorage.setItem(STORAGE_BEST, String(score));
                  } catch {
                    // Ignore storage errors
                  }
                }
                onCompleteRef.current('thermal-pid');
              } else {
                stageIdx += 1;
                stageBanner = `STAGE ${stageIdx} CLEAR · +${stagePts}`;
                bannerTimer = 1.8;
                gantryAudio.pidStageClear();
              }
            }
          } else {
            hold = Math.max(0, hold - dt * 0.65);
            tickAccum = 0;
          }
        }
      }

      // Render crisp 60fps arcade oscilloscope canvas
      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext('2d');
        if (ctx) {
          const w = cv.width;
          const h = cv.height;
          const padL = 44;
          const padR = 14;
          const padT = 18;
          const padB = 58;
          const plotW = w - padL - padR;
          const plotH = h - padT - padB;

          const minT = 29;
          const maxT = 43.2;
          const mapY = (v: number) => padT + ((maxT - v) / (maxT - minT)) * plotH;

          // Deep lab backdrop
          ctx.fillStyle = '#090c11';
          ctx.fillRect(0, 0, w, h);

          // Red flash border on fault
          if (faultFlash > 0) {
            ctx.fillStyle = `rgba(220, 68, 68, ${(faultFlash * 0.22).toFixed(3)})`;
            ctx.fillRect(0, 0, w, h);
          }

          // Disturbance shading behind trace
          for (let k = 0; k < histLen; k++) {
            if (distHist[k]) {
              const x = padL + (k / (histLen - 1)) * plotW;
              ctx.fillStyle = 'rgba(96, 178, 240, 0.14)';
              ctx.fillRect(x, padT, plotW / histLen + 1.5, plotH);
            }
          }

          // Horizontal temperature grid
          ctx.strokeStyle = 'rgba(255,255,255,0.065)';
          ctx.lineWidth = 1;
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          [30, 32, 34, 36, 38, 40, 42].forEach((val) => {
            const y = mapY(val);
            ctx.beginPath();
            ctx.moveTo(padL, y);
            ctx.lineTo(w - padR, y);
            ctx.stroke();
            ctx.fillStyle = 'rgba(161, 167, 177, 0.58)';
            ctx.fillText(`${val}°`, padL - 7, y);
          });

          // Target ±0.2 °C lock band
          const bandTop = mapY(setpoint + BAND_C);
          const bandBot = mapY(setpoint - BAND_C);
          ctx.fillStyle = 'rgba(104, 184, 142, 0.19)';
          ctx.fillRect(padL, bandTop, plotW, Math.max(4, bandBot - bandTop));
          ctx.strokeStyle = 'rgba(104, 184, 142, 0.78)';
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(padL, mapY(setpoint));
          ctx.lineTo(w - padR, mapY(setpoint));
          ctx.stroke();
          ctx.setLineDash([]);

          // 41.5 °C ISO/FDA safety ceiling line
          const ceilY = mapY(CEILING_C);
          ctx.strokeStyle = stage.ceilingActive
            ? 'rgba(235, 92, 92, 0.88)'
            : 'rgba(235, 92, 92, 0.35)';
          ctx.lineWidth = stage.ceilingActive ? 1.5 : 1;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(padL, ceilY);
          ctx.lineTo(w - padR, ceilY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = stage.ceilingActive
            ? 'rgba(248, 128, 128, 0.92)'
            : 'rgba(248, 128, 128, 0.45)';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          ctx.fillText(
            stage.ceilingActive ? 'SAFETY CEILING 41.5 °C' : 'CEILING 41.5 °C (ARMED STG 2)',
            w - padR - 4,
            ceilY - 3
          );

          // Setpoint history step line (subtle)
          ctx.strokeStyle = 'rgba(104, 184, 142, 0.3)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          spHist.forEach((val, idx) => {
            const x = padL + (idx / (histLen - 1)) * plotW;
            const y = mapY(val);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();

          // Live temperature trace colored by state
          const inBand = Math.abs(tImplant - setpoint) <= BAND_C;
          const hot = tImplant >= CEILING_C - 0.8;
          ctx.strokeStyle = hot ? '#ef6464' : inBand ? '#68b88e' : '#58b8d4';
          ctx.lineWidth = 2.6;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          hist.forEach((val, idx) => {
            const x = padL + (idx / (histLen - 1)) * plotW;
            const y = mapY(val);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();

          // Glowing current point marker
          const headX = padL + plotW;
          const headY = mapY(tImplant);
          ctx.fillStyle = hot ? '#ef6464' : inBand ? '#68b88e' : '#58b8d4';
          ctx.beginPath();
          ctx.arc(headX, headY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#090c11';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Active target tag
          ctx.fillStyle = '#e5e8ee';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          ctx.fillText(
            `TARGET ${setpoint.toFixed(1)} ± 0.2 °C`,
            padL + 6,
            Math.max(padT + 14, bandTop - 4)
          );

          // Active airflow pulse pill on canvas
          if (disturbing) {
            ctx.fillStyle = 'rgba(30, 88, 138, 0.85)';
            ctx.fillRect(padL + plotW - 142, padT + 6, 136, 20);
            ctx.strokeStyle = 'rgba(130, 205, 255, 0.85)';
            ctx.lineWidth = 1;
            ctx.strokeRect(padL + plotW - 142, padT + 6, 136, 20);
            ctx.fillStyle = '#e3f4ff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('AIRFLOW DISTURBANCE', padL + plotW - 74, padT + 16);
          }

          // Center arcade banner
          if (stageBanner) {
            ctx.save();
            ctx.font = '700 13px "JetBrains Mono", monospace';
            const bw = ctx.measureText(stageBanner).width + 30;
            const bx = padL + (plotW - bw) / 2;
            const by = padT + plotH * 0.16;
            const isFault = stageBanner.includes('FAULT');
            ctx.fillStyle = isFault ? 'rgba(92, 18, 18, 0.92)' : 'rgba(18, 52, 36, 0.92)';
            ctx.fillRect(bx, by, bw, 28);
            ctx.strokeStyle = isFault ? '#ef6464' : '#68b88e';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bx, by, bw, 28);
            ctx.fillStyle = '#f3f5f8';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(stageBanner, bx + bw / 2, by + 14);
            ctx.restore();
          }

          // Bottom telemetry strip: FLIR Ironbow block + PWM bar + Lock Charge bar
          const stripY = h - 46;
          ctx.fillStyle = '#0e131b';
          ctx.fillRect(0, stripY, w, 46);
          ctx.strokeStyle = 'rgba(255,255,255,0.08)';
          ctx.beginPath();
          ctx.moveTo(0, stripY);
          ctx.lineTo(w, stripY);
          ctx.stroke();

          // 1. Live FLIR Ironbow thermal block
          const irX = 16;
          const irY = stripY + 9;
          const irW = 48;
          const irH = 28;
          const irGrad = ctx.createRadialGradient(irX + irW / 2, irY + irH / 2, 2, irX + irW / 2, irY + irH / 2, 28);
          irGrad.addColorStop(0, ironbowColor(tImplant + 0.6));
          irGrad.addColorStop(1, ironbowColor(tImplant - 2.6));
          ctx.fillStyle = irGrad;
          ctx.fillRect(irX, irY, irW, irH);
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1;
          ctx.strokeRect(irX, irY, irW, irH);

          ctx.fillStyle = 'rgba(220,225,232,0.85)';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillText('FLIR IR', irX + irW + 10, stripY + 10);
          ctx.fillStyle = ironbowColor(Math.max(33.5, tImplant));
          ctx.font = '600 12px "JetBrains Mono", monospace';
          ctx.fillText(`${tImplant.toFixed(1)}°C`, irX + irW + 10, stripY + 23);

          // 2. Heater PWM % bar
          const pwmX = 174;
          const pwmW = 190;
          ctx.fillStyle = 'rgba(161,167,177,0.8)';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillText(`HEATER PWM  ${Math.round(pwm * 100)}%`, pwmX, stripY + 10);
          ctx.fillStyle = '#18202c';
          ctx.fillRect(pwmX, stripY + 25, pwmW, 11);
          const pwmGrad = ctx.createLinearGradient(pwmX, 0, pwmX + pwmW, 0);
          pwmGrad.addColorStop(0, '#4e9cb5');
          pwmGrad.addColorStop(0.65, '#d6a84f');
          pwmGrad.addColorStop(1, '#ef6464');
          ctx.fillStyle = pwmGrad;
          ctx.fillRect(pwmX, stripY + 25, pwmW * pwm, 11);
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          ctx.strokeRect(pwmX, stripY + 25, pwmW, 11);

          // 3. Lock Charge progress bar
          const lkX = 390;
          const lkW = w - lkX - 16;
          const lkFrac = complete ? 1 : hold / HOLD_TARGET;
          ctx.fillStyle = complete ? '#68b88e' : 'rgba(161,167,177,0.8)';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillText(
            complete ? 'LOCK VALIDATED · SANDBOX' : `LOCK HOLD  ${hold.toFixed(1)} / ${HOLD_TARGET.toFixed(1)} s`,
            lkX,
            stripY + 10
          );
          ctx.fillStyle = '#18202c';
          ctx.fillRect(lkX, stripY + 25, lkW, 11);
          ctx.fillStyle = complete ? '#68b88e' : inBand ? '#5cd494' : '#3a4a5e';
          ctx.fillRect(lkX, stripY + 25, lkW * lkFrac, 11);
          ctx.strokeStyle = inBand || complete ? 'rgba(104,184,142,0.7)' : 'rgba(255,255,255,0.14)';
          ctx.strokeRect(lkX, stripY + 25, lkW, 11);
        }
      }

      uiAccum += dt;
      if (uiAccum >= 0.06) {
        uiAccum = 0;
        setUi({
          stageIdx,
          setpoint,
          temp: tImplant,
          heaterTemp: tHeater,
          pwm,
          hold,
          score,
          bestScore: bestScoreRef.current,
          faults,
          disturbing,
          faultFlash,
          stageBanner,
          complete,
          rank: complete ? getRank(score) : null,
        });
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [runId]);

  const restartRun = () => {
    setKp(1.2);
    setKi(0.05);
    setKd(0.0);
    setTim('air');
    setRunning(true);
    setRunId((n) => n + 1);
  };

  const injectPulse = (power: number) => {
    manualPulseRef.current = { power, ttl: 0.95 };
  };

  const activeStage = STAGES[Math.min(ui.stageIdx, STAGES.length - 1)];
  const err = ui.temp - ui.setpoint;
  const inBand = Math.abs(err) <= BAND_C;
  const isClearedBefore = completed.includes('thermal-pid');

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Thermal Chamber PID Tuner"
      onClick={onClose}
    >
      <div className="modal-panel" style={{ width: 'min(780px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Close thermal PID tuner" onClick={onClose}>
          <X size={18} />
        </button>

        <div
          className="mono"
          style={{
            fontSize: '0.76rem',
            color: 'var(--accent)',
            marginBottom: '0.35rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
          }}
        >
          <Flame size={13} />
          <span>NLK · Thermal Chamber Bench</span>
          {(isClearedBefore || ui.complete) && (
            <span style={{ color: '#68b88e', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <CheckCircle2 size={12} /> Cleared
            </span>
          )}
        </div>

        <h3 className="display" style={{ fontSize: '1.6rem', marginBottom: '0.9rem', paddingRight: '2rem' }}>
          Arcade Thermal PID Tuner
        </h3>

        {/* Top Arcade Telemetry Strip */}
        <div
          className="mono"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))',
            gap: '0.5rem',
            marginBottom: '0.85rem',
            padding: '0.6rem 0.85rem',
            borderRadius: '8px',
            border: '1px solid var(--border-hairline)',
            backgroundColor: '#0c1016',
            fontSize: '0.78rem',
          }}
        >
          <div>
            <div style={{ color: 'var(--ink-muted)', fontSize: '0.68rem' }}>STAGE</div>
            <div style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
              {ui.complete ? '3/3 CLEAR' : `${activeStage.id}/3 · ${activeStage.name}`}
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--ink-muted)', fontSize: '0.68rem' }}>SCORE / BEST</div>
            <div style={{ color: 'var(--accent)', fontWeight: 600 }}>
              {ui.score} <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>/ {ui.bestScore}</span>
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--ink-muted)', fontSize: '0.68rem' }}>LIVE °C</div>
            <div style={{ color: inBand ? '#68b88e' : ui.temp >= CEILING_C - 0.8 ? '#ef6464' : '#58b8d4', fontWeight: 600 }}>
              {ui.temp.toFixed(2)} °C
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--ink-muted)', fontSize: '0.68rem' }}>Δ ERROR</div>
            <div style={{ color: inBand ? '#68b88e' : 'var(--ink-primary)', fontWeight: 600 }}>
              {(err >= 0 ? '+' : '') + err.toFixed(2)} °C
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--ink-muted)', fontSize: '0.68rem' }}>PWM</div>
            <div style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
              {Math.round(ui.pwm * 100)}%
            </div>
          </div>
        </div>

        {/* Live 60fps Oscilloscope Canvas */}
        <div
          style={{
            borderRadius: '9px',
            overflow: 'hidden',
            border: `1px solid ${ui.faultFlash > 0.2 ? 'rgba(239,100,100,0.85)' : 'var(--border-strong)'}`,
            marginBottom: '0.75rem',
          }}
        >
          <canvas
            ref={canvasRef}
            width={680}
            height={270}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        {/* Stage Objective or Complete Banner */}
        {ui.complete ? (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              border: '1px solid rgba(104, 184, 142, 0.5)',
              backgroundColor: 'rgba(104, 184, 142, 0.08)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
              marginBottom: '0.9rem',
            }}
          >
            <div style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
              All 3 chamber stages cleared · Score <strong className="mono">{ui.score}</strong> · Faults{' '}
              <strong className="mono">{ui.faults}</strong>
            </div>
            <span
              className="mono"
              style={{
                padding: '0.2rem 0.65rem',
                borderRadius: '999px',
                backgroundColor: 'rgba(214, 168, 79, 0.16)',
                border: '1px solid var(--accent)',
                color: 'var(--accent)',
                fontWeight: 700,
                fontSize: '0.84rem',
              }}
            >
              RANK {ui.rank}
            </span>
          </div>
        ) : (
          <p style={{ margin: '0 0 0.9rem', color: 'var(--ink-secondary)', fontSize: '0.88rem', lineHeight: 1.48 }}>
            <strong style={{ color: 'var(--ink-primary)' }}>Stage {activeStage.id} ({activeStage.name}):</strong>{' '}
            {activeStage.hint}
          </p>
        )}

        {/* Controls Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '0.85rem',
            padding: '0.9rem 1rem',
            borderRadius: '8px',
            border: '1px solid var(--border-hairline)',
            backgroundColor: '#0c0f14',
            marginBottom: '0.9rem',
          }}
        >
          <label style={{ display: 'grid', gap: '0.28rem', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            <span>
              Kp Proportional: <span className="mono" style={{ color: 'var(--ink-primary)' }}>{kp.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={0.0}
              max={6.0}
              step={0.1}
              value={kp}
              onChange={(e) => setKp(parseFloat(e.target.value))}
            />
          </label>
          <label style={{ display: 'grid', gap: '0.28rem', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            <span>
              Ki Integral: <span className="mono" style={{ color: 'var(--ink-primary)' }}>{ki.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0.0}
              max={2.0}
              step={0.05}
              value={ki}
              onChange={(e) => setKi(parseFloat(e.target.value))}
            />
          </label>
          <label style={{ display: 'grid', gap: '0.28rem', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            <span>
              Kd Derivative: <span className="mono" style={{ color: 'var(--ink-primary)' }}>{kd.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0.0}
              max={2.5}
              step={0.05}
              value={kd}
              onChange={(e) => setKd(parseFloat(e.target.value))}
            />
          </label>
          <div style={{ display: 'grid', gap: '0.28rem', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            <span>TIM Interface</span>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {(['air', 'pad', 'paste'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`gantry-icon-btn${tim === opt ? ' is-active' : ''}`}
                  style={{ textTransform: 'uppercase', flex: 1, justifyContent: 'center' }}
                  onClick={() => setTim(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={14} /> : <Play size={14} />}
            <span>{running ? 'Pause loop' : 'Resume loop'}</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={restartRun}>
            <RotateCcw size={14} />
            <span>Restart run</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => injectPulse(-2.6)}
            title="Inject a cold airflow disturbance pulse"
          >
            <Wind size={14} />
            <span>Cold pulse</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => injectPulse(2.6)}
            title="Inject a heat spike disturbance pulse"
          >
            <Thermometer size={14} />
            <span>Heat pulse</span>
          </button>
        </div>
      </div>
    </div>
  );
}
