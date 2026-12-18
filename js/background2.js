'use strict';
// Stage 2 — the Strip District on a Saturday morning: Penn Ave market stalls,
// wholesale warehouses and the long produce terminal loading docks.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, windows, brickTex, stoneTex, grime, winDetail, poster, graffiti, baseShadow, shopper, bunting, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.08, far: 0.22, mid: 0.5 };
  const LIT = ['#fff6d8', '#f0f4ff', '#ffe8b0'];

  // ---------------------------------------------------------------- sky: bright winter morning
  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 190);
    gr.addColorStop(0, '#5a8ac8'); gr.addColorStop(0.5, '#8ab4e0'); gr.addColorStop(0.85, '#d8e4ee'); gr.addColorStop(1, '#f4e8d0');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // low sun
    glow(g, 80, 40, 90, 'rgba(255,250,220,0.55)');
    g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(80, 40, 10, 0, 7); g.fill();
    const rnd = Y.rng(202);
    for (let i = 0; i < 9; i++) { // puffy clouds
      const x = rnd() * W, y = 18 + rnd() * 70, s = 0.6 + rnd() * 0.8;
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + k * 9 * s, y + Math.sin(k * 1.7) * 3 * s, (7 + (k % 3) * 3) * s, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(180,200,225,0.6)'; g.fillRect(x - 6 * s, y + 4 * s, 50 * s, 3 * s);
    }
    return c;
  }

  // ---------------------------------------------------------------- hillside of stacked houses + green-domed church
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(211);
    const hy = (x) => 92 + Math.sin(x * 0.012) * 10 + Math.sin(x * 0.037) * 4;
    g.fillStyle = '#7a8a6a'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, hy(x));
    g.lineTo(w, 200); g.fill();
    // bare winter trees on the crest
    for (let x = 0; x < w; x += 3 + rnd() * 5) R(g, rnd() < 0.5 ? '#5a5a4a' : '#6a6a58', x, hy(x) - 3 - rnd() * 4, 1, 5);
    // houses stacked up the slope
    const hc = ['#b85a3a', '#d8c8a8', '#8a9ab0', '#c89a5a', '#e8e0d0', '#9a4a3a', '#6a8a7a', '#d8a8a0'];
    for (let row = 0; row < 7; row++) {
      for (let x = rnd() * 10; x < w; x += 9 + rnd() * 8) {
        const y = hy(x) + 8 + row * 13 + rnd() * 5, hw = 7 + rnd() * 4, col = hc[Math.floor(rnd() * hc.length)];
        if (y > 186) continue;
        R(g, col, x, y, hw, 9); poly(g, Y.shade(col, 0.6), [x - 1, y, x + hw + 1, y, x + hw / 2, y - 4]);
        R(g, '#3a4a5a', x + 2, y + 3, 2, 2); if (hw > 9) R(g, '#3a4a5a', x + 6, y + 3, 2, 2);
      }
    }
    // church with three green onion domes
    const cx = 250, cy = hy(250) + 4;
    R(g, '#c8b898', cx, cy - 28, 40, 40);
    R(g, '#c8b898', cx + 2, cy - 44, 9, 18); R(g, '#c8b898', cx + 29, cy - 44, 9, 18); R(g, '#c8b898', cx + 15, cy - 50, 10, 22);
    for (const [dx, dy, r] of [[6, -46, 5], [33, -46, 5], [20, -53, 6]]) {
      g.fillStyle = '#3a9a7a'; g.beginPath(); g.arc(cx + dx, cy + dy, r, Math.PI, 0); g.fill();
      poly(g, '#3a9a7a', [cx + dx - r, cy + dy, cx + dx + r, cy + dy, cx + dx, cy + dy - r * 2.2]);
      R(g, '#e8d070', cx + dx - 0.5, cy + dy - r * 2.2 - 4, 1, 4); R(g, '#e8d070', cx + dx - 1.5, cy + dy - r * 2.2 - 3, 3, 1);
    }
    R(g, '#6a5a4a', cx + 17, cy - 10, 6, 12); g.fillStyle = '#4a6aa0'; g.beginPath(); g.arc(cx + 20, cy - 22, 3, 0, 7); g.fill();
    // morning haze
    const hz = g.createLinearGradient(0, 90, 0, 200); hz.addColorStop(0, 'rgba(216,228,238,0.1)'); hz.addColorStop(1, 'rgba(216,228,238,0.55)');
    g.fillStyle = hz; g.fillRect(0, 80, w, 120);
    return c;
  }

  // ---------------------------------------------------------------- far: downtown peeking in, warehouses, a bridge with bronze spheres
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(221);
    // downtown skyline on the left, hazy blue
    for (let x = -10; x < 260; x += 14 + rnd() * 18) {
      const tw = 14 + rnd() * 20, top = 50 + rnd() * 60, col = ['#7a8ab0', '#8a96b8', '#6a7aa0'][Math.floor(rnd() * 3)];
      R(g, col, x, top, tw, 200 - top); R(g, Y.shade(col, 0.88), x + tw * 0.6, top, tw * 0.4, 200 - top);
      windows(g, rnd, x + 2, top + 3, tw - 4, 190 - top, 1, 2, 2, 3, ['#a8b8d8'], 'rgba(0,0,0,0)', 0.3);
    }
    // a glass castle silhouette among them
    for (let i = 0; i < 4; i++) poly(g, '#9aacd0', [120 + i * 7, 70, 127 + i * 7, 70, 123.5 + i * 7, 58]);
    R(g, '#9aacd0', 120, 70, 28, 130);
    // the bridge with its armillary spheres
    const by = 150, bx = 300, bw = 260;
    R(g, '#3a5a8a', bx, by, bw, 4);
    for (let i = 0; i < 6; i++) R(g, '#2a4a7a', bx + 20 + i * 45, by + 4, 6, 40);
    g.strokeStyle = '#3a5a8a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + bw / 2, by - 40, bx + bw, by); g.stroke();
    for (let i = 1; i < 12; i++) { const t = i / 12; R(g, '#3a5a8a', bx + bw * t, by - 40 * 2 * t * (1 - t) * 1.0, 1, 40 * 2 * t * (1 - t)); }
    for (const sx of [bx + 6, bx + bw - 6]) {
      R(g, '#4a5a6a', sx - 3, by - 20, 6, 20);
      g.strokeStyle = '#c8962a'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(sx, by - 27, 7, 0, 7); g.stroke();
      g.beginPath(); g.ellipse(sx, by - 27, 7, 3, 0, 0, 7); g.stroke();
      g.beginPath(); g.ellipse(sx, by - 27, 3, 7, 0.4, 0, 7); g.stroke();
    }
    // warehouses + smokestacks
    for (let x = 580; x < w; x += 40 + rnd() * 50) {
      const bw2 = 40 + rnd() * 60, top = 100 + rnd() * 40, col = ['#8a5a4a', '#9a6a52', '#7a5a5a', '#a08a70'][Math.floor(rnd() * 4)];
      R(g, col, x, top, bw2, 200 - top);
      for (let i = 0; i < bw2; i += 8) poly(g, Y.shade(col, 0.85), [x + i, top, x + i + 8, top, x + i + 8, top - 4]); // saw-tooth roof
      windows(g, rnd, x + 3, top + 6, bw2 - 6, 60, 3, 3, 3, 5, ['#d8e0e8'], Y.shade(col, 0.7), 0.5);
      if (rnd() < 0.3) { R(g, '#6a4a3a', x + bw2 - 10, top - 40, 6, 40); R(g, '#e8e8e8', x + bw2 - 10, top - 36, 6, 2); }
    }
    const hz = g.createLinearGradient(0, 100, 0, 200); hz.addColorStop(0, 'rgba(216,228,238,0)'); hz.addColorStop(1, 'rgba(216,228,238,0.4)');
    g.fillStyle = hz; g.fillRect(0, 100, w, 100);
    return c;
  }

  // ---------------------------------------------------------------- mid: brick warehouses with ghost signs
  function ghost(g, x, y, txt, col, bw) {
    let face = Y.faceFor(txt, ['black', 'serif', 'sans', 'condensed']);
    if (Y.signMeasure(txt, face).w + 8 > bw) face = 'condensed';
    const w = Y.signMeasure(txt, face).w + 8;
    if (w > bw) return false; // too long for this wall: leave it bare
    g.globalAlpha = 0.85; R(g, '#d8ccb0', x - 2, y - 2, w, 11); g.globalAlpha = 0.8;
    Y.signText(g, txt, x - 2, y - 2, w, 11, { face, col: col || '#6a3a2a', max: 7, pad: 4, wrap: false }); g.globalAlpha = 1;
    return true;
  }
  // a twin-towered brick church among the warehouses
  function church(g, rnd, x) {
    const col = '#8a4a36', base = 104;
    brickTex(g, rnd, x + 14, base - 30, 60, 200 - base + 30, col);
    poly(g, Y.shade(col, 0.8), [x + 12, base - 30, x + 76, base - 30, x + 44, base - 52]);
    g.fillStyle = '#d8c8a0'; g.beginPath(); g.arc(x + 44, base - 14, 8, 0, 7); g.fill();
    for (let k = 0; k < 8; k++) R(g, '#6a7aa0', x + 44 + Math.round(Math.cos(k * 0.785) * 5) - 1, base - 15 + Math.round(Math.sin(k * 0.785) * 5), 2, 2);
    R(g, '#4a3a2a', x + 38, base + 20, 12, 30); archTop(g, '#4a3a2a', x + 44, base + 20, 6);
    for (const tx of [x, x + 74]) {
      brickTex(g, rnd, tx, base - 64, 16, 200 - base + 64, Y.shade(col, 1.06));
      R(g, '#d8c8a0', tx - 1, base - 64, 18, 3); R(g, '#d8c8a0', tx - 1, base - 34, 18, 2);
      R(g, '#3a2a2a', tx + 5, base - 56, 6, 14); archTop(g, '#3a2a2a', tx + 8, base - 56, 3);
      R(g, '#5a8a7a', tx + 2, base - 74, 12, 10); archTop(g, '#5a8a7a', tx + 8, base - 74, 6);
      R(g, '#e8d070', tx + 7, base - 88, 2, 8); R(g, '#e8d070', tx + 5, base - 85, 6, 1);
    }
  }
  function archTop(g, c, cx, y, r) {
    for (let i = 0; i < r; i++) { const hw = Math.round(Math.sqrt(r * r - (r - i - 0.5) * (r - i - 0.5))); R(g, c, cx - hw, y - r + i, hw * 2, 1); }
  }
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(233);
    const cols = ['#8a4a3a', '#7a4034', '#9a5a44', '#6a4a40', '#a86a4a'];
    const signs = ['WHOLESALE PRODUCE', 'FRESH FISH DAILY', 'IMPORTS & GROCERIES', 'COFFEE ROASTED HERE', 'POULTRY - EGGS', 'BANANA CO.', 'CANDY & NUTS'];
    let x = -20, si = 0;
    while (x < w) {
      const bw = 70 + rnd() * 80, top = 50 + rnd() * 50, col = cols[Math.floor(rnd() * cols.length)];
      brickTex(g, rnd, x, top, bw, 200 - top, col);
      R(g, Y.shade(col, 0.6), x, top, bw, 3); R(g, Y.shade(col, 1.2), x, top + 3, bw, 1);
      for (let yy = top + 10; yy < 170; yy += 16) for (let xx = x + 6; xx + 8 < x + bw - 4; xx += 13) {
        R(g, Y.shade(col, 0.55), xx - 1, yy - 1, 10, 12);
        const lit = rnd() < 0.25;
        R(g, lit ? '#f4ecd8' : '#4a5a6a', xx, yy, 8, 10);
        R(g, Y.shade(col, 0.55), xx + 3.5, yy, 1, 10);
        if (!lit) { g.globalAlpha = 0.25; poly(g, '#d8e8ff', [xx + 4, yy, xx + 8, yy, xx + 2, yy + 10, xx, yy + 10]); g.globalAlpha = 1; }
      }
      if (rnd() < 0.55) { const gy = Math.round(top + 14 + rnd() * 20); if (ghost(g, x + 8, gy, signs[si % signs.length], null, Math.min(bw - 12, w - x - 14, x + 8 < 912 && x + bw > 806 ? 806 - x - 12 : 999))) si++; } // the church (820) stands in front
      if (rnd() < 0.3) { // water tower
        const tx = x + bw * 0.6;
        R(g, '#5a4030', tx, top - 22, 16, 16); poly(g, '#4a3428', [tx - 2, top - 22, tx + 18, top - 22, tx + 8, top - 30]);
        for (let k = 0; k < 16; k += 4) R(g, '#4a3428', tx + k, top - 22, 1, 16);
        R(g, '#3a2a20', tx + 2, top - 6, 1, 6); R(g, '#3a2a20', tx + 13, top - 6, 1, 6);
      }
      x += bw + rnd() * 4;
    }
    church(g, rnd, 820);
    return c;
  }

  // ---------------------------------------------------------------- near layer pieces
  // upper floors: window pattern, roofline and a few extras vary shop to shop
  function upper(g, rnd, x, w, top, col, o) {
    const lintel = Y.shade(col, 1.3), rev = Y.shade(col, 0.55), mull = Y.shade(col, 0.6);
    const style = o.win || ['grid', 'arch', 'pair', 'seg'][Math.floor(rnd() * 4)];
    const pane = (xx, yy, ww, hh, arch) => {
      const lit = rnd() < 0.35, lc = LIT[Math.floor(rnd() * LIT.length)], gc = lit ? lc : '#5a6a80';
      R(g, rev, xx - 1, yy - 1, ww + 2, hh + 1);
      if (arch) { archTop(g, rev, xx + ww / 2, yy, ww / 2 + 1); archTop(g, gc, xx + ww / 2, yy, ww / 2); }
      R(g, gc, xx, yy, ww, hh);
      winDetail(g, rnd, xx, yy, ww, hh, lit ? lc : null);
      if (ww >= 8) R(g, mull, xx + Math.floor(ww / 2), yy, 1, hh);
      R(g, Y.shade(col, 1.2), xx - 2, yy + hh, ww + 4, 2);
    };
    if (style === 'pair') {
      for (let yy = top + 14; yy + 14 <= 90; yy += 20) for (let xx = x + 9; xx + 20 <= x + w - 7; xx += 27) { R(g, lintel, xx - 2, yy - 3, 24, 2); pane(xx, yy, 9, 14); pane(xx + 11, yy, 9, 14); }
    } else if (style === 'arch') {
      for (let yy = top + 19; yy + 12 <= 90; yy += 20) for (let xx = x + 8; xx + 10 <= x + w - 6; xx += 17) { archTop(g, lintel, xx + 5, yy - 1, 7); R(g, Y.shade(col, 1.45), xx + 4, yy - 9, 2, 3); pane(xx, yy, 10, 12, true); }
    } else if (style === 'seg') { // segmental brick arches
      for (let yy = top + 15; yy + 14 <= 90; yy += 20) for (let xx = x + 8; xx + 10 <= x + w - 6; xx += 17) { poly(g, lintel, [xx - 2, yy - 1, xx + 12, yy - 1, xx + 10, yy - 4, xx, yy - 4]); pane(xx, yy, 10, 14); }
    } else {
      for (let yy = top + 14; yy + 14 <= 90; yy += 20) for (let xx = x + 8; xx + 10 <= x + w - 6; xx += 17) { R(g, lintel, xx - 1, yy - 2, 12, 2); pane(xx, yy, 10, 14); }
    }
    // roofline
    const cor = o.cornice || ['bracket', 'parapet', 'pediment', 'corbel'][Math.floor(rnd() * 4)];
    if (cor === 'parapet') {
      const pw = Math.min(56, w * 0.45), px = Math.round(x + w / 2 - pw / 2);
      R(g, Y.shade(col, 0.95), px, top - 9, pw, 9); R(g, rev, px - 1, top - 10, pw + 2, 2);
      R(g, Y.shade(col, 1.35), px + pw / 2 - 11, top - 7, 22, 7); Y.signText(g, o.date || '1908', px + pw / 2 - 11, top - 7, 22, 7, { face: 'small', col: Y.shade(col, 0.5), pad: 1, padY: 0 });
    } else if (cor === 'pediment') {
      const pw = Math.min(70, w * 0.6), px = x + w / 2 - pw / 2;
      poly(g, Y.shade(col, 1.05), [px, top, px + pw, top, px + pw / 2, top - 11]); poly(g, rev, [px + 6, top - 1, px + pw - 6, top - 1, px + pw / 2, top - 8]);
    }
    R(g, rev, x - 2, top, w + 4, 5); R(g, Y.shade(col, 1.25), x - 2, top + 5, w + 4, 1);
    if (cor === 'corbel') { for (let i = x + 2; i < x + w - 4; i += 8) archTop(g, rev, i + 3, top + 10, 3); }
    else for (let i = x; i < x + w; i += 5) R(g, rev, i, top + 6, 2, cor === 'bracket' ? 3 : 2);
    if (o.ghost) { // faded painted sign high on the brick
      g.globalAlpha = 0.45; Y.signText(g, o.ghost, x + 6, top + 8, w - 12, 8, { face: 'black', col: '#f0e8d0', max: 8 }); g.globalAlpha = 1;
    }
  }
  function shop(g, rnd, x, w, o) {
    const top = o.top != null ? o.top : 20 + rnd() * 30, col = o.color;
    if (o.brick !== false) brickTex(g, rnd, x, top, w, BASE_Y - top, col); else stoneTex(g, rnd, x, top, w, BASE_Y - top, col);
    grime(g, x, top + (BASE_Y - top) * 0.5, w, (BASE_Y - top) * 0.5, 0.2);
    R(g, Y.shade(col, 0.72), x + w - 3, top, 3, BASE_Y - top); R(g, Y.shade(col, 1.12), x, top + 8, 2, BASE_Y - top - 8);
    upper(g, rnd, x, w, top, col, o);
    R(g, Y.shade(col, 0.6), x, 92, w, 4);
    // painted sign board
    const sbg = o.signBg || '#1a3a2a';
    R(g, Y.shade(sbg, 0.6), x + 3, 96, w - 6, 16);
    R(g, sbg, x + 4, 97, w - 8, 14);
    R(g, Y.shade(sbg, 1.5), x + 4, 97, w - 8, 1); R(g, Y.shade(sbg, 0.6), x + 4, 110, w - 8, 1);
    Y.signText(g, o.sign, x + 4, 97, w - 8, 14, { face: o.font || Y.faceFor(o.sign), col: o.signFg || '#f4e8c0', max: 10, shadow: o.signShadow });
    if (o.blade) { // projecting sign
      const t = o.blade, bx = x + w - 16, by = 36, h = t.length * 8 + 4;
      R(g, '#2a2a2a', bx - 4, by + 2, 5, 1); R(g, '#2a2a2a', bx - 4, by + h - 4, 5, 1);
      R(g, '#2a2a2a', bx - 1, by - 1, 12, h + 2); R(g, o.bladeBg || sbg, bx, by, 10, h);
      for (let i = 0; i < t.length; i++) Y.signText(g, t[i], bx, by + 2 + i * 8, 10, 8, { face: 'pixel', col: o.signFg || '#f4e8c0', pad: 0, padY: 0 });
    }
    // storefront
    const gy = 126, gh = BASE_Y - gy - 6;
    if (o.front === 'open') { // roll-up door wide open, bins of produce spilling onto the sidewalk
      R(g, '#2a2420', x + 4, 113, w - 8, BASE_Y - 113);
      for (let k = 113; k < 119; k += 2) R(g, k % 4 ? '#8a9098' : '#6a7078', x + 4, k, w - 8, 2);
      const gr = g.createLinearGradient(0, 119, 0, BASE_Y); gr.addColorStop(0, '#3a3028'); gr.addColorStop(1, '#8a7258');
      g.fillStyle = gr; g.fillRect(x + 6, 119, w - 12, BASE_Y - 125);
      for (let k = x + 12; k < x + w - 12; k += 22) { R(g, '#fff4d0', k, 120, 6, 1); glow(g, k + 3, 122, 10, 'rgba(255,240,200,0.35)'); }
      if (o.display) o.display(g, x + 6, 126, w - 12, gh - 2, rnd);
      R(g, Y.shade(col, 0.45), x + 4, BASE_Y - 6, w - 8, 2);
    } else {
      const ac = o.awning || ['#2a6a3a', '#f0ece0'];
      for (let i = 0; i < w - 8; i += 6) poly(g, ac[(i / 6) % 2], [x + 4 + i, 113, x + 10 + i, 113, x + 11 + i, 123, x + 3 + i, 123]);
      for (let i = 0; i < w - 8; i += 6) R(g, Y.shade(ac[(i / 6) % 2], 0.7), x + 4 + i, 123, 6, 2);
      R(g, '#2a2420', x + 4, gy, w - 8, gh + 6);
      const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#6a5a48'); gr.addColorStop(1, '#c8b088');
      g.fillStyle = gr; g.fillRect(x + 6, gy + 2, w - 12, gh - 2);
      if (o.display) o.display(g, x + 6, gy + 2, w - 12, gh - 2, rnd);
      const panes = Math.max(2, Math.floor((w - 8) / 30));
      for (let i = 1; i < panes; i++) {
        const px = x + 6 + i * (w - 12) / panes;
        if (o.iron) { R(g, '#3a4a3a', px - 1, gy, 3, gh + 4); R(g, '#5a6a5a', px - 1, gy, 1, gh + 4); } else R(g, '#3a2a20', px, gy + 2, 1, gh - 2);
      }
      g.globalAlpha = 0.18; poly(g, '#ffffff', [x + 10, gy + 2, x + 24, gy + 2, x + 12, gy + gh, x - 2, gy + gh]); g.globalAlpha = 1;
      if (o.hand) { g.globalAlpha = 0.9; Y.signText(g, o.hand, x + 10, gy + 4, Math.min(60, w - 20), 8, { face: 'italic', col: '#f8f4e8', max: 8 }); g.globalAlpha = 1; } // hand-painted window lettering
      R(g, Y.shade(col, 0.45), x + 4, BASE_Y - 8, w - 8, 4);
    }
    if (rnd() < 0.7) poster(g, rnd, x + 1, 130 + rnd() * 10);
  }
  const DISPLAY = {
    salami(g, x, y, w, h, rnd) { // hanging salami, provolone and peppers
      R(g, '#3a2a1a', x, y + 2, w, 1);
      for (let i = 4; i < w - 4; i += 7) {
        const k = Math.floor(i / 7) % 3, l = 10 + rnd() * 8;
        R(g, '#d8d0c0', x + i + 1, y + 2, 1, 3);
        if (k === 0) { R(g, '#8a2a22', x + i, y + 5, 3, l); R(g, '#b04a40', x + i, y + 5, 1, l); }
        else if (k === 1) { g.fillStyle = '#e8c860'; g.beginPath(); g.ellipse(x + i + 1.5, y + 10, 3, 5, 0, 0, 7); g.fill(); }
        else { R(g, '#c83020', x + i, y + 5, 2, 6); R(g, '#3a8a2a', x + i + 2, y + 6, 2, 5); }
      }
      for (let i = 0; i < w - 6; i += 5) R(g, ['#e8c860', '#f0e0a0', '#c8a040'][i % 3], x + 3 + i, y + h - 7, 4, 5);
    },
    fish(g, x, y, w, h) {
      R(g, '#e8f4ff', x + 2, y + h - 12, w - 4, 10);
      for (let i = 4; i < w - 10; i += 9) { g.fillStyle = '#8fb0c4'; g.beginPath(); g.ellipse(x + i + 4, y + h - 11, 5, 2, -0.2, 0, 7); g.fill(); R(g, '#101010', x + i + 7, y + h - 12, 1, 1); }
      R(g, '#f4f4f4', x + 4, y + 4, 26, 9); Y.signText(g, 'FRESH', x + 4, y + 4, 26, 9, { face: 'pixel', col: '#2a5aa0', pad: 1 });
    },
    coffee(g, x, y, w, h) {
      for (let i = 4; i < w - 8; i += 10) { R(g, '#8a6a4a', x + i, y + h - 14, 8, 12); R(g, '#e8d8b0', x + i + 1, y + h - 11, 6, 3); }
      R(g, '#4a3020', x + w - 22, y + 6, 14, 18); R(g, '#c8a070', x + w - 20, y + 9, 10, 2);
    },
    bakery(g, x, y, w, h) {
      for (let i = 4; i < w - 8; i += 9) { g.fillStyle = '#d8a050'; g.beginPath(); g.ellipse(x + i + 4, y + h - 6, 4, 3, 0, 0, 7); g.fill(); R(g, '#f0d090', x + i + 2, y + h - 8, 3, 1); }
      for (let i = 4; i < w - 8; i += 12) { R(g, '#c88a40', x + i, y + h - 20, 10, 3); R(g, '#e8b060', x + i + 1, y + h - 20, 8, 1); }
    },
    cheese(g, x, y, w, h) {
      for (let i = 4; i < w - 8; i += 12) { g.fillStyle = '#f0c030'; g.beginPath(); g.arc(x + i + 5, y + h - 7, 5, 0, 7); g.fill(); R(g, '#d09a10', x + i + 4, y + h - 12, 2, 10); }
      for (let i = 4; i < w - 8; i += 8) poly(g, '#f8e080', [x + i, y + h - 16, x + i + 7, y + h - 16, x + i + 3.5, y + h - 22]);
    },
    asian(g, x, y, w, h) {
      for (let i = 4; i < w - 8; i += 8) { R(g, ['#e83030', '#f0c030', '#30a040'][Math.floor(i / 8) % 3], x + i, y + h - 12, 6, 10); }
      R(g, '#c02020', x + 4, y + 4, w - 8, 2);
    },
    fishOpen(g, x, y, w, h) { // fish on crushed ice, open to the street
      R(g, '#5a6a7a', x + 2, y + h - 14, w - 4, 3);
      poly(g, '#e8f4ff', [x + 2, y + h - 11, x + w - 2, y + h - 11, x + w - 6, y + h - 22, x + 6, y + h - 22]);
      for (let i = 8; i < w - 12; i += 9) { g.fillStyle = ['#8fb0c4', '#c88a7a', '#a8b8c0'][(i / 9 | 0) % 3]; g.beginPath(); g.ellipse(x + i + 4, y + h - 17 + (i % 2), 5, 2, -0.2, 0, 7); g.fill(); R(g, '#101010', x + i + 7, y + h - 18 + (i % 2), 1, 1); }
      for (let i = 10; i < w - 10; i += 26) { R(g, '#f4f4f4', x + i, y + h - 27, 12, 5); R(g, '#c02020', x + i + 2, y + h - 26, 8, 1); }
      R(g, '#3a3a40', x + 2, y + h - 11, w - 4, 9);
    },
    spiceOpen(g, x, y, w, h) { // burlap sacks and bins
      for (let i = 4; i < w - 12; i += 13) { const c = ['#c87a20', '#a03010', '#d8b040', '#6a4a20', '#e8d8a0'][(i / 13 | 0) % 5];
        R(g, '#b8a070', x + i, y + h - 14, 11, 12); R(g, '#9a8050', x + i, y + h - 14, 11, 1); R(g, c, x + i + 1, y + h - 16, 9, 3); }
      for (let i = 6; i < w - 8; i += 9) R(g, ['#c87a20', '#a03010', '#5a8a3a'][(i / 9 | 0) % 3], x + i, y + 6, 6, 8);
      R(g, '#5a3a20', x + 2, y + 14, w - 4, 2);
    },
    candy(g, x, y, w, h) { for (let i = 0; i < 30; i++) R(g, ['#ff70c0', '#70d0ff', '#ffe040', '#80ff80'][i % 4], x + 3 + (i * 7) % (w - 6), y + h - 6 - Math.floor(i / 6) * 4, 3, 3); },
    jerseys(g, x, y, w, h) { for (let i = 4; i < w - 10; i += 14) { R(g, '#141414', x + i, y + 6, 10, 14); R(g, '#ffb612', x + i, y + 12, 10, 2); R(g, '#ffb612', x + i + 3, y + 6, 4, 1); } },
  };

  // street vendor tents on the sidewalk; the stall's name is printed on the front valance
  function tent(g, rnd, x, w, o) {
    const c1 = o.c1 || '#f4f4f0', c2 = o.c2 || '#2a6a3a', top = 122;
    R(g, '#b0b4b8', x, top, 2, BASE_Y + 8 - top); R(g, '#b0b4b8', x + w - 2, top, 2, BASE_Y + 8 - top);
    poly(g, c1, [x - 2, top, x + w + 2, top, x + w - 6, top - 9, x + 6, top - 9]);
    poly(g, Y.shade(c1, 0.85), [x + w / 2, top - 9, x + w - 6, top - 9, x + w + 2, top, x + w / 2, top]);
    R(g, Y.shade(c1, 0.8), x + 6, top - 9, w - 12, 1);
    R(g, c2, x - 2, top, w + 4, 9); R(g, Y.shade(c2, 0.7), x - 2, top + 8, w + 4, 1);
    for (let i = 0; i < w + 4; i += 6) poly(g, c2, [x - 2 + i, top + 9, x + 4 + i, top + 9, x + 1 + i, top + 11]);
    if (o.sign) Y.signText(g, o.sign, x + 4, top - 9, w - 8, 9, { face: o.font || 'pixel', col: o.signFg || c2, pad: 1, padY: 1 });
    // table
    R(g, '#6a4a2a', x + 4, BASE_Y - 4, w - 8, 3); R(g, '#4a3420', x + 6, BASE_Y - 1, 2, 10); R(g, '#4a3420', x + w - 8, BASE_Y - 1, 2, 10);
    R(g, o.cloth || '#2a4a8a', x + 4, BASE_Y - 1, w - 8, 6);
    if (o.goods) o.goods(g, x + 6, BASE_Y - 4, w - 12, rnd);
  }
  const GOODS = {
    jerseys(g, x, y, w) {
      for (let i = 0; i < w - 8; i += 12) { // hanging jerseys
        R(g, '#141414', x + i, 132, 10, 13); R(g, '#141414', x + i - 2, 132, 14, 4); R(g, '#ffb612', x + i, 138, 10, 2);
      }
      for (let i = 0; i < w - 6; i += 6) R(g, i % 12 ? '#ffb612' : '#141414', x + i, y - 3, 5, 3);
    },
    produce(g, x, y, w, rnd) {
      for (let i = 0; i < w - 10; i += 12) {
        R(g, '#a8743a', x + i, y - 8, 11, 8); R(g, '#8a5a28', x + i, y - 3, 11, 1);
        const c = ['#d82a1a', '#f08a20', '#3a9a2a', '#f0d020', '#8a2a6a'][Math.floor(i / 12) % 5];
        for (let k = 0; k < 4; k++) { g.fillStyle = c; g.beginPath(); g.arc(x + i + 2 + k * 2.5, y - 9 - (k % 2), 1.8, 0, 7); g.fill(); }
      }
      R(g, '#f4f4f4', x + 2, y - 18, 16, 7); Y.signText(g, '$1', x + 2, y - 18, 16, 7, { face: 'small', col: '#d02020', pad: 1, padY: 0 });
    },
    flowers(g, x, y, w, rnd) {
      for (let i = 0; i < w - 6; i += 7) {
        R(g, '#3a6a3a', x + i + 2, y - 10, 1, 8);
        for (let k = 0; k < 3; k++) R(g, ['#ff4060', '#ffe040', '#ffffff', '#c040ff'][(i + k) % 4], x + i + k * 2, y - 13 + (k % 2) * 2, 2, 2);
        R(g, '#5a7a9a', x + i, y - 3, 6, 3);
      }
    },
    shirts(g, x, y, w) {
      const cs = ['#ffb612', '#141414', '#e8e8e8', '#2a4a8a'];
      for (let i = 0; i < w - 8; i += 12) { R(g, cs[(i / 12) % 4], x + i, 132, 10, 12); R(g, cs[(i / 12) % 4], x + i - 2, 132, 14, 3); }
      for (let i = 0; i < w - 6; i += 8) R(g, cs[(i / 8) % 4], x + i, y - 3, 7, 3);
    },
    cannoli(g, x, y, w) {
      for (let i = 0; i < w - 8; i += 7) { R(g, '#d8a050', x + i, y - 4, 6, 3); R(g, '#fff6e0', x + i, y - 4, 1, 3); R(g, '#fff6e0', x + i + 5, y - 4, 1, 3); }
      R(g, '#e8e0d0', x + w - 14, y - 14, 10, 10); R(g, '#c02020', x + w - 14, y - 14, 10, 2);
    },
  };

  function crossStreet(g, rnd, x, w, name) {
    for (let i = 0; i < 4; i++) {
      const bx = x + 4 + i * (w / 4), bw = w / 4 - 3, top = 40 + rnd() * 40, col = ['#8a5a4a', '#9a6a52', '#7a5040'][i % 3];
      brickTex(g, rnd, bx, top, bw, BASE_Y - top, col);
      windows(g, rnd, bx + 2, top + 4, bw - 4, BASE_Y - top - 14, 2, 3, 2, 3, ['#e8e0d0'], Y.shade(col, 0.6), 0.35);
    }
    const gr = g.createLinearGradient(0, 40, 0, BASE_Y); gr.addColorStop(0, 'rgba(216,228,238,0.25)'); gr.addColorStop(1, 'rgba(40,30,40,0.35)');
    g.fillStyle = gr; g.fillRect(x, 40, w, BASE_Y - 40);
    poly(g, '#5a5a62', [x, BASE_Y, x + w, BASE_Y, x + w * 0.62, 150, x + w * 0.38, 150]);
    for (let i = 0; i < 4; i++) R(g, '#e8d870', x + w / 2 - 1, 154 + i * 4, 2, 2);
    R(g, '#5a6068', x + 8, 70, 2, BASE_Y + 20 - 70);
    const sw = Y.textWidth(name, 1) + 8;
    R(g, '#1a6a3a', x + 9 - sw / 2, 64, sw, 10); R(g, '#ffffff', x + 9 - sw / 2, 64, sw, 1);
    Y.signText(g, name, x + 9 - sw / 2, 65, sw, 9, { face: 'pixel', col: '#ffffff', pad: 1, padY: 1 });
    R(g, '#c8c8d0', x, BASE_Y - 1, 4, 1); R(g, '#c8c8d0', x + w - 4, BASE_Y - 1, 4, 1);
  }

  // long brick warehouse: pilastered bays, arched industrial windows, painted signs, a covered loading dock
  // with numbered doors (o.num is the first door number; numbers run in order like a real dock)
  function warehouse(g, rnd, x0, x1, o) {
    const col = o.color || '#8a4a3a', top = o.top || 10, bay = 120;
    brickTex(g, rnd, x0, top, x1 - x0, BASE_Y - top, col);
    grime(g, x0, 80, x1 - x0, BASE_Y - 80, 0.25);
    // coping, and a stepped parapet over every third bay
    R(g, Y.shade(col, 0.55), x0, top, x1 - x0, 4); R(g, Y.shade(col, 1.2), x0, top + 4, x1 - x0, 1); R(g, '#c8c0b0', x0, top - 1, x1 - x0, 1);
    for (let bx = x0, b = 0; bx < x1; bx += bay, b++) {
      // pilaster with a stone cap
      R(g, Y.shade(col, 0.86), bx, top + 5, 8, 107 - top); R(g, Y.shade(col, 1.12), bx, top + 5, 2, 107 - top); R(g, '#c8b898', bx - 1, top + 5, 10, 3);
      if (b % 3 === 1 && bx + bay <= x1) {
        const px = bx + 30, pw = bay - 52;
        R(g, Y.shade(col, 0.95), px, top - 8, pw, 8); R(g, '#c8b898', px - 1, top - 9, pw + 2, 2);
        R(g, Y.shade(col, 0.95), px + 10, top - 13, pw - 20, 5); R(g, '#c8b898', px + 9, top - 14, pw - 18, 2);
      }
      // two arched industrial windows per bay, small panes, a few panes swung open or patched
      for (let k = 0; k < 2; k++) {
        const xx = bx + 20 + k * 50; if (xx + 34 > x1) continue;
        const wy = top + 16, wh = Math.min(30, 86 - wy);
        if (wh < 14) continue;
        R(g, Y.shade(col, 0.55), xx - 1, wy - 1, 36, wh + 1); archTop(g, Y.shade(col, 1.25), xx + 17, wy - 1, 8);
        R(g, '#6a7a8a', xx, wy, 34, wh);
        for (let kk = 0; kk < 34; kk += 5.6) R(g, '#3a3a40', xx + kk, wy, 1, wh);
        for (let kk = 0; kk < wh; kk += 6) R(g, '#3a3a40', xx, wy + kk, 34, 1);
        for (let p = 0; p < 3; p++) { const r = rnd(); if (r < 0.5) R(g, r < 0.2 ? '#c8d8e8' : r < 0.35 ? '#4a4a50' : '#8a9aaa', xx + 1 + Math.floor(rnd() * 6) * 5.6, wy + 1 + Math.floor(rnd() * (wh / 6)) * 6, 4, 5); }
        R(g, Y.shade(col, 1.25), xx - 2, wy + wh, 38, 2);
      }
    }
    // painted company signs on the brick, one every few bays
    if (o.sign) {
      for (let bx = x0 + bay, b = 0; bx + bay <= x1; bx += bay * 3, b++) {
        const t = Array.isArray(o.sign) ? o.sign[b % o.sign.length] : o.sign, sw = bay - 16, sx = bx + 12, sy = Math.min(Math.max(top + 50, 90), 92);
        R(g, '#1a1a1a', sx - 1, sy - 1, sw + 2, 18); R(g, o.signBg || '#f0e8d0', sx, sy, sw, 16);
        Y.signText(g, t, sx, sy, sw, 16, { face: o.font || Y.faceFor(t, ['serif', 'black', 'sans', 'mono']), col: o.signFg || '#8a2a1a', max: 11, pad: 4 });
      }
    }
    if (o.ghost) { const gx = x0 + bay * 2 + 14, gw = bay * 2 - 28; g.globalAlpha = 0.25; R(g, '#e8dcc0', gx, top + 49, gw, 18); g.globalAlpha = 0.55; Y.signText(g, o.ghost, gx, top + 50, gw, 16, { face: 'black', col: '#f4ecd8', max: 12 }); g.globalAlpha = 1; }
    // loading dock: canopy on brackets, roll-up doors, numbered plates
    const dockTop = 138;
    R(g, '#3a3436', x0, 112, x1 - x0, 4); // canopy
    R(g, '#5a5458', x0, 116, x1 - x0, 2); R(g, '#7a7478', x0, 111, x1 - x0, 1);
    for (let xx = x0; xx < x1; xx += 60) { R(g, '#3a3436', xx + 2, 116, 2, dockTop - 116); g.strokeStyle = '#3a3436'; g.lineWidth = 1; g.beginPath(); g.moveTo(xx + 3, 104); g.lineTo(xx + 12, 112); g.stroke(); }
    let num = o.num || 1;
    for (let xx = x0 + 10; xx + 36 < x1; xx += 60, num++) {
      R(g, '#2a2224', xx - 1, 117, 38, dockTop - 117 + 1);
      const r = rnd();
      if (r < 0.35) { // open: stacked produce cartons inside, a lamp in the dark
        R(g, '#18141a', xx, 118, 36, dockTop - 118);
        R(g, '#fff0c8', xx + 16, 126, 4, 1); glow(g, xx + 18, 128, 12, 'rgba(255,230,180,0.3)');
        for (let k = 0; k < 3; k++) { const h = 6 + Math.floor(rnd() * 2) * 5; for (let yy = dockTop - 5; yy >= dockTop - h - 4; yy -= 5) { const c = ['#a8743a', '#c89a5a', '#8a6a3a'][(k + yy) % 3]; R(g, c, xx + 3 + k * 11, yy, 10, 5); R(g, Y.shade(c, 0.7), xx + 3 + k * 11, yy + 4, 10, 1); } }
        R(g, '#9aa0a8', xx, 118, 36, 4);
      } else if (r < 0.55) { // half open
        for (let k = 118; k < 128; k += 3) R(g, k % 6 ? '#9aa0a8' : '#7a8088', xx, k, 36, 3);
        R(g, '#18141a', xx, 129, 36, dockTop - 129); for (let k = 0; k < 3; k++) R(g, '#a8743a', xx + 4 + k * 11, dockTop - 6, 9, 6);
      } else {
        for (let k = 118; k < dockTop; k += 3) R(g, k % 6 ? '#9aa0a8' : '#7a8088', xx, k, 36, 3);
        R(g, '#5a6068', xx + 15, dockTop - 3, 6, 2); // handle
        if (rnd() < 0.15) graffiti(g, rnd, xx + 6, 126, 20);
      }
      if (!(o.hide || []).some(([a, b]) => xx + 25 > a && xx + 11 < b)) { // plates behind parked trucks are left off
        R(g, '#1a1a1a', xx + 11, 119, 14, 7);
        Y.signText(g, String(num), xx + 11, 119, 14, 7, { face: 'small', col: '#f0e8d0', pad: 1, padY: 1 });
      }
    }
    // dock platform
    R(g, '#6a6264', x0, dockTop, x1 - x0, BASE_Y - dockTop);
    R(g, '#8a8284', x0, dockTop, x1 - x0, 2);
    R(g, '#e8c020', x0, dockTop + 2, x1 - x0, 2);
    for (let xx = x0; xx < x1; xx += 8) R(g, '#141414', xx, dockTop + 2, 4, 2);
    for (let xx = x0; xx < x1; xx += 7) R(g, Y.shade('#6a6264', 0.9 + ((xx * 13) % 5) * 0.04), xx, dockTop + 6, 6, BASE_Y - dockTop - 7); // weathered concrete
    for (let xx = x0 + 30; xx < x1; xx += 60) { R(g, '#1a1a1a', xx, dockTop + 8, 10, 14); R(g, '#3a3a3a', xx + 2, dockTop + 10, 6, 10); } // rubber bumpers
    for (let xx = x0 + 52; xx < x1; xx += 180) { R(g, '#4a4a4e', xx, dockTop + 4, 1, BASE_Y - dockTop - 4); for (let k = dockTop + 6; k < BASE_Y; k += 4) R(g, '#4a4a4e', xx - 3, k, 7, 1); } // steel steps
  }
  // a box truck backed up to a dock door, seen from behind
  function truckRear(g, x, c) {
    R(g, '#1a1a1a', x - 1, 112, 42, 56); R(g, c || '#e8e8e8', x, 113, 40, 44);
    R(g, Y.shade(c || '#e8e8e8', 0.85), x + 19, 113, 2, 44); R(g, '#8a8a8a', x + 9, 118, 1, 36); R(g, '#8a8a8a', x + 30, 118, 1, 36);
    R(g, '#3a3a3a', x, 157, 40, 5); R(g, '#e8c020', x + 2, 158, 6, 2); R(g, '#e8c020', x + 32, 158, 6, 2);
    R(g, '#c02020', x + 1, 150, 3, 5); R(g, '#c02020', x + 36, 150, 3, 5);
    R(g, '#1a1a1a', x + 2, 162, 10, 7); R(g, '#1a1a1a', x + 28, 162, 10, 7);
  }
  // a hand truck stacked with cartons
  function handTruck(g, x) {
    R(g, '#5a6068', x, 146, 1, 24); R(g, '#5a6068', x, 168, 8, 1);
    for (let k = 0; k < 3; k++) { const c = ['#c89a5a', '#a8743a', '#d8c090'][k]; R(g, c, x + 1, 161 - k * 7, 9, 7); R(g, Y.shade(c, 0.7), x + 1, 167 - k * 7, 9, 1); }
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + 2, 169, 2, 0, 7); g.fill();
  }
  function pallets(g, rnd, x) {
    R(g, '#8a6a3a', x, BASE_Y - 4, 26, 4); R(g, '#6a4a2a', x + 2, BASE_Y - 2, 2, 3); R(g, '#6a4a2a', x + 22, BASE_Y - 2, 2, 3);
    for (let k = 0; k < 2 + rnd() * 2; k++) { const c = ['#c89a5a', '#a8743a', '#d8c090'][k % 3]; R(g, c, x + 1, BASE_Y - 12 - k * 8, 24, 8); R(g, Y.shade(c, 0.7), x + 1, BASE_Y - 5 - k * 8, 24, 1); R(g, ['#e8d040', '#d83020', '#f0e8d0'][k % 3], x + 8, BASE_Y - 10 - k * 8, 10, 4); }
  }
  function forklift(g, x) {
    R(g, '#e8b818', x, 140, 26, 20); R(g, '#c89810', x, 156, 26, 4);
    R(g, '#2a2a2a', x + 4, 128, 2, 14); R(g, '#2a2a2a', x + 20, 128, 2, 14); R(g, '#2a2a2a', x + 4, 128, 18, 2);
    R(g, '#3a3a3a', x - 8, 120, 3, 46); R(g, '#3a3a3a', x - 16, 162, 12, 2);
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + 6, 164, 5, 0, 7); g.arc(x + 21, 164, 5, 0, 7); g.fill();
  }
  function crates(g, rnd, x) {
    const P = ['#e8a020', '#c02020', '#40a030', '#f0d040', '#8a3aa0', '#e86020'];
    for (let k = 0; k < 3; k++) {
      const cx = x + (k % 2) * 16 + (k === 2 ? 8 : 0), cy = BASE_Y + 2 - (k === 2 ? 9 : 0), col = P[Math.floor(rnd() * P.length)];
      R(g, '#8a6a40', cx, cy - 8, 15, 9); R(g, '#6a4e2e', cx, cy - 4, 15, 1); R(g, '#a8844e', cx, cy - 8, 15, 1);
      for (let i = 0; i < 6; i++) { g.fillStyle = Y.shade(col, 0.85 + rnd() * 0.3); g.beginPath(); g.arc(cx + 2 + i * 2.2, cy - 9 - (i % 2), 1.8, 0, 7); g.fill(); }
    }
  }
  function lampPost(g, x) {
    R(g, '#2a3a2a', x - 1, 60, 3, BASE_Y + 14 - 60); R(g, '#2a3a2a', x - 3, BASE_Y + 8, 7, 6);
    R(g, '#2a3a2a', x - 4, 58, 9, 3); poly(g, '#2a3a2a', [x - 4, 58, x + 5, 58, x + 0.5, 52]);
    R(g, '#f8f4e0', x - 2, 61, 5, 5);
    // market banner
    R(g, '#ffb612', x + 2, 70, 12, 22); R(g, '#141414', x + 2, 70, 12, 2); poly(g, '#ffb612', [x + 2, 92, x + 14, 92, x + 8, 96]);
    Y.signText(g, 'S', x + 2, 73, 12, 8, { face: 'pixel', col: '#141414', pad: 0, padY: 0 }); Y.signText(g, 'D', x + 2, 81, 12, 8, { face: 'pixel', col: '#141414', pad: 0, padY: 0 });
  }
  function foodTruck(g, x) {
    R(g, '#f4f4f0', x, 120, 80, 46); R(g, '#e8c020', x, 120, 80, 4); R(g, '#c02020', x, 150, 80, 4);
    R(g, '#2a2a2a', x + 10, 130, 44, 16); R(g, '#fff0c0', x + 12, 132, 40, 12);
    Y.signText(g, 'PIEROGI TRUCK', x + 4, 154, 72, 10, { face: 'black', col: '#c02020', max: 9 });
    R(g, '#f4f4f0', x + 80, 132, 18, 34); R(g, '#8ab0d0', x + 84, 135, 12, 12);
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + 16, 168, 7, 0, 7); g.arc(x + 82, 168, 7, 0, 7); g.fill();
    g.fillStyle = '#8a8a8a'; g.beginPath(); g.arc(x + 16, 168, 3, 0, 7); g.arc(x + 82, 168, 3, 0, 7); g.fill();
    R(g, '#6a4a2a', x + 12, 146, 40, 2);
  }

  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(299);
    // ---- A: Penn Ave market row
    const A = [
      [0, 150, { color: '#8a4a3a', sign: 'MACARONI CO. ITALIAN GROCERS', font: 'serif', signBg: '#1a5a2a', awning: ['#1a5a2a', '#f0ece0'], display: DISPLAY.salami, top: 12, win: 'seg', cornice: 'parapet', date: '1904' }],
      [150, 140, { color: '#6a7a8a', brick: false, sign: "SAMMY'S FISH MARKET", font: 'black', signBg: '#1a3a7a', front: 'open', display: DISPLAY.fishOpen, win: 'grid', cornice: 'bracket', blade: 'FISH', bladeBg: '#1a3a7a' }],
      [290, 130, { color: '#7a4a34', sign: 'STRIP COFFEE ROASTERS', font: 'italic', signBg: '#3a2418', awning: ['#3a2418', '#c8a070'], display: DISPLAY.coffee, top: 36, win: 'arch', cornice: 'corbel' }],
      [420, 150, { color: '#9a5a44', sign: 'PIEROGI HAUS', font: 'tall', signBg: '#e8e0d0', signFg: '#a01818', awning: ['#a01818', '#f0ece0'], display: DISPLAY.bakery, top: 4, win: 'pair', cornice: 'pediment' }],
      [570, 130, { color: '#a8603a', sign: 'BLACK N GOLD OUTLET', font: 'black', signBg: '#141414', signFg: '#ffb612', awning: ['#ffb612', '#141414'], display: DISPLAY.jerseys, win: 'grid', cornice: 'parapet', date: '1921', iron: true }],
      [700, 160, { color: '#7a3a2e', sign: 'GOLDEN DRAGON MARKET', font: 'serif', signBg: '#a01818', signFg: '#ffd040', awning: ['#a01818', '#ffd040'], display: DISPLAY.asian, top: 20, win: 'seg', cornice: 'bracket' }],
      [860, 140, { color: '#8a6a58', brick: false, sign: 'BREAD & BISCOTTI', font: 'italic', signBg: '#e8dcc0', signFg: '#5a3018', awning: ['#c88a40', '#f0ece0'], display: DISPLAY.bakery, win: 'arch', cornice: 'pediment', hand: 'HOT BREAD' }],
    ];
    A.forEach(([x, ww, o]) => shop(g, rnd, x, ww, o));
    crossStreet(g, rnd, 1000, 80, '21ST ST');
    // ---- B: more shops
    const B = [
      [1080, 140, { color: '#9a6a4a', sign: 'SAY CHEESE', font: 'black', signBg: '#f0c030', signFg: '#5a3010', awning: ['#f0c030', '#f8f0d0'], display: DISPLAY.cheese, top: 30, win: 'pair', cornice: 'corbel' }],
      [1220, 150, { color: '#6a4a40', sign: 'SPICE HOUSE', font: 'serif', signBg: '#a04010', front: 'open', display: DISPLAY.spiceOpen, win: 'arch', cornice: 'parapet', date: '1899' }],
      [1370, 130, { color: '#a86a4a', sign: 'SWEETS & NUTS', font: 'italic', signBg: '#ff70c0', signFg: '#ffffff', awning: ['#ff70c0', '#ffffff'], display: DISPLAY.candy, top: 44, win: 'grid', cornice: 'pediment' }],
      [1500, 160, { color: '#7a4034', sign: 'SAL\'S MEATS - BUTCHER', font: 'mono', signBg: '#f4f4f0', signFg: '#a01818', awning: ['#a01818', '#f4f4f0'], display: DISPLAY.salami, top: 8, win: 'seg', cornice: 'bracket', iron: true }],
      [1660, 150, { color: '#8a5a4a', sign: 'YINZ GIFTS N\' THAT', font: 'tall', signBg: '#141414', signFg: '#ffb612', awning: ['#ffb612', '#141414'], display: DISPLAY.jerseys, win: 'pair', cornice: 'corbel' }],
      [1810, 140, { color: '#6a7a8a', brick: false, sign: 'FISH SAMMICH SHACK', font: 'sans', signBg: '#2a5aa0', awning: ['#2a5aa0', '#ffffff'], display: DISPLAY.fish, top: 36, win: 'grid', cornice: 'parapet', date: '1930', blade: 'EAT', bladeBg: '#c02020' }],
    ];
    B.forEach(([x, ww, o]) => shop(g, rnd, x, ww, o));
    // red lanterns over the Asian market
    for (let i = 0; i < 6; i++) { const lx = 712 + i * 24; R(g, '#1a1a1a', lx + 2, 113, 1, 4); g.fillStyle = '#e02020'; g.beginPath(); g.ellipse(lx + 2.5, 121, 4, 5, 0, 0, 7); g.fill(); R(g, '#ffd040', lx + 1, 116, 3, 1); R(g, '#ffd040', lx + 1, 126, 3, 1); glow(g, lx + 2, 121, 10, 'rgba(255,80,40,0.35)'); }
    crossStreet(g, rnd, 1960, 80, '18TH ST');
    // ---- C: wholesale warehouses
    warehouse(g, rnd, 2040, 2760, { color: '#8a4a3a', sign: ['WHOLESALE PRODUCE', 'FRUIT AUCTION'], top: 22, num: 1, ghost: 'BANANAS - CITRUS - MELONS', hide: [[2116, 2222], [2488, 2532]] });
    warehouse(g, rnd, 2760, 3420, { color: '#9a5a44', sign: ['BUTCHER & SONS', 'MEATS - POULTRY'], signBg: '#f4f4f0', signFg: '#a01818', top: 40, num: 14, hide: [[2968, 3008], [3148, 3192]] });
    crossStreet(g, rnd, 3420, 80, '16TH ST');
    // ---- D: the produce terminal (boss arena)
    warehouse(g, rnd, 3500, w, { color: '#9a4a36', sign: ['PRODUCE TERMINAL', 'STRIP MARKET HALL'], signBg: '#1a3a2a', signFg: '#f4e8c0', top: 46, num: 1, hide: [[3968, 4012]] });
    // rooftop flagpoles on the terminal
    for (let x = 3560; x < w; x += 260) { R(g, '#d8d8d8', x, 0, 1, 46); poly(g, x % 520 < 260 ? '#ffb612' : '#1a3a8a', [x + 1, 2, x + 15, 5, x + 1, 9]); }
    // terminal clock tower
    const ct = 4230;
    brickTex(g, rnd, ct, -20, 56, 70, '#a85a40');
    R(g, '#6a3a2a', ct - 4, -20, 64, 4); R(g, '#c8b898', ct - 2, 46, 60, 3);
    R(g, '#6a3a2a', ct + 12, 14, 32, 32); g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(ct + 28, 30, 14, 0, 7); g.fill();
    for (let k = 0; k < 12; k++) R(g, '#5a4a30', ct + 28 + Math.round(Math.sin(k * 0.5236) * 11), 30 - Math.round(Math.cos(k * 0.5236) * 11), 1, 1);
    g.strokeStyle = '#2a2010'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ct + 28, 30); g.lineTo(ct + 28, 20); g.moveTo(ct + 28, 30); g.lineTo(ct + 34, 33); g.stroke();

    // ---- sidewalk: brick pavers on Penn Ave, then a concrete apron along the docks to the end
    const sideEnd = 2040;
    R(g, '#8a5a4a', 0, BASE_Y, sideEnd, CURB_Y - BASE_Y);
    for (let y = BASE_Y; y < CURB_Y; y += 4) for (let x = ((y - BASE_Y) / 4 % 2) * 4; x < sideEnd; x += 8) R(g, rnd() < 0.5 ? '#9a6a54' : '#8a5e4a', x, y, 7, 3);
    for (let x = 60; x < sideEnd; x += 230) { R(g, '#6a6a70', x, BASE_Y + 6, 12, 12); R(g, '#4a3a2a', x + 2, BASE_Y + 8, 8, 8); } // tree grates
    Y.BGU.sidewalkDetail(g, rnd, 0, sideEnd);
    R(g, '#c8b8a8', 0, BASE_Y, sideEnd, 1);
    // dock apron (concrete slabs, oil stains, a painted fire lane) in front of the warehouses and terminal
    const ag = g.createLinearGradient(0, BASE_Y, 0, CURB_Y); ag.addColorStop(0, '#86868c'); ag.addColorStop(1, '#9a9aa0');
    g.fillStyle = ag; g.fillRect(sideEnd, BASE_Y, w - sideEnd, CURB_Y - BASE_Y);
    for (let x = sideEnd; x < w; x += 30) { R(g, '#74747a', x, BASE_Y, 1, CURB_Y - BASE_Y); }
    R(g, '#74747a', sideEnd, BASE_Y + 13, w - sideEnd, 1);
    Y.BGU.sidewalkDetail(g, rnd, sideEnd, w);
    for (let x = sideEnd + 20; x < w; x += 4) R(g, '#c8a020', x, CURB_Y - 4, 2, 1); // worn yellow line
    R(g, '#a89088', sideEnd - 2, BASE_Y, 4, CURB_Y - BASE_Y); // granite edging where the pavers stop
    // ---- street: asphalt with old cobbles showing and trolley rails
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#4a4a52'); st.addColorStop(1, '#5a5a62');
    g.fillStyle = st; g.fillRect(0, CURB_Y, w, H - CURB_Y);
    R(g, '#c8c8d0', 0, CURB_Y, w, 2); R(g, '#6a6a72', 0, CURB_Y + 2, w, 2);
    for (let i = 0; i < 3200; i++) R(g, rnd() < 0.5 ? '#3e3e46' : '#62626a', rnd() * w, CURB_Y + 4 + rnd() * (H - CURB_Y - 4), 1, 1);
    for (let k = 0; k < 14; k++) { // cobblestone patches where the asphalt wore through
      const px = rnd() * w, py = 210 + rnd() * 40, pw = 30 + rnd() * 60;
      for (let y = 0; y < 14; y += 4) for (let x = (y % 8) ? 3 : 0; x < pw; x += 6) R(g, rnd() < 0.5 ? '#6a6460' : '#7a7470', px + x, py + y, 5, 3);
    }
    for (const ry of [224, 236]) { R(g, '#8a8a92', 0, ry, w, 1); R(g, '#2a2a30', 0, ry + 1, w, 1); } // old trolley rails
    Y.BGU.streetDetail(g, rnd, 0, w);
    // crosswalks and curb cuts at the side streets
    for (const cx of [1000, 1960, 3420]) {
      for (let y = CURB_Y + 6; y < H - 2; y += 9) { g.globalAlpha = 0.8; R(g, '#e4e4ec', cx + 6, y, 68, 5); g.globalAlpha = 1; }
      R(g, cx < sideEnd ? '#9a8a80' : '#9a9aa0', cx, BASE_Y, 80, CURB_Y - BASE_Y); R(g, '#e8c020', cx + 30, CURB_Y - 6, 20, 4);
      for (let k = cx + 31; k < cx + 50; k += 3) R(g, '#a88a10', k, CURB_Y - 5, 1, 2);
    }
    // ---- furniture
    const lamps = [150, 420, 700, 1220, 1500, 1810];
    lamps.forEach((x) => lampPost(g, x));
    // vendor tents in front of the shops
    tent(g, rnd, 40, 76, { sign: '3 FER $20', font: 'black', c1: '#ffb612', c2: '#141414', cloth: '#141414', goods: GOODS.jerseys });
    tent(g, rnd, 300, 70, { sign: 'FARM FRESH', font: 'sans', c1: '#f4f4f0', c2: '#2a6a3a', cloth: '#2a6a3a', goods: GOODS.produce });
    tent(g, rnd, 600, 62, { sign: 'FLOWERS', font: 'italic', c1: '#f4f4f0', c2: '#c04080', cloth: '#5a2a5a', goods: GOODS.flowers });
    tent(g, rnd, 1130, 70, { sign: "YINZ T'S", font: 'bold', c1: '#e8e8e8', c2: '#2a4a8a', cloth: '#2a4a8a', goods: GOODS.shirts });
    tent(g, rnd, 1410, 64, { sign: 'CANNOLI', font: 'serif', c1: '#f4f4f0', c2: '#2a8a3a', signFg: '#c02020', cloth: '#c02020', goods: GOODS.cannoli });
    tent(g, rnd, 1700, 76, { sign: 'PRODUCE', font: 'condensed', c1: '#f0e0a0', c2: '#a04010', cloth: '#6a4a2a', goods: GOODS.produce });
    // crates of produce out front, chalkboards, bunting between the lamps, Saturday shoppers
    for (const x of [232, 530, 985 - 30, 1310, 1600, 1890]) crates(g, rnd, x);
    chalk(g, 266, ['LATTE', '$3']); chalk(g, 562, ['3 FER', '$20']); chalk(g, 921, ['FRESH', 'BREAD']); chalk(g, 1662, ['PARK', '$10']);
    for (let i = 0; i + 1 < lamps.length; i++) if (lamps[i + 1] - lamps[i] < 300) bunting(g, lamps[i] + 1, lamps[i + 1] + 1, 63, ['#ffb612', '#141414', '#f4f4f0'], 9);
    baseShadow(g, 0, w);
    for (const x of [30, 64, 96, 210, 330, 372, 470, 640, 668, 760, 850, 1120, 1176, 1265, 1455, 1488, 1560, 1735, 1780, 1860])
      shopper(g, rnd, x, BASE_Y + 4 + Math.floor(rnd() * 3), { fade: 0.88 });
    foodTruck(g, 2120);
    truckRear(g, 2490, '#e8e4dc'); truckRear(g, 3150, '#c8d8e8'); truckRear(g, 3970, '#f0e0c0');
    for (let x = 2300; x < 3400; x += 150 + rnd() * 60) if (Math.abs(x - 2510) > 40 && Math.abs(x - 3170) > 40) pallets(g, rnd, x);
    forklift(g, 2980);
    handTruck(g, 2660); handTruck(g, 3330); handTruck(g, 4420);
    for (let x = 3600; x < w - 40; x += 180 + rnd() * 80) if (Math.abs(x - 3990) > 40) pallets(g, rnd, x);
    for (const x of [2232, 2900, 3700, 4600]) shopper(g, rnd, x, BASE_Y + 3, { fade: 0.85, coats: ['#3a5a8a', '#8a6a3a', '#5a5a5a', '#2a4a2a'], bags: false }); // dock hands
    return c;
  }
  // sidewalk chalkboard (A-frame), two short lines
  function chalk(g, x, lines) {
    poly(g, '#5a3a20', [x, BASE_Y + 8, x + 3, BASE_Y - 22, x + 29, BASE_Y - 22, x + 32, BASE_Y + 8]);
    R(g, '#2a3028', x + 3, BASE_Y - 20, 26, 21);
    Y.signText(g, lines[0], x + 3, BASE_Y - 20, 26, 10, { face: 'condensed', col: '#f4f4f0', pad: 1, padY: 1 });
    Y.signText(g, lines[1], x + 3, BASE_Y - 10, 26, 10, { face: 'condensed', col: '#ffd060', pad: 1, padY: 1 });
  }

  // banners flutter, lanterns sway, coffee roaster steam
  function anim(g, cx, t) {
    const vents = [350, 1290];
    for (const x of vents) {
      const sx = x - cx;
      if (sx < -30 || sx > W + 30) continue;
      for (let i = 0; i < 4; i++) {
        const ph = ((t * 0.5 + i * 25) % 100) / 100;
        g.globalAlpha = 0.35 * (1 - ph); g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(sx + Math.sin(t * 0.04 + i) * 5 * ph, 30 - ph * 30, 3 + ph * 8, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      R(g, '#3a3a3a', sx - 2, 30, 4, 8);
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.strip = () => new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
    near: buildNear(),
    grade: makeGrade({ top: 'rgba(255,190,110,0.14)', vig: 'rgba(30,16,0,0.22)' }),
    pigeons: [{ x: 260, y: 182 }, { x: 272, y: 188 }, { x: 900, y: 184 }, { x: 1600, y: 186 }, { x: 1612, y: 181 }, { x: 2600, y: 188 }, { x: 3200, y: 184 }, { x: 3900, y: 186 }],
    anim,
  });
})(window.Y);
