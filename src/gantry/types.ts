export type BlockId = 'NLK' | 'HUE' | 'FSAE' | 'CNC' | 'INR' | 'TMMC' | 'NSWD' | 'LAB';

export interface GantryBlockSpec {
  id: BlockId;
  code: string;
  label: string;
  subtitle: string;
  massG: number;
  capColor: string;
  sideColor: string;
  shadeColor: string;
  inkColor: string;
  stat: string;
  summary: string;
  thumb: string;
  thumbContain?: boolean;
  thumbLight?: boolean;
  thumbPosition?: string;
  route: string;
  miniGameId?: MiniGameId;
  miniGameLabel?: string;
}

export type MiniGameId = 'thermal-pid';

export interface GantryBlockState {
  id: BlockId;
  x: number; // mm in bed space [0..240]
  y: number; // mm in bed space [0..140] — exact top-face center at z=0!
  zone: 'tray' | 'target';
  stackIndex: number; // 0 = tray or plinth base, 1..3 = stacked on target plinth
  held: boolean;
  scanned: boolean;
  scanFlash: number; // 0..1 animation progress
  dropBounce: number; // 0..1 settle impulse
}

export type TaskPhase =
  | 'idle'
  | 'move-pick'
  | 'lower-pick'
  | 'grip-close'
  | 'lift-pick'
  | 'move-place'
  | 'lower-place'
  | 'grip-open'
  | 'lift-place'
  | 'homing';

export interface GantryTask {
  phase: TaskPhase;
  blockId?: BlockId;
  targetX: number;
  targetY: number;
  targetZone?: 'tray' | 'target';
  targetStackIndex?: number;
  timer: number;
}

export interface GantryState {
  x: number;
  y: number;
  z: number; // 0 (contact) .. 72 (safe travel)
  gripOpen: number; // 0 (closed) .. 1 (open)
  heldBlockId: BlockId | null;
  blocks: GantryBlockState[];
  task: GantryTask | null;
  topScannedId: BlockId | null;
  scanProgress: number; // 0..1 active borescope scan sweep
  scanActive: boolean;
  wireframe: boolean;
  pointerMm: { x: number; y: number } | null;
  hoveredBlockId: BlockId | null;
  hoveredTarget: boolean;
  toast: { text: string; kind: 'info' | 'secret'; ttl: number } | null;
  keys: Set<string>;
}

export const BED_W = 240;
export const BED_H = 140;
export const BLOCK_SIZE = 20; // 20 mm cube (matches real Hue-Dini spec!)
export const BLOCK_HEIGHT = 12; // logical mm height per stack level
export const STACK_STEP_MM = 6.5; // unified visual vertical offset per stack level
export const Z_VISUAL_SCALE = 0.22; // unified visual lift per logical mm of z
export const Z_SAFE = 60;
export const Z_HOME = 54;

/** Single unified raised target plinth matching the real Hue-Dini V3 layout (left side). */
export const TARGET_PAD = { x: 48, y: 74, w: 54, h: 54 };
export const MAX_STACK = 4;

/** Single source of truth for vertical visual lift (shared by blocks, gripper jaws, and hit-testing). */
export function getBlockVisualLiftMm(block: Pick<GantryBlockState, 'held' | 'stackIndex'>, stateZ: number): number {
  if (block.held) return Math.max(0, stateZ) * Z_VISUAL_SCALE;
  return block.stackIndex * STACK_STEP_MM;
}

export const BLOCK_SPECS: Record<BlockId, GantryBlockSpec> = {
  NLK: {
    id: 'NLK',
    code: 'NLK',
    label: 'Neuralink',
    subtitle: 'Implant Thermal Design & Rig',
    massG: 18.4,
    capColor: '#e8edf0',
    sideColor: '#b7c4cc',
    shadeColor: '#7f8f99',
    inkColor: '#0e171c',
    stat: '0.2 °C COMSOL validation',
    summary: 'Steady-state thermal FEA, autonomous air-phantom DAQ rig, and 30% MEMS yield recovery.',
    thumb: './media/neuralink/chamber-rig.webp',
    thumbPosition: '50% 56%',
    route: '#/work/neuralink',
    miniGameId: 'thermal-pid',
    miniGameLabel: 'Launch Thermal PID Tuner',
  },
  HUE: {
    id: 'HUE',
    code: 'HUE',
    label: 'Hue-Dini',
    subtitle: '4-DOF Autonomous Gantry',
    massG: 22.6,
    capColor: '#e7f2f8',
    sideColor: '#98c2dc',
    shadeColor: '#5c8aa8',
    inkColor: '#111820',
    stat: 'Best ME 380 · >95% sort',
    summary: 'Won Best ME 380 Project (faculty & peer vote). Automated block-sorting gantry with OpenCV, 1 kg load cell, solenoid end-effector, and ESP32.',
    thumb: './media/huedini/render-iso-hero.png',
    thumbContain: true,
    route: '#/work/hue-dini',
  },
  FSAE: {
    id: 'FSAE',
    code: 'FSAE',
    label: 'UW Formula Electric',
    subtitle: '2026 Uprights & Clevises',
    massG: 14.2,
    capColor: '#22262e',
    sideColor: '#16191f',
    shadeColor: '#0d0f13',
    inkColor: '#f2f3f5',
    stat: '-29.1% cumulative mass',
    summary: 'Inverse thermal study, Ansys FEA, and topology-optimized rear clevises for the 2026 race car.',
    thumb: './media/fsae/highres/highlight.png',
    thumbPosition: '50% 62%',
    route: '#/work/fsae-uprights',
  },
  CNC: {
    id: 'CNC',
    code: 'CNC',
    label: 'Desktop CNC Mill',
    subtitle: 'Custom Aluminum Mill Build',
    massG: 24.8,
    capColor: '#c3cbd6',
    sideColor: '#8892a0',
    shadeColor: '#59616d',
    inkColor: '#10141a',
    stat: '8 μm/N (±10% FEA)',
    summary: 'Discarded 3D printer rebuilt with linear rails, TR8 screws, FEA-verified gantry, and opto-isolated PCBA.',
    thumb: './media/cnc/img_3950.webp',
    route: '#/work/desktop-cnc',
  },
  INR: {
    id: 'INR',
    code: 'INR',
    label: 'Inertia PD',
    subtitle: 'Raz-Rize & Medtech Design',
    massG: 19.5,
    capColor: '#241468',
    sideColor: '#1a0e4d',
    shadeColor: '#110936',
    inkColor: '#ffffff',
    stat: '7200 N shock adapter',
    summary: 'ISO 17966 assistive chair hardware, tolerance stack-ups, GD&T drawings, and Siemens FEA.',
    thumb: './media/inertia/highres/highlight.png',
    thumbContain: true,
    thumbLight: true,
    route: '#/work/inertia',
  },
  TMMC: {
    id: 'TMMC',
    code: 'TMMC',
    label: 'Toyota (TMMC)',
    subtitle: '2026 RAV4 Pilot Engineering',
    massG: 21.0,
    capColor: '#c8102e',
    sideColor: '#9b0c23',
    shadeColor: '#6d0818',
    inkColor: '#ffffff',
    stat: '$399k+ saved · 100% QC',
    summary: '25.1% lighter conveyance dollies and handheld airbag verification device for North American & Japanese plants.',
    thumb: './media/tmmc/final-proto.webp',
    thumbPosition: '50% 46%',
    route: '#/work/toyota',
  },
  NSWD: {
    id: 'NSWD',
    code: 'NSWD',
    label: 'North Star',
    subtitle: 'PVC Welder PLC Optimization',
    massG: 16.3,
    capColor: '#14365d',
    sideColor: '#0e2845',
    shadeColor: '#081a2e',
    inkColor: '#ffffff',
    stat: '-38% cycle time · +$340k/yr',
    summary: 'DOE parameter tuning on automated PVC welders plus quick-deploy miter saw QC fixtures.',
    thumb: './media/northstar/welder-floor.webp',
    route: '#/work/north-star',
  },
  LAB: {
    id: 'LAB',
    code: 'LAB',
    label: 'Lab & Archive',
    subtitle: 'LEGO Mount · Ramulus · 2-Stroke',
    massG: 12.8,
    capColor: '#d7a8d0',
    sideColor: '#9d7497',
    shadeColor: '#694b65',
    inkColor: '#160b14',
    stat: '3 personal builds',
    summary: 'Open-source topology-optimized LEGO F1 mount, ASA gecko branch, and CNC 2-stroke crankcase.',
    thumb: './media/archive/lego/lego_05.webp',
    thumbContain: true,
    route: '#archive',
  },
};

/** 8 blocks arranged cleanly across the right staging zone (clear of TARGET_PAD). */
export const INITIAL_TRAY_POSITIONS: Record<BlockId, { x: number; y: number }> = {
  NLK: { x: 112, y: 46 },
  HUE: { x: 142, y: 46 },
  FSAE: { x: 172, y: 46 },
  CNC: { x: 202, y: 46 },
  INR: { x: 112, y: 88 },
  TMMC: { x: 142, y: 88 },
  NSWD: { x: 172, y: 88 },
  LAB: { x: 202, y: 88 },
};
