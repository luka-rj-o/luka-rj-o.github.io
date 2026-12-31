import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2 } from 'lucide-react';

interface SlideDeckViewerProps {
  title: string;
  subtitle: string;
  pdfHref: string;
  slideCount: number;
  slidePrefix: string; // e.g. './media/huedini/symposium/slide-'
  itemLabel?: 'Slide' | 'Page' | 'Sheet';
  portrait?: boolean;
  onZoom?: (src: string, caption: string) => void;
}

/** Crisp dark-themed interactive slide/page/sheet viewer paired with the downloadable source PDF. */
export function SlideDeckViewer({
  title,
  subtitle,
  pdfHref,
  slideCount,
  slidePrefix,
  itemLabel = 'Slide',
  portrait = false,
  onZoom,
}: SlideDeckViewerProps) {
  const [idx, setIdx] = useState(0);
  const srcFor = (i: number) => `${slidePrefix}${String(i + 1).padStart(2, '0')}.webp`;
  const currentSrc = srcFor(idx);
  const itemLower = itemLabel.toLowerCase();

  const prev = () => setIdx((i) => (i - 1 + slideCount) % slideCount);
  const next = () => setIdx((i) => (i + 1) % slideCount);

  return (
    <div className="pdf-embed-shell">
      <div className="pdf-embed-bar">
        <div>
          <div style={{ fontWeight: 500, fontSize: '0.94rem', color: 'var(--ink-primary)' }}>{title}</div>
          <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
            {subtitle} · {itemLabel} {idx + 1} / {slideCount}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button type="button" className="gantry-icon-btn" onClick={prev} aria-label={`Previous ${itemLower}`}>
            <ChevronLeft size={14} />
          </button>
          <button type="button" className="gantry-icon-btn" onClick={next} aria-label={`Next ${itemLower}`}>
            <ChevronRight size={14} />
          </button>
          {onZoom && (
            <button
              type="button"
              className="gantry-icon-btn"
              onClick={() => onZoom(currentSrc, `${title} — ${itemLabel} ${idx + 1} of ${slideCount}`)}
            >
              <Maximize2 size={13} />
              Zoom
            </button>
          )}
          <a
            href={pdfHref}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
            style={{ minHeight: '36px', padding: '0.4rem 0.85rem', fontSize: '0.84rem' }}
          >
            Open PDF
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      <div
        className={`cad-carousel-stage${portrait ? ' is-portrait' : ''}`}
        style={{ background: portrait ? '#101318' : '#07080a' }}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') prev();
          else if (e.key === 'ArrowRight') next();
        }}
      >
        <button
          type="button"
          className="cad-stage-hit"
          style={{ padding: portrait ? '0.65rem' : 0 }}
          onClick={() => onZoom?.(currentSrc, `${title} — ${itemLabel} ${idx + 1} of ${slideCount}`)}
          aria-label={`Zoom ${itemLower} ${idx + 1}`}
        >
          <img
            src={currentSrc}
            alt={`${title} ${itemLower} ${idx + 1} of ${slideCount}`}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '0.4rem',
          padding: '0.7rem 0.9rem',
          overflowX: 'auto',
          borderTop: '1px solid var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        {Array.from({ length: slideCount }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Jump to ${itemLower} ${i + 1}`}
            style={{
              flexShrink: 0,
              width: portrait ? '42px' : '56px',
              aspectRatio: portrait ? '8.5 / 11' : '16 / 9',
              padding: 0,
              borderRadius: '4px',
              overflow: 'hidden',
              border: i === idx ? '1.5px solid var(--accent)' : '1px solid var(--border-hairline)',
              opacity: i === idx ? 1 : 0.55,
              backgroundColor: portrait ? '#fff' : '#000',
            }}
          >
            <img src={srcFor(i)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </button>
        ))}
      </div>
    </div>
  );
}
