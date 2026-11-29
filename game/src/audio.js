// audio.js — Web Audio synthesis only. No audio files, no network.
// Metallic clank, joint-snap crack, low explosion boom, thruster hiss, and a
// soft domino tick. The context is created on the first user gesture; the
// pre-stepped t=0 scene is silent until interaction, which is expected.

export function createAudioEngine() {
  const engine = {
    ctx: null, muted: false, hissNode: null,
    ensureAudioContext() {
      if (!this.ctx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;
        this.ctx = new AudioContextClass();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    setAudioMuted(muted) {
      this.muted = muted;
      if (this.ctx) this.ctx.suspend();
      if (!muted && this.ctx) this.ctx.resume();
    },
    stopThrusterHiss() {
      if (this.hissNode) {
        try { this.hissNode.source.stop(); } catch (e) { /* already stopped */ }
        this.hissNode = null;
      }
    },
    playClankSound() {
      const ctx = this.ensureAudioContext();
      if (!ctx || this.muted) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(620, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    },
    playSnapSound() {
      const ctx = this.ensureAudioContext();
      if (!ctx || this.muted) return;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1200;
      const gain = ctx.createGain();
      gain.gain.value = 0.25;
      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start();
    },
    playBoomSound() {
      const ctx = this.ensureAudioContext();
      if (!ctx || this.muted) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(90, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    },
    playThrusterHiss() {
      const ctx = this.ensureAudioContext();
      if (!ctx || this.muted) return;
      if (this.hissNode) return;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2400;
      const gain = ctx.createGain();
      gain.gain.value = 0.06;
      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start();
      this.hissNode = { source, gain };
      window.setTimeout(() => {
        if (this.hissNode) {
          try { this.hissNode.source.stop(); } catch (e) { /* already stopped */ }
          this.hissNode = null;
        }
      }, 400);
    },
    playDominoTickSound() {
      const ctx = this.ensureAudioContext();
      if (!ctx || this.muted) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 1400;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    },
  };
  return engine;
}
