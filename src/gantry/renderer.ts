import { getStackBlocks, getStackMass } from './engine';
import { drawCubeLogo } from './glyphs';
import {
  BED_H,
  BED_W,
  BLOCK_HEIGHT,
  BLOCK_SIZE,
  BLOCK_SPECS,
  GantryBlockState,
  GantryState,
  MAX_STACK,
  TARGET_PAD,
} from './types';

export interface CanvasTransform {
  ox: number;
  oy: number;
  scale: number;
}

export function computeTransform(width: number, height: number): CanvasTransform {
  const padX = Math.max(26, width * 0.065);
  const padTop = Math.max(40, height * 0.14); // Room for rear X-axis beam & Z-tower
  const padBottom = Math.max(24, height * 0.07);
  const scale = Math.min((width - padX * 2) / BED_W, (height - padTop - padBottom) / BED_H);
  const ox = (width - BED_W * scale) / 2;
  const oy = padTop + (height - padTop - padBottom - BED_H * scale) / 2;
  return { ox, oy, scale };
}

export function screenToMm(sx: number, sy: number, t: CanvasTransform): { x: number; y: number } {
  return {
    x: (sx - t.ox) / t.scale,
    y: (sy - t.oy) / t.scale,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Real-style ArUco corner calibration marker matching Hue-Dini V3 Slide 14. */
function drawArucoMarker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seed: number,
  wire: boolean
): void {
  ctx.save();
  ctx.fillStyle = wire ? 'rgba(142,197,232,0.12)' : '#12151a';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = wire ? '#8ec5e8' : 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(x, y, size, size);
  const cell = size / 4;
  ctx.fillStyle = wire ? '#8ec5e8' : '#f1f3f5';
  const patterns = [
    [1, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 1, 0, 0],
    [0, 0, 1, 1],
  ];
  const p = patterns[seed % patterns.length];
  if (p[0]) ctx.fillRect(x + cell, y + cell, cell, cell);
  if (p[1]) ctx.fillRect(x + cell * 2, y + cell, cell, cell);
  if (p[2]) ctx.fillRect(x + cell, y + cell * 2, cell, cell);
  if (p[3]) ctx.fillRect(x + cell * 2, y + cell * 2, cell, cell);
  ctx.restore();
}

function drawBlock(
  ctx: CanvasRenderingContext2D,
  block: GantryBlockState,
  state: GantryState,
  t: CanvasTransform
): void {
  const spec = BLOCK_SPECS[block.id];
  const s = t.scale;
  const cx = t.ox + block.x * s;
  const cy = t.oy + block.y * s;

  const sizePx = BLOCK_SIZE * s;
  const depthPx = 9.5 * s * 0.7;

  const elevMm = block.held ? Math.max(0, state.z) : block.stackIndex * BLOCK_HEIGHT;
  const bouncePx = Math.sin(block.dropBounce * Math.PI) * 3.5;
  const liftPx = elevMm * s * 0.52 + bouncePx;

  const isHovered = state.hoveredBlockId === block.id && !block.held;
  const wire = state.wireframe;

  // Cast shadow onto build plate / lower block
  const shOffX = 3 + liftPx * 0.22;
  const shOffY = 3.8 + liftPx * 0.28;
  const shAlpha = Math.max(0.14, 0.34 - liftPx * 0.004);
  ctx.save();
  ctx.fillStyle = `rgba(12, 16, 22, ${shAlpha.toFixed(3)})`;
  drawRoundedRect(
    ctx,
    cx - sizePx / 2 + shOffX,
    cy - sizePx / 2 + shOffY + depthPx * 0.25,
    sizePx,
    sizePx * 0.92,
    4
  );
  ctx.fill();
  ctx.restore();

  const topY = cy - liftPx - sizePx / 2;
  const leftX = cx - sizePx / 2;

  ctx.save();
  if (wire) {
    ctx.strokeStyle = isHovered ? '#e2a8d4' : '#8ec5e8';
    ctx.fillStyle = isHovered ? 'rgba(226,168,212,0.12)' : 'rgba(142,197,232,0.06)';
    ctx.lineWidth = isHovered ? 1.8 : 1.05;
    ctx.strokeRect(leftX, topY + sizePx - depthPx, sizePx, depthPx);
    ctx.fillRect(leftX, topY - depthPx, sizePx, sizePx);
    ctx.strokeRect(leftX, topY - depthPx, sizePx, sizePx);
    drawCubeLogo(ctx, block.id, cx, topY - depthPx + sizePx * 0.42, sizePx * 0.44, isHovered ? '#f0cde8' : '#b7dced');
    ctx.fillStyle = isHovered ? '#e2a8d4' : '#d6e9f5';
    ctx.font = `600 ${Math.max(7.2, sizePx * 0.19)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.code, cx, topY - depthPx + sizePx * 0.78);
  } else {
    const sideY = topY + sizePx - depthPx;

    // Front anodized wall
    ctx.fillStyle = spec.shadeColor;
    drawRoundedRect(ctx, leftX, sideY - depthPx * 0.08, sizePx, depthPx * 1.18, 3.5);
    ctx.fill();

    // Lit left chamfer on wall
    ctx.fillStyle = spec.sideColor;
    ctx.fillRect(leftX + 1.5, sideY, sizePx * 0.54, depthPx * 0.94);

    // Top lit face
    const grad = ctx.createLinearGradient(leftX, topY - depthPx, leftX + sizePx, topY + sizePx - depthPx);
    grad.addColorStop(0, spec.capColor);
    grad.addColorStop(1, spec.sideColor);
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, leftX, topY - depthPx, sizePx, sizePx, 4);
    ctx.fill();

    // Subtle crisp upper-left highlight rim
    ctx.strokeStyle = 'rgba(255,255,255,0.48)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(leftX + 3, topY - depthPx + sizePx - 4);
    ctx.lineTo(leftX + 3, topY - depthPx + 3);
    ctx.lineTo(leftX + sizePx - 4, topY - depthPx + 3);
    ctx.stroke();

    // Outer subtle edge definition against light build plate
    ctx.strokeStyle = isHovered || block.held ? '#12151a' : 'rgba(12,16,22,0.3)';
    ctx.lineWidth = isHovered || block.held ? 1.8 : 0.9;
    drawRoundedRect(ctx, leftX, topY - depthPx, sizePx, sizePx, 4);
    ctx.stroke();

    // Simplified brand logo mark + compact code underneath
    drawCubeLogo(ctx, block.id, cx, topY - depthPx + sizePx * 0.39, sizePx * 0.45, spec.inkColor);

    ctx.fillStyle = spec.inkColor;
    ctx.font = `600 ${Math.max(7, sizePx * 0.185)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.code, cx, topY - depthPx + sizePx * 0.78);

    // Scanned indicator dot (top-right corner)
    if (block.scanned) {
      ctx.fillStyle = '#0f1318';
      ctx.beginPath();
      ctx.arc(leftX + sizePx - 6, topY - depthPx + 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d6a84f';
      ctx.beginPath();
      ctx.arc(leftX + sizePx - 6, topY - depthPx + 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optical scan pulse ring
    if (block.scanFlash > 0) {
      ctx.strokeStyle = `rgba(214, 168, 79, ${block.scanFlash * 0.9})`;
      ctx.lineWidth = 2.2;
      drawRoundedRect(ctx, leftX - 2, topY - depthPx - 2, sizePx + 4, sizePx + 4, 5.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function renderGantry(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GantryState,
  nowSec: number
): CanvasTransform {
  const t = computeTransform(width, height);
  const s = t.scale;
  const wire = state.wireframe;

  // Authentic Hue-Dini V3 palette (powder blue + matte off-white + pastel pink/lilac)
  const HD_BLUE = '#92c4e2';
  const HD_BLUE_DARK = '#6498b8';
  const HD_WHITE = '#e6e9ee';
  const HD_WHITE_SHADE = '#c4cbd4';
  const HD_PINK = '#dda3cf';
  const HD_PINK_DARK = '#b275a4';

  // 1. Dark machine enclosure backdrop
  ctx.fillStyle = wire ? '#060a12' : '#0b0d11';
  ctx.fillRect(0, 0, width, height);

  const bedX = t.ox;
  const bedY = t.oy;
  const bedW = BED_W * s;
  const bedH = BED_H * s;

  // 2. Real Hue-Dini Matte White/Slate Build Plate (makes the cubes & logos POP!)
  ctx.save();
  ctx.fillStyle = wire ? 'rgba(142,197,232,0.06)' : '#d9dde2';
  drawRoundedRect(ctx, bedX, bedY, bedW, bedH, 7);
  ctx.fill();
  ctx.strokeStyle = wire ? 'rgba(142,197,232,0.45)' : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Subtle calibration grid lines
  ctx.strokeStyle = wire ? 'rgba(142,197,232,0.14)' : 'rgba(20, 26, 36, 0.075)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  for (let gx = 24; gx < BED_W; gx += 24) {
    ctx.moveTo(bedX + gx * s, bedY + 2);
    ctx.lineTo(bedX + gx * s, bedY + bedH - 2);
  }
  for (let gy = 24; gy < BED_H; gy += 24) {
    ctx.moveTo(bedX + 2, bedY + gy * s);
    ctx.lineTo(bedX + bedW - 2, bedY + gy * s);
  }
  ctx.stroke();

  // 4 Authentic ArUco Corner Calibration Markers
  const mk = Math.max(8, 5.4 * s);
  drawArucoMarker(ctx, bedX + 4, bedY + 4, mk, 0, wire);
  drawArucoMarker(ctx, bedX + bedW - mk - 4, bedY + 4, mk, 1, wire);
  drawArucoMarker(ctx, bedX + 4, bedY + bedH - mk - 4, mk, 2, wire);
  drawArucoMarker(ctx, bedX + bedW - mk - 4, bedY + bedH - mk - 4, mk, 3, wire);

  // Subtle staging tray label (right zone)
  const labelPx = Math.max(7.2, Math.min(9.5, 3.8 * s));
  ctx.fillStyle = wire ? 'rgba(142,197,232,0.65)' : 'rgba(28, 34, 44, 0.5)';
  ctx.font = `600 ${labelPx}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('WORKSPACE · PICK ANY CUBE', bedX + 157 * s, bedY + 18 * s);

  // 3. Powder-Blue Side Truss Feet (left & right frame supports matching real Hue-Dini!)
  const footW = Math.max(10, 6.2 * s);
  if (!wire) {
    // Left angled blue foot
    ctx.fillStyle = HD_BLUE;
    drawRoundedRect(ctx, bedX - footW - 3, bedY - 12, footW, bedH + 14, 4);
    ctx.fill();
    ctx.fillStyle = HD_BLUE_DARK;
    ctx.fillRect(bedX - footW - 1, bedY + 8, footW - 4, bedH - 18);
    // Right angled blue foot
    ctx.fillStyle = HD_BLUE;
    drawRoundedRect(ctx, bedX + bedW + 3, bedY - 12, footW, bedH + 14, 4);
    ctx.fill();
    ctx.fillStyle = HD_BLUE_DARK;
    ctx.fillRect(bedX + bedW + 5, bedY + 8, footW - 4, bedH - 18);
  } else {
    ctx.strokeStyle = 'rgba(142,197,232,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bedX - footW - 3, bedY - 12, footW, bedH + 14);
    ctx.strokeRect(bedX + bedW + 3, bedY - 12, footW, bedH + 14);
  }

  // 4. SINGLE UNIFIED TARGET & STACK PLINTH (raised matte-taupe square w/ concentric rings!)
  const tpX = bedX + (TARGET_PAD.x - TARGET_PAD.w / 2) * s;
  const tpY = bedY + (TARGET_PAD.y - TARGET_PAD.h / 2) * s;
  const tpW = TARGET_PAD.w * s;
  const tpH = TARGET_PAD.h * s;
  const tpHover = state.hoveredTarget && state.heldBlockId !== null;
  const stackCount = getStackBlocks(state).length;
  const stackMass = getStackMass(state);

  // Plinth contact shadow
  if (!wire) {
    ctx.fillStyle = 'rgba(15, 19, 25, 0.25)';
    drawRoundedRect(ctx, tpX + 3, tpY + 5, tpW, tpH, 4);
    ctx.fill();
  }

  // Raised plinth body (taupe-grey block matching SolidWorks render!)
  ctx.fillStyle = wire ? 'rgba(221,163,207,0.08)' : tpHover ? '#bfb4a6' : '#a89f93';
  drawRoundedRect(ctx, tpX, tpY, tpW, tpH, 4);
  ctx.fill();
  ctx.strokeStyle = tpHover ? '#dda3cf' : wire ? 'rgba(142,197,232,0.55)' : '#5c554c';
  ctx.lineWidth = tpHover ? 2.1 : 1.1;
  ctx.stroke();

  // Concentric machined alignment rings
  const ringCx = bedX + TARGET_PAD.x * s;
  const ringCy = bedY + TARGET_PAD.y * s;
  [0.39, 0.28, 0.16].forEach((frac) => {
    ctx.strokeStyle = wire ? 'rgba(142,197,232,0.35)' : 'rgba(42, 37, 32, 0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, tpW * frac, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Plinth readout captions
  ctx.fillStyle = wire ? '#e2a8d4' : '#1f2329';
  ctx.font = `600 ${Math.max(7.2, Math.min(9.5, 3.7 * s))}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(
    s < 1.85 ? 'TARGET' : 'TARGET · SCAN & STACK',
    ringCx,
    tpY - Math.max(6, 3.4 * s)
  );
  ctx.fillStyle = wire ? 'rgba(142,197,232,0.7)' : 'rgba(28, 34, 44, 0.68)';
  ctx.font = `500 ${Math.max(6.8, Math.min(8.5, 3.2 * s))}px "JetBrains Mono", monospace`;
  ctx.fillText(
    `${stackCount}/${MAX_STACK} · ${stackMass.toFixed(1)} g`,
    ringCx,
    tpY + tpH + Math.max(10, 5.2 * s)
  );

  ctx.restore();

  // 5. Render grounded & stacked cubes sorted cleanly back-to-front then bottom-to-top
  const grounded = state.blocks
    .filter((b) => !b.held)
    .sort((a, b) => {
      if (a.zone === 'target' && b.zone === 'target') return a.stackIndex - b.stackIndex;
      return a.y - b.y;
    });
  for (const b of grounded) {
    drawBlock(ctx, b, state, t);
  }

  // Optical borescope laser sweep on Target Plinth during inspection
  if (state.scanActive) {
    const sy = tpY + state.scanProgress * tpH;
    ctx.save();
    ctx.strokeStyle = 'rgba(221, 163, 207, 0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tpX + 3, sy);
    ctx.lineTo(tpX + tpW - 3, sy);
    ctx.stroke();
    const g = ctx.createLinearGradient(0, sy - 16, 0, sy + 2);
    g.addColorStop(0, 'rgba(221,163,207,0)');
    g.addColorStop(1, 'rgba(221,163,207,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(tpX + 3, sy - 16, tpW - 6, 18);
    ctx.restore();
  }

  // 6. Held cube (floats above bed, right under cantilevered end-effector!)
  if (state.heldBlockId) {
    const held = state.blocks.find((b) => b.id === state.heldBlockId);
    if (held) drawBlock(ctx, held, state, t);
  }

  // 7. Rear FIXED Off-White X-Axis Beam + Leadscrew Slot + Right NEMA 11 Stepper
  const xBeamH = Math.max(12, 6.4 * s);
  const xBeamY = bedY - xBeamH * 0.72;
  ctx.save();
  if (wire) {
    ctx.fillStyle = 'rgba(142,197,232,0.06)';
    ctx.strokeStyle = 'rgba(142,197,232,0.6)';
    ctx.lineWidth = 1.1;
    ctx.fillRect(bedX - 8, xBeamY, bedW + 16, xBeamH);
    ctx.strokeRect(bedX - 8, xBeamY, bedW + 16, xBeamH);
  } else {
    const xg = ctx.createLinearGradient(0, xBeamY, 0, xBeamY + xBeamH);
    xg.addColorStop(0, '#f0f2f5');
    xg.addColorStop(0.65, HD_WHITE);
    xg.addColorStop(1, HD_WHITE_SHADE);
    ctx.fillStyle = xg;
    drawRoundedRect(ctx, bedX - 8, xBeamY, bedW + 16, xBeamH, 3.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(25,30,38,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Recessed TR8-8 leadscrew channel
    ctx.fillStyle = '#2d333d';
    drawRoundedRect(ctx, bedX + 10, xBeamY + xBeamH * 0.34, bedW - 20, xBeamH * 0.32, 2);
    ctx.fill();

    // Right NEMA 11 stepper motor housing
    ctx.fillStyle = '#232830';
    drawRoundedRect(ctx, bedX + bedW + footW + 3, xBeamY - 2, 10, xBeamH + 4, 2);
    ctx.fill();
  }
  ctx.restore();

  // 8. SINGLE-ARM CANTILEVERED Y-BOOM (moves left/right at gantry.x!)
  const gx = bedX + state.x * s;
  const gy = bedY + state.y * s;
  const armW = Math.max(12, 6.2 * s);
  const armTop = xBeamY - armW * 0.45;
  const armBottom = bedY + bedH + 6;

  ctx.save();
  // Soft shadow cast downward/right by cantilevered arm
  if (!wire) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.22)';
    ctx.fillRect(gx - armW / 2 + 5, bedY, armW, bedH + 2);
  }

  if (wire) {
    ctx.fillStyle = 'rgba(142,197,232,0.06)';
    ctx.strokeStyle = 'rgba(142,197,232,0.68)';
    ctx.lineWidth = 1.1;
    ctx.fillRect(gx - armW / 2, armTop, armW, armBottom - armTop);
    ctx.strokeRect(gx - armW / 2, armTop, armW, armBottom - armTop);
  } else {
    // Matte off-white cantilevered boom extending from rear X-axis forward!
    const yg = ctx.createLinearGradient(gx - armW / 2, 0, gx + armW / 2, 0);
    yg.addColorStop(0, '#f1f3f6');
    yg.addColorStop(0.65, HD_WHITE);
    yg.addColorStop(1, HD_WHITE_SHADE);
    ctx.fillStyle = yg;
    drawRoundedRect(ctx, gx - armW / 2, armTop, armW, armBottom - armTop, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 26, 34, 0.28)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Central MG12C steel linear rail track along the single arm
    ctx.fillStyle = '#5c6573';
    ctx.fillRect(gx - armW * 0.14, armTop + 10, armW * 0.28, armBottom - armTop - 16);

    // Front Pastel-Pink Rounded Belt Tensioner Cap (iconic Hue-Dini touch!)
    ctx.fillStyle = HD_PINK;
    drawRoundedRect(ctx, gx - armW * 0.56, armBottom - 8, armW * 1.12, 10, 4.5);
    ctx.fill();
    ctx.strokeStyle = HD_PINK_DARK;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Rear Z-Tower Stepper Cap (off-white + powder-blue bracket riding on X beam)
    ctx.fillStyle = HD_BLUE;
    drawRoundedRect(ctx, gx - armW * 0.95, xBeamY - 6, armW * 1.9, xBeamH + 10, 4);
    ctx.fill();
    ctx.strokeStyle = HD_BLUE_DARK;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Pastel-Pink Z-tower collar
    ctx.fillStyle = HD_PINK;
    drawRoundedRect(ctx, gx - armW * 0.65, xBeamY - 3, armW * 1.3, xBeamH + 3, 3);
    ctx.fill();
    // White NEMA 11 cap on top of tower
    ctx.fillStyle = HD_WHITE;
    drawRoundedRect(ctx, gx - armW * 0.5, xBeamY - 9, armW, 8, 2.5);
    ctx.fill();
  }

  // 9. Sliding End-Effector Carriage (Powder-Blue + Pastel-Pink Solenoid/Rotary Head!)
  const headW = Math.max(22, 11.2 * s);
  const headH = Math.max(16, 7.6 * s);
  const pulse = 0.5 + 0.5 * Math.sin(nowSec * 3.1);

  // Optical camera FOV circle
  ctx.strokeStyle = state.heldBlockId
    ? `rgba(221, 163, 207, ${0.42 + pulse * 0.2})`
    : 'rgba(100, 152, 184, 0.42)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(gx, gy, Math.max(15, 7.8 * s), 0, Math.PI * 2);
  ctx.stroke();

  if (wire) {
    ctx.strokeStyle = '#dda3cf';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(gx - headW / 2, gy - headH / 2, headW, headH);
  } else {
    // Load-cell + camera mount powder-blue shroud
    ctx.fillStyle = HD_BLUE;
    drawRoundedRect(ctx, gx - headW / 2, gy - headH / 2, headW, headH, 4);
    ctx.fill();
    ctx.strokeStyle = HD_BLUE_DARK;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Pastel-pink rotary gripper/solenoid center collar
    ctx.fillStyle = HD_PINK;
    drawRoundedRect(ctx, gx - headW * 0.28, gy - headH * 0.62, headW * 0.56, headH * 1.24, 3.5);
    ctx.fill();
    ctx.strokeStyle = HD_PINK_DARK;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Tiny opposing silver jaws animated by gripOpen
    const jawGap = (state.gripOpen * 0.36 + 0.16) * headW * 0.45;
    ctx.fillStyle = '#242933';
    ctx.fillRect(gx - jawGap - 2.5, gy - 4, 2.5, 8);
    ctx.fillRect(gx + jawGap, gy - 4, 2.5, 8);

    // Borescope camera LED lens
    ctx.fillStyle = state.heldBlockId ? '#e2b85f' : '#10141c';
    ctx.beginPath();
    ctx.arc(gx, gy, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.heldBlockId ? '#fff1c9' : '#92c4e2';
    ctx.beginPath();
    ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return t;
}
