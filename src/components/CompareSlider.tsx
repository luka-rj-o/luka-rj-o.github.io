import { useCallback, useRef, useState } from 'react';

interface CompareSliderProps {
  leftSrc: string;
  leftAlt: string;
  leftLabel: string;
  rightSrc: string;
  rightAlt: string;
  rightLabel: string;
  initialPos?: number;
}

/** Interactive CAD wireframe <-> studio render comparison slider. */
export function CompareSlider({
  leftSrc,
  leftAlt,
  leftLabel,
  rightSrc,
  rightAlt,
  rightLabel,
  initialPos = 44,
}: CompareSliderProps) {
  const [pos, setPos] = useState(initialPos);
  const dragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(4, Math.min(96, pct)));
  }, []);

  return (
    <div
      ref={containerRef}
      className="compare-stage"
      role="slider"
      tabIndex={0}
      aria-label={`Compare ${leftLabel} and ${rightLabel}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) updateFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setPos((p) => Math.max(4, p - 5));
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setPos((p) => Math.min(96, p + 5));
        }
      }}
    >
      <div className="compare-grid-bg" aria-hidden="true" />

      {/* Right layer (studio render full underneath) */}
      <div className="compare-layer">
        <img src={rightSrc} alt={rightAlt} draggable={false} />
      </div>

      {/* Left layer (CAD wireframe clipped cleanly) */}
      <div
        className="compare-layer"
        style={{
          clipPath: `inset(0 ${100 - pos}% 0 0)`,
          backgroundColor: '#0a0d13',
        }}
      >
        <div className="compare-grid-bg" aria-hidden="true" />
        <img src={leftSrc} alt={leftAlt} draggable={false} />
      </div>

      <div className="compare-divider" style={{ left: `${pos}%` }} aria-hidden="true">
        <div className="compare-knob">&lt;&gt;</div>
      </div>

      <div className="compare-labels" aria-hidden="true">
        <span className="compare-tag">{leftLabel}</span>
        <span className="compare-tag">{rightLabel}</span>
      </div>
    </div>
  );
}
