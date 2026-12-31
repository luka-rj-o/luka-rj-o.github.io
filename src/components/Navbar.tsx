import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Route, navigate } from '../router';

interface NavbarProps {
  route: Route;
}

export function Navbar({ route }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const goAnchor = (anchor: string) => {
    setMenuOpen(false);
    if (route.view === 'home') {
      const el = document.getElementById(anchor);
      if (el) {
        const target = el.querySelector(':scope > .container') ?? el;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate(`#${anchor}`);
  };

  return (
    <>
      <header className={`nav-shell${scrolled || route.view !== 'home' ? ' is-scrolled' : ''}`}>
        <div className="container nav-inner">
          <a
            href="#/"
            className="nav-brand"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              navigate('#/');
            }}
          >
            <img src="./media/brand/signature.png" alt="" aria-hidden="true" />
            <span>Lukas Othen</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            <button type="button" className="nav-link" onClick={() => goAnchor('work')}>
              Work
            </button>
            <button type="button" className="nav-link" onClick={() => goAnchor('experience')}>
              Experience
            </button>
            <a
              href="#/gantry"
              className={`nav-link${route.view === 'gantry' ? ' is-active' : ''}`}
            >
              <span className="nav-dot" aria-hidden="true" />
              Gantry
            </a>
            <button type="button" className="nav-link" onClick={() => goAnchor('about')}>
              About
            </button>
            <a
              href="./docs/Lukas-Othen-Resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ minHeight: '36px', padding: '0.45rem 0.9rem', fontSize: '0.86rem' }}
            >
              Resume
            </a>
          </nav>

          <button
            type="button"
            className="nav-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <button type="button" onClick={() => goAnchor('work')}>
            Work
          </button>
          <button type="button" onClick={() => goAnchor('experience')}>
            Experience
          </button>
          <a href="#/gantry" onClick={() => setMenuOpen(false)}>
            HUE-DINI Gantry
          </a>
          <button type="button" onClick={() => goAnchor('about')}>
            About
          </button>
          <a
            href="./docs/Lukas-Othen-Resume.pdf"
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenuOpen(false)}
          >
            Resume (PDF)
          </a>
        </div>
      )}
    </>
  );
}
