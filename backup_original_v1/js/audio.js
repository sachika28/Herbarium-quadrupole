/**
 * Procedural Web Audio synthesizer for G0617: Herbarium Quadrupole.
 * Zero external audio file dependencies; respects user mute preference.
 */
class HerbariumAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastPulseTime = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  isMuted() {
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.14, type = 'sine', gain = 0.12, delay = 0 } = {}) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFloraPulse(dir) {
    const now = performance.now();
    if (now - this.lastPulseTime < 140) return;
    this.lastPulseTime = now;
    const base = { up: 392, right: 440, down: 330, left: 349 }[dir] || 392;
    this.playTone({ freq: base, endFreq: base * 1.12, duration: 0.09, type: 'triangle', gain: 0.045 });
  }

  playCollect() {
    this.playTone({ freq: 587.33, endFreq: 880, duration: 0.15, type: 'sine', gain: 0.12 });
    this.playTone({ freq: 880, endFreq: 1174.66, duration: 0.18, type: 'triangle', gain: 0.08, delay: 0.06 });
  }

  playRelaySync() {
    this.playTone({ freq: 440, duration: 0.14, type: 'triangle', gain: 0.11 });
    this.playTone({ freq: 659.25, duration: 0.18, type: 'sine', gain: 0.1, delay: 0.07 });
  }

  playGateOpen() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.22, type: 'sine', gain: 0.1, delay: idx * 0.06 });
    });
  }

  playTideShift(isFlood) {
    if (isFlood) {
      this.playTone({ freq: 220, endFreq: 330, duration: 0.28, type: 'sine', gain: 0.07 });
    } else {
      this.playTone({ freq: 330, endFreq: 210, duration: 0.28, type: 'sine', gain: 0.07 });
    }
  }

  playWallTap() {
    this.playTone({ freq: 160, endFreq: 110, duration: 0.07, type: 'sine', gain: 0.04 });
  }

  playSporeHit() {
    this.playTone({ freq: 210, endFreq: 75, duration: 0.28, type: 'sawtooth', gain: 0.12 });
    this.playTone({ freq: 145, endFreq: 60, duration: 0.24, type: 'square', gain: 0.07, delay: 0.03 });
  }

  playLevelComplete() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.28, type: 'triangle', gain: 0.11, delay: i * 0.075 });
    });
  }

  playVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5, 1567.98];
    fanfare.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.34, type: 'triangle', gain: 0.12, delay: i * 0.09 });
    });
  }
}

window.HerbariumAudio = HerbariumAudio;
