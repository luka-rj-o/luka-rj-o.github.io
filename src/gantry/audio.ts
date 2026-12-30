/** Subtle synthesized mechanical audio cues via Web Audio API. Safe when muted or locked. */
class GantryAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(forceUnmute = false): AudioContext | null {
    if (this.muted && !forceUnmute) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public clickGrip(closing: boolean): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(closing ? 240 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(closing ? 130 : 280, now + 0.055);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public scanChime(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.045, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.24);
    });
  }

  public unlockChord(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.47);
    });
  }

  /**
   * Classic Windows "Ta-Da!" completion chime synthesized as 3 singing NEMA stepper voices
   * (X/Y/Z axes: sawtooth + square through a resonant bandpass filter).
   */
  public playNemaTaDa(forceUnmute = false): void {
    const ctx = this.ensure(forceUnmute);
    if (!ctx) return;
    const now = ctx.currentTime;

    const triggerChord = (freqs: number[], startOffset: number, dur: number, peakGain: number) => {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1280, now + startOffset);
      filter.frequency.exponentialRampToValueAtTime(1520, now + startOffset + Math.min(0.18, dur));
      filter.Q.setValueAtTime(2.2, now + startOffset);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now + startOffset);
      master.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.012);
      master.gain.exponentialRampToValueAtTime(peakGain * 0.72, now + startOffset + Math.min(0.12, dur * 0.45));
      master.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);

      filter.connect(master);
      master.connect(ctx.destination);

      freqs.forEach((freq, idx) => {
        const oscA = ctx.createOscillator();
        const oscB = ctx.createOscillator();
        oscA.type = idx % 2 === 0 ? 'sawtooth' : 'square';
        oscB.type = 'square';
        // Slight detune simulates mechanical frame resonance across X/Y/Z steppers
        oscA.frequency.setValueAtTime(freq, now + startOffset);
        oscB.frequency.setValueAtTime(freq * 1.003, now + startOffset);

        const voiceGain = ctx.createGain();
        voiceGain.gain.setValueAtTime(0.28 / freqs.length, now + startOffset);
        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(0.14 / freqs.length, now + startOffset);

        oscA.connect(voiceGain);
        oscB.connect(subGain);
        voiceGain.connect(filter);
        subGain.connect(filter);

        oscA.start(now + startOffset);
        oscB.start(now + startOffset);
        oscA.stop(now + startOffset + dur + 0.02);
        oscB.stop(now + startOffset + dur + 0.02);
      });
    };

    // Hit 1: "Ta-" pickup (C4 + G4 + C5), ~125ms
    triggerChord([261.63, 392.0, 523.25], 0, 0.125, 0.24);
    // ~35ms mechanical pause, Hit 2: "-Da!" sustained resolve (A4 + C5 + F5), ~820ms
    triggerChord([440.0, 523.25, 698.46], 0.16, 0.82, 0.3);
  }

  public pidTick(progress: number): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const f = 420 + Math.max(0, Math.min(1, progress)) * 420;
    osc.frequency.setValueAtTime(f, now);
    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public pidStageClear(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public pidFault(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.linearRampToValueAtTime(118, now + 0.18);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }
}

export const gantryAudio = new GantryAudio();
