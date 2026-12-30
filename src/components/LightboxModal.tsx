import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LightboxModalProps {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}

export function LightboxModal({ src, alt, caption, onClose }: LightboxModalProps) {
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
      aria-label={caption || alt}
      onClick={onClose}
    >
      <div
        className="modal-panel"
        style={{ width: 'min(1040px, 100%)', padding: '1rem' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" aria-label="Close image preview" onClick={onClose}>
          <X size={18} />
        </button>
        <div
          style={{
            backgroundColor: '#0c0e12',
            borderRadius: '8px',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <img
            src={src}
            alt={alt}
            style={{ maxHeight: '76vh', width: 'auto', maxWidth: '100%', objectFit: 'contain' }}
          />
        </div>
        {caption && (
          <p style={{ margin: '0.85rem 0.25rem 0.2rem', fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
