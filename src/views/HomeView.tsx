import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Copy, Check, FileText, Linkedin, Mail, Play, Pause } from 'lucide-react';
import { CASE_STUDIES, EXPERIENCE_SLUGS, getCaseStudy } from '../data/projects';
import { ARCHIVE_PROJECTS, ArchiveProject } from '../data/archive';
import { ArchiveModal } from '../components/ArchiveModal';
import { OrgLogo, slugToOrgId } from '../components/OrgLogo';
import { GantryPlayground } from '../gantry/GantryPlayground';
import { navigate } from '../router';

export function HomeView() {
  const [nlkVideo, setNlkVideo] = useState(false);
  const [selectedArchive, setSelectedArchive] = useState<ArchiveProject | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const nlk = getCaseStudy('neuralink')!;
  const hue = getCaseStudy('hue-dini')!;
  const fsae = getCaseStudy('fsae-uprights')!;
  const cnc = getCaseStudy('desktop-cnc')!;
  const experiences = EXPERIENCE_SLUGS.map((s) => CASE_STUDIES.find((c) => c.slug === s)!);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('lothen@uwaterloo.ca');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = 'mailto:lothen@uwaterloo.ca';
    }
  };

  return (
    <main>
      {/* Opening Hero — full-bleed asymmetric photograph with quiet targeted scrim */}
      <section className="hero" aria-label="Introduction">
        <div className="hero-media">
          <img
            src="./media/fsae/hero-upright.webp"
            alt="Hoosier racing tire and CNC-machined 7075-T6 aluminum Formula Electric upright"
          />
        </div>
        <div className="hero-scrim" aria-hidden="true" />

        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title display">Lukas Othen</h1>
            <p className="hero-lead">
              Mechanical Engineering at the University of Waterloo. Designing, simulating, and building hardware across brain interfaces, motorsport, medical devices, and automotive manufacturing.
            </p>
            <p className="hero-anchor">
              Neuralink · Inertia · Toyota · UW Formula Electric
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const el = document.getElementById('work');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Featured projects
                <ArrowRight size={16} />
              </button>
              <a href="#/gantry" className="btn btn-secondary">
                Launch Hue-Dini Gantry
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects — Changing scale across 4 flagship builds */}
      <section id="work" className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title display">Featured projects</h2>
            <p className="section-sub">
              Four hardware programs spanning thermal R&amp;D, autonomous robotics, suspension design, and custom CNC fabrication.
            </p>
          </div>

          <div className="work-stack">
            {/* 1. Neuralink — full-width 12-column band */}
            <article className="feature-band">
              <div className="feature-media">
                {nlkVideo && nlk.heroVideo ? (
                  <video
                    src={nlk.heroVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                    poster={nlk.heroImage}
                  />
                ) : (
                  <img className="zoomable" src={nlk.heroImage} alt={nlk.heroAlt} />
                )}
                {nlk.heroVideo && (
                  <button
                    type="button"
                    className="feature-media-toggle"
                    onClick={() => setNlkVideo((v) => !v)}
                  >
                    {nlkVideo ? <Pause size={13} /> : <Play size={13} />}
                    {nlkVideo ? 'Show rig photo' : 'Play dashboard'}
                  </button>
                )}
              </div>

              <div className="feature-body">
                <div>
                  <div className="feature-meta mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <OrgLogo id={slugToOrgId(nlk.slug)} size={15} />
                    <span>{nlk.organization} · {nlk.dates}</span>
                  </div>
                  <h3 className="feature-title">{nlk.title}</h3>
                  <p className="feature-summary">{nlk.summary}</p>
                </div>

                <div>
                  <div className="metrics-row">
                    {nlk.metrics.map((m) => (
                      <div key={m.value}>
                        <div className="metric-val">{m.value}</div>
                        <div className="metric-lbl">{m.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="feature-actions" style={{ marginTop: '1.35rem' }}>
                    <a href={`#/work/${nlk.slug}`} className="btn btn-secondary">
                      Read case study
                      <ArrowUpRight size={15} />
                    </a>
                  </div>
                </div>
              </div>
            </article>

            {/* 2. Hue-Dini — interactive CAD Wireframe <-> Studio Render slider */}
            <article className="feature-band is-reversed">
              <div className="feature-body">
                <div>
                  <div className="feature-meta mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <OrgLogo id={slugToOrgId(hue.slug)} size={15} />
                    <span>ME380 Group 8 · {hue.dates}</span>
                  </div>
                  <h3 className="feature-title">{hue.title}</h3>
                  <p className="feature-summary">{hue.summary}</p>
                </div>

                <div>
                  <div className="metrics-row">
                    {hue.metrics.map((m) => (
                      <div key={m.value}>
                        <div className="metric-val">{m.value}</div>
                        <div className="metric-lbl">{m.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="feature-actions" style={{ marginTop: '1.35rem' }}>
                    <a href={`#/work/${hue.slug}`} className="btn btn-secondary">
                      Read case study
                      <ArrowUpRight size={15} />
                    </a>
                    <a href="#/gantry" className="btn btn-accent">
                      Operate in Gantry
                    </a>
                  </div>
                </div>
              </div>

              <div
                className="feature-media"
                style={{
                  minHeight: '410px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 'clamp(1rem, 2.2vw, 1.85rem)',
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(146, 196, 226, 0.1), transparent 68%), #0c0f14',
                }}
              >
                <div className="compare-grid-bg" aria-hidden="true" />
                <img
                  className="zoomable"
                  src={hue.heroImage}
                  alt={hue.heroAlt}
                  style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
            </article>

            {/* 3 & 4. Asymmetric 7/5 split — FSAE Uprights & Desktop CNC */}
            <div className="split-7-5">
              <article className="project-card">
                <div className="project-card-media">
                  <img src="./media/fsae/car-action.webp" alt="UW Formula Electric car racing on track" />
                </div>
                <div className="project-card-body">
                  <div>
                    <div className="feature-meta mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <OrgLogo id={slugToOrgId(fsae.slug)} size={15} />
                      <span>{fsae.organization} · {fsae.dates}</span>
                    </div>
                    <h3 className="feature-title" style={{ fontSize: 'clamp(1.45rem, 2.2vw, 1.9rem)' }}>
                      {fsae.title}
                    </h3>
                    <p className="feature-summary">{fsae.summary}</p>
                  </div>
                  <div>
                    <div className="metrics-row">
                      {fsae.metrics.map((m) => (
                        <div key={m.value}>
                          <div className="metric-val">{m.value}</div>
                          <div className="metric-lbl">{m.label}</div>
                        </div>
                      ))}
                    </div>
                    <div className="feature-actions" style={{ marginTop: '1.25rem' }}>
                      <a href={`#/work/${fsae.slug}`} className="btn btn-secondary">
                        Read case study
                        <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </div>
                </div>
              </article>

              <article className="project-card">
                <div className="project-card-media">
                  <img src={cnc.heroImage} alt={cnc.heroAlt} />
                </div>
                <div className="project-card-body">
                  <div>
                    <div className="feature-meta mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <OrgLogo id={slugToOrgId(cnc.slug)} size={15} />
                      <span>{cnc.organization} · {cnc.dates}</span>
                    </div>
                    <h3 className="feature-title" style={{ fontSize: 'clamp(1.4rem, 2vw, 1.75rem)' }}>
                      {cnc.title}
                    </h3>
                    <p className="feature-summary">{cnc.summary}</p>
                  </div>
                  <div>
                    <div className="metrics-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
                      {cnc.metrics.slice(0, 2).map((m) => (
                        <div key={m.value}>
                          <div className="metric-val">{m.value}</div>
                          <div className="metric-lbl">{m.label}</div>
                        </div>
                      ))}
                    </div>
                    <div className="feature-actions" style={{ marginTop: '1.25rem' }}>
                      <a href={`#/work/${cnc.slug}`} className="btn btn-secondary">
                        Read case study
                        <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded Interactive Hue-Dini Gantry Bay */}
      <section id="gantry-preview" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title display">Play with the Hue-Dini Gantry</h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
              <p className="section-sub">
                Drop any cube on the Target Plinth to inspect a project, launch the Thermal PID Tuner, or stack cubes to unlock personal vault tiles.
              </p>
              <a href="#/gantry" className="btn btn-secondary">
                Full-screen bay
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          <GantryPlayground compact={true} />
        </div>
      </section>

      {/* Co-op Experience Index */}
      <section id="experience" className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title display">Experience</h2>
            <p className="section-sub">
              Four co-op terms across brain interfaces, consulting product development, automotive launch, and automated manufacturing.
            </p>
          </div>

          <div className="exp-list">
            {experiences.map((exp) => (
              <a
                key={exp.slug}
                href={`#/work/${exp.slug}`}
                className="exp-row"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`#/work/${exp.slug}`);
                }}
              >
                <span className="exp-date">{exp.dates}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', minWidth: 0 }}>
                  <span className="org-logo-tile">
                    <OrgLogo id={slugToOrgId(exp.slug)} size={20} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="exp-company">{exp.organization}</div>
                    <div className="exp-role">
                      {exp.role} · {exp.location}
                    </div>
                  </div>
                </div>
                <div className="exp-result">{exp.experienceResult}</div>
                <span className="exp-arrow">
                  Details
                  <ArrowRight size={15} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Lab & Archive — 3 personal builds (NO BARL-E) */}
      <section id="archive" className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title display">Lab &amp; archive</h2>
            <p className="section-sub">
              Smaller personal studies in topology optimization, rapid prototyping, and CNC redesign.
            </p>
          </div>

          <div className="archive-grid">
            {ARCHIVE_PROJECTS.map((proj) => (
              <button
                key={proj.id}
                type="button"
                className="archive-item"
                onClick={() => setSelectedArchive(proj)}
              >
                <div
                  className="archive-thumb"
                  style={proj.thumbContain ? { padding: '0.65rem', backgroundColor: '#0e1015' } : undefined}
                >
                  <img
                    src={proj.thumb}
                    alt={proj.thumbAlt}
                    style={proj.thumbContain ? { objectFit: 'contain' } : undefined}
                  />
                </div>
                <div className="archive-copy">
                  <h3 className="archive-title">{proj.title}</h3>
                  <p className="archive-desc">{proj.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* About & Documents */}
      <section id="about" className="section">
        <div className="container">
          <div className="about-grid">
            <div className="about-media-stack">
              <div className="about-photo-main">
                <img
                  src="./media/brand/hero-e7.webp"
                  alt="University of Waterloo Engineering 7 building photographed on film at dusk"
                />
              </div>
              <div className="about-photo-secondary">
                <div className="about-photo-sub">
                  <img
                    src="./media/about/fsae-track.webp"
                    alt="Lukas driving UW Formula Electric car on track"
                  />
                </div>
                <div className="about-photo-sub">
                  <img
                    src="./media/personal/waterski.webp"
                    alt="Lukas slalom waterskiing throwing a tall spray wall"
                    style={{ objectPosition: '50% 42%' }}
                  />
                </div>
              </div>
            </div>

            <div className="about-copy">
              <h2 className="section-title display" style={{ marginBottom: '1.35rem' }}>
                About me
              </h2>
              <p>
                I was born and raised in Toronto and study Mechanical Engineering at the University of Waterloo (Class of 2028, 3.94 CGPA). Most of my work sits where simulation meets physical hardware — taking an FEA model, tolerance stack, or test plan all the way to machined parts on a bench.
              </p>
              <p>
                Through Formula Electric and co-op terms at Neuralink, Inertia Product Development, Toyota, and North Star, I have worked across thermal validation, medical device mechanisms, automotive pilot lines, and high-throughput manufacturing.
              </p>
              <p>
                Outside engineering, I spend time around motorsport, basketball, waterskiing, and digital and 35mm film photography.
              </p>

              <div className="about-signature">
                <img src="./media/brand/signature.png" alt="Lukas Othen signature" />
                <div className="about-sig-name">Lukas R.J. Othen</div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                <a
                  href="./docs/Lukas-Othen-Resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <FileText size={15} />
                  Resume (PDF)
                </a>
                <a
                  href="./docs/Lukas-Othen-Engineering-Portfolio-2027.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  2027 Portfolio (PDF)
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <img src="./media/brand/signature.png" alt="LO monogram" />
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              Lukas Othen · Waterloo, ON · 2026
            </span>
          </div>

          <div className="footer-links">
            <button type="button" className="btn btn-secondary" onClick={copyEmail}>
              {copiedEmail ? <Check size={15} color="#68b88e" /> : <Copy size={15} />}
              {copiedEmail ? 'Copied email' : 'lothen@uwaterloo.ca'}
            </button>
            <a href="mailto:lothen@uwaterloo.ca" className="btn btn-ghost" aria-label="Send email">
              <Mail size={16} />
            </a>
            <a
              href="https://www.linkedin.com/in/lukas-othen/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
            >
              <Linkedin size={15} />
              LinkedIn
            </a>
          </div>
        </div>
      </footer>

      {selectedArchive && (
        <ArchiveModal project={selectedArchive} onClose={() => setSelectedArchive(null)} />
      )}
    </main>
  );
}
