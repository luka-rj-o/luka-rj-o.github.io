import { useState } from 'react';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { CASE_STUDIES, getCaseStudy } from '../data/projects';
import { CompareSlider } from '../components/CompareSlider';
import { CadCarousel } from '../components/CadCarousel';
import { HueDini3DViewer } from '../components/HueDini3DViewer';
import { SlideDeckViewer } from '../components/SlideDeckViewer';
import { OrgLogo, slugToOrgId } from '../components/OrgLogo';
import { LightboxModal } from '../components/LightboxModal';
import { navigate } from '../router';

interface CaseStudyViewProps {
  slug: string;
}

export function CaseStudyView({ slug }: CaseStudyViewProps) {
  const study = getCaseStudy(slug);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption?: string } | null>(null);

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
            className="btn-ghost"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: 0,
              width: 'fit-content',
              fontSize: '0.88rem',
            }}
            onClick={() => navigate('#/')}
          >
            <ArrowLeft size={15} />
            Back to portfolio
          </button>

          <div>
            <div className="case-meta-line" style={{ marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span className="org-logo-tile" style={{ width: '28px', height: '28px' }}>
                <OrgLogo id={slugToOrgId(study.slug)} size={16} />
              </span>
              <span>{study.organization} · {study.dates}</span>
            </div>
            <h1 className="case-title">{study.title}</h1>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {study.downloads.map((dl) => (
                <a
                  key={dl.href}
                  href={dl.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  style={{ justifyContent: 'flex-start', fontSize: '0.85rem', minHeight: '38px' }}
                >
                  <FileText size={14} />
                  {dl.label}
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
            {study.heroCompare ? (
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
            ) : study.slug === 'hue-dini' ? (
              <div
                style={{
                  position: 'relative',
                  aspectRatio: '16 / 10',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 'clamp(1rem, 2.5vw, 2rem)',
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(146, 196, 226, 0.1), transparent 68%), #0c0f14',
                }}
              >
                <div className="compare-grid-bg" aria-hidden="true" />
                <img
                  src={study.heroImage}
                  alt={study.heroAlt}
                  style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%', objectFit: 'contain', maxHeight: '480px' }}
                />
              </div>
            ) : (
              <img src={study.heroImage} alt={study.heroAlt} />
            )}
          </div>

          {study.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="case-section">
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
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', backgroundColor: '#0c0e12' }}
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
              {sec.embeddedPdf && (
                <div style={{ marginTop: '1.25rem' }}>
                  <SlideDeckViewer
                    title={sec.embeddedPdf.title}
                    subtitle={sec.embeddedPdf.subtitle}
                    pdfHref={sec.embeddedPdf.src}
                    slideCount={19}
                    slidePrefix="./media/huedini/symposium/slide-"
                    onZoom={(src, caption) => setLightbox({ src, alt: caption, caption })}
                  />
                </div>
              )}
              {sec.gallery && sec.gallery.length > 0 && (
                <div className="gallery-grid">
                  {sec.gallery.map((item) => (
                    <button
                      key={item.src}
                      type="button"
                      className={`gallery-card${item.wide ? ' is-wide' : ''}${item.contain ? ' is-contain' : ''}`}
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
              <span className="pager-title">{prev.shortTitle}</span>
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
              <span className="pager-title">{next.shortTitle}</span>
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
    </main>
  );
}
