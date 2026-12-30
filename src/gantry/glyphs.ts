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
      // Faithful Neuralink wave emblem + top-right geometric N (Neuralink-Emblem master)
      ctx.save();
      const sc = size / 26;
      ctx.scale(sc, sc);
      ctx.translate(-16, -11);
      const wave = new Path2D(
        'M 16.0 13.4 L 2.8 13.4 L 12.2 3.6 C 14.0 1.7 16.8 2.2 17.3 5.2 L 19.3 17.8 C 19.7 20.0 21.6 20.4 23.0 19.0 L 28.6 13.4 L 21.4 13.4'
      );
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 2.15;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
      ctx.miterLimit = 6;
      ctx.stroke(wave);
      const letterN = new Path2D(
        'M 24.4 8.6 V 2.2 H 25.8 L 27.75 6.05 V 2.2 H 29.0 V 8.6 H 27.65 L 25.65 4.65 V 8.6 Z'
      );
      ctx.fillStyle = inkColor;
      ctx.fill(letterN);
      ctx.restore();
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
      // Faithful Inertia PD mark: upright white 'i' stem + golden-yellow dot directly above
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-r * 0.22, -r * 0.18, r * 0.44, r * 0.96);
      ctx.fillStyle = '#ffc20e';
      ctx.beginPath();
      ctx.arc(0, -r * 0.56, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'TMMC': {
      // Faithful TMMC framed pointed-arch / stylized 'A' ribbon mark (TMMC logo master)
      ctx.save();
      const sc = size / 21;
      ctx.scale(sc, sc);
      ctx.translate(-12, -12);
      const tmmcPath = new Path2D(
        'M 9.85 4.65 H 6.2 C 4.1 4.65 3.65 5.4 3.55 7.4 L 3.2 19.3 C 3.15 21.3 4.1 22.2 6.0 22.2 H 8.4 L 12 8.6 L 15.6 22.2 H 18.0 C 19.9 22.2 20.85 21.3 20.8 19.3 L 20.45 7.4 C 20.35 5.4 19.9 4.65 17.8 4.65 H 14.15 L 14.82 6.75 H 17.4 C 18.15 6.75 18.35 7.1 18.4 7.9 L 18.7 19.1 C 18.72 19.95 18.35 20.2 17.9 20.0 L 12 1.4 L 6.1 20.0 C 5.65 20.2 5.28 19.95 5.3 19.1 L 5.6 7.9 C 5.65 7.1 5.85 6.75 6.6 6.75 H 9.18 Z'
      );
      ctx.fillStyle = '#ffffff';
      ctx.fill(tmmcPath);
      ctx.restore();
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
