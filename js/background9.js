'use strict';
// Stage 9 — Highland Park Reservoir at sunrise. In through the grand entrance with
// its tall granite columns and bronze figures, past the Italian garden fountain,
// around the reservoir promenade, to the old gatehouse where a black limousine waits.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5400;
  const { R, poly, glow, stoneTex, grime, winDetail, baseShadow, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.05, far: 0.14 };
  const GATE_X = 360, GARDEN0 = 760, GARDEN1 = 1780, RES0 = 1860, RES1 = 4760, HOUSE_X = 4790;
  const HZ = 116;

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, HZ);
    gr.addColorStop(0, '#22285a'); gr.addColorStop(0.35, '#6a4a8a'); gr.addColorStop(0.7, '#f08a78'); gr.addColorStop(1, '#ffe0a0');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(901);
    for (let i = 0; i < 20; i++) { g.globalAlpha = 0.3 + rnd() * 0.4; R(g, '#ffffff', rnd() * W, rnd() * 26, 1, 1); }
    g.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { // pink-lit morning clouds
      const x = rnd() * W, y = 20 + rnd() * 60, w = 40 + rnd() * 90;
      g.fillStyle = y > 50 ? 'rgba(255,190,150,0.65)' : 'rgba(200,140,180,0.55)'; g.beginPath(); g.ellipse(x, y, w, 3 + rnd() * 4, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,240,200,0.45)'; g.fillRect(x - w * 0.5, y + 2, w, 1);
    }
    return c;
  }
  const MORNP = ['#24381e', '#365228', '#6a7e3a', '#d8b860'];
  function canopy(g, rnd, x, y, r, cols) { // round, lumpy tree crown lit gold from the east
    if (r < 20) { for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, d = rnd() * r * 0.6; g.fillStyle = cols[0]; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r * (0.45 + rnd() * 0.3), 0, 7); g.fill(); }
      for (let k = 0; k < 6; k++) { const a = -0.6 + rnd() * 1.4 - 1.6, d = rnd() * r * 0.5; g.fillStyle = cols[1]; g.beginPath(); g.arc(x + r * 0.2 + Math.cos(a) * d, y - r * 0.2 + Math.sin(a) * d, r * (0.25 + rnd() * 0.2), 0, 7); g.fill(); } return; }
    const n = 6 + Math.floor(r / 8);
    for (let k = 0; k < n; k++) { const a = rnd() * 6.28, d = rnd() * r * 0.55; Y.BGU.foliage(g, rnd, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.65, r * (0.42 + rnd() * 0.2), MORNP); }
  }
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(911);
    const sx = 330 + Math.round(LEN * PAR.ridge / 2); // the sun, low over the far hills
    glow(g, sx, HZ - 12, 130, 'rgba(255,220,150,0.6)');
    g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(sx, HZ - 10, 14, 0, 7); g.fill();
    const hy = (x) => HZ - 14 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.05) * 2;
    g.fillStyle = '#8a5a7a'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 4) g.lineTo(x, hy(x)); g.lineTo(w, 200); g.fill();
    g.fillStyle = '#7a4a6a'; for (let x = 0; x < w; x += 6) { g.beginPath(); g.arc(x, hy(x) + 2, 3 + rnd() * 3, 0, 7); g.fill(); }
    return c;
  }
  function buildFar() { // the reservoir itself: far shore trees, the water, the gatehouse across
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(921);
    for (let x = 0; x < w; x += 10 + rnd() * 10) canopy(g, rnd, x, HZ - 2 - rnd() * 6, 8 + rnd() * 6, ['#3a4a3a', '#6a7a4a']);
    R(g, '#4a4a40', 0, HZ + 4, w, 3);
    const wg = g.createLinearGradient(0, HZ + 6, 0, 190); wg.addColorStop(0, '#f0b890'); wg.addColorStop(0.25, '#a888a8'); wg.addColorStop(1, '#3a5a7a');
    g.fillStyle = wg; g.fillRect(0, HZ + 6, w, H - HZ - 6);
    // the far shore reflected, broken up by the ripples
    for (let x = 0; x < w; x += 2) { const h = 6 + Math.sin(x * 0.07) * 3 + rnd() * 4; for (let y = 0; y < h; y += 2) R(g, `rgba(40,56,50,${0.45 - y * 0.03})`, x + Math.sin(y + x) * 1.5, HZ + 7 + y, 2, 1); }
    R(g, '#8a8276', 0, HZ + 2, w, 2); for (let x = 20; x < w; x += 60) { R(g, '#2a2a2e', x, HZ - 8, 1, 10); R(g, '#ffe0a0', x - 1, HZ - 10, 3, 2); } // the far promenade wall and its lamps
    for (let i = 0; i < 240; i++) R(g, `rgba(255,240,220,${0.15 + rnd() * 0.25})`, rnd() * w, HZ + 8 + rnd() * 60, 3 + rnd() * 10, 1);
    for (let i = 0; i < 360; i++) { const y = HZ + 20 + rnd() * 70; R(g, `rgba(30,50,80,${0.12 + rnd() * 0.12})`, rnd() * w, y, 4 + (y - HZ) * 0.15, 1); }
    for (let i = 0; i < 10; i++) { const x = rnd() * w, y = HZ + 30 + rnd() * 40; R(g, '#2a2a2a', x, y, 5, 2); R(g, '#2a4a2a', x + 4, y - 2, 2, 2); R(g, 'rgba(255,240,220,0.4)', x - 6, y + 2, 14, 1); } // mallards
    // the little pump house across the water
    const px = 520; R(g, '#a8988a', px, HZ - 16, 40, 20); poly(g, '#7a5a4a', [px - 3, HZ - 16, px + 43, HZ - 16, px + 20, HZ - 26]);
    R(g, '#ffd890', px + 6, HZ - 10, 5, 6); R(g, '#ffd890', px + 29, HZ - 10, 5, 6);
    return c;
  }
  function farAnim(g, lx, t) {
    // the fountain jet out in the middle of the reservoir
    const fx = lx + 300 + Math.round(LEN * PAR.far / 2), fy = HZ + 20;
    for (let i = 0; i < 14; i++) {
      const ph = ((t * 0.9 + i * 7) % 40) / 40, a = -Math.PI / 2 + (i - 7) * 0.05, v = 26;
      const x = fx + Math.cos(a) * v * ph * 1.4, y = fy + Math.sin(a) * v * ph * 2 + 30 * ph * ph;
      g.fillStyle = `rgba(255,250,240,${0.8 * (1 - ph)})`; g.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(fx, fy + 1, 7, 1.5, 0, 0, 7); g.fill();
    // sun path on the water
    const sx = lx + 330 + Math.round(LEN * PAR.far / 2) - Math.round(LEN * (PAR.far - PAR.ridge) / 2);
    for (let i = 0; i < 14; i++) { const y = HZ + 8 + i * 4, sw = 4 + i * 2, ph = Math.sin(t * 0.05 + i * 1.3); g.fillStyle = `rgba(255,240,190,${0.5 - i * 0.03})`; g.fillRect(Math.round(sx - sw / 2 + ph * 2), y, Math.round(sw * (0.6 + 0.4 * Math.abs(ph))), 1); }
    // geese heading out in a V
    const gx = ((t * 0.5) % (W + 200)) - 100, gy = 40;
    g.fillStyle = '#2a2a34';
    for (let k = 0; k < 7; k++) { const off = Math.ceil(k / 2) * (k % 2 ? 1 : -1), x = gx - Math.abs(off) * 7, y = gy + off * 4, fl = ((t >> 3) + k) % 2; g.fillRect(Math.round(x), Math.round(y), 3, 1); g.fillRect(Math.round(x) - 2, Math.round(y) - fl, 2, 1); g.fillRect(Math.round(x) + 3, Math.round(y) - fl, 2, 1); }
  }

  // ---------------------------------------------------------------- near
  function column(g, rnd, x, figure) { // tall granite column with a bronze figure on top
    stoneTex(g, rnd, x - 22, 140, 44, BASE_Y - 140, '#a8a094'); R(g, '#c8c0b4', x - 25, 136, 50, 5);
    const sh = g.createLinearGradient(x - 11, 0, x + 11, 0); sh.addColorStop(0, '#8a8478'); sh.addColorStop(0.4, '#d8d0c4'); sh.addColorStop(1, '#7a7468');
    g.fillStyle = sh; g.fillRect(x - 11, 62, 22, 74);
    for (let k = -8; k <= 8; k += 4) R(g, 'rgba(60,50,40,0.18)', x + k, 64, 1, 70);
    R(g, '#c8c0b4', x - 15, 56, 30, 7); R(g, '#a8a094', x - 13, 52, 26, 4);
    g.save(); g.translate(0, 26);
    // bronze, green with age
    const b = '#3a6a5a', bl = '#5a9a7a';
    R(g, b, x - 7, -2, 14, 28); R(g, bl, x - 6, 0, 3, 24);
    g.fillStyle = b; g.beginPath(); g.arc(x, -8, 6, 0, 7); g.fill();
    if (figure === 'L') { poly(g, b, [x + 5, 2, x + 18, -16, x + 21, -14, x + 8, 6]); poly(g, '#c8a040', [x + 18, -22, x + 24, -22, x + 21, -14]); } // raised torch
    else { poly(g, b, [x - 5, 2, x - 20, 10, x - 18, 14, x - 4, 8]); R(g, b, x - 26, 6, 10, 14); R(g, bl, x - 25, 8, 3, 10); } // holding a shield
    poly(g, b, [x - 9, 26, x + 9, 26, x + 7, 10, x - 7, 10]);
    glow(g, x + 6, 0, 40, 'rgba(255,200,140,0.3)');
    g.restore();
  }
  function gate(g, rnd, x) {
    for (const t of [-60, 60]) column(g, rnd, x + t, t < 0 ? 'L' : 'R');
    // wrought-iron gates swung open
    for (const s of [-1, 1]) {
      const gx = x + s * 36;
      for (let k = 0; k < 7; k++) { const xx = gx + s * k * 3; R(g, '#1a1a1e', xx, 104 + k, 1, BASE_Y - 104 - k); poly(g, '#1a1a1e', [xx - 1, 104 + k, xx + 2, 104 + k, xx + 0.5, 100 + k]); }
      R(g, '#1a1a1e', Math.min(gx, gx + s * 20), 112, 20, 1); R(g, '#1a1a1e', Math.min(gx, gx + s * 20), 150, 20, 1);
    }
    R(g, '#2a3a2a', x - 50, 120, 100, 14); R(g, '#c8a040', x - 49, 121, 98, 1); R(g, '#c8a040', x - 49, 132, 98, 1);
    Y.signText(g, 'HIGHLAND PARK', x - 50, 120, 100, 14, { face: 'serif', col: '#e8d080', max: 11 });
    // low stone walls with urns running off either side
    for (const [a, b2] of [[x - 360, x - 90], [x + 90, GARDEN0]]) {
      stoneTex(g, rnd, a, 146, b2 - a, BASE_Y - 146, '#9a9286'); R(g, '#b8b0a4', a, 143, b2 - a, 4);
      for (let u = a + 30; u < b2 - 10; u += 90) { poly(g, '#7a7468', [u - 7, 143, u + 7, 143, u + 9, 132, u - 9, 132]); R(g, '#8a8478', u - 10, 130, 20, 3); for (let k = 0; k < 5; k++) R(g, ['#e84060', '#f0c040', '#c040a0'][k % 3], u - 8 + k * 4, 126 + (k % 2) * 2, 3, 3); R(g, '#3a7a3a', u - 9, 129, 18, 2); }
    }
  }
  function italianGarden(g, rnd, x0, x1) {
    // clipped hedges, a pergola with vines, and a tiered fountain
    for (let x = x0; x < x1; x += 120) { R(g, '#2a5a32', x, 132, 110, BASE_Y - 132); R(g, '#3a7a40', x, 132, 110, 4); for (let i = 0; i < 60; i++) R(g, rnd() < 0.5 ? '#244e2c' : '#44844a', x + rnd() * 110, 136 + rnd() * (BASE_Y - 138), 2, 2); }
    const pg0 = x0 + 60, pg1 = x0 + 420;
    for (let x = pg0; x <= pg1; x += 60) { R(g, '#e8e0d0', x, 70, 8, BASE_Y - 70); R(g, '#c8c0b0', x + 6, 70, 2, BASE_Y - 70); }
    R(g, '#e8e0d0', pg0 - 6, 64, pg1 - pg0 + 20, 6); for (let x = pg0; x < pg1 + 8; x += 12) R(g, '#c8c0b0', x, 58, 3, 8);
    for (let i = 0; i < 160; i++) { const x = pg0 + rnd() * (pg1 - pg0 + 8); R(g, rnd() < 0.5 ? '#3a7a3a' : '#5a9a4a', x, 60 + rnd() * 16 + (rnd() < 0.2 ? rnd() * 40 : 0), 3, 2); if (rnd() < 0.15) R(g, '#c060c0', x, 66 + rnd() * 10, 2, 2); }
    const fx = x0 + 680; // the fountain
    R(g, '#b8b0a4', fx - 70, BASE_Y - 16, 140, 16); R(g, '#d8d0c4', fx - 72, BASE_Y - 18, 144, 3);
    R(g, '#6a9ab8', fx - 66, BASE_Y - 14, 132, 4);
    R(g, '#b8b0a4', fx - 8, BASE_Y - 56, 16, 40); R(g, '#d8d0c4', fx - 34, BASE_Y - 60, 68, 5); R(g, '#b8b0a4', fx - 30, BASE_Y - 55, 60, 3);
    R(g, '#b8b0a4', fx - 4, BASE_Y - 84, 8, 24); R(g, '#d8d0c4', fx - 18, BASE_Y - 88, 36, 4);
    g.fillStyle = '#b8b0a4'; g.beginPath(); g.arc(fx, BASE_Y - 92, 5, 0, 7); g.fill();
    // flower beds in front of the hedges
    for (let x = x0; x < x1; x += 4) R(g, ['#e84060', '#f0c040', '#ffffff', '#c040a0', '#ff8a30'][Math.floor(rnd() * 5)], x, BASE_Y - 6 + rnd() * 3, 3, 3);
    for (let x = x0; x < x1; x += 3) R(g, '#3a7a3a', x, BASE_Y - 3, 2, 3);
  }
  function promenade(g, rnd, x0, x1, plain) { // the reservoir railing: the water shows between the bars
    R(g, '#8a8276', x0, 160, x1 - x0, BASE_Y - 160); R(g, '#a8a094', x0, 158, x1 - x0, 3);
    for (let x = x0; x < x1; x += 5) R(g, 'rgba(60,50,40,0.18)', x, 162, 1, BASE_Y - 164);
    R(g, '#1e2420', x0, 128, x1 - x0, 3); R(g, '#3a443e', x0, 128, x1 - x0, 1); R(g, '#1e2420', x0, 152, x1 - x0, 2);
    for (let x = x0; x < x1; x += 7) { R(g, '#1e2420', x, 131, 1, 21); }
    for (let x = x0; x < x1; x += 70) { R(g, '#1e2420', x - 1, 122, 4, 36); g.fillStyle = '#1e2420'; g.beginPath(); g.arc(x + 1, 121, 3, 0, 7); g.fill(); }
    for (let x = x0 + 140; x < x1 - 20; x += 280) { stoneTex(g, rnd, x - 6, 118, 14, BASE_Y - 118, '#a8a094'); R(g, '#c8c0b4', x - 8, 114, 18, 5); R(g, '#8a8276', x - 7, 119, 16, 1); poly(g, '#b8b0a4', [x - 6, 114, x + 8, 114, x + 1, 108]); } // granite piers
    if (plain) return;
    const bench = (x) => { R(g, '#5a3a20', x, BASE_Y - 12, 40, 3); R(g, '#7a5432', x, BASE_Y - 12, 40, 1); R(g, '#5a3a20', x, BASE_Y - 22, 40, 3); R(g, '#7a5432', x, BASE_Y - 22, 40, 1); R(g, '#1a1a1e', x + 3, BASE_Y - 22, 2, 22); R(g, '#1a1a1e', x + 35, BASE_Y - 22, 2, 22); R(g, '#c8a040', x + 16, BASE_Y - 21, 8, 1); };
    const tree = (x, r) => { R(g, '#3a2a1e', x - 5, 60, 10, BASE_Y - 60); R(g, '#5a4030', x + 2, 64, 2, BASE_Y - 66); poly(g, '#3a2a1e', [x - 12, BASE_Y, x - 5, BASE_Y - 14, x + 5, BASE_Y - 14, x + 12, BASE_Y]); canopy(g, rnd, x, 44 + rnd() * 10, r, ['#2e4a2a', '#8a9a4a']); canopy(g, rnd, x + r * 0.6, 58, r * 0.6, ['#36522e', '#9aaa54']); };
    const FEATURES = ['overlook', 'tree', 'stairs', 'benches', 'tree', 'valve', 'tree', 'urns', 'tree', 'fountain', 'benches', 'tree'];
    for (let x = x0 + 60, i = 0; x < x1 - 200; x += 290, i++) {
      const f = FEATURES[i % FEATURES.length];
      if (f === 'overlook') { // a bowed-out stone balustrade over the water
        R(g, '#b8b0a4', x, 124, 150, 6); R(g, '#d8d0c4', x, 122, 150, 3); R(g, '#9a9286', x, 150, 150, 6);
        for (let k = x + 4; k < x + 146; k += 8) { R(g, '#c8c0b4', k, 130, 5, 20); R(g, '#a8a094', k + 3, 130, 2, 20); R(g, '#d8d0c4', k - 1, 138, 7, 3); }
        for (const ux of [x + 6, x + 144]) { R(g, '#8a8478', ux - 6, 110, 12, 12); R(g, '#9a9286', ux - 8, 108, 16, 3); for (let k = 0; k < 5; k++) R(g, ['#e84060', '#f0c040', '#c040a0'][k % 3], ux - 6 + k * 3, 104 + (k % 2) * 2, 3, 3); }
      } else if (f === 'tree') tree(x + 60 + rnd() * 80, 34 + rnd() * 10);
      else if (f === 'stairs') { // the gap in the railing where steps go down to the water's edge
        R(g, '#6a6258', x + 40, 128, 60, 32); for (let k = 0; k < 5; k++) { R(g, '#b8b0a4', x + 40 + k * 3, 132 + k * 6, 60 - k * 6, 3); R(g, '#8a8276', x + 40 + k * 3, 135 + k * 6, 60 - k * 6, 3); }
        R(g, '#1e2420', x + 38, 120, 3, 40); R(g, '#1e2420', x + 100, 120, 3, 40); R(g, '#1e2420', x + 44, 128, 52, 2);
        R(g, '#e8e0c8', x + 52, 112, 36, 10); Y.signText(g, 'NO ENTRY', x + 52, 112, 36, 10, { face: 'small', col: '#8a1a1a' });
      } else if (f === 'benches') { bench(x + 40); bench(x + 160); }
      else if (f === 'valve') { // a little stone valve house for the waterworks
        stoneTex(g, rnd, x + 50, 104, 64, BASE_Y - 104, '#c8bca8'); poly(g, '#7a5a4a', [x + 44, 106, x + 120, 106, x + 82, 88]); R(g, '#a89c88', x + 44, 104, 76, 3);
        R(g, '#2a3a2a', x + 72, 124, 20, BASE_Y - 124); R(g, '#c8a040', x + 88, 146, 2, 2); R(g, '#e8dcc8', x + 66, 110, 32, 9); Y.signText(g, 'VALVE 3', x + 66, 110, 32, 9, { face: 'serif', col: '#5a4a3a' });
      } else if (f === 'urns') { for (let k = 0; k < 3; k++) { const ux = x + 40 + k * 70; stoneTex(g, rnd, ux - 8, 136, 16, BASE_Y - 136, '#b8b0a4'); R(g, '#d8d0c4', ux - 10, 133, 20, 3); poly(g, '#8a8478', [ux - 7, 133, ux + 7, 133, ux + 10, 120, ux - 10, 120]); R(g, '#9a9286', ux - 11, 118, 22, 3); for (let j = 0; j < 7; j++) R(g, ['#e84060', '#f0c040', '#ffffff', '#c040a0'][j % 4], ux - 10 + j * 3, 112 + (j % 2) * 3, 3, 3); R(g, '#3a7a3a', ux - 11, 116, 22, 3); } }
      else if (f === 'fountain') { R(g, '#6a6e76', x + 80, BASE_Y - 30, 10, 30); R(g, '#8a8e96', x + 76, BASE_Y - 34, 18, 5); R(g, '#c8ccd2', x + 84, BASE_Y - 38, 3, 4); R(g, '#e8e0c8', x + 100, BASE_Y - 30, 30, 9); Y.signText(g, 'DRINK', x + 100, BASE_Y - 30, 30, 9, { face: 'small', col: '#2a4a6a' }); }
    }
    R(g, '#2a3a2a', x0 + 900, 104, 96, 16); R(g, '#e8e0c8', x0 + 901, 105, 94, 1); Y.signText(g, 'RESERVOIR NO. 1', x0 + 900, 106, 96, 14, { face: 'pixel', col: '#e8e0c8' }); R(g, '#2a2a2e', x0 + 947, 120, 2, 40);
    // clear of the lamp at RES0 + 1780
    R(g, '#2a2a2e', x0 + 1689, 97, 84, 25); R(g, '#e8e0c8', x0 + 1690, 98, 82, 23); Y.signText(g, 'NO SWIMMING', x0 + 1690, 99, 82, 10, { face: 'black', col: '#8a1a1a' }); Y.signText(g, 'NO FISHING', x0 + 1690, 109, 82, 10, { face: 'sans', col: '#2a2a2a' }); R(g, '#2a2a2e', x0 + 1730, 122, 2, 38);
  }
  function gatehouse(g, rnd, x) { // the old beaux-arts gatehouse at the reservoir's end
    stoneTex(g, rnd, x, 36, 360, BASE_Y - 36, '#c8bca8'); grime(g, x, 36, 360, BASE_Y - 36, 0.2);
    R(g, '#a89c88', x - 6, 30, 372, 8); R(g, '#d8ccb8', x - 6, 28, 372, 3);
    poly(g, '#b8ac98', [x + 110, 28, x + 250, 28, x + 180, 6]); R(g, '#d8ccb8', x + 100, 26, 160, 3);
    for (let k = 0; k < 6; k++) { R(g, '#e0d4c0', x + 24 + k * 60, 46, 10, BASE_Y - 58); R(g, '#a89c88', x + 32 + k * 60, 46, 2, BASE_Y - 58); R(g, '#d8ccb8', x + 20 + k * 60, 42, 18, 5); }
    for (let k = 0; k < 5; k++) { const wx = x + 44 + k * 60; R(g, '#3a2a20', wx - 2, 66, 30, 64); const lit = k % 2 === 0; R(g, lit ? '#ffe0a0' : '#2a2a3a', wx, 68, 26, 60); g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(wx + 13, 68, 15, Math.PI, 0); g.fill(); g.fillStyle = lit ? '#ffe0a0' : '#2a2a3a'; g.beginPath(); g.arc(wx + 13, 68, 13, Math.PI, 0); g.fill(); R(g, '#3a2a20', wx + 12, 56, 2, 72); R(g, '#3a2a20', wx, 96, 26, 2); }
    R(g, '#e8dcc8', x + 120, 34, 120, 12); Y.signText(g, 'GATE HOUSE  MDCCCLXXIX', x + 120, 34, 120, 12, { face: 'serif', col: '#5a4a3a' });
    for (let k = 0; k < 3; k++) R(g, '#b8ac98', x - 8 - k * 4, BASE_Y - 9 + k * 3, 376 + k * 8, 3);
  }
  const LIMO_X = HOUSE_X + 190; // the Old Man's getaway car: drawn live, so it can drive off
  Y.RESERVOIR_LIMO = { x: LIMO_X, door: 104 };
  function limo(g, x, doorOpen) { // a long black limousine, engine running
    const y = BASE_Y + 2;
    R(g, '#0e0e12', x, y - 22, 220, 16); R(g, '#1a1a22', x + 20, y - 34, 150, 13);
    poly(g, '#1a1a22', [x + 20, y - 34, x + 8, y - 22, x + 20, y - 22]); poly(g, '#1a1a22', [x + 170, y - 34, x + 190, y - 22, x + 170, y - 22]);
    for (let k = 0; k < 5; k++) R(g, '#2a2a3a', x + 26 + k * 29, y - 31, 24, 8);
    R(g, '#ffd890', x + 26 + 4 * 29, y - 31, 24, 8);
    R(g, '#c8ccd2', x, y - 14, 220, 1); R(g, '#c8ccd2', x + 210, y - 20, 10, 4); R(g, '#fff4c0', x + 214, y - 19, 6, 2);
    for (const wx of [x + 34, x + 180]) { g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(wx, y - 5, 7, 0, 7); g.fill(); g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(wx, y - 5, 3, 0, 7); g.fill(); }
    R(g, '#d0b060', x + 96, y - 20, 18, 3); // the family crest on the door
    if (doorOpen) { R(g, '#06060a', x + 92, y - 32, 26, 24); R(g, '#1a1a22', x + 118, y - 34, 6, 28); R(g, '#2a2a3a', x + 119, y - 31, 4, 8); R(g, '#5a2a2a', x + 94, y - 22, 22, 8); }
  }
  function lamp(g, x) { // Victorian park lantern
    R(g, '#1e2420', x - 1, 84, 3, BASE_Y + 8 - 84); R(g, '#1e2420', x - 4, BASE_Y + 4, 9, 6); R(g, '#1e2420', x - 3, 96, 7, 2);
    poly(g, '#1e2420', [x - 5, 84, x + 6, 84, x + 4, 72, x - 3, 72]); R(g, '#ffe6b0', x - 2, 75, 5, 8); poly(g, '#1e2420', [x - 6, 72, x + 7, 72, x + 0.5, 66]);
    glow(g, x, 79, 24, 'rgba(255,220,160,0.3)');
  }

  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(999);
    // big trees behind the entrance and the garden, lit gold on the east side
    for (let x = -20; x < GARDEN1 + 40; x += 70 + rnd() * 40) {
      if (Math.abs(x - GATE_X) < 120) continue;
      R(g, '#3a2a1e', x - 4, 60, 8, BASE_Y - 60);
      canopy(g, rnd, x, 50 + rnd() * 20, 34 + rnd() * 10, ['#2e4a2a', '#8a9a4a']);
    }
    gate(g, rnd, GATE_X);
    italianGarden(g, rnd, GARDEN0, GARDEN1);
    promenade(g, rnd, RES0, RES1);
    gatehouse(g, rnd, HOUSE_X);
    promenade(g, rnd, HOUSE_X + 370, w, true);
    for (let x = HOUSE_X + 450; x < w; x += 110) { R(g, '#3a2a1e', x - 3, 70, 6, 58); canopy(g, rnd, x, 60, 30, ['#2e4a2a', '#8a9a4a']); }
    for (const lx of [80, 640, 1240, 1720, RES0 + 100, RES0 + 520, RES0 + 940, RES0 + 1360, RES0 + 1780, RES0 + 2200, HOUSE_X + 390]) lamp(g, lx);
    // ---- ground: a lawn verge, then the brick-paved promenade
    const lv = g.createLinearGradient(0, BASE_Y, 0, CURB_Y); lv.addColorStop(0, '#3a6a32'); lv.addColorStop(1, '#4a7a3a');
    g.fillStyle = lv; g.fillRect(0, BASE_Y, w, CURB_Y - BASE_Y);
    for (let i = 0; i < 3000; i++) R(g, rnd() < 0.5 ? '#2e5a2a' : '#6a9a4a', rnd() * w, BASE_Y + rnd() * (CURB_Y - BASE_Y), 1, 2);
    for (let i = 0; i < 300; i++) R(g, 'rgba(255,255,255,0.5)', rnd() * w, BASE_Y + rnd() * (CURB_Y - BASE_Y), 1, 1); // dew
    const pv = g.createLinearGradient(0, CURB_Y, 0, H); pv.addColorStop(0, '#9a6a4a'); pv.addColorStop(1, '#b07a56');
    g.fillStyle = pv; g.fillRect(0, CURB_Y, w, H - CURB_Y);
    for (let y = CURB_Y + 2, r = 0; y < H; y += 5, r++) { R(g, 'rgba(60,30,20,0.35)', 0, y, w, 1); for (let x = (r % 2) * 6; x < w; x += 12) R(g, 'rgba(60,30,20,0.3)', x, y, 1, 5); }
    for (let i = 0; i < 1400; i++) R(g, rnd() < 0.5 ? 'rgba(200,140,100,0.5)' : 'rgba(90,50,30,0.4)', rnd() * w, CURB_Y + 2 + rnd() * (H - CURB_Y), 2, 1);
    R(g, '#b8b0a4', 0, CURB_Y, w, 3); R(g, '#8a8276', 0, CURB_Y + 3, w, 1);
    for (let x = RES0 + 200, k = 1; x < RES1; x += 600, k++) { R(g, 'rgba(255,255,255,0.75)', x, 232, 36, 9); Y.signText(g, (k / 4).toFixed(2).replace(/0$/, '') + ' MI', x, 232, 36, 9, { face: 'small', col: '#2a4a6a' }); }
    for (let i = 0; i < 260; i++) R(g, ['#c8702a', '#e8b040', '#a84a20'][i % 3], rnd() * w, CURB_Y + 4 + rnd() * (H - CURB_Y - 6), 2, 1);
    for (let i = 0; i < 8; i++) { const px = RES0 + 300 + i * 340 + rnd() * 100, py = 222 + rnd() * 30; g.fillStyle = 'rgba(60,40,40,0.3)'; g.beginPath(); g.ellipse(px, py, 18, 4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,200,170,0.35)'; g.beginPath(); g.ellipse(px, py, 15, 3, 0, 0, 7); g.fill(); } // puddles holding the sunrise
    // long morning shadows of the lamp posts and columns
    g.fillStyle = 'rgba(40,20,40,0.18)';
    for (const lx of [GATE_X - 60, GATE_X + 60]) poly(g, 'rgba(40,20,40,0.22)', [lx - 10, BASE_Y, lx + 10, BASE_Y, lx - 50, H, lx - 80, H]);
    baseShadow(g, 0, w, BASE_Y, 0.3);
    return c;
  }
  function anim(g, cx, t, G) {
    // the limo: idling at the gatehouse, or pulling away with the Old Man in it
    const E = G && G.escape, lx = Math.round(LIMO_X + (E ? E.dx : 0) - cx);
    if (lx > -240 && lx < W + 20) {
      limo(g, lx, E && E.door);
      const v = E ? E.v : 0;
      for (let i = 0; i < 4; i++) { // exhaust from the tailpipe at the back (left) end
        const ph = ((t * (1 + v * 0.3) + i * 12) % 48) / 48;
        g.fillStyle = `rgba(200,200,210,${(0.3 + v * 0.05) * (1 - ph)})`;
        g.beginPath(); g.arc(lx - 4 - ph * (10 + v * 14), BASE_Y - 6 - ph * 8, 2 + ph * 5, 0, 7); g.fill();
      }
    }
    // the garden fountain sprays
    const fx = GARDEN0 + 680 - cx;
    if (fx < -60 || fx > W + 60) return;
    for (let i = 0; i < 24; i++) {
      const ph = ((t + i * 5) % 34) / 34, dir = i % 2 ? 1 : -1, x = fx + dir * ph * (14 + (i % 3) * 6), y = BASE_Y - 96 - 10 * Math.sin(ph * Math.PI) + ph * 70 * ph;
      g.fillStyle = `rgba(220,240,255,${0.8 * (1 - ph * 0.6)})`; g.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    for (let i = 0; i < 6; i++) { const ph = ((t + i * 9) % 50) / 50; g.strokeStyle = `rgba(230,245,255,${0.5 * (1 - ph)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(fx + (i - 3) * 16, BASE_Y - 12, ph * 10, ph * 2, 0, 0, 7); g.stroke(); }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.reservoir = () => new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far, anim: farAnim }],
    near: buildNear(),
    escapeCar: Y.RESERVOIR_LIMO,
    anim,
    grade: makeGrade({ top: 'rgba(255,150,120,0.1)', bottom: 'rgba(255,200,120,0.08)', vig: 'rgba(40,10,30,0.28)' }),
  });
})(window.Y);
