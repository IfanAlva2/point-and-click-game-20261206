// Warung Kopi Ingatan — small WebAudio synth: clicks, pentatonic plucks and a
// success chime. No audio files, no network; created lazily on the first
// gesture so browsers allow it. M toggles mute.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx && typeof window !== 'undefined' && window.AudioContext) {
      this.ctx = new window.AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, gain, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() {
    this.tone(660, 0.07, 'triangle', 0.12);
  }

  pluck() {
    // A short pentatonic figure, like a plucked kacapi string.
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
    const n = notes[Math.floor(Math.random() * notes.length)];
    this.tone(n, 0.35, 'sine', 0.14);
    this.tone(n / 2, 0.4, 'triangle', 0.05);
  }

  step() {
    this.tone(220, 0.05, 'sine', 0.04);
  }

  chime() {
    // Success: a rising pentatonic arpeggio.
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.5, 'sine', 0.14, i * 0.09));
  }
}
