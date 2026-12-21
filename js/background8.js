'use strict';
// Stage 8 — Sharpsburg, two in the morning. Main Street's diner and dive bar, the
// fire hall, under the Route 28 expressway where the skaters hang out, along the
// river, and into the yard of the old pickle works.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, brickTex, stoneTex, grime, winDetail, poster, graffiti, baseShadow, makeGrade, BASE_Y, CURB_Y, hillCanvas, hillBase, hillLift, hillBand, SLOPE_EXT } = Y.BGU;
  const PAR = { ridge: 0.06, far: 0.2, mid: 0.45 };
  const OVER0 = 1900, OVER1 = 2700, RIVER0 = 2780, RIVER1 = 3800, WORKS_X = 3880;
  const LIT = ['#ffe0a0', '#ffd080', '#fff0c8', '#ffc870'];
  const LAMPS = [140, 492, 1038, 1554, RIVER0 + 120, RIVER0 + 836, WORKS_X + 520, WORKS_X + 1190];
  const POLE_X = 4; // the barber pole, turning all night

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 160);
    gr.addColorStop(0, '#05060e'); gr.addColorStop(0.7, '#12182a'); gr.addColorStop(1, '#3a2a30');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(801);
    for (let i = 0; i < 160; i++) { g.globalAlpha = 0.25 + rnd() * 0.7; R(g, '#ffffff', rnd() * W, rnd() * 100, 1, 1); }
    g.globalAlpha = 1;
    const lo = g.createLinearGradient(0, 110, 0, 170); lo.addColorStop(0, 'rgba(255,140,70,0)'); lo.addColorStop(1, 'rgba(255,140,70,0.16)'); // sodium glow off the valley
    g.fillStyle = lo; g.fillRect(0, 110, W, 60);
    g.fillStyle = '#e8e4d0'; g.beginPath(); g.arc(90, 34, 7, 0, 7); g.fill(); g.fillStyle = '#12182a'; g.beginPath(); g.arc(94, 32, 6, 0, 7); g.fill(); // crescent
    return c;
  }
  function buildRidge() { // the far bank: wooded hills with a scatter of porch lights
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(811);
    const hy = (x) => 84 + Math.sin(x * 0.013) * 12 + Math.sin(x * 0.041) * 4;
    g.fillStyle = '#10161e'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x)); g.lineTo(w, 200); g.fill();
    for (let i = 0; i < 90; i++) { const x = rnd() * w; R(g, LIT[Math.floor(rnd() * 4)], x, hy(x) + 6 + rnd() * 30, 1, 1); }
    return c;
  }
  function buildFar() { // the river with the far-shore town and a bridge downstream
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(821);
    R(g, '#141c26', 0, 112, w, 14);
    for (let x = 0; x < w; x += 7 + rnd() * 9) { R(g, '#1e2430', x, 112 - rnd() * 10, 6, 14); if (rnd() < 0.6) R(g, LIT[Math.floor(rnd() * 4)], x + 2, 116 - rnd() * 6, 1, 1); }
    const rv = g.createLinearGradient(0, 124, 0, 170); rv.addColorStop(0, '#1a2436'); rv.addColorStop(1, '#0e1420');
    g.fillStyle = rv; g.fillRect(0, 124, w, 60);
    for (let i = 0; i < 120; i++) R(g, `rgba(255,210,140,${0.15 + rnd() * 0.3})`, rnd() * w, 126 + rnd() * 40, 2 + rnd() * 6, 1);
    for (let x = 0; x < w; x += 9 + rnd() * 20) for (let y = 126; y < 160; y += 2) if (rnd() < 0.6) R(g, `rgba(255,214,150,${0.22 * (1 - (y - 126) / 34)})`, x + (rnd() - 0.5) * 2, y, 2, 1); // the far shore's lights in the water
    for (let x = 0; x < w; x += 40 + rnd() * 60) { R(g, '#0e1218', x, 150, 30 + rnd() * 20, 4); R(g, '#141a22', x + 2, 148, 26, 2); } // moored barges along the bank
    // a steel deck-truss bridge crossing the river
    const bx = 700; R(g, '#2a2e3a', bx - 260, 108, 520, 3);
    g.strokeStyle = '#2a2e3a'; g.lineWidth = 1; g.beginPath();
    for (let k = -260; k < 260; k += 12) { g.moveTo(bx + k, 111); g.lineTo(bx + k + 6, 118); g.lineTo(bx + k + 12, 111); }
    g.stroke(); R(g, '#2a2e3a', bx - 260, 118, 520, 1);
    for (const k of [-180, -60, 60, 180]) R(g, '#2a2e3a', bx + k - 2, 118, 4, 30);
    for (let k = -250; k < 260; k += 26) R(g, '#ffe0a0', bx + k, 106, 1, 1);
    return c;
  }
  function buildMid() { // Route 28: the elevated expressway along the river
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(831);
    for (let x = 30; x < w; x += 150) { R(g, '#5a5a60', x, 96, 14, 60); R(g, '#6a6a70', x, 96, 3, 60); R(g, '#4a4a50', x - 6, 92, 26, 6); }
    R(g, '#6a6a70', 0, 82, w, 10); R(g, '#7a7a80', 0, 82, w, 2); R(g, '#4a4a50', 0, 92, w, 3);
    R(g, '#8a8a90', 0, 76, w, 6); R(g, '#5a5a60', 0, 81, w, 1); // jersey barrier
    for (let x = 60; x < w; x += 200) { R(g, '#3a3a40', x, 46, 2, 30); R(g, '#3a3a40', x, 46, 12, 2); R(g, '#ffd890', x + 8, 48, 6, 2); glow(g, x + 11, 52, 20, 'rgba(255,200,120,0.3)'); }
    // the expressway's guide signs: only where the riverside park opens a view of the road (the shops hide the rest)
    for (const x of [1480, 1820]) { R(g, '#1e6a3a', x, 54, 60, 18); R(g, '#e8f0e8', x + 1, 55, 58, 1); Y.signText(g, '28 NORTH', x, 55, 60, 16, { face: 'sans', col: '#ffffff' }); R(g, '#3a3a40', x + 28, 72, 3, 4); }
    return c;
  }
  function farAnim(g, lx, t) { // a towboat pushing barges upriver, slow as Sunday
    const lw = Math.ceil(W + LEN * PAR.far) + 4, x = lx + ((t * 0.12) % (lw + 200)) - 100;
    if (x < -130 || x > W + 10) return;
    R(g, '#1a1e26', x, 141, 90, 5); R(g, '#242a34', x, 140, 90, 1); for (let k = 0; k < 3; k++) R(g, '#10141a', x + 4 + k * 30, 142, 26, 1);
    R(g, '#2a2a34', x + 90, 136, 22, 10); R(g, '#3a3a46', x + 96, 128, 12, 8); R(g, '#3a3a46', x + 100, 122, 6, 6);
    R(g, '#ffe0a0', x + 98, 130, 2, 2); R(g, '#ffe0a0', x + 102, 130, 2, 2); R(g, '#ff3030', x + 102, 121, 1, 1); R(g, '#40ff60', x + 2, 139, 1, 1);
    glow(g, x + 2, 140, 30, 'rgba(255,240,200,0.12)');
    for (let k = 0; k < 4; k++) R(g, 'rgba(255,224,160,0.22)', x + 98 + (k % 2), 147 + k * 2, 3, 1);
  }
  function midAnim(g, lx, t) { // headlights and tail lights on the expressway (late, so not many)
    const lw = Math.ceil(W + LEN * PAR.mid) + 4;
    for (let k = 0; k < 12; k++) {
      const dir = k % 2 ? 1 : -1, sp = 2.5 + (k % 3), x = lx + (((k * 431 + t * sp * dir) % lw) + lw) % lw;
      if (x < -50 || x > W + 50) continue;
      R(g, '#1a1a20', x - 8, 72, 16, 5); R(g, '#2a2a32', x - 5, 70, 9, 2);
      R(g, dir > 0 ? '#fff6d0' : '#ff3020', x + (dir > 0 ? 7 : -8), 74, 2, 2);
      if (dir > 0) { g.fillStyle = 'rgba(255,240,200,0.18)'; g.beginPath(); g.moveTo(x + 9, 75); g.lineTo(x + 40, 70); g.lineTo(x + 40, 80); g.fill(); }
      else glow(g, x - 7, 75, 6, 'rgba(255,40,30,0.5)');
    }
  }

  // ---------------------------------------------------------------- near: Main Street kit
  const SHEEN = 'rgba(190,200,230,0.22)';
  function cornice(g, rnd, x, top, w, kind, col) {
    if (kind === 'parapet') { const mid = x + w / 2; brickTex(g, rnd, mid - 20, top - 8, 40, 8, col); R(g, '#8a8478', mid - 22, top - 10, 44, 2); R(g, '#8a8478', x - 2, top - 2, w + 4, 2); }
    else if (kind === 'bracket') { R(g, '#2a2a30', x - 3, top - 4, w + 6, 6); R(g, '#4a4a54', x - 3, top - 4, w + 6, 1); for (let i = x; i < x + w; i += 9) R(g, '#2a2a30', i, top + 2, 3, 6); R(g, '#3a3a42', x - 1, top + 8, w + 2, 2); }
    else { R(g, Y.shade(col, 0.6), x - 2, top - 2, w + 4, 4); R(g, SHEEN, x - 2, top - 2, w + 4, 1); }
  }
  function sash9(g, rnd, x, y, w, h, frame, litP) {
    R(g, frame, x - 1, y - 1, w + 2, h + 2);
    const lit = rnd() < (litP == null ? 0.25 : litP), lc = LIT[Math.floor(rnd() * 4)]; // 2 a.m.: most folks are asleep
    R(g, lit ? lc : '#161c2c', x, y, w, h); winDetail(g, rnd, x, y, w, h, lit ? lc : null);
    R(g, frame, x, y + Math.floor(h / 2), w, 1); R(g, '#8a8478', x - 2, y - 3, w + 4, 2); R(g, '#8a8478', x - 2, y + h + 1, w + 4, 2);
  }
  // a Main Street shop. o: col, top, frame, cornice, sign, face, signBg, signFg, neon, awning, canopy,
  // interior (null = closed for the night), grille, glass, display, doorLeft, nightLight
  function shop(g, rnd, x, w, o, L) {
    const top = o.top, col = o.col;
    if (o.frame) { R(g, col, x, top, w, BASE_Y - top); for (let yy = top + 3; yy < BASE_Y; yy += 3) R(g, Y.shade(col, 0.8), x, yy, w, 1); }
    else brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    grime(g, x, top, w, BASE_Y - top, 0.3); R(g, Y.shade(col, 0.7), x + w - 2, top, 2, BASE_Y - top);
    cornice(g, rnd, x, top, w, o.cornice, col);
    const fl = Math.max(1, Math.floor((92 - top - 10) / 26)), fh = (92 - top - 10) / fl, n = Math.max(2, Math.floor((w - 14) / 20));
    for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) sash9(g, rnd, x + 10 + i * ((w - 29) / (n - 1)), top + 14 + f * fh, 9, Math.min(18, fh - 8), Y.shade(col, 0.5));
    R(g, Y.shade(col, 0.6), x, 92, w, 4);
    const sx = x + 5, sw = w - 10;
    if (o.neon) {
      R(g, '#141418', sx, 98, sw, 14); Y.signText(g, o.sign, sx, 98, sw, 14, { face: o.face, col: o.signFg, max: 11, shadow: Y.shade(o.signFg, 0.4) });
      glow(g, x + w / 2, 105, w * 0.45, o.neon, 0.45); if (o.neonList) o.neonList.push({ x: sx, y: 98, w: sw, h: 14 });
    } else {
      R(g, Y.shade(o.signBg, 0.6), sx - 1, 97, sw + 2, 16); R(g, o.signBg, sx, 98, sw, 14); R(g, Y.shade(o.signBg, 1.4), sx, 98, sw, 1);
      Y.signText(g, o.sign, sx, 98, sw, 14, { face: o.face, col: o.signFg, max: 10 });
    }
    if (o.awning) { const ac = o.awning; for (let i = 0; i < w - 8; i += 6) poly(g, ac[(i / 6) % ac.length], [x + 4 + i, 113, x + 10 + i, 113, x + 11 + i, 121, x + 3 + i, 121]); for (let i = 0; i < w - 8; i += 6) { g.fillStyle = Y.shade(ac[(i / 6) % ac.length], 0.75); g.beginPath(); g.arc(x + 7 + i, 121, 3, 0, Math.PI); g.fill(); } }
    else if (o.canopy) { R(g, '#2a2a30', x + 2, 113, w - 4, 4); R(g, '#5a5a64', x + 2, 113, w - 4, 1); }
    const gy = 124, gh = BASE_Y - gy - 8, lit = o.interior;
    R(g, '#241e1a', x + 4, gy - 2, w - 8, gh + 8);
    const dw = 16, dx = o.doorLeft ? x + 8 : x + w - 8 - dw, gx0 = o.doorLeft ? dx + dw + 2 : x + 6, gx1 = o.doorLeft ? x + w - 6 : dx - 2;
    const gr = g.createLinearGradient(0, gy, 0, gy + gh);
    if (lit) { gr.addColorStop(0, Y.shade(lit, 0.55)); gr.addColorStop(1, lit); } else { gr.addColorStop(0, '#10141e'); gr.addColorStop(1, '#1c2232'); }
    g.fillStyle = gr; g.fillRect(gx0, gy, gx1 - gx0, gh);
    if (lit && o.display) o.display(g, gx0, gy, gx1 - gx0, gh, rnd);
    if (!lit && o.nightLight) { glow(g, gx0 + (gx1 - gx0) * 0.6, gy + 8, 18, 'rgba(160,200,255,0.25)'); R(g, '#c8e0ff', gx0 + (gx1 - gx0) * 0.6 - 4, gy + 2, 8, 1); }
    for (let k = 1; k < 3; k++) R(g, '#3a2a20', gx0 + k * (gx1 - gx0) / 3, gy, 1, gh);
    g.globalAlpha = 0.14; poly(g, '#ffffff', [gx0 + 6, gy, gx0 + 16, gy, gx0 + 6, gy + gh, gx0 - 4, gy + gh]); g.globalAlpha = 1;
    if (o.glass && !o.grille) Y.signText(g, o.glass, gx0 + 4, gy + 3, gx1 - gx0 - 8, 8, { face: 'small', col: lit ? '#fff8e0' : '#b8a878', pad: 1 });
    R(g, '#1a1410', dx - 1, gy - 4, dw + 2, gh + 12); R(g, lit ? Y.shade(lit, 0.7) : '#141a28', dx + 2, gy, dw - 4, 7);
    R(g, '#3a2a1c', dx + 1, gy + 8, dw - 2, gh); R(g, lit ? Y.shade(lit, 0.8) : '#141a28', dx + 4, gy + 11, dw - 8, gh - 16); R(g, '#d8b060', dx + dw - 5, gy + 22, 1, 3);
    if (o.grille) { R(g, 'rgba(80,84,94,0.92)', gx0, gy - 1, gx1 - gx0, gh + 2); for (let yy = gy; yy < gy + gh; yy += 2) R(g, 'rgba(46,48,56,0.9)', gx0, yy, gx1 - gx0, 1); R(g, '#3a3a40', gx0 - 1, gy - 3, gx1 - gx0 + 2, 3); if (rnd() < 0.7) graffiti(g, rnd, gx0 + 4, gy + gh / 2, Math.min(30, gx1 - gx0 - 8)); }
    if (o.glass && o.grille) { R(g, '#e8e0c8', gx0 + 3, gy + 1, gx1 - gx0 - 6, 10); R(g, '#8a1e1e', gx0 + 3, gy + 10, gx1 - gx0 - 6, 1); Y.signText(g, o.glass, gx0 + 3, gy + 1, gx1 - gx0 - 6, 9, { face: 'small', col: '#8a1e1e', pad: 2 }); } // a banner wired to the grille
    R(g, Y.shade(col, 0.45), x + 4, BASE_Y - 8, w - 8, 6); R(g, '#6a6a70', dx - 1, BASE_Y - 2, dw + 2, 2);
    if (rnd() < 0.7) poster(g, rnd, x + 1, 128 + rnd() * 12);
    if (lit) { glow(g, x + w / 2, gy + gh, w * 0.55, 'rgba(255,200,120,0.18)'); L.push({ x: (gx0 + gx1) / 2, w: gx1 - gx0, col: lit }); }
  }
  const DISPLAY = {
    pizza(g, x, y, w, h) { for (let k = 0; k < 2; k++) { const px = x + 10 + k * 26, py = y + h - 10; g.fillStyle = '#d89a40'; g.beginPath(); g.arc(px, py, 9, Math.PI, 0); g.fill(); g.fillStyle = '#c03020'; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(px - 5 + j * 3.5, py - 3 - (j % 2) * 2, 1.2, 0, 7); g.fill(); } } R(g, '#e8e8e8', x + 2, y + h - 10, w - 4, 1); },
    laundry(g, x, y, w, h) { for (let k = 0; k < Math.floor((w - 4) / 15); k++) { R(g, '#e8ecf0', x + 3 + k * 15, y + h - 20, 13, 18); R(g, '#3a4050', x + 3 + k * 15, y + h - 20, 13, 3); g.fillStyle = k % 2 ? '#6a90b8' : '#c87a8a'; g.beginPath(); g.arc(x + 9.5 + k * 15, y + h - 9, 4, 0, 7); g.fill(); } R(g, '#2a2a30', x + w - 20, y + 4, 8, 12); },
  };
  function rowhouse(g, rnd, x, w, o) { // a narrow two-story brick or frame house on Main Street, dark at this hour
    const top = o.top, col = o.col;
    if (o.frame) { R(g, col, x, top, w, BASE_Y - top); for (let yy = top + 3; yy < BASE_Y; yy += 3) R(g, Y.shade(col, 0.8), x, yy, w, 1); }
    else brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    grime(g, x, top, w, BASE_Y - top, 0.32);
    if (o.gable) { poly(g, Y.shade(col, 0.55), [x - 3, top + 1, x + w + 3, top + 1, x + w / 2, top - 18]); const lit = rnd() < 0.3; R(g, '#e8e0d0', x + w / 2 - 5, top - 9, 10, 9); R(g, lit ? LIT[0] : '#161c2c', x + w / 2 - 4, top - 8, 8, 7); }
    else cornice(g, rnd, x, top, w, 'bracket', col);
    for (let yy = top + 12; yy + 18 <= 132; yy += 30) for (let i = 0; i < 2; i++) sash9(g, rnd, x + 12 + i * (w - 33), yy, 9, 18, '#e8e0d0', 0.2);
    // porch roof on posts, the door, a stoop
    poly(g, '#3a3a42', [x + 1, 138, x + w - 1, 138, x + w - 3, 132, x + 3, 132]); R(g, '#e8e0d0', x + 1, 138, w - 2, 1);
    for (const k of [x + 3, x + w - 6]) R(g, '#e8e0d0', k, 139, 2, BASE_Y - 147);
    const dx = x + (o.doorRight ? w - 22 : 9); R(g, '#e8e0d0', dx - 2, 144, 16, BASE_Y - 152); R(g, o.door || '#3a2a1a', dx, 146, 12, BASE_Y - 154); R(g, '#d8b060', dx + 9, 156, 1, 2);
    R(g, '#ffe8b0', dx + 2, 141, 8, 2); glow(g, dx + 6, 143, 12, 'rgba(255,230,160,0.35)'); // porch light left on
    for (let k = 0; k < 3; k++) R(g, '#8a8a90', dx - 3 - k * 2, BASE_Y - 8 + k * 3, 18 + k * 4, 3);
    R(g, '#1a1a1e', x + 2, 150, w - 4, 1); for (let k = x + 2; k < x + w - 2; k += 3) if (k < dx - 3 || k > dx + 15) R(g, '#1a1a1e', k, 150, 1, 10);
    if (rnd() < 0.5) { R(g, '#5a5a62', x + w - 16, 154, 7, 8); R(g, '#8a8a92', x + w - 16, 153, 7, 2); } // a chair
  }
  function fireHall(g, rnd, x, L) {
    brickTex(g, rnd, x, 34, 220, BASE_Y - 34, '#8a3a2a'); grime(g, x, 34, 220, BASE_Y - 34, 0.3);
    R(g, '#c8c0b0', x - 4, 30, 228, 6); R(g, '#e8e0d0', x + 20, 42, 180, 16);
    Y.signText(g, 'VOLUNTEER FIRE CO. No. 1', x + 20, 42, 180, 16, { face: 'serif', col: '#8a1a1a', lower: true, max: 10 });
    // the bell tower in the middle, its bell lit from below
    brickTex(g, rnd, x + 96, 14, 28, 20, '#8a3a2a'); R(g, '#c8c0b0', x + 94, 12, 32, 3); R(g, '#1a1418', x + 102, 18, 16, 14); g.fillStyle = '#c8a040'; g.beginPath(); g.arc(x + 110, 28, 5, Math.PI, 0); g.fill(); R(g, '#c8a040', x + 105, 28, 10, 2);
    for (let k = 0; k < 4; k++) { const wx = x + 22 + k * 48; R(g, '#c8c0b0', wx - 2, 62, 22, 2); sash9(g, rnd, wx, 66, 18, 20, '#e8e0d0', k === 1 || k === 2 ? 0.9 : 0.2); g.fillStyle = '#c8c0b0'; g.beginPath(); g.arc(wx + 9, 66, 11, Math.PI, 0); g.fill(); g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(wx + 9, 66, 9, Math.PI, 0); g.fill(); }
    for (let k = 0; k < 2; k++) {
      const dx = x + 20 + k * 100; R(g, '#e8e0d0', dx - 4, 92, 88, 4); R(g, '#2a2e38', dx, 96, 80, BASE_Y - 96);
      for (let yy = 100; yy < BASE_Y; yy += 14) for (let xx = dx + 4; xx < dx + 76; xx += 18) { R(g, '#1a1e28', xx, yy, 14, 9); if (yy < 114) R(g, '#ffe0a0', xx, yy, 14, 9); }
      if (k === 0) { R(g, 'rgba(192,24,24,0.55)', dx + 6, 128, 68, 30); R(g, 'rgba(232,224,208,0.5)', dx + 6, 138, 68, 2); } // the engine, glimpsed through the door glass
    }
    L.push({ x: x + 60, w: 70, col: '#ffe0a0', a: 0.5 }); L.push({ x: x + 160, w: 70, col: '#ffe0a0', a: 0.5 });
    g.fillStyle = '#c8c0b0'; g.beginPath(); g.arc(x + 110, 112, 8, 0, 7); g.fill(); Y.signText(g, '1', x + 104, 107, 12, 10, { face: 'serif', col: '#8a1a1a', pad: 0 });
    R(g, '#ff2020', x + 104, 98, 12, 4); glow(g, x + 110, 100, 16, 'rgba(255,40,40,0.5)');
    R(g, '#3a3a42', x + 216, 40, 2, 70); R(g, '#3a3a42', x + 212, 40, 10, 2); R(g, '#c8c8d0', x + 210, 34, 14, 6); R(g, '#8a8a92', x + 210, 34, 14, 1); // the siren on its pole
    R(g, '#6a4a2a', x + 194, BASE_Y - 10, 22, 3); R(g, '#3a3a40', x + 196, BASE_Y - 7, 2, 7); R(g, '#3a3a40', x + 212, BASE_Y - 7, 2, 7); // bench
  }
  function diner(g, rnd, x, neon, L) { // chrome-and-glass 24-hour diner, barrel roof and all
    R(g, '#141418', x + 30, 56, 140, 30); R(g, '#c8ccd2', x + 30, 56, 140, 2); R(g, '#3a3a40', x + 60, 86, 2, 6); R(g, '#3a3a40', x + 138, 86, 2, 6);
    Y.signText(g, 'SHARPSBURG', x + 30, 57, 140, 11, { face: 'small', col: '#ff4070', pad: 4 }); Y.signText(g, 'Diner', x + 30, 67, 140, 18, { face: 'italic', lower: true, col: '#40e0ff', max: 15 });
    glow(g, x + 100, 70, 80, 'rgba(255,80,140,0.22)');
    g.fillStyle = '#8a8e96'; g.beginPath(); g.ellipse(x + 100, 94, 104, 6, 0, Math.PI, 0); g.fill(); // barrel roof
    R(g, '#b8bcc4', x, 92, 200, BASE_Y - 92); for (let xx = x + 2; xx < x + 200; xx += 3) R(g, '#a0a4ac', xx, 128, 1, BASE_Y - 136); // fluted stainless
    R(g, '#d8dce4', x, 92, 200, 1); R(g, '#c02a3a', x, 120, 200, 6); R(g, '#e8e8f0', x, 126, 200, 1); R(g, '#c02a3a', x, BASE_Y - 8, 200, 2);
    const gl = g.createLinearGradient(0, 98, 0, 120); gl.addColorStop(0, '#ffe8b0'); gl.addColorStop(1, '#ffd080');
    g.fillStyle = gl; g.fillRect(x + 8, 98, 184, 20); for (let k = 0; k < 8; k++) R(g, '#8a8e96', x + 8 + k * 23, 98, 2, 20);
    for (let k = 0; k < 8; k++) { g.fillStyle = '#e8e0c8'; g.beginPath(); g.arc(x + 20 + k * 23, 100, 3, 0, Math.PI); g.fill(); } // pendant lamps
    for (let k = 0; k < 5; k++) { R(g, '#8a1a24', x + 16 + k * 36, 110, 14, 8); R(g, '#2a2a34', x + 20 + k * 36, 106, 6, 10); R(g, '#e8c8a8', x + 21 + k * 36, 103, 4, 4); } // booths and late-night regulars
    R(g, '#ffd080', x + 8, 130, 40, BASE_Y - 138); R(g, '#3a3a40', x + 27, 130, 2, BASE_Y - 138); R(g, '#e8e8f0', x + 6, 128, 44, 2);
    R(g, '#ff4070', x + 150, 132, 40, 10); Y.signText(g, 'OPEN 24', x + 150, 132, 40, 10, { face: 'small', col: '#ffffff', pad: 1 }); glow(g, x + 170, 137, 26, 'rgba(255,60,110,0.45)');
    R(g, '#e8e8f0', x + 60, 130, 80, 20); Y.signText(g, 'BREAKFAST', x + 60, 132, 80, 7, { face: 'sans', col: '#c02a3a', padY: 0 }); Y.signText(g, 'ALL NIGHT', x + 60, 141, 80, 7, { face: 'sans', col: '#c02a3a', padY: 0 });
    neon.push({ x: x + 30, y: 56, w: 140, h: 30 });
    L.push({ x: x + 100, w: 180, col: '#ffd890' }); L.push({ x: x + 100, w: 100, col: '#ff4070', a: 0.6, top: true });
  }
  function diveBar(g, rnd, x, neon, L) {
    brickTex(g, rnd, x, 50, 170, BASE_Y - 50, '#3a2a2a'); grime(g, x, 50, 170, BASE_Y - 50, 0.4);
    R(g, '#141418', x + 10, 90, 150, 18); Y.signText(g, 'The Rusty Anchor', x + 10, 90, 150, 18, { face: 'serif', lower: true, col: '#ffb040', max: 12 });
    for (const [dx, col, t] of [[14, '#ff3030', 'BEER'], [66, '#40c0ff', 'POOL'], [118, '#40ff80', 'OPEN']]) {
      R(g, '#0e0c10', x + dx, 118, 40, 30); for (let yy = 120; yy < 146; yy += 6) for (let xx = x + dx + 2; xx < x + dx + 38; xx += 6) R(g, '#1a1820', xx, yy, 5, 5); // glass block
      glow(g, x + dx + 20, 131, 24, col === '#ff3030' ? 'rgba(255,60,60,0.4)' : col === '#40c0ff' ? 'rgba(60,180,255,0.4)' : 'rgba(60,255,120,0.4)'); // glow first, tubes on top
      R(g, '#0a080c', x + dx + 2, 123, 36, 14); Y.signText(g, t, x + dx, 124, 40, 12, { face: 'mono', col, shadow: Y.shade(col, 0.4) }); // a dark tube backboard
      L.push({ x: x + dx + 20, w: 24, col, a: 0.6 });
    }
    R(g, '#2a1a10', x + 66, 150, 40, BASE_Y - 150); g.fillStyle = '#ffb040'; g.beginPath(); g.arc(x + 86, 158, 4, 0, 7); g.fill(); R(g, '#2a1a10', x + 85, 154, 2, 8); // porthole door
    for (let k = 0; k < 3; k++) { R(g, '#1e2234', x + 16 + k * 52, 60, 30, 20); R(g, '#3a2a2a', x + 30 + k * 52, 60, 2, 20); R(g, '#7a6a5a', x + 14 + k * 52, 80, 34, 2); }
    // the blade sign: an anchor on an iron arm
    R(g, '#1a1a1e', x + 140, 44, 30, 2); R(g, '#1a1a1e', x + 146, 46, 1, 4); R(g, '#1a1a1e', x + 166, 46, 1, 4);
    R(g, '#141418', x + 142, 50, 28, 32); R(g, '#3a3a40', x + 142, 50, 28, 1);
    g.strokeStyle = '#ffb040'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 156, 56); g.lineTo(x + 156, 76); g.moveTo(x + 150, 60); g.lineTo(x + 162, 60); g.moveTo(x + 147, 70); g.quadraticCurveTo(x + 156, 82, x + 165, 70); g.stroke();
    g.beginPath(); g.arc(x + 156, 54, 2, 0, 7); g.stroke(); glow(g, x + 156, 66, 22, 'rgba(255,170,60,0.35)');
    neon.push({ x: x + 10, y: 90, w: 150, h: 18 }); neon.push({ x: x + 142, y: 50, w: 28, h: 32 });
    L.push({ x: x + 85, w: 100, col: '#ffb040', a: 0.5, top: true });
  }
  function socialClub(g, rnd, x, w, L) { // members only, the bingo board out front
    brickTex(g, rnd, x, 54, w, BASE_Y - 54, '#6a5040'); grime(g, x, 54, w, BASE_Y - 54, 0.3); cornice(g, rnd, x, 54, w, 'parapet', '#6a5040');
    for (let k = 0; k < 4; k++) sash9(g, rnd, x + 14 + k * ((w - 37) / 3), 66, 9, 18, '#e8e0d0', 0.15);
    R(g, '#1a2a4a', x + 8, 96, w - 16, 14); Y.signText(g, "RIVERMEN'S SOCIAL CLUB", x + 8, 96, w - 16, 14, { face: 'sans', col: '#e8d8a8', max: 10 });
    for (let k = 0; k < 2; k++) { const bx = x + 12 + k * (w - 52); R(g, '#0e0c10', bx, 118, 28, 30); for (let yy = 120; yy < 146; yy += 6) for (let xx = bx + 2; xx < bx + 26; xx += 6) R(g, '#3a3428', xx, yy, 5, 5); }
    R(g, '#ff3030', x + 16, 126, 20, 6); Y.signText(g, 'BEER', x + 16, 126, 20, 6, { face: 'small', col: '#ffe0e0', pad: 0, padY: 0 }); glow(g, x + 26, 129, 14, 'rgba(255,60,60,0.45)');
    R(g, '#3a2a1a', x + w / 2 - 9, 124, 18, BASE_Y - 128); R(g, '#c8a040', x + w / 2 + 5, 146, 2, 2); R(g, '#e8e0d0', x + w / 2 - 16, 112, 32, 7); Y.signText(g, 'MEMBERS', x + w / 2 - 16, 112, 32, 7, { face: 'small', col: '#3a2a1a', pad: 1, padY: 1 }); // over the door
    R(g, '#ffe8b0', x + w / 2 - 3, 119, 6, 2); glow(g, x + w / 2, 121, 14, 'rgba(255,230,160,0.4)');
    // the bingo board on legs
    const bx = x + w - 51; R(g, '#3a3a40', bx + 6, 155, 2, 15); R(g, '#3a3a40', bx + 42, 155, 2, 15); R(g, '#f0ece0', bx, 140, 50, 16); R(g, '#c02020', bx, 140, 50, 2);
    Y.signText(g, 'BINGO TUES', bx, 143, 50, 5, { face: 'small', col: '#1a1a1a', pad: 1, padY: 0 }); Y.signText(g, 'FISH FRY FRI', bx, 150, 50, 5, { face: 'small', col: '#c02020', pad: 1, padY: 0 });
    L.push({ x: x + 26, w: 14, col: '#ff3030', a: 0.5 });
  }
  function church(g, rnd, x, w) { // a brick church with a square tower and a lit stained-glass window
    const col = '#6e3a2c';
    brickTex(g, rnd, x, 60, w, BASE_Y - 60, col); grime(g, x, 60, w, BASE_Y - 60, 0.35);
    poly(g, Y.shade(col, 0.6), [x - 3, 61, x + w + 3, 61, x + w / 2, 32]); poly(g, Y.shade(col, 0.85), [x + 4, 60, x + w - 4, 60, x + w / 2, 36]);
    const tx = x + w - 36; brickTex(g, rnd, tx, 30, 30, BASE_Y - 30, Y.shade(col, 0.95)); R(g, '#8a8478', tx - 2, 28, 34, 3);
    for (let k = 0; k < 4; k++) R(g, '#8a8478', tx - 2 + k * 10, 24, 4, 4); // crenellations
    R(g, '#141418', tx + 9, 40, 12, 18); g.fillStyle = '#141418'; g.beginPath(); g.arc(tx + 15, 40, 6, Math.PI, 0); g.fill(); for (let yy = 44; yy < 58; yy += 3) R(g, '#3a3a40', tx + 9, yy, 12, 1); // louvres
    g.fillStyle = '#e8e0c8'; g.beginPath(); g.arc(tx + 15, 72, 6, 0, 7); g.fill(); R(g, '#2a2a2a', tx + 15, 68, 1, 4); R(g, '#2a2a2a', tx + 15, 72, 3, 1); // clock
    g.fillStyle = '#2a1e28'; g.beginPath(); g.arc(x + (w - 36) / 2, 78, 13, 0, 7); g.fill();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.fillStyle = ['#c02040', '#2050c0', '#e0c040', '#30a050', '#a040c0'][i % 5]; g.beginPath(); g.moveTo(x + (w - 36) / 2, 78); g.arc(x + (w - 36) / 2, 78, 11, a, a + 0.5); g.fill(); }
    glow(g, x + (w - 36) / 2, 78, 26, 'rgba(255,190,120,0.3)');
    for (const dx of [10, w - 60]) { R(g, '#2a1e28', x + dx, 100, 12, 30); g.fillStyle = '#2a1e28'; g.beginPath(); g.arc(x + dx + 6, 100, 6, Math.PI, 0); g.fill(); R(g, '#6a4a8a', x + dx + 2, 100, 8, 28); R(g, '#c8a040', x + dx + 5, 100, 2, 28); }
    const dx = x + (w - 36) / 2 - 12; R(g, '#3a2414', dx, 130, 24, BASE_Y - 136); g.fillStyle = '#3a2414'; g.beginPath(); g.arc(dx + 12, 130, 12, Math.PI, 0); g.fill(); R(g, '#5a3a20', dx + 11.5, 122, 1, BASE_Y - 128);
    for (let k = 0; k < 3; k++) R(g, Y.shade('#8a8a90', 1 - k * 0.08), dx - 6 - k * 3, BASE_Y - 8 + k * 3, 36 + k * 6, 3);
    R(g, '#2a2a30', x - 4, 135, 42, 19); R(g, '#e8e0d0', x - 3, 136, 40, 17); Y.signText(g, 'MASS SAT 5', x - 3, 139, 40, 5, { face: 'small', col: '#2a2a2a', pad: 1, padY: 0 }); Y.signText(g, 'SUN 9 & 11', x - 3, 146, 40, 5, { face: 'small', col: '#2a2a2a', pad: 1, padY: 0 }); R(g, '#2a2a30', x + 4, 154, 2, 16); R(g, '#2a2a30', x + 28, 154, 2, 16);
  }
  function vacantLot(g, rnd, x, w) { // a gap in the row: chain-link, weeds, the next house's painted side wall
    brickTex(g, rnd, x + w - 8, 40, 8, BASE_Y - 40, '#5a3a30');
    R(g, '#141c18', x, 140, w - 8, BASE_Y - 140);
    for (let i = 0; i < w * 1.2; i++) R(g, rnd() < 0.5 ? '#22341f' : '#2e4428', x + rnd() * (w - 8), 134 + rnd() * (BASE_Y - 136), 1, 2 + rnd() * 6);
    for (let k = 0; k < 3; k++) Y.BGU.foliage(g, rnd, x + 10 + rnd() * (w - 30), 126 + rnd() * 10, 8 + rnd() * 5, ['#101a12', '#18261a', '#22341f', '#34482c']); // sumac
    for (let xx = x; xx < x + w - 8; xx += 3) R(g, 'rgba(150,150,160,0.35)', xx, 136, 1, BASE_Y - 136); R(g, '#7a7a82', x, 135, w - 8, 1);
    for (let xx = x; xx < x + w; xx += 24) R(g, '#5a5a62', xx, 133, 2, BASE_Y - 133);
    R(g, '#e8e0c8', x + 6, 140, 56, 11); R(g, '#1e4a7a', x + 6, 140, 56, 1); Y.signText(g, 'LOT FOR SALE', x + 6, 141, 56, 10, { face: 'small', col: '#1e4a7a', pad: 2 });
    R(g, '#2a2a2e', x + 6, BASE_Y - 16, 10, 14); R(g, '#3a3a40', x + 5, BASE_Y - 17, 12, 2); // a trash can
  }
  function sideWall(g, rnd, x, top) { // the ghost of an old painted ad on a party wall over the lot
    R(g, 'rgba(232,224,190,0.5)', x + 2, top + 10, 58, 40); // faded, but still legible
    Y.signText(g, 'DRINK', x + 2, top + 13, 58, 7, { face: 'serif', col: '#7a2016', padY: 0 });
    Y.signText(g, 'RIVER CITY', x + 2, top + 26, 58, 7, { face: 'black', col: '#1e3260', padY: 0 });
    Y.signText(g, 'ROOT BEER', x + 2, top + 39, 58, 7, { face: 'black', col: '#7a2016', padY: 0 });
  }
  // On the hill (D40, SL10) the expressway deck is level and is drawn by `anim` (see deckY): it sits low
  // over the top of the street and rises on screen as the road drops away under it, never above y 48, so
  // it is always in view below the HUD. The piers stand at their own ground on concrete footings and run up
  // into it; they get longer the further down the hill they stand. Fence, rail and glints follow the road.
  const DECK_Y = 100, DECK_MIN = 48; // the deck's underside: world y on the hill, and its highest screen y
  const CONC = (g, x, y, w, h) => { R(g, '#3c3c44', x, y, w, h); R(g, '#5a5a62', x, y, w, 1); for (let xx = x; xx < x + w; xx++) if (xx % 12 === 0) R(g, '#32323a', xx, y + 1, 1, h - 1); }; // poured footings and pads, in the deck's shade
  function overpass(g, rnd, x0, x1, hill) {
    const gy = (x) => (hill ? hill.y(x) : 0), pd = (x) => (hill ? hillBase(hill, x - 6, x + 40) : 0);
    const lift = (a, b, fn, pl) => hillLift(g, hill, a, b, fn, BASE_Y, pl ? CONC : null);
    const runs = (a, b, fn) => { for (let x = a; x < b;) { const d = gy(x); let x2 = x + 1; while (x2 < b && gy(x2) === d) x2++; fn(x, x2, d); x = x2; } };
    if (!hill) {
      const deck = g.createLinearGradient(0, 0, 0, 46); deck.addColorStop(0, '#4a4a50'); deck.addColorStop(1, '#2a2a30');
      g.fillStyle = deck; g.fillRect(x0 - 40, 0, x1 - x0 + 80, 46);
      R(g, '#1e1e24', x0 - 40, 46, x1 - x0 + 80, 6);
      for (let x = x0 - 40; x < x1 + 40; x += 30) R(g, '#3a3a40', x, 0, 2, 46);
    }
    // gloom under the deck, down to the road wherever it is
    { const top = hill ? DECK_Y - 52 : 52, sh = g.createLinearGradient(0, 52, 0, BASE_Y + (hill ? hill.maxY : 0)); sh.addColorStop(0, 'rgba(10,10,16,0.92)'); sh.addColorStop(1, 'rgba(20,20,28,0.6)');
      g.fillStyle = sh; runs(x0 - 40, x1 + 40, (a, b, d) => g.fillRect(a, top, b - a, BASE_Y + d - top)); }
    for (let x = x0; x < x1; x += 200) {
      const d = pd(x);
      if (hill && 52 + d > DECK_Y - 4) stoneTex(g, Y.rng(4400 + x), x, DECK_Y - 4, 34, 52 + d - (DECK_Y - 4) + 2, '#6a6a70'); // the pier runs on up into the deck
      lift(x - 6, x + 40, () => { stoneTex(g, rnd, x, 52, 34, BASE_Y - 52, '#6a6a70'); if (!hill) R(g, '#7a7a80', x - 6, 52, 46, 8); graffiti(g, rnd, x - 2, 120, 38); }, true);
    }
    // chain-link fence along the back with the river glinting through: upright posts, the mesh and rail follow the road
    for (let x = x0 - 40; x < x1 + 40; x += 2) { if ((x >> 1) % 3 === 0) R(g, 'rgba(255,200,120,0.12)', x, 140 + ((x * 7) % 8) + gy(x), 2, 1); }
    for (let x = x0 - 40; x < x1 + 40; x += 4) { R(g, 'rgba(140,140,150,0.35)', x, 124 + gy(x), 1, BASE_Y - 124); }
    runs(x0 - 40, x1 + 40, (a, b, d) => { for (let y = 124; y < BASE_Y; y += 4) R(g, 'rgba(140,140,150,0.2)', a, y + d, b - a, 1); R(g, '#5a5a62', a, 122 + d, b - a, 2); });
    for (let x = x0 - 36; x < x1 + 40; x += 48) { const d = hill ? hillBase(hill, x, x + 2) : 0; R(g, '#44444c', x, 119 + d, 2, BASE_Y - 119 + (gy(x + 1) - d)); R(g, '#6a6a72', x - 1, 118 + d, 4, 2); }
    // rust streaks down the piers, pigeons roosting on the bent, tags and pieces sprayed on the concrete
    for (let x = x0; x < x1; x += 200) {
      if (hill) for (let k = 0; k < 4; k++) R(g, 'rgba(120,60,30,0.35)', x + 4 + k * 8, DECK_Y + 4, 2, 30 + k * 10);
      else { for (let k = 0; k < 4; k++) R(g, 'rgba(120,60,30,0.35)', x + 4 + k * 8, 60, 2, 30 + k * 10); for (let k = 0; k < 3; k++) { R(g, '#5a5a66', x + 6 + k * 10, 48, 5, 3); R(g, '#8a8a96', x + 9 + k * 10, 47, 2, 2); } }
    }
    const tags = [["YINZ", '#e83ae0', '#1a1a1a'], ["N'AT", '#3ae8e0', '#2a1a3a'], ['RIVR', '#ffb020', '#3a1a1a'], ['28', '#e8e83a', '#1a2a3a']];
    for (let i = 0, x = x0; x < x1; x += 200, i++) { if (i === 2) continue; const [t, c1, c2] = tags[i % 4]; lift(x - 6, x + 40, () => { /* the tag goes up on a dark buffed-over patch */ R(g, c2, x + 1, 127, 32, 18); Y.signText(g, t, x + 1, 128, 32, 16, { face: 'black', col: c1, outline: c2, max: 14 }); for (let k = 0; k < 3; k++) R(g, ['#f4f4f4', '#ffd040', '#40a0ff'][k], x + 4 + rnd() * 24, 100 + rnd() * 20, 3, 2); }); } // stickers
    { const px = x0 + 600; lift(px - 6, px + 40, () => { R(g, '#e8e8e8', px - 1, 90, 36, 26); R(g, '#c02020', px - 1, 90, 36, 2); for (const [t, ty, c] of [['NO', 94, '#c02020'], ['SKATE', 101, '#1a1a1a'], ['BOARDING', 108, '#1a1a1a']]) Y.signText(g, t, px - 1, ty, 36, 5, { face: 'small', col: c, pad: 1, padY: 0 }); R(g, '#40e0a0', px + 20, 118, 5, 4); R(g, '#ff60a0', px + 6, 120, 4, 3); }); }
    // the skate spot: a DIY quarter pipe with steel coping on a poured pad, a ledge, a flat rail
    const sx = x0 + 300;
    lift(sx, sx + 58, () => { poly(g, '#5a5a62', [sx, BASE_Y, sx + 50, BASE_Y, sx + 50, BASE_Y - 24]); poly(g, '#6a6a72', [sx + 10, BASE_Y, sx + 50, BASE_Y, sx + 50, BASE_Y - 20]); R(g, '#c8ccd2', sx + 47, BASE_Y - 26, 6, 2); R(g, '#4a4a52', sx + 50, BASE_Y - 24, 8, 24); }, true);
    lift(x0 + 120, x0 + 160, () => { R(g, '#7a7a80', x0 + 120, BASE_Y - 10, 40, 10); R(g, '#9a9aa0', x0 + 120, BASE_Y - 10, 40, 1); R(g, '#c8ccd2', x0 + 120, BASE_Y - 10, 40, 1); }, true); // ledge, waxed edge
    runs(sx + 80, sx + 130, (a, b, d) => R(g, '#c8ccd2', a, BASE_Y - 12 + d, b - a, 2)); // the rail runs down the hill on its two posts
    for (const rx of [sx + 84, sx + 124]) R(g, '#8a8e96', rx, BASE_Y - 10 + gy(rx), 2, 10);
    // Terry's tow truck parked in the shade, level on a poured pad
    const tx = x0 + 520, ty = 6;
    lift(tx - 94, tx + 60, () => {
    R(g, '#d0a020', tx, 118 + ty, 60, 36); R(g, '#a88010', tx, 146 + ty, 60, 4); R(g, '#88aacc', tx + 38, 122 + ty, 18, 12);
    R(g, '#d0a020', tx - 70, 130 + ty, 72, 22); R(g, '#3a3a40', tx - 60, 104 + ty, 6, 28);
    g.strokeStyle = '#3a3a40'; g.lineWidth = 3; g.beginPath(); g.moveTo(tx - 57, 106 + ty); g.lineTo(tx - 92, 96 + ty); g.stroke();
    g.strokeStyle = '#8a8e96'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx - 92, 96 + ty); g.lineTo(tx - 92, 140 + ty); g.stroke(); R(g, '#8a8e96', tx - 94, 140 + ty, 4, 3);
    R(g, '#1a1a1a', tx - 54, 148 + ty, 16, 16); R(g, '#1a1a1a', tx + 30, 148 + ty, 16, 16); R(g, '#6a6a70', tx - 50, 152 + ty, 8, 8); R(g, '#6a6a70', tx + 34, 152 + ty, 8, 8); R(g, '#ff8a20', tx + 20, 114 + ty, 8, 4);
    R(g, '#f4e8c0', tx - 66, 132 + ty, 64, 10); Y.signText(g, "TERRY'S TOWING", tx - 66, 132 + ty, 64, 10, { face: 'bold', col: '#1a1a1a' });
    R(g, 'rgba(0,0,0,0.35)', tx - 72, BASE_Y - 2, 136, 2);
    }, true);
    // sodium lamps bolted under the deck, orange pools below them (on the hill they hang from the deck in `anim`)
    if (!hill) for (let x = x0 + 100; x < x1; x += 200) { R(g, '#2a2a30', x, 52, 14, 4); R(g, '#ffb050', x + 2, 56, 10, 2); g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, 56, 0, BASE_Y); lg.addColorStop(0, 'rgba(255,150,60,0.22)'); lg.addColorStop(1, 'rgba(255,150,60,0.04)'); g.fillStyle = lg; g.beginPath(); g.moveTo(x + 2, 58); g.lineTo(x + 12, 58); g.lineTo(x + 50, BASE_Y); g.lineTo(x - 36, BASE_Y); g.fill(); g.restore(); }
    // a mural on one pier: the river and a sternwheeler (low on the pier, clear of the deck at its lowest)
    { const mx = x0 + 400, my = 12; lift(mx - 6, mx + 40, () => { R(g, '#2a4a7a', mx + 2, 70 + my, 30, 40); R(g, '#3a6aa0', mx + 2, 96 + my, 30, 14); R(g, '#e8e0d0', mx + 8, 88 + my, 16, 8); R(g, '#c02020', mx + 10, 84 + my, 3, 5); R(g, '#c02020', mx + 18, 84 + my, 3, 5); R(g, '#e8c040', mx + 2, 72 + my, 6, 6); }); }
    // a shopping cart and stacked jersey barriers
    { const cx = x0 + 180; lift(cx - 4, cx + 23, () => { g.strokeStyle = '#8a8e96'; g.lineWidth = 1; g.strokeRect(cx + 0.5, BASE_Y - 22.5, 22, 12); for (let k = 3; k < 22; k += 3) R(g, '#6a6e76', cx + k, BASE_Y - 22, 1, 12); R(g, '#8a8e96', cx - 4, BASE_Y - 26, 6, 2); R(g, '#1a1a1a', cx + 2, BASE_Y - 4, 4, 4); R(g, '#1a1a1a', cx + 17, BASE_Y - 4, 4, 4); }); }
    for (let k = 0; k < 3; k++) { const jx = x0 + 640 + k * 34; lift(jx, jx + 32, () => { poly(g, '#9a9aa0', [jx, BASE_Y, jx + 32, BASE_Y, jx + 26, BASE_Y - 18, jx + 6, BASE_Y - 18]); R(g, '#b8b8c0', jx + 6, BASE_Y - 18, 20, 2); R(g, 'rgba(0,0,0,0.25)', jx + 2, BASE_Y - 6, 28, 1); }, true); }
  }
  // the deck as `anim` draws it on the hill: a level slab, the bents capping each pier, pigeons, the lamps
  function buildDeck(x0, x1) {
    const w = x1 - x0 + 80, c = Y.mkCanvas(w, 62), g = c.getContext('2d'), ox = x0 - 40;
    const deck = g.createLinearGradient(0, 0, 0, 46); deck.addColorStop(0, '#4a4a50'); deck.addColorStop(1, '#2a2a30');
    g.fillStyle = deck; g.fillRect(0, 0, w, 46); R(g, '#1e1e24', 0, 46, w, 6); R(g, '#5a5a60', 0, 0, w, 1);
    for (let x = 0; x < w; x += 30) R(g, '#3a3a40', x, 0, 2, 46);
    R(g, '#26262c', 0, 0, 3, 52); R(g, '#26262c', w - 3, 0, 3, 52); // the slab's cut ends
    for (let x = x0; x < x1; x += 200) { R(g, '#7a7a80', x - 6 - ox, 52, 46, 8); R(g, '#8a8a90', x - 6 - ox, 52, 46, 1); for (let k = 0; k < 3; k++) { R(g, '#5a5a66', x + 6 + k * 10 - ox, 48, 5, 3); R(g, '#8a8a96', x + 9 + k * 10 - ox, 47, 2, 2); } }
    for (let x = x0 + 100; x < x1; x += 200) { R(g, '#2a2a30', x - ox, 52, 14, 4); R(g, '#ffb050', x + 2 - ox, 56, 10, 2); }
    return c;
  }
  function riverfront(g, rnd, x0, x1) { // the river park: a stone river wall, sycamores, the boat launch, a bait shack
    // grass bank sloping down to the stone river wall behind the railing
    R(g, '#22321f', x0, 128, x1 - x0, BASE_Y - 128);
    for (let i = 0; i < (x1 - x0) * 1.4; i++) R(g, rnd() < 0.5 ? '#1c2a1a' : '#34503a', x0 + rnd() * (x1 - x0), 128 + rnd() * (BASE_Y - 128), 1, 2);
    stoneTex(g, rnd, x0, 126, x1 - x0, 10, '#5a5a5e'); R(g, '#7a7a80', x0, 125, x1 - x0, 2);
    // sycamores, pale bark catching the lamplight
    for (const tx of [x0 + 60, x0 + 300, x0 + 640, x0 + 930]) {
      R(g, '#9a9688', tx, 50, 10, BASE_Y - 50); R(g, '#c8c4b4', tx + 6, 50, 3, BASE_Y - 50); for (let k = 0; k < 8; k++) R(g, rnd() < 0.5 ? '#d8d4c8' : '#6a6658', tx + rnd() * 6, 60 + rnd() * 90, 4, 4);
      g.strokeStyle = '#9a9688'; g.lineWidth = 3; g.beginPath(); g.moveTo(tx + 5, 80); g.quadraticCurveTo(tx + 25, 60, tx + 40, 40); g.moveTo(tx + 5, 70); g.quadraticCurveTo(tx - 15, 50, tx - 30, 36); g.stroke();
      for (let k = 0; k < 7; k++) Y.BGU.foliage(g, rnd, tx + 5 + (rnd() - 0.5) * 90, 26 + rnd() * 34, 12 + rnd() * 8, ['#0e1a14', '#16261c', '#223a28', '#4a5a3a']);
    }
    // the boat launch: a concrete ramp down to the water, a pickup with an empty trailer, a dock with a johnboat
    const lx = x0 + 360;
    poly(g, '#6a6a70', [lx, 128, lx + 120, 128, lx + 160, 146, lx + 40, 146]); for (let k = 0; k < 120; k += 6) R(g, '#5a5a60', lx + 4 + k + 20, 130 + (k % 12) / 2, 4, 1);
    R(g, '#4a3a2a', lx + 170, 132, 120, 4); for (let k = 0; k < 120; k += 30) R(g, '#3a2a1a', lx + 172 + k, 136, 3, 10); // the dock
    poly(g, '#7a8a6a', [lx + 190, 126, lx + 260, 126, lx + 252, 132, lx + 196, 132]); R(g, '#5a6a4a', lx + 196, 130, 56, 2); R(g, '#2a2a2a', lx + 250, 120, 4, 6);
    R(g, '#2a3a5a', lx - 90, 140, 56, 16); R(g, '#2a3a5a', lx - 76, 130, 30, 12); R(g, '#88aacc', lx - 72, 132, 12, 8); R(g, '#ffe0a0', lx - 36, 144, 3, 3); R(g, '#1a1a1a', lx - 84, 152, 10, 10); R(g, '#1a1a1a', lx - 50, 152, 10, 10); // pickup
    R(g, '#6a6a70', lx - 34, 148, 40, 2); R(g, '#1a1a1a', lx - 14, 148, 8, 8); // trailer
    // the bait shack
    const bx = x0 + 700; R(g, '#5a4a3a', bx, 104, 110, BASE_Y - 104); for (let y = 106; y < BASE_Y; y += 4) R(g, '#4a3a2a', bx, y, 110, 1);
    poly(g, '#3a3a40', [bx - 8, 106, bx + 118, 106, bx + 108, 92, bx + 2, 92]); R(g, '#ffd080', bx + 12, 120, 30, 20); R(g, '#3a2a1a', bx + 26, 120, 2, 20); R(g, '#2a1a10', bx + 66, 124, 22, BASE_Y - 124);
    R(g, '#e8e0c8', bx + 20, 96, 70, 12); Y.signText(g, 'BAIT & ICE', bx + 20, 96, 70, 12, { face: 'black', col: '#1e4a7a' });
    glow(g, bx + 27, 130, 30, 'rgba(255,210,130,0.3)'); R(g, '#e8e8f0', bx + 53, 150, 16, 18); Y.signText(g, 'ICE', bx + 53, 152, 16, 7, { face: 'small', col: '#2a6ac0' }); // the ice chest stands clear of the railing posts
    R(g, '#ff4040', bx + 90, 130, 19, 7); glow(g, bx + 99, 133, 12, 'rgba(255,60,60,0.5)'); Y.signText(g, 'OPEN', bx + 90, 130, 19, 7, { face: 'small', col: '#ffffff', pad: 1, padY: 1 });
    // the railing along the river walk, a life ring on a post
    R(g, '#2a2a30', x0, 140, x1 - x0, 2); R(g, '#2a2a30', x0, 150, x1 - x0, 1);
    for (let x = x0; x < x1; x += 30) R(g, '#2a2a30', x, 140, 2, BASE_Y - 140);
    R(g, '#3a3a40', x0 + 560, 120, 3, BASE_Y - 120); g.strokeStyle = '#e86010'; g.lineWidth = 3; g.beginPath(); g.arc(x0 + 561, 130, 6, 0, 7); g.stroke(); for (let a = 0; a < 4; a++) { g.strokeStyle = '#f4f4f0'; g.beginPath(); g.arc(x0 + 561, 130, 6, a * 1.57, a * 1.57 + 0.4); g.stroke(); }
    for (const bx2 of [x0 + 160, x0 + 880]) { R(g, '#6a4a2a', bx2, BASE_Y - 12, 40, 3); R(g, '#6a4a2a', bx2, BASE_Y - 20, 40, 3); R(g, '#2a2a2a', bx2 + 4, BASE_Y - 10, 2, 10); R(g, '#2a2a2a', bx2 + 34, BASE_Y - 10, 2, 10); }
    R(g, '#3a3a40', x0 + 400, 110, 2, BASE_Y - 110); R(g, '#1e4a7a', x0 + 370, 96, 62, 16); Y.signText(g, 'BOAT LAUNCH', x0 + 370, 96, 62, 16, { face: 'tall', col: '#ffffff' });
    R(g, '#3a3a40', x0 + 1000, 112, 2, BASE_Y - 112); R(g, '#e8e0c8', x0 + 960, 98, 82, 16); Y.signText(g, 'ALLEGHENY RIVER', x0 + 960, 98, 82, 16, { face: 'serif', col: '#2a2a2a' });
  }
  function pickleWorks(g, rnd, x0, x1, neon) {
    brickTex(g, rnd, x0, 34, x1 - x0, BASE_Y - 34, '#7a4030'); grime(g, x0, 34, x1 - x0, BASE_Y - 34, 0.35);
    R(g, '#5a2a1a', x0 - 4, 30, x1 - x0 + 8, 6);
    brickTex(g, rnd, x0 + 790, 18, x1 - x0 - 790, BASE_Y - 18, '#5e3226'); grime(g, x0 + 790, 18, x1 - x0 - 790, BASE_Y - 18, 0.3); R(g, '#3a1a12', x0 + 786, 14, x1 - x0 - 782, 5); for (let x = x0 + 790; x < x1; x += 8) R(g, '#4a2418', x, 19, 4, 3); // the taller brine house, its own brick and cornice
    // ghost sign painted on the brick
    R(g, 'rgba(232,224,190,0.45)', x0 + 40, 42, 420, 30);
    Y.signText(g, 'SHARPSBURG PICKLE & RELISH WORKS', x0 + 40, 42, 420, 16, { face: 'black', col: '#2a4a1a', max: 14 });
    Y.signText(g, 'Pure Food Since 1869', x0 + 40, 57, 420, 14, { face: 'italic', lower: true, col: '#7a2a1a', max: 11 });
    for (let x = x0 + 40; x < x1 - 40; x += 60) for (const y of [84]) { const lit = rnd() < 0.4; R(g, '#3a1e14', x - 2, y - 2, 34, 28); R(g, lit ? '#c8e890' : '#1a1e1a', x, y, 30, 24); for (let k = 0; k < 3; k++) R(g, '#3a1e14', x + k * 10, y, 1, 24); R(g, '#3a1e14', x, y + 12, 30, 1); }
    // the tall stack and the big neon pickle on the roof
    stoneTex(g, rnd, x0 + 600, -40, 26, 74, '#6a3424'); R(g, '#4a2014', x0 + 596, -40, 34, 6);
    const px = x0 + 300, py = 10;
    R(g, '#3a3a40', px - 2, py + 12, 2, 20); R(g, '#3a3a40', px + 80, py + 12, 2, 20);
    g.fillStyle = '#40c040'; g.beginPath(); g.ellipse(px + 40, py + 6, 44, 10, -0.05, 0, 7); g.fill();
    g.fillStyle = '#2a8a2a'; for (let k = -30; k <= 30; k += 10) { g.beginPath(); g.arc(px + 40 + k, py + 3 + (k % 20 ? 2 : 0), 2, 0, 7); g.fill(); }
    glow(g, px + 40, py + 6, 70, 'rgba(80,255,80,0.25)');
    neon.push({ x: px - 4, y: py - 4, w: 88, h: 20 });
    // the yard end, where Pickle Pete holds court: a second painted sign and the giant pickle
    R(g, 'rgba(232,224,190,0.45)', x0 + 790, 42, 400, 30);
    Y.signText(g, 'DILLS - SWEETS - RELISH', x0 + 790, 42, 400, 16, { face: 'serif', col: '#2a4a1a', max: 14 });
    Y.signText(g, 'KRAUT BY THE BARREL', x0 + 790, 57, 400, 14, { face: 'tall', col: '#7a2a1a' });
    stoneTex(g, rnd, x0 + 1240, -40, 26, 74, '#6a3424'); R(g, '#4a2014', x0 + 1236, -40, 34, 6);
    { const qx = x0 + 1040, qy = 96;
      R(g, '#3a3a40', qx - 30, qy + 10, 3, 24); R(g, '#3a3a40', qx + 28, qy + 10, 3, 24);
      g.fillStyle = '#3aa83a'; g.beginPath(); g.ellipse(qx, qy, 40, 13, -0.08, 0, 7); g.fill();
      g.fillStyle = '#2a7a2a'; for (let k = -30; k <= 30; k += 8) { g.beginPath(); g.arc(qx + k, qy - 3 + (k % 16 ? 3 : 0), 2, 0, 7); g.fill(); }
      g.fillStyle = '#8ae08a'; g.beginPath(); g.ellipse(qx - 8, qy - 6, 16, 2.5, -0.08, 0, 7); g.fill();
      R(g, '#141418', qx - 40, qy + 18, 80, 12); Y.signText(g, 'PICKLE PETE', qx - 40, qy + 18, 80, 12, { face: 'mono', col: '#60ff60' });
      glow(g, qx, qy, 70, 'rgba(80,255,80,0.22)'); neon.push({ x: qx - 40, y: qy + 18, w: 80, h: 12 }); }
    // a water tank on the roof, fire escapes zig-zagging down, pipes along the wall
    { const wx = x0 + 470; R(g, '#3a3a40', wx + 4, 6, 3, 28); R(g, '#3a3a40', wx + 36, 6, 3, 28); g.strokeStyle = '#3a3a40'; g.lineWidth = 1; g.beginPath(); g.moveTo(wx + 5, 8); g.lineTo(wx + 37, 30); g.moveTo(wx + 37, 8); g.lineTo(wx + 5, 30); g.stroke(); R(g, '#6a4a30', wx, -18, 44, 26); for (let k = 0; k < 44; k += 5) R(g, '#5a3a22', wx + k, -18, 1, 26); R(g, '#3a3a40', wx, -12, 44, 2); R(g, '#3a3a40', wx, 2, 44, 2); }
    for (const fx of [x0 + 110, x0 + 1300]) { for (let k = 0; k < 3; k++) { const fy = 80 + k * 24; R(g, '#1e1e24', fx, fy, 50, 2); for (let j = 0; j < 50; j += 4) R(g, '#1e1e24', fx + j, fy - 8, 1, 8); R(g, '#1e1e24', fx, fy - 8, 50, 1); g.strokeStyle = '#1e1e24'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx + (k % 2 ? 4 : 46), fy); g.lineTo(fx + (k % 2 ? 46 : 4), fy + 24); g.stroke(); } }
    R(g, '#5a5a62', x0, 112, x1 - x0, 3); R(g, '#7a7a82', x0, 112, x1 - x0, 1); for (let x = x0 + 20; x < x1; x += 120) R(g, '#4a4a52', x, 112, 4, 6);
    // the alley between the two buildings: a chain-link gate and the night sky
    { const ax = x0 + 740; R(g, '#0e1220', ax, -10, 50, BASE_Y + 10); for (let i = 0; i < 12; i++) R(g, '#ffffff', ax + rnd() * 50, rnd() * 60, 1, 1); brickTex(g, rnd, ax + 4, 120, 42, BASE_Y - 120, '#4a2a20');
      for (let x = ax; x < ax + 50; x += 3) R(g, 'rgba(160,160,170,0.5)', x, 96, 1, BASE_Y - 96); for (let y = 96; y < BASE_Y; y += 3) R(g, 'rgba(160,160,170,0.35)', ax, y, 50, 1); R(g, '#6a6a72', ax, 94, 50, 2);
      g.strokeStyle = '#8a8a92'; g.lineWidth = 1; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(ax + 3 + k * 5, 90, 2, 0, 7); g.stroke(); } // razor wire
      R(g, '#2a2a2a', ax + 10, BASE_Y - 26, 18, 24); R(g, '#3a5a3a', ax + 11, BASE_Y - 25, 16, 6); // dumpster
    }
    // loading docks + barrels
    for (let k = 0; k < 3; k++) { const dx = x0 + 160 + k * 230; R(g, '#5a5a62', dx, 120, 90, BASE_Y - 120); for (let y = 122; y < BASE_Y; y += 5) R(g, '#4a4a52', dx, y, 90, 1); R(g, '#3a3a40', dx - 6, 114, 102, 6); R(g, '#ffd890', dx + 40, 108, 10, 4); glow(g, dx + 45, 112, 30, 'rgba(255,220,150,0.4)'); }
    for (let k = 0; k < 12; k++) { const bx = x0 + 40 + (k % 6) * 22 + Math.floor(k / 6) * 520, by = BASE_Y - 18; g.fillStyle = '#7a4a22'; g.fillRect(bx, by, 18, 18); R(g, '#9a6230', bx + 3, by, 4, 18); R(g, '#3a3e44', bx, by + 4, 18, 2); R(g, '#3a3e44', bx, by + 12, 18, 2); }
    // a box truck backed up to the first dock
    { const tx = x0 + 160; R(g, '#e8e4dc', tx + 4, 112, 82, 48); R(g, '#c8c4bc', tx + 4, 152, 82, 8); R(g, '#3aa83a', tx + 10, 124, 70, 14); Y.signText(g, 'FRESH DILLS', tx + 10, 124, 70, 14, { face: 'italic', col: '#ffffff', lower: true }); R(g, '#1a1a1a', tx + 12, 156, 12, 10); R(g, '#1a1a1a', tx + 62, 156, 12, 10); R(g, '#c02020', tx + 6, 150, 4, 4); R(g, '#c02020', tx + 80, 150, 4, 4); }
  }

  // The near layer. On the hill (D40) Main Street and the abutment stand on the level top, everything under
  // the expressway stands at its own ground, the river park and the pickle works on the level bottom; the
  // sidewalk and road are painted flat on `gb` and laid along the hill at the end
  function buildNear(neon, hill) {
    const w = LEN + W, c = hillCanvas(w, hill), g = c.getContext('2d'), rnd = Y.rng(899), L = [];
    const bc = Y.mkCanvas(w, H + (hill ? SLOPE_EXT : 0)), gb = bc.getContext('2d');
    const lift = (x0, x1, fn) => hillLift(g, hill, x0, x1, fn, BASE_Y, null);
    // window and lamp glows stop at the building line: the sidewalk goes in behind later and must not take them
    const above = (fn) => { g.save(); g.beginPath(); g.rect(-50, -2000, w + 100, 2000 + BASE_Y); g.clip(); fn(); g.restore(); };
    let x = 0;
    lift(0, OVER0 - 40, () => above(() => {
    // ---- Main Street at two in the morning: the diner, the bar and the pizza window still going
    shop(g, rnd, x, 140, { top: 44, col: '#6a3a2a', cornice: 'bracket', sign: 'MAIN ST. BARBER', face: 'serif', signBg: '#1e3a6a', signFg: '#ffffff', awning: ['#c02020', '#f4f4f4', '#1e3a6a', '#f4f4f4'], interior: null, nightLight: true, glass: 'WALK INS WELCOME' }, L);
    R(g, '#e8e8f0', POLE_X - 1, 118, 7, 3); R(g, '#e8e8f0', POLE_X - 1, 151, 7, 3); R(g, '#1a1a1e', POLE_X + 2, 112, 1, 6); glow(g, POLE_X + 2, 136, 18, 'rgba(255,255,255,0.25)'); // the barber pole's caps
    x += 144;
    diner(g, rnd, x, neon, L); x += 206;
    shop(g, rnd, x, 140, { top: 36, col: '#5a3a30', cornice: 'parapet', sign: 'RIVER PIZZA', face: 'black', signBg: '#8a1e1e', signFg: '#ffe0a0', awning: ['#8a1e1e', '#f4e8c0'], interior: '#ffc870', display: DISPLAY.pizza, glass: 'SLICES TIL 3', doorLeft: true }, L); x += 144;
    diveBar(g, rnd, x, neon, L); x += 176;
    fireHall(g, rnd, x, L); x += 226;
    shop(g, rnd, x, 140, { top: 40, col: '#6a4a3a', cornice: 'flat', sign: 'SHARPS PHARMACY', face: 'tall', signBg: '#2a6a5a', signFg: '#ffffff', canopy: true, interior: null, grille: true }, L);
    R(g, '#141418', x + 112, 52, 20, 20); poly(g, '#30e070', [x + 119, 55, x + 125, 55, x + 125, 59, x + 129, 59, x + 129, 65, x + 125, 65, x + 125, 69, x + 119, 69, x + 119, 65, x + 115, 65, x + 115, 59, x + 119, 59]);
    glow(g, x + 122, 62, 22, 'rgba(60,255,120,0.4)'); neon.push({ x: x + 112, y: 52, w: 20, h: 20 }); L.push({ x: x + 122, w: 12, col: '#30e070', a: 0.5, top: true }); // the green cross, always on
    x += 144;
    // ---- the rest of the block: houses, the laundromat, the club, a vacant lot, the church, the corner market
    rowhouse(g, rnd, x, 80, { top: 52, col: '#5a3a30', gable: true }); x += 84;
    shop(g, rnd, x, 130, { top: 58, col: '#4a4a52', cornice: 'parapet', sign: 'SUDS CITY WASH', face: 'bold', signBg: '#1e5a8a', signFg: '#ffffff', canopy: true, interior: '#e0ecff', display: DISPLAY.laundry, glass: 'OPEN 24 HOURS' }, L); x += 134;
    rowhouse(g, rnd, x, 76, { top: 48, col: '#a8b0a0', frame: true, gable: true, doorRight: true, door: '#6a1a1a' }); x += 80;
    socialClub(g, rnd, x, 150, L); x += 154;
    brickTex(g, rnd, x, 52, 70, 90, '#4e3228'); grime(g, x, 52, 70, 90, 0.4); R(g, '#3a2218', x - 2, 50, 74, 3); sideWall(g, rnd, x, 54); // the back of the block, seen over the lot
    vacantLot(g, rnd, x, 70); x += 70;
    church(g, rnd, x, 140); x += 144;
    shop(g, rnd, x, 130, { top: 46, col: '#7a4a34', cornice: 'bracket', sign: 'MAIN ST. MARKET', face: 'sans', signBg: '#e8e0c8', signFg: '#8a1e1e', awning: ['#2a6a3a', '#f4f4f4'], interior: null, grille: true, nightLight: true, glass: 'ICE  MILK  LOTTERY', doorLeft: true }, L); x += 134;
    stoneTex(g, rnd, x, 40, OVER0 - 40 - x, BASE_Y - 40, '#5e5e64'); R(g, '#7a7a80', x, 40, OVER0 - 40 - x, 3); grime(g, x, 40, OVER0 - 40 - x, BASE_Y - 40, 0.5); // the expressway's abutment
    }));
    overpass(g, rnd, OVER0, OVER1, hill);
    lift(OVER1 + 30, w, () => above(() => {
    R(g, '#22321f', OVER1 + 30, 128, RIVER0 - OVER1 - 30, BASE_Y - 128); stoneTex(g, rnd, OVER1 + 30, 126, RIVER0 - OVER1 - 30, 10, '#5a5a5e'); R(g, '#7a7a80', OVER1 + 30, 125, RIVER0 - OVER1 - 30, 2); // the bank runs on under the deck
    riverfront(g, rnd, RIVER0, RIVER1);
    pickleWorks(g, rnd, WORKS_X, w, neon);
    }));
    for (const lx of LAMPS) { lift(lx - 3, lx + 4, () => lamp(g, lx)); L.push({ x: lx + 18, w: 30, col: '#ffb860', a: 0.9 }); }
    // ---- ground, painted flat and laid along the hill
    { const g = gb;
    R(g, '#4e4c54', 0, BASE_Y, w, CURB_Y - BASE_Y);
    for (let xx = 0; xx < w; xx += 28) R(g, '#42404a', xx, BASE_Y, 1, CURB_Y - BASE_Y);
    R(g, '#46444c', 0, BASE_Y + 13, w, 1);
    Y.BGU.sidewalkDetail(g, rnd, 0, w);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#1c1c24'); st.addColorStop(1, '#2a2a32');
    g.fillStyle = st; g.fillRect(0, CURB_Y, w, H - CURB_Y);
    R(g, '#8a8a94', 0, CURB_Y, w, 2);
    Y.BGU.streetDetail(g, rnd, 0, w);
    for (let xx = 0; xx < w; xx += 44) R(g, '#c8a020', xx, 230, 22, 2);
    // light spilling onto the sidewalk and the edge of the road from windows, neon and lamps
    for (const l of L) {
      const hw = Math.max(6, l.w / 2), a = l.a == null ? 1 : l.a;
      g.save(); g.globalAlpha = 0.22 * a; g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(l.x, BASE_Y + 6, 0, l.x, BASE_Y + 6, hw * 1.3); gr.addColorStop(0, l.col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(l.x - hw * 1.3, BASE_Y, hw * 2.6, CURB_Y - BASE_Y + 14);
      g.restore();
    }
    if (hill) below(g, w, H, SLOPE_EXT);
    // overpass shadow on the road
    g.fillStyle = 'rgba(0,0,8,0.45)'; g.fillRect(OVER0 - 40, BASE_Y, OVER1 - OVER0 + 80, bc.height - BASE_Y);
    // factory yard: concrete pad with drain and rail spur
    R(g, '#3a3a40', WORKS_X, CURB_Y + 2, w - WORKS_X, H - CURB_Y - 2);
    for (let xx = WORKS_X; xx < w; xx += 60) R(g, '#2e2e34', xx, CURB_Y + 2, 1, H - CURB_Y);
    for (let i = 0; i < 40; i++) { const xx = WORKS_X + rnd() * (w - WORKS_X), yy = CURB_Y + 8 + rnd() * 60; g.fillStyle = 'rgba(20,22,28,0.35)'; g.beginPath(); g.ellipse(xx, yy, 6 + rnd() * 14, 2 + rnd() * 2, 0, 0, 7); g.fill(); } // brine stains
    for (const y of [244, 252]) R(g, '#6a6a70', WORKS_X + 60, y, w - WORKS_X - 60, 2);
    for (let xx = WORKS_X + 60; xx < w; xx += 10) R(g, '#3a2a20', xx, 242, 5, 14);
    baseShadow(g, 0, w, BASE_Y, 0.4);
    }
    hillBand(c, bc, hill); // the ground goes in behind everything standing on it
    return c;
  }
  // below the frame on the hill: the road keeps going (no repeated lane paint)
  function below(g, w, top, ext) {
    const r2 = Y.rng(877), gr = g.createLinearGradient(0, top, 0, top + ext); gr.addColorStop(0, '#2a2a32'); gr.addColorStop(1, '#202028');
    g.fillStyle = gr; g.fillRect(0, top, w, ext);
    for (let i = 0; i < w * ext * 0.01; i++) R(g, r2() < 0.5 ? '#32323a' : '#222228', r2() * w, top + r2() * ext, 1 + Math.floor(r2() * 2), 1);
    for (let x = 0; x < w; x += 90 + Math.floor(r2() * 120)) R(g, '#18181e', x, top + Math.floor(r2() * ext), 30 + Math.floor(r2() * 40), 1); // patched cracks
  }
  function lamp(g, x) {
    R(g, '#2a2e34', x - 1, 70, 3, BASE_Y + 10 - 70); R(g, '#2a2e34', x - 3, BASE_Y + 6, 7, 5);
    g.strokeStyle = '#2a2e34'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 72); g.quadraticCurveTo(x, 60, x + 16, 62); g.stroke();
    R(g, '#3a3e44', x + 12, 60, 12, 4); R(g, '#ffb860', x + 14, 64, 8, 2);
    g.save(); g.globalCompositeOperation = 'lighter';
    const lg = g.createLinearGradient(0, 66, 0, BASE_Y); lg.addColorStop(0, 'rgba(255,170,90,0.16)'); lg.addColorStop(1, 'rgba(255,170,90,0.03)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(x + 14, 66); g.lineTo(x + 22, 66); g.lineTo(x + 50, BASE_Y); g.lineTo(x - 14, BASE_Y); g.fill(); g.restore();
    glow(g, x + 18, 68, 30, 'rgba(255,180,100,0.4)');
  }
  function skater(g, x, y, f, crouch) { // a small, dim figure: background, not a fighter
    const c = '#3a3a4a', h = crouch ? 2 : 0;
    R(g, '#3a3a44', x - 6, y - 2, 13, 2); R(g, '#8a8a92', x - 5, y, 2, 1); R(g, '#8a8a92', x + 3, y, 2, 1); // the board
    R(g, c, x - 2, y - 9 + h, 2, 7 - h); R(g, c, x + 1, y - 9 + h, 2, 7 - h);
    R(g, f > 0 ? '#8a3a3a' : '#7a6a3a', x - 3, y - 17 + h * 2, 7, 9); R(g, c, x + f * 4 - 1, y - 15 + h * 2, 3, 2);
    g.fillStyle = '#5a4438'; g.beginPath(); g.arc(x + 0.5, y - 20 + h * 2, 2.5, 0, 7); g.fill(); R(g, '#1a1a22', x - 2, y - 23 + h * 2, 6, 2);
  }

  // On the hill (D41) everything here sits at its own ground height less the camera's; the deck is drawn
  // here, level, at deckY; the neon flicker and the steam are here too (the hill renderer has neither)
  let HILL = null, NEON = [], DECK = null;
  const STEAM = [WORKS_X + 300, WORKS_X + 760];
  function anim(g, cx, t, G) {
    const cy = HILL && G ? Math.round(G.camY || 0) : 0, gy = (x) => (HILL ? HILL.y(x) : 0), hy = (x) => gy(x) - cy;
    for (const n of NEON) {
      const sx = n.x - cx; if (sx < -n.w || sx > W) continue;
      const k = Math.floor(t / 5 + n.seed) % 97;
      if (k === 3 || k === 5 || k === 40) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(sx, n.y + n.d - cy, n.w, n.h); }
    }
    if (HILL) for (const x of STEAM) {
      const sx = x - cx; if (sx < -40 || sx > W + 40) continue;
      const d = hy(x);
      for (let i = 0; i < 5; i++) { const ph = ((t * 0.6 + i * 20) % 100) / 100; g.globalAlpha = 0.18 * (1 - ph); g.fillStyle = '#e0e0f0'; g.beginPath(); g.arc(sx + Math.sin(t * 0.03 + i) * 6 * ph, 244 - ph * 50 + d, 5 + ph * 10, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    // the barber pole turning
    const ps = POLE_X - cx, pd = hy(POLE_X);
    if (ps > -10 && ps < W + 10) { R(g, '#f0f0f0', ps, 121 + pd, 5, 30); for (let y = 121 - 8 + ((t >> 2) % 8); y < 151; y += 8) for (let k = 0; k < 5; k++) { const yy = y + k; if (yy >= 121 && yy < 151) { R(g, '#d02020', ps + k, yy + pd, 1, 2); const y2 = yy + 4; if (y2 < 151) R(g, '#2040b0', ps + k, y2 + pd, 1, 1); } } }
    // the near overpass: on the hill its deck is drawn here, level, low over the top of the street and rising
    // on screen as the road drops, but never higher than DECK_MIN (D40: always in view, clear of the HUD)
    const sx0 = OVER0 - 40 - cx, sx1 = OVER1 + 40 - cx;
    if (sx1 >= 0 && sx0 <= W) {
      const db = HILL ? Math.max(DECK_Y - cy, DECK_MIN) : 52, dt = db - 52;
      if (HILL) {
        for (let x = OVER0 + 100; x < OVER1; x += 200) { // the sodium lamps' orange pools, from the deck down to the road
          const lx = x - cx, gr0 = BASE_Y + hy(x + 7); if (lx < -60 || lx > W + 60) continue;
          g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, db + 6, 0, gr0); lg.addColorStop(0, 'rgba(255,150,60,0.22)'); lg.addColorStop(1, 'rgba(255,150,60,0.04)'); g.fillStyle = lg;
          g.beginPath(); g.moveTo(lx + 2, db + 6); g.lineTo(lx + 12, db + 6); g.lineTo(lx + 50, BASE_Y + hy(x + 50)); g.lineTo(lx - 36, BASE_Y + hy(x - 36)); g.fill(); g.restore();
        }
        g.drawImage(DECK, sx0, dt);
      }
      for (let k = 0; k < 3; k++) {
        const x = sx0 + ((t * (4 + k) + k * 300) % (sx1 - sx0 + 60)) - 30;
        if (x < sx0 || x > sx1) continue;
        g.fillStyle = 'rgba(255,240,200,0.5)'; g.fillRect(Math.round(x), 30 + k * 4 + dt, 30, 2);
      }
      if ((t >> 5) % 4 === 0) { g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = Math.max(0, sx0); x < Math.min(W, sx1); x += 4) g.fillRect(x, db, 4, BASE_Y + hy(x + cx) - db); }
      // the skaters: one carving the quarter pipe (on its pad), one waiting his turn
      const rx = OVER0 + 300, p = Math.sin(t * 0.035), x = rx - 70 + 62 * (p + 1) / 2 * 1.9, up = x > rx ? (x - rx) * 24 / 50 : 0;
      const sd = HILL ? (x >= rx ? hillBase(HILL, rx, rx + 58) : HILL.y(Math.round(x))) - cy : 0;
      skater(g, Math.round(x - cx), Math.round(BASE_Y - 1 - up + sd), p > 0 ? 1 : -1, Math.abs(p) > 0.8);
      const wx = OVER0 + 250 - cx, wd = hy(OVER0 + 250); R(g, '#3a3a44', wx + 6, BASE_Y - 13 + wd, 2, 12); skater(g, wx, BASE_Y - 1 + wd, 1, false); R(g, '#2a2a36', wx - 6, BASE_Y - 3 + wd, 13, 2); // board leaning, then standing on it
    }
    // chasing bulbs round Pickle Pete's sign
    const qx = WORKS_X + 1040 - cx, qd = HILL ? hillBase(HILL, WORKS_X, WORKS_X + 1300) - cy : 0;
    if (qx > -60 && qx < W + 60) for (let i = 0; i < 28; i++) { const top = i < 14, bx = qx - 39 + (i % 14) * 6, by = top ? 112 : 131; R(g, (i + (t >> 3)) % 3 === 0 ? '#fff6c0' : '#5a5a3a', bx, by + qd, 2, 2); }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.sharpsburg = (o) => {
    const hill = (o && o.hill) || null, neon = [];
    HILL = hill; DECK = hill ? buildDeck(OVER0, OVER1) : null;
    const near = buildNear(neon, hill);
    neon.forEach((n, i) => Object.assign(n, { seed: i * 37, d: hill ? hillBase(hill, n.x, n.x + n.w) : 0 }));
    NEON = hill ? neon : [];
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far, anim: farAnim }, { c: buildMid(), par: PAR.mid, anim: midAnim }],
      near, hill, neon: hill ? [] : neon,
      steam: hill ? [] : STEAM,
      anim,
      grade: makeGrade({ top: 'rgba(30,20,80,0.2)', bottom: 'rgba(255,120,60,0.06)', vig: 'rgba(0,0,20,0.42)' }),
    });
  };
})(window.Y);
