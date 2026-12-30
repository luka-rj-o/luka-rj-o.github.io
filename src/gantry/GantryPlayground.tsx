import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Gamepad2,
  Home,
  Layers,
  Lock,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { gantryAudio } from './audio';
import {
  createInitialGantryState,
  getCarriageLoadG,
  getStackBlocks,
  getStackMass,
  handleCanvasClick,
  queueHome,
  resetTray,
  showToast,
  stepGantry,
  triggerManualGrabOrDrop,
} from './engine';
import { CanvasTransform, computeTransform, renderGantry, screenToMm } from './renderer';
import { BLOCK_SPECS, BlockId, GantryState, MAX_STACK, MiniGameId } from './types';
import { SECRET_TILES, SecretTile } from '../data/secrets';
import { SecretModal } from '../components/SecretModal';
import { OrgLogo } from '../components/OrgLogo';
import { MiniGamesModal } from './MiniGamesModal';
import { navigate } from '../router';

const STORAGE_GAMES = 'lukasothen_gantry_games_v1';

/** In-memory only so every fresh page load starts with all 4 Personal Vault tiles locked. */
let sessionUnlocked: string[] = [];

interface GantryPlaygroundProps {
  compact?: boolean;
}

export function GantryPlayground({ compact = false }: GantryPlaygroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<GantryState>(createInitialGantryState());
  const transformRef = useRef<CanvasTransform>({ ox: 0, oy: 0, scale: 1 });

  const [coords, setCoords] = useState({ x: 48, y: 22, z: 64, held: '' as string, loadG: 0 });
  const [scannedIds, setScannedIds] = useState<BlockId[]>([]);
  const [activeBlockId, setActiveBlockId] = useState<BlockId>('HUE');
  const [stackCount, setStackCount] = useState(0);
  const [stackMass, setStackMass] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<{ text: string; kind: 'info' | 'secret' } | null>(null);
  const [unlocked, setUnlocked] = useState<string[]>(() => [...sessionUnlocked]);
  const [completedGames, setCompletedGames] = useState<MiniGameId[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GAMES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((x) => x === 'thermal-pid') as MiniGameId[];
        }
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });
  const [openSecret, setOpenSecret] = useState<SecretTile | null>(null);
  const [openGame, setOpenGame] = useState<MiniGameId | null>(null);

  // Clear legacy persisted vault unlocks so prior visits never pre-unlock tiles
  useEffect(() => {
    try {
      localStorage.removeItem('lukasothen_gantry_unlocks_v2');
      localStorage.removeItem('lukasothen_gantry_unlocks_v1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const unlockRef = useRef<(id: string) => void>(() => {});
  unlockRef.current = (secretId: string) => {
    setUnlocked((prev) => {
      if (prev.includes(secretId)) return prev;
      const next = [...prev, secretId];
      sessionUnlocked = next;
      const tile = SECRET_TILES.find((t) => t.id === secretId);
      if (tile) {
        if (secretId === 'nema-tada') {
          gantryAudio.playNemaTaDa();
          showToast(stateRef.current, '♪ NEMA Ta-Da! Hue-Dini completion chime unlocked', 'secret');
        } else {
          gantryAudio.unlockChord();
          showToast(stateRef.current, `Vault unlocked: ${tile.title}`, 'secret');
        }
      }
      return next;
    });
  };

  const handleCompleteGame = (id: MiniGameId) => {
    setCompletedGames((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(STORAGE_GAMES, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const callbacks = {
      onScan: (id: BlockId) => {
        setActiveBlockId(id);
        setScannedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      },
      onUnlock: (id: string) => {
        unlockRef.current(id);
      },
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (openGame || openSecret) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        if (!compact || document.activeElement === canvasRef.current || stateRef.current.pointerMm) {
          e.preventDefault();
        } else {
          return;
        }
      }
      if (k === ' ' || k === 'e') {
        if (!compact || document.activeElement === canvasRef.current || stateRef.current.pointerMm) {
          triggerManualGrabOrDrop(stateRef.current, callbacks);
        }
      } else if (k === 'r') {
        if (!compact || document.activeElement === canvasRef.current || stateRef.current.pointerMm) {
          queueHome(stateRef.current);
        }
      } else if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        stateRef.current.keys.add(k);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    const frame = (ts: number) => {
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;

      const s = stateRef.current;
      stepGantry(s, dt, callbacks);

      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (canvas && wrap) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(240, wrap.clientWidth);
        const h = Math.max(200, wrap.clientHeight);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          transformRef.current = renderGantry(ctx, w, h, s, ts / 1000);
        } else {
          transformRef.current = computeTransform(w, h);
        }
      }

      uiAccum += dt;
      if (uiAccum >= 0.08) {
        uiAccum = 0;
        setCoords({
          x: Math.round(s.x),
          y: Math.round(s.y),
          z: Math.round(s.z),
          held: s.heldBlockId ?? '',
          loadG: getCarriageLoadG(s),
        });
        setStackCount(getStackBlocks(s).length);
        setStackMass(getStackMass(s));
        setToast(s.toast ? { text: s.toast.text, kind: s.toast.kind } : null);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [compact, openGame, openSecret]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.pointerMm = screenToMm(e.clientX - rect.left, e.clientY - rect.top, transformRef.current);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.focus();
    const rect = e.currentTarget.getBoundingClientRect();
    const mm = screenToMm(e.clientX - rect.left, e.clientY - rect.top, transformRef.current);
    stateRef.current.pointerMm = mm;
    handleCanvasClick(stateRef.current, mm.x, mm.y);
  };

  const toggleWireframe = () => {
    setWireframe((w) => {
      const next = !w;
      stateRef.current.wireframe = next;
      return next;
    });
  };

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      gantryAudio.muted = next;
      return next;
    });
  };

  const spec = BLOCK_SPECS[activeBlockId];
  const pidCleared = completedGames.includes('thermal-pid');
  const displayLoad = coords.loadG > 0 ? coords.loadG : stackMass;

  return (
    <>
      <div className="gantry-shell">
        <div className="gantry-stage-card">
          <div className="gantry-topbar">
            <div className="gantry-coords" aria-live="polite">
              <span>X <strong>{String(coords.x).padStart(3, '0')}</strong></span>
              <span>Y <strong>{String(coords.y).padStart(3, '0')}</strong></span>
              <span>Z <strong>{String(coords.z).padStart(2, '0')}</strong></span>
              <span style={{ color: coords.loadG > 0 ? '#e2a8d4' : 'var(--ink-secondary)' }}>
                LOAD <strong>{displayLoad.toFixed(1)} g</strong>
              </span>
            </div>

            <div className="gantry-toolbar">
              <button
                type="button"
                className="gantry-icon-btn"
                onClick={() => setOpenGame('thermal-pid')}
                title="Open Arcade Thermal PID Tuner"
              >
                {pidCleared ? <CheckCircle2 size={13} color="#68b88e" /> : <Gamepad2 size={13} />}
                PID Tuner
              </button>
              <button
                type="button"
                className={`gantry-icon-btn${wireframe ? ' is-active' : ''}`}
                onClick={toggleWireframe}
                title="Toggle CAD Wireframe view"
              >
                <Layers size={13} />
                CAD
              </button>
              <button
                type="button"
                className="gantry-icon-btn"
                onClick={() => queueHome(stateRef.current)}
                title="Home axes (R)"
              >
                <Home size={13} />
              </button>
              <button
                type="button"
                className="gantry-icon-btn"
                onClick={() => resetTray(stateRef.current)}
                title="Reset cubes"
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                className="gantry-icon-btn"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute gantry audio' : 'Mute gantry audio'}
              >
                {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
            </div>
          </div>

          <div ref={wrapRef} className="gantry-canvas-wrap">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              aria-label="Hue-Dini V3 single-arm cantilevered gantry. Click any cube to weigh it with the carriage load cell, then click the Target Plinth to inspect or stack."
              onPointerMove={handlePointerMove}
              onPointerLeave={() => {
                stateRef.current.pointerMm = null;
              }}
              onPointerDown={handlePointerDown}
            />
            {toast && (
              <div className="gantry-toast" role="status">
                {toast.kind === 'secret' && <Sparkles size={14} color="#d6a84f" />}
                <span>{toast.text}</span>
              </div>
            )}
          </div>

          <div className="gantry-bottombar">
            <span>Click a cube → click the Target Plinth to scan &amp; stack (WASD / Space / R)</span>
            <span className="mono" style={{ color: 'var(--ink-secondary)' }}>
              Scanned {scannedIds.length}/8 · Stack {stackCount}/{MAX_STACK}
            </span>
          </div>
        </div>

        <div className="gantry-side">
          <div className="gantry-panel">
            <div className="gantry-panel-head">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--ink-primary)' }}>
                <OrgLogo id={spec.id} size={17} />
                <span>TARGET READOUT</span>
              </span>
              <span style={{ color: 'var(--accent)' }}>{spec.code}</span>
            </div>

            <div className="gantry-readout-thumb">
              <img src={spec.thumb} alt={spec.label} />
            </div>

            <div>
              <h3 className="display" style={{ fontSize: '1.32rem', marginBottom: '0.2rem' }}>
                {spec.label}
              </h3>
              <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent)', marginBottom: '0.45rem' }}>
                {spec.stat} · {spec.massG.toFixed(1)} g
              </div>
              <p style={{ margin: 0, fontSize: '0.89rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                {spec.summary}
              </p>
            </div>

            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {spec.miniGameId && (
                <button
                  type="button"
                  className="btn btn-accent"
                  style={{ width: '100%' }}
                  onClick={() => setOpenGame(spec.miniGameId!)}
                >
                  <Gamepad2 size={15} />
                  <span>{spec.miniGameLabel}</span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => navigate(spec.route)}
              >
                <span>Open {spec.code === 'LAB' ? 'archive' : 'case study'}</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          <div className="gantry-panel">
            <div className="gantry-panel-head">
              <span>PERSONAL VAULT</span>
              <span>{unlocked.length}/{SECRET_TILES.length}</span>
            </div>

            <div className="gantry-vault-grid">
              {SECRET_TILES.map((tile) => {
                const isOpen = unlocked.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className={`vault-tile${isOpen ? ' is-unlocked' : ''}`}
                    disabled={!isOpen}
                    onClick={() => {
                      if (tile.action === 'nema-tada') {
                        gantryAudio.playNemaTaDa();
                      }
                      setOpenSecret(tile);
                    }}
                  >
                    <span className="vault-tile-rule" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      {isOpen ? <Sparkles size={11} /> : <Lock size={11} />}
                      {tile.unlockLabel}
                    </span>
                    <span className="vault-tile-name">
                      {isOpen ? tile.title : 'Locked tile'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {openSecret && <SecretModal secret={openSecret} onClose={() => setOpenSecret(null)} />}
      {openGame && (
        <MiniGamesModal
          initialGame={openGame}
          completed={completedGames}
          onComplete={handleCompleteGame}
          onClose={() => setOpenGame(null)}
        />
      )}
    </>
  );
}
