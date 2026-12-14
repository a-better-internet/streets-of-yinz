'use strict';
// Stage 10 — Frick Park nature trails at golden hour. From the nature center and the
// stone gatehouse, down the trail into Fern Hollow, along the creek and the footbridge,
// up the WPA stone steps on the far side, to the Hermit's camp in the clearing.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5400;
  const { R, poly, glow, stoneTex, makeGrade, BASE_Y } = Y.BGU;
  const PAR = { far: 0.22, mid: 0.5 };
  const S = { woods: 560, down: 1500, creek: 2120, up: 3260, clearing: 3900, camp: 4560 };
  const LEAF = ['#2e5a22', '#3a6a2a', '#4a7a2e', '#5a8a34', '#6a9a3a'];
  const GOLD = ['#e8d070', '#f0c860', '#d8e080'];

  function buildSky() { // low sun through the canopy
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f8e8b0'); gr.addColorStop(0.45, '#f0d090'); gr.addColorStop(1, '#c8b070');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    glow(g, 380, 90, 140, 'rgba(255,250,220,0.6)');
    return c;
  }
  function canopyBand(g, rnd, w, y0, y1, cols, n) { // clumps of leaves across the top
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = y0 + rnd() * (y1 - y0), r = 8 + rnd() * 18;
      g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }
  function buildFar() { // hazy far woods across the hollow
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1001);
    const hy = (x) => 120 + Math.sin(x * 0.01) * 10 + Math.sin(x * 0.033) * 4;
    for (let x = 0; x < w; x += 6 + rnd() * 10) R(g, '#b8b088', x, 20 + rnd() * 30, 2 + rnd() * 3, 160);
    canopyBand(g, rnd, w, 10, 70, ['#a8b078', '#b8b880', '#98a870'], w / 6);
    g.fillStyle = '#9aa070'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 6) g.lineTo(x, hy(x)); g.lineTo(w, H); g.fill();
    g.fillStyle = 'rgba(248,232,176,0.35)'; g.fillRect(0, 0, w, H);
    return c;
  }
  function buildMid() { // nearer trunks and the hillside
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1011);
    const hy = (x) => 136 + Math.sin(x * 0.008) * 12 + Math.sin(x * 0.027) * 5;
    for (let x = 10; x < w; x += 26 + rnd() * 40) {
      const tw = 4 + rnd() * 5; R(g, '#6a6448', x, 0, tw, 180); R(g, '#7a7454', x, 0, 1, 180);
      if (rnd() < 0.5) { g.strokeStyle = '#6a6448'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + tw / 2, 40 + rnd() * 30); g.lineTo(x + tw / 2 + (rnd() < 0.5 ? -1 : 1) * (14 + rnd() * 16), 20 + rnd() * 20); g.stroke(); }
    }
    canopyBand(g, rnd, w, 0, 56, ['#5a7a3a', '#6a8a42', '#7a9a48', '#8aa850'], w / 4);
    g.fillStyle = '#5a6a38'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 4) g.lineTo(x, hy(x)); g.lineTo(w, H); g.fill();
    for (let i = 0; i < w / 3; i++) { const x = rnd() * w; R(g, rnd() < 0.5 ? '#6a7a40' : '#4a5a30', x, hy(x) - 2 + rnd() * 6, 2, 3); }
    g.fillStyle = 'rgba(240,216,150,0.18)'; g.fillRect(0, 0, w, H);
    return c;
  }

  // ---------------------------------------------------------------- near: trees & the forest floor
  function trunk(g, rnd, x, w, kind) {
    const col = { oak: '#4a3e30', beech: '#8a8a84', syc: '#b8b4a0', tulip: '#6a5e48' }[kind];
    const d = Y.shade(col, 0.75), l = Y.shade(col, 1.18);
    R(g, col, x, 0, w, BASE_Y + 2);
    poly(g, col, [x - 8, BASE_Y + 4, x, BASE_Y - 16, x, BASE_Y + 4]); poly(g, col, [x + w + 8, BASE_Y + 4, x + w, BASE_Y - 16, x + w, BASE_Y + 4]); // root flare
    R(g, l, x + 2, 0, 2, BASE_Y); R(g, d, x + w - 3, 0, 3, BASE_Y + 2);
    if (kind === 'oak') for (let k = 0; k < w * 3; k++) R(g, d, x + 1 + rnd() * (w - 2), rnd() * BASE_Y, 1, 6 + rnd() * 14);
    if (kind === 'tulip') for (let k = 0; k < w * 2; k++) R(g, d, x + 1 + rnd() * (w - 2), rnd() * BASE_Y, 1, 10 + rnd() * 20);
    if (kind === 'syc') for (let k = 0; k < 14; k++) { R(g, rnd() < 0.5 ? '#e8e4d8' : '#8a8670', x + rnd() * (w - 6), rnd() * BASE_Y * 0.7, 4 + rnd() * 6, 3 + rnd() * 6); }
    if (kind === 'beech') { // smooth bark, someone's initials carved in it
      R(g, d, x + w * 0.3, 104, 1, 8); R(g, d, x + w * 0.3, 108, 4, 1); R(g, d, x + w * 0.3 + 4, 104, 1, 8);
      R(g, d, x + w * 0.3 + 8, 104, 3, 1); R(g, d, x + w * 0.3 + 9, 104, 1, 8); R(g, d, x + w * 0.3 + 2, 114, 6, 1);
    }
    // a limb or two reaching into the canopy
    g.strokeStyle = col; g.lineCap = 'round';
    for (let k = 0; k < 2; k++) { const y = 20 + rnd() * 40, dir = rnd() < 0.5 ? -1 : 1; g.lineWidth = 3 + rnd() * 3; g.beginPath(); g.moveTo(x + w / 2, y + 20); g.quadraticCurveTo(x + w / 2 + dir * 20, y, x + w / 2 + dir * (36 + rnd() * 30), y - 14); g.stroke(); }
    g.lineCap = 'butt';
  }
  function canopy(g, rnd, x0, x1) {
    for (let i = 0; i < (x1 - x0) / 3; i++) {
      const x = x0 + rnd() * (x1 - x0), y = rnd() * 48, r = 6 + rnd() * 16;
      g.fillStyle = LEAF[Math.floor(rnd() * LEAF.length)]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      if (rnd() < 0.35) { g.fillStyle = GOLD[Math.floor(rnd() * 3)]; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill(); }
    }
  }
  function fern(g, x, y, s, col) {
    g.strokeStyle = col || '#4a8a2e'; g.lineWidth = 1;
    for (let k = -3; k <= 3; k++) {
      const a = -Math.PI / 2 + k * 0.32, len = s * (1 - Math.abs(k) * 0.1), ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * 0.8;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y - len * 0.7, ex + k * 3, ey + 4); g.stroke();
      for (let j = 2; j < len; j += 2.5) { const t = j / len, px = x + (ex + k * 3 - x) * t, py = y + (ey + 4 - y) * t - Math.sin(t * Math.PI) * len * 0.25; R(g, col || '#4a8a2e', px - 2, py, 4 * (1 - t) + 1, 1); }
    }
  }
  function rhodo(g, rnd, x, y, w) { // rhododendron thicket in bloom
    for (let i = 0; i < w / 2; i++) { const lx = x + rnd() * w, ly = y - rnd() * 34 * Math.sin(((lx - x) / w) * Math.PI); g.fillStyle = rnd() < 0.5 ? '#1e4a22' : '#2a5a2a'; g.beginPath(); g.ellipse(lx, ly, 4, 1.8, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < w / 14; i++) { const fx = x + 6 + rnd() * (w - 12), fy = y - 8 - rnd() * 22 * Math.sin(((fx - x) / w) * Math.PI); for (let k = 0; k < 5; k++) R(g, k % 2 ? '#f0c8d8' : '#e8a0c0', fx + Math.cos(k * 1.3) * 2, fy + Math.sin(k * 1.3) * 2, 2, 2); }
  }
  function boulder(g, rnd, x, y, w, h) {
    g.fillStyle = '#5a564c'; g.beginPath(); g.ellipse(x + w / 2, y, w / 2, h, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#8a8474'; g.beginPath(); g.ellipse(x + w / 2 - 2, y - 2, w / 2 - 3, h - 3, 0, Math.PI, 0); g.fill();
    for (let i = 0; i < w / 3; i++) R(g, rnd() < 0.5 ? '#9a9484' : '#6a6658', x + 3 + rnd() * (w - 6), y - h * 0.7 + rnd() * h * 0.6, 2, 1);
    g.fillStyle = '#4a7a2e'; g.beginPath(); g.ellipse(x + w / 2, y - h + 3, w * 0.35, 3, 0, 0, 7); g.fill(); R(g, '#6a9a3a', x + w * 0.3, y - h + 1, w * 0.3, 1);
  }
  function fallenLog(g, rnd, x, y, len) {
    R(g, '#3a2a1a', x, y - 12, len, 12); R(g, '#5a4028', x, y - 11, len, 4); R(g, '#2a1e12', x, y - 2, len, 2);
    for (let k = 0; k < len; k += 6) R(g, '#3a2a1a', x + k + rnd() * 4, y - 8, 4, 1);
    g.fillStyle = '#c89a60'; g.beginPath(); g.ellipse(x + len, y - 6, 3, 6, 0, 0, 7); g.fill(); R(g, '#9a6a38', x + len - 1, y - 7, 2, 2);
    for (let k = 0; k < 4; k++) { const fx = x + 10 + rnd() * (len - 20); poly(g, '#e8d8b0', [fx, y - 12, fx + 8, y - 12, fx + 6, y - 15, fx + 2, y - 15]); } // shelf fungus
    R(g, '#4a7a2e', x + 4, y - 13, len * 0.4, 2);
  }
  function blaze(g, x, y, col) { R(g, '#1a1a1a', x - 1, y - 1, 6, 10); R(g, col, x, y, 4, 8); }
  function trailSign(g, x, y, lines, face) { // routed wooden sign on a post
    R(g, '#4a3420', x + 20, y, 4, BASE_Y - y + 4);
    R(g, '#3a2414', x - 1, y - 1, 46, 8 + lines.length * 11); R(g, '#8a6038', x, y, 44, 6 + lines.length * 11);
    lines.forEach((t, i) => Y.signText(g, t, x, y + 2 + i * 11, 44, 11, { face: face || 'serif', col: '#f0e0b0', lower: true, max: 9 }));
  }
  function stoneSteps(g, rnd, x, y, n, dx) { // WPA steps climbing the hillside behind
    for (let k = 0; k < n; k++) {
      const sx = x + k * dx, sy = y - k * 7;
      R(g, '#4a4638', sx, sy, 22, 7); R(g, '#8a8270', sx, sy, 22, 3); R(g, '#6a6454', sx, sy + 3, 22, 1);
      if (k % 3 === 0) fern(g, sx - 4, sy + 7, 10, '#3a7a2a');
    }
    for (let k = 0; k <= n; k += 1) { const sx = x + k * dx + (dx > 0 ? -4 : 24), sy = y - k * 7; stoneTex(g, rnd, sx, sy - 6, 6, 14, '#7a7464'); }
  }
  function stoneWall(g, rnd, x, y, w, h) { stoneTex(g, rnd, x, y, w, h, '#7a7464'); R(g, '#5a5648', x, y - 3, w, 4); for (let i = 0; i < w / 8; i++) R(g, '#4a7a2e', x + rnd() * w, y - 3 + rnd() * h, 3, 2); }
  function bench(g, x) { R(g, '#5a3a20', x, BASE_Y - 14, 40, 3); R(g, '#5a3a20', x, BASE_Y - 24, 40, 3); R(g, '#2a2a2a', x + 4, BASE_Y - 12, 3, 12); R(g, '#2a2a2a', x + 33, BASE_Y - 12, 3, 12); R(g, '#c8a040', x + 16, BASE_Y - 23, 8, 2); }

  function natureCenter(g, rnd, x) { // timber-and-glass nature center with a planted roof
    R(g, '#6a4a2a', x, 82, 250, BASE_Y - 82); for (let k = 0; k < 250; k += 6) R(g, '#5a3c20', x + k, 82, 2, BASE_Y - 82);
    poly(g, '#3a3a34', [x - 14, 84, x + 264, 70, x + 264, 76, x - 14, 90]);
    for (let i = 0; i < 60; i++) R(g, LEAF[Math.floor(rnd() * 5)], x - 10 + rnd() * 270, 66 + rnd() * 10 + (rnd() * 4), 3, 3); // green roof
    for (let k = 0; k < 5; k++) { R(g, '#2a2a28', x + 14 + k * 46, 100, 40, 54); const gl = g.createLinearGradient(0, 100, 0, 154); gl.addColorStop(0, '#f8e8b0'); gl.addColorStop(1, '#a8c0b0'); g.fillStyle = gl; g.fillRect(x + 16 + k * 46, 102, 36, 50); R(g, '#2a2a28', x + 33 + k * 46, 102, 2, 50); }
    R(g, '#e8dcc0', x + 70, 160, 110, 10);
    R(g, '#2a3a1e', x + 40, 86, 170, 12); Y.signText(g, 'Frick Environmental Center', x + 40, 86, 170, 12, { face: 'sans', col: '#f0e8c8', lower: true, max: 9 });
    // trail kiosk with the map
    const kx = x + 290; R(g, '#5a3a20', kx, 112, 4, BASE_Y - 112); R(g, '#5a3a20', kx + 50, 112, 4, BASE_Y - 112); poly(g, '#3a2a1a', [kx - 6, 112, kx + 60, 112, kx + 27, 98]);
    R(g, '#e8dcb8', kx + 4, 116, 46, 32); g.strokeStyle = '#3a7a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(kx + 8, 140); g.bezierCurveTo(kx + 20, 120, kx + 30, 146, kx + 46, 122); g.stroke();
    g.strokeStyle = '#2a6ac0'; g.beginPath(); g.moveTo(kx + 6, 128); g.bezierCurveTo(kx + 18, 134, kx + 30, 126, kx + 48, 136); g.stroke(); R(g, '#c02020', kx + 22, 130, 3, 3);
    Y.signText(g, 'TRAIL MAP', kx + 4, 116, 46, 7, { face: 'small', col: '#3a2a1a' });
    // stone gatehouse pillars at the trailhead
    for (const gx of [x + 380, x + 470]) { stoneTex(g, rnd, gx, 96, 22, BASE_Y - 96, '#8a8270'); R(g, '#6a6454', gx - 3, 92, 28, 6); poly(g, '#6a6454', [gx - 3, 92, gx + 25, 92, gx + 11, 82]); }
    R(g, '#3a2a1a', x + 402, 104, 68, 14); Y.signText(g, 'FRICK PARK', x + 402, 104, 68, 14, { face: 'serif', col: '#f0e0b0' });
  }
  function creek(g, rnd, x0, x1) { // Fern Hollow creek running along behind the trail
    const y = BASE_Y - 22;
    R(g, '#3a3020', x0, y - 4, x1 - x0, 26);
    const wg = g.createLinearGradient(0, y, 0, y + 18); wg.addColorStop(0, '#6a8a7a'); wg.addColorStop(1, '#3a5a4a');
    g.fillStyle = wg; g.fillRect(x0, y, x1 - x0, 18);
    for (let i = 0; i < (x1 - x0) / 20; i++) { const rx = x0 + rnd() * (x1 - x0); boulder(g, rnd, rx, y + 10 + rnd() * 8, 10 + rnd() * 14, 4 + rnd() * 5); }
    for (let i = 0; i < (x1 - x0) / 6; i++) R(g, 'rgba(255,240,200,0.35)', x0 + rnd() * (x1 - x0), y + 2 + rnd() * 14, 3 + rnd() * 6, 1);
    R(g, '#4a3a24', x0, y + 18, x1 - x0, 4);
    // the wooden footbridge across it
    const bx = x0 + 300;
    R(g, '#4a3420', bx, y - 6, 140, 5); R(g, '#6a4a2a', bx, y - 6, 140, 2);
    for (let k = 0; k <= 140; k += 20) R(g, '#4a3420', bx + k, y - 22, 3, 18);
    R(g, '#6a4a2a', bx, y - 22, 140, 3); R(g, '#6a4a2a', bx, y - 14, 140, 2);
    stoneWall(g, rnd, bx - 18, y - 10, 20, 28); stoneWall(g, rnd, bx + 138, y - 10, 20, 28);
  }
  function camp(g, rnd, x) { // the Hermit's camp: lean-to, tarp, fire ring, wind chimes, a sign
    poly(g, '#3a2a1a', [x, BASE_Y, x + 60, 92, x + 66, 96, x + 12, BASE_Y]);
    for (let k = 0; k < 14; k++) { g.strokeStyle = k % 2 ? '#5a4028' : '#4a3420'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 14 + k * 9, BASE_Y); g.lineTo(x + 60 + k * 4, 96 + k * 1.5); g.stroke(); }
    poly(g, '#3a6a8a', [x + 70, 100, x + 160, 112, x + 150, 150, x + 80, 136]); R(g, '#2a5a7a', x + 80, 120, 60, 2);
    for (let i = 0; i < 30; i++) R(g, LEAF[Math.floor(rnd() * 5)], x + 20 + rnd() * 110, 94 + rnd() * 30, 3, 3);
    // chimes made of spoons hanging from the lean-to
    for (let k = 0; k < 5; k++) { R(g, '#5a5a5a', x + 70 + k * 6, 96, 1, 10 + k % 2 * 4); R(g, '#c8ccd2', x + 69 + k * 6, 106 + k % 2 * 4, 3, 5); }
    // pots, a stump table, a chair from Construction Junction
    R(g, '#3a2a1a', x + 170, BASE_Y - 14, 22, 14); R(g, '#c89a60', x + 170, BASE_Y - 16, 22, 3); R(g, '#2a2a2a', x + 176, BASE_Y - 22, 10, 6);
    R(g, '#c8c4bc', x + 200, BASE_Y - 26, 18, 3); R(g, '#c8c4bc', x + 214, BASE_Y - 42, 3, 42); R(g, '#c8c4bc', x + 200, BASE_Y - 26, 3, 26);
    R(g, '#c8a868', x + 230, 110, 70, 26); R(g, '#5a3a20', x + 263, 136, 4, BASE_Y - 136);
    Y.signText(g, 'NO TRESPASSING THIS MEANS YINZ', x + 230, 110, 70, 26, { face: 'tall', col: '#8a1a1a' });
  }

  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1099);
    // undergrowth behind the trail, everywhere
    for (let x = 0; x < w; x += 4) { const h = 10 + Math.sin(x * 0.05) * 4 + rnd() * 8; R(g, rnd() < 0.5 ? '#3a5a26' : '#2e4a1e', x, BASE_Y - h, 4, h); }
    creek(g, rnd, S.creek - 80, S.up + 60);
    // trees: a mix of species, spaced loosely, bigger near the hollow
    const KINDS = ['oak', 'beech', 'tulip', 'syc', 'oak', 'beech'];
    for (let x = S.woods - 40, i = 0; x < w; i++) {
      const kind = KINDS[i % KINDS.length], tw = kind === 'tulip' ? 14 + rnd() * 6 : 16 + rnd() * 14;
      if (x < S.camp - 60 || x > S.camp + 330) trunk(g, rnd, x, tw, kind);
      x += 90 + rnd() * 110;
    }
    canopy(g, rnd, S.woods - 200, w);
    natureCenter(g, rnd, 0);
    // the trail into the woods
    trailSign(g, S.woods + 40, 118, ['Fern Hollow', 'Trail'], 'serif');
    blaze(g, S.woods + 186, 110, '#e0c020'); blaze(g, S.woods + 520, 104, '#e0c020'); blaze(g, S.woods + 860, 112, '#2a6ac0');
    rhodo(g, rnd, S.woods + 220, BASE_Y, 120); rhodo(g, rnd, S.woods + 600, BASE_Y, 90);
    boulder(g, rnd, S.woods + 380, BASE_Y + 2, 40, 18); fallenLog(g, rnd, S.woods + 700, BASE_Y, 90);
    bench(g, S.woods + 300);
    for (let k = 0; k < 40; k++) fern(g, S.woods + rnd() * (S.down - S.woods), BASE_Y + 2, 10 + rnd() * 8);
    // down into the hollow: the stone steps on the hillside, retaining walls
    trailSign(g, S.down - 60, 110, ['Steep', 'Grade'], 'black');
    stoneSteps(g, rnd, S.down + 80, BASE_Y - 4, 12, 22);
    stoneWall(g, rnd, S.down + 360, BASE_Y - 30, 160, 30);
    rhodo(g, rnd, S.down + 520, BASE_Y, 110);
    for (let k = 0; k < 30; k++) fern(g, S.down + rnd() * 620, BASE_Y + 2, 10 + rnd() * 10);
    trailSign(g, S.creek + 120, 112, ['Creek', 'Crossing'], 'serif');
    // the far side: WPA steps going up, more rhododendron
    stoneSteps(g, rnd, S.up + 380, BASE_Y - 4, 14, -22);
    rhodo(g, rnd, S.up + 30, BASE_Y, 130); boulder(g, rnd, S.up + 200, BASE_Y + 2, 50, 22);
    for (let k = 0; k < 30; k++) fern(g, S.up + rnd() * 640, BASE_Y + 2, 10 + rnd() * 10);
    // the clearing: meadow grass, a huge old oak, the Hermit's camp
    trailSign(g, S.clearing + 20, 112, ['Meadow', '0.3 mi'], 'italic');
    for (let i = 0; i < 300; i++) { const gx = S.clearing + rnd() * (w - S.clearing); R(g, rnd() < 0.3 ? '#c8c060' : '#6a8a3a', gx, BASE_Y - 4 - rnd() * 14, 1, 4 + rnd() * 6); }
    for (let i = 0; i < 40; i++) R(g, ['#f0f0f0', '#e8d040', '#a070c0'][i % 3], S.clearing + rnd() * (w - S.clearing), BASE_Y - 8 - rnd() * 12, 2, 2); // wildflowers
    trunk(g, rnd, S.clearing + 330, 40, 'oak');
    fallenLog(g, rnd, S.clearing + 120, BASE_Y + 2, 120);
    camp(g, rnd, S.camp);
    // ---- the trail itself: packed dirt with roots, pebbles and leaf litter
    const fl = g.createLinearGradient(0, BASE_Y, 0, H); fl.addColorStop(0, '#7a5a38'); fl.addColorStop(1, '#5a4028');
    g.fillStyle = fl; g.fillRect(0, BASE_Y, w, H - BASE_Y);
    R(g, '#4a6a2a', 0, BASE_Y, w, 4); for (let x = 0; x < w; x += 3) R(g, rnd() < 0.5 ? '#5a7a32' : '#3a5a22', x, BASE_Y + 3, 2, 2 + rnd() * 4);
    for (let i = 0; i < w / 2; i++) R(g, ['#a8743a', '#c89a50', '#8a4a20', '#d8b060', '#6a5a30'][Math.floor(rnd() * 5)], rnd() * w, BASE_Y + 6 + rnd() * (H - BASE_Y), 2, 1); // leaves
    for (let i = 0; i < w / 4; i++) R(g, rnd() < 0.5 ? '#9a8a70' : '#4a3a24', rnd() * w, BASE_Y + 6 + rnd() * (H - BASE_Y), 1, 1);
    g.strokeStyle = '#4a3220'; g.lineWidth = 2;
    for (let i = 0; i < w / 60; i++) { const rx = rnd() * w, ry = BASE_Y + 14 + rnd() * 70; g.beginPath(); g.moveTo(rx, ry); g.bezierCurveTo(rx + 20, ry - 4, rx + 30, ry + 6, rx + 60, ry + 2); g.stroke(); } // roots across the trail
    for (let x = 0; x < w; x += 3) R(g, rnd() < 0.5 ? '#3a5a22' : '#4a6a2a', x, H - 6 - rnd() * 4, 2, 10);
    Y.BGU.baseShadow(g, 0, w, BASE_Y, 0.25);
    return c;
  }

  // the deer by the creek bolts when Stosh gets close; fireflies come out
  const DEER = { x: S.creek + 220, run: 0 };
  function anim(g, cx, t, G) {
    const px = G && G.player ? G.player.x : -9999;
    if (!DEER.run && Math.abs(px - DEER.x) < 220) DEER.run = 1;
    if (DEER.run) DEER.run++;
    const dx = DEER.x + (DEER.run ? DEER.run * 4 : 0), sx = Math.round(dx - cx), sy = BASE_Y - 26 - (DEER.run ? Math.abs(Math.sin(DEER.run * 0.25)) * 8 : 0);
    if (sx > -30 && sx < W + 30 && DEER.run < 200) {
      R(g, '#8a5a30', sx, sy, 18, 8); R(g, '#a8703a', sx + 1, sy, 16, 2); R(g, '#f0e8d8', sx - 2, sy + 1, 3, 3); // body + flag of a tail
      R(g, '#8a5a30', sx + 15, sy - 8, 4, 10); R(g, '#8a5a30', sx + 17, sy - 10, 7, 4); R(g, '#1a1a1a', sx + 23, sy - 9, 1, 1); R(g, '#7a4a28', sx + 16, sy - 13, 2, 3);
      const ph = DEER.run ? Math.sin(DEER.run * 0.5) * 3 : 0;
      for (const lx of [1, 4, 13, 16]) R(g, '#6a4020', sx + lx + (lx < 8 ? ph : -ph), sy + 8, 1, 10);
    }
    for (let i = 0; i < 16; i++) { // fireflies
      const fx = ((i * 211 + t * 0.3) % (W + 40)) - 20, fy = 110 + ((i * 53) % 60) + Math.sin(t * 0.03 + i) * 10;
      if (((t >> 3) + i * 5) % 7 < 3) { R(g, '#fff890', Math.round(fx), Math.round(fy), 1, 1); glow(g, fx, fy, 4, 'rgba(255,250,140,0.5)'); }
    }
  }
  function creekShimmer(g, cx, t) {
    const x0 = S.creek - 80 - cx, x1 = S.up + 60 - cx, y = BASE_Y - 22;
    if (x1 < 0 || x0 > W) return;
    for (let k = 0; k < 24; k++) { const x = x0 + ((k * 97 + t * 0.8) % (x1 - x0)); if (x < 0 || x > W) continue; R(g, 'rgba(255,250,220,0.6)', Math.round(x), y + 3 + (k * 7) % 13, 4, 1); }
  }

  function fore(g, cx, t) {
    // god rays from the low sun
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const bx = ((k * 260 - cx * 0.3) % 1040 + 1040) % 1040 - 200;
      const a = 0.08 + 0.03 * Math.sin(t * 0.01 + k);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(255,230,160,${a})`); gr.addColorStop(1, 'rgba(255,230,160,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx + 40, 0); g.lineTo(bx + 160, H); g.lineTo(bx + 90, H); g.fill();
    }
    g.restore();
    // a big trunk and hanging leaves passing close in front
    for (let x = 700; x < LEN + W; x += 900) {
      const sx = Math.round((x - cx) * 1.35 - 120);
      if (sx < -40 || sx > W + 10) continue;
      R(g, '#1e1812', sx, 0, 26, H); R(g, '#2e2418', sx + 4, 0, 4, H);
      g.fillStyle = '#1a2e12'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(sx + 13 + Math.sin(k * 2.1) * 30, 8 + k * 3, 12, 0, 7); g.fill(); }
    }
    // falling leaves
    for (let i = 0; i < 8; i++) {
      const lx = ((i * 137 - t * 0.4 + i * i * 13) % (W + 40) + W + 40) % (W + 40) - 20, ly = ((t * 0.5 + i * 71) % (H + 20)) - 10;
      R(g, ['#d8a040', '#c8702a', '#e8c060'][i % 3], Math.round(lx + Math.sin(t * 0.05 + i) * 6), Math.round(ly), 2, 1);
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.frick = () => {
    DEER.run = 0;
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
      near: buildNear(),
      anim: (g, cx, t, G) => { creekShimmer(g, cx, t); anim(g, cx, t, G); },
      fore,
      grade: makeGrade({ top: 'rgba(255,200,100,0.12)', bottom: 'rgba(60,40,20,0.15)', vig: 'rgba(30,20,0,0.35)' }),
    });
  };
  Y.FRICK_GEO = { S, LEN };
})(window.Y);
