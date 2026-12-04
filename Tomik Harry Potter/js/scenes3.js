'use strict';
// ============================================================
//  SCÉNY 3: Chloupek, Ďáblovo osidlo, létající klíče, zrcadlo, finále
// ============================================================

// ============================================================
//  7) CHLOUPEK – zahraj ukolébavku
// ============================================================
Scenes.chloupek = {
  level: LV('chloupek'), subPos: 'top',
  HX: 640, HY: 706, HS: 0.9,
  enter() {
    this.t = 0;
    this.heads = [{ sleep: 0, growl: 0 }, { sleep: 0, growl: 0 }, { sleep: 0, growl: 0 }];
    this.glow = [0, 0, 0, 0]; this.vib = [0, 0, 0, 0];
    this.input = false; this.seq = []; this.pos = 0; this.result = null; this.hintOn = false;
    this.trap = 0; this.zT = 0; this.allSleep = false; this.cur = 0;
    this.script();
  },
  pluck(i) {
    Sound.harp(i); this.glow[i] = 1; this.vib[i] = 1;
    const x = this.HX + Art.HARP_X[i] * this.HS;
    G.part({ type: 'text', txt: pick(['♪', '♫']), x, y: this.HY - 250, vx: rand(-30, 30), vy: -70, life: 1.4, size: 40, color: Art.HARP_COL[i] });
  },
  async playSeq() {
    this.input = false;
    await G.wait(0.5);
    for (const s of this.seq) { this.pluck(s); await G.wait(0.8); }
    this.pos = 0; this.result = null; this.input = true;
  },
  genSeq(n) {
    const s = [];
    while (s.length < n) { const v = randi(0, 3); if (v !== s[s.length - 1]) s.push(v); }
    return s;
  },
  async script() {
    await G.wait(0.5);
    Sound.growl();
    this.heads.forEach(h => { h.growl = 1; G.tween(h, { growl: 0 }, 1.5, 'in'); });
    await G.say('Tohle je Chloupek. Obrovský pes se třemi hlavami!');
    await G.say('Když slyší hudbu, usne!', 'hermiona');
    await G.say('Zahraj mu ukolébavku. Poslouchej harfu a pak ťukni na stejné struny.');
    const lens = [2, 3, 4];
    for (let r = 0; r < 3; r++) {
      this.cur = r;
      this.seq = this.genSeq(lens[r]);
      let mistakes = 0;
      for (;;) {
        await G.say('Poslouchej...');
        await this.playSeq();
        G.say('Teď ty!');
        await G.until(() => this.result !== null);
        if (this.result) break;
        mistakes++;
        Sound.growl();
        const h = this.heads[r]; h.growl = 1; G.tween(h, { growl: 0 }, 1.2, 'in');
        await G.say(mistakes >= 2 ? 'Nevadí! Pomůžu ti – svítící struna je ta správná.' : 'Ups! Poslouchej ještě jednou.');
        if (mistakes >= 2) this.hintOn = true;
      }
      this.hintOn = false; this.input = false;
      Sound.chime();
      await G.wait(0.4);
      Sound.yawn();
      await G.tween(this.heads[r], { sleep: 1 }, 1.4, 'inOut');
      Sound.snore();
      await G.say(['Jedna hlava usnula!', 'Druhá hlava spí!', 'Všechny tři hlavy spí!'][r]);
    }
    this.allSleep = true;
    Sound.creak();
    await G.tween(this, { trap: 1 }, 1.2, 'inOut');
    await G.say('Psst! Chloupek spí. Rychle dolů padacími dveřmi!', 'harry');
    G.win(LV('chloupek'));
  },
  update(dt) {
    this.t += dt;
    for (let i = 0; i < 4; i++) { this.glow[i] = Math.max(0, this.glow[i] - dt * 1.6); this.vib[i] = Math.max(0, this.vib[i] - dt * 1.4); }
    this.zT -= dt;
    if (this.zT <= 0) {
      this.zT = 0.9;
      this.heads.forEach(h => { if (h.sleep > 0.8 && h._x) G.textPart(h._x + 40, h._y - 40, 'Z', '#e8e8ff', 30 + rand(0, 10), -40, 1.8); });
      if (this.allSleep && Math.random() < 0.5) Sound.snore();
    }
  },
  bg(c) {
    BG.stoneWall(c, 0, 0, W, 520, '#4a4048', '#352d34', 90, 45);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, 520);
    const fg = c.createLinearGradient(0, 500, 0, H); fg.addColorStop(0, '#4a3424'); fg.addColorStop(1, '#2a1c12');
    c.fillStyle = fg; c.fillRect(0, 500, W, 220);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
    for (let y = 530; y < H; y += 36) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  },
  draw(c) {
    G.drawBg(c, 'chloupek', c2 => this.bg(c2));
    Art.torch(c, 230, 270, 1, 0); Art.torch(c, 1050, 270, 1, 2);
    // padací dveře
    c.save(); c.translate(1030, 560);
    Art.rr(c, -80, -26, 160, 52, 6); c.fillStyle = '#1a1008'; c.fill();
    if (this.trap > 0) Art.glow(c, 0, 0, 120 * this.trap, '255,220,140', 0.5 * this.trap);
    c.scale(1, 1 - this.trap * 0.85);
    Art.rr(c, -80, -26, 160, 52, 6); c.fillStyle = '#6b4220'; c.fill(); c.strokeStyle = '#3a2010'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(-40, -26); c.lineTo(-40, 26); c.moveTo(0, -26); c.lineTo(0, 26); c.moveTo(40, -26); c.lineTo(40, 26); c.stroke();
    Art.circle(c, 60, 0, 8, null, '#c9a336', 3);
    c.restore();
    Art.fluffy(c, 640, 500, 0.75, { heads: this.heads });
    // děti
    Art.kid(c, 'harry', 110, 700, 0.9, { expr: this.allSleep ? 'happy' : 'scared', talk: G.talking('harry'), lookX: 1, wand: true, armR: -0.3 });
    Art.kid(c, 'ron', 250, 712, 0.9, { expr: this.allSleep ? 'happy' : 'scared', lookX: 1, lookY: -1 });
    Art.kid(c, 'hermiona', 1170, 700, 0.9, { expr: this.allSleep ? 'happy' : 'smile', talk: G.talking('hermiona'), lookX: -1, flip: true });
    const hint = this.hintOn && this.input ? this.seq[this.pos] : undefined;
    Art.harp(c, this.HX, this.HY, this.HS, { glow: this.glow, vib: this.vib, hint });
    // ukazatel pořadí
    if (this.input && !G.sub) {
      for (let i = 0; i < this.seq.length; i++) {
        const x = W / 2 + (i - (this.seq.length - 1) / 2) * 50;
        Art.circle(c, x, 60, 15, i < this.pos ? '#ffd84a' : 'rgba(255,255,255,.25)', '#fff', 2);
      }
    }
  },
  down(p) {
    if (!this.input) return;
    if (p.y < this.HY - 270) return;
    let best = -1, bd = 56;
    Art.HARP_X.forEach((sx, i) => { const d = Math.abs(p.x - (this.HX + sx * this.HS)); if (d < bd) { bd = d; best = i; } });
    if (best < 0) return;
    this.pluck(best);
    if (this.seq[this.pos] === best) {
      this.pos++;
      G.sparkle(this.HX + Art.HARP_X[best] * this.HS, this.HY - 130, 10);
      if (this.pos >= this.seq.length) { this.input = false; this.result = true; }
    } else {
      this.input = false; this.result = false; Sound.wrong();
    }
  }
};

// ============================================================
//  8) ĎÁBLOVO OSIDLO – posviť na úponky
// ============================================================
Scenes.osidlo = {
  level: LV('osidlo'), subPos: 'top',
  enter() {
    this.t = 0; this.phase = 'intro'; this.free = false; this.lastSizzle = 0; this.said50 = false;
    this.vines = []; this.total = 0; this.dead = 0;
    this.light = { x: W / 2, y: H / 2, on: false };
    this.genVines();
    this.script();
  },
  genVines() {
    const cx = 640, cy = 540;
    for (let i = 0; i < 16; i++) {
      const side = i % 4;
      let p0;
      if (side === 0) p0 = [rand(380, 900), 760];
      else if (side === 1) p0 = [rand(-60, 160), rand(320, 720)];
      else if (side === 2) p0 = [rand(1120, 1340), rand(320, 720)];
      else p0 = [rand(380, 900), rand(260, 300)];
      const p1 = [cx + rand(-100, 100), cy + rand(-130, 110)];
      const p2 = [cx + rand(-160, 160), cy + rand(-170, 140)];
      const pts = [];
      const N = 26, ph = rand(0, TAU);
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        let x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
        let y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
        x += Math.sin(t * 9 + ph) * 18; y += Math.cos(t * 7 + ph) * 12;
        pts.push({ x, y, hp: 1 });
      }
      this.vines.push({ pts, w: rand(11, 17), ph });
      this.total += pts.length;
    }
  },
  async script() {
    await G.wait(0.5);
    await G.say('Ouha! Ron se zamotal do Ďáblova osidla!');
    await G.say('Pomoc! Ono mě to drží!', 'ron');
    await G.say('Ďáblovo osidlo nemá rádo světlo! Lumos Solem!', 'hermiona');
    this.phase = 'play';
    await G.say('Posviť na zelené šlahouny! Jezdi prstem a světlo je spálí.');
    await G.until(() => this.dead / this.total > 0.86);
    this.phase = 'end';
    for (const v of this.vines) for (const p of v.pts) if (p.hp > 0) p.auto = true;
    Sound.magic();
    await G.wait(1.0);
    this.free = true;
    await G.say('Uff! Jsem volný! Díky, ' + PLAYER5 + '!', 'ron');
    await G.say('Světlo je nejlepší kouzlo!', 'hermiona');
    G.win(LV('osidlo'));
  },
  update(dt) {
    this.t += dt;
    const P = G.ptr;
    this.light.on = this.phase === 'play' && (P.down || (P.type === 'mouse' && P.seen));
    if (this.light.on) { this.light.x = P.x; this.light.y = P.y; }
    let dead = 0;
    for (const v of this.vines) for (const p of v.pts) {
      if (p.hp > 0) {
        if (p.auto) p.hp -= dt * rand(1, 3);
        else if (this.light.on && dist(p.x, p.y, this.light.x, this.light.y) < 100) p.hp -= dt * 2.6;
        if (p.hp <= 0) {
          p.hp = 0;
          G.part({ type: 'leaf', x: p.x, y: p.y, vx: rand(-60, 60), vy: rand(-80, 0), g: 300, life: 1.2, size: rand(6, 10), rot: rand(0, TAU), vr: rand(-6, 6), color: pick(['#6a7a2a', '#8a6a2a', '#4a6a2a']) });
          if (G.t - this.lastSizzle > 0.12) { this.lastSizzle = G.t; Sound.sizzle(); }
        }
      }
      if (p.hp <= 0) dead++;
    }
    this.dead = dead;
    if (!this.said50 && this.phase === 'play' && dead / this.total > 0.45) { this.said50 = true; G.say('Už to povoluje!', 'ron'); }
  },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2a1a'); g.addColorStop(1, '#0b120a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    Art.seed(19);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${40 + Art.rnd() * 30},${50 + Art.rnd() * 30},${30 + Art.rnd() * 20},.6)`; c.beginPath(); c.ellipse(Art.rnd() * W, Art.rnd() * H, 40 + Art.rnd() * 90, 30 + Art.rnd() * 60, Art.rnd() * 3, 0, TAU); c.fill(); }
    // světlo shora
    c.fillStyle = 'rgba(200,230,180,.08)'; c.beginPath(); c.moveTo(560, 0); c.lineTo(720, 0); c.lineTo(820, H); c.lineTo(460, H); c.closePath(); c.fill();
    // šlahouny v pozadí
    c.strokeStyle = '#1f3a18'; c.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
      c.lineWidth = 6 + Art.rnd() * 8; c.beginPath();
      const x0 = Art.rnd() * W; c.moveTo(x0, H + 20);
      c.bezierCurveTo(x0 + (Art.rnd() - 0.5) * 400, 400, x0 + (Art.rnd() - 0.5) * 400, 200, x0 + (Art.rnd() - 0.5) * 300, -20);
      c.stroke();
    }
  },
  draw(c) {
    G.drawBg(c, 'osidlo', c2 => this.bg(c2));
    Art.kid(c, 'harry', 190, 700, 1.0, { wand: true, armR: -0.5, expr: this.free ? 'happy' : 'wow', lookX: 1, talk: G.talking('harry') });
    const ronY = this.free ? 690 : 650;
    const st = this.free ? { expr: 'happy', armL: -2.3, armR: -0.8, jump: Math.abs(Math.sin(this.t * 6)) * 14 }
      : { expr: 'scared', armL: -2.2 + Math.sin(this.t * 7) * 0.3, armR: -0.9 + Math.sin(this.t * 6 + 1) * 0.3 };
    Art.kid(c, 'ron', 640, ronY, 1.1, Object.assign(st, { talk: G.talking('ron') }));
    const herm = Art.kid(c, 'hermiona', 1090, 700, 1.0, { wand: true, flip: true, armR: -0.5, glow: 1, expr: this.free ? 'happy' : 'smile', talk: G.talking('hermiona') });
    // úponky
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const v of this.vines) {
      const P = v.pts;
      const sw = k => Math.sin(this.t * 1.6 + v.ph + k * 0.35) * 5;
      for (const pass of [0, 1]) {
        for (let k = 1; k < P.length; k++) {
          const a = P[k - 1], b = P[k];
          if (a.hp <= 0 || b.hp <= 0) continue;
          const hp = Math.min(a.hp, b.hp);
          c.lineWidth = (v.w * (0.4 + 0.6 * hp)) + (pass ? 0 : 5);
          c.strokeStyle = pass ? (hp > 0.6 ? '#3f8a2e' : hp > 0.3 ? '#7a8a2a' : '#8a6a2a') : '#12260e';
          c.beginPath(); c.moveTo(a.x + sw(k - 1) * a.hp, a.y); c.lineTo(b.x + sw(k) * b.hp, b.y); c.stroke();
        }
      }
      for (let k = 2; k < P.length; k += 3) {
        const p = P[k]; if (p.hp <= 0.3) continue;
        Art.vineLeaf(c, p.x + sw(k), p.y, 0.9 * p.hp, v.ph + k + Math.sin(this.t * 2 + k) * 0.2, p.hp > 0.6 ? '#4fa03a' : '#8a8a2a');
      }
    }
    // světlo
    if (this.light.on) {
      const L = this.light;
      c.save(); c.globalCompositeOperation = 'lighter';
      if (herm.tip) {
        c.fillStyle = 'rgba(255,240,180,.12)';
        const a = Math.atan2(L.y - herm.tip.y, L.x - herm.tip.x) + Math.PI / 2;
        c.beginPath(); c.moveTo(herm.tip.x, herm.tip.y);
        c.lineTo(L.x + Math.cos(a) * 80, L.y + Math.sin(a) * 80); c.lineTo(L.x - Math.cos(a) * 80, L.y - Math.sin(a) * 80); c.closePath(); c.fill();
      }
      Art.glow(c, L.x, L.y, 170, '255,230,150', 0.55);
      Art.glow(c, L.x, L.y, 70, '255,255,230', 0.8);
      c.restore();
      Art.star(c, L.x, L.y, 16 + Math.sin(this.t * 10) * 3, '#fffbe0', null, this.t);
    }
    // ukazatel
    if (this.phase === 'play' && !G.sub) {
      const k = clamp(this.dead / this.total / 0.86, 0, 1);
      Art.rr(c, W / 2 - 200, 44, 400, 26, 13); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
      Art.rr(c, W / 2 - 196, 48, 392 * k, 18, 9); c.fillStyle = '#ffd84a'; c.fill();
      Art.star(c, W / 2 + 214, 57, 18, k >= 1 ? '#ffd84a' : 'rgba(255,255,255,.4)', '#8a5a10');
    }
  },
};

// ============================================================
//  9) LÉTAJÍCÍ KLÍČE
// ============================================================
const KEYCOL = [
  { c: '#2f7de1', n: 'modrými' }, { c: '#e23b3b', n: 'červenými' }, { c: '#3cb043', n: 'zelenými' },
  { c: '#f2c230', n: 'žlutými' }, { c: '#9b59d0', n: 'fialovými' }, { c: '#f5f5f5', n: 'bílými' }, { c: '#f08a24', n: 'oranžovými' },
];
Scenes.klice = {
  level: LV('klice'), subPos: 'top',
  LOCKS: [[1165, 300], [1165, 420], [1165, 540]],
  enter() {
    this.t = 0; this.round = -1; this.keys = []; this.locks = [false, false, false]; this.door = 0; this.lastWrong = 0;
    this.found = false;
    for (let i = 0; i < 13; i++) this.keys.push(this.makeKey(false));
    this.script();
  },
  makeKey(target) {
    return {
      x: rand(200, 980), y: rand(150, 580), a: rand(0, TAU), sp: target ? 70 : rand(100, 150),
      flap: rand(0, TAU), ph: rand(0, TAU), s: target ? 1.55 : rand(0.95, 1.15),
      metal: target ? 'old' : pick(['gold', 'silver', 'bronze', 'gold']), wing: '#fff', target, state: 'fly', bent: target, rot: 0, dash: 0
    };
  },
  setRound(r) {
    this.round = r;
    const tc = KEYCOL[r].c;
    const others = KEYCOL.filter(k => k.c !== tc);
    for (const k of this.keys) if (!k.target) k.wing = pick(others).c;
    const t = this.makeKey(true); t.wing = tc; t.x = rand(300, 900); t.y = -60;
    this.keys.push(t);
    this.found = false;
  },
  async script() {
    await G.wait(0.5);
    await G.say('Tohle jsou létající klíče! Jen jeden z nich odemkne zámek.');
    for (let r = 0; r < 3; r++) {
      this.setRound(r);
      await G.say('Najdi velký klíč s ' + KEYCOL[r].n + ' křídly! Ťukni na něj.', 'harry');
      await G.until(() => this.found);
      this.foundKey.state = 'toLock';
      const [lx, ly] = this.LOCKS[r];
      await G.tween(this.foundKey, { x: lx - 30, y: ly, s: 1.1, rot: 0 }, 0.9, 'inOut');
      this.foundKey.state = 'inLock';
      await G.tween(this.foundKey, { rot: Math.PI / 2 }, 0.4, 'inOut');
      Sound.unlock(); this.locks[r] = true; G.sparkle(lx, ly, 24);
      await G.wait(0.3);
      this.keys = this.keys.filter(k => k !== this.foundKey);
      await G.say(['Výborně! První zámek je odemčený!', 'Super! Druhý zámek!', 'Hurá! Všechny zámky jsou odemčené!'][r]);
    }
    Sound.creak();
    for (const k of this.keys) { k.sp *= 1.5; }
    await G.tween(this, { door: 1 }, 1.2, 'inOut');
    await G.say('Dveře jsou otevřené! Jdeme dál!', 'harry');
    G.win(LV('klice'));
  },
  update(dt) {
    this.t += dt;
    for (const k of this.keys) {
      k.flap += dt * (k.target ? 14 : 20);
      if (k.state !== 'fly') continue;
      k.a += Math.sin(this.t * 1.3 + k.ph) * dt * 2.2;
      const sp = k.sp * (1 + k.dash * 2.5);
      k.dash = Math.max(0, k.dash - dt * 1.5);
      k.x += Math.cos(k.a) * sp * dt; k.y += Math.sin(k.a) * sp * dt;
      if (k.x < 150) { k.a = Math.PI - k.a; k.x = 150; } if (k.x > 1010) { k.a = Math.PI - k.a; k.x = 1010; }
      if (k.y < 140) { k.a = -k.a; k.y = 140; } if (k.y > 600) { k.a = -k.a; k.y = 600; }
      if (k.target && k.y < 140) k.y += dt * 120;
      k.rot =Math.sin(this.t * 2 + k.ph) * 0.15;
    }
  },
  bg(c) {
    BG.stoneWall(c, 0, 0, W, 640, '#5a5260', '#463e4c', 90, 45);
    const lg = c.createLinearGradient(0, 0, 0, 640); lg.addColorStop(0, 'rgba(255,240,200,.25)'); lg.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = lg;
    for (const x of [300, 700]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 120, 0); c.lineTo(x + 260, 640); c.lineTo(x - 60, 640); c.closePath(); c.fill(); }
    c.fillStyle = '#3a3036'; c.fillRect(0, 640, W, 80);
    // rám dveří
    c.fillStyle = '#2a2228'; c.fillRect(1070, 160, 200, 490);
    c.beginPath(); c.arc(1170, 170, 100, Math.PI, 0); c.fill();
  },
  draw(c) {
    G.drawBg(c, 'klice', c2 => this.bg(c2));
    // dveře
    const dx = 1085, dy = 170, dw = 170, dh = 470;
    if (this.door > 0) { c.save(); c.beginPath(); c.rect(dx, dy - 90, dw, dh + 90); c.clip(); Art.glow(c, 1170, 400, 300, '255,240,190', this.door); c.restore(); }
    c.save(); c.translate(dx, 0); c.scale(1 - this.door * 0.9, 1);
    c.fillStyle = '#7a4a22'; c.beginPath(); c.moveTo(0, dy + dh); c.lineTo(0, dy); c.arc(dw / 2, dy, dw / 2, Math.PI, 0); c.lineTo(dw, dy + dh); c.closePath(); c.fill();
    c.strokeStyle = '#4a2a12'; c.lineWidth = 4; c.stroke();
    for (let x = 30; x < dw; x += 34) { c.beginPath(); c.moveTo(x, dy - 60); c.lineTo(x, dy + dh); c.stroke(); }
    c.fillStyle = '#3a3a3a'; c.fillRect(0, dy + 60, dw, 12); c.fillRect(0, dy + dh - 80, dw, 12);
    c.restore();
    if (this.door < 0.5) {
      this.LOCKS.forEach(([lx, ly], i) => {
        const open = this.locks[i];
        const col = KEYCOL[i].c;
        Art.circle(c, lx, ly, 34, open ? '#f4c430' : '#2a2a2a', col, 7);
        if (this.round === i && !open) Art.glow(c, lx, ly, 60 + Math.sin(this.t * 5) * 6, Art.hexRgb(col), 0.5);
        if (!open) { Art.circle(c, lx, ly - 6, 7, '#000'); c.fillStyle = '#000'; c.beginPath(); c.moveTo(lx - 5, ly - 4); c.lineTo(lx + 5, ly - 4); c.lineTo(lx + 3, ly + 14); c.lineTo(lx - 3, ly + 14); c.closePath(); c.fill(); }
        else Art.star(c, lx, ly, 16, '#fff6b0');
      });
    }
    // hledaný klíč
    if (this.round >= 0 && this.round < 3 && !this.locks[this.round]) {
      c.save(); c.translate(150, 200);
      Art.rr(c, -80, -60, 160, 120, 18); c.fillStyle = 'rgba(251,240,210,.95)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#8a5a2b'; c.stroke();
      Art.key(c, 0, 10, 1.4, { wing: KEYCOL[this.round].c, metal: 'old', flap: this.t * 8, bent: true });
      G.text(c, '?', 58, -38, { size: 34, color: '#8a5a2b', weight: 800 });
      c.restore();
    }
    // Harry na koštěti
    Art.kid(c, 'harry', 130 + Math.sin(this.t * 1.2) * 10, 640, 0.85, { pose: 'broom', expr: 'smile', talk: G.talking('harry'), lookX: 1, lookY: -0.5 });
    for (const k of this.keys) {
      if (k.target && k.state === 'fly') Art.glow(c, k.x, k.y, 70, Art.hexRgb(k.wing), 0.35 + Math.sin(this.t * 4) * 0.1);
      Art.key(c, k.x, k.y, k.s, { wing: k.wing, metal: k.metal, flap: k.flap, bent: k.bent, rot: k.rot });
    }
  },
  down(p) {
    if (this.round < 0 || this.found) return;
    let best = null, bd = 1e9;
    for (const k of this.keys) {
      if (k.state !== 'fly') continue;
      const d = dist(p.x, p.y, k.x, k.y) / k.s;
      if (d < bd) { bd = d; best = k; }
    }
    if (!best) return;
    const tgt = this.keys.find(k => k.target && k.state === 'fly');
    if (tgt && dist(p.x, p.y, tgt.x, tgt.y) < 95) best = tgt;
    else if (bd > 60) return;
    if (best.target) {
      best.state = 'caught'; this.found = true; this.foundKey = best;
      Sound.chime(); G.sparkle(best.x, best.y, 24);
    } else {
      best.dash = 1; best.a += Math.PI; Sound.boing();
      if (G.t - this.lastWrong > 3.5) { this.lastWrong = G.t; G.say('Ten ne! Hledej ' + KEYCOL[this.round].n + ' křídla.', 'harry'); }
    }
  }
};

// ============================================================
//  10) ZRCADLO Z ERISEDU – Kámen mudrců
// ============================================================
Scenes.zrcadlo = {
  level: LV('zrcadlo'), subPos: 'top',
  MX: 780, MY: 668, MS: 0.85,
  enter() {
    this.t = 0;
    this.harry = { x: -120, walking: false, w: 0, expr: 'smile' };
    this.ref = { show: 0, stone: 0, sy: 0, wink: 0, pocket: 0 };
    this.ripple = 0; this.waitMirror = false; this.waitPocket = false; this.tapM = false; this.tapP = false;
    this.stone = null;
    this.script();
  },
  async script() {
    await G.wait(0.5);
    this.harry.walking = true;
    G.tween(this.harry, { x: 360 }, 2.0, 'out').then(() => { this.harry.walking = false; });
    await G.say('Harry našel kouzelné zrcadlo. Ukazuje to, co si nejvíc přeješ.');
    await G.until(() => !this.harry.walking);
    await G.say('Ťukni na zrcadlo!');
    this.waitMirror = true;
    await G.until(() => this.tapM);
    this.waitMirror = false;
    Sound.magic(); this.ripple = 1; G.tween(this, { ripple: 0 }, 2.0, 'out');
    await G.tween(this.ref, { show: 1 }, 1.0, 'inOut');
    await G.say('V zrcadle je Harry. A podívej, co drží!');
    Sound.shimmer();
    await G.tween(this.ref, { stone: 1 }, 1.0, 'back');
    await G.say('Kámen mudrců!');
    this.ref.wink = 1; G.tween(this.ref, { wink: 0 }, 0.6, 'in');
    await G.wait(0.5);
    await G.tween(this.ref, { pocket: 1 }, 1.0, 'inOut');
    Sound.pop();
    await G.say('Harry v zrcadle schoval kámen do kapsy. Ťukni Harrymu na kapsu!');
    this.waitPocket = true;
    await G.until(() => this.tapP);
    this.waitPocket = false;
    this.harry.expr = 'wow';
    const s = 1.2;
    this.stone = { x: this.harry.x + 22 * s, y: 690 - 52 * s, s: 0.3, glow: 1 };
    Sound.magic(); G.sparkle(this.stone.x, this.stone.y, 30);
    await G.tween(this.stone, { y: 330, s: 1.6 }, 1.4, 'out');
    this.harry.expr = 'happy';
    G.confetti(50);
    await G.say('Kámen mudrců! Mám ho!', 'harry');
    await G.say('Ale pozor! Harry tu není sám. Ze stínu někdo vychází...');
    G.win(LV('zrcadlo'), 'souboj');
  },
  update(dt) { this.t += dt; if (this.harry.walking) this.harry.w += dt * 11; },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1830'); g.addColorStop(1, '#0e0c1c');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    BG.stoneWall(c, 0, 0, W, 560, '#2a2638', '#1e1a2a', 90, 45);
    for (const x of [100, 1080]) BG.archWindow(c, x, 80, 110, 280, '#3a4a7a', '#22284a', '#141220');
    c.fillStyle = 'rgba(180,200,255,.07)';
    for (const x of [100, 1080]) { c.beginPath(); c.moveTo(x, 120); c.lineTo(x + 110, 120); c.lineTo(x + (x < 640 ? 360 : -140), 720); c.lineTo(x + (x < 640 ? 160 : -340), 720); c.closePath(); c.fill(); }
    c.fillStyle = '#1c1826'; c.fillRect(0, 560, W, 160);
    // zakrytý nábytek
    c.fillStyle = '#4a4660';
    c.beginPath(); c.moveTo(980, 600); c.quadraticCurveTo(990, 470, 1080, 460); c.quadraticCurveTo(1170, 470, 1180, 600); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(30, 610); c.quadraticCurveTo(40, 520, 120, 510); c.quadraticCurveTo(190, 500, 220, 610); c.closePath(); c.fill();
  },
  draw(c) {
    G.drawBg(c, 'zrcadlo', c2 => this.bg(c2));
    if (this.waitMirror) Art.glow(c, this.MX, this.MY - 260, 260 + Math.sin(this.t * 4) * 20, '200,220,255', 0.35);
    const R = this.ref;
    Art.mirror(c, this.MX, this.MY, this.MS, {
      ripple: this.ripple,
      inner: (c2) => {
        if (R.show <= 0) return;
        c2.globalAlpha = R.show;
        const armR = R.pocket > 0 ? lerp(-1.3, 1.25, R.pocket) : lerp(1.2, -1.3, R.stone);
        Art.kid(c2, 'harry', 0, -70, 1.15, { flip: true, armR, expr: R.wink > 0.5 ? 'happy' : 'smile', noShadow: false });
        if (R.stone > 0 && R.pocket < 1) {
          const hx = -(28 + Math.cos(armR) * 44) * 1.15, hy = -70 + (-90 + Math.sin(armR) * 44) * 1.15;
          Art.stone(c2, hx, hy - 12, 0.6 * R.stone, 1);
        }
        if (R.pocket >= 1) Art.glow(c2, -22 * 1.15, -70 - 52 * 1.15, 30, '255,80,80', 0.6);
        c2.globalAlpha = 1;
      }
    });
    const Hh = this.harry, s = 1.2;
    Art.kid(c, 'harry', Hh.x, 690, s, { walk: Hh.walking ? Hh.w : undefined, expr: Hh.expr, lookX: 1, talk: G.talking('harry'), armL: Hh.expr === 'happy' ? -2.3 : undefined, armR: Hh.expr === 'happy' ? -0.8 : undefined });
    if (this.waitPocket) {
      const px = Hh.x + 22 * s, py = 690 - 52 * s;
      Art.glow(c, px, py, 50 + Math.sin(this.t * 6) * 8, '255,90,90', 0.8);
      Art.star(c, px, py, 10 + Math.sin(this.t * 6) * 3, '#fff', null, this.t);
    }
    if (this.stone) Art.stone(c, this.stone.x, this.stone.y, this.stone.s, this.stone.glow);
  },
  down(p) {
    if (this.waitMirror && Math.abs(p.x - this.MX) < 160 && p.y > 150 && p.y < 680) { this.tapM = true; G.sparkle(p.x, p.y, 20); }
    if (this.waitPocket) {
      const s = 1.2, px = this.harry.x + 22 * s, py = 690 - 52 * s;
      if (dist(p.x, p.y, px, py) < 90 || dist(p.x, p.y, this.harry.x, 560) < 110) { this.tapP = true; }
    }
  }
};

// ============================================================
//  FINÁLE – Pohár kolejí
// ============================================================
Scenes.finale = {
  level: LV('souboj'), subPos: 'top',
  enter() {
    this.t = 0; this.cheer = false; this.fwT = 0; this.cupGlow = 0;
    this.script();
  },
  async script() {
    await G.wait(0.6);
    await G.say('Další úspěšný rok v Bradavicích je u konce!', 'brumbal');
    await G.say('A pohár kolejí letos vyhrává...', 'brumbal');
    for (let i = 0; i < 8; i++) Sound.tone(110 + i * 6, 0.12, { type: 'triangle', vol: 0.2, when: i * 0.1 });
    await G.wait(1.0);
    this.cheer = true; this.cupGlow = 1;
    G.confetti(150); Sound.cheer(); Sound.fanfare();
    G.firework(300, 150); G.firework(980, 130);
    await G.say('NEBELVÍR!', 'brumbal', { speak: 'Nebelvír!' });
    Sound.cheer();
    await G.say('Jsi opravdový kouzelník, ' + PLAYER5 + '!', 'hagrid');
    await G.say('Díky, že jsi nám pomohl!', 'harry');
    await G.say('Dokázal jsi to! Zachránil jsi Kámen mudrců, zahnal Voldemorta a Nebelvír vyhrál pohár!');
    G.save.done[LV('zrcadlo')] = true; G.save.done[LV('souboj')] = true; G.save.finished = true; G.store(); G.justWon = null;
    this.diploma();
  },
  diploma() {
    Sound.fanfare();
    G.overlay = {
      t: 0,
      update(dt) { this.t += dt; },
      draw(c) {
        const k = Ease.back(clamp(this.t / 0.6, 0, 1));
        c.save();
        c.fillStyle = `rgba(10,8,30,${0.5 * clamp(this.t * 3, 0, 1)})`; c.fillRect(0, 0, W, H);
        c.translate(W / 2, 360); c.scale(k, k);
        Art.parchment(c, -380, -300, 760, 600);
        G.text(c, 'DIPLOM', 0, -228, { size: 66, font: TFONT, color: '#7a1a1a', stroke: '#f4c430', sw: 3 });
        G.text(c, 'Bradavická škola čar a kouzel uděluje', 0, -164, { size: 26, color: '#5a3a1a', weight: 700 });
        G.text(c, PLAYER, 0, -94, { size: 84, font: TFONT, color: '#a4161a', stroke: '#5a0a0a', sw: 2 });
        G.text(c, 'titul OPRAVDOVÝ KOUZELNÍK', 0, -28, { size: 34, color: '#3b2410', weight: 800 });
        Art.shield(c, -230, 70, 0.6);
        Art.stone(c, 230, 66, 0.9, 1);
        for (let i = 0; i < 3; i++) Art.star(c, (i - 1) * 66, 50 + (i === 1 ? -10 : 0), 28, '#ffd84a', '#b8860b');
        G.text(c, 'kolej Nebelvír  •  ' + G.points() + ' bodů', 0, 118, { size: 28, color: '#5a3a1a', weight: 800 });
        c.strokeStyle = '#5a3a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(40, 196); c.lineTo(300, 196); c.stroke();
        G.text(c, 'Albus Brumbál', 170, 176, { size: 30, font: TFONT, color: '#2a3a7a' });
        G.text(c, 'ředitel', 170, 214, { size: 18, color: '#5a3a1a', weight: 700 });
        Art.circle(c, -170, 196, 40, '#b3261e', '#7a1410', 3);
        Art.star(c, -170, 196, 20, '#7a1410');
        if (this.t > 1.2) { const p = 1 + Math.sin(G.t * 5) * 0.06; c.save(); c.translate(0, 300); c.scale(p, p); Art.goButton(c, 0, 0, 46); c.restore(); }
        c.restore();
      },
      down(p) { if (this.t > 1.2 && dist(p.x, p.y, W / 2, 660) < 70) { Sound.click(); G.go('map'); } else G.firework(p.x, p.y); }
    };
  },
  update(dt) {
    this.t += dt;
    if (this.cheer) {
      this.fwT -= dt;
      if (this.fwT <= 0) { this.fwT = rand(0.5, 1.0); G.firework(rand(150, 1130), rand(80, 260)); Sound.firework(); }
    }
  },
  draw(c) {
    G.drawBg(c, 'hallF', c2 => HALL.bg(c2, true));
    HALL.candles(c, 18);
    const j = i => this.cheer ? Math.abs(Math.sin(this.t * 5 + i)) * 20 : 0;
    // pohár
    if (this.cupGlow) Art.glow(c, 880, 330, 160 + Math.sin(this.t * 3) * 15, '255,220,120', 0.5);
    Art.cup(c, 880, 455, 0.62);
    Art.dumbledore(c, 640, 560, 0.72, { talk: G.talking('brumbal'), raise: this.cheer });
    // přesýpací hodiny
    Art.hourglass(c, 380, 380, 0.6, 1);
    Art.hagrid(c, 1120, 712, 0.88, { wave: this.cheer, talk: G.talking('hagrid'), expr: this.cheer ? 'happy' : undefined });
    const kids = [['hermiona', 370], ['harry', 560], ['ron', 750]];
    kids.forEach(([who, x], i) => Art.kid(c, who, x, 712, 1.0, { jump: j(i), expr: this.cheer ? 'happy' : 'smile', armL: this.cheer ? -2.3 : undefined, armR: this.cheer ? -0.8 : undefined, scarf: true, talk: G.talking(who) }));
    Art.owl(c, 160, 240 + Math.sin(this.t * 2) * 20, 0.8, { flap: Math.sin(this.t * 9) });
  },
  down(p) { if (this.cheer) { G.firework(p.x, p.y); Sound.firework(); } }
};
