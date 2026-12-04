'use strict';
// ============================================================
//  SCÉNY 4: kouzelná hůlka, dráček Norbert, Zakázaný les
// ============================================================

// ---------- nové zvuky ----------
Object.assign(Sound, {
  sneeze() {
    this.noise(0.12, { filter: 'bandpass', freq: 1800, q: 1, vol: 0.2 });
    this.noise(0.35, { filter: 'bandpass', freq: 900, to: 300, vol: 0.25, when: 0.12 });
    this.tone(520, 0.2, { type: 'triangle', vol: 0.08, to: 260, when: 0.1 });
  },
  fire() { this.noise(0.5, { filter: 'lowpass', freq: 1400, to: 300, vol: 0.22, attack: 0.03 }); },
  splash() { this.noise(0.35, { filter: 'highpass', freq: 1800, vol: 0.18 }); this.tone(900, 0.15, { vol: 0.06, to: 300 }); },
  crack() { this.noise(0.08, { filter: 'highpass', freq: 2500, vol: 0.3 }); this.tone(1200, 0.06, { type: 'square', vol: 0.05, to: 600 }); },
  zap() { this.noise(0.3, { filter: 'bandpass', freq: 3000, q: 3, vol: 0.2 }); this.tone(1500, 0.25, { type: 'sawtooth', vol: 0.05, to: 200 }); },
  dark() {
    this.tone(55, 2.0, { type: 'sawtooth', vol: 0.1, attack: 0.4, vib: 3, vibAmt: 3 });
    this.tone(58.5, 2.0, { type: 'sawtooth', vol: 0.08, attack: 0.4 });
    this.noise(1.6, { filter: 'lowpass', freq: 400, vol: 0.12, attack: 0.5 });
  },
  gallop() { for (let i = 0; i < 10; i++) this.tone(130, 0.08, { vol: 0.28, to: 70, when: i * 0.13 + (i % 2) * 0.05 }); },
  hiss() { this.noise(0.5, { filter: 'highpass', freq: 3500, vol: 0.1, attack: 0.08 }); },
  burst() { this.bell(1400 + Math.random() * 500, 0, 0.08); this.noise(0.15, { filter: 'highpass', freq: 2000, vol: 0.1 }); },
  glug() { for (let i = 0; i < 4; i++) this.tone(300 + i * 40, 0.1, { vol: 0.15, to: 200, when: i * 0.16 }); },
  doorbell() { this.bell(1318, 0, 0.1); this.bell(1568, 0.14, 0.1); },
});

// blesk z hůlky
function drawZap(c, z) {
  const a = clamp(1 - z.t / 0.35, 0, 1); if (a <= 0) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [lw, col] of [[10, `rgba(255,220,120,${a * 0.4})`], [4, `rgba(255,250,210,${a})`]]) {
    c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(z.x1, z.y1);
    for (let i = 1; i < 8; i++) { const k = i / 8; c.lineTo(lerp(z.x1, z.x2, k) + rand(-16, 16), lerp(z.y1, z.y2, k) + rand(-16, 16)); }
    c.lineTo(z.x2, z.y2); c.stroke();
  }
  c.restore();
}

// ============================================================
//  2) KOUZELNÁ HŮLKA – obchod pana Ollivandera
// ============================================================
Scenes.hulka = {
  level: LV('hulka'), subPos: 'top',
  HX: 300, HY: 690, HS: 1.2, OX: 925,
  enter() {
    this.t = 0;
    const cols = shuffle(['#5a3a7a', '#2a5a7a', '#7a2a2a', '#2a6a3a', '#8a6420']);
    this.boxes = [700, 810, 920, 1030, 1140].map((x, i) => ({ x, y: 506 - (i % 2) * 5, rot: rand(-0.05, 0.05), col: cols[i], open: 0, used: false }));
    this.oll = { y: 960, hairPuff: 0, hairCol: '#ecebe6', dizzy: false, armR: 1.35 };
    this.harry = { wand: false, wave: 0, expr: 'smile', glow: 0.3 };
    this.fly = null; this.picked = null; this.pickable = false; this.waitWave = false; this.waved = false;
    this.vase = 'ok'; this.falling = []; this.zaps = []; this.fountain = 0;
    this.hagrid = { x: -280, show: false, walking: false };
    this.sparks = 0; this.waitSparks = false; this.tip = null; this.warm = 0;
    this.script();
  },
  armR() { return this.harry.wand ? -0.5 - Math.sin(this.harry.wave * TAU) * 0.9 : 1.2; },
  handPos() { const a = this.armR(); return { x: this.HX + this.HS * (28 + Math.cos(a) * 44), y: this.HY + this.HS * (-90 + Math.sin(a) * 44) }; },
  tipPos() { return this.tip || this.handPos(); },
  async wave() {
    Sound.whoosh();
    this.harry.wave = 0;
    await G.tween(this.harry, { wave: 1 }, 0.55, 'inOut');
    this.harry.wave = 0;
  },
  zapTo(x, y) { const T = this.tipPos(); this.zaps.push({ x1: T.x, y1: T.y, x2: x, y2: y, t: 0 }); Sound.zap(); },
  async script() {
    await G.wait(0.5);
    await G.say('Hagrid vzal Harryho na Příčnou ulici. Tam se kupují kouzelné věci!');
    await G.say('Každý kouzelník potřebuje hůlku. Tohle je obchod pana Ollivandera.');
    Sound.shimmer();
    await G.tween(this.oll, { y: 690 }, 0.9, 'out');
    await G.say('Á, Harry Potter! Už jsem tě čekal.', 'ollivander');
    await G.say('Hůlka si vybírá kouzelníka. Vyber krabičku s hůlkou! Ťukni na ni.', 'ollivander');
    const fx = shuffle(['vase', 'boxes', 'hair']).slice(0, 2);
    for (let n = 0; n < 3; n++) {
      this.picked = null; this.pickable = true;
      await G.until(() => this.picked != null);
      this.pickable = false;
      const B = this.boxes[this.picked];
      Sound.pop(); G.sparkle(B.x, B.y - 10, 14);
      await G.tween(B, { open: 1 }, 0.35, 'out');
      this.fly = { x: B.x, y: B.y - 14, rot: 0, glow: 0.4 };
      Sound.swoop();
      const h0 = this.handPos();
      await G.tween(this.fly, { x: h0.x + 18, y: h0.y - 24, rot: -1.0 }, 0.7, 'inOut');
      this.fly = null; this.harry.wand = true;
      await G.say(n === 0 ? 'Teď hůlkou mávni! Ťukni kamkoliv.' : 'Mávni hůlkou!');
      this.waved = false; this.waitWave = true;
      await G.until(() => this.waved);
      this.waitWave = false;
      await this.wave();
      if (n < 2) await this.wrong(fx[n], B);
      else await this.right();
    }
    this.waitSparks = true; this.sparks = 0;
    await G.until(() => this.sparks >= 5);
    this.waitSparks = false;
    await G.wait(0.8);
    Sound.doorbell();
    this.hagrid.show = true; this.hagrid.walking = true;
    await G.tween(this.hagrid, { x: 110 }, 1.5, 'out');
    this.hagrid.walking = false;
    await G.say('Všechno nejlepší k narozeninám, Harry! Tohle je pro tebe.', 'hagrid');
    this.harry.expr = 'happy';
    await G.say('Sova! Děkuju, Hagride!', 'harry');
    Sound.shimmer();
    await G.say('A to jsem já! Sova Hedvika. Od té doby jsem Harryho kamarádka.');
    G.win(LV('hulka'));
  },
  async wrong(kind, B) {
    this.harry.expr = 'wow';
    let line;
    if (kind === 'vase') {
      this.zapTo(1222, 470);
      await G.wait(0.15);
      this.vase = 'boom'; Sound.bonk(); G.shake = 7;
      G.puff(1222, 480, 10, '230,230,240', 120, 28);
      for (let i = 0; i < 14; i++) G.part({ type: 'leaf', x: 1222, y: 470, vx: rand(-260, 160), vy: rand(-460, -180), g: 800, life: 1.5, size: rand(8, 13), rot: rand(0, TAU), vr: rand(-8, 8), color: pick(['#ff7ab0', '#ffd84a', '#ffffff', '#b388ff', '#7dff9a']) });
      for (let i = 0; i < 12; i++) G.part({ type: 'dot', x: 1222, y: 480, vx: rand(-200, 120), vy: rand(-300, -80), g: 900, life: 1, size: rand(3, 5), color: '#8fd0ff' });
      line = 'Jejda, moje váza! Tahle hůlka určitě ne. Vyber jinou!';
    } else if (kind === 'boxes') {
      this.zapTo(760, 160);
      await G.wait(0.15);
      G.shake = 14; Sound.thud();
      for (let i = 0; i < 11; i++) this.falling.push({ x: rand(260, 1240), y: rand(90, 330), vx: rand(-80, 80), vy: rand(-160, 0), rot: rand(0, TAU), vr: rand(-7, 7), col: pick(['#5a3a7a', '#2a4a6a', '#6a2a2a', '#2a5a3a', '#6a5020']), floor: rand(690, 712), rest: 0, a: 1 });
      line = 'Ajaj! Všechny krabičky padají z polic! Tahle ne. Vyber jinou!';
    } else {
      this.zapTo(this.OX, 380);
      await G.wait(0.15);
      this.oll.hairPuff = 1; this.oll.hairCol = pick(['#ff7ad9', '#7fd4ff', '#b5ff7a', '#ffb347']); this.oll.dizzy = true;
      G.puff(this.OX, 330, 8, '210,210,210', 80, 24); Sound.boing();
      line = 'Ehm... tahle hůlka mi nesedí. A tobě taky ne! Vyber jinou.';
    }
    // hůlka se vrátí do krabičky
    this.harry.wand = false;
    const h = this.handPos();
    this.fly = { x: h.x + 18, y: h.y - 24, rot: -1.0, glow: 0 };
    G.tween(this.fly, { x: B.x, y: B.y - 14, rot: 0 }, 0.5, 'inOut').then(() => { this.fly = null; G.tween(B, { open: 0 }, 0.25, 'in'); B.used = true; });
    await G.say(line, 'ollivander');
    this.harry.expr = 'smile';
    if (kind === 'hair') { this.oll.dizzy = false; G.tween(this.oll, { hairPuff: 0 }, 2.2, 'inOut').then(() => { this.oll.hairCol = '#ecebe6'; }); }
  },
  async right() {
    Sound.magic(); Sound.chime();
    this.fountain = 2.4; this.harry.glow = 1.2; this.warm = 1;
    G.tween(this, { warm: 0.35 }, 3, 'out');
    this.harry.expr = 'wow';
    await G.say('Ó! Cesmína a pero z fénixe. Tahle hůlka si vybrala tebe!', 'ollivander');
    this.harry.expr = 'happy';
    await G.say('Moje vlastní kouzelná hůlka!', 'harry');
    this.harry.glow = 0.6;
    await G.say('Vyzkoušej ji! Ťukni pětkrát kamkoliv a vyčaruj ohňostroj.');
  },
  update(dt) {
    this.t += dt;
    for (const z of this.zaps) z.t += dt;
    this.zaps = this.zaps.filter(z => z.t < 0.4);
    if (this.fountain > 0) {
      this.fountain -= dt;
      const T = this.tipPos();
      for (let i = 0; i < 2; i++) G.part({ type: 'star', x: T.x, y: T.y, vx: rand(-140, 140), vy: rand(-460, -220), g: 520, drag: 0.5, life: rand(0.8, 1.3), size: rand(5, 10), vr: rand(-6, 6), color: pick(['#ff4d4d', '#ffd84a', '#ff8a3a', '#fff3b0']) });
    }
    for (const b of this.falling) {
      if (b.rest) { b.rest += dt; if (b.rest > 2.5) b.a = Math.max(0, b.a - dt); continue; }
      b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
      if (b.y > b.floor) { b.y = b.floor; b.vy *= -0.35; b.vr *= 0.4; b.vx *= 0.5; if (Math.abs(b.vy) < 90) { b.rest = 0.01; b.rot = Math.round(b.rot / Math.PI) * Math.PI; } else Sound.tap(); }
    }
    this.falling = this.falling.filter(b => b.a > 0);
  },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#24140a'); g.addColorStop(1, '#4a2e1a');
    c.fillStyle = g; c.fillRect(0, 0, W, 600);
    // regály plné krabiček
    c.fillStyle = '#2e1a0c'; c.fillRect(244, 76, W - 244, 524);
    Art.seed(31);
    const bc = ['#5a3a7a', '#2a4a6a', '#6a2a2a', '#2a5a3a', '#6a5020', '#3a3a4a', '#7a4a2a', '#4a2a4a', '#1f3f4f'];
    for (let y = 84; y < 580; y += 60) {
      let x = 250;
      while (x < W - 8) {
        const w = 24 + Art.rnd() * 26, n = Art.rnd() < 0.55 ? 2 : 1, bh = 50 / n;
        for (let k = 0; k < n; k++) {
          const by = y + 52 - (k + 1) * bh;
          c.fillStyle = bc[Math.floor(Art.rnd() * bc.length)]; c.fillRect(x, by + 1, w, bh - 2);
          c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.5; c.strokeRect(x, by + 1, w, bh - 2);
          c.fillStyle = 'rgba(241,227,191,.75)'; c.fillRect(x + w * 0.25, by + bh * 0.3, w * 0.5, bh * 0.35);
        }
        x += w + 2 + (Art.rnd() < 0.07 ? 16 : 0);
      }
      c.fillStyle = '#6b4426'; c.fillRect(244, y + 52, W - 244, 7);
      c.fillStyle = 'rgba(255,220,160,.15)'; c.fillRect(244, y + 52, W - 244, 2);
    }
    // regály trochu ztmavit, ať vyniknou postavy a krabičky na pultu
    const dg = c.createLinearGradient(0, 70, 0, 600); dg.addColorStop(0, 'rgba(20,10,4,.42)'); dg.addColorStop(1, 'rgba(20,10,4,.25)');
    c.fillStyle = dg; c.fillRect(244, 70, W - 244, 530);
    for (const x of [244, 500, 760, 1020, 1274]) { c.fillStyle = '#5a3820'; c.fillRect(x - 7, 70, 14, 530); c.fillStyle = 'rgba(255,220,160,.12)'; c.fillRect(x - 7, 70, 3, 530); }
    // žebřík
    c.strokeStyle = '#7a5030'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(560, 600); c.lineTo(600, 90); c.moveTo(620, 600); c.lineTo(660, 90); c.stroke();
    c.lineWidth = 6; for (let k = 0; k < 9; k++) { const yy = 560 - k * 54, dx = (600 - yy) / 510 * 40; c.beginPath(); c.moveTo(560 + dx, yy); c.lineTo(620 + dx, yy); c.stroke(); }
    // okno do Příčné ulice
    c.save();
    c.beginPath(); c.moveTo(30, 430); c.lineTo(30, 190); c.arc(125, 190, 95, Math.PI, 0); c.lineTo(220, 430); c.closePath();
    const sg = c.createLinearGradient(0, 100, 0, 430); sg.addColorStop(0, '#f2b880'); sg.addColorStop(1, '#9a6ab0');
    c.fillStyle = sg; c.fill(); c.clip();
    const houses = [[20, 250, '#c94a4a'], [70, 210, '#4a8ac9'], [118, 270, '#e0b040'], [160, 230, '#5aa05a'], [200, 260, '#a05ab0']];
    for (const [hx, hy, col] of houses) {
      c.fillStyle = col; c.save(); c.translate(hx + 24, 430); c.rotate((hx % 3 - 1) * 0.04); c.fillRect(-24, hy - 430, 48, 430 - hy);
      c.fillStyle = '#3a2a3a'; c.beginPath(); c.moveTo(-30, hy - 430); c.lineTo(0, hy - 470); c.lineTo(30, hy - 430); c.closePath(); c.fill();
      c.fillStyle = '#ffe08a'; for (let yy = hy - 410; yy < -30; yy += 34) { c.fillRect(-14, yy, 10, 14); c.fillRect(4, yy, 10, 14); }
      c.restore();
    }
    c.fillStyle = 'rgba(40,20,40,.55)'; c.fillRect(30, 400, 190, 30);
    c.restore();
    c.strokeStyle = '#3a2212'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(30, 430); c.lineTo(30, 190); c.arc(125, 190, 95, Math.PI, 0); c.lineTo(220, 430); c.closePath(); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(125, 95); c.lineTo(125, 430); c.moveTo(30, 260); c.lineTo(220, 260); c.moveTo(30, 345); c.lineTo(220, 345); c.stroke();
    c.fillStyle = '#5a3820'; c.fillRect(18, 430, 214, 16);
    // vývěsní štít
    Art.rr(c, 440, 12, 560, 58, 10); c.fillStyle = '#1e140c'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c9a336'; c.stroke();
    G.text(c, 'OLLIVANDER', 720, 36, { size: 34, font: TFONT, color: '#f4d36a' });
    G.text(c, 'výrobce kouzelných hůlek od roku 382 př. n. l.', 720, 59, { size: 15, color: '#d8c08a', weight: 600 });
    // podlaha
    const fg = c.createLinearGradient(0, 600, 0, H); fg.addColorStop(0, '#6a4426'); fg.addColorStop(1, '#3e2614');
    c.fillStyle = fg; c.fillRect(0, 600, W, 120);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let y = 624; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#2e1a0c'; c.fillRect(0, 596, W, 8);
  },
  drawCounter(c) {
    Art.rr(c, 600, 512, 680, 22, 5); c.fillStyle = '#8a5530'; c.fill(); c.strokeStyle = '#3a2010'; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255,220,160,.2)'; c.fillRect(606, 515, 668, 4);
    c.fillStyle = '#5a3418'; c.fillRect(612, 534, 668, 150);
    c.strokeStyle = '#3a2010'; c.lineWidth = 3;
    for (let x = 630; x < W; x += 160) Art.rr(c, x, 552, 136, 110, 8), c.stroke();
  },
  drawVase(c) {
    const x = 1222, y = 512;
    if (this.vase === 'ok') {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.32, fx = x + Math.cos(a) * 70, fy = y - 60 + Math.sin(a) * 50;
        c.strokeStyle = '#3a7a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 50); c.lineTo(fx, fy); c.stroke();
        const col = ['#ff7ab0', '#ffd84a', '#b388ff', '#ff9a5a', '#7fd4ff'][i];
        for (let k = 0; k < 5; k++) Art.circle(c, fx + Math.cos(k * 1.26) * 7, fy + Math.sin(k * 1.26) * 7, 6, col);
        Art.circle(c, fx, fy, 4, '#fff3b0');
      }
      c.beginPath(); c.moveTo(x - 14, y - 58); c.quadraticCurveTo(x - 34, y - 20, x - 18, y); c.lineTo(x + 18, y); c.quadraticCurveTo(x + 34, y - 20, x + 14, y - 58); c.closePath();
      c.fillStyle = '#3a6aa8'; c.fill(); c.strokeStyle = '#1a2a4a'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#f4c430'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 24, y - 30); c.lineTo(x + 24, y - 30); c.stroke();
    } else {
      Art.ell(c, x, y + 2, 46, 7, 0, 'rgba(120,190,255,.5)');
      for (const [dx, r] of [[-20, 0.6], [6, -0.4], [24, 1.2]]) { c.save(); c.translate(x + dx, y - 4); c.rotate(r); c.fillStyle = '#3a6aa8'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(0, -10); c.lineTo(9, 2); c.closePath(); c.fill(); c.restore(); }
    }
  },
  draw(c) {
    G.drawBg(c, 'hulka', c2 => this.bg(c2));
    // lampa
    c.strokeStyle = '#2a1a0a'; c.lineWidth = 3; c.beginPath(); c.moveTo(900, 0); c.lineTo(900, 96); c.stroke();
    Art.glow(c, 900, 120, 420, '255,200,120', 0.16 + Math.sin(this.t * 7) * 0.01);
    c.fillStyle = '#3a2a1a'; c.beginPath(); c.moveTo(876, 96); c.lineTo(924, 96); c.lineTo(914, 136); c.lineTo(886, 136); c.closePath(); c.fill();
    Art.flame(c, 900, 128, 0.7, 2);
    // poletující prach
    for (let i = 0; i < 26; i++) {
      const x = ((i * 97 + this.t * (6 + i % 5)) % W), y = 110 + (i * 53 % 430) + Math.sin(this.t * 0.7 + i) * 12;
      Art.circle(c, x, y, 1.6, `rgba(255,236,190,${0.18 + (i % 3) * 0.08})`);
    }
    if (this.warm > 0) Art.glow(c, this.HX + 60, 480, 520, '255,190,90', 0.35 * this.warm);
    // Ollivander za pultem (vykukuje jen nad pult)
    c.save(); c.beginPath(); c.rect(0, 0, W, 522); c.clip();
    Art.ollivander(c, this.OX, this.oll.y, 1.1, { talk: G.talking('ollivander'), hairPuff: this.oll.hairPuff, hairCol: this.oll.hairCol, dizzy: this.oll.dizzy, lookX: -1, armR: G.talking('ollivander') ? 0.9 + Math.sin(this.t * 4) * 0.25 : 1.35 });
    c.restore();
    this.drawCounter(c);
    this.drawVase(c);
    // krabičky
    for (const B of this.boxes) {
      if (B.used) continue;
      if (this.pickable) Art.glow(c, B.x, B.y - 4, 70 + Math.sin(this.t * 5 + B.x) * 8, '255,230,140', 0.45);
      Art.wandBox(c, B.x, B.y, 1, { col: B.col, rot: B.rot, open: B.open });
    }
    for (const b of this.falling) { c.save(); c.globalAlpha = b.a; Art.wandBox(c, b.x, b.y, 0.62, { col: b.col, rot: b.rot }); c.restore(); }
    // Harry
    const r = Art.kid(c, 'harry', this.HX, this.HY, this.HS, { wand: this.harry.wand, armR: this.armR(), glow: this.harry.wand ? this.harry.glow : 0, expr: this.harry.expr, talk: G.talking('harry'), lookX: 1 });
    if (r && r.tip) this.tip = r.tip; else this.tip = null;
    if (this.fly) Art.wand(c, this.fly.x, this.fly.y, 0.9, this.fly.rot, this.fly.glow);
    if (this.waitWave) {
      const T = this.tipPos();
      Art.glow(c, T.x, T.y, 50 + Math.sin(this.t * 6) * 10, '255,240,170', 0.8);
      drawHand(c, T.x + 30 + Math.sin(this.t * 5) * 8, T.y + 20);
    }
    for (const z of this.zaps) drawZap(c, z);
    // Hagrid s Hedvikou
    if (this.hagrid.show) {
      const hb = this.hagrid.walking ? Math.abs(Math.sin(this.t * 8)) * 6 : 0;
      Art.hagrid(c, this.hagrid.x, 712 - hb, 0.9, { talk: G.talking('hagrid'), expr: this.harry.expr === 'happy' ? 'happy' : undefined });
      Art.cage(c, this.hagrid.x + 112, 642 - hb, 0.8);
    }
  },
  down(p) {
    if (this.pickable) {
      let best = null, bd = 80;
      this.boxes.forEach((B, i) => { if (B.used) return; const d = dist(p.x, p.y, B.x, B.y); if (d < bd) { bd = d; best = i; } });
      if (best != null) this.picked = best;
      return;
    }
    if (this.waitWave) { this.waved = true; return; }
    if (this.waitSparks && this.sparks < 5) {
      this.sparks++;
      const T = this.tipPos(), col = pick(['#ff4d4d', '#ffd84a', '#ff9a3a']);
      for (let k = 0; k < 10; k++) { const q = k / 10; G.part({ type: 'star', x: lerp(T.x, p.x, q), y: lerp(T.y, p.y, q), vx: rand(-20, 20), vy: rand(-20, 20), life: 0.3 + q * 0.4, size: rand(4, 8), color: col }); }
      G.firework(p.x, p.y, col); Sound.firework();
      G.textPart(p.x, p.y - 50, this.sparks + '', '#ffe08a', 42);
      this.harry.wave = 0; G.tween(this.harry, { wave: 1 }, 0.4, 'inOut').then(() => { this.harry.wave = 0; });
    }
  }
};

// ============================================================
//  8) DRÁČEK NORBERT – Hagridova hájenka
// ============================================================
Scenes.norbert = {
  level: LV('norbert'), subPos: 'top',
  EX: 640, EY: 602,
  enter() {
    this.t = 0; this.phase = 'intro';
    this.egg = { crack: 0, wob: 0, show: true, glow: 0 };
    this.shells = [];
    this.nb = { show: false, x: 640, y: 598, s: 0, flip: false, mouth: 0, recoil: 0, sleep: false, fly: false, a: 1 };
    this.mouth = { x: 700, y: 500 };
    this.fires = []; this.balls = []; this.out = 0; this.goal = 8; this.sneezeT = 1.0; this.sneezing = false;
    this.kidsE = 'smile'; this.zT = 0;
    this.script();
  },
  async script() {
    await G.wait(0.5);
    await G.say('Hagrid má velké tajemství. Pojď se podívat do jeho hájenky!');
    await G.say('Dračí vejce! Vyhrál jsem ho v kartách!', 'hagrid');
    this.kidsE = 'wow';
    await G.say('Hagride, chovat draky je přece zakázané!', 'hermiona');
    this.kidsE = 'smile';
    this.egg.wob = 1; Sound.crack();
    await G.say('Ono se klube! Pomoz dráčkovi ven. Ťukej na vejce!', 'hagrid');
    this.phase = 'egg';
    await G.until(() => this.egg.crack >= 1);
    this.phase = 'hatch';
    await this.hatch();
    this.kidsE = 'happy';
    await G.say('Jé, podívejte! Malý Norbert! Pozná svou maminku!', 'hagrid');
    this.kidsE = 'smile';
    // Norbert sleze na zem
    G.tween(this.nb, { y: 560 }, 0.25, 'out').then(() => G.tween(this.nb, { x: 640, y: 690 }, 0.45, 'in'));
    await G.wait(0.8);
    Sound.sneeze(); this.nb.mouth = 1; G.puff(this.mouth.x, this.mouth.y, 6, '110,110,110', 70, 16);
    await G.wait(0.3); this.nb.mouth = 0;
    this.kidsE = 'scared';
    await G.say('Ouha! Norbert kýchá oheň! Ťukej na plamínky a uhas je!');
    this.phase = 'fires'; this.sneezeT = 0.2;
    await G.until(() => this.out >= this.goal);
    this.phase = 'calm';
    for (const f of this.fires) if (!f.out) this.douse(f, false);
    this.kidsE = 'happy';
    await G.say('Uf! Všechno je uhašené. Ty jsi ale hasič!', 'ron');
    this.nb.sleep = true;
    Sound.yawn();
    await G.say('Norbert je unavený. Usnul.');
    this.kidsE = 'smile';
    await G.say('Hagride, drak nemůže bydlet v dřevěné chaloupce. Vyroste a bude veliký!', 'hermiona');
    await G.say('Můj brácha Charlie se v Rumunsku stará o draky. Napíšeme mu!', 'ron');
    await G.say('Charlie si pro Norberta poslal kamarády. V Rumunsku bude mít spoustu místa!');
    this.nb.sleep = false; this.nb.fly = true; Sound.whoosh();
    await G.tween(this.nb, { y: 560 }, 0.5, 'out');
    await G.tween(this.nb, { x: 1040, y: 230, s: 0.35 }, 2.0, 'inOut');
    Sound.shimmer();
    await G.tween(this.nb, { a: 0 }, 0.5);
    this.nb.show = false;
    await G.say('Pá pá, Norberte! Maminka na tebe nikdy nezapomene!', 'hagrid');
    this.kidsE = 'happy';
    G.win(LV('norbert'));
  },
  async hatch() {
    Sound.pop(); Sound.magic(); G.shake = 8;
    this.egg.show = false;
    const top = { part: 'top', x: this.EX, y: this.EY, rot: 0, vx: -160, vy: -520, vr: -5, a: 1 };
    const bot = { part: 'bottom', x: this.EX, y: this.EY, rot: 0, vx: 0, vy: 0, vr: 0, a: 1, still: true };
    this.shells.push(top, bot);
    G.sparkle(this.EX, this.EY - 60, 30);
    for (let i = 0; i < 12; i++) G.part({ type: 'leaf', x: this.EX, y: this.EY - 60, vx: rand(-260, 260), vy: rand(-400, -120), g: 900, life: 1.2, size: rand(5, 9), rot: rand(0, TAU), vr: rand(-8, 8), color: pick(['#4b5d50', '#2f3b33', '#6e7f5a']) });
    this.nb.show = true; this.nb.x = this.EX; this.nb.y = this.EY - 4;
    await G.tween(this.nb, { s: 0.85 }, 0.6, 'back');
    G.tween(bot, { a: 0 }, 1.2, 'in', 0.6);
  },
  pickSpot() {
    const R = [[480, 940, 632, 700], [70, 320, 478, 496], [1170, 1250, 520, 590], [870, 950, 520, 590], [190, 440, 330, 430], [820, 940, 360, 440]];
    for (let k = 0; k < 30; k++) {
      const r = pick(R), x = rand(r[0], r[1]), y = rand(r[2], r[3]);
      if (dist(x, y, this.nb.x, this.nb.y) < 150) continue;
      if (this.fires.some(f => !f.out && dist(x, y, f.x, f.y) < 120)) continue;
      if (this.balls.some(b => dist(x, y, b.x1, b.y1) < 120)) continue;
      return { x, y };
    }
    return null;
  },
  async sneeze() {
    if (this.sneezing) return;
    const spot = this.pickSpot(); if (!spot) return;
    this.sneezing = true;
    this.nb.flip = spot.x < this.nb.x;
    await G.tween(this.nb, { recoil: 1 }, 0.35, 'out');
    if (this.phase !== 'fires') { this.nb.recoil = 0; this.sneezing = false; return; }
    Sound.sneeze(); this.nb.recoil = -0.4; this.nb.mouth = 1;
    const m = this.mouth;
    this.balls.push({ x0: m.x, y0: m.y, x1: spot.x, y1: spot.y, t: 0, dur: 0.6, x: m.x, y: m.y });
    G.puff(m.x, m.y, 4, '120,120,120', 60, 14);
    await G.wait(0.25);
    this.nb.mouth = 0; G.tween(this.nb, { recoil: 0 }, 0.2);
    this.sneezing = false;
  },
  douse(f, count = true) {
    f.out = true;
    G.puff(f.x, f.y - 20, 8, '230,235,245', 70, 22); Sound.splash();
    for (let i = 0; i < 8; i++) G.part({ type: 'dot', x: f.x, y: f.y - 20, vx: rand(-120, 120), vy: rand(-260, -60), g: 700, life: 0.8, size: rand(3, 5), color: '#8fd0ff' });
    G.tween(f, { s: 0 }, 0.35, 'in').then(() => { f.gone = true; });
    if (count) { this.out++; G.textPart(f.x, f.y - 80, this.out + '', '#bfe8ff', 40); }
  },
  update(dt) {
    this.t += dt;
    this.egg.wob = Math.max(0, this.egg.wob - dt * 2.5);
    for (const s of this.shells) {
      if (s.still) continue;
      s.vy += 1300 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
      if (s.y > 700) { s.y = 700; s.vy = 0; s.vx = 0; s.vr = 0; s.still = true; G.tween(s, { a: 0 }, 1.0, 'in', 0.8); }
    }
    this.shells = this.shells.filter(s => s.a > 0.01);
    if (this.phase === 'fires') {
      this.sneezeT -= dt;
      const active = this.fires.filter(f => !f.out).length + this.balls.length;
      if (this.sneezeT <= 0 && active < 4) { this.sneezeT = rand(1.1, 1.7); this.sneeze(); }
    }
    for (const b of this.balls) {
      b.t += dt; const k = clamp(b.t / b.dur, 0, 1);
      b.x = lerp(b.x0, b.x1, k); b.y = lerp(b.y0, b.y1, k) - Math.sin(k * Math.PI) * 120;
      if (Math.random() < 0.6) G.part({ type: 'dot', x: b.x, y: b.y, vx: rand(-20, 20), vy: rand(-20, 20), life: 0.35, size: rand(3, 6), color: pick(['#ffb02e', '#ff6a2a', '#ffe08a']) });
      if (k >= 1) {
        b.done = true; Sound.fire();
        const f = { x: b.x1, y: b.y1, s: 0, out: false, ph: rand(0, 10) };
        this.fires.push(f); G.tween(f, { s: 1 }, 0.4, 'back');
        if (this.phase !== 'fires') this.douse(f, false);
      }
    }
    this.balls = this.balls.filter(b => !b.done);
    this.fires = this.fires.filter(f => !f.gone);
    if (this.nb.sleep) { this.zT -= dt; if (this.zT <= 0) { this.zT = 1.1; G.textPart(this.nb.x + 50, this.nb.y - 140, 'Z', '#ffffff', 34, -40, 1.8); Sound.snore(); } }
  },
  bg(c) {
    // stěny z klád
    c.fillStyle = '#4a3020'; c.fillRect(0, 0, W, 610);
    Art.seed(14);
    for (let y = 0, i = 0; y < 610; y += 46, i++) {
      Art.rr(c, -12, y + 2, W + 24, 42, 20); c.fillStyle = i % 2 ? '#6b4628' : '#62401f'; c.fill(); c.strokeStyle = '#33200f'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = 'rgba(40,20,8,.35)'; c.lineWidth = 2;
      for (let k = 0; k < 6; k++) { const x = Art.rnd() * W; c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x + 60 + Art.rnd() * 80, y + 14 + Art.rnd() * 10); c.stroke(); }
      for (let k = 0; k < 2; k++) Art.ell(c, Art.rnd() * W, y + 22, 8, 6, 0, 'rgba(40,20,8,.35)');
    }
    // okno s nocí
    Art.rr(c, 950, 110, 180, 180, 12); c.fillStyle = '#0c1236'; c.fill();
    c.save(); Art.rr(c, 950, 110, 180, 180, 12); c.clip(); BG.stars(c, 30, 110, 290, 4, 1.6); BG.moon(c, 1090, 150, 18); c.restore();
    Art.rr(c, 950, 110, 180, 180, 12); c.lineWidth = 12; c.strokeStyle = '#3a2212'; c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(1040, 110); c.lineTo(1040, 290); c.moveTo(950, 200); c.lineTo(1130, 200); c.stroke();
    // komín a krb
    c.fillStyle = '#6e6660'; c.fillRect(530, 0, 220, 250);
    Art.seed(9);
    const stone = (x0, y0, x1, y1) => {
      for (let y = y0; y < y1; y += 34) for (let x = x0 + ((y / 34) % 2) * 22; x < x1; x += 46) {
        const g = 120 + Art.rnd() * 40; Art.rr(c, x, y, 44, 32, 8); c.fillStyle = `rgb(${g},${g - 8},${g - 16})`; c.fill(); c.strokeStyle = '#3e3832'; c.lineWidth = 2; c.stroke();
      }
    };
    c.save(); c.beginPath(); c.rect(530, 0, 220, 250); c.clip(); stone(520, 0, 760, 250); c.restore();
    c.save(); c.beginPath(); c.rect(460, 240, 360, 372); c.clip(); stone(450, 240, 830, 612); c.restore();
    const og = c.createLinearGradient(0, 380, 0, 610); og.addColorStop(0, '#0e0806'); og.addColorStop(1, '#2a140a');
    c.beginPath(); c.moveTo(530, 610); c.lineTo(530, 430); c.quadraticCurveTo(640, 340, 750, 430); c.lineTo(750, 610); c.closePath(); c.fillStyle = og; c.fill();
    Art.rr(c, 440, 290, 400, 22, 4); c.fillStyle = '#5a3418'; c.fill(); c.strokeStyle = '#2a1608'; c.lineWidth = 3; c.stroke();
    // na římse: sklenice a konvice
    for (const [x, col] of [[480, '#9ad0a0'], [520, '#d0b070'], [800, '#a0b8e0']]) { Art.rr(c, x - 12, 256, 24, 34, 5); c.fillStyle = col; c.fill(); c.strokeStyle = '#2a1608'; c.lineWidth = 2; c.stroke(); }
    Art.ell(c, 700, 274, 26, 18, 0, '#3a3a40', '#1a1a1a', 2); c.fillStyle = '#3a3a40'; c.fillRect(722, 266, 18, 6);
    // stůl s hrnky a kamennými koláčky
    c.fillStyle = '#5a3418'; c.fillRect(70, 520, 22, 100); c.fillRect(300, 520, 22, 100);
    Art.rr(c, 40, 496, 310, 26, 6); c.fillStyle = '#7a4a26'; c.fill(); c.strokeStyle = '#2a1608'; c.lineWidth = 3; c.stroke();
    for (const x of [90, 150]) { Art.rr(c, x - 18, 440, 36, 56, 6); c.fillStyle = '#9a6a3a'; c.fill(); c.strokeStyle = '#2a1608'; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(x + 20, 466, 12, -1.4, 1.4); c.stroke(); }
    Art.ell(c, 250, 492, 50, 10, 0, '#d8d0c0', '#6a6050', 2);
    for (const dx of [-26, 0, 24, -12, 12]) Art.circle(c, 250 + dx, 480 - (Math.abs(dx) < 15 ? 10 : 0), 12, '#a8844a', '#5a4020', 2);
    // postel s dekou
    Art.rr(c, 880, 470, 420, 140, 14); c.fillStyle = '#5a3418'; c.fill();
    Art.seed(3);
    for (let y = 480; y < 600; y += 30) for (let x = 890; x < W; x += 40) { c.fillStyle = ['#c94a4a', '#e0b040', '#4a8ac9', '#5aa05a', '#a05ab0', '#e08a4a'][Math.floor(Art.rnd() * 6)]; c.fillRect(x, y, 38, 28); }
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([5, 5]); c.lineWidth = 2;
    for (let y = 480; y <= 600; y += 30) { c.beginPath(); c.moveTo(890, y); c.lineTo(W, y); c.stroke(); }
    c.setLineDash([]);
    Art.rr(c, 1180, 420, 100, 60, 18); c.fillStyle = '#f1e6d0'; c.fill(); c.strokeStyle = '#a89a80'; c.lineWidth = 2; c.stroke();
    // trám se šunkami a cibulí
    c.fillStyle = '#3a2414'; c.fillRect(0, 0, W, 30);
    for (const [x, len] of [[170, 90], [250, 120], [370, 80]]) {
      c.strokeStyle = '#2a1608'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 30); c.lineTo(x, 30 + len); c.stroke();
      if (x === 370) { for (let k = 0; k < 4; k++) Art.circle(c, x + (k % 2 ? 8 : -8), 30 + len - k * 18, 11, '#e0c070', '#8a6a20', 2); }
      else { Art.ell(c, x, 30 + len + 34, 26, 40, 0, '#b0603a', '#5a2a14', 3); Art.ell(c, x - 6, 30 + len + 24, 8, 16, 0, 'rgba(255,220,200,.35)'); }
    }
    // podlaha a koberec
    const fg = c.createLinearGradient(0, 610, 0, H); fg.addColorStop(0, '#6b4a2e'); fg.addColorStop(1, '#3e2a18');
    c.fillStyle = fg; c.fillRect(0, 606, W, 114);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let x = 0; x < W; x += 90) { c.beginPath(); c.moveTo(x, 606); c.lineTo(x - 30, H); c.stroke(); }
    Art.ell(c, 690, 676, 300, 36, 0, '#8a3a2a'); Art.ell(c, 690, 676, 276, 28, 0, null, '#d9a64a', 3);
  },
  draw(c) {
    G.drawBg(c, 'norbert', c2 => this.bg(c2));
    // oheň v krbu
    Art.glow(c, 640, 560, 240, '255,140,50', 0.35 + Math.sin(this.t * 8) * 0.03);
    for (let i = 0; i < 6; i++) Art.flame(c, 562 + i * 31, 606, 1.7 + (i % 2) * 0.5, i * 1.3);
    Art.ell(c, 640, 606, 100, 10, 0, '#5a1a0a');
    // vejce
    if (this.egg.show) {
      const w = Math.sin(this.t * 30) * 0.12 * this.egg.wob + Math.sin(this.t * 2) * 0.02;
      if (this.phase === 'egg') Art.glow(c, this.EX, this.EY - 60, 110 + Math.sin(this.t * 5) * 10, '255,230,140', 0.35);
      Art.dragonEgg(c, this.EX, this.EY, 0.95, { crack: this.egg.crack, rot: w });
    }
    for (const s of this.shells) { c.save(); c.globalAlpha = s.a; Art.dragonEgg(c, s.x, s.y, 0.95, { part: s.part, rot: s.rot }); c.restore(); }
    for (let i = 0; i < 3; i++) Art.flame(c, 590 + i * 50, 612, 0.9, i * 2.1 + 5);
    // Norbert
    if (this.nb.show) {
      c.save(); c.globalAlpha = this.nb.a;
      const fl = this.nb.fly ? Math.sin(this.t * 16) : undefined;
      const m = Art.norbert(c, this.nb.x, this.nb.y, this.nb.s, { flip: this.nb.flip, mouth: this.nb.mouth, recoil: this.nb.recoil, sleep: this.nb.sleep, flap: fl });
      c.restore();
      if (m) this.mouth = m;
    }
    // hořící plamínky
    for (const f of this.fires) {
      if (f.s <= 0.01) continue;
      if (!f.out && this.phase === 'fires') Art.glow(c, f.x, f.y - 26, 80 * f.s, '255,150,60', 0.45);
      Art.flame(c, f.x - 16 * f.s, f.y, 1.4 * f.s, f.ph);
      Art.flame(c, f.x + 16 * f.s, f.y, 1.3 * f.s, f.ph + 1);
      Art.flame(c, f.x, f.y - 4, 2.0 * f.s, f.ph + 2);
    }
    for (const b of this.balls) { Art.glow(c, b.x, b.y, 30, '255,160,60', 0.8); Art.circle(c, b.x, b.y, 9, '#ffe08a'); }
    // děti a Hagrid
    const e = this.kidsE, jump = e === 'happy' ? i => Math.abs(Math.sin(this.t * 5 + i)) * 10 : () => 0;
    const arms = e === 'scared' ? { armL: -1.9, armR: -1.2 } : e === 'happy' ? { armL: -2.3, armR: -0.8 } : {};
    Art.kid(c, 'harry', 150, 708, 0.88, Object.assign({ expr: e, talk: G.talking('harry'), lookX: 1, jump: jump(0) }, arms));
    Art.kid(c, 'ron', 275, 708, 0.88, Object.assign({ expr: e, talk: G.talking('ron'), lookX: 1, jump: jump(1) }, arms));
    Art.kid(c, 'hermiona', 400, 708, 0.88, Object.assign({ expr: e === 'happy' ? 'happy' : e === 'scared' ? 'scared' : 'smile', talk: G.talking('hermiona'), lookX: 1, jump: jump(2) }, arms));
    Art.hagrid(c, 1060, 712, 0.8, { talk: G.talking('hagrid'), wave: G.talking('hagrid') || this.phase === 'hatch', expr: e === 'happy' ? 'happy' : undefined, flip: true });
    // počítadlo
    if (this.phase === 'egg' && !G.sub) {
      for (let i = 0; i < 8; i++) Art.circle(c, W / 2 + (i - 3.5) * 40, 60, 12, i < Math.round(this.egg.crack * 8) ? '#ffd84a' : 'rgba(255,255,255,.25)', '#fff', 2);
    }
    if (this.phase === 'fires' && !G.sub) {
      for (let i = 0; i < this.goal; i++) {
        const x = W / 2 + (i - (this.goal - 1) / 2) * 56, y = 62, got = i < this.out;
        Art.circle(c, x, y, 20, got ? 'rgba(143,208,255,.9)' : 'rgba(255,255,255,.15)', '#fff', 2);
        if (got) G.text(c, '✓', x, y + 1, { size: 26, color: '#1a3a6a', weight: 800 });
        else { c.globalAlpha = 0.6; Art.flame(c, x, y + 10, 0.7, i); c.globalAlpha = 1; }
      }
    }
  },
  down(p) {
    if (this.phase === 'egg' && dist(p.x, p.y, this.EX, this.EY - 55) < 110) {
      this.egg.crack = Math.min(1, this.egg.crack + 1 / 8); this.egg.wob = 1;
      Sound.crack(); Sound.tap(); G.sparkle(p.x, p.y, 6);
      for (let i = 0; i < 3; i++) G.part({ type: 'leaf', x: this.EX + rand(-30, 30), y: this.EY - 60, vx: rand(-160, 160), vy: rand(-260, -80), g: 900, life: 0.9, size: rand(4, 7), rot: rand(0, TAU), vr: rand(-8, 8), color: pick(['#4b5d50', '#6e7f5a']) });
      return;
    }
    if (this.phase === 'fires') {
      let best = null, bd = 80;
      for (const f of this.fires) { if (f.out) continue; const d = dist(p.x, p.y, f.x, f.y - 24); if (d < bd) { bd = d; best = f; } }
      if (best) this.douse(best);
    }
  }
};

// ============================================================
//  9) ZAKÁZANÝ LES – jednorožec, stín a kentaur Firenze
// ============================================================
Scenes.les = {
  level: LV('les'), subPos: 'top',
  HX: 170, HY: 690,
  pathY(x) { return 628 + Math.sin(x / 170) * 26; },
  enter() {
    this.t = 0; this.phase = 'intro'; this.darkA = 0.94;
    this.light = { x: 360, y: 560 };
    this.drops = [];
    for (let i = 0; i < 6; i++) { const x = 360 + i * 108 + rand(-25, 25); this.drops.push({ x, y: this.pathY(x) + rand(-34, 24), lit: 0, found: false, ph: rand(0, TAU) }); }
    this.found = 0; this.since = 0;
    this.uni = { x: 1020, y: 650, lie: 1, glow: 0.25, found: false, lit: 0, run: 0, flip: true, a: 1 };
    this.shadow = { on: false, x: 1460, hurt: 0, a: 1, shake: 0, hissT: 0 };
    this.fir = { on: false, x: -260, run: 0, rear: 0, flip: false };
    this.hag = { x: 430, on: true, walking: false };
    this.tip = { x: 260, y: 560 };
    this.dk = document.createElement('canvas'); this.dk.width = 640; this.dk.height = 360;
    this.script();
  },
  async script() {
    await G.wait(0.5);
    await G.say('Je noc. Harry a Hagrid jdou do Zakázaného lesa.');
    await G.say('Někdo tu zranil jednorožce. Musíme ho najít a pomoct mu!', 'hagrid');
    await G.say('Sleduj stříbrné kapky, Harry. Já půjdu tudy.', 'hagrid');
    this.hag.walking = true;
    G.tween(this.hag, { x: -300 }, 2.2, 'in').then(() => { this.hag.on = false; this.hag.walking = false; });
    Sound.shimmer();
    await G.say('Lumos! Hůlka svítí. Jezdi prstem po tmě a hledej stříbrné kapky.');
    this.phase = 'drops';
    await G.until(() => this.found >= this.drops.length);
    this.phase = 'uni';
    await G.say('Všechny kapky! Vedou dál doprava. Posviť tam!');
    await G.until(() => this.uni.found);
    this.phase = 'uniFound';
    Sound.shimmer(); Sound.chime();
    G.tween(this.uni, { glow: 1 }, 1.0, 'out');
    await G.say('Jednorožec! Leží v trávě a bolí ho nožka.');
    await G.say('Neboj se, jednorožče. Pomůžeme ti.', 'harry');
    Sound.dark();
    this.shadow.on = true;
    await G.tween(this.shadow, { x: 1210 }, 2.0, 'out');
    await G.say('Kdo je to?! Temný stín se plíží k jednorožci!');
    await G.say('Posviť přímo na stín! Světla se bojí!');
    this.phase = 'shadow';
    await G.until(() => this.shadow.hurt >= 2.4);
    this.phase = 'firenze';
    Sound.gallop();
    this.fir.on = true; this.fir.run = 1;
    G.tween(this, { darkA: 0.72 }, 1.5);
    await G.tween(this.fir, { x: 1080 }, 1.3, 'out');
    this.fir.run = 0; Sound.whoosh();
    await G.tween(this.fir, { rear: 1 }, 0.35, 'out');
    G.tween(this.shadow, { x: 1650, a: 0 }, 1.2, 'in');
    Sound.hiss();
    await G.say('Zmiz, stíne! Tenhle les patří jednorožcům!', 'firenze');
    await G.tween(this.fir, { rear: 0 }, 0.4, 'inOut');
    this.shadow.on = false;
    this.fir.flip = true;
    await G.say('Jsi v pořádku, Harry Pottere? V noci je les nebezpečný.', 'firenze');
    await G.say('Ano. Děkuju! Kdo jsi?', 'harry');
    await G.say('Jsem Firenze. Kentaur. Jednorožci jsou moji přátelé.', 'firenze');
    this.hag.on = true; this.hag.x = -300; this.hag.walking = true;
    await G.tween(this.hag, { x: 420 }, 1.6, 'out');
    this.hag.walking = false;
    await G.say('Harry! Firenze! Jste v pořádku? Já jednorožci ovážu nožku.', 'hagrid');
    Sound.magic();
    G.tween(this, { darkA: 0.35 }, 2.0);
    G.sparkle(this.uni.x, this.uni.y - 80, 30);
    await G.tween(this.uni, { lie: 0 }, 1.2, 'inOut');
    await G.say('Jednorožec už zase stojí! Děkuje ti, ' + PLAYER5 + '!');
    this.uni.flip = false; this.uni.run = 1;
    await G.tween(this.uni, { x: 1500 }, 1.6, 'in');
    G.win(LV('les'));
  },
  interactive() { return this.phase === 'drops' || this.phase === 'uni' || this.phase === 'shadow'; },
  update(dt) {
    this.t += dt;
    const P = G.ptr, L = this.light;
    if (this.interactive() && (P.down || (P.type === 'mouse' && P.seen))) { L.x = P.x; L.y = clamp(P.y, 120, 712); }
    if (this.phase === 'drops') {
      this.since += dt;
      for (const d of this.drops) {
        if (d.found) continue;
        if (dist(L.x, L.y, d.x, d.y) < 90) d.lit += dt; else d.lit = Math.max(0, d.lit - dt);
        if (d.lit > 0.22) {
          d.found = true; this.found++; this.since = 0;
          Sound.chime(); G.sparkle(d.x, d.y, 18, ['#ffffff', '#cfe0ff', '#a8c8ff']);
          G.textPart(d.x, d.y - 40, this.found + '', '#dfe8ff', 38);
        }
      }
    }
    if (this.phase === 'uni' && !this.uni.found) {
      this.since += dt;
      if (dist(L.x, L.y, this.uni.x, this.uni.y - 50) < 150) this.uni.lit += dt; else this.uni.lit = Math.max(0, this.uni.lit - dt);
      if (this.uni.lit > 0.35) this.uni.found = true;
    }
    const S = this.shadow;
    if (this.phase === 'shadow') {
      const lit = dist(L.x, L.y, S.x, 540) < 170;
      if (lit) {
        S.hurt += dt; S.x = Math.min(1420, S.x + 60 * dt); S.shake = 1;
        S.hissT -= dt; if (S.hissT <= 0) { S.hissT = 0.6; Sound.hiss(); }
        if (Math.random() < 0.4) G.part({ type: 'puff', x: S.x + rand(-50, 50), y: rand(380, 640), vx: rand(20, 80), vy: rand(-40, 0), drag: 1, life: 0.8, size: 14, grow: 20, color: '60,40,80' });
      } else { S.x = Math.max(1170, S.x - 35 * dt); S.shake = Math.max(0, S.shake - dt * 3); }
    }
    // Harry míří hůlkou na světlo
    this.armR = clamp(Math.atan2(L.y - (this.HY - 90), L.x - (this.HX + 28)), -1.45, 0.9);
  },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1030'); g.addColorStop(0.55, '#16243c'); g.addColorStop(1, '#0e1a14');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    BG.stars(c, 90, 0, 220, 61, 1.6);
    BG.moon(c, 1110, 86, 32);
    Art.seed(12);
    for (let i = 0; i < 22; i++) BG.pine(c, Art.rnd() * W, 470 + Art.rnd() * 30, 180 + Art.rnd() * 140, '#14283a');
    for (let i = 0; i < 16; i++) BG.pine(c, Art.rnd() * W, 520 + Art.rnd() * 20, 220 + Art.rnd() * 120, '#173326');
    // kmeny
    const trunk = (x, w, col) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, -10); c.lineTo(x + w / 2, -10); c.lineTo(x + w / 2 + 6, 600); c.quadraticCurveTo(x + w, 640, x + w * 1.1, 650); c.lineTo(x - w * 1.1, 650); c.quadraticCurveTo(x - w, 640, x - w / 2 - 6, 600); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
      for (let k = 0; k < 7; k++) { const yy = 40 + Art.rnd() * 520; c.beginPath(); c.moveTo(x - w / 3 + Art.rnd() * w * 0.6, yy); c.lineTo(x - w / 3 + Art.rnd() * w * 0.6, yy + 60 + Art.rnd() * 60); c.stroke(); }
    };
    for (const [x, w] of [[90, 70], [330, 56], [560, 80], [810, 60], [1050, 74], [1230, 66]]) trunk(x, w, '#2e2418');
    // zem a cesta
    const gg = c.createLinearGradient(0, 560, 0, H); gg.addColorStop(0, '#24442a'); gg.addColorStop(1, '#14261a');
    c.fillStyle = gg; c.fillRect(0, 570, W, 150);
    c.fillStyle = '#4e3e28'; c.beginPath();
    for (let x = 0; x <= W; x += 20) c.lineTo(x, this.pathY(x) - 34);
    for (let x = W; x >= 0; x -= 20) c.lineTo(x, this.pathY(x) + 40);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) Art.circle(c, Art.rnd() * W, 600 + Art.rnd() * 80, 3 + Art.rnd() * 4, 'rgba(160,140,110,.25)');
    // kapradí a houby
    for (let i = 0; i < 18; i++) {
      const x = Art.rnd() * W, y = 590 + Art.rnd() * 120;
      c.strokeStyle = '#2f6a2e'; c.lineWidth = 4; c.lineCap = 'round';
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * 14, y - 30, x + k * 26, y - 22 - Math.abs(k) * 4); c.stroke(); }
    }
    for (let i = 0; i < 7; i++) {
      const x = 60 + Art.rnd() * 1160, y = 600 + Art.rnd() * 100;
      c.fillStyle = '#e8e0c8'; c.fillRect(x - 4, y - 16, 8, 16);
      c.beginPath(); c.arc(x, y - 16, 14, Math.PI, 0); c.closePath(); c.fillStyle = '#c0302a'; c.fill();
      Art.circle(c, x - 5, y - 22, 2.4, '#fff'); Art.circle(c, x + 5, y - 20, 2, '#fff');
    }
  },
  dropDraw(c, d) {
    const bob = Math.sin(this.t * 2 + d.ph) * 3;
    Art.glow(c, d.x, d.y + bob, d.found ? 46 : 30, '200,220,255', d.found ? 0.9 : 0.6);
    c.save(); c.translate(d.x, d.y + bob);
    c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(11, 0, 9, 6); c.arc(0, 6, 9, 0, Math.PI); c.quadraticCurveTo(-11, 0, 0, -16); c.closePath();
    c.fillStyle = '#e8f0ff'; c.fill(); c.strokeStyle = '#8fa8d8'; c.lineWidth = 2; c.stroke();
    Art.circle(c, -3, 4, 2.4, '#fff');
    c.restore();
  },
  darkness(c) {
    const d = this.dk, x = d.getContext('2d');
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, 640, 360);
    x.fillStyle = `rgba(3,5,16,${this.darkA})`; x.fillRect(0, 0, 640, 360);
    x.globalCompositeOperation = 'destination-out';
    const hole = (hx, hy, r, a = 1) => {
      if (r <= 0) return;
      const g = x.createRadialGradient(hx / 2, hy / 2, 0, hx / 2, hy / 2, r / 2);
      g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.8})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.arc(hx / 2, hy / 2, r / 2, 0, TAU); x.fill();
    };
    hole(this.light.x, this.light.y, 300);
    hole(this.tip.x, this.tip.y, 150, 0.9);
    hole(this.HX, this.HY - 110, 220, 0.6);
    for (const dr of this.drops) if (dr.found) hole(dr.x, dr.y, 110, 0.8);
    if (this.uni.found) hole(this.uni.x, this.uni.y - 70, 420 * this.uni.glow, 0.9 * this.uni.a);
    if (this.hag.on) hole(this.hag.x + 90, 600, 320, 0.9);
    if (this.fir.on) hole(this.fir.x, 480, 380, 0.7);
    c.drawImage(d, 0, 0, W, H);
  },
  draw(c) {
    G.drawBg(c, 'les', c2 => this.bg(c2));
    for (const d of this.drops) this.dropDraw(c, d);
    const U = this.uni;
    if (U.x < 1450) Art.unicorn(c, U.x, U.y, 0.8, { lie: U.lie, glow: U.glow, flip: U.flip, run: U.run, sleep: U.lie > 0.5 && !U.found });
    if (this.hag.on) {
      const hb = this.hag.walking ? Math.abs(Math.sin(this.t * 8)) * 6 : 0;
      Art.hagrid(c, this.hag.x, 712 - hb, 0.8, { talk: G.talking('hagrid') });
      const lx = this.hag.x + 99, ly = 712 - 110 - hb + 22;
      c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, ly - 30); c.lineTo(lx, ly - 16); c.stroke();
      Art.rr(c, lx - 14, ly - 16, 28, 36, 5); c.fillStyle = 'rgba(255,220,140,.9)'; c.fill(); c.strokeStyle = '#2a2a2a'; c.stroke();
      Art.flame(c, lx, ly + 10, 0.5, 1);
    }
    const r = Art.kid(c, 'harry', this.HX, this.HY, 1.0, { wand: true, armR: this.armR == null ? -0.4 : this.armR, glow: 1.2, expr: this.phase === 'shadow' ? 'scared' : this.uni.lie < 0.5 ? 'happy' : 'smile', talk: G.talking('harry'), lookX: 1 });
    if (r && r.tip) this.tip = r.tip;
    const S = this.shadow;
    if (S.on) Art.hooded(c, S.x + (S.shake ? rand(-4, 4) : 0), 660, 1.0, { a: S.a, flip: true });
    if (this.fir.on) Art.centaur(c, this.fir.x, 690, 0.85, { run: this.fir.run, rear: this.fir.rear, flip: this.fir.flip, talk: G.talking('firenze'), point: this.fir.rear > 0.5 });
    this.darkness(c);
    // světlo z hůlky
    const L = this.light;
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(255,240,190,.07)';
    const a = Math.atan2(L.y - this.tip.y, L.x - this.tip.x) + Math.PI / 2;
    c.beginPath(); c.moveTo(this.tip.x, this.tip.y); c.lineTo(L.x + Math.cos(a) * 110, L.y + Math.sin(a) * 110); c.lineTo(L.x - Math.cos(a) * 110, L.y - Math.sin(a) * 110); c.closePath(); c.fill();
    Art.glow(c, L.x, L.y, 140, '255,240,200', 0.18);
    c.restore();
    if (this.interactive()) Art.star(c, L.x, L.y, 12 + Math.sin(this.t * 10) * 2, 'rgba(255,251,224,.85)', null, this.t);
    // oči stínu svítí i ve tmě
    if (S.on && S.a > 0.05) for (const sx of [-1, 1]) { c.globalAlpha = S.a; Art.glow(c, S.x - 6 + sx * 9, 468, 16, '255,40,40', 0.9); c.globalAlpha = 1; }
    // nápovědy
    if (this.phase === 'drops' && this.since > 6) {
      const next = this.drops.find(d => !d.found);
      if (next) { const k = (Math.sin(this.t * 4) + 1) / 2; c.globalAlpha = 0.25 + k * 0.5; Art.star(c, next.x, next.y - 6, 9 + k * 5, '#dfe8ff', null, this.t); c.globalAlpha = 1; }
    }
    if (this.phase === 'uni' && this.since > 4) { const k = (Math.sin(this.t * 3) + 1) / 2; c.globalAlpha = 0.2 + k * 0.4; Art.star(c, U.x, U.y - 80, 12 + k * 6, '#dfe8ff', null, this.t); c.globalAlpha = 1; }
    // počítadlo
    if (this.phase === 'drops' && !G.sub) {
      for (let i = 0; i < this.drops.length; i++) {
        const x = W / 2 + (i - (this.drops.length - 1) / 2) * 52;
        c.globalAlpha = i < this.found ? 1 : 0.3;
        this.dropDraw(c, { x, y: 62, found: i < this.found, ph: i });
        c.globalAlpha = 1;
      }
    }
    if (this.phase === 'shadow' && !G.sub) {
      const k = clamp(S.hurt / 2.4, 0, 1);
      Art.rr(c, W / 2 - 200, 44, 400, 26, 13); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
      Art.rr(c, W / 2 - 196, 48, 392 * k, 18, 9); c.fillStyle = '#fff3b0'; c.fill();
      Art.star(c, W / 2 + 214, 57, 18, k >= 1 ? '#ffd84a' : 'rgba(255,255,255,.4)', '#8a5a10');
    }
  },
  down(p) {
    if (this.interactive()) { this.light.x = p.x; this.light.y = clamp(p.y, 120, 712); }
  },
  move(p) {
    if (this.interactive() && G.ptr.down) { this.light.x = p.x; this.light.y = clamp(p.y, 120, 712); }
  }
};
