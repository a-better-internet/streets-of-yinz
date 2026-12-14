'use strict';
// Stage 5 — Allegheny Cemetery by moonlight. Butler Street, the Gothic gatehouse,
// then the winding lanes: headstones, obelisks, angels, family mausoleums, old trees,
// the lake, and a fresh-dug plot where Gravedigger Gus is waiting. Fog creeps along.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, windows, brickTex, stoneTex, grime, winDetail, baseShadow, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.06, far: 0.2, mid: 0.45 };
  const GATE_X = 560, INSIDE = 780, LAKE0 = 2500, LAKE1 = 2960, PLOT_X = 4620;
  const STONE = ['#8a8a90', '#9a9890', '#7a7a84', '#a8a49a', '#6a6a74'];

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 190);
    gr.addColorStop(0, '#04050f'); gr.addColorStop(0.55, '#0c1630'); gr.addColorStop(0.9, '#1a2a44'); gr.addColorStop(1, '#2a3048');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(501);
    for (let i = 0; i < 140; i++) { g.globalAlpha = 0.2 + rnd() * 0.8; R(g, '#ffffff', rnd() * W, rnd() * 110, 1, 1); }
    g.globalAlpha = 1;
    // a big full moon
    glow(g, 330, 54, 110, 'rgba(200,220,255,0.35)');
    g.fillStyle = '#eef0e4'; g.beginPath(); g.arc(330, 54, 20, 0, 7); g.fill();
    g.fillStyle = '#d4d8cc'; for (const [dx, dy, r] of [[-6, -4, 4], [5, 3, 5], [-2, 9, 3], [8, -8, 2]]) { g.beginPath(); g.arc(330 + dx, 54 + dy, r, 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) { const x = rnd() * W, y = 30 + rnd() * 60; g.fillStyle = 'rgba(60,70,100,0.55)'; g.beginPath(); g.ellipse(x, y, 30 + rnd() * 50, 3 + rnd() * 2, 0, 0, 7); g.fill(); }
    return c;
  }
  function tree(g, rnd, x, base, h, col) { // bare, gnarled
    g.strokeStyle = col; g.lineCap = 'round';
    const branch = (x0, y0, a, len, wdt, d) => {
      const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
      g.lineWidth = wdt; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (d <= 0 || wdt < 0.8) return;
      const n = 2 + (rnd() < 0.4 ? 1 : 0);
      for (let i = 0; i < n; i++) branch(x1, y1, a + (rnd() - 0.5) * 1.3, len * (0.62 + rnd() * 0.15), wdt * 0.62, d - 1);
    };
    branch(x, base, (rnd() - 0.5) * 0.2, h * 0.38, Math.max(2, h / 18), 5);
  }
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(511);
    // city glow on the horizon
    const cg = g.createLinearGradient(0, 110, 0, 170); cg.addColorStop(0, 'rgba(255,150,80,0)'); cg.addColorStop(1, 'rgba(255,150,80,0.25)');
    g.fillStyle = cg; g.fillRect(0, 100, w, 80);
    const hy = (x) => 128 + Math.sin(x * 0.012) * 8 + Math.sin(x * 0.04) * 3;
    g.fillStyle = '#0e1424'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, hy(x));
    g.lineTo(w, 200); g.fill();
    for (let x = 0; x < w; x += 22 + rnd() * 30) tree(g, rnd, x, hy(x) + 2, 26 + rnd() * 20, '#0e1424');
    for (let i = 0; i < 60; i++) { const x = rnd() * w; R(g, '#ffd080', x, hy(x) + 6 + rnd() * 40, 1, 1); }
    R(g, '#0e1424', 520, 70, 8, 80); R(g, '#ff3030', 523, 68, 2, 2); // smokestack
    return c;
  }
  function obelisk(g, x, y, h, col) {
    R(g, Y.shade(col, 0.8), x - 6, y - 6, 12, 6);
    poly(g, col, [x - 4, y - 6, x + 4, y - 6, x + 3, y - h, x - 3, y - h]);
    poly(g, Y.shade(col, 1.15), [x - 3, y - h, x + 3, y - h, x, y - h - 6]);
    R(g, Y.shade(col, 0.75), x + 1, y - h, 2, h - 6);
  }
  function headstone(g, rnd, x, y, col, kind) {
    const k = kind != null ? kind : Math.floor(rnd() * 5), hgt = 12 + Math.floor(rnd() * 8);
    if (k === 0) { R(g, col, x - 5, y - hgt, 10, hgt); g.fillStyle = col; g.beginPath(); g.arc(x, y - hgt, 5, Math.PI, 0); g.fill(); R(g, Y.shade(col, 0.7), x + 3, y - hgt, 2, hgt); }
    else if (k === 1) { R(g, col, x - 1.5, y - hgt - 4, 3, hgt + 4); R(g, col, x - 5, y - hgt + 1, 10, 3); }
    else if (k === 2) { R(g, col, x - 7, y - 8, 14, 8); R(g, Y.shade(col, 1.2), x - 7, y - 8, 14, 1); }
    else if (k === 3) obelisk(g, x, y, hgt + 10, col);
    else { R(g, col, x - 6, y - hgt, 12, hgt); poly(g, col, [x - 7, y - hgt, x + 7, y - hgt, x, y - hgt - 5]); R(g, Y.shade(col, 0.7), x + 4, y - hgt, 2, hgt); }
    R(g, Y.shade(col, 0.5), x - 3, y - hgt + 4, 6, 1); R(g, Y.shade(col, 0.5), x - 2, y - hgt + 7, 4, 1);
    if (rnd() < 0.3) R(g, ['#a03060', '#e8e0f0', '#c02020', '#e8c040'][Math.floor(rnd() * 4)], x - 2, y - 3, 4, 3);
  }
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(521);
    const hy = (x) => 136 + Math.sin(x * 0.02) * 10 + Math.sin(x * 0.05) * 4;
    g.fillStyle = '#1a2236'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x));
    g.lineTo(w, 200); g.fill();
    for (let x = 0; x < w; x += 6 + rnd() * 8) headstone(g, rnd, x, hy(x) + 4 + rnd() * 30, '#2a3448');
    for (let x = 40; x < w; x += 140 + rnd() * 120) tree(g, rnd, x, hy(x) + 8, 60 + rnd() * 30, '#141a2a');
    // a little chapel on the rise
    R(g, '#2a3248', 260, 110, 36, 40); poly(g, '#222a3e', [256, 110, 300, 110, 278, 92]); R(g, '#2a3248', 274, 80, 8, 30); poly(g, '#222a3e', [272, 80, 284, 80, 278, 66]);
    R(g, '#ffd890', 276, 120, 4, 8);
    return c;
  }
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(533);
    const hy = (x) => 140 + Math.sin(x * 0.015) * 8;
    g.fillStyle = '#1e2a3a'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x));
    g.lineTo(w, 200); g.fill();
    for (let x = 0; x < w; x += 9 + rnd() * 10) headstone(g, rnd, x, hy(x) + 6 + rnd() * 26, '#3a4658');
    for (let x = 60; x < w; x += 90 + rnd() * 90) {
      if (rnd() < 0.5) tree(g, rnd, x, hy(x) + 10, 80 + rnd() * 40, '#18202e');
      else { g.fillStyle = '#16241e'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x, hy(x) - 10 - k * 9, 10 - k * 1.3, 7, 0, 0, 7); g.fill(); } } // evergreen
    }
    return c;
  }

  // ---------------------------------------------------------------- near layer
  function gatehouse(g, rnd, x) { // Gothic stone gatehouse with a tall tower and a pointed arch
    const col = '#7a7468';
    stoneTex(g, rnd, x - 150, 60, 300, BASE_Y - 60, col);
    grime(g, x - 150, 60, 300, BASE_Y - 60, 0.35);
    for (let i = x - 150; i < x + 150; i += 12) R(g, Y.shade(col, 0.8), i, 52, 8, 8); // crenellations
    stoneTex(g, rnd, x + 40, -10, 70, 80, Y.shade(col, 1.05));
    for (let i = x + 40; i < x + 110; i += 10) R(g, Y.shade(col, 0.85), i, -18, 6, 8);
    R(g, '#141820', x + 66, 10, 18, 30); g.fillStyle = '#141820'; g.beginPath(); g.moveTo(x + 66, 10); g.lineTo(x + 75, -2); g.lineTo(x + 84, 10); g.fill();
    g.fillStyle = '#f0e8c0'; g.beginPath(); g.arc(x + 75, 22, 6, 0, 7); g.fill(); R(g, '#2a2a2a', x + 74.5, 17, 1, 5); R(g, '#2a2a2a', x + 75, 21.5, 4, 1); // clock
    // the pointed archway (dark, cemetery visible through)
    g.fillStyle = '#0c1220'; g.beginPath(); g.moveTo(x - 36, BASE_Y); g.lineTo(x - 36, 120); g.quadraticCurveTo(x - 36, 92, x, 84); g.quadraticCurveTo(x + 36, 92, x + 36, 120); g.lineTo(x + 36, BASE_Y); g.fill();
    g.strokeStyle = Y.shade(col, 1.25); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 38, BASE_Y); g.lineTo(x - 38, 120); g.quadraticCurveTo(x - 38, 90, x, 81); g.quadraticCurveTo(x + 38, 90, x + 38, 120); g.lineTo(x + 38, BASE_Y); g.stroke();
    for (let k = -30; k <= 30; k += 6) R(g, '#1a1a1e', x + k, 112, 1, BASE_Y - 112); R(g, '#1a1a1e', x - 34, 112, 68, 2); // open iron gate rails
    for (let k = 0; k < 6; k++) { R(g, '#2a3448', x - 24 + k * 9, BASE_Y - 16 - (k % 2) * 3, 5, 16 + (k % 2) * 3); }
    // lancet windows with a candle glow
    for (const dx of [-110, -70, 70, 110]) { R(g, '#141820', x + dx - 6, 90, 12, 34); g.fillStyle = '#141820'; g.beginPath(); g.moveTo(x + dx - 6, 90); g.lineTo(x + dx, 80); g.lineTo(x + dx + 6, 90); g.fill(); R(g, '#ffc860', x + dx - 3, 96, 6, 22); }
    R(g, '#3a3832', x - 63, 63, 126, 14); R(g, '#d8d0b8', x - 61, 64, 122, 12); Y.text(g, 'ALLEGHENY CEMETERY', x, 67, '#2a2a2a', 1, 'center', null);
    // end pier with a stone urn, where the wall turns in
    stoneTex(g, rnd, x + 150, 96, 22, BASE_Y - 96, Y.shade(col, 0.95)); R(g, Y.shade(col, 1.2), x + 147, 92, 28, 5);
    poly(g, Y.shade(col, 1.1), [x + 154, 92, x + 168, 92, x + 172, 80, x + 150, 80]); R(g, Y.shade(col, 1.2), x + 152, 77, 18, 3);
    for (const dx of [-140, 140]) { R(g, '#2a2a2e', x + dx - 1, 70, 3, 22); R(g, '#ffd890', x + dx - 3, 64, 7, 7); glow(g, x + dx, 67, 26, 'rgba(255,210,140,0.5)'); }
  }
  function stoneWall(g, rnd, x0, x1) {
    stoneTex(g, rnd, x0, 120, x1 - x0, BASE_Y - 120, '#5a5a58');
    R(g, '#6e6e6a', x0, 116, x1 - x0, 5);
    for (let x = x0; x < x1; x += 7) R(g, '#1a1a1e', x, 96, 1, 22); R(g, '#1a1a1e', x0, 100, x1 - x0, 1);
    for (let x = x0; x < x1; x += 7) poly(g, '#1a1a1e', [x - 1, 96, x + 2, 96, x + 0.5, 92]);
  }
  function mausoleum(g, rnd, x, w, name) {
    const col = STONE[Math.floor(rnd() * STONE.length)], top = 80 + rnd() * 16;
    stoneTex(g, rnd, x, top, w, BASE_Y - top, col);
    poly(g, Y.shade(col, 0.85), [x - 6, top, x + w + 6, top, x + w / 2, top - 22]);
    R(g, Y.shade(col, 0.7), x - 6, top - 2, w + 12, 4);
    for (let k = 0; k < 4; k++) { const cx = x + 6 + k * (w - 16) / 3; R(g, Y.shade(col, 1.15), cx, top + 6, 6, BASE_Y - top - 14); R(g, Y.shade(col, 0.75), cx + 4, top + 6, 2, BASE_Y - top - 14); }
    R(g, '#141820', x + w / 2 - 10, top + 24, 20, BASE_Y - top - 32);
    for (let k = 0; k < 4; k++) R(g, '#3a4a3a', x + w / 2 - 9 + k * 5, top + 26, 1, BASE_Y - top - 36); // green-bronze door bars
    R(g, '#d8d0b8', x + w / 2 - Y.textWidth(name, 1) / 2 - 3, top + 10, Y.textWidth(name, 1) + 6, 9);
    Y.text(g, name, x + w / 2, top + 11, '#2a2a2a', 1, 'center', null);
    for (let k = 0; k < 3; k++) R(g, Y.shade(col, 0.9 - k * 0.06), x - 4 - k * 3, BASE_Y - 8 + k * 3, w + 8 + k * 6, 3);
    grime(g, x, top, w, BASE_Y - top, 0.3);
    // ivy
    for (let i = 0; i < 40; i++) R(g, rnd() < 0.5 ? '#2a4a2a' : '#1e3a22', x + (rnd() < 0.5 ? rnd() * 10 : w - rnd() * 10), top + rnd() * (BASE_Y - top), 2, 2);
  }
  function angel(g, x, col) { // statue on a plinth
    R(g, Y.shade(col, 0.8), x - 10, BASE_Y - 30, 20, 30); R(g, Y.shade(col, 1.1), x - 12, BASE_Y - 32, 24, 3);
    poly(g, col, [x - 5, BASE_Y - 32, x + 5, BASE_Y - 32, x + 3, BASE_Y - 62, x - 3, BASE_Y - 62]);
    g.fillStyle = col; g.beginPath(); g.arc(x, BASE_Y - 66, 4, 0, 7); g.fill();
    poly(g, Y.shade(col, 1.15), [x - 3, BASE_Y - 58, x - 18, BASE_Y - 74, x - 14, BASE_Y - 50]);
    poly(g, Y.shade(col, 0.9), [x + 3, BASE_Y - 58, x + 18, BASE_Y - 74, x + 14, BASE_Y - 50]);
    R(g, col, x - 1, BASE_Y - 60, 2, 10); R(g, col, x - 4, BASE_Y - 56, 3, 2);
  }
  function lampPost(g, x) {
    R(g, '#1a1a1e', x - 1, 84, 3, BASE_Y + 10 - 84); R(g, '#1a1a1e', x - 3, BASE_Y + 6, 7, 5);
    poly(g, '#1a1a1e', [x - 5, 84, x + 6, 84, x + 4, 72, x - 3, 72]); R(g, '#ffe0a0', x - 2, 76, 5, 7);
    glow(g, x, 80, 44, 'rgba(255,210,140,0.4)');
  }
  function bigTree(g, rnd, x) {
    g.fillStyle = '#1a1612'; poly(g, '#1a1612', [x - 9, BASE_Y + 4, x + 9, BASE_Y + 4, x + 6, 60, x - 6, 60]);
    R(g, '#2a2218', x - 6, 70, 2, BASE_Y - 70); R(g, '#100c0a', x + 5, 70, 2, BASE_Y - 70);
    poly(g, '#1a1612', [x - 14, BASE_Y + 4, x - 8, BASE_Y - 10, x - 4, BASE_Y + 4]); poly(g, '#1a1612', [x + 14, BASE_Y + 4, x + 8, BASE_Y - 10, x + 4, BASE_Y + 4]);
    tree(g, rnd, x, 70, 150, '#1a1612');
  }

  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(599);
    // ---- Butler Street outside: rowhouses, then the cemetery wall and the gatehouse
    for (let x = 0, k = 0; x < GATE_X - 260; x += 80, k++) {
      const col = ['#6a3a2e', '#5a3a36', '#7a4a3a'][k % 3], top = 40 + (k % 2) * 14;
      brickTex(g, rnd, x, top, 80, BASE_Y - top, col); R(g, Y.shade(col, 0.5), x - 2, top - 2, 84, 5);
      for (let yy = top + 12; yy + 16 < BASE_Y - 30; yy += 26) for (let xx = x + 8; xx + 11 < x + 76; xx += 20) { const lit = rnd() < 0.5; R(g, lit ? '#ffd889' : '#1e2238', xx, yy, 11, 16); winDetail(g, rnd, xx, yy, 11, 16, lit ? '#ffd889' : null); }
      R(g, '#3a1e14', x + 34, BASE_Y - 34, 14, 34); R(g, '#ffd889', x + 36, BASE_Y - 32, 10, 5);
      if (k === 1) { R(g, '#1a1a2a', x + 8, 110, 64, 14); Y.signText(g, 'MONUMENTS', x + 8, 110, 64, 14, { face: 'serif', col: '#d8d0b8' }); }
    }
    stoneWall(g, rnd, GATE_X - 260, GATE_X - 150);
    gatehouse(g, rnd, GATE_X);
    // ---- inside: the lanes
    const stoneRow = (x0, x1, y) => { for (let x = x0; x < x1; x += 14 + rnd() * 16) headstone(g, rnd, x, y + rnd() * 3, STONE[Math.floor(rnd() * STONE.length)]); };
    // background lawn behind the walk band, with rows of stones
    const lawn = g.createLinearGradient(0, 120, 0, BASE_Y); lawn.addColorStop(0, '#1a2a2a'); lawn.addColorStop(1, '#22362e');
    g.fillStyle = lawn; g.fillRect(INSIDE - 40, 128, w - INSIDE + 40, BASE_Y - 128);
    stoneRow(INSIDE, w, 140); stoneRow(INSIDE + 6, w, 156);
    const plan = [
      ['tree', 900], ['maus', 980, 90, 'MORELLI'], ['angel', 1140], ['lamp', 1200], ['maus', 1260, 110, 'KOWALCZYK'], ['tree', 1420],
      ['obl', 1500], ['maus', 1560, 80, 'SCHMIDT'], ['lamp', 1700], ['angel', 1760], ['tree', 1840], ['maus', 1920, 120, "O'MALLEY"],
      ['obl', 2080], ['lamp', 2160], ['tree', 2240], ['maus', 2300, 90, 'NOVAK'],
      ['tree', 3040], ['maus', 3100, 100, 'RUSSO'], ['lamp', 3260], ['angel', 3320], ['obl', 3380], ['maus', 3440, 130, 'HAGAN'], ['tree', 3620],
      ['maus', 3700, 90, 'DIMARCO'], ['lamp', 3850], ['obl', 3910], ['tree', 3990], ['angel', 4060], ['maus', 4120, 110, 'BRANDT'], ['lamp', 4290], ['tree', 4380],
    ];
    for (const [k, x, ww, nm] of plan) {
      if (k === 'maus') mausoleum(g, rnd, x, ww, nm);
      else if (k === 'angel') angel(g, x, STONE[Math.floor(rnd() * STONE.length)]);
      else if (k === 'obl') obelisk(g, x, BASE_Y, 60 + rnd() * 20, '#9a9890');
      else if (k === 'tree') bigTree(g, rnd, x);
      else lampPost(g, x);
    }
    // family plots fenced in iron, a wreath or a flag at a few stones, votive candles
    for (const fx of [1340, 2000, 3150, 3780, 4200]) {
      for (let k = 0; k < 3; k++) headstone(g, rnd, fx + 8 + k * 18, BASE_Y - 1, STONE[Math.floor(rnd() * STONE.length)]);
      R(g, '#141418', fx, BASE_Y - 12, 64, 1); R(g, '#141418', fx, BASE_Y - 5, 64, 1);
      for (let x = fx; x <= fx + 64; x += 4) { R(g, '#141418', x, BASE_Y - 14, 1, 14); if (x % 8 === 0) poly(g, '#141418', [x - 1, BASE_Y - 14, x + 2, BASE_Y - 14, x + 0.5, BASE_Y - 17]); }
      R(g, '#1a1a1e', fx - 1, BASE_Y - 18, 3, 18); R(g, '#1a1a1e', fx + 63, BASE_Y - 18, 3, 18);
    }
    for (let k = 0; k < 14; k++) { const x = INSIDE + 100 + k * 300 + rnd() * 100; if (x > LAKE0 - 40 && x < LAKE1 + 40) continue; if (k % 3 === 0) { g.strokeStyle = '#2a4a2a'; g.lineWidth = 2; g.beginPath(); g.arc(x, 150, 4, 0, 7); g.stroke(); R(g, '#c02020', x - 1, 153, 3, 3); } else if (k % 3 === 1) { R(g, '#5a5a5a', x, 146, 1, 10); R(g, '#c02020', x + 1, 146, 5, 3); R(g, '#2a3a8a', x + 1, 146, 2, 2); } }
    // the lake, with a stone footbridge and the moon in the water
    const lg = g.createLinearGradient(0, 128, 0, BASE_Y); lg.addColorStop(0, '#1a2a44'); lg.addColorStop(1, '#0e1a30');
    g.fillStyle = lg; g.fillRect(LAKE0, 132, LAKE1 - LAKE0, BASE_Y - 132);
    for (let i = 0; i < 40; i++) R(g, 'rgba(180,200,240,0.25)', LAKE0 + rnd() * (LAKE1 - LAKE0), 136 + rnd() * 30, 4 + rnd() * 10, 1);
    g.fillStyle = 'rgba(230,236,220,0.5)'; g.beginPath(); g.ellipse(LAKE0 + 220, 150, 8, 3, 0, 0, 7); g.fill();
    for (let y = 152; y < 168; y += 3) R(g, 'rgba(230,236,220,0.2)', LAKE0 + 214 + Math.sin(y) * 3, y, 12, 1);
    for (let x = LAKE0; x < LAKE1; x += 7 + rnd() * 10) { R(g, '#2a3a22', x, 122 + rnd() * 6, 1, 12); R(g, '#5a4a2a', x - 1, 120 + rnd() * 4, 3, 4); } // cattails
    g.strokeStyle = '#6a6a68'; g.lineWidth = 6; g.beginPath(); g.moveTo(LAKE0 + 80, 160); g.quadraticCurveTo(LAKE0 + 160, 120, LAKE0 + 240, 160); g.stroke();
    g.strokeStyle = '#4a4a48'; g.lineWidth = 2; g.beginPath(); g.moveTo(LAKE0 + 80, 154); g.quadraticCurveTo(LAKE0 + 160, 114, LAKE0 + 240, 154); g.stroke();
    R(g, '#4a4a48', LAKE0, BASE_Y - 8, LAKE1 - LAKE0, 8); R(g, '#6a6a68', LAKE0, BASE_Y - 9, LAKE1 - LAKE0, 2); // low lake wall
    // the fresh plot at the end: dirt piles, a canopy, tools, a little backhoe
    mausoleum(g, rnd, PLOT_X + 260, 160, 'REST IN PEACE');
    g.fillStyle = '#3a2614'; g.beginPath(); g.ellipse(PLOT_X + 40, BASE_Y, 46, 18, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#5a3a1e'; g.beginPath(); g.ellipse(PLOT_X + 34, BASE_Y - 2, 36, 13, 0, Math.PI, 0); g.fill();
    R(g, '#0a0806', PLOT_X + 100, BASE_Y - 4, 60, 4);
    R(g, '#2a4a3a', PLOT_X + 90, 112, 84, 6); for (let k = 0; k < 4; k++) R(g, '#8a8a90', PLOT_X + 92 + k * 26, 118, 2, BASE_Y - 118);
    R(g, '#7a5430', PLOT_X + 186, 120, 2, 50); poly(g, '#5a6068', [PLOT_X + 182, 168, PLOT_X + 192, 168, PLOT_X + 187, 178]);
    R(g, '#c8a020', PLOT_X + 200, 132, 46, 26); R(g, '#a88010', PLOT_X + 200, 148, 46, 3); R(g, '#1a1a1a', PLOT_X + 206, 154, 12, 12); R(g, '#1a1a1a', PLOT_X + 228, 154, 12, 12);
    R(g, '#c8a020', PLOT_X + 170, 120, 34, 4); R(g, '#c8a020', PLOT_X + 168, 120, 4, 20); R(g, '#3a3a3a', PLOT_X + 160, 136, 14, 8);
    R(g, '#88a0c8', PLOT_X + 214, 134, 16, 10);
    glow(g, PLOT_X + 130, 150, 80, 'rgba(255,190,110,0.18)');
    R(g, '#2a2a2e', PLOT_X + 130, 140, 2, 30); R(g, '#ffd890', PLOT_X + 127, 134, 8, 7); glow(g, PLOT_X + 131, 138, 30, 'rgba(255,210,140,0.6)');

    // the lane: old asphalt worn to cobbles, grass at the back and front
    const gr2 = g.createLinearGradient(0, BASE_Y, 0, 196); gr2.addColorStop(0, '#1e3226'); gr2.addColorStop(1, '#2a4232');
    g.fillStyle = gr2; g.fillRect(INSIDE - 60, BASE_Y, w - INSIDE, 196 - BASE_Y);
    for (let i = 0; i < 2600; i++) R(g, rnd() < 0.5 ? '#1a2c20' : '#34503c', INSIDE + rnd() * (w - INSIDE), BASE_Y + rnd() * 26, 1, 2);
    const lane = g.createLinearGradient(0, 196, 0, 258); lane.addColorStop(0, '#3a3a42'); lane.addColorStop(1, '#46464e');
    g.fillStyle = lane; g.fillRect(INSIDE - 60, 196, w - INSIDE, 62);
    for (let i = 0; i < 2000; i++) R(g, rnd() < 0.5 ? '#2e2e36' : '#56565e', INSIDE + rnd() * (w - INSIDE), 196 + rnd() * 62, 1, 1);
    for (let k = 0; k < 24; k++) { const px = INSIDE + rnd() * (w - INSIDE), py = 204 + rnd() * 44, pw = 30 + rnd() * 60; for (let y = 0; y < 10; y += 4) for (let x = (y % 8) ? 3 : 0; x < pw; x += 6) R(g, rnd() < 0.5 ? '#4a4844' : '#5a5854', px + x, py + y, 5, 3); }
    // wet from the fog: the moon laid across the lane in a pale smear, darker wheel ruts, moss in the cracks
    for (const ry of [214, 240]) for (let x = INSIDE; x < w; x += 3) R(g, 'rgba(20,20,26,0.35)', x, ry + Math.sin(x * 0.01) * 2, 3, 5);
    g.strokeStyle = 'rgba(40,70,40,0.6)'; g.lineWidth = 1;
    for (let k = 0; k < (w - INSIDE) / 50; k++) { let x = INSIDE + rnd() * (w - INSIDE), y = 198 + rnd() * 56; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 4 + rnd() * 10; y += (rnd() - 0.5) * 8; g.lineTo(x, Math.max(198, Math.min(256, y))); } g.stroke(); }
    for (let x = INSIDE; x < w; x += 2) { const v = Math.sin(x * 0.004) * 0.5 + 0.5; if (rnd() < 0.5) R(g, `rgba(200,215,240,${0.05 + v * 0.08})`, x, 222 + Math.sin(x * 0.02) * 3, 2, 1 + rnd() * 2); }
    // granite curbing both sides of the lane, leaves drifted against it
    for (const cy of [194, 256]) { R(g, '#6a6a70', INSIDE, cy, w - INSIDE, 3); R(g, '#8a8a90', INSIDE, cy, w - INSIDE, 1); for (let x = INSIDE; x < w; x += 22 + Math.floor(rnd() * 10)) R(g, '#4a4a50', x, cy, 1, 3); }
    for (let i = 0; i < (w - INSIDE) / 2; i++) { const top = rnd() < 0.5; R(g, ['#7a4a1a', '#9a5a1a', '#5a3a1a', '#8a6a2a'][Math.floor(rnd() * 4)], INSIDE + rnd() * (w - INSIDE), top ? 197 + rnd() * 4 : 251 + rnd() * 4, 2, 1); }
    // lane name posts at the junctions
    for (const [px, nm] of [[INSIDE + 180, 'LAKE AVE'], [1680, 'SECTION 9'], [2560, 'SPRING PATH'], [3560, 'SECTION 14'], [4420, 'HILL RD']]) { R(g, '#3a3a40', px, 176, 26, 18); R(g, '#8a8a90', px, 176, 26, 2); R(g, '#9a9aa0', px + 1, 178, 24, 14); Y.signText(g, nm, px + 1, 179, 24, 12, { face: 'small', col: '#2a2a30' }); }
    g.fillStyle = '#22382a'; g.fillRect(INSIDE - 60, 258, w - INSIDE, H - 258);
    for (let i = 0; i < 900; i++) R(g, rnd() < 0.5 ? '#1a2c20' : '#3a583e', INSIDE + rnd() * (w - INSIDE), 258 + rnd() * 12, 1, 2);
    for (let x = INSIDE + 40; x < w; x += 70 + rnd() * 90) { R(g, '#3a3a40', x, 262, 14, 5); R(g, '#7a7a80', x, 261, 14, 4); R(g, '#5a5a60', x + 3, 262, 8, 1); } // flush markers in the front grass
    // fallen leaves
    for (let i = 0; i < 500; i++) R(g, ['#7a4a1a', '#9a5a1a', '#5a3a1a', '#8a6a2a'][Math.floor(rnd() * 4)], INSIDE + rnd() * (w - INSIDE), BASE_Y + rnd() * (H - BASE_Y), 2, 1);
    // Butler St sidewalk + street outside, feathered into the cemetery lane past the gate
    { const oc = Y.mkCanvas(INSIDE + 60, H), o = oc.getContext('2d');
    R(o, '#5a5a62', 0, BASE_Y, (INSIDE + 60), CURB_Y - BASE_Y);
    for (let x = 0; x < (INSIDE + 60); x += 28) R(o, '#4a4a52', x, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(o, rnd, 0, (INSIDE + 60));
    const st = o.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#20222a'); st.addColorStop(1, '#2a2c36');
    o.fillStyle = st; o.fillRect(0, CURB_Y, (INSIDE + 60), H - CURB_Y);
    R(o, '#8a8a94', 0, CURB_Y, (INSIDE + 60), 2);
    Y.BGU.streetDetail(o, rnd, 0, (INSIDE + 60));
      o.globalCompositeOperation = 'destination-out'; const fm = o.createLinearGradient(INSIDE - 60, 0, INSIDE + 60, 0); fm.addColorStop(0, 'rgba(0,0,0,0)'); fm.addColorStop(1, 'rgba(0,0,0,1)');
      o.fillStyle = fm; o.fillRect(INSIDE - 60, 0, 120, H); o.globalCompositeOperation = 'source-over';
      g.drawImage(oc, 0, 0); }
    // the gateway threshold
    R(g, '#6a6a64', GATE_X - 40, BASE_Y, 80, CURB_Y - BASE_Y); for (let x = GATE_X - 40; x < GATE_X + 40; x += 10) R(g, '#5a5a54', x, BASE_Y, 1, CURB_Y - BASE_Y);
    baseShadow(g, 0, w, BASE_Y, 0.45);
    return c;
  }

  // bats across the moon, lantern flicker
  const VOTIVES = [1150, 1610, 2190, 3330, 3960, 4520];
  function anim(g, cx, t) {
    for (let i = 0; i < VOTIVES.length; i++) { const x = VOTIVES[i] - cx; if (x < -20 || x > W + 20) continue; const f = 0.6 + 0.4 * Math.sin(t * 0.3 + i * 2) * Math.sin(t * 0.13 + i); R(g, '#8a1a1a', x - 2, BASE_Y - 6, 5, 6); R(g, '#ffd060', x, BASE_Y - 9 + (f > 0.8 ? -1 : 0), 1, 2); glow(g, x, BASE_Y - 6, 10 + f * 4, `rgba(255,180,90,${0.3 + f * 0.25})`); }
    for (let i = 0; i < 3; i++) {
      const ph = ((t * (0.6 + i * 0.15) + i * 300) % 900), x = ph - 60, y = 40 + Math.sin(ph * 0.05 + i) * 12 + i * 10;
      if (x < -10 || x > W + 10) continue;
      const fl = (t >> 2) % 2;
      g.fillStyle = '#05060c'; g.fillRect(x, y, 3, 2); g.fillRect(x - 4, y - (fl ? 2 : -1), 4, 1); g.fillRect(x + 3, y - (fl ? 2 : -1), 4, 1);
    }
  }
  // ground fog drifting in front of everything
  let FOG = null;
  function fogStrip() {
    if (FOG) return FOG;
    FOG = Y.mkCanvas(W * 2, 70); const g = FOG.getContext('2d'), rnd = Y.rng(577);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W * 2, y = 20 + rnd() * 40, rw = 30 + rnd() * 60, rh = 6 + rnd() * 8;
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rw); gr.addColorStop(0, 'rgba(190,205,230,0.16)'); gr.addColorStop(1, 'rgba(190,205,230,0)');
      g.save(); g.translate(x, y); g.scale(1, rh / rw); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rw, 0, 7); g.fill(); g.restore();
    }
    return FOG;
  }
  function fore(g, cx, t) {
    const f = fogStrip(), off = Math.round((cx * 1.1 + t * 0.25) % (W * 2));
    g.drawImage(f, -off, 196); g.drawImage(f, W * 2 - off, 196);
    const off2 = Math.round((cx * 0.6 + t * 0.12) % (W * 2));
    g.globalAlpha = 0.7; g.drawImage(f, -off2, 140); g.drawImage(f, W * 2 - off2, 140); g.globalAlpha = 1;
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.cemetery = () => new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
    near: buildNear([]),
    anim, fore,
    grade: makeGrade({ top: 'rgba(20,30,80,0.2)', vig: 'rgba(0,4,20,0.5)' }),
  });
})(window.Y);
