'use strict';
// ============================================================
//  SCÉNY 2: létací kouzlo, famfrpál, troll
// ============================================================

// ---------- obtahování kouzelné cestičky ----------
function resample(pts, step) {
  const out = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    let [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i];
    let seg = dist(x0, y0, x1, y1);
    while (acc + seg >= step) {
      const k = (step - acc) / seg;
      x0 = lerp(x0, x1, k); y0 = lerp(y0, y1, k);
      out.push([x0, y0]); seg = dist(x0, y0, x1, y1); acc = 0;
    }
    acc += seg;
  }
  const last = pts[pts.length - 1];
  if (dist(out[out.length - 1][0], out[out.length - 1][1], last[0], last[1]) > step * 0.4) out.push(last);
  return out;
}
const PATHS = {
  arch(x0, y0, cx, cy, x1, y1) { const p = []; for (let i = 0; i <= 60; i++) { const t = i / 60; p.push([(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1]); } return p; },
  wave(x0, x1, yc, amp) { const p = []; for (let i = 0; i <= 80; i++) { const t = i / 80; p.push([lerp(x0, x1, t), yc - Math.sin(t * TAU) * amp]); } return p; },
  poly(...pts) { const p = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 20; k++) { const t = k / 20; p.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]); } p.push(pts[pts.length - 1]); return p; },
};
class Trace {
  constructor(pts) { this.pts = resample(pts, 42); this.idx = 0; this.done = false; this.t = 0; this.started = false; this.lastTrail = 0; }
  update(dt) {
    this.t += dt;
    if (this.done) return;
    const P = G.ptr;
    const active = P.down || (P.type === 'mouse' && P.seen);
    if (!active) return;
    if (P.down && G.t - this.lastTrail > 0.03) {
      this.lastTrail = G.t;
      G.part({ type: 'star', x: P.x, y: P.y, vx: rand(-30, 30), vy: rand(-30, 30), life: 0.5, size: rand(4, 8), color: pick(['#fff6b0', '#ffd84a', '#ffffff']), vr: 3 });
    }
    for (let k = this.idx; k < Math.min(this.pts.length, this.idx + 3); k++) {
      const [x, y] = this.pts[k];
      if (dist(P.x, P.y, x, y) < (k === 0 ? 62 : 56)) {
        for (let j = this.idx; j <= k; j++) G.sparkle(this.pts[j][0], this.pts[j][1], 3, undefined, 90);
        this.idx = k + 1; this.started = true;
        Sound.bell(600 + this.idx / this.pts.length * 1200, 0, 0.07);
        if (this.idx >= this.pts.length) this.done = true;
        break;
      }
    }
  }
  draw(c) {
    if (this.done) return;
    const P = this.pts;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // měkká záře
    c.strokeStyle = 'rgba(255,240,180,.18)'; c.lineWidth = 46;
    c.beginPath(); P.forEach(([x, y]) => c.lineTo(x, y)); c.stroke();
    // hotová část
    if (this.idx > 1) {
      c.strokeStyle = '#ffd84a'; c.lineWidth = 14; c.shadowColor = '#ffd84a'; c.shadowBlur = 18;
      c.beginPath(); for (let i = 0; i < this.idx; i++) c.lineTo(P[i][0], P[i][1]); c.stroke();
      c.shadowBlur = 0;
    }
    // zbývající tečky
    for (let i = Math.max(0, this.idx); i < P.length; i++) {
      const pulse = i === this.idx ? 1 + Math.sin(this.t * 8) * 0.3 : 1;
      Art.circle(c, P[i][0], P[i][1], 8 * pulse, i === this.idx ? '#ffffff' : 'rgba(255,255,255,.75)', 'rgba(120,80,20,.6)', 2);
    }
    // start a cíl
    const [sx, sy] = P[0], [ex, ey] = P[P.length - 1];
    if (this.idx === 0) { Art.glow(c, sx, sy, 60 + Math.sin(this.t * 6) * 8, '255,230,120', 0.8); Art.star(c, sx, sy, 26 + Math.sin(this.t * 6) * 4, '#ffd84a', '#8a5a10'); }
    Art.star(c, ex, ey, 20, 'rgba(255,255,255,.85)', '#8a5a10');
    // nápověda – putující světýlko
    if (!this.started) {
      const k = (this.t % 2.6) / 2.2;
      if (k <= 1) {
        const i = Math.min(P.length - 1, Math.floor(k * (P.length - 1)));
        Art.glow(c, P[i][0], P[i][1], 34, '255,255,255', 0.9);
        drawHand(c, P[i][0] + 10, P[i][1] + 14);
      }
    }
    c.restore();
  }
}
function drawHand(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(-0.4);
  c.fillStyle = '#fff'; c.strokeStyle = '#333'; c.lineWidth = 3;
  Art.rr(c, -4, 0, 16, 40, 8); c.fill(); c.stroke();
  Art.rr(c, -14, 26, 44, 40, 14); c.fill(); c.stroke();
  c.restore();
}

// ============================================================
//  4) WINGARDIUM LEVIOSA
// ============================================================
Scenes.leviosa = {
  level: LV('leviosa'), subPos: 'bottom',
  enter() {
    this.t = 0; this.trace = null; this.objs = []; this.ronWave = 0;
    this.herm = { expr: 'smile', wand: 0 }; this.ron = { expr: 'smile' };
    this.addObj('feather');
    this.script();
  },
  addObj(kind) {
    const o = { kind, x: 640, y: 508, rot: kind === 'feather' ? -0.1 : 0, float: 0, s: 1, ph: rand(0, TAU) };
    this.objs.push(o); return o;
  },
  async script() {
    await G.wait(0.5);
    await G.say('Dnes se učíme létací kouzlo!');
    this.ronWave = 1;
    await G.say('Wingardium Leviosáá!', 'ron');
    this.ronWave = 0;
    this.objs[0].twitch = 1; G.tween(this.objs[0], { twitch: 0 }, 0.6);
    Sound.boing();
    this.herm.expr = 'angry';
    await G.say('Přestaň! Je to Levi-ó-sa, ne Levio-sá!', 'hermiona', { speak: 'Přestaň! Je to Leviósa, ne Leviosá!' });
    this.herm.expr = 'smile';
    await G.say('Ukaž mu to, ' + PLAYER5 + '! Obtáhni hůlkou svítící cestičku.', 'hermiona');
    const rounds = [
      { path: PATHS.arch(400, 400, 640, 40, 880, 400), to: [240, 190], say: null },
      { path: PATHS.wave(380, 900, 290, 110), to: [1040, 190], say: 'Teď kniha! Obtáhni vlnku.', kind: 'book' },
      { path: PATHS.poly([560, 120], [720, 250], [570, 290], [740, 440]), to: [640, 175], say: 'A teď dýně! Cestička jako blesk.', kind: 'pumpkin' },
    ];
    const react = [['hermiona', 'Výborně! Přesně tak!'], ['ron', 'Páni! Kniha letí!'], ['hermiona', 'Jsi skvělý kouzelník!']];
    for (let r = 0; r < rounds.length; r++) {
      const R = rounds[r];
      let obj = this.objs[r];
      if (!obj) { obj = this.addObj(R.kind); obj.s = 0; G.tween(obj, { s: 1 }, 0.5, 'back'); G.sparkle(640, 500, 16); Sound.pop(); }
      if (R.say) await G.say(R.say);
      this.trace = new Trace(R.path);
      await G.until(() => this.trace.done);
      const pts = this.trace.pts;
      this.trace = null;
      Sound.magic();
      pts.forEach(([x, y], i) => G.wait(i * 0.015).then(() => G.sparkle(x, y, 2, undefined, 80)));
      this.herm.wand = 1;
      obj.glow = 1;
      G.tween(obj, { y: 300, rot: 0 }, 1.0, 'out').then(() => G.tween(obj, { x: R.to[0], y: R.to[1] }, 1.2, 'inOut'));
      obj.float = 1;
      await G.say('Wingardium Leviosa!', 'narrator');
      this.herm.wand = 0;
      const [who, txt] = react[r];
      if (who === 'ron') this.ron.expr = 'happy'; else this.herm.expr = 'happy';
      await G.say(txt, who);
      this.ron.expr = 'smile'; this.herm.expr = 'smile';
    }
    for (const o of this.objs) o.dance = 1;
    G.win(LV('leviosa'));
  },
  update(dt) {
    this.t += dt;
    if (this.trace) this.trace.update(dt);
  },
  bg(c) {
    BG.stoneWall(c, 0, 0, W, 560, '#8a7360', '#6e5a48', 100, 50);
    for (const x of [90, 960]) BG.archWindow(c, x, 60, 230, 360, '#bfe4ff', '#f2fbff', '#4a3a2a');
    // světelné paprsky
    c.fillStyle = 'rgba(255,250,220,.12)';
    for (const x of [90, 960]) { c.beginPath(); c.moveTo(x, 100); c.lineTo(x + 230, 100); c.lineTo(x + 420, 560); c.lineTo(x + 80, 560); c.closePath(); c.fill(); }
    // police s knihami
    c.fillStyle = '#5a3418'; c.fillRect(420, 70, 440, 330); c.fillStyle = '#3a2010'; c.fillRect(432, 82, 416, 306);
    Art.seed(8);
    const bc = ['#7a1a1a', '#1a4a7a', '#2a6a2a', '#6a4a1a', '#4a2a6a', '#8a6a1a'];
    for (let r = 0; r < 4; r++) {
      c.fillStyle = '#5a3418'; c.fillRect(432, 82 + r * 77 + 70, 416, 7);
      let x = 438;
      while (x < 830) { const w = 12 + Art.rnd() * 16, h = 46 + Art.rnd() * 20; c.fillStyle = bc[Math.floor(Art.rnd() * bc.length)]; c.fillRect(x, 82 + r * 77 + 70 - h, w, h); c.fillStyle = 'rgba(255,215,0,.5)'; c.fillRect(x + 2, 82 + r * 77 + 70 - h + 8, w - 4, 3); x += w + 2; }
    }
    // podlaha
    c.fillStyle = '#5a4030'; c.fillRect(0, 560, W, 160);
  },
  drawObj(c, o) {
    const bob = o.float ? Math.sin(this.t * 2 + o.ph) * 10 : 0;
    const tw = o.twitch ? Math.sin(this.t * 40) * o.twitch * 0.2 : 0;
    const dance = o.dance ? Math.sin(this.t * 3 + o.ph) * 0.3 : 0;
    if (o.glow) Art.glow(c, o.x, o.y + bob, 80, '255,240,170', 0.5);
    const rot = o.rot + tw + dance + (o.float ? Math.sin(this.t * 1.5 + o.ph) * 0.15 : 0);
    if (o.kind === 'feather') Art.feather(c, o.x, o.y + bob, 1.0 * o.s, rot);
    else if (o.kind === 'book') Art.book(c, o.x, o.y + bob - 10, 1.0 * o.s, rot);
    else Art.pumpkin(c, o.x, o.y + bob - 24, 0.9 * o.s, rot);
  },
  draw(c) {
    G.drawBg(c, 'leviosa', c2 => this.bg(c2));
    const wave = this.ronWave ? Math.sin(this.t * 14) * 0.9 : 0;
    Art.kid(c, 'hermiona', 200, 590, 1.15, { wand: true, armR: -0.6 - this.herm.wand * 0.4, glow: this.herm.wand ? 1 : 0.3, expr: this.herm.expr, talk: G.talking('hermiona') });
    Art.kid(c, 'ron', 1080, 590, 1.15, { wand: true, armR: -0.9 + wave, flip: true, expr: this.ron.expr, talk: G.talking('ron'), glow: this.ronWave ? 0.2 : 0 });
    // lavice
    Art.rr(c, 60, 520, 1160, 34, 8); c.fillStyle = '#8a5530'; c.fill(); c.strokeStyle = '#4a2a12'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#6a3e20'; c.fillRect(80, 554, 1120, 170);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let x = 200; x < 1200; x += 240) { c.beginPath(); c.moveTo(x, 560); c.lineTo(x, H); c.stroke(); }
    Art.book(c, 360, 500, 0.6, 0.05); Art.book(c, 920, 500, 0.6, -0.08);
    for (const o of this.objs) this.drawObj(c, o);
    if (this.trace) this.trace.draw(c);
  },
};

// ============================================================
//  5) FAMFRPÁL
// ============================================================
Scenes.famfrpal = {
  level: LV('famfrpal'), subPos: 'top',
  enter() {
    this.t = 0; this.phase = 'intro'; this.caught = 0; this.goal = 3;
    this.harry = { x: 300, y: 380, vx: 0, vy: 0, flip: false, stun: 0, tilt: 0 };
    this.snitch = { x: 900, y: 260, vx: 0, vy: 0, tx: 900, ty: 260, re: 0, hidden: 0, since: 0 };
    this.bludgers = [];
    this.clouds = [[200, 120, 0.9], [620, 80, 0.7], [1000, 150, 1.0], [420, 220, 0.5]].map(([x, y, s]) => ({ x, y, s }));
    this.script();
  },
  async script() {
    await G.wait(0.5);
    await G.say('Famfrpál! Harry je chytač. Musí chytit zlatonku!');
    this.phase = 'play';
    await G.say('Harry letí tam, kam ukážeš prstem. Chyť zlatonku!');
    await G.until(() => this.caught >= 1);
    G.say('Mám ji! Ještě dvakrát!', 'harry');
    await G.wait(1.5);
    this.addBludger();
    await G.say('Pozor na potlouky! Ty černé koule se vyhýbej.');
    await G.until(() => this.caught >= 2);
    G.say('Super! Ještě jednou!', 'harry');
    this.addBludger();
    await G.until(() => this.caught >= 3);
    this.phase = 'end';
    this.bludgers.forEach(b => { b.vx *= 0.2; b.vy *= 0.2; });
    Sound.cheer();
    G.confetti(60);
    await G.say('Harry chytil zlatonku! Nebelvír vyhrává!');
    G.win(LV('famfrpal'));
  },
  addBludger() {
    const fromLeft = this.harry.x > W / 2;
    const b = { x: fromLeft ? -30 : W + 30, y: rand(200, 500), vx: (fromLeft ? 1 : -1) * 170, vy: rand(-90, 90), rot: 0 };
    this.bludgers.push(b); Sound.whoosh();
  },
  update(dt) {
    this.t += dt;
    for (const cl of this.clouds) { cl.x += dt * 14 * cl.s; if (cl.x > W + 150) cl.x = -150; }
    const Hh = this.harry, S = this.snitch, P = G.ptr;
    // řízení
    let tx = null, ty = null;
    if (this.phase !== 'intro' && (P.down || (P.type === 'mouse' && P.seen))) { tx = P.x; ty = P.y; }
    let kx = 0, ky = 0;
    if (G.keys.ArrowLeft) kx -= 1; if (G.keys.ArrowRight) kx += 1; if (G.keys.ArrowUp) ky -= 1; if (G.keys.ArrowDown) ky += 1;
    if (kx || ky) { tx = Hh.x + kx * 200; ty = Hh.y + ky * 200; }
    if (Hh.stun > 0) {
      Hh.stun -= dt; Hh.vx *= 1 - dt * 2; Hh.vy *= 1 - dt * 2;
    } else if (tx != null) {
      let dvx = (tx - Hh.x) * 3.2, dvy = (ty - Hh.y) * 3.2;
      const m = Math.hypot(dvx, dvy); if (m > 520) { dvx *= 520 / m; dvy *= 520 / m; }
      Hh.vx = lerp(Hh.vx, dvx, Math.min(1, dt * 6)); Hh.vy = lerp(Hh.vy, dvy, Math.min(1, dt * 6));
    } else { Hh.vx *= 1 - dt * 3; Hh.vy *= 1 - dt * 3; }
    Hh.x = clamp(Hh.x + Hh.vx * dt, 90, W - 90); Hh.y = clamp(Hh.y + Hh.vy * dt, 140, 600);
    if (Hh.vx > 40) Hh.flip = false; else if (Hh.vx < -40) Hh.flip = true;
    Hh.tilt = lerp(Hh.tilt, clamp(Hh.vx / 900, -0.3, 0.3) + (Hh.stun > 0 ? Math.sin(this.t * 20) * 0.4 : 0), dt * 8);
    // zlatonka
    if (S.hidden > 0) {
      S.hidden -= dt;
      if (S.hidden <= 0) {
        S.x = Hh.x < W / 2 ? rand(850, 1150) : rand(130, 430); S.y = rand(160, 520); S.since = 0;
        G.sparkle(S.x, S.y, 16); Sound.shimmer();
      }
    } else if (this.phase !== 'intro') {
      S.since += dt;
      S.re -= dt;
      if (S.re <= 0 || dist(S.x, S.y, S.tx, S.ty) < 30) { S.tx = rand(140, W - 140); S.ty = rand(150, 560); S.re = rand(0.8, 1.6); }
      const tired = clamp(S.since / 12, 0, 1);
      let sp = lerp(250, 80, tired);
      const dh = dist(S.x, S.y, Hh.x, Hh.y);
      if (dh < 190 && S.since < 5) {
        S.tx = clamp(S.x + (S.x - Hh.x) * 2, 140, W - 140); S.ty = clamp(S.y + (S.y - Hh.y) * 2, 150, 560); sp *= 1.15;
      }
      const dx = S.tx - S.x, dy = S.ty - S.y, m = Math.hypot(dx, dy) || 1;
      S.vx = lerp(S.vx, dx / m * sp, Math.min(1, dt * 3.5)); S.vy = lerp(S.vy, dy / m * sp, Math.min(1, dt * 3.5));
      S.x += S.vx * dt + Math.sin(this.t * 7) * 0.6; S.y += S.vy * dt + Math.cos(this.t * 9) * 0.6;
      if (this.phase === 'play' && dh < 78) {
        this.caught++; S.hidden = 1.3;
        Sound.chime(); Sound.cheer(); G.sparkle(S.x, S.y, 30);
        G.textPart(S.x, S.y - 40, this.caught + '', '#ffe08a', 46);
      }
    }
    // potlouky
    for (const b of this.bludgers) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 4;
      if (b.x < 40 && b.vx < 0) b.vx = Math.abs(b.vx); if (b.x > W - 40 && b.vx > 0) b.vx = -Math.abs(b.vx);
      if (b.y < 140 && b.vy < 0) b.vy = Math.abs(b.vy); if (b.y > 590 && b.vy > 0) b.vy = -Math.abs(b.vy);
      if (Hh.stun <= 0 && this.phase === 'play' && dist(b.x, b.y, Hh.x, Hh.y) < 64) {
        const dx = Hh.x - b.x, dy = Hh.y - b.y, m = Math.hypot(dx, dy) || 1;
        Hh.vx = dx / m * 380; Hh.vy = dy / m * 380; Hh.stun = 1.1;
        b.vx = -dx / m * 170; b.vy = -dy / m * 170;
        Sound.bonk(); G.shake = 6;
      }
    }
  },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a9ee6'); g.addColorStop(0.7, '#bfe4ff'); g.addColorStop(1, '#e8f6ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    BG.hills(c, 560, 80, '#9ab8cf', 12, 200);
    BG.hills(c, 600, 50, '#7aa08a', 14, 160);
    Art.castle(c, 1080, 600, 0.38, { body: '#8a94a8', roof: '#6a7488', win: '#e8eef6', glow: false });
    // tribuny
    const stand = (x, w, a, b) => {
      c.fillStyle = '#7a5a3a'; c.fillRect(x, 520, w, 200);
      for (let i = 0; i < w; i += 30) { c.fillStyle = i / 30 % 2 ? a : b; c.fillRect(x + i, 600, 30, 120); }
      c.fillStyle = '#5a3a20'; c.fillRect(x - 6, 512, w + 12, 14);
      c.fillStyle = a; c.beginPath(); c.moveTo(x - 10, 512); c.lineTo(x + w / 2, 440); c.lineTo(x + w + 10, 512); c.closePath(); c.fill();
      Art.seed(x);
      for (let i = 0; i < w / 16; i++) { Art.circle(c, x + 8 + i * 16, 560 + (i % 2) * 14, 8, pick2(['#f6d3b8', '#e0b08a', '#8a5a3a'])); c.fillStyle = pick2([a, b, '#333']); c.fillRect(x + i * 16, 568 + (i % 2) * 14, 16, 20); }
      function pick2(arr) { return arr[Math.floor(Art.rnd() * arr.length)]; }
    };
    stand(-20, 300, '#a4161a', '#f4c430'); stand(330, 220, '#1a6a3a', '#c8ccd2'); stand(600, 240, '#1a3a8a', '#c98b4a'); stand(890, 410, '#a4161a', '#f4c430');
    // obruče
    c.lineCap = 'round';
    for (const [x, h] of [[70, 300], [130, 380], [190, 300], [1090, 300], [1150, 380], [1210, 300]]) {
      c.strokeStyle = '#b8862a'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, 720); c.lineTo(x, 720 - h); c.stroke();
      c.strokeStyle = '#f4c430'; c.lineWidth = 7; c.beginPath(); c.arc(x, 720 - h - 26, 26, 0, TAU); c.stroke();
    }
  },
  draw(c) {
    G.drawBg(c, 'famfrpal', c2 => this.bg(c2));
    for (const cl of this.clouds) Art.cloud(c, cl.x, cl.y, cl.s, 0.9);
    // vlajky na tribunách
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 160, y = 540 + Math.sin(this.t * 6 + i) * 8;
      c.strokeStyle = '#5a3a20'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 30); c.lineTo(x, y - 20); c.stroke();
      c.fillStyle = i % 2 ? '#a4161a' : '#f4c430'; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 30 + Math.sin(this.t * 8 + i) * 4, y - 12); c.lineTo(x, y - 2); c.closePath(); c.fill();
    }
    const S = this.snitch;
    if (S.hidden <= 0) S && Art.snitch(c, S.x, S.y, 1.25, this.t * 40);
    for (const b of this.bludgers) Art.bludger(c, b.x, b.y, 1.0, b.rot);
    const Hh = this.harry;
    Art.kid(c, 'harry', Hh.x, Hh.y + 82, 0.78, {
      pose: 'broom', robe: '#a01c1c', robeL: '#c83a3a', tie: false, flip: Hh.flip, rot: Hh.tilt,
      expr: Hh.stun > 0 ? 'dizzy' : (S.hidden > 0 ? 'happy' : 'smile'), talk: G.talking('harry'),
      lookX: clamp((S.x - Hh.x) / 300, -1, 1) * (Hh.flip ? -1 : 1), lookY: clamp((S.y - Hh.y) / 300, -1, 1)
    });
    if (Hh.stun > 0) for (let i = 0; i < 4; i++) { const a = this.t * 6 + i * TAU / 4; Art.star(c, Hh.x + Math.cos(a) * 50, Hh.y - 70 + Math.sin(a) * 14, 10, '#ffd84a', '#8a5a10'); }
    // počítadlo
    if (!G.sub) for (let i = 0; i < this.goal; i++) {
      const x = W / 2 + (i - 1) * 90, y = 56;
      c.globalAlpha = i < this.caught ? 1 : 0.3;
      Art.snitch(c, x, y, 0.9, this.t * 30);
      c.globalAlpha = 1;
    }
  },
};

// ============================================================
//  6) TROLL
// ============================================================
Scenes.troll = {
  level: LV('troll'), subPos: 'top',
  enter() {
    this.t = 0; this.phase = 'intro'; this.trace = null;
    this.troll = { x: 640, dir: 1, step: 0, walking: false, fall: 0, eyes: 'dumb', club: true, lookY: 0, wob: 0 };
    this.club = { x: 0, y: 0, rot: Math.PI, state: 'hand', vy: 0, vx: 0, vr: 0, hx: 640, hy: 110 };
    this.herm = { expr: 'scared' }; this.ronSpell = 0; this.hit = false; this.zT = 0;
    this.script();
  },
  headPos() { const s = 0.95; return { x: this.troll.x, y: 690 - 330 * s }; },
  clubEnd() { const C = this.club; return { x: C.x + Math.sin(C.rot) * 115, y: C.y - Math.cos(C.rot) * 115 }; },
  async script() {
    await G.wait(0.5);
    this.troll.walking = true;
    await G.say('Pozor! Ve škole je troll!');
    await G.say('Pomoc! Pomoc!', 'hermiona');
    await G.say('Rone! Použij létací kouzlo!', 'harry');
    await G.say('Pomůžeš mi, ' + PLAYER5 + '? Obtáhni cestičku a kyj vyletí!', 'ron');
    this.troll.walking = false;
    this.trace = new Trace(PATHS.arch(360, 330, 640, -20, 920, 330));
    await G.until(() => this.trace.done);
    this.trace = null;
    this.ronSpell = 1; Sound.magic();
    // kyj vyletí z ruky
    const h = this.trollHand || { x: 780, y: 560 };
    this.troll.club = false;
    Object.assign(this.club, { x: h.x, y: h.y + 6, rot: -0.25, state: 'anim' });
    G.sparkle(h.x, h.y - 60, 24);
    G.tween(this.club, { x: 640, y: 120, rot: Math.PI }, 1.2, 'inOut').then(() => { this.club.state = 'float'; this.club.hx = 640; this.club.hy = 120; });
    await G.say('Wingardium Leviosa!', 'ron');
    this.ronSpell = 0;
    this.troll.lookY = -1;
    await G.wait(0.4);
    this.troll.walking = true;
    this.phase = 'drop';
    await G.say('Teď chyť kyj, táhni ho nad trolla a pusť!');
    await G.until(() => this.hit);
    this.phase = 'done';
    this.troll.walking = false; this.troll.eyes = 'dizzy';
    await G.wait(1.6);
    Sound.whoosh();
    await G.tween(this.troll, { fall: -1.45 }, 0.9, 'in');
    Sound.thud(); G.shake = 14; G.puff(this.troll.x - 300, 660, 14, '200,200,200', 160, 40);
    this.troll.eyes = 'sleep'; this.sleeping = true;
    this.herm.expr = 'happy';
    await G.wait(0.6);
    await G.say('Páni! Děkuju!', 'hermiona');
    await G.say('To bylo hustý!', 'ron');
    await G.say('Troll spí. Jste kamarádi na celý život!');
    G.win(LV('troll'));
  },
  update(dt) {
    this.t += dt;
    const T = this.troll, C = this.club;
    if (this.trace) this.trace.update(dt);
    if (T.walking) {
      T.x += T.dir * 75 * dt; T.step += dt * 5;
      if (T.x > 820) T.dir = -1; if (T.x < 460) T.dir = 1;
      if (Math.sin(T.step) * Math.sin(T.step - dt * 5) <= 0) { Sound.tone && Sound.tone(70, 0.15, { vol: 0.25 }); }
    }
    if (this.sleeping) { this.zT -= dt; if (this.zT <= 0) { this.zT = 1.0; G.textPart(this.troll.x - 320, 560, 'Z', '#ffffff', 40, -50, 2); Sound.snore(); } }
    if (C.state === 'float') {
      C.x = lerp(C.x, C.hx, dt * 3); C.y = lerp(C.y, C.hy + Math.sin(this.t * 2.5) * 10, dt * 3);
      C.rot = Math.PI + Math.sin(this.t * 2) * 0.12;
    } else if (C.state === 'drag') {
      C.x = lerp(C.x, G.ptr.x, dt * 14); C.y = lerp(C.y, clamp(G.ptr.y - 110, 40, 200), dt * 14);
      C.rot = Math.PI + clamp((G.ptr.x - C.x) / 300, -0.3, 0.3);
    } else if (C.state === 'fall') {
      C.vy += 1500 * dt; C.y += C.vy * dt; C.rot = lerp(C.rot, Math.PI, dt * 6);
      const e = this.clubEnd(), hp = this.headPos();
      if (Math.abs(e.x - hp.x) < 80 && e.y > hp.y - 60 && e.y < hp.y + 40) {
        C.state = 'bounce'; C.vy = -520; C.vx = 220; C.vr = 7; this.hit = true;
        Sound.bonk(); G.shake = 10; G.sparkle(hp.x, hp.y - 40, 30); G.textPart(hp.x, hp.y - 90, 'BUM!', '#ffe08a', 60);
      } else if (e.y > 660) {
        C.state = 'ground'; C.y -= e.y - 660; Sound.thud(); G.shake = 6; G.puff(e.x, 660, 6, '200,200,200', 80, 24);
        G.wait(0.9).then(() => {
          if (this.phase !== 'drop') return;
          C.state = 'anim'; Sound.magic(); G.say('Skoro! Zkus to znovu, až bude troll pod kyjem.');
          G.tween(C, { x: 640, y: 120 }, 1.0, 'inOut').then(() => { C.state = 'float'; C.hx = 640; C.hy = 120; });
        });
      }
    } else if (C.state === 'bounce') {
      C.vy += 1500 * dt; C.y += C.vy * dt; C.x += C.vx * dt; C.rot += C.vr * dt;
      const e = this.clubEnd();
      if (C.y > 680 || e.y > 680) { C.state = 'rest'; C.rot = Math.PI / 2; C.y = 640; Sound.thud(); }
    }
  },
  bg(c) {
    c.fillStyle = '#dfe9e4'; c.fillRect(0, 0, W, 560);
    c.strokeStyle = '#b8cbc2'; c.lineWidth = 2;
    for (let y = 0; y < 560; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 560); c.stroke(); }
    c.fillStyle = '#6aa08a'; c.fillRect(0, 300, W, 16);
    // kabinky
    for (let i = 0; i < 4; i++) {
      const x = 20 + i * 120;
      c.fillStyle = '#6b4a2e'; c.fillRect(x, 150, 110, 390);
      c.strokeStyle = '#4a3018'; c.lineWidth = 4; c.strokeRect(x + 10, 170, 90, 350);
      Art.circle(c, x + 88, 350, 5, '#c9a336');
      if (i === 2) { c.fillStyle = '#2a1a10'; c.beginPath(); c.moveTo(x + 10, 170); c.lineTo(x + 70, 210); c.lineTo(x + 40, 330); c.lineTo(x + 90, 380); c.lineTo(x + 100, 520); c.lineTo(x + 10, 520); c.closePath(); c.fill(); }
    }
    // umyvadla
    for (let i = 0; i < 3; i++) {
      const x = 860 + i * 135;
      Art.rr(c, x, 140, 100, 120, 12); c.fillStyle = '#cfe0f0'; c.fill(); c.strokeStyle = '#8a9aa8'; c.lineWidth = 4; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 14, 152, 20, 90);
      c.fillStyle = '#f4f4f0'; c.beginPath(); c.ellipse(x + 50, 340, 62, 22, 0, 0, TAU); c.fill(); c.strokeStyle = '#a8b0b8'; c.stroke();
      c.fillStyle = '#e8e8e2'; c.fillRect(x + 36, 358, 28, 120);
      c.fillStyle = '#c9a336'; c.fillRect(x + 44, 300, 12, 26);
    }
    // podlaha
    for (let y = 560; y < H; y += 40) for (let x = 0; x < W; x += 40) { c.fillStyle = ((x + y) / 40) % 2 ? '#e8e8e8' : '#3a3a40'; c.fillRect(x, y, 40, 40); }
    c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0, 560, W, 160);
  },
  draw(c) {
    G.drawBg(c, 'troll', c2 => this.bg(c2));
    // Hermiona schovaná
    Art.kid(c, 'hermiona', 160, 690, 1.05, { expr: this.herm.expr, talk: G.talking('hermiona'), armL: this.herm.expr === 'scared' ? -1.9 : undefined, armR: this.herm.expr === 'scared' ? -1.2 : undefined, lookX: 1 });
    const T = this.troll;
    const hand = Art.troll(c, T.x, 690, 0.95, { step: T.step, club: T.club, eyes: T.eyes, fall: T.fall, lookY: T.lookY, flip: false });
    if (hand) this.trollHand = { x: T.x + hand.x * 0.95, y: 690 + hand.y * 0.95 };
    if (T.eyes === 'dizzy') { const hp = this.headPos(); for (let i = 0; i < 5; i++) { const a = this.t * 5 + i * TAU / 5; Art.star(c, hp.x + Math.cos(a) * 70, hp.y - 60 + Math.sin(a) * 16, 12, '#ffd84a', '#8a5a10'); } }
    // Harry a Ron
    Art.kid(c, 'harry', 1040, 700, 1.05, { wand: true, armR: -0.4, flip: true, expr: this.hit ? 'happy' : 'wow', talk: G.talking('harry') });
    const r = Art.kid(c, 'ron', 1170, 700, 1.05, { wand: true, armR: this.ronSpell ? -1.2 + Math.sin(this.t * 10) * 0.3 : -0.6, flip: true, glow: this.ronSpell ? 1 : 0.2, expr: this.hit ? 'happy' : 'smile', talk: G.talking('ron') });
    // kyj
    const C = this.club;
    if (C.state !== 'hand') {
      if (C.state === 'float') {
        const e = this.clubEnd();
        Art.glow(c, e.x, e.y, 100 + Math.sin(this.t * 4) * 10, '255,240,170', 0.45);
        if (this.phase === 'drop') { c.save(); c.setLineDash([10, 10]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(e.x, e.y + 30); c.lineTo(e.x, 640); c.stroke(); c.restore(); }
      }
      Art.club(c, C.x, C.y, 0.95, C.rot);
    }
    if (this.trace) this.trace.draw(c);
  },
  down(p) {
    if (this.phase !== 'drop') return;
    const C = this.club;
    if (C.state !== 'float') return;
    const e = this.clubEnd();
    if (dist(p.x, p.y, e.x, e.y) < 130 || dist(p.x, p.y, C.x, C.y) < 90) { C.state = 'drag'; Sound.swoop(); }
  },
  up() {
    const C = this.club;
    if (C.state === 'drag') { C.state = 'fall'; C.vy = 0; Sound.whoosh(); }
  }
};
