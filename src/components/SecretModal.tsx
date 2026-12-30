import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, X } from 'lucide-react';
import { SecretTile } from '../data/secrets';
import { gantryAudio } from '../gantry/audio';

interface SecretModalProps {
  secret: SecretTile;
  onClose: () => void;
}

export function SecretModal({ secret, onClose }: SecretModalProps) {
  const photos =
    secret.gallery && secret.gallery.length > 0
      ? secret.gallery
      : [{ src: secret.image, alt: secret.alt, caption: secret.note ?? '' }];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [secret.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (photos.length > 1 && e.key === 'ArrowRight') setIdx((i) => (i + 1) % photos.length);
      else if (photos.length > 1 && e.key === 'ArrowLeft') setIdx((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, photos.length]);

  const active = photos[idx];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={secret.title}
      onClick={onClose}
    >
      <div className="modal-panel" style={{ width: 'min(740px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Close secret note" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent)', marginBottom: '0.45rem' }}>
          Unlocked · {secret.unlockLabel}
        </div>
        <h3 className="display" style={{ fontSize: '1.8rem', marginBottom: '1rem', paddingRight: '2rem' }}>
          {secret.title}
        </h3>

        <div
          style={{
            position: 'relative',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '1px solid var(--border-hairline)',
            marginBottom: '0.7rem',
            backgroundColor: '#07080b',
            aspectRatio: '16 / 10',
          }}
        >
          <img
            src={active.src}
            alt={active.alt}
            style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#07080b' }}
          />
          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                className="carousel-nav-btn is-prev"
                onClick={() => setIdx((i) => (i - 1 + photos.length) % photos.length)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                className="carousel-nav-btn is-next"
                onClick={() => setIdx((i) => (i + 1) % photos.length)}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>

        {active.caption && (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.9rem' }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>{active.caption}</span>
            {photos.length > 1 && (
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', flexShrink: 0 }}>
                {idx + 1} / {photos.length}
              </span>
            )}
          </div>
        )}

        {photos.length > 1 && (
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {photos.map((p, i) => (
              <button
                key={p.src}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`View photo ${i + 1}`}
                style={{
                  width: '56px',
                  height: '38px',
                  padding: 0,
                  borderRadius: '5px',
                  overflow: 'hidden',
                  border: i === idx ? '1.5px solid var(--accent)' : '1px solid var(--border-hairline)',
                  opacity: i === idx ? 1 : 0.62,
                }}
              >
                <img src={p.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        )}

        <p style={{ color: '#cfd4dc', margin: '0 0 0.7rem', fontSize: '0.96rem', lineHeight: 1.58 }}>
          {secret.story}
        </p>
        {secret.action === 'nema-tada' && (
          <div style={{ marginBottom: '0.8rem' }}>
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => gantryAudio.playNemaTaDa(true)}
            >
              <Volume2 size={15} />
              <span>Replay NEMA Ta-Da chime</span>
            </button>
          </div>
        )}
        {secret.note && (
          <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', margin: 0 }}>
            {secret.note}
          </p>
        )}
      </div>
    </div>
  );
}
