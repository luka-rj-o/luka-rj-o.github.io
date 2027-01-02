import { useState } from 'react';
import { ArrowLeft, ArrowRight, FileText, Flame } from 'lucide-react';
import { CASE_STUDIES, getCaseStudy } from '../data/projects';
import { CompareSlider } from '../components/CompareSlider';
import { CadCarousel } from '../components/CadCarousel';
import { HueDini3DViewer } from '../components/HueDini3DViewer';
import { SlideDeckViewer } from '../components/SlideDeckViewer';
import { OrgLogo, slugToOrgId } from '../components/OrgLogo';
import { renderHueDiniTitle } from '../components/HueDiniWordmark';
import { LightboxModal } from '../components/LightboxModal';
import { MiniGamesModal } from '../gantry/MiniGamesModal';
import { MiniGameId } from '../gantry/types';
import { navigate } from '../router';

const STORAGE_GAMES = 'lukasothen_gantry_games_v1';

interface CaseStudyViewProps {
  slug: string;
}

export function CaseStudyView({ slug }: CaseStudyViewProps) {
  const study = getCaseStudy(slug);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption?: string } | null>(null);
  const [pidOpen, setPidOpen] = useState(false);
  const [completedGames, setCompletedGames] = useState<MiniGameId[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GAMES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((x) => x === 'thermal-pid') as MiniGameId[];
        }
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const handleCompleteGame = (id: MiniGameId) => {
    setCompletedGames((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(STORAGE_GAMES, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  if (!study) {
    return (
      <main className="container" style={{ paddingBlock: '5rem' }}>
        <h1 className="display" style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>
          Project not found
        </h1>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('#/')}>
          <ArrowLeft size={16} />
          Back to portfolio
        </button>
      </main>
    );
  }

  const idx = CASE_STUDIES.findIndex((c) => c.slug === study.slug);
  const prev = CASE_STUDIES[(idx - 1 + CASE_STUDIES.length) % CASE_STUDIES.length];
  const next = CASE_STUDIES[(idx + 1) % CASE_STUDIES.length];

  return (
    <main className="container">
      <div className="case-layout">
        {/* Sticky Left Column */}
        <aside className="case-rail">
          <button
            type="button"
            className="btn-ghost back-link"
            onClick={() => navigate('#/')}
          >
            <ArrowLeft size={15} />
            Back to portfolio
          </button>

          <div>
            <div className="case-meta-line" style={{ marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span className="org-logo-tile" style={{ width: '32px', height: '32px' }}>
                <OrgLogo
                  id={slugToOrgId(study.slug)}
                  size={study.slug === 'neuralink' || study.slug === 'fsae-uprights' ? 17 : 24}
                  fillTile
                />
              </span>
              <span>{study.organization} · {study.dates}</span>
            </div>
            <h1 className="case-title">{renderHueDiniTitle(study.title)}</h1>
            <p className="case-role">
              {study.role} · {study.location}
            </p>
          </div>

          <div className="case-metrics">
            {study.metrics.map((m) => (
              <div key={m.value}>
                <div className="metric-val">{m.value}</div>
                <div className="metric-lbl">{m.label}</div>
              </div>
            ))}
          </div>

          {study.disclosure && (
            <div className="case-disclosure">{study.disclosure}</div>
          )}

          {study.downloads && study.downloads.length > 0 && (
            <div className="case-downloads">
              {study.downloads.map((dl) => (
                <a
                  key={dl.href}
                  href={dl.href}
                  target="_blank"
                  rel="noreferrer"
                  className="case-download-link"
                >
                  <FileText size={13} style={{ flexShrink: 0 }} />
                  <span>{dl.label}</span>
                </a>
              ))}
            </div>
          )}

          <nav className="case-anchors" aria-label="On this page">
            {study.sections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById(sec.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {sec.heading}
              </a>
            ))}
          </nav>
        </aside>

        {/* Right Narrative Column */}
        <article className="case-content">
          <div className="case-hero-frame">
            {study.upcoming ? (
              <div className="case-hero-upcoming">
                <span className="org-logo-tile" style={{ width: '52px', height: '52px', borderRadius: '10px' }}>
                  <OrgLogo id={slugToOrgId(study.slug)} size={36} fillTile />
                </span>
                <div className="case-step-eyebrow" style={{ marginBottom: 0 }}>
                  Upcoming Placement
                </div>
                <div className="display" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.25rem)', fontWeight: 600 }}>
                  {study.organization}
                </div>
                <p style={{ margin: 0, color: 'var(--ink-secondary)', maxWidth: '46ch', fontSize: '0.98rem' }}>
                  {study.role}. Case study details and hardware highlights will be added after the placement.
                </p>
              </div>
            ) : study.heroCompare ? (
              <div style={{ aspectRatio: '16 / 10' }}>
                <CompareSlider
                  leftSrc={study.heroCompare.leftSrc}
                  leftAlt={study.heroCompare.leftAlt}
                  leftLabel={study.heroCompare.leftLabel}
                  rightSrc={study.heroCompare.rightSrc}
                  rightAlt={study.heroCompare.rightAlt}
                  rightLabel={study.heroCompare.rightLabel}
                />
              </div>
            ) : study.heroVideo ? (
              <video
                src={study.heroVideo}
                poster={study.heroImage}
                controls
                muted
                playsInline
                style={{ width: '100%', display: 'block', backgroundColor: '#0c0e12' }}
              />
            ) : study.heroStudio ? (
              <div className={`case-hero-studio${study.heroStudioLight ? ' is-light' : ''}`}>
                {!study.heroStudioLight && <div className="compare-grid-bg" aria-hidden="true" />}
                <div className="case-hero-studio-inner">
                  <img src={study.heroImage} alt={study.heroAlt} />
                </div>
              </div>
            ) : (
              <img
                src={study.heroImage}
                alt={study.heroAlt}
                style={study.heroPosition ? { objectPosition: study.heroPosition } : undefined}
              />
            )}
          </div>

          {study.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="case-section">
              {sec.stepLabel && <div className="case-step-eyebrow">{sec.stepLabel}</div>}
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {sec.bullets && (
                <ul>
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {sec.videos && sec.videos.length > 0 && (
                <div className="gallery-grid">
                  {sec.videos.map((vid) => (
                    <figure
                      key={vid.src}
                      className="gallery-card"
                      style={{ margin: 0, cursor: 'default' }}
                    >
                      <div className="gallery-card-frame">
                        <video
                          src={vid.src}
                          controls
                          muted
                          loop
                          playsInline
                          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', backgroundColor: '#0c0e12' }}
                        />
                      </div>
                      <figcaption className="gallery-caption">{vid.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
              {sec.interactive3D === 'hue-dini' && (
                <div style={{ marginTop: '1.25rem' }}>
                  <HueDini3DViewer />
                </div>
              )}
              {sec.cadCarousel && sec.cadCarousel.length > 0 && (
                <div style={{ marginTop: '1.25rem' }}>
                  <CadCarousel
                    slides={sec.cadCarousel}
                    onZoom={(slide) => setLightbox({ src: slide.src, alt: slide.alt, caption: slide.caption })}
                  />
                </div>
              )}
              {sec.cadCarousels && sec.cadCarousels.length > 0 && (
                <div style={{ display: 'grid', gap: '1.25rem', marginTop: '1.25rem' }}>
                  {sec.cadCarousels.map((car, cIdx) => (
                    <CadCarousel
                      key={car.title ?? cIdx}
                      title={car.title}
                      slides={car.slides}
                      onZoom={(slide) => setLightbox({ src: slide.src, alt: slide.alt, caption: slide.caption })}
                    />
                  ))}
                </div>
              )}
              {sec.embeddedPdf && (
                <div style={{ marginTop: '1.25rem' }}>
                  <SlideDeckViewer
                    title={sec.embeddedPdf.title}
                    subtitle={sec.embeddedPdf.subtitle}
                    pdfHref={sec.embeddedPdf.src}
                    slideCount={sec.embeddedPdf.pageCount}
                    slidePrefix={sec.embeddedPdf.pagePrefix}
                    itemLabel={sec.embeddedPdf.itemLabel}
                    portrait={sec.embeddedPdf.portrait}
                    onZoom={(src, caption) => setLightbox({ src, alt: caption, caption })}
                  />
                </div>
              )}
              {sec.gallery && sec.gallery.length > 0 && (
                <div className={`gallery-grid${sec.galleryColumns === 3 ? ' is-three' : ''}`}>
                  {sec.gallery.map((item) => (
                    <button
                      key={item.src}
                      type="button"
                      className={`gallery-card${item.wide ? ' is-wide' : ''}${item.contain ? ' is-contain' : ''}${item.lightBg ? ' is-light' : ''}${item.portrait ? ' is-portrait' : ''}`}
                      onClick={() => setLightbox({ src: item.src, alt: item.alt, caption: item.caption })}
                    >
                      <div className="gallery-card-frame">
                        <img src={item.src} alt={item.alt} />
                      </div>
                      <div className="gallery-caption">{item.caption}</div>
                    </button>
                  ))}
                </div>
              )}
              {sec.interactivePid && (
                <div className="pid-callout">
                  <div>
                    <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '0.2rem' }}>
                      Interactive Thermal Loop
                    </div>
                    <div style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)' }}>
                      {sec.interactivePidText ??
                        'Tune Kp, Ki, Kd, and thermal interface material (TIM) inside the 3-stage chamber PID simulation.'}
                    </div>
                  </div>
                  <button type="button" className="btn btn-accent" onClick={() => setPidOpen(true)}>
                    <Flame size={15} />
                    <span>Launch Thermal PID Tuner</span>
                  </button>
                </div>
              )}
            </section>
          ))}

          {/* Prev / Next pager */}
          <div className="case-pager">
            <a
              href={`#/work/${prev.slug}`}
              className="pager-link"
              onClick={(e) => {
                e.preventDefault();
                navigate(`#/work/${prev.slug}`);
              }}
            >
              <span className="pager-lbl" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <ArrowLeft size={12} /> Previous
              </span>
              <span className="pager-title">{renderHueDiniTitle(prev.shortTitle)}</span>
            </a>

            <a
              href={`#/work/${next.slug}`}
              className="pager-link is-next"
              onClick={(e) => {
                e.preventDefault();
                navigate(`#/work/${next.slug}`);
              }}
            >
              <span className="pager-lbl" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                Next <ArrowRight size={12} />
              </span>
              <span className="pager-title">{renderHueDiniTitle(next.shortTitle)}</span>
            </a>
          </div>
        </article>
      </div>

      {lightbox && (
        <LightboxModal
          src={lightbox.src}
          alt={lightbox.alt}
          caption={lightbox.caption}
          onClose={() => setLightbox(null)}
        />
      )}
      {pidOpen && (
        <MiniGamesModal
          initialGame="thermal-pid"
          completed={completedGames}
          onComplete={handleCompleteGame}
          onClose={() => setPidOpen(false)}
        />
      )}
    </main>
  );
}
