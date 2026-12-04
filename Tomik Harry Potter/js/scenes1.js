'use strict';
// ============================================================
//  SCÉNY 1: titulní obrazovka, mapa, dopisy, nástupiště, klobouk
// ============================================================

// ---------- sdílené kulisy ----------
const BG = {
  stars(c, n, y0, y1, seed = 9, maxR = 2.2) {
    Art.seed(seed);
    for (let i = 0; i < n; i++) {
      const x = Art.rnd() * W, y = y0 + Art.rnd() * (y1 - y0), r = 0.6 + Art.rnd() * maxR;
      c.fillStyle = `rgba(255,255,240,${0.4 + Art.rnd() * 0.6})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
  },
  twinkle(c, n, y0, y1, seed = 77) {
    Art.seed(seed);
    for (let i = 0; i < n; i++) {
      const x = Art.rnd() * W, y = y0 + Art.rnd() * (y1 - y0), ph = Art.rnd() * 10, r = 4 + Art.rnd() * 5;
      const a = Math.max(0, Math.sin(G.t * (1 + Art.rnd()) + ph));
      c.globalAlpha = a * 0.9; Art.star(c, x, y, r * a, '#fffbe0', null, 0); c.globalAlpha = 1;
    }
  },
  moon(c, x, y, r) {
    Art.glow(c, x, y, r * 3, '255,250,220', 0.35);
    Art.circle(c, x, y, r, '#fff8dc');
    Art.circle(c, x - r * 0.3, y - r * 0.2, r * 0.18, 'rgba(220,210,170,.6)');
    Art.circle(c, x + r * 0.25, y + r * 0.3, r * 0.12, 'rgba(220,210,170,.6)');
    Art.circle(c, x + r * 0.35, y - r * 0.35, r * 0.09, 'rgba(220,210,170,.6)');
  },
  hills(c, y, amp, col, seed, step = 120) {
    Art.seed(seed);
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
    c.lineTo(0, y);
    let px = 0, py = y;
    for (let x = step; x <= W + step; x += step) {
      const ny = y + (Art.rnd() - 0.5) * amp;
      c.quadraticCurveTo(px + step / 2, Math.min(py, ny) - amp * 0.3, x, ny);
      px = x; py = ny;
    }
    c.lineTo(W, H); c.closePath(); c.fill();
  },
  pine(c, x, y, h, col) {
    c.fillStyle = col;
    for (let i = 0; i < 3; i++) {
      const w = h * (0.45 - i * 0.1), yy = y - i * h * 0.28;
      c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x, yy - h * 0.5); c.lineTo(x + w, yy); c.closePath(); c.fill();
    }
    c.fillRect(x - h * 0.04, y, h * 0.08, h * 0.12);
  },
  stoneWall(c, x0, y0, x1, y1, base, line, bw = 90, bh = 46) {
    c.fillStyle = base; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = line; c.lineWidth = 2;
    Art.seed(11);
    for (let y = y0, r = 0; y < y1; y += bh, r++) {
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      for (let x = x0 + (r % 2 ? bw / 2 : 0); x < x1; x += bw) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(y1, y + bh)); c.stroke(); }
      for (let x = x0 + (r % 2 ? bw / 2 : 0); x < x1; x += bw) {
        c.fillStyle = `rgba(${Art.rnd() < 0.5 ? '255,255,255' : '0,0,0'},${Art.rnd() * 0.06})`;
        c.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      }
    }
  },
  archWindow(c, x, y, w, h, glass1, glass2, frame = '#2a2230') {
    c.save();
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, glass1); g.addColorStop(1, glass2);
    c.fillStyle = g; c.fill(); c.lineWidth = 8; c.strokeStyle = frame; c.stroke();
    c.clip();
    c.strokeStyle = frame; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h);
    for (let yy = y + w / 2; yy < y + h; yy += 36) { c.moveTo(x, yy); c.lineTo(x + w, yy); }
    c.stroke();
    c.restore();
  },
};

// ============================================================
//  TITULNÍ OBRAZOVKA
// ============================================================
Scenes.title = {
  enter() { this.t = 0; this.owl = { x: -120, y: 150 }; G.lastLine = null; },
  update(dt) {
    this.t += dt;
    this.owl.x += dt * 150; if (this.owl.x > W + 160) this.owl.x = -160;
    this.owl.y = 300 + Math.sin(this.t * 1.1) * 30;
  },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#070b2a'); g.addColorStop(0.5, '#1d2366'); g.addColorStop(0.85, '#4b3a86'); g.addColorStop(1, '#2a1f4a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    BG.stars(c, 220, 0, 520, 5);
    BG.moon(c, 140, 120, 52);
    BG.hills(c, 520, 70, '#241c4d', 3, 160);
    // jezero
    const lg = c.createLinearGradient(0, 600, 0, H); lg.addColorStop(0, '#1b2160'); lg.addColorStop(1, '#0e1238');
    c.fillStyle = lg; c.fillRect(0, 610, W, 110);
    c.fillStyle = 'rgba(255,214,107,.18)';
    for (let i = 0; i < 9; i++) c.fillRect(780 + i * 50, 625 + (i % 3) * 18, 30, 3);
    // kopec s hradem
    c.fillStyle = '#16123a'; c.beginPath(); c.moveTo(640, 620); c.quadraticCurveTo(820, 520, 1040, 540); c.quadraticCurveTo(1200, 545, W, 590); c.lineTo(W, 625); c.lineTo(640, 625); c.closePath(); c.fill();
    Art.castle(c, 1010, 560, 0.72, {});
    c.fillStyle = '#0f0c2a';
    for (let i = 0; i < 9; i++) BG.pine(c, 650 + i * 26 + (i % 2) * 8, 628, 70 + (i % 3) * 18, '#0f0c2a');
  },
  draw(c) {
    G.drawBg(c, 'title', c2 => this.bg(c2));
    BG.twinkle(c, 26, 0, 480);
    Art.owl(c, this.owl.x, this.owl.y, 0.7, { flap: Math.sin(this.t * 9), letter: true });
    // nadpis
    const bob = Math.sin(this.t * 1.5) * 4;
    G.text(c, PLAYER + 'ovo', W / 2, 78 + bob, { size: 58, font: TFONT, color: '#ffe9a8', stroke: '#3a1a5a', sw: 10 });
    G.text(c, 'kouzelné dobrodružství', W / 2, 160 + bob, { size: 86, font: TFONT, color: '#f4c430', stroke: '#3a1a5a', sw: 12, shadow: 'rgba(255,200,80,.6)', blur: 24 });
    G.text(c, 's Harrym, Ronem a Hermionou', W / 2, 232 + bob, { size: 32, color: '#e8dcff', weight: 700, stroke: 'rgba(30,10,60,.7)', sw: 6 });
    // děti
    const w = Math.sin(this.t * 6);
    Art.kid(c, 'ron', 175, 680, 1.12, { armR: -0.9 + w * 0.35, expr: 'happy', scarf: true });
    Art.kid(c, 'harry', 320, 696, 1.25, { wand: true, armR: -0.65, glow: 0.8 + Math.sin(this.t * 4) * 0.2, scarf: true });
    Art.kid(c, 'hermiona', 470, 680, 1.12, { wand: true, armR: -1.05, glow: 0.4 });
    // tlačítko
    const p = 1 + Math.sin(this.t * 4) * 0.05;
    c.save(); c.translate(760, 470); c.scale(p, p); Art.playButton(c, 0, 0, 82); c.restore();
    G.text(c, 'HRÁT', 760, 586, { size: 44, font: TFONT, color: '#fff3c4', stroke: '#3a1a5a', sw: 8 });
    if (Voice.checked && !Voice.ok) {
      G.text(c, 'Tip pro rodiče: pro mluveného průvodce v češtině otevřete hru v prohlížeči Microsoft Edge.', W / 2, 700, { size: 17, color: 'rgba(255,255,255,.75)', weight: 600 });
    }
  },
  down(p) {
    Sound.init(); Sound.chime();
    G.sparkle(760, 470, 30);
    G.go('map');
  }
};

// ============================================================
//  MAPA
// ============================================================
const MAPN = [
  [100, 628], [270, 648], [440, 628], [610, 648], [780, 628], [950, 648], [1120, 628],
  [1190, 495], [1040, 455], [890, 480], [740, 455], [590, 480], [440, 455], [290, 480],
  [140, 405], [330, 318],
];
Scenes.map = {
  subPos: 'top',
  enter() {
    this.t = 0;
    const cur = this.current();
    this.hx = MAPN[cur][0]; this.hy = MAPN[cur][1];
    if (G.justWon != null && G.justWon < LEVELS.length - 1) {
      const from = MAPN[G.justWon];
      this.hx = from[0]; this.hy = from[1];
      this.walkTo = cur;
    }
    this.script();
  },
  current() {
    for (let i = 0; i < LEVELS.length; i++) if (!G.save.done[i]) return i;
    return LEVELS.length - 1;
  },
  async script() {
    await G.wait(0.4);
    const cur = this.current();
    if (this.walkTo != null) {
      const [tx, ty] = MAPN[this.walkTo];
      this.walking = true;
      await G.tween(this, { hx: tx, hy: ty }, 1.2, 'inOut');
      this.walking = false;
      G.sparkle(tx, ty, 24); Sound.chime();
      this.walkTo = null;
      G.justWon = null;
      await G.say('Otevřelo se další dobrodružství! Ťukni na svítící kolečko.');
      return;
    }
    G.justWon = null;
    if (!G.save.visited) {
      G.save.visited = true; G.store();
      await G.say('Ahoj ' + PLAYER5 + '! Já jsem sova Hedvika.');
      await G.say('Harry, Ron a Hermiona potřebují tvou pomoc. Musíme najít Kámen mudrců!');
      await G.say('Ťukni na svítící kolečko a začneme!');
    } else if (G.save.done.every(Boolean)) {
      await G.say('Dokázal jsi to! Můžeš si zahrát cokoliv znovu. Ťukni na kolečko.');
    } else if (G.save.finished) {
      await G.say('Na mapě přibyla nová dobrodružství! Ťukni na svítící kolečko.');
    } else {
      await G.say('Kam se vydáme? Ťukni na svítící kolečko.');
    }
  },
  update(dt) { this.t += dt; },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, '#141a4a'); g.addColorStop(0.6, '#3b3a86'); g.addColorStop(1, '#8a6aa8');
    c.fillStyle = g; c.fillRect(0, 0, W, 400);
    BG.stars(c, 150, 0, 260, 21);
    BG.moon(c, 860, 90, 38);
    // vzdálené hory
    BG.hills(c, 290, 90, '#3d3270', 8, 180);
    // jezero
    c.fillStyle = '#26306e'; c.beginPath(); c.ellipse(900, 345, 330, 48, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,248,220,.35)';
    for (let i = 0; i < 6; i++) c.fillRect(860 - i * 4, 312 + i * 9, 30 + i * 8, 3);
    // tráva
    const gg = c.createLinearGradient(0, 360, 0, H); gg.addColorStop(0, '#2f6a3c'); gg.addColorStop(1, '#173a22');
    c.fillStyle = gg; c.beginPath(); c.moveTo(0, 380); c.quadraticCurveTo(300, 330, 600, 372); c.quadraticCurveTo(900, 405, W, 370); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.04)';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(200 + i * 200, 470 + (i % 2) * 120, 160, 40, 0, 0, TAU); c.fill(); }
    // hrad
    c.fillStyle = '#2a2a52'; c.beginPath(); c.moveTo(80, 390); c.quadraticCurveTo(300, 300, 560, 380); c.closePath(); c.fill();
    Art.castle(c, 320, 350, 0.62, {});
    // les
    for (let i = 0; i < 7; i++) BG.pine(c, 20 + i * 30, 420 + (i % 2) * 14, 90 + (i % 3) * 16, '#12301c');
    for (let i = 0; i < 6; i++) BG.pine(c, 1110 + i * 34, 330 + (i % 2) * 10, 80 + (i % 3) * 14, '#1b3a5a');
    // Hagridova hájenka
    c.fillStyle = '#6b4a2e'; c.beginPath(); c.arc(1215, 420, 30, Math.PI, 0); c.lineTo(1245, 440); c.lineTo(1185, 440); c.closePath(); c.fill();
    c.fillStyle = '#3a2a1a'; c.beginPath(); c.moveTo(1178, 422); c.lineTo(1215, 376); c.lineTo(1252, 422); c.closePath(); c.fill();
    c.fillStyle = '#ffd66b'; c.fillRect(1200, 416, 12, 12);
    // famfrpálové obruče
    c.strokeStyle = '#e8b84a'; c.lineWidth = 3;
    for (const [hx, hh] of [[640, 60], [668, 80], [696, 60]]) { c.beginPath(); c.moveTo(hx, 380); c.lineTo(hx, 380 - hh); c.stroke(); c.beginPath(); c.arc(hx, 380 - hh - 9, 9, 0, TAU); c.stroke(); }
    // dům Dursleyových
    c.fillStyle = '#c9b48a'; c.fillRect(30, 520, 70, 50); c.fillStyle = '#7a3a2a'; c.beginPath(); c.moveTo(22, 522); c.lineTo(65, 488); c.lineTo(108, 522); c.closePath(); c.fill();
    c.fillStyle = '#ffd66b'; c.fillRect(44, 534, 14, 14); c.fillRect(72, 534, 14, 14);
    // kytičky
    Art.seed(4);
    for (let i = 0; i < 60; i++) { const x = Art.rnd() * W, y = 420 + Art.rnd() * 300; Art.circle(c, x, y, 2.2, pick0(['#ffe08a', '#ff9ad5', '#b5e7ff'])); }
    function pick0(a) { return a[Math.floor(Art.rnd() * a.length)]; }
  },
  pathPoint(i, t) {
    const P = k => MAPN[clamp(k, 0, MAPN.length - 1)];
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const t2 = t * t, t3 = t2 * t;
    const f = (a, b, cc, d) => 0.5 * ((2 * b) + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
  },
  draw(c) {
    G.drawBg(c, 'map', c2 => this.bg(c2));
    BG.twinkle(c, 16, 0, 250, 31);
    // cesta
    for (let i = 0; i < MAPN.length - 1; i++) {
      const done = G.save.done[i];
      for (let k = 0; k < 10; k++) {
        const [x, y] = this.pathPoint(i, (k + 0.5) / 10);
        Art.circle(c, x, y, done ? 6 : 4.5, done ? '#f4c430' : 'rgba(255,240,200,.45)', done ? '#8a5a10' : null, 1.5);
      }
    }
    // přesýpací hodiny Nebelvíru
    const pts = G.points(), max = LEVELS.reduce((s, L) => s + L.points, 0);
    Art.hourglass(c, 1188, 238, 0.55, pts / max);
    G.text(c, 'Nebelvír', 1188, 316, { size: 22, color: '#ffe9a8', stroke: '#5a1010', sw: 5, weight: 800 });
    G.text(c, pts + ' bodů', 1188, 342, { size: 22, color: '#fff', stroke: '#5a1010', sw: 5, weight: 800 });
    // kolečka
    const cur = this.current();
    MAPN.forEach(([x, y], i) => {
      const un = G.unlocked(i), done = G.save.done[i], isCur = i === cur && !done;
      if (isCur) Art.glow(c, x, y, 90 + Math.sin(this.t * 4) * 10, '255,220,120', 0.7);
      c.save();
      const sc = isCur ? 1 + Math.sin(this.t * 4) * 0.06 : 1;
      c.translate(x, y); c.scale(sc, sc);
      Art.circle(c, 0, 4, 50, 'rgba(0,0,0,.35)');
      Art.circle(c, 0, 0, 48, un ? '#fbefd0' : '#4a4466', un ? (done ? '#f4c430' : '#c9a36a') : '#2a2440', 6);
      if (un) Art.icon(c, LEVELS[i].icon, 0, 0, 1);
      else {
        c.globalAlpha = 0.35; Art.icon(c, LEVELS[i].icon, 0, 0, 1); c.globalAlpha = 1;
        Art.rr(c, -14, -4, 28, 22, 4); c.fillStyle = '#c9a36a'; c.fill();
        c.strokeStyle = '#c9a36a'; c.lineWidth = 5; c.beginPath(); c.arc(0, -6, 10, Math.PI, 0); c.stroke();
      }
      if (done) Art.star(c, 34, -34, 17, '#ffd84a', '#8a5a10');
      c.restore();
      if (un) G.text(c, LEVELS[i].name, x, y + 66, { size: 19, color: '#fff', stroke: 'rgba(20,10,40,.85)', sw: 5, weight: 800 });
    });
    // Harry na mapě
    const hb = this.walking ? Math.abs(Math.sin(this.t * 12)) * 8 : Math.sin(this.t * 3) * 2;
    Art.kid(c, 'harry', this.hx + 52, this.hy + 30 - hb, 0.42, { walk: this.walking ? this.t * 12 : undefined, armR: this.walking ? 1.2 : -0.8 + Math.sin(this.t * 6) * 0.3, expr: 'smile' });
  },
  down(p) {
    for (let i = 0; i < MAPN.length; i++) {
      const [x, y] = MAPN[i];
      if (dist(p.x, p.y, x, y) < 58) {
        if (G.unlocked(i)) { Sound.chime(); G.sparkle(x, y, 20); G.go(LEVELS[i].id); }
        else { Sound.wrong(); G.say('Tohle je ještě zamčené. Ťukni na svítící kolečko.'); }
        return;
      }
    }
    if (dist(p.x, p.y, 1188, 238) < 70) G.say('Nebelvír má ' + G.points() + ' bodů. Sbírej další!');
  }
};

// ============================================================
//  1) DOPISY Z BRADAVIC
// ============================================================
Scenes.dopisy = {
  level: LV('dopisy'), subPos: 'bottom',
  enter() {
    this.letters = []; this.caught = 0; this.goal = 8; this.phase = 'intro'; this.spawnT = 0;
    this.harry = { x: 930, y: 668, expr: 'smile', cheer: 0 };
    this.hagrid = { x: 1460, show: false };
    this.door = 0; this.owl = { x: -200, t: 0 }; this.t = 0;
    this.script();
  },
  async script() {
    await G.wait(0.5);
    await G.say('Tohle je Harry. Bydlí u strýce a tety Dursleyových.');
    this.phase = 'play';
    Sound.whoosh();
    await G.say('Jednoho dne mu začaly chodit dopisy. Spousta dopisů!');
    await G.say('Pomoz Harrymu chytit dopisy. Ťukni na každý dopis!');
    await G.until(() => this.caught >= this.goal);
    this.phase = 'end';
    for (const L of this.letters) if (L.state === 'fly') { L.state = 'away'; }
    this.harry.expr = 'happy'; this.harry.cheer = 1;
    await G.say('Hurá! Mám dopis! Je pro mě!', 'harry');
    this.harry.cheer = 0; this.harry.expr = 'smile';
    Sound.bonk(); await G.wait(0.35); Sound.bonk(); await G.wait(0.35); Sound.bonk();
    await G.wait(0.3);
    Sound.creak();
    await G.tween(this, { door: 1 }, 0.7);
    this.hagrid.show = true; this.hagrid.x = 1330;
    await G.tween(this.hagrid, { x: 1150 }, 0.9, 'out');
    await G.say('Ahoj Harry! Já jsem Hagrid.', 'hagrid');
    await G.say('Harry, ty jsi čaroděj!', 'hagrid');
    this.harry.expr = 'wow';
    await G.say('Já? Čaroděj?', 'harry');
    this.harry.expr = 'happy';
    await G.say('Ano! Pojedeš do Bradavic. Do školy čar a kouzel!', 'hagrid');
    this.harry.cheer = 1;
    G.win(LV('dopisy'));
  },
  spawn() {
    const from = pick(['fire', 'fire', 'window', 'top']);
    let L;
    if (from === 'fire') L = { x: 310, y: 480, vx: rand(-60, 260), vy: rand(-340, -220) };
    else if (from === 'window') L = { x: 730, y: 260, vx: rand(-200, 200), vy: rand(60, 160) };
    else L = { x: rand(200, 1000), y: 70, vx: rand(-100, 100), vy: rand(80, 160) };
    Object.assign(L, { rot: 0, ph: rand(0, TAU), state: 'fly', t: 0, s: 1.1 });
    if (from === 'fire') G.puff(310, 490, 6, '90,80,80', 60, 18);
    Sound.swoop();
    this.letters.push(L);
  },
  update(dt) {
    this.t += dt;
    this.owl.t += dt;
    if (this.owl.t > 9) { this.owl.t = 0; this.owl.x = 560; }
    this.owl.x += dt * 110;
    if (this.phase === 'play') {
      this.spawnT -= dt;
      const flying = this.letters.filter(l => l.state === 'fly').length;
      if (this.spawnT <= 0 && flying < 6) { this.spawn(); this.spawnT = flying < 3 ? 0.5 : 1.1; }
    }
    for (const L of this.letters) {
      L.t += dt;
      if (L.state === 'fly') {
        L.vx += Math.sin(L.t * 2 + L.ph) * 70 * dt;
        L.vy += Math.cos(L.t * 1.6 + L.ph) * 60 * dt;
        const sp = Math.hypot(L.vx, L.vy);
        if (sp > 140) { L.vx *= 1 - dt * 1.6; L.vy *= 1 - dt * 1.6; }
        if (sp < 60) { L.vx *= 1 + dt; L.vy *= 1 + dt; }
        L.x += L.vx * dt; L.y += L.vy * dt;
        if (L.x < 80) L.vx = Math.abs(L.vx); if (L.x > 1200) L.vx = -Math.abs(L.vx);
        if (L.y < 110) L.vy = Math.abs(L.vy); if (L.y > 510) L.vy = -Math.abs(L.vy);
        L.rot = Math.sin(L.t * 3 + L.ph) * 0.35;
      } else if (L.state === 'away') {
        L.vy -= 300 * dt; L.x += L.vx * dt; L.y += L.vy * dt;
      }
    }
    this.letters = this.letters.filter(L => !(L.state === 'done' || (L.state === 'away' && L.y < -100)));
  },
  bg(c) {
    // tapeta
    c.fillStyle = '#e9d9b2'; c.fillRect(0, 0, W, 560);
    for (let x = 0; x < W; x += 44) { c.fillStyle = 'rgba(170,130,80,.12)'; c.fillRect(x, 0, 20, 560); }
    Art.seed(6);
    for (let y = 30; y < 520; y += 60) for (let x = 22 + (y / 60 % 2) * 22; x < W; x += 88) {
      c.fillStyle = 'rgba(160,90,90,.25)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.57) * 4, y + Math.sin(k * 1.57) * 4, 3, 0, TAU); c.fill(); }
    }
    c.fillStyle = '#d8c39a'; c.fillRect(0, 0, W, 26); c.fillStyle = '#c4ad84'; c.fillRect(0, 26, W, 6);
    // podlaha
    const fg = c.createLinearGradient(0, 560, 0, H); fg.addColorStop(0, '#8d5d38'); fg.addColorStop(1, '#6a4226');
    c.fillStyle = fg; c.fillRect(0, 560, W, 160);
    c.strokeStyle = 'rgba(40,20,10,.35)'; c.lineWidth = 2;
    for (let y = 585; y < H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#f3ecdc'; c.fillRect(0, 548, W, 16);
    // koberec
    c.fillStyle = '#7a2a3a'; c.beginPath(); c.ellipse(620, 650, 420, 52, 0, 0, TAU); c.fill();
    c.strokeStyle = '#d9a64a'; c.lineWidth = 4; c.beginPath(); c.ellipse(620, 650, 395, 42, 0, 0, TAU); c.stroke();
    // krb
    c.fillStyle = '#a3523a'; c.fillRect(180, 330, 260, 230);
    c.strokeStyle = '#6e3322'; c.lineWidth = 2;
    for (let y = 330, r = 0; y < 560; y += 20, r++) { c.beginPath(); c.moveTo(180, y); c.lineTo(440, y); c.stroke(); for (let x = 180 + (r % 2) * 20; x < 440; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 20); c.stroke(); } }
    c.fillStyle = '#efe6d2'; c.fillRect(160, 312, 300, 24); c.fillStyle = '#d4c8ae'; c.fillRect(160, 332, 300, 6);
    c.fillStyle = '#1a1210'; c.beginPath(); c.moveTo(240, 560); c.lineTo(240, 440); c.quadraticCurveTo(310, 390, 380, 440); c.lineTo(380, 560); c.closePath(); c.fill();
    c.strokeStyle = '#444'; c.lineWidth = 4; for (let x = 252; x < 375; x += 18) { c.beginPath(); c.moveTo(x, 520); c.lineTo(x, 556); c.stroke(); }
    // hodiny a fotky na krbu
    Art.rr(c, 280, 250, 60, 62, 10); c.fillStyle = '#7a4a22'; c.fill();
    Art.circle(c, 310, 278, 20, '#fffbe8', '#3a2010', 2);
    c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.moveTo(310, 278); c.lineTo(310, 264); c.moveTo(310, 278); c.lineTo(320, 282); c.stroke();
    Art.rr(c, 196, 268, 40, 44, 3); c.fillStyle = '#d9a64a'; c.fill(); c.fillStyle = '#9ac0d8'; c.fillRect(201, 273, 30, 34);
    Art.rr(c, 386, 274, 46, 38, 3); c.fillStyle = '#d9a64a'; c.fill(); c.fillStyle = '#b8d8a0'; c.fillRect(391, 279, 36, 28);
    // okno
    c.fillStyle = '#f3ecdc'; c.fillRect(612, 122, 236, 276);
    const sg = c.createLinearGradient(0, 132, 0, 388); sg.addColorStop(0, '#8ecdf2'); sg.addColorStop(1, '#d8f0ff');
    c.fillStyle = sg; c.fillRect(626, 136, 208, 248);
    Art.cloud(c, 690, 190, 0.45); Art.cloud(c, 790, 230, 0.3);
    c.fillStyle = '#3f8a3a'; c.beginPath(); c.moveTo(626, 384); c.quadraticCurveTo(700, 320, 834, 350); c.lineTo(834, 384); c.closePath(); c.fill();
    c.fillStyle = '#2d6a2a'; for (let x = 630; x < 834; x += 26) { c.beginPath(); c.arc(x, 372, 18, 0, TAU); c.fill(); }
    c.fillStyle = '#f3ecdc'; c.fillRect(726, 136, 8, 248); c.fillRect(626, 256, 208, 8);
    c.fillStyle = '#b5546a';
    c.beginPath(); c.moveTo(596, 110); c.lineTo(650, 110); c.quadraticCurveTo(630, 260, 652, 410); c.lineTo(596, 410); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(864, 110); c.lineTo(810, 110); c.quadraticCurveTo(830, 260, 808, 410); c.lineTo(864, 410); c.closePath(); c.fill();
    c.fillStyle = '#7a3a2a'; c.fillRect(586, 104, 288, 10);
    // obrázek
    Art.rr(c, 470, 150, 90, 70, 4); c.fillStyle = '#b8862a'; c.fill(); c.fillStyle = '#e8d6a0'; c.fillRect(478, 158, 74, 54);
    c.fillStyle = '#7aa05a'; c.beginPath(); c.moveTo(478, 212); c.lineTo(505, 180); c.lineTo(525, 198); c.lineTo(540, 186); c.lineTo(552, 212); c.closePath(); c.fill();
    // dveře
    c.fillStyle = '#d8c39a'; c.fillRect(1078, 220, 184, 344);
    // lampa
    c.fillStyle = '#5a3a20'; c.fillRect(948, 500, 10, 60); c.fillRect(925, 548, 56, 10);
    c.fillStyle = '#f2d27a'; c.beginPath(); c.moveTo(925, 500); c.lineTo(981, 500); c.lineTo(966, 450); c.lineTo(940, 450); c.closePath(); c.fill();
  },
  drawDoor(c) {
    const x = 1092, y = 232, w = 156, h = 330;
    c.fillStyle = '#1a1210'; c.fillRect(x, y, w, h);
    if (this.door > 0) Art.glow(c, x + w / 2, y + h / 2, 160, '255,230,170', 0.35 * this.door);
    const dw = w * (1 - this.door * 0.85);
    c.fillStyle = '#8a5530'; c.fillRect(x, y, dw, h);
    c.strokeStyle = '#5a3418'; c.lineWidth = 3;
    if (dw > 30) {
      c.strokeRect(x + dw * 0.12, y + 24, dw * 0.76, 120); c.strokeRect(x + dw * 0.12, y + 174, dw * 0.76, 130);
      Art.circle(c, x + dw * 0.86, y + 170, 7, '#e0b84a', '#7a5a10', 2);
      c.fillStyle = '#c9a336'; c.fillRect(x + dw * 0.3, y + 150, dw * 0.4, 8);
    }
    if (this.hagrid.show) Art.hagrid(c, this.hagrid.x, 690, 1.08, { talk: G.talking('hagrid'), wave: G.talking('hagrid') });
  },
  draw(c) {
    G.drawBg(c, 'dopisy', c2 => this.bg(c2));
    // sova za oknem
    c.save(); c.beginPath(); c.rect(626, 136, 208, 248); c.clip();
    Art.owl(c, this.owl.x, 210 + Math.sin(this.owl.t * 3) * 12, 0.45, { flap: Math.sin(this.t * 10), letter: true });
    c.restore();
    this.drawDoor(c);
    const H0 = this.harry;
    const cheer = H0.cheer ? Math.abs(Math.sin(this.t * 6)) : 0;
    Art.kid(c, 'harry', H0.x, H0.y, 1.25, {
      expr: H0.expr, talk: G.talking('harry'), jump: cheer * 22,
      armL: H0.cheer ? -2.3 : 1.95, armR: H0.cheer ? -0.8 : (this.phase === 'play' ? -0.6 + Math.sin(this.t * 3) * 0.2 : 1.2),
      lookX: this.phase === 'end' ? 1 : 0, lookY: -0.6
    });
    for (const L of this.letters) {
      if (L.state === 'fly') Art.glow(c, L.x, L.y, 60, '255,240,180', 0.35 + Math.sin(L.t * 5) * 0.1);
      Art.letter(c, L.x, L.y, L.s, L.rot);
    }
    // počítadlo
    for (let i = 0; i < this.goal; i++) {
      const x = W / 2 + (i - (this.goal - 1) / 2) * 64, y = 52, got = i < this.caught;
      if (got) Art.glow(c, x, y, 34, '255,220,120', 0.6);
      c.globalAlpha = got ? 1 : 0.35;
      Art.letter(c, x, y, 0.6, 0);
      c.globalAlpha = 1;
    }
  },
  down(p) {
    if (this.phase !== 'play') return;
    let best = null, bd = 85;
    for (const L of this.letters) { if (L.state !== 'fly') continue; const d = dist(p.x, p.y, L.x, L.y); if (d < bd) { bd = d; best = L; } }
    if (best) {
      best.state = 'caught'; this.caught++;
      Sound.pop(); G.sparkle(best.x, best.y, 16);
      G.textPart(best.x, best.y - 30, this.caught + '', '#ffe08a', 40);
      G.tween(best, { x: this.harry.x + 60, y: 520, s: 0.4 }, 0.45, 'in').then(() => { best.state = 'done'; });
      this.harry.expr = 'happy';
      G.wait(0.5).then(() => { if (this.phase === 'play') this.harry.expr = 'smile'; });
    }
  }
};

// ============================================================
//  2) NÁSTUPIŠTĚ 9¾ + VLAK + ŽABKY + ROPUCHA
// ============================================================
Scenes.nastupiste = {
  level: LV('nastupiste'), subPos: 'top',
  enter() {
    this.part = 'wall'; this.t = 0; this.fadeA = 0; this.switching = false; this.departing = false; this.waitTrain = false; this.canDrag = false;
    this.tx = 160; this.target = null; this.walk = 0; this.ripple = 0; this.moving = false;
    this.trainX = 70; this.wheel = 0; this.harryB = { x: 1150, a: 1 }; this.tapTrain = false; this.steamT = 0;
    this.frogs = []; this.caught = 0; this.goal = 6;
    this.herm = { x: -160 }; this.toad = null; this.scroll = 0; this.ron = { expr: 'smile' }; this.harryE = 'smile';
    this.script();
  },
  async script() {
    await G.wait(0.4);
    await G.say('Harry je na nádraží. Vlak do Bradavic jede z nástupiště devět a tři čtvrtě!', 'narrator', { speak: 'Harry je na nádraží. Vlak do Bradavic jede z nástupiště devět a tři čtvrtě!' });
    await G.say('Musí projet přímo zdí! Táhni vozík ke zdi.');
    this.canDrag = true;
    await G.until(() => this.part === 'through');
    this.canDrag = false;
    await G.until(() => this.part === 'platform');
    Sound.magic();
    await G.say('Hurá! Jsme na nástupišti devět a tři čtvrtě!', 'narrator');
    await G.say('Tady čeká Bradavický expres. Ťukni na vlak a vlak zapíská!');
    this.waitTrain = true;
    await G.until(() => this.tapTrain);
    this.waitTrain = false;
    await G.say('Všichni nastupovat!', 'narrator');
    this.harryB.walking = true;
    await G.tween(this.harryB, { x: 1010, a: 0 }, 1.2, 'linear');
    Sound.whistle();
    this.departing = true;
    await G.tween(this, { trainX: -1500 }, 3.2, 'in');
    G.go('nastupiste_cabin');
  },
  update(dt) {
    this.t += dt;
    if (this.part === 'wall') {
      let v = 0;
      if (this.canDrag && G.ptr.down && this.target != null) {
        const goal = Math.max(this.target, this.tx);
        const d = goal - (this.tx + 75);
        if (d > 5) v = Math.min(420, d * 4);
      }
      this.tx += v * dt; this.walk += v * dt * 0.06; this.moving = v > 10;
      if (this.tx + 150 >= 570) { this.part = 'through'; Sound.magic(); }
    } else if (this.part === 'through') {
      this.tx += 320 * dt; this.walk += 320 * dt * 0.06; this.ripple = Math.min(1, this.ripple + dt * 2);
      if (this.tx - 80 > 700 && !this.switching) { this.switching = true; Sound.whoosh(); }
      if (this.switching) { this.fadeA = Math.min(1, (this.fadeA || 0) + dt * 2.5); if (this.fadeA >= 1) this.part = 'platform'; }
    } else {
      if (this.fadeA > 0) this.fadeA = Math.max(0, this.fadeA - dt * 2);
      this.steamT -= dt;
      if (this.steamT <= 0) {
        this.steamT = this.departing ? 0.12 : 0.5;
        G.puff(this.trainX + 88 * 0.95, 600 - 275 * 0.95, 1, '245,245,245', 40, 30);
      }
      if (this.departing) this.wheel -= dt * 10 * (1 + (70 - this.trainX) / 200);
      if (this.harryB.walking) this.harryB.walk = (this.harryB.walk || 0) + dt * 12;
    }
  },
  bgWall(c) {
    // střecha
    const sg = c.createLinearGradient(0, 0, 0, 200); sg.addColorStop(0, '#c9d6e0'); sg.addColorStop(1, '#e8eef2');
    c.fillStyle = sg; c.fillRect(0, 0, W, 200);
    c.strokeStyle = '#4a5560'; c.lineWidth = 6;
    for (let x = -40; x < W + 80; x += 160) { c.beginPath(); c.arc(x + 80, 200, 110, Math.PI, 0); c.stroke(); }
    c.lineWidth = 2; for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 200); c.stroke(); }
    // cihlová zeď
    BG.stoneWall(c, 0, 180, W, 560, '#a65a3c', '#7a3e26', 60, 26);
    for (let x = 80; x < W; x += 330) {
      c.fillStyle = '#5a3020'; c.beginPath(); c.moveTo(x, 520); c.lineTo(x, 300); c.arc(x + 90, 300, 90, Math.PI, 0); c.lineTo(x + 180, 520); c.closePath(); c.fill();
    }
    // podlaha nástupiště
    const fg = c.createLinearGradient(0, 560, 0, H); fg.addColorStop(0, '#a8a49a'); fg.addColorStop(1, '#7d796f');
    c.fillStyle = fg; c.fillRect(0, 556, W, 164);
    c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2;
    for (let x = 0; x < W; x += 80) { c.beginPath(); c.moveTo(x, 556); c.lineTo(x - 40, H); c.stroke(); }
    for (let y = 600; y < H; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#e8c43a'; c.fillRect(0, 700, W, 8);
    // sloupy 9 a 10
    for (const [px, num] of [[260, '9'], [1000, '10']]) {
      c.fillStyle = '#8f4a30'; c.fillRect(px - 60, 180, 120, 380);
      c.strokeStyle = '#6a3420'; c.lineWidth = 2;
      for (let y = 180, r = 0; y < 560; y += 26, r++) { c.beginPath(); c.moveTo(px - 60, y); c.lineTo(px + 60, y); c.stroke(); }
      Art.rr(c, px - 52, 232, 104, 84, 10); c.fillStyle = '#fbfbf6'; c.fill(); c.strokeStyle = '#333'; c.lineWidth = 4; c.stroke();
      G.text(c, num, px, 276, { size: 64, color: '#1b2a4a', weight: 800 });
    }
  },
  drawBarrier(c) {
    c.fillStyle = '#9a5036'; c.fillRect(560, 180, 160, 380);
    c.strokeStyle = '#6a3420'; c.lineWidth = 2;
    for (let y = 180, r = 0; y < 560; y += 26, r++) {
      c.beginPath(); c.moveTo(560, y); c.lineTo(720, y); c.stroke();
      for (let x = 560 + (r % 2) * 30; x < 720; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); }
    }
    const near = clamp((this.tx + 150 - 380) / 190, 0, 1);
    const sh = Math.max(near * 0.5, this.ripple);
    if (sh > 0) {
      c.save(); c.beginPath(); c.rect(560, 180, 160, 380); c.clip();
      for (let i = 0; i < 4; i++) {
        c.strokeStyle = `rgba(255,240,200,${0.5 * sh})`; c.lineWidth = 5;
        c.beginPath(); c.arc(640, 470, (this.t * 120 + i * 60) % 240, 0, TAU); c.stroke();
      }
      Art.glow(c, 640, 470, 160, '255,230,160', 0.4 * sh);
      c.restore();
    }
    // šipky nápovědy
    if (this.canDrag && !this.moving) {
      for (let i = 0; i < 3; i++) {
        const a = (Math.sin(this.t * 5 - i) + 1) / 2;
        c.fillStyle = `rgba(255,220,90,${0.3 + a * 0.7})`;
        const x = this.tx + 200 + i * 50, y = 560;
        c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 26, y); c.lineTo(x, y + 22); c.lineTo(x + 10, y); c.closePath(); c.fill();
      }
    }
  },
  bgPlatform(c) {
    const sg = c.createLinearGradient(0, 0, 0, 260); sg.addColorStop(0, '#b9c8d6'); sg.addColorStop(1, '#e4ebf0');
    c.fillStyle = sg; c.fillRect(0, 0, W, 260);
    BG.stoneWall(c, 0, 240, W, 470, '#a65a3c', '#7a3e26', 60, 26);
    c.strokeStyle = '#4a5560'; c.lineWidth = 8;
    for (let x = 0; x < W + 100; x += 200) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 240); c.stroke(); }
    c.lineWidth = 4; c.beginPath(); c.moveTo(0, 60); c.lineTo(W, 60); c.stroke();
    // cedule
    c.fillStyle = '#3a3a3a'; c.fillRect(632, 60, 6, 40); c.fillRect(842, 60, 6, 40);
    Art.rr(c, 560, 96, 360, 80, 12); c.fillStyle = '#1b1b2a'; c.fill(); c.strokeStyle = '#e8b84a'; c.lineWidth = 5; c.stroke();
    G.text(c, 'Nástupiště 9¾', 740, 138, { size: 46, font: TFONT, color: '#f4d36a' });
    // koleje
    c.fillStyle = '#5a4a3a'; c.fillRect(0, 470, W, 140);
    c.fillStyle = '#3a2a1a'; for (let x = 0; x < W; x += 50) c.fillRect(x, 590, 30, 16);
    c.fillStyle = '#9a9aa0'; c.fillRect(0, 596, W, 7);
    // nástupiště
    const fg = c.createLinearGradient(0, 610, 0, H); fg.addColorStop(0, '#a8a49a'); fg.addColorStop(1, '#7d796f');
    c.fillStyle = fg; c.fillRect(0, 610, W, 110);
    c.fillStyle = '#e8c43a'; c.fillRect(0, 610, W, 8);
  },
  draw(c) {
    if (this.part === 'wall' || this.part === 'through') {
      G.drawBg(c, 'wall', c2 => this.bgWall(c2));
      const tx = this.tx, y = 668;
      Art.kid(c, 'harry', tx - 72, y, 1.05, { walk: this.moving || this.part === 'through' ? this.walk : undefined, armL: 0.25, armR: 0.05, expr: this.part === 'through' ? 'happy' : 'smile' });
      Art.trolley(c, tx, y, 1.0);
      this.drawBarrier(c);
    } else {
      G.drawBg(c, 'platform', c2 => this.bgPlatform(c2));
      const ronFace = (c2, x, y) => { Art.head(c2, 'ron', x, y + 8, 22, { expr: 'happy' }); };
      Art.train(c, this.trainX, 600, 0.95, { wheel: this.wheel, faces: { 6: ronFace } });
      if (this.waitTrain) Art.glow(c, this.trainX + 200, 450, 200, '255,240,170', 0.25 + Math.sin(this.t * 5) * 0.1);
      const hb = this.harryB;
      c.globalAlpha = clamp(hb.a, 0, 1);
      Art.kid(c, 'harry', hb.x, 700, 0.95, { walk: hb.walking ? hb.walk : undefined, armR: hb.walking ? 1.2 : -0.8 + Math.sin(this.t * 6) * 0.3, expr: 'happy' });
      Art.trolley(c, hb.x + 20, 710, 0.7);
      c.globalAlpha = 1;
    }
    if (this.fadeA > 0) { c.fillStyle = `rgba(255,250,230,${this.fadeA})`; c.fillRect(0, 0, W, H); }
  },
  down(p) {
    if (this.part === 'wall') { this.target = p.x; }
    if (this.part === 'platform' && this.waitTrain && p.y > 250 && p.y < 620 && p.x < this.trainX + 1000) {
      Sound.whistle(); this.tapTrain = true;
      for (let i = 0; i < 6; i++) G.puff(this.trainX + 88 * 0.95, 600 - 275 * 0.95, 2, '250,250,250', 90, 34);
    }
  },
  move(p) { if (this.part === 'wall' && G.ptr.down) this.target = p.x; },
  up() { this.target = null; }
};

// --- 2b) kupé ve vlaku: žabky a ropucha ---
Scenes.nastupiste_cabin = {
  level: LV('nastupiste'), subPos: 'top',
  enter() {
    this.t = 0; this.scroll = 0; this.frogs = []; this.caught = 0; this.goal = 6;
    this.herm = { x: -170, walk: 0, walking: false };
    this.toad = null; this.ronE = 'smile'; this.harryE = 'smile'; this.phase = 'intro'; this.lastMiss = 0;
    this.script();
  },
  async script() {
    await G.wait(0.5);
    await G.say('Ahoj! Já jsem Ron. Ron Weasley.', 'ron');
    await G.say('Ahoj Rone! Já jsem Harry.', 'harry');
    await G.say('Dáš si čokoládovou žabku? Mám jich plnou krabici!', 'ron');
    Sound.croak();
    this.phase = 'frogs';
    for (let i = 0; i < this.goal; i++) this.addFrog(i);
    this.ronE = 'wow';
    await G.say('Ouha! Žabky utekly! Chyť je! Ťukni na každou žabku.');
    this.ronE = 'smile';
    await G.until(() => this.caught >= this.goal);
    this.phase = 'herm';
    await G.wait(0.4);
    this.ronE = 'happy';
    await G.say('Mňam! Díky!', 'ron');
    this.ronE = 'smile';
    this.herm.walking = true;
    await G.tween(this.herm, { x: 170 }, 1.4, 'out');
    this.herm.walking = false;
    await G.say('Neviděli jste ropuchu? Neville ztratil ropuchu.', 'hermiona');
    const spots = [[1160, 612], [645, 452], [470, 618]];
    const sp = pick(spots);
    this.toad = { x: sp[0], y: sp[1], found: false, t: 0, croak: 1.5 };
    this.phase = 'toad';
    await G.say('Pomoz najít ropuchu! Poslouchej, kde kváká, a ťukni na ni.');
    await G.until(() => this.toad.found);
    Sound.chime();
    await G.tween(this.toad, { x: 230, y: 520 }, 0.8, 'inOut');
    await G.say('Děkuju! Já jsem Hermiona Grangerová.', 'hermiona');
    await G.say('Jedeme do Bradavic! Hurá!', 'harry');
    G.win(LV('nastupiste'));
  },
  addFrog(i) {
    const f = { x: 640, y: 470, fx: 640, fy: 470, tx: 0, ty: 0, t: 0, dur: 0.7, state: 'jump', sit: 0, flip: Math.random() < 0.5, s: 1.1 };
    this.pickJump(f);
    f.t = -i * 0.12;
    this.frogs.push(f);
  },
  pickJump(f) {
    f.fx = f.x; f.fy = f.y;
    for (let k = 0; k < 10; k++) {
      f.tx = clamp(f.x + rand(-320, 320), 140, 1140); f.ty = rand(480, 660);
      if (Math.abs(f.tx - f.x) > 120) break;
    }
    f.flip = f.tx < f.x; f.t = 0; f.dur = rand(0.6, 0.85); f.state = 'jump';
  },
  update(dt) {
    this.t += dt; this.scroll += dt * 120;
    for (const f of this.frogs) {
      if (f.state === 'jump') {
        f.t += dt; if (f.t < 0) continue;
        const k = clamp(f.t / f.dur, 0, 1);
        f.x = lerp(f.fx, f.tx, k); f.y = lerp(f.fy, f.ty, k) - Math.sin(k * Math.PI) * 110;
        if (k >= 1) { f.state = 'sit'; f.sit = rand(0.7, 1.6); if (Math.random() < 0.3) Sound.ribbit(); }
      } else if (f.state === 'sit') {
        f.sit -= dt; if (f.sit <= 0) this.pickJump(f);
      }
    }
    this.frogs = this.frogs.filter(f => f.state !== 'gone');
    if (this.herm.walking) this.herm.walk += dt * 12;
    if (this.toad && !this.toad.found) {
      this.toad.t += dt; this.toad.croak -= dt;
      if (this.toad.croak <= 0) {
        this.toad.croak = 2.6; Sound.croak();
        G.textPart(this.toad.x, this.toad.y - 70, 'kvák!', '#c8f08a', 30, -30, 1.2);
      }
    }
  },
  bg(c) {
    // dřevěné obložení
    c.fillStyle = '#7a4a2a'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#5a3418'; c.lineWidth = 4;
    for (let x = 0; x < W; x += 160) { Art.rr(c, x + 14, 20, 132, 60, 8); c.stroke(); }
    c.fillStyle = '#9a6a3e'; c.fillRect(0, 0, W, 12);
    // police na zavazadla
    c.fillStyle = '#3a2a1a'; c.fillRect(0, 84, W, 8);
    c.strokeStyle = '#c9a336'; c.lineWidth = 2; for (let x = 10; x < W; x += 24) { c.beginPath(); c.moveTo(x, 84); c.lineTo(x, 92); c.stroke(); }
    // kufry na polici
    for (const [x, w, col] of [[60, 150, '#6b3a1f'], [230, 110, '#2a4a7a'], [1020, 170, '#6b3a1f'], [880, 120, '#7a2a2a']]) { Art.rr(c, x, 34, w, 50, 6); c.fillStyle = col; c.fill(); c.strokeStyle = '#2a1a0a'; c.lineWidth = 2; c.stroke(); }
    // opěradla
    for (const x0 of [0, 800]) {
      Art.rr(c, x0 + 20, 380, 460, 220, 24); c.fillStyle = '#9a1e24'; c.fill(); c.strokeStyle = '#5a0e12'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3;
      for (let x = x0 + 80; x < x0 + 470; x += 80) { c.beginPath(); c.moveTo(x, 395); c.lineTo(x, 585); c.stroke(); }
    }
    // podlaha
    c.fillStyle = '#4a3020'; c.fillRect(0, 640, W, 80);
    c.fillStyle = '#7a2a2a'; c.fillRect(0, 660, W, 60);
    c.strokeStyle = '#c9a336'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 668); c.lineTo(W, 668); c.stroke();
  },
  drawWindow(c) {
    const x = 330, y = 110, w = 620, h = 300;
    c.save(); Art.rr(c, x, y, w, h, 30); c.clip();
    const sg = c.createLinearGradient(0, y, 0, y + h); sg.addColorStop(0, '#7ec4f0'); sg.addColorStop(1, '#d8f0ff');
    c.fillStyle = sg; c.fillRect(x, y, w, h);
    const s1 = this.scroll * 0.2, s2 = this.scroll * 0.6, s3 = this.scroll * 1.6;
    for (let i = -1; i < 4; i++) Art.cloud(c, x + ((i * 260 - s1 * 0.5) % 1040 + 1040) % 1040 - 200, y + 60 + (i % 2) * 30, 0.5);
    c.fillStyle = '#8fb8a8';
    for (let i = -1; i < 6; i++) { const hx = x + ((i * 220 - s1) % 1320 + 1320) % 1320 - 200; c.beginPath(); c.ellipse(hx, y + 230, 180, 90, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#5a9a4a';
    for (let i = -1; i < 7; i++) { const hx = x + ((i * 180 - s2) % 1260 + 1260) % 1260 - 200; c.beginPath(); c.ellipse(hx, y + 280, 150, 70, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) {
      const tx = x + ((i * 140 - s3) % 1260 + 1260) % 1260 - 120;
      c.fillStyle = '#5a3a20'; c.fillRect(tx - 4, y + 240, 8, 40);
      Art.circle(c, tx, y + 230, 26, '#2f6a2a');
    }
    c.restore();
    Art.rr(c, x, y, w, h, 30); c.lineWidth = 16; c.strokeStyle = '#5a3418'; c.stroke();
    c.lineWidth = 4; c.strokeStyle = '#c9a336'; c.stroke();
  },
  draw(c) {
    G.drawBg(c, 'cabin', c2 => this.bg(c2));
    this.drawWindow(c);
    // stolek
    Art.rr(c, 520, 452, 240, 22, 6); c.fillStyle = '#6b3a1f'; c.fill(); c.strokeStyle = '#3a1a0a'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#4a2a14'; c.fillRect(630, 474, 20, 160);
    // krabice žabek
    Art.rr(c, 600, 400, 90, 54, 6); c.fillStyle = '#5a2a7a'; c.fill(); c.strokeStyle = '#f4c430'; c.lineWidth = 3; c.stroke();
    Art.star(c, 645, 427, 14, '#f4c430');
    // Harry a Ron sedí
    Art.kid(c, 'harry', 300, 606, 1.08, { expr: this.harryE, talk: G.talking('harry'), noShadow: true, lookX: 0.6 });
    Art.kid(c, 'ron', 980, 606, 1.08, { expr: this.ronE, talk: G.talking('ron'), noShadow: true, lookX: -0.6, armR: this.ronE === 'happy' ? -0.8 : 1.2 });
    // přední hrana sedadel
    for (const x0 of [0, 800]) { Art.rr(c, x0 + 10, 590, 480, 56, 18); c.fillStyle = '#b8262c'; c.fill(); c.strokeStyle = '#5a0e12'; c.lineWidth = 4; c.stroke(); }
    // ropucha
    if (this.toad) {
      const T = this.toad;
      if (!T.found) {
        const peek = (Math.sin(T.t * 2.2) + 1) / 2;
        Art.glow(c, T.x, T.y - 20, 50 + peek * 20, '200,255,150', 0.2 + peek * 0.2);
        c.save(); c.beginPath(); c.rect(T.x - 70, T.y - 120, 140, 120 - 2); c.clip();
        Art.frog(c, T.x, T.y + 34 - peek * 30, 1.2, { choc: false });
        c.restore();
      } else Art.frog(c, T.x, T.y, 1.1, { choc: false });
    }
    // Hermiona
    Art.kid(c, 'hermiona', this.herm.x, 700, 1.12, { walk: this.herm.walking ? this.herm.walk : undefined, talk: G.talking('hermiona'), expr: this.toad && this.toad.found ? 'happy' : 'smile', lookX: 0.5 });
    // žabky
    for (const f of this.frogs) {
      if (f.state === 'caught') continue;
      const k = f.state === 'jump' ? clamp(f.t / f.dur, 0, 1) : 0;
      Art.frog(c, f.x, f.y, f.s, { choc: true, flip: f.flip, jump: f.state === 'jump' ? Math.sin(k * Math.PI) : 0 });
    }
    for (const f of this.frogs) if (f.state === 'caught') Art.frog(c, f.x, f.y, f.s, { choc: true });
    // počítadlo
    if (this.phase === 'frogs' || this.caught > 0 && this.phase !== 'toad' && this.phase !== 'herm') {
      for (let i = 0; i < this.goal; i++) {
        const x = W / 2 + (i - (this.goal - 1) / 2) * 70, y = 150 + 2, got = i < this.caught;
        if (G.sub) continue;
        c.globalAlpha = got ? 1 : 0.35;
        Art.frog(c, x, y + 20, 0.8, { choc: true });
        c.globalAlpha = 1;
      }
    }
  },
  down(p) {
    if (this.phase === 'frogs') {
      let best = null, bd = 80;
      for (const f of this.frogs) {
        if (f.state === 'caught' || f.t < 0) continue;
        const d = dist(p.x, p.y, f.x, f.y - 20); if (d < bd) { bd = d; best = f; }
      }
      if (best) {
        best.state = 'caught'; this.caught++;
        Sound.pop(); G.sparkle(best.x, best.y - 20, 14);
        G.textPart(best.x, best.y - 70, this.caught + '', '#ffe08a', 40);
        G.tween(best, { x: 645, y: 430, s: 0.3 }, 0.5, 'in').then(() => { best.state = 'gone'; });
      }
    } else if (this.phase === 'toad' && this.toad && !this.toad.found) {
      if (dist(p.x, p.y, this.toad.x, this.toad.y - 20) < 95) {
        this.toad.found = true; G.sparkle(this.toad.x, this.toad.y - 20, 24); Sound.croak();
      } else if (G.t - this.lastMiss > 3) {
        this.lastMiss = G.t; Sound.wrong();
        G.say('Tady není. Poslouchej, kde kváká!', 'hermiona');
      }
    }
  }
};

// ============================================================
//  3) MOUDRÝ KLOBOUK
// ============================================================
const HALL = {
  bg(c, festive) {
    const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#0b0f33'); g.addColorStop(1, '#2a2d6a');
    c.fillStyle = g; c.fillRect(0, 0, W, 300);
    BG.stars(c, 160, 0, 260, 13);
    c.fillStyle = 'rgba(180,190,255,.08)'; c.beginPath(); c.ellipse(500, 120, 300, 40, -0.2, 0, TAU); c.fill();
    BG.stoneWall(c, 0, 250, W, 560, '#4a3f52', '#3a3142', 80, 40);
    c.fillStyle = '#2e2636'; c.fillRect(0, 240, W, 18);
    for (const x of [70, 330, 860, 1120]) BG.archWindow(c, x, 270, 90, 230, '#3a4a8a', '#6a5aa0');
    // prapory
    const cols = festive ? [['#a4161a', '#f4c430'], ['#a4161a', '#f4c430'], ['#a4161a', '#f4c430'], ['#a4161a', '#f4c430']]
      : [['#a4161a', '#f4c430'], ['#1a6a3a', '#c8ccd2'], ['#1a3a8a', '#c98b4a'], ['#e0b020', '#222']];
    [210, 470, 760, 1010].forEach((x, i) => {
      const [a, b] = cols[i];
      c.fillStyle = a; c.beginPath(); c.moveTo(x, 250); c.lineTo(x + 76, 250); c.lineTo(x + 76, 420); c.lineTo(x + 38, 392); c.lineTo(x, 420); c.closePath(); c.fill();
      c.strokeStyle = b; c.lineWidth = 5; c.stroke();
      if (i === 0 || festive) { c.save(); c.translate(x + 38, 318); c.scale(0.4, 0.4); Art.shield(c, 0, 0, 1); c.restore(); }
      else { Art.circle(c, x + 38, 318, 22, b); }
    });
    // učitelský stůl
    Art.dumbledore(c, 640, 520, 0.5, {});
    Art.rr(c, 330, 452, 620, 26, 4); c.fillStyle = '#5a3418'; c.fill();
    c.fillStyle = festive ? '#a4161a' : '#3a2a5a'; c.fillRect(340, 478, 600, 60);
    c.fillStyle = '#f4c430'; for (let x = 360; x < 930; x += 50) { Art.circle(c, x, 448, 6, '#f4c430'); }
    // podlaha
    const fg = c.createLinearGradient(0, 540, 0, H); fg.addColorStop(0, '#3a3036'); fg.addColorStop(1, '#241e24');
    c.fillStyle = fg; c.fillRect(0, 538, W, 182);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2;
    for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(640 + i * 60, 538); c.lineTo(640 + i * 200, H); c.stroke(); }
    // dlouhé stoly
    for (const [x0, x1] of [[20, 230], [1050, 1260]]) {
      c.fillStyle = '#6b3e1f';
      c.beginPath(); c.moveTo(x0 + (x0 < 640 ? 60 : 0), 560); c.lineTo(x1 - (x0 < 640 ? 0 : 60), 560); c.lineTo(x1 + (x0 < 640 ? -40 : 60), H); c.lineTo(x0 - (x0 < 640 ? 60 : -40), H); c.closePath(); c.fill();
      c.fillStyle = '#f4c430'; for (let k = 0; k < 4; k++) Art.circle(c, (x0 + x1) / 2 + (k - 1.5) * 40 * (1 + k * 0.1), 590 + k * 34, 7 + k, '#f4c430');
    }
  },
  candles(c, n = 22) {
    Art.seed(55);
    for (let i = 0; i < n; i++) { const x = 40 + Art.rnd() * 1200, y = 60 + Art.rnd() * 160; Art.candle(c, x, y, 0.55 + Art.rnd() * 0.3, i * 1.7); }
  },
  stool(c, x, y) {
    c.strokeStyle = '#3a2010'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 38, y); c.lineTo(x - 50, y + 90); c.moveTo(x + 38, y); c.lineTo(x + 50, y + 90); c.moveTo(x, y + 6); c.lineTo(x, y + 92); c.stroke();
    Art.ell(c, x, y, 64, 16, 0, '#7a4a22', '#3a2010', 3);
  }
};

Scenes.klobouk = {
  level: LV('klobouk'), subPos: 'bottom',
  enter() {
    this.t = 0;
    this.kids = [
      { who: 'hermiona', x: 120, y: 690, expr: 'smile', walking: false, w: 0 },
      { who: 'ron', x: 250, y: 690, expr: 'smile', walking: false, w: 0 },
      { who: 'harry', x: 380, y: 690, expr: 'smile', walking: false, w: 0 },
    ];
    this.hat = { x: 640, y: 548, s: 0.6, wiggle: false, glow: false, onHead: -1 };
    this.tapped = false; this.waitTap = false; this.banner = 0; this.flash = 0;
    this.script();
  },
  async walkTo(K, x) {
    K.walking = true;
    await G.tween(K, { x }, Math.abs(K.x - x) / 260 + 0.2, 'inOut');
    K.walking = false;
  },
  async sort(i, lines, first) {
    const K = this.kids[i];
    await this.walkTo(K, 640);
    K.y = 640;
    this.hat.onHead = i;
    Sound.swoop();
    await G.tween(this.hat, { x: 640, y: 640 - 150 * 1.0 - 34, s: 0.56 }, 0.8, 'inOut');
    this.hat.glow = true;
    await G.say(first ? 'Ťukni na Moudrý klobouk!' : 'Ťukni na klobouk!');
    this.waitTap = true;
    await G.until(() => this.tapped);
    this.tapped = false; this.waitTap = false; this.hat.glow = false; this.hat.wiggle = true;
    for (const [who, txt] of lines) await G.say(txt, who);
    await this.nebelvir();
    this.hat.wiggle = false; this.hat.onHead = -1;
    G.tween(this.hat, { x: 640, y: 548, s: 0.6 }, 0.6, 'inOut');
    K.y = 690; K.expr = 'happy';
    await this.walkTo(K, [870, 1000, 1130][i]);
  },
  async nebelvir() {
    this.flash = 1; G.tween(this, { flash: 0 }, 1.2, 'out');
    G.confetti(80); Sound.cheer(); Sound.chime();
    G.sparkle(this.hat.x, this.hat.y - 60, 30);
    await G.say('NEBELVÍR!', 'klobouk', { speak: 'Nebelvír!' });
  },
  async script() {
    await G.wait(0.5);
    await G.say('Vítej ve Velké síni v Bradavicích!');
    await G.say('Moudrý klobouk rozdělí žáky do kolejí.');
    await this.sort(0, [['klobouk', 'Hmm... ty jsi moc chytrá! Tak to bude...']], true);
    await this.sort(1, [['klobouk', 'Ha! Další Weasley! Tebe znám, to je jasné...']], false);
    await this.sort(2, [['harry', 'Jen ne Zmijozel... jen ne Zmijozel...'], ['klobouk', 'Ne Zmijozel? Dobře tedy...']], false);
    await G.say('A teď ty, ' + PLAYER5 + '! Ťukni na klobouk!');
    this.hat.glow = true; this.waitTap = true;
    await G.until(() => this.tapped);
    this.hat.glow = false; this.waitTap = false; this.hat.wiggle = true;
    await G.say('Hmm... vidím odvážné srdce a velkou fantazii...', 'klobouk');
    this.banner = 0.001;
    G.tween(this, { banner: 1 }, 0.6, 'back');
    await this.nebelvir();
    this.hat.wiggle = false;
    for (const K of this.kids) K.expr = 'happy';
    await G.say('Hurá! ' + PLAYER + ' je v Nebelvíru s námi!', 'ron');
    G.win(LV('klobouk'));
  },
  update(dt) { this.t += dt; for (const K of this.kids) if (K.walking) K.w += dt * 12; },
  draw(c) {
    G.drawBg(c, 'hall', c2 => HALL.bg(c2, false));
    HALL.candles(c);
    if (this.flash > 0) { c.fillStyle = `rgba(200,30,30,${this.flash * 0.3})`; c.fillRect(0, 0, W, H); }
    // děti v pořadí podle y
    const order = this.kids.map((K, i) => i).sort((a, b) => this.kids[a].y - this.kids[b].y);
    for (const i of order) {
      const K = this.kids[i];
      if (this.hat.onHead === i) continue;
      const cheer = K.expr === 'happy' && !K.walking ? Math.abs(Math.sin(this.t * 5 + i)) * 12 : 0;
      Art.kid(c, K.who, K.x, K.y, 1.0, { walk: K.walking ? K.w : undefined, expr: K.expr, talk: G.talking(K.who), jump: cheer, armL: cheer ? -2.3 : undefined, armR: cheer ? -0.8 : undefined, scarf: K.expr === 'happy' });
    }
    if (this.hat.onHead >= 0) {
      const K = this.kids[this.hat.onHead];
      Art.kid(c, K.who, K.x, K.y, 1.0, { expr: this.hat.wiggle ? 'wow' : 'smile', talk: G.talking(K.who), lookY: -1 });
    }
    HALL.stool(c, 640, 560);
    if (this.hat.onHead >= 0) {
      // znovu nakreslit dítě nad stoličkou (sedí za ní)
    }
    const H0 = this.hat;
    if (H0.glow) Art.glow(c, H0.x, H0.y - 60, 140 + Math.sin(this.t * 5) * 15, '255,230,140', 0.55);
    const rot = H0.wiggle ? Math.sin(this.t * 9) * 0.1 : 0;
    Art.hat(c, H0.x, H0.y, H0.s, { rot, talk: G.talking('klobouk') });
    if (this.banner > 0) {
      c.save(); c.translate(W / 2, 150); c.scale(this.banner, this.banner);
      Art.rr(c, -330, -60, 660, 120, 24); c.fillStyle = '#a4161a'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#f4c430'; c.stroke();
      G.text(c, PLAYER + ' – NEBELVÍR!', 0, 4, { size: 56, font: TFONT, color: '#ffe9a8', stroke: '#5a0a0a', sw: 8 });
      c.restore();
    }
  },
  down(p) {
    if (!this.waitTap) return;
    if (dist(p.x, p.y, this.hat.x, this.hat.y - 60) < 130) {
      this.tapped = true; Sound.magic(); G.sparkle(this.hat.x, this.hat.y - 70, 24);
    }
  }
};
