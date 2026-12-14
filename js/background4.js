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
  function church(g, rnd, x) { // stone church with a rose window and a steeple
    const col = '#b8a890';
    stoneTex(g, rnd, x, 30, 240, BASE_Y - 30, col);
    poly(g, Y.shade(col, 0.8), [x - 4, 32, x + 244, 32, x + 120, -10]);
    stoneTex(g, rnd, x + 96, -40, 48, 72, Y.shade(col, 0.95));
    poly(g, Y.shade(col, 0.7), [x + 94, -40, x + 146, -40, x + 120, -90]);
    g.fillStyle = '#3a3050'; g.beginPath(); g.arc(x + 120, 70, 22, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = ['#c02040', '#2050c0', '#e0c040', '#30a050'][i % 4]; g.beginPath(); g.moveTo(x + 120, 70); g.arc(x + 120, 70, 20, a, a + 0.4); g.fill(); }
    g.fillStyle = col; g.beginPath(); g.arc(x + 120, 70, 6, 0, 7); g.fill();
    glow(g, x + 120, 70, 40, 'rgba(255,200,120,0.3)');
    for (const dx of [30, 190]) { R(g, '#3a3050', dx + x, 60, 20, 50); g.fillStyle = '#3a3050'; g.beginPath(); g.arc(x + dx + 10, 60, 10, Math.PI, 0); g.fill(); R(g, '#ffd890', x + dx + 3, 64, 14, 40); R(g, col, x + dx + 9.5, 56, 1, 50); }
    // big arched doors, steps
    R(g, '#3a2414', x + 100, 112, 40, BASE_Y - 120); g.fillStyle = '#3a2414'; g.beginPath(); g.arc(x + 120, 112, 20, Math.PI, 0); g.fill();
    R(g, '#5a3a20', x + 119, 104, 2, BASE_Y - 112); R(g, '#c8a040', x + 112, 140, 3, 3); R(g, '#c8a040', x + 125, 140, 3, 3);
    for (let k = 0; k < 4; k++) R(g, '#a8a090', x + 80 - k * 4, BASE_Y - 10 + k * 3, 80 + k * 8, 3);
    R(g, '#2a2a2a', x + 117, 18, 6, 14); // statue niche
    Y.text(g, 'ST. ROCCO', x + 120, 136, '#e8e0c8', 1, 'center', null);
  }
  function bocceCourt(g, rnd, x0, x1) {
    // the club building at the back, with a mural and a grape arbor
    const col = '#c8a070';
    stoneTex(g, rnd, x0, 50, x1 - x0, BASE_Y - 50, col);
    R(g, Y.shade(col, 0.6), x0, 50, x1 - x0, 4);
    // the clubhouse windows + door on the left, then the sign and a mural over the courts
    for (let x = x0 + 30; x < x0 + 380; x += 50) { R(g, '#5a4a3a', x - 1, 96, 24, 34); R(g, LIT[(x / 50 | 0) % 4], x, 97, 22, 32); R(g, '#5a4a3a', x + 10, 97, 1, 32); winDetail(g, rnd, x, 97, 22, 32, '#ffe0a0'); }
    R(g, '#3a2414', x0 + 390, 100, 30, BASE_Y - 100); R(g, '#c8a040', x0 + 412, 134, 3, 3);
    R(g, '#1e5a30', x0 + 470, 58, 250, 16); Y.text(g, 'BLOOMFIELD BOCCE CLUB', x0 + 595, 63, '#f4e8c0', 1, 'center', null);
    for (let k = 0; k < 3; k++) R(g, TRI[k], x0 + 470 + k * 84, 74, 84, 3);
    glow(g, x0 + 595, 66, 120, 'rgba(255,220,150,0.25)');
    const mx = x0 + 760;
    R(g, '#f0e0c0', mx, 64, 130, 72); R(g, '#5a8ac8', mx + 2, 66, 126, 42); R(g, '#3a8a3a', mx + 2, 108, 126, 26);
    g.fillStyle = '#e8b040'; g.beginPath(); g.arc(mx + 32, 118, 14, 0, 7); g.fill(); g.fillStyle = '#c83020'; g.fillRect(mx + 28, 112, 3, 3); g.fillRect(mx + 36, 118, 3, 3); g.fillRect(mx + 30, 122, 3, 3);
    g.fillStyle = '#c02020'; g.beginPath(); g.ellipse(mx + 90, 116, 18, 9, 0, 0, 7); g.fill(); R(g, '#1a1a1a', mx + 76, 122, 6, 6); R(g, '#1a1a1a', mx + 98, 122, 6, 6); R(g, '#e8e4d8', mx + 104, 104, 3, 12);
    Y.text(g, 'BUON APPETITO', mx + 65, 74, '#f4f4f0', 1, 'center', null);
    R(g, '#f4f0e0', mx + 60, 86, 10, 10); g.fillStyle = '#ffe890'; g.beginPath(); g.arc(mx + 110, 82, 6, 0, 7); g.fill();
    // arbor: posts, beams, vines and grapes
    for (let x = x0 + 20; x < x1 - 10; x += 60) { R(g, '#6a4a2a', x, 88, 4, BASE_Y - 88); }
    R(g, '#6a4a2a', x0 + 10, 86, x1 - x0 - 20, 4);
    for (let x = x0 + 10; x < x1 - 10; x += 4) { const h = 4 + (Math.sin(x * 0.3) + 1) * 4; R(g, rnd() < 0.5 ? '#3a7a3a' : '#2a6a2a', x, 88, 4, h); if (rnd() < 0.12) { R(g, '#5a2a6a', x, 90 + h - 2, 3, 4); } }
    // benches with the old-timers watching
    for (let x = x0 + 50; x < x1 - 60; x += 170) { R(g, '#6a4a2a', x, BASE_Y - 12, 40, 3); R(g, '#4a3018', x + 2, BASE_Y - 9, 2, 9); R(g, '#4a3018', x + 36, BASE_Y - 9, 2, 9); }
    // flagpole
    R(g, '#c8ccd2', x1 - 70, 20, 2, BASE_Y - 20);
    for (let k = 0; k < 3; k++) R(g, TRI[k], x1 - 68 + k * 8, 22, 8, 16);
  }
  function crossStreet(g, rnd, x, w, name) {
    R(g, 'rgba(20,10,30,0.3)', x, 40, w, BASE_Y - 40);
    R(g, '#1e6a3a', x + w / 2 - 22, 76, 44, 8); Y.text(g, name, x + w / 2, 77, '#ffffff', 1, 'center', null);
    R(g, '#4a4a52', x + w / 2, 84, 2, BASE_Y - 84);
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
      [0, 140, { color: '#9a5a44', sign: 'LIBERTY AVE PIZZA', signBg: '#c82828', signFg: '#ffffff', display: DISPLAY.pizza, neon: 'rgba(255,90,60,0.5)' }],
      [140, 130, { color: '#c8b090', stone: true, sign: "NONNA'S PASTICCERIA", signBg: '#f4f0e0', signFg: '#1e6a3a', awning: ['#f4c0c8', '#f4f4f0'], display: DISPLAY.bakery }],
      [270, 120, { color: '#7a4a3a', sign: 'SALUMERIA', signBg: '#3a2418', signFg: '#e8c070', awning: ['#3a2418', '#c8a070'], display: DISPLAY.salumi }],
      [390, 130, { color: '#8a5040', sign: 'LITTLE ITALY BARBER', signBg: '#f4f4f0', signFg: '#c82828', awning: ['#c82828', '#f4f4f0', '#1e4a9a'], display: DISPLAY.barber }],
      [520, 160, { color: '#6a4034', sign: 'ITALIAN SOCIAL CLUB', signBg: '#1e5a30', display: DISPLAY.club, top: 16 }],
      [680, 130, { color: '#a8603a', sign: 'CAFE PICCOLO', signBg: '#3a2418', signFg: '#ffd8a0', awning: ['#1e5a30', '#f4f0e0'], display: DISPLAY.cafe, neon: 'rgba(255,200,120,0.5)' }],
      [810, 140, { color: '#9a6a52', sign: 'TOMATO PIE CO.', signBg: '#f4f0e0', signFg: '#c82828', display: DISPLAY.pizza }],
      [950, 150, { color: '#8a4a3a', sign: 'CANNOLI KINGS', signBg: '#141414', signFg: '#ffb612', awning: ['#ffb612', '#141414'], display: DISPLAY.bakery }],
    ];
    A.forEach(([x, ww, o]) => storefront(g, rnd, x, ww, o));
    crossStreet(g, rnd, 1100, 80, 'PEARL ST');
    const B = [
      [1180, 140, { color: '#7a4a3a', sign: 'GROCERIA ROMA', signBg: '#1e5a30', display: DISPLAY.salumi }],
      [1320, 130, { color: '#b89a7a', stone: true, sign: 'BLOOMFIELD BAKERY', signBg: '#f4f0e0', signFg: '#8a4a20', awning: ['#e8c890', '#f4f0e0'], display: DISPLAY.bakery }],
      [1450, 150, { color: '#9a5a44', sign: "SAL'S PIZZERIA", signBg: '#c82828', signFg: '#ffffff', display: DISPLAY.pizza, neon: 'rgba(255,90,60,0.5)' }],
      [1600, 130, { color: '#6a4a40', sign: 'WINE & SPIRITS', signBg: '#4a1a2a', signFg: '#f4d8a0', awning: ['#4a1a2a', '#c8a070'], display: DISPLAY.cafe }],
      [1730, 160, { color: '#8a5a4a', sign: 'VFW POST 1918', signBg: '#1e3a7a', display: DISPLAY.club, top: 30 }],
    ];
    B.forEach(([x, ww, o]) => storefront(g, rnd, x, ww, o));
    // rowhouses
    const RC = ['#9a5a44', '#c8b8a0', '#8a4a3a', '#b8a088', '#a86a4a', '#7a5a4a'];
    { const H2 = Y.HOUSES; const kinds = ['brick', 'frame', 'brick', 'insul', 'brick', 'shingle', 'frame', 'brick'];
      for (let x = 1890, k = 0; x < 2560 - 60; k++) { const w = [80, 72, 86, 76][k % 4]; H2.bloom(g, rnd, x, w, { kind: kinds[k % kinds.length], mary: k === 2 }); x += w + (k % 3 === 1 ? 5 : 0); } }
    crossStreet(g, rnd, 2560, 80, 'TAYLOR ST');
    church(g, rnd, 2660);
    { const H2 = Y.HOUSES; const kinds = ['frame', 'brick', 'insul', 'brick', 'frame', 'shingle', 'brick', 'brick', 'frame', 'insul'];
      for (let x = 2920, k = 0; x < 3700 - 60; k++) { const w = [78, 84, 72, 80, 76][k % 5]; H2.bloom(g, rnd, x, w, { kind: kinds[k % kinds.length], mary: k === 4 }); x += w + (k % 4 === 2 ? 5 : 0); } }
    storefront(g, rnd, 3700, 150, { color: '#9a5a44', sign: 'GELATO', signBg: '#f4c0c8', signFg: '#8a2a4a', awning: ['#a0d8c0', '#f4f4f0', '#f4c0c8'], display: DISPLAY.bakery });
    storefront(g, rnd, 3850, 150, { color: '#7a4a3a', sign: 'MEATBALL HOAGIES', signBg: '#c82828', signFg: '#ffffff', display: DISPLAY.pizza, neon: 'rgba(255,90,60,0.5)' });
    crossStreet(g, rnd, 4000, 80, 'LIBERTY AVE');
    bocceCourt(g, rnd, COURT_X - 80, w);
    // neon in the windows
    for (const [x, t, col, gc] of [[40, 'PIZZA', '#ff5040', 'rgba(255,80,60,0.6)'], [700, 'ESPRESSO', '#ffd080', 'rgba(255,200,120,0.6)'], [1470, 'OPEN', '#ff5040', 'rgba(255,80,60,0.6)'], [3870, 'HOAGIES', '#40ff80', 'rgba(64,255,128,0.6)']]) {
      const nw = Y.textWidth(t, 1) + 8; R(g, '#0a0a10', x - 1, 138, nw + 2, 12); Y.text(g, t, x + 4, 141, col, 1, 'left', null); glow(g, x + nw / 2, 144, nw * 0.7, gc, 0.7);
      neon.push({ x: x - 1, y: 138, w: nw + 2, h: 12 });
    }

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
    // ---- the bocce court floor
    const cg = g.createLinearGradient(0, BASE_Y, 0, H); cg.addColorStop(0, '#c8a878'); cg.addColorStop(1, '#d8b888');
    g.fillStyle = cg; g.fillRect(COURT_X, BASE_Y, w - COURT_X, H - BASE_Y);
    for (let i = 0; i < 1800; i++) R(g, rnd() < 0.5 ? '#b89868' : '#e8c898', COURT_X + rnd() * (w - COURT_X), BASE_Y + rnd() * (H - BASE_Y), 1, 1);
    for (const y of [BASE_Y + 2, H - 6]) { R(g, '#6a4a2a', COURT_X, y, w - COURT_X, 4); R(g, '#8a6a3a', COURT_X, y, w - COURT_X, 1); }
    R(g, '#6a4a2a', COURT_X, BASE_Y, 4, H - BASE_Y);
    for (let x = COURT_X + 160; x < w; x += 200) R(g, 'rgba(255,255,255,0.35)', x, BASE_Y + 6, 1, H - BASE_Y - 12); // foul lines
    for (const [bx, by, c2] of [[COURT_X + 260, 218, '#c02020'], [COURT_X + 290, 236, '#2040a0'], [COURT_X + 330, 224, '#f4f4f0']]) { g.fillStyle = c2; g.beginPath(); g.arc(bx, by, c2 === '#f4f4f0' ? 2 : 4, 0, 7); g.fill(); }
    // ---- street furniture
    for (let x = 90; x < COURT_X; x += 260) if (![1100, 2560, 4000].some((cx) => Math.abs(cx + 40 - x) < 70)) stripedPole(g, x);
    for (const [x, col] of [[480, '#e8e4d8'], [1560, '#9ad0c0'], [3300, '#c02424']]) vespa(g, x, col);
    // flags + bunting across the shop row
    for (let x = 30; x < 2000; x += 260) bunting(g, x, x + 220, 92, TRI, 6);
    for (const x of [60, 120, 200, 330, 450, 610, 720, 790, 900, 1010, 1210, 1290, 1380, 1520, 1640, 1700, 1820, 2700, 2790, 2860, 3760, 3820, 3910])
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
