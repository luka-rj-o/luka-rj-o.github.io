import { gantryAudio } from './audio';
import {
  BED_H,
  BED_W,
  BLOCK_HEIGHT,
  BLOCK_SIZE,
  BLOCK_SPECS,
  BlockId,
  GantryBlockState,
  GantryState,
  INITIAL_TRAY_POSITIONS,
  MAX_STACK,
  STACK_STEP_MM,
  TARGET_PAD,
  Z_HOME,
  Z_SAFE,
} from './types';

export type EngineCallbacks = {
  onScan: (blockId: BlockId) => void;
  onUnlock: (secretId: string) => void;
};

export function createInitialGantryState(): GantryState {
  const blocks: GantryBlockState[] = (Object.keys(INITIAL_TRAY_POSITIONS) as BlockId[]).map((id) => ({
    id,
    x: INITIAL_TRAY_POSITIONS[id].x,
    y: INITIAL_TRAY_POSITIONS[id].y,
    zone: 'tray',
    stackIndex: 0,
    held: false,
    scanned: false,
    scanFlash: 0,
    dropBounce: 0,
  }));

  return {
    x: 48,
    y: 22,
    z: Z_HOME,
    gripOpen: 1,
    heldBlockId: null,
    blocks,
    task: null,
    topScannedId: null,
    scanProgress: 0,
    scanActive: false,
    wireframe: false,
    pointerMm: null,
    hoveredBlockId: null,
    hoveredTarget: false,
    toast: null,
    keys: new Set<string>(),
  };
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function moveToward(curr: number, target: number, maxStep: number): number {
  const d = target - curr;
  if (Math.abs(d) <= maxStep) return target;
  return curr + Math.sign(d) * maxStep;
}

export function getStackBlocks(state: GantryState): GantryBlockState[] {
  return state.blocks
    .filter((b) => b.zone === 'target' && !b.held)
    .sort((a, b) => a.stackIndex - b.stackIndex);
}

export function getStackMass(state: GantryState): number {
  return getStackBlocks(state).reduce((acc, b) => acc + BLOCK_SPECS[b.id].massG, 0);
}

export function getCarriageLoadG(state: GantryState): number {
  if (state.heldBlockId) {
    return BLOCK_SPECS[state.heldBlockId].massG;
  }
  return 0;
}

/** Exact visual-space hit test matching each block's rendered top face & extruded front wall. */
export function getTopBlockAt(state: GantryState, mx: number, my: number): GantryBlockState | null {
  const halfX = BLOCK_SIZE * 0.56;
  const topReach = BLOCK_SIZE * 0.56;
  const bottomReach = BLOCK_SIZE * 0.72; // includes 2.5D front wall skirt

  const candidates = state.blocks
    .filter((b) => {
      if (b.held) return false;
      const visCy = b.y - b.stackIndex * STACK_STEP_MM;
      return Math.abs(mx - b.x) <= halfX && my >= visCy - topReach && my <= visCy + bottomReach;
    })
    .sort((a, b) => b.stackIndex - a.stackIndex);

  return candidates[0] ?? null;
}

export function isInsideTargetPad(mx: number, my: number): boolean {
  return (
    Math.abs(mx - TARGET_PAD.x) <= TARGET_PAD.w * 0.58 &&
    Math.abs(my - TARGET_PAD.y) <= TARGET_PAD.h * 0.58
  );
}

function evaluateStackSecrets(state: GantryState, cb: EngineCallbacks): void {
  const stack = getStackBlocks(state);
  const ids = new Set(stack.map((b) => b.id));
  if (stack.length >= 2) cb.onUnlock('track-days');
  if (stack.length >= 3) cb.onUnlock('slalom-lake');
  if (stack.length >= 4) cb.onUnlock('travel-night');
  if ((ids.has('HUE') && ids.has('NLK')) || (ids.has('FSAE') && ids.has('CNC'))) {
    cb.onUnlock('nema-tada');
  }
}

export function showToast(state: GantryState, text: string, kind: 'info' | 'secret' = 'info'): void {
  state.toast = { text, kind, ttl: kind === 'secret' ? 4.4 : 2.5 };
}

export function queueHome(state: GantryState): void {
  state.task = {
    phase: 'homing',
    targetX: 48,
    targetY: 22,
    timer: 0,
  };
}

export function resetTray(state: GantryState): void {
  state.heldBlockId = null;
  state.topScannedId = null;
  state.scanActive = false;
  state.scanProgress = 0;
  state.task = null;
  state.gripOpen = 1;
  state.x = 48;
  state.y = 22;
  state.z = Z_HOME;
  for (const b of state.blocks) {
    const p = INITIAL_TRAY_POSITIONS[b.id];
    b.x = p.x;
    b.y = p.y;
    b.zone = 'tray';
    b.stackIndex = 0;
    b.held = false;
    b.dropBounce = 0;
  }
  showToast(state, 'Plate reset — cubes returned to staging');
}

function pickUpBlock(state: GantryState, block: GantryBlockState): void {
  block.held = true;
  state.heldBlockId = block.id;
  state.gripOpen = 0;
  // Lock logical x/y cleanly onto picked block so jaws close dead-center
  state.x = block.x;
  state.y = block.y;
  state.z = block.stackIndex * BLOCK_HEIGHT;
  gantryAudio.clickGrip(true);
}

function releaseHeldBlock(
  state: GantryState,
  zone: 'tray' | 'target',
  x: number,
  y: number,
  stackIndex: number,
  cb: EngineCallbacks
): void {
  const held = state.blocks.find((b) => b.id === state.heldBlockId);
  if (!held) return;

  held.held = false;
  held.zone = zone;
  held.x = x;
  held.y = y;
  held.stackIndex = stackIndex;
  held.dropBounce = 1;
  state.heldBlockId = null;
  state.gripOpen = 1;
  gantryAudio.clickGrip(false);

  if (zone === 'target') {
    state.topScannedId = held.id;
    state.scanActive = true;
    state.scanProgress = 0;
    held.scanned = true;
    held.scanFlash = 1;
    gantryAudio.scanChime();
    cb.onScan(held.id);
    const total = getStackBlocks(state).length;
    showToast(
      state,
      total === 1
        ? `Inspected ${BLOCK_SPECS[held.id].label} (${BLOCK_SPECS[held.id].massG.toFixed(1)} g)`
        : `Stacked #${total}: ${BLOCK_SPECS[held.id].label}`
    );
  }

  evaluateStackSecrets(state, cb);
}

export function triggerManualGrabOrDrop(state: GantryState, cb: EngineCallbacks): void {
  if (state.task) state.task = null;

  if (state.heldBlockId) {
    if (isInsideTargetPad(state.x, state.y)) {
      const stack = getStackBlocks(state);
      if (stack.length >= MAX_STACK) {
        showToast(state, 'Target plinth full (4 cubes max)');
        return;
      }
      releaseHeldBlock(state, 'target', TARGET_PAD.x, TARGET_PAD.y, stack.length, cb);
    } else {
      const cx = Math.max(88, Math.min(BED_W - 22, state.x));
      const cy = Math.max(26, Math.min(BED_H - 22, state.y));
      releaseHeldBlock(state, 'tray', cx, cy, 0, cb);
    }
    return;
  }

  const block = getTopBlockAt(state, state.x, state.y);
  if (block) {
    pickUpBlock(state, block);
  } else {
    showToast(state, 'Move over a cube to pick up');
  }
}

export function handleCanvasClick(state: GantryState, mx: number, my: number): void {
  if (state.heldBlockId) {
    if (isInsideTargetPad(mx, my)) {
      const stack = getStackBlocks(state);
      if (stack.length >= MAX_STACK) {
        showToast(state, 'Target plinth full (4 cubes max)');
        return;
      }
      state.task = {
        phase: 'move-place',
        blockId: state.heldBlockId,
        targetX: TARGET_PAD.x,
        targetY: TARGET_PAD.y,
        targetZone: 'target',
        targetStackIndex: stack.length,
        timer: 0,
      };
      return;
    }

    const tx = Math.max(88, Math.min(BED_W - 20, mx));
    const ty = Math.max(24, Math.min(BED_H - 20, my));
    state.task = {
      phase: 'move-place',
      blockId: state.heldBlockId,
      targetX: tx,
      targetY: ty,
      targetZone: 'tray',
      targetStackIndex: 0,
      timer: 0,
    };
    return;
  }

  const block = getTopBlockAt(state, mx, my);
  if (block) {
    state.task = {
      phase: 'move-pick',
      blockId: block.id,
      targetX: block.x,
      targetY: block.y,
      timer: 0,
    };
  } else if (isInsideTargetPad(mx, my)) {
    state.task = {
      phase: 'homing',
      targetX: TARGET_PAD.x,
      targetY: TARGET_PAD.y,
      timer: 0,
    };
  }
}

export function stepGantry(state: GantryState, dt: number, cb: EngineCallbacks): void {
  const safeDt = Math.min(0.05, dt);

  if (state.toast) {
    state.toast.ttl -= safeDt;
    if (state.toast.ttl <= 0) state.toast = null;
  }
  for (const b of state.blocks) {
    if (b.scanFlash > 0) b.scanFlash = Math.max(0, b.scanFlash - safeDt * 1.4);
    if (b.dropBounce > 0) b.dropBounce = Math.max(0, b.dropBounce - safeDt * 4.5);
  }
  if (state.scanActive) {
    state.scanProgress += safeDt * 2.1;
    if (state.scanProgress >= 1) {
      state.scanActive = false;
      state.scanProgress = 0;
    }
  }

  let jx = 0;
  let jy = 0;
  if (state.keys.has('arrowleft') || state.keys.has('a')) jx -= 1;
  if (state.keys.has('arrowright') || state.keys.has('d')) jx += 1;
  if (state.keys.has('arrowup') || state.keys.has('w')) jy -= 1;
  if (state.keys.has('arrowdown') || state.keys.has('s')) jy += 1;

  if (jx !== 0 || jy !== 0) {
    state.task = null;
    const len = Math.hypot(jx, jy);
    const speed = 125;
    state.x = Math.max(16, Math.min(BED_W - 16, state.x + (jx / len) * speed * safeDt));
    state.y = Math.max(16, Math.min(BED_H - 16, state.y + (jy / len) * speed * safeDt));
    state.z = moveToward(state.z, state.heldBlockId ? 38 : 48, 100 * safeDt);
  }

  const t = state.task;
  if (t) {
    const xySpeed = 250;
    const zSpeed = 190;

    if (t.phase === 'homing') {
      state.z = moveToward(state.z, Z_HOME, zSpeed * safeDt);
      state.x = moveToward(state.x, t.targetX, xySpeed * safeDt);
      state.y = moveToward(state.y, t.targetY, xySpeed * safeDt);
      if (dist(state.x, state.y, t.targetX, t.targetY) < 0.5 && Math.abs(state.z - Z_HOME) < 0.5) {
        state.task = null;
      }
    } else if (t.phase === 'move-pick') {
      state.z = moveToward(state.z, Z_SAFE, zSpeed * safeDt);
      if (state.z >= Z_SAFE - 18) {
        state.x = moveToward(state.x, t.targetX, xySpeed * safeDt);
        state.y = moveToward(state.y, t.targetY, xySpeed * safeDt);
      }
      if (dist(state.x, state.y, t.targetX, t.targetY) < 0.5 && Math.abs(state.z - Z_SAFE) < 0.8) {
        state.x = t.targetX;
        state.y = t.targetY;
        t.phase = 'lower-pick';
      }
    } else if (t.phase === 'lower-pick') {
      const blk = state.blocks.find((b) => b.id === t.blockId);
      const targetZ = blk ? blk.stackIndex * BLOCK_HEIGHT : 0;
      state.z = moveToward(state.z, targetZ, zSpeed * safeDt);
      if (Math.abs(state.z - targetZ) < 0.5) {
        state.z = targetZ;
        if (blk && !blk.held) pickUpBlock(state, blk);
        t.phase = 'grip-close';
        t.timer = 0.08;
      }
    } else if (t.phase === 'grip-close') {
      t.timer -= safeDt;
      if (t.timer <= 0) t.phase = 'lift-pick';
    } else if (t.phase === 'lift-pick') {
      state.z = moveToward(state.z, Z_SAFE, zSpeed * safeDt);
      if (Math.abs(state.z - Z_SAFE) < 0.8) {
        state.z = Z_SAFE;
        state.task = null;
      }
    } else if (t.phase === 'move-place') {
      state.z = moveToward(state.z, Z_SAFE, zSpeed * safeDt);
      state.x = moveToward(state.x, t.targetX, xySpeed * safeDt);
      state.y = moveToward(state.y, t.targetY, xySpeed * safeDt);
      if (dist(state.x, state.y, t.targetX, t.targetY) < 0.5 && Math.abs(state.z - Z_SAFE) < 0.8) {
        state.x = t.targetX;
        state.y = t.targetY;
        t.phase = 'lower-place';
      }
    } else if (t.phase === 'lower-place') {
      const targetZ = (t.targetStackIndex ?? 0) * BLOCK_HEIGHT;
      state.z = moveToward(state.z, targetZ, zSpeed * safeDt);
      if (Math.abs(state.z - targetZ) < 0.5) {
        state.z = targetZ;
        releaseHeldBlock(
          state,
          t.targetZone ?? 'tray',
          t.targetX,
          t.targetY,
          t.targetStackIndex ?? 0,
          cb
        );
        t.phase = 'grip-open';
        t.timer = 0.09;
      }
    } else if (t.phase === 'grip-open') {
      t.timer -= safeDt;
      if (t.timer <= 0) t.phase = 'lift-place';
    } else if (t.phase === 'lift-place') {
      state.z = moveToward(state.z, Z_SAFE, zSpeed * safeDt);
      if (Math.abs(state.z - Z_SAFE) < 0.8) {
        state.z = Z_SAFE;
        state.task = null;
      }
    }
  }

  // Keep held block strictly locked to end-effector XY center
  if (state.heldBlockId) {
    const held = state.blocks.find((b) => b.id === state.heldBlockId);
    if (held) {
      held.x = state.x;
      held.y = state.y;
    }
  }

  if (state.pointerMm) {
    const { x, y } = state.pointerMm;
    const hit = getTopBlockAt(state, x, y);
    state.hoveredBlockId = hit ? hit.id : null;
    state.hoveredTarget = isInsideTargetPad(x, y);
  } else {
    state.hoveredBlockId = null;
    state.hoveredTarget = false;
  }
}
