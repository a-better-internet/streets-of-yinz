'use strict';
// Stage 4 — Bloomfield, Pittsburgh's Little Italy, at golden hour. Liberty Avenue's
// bakeries, pizza joints and social clubs under festival lights, poles striped
// green-white-red, the church, and the bocce courts where Bocce Vito holds court.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5000;
  const { R, poly, glow, windows, brickTex, stoneTex, grime, winDetail, poster, graffiti, baseShadow, shopper, bunting, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.08, far: 0.22, mid: 0.5 };
  const LIT = ['#ffe0a0', '#ffd080', '#fff0c8', '#ffc870'];
  const COURT_X = 4160; // the bocce club (boss arena)
  const TRI = ['#1e8a3a', '#f4f4f0', '#c82828'];

  // ---------------------------------------------------------------- sky: sunset
  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 180);
    gr.addColorStop(0, '#2a2a6a'); gr.addColorStop(0.35, '#6a4a8a'); gr.addColorStop(0.65, '#e07a6a'); gr.addColorStop(0.85, '#ffb070'); gr.addColorStop(1, '#ffe0a0');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    glow(g, 360, 120, 120, 'rgba(255,210,140,0.6)');
    g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(360, 120, 14, 0, 7); g.fill();
    const rnd = Y.rng(402);
    for (let i = 0; i < 8; i++) { // long sunset clouds
      const x = rnd() * W, y = 20 + rnd() * 80, w = 40 + rnd() * 90;
      g.fillStyle = y < 60 ? 'rgba(140,90,150,0.6)' : 'rgba(255,150,120,0.55)';
      g.beginPath(); g.ellipse(x, y, w / 2, 3 + rnd() * 3, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,220,170,0.5)'; g.fillRect(x - w * 0.3, y + 2, w * 0.6, 1);
    }
    for (let i = 0; i < 30; i++) { g.globalAlpha = rnd() * 0.6; R(g, '#ffffff', rnd() * W, rnd() * 30, 1, 1); }
    g.globalAlpha = 1;
    return c;
  }
  // ---------------------------------------------------------------- hills, the hospital tower, the big bridge over the ravine
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(411);
    const hy = (x) => 112 + Math.sin(x * 0.01) * 10 + Math.sin(x * 0.033) * 4;
    g.fillStyle = '#5a3a5a'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, hy(x));
    g.lineTo(w, 200); g.fill();
    for (let row = 0; row < 6; row++) for (let x = rnd() * 10; x < w; x += 8 + rnd() * 8) {
      const y = hy(x) + 6 + row * 12 + rnd() * 4;
      if (y > 186) continue;
      R(g, '#6a4a64', x, y, 7, 8); poly(g, '#4a2e4a', [x - 1, y, x + 8, y, x + 3.5, y - 4]);
      if (rnd() < 0.45) R(g, LIT[Math.floor(rnd() * 4)], x + 2, y + 3, 2, 2);
    }
    // hospital tower on the hill
    R(g, '#4a3a5a', 300, 56, 50, 140); R(g, '#3a2e4a', 335, 56, 15, 140); R(g, '#5a4a6a', 296, 52, 58, 6);
    windows(g, rnd, 303, 62, 30, 120, 3, 2, 2, 4, LIT, 'rgba(0,0,0,0)', 0.45);
    R(g, '#ff3030', 324, 46, 2, 2);
    const hz = g.createLinearGradient(0, 110, 0, 200); hz.addColorStop(0, 'rgba(255,170,120,0)'); hz.addColorStop(1, 'rgba(255,170,120,0.35)');
    g.fillStyle = hz; g.fillRect(0, 100, w, 100);
    return c;
  }
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(421);
    // the long steel truss bridge across the ravine, on tall piers
    const by = 96, bx0 = 60, bx1 = 760;
    for (let x = bx0 + 40; x < bx1; x += 110) { R(g, '#5a4a6a', x, by + 10, 10, 120); R(g, '#4a3a5a', x + 7, by + 10, 3, 120); for (let y = by + 20; y < 200; y += 14) R(g, '#4a3a5a', x - 2, y, 14, 2); }
    R(g, '#6a5a7a', bx0, by, bx1 - bx0, 4); R(g, '#4a3a5a', bx0, by + 10, bx1 - bx0, 3);
    g.strokeStyle = '#5a4a6a'; g.lineWidth = 1;
    for (let x = bx0; x < bx1; x += 10) { g.beginPath(); g.moveTo(x, by + 4); g.lineTo(x + 10, by + 10); g.moveTo(x + 10, by + 4); g.lineTo(x, by + 10); g.stroke(); }
    for (let x = bx0 + 8; x < bx1; x += 36) R(g, '#ffe8a0', x, by + 1, 1, 1);
    // church with a tall steeple
    const cx = 980;
    R(g, '#6a4a5a', cx, 96, 60, 104); poly(g, '#5a3a4a', [cx - 4, 96, cx + 64, 96, cx + 30, 76]);
    R(g, '#6a4a5a', cx + 22, 40, 16, 60); poly(g, '#5a3a4a', [cx + 20, 40, cx + 40, 40, cx + 30, 4]);
    R(g, '#e8d090', cx + 29.5, -2, 1, 8); R(g, '#e8d090', cx + 27, 1, 6, 1);
    g.fillStyle = '#ffd890'; g.beginPath(); g.arc(cx + 30, 116, 7, 0, 7); g.fill(); R(g, '#6a4a5a', cx + 29.5, 109, 1, 14); R(g, '#6a4a5a', cx + 23, 115.5, 14, 1);
    // rooftops
    for (let x = -10; x < w; x += 18 + rnd() * 20) {
      if (x > cx - 30 && x < cx + 80) continue;
      const bw = 18 + rnd() * 22, top = 128 + rnd() * 30, col = ['#7a4a4a', '#6a4a5a', '#8a5a4a'][Math.floor(rnd() * 3)];
      R(g, col, x, top, bw, 200 - top); poly(g, Y.shade(col, 0.75), [x - 1, top, x + bw + 1, top, x + bw / 2, top - 7]);
      windows(g, rnd, x + 3, top + 4, bw - 6, 40, 3, 3, 3, 5, LIT, 'rgba(0,0,0,0)', 0.4);
    }
    const hz = g.createLinearGradient(0, 120, 0, 200); hz.addColorStop(0, 'rgba(255,170,120,0)'); hz.addColorStop(1, 'rgba(255,170,120,0.3)');
    g.fillStyle = hz; g.fillRect(0, 110, w, 90);
    return c;
  }
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(433);
    const cols = ['#9a5a44', '#8a4a3a', '#c8a888', '#7a5a4a', '#b8b0a0', '#a86a4a'];
    let x = -20;
    while (x < w) {
      const bw = 30 + rnd() * 26, top = 64 + rnd() * 40, col = cols[Math.floor(rnd() * cols.length)];
      R(g, col, x, top, bw, 200 - top); poly(g, Y.shade(col, 0.7), [x - 2, top, x + bw + 2, top, x + bw / 2, top - 12]);
      R(g, Y.shade(col, 0.6), x + bw * 0.7, top - 14, 4, 8);
      windows(g, rnd, x + 4, top + 6, bw - 8, 70, 4, 6, 5, 7, LIT, Y.shade(col, 0.55), 0.45);
      x += bw + rnd() * 3;
    }
    // utility poles + sagging wires
    for (let px = 40; px < w; px += 140) { R(g, '#3a2a2a', px, 40, 3, 160); R(g, '#3a2a2a', px - 8, 46, 19, 2); }
    g.strokeStyle = 'rgba(30,20,30,0.6)'; g.lineWidth = 1;
    for (let px = 40; px + 140 < w; px += 140) for (const dy of [0, 4]) { g.beginPath(); g.moveTo(px - 6, 47 + dy); g.quadraticCurveTo(px + 70, 60 + dy, px + 134, 47 + dy); g.stroke(); }
    return c;
  }

  // ---------------------------------------------------------------- Liberty Ave storefronts
  const DISPLAY = {
    pizza(g, x, y, w, h) { for (let i = 4; i < w - 16; i += 22) { g.fillStyle = '#e8b040'; g.beginPath(); g.arc(x + i + 9, y + h - 9, 8, 0, 7); g.fill(); g.fillStyle = '#c83020'; for (let k = 0; k < 4; k++) g.fillRect(x + i + 5 + (k % 2) * 6, y + h - 13 + (k >> 1) * 6, 2, 2); } },
    bakery(g, x, y, w, h) { for (let i = 4; i < w - 8; i += 9) { R(g, '#d8a050', x + i, y + h - 10, 7, 4); R(g, '#f4e0b0', x + i + 1, y + h - 16, 5, 4); R(g, i % 2 ? '#e8a0b0' : '#a0d8a8', x + i + 2, y + h - 22, 4, 4); } },
    salumi(g, x, y, w, h) { for (let i = 6; i < w - 6; i += 8) { R(g, '#3a2a1a', x + i, y + 2, 1, 6); g.fillStyle = i % 16 ? '#8a2a22' : '#c8a060'; g.beginPath(); g.ellipse(x + i + 0.5, y + 14, 3, 7, 0, 0, 7); g.fill(); } R(g, '#f0e0c0', x + 4, y + h - 10, w - 8, 6); },
    barber(g, x, y, w, h) { R(g, '#6a4a3a', x + 6, y + h - 22, 14, 18); R(g, '#c02020', x + 8, y + h - 30, 10, 10); R(g, '#c8ccd2', x + w - 26, y + 6, 18, 22); },
    club(g, x, y, w, h) { R(g, '#3a2a20', x, y, w, h); for (let i = 8; i < w - 12; i += 20) { R(g, '#6a4a30', x + i, y + h - 14, 14, 3); R(g, '#e8e0d0', x + i + 2, y + h - 18, 4, 4); R(g, '#a02020', x + i + 8, y + h - 17, 3, 3); } },
    cafe(g, x, y, w, h) { for (let i = 6; i < w - 10; i += 16) { R(g, '#f4f0e8', x + i, y + h - 12, 8, 2); R(g, '#5a3a20', x + i + 2, y + h - 16, 4, 4); R(g, '#f4f0e8', x + i + 2, y + h - 16, 4, 1); } },
  };
  function storefront(g, rnd, x, w, o) {
    const top = o.top != null ? o.top : 24 + rnd() * 28, col = o.color;
    if (o.stone) stoneTex(g, rnd, x, top, w, BASE_Y - top, col); else brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    grime(g, x, top + (BASE_Y - top) * 0.5, w, (BASE_Y - top) * 0.5, 0.22);
    R(g, Y.shade(col, 0.55), x - 2, top, w + 4, 5); R(g, Y.shade(col, 1.25), x - 2, top + 5, w + 4, 1);
    for (let i = x; i < x + w; i += 5) R(g, Y.shade(col, 0.55), i, top + 6, 2, 2);
    for (let yy = top + 14; yy + 14 <= 92; yy += 20) for (let xx = x + 8; xx + 10 <= x + w - 6; xx += 17) {
      R(g, Y.shade(col, 1.3), xx - 1, yy - 2, 12, 2); R(g, Y.shade(col, 0.5), xx - 1, yy - 1, 12, 15);
      const lit = rnd() < 0.55, lc = LIT[Math.floor(rnd() * LIT.length)];
      R(g, lit ? lc : '#3a3050', xx, yy, 10, 14); winDetail(g, rnd, xx, yy, 10, 14, lit ? lc : null);
      R(g, Y.shade(col, 0.6), xx + 4.5, yy, 1, 14); R(g, Y.shade(col, 1.2), xx - 2, yy + 14, 14, 2);
      if (rnd() < 0.18) { R(g, '#3a2a20', xx - 2, yy + 15, 14, 3); for (let k = 0; k < 4; k++) R(g, ['#c82828', '#e84040', '#3a8a3a'][k % 3], xx - 1 + k * 3, yy + 13, 2, 2); } // window box geraniums
      if (rnd() < 0.12 && o.flags !== false) for (let k = 0; k < 3; k++) R(g, TRI[k], xx + 1 + k * 3, yy + 1, 3, 8); // a flag in the window
    }
    R(g, Y.shade(col, 0.6), x, 94, w, 4);
    R(g, o.signBg || '#1e5a30', x + 4, 98, w - 8, 14);
    R(g, Y.shade(o.signBg || '#1e5a30', 1.5), x + 4, 98, w - 8, 1); R(g, Y.shade(o.signBg || '#1e5a30', 0.6), x + 4, 111, w - 8, 1);
    Y.signText(g, o.sign, x + 4, 98, w - 8, 14, { face: o.font || Y.faceFor(o.sign, ['italic', 'serif', 'tall', 'sans', 'bold', 'black']), col: o.signFg || '#f4e8c0', max: 11 });
    if (o.neon) glow(g, x + w / 2, 105, w * 0.4, o.neon, 0.5);
    const ac = o.awning || [TRI[0], TRI[1], TRI[2]];
    for (let i = 0; i < w - 8; i += 6) poly(g, ac[(i / 6) % ac.length], [x + 4 + i, 114, x + 10 + i, 114, x + 11 + i, 124, x + 3 + i, 124]);
    for (let i = 0; i < w - 8; i += 6) R(g, Y.shade(ac[(i / 6) % ac.length], 0.7), x + 4 + i, 124, 6, 2);
    const gy = 127, gh = BASE_Y - gy - 6;
    R(g, '#2a2420', x + 4, gy, w - 8, gh + 6);
    const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#7a5a40'); gr.addColorStop(1, '#ffd8a0');
    g.fillStyle = gr; g.fillRect(x + 6, gy + 1, w - 12, gh);
    if (o.display) o.display(g, x + 6, gy + 1, w - 12, gh, rnd);
    g.globalAlpha = 0.18; poly(g, '#ffffff', [x + 10, gy + 1, x + 18, gy + 1, x + 8, gy + gh, x + 6, gy + gh]); g.globalAlpha = 1;
    R(g, '#2a2420', x + w / 2 - 1, gy, 2, gh); R(g, '#4a3a30', x + 4, BASE_Y - 5, w - 8, 5);
    glow(g, x + w / 2, BASE_Y - 8, w * 0.45, 'rgba(255,200,120,0.25)');
    if (rnd() < 0.5) poster(g, rnd, x + 2, 132);
  }
  // ---------------------------------------------------------------- Liberty Ave, refined (Bloomfield only; the
  // plain storefront() above stays as it was for the river towns that borrow it)
  // o: color, stone, paint (painted-brick colour), upper ('grid' | 'arch' | 'bay' | 'tri'), cornice ('bracket' |
  // 'corbel' | 'parapet'), year, sign, font, lower, signBg, signFg, signStyle ('board' | 'letters' | 'neon'),
  // awning, display, glass (gold-leaf words on the window), hang ('pole' | 'slice' | 'cake' | 'cup' | 'pig' | 'scissors')
  function shop(g, rnd, x, w, o) {
    const top = o.top != null ? o.top : 24 + Math.floor(rnd() * 22), col = o.color;
    if (o.stone) stoneTex(g, rnd, x, top, w, BASE_Y - top, col); else brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    if (o.paint) { // painted brick, flaking
      g.globalAlpha = 0.78; R(g, o.paint, x, top, w, BASE_Y - top); g.globalAlpha = 1;
      for (let i = 0; i < w * 0.6; i++) R(g, Y.shade(col, 0.9 + rnd() * 0.2), x + rnd() * w, top + 10 + rnd() * (BASE_Y - top - 20), 2 + rnd() * 3, 1 + (rnd() < 0.4));
    }
    const wc = o.paint || col;
    // cornice
    const cs = o.cornice || 'bracket';
    if (cs === 'bracket') {
      const cc = o.cc || '#4a3a30';
      R(g, cc, x - 3, top - 2, w + 6, 9); R(g, Y.lighten(cc, 0.18), x - 3, top - 2, w + 6, 1); R(g, Y.shade(cc, 0.6), x - 3, top + 6, w + 6, 1);
      for (let i = x + 1; i < x + w - 1; i += 4) R(g, Y.shade(cc, 0.72), i, top + 3, 2, 2);
      for (let bx = x - 1; bx < x + w; bx += Math.max(18, (w - 2) / Math.round(w / 26))) { R(g, cc, bx, top - 2, 4, 15); R(g, Y.shade(cc, 0.65), bx, top + 11, 4, 2); }
      if (o.year && top - 9 >= 32) { R(g, Y.lighten(cc, 0.1), x + w / 2 - 14, top - 9, 28, 8); Y.signText(g, o.year, x + w / 2 - 14, top - 9, 28, 8, { face: 'small', col: '#e8dcc0', pad: 1, padY: 0 }); }
    } else if (cs === 'corbel') {
      for (let k = 0; k < 3; k++) R(g, Y.shade(wc, 0.8 + k * 0.08), x - 3 + k, top - 3 + k * 3, w + 6 - k * 2, 3);
      for (let i = x + 2; i < x + w - 2; i += 6) R(g, Y.shade(wc, 0.6), i, top + 7, 3, 3);
      R(g, '#c8c0b0', x - 3, top - 5, w + 6, 2);
    } else { // stepped parapet with stone coping
      const mid = x + w / 2;
      poly(g, Y.shade(wc, 0.92), [x, top, x + w, top, x + w, top - 4, mid + 18, top - 4, mid + 18, top - 10, mid - 18, top - 10, mid - 18, top - 4, x, top - 4]);
      R(g, '#d8d0c0', x - 2, top - 6, mid - 18 - x + 3, 2); R(g, '#d8d0c0', mid + 17, top - 6, x + w + 2 - mid - 17, 2); R(g, '#d8d0c0', mid - 20, top - 12, 40, 2);
      R(g, '#d8d0c0', x, top + 4, w, 1);
    }
    // upper floors
    const up = o.upper || 'grid', trimC = o.stone || o.paint ? Y.shade(wc, 0.7) : '#d8ccb0';
    const win = (wx, wy, ww, wh, arch) => {
      R(g, Y.shade(wc, 0.5), wx - 1, wy - 1, ww + 2, wh + 2);
      const lit = rnd() < 0.5, lc = LIT[Math.floor(rnd() * LIT.length)];
      R(g, lit ? lc : '#3a3050', wx, wy, ww, wh); winDetail(g, rnd, wx, wy, ww, wh, lit ? lc : null);
      if (!lit) { g.globalAlpha = 0.35; R(g, '#ffd8a0', wx + 1, wy + 1, 2, wh - 2); g.globalAlpha = 1; } // sunset in the glass
      R(g, Y.shade(wc, 0.6), wx, wy + Math.floor(wh * 0.45), ww, 1);
      if (arch) { g.fillStyle = trimC; g.beginPath(); g.arc(wx + ww / 2, wy, ww / 2 + 2, Math.PI, 0); g.fill(); g.fillStyle = lit ? lc : '#3a3050'; g.beginPath(); g.arc(wx + ww / 2, wy, ww / 2 - 1, Math.PI, 0); g.fill(); R(g, Y.shade(trimC, 0.8), wx + ww / 2 - 1, wy - ww / 2 - 2, 3, 3); }
      else R(g, trimC, wx - 2, wy - 3, ww + 4, 2);
      R(g, Y.shade(trimC, 1.05), wx - 2, wy + wh, ww + 4, 2);
      if (rnd() < 0.16) { R(g, '#3a2a20', wx - 2, wy + wh + 1, ww + 4, 3); for (let k = 0; k < ww / 3; k++) R(g, ['#c82828', '#e84040', '#3a8a3a'][k % 3], wx - 1 + k * 3, wy + wh - 1, 2, 2); }
      else if (rnd() < 0.08) for (let k = 0; k < 3; k++) R(g, TRI[k], wx + ww / 2 - 4 + k * 3, wy + 2, 3, Math.min(8, wh - 3));
    };
    const rows = [];
    for (let yy = top + 16; yy + 14 <= 92; yy += 22) rows.push(yy);
    for (const yy of rows) {
      if (up === 'tri') { // one wide three-part window per floor, stone sill band
        const ww = w - 28; R(g, '#d8d0c0', x + 4, yy + 15, w - 8, 2);
        for (let k = 0; k < 3; k++) win(x + 14 + k * ww / 3 + 1, yy, ww / 3 - 3, 14, false);
      } else if (up === 'bay' && w >= 120) { // a pressed-metal oriel in the middle, plain windows either side
        win(x + 10, yy, 10, 14, false); win(x + w - 20, yy, 10, 14, false);
      } else {
        const n = Math.max(2, Math.floor((w - 12) / 18)), step = (w - 16 - 10) / (n - 1);
        for (let i = 0; i < n; i++) win(Math.round(x + 8 + i * step), yy, 10, 14, up === 'arch');
      }
    }
    if (up === 'bay' && w >= 120) {
      const bx = x + w / 2 - 26, by = rows[0] - 6, bh = rows[rows.length - 1] + 20 - by, bc = o.bayC || '#5a6a5a';
      R(g, Y.shade(bc, 0.6), bx - 2, by - 3, 56, 4); R(g, bc, bx, by, 52, bh); R(g, Y.shade(bc, 0.75), bx, by, 8, bh); R(g, Y.shade(bc, 0.75), bx + 44, by, 8, bh);
      for (const yy of rows) { win(bx + 2, yy, 4, 14, false); win(bx + 14, yy, 24, 14, false); win(bx + 46, yy, 4, 14, false); }
      poly(g, Y.shade(bc, 0.6), [bx, by + bh, bx + 52, by + bh, bx + 44, by + bh + 6, bx + 8, by + bh + 6]);
    }
    R(g, Y.shade(wc, 0.6), x, 94, w, 4);
    // the sign
    const sb = o.signBg || '#1e5a30', ss = o.signStyle || 'board', face = o.font || Y.faceFor(o.sign, ['italic', 'serif', 'tall', 'sans', 'bold', 'black']);
    if (ss === 'letters') { // raised letters straight on a stone band
      R(g, '#d8d0bc', x + 2, 98, w - 4, 15); R(g, '#efe8d8', x + 2, 98, w - 4, 1); R(g, '#a8a090', x + 2, 112, w - 4, 1);
      if (o.neon) glow(g, x + w / 2, 105, w * 0.4, o.neon, 0.5);
      Y.signText(g, o.sign, x + 4, 99, w - 8, 13, { face, col: o.signFg || '#3a2a1a', shadow: '#8a8270', max: 11, lower: o.lower });
    } else {
      R(g, Y.shade(sb, 0.5), x + 3, 97, w - 6, 16); R(g, sb, x + 4, 98, w - 8, 14);
      R(g, Y.shade(sb, 1.5), x + 4, 98, w - 8, 1); R(g, Y.shade(sb, 0.6), x + 4, 111, w - 8, 1);
      if (ss === 'neon') { g.strokeStyle = o.signFg; g.lineWidth = 1; g.strokeRect(x + 6.5, 99.5, w - 13, 11); }
      if (o.neon) glow(g, x + w / 2, 105, w * 0.4, o.neon, 0.5); // glow before the letters, so it never washes over them
      Y.signText(g, o.sign, x + 5, 98, w - 10, 14, { face, col: o.signFg || '#f4e8c0', max: 11, lower: o.lower, shadow: o.signShadow });
    }
    // awning (scalloped canvas, its shadow on the glass)
    const ac = o.awning || [TRI[0], TRI[1], TRI[2]];
    for (let i = 0; i < w - 8; i += 6) poly(g, ac[(i / 6) % ac.length], [x + 4 + i, 114, x + 10 + i, 114, x + 11 + i, 124, x + 3 + i, 124]);
    R(g, 'rgba(255,240,200,0.25)', x + 4, 114, w - 8, 1);
    for (let i = 0; i < w - 8; i += 6) { g.fillStyle = Y.shade(ac[(i / 6) % ac.length], 0.8); g.beginPath(); g.arc(x + 7 + i, 124, 3, 0, Math.PI); g.fill(); }
    R(g, Y.shade(ac[0], 0.45), x + 3, 113, 2, 12); R(g, Y.shade(ac[0], 0.45), x + w - 5, 113, 2, 12);
    // shop window + recessed door with a transom
    const gy = 127, gh = BASE_Y - gy - 12, doorR = o.doorLeft ? false : true, dw = 16;
    const dx = doorR ? x + w - 8 - dw : x + 8, wx0 = doorR ? x + 6 : x + 8 + dw + 4, wx1 = doorR ? dx - 4 : x + w - 6;
    R(g, '#2a2420', x + 4, gy - 1, w - 8, BASE_Y - gy + 1);
    const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#6a4a34'); gr.addColorStop(1, '#ffd8a0');
    g.fillStyle = gr; g.fillRect(wx0, gy + 1, wx1 - wx0, gh);
    if (o.display) o.display(g, wx0, gy + 1, wx1 - wx0, gh, rnd);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(wx0, gy + 1, wx1 - wx0, 4); // awning shade
    g.globalAlpha = 0.16; poly(g, '#ffffff', [wx0 + 6, gy + 1, wx0 + 14, gy + 1, wx0 + 4, gy + gh, wx0 + 1, gy + gh]); g.globalAlpha = 1;
    if (o.glass) { // gilt lettering on a dark valance across the top of the glass, so it reads against the lit window
      g.globalAlpha = 0.85; R(g, '#2a1a10', wx0, gy + 5, wx1 - wx0, 11); g.globalAlpha = 1;
      Y.signText(g, o.glass, wx0 + 4, gy + 5, wx1 - wx0 - 8, 11, { face: 'italic', col: '#f4d060', max: 9, lower: true });
    }
    // kickplate under the glass
    R(g, o.kick || '#5a3a28', x + 4, gy + gh + 1, w - 8, BASE_Y - gy - gh - 1); R(g, Y.lighten(o.kick || '#5a3a28', 0.15), x + 4, gy + gh + 1, w - 8, 1);
    for (let k = wx0 + 3; k < wx1 - 8; k += 14) R(g, Y.shade(o.kick || '#5a3a28', 0.75), k, gy + gh + 4, 10, 5);
    // door
    R(g, '#1a1410', dx - 1, gy - 1, dw + 2, BASE_Y - gy + 1);
    R(g, LIT[0], dx + 1, gy, dw - 2, 5); R(g, '#1a1410', dx + dw / 2 - 0.5, gy, 1, 5);
    R(g, o.doorC || '#5a3420', dx + 1, gy + 6, dw - 2, BASE_Y - gy - 6); R(g, '#ffe0a8', dx + 3, gy + 8, dw - 6, 14);
    R(g, '#c8a040', dx + (doorR ? 2 : dw - 4), gy + 25, 2, 2);
    R(g, '#8a8478', dx - 2, BASE_Y - 2, dw + 4, 2);
    glow(g, (wx0 + wx1) / 2, BASE_Y - 10, w * 0.45, 'rgba(255,200,120,0.25)');
    // something hung over the sidewalk on a bracket
    if (o.hang) hangSign(g, doorR ? x + w - 2 : x + 2, o.hang, doorR ? 1 : -1);
    if (rnd() < 0.4) poster(g, rnd, doorR ? x + 2 : x + w - 14, 134);
    // golden-hour wash, warmer toward the top
    const sun = g.createLinearGradient(0, top, 0, BASE_Y); sun.addColorStop(0, 'rgba(255,170,90,0.16)'); sun.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = sun; g.fillRect(x, top, w, BASE_Y - top);
    R(g, 'rgba(0,0,0,0.18)', x + w - 2, top, 2, BASE_Y - top); // party-wall shadow
  }
  function hangSign(g, x, kind, d) { // a bracket off the wall with a little shape sign hung from it
    if (kind !== 'pole') { g.save(); g.translate(0, -19); hangShape(g, x, kind, d); g.restore(); return; }
    hangShape(g, x, kind, d);
  }
  function hangShape(g, x, kind, d) {
    R(g, '#1a1a1a', x, 102, d * 14, 1); R(g, '#1a1a1a', x + d * 3, 99, 1, 4);
    const cx = x + d * 9;
    if (kind === 'pole') { // a barber pole on the wall instead
      R(g, '#c8ccd2', x + d * 4 - 3, 126, 7, 3); R(g, '#f4f4f0', x + d * 4 - 2, 129, 5, 22); R(g, '#c8ccd2', x + d * 4 - 3, 151, 7, 3);
      for (let k = 0; k < 6; k++) { R(g, k % 2 ? '#1e4a9a' : '#c82828', x + d * 4 - 2, 129 + k * 4, 5, 2); }
      g.globalAlpha = 0.5; R(g, '#ffffff', x + d * 4 - 1, 129, 1, 22); g.globalAlpha = 1;
      return;
    }
    R(g, '#1a1a1a', cx - 3, 103, 1, 3); R(g, '#1a1a1a', cx + 3, 103, 1, 3);
    if (kind === 'slice') { poly(g, '#c87830', [cx - 7, 106, cx + 7, 106, cx, 124]); poly(g, '#f0c040', [cx - 6, 108, cx + 6, 108, cx, 122]); R(g, '#c02020', cx - 2, 110, 2, 2); R(g, '#c02020', cx + 1, 114, 2, 2); }
    else if (kind === 'cake') { R(g, '#f4e8d8', cx - 6, 112, 12, 8); R(g, '#f4b0c0', cx - 6, 110, 12, 3); R(g, '#c02020', cx - 1, 107, 2, 3); R(g, '#c8a070', cx - 7, 120, 14, 2); }
    else if (kind === 'cup') { R(g, '#f4f0e8', cx - 5, 110, 10, 9); R(g, '#f4f0e8', cx + 5, 112, 3, 4); R(g, '#5a3a20', cx - 4, 110, 8, 2); R(g, '#e8e0d0', cx - 7, 119, 14, 2); g.globalAlpha = 0.5; R(g, '#ffffff', cx - 2, 105, 1, 3); R(g, '#ffffff', cx + 1, 104, 1, 3); g.globalAlpha = 1; }
    else if (kind === 'pig') { g.fillStyle = '#e8a0a0'; g.beginPath(); g.ellipse(cx, 113, 8, 5, 0, 0, 7); g.fill(); R(g, '#e8a0a0', cx - 6, 117, 2, 3); R(g, '#e8a0a0', cx + 4, 117, 2, 3); R(g, '#d88080', cx + 7, 111, 3, 3); R(g, '#3a2020', cx + 4, 111, 1, 1); }
    else if (kind === 'scissors') { R(g, '#1e3a5a', cx - 6, 106, 12, 16); R(g, '#e8e0c8', cx - 5, 107, 10, 14); g.strokeStyle = '#3a3a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 3, 109); g.lineTo(cx + 3, 117); g.moveTo(cx + 3, 109); g.lineTo(cx - 3, 117); g.stroke(); g.beginPath(); g.arc(cx - 3, 119, 1.5, 0, 7); g.arc(cx + 3, 119, 1.5, 0, 7); g.stroke(); }
    else if (kind === 'cone') { poly(g, '#d8a860', [cx - 5, 112, cx + 5, 112, cx, 124]); g.fillStyle = '#f4c0c8'; g.beginPath(); g.arc(cx - 2, 110, 4, 0, 7); g.fill(); g.fillStyle = '#a0d8c0'; g.beginPath(); g.arc(cx + 2, 108, 4, 0, 7); g.fill(); }
  }
  // more window displays for the refined row
  const DISPLAY2 = {
    glassblock(g, x, y, w, h) { // the social club: glass-block windows, nobody sees in
      R(g, '#8aa0a8', x, y, w, h);
      for (let yy = y; yy < y + h; yy += 6) for (let xx = x; xx < x + w; xx += 6) { R(g, '#c8d8d8', xx + 1, yy + 1, 4, 4); R(g, '#e8f0e8', xx + 1, yy + 1, 2, 1); }
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(255,200,120,0.1)'); gr.addColorStop(1, 'rgba(255,200,120,0.45)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    },
    tailor(g, x, y, w, h) {
      R(g, '#3a2a2a', x + 8, y + h - 4, 2, 4); R(g, '#c84a4a', x + 4, y + 6, 10, 18); R(g, '#a83a3a', x + 4, y + 6, 3, 18); g.fillStyle = '#3a2a2a'; g.beginPath(); g.arc(x + 9, y + 5, 2, 0, 7); g.fill(); // dress form
      for (let k = 0; k < 6; k++) R(g, ['#c02020', '#2040a0', '#e0c040', '#3a8a3a', '#f4f4f0', '#141414'][k], x + 22 + k * 5, y + h - 10, 3, 6);
      R(g, '#f4f0e0', x + w - 30, y + 6, 24, 14); R(g, '#c82828', x + w - 28, y + 9, 20, 1); R(g, '#c82828', x + w - 28, y + 13, 14, 1);
    },
    gelato(g, x, y, w, h) {
      R(g, '#e8e8f0', x + 2, y + h - 12, w - 4, 12); R(g, '#a8c8d0', x + 2, y + h - 14, w - 4, 2);
      for (let i = 4; i < w - 10; i += 10) { R(g, ['#f4c0c8', '#a0d8c0', '#f4e0a0', '#8a5a3a', '#f4f4f0', '#c8a0d8'][(i / 10 | 0) % 6], x + i, y + h - 18, 8, 6); }
    },
  };
  // the church's festa in its lot next door: tents, a prize wheel, a raffle car
  function festa(g, rnd, x0, x1) {
    R(g, '#6a6670', x0, 150, x1 - x0, BASE_Y - 150); // lot, seen over a low wall
    stoneTex(g, rnd, x0, 160, x1 - x0, BASE_Y - 160, '#a89a84'); R(g, '#c8bca4', x0, 159, x1 - x0, 2);
    const tents = [['ZEPPOLE', '#c82828', '#f4f4f0'], ['SAUSAGE', '#1e8a3a', '#f4f4f0'], ['BINGO', '#1e4a9a', '#f4e8c0']];
    const tw = (x1 - x0 - 20) / tents.length;
    tents.forEach(([name, c1, c2], i) => {
      const tx = x0 + 10 + i * tw, ww = tw - 8;
      R(g, '#d8d8d8', tx, 108, 2, 52); R(g, '#d8d8d8', tx + ww - 2, 108, 2, 52);
      poly(g, c1, [tx - 3, 100, tx + ww + 3, 100, tx + ww / 2, 86]);
      for (let k = 0; k < ww + 6; k += 12) poly(g, c2, [tx + ww / 2, 86, tx - 3 + k, 100, tx - 3 + Math.min(ww + 6, k + 6), 100]);
      R(g, c2, tx - 2, 104, ww + 4, 9); Y.signText(g, name, tx - 2, 104, ww + 4, 9, { face: 'pixel', col: c1, pad: 2, padY: 1 });
      R(g, 'rgba(0,0,0,0.3)', tx + 2, 113, ww - 4, 4);
      R(g, '#f4f0e0', tx + 2, 138, ww - 4, 4); R(g, c1, tx + 2, 142, ww - 4, 18); for (let k = tx + 4; k < tx + ww - 4; k += 6) R(g, Y.shade(c1, 0.8), k, 142, 3, 18);
      for (let k = 0; k < 3; k++) R(g, ['#f4e0b0', '#c89050', '#e8d8c0'][k], tx + 6 + k * 8, 134, 6, 4);
      glow(g, tx + ww / 2, 124, ww * 0.5, 'rgba(255,220,150,0.35)');
      R(g, '#fff0b0', tx + ww / 2 - 1, 113, 2, 3);
    });
    // prize wheel on a stand between the tents
    const wx = x0 + 10 + tw * 1 - 4, wy = 72;
    for (let i = 0; i < 12; i++) { g.fillStyle = ['#c82828', '#f4f4f0', '#1e8a3a', '#f0c040'][i % 4]; g.beginPath(); g.moveTo(wx, wy); g.arc(wx, wy, 11, i / 12 * 6.283, (i + 1) / 12 * 6.283); g.fill(); }
    g.strokeStyle = '#c8a040'; g.lineWidth = 1; g.beginPath(); g.arc(wx, wy, 11.5, 0, 7); g.stroke(); R(g, '#3a3a3a', wx - 1, wy - 1, 2, 2); R(g, '#3a3a3a', wx - 1, wy - 15, 2, 4); R(g, '#5a5a5a', wx - 1, wy + 11, 2, 160 - wy - 11); R(g, '#5a5a5a', wx - 6, 158, 12, 2);
    // string of pennants over the lot
    bunting(g, x0, x1, 84, TRI, 4);
  }
  function rowhouse(g, rnd, x, w, col) {
    const top = 34 + rnd() * 24;
    brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    poly(g, Y.shade(col, 0.5), [x - 2, top, x + w + 2, top, x + w / 2, top - 16]);
    R(g, Y.shade(col, 0.45), x - 3, top - 1, w + 6, 3);
    for (let yy = top + 10; yy + 16 <= 130; yy += 26) for (let xx = x + 7; xx + 11 <= x + w - 5; xx += 18) {
      R(g, '#e8e0d0', xx - 1, yy - 1, 13, 18); const lit = rnd() < 0.5, lc = LIT[Math.floor(rnd() * 4)];
      R(g, lit ? lc : '#3a3050', xx, yy, 11, 16); winDetail(g, rnd, xx, yy, 11, 16, lit ? lc : null); R(g, '#e8e0d0', xx + 5, yy, 1, 16);
    }
    // porch with columns + stoop
    R(g, '#e8e0d0', x + 2, 130, w - 4, 3); for (let k = x + 4; k < x + w - 2; k += (w - 8) / 3) R(g, '#e8e0d0', k, 133, 2, BASE_Y - 141);
    R(g, '#4a2a1a', x + w / 2 - 6, 140, 12, BASE_Y - 148); R(g, '#d8b060', x + w / 2 + 3, 152, 2, 2);
    for (let k = 0; k < 3; k++) R(g, '#9a9aa0', x + w / 2 - 10 - k * 2, BASE_Y - 8 + k * 3, 20 + k * 4, 3);
    R(g, '#1a1a1a', x + 2, 146, w - 4, 1); for (let k = x + 2; k < x + w - 2; k += 3) R(g, '#1a1a1a', k, 146, 1, 10);
    if (rnd() < 0.4) { R(g, '#5a5a62', x + 6, 152, 7, 9); R(g, '#e8e8f0', x + 6, 151, 7, 2); } // lawn chair on the porch
  }
  function stripedPole(g, x) { // utility pole painted in the colours of the old country
    for (let y = 60, k = 0; y < BASE_Y + 12; y += 8, k++) R(g, TRI[k % 3], x - 2, y, 5, 8);
    R(g, '#3a2a2a', x - 2, 30, 5, 30); R(g, '#3a2a2a', x - 12, 34, 25, 3);
    R(g, '#5a5a62', x - 10, 30, 3, 4); R(g, '#5a5a62', x + 8, 30, 3, 4);
  }
  function church(g, rnd, x) { // St. Rocco's: warm stone, rose window, stepped portal, a festa board
    const col = '#c4b090';
    stoneTex(g, rnd, x, 30, 240, BASE_Y - 30, col);
    for (const bx of [x - 4, x + 232]) { stoneTex(g, rnd, bx, 40, 12, BASE_Y - 40, Y.shade(col, 0.9)); for (let yy = 60; yy < BASE_Y; yy += 36) R(g, Y.shade(col, 1.12), bx - 1, yy, 14, 3); } // buttresses
    poly(g, Y.shade(col, 0.8), [x - 6, 32, x + 246, 32, x + 120, -10]);
    poly(g, Y.shade(col, 1.08), [x + 10, 30, x + 230, 30, x + 120, -2]);
    R(g, Y.shade(col, 0.7), x - 6, 30, 252, 3);
    // the name carved in the frieze
    R(g, Y.shade(col, 0.88), x + 70, 35, 100, 11); R(g, Y.shade(col, 1.15), x + 70, 45, 100, 1);
    Y.signText(g, 'ST. ROCCO', x + 72, 35, 96, 11, { face: 'serif', col: '#4a3a2a', shadow: '#e8dcc0', max: 10 });
    // rose window
    g.fillStyle = Y.shade(col, 0.75); g.beginPath(); g.arc(x + 120, 72, 24, 0, 7); g.fill();
    g.fillStyle = '#2a2440'; g.beginPath(); g.arc(x + 120, 72, 21, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = ['#c02040', '#2050c0', '#e0c040', '#30a050'][i % 4]; g.beginPath(); g.moveTo(x + 120, 72); g.arc(x + 120, 72, 19, a + 0.04, a + 0.46); g.fill(); }
    g.strokeStyle = Y.shade(col, 0.75); g.lineWidth = 1; for (const r of [8, 14]) { g.beginPath(); g.arc(x + 120, 72, r, 0, 7); g.stroke(); }
    g.fillStyle = col; g.beginPath(); g.arc(x + 120, 72, 5, 0, 7); g.fill();
    glow(g, x + 120, 72, 40, 'rgba(255,200,120,0.3)');
    // tall lancet windows, stained glass
    for (const dx of [22, 196]) {
      const wx = x + dx;
      R(g, Y.shade(col, 0.75), wx - 2, 58, 26, 54); g.fillStyle = Y.shade(col, 0.75); g.beginPath(); g.arc(wx + 11, 58, 13, Math.PI, 0); g.fill();
      R(g, '#2a2440', wx, 58, 22, 52); g.fillStyle = '#2a2440'; g.beginPath(); g.arc(wx + 11, 58, 11, Math.PI, 0); g.fill();
      for (let yy = 50; yy < 108; yy += 6) for (let xx = 0; xx < 22; xx += 5) { const c = ['#e0a040', '#c03040', '#3060b0', '#40a060', '#f0d070'][(xx + yy * 3) % 5]; if (yy >= 58 || Math.abs(xx + 2 - 11) < Math.sqrt(Math.max(0, 100 - (58 - yy) * (58 - yy)))) R(g, c, wx + xx + 1, yy, 4, 5); }
      R(g, Y.shade(col, 0.75), wx + 10, 50, 2, 60); R(g, Y.shade(col, 0.75), wx, 84, 22, 2);
      R(g, Y.shade(col, 1.12), wx - 3, 110, 28, 3);
      glow(g, wx + 11, 84, 22, 'rgba(255,200,120,0.25)');
    }
    // the portal: stepped arches round a big wooden door
    for (let k = 3; k >= 0; k--) { g.fillStyle = Y.shade(col, 0.7 + k * 0.08); g.beginPath(); g.arc(x + 120, 118, 21 + k * 4, Math.PI, 0); g.fill(); R(g, Y.shade(col, 0.7 + k * 0.08), x + 99 - k * 4, 118, 42 + k * 8, BASE_Y - 128); }
    R(g, '#4a2a16', x + 101, 118, 38, BASE_Y - 128); g.fillStyle = '#4a2a16'; g.beginPath(); g.arc(x + 120, 118, 19, Math.PI, 0); g.fill();
    for (let yy = 104; yy < BASE_Y - 10; yy += 4) R(g, '#3a2010', x + 101, yy, 38, 1);
    R(g, '#2a1408', x + 119, 100, 2, BASE_Y - 110); for (const hx of [x + 104, x + 128]) for (const hy of [120, 146]) R(g, '#1a1a1a', hx, hy, 8, 2);
    R(g, '#c8a040', x + 114, 134, 3, 3); R(g, '#c8a040', x + 123, 134, 3, 3);
    // side doors
    for (const sx of [x + 54, x + 166]) { g.fillStyle = Y.shade(col, 0.7); g.beginPath(); g.arc(sx + 10, 132, 12, Math.PI, 0); g.fill(); R(g, Y.shade(col, 0.7), sx - 2, 132, 24, BASE_Y - 142); R(g, '#4a2a16', sx, 132, 20, BASE_Y - 142); g.fillStyle = '#4a2a16'; g.beginPath(); g.arc(sx + 10, 132, 10, Math.PI, 0); g.fill(); R(g, '#2a1408', sx + 9.5, 124, 1, BASE_Y - 134); }
    // steps across the front, lamps either side
    for (let k = 0; k < 4; k++) { R(g, Y.shade('#b0a890', 1 - k * 0.04), x + 40 - k * 6, BASE_Y - 10 + k * 3, 160 + k * 12, 3); R(g, '#d8d0b8', x + 40 - k * 6, BASE_Y - 10 + k * 3, 160 + k * 12, 1); }
    for (const lx of [x + 86, x + 152]) { R(g, '#2a2a2a', lx, 120, 2, 40); R(g, '#2a2a2a', lx - 3, 112, 8, 2); R(g, '#ffe8a0', lx - 2, 114, 6, 6); glow(g, lx + 1, 117, 16, 'rgba(255,220,150,0.5)'); }
    // parish board on posts by the steps
    R(g, '#3a2a1a', x + 6, 128, 2, 34); R(g, '#3a2a1a', x + 44, 128, 2, 34);
    R(g, '#1e3a2a', x + 4, 120, 44, 24); R(g, '#c8a040', x + 4, 120, 44, 1);
    Y.signText(g, 'FESTA SAT', x + 4, 122, 44, 9, { face: 'condensed', col: '#f4e8c0', pad: 2, padY: 1 });
    Y.signText(g, 'YINZ COME', x + 4, 132, 44, 9, { face: 'condensed', col: '#f0c040', pad: 2, padY: 1 });
    // the bell tower up top (mostly above the HUD line)
    stoneTex(g, rnd, x + 100, -30, 40, 64, Y.shade(col, 0.95));
    poly(g, Y.shade(col, 0.7), [x + 98, -30, x + 142, -30, x + 120, -80]);
    g.fillStyle = '#2a2440'; g.beginPath(); g.arc(x + 120, 8, 7, Math.PI, 0); g.fill(); R(g, '#2a2440', x + 113, 8, 14, 12); for (let k = 0; k < 4; k++) R(g, Y.shade(col, 0.8), x + 113, 10 + k * 3, 14, 1);
    glow(g, x + 120, 110, 120, 'rgba(255,190,110,0.12)');
  }
  function bocceCourt(g, rnd, x0, x1) {
    // the clubhouse: two-storey brick with arched windows, the club's sign, card tables out front
    const cw = 380, col = '#a86a4a';
    brickTex(g, rnd, x0, 40, cw, BASE_Y - 40, col);
    R(g, '#4a3a30', x0 - 3, 36, cw + 6, 8); R(g, '#6a5a4a', x0 - 3, 36, cw + 6, 1); for (let i = x0; i < x0 + cw; i += 4) R(g, '#3a2a20', i, 41, 2, 2);
    for (let bx = x0; bx < x0 + cw; bx += 47) { R(g, '#4a3a30', bx, 36, 4, 14); }
    for (let wx = x0 + 22; wx < x0 + cw - 20; wx += 46) {
      R(g, '#e0d4bc', wx - 2, 58, 18, 26); g.fillStyle = '#e0d4bc'; g.beginPath(); g.arc(wx + 7, 58, 9, Math.PI, 0); g.fill();
      const lit = rnd() < 0.6, lc = LIT[Math.floor(rnd() * 4)];
      R(g, lit ? lc : '#3a3050', wx, 58, 14, 24); g.fillStyle = lit ? lc : '#3a3050'; g.beginPath(); g.arc(wx + 7, 58, 7, Math.PI, 0); g.fill();
      winDetail(g, rnd, wx, 58, 14, 24, lit ? lc : null); R(g, '#e0d4bc', wx + 6.5, 50, 1, 32);
    }
    glow(g, x0 + cw / 2, 100, 160, 'rgba(255,220,150,0.18)'); // the lamps' wash first, the sign over it
    R(g, '#1e5a30', x0 + 20, 92, cw - 40, 18); R(g, '#c8a040', x0 + 20, 92, cw - 40, 1); R(g, '#c8a040', x0 + 20, 109, cw - 40, 1);
    Y.signText(g, 'BLOOMFIELD BOCCE CLUB', x0 + 24, 93, cw - 48, 16, { face: 'serif', col: '#f4e8c0', shadow: '#0a2a14', max: 13 });
    for (let k = 0; k < 3; k++) R(g, TRI[k], x0 + 20 + k * (cw - 40) / 3, 111, (cw - 40) / 3, 3);
    // ground floor: big windows with cafe curtains, the door, MEMBERS & GUESTS
    for (const wx of [x0 + 20, x0 + 110, x0 + 250]) {
      R(g, '#3a2a20', wx - 2, 122, 74, 38); R(g, '#ffd8a0', wx, 124, 70, 34);
      R(g, '#f4f0e8', wx, 140, 70, 18); for (let k = wx; k < wx + 70; k += 4) R(g, '#e0d8c8', k, 140, 1, 18); R(g, '#c8a040', wx, 139, 70, 1);
      R(g, '#3a2a20', wx + 34, 124, 2, 34);
      for (let k = 0; k < 3; k++) { const sx = wx + 8 + k * 22; R(g, '#3a2a28', sx, 128, 6, 12); g.fillStyle = '#3a2a28'; g.beginPath(); g.arc(sx + 3, 127, 3, 0, 7); g.fill(); } // members inside
    }
    const dx = x0 + 196;
    R(g, '#2a1a10', dx - 2, 118, 36, BASE_Y - 118); R(g, LIT[0], dx, 120, 32, 6); R(g, '#5a2a1a', dx, 128, 32, BASE_Y - 128); R(g, '#ffe0a8', dx + 4, 132, 10, 16); R(g, '#ffe0a8', dx + 18, 132, 10, 16); R(g, '#2a1a10', dx + 15.5, 128, 1, BASE_Y - 128);
    R(g, '#f4f0e0', dx, 150, 32, 8); Y.signText(g, 'MEMBERS', dx, 150, 32, 8, { face: 'small', col: '#1e5a30', pad: 2, padY: 1 });
    glow(g, dx + 16, 122, 30, 'rgba(255,220,150,0.4)');
    // the courts' back wall: low stucco with an arbor of grapes over it
    const wx0 = x0 + cw;
    R(g, '#d8c0a0', wx0, 112, x1 - wx0, BASE_Y - 112); R(g, '#c8ac88', wx0, 150, x1 - wx0, BASE_Y - 150);
    for (let i = 0; i < (x1 - wx0) * 0.6; i++) R(g, rnd() < 0.5 ? '#ccb490' : '#e4d0b0', wx0 + rnd() * (x1 - wx0), 114 + rnd() * 54, 2, 1);
    for (let i = 0; i < (x1 - wx0) / 90; i++) { const px = wx0 + rnd() * (x1 - wx0), py = 120 + rnd() * 36; brickTex(g, rnd, px, py, 10 + rnd() * 10, 5 + rnd() * 5, '#a86a4a'); } // stucco fallen off
    R(g, '#a85a3a', wx0, 108, x1 - wx0, 4); for (let x = wx0; x < x1; x += 6) { R(g, '#c8704a', x, 108, 4, 2); R(g, '#7a3a2a', x + 5, 108, 1, 4); } // clay tile coping
    R(g, 'rgba(0,0,0,0.2)', wx0, 112, x1 - wx0, 3);
    // panels on the wall between the arbor posts
    const P = 130, posts = [];
    for (let px = wx0 + 10; px < x1; px += P) posts.push(px);
    const panel = (k, px) => {
      const ax = px + 14, aw = P - 28;
      if (k === 0) { // painted map of the old country
        R(g, '#f0e4c8', ax - 2, 116, aw + 4, 42); R(g, '#5a9ad0', ax, 118, aw, 38);
        poly(g, '#3a8a3a', [ax + 30, 120, ax + 46, 122, ax + 50, 130, ax + 60, 138, ax + 70, 142, ax + 76, 148, ax + 72, 150, ax + 66, 146, ax + 62, 150, ax + 56, 144, ax + 46, 136, ax + 38, 128, ax + 30, 126]);
        poly(g, '#3a8a3a', [ax + 54, 152, ax + 66, 152, ax + 60, 156]); poly(g, '#3a8a3a', [ax + 22, 134, ax + 28, 134, ax + 28, 144, ax + 22, 144]);
        Y.signText(g, 'ITALIA', ax + 2, 146, 40, 9, { face: 'italic', col: '#f4f4f0', max: 8, padY: 1 }); // bottom left, clear of the boot
      } else if (k === 1) { // the scoreboard
        R(g, '#5a3a20', ax + 6, 114, aw - 12, 40); R(g, '#1e2a22', ax + 8, 116, aw - 16, 36);
        Y.signText(g, 'ROSSI', ax + 10, 118, (aw - 20) / 2, 9, { face: 'small', col: '#ff9080', pad: 0, padY: 0 }); Y.signText(g, 'VERDI', ax + 10 + (aw - 20) / 2, 118, (aw - 20) / 2, 9, { face: 'small', col: '#90e090', pad: 0, padY: 0 });
        Y.signText(g, '9', ax + 10, 130, (aw - 20) / 2, 16, { face: 'bold', col: '#f4f4f0', max: 14 }); Y.signText(g, '11', ax + 10 + (aw - 20) / 2, 130, (aw - 20) / 2, 16, { face: 'bold', col: '#f4f4f0', max: 14 });
        R(g, '#f4f4f0', ax + aw / 2 - 0.5, 128, 1, 20);
      } else if (k === 2) { // house rules
        R(g, '#f4f0e0', ax + 8, 118, aw - 16, 30); R(g, '#1e5a30', ax + 8, 118, aw - 16, 7);
        Y.signText(g, 'COURT RULES', ax + 9, 118, aw - 18, 7, { face: 'small', col: '#f4f4f0', pad: 1, padY: 0 });
        Y.signText(g, 'NO JAGOFFS', ax + 9, 127, aw - 18, 9, { face: 'small', col: '#c82828', pad: 1, padY: 0 });
        Y.signText(g, 'RAKE AFTER', ax + 9, 137, aw - 18, 9, { face: 'small', col: '#3a2a1a', pad: 1, padY: 0 });
      } else if (k === 3) { // a shrine with candles
        R(g, '#5a8ad0', ax + aw / 2 - 12, 118, 24, 30); g.fillStyle = '#5a8ad0'; g.beginPath(); g.arc(ax + aw / 2, 118, 12, Math.PI, 0); g.fill();
        R(g, '#f4f4f0', ax + aw / 2 - 2, 120, 4, 20); g.fillStyle = '#f4f4f0'; g.beginPath(); g.arc(ax + aw / 2, 118, 2.5, 0, 7); g.fill();
        for (let c = 0; c < 4; c++) { R(g, '#c82828', ax + aw / 2 - 14 + c * 8, 150, 4, 6); R(g, '#ffe080', ax + aw / 2 - 13 + c * 8, 148, 2, 2); }
        glow(g, ax + aw / 2, 150, 20, 'rgba(255,200,100,0.45)');
      } else { // a trellis with tomato plants
        for (let t = 0; t < 4; t++) { R(g, '#6a4a2a', ax + 10 + t * 22, 120, 1, 36); for (let l = 0; l < 6; l++) R(g, l % 2 ? '#3a7a3a' : '#2a6a2a', ax + 7 + t * 22 + (l % 2) * 3, 124 + l * 5, 5, 3); R(g, '#c82828', ax + 12 + t * 22, 138, 3, 3); }
      }
    };
    const SEQ = [0, -1, 1, 2, -1, 3, -1, 4]; // the rules sit inside the camera's reach (x 5000)
    posts.forEach((px, k) => {
      if (px + P >= x1) return;
      const kind = SEQ[k % SEQ.length];
      if (kind >= 0) { panel(kind, px); return; }
      // a bench with two old-timers in flat caps, one with his espresso
      const bx = px + 34;
      R(g, '#6a4a2a', bx, BASE_Y - 12, 60, 3); R(g, '#4a3018', bx + 2, BASE_Y - 9, 2, 9); R(g, '#4a3018', bx + 56, BASE_Y - 9, 2, 9); R(g, '#6a4a2a', bx, BASE_Y - 22, 60, 2); R(g, '#4a3018', bx + 2, BASE_Y - 22, 2, 10); R(g, '#4a3018', bx + 56, BASE_Y - 22, 2, 10);
      for (let s2 = 0; s2 < 2; s2++) { const ox = bx + 14 + s2 * 30, cc = ['#5a5a6a', '#6a4a3a', '#3a4a5a'][(k + s2) % 3];
        R(g, '#3a3a40', ox - 3, BASE_Y - 12, 8, 3); R(g, '#3a3a40', ox + 3, BASE_Y - 10, 2, 9); R(g, cc, ox - 4, BASE_Y - 28, 10, 16); R(g, '#e0b090', ox - 1, BASE_Y - 33, 5, 5); R(g, '#4a4a4a', ox - 2, BASE_Y - 35, 7, 2); R(g, '#4a4a4a', ox + 3, BASE_Y - 34, 3, 1);
        if (s2) R(g, '#f4f0e8', ox + 7, BASE_Y - 19, 3, 3); else R(g, '#c8a070', ox + 6, BASE_Y - 22, 2, 8); } // espresso cup, a cane
    });
    // arbor: posts, beams, vines and grapes, the string lights' glow under it
    for (const px of posts) { R(g, '#6a4a2a', px, 86, 4, BASE_Y - 86); R(g, '#8a6a3a', px, 86, 1, BASE_Y - 86); }
    R(g, '#6a4a2a', wx0, 84, x1 - wx0, 4); R(g, '#8a6a3a', wx0, 84, x1 - wx0, 1);
    for (let x = wx0; x < x1; x += 3) { const h = 4 + (Math.sin(x * 0.21) + Math.sin(x * 0.07) + 2) * 3; R(g, rnd() < 0.5 ? '#3a7a3a' : '#2a6a2a', x, 86, 4, h); if (rnd() < 0.5) R(g, '#5a9a4a', x + 1, 86 + h - 3, 2, 2); if (rnd() < 0.1) { R(g, '#5a2a6a', x, 88 + h, 3, 4); R(g, '#7a4a8a', x, 88 + h, 1, 1); } }
    for (let x = wx0 + 20; x < x1; x += 34) { R(g, '#fff0b0', x, 90, 2, 3); glow(g, x + 1, 92, 10, 'rgba(255,220,140,0.5)'); }
    // flagpole between the clubhouse and the courts
    const fx = wx0 + 4; R(g, '#c8ccd2', fx, 20, 2, BASE_Y - 20); R(g, '#e8d070', fx - 1, 18, 4, 3);
    for (let k = 0; k < 3; k++) R(g, TRI[k], fx + 2 + k * 8, 30, 8, 16);
  }
  function crossStreet(g, rnd, x, w, name) {
    R(g, 'rgba(20,10,30,0.3)', x, 40, w, BASE_Y - 40);
    const sw = Y.signMeasure(name, 'pixel').w + 8; // street sign sized to its name
    R(g, '#4a4a52', x + w / 2, 84, 2, BASE_Y - 84);
    R(g, '#1e6a3a', Math.round(x + w / 2 - sw / 2), 84, sw, 10); Y.signText(g, name, Math.round(x + w / 2 - sw / 2), 84, sw, 10, { face: 'pixel', col: '#ffffff', pad: 4, padY: 1 }); // below the bunting
  }
  function vespa(g, x, col) { // parked scooter by the curb
    const y = BASE_Y + 18;
    g.fillStyle = '#101010'; g.beginPath(); g.arc(x - 10, y, 4, 0, 7); g.arc(x + 12, y, 4, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.ellipse(x - 8, y - 7, 9, 6, 0, 0, 7); g.fill();
    R(g, col, x + 8, y - 20, 4, 16); R(g, '#2a2420', x - 14, y - 14, 12, 3); R(g, '#9aa0a8', x + 6, y - 23, 9, 2); R(g, '#fff0a0', x + 12, y - 20, 2, 2);
    R(g, '#c8c2b4', x - 2, y - 4, 12, 2);
  }

  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(499);
    const A = [
      [0, 140, { color: '#9a5a44', sign: 'LIBERTY AVE PIZZA', font: 'black', signBg: '#c82828', signFg: '#ffffff', signShadow: '#6a1010', display: DISPLAY.pizza, neon: 'rgba(255,90,60,0.5)', upper: 'grid', cornice: 'bracket', year: '1911', hang: 'slice' }],
      [140, 130, { color: '#c8b090', stone: true, sign: "Nonna's Pasticceria", lower: true, font: 'italic', signBg: '#f4f0e0', signFg: '#1e6a3a', awning: ['#f4c0c8', '#f4f4f0'], display: DISPLAY.bakery, upper: 'arch', cornice: 'parapet', glass: 'Dolci & Biscotti', hang: 'cake', kick: '#e8d8c8' }],
      [270, 120, { color: '#7a4a3a', sign: 'SALUMERIA', font: 'serif', signStyle: 'letters', signFg: '#5a2a1a', awning: ['#3a2418', '#c8a070'], display: DISPLAY.salumi, upper: 'grid', cornice: 'corbel', hang: 'pig', doorLeft: true }],
      [390, 130, { color: '#8a5040', paint: '#d8c8a8', sign: 'LIBERTY BARBERS', font: 'tall', signBg: '#f4f4f0', signFg: '#c82828', awning: ['#c82828', '#f4f4f0', '#1e4a9a'], display: DISPLAY.barber, upper: 'tri', cornice: 'bracket', cc: '#2a3a4a', hang: 'pole' }],
      [520, 160, { color: '#6a4034', sign: 'CIRCOLO ITALIANO', font: 'serif', signBg: '#1e5a30', signFg: '#f4e0a0', display: DISPLAY2.glassblock, top: 16, upper: 'bay', bayC: '#4a5a4a', cornice: 'bracket', year: '1923', kick: '#6a6460', doorC: '#2a3a2a' }],
      [680, 130, { color: '#a8603a', sign: 'Cafe Piccolo', lower: true, font: 'italic', signStyle: 'neon', signBg: '#2a1810', signFg: '#ffd8a0', awning: ['#1e5a30', '#f4f0e0'], display: DISPLAY.cafe, neon: 'rgba(255,200,120,0.5)', upper: 'arch', cornice: 'corbel', hang: 'cup' }],
      [810, 140, { color: '#9a6a52', paint: '#e8dcc0', sign: 'TOMATO PIE CO.', font: 'bold', signBg: '#f4f0e0', signFg: '#c82828', display: DISPLAY.pizza, upper: 'grid', cornice: 'parapet', doorLeft: true }],
      [950, 150, { color: '#8a4a3a', sign: 'CANNOLI KINGS', font: 'black', signBg: '#141414', signFg: '#f0c040', awning: ['#f0c040', '#141414'], display: DISPLAY.bakery, upper: 'bay', bayC: '#6a4a3a', cornice: 'bracket', year: '1908', hang: 'cake' }],
    ];
    A.forEach(([x, ww, o]) => shop(g, rnd, x, ww, o));
    crossStreet(g, rnd, 1100, 80, 'PEARL ST');
    const B = [
      [1180, 140, { color: '#7a4a3a', sign: 'GROCERIA ROMA', font: 'sans', signBg: '#1e5a30', display: DISPLAY.salumi, upper: 'tri', cornice: 'corbel', glass: 'Imported Foods', hang: 'pig' }],
      [1320, 130, { color: '#b89a7a', stone: true, sign: 'BLOOMFIELD BAKERY', font: 'tall', signStyle: 'letters', signFg: '#4a1c08', awning: ['#e8c890', '#f4f0e0'], display: DISPLAY.bakery, upper: 'arch', cornice: 'parapet', hang: 'cake', doorLeft: true }],
      [1450, 150, { color: '#9a5a44', sign: "SAL'S PIZZERIA", font: 'bold', signBg: '#c82828', signFg: '#ffffff', signShadow: '#6a1010', display: DISPLAY.pizza, neon: 'rgba(255,90,60,0.5)', upper: 'bay', bayC: '#7a5a4a', cornice: 'bracket', year: '1926', hang: 'slice' }],
      [1600, 130, { color: '#6a4a40', paint: '#c8b8d0', sign: "ROSA'S TAILORING", font: 'serif', signBg: '#4a1a2a', signFg: '#f4d8a0', awning: ['#4a1a2a', '#c8a070'], display: DISPLAY2.tailor, upper: 'grid', cornice: 'corbel', glass: 'Alterations', hang: 'scissors' }],
      [1730, 160, { color: '#8a5a4a', sign: 'VETERANS HALL', font: 'black', signBg: '#1e3a7a', signFg: '#f4f4f0', display: DISPLAY2.glassblock, top: 30, upper: 'tri', cornice: 'bracket', cc: '#2a2a3a', year: '1946', kick: '#5a5a62', doorC: '#1e3a7a' }],
    ];
    B.forEach(([x, ww, o]) => shop(g, rnd, x, ww, o));
    // rowhouses
    { const H2 = Y.HOUSES; const kinds = ['brick', 'frame', 'brick', 'insul', 'brick', 'shingle', 'frame', 'brick'];
      for (let x = 1890, k = 0; x < 2560 - 60; k++) { const w = [80, 72, 86, 76][k % 4]; H2.bloom(g, rnd, x, w, { kind: kinds[k % kinds.length], mary: k === 2 }); x += w + (k % 3 === 1 ? 5 : 0); } }
    crossStreet(g, rnd, 2560, 80, 'TAYLOR ST');
    church(g, rnd, 2660);
    festa(g, rnd, 2904, 3130);
    { const H2 = Y.HOUSES; const kinds = ['brick', 'insul', 'brick', 'frame', 'shingle', 'brick', 'brick', 'frame', 'insul'];
      for (let x = 3136, k = 0; x < 3700 - 60; k++) { const w = [78, 84, 72, 80, 76][k % 5]; H2.bloom(g, rnd, x, w, { kind: kinds[k % kinds.length], mary: k === 3 }); x += w + (k % 4 === 2 ? 5 : 0); } }
    shop(g, rnd, 3700, 150, { color: '#9a5a44', paint: '#f0e0e4', sign: 'Gelato Dolce', lower: true, font: 'italic', signBg: '#f4c0c8', signFg: '#8a2a4a', awning: ['#a0d8c0', '#f4f4f0', '#f4c0c8'], display: DISPLAY2.gelato, upper: 'arch', cornice: 'parapet', hang: 'cone', kick: '#a0d8c0' });
    shop(g, rnd, 3850, 150, { color: '#7a4a3a', sign: 'MEATBALL HOAGIES', font: 'black', signBg: '#c82828', signFg: '#ffffff', signShadow: '#6a1010', display: DISPLAY.pizza, neon: 'rgba(255,90,60,0.5)', upper: 'grid', cornice: 'bracket', year: '1915', hang: 'slice', doorLeft: true });
    crossStreet(g, rnd, 4000, 80, 'LIBERTY AVE');
    bocceCourt(g, rnd, COURT_X - 80, w);
    // neon in the windows, hung just under the awning
    for (const [x, t, col, gc] of [[30, 'PIZZA', '#ff5040', 'rgba(255,80,60,0.6)'], [700, 'ESPRESSO', '#ffd080', 'rgba(255,200,120,0.6)'], [1470, 'OPEN', '#ff5040', 'rgba(255,80,60,0.6)'], [3896, 'HOAGIES', '#40ff80', 'rgba(64,255,128,0.6)']]) {
      const nw = Y.signMeasure(t, 'pixel').w + 8; R(g, '#0a0a10', x - 1, 131, nw + 2, 12); Y.signText(g, t, x, 132, nw, 10, { face: 'pixel', col, pad: 4, padY: 1 }); glow(g, x + nw / 2, 137, nw * 0.7, gc, 0.7);
      neon.push({ x: x - 1, y: 131, w: nw + 2, h: 12 });
    }
    // sidewalk cafe tables and planters along the shop row (right against the wall)
    for (const tx of [790, 1560]) for (let k = 0; k < 2; k++) { const x = tx - 70 + k * 30; R(g, '#2a2a2a', x - 1, BASE_Y - 14, 2, 14); R(g, '#e8e4d8', x - 7, BASE_Y - 15, 14, 2); R(g, '#2a2a2a', x - 12, BASE_Y - 10, 2, 10); R(g, '#2a2a2a', x + 10, BASE_Y - 10, 2, 10); R(g, '#2a2a2a', x - 13, BASE_Y - 11, 4, 1); R(g, '#2a2a2a', x + 9, BASE_Y - 11, 4, 1); R(g, '#f4f0e8', x - 2, BASE_Y - 18, 3, 3); }
    for (const px of [132, 512, 942, 1312, 1722, 3692]) { R(g, '#8a5a3a', px - 6, BASE_Y - 10, 12, 10); R(g, '#a86a4a', px - 6, BASE_Y - 10, 12, 1); for (let k = 0; k < 6; k++) R(g, k % 2 ? '#3a7a3a' : '#2a6a2a', px - 6 + k * 2, BASE_Y - 15 + (k % 3), 2, 5); R(g, '#d82828', px - 3, BASE_Y - 15, 2, 2); R(g, '#d82828', px + 2, BASE_Y - 14, 2, 2); }

    // ---- sidewalk + street
    R(g, '#a8a0a0', 0, BASE_Y, COURT_X, CURB_Y - BASE_Y);
    for (let x = 0; x < COURT_X; x += 26) R(g, '#8a8488', x, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(g, rnd, 0, COURT_X);
    R(g, '#d8d0d0', 0, BASE_Y, COURT_X, 1);
    baseShadow(g, 0, w);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#3e3846'); st.addColorStop(1, '#4e4856');
    g.fillStyle = st; g.fillRect(0, CURB_Y, COURT_X, H - CURB_Y);
    // curb painted in stripes near the club
    for (let x = 0; x < COURT_X; x += 12) R(g, x > 3400 ? TRI[(x / 12) % 3] : '#c8c4c8', x, CURB_Y, 12, 2);
    R(g, '#5a5460', 0, CURB_Y + 2, COURT_X, 2);
    for (let i = 0; i < 3000; i++) R(g, rnd() < 0.5 ? '#36303e' : '#58525e', rnd() * COURT_X, CURB_Y + 4 + rnd() * (H - CURB_Y - 4), 1, 1);
    for (let x = 10; x < COURT_X; x += 46) { R(g, '#e8c050', x, 230, 22, 1); R(g, '#e8c050', x, 233, 22, 1); }
    Y.BGU.streetDetail(g, rnd, 0, COURT_X);
    // crosswalks at the cross streets
    for (const cx of [1100, 2560, 4000]) for (let y = CURB_Y + 4; y < H; y += 8) R(g, 'rgba(240,240,240,0.55)', cx + 10, y, 60, 4);
    // ---- the bocce court floor: packed clay and crushed shell, raked smooth, boards all round
    const cg = g.createLinearGradient(0, BASE_Y, 0, H); cg.addColorStop(0, '#b89068'); cg.addColorStop(1, '#d0a878');
    g.fillStyle = cg; g.fillRect(COURT_X, BASE_Y, w - COURT_X, H - BASE_Y);
    for (let y = BASE_Y + 10; y < H - 8; y += 3) { g.globalAlpha = 0.18 + ((y * 7) % 5) * 0.03; R(g, (y % 2) ? '#a88058' : '#e0b888', COURT_X + 6, y, w - COURT_X - 6, 1); } // rake lines
    g.globalAlpha = 1;
    for (let i = 0; i < 2600; i++) R(g, rnd() < 0.5 ? '#a8805a' : (rnd() < 0.7 ? '#e8c898' : '#f4ece0'), COURT_X + rnd() * (w - COURT_X), BASE_Y + rnd() * (H - BASE_Y), 1, 1);
    for (let i = 0; i < 14; i++) { const sx = COURT_X + 40 + rnd() * (w - COURT_X - 80), sy = BASE_Y + 20 + rnd() * 60; g.fillStyle = 'rgba(120,80,50,0.25)'; g.beginPath(); g.ellipse(sx, sy, 10 + rnd() * 16, 2, 0, 0, 7); g.fill(); } // scuffs where the balls landed
    for (let x = COURT_X + 60; x < w; x += 170) { g.fillStyle = 'rgba(255,220,150,0.12)'; g.beginPath(); g.ellipse(x, 222, 60, 18, 0, 0, 7); g.fill(); } // pools of string-light glow
    const board = (y, hgt) => { R(g, '#5a3a1e', COURT_X, y, w - COURT_X, hgt); R(g, '#8a6a3a', COURT_X, y, w - COURT_X, 1); for (let x = COURT_X; x < w; x += 48) R(g, '#3a2410', x, y, 1, hgt); for (let x = COURT_X + 8; x < w; x += 31) R(g, '#6a4a28', x, y + 2, 12, 1); };
    board(BASE_Y, 6); R(g, 'rgba(0,0,0,0.25)', COURT_X, BASE_Y + 6, w - COURT_X, 3);
    board(H - 7, 7);
    R(g, '#5a3a1e', COURT_X, BASE_Y, 5, H - BASE_Y); R(g, '#8a6a3a', COURT_X + 4, BASE_Y, 1, H - BASE_Y);
    for (let x = COURT_X + 160; x < w; x += 200) { R(g, 'rgba(255,255,255,0.35)', x, BASE_Y + 9, 1, H - BASE_Y - 16); R(g, '#f4f0e0', x - 1, BASE_Y + 1, 3, 4); } // foul lines and their pegs
    for (const [bx, by, c2] of [[COURT_X + 260, 218, '#c02020'], [COURT_X + 290, 236, '#2040a0'], [COURT_X + 330, 224, '#f4f4f0'], [COURT_X + 610, 186, '#2a8a3a'], [COURT_X + 622, 188, '#2a8a3a']]) { const r = c2 === '#f4f4f0' ? 2 : 4; g.fillStyle = 'rgba(60,30,10,0.3)'; g.beginPath(); g.ellipse(bx + 1, by + r, r + 1, 1.5, 0, 0, 7); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); R(g, 'rgba(255,255,255,0.6)', bx - r / 2, by - r / 2, 1, 1); }
    // a rake and a measuring stick leaning on the back board
    R(g, '#8a6a3a', COURT_X + 430, BASE_Y - 26, 1, 32); R(g, '#5a5a5a', COURT_X + 425, BASE_Y + 4, 11, 2);
    // ---- street furniture
    for (const x of [140, 520, 810, 1180, 1600, 1890, 2240, 2900, 3290, 3700, 3990]) stripedPole(g, x);
    for (const [x, col] of [[480, '#e8e4d8'], [1560, '#9ad0c0'], [3300, '#c02424']]) vespa(g, x, col);
    // flags + bunting across the shop row
    for (let x = 30; x < 2000; x += 260) bunting(g, x, x + 220, 70, TRI, 3);
    for (const x of [112, 254, 330, 450, 610, 770, 900, 1010, 1350, 1290, 1380, 1520, 1712, 1820, 2725, 2790, 2960, 3040, 3100, 3760, 3820, 3960])
      shopper(g, rnd, x, BASE_Y + 4 + Math.floor(rnd() * 3), { fade: 0.82 });
    return c;
  }

  function anim(g, cx, t) {
    // the old-timers' bocce game at the club: a ball rolls now and then
    const sx = COURT_X + 200 - cx;
    if (sx > -100 && sx < W + 100) {
      const ph = (t % 400) / 400;
      if (ph < 0.3) { const k = ph / 0.3; g.fillStyle = '#2a8a3a'; g.beginPath(); g.arc(sx + k * 110, 212 + Math.sin(k * 3) * 2, 4, 0, 7); g.fill(); }
    }
  }
  // festival lights strung across the avenue, right in front of the camera
  function fore(g, cx, t) {
    for (let x = 200; x < LEN; x += 620) {
      const sx0 = Math.round((x - cx) * 1.2), sx1 = sx0 + 360;
      if (sx1 < -10 || sx0 > W + 10) continue;
      g.strokeStyle = '#1a1414'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx0, -2); g.quadraticCurveTo((sx0 + sx1) / 2, 46, sx1, -2); g.stroke();
      for (let k = 1; k < 18; k++) {
        const u = k / 18, px = sx0 + (sx1 - sx0) * u, py = -2 + 4 * 24 * u * (1 - u);
        const on = ((t >> 4) + k) % 7 !== 0;
        R(g, on ? '#fff0b0' : '#8a7a50', px - 1, py, 3, 4);
        if (on) glow(g, px, py + 2, 7, 'rgba(255,220,140,0.55)');
      }
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.bloomfield = () => {
    const neon = [];
    const near = buildNear(neon);
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
      near, neon: neon.map((n, i) => Object.assign(n, { seed: i * 41 })),
      pigeons: [{ x: 250, y: 184 }, { x: 262, y: 189 }, { x: 1250, y: 185 }, { x: 2900, y: 186 }, { x: 4400, y: 186 }, { x: 4412, y: 182 }],
      anim, fore,
      grade: makeGrade({ top: 'rgba(120,60,140,0.16)', bottom: 'rgba(255,140,60,0.1)', vig: 'rgba(30,10,30,0.3)' }),
    });
  };
  // shared with the river towns
  Y.BGU.storefront = (g, rnd, x, w, o) => storefront(g, rnd, x, w, Object.assign({ awning: ['#5a2a2a', '#e8e0d0'], flags: false }, o));
  Y.BGU.rowhouse = rowhouse;
})(window.Y);
