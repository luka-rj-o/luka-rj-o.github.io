import { BlockId } from './types';

/** Draw simplified brand/project emblem centered at (cx, cy) inside a gantry cube face. */
export function drawCubeLogo(
  ctx: CanvasRenderingContext2D,
  id: BlockId,
  cx: number,
  cy: number,
  size: number,
  inkColor: string
): void {
  const r = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineWidth = Math.max(1.15, size * 0.115);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (id) {
    case 'NLK': {
      // Stylized Neuralink N + baseline wave
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, r * 0.55);
      ctx.lineTo(-r * 0.68, -r * 0.55);
      ctx.lineTo(r * 0.25, r * 0.5);
      ctx.lineTo(r * 0.72, -r * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, r * 0.55);
      ctx.lineTo(r * 0.72, r * 0.55);
      ctx.stroke();
      break;
    }

    case 'HUE': {
      // Minimalist Hue-Dini top-hat / portal lifting a tiny cube
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.62);
      ctx.lineTo(r * 0.82, r * 0.62);
      ctx.moveTo(-r * 0.52, r * 0.62);
      ctx.lineTo(-r * 0.52, -r * 0.58);
      ctx.lineTo(r * 0.52, -r * 0.58);
      ctx.lineTo(r * 0.52, r * 0.62);
      ctx.moveTo(-r * 0.52, -r * 0.22);
      ctx.lineTo(r * 0.52, -r * 0.22);
      ctx.moveTo(0, -r * 0.22);
      ctx.lineTo(0, r * 0.08);
      ctx.stroke();
      ctx.fillRect(-r * 0.24, r * 0.12, r * 0.48, r * 0.42);
      break;
    }

    case 'FSAE': {
      // Top-down open-wheel Formula car silhouette
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.78);
      ctx.lineTo(r * 0.22, -r * 0.12);
      ctx.lineTo(r * 0.18, r * 0.65);
      ctx.lineTo(-r * 0.18, r * 0.65);
      ctx.lineTo(-r * 0.22, -r * 0.12);
      ctx.closePath();
      ctx.fill();
      // Front wing
      ctx.beginPath();
      ctx.moveTo(-r * 0.46, -r * 0.66);
      ctx.lineTo(r * 0.46, -r * 0.66);
      ctx.stroke();
      // 4 slick tires
      ctx.fillRect(-r * 0.72, -r * 0.44, r * 0.28, r * 0.36);
      ctx.fillRect(r * 0.44, -r * 0.44, r * 0.28, r * 0.36);
      ctx.fillRect(-r * 0.76, r * 0.22, r * 0.32, r * 0.42);
      ctx.fillRect(r * 0.44, r * 0.22, r * 0.32, r * 0.42);
      break;
    }

    case 'CNC': {
      // Milling crosshair + triangle cutter
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(0, -r * 0.46);
      ctx.moveTo(0, r * 0.46);
      ctx.lineTo(0, r * 0.9);
      ctx.moveTo(-r * 0.9, 0);
      ctx.lineTo(-r * 0.46, 0);
      ctx.moveTo(r * 0.46, 0);
      ctx.lineTo(r * 0.9, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.36);
      ctx.lineTo(r * 0.34, r * 0.28);
      ctx.lineTo(-r * 0.34, r * 0.28);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'INR': {
      // Bold I with opposing inertia arcs
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, -r * 0.56);
      ctx.lineTo(r * 0.28, -r * 0.56);
      ctx.moveTo(-r * 0.28, r * 0.56);
      ctx.lineTo(r * 0.28, r * 0.56);
      ctx.moveTo(0, -r * 0.56);
      ctx.lineTo(0, r * 0.56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, -Math.PI * 0.28, Math.PI * 0.28);
      ctx.stroke();
      break;
    }

    case 'TMMC': {
      // Iconic triple-ellipse Toyota emblem
      ctx.lineWidth = Math.max(1.05, size * 0.1);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.86, r * 0.54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.26, r * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.18, r * 0.54, r * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'NSWD': {
      // 4-point North Star inside window frame
      ctx.strokeRect(-r * 0.68, -r * 0.68, r * 1.36, r * 1.36);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.52);
      ctx.lineTo(r * 0.15, -r * 0.15);
      ctx.lineTo(r * 0.52, 0);
      ctx.lineTo(r * 0.15, r * 0.15);
      ctx.lineTo(0, r * 0.52);
      ctx.lineTo(-r * 0.15, r * 0.15);
      ctx.lineTo(-r * 0.52, 0);
      ctx.lineTo(-r * 0.15, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'LAB': {
      // Isometric lattice cube
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(r * 0.66, -r * 0.34);
      ctx.lineTo(r * 0.66, r * 0.36);
      ctx.lineTo(0, r * 0.74);
      ctx.lineTo(-r * 0.66, r * 0.36);
      ctx.lineTo(-r * 0.66, -r * 0.34);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.66, -r * 0.34);
      ctx.lineTo(0, 0.04 * r);
      ctx.lineTo(r * 0.66, -r * 0.34);
      ctx.moveTo(0, 0.04 * r);
      ctx.lineTo(0, r * 0.74);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
