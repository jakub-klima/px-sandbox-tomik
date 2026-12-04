'use strict';
// ============================================================
//  KRESBY 2 – postavy a předměty pro nové mise
//  (Ollivander, hůlky, dráček Norbert, jednorožec, kentaur,
//   stín v lese, šachové figurky, lahvičky, Quirrell a Voldemort)
// ============================================================
(function (A) {
  const OL = '#2b1a12';
  const rr = A.rr, circle = A.circle, ell = A.ell;

  // ---------- plamen libovolné barvy ----------
  A.flameC = (c, x, y, s, ph, outer, inner, glowRgb) => {
    const f = Math.sin(G.t * 12 + ph) * 0.12 + Math.sin(G.t * 7.3 + ph * 2) * 0.08;
    c.save(); c.translate(x, y); c.scale(s, s * (1 + f));
    if (glowRgb) A.glow(c, 0, -8, 34, glowRgb, 0.5);
    c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(12, -8, 7, 2); c.quadraticCurveTo(0, 8, -7, 2); c.quadraticCurveTo(-12, -8, 0, -30);
    c.fillStyle = outer; c.fill();
    c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(6, -4, 3, 1); c.quadraticCurveTo(0, 4, -3, 1); c.quadraticCurveTo(-6, -4, 0, -18);
    c.fillStyle = inner; c.fill();
    c.restore();
  };

  // ============================================================
  //  PAN OLLIVANDER
  // ============================================================
  A.ollivanderHead = (c, x, y, s, st = {}) => {
    const t = G.t;
    c.save(); c.translate(x, y); c.scale(s, s);
    const hp = st.hairPuff || 0, hc = st.hairCol || '#ecebe6';
    // rozcuchané vlasy (po nepovedené hůlce)
    if (hp > 0) {
      const R = 46 + hp * 34;
      c.fillStyle = hc;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU + Math.sin(t * 9 + i) * 0.05;
        c.beginPath(); c.moveTo(Math.cos(a - 0.22) * R * 0.7, -12 + Math.sin(a - 0.22) * R * 0.7);
        c.lineTo(Math.cos(a) * (R + 16 * hp), -12 + Math.sin(a) * (R + 16 * hp));
        c.lineTo(Math.cos(a + 0.22) * R * 0.7, -12 + Math.sin(a + 0.22) * R * 0.7); c.closePath(); c.fill();
      }
      circle(c, 0, -12, R * 0.82, hc);
    }
    // šedivé chomáče po stranách
    for (const [bx, by, r] of [[-38, -14, 15], [38, -14, 15], [-42, 8, 13], [42, 8, 13], [-30, -36, 14], [30, -36, 14]]) circle(c, bx, by, r, '#ecebe6', '#b9b6ac', 1.5);
    // uši
    for (const sx of [-1, 1]) { ell(c, sx * 36, 4, 7, 11, 0, '#efd3bf', OL, 2); }
    // obličej
    ell(c, 0, 0, 34, 41, 0, '#f3dccb', OL, 3);
    c.fillStyle = 'rgba(230,130,120,.25)'; ell(c, -20, 14, 8, 5, 0, 'rgba(230,130,120,.25)'); ell(c, 20, 14, 8, 5, 0, 'rgba(230,130,120,.25)');
    // velké stříbřité oči
    const blink = ((t + 1.1) % 4.1) < 0.12;
    for (const sx of [-1, 1]) {
      const ex = sx * 13, ey = -6;
      if (blink || st.dizzy) {
        c.strokeStyle = OL; c.lineWidth = 2.6; c.lineCap = 'round';
        if (st.dizzy) { c.beginPath(); for (let i = 0; i < 20; i++) { const a = i * 0.6 + t * 8 * sx, r = i * 0.42; c.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); } c.stroke(); }
        else { c.beginPath(); c.moveTo(ex - 7, ey); c.lineTo(ex + 7, ey); c.stroke(); }
      } else {
        ell(c, ex, ey, 9, 10, 0, '#fff', OL, 2);
        circle(c, ex + (st.lookX || 0) * 2, ey + 1, 6.4, '#c3cbd8');
        circle(c, ex + (st.lookX || 0) * 2, ey + 1, 2.6, '#2a3040');
        circle(c, ex - 2, ey - 2, 2, '#fff');
      }
      // vrásky pod očima
      c.strokeStyle = 'rgba(150,100,80,.45)'; c.lineWidth = 1.6; c.beginPath(); c.arc(ex, ey + 6, 9, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    }
    // huňaté obočí
    c.strokeStyle = '#e6e3da'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-24, -20); c.quadraticCurveTo(-14, -27, -4, -21); c.stroke();
    c.beginPath(); c.moveTo(24, -20); c.quadraticCurveTo(14, -27, 4, -21); c.stroke();
    // dlouhý nos
    c.strokeStyle = 'rgba(160,90,70,.8)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(-1, -6); c.quadraticCurveTo(-3, 10, 3, 14); c.quadraticCurveTo(6, 14, 7, 10); c.stroke();
    // pusa
    const talk = st.talk ? Math.abs(Math.sin(t * 12)) : 0;
    if (talk > 0.1) ell(c, 0, 24, 8, 2 + talk * 6, 0, '#7a2a22');
    else { c.strokeStyle = '#7a2a22'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 16, 9, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke(); }
    // řídké vlasy na temeni
    c.strokeStyle = '#ecebe6'; c.lineWidth = 3;
    for (const [a, b] of [[-14, -40], [0, -44], [14, -40]]) { c.beginPath(); c.moveTo(a, b + 6); c.quadraticCurveTo(a + 6, b - 6, a + 10, b - 2); c.stroke(); }
    c.restore();
  };
  A.ollivander = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s);
    const coat = '#4e5a70', coatL = '#66748c';
    c.beginPath(); c.moveTo(-44, -236);
    c.bezierCurveTo(-66, -220, -70, -120, -74, 0); c.lineTo(74, 0);
    c.bezierCurveTo(70, -120, 66, -220, 44, -236); c.closePath();
    c.fillStyle = coat; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
    c.save(); c.clip(); c.fillStyle = coatL; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(-36, -140, 10, 70, 0.05, 0, TAU); c.fill(); c.restore();
    // košile, klopy, motýlek
    c.beginPath(); c.moveTo(-22, -236); c.lineTo(22, -236); c.lineTo(0, -176); c.closePath(); c.fillStyle = '#f3efe6'; c.fill();
    c.strokeStyle = '#2e3646'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-24, -232); c.lineTo(-4, -176); c.moveTo(24, -232); c.lineTo(4, -176); c.stroke();
    c.fillStyle = '#7a1f3a';
    c.beginPath(); c.moveTo(0, -224); c.lineTo(-14, -233); c.lineTo(-14, -215); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, -224); c.lineTo(14, -233); c.lineTo(14, -215); c.closePath(); c.fill();
    circle(c, 0, -224, 4, '#5a1028');
    for (const yy of [-160, -124, -88]) circle(c, 0, yy, 4.5, '#c9a36a', OL, 1.5);
    // ruce
    const arm = (sx, ang) => {
      const shx = sx * 40, shy = -222, ex = shx + Math.cos(ang) * 76, ey = shy + Math.sin(ang) * 76;
      c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 22; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = coat; c.lineWidth = 17; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = '#f3efe6'; c.lineWidth = 17; c.beginPath(); c.moveTo(ex - Math.cos(ang) * 6, ey - Math.sin(ang) * 6); c.lineTo(ex - Math.cos(ang) * 2, ey - Math.sin(ang) * 2); c.stroke();
      circle(c, ex, ey, 10, '#f3dccb', OL, 2);
      return [ex, ey];
    };
    arm(-1, st.armL != null ? st.armL : 1.8);
    arm(1, st.armR != null ? st.armR : 1.35);
    A.ollivanderHead(c, 0, -282, 1, st);
    c.restore();
  };

  // ============================================================
  //  HŮLKY, KRABIČKY, KLEC SE SOVOU
  // ============================================================
  A.wand = (c, x, y, s, rot = 0, glow = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    if (glow) A.glow(c, 46, 0, 30 * glow + 10, '255,235,160', 0.9);
    c.lineCap = 'round';
    c.strokeStyle = '#2b1a0e'; c.lineWidth = 8; c.beginPath(); c.moveTo(-44, 0); c.lineTo(46, 0); c.stroke();
    c.strokeStyle = '#7a4a22'; c.lineWidth = 5; c.beginPath(); c.moveTo(-44, 0); c.lineTo(46, 0); c.stroke();
    rr(c, -48, -6, 28, 12, 5); c.fillStyle = '#4a2a14'; c.fill(); c.strokeStyle = '#2b1a0e'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#c9a336'; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, -5); c.lineTo(-22, 5); c.stroke();
    if (glow) circle(c, 47, 0, 4, '#fffbe0');
    c.restore();
  };
  A.wandBox = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); c.rotate(st.rot || 0); c.scale(s, s);
    const col = st.col || '#5a3a7a';
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 14, 50, 6, 0, 0, TAU); c.fill();
    rr(c, -46, -12, 92, 26, 4); c.fillStyle = col; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-42, -8, 84, 4);
    rr(c, -16, -6, 32, 15, 2); c.fillStyle = '#f1e3bf'; c.fill();
    c.strokeStyle = 'rgba(90,60,30,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, -1); c.lineTo(10, -1); c.moveTo(-10, 4); c.lineTo(6, 4); c.stroke();
    const op = st.open || 0;
    c.save(); c.translate(-48, -12); c.rotate(-op * 1.9);
    rr(c, 0, -9, 96, 11, 3); c.fillStyle = col; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(3, -7, 90, 3);
    c.restore();
    c.restore();
  };
  A.cage = (c, x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    A.owl(c, 0, 4, 0.6, {});
    c.strokeStyle = '#c9a336'; c.lineWidth = 3;
    for (let i = -4; i <= 4; i++) { const bx = i * 11.5; c.beginPath(); c.moveTo(bx, 38); c.lineTo(bx, -12); c.quadraticCurveTo(bx, -52 + Math.abs(i) * 4, 0, -58); c.stroke(); }
    rr(c, -52, 36, 104, 12, 4); c.fillStyle = '#8a6a2a'; c.fill(); c.strokeStyle = '#5a4012'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#c9a336'; c.lineWidth = 3; c.beginPath(); c.arc(0, -64, 7, 0, TAU); c.stroke();
    c.restore();
  };

  // ============================================================
  //  DRAČÍ VEJCE A DRÁČEK NORBERT
  // ============================================================
  const EGG_Z = [[-44, -58], [-32, -68], [-21, -54], [-9, -70], [3, -55], [15, -69], [27, -55], [37, -66], [46, -58]];
  const eggPath = c => {
    c.beginPath(); c.moveTo(0, -114);
    c.bezierCurveTo(30, -114, 45, -62, 43, -36); c.bezierCurveTo(41, -6, 20, 2, 0, 2);
    c.bezierCurveTo(-20, 2, -41, -6, -43, -36); c.bezierCurveTo(-45, -62, -30, -114, 0, -114); c.closePath();
  };
  A.dragonEgg = (c, x, y, s, st = {}) => {
    const crack = st.crack || 0;
    c.save(); c.translate(x, y); c.rotate(st.rot || 0); c.scale(s, s);
    if (st.part) {
      c.beginPath();
      if (st.part === 'top') { c.moveTo(-60, -140); c.lineTo(60, -140); for (let i = EGG_Z.length - 1; i >= 0; i--) c.lineTo(EGG_Z[i][0], EGG_Z[i][1]); }
      else { c.moveTo(-60, 20); c.lineTo(60, 20); for (let i = EGG_Z.length - 1; i >= 0; i--) c.lineTo(EGG_Z[i][0], EGG_Z[i][1]); }
      c.closePath(); c.clip();
    }
    if (crack > 0 && !st.part) A.glow(c, 0, -56, 90, '255,170,60', 0.35 * crack);
    eggPath(c);
    const g = c.createLinearGradient(-40, -110, 40, 0); g.addColorStop(0, '#5d7262'); g.addColorStop(1, '#26332b');
    c.fillStyle = g; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
    c.save(); eggPath(c); c.clip();
    A.seed(42);
    for (let i = 0; i < 14; i++) ell(c, -38 + A.rnd() * 76, -104 + A.rnd() * 100, 4 + A.rnd() * 6, 3 + A.rnd() * 4, A.rnd() * 3, 'rgba(150,175,110,.55)');
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-16, -78, 8, 20, 0.3, 0, TAU); c.fill();
    c.restore();
    if (crack > 0 && !st.part) {
      const n = EGG_Z.length - 1, upto = crack * n;
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (const [lw, col] of [[7, 'rgba(255,190,80,.7)'], [3, '#160d08']]) {
        c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(EGG_Z[0][0], EGG_Z[0][1]);
        for (let i = 1; i <= n; i++) {
          if (i <= upto) c.lineTo(EGG_Z[i][0], EGG_Z[i][1]);
          else { const k = upto - (i - 1); if (k > 0) c.lineTo(lerp(EGG_Z[i - 1][0], EGG_Z[i][0], k), lerp(EGG_Z[i - 1][1], EGG_Z[i][1], k)); break; }
        }
        c.stroke();
        if (crack > 0.55) { c.beginPath(); c.moveTo(-9, -70); c.lineTo(-4, -86); c.lineTo(-12, -96); c.moveTo(15, -69); c.lineTo(20, -84); c.stroke(); }
        if (crack > 0.8) { c.beginPath(); c.moveTo(3, -55); c.lineTo(-2, -40); c.lineTo(6, -28); c.moveTo(-32, -68); c.lineTo(-30, -82); c.stroke(); }
      }
    }
    c.restore();
  };
  // Norbert – x,y mezi tlapkami, kouká doprava; vrací pozici tlamy
  A.norbert = (c, x, y, s, st = {}) => {
    const t = G.t, fl = st.flap != null ? st.flap : Math.sin(t * 3) * 0.3;
    const flip = st.flip ? -1 : 1;
    c.save(); c.translate(x, y); c.scale(s * flip, s);
    const body = '#3b4d55', bodyL = '#56707a', belly = '#dcc38e', wing = '#6a4256', spike = '#c9a65a';
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 70, 11, 0, 0, TAU); c.fill();
    // ocas
    const tw = Math.sin(t * 2.4) * 10;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [lw, col] of [[24, OL], [17, body]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-30, -30);
      c.quadraticCurveTo(-90, -6, -104, -40 + tw); c.stroke();
    }
    c.save(); c.translate(-106, -44 + tw); c.rotate(-0.9);
    c.beginPath(); c.moveTo(0, -16); c.lineTo(12, 4); c.lineTo(0, 0); c.lineTo(-12, 4); c.closePath(); c.fillStyle = spike; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    c.restore();
    // křídla
    for (const [ox, k] of [[-4, 0.8], [8, 1]]) {
      c.save(); c.translate(ox, -82); c.rotate(-0.35 - fl * 0.6 * k);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-12, -74); c.quadraticCurveTo(-30, -52, -44, -56);
      c.quadraticCurveTo(-46, -34, -66, -30); c.quadraticCurveTo(-50, -12, -58, 2); c.quadraticCurveTo(-26, -6, 0, 0); c.closePath();
      c.fillStyle = k < 1 ? '#4e2f40' : wing; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -74); c.lineTo(-6, -6); c.moveTo(-44, -56); c.lineTo(-10, -4); c.moveTo(-66, -30); c.lineTo(-14, -2); c.stroke();
      c.restore();
    }
    // zadní tlapa, tělo, bříško
    ell(c, -30, -14, 22, 15, 0, body, OL, 2.5);
    ell(c, 0, -50, 48, 44, 0, body, OL, 3);
    c.save(); c.beginPath(); c.ellipse(0, -50, 46.5, 42.5, 0, 0, TAU); c.clip();
    ell(c, 16, -42, 28, 36, 0, belly);
    c.strokeStyle = 'rgba(140,110,60,.55)'; c.lineWidth = 2; for (let yy = -66; yy < -12; yy += 11) { c.beginPath(); c.moveTo(-6, yy); c.quadraticCurveTo(16, yy + 5, 40, yy); c.stroke(); }
    ell(c, -22, -70, 10, 18, 0.4, bodyL);
    c.restore();
    // ostny na zádech
    c.fillStyle = spike; c.strokeStyle = OL; c.lineWidth = 2;
    for (const [sx, sy, a] of [[-44, -40, -2.2], [-42, -62, -1.9], [-32, -82, -1.6], [-16, -94, -1.35]]) {
      c.save(); c.translate(sx, sy); c.rotate(a + Math.PI / 2);
      c.beginPath(); c.moveTo(-7, 0); c.lineTo(0, -15); c.lineTo(7, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
    // přední tlapky
    ell(c, 24, -10, 15, 11, 0, body, OL, 2.5);
    for (const dx of [16, 24, 32]) circle(c, dx, -2, 3, '#f1e6c8', OL, 1);
    // hlava
    const mouth = st.mouth || 0, rec = st.recoil || 0;
    c.save(); c.translate(32 - rec * 10, -112 + rec * 4); c.rotate(-rec * 0.25 + (st.headTilt || 0));
    // růžky
    for (const [hx, ang] of [[-16, -0.5], [4, -0.15]]) { c.save(); c.translate(hx, -26); c.rotate(ang); c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(-2, -20, 2, -24); c.quadraticCurveTo(4, -10, 7, 2); c.closePath(); c.fillStyle = spike; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); c.restore(); }
    ell(c, 0, 0, 40, 34, 0, body, OL, 3);
    // čenich + čelist
    c.save(); c.translate(36, 8);
    if (mouth > 0) {
      c.beginPath(); c.moveTo(-14, 4); c.quadraticCurveTo(10, 8 + mouth * 16, 22, 6 + mouth * 10); c.lineTo(-10, 18 + mouth * 6); c.closePath();
      c.fillStyle = body; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
      ell(c, 2, 8 + mouth * 4, 14, 3 + mouth * 7, 0.2, '#7a2a2a');
    }
    ell(c, 0, -2 - mouth * 4, 28, 18, -mouth * 0.25, body, OL, 3);
    circle(c, 14, -8 - mouth * 6, 3, '#1a1a1a'); circle(c, 22, -4 - mouth * 6, 3, '#1a1a1a');
    if (!mouth) { c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-6, 9); c.quadraticCurveTo(10, 15, 24, 6); c.stroke(); }
    c.restore();
    // oko
    const blink = ((t + 0.4) % 3.4) < 0.14;
    if (st.sleep || blink) { c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(8, -4, 9, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    else {
      ell(c, 8, -6, 13, 15, 0, '#fff', OL, 2.2);
      circle(c, 11, -5, 9, '#f0a020');
      ell(c, 11, -5, 3, 7, 0, '#1a1208');
      circle(c, 7, -10, 3, '#fff');
    }
    c.fillStyle = 'rgba(255,120,120,.35)'; c.beginPath(); c.ellipse(-12, 14, 8, 5, 0, 0, TAU); c.fill();
    c.restore();
    c.restore();
    return { x: x + flip * s * (32 - rec * 10 + 64), y: y + s * (-112 + 4) };
  };

  // ============================================================
  //  JEDNOROŽEC – x,y = kopyta, kouká doprava
  // ============================================================
  A.unicorn = (c, x, y, s, st = {}) => {
    const t = G.t, lie = st.lie || 0, run = st.run || 0;
    c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s);
    const wh = '#f6f8ff', whD = '#d7dcf2', mane = '#d9e6ff', maneD = '#a8bde9', horn = '#f7e8a6';
    if (st.glow !== 0) A.glow(c, 10, -110 + lie * 50, 210, '215,228,255', 0.45 * (st.glow == null ? 1 : st.glow));
    if (!lie) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 110, 12, 0, 0, TAU); c.fill(); }
    const by = -124 + lie * 70;
    // nohy
    const legs = [[-70, 0], [-46, 1.7], [52, 3.1], [76, 4.6]];
    c.lineCap = 'round';
    legs.forEach(([lx, ph], i) => {
      const top = by + 18;
      let ang = Math.PI / 2 + (run ? Math.sin(t * 13 + ph) * 0.55 * run : 0);
      let len = 104 - 2;
      if (lie) { ang = lerp(ang, i < 2 ? Math.PI * 0.95 : Math.PI * 0.08, lie); len = lerp(len, 58, lie); }
      const ex = lx + Math.cos(ang) * len, ey = top + Math.sin(ang) * len;
      c.strokeStyle = OL; c.lineWidth = 20; c.beginPath(); c.moveTo(lx, top); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = i % 2 ? whD : wh; c.lineWidth = 15; c.beginPath(); c.moveTo(lx, top); c.lineTo(ex, ey); c.stroke();
      ell(c, ex + Math.cos(ang) * 4, ey + Math.sin(ang) * 4, 9, 7, ang, '#e6cf88', OL, 2);
    });
    // ocas
    const sw = Math.sin(t * 2) * 8;
    for (const [col, lw, off] of [[maneD, 22, 0], [mane, 14, -4]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-96, by - 16 + off);
      c.bezierCurveTo(-140, by - 20, -136 + sw, by + 30, -150 + sw, by + 70); c.stroke();
    }
    // tělo
    ell(c, 0, by, 104, 48, 0, wh, OL, 3);
    c.save(); c.beginPath(); c.ellipse(0, by, 102, 46, 0, 0, TAU); c.clip();
    ell(c, 0, by + 34, 96, 20, 0, 'rgba(180,190,230,.35)');
    c.restore();
    // krk a hlava
    const hy = lie ? lerp(0, 26, lie) : Math.sin(t * 2) * 2;
    c.beginPath(); c.moveTo(52, by - 30); c.quadraticCurveTo(82, by - 92 + hy, 104, by - 108 + hy);
    c.lineTo(132, by - 92 + hy); c.quadraticCurveTo(110, by - 40, 98, by + 6); c.closePath();
    c.fillStyle = wh; c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(124, by - 108 + hy); c.rotate(0.55);
    ell(c, 0, 0, 36, 22, 0, wh, OL, 3);
    ell(c, 30, 4, 18, 15, 0, wh, OL, 3);
    ell(c, 18, 0, 14, 12, 0, wh);
    circle(c, 38, 2, 2.6, '#8a8fb0');
    // roh
    c.save(); c.translate(-6, -20); c.rotate(-1.05);
    c.beginPath(); c.moveTo(-7, 0); c.lineTo(0, -52); c.lineTo(7, 0); c.closePath();
    c.fillStyle = horn; c.fill(); c.strokeStyle = '#9a7a20'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(154,122,32,.7)'; c.lineWidth = 1.6;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-6 + k * 1.4, -8 - k * 11); c.lineTo(6 - k * 1.4, -14 - k * 11); c.stroke(); }
    A.star(c, 0, -54, 5 + Math.sin(t * 5) * 1.5, '#fffbe0');
    c.restore();
    // ucho
    c.beginPath(); c.moveTo(-18, -16); c.lineTo(-24, -38); c.lineTo(-6, -20); c.closePath(); c.fillStyle = wh; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    // oko
    if (st.sleep) { c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.arc(4, -4, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    else {
      const bl = ((t + 2.2) % 4.4) < 0.12;
      if (bl) { c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-3, -4); c.lineTo(10, -4); c.stroke(); }
      else { ell(c, 4, -4, 7, 8, 0, '#3a3f78'); circle(c, 2, -7, 2.4, '#fff'); }
      c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -10); c.lineTo(-7, -14); c.moveTo(2, -12); c.lineTo(0, -17); c.stroke();
    }
    c.restore();
    // hříva
    for (let i = 0; i < 6; i++) {
      const k = i / 5, mx = lerp(58, 108, k), my = lerp(by - 34, by - 116 + hy, k);
      circle(c, mx - 6, my - 4, 15 - i * 0.8, i % 2 ? mane : maneD);
    }
    c.restore();
  };

  // ============================================================
  //  KENTAUR FIRENZE – x,y = kopyta, kouká doprava
  // ============================================================
  A.firenzeHead = (c, x, y, s, st = {}) => {
    const t = G.t;
    c.save(); c.translate(x, y); c.scale(s, s);
    const hair = '#f3e7b6', hairD = '#d8c47e';
    for (const [bx, by, r] of [[-26, -6, 20], [26, -6, 20], [-28, 22, 18], [28, 22, 18], [-24, 46, 15], [24, 46, 15], [0, -26, 30]]) circle(c, bx, by, r, hairD);
    ell(c, 0, 2, 30, 34, 0, '#ecc9a4', OL, 3);
    c.beginPath(); c.arc(0, -4, 32, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(20, -20, 4, -16); c.quadraticCurveTo(-14, -22, -32, -2); c.closePath(); c.fillStyle = hair; c.fill();
    const bl = ((t + 3.1) % 4.7) < 0.12;
    for (const sx of [-1, 1]) {
      if (bl) { c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.moveTo(sx * 12 - 6, 2); c.lineTo(sx * 12 + 6, 2); c.stroke(); }
      else { ell(c, sx * 12, 2, 7, 8, 0, '#fff', OL, 1.8); circle(c, sx * 12 + 1, 3, 4.8, '#3a8ad0'); circle(c, sx * 12 + 1, 3, 2, '#111'); circle(c, sx * 12 - 1, 1, 1.5, '#fff'); }
    }
    c.strokeStyle = hairD; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, -9); c.lineTo(-5, -10); c.moveTo(20, -9); c.lineTo(5, -10); c.stroke();
    c.strokeStyle = 'rgba(160,90,60,.7)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 4); c.lineTo(-2, 14); c.lineTo(3, 15); c.stroke();
    const talk = st.talk ? Math.abs(Math.sin(t * 12)) : 0;
    if (talk > 0.1) ell(c, 0, 24, 6, 2 + talk * 5, 0, '#7a2a22');
    else { c.strokeStyle = '#7a2a22'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 16, 8, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke(); }
    c.restore();
  };
  A.centaur = (c, x, y, s, st = {}) => {
    const t = G.t, run = st.run || 0, rear = st.rear || 0;
    c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, 110, 12, 0, 0, TAU); c.fill();
    c.translate(-70, 0); c.rotate(-rear * 0.45); c.translate(70, 0);
    const coat = '#d6a85c', coatD = '#b98a40', tail = '#f3e7b6', skin = '#ecc9a4';
    const by = -124;
    c.lineCap = 'round';
    [[-72, 0], [-48, 1.7], [50, 3.1], [74, 4.6]].forEach(([lx, ph], i) => {
      const top = by + 18;
      let ang = Math.PI / 2 + Math.sin(t * 13 + ph) * 0.55 * run;
      if (rear && i >= 2) ang = Math.PI / 2 - 1.1 * rear + Math.sin(t * 10 + ph) * 0.3 * rear;
      const len = 104, ex = lx + Math.cos(ang) * len, ey = top + Math.sin(ang) * len;
      c.strokeStyle = OL; c.lineWidth = 25; c.beginPath(); c.moveTo(lx, top); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = i % 2 ? coatD : coat; c.lineWidth = 20; c.beginPath(); c.moveTo(lx, top); c.lineTo(ex, ey); c.stroke();
      ell(c, ex + Math.cos(ang) * 4, ey + Math.sin(ang) * 4, 10, 7, ang, '#4a3420', OL, 2);
    });
    const sw = Math.sin(t * 2.2) * 8 + run * Math.sin(t * 13) * 6;
    for (const [col, lw] of [['#d8c47e', 22], [tail, 14]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-96, by - 14); c.bezierCurveTo(-140, by - 20, -136 + sw, by + 30, -150 + sw, by + 72); c.stroke(); }
    // lidský trup – kreslí se před koňským tělem, aby z něj hladce vyrůstal
    const tx = 64, ty = by - 30;
    // toulec se šípy na zádech
    c.save(); c.translate(tx - 26, ty - 64); c.rotate(-0.45);
    for (const dx of [-5, 0, 5]) { c.strokeStyle = '#6a5030'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(dx, -36); c.lineTo(dx, -54); c.stroke(); c.fillStyle = '#f0ece0'; c.beginPath(); c.moveTo(dx - 4, -50); c.lineTo(dx, -62); c.lineTo(dx + 4, -50); c.closePath(); c.fill(); }
    rr(c, -11, -40, 22, 74, 7); c.fillStyle = '#7a4a26'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    c.restore();
    const torso = () => { c.beginPath(); c.moveTo(tx - 26, ty + 44); c.quadraticCurveTo(tx - 30, ty - 30, tx - 36, ty - 84); c.quadraticCurveTo(tx, ty - 98, tx + 36, ty - 84); c.quadraticCurveTo(tx + 30, ty - 30, tx + 26, ty + 44); c.closePath(); };
    torso(); c.fillStyle = skin; c.fill();
    c.save(); torso(); c.clip();
    c.fillStyle = '#4f7a3a'; c.fillRect(tx - 44, ty - 82, 88, 140);
    c.fillStyle = '#5f8c48'; c.fillRect(tx - 30, ty - 60, 10, 110);
    c.beginPath(); c.moveTo(tx - 15, ty - 96); c.lineTo(tx, ty - 56); c.lineTo(tx + 15, ty - 96); c.closePath(); c.fillStyle = skin; c.fill();
    c.strokeStyle = '#c9a65a'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(tx - 6, ty - 50 + k * 14); c.lineTo(tx + 6, ty - 44 + k * 14); c.stroke(); }
    c.restore();
    torso(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#7a4a26'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx + 28, ty - 84); c.lineTo(tx - 24, ty + 8); c.stroke();
    // koňské tělo
    ell(c, 0, by, 104, 46, 0, coat, OL, 3);
    c.save(); c.beginPath(); c.ellipse(0, by, 102, 44, 0, 0, TAU); c.clip();
    ell(c, 0, by + 34, 96, 18, 0, 'rgba(120,80,30,.25)');
    A.seed(5); for (let i = 0; i < 8; i++) circle(c, -80 + A.rnd() * 120, by - 20 + A.rnd() * 40, 5, 'rgba(255,240,200,.35)');
    c.restore();
    const arms = st.point ? [[-1, 2.2], [1, -0.25]] : [[-1, 1.95 + Math.sin(t * 13) * 0.2 * run], [1, 1.2 - Math.sin(t * 13) * 0.2 * run]];
    for (const [sx, ang] of arms) {
      const shx = tx + sx * 32, shy = ty - 80, ex = shx + Math.cos(ang) * 64, ey = shy + Math.sin(ang) * 64;
      c.strokeStyle = OL; c.lineWidth = 23; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = skin; c.lineWidth = 18; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = '#7a4a26'; c.lineWidth = 18; c.beginPath(); c.moveTo(ex - Math.cos(ang) * 16, ey - Math.sin(ang) * 16); c.lineTo(ex - Math.cos(ang) * 8, ey - Math.sin(ang) * 8); c.stroke();
      circle(c, ex, ey, 10, skin, OL, 2);
    }
    A.firenzeHead(c, tx, ty - 128, 1, st);
    c.restore();
  };

  // ============================================================
  //  STÍN V KÁPI
  // ============================================================
  A.hooded = (c, x, y, s, st = {}) => {
    const t = G.t;
    c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s); c.globalAlpha *= st.a == null ? 1 : st.a;
    A.glow(c, 0, -120, 160, '90,40,130', 0.25);
    c.beginPath(); c.moveTo(-26, -214); c.quadraticCurveTo(0, -250, 26, -214);
    c.quadraticCurveTo(48, -150, 62, -40);
    for (let i = 0; i <= 8; i++) { const xx = 62 - i * 15.5, yy = -10 + Math.sin(t * 6 + i * 1.3) * 10 + (i % 2 ? 14 : 0); c.lineTo(xx, yy); }
    c.quadraticCurveTo(-48, -150, -26, -214); c.closePath();
    const g = c.createLinearGradient(0, -250, 0, 0); g.addColorStop(0, '#1d1628'); g.addColorStop(1, 'rgba(18,12,26,.65)');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(110,70,150,.6)'; c.lineWidth = 2.5; c.stroke();
    ell(c, 6, -190, 22, 26, 0, '#07050c');
    for (const sx of [-1, 1]) { A.glow(c, 6 + sx * 9, -192, 16, '255,40,40', 0.8); ell(c, 6 + sx * 9, -192, 4.5, 2.8, 0, '#ff5a4a'); }
    c.restore();
  };

  // ============================================================
  //  ŠACHOVÉ FIGURKY – x,y = střed podstavy
  // ============================================================
  A.chess = (c, type, x, y, s, white, st = {}) => {
    c.save(); c.translate(x, y); if (st.rot) c.rotate(st.rot); c.scale(s, s);
    const f = white ? '#efe9dc' : '#423c4c', d = white ? '#c8bea8' : '#2a2532', l = white ? 'rgba(255,255,255,.8)' : 'rgba(150,140,170,.5)', o = white ? '#5e5240' : '#0c0a10';
    if (!st.noShadow) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 2, 48, 11, 0, 0, TAU); c.fill(); }
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = o;
    const fillStroke = () => { c.fillStyle = f; c.fill(); c.stroke(); };
    rr(c, -42, -22, 84, 22, 7); fillStroke();
    rr(c, -34, -36, 68, 16, 6); fillStroke();
    c.beginPath();
    if (type === 'pawn') {
      c.moveTo(-20, -36); c.quadraticCurveTo(-12, -60, -12, -82); c.lineTo(12, -82); c.quadraticCurveTo(12, -60, 20, -36); c.closePath(); fillStroke();
      ell(c, 0, -84, 22, 7, 0, f, o, 3); circle(c, 0, -106, 21, f, o, 3);
    } else if (type === 'rook') {
      c.moveTo(-26, -36); c.lineTo(-22, -118); c.lineTo(22, -118); c.lineTo(26, -36); c.closePath(); fillStroke();
      c.beginPath(); c.moveTo(-32, -118); c.lineTo(-32, -148); c.lineTo(-20, -148); c.lineTo(-20, -136); c.lineTo(-6, -136); c.lineTo(-6, -148); c.lineTo(6, -148); c.lineTo(6, -136); c.lineTo(20, -136); c.lineTo(20, -148); c.lineTo(32, -148); c.lineTo(32, -118); c.closePath(); fillStroke();
      c.strokeStyle = d; c.lineWidth = 2; for (const yy of [-60, -86]) { c.beginPath(); c.moveTo(-22, yy); c.lineTo(22, yy); c.stroke(); }
    } else if (type === 'knight') {
      c.moveTo(-28, -36); c.lineTo(-24, -84); c.quadraticCurveTo(-30, -122, -8, -146); c.lineTo(-4, -162); c.lineTo(8, -146);
      c.quadraticCurveTo(34, -132, 42, -100); c.lineTo(40, -86); c.quadraticCurveTo(28, -80, 16, -90); c.quadraticCurveTo(8, -70, 28, -36); c.closePath(); fillStroke();
      c.strokeStyle = d; c.lineWidth = 3; c.beginPath();
      for (let k = 0; k < 5; k++) { c.moveTo(-22 - (k % 2) * 4, -90 - k * 11); c.lineTo(-12, -94 - k * 11); }
      c.stroke();
      circle(c, 12, -122, 5, white ? '#3a3040' : '#ff6a5a');
      c.strokeStyle = o; c.lineWidth = 2; c.beginPath(); c.arc(36, -96, 3, 0, TAU); c.stroke();
    } else if (type === 'bishop') {
      c.moveTo(-22, -36); c.quadraticCurveTo(-12, -70, -12, -96); c.lineTo(12, -96); c.quadraticCurveTo(12, -70, 22, -36); c.closePath(); fillStroke();
      ell(c, 0, -98, 20, 6, 0, f, o, 3);
      c.beginPath(); c.moveTo(0, -152); c.quadraticCurveTo(28, -128, 16, -104); c.lineTo(-16, -104); c.quadraticCurveTo(-28, -128, 0, -152); c.closePath(); fillStroke();
      c.strokeStyle = o; c.lineWidth = 3; c.beginPath(); c.moveTo(-2, -116); c.lineTo(10, -136); c.stroke();
      circle(c, 0, -158, 7, f, o, 2.5);
    } else if (type === 'queen' || type === 'king') {
      c.moveTo(-24, -36); c.quadraticCurveTo(-12, -80, -14, -116); c.lineTo(14, -116); c.quadraticCurveTo(12, -80, 24, -36); c.closePath(); fillStroke();
      ell(c, 0, -118, 24, 7, 0, f, o, 3);
      c.beginPath(); c.moveTo(-22, -122); c.lineTo(-28, -152); c.lineTo(-12, -138); c.lineTo(0, -158); c.lineTo(12, -138); c.lineTo(28, -152); c.lineTo(22, -122); c.closePath(); fillStroke();
      if (type === 'queen') { for (const [bx, by] of [[-28, -156], [0, -162], [28, -156]]) circle(c, bx, by, 5.5, f, o, 2.5); }
      else { rr(c, -4, -184, 8, 30, 2); fillStroke(); rr(c, -12, -176, 24, 8, 2); fillStroke(); }
    }
    c.strokeStyle = l; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-14, -44); c.quadraticCurveTo(-8, -66, -9, -84); c.stroke();
    c.restore();
  };

  // ============================================================
  //  LAHVIČKY S LEKTVARY – x,y = dno
  // ============================================================
  const bottlePath = (c, shape) => {
    c.beginPath();
    if (shape === 'round') {
      c.moveTo(-9, -112); c.lineTo(-9, -79); c.arc(0, -40, 40, -1.797, -1.344 - TAU, true); c.lineTo(9, -112); c.closePath();
    } else if (shape === 'tall') {
      c.moveTo(-8, -150); c.lineTo(-8, -128); c.quadraticCurveTo(-22, -126, -22, -112); c.lineTo(-22, -8); c.quadraticCurveTo(-22, 0, -14, 0);
      c.lineTo(14, 0); c.quadraticCurveTo(22, 0, 22, -8); c.lineTo(22, -112); c.quadraticCurveTo(22, -126, 8, -128); c.lineTo(8, -150); c.closePath();
    } else if (shape === 'flask') {
      c.moveTo(-9, -112); c.lineTo(-9, -74); c.lineTo(-38, -10); c.quadraticCurveTo(-42, 0, -30, 0); c.lineTo(30, 0); c.quadraticCurveTo(42, 0, 38, -10); c.lineTo(9, -74); c.lineTo(9, -112); c.closePath();
    } else {
      c.moveTo(-9, -126); c.lineTo(-9, -108); c.lineTo(-24, -100); c.quadraticCurveTo(-30, -98, -30, -90); c.lineTo(-30, -6); c.quadraticCurveTo(-30, 0, -24, 0);
      c.lineTo(24, 0); c.quadraticCurveTo(30, 0, 30, -6); c.lineTo(30, -90); c.quadraticCurveTo(30, -98, 24, -100); c.lineTo(9, -108); c.lineTo(9, -126); c.closePath();
    }
  };
  A.POTION = { round: { h: 112, w: 80 }, tall: { h: 150, w: 44 }, flask: { h: 112, w: 80 }, square: { h: 126, w: 60 } };
  A.potion = (c, x, y, s, st = {}) => {
    const shape = st.shape || 'round', col = st.col || '#9b59d0', P = A.POTION[shape], t = G.t;
    c.save(); c.translate(x, y); c.rotate(st.rot || 0); c.scale(s, s);
    if (st.glow) A.glow(c, 0, -P.h * 0.45, P.h * 0.9, A.hexRgb(col), 0.45 * st.glow);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 1, P.w * 0.55, 6, 0, 0, TAU); c.fill();
    bottlePath(c, shape);
    c.fillStyle = 'rgba(225,240,255,.22)'; c.fill();
    c.save(); bottlePath(c, shape); c.clip();
    const lvl = -P.h * (st.level == null ? 0.62 : st.level);
    c.fillStyle = col; c.fillRect(-60, lvl, 120, -lvl + 4);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-60, lvl, 120, 4);
    c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(8, lvl, 60, -lvl + 4);
    if (st.bubble) {
      for (let i = 0; i < 7; i++) {
        const k = ((t * 0.9 + i * 0.37) % 1), bx = Math.sin(i * 2.3 + t * 2) * P.w * 0.22, byy = lerp(-4, lvl, k);
        circle(c, bx, byy, 3 + (i % 3), 'rgba(255,255,255,.55)');
      }
    }
    c.restore();
    bottlePath(c, shape); c.lineWidth = 3; c.strokeStyle = '#3c4a5a'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-P.w * 0.28, -P.h * 0.18); c.lineTo(-P.w * 0.28, -P.h * 0.42); c.stroke();
    const top = shape === 'tall' ? -150 : shape === 'square' ? -126 : -112;
    rr(c, -11, top - 14, 22, 18, 4); c.fillStyle = '#9a6a3a'; c.fill(); c.strokeStyle = '#4a2e14'; c.lineWidth = 2; c.stroke();
    if (st.bubble) for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i * 0.5) % 1; circle(c, Math.sin(t * 3 + i) * 6, top - 18 - k * 34, 4 * (1 - k) + 1, `rgba(220,255,220,${0.7 * (1 - k)})`); }
    c.restore();
  };

  // ============================================================
  //  QUIRRELL A VOLDEMORT
  // ============================================================
  A.voldFace = (c, x, y, s, st = {}) => {
    const t = G.t;
    c.save(); c.translate(x, y); c.scale(s, s);
    A.glow(c, 0, 0, 80, '120,255,140', 0.15 + (st.charge || 0) * 0.45);
    ell(c, 0, 0, 33, 39, 0, '#dfe8dc', OL, 3);
    c.fillStyle = 'rgba(120,150,120,.35)'; ell(c, -14, 6, 9, 5, 0, 'rgba(120,150,120,.35)'); ell(c, 14, 6, 9, 5, 0, 'rgba(120,150,120,.35)');
    for (const sx of [-1, 1]) {
      A.glow(c, sx * 13, -6, 18, '255,40,40', 0.55);
      ell(c, sx * 13, -6, 9, 5.5, sx * 0.3, '#d3161c', OL, 1.8);
      ell(c, sx * 13, -6, 1.6, 4.6, 0, '#120000');
      c.strokeStyle = '#5a665a'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx * 4, -14); c.lineTo(sx * 22, -20); c.stroke();
    }
    ell(c, -4, 9, 2, 4, 0.3, '#4a5a4a'); ell(c, 4, 9, 2, 4, -0.3, '#4a5a4a');
    const talk = st.talk ? Math.abs(Math.sin(t * 11)) : 0;
    c.strokeStyle = '#3a4a3a'; c.lineWidth = 2.5;
    if (talk > 0.1) ell(c, 0, 24, 11, 2 + talk * 6, 0, '#1a1010');
    else { c.beginPath(); c.moveTo(-12, 23); c.quadraticCurveTo(0, 20, 12, 23); c.stroke(); }
    c.restore();
  };
  const turban = (c, back) => {
    c.save(); c.translate(0, -22);
    ell(c, 0, 0, 40, 24, 0, '#6a2a8a', OL, 3);
    ell(c, 0, -16, 34, 20, 0, '#7a3a9c', OL, 3);
    ell(c, 0, -30, 24, 14, 0, '#6a2a8a', OL, 3);
    c.strokeStyle = '#4a1a62'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-36, 6); c.quadraticCurveTo(0, -10, 36, -6); c.moveTo(-30, -10); c.quadraticCurveTo(0, -26, 30, -20); c.stroke();
    if (!back) { circle(c, 0, -4, 6, '#f4c430', '#8a5a10', 2); }
    c.restore();
  };
  A.quirrellHead = (c, x, y, s, st = {}) => {
    const t = G.t;
    c.save(); c.translate(x, y); c.scale(s, s);
    if (st.back) {
      ell(c, 0, 4, 34, 40, 0, '#efdccb', OL, 3);
      if (!st.turbanOff) turban(c, true); else A.voldFace(c, 0, 2, 0.92, { talk: st.vTalk, charge: st.charge });
    } else {
      for (const sx of [-1, 1]) ell(c, sx * 33, 6, 6, 10, 0, '#efd3bf', OL, 2);
      ell(c, 0, 4, 32, 40, 0, '#f3e0cf', OL, 3);
      const sc = st.expr === 'scared' || st.expr === 'ouch';
      for (const sx of [-1, 1]) {
        if (st.expr === 'sleep') { c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.arc(sx * 12, 0, 6, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); continue; }
        if (st.expr === 'ouch') { c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(sx * 12 - 6, -4); c.lineTo(sx * 12 + 6, 0); c.lineTo(sx * 12 - 6, 4); c.stroke(); continue; }
        ell(c, sx * 12, 0, 7, sc ? 9 : 7, 0, '#fff', OL, 1.8);
        circle(c, sx * 12 + (st.lookX || 0) * 2, 1, 3.4, '#4a3a5a');
        c.strokeStyle = 'rgba(120,80,110,.5)'; c.lineWidth = 1.6; c.beginPath(); c.arc(sx * 12, 6, 8, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
      }
      c.strokeStyle = '#7a5a48'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-20, -13); c.lineTo(-5, -10); c.moveTo(20, -13); c.lineTo(5, -10); c.stroke();
      c.strokeStyle = 'rgba(170,100,80,.7)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 2); c.lineTo(-3, 13); c.lineTo(2, 14); c.stroke();
      const talk = st.talk ? Math.abs(Math.sin(t * 13)) : 0;
      if (talk > 0.1 || st.expr === 'ouch') ell(c, 0, 25, 7, st.expr === 'ouch' ? 7 : 2 + talk * 5, 0, '#6a2222');
      else { c.strokeStyle = '#6a2222'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-9, 24); c.quadraticCurveTo(-3, 21, 0, 25); c.quadraticCurveTo(4, 28, 9, 23); c.stroke(); }
      if (!st.turbanOff) turban(c, false);
      else { ell(c, 0, -18, 30, 20, 0, '#efdccb'); }
    }
    c.restore();
  };
  A.quirrell = (c, x, y, s, st = {}) => {
    c.save(); c.translate(x, y); if (st.rot) { c.translate(0, -10); c.rotate(st.rot); c.translate(0, 10); }
    c.scale(s * (st.flip ? -1 : 1) * (st.turn == null ? 1 : st.turn), s);
    if (!st.noShadow) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 70, 11, 0, 0, TAU); c.fill(); }
    const robe = '#2e2438', robeL = '#463858';
    c.beginPath(); c.moveTo(-42, -236);
    c.bezierCurveTo(-62, -220, -66, -120, -72, 0); c.lineTo(72, 0);
    c.bezierCurveTo(66, -120, 62, -220, 42, -236); c.closePath();
    c.fillStyle = robe; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
    c.save(); c.clip(); c.fillStyle = robeL; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(-34, -130, 10, 80, 0.05, 0, TAU); c.fill(); c.restore();
    if (st.back) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -230); c.lineTo(0, -4); c.stroke(); }
    else {
      c.beginPath(); c.moveTo(-20, -236); c.lineTo(20, -236); c.lineTo(0, -196); c.closePath(); c.fillStyle = '#d8d0c8'; c.fill();
      c.fillStyle = '#6a2a8a'; c.beginPath(); c.moveTo(-26, -236); c.lineTo(26, -236); c.lineTo(10, -214); c.lineTo(-10, -214); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(4, -220); c.lineTo(14, -150); c.lineTo(2, -150); c.closePath(); c.fill();
    }
    const arm = (sx, ang) => {
      const shx = sx * 38, shy = -220, ex = shx + Math.cos(ang) * 78, ey = shy + Math.sin(ang) * 78;
      c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 22; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = robe; c.lineWidth = 17; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
      if (st.burn) A.glow(c, ex, ey, 34, '255,200,90', 0.7 * st.burn);
      circle(c, ex, ey, 10, st.burn ? '#f7b9a0' : '#f3e0cf', OL, 2);
    };
    arm(-1, st.armL != null ? st.armL : 1.8);
    arm(1, st.armR != null ? st.armR : 1.34);
    A.quirrellHead(c, 0, -278, 1, st);
    c.restore();
  };

  // ============================================================
  //  BLESK (ikona)
  // ============================================================
  A.bolt = (c, x, y, s, col = '#ffd84a') => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(8, -40); c.lineTo(-18, 4); c.lineTo(0, 4); c.lineTo(-10, 40); c.lineTo(20, -8); c.lineTo(2, -8); c.lineTo(14, -40); c.closePath();
    c.fillStyle = col; c.fill(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#8a5a10'; c.stroke();
    c.restore();
  };

  // ============================================================
  //  rozšíření portrétů a ikon
  // ============================================================
  const oldPortrait = A.portrait;
  A.portrait = (c, who, x, y, speaking) => {
    if (who === 'ollivander') A.ollivanderHead(c, x, y + 10, 0.86, { talk: speaking });
    else if (who === 'quirrell') A.quirrellHead(c, x, y + 16, 0.82, { talk: speaking });
    else if (who === 'voldemort') { c.fillStyle = '#16121f'; c.fillRect(x - 50, y - 50, 100, 100); A.voldFace(c, x, y + 4, 0.95, { talk: speaking }); }
    else if (who === 'firenze') A.firenzeHead(c, x, y + 10, 0.95, { talk: speaking });
    else oldPortrait(c, who, x, y, speaking);
  };
  const oldIcon = A.icon;
  A.icon = (c, name, x, y, s = 1) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    switch (name) {
      case 'wand': A.wand(c, 0, 0, 0.5, -0.75, 0.5); break;
      case 'egg': A.dragonEgg(c, 0, 26, 0.42, { crack: 0.6 }); break;
      case 'unicorn': A.unicorn(c, -6, 30, 0.2, { glow: 0 }); break;
      case 'chess': A.chess(c, 'knight', 0, 32, 0.34, true, { noShadow: true }); break;
      case 'potion': A.potion(c, 0, 30, 0.5, { shape: 'round', col: '#9b59d0' }); break;
      case 'bolt': A.glow(c, 0, 0, 40, '255,220,120', 0.5); A.bolt(c, 0, 0, 0.75); break;
      default: oldIcon(c, name, 0, 0, 1);
    }
    c.restore();
  };
})(Art);
