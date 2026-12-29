// SHUTTER 10 — Procedural 1924 Studio Camera & Comedy Web Audio Synthesizer

export class StudioAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.master.connect(this.ctx.destination);
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      this.unlocked = true;
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  _ready() {
    return this.ctx && this.master && !this.muted && this.ctx.state === "running";
  }

  _noiseBurst(duration, filterType, freq, peak, q = 1.2) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.42));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, now);
    flt.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(peak, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    src.start(now);
  }

  // Heavy wooden bellows shutter KA-CHUNK opening
  playShutterOpen() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._noiseBurst(0.11, "bandpass", 950, 0.42, 1.5);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Precision mechanical shutter exposure tick
  playTick(isWholeSec, urgent = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    const f = (isWholeSec ? 1320 : 940) * (urgent ? 1.22 : 1.0);
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + 0.025);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isWholeSec ? (urgent ? 0.24 : 0.15) : 0.075, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Studio draft wind whoosh
  playWind() {
    this._noiseBurst(0.55, "bandpass", 520, 0.2, 2.6);
  }

  // Flick / swat away intruder (pigeon, bee, rival, ghost)
  playFlick() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._noiseBurst(0.12, "highpass", 1400, 0.22);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(1080, now + 0.11);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Cute boop / rattle / watch-the-birdie squeak!
  playBoop(high = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    const f1 = high ? 780 : 480;
    const f2 = high ? 1320 : 760;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f2, now + 0.08);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Gentle brass steady click when holding down wig/cake/uncle/orb
  playSteady() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Comical sneeze / champagne pop disaster burst
  playDisasterPop() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._noiseBurst(0.28, "bandpass", 1250, 0.38, 1.0);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.22);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Spooky whimsical ghost theremin warble
  playGhostWail() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.linearRampToValueAtTime(720, now + 0.22);
    osc.frequency.linearRampToValueAtTime(460, now + 0.45);
    lfo.frequency.value = 9;
    lfoG.gain.value = 26;
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.5);
    lfo.stop(now + 0.5);
  }

  // 1924 Magnesium Flash-Powder Explosion + Heavy Shutter CLACK!
  playMagnesiumFlash() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    // Flash powder POOF-CRACK
    this._noiseBurst(0.52, "lowpass", 2800, 0.62, 0.7);
    this._noiseBurst(0.18, "highpass", 1800, 0.4, 0.8);

    // Sub thump
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.32);
    sg.gain.setValueAtTime(0.42, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    sub.connect(sg);
    sg.connect(this.master);
    sub.start(now);
    sub.stop(now + 0.38);

    // Delayed brass shutter close click
    setTimeout(() => {
      if (!this._ready()) return;
      this._noiseBurst(0.07, "bandpass", 1400, 0.3, 2.0);
    }, 110);
  }

  // Vintage 1920s parlor piano fanfare (or comical sad brass on low clarity!)
  playDevelopResult(stars) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes =
      stars >= 3
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : stars === 2
          ? [440, 554.37, 659.25, 880]
          : [349.23, 329.63, 311.13, 277.18];

    notes.forEach((f, i) => {
      const t = now + i * (stars >= 2 ? 0.08 : 0.16);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = stars >= 2 ? "triangle" : "sawtooth";
      const lpf = this.ctx.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = stars >= 2 ? 2200 : 900;
      osc.frequency.setValueAtTime(f, t);
      if (stars < 2 && i === notes.length - 1) {
        osc.frequency.linearRampToValueAtTime(f * 0.88, t + 0.38);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }
}
