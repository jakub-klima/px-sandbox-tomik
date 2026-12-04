'use strict';
// ============================================================
//  ENGINE – smyčka, vstup, vypravěč, částice, přechody, odměny
// ============================================================
const PLAYER = 'Tomík';      // jméno hráče (1. pád)
const PLAYER5 = 'Tomíku';    // oslovení (5. pád)

const W = 1280, H = 720, TAU = Math.PI * 2;
const FONT = "'Baloo 2', 'Comic Sans MS', 'Trebuchet MS', sans-serif";
const TFONT = "'MedievalSharp', 'Baloo 2', Georgia, serif";
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const Ease = {
  linear: t => t,
  in: t => t * t * t,
  out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  bounce: t => {
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + .75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + .9375;
    return n1 * (t -= 2.625 / d1) * t + .984375;
  }
};

const LEVELS = [
  { id: 'dopisy', name: 'Dopisy z Bradavic', icon: 'letter', points: 20 },
  { id: 'hulka', name: 'Kouzelná hůlka', icon: 'wand', points: 20 },
  { id: 'nastupiste', name: 'Nástupiště 9¾', icon: 'train', points: 20 },
  { id: 'klobouk', name: 'Moudrý klobouk', icon: 'hat', points: 20 },
  { id: 'leviosa', name: 'Létací kouzlo', icon: 'feather', points: 30 },
  { id: 'famfrpal', name: 'Famfrpál', icon: 'snitch', points: 50 },
  { id: 'troll', name: 'Troll!', icon: 'club', points: 30 },
  { id: 'norbert', name: 'Dráček Norbert', icon: 'egg', points: 30 },
  { id: 'les', name: 'Zakázaný les', icon: 'unicorn', points: 30 },
  { id: 'chloupek', name: 'Chloupek', icon: 'harp', points: 30 },
  { id: 'osidlo', name: 'Ďáblovo osidlo', icon: 'vine', points: 30 },
  { id: 'klice', name: 'Létající klíče', icon: 'key', points: 30 },
  { id: 'sachy', name: 'Kouzelnické šachy', icon: 'chess', points: 30 },
  { id: 'lektvary', name: 'Lektvary', icon: 'potion', points: 30 },
  { id: 'zrcadlo', name: 'Kámen mudrců', icon: 'stone', points: 60 },
  { id: 'souboj', name: 'Souboj s Voldemortem', icon: 'bolt', points: 80 },
];
const LV = id => LEVELS.findIndex(L => L.id === id);
// pořadí úrovní v původní verzi hry (kvůli převodu starého uložení)
const OLD_IDS = ['dopisy', 'nastupiste', 'klobouk', 'leviosa', 'famfrpal', 'troll', 'chloupek', 'osidlo', 'klice', 'zrcadlo'];

const Scenes = {};

// ------------------------------------------------------------
//  HLAS – čeština přes speechSynthesis
// ------------------------------------------------------------
const WHO = {
  narrator: { name: 'Sova Hedvika', pitch: 1.05, rate: 0.95, g: 'f' },
  harry: { name: 'Harry', pitch: 1.25, rate: 1.0, g: 'm' },
  ron: { name: 'Ron', pitch: 1.1, rate: 1.05, g: 'm' },
  hermiona: { name: 'Hermiona', pitch: 1.35, rate: 1.05, g: 'f' },
  hagrid: { name: 'Hagrid', pitch: 0.55, rate: 0.88, g: 'm' },
  klobouk: { name: 'Moudrý klobouk', pitch: 0.6, rate: 0.85, g: 'm' },
  brumbal: { name: 'Brumbál', pitch: 0.75, rate: 0.85, g: 'm' },
  ollivander: { name: 'Pan Ollivander', pitch: 0.85, rate: 0.85, g: 'm' },
  quirrell: { name: 'Profesor Quirrell', pitch: 1.0, rate: 0.95, g: 'm' },
  voldemort: { name: 'Voldemort', pitch: 0.4, rate: 0.8, g: 'm' },
  firenze: { name: 'Kentaur Firenze', pitch: 0.8, rate: 0.88, g: 'm' },
};

const Voice = {
  ok: false, female: null, male: null, checked: false,
  init() {
    if (!('speechSynthesis' in window)) { this.checked = true; return; }
    const load = () => {
      const vs = speechSynthesis.getVoices().filter(v => /^cs/i.test(v.lang));
      if (!vs.length) return;
      const score = v => (/natural|online|neural|premium|enhanced/i.test(v.name) ? 10 : 0) + (/google/i.test(v.name) ? 3 : 0) + (v.localService ? 1 : 0);
      vs.sort((a, b) => score(b) - score(a));
      const isF = v => /vlasta|zuzana|iveta|dana|female|žena/i.test(v.name);
      const isM = v => /antonin|antonín|jakub|male|muž/i.test(v.name) && !/female/i.test(v.name);
      this.female = vs.find(isF) || null;
      this.male = vs.find(isM) || vs.find(v => !isF(v)) || null;
      this.any = vs[0];
      this.ok = true;
    };
    load();
    speechSynthesis.onvoiceschanged = load;
    setTimeout(() => { load(); this.checked = true; }, 1500);
  },
  unlock() {
    if (this.unlocked || !('speechSynthesis' in window)) return;
    this.unlocked = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  },
  stop() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {} },
  speak(text, who, onend) {
    if (!this.ok) return false;
    try {
      const w = WHO[who] || WHO.narrator;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      let v = w.g === 'f' ? (this.female || this.any) : (this.male || this.any);
      u.voice = v; u.lang = v.lang || 'cs-CZ';
      let pitch = w.pitch;
      if (w.g === 'm' && v === this.female) pitch *= 0.75;
      if (w.g === 'f' && v === this.male) pitch *= 1.25;
      u.pitch = clamp(pitch, 0.1, 2); u.rate = w.rate;
      u.onend = onend; u.onerror = onend;
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
};

// ------------------------------------------------------------
//  HLAVNÍ OBJEKT HRY
// ------------------------------------------------------------
const G = {
  t: 0, scale: 1, dpr: 1, scene: null, sceneName: '', token: 0,
  timers: [], tweens: [], parts: [], sub: null, lastLine: null, overlay: null,
  fade: { a: 1, dir: -1, next: null }, shake: 0,
  ptr: { x: W / 2, y: H / 2, down: false, type: 'mouse', seen: false, lastTrail: 0 },
  keys: {}, bgCache: {},
  save: { done: LEVELS.map(() => false), finished: false, visited: false },
};

G.points = () => LEVELS.reduce((s, L, i) => s + (G.save.done[i] ? L.points : 0), 0);
// uložení podle id úrovní (v2); starší uložení (v1, pole podle pořadí) se převede
G.saveData = () => ({ ids: LEVELS.filter((L, i) => G.save.done[i]).map(L => L.id), finished: G.save.finished, visited: G.save.visited });
G.load = (data) => {
  let s = data && data.save;
  if (!s) { try { s = JSON.parse(localStorage.getItem('tomik_hp_save_v2')); } catch (e) {} }
  if (!s) { try { s = JSON.parse(localStorage.getItem('tomik_hp_save_v1')); } catch (e) {} }
  if (!s) return;
  let ids = null;
  if (Array.isArray(s.ids)) ids = s.ids;
  else if (Array.isArray(s.done)) ids = (s.done.length === OLD_IDS.length ? OLD_IDS : LEVELS.map(L => L.id)).filter((id, i) => s.done[i]);
  if (ids) G.save.done = LEVELS.map(L => ids.includes(L.id));
  G.save.finished = !!s.finished; G.save.visited = !!s.visited;
};
G.store = () => { try { localStorage.setItem('tomik_hp_save_v2', JSON.stringify(G.saveData())); } catch (e) {} };
G.unlocked = i => i === 0 || G.save.done[i - 1] || G.save.done[i] || G.save.finished;

// ---------- časování skriptů (vázané na aktuální scénu) ----------
G.wait = s => new Promise(res => G.timers.push({ t: s, res, tok: G.token }));
G.until = cond => new Promise(res => G.timers.push({ cond, res, tok: G.token }));
G.tween = (obj, to, dur, ease = 'inOut', delay = 0) => new Promise(res => {
  G.tweens.push({ obj, to, dur: Math.max(0.001, dur), ease: typeof ease === 'function' ? ease : (Ease[ease] || Ease.inOut), t: -delay, from: null, res });
});

// ---------- vypravěč ----------
G.say = (text, who = 'narrator', opt = {}) => {
  const tok = G.token;
  const sub = { text, who, t: 0, speaking: true, hideAt: null };
  G.sub = sub;
  G.lastLine = { text, who, speak: opt.speak };
  Sound.duck(true);
  return new Promise(res => {
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      sub.speaking = false; sub.hideAt = sub.t + (opt.keep ? 1e9 : 3.5);
      Sound.duck(false);
      if (G.token === tok) G.timers.push({ t: opt.pause == null ? 0.3 : opt.pause, res, tok });
    };
    const est = 1.0 + text.length * 0.068;
    const spoke = Voice.speak(opt.speak || text, who, finish);
    G.timers.push({ t: spoke ? est * 2 + 3 : est, res: finish, tok });
  });
};
G.repeat = () => {
  const L = G.lastLine; if (!L) return;
  const sub = { text: L.text, who: L.who, t: 0, speaking: true, hideAt: null };
  G.sub = sub;
  const fin = () => { sub.speaking = false; sub.hideAt = sub.t + 3.5; };
  if (!Voice.speak(L.speak || L.text, L.who, fin)) G.timers.push({ t: 1 + L.text.length * 0.068, res: fin, tok: G.token });
};
G.talking = who => !!(G.sub && G.sub.speaking && G.sub.who === who);

// ---------- přechod mezi scénami ----------
G.go = (name, params = {}) => {
  if (G.fade.next) return;
  G.fade.next = { name, params }; G.fade.dir = 1;
};
G._switch = () => {
  const { name, params } = G.fade.next;
  G.fade.next = null;
  if (G.scene && G.scene.exit) G.scene.exit();
  G.token++; G.timers = []; G.tweens = []; G.parts = []; G.sub = null; G.overlay = null; G.lastLine = null; G.shake = 0;
  Voice.stop(); Sound.duck(false);
  G.sceneName = name; G.scene = Scenes[name];
  if (G.scene.enter) G.scene.enter(params);
  G.fade.dir = -1;
};

// ---------- částice ----------
G.part = o => { G.parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, age: 0, size: 10, rot: 0, vr: 0, color: '#ffd700', type: 'star', drag: 0, grow: 0 }, o)); };
G.sparkle = (x, y, n = 14, cols = ['#fff6b0', '#ffd84a', '#ffffff', '#ffe08a'], spd = 230) => {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), s = rand(spd * 0.3, spd);
    G.part({ type: 'star', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 2.6, g: 70, life: rand(.6, 1.1), size: rand(6, 14), vr: rand(-6, 6), color: pick(cols) });
  }
};
G.confetti = (n = 90, cols = ['#c0262d', '#f4c430', '#ffffff', '#e8a317', '#a4161a']) => {
  for (let i = 0; i < n; i++) G.part({ type: 'confetti', x: rand(0, W), y: rand(-120, -10), vx: rand(-70, 70), vy: rand(80, 260), g: 60, drag: 0.4, life: rand(3, 5), size: rand(8, 15), rot: rand(0, TAU), vr: rand(-8, 8), color: pick(cols) });
};
G.puff = (x, y, n = 8, col = '235,235,235', spd = 80, size = 26) => {
  for (let i = 0; i < n; i++) { const a = rand(0, TAU); G.part({ type: 'puff', x, y, vx: Math.cos(a) * rand(spd * .3, spd), vy: Math.sin(a) * rand(spd * .3, spd) - 20, drag: 1.5, life: rand(.6, 1.2), size: rand(size * .6, size), grow: size * 1.2, color: col }); }
};
G.firework = (x, y, col) => {
  const c = col || pick(['#ff4d4d', '#ffd84a', '#7fd4ff', '#b388ff', '#7dff9a', '#ff9ad5']);
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, s = rand(160, 260); G.part({ type: 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 1.6, g: 90, life: rand(1, 1.6), size: rand(3, 5), color: c }); }
  G.sparkle(x, y, 8, ['#ffffff', c], 120);
};
G.textPart = (x, y, txt, col = '#fff', size = 34, vy = -40, life = 1.6) => G.part({ type: 'text', x, y, vy, vx: rand(-10, 10), txt, color: col, size, life });

// ---------- odměna po úrovni ----------
const PRAISE = ['Výborně!', 'Skvělá práce!', 'Jsi šikula!', 'Super!', 'Úžasné!'];
G.win = (idx, next = 'map') => {
  const L = LEVELS[idx];
  G.save.done[idx] = true; G.store(); G.justWon = idx;
  Sound.fanfare(); setTimeout(() => Sound.cheer(), 300);
  G.confetti(110);
  const o = {
    t: 0, starsShown: 0, starT: [0.5, 0.85, 1.2],
    update(dt) {
      this.t += dt;
      while (this.starsShown < 3 && this.t > this.starT[this.starsShown]) {
        const sx = W / 2 + (this.starsShown - 1) * 120;
        G.sparkle(sx, 300, 16); Sound.chime(); this.starsShown++;
      }
    },
    draw(c) {
      const k = Ease.back(clamp(this.t / 0.5, 0, 1));
      c.save();
      c.fillStyle = `rgba(10,8,30,${0.55 * clamp(this.t * 3, 0, 1)})`; c.fillRect(0, 0, W, H);
      c.translate(W / 2, 330); c.scale(k, k);
      Art.parchment(c, -310, -230, 620, 440);
      G.text(c, pick0(this), 0, -150, { size: 74, font: TFONT, color: '#f4c430', stroke: '#5a2d0c', sw: 8 });
      for (let i = 0; i < 3; i++) {
        const st = clamp((this.t - this.starT[i]) / 0.35, 0, 1);
        const sc = Ease.back(st);
        Art.star(c, (i - 1) * 120, -30 + (i === 1 ? -14 : 0), 50 * sc, '#ffd84a', '#b8860b', -Math.PI / 2);
        if (st <= 0) Art.star(c, (i - 1) * 120, -30 + (i === 1 ? -14 : 0), 50, 'rgba(120,90,50,.25)');
      }
      Art.shield(c, -150, 75, 0.55);
      G.text(c, '+' + L.points + ' bodů', 20, 70, { size: 44, color: '#a4161a', align: 'left', weight: 800 });
      G.text(c, 'pro Nebelvír', 22, 108, { size: 28, color: '#5a3a1a', align: 'left', weight: 700 });
      if (this.t > 1.3) {
        const p = 1 + Math.sin(G.t * 5) * 0.06;
        c.save(); c.translate(0, 175); c.scale(p, p);
        Art.goButton(c, 0, 0, 50);
        c.restore();
      }
      c.restore();
    },
    down(p) { if (this.t > 1.3 && dist(p.x, p.y, W / 2, 505) < 80) { Sound.click(); G.go(next); } }
  };
  function pick0(o) { if (!o.title) o.title = pick(PRAISE); return o.title; }
  G.overlay = o;
  G.say(o.title = pick(PRAISE), 'narrator', { speak: o.title + ' Nebelvír získává ' + L.points + ' bodů!' });
};

// ---------- text ----------
G.text = (c, str, x, y, o = {}) => {
  c.save();
  c.font = `${o.weight || 700} ${o.size || 30}px ${o.font || FONT}`;
  c.textAlign = o.align || 'center'; c.textBaseline = o.baseline || 'middle';
  if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.blur || 12; }
  if (o.stroke) { c.lineJoin = 'round'; c.strokeStyle = o.stroke; c.lineWidth = o.sw || 6; c.strokeText(str, x, y); }
  c.fillStyle = o.color || '#fff'; c.fillText(str, x, y);
  c.restore();
};
G.wrap = (c, text, maxW) => {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
};

// ---------- cache pozadí ----------
G.bg = (key, fn) => {
  let b = G.bgCache[key];
  if (!b) {
    const q = clamp(G.scale * G.dpr, 0.75, 2);
    b = document.createElement('canvas');
    b.width = Math.round(W * q); b.height = Math.round(H * q);
    const c = b.getContext('2d'); c.scale(q, q); fn(c);
    G.bgCache[key] = b;
  }
  return b;
};
G.drawBg = (c, key, fn) => c.drawImage(G.bg(key, fn), 0, 0, W, H);

// ------------------------------------------------------------
//  TLAČÍTKA ROZHRANÍ
// ------------------------------------------------------------
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const toggleFull = () => {
  try {
    if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const e = document.documentElement; const r = (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (r && r.catch) r.catch(() => {}); }
  } catch (e) {}
};
const UIBTN = [
  { id: 'home', x: 54, y: 54, r: 36, show: () => G.scene && G.scene.level != null, act: () => G.go('map') },
  { id: 'say', x: W - 54, y: 54, r: 36, show: () => !!G.lastLine, act: () => G.repeat() },
  { id: 'music', x: W - 138, y: 50, r: 28, show: () => true, act: () => Sound.toggleMusic() },
  { id: 'full', x: W - 206, y: 50, r: 28, show: () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen), act: toggleFull },
];
function drawUIButton(c, b) {
  const small = b.r < 32;
  c.save(); c.translate(b.x, b.y);
  c.globalAlpha = small ? 0.75 : 1;
  const g = c.createLinearGradient(0, -b.r, 0, b.r);
  g.addColorStop(0, '#5b3fa0'); g.addColorStop(1, '#2c1a5e');
  c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fillStyle = g; c.fill();
  c.lineWidth = 4; c.strokeStyle = '#f4c430'; c.stroke();
  c.fillStyle = '#fff3c4'; c.strokeStyle = '#fff3c4'; c.lineCap = 'round'; c.lineJoin = 'round';
  const s = b.r / 36; c.scale(s, s);
  if (b.id === 'home') {
    c.beginPath(); c.moveTo(-17, -2); c.lineTo(0, -18); c.lineTo(17, -2); c.lineTo(12, -2); c.lineTo(12, 15); c.lineTo(-12, 15); c.lineTo(-12, -2); c.closePath(); c.fill();
    c.fillStyle = '#2c1a5e'; c.fillRect(-4, 3, 8, 12);
  } else if (b.id === 'say') {
    c.beginPath(); c.moveTo(-16, -7); c.lineTo(-8, -7); c.lineTo(2, -15); c.lineTo(2, 15); c.lineTo(-8, 7); c.lineTo(-16, 7); c.closePath(); c.fill();
    c.lineWidth = 3.5;
    const sp = G.sub && G.sub.speaking ? Math.sin(G.t * 10) * 0.5 + 0.5 : 1;
    c.globalAlpha *= 0.5 + sp * 0.5;
    c.beginPath(); c.arc(4, 0, 8, -0.9, 0.9); c.stroke();
    c.beginPath(); c.arc(4, 0, 15, -0.9, 0.9); c.stroke();
  } else if (b.id === 'music') {
    c.beginPath(); c.ellipse(-6, 10, 7, 5.5, -0.4, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(12, 6, 7, 5.5, -0.4, 0, TAU); c.fill();
    c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 9); c.lineTo(0, -14); c.lineTo(18, -18); c.lineTo(18, 5); c.stroke();
    if (!Sound.musicOn) { c.strokeStyle = '#ff6b6b'; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -20); c.lineTo(20, 20); c.stroke(); }
  } else if (b.id === 'full') {
    c.lineWidth = 4;
    const d = isFull() ? -1 : 1;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      c.beginPath();
      if (d > 0) { c.moveTo(sx * 15, sy * 6); c.lineTo(sx * 15, sy * 15); c.lineTo(sx * 6, sy * 15); }
      else { c.moveTo(sx * 6, sy * 15); c.lineTo(sx * 6, sy * 6); c.lineTo(sx * 15, sy * 6); }
      c.stroke();
    }
  }
  c.restore();
}

// ------------------------------------------------------------
//  TITULKY (kdo mluví + text)
// ------------------------------------------------------------
function drawSubtitle(c) {
  const s = G.sub; if (!s) return;
  let a = 1;
  if (s.hideAt != null) { a = clamp(1 - (s.t - s.hideAt) / 0.4, 0, 1); if (a <= 0) { G.sub = null; return; } }
  a *= clamp(s.t * 5, 0, 1);
  c.save(); c.globalAlpha = a;
  c.font = `700 31px ${FONT}`;
  const top = G.scene && G.scene.subPos === 'top';
  const maxW = top ? 680 : 860;
  const lines = G.wrap(c, s.text, maxW);
  const bw = Math.min(maxW, Math.max(...lines.map(l => c.measureText(l).width))) + 150;
  const bh = 34 + lines.length * 40;
  const bx = W / 2 - bw / 2 + (top ? -25 : 30), by = top ? 26 : H - bh - 16;
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  Art.rr(c, bx, by, bw, bh, 22); c.fillStyle = '#fbf0d2'; c.fill();
  c.shadowColor = 'transparent';
  c.lineWidth = 4; c.strokeStyle = '#8a5a2b'; c.stroke();
  // portrét
  const px = bx - 8, py = by + bh / 2;
  c.beginPath(); c.arc(px, py, 50, 0, TAU);
  const pg = c.createRadialGradient(px, py - 10, 5, px, py, 50); pg.addColorStop(0, '#6a4fb3'); pg.addColorStop(1, '#2c1a5e');
  c.fillStyle = pg; c.fill(); c.lineWidth = 5; c.strokeStyle = '#f4c430'; c.stroke();
  c.save(); c.beginPath(); c.arc(px, py, 46, 0, TAU); c.clip();
  Art.portrait(c, s.who, px, py, s.speaking);
  c.restore();
  // jméno
  const nm = (WHO[s.who] || WHO.narrator).name;
  c.font = `800 20px ${FONT}`;
  const nw = c.measureText(nm).width + 26;
  Art.rr(c, px + 40, by - 15, nw, 30, 12); c.fillStyle = '#7a1a1a'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#f4c430'; c.stroke();
  G.text(c, nm, px + 40 + nw / 2, by + 1, { size: 20, weight: 800, color: '#ffe9a8' });
  // text
  c.font = `700 31px ${FONT}`; c.fillStyle = '#3b2410'; c.textAlign = 'left'; c.textBaseline = 'middle';
  lines.forEach((l, i) => c.fillText(l, bx + 70, by + 37 + i * 40));
  c.restore();
}

// ------------------------------------------------------------
//  PARTICLES DRAW
// ------------------------------------------------------------
function drawParts(c) {
  for (const p of G.parts) {
    const k = p.age / p.life, a = clamp(1 - k, 0, 1);
    c.save(); c.globalAlpha = p.type === 'confetti' ? clamp((1 - k) * 3, 0, 1) : a;
    if (p.type === 'star') { Art.star(c, p.x, p.y, p.size * (0.5 + a * 0.5), p.color, null, p.rot); }
    else if (p.type === 'dot') { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, TAU); c.fill(); }
    else if (p.type === 'confetti') { c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.age * 8 + p.size)); c.fillStyle = p.color; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
    else if (p.type === 'puff') { c.globalAlpha = a * 0.6; c.fillStyle = `rgb(${p.color})`; c.beginPath(); c.arc(p.x, p.y, p.size + p.grow * k, 0, TAU); c.fill(); }
    else if (p.type === 'text') { c.globalAlpha = clamp(a * 2, 0, 1); G.text(c, p.txt, p.x, p.y, { size: p.size, color: p.color, stroke: 'rgba(0,0,0,.45)', sw: 5, font: p.font || FONT, weight: 800 }); }
    else if (p.type === 'leaf') { c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.color; c.beginPath(); c.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, TAU); c.fill(); }
    c.restore();
  }
}

// ------------------------------------------------------------
//  KURZOR – kouzelná hůlka
// ------------------------------------------------------------
function drawCursor(c) {
  if (G.ptr.type !== 'mouse' || !G.ptr.seen) return;
  const { x, y } = G.ptr;
  c.save(); c.translate(x, y); c.rotate(-0.75);
  Art.glow(c, 0, 0, 22, '255,240,170', 0.8);
  c.lineCap = 'round';
  c.strokeStyle = '#3b2412'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, 62); c.stroke();
  c.strokeStyle = '#7a4a22'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, 60); c.stroke();
  c.strokeStyle = '#a8703c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-1, 8); c.lineTo(-1, 40); c.stroke();
  c.fillStyle = '#3b2412'; c.fillRect(-5, 44, 10, 5); c.fillRect(-5, 52, 10, 4);
  c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(0, 2, 4, 0, TAU); c.fill();
  c.restore();
}

// ------------------------------------------------------------
//  SMYČKA
// ------------------------------------------------------------
let canvas, ctx, lastNow = 0;
function resize() {
  G.dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth, vh = window.innerHeight;
  G.scale = Math.min(vw / W, vh / H);
  const cw = Math.floor(W * G.scale), ch = Math.floor(H * G.scale);
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  canvas.width = Math.floor(cw * G.dpr); canvas.height = Math.floor(ch * G.dpr);
  G.bgCache = {};
}
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}

function update(dt) {
  G.t += dt;
  // časovače
  const tm = G.timers; G.timers = [];
  const keep = [];
  for (const x of tm) {
    if (x.tok !== G.token) continue;
    if (x.cond) { let ok = false; try { ok = x.cond(); } catch (e) {} if (ok) x.res(); else keep.push(x); }
    else { x.t -= dt; if (x.t <= 0) x.res(); else keep.push(x); }
  }
  G.timers = keep.concat(G.timers);
  // tweeny
  for (let i = G.tweens.length - 1; i >= 0; i--) {
    const tw = G.tweens[i];
    tw.t += dt; if (tw.t < 0) continue;
    if (!tw.from) { tw.from = {}; for (const k in tw.to) tw.from[k] = tw.obj[k]; }
    const k = clamp(tw.t / tw.dur, 0, 1), e = tw.ease(k);
    for (const key in tw.to) tw.obj[key] = lerp(tw.from[key], tw.to[key], e);
    if (k >= 1) { G.tweens.splice(i, 1); tw.res(); }
  }
  if (G.scene && G.scene.update) G.scene.update(dt);
  if (G.overlay && G.overlay.update) G.overlay.update(dt);
  // částice
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i];
    p.age += dt; if (p.age >= p.life) { G.parts.splice(i, 1); continue; }
    const dr = Math.max(0, 1 - p.drag * dt);
    p.vx *= dr; p.vy *= dr; p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  }
  if (G.parts.length > 700) G.parts.splice(0, G.parts.length - 700);
  if (G.sub) G.sub.t += dt;
  G.shake = Math.max(0, G.shake - dt * 30);
  // přechod
  if (G.fade.dir > 0) { G.fade.a += dt * 3.2; if (G.fade.a >= 1) { G.fade.a = 1; G._switch(); } }
  else if (G.fade.dir < 0) { G.fade.a -= dt * 2.6; if (G.fade.a <= 0) { G.fade.a = 0; G.fade.dir = 0; } }
}

function render() {
  const c = ctx;
  c.setTransform(G.scale * G.dpr, 0, 0, G.scale * G.dpr, 0, 0);
  c.clearRect(0, 0, W, H);
  c.save();
  if (G.shake > 0) c.translate(rand(-G.shake, G.shake), rand(-G.shake, G.shake));
  if (G.scene && G.scene.draw) G.scene.draw(c);
  drawParts(c);
  if (G.scene && G.scene.drawTop) G.scene.drawTop(c);
  c.restore();
  if (G.overlay) G.overlay.draw(c);
  drawSubtitle(c);
  for (const b of UIBTN) if (b.show()) drawUIButton(c, b);
  if (G.fade.a > 0) { c.fillStyle = `rgba(6,4,20,${G.fade.a})`; c.fillRect(0, 0, W, H); }
  drawCursor(c);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016);
  lastNow = now;
  try { update(dt); render(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

function start(data) {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  G.load(data);
  resize();
  window.addEventListener('resize', resize);
  Voice.init();

  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    e.preventDefault();
    Sound.init(); Voice.unlock();
    const p = toLogical(e);
    Object.assign(G.ptr, p, { down: true, type: e.pointerType || 'mouse', seen: true });
    try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    if (G.fade.next || G.fade.a > 0.6) return;
    for (const b of UIBTN) if (b.show() && dist(p.x, p.y, b.x, b.y) < b.r + 10) { Sound.click(); b.act(); return; }
    G.sparkle(p.x, p.y, 5, undefined, 120);
    if (G.overlay) { if (G.overlay.down) G.overlay.down(p); return; }
    if (G.scene && G.scene.down) G.scene.down(p);
  });
  canvas.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    const p = toLogical(e);
    const moved = dist(p.x, p.y, G.ptr.x, G.ptr.y);
    Object.assign(G.ptr, p, { type: e.pointerType || 'mouse', seen: true });
    if (G.ptr.type === 'mouse' && moved > 4 && G.t - G.ptr.lastTrail > 0.03) {
      G.ptr.lastTrail = G.t;
      const tx = p.x + 2, ty = p.y;
      G.part({ type: 'star', x: tx, y: ty, vx: rand(-20, 20), vy: rand(-10, 30), life: rand(.35, .6), size: rand(3, 6), color: pick(['#fff6b0', '#ffd84a', '#ffffff']), vr: 3 });
    }
    if (G.overlay) return;
    if (G.scene && G.scene.move) G.scene.move(p);
  });
  const up = e => {
    if (!e.isPrimary) return;
    const p = toLogical(e);
    G.ptr.down = false;
    if (G.overlay) return;
    if (G.scene && G.scene.up) G.scene.up(p);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') G.ptr.seen = false; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    G.keys[e.key] = true;
    Sound.init();
    if (e.key === 'Escape' && G.scene && G.scene.level != null) G.go('map');
    if ((e.key === 'o' || e.key === 'O') && G.sceneName === 'map') { // rodičovské odemčení
      G.save.done = G.save.done.map((d, i) => d || i < LEVELS.length - 1); G.store(); G.sparkle(W / 2, H / 2, 40);
    }
  });
  window.addEventListener('keyup', e => { G.keys[e.key] = false; });

  if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
    try { window.claude.hot.snapshot(() => ({ save: G.saveData() })); } catch (e) {}
  }
  const m = /^#s-(\w+)$/.exec(location.hash || '');
  const first = m && Scenes[m[1]] ? m[1] : 'title';
  G.sceneName = first; G.scene = Scenes[first]; G.scene.enter();
  requestAnimationFrame(t => { lastNow = t; frame(t); });
}

window.addEventListener('load', () => {
  const h = window.claude && window.claude.hot;
  if (h && h.ready) h.ready(start); else start(h && h.data ? h.data : {});
});
