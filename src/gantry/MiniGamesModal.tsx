import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flame, Play, RotateCcw, ShieldCheck, X, Zap } from 'lucide-react';
import { MiniGameId } from './types';

interface MiniGamesModalProps {
  initialGame: MiniGameId;
  completed: MiniGameId[];
  onComplete: (id: MiniGameId) => void;
  onClose: () => void;
}

const GAME_META: { id: MiniGameId; code: string; title: string }[] = [
  { id: 'thermal-pid', code: 'NLK', title: 'Thermal PID' },
  { id: 'fsae-apex', code: 'FSAE', title: 'Apex & Thermal' },
  { id: 'airbag-qc', code: 'TMMC', title: 'Airbag QC' },
  { id: 'weld-doe', code: 'NSWD', title: 'Weld DOE' },
];

/* ---------------- 1. Neuralink — Thermal Chamber PID Tuner ---------------- */
function ThermalPidGame({ onWin }: { onWin: () => void }) {
  const [kp, setKp] = useState(1.2);
  const [ki, setKi] = useState(0.25);
  const [tim, setTim] = useState<'air' | 'pad' | 'paste'>('air');
  const [running, setRunning] = useState(true);
  const [status, setStatus] = useState<'tuning' | 'won'>('tuning');
  const [temp, setTemp] = useState(34.2);
  const [holdSec, setHoldSec] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const paramsRef = useRef({ kp, ki, tim, running });
  paramsRef.current = { kp, ki, tim, running };

  useEffect(() => {
    let t = 34.2;
    let integral = 0;
    let hold = 0;
    let won = false;
    const hist: number[] = Array(110).fill(34.2);
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const { kp: p, ki: i, tim: m, running: run } = paramsRef.current;

      if (run) {
        const err = 37.0 - t;
        integral = Math.max(-18, Math.min(18, integral + err * dt));
        const conductance = m === 'paste' ? 1.0 : m === 'pad' ? 0.72 : 0.42;
        const drive = (p * err + i * integral) * conductance;
        const ambientLoss = (t - 28.0) * 0.14;
        const noise = Math.sin(now * 0.008) * 0.04;
        t += (drive - ambientLoss) * dt * 2.1 + noise * dt;
        t = Math.max(29, Math.min(43, t));

        hist.push(t);
        if (hist.length > 110) hist.shift();

        if (Math.abs(t - 37.0) <= 0.2) {
          hold += dt;
          if (hold >= 2.5 && !won) {
            won = true;
            setStatus('won');
            onWin();
          }
        } else {
          hold = Math.max(0, hold - dt * 0.8);
        }
        setTemp(t);
        setHoldSec(Math.min(2.5, hold));
      }

      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext('2d');
        if (ctx) {
          const w = cv.width;
          const h = cv.height;
          ctx.fillStyle = '#0b0e13';
          ctx.fillRect(0, 0, w, h);

          const mapY = (v: number) => h - ((v - 32) / 9) * h;

          // +/- 0.2 C target band
          ctx.fillStyle = 'rgba(104, 184, 142, 0.16)';
          ctx.fillRect(0, mapY(37.2), w, mapY(36.8) - mapY(37.2));
          ctx.strokeStyle = 'rgba(104, 184, 142, 0.7)';
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(0, mapY(37.0));
          ctx.lineTo(w, mapY(37.0));
          ctx.stroke();
          ctx.setLineDash([]);

          // Grid
          ctx.strokeStyle = 'rgba(255,255,255,0.06)';
          [34, 36, 38, 40].forEach((val) => {
            ctx.beginPath();
            ctx.moveTo(0, mapY(val));
            ctx.lineTo(w, mapY(val));
            ctx.stroke();
            ctx.fillStyle = 'rgba(161,167,177,0.5)';
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText(`${val}°C`, 8, mapY(val) - 4);
          });

          // Curve
          ctx.strokeStyle = Math.abs(t - 37.0) <= 0.2 ? '#68b88e' : '#69b0bf';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          hist.forEach((v, idx) => {
            const x = (idx / (hist.length - 1)) * w;
            const y = mapY(v);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();

          ctx.fillStyle = '#e5e8ee';
          ctx.font = '12px "JetBrains Mono", monospace';
          ctx.fillText('TARGET 37.0 ± 0.2 °C', w - 165, mapY(37.0) - 8);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onWin]);

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
        Tune <strong style={{ color: 'var(--ink-primary)' }}>Kp</strong>, <strong style={{ color: 'var(--ink-primary)' }}>Ki</strong>, and the <strong style={{ color: 'var(--ink-primary)' }}>TIM stack</strong> to hold the mock implant inside <span className="mono">37.0 ± 0.2 °C</span> for 2.5 seconds.
      </p>

      <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-hairline)' }}>
        <canvas ref={canvasRef} width={660} height={220} style={{ width: '100%', height: 'auto', display: 'block' }} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }} className="mono">
        <span style={{ fontSize: '0.88rem', color: Math.abs(temp - 37.0) <= 0.2 ? '#68b88e' : 'var(--ink-primary)' }}>
          LIVE: {temp.toFixed(2)} °C (Δ {(temp - 37.0 >= 0 ? '+' : '') + (temp - 37.0).toFixed(2)} °C)
        </span>
        <span style={{ fontSize: '0.85rem', color: status === 'won' ? 'var(--accent)' : 'var(--ink-muted)' }}>
          {status === 'won' ? 'Validated · Model matched within 0.2 °C' : `Lock hold: ${holdSec.toFixed(1)} / 2.5 s`}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.9rem' }}>
        <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          <span>Kp Gain: <span className="mono">{kp.toFixed(2)}</span></span>
          <input type="range" min={0.4} max={4.5} step={0.1} value={kp} onChange={(e) => setKp(parseFloat(e.target.value))} />
        </label>
        <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          <span>Ki Integral: <span className="mono">{ki.toFixed(2)}</span></span>
          <input type="range" min={0.0} max={1.5} step={0.05} value={ki} onChange={(e) => setKi(parseFloat(e.target.value))} />
        </label>
        <div style={{ display: 'grid', gap: '0.3rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          <span>TIM Interface</span>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {(['air', 'pad', 'paste'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                className={`gantry-icon-btn${tim === opt ? ' is-active' : ''}`}
                style={{ textTransform: 'uppercase' }}
                onClick={() => setTim(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem' }}>
        <button type="button" className="btn btn-secondary" onClick={() => setRunning((r) => !r)}>
          {running ? 'Pause loop' : 'Resume loop'}
        </button>
      </div>
    </div>
  );
}

/* ---------------- 2. UW Formula Electric — Apex & Thermal Limit ---------------- */
function FsaeApexGame({ onWin }: { onWin: () => void }) {
  const [phase, setPhase] = useState<'ready' | 'running' | 'won' | 'overheat'>('ready');
  const [progress, setProgress] = useState(0);
  const [uprightC, setUprightC] = useState(52);
  const [peakG, setPeakG] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef({ left: false, right: false, brake: false });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') inputRef.current.right = true;
      if (e.key === ' ') inputRef.current.brake = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') inputRef.current.right = false;
      if (e.key === ' ') inputRef.current.brake = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'running') return;
    let carX = 0; // -1 .. 1 relative to track center
    let dist = 0; // 0 .. 100
    let temp = 52;
    let bestG = 0;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { left, right, brake } = inputRef.current;

      const steer = (right ? 1 : 0) - (left ? 1 : 0);
      carX = Math.max(-1.05, Math.min(1.05, carX + steer * dt * 2.1));

      const curve = Math.sin(dist * 0.145) * 0.65;
      const offLine = Math.abs(carX - curve);
      const speed = brake ? 10 : offLine < 0.28 ? 16.5 : 11.5;
      dist = Math.min(100, dist + speed * dt);

      const latG = brake ? 0.6 : Math.abs(curve) * 2.1 + (offLine < 0.25 ? 0.35 : 0);
      bestG = Math.max(bestG, latG);

      // Rotor soak warms upright under braking; airflow cools it down when off brakes on line
      if (brake) temp += 28 * dt;
      else if (offLine > 0.45) temp += 10 * dt;
      else temp -= 8 * dt;
      temp = Math.max(48, temp);

      setProgress(dist);
      setUprightC(temp);
      setPeakG(bestG);

      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext('2d');
        if (ctx) {
          const w = cv.width;
          const h = cv.height;
          ctx.fillStyle = '#0c0f14';
          ctx.fillRect(0, 0, w, h);

          // Draw rolling track ribbon ahead
          const rows = 26;
          for (let i = 0; i < rows; i++) {
            const dRow = dist + (i / rows) * 26;
            const cRow = Math.sin(dRow * 0.145) * 0.65;
            const y = h - (i / rows) * h;
            const cx = w * 0.5 + cRow * w * 0.24;
            const rw = w * 0.36;
            ctx.fillStyle = i % 2 === 0 ? '#1d222b' : '#181c24';
            ctx.fillRect(cx - rw / 2, y - h / rows - 1, rw, h / rows + 2);
            // Ideal line (brass)
            ctx.fillStyle = 'rgba(214, 168, 79, 0.35)';
            ctx.fillRect(cx - 2, y - h / rows, 4, h / rows + 1);
            // Curbs
            ctx.fillStyle = i % 2 === 0 ? '#b85050' : '#dde0e6';
            ctx.fillRect(cx - rw / 2 - 8, y - h / rows, 8, h / rows + 1);
            ctx.fillRect(cx + rw / 2, y - h / rows, 8, h / rows + 1);
          }

          // Car sprite
          const px = w * 0.5 + carX * w * 0.24;
          const py = h - 42;
          ctx.fillStyle = '#d6a84f';
          ctx.fillRect(px - 10, py - 18, 20, 36);
          ctx.fillStyle = '#12151a';
          ctx.fillRect(px - 14, py - 13, 5, 9);
          ctx.fillRect(px + 9, py - 13, 5, 9);
          ctx.fillRect(px - 15, py + 5, 6, 11);
          ctx.fillRect(px + 9, py + 5, 6, 11);
        }
      }

      if (temp >= 100) {
        setPhase('overheat');
        return;
      }
      if (dist >= 100) {
        setPhase('won');
        onWin();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, onWin]);

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
        Steer along the brass apex line (<span className="mono">← / →</span> or buttons) to finish the sprint without overheating the 7075-T6 upright above <span className="mono">100 °C</span>.
      </p>

      <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-hairline)', position: 'relative' }}>
        <canvas ref={canvasRef} width={660} height={220} style={{ width: '100%', height: 'auto', display: 'block', backgroundColor: '#0c0f14' }} />
        {phase !== 'running' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(9,10,12,0.76)' }}>
            <div className="display" style={{ fontSize: '1.4rem' }}>
              {phase === 'ready' && 'Ready for autocross run'}
              {phase === 'won' && `Sector clear · Peak ${peakG.toFixed(2)} G`}
              {phase === 'overheat' && 'Upright thermal limit hit (>100 °C)'}
            </div>
            <button type="button" className="btn btn-primary" onClick={() => { setProgress(0); setUprightC(52); setPeakG(0); setPhase('running'); }}>
              <Play size={14} /> {phase === 'ready' ? 'Start run' : 'Run again'}
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.8rem' }}>
        <div className="mono" style={{ fontSize: '0.85rem', display: 'flex', gap: '1.1rem' }}>
          <span>DIST {Math.round(progress)}%</span>
          <span style={{ color: uprightC > 86 ? '#d47c7c' : '#68b88e' }}>
            <Flame size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> {uprightC.toFixed(0)} °C
          </span>
          <span>PEAK {peakG.toFixed(2)} G</span>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button
            type="button"
            className="gantry-icon-btn"
            onPointerDown={() => { inputRef.current.left = true; }}
            onPointerUp={() => { inputRef.current.left = false; }}
            onPointerLeave={() => { inputRef.current.left = false; }}
          >
            ← Left
          </button>
          <button
            type="button"
            className="gantry-icon-btn"
            onPointerDown={() => { inputRef.current.brake = true; }}
            onPointerUp={() => { inputRef.current.brake = false; }}
            onPointerLeave={() => { inputRef.current.brake = false; }}
          >
            Brake
          </button>
          <button
            type="button"
            className="gantry-icon-btn"
            onPointerDown={() => { inputRef.current.right = true; }}
            onPointerUp={() => { inputRef.current.right = false; }}
            onPointerLeave={() => { inputRef.current.right = false; }}
          >
            Right →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3. Toyota TMMC — Airbag Poka-Yoke QC ---------------- */
interface QcPanel {
  id: number;
  microOk: boolean;
  proxOk: boolean;
  clipSeated: boolean;
  faulty: boolean;
}

function makeQcQueue(): QcPanel[] {
  const templates = [
    { microOk: true, proxOk: true, clipSeated: true },
    { microOk: false, proxOk: true, clipSeated: true },
    { microOk: true, proxOk: true, clipSeated: true },
    { microOk: true, proxOk: false, clipSeated: true },
    { microOk: true, proxOk: true, clipSeated: false },
    { microOk: true, proxOk: true, clipSeated: true },
    { microOk: false, proxOk: false, clipSeated: true },
    { microOk: true, proxOk: true, clipSeated: true },
  ];
  return templates.map((t, i) => ({
    id: i + 1,
    ...t,
    faulty: !(t.microOk && t.proxOk && t.clipSeated),
  }));
}

function AirbagQcGame({ onWin }: { onWin: () => void }) {
  const [queue, setQueue] = useState<QcPanel[]>(() => makeQcQueue());
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  const curr = queue[idx];

  const decide = (flagFault: boolean) => {
    if (done) return;
    const isRight = flagFault === curr.faulty;
    const nextCorrect = correct + (isRight ? 1 : 0);
    setCorrect(nextCorrect);
    if (idx + 1 >= queue.length) {
      setDone(true);
      if (nextCorrect === queue.length) onWin();
    } else {
      setIdx(idx + 1);
    }
  };

  const reset = () => {
    setQueue(makeQcQueue());
    setIdx(0);
    setCorrect(0);
    setDone(false);
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
        Inspect each incoming 2026 RAV4 knee-panel harness sensor check. Flag any panel with a failed switch, proximity sensor, or unseated clip to hit <span className="mono">100%</span> detection.
      </p>

      {!done ? (
        <div style={{ padding: '1.35rem', borderRadius: '10px', border: '1px solid var(--border-strong)', backgroundColor: '#0c0f14', display: 'grid', gap: '1rem' }}>
          <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            <span>PANEL #{curr.id} / {queue.length}</span>
            <span>SCORE: {correct}/{idx}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.75rem' }}>
            {[
              { label: 'Microswitch', ok: curr.microOk },
              { label: 'Mag Proximity', ok: curr.proxOk },
              { label: 'Clip Latch', ok: curr.clipSeated },
            ].map((s) => (
              <div
                key={s.label}
                style={{
                  padding: '0.9rem 0.7rem',
                  borderRadius: '7px',
                  border: `1px solid ${s.ok ? 'rgba(104,184,142,0.45)' : 'rgba(212,124,124,0.65)'}`,
                  backgroundColor: s.ok ? 'rgba(104,184,142,0.08)' : 'rgba(212,124,124,0.12)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginBottom: '0.25rem' }}>{s.label}</div>
                <div className="mono" style={{ fontSize: '0.9rem', color: s.ok ? '#68b88e' : '#df8989', fontWeight: 600 }}>
                  {s.ok ? 'HIGH' : 'OPEN'}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => decide(false)}>
              <ShieldCheck size={15} /> Pass panel
            </button>
            <button type="button" className="btn btn-accent" onClick={() => decide(true)}>
              <Zap size={15} /> Flag fault (Andon)
            </button>
          </div>
        </div>
      ) : (
        <div style={{ padding: '1.6rem', borderRadius: '10px', border: '1px solid var(--border-strong)', backgroundColor: '#0c0f14', textAlign: 'center', display: 'grid', gap: '0.75rem', justifyItems: 'center' }}>
          <div className="display" style={{ fontSize: '1.65rem' }}>
            {correct}/{queue.length} ({Math.round((correct / queue.length) * 100)}% detection)
          </div>
          <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
            {correct === queue.length
              ? 'Zero escaped defects — matches the real month-long TMMC trial result.'
              : 'One or more faults slipped past. Run the line check again for 100% detection.'}
          </p>
          <button type="button" className="btn btn-secondary" onClick={reset}>
            <RotateCcw size={14} /> Run batch again
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- 4. North Star — PVC Welder DOE Optimizer ---------------- */
function WeldDoeGame({ onWin }: { onWin: () => void }) {
  const [tempC, setTempC] = useState(255);
  const [bar, setBar] = useState(3.2);
  const [sec, setSec] = useState(42);
  const [result, setResult] = useState<{ strength: number; cycleCut: number; pass: boolean; note: string } | null>(null);

  const runTest = () => {
    // Sweet spot around 240-250 C, 3.8-4.5 bar, 24-28 s (<= -35% vs 42 s baseline)
    const tPenalty = Math.abs(tempC - 245) * 1.4;
    const pPenalty = Math.abs(bar - 4.1) * 18;
    const timeFactor = sec < 22 ? (22 - sec) * 5.2 : 0;
    const strength = Math.max(25, Math.min(100, Math.round(104 - tPenalty - pPenalty - timeFactor)));
    const cycleCut = Math.round(((42 - sec) / 42) * 100);
    const pass = strength >= 85 && cycleCut >= 34;

    let note = 'Balanced fusion and strong glass-fiber alignment across corner weld.';
    if (strength < 85 && sec < 23) note = 'Under-soaked weld: too fast for glass-filled PVC core fusion.';
    else if (strength < 85 && tempC > 258) note = 'Overheated melt zone: brittle squeeze-out lowered corner strength.';
    else if (strength < 85) note = 'Sub-optimal clamping pressure or temperature — adjust toward 245 °C / 4.1 bar.';
    else if (cycleCut < 34) note = 'Weld passed AAMA strength, but cycle time is still too slow (aim ≤ 27 s).';

    setResult({ strength, cycleCut, pass, note });
    if (pass) onWin();
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
        Baseline weld cycle is <span className="mono">42 s</span>. Tune PLC parameters to cut cycle time by <span className="mono">≥34%</span> (≤27 s) while holding AAMA corner strength <span className="mono">≥85%</span>.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.95rem', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-hairline)', backgroundColor: '#0c0f14' }}>
        <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          <span>Plate Temp: <span className="mono">{tempC} °C</span></span>
          <input type="range" min={215} max={275} step={1} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} />
        </label>
        <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          <span>Clamp Pressure: <span className="mono">{bar.toFixed(1)} bar</span></span>
          <input type="range" min={2.0} max={5.5} step={0.1} value={bar} onChange={(e) => setBar(Number(e.target.value))} />
        </label>
        <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          <span>Weld Time: <span className="mono">{sec} s</span></span>
          <input type="range" min={16} max={42} step={1} value={sec} onChange={(e) => setSec(Number(e.target.value))} />
        </label>
      </div>

      <button type="button" className="btn btn-primary" style={{ width: 'fit-content' }} onClick={runTest}>
        Run corner weld test
      </button>

      {result && (
        <div
          style={{
            padding: '1rem 1.15rem',
            borderRadius: '8px',
            border: `1px solid ${result.pass ? 'rgba(104,184,142,0.55)' : 'rgba(214,168,79,0.4)'}`,
            backgroundColor: result.pass ? 'rgba(104,184,142,0.08)' : 'rgba(255,255,255,0.025)',
            display: 'grid',
            gap: '0.35rem',
          }}
        >
          <div className="mono" style={{ fontSize: '0.9rem', color: result.pass ? '#68b88e' : 'var(--ink-primary)' }}>
            STRENGTH: {result.strength}% · CYCLE REDUCTION: {result.cycleCut}% {result.pass ? '— PASS' : ''}
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{result.note}</div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Modal Wrapper ---------------- */
export function MiniGamesModal({ initialGame, completed, onComplete, onClose }: MiniGamesModalProps) {
  const [active, setActive] = useState<MiniGameId>(initialGame);

  useEffect(() => {
    setActive(initialGame);
  }, [initialGame]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Engineering micro-challenges"
      onClick={onClose}
    >
      <div className="modal-panel" style={{ width: 'min(760px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Close mini-challenge" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent)', marginBottom: '0.35rem' }}>
          Interactive Engineering Bench · {completed.length}/4 cleared
        </div>
        <h3 className="display" style={{ fontSize: '1.6rem', marginBottom: '1rem', paddingRight: '2rem' }}>
          Project micro-challenges
        </h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.25rem' }}>
          {GAME_META.map((g) => {
            const done = completed.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                className={`cad-tab${active === g.id ? ' is-active' : ''}`}
                onClick={() => setActive(g.id)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                {done && <CheckCircle2 size={13} color="#68b88e" />}
                <span className="mono" style={{ fontSize: '0.74rem', opacity: 0.8 }}>{g.code}</span>
                <span>{g.title}</span>
              </button>
            );
          })}
        </div>

        {active === 'thermal-pid' && <ThermalPidGame onWin={() => onComplete('thermal-pid')} />}
        {active === 'fsae-apex' && <FsaeApexGame onWin={() => onComplete('fsae-apex')} />}
        {active === 'airbag-qc' && <AirbagQcGame onWin={() => onComplete('airbag-qc')} />}
        {active === 'weld-doe' && <WeldDoeGame onWin={() => onComplete('weld-doe')} />}
      </div>
    </div>
  );
}
