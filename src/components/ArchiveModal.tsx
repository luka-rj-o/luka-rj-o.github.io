import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { ArchiveProject } from '../data/archive';

interface ArchiveModalProps {
  project: ArchiveProject;
  onClose: () => void;
}

export function ArchiveModal({ project, onClose }: ArchiveModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Close project modal" onClick={onClose}>
          <X size={18} />
        </button>

        <h3 className="display" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.05rem)', marginBottom: '0.35rem', paddingRight: '2.5rem' }}>
          {project.title}
        </h3>
        <p style={{ margin: '0 0 1.25rem', color: 'var(--ink-secondary)', fontSize: '0.96rem' }}>
          {project.subtitle}
        </p>

        <div
          className={
            project.images.length === 3
              ? 'archive-modal-grid is-three'
              : project.images.length > 1
                ? 'archive-modal-grid is-two'
                : 'archive-modal-grid'
          }
        >
          {project.images.map((img) => (
            <figure
              key={img.src}
              style={{
                margin: 0,
                borderRadius: '8px',
                overflow: 'hidden',
                border: '1px solid var(--border-hairline)',
                backgroundColor: '#050608',
              }}
            >
              <div style={{ aspectRatio: '16 / 10', padding: img.contain ? '0.6rem' : 0 }}>
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: img.contain ? 'contain' : 'cover',
                  }}
                />
              </div>
              <figcaption style={{ padding: '0.55rem 0.75rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                {img.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <p style={{ color: '#c7ccd4', fontSize: '0.98rem', margin: '0 0 0.85rem' }}>
          {project.summary}
        </p>
        <ul style={{ margin: '0 0 1.25rem', paddingLeft: '1.2rem', color: 'var(--ink-secondary)', display: 'grid', gap: '0.45rem', fontSize: '0.93rem' }}>
          {project.details.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          {project.externalLink && (
            <a href={project.externalLink.href} target="_blank" rel="noreferrer" className="btn btn-secondary">
              {project.externalLink.label}
              <ExternalLink size={14} />
            </a>
          )}
          <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            {project.tags.join(' · ')}
          </span>
        </div>
      </div>
    </div>
  );
}
