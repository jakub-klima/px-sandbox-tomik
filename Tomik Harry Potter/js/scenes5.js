'use strict';
// ============================================================
//  SCÉNY 5: kouzelnické šachy, lektvary, souboj s Voldemortem
// ============================================================

// ============================================================
//  13) KOUZELNICKÉ ŠACHY
// ============================================================
// šachovnice 6×5 v mírné perspektivě (řádek 0 je vzadu u černých)
const SB = {
  yb: [232, 296, 370, 458, 560, 684], wTop: 560, wBot: 1120, cx: 640,
  w(y) { return lerp(this.wTop, this.wBot, (y - this.yb[0]) / (this.yb[5] - this.yb[0])); },
  rowY(rf) {
    const r0 = clamp(Math.floor(rf), 0, 4), r1 = Math.min(4, r0 + 1), k = clamp(rf - r0, 0, 1);
    const cy = r => this.yb[r] + (this.yb[r + 1] - this.yb[r]) * 0.64;
    return lerp(cy(r0), cy(r1), k);
  },
  pos(fc, fr) { const y = this.rowY(fr), w = this.w(y); return { x: this.cx + (fc + 0.5 - 3) * w / 6, y, s: w / this.wBot }; },
  hit(x, y) {
    for (let r = 0; r < 5; r++) if (y >= this.yb[r] && y < this.yb[r + 1]) {
      const w = this.w(y), col = Math.floor((x - (this.cx - w / 2)) / (w / 6));
      return col >= 0 && col < 6 ? { c: col, r } : null;
    }
    return null;
  },
  quad(c, col, row, inset = 0) {
    const y0 = this.yb[row] + inset, y1 = this.yb[row + 1] - inset, w0 = this.w(y0), w1 = this.w(y1), i0 = inset * w0 / 1000, i1 = inset * w1 / 1000;
    c.beginPath();
    c.moveTo(this.cx - w0 / 2 + col * w0 / 6 + i0, y0); c.lineTo(this.cx - w0 / 2 + (col + 1) * w0 / 6 - i0, y0);
    c.lineTo(this.cx - w1 / 2 + (col + 1) * w1 / 6 - i1, y1); c.lineTo(this.cx - w1 / 2 + col * w1 / 6 + i1, y1); c.closePath();
  },
};

Scenes.sachy = {
  level: LV('sachy'), subPos: 'top',
  enter() {
    this.t = 0; this.phase = 'intro'; this.door = 0; this.kidE = 'smile';
    const U = (type, white, c, r, extra) => Object.assign({ type, white, c, r, fc: c, fr: r, lift: 0, rot: 0 }, extra || {});
    this.units = [
      U('rook', true, 0, 4, { id: 'herm', who: 'hermiona' }), U('knight', true, 1, 4, { id: 'ron', who: 'ron' }), U('bishop', true, 2, 4, { id: 'harry', who: 'harry' }),
      U('king', true, 3, 4), U('queen', true, 4, 4), U('rook', true, 5, 4), U('pawn', true, 1, 3), U('pawn', true, 4, 3),
      U('queen', false, 0, 0), U('rook', false, 1, 0), U('knight', false, 2, 0), U('king', false, 4, 0, { id: 'bking' }), U('rook', false, 5, 0),
      U('bishop', false, 3, 1), U('pawn', false, 0, 1), U('pawn', false, 2, 1), U('pawn', false, 4, 1),
    ];
    this.active = null; this.legal = []; this.target = null; this.star = false; this.moved = false;
    this.ronOut = null; this.lastHint = 0; this.wig = 0; this.hint = ''; this.hintWho = 'ron';
    this.script();
  },
  at(c, r) { return this.units.find(u => u.c === c && u.r === r); },
  moves(u) {
    const out = [], inB = (c, r) => c >= 0 && c < 6 && r >= 0 && r < 5;
    const add = (c, r) => { const o = this.at(c, r); if (!o) { out.push({ c, r }); return true; } if (o.white !== u.white) out.push({ c, r, cap: o }); return false; };
    if (u.type === 'knight') { for (const [dc, dr] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) if (inB(u.c + dc, u.r + dr)) add(u.c + dc, u.r + dr); }
    else {
      const dirs = u.type === 'rook' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dc, dr] of dirs) { let c = u.c + dc, r = u.r + dr; while (inB(c, r)) { if (!add(c, r)) break; c += dc; r += dr; } }
    }
    return out;
  },
  async round(id, target, star) {
    const u = this.units.find(v => v.id === id);
    this.active = u; this.legal = this.moves(u); this.target = target; this.star = !!star; this.moved = false; this.phase = 'move';
    await G.until(() => this.moved);
    this.phase = 'intro'; this.active = null; this.legal = []; this.target = null; this.star = false;
  },
  async move(u, m) {
    Sound.swoop();
    const steps = Math.max(Math.abs(m.c - u.c), Math.abs(m.r - u.r));
    const dur = u.type === 'knight' ? 0.8 : 0.3 + 0.16 * steps;
    if (u.type === 'knight') G.tween(u, { lift: 120 }, dur / 2, 'out').then(() => G.tween(u, { lift: 0 }, dur / 2, 'in'));
    await G.tween(u, { fc: m.c, fr: m.r }, dur, u.type === 'knight' ? 'linear' : 'inOut');
    const cap = this.units.find(v => v !== u && v.c === m.c && v.r === m.r);
    u.c = m.c; u.r = m.r;
    if (cap && cap.id === 'ron') this.knockRon(cap);
    else if (cap) this.smash(cap);
    else { Sound.tone(110, 0.25, { vol: 0.35, to: 60 }); }
  },
  smash(v) {
    this.units = this.units.filter(x => x !== v);
    const P = SB.pos(v.fc, v.fr);
    Sound.thud(); G.shake = 10;
    G.puff(P.x, P.y - 60 * P.s, 12, v.white ? '235,230,220' : '90,84,100', 140, 30 * P.s);
    for (let i = 0; i < 18; i++) G.part({ type: 'dot', x: P.x + rand(-30, 30) * P.s, y: P.y - rand(20, 130) * P.s, vx: rand(-280, 280), vy: rand(-440, -120), g: 1100, life: 1.1, size: rand(4, 9) * P.s, color: v.white ? '#e8e2d4' : pick(['#4a4452', '#2a2532', '#5a5466']) });
  },
  knockRon(u) {
    this.units = this.units.filter(x => x !== u);
    const P = SB.pos(u.fc, u.fr);
    Sound.thud(); G.shake = 14; G.puff(P.x, P.y - 50, 12, '235,230,220', 140, 26);
    this.ronOut = { x: P.x, y: P.y, rot: 0, s: P.s, expr: 'dizzy' };
    G.tween(this.ronOut, { x: 1205, y: 560, rot: -1.5, s: 0.85 }, 0.9, 'out');
  },
  async script() {
    await G.wait(0.5);
    await G.say('Obří kouzelnické šachy! Abychom prošli dál, musíme hru vyhrát.');
    await G.say('Šachy umím! Hermiono, ty budeš věž. Harry, ty střelec. A já budu kůň!', 'ron');
    this.hint = 'Věž jezdí rovně. Ťukni na černého pěšce!'; this.hintWho = 'ron';
    await G.say('Věž jezdí rovně. Ťukni na černého pěšce a Hermiona ho sebere!', 'ron');
    await this.round('herm', { c: 0, r: 1 });
    await G.say('Mám ho!', 'hermiona');
    await G.say('Teď táhnou černí.');
    await this.move(this.at(3, 1), { c: 2, r: 2 });
    this.hint = 'Seber černého střelce! Kůň skáče jako písmeno L.'; this.hintWho = 'ron';
    await G.say('Teď já! Kůň skáče jako písmeno L. Ťukni na černého střelce!', 'ron');
    await this.round('ron', { c: 2, r: 2 });
    await G.say('Ha! Mám ho!', 'ron');
    await G.wait(0.5);
    await this.move(this.at(0, 0), { c: 2, r: 2 });
    this.kidE = 'scared';
    await G.say('Rone!', 'harry');
    await G.say('Jsem v pohodě... Harry, dokonči to!', 'ron');
    this.kidE = 'smile';
    this.hint = 'Ťukni na zlatou hvězdičku!'; this.hintWho = 'hermiona';
    await G.say('Střelec chodí šikmo. Ťukni na zlatou hvězdičku!', 'hermiona');
    await this.round('harry', { c: 5, r: 1 }, true);
    const K = this.units.find(u => u.id === 'bking');
    const P = SB.pos(K.fc, K.fr);
    G.textPart(W / 2, 200, 'ŠACH MAT!', '#ffd84a', 70, -20, 2.4);
    await G.say('Šach mat!', 'harry');
    Sound.creak();
    await G.tween(K, { rot: -1.45 }, 0.7, 'in');
    Sound.thud(); G.shake = 10; G.puff(P.x - 60 * P.s, P.y - 20, 10, '90,84,100', 100, 24);
    this.kidE = 'happy';
    Sound.cheer();
    G.tween(this, { door: 1 }, 1.4, 'inOut');
    await G.say('Černý král se vzdal. Vyhráli jsme!');
    if (this.ronOut) this.ronOut.expr = 'happy';
    await G.say('Hurá! Jsem nejlepší šachista v Bradavicích!', 'ron');
    G.win(LV('sachy'));
  },
  update(dt) { this.t += dt; this.wig = Math.max(0, this.wig - dt * 2.5); },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#15121e'); g.addColorStop(1, '#2a2434');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    BG.stoneWall(c, 0, 0, W, 300, '#3a3444', '#2c2734', 90, 45);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, 300);
    for (const x of [120, 1060]) BG.archWindow(c, x, 50, 100, 200, '#2a3a6a', '#1a2040', '#141020');
    // dveře vzadu
    c.fillStyle = '#100c16'; c.beginPath(); c.moveTo(580, 236); c.lineTo(580, 150); c.arc(640, 150, 60, Math.PI, 0); c.lineTo(700, 236); c.closePath(); c.fill();
    c.strokeStyle = '#4a3a2a'; c.lineWidth = 8; c.stroke();
    // podlaha kolem
    c.fillStyle = '#1c1822'; c.fillRect(0, 290, W, 430);
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 2;
    for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(640 + i * 70, 290); c.lineTo(640 + i * 200, H); c.stroke(); }
    // rám šachovnice
    const y0 = SB.yb[0], y1 = SB.yb[5], w0 = SB.w(y0), w1 = SB.w(y1);
    c.beginPath(); c.moveTo(SB.cx - w0 / 2 - 16, y0 - 10); c.lineTo(SB.cx + w0 / 2 + 16, y0 - 10); c.lineTo(SB.cx + w1 / 2 + 26, y1 + 14); c.lineTo(SB.cx - w1 / 2 - 26, y1 + 14); c.closePath();
    c.fillStyle = '#3a2a1c'; c.fill(); c.strokeStyle = '#c9a336'; c.lineWidth = 3; c.stroke();
    for (let r = 0; r < 5; r++) for (let col = 0; col < 6; col++) {
      SB.quad(c, col, r); c.fillStyle = (r + col) % 2 ? '#4a4252' : '#ddd3c0'; c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5;
    for (let r = 0; r < 5; r++) for (let col = 0; col < 6; col++) { SB.quad(c, col, r); c.stroke(); }
  },
  drawUnit(c, u) {
    const P = SB.pos(u.fc, u.fr), s = P.s, y = P.y - (u.lift || 0) * s;
    const isAct = u === this.active && this.phase === 'move';
    if (isAct) Art.glow(c, P.x, P.y - 40 * s, 110 * s, '255,230,120', 0.55 + Math.sin(this.t * 5) * 0.1);
    const wig = isAct ? Math.sin(this.t * 40) * 0.08 * this.wig : 0;
    Art.chess(c, u.type, P.x - (u.who ? 24 * s : 0), y, 0.95 * s, u.white, { rot: u.rot + wig });
    if (u.who) {
      const e = this.kidE === 'scared' && u.who !== 'ron' ? 'scared' : this.kidE;
      Art.kid(c, u.who, P.x + 30 * s, y + 6 * s, 0.52 * s, { expr: e, talk: G.talking(u.who), lookY: -0.6, armL: e === 'happy' ? -2.3 : undefined, armR: e === 'happy' ? -0.8 : undefined, jump: e === 'happy' ? Math.abs(Math.sin(this.t * 5 + u.c)) * 14 : 0 });
    }
  },
  draw(c) {
    G.drawBg(c, 'sachy', c2 => this.bg(c2));
    if (this.door > 0) { Art.glow(c, 640, 190, 160 * this.door, '255,240,190', 0.8 * this.door); c.fillStyle = `rgba(255,246,210,${0.8 * this.door})`; c.beginPath(); c.moveTo(584, 234); c.lineTo(584, 150); c.arc(640, 150, 56, Math.PI, 0); c.lineTo(696, 234); c.closePath(); c.fill(); }
    Art.torch(c, 70, 200, 1, 0); Art.torch(c, 1210, 200, 1, 2);
    // nápověda na šachovnici
    if (this.phase === 'move' && this.target) {
      for (const m of this.legal) {
        if (m.c === this.target.c && m.r === this.target.r) continue;
        const P = SB.pos(m.c, m.r); Art.ell(c, P.x, P.y - 4 * P.s, 16 * P.s, 7 * P.s, 0, 'rgba(255,255,255,.4)');
      }
      const k = (Math.sin(this.t * 5) + 1) / 2;
      SB.quad(c, this.target.c, this.target.r, 3); c.fillStyle = `rgba(255,214,90,${0.25 + k * 0.3})`; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ffd84a'; c.stroke();
    }
    const order = [...this.units].sort((a, b) => a.fr - b.fr || a.fc - b.fc);
    for (const u of order) this.drawUnit(c, u);
    if (this.phase === 'move' && this.star) {
      const P = SB.pos(this.target.c, this.target.r);
      Art.glow(c, P.x, P.y - 30 * P.s, 60, '255,220,100', 0.6);
      Art.star(c, P.x, P.y - 30 * P.s + Math.sin(this.t * 4) * 5, 26, '#ffd84a', '#8a5a10', -Math.PI / 2 + Math.sin(this.t * 2) * 0.2);
    }
    if (this.ronOut) {
      const R = this.ronOut;
      Art.chess(c, 'knight', R.x + 50 * R.s, R.y + 8, 0.8 * R.s, true, { rot: R.rot });
      Art.kid(c, 'ron', R.x, R.y + 14, 0.7 * R.s, { expr: R.expr, talk: G.talking('ron'), armL: R.expr === 'happy' ? -2.3 : 1.95, armR: R.expr === 'happy' ? -0.8 : 1.2, jump: R.expr === 'happy' ? Math.abs(Math.sin(this.t * 5)) * 14 : 0 });
      if (R.expr === 'dizzy') for (let i = 0; i < 4; i++) { const a = this.t * 5 + i * TAU / 4; Art.star(c, R.x + Math.cos(a) * 36, R.y - 100 + Math.sin(a) * 9, 8, '#ffd84a', '#8a5a10'); }
    }
  },
  down(p) {
    if (this.phase !== 'move') return;
    let cell = null;
    const byFront = [...this.units].sort((a, b) => b.fr - a.fr);
    for (const u of byFront) {
      const P = SB.pos(u.fc, u.fr);
      if (Math.abs(p.x - P.x) < 54 * P.s && p.y < P.y + 16 * P.s && p.y > P.y - 165 * P.s) { cell = { c: u.c, r: u.r }; break; }
    }
    if (!cell) cell = SB.hit(p.x, p.y);
    if (!cell) return;
    const m = this.legal.find(q => q.c === cell.c && q.r === cell.r);
    if (m && m.c === this.target.c && m.r === this.target.r) {
      this.phase = 'anim'; Sound.chime();
      this.move(this.active, m).then(() => { this.moved = true; });
      return;
    }
    const o = this.at(cell.c, cell.r);
    if (o === this.active) { const P = SB.pos(o.fc, o.fr); G.sparkle(P.x, P.y - 60 * P.s, 10); return; }
    Sound.wrong(); this.wig = 1;
    if (G.t - this.lastHint > 3) { this.lastHint = G.t; G.say(this.hint, this.hintWho); }
  }
};

// ============================================================
//  14) LEKTVARY – Snapeova hádanka
// ============================================================
Scenes.lektvary = {
  level: LV('lektvary'), subPos: 'top',
  HY: 702, HS: 0.95, TY: 478,
  enter() {
    this.t = 0; this.phase = 'intro'; this.fireL = 0; this.fireR = 0;
    const cols = shuffle(['#e23b3b', '#3cb043', '#2f7de1', '#f2c230', '#9b59d0', '#f08a24', '#1fb5a8']);
    const defs = [
      { kind: 'small', shape: 'flask', s: 0.5 },
      { kind: 'big', shape: 'round', s: 1.5 },
      { kind: 'bubble', shape: pick(['tall', 'square']), s: 0.9, bubble: true },
    ];
    for (let i = 0; i < 4; i++) { const sh = pick(['tall', 'square', 'round', 'flask']); defs.push({ kind: 'other', shape: sh, s: sh === 'tall' ? rand(0.8, 0.88) : rand(0.85, 1.0) }); }
    shuffle(defs);
    this.bottles = defs.map((d, i) => Object.assign(d, { x: 300 + i * 113, y: this.TY, col: cols[i], a: 1, dy: 0, wob: 0, gone: false, rot: 0 }));
    this.harry = { x: 340, walk: 0, walking: false, frost: 0, expr: 'smile' };
    this.herm = { x: 200, a: 1, walk: 0, walking: false, expr: 'smile', scroll: 0 };
    this.want = null; this.picked = null; this.lastHint = 0; this.miss = 0; this.waitFire = false; this.firePass = false;
    this.held = null; this.snowT = 0;
    this.script();
  },
  async script() {
    await G.wait(0.5);
    await G.say('Harry a Hermiona vešli do další místnosti. Na stole stojí sedm lahviček.');
    Sound.fire(); await G.tween(this, { fireL: 1 }, 0.6, 'out');
    Sound.fire(); await G.tween(this, { fireR: 1 }, 0.6, 'out');
    this.harry.expr = 'scared'; this.herm.expr = 'scared';
    await G.say('Ouha! Vzadu hoří fialový oheň a vpředu černý. Jsme uvěznění!');
    this.herm.scroll = 1; this.herm.expr = 'smile'; this.harry.expr = 'smile';
    await G.say('Podívej, svitek s hádankou! Tohle připravil profesor Snape.', 'hermiona');
    await G.say('Jen jedna lahvička nás pustí přes černý oheň. Vyřešíme to spolu!', 'hermiona');
    const rounds = [
      { kind: 'bubble', ask: 'Nejdřív najdi lahvičku, která bublá!', hint: 'Hledej bublinky!', ok: 'Ta bublá! Je v ní jen kopřivové víno. Dáme ji pryč.' },
      { kind: 'big', ask: 'Teď najdi tu největší lahvičku!', hint: 'Hledej tu úplně největší!', ok: 'Ta je největší. Ale je v ní jen víno. Pryč s ní!' },
      { kind: 'small', ask: 'A teď to nejdůležitější: najdi tu nejmenší lahvičku!', hint: 'Hledej tu úplně nejmenší!', ok: null },
    ];
    let b = null;
    for (const R of rounds) {
      await G.say(R.ask, 'hermiona');
      this.want = R.kind; this.hint = R.hint; this.picked = null; this.miss = 0; this.phase = 'pick';
      await G.until(() => this.picked);
      this.phase = 'intro'; this.want = null;
      b = this.picked;
      Sound.chime(); G.sparkle(b.x, b.y - 60 * b.s, 20);
      if (R.ok) {
        this.herm.expr = 'happy';
        await G.say(R.ok, 'hermiona');
        this.herm.expr = 'smile';
        Sound.whoosh();
        await G.tween(b, { dy: -50, a: 0 }, 0.6, 'in');
        b.gone = true;
      }
    }
    this.herm.expr = 'happy';
    await G.say('Ano! To je ona! Nejmenší lahvička nás pustí přes černý oheň.', 'hermiona');
    this.herm.expr = 'smile'; this.herm.scroll = 0;
    // Harry vypije lektvar
    const hx = this.harry.x + 30, hy = this.HY - 150 * this.HS + 26;
    Sound.swoop();
    await G.tween(b, { x: hx, y: hy + 40, rot: -0.3 }, 0.8, 'inOut');
    await G.tween(b, { y: hy, rot: -2.2 }, 0.4, 'inOut');
    Sound.glug();
    await G.wait(0.7);
    await G.tween(b, { a: 0 }, 0.3);
    b.gone = true;
    Sound.shimmer();
    await G.tween(this.harry, { frost: 1 }, 0.8);
    this.harry.expr = 'wow';
    await G.say('Brr! Je to studené jako led!', 'harry');
    this.harry.expr = 'smile';
    // Hermiona se vrátí pro pomoc
    const rest = this.bottles.filter(x => !x.gone);
    const hb = rest[rest.length - 1];
    await G.say('Já vypiju tuhle lahvičku a vrátím se přes fialový oheň pro pomoc.', 'hermiona');
    if (hb) {
      Sound.swoop();
      await G.tween(hb, { x: this.herm.x + 20, y: this.HY - 120, rot: -0.6 }, 0.8, 'inOut');
      Sound.glug(); await G.tween(hb, { a: 0 }, 0.4); hb.gone = true;
    }
    await G.say('Hodně štěstí, Harry! Jsi skvělý kouzelník.', 'hermiona');
    this.herm.walking = true;
    G.sparkle(this.herm.x, this.HY - 100, 20, ['#f4d0ff', '#c890ff', '#ffffff']);
    await G.tween(this.herm, { x: 90, a: 0 }, 1.2, 'in');
    this.herm.walking = false;
    await G.say('Teď ťukni na černé plameny a Harry jimi projde!');
    this.waitFire = true;
    await G.until(() => this.firePass);
    this.waitFire = false;
    this.harry.walking = true; Sound.whoosh();
    await G.tween(this.harry, { x: 1400 }, 3.0, 'inOut');
    this.harry.walking = false;
    G.win(LV('lektvary'));
  },
  update(dt) {
    this.t += dt;
    for (const b of this.bottles) b.wob = Math.max(0, b.wob - dt * 2);
    if (this.harry.walking) this.harry.walk += dt * 11;
    if (this.herm.walking) this.herm.walk += dt * 11;
    if (this.harry.frost > 0.5) {
      this.snowT -= dt;
      if (this.snowT <= 0) { this.snowT = 0.12; G.part({ type: 'star', x: this.harry.x + rand(-50, 50), y: this.HY - rand(20, 200), vx: rand(-20, 20), vy: rand(-40, -10), life: 0.9, size: rand(4, 7), color: pick(['#ffffff', '#cfeaff', '#9fd8ff']), vr: 2 }); }
    }
  },
  bg(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16141c'); g.addColorStop(1, '#262230');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    BG.stoneWall(c, 0, 0, W, 610, '#383244', '#2a2534', 90, 45);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, 0, W, 610);
    // průchody
    for (const x0 of [40, 1080]) {
      c.fillStyle = '#0c0a10'; c.beginPath(); c.moveTo(x0, 610); c.lineTo(x0, 300); c.arc(x0 + 80, 300, 80, Math.PI, 0); c.lineTo(x0 + 160, 610); c.closePath(); c.fill();
      c.strokeStyle = '#4a4252'; c.lineWidth = 10; c.stroke();
    }
    // police s baňkami na zdi
    Art.rr(c, 470, 150, 340, 14, 3); c.fillStyle = '#4a3020'; c.fill();
    for (let i = 0; i < 8; i++) { const x = 490 + i * 42, h = 30 + (i % 3) * 12; Art.rr(c, x - 10, 150 - h, 20, h, 5); c.fillStyle = ['#5a7a4a', '#7a4a6a', '#4a6a8a', '#8a7a3a'][i % 4]; c.fill(); c.strokeStyle = '#1a1018'; c.lineWidth = 2; c.stroke(); }
    // podlaha
    c.fillStyle = '#1e1a24'; c.fillRect(0, 606, W, 114);
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 2; for (let y = 630; y < H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // stůl
    c.fillStyle = '#2e1c10'; for (const x of [250, 1010]) c.fillRect(x, 490, 26, 150);
    c.fillStyle = '#3e2616'; c.fillRect(226, 492, 828, 76);
    c.strokeStyle = '#1e120a'; c.lineWidth = 3; c.strokeRect(226, 492, 828, 76);
    Art.rr(c, 214, this.TY, 852, 18, 5); c.fillStyle = '#5a3a20'; c.fill(); c.strokeStyle = '#1e120a'; c.stroke();
    c.fillStyle = 'rgba(255,220,160,.12)'; c.fillRect(218, this.TY + 2, 844, 4);
  },
  drawFire(c, x0, x1, k, black) {
    if (k <= 0.01) return;
    const outer = black ? '#160c22' : '#a040e0', inner = black ? '#6a46a8' : '#f4d0ff', gl = black ? '120,70,200' : '190,90,255';
    Art.glow(c, (x0 + x1) / 2, 440, 320 * k, gl, 0.45 * k);
    // tři řady plamenů – vzadu vysoké, vpředu menší
    for (const [row, sc, oy] of [[0, 1.25, -6], [1, 1.0, 0], [2, 0.7, 6]]) {
      for (let i = 0, x = x0 + (row % 2) * 12; x <= x1; x += 24, i++) {
        let kk = k;
        if (black && this.harry.walking) kk *= clamp(Math.abs(x - this.harry.x) / 110, 0.25, 1);
        Art.flameC(c, x, 610 + oy, (3.6 + ((i + row) % 3) * 0.7) * kk * sc, i * 1.7 + row * 3, outer, inner, gl);
      }
    }
  },
  bottleHit(p) {
    let best = null, bd = 1e9;
    for (const b of this.bottles) {
      if (b.gone) continue;
      const P = Art.POTION[b.shape];
      if (Math.abs(p.x - b.x) < P.w * b.s / 2 + 26 && p.y < b.y + 16 && p.y > b.y - P.h * b.s - 40) { const d = Math.abs(p.x - b.x); if (d < bd) { bd = d; best = b; } }
    }
    return best;
  },
  draw(c) {
    G.drawBg(c, 'lektvary', c2 => this.bg(c2));
    this.drawFire(c, 50, 190, this.fireL, false);
    // lahvičky
    for (const b of this.bottles) {
      if (b.gone) continue;
      c.save(); c.globalAlpha = b.a;
      const help = this.phase === 'pick' && this.miss >= 2 && b.kind === this.want;
      Art.potion(c, b.x, b.y + b.dy, b.s, { shape: b.shape, col: b.col, bubble: b.bubble, rot: b.rot + Math.sin(this.t * 30) * 0.15 * b.wob, glow: help ? 0.8 + Math.sin(this.t * 5) * 0.2 : 0 });
      c.restore();
    }
    // Hermiona se svitkem
    if (this.herm.a > 0.01) {
      c.save(); c.globalAlpha = this.herm.a;
      const sc = this.herm.scroll > 0;
      Art.kid(c, 'hermiona', this.herm.x, this.HY, this.HS, { walk: this.herm.walking ? this.herm.walk : undefined, expr: this.herm.expr, talk: G.talking('hermiona'), lookX: 1, armR: sc ? -0.35 : undefined, armL: sc ? 0.4 : undefined });
      if (sc) {
        const x = this.herm.x + 70, y = this.HY - 135;
        Art.rr(c, x - 26, y - 34, 52, 64, 4); c.fillStyle = '#f5e6bd'; c.fill(); c.strokeStyle = '#a08050'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = 'rgba(90,60,30,.6)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - 18, y - 22 + i * 11); c.lineTo(x + 18 - (i % 2) * 8, y - 22 + i * 11); c.stroke(); }
        Art.ell(c, x, y - 36, 30, 6, 0, '#e0c890', '#a08050', 2); Art.ell(c, x, y + 32, 30, 6, 0, '#e0c890', '#a08050', 2);
      }
      c.restore();
    }
    // Harry
    const Hh = this.harry;
    if (Hh.frost > 0) Art.glow(c, Hh.x, this.HY - 100, 140, '150,210,255', 0.5 * Hh.frost);
    Art.kid(c, 'harry', Hh.x, this.HY, this.HS, { walk: Hh.walking ? Hh.walk : undefined, expr: Hh.expr, talk: G.talking('harry'), lookX: 1 });
    if (Hh.frost > 0) { c.save(); c.globalCompositeOperation = 'lighter'; Art.glow(c, Hh.x, this.HY - 120, 110, '120,190,255', 0.25 * Hh.frost); c.restore(); }
    this.drawFire(c, 1090, 1230, this.fireR, true);
    if (this.waitFire) { Art.glow(c, 1160, 480, 150 + Math.sin(this.t * 5) * 14, '200,170,255', 0.35); drawHand(c, 1150 + Math.sin(this.t * 5) * 8, 500); }
  },
  down(p) {
    if (this.waitFire) { if (p.x > 1030 && p.y > 250) { this.firePass = true; G.sparkle(p.x, p.y, 16, ['#cfeaff', '#ffffff']); } return; }
    if (this.phase !== 'pick') return;
    const b = this.bottleHit(p); if (!b) return;
    if (b.kind === this.want) { this.picked = b; this.phase = 'got'; return; }
    b.wob = 1; Sound.wrong(); this.miss++;
    if (G.t - this.lastHint > 3) { this.lastHint = G.t; G.say('Ta ne. ' + this.hint, 'hermiona'); }
  }
};

// ============================================================
//  16) SOUBOJ S VOLDEMORTEM
// ============================================================
Scenes.souboj = {
  level: LV('souboj'), subPos: 'top',
  HX: 250, HY: 690, HS: 1.1, QS: 1.1,
  enter() {
    this.t = 0; this.phase = 'intro';
    this.q = { x: 800, turn: 1, back: false, turbanOff: false, rot: 0, expr: 'smile', armL: 1.8, armR: 1.34, burn: 0, walking: false };
    this.harry = { expr: 'smile', hurt: 0, glow: 0.3 };
    this.orbs = []; this.burst = 0; this.goalOrbs = 8; this.spawnT = 0.4;
    this.charge = 0; this.trace = null; this.shield = 0; this.bolt = null;
    this.power = 0; this.goalPower = 3; this.holding = false; this.flash = 0; this.ghost = null; this.cloth = null;
    this.dumb = { a: 0, x: 540, raise: false }; this.stone = null; this.sizT = 0;
    this.script();
  },
  hc() { return { x: this.HX + 10, y: this.HY - 120 }; },
  facePos() { return { x: this.q.x, y: this.HY - 278 * this.QS + 4 }; },
  circlePts() {
    const C = this.hc(), r = 140, pts = [];
    for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + 0.25 + i / 60 * (TAU - 0.6); pts.push([C.x + Math.cos(a) * r, C.y + Math.sin(a) * r]); }
    return pts;
  },
  async turn(toBack) {
    Sound.swoop();
    await G.tween(this.q, { turn: 0.05 }, 0.3, 'in');
    this.q.back = toBack;
    if (toBack && !this.q.turbanOff) {
      this.q.turbanOff = true;
      const F = this.facePos();
      this.cloth = { x: F.x, y: F.y - 30, vx: 110, vy: -120, t: 0, rest: false };
    }
    await G.tween(this.q, { turn: 1 }, 0.3, 'out');
  },
  async script() {
    await G.wait(0.5);
    await G.say('Harry má Kámen mudrců v kapse. Ale v místnosti není sám!');
    await G.say('Ale, ale. Harry Potter.', 'quirrell');
    this.harry.expr = 'wow';
    await G.say('Profesor Quirrell? To vy jste chtěl ukrást Kámen mudrců?', 'harry');
    await G.say('Ano! Můj pán ten kámen potřebuje. Ukážu ti ho!', 'quirrell');
    Sound.dark();
    await this.turn(true);
    this.harry.expr = 'scared';
    await G.say('Dej mi ten kámen, chlapče!', 'voldemort');
    this.harry.expr = 'angry';
    await G.say('Nikdy! Ten kámen nedostanete!', 'harry');
    await G.say('Voldemort kouzlí temné koule! Ťukej na ně, než doletí k Harrymu.');
    this.phase = 'orbs';
    await G.until(() => this.burst >= this.goalOrbs);
    this.phase = 'charge';
    for (const o of this.orbs) { G.sparkle(o.x, o.y, 10); } this.orbs = [];
    await G.say('Hloupý kluku! Tohle už nezastavíš!', 'voldemort');
    G.tween(this, { charge: 1 }, 1.2);
    this.harry.expr = 'scared';
    await G.say('Rychle! Obtáhni kolem Harryho kouzelný štít!');
    this.trace = new Trace(this.circlePts());
    await G.until(() => this.trace.done);
    this.trace = null;
    Sound.magic(); this.harry.expr = 'angry';
    await G.tween(this, { shield: 1 }, 0.5, 'back');
    // velké kouzlo se odrazí od štítu
    const F = this.facePos(), C = this.hc(), edge = { x: C.x + 150, y: C.y - 30 };
    this.bolt = { x: F.x, y: F.y, gold: false };
    this.charge = 0; Sound.zap();
    await G.tween(this.bolt, { x: edge.x, y: edge.y }, 0.45, 'in');
    Sound.bonk(); G.shake = 10; G.sparkle(edge.x, edge.y, 30, ['#fff3b0', '#ffd84a', '#7dff9a']);
    this.bolt.gold = true;
    await G.tween(this.bolt, { x: F.x, y: F.y }, 0.4, 'in');
    this.bolt = null;
    Sound.thud(); G.shake = 14; G.sparkle(F.x, F.y, 30);
    G.tween(this.q, { rot: 0.16 }, 0.12).then(() => G.tween(this.q, { rot: 0 }, 0.5, 'out'));
    await G.say('Aaa! Quirrelle, chyť ho!', 'voldemort');
    G.tween(this, { shield: 0 }, 0.4);
    await this.turn(false);
    this.q.walking = true; this.q.armL = 2.95; this.q.armR = 3.1;
    await G.tween(this.q, { x: 520 }, 0.9, 'in');
    this.q.walking = false;
    this.harry.expr = 'scared';
    await G.say('Harryho chrání kouzlo lásky od jeho maminky! Polož prst na Harryho a drž ho tam!');
    this.phase = 'hold';
    await G.until(() => this.power >= this.goalPower);
    this.phase = 'end'; this.holding = false;
    // záblesk
    this.flash = 1; G.tween(this, { flash: 0 }, 1.5, 'out');
    Sound.magic(); Sound.thud(); Sound.cheer(); G.shake = 16;
    const Q = this.facePos();
    this.q.expr = 'sleep'; this.q.burn = 0; this.q.armL = 1.8; this.q.armR = 1.34;
    this.ghost = { x: this.q.x, y: 650, a: 0.95, s: 1 };
    G.tween(this.q, { rot: 1.45 }, 0.8, 'in').then(() => { Sound.thud(); G.puff(this.q.x + 200, 680, 8, '200,200,210', 80, 26); });
    Sound.dark();
    G.tween(this.ghost, { x: 1450, y: 260, s: 0.4, a: 0 }, 2.4, 'in');
    G.sparkle(Q.x, Q.y, 30);
    this.harry.expr = 'happy'; this.harry.glow = 0.4;
    await G.wait(0.8);
    await G.say('Voldemort utekl jako temný stín. Quirrell omdlel a Kámen mudrců je v bezpečí!');
    Sound.shimmer();
    await G.tween(this.dumb, { a: 1 }, 1.0);
    await G.say('Harry, byl jsi velmi statečný.', 'brumbal');
    await G.say('Pane řediteli, tady je Kámen mudrců!', 'harry');
    this.stone = { x: this.HX + 22 * this.HS, y: this.HY - 52 * this.HS, s: 0.3 };
    Sound.magic();
    await G.tween(this.stone, { y: 330, s: 1.2 }, 1.0, 'out');
    this.dumb.raise = true;
    await G.tween(this.stone, { x: this.dumb.x + 80, y: 470, s: 0.7 }, 1.0, 'inOut');
    await G.say('Výborně. Kámen zničíme, aby ho už nikdo nikdy nezneužil.', 'brumbal');
    await G.say('A teď pojď. Ve Velké síni na tebe všichni čekají!', 'brumbal');
    G.go('finale');
  },
  update(dt) {
    this.t += dt;
    if (this.trace) this.trace.update(dt);
    this.harry.hurt = Math.max(0, this.harry.hurt - dt);
    const C = this.hc();
    if (this.phase === 'orbs') {
      this.spawnT -= dt;
      if (this.spawnT <= 0 && this.orbs.length < 3) {
        this.spawnT = rand(0.9, 1.3);
        const F = this.facePos();
        this.orbs.push({ bx: F.x, by: F.y, x: F.x, y: F.y, t: 0, ph: rand(0, TAU), sp: rand(150, 185), s: 0 });
        Sound.tone(200, 0.4, { type: 'sawtooth', vol: 0.05, to: 110 });
      }
    }
    for (const o of this.orbs) {
      o.t += dt; o.s = Math.min(1, o.s + dt * 3);
      const dx = C.x - o.bx, dy = C.y - o.by, m = Math.hypot(dx, dy) || 1;
      o.bx += dx / m * o.sp * dt; o.by += dy / m * o.sp * dt;
      const wob = Math.sin(o.t * 3 + o.ph) * 34;
      o.x = o.bx - dy / m * wob; o.y = o.by + dx / m * wob;
      if (m < 70) {
        o.dead = true; this.harry.hurt = 0.7; G.shake = 7; Sound.bonk();
        G.puff(o.x, o.y, 8, '90,200,110', 90, 20);
      }
    }
    this.orbs = this.orbs.filter(o => !o.dead);
    if (this.phase === 'hold') {
      const P = G.ptr;
      this.holding = P.down && dist(P.x, P.y, C.x, C.y + 20) < 200;
      if (this.holding) {
        this.power = Math.min(this.goalPower, this.power + dt);
        this.sizT -= dt; if (this.sizT <= 0) { this.sizT = 0.18; Sound.sizzle(); }
        const hx = this.q.x - 90 * this.QS;
        G.part({ type: 'star', x: hx + rand(-20, 20), y: this.HY - 225 + rand(-20, 20), vx: rand(-60, 120), vy: rand(-160, -40), life: 0.6, size: rand(4, 8), color: pick(['#fff3b0', '#ffd84a', '#ffb347']) });
      } else this.power = Math.max(0, this.power - dt * 0.25);
      this.q.burn = this.holding ? 1 : Math.max(0, this.q.burn - dt * 2);
      this.q.expr = this.holding ? 'ouch' : 'smile';
      this.q.x = lerp(520, 690, clamp(this.power / this.goalPower, 0, 1));
      this.harry.glow = this.holding ? 1.6 : 0.4;
      this.harry.expr = this.holding ? 'angry' : 'scared';
    }
    if (this.cloth && !this.cloth.rest) {
      const L = this.cloth; L.t += dt; L.vy += 600 * dt; L.x += L.vx * dt; L.y += L.vy * dt; L.vx *= 1 - dt;
      if (L.y > 680) { L.y = 680; L.rest = true; }
    }
  },
  draw(c) {
    G.drawBg(c, 'zrcadlo', c2 => Scenes.zrcadlo.bg(c2));
    Art.mirror(c, 1120, 668, 0.55, {});
    // Brumbál
    if (this.dumb.a > 0) {
      c.save(); c.globalAlpha = this.dumb.a;
      Art.glow(c, this.dumb.x, 520, 220, '220,200,255', 0.3);
      Art.dumbledore(c, this.dumb.x, 712, 0.8, { talk: G.talking('brumbal'), raise: this.dumb.raise });
      c.restore();
    }
    // Quirrell
    const Q = this.q, wb = Q.walking ? Math.abs(Math.sin(this.t * 10)) * 5 : 0;
    Art.quirrell(c, Q.x, this.HY - wb, this.QS, { turn: Q.turn, back: Q.back, turbanOff: Q.turbanOff, rot: Q.rot, expr: Q.expr, armL: Q.armL, armR: Q.armR, burn: Q.burn, talk: G.talking('quirrell'), vTalk: G.talking('voldemort'), charge: this.charge, lookX: -1 });
    if (this.cloth) {
      const L = this.cloth;
      c.save(); c.strokeStyle = '#6a2a8a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 10; i++) { const k = i / 10; c.lineTo(L.x - 60 + k * 120, L.y + (L.rest ? 0 : Math.sin(L.t * 8 + k * 6) * 14) - (L.rest ? Math.sin(k * 9) * 4 : 0)); }
      c.stroke(); c.restore();
    }
    // Harry
    const C = this.hc(), Hh = this.harry;
    if (this.phase === 'hold' || this.flash > 0) {
      const k = this.holding ? 1 : 0.35;
      c.save(); c.globalCompositeOperation = 'lighter';
      Art.glow(c, C.x, C.y, 260 * k + 60, '255,210,120', 0.5 * k + 0.1);
      c.strokeStyle = `rgba(255,230,150,${0.25 * k})`; c.lineWidth = 14; c.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + this.t * 0.8; c.beginPath(); c.moveTo(C.x + Math.cos(a) * 90, C.y + Math.sin(a) * 90); c.lineTo(C.x + Math.cos(a) * (190 + 30 * Math.sin(this.t * 6 + i)), C.y + Math.sin(a) * (190 + 30 * Math.sin(this.t * 6 + i))); c.stroke(); }
      c.restore();
    }
    const sx = Hh.hurt > 0 ? rand(-5, 5) : 0;
    Art.kid(c, 'harry', this.HX + sx, this.HY, this.HS, { wand: true, armR: this.phase === 'hold' ? -0.1 : -0.35, glow: Hh.glow, expr: Hh.hurt > 0 ? 'scared' : Hh.expr, talk: G.talking('harry'), lookX: 1 });
    if (Hh.hurt > 0) Art.glow(c, this.HX + 8 * this.HS, this.HY - 177 * this.HS, 30, '255,80,60', Hh.hurt);
    // kámen v kapse
    if (!this.stone) { const px = this.HX + 22 * this.HS, py = this.HY - 52 * this.HS; Art.glow(c, px, py, 22 + Math.sin(this.t * 4) * 5, '255,70,70', 0.6); }
    // štít
    if (this.shield > 0.01) {
      const r = 165 * this.shield;
      const g = c.createRadialGradient(C.x, C.y, r * 0.2, C.x, C.y, r);
      g.addColorStop(0, 'rgba(255,230,140,0)'); g.addColorStop(0.8, `rgba(255,220,120,${0.18 * this.shield})`); g.addColorStop(1, `rgba(255,240,180,${0.5 * this.shield})`);
      c.fillStyle = g; c.beginPath(); c.arc(C.x, C.y, r, 0, TAU); c.fill();
      c.strokeStyle = `rgba(255,240,170,${0.9 * this.shield})`; c.lineWidth = 5; c.beginPath(); c.arc(C.x, C.y, r, 0, TAU); c.stroke();
      for (let i = 0; i < 6; i++) { const a = this.t * 1.5 + i * TAU / 6; Art.star(c, C.x + Math.cos(a) * r, C.y + Math.sin(a) * r, 8, '#fff6c0'); }
    }
    // koule temné magie
    for (const o of this.orbs) {
      Art.glow(c, o.x, o.y, 50 * o.s, '90,255,120', 0.45);
      Art.circle(c, o.x, o.y, 22 * o.s, '#0e1a10', '#5aff7a', 3);
      c.strokeStyle = 'rgba(120,255,150,.7)'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(o.x, o.y, 12 * o.s, o.t * 6, o.t * 6 + 2.4); c.stroke();
      c.beginPath(); c.arc(o.x, o.y, 7 * o.s, -o.t * 8, -o.t * 8 + 2); c.stroke();
    }
    if (this.bolt) {
      const b = this.bolt, rgb = b.gold ? '255,220,120' : '90,255,120';
      Art.glow(c, b.x, b.y, 90, rgb, 0.8); Art.circle(c, b.x, b.y, 26, b.gold ? '#fff3b0' : '#c8ffd0');
    }
    if (this.charge > 0.05) { const F = this.facePos(); Art.glow(c, F.x, F.y, 70 + this.charge * 60 + Math.sin(this.t * 20) * 6, '90,255,120', 0.5 * this.charge); }
    // utíkající stín
    if (this.ghost && this.ghost.a > 0.01) {
      const g = this.ghost;
      Art.hooded(c, g.x, g.y, g.s, { a: g.a, flip: true });
      c.save(); c.globalAlpha = g.a; A_voldInHood(c, g); c.restore();
    }
    if (this.stone) Art.stone(c, this.stone.x, this.stone.y, this.stone.s, 1);
    if (this.trace) this.trace.draw(c);
    // ukazatele
    if (this.phase === 'orbs' && !G.sub) {
      for (let i = 0; i < this.goalOrbs; i++) Art.circle(c, W / 2 + (i - (this.goalOrbs - 1) / 2) * 44, 60, 14, i < this.burst ? '#ffd84a' : 'rgba(255,255,255,.2)', '#fff', 2);
    }
    if (this.phase === 'hold' && !G.sub) {
      const k = clamp(this.power / this.goalPower, 0, 1);
      Art.rr(c, W / 2 - 200, 44, 400, 26, 13); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
      Art.rr(c, W / 2 - 196, 48, 392 * k, 18, 9); c.fillStyle = '#ffd84a'; c.fill();
      Art.star(c, W / 2 + 214, 57, 18, k >= 1 ? '#ffd84a' : 'rgba(255,255,255,.4)', '#8a5a10');
      if (!this.holding) { Art.glow(c, C.x, C.y + 20, 70 + Math.sin(this.t * 5) * 10, '255,240,170', 0.5); drawHand(c, C.x + 10, C.y + 10 + Math.sin(this.t * 5) * 6); }
    }
    if (this.flash > 0) { c.fillStyle = `rgba(255,250,225,${this.flash})`; c.fillRect(0, 0, W, H); }
  },
  down(p) {
    if (this.phase !== 'orbs') return;
    let best = null, bd = 80;
    for (const o of this.orbs) { const d = dist(p.x, p.y, o.x, o.y); if (d < bd) { bd = d; best = o; } }
    if (best) {
      best.dead = true; this.burst++;
      Sound.burst(); G.sparkle(best.x, best.y, 18);
      G.textPart(best.x, best.y - 40, this.burst + '', '#ffe08a', 38);
    }
  }
};
// tvář Voldemorta v kápi utíkajícího stínu
function A_voldInHood(c, g) { Art.voldFace(c, g.x - 6 * g.s, g.y - 190 * g.s, 0.55 * g.s, {}); }
