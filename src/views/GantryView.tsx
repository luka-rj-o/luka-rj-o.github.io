import { ArrowLeft } from 'lucide-react';
import { GantryPlayground } from '../gantry/GantryPlayground';
import { navigate } from '../router';

export function GantryView() {
  return (
    <main className="container" style={{ paddingBlock: 'clamp(1.75rem, 4vw, 3rem) 4.5rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1.25rem',
          marginBottom: '1.75rem',
        }}
      >
        <div>
          <button
            type="button"
            className="btn-ghost"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: 0,
              marginBottom: '0.65rem',
              fontSize: '0.88rem',
            }}
            onClick={() => navigate('#/')}
          >
            <ArrowLeft size={15} />
            Back to portfolio
          </button>
          <h1 className="display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 600 }}>
            Hue-Dini V3 Gantry Bay
          </h1>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--ink-secondary)', maxWidth: '62ch', fontSize: '0.98rem' }}>
            Pick any logoed cube to weigh it with the carriage load cell, then drop it on the raised Target Plinth to inspect its project, launch a quick engineering micro-challenge, or stack higher to unlock personal photo tiles.
          </p>
        </div>
      </div>

      <GantryPlayground compact={false} />
    </main>
  );
}
