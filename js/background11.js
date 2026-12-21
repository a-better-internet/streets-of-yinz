'use strict';
// Stage 11 — Frick Park nature trails at golden hour. From the nature center and the
// stone gatehouse, down the trail into Fern Hollow under the hemlocks, along the creek past
// the WPA stone arch bridge and over the boardwalk, up the stone steps on the far side, out
// into the meadow and the Hermit's camp.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5400;
  const { R, poly, glow, stoneTex, makeGrade, BASE_Y, hillCanvas, hillBase, hillLift, hillBand, stonePlinth, SLOPE_EXT } = Y.BGU;
  // back layers carry a foot of hillside below the frame: in the hollow (camY up to 120) they rise by camY * par / 2 (D41)
  const FOOT = 40;
  const PAR = { far: 0.22, mid: 0.5 };
  const S = { woods: 560, down: 1500, creek: 2120, up: 3260, clearing: 3900, camp: 4560 };
  // foliage palettes: [shadow, mid, lit, sun-catch]
  const OAKP = ['#1e3e18', '#2f5a24', '#4a7e30', '#9ab850'];
  const BEECHP = ['#2a4a1a', '#3e6a26', '#5e9234', '#b8c860'];
  const TULIPP = ['#22441a', '#386a28', '#5a943a', '#a8c858'];
  const SHRUBP = ['#16301a', '#224424', '#33602c', '#5e8a3a'];
  const HAZEP = ['#6a7a48', '#7a8a52', '#94a060', '#c8c880'];
  const FARP = ['#9aa070', '#a6aa78', '#b4b884', '#d4d098'];
  const BOARDWALK = [S.creek + 560, S.creek + 940];

  const foliage = Y.BGU.foliage;

  function buildSky() { // low sun through the canopy
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f6e2a8'); gr.addColorStop(0.45, '#f0d090'); gr.addColorStop(1, '#c8b070');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    glow(g, 380, 96, 150, 'rgba(255,250,220,0.65)');
    g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(380, 96, 9, 0, 7); g.fill();
    return c;
  }
  function buildFar() { // hazy far woods across the hollow, the ridge falling away
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H + FOOT), g = c.getContext('2d'), rnd = Y.rng(1001);
    const hy = (x) => 118 + Math.sin(x * 0.009) * 12 + Math.sin(x * 0.031) * 4;
    for (let x = 0; x < w; x += 5 + rnd() * 9) { const tw = 1 + rnd() * 3; R(g, rnd() < 0.5 ? '#b0a880' : '#bcb48c', x, 16 + rnd() * 30, tw, 170); }
    for (let x = -10; x < w + 10; x += 9) foliage(g, rnd, x + rnd() * 6, 8 + rnd() * 50, 7 + rnd() * 9, FARP);
    g.fillStyle = '#98a06e'; g.beginPath(); g.moveTo(0, H + FOOT); for (let x = 0; x <= w; x += 4) g.lineTo(x, hy(x)); g.lineTo(w, H + FOOT); g.fill();
    for (let x = 0; x < w; x += 6) foliage(g, rnd, x, hy(x) + 2, 4 + rnd() * 5, ['#8a9462', '#949c6a', '#a4aa76', '#c0c08a']);
    // sunlit glades on the far slope
    for (let i = 0; i < w / 160; i++) { const x = rnd() * w; g.fillStyle = 'rgba(255,240,180,0.25)'; g.beginPath(); g.ellipse(x, hy(x) + 14, 30 + rnd() * 30, 6, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(248,232,176,0.38)'; g.fillRect(0, 0, w, H + FOOT);
    return c;
  }
  function buildMid() { // nearer trunks, crowns and the hillside
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H + FOOT), g = c.getContext('2d'), rnd = Y.rng(1011);
    const hy = (x) => 138 + Math.sin(x * 0.008) * 10 + Math.sin(x * 0.027) * 5;
    for (let x = 10; x < w; x += 22 + rnd() * 36) {
      const tw = 3 + rnd() * 6, lean = (rnd() - 0.5) * 8, col = ['#6a6448', '#7a7458', '#8a8670', '#5e5840'][Math.floor(rnd() * 4)];
      poly(g, col, [x + lean, 0, x + lean + tw * 0.7, 0, x + tw, hy(x) + 4, x, hy(x) + 4]);
      R(g, Y.shade(col, 1.2), x + tw - 2, 30, 1, hy(x) - 30);
      if (rnd() < 0.6) { g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + tw / 2, 50 + rnd() * 30); g.quadraticCurveTo(x + tw / 2 + 8, 40, x + tw / 2 + (rnd() < 0.5 ? -1 : 1) * (14 + rnd() * 16), 24 + rnd() * 20); g.stroke(); }
    }
    for (let x = -10; x < w + 10; x += 12) foliage(g, rnd, x + rnd() * 8, rnd() * 46, 9 + rnd() * 12, HAZEP);
    // hillside with its own understory, a stone wall following an old path
    g.fillStyle = '#5c6a3a'; g.beginPath(); g.moveTo(0, H + FOOT); for (let x = 0; x <= w; x += 4) g.lineTo(x, hy(x)); g.lineTo(w, H + FOOT); g.fill();
    for (let x = 0; x < w; x += 7) foliage(g, rnd, x, hy(x) + 1, 4 + rnd() * 6, ['#4a5a30', '#566838', '#6a7c42', '#a0a860']);
    for (let x = 60; x < w; x += 500 + rnd() * 300) { const len = 80 + rnd() * 120; for (let k = 0; k < len; k += 4) { const yy = hy(x + k) + 10; R(g, rnd() < 0.5 ? '#8a8672' : '#7a7664', x + k, yy, 4, 3); R(g, '#5a5648', x + k, yy + 3, 4, 1); } }
    g.fillStyle = 'rgba(240,216,150,0.2)'; g.fillRect(0, 0, w, H + FOOT);
    return c;
  }

  // ---------------------------------------------------------------- near: trees
  const BARK = { oak: '#4a3e30', beech: '#8e8e86', syc: '#b8b4a0', tulip: '#6a5e48', hem: '#4a3a2c' };
  function trunk(g, rnd, x, w, kind) {
    const col = BARK[kind], d = Y.shade(col, 0.72), l = Y.shade(col, 1.22), top = w * 0.66;
    const half = (y) => (top + (w - top) * (y / BASE_Y)) / 2, cxm = x + w / 2;
    poly(g, col, [cxm - top / 2, 0, cxm + top / 2, 0, x + w, BASE_Y + 2, x, BASE_Y + 2]);
    // shadow side (left) and the sun-caught edge (right)
    poly(g, d, [cxm - top / 2, 0, cxm - top / 2 + 3, 0, x + 4, BASE_Y + 2, x, BASE_Y + 2]);
    poly(g, l, [cxm + top / 2 - 2, 0, cxm + top / 2, 0, x + w, BASE_Y + 2, x + w - 3, BASE_Y + 2]);
    // root flare
    g.fillStyle = col;
    g.beginPath(); g.moveTo(x - 12, BASE_Y + 5); g.quadraticCurveTo(x - 1, BASE_Y + 2, x + 2, BASE_Y - 22); g.lineTo(x + w - 2, BASE_Y - 22); g.quadraticCurveTo(x + w + 1, BASE_Y + 2, x + w + 12, BASE_Y + 5); g.closePath(); g.fill();
    R(g, d, x - 10, BASE_Y + 3, 10, 2); R(g, l, x + w, BASE_Y + 3, 9, 1);
    const fiss = (n, len) => { for (let k = 0; k < n; k++) { const y = rnd() * BASE_Y, hw = half(y); R(g, d, cxm - hw + 2 + rnd() * (hw * 2 - 4), y, 1, len()); } };
    if (kind === 'oak') { fiss(w * 4, () => 6 + rnd() * 14); for (let k = 0; k < w; k++) { const y = rnd() * BASE_Y, hw = half(y); R(g, l, cxm - hw + 3 + rnd() * (hw * 2 - 6), y, 1, 3); } }
    if (kind === 'tulip') fiss(w * 3, () => 14 + rnd() * 24);
    if (kind === 'hem') fiss(w * 5, () => 3 + rnd() * 6);
    if (kind === 'syc') for (let k = 0; k < 22; k++) { const y = rnd() * BASE_Y * 0.8, hw = half(y); R(g, rnd() < 0.55 ? '#ece8dc' : '#8a8670', cxm - hw + rnd() * (hw * 2 - 6), y, 3 + rnd() * 6, 3 + rnd() * 6); }
    if (kind === 'beech') {
      for (let k = 0; k < 8; k++) { const y = rnd() * BASE_Y, hw = half(y); R(g, d, cxm - hw + 2 + rnd() * (hw * 2 - 8), y, 5, 1); } // smooth grey with eye-marks
      if (rnd() < 0.35) { const yy = 96 + rnd() * 16, ix = cxm - 5; // a carved heart and initials
        R(g, d, ix, yy, 2, 2); R(g, d, ix + 4, yy, 2, 2); R(g, d, ix, yy + 1, 6, 2); R(g, d, ix + 1, yy + 3, 4, 1); R(g, d, ix + 2, yy + 4, 2, 1);
        R(g, d, ix - 1, yy + 8, 1, 4); R(g, d, ix + 3, yy + 8, 3, 1); R(g, d, ix + 4, yy + 8, 1, 4); }
    }
    // moss on the shady side near the base; ivy on some
    for (let k = 0; k < 30; k++) R(g, rnd() < 0.5 ? '#4a6a28' : '#5e7e30', x + rnd() * w * 0.4, BASE_Y - 30 + rnd() * 30, 2, 2);
    if (rnd() < 0.3) { let ix = cxm; for (let y = BASE_Y; y > 40; y -= 3) { ix += (rnd() - 0.5) * 3; R(g, '#2a4a1a', ix, y, 1, 3); if (rnd() < 0.7) R(g, rnd() < 0.5 ? '#3a6a24' : '#4e8a2e', ix + (rnd() < 0.5 ? -3 : 1), y, 3, 2); } }
    // limbs reaching into the canopy
    g.strokeStyle = col; g.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const y = 22 + rnd() * 36, dir = rnd() < 0.5 ? -1 : 1, ex = cxm + dir * (36 + rnd() * 30);
      g.lineWidth = 3 + rnd() * 3; g.beginPath(); g.moveTo(cxm, y + 22); g.quadraticCurveTo(cxm + dir * 20, y, ex, y - 14); g.stroke();
      g.lineWidth = 1.5; g.beginPath(); g.moveTo(cxm + dir * 22, y + 2); g.lineTo(cxm + dir * 30, y - 16); g.stroke();
    }
    g.lineCap = 'butt';
  }
  function hemlock(g, rnd, x, w) { // dark drooping tiers, the cool heart of the hollow
    trunk(g, rnd, x, w, 'hem');
    const cxm = x + w / 2;
    for (let y = 4, k = 0; y < BASE_Y - 40; y += 9, k++) {
      const span = 14 + y * 0.32 + rnd() * 6;
      for (const dir of [-1, 1]) {
        const ex = cxm + dir * span, ey = y + 8;
        poly(g, '#16301e', [cxm, y, ex, ey + 2, ex - dir * 4, ey + 5, cxm, y + 6]);
        for (let j = 0; j < span; j += 2) { const px = cxm + dir * j, py = y + 1 + (j / span) * 8 + Math.sin(j * 0.4) * 0.5; R(g, j % 4 ? '#24442a' : '#3a6040', px, py, 2, 2); if (rnd() < 0.18) R(g, '#6a8a58', px, py - 1, 1, 1); }
      }
    }
  }
  // on(x, fn): draws fn at the hill height of x, so each crown hangs over its own stretch of hillside
  function canopy(g, rnd, x0, x1, on) {
    const pals = [OAKP, BEECHP, TULIPP];
    for (let x = x0; x < x1; x += 10 + rnd() * 8) {
      const p = pals[Math.floor(((x - x0) / 260) % 3)];
      on(x, () => foliage(g, rnd, x, 4 + rnd() * 30, 12 + rnd() * 16, p));
    }
    for (let x = x0; x < x1; x += 22 + rnd() * 30) on(x, () => foliage(g, rnd, x, 34 + rnd() * 18, 8 + rnd() * 10, pals[Math.floor(rnd() * 3)])); // lower boughs
    // dangling leaf sprays
    for (let x = x0; x < x1; x += 14 + rnd() * 26) on(x, () => { let y = 44 + rnd() * 14; const n = 3 + rnd() * 5; for (let k = 0; k < n; k++) { R(g, k % 2 ? '#3e6a26' : '#5a8e34', x + Math.sin(k) * 1.5, y, 2, 2); y += 2; } });
  }

  // ---------------------------------------------------------------- near: understory
  function fern(g, x, y, s, col) {
    g.strokeStyle = col || '#4a8a2e'; g.lineWidth = 1;
    for (let k = -3; k <= 3; k++) {
      const a = -Math.PI / 2 + k * 0.32, len = s * (1 - Math.abs(k) * 0.1), ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * 0.8;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y - len * 0.7, ex + k * 3, ey + 4); g.stroke();
      for (let j = 2; j < len; j += 2.5) { const t = j / len, px = x + (ex + k * 3 - x) * t, py = y + (ey + 4 - y) * t - Math.sin(t * Math.PI) * len * 0.25; R(g, col || '#4a8a2e', px - 2, py, 4 * (1 - t) + 1, 1); }
    }
  }
  function mayapple(g, x, y) { R(g, '#5a7a2a', x, y - 6, 1, 6); g.fillStyle = '#4a8a2e'; g.beginPath(); g.ellipse(x, y - 7, 5, 2, 0, Math.PI, 0); g.fill(); R(g, '#6aa040', x, y - 9, 3, 1); }
  function jewelweed(g, rnd, x, y) { for (let k = 0; k < 3; k++) { const sx = x + k * 3, h = 10 + rnd() * 8; R(g, '#6a9a3a', sx, y - h, 1, h); R(g, '#4a8a2e', sx - 2, y - h + 2, 5, 2); if (rnd() < 0.7) R(g, '#f08a20', sx + 1, y - h + 5, 2, 2); } }
  function goldenrod(g, rnd, x, y) { const h = 14 + rnd() * 10; R(g, '#5a7a2a', x, y - h, 1, h); for (let k = 0; k < 6; k++) R(g, k % 2 ? '#e8c030' : '#f4d850', x - 3 + k, y - h - 2 + Math.abs(k - 3) * 1.2, 2, 3); R(g, '#4a7a2a', x - 3, y - h * 0.5, 3, 1); }
  function rhodo(g, rnd, x, y, w, bloom) { // rhododendron / laurel thicket
    for (let i = 0; i < w / 10; i++) { const lx = x + 6 + rnd() * (w - 12); foliage(g, rnd, lx, y - 8 - rnd() * 20 * Math.sin(((lx - x) / w) * Math.PI), 8 + rnd() * 6, SHRUBP, 0.7); }
    for (let i = 0; i < w / 3; i++) { const lx = x + rnd() * w, ly = y - 4 - rnd() * 30 * Math.sin(((lx - x) / w) * Math.PI); g.fillStyle = rnd() < 0.5 ? '#1e4a22' : '#2e6a2e'; g.beginPath(); g.ellipse(lx, ly, 4, 1.6, rnd() * 3, 0, 7); g.fill(); }
    if (bloom) for (let i = 0; i < w / 12; i++) { const fx = x + 6 + rnd() * (w - 12), fy = y - 10 - rnd() * 24 * Math.sin(((fx - x) / w) * Math.PI); for (let k = 0; k < 6; k++) R(g, k % 2 ? bloom[0] : bloom[1], fx + Math.cos(k * 1.1) * 2.5, fy + Math.sin(k * 1.1) * 2, 2, 2); }
  }
  function understory(g, rnd, x0, x1, kind, on) { // every shrub, stem and fern stands at the hill height of its own x
    // a continuous band of low shrubs, darker as it sinks to the ground
    for (let x = x0; x < x1; x += 9 + rnd() * 8) on(x, () => foliage(g, rnd, x, BASE_Y - 8 - rnd() * 8, 7 + rnd() * 9, kind === 'meadow' ? ['#3a5424', '#4e6a2c', '#6a8a38', '#b0b450'] : SHRUBP, 0.7));
    // spicebush and sapling stems with sprays of leaves
    for (let x = x0; x < x1; x += 30 + rnd() * 50) on(x, () => {
      const h = 26 + rnd() * 30; R(g, '#4a3e2c', x, BASE_Y - h, 1, h);
      for (let k = 0; k < 5; k++) foliage(g, rnd, x + (rnd() - 0.5) * 14, BASE_Y - h + k * 5, 3 + rnd() * 3, TULIPP);
    });
    for (let x = x0; x < x1; x += 4 + rnd() * 6) on(x, () => { const h = 3 + rnd() * 6; R(g, rnd() < 0.5 ? '#2a4a1e' : '#3a5e26', x, BASE_Y - h, 2, h); });
    const rx = () => x0 + rnd() * (x1 - x0);
    if (kind === 'hollow') { for (let k = 0; k < (x1 - x0) / 18; k++) { const fx = rx(), fs = 10 + rnd() * 12, fc = rnd() < 0.5 ? '#3a7a2a' : '#4e8e34'; on(fx, () => fern(g, fx, BASE_Y + 1, fs, fc)); } for (let k = 0; k < (x1 - x0) / 40; k++) { const mx = rx(); on(mx, () => mayapple(g, mx, BASE_Y)); } }
    if (kind === 'woods') { for (let k = 0; k < (x1 - x0) / 30; k++) { const fx = rx(), fs = 9 + rnd() * 9; on(fx, () => fern(g, fx, BASE_Y + 1, fs)); } for (let k = 0; k < (x1 - x0) / 70; k++) { const jx = rx(); on(jx, () => jewelweed(g, rnd, jx, BASE_Y)); } }
    if (kind === 'meadow') { for (let i = 0; i < (x1 - x0) * 0.8; i++) { const gx = rx(); on(gx, () => R(g, rnd() < 0.3 ? '#c8c060' : rnd() < 0.5 ? '#7a9a3e' : '#5a7a30', gx, BASE_Y - 4 - rnd() * 18, 1, 5 + rnd() * 8)); } for (let k = 0; k < (x1 - x0) / 16; k++) { const gx = rx(); on(gx, () => goldenrod(g, rnd, gx, BASE_Y)); } }
  }
  function boulder(g, rnd, x, y, w, h) {
    g.fillStyle = '#4a463e'; g.beginPath(); g.ellipse(x + w / 2, y, w / 2, h, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#7e786a'; g.beginPath(); g.ellipse(x + w / 2 - 1, y - 1, w / 2 - 3, h - 3, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#a49c88'; g.beginPath(); g.ellipse(x + w * 0.62, y - h * 0.6, w * 0.22, h * 0.3, 0, 0, 7); g.fill();
    for (let i = 0; i < w / 2; i++) R(g, rnd() < 0.5 ? '#9a9484' : '#5e5a4e', x + 3 + rnd() * (w - 6), y - h * 0.8 + rnd() * h * 0.75, 2, 1);
    for (let i = 0; i < w / 2; i++) R(g, rnd() < 0.5 ? '#4a7a2e' : '#6a9a3a', x + w * 0.15 + rnd() * w * 0.45, y - h + 2 + rnd() * 4, 2, 2); // moss cap
    for (let i = 0; i < 3; i++) R(g, '#c8c8a0', x + rnd() * w, y - h * 0.4 + rnd() * h * 0.3, 3, 2); // lichen
  }
  function fallenLog(g, rnd, x, y, len) {
    R(g, '#3a2a1a', x, y - 12, len, 12); R(g, '#5a4028', x, y - 11, len, 4); R(g, '#2a1e12', x, y - 2, len, 2);
    for (let k = 0; k < len; k += 6) R(g, '#3a2a1a', x + k + rnd() * 4, y - 8, 4, 1);
    g.fillStyle = '#c89a60'; g.beginPath(); g.ellipse(x + len, y - 6, 3, 6, 0, 0, 7); g.fill(); R(g, '#9a6a38', x + len - 1, y - 7, 2, 2);
    for (let k = 0; k < 4; k++) { const fx = x + 10 + rnd() * (len - 20); poly(g, '#e8d8b0', [fx, y - 12, fx + 8, y - 12, fx + 6, y - 15, fx + 2, y - 15]); R(g, '#b89a68', fx + 1, y - 12, 6, 1); }
    for (let k = 0; k < len * 0.6; k++) R(g, rnd() < 0.5 ? '#4a7a2e' : '#6a9a3a', x + 2 + rnd() * len * 0.6, y - 13 + rnd() * 3, 2, 2);
  }
  function blaze(g, x, y, col) { R(g, '#1a1a1a', x - 1, y - 1, 6, 10); R(g, col, x, y, 4, 8); }
  function trailSign(g, x, y, lines, face, w) { // routed wooden sign on a post
    w = w || 44; const px = x + (w >> 1) - 2;
    R(g, '#4a3420', px, y, 4, BASE_Y - y + 4); R(g, '#6a4a2a', px + 2, y, 1, BASE_Y - y);
    R(g, '#3a2414', x - 1, y - 1, w + 2, 8 + lines.length * 11); R(g, '#8a6038', x, y, w, 6 + lines.length * 11); R(g, '#a07040', x, y, w, 1);
    lines.forEach((t, i) => Y.signText(g, t, x, y + 2 + i * 11, w, 11, { face: face || 'serif', col: '#f0e0b0', lower: true, max: 9 }));
  }
  // WPA steps climbing the hillside behind. gy(x) is the ground's drop at x relative to the bottom step (0 when
  // flat); each step stands on its own ground, `rise` px above the one before, and the bank follows the ground
  function stoneSteps(g, rnd, x, y, n, dx, gy, rise) {
    gy = gy || (() => 0); rise = rise || 8;
    const dir = Math.sign(dx), x1 = x + (n - 1) * dx + (dir > 0 ? 26 : 0), xs = dir > 0 ? x - 30 : x + 56, top = y - (n - 1) * rise;
    const off = (k) => gy(x + k * dx + 13), sy = (k) => y - k * rise + off(k), xe = x1 + dir * 110;
    // the bank they're cut into: earth, roots and ferns, the slope continuing beyond the top step
    const pts = [xs, y + 10 + gy(xs)];
    for (let k = 0; k < n; k++) pts.push(x + k * dx + (dir > 0 ? 0 : 26), sy(k) - 2);
    pts.push(x1 + dir * 4, sy(n - 1) - 2, x1 + dir * 70, sy(n - 1) + 4);
    for (let xx = xe; dir > 0 ? xx > xs : xx < xs; xx -= dir * 8) pts.push(xx, y + 10 + gy(xx));
    poly(g, '#3e3222', pts);
    for (let k = 0; k < n * 14; k++) { const f = rnd(), px = xs + (x1 + dir * 90 - xs) * f, py = y + 6 - (y - top) * Math.min(1, f * 1.3) + rnd() * 30 + gy(px); if (py < y + 8 + gy(px)) R(g, ['#4a3a24', '#2e4a1e', '#3a5a26', '#6a4a2a'][Math.floor(rnd() * 4)], px, py, 2, 2); }
    for (let k = 0; k < n; k++) foliage(g, rnd, x + k * dx + dir * (34 + rnd() * 20), sy(k) + 4, 6 + rnd() * 5, SHRUBP, 0.7);
    for (let k = n - 1; k >= 0; k--) {
      const sx = x + k * dx, yy = sy(k);
      R(g, '#3e3a30', sx, yy, 26, rise + 1); // riser in shadow
      stoneTex(g, rnd, sx, yy + 1, 26, 7, '#7a7462'); if (rise > 8) { R(g, '#5e584a', sx, yy + 8, 26, rise - 8); R(g, '#4a463c', sx + 11, yy + 8, 1, rise - 8); } // a taller riser on the hill keeps the seeded texture
      R(g, '#a49c86', sx, yy - 1, 26, 3); R(g, '#c0b8a0', sx + 2, yy - 1, 20, 1); // worn tread
      if (k % 3 === 1) fern(g, sx + (dir > 0 ? -2 : 28), yy + 8, 9, '#3a7a2a');
    }
    // dry-laid cheek walls
    for (let k = 0; k <= n; k += 2) { const sx = x + k * dx + (dx > 0 ? -6 : 26); stoneTex(g, rnd, sx, y - k * rise + gy(x + k * dx + 13) - 8, 7, 18, '#6e6858'); }
    // an iron pipe handrail on posts, following the flight
    g.strokeStyle = '#2a2a26'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 24, sy(0) - 18); for (let k = 1; k < n; k++) g.lineTo(x + k * dx + 24, sy(k) - 18); g.stroke();
    for (let k = 0; k < n; k += 3) R(g, '#2a2a26', x + k * dx + 23, sy(k) - 18, 1, 18);
  }
  function stoneWall(g, rnd, x, y, w, h) { stoneTex(g, rnd, x, y, w, h, '#7a7464'); R(g, '#5a5648', x, y - 3, w, 4); R(g, '#9a927e', x, y - 3, w, 1); for (let i = 0; i < w / 6; i++) R(g, rnd() < 0.5 ? '#4a7a2e' : '#5e8e34', x + rnd() * w, y - 3 + rnd() * h * 0.6, 3, 2); }
  function bench(g, x) { R(g, '#5a3a20', x, BASE_Y - 14, 40, 3); R(g, '#7a5430', x, BASE_Y - 14, 40, 1); R(g, '#5a3a20', x, BASE_Y - 24, 40, 3); R(g, '#7a5430', x, BASE_Y - 24, 40, 1); R(g, '#2a2a2a', x + 4, BASE_Y - 12, 3, 12); R(g, '#2a2a2a', x + 33, BASE_Y - 12, 3, 12); R(g, '#2a2a2a', x + 4, BASE_Y - 24, 2, 10); R(g, '#2a2a2a', x + 34, BASE_Y - 24, 2, 10); R(g, '#c8a040', x + 16, BASE_Y - 23, 8, 2); }
  function railFence(g, x0, x1, y) { // split-rail along the meadow
    for (let x = x0; x < x1; x += 48) {
      R(g, '#5a4630', x, y - 22, 4, 24); R(g, '#7a6040', x + 3, y - 22, 1, 24);
      for (const ry of [y - 18, y - 9]) { poly(g, '#6a5034', [x + 3, ry, x + 49, ry + 2, x + 49, ry + 5, x + 3, ry + 3]); R(g, '#8a6c48', x + 4, ry, 44, 1); }
    }
  }
  function birdBox(g, x) { R(g, '#4a3a2a', x + 4, BASE_Y - 46, 2, 46); R(g, '#8a6a44', x, BASE_Y - 58, 10, 12); poly(g, '#5a4632', [x - 2, BASE_Y - 58, x + 12, BASE_Y - 58, x + 5, BASE_Y - 63]); R(g, '#1a1410', x + 4, BASE_Y - 54, 2, 2); }
  function dogStation(g, x) { R(g, '#2a3a2a', x + 4, BASE_Y - 40, 2, 40); R(g, '#2a6a3a', x, BASE_Y - 46, 12, 14); R(g, '#1e4a2a', x - 4, BASE_Y - 56, 20, 10); R(g, '#2a6a3a', x - 3, BASE_Y - 55, 18, 8); Y.signText(g, 'BAGS', x - 4, BASE_Y - 56, 20, 10, { face: 'small', col: '#e8f0e0' }); R(g, '#1a2a1a', x + 2, BASE_Y - 37, 8, 3); R(g, '#3a3a3a', x - 2, BASE_Y - 16, 16, 16); R(g, '#4a4a4a', x - 2, BASE_Y - 16, 16, 2); }

  function natureCenter(g, rnd, x) { // timber-and-glass nature center with a planted roof
    R(g, '#6a4a2a', x, 82, 250, BASE_Y - 82); for (let k = 0; k < 250; k += 6) { R(g, '#5a3c20', x + k, 82, 2, BASE_Y - 82); R(g, '#7a5832', x + k + 2, 82, 1, BASE_Y - 82); }
    poly(g, '#3a3a34', [x - 14, 84, x + 264, 70, x + 264, 76, x - 14, 90]);
    for (let i = 0; i < 160; i++) R(g, OAKP[1 + Math.floor(rnd() * 3)], x - 10 + rnd() * 270, 66 + rnd() * 12 - (rnd() * 4), 3, 3); // green roof
    for (let k = 0; k < 5; k++) {
      R(g, '#2a2a28', x + 14 + k * 46, 100, 40, 54);
      const gl = g.createLinearGradient(0, 100, 0, 154); gl.addColorStop(0, '#f8e8b0'); gl.addColorStop(0.6, '#c8d0b0'); gl.addColorStop(1, '#7a9a80'); g.fillStyle = gl; g.fillRect(x + 16 + k * 46, 102, 36, 50);
      R(g, '#2a2a28', x + 33 + k * 46, 102, 2, 50); poly(g, 'rgba(255,255,240,0.3)', [x + 18 + k * 46, 102, x + 24 + k * 46, 102, x + 18 + k * 46, 116]);
      foliage(g, rnd, x + 30 + k * 46, 140, 6, ['#5a7a5a', '#6a8a64', '#7a9a70', '#a0b890']); // the woods reflected
    }
    R(g, '#e8dcc0', x + 70, 160, 110, 10); R(g, '#c8bca0', x + 70, 168, 110, 2);
    R(g, '#2a3a1e', x + 40, 86, 170, 12); Y.signText(g, 'Frick Environmental Center', x + 40, 86, 170, 12, { face: 'sans', col: '#f0e8c8', lower: true, max: 9 });
    // rain garden and a bike rack out front
    for (let k = 0; k < 8; k++) foliage(g, rnd, x + 8 + k * 7, BASE_Y - 4, 5, ['#3a5a26', '#4a6e2c', '#6a9038', '#c8b050']);
    for (let k = 0; k < 4; k++) { g.strokeStyle = '#4a4a4a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 196 + k * 10, BASE_Y, 5, Math.PI, 0); g.stroke(); }
    // trail kiosk with the map
    const kx = x + 290; R(g, '#5a3a20', kx, 112, 4, BASE_Y - 112); R(g, '#5a3a20', kx + 50, 112, 4, BASE_Y - 112); poly(g, '#3a2a1a', [kx - 6, 112, kx + 60, 112, kx + 27, 98]); R(g, '#5a4030', kx - 6, 111, 66, 2);
    R(g, '#e8dcb8', kx + 4, 116, 46, 32); g.strokeStyle = '#3a7a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(kx + 8, 140); g.bezierCurveTo(kx + 20, 120, kx + 30, 146, kx + 46, 122); g.stroke();
    g.strokeStyle = '#2a6ac0'; g.beginPath(); g.moveTo(kx + 6, 128); g.bezierCurveTo(kx + 18, 134, kx + 30, 126, kx + 48, 136); g.stroke(); R(g, '#c02020', kx + 22, 130, 3, 3);
    Y.signText(g, 'TRAIL MAP', kx + 4, 116, 46, 7, { face: 'small', col: '#3a2a1a' });
    R(g, '#c8b890', kx + 8, 150, 10, 12); R(g, '#d8c8a0', kx + 36, 150, 10, 12); // flyers
    // stone gatehouse pillars at the trailhead, with iron lanterns
    for (const gx of [x + 380, x + 470]) {
      stoneTex(g, rnd, gx, 96, 22, BASE_Y - 96, '#8a8270'); R(g, '#6a6454', gx - 3, 92, 28, 6); poly(g, '#6a6454', [gx - 3, 92, gx + 25, 92, gx + 11, 82]); R(g, '#a49c86', gx - 3, 92, 28, 1);
      R(g, '#2a2a26', gx + 8, 74, 6, 8); R(g, '#f0d890', gx + 9, 76, 4, 4); R(g, '#2a2a26', gx + 7, 72, 8, 2);
      for (let k = 0; k < 20; k++) R(g, rnd() < 0.5 ? '#3a6a24' : '#4e8a2e', gx + rnd() * 6, 110 + rnd() * 60, 2, 2);
    }
    R(g, '#3a2a1a', x + 402, 104, 68, 14); R(g, '#5a4028', x + 402, 104, 68, 1); Y.signText(g, 'FRICK PARK', x + 402, 104, 68, 14, { face: 'serif', col: '#f0e0b0' });
  }
  // Fern Hollow creek running along behind the trail
  function creek(g, rnd, x0, x1) {
    const top = BASE_Y - 34, bot = BASE_Y - 4;
    // far bank: dark loam with exposed roots
    R(g, '#3a2e1e', x0, top - 6, x1 - x0, 8);
    g.strokeStyle = '#2a2014'; g.lineWidth = 1; for (let x = x0; x < x1; x += 18 + rnd() * 20) { g.beginPath(); g.moveTo(x, top - 6); g.quadraticCurveTo(x + 4, top - 1, x + 10, top + 1); g.stroke(); }
    const wg = g.createLinearGradient(0, top, 0, bot); wg.addColorStop(0, '#9ab4a0'); wg.addColorStop(0.35, '#6a8e7c'); wg.addColorStop(1, '#2e4a3e');
    g.fillStyle = wg; g.fillRect(x0, top, x1 - x0, bot - top);
    // reflections of the trunks and the canopy
    for (let x = x0; x < x1; x += 30 + rnd() * 40) R(g, 'rgba(40,50,30,0.35)', x, top + 2, 4 + rnd() * 8, bot - top - 4);
    for (let x = x0; x < x1; x += 40) { g.fillStyle = 'rgba(200,220,140,0.18)'; g.beginPath(); g.ellipse(x + rnd() * 20, top + 4, 16, 2, 0, 0, 7); g.fill(); }
    // a stone ledge the water spills over
    const lx = x0 + 120; R(g, '#5e5a4e', lx, top + 8, 6, bot - top - 8); for (let y = top + 8; y < bot; y += 2) R(g, rnd() < 0.5 ? '#f0f4ec' : '#c8dcd0', lx + 6, y, 3 + rnd() * 3, 1);
    // rocks with riffles
    for (let i = 0; i < (x1 - x0) / 26; i++) { const rx = x0 + rnd() * (x1 - x0), ry = top + 10 + rnd() * (bot - top - 10), rw = 8 + rnd() * 14; boulder(g, rnd, rx, ry, rw, 3 + rnd() * 5); R(g, 'rgba(255,255,250,0.7)', rx - 3, ry - 1, 3, 1); R(g, 'rgba(255,255,250,0.5)', rx + rw, ry, 4, 1); }
    for (let i = 0; i < (x1 - x0) / 5; i++) R(g, 'rgba(255,240,200,0.35)', x0 + rnd() * (x1 - x0), top + 2 + rnd() * (bot - top - 4), 3 + rnd() * 7, 1);
    // near bank: mud, skunk cabbage, sedge
    R(g, '#4a3a24', x0, bot, x1 - x0, 6); R(g, '#5e4a2e', x0, bot, x1 - x0, 1);
    for (let x = x0; x < x1; x += 3) { if (rnd() < 0.6) R(g, rnd() < 0.5 ? '#4a6a2a' : '#6a8a3a', x, bot - 4 - rnd() * 6, 1, 6 + rnd() * 4); }
    for (let k = 0; k < (x1 - x0) / 50; k++) { const sx = x0 + rnd() * (x1 - x0); g.fillStyle = '#3a7a2e'; g.beginPath(); g.ellipse(sx, bot - 2, 6, 3, -0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(sx + 5, bot - 3, 5, 3, 0.3, 0, 7); g.fill(); R(g, '#5a9a3a', sx - 3, bot - 4, 6, 1); }
  }
  function archBridge(g, rnd, x, w) { // the WPA stone arch carrying a cross-trail over the creek
    const deck = 104, base = BASE_Y - 4, cxm = x + w / 2, ar = w * 0.34, ah = 46;
    stoneTex(g, rnd, x, deck, w, base - deck, '#8a8270');
    // the arch opening: deep shade with the water glinting through
    g.save(); g.beginPath(); g.moveTo(cxm - ar, base); g.lineTo(cxm - ar, base - ah * 0.4); g.ellipse(cxm, base - ah * 0.4, ar, ah * 0.6, 0, Math.PI, 0); g.lineTo(cxm + ar, base); g.closePath(); g.clip();
    const sh = g.createLinearGradient(0, base - ah, 0, base); sh.addColorStop(0, '#141810'); sh.addColorStop(1, '#2a3a30'); g.fillStyle = sh; g.fillRect(cxm - ar, base - ah, ar * 2, ah);
    for (let k = 0; k < 14; k++) R(g, 'rgba(200,230,200,0.4)', cxm - ar + rnd() * ar * 2, base - 8 + rnd() * 6, 4, 1);
    g.restore();
    // voussoirs round the arch
    for (let a = Math.PI; a <= Math.PI * 2 + 0.01; a += Math.PI / 11) {
      const px = cxm + Math.cos(a) * (ar + 3), py = base - ah * 0.4 + Math.sin(a) * (ah * 0.6 + 3);
      g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2); R(g, '#6e6858', -3, -4, 6, 8); R(g, '#a49c86', -3, -4, 6, 1); g.restore();
    }
    // parapet and coping, ivy spilling over
    R(g, '#6e6858', x - 4, deck - 12, w + 8, 12); stoneTex(g, rnd, x - 4, deck - 12, w + 8, 10, '#8a8270'); R(g, '#a8a08a', x - 6, deck - 14, w + 12, 3); R(g, '#5a5648', x - 6, deck - 11, w + 12, 1);
    for (let k = 0; k < w * 0.8; k++) { const ix = x + rnd() * w; R(g, rnd() < 0.5 ? '#2e5a22' : '#4a7e30', ix, deck - 10 + rnd() * (rnd() < 0.7 ? 14 : 40), 2, 2); }
    R(g, '#5a5648', x - 6, deck - 2, 4, base - deck + 2); R(g, '#5a5648', x + w + 2, deck - 2, 4, base - deck + 2);
    R(g, '#2a1e12', cxm - 33, deck + 3, 66, 12); R(g, '#3a2a1a', cxm - 32, deck + 4, 64, 10); Y.signText(g, 'W.P.A. 1936', cxm - 32, deck + 4, 64, 10, { face: 'serif', col: '#e8dcb0' });
    // a hiker and her dog crossing up top
    R(g, '#2a3a5a', cxm + 30, deck - 30, 6, 10); R(g, '#c88a60', cxm + 31, deck - 36, 4, 5); R(g, '#7a2a2a', cxm + 29, deck - 28, 3, 6); R(g, '#3a3a3a', cxm + 30, deck - 20, 2, 8); R(g, '#3a3a3a', cxm + 34, deck - 20, 2, 8);
    R(g, '#c89a50', cxm + 40, deck - 22, 9, 4); R(g, '#c89a50', cxm + 47, deck - 25, 3, 4); R(g, '#c89a50', cxm + 40, deck - 18, 1, 4); R(g, '#c89a50', cxm + 47, deck - 18, 1, 4);
  }
  function camp(g, rnd, x) { // the Hermit's camp: lean-to, tarp, fire ring, wind chimes, a sign
    poly(g, '#3a2a1a', [x, BASE_Y, x + 60, 92, x + 66, 96, x + 12, BASE_Y]);
    for (let k = 0; k < 14; k++) { g.strokeStyle = k % 2 ? '#5a4028' : '#4a3420'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 14 + k * 9, BASE_Y); g.lineTo(x + 60 + k * 4, 96 + k * 1.5); g.stroke(); }
    poly(g, '#3a6a8a', [x + 70, 100, x + 160, 112, x + 150, 150, x + 80, 136]); R(g, '#2a5a7a', x + 80, 120, 60, 2); poly(g, '#4a7a9a', [x + 70, 100, x + 160, 112, x + 158, 116, x + 72, 104]);
    for (let i = 0; i < 10; i++) foliage(g, rnd, x + 20 + rnd() * 110, 94 + rnd() * 20, 5, SHRUBP);
    // chimes made of spoons hanging from the lean-to
    for (let k = 0; k < 5; k++) { R(g, '#5a5a5a', x + 70 + k * 6, 96, 1, 10 + k % 2 * 4); R(g, '#c8ccd2', x + 69 + k * 6, 106 + k % 2 * 4, 3, 5); }
    // a clothesline of flannel shirts
    g.strokeStyle = '#8a8a80'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 300, 104); g.quadraticCurveTo(x + 340, 112, x + 380, 102); g.stroke();
    for (const [dx, col] of [[310, '#a02a2a'], [330, '#2a4a8a'], [352, '#5a7a3a']]) { R(g, col, x + dx, 106 + (dx - 300) * 0.12, 12, 14); R(g, Y.shade(col, 0.7), x + dx, 106 + (dx - 300) * 0.12, 12, 1); for (let k = 0; k < 12; k += 4) R(g, Y.shade(col, 0.75), x + dx + k, 108 + (dx - 300) * 0.12, 1, 12); }
    R(g, '#4a3a2a', x + 378, 100, 3, BASE_Y - 100);
    // pots, a stump table, a chair from Construction Junction
    R(g, '#3a2a1a', x + 170, BASE_Y - 14, 22, 14); R(g, '#c89a60', x + 170, BASE_Y - 16, 22, 3); for (let r = 2; r < 10; r += 3) { g.strokeStyle = '#a07a48'; g.beginPath(); g.ellipse(x + 181, BASE_Y - 15, r, 1, 0, 0, 7); g.stroke(); } R(g, '#2a2a2a', x + 176, BASE_Y - 22, 10, 6);
    R(g, '#c8c4bc', x + 200, BASE_Y - 26, 18, 3); R(g, '#c8c4bc', x + 214, BASE_Y - 42, 3, 42); R(g, '#c8c4bc', x + 200, BASE_Y - 26, 3, 26);
    R(g, '#c8a868', x + 230, 110, 70, 26); R(g, '#a88848', x + 230, 134, 70, 2); R(g, '#5a3a20', x + 263, 136, 4, BASE_Y - 136);
    Y.signText(g, 'NO TRESPASSING THIS MEANS YINZ', x + 230, 110, 70, 26, { face: 'tall', col: '#8a1a1a' });
  }

  // ---------------------------------------------------------------- the trail itself
  const teY = (x) => 186 + Math.sin(x * 0.013) * 3 + Math.sin(x * 0.041) * 2;
  const beY = (x) => 246 + Math.sin(x * 0.011 + 1) * 4 + Math.sin(x * 0.037) * 2;
  function trail(g, rnd, w) {
    const meadow = (x) => x > S.clearing - 40;
    const fl = g.createLinearGradient(0, BASE_Y, 0, H); fl.addColorStop(0, '#4e3e26'); fl.addColorStop(1, '#3a2c1a');
    g.fillStyle = fl; g.fillRect(0, BASE_Y, w, H - BASE_Y);
    // verges: leaf litter in the woods, grass in the meadow
    for (let i = 0; i < w * 1.6; i++) {
      const x = rnd() * w, y = BASE_Y + rnd() * (H - BASE_Y);
      if (meadow(x)) R(g, ['#4a6a2a', '#5a7a32', '#3a5a22', '#6a8a3a'][Math.floor(rnd() * 4)], x, y, 1, 3);
      else R(g, ['#8a5a28', '#a8743a', '#6a4a24', '#c88a40', '#5a4a2a', '#7a3a1a'][Math.floor(rnd() * 6)], x, y, 2, 1);
    }
    // the tread: packed tan gravel with soft, wandering edges
    g.fillStyle = '#9a7c52'; g.beginPath(); g.moveTo(0, teY(0)); for (let x = 0; x <= w; x += 4) g.lineTo(x, teY(x)); for (let x = w; x >= 0; x -= 4) g.lineTo(x, beY(x)); g.closePath(); g.fill();
    const tg = g.createLinearGradient(0, 186, 0, 250); tg.addColorStop(0, 'rgba(255,230,170,0.16)'); tg.addColorStop(1, 'rgba(40,20,0,0.14)'); g.fillStyle = tg; g.fill();
    for (let i = 0; i < w * 3; i++) { const x = rnd() * w, t = teY(x), b = beY(x), y = t + rnd() * (b - t); R(g, ['#b89a6a', '#7a6040', '#c8b088', '#8a7050', '#a08a6a'][Math.floor(rnd() * 5)], x, y, 1, 1); }
    // bike tread lines and footprints
    for (const off of [22, 38]) { g.strokeStyle = 'rgba(70,50,28,0.35)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, teY(x) + off + Math.sin(x * 0.02 + off) * 3); g.stroke(); }
    // edges: shadow under the upper verge, spilled leaves and moss along both
    for (let x = 0; x < w; x += 2) {
      const t = teY(x), b = beY(x);
      R(g, 'rgba(40,24,10,0.35)', x, t, 2, 2);
      if (rnd() < 0.5) R(g, meadow(x) ? '#5a7a32' : ['#a8743a', '#6a4a24', '#c88a40'][Math.floor(rnd() * 3)], x, t - 2 + rnd() * 5, 2, 1);
      if (rnd() < 0.5) R(g, meadow(x) ? '#4a6a2a' : ['#a8743a', '#8a5a28'][Math.floor(rnd() * 2)], x, b - 3 + rnd() * 5, 2, 1);
    }
    // roots snaking across, embedded rocks
    for (let i = 0; i < w / 70; i++) {
      const rx = rnd() * w; if (meadow(rx)) continue;
      const ry = teY(rx) - 3, len = 14 + rnd() * 26, dir = rnd() < 0.5 ? -1 : 1, ex = rx + dir * len, ey = ry + 6 + rnd() * 16;
      g.strokeStyle = '#4a3220'; g.lineWidth = 2; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo(rx + dir * len * 0.3, ry + (ey - ry) * 0.9, ex, ey); g.stroke();
      g.strokeStyle = '#8a6a44'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(rx + 0.5, ry - 0.5); g.quadraticCurveTo(rx + dir * len * 0.3, ry + (ey - ry) * 0.9 - 1, ex, ey - 1); g.stroke();
      if (rnd() < 0.6) { g.strokeStyle = '#4a3220'; g.lineWidth = 1; g.beginPath(); g.moveTo(rx + dir * len * 0.5, ry + (ey - ry) * 0.6); g.lineTo(rx + dir * len * 0.8, ry + (ey - ry) * 0.6 + 6); g.stroke(); }
    }
    for (let i = 0; i < w / 40; i++) { const x = rnd() * w, y = teY(x) + 6 + rnd() * 50, rw = 4 + rnd() * 6; g.fillStyle = '#6a6458'; g.beginPath(); g.ellipse(x, y, rw, rw * 0.45, 0, 0, 7); g.fill(); g.fillStyle = '#a49c8a'; g.beginPath(); g.ellipse(x + 1, y - 1, rw * 0.6, rw * 0.25, 0, 0, 7); g.fill(); }
    // water bars: logs set at a slant across the tread to shed the rain
    for (let x = S.woods + 200; x < w - 100; x += 430 + rnd() * 160) {
      if (x > BOARDWALK[0] - 60 && x < BOARDWALK[1] + 60) continue;
      const t = teY(x), b = beY(x + 26);
      g.strokeStyle = '#3a2814'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, t - 2); g.lineTo(x + 26, b + 2); g.stroke();
      g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 2, t - 3); g.lineTo(x + 28, b + 1); g.stroke();
      R(g, '#c89a60', x - 3, t - 5, 5, 5); R(g, '#9a6a38', x - 2, t - 4, 2, 2);
      R(g, 'rgba(40,24,10,0.3)', x + 4, t + 2, 4, b - t);
    }
    // puddles down in the hollow, reflecting the sky
    for (const px of [S.down + 360, S.down + 520, S.creek + 130, S.up + 120]) { const y = teY(px) + 26; g.fillStyle = '#4a3820'; g.beginPath(); g.ellipse(px, y, 22, 6, 0, 0, 7); g.fill(); g.fillStyle = '#c8c090'; g.beginPath(); g.ellipse(px, y, 19, 4.5, 0, 0, 7); g.fill(); R(g, '#e8e0b0', px - 10, y - 2, 12, 1); R(g, '#5a6a3a', px + 4, y - 1, 8, 2); }
    // the boardwalk over the wet stretch by the creek
    const [b0, b1] = BOARDWALK;
    g.fillStyle = '#2e3a2a'; g.fillRect(b0 + 6, 180, b1 - b0 - 12, 74); // standing water and muck under it
    for (let i = 0; i < (b1 - b0) / 4; i++) R(g, 'rgba(200,210,160,0.35)', b0 + 6 + rnd() * (b1 - b0 - 12), 182 + rnd() * 70, 4, 1);
    for (let y = 186, row = 0; y < 246; y += 5, row++) { // deck boards running with the trail, joints staggered
      for (let x = b0 + (row % 3) * -22; x < b1; x += 66) {
        const xa = Math.max(b0, x), xb = Math.min(b1, x + 66), col = ['#a8865a', '#b89466', '#9c7c52', '#ae8c5e'][Math.floor(rnd() * 4)];
        R(g, col, xa, y, xb - xa, 4); R(g, Y.shade(col, 1.12), xa, y, xb - xa, 1); R(g, '#3a2a18', xa, y + 4, xb - xa, 1); R(g, '#3a2a18', xb - 1, y, 1, 4);
        R(g, '#5a5048', xa + 2, y + 2, 1, 1); R(g, '#5a5048', xb - 4, y + 2, 1, 1);
        if (rnd() < 0.5) R(g, Y.shade(col, 0.88), xa + 6 + rnd() * 40, y + 2, 10 + rnd() * 10, 1);
      }
    }
    const wv = g.createLinearGradient(0, 186, 0, 246); wv.addColorStop(0, 'rgba(255,240,200,0)'); wv.addColorStop(0.5, 'rgba(255,240,200,0.16)'); wv.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = wv; g.fillRect(b0, 196, b1 - b0, 40); // worn pale down the middle
    R(g, '#5a4028', b0 - 2, 183, b1 - b0 + 4, 4); R(g, '#8a6a44', b0 - 2, 183, b1 - b0 + 4, 1); // edge boards
    R(g, '#4a3420', b0 - 2, 245, b1 - b0 + 4, 4); R(g, '#7a5a3a', b0 - 2, 245, b1 - b0 + 4, 1);
    for (let x = b0; x <= b1; x += 48) { R(g, '#3a2a18', x - 1, 176, 4, 10); R(g, '#6a4a2a', x - 1, 176, 4, 1); R(g, '#2a2014', x - 1, 249, 4, 7); }
    for (let x = b0 - 8; x < b1 + 8; x += 3) { if (rnd() < 0.5) R(g, rnd() < 0.5 ? '#4a6a2a' : '#6a8a3a', x, 250 + rnd() * 2, 1, 7); if (rnd() < 0.3) R(g, '#5a7a32', x, 178 + rnd() * 3, 1, 5); }
    // mown edge and wildflowers in the meadow
    for (let i = 0; i < 140; i++) { const x = S.clearing + rnd() * (w - S.clearing); R(g, ['#f0f0f0', '#e8d040', '#a070c0', '#f0a0c0'][i % 4], x, BASE_Y + 2 + rnd() * 8, 2, 2); }
    // near verge: tufts, small ferns, the odd stone
    for (let x = 0; x < w; x += 3) R(g, meadow(x) ? (rnd() < 0.5 ? '#5a7a32' : '#4a6a2a') : (rnd() < 0.5 ? '#3a5a22' : '#4a6a2a'), x, H - 6 - rnd() * 6, 2, 12);
    for (let k = 0; k < w / 60; k++) { const x = rnd() * w; if (x < BOARDWALK[0] || x > BOARDWALK[1]) fern(g, x, H + 2, 8 + rnd() * 6, '#3a6a28'); }
    for (let x = 0; x < w; x += 3) if (rnd() < 0.5) R(g, meadow(x) ? '#6a8a3a' : '#4a6a2a', x, BASE_Y + rnd() * 6, 1, 3 + rnd() * 3);
  }

  // the near layer (D40). On the hill every tree, shrub, sign, boulder and step stands upright at the ground height
  // of its own x; the trail itself is painted flat on `gb` and laid along the hill column by column at the end.
  // Frick's hill treatment (SL10): the old stone walls step down the grade in courses, and the WPA stairs climb an
  // earth bank that deepens as the trail drops away beneath it
  const WALLP = stonePlinth('#7a7464');
  const EARTH = (g, x, y, w, h) => { // a cut bank of loam: pebbles, root threads and a mossy lip, all hashed from world x/y
    R(g, '#3a2e1e', x, y, w, h);
    for (let xx = x; xx < x + w; xx++) {
      if (xx % 29 === 3 || xx % 41 === 7) R(g, '#2a2014', xx, y + ((xx * 7) % 9), 1, Math.max(0, h - ((xx * 7) % 9) - 2));
      for (let yy = y + ((xx * 5) % 7); yy < y + h; yy += 7) { const k = (xx * 73 + yy * 151) % 19; if (k === 0) R(g, '#6a6252', xx, yy, 2, 1); else if (k < 3) R(g, '#4a3a24', xx, yy, 1, 1); }
      if ((xx * 13) % 5 < 2) R(g, '#3a5a26', xx, y, 1, 2);
    }
  };
  let CREEK_D = 0;
  function buildNear(hill) {
    const w = LEN + W, c = hillCanvas(w, hill), g = c.getContext('2d'), rnd = Y.rng(1099);
    const bc = Y.mkCanvas(w, H + (hill ? SLOPE_EXT : 0)), gb = bc.getContext('2d');
    const hy = (x) => (hill ? hill.y(Math.round(x)) : 0);
    const on = (x, fn) => { const d = hy(x); g.save(); g.translate(0, d); fn(d); g.restore(); };
    const lift = (x0, x1, fn, plinth) => hillLift(g, hill, x0, x1, fn, BASE_Y, plinth || null);
    const fill = (x0, x1, d, y, plinth) => { // fill from y (flat) down to the ground wherever it falls below d
      if (!hill) return;
      for (let x = Math.floor(x0); x < Math.ceil(x1);) { const gy = hill.y(x); let x2 = x + 1; while (x2 < Math.ceil(x1) && hill.y(x2) === gy) x2++; if (gy > d) plinth(g, x, y + d, x2 - x, gy - d); x = x2; }
    };
    // a tree is rooted at the path height under its trunk; the root flare's downhill side gets a little earth mound
    const tree = (x, tw, fn) => { const d = hy(x + tw / 2); on(x + tw / 2, fn); fill(x - 12, x + tw + 12, d, BASE_Y + 3, EARTH); };
    understory(g, rnd, 0, S.down, 'woods', on);
    understory(g, rnd, S.down, S.creek, 'hollow', on);
    understory(g, rnd, S.up, S.clearing, 'hollow', on);
    understory(g, rnd, S.clearing, w, 'meadow', on);
    // the creek is level water at the floor of the hollow
    CREEK_D = hy((S.creek + S.up) / 2);
    on((S.creek + S.up) / 2, () => creek(g, rnd, S.creek - 80, S.up + 60));
    lift(S.creek + 334, S.creek + 516, () => archBridge(g, rnd, S.creek + 340, 170), WALLP);
    // trees: species change as the trail drops into the hollow and climbs out again
    const kindAt = (x, i) => x < S.down ? ['oak', 'beech', 'tulip', 'oak', 'beech'][i % 5] : x < S.creek ? ['hem', 'beech', 'hem', 'oak'][i % 4] : x < S.up ? ['syc', 'tulip', 'hem', 'syc'][i % 4] : ['oak', 'hem', 'beech', 'tulip'][i % 4];
    for (let x = S.woods - 40, i = 0; x < S.clearing - 40; i++) {
      const kind = kindAt(x, i), tw = kind === 'tulip' ? 14 + rnd() * 6 : kind === 'hem' ? 12 + rnd() * 6 : 16 + rnd() * 14;
      const nearBridge = x > S.creek + 320 && x < S.creek + 530;
      if (!nearBridge) { const tx = x; tree(tx, tw, () => { if (kind === 'hem') hemlock(g, rnd, tx, tw); else trunk(g, rnd, tx, tw, kind); }); }
      x += 80 + rnd() * 100;
    }
    canopy(g, rnd, S.woods - 200, S.clearing + 120, on);
    // the meadow edge: a few big trees, open sky between
    for (const [x, tw] of [[S.clearing + 330, 40], [S.camp + 560, 30], [S.camp + 760, 24]]) tree(x, tw, () => { trunk(g, rnd, x, tw, 'oak'); for (let k = 0; k < 9; k++) foliage(g, rnd, x + tw / 2 + (rnd() - 0.5) * 130, 6 + rnd() * 46, 16 + rnd() * 12, OAKP); });
    lift(-10, 520, () => natureCenter(g, rnd, 0), WALLP);
    const sign = (x, y, lines, face, sw) => { const px = x + ((sw || 44) >> 1); on(px, () => trailSign(g, x, y, lines, face, sw)); };
    const blz = (x, y, col) => on(x, () => blaze(g, x, y, col));
    const rock = (x, y, bw, bh) => on(x + bw / 2, () => boulder(g, rnd, x, y, bw, bh));
    // the WPA stairs climb a bank off the trail, every step standing on the ground beneath it
    const stairs = (x, n, dx) => { // each step on its own ground, rising a little steeper than flat so the flight still climbs on screen
      const d = hy(x + 13);
      on(x + 13, () => stoneSteps(g, rnd, x, BASE_Y - 4, n, dx, (xx) => hy(xx) - d, hill ? 12 : 8));
    };
    // the old dry-laid walls step down the grade, one course at a time, each length level with a coping (SL10)
    const steppedWall = (x, y, ww, h, step) => {
      const oc = Y.mkCanvas(ww + 8, h + 8), o = oc.getContext('2d'); o.translate(4 - x, 4 - y);
      stoneWall(o, rnd, x, y, ww, h); // drawn once, so the seeded layout is the flat one
      for (let sx = x; sx < x + ww; sx += step) {
        const sw = Math.min(step, x + ww - sx), nx = sx + sw;
        const lower = hill && nx < x + ww && hillBase(hill, nx, Math.min(nx + step, x + ww)) > hillBase(hill, sx, nx); // the next length steps down
        lift(sx, nx, () => {
          g.drawImage(oc, sx - x + 4, 0, sw, h + 8, sx, y - 4, sw, h + 8);
          if (lower) { R(g, '#5a5648', nx - 1, y - 3, 1, h + 3); R(g, '#a8a08a', nx - 3, y - 4, 3, 1); } // the end of a course, its coping lit
        }, WALLP);
      }
    };
    // the trail into the woods
    sign(S.woods + 26, 118, ['Fern Hollow', 'Trail'], 'serif', 74);
    blz(S.woods + 186, 110, '#e0c020'); blz(S.woods + 520, 104, '#e0c020'); blz(S.woods + 860, 112, '#2a6ac0');
    on(S.woods + 280, () => rhodo(g, rnd, S.woods + 220, BASE_Y, 120, ['#f0c8d8', '#e8a0c0'])); on(S.woods + 645, () => rhodo(g, rnd, S.woods + 600, BASE_Y, 90, ['#f8f0f0', '#e8c8d8']));
    rock(S.woods + 380, BASE_Y + 2, 40, 18); on(S.woods + 745, () => fallenLog(g, rnd, S.woods + 700, BASE_Y, 90));
    on(S.woods + 320, () => bench(g, S.woods + 300)); on(S.woods + 476, () => dogStation(g, S.woods + 470));
    // down into the hollow: stone steps on the hillside, retaining walls, boulders
    sign(S.down - 60, 110, ['Steep', 'Grade'], 'black');
    stairs(S.down + 80, 11, 24);
    steppedWall(S.down + 380, BASE_Y - 30, 150, 30, 30);
    rock(S.down + 560, BASE_Y + 2, 56, 26); rock(S.down + 600, BASE_Y + 2, 30, 14);
    on(S.creek - 5, () => rhodo(g, rnd, S.creek - 60, BASE_Y, 110, null));
    sign(S.creek + 200, 112, ['Creek', 'Crossing'], 'serif');
    blz(S.creek + 40, 108, '#2a6ac0');
    // the far side: WPA steps going up, laurel, a big glacial boulder
    stairs(S.up + 380, 12, -24);
    on(S.up + 95, () => rhodo(g, rnd, S.up + 30, BASE_Y, 130, ['#f8f0f8', '#f0c8e0'])); rock(S.up + 200, BASE_Y + 2, 50, 22);
    steppedWall(S.up + 440, BASE_Y - 22, 120, 22, 30);
    // the clearing: split-rail fence, bird boxes, a huge old oak, the Hermit's camp
    sign(S.clearing + 20, 112, ['Meadow', '0.3 mi'], 'italic');
    lift(S.clearing + 70, S.camp - 30, () => railFence(g, S.clearing + 70, S.camp - 30, BASE_Y - 2));
    on(S.clearing + 235, () => birdBox(g, S.clearing + 230)); on(S.clearing + 525, () => birdBox(g, S.clearing + 520));
    on(S.clearing + 180, () => fallenLog(g, rnd, S.clearing + 120, BASE_Y + 2, 120));
    lift(S.camp, S.camp + 380, () => camp(g, rnd, S.camp));
    trail(gb, rnd, w);
    Y.BGU.baseShadow(gb, 0, w, BASE_Y, 0.25);
    if (hill) trailBelow(gb, w);
    hillBand(c, bc, hill); // the ground goes in behind everything standing on it
    return c;
  }
  // under the trail (only seen where the trail climbs high on screen): the hillside dropping toward you
  function trailBelow(g, w) {
    const rnd = Y.rng(1131), y0 = H, y1 = H + SLOPE_EXT;
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#3a2c1a'); gr.addColorStop(1, '#2a2012');
    g.fillStyle = gr; g.fillRect(0, y0, w, y1 - y0);
    for (let i = 0; i < w * 2; i++) R(g, ['#8a5a28', '#6a4a24', '#4a3a24', '#5a4a2a', '#7a3a1a'][Math.floor(rnd() * 5)], rnd() * w, y0 + rnd() * (y1 - y0), 2, 1); // leaf litter
    for (let i = 0; i < w / 30; i++) { const x = rnd() * w, y = y0 + 10 + rnd() * (y1 - y0 - 20); boulder(g, rnd, x, y, 10 + rnd() * 22, 4 + rnd() * 8); }
    for (let i = 0; i < w / 50; i++) { const x = rnd() * w, y = y0 + rnd() * (y1 - y0), len = 20 + rnd() * 40; g.strokeStyle = '#4a3220'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len * 0.4, y + 10, x + len, y + 4 + rnd() * 10); g.stroke(); }
    for (let i = 0; i < w / 24; i++) fern(g, rnd() * w, y0 + 14 + rnd() * (y1 - y0 - 14), 8 + rnd() * 8, rnd() < 0.5 ? '#2e5a22' : '#3a6a28');
    for (let i = 0; i < w / 14; i++) foliage(g, rnd, rnd() * w, y0 + rnd() * (y1 - y0), 4 + rnd() * 5, SHRUBP, 0.7);
  }

  // ---------------------------------------------------------------- animation
  const DEER = { x: S.creek + 220, run: 0, t0: null };
  // world-space pieces sit at their ground height on the hill, less the camera's (D41); sky things stay put
  let HILL = null;
  const camY = (G) => (HILL && G ? Math.round(G.camY || 0) : 0);
  const gyAt = (x, G) => (HILL ? HILL.y(Math.round(x)) - camY(G) : 0);
  function anim(g, cx, t, G) {
    const px = G && G.player ? G.player.x : -9999;
    // the run is timed off game time t (fixed 60 Hz), not per draw; a fresh pass (restart, continue) far back resets it
    if (DEER.t0 != null && (px < DEER.x - 600 || t < DEER.t0)) DEER.t0 = null;
    if (DEER.t0 == null && Math.abs(px - DEER.x) < 220) DEER.t0 = t;
    DEER.run = DEER.t0 == null ? 0 : t - DEER.t0 + 1;
    const dx = DEER.x + (DEER.run ? DEER.run * 4 : 0), sx = Math.round(dx - cx), sy = BASE_Y - 26 + gyAt(dx + 9, G) - (DEER.run ? Math.round(Math.abs(Math.sin(DEER.run * 0.25)) * 8) : 0);
    if (sx > -30 && sx < W + 30 && DEER.run < 200) {
      R(g, '#8a5a30', sx, sy, 18, 8); R(g, '#a8703a', sx + 1, sy, 16, 2); R(g, '#f0e8d8', sx - 2, sy + 1, 3, 3); R(g, '#e8dcc8', sx + 3, sy + 6, 12, 2);
      R(g, '#8a5a30', sx + 15, sy - 8, 4, 10); R(g, '#8a5a30', sx + 17, sy - 10, 7, 4); R(g, '#1a1a1a', sx + 23, sy - 9, 1, 1); R(g, '#7a4a28', sx + 16, sy - 13, 2, 3);
      const ph = DEER.run ? Math.sin(DEER.run * 0.5) * 3 : 0;
      for (const lx of [1, 4, 13, 16]) R(g, '#6a4020', sx + lx + (lx < 8 ? ph : -ph), sy + 8, 1, 10);
    }
    for (let i = 0; i < 16; i++) { // fireflies
      const fx = ((i * 211 + t * 0.3) % (W + 40)) - 20, fy = 110 + ((i * 53) % 60) + Math.sin(t * 0.03 + i) * 10;
      if (((t >> 3) + i * 5) % 7 < 3) { R(g, '#fff890', Math.round(fx), Math.round(fy), 1, 1); glow(g, fx, fy, 4, 'rgba(255,250,140,0.5)'); }
    }
  }
  function creekShimmer(g, cx, t, G) {
    const x0 = S.creek - 80 - cx, x1 = S.up + 60 - cx, top = BASE_Y - 34 + (HILL ? CREEK_D - camY(G) : 0); // level, like the water
    if (x1 < 0 || x0 > W) return;
    for (let k = 0; k < 30; k++) { const x = x0 + ((k * 97 + t * 0.8) % (x1 - x0)); if (x < 0 || x > W) continue; R(g, 'rgba(255,250,220,0.6)', Math.round(x), top + 4 + (k * 7) % 24, 3 + (k % 3) * 2, 1); }
    const lx = S.creek + 40 - cx; // the little falls
    if (lx > -20 && lx < W + 20) for (let k = 0; k < 6; k++) R(g, 'rgba(255,255,255,0.8)', Math.round(lx + 6 + (k % 3)), top + 8 + ((t * 0.9 + k * 5) % 22), 2, 2);
  }

  // foreground: a near trunk draped in ivy, and fern clumps at the very bottom (sprites, built once)
  let FT = null, FF = null; const FT_UP = 20;
  function foreSprites() {
    const rnd = Y.rng(1077);
    // the trunk sprite runs FT_UP rows above the screen top and ends in a root flare at row H + FT_UP (its ground)
    FT = Y.mkCanvas(90, H + FT_UP + 6); let g = FT.getContext('2d'); g.translate(0, FT_UP);
    poly(g, '#1a140e', [34, -FT_UP, 58, -FT_UP, 62, H, 30, H]); poly(g, '#2a2016', [52, -FT_UP, 58, -FT_UP, 62, H, 56, H]);
    g.fillStyle = '#1a140e'; g.beginPath(); g.moveTo(14, H + 4); g.quadraticCurveTo(29, H, 32, H - 18); g.lineTo(60, H - 18); g.quadraticCurveTo(63, H, 80, H + 4); g.lineTo(80, H + 6); g.lineTo(14, H + 6); g.fill();
    R(g, '#2a2016', 62, H - 2, 14, 2);
    for (let k = 0; k < 80; k++) R(g, '#120e0a', 34 + rnd() * 24, rnd() * H, 1, 8 + rnd() * 14);
    let ix = 40; for (let y = H; y > 0; y -= 3) { ix += (rnd() - 0.5) * 3; ix = Math.max(32, Math.min(58, ix)); R(g, '#0e1a0c', ix, y, 1, 3); if (rnd() < 0.8) R(g, rnd() < 0.5 ? '#16281a' : '#1e3418', ix + (rnd() < 0.5 ? -4 : 1), y, 4, 3); }
    for (let k = 0; k < 6; k++) foliage(g, rnd, 20 + rnd() * 50, 4 + rnd() * 26, 12 + rnd() * 6, ['#0e1a0a', '#142410', '#1c3014', '#3a5020']);
    FF = Y.mkCanvas(80, 40); g = FF.getContext('2d');
    for (let k = 0; k < 6; k++) fern(g, 10 + k * 12 + rnd() * 6, 44, 18 + rnd() * 10, k % 2 ? '#1a3014' : '#24401a');
  }
  function fore(g, cx, t, G) {
    if (!FT) foreSprites();
    const gy = (sx) => gyAt(cx + sx, G); // the near verge's height on screen at screen x
    // god rays from the low sun
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const bx = ((k * 260 - cx * 0.3) % 1040 + 1040) % 1040 - 200;
      const a = 0.08 + 0.03 * Math.sin(t * 0.01 + k);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(255,230,160,${a})`); gr.addColorStop(1, 'rgba(255,230,160,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx + 40, 0); g.lineTo(bx + 160, H); g.lineTo(bx + 90, H); g.fill();
    }
    g.restore();
    for (let x = 700; x < LEN + W; x += 900) { const sx = Math.round((x - cx) * 1.35 - 120); if (sx > -90 && sx < W + 10) g.drawImage(FT, sx, gy(sx + 46) - FT_UP); }
    for (let x = 300; x < LEN + W; x += 420) { const sx = Math.round((x - cx) * 1.3 - 80); if (sx > -80 && sx < W) g.drawImage(FF, sx, H - 34 + gy(sx + 40)); }
    // falling leaves
    for (let i = 0; i < 8; i++) {
      const lx = ((i * 137 - t * 0.4 + i * i * 13) % (W + 40) + W + 40) % (W + 40) - 20, ly = ((t * 0.5 + i * 71) % (H + 20)) - 10;
      R(g, ['#d8a040', '#c8702a', '#e8c060'][i % 3], Math.round(lx + Math.sin(t * 0.05 + i) * 6), Math.round(ly), 2, 1);
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.frick = (o) => {
    DEER.run = 0; DEER.t0 = null;
    const hill = (o && o.hill) || null; HILL = hill;
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
      near: buildNear(hill), hill,
      anim: (g, cx, t, G) => { creekShimmer(g, cx, t, G); anim(g, cx, t, G); },
      fore,
      grade: makeGrade({ top: 'rgba(255,200,100,0.12)', bottom: 'rgba(60,40,20,0.15)', vig: 'rgba(30,20,0,0.35)' }),
    });
  };
  Y.FRICK_GEO = { S, LEN };
})(window.Y);
