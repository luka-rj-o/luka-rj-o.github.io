import { ArrowLeft } from 'lucide-react';
import { HueDiniWordmark } from '../components/HueDiniWordmark';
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
            className="btn-ghost back-link"
            style={{ marginBottom: '0.65rem' }}
            onClick={() => navigate('#/')}
          >
            <ArrowLeft size={15} />
            Back to portfolio
          </button>
          <h1 className="display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 600 }}>
            <HueDiniWordmark /> V3 Gantry Bay
          </h1>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--ink-secondary)', maxWidth: '62ch', fontSize: '0.98rem' }}>
            Click any cube to weigh it with the carriage load cell, then drop it on the Target Plinth to inspect a project or stack cubes to unlock the personal vault. Load the Neuralink cube to launch the Thermal PID Tuner.
          </p>
        </div>
      </div>

      <GantryPlayground compact={false} />
    </main>
  );
}
