'use strict';
// Stage 3 — Belvedere's on Butler Street, Lawrenceville. Outside on the street at
// night, round the side to the parking-lot door, then (after a fade) inside: the bar,
// the game room and the 80s-night back room. The near layer holds both places side
// by side with a gap; the game keeps the camera in one 'area' at a time.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 4700;
  const { R, poly, glow, windows, brickTex, stoneTex, grime, winDetail, poster, graffiti, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.08, far: 0.22, mid: 0.5 };
  const LIT = ['#ffd889', '#ffe7b0', '#f6c86a', '#fff2cf'];
  const EXT_END = 1150;  // the street scene ends here (camera max 670)
  const WX0 = 1000;      // back edge of the bar's side wall, outside (wall runs toward the viewer)
  const INT_X = 1300;    // the interior starts here
  const IW0 = 1430;      // back edge of the inside wall with the door we came through
  const K = 1.3;         // wall slant: px of x per px of depth
  const TH = 330, TW = 150; // wall texture size
  const BAR0 = 1500, BAR1 = 2520, ROOM_X = 2600, STAGE_X = 3600, PLAT0 = 4180, PLAT1 = 4740;

  // ---------------------------------------------------------------- night sky + distant hills
  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 190);
    gr.addColorStop(0, '#060414'); gr.addColorStop(0.5, '#140c30'); gr.addColorStop(0.85, '#3a1a48'); gr.addColorStop(1, '#6a2a50');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(301);
    for (let i = 0; i < 110; i++) { g.globalAlpha = 0.3 + rnd() * 0.7; R(g, '#ffffff', rnd() * W, rnd() * 90, 1, 1); }
    g.globalAlpha = 1;
    g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(90, 30, 8, 0, 7); g.fill();
    g.fillStyle = '#140c30'; g.beginPath(); g.arc(94, 27, 7, 0, 7); g.fill(); // crescent
    return c;
  }
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(311);
    g.fillStyle = '#1a1430'; g.beginPath(); g.moveTo(0, 200);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, 112 + Math.sin(x * 0.015) * 8 + Math.sin(x * 0.05) * 3);
    g.lineTo(w, 200); g.fill();
    for (let i = 0; i < 160; i++) { const x = rnd() * w; R(g, rnd() < 0.7 ? '#ffd080' : '#ffffff', x, 122 + Math.sin(x * 0.015) * 8 + rnd() * 60, 1, 1); }
    return c;
  }
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(321);
    // smokestacks of an old arsenal / mill, a church spire, rowhouse roofs
    for (let x = -10; x < w; x += 16 + rnd() * 18) {
      const bw = 16 + rnd() * 22, top = 120 + rnd() * 30, col = ['#2a2038', '#30243e', '#261e34'][Math.floor(rnd() * 3)];
      R(g, col, x, top, bw, 200 - top); poly(g, Y.shade(col, 0.8), [x - 1, top, x + bw + 1, top, x + bw / 2, top - 8]);
      windows(g, rnd, x + 2, top + 3, bw - 4, 40, 2, 2, 3, 4, ['#e8c070', '#ffd889'], 'rgba(0,0,0,0)', 0.25);
    }
    for (const sx of [120, 520, 760]) { R(g, '#2a1e2a', sx, 70, 8, 120); R(g, '#3a2a30', sx - 1, 70, 10, 3); R(g, '#ff3030', sx + 3, 68, 2, 2); }
    R(g, '#241c34', 330, 60, 18, 120); poly(g, '#241c34', [328, 60, 350, 60, 339, 14]); R(g, '#ffd060', 336, 78, 6, 9);
    return c;
  }
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(333);
    let x = -10;
    while (x < w) {
      const bw = 34 + rnd() * 30, top = 80 + rnd() * 40, col = ['#4a2a2a', '#3a2a36', '#4a3430', '#2e2a3e'][Math.floor(rnd() * 4)];
      R(g, col, x, top, bw, 200 - top);
      poly(g, Y.shade(col, 0.75), [x - 2, top, x + bw + 2, top, x + bw / 2, top - 12]);
      R(g, '#3a2a2a', x + bw * 0.7, top - 14, 4, 8); // chimney
      windows(g, rnd, x + 4, top + 6, bw - 8, 60, 4, 6, 5, 6, LIT, Y.shade(col, 0.6), 0.35);
      x += bw + rnd() * 3;
    }
    return c;
  }

  // ---------------------------------------------------------------- exterior: Butler St
  function rowhouse(g, rnd, x, w, o) {
    const top = o.top != null ? o.top : 34 + rnd() * 20, col = o.color;
    brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    grime(g, x, top + 50, w, BASE_Y - top - 50, 0.3);
    if (o.cornice === 'corbel') { // stepped brick corbels under a stone cap
      for (let k = 0; k < 3; k++) R(g, Y.shade(col, 0.75 + k * 0.1), x - 3 + k, top - 2 + k * 3, w + 6 - k * 2, 3);
      for (let i = x + 3; i < x + w - 3; i += 7) R(g, Y.shade(col, 0.45), i, top + 7, 3, 4);
      R(g, '#6a6470', x - 4, top - 4, w + 8, 2);
    } else if (o.cornice === 'pediment') { // a pressed-metal cornice with a little pediment and a date
      R(g, '#2a2a34', x - 3, top - 3, w + 6, 8); R(g, '#4a4a58', x - 3, top - 3, w + 6, 1);
      poly(g, '#2a2a34', [x + w / 2 - 20, top - 2, x + w / 2 + 20, top - 2, x + w / 2, top - 12]);
      for (let i = x; i < x + w; i += 4) R(g, '#1a1a22', i, top + 2, 2, 2);
      for (const bx of [x - 2, x + w - 2]) R(g, '#2a2a34', bx, top - 3, 4, 14);
      if (o.year) Y.signText(g, o.year, x + w / 2 - 9, top - 8, 18, 6, { face: 'small', col: '#8a8a9a', pad: 0, padY: 0 });
    } else {
      R(g, Y.shade(col, 0.5), x - 2, top - 2, w + 4, 6); R(g, Y.shade(col, 1.3), x - 2, top + 4, w + 4, 1);
      for (let i = x; i < x + w; i += 4) R(g, Y.shade(col, 0.5), i, top + 5, 2, 2);
    }
    const bay = o.bay ? { x0: x + w / 2 - 20, x1: x + w / 2 + 20 } : null;
    for (let yy = top + 14; yy + 16 <= 96; yy += 22) for (let xx = x + 8; xx + 11 <= x + w - 6; xx += 18) {
      if (bay && xx + 11 > bay.x0 - 2 && xx < bay.x1 + 2) continue;
      if (o.arch) { g.fillStyle = Y.shade(col, 1.25); g.beginPath(); g.arc(xx + 5.5, yy, 8, Math.PI, 0); g.fill(); R(g, Y.shade(col, 1.4), xx + 4, yy - 9, 3, 3); }
      else R(g, Y.shade(col, 1.25), xx - 2, yy - 3, 15, 3);
      R(g, Y.shade(col, 0.5), xx - 1, yy - 1, 13, 17);
      const lit = rnd() < 0.5, lc = LIT[Math.floor(rnd() * 4)];
      if (o.arch) { g.fillStyle = lit ? lc : '#1e2238'; g.beginPath(); g.arc(xx + 5.5, yy, 5.5, Math.PI, 0); g.fill(); }
      R(g, lit ? lc : '#1e2238', xx, yy, 11, 16); winDetail(g, rnd, xx, yy, 11, 16, lit ? lc : null);
      R(g, Y.shade(col, 0.5), xx + 5, yy, 1, 16); R(g, Y.shade(col, 1.2), xx - 2, yy + 16, 15, 2);
      if (lit) glow(g, xx + 5, yy + 8, 12, 'rgba(255,210,140,0.12)');
    }
    if (bay) { // a two-storey pressed-tin bay window
      const by0 = top + 8, by1 = 96, bc = o.bayC || '#3a3a48';
      R(g, Y.shade(bc, 0.6), bay.x0 - 2, by0 - 3, 44, 4); R(g, bc, bay.x0, by0, 40, by1 - by0); R(g, Y.shade(bc, 0.7), bay.x0, by0, 6, by1 - by0); R(g, Y.shade(bc, 0.7), bay.x1 - 6, by0, 6, by1 - by0);
      for (let yy = by0 + 6; yy + 16 <= by1 - 2; yy += 22) { const lit = rnd() < 0.6, lc = LIT[Math.floor(rnd() * 4)]; R(g, lit ? lc : '#1e2238', bay.x0 + 9, yy, 22, 16); winDetail(g, rnd, bay.x0 + 9, yy, 22, 16, lit ? lc : null); R(g, bc, bay.x0 + 19, yy, 2, 16); R(g, lit ? Y.shade(lc, 0.7) : '#161a2a', bay.x0 + 2, yy + 1, 3, 14); R(g, lit ? Y.shade(lc, 0.7) : '#161a2a', bay.x1 - 5, yy + 1, 3, 14); }
      poly(g, Y.shade(bc, 0.6), [bay.x0, by1, bay.x1, by1, bay.x1 - 6, by1 + 5, bay.x0 + 6, by1 + 5]);
    }
    R(g, Y.shade(col, 0.6), x, 98, w, 4);
    if (o.sign) {
      R(g, o.signBg || '#141414', x + 6, 104, w - 12, 13);
      Y.signText(g, o.sign, x + 6, 104, w - 12, 13, { face: o.font || Y.faceFor(o.sign), col: o.signFg || '#ffffff', max: 11 });
      if (o.neon) glow(g, x + w / 2, 110, w * 0.4, o.neon, 0.45);
    }
    const gy = 122;
    if (o.store) {
      R(g, '#2a2420', x + 4, gy, w - 8, BASE_Y - gy);
      const gr = g.createLinearGradient(0, gy, 0, BASE_Y); gr.addColorStop(0, Y.shade(o.store, 0.5)); gr.addColorStop(1, o.store);
      g.fillStyle = gr; g.fillRect(x + 6, gy + 2, w - 12, BASE_Y - gy - 8);
      if (o.display) o.display(g, x + 6, gy + 2, w - 12, BASE_Y - gy - 8, rnd);
      R(g, '#2a2420', x + w / 2 - 1, gy + 2, 2, BASE_Y - gy - 8);
      glow(g, x + w / 2, BASE_Y - 4, w * 0.5, 'rgba(255,190,120,0.2)');
    } else { // stoop + front door, a parlour window either side
      for (const wx of [x + 10, x + w - 23]) { R(g, Y.shade(col, 1.25), wx - 2, gy + 1, 17, 3); R(g, Y.shade(col, 0.5), wx - 1, gy + 4, 15, 24); const lit = rnd() < 0.6, lc = LIT[Math.floor(rnd() * 4)]; R(g, lit ? lc : '#1e2238', wx, gy + 5, 13, 22); winDetail(g, rnd, wx, gy + 5, 13, 22, lit ? lc : null); R(g, Y.shade(col, 0.5), wx + 6, gy + 5, 1, 22); R(g, Y.shade(col, 1.2), wx - 2, gy + 27, 17, 2); }
      R(g, '#3a1e14', x + w / 2 - 8, gy + 4, 16, BASE_Y - gy - 14); R(g, '#e8c070', x + w / 2 - 6, gy + 6, 12, 5);
      R(g, '#d8b060', x + w / 2 + 4, gy + 22, 2, 2);
      for (let k = 0; k < 3; k++) R(g, '#8a8a90', x + w / 2 - 12 - k * 2, BASE_Y - 10 + k * 3, 24 + k * 4, 3);
      R(g, '#1a1a1a', x + w / 2 - 16, BASE_Y - 22, 1, 22); R(g, '#1a1a1a', x + w / 2 + 15, BASE_Y - 22, 1, 22); // railings
    }
    if (rnd() < 0.6) poster(g, rnd, x + 2, 130 + rnd() * 10);
    if (rnd() < 0.5) graffiti(g, rnd, x + 8, 156, 22);
    if (o.awning) { // a canvas awning over the shop window
      const ac = o.awning;
      for (let i = 0; i < w - 8; i += 5) poly(g, ac[(i / 5) % 2], [x + 4 + i, 118, x + 9 + i, 118, x + 10 + i, 126, x + 3 + i, 126]);
      R(g, Y.shade(ac[0], 0.6), x + 3, 126, w - 6, 2); R(g, 'rgba(0,0,0,0.3)', x + 6, 128, w - 12, 3);
    }
    if (o.blade) { // a neon blade sign sticking out over the sidewalk
      const bx = o.bladeX != null ? o.bladeX : x + w - 8, t = o.blade, bh = t.length * 8 + 5;
      R(g, '#1a1a1a', bx - 2, 52, 1, bh + 4); R(g, '#1a1a1a', bx - 2, 54, 6, 1); R(g, '#1a1a1a', bx - 2, 52 + bh, 6, 1);
      glow(g, bx + 9, 50 + bh / 2, bh * 0.7, o.bladeGlow, 0.7); // glow first, so it never washes over the letters
      const trim = Y.shade(o.bladeCol, 0.55);
      R(g, '#0c0a14', bx + 2, 49, 14, bh + 2); R(g, '#16101e', bx + 3, 50, 12, bh);
      R(g, trim, bx + 4, 51, 10, 1); R(g, trim, bx + 4, 48 + bh, 10, 1); R(g, trim, bx + 4, 51, 1, bh - 2); R(g, trim, bx + 13, 51, 1, bh - 2);
      for (let i = 0; i < t.length; i++) Y.signText(g, t[i], bx + 3, 52 + i * 8, 12, 8, { face: 'bold', col: o.bladeCol, pad: 0, padY: 0 });
    }
  }
  function butlerLamp(g, x) { // acorn street lamp with neighbourhood banners
    R(g, '#14181c', x - 1, 58, 3, BASE_Y + 14 - 58); R(g, '#14181c', x - 3, BASE_Y + 6, 7, 8); R(g, '#14181c', x - 2, 74, 5, 2);
    R(g, '#14181c', x - 3, 56, 7, 3); g.fillStyle = '#fff0c0'; g.beginPath(); g.ellipse(x + 0.5, 50, 4, 6, 0, 0, 7); g.fill(); R(g, '#14181c', x - 2, 42, 5, 3); R(g, '#14181c', x, 39, 1, 3);
    glow(g, x, 52, 52, 'rgba(255,220,150,0.45)');
    for (const [d, c1, c2] of [[-1, '#2a5a7a', '#f0c040'], [1, '#7a2a3a', '#f4e8c0']]) {
      const bx = d < 0 ? x - 12 : x + 2;
      R(g, '#14181c', bx, 78, 11, 1); R(g, c1, bx + 1, 79, 9, 22); poly(g, c1, [bx + 1, 101, bx + 10, 101, bx + 5.5, 104]);
      R(g, c2, bx + 3, 83, 5, 1); R(g, c2, bx + 3, 97, 5, 1);
      poly(g, c2, [bx + 5.5, 86, bx + 8.5, 90, bx + 5.5, 94, bx + 2.5, 90]);
    }
  }
  function streetTree(g, rnd, x) { // a sidewalk tree in its pit, lit from below by the lamps
    R(g, '#2a2420', x - 7, BASE_Y + 6, 14, 3); R(g, '#1a1410', x - 6, BASE_Y + 6, 12, 2);
    R(g, '#2a2018', x - 1, 96, 3, BASE_Y + 7 - 96); R(g, '#3a2e22', x, 98, 1, BASE_Y + 5 - 98);
    R(g, '#2a2018', x - 6, 104, 6, 1); R(g, '#2a2018', x + 2, 100, 7, 1);
    const pal = ['#0e1a14', '#16281c', '#24402a', '#3a5a34'];
    Y.BGU.foliage(g, rnd, x - 8, 92, 14, pal, 0.7, 1); Y.BGU.foliage(g, rnd, x + 9, 88, 13, pal, 0.7, 1); Y.BGU.foliage(g, rnd, x, 80, 15, pal, 0.75, 1);
  }
  const SHOW = {
    vintage(g, x, y, w, h) { for (let i = 4; i < w - 8; i += 12) { R(g, ['#c04080', '#40a0c0', '#e0c040'][(i / 12) % 3 | 0], x + i, y + 8, 9, 16); R(g, '#e8d8c0', x + i + 3, y + 4, 3, 4); } },
    tattoo(g, x, y, w, h) { for (let i = 0; i < 6; i++) R(g, '#f4f0e8', x + 4 + (i % 3) * 14, y + 4 + Math.floor(i / 3) * 14, 10, 10); const ix = Math.round(x + w * 3 / 4 - 12); glow(g, ix + 12, y + h - 7, 14, 'rgba(255,60,90,0.5)'); R(g, '#120a0e', ix, y + h - 11, 24, 9); Y.signText(g, 'INK', ix, y + h - 11, 24, 9, { face: 'pixel', col: '#ff5070', pad: 2, padY: 1 }) /* neon on a dark board, in the right pane, clear of the mullion and the tags */; },
    flowers(g, x, y, w, h) { for (let i = 4; i < w - 8; i += 10) { R(g, '#5a6068', x + i, y + h - 10, 8, 10); for (let k = 0; k < 5; k++) R(g, ['#e83a5a', '#f0d040', '#f4f4f0', '#c060c0', '#ff8a40'][(i / 10 + k) % 5 | 0], x + i + (k % 3) * 3, y + h - 16 - (k % 2) * 4, 3, 3); R(g, '#3a7a3a', x + i + 3, y + h - 12, 1, 3); } R(g, '#3a7a3a', x + 4, y + 4, w - 8, 2); for (let i = 6; i < w - 6; i += 7) R(g, '#5a9a4a', x + i, y + 6, 2, 5 + (i % 3)); },
    pizza(g, x, y, w, h) { for (let i = 4; i < w - 14; i += 16) { poly(g, '#e8b040', [x + i, y + h - 4, x + i + 14, y + h - 4, x + i + 7, y + h - 16]); R(g, '#c02020', x + i + 6, y + h - 9, 2, 2); } },
  };
  function doughboy(g, x) { // WWI soldier statue on a stone plinth in a tiny triangle park
    R(g, '#2a3a2a', x - 40, BASE_Y - 6, 80, 8);
    for (let i = 0; i < 9; i++) R(g, '#3a5a3a', x - 38 + i * 9, BASE_Y - 10, 6, 6);
    R(g, '#8a8478', x - 12, 108, 24, BASE_Y - 108); R(g, '#a8a090', x - 15, 104, 30, 6); R(g, '#6a6458', x - 15, BASE_Y - 8, 30, 4);
    R(g, '#6a6458', x - 9, 130, 18, 12); Y.signText(g, '1914', x - 9, 130, 18, 12, { face: 'small', col: '#c8c0a8', pad: 1 });
    const c = '#4a6a5a', d = '#3a5446';
    R(g, c, x - 4, 76, 8, 18); R(g, d, x - 4, 94, 3, 10); R(g, c, x + 1, 94, 3, 10); // body, legs
    R(g, c, x + 3, 70, 3, 14); R(g, c, x + 4, 58, 2, 14); // raised arm + rifle
    g.fillStyle = c; g.beginPath(); g.arc(x, 72, 3.5, 0, 7); g.fill();
    R(g, d, x - 5, 68, 10, 2); // helmet brim
    glow(g, x, 90, 40, 'rgba(255,220,160,0.2)');
  }
  // ---------------------------------------------------------------- interior
  function tinCeiling(g, x0, x1) {
    R(g, '#4a4448', x0, 0, x1 - x0, 22);
    for (let x = x0; x < x1; x += 10) for (let y = 0; y < 20; y += 10) { R(g, '#5a5458', x + 2, y + 2, 6, 6); R(g, '#3a3438', x + 4, y + 4, 2, 2); }
    R(g, '#2a1a10', x0, 20, x1 - x0, 4); R(g, '#6a4020', x0, 20, x1 - x0, 1);
  }
  function wall(g, rnd, x0, x1, col, wain) {
    R(g, col, x0, 24, x1 - x0, BASE_Y - 24);
    // wallpaper pattern
    for (let y = 30; y < 110; y += 10) for (let x = x0 + ((y / 10) % 2) * 6; x < x1; x += 12) R(g, Y.shade(col, 1.15), x, y, 2, 2);
    grime(g, x0, 24, x1 - x0, 90, 0.18);
    // wood wainscot
    R(g, wain, x0, 110, x1 - x0, BASE_Y - 110);
    for (let x = x0; x < x1; x += 30) { R(g, Y.shade(wain, 0.75), x, 114, 26, BASE_Y - 118); R(g, Y.shade(wain, 1.15), x + 1, 114, 24, 1); }
    R(g, Y.shade(wain, 1.3), x0, 108, x1 - x0, 3); R(g, Y.shade(wain, 0.6), x0, BASE_Y - 4, x1 - x0, 4);
  }
  function xmasLights(g, rnd, x0, x1, y) {
    for (let x = x0; x < x1; x += 80) {
      g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + 12, x + 80, y); g.stroke();
      for (let k = 0; k <= 8; k++) { const t = k / 8, px = x + 80 * t, py = y + 12 * 2 * t * (1 - t); R(g, ['#ff4040', '#40ff60', '#4080ff', '#ffd040'][k % 4], px, py, 2, 2); glow(g, px + 1, py + 1, 4, 'rgba(255,220,160,0.5)'); }
    }
  }
  function neonSign(g, x, y, txt, col, glowCol) {
    const w = Y.signMeasure(txt, 'pixel').w + 8;
    R(g, '#0a0a10', x - 1, y - 1, w + 2, 12);
    Y.signText(g, txt, x, y, w, 10, { face: 'pixel', col, pad: 4, padY: 1 });
    glow(g, x + w / 2, y + 5, w * 0.7, glowCol, 0.7);
    return { x: x - 1, y: y - 1, w: w + 2, h: 12 };
  }
  function bar(g, rnd, x0, x1, neon) {
    // back bar: carved wood bays round mirrors, each bay holding something different
    const bx = x0 + 40, bw = x1 - x0 - 80, top = 46;
    R(g, '#2a1408', bx - 6, top - 6, bw + 12, 128 - top + 6);
    R(g, '#3a1c0c', bx - 8, top - 8, bw + 16, 5); R(g, '#6a3a1a', bx - 8, top - 8, bw + 16, 1); // crown
    for (let x = bx - 6; x < bx + bw + 6; x += 6) R(g, '#4a2410', x, top - 3, 3, 3);
    const KINDS = ['bottles', 'cooler', 'bottles', 'register', 'bottles', 'glasses', 'bottles'];
    const n = KINDS.length, bayW = bw / n;
    for (let i = 0; i < n; i++) {
      const x = Math.round(bx + i * bayW) + 5, w = Math.round(bayW) - 10, k = KINDS[i];
      // mirror with a little arch at the top
      const mg = g.createLinearGradient(0, top, 0, 120); mg.addColorStop(0, '#4a5a70'); mg.addColorStop(1, '#222838');
      g.fillStyle = mg; g.fillRect(x, top + 6, w, 120 - top - 6); g.beginPath(); g.ellipse(x + w / 2, top + 6, w / 2, 6, 0, Math.PI, 0); g.fill();
      g.globalAlpha = 0.14; for (let d = 0; d < w; d += 30) poly(g, '#ffffff', [x + d + 6, top + 2, x + d + 14, top + 2, x + d + 2, 120, x + d - 6, 120]); g.globalAlpha = 1;
      if (k === 'bottles' || k === 'cooler') {
        const shelves = k === 'cooler' ? [70, 90] : [70, 92, 114];
        for (const sy of shelves) {
          R(g, '#4a2a14', x, sy, w, 3); R(g, '#7a4a24', x, sy, w, 1);
          for (let px = x + 2; px < x + w - 4; px += 4 + Math.floor(rnd() * 2)) {
            const tall = rnd(), h = tall < 0.2 ? 14 + rnd() * 3 : 8 + rnd() * 5, c = ['#3a6a2a', '#8a4a1a', '#c8c0a0', '#2a2a6a', '#8a1a1a', '#d8a020', '#6a3a1a', '#e8e8f0'][Math.floor(rnd() * 8)];
            R(g, c, px, sy - h, 3, h); R(g, Y.shade(c, 0.6), px + 1, sy - h - 3, 1, 3); R(g, Y.lighten(c, 0.3), px, sy - h + 1, 1, h - 2);
            if (rnd() < 0.35) R(g, '#f4f0e0', px, sy - h * 0.55, 3, 2);
          }
        }
        if (k === 'cooler') { // glass-door cooler of beer under the shelves
          R(g, '#1a1a1e', x, 96, w, 24); for (let d = 0; d < 3; d++) { const dx = x + 2 + d * (w - 4) / 3, dw = (w - 4) / 3 - 2; R(g, '#c8e0f0', dx, 98, dw, 20); for (let r = 0; r < 3; r++) for (let c2 = dx + 1; c2 < dx + dw - 2; c2 += 3) R(g, ['#c02020', '#f0c040', '#2a5aa8', '#e8e8e8', '#3a8a3a'][(r + Math.floor(c2)) % 5], c2, 100 + r * 6, 2, 5); R(g, '#8a8e96', dx + dw - 2, 104, 1, 6); }
          glow(g, x + w / 2, 108, w * 0.6, 'rgba(180,220,255,0.25)');
        }
      } else if (k === 'register') { // the old brass register, a clock, the house monogram etched on the mirror
        g.strokeStyle = 'rgba(220,230,255,0.35)'; g.lineWidth = 1; g.beginPath(); g.arc(x + w / 2, 72, 14, 0, 7); g.stroke();
        Y.signText(g, 'B', x + w / 2 - 10, 62, 20, 20, { face: 'italic', col: 'rgba(220,230,255,0.45)', max: 18 });
        g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(x + w / 2, top + 12, 6, 0, 7); g.fill(); R(g, '#141414', x + w / 2, top + 8, 1, 4); R(g, '#141414', x + w / 2, top + 12, 3, 1);
        R(g, '#4a2a14', x, 96, w, 3);
        R(g, '#a8803a', x + w / 2 - 14, 100, 28, 20); R(g, '#d8b060', x + w / 2 - 14, 100, 28, 2); R(g, '#1a1a1a', x + w / 2 - 10, 102, 20, 5); R(g, '#ff8040', x + w / 2 - 8, 103, 10, 3);
        for (let r = 0; r < 2; r++) for (let c2 = 0; c2 < 5; c2++) R(g, '#f4f0e0', x + w / 2 - 11 + c2 * 5, 110 + r * 4, 3, 2);
        for (const ox of [x + 6, x + w - 18]) { R(g, '#3a6a2a', ox, 80, 4, 16); R(g, '#c8c0a0', ox + 6, 82, 4, 14); R(g, '#8a1a1a', ox + 12, 84, 3, 12); }
      } else { // rows of pint glasses and stacked rocks glasses
        for (const sy of [70, 92, 114]) { R(g, '#4a2a14', x, sy, w, 3); for (let px = x + 2; px < x + w - 5; px += 6) { R(g, 'rgba(220,235,255,0.45)', px, sy - 9, 5, 9); R(g, 'rgba(255,255,255,0.6)', px, sy - 9, 1, 9); } }
      }
      // carved column between bays
      const cx = Math.round(bx + i * bayW) - 3;
      R(g, '#3a1c0c', cx, top - 3, 8, 128 - top); R(g, '#5a3018', cx + 1, top - 3, 2, 128 - top); R(g, '#4a2410', cx - 1, top + 2, 10, 3); R(g, '#4a2410', cx - 1, 112, 10, 3);
    }
    { const cx = Math.round(bx + bw) - 3; R(g, '#3a1c0c', cx, top - 3, 8, 128 - top); R(g, '#5a3018', cx + 1, top - 3, 2, 128 - top); }
    glow(g, bx + bw / 2, 84, bw * 0.5, 'rgba(255,180,100,0.15)');
    // the bar counter
    R(g, '#3a1c0c', x0, 128, x1 - x0, BASE_Y - 128);
    for (let x = x0; x < x1; x += 24) { R(g, '#4a2410', x + 2, 136, 20, BASE_Y - 142); R(g, '#5a3018', x + 3, 137, 18, 1); R(g, '#2a1408', x + 2, BASE_Y - 7, 20, 1); }
    R(g, '#6a3a1a', x0 - 4, 122, x1 - x0 + 8, 7); R(g, '#9a5a2a', x0 - 4, 122, x1 - x0 + 8, 2); R(g, 'rgba(255,220,160,0.25)', x0 - 4, 123, x1 - x0 + 8, 1);
    R(g, '#c8a040', x0, BASE_Y - 6, x1 - x0, 2); R(g, '#f0d070', x0, BASE_Y - 6, x1 - x0, 1); // brass foot rail
    for (let x = x0 + 12; x < x1; x += 60) R(g, '#a88030', x, BASE_Y - 6, 2, 6);
    // taps: a tower of handles, every one different
    const HANDLES = ['#ffb612', '#141414', '#c02020', '#2a6aa0', '#3a8a3a', '#e8e0c8', '#8a4a1a', '#6a2a8a'];
    for (let x = x0 + 80, t = 0; x < x1 - 60; x += 160, t++) {
      R(g, '#b8bcc4', x - 2, 110, 34, 3); R(g, '#e8ecf0', x - 2, 110, 34, 1); R(g, '#8a8e96', x - 2, 119, 34, 3);
      for (let k = 0; k < 5; k++) { const hc = HANDLES[(t * 3 + k) % HANDLES.length], tall = (t + k) % 3; R(g, '#d8dce4', x + 2 + k * 6, 113, 2, 6); R(g, hc, x + 1 + k * 6, 102 - tall * 2, 4, 8 + tall * 2); R(g, Y.lighten(hc, 0.3), x + 1 + k * 6, 102 - tall * 2, 1, 8 + tall * 2); }
    }
    for (let x = x0 + 30; x < x1 - 20; x += 46 + rnd() * 40) {
      const r = rnd();
      if (r < 0.5) { R(g, '#f0d070', x, 113, 5, 9); R(g, '#fffbe8', x, 112, 5, 2); g.globalAlpha = 0.4; R(g, '#ffffff', x, 113, 1, 9); g.globalAlpha = 1; }
      else if (r < 0.7) { R(g, '#c8c8d0', x, 118, 10, 4); R(g, '#c88a40', x + 1, 116, 8, 2); }
      else { R(g, '#2a5a2a', x, 110, 3, 12); R(g, '#e8e0c8', x, 114, 3, 3); }
    }
    // bartender behind the bar (polishing a glass)
    const tx = x0 + (x1 - x0) * 0.55;
    R(g, '#e8e8e8', tx - 6, 96, 12, 26); R(g, '#141414', tx - 6, 104, 12, 2);
    g.fillStyle = '#d8a078'; g.beginPath(); g.arc(tx, 90, 5, 0, 7); g.fill();
    R(g, '#3a2a1a', tx - 5, 85, 10, 3); R(g, '#3a2a1a', tx - 3, 93, 6, 2);
    R(g, '#f0e8d0', tx + 6, 108, 4, 6);
  }
  function beerMirror(g, x, y, w, l1, l2, col) { // a framed advertising mirror for an invented local brew
    const L = [].concat(l1), h = L.length * 9 + 15; // the brand in script, a line to each call, then the slogan
    R(g, '#c8a040', x - 2, y - 2, w + 4, h + 4); R(g, '#1a1e2a', x, y, w, h);
    g.globalAlpha = 0.2; poly(g, '#ffffff', [x + 4, y, x + 10, y, x, y + 14, x, y + 6]); g.globalAlpha = 1;
    L.forEach((t, i) => Y.signText(g, t, x + 2, y + 2 + i * 9, w - 4, 9, { face: 'italic', col, lower: true, max: 7, pad: 1, padY: 1 }));
    Y.signText(g, l2, x + 2, y + 4 + L.length * 9, w - 4, 9, { face: 'small', col: '#e8e0c8', pad: 1, padY: 2 });
  }
  function cueRack(g, x, y) {
    R(g, '#5a3018', x, y, 28, 4); R(g, '#5a3018', x, y + 46, 28, 4);
    for (let k = 0; k < 6; k++) { R(g, '#d8b070', x + 2 + k * 4, y - 4, 2, 52); R(g, '#3a2010', x + 2 + k * 4, y + 34, 2, 14); R(g, '#f4f0e8', x + 2 + k * 4, y - 4, 2, 1); }
  }
  function rulesBoard(g, x, y) {
    R(g, '#5a3418', x - 2, y - 2, 64, 44); R(g, '#f0e8d0', x, y, 60, 40);
    Y.signText(g, 'HOUSE RULES', x, y + 1, 60, 9, { face: 'condensed', col: '#7a1a1a', pad: 1, padY: 1 });
    R(g, '#7a1a1a', x + 4, y + 11, 52, 1);
    Y.signText(g, 'NO JUMP SHOTS', x, y + 14, 60, 8, { face: 'small', col: '#2a2a2a', pad: 1, padY: 1 });
    Y.signText(g, 'CALL YER POCKET', x, y + 22, 60, 8, { face: 'small', col: '#2a2a2a', pad: 1, padY: 1 });
    Y.signText(g, 'LOSER RACKS', x, y + 30, 60, 8, { face: 'small', col: '#2a2a2a', pad: 1, padY: 1 });
  }
  function dartScores(g, x, y) {
    R(g, '#5a3418', x - 1, y - 1, 22, 30); R(g, '#1a2a22', x, y, 20, 28);
    R(g, '#e8e8e0', x + 10, y + 2, 1, 24); for (let k = 0; k < 4; k++) { R(g, '#e8e8e0', x + 3, y + 4 + k * 6, 4, 1); R(g, '#e8e8e0', x + 13, y + 4 + k * 6, 3 + (k % 2) * 2, 1); }
  }
  function stool(g, x) {
    R(g, '#9aa0a8', x - 1, 152, 2, 26); R(g, '#7a8088', x - 6, 166, 12, 2); R(g, '#7a8088', x - 6, 176, 2, 2); R(g, '#7a8088', x + 4, 176, 2, 2);
    R(g, '#141414', x - 7, 147, 14, 6); R(g, '#a01820', x - 6, 147, 12, 5); R(g, '#d04050', x - 5, 147, 10, 1);
  }
  function tvSet(g, x, y) { R(g, '#141414', x - 2, y - 2, 44, 30); R(g, '#2a6a2a', x, y, 40, 26); R(g, '#3a3a3a', x + 18, y + 28, 4, 6); }
  function dartboard(g, x, y) {
    g.fillStyle = '#141414'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#e8e0c8' : '#141414'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 9, i * Math.PI / 6, (i + 1) * Math.PI / 6); g.fill(); }
    g.strokeStyle = '#c02020'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 8.5, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke();
    R(g, '#3a8a3a', x - 1, y - 1, 2, 2); R(g, '#c02020', x - 0.5, y - 0.5, 1, 1);
    R(g, '#2a2a2a', x - 16, y + 20, 32, 2); // oche line on the wall
  }
  function poolTable(g, x) {
    R(g, '#3a1a0a', x, 144, 120, 8); R(g, '#1a6a3a', x + 6, 140, 108, 6);
    R(g, '#2a1408', x + 4, 152, 8, 18); R(g, '#2a1408', x + 108, 152, 8, 18); R(g, '#2a1408', x + 56, 152, 8, 18);
    for (const [bx, c] of [[30, '#ffd040'], [44, '#c02020'], [60, '#2040c0'], [80, '#f4f4f4'], [90, '#141414']]) { g.fillStyle = c; g.beginPath(); g.arc(x + bx, 140, 2, 0, 7); g.fill(); }
    R(g, '#d8b070', x + 92, 130, 40, 1); // cue lying across
    // hanging lamp
    R(g, '#141414', x + 59, 24, 1, 70); R(g, '#1a5a2a', x + 30, 92, 60, 8); R(g, '#fff4c0', x + 32, 99, 56, 2);
    glow(g, x + 60, 120, 60, 'rgba(255,240,180,0.35)');
  }
  function pinball(g, x, label, col) {
    // backbox with its art and marquee, the playfield tilted toward us, legs
    R(g, '#141414', x - 1, 86, 30, 38); R(g, col, x, 87, 28, 36);
    for (let k = 0; k < 6; k++) poly(g, Y.shade(col, k % 2 ? 0.8 : 1.25), [x + 14, 112, x + k * 6 - 2, 96, x + k * 6 + 2, 96]);
    R(g, '#0a0a10', x - 1, 88, 30, 9); Y.signText(g, label, x - 1, 88, 30, 9, { face: 'small', col: '#ffffff', pad: 1, padY: 1 });
    g.fillStyle = '#f4e8c0'; g.beginPath(); g.arc(x + 14, 110, 5, 0, 7); g.fill(); R(g, '#141414', x + 12, 109, 1, 1); R(g, '#141414', x + 15, 109, 1, 1);
    R(g, '#2a2a2a', x + 10, 122, 8, 4);
    poly(g, Y.shade(col, 0.55), [x - 4, 126, x + 32, 126, x + 38, 142, x - 10, 142]);
    poly(g, '#1a1a3a', [x - 1, 127, x + 29, 127, x + 34, 140, x - 6, 140]);
    for (const [bx, by, bc] of [[6, 130, '#ff4040'], [14, 129, '#40e0ff'], [22, 131, '#ffe040'], [10, 136, '#40ff80']]) { g.fillStyle = bc; g.beginPath(); g.arc(x + bx, by, 2, 0, 7); g.fill(); }
    R(g, '#c8ccd2', x + 4, 138, 6, 1); R(g, '#c8ccd2', x + 18, 138, 6, 1);
    R(g, '#2a2a2a', x - 10, 142, 48, 4); R(g, Y.shade(col, 0.7), x - 10, 146, 48, 6);
    R(g, '#3a3a3a', x - 8, 152, 3, 18); R(g, '#3a3a3a', x + 33, 152, 3, 18); R(g, '#5a5a5a', x - 9, 168, 5, 2); R(g, '#5a5a5a', x + 32, 168, 5, 2);
  }
  function arcade(g, x) {
    R(g, '#2a1a4a', x, 84, 34, 86); R(g, '#141414', x + 4, 96, 26, 22); R(g, '#ff40a0', x, 84, 34, 8);
    Y.signText(g, 'PUNCH', x, 84, 34, 8, { face: 'pixel', col: '#ffffff', pad: 2, padY: 0 });
    poly(g, '#3a2a5a', [x, 120, x + 34, 120, x + 38, 130, x - 4, 130]);
    R(g, '#c02020', x + 8, 123, 3, 3); R(g, '#40c040', x + 20, 123, 3, 3); R(g, '#4040ff', x + 26, 123, 3, 3);
  }
  function jukebox(g, x) {
    R(g, '#3a1a0a', x, 96, 40, 74); g.fillStyle = '#3a1a0a'; g.beginPath(); g.arc(x + 20, 98, 20, Math.PI, 0); g.fill();
    R(g, '#141414', x + 6, 112, 28, 22); R(g, '#c8a040', x + 4, 136, 32, 3);
    for (let i = 0; i < 4; i++) R(g, '#e8e0c0', x + 8 + i * 6, 116, 5, 14);
  }
  function stage(g, rnd, x0, x1) {
    // velvet curtain backdrop
    for (let x = x0; x < x1; x += 8) { R(g, '#7a0a1a', x, 24, 8, 112); R(g, '#9a1a2a', x + 1, 24, 2, 112); R(g, '#5a0612', x + 6, 24, 2, 112); }
    R(g, '#c8a040', x0, 24, x1 - x0, 4);
    for (let x = x0; x < x1; x += 16) poly(g, '#9a1a2a', [x, 28, x + 16, 28, x + 8, 36]);
    // banner
    const bt = '80S DANCE PARTY', bw = 150, bx = (x0 + x1) / 2 - bw / 2;
    R(g, '#141414', bx - 1, 42, bw + 2, 22); R(g, '#ff40a0', bx, 43, bw, 20);
    Y.signText(g, bt, bx, 43, bw, 20, { face: 'black', col: '#ffffff', shadow: '#7a1050', max: 15, pad: 6 });
    // the stage platform
    R(g, '#2a1a10', x0, 136, x1 - x0, 6); R(g, '#3a2414', x0, 142, x1 - x0, BASE_Y - 142); R(g, '#c8a040', x0, 136, x1 - x0, 1);
    for (let x = x0; x < x1; x += 20) R(g, '#2a1a10', x, 142, 1, BASE_Y - 142);
    // drum kit
    const dx = x0 + (x1 - x0) * 0.5;
    g.fillStyle = '#e8e8f0'; g.beginPath(); g.ellipse(dx, 122, 14, 12, 0, 0, 7); g.fill();
    g.fillStyle = '#ff40a0'; g.beginPath(); g.ellipse(dx, 122, 11, 9, 0, 0, 7); g.fill();
    Y.signText(g, 'K', dx - 5, 118, 10, 9, { face: 'pixel', col: '#ffffff', pad: 0, padY: 1 });
    R(g, '#c8ccd2', dx - 26, 112, 10, 3); R(g, '#c8ccd2', dx + 18, 106, 12, 2); R(g, '#8a8a90', dx + 23, 108, 1, 28); R(g, '#8a8a90', dx - 21, 115, 1, 21);
    R(g, '#e8e8f0', dx - 22, 118, 10, 8); R(g, '#e8e8f0', dx + 14, 116, 10, 8);
    // amp stacks
    for (const ax of [x0 + 20, x1 - 60]) {
      for (let k = 0; k < 2; k++) { R(g, '#141414', ax, 96 + k * 20, 40, 20); R(g, '#2a2a2a', ax + 3, 99 + k * 20, 34, 14); R(g, '#c8b070', ax + 2, 97 + k * 20, 36, 2); for (let j = 0; j < 4; j++) R(g, '#1a1a1a', ax + 3, 102 + k * 20 + j * 3, 34, 1); }
    }
    // mic stand + keytar stand
    R(g, '#8a8a90', dx - 60, 100, 1, 36); R(g, '#3a3a3a', dx - 62, 98, 5, 4); R(g, '#8a8a90', dx - 66, 135, 13, 1);
    // spotlights rig
    R(g, '#1a1a1a', x0, 30, x1 - x0, 3);
    for (let x = x0 + 30; x < x1; x += 70) { R(g, '#2a2a2a', x, 33, 8, 8); R(g, '#fff4c0', x + 2, 40, 4, 2); }
  }
  // the back room's wall of mirror tiles (catches the dance floor lights; anim adds the sparkle)
  function mirrorWall(g, rnd, x0, x1, y0, y1) {
    R(g, '#4a4660', x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); R(g, '#8a8aa0', x0 - 2, y0 - 2, x1 - x0 + 4, 1);
    for (let y = y0; y < y1; y += 12) for (let x = x0; x < x1; x += 12) {
      const v = rnd(), base = ['#2a2440', '#30284a', '#262038', '#342c50'][Math.floor(v * 4)];
      R(g, base, x, y, 11, 11);
      if (rnd() < 0.14) R(g, ['rgba(255,64,160,0.22)', 'rgba(64,224,255,0.22)', 'rgba(255,224,64,0.18)'][Math.floor(rnd() * 3)], x + 1, y + 1, 9, 9);
      R(g, 'rgba(255,255,255,0.05)', x, y, 11, 1);
    }
    g.globalAlpha = 0.12; for (let x = x0; x < x1; x += 70) poly(g, '#ffffff', [x + 10, y0, x + 26, y0, x + 4, y1, x - 12, y1]); g.globalAlpha = 1;
    // the crowd reflected, dim, and the stage lights
    for (let x = x0 + 8; x < x1 - 8; x += 17) { R(g, 'rgba(10,6,20,0.45)', x, y1 - 22 + (x % 5), 8, 22); R(g, 'rgba(10,6,20,0.45)', x + 1, y1 - 30 + (x % 5), 6, 7); }
    R(g, '#c8a040', x0 - 2, y1 + 1, x1 - x0 + 4, 2);
  }
  function neonTube(g, col, glowCol, draw, gx, gy, gr) { g.save(); g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round'; draw(); g.restore(); glow(g, gx, gy, gr, glowCol, 0.8); }
  function neonCassette(g, x, y) {
    R(g, '#0a0812', x - 4, y - 4, 70, 46);
    neonTube(g, '#40e0ff', 'rgba(64,224,255,0.45)', () => { g.strokeRect(x + 4, y + 2, 52, 34); g.strokeRect(x + 14, y + 10, 32, 12); }, x + 30, y + 18, 46);
    neonTube(g, '#ff40a0', 'rgba(255,64,160,0.35)', () => { g.beginPath(); g.arc(x + 22, y + 16, 4, 0, 7); g.stroke(); g.beginPath(); g.arc(x + 38, y + 16, 4, 0, 7); g.stroke(); }, x + 30, y + 16, 20);
  }
  function neonBoombox(g, x, y) {
    R(g, '#0a0812', x - 4, y - 8, 90, 50);
    neonTube(g, '#ffe040', 'rgba(255,224,64,0.4)', () => { g.strokeRect(x + 2, y + 4, 78, 34); g.beginPath(); g.moveTo(x + 22, y + 4); g.lineTo(x + 26, y - 4); g.lineTo(x + 56, y - 4); g.lineTo(x + 60, y + 4); g.stroke(); }, x + 41, y + 20, 50);
    neonTube(g, '#ff40a0', 'rgba(255,64,160,0.35)', () => { for (const cx of [x + 18, x + 64]) { g.beginPath(); g.arc(cx, y + 21, 10, 0, 7); g.stroke(); } g.strokeRect(x + 33, y + 14, 16, 8); }, x + 41, y + 21, 40);
  }
  function neonBolt(g, x, y) {
    R(g, '#0a0812', x - 6, y - 4, 64, 56);
    neonTube(g, '#80ff60', 'rgba(128,255,96,0.4)', () => { g.beginPath(); g.moveTo(x + 32, y); g.lineTo(x + 14, y + 26); g.lineTo(x + 28, y + 26); g.lineTo(x + 20, y + 48); g.lineTo(x + 44, y + 18); g.lineTo(x + 30, y + 18); g.closePath(); g.stroke(); }, x + 28, y + 24, 36);
  }
  function dancePoster(g, x, y, t1, t2, col) { R(g, col, x, y, 26, 34); R(g, '#141414', x + 2, y + 2, 22, 2); Y.signText(g, t1, x, y + 7, 26, 9, { face: 'pixel', col: '#141414', pad: 1, padY: 1 }); Y.signText(g, t2, x, y + 19, 26, 9, { face: 'pixel', col: '#141414', pad: 1, padY: 1 }); }


  // ---------------------------------------------------------------- angled walls
  // A wall that runs from the back of the floor toward the viewer, drawn by shearing a
  // flat texture: texture column tx sits tx px along the wall, its base on the floor at
  // depth BASE_Y + tx / K. side 'R' recedes to the left (we walk right into it); 'L' is
  // its mirror (the wall behind us once we're inside).
  function shearWall(g, tex, x0, side) {
    g.save();
    g.setTransform(side === 'R' ? 1 : -1, 1 / K, 0, 1, x0, BASE_Y - TH);
    g.drawImage(tex, 0, 0);
    g.restore();
  }
  // screen point of a texture point
  function wpt(x0, side, tx, ty) { return [x0 + (side === 'R' ? tx : -tx), BASE_Y - TH + ty + tx / K]; }
  function wquad(x0, side, tx, ty, w, h) {
    return [].concat(wpt(x0, side, tx, ty), wpt(x0, side, tx + w, ty), wpt(x0, side, tx + w, ty + h), wpt(x0, side, tx, ty + h));
  }
  // text that reads the right way round after the mirror transform
  // a deliberate mirror image (lettering seen from behind the glass); the one allowed Y.text in a background
  function mirText(g, s, x, y, col, sc) { g.save(); g.translate(x, 0); g.scale(-1, 1); Y.text(g, s, 0, y, col, sc, 'center', null); g.restore(); }
  const DOOR = { tx: 52, w: 30, h: 60 }; // the doorway on both angled walls

  function outsideWallTex() {
    const c = Y.mkCanvas(TW, TH), g = c.getContext('2d'), rnd = Y.rng(371);
    brickTex(g, rnd, 0, 0, TW, TH, '#6a2e24');
    // darker toward the back, lamplit around the door
    const sh = g.createLinearGradient(0, 0, TW, 0); sh.addColorStop(0, 'rgba(10,4,16,0.55)'); sh.addColorStop(1, 'rgba(10,4,16,0.05)');
    g.fillStyle = sh; g.fillRect(0, 0, TW, TH);
    grime(g, 0, 180, TW, TH - 180, 0.35);
    // glass-block window glowing purple from the dance floor inside
    for (let y = 266; y < 296; y += 6) for (let x = 112; x < 142; x += 6) { R(g, '#6a3a9a', x, y, 5, 5); R(g, '#b080e0', x + 1, y + 1, 2, 2); }
    R(g, '#3a3a40', 110, 264, 34, 2); R(g, '#8a8a90', 110, 296, 34, 2);
    // painted sign, worn
    R(g, '#1a1216', 6, 178, TW - 12, 58); R(g, '#e8d8b0', 8, 180, TW - 16, 1); R(g, '#e8d8b0', 8, 233, TW - 16, 1);
    Y.signText(g, "Belvedere's", 10, 182, TW - 20, 24, { face: 'italic', lower: true, col: '#f0e2c0', shadow: '#000', max: 20 });
    Y.signText(g, 'COLD BEER', 10, 209, TW - 20, 10, { face: 'pixel', col: '#ffb612', padY: 1 });
    Y.signText(g, 'LIVE MUSIC', 10, 220, TW - 20, 10, { face: 'pixel', col: '#ffb612', padY: 1 });
    for (let i = 0; i < 260; i++) { const x = 6 + rnd() * (TW - 12), y = 178 + rnd() * 58, c = Y.shade('#6a2e24', 0.8 + rnd() * 0.3), w = 1 + (rnd() < 0.3); if (y < 181 || y > 231 || x < 9 || x > TW - 10) R(g, c, x, y, w, 1); } // wear only round the edges, so the lettering stays clean
    // little high windows, boarded
    for (const x of [16, 60, 104]) { R(g, '#2a1a14', x, 118, 22, 30); for (let k = 0; k < 4; k++) R(g, '#5a4430', x + 1, 121 + k * 7, 20, 5); }
    // the side door: steel, porthole, push bar
    const dy = TH - DOOR.h - 2;
    R(g, '#141418', DOOR.tx - 3, dy - 4, DOOR.w + 6, DOOR.h + 6);
    R(g, '#3e4c5a', DOOR.tx, dy, DOOR.w, DOOR.h); R(g, '#4e5e6e', DOOR.tx + 1, dy + 1, DOOR.w - 2, 1);
    g.fillStyle = '#ffc070'; g.beginPath(); g.arc(DOOR.tx + DOOR.w / 2, dy + 16, 5, 0, 7); g.fill();
    R(g, '#ffe0a0', DOOR.tx + DOOR.w / 2 - 2, dy + 13, 2, 2);
    R(g, '#8a949e', DOOR.tx + 3, dy + 32, DOOR.w - 6, 2); R(g, '#2a3038', DOOR.tx + 3, dy + 34, DOOR.w - 6, 1);
    // 'ENTER' neon above the door + cage lamp
    R(g, '#0a0a10', DOOR.tx - 4, dy - 20, DOOR.w + 8, 12); Y.signText(g, 'ENTER', DOOR.tx - 4, dy - 20, DOOR.w + 8, 12, { face: 'pixel', col: '#ff70c0', pad: 2, padY: 2 });
    R(g, '#2a2a2a', DOOR.tx + DOOR.w + 8, dy - 6, 6, 6); R(g, '#fff0c0', DOOR.tx + DOOR.w + 9, dy - 4, 4, 3);
    // stickers + flyers + a tag
    R(g, '#ff40a0', 88, dy + 4, 18, 22); Y.signText(g, '80S', 88, dy + 6, 18, 8, { face: 'small', col: '#141414', pad: 1, padY: 1 }); Y.signText(g, 'NITE', 88, dy + 15, 18, 8, { face: 'small', col: '#141414', pad: 1, padY: 1 });
    R(g, '#e8e0d0', 18, dy + 18, 10, 12); R(g, '#ffd040', 30, dy + 30, 8, 8); R(g, '#40e0ff', 8, dy + 6, 8, 10);
    // electric meter, drainpipe at the front corner
    R(g, '#5a6068', 22, TH - 52, 12, 14); R(g, '#c8d0d8', 25, TH - 48, 6, 4);
    R(g, '#3a3e44', TW - 8, 0, 4, TH); R(g, '#5a5e66', TW - 8, 0, 1, TH); R(g, '#3a3e44', TW - 10, TH - 6, 8, 4);
    // concrete foundation
    R(g, '#4a4a50', 0, TH - 8, TW, 8); R(g, '#5e5e66', 0, TH - 8, TW, 1);
    return c;
  }
  function insideWallTex() {
    const c = Y.mkCanvas(TW, TH), g = c.getContext('2d'), rnd = Y.rng(373);
    const col = '#4a1a1a', wain = '#5a3418';
    R(g, col, 0, 0, TW, TH);
    for (let y = 182; y < 270; y += 10) for (let x = ((y / 10) % 2) * 6; x < TW; x += 12) R(g, Y.shade(col, 1.15), x, y, 2, 2);
    R(g, wain, 0, 270, TW, TH - 270);
    for (let x = 4; x < TW; x += 30) { R(g, Y.shade(wain, 0.75), x, 274, 26, TH - 278); R(g, Y.shade(wain, 1.15), x + 1, 274, 24, 1); }
    R(g, Y.shade(wain, 1.3), 0, 268, TW, 3); R(g, Y.shade(wain, 0.6), 0, TH - 4, TW, 4);
    // the doorway we came in through (frame + closed door); opened in anim()
    const dy = TH - DOOR.h - 2;
    R(g, '#2a1408', DOOR.tx - 4, dy - 5, DOOR.w + 8, DOOR.h + 7);
    R(g, '#3e4c5a', DOOR.tx, dy, DOOR.w, DOOR.h); R(g, '#8a949e', DOOR.tx + 3, dy + 32, DOOR.w - 6, 2);
    g.fillStyle = '#1a2440'; g.beginPath(); g.arc(DOOR.tx + DOOR.w / 2, dy + 16, 5, 0, 7); g.fill();
    // coat hooks with jackets, a framed photo, a fire extinguisher
    R(g, '#c8a040', 96, 244, 40, 2);
    for (const [x, cc] of [[100, '#141414'], [112, '#ffb612'], [126, '#3a4a6a']]) { R(g, cc, x, 246, 8, 22); R(g, Y.shade(cc, 0.7), x, 246, 2, 22); }
    R(g, '#c8a040', 12, 196, 26, 20); R(g, '#3a3a4a', 14, 198, 22, 16); R(g, '#ffb612', 18, 202, 14, 8);
    R(g, '#c02020', 10, 286, 6, 14); R(g, '#141414', 11, 284, 4, 2);
    mirText(g, 'EXIT', DOOR.tx + DOOR.w / 2, dy - 15, '#40ff60', 1);
    grime(g, 0, 182, TW, TH - 182, 0.15);
    // shade toward the front (away from the lamps)
    const sh = g.createLinearGradient(0, 0, TW, 0); sh.addColorStop(0, 'rgba(10,0,10,0)'); sh.addColorStop(1, 'rgba(10,0,10,0.45)');
    g.fillStyle = sh; g.fillRect(0, 0, TW, TH);
    return c;
  }

  // ---------------------------------------------------------------- the parking lot by the side door
  function parkingLot(g, rnd) {
    const x0 = 760;
    // chain-link fence along the back, the lot behind it dark
    R(g, 'rgba(8,6,16,0.55)', x0, 112, WX0 - x0 + 10, BASE_Y - 112);
    g.strokeStyle = 'rgba(160,160,176,0.35)'; g.lineWidth = 1;
    for (let x = x0 - 60; x < WX0 + 20; x += 5) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x + 50, BASE_Y); g.stroke(); g.beginPath(); g.moveTo(x + 50, 120); g.lineTo(x, BASE_Y); g.stroke(); }
    g.clearRect(WX0, 100, 200, BASE_Y - 100);
    for (let x = x0; x < WX0; x += 44) { R(g, '#6a6a74', x, 116, 2, BASE_Y - 116); R(g, '#8a8a94', x - 1, 115, 4, 2); }
    R(g, '#7a7a84', x0, 118, WX0 - x0, 2);
    // a car or two parked in the dark lot behind the fence
    for (const [cx, cc] of [[786, '#3a3044'], [846, '#2a3440']]) {
      R(g, cc, cx, 146, 44, 12); poly(g, cc, [cx + 8, 146, cx + 34, 146, cx + 30, 137, cx + 12, 137]);
      poly(g, '#4a5468', [cx + 11, 145, cx + 20, 145, cx + 20, 139, cx + 13, 139]); poly(g, '#4a5468', [cx + 22, 145, cx + 31, 145, cx + 29, 139, cx + 22, 139]);
      R(g, '#0c0a10', cx + 6, 155, 7, 6); R(g, '#0c0a10', cx + 31, 155, 7, 6); R(g, '#8a2020', cx, 149, 2, 2);
      R(g, 'rgba(255,170,90,0.25)', cx + 2, 137, 40, 1);
    }
    // sodium lot light on a tall pole
    R(g, '#2a2a30', 990, 36, 3, BASE_Y - 36); R(g, '#2a2a30', 972, 36, 20, 2); R(g, '#3a3a40', 970, 37, 8, 3); R(g, '#ffb860', 971, 40, 6, 1);
    glow(g, 974, 44, 60, 'rgba(255,170,80,0.35)');
    // sign on the fence
    R(g, '#e8e4d8', 937, 118, 52, 24); R(g, '#c02020', 937, 118, 52, 4);
    Y.signText(g, "BELVEDERE'S", 938, 123, 50, 9, { face: 'bold', col: '#141414', pad: 1, padY: 0 });
    Y.signText(g, 'PATRONS ONLY', 937, 132, 52, 8, { face: 'small', col: '#c02020', pad: 2, padY: 1 });
    // dumpster + pallets + a bouncer's stool by the wall
    R(g, '#1e4a2e', 880, 140, 58, BASE_Y + 6 - 140); R(g, '#2a5e3a', 880, 140, 58, 3); poly(g, '#16381f', [876, 140, 942, 140, 938, 132, 880, 132]);
    for (let x = 884; x < 934; x += 8) R(g, '#18402a', x, 146, 1, 26);
    Y.signText(g, 'NO DUMPIN', 882, 155, 54, 9, { face: 'condensed', col: '#c8d0c0', pad: 2, padY: 1 });
    R(g, '#141414', 882, BASE_Y + 4, 6, 3); R(g, '#141414', 930, BASE_Y + 4, 6, 3);
    for (let k = 0; k < 4; k++) { R(g, '#8a6a40', 950, 168 - k * 5, 34, 2); R(g, '#6a4e2e', 952, 170 - k * 5, 4, 3); R(g, '#6a4e2e', 978, 170 - k * 5, 4, 3); }
  }
  function lotGround(g, rnd) {
    // asphalt lot, its edge slanting the same way as the wall
    const x0 = 770;
    const lg = g.createLinearGradient(0, BASE_Y, 0, H); lg.addColorStop(0, '#24222a'); lg.addColorStop(1, '#2e2c36');
    g.fillStyle = lg;
    g.beginPath(); g.moveTo(x0, BASE_Y); g.lineTo(EXT_END + 20, BASE_Y); g.lineTo(EXT_END + 20, H); g.lineTo(x0 + (H - BASE_Y) * K, H); g.closePath(); g.fill();
    // curb along the lot edge
    g.strokeStyle = '#8a8a94'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, BASE_Y); g.lineTo(x0 + (CURB_Y - BASE_Y) * K, CURB_Y); g.stroke();
    g.strokeStyle = 'rgba(30,30,36,0.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + (CURB_Y - BASE_Y) * K, CURB_Y + 1); g.lineTo(x0 + (H - BASE_Y) * K, H); g.stroke();
    for (let i = 0; i < 700; i++) { const y = BASE_Y + rnd() * (H - BASE_Y), xa = x0 + (y - BASE_Y) * K; R(g, rnd() < 0.5 ? '#1a1820' : '#3a3844', xa + rnd() * (EXT_END - xa), y, 1, 1); }
    // faded parking stripes parallel to the wall
    g.strokeStyle = 'rgba(220,220,200,0.32)'; g.lineWidth = 2;
    for (let x = 820; x < WX0 - 20; x += 46) { g.beginPath(); g.moveTo(x, BASE_Y + 4); g.lineTo(x + 40 * K, BASE_Y + 44); g.stroke(); }
    Y.BGU.streetDetail(g, rnd, x0 + 40, EXT_END, BASE_Y + 4, H);
    // puddle reflecting the neon
    g.fillStyle = 'rgba(20,20,40,0.6)'; g.beginPath(); g.ellipse(930, 236, 26, 5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,90,180,0.25)'; g.beginPath(); g.ellipse(934, 236, 10, 2, 0, 0, 7); g.fill();
  }

  // ---------------------------------------------------------------- interior extras
  const SHIRTS = ['#141414', '#ffb612', '#2a3a6a', '#7a1a1a', '#3a5a3a', '#e8e8e8', '#5a3a6a', '#c86a20'];
  const SKINS = ['#e8b48a', '#c88a5e', '#8a5a3a', '#f0c8a0'];
  const HAIRS = ['#2a1a10', '#6a4020', '#c8a060', '#1a1a1a', '#8a8a8a', '#a03a1a'];
  // a regular on a stool, seen from behind
  function patron(g, rnd, x, seatY) {
    const sh = SHIRTS[Math.floor(rnd() * SHIRTS.length)], sk = SKINS[Math.floor(rnd() * SKINS.length)], hr = HAIRS[Math.floor(rnd() * HAIRS.length)];
    const big = rnd() < 0.35, bw = big ? 16 : 12, h = 19;
    R(g, '#2a3050', x - 4, seatY + 2, 3, 15); R(g, '#2a3050', x + 2, seatY + 2, 3, 13); R(g, '#141414', x - 5, seatY + 16, 5, 2); R(g, '#141414', x + 1, seatY + 14, 5, 2);
    R(g, '#2a3050', x - bw / 2, seatY - 3, bw, 6);
    R(g, sh, x - bw / 2, seatY - h, bw, h - 1); R(g, Y.shade(sh, 0.72), x - bw / 2, seatY - h, 2, h - 1); R(g, Y.shade(sh, 1.2), x + bw / 2 - 2, seatY - h + 2, 1, h - 4);
    R(g, sh, x - bw / 2 - 3, seatY - h + 2, 3, 9); R(g, sh, x + bw / 2, seatY - h + 2, 3, 9);
    if (sh === '#141414' || sh === '#e8e8e8') { const n = String(10 + Math.floor(rnd() * 89)); Y.signText(g, n, x - bw / 2, seatY - h + 4, bw, 9, { face: 'small', col: '#ffb612', pad: 0, padY: 1 }); }
    R(g, sk, x - 2, seatY - h - 3, 4, 3);
    g.fillStyle = hr; g.beginPath(); g.arc(x, seatY - h - 7, 5, 0, 7); g.fill();
    if (rnd() < 0.4) { R(g, rnd() < 0.5 ? '#141414' : '#ffb612', x - 5, seatY - h - 13, 10, 5); R(g, Y.shade(hr, 0.8), x - 5, seatY - h - 8, 10, 1); }
    else R(g, Y.shade(hr, 1.25), x - 2, seatY - h - 11, 3, 2);
    R(g, sk, x - 6, seatY - h - 7, 1, 3); R(g, sk, x + 5, seatY - h - 7, 1, 3); // ears
  }
  function chalkboard(g, x, y) {
    R(g, '#5a3418', x - 2, y - 2, 62, 50); R(g, '#1a2a22', x, y, 58, 46);
    Y.signText(g, 'TONITE', x, y + 3, 58, 9, { face: 'italic', col: '#ffb612', padY: 1 });
    Y.signText(g, '80S NITE', x, y + 14, 58, 9, { face: 'condensed', col: '#f0f0e0', padY: 1 });
    Y.signText(g, 'PIEROGI $5', x, y + 24, 58, 9, { face: 'condensed', col: '#f0f0e0', padY: 1 });
    Y.signText(g, 'NO JAGOFFS', x, y + 34, 58, 9, { face: 'condensed', col: '#ff8080', padY: 1 });
    g.globalAlpha = 0.15; R(g, '#ffffff', x + 4, y + 30, 50, 6); g.globalAlpha = 1;
  }
  function sconce(g, x, y) {
    R(g, '#8a6a30', x - 1, y, 3, 6); R(g, '#c8a040', x - 3, y + 5, 7, 2); poly(g, '#f0d8a0', [x - 4, y, x + 5, y, x + 3, y - 7, x - 2, y - 7]);
    glow(g, x, y - 4, 30, 'rgba(255,200,120,0.4)');
  }
  function pilaster(g, rnd, x, w, label, col, gc, neon) {
    brickTex(g, rnd, x, 22, w, BASE_Y - 22, '#5a2a22');
    R(g, 'rgba(0,0,0,0.35)', x + w - 4, 22, 4, BASE_Y - 22); R(g, 'rgba(255,220,180,0.12)', x, 22, 2, BASE_Y - 22);
    R(g, '#2a1a10', x - 4, 22, w + 8, 8); R(g, '#6a4020', x - 4, 29, w + 8, 1);
    R(g, '#3a2414', x - 2, BASE_Y - 10, w + 4, 10);
    if (label) neon.push(neonSign(g, x + w / 2 - Y.textWidth(label, 1) / 2 - 4, 60, label, col, gc));
  }
  function booth(g, x, w) {
    R(g, '#5a1a1a', x, 118, w, 44); R(g, '#7a2a2a', x + 2, 120, w - 4, 3); for (let k = x + 6; k < x + w - 4; k += 10) R(g, '#4a1414', k, 124, 1, 36);
    R(g, '#3a1c0c', x + 10, 136, w - 20, 4); R(g, '#2a1408', x + w / 2 - 2, 140, 4, 26);
  }
  function framedPhotos(g, rnd, x0, x1, y) {
    for (let x = x0; x < x1; x += 22 + rnd() * 30) {
      const w = 10 + Math.floor(rnd() * 8), h = 8 + Math.floor(rnd() * 8), yy = y + Math.floor(rnd() * 10);
      R(g, rnd() < 0.5 ? '#c8a040' : '#141414', x, yy, w, h);
      R(g, ['#3a3a4a', '#5a4a3a', '#2a3a2a', '#e8e0d0'][Math.floor(rnd() * 4)], x + 1, yy + 1, w - 2, h - 2);
    }
  }

  // ---------------------------------------------------------------- the near layer
  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(399);
    // ================= outside: Butler Street
    rowhouse(g, rnd, 0, 110, { color: '#7a3a2a', sign: 'BUTLER ST VINTAGE', font: 'serif', signBg: '#2a1a3a', signFg: '#ffb0e0', neon: 'rgba(255,120,220,0.6)', store: '#c89a70', display: SHOW.vintage, arch: true, cornice: 'corbel', blade: 'RETRO', bladeCol: '#ff8ad8', bladeGlow: 'rgba(255,120,220,0.6)', bladeX: 80 });
    rowhouse(g, rnd, 110, 90, { color: '#5e3a3a', top: 46, sign: 'ARSENAL FLOWERS', font: 'italic', signBg: '#1e3a2a', signFg: '#f4e8c0', store: '#4a6a4a', display: SHOW.flowers, cornice: 'pediment', year: '1897', awning: ['#2a5a3a', '#e8e0c8'] });
    rowhouse(g, rnd, 200, 110, { color: '#5a3a2e', sign: 'INK & IRON TATTOO', font: 'black', signFg: '#ff4060', neon: 'rgba(255,60,90,0.6)', store: '#3a1a2a', display: SHOW.tattoo, cornice: 'corbel' });
    rowhouse(g, rnd, 310, 90, { color: '#7a4a3a', top: 30, bay: true, cornice: 'pediment', year: '1902' });
    rowhouse(g, rnd, 400, 110, { color: '#6a2e26', sign: 'PIZZA BY THE SLICE', font: 'bold', signBg: '#e8e0d0', signFg: '#a01818', store: '#e8b070', display: SHOW.pizza, arch: true, awning: ['#a01818', '#e8e0d0'] });
    // little triangle park with the doughboy
    R(g, 'rgba(8,8,20,0.35)', 510, 100, 250, BASE_Y - 100);
    doughboy(g, 620);
    for (let x = 520; x < 750; x += 6) R(g, '#1a1a1a', x, BASE_Y - 16, 1, 16); R(g, '#1a1a1a', 518, BASE_Y - 16, 234, 1);
    for (let x = 530; x < 740; x += 26) { g.fillStyle = '#1a2a1a'; g.beginPath(); g.arc(x + (x % 7), BASE_Y - 20, 9, 0, 7); g.fill(); }
    parkingLot(g, rnd);
    // sidewalk + street, then the lot
    R(g, '#6a6a74', 0, BASE_Y, EXT_END, CURB_Y - BASE_Y);
    for (let x = 0; x < EXT_END; x += 28) R(g, '#5a5a64', x, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(g, rnd, 0, EXT_END);
    R(g, '#c8c8d0', 0, BASE_Y, EXT_END, 1);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#26262e'); st.addColorStop(1, '#34343e');
    g.fillStyle = st; g.fillRect(0, CURB_Y, EXT_END, H - CURB_Y);
    R(g, '#9a9aa4', 0, CURB_Y, EXT_END, 2); R(g, '#3a3a44', 0, CURB_Y + 2, EXT_END, 2);
    for (let x = 0; x < 760; x += 46) R(g, '#c8c070', x, 232, 22, 2);
    for (let i = 0; i < 700; i++) R(g, rnd() < 0.5 ? '#1e1e26' : '#3c3c46', rnd() * EXT_END, CURB_Y + 4 + rnd() * (H - CURB_Y - 4), 1, 1);
    Y.BGU.streetDetail(g, rnd, 0, 760);
    lotGround(g, rnd);
    for (const x of [110, 310]) butlerLamp(g, x); // at the party walls, clear of the shop signs
    for (const x of [352, 540]) streetTree(g, rnd, x); // in front of the bay-windowed house and in the little park
    Y.BGU.hydrant(g, 470);
    // the bar's side wall, running toward us, door and all — plus its front face at the edge
    brickTex(g, rnd, WX0 + 100 * K, 0, 80, H, '#4a2018');
    R(g, 'rgba(0,0,0,0.35)', WX0 + 100 * K, 0, 80, H);
    shearWall(g, outsideWallTex(), WX0, 'R');
    // shadow where the wall meets the ground
    g.save(); g.globalAlpha = 0.35; g.strokeStyle = '#000'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(WX0 - 3, BASE_Y + 1); g.lineTo(WX0 - 3 + (H - BASE_Y) * K, H + 1); g.stroke(); g.restore();
    { const [lx, ly] = wpt(WX0, 'R', DOOR.tx + DOOR.w + 11, TH - DOOR.h - 6); glow(g, lx, ly, 50, 'rgba(255,220,150,0.5)'); }
    { const [nx, ny] = wpt(WX0, 'R', DOOR.tx + DOOR.w / 2, TH - DOOR.h - 16); glow(g, nx, ny, 26, 'rgba(255,90,190,0.6)'); }
    // ================= inside
    const ix = INT_X;
    R(g, '#000', EXT_END, 0, ix - EXT_END, H);
    wall(g, rnd, ix, ROOM_X, '#4a1a1a', '#5a3418');
    wall(g, rnd, ROOM_X, STAGE_X, '#1a2a3a', '#4a2a14');
    wall(g, rnd, STAGE_X, w, '#1a1428', '#2a1a2a');
    // --- front of the bar: chalkboard, photos, sconces
    chalkboard(g, IW0 + 8, 52);
    framedPhotos(g, rnd, BAR1 + 20, ROOM_X - 10, 64);
    // --- main bar
    bar(g, rnd, BAR0, BAR1, neon);
    const stools = [];
    for (let x = BAR0 + 30; x < BAR1 - 20; x += 46) stools.push(x);
    stools.forEach((x) => stool(g, x));
    stools.forEach((x, i) => { if ((i * 7 + 3) % 5 < 2) patron(g, rnd, x, 147); });
    neon.push(neonSign(g, BAR0 + 60, 30, 'COLD BEER', '#40e0ff', 'rgba(64,224,255,0.55)'));
    neon.push(neonSign(g, BAR0 + 460, 28, 'PIEROGI NIGHT', '#ffd040', 'rgba(255,208,64,0.55)'));
    neon.push(neonSign(g, BAR0 + 820, 30, 'LIVE MUSIC', '#ff40a0', 'rgba(255,64,160,0.55)'));
    for (const tx of TV_X) { R(g, '#141414', tx + 18, 22, 4, 6); tvSet(g, tx, 28); }
    for (let x = IW0 + 10; x < ROOM_X; x += 140) { if (TV_X.some((tx) => x > tx - 26 && x < tx + 44) || neon.some((n) => x + 23 > n.x && x < n.x + n.w)) continue; poly(g, '#141414', [x, 28, x + 22, 32, x, 36]); R(g, '#ffb612', x, 31, 14, 1); }
    xmasLights(g, rnd, ix, ROOM_X, 24);
    // --- archway into the game room
    pilaster(g, rnd, ROOM_X - 20, 26, null);
    dartboard(g, ROOM_X + 50, 70);
    booth(g, ROOM_X + 90, 70); patron(g, rnd, ROOM_X + 112, 140); patron(g, rnd, ROOM_X + 136, 140);
    // --- game room
    dartScores(g, ROOM_X + 66, 56);
    beerMirror(g, ROOM_X + 132, 46, 72, ['Mon Valley', 'Lager'], 'BREWED UP THE MON', '#f0c040');
    cueRack(g, ROOM_X + 320, 46);
    rulesBoard(g, ROOM_X + 791, 46); // between the posters and the pool lamp's cord
    beerMirror(g, ROOM_X + 920, 50, 46, ['Arsenal', 'Ale'], 'ON TAP', '#ff8080');
    poolTable(g, ROOM_X + 190);
    pinball(g, ROOM_X + 360, 'PIEROGI', '#c02060'); pinball(g, ROOM_X + 420, 'YINZ', '#2060c0');
    arcade(g, ROOM_X + 500);
    jukebox(g, ROOM_X + 590);
    neon.push(neonSign(g, ROOM_X + 660, 36, 'GAME ROOM', '#40ff80', 'rgba(64,255,128,0.55)'));
    dancePoster(g, ROOM_X + 680, 70, '80S', 'NITE', '#ff40a0'); dancePoster(g, ROOM_X + 720, 74, 'LIVE', 'BAND', '#40e0ff'); dancePoster(g, ROOM_X + 760, 68, 'OPEN', 'MIC', '#ffe040');
    poolTable(g, ROOM_X + 800);
    xmasLights(g, rnd, ROOM_X, STAGE_X, 24);
    for (const x of [IW0 + 90, BAR1 + 40, ROOM_X + 170, ROOM_X + 650, STAGE_X - 60]) sconce(g, x, 92);
    // --- back room: dance floor wall, then the stage
    pilaster(g, rnd, STAGE_X - 20, 26, null);
    neon.push(neonSign(g, STAGE_X + 20, 44, 'DANCE', '#ff40a0', 'rgba(255,64,160,0.6)'));
    mirrorWall(g, rnd, STAGE_X + 60, PLAT0 - 64, 36, 114);
    neonCassette(g, STAGE_X + 96, 50); neonBoombox(g, STAGE_X + 262, 48); neonBolt(g, STAGE_X + 440, 44);
    for (let x = STAGE_X + 60; x < PLAT0 - 20; x += 90) booth(g, x, 60);
    dancePoster(g, PLAT0 - 50, 60, 'KEY', 'TAR', '#ffe040');
    stage(g, rnd, PLAT0, PLAT1);
    // past the stage: the back hallway — restrooms, a payphone, the cigarette machine, chairs stacked up, the fire exit
    { const hx = PLAT1 + 20;
      R(g, '#241a2e', hx, 40, w - hx, BASE_Y - 40); for (let x = hx; x < w; x += 12) R(g, '#1e1626', x, 40, 1, BASE_Y - 40);
      R(g, '#3a2232', hx, 118, w - hx, 52); R(g, '#4a2e40', hx, 116, w - hx, 3); // wainscot
      const door = (dx, label, col) => { R(g, '#120c16', dx - 2, 72, 40, BASE_Y - 72); R(g, '#3a2a1e', dx, 74, 36, BASE_Y - 74); R(g, '#4a3626', dx + 3, 78, 30, 40); R(g, '#4a3626', dx + 3, 124, 30, 40); R(g, '#c8a040', dx + 30, 124, 3, 3); R(g, col, dx + 6, 84, 24, 12); Y.signText(g, label, dx + 6, 84, 24, 12, { face: 'bold', col: '#ffffff' }); };
      door(hx + 30, 'GUYS', '#2a5aa8'); door(hx + 90, 'GALS', '#c02a6a');
      neon.push(neonSign(g, hx + 30, 50, 'RESTROOMS', '#40ff80', 'rgba(64,255,128,0.5)'));
      // payphone
      const px = hx + 160; R(g, '#8a8e96', px, 86, 26, 50); R(g, '#5a5e66', px + 3, 90, 20, 12); R(g, '#c8ccd2', px + 4, 106, 18, 16); for (let k = 0; k < 9; k++) R(g, '#3a3a40', px + 6 + (k % 3) * 5, 108 + Math.floor(k / 3) * 4, 3, 2); R(g, '#1a1a1a', px - 4, 98, 4, 18); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(px - 2, 116); g.quadraticCurveTo(px + 4, 140, px + 12, 128); g.stroke();
      for (let k = 0; k < 6; k++) R(g, ['#ffe080', '#f4f4f0', '#a0e0ff'][k % 3], px - 30 + (k % 3) * 9, 70 + Math.floor(k / 3) * 12, 7, 9); // numbers scrawled, flyers
      // cigarette machine, lit
      const cx = hx + 206; R(g, '#5a1a1a', cx, 92, 34, BASE_Y - 92); R(g, '#fff0d0', cx + 3, 96, 28, 30); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) R(g, ['#c02020', '#f4f4f0', '#2a5aa8', '#e8c040'][(k + j) % 4], cx + 5 + j * 9, 99 + k * 7, 7, 5); for (let k = 0; k < 6; k++) R(g, '#c8ccd2', cx + 4 + k * 5, 130, 3, 6); glow(g, cx + 17, 110, 30, 'rgba(255,240,200,0.3)');
      // stacked chairs and a mop bucket
      for (let k = 0; k < 5; k++) { const sy = BASE_Y - 26 - k * 4; R(g, '#8a1a2a', hx + 252, sy, 22, 3); R(g, '#8a8e96', hx + 253, sy + 3, 1, 26 - 0); R(g, '#8a8e96', hx + 272, sy + 3, 1, 4); }
      R(g, '#8a1a2a', hx + 270, BASE_Y - 50, 4, 26);
      R(g, '#e0c020', hx + 284, BASE_Y - 14, 16, 12); R(g, '#8a6a3a', hx + 292, BASE_Y - 40, 2, 28);
      // the fire exit
      const ex = hx + 320; R(g, '#120c16', ex - 2, 70, 52, BASE_Y - 70); R(g, '#5a5e66', ex, 72, 48, BASE_Y - 72); R(g, '#8a8e96', ex + 4, 124, 40, 4); R(g, '#3a3e44', ex + 24, 72, 1, BASE_Y - 72);
      R(g, '#3a0a0a', ex + 8, 56, 32, 12); Y.signText(g, 'EXIT', ex + 8, 56, 32, 12, { face: 'mono', col: '#ff4040' }); glow(g, ex + 24, 62, 26, 'rgba(255,60,60,0.35)');
      R(g, '#f4f0e0', ex + 4, 88, 40, 20); Y.signText(g, 'DOOR', ex + 4, 89, 40, 9, { face: 'condensed', col: '#c02020', padY: 1 }); Y.signText(g, 'ALARMED', ex + 4, 98, 40, 9, { face: 'condensed', col: '#c02020', padY: 1 });
      R(g, 'rgba(255,60,60,0.08)', ex - 20, 40, 90, BASE_Y - 40);
    }
    // ceiling over everything inside
    tinCeiling(g, ix, w);

    // wood plank floor
    const wf = g.createLinearGradient(0, BASE_Y, 0, H); wf.addColorStop(0, '#4a2a16'); wf.addColorStop(1, '#6a3e20');
    g.fillStyle = wf; g.fillRect(ix, BASE_Y, STAGE_X - ix, H - BASE_Y);
    for (let y = BASE_Y; y < H; y += 7) {
      R(g, '#3a200e', ix, y, STAGE_X - ix, 1);
      for (let x = ix + ((y * 7) % 60); x < STAGE_X; x += 60 + ((x * 13) % 40)) R(g, '#3a200e', x, y, 1, 7);
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(20,10,5,0.25)'; g.beginPath(); g.ellipse(ix + rnd() * (STAGE_X - ix), BASE_Y + 4 + rnd() * (H - BASE_Y - 6), 2 + rnd() * 6, 1 + rnd() * 1.5, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 600; i++) R(g, '#7a4a28', ix + rnd() * (STAGE_X - ix), BASE_Y + rnd() * (H - BASE_Y), 2, 1);
    // varnish sheen: pools of lamp light + neon reflections
    for (let x = BAR0 + 140; x < STAGE_X; x += 220) { g.fillStyle = 'rgba(255,210,140,0.09)'; g.beginPath(); g.ellipse(x, 214, 70, 22, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,170,0.08)'; g.beginPath(); g.ellipse(x, 212, 34, 9, 0, 0, 7); g.fill(); }
    for (const [x, cc] of [[BAR0 + 100, 'rgba(64,224,255,0.12)'], [BAR0 + 520, 'rgba(255,208,64,0.12)'], [BAR0 + 870, 'rgba(255,64,160,0.12)'], [ROOM_X + 700, 'rgba(64,255,128,0.12)']]) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createLinearGradient(0, BASE_Y, 0, BASE_Y + 40); gr.addColorStop(0, cc); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, BASE_Y + 14, 22, 16, 0, 0, 7); g.fill(); g.restore();
    }
    R(g, 'rgba(0,0,0,0.3)', ix, BASE_Y, w - ix, 5); // where the wall meets the floor
    // dance floor tiles
    for (let y = BASE_Y, r = 0; y < H; y += 12, r++) for (let x = STAGE_X, k = 0; x < w; x += 20, k++) { R(g, (r + k) % 2 ? '#16121c' : '#4a4456', x, y, 20, 12); R(g, (r + k) % 2 ? '#201a28' : '#5a5466', x, y, 20, 1); }
    g.globalAlpha = 0.3; R(g, '#000000', STAGE_X, BASE_Y, w - STAGE_X, 8); g.globalAlpha = 1;
    R(g, '#c8a040', STAGE_X, BASE_Y, 2, H - BASE_Y);
    // the wall with the door we came in by, over everything at the left
    shearWall(g, insideWallTex(), IW0, 'L');
    tinCeiling(g, ix, IW0 + 10);
    g.save(); g.globalAlpha = 0.35; g.strokeStyle = '#000'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(IW0 + 3, BASE_Y + 1); g.lineTo(IW0 + 3 - (H - BASE_Y) * K, H + 1); g.stroke(); g.restore();
    glow(g, ix + 600, 140, 500, 'rgba(255,160,80,0.06)');
    return c;
  }

  // ---------------------------------------------------------------- animation & foreground
  const TV_X = [BAR0 + 196, BAR0 + 330, BAR0 + 640, BAR0 + 950];
  function doorOpen(g, x0, side, cx, a, warm) {
    // doorway glows, the door leaf swings toward us, light spills across the floor
    const q = wquad(x0, side, DOOR.tx, TH - DOOR.h - 2, DOOR.w, DOOR.h).map((v, i) => (i % 2 ? v : v - cx));
    g.save(); g.globalAlpha = a;
    g.fillStyle = warm ? '#ffd890' : '#2a3a6a';
    poly(g, g.fillStyle, q);
    if (!warm) { g.fillStyle = '#ffe9b0'; g.fillRect(q[0] + (side === 'R' ? 6 : -10), q[1] + 6, 4, 6); }
    const hx = q[0], hy = q[1];
    poly(g, '#3e4c5a', [hx, hy, hx + (side === 'R' ? -14 : 14), hy + 4, hx + (side === 'R' ? -14 : 14), hy + DOOR.h + 6, q[6], q[7]]);
    g.globalCompositeOperation = 'lighter';
    const bx = (q[4] + q[6]) / 2, by = (q[5] + q[7]) / 2, d = side === 'R' ? -1 : 1;
    const gr = g.createRadialGradient(bx, by, 0, bx, by, 90);
    gr.addColorStop(0, warm ? 'rgba(255,200,120,0.5)' : 'rgba(120,150,255,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(q[6], q[7]); g.lineTo(q[4], q[5]); g.lineTo(bx + d * 90, by + 26); g.lineTo(bx + d * 60, by - 6); g.closePath(); g.fill();
    g.restore();
  }
  function anim(g, cx, t, G) {
    // the side door outside: opens when Stosh goes in, or when someone comes out
    if (cx < EXT_END) {
      const T = G && G.trans, open = (T && (T.phase === 0 ? Math.min(1, Math.max(0, (T.t - 14) / 8)) : T.phase === 1 ? 1 : 0)) || (G && G.doorOpenT > 0 ? Math.min(1, G.doorOpenT / 10) : 0);
      if (open > 0) doorOpen(g, WX0, 'R', cx, open, true);
      // thump-thump: the glass blocks pulse with the music
      const [gx, gy] = wpt(WX0, 'R', 118, 230);
      glow(g, gx - cx, gy, 24, `rgba(180,100,255,${0.25 + 0.2 * (((t >> 3) % 2))})`);
      return;
    }
    {
      const T = G && G.trans, open = T && T.phase >= 2 ? (T.phase === 3 ? Math.max(0, 1 - T.t / 40) : 1) : (G && G.doorOpenT > 0 && G.areaI === 1 ? Math.min(1, G.doorOpenT / 10) : 0);
      if (open > 0) doorOpen(g, IW0, 'L', cx, open, false);
    }
    // the TVs over the bar: the game, a hockey rink, the bowling show, the weather
    TV_X.forEach((tx, ti) => {
      const sx = tx - cx;
      if (sx < -50 || sx > W) return;
      if (ti === 0) {
        R(g, '#2a7a2a', sx, 28, 40, 26);
        for (let k = 0; k < 4; k++) R(g, '#e8e8e8', sx + k * 10 + 4, 28, 1, 26);
        for (let k = 0; k < 6; k++) { const px = sx + 4 + ((t * (0.3 + k * 0.05) + k * 13) % 32); R(g, k < 3 ? '#141414' : '#e8e8e8', px, 34 + k * 3, 2, 3); R(g, '#ffb612', px, 34 + k * 3, 2, 1); }
      } else if (ti === 1) {
        R(g, '#e8eef4', sx, 28, 40, 26); R(g, '#c02020', sx + 19, 28, 2, 26); R(g, '#2a5aa8', sx + 10, 28, 1, 26); R(g, '#2a5aa8', sx + 29, 28, 1, 26);
        g.strokeStyle = '#c02020'; g.lineWidth = 1; g.beginPath(); g.arc(sx + 20, 41, 5, 0, 7); g.stroke();
        const px = sx + 6 + Math.abs(((t * 0.7) % 56) - 28), py = 32 + Math.abs(((t * 0.45) % 36) - 18);
        R(g, '#141414', px, py, 2, 2);
        for (let k = 0; k < 4; k++) { const qx = sx + 4 + ((t * 0.5 + k * 9) % 32); R(g, k % 2 ? '#141414' : '#c02020', qx, 32 + k * 5, 2, 4); }
      } else if (ti === 2) {
        R(g, '#3a2a1a', sx, 28, 40, 26); R(g, '#d8b070', sx, 36, 40, 12); for (let k = 0; k < 40; k += 4) R(g, '#c8a060', sx + k, 36, 1, 12);
        const ph = (t % 160) / 160, bxp = sx + 2 + ph * 30;
        for (let k = 0; k < 6; k++) if (ph < 0.85 || k > 2) R(g, '#f4f4f0', sx + 34 + (k % 3) * 2, 38 + Math.floor(k / 3) * 4 + (k % 3) * 1, 1, 3);
        if (ph < 0.95) { g.fillStyle = '#2a2a6a'; g.beginPath(); g.arc(bxp, 43, 2.5, 0, 7); g.fill(); }
        R(g, '#141414', sx, 48, 40, 6); if (ph > 0.9) Y.signText(g, 'X', sx + 16, 48, 8, 6, { face: 'small', col: '#ffd040', pad: 0, padY: 0 });
      } else {
        R(g, '#2a4a8a', sx, 28, 40, 26); poly(g, '#3a8a4a', [sx + 2, 54, sx + 6, 36, sx + 18, 32, sx + 30, 38, sx + 38, 34, sx + 40, 54]);
        const cxw = sx + 6 + ((t * 0.2) % 30); g.fillStyle = 'rgba(240,240,255,0.8)'; g.beginPath(); g.ellipse(cxw, 36, 7, 3, 0, 0, 7); g.fill();
        R(g, '#f0d040', sx + 28, 30, 6, 6); R(g, '#141414', sx, 48, 40, 6); R(g, '#e8e8e8', sx + 2, 50, 14, 2);
      }
      g.globalAlpha = 0.12; R(g, '#ffffff', sx, 28 + ((t >> 1) % 26), 40, 1); g.globalAlpha = 1;
    });
    // pinball + arcade + jukebox lights
    for (const [x, c] of [[ROOM_X + 360, '#ffe040'], [ROOM_X + 420, '#40e0ff']]) { const sx = x - cx; if (sx < -40 || sx > W) continue; for (let k = 0; k < 5; k++) if (((t >> 3) + k) % 3 === 0) R(g, c, sx + 2 + k * 5, 117, 3, 3); }
    { const sx = ROOM_X + 500 - cx; if (sx > -40 && sx < W) { R(g, '#000', sx + 4, 96, 26, 22); for (let k = 0; k < 3; k++) R(g, ['#ff40a0', '#40e0ff', '#ffe040'][k], sx + 6 + ((t * (k + 1)) % 20), 100 + k * 6, 3, 3); } }
    { const sx = ROOM_X + 590 - cx; if (sx > -40 && sx < W) { const h = (t * 3) % 360; g.fillStyle = `hsl(${h},90%,60%)`; g.fillRect(sx + 2, 140, 36, 3); g.fillStyle = `hsl(${(h + 120) % 360},90%,60%)`; g.beginPath(); g.arc(sx + 20, 98, 16, Math.PI, 0); g.lineWidth = 2; g.strokeStyle = g.fillStyle; g.stroke(); } }
    // light-up dance floor + roving spotlights + a crowd that never stops dancing
    const x0 = Math.max(STAGE_X, cx), x1 = Math.min(LEN + W, cx + W);
    if (x1 > x0) {
      const cols = ['rgba(255,64,160,0.24)', 'rgba(64,224,255,0.24)', 'rgba(255,224,64,0.22)', 'rgba(128,255,96,0.2)'];
      for (let y = BASE_Y, r = 0; y < H; y += 12, r++) {
        for (let x = STAGE_X + Math.floor((x0 - STAGE_X) / 20) * 20, k = Math.floor((x0 - STAGE_X) / 20); x < x1; x += 20, k++) {
          const v = ((k * 7 + r * 13 + (t >> 4)) % 9);
          if (v < 2) { g.fillStyle = cols[(k + r + (t >> 4)) % 4]; g.fillRect(x - cx, y, 20, 12); }
        }
      }
      for (let i = 0; i < 40; i++) { // mirror-tile glints
        const mx = STAGE_X + 64 + ((i * 97) % (PLAT0 - 64 - STAGE_X - 64)), my = 38 + ((i * 53) % 70), sx = mx - cx;
        if (sx < -4 || sx > W || ((t >> 3) + i * 5) % 11 > 2) continue;
        R(g, ['#ffffff', '#ff9ae0', '#9ae8ff'][i % 3], sx, my, 2, 2); R(g, 'rgba(255,255,255,0.5)', sx - 2, my + 0.5, 6, 1);
      }
      for (let i = 0; i < 30; i++) {
        const bx = STAGE_X + 30 + i * 37 + ((i * 13) % 11), sx = bx - cx;
        if (sx < -24 || sx > W + 24) continue;
        const ph = t * (0.14 + (i % 3) * 0.02) + i * 1.7, bob = Math.round(Math.sin(ph) * 2), sway = Math.round(Math.sin(ph * 0.5) * 2);
        const up = ((t >> 5) + i) % 5 === 0, y0 = 177 - (i % 3) * 2, bw = 12 + (i % 4 === 1 ? 4 : 0), hgt = 60 + ((i * 7) % 9);
        const rim = ['#ff40a0', '#40e0ff', '#ffe040'][(i + (t >> 5)) % 3];
        const legH = Math.round(hgt * 0.45), torso = Math.round(hgt * 0.36), top = y0 - legH - torso + bob;
        g.fillStyle = i % 2 ? '#140c1c' : '#1c1026';
        g.fillRect(sx - 5, y0 - legH, 4, legH); g.fillRect(sx + 1, y0 - legH + (bob > 0 ? 1 : 0), 4, legH);
        g.fillRect(sx - bw / 2 + sway, top, bw, torso + 2);
        g.beginPath(); g.arc(sx + sway, top - 7, 6, 0, 7); g.fill();
        if (i % 4 === 2) g.fillRect(sx + sway - 7, top - 10, 14, 12); // big 80s hair
        if (up) { g.fillRect(sx + sway - bw / 2 - 3, top - 18, 3, 20); g.fillRect(sx + sway + bw / 2, top - 18, 3, 20); }
        else { g.fillRect(sx + sway - bw / 2 - 3, top + 2, 3, 18); g.fillRect(sx + sway + bw / 2, top + 2 - bob, 3, 16); }
        g.fillStyle = rim; g.fillRect(sx + sway + bw / 2 - 1, top + 1, 1, torso - 2); g.fillRect(sx + sway + 4, top - 11, 1, 6);
      }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const sx = PLAT0 + 60 + i * 220 - cx, ang = Math.sin(t * 0.02 + i * 2) * 0.5;
        const ex = sx + Math.sin(ang) * 230, ey = 250;
        const gr = g.createLinearGradient(sx, 40, ex, ey); gr.addColorStop(0, ['rgba(255,80,200,0.3)', 'rgba(80,220,255,0.3)', 'rgba(255,230,120,0.3)'][i]); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(sx - 3, 40); g.lineTo(sx + 3, 40); g.lineTo(ex + 34, ey); g.lineTo(ex - 34, ey); g.closePath(); g.fill();
      }
      g.restore();
    }
  }
  // dark, soft-edged furniture right up against the camera
  function foreTable(g, sx) {
    g.fillStyle = '#0a0608';
    g.beginPath(); g.ellipse(sx, 246, 26, 6, 0, 0, 7); g.fill();
    g.fillRect(sx - 3, 246, 6, 30); g.fillRect(sx - 14, 266, 28, 4);
    g.fillRect(sx + 30, 252, 18, 4); g.fillRect(sx + 37, 256, 3, 20); // a stool
    R(g, 'rgba(255,200,140,0.35)', sx - 24, 244, 30, 1);
    R(g, 'rgba(255,220,160,0.5)', sx - 8, 236, 4, 8); R(g, 'rgba(255,240,200,0.6)', sx - 8, 236, 4, 1); // pint
  }
  let VIG = null;
  function vignette() {
    if (VIG) return VIG;
    VIG = Y.mkCanvas(W, H); const g = VIG.getContext('2d');
    const gr = g.createRadialGradient(W / 2, H * 0.55, 120, W / 2, H * 0.55, 330);
    gr.addColorStop(0, 'rgba(10,0,20,0)'); gr.addColorStop(1, 'rgba(10,0,20,0.5)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    return VIG;
  }
  function fore(g, cx, t) {
    if (cx >= INT_X - 10) {
      // pendant lamps hanging in front of the action (bar + game room)
      for (let x = BAR0 + 140; x < STAGE_X; x += 220) {
        const sx = Math.round((x - cx) * 1.15 - 30);
        if (sx < -30 || sx > W + 30) continue;
        R(g, '#0a0606', sx, 0, 1, 14);
        poly(g, '#1a3a2a', [sx - 9, 22, sx + 10, 22, sx + 4, 13, sx - 3, 13]);
        R(g, '#fff0c0', sx - 7, 22, 15, 2);
        glow(g, sx, 26, 26, 'rgba(255,220,150,0.35)');
      }
      for (const x of [BAR0 + 330, ROOM_X + 280, STAGE_X + 260]) {
        const sx = Math.round((x - cx) * 1.3 - 80);
        if (sx > -60 && sx < W + 60) foreTable(g, sx);
      }
      // disco ball over the dance floor
      const dx = (PLAT0 + PLAT1) / 2 - 20 - cx;
      if (dx > -40 && dx < W + 40) {
        R(g, '#2a2a2a', dx, 0, 1, 16);
        g.fillStyle = '#c8ccd8'; g.beginPath(); g.arc(dx, 24, 9, 0, 7); g.fill();
        for (let k = 0; k < 12; k++) { const a = k * 0.52 + t * 0.05; R(g, (k + (t >> 3)) % 3 ? '#e8ecf4' : '#8a8ea0', dx + Math.cos(a) * 6 - 1, 24 + Math.sin(a * 1.3) * 6 - 1, 2, 2); }
        glow(g, dx, 24, 22, 'rgba(255,255,255,0.4)');
        g.save(); g.globalAlpha = 0.8;
        for (let k = 0; k < 16; k++) {
          const a = k * 0.39 + t * 0.012, r = 60 + (k % 4) * 45;
          const px = dx + Math.cos(a) * r * 1.6, py = 120 + Math.sin(a * 1.7) * 70;
          if (py < 30 || py > H) continue;
          g.fillStyle = ['#ffffff', '#ff80e0', '#80e0ff'][k % 3]; g.fillRect(Math.round(px), Math.round(py), 2, 2);
        }
        g.restore();
      }
    }
    g.drawImage(vignette(), 0, 0);
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.bar = () => {
    const neon = [];
    const near = buildNear(neon);
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
      near, neon: neon.map((n, i) => Object.assign(n, { seed: i * 37 })),
      pigeons: [{ x: 300, y: 184 }, { x: 312, y: 189 }, { x: 820, y: 186 }],
      anim, fore,
    });
  };
  // geometry the stage data needs (areas, door spots)
  Y.BAR_GEO = { EXT_END, WX0, INT_X, IW0, K, LEN, doorDepth: BASE_Y + (DOOR.tx + DOOR.w / 2) / K, doorTx: DOOR.tx + DOOR.w / 2 };
})(window.Y);
