import { BlockId } from './types';

/** Draw faithful simplified brand/project emblem centered at (cx, cy) on each gantry cube face. */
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
      // Approved Neuralink angular N + baseline wave
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, r * 0.52);
      ctx.lineTo(-r * 0.68, -r * 0.52);
      ctx.lineTo(r * 0.25, r * 0.48);
      ctx.lineTo(r * 0.72, -r * 0.52);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, r * 0.52);
      ctx.lineTo(r * 0.72, r * 0.52);
      ctx.stroke();
      break;
    }

    case 'HUE': {
      // Top-hat silhouette framing cantilevered arm + tiny RGB cube (Symposium Slide 1)
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, r * 0.6);
      ctx.lineTo(r * 0.85, r * 0.6);
      ctx.moveTo(-r * 0.55, r * 0.6);
      ctx.lineTo(-r * 0.55, -r * 0.58);
      ctx.lineTo(r * 0.55, -r * 0.58);
      ctx.lineTo(r * 0.55, r * 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.36, r * 0.4);
      ctx.lineTo(-r * 0.36, -r * 0.22);
      ctx.lineTo(r * 0.22, -r * 0.22);
      ctx.moveTo(r * 0.08, -r * 0.22);
      ctx.lineTo(r * 0.08, r * 0.04);
      ctx.stroke();
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(-r * 0.14, r * 0.08, r * 0.44, r * 0.22);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-r * 0.14, r * 0.28, r * 0.22, r * 0.22);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(r * 0.08, r * 0.28, r * 0.22, r * 0.22);
      break;
    }

    case 'FSAE': {
      // Slanted italic 'FE' + 3x4 alternating gold checkerboard (uwfsae.ca)
      ctx.save();
      ctx.transform(1, 0, -0.24, 1, 0, 0);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.max(8, size * 0.54)}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FE', -r * 0.28, r * 0.04);
      // 3x4 checkerboard right of FE
      const cs = r * 0.21;
      const sx = r * 0.32;
      const sy = -r * 0.42;
      ctx.fillStyle = '#f2a900';
      const cells = [
        [0, 0], [2, 0],
        [1, 1],
        [0, 2], [2, 2],
        [1, 3],
      ];
      for (const [cx0, cy0] of cells) {
        ctx.fillRect(sx + cx0 * cs, sy + cy0 * cs, cs * 0.92, cs * 0.92);
      }
      ctx.restore();
      break;
    }

    case 'INR': {
      // Faithful Inertia PD favicon: italic lowercase 'a' + golden-yellow top-right dot
      ctx.save();
      ctx.transform(1, 0, -0.2, 1, 0, 0);
      ctx.fillStyle = inkColor;
      ctx.font = `700 ${Math.max(10, size * 0.92)}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('a', -r * 0.16, r * 0.08);
      ctx.restore();
      ctx.fillStyle = '#fdb913';
      ctx.beginPath();
      ctx.arc(r * 0.48, -r * 0.48, Math.max(2, r * 0.22), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'TMMC': {
      // Faithful TMMC framed pointed-arch / stylized 'A' ribbon (tmmc.ca & airbag BOM)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.4, size * 0.14);
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, -r * 0.48);
      ctx.lineTo(-r * 0.65, -r * 0.48);
      ctx.quadraticCurveTo(-r * 0.82, -r * 0.48, -r * 0.82, -r * 0.28);
      ctx.lineTo(-r * 0.82, r * 0.3);
      ctx.quadraticCurveTo(-r * 0.82, r * 0.56, -r * 0.52, r * 0.48);
      ctx.lineTo(-r * 0.3, r * 0.25);
      ctx.lineTo(0, -r * 0.54);
      ctx.lineTo(r * 0.3, r * 0.25);
      ctx.lineTo(r * 0.52, r * 0.48);
      ctx.quadraticCurveTo(r * 0.82, r * 0.56, r * 0.82, r * 0.3);
      ctx.lineTo(r * 0.82, -r * 0.28);
      ctx.quadraticCurveTo(r * 0.82, -r * 0.48, r * 0.65, -r * 0.48);
      ctx.lineTo(r * 0.22, -r * 0.48);
      ctx.stroke();
      break;
    }

    case 'NSWD': {
      // Faithful North Star 8-point compass star on deep navy (northstarwindows.com)
      ctx.fillStyle = '#ffffff';
      // 4 shorter diagonal rays
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const ang = Math.PI / 4 + (i * Math.PI) / 2;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        const px = -dy;
        const py = dx;
        ctx.moveTo(px * r * 0.14, py * r * 0.14);
        ctx.lineTo(dx * r * 0.58, dy * r * 0.58);
        ctx.lineTo(-px * r * 0.14, -py * r * 0.14);
        ctx.closePath();
      }
      ctx.fill();
      // 4 long sharp cardinal rays
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(r * 0.18, -r * 0.18);
      ctx.lineTo(r * 0.9, 0);
      ctx.lineTo(r * 0.18, r * 0.18);
      ctx.lineTo(0, r * 0.9);
      ctx.lineTo(-r * 0.18, r * 0.18);
      ctx.lineTo(-r * 0.9, 0);
      ctx.lineTo(-r * 0.18, -r * 0.18);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'CNC': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.88); ctx.lineTo(0, -r * 0.44);
      ctx.moveTo(0, r * 0.44); ctx.lineTo(0, r * 0.88);
      ctx.moveTo(-r * 0.88, 0); ctx.lineTo(-r * 0.44, 0);
      ctx.moveTo(r * 0.44, 0); ctx.lineTo(r * 0.88, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.34);
      ctx.lineTo(r * 0.32, r * 0.28);
      ctx.lineTo(-r * 0.32, r * 0.28);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'LAB': {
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
      ctx.lineTo(0, r * 0.04);
      ctx.lineTo(r * 0.66, -r * 0.34);
      ctx.moveTo(0, r * 0.04);
      ctx.lineTo(0, r * 0.74);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
