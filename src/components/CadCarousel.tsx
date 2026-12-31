import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

export interface CadSlide {
  src: string;
  alt: string;
  label: string;
  caption: string;
  lightBg?: boolean;
}

interface CadCarouselProps {
  slides: CadSlide[];
  title?: string;
  onZoom?: (slide: CadSlide) => void;
}

/** Spacious studio CAD render carousel with tab controls and click-to-zoom. */
export function CadCarousel({ slides, title, onZoom }: CadCarouselProps) {
  const [index, setIndex] = useState(0);
  const current = slides[index];

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <div className="cad-carousel">
      <div className="cad-carousel-bar">
        <div className="cad-carousel-tabs" role="tablist" aria-label={title ?? 'CAD views'}>
          {title && (
            <span className="mono cad-carousel-title">{title}</span>
          )}
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={`cad-tab${i === index ? ' is-active' : ''}`}
              onClick={() => setIndex(i)}
            >
              {slide.label}
            </button>
          ))}
        </div>
        <div className="cad-carousel-actions">
          <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            {index + 1} / {slides.length}
          </span>
          {onZoom && (
            <button
              type="button"
              className="gantry-icon-btn"
              onClick={() => onZoom(current)}
              aria-label="Inspect render full screen"
            >
              <Maximize2 size={13} />
              Zoom
            </button>
          )}
        </div>
      </div>

      <div className={`cad-carousel-stage${current.lightBg ? ' is-light' : ''}`}>
        {!current.lightBg && <div className="compare-grid-bg" aria-hidden="true" />}
        <button
          type="button"
          className="cad-stage-hit"
          onClick={() => onZoom?.(current)}
          aria-label={`Zoom ${current.label}`}
        >
          <img src={current.src} alt={current.alt} />
        </button>

        <button type="button" className="carousel-nav-btn is-prev" onClick={prev} aria-label="Previous CAD view">
          <ChevronLeft size={20} />
        </button>
        <button type="button" className="carousel-nav-btn is-next" onClick={next} aria-label="Next CAD view">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="cad-carousel-caption">{current.caption}</div>
    </div>
  );
}
