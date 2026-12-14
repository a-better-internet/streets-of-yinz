'use strict';
// Stage 3 — Belvedere's on Butler Street, Lawrenceville. Outside on the street at
// night, then through the door: the bar, the game room and the 80s-night back room.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 4200;
  const { R, poly, glow, windows, brickTex, stoneTex, grime, winDetail, poster, graffiti, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.08, far: 0.22, mid: 0.5 };
  const LIT = ['#ffd889', '#ffe7b0', '#f6c86a', '#fff2cf'];
  const DOOR_X = 960; // where the street ends and the bar begins (near-layer x)
  const STAGE_X = 3240;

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
    R(g, Y.shade(col, 0.5), x - 2, top - 2, w + 4, 6); R(g, Y.shade(col, 1.3), x - 2, top + 4, w + 4, 1);
    for (let i = x; i < x + w; i += 4) R(g, Y.shade(col, 0.5), i, top + 5, 2, 2);
    for (let yy = top + 14; yy + 16 <= 96; yy += 22) for (let xx = x + 8; xx + 11 <= x + w - 6; xx += 18) {
      R(g, Y.shade(col, 1.25), xx - 2, yy - 3, 15, 3); R(g, Y.shade(col, 0.5), xx - 1, yy - 1, 13, 17);
      const lit = rnd() < 0.5, lc = LIT[Math.floor(rnd() * 4)];
      R(g, lit ? lc : '#1e2238', xx, yy, 11, 16); winDetail(g, rnd, xx, yy, 11, 16, lit ? lc : null);
      R(g, Y.shade(col, 0.5), xx + 5, yy, 1, 16); R(g, Y.shade(col, 1.2), xx - 2, yy + 16, 15, 2);
    }
    R(g, Y.shade(col, 0.6), x, 98, w, 4);
    if (o.sign) {
      R(g, o.signBg || '#141414', x + 6, 104, w - 12, 13);
      Y.text(g, o.sign, x + w / 2, 107, o.signFg || '#ffffff', 1, 'center', null);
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
    } else { // stoop + front door
      R(g, '#3a1e14', x + w / 2 - 8, gy + 4, 16, BASE_Y - gy - 14); R(g, '#e8c070', x + w / 2 - 6, gy + 6, 12, 5);
      R(g, '#d8b060', x + w / 2 + 4, gy + 22, 2, 2);
      for (let k = 0; k < 3; k++) R(g, '#8a8a90', x + w / 2 - 12 - k * 2, BASE_Y - 10 + k * 3, 24 + k * 4, 3);
      R(g, '#1a1a1a', x + w / 2 - 16, BASE_Y - 22, 1, 22); R(g, '#1a1a1a', x + w / 2 + 15, BASE_Y - 22, 1, 22); // railings
    }
    if (rnd() < 0.6) poster(g, rnd, x + 2, 130 + rnd() * 10);
    if (rnd() < 0.5) graffiti(g, rnd, x + 8, 156, 22);
  }
  const SHOW = {
    vintage(g, x, y, w, h) { for (let i = 4; i < w - 8; i += 12) { R(g, ['#c04080', '#40a0c0', '#e0c040'][(i / 12) % 3 | 0], x + i, y + 8, 9, 16); R(g, '#e8d8c0', x + i + 3, y + 4, 3, 4); } },
    tattoo(g, x, y, w, h) { for (let i = 0; i < 6; i++) R(g, '#f4f0e8', x + 4 + (i % 3) * 14, y + 4 + Math.floor(i / 3) * 14, 10, 10); Y.text(g, 'INK', x + w / 2, y + h - 10, '#ff4060', 1, 'center', null); glow(g, x + w / 2, y + h - 7, 14, 'rgba(255,60,90,0.6)'); },
    pizza(g, x, y, w, h) { for (let i = 4; i < w - 14; i += 16) { poly(g, '#e8b040', [x + i, y + h - 4, x + i + 14, y + h - 4, x + i + 7, y + h - 16]); R(g, '#c02020', x + i + 6, y + h - 9, 2, 2); } },
  };
  function doughboy(g, x) { // WWI soldier statue on a stone plinth in a tiny triangle park
    R(g, '#2a3a2a', x - 40, BASE_Y - 6, 80, 8);
    for (let i = 0; i < 9; i++) R(g, '#3a5a3a', x - 38 + i * 9, BASE_Y - 10, 6, 6);
    R(g, '#8a8478', x - 12, 108, 24, BASE_Y - 108); R(g, '#a8a090', x - 15, 104, 30, 6); R(g, '#6a6458', x - 15, BASE_Y - 8, 30, 4);
    R(g, '#6a6458', x - 9, 130, 18, 12); Y.text(g, '1914', x, 133, '#c8c0a8', 1, 'center', null);
    const c = '#4a6a5a', d = '#3a5446';
    R(g, c, x - 4, 76, 8, 18); R(g, d, x - 4, 94, 3, 10); R(g, c, x + 1, 94, 3, 10); // body, legs
    R(g, c, x + 3, 70, 3, 14); R(g, c, x + 4, 58, 2, 14); // raised arm + rifle
    g.fillStyle = c; g.beginPath(); g.arc(x, 72, 3.5, 0, 7); g.fill();
    R(g, d, x - 5, 68, 10, 2); // helmet brim
    glow(g, x, 90, 40, 'rgba(255,220,160,0.2)');
  }
  function belvederes(g, rnd, x, w) {
    const col = '#5a2a22';
    brickTex(g, rnd, x, 20, w, BASE_Y - 20, col);
    grime(g, x, 90, w, BASE_Y - 90, 0.3);
    R(g, '#1a1010', x - 2, 18, w + 4, 6);
    // upstairs windows with neon beer signs
    for (let i = 0; i < 3; i++) { const xx = x + 20 + i * 60; R(g, '#2a1414', xx - 1, 38, 32, 34); R(g, '#3a1a30', xx, 39, 30, 32); }
    Y.text(g, 'COLD', x + 35, 48, '#40e0ff', 1, 'center', null); glow(g, x + 35, 51, 16, 'rgba(64,224,255,0.6)');
    Y.text(g, 'BEER', x + 95, 48, '#ff40a0', 1, 'center', null); glow(g, x + 95, 51, 16, 'rgba(255,64,160,0.6)');
    Y.text(g, '80S', x + 155, 48, '#ffe040', 1, 'center', null); glow(g, x + 155, 51, 16, 'rgba(255,224,64,0.6)');
    // the big neon sign
    const sw = Y.textWidth("BELVEDERE'S", 2) + 18;
    R(g, '#0a0a10', x + w / 2 - sw / 2, 80, sw, 26); R(g, '#ff40a0', x + w / 2 - sw / 2, 80, sw, 1); R(g, '#ff40a0', x + w / 2 - sw / 2, 105, sw, 1);
    Y.text(g, "BELVEDERE'S", x + w / 2, 86, '#ff70c0', 2, 'center', null);
    glow(g, x + w / 2, 93, sw * 0.6, 'rgba(255,64,160,0.55)');
    // entrance
    R(g, '#140a0a', x + w / 2 - 20, 116, 40, BASE_Y - 116); R(g, '#e8a040', x + w / 2 - 16, 120, 32, BASE_Y - 124);
    R(g, '#2a1410', x + w / 2 - 1, 120, 2, BASE_Y - 124);
    glow(g, x + w / 2, 150, 50, 'rgba(255,170,90,0.4)');
    R(g, '#c8a040', x + w / 2 - 22, 112, 44, 3);
    // posters by the door
    R(g, '#ff40a0', x + 12, 120, 22, 30); Y.text(g, '80S', x + 23, 124, '#141414', 1, 'center', null); Y.text(g, 'NITE', x + 23, 134, '#141414', 1, 'center', null);
    R(g, '#40e0ff', x + w - 34, 120, 22, 30); Y.text(g, 'LIVE', x + w - 23, 124, '#141414', 1, 'center', null); Y.text(g, 'BAND', x + w - 23, 134, '#141414', 1, 'center', null);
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
    const w = Y.textWidth(txt, 1) + 8;
    R(g, '#0a0a10', x - 1, y - 1, w + 2, 12);
    Y.text(g, txt, x + 4, y + 2, col, 1, 'left', null);
    glow(g, x + w / 2, y + 5, w * 0.7, glowCol, 0.7);
    return { x: x - 1, y: y - 1, w: w + 2, h: 12 };
  }
  function bar(g, rnd, x0, x1, neon) {
    // back bar: shelves of bottles in front of a mirror
    const bx = x0 + 40, bw = x1 - x0 - 80;
    R(g, '#2a1408', bx - 4, 40, bw + 8, 84);
    const mg = g.createLinearGradient(0, 44, 0, 100); mg.addColorStop(0, '#5a6a80'); mg.addColorStop(1, '#2a3040');
    g.fillStyle = mg; g.fillRect(bx, 44, bw, 56);
    g.globalAlpha = 0.18; for (let i = 0; i < bw; i += 40) poly(g, '#ffffff', [bx + i, 44, bx + i + 10, 44, bx + i - 6, 100, bx + i - 16, 100]); g.globalAlpha = 1;
    for (const sy of [62, 84, 104]) {
      R(g, '#4a2a14', bx, sy, bw, 3);
      for (let x = bx + 2; x < bx + bw - 4; x += 4 + Math.floor(rnd() * 2)) {
        const h = 8 + rnd() * 6, c = ['#3a6a2a', '#8a4a1a', '#c8c0a0', '#2a2a6a', '#8a1a1a', '#d8a020'][Math.floor(rnd() * 6)];
        R(g, c, x, sy - h, 3, h); R(g, Y.shade(c, 0.6), x + 1, sy - h - 3, 1, 3);
        if (rnd() < 0.3) R(g, '#f4f0e0', x, sy - h * 0.6, 3, 2);
      }
    }
    glow(g, bx + bw / 2, 80, bw * 0.5, 'rgba(255,180,100,0.15)');
    // the bar counter
    R(g, '#3a1c0c', x0, 128, x1 - x0, BASE_Y - 128);
    for (let x = x0; x < x1; x += 24) { R(g, '#4a2410', x + 2, 136, 20, BASE_Y - 142); R(g, '#5a3018', x + 3, 137, 18, 1); }
    R(g, '#6a3a1a', x0 - 4, 122, x1 - x0 + 8, 7); R(g, '#9a5a2a', x0 - 4, 122, x1 - x0 + 8, 2);
    R(g, '#c8a040', x0, BASE_Y - 6, x1 - x0, 2); // brass foot rail
    // taps, glasses, a bowl of pretzels
    for (let x = x0 + 80; x < x1 - 60; x += 160) {
      R(g, '#b8bcc4', x, 108, 30, 3); for (let k = 0; k < 5; k++) { R(g, '#d8dce4', x + 2 + k * 6, 111, 2, 8); R(g, ['#ffb612', '#141414', '#c02020', '#2a6aa0', '#3a8a3a'][k], x + 1 + k * 6, 100, 4, 8); }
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
    R(g, '#141414', x - 1, 96, 30, 60);
    R(g, col, x, 97, 28, 26); Y.text(g, label, x + 14, 104, '#ffffff', 1, 'center', null);
    poly(g, Y.shade(col, 0.7), [x - 4, 124, x + 32, 124, x + 36, 140, x - 8, 140]);
    R(g, '#2a2a2a', x - 6, 140, 40, 4); R(g, '#3a3a3a', x - 4, 144, 3, 26); R(g, '#3a3a3a', x + 29, 144, 3, 26);
  }
  function arcade(g, x) {
    R(g, '#2a1a4a', x, 84, 34, 86); R(g, '#141414', x + 4, 96, 26, 22); R(g, '#ff40a0', x, 84, 34, 8);
    Y.text(g, 'PUNCH', x + 17, 86, '#ffffff', 1, 'center', null);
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
    const bt = '80S DANCE PARTY', bw = Y.textWidth(bt, 2) + 20, bx = (x0 + x1) / 2 - bw / 2;
    R(g, '#141414', bx - 1, 42, bw + 2, 22); R(g, '#ff40a0', bx, 43, bw, 20);
    Y.text(g, bt, (x0 + x1) / 2, 47, '#ffffff', 2, 'center', null);
    // the stage platform
    R(g, '#2a1a10', x0, 136, x1 - x0, 6); R(g, '#3a2414', x0, 142, x1 - x0, BASE_Y - 142); R(g, '#c8a040', x0, 136, x1 - x0, 1);
    for (let x = x0; x < x1; x += 20) R(g, '#2a1a10', x, 142, 1, BASE_Y - 142);
    // drum kit
    const dx = x0 + (x1 - x0) * 0.5;
    g.fillStyle = '#e8e8f0'; g.beginPath(); g.ellipse(dx, 122, 14, 12, 0, 0, 7); g.fill();
    g.fillStyle = '#ff40a0'; g.beginPath(); g.ellipse(dx, 122, 11, 9, 0, 0, 7); g.fill();
    Y.text(g, 'K', dx, 119, '#ffffff', 1, 'center', null);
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
  function dancePoster(g, x, y, t1, t2, col) { R(g, col, x, y, 26, 34); R(g, '#141414', x + 2, y + 2, 22, 2); Y.text(g, t1, x + 13, y + 8, '#141414', 1, 'center', null); Y.text(g, t2, x + 13, y + 20, '#141414', 1, 'center', null); }

  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(399);
    // ================= exterior: Butler Street
    rowhouse(g, rnd, 0, 110, { color: '#7a3a2a', sign: 'BUTLER ST VINTAGE', signBg: '#2a1a3a', signFg: '#ffb0e0', neon: 'rgba(255,120,220,0.6)', store: '#c89a70', display: SHOW.vintage });
    rowhouse(g, rnd, 110, 90, { color: '#6a3a3a' });
    rowhouse(g, rnd, 200, 110, { color: '#5a3a2e', sign: 'INK & IRON TATTOO', signFg: '#ff4060', neon: 'rgba(255,60,90,0.6)', store: '#3a1a2a', display: SHOW.tattoo });
    rowhouse(g, rnd, 310, 90, { color: '#7a4a3a' });
    rowhouse(g, rnd, 400, 110, { color: '#6a2e26', sign: 'PIZZA BY THE SLICE', signBg: '#e8e0d0', signFg: '#a01818', store: '#e8b070', display: SHOW.pizza });
    // little triangle park with the doughboy
    R(g, '#141a20', 510, 20, 230, BASE_Y - 20);
    windows(g, rnd, 512, 30, 226, 80, 3, 4, 6, 8, LIT, 'rgba(0,0,0,0)', 0.1);
    doughboy(g, 620);
    for (let x = 520; x < 740; x += 6) R(g, '#1a1a1a', x, BASE_Y - 16, 1, 16); R(g, '#1a1a1a', 518, BASE_Y - 16, 224, 1); // iron fence
    belvederes(g, rnd, 740, 220);
    // ================= interior
    const ix = DOOR_X;
    tinCeiling(g, ix, w);
    wall(g, rnd, ix, 2200, '#4a1a1a', '#5a3418');
    wall(g, rnd, 2200, STAGE_X, '#1a2a3a', '#4a2a14');
    wall(g, rnd, STAGE_X, w, '#1a1428', '#2a1a2a');
    // door frame we walk through
    R(g, '#2a1408', ix - 6, 0, 12, BASE_Y); R(g, '#5a3418', ix - 4, 24, 3, BASE_Y - 24);
    // --- main bar
    bar(g, rnd, ix + 60, 2060, neon);
    for (let x = ix + 90; x < 2040; x += 48) stool(g, x);
    neon.push(neonSign(g, ix + 120, 30, 'COLD BEER', '#40e0ff', 'rgba(64,224,255,0.55)'));
    neon.push(neonSign(g, ix + 520, 28, 'PIEROGI NIGHT', '#ffd040', 'rgba(255,208,64,0.55)'));
    neon.push(neonSign(g, ix + 860, 30, 'LIVE MUSIC', '#ff40a0', 'rgba(255,64,160,0.55)'));
    tvSet(g, ix + 330, 28); tvSet(g, ix + 700, 28);
    // pennants & photos
    for (let x = ix + 20; x < 2160; x += 140) { poly(g, '#141414', [x, 28, x + 22, 32, x, 36]); R(g, '#ffb612', x, 31, 14, 1); }
    for (let x = ix + 260; x < 2100; x += 300) { R(g, '#c8a040', x, 82, 16, 12); R(g, '#3a3a4a', x + 2, 84, 12, 8); }
    xmasLights(g, rnd, ix, 2200, 24);
    dartboard(g, 2140, 70);
    // --- game room
    poolTable(g, 2300);
    pinball(g, 2520, 'PIEROGI', '#c02060'); pinball(g, 2580, 'YINZ', '#2060c0');
    arcade(g, 2660);
    jukebox(g, 2760);
    neon.push(neonSign(g, 2860, 36, 'GAME ROOM', '#40ff80', 'rgba(64,255,128,0.55)'));
    dancePoster(g, 2880, 70, '80S', 'NITE', '#ff40a0'); dancePoster(g, 2920, 74, 'LIVE', 'BAND', '#40e0ff'); dancePoster(g, 2960, 68, 'KARA', 'OKE', '#ffe040');
    poolTable(g, 3040);
    xmasLights(g, rnd, 2200, STAGE_X, 24);
    // --- back room: stage + dance floor
    stage(g, rnd, STAGE_X + 60, w - 40);
    neon.push(neonSign(g, STAGE_X + 10, 44, 'DANCE', '#ff40a0', 'rgba(255,64,160,0.6)'));

    // ================= floors
    // exterior sidewalk + street
    R(g, '#6a6a74', 0, BASE_Y, ix, CURB_Y - BASE_Y);
    for (let x = 0; x < ix; x += 28) R(g, '#5a5a64', x, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(g, rnd, 0, ix);
    R(g, '#c8c8d0', 0, BASE_Y, ix, 1);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#26262e'); st.addColorStop(1, '#34343e');
    g.fillStyle = st; g.fillRect(0, CURB_Y, ix, H - CURB_Y);
    R(g, '#9a9aa4', 0, CURB_Y, ix, 2);
    for (let x = 0; x < ix; x += 46) R(g, '#c8c070', x, 232, 22, 2);
    for (let i = 0; i < 900; i++) R(g, rnd() < 0.5 ? '#1e1e26' : '#3c3c46', rnd() * ix, CURB_Y + 4 + rnd() * (H - CURB_Y - 4), 1, 1);
    Y.BGU.streetDetail(g, rnd, 0, ix);
    for (let x = 60; x < 500; x += 220) Y.BGU.lampPost(g, x);
    Y.BGU.hydrant(g, 470);
    // wood plank floor inside
    const wf = g.createLinearGradient(0, BASE_Y, 0, H); wf.addColorStop(0, '#4a2a16'); wf.addColorStop(1, '#6a3e20');
    g.fillStyle = wf; g.fillRect(ix, BASE_Y, STAGE_X - ix, H - BASE_Y);
    for (let y = BASE_Y; y < H; y += 7) {
      R(g, '#3a200e', ix, y, STAGE_X - ix, 1);
      for (let x = ix + ((y * 7) % 60); x < STAGE_X; x += 60 + ((x * 13) % 40)) R(g, '#3a200e', x, y, 1, 7);
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(20,10,5,0.25)'; g.beginPath(); g.ellipse(ix + rnd() * (STAGE_X - ix), BASE_Y + 4 + rnd() * (H - BASE_Y - 6), 2 + rnd() * 6, 1 + rnd() * 1.5, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 500; i++) R(g, '#7a4a28', ix + rnd() * (STAGE_X - ix), BASE_Y + rnd() * (H - BASE_Y), 2, 1);
    // dance floor tiles
    for (let y = BASE_Y, r = 0; y < H; y += 12, r++) for (let x = STAGE_X, k = 0; x < w; x += 20, k++) R(g, (r + k) % 2 ? '#18141e' : '#8a8494', x, y, 20, 12);
    g.globalAlpha = 0.3; R(g, '#000000', STAGE_X, BASE_Y, w - STAGE_X, 8); g.globalAlpha = 1;
    R(g, '#c8a040', STAGE_X, BASE_Y, 2, H - BASE_Y);
    // a soft warm wash so the interior reads as lamplit
    glow(g, ix + 600, 140, 500, 'rgba(255,160,80,0.08)');
    return c;
  }

  // ---------------------------------------------------------------- animation & foreground
  const TV_X = [DOOR_X + 330, DOOR_X + 700];
  function anim(g, cx, t) {
    // the game on the TVs
    for (const tx of TV_X) {
      const sx = tx - cx;
      if (sx < -50 || sx > W) continue;
      R(g, '#2a7a2a', sx, 28, 40, 26);
      for (let k = 0; k < 4; k++) R(g, '#e8e8e8', sx + k * 10 + 4, 28, 1, 26);
      for (let k = 0; k < 6; k++) { const px = sx + 4 + ((t * (0.3 + k * 0.05) + k * 13) % 32); R(g, k < 3 ? '#141414' : '#e8e8e8', px, 34 + k * 3, 2, 3); R(g, '#ffb612', px, 34 + k * 3, 2, 1); }
      g.globalAlpha = 0.12; R(g, '#ffffff', sx, 28 + ((t >> 1) % 26), 40, 1); g.globalAlpha = 1;
    }
    // pinball + arcade + jukebox lights
    const pl = [[2520, '#ffe040'], [2580, '#40e0ff']];
    for (const [x, c] of pl) { const sx = x - cx; if (sx < -40 || sx > W) continue; for (let k = 0; k < 5; k++) if (((t >> 3) + k) % 3 === 0) R(g, c, sx + 2 + k * 5, 117, 3, 3); }
    { const sx = 2660 - cx; if (sx > -40 && sx < W) { R(g, '#000', sx + 4, 96, 26, 22); for (let k = 0; k < 3; k++) R(g, ['#ff40a0', '#40e0ff', '#ffe040'][k], sx + 6 + ((t * (k + 1)) % 20), 100 + k * 6, 3, 3); } }
    { const sx = 2760 - cx; if (sx > -40 && sx < W) { const h = (t * 3) % 360; g.fillStyle = `hsl(${h},90%,60%)`; g.fillRect(sx + 2, 140, 36, 3); g.fillStyle = `hsl(${(h + 120) % 360},90%,60%)`; g.beginPath(); g.arc(sx + 20, 98, 16, Math.PI, 0); g.lineWidth = 2; g.strokeStyle = g.fillStyle; g.stroke(); } }
    // light-up dance floor + roving spotlights + disco ball sparkles
    const x0 = Math.max(STAGE_X, cx), x1 = Math.min(LEN + W, cx + W);
    if (x1 > x0) {
      const cols = ['rgba(255,64,160,0.32)', 'rgba(64,224,255,0.32)', 'rgba(255,224,64,0.32)', 'rgba(128,255,96,0.28)'];
      for (let y = BASE_Y, r = 0; y < H; y += 12, r++) {
        for (let x = STAGE_X + Math.floor((x0 - STAGE_X) / 20) * 20, k = Math.floor((x0 - STAGE_X) / 20); x < x1; x += 20, k++) {
          const v = ((k * 7 + r * 13 + (t >> 4)) % 9);
          if (v < 2) { g.fillStyle = cols[(k + r + (t >> 4)) % 4]; g.fillRect(x - cx, y, 20, 12); }
        }
      }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const sx = STAGE_X + 160 + i * 300 - cx, ang = Math.sin(t * 0.02 + i * 2) * 0.5;
        const ex = sx + Math.sin(ang) * 230, ey = 250;
        const gr = g.createLinearGradient(sx, 40, ex, ey); gr.addColorStop(0, ['rgba(255,80,200,0.3)', 'rgba(80,220,255,0.3)', 'rgba(255,230,120,0.3)'][i]); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(sx - 3, 40); g.lineTo(sx + 3, 40); g.lineTo(ex + 34, ey); g.lineTo(ex - 34, ey); g.closePath(); g.fill();
      }
      g.restore();
    }
  }
  function fore(g, cx, t) {
    // pendant lamps hanging in front of the action (bar + game room)
    for (let x = DOOR_X + 140; x < STAGE_X; x += 220) {
      const sx = Math.round((x - cx) * 1.15 - 30);
      if (sx < -30 || sx > W + 30) continue;
      R(g, '#0a0606', sx, 0, 1, 14);
      poly(g, '#1a3a2a', [sx - 9, 22, sx + 10, 22, sx + 4, 13, sx - 3, 13]);
      R(g, '#fff0c0', sx - 7, 22, 15, 2);
      glow(g, sx, 26, 26, 'rgba(255,220,150,0.35)');
    }
    // disco ball over the dance floor
    const dx = STAGE_X + 520 - cx;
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

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.bar = () => {
    const neon = [];
    const near = buildNear(neon);
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
      near, neon: neon.map((n, i) => Object.assign(n, { seed: i * 37 })),
      pigeons: [{ x: 300, y: 184 }, { x: 312, y: 189 }],
      anim, fore,
    });
  };
})(window.Y);
