import { getStackBlocks, getStackMass } from './engine';
import { drawCubeLogo } from './glyphs';
import {
  BED_H,
  BED_W,
  BLOCK_SIZE,
  BLOCK_SPECS,
  GantryBlockState,
  GantryState,
  MAX_STACK,
  TARGET_PAD,
  Z_VISUAL_SCALE,
  getBlockVisualLiftMm,
} from './types';

export interface CanvasTransform {
  ox: number;
  oy: number;
  scale: number;
}

export function computeTransform(width: number, height: number): CanvasTransform {
  const padX = Math.max(26, width * 0.065);
  const padTop = Math.max(44, height * 0.155); // Space for rear X-axis beam & Z-tower lift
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

/**
 * Draw cube with its TOP FACE centered EXACTLY at (cx, cy - liftPx),
 * and its 2.5D extruded front wall hanging BELOW topY + sizePx.
 * This locks logical coordinates, cursor hit-testing, and gripper jaws 1:1.
 */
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
  const depthPx = 5.4 * s * 0.8; // crisp 2.5D front skirt hanging below top face

  const elevMm = getBlockVisualLiftMm(block, state.z);
  const bouncePx = Math.sin(block.dropBounce * Math.PI) * 2.8;
  const liftPx = elevMm * s + bouncePx;

  const isHovered = state.hoveredBlockId === block.id && !block.held;
  const wire = state.wireframe;

  // Ground shadow directly tied to elevation
  const shOffX = 2.6 + liftPx * 0.2;
  const shOffY = 3.2 + liftPx * 0.34;
  const shAlpha = Math.max(0.14, 0.34 - liftPx * 0.005);
  ctx.save();
  ctx.fillStyle = `rgba(10, 14, 20, ${shAlpha.toFixed(3)})`;
  drawRoundedRect(
    ctx,
    cx - sizePx / 2 + shOffX,
    cy - sizePx / 2 + shOffY + depthPx * 0.65,
    sizePx,
    sizePx,
    4
  );
  ctx.fill();
  ctx.restore();

  const leftX = cx - sizePx / 2;
  const topY = cy - liftPx - sizePx / 2;
  const faceCy = cy - liftPx; // exact center of top face!

  ctx.save();
  if (wire) {
    ctx.strokeStyle = isHovered ? '#e2a8d4' : '#8ec5e8';
    ctx.fillStyle = isHovered ? 'rgba(226,168,212,0.12)' : 'rgba(142,197,232,0.06)';
    ctx.lineWidth = isHovered ? 1.8 : 1.05;
    ctx.strokeRect(leftX, topY + sizePx, sizePx, depthPx);
    ctx.fillRect(leftX, topY, sizePx, sizePx);
    ctx.strokeRect(leftX, topY, sizePx, sizePx);
    drawCubeLogo(ctx, block.id, cx, faceCy - sizePx * 0.09, sizePx * 0.5, isHovered ? '#f0cde8' : '#b7dced');
    ctx.fillStyle = isHovered ? '#e2a8d4' : '#d6e9f5';
    ctx.font = `600 ${Math.max(6.8, sizePx * 0.18)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.code, cx, faceCy + sizePx * 0.33);
  } else {
    // Front extruded wall (directly below top face)
    ctx.fillStyle = spec.shadeColor;
    drawRoundedRect(ctx, leftX, topY + sizePx - 2, sizePx, depthPx + 2, 3);
    ctx.fill();
    ctx.fillStyle = spec.sideColor;
    ctx.fillRect(leftX + 1.5, topY + sizePx - 1, sizePx * 0.52, depthPx);

    // Top lit face centered strictly at (cx, faceCy)
    const grad = ctx.createLinearGradient(leftX, topY, leftX + sizePx, topY + sizePx);
    grad.addColorStop(0, spec.capColor);
    grad.addColorStop(1, spec.sideColor);
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, leftX, topY, sizePx, sizePx, 3.8);
    ctx.fill();

    // Subtle crisp upper-left highlight rim
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(leftX + 3, topY + sizePx - 4);
    ctx.lineTo(leftX + 3, topY + 3);
    ctx.lineTo(leftX + sizePx - 4, topY + 3);
    ctx.stroke();

    // Clean outline for separation on light build plate
    ctx.strokeStyle = isHovered || block.held ? '#d6a84f' : 'rgba(12,16,22,0.34)';
    ctx.lineWidth = isHovered || block.held ? 2 : 0.9;
    drawRoundedRect(ctx, leftX, topY, sizePx, sizePx, 3.8);
    ctx.stroke();

    // Authentic simplified brand logo mark centered in top face
    drawCubeLogo(ctx, block.id, cx, faceCy - sizePx * 0.1, sizePx * 0.5, spec.inkColor);

    ctx.fillStyle = spec.inkColor;
    ctx.font = `600 ${Math.max(6.8, sizePx * 0.178)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.code, cx, faceCy + sizePx * 0.34);

    // Hover corner brackets for unmistakable cursor alignment
    if (isHovered) {
      const m = 4;
      const b = 6;
      ctx.strokeStyle = '#d6a84f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(leftX - m, topY - m + b); ctx.lineTo(leftX - m, topY - m); ctx.lineTo(leftX - m + b, topY - m);
      ctx.moveTo(leftX + sizePx + m - b, topY - m); ctx.lineTo(leftX + sizePx + m, topY - m); ctx.lineTo(leftX + sizePx + m, topY - m + b);
      ctx.moveTo(leftX - m, topY + sizePx + m - b); ctx.lineTo(leftX - m, topY + sizePx + m); ctx.lineTo(leftX - m + b, topY + sizePx + m);
      ctx.moveTo(leftX + sizePx + m - b, topY + sizePx + m); ctx.lineTo(leftX + sizePx + m, topY + sizePx + m); ctx.lineTo(leftX + sizePx + m, topY + sizePx + m - b);
      ctx.stroke();
    }

    // Scanned indicator dot (top-right corner)
    if (block.scanned) {
      ctx.fillStyle = '#0f1318';
      ctx.beginPath();
      ctx.arc(leftX + sizePx - 5.5, topY + 5.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d6a84f';
      ctx.beginPath();
      ctx.arc(leftX + sizePx - 5.5, topY + 5.5, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    if (block.scanFlash > 0) {
      ctx.strokeStyle = `rgba(214, 168, 79, ${block.scanFlash * 0.9})`;
      ctx.lineWidth = 2.2;
      drawRoundedRect(ctx, leftX - 2, topY - 2, sizePx + 4, sizePx + 4, 5.5);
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

  const HD_BLUE = '#92c4e2';
  const HD_BLUE_DARK = '#6498b8';
  const HD_WHITE = '#e6e9ee';
  const HD_WHITE_SHADE = '#c4cbd4';
  const HD_PINK = '#dda3cf';
  const HD_PINK_DARK = '#b275a4';

  ctx.fillStyle = wire ? '#060a12' : '#0b0d11';
  ctx.fillRect(0, 0, width, height);

  const bedX = t.ox;
  const bedY = t.oy;
  const bedW = BED_W * s;
  const bedH = BED_H * s;

  // Build Plate
  ctx.save();
  ctx.fillStyle = wire ? 'rgba(142,197,232,0.06)' : '#d9dde2';
  drawRoundedRect(ctx, bedX, bedY, bedW, bedH, 7);
  ctx.fill();
  ctx.strokeStyle = wire ? 'rgba(142,197,232,0.45)' : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Calibration grid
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

  // 4 ArUco Corner Calibration Markers
  const mk = Math.max(8, 5.4 * s);
  drawArucoMarker(ctx, bedX + 4, bedY + 4, mk, 0, wire);
  drawArucoMarker(ctx, bedX + bedW - mk - 4, bedY + 4, mk, 1, wire);
  drawArucoMarker(ctx, bedX + 4, bedY + bedH - mk - 4, mk, 2, wire);
  drawArucoMarker(ctx, bedX + bedW - mk - 4, bedY + bedH - mk - 4, mk, 3, wire);

  const labelPx = Math.max(7.2, Math.min(9.5, 3.8 * s));
  ctx.fillStyle = wire ? 'rgba(142,197,232,0.65)' : 'rgba(28, 34, 44, 0.5)';
  ctx.font = `600 ${labelPx}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('WORKSPACE · PICK ANY CUBE', bedX + 157 * s, bedY + 18 * s);

  // Side Powder-Blue Truss Feet
  const footW = Math.max(10, 6.2 * s);
  if (!wire) {
    ctx.fillStyle = HD_BLUE;
    drawRoundedRect(ctx, bedX - footW - 3, bedY - 12, footW, bedH + 14, 4);
    ctx.fill();
    ctx.fillStyle = HD_BLUE_DARK;
    ctx.fillRect(bedX - footW - 1, bedY + 8, footW - 4, bedH - 18);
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

  // Unified Raised Target & Stack Plinth
  const tpX = bedX + (TARGET_PAD.x - TARGET_PAD.w / 2) * s;
  const tpY = bedY + (TARGET_PAD.y - TARGET_PAD.h / 2) * s;
  const tpW = TARGET_PAD.w * s;
  const tpH = TARGET_PAD.h * s;
  const tpHover = state.hoveredTarget && state.heldBlockId !== null;
  const stackCount = getStackBlocks(state).length;
  const stackMass = getStackMass(state);

  if (!wire) {
    ctx.fillStyle = 'rgba(15, 19, 25, 0.25)';
    drawRoundedRect(ctx, tpX + 3, tpY + 5, tpW, tpH, 4);
    ctx.fill();
  }

  ctx.fillStyle = wire ? 'rgba(221,163,207,0.08)' : tpHover ? '#c7bcb0' : '#a89f93';
  drawRoundedRect(ctx, tpX, tpY, tpW, tpH, 4);
  ctx.fill();
  ctx.strokeStyle = tpHover ? '#d6a84f' : wire ? 'rgba(142,197,232,0.55)' : '#5c554c';
  ctx.lineWidth = tpHover ? 2.2 : 1.1;
  ctx.stroke();

  const ringCx = bedX + TARGET_PAD.x * s;
  const ringCy = bedY + TARGET_PAD.y * s;
  [0.39, 0.28, 0.16].forEach((frac) => {
    ctx.strokeStyle = tpHover ? 'rgba(214, 168, 79, 0.65)' : wire ? 'rgba(142,197,232,0.35)' : 'rgba(42, 37, 32, 0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, tpW * frac, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.fillStyle = wire ? '#e2a8d4' : '#1f2329';
  ctx.font = `600 ${Math.max(7.2, Math.min(9.5, 3.7 * s))}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(s < 1.85 ? 'TARGET' : 'TARGET · SCAN & STACK', ringCx, tpY - Math.max(6, 3.4 * s));
  ctx.fillStyle = wire ? 'rgba(142,197,232,0.7)' : 'rgba(28, 34, 44, 0.68)';
  ctx.font = `500 ${Math.max(6.8, Math.min(8.5, 3.2 * s))}px "JetBrains Mono", monospace`;
  ctx.fillText(`${stackCount}/${MAX_STACK} · ${stackMass.toFixed(1)} g`, ringCx, tpY + tpH + Math.max(10, 5.2 * s));
  ctx.restore();

  // Render grounded & stacked cubes sorted cleanly back-to-front then bottom-to-top
  const grounded = state.blocks
    .filter((b) => !b.held)
    .sort((a, b) => {
      if (a.zone === 'target' && b.zone === 'target') return a.stackIndex - b.stackIndex;
      return a.y - b.y;
    });
  for (const b of grounded) {
    drawBlock(ctx, b, state, t);
  }

  // Optical borescope laser sweep on Target Plinth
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

  // Rear Fixed Off-White X-Axis Beam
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
    ctx.fillStyle = '#2d333d';
    drawRoundedRect(ctx, bedX + 10, xBeamY + xBeamH * 0.34, bedW - 20, xBeamH * 0.32, 2);
    ctx.fill();
    ctx.fillStyle = '#232830';
    drawRoundedRect(ctx, bedX + bedW + footW + 3, xBeamY - 2, 10, xBeamH + 4, 2);
    ctx.fill();
  }
  ctx.restore();

  // Single-Arm Cantilevered Y-Boom riding on X-axis at gantry.x
  const gx = bedX + state.x * s;
  const gy = bedY + state.y * s;
  const zLiftPx = Math.max(0, state.z) * Z_VISUAL_SCALE * s;
  const headY = gy - zLiftPx; // physically coupled to held cube top face!
  const armW = Math.max(12, 6.2 * s);
  const armTop = xBeamY - armW * 0.45;
  const armBottom = bedY + bedH + 6;

  ctx.save();
  if (!wire) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.18)';
    ctx.fillRect(gx - armW / 2 + 5, bedY, armW, bedH + 2);
  }
  if (wire) {
    ctx.fillStyle = 'rgba(142,197,232,0.06)';
    ctx.strokeStyle = 'rgba(142,197,232,0.68)';
    ctx.lineWidth = 1.1;
    ctx.fillRect(gx - armW / 2, armTop, armW, armBottom - armTop);
    ctx.strokeRect(gx - armW / 2, armTop, armW, armBottom - armTop);
  } else {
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

    ctx.fillStyle = '#5c6573';
    ctx.fillRect(gx - armW * 0.14, armTop + 10, armW * 0.28, armBottom - armTop - 16);

    // Front Pastel-Pink Rounded Belt Tensioner Cap
    ctx.fillStyle = HD_PINK;
    drawRoundedRect(ctx, gx - armW * 0.56, armBottom - 8, armW * 1.12, 10, 4.5);
    ctx.fill();
    ctx.strokeStyle = HD_PINK_DARK;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Rear Z-Tower Carriage riding on X beam
    ctx.fillStyle = HD_BLUE;
    drawRoundedRect(ctx, gx - armW * 0.95, xBeamY - 6, armW * 1.9, xBeamH + 10, 4);
    ctx.fill();
    ctx.strokeStyle = HD_BLUE_DARK;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.fillStyle = HD_PINK;
    drawRoundedRect(ctx, gx - armW * 0.65, xBeamY - 3, armW * 1.3, xBeamH + 3, 3);
    ctx.fill();
    ctx.fillStyle = HD_WHITE;
    drawRoundedRect(ctx, gx - armW * 0.5, xBeamY - 9, armW, 8, 2.5);
    ctx.fill();
  }
  ctx.restore();

  // Held Cube rendered AFTER the Y-boom so it stays crisp and locked inside the jaws!
  if (state.heldBlockId) {
    const held = state.blocks.find((b) => b.id === state.heldBlockId);
    if (held) drawBlock(ctx, held, state, t);
  }

  // Sliding End-Effector Carriage & Jaws — centered strictly around (gx, headY)
  ctx.save();
  const cubeHalf = (BLOCK_SIZE * s) / 2;
  const jawThickness = 3.2;
  const jawSpan = state.heldBlockId ? cubeHalf + 0.5 : cubeHalf + 3.5 + state.gripOpen * 4.5;
  const carriageY = headY - cubeHalf - 6.5;
  const carriageH = 9.5;
  const pulse = 0.5 + 0.5 * Math.sin(nowSec * 3.1);

  // Drop-point reticle ON the bed plane at (gx, gy) so target XY is crystal clear!
  ctx.strokeStyle = state.heldBlockId
    ? `rgba(214, 168, 79, ${0.46 + pulse * 0.2})`
    : 'rgba(100, 152, 184, 0.4)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(gx, gy, Math.max(4, 2.4 * s), 0, Math.PI * 2);
  ctx.stroke();

  // Subtle vertical leadscrew link from bed-plane carriage position (gx, gy) up to lifted headY
  if (zLiftPx > 2) {
    ctx.strokeStyle = wire ? 'rgba(221,163,207,0.5)' : 'rgba(92,101,115,0.55)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, headY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (wire) {
    ctx.strokeStyle = '#dda3cf';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(gx - jawSpan - 2, carriageY, (jawSpan + 2) * 2, carriageH);
    ctx.strokeRect(gx - jawSpan - jawThickness, headY - cubeHalf * 0.55, jawThickness, cubeHalf * 1.1);
    ctx.strokeRect(gx + jawSpan, headY - cubeHalf * 0.55, jawThickness, cubeHalf * 1.1);
  } else {
    // Left & right opposing jaws hugging the exact left/right cube edges!
    ctx.fillStyle = '#252b36';
    drawRoundedRect(ctx, gx - jawSpan - jawThickness, headY - cubeHalf * 0.56, jawThickness, cubeHalf * 1.12, 1.5);
    ctx.fill();
    drawRoundedRect(ctx, gx + jawSpan, headY - cubeHalf * 0.56, jawThickness, cubeHalf * 1.12, 1.5);
    ctx.fill();

    // Vertical jaw arms connecting jaws up to the carriage bridge
    ctx.fillStyle = HD_PINK;
    ctx.fillRect(gx - jawSpan - jawThickness, carriageY + 2, jawThickness + 1.5, headY - cubeHalf * 0.56 - carriageY);
    ctx.fillRect(gx + jawSpan - 1.5, carriageY + 2, jawThickness + 1.5, headY - cubeHalf * 0.56 - carriageY);

    // Powder-blue carriage bridge above the held cube (keeps cube logo completely visible!)
    ctx.fillStyle = HD_BLUE;
    drawRoundedRect(ctx, gx - jawSpan - 5, carriageY, (jawSpan + 5) * 2, carriageH, 3.5);
    ctx.fill();
    ctx.strokeStyle = HD_BLUE_DARK;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pastel-pink center solenoid & load-cell cap
    ctx.fillStyle = HD_PINK;
    drawRoundedRect(ctx, gx - 10, carriageY - 3, 20, carriageH + 2, 3);
    ctx.fill();
    ctx.strokeStyle = HD_PINK_DARK;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Tiny status LED
    ctx.fillStyle = state.heldBlockId ? '#e2b85f' : '#10141c';
    ctx.beginPath();
    ctx.arc(gx, carriageY + 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.heldBlockId ? '#fff1c9' : '#92c4e2';
    ctx.beginPath();
    ctx.arc(gx, carriageY + 2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return t;
}
