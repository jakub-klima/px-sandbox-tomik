'use strict';
// ============================================================
//  ZVUKY A HUDBA – vše syntetizované přes Web Audio (žádné soubory)
// ============================================================
const Sound = {
  ctx: null, sfx: null, music: null, musicOn: true, ducked: false,

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    const c = this.ctx;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    const master = c.createGain(); master.gain.value = 0.9;
    comp.connect(master); master.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.gain.value = 0.85; this.sfx.connect(comp);
    this.music = c.createGain(); this.music.gain.value = 0; this.music.connect(comp);
    // bílý šum
    const len = c.sampleRate * 2;
    this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    try { const m = localStorage.getItem('tomik_hp_music'); if (m === '0') this.musicOn = false; } catch (e) {}
    this.startMusic();
  },

  tone(f, dur, o = {}) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + (o.when || 0);
    const osc = c.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.slideDur || dur));
    if (o.vib) {
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = o.vib; lg.gain.value = o.vibAmt || 8;
      l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur + 0.1);
    }
    const g = c.createGain();
    const v = o.vol == null ? 0.25 : o.vol, a = o.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || this.sfx);
    osc.start(t); osc.stop(t + dur + 0.05);
  },

  noise(dur, o = {}) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + (o.when || 0);
    const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = c.createBiquadFilter(); f.type = o.filter || 'lowpass';
    f.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    f.Q.value = o.q || 1;
    const g = c.createGain();
    const v = o.vol == null ? 0.2 : o.vol, a = o.attack || 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.dest || this.sfx);
    src.start(t, Math.random()); src.stop(t + dur + 0.05);
  },

  bell(f, when = 0, vol = 0.12, dest) {
    this.tone(f, 1.1, { vol, when, dest });
    this.tone(f * 2.01, 0.5, { vol: vol * 0.35, when, dest });
    this.tone(f * 3.98, 0.25, { vol: vol * 0.12, when, dest });
  },

  // ---------- efekty ----------
  click() { this.tone(880, 0.08, { type: 'triangle', vol: 0.12, to: 1200 }); },
  tap() { this.bell(1800 + Math.random() * 600, 0, 0.035); },
  pop() { this.tone(500, 0.14, { type: 'triangle', vol: 0.3, to: 1200 }); this.bell(1568, 0.05, 0.1); },
  chime() { [1046, 1318, 1568, 2093].forEach((f, i) => this.bell(f, i * 0.07, 0.12)); },
  magic() {
    for (let i = 0; i < 12; i++) this.bell(700 + i * 140 + Math.random() * 80, i * 0.04, 0.07);
    this.noise(0.8, { filter: 'bandpass', freq: 800, to: 5000, q: 0.7, vol: 0.12, attack: 0.2 });
  },
  whoosh() { this.noise(0.55, { filter: 'bandpass', freq: 300, to: 2600, q: 0.9, vol: 0.28, attack: 0.18 }); },
  boing() { this.tone(420, 0.45, { vol: 0.25, to: 140, vib: 18, vibAmt: 30 }); },
  wrong() { this.tone(300, 0.18, { type: 'triangle', vol: 0.18, to: 200 }); this.tone(240, 0.25, { type: 'triangle', vol: 0.15, to: 160, when: 0.15 }); },
  bonk() {
    this.tone(160, 0.35, { vol: 0.6, to: 55 });
    this.noise(0.12, { freq: 2500, vol: 0.35 });
    this.tone(700, 0.1, { type: 'square', vol: 0.06, to: 400 });
  },
  thud() { this.tone(90, 0.6, { vol: 0.7, to: 35 }); this.noise(0.5, { freq: 300, vol: 0.4, to: 80 }); },
  fanfare() {
    const n = [523, 659, 784, 1046];
    n.forEach((f, i) => {
      this.tone(f, i === 3 ? 1.2 : 0.3, { type: 'triangle', vol: 0.22, when: i * 0.14 });
      this.bell(f * 2, i * 0.14, 0.05);
    });
    this.tone(784, 1.2, { type: 'triangle', vol: 0.12, when: 0.42 });
    this.tone(659, 1.2, { type: 'triangle', vol: 0.1, when: 0.42 });
  },
  cheer() {
    for (let i = 0; i < 7; i++) this.noise(0.5 + Math.random() * 0.6, { filter: 'bandpass', freq: 900 + Math.random() * 900, q: 0.6, vol: 0.13, attack: 0.1, when: i * 0.13 });
    for (let i = 0; i < 6; i++) this.tone(500 + Math.random() * 400, 0.3, { type: 'triangle', vol: 0.03, when: Math.random() * 0.8, to: 700 + Math.random() * 400 });
  },
  growl() {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 62;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 17; lg.gain.value = 0.18;
    l.connect(lg); lg.connect(g.gain);
    o.connect(f); f.connect(g); g.connect(this.sfx);
    o.start(t); l.start(t); o.stop(t + 1); l.stop(t + 1);
  },
  snore() {
    this.noise(1.3, { freq: 350, vol: 0.12, attack: 0.7 });
    this.tone(85, 1.2, { vol: 0.12, attack: 0.6, type: 'triangle' });
  },
  yawn() { this.tone(300, 1.0, { type: 'triangle', vol: 0.12, to: 150, attack: 0.2 }); },
  whistle() {
    this.tone(740, 1.3, { vol: 0.12, attack: 0.08, vib: 6, vibAmt: 6 });
    this.tone(932, 1.3, { vol: 0.1, attack: 0.08, vib: 6, vibAmt: 7 });
    this.noise(1.3, { filter: 'bandpass', freq: 3000, q: 2, vol: 0.05, attack: 0.1 });
  },
  steam() { this.noise(0.6, { filter: 'highpass', freq: 1500, vol: 0.12, attack: 0.05 }); },
  croak() {
    this.tone(150, 0.13, { type: 'square', vol: 0.09, to: 100 });
    this.tone(140, 0.16, { type: 'square', vol: 0.09, to: 90, when: 0.17 });
  },
  ribbit() { this.tone(260, 0.1, { type: 'square', vol: 0.06, to: 180 }); },
  harp(i) {
    const f = [523.25, 659.25, 783.99, 1046.5][i] || 523.25;
    this.tone(f, 1.8, { type: 'triangle', vol: 0.3, attack: 0.003 });
    this.tone(f * 2, 0.8, { vol: 0.09, attack: 0.003 });
    this.tone(f * 3, 0.35, { vol: 0.04, attack: 0.003 });
  },
  unlock() {
    this.noise(0.06, { filter: 'highpass', freq: 3000, vol: 0.3 });
    this.tone(1300, 0.08, { type: 'square', vol: 0.06, when: 0.08 });
    this.noise(0.08, { filter: 'highpass', freq: 2000, vol: 0.25, when: 0.16 });
  },
  creak() { this.tone(110, 1.1, { type: 'sawtooth', vol: 0.07, to: 70, attack: 0.1, vib: 9, vibAmt: 10 }); },
  firework() {
    this.noise(0.4, { freq: 600, vol: 0.25, to: 100 });
    for (let i = 0; i < 8; i++) this.noise(0.05, { filter: 'highpass', freq: 3000, vol: 0.08, when: 0.25 + Math.random() * 0.5 });
  },
  sizzle() { this.noise(0.25, { filter: 'highpass', freq: 2500, vol: 0.07 }); },
  swoop() { this.tone(300, 0.35, { type: 'sine', vol: 0.12, to: 900 }); },
  shimmer() { for (let i = 0; i < 6; i++) this.bell(1200 + Math.random() * 1500, i * 0.06, 0.05); },

  // ---------- hudba ----------
  // Původní jednoduchá kouzelná melodie ve 3/4 taktu (e moll)
  startMusic() {
    const CH = {
      Em: [52, [64, 67, 71]], C: [48, [64, 67, 72]], Am: [45, [64, 69, 72]], B7: [47, [63, 66, 69]],
      G: [43, [62, 67, 71]], D: [50, [62, 66, 69]], B: [47, [63, 66, 71]]
    };
    const chords = ['Em', 'C', 'Am', 'B7', 'Em', 'C', 'D', 'B7', 'G', 'D', 'Em', 'B', 'C', 'Am', 'B7', 'Em'];
    const mel = [
      [[76, 2], [74, .5], [71, .5]], [[72, 1], [76, 1], [79, 1]], [[76, 1.5], [74, .5], [72, 1]], [[71, 2], [75, 1]],
      [[76, 1], [79, 1], [83, 1]], [[81, 1.5], [79, .5], [76, 1]], [[78, 1], [74, 1], [69, 1]], [[71, 3]],
      [[79, 2], [78, 1]], [[78, 1], [76, 1], [74, 1]], [[76, 2], [71, 1]], [[75, 2], [78, 1]],
      [[76, 1], [79, 1], [76, 1]], [[72, 1], [76, 1], [81, 1]], [[78, 1.5], [75, .5], [71, 1]], [[76, 3]]
    ];
    const ev = [];
    chords.forEach((name, bar) => {
      const [root, tri] = CH[name];
      const b0 = bar * 3;
      ev.push({ t: b0, k: 'bass', m: root });
      ev.push({ t: b0 + 1, k: 'pad', m: tri[0] - 12 }, { t: b0 + 1, k: 'pad', m: tri[1] - 12 });
      ev.push({ t: b0 + 2, k: 'pad', m: tri[1] - 12 }, { t: b0 + 2, k: 'pad', m: tri[2] - 12 });
      let bt = b0;
      for (const [m, d] of mel[bar]) { ev.push({ t: bt, k: 'mel', m, d }); bt += d; }
    });
    ev.sort((a, b) => a.t - b.t);
    this.ev = ev; this.ei = 0; this.loopBeats = 48; this.beat = 0.62;
    this.loopStart = this.ctx.currentTime + 0.4;
    this.setMusic(this.musicOn);
    setInterval(() => this.schedule(), 110);
  },
  schedule() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    const ahead = c.currentTime + 0.5;
    if (this.loopStart + this.loopBeats * this.beat < c.currentTime) { // po dlouhé pauze
      this.loopStart = c.currentTime + 0.1; this.ei = 0;
    }
    for (let guard = 0; guard < 200; guard++) {
      const e = this.ev[this.ei];
      const at = this.loopStart + e.t * this.beat;
      if (at > ahead) break;
      if (at >= c.currentTime - 0.03) this.playEv(e, at - c.currentTime);
      this.ei++;
      if (this.ei >= this.ev.length) { this.ei = 0; this.loopStart += this.loopBeats * this.beat; }
    }
  },
  playEv(e, when) {
    const f = 440 * Math.pow(2, (e.m - 69) / 12), d = this.music;
    if (e.k === 'mel') {
      this.tone(f, 1.4, { vol: 0.32, when, dest: d });
      this.tone(f * 2, 0.6, { vol: 0.1, when, dest: d });
      this.tone(f * 4, 0.2, { vol: 0.03, when, dest: d });
    } else if (e.k === 'bass') {
      this.tone(f, 1.6, { type: 'triangle', vol: 0.3, when, dest: d, attack: 0.02 });
    } else {
      this.tone(f, 0.55, { vol: 0.08, when, dest: d, attack: 0.02 });
    }
  },
  setMusic(on) {
    this.musicOn = on;
    try { localStorage.setItem('tomik_hp_music', on ? '1' : '0'); } catch (e) {}
    if (!this.ctx) return;
    const target = on ? (this.ducked ? 0.05 : 0.16) : 0;
    this.music.gain.setTargetAtTime(target, this.ctx.currentTime, 0.3);
  },
  toggleMusic() { this.setMusic(!this.musicOn); },
  duck(on) { this.ducked = on; if (this.musicOn) this.setMusic(true); }
};
