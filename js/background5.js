'use strict';
// Stage 5 — Allegheny Cemetery by moonlight. Butler Street, the Gothic gatehouse,
// then the winding lanes: headstones, obelisks, angels, family mausoleums, old trees,
// the lake, and a fresh-dug plot where Gravedigger Gus is waiting. Fog creeps along.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, brickTex, stoneTex, grime, winDetail, baseShadow, makeGrade, BASE_Y, CURB_Y, hillCanvas, hillLift, hillBand, stonePlinth, SLOPE_EXT } = Y.BGU;
  const PAR = { ridge: 0.06, far: 0.2, mid: 0.45 };
  const GATE_X = 560, INSIDE = 780, LAKE0 = 2500, LAKE1 = 2960, PLOT_X = 4620;
  // moonlit granite and marble, kept a step darker than the fighters
  const STONE = ['#74768a', '#827f7c', '#686a7a', '#8a8784', '#5c5e6e', '#7c7a72'];
  const LEAF = ['#6a421a', '#86501a', '#50361a', '#7a5e2a'];

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 190);
    gr.addColorStop(0, '#04050f'); gr.addColorStop(0.55, '#0c1630'); gr.addColorStop(0.9, '#1a2a44'); gr.addColorStop(1, '#2a3048');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(501);
    for (let i = 0; i < 140; i++) { const x = rnd() * W, y = rnd() * 110, d = Math.hypot(x - 330, y - 54); g.globalAlpha = (0.2 + rnd() * 0.8) * Math.min(1, d / 90); R(g, '#ffffff', x, y, 1, 1); }
    g.globalAlpha = 1;
    // a big full moon with a faint halo ring
    glow(g, 330, 54, 110, 'rgba(200,220,255,0.35)');
    g.strokeStyle = 'rgba(200,215,255,0.04)'; g.lineWidth = 2; g.beginPath(); g.arc(330, 54, 52, 0, 7); g.stroke();
    g.fillStyle = '#eef0e4'; g.beginPath(); g.arc(330, 54, 20, 0, 7); g.fill();
    g.fillStyle = '#d4d8cc'; for (const [dx, dy, r] of [[-6, -4, 4], [5, 3, 5], [-2, 9, 3], [8, -8, 2], [-11, 5, 2]]) { g.beginPath(); g.arc(330 + dx, 54 + dy, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,250,0.5)'; g.beginPath(); g.arc(326, 50, 12, 0, 7); g.fill();
    // thin cloud wisps, silvered where they pass the moon
    for (let i = 0; i < 7; i++) {
      const x = rnd() * W, y = 30 + rnd() * 60, rw = 30 + rnd() * 50, rh = 2.5 + rnd() * 2, near = Math.abs(x - 330) < 90 && Math.abs(y - 54) < 30;
      g.fillStyle = 'rgba(60,70,100,0.55)'; g.beginPath(); g.ellipse(x, y, rw, rh, 0, 0, 7); g.fill();
      g.fillStyle = near ? 'rgba(210,220,240,0.35)' : 'rgba(120,135,170,0.25)'; g.fillRect(Math.round(x - rw * 0.6), Math.round(y - rh + 1), Math.round(rw * 1.2), 1);
    }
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
  function fogBand(g, x, w, y0, y1, a) { // a soft horizontal fog bank between rows
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, 'rgba(150,165,195,0)'); gr.addColorStop(0.6, `rgba(150,165,195,${a})`); gr.addColorStop(1, `rgba(150,165,195,${a * 0.6})`);
    g.fillStyle = gr; g.fillRect(x, y0, w, y1 - y0);
  }
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(511);
    // city glow on the horizon
    const cg = g.createLinearGradient(0, 110, 0, 170); cg.addColorStop(0, 'rgba(255,150,80,0)'); cg.addColorStop(1, 'rgba(255,150,80,0.25)');
    g.fillStyle = cg; g.fillRect(0, 100, w, 80);
    const hy = (x) => 128 + Math.sin(x * 0.012) * 8 + Math.sin(x * 0.04) * 3;
    // Lawrenceville church steeples and a water tank against the glow, behind the hill
    for (const [sx, sh] of [[120, 40], [380, 30], [640, 46]]) { R(g, '#121828', sx, hy(sx) - sh, 8, sh); poly(g, '#121828', [sx - 1, hy(sx) - sh, sx + 9, hy(sx) - sh, sx + 4, hy(sx) - sh - 18]); R(g, '#121828', sx + 3.5, hy(sx) - sh - 23, 1, 5); R(g, '#121828', sx + 2, hy(sx) - sh - 21, 5, 1); }
    R(g, '#121828', 252, hy(252) - 30, 1, 30); R(g, '#121828', 264, hy(252) - 30, 1, 30); R(g, '#121828', 248, hy(252) - 42, 20, 12); poly(g, '#121828', [248, hy(252) - 42, 268, hy(252) - 42, 258, hy(252) - 48]);
    g.fillStyle = '#0e1424'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, hy(x));
    g.lineTo(w, 200); g.fill();
    for (let x = 0; x < w; x += 22 + rnd() * 30) tree(g, rnd, x, hy(x) + 2, 26 + rnd() * 20, '#0e1424');
    for (let i = 0; i < 60; i++) { const x = rnd() * w; R(g, '#ffd080', x, hy(x) + 6 + rnd() * 40, 1, 1); }
    R(g, '#0e1424', 520, 70, 8, 80); R(g, '#ff3030', 523, 68, 2, 2); // smokestack
    fogBand(g, 0, w, 140, 200, 0.16);
    return c;
  }
  function obelisk(g, x, y, h, col) {
    R(g, Y.shade(col, 0.8), x - 6, y - 6, 12, 6); R(g, Y.shade(col, 1.12), x - 6, y - 6, 12, 1);
    poly(g, col, [x - 4, y - 6, x + 4, y - 6, x + 3, y - h, x - 3, y - h]);
    poly(g, Y.shade(col, 1.15), [x - 3, y - h, x + 3, y - h, x, y - h - 6]);
    R(g, Y.shade(col, 0.75), x + 1, y - h, 2, h - 6);
    R(g, Y.shade(col, 1.12), x - 3, y - h, 1, h - 6); // moonlit edge
  }
  function headstone(g, rnd, x, y, col, kind) {
    const k = kind != null ? kind : Math.floor(rnd() * 6), hgt = 12 + Math.floor(rnd() * 8), hi = Y.shade(col, 1.18), lo = Y.shade(col, 0.7);
    if (k === 0) { R(g, col, x - 5, y - hgt, 10, hgt); g.fillStyle = col; g.beginPath(); g.arc(x, y - hgt, 5, Math.PI, 0); g.fill(); R(g, lo, x + 3, y - hgt, 2, hgt); R(g, hi, x - 3, y - hgt - 4, 4, 1); }
    else if (k === 1) { R(g, col, x - 1.5, y - hgt - 4, 3, hgt + 4); R(g, col, x - 5, y - hgt + 1, 10, 3); R(g, hi, x - 5, y - hgt + 1, 10, 1); }
    else if (k === 2) { R(g, col, x - 7, y - 8, 14, 8); R(g, hi, x - 7, y - 8, 14, 1); }
    else if (k === 3) obelisk(g, x, y, hgt + 10, col);
    else if (k === 4) { R(g, col, x - 6, y - hgt, 12, hgt); poly(g, col, [x - 7, y - hgt, x + 7, y - hgt, x, y - hgt - 5]); R(g, lo, x + 4, y - hgt, 2, hgt); R(g, hi, x - 6, y - hgt, 6, 1); }
    else { // Celtic cross: a ring round the crossing
      R(g, col, x - 1.5, y - hgt - 6, 3, hgt + 6); R(g, col, x - 5, y - hgt - 2, 10, 3);
      g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.arc(x, y - hgt - 0.5, 3.5, 0, 7); g.stroke(); R(g, Y.shade(col, 0.8), x - 4, y - 4, 8, 4);
    }
    if (k !== 1 && k !== 5) { R(g, Y.shade(col, 0.55), x - 3, y - hgt + 4, 6, 1); R(g, Y.shade(col, 0.55), x - 2, y - hgt + 7, 4, 1); }
    if (rnd() < 0.3) R(g, '#3e5a3a', x - 4 + rnd() * 6, y - hgt * rnd(), 2, 1); // lichen
    if (rnd() < 0.25) R(g, ['#8a3058', '#c8c0d0', '#a02020', '#c8a838'][Math.floor(rnd() * 4)], x - 2, y - 3, 4, 3);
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
    for (let x = 90; x < w; x += 170 + rnd() * 160) { const b = hy(x) + 10; for (let k = 0; k < 7; k++) { g.fillStyle = '#142020'; g.beginPath(); g.ellipse(x, b - 8 - k * 6, 6 - k * 0.7, 5, 0, 0, 7); g.fill(); } } // cedars
    // a little chapel on the rise, and a far family vault or two
    R(g, '#2a3248', 260, 110, 36, 40); poly(g, '#222a3e', [256, 110, 300, 110, 278, 92]); R(g, '#2a3248', 274, 80, 8, 30); poly(g, '#222a3e', [272, 80, 284, 80, 278, 66]);
    R(g, '#ffd890', 276, 120, 4, 8); glow(g, 278, 124, 14, 'rgba(255,200,120,0.3)');
    for (const vx of [520, 760, 1010]) { const b = hy(vx) + 14; R(g, '#2c3446', vx, b - 18, 22, 18); poly(g, '#262e40', [vx - 2, b - 18, vx + 24, b - 18, vx + 11, b - 25]); R(g, '#161c28', vx + 8, b - 12, 6, 12); }
    fogBand(g, 0, w, 146, 200, 0.2);
    return c;
  }
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(533);
    const hy = (x) => 140 + Math.sin(x * 0.015) * 8;
    g.fillStyle = '#1e2a3a'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x));
    g.lineTo(w, 200); g.fill();
    for (let x = 0; x < w; x += 9 + rnd() * 10) headstone(g, rnd, x, hy(x) + 6 + rnd() * 26, rnd() < 0.5 ? '#3a4658' : '#424c5c');
    for (let x = 60; x < w; x += 90 + rnd() * 90) {
      const r = rnd();
      if (r < 0.45) tree(g, rnd, x, hy(x) + 10, 80 + rnd() * 40, '#18202e');
      else if (r < 0.8) { g.fillStyle = '#16241e'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x, hy(x) - 10 - k * 9, 10 - k * 1.3, 7, 0, 0, 7); g.fill(); } } // evergreen
      else { const b = hy(x) + 12; R(g, '#2e3a4c', x - 14, b - 24, 28, 24); poly(g, '#283446', [x - 17, b - 24, x + 17, b - 24, x, b - 33]); R(g, '#161c28', x - 4, b - 16, 8, 16); for (const dx of [-10, 7]) R(g, '#384458', x + dx, b - 22, 3, 20); } // a small vault
    }
    fogBand(g, 0, w, 150, 200, 0.18);
    return c;
  }

  // ---------------------------------------------------------------- near layer
  function lancet(g, x, y, w, h, lit) {
    R(g, '#141820', x, y, w, h); g.fillStyle = '#141820'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y - w * 0.85); g.lineTo(x + w, y); g.fill();
    if (lit) { R(g, lit, x + 2, y + 2, w - 4, h - 4); R(g, Y.shade(lit, 0.6), x + w / 2 - 0.5, y + 2, 1, h - 4); R(g, Y.shade(lit, 0.6), x + 2, y + h / 2, w - 4, 1); }
  }
  function gatehouse(g, rnd, x) { // Gothic stone gatehouse with a tall tower and a pointed arch
    const col = '#6e6a62';
    stoneTex(g, rnd, x - 150, 60, 300, BASE_Y - 60, col);
    for (let i = x - 150; i < x + 150; i += 12) { R(g, Y.shade(col, 0.8), i, 52, 8, 8); R(g, Y.shade(col, 1.15), i, 52, 8, 1); } // crenellations
    R(g, Y.shade(col, 1.12), x - 150, 60, 300, 2); R(g, Y.shade(col, 0.7), x - 150, 62, 300, 1);
    R(g, Y.shade(col, 1.08), x - 150, 128, 300, 3); R(g, Y.shade(col, 0.7), x - 150, 131, 300, 1); // string course
    // buttresses with set-offs
    for (const dx of [-150, -90, 46, 106, 144]) { const bx = x + dx; R(g, Y.shade(col, 0.92), bx, 70, 8, BASE_Y - 70); R(g, Y.shade(col, 0.72), bx + 6, 70, 2, BASE_Y - 70); poly(g, Y.shade(col, 1.1), [bx, 70, bx + 8, 70, bx + 8, 64]); poly(g, Y.shade(col, 1.05), [bx - 2, 130, bx + 10, 130, bx + 10, 125]); }
    // the tower
    stoneTex(g, rnd, x + 40, -10, 70, 80, Y.shade(col, 1.05));
    R(g, Y.shade(col, 0.78), x + 104, -10, 6, 80);
    for (let i = x + 40; i < x + 110; i += 10) R(g, Y.shade(col, 0.85), i, -18, 6, 8);
    for (const tx of [x + 38, x + 106]) { R(g, Y.shade(col, 1.1), tx, -24, 6, 30); poly(g, Y.shade(col, 1.15), [tx - 1, -24, tx + 7, -24, tx + 3, -34]); } // pinnacles
    R(g, '#141820', x + 66, 10, 18, 30); g.fillStyle = '#141820'; g.beginPath(); g.moveTo(x + 66, 10); g.lineTo(x + 75, -2); g.lineTo(x + 84, 10); g.fill();
    g.fillStyle = '#f0e8c0'; g.beginPath(); g.arc(x + 75, 22, 6, 0, 7); g.fill(); glow(g, x + 75, 22, 14, 'rgba(255,230,170,0.35)');
    R(g, '#2a2a2a', x + 74.5, 17, 1, 5); R(g, '#2a2a2a', x + 75, 21.5, 4, 1); // clock
    lancet(g, x + 52, 44, 6, 16, null); lancet(g, x + 92, 44, 6, 16, null);
    // the pointed archway (dark, cemetery visible through)
    g.fillStyle = '#0c1220'; g.beginPath(); g.moveTo(x - 36, BASE_Y); g.lineTo(x - 36, 120); g.quadraticCurveTo(x - 36, 92, x, 84); g.quadraticCurveTo(x + 36, 92, x + 36, 120); g.lineTo(x + 36, BASE_Y); g.fill();
    // moonlit lane and stones seen through the arch
    R(g, '#1a2632', x - 34, 150, 68, BASE_Y - 150); R(g, '#24303a', x - 10, 150, 20, BASE_Y - 150);
    for (let k = 0; k < 6; k++) { R(g, '#3a4658', x - 26 + k * 10, BASE_Y - 26 - (k % 2) * 3, 5, 10 + (k % 2) * 3); R(g, '#56627a', x - 26 + k * 10, BASE_Y - 26 - (k % 2) * 3, 5, 1); }
    g.fillStyle = 'rgba(150,165,195,0.18)'; g.fillRect(x - 34, 138, 68, 20);
    // voussoirs: the arch ring in alternating stones, then a hood mould
    for (let k = 0; k <= 16; k++) {
      const a = k / 16, px = a < 0.5 ? x - 38 + (a * 2) ** 0.5 * 38 : x + 38 - ((1 - a) * 2) ** 0.5 * 38;
      const py = a < 0.5 ? 120 - Math.sin(a * Math.PI) * 38 : 120 - Math.sin(a * Math.PI) * 38;
      R(g, k % 2 ? Y.shade(col, 1.2) : Y.shade(col, 1.02), px - 2, py - 2, 4, 4);
    }
    g.strokeStyle = Y.shade(col, 1.25); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 38, BASE_Y); g.lineTo(x - 38, 120); g.quadraticCurveTo(x - 38, 90, x, 81); g.quadraticCurveTo(x + 38, 90, x + 38, 120); g.lineTo(x + 38, BASE_Y); g.stroke();
    g.strokeStyle = Y.shade(col, 0.7); g.lineWidth = 1; g.beginPath(); g.moveTo(x - 44, 118); g.quadraticCurveTo(x - 44, 86, x, 76); g.quadraticCurveTo(x + 44, 86, x + 44, 118); g.stroke();
    for (let k = -30; k <= 30; k += 6) R(g, '#1a1a1e', x + k, 112, 1, BASE_Y - 112); R(g, '#1a1a1e', x - 34, 112, 68, 2); R(g, '#1a1a1e', x - 34, 140, 68, 1); // open iron gate rails
    for (let k = -30; k <= 30; k += 6) poly(g, '#1a1a1e', [x + k - 1, 112, x + k + 2, 112, x + k + 0.5, 108]);
    // quatrefoil roundel over the arch
    g.fillStyle = Y.shade(col, 0.6); for (const [dx, dy] of [[0, -3], [0, 3], [-3, 0], [3, 0]]) { g.beginPath(); g.arc(x + dx, 72 + dy, 2.5, 0, 7); g.fill(); }
    // lancet windows with a candle glow
    for (const dx of [-110, -70, 70, 110]) { lancet(g, x + dx - 6, 90, 12, 34, '#e8b858'); glow(g, x + dx, 108, 18, 'rgba(255,200,120,0.25)'); }
    R(g, '#3a3832', x - 63, 63, 126, 14); R(g, '#c8c0a8', x - 61, 64, 122, 12);
    Y.signText(g, 'ALLEGHENY CEMETERY', x - 61, 64, 122, 12, { face: 'serif', col: '#2a2620', max: 9 });
    grime(g, x - 150, 60, 300, BASE_Y - 60, 0.4);
    // ivy creeping up the corners
    for (let i = 0; i < 160; i++) { const side = rnd() < 0.5, yy = 90 + rnd() * (BASE_Y - 90), d = (BASE_Y - yy) / (BASE_Y - 90); R(g, rnd() < 0.5 ? '#22382a' : '#2c4630', side ? x - 150 + rnd() * 40 * (1 - d * 0.6) : x + 150 - rnd() * 34 * (1 - d * 0.6), yy, 2, 2); }
    // end pier with a stone urn, where the wall turns in
    stoneTex(g, rnd, x + 150, 96, 22, BASE_Y - 96, Y.shade(col, 0.95)); R(g, Y.shade(col, 1.2), x + 147, 92, 28, 5);
    poly(g, Y.shade(col, 1.1), [x + 154, 92, x + 168, 92, x + 172, 80, x + 150, 80]); R(g, Y.shade(col, 1.2), x + 152, 77, 18, 3);
    for (const dx of [-140, 140]) { R(g, '#2a2a2e', x + dx - 1, 70, 3, 22); R(g, '#ffd890', x + dx - 3, 64, 7, 7); R(g, '#2a2a2e', x + dx - 4, 62, 9, 2); glow(g, x + dx, 67, 26, 'rgba(255,210,140,0.5)'); }
  }
  function stoneWall(g, rnd, x0, x1) {
    stoneTex(g, rnd, x0, 120, x1 - x0, BASE_Y - 120, '#56565a');
    R(g, '#6e6e6a', x0, 116, x1 - x0, 5); R(g, '#86867e', x0, 116, x1 - x0, 1);
    grime(g, x0, 120, x1 - x0, BASE_Y - 120, 0.35);
    for (let x = x0; x < x1; x += 7) R(g, '#1a1a1e', x, 96, 1, 22); R(g, '#1a1a1e', x0, 100, x1 - x0, 1);
    for (let x = x0; x < x1; x += 7) poly(g, '#1a1a1e', [x - 1, 96, x + 2, 96, x + 0.5, 92]);
    for (let x = x0 + 30; x < x1 - 10; x += 40) { R(g, '#62625e', x, 108, 8, 12); R(g, '#7a7a74', x - 1, 106, 10, 3); } // piers
  }
  // family mausoleums in four styles, so no two neighbours match
  function mausoleum(g, rnd, x, w, name, style) {
    const col = STONE[Math.floor(rnd() * STONE.length)], top = 80 + rnd() * 16, hi = Y.shade(col, 1.18), lo = Y.shade(col, 0.72);
    const sign = (sx, sy, sw) => { R(g, Y.shade(col, 1.25), sx, sy, sw, 9); R(g, Y.shade(col, 0.8), sx, sy + 8, sw, 1); Y.signText(g, name, sx, sy, sw, 9, { face: style === 'egypt' ? 'tall' : style === 'gothic' ? 'serif' : style === 'dome' ? 'sans' : 'pixel', col: '#24242a', max: 8 }); };
    const door = (dw, dtop, pointed) => {
      const dx = x + w / 2 - dw / 2;
      R(g, '#10141c', dx, dtop, dw, BASE_Y - 8 - dtop);
      if (pointed) { g.fillStyle = '#10141c'; g.beginPath(); g.moveTo(dx, dtop); g.lineTo(x + w / 2, dtop - dw * 0.7); g.lineTo(dx + dw, dtop); g.fill(); }
      for (let k = 1; k < 4; k++) R(g, '#3a4a3a', dx + k * dw / 4, dtop + 2, 1, BASE_Y - 12 - dtop); // green-bronze door bars
      R(g, '#3a4a3a', dx, dtop + (BASE_Y - dtop) / 2, dw, 1);
    };
    if (style === 'egypt') { // battered walls, flared cornice, winged sun over the door
      poly(g, col, [x + 2, top + 8, x + w - 2, top + 8, x + w + 4, BASE_Y, x - 4, BASE_Y]);
      for (let yy = top + 14; yy < BASE_Y; yy += 7) R(g, Y.shade(col, 0.84), x, yy, w, 1);
      poly(g, Y.shade(col, 1.1), [x - 2, top, x + w + 2, top, x + w - 2, top + 8, x + 2, top + 8]); R(g, hi, x - 2, top, w + 4, 1); R(g, lo, x + 2, top + 8, w - 4, 2);
      R(g, lo, x + w - 6, top + 10, 4, BASE_Y - top - 10);
      for (const dx of [-16, 12]) { R(g, Y.shade(col, 1.1), x + w / 2 + dx, top + 26, 4, BASE_Y - top - 34); R(g, hi, x + w / 2 + dx - 1, top + 24, 6, 2); }
      door(20, top + 30, false);
      g.fillStyle = '#b89a4a'; g.beginPath(); g.arc(x + w / 2, top + 22, 2.5, 0, 7); g.fill(); poly(g, '#8a7a4a', [x + w / 2 - 3, top + 22, x + w / 2 - 16, top + 19, x + w / 2 - 14, top + 24]); poly(g, '#8a7a4a', [x + w / 2 + 3, top + 22, x + w / 2 + 16, top + 19, x + w / 2 + 14, top + 24]);
      sign(x + 8, top + 11, w - 16);
    } else if (style === 'gothic') { // steep gable, pointed door, pinnacles, a little rose window
      stoneTex(g, rnd, x, top, w, BASE_Y - top, col);
      poly(g, Y.shade(col, 0.85), [x - 3, top, x + w + 3, top, x + w / 2, top - 34]); poly(g, hi, [x + w / 2, top - 34, x + w / 2 + 2, top - 32, x + 1, top, x - 3, top]);
      for (const px of [x - 3, x + w - 3]) { R(g, Y.shade(col, 1.08), px, top - 12, 6, BASE_Y - top + 12); poly(g, hi, [px - 1, top - 12, px + 7, top - 12, px + 3, top - 22]); }
      R(g, Y.shade(col, 1.08), x + w / 2 - 1, top - 44, 2, 10); R(g, Y.shade(col, 1.08), x + w / 2 - 3, top - 40, 6, 2);
      g.fillStyle = '#20283a'; g.beginPath(); g.arc(x + w / 2, top - 12, 5, 0, 7); g.fill(); g.fillStyle = '#6a7aa0'; for (let k = 0; k < 6; k++) R(g, '#6a7aa0', x + w / 2 + Math.cos(k) * 3 - 0.5, top - 12 + Math.sin(k) * 3 - 0.5, 1, 1);
      door(18, top + 32, true);
      sign(x + 10, top + 6, w - 20);
    } else if (style === 'dome') { // a little rotunda: drum, dome, portico
      stoneTex(g, rnd, x, top + 6, w, BASE_Y - top - 6, col);
      R(g, Y.shade(col, 1.05), x + w / 2 - w * 0.3, top - 10, w * 0.6, 16); R(g, hi, x + w / 2 - w * 0.3, top - 10, w * 0.6, 1);
      g.fillStyle = Y.shade(col, 0.9); g.beginPath(); g.ellipse(x + w / 2, top - 10, w * 0.32, 18, 0, Math.PI, 0); g.fill();
      g.fillStyle = hi; g.beginPath(); g.ellipse(x + w / 2 - 6, top - 18, 6, 6, 0, Math.PI, 0); g.fill();
      R(g, hi, x + w / 2 - 1, top - 34, 2, 6); g.fillStyle = hi; g.beginPath(); g.arc(x + w / 2, top - 35, 2, 0, 7); g.fill();
      R(g, Y.shade(col, 0.8), x - 4, top + 4, w + 8, 4); R(g, hi, x - 4, top + 4, w + 8, 1);
      for (let k = 0; k < 6; k++) { const cx = x + 4 + k * (w - 12) / 5; R(g, Y.shade(col, 1.15), cx, top + 12, 4, BASE_Y - top - 20); R(g, lo, cx + 3, top + 12, 1, BASE_Y - top - 20); }
      door(16, top + 28, false);
      sign(x + w / 2 - 26, top + 14, 52);
    } else { // Greek temple front
      stoneTex(g, rnd, x, top, w, BASE_Y - top, col);
      poly(g, Y.shade(col, 0.85), [x - 6, top, x + w + 6, top, x + w / 2, top - 22]); poly(g, hi, [x + w / 2, top - 22, x + w / 2 + 2, top - 21, x - 4, top, x - 6, top]);
      R(g, Y.shade(col, 0.7), x - 6, top - 2, w + 12, 4);
      for (let k = 0; k < 4; k++) { const cx = x + 6 + k * (w - 16) / 3; R(g, Y.shade(col, 1.15), cx, top + 6, 6, BASE_Y - top - 14); R(g, lo, cx + 4, top + 6, 2, BASE_Y - top - 14); R(g, hi, cx - 1, top + 5, 8, 2); }
      door(20, top + 24, false);
      { const sw = Math.min(w - 30, Math.max(48, Y.signMeasure(name, 'pixel').w + 8)); sign(Math.round(x + w / 2 - sw / 2), top + 10, sw); }
    }
    for (let k = 0; k < 3; k++) R(g, Y.shade(col, 0.9 - k * 0.06), x - 4 - k * 3, BASE_Y - 8 + k * 3, w + 8 + k * 6, 3);
    R(g, hi, x - 4, BASE_Y - 8, w + 8, 1);
    grime(g, x, top, w, BASE_Y - top, 0.35);
    // ivy and a moss line at the foot
    for (let i = 0; i < 46; i++) { const yy = top + 10 + rnd() * (BASE_Y - top - 10), d = (BASE_Y - yy) / (BASE_Y - top); R(g, rnd() < 0.5 ? '#2a4a2a' : '#1e3a22', x + (rnd() < 0.5 ? rnd() * 12 * (1 - d * 0.5) : w - rnd() * 12 * (1 - d * 0.5)), yy, 2, 2); }
    for (let xx = x - 4; xx < x + w + 4; xx += 2) if (rnd() < 0.6) R(g, '#2a3e2a', xx, BASE_Y - 9 - Math.floor(rnd() * 2), 2, 1);
  }
  function angel(g, x, col) { // statue on a plinth
    const hi = Y.shade(col, 1.2);
    R(g, Y.shade(col, 0.8), x - 10, BASE_Y - 30, 20, 30); R(g, Y.shade(col, 1.1), x - 12, BASE_Y - 32, 24, 3); R(g, Y.shade(col, 0.6), x + 6, BASE_Y - 30, 4, 30);
    R(g, Y.shade(col, 0.6), x - 6, BASE_Y - 20, 12, 1); R(g, Y.shade(col, 0.6), x - 4, BASE_Y - 16, 8, 1);
    poly(g, col, [x - 5, BASE_Y - 32, x + 5, BASE_Y - 32, x + 3, BASE_Y - 62, x - 3, BASE_Y - 62]);
    R(g, Y.shade(col, 0.8), x, BASE_Y - 56, 1, 22); R(g, Y.shade(col, 0.8), x - 3, BASE_Y - 46, 1, 12); // robe folds
    g.fillStyle = col; g.beginPath(); g.arc(x, BASE_Y - 66, 4, 0, 7); g.fill(); R(g, hi, x - 3, BASE_Y - 69, 3, 1);
    poly(g, Y.shade(col, 1.15), [x - 3, BASE_Y - 58, x - 18, BASE_Y - 76, x - 14, BASE_Y - 50]);
    poly(g, Y.shade(col, 0.9), [x + 3, BASE_Y - 58, x + 18, BASE_Y - 76, x + 14, BASE_Y - 50]);
    for (let k = 0; k < 3; k++) { R(g, Y.shade(col, 0.95), x - 16 + k * 2, BASE_Y - 70 + k * 6, 6, 1); R(g, Y.shade(col, 0.75), x + 10 - k * 2, BASE_Y - 70 + k * 6, 6, 1); } // feathers
    R(g, col, x - 1, BASE_Y - 60, 2, 10); R(g, col, x - 4, BASE_Y - 56, 3, 2);
    R(g, Y.shade(col, 0.7), x - 7, BASE_Y - 14, 14, 1); R(g, '#2a3e2a', x - 10, BASE_Y - 2, 20, 2);
  }
  function urnColumn(g, x, col) { // a broken column, or a column topped with a draped urn
    R(g, Y.shade(col, 0.8), x - 8, BASE_Y - 12, 16, 12); R(g, Y.shade(col, 1.15), x - 8, BASE_Y - 12, 16, 1);
    R(g, col, x - 4, BASE_Y - 52, 8, 40); R(g, Y.shade(col, 0.7), x + 2, BASE_Y - 52, 2, 40); R(g, Y.shade(col, 1.15), x - 4, BASE_Y - 52, 1, 40);
    for (let k = 0; k < 3; k++) R(g, Y.shade(col, 0.85), x - 2 + k * 2, BASE_Y - 50, 1, 36);
    R(g, Y.shade(col, 1.1), x - 6, BASE_Y - 55, 12, 3);
    poly(g, col, [x - 5, BASE_Y - 55, x + 5, BASE_Y - 55, x + 6, BASE_Y - 62, x + 3, BASE_Y - 66, x - 3, BASE_Y - 66, x - 6, BASE_Y - 62]);
    poly(g, Y.shade(col, 0.85), [x - 6, BASE_Y - 62, x + 6, BASE_Y - 62, x + 3, BASE_Y - 57, x - 2, BASE_Y - 59]); // drape
    R(g, Y.shade(col, 1.15), x - 1, BASE_Y - 70, 2, 4);
  }
  function sarcophagus(g, x, col) {
    R(g, Y.shade(col, 0.8), x - 16, BASE_Y - 6, 32, 6);
    R(g, col, x - 13, BASE_Y - 20, 26, 14); R(g, Y.shade(col, 0.7), x + 9, BASE_Y - 20, 4, 14);
    poly(g, Y.shade(col, 1.12), [x - 15, BASE_Y - 20, x + 15, BASE_Y - 20, x + 11, BASE_Y - 26, x - 11, BASE_Y - 26]);
    for (const dx of [-11, 9]) R(g, Y.shade(col, 0.85), x + dx, BASE_Y - 4, 3, 4);
    R(g, Y.shade(col, 0.6), x - 6, BASE_Y - 15, 12, 1); R(g, Y.shade(col, 0.6), x - 4, BASE_Y - 12, 8, 1);
  }
  function lampPost(g, x) {
    R(g, '#1a1a1e', x - 1, 84, 3, BASE_Y + 10 - 84); R(g, '#1a1a1e', x - 3, BASE_Y + 6, 7, 5); R(g, '#1a1a1e', x - 2, 120, 5, 2);
    poly(g, '#1a1a1e', [x - 5, 84, x + 6, 84, x + 4, 72, x - 3, 72]); R(g, '#ffe0a0', x - 2, 76, 5, 7); poly(g, '#1a1a1e', [x - 4, 72, x + 5, 72, x + 0.5, 67]);
    glow(g, x, 80, 44, 'rgba(255,210,140,0.4)');
  }
  function bigTree(g, rnd, x) {
    poly(g, '#1a1612', [x - 9, BASE_Y + 4, x + 9, BASE_Y + 4, x + 6, 60, x - 6, 60]);
    R(g, '#2a2218', x - 6, 70, 2, BASE_Y - 70); R(g, '#100c0a', x + 5, 70, 2, BASE_Y - 70);
    for (let y = 80; y < BASE_Y; y += 7 + rnd() * 6) R(g, '#241c14', x - 5 + rnd() * 6, y, 3, 1); // bark
    poly(g, '#1a1612', [x - 14, BASE_Y + 4, x - 8, BASE_Y - 10, x - 4, BASE_Y + 4]); poly(g, '#1a1612', [x + 14, BASE_Y + 4, x + 8, BASE_Y - 10, x + 4, BASE_Y + 4]);
    tree(g, rnd, x, 70, 150, '#1a1612');
    for (let i = 0; i < 12; i++) R(g, LEAF[Math.floor(rnd() * 4)], x - 14 + rnd() * 28, BASE_Y + rnd() * 4, 2, 1); // leaf litter at the roots
  }
  function willow(g, rnd, x, base) { // a weeping willow leaning over the water
    poly(g, '#16140f', [x - 6, base, x + 6, base, x + 3, base - 50, x - 2, base - 52]);
    g.strokeStyle = '#16140f'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, base - 48); g.quadraticCurveTo(x - 20, base - 72, x - 44, base - 64); g.moveTo(x + 1, base - 50); g.quadraticCurveTo(x + 16, base - 76, x + 38, base - 66); g.stroke();
    const top = (u) => base - 78 + u * u * 26; // canopy crown, u in -1..1
    g.fillStyle = '#121c16'; g.beginPath(); g.moveTo(x - 56, base - 40); for (let u = -1; u <= 1.001; u += 0.1) g.lineTo(x + u * 56, top(u)); g.lineTo(x + 56, base - 40); g.fill();
    for (let i = 0; i < 90; i++) {
      const u = rnd() * 2 - 1, sx = x + u * 56, sy = top(u) + rnd() * 6, len = 18 + (1 - Math.abs(u) * 0.4) * (30 + rnd() * 24);
      g.strokeStyle = ['#121c16', '#1a281e', '#22322a'][Math.floor(rnd() * 3)]; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + u * 4, sy + len * 0.6, sx + u * 7 + (rnd() - 0.5) * 3, sy + len); g.stroke();
    }
    for (let i = 0; i < 40; i++) { const u = rnd() * 2 - 1; R(g, '#3a4a40', x + u * 50 - 6, top(u) + 1 + rnd() * 8, 1 + Math.floor(rnd() * 2), 1); } // moonlit crown
  }
  function owl(g, x, y) { R(g, '#1a1612', x - 3, y - 7, 7, 8); R(g, '#1a1612', x - 3, y - 9, 2, 2); R(g, '#1a1612', x + 2, y - 9, 2, 2); R(g, '#2a2218', x - 1, y - 2, 3, 3); }
  function rowhouse(g, rnd, x, k) {
    const col = ['#6a3a2e', '#5a3a36', '#7a4a3a', '#64403a'][k % 4], top = 40 + (k % 2) * 14, wd = 80;
    brickTex(g, rnd, x, top, wd, BASE_Y - top, col);
    // bracketed cornice
    R(g, '#2a2a30', x - 2, top - 6, wd + 4, 6); R(g, '#3a3a42', x - 2, top - 6, wd + 4, 1); for (let b = x + 2; b < x + wd; b += 8) R(g, '#22222a', b, top, 3, 4);
    for (let yy = top + 12; yy + 16 < BASE_Y - 34; yy += 26) for (let xx = x + 8; xx + 11 < x + 76; xx += 22) {
      const lit = rnd() < 0.45; R(g, Y.shade(col, 1.25), xx - 1, yy - 2, 13, 2); R(g, Y.shade(col, 0.6), xx - 1, yy + 16, 13, 1); // lintel and sill
      R(g, lit ? '#f0c878' : '#1e2238', xx, yy, 11, 16); winDetail(g, rnd, xx, yy, 11, 16, lit ? '#f0c878' : null);
    }
    grime(g, x, top, wd, BASE_Y - top, 0.3);
    return { col, top };
  }
  function shopfront(g, x, w, glass, signBg) {
    R(g, '#1e1a18', x, BASE_Y - 36, w, 36); R(g, glass, x + 3, BASE_Y - 31, w - 22, 24); R(g, '#2a2420', x + w - 17, BASE_Y - 31, 14, 31); R(g, '#e8c070', x + w - 15, BASE_Y - 29, 10, 6);
    R(g, signBg, x - 2, BASE_Y - 48, w + 4, 12); R(g, Y.shade(signBg, 1.4), x - 2, BASE_Y - 48, w + 4, 1);
  }

  // the near layer. On the hill (D40) monuments, trees and stones are drawn upright at the ground height of
  // their own footprint, on granite terrace walls where the ground falls away; the lawn, lane and grass are
  // painted flat on `gb` and laid along the hill column by column at the end
  const TERRACE = stonePlinth('#4a4c56');
  function buildNear(hill) {
    const w = LEN + W, c = hillCanvas(w, hill), g = c.getContext('2d');
    const bc = Y.mkCanvas(w, H + (hill ? SLOPE_EXT : 0)), gb = bc.getContext('2d');
    const lift = (x0, x1, fn, plinth) => hillLift(g, hill, x0, x1, fn, BASE_Y, plinth ? TERRACE : null);
    const rnd = Y.rng(599);
    // ---- Butler Street outside: rowhouses, a monument maker and a corner tavern, then the cemetery wall and the gatehouse
    for (let x = 0, k = 0; x < GATE_X - 260; x += 80, k++) {
      rowhouse(g, rnd, x, k);
      if (k === 1) { // the monument shop: sample stones in a lit window
        shopfront(g, x + 4, 72, '#c8a870', '#1a2030');
        for (let j = 0; j < 4; j++) { const sx = x + 12 + j * 12; R(g, ['#8a8a90', '#5a5a64', '#a8a49a', '#4a4a54'][j], sx, BASE_Y - 20 + (j % 2) * 3, 9, 13 - (j % 2) * 3); if (j % 2 === 0) { g.fillStyle = ['#8a8a90', '#a8a49a'][j / 2]; g.beginPath(); g.arc(sx + 4.5, BASE_Y - 20, 4.5, Math.PI, 0); g.fill(); } }
        Y.signText(g, 'STONE & SONS', x + 2, BASE_Y - 48, 76, 12, { face: 'serif', col: '#d8ccb0', max: 9 });
        Y.signText(g, 'MONUMENTS', x + 8, BASE_Y - 31, 52, 7, { face: 'small', col: '#5a4020' });
      } else if (k === 3) { // the corner tavern
        shopfront(g, x + 4, 72, '#7a3a20', '#141414');
        R(g, '#e8a050', x + 10, BASE_Y - 27, 6, 6); R(g, '#e8a050', x + 34, BASE_Y - 25, 8, 4); R(g, '#3a1a10', x + 7, BASE_Y - 14, 48, 3);
        Y.signText(g, 'GRAVEYARD SHIFT', x + 2, BASE_Y - 48, 76, 12, { face: 'pixel', col: '#ff8a6a' });
        glow(g, x + 40, BASE_Y - 36, 30, 'rgba(255,100,70,0.25)');
        R(g, '#1a1a1a', x + 22, BASE_Y - 70, 30, 14); Y.signText(g, 'BEER', x + 22, BASE_Y - 70, 30, 14, { face: 'tall', col: '#ff5a40' }); glow(g, x + 37, BASE_Y - 63, 20, 'rgba(255,90,60,0.3)');
      } else { // stoops
        R(g, '#3a1e14', x + 34, BASE_Y - 34, 14, 30); R(g, '#e0b870', x + 36, BASE_Y - 32, 10, 5); R(g, '#2a1610', x + 40, BASE_Y - 26, 1, 22);
        for (let s = 0; s < 3; s++) R(g, ['#6a6a6a', '#7a7a78', '#8a8a86'][s], x + 30 - s * 2, BASE_Y - 4 - s * 0 + s * 1 - 3 + s, 22 + s * 4, 2);
        R(g, '#1a1a1e', x + 28, BASE_Y - 14, 1, 14); R(g, '#1a1a1e', x + 53, BASE_Y - 14, 1, 14); R(g, '#1a1a1e', x + 28, BASE_Y - 14, 6, 1); R(g, '#1a1a1e', x + 48, BASE_Y - 14, 6, 1);
      }
    }
    // a street lamp and a bare tree in a sidewalk pit on Butler
    { const x = 160; R(g, '#1a1a1e', x, 90, 2, BASE_Y + 14 - 90); R(g, '#1a1a1e', x - 2, 86, 10, 3); R(g, '#ffe6b0', x + 4, 89, 5, 2); glow(g, x + 6, 92, 40, 'rgba(255,210,150,0.35)'); }
    stoneWall(g, rnd, GATE_X - 240, GATE_X - 150);
    gatehouse(g, rnd, GATE_X);
    // ---- inside: the lanes
    const sc = () => STONE[Math.floor(rnd() * STONE.length)];
    const stoneRow = (x0, x1, y, dim) => { for (let x = x0; x < x1; x += 14 + rnd() * 16) { if (x > LAKE0 - 10 && x < LAKE1 + 10) continue; const yy = y + rnd() * 3; lift(x - 4, x + 10, () => headstone(g, rnd, x, yy, dim ? Y.shade(sc(), 0.78) : sc())); } };
    // background lawn behind the walk band, with rows of stones fading into the fog
    const lawn = g.createLinearGradient(0, 120, 0, BASE_Y); lawn.addColorStop(0, '#1a2a2a'); lawn.addColorStop(1, '#22362e');
    gb.fillStyle = lawn; gb.fillRect(INSIDE - 40, 128, w - INSIDE + 40, BASE_Y - 128);
    stoneRow(INSIDE, w, 140, true);
    fogBand(gb, INSIDE - 40, w - INSIDE + 40, 132, 150, 0.16);
    stoneRow(INSIDE + 6, w, 156);
    // the lake, with a stone footbridge and the moon in the water (drawn before the near monuments); level water
    lift(LAKE0 - 20, LAKE1 + 20, () => {
      const shore = (x) => 134 + Math.sin(x * 0.05) * 2 + Math.sin(x * 0.13) * 1.5;
      R(g, '#1a2a2a', LAKE0 - 20, 124, LAKE1 - LAKE0 + 40, BASE_Y - 124);
      const lg = g.createLinearGradient(0, 132, 0, BASE_Y); lg.addColorStop(0, '#24365a'); lg.addColorStop(0.4, '#16264a'); lg.addColorStop(1, '#0c1830');
      g.fillStyle = lg; g.beginPath(); g.moveTo(LAKE0 - 6, BASE_Y);
      for (let x = LAKE0 - 6; x <= LAKE1 + 6; x += 4) g.lineTo(x, x < LAKE0 + 10 ? shore(x) + (LAKE0 + 10 - x) * 1.2 : x > LAKE1 - 10 ? shore(x) + (x - LAKE1 + 10) * 1.2 : shore(x));
      g.lineTo(LAKE1 + 6, BASE_Y); g.fill();
      // far bank: cedars and stones reflected upside down in the still water
      for (let x = LAKE0 + 10; x < LAKE1 - 10; x += 12 + rnd() * 18) {
        const h = 6 + rnd() * 14, tall = rnd() < 0.3;
        R(g, tall ? '#142020' : sc(), x, 126 - (tall ? h + 6 : 8), tall ? 6 : 5, tall ? h + 6 : 8);
        g.globalAlpha = 0.35; R(g, tall ? '#0e1820' : '#2a3a50', x, shore(x) + 1, tall ? 6 : 5, tall ? h : 6); g.globalAlpha = 1;
      }
      R(g, '#2a3a2e', LAKE0 - 6, 125, LAKE1 - LAKE0 + 12, 1);
      for (let i = 0; i < 70; i++) R(g, `rgba(170,195,240,${0.1 + rnd() * 0.18})`, LAKE0 + rnd() * (LAKE1 - LAKE0), 138 + rnd() * 30, 3 + rnd() * 10, 1);
      // the stone footbridge: a humped arch with a balustrade, and its reflection closing the ring
      const B0 = LAKE0 + 70, B1 = LAKE0 + 250, bm = (B0 + B1) / 2, by = (x) => 146 - Math.sin(((x - B0) / (B1 - B0)) * Math.PI) * 18;
      g.globalAlpha = 0.3; g.strokeStyle = '#7a7a80'; g.lineWidth = 4; g.beginPath(); g.ellipse(bm, 150, 46, 14, 0, 0, Math.PI); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = '#5c5c62'; g.beginPath(); g.moveTo(B0 - 10, 156); for (let x = B0 - 10; x <= B1 + 10; x += 3) g.lineTo(x, x < B0 ? 146 + (B0 - x) * 0.3 : x > B1 ? 146 + (x - B1) * 0.3 : by(x)); g.lineTo(B1 + 10, 156);
      g.lineTo(bm + 46, 150); g.ellipse(bm, 150, 46, 14, 0, 0, Math.PI, true); g.lineTo(B0 - 10, 156); g.fill();
      for (let x = B0 - 8; x < B1 + 8; x += 3) { const t = x < B0 ? 146 + (B0 - x) * 0.3 : x > B1 ? 146 + (x - B1) * 0.3 : by(x); R(g, '#7a7a80', x, t - 1, 3, 2); R(g, '#4a4a50', x, t - 7, 1, 6); }
      g.strokeStyle = '#86868a'; g.lineWidth = 2; g.beginPath(); for (let x = B0 - 10; x <= B1 + 10; x += 3) { const t = (x < B0 ? 146 + (B0 - x) * 0.3 : x > B1 ? 146 + (x - B1) * 0.3 : by(x)) - 8; if (x === B0 - 10) g.moveTo(x, t); else g.lineTo(x, t); } g.stroke();
      for (let k = -4; k <= 4; k++) { const a = Math.PI * (0.5 + k * 0.1); R(g, k % 2 ? '#6a6a70' : '#525258', bm + Math.cos(a) * 46 - 1, 150 - Math.sin(a) * 14 - 1, 3, 3); }
      // the moon in the water and a pair of swans
      g.fillStyle = 'rgba(230,236,220,0.45)'; g.beginPath(); g.ellipse(LAKE0 + 330, 146, 8, 2.5, 0, 0, 7); g.fill();
      for (const [sx, sy] of [[LAKE0 + 300, 160], [LAKE0 + 318, 163]]) { R(g, '#c8ccd4', sx, sy - 3, 8, 3); R(g, '#c8ccd4', sx + 6, sy - 8, 2, 5); R(g, '#c8ccd4', sx + 6, sy - 9, 4, 2); R(g, '#c08030', sx + 9, sy - 8, 2, 1); g.globalAlpha = 0.25; R(g, '#c8ccd4', sx, sy, 8, 2); g.globalAlpha = 1; }
      willow(g, rnd, LAKE1 - 30, 140);
      for (let x = LAKE0; x < LAKE1; x += 5 + rnd() * 12) { if (x > B0 - 14 && x < B1 + 14) continue; const ch = 10 + rnd() * 8; R(g, '#2a3a22', x, BASE_Y - 8 - ch, 1, ch); R(g, '#5a4a2a', x - 1, BASE_Y - 10 - ch, 3, 4); } // cattails along the near shore
      R(g, '#46464a', LAKE0, BASE_Y - 8, LAKE1 - LAKE0, 8); R(g, '#66666a', LAKE0, BASE_Y - 9, LAKE1 - LAKE0, 2); // low lake wall
      for (let x = LAKE0; x < LAKE1; x += 16) R(g, '#38383c', x, BASE_Y - 7, 1, 7);
      for (let x = LAKE0 + 8; x < LAKE1; x += 3) if (rnd() < 0.5) R(g, '#2a3e2a', x, BASE_Y - 1, 2, 1);
    }, true);
    const plan = [
      ['tree', 900], ['maus', 980, 90, 'MORELLI', 'greek'], ['angel', 1140], ['lamp', 1200], ['maus', 1260, 110, 'KOWALCZYK', 'gothic'], ['tree', 1420],
      ['obl', 1500], ['maus', 1560, 80, 'SCHMIDT', 'egypt'], ['sarc', 1660], ['lamp', 1700], ['angel', 1760], ['tree', 1840], ['maus', 1920, 120, "O'MALLEY", 'dome'],
      ['obl', 2080], ['col', 2120], ['lamp', 2160], ['tree', 2240], ['maus', 2300, 90, 'NOVAK', 'gothic'], ['col', 2430],
      ['tree', 3040], ['maus', 3100, 100, 'RUSSO', 'egypt'], ['sarc', 3230], ['lamp', 3260], ['angel', 3320], ['obl', 3380], ['maus', 3440, 130, 'HAGAN', 'greek'], ['tree', 3620],
      ['maus', 3700, 90, 'DIMARCO', 'dome'], ['col', 3820], ['lamp', 3850], ['obl', 3910], ['tree', 3990], ['angel', 4060], ['maus', 4120, 110, 'BRANDT', 'gothic'], ['sarc', 4260], ['lamp', 4290], ['tree', 4380],
    ];
    const OWLS = [];
    for (const [k, x, ww, nm, st] of plan) {
      if (k === 'maus') lift(x - 4, x + ww + 4, () => mausoleum(g, rnd, x, ww, nm, st), true);
      else if (k === 'angel') { const col = sc(); lift(x - 12, x + 12, () => angel(g, x, col), true); }
      else if (k === 'obl') { const h = 60 + rnd() * 20; lift(x - 6, x + 14, () => obelisk(g, x, BASE_Y, h, '#86848a'), true); }
      else if (k === 'col') { const col = sc(); lift(x - 8, x + 8, () => urnColumn(g, x, col), true); }
      else if (k === 'sarc') { const col = sc(); lift(x - 2, x + 34, () => sarcophagus(g, x, col), true); }
      else if (k === 'tree') lift(x - 10, x + 10, (d) => { bigTree(g, rnd, x); if (OWLS.length < 3 && (x === 1420 || x === 3620 || x === 4380)) { owl(g, x + 2, 66); OWLS.push([x + 2, d]); } });
      else lift(x - 3, x + 4, () => lampPost(g, x));
    }
    // family plots fenced in iron, a wreath or a flag at a few stones
    for (const fx of [1340, 2000, 3150, 3780, 4200]) lift(fx - 2, fx + 66, () => {
      for (let k = 0; k < 3; k++) headstone(g, rnd, fx + 8 + k * 18, BASE_Y - 1, sc());
      R(g, '#141418', fx, BASE_Y - 12, 64, 1); R(g, '#141418', fx, BASE_Y - 5, 64, 1);
      for (let x = fx; x <= fx + 64; x += 4) { R(g, '#141418', x, BASE_Y - 14, 1, 14); if (x % 8 === 0) poly(g, '#141418', [x - 1, BASE_Y - 14, x + 2, BASE_Y - 14, x + 0.5, BASE_Y - 17]); }
      R(g, '#1a1a1e', fx - 1, BASE_Y - 18, 3, 18); R(g, '#1a1a1e', fx + 63, BASE_Y - 18, 3, 18); R(g, '#2a2a30', fx - 2, BASE_Y - 20, 5, 2); R(g, '#2a2a30', fx + 62, BASE_Y - 20, 5, 2);
    }, true);
    for (let k = 0; k < 14; k++) { const x = INSIDE + 100 + k * 300 + rnd() * 100; if (x > LAKE0 - 40 && x < LAKE1 + 40) continue; lift(x - 4, x + 6, () => { if (k % 3 === 0) { g.strokeStyle = '#2a4a2a'; g.lineWidth = 2; g.beginPath(); g.arc(x, 150, 4, 0, 7); g.stroke(); R(g, '#a02020', x - 1, 153, 3, 3); } else if (k % 3 === 1) { R(g, '#5a5a5a', x, 146, 1, 10); R(g, '#a02020', x + 1, 146, 5, 3); R(g, '#2a3a7a', x + 1, 146, 2, 2); } }); }
    // the fresh plot at the end: dirt piles, a funeral tent with chairs, a little backhoe
    lift(PLOT_X - 10, PLOT_X + 430, () => {
    mausoleum(g, rnd, PLOT_X + 260, 160, 'REST IN PEACE', 'greek');
    g.fillStyle = '#3a2614'; g.beginPath(); g.ellipse(PLOT_X + 40, BASE_Y, 46, 18, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#5a3a1e'; g.beginPath(); g.ellipse(PLOT_X + 34, BASE_Y - 2, 36, 13, 0, Math.PI, 0); g.fill();
    for (let i = 0; i < 30; i++) R(g, rnd() < 0.5 ? '#6a4628' : '#2a1a0c', PLOT_X + 6 + rnd() * 64, BASE_Y - 2 - rnd() * 12, 2, 1);
    R(g, '#2a4a2a', PLOT_X + 90, BASE_Y - 6, 74, 6); R(g, '#0a0806', PLOT_X + 100, BASE_Y - 4, 56, 4); // turf mat round the hole
    { // the tent: a green canopy with a scalloped valance, two rows of folding chairs under it
      const t0 = PLOT_X + 88, t1 = PLOT_X + 176;
      poly(g, '#1e3a2e', [t0 - 4, 114, t1 + 4, 114, t1 - 8, 104, t0 + 8, 104]); R(g, '#2a4a3a', t0 + 8, 104, t1 - t0 - 16, 1);
      R(g, '#244436', t0 - 4, 114, t1 - t0 + 8, 6);
      for (let x = t0 - 4; x < t1 + 4; x += 8) { g.fillStyle = (x / 8) % 2 ? '#244436' : '#d8d4c8'; g.beginPath(); g.arc(x + 4, 120, 4, 0, Math.PI); g.fill(); }
      for (let k = 0; k < 4; k++) R(g, '#8a8a90', t0 + k * (t1 - t0) / 3, 120, 2, BASE_Y - 120);
      for (let j = 0; j < 5; j++) { const cx = t0 + 12 + j * 14; R(g, '#5a5a60', cx, BASE_Y - 14, 7, 2); R(g, '#5a5a60', cx + 6, BASE_Y - 22, 1, 10); R(g, '#5a5a60', cx, BASE_Y - 12, 1, 12); R(g, '#5a5a60', cx + 6, BASE_Y - 12, 1, 12); }
      R(g, '#3a2a1a', t0 + 36, BASE_Y - 30, 20, 6); for (let k = 0; k < 5; k++) R(g, ['#e8e0f0', '#a02040', '#e8c040'][k % 3], t0 + 37 + k * 4, BASE_Y - 33, 3, 3); // a spray of flowers on the lowering rig
    }
    { // backhoe parked by the hole, boom resting on the dirt
      const bx = PLOT_X + 196;
      R(g, '#b88a18', bx, 134, 50, 22); R(g, '#8a6810', bx, 150, 50, 3); R(g, '#d8a828', bx, 134, 50, 1);
      R(g, '#b88a18', bx + 14, 112, 26, 22); R(g, '#1a1a1a', bx + 14, 112, 26, 2); R(g, '#6a88b0', bx + 17, 116, 9, 14); R(g, '#6a88b0', bx + 28, 116, 9, 14); R(g, '#b88a18', bx + 26, 116, 2, 14);
      R(g, '#1a1a1a', bx + 2, 150, 14, 14); R(g, '#3a3a3a', bx + 6, 154, 6, 6); R(g, '#1a1a1a', bx + 30, 146, 18, 18); R(g, '#3a3a3a', bx + 35, 151, 8, 8);
      poly(g, '#b88a18', [bx + 50, 140, bx + 56, 150, bx + 58, 162, bx + 52, 164, bx + 50, 150, bx + 48, 146]); poly(g, '#5a5a5a', [bx + 50, 160, bx + 63, 160, bx + 62, 168, bx + 51, 168]); // front bucket
      g.strokeStyle = '#b88a18'; g.lineWidth = 4; g.beginPath(); g.moveTo(bx + 4, 136); g.lineTo(bx - 20, 104); g.lineTo(bx - 40, 130); g.stroke();
      g.strokeStyle = '#5a5a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx + 6, 140); g.lineTo(bx - 14, 112); g.stroke();
      poly(g, '#4a4a4a', [bx - 46, 128, bx - 34, 128, bx - 36, 140, bx - 48, 138]);
      R(g, '#ff8a20', bx + 26, 109, 4, 3); // beacon (dark tonight)
    }
    glow(g, PLOT_X + 130, 150, 80, 'rgba(255,190,110,0.16)');
    R(g, '#2a2a2e', PLOT_X + 128, 124, 2, 46); R(g, '#ffd890', PLOT_X + 125, 120, 8, 6); R(g, '#2a2a2e', PLOT_X + 124, 118, 10, 2); glow(g, PLOT_X + 129, 124, 30, 'rgba(255,210,140,0.6)');
    }, true);

    // the lane: old asphalt worn to cobbles, grass at the back and front
    const gr2 = gb.createLinearGradient(0, BASE_Y, 0, 196); gr2.addColorStop(0, '#1e3226'); gr2.addColorStop(1, '#2a4232');
    gb.fillStyle = gr2; gb.fillRect(INSIDE - 60, BASE_Y, w - INSIDE, 196 - BASE_Y);
    for (let i = 0; i < 2600; i++) R(gb, rnd() < 0.5 ? '#1a2c20' : '#34503c', INSIDE + rnd() * (w - INSIDE), BASE_Y + rnd() * 26, 1, 2);
    for (let x = INSIDE; x < w; x += 3) if (rnd() < 0.4) R(gb, '#2e4a34', x, BASE_Y + 20 + rnd() * 4, 1, 3 + rnd() * 3); // tall tufts against the curb
    const lane = gb.createLinearGradient(0, 196, 0, 258); lane.addColorStop(0, '#36363e'); lane.addColorStop(1, '#44444c');
    gb.fillStyle = lane; gb.fillRect(INSIDE - 60, 196, w - INSIDE, 62);
    for (let i = 0; i < 2600; i++) R(gb, rnd() < 0.5 ? '#2c2c34' : '#52525a', INSIDE + rnd() * (w - INSIDE), 196 + rnd() * 62, 1, 1);
    for (let k = 0; k < 40; k++) { const px = INSIDE + rnd() * (w - INSIDE), py = 204 + rnd() * 44, pw = 30 + rnd() * 60; for (let y = 0; y < 10; y += 4) for (let x = (y % 8) ? 3 : 0; x < pw; x += 6) { R(gb, rnd() < 0.5 ? '#48464a' : '#57555a', px + x, py + y, 5, 3); } }
    // wet from the fog: darker wheel ruts, moss in the cracks, puddles holding the moon
    for (const ry of [214, 240]) for (let x = INSIDE; x < w; x += 3) R(gb, 'rgba(20,20,26,0.3)', x, ry + Math.sin(x * 0.01) * 2, 3, 5);
    gb.strokeStyle = 'rgba(40,70,40,0.6)'; gb.lineWidth = 1;
    for (let k = 0; k < (w - INSIDE) / 50; k++) { let x = INSIDE + rnd() * (w - INSIDE), y = 198 + rnd() * 56; gb.beginPath(); gb.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 4 + rnd() * 10; y += (rnd() - 0.5) * 8; gb.lineTo(x, Math.max(198, Math.min(256, y))); } gb.stroke(); }
    for (let x = INSIDE + 200; x < w - 100; x += 260 + rnd() * 300) {
      const py = 216 + rnd() * 30, pw = 10 + rnd() * 14;
      gb.fillStyle = '#1a2032'; gb.beginPath(); gb.ellipse(x, py, pw, 2.5, 0, 0, 7); gb.fill();
      R(gb, 'rgba(150,170,210,0.45)', x - pw * 0.5, py - 1, pw * 0.6, 1); R(gb, 'rgba(220,226,210,0.6)', x + pw * 0.2, py, 3, 1);
    }
    for (let x = INSIDE; x < w; x += 2) { const v = Math.sin(x * 0.004) * 0.5 + 0.5; if (rnd() < 0.5) R(gb, `rgba(200,215,240,${0.04 + v * 0.07})`, x, 222 + Math.sin(x * 0.02) * 3, 2, 1 + rnd() * 2); }
    // granite curbing both sides of the lane, leaves drifted against it
    for (const cy of [194, 256]) { R(gb, '#5e5e66', INSIDE, cy, w - INSIDE, 3); R(gb, '#7e7e86', INSIDE, cy, w - INSIDE, 1); for (let x = INSIDE; x < w; x += 22 + Math.floor(rnd() * 10)) R(gb, '#44444a', x, cy, 1, 3); }
    for (let i = 0; i < (w - INSIDE) / 2; i++) { const top = rnd() < 0.5; R(gb, LEAF[Math.floor(rnd() * 4)], INSIDE + rnd() * (w - INSIDE), top ? 197 + rnd() * 4 : 251 + rnd() * 4, 2, 1); }
    gb.fillStyle = '#22382a'; gb.fillRect(INSIDE - 60, 258, w - INSIDE, H - 258);
    for (let i = 0; i < 900; i++) R(gb, rnd() < 0.5 ? '#1a2c20' : '#3a583e', INSIDE + rnd() * (w - INSIDE), 258 + rnd() * 12, 1, 2);
    for (let x = INSIDE + 40; x < w; x += 70 + rnd() * 90) { R(gb, '#3a3a40', x, 262, 14, 5); R(gb, '#6e6e76', x, 261, 14, 4); R(gb, '#52525a', x + 3, 262, 8, 1); } // flush markers in the front grass
    // fallen leaves
    for (let i = 0; i < 700; i++) R(gb, LEAF[Math.floor(rnd() * 4)], INSIDE + rnd() * (w - INSIDE), BASE_Y + rnd() * (H - BASE_Y), 2, 1);
    // lane name posts at the junctions
    for (const [px, nm] of [[INSIDE + 180, 'LAKE AVE'], [1680, 'SECTION 9'], [2560, 'SPRING PATH'], [3560, 'SECTION 14'], [4420, 'HILL RD']]) { const pw = nm.length > 8 ? 34 : 26, qx = px + 13 - pw / 2; lift(qx, qx + pw, () => { R(g, '#3a3a40', qx, 176, pw, 18); R(g, '#8a8a90', qx, 176, pw, 2); R(g, '#8a8a90', qx + 1, 178, pw - 2, 14); Y.signText(g, nm, qx + 1, 178, pw - 2, 14, { face: 'small', col: '#22222a' }); R(g, '#2a2a30', px + 12, 194, 2, 2); }); }
    // Butler St sidewalk + street outside, feathered into the cemetery lane past the gate
    { const oc = Y.mkCanvas(INSIDE + 60, H), o = oc.getContext('2d');
      R(o, '#56565e', 0, BASE_Y, (INSIDE + 60), CURB_Y - BASE_Y);
      for (let x = 0; x < (INSIDE + 60); x += 28) R(o, '#46464e', x, BASE_Y, 1, CURB_Y - BASE_Y);
      Y.BGU.sidewalkDetail(o, rnd, 0, (INSIDE + 60));
      const st = o.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#20222a'); st.addColorStop(1, '#2a2c36');
      o.fillStyle = st; o.fillRect(0, CURB_Y, (INSIDE + 60), H - CURB_Y);
      R(o, '#8a8a94', 0, CURB_Y, (INSIDE + 60), 2);
      Y.BGU.streetDetail(o, rnd, 0, (INSIDE + 60));
      for (let x = 0; x < GATE_X - 60; x += 36) R(o, '#8a8460', x, 232, 18, 1); // faded centre line on Butler
      for (let x = 0; x < GATE_X + 20; x += 3) if (rnd() < 0.35) R(o, LEAF[Math.floor(rnd() * 4)], x, CURB_Y + 2 + rnd() * 3, 2, 1);
      o.globalCompositeOperation = 'destination-out'; const fm = o.createLinearGradient(INSIDE - 60, 0, INSIDE + 60, 0); fm.addColorStop(0, 'rgba(0,0,0,0)'); fm.addColorStop(1, 'rgba(0,0,0,1)');
      o.fillStyle = fm; o.fillRect(INSIDE - 60, 0, 120, H); o.globalCompositeOperation = 'source-over';
      gb.drawImage(oc, 0, 0); }
    // the gateway threshold, and the cemetery drive curving out through it
    R(gb, '#5e5e58', GATE_X - 40, BASE_Y, 80, CURB_Y - BASE_Y); for (let x = GATE_X - 40; x < GATE_X + 40; x += 10) R(gb, '#4e4e48', x, BASE_Y, 1, CURB_Y - BASE_Y);
    R(gb, '#76766e', GATE_X - 40, BASE_Y, 80, 1);
    baseShadow(gb, 0, w, BASE_Y, 0.45);
    // moonlight: a faint cool wash from above on the whole near layer
    const lo = hill ? hill.maxY : 0, ml = g.createLinearGradient(0, 40, 0, BASE_Y + lo); ml.addColorStop(0, 'rgba(120,140,190,0.07)'); ml.addColorStop(1, 'rgba(120,140,190,0)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = ml; g.fillRect(0, 40 + (hill ? hill.top : 0), w, BASE_Y + lo - 40); g.globalCompositeOperation = 'source-over';
    if (hill) below(gb, w, H, SLOPE_EXT);
    hillBand(c, bc, hill); // the ground goes in behind everything standing on it
    NEAR_OWLS = OWLS;
    return c;
  }
  let NEAR_OWLS = [];

  // below the frame on the angled lanes: the grass bank keeps going, with flush markers and leaves (no repeated curb)
  function below(g, w, top, ext) {
    const rnd = Y.rng(588);
    const gr = g.createLinearGradient(0, top, 0, top + ext); gr.addColorStop(0, '#22382a'); gr.addColorStop(1, '#14221a');
    g.fillStyle = gr; g.fillRect(INSIDE - 60, top, w - INSIDE + 60, ext);
    for (let i = 0; i < w * ext / 40; i++) R(g, rnd() < 0.5 ? '#1a2c20' : '#2e4a34', INSIDE + rnd() * (w - INSIDE), top + rnd() * ext, 1, 2);
    for (let i = 0; i < w * ext / 400; i++) R(g, LEAF[Math.floor(rnd() * 4)], INSIDE + rnd() * (w - INSIDE), top + rnd() * ext, 2, 1);
    for (let x = INSIDE + 20; x < w; x += 50 + rnd() * 80) { const y = top + 8 + rnd() * (ext - 20); R(g, '#34343a', x, y + 1, 14, 5); R(g, '#5e5e66', x, y, 14, 4); }
    // outside the gate (flat, never seen sloped) just continue the street colour
    g.fillStyle = '#2a2c36'; g.fillRect(0, top, INSIDE - 60, ext);
  }

  // bats across the moon, votive and owl-eye flicker, moon glitter on the lake
  const VOTIVES = [1150, 1610, 2190, 3330, 3960, 4520];
  let HILL = null;
  function anim(g, cx, t, G) {
    // world-space pieces sit at their ground height on the hill, less the camera's (D41)
    const cy = HILL && G ? Math.round(G.camY || 0) : 0, hy = (x) => (HILL ? HILL.y(x) - cy : 0);
    g.save();
    for (let i = 0; i < VOTIVES.length; i++) { const x = VOTIVES[i] - cx; if (x < -20 || x > W + 20) continue; const vy = hy(VOTIVES[i]); g.save(); g.translate(0, vy); const f = 0.6 + 0.4 * Math.sin(t * 0.3 + i * 2) * Math.sin(t * 0.13 + i); R(g, '#8a1a1a', x - 2, BASE_Y - 6, 5, 6); R(g, '#ffd060', x, BASE_Y - 9 + (f > 0.8 ? -1 : 0), 1, 2); glow(g, x, BASE_Y - 6, 10 + f * 4, `rgba(255,180,90,${0.3 + f * 0.25})`); g.restore(); }
    for (let i = 0; i < NEAR_OWLS.length; i++) { const [ox, od] = NEAR_OWLS[i], x = ox - cx, ey = 61 + od - cy; if (x < -10 || x > W + 10) continue; if (((t + i * 97) % 260) < 8) continue; R(g, '#e8c040', x - 2, ey, 1, 1); R(g, '#e8c040', x + 1, ey, 1, 1); }
    g.restore();
    { const lx = LAKE0 + 330 - cx; if (lx > -30 && lx < W + 30) for (let k = 0; k < 6; k++) { const y = 149 + k * 3, sw = 4 + k * 1.5, ph = Math.sin(t * 0.06 + k * 1.9); R(g, `rgba(230,236,220,${0.32 - k * 0.04})`, Math.round(lx - sw / 2 + ph * 2), y, Math.round(sw), 1); } }
    for (let i = 0; i < 3; i++) {
      const ph = ((t * (0.6 + i * 0.15) + i * 300) % 900), x = ph - 60, y = 40 + Math.sin(ph * 0.05 + i) * 12 + i * 10;
      if (x < -10 || x > W + 10) continue;
      const fl = (t >> 2) % 2;
      g.fillStyle = '#05060c'; g.fillRect(x, y, 3, 2); g.fillRect(x - 4, y - (fl ? 2 : -1), 4, 1); g.fillRect(x + 3, y - (fl ? 2 : -1), 4, 1);
    }
  }
  // ground fog drifting in front of everything, and a few dark grass tufts right at the lens
  let FOG = null;
  function fogStrip() {
    if (FOG) return FOG;
    FOG = Y.mkCanvas(W * 2, 70); const g = FOG.getContext('2d'), rnd = Y.rng(577);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W * 2, y = 20 + rnd() * 40, rw = 30 + rnd() * 60, rh = 6 + rnd() * 8;
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rw); gr.addColorStop(0, 'rgba(190,205,230,0.15)'); gr.addColorStop(1, 'rgba(190,205,230,0)');
      g.save(); g.translate(x, y); g.scale(1, rh / rw); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rw, 0, 7); g.fill(); g.restore();
    }
    return FOG;
  }
  let TUFT = null;
  function tuft() {
    if (TUFT) return TUFT;
    TUFT = Y.mkCanvas(30, 16); const g = TUFT.getContext('2d'), rnd = Y.rng(579);
    for (let i = 0; i < 16; i++) { const x = 4 + rnd() * 22, h = 6 + rnd() * 10; g.strokeStyle = rnd() < 0.5 ? '#0a120c' : '#101a12'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 16); g.quadraticCurveTo(x + (rnd() - 0.5) * 4, 16 - h * 0.6, x + (rnd() - 0.5) * 8, 16 - h); g.stroke(); }
    return TUFT;
  }
  function fore(g, cx, t) {
    const f = fogStrip(), off = Math.round((cx * 1.1 + t * 0.25) % (W * 2));
    g.drawImage(f, -off, 196); g.drawImage(f, W * 2 - off, 196);
    const off2 = Math.round((cx * 0.6 + t * 0.12) % (W * 2));
    g.globalAlpha = 0.7; g.drawImage(f, -off2, 140); g.drawImage(f, W * 2 - off2, 140); g.globalAlpha = 1;
    const tf = tuft(), o3 = cx * 1.2;
    for (let wx = Math.floor((o3 + 0) / 370) * 370 - 370; wx < o3 + W + 40; wx += 370) { const sx = Math.round(wx - o3 + ((wx / 370) % 3) * 40); if (wx / 1.2 < INSIDE) continue; g.drawImage(tf, sx, 256); }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.cemetery = (o) => { const hill = (o && o.hill) || null; HILL = hill; return new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
    near: buildNear(hill), hill,
    anim, fore,
    grade: makeGrade({ top: 'rgba(20,30,80,0.2)', vig: 'rgba(0,4,20,0.5)' }),
  }); };
})(window.Y);
