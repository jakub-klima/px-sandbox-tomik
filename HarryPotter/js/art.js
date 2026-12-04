'use strict';
// ============================================================
//  KRESBY – postavy a předměty kreslené přímo na canvas
// ============================================================
const Art = {};
(function (A) {
  const OL = '#2b1a12';

  // ---------- pomocníci ----------
  const rr = (c, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  A.rr = rr;
  const circle = (c, x, y, r, fill, stroke, lw) => {
    c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
  };
  A.circle = circle;
  const ell = (c, x, y, rx, ry, rot, fill, stroke, lw) => {
    c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
  };
  A.ell = ell;
  A.starPath = (c, x, y, r, rot = -Math.PI / 2, inner = 0.45, n = 5) => {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const rr2 = i % 2 ? r * inner : r, a = rot + i * Math.PI / n;
      c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
    }
    c.closePath();
  };
  A.star = (c, x, y, r, fill, stroke, rot = -Math.PI / 2) => {
    if (r <= 0.2) return;
    A.starPath(c, x, y, r, rot);
    c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = Math.max(2, r * 0.1); c.lineJoin = 'round'; c.stroke(); }
  };
  A.glow = (c, x, y, r, rgb, alpha = 1) => {
    if (r <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(0.4, `rgba(${rgb},${alpha * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  };
  let seed = 1;
  A.seed = s => { seed = s; };
  A.rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ---------- pergamen / tlačítka / erb ----------
  A.parchment = (c, x, y, w, h) => {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
    rr(c, x, y, w, h, 26);
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#fdf3d6'); g.addColorStop(1, '#eed7a3');
    c.fillStyle = g; c.fill();
    c.shadowColor = 'transparent';
    c.lineWidth = 6; c.strokeStyle = '#8a5a2b'; c.stroke();
    rr(c, x + 12, y + 12, w - 24, h - 24, 18); c.lineWidth = 2; c.strokeStyle = 'rgba(138,90,43,.5)'; c.stroke();
    c.restore();
  };
  A.goButton = (c, x, y, r) => {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
    const g = c.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, '#5fd068'); g.addColorStop(1, '#23862e');
    circle(c, x, y, r, null); c.fillStyle = g; c.fill();
    c.shadowColor = 'transparent';
    c.lineWidth = 5; c.strokeStyle = '#f4c430'; c.stroke();
    c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(x - r * 0.3, y - r * 0.45); c.lineTo(x + r * 0.45, y); c.lineTo(x - r * 0.3, y + r * 0.45); c.closePath();
    c.lineJoin = 'round'; c.lineWidth = r * 0.16; c.strokeStyle = '#fff'; c.stroke(); c.fill();
    c.restore();
  };
  A.playButton = (c, x, y, r) => {
    c.save();
    A.glow(c, x, y, r * 1.6, '255,215,90', 0.45);
    const g = c.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, '#ffe680'); g.addColorStop(1, '#d99a12');
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
    circle(c, x, y, r); c.fillStyle = g; c.fill();
    c.shadowColor = 'transparent';
    c.lineWidth = 7; c.strokeStyle = '#7a1a1a'; c.stroke();
    c.fillStyle = '#7a1a1a';
    c.beginPath(); c.moveTo(x - r * 0.28, y - r * 0.42); c.lineTo(x + r * 0.46, y); c.lineTo(x - r * 0.28, y + r * 0.42); c.closePath();
    c.lineJoin = 'round'; c.lineWidth = r * 0.12; c.strokeStyle = '#7a1a1a'; c.stroke(); c.fill();
    c.restore();
  };
  // erb Nebelvíru – červeno-zlatý štít se lvem
  A.shield = (c, x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-60, -70); c.lineTo(60, -70); c.lineTo(60, -10);
    c.quadraticCurveTo(58, 50, 0, 80); c.quadraticCurveTo(-58, 50, -60, -10); c.closePath();
    c.fillStyle = '#a4161a'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#f4c430'; c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = '#7a0f12'; c.stroke();
    // lví hlava
    c.fillStyle = '#f4c430';
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.beginPath(); c.moveTo(Math.cos(a - .2) * 26, 2 + Math.sin(a - .2) * 26); c.lineTo(Math.cos(a) * 40, 2 + Math.sin(a) * 40); c.lineTo(Math.cos(a + .2) * 26, 2 + Math.sin(a + .2) * 26); c.fill(); }
    circle(c, 0, 2, 30, '#f4c430');
    circle(c, 0, 6, 21, '#ffd966');
    circle(c, -8, 0, 3.5, '#7a0f12'); circle(c, 8, 0, 3.5, '#7a0f12');
    c.fillStyle = '#7a0f12'; c.beginPath(); c.moveTo(-6, 9); c.lineTo(6, 9); c.lineTo(0, 15); c.closePath(); c.fill();
    c.strokeStyle = '#7a0f12'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 15); c.quadraticCurveTo(-5, 21, -10, 18); c.moveTo(0, 15); c.quadraticCurveTo(5, 21, 10, 18); c.stroke();
    circle(c, -16, -17, 7, '#f4c430'); circle(c, 16, -17, 7, '#f4c430');
    c.restore();
  };

  // ============================================================
  //  DĚTI – Harry, Ron, Hermiona
  // ============================================================
  const KID = {
    harry: { skin: '#f6d3b8', skinD: '#e9a98f', hair: '#231b19', hairL: '#4a3a36', eyes: '#2e8b3e', brow: '#231b19', style: 'messy', glasses: true, scar: true, ph: 0 },
    ron: { skin: '#fadcc8', skinD: '#efb39b', hair: '#e06a24', hairL: '#f59a52', eyes: '#3a74c0', brow: '#c0561a', style: 'ron', freckles: true, ph: 1.3 },
    hermiona: { skin: '#f3cfb2', skinD: '#e3a888', hair: '#7a4826', hairL: '#9c6236', hairD: '#5a3318', eyes: '#6b4226', brow: '#5a3318', style: 'bushy', girl: true, ph: 2.6 },
  };
  A.KID = KID;
  const HARRY_FRINGE = [[52, 4], [44, -10], [38, -4], [32, -20], [24, -12], [18, -30], [10, -33], [2, -35], [-6, -24], [-12, -31], [-20, -16], [-28, -27], [-36, -10], [-42, -19], [-48, -2], [-53, 5]];

  function hairBack(c, K) {
    const blobs = [[-60, -22, 31], [-64, 8, 31], [-61, 38, 29], [-50, 62, 25], [60, -22, 31], [64, 8, 31], [61, 38, 29], [50, 62, 25], [-42, -50, 31], [42, -50, 31], [0, -62, 32], [-22, -60, 30], [22, -60, 30], [-30, 66, 20], [30, 66, 20]];
    c.fillStyle = OL;
    for (const [x, y, r] of blobs) { c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.fill(); }
    c.fillStyle = K.hair;
    for (const [x, y, r] of blobs) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.fillStyle = K.hairD;
    for (const [x, y, r] of [[-52, 48, 16], [52, 48, 16], [-58, 16, 14], [58, 16, 14]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.strokeStyle = K.hairL; c.lineWidth = 3; c.lineCap = 'round';
    for (const [x, y] of [[-62, -10], [62, -10], [-58, 30], [58, 30], [-40, -56], [40, -56]]) { c.beginPath(); c.arc(x, y, 12, -2.2, -0.6); c.stroke(); }
  }

  function hairFront(c, K) {
    c.lineJoin = 'round';
    if (K.style === 'messy') {
      c.fillStyle = K.hair;
      // trčící pramínky
      for (const a of [-2.75, -2.4, -2.05, -1.7, -1.35, -1.0, -0.65, -0.35]) {
        c.beginPath();
        c.moveTo(Math.cos(a - 0.2) * 48, -3 + Math.sin(a - 0.2) * 48);
        c.lineTo(Math.cos(a + 0.1) * 67, -3 + Math.sin(a + 0.1) * 67);
        c.lineTo(Math.cos(a + 0.2) * 48, -3 + Math.sin(a + 0.2) * 48);
        c.closePath(); c.fill();
      }
      c.beginPath(); c.arc(0, -3, 54, Math.PI * 0.96, Math.PI * 2.04);
      for (const [x, y] of HARRY_FRINGE) c.lineTo(x, y);
      c.closePath(); c.fill();
      c.strokeStyle = K.hairL; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.arc(0, -3, 44, -2.5, -1.7); c.stroke();
      c.beginPath(); c.arc(0, -3, 40, -1.3, -0.8); c.stroke();
    } else if (K.style === 'ron') {
      c.fillStyle = K.hair;
      ell(c, -47, -4, 10, 18, 0.1, K.hair); ell(c, 47, -4, 10, 18, -0.1, K.hair);
      c.beginPath(); c.arc(0, -3, 55, Math.PI * 0.96, Math.PI * 2.04);
      c.lineTo(50, -4);
      const pts = [[42, -15], [28, -22], [14, -26], [0, -27], [-14, -26], [-28, -22], [-42, -15]];
      let px = 50, py = -4;
      for (const [x, y] of pts) { c.quadraticCurveTo((px + x) / 2, Math.max(py, y) + 8, x, y); px = x; py = y; }
      c.quadraticCurveTo(-50, -8, -54, 5);
      c.closePath(); c.fill();
      c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = K.hairL; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.arc(0, -3, 45, -2.6, -1.9); c.stroke();
      c.beginPath(); c.arc(0, -3, 45, -1.4, -0.7); c.stroke();
    } else {
      c.fillStyle = OL;
      for (let a = -2.9; a <= -0.2; a += 0.34) { c.beginPath(); c.arc(Math.cos(a) * 52, -3 + Math.sin(a) * 52, 16, 0, TAU); c.fill(); }
      c.fillStyle = K.hair;
      for (let a = -2.9; a <= -0.2; a += 0.34) { c.beginPath(); c.arc(Math.cos(a) * 52, -3 + Math.sin(a) * 52, 13.5, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(0, -3, 55, Math.PI * 0.95, Math.PI * 2.05);
      c.quadraticCurveTo(46, -30, 4, -38);
      c.quadraticCurveTo(-34, -30, -54, 8);
      c.closePath(); c.fill();
      c.strokeStyle = K.hairL; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(6, -36); c.quadraticCurveTo(30, -28, 44, -6); c.stroke();
      c.beginPath(); c.moveTo(-2, -36); c.quadraticCurveTo(-26, -28, -40, -4); c.stroke();
    }
  }

  function face(c, K, st) {
    const t = G.t, expr = st.expr || 'smile';
    const blink = ((t + K.ph) % 4.3) < 0.13;
    const lx = st.lookX || 0, ly = st.lookY || 0;
    // tváře
    c.fillStyle = 'rgba(255,110,110,.28)';
    c.beginPath(); c.ellipse(-31, 20, 9, 6, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(31, 20, 9, 6, 0, 0, TAU); c.fill();
    if (K.freckles) {
      c.fillStyle = 'rgba(190,100,50,.6)';
      for (const [x, y] of [[-30, 12], [-36, 17], [-25, 18], [-31, 23], [30, 12], [36, 17], [25, 18], [31, 23], [-6, 10], [6, 10]]) { c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); }
    }
    // oči
    c.lineCap = 'round';
    for (const sx of [-1, 1]) {
      const ex = sx * 18, ey = 4;
      c.strokeStyle = OL; c.lineWidth = 3.2;
      if (expr === 'sleep') { c.beginPath(); c.arc(ex, ey - 3, 8, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
      else if (expr === 'happy') { c.beginPath(); c.arc(ex, ey + 5, 8, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
      else if (expr === 'dizzy') {
        c.lineWidth = 2.4; c.beginPath();
        for (let i = 0; i < 24; i++) { const a = i * 0.55 + t * 8 * sx, r = i * 0.42; c.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); }
        c.stroke();
      }
      else if (blink && !st.noBlink) { c.beginPath(); c.moveTo(ex - 8, ey + 1); c.lineTo(ex + 8, ey + 1); c.stroke(); }
      else {
        const big = expr === 'wow' || expr === 'scared' ? 1.15 : 1;
        ell(c, ex, ey, 9.5 * big, 11.5 * big, 0, '#fff', OL, 2.2);
        circle(c, ex + lx * 3, ey + 1 + ly * 3, 6.5, K.eyes);
        circle(c, ex + lx * 3, ey + 1 + ly * 3, 3.3, '#111');
        circle(c, ex + lx * 3 - 2, ey - 2 + ly * 3, 2.3, '#fff');
      }
    }
    // obočí
    c.strokeStyle = K.brow; c.lineWidth = 3.8;
    for (const sx of [-1, 1]) {
      const up = expr === 'wow' ? -6 : 0, sc = expr === 'scared' ? 1 : 0, ang = expr === 'angry' ? 1 : 0;
      c.beginPath();
      c.moveTo(sx * 9, -15 + up - sc * 5 + ang * 4);
      c.quadraticCurveTo(sx * 18, -21 + up, sx * 27, -15 + up + sc * 3 - ang * 3);
      c.stroke();
    }
    // nos
    c.strokeStyle = 'rgba(160,80,60,.75)'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(0, 12, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    // pusa
    const talk = st.talk ? Math.abs(Math.sin(t * 13)) : 0;
    c.lineWidth = 3.4; c.strokeStyle = '#7a2a22';
    if (expr === 'happy' || talk > 0.08) {
      const open = expr === 'happy' ? 18 : 5 + talk * 12;
      c.beginPath(); c.moveTo(-13, 25); c.quadraticCurveTo(0, 25 + open * 1.6, 13, 25); c.closePath();
      c.fillStyle = '#7a2a22'; c.fill();
      c.save(); c.clip(); ell(c, 0, 25 + open * 1.05, 8, 5, 0, '#e9727a'); c.restore();
    } else if (expr === 'wow') { ell(c, 0, 30, 6.5, 8.5, 0, '#7a2a22'); }
    else if (expr === 'scared') {
      c.beginPath(); c.moveTo(-11, 31);
      c.quadraticCurveTo(-6, 26, -2, 31); c.quadraticCurveTo(3, 36, 7, 31); c.quadraticCurveTo(10, 27, 12, 30); c.stroke();
    }
    else if (expr === 'sleep') { circle(c, 0, 30, 4.5, null, '#7a2a22', 2.6); }
    else if (expr === 'dizzy') { c.beginPath(); c.moveTo(-10, 30); c.quadraticCurveTo(0, 24, 10, 31); c.stroke(); }
    else if (expr === 'angry') { c.beginPath(); c.moveTo(-10, 30); c.lineTo(10, 30); c.stroke(); }
    else { c.beginPath(); c.arc(0, 19, 12, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
  }

  function glasses(c) {
    c.strokeStyle = '#1a1a1a'; c.lineWidth = 3.4;
    circle(c, -18, 4, 14.5, 'rgba(200,230,255,.12)', '#1a1a1a', 3.4);
    circle(c, 18, 4, 14.5, 'rgba(200,230,255,.12)', '#1a1a1a', 3.4);
    c.beginPath(); c.moveTo(-4, 2); c.quadraticCurveTo(0, -3, 4, 2); c.stroke();
    c.beginPath(); c.moveTo(-32, 1); c.lineTo(-47, -2); c.moveTo(32, 1); c.lineTo(47, -2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2;
    c.beginPath(); c.arc(-18, 4, 10, -2.4, -1.7); c.stroke();
    c.beginPath(); c.arc(18, 4, 10, -2.4, -1.7); c.stroke();
  }
  function scar(c) {
    c.strokeStyle = '#c23b30'; c.lineWidth = 2.8; c.lineJoin = 'miter'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1, -30); c.lineTo(8, -24); c.lineTo(2, -22); c.lineTo(8, -15); c.stroke();
  }

  // hlava dítěte (střed x,y, poloměr r)
  A.head = (c, who, x, y, r, st = {}) => {
    const K = KID[who]; const s = r / 50;
    c.save(); c.translate(x, y); c.scale(s, s); if (st.tilt) c.rotate(st.tilt);
    if (!st.noBack && K.style === 'bushy') hairBack(c, K);
    for (const sx of [-1, 1]) { circle(c, sx * 49, 6, 10, K.skin, OL, 2.5); circle(c, sx * 49, 6, 4.5, K.skinD); }
    circle(c, 0, 0, 50, K.skin, OL, 3);
    // jemný stín na bradě
    c.save(); c.beginPath(); c.arc(0, 0, 48.5, 0, TAU); c.clip();
    c.fillStyle = 'rgba(200,120,90,.12)'; c.beginPath(); c.arc(0, 60, 40, 0, TAU); c.fill();
    c.restore();
    face(c, K, st);
    hairFront(c, K);
    if (K.glasses) glasses(c);
    if (K.scar) scar(c);
    if (st.hat) { /* klobouk kreslí scéna */ }
    c.restore();
  };

  // celé dítě – x,y = mezi chodidly, s = měřítko (s=1 → výška ~215 px)
  A.kid = (c, who, x, y, s, st = {}) => {
    const K = KID[who];
    const flip = st.flip ? -1 : 1;
    const t = G.t;
    const pose = st.pose || 'stand';
    const robe = st.robe || '#27242f';
    const robeL = st.robeL || '#3b3746';
    c.save(); c.translate(x, y); if (st.rot) c.rotate(st.rot); c.scale(s * flip, s);
    let bob = 0, lL = 0, lR = 0;
    if (st.walk != null) { bob = -Math.abs(Math.sin(st.walk)) * 5; lL = Math.max(0, Math.sin(st.walk)) * 9; lR = Math.max(0, -Math.sin(st.walk)) * 9; }
    if (st.jump) bob -= st.jump;
    if (pose !== 'broom' && !st.noShadow) {
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, 48 - Math.min(20, (st.jump || 0) * 0.3), 9, 0, 0, TAU); c.fill();
    }
    if (pose === 'broom') bob += Math.sin(t * 3) * 3;
    c.translate(0, bob);
    if (K.style === 'bushy') { c.save(); c.translate(0, -150); hairBack(c, K); c.restore(); }
    // nohy
    c.lineJoin = 'round';
    if (pose === 'broom') {
      for (const sx of [-1, 1]) {
        c.strokeStyle = K.girl ? K.skin : '#4a4855'; c.lineWidth = 14; c.lineCap = 'round';
        c.beginPath(); c.moveTo(sx * 12, -40); c.lineTo(sx * 22, -8); c.stroke();
        ell(c, sx * 26, -4, 13, 7, sx * 0.3, '#1b1b1b', OL, 2);
      }
    } else {
      for (const [sx, lift] of [[-1, lL], [1, lR]]) {
        rr(c, sx * 13 - 7, -38 - lift, 14, 32, 5);
        c.fillStyle = K.girl ? K.skin : '#4a4855'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
        if (K.girl) { rr(c, sx * 13 - 7, -20 - lift, 14, 14, 3); c.fillStyle = '#8d8d99'; c.fill(); }
        ell(c, sx * 15, -5 - lift, 13.5, 7.5, 0, '#1b1b1b', OL, 2);
        ell(c, sx * 15 - 3, -8 - lift, 5, 2, 0, 'rgba(255,255,255,.25)');
      }
    }
    // hábit
    c.beginPath();
    c.moveTo(-24, -102);
    c.bezierCurveTo(-40, -100, -42, -80, -44, -60);
    c.lineTo(-51, -24); c.quadraticCurveTo(0, -12, 51, -24);
    c.lineTo(44, -60);
    c.bezierCurveTo(42, -80, 40, -100, 24, -102);
    c.closePath();
    c.fillStyle = robe; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
    c.save(); c.clip();
    c.fillStyle = robeL; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(-26, -60, 10, 40, 0.1, 0, TAU); c.fill();
    c.restore();
    if (st.robe === undefined || st.tie !== false) {
      // svetr + košile + kravata
      c.beginPath(); c.moveTo(-15, -102); c.lineTo(15, -102); c.lineTo(0, -64); c.closePath();
      c.fillStyle = '#8f8f97'; c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.moveTo(-15, -102); c.lineTo(-1, -102); c.lineTo(-7, -90); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(15, -102); c.lineTo(1, -102); c.lineTo(7, -90); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-3.5, -99); c.lineTo(3.5, -99); c.lineTo(5, -74); c.lineTo(0, -68); c.lineTo(-5, -74); c.closePath();
      c.fillStyle = '#a4161a'; c.fill();
      c.strokeStyle = '#f4c430'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-4, -92); c.lineTo(4, -95); c.moveTo(-4.5, -84); c.lineTo(4.5, -87); c.moveTo(-5, -76); c.lineTo(5, -79); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -64); c.lineTo(0, -20); c.stroke();
      // malý erb
      c.save(); c.translate(-25, -76); c.scale(0.14, 0.14); A.shield(c, 0, 0, 1); c.restore();
    } else {
      // famfrpálový dres
      c.strokeStyle = '#f4c430'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-14, -102); c.lineTo(0, -88); c.lineTo(14, -102); c.stroke();
      c.save(); c.translate(0, -66); c.scale(0.2, 0.2); A.shield(c, 0, 0, 1); c.restore();
    }
    // šála
    if (st.scarf) {
      const sw = Math.sin(t * 3) * 0.12;
      c.save(); c.translate(14, -100); c.rotate(sw);
      for (let i = 0; i < 5; i++) { rr(c, -6, i * 9, 13, 9, 2); c.fillStyle = i % 2 ? '#f4c430' : '#a4161a'; c.fill(); }
      c.restore();
      rr(c, -28, -110, 56, 15, 7); c.fillStyle = '#a4161a'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#f4c430'; for (const xx of [-16, 0, 16]) c.fillRect(xx - 3, -109, 6, 13);
    }
    // ruce
    const armL = st.armL != null ? st.armL : (pose === 'broom' ? 0.75 : 1.95);
    const armR = st.armR != null ? st.armR : (pose === 'broom' ? 0.45 : 1.2);
    const arm = (sx, ang) => {
      const shx = sx * 28, shy = -90;
      const ex = shx + Math.cos(ang) * 44, ey = shy + Math.sin(ang) * 44;
      c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 21; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = robe; c.lineWidth = 16; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      circle(c, ex, ey, 9.5, K.skin, OL, 2.2);
      return [ex, ey];
    };
    arm(-1, armL);
    const [hx, hy] = arm(1, armR);
    let tip = null;
    if (st.wand) {
      const wa = st.wandAng != null ? st.wandAng : armR;
      const tx = hx + Math.cos(wa) * 46, ty = hy + Math.sin(wa) * 46;
      c.strokeStyle = '#2b1a0e'; c.lineWidth = 7; c.beginPath(); c.moveTo(hx - Math.cos(wa) * 6, hy - Math.sin(wa) * 6); c.lineTo(tx, ty); c.stroke();
      c.strokeStyle = '#7a4a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx - Math.cos(wa) * 5, hy - Math.sin(wa) * 5); c.lineTo(tx, ty); c.stroke();
      circle(c, hx, hy, 9.5, K.skin, OL, 2.2);
      if (st.glow) { A.glow(c, tx, ty, 26 * st.glow + 8, '255,245,190', 0.95); circle(c, tx, ty, 4, '#fffde8'); }
      tip = { x: x + flip * s * tx, y: y + s * (ty + bob) };
    }
    // koště
    if (pose === 'broom') {
      c.save(); c.translate(0, -44);
      c.fillStyle = '#d9a645'; c.strokeStyle = '#8a5a1a'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-70, -4); c.lineTo(-128, -20); c.lineTo(-136, 2); c.lineTo(-126, 20); c.lineTo(-70, 6); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(120,70,10,.6)'; c.lineWidth = 1.5;
      for (let i = -12; i <= 12; i += 6) { c.beginPath(); c.moveTo(-74, i * 0.3); c.lineTo(-130, i * 1.2); c.stroke(); }
      rr(c, -78, -8, 12, 16, 3); c.fillStyle = '#7a4a22'; c.fill();
      c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 11; c.beginPath(); c.moveTo(-72, 0); c.lineTo(104, -6); c.stroke();
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 7; c.beginPath(); c.moveTo(-72, 0); c.lineTo(104, -6); c.stroke();
      c.strokeStyle = '#b07a42'; c.lineWidth = 2; c.beginPath(); c.moveTo(-60, -2); c.lineTo(100, -8); c.stroke();
      c.restore();
      circle(c, -28 + Math.cos(armL) * 44, -90 + Math.sin(armL) * 44, 9.5, K.skin, OL, 2.2);
      circle(c, 28 + Math.cos(armR) * 44, -90 + Math.sin(armR) * 44, 9.5, K.skin, OL, 2.2);
    }
    A.head(c, who, 0, -150, 50, Object.assign({}, st, { noBack: true, tilt: st.headTilt }));
    c.restore();
    return { tip, headX: x, headY: y + s * (bob - 150) };
  };

  // ============================================================
  //  HAGRID
  // ============================================================
  A.hagridHead = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const hair = '#2a1c13', t = G.t;
    // vlasy + vousy
    c.fillStyle = hair;
    for (const [bx, by, r] of [[0, -30, 70], [-55, -5, 40], [55, -5, 40], [-48, 40, 40], [48, 40, 40], [0, 60, 52], [-25, 80, 38], [25, 80, 38], [0, 100, 30]]) { c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); }
    c.strokeStyle = '#4a3424'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const a = i * 0.45; c.beginPath(); c.arc(Math.cos(a) * 40, 40 + Math.sin(a) * 30, 10, 0, 2); c.stroke(); }
    // obličej
    ell(c, 0, -8, 40, 32, 0, '#efc29d');
    c.fillStyle = 'rgba(230,110,100,.35)'; ell(c, -24, 6, 10, 7, 0, 'rgba(230,110,100,.35)'); ell(c, 24, 6, 10, 7, 0, 'rgba(230,110,100,.35)');
    const blink = (t % 3.7) < 0.12;
    for (const sx of [-1, 1]) {
      if (blink || st.expr === 'happy') { c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(sx * 15, -10, 6, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
      else { circle(c, sx * 15, -12, 6.5, '#111'); circle(c, sx * 15 - 2, -14, 2.2, '#fff'); }
    }
    c.strokeStyle = hair; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-28, -28); c.quadraticCurveTo(-15, -36, -4, -28); c.stroke();
    c.beginPath(); c.moveTo(28, -28); c.quadraticCurveTo(15, -36, 4, -28); c.stroke();
    ell(c, 0, 2, 11, 9, 0, '#e2a07e');
    // knír a pusa
    c.fillStyle = hair;
    ell(c, -12, 18, 16, 7, 0.2, hair); ell(c, 12, 18, 16, 7, -0.2, hair);
    const talk = st.talk ? Math.abs(Math.sin(t * 11)) : 0;
    ell(c, 0, 30, 10, 3 + talk * 7, 0, '#7a2a22');
    c.restore();
  };
  A.hagrid = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 100, 15, 0, 0, TAU); c.fill();
    const coat = '#6b4a2e', coatD = '#4f3520', coatL = '#86603d';
    // boty a nohy
    rr(c, -62, -100, 52, 90, 10); c.fillStyle = '#3f2c1d'; c.fill();
    rr(c, 10, -100, 52, 90, 10); c.fill();
    ell(c, -38, -12, 36, 16, 0, '#2a1d12', OL, 3); ell(c, 38, -12, 36, 16, 0, '#2a1d12', OL, 3);
    // kabát
    c.beginPath(); c.moveTo(-80, -262);
    c.bezierCurveTo(-120, -240, -118, -120, -112, -60);
    c.quadraticCurveTo(0, -40, 112, -60);
    c.bezierCurveTo(118, -120, 120, -240, 80, -262);
    c.closePath(); c.fillStyle = coat; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
    c.fillStyle = coatL; c.beginPath(); c.moveTo(-40, -262); c.lineTo(-10, -150); c.lineTo(-30, -262); c.closePath(); c.fill();
    c.strokeStyle = coatD; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -200); c.lineTo(0, -58); c.stroke();
    for (const yy of [-180, -140, -100]) circle(c, -12, yy, 6, '#c9a36a', OL, 1.5);
    rr(c, -95, -130, 50, 40, 8); c.fillStyle = coatD; c.fill();
    rr(c, 45, -130, 50, 40, 8); c.fill();
    // pásek
    rr(c, -114, -168, 228, 16, 4); c.fillStyle = '#3a2618'; c.fill();
    rr(c, -12, -172, 24, 24, 4); c.strokeStyle = '#c9a36a'; c.lineWidth = 4; c.stroke();
    // ruce
    const armA = st.wave ? -0.6 + Math.sin(G.t * 7) * 0.35 : 1.25;
    for (const [sx, ang] of [[-1, Math.PI - 1.25], [1, armA]]) {
      const shx = sx * 92, shy = -232;
      const ex = shx + Math.cos(ang) * 100, ey = shy + Math.sin(ang) * 100;
      c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 46; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = coat; c.lineWidth = 40; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      circle(c, ex, ey, 21, '#efc29d', OL, 3);
    }
    A.hagridHead(c, 0, -315, 1, st);
    c.restore();
  };

  // ============================================================
  //  BRUMBÁL
  // ============================================================
  A.dumbledoreHead = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const white = '#eeeeee', t = G.t;
    // vlasy
    c.fillStyle = white;
    for (const [bx, by, r] of [[-38, 10, 22], [38, 10, 22], [-42, 40, 18], [42, 40, 18], [-40, 66, 14], [40, 66, 14]]) { c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); }
    circle(c, 0, 0, 38, '#f2d5c0', OL, 2.5);
    // vousy
    c.beginPath(); c.moveTo(-34, 12); c.quadraticCurveTo(-40, 80, 0, 140); c.quadraticCurveTo(40, 80, 34, 12);
    c.quadraticCurveTo(0, 40, -34, 12); c.fillStyle = white; c.fill(); c.strokeStyle = '#bbb'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#cfcfcf'; c.lineWidth = 2;
    for (const xx of [-16, 0, 16]) { c.beginPath(); c.moveTo(xx, 40); c.quadraticCurveTo(xx * 0.5, 90, xx * 0.2, 125); c.stroke(); }
    // knír
    ell(c, -11, 20, 14, 6, 0.3, white); ell(c, 11, 20, 14, 6, -0.3, white);
    const talk = st.talk ? Math.abs(Math.sin(t * 10)) : 0;
    if (talk > 0.1) ell(c, 0, 29, 7, 2 + talk * 5, 0, '#7a2a22');
    // oči + brýle půlměsíčky
    const blink = (t % 4.6) < 0.12;
    for (const sx of [-1, 1]) {
      if (blink) { c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx * 13 - 5, -4); c.lineTo(sx * 13 + 5, -4); c.stroke(); }
      else { circle(c, sx * 13, -4, 4, '#3a7fc0'); circle(c, sx * 13, -4, 2, '#111'); circle(c, sx * 13 - 1, -5.5, 1.2, '#fff'); }
      c.strokeStyle = '#c9a36a'; c.lineWidth = 2.5; c.beginPath(); c.arc(sx * 13, -2, 10, 0.05 * Math.PI, 0.95 * Math.PI); c.moveTo(sx * 3, -1); c.lineTo(sx * 23, -1); c.stroke();
    }
    c.strokeStyle = white; c.lineWidth = 4; c.beginPath(); c.moveTo(-22, -16); c.lineTo(-6, -14); c.moveTo(22, -16); c.lineTo(6, -14); c.stroke();
    // nos
    c.fillStyle = '#e8bba2'; c.beginPath(); c.moveTo(-2, -8); c.quadraticCurveTo(8, 6, 2, 13); c.quadraticCurveTo(-4, 12, -5, 8); c.closePath(); c.fill();
    // klobouk
    c.beginPath(); c.moveTo(-44, -18); c.quadraticCurveTo(-20, -70, 10, -120); c.quadraticCurveTo(30, -138, 46, -118); c.quadraticCurveTo(26, -110, 20, -90); c.quadraticCurveTo(30, -50, 44, -18); c.quadraticCurveTo(0, -30, -44, -18);
    c.fillStyle = '#5e2a8c'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    A.star(c, -4, -54, 7, '#f4c430'); A.star(c, 14, -84, 5, '#f4c430'); A.star(c, -18, -32, 5, '#f4c430');
    ell(c, 0, -20, 50, 10, 0, '#4a1f70', OL, 2);
    c.restore();
  };
  A.dumbledore = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 80, 12, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-46, -228); c.bezierCurveTo(-70, -200, -80, -80, -86, 0); c.lineTo(86, 0); c.bezierCurveTo(80, -80, 70, -200, 46, -228); c.closePath();
    const g = c.createLinearGradient(0, -230, 0, 0); g.addColorStop(0, '#6e34a3'); g.addColorStop(1, '#4a1f70');
    c.fillStyle = g; c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    A.seed(7);
    for (let i = 0; i < 14; i++) A.star(c, -60 + A.rnd() * 120, -200 + A.rnd() * 190, 4 + A.rnd() * 4, '#f4c430');
    for (const [sx, ang] of [[-1, Math.PI - 1.1], [1, st.raise ? -0.9 + Math.sin(G.t * 3) * 0.1 : 1.1]]) {
      const shx = sx * 50, shy = -210, ex = shx + Math.cos(ang) * 80, ey = shy + Math.sin(ang) * 80;
      c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 34; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = '#5e2a8c'; c.lineWidth = 29; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      circle(c, ex, ey, 11, '#f2d5c0', OL, 2);
    }
    A.dumbledoreHead(c, 0, -262, 1, st);
    c.restore();
  };

  // ============================================================
  //  SOVA HEDVIKA
  // ============================================================
  A.owl = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s);
    if (st.flap != null) {
      for (const sx of [-1, 1]) {
        c.save(); c.translate(sx * 20, -8); c.rotate(sx * (-0.35 + st.flap * 0.85));
        c.beginPath(); c.ellipse(sx * 36, 0, 40, 14, 0, 0, TAU); c.fillStyle = '#fbfbf6'; c.fill(); c.strokeStyle = '#9aa0a8'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = '#7c838c'; c.lineWidth = 2;
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sx * (52 + i * 6), -8 + i * 4); c.lineTo(sx * (64 + i * 4), -2 + i * 4); c.stroke(); }
        c.restore();
      }
    }
    ell(c, 0, 0, 30, 38, 0, '#fbfbf6', '#8e959e', 2.2);
    if (st.flap == null) {
      ell(c, -24, 6, 12, 26, 0.15, '#f1f1ea', '#a3a9b0', 1.5);
      ell(c, 24, 6, 12, 26, -0.15, '#f1f1ea', '#a3a9b0', 1.5);
    }
    c.strokeStyle = '#8e959e'; c.lineWidth = 1.8;
    for (const [px, py] of [[-10, 12], [8, 18], [-4, 24], [12, 6], [-14, 28]]) { c.beginPath(); c.moveTo(px - 3, py - 2); c.lineTo(px, py + 1); c.lineTo(px + 3, py - 2); c.stroke(); }
    ell(c, 0, -15, 24, 17, 0, '#ffffff');
    const blink = st.blink || ((G.t + 0.7) % 5) < 0.12;
    for (const sx of [-1, 1]) {
      if (blink) { c.strokeStyle = '#333'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx * 10 - 6, -16); c.lineTo(sx * 10 + 6, -16); c.stroke(); }
      else { circle(c, sx * 10, -16, 8, '#f7c614', '#5b4a12', 1.6); circle(c, sx * 10, -16, 4.3, '#111'); circle(c, sx * 10 - 1.6, -17.8, 1.6, '#fff'); }
    }
    c.fillStyle = '#3d3d3d'; c.beginPath(); c.moveTo(-4, -9); c.lineTo(4, -9); c.lineTo(0, -1); c.closePath(); c.fill();
    c.strokeStyle = '#555'; c.lineWidth = 2.5;
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 9, 34); c.lineTo(sx * 7, 41); c.moveTo(sx * 9, 34); c.lineTo(sx * 12, 41); c.stroke(); }
    if (st.letter) A.letter(c, 0, 50, 0.55, 0.08);
    c.restore();
  };

  // ============================================================
  //  DOPIS
  // ============================================================
  A.letter = (c, x, y, s, rot = 0, open = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
    rr(c, -40, -27, 80, 54, 5); c.fillStyle = '#f5e6bd'; c.fill();
    c.shadowColor = 'transparent';
    c.strokeStyle = '#b08a4a'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#c9a56a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-38, 25); c.lineTo(-8, 2); c.moveTo(38, 25); c.lineTo(8, 2); c.stroke();
    c.beginPath(); c.moveTo(-38, -25); c.lineTo(0, 6); c.lineTo(38, -25); c.closePath(); c.fillStyle = '#efdcae'; c.fill(); c.stroke();
    circle(c, 0, 5, 10, '#b3261e', '#7a1410', 2);
    c.fillStyle = '#7a1410'; c.font = `800 13px ${TFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B', 0, 6);
    c.restore();
  };

  // ============================================================
  //  MOUDRÝ KLOBOUK
  // ============================================================
  A.hat = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.rotate(st.rot || 0); c.scale(s, s);
    const talk = st.talk ? Math.abs(Math.sin(G.t * 11)) : 0;
    ell(c, 0, 0, 100, 24, 0, '#4f3721', OL, 3);
    c.beginPath(); c.moveTo(-62, -4);
    c.bezierCurveTo(-58, -70, -42, -140, -8, -186);
    c.quadraticCurveTo(28, -216, 66, -180);
    c.quadraticCurveTo(48, -176, 28, -160);
    c.bezierCurveTo(40, -110, 56, -60, 62, -4);
    c.closePath();
    const g = c.createLinearGradient(-60, 0, 60, -120); g.addColorStop(0, '#5e4329'); g.addColorStop(0.5, '#8a6a45'); g.addColorStop(1, '#6b4f32');
    c.fillStyle = g; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
    // záplata
    c.save(); c.translate(20, -128); c.rotate(0.25);
    rr(c, -14, -12, 28, 24, 3); c.fillStyle = '#7d5a36'; c.fill();
    c.setLineDash([4, 4]); c.strokeStyle = '#3e2a17'; c.lineWidth = 1.8; c.stroke(); c.setLineDash([]);
    c.restore();
    // vrásky / obličej
    c.strokeStyle = '#3e2a17'; c.lineCap = 'round'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-40, -100); c.quadraticCurveTo(-24, -112, -8, -100); c.stroke();
    c.beginPath(); c.moveTo(8, -104); c.quadraticCurveTo(24, -116, 40, -102); c.stroke();
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(-36, -88); c.quadraticCurveTo(-24, -80, -12, -88); c.stroke();
    c.beginPath(); c.moveTo(12, -92); c.quadraticCurveTo(24, -84, 36, -92); c.stroke();
    if (talk > 0.05 || st.open) {
      const o = st.open ? 16 : 4 + talk * 16;
      ell(c, 0, -48, 30, o, 0, '#2a1a0c');
      ell(c, 0, -48 + o * 0.4, 16, o * 0.4, 0, '#4a2c16');
    } else {
      c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -50); c.quadraticCurveTo(0, -40, 30, -52); c.stroke();
    }
    c.lineWidth = 3; c.strokeStyle = 'rgba(40,25,10,.5)';
    c.beginPath(); c.moveTo(-50, -20); c.quadraticCurveTo(-30, -30, -10, -22); c.stroke();
    c.beginPath(); c.moveTo(10, -146); c.quadraticCurveTo(0, -130, 12, -118); c.stroke();
    // přední okraj krempy
    c.beginPath(); c.ellipse(0, 0, 100, 24, 0, 0, Math.PI); c.fillStyle = '#6b4c2e'; c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    c.restore();
  };

  // ============================================================
  //  HRAD
  // ============================================================
  const TOWERS = [
    { x: -300, w: 46, h: 200, roof: 80 }, { x: -250, w: 80, h: 120, roof: 0 }, { x: -178, w: 54, h: 270, roof: 100 },
    { x: -130, w: 120, h: 160, roof: 0 }, { x: -60, w: 40, h: 210, roof: 70 }, { x: -18, w: 66, h: 350, roof: 130 },
    { x: 46, w: 100, h: 200, roof: 0 }, { x: 120, w: 50, h: 290, roof: 110 }, { x: 166, w: 90, h: 140, roof: 0 },
    { x: 236, w: 44, h: 230, roof: 85 }, { x: 274, w: 64, h: 110, roof: 0 },
  ];
  A.castle = (c, x, y, s, o = {}) => {
    const body = o.body || '#1c2148', roof = o.roof || '#151935', win = o.win || '#ffd66b';
    c.save(); c.translate(x, y); c.scale(s, s);
    A.seed(42);
    for (const T of TOWERS) {
      c.fillStyle = body; c.fillRect(T.x, -T.h, T.w, T.h + 5);
      if (T.roof) {
        c.fillStyle = roof; c.beginPath(); c.moveTo(T.x - 8, -T.h); c.lineTo(T.x + T.w / 2, -T.h - T.roof); c.lineTo(T.x + T.w + 8, -T.h); c.closePath(); c.fill();
        c.strokeStyle = roof; c.lineWidth = 3; c.beginPath(); c.moveTo(T.x + T.w / 2, -T.h - T.roof); c.lineTo(T.x + T.w / 2, -T.h - T.roof - 18); c.stroke();
        c.fillStyle = '#c0262d'; c.beginPath(); c.moveTo(T.x + T.w / 2, -T.h - T.roof - 18); c.lineTo(T.x + T.w / 2 + 14, -T.h - T.roof - 14); c.lineTo(T.x + T.w / 2, -T.h - T.roof - 10); c.fill();
      } else {
        c.fillStyle = body;
        for (let cx = T.x; cx < T.x + T.w - 4; cx += 14) c.fillRect(cx, -T.h - 10, 8, 11);
      }
      const cols = Math.max(1, Math.floor(T.w / 22)), rows = Math.floor(T.h / 42);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        if (A.rnd() < 0.45) continue;
        const wx = T.x + (T.w / cols) * (i + 0.5) - 4, wy = -T.h + 22 + j * 42;
        if (o.glow !== false) A.glow(c, wx + 4, wy + 7, 16, '255,200,90', 0.35);
        c.fillStyle = win; c.beginPath(); c.moveTo(wx, wy + 14); c.lineTo(wx, wy + 4); c.arc(wx + 4, wy + 4, 4, Math.PI, 0); c.lineTo(wx + 8, wy + 14); c.closePath(); c.fill();
      }
    }
    // most / hradby
    c.fillStyle = body; c.fillRect(-330, -40, 690, 45);
    for (let cx = -330; cx < 356; cx += 16) c.fillRect(cx, -50, 9, 11);
    c.restore();
  };

  // ============================================================
  //  VLAK, VOZÍK
  // ============================================================
  A.train = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const red = '#b3191f', redD = '#7f1015', gold = '#e8b84a';
    const wheel = (wx, wy, r, rot) => {
      circle(c, wx, wy, r, '#2a2a2a', '#111', 3);
      circle(c, wx, wy, r * 0.78, red);
      c.strokeStyle = '#2a2a2a'; c.lineWidth = 4;
      for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * r * 0.78, wy + Math.sin(a) * r * 0.78); c.stroke(); }
      circle(c, wx, wy, r * 0.2, gold);
    };
    const rot = st.wheel || 0;
    // vagóny
    for (let i = 0; i < (st.cars == null ? 2 : st.cars); i++) {
      const cx = 350 + i * 370;
      rr(c, cx, -215, 350, 168, 14); c.fillStyle = redD; c.fill(); c.strokeStyle = '#3a0a0a'; c.lineWidth = 3; c.stroke();
      rr(c, cx - 6, -232, 362, 26, 12); c.fillStyle = '#3a2a2a'; c.fill();
      for (let k = 0; k < 5; k++) {
        rr(c, cx + 20 + k * 66, -192, 48, 58, 8); c.fillStyle = '#ffe9a8'; c.fill(); c.strokeStyle = gold; c.lineWidth = 3; c.stroke();
        if (st.faces && st.faces[i * 5 + k]) { c.save(); rr(c, cx + 20 + k * 66, -192, 48, 58, 8); c.clip(); st.faces[i * 5 + k](c, cx + 44 + k * 66, -150); c.restore(); }
      }
      c.fillStyle = gold; c.fillRect(cx, -120, 350, 5);
      wheel(cx + 60, -40, 26, rot); wheel(cx + 290, -40, 26, rot);
    }
    // kotel
    rr(c, 40, -196, 250, 112, 20); c.fillStyle = red; c.fill(); c.strokeStyle = '#3a0a0a'; c.lineWidth = 3; c.stroke();
    c.fillStyle = gold; for (const bx of [100, 170, 240]) c.fillRect(bx, -196, 6, 112);
    ell(c, 40, -140, 26, 56, 0, '#2a2a2a', '#111', 3);
    circle(c, 28, -150, 10, '#ffe9a8'); A.glow(c, 28, -150, 30, '255,233,168', 0.6);
    // komín a dóm
    rr(c, 70, -262, 36, 70, 4); c.fillStyle = '#2a2a2a'; c.fill();
    rr(c, 62, -272, 52, 16, 5); c.fill();
    ell(c, 190, -198, 24, 16, 0, gold, '#8a6a20', 2);
    // kabina
    rr(c, 270, -268, 90, 220, 8); c.fillStyle = red; c.fill(); c.strokeStyle = '#3a0a0a'; c.lineWidth = 3; c.stroke();
    rr(c, 262, -282, 106, 20, 8); c.fillStyle = '#2a2a2a'; c.fill();
    rr(c, 285, -250, 60, 56, 8); c.fillStyle = '#ffe9a8'; c.fill(); c.strokeStyle = gold; c.lineWidth = 3; c.stroke();
    // podvozek
    c.fillStyle = '#2a2a2a'; c.fillRect(20, -86, 340, 22);
    c.beginPath(); c.moveTo(20, -70); c.lineTo(-20, -22); c.lineTo(40, -22); c.closePath(); c.fillStyle = '#444'; c.fill();
    wheel(90, -40, 40, rot); wheel(185, -40, 40, rot); wheel(300, -34, 30, rot);
    c.strokeStyle = '#888'; c.lineWidth = 6; c.beginPath(); c.moveTo(90 + Math.cos(rot) * 22, -40 + Math.sin(rot) * 22); c.lineTo(185 + Math.cos(rot) * 22, -40 + Math.sin(rot) * 22); c.stroke();
    // nápis
    c.fillStyle = gold; c.font = `700 20px ${TFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('BRADAVICKÝ EXPRES', 170, -110);
    c.restore();
  };
  A.trolley = (c, x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(75, 0, 90, 10, 0, 0, TAU); c.fill();
    c.strokeStyle = '#555c66'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, -22); c.lineTo(-10, -150); c.lineTo(-34, -152); c.stroke();
    c.beginPath(); c.moveTo(-4, -26); c.lineTo(150, -26); c.stroke();
    circle(c, 18, -12, 13, '#222', '#000', 2); circle(c, 130, -12, 13, '#222', '#000', 2);
    circle(c, 18, -12, 4, '#999'); circle(c, 130, -12, 4, '#999');
    // kufr
    rr(c, 4, -104, 144, 74, 8); c.fillStyle = '#7a4222'; c.fill(); c.strokeStyle = '#3a1d0c'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#4a2610'; c.fillRect(36, -104, 10, 74); c.fillRect(106, -104, 10, 74);
    c.fillStyle = '#d4a849'; for (const [kx, ky] of [[4, -104], [138, -104], [4, -40], [138, -40]]) c.fillRect(kx, ky, 10, 10);
    rr(c, 66, -76, 22, 14, 3); c.fillStyle = '#d4a849'; c.fill();
    // klec se sovou
    c.save(); c.translate(76, -104);
    A.owl(c, 0, -42, 0.62, {});
    c.strokeStyle = '#c9a33a'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-40, 0); c.lineTo(-40, -50); c.quadraticCurveTo(-40, -92, 0, -92); c.quadraticCurveTo(40, -92, 40, -50); c.lineTo(40, 0); c.stroke();
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 11, 0); c.lineTo(i * 11, -60 - (3 - Math.abs(i)) * 9); c.stroke(); }
    c.lineWidth = 5; c.beginPath(); c.moveTo(-44, 0); c.lineTo(44, 0); c.stroke();
    circle(c, 0, -96, 6, null, '#c9a33a', 3);
    c.restore();
    c.restore();
  };

  // ============================================================
  //  ŽÁBY
  // ============================================================
  A.frog = (c, x, y, s, st = {}) => {
    const choc = st.choc !== false;
    const col = choc ? '#6b3e1f' : '#6f7d34', colD = choc ? '#4a2812' : '#4f5a22', colL = choc ? '#93603a' : '#93a352';
    c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s);
    const j = st.jump || 0;
    if (j < 0.3) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 2, 32, 6, 0, 0, TAU); c.fill(); }
    if (j > 0.3) {
      c.strokeStyle = colD; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-14, -12); c.lineTo(-30, 8); c.lineTo(-44, 18); c.stroke();
      c.beginPath(); c.moveTo(14, -12); c.lineTo(28, 8); c.lineTo(20, 22); c.stroke();
    } else {
      ell(c, -22, -10, 14, 11, -0.4, colD, OL, 2); ell(c, 22, -10, 14, 11, 0.4, colD, OL, 2);
      ell(c, -30, 0, 10, 5, 0, colD); ell(c, 30, 0, 10, 5, 0, colD);
    }
    ell(c, 0, -18, 27, 19, 0, col, OL, 2.5);
    ell(c, -6, -24, 12, 6, -0.3, colL);
    if (!choc) for (const [px, py] of [[-12, -14], [8, -26], [14, -12], [-4, -8]]) circle(c, px, py, 2.5, colD);
    for (const sx of [-1, 1]) {
      circle(c, sx * 12, -34, 9, col, OL, 2);
      circle(c, sx * 12, -35, 6, '#fff'); circle(c, sx * 12 + 1, -35, 3.3, '#111');
    }
    c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.arc(0, -22, 12, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    c.lineWidth = 6; c.strokeStyle = col; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-10, -8); c.lineTo(-12, 0); c.moveTo(10, -8); c.lineTo(12, 0); c.stroke();
    c.restore();
  };

  // ============================================================
  //  PŘEDMĚTY NA KOUZLA
  // ============================================================
  A.feather = (c, x, y, s, rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.moveTo(-55, 12);
    c.bezierCurveTo(-25, -28, 30, -34, 56, -14);
    c.bezierCurveTo(30, 10, -12, 22, -55, 12);
    c.fillStyle = '#fffdf3'; c.fill(); c.strokeStyle = '#b9ae8c'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#d8cfb2'; c.lineWidth = 1.5;
    for (let i = -40; i < 45; i += 9) { c.beginPath(); c.moveTo(i, -i * 0.2 + 2); c.lineTo(i + 10, -i * 0.2 - 14); c.moveTo(i, -i * 0.2 + 2); c.lineTo(i + 8, -i * 0.2 + 12); c.stroke(); }
    c.strokeStyle = '#a89870'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-70, 18); c.quadraticCurveTo(0, -6, 56, -14); c.stroke();
    c.restore();
  };
  A.book = (c, x, y, s, rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    rr(c, -48, -30, 96, 64, 5); c.fillStyle = '#f3ead2'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
    rr(c, -52, -36, 96, 64, 6); c.fillStyle = '#4b2a7a'; c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#3a1f60'; c.fillRect(-52, -36, 14, 64);
    c.strokeStyle = '#f4c430'; c.lineWidth = 2.5;
    rr(c, -30, -26, 64, 44, 4); c.stroke();
    A.star(c, 2, -4, 11, '#f4c430');
    c.restore();
  };
  A.pumpkin = (c, x, y, s, rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    for (const [ox, rx] of [[-26, 24], [26, 24], [-12, 26], [12, 26], [0, 26]]) ell(c, ox, 0, rx, 38, 0, '#f08a24', '#a8510c', 2.5);
    c.fillStyle = 'rgba(255,255,255,.25)'; ell(c, -10, -16, 8, 14, 0.3, 'rgba(255,255,255,.25)');
    c.fillStyle = '#3d7a24'; rr(c, -5, -52, 10, 18, 3); c.fill();
    c.strokeStyle = '#3d7a24'; c.lineWidth = 3; c.beginPath(); c.moveTo(4, -46); c.quadraticCurveTo(22, -56, 24, -40); c.stroke();
    // usměvavý obličej
    c.fillStyle = '#6a2c00';
    c.beginPath(); c.moveTo(-22, -8); c.lineTo(-12, -20); c.lineTo(-4, -8); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(22, -8); c.lineTo(12, -20); c.lineTo(4, -8); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-24, 8); c.quadraticCurveTo(0, 30, 24, 8); c.quadraticCurveTo(0, 18, -24, 8); c.fill();
    c.restore();
  };

  // ============================================================
  //  FAMFRPÁL
  // ============================================================
  A.snitch = (c, x, y, s, flap = 0) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    A.glow(c, 0, 0, 40, '255,220,90', 0.5);
    for (const sx of [-1, 1]) {
      c.save(); c.translate(sx * 10, -4); c.rotate(sx * (-0.35 + Math.sin(flap) * 0.7));
      c.beginPath(); c.moveTo(0, 0);
      c.quadraticCurveTo(sx * 20, -22, sx * 48, -14);
      c.quadraticCurveTo(sx * 36, -4, sx * 44, 2);
      c.quadraticCurveTo(sx * 26, 4, sx * 34, 10);
      c.quadraticCurveTo(sx * 16, 10, 0, 4);
      c.closePath(); c.fillStyle = 'rgba(250,250,240,.95)'; c.fill(); c.strokeStyle = '#b8b2a0'; c.lineWidth = 1.5; c.stroke();
      c.restore();
    }
    const g = c.createRadialGradient(-4, -5, 2, 0, 0, 14); g.addColorStop(0, '#fff6b0'); g.addColorStop(0.5, '#f4c430'); g.addColorStop(1, '#a87a10');
    circle(c, 0, 0, 13, null); c.fillStyle = g; c.fill(); c.strokeStyle = '#7a560a'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(120,80,10,.6)'; c.lineWidth = 1.2;
    c.beginPath(); c.arc(0, 0, 9, -2.5, 0.6); c.stroke();
    c.beginPath(); c.moveTo(-12, 3); c.quadraticCurveTo(0, 8, 12, 3); c.stroke();
    c.restore();
  };
  A.bludger = (c, x, y, s, rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.arc(4, 6, 26, 0, TAU); c.fill();
    const g = c.createRadialGradient(-8, -8, 3, 0, 0, 26); g.addColorStop(0, '#6a6a72'); g.addColorStop(1, '#141418');
    circle(c, 0, 0, 25, null); c.fillStyle = g; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#3a3a40'; c.lineWidth = 3; c.beginPath(); c.moveTo(-25, 0); c.lineTo(25, 0); c.stroke();
    for (let i = -2; i <= 2; i++) circle(c, i * 9, 0, 2, '#8a8a90');
    c.restore();
    // zamračené oči
    c.save(); c.translate(x, y); c.scale(s, s);
    circle(c, -8, -9, 5, '#fff'); circle(c, 8, -9, 5, '#fff');
    circle(c, -7, -8, 2.5, '#111'); circle(c, 7, -8, 2.5, '#111');
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-14, -18); c.lineTo(-3, -14); c.moveTo(14, -18); c.lineTo(3, -14); c.stroke();
    c.restore();
  };

  // ============================================================
  //  TROLL a KYJ
  // ============================================================
  A.club = (c, x, y, s, rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.moveTo(-9, 20); c.lineTo(-14, -60); c.quadraticCurveTo(-34, -120, -20, -160);
    c.quadraticCurveTo(0, -182, 20, -160); c.quadraticCurveTo(34, -120, 14, -60); c.lineTo(9, 20); c.closePath();
    const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#6b4220'); g.addColorStop(0.5, '#9a6a3a'); g.addColorStop(1, '#5a3418');
    c.fillStyle = g; c.fill(); c.strokeStyle = OL; c.lineWidth = 3.5; c.stroke();
    ell(c, -6, -120, 6, 9, 0.2, '#4a2a10'); ell(c, 10, -90, 5, 7, -0.2, '#4a2a10'); ell(c, -2, -150, 4, 5, 0, '#4a2a10');
    c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(-8, -50); c.moveTo(4, -10); c.lineTo(6, -60); c.stroke();
    c.restore();
  };
  A.troll = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.rotate(st.fall || 0); c.scale(s * (st.flip ? -1 : 1), s);
    const sk = '#8c9a6b', skD = '#6a7a4e', skL = '#a9b688';
    const step = st.step || 0;
    if (!st.fall) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 130, 18, 0, 0, TAU); c.fill(); }
    // nohy
    for (const [sx, l] of [[-1, Math.max(0, Math.sin(step)) * 14], [1, Math.max(0, -Math.sin(step)) * 14]]) {
      rr(c, sx * 52 - 28, -110 - l, 56, 100, 22); c.fillStyle = sk; c.fill(); c.strokeStyle = OL; c.lineWidth = 3.5; c.stroke();
      ell(c, sx * 58, -14 - l, 44, 18, 0, skD, OL, 3.5);
      for (const tx of [-24, -8, 8]) circle(c, sx * 58 + sx * tx + sx * 10, -24 - l, 7, skD, OL, 2);
    }
    // tělo
    ell(c, 0, -190, 118, 128, 0, sk, OL, 4);
    ell(c, 0, -160, 78, 84, 0, skL);
    circle(c, 0, -140, 5, skD);
    // bederní rouška
    c.beginPath(); c.moveTo(-108, -120); c.quadraticCurveTo(0, -95, 108, -120); c.lineTo(96, -62);
    c.lineTo(60, -78); c.lineTo(30, -56); c.lineTo(0, -76); c.lineTo(-30, -56); c.lineTo(-60, -78); c.lineTo(-96, -62); c.closePath();
    c.fillStyle = '#7a5a34'; c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#4a3218'; c.lineWidth = 6; c.beginPath(); c.moveTo(-106, -118); c.quadraticCurveTo(0, -93, 106, -118); c.stroke();
    // ruce
    const armR = st.armR != null ? st.armR : 1.15 + Math.sin(step) * 0.08;
    const armL = Math.PI - 1.15 + Math.sin(step) * 0.08;
    let hand = null;
    for (const [sx, ang] of [[-1, armL], [1, armR]]) {
      const shx = sx * 96, shy = -250;
      const ex = shx + Math.cos(ang) * 130, ey = shy + Math.sin(ang) * 130;
      c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 50; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = sk; c.lineWidth = 43; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      if (sx > 0 && st.club) { A.club(c, ex, ey + 6, 1, -0.25 + (st.clubRot || 0)); }
      circle(c, ex, ey, 26, sk, OL, 3.5);
      if (sx > 0) hand = { x: ex, y: ey };
    }
    // hlava
    const hy = -330;
    circle(c, -54, hy + 4, 16, sk, OL, 3); circle(c, 54, hy + 4, 16, sk, OL, 3);
    ell(c, 0, hy, 58, 54, 0, sk, OL, 4);
    c.fillStyle = skD; ell(c, 0, hy - 22, 46, 12, 0, skD);
    const eyes = st.eyes || 'dumb';
    for (const sx of [-1, 1]) {
      const ex = sx * 18, ey = hy - 8;
      c.strokeStyle = OL; c.lineCap = 'round';
      if (eyes === 'sleep') { c.lineWidth = 3.5; c.beginPath(); c.arc(ex, ey - 2, 7, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
      else if (eyes === 'dizzy') {
        c.lineWidth = 2.6; c.beginPath();
        for (let i = 0; i < 22; i++) { const a = i * 0.55 + G.t * 9 * sx, r = i * 0.45; c.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); }
        c.stroke();
      } else {
        circle(c, ex, ey, 8, '#fffbe0', OL, 2);
        circle(c, ex + (st.lookX || 0) * 3, ey + 1 + (st.lookY || 0) * 3, 3.8, '#111');
      }
    }
    ell(c, 0, hy + 12, 20, 16, 0, skD, OL, 3);
    ell(c, -6, hy + 8, 6, 4, 0, 'rgba(255,255,255,.25)');
    c.strokeStyle = OL; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-30, hy + 34); c.quadraticCurveTo(0, hy + 44, 30, hy + 34); c.stroke();
    c.fillStyle = '#fffbe0';
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 16, hy + 37); c.lineTo(sx * 20, hy + 24); c.lineTo(sx * 24, hy + 36); c.closePath(); c.fill(); c.lineWidth = 1.5; c.stroke(); }
    for (const [wx, wy] of [[-30, hy - 30], [34, hy + 18], [-60, -240], [70, -170]]) circle(c, wx, wy, 5, skD);
    c.restore();
    return hand;
  };

  // ============================================================
  //  CHLOUPEK – trojhlavý pes, HARFA
  // ============================================================
  A.dogHead = (c, x, y, s, st = {}) => {
    const fur = '#8b5a2b', furD = '#6b4220', furL = '#b98552';
    const sleep = st.sleep || 0, growl = st.growl || 0, t = G.t;
    c.save(); c.translate(x, y); c.rotate(st.rot || 0); c.scale(s, s);
    // uši
    for (const sx of [-1, 1]) {
      c.save(); c.translate(sx * 58, -40); c.rotate(sx * (0.5 + sleep * 0.4 + Math.sin(t * 2 + sx) * 0.05));
      ell(c, 0, 30, 24, 46, 0, furD, OL, 3);
      c.restore();
    }
    circle(c, 0, 0, 76, fur, OL, 4);
    ell(c, 0, -46, 30, 16, 0, furL);
    // čenich
    ell(c, 0, 34, 48, 36, 0, furL, OL, 3);
    ell(c, 0, 14, 18, 12, 0, '#1d1210'); ell(c, -5, 10, 6, 3.5, 0, 'rgba(255,255,255,.4)');
    c.strokeStyle = OL; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 26); c.lineTo(0, 38); c.stroke();
    if (growl > 0.05) {
      c.beginPath(); c.moveTo(-28, 46); c.quadraticCurveTo(0, 36, 28, 46); c.lineTo(22, 58); c.quadraticCurveTo(0, 52, -22, 58); c.closePath();
      c.fillStyle = '#5a1a1a'; c.fill(); c.stroke();
      c.fillStyle = '#fff';
      for (const tx of [-16, -6, 6, 16]) { c.beginPath(); c.moveTo(tx - 4, 44); c.lineTo(tx, 52); c.lineTo(tx + 4, 44); c.fill(); }
    } else if (sleep > 0.5) {
      c.beginPath(); c.moveTo(-20, 44); c.quadraticCurveTo(-10, 50, 0, 40); c.quadraticCurveTo(10, 50, 20, 44); c.stroke();
    } else {
      c.beginPath(); c.moveTo(-26, 42); c.quadraticCurveTo(-12, 54, 0, 40); c.quadraticCurveTo(12, 54, 26, 42); c.stroke();
      const tl = 14 + Math.sin(t * 6 + (st.ph || 0)) * 3;
      c.beginPath(); c.moveTo(6, 48); c.quadraticCurveTo(10, 50 + tl * 2, 20, 48 + tl * 1.4); c.quadraticCurveTo(24, 46, 18, 46); c.closePath();
      ell(c, 13, 50 + tl * 0.7, 9, tl * 0.75, 0, '#e86a7a', OL, 2.5);
    }
    // oči
    for (const sx of [-1, 1]) {
      const ex = sx * 30, ey = -14;
      if (sleep > 0.5) { c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(ex, ey - 2, 11, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
      else {
        const lid = sleep * 2;
        circle(c, ex, ey, 14, '#fff', OL, 2.5);
        circle(c, ex + (st.lookX || 0) * 4, ey + 2, 8, '#3a2210'); circle(c, ex - 3 + (st.lookX || 0) * 4, ey - 2, 3, '#fff');
        if (lid > 0.05) { c.save(); c.beginPath(); c.arc(ex, ey, 14.5, 0, TAU); c.clip(); c.fillStyle = fur; c.fillRect(ex - 16, ey - 16, 32, 32 * lid * 0.5 + 2); c.restore(); }
      }
      c.strokeStyle = furD; c.lineWidth = 6;
      c.beginPath();
      if (growl > 0.05) { c.moveTo(sx * 14, -26); c.lineTo(sx * 44, -38); }
      else { c.moveTo(sx * 16, -36); c.quadraticCurveTo(sx * 30, -42, sx * 44, -36); }
      c.stroke();
    }
    c.restore();
  };
  A.fluffy = (c, x, y, s, st = {}) => {
    const fur = '#8b5a2b', furD = '#6b4220', furL = '#b98552', t = G.t;
    const heads = st.heads || [{}, {}, {}];
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, 280, 30, 0, 0, TAU); c.fill();
    // ocas
    const allSleep = heads.every(h => (h.sleep || 0) > 0.5);
    c.strokeStyle = OL; c.lineWidth = 34; c.lineCap = 'round';
    const tw = allSleep ? 0 : Math.sin(t * 6) * 30;
    c.beginPath(); c.moveTo(210, -150); c.quadraticCurveTo(290, -200, 300 + tw, -280); c.stroke();
    c.strokeStyle = fur; c.lineWidth = 27; c.stroke();
    // zadní nohy
    for (const lx of [-170, 170]) { rr(c, lx - 40, -140, 80, 130, 30); c.fillStyle = furD; c.fill(); c.strokeStyle = OL; c.lineWidth = 3.5; c.stroke(); }
    // tělo
    ell(c, 0, -170, 240, 120, 0, fur, OL, 4);
    ell(c, 0, -130, 160, 60, 0, furL);
    // srst
    c.strokeStyle = furD; c.lineWidth = 4;
    for (let i = -5; i <= 5; i++) { c.beginPath(); c.arc(i * 40, -230 + Math.abs(i) * 6, 14, 0.2, 2.8); c.stroke(); }
    // přední nohy
    for (const lx of [-90, 90]) {
      rr(c, lx - 42, -150, 84, 140, 30); c.fillStyle = fur; c.fill(); c.strokeStyle = OL; c.lineWidth = 3.5; c.stroke();
    }
    for (const lx of [-170, -90, 90, 170]) {
      ell(c, lx, -12, 50, 22, 0, furL, OL, 3.5);
      c.strokeStyle = OL; c.lineWidth = 2.5;
      for (const d of [-16, 0, 16]) { c.beginPath(); c.moveTo(lx + d, -2); c.lineTo(lx + d, -16); c.stroke(); }
    }
    // krky a hlavy
    const base = [[-170, -320], [0, -380], [170, -320]];
    const necks = [[-120, -240], [0, -250], [120, -240]];
    heads.forEach((h, i) => {
      const sl = h.sleep || 0;
      const bobY = sl > 0.5 ? Math.sin(t * 1.5 + i) * 4 : Math.sin(t * 2.2 + i * 1.7) * 8;
      const hx = base[i][0] + (i === 0 ? -20 : i === 2 ? 20 : 0) * sl, hy = base[i][1] + sl * 110 + bobY;
      h._x = x + hx * s; h._y = y + hy * s;
      c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 98; c.beginPath(); c.moveTo(necks[i][0], necks[i][1]); c.lineTo(hx, hy + 30); c.stroke();
      c.strokeStyle = fur; c.lineWidth = 90; c.stroke();
      // obojek
      c.save(); c.translate((necks[i][0] + hx) / 2, (necks[i][1] + hy + 30) / 2 + 10);
      c.rotate(Math.atan2(hy + 30 - necks[i][1], hx - necks[i][0]) + Math.PI / 2);
      rr(c, -50, -10, 100, 20, 8); c.fillStyle = '#a4161a'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
      for (const d of [-30, -10, 10, 30]) circle(c, d, 0, 4.5, '#f4c430');
      c.restore();
      A.dogHead(c, hx, hy, 1, { sleep: sl, growl: h.growl || 0, rot: (i - 1) * 0.15 + (i === 0 ? -1 : i === 2 ? 1 : 0) * sl * 0.35 + (i === 1 ? sl * 0.2 : 0), ph: i * 2, lookX: h.lookX || 0 });
    });
    c.restore();
  };
  A.HARP_X = [-165, -55, 55, 165];
  A.HARP_COL = ['#e23b3b', '#f2c230', '#3cb043', '#2f7de1'];
  A.harp = (c, x, y, s, st = {}) => {
    const glow = st.glow || [0, 0, 0, 0], vib = st.vib || [0, 0, 0, 0], hint = st.hint;
    c.save(); c.translate(x, y); c.scale(s, s);
    const gold = c.createLinearGradient(0, -260, 0, 0); gold.addColorStop(0, '#ffe58a'); gold.addColorStop(1, '#c08a1a');
    // struny
    A.HARP_X.forEach((sx, i) => {
      const g = glow[i];
      if (g > 0.01) A.glow(c, sx, -125, 80 + g * 30, hexRgb(A.HARP_COL[i]), g * 0.8);
      if (hint === i) A.glow(c, sx, -125, 70 + Math.sin(G.t * 6) * 10, '255,255,255', 0.35);
      const v = vib[i] * Math.sin(G.t * 70) * 10;
      c.strokeStyle = OL; c.lineWidth = 12 + g * 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx, -228); c.quadraticCurveTo(sx + v, -125, sx, -28); c.stroke();
      c.strokeStyle = A.HARP_COL[i]; c.lineWidth = 8 + g * 4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx - 2, -220); c.quadraticCurveTo(sx - 2 + v, -125, sx - 2, -36); c.stroke();
    });
    // rám
    rr(c, -250, -36, 500, 40, 14); c.fillStyle = gold; c.fill(); c.strokeStyle = '#6b4a10'; c.lineWidth = 3.5; c.stroke();
    rr(c, -262, -258, 34, 262, 14); c.fill(); c.stroke();
    rr(c, 228, -258, 34, 262, 14); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-260, -236);
    c.bezierCurveTo(-140, -300, -60, -200, 0, -250); c.bezierCurveTo(60, -300, 140, -200, 260, -236);
    c.lineWidth = 32; c.strokeStyle = '#6b4a10'; c.stroke(); c.lineWidth = 26; c.strokeStyle = gold; c.stroke();
    circle(c, -245, -262, 20, '#f4c430', '#6b4a10', 3); circle(c, 245, -262, 20, '#f4c430', '#6b4a10', 3);
    // drahokamy
    A.HARP_X.forEach((sx, i) => {
      circle(c, sx, -238, 15 + glow[i] * 4, A.HARP_COL[i], '#6b4a10', 3);
      circle(c, sx - 4, -242, 4, 'rgba(255,255,255,.7)');
      circle(c, sx, -18, 10, A.HARP_COL[i], '#6b4a10', 2.5);
    });
    c.restore();
  };
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; }
  A.hexRgb = hexRgb;

  // ============================================================
  //  LÉTAJÍCÍ KLÍČ
  // ============================================================
  const METAL = { gold: ['#f4c430', '#a87a10'], silver: ['#dfe3e8', '#7d858f'], bronze: ['#d08f4f', '#7a4a20'], old: ['#b08f5a', '#5e4423'] };
  A.key = (c, x, y, s, st = {}) => {
    const m = METAL[st.metal || 'gold'];
    const fl = Math.sin(st.flap || 0);
    c.save(); c.translate(x, y); c.rotate(st.rot || 0); c.scale(s, s);
    for (const sx of [-1, 1]) {
      c.save(); c.translate(4, -4);
      let ang = sx * (0.35 + fl * 0.55);
      if (st.bent && sx > 0) ang += 0.7;
      c.rotate(ang);
      c.beginPath(); c.moveTo(0, 0);
      c.quadraticCurveTo(sx * 8, -26, sx * 30, -34);
      c.quadraticCurveTo(sx * 30, -24, sx * 38, -22);
      c.quadraticCurveTo(sx * 28, -14, sx * 34, -8);
      c.quadraticCurveTo(sx * 18, -4, 0, 0);
      c.closePath(); c.fillStyle = st.wing || '#fff'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx * 4, -4); c.lineTo(sx * 24, -24); c.stroke();
      c.restore();
    }
    c.lineWidth = 2;
    // kroužek
    c.beginPath(); c.arc(-28, 0, 13, 0, TAU); c.arc(-28, 0, 6, 0, TAU, true);
    c.fillStyle = m[0]; c.fill('evenodd'); c.strokeStyle = m[1]; c.stroke();
    // dřík a zuby
    rr(c, -16, -4, 50, 8, 3); c.fillStyle = m[0]; c.fill(); c.strokeStyle = m[1]; c.stroke();
    c.fillRect(24, 3, 8, 11); c.strokeRect(24, 3, 8, 11);
    c.fillRect(13, 3, 6, 7); c.strokeRect(13, 3, 6, 7);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-14, -3, 44, 2);
    c.restore();
  };

  // ============================================================
  //  ZRCADLO, KÁMEN, PŘESÝPACÍ HODINY, POHÁR
  // ============================================================
  A.mirrorGlass = (c) => {
    c.beginPath(); c.moveTo(-136, -40); c.lineTo(-136, -420); c.arc(0, -420, 136, Math.PI, 0); c.lineTo(136, -40); c.closePath();
  };
  A.mirror = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, 200, 18, 0, 0, TAU); c.fill();
    const gold = c.createLinearGradient(-180, 0, 180, 0); gold.addColorStop(0, '#9a6a14'); gold.addColorStop(0.35, '#f4d36a'); gold.addColorStop(0.65, '#d9a52a'); gold.addColorStop(1, '#8a5a10');
    // nožky
    for (const sx of [-1, 1]) { ell(c, sx * 150, -10, 32, 14, 0, '#b8861a', '#5a3a08', 3); }
    // rám
    c.beginPath(); c.moveTo(-176, -14); c.lineTo(-176, -420); c.arc(0, -420, 176, Math.PI, 0); c.lineTo(176, -14); c.closePath();
    c.fillStyle = gold; c.fill(); c.strokeStyle = '#5a3a08'; c.lineWidth = 4; c.stroke();
    // ozdoby
    for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; circle(c, Math.cos(a) * 158, -420 + Math.sin(a) * 158, 7, '#fff3b0', '#8a5a10', 2); }
    for (let yy = -380; yy > -40; yy -= 46) { circle(c, -158, yy, 6, '#fff3b0', '#8a5a10', 2); circle(c, 158, yy, 6, '#fff3b0', '#8a5a10', 2); }
    A.star(c, 0, -598, 18, '#fff3b0', '#8a5a10');
    // sklo
    A.mirrorGlass(c);
    const gl = c.createLinearGradient(0, -560, 0, -40); gl.addColorStop(0, '#2e3a5e'); gl.addColorStop(1, '#6f86ad');
    c.fillStyle = gl; c.fill(); c.strokeStyle = '#5a3a08'; c.lineWidth = 4; c.stroke();
    if (st.inner) { c.save(); A.mirrorGlass(c); c.clip(); st.inner(c); c.restore(); }
    // odlesky
    c.save(); A.mirrorGlass(c); c.clip();
    c.fillStyle = 'rgba(255,255,255,.13)';
    const sh = ((G.t * 60) % 600) - 300;
    c.beginPath(); c.moveTo(-200 + sh, -40); c.lineTo(-120 + sh, -40); c.lineTo(40 + sh, -560); c.lineTo(-40 + sh, -560); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.07)';
    c.beginPath(); c.moveTo(-100 + sh, -40); c.lineTo(-80 + sh, -40); c.lineTo(80 + sh, -560); c.lineTo(60 + sh, -560); c.closePath(); c.fill();
    if (st.ripple) { c.strokeStyle = `rgba(200,230,255,${0.6 * st.ripple})`; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -300, (G.t * 200 + i * 70) % 220, 0, TAU); c.stroke(); } }
    c.restore();
    // nápis
    c.fillStyle = '#5a3a08'; c.font = `700 13px ${TFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.save(); c.translate(0, -420);
    const txt = 'ERISED STRA EHRU OYT UBE CAFRU OYT ON WOHSI';
    for (let i = 0; i < txt.length; i++) { const a = Math.PI + 0.25 + i / (txt.length - 1) * (Math.PI - 0.5); c.save(); c.translate(Math.cos(a) * 158, Math.sin(a) * 158); c.rotate(a + Math.PI / 2); c.fillText(txt[i], 0, 0); c.restore(); }
    c.restore();
    c.restore();
  };
  A.stone = (c, x, y, s, glow = 1) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (glow > 0) A.glow(c, 0, 0, 70, '255,60,60', 0.55 * glow);
    const P = [[0, -34], [26, -16], [24, 18], [0, 34], [-24, 18], [-26, -16]];
    c.beginPath(); P.forEach(([px, py]) => c.lineTo(px, py)); c.closePath();
    c.fillStyle = '#c4161c'; c.fill(); c.strokeStyle = '#5a0508'; c.lineWidth = 3; c.stroke();
    const facets = [['#ff5a5f', [0, -34], [26, -16], [0, -6]], ['#e02a30', [26, -16], [24, 18], [0, -6]], ['#9a0a10', [24, 18], [0, 34], [0, -6]], ['#7a060c', [0, 34], [-24, 18], [0, -6]], ['#d01a20', [-24, 18], [-26, -16], [0, -6]], ['#ff7a7e', [-26, -16], [0, -34], [0, -6]]];
    for (const [col, a, b, d] of facets) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fillStyle = col; c.fill(); }
    c.strokeStyle = 'rgba(90,5,8,.6)'; c.lineWidth = 1.5; c.beginPath(); P.forEach(([px, py]) => c.lineTo(px, py)); c.closePath(); c.stroke();
    A.star(c, -10, -18, 6 + Math.sin(G.t * 4) * 2, '#fff', null, G.t);
    c.restore();
  };
  A.hourglass = (c, x, y, s, fill) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const bulb = () => { c.beginPath(); c.moveTo(-40, -90); c.quadraticCurveTo(-42, -20, -6, 0); c.quadraticCurveTo(-42, 20, -40, 90); c.lineTo(40, 90); c.quadraticCurveTo(42, 20, 6, 0); c.quadraticCurveTo(42, -20, 40, -90); c.closePath(); };
    bulb(); c.fillStyle = 'rgba(220,235,255,.25)'; c.fill();
    c.save(); bulb(); c.clip();
    const h = 88 * clamp(fill, 0, 1);
    c.fillStyle = '#c4161c'; c.fillRect(-45, 90 - h, 90, h);
    c.fillStyle = '#ff5a5f';
    A.seed(3);
    for (let i = 0; i < h / 5; i++) { circle(c, -38 + A.rnd() * 76, 90 - A.rnd() * h, 3, '#ff6a6f'); }
    const top = 80 * (1 - clamp(fill, 0, 1));
    c.fillStyle = '#c4161c'; c.fillRect(-45, -top - 2, 90, top + 2);
    if (fill > 0 && fill < 1) { c.fillStyle = '#c4161c'; c.fillRect(-2, -2, 4, 92 - h); }
    c.restore();
    bulb(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -80); c.quadraticCurveTo(-32, -40, -14, -18); c.stroke();
    for (const yy of [-100, 92]) { rr(c, -54, yy, 108, 14, 5); c.fillStyle = '#e8b84a'; c.fill(); c.strokeStyle = '#7a5210'; c.lineWidth = 2.5; c.stroke(); }
    for (const sx of [-1, 1]) { c.fillStyle = '#e8b84a'; c.fillRect(sx * 50 - 4, -90, 8, 182); c.strokeRect(sx * 50 - 4, -90, 8, 182); }
    c.restore();
  };
  A.cup = (c, x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const g = c.createLinearGradient(-70, 0, 70, 0); g.addColorStop(0, '#b8861a'); g.addColorStop(0.4, '#fff0a0'); g.addColorStop(0.7, '#f4c430'); g.addColorStop(1, '#9a6a10');
    A.glow(c, 0, -110, 150, '255,215,90', 0.35);
    rr(c, -60, -24, 120, 24, 6); c.fillStyle = g; c.fill(); c.strokeStyle = '#6b4a08'; c.lineWidth = 3; c.stroke();
    rr(c, -40, -44, 80, 22, 6); c.fill(); c.stroke();
    rr(c, -12, -100, 24, 58, 6); c.fill(); c.stroke();
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 70, -168, 30, sx > 0 ? -1.4 : Math.PI - 1.4 + 2.8 - 2.8, sx > 0 ? 1.4 : Math.PI + 1.4, sx < 0 ? false : false); c.lineWidth = 12; c.strokeStyle = '#6b4a08'; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#f4c430'; c.stroke(); }
    c.beginPath(); c.moveTo(-74, -220); c.lineTo(74, -220); c.quadraticCurveTo(70, -120, 0, -100); c.quadraticCurveTo(-70, -120, -74, -220); c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = '#6b4a08'; c.lineWidth = 3.5; c.stroke();
    ell(c, 0, -220, 74, 12, 0, '#e8b84a', '#6b4a08', 3);
    c.save(); c.translate(0, -165); c.scale(0.42, 0.42); A.shield(c, 0, 0, 1); c.restore();
    c.restore();
  };

  // ============================================================
  //  DROBNOSTI – svíčky, louče, mraky
  // ============================================================
  A.flame = (c, x, y, s, ph = 0) => {
    const f = Math.sin(G.t * 12 + ph) * 0.12 + Math.sin(G.t * 7.3 + ph * 2) * 0.08;
    c.save(); c.translate(x, y); c.scale(s, s * (1 + f));
    A.glow(c, 0, -8, 34, '255,190,80', 0.5);
    c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(12, -8, 7, 2); c.quadraticCurveTo(0, 8, -7, 2); c.quadraticCurveTo(-12, -8, 0, -30);
    c.fillStyle = '#ffb02e'; c.fill();
    c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(6, -4, 3, 1); c.quadraticCurveTo(0, 4, -3, 1); c.quadraticCurveTo(-6, -4, 0, -18);
    c.fillStyle = '#fff6c0'; c.fill();
    c.restore();
  };
  A.candle = (c, x, y, s, ph = 0) => {
    c.save(); c.translate(x, y + Math.sin(G.t * 1.3 + ph) * 5); c.scale(s, s);
    rr(c, -8, 0, 16, 46, 3); c.fillStyle = '#f7f1dc'; c.fill();
    c.fillStyle = '#e8dfc0'; c.fillRect(4, 0, 4, 46);
    c.fillStyle = '#f7f1dc'; ell(c, -6, 8, 3, 7, 0, '#f7f1dc');
    c.restore();
    A.flame(c, x, y + Math.sin(G.t * 1.3 + ph) * 5 - 2, s * 0.8, ph);
  };
  A.torch = (c, x, y, s, ph = 0) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    A.glow(c, 0, -40, 160, '255,170,70', 0.35 + Math.sin(G.t * 9 + ph) * 0.05);
    c.fillStyle = '#3a2a1a'; c.beginPath(); c.moveTo(-14, -30); c.lineTo(14, -30); c.lineTo(6, 30); c.lineTo(-6, 30); c.closePath(); c.fill();
    c.fillStyle = '#555'; c.fillRect(-18, -34, 36, 8); c.fillRect(-4, 20, 8, 30);
    c.restore();
    A.flame(c, x, y - 32 * s, s * 1.6, ph);
  };
  A.cloud = (c, x, y, s, a = 1) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a;
    c.fillStyle = '#ffffff';
    for (const [cx, cy, r] of [[-60, 10, 34], [-20, -14, 46], [30, -6, 40], [70, 12, 30], [0, 16, 36]]) { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(200,215,235,.6)'; c.beginPath(); c.ellipse(0, 34, 90, 12, 0, 0, TAU); c.fill();
    c.restore();
  };
  A.vineLeaf = (c, x, y, s, rot, col = '#3f8a2e') => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -12, 26, 0); c.quadraticCurveTo(10, 12, 0, 0); c.fillStyle = col; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(2, 0); c.lineTo(22, 0); c.stroke();
    c.restore();
  };

  // ============================================================
  //  PORTRÉT pro titulky
  // ============================================================
  A.portrait = (c, who, x, y, speaking) => {
    if (KID[who]) A.head(c, who, x, y + 14, 38, { talk: speaking });
    else if (who === 'hagrid') A.hagridHead(c, x, y + 4, 0.48, { talk: speaking });
    else if (who === 'brumbal') A.dumbledoreHead(c, x, y + 18, 0.62, { talk: speaking });
    else if (who === 'klobouk') A.hat(c, x, y + 36, 0.36, { talk: speaking });
    else A.owl(c, x, y + 8, 0.95, {});
  };

  // ============================================================
  //  IKONY NA MAPĚ
  // ============================================================
  A.icon = (c, name, x, y, s = 1) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    switch (name) {
      case 'letter': A.letter(c, 0, 0, 0.62, -0.12); break;
      case 'train':
        rr(c, -26, -24, 52, 48, 8); c.fillStyle = '#9a4a32'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
        c.strokeStyle = '#6a2e1e'; c.lineWidth = 1.5;
        for (let r = -16; r < 24; r += 10) { c.beginPath(); c.moveTo(-26, r); c.lineTo(26, r); c.stroke(); }
        c.font = `800 22px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('9¾', 0, 2); break;
      case 'hat': A.hat(c, 0, 26, 0.26); break;
      case 'feather': A.feather(c, 0, 0, 0.42, -0.5); break;
      case 'snitch': A.snitch(c, 0, 0, 0.9, G.t * 20); break;
      case 'club': A.club(c, -4, 26, 0.3, 0.5); break;
      case 'harp': A.dogHead(c, 0, 0, 0.3, {}); break;
      case 'vine':
        c.strokeStyle = '#2f6e22'; c.lineWidth = 6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-22, 24); c.bezierCurveTo(-30, -10, 20, -10, 10, -24); c.stroke();
        c.beginPath(); c.moveTo(10, 24); c.bezierCurveTo(28, 0, -10, -4, -16, -20); c.stroke();
        A.vineLeaf(c, -14, 4, 0.8, -0.6); A.vineLeaf(c, 12, -8, 0.8, 0.8); A.vineLeaf(c, 4, 14, 0.7, 2.6); break;
      case 'key': A.key(c, 2, 6, 0.7, { wing: '#2f7de1', flap: G.t * 8, metal: 'old' }); break;
      case 'stone': A.stone(c, 0, 0, 0.62, 0.6); break;
    }
    c.restore();
  };
})(Art);
