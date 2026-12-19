'use strict';
// Stage 15 — the Cathedral of Learning, inside, at night. Three rooms joined by doors:
//   1. The Commons Room (0..C_END): a four-story Gothic hall of grey-tan limestone. Clustered
//      piers rise out of the top of the screen into ribbed vaults; behind them a gallery arcade
//      with a balcony, and at the back the tall leaded windows with the night outside. Iron
//      lanterns, oak study tables with green lamps, Windsor chairs, a carved fireplace. A
//      pointed-arch doorway at DOOR0 leads on.
//   2. The Nationality Rooms corridor (HALL_X..H_END): a long stone corridor of classroom
//      doorways, every one different, with plaques, invented flags and crests, display cases
//      and wall lanterns; through the open doors you glimpse the rooms. Brass elevators at DOOR1.
//   3. The upper floor (TOP_X..LEN): the elevator lobby, the stair, an office hallway with the
//      custodian's closet, then big Gothic windows over the city lights, where Norm is fought.
// The back layers are separate for each room (see drawBack); gaps between rooms are black.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const C_END = 1900, DOOR0 = 1780, HALL_X = 2000, H_END = 3500, DOOR1 = 3380, TOP_X = 3600;
  const { R, poly, glow, makeGrade, stoneTex, baseShadow, BASE_Y } = Y.BGU;
  const CAM = [[0, C_END - W], [HALL_X, H_END - W], [TOP_X, LEN - W]];
  const areaOf = (cx) => (cx >= H_END ? 2 : cx >= C_END ? 1 : 0);
  // where a back-layer feature goes so it sits behind world x X when X is mid-screen
  const LX = (X, par, a) => Math.round(W / 2 + (X - W / 2 - CAM[a][0]) * par);
  const layerW = (par, a) => Math.ceil(W + (CAM[a][1] - CAM[a][0]) * par) + 4;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  const STONE = '#72685a', STONE_HALL = '#80725e', OAK = '#3a2616', OAK_LT = '#5e3e22', OAK_DK = '#22150b', IRON = '#18150f';
  const BRASS = '#b08a3a', BRASS_LT = '#e0c070', BRASS_DK = '#6a5020';
  const GLASS_TOP = '#0c1636', GLASS_BOT = '#23407a';

  // things the anim hook animates, in world coordinates
  const LANTERNS = [], SCONCES = [], MOTES = [], EXITS = [], DIALS = [], SCREENS = [];
  let FIRE = null;

  // ---------------------------------------------------------------- shape helpers
  function path(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); }
  function line(g, pts, col, w) { g.strokeStyle = col; g.lineWidth = w || 1; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); }
  // a pointed (two-centred) arch from xl to xr springing at ys; k = radius / span (0.5 round .. 1 equilateral)
  function archPts(xl, xr, ys, k, n) {
    n = n || 14;
    const span = xr - xl, r = span * k, tmax = Math.acos(Math.min(1, (r - span / 2) / r)), pts = [];
    for (let i = 0; i <= n; i++) { const th = tmax * i / n; pts.push(xl + r - r * Math.cos(th), ys - r * Math.sin(th)); }
    for (let i = n; i >= 0; i--) { const th = tmax * i / n; pts.push(xr - r + r * Math.cos(th), ys - r * Math.sin(th)); }
    return pts;
  }
  const archOpen = (xl, xr, ys, k, bot) => archPts(xl, xr, ys, k).concat([xr, bot, xl, bot]);
  function cut(g, pts) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; path(g, pts); g.fill(); g.restore(); }
  function pool(g, x, y, rx, ry, col, a) { g.save(); g.translate(x, y); g.scale(1, ry / rx); glow(g, 0, 0, rx, col, a); g.restore(); }
  function vgrad(g, x, y, w, h, c0, c1) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x, y, w, h); }

  // stone flags in rows that widen toward the camera (checker: alternate two colours)
  function floor(g, rnd, x0, x1, y0, cols, o) {
    o = o || {};
    let y = y0, h = o.h0 || 5, row = 0;
    while (y < H) {
      const hh = Math.min(Math.round(h), H - y), fw = Math.round(hh * (o.ratio || 3.2));
      let x = x0 - Math.floor(rnd() * fw), col = 0;
      while (x < x1) {
        const base = o.checker ? cols[(row + col) % 2] : cols[0], f = 0.92 + rnd() * 0.12;
        const bx = Math.max(x, x0), bw = Math.min(x + fw, x1) - bx;
        if (bw > 0) { R(g, Y.shade(base, f), bx, y, bw, hh); if (x >= x0) R(g, cols[2], x, y, 1, hh); }
        x += fw; col++;
      }
      R(g, cols[2], x0, y, x1 - x0, 1);
      if (o.sheen) R(g, 'rgba(255,240,210,0.05)', x0, y + 1, x1 - x0, 1);
      y += hh; h *= 1.24; row++;
    }
    for (let i = 0; i < (x1 - x0) * 0.6; i++) R(g, 'rgba(0,0,0,0.12)', x0 + rnd() * (x1 - x0), y0 + rnd() * (H - y0), 1, 1);
  }
  // a cluster of round shafts: a pier, lit warm from the left
  function pier(g, x, w, top, bot, col) {
    R(g, Y.shade(col, 0.7), x, top, w, bot - top);
    const n = w > 30 ? 5 : 3, sw = w / n;
    for (let i = 0; i < n; i++) {
      const sx = Math.round(x + i * sw), ww = Math.round(sw) - (i === Math.floor(n / 2) ? 0 : 1), c = Y.shade(col, i === Math.floor(n / 2) ? 1.02 : 0.92);
      R(g, c, sx, top, ww, bot - top);
      R(g, Y.shade(col, 1.16), sx + 1, top, 1, bot - top);
      R(g, Y.shade(col, 0.72), sx + ww - 1, top, 1, bot - top);
    }
  }

  // a leaded lancet window: night blue glass in small rectangular quarries
  function lancet(g, rnd, x, y, w, h, o) {
    o = o || {};
    const ys = y + w * 0.8, pts = archOpen(x, x + w, ys, 0.85, y + h);
    path(g, archOpen(x - 2, x + w + 2, ys, 0.85, y + h + 2)); g.fillStyle = o.frame || '#2a2620'; g.fill();
    g.save(); path(g, pts); g.clip();
    vgrad(g, x, y - 4, w, h + 4, o.top || GLASS_TOP, o.bot || GLASS_BOT);
    const q = o.q || 4, lead = o.lead || 'rgba(6,8,18,0.8)';
    for (let yy = y - 4; yy < y + h; yy += q + 1) for (let xx = x; xx < x + w; xx += q) if (rnd() < 0.12) R(g, o.pale || 'rgba(150,180,240,0.22)', xx, yy, q, q + 1);
    for (let xx = x + q; xx < x + w; xx += q) R(g, lead, xx, y - 4, 1, h + 4);
    for (let yy = y; yy < y + h; yy += q + 1) R(g, lead, x, yy, w, 1);
    if (o.mullion) R(g, o.frame || '#2a2620', x + Math.floor(w / 2) - 1, y, 2, h);
    if (o.transom) R(g, o.frame || '#2a2620', x, y + o.transom, w, 2);
    g.restore();
  }

  // ---------------------------------------------------------------- furniture
  function windsor(g, x, y, f) { // a spindle-back chair seen from the side of the table (back only)
    const c = '#4a2e18', l = '#6a4626';
    g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x, y - 22, x + 6, y); g.stroke();
    for (let k = -3; k <= 3; k += 2) R(g, l, x + k, y - 13 + Math.abs(k), 1, 13 - Math.abs(k));
    R(g, f ? '#2a1a0c' : c, x - 6, y - 1, 13, 2);
  }
  function sideChair(g, x, y, f) { // a chair pulled out from the table end, seen side on
    R(g, '#4a2e18', x, y - 4, 10, 2); R(g, '#6a4626', x, y - 4, 10, 1);
    R(g, '#3a2212', x + 1, y - 2, 1, 12); R(g, '#3a2212', x + 8, y - 2, 1, 12);
    const bx = f > 0 ? x : x + 9;
    R(g, '#3a2212', bx, y - 20, 1, 18); R(g, '#3a2212', bx + (f > 0 ? 1 : -1), y - 20, 1, 3);
    for (let k = 0; k < 3; k++) R(g, '#5a3a1e', bx, y - 18 + k * 5, f > 0 ? 3 : -2, 1);
  }
  function greenLamp(g, x, y) { // a banker's lamp, x centre, y = table top
    R(g, BRASS_DK, x - 3, y - 1, 7, 1); R(g, BRASS, x, y - 6, 1, 5);
    R(g, '#14482a', x - 5, y - 9, 11, 3); R(g, '#2a7a48', x - 4, y - 10, 9, 1); R(g, '#3a9a5a', x - 4, y - 9, 3, 1);
    R(g, '#fff0b0', x - 4, y - 6, 9, 1);
    pool(g, x, y - 1, 16, 4, 'rgba(255,220,140,0.9)', 0.5);
    glow(g, x, y - 5, 12, 'rgba(255,220,140,0.5)', 0.6);
  }
  function books(g, rnd, x, y, n) {
    let xx = x;
    for (let i = 0; i < n; i++) {
      const c = ['#7a2a24', '#2a3a6a', '#3a5a3a', '#c8b890', '#5a3a6a', '#8a6a2a'][Math.floor(rnd() * 6)], w = 6 + Math.floor(rnd() * 4), h = 2;
      R(g, c, xx, y - h * (i + 1), w, h); R(g, '#e8dcc0', xx + w - 1, y - h * (i + 1), 1, h);
      xx += Math.floor(rnd() * 3) - 1;
    }
  }
  function laptop(g, x, y) {
    R(g, '#2a2c30', x, y - 1, 10, 1); R(g, '#3a3c42', x + 1, y - 8, 8, 7); R(g, '#6a8ac0', x + 2, y - 7, 6, 5);
    SCREENS.push({ x: x + 5, y: y - 5 });
  }
  function studyTable(g, rnd, x, w) {
    const ty = 158;
    for (let cx = x + 12; cx < x + w - 8; cx += 24) windsor(g, cx, ty, false);
    R(g, OAK_DK, x + 2, ty + 2, w - 4, 4);
    for (const lx of [x + 3, x + w - 6]) { R(g, OAK_DK, lx, ty + 4, 3, 22); R(g, OAK, lx, ty + 4, 1, 22); }
    R(g, OAK_DK, x + 6, ty + 18, w - 12, 2);
    R(g, OAK, x, ty, w, 3); R(g, OAK_LT, x, ty, w, 1); R(g, OAK_DK, x, ty + 3, w, 1);
    // what got left behind
    let k = x + 8;
    while (k < x + w - 14) {
      const r = rnd();
      if (r < 0.3) { greenLamp(g, k + 4, ty); k += 22; }
      else if (r < 0.55) { books(g, rnd, k, ty, 1 + Math.floor(rnd() * 3)); k += 14; }
      else if (r < 0.75) { laptop(g, k, ty); k += 16; }
      else { R(g, '#ece4d0', k, ty - 1, 7, 1); R(g, '#d8d0bc', k + 2, ty - 1, 5, 1); k += 12; }
    }
    sideChair(g, x - 9, ty + 10, 1); sideChair(g, x + w - 1, ty + 10, -1);
  }
  // a wrought-iron hanging lantern; s = scale (1 near, 0.5 far). y = top of the body
  function lantern(g, x, y, s, chainTop) {
    for (let yy = chainTop == null ? 0 : chainTop; yy < y - 4 * s; yy += 3) R(g, IRON, x, yy, 1, 2);
    const w = Math.round(10 * s), h = Math.round(14 * s), x0 = x - Math.floor(w / 2);
    poly(g, IRON, [x0 - 2 * s, y + 1, x0 + w + 2 * s, y + 1, x + 0.5, y - 5 * s]);
    R(g, IRON, x0 - 1, y + 1, w + 2, 2);
    R(g, '#ffd27a', x0, y + 3, w, h); R(g, '#fff0c0', x0 + Math.round(2 * s), y + 3 + Math.round(3 * s), Math.max(1, w - Math.round(4 * s)), Math.max(1, h - Math.round(7 * s)));
    for (let k = 0; k <= w; k += Math.max(2, Math.round(5 * s))) R(g, IRON, x0 + k - (k === w ? 1 : 0), y + 3, 1, h);
    R(g, IRON, x0 - 1, y + 3 + h, w + 2, 2); poly(g, IRON, [x0, y + 5 + h, x0 + w, y + 5 + h, x + 0.5, y + 5 + h + 4 * s]);
  }
  function sconce(g, x, y) { // a wall lantern on an iron bracket
    R(g, IRON, x - 1, y + 14, 3, 3); R(g, IRON, x, y + 10, 1, 5);
    R(g, IRON, x - 3, y - 1, 7, 2); R(g, '#ffd27a', x - 2, y + 1, 5, 8); R(g, '#fff0c0', x - 1, y + 3, 3, 4); R(g, IRON, x, y + 1, 1, 8); R(g, IRON, x - 3, y + 9, 7, 2);
    glow(g, x, y + 6, 34, 'rgba(255,190,110,0.55)', 0.55);
    SCONCES.push({ x, y: y + 5 });
  }

  // ================================================================ AREA 1: the Commons Room
  const PIERS = [60, 420, 780, 1140, 1500], PW = 48, END0 = 1640, SPRING = 78, FIRE_X = 960;
  function commonsFar() { // the far wall: tall leaded windows, night outside
    const par = 0.45, w = layerW(par, 0), c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1501);
    vgrad(g, 0, 0, w, 40, '#121218', '#2e2e34'); R(g, '#36363a', 0, 26, w, 128);
    for (let x = -10; x < w; x += 64) { // vault ribs crossing over each bay
      line(g, [x, 26, x + 32, 4, x + 64, 26], '#45454a', 2); line(g, [x, 26, x + 20, 0], '#3c3c42', 1); line(g, [x + 64, 26, x + 44, 0], '#3c3c42', 1);
    }
    R(g, '#424248', 0, 26, w, 2);
    for (let x = 4; x < w; x += 64) {
      R(g, '#2e2e34', x - 4, 26, 4, 128); R(g, '#3e3e44', x - 4, 26, 1, 128);
      lancet(g, rnd, x + 18, 34, 22, 112, { q: 3, transom: 52, mullion: true, frame: '#26262c' });
      R(g, '#45454c', x + 14, 148, 30, 2);
    }
    R(g, '#3a3a40', 0, 86, w, 3); // a string course (the third-floor gallery behind)
    R(g, '#26241f', 0, 152, w, 20); for (let x = 0; x < w; x += 11) R(g, '#1e1c18', x, 152, 1, 20);
    return c;
  }
  function commonsMid() { // the gallery arcade with its balcony, and small lanterns
    const par = 0.72, w = layerW(par, 0), c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1502);
    const col = '#5e574c';
    stoneTex(g, rnd, 0, 0, w, 172, col);
    vgrad(g, 0, 0, w, 50, 'rgba(10,8,12,0.6)', 'rgba(10,8,12,0)');
    const PX = []; for (let x = 20; x < w + 112; x += 112) PX.push(x);
    for (let i = 0; i + 1 < PX.length; i++) {
      const xl = PX[i] + 8, xr = PX[i + 1] - 8;
      cut(g, archOpen(xl, xr, 20, 0.62, 46));            // the upper storey, open to the far windows
      cut(g, archOpen(xl, xr, 120, 0.55, 160));           // the lower arcade
    }
    for (let i = 0; i + 1 < PX.length; i++) {
      const xl = PX[i] + 8, xr = PX[i + 1] - 8;
      g.save(); path(g, archOpen(xl, xr, 120, 0.55, 160)); g.clip(); R(g, '#1c1a18', xl, 148, xr - xl, 14); g.restore();
      line(g, archPts(xl, xr, 120, 0.55), '#746a5a', 2); line(g, archPts(xl + 2, xr - 2, 120, 0.55), '#3e382f', 1);
      line(g, archPts(xl, xr, 20, 0.62), '#4a443b', 2);
      // the balcony parapet: a row of small blind arches
      for (let x = xl + 3; x < xr - 6; x += 9) { R(g, '#2a2620', x, 50, 5, 7); R(g, '#2a2620', x + 1, 49, 3, 1); }
      // a small lantern hanging in each lower arch
      const lx = Math.round((xl + xr) / 2), ay = 120 - (xr - xl) * 0.55;
      lantern(g, lx, 92, 0.5, Math.round(ay) + 2);
      glow(g, lx, 98, 46, 'rgba(255,180,100,0.45)', 0.45);
    }
    R(g, '#6e665a', 0, 44, w, 3); R(g, '#3a352d', 0, 47, w, 1); R(g, '#6e665a', 0, 57, w, 3); R(g, '#3a352d', 0, 60, w, 2); // balcony rail and slab
    for (const x of PX) { pier(g, x - 8, 16, 0, 162, '#6a6254'); R(g, '#7a7060', x - 10, 112, 20, 4); R(g, '#4a443a', x - 10, 156, 20, 6); }
    R(g, '#2c2924', 0, 160, w, 12); for (let x = 0; x < w; x += 15) R(g, '#22201c', x, 160, 1, 12);
    R(g, 'rgba(0,0,0,0.35)', 0, 160, w, 2);
    return c;
  }
  function commonsMidAnim(g, lx, t) { // lantern flicker in the gallery
    for (let x = 20 + 56; x < W - lx + 60; x += 112) {
      const sx = lx + x; if (sx < -30 || sx > W + 30) continue;
      const f = 0.5 + 0.5 * Math.sin(t * 0.21 + x) * Math.sin(t * 0.07 + x * 0.3);
      R(g, f > 0.2 ? '#fff4d0' : '#ffd890', sx - 1, 98, 2, 3);
    }
  }

  function commonsNear(g, rnd) {
    // the stone wall plane: piers, arches springing into the vaults, the end wall
    stoneTex(g, rnd, 0, 0, C_END, BASE_Y, STONE);
    vgrad(g, 0, 0, C_END, 70, 'rgba(14,10,12,0.75)', 'rgba(14,10,12,0.1)');
    const bays = [];
    for (let i = 0; i < PIERS.length; i++) bays.push([PIERS[i] + PW / 2, (i + 1 < PIERS.length ? PIERS[i + 1] : END0 + PW / 2 + 24) - PW / 2]);
    for (const [xl, xr] of bays) cut(g, archOpen(xl, xr, SPRING, 0.62, BASE_Y));
    for (const [xl, xr] of bays) { // arch mouldings and the vault ribs above
      line(g, archPts(xl - 1, xr + 1, SPRING, 0.62), '#4a4236', 4);
      line(g, archPts(xl, xr, SPRING, 0.62), '#9a8e78', 2);
      line(g, archPts(xl + 3, xr - 3, SPRING, 0.62), '#3e372c', 1);
      for (const [x0, d] of [[xl, -1], [xr, 1]]) { // ribs fanning up out of the capital
        line(g, [x0 - d * 6, SPRING - 6, x0 - d * 26, 0], '#5e5444', 3);
        line(g, [x0 - d * 6, SPRING - 6, x0 - d * 12, 0], '#6a604e', 2);
      }
    }
    for (const x of PIERS) {
      pier(g, x - PW / 2, PW, 0, BASE_Y + 2, STONE);
      R(g, '#8e826c', x - PW / 2 - 4, SPRING - 8, PW + 8, 4); R(g, '#5a5042', x - PW / 2 - 4, SPRING - 4, PW + 8, 2); // capital
      for (let k = x - PW / 2 - 2; k < x + PW / 2 + 2; k += 5) R(g, '#706654', k, SPRING - 12, 3, 4); // carved leaves
      R(g, '#6a604e', x - PW / 2 - 5, BASE_Y - 12, PW + 10, 14); R(g, '#8a7e68', x - PW / 2 - 5, BASE_Y - 12, PW + 10, 2); R(g, '#4a4236', x - PW / 2 - 5, BASE_Y - 1, PW + 10, 3); // plinth
      glow(g, x + PW / 2 + 40, 100, 80, 'rgba(255,170,90,0.45)', 0.4); glow(g, x - PW / 2 - 40, 100, 80, 'rgba(255,170,90,0.45)', 0.3); // lantern light on the stone
    }
    // the end wall closes the hall: solid stone, a leaded window each side of the doorway
    stoneTex(g, rnd, END0 + PW / 2 + 24, 0, C_END - END0, BASE_Y, Y.shade(STONE, 0.96));
    vgrad(g, END0, 0, C_END - END0, 60, 'rgba(14,10,12,0.75)', 'rgba(14,10,12,0)');
    pier(g, END0 + PW / 2 + 24, 16, 0, BASE_Y, STONE);
    lancet(g, rnd, 1702, 40, 22, 96, { q: 3, mullion: true });
    lancet(g, rnd, 1846, 40, 22, 96, { q: 3, mullion: true });
    R(g, '#8e826c', 1698, 136, 30, 3); R(g, '#8e826c', 1842, 136, 30, 3);
    // the doorway to the corridor: a moulded pointed arch with oak doors
    const dl = DOOR0 - 20, dr = DOOR0 + 20, dys = 118;
    path(g, archOpen(dl - 12, dr + 12, dys, 0.8, BASE_Y)); g.fillStyle = '#5a5042'; g.fill();
    path(g, archOpen(dl - 8, dr + 8, dys, 0.8, BASE_Y)); g.fillStyle = '#8e826c'; g.fill();
    path(g, archOpen(dl - 4, dr + 4, dys, 0.8, BASE_Y)); g.fillStyle = '#4e463a'; g.fill();
    doorLeaves(g, dl, dr, dys);
    line(g, archPts(dl - 14, dr + 14, dys, 0.8), '#a0937a', 2); // hood mould
    R(g, '#a0937a', dl - 20, dys, 8, 2); R(g, '#a0937a', dr + 12, dys, 8, 2);
    R(g, '#4a4236', DOOR0 - 46, 64, 92, 16); R(g, '#9a8e76', DOOR0 - 45, 65, 90, 14);
    Y.signText(g, 'NATIONALITY ROOMS', DOOR0 - 45, 65, 90, 14, { face: 'serif', col: '#3a3228', max: 9 });
    sconce(g, dl - 22, 100); sconce(g, dr + 22, 100);
    // the fireplace: a carved chimney breast rising into the vault
    const fx = FIRE_X;
    stoneTex(g, rnd, fx - 62, 0, 124, BASE_Y, '#857a66');
    R(g, '#5a5042', fx - 62, 0, 2, BASE_Y); R(g, '#5a5042', fx + 60, 0, 2, BASE_Y);
    vgrad(g, fx - 62, 0, 124, 50, 'rgba(14,10,12,0.7)', 'rgba(14,10,12,0)');
    for (let k = 0; k < 4; k++) { // blind tracery panels in the overmantel
      const px = fx - 50 + k * 25;
      path(g, archOpen(px, px + 20, 52, 0.7, 92)); g.fillStyle = '#6a604e'; g.fill();
      line(g, archPts(px, px + 20, 52, 0.7), '#a09478', 1);
      R(g, '#5a5042', px + 9, 46, 2, 46);
    }
    R(g, '#4a4236', fx - 58, 94, 116, 18); R(g, '#a09478', fx - 56, 95, 112, 16); R(g, '#7a705c', fx - 56, 109, 112, 2);
    Y.signText(g, 'COMMONS ROOM', fx - 56, 95, 112, 15, { face: 'serif', col: '#3a3228', max: 11 });
    R(g, '#6a604e', fx - 64, 112, 128, 5); R(g, '#b0a488', fx - 64, 112, 128, 1); // mantel shelf
    R(g, '#8a7e68', fx - 46, 117, 92, BASE_Y - 117);
    for (let k = 0; k < 7; k++) { const qx = fx - 42 + k * 13; R(g, '#6a604e', qx, 120, 9, 7); R(g, '#9a8e76', qx + 3, 121, 3, 5); R(g, '#9a8e76', qx + 1, 123, 7, 1); } // quatrefoil frieze
    path(g, [fx - 30, BASE_Y, fx - 30, 140, fx - 24, 133, fx, 130, fx + 24, 133, fx + 30, 140, fx + 30, BASE_Y]); g.fillStyle = '#5a5042'; g.fill();
    path(g, [fx - 26, BASE_Y, fx - 26, 142, fx - 21, 136, fx, 134, fx + 21, 136, fx + 26, 142, fx + 26, BASE_Y]); g.fillStyle = '#120a06'; g.fill();
    R(g, '#2a1a10', fx - 20, 160, 40, 10); for (let k = 0; k < 5; k++) R(g, '#5a2a12', fx - 16 + k * 7, 162, 5, 3); // logs
    R(g, IRON, fx - 20, 158, 2, 12); R(g, IRON, fx + 18, 158, 2, 12);
    R(g, '#6a604e', fx - 50, BASE_Y, 100, 5); R(g, '#8e826c', fx - 50, BASE_Y, 100, 1); // hearth
    FIRE = { x: fx, y: 166 };
    // wingback chairs either side of the fire
    for (const [cx, f] of [[fx - 82, 1], [fx + 70, -1]]) {
      R(g, '#3a140e', cx, 140, 14, 30); R(g, '#5a2018', cx + 1, 141, 12, 28); R(g, '#6e2a1e', cx + (f > 0 ? 9 : 1), 150, 4, 12);
      R(g, '#2a0e08', cx, 166, 14, 4); R(g, OAK_DK, cx + 1, 170, 2, 6); R(g, OAK_DK, cx + 11, 170, 2, 6);
    }
    // study tables down the hall
    for (const [x, w] of [[110, 100], [256, 92], [472, 108], [624, 100], [1196, 104], [1350, 96], [1560, 66]]) studyTable(g, rnd, x, w);
    // QUIET PLEASE placards on two tables, and a stand by the entrance
    for (const x of [300, 1240]) { R(g, BRASS_DK, x, 143, 28, 15); R(g, '#e8e0c8', x + 1, 144, 26, 13); Y.signText(g, 'QUIET', x + 1, 145, 26, 5, { face: 'small', col: '#2a2420', padY: 0, pad: 0 }); Y.signText(g, 'PLEASE', x + 1, 151, 26, 5, { face: 'small', col: '#2a2420', padY: 0, pad: 0 });
      for (let i = SCREENS.length - 1; i >= 0; i--) if (SCREENS[i].x > x - 4 && SCREENS[i].x < x + 32) SCREENS.splice(i, 1); } // a laptop hidden behind the placard can't light up over it
    R(g, BRASS_DK, 36, 132, 2, 46); R(g, BRASS_DK, 30, 176, 14, 2);
    R(g, '#2a1e14', 6, 100, 56, 36); R(g, BRASS, 7, 101, 54, 34); R(g, '#1e2a24', 9, 103, 50, 30);
    Y.signText(g, 'COMMONS', 9, 104, 50, 11, { face: 'tall', col: BRASS_LT });
    Y.signText(g, 'ROOM', 9, 116, 50, 8, { face: 'pixel', col: BRASS_LT, padY: 0 });
    Y.signText(g, 'QUIET PLEASE', 9, 126, 50, 5, { face: 'small', col: '#c8d0c0', padY: 0, pad: 0 });
    // hanging lanterns, one in each bay
    for (const [xl, xr] of bays) {
      const x = Math.round((xl + xr) / 2); if (Math.abs(x - FIRE_X) < 80 || xr - xl < 150) continue;
      lantern(g, x, 52, 1); LANTERNS.push({ x, y: 62, r: 64 });
      for (let i = 0; i < 4; i++) MOTES.push({ x: x - 20 + rnd() * 40, y: 80 + rnd() * 60, s: rnd() * 100 });
    }
    LANTERNS.push({ x: FIRE_X, y: 150, r: 60, fire: true });
    baseShadow(g, 0, C_END, BASE_Y, 0.3);
  }

  function doorLeaves(g, dl, dr, dys) { // closed oak doors in a pointed arch
    g.save(); path(g, archOpen(dl, dr, dys, 0.8, BASE_Y)); g.clip();
    R(g, OAK, dl, 60, dr - dl, BASE_Y - 60);
    for (let x = dl + 3; x < dr; x += 5) R(g, OAK_DK, x, 60, 1, BASE_Y - 60);
    R(g, OAK_DK, (dl + dr) / 2 - 1, 60, 2, BASE_Y - 60);
    for (const y of [124, 150]) { R(g, IRON, dl, y, 16, 2); R(g, IRON, dr - 16, y, 16, 2); }
    R(g, IRON, (dl + dr) / 2 - 5, 140, 2, 4); R(g, IRON, (dl + dr) / 2 + 3, 140, 2, 4);
    g.restore();
  }

  // ================================================================ AREA 2: the Nationality Rooms corridor
  const PIL0 = 2110, BAY = 180, DOORS = [], ELEV = [3270, DOOR1];
  const ROOMSTYLE = ['carved', 'folk', 'stone', 'brass', 'glass', 'iron'];
  const OPEN = { 1: true, 2: true, 4: true };
  const FLAGS = [ // invented: no real flag copied
    { k: 'h3', c: ['#2a6a8a', '#e8c050', '#8a2a3a'] }, { k: 'v3e', c: ['#5a3a8a', '#d8c8a0', '#2a8a7a'], e: '#c8a030' },
    { k: 'shield', c: ['#a83a2a', '#e8d080', '#2a4a7a'] }, { k: 'h2e', c: ['#2a5a3a', '#e8a030'], e: '#f0ece0' },
    { k: 'v3', c: ['#c86a2a', '#2a3a6a', '#c8c0a0'] }, { k: 'shield', c: ['#3a6a7a', '#f0e0b0', '#7a2a5a'] },
  ];
  function flag(g, x, y, F) { // x,y = top-left of a 22x14 flag on a short pole
    R(g, BRASS_DK, x - 6, y - 4, 1, 20); R(g, BRASS_LT, x - 7, y - 6, 3, 2);
    const w = 22, h = 14, c = F.c;
    if (F.k === 'shield') {
      path(g, [x, y, x + 16, y, x + 16, y + 9, x + 8, y + 15, x, y + 9]); g.fillStyle = c[0]; g.fill();
      path(g, [x + 2, y + 2, x + 14, y + 2, x + 14, y + 8, x + 8, y + 13, x + 2, y + 8]); g.fillStyle = c[1]; g.fill();
      poly(g, c[2], [x + 3, y + 9, x + 8, y + 4, x + 13, y + 9, x + 13, y + 7, x + 8, y + 2.5, x + 3, y + 7]); // chevron
      R(g, c[2], x + 7, y + 9, 3, 3); return;
    }
    if (F.k[0] === 'h') { const n = +F.k[1]; for (let i = 0; i < n; i++) R(g, c[i], x, y + Math.round(i * h / n), w, Math.ceil(h / n)); }
    else for (let i = 0; i < 3; i++) R(g, c[i], x + Math.round(i * w / 3), y, Math.ceil(w / 3), h);
    if (F.e) { R(g, F.e, x + 9, y + 4, 4, 6); R(g, F.e, x + 8, y + 5, 6, 4); R(g, Y.shade(c[0], 0.7), x + 10, y + 6, 2, 2); }
    R(g, 'rgba(0,0,0,0.25)', x + 14, y, 2, h); // a fold
  }
  function plaque(g, x, y) {
    R(g, '#2a2216', x - 1, y - 1, 48, 17); R(g, '#6a5428', x, y, 46, 15);
    Y.signText(g, 'NATIONALITY', x, y + 1, 46, 6, { face: 'small', col: '#f0dc98', padY: 0, pad: 0 });
    Y.signText(g, 'ROOM', x, y + 8, 46, 6, { face: 'small', col: '#f0dc98', padY: 0, pad: 0 });
  }
  function displayCase(g, rnd, x, y) { // a glass case on legs, with folk things inside
    R(g, OAK_DK, x, y, 40, 30); R(g, OAK, x + 1, y + 24, 38, 6);
    R(g, '#3a3c44', x + 2, y + 2, 36, 21);
    for (let i = 0; i < 4; i++) {
      const ix = x + 4 + i * 9, k = rnd();
      if (k < 0.33) { R(g, '#a83a2a', ix + 1, y + 14, 5, 9); R(g, '#e8c8a0', ix + 2, y + 10, 3, 4); R(g, '#e8d080', ix + 1, y + 17, 5, 1); } // a doll
      else if (k < 0.66) { R(g, '#a86a3a', ix, y + 15, 7, 8); R(g, '#c88a4a', ix + 1, y + 13, 5, 2); R(g, '#3a2a1a', ix, y + 18, 7, 1); } // a pot
      else { R(g, '#2a4a7a', ix, y + 17, 8, 6); for (let k2 = 0; k2 < 8; k2 += 2) R(g, '#e8c050', ix + k2, y + 19, 1, 2); } // folded weaving
    }
    R(g, 'rgba(200,220,255,0.18)', x + 2, y + 2, 36, 21); R(g, 'rgba(255,255,255,0.35)', x + 4, y + 3, 1, 18); R(g, 'rgba(255,255,255,0.2)', x + 7, y + 3, 1, 10);
    R(g, OAK_DK, x + 2, y + 30, 2, BASE_Y - y - 30); R(g, OAK_DK, x + 36, y + 30, 2, BASE_Y - y - 30);
  }
  // one classroom doorway; open doors are cut through to the rooms layer behind
  function doorway(g, rnd, x, style, open) {
    const dl = x - 20, dr = x + 20, top = 96;
    let shape;
    if (style === 'carved') { // dark oak, Tudor-arch head, linenfold panels
      R(g, '#2a1a0e', dl - 8, top - 8, 56, BASE_Y - top + 8); R(g, '#4a301a', dl - 6, top - 6, 52, BASE_Y - top + 6);
      for (let k = dl - 5; k < dr + 6; k += 4) R(g, '#5a3c20', k, top - 5, 2, 3);
      shape = [dl, BASE_Y, dl, top + 8, dl + 8, top + 2, x, top, dr - 8, top + 2, dr, top + 8, dr, BASE_Y];
    } else if (style === 'folk') { // painted plaster surround: zigzags and flowers
      R(g, '#d8cbb0', dl - 10, top - 12, 60, BASE_Y - top + 12);
      for (let k = dl - 9; k < dr + 9; k += 4) { poly(g, '#a83a2a', [k, top - 11, k + 2, top - 7, k + 4, top - 11]); poly(g, '#2a6a4a', [k, top - 3, k + 2, top - 7, k + 4, top - 3]); }
      for (let y = top; y < BASE_Y - 4; y += 8) for (const k of [dl - 7, dr + 4]) { R(g, '#c83a2a', k, y, 3, 3); R(g, '#e8c050', k + 1, y + 1, 1, 1); R(g, '#2a6a4a', k + 1, y + 3, 1, 3); }
      shape = [dl, BASE_Y, dl, top, dr, top, dr, BASE_Y];
    } else if (style === 'stone') { // a deep round-arched stone portal with little columns
      for (let i = 3; i >= 0; i--) { path(g, archOpen(dl - 4 - i * 4, dr + 4 + i * 4, top + 14, 0.5, BASE_Y)); g.fillStyle = i % 2 ? '#9a8c74' : '#6a5e4c'; g.fill(); }
      for (const k of [dl - 8, dr + 5]) { R(g, '#b0a288', k, top + 14, 3, BASE_Y - top - 14); R(g, '#c0b296', k - 1, top + 12, 5, 3); }
      shape = archOpen(dl, dr, top + 14, 0.5, BASE_Y);
    } else if (style === 'brass') { // pointed arch, door studded with brass
      path(g, archOpen(dl - 6, dr + 6, top + 12, 0.8, BASE_Y)); g.fillStyle = '#5a4e3e'; g.fill();
      shape = archOpen(dl, dr, top + 12, 0.8, BASE_Y);
    } else if (style === 'glass') { // square door with a stained-glass transom
      R(g, '#3a2614', dl - 5, top - 22, 50, BASE_Y - top + 22);
      const cols = ['#c83a3a', '#e8c040', '#3a7ac8', '#3aa860', '#a84ac0'];
      for (let k = 0; k < 10; k++) for (let j = 0; j < 4; j++) R(g, cols[(k * 3 + j * 2) % 5], dl + k * 4, top - 19 + j * 4, 3, 3);
      R(g, '#3a2614', dl, top - 3, 40, 3);
      shape = [dl, BASE_Y, dl, top, dr, top, dr, BASE_Y];
    } else { // iron: a plain stone frame, door with a wrought-iron grille window
      R(g, '#9a8c74', dl - 6, top - 6, 52, BASE_Y - top + 6); R(g, '#6a5e4c', dl - 2, top - 2, 44, BASE_Y - top + 2);
      shape = [dl, BASE_Y, dl, top, dr, top, dr, BASE_Y];
    }
    if (open) {
      cut(g, shape);
      g.save(); path(g, shape); g.clip(); // the door leaf swung in against the jamb, and light spilling out
      R(g, '#2a1a0e', dl, top - 20, 7, BASE_Y); R(g, '#4a301a', dl + 1, top - 20, 1, BASE_Y);
      g.restore();
    } else {
      g.save(); path(g, shape); g.clip();
      const dc = style === 'folk' ? '#2a5a6a' : style === 'brass' ? '#2a1a12' : style === 'iron' ? '#4a3220' : OAK;
      R(g, dc, dl, top - 40, 40, BASE_Y - top + 40);
      if (style === 'carved') for (const px of [dl + 4, x + 3]) { R(g, OAK_DK, px, top + 12, 13, 50); for (let k = 1; k < 13; k += 3) R(g, '#5a3a20', px + k, top + 14, 1, 46); }
      if (style === 'folk') { R(g, '#e8d8b0', dl + 4, top + 8, 32, 1); R(g, '#e8d8b0', dl + 4, BASE_Y - 10, 32, 1); for (const [fx, fy] of [[x, top + 22], [x - 9, top + 40], [x + 9, top + 40], [x, top + 58]]) { R(g, '#c83a2a', fx - 2, fy - 1, 5, 3); R(g, '#c83a2a', fx - 1, fy - 2, 3, 5); R(g, '#f0d050', fx, fy, 1, 1); R(g, '#3a8a5a', fx, fy + 3, 1, 4); } }
      if (style === 'brass') for (let yy = top + 6; yy < BASE_Y - 4; yy += 8) for (let xx = dl + 4; xx < dr - 2; xx += 8) { R(g, BRASS_LT, xx, yy, 2, 2); R(g, BRASS_DK, xx + 1, yy + 1, 1, 1); }
      if (style === 'stone') { for (let xx = dl + 4; xx < dr; xx += 6) R(g, OAK_DK, xx, top, 1, BASE_Y - top); for (const y of [top + 30, top + 56]) R(g, IRON, dl, y, 40, 2); }
      if (style === 'glass') { R(g, OAK_DK, dl + 4, top + 4, 32, 26); R(g, '#3a5070', dl + 6, top + 6, 28, 22); R(g, 'rgba(200,220,255,0.2)', dl + 8, top + 7, 2, 20); R(g, OAK_DK, dl + 4, top + 36, 32, 22); }
      if (style === 'iron') { R(g, '#1a1a20', x - 8, top + 10, 16, 18); for (let k = 0; k < 16; k += 4) R(g, IRON, x - 8 + k + 1, top + 10, 1, 18); R(g, '#6a5030', x - 8, top + 18, 16, 1); }
      R(g, BRASS_LT, dr - 7, top + 44, 3, 3); // knob
      g.restore();
    }
  }
  function corridorNear(g, rnd) {
    const x0 = HALL_X, x1 = H_END;
    stoneTex(g, rnd, x0, 0, x1 - x0, BASE_Y, STONE_HALL);
    vgrad(g, x0, 0, x1 - x0, 60, 'rgba(14,10,10,0.8)', 'rgba(14,10,10,0)');
    vgrad(g, x0, 120, x1 - x0, 50, 'rgba(40,28,16,0)', 'rgba(40,28,16,0.25)');
    // the vaulted ceiling: ribs from every pilaster meet over the bays
    for (let x = PIL0; x < x1 + BAY; x += BAY) {
      line(g, [x, 46, x + BAY / 2, 4, x + BAY, 46], '#5a4c3a', 3); line(g, [x, 46, x + BAY / 2, 4, x + BAY, 46], '#8a7a62', 1);
      line(g, [x, 46, x - 30, 0], '#5a4c3a', 2); line(g, [x, 46, x + 30, 0], '#5a4c3a', 2);
      R(g, '#9a8a6e', x + BAY / 2 - 3, 2, 6, 5); // a carved boss where the ribs meet
    }
    // the entrance we came in by (a closed oak door) and the corridor's sign
    path(g, archOpen(2020, 2060, 118, 0.8, BASE_Y)); g.fillStyle = '#8e826c'; g.fill();
    doorLeaves(g, 2024, 2056, 120);
    R(g, '#2a1a0e', 2008, 61, 92, 23); R(g, '#4a301a', 2009, 62, 90, 21); R(g, '#7a5a30', 2010, 63, 88, 1);
    Y.signText(g, 'NATIONALITY ROOMS', 2010, 65, 88, 10, { face: 'serif', col: '#e8c878', max: 9 });
    Y.signText(g, 'FIRST AND THIRD FLOORS', 2010, 76, 88, 7, { face: 'small', col: '#c8b088', padY: 0, pad: 0 });
    R(g, '#1e1a14', 2068, 100, 34, 20); R(g, '#e8e0c8', 2069, 101, 32, 18);
    Y.signText(g, 'QUIET', 2069, 102, 32, 9, { face: 'pixel', col: '#2a2420', pad: 1 });
    Y.signText(g, 'PLEASE', 2069, 111, 32, 7, { face: 'small', col: '#6a2a20', pad: 0, padY: 0 });
    // the doorways, each different
    for (let i = 0; i < 6; i++) {
      const x = PIL0 + BAY / 2 + i * BAY, style = ROOMSTYLE[i];
      DOORS.push({ x, open: !!OPEN[i], i });
      doorway(g, rnd, x, style, !!OPEN[i]);
      plaque(g, x + 30, 112);
      flag(g, x + (style === 'glass' ? 30 : 34), 82, FLAGS[i]);
      displayCase(g, rnd, x - 78, 128);
    }
    for (let x = PIL0; x <= PIL0 + 6 * BAY; x += BAY) { // engaged shafts
      pier(g, x - 7, 14, 0, BASE_Y + 1, STONE_HALL);
      R(g, '#9a8a6e', x - 9, 44, 18, 4); R(g, '#5a4c3a', x - 9, 48, 18, 1);
      R(g, '#6a5c48', x - 9, BASE_Y - 8, 18, 9); R(g, '#9a8a6e', x - 9, BASE_Y - 8, 18, 1);
      sconce(g, x, 96);
    }
    // the elevator lobby at the end
    const lx = PIL0 + 6 * BAY + 6;
    R(g, '#6a5c48', lx, 40, x1 - lx, 4);
    elevator(g, ELEV[0]); elevator(g, ELEV[1]);
    R(g, '#2a2216', 3290, 56, 70, 14); R(g, '#6a5428', 3291, 57, 68, 12);
    Y.signText(g, 'ELEVATORS', 3291, 57, 68, 12, { face: 'serif', col: '#f0dc98', max: 9 });
    callPanel(g, 3325, 120);
    R(g, '#2a1a0e', 3430, 150, 40, 20); R(g, OAK, 3431, 151, 38, 4); for (let k = 3432; k < 3468; k += 6) R(g, OAK_DK, k, 155, 2, 15); // a bench
    sconce(g, 3446, 96);
    baseShadow(g, x0, x1, BASE_Y, 0.3);
  }
  function callPanel(g, x, y) {
    R(g, BRASS_DK, x - 4, y, 9, 18); R(g, BRASS, x - 3, y + 1, 7, 16);
    poly(g, '#ffd060', [x - 2, y + 7, x + 3, y + 7, x + 0.5, y + 3]); poly(g, '#3a2a10', [x - 2, y + 10, x + 3, y + 10, x + 0.5, y + 14]);
    Y.signText(g, 'UP', x - 8, y - 8, 17, 7, { face: 'small', col: '#e8c878', padY: 0 });
  }
  // brass elevator doors in a stone surround, with a floor dial above (needle drawn in anim)
  function elevator(g, x) {
    const dl = x - 20, dr = x + 20, top = 100;
    R(g, '#5a4c3a', dl - 10, top - 26, 60, BASE_Y - top + 26); R(g, '#a89880', dl - 8, top - 24, 56, BASE_Y - top + 24);
    R(g, '#6a5c48', dl - 3, top - 3, 46, BASE_Y - top + 3);
    elevatorDoors(g, dl, dr, top, 0);
    // the dial
    g.fillStyle = BRASS_DK; g.beginPath(); g.arc(x, top - 6, 12, Math.PI, 0); g.fill();
    g.fillStyle = '#f0e4c0'; g.beginPath(); g.arc(x, top - 6, 10, Math.PI, 0); g.fill();
    for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8; R(g, '#3a2a10', Math.round(x + Math.cos(a) * 8), Math.round(top - 6 + Math.sin(a) * 8), 1, 1); }
    R(g, BRASS_DK, x - 12, top - 6, 25, 2);
    DIALS.push({ x, y: top - 6, door: x === DOOR1 || x === TOP_X + 60 ? x : 0 });
  }
  function elevatorDoors(g, dl, dr, top, k) { // k = how far open (0..1)
    const half = (dr - dl) / 2, pw = Math.round(half * (1 - k));
    if (k > 0) { // the lit cab behind
      R(g, '#c8a870', dl, top, dr - dl, BASE_Y - top); R(g, '#8a6a3a', dl, top, dr - dl, 6); R(g, '#a8844a', dl + 3, top + 10, dr - dl - 6, 40);
      R(g, BRASS_LT, dl + 2, top + 42, dr - dl - 4, 2); R(g, '#fff4d0', dl + 10, top + 1, dr - dl - 20, 2); R(g, '#6a5030', dl, BASE_Y - 6, dr - dl, 6);
    }
    for (const [x, w] of [[dl, pw], [dr - pw, pw]]) {
      if (w <= 0) continue;
      R(g, BRASS, x, top, w, BASE_Y - top); R(g, BRASS_LT, x + 2, top, 2, BASE_Y - top); R(g, BRASS_DK, x + w - 1, top, 1, BASE_Y - top);
      R(g, BRASS_DK, x + 3, top + 16, Math.max(0, w - 6), 1); R(g, BRASS_DK, x + 3, top + 50, Math.max(0, w - 6), 1);
      for (let yy = top + 24; yy < top + 46; yy += 6) R(g, BRASS_DK, x + Math.floor(w / 2) - 2, yy, 4, 3); // engraved chevrons
    }
  }
  function hallRooms() { // the rooms glimpsed through the open doorways
    const par = 0.9, w = layerW(par, 1), c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1520);
    R(g, '#120e0a', 0, 0, w, H);
    for (let i = 0; i < 6; i++) {
      if (!OPEN[i]) continue;
      const X = PIL0 + BAY / 2 + i * BAY, cx = LX(X, par, 1), x0 = cx - 80, rw = 160;
      const wall = ['#b8a888', '#c8b898', '#7a6048', '#a89070', '#d0c0a0'][i % 5];
      R(g, wall, x0, 70, rw, 100); R(g, Y.shade(wall, 0.8), x0, 150, rw, 20);
      for (let k = 0; k < rw; k += 16) { R(g, '#4a301a', x0 + k, 70, 3, 22); R(g, i === 1 ? '#a83a2a' : '#6a4a2a', x0 + k + 3, 76, 13, 3); R(g, i === 1 ? '#2a6a4a' : '#8a6a3a', x0 + k + 3, 84, 13, 2); } // carved ceiling beams
      R(g, '#3a2614', x0, 90, rw, 3);
      R(g, '#5a3a20', cx - 34, 102, 68, 34); R(g, '#1e2a22', cx - 32, 104, 64, 30); // chalkboard
      for (let k = 0; k < 5; k++) R(g, 'rgba(230,230,220,0.35)', cx - 28 + rnd() * 30, 108 + k * 5, 8 + rnd() * 20, 1);
      R(g, '#5a3a20', cx - 34, 136, 68, 2);
      if (i === 2) { R(g, '#1c2a50', x0 + 8, 98, 16, 34); R(g, '#3a2614', x0 + 15, 98, 2, 34); R(g, '#1c2a50', x0 + rw - 24, 98, 16, 34); R(g, '#3a2614', x0 + rw - 17, 98, 2, 34); }
      else for (const px of [x0 + 10, x0 + rw - 30]) { R(g, '#3a2614', px, 104, 20, 28); R(g, Y.shade(wall, 0.7), px + 2, 106, 16, 24); } // carved panels
      for (let r = 0; r < 3; r++) { // benches and desks in rows, getting nearer
        const by = 146 + r * 9, bh = 4 + r;
        for (let bx = x0 + 6 + r * 4; bx < x0 + rw - 20; bx += 40) { R(g, '#4a2e16', bx, by, 30, bh); R(g, '#6a4422', bx, by, 30, 1); R(g, '#2a1a0c', bx + 2, by + bh, 2, 6); R(g, '#2a1a0c', bx + 26, by + bh, 2, 6); }
      }
      glow(g, cx, 100, 70, 'rgba(255,200,130,0.35)', 0.5);
      R(g, 'rgba(0,0,0,0.3)', x0, 70, rw, 100);
    }
    return c;
  }

  // ================================================================ AREA 3: the upper floor
  const LIFT_UP = [TOP_X + 60, TOP_X + 160], STAIR_X = 3880, CLOSET_X = 4300, WIN0 = 4470, WIN_STEP = 150;
  function upperNear(g, rnd) {
    const x0 = TOP_X, x1 = LEN;
    // the lobby: stone
    stoneTex(g, rnd, x0, 0, 4000 - x0, BASE_Y, '#7e735f');
    for (const x of LIFT_UP) elevator(g, x);
    R(g, '#2a2216', TOP_X + 76, 56, 68, 14); R(g, '#6a5428', TOP_X + 77, 57, 66, 12);
    Y.signText(g, 'ELEVATORS', TOP_X + 77, 57, 66, 12, { face: 'serif', col: '#f0dc98', max: 9 });
    callPanel(g, TOP_X + 110, 120);
    R(g, '#3a3226', TOP_X + 196, 96, 26, 20); R(g, '#d8d0b8', TOP_X + 197, 97, 24, 18);
    Y.signText(g, '36', TOP_X + 197, 97, 24, 18, { face: 'serif', col: '#2a2420', max: 14 });
    // the stair door: oak with wired glass, STAIR sign and the EXIT sign above
    R(g, '#5a4c3a', STAIR_X - 24, 88, 48, BASE_Y - 88); R(g, '#9a8c74', STAIR_X - 22, 90, 44, BASE_Y - 90);
    R(g, OAK, STAIR_X - 18, 96, 36, BASE_Y - 96); R(g, OAK_LT, STAIR_X - 18, 96, 36, 1);
    R(g, '#2a3440', STAIR_X - 10, 104, 20, 22); for (let k = 0; k < 20; k += 4) { R(g, 'rgba(180,190,200,0.35)', STAIR_X - 10 + k, 104, 1, 22); R(g, 'rgba(180,190,200,0.35)', STAIR_X - 10, 104 + k, 20, 1); }
    R(g, '#c8ccd0', STAIR_X - 16, 136, 32, 3);
    R(g, '#1a1a1a', STAIR_X + 26, 112, 27, 10); R(g, '#f0f0e8', STAIR_X + 27, 113, 25, 8);
    Y.signText(g, 'STAIR', STAIR_X + 27, 113, 25, 8, { face: 'small', col: '#1a1a1a', pad: 1 });
    R(g, '#1a1a1a', STAIR_X - 14, 72, 28, 12); EXITS.push({ x: STAIR_X - 13, y: 73, w: 26, h: 10 });
    // the office hallway: cream plaster over dark oak wainscot
    R(g, '#a0927a', 4000, 0, 460, BASE_Y); vgrad(g, 4000, 0, 460, 60, 'rgba(14,10,10,0.7)', 'rgba(14,10,10,0)');
    for (let i = 0; i < 300; i++) R(g, 'rgba(60,50,40,0.12)', 4000 + rnd() * 460, rnd() * BASE_Y, 1, 1);
    R(g, OAK_DK, 4000, 128, 460, 42); for (let x = 4000; x < 4460; x += 24) { R(g, OAK, x + 2, 132, 20, 34); R(g, OAK_DK, x + 4, 134, 16, 30); } R(g, OAK_LT, 4000, 128, 460, 2);
    pier(g, 3996, 10, 0, BASE_Y, '#7e735f'); pier(g, 4456, 14, 0, BASE_Y, '#7e735f');
    for (const [x, lit, num] of [[4060, true, '3604'], [4170, false, '3606']]) { // offices: frosted glass doors
      R(g, '#2a1a0e', x - 20, 92, 40, BASE_Y - 92); R(g, OAK, x - 17, 95, 34, BASE_Y - 95);
      R(g, lit ? '#e8d8a8' : '#5a6070', x - 13, 100, 26, 30); if (lit) glow(g, x, 115, 30, 'rgba(255,220,150,0.4)', 0.5);
      R(g, '#2a1a0e', x - 1, 100, 2, 30);
      R(g, lit ? '#e8d8a8' : '#5a6070', x - 10, 102, 20, 8); // the number is lettered on the glass, across the muntin
      Y.signText(g, num, x - 10, 102, 20, 8, { face: 'small', col: lit ? '#3a3020' : '#1e2028' });
      R(g, BRASS_LT, x + 11, 140, 3, 3);
    }
    R(g, '#5a3a20', 4100, 88, 36, 26); R(g, '#a87a4a', 4102, 90, 32, 22); // a bulletin board with flyers
    for (let k = 0; k < 6; k++) { const c = ['#f4f0e0', '#f0d860', '#a8d0f0', '#f0a0b0', '#c0f0b0'][k % 5]; R(g, c, 4104 + (k % 3) * 10, 92 + Math.floor(k / 3) * 10, 8, 8); R(g, '#c03020', 4107 + (k % 3) * 10, 92 + Math.floor(k / 3) * 10, 1, 1); for (let l = 0; l < 3; l++) R(g, 'rgba(0,0,0,0.3)', 4105 + (k % 3) * 10, 95 + Math.floor(k / 3) * 10 + l * 2, 6, 1); }
    R(g, '#b8bcc0', 4012, 136, 16, 10); R(g, '#d8dce0', 4012, 136, 16, 2); R(g, '#8a8e92', 4016, 146, 8, 24); // a drinking fountain
    // the custodian's closet: door open on shelves of supplies
    R(g, '#2a1a0e', CLOSET_X - 24, 90, 48, BASE_Y - 90);
    R(g, '#1e1812', CLOSET_X - 20, 94, 40, BASE_Y - 94);
    for (const y of [104, 122, 140]) { R(g, '#5a4a36', CLOSET_X - 20, y, 40, 2); for (let k = CLOSET_X - 18; k < CLOSET_X + 16; k += 5 + Math.floor(rnd() * 3)) { const c = ['#3a8ac8', '#e8e0c0', '#c83a3a', '#f0d040', '#5ac05a'][Math.floor(rnd() * 5)]; R(g, c, k, y - 6, 3, 6); R(g, '#e8e8e8', k + 1, y - 7, 1, 1); } }
    for (let k = 0; k < 3; k++) { R(g, '#8a6a3a', CLOSET_X + 8 + k * 4, 104, 1, 64); R(g, '#d8d0b8', CLOSET_X + 6 + k * 4, 160, 5, 8); } // mops
    R(g, '#3a2a18', CLOSET_X - 30, 94, 8, BASE_Y - 94); R(g, '#5a4026', CLOSET_X - 29, 94, 1, BASE_Y - 94); // the door, swung out
    R(g, '#f0c020', CLOSET_X - 20, 80, 40, 10); Y.signText(g, 'CUSTODIAL', CLOSET_X - 20, 80, 40, 10, { face: 'small', col: '#1a1a1a' });
    glow(g, CLOSET_X, 98, 22, 'rgba(255,240,190,0.5)', 0.6); R(g, '#fff8d8', CLOSET_X - 1, 96, 3, 3); // a bare bulb
    cart(g, CLOSET_X - 92, BASE_Y + 12); bucket(g, CLOSET_X + 34, BASE_Y + 12); buffer(g, CLOSET_X + 62, BASE_Y + 10); wetSign(g, CLOSET_X + 118, BASE_Y + 14);
    // the window wall: big Gothic windows over the city (glass cut through to the city layer)
    stoneTex(g, rnd, 4460, 0, x1 - 4460 + W, BASE_Y, '#7a705e');
    vgrad(g, 4460, 0, x1 - 4460 + W, 50, 'rgba(14,10,12,0.75)', 'rgba(14,10,12,0)');
    for (let x = WIN0; x < x1 + 40; x += WIN_STEP) gothicWindow(g, x, 30, 92, 126);
    for (let x = WIN0 + WIN_STEP / 2 + 46; x < x1; x += WIN_STEP) { pier(g, x - 9, 18, 0, BASE_Y, '#7a705e'); sconce(g, x, 102); }
    // ceiling pendant lanterns along the hallway
    for (const x of [3720, 3960, 4220]) { lantern(g, x, 28, 0.7, 0); LANTERNS.push({ x, y: 34, r: 46 }); }
    baseShadow(g, x0, x1, BASE_Y, 0.3);
  }
  function gothicWindow(g, x, top, w, h) { // three lights under a pointed head with tracery circles
    const xr = x + w, ys = top + 46;
    path(g, archOpen(x - 6, xr + 6, ys, 0.75, top + h + 6)); g.fillStyle = '#5a5040'; g.fill();
    path(g, archOpen(x - 3, xr + 3, ys, 0.75, top + h + 3)); g.fillStyle = '#9a8e76'; g.fill();
    cut(g, archOpen(x, xr, ys, 0.75, top + h));
    g.save(); path(g, archOpen(x, xr, ys, 0.75, top + h)); g.clip();
    const lw = w / 3;
    for (let i = 1; i < 3; i++) R(g, '#8a7e68', Math.round(x + i * lw - 2), top, 4, h);
    for (let i = 0; i < 3; i++) { const lx = x + i * lw; line(g, archPts(lx + 2, lx + lw - 2, ys + 10, 0.8), '#8a7e68', 3); }
    g.strokeStyle = '#8a7e68'; g.lineWidth = 3; g.beginPath(); g.arc(x + w / 2, top + 16, 9, 0, 7); g.stroke();
    R(g, '#8a7e68', x, top + 76, w, 3); // transom bar
    for (let yy = top + 6; yy < top + h; yy += 12) R(g, 'rgba(20,24,40,0.55)', x, yy, w, 1); // leading
    for (let i = 0; i < 3; i++) R(g, 'rgba(20,24,40,0.55)', Math.round(x + i * lw + lw / 2), top + 30, 1, h);
    g.restore();
    R(g, '#a89c84', x - 8, top + h + 2, w + 16, 4); R(g, '#5a5040', x - 8, top + h + 6, w + 16, 2); // sill
    R(g, '#3a3830', x + 10, top + h + 12, w - 20, BASE_Y - top - h - 12); for (let k = x + 12; k < xr - 10; k += 4) R(g, '#5a5850', k, top + h + 13, 2, BASE_Y - top - h - 14); // radiator
  }
  function cart(g, x, y) { // a custodian's cart: grey frame, yellow bag, bottles, broom
    R(g, '#2a2c30', x + 4, y - 4, 4, 4); R(g, '#2a2c30', x + 50, y - 4, 4, 4);
    R(g, '#5a5e64', x, y - 34, 60, 30); R(g, '#7a7e84', x, y - 34, 60, 2); R(g, '#3a3e44', x + 2, y - 20, 56, 2);
    R(g, '#e8c020', x + 30, y - 44, 26, 38); R(g, '#c8a010', x + 30, y - 44, 3, 38); R(g, '#f0d850', x + 36, y - 44, 2, 30);
    for (let k = 0; k < 4; k++) R(g, ['#3a8ac8', '#e84a3a', '#5ac05a', '#f0f0e0'][k], x + 4 + k * 6, y - 42, 4, 8);
    R(g, '#8a6a3a', x + 22, y - 70, 1, 50); R(g, '#c8a050', x + 18, y - 22, 9, 4);
    R(g, '#d8d0c0', x + 4, y - 18, 20, 10); R(g, '#b8b0a0', x + 4, y - 18, 20, 2); // rolls
  }
  function bucket(g, x, y) { // a yellow mop bucket with its wringer and mop
    R(g, '#d8b010', x, y - 16, 20, 14); R(g, '#f0d040', x, y - 16, 20, 2); R(g, '#2a2a2a', x + 2, y - 2, 3, 2); R(g, '#2a2a2a', x + 15, y - 2, 3, 2);
    R(g, '#4a4e54', x + 4, y - 24, 12, 8); R(g, '#7a7e84', x + 4, y - 24, 12, 2);
    R(g, '#8a6a3a', x + 12, y - 56, 2, 40);
  }
  function buffer(g, x, y) { // a floor buffer: round housing, long handle
    R(g, '#3a3e44', x - 12, y - 8, 26, 7); R(g, '#6a6e74', x - 12, y - 8, 26, 2); R(g, '#1a1a1a', x - 10, y - 1, 22, 2);
    R(g, '#b02020', x - 4, y - 12, 10, 4);
    g.strokeStyle = '#4a4e54'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 18, y - 48); g.stroke();
    R(g, '#2a2a2a', x + 12, y - 52, 14, 3); R(g, '#1a1a1a', x + 2, y - 4, 2, 0);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 18, y - 46); g.quadraticCurveTo(x + 30, y - 20, x + 40, y - 2); g.stroke(); // the cord
  }
  function wetSign(g, x, y) { // a yellow A-frame CAUTION WET FLOOR sign
    poly(g, '#a88a10', [x - 19, y, x - 17, y - 33, x + 17, y - 33, x + 19, y]);
    poly(g, '#f0d020', [x - 18, y, x - 16, y - 32, x + 16, y - 32, x + 18, y]);
    R(g, '#1a1a1a', x - 16, y - 31, 32, 7); Y.signText(g, 'CAUTION', x - 16, y - 31, 32, 7, { face: 'small', col: '#f0d020', pad: 1, padY: 1 });
    Y.signText(g, 'WET', x - 16, y - 22, 32, 5, { face: 'small', col: '#1a1a1a', pad: 0, padY: 0 });
    Y.signText(g, 'FLOOR', x - 16, y - 15, 32, 5, { face: 'small', col: '#1a1a1a', pad: 0, padY: 0 });
    poly(g, '#1a1a1a', [x - 4, y - 2, x + 4, y - 2, x, y - 8]); R(g, '#f0d020', x, y - 6, 1, 2);
  }
  function cityLayer() { // the city at night far below, seen through the windows
    const par = 0.12, w = layerW(par, 2), c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1530);
    const sg = g.createLinearGradient(0, 0, 0, 120);
    sg.addColorStop(0, '#04061a'); sg.addColorStop(0.6, '#141a3e'); sg.addColorStop(0.85, '#3a2e4e'); sg.addColorStop(1, '#5a3e48');
    g.fillStyle = sg; g.fillRect(0, 0, w, H);
    for (let i = 0; i < 60; i++) { g.globalAlpha = 0.3 + rnd() * 0.6; R(g, '#ffffff', rnd() * w, 20 + rnd() * 60, 1, 1); } g.globalAlpha = 1;
    g.fillStyle = '#f0ecd8'; g.beginPath(); g.arc(w * 0.62, 46, 6, 0, 7); g.fill(); glow(g, w * 0.62, 46, 26, 'rgba(220,230,255,0.3)');
    // far hills with scattered house lights
    g.fillStyle = '#0e0e1c'; g.beginPath(); g.moveTo(0, 170);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, 104 + Math.sin(x * 0.02) * 5 + Math.sin(x * 0.053) * 3);
    g.lineTo(w, 170); g.fill();
    for (let i = 0; i < 160; i++) { const x = rnd() * w; R(g, rnd() < 0.7 ? '#e8b060' : '#f0e8c8', x, 108 + Math.sin(x * 0.02) * 5 + rnd() * 14, 1, 1); }
    // a far cluster of towers downtown, with blinking beacons (anim)
    for (let i = 0; i < 9; i++) {
      const bx = 30 + i * 9 + rnd() * 4, bw = 6 + Math.floor(rnd() * 5), bh = 14 + Math.floor(rnd() * 22);
      R(g, '#141626', bx, 108 - bh, bw, bh + 6);
      for (let yy = 110 - bh; yy < 112; yy += 3) for (let xx = bx + 1; xx < bx + bw - 1; xx += 2) if (rnd() < 0.45) R(g, rnd() < 0.8 ? '#e8d090' : '#c8d8f0', xx, yy, 1, 1);
    }
    // the river, dark with light streaks
    R(g, '#0a0c18', 0, 116, w, 6); for (let i = 0; i < 40; i++) R(g, 'rgba(240,190,110,0.5)', rnd() * w, 117 + rnd() * 4, 2 + rnd() * 4, 1);
    // the neighborhood right below: rooftops, streetlights in rows, a few lit windows
    R(g, '#0c0c16', 0, 122, w, 60);
    for (let r = 0; r < 5; r++) {
      const y = 126 + r * 8 + r * r;
      for (let x = rnd() * 12; x < w; x += 10 + r * 3 + rnd() * 6) R(g, r % 2 ? '#ffb050' : '#f8d080', x, y, 1 + (r > 2 ? 1 : 0), 1);
      for (let x = rnd() * 20; x < w; x += 18 + rnd() * 20) { const bw = 6 + r * 2, bh = 3 + r; R(g, '#161826', x, y - bh - 1, bw, bh); if (rnd() < 0.5) R(g, '#e8c070', x + 2, y - bh + 1, 1 + (r > 2 ? 1 : 0), 1); }
    }
    for (let i = 0; i < 3; i++) { const y = 128 + i * 12; g.globalAlpha = 0.6; R(g, '#ffd080', 0, y, w, 1); g.globalAlpha = 1; } // long avenues
    return c;
  }
  function cityAnim(g, lx, t) {
    const w = layerW(0.12, 2);
    for (let i = 0; i < 4; i++) if (Math.floor(t / 40 + i) % 3 === 0) R(g, '#ff3020', lx + 36 + i * 18, 78 + (i % 2) * 6, 1, 1); // tower beacons
    const px = lx + ((t * 0.15) % (w + 60)) - 30; // a plane crossing, blinking
    if (Math.floor(t / 12) % 2) R(g, '#ff5040', Math.round(px), 34, 1, 1); R(g, '#f0f0f0', Math.round(px) - 2, 34, 1, 1);
    const cx = lx + ((t * 0.3) % w); R(g, '#fff0c0', Math.round(cx), 128, 1, 1); R(g, '#ff4030', Math.round(lx + w - (t * 0.25) % w), 140, 1, 1); // cars on the avenues
  }

  // ================================================================ the near plane, all three rooms
  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    // floors first, so furniture standing at the back of the floor overlaps them
    floor(g, Y.rng(1512), 0, C_END, BASE_Y, ['#6a6254', '#766c5c', '#3e382e'], { ratio: 3.4, sheen: true });
    floor(g, Y.rng(1522), HALL_X, H_END, BASE_Y, ['#72665a', '#72665a', '#40372c'], { ratio: 2.6, sheen: true });
    R(g, '#5a2a22', HALL_X, 196, H_END - HALL_X, 26); R(g, '#7a3a2c', HALL_X, 198, H_END - HALL_X, 1); R(g, '#7a3a2c', HALL_X, 219, H_END - HALL_X, 1); // a long runner
    for (let x = HALL_X; x < H_END; x += 8) R(g, '#4a221a', x, 202, 4, 1);
    floor(g, Y.rng(1532), TOP_X, LEN + W, BASE_Y, ['#5c5a50', '#4c4a42', '#3a3830'], { ratio: 1.6, checker: true, sheen: true });
    for (let x = WIN0; x < LEN + 40; x += WIN_STEP) for (let k = 0; k < 3; k++) { // the waxed floor reflects the windows
      const rx = Math.round(x + 4 + k * 30.7);
      vgrad(g, rx, BASE_Y + 2, 24, 56, 'rgba(110,140,210,0.16)', 'rgba(110,140,210,0)');
      vgrad(g, rx + 8, BASE_Y + 4, 2, 30, 'rgba(255,220,160,0.14)', 'rgba(255,220,160,0)');
    }
    pool(g, CLOSET_X + 150, 214, 50, 10, 'rgba(180,200,255,0.6)', 0.28); // the wet patch
    commonsNear(g, Y.rng(1511));
    for (const L of LANTERNS) if (!L.fire && L.x < C_END) pool(g, L.x, 214, 70, 22, 'rgba(255,180,100,0.7)', 0.35);
    pool(g, FIRE_X, 184, 64, 16, 'rgba(255,140,60,0.8)', 0.45);
    corridorNear(g, Y.rng(1521));
    for (const s of SCONCES) if (s.x > HALL_X && s.x < H_END) pool(g, s.x, 190, 50, 12, 'rgba(255,180,100,0.7)', 0.3);
    upperNear(g, Y.rng(1531));
    for (const s of SCONCES) if (s.x > TOP_X) pool(g, s.x, 190, 46, 10, 'rgba(255,180,100,0.7)', 0.25);
    // the gaps between rooms are dark
    for (const [a, b] of [[C_END, HALL_X], [H_END, TOP_X]]) R(g, '#050406', a, 0, b - a, H);
    return c;
  }

  // ---------------------------------------------------------------- moving bits
  const lift = { k: 0 };
  function flick(t, s) { return 0.8 + 0.12 * Math.sin(t * 0.23 + s) + 0.08 * Math.sin(t * 0.61 + s * 3); }
  function anim(g, cx, t, G) {
    const a = areaOf(cx);
    for (const L of LANTERNS) {
      const sx = L.x - cx; if (sx < -80 || sx > W + 80) continue;
      if (L.fire) continue;
      glow(g, sx, L.y, L.r, 'rgba(255,190,110,0.5)', 0.42 * flick(t, L.x));
    }
    for (const s of SCONCES) { const sx = s.x - cx; if (sx < -30 || sx > W + 30) continue; R(g, flick(t, s.x) > 0.84 ? '#fff4d0' : '#ffe2a0', sx - 1, s.y - 2, 3, 4); glow(g, sx, s.y, 18, 'rgba(255,200,120,0.6)', 0.35 * flick(t, s.x)); }
    if (a === 0) {
      for (const m of MOTES) { // dust drifting down through the lantern light
        const ph = ((t * 0.12 + m.s * 7) % 90), sx = Math.round(m.x - cx + Math.sin(t * 0.02 + m.s) * 4), sy = Math.round(m.y - 20 + ph);
        if (sx < 0 || sx > W) continue;
        g.globalAlpha = 0.5 * Math.sin(ph / 90 * Math.PI); R(g, '#fff0c8', sx, sy, 1, 1); g.globalAlpha = 1;
      }
      const fx = FIRE.x - cx; // the fire
      if (fx > -80 && fx < W + 80) {
        for (let i = 0; i < 6; i++) {
          const h = 6 + 5 * Math.abs(Math.sin(t * 0.18 + i * 1.7)) + 3 * Math.sin(t * 0.47 + i), x = fx - 15 + i * 6;
          poly(g, i % 2 ? '#ff8a20' : '#ffb030', [x - 3, FIRE.y, x + 3, FIRE.y, x + Math.sin(t * 0.3 + i) * 1.5, FIRE.y - h]);
          poly(g, '#ffe080', [x - 1, FIRE.y, x + 1, FIRE.y, x, FIRE.y - h * 0.5]);
        }
        glow(g, fx, FIRE.y - 6, 54, 'rgba(255,140,50,0.6)', 0.4 * flick(t, 9));
      }
      // the doorway opens when Stosh walks through (or someone comes out)
      const T = G && G.trans, open = (T && G.areaI === 0 && (T.phase === 0 ? clamp01((T.t - 14) / 10) : T.phase === 1 ? 1 : 0)) || (G && G.areaI === 0 && G.doorOpenT > 0 ? clamp01(G.doorOpenT / 10) : 0);
      if (open > 0) {
        const dl = DOOR0 - 20 - cx, dr = DOOR0 + 20 - cx;
        g.save(); path(g, archOpen(dl, dr, 118, 0.8, BASE_Y)); g.clip();
        R(g, '#3a2614', dl, 80, 40, 90); vgrad(g, dl, 80, 40, 90, 'rgba(255,200,130,0.3)', 'rgba(255,200,130,0.6)');
        const lw = Math.round(20 * (1 - open)) + 3;
        R(g, OAK, dl, 80, lw, 90); R(g, OAK, dr - lw, 80, lw, 90); R(g, OAK_DK, dl + lw - 1, 80, 1, 90); R(g, OAK_DK, dr - lw, 80, 1, 90);
        g.restore();
      }
    }
    for (const sc of SCREENS) { const sx = sc.x - cx; if (sx < -10 || sx > W + 10) continue; if ((Math.floor(t / 50) + sc.x) % 7 === 0) R(g, '#9ac0f0', sx - 3, sc.y - 2, 6, 5); } // a screen wakes up
    // elevators: dial needles, and doors that open when you ride
    const T = G && G.trans;
    let k1 = 0, k3 = 0;
    if (T && G.areaI === 1) k1 = T.phase === 0 ? clamp01((T.t - 14) / 16) : T.phase === 1 ? 1 : 0;
    else if (G && G.areaI === 1 && G.doorOpenT > 0) k1 = clamp01(G.doorOpenT / 10);
    if (T && G.areaI === 2) k3 = T.phase === 2 ? 1 : T.phase === 3 ? clamp01((46 - T.t) / 14) : 0;
    else if (G && G.areaI === 2 && G.doorOpenT > 0) k3 = clamp01(G.doorOpenT / 10);
    lift.k = k1 || k3;
    if (k1 > 0) elevatorDoors(g, DOOR1 - 20 - cx, DOOR1 + 20 - cx, 100, k1);
    if (k3 > 0) elevatorDoors(g, LIFT_UP[0] - 20 - cx, LIFT_UP[0] + 20 - cx, 100, k3);
    for (const d of DIALS) {
      const sx = d.x - cx; if (sx < -20 || sx > W + 20) continue;
      let f = 0.5 + 0.45 * Math.sin(t * 0.004 + d.x);
      if (d.door === DOOR1 && k1 > 0) f = 0.02; if (d.door === LIFT_UP[0] && k3 > 0) f = 0.9;
      const ang = Math.PI + f * Math.PI;
      g.strokeStyle = '#2a1a0a'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx + 0.5, d.y); g.lineTo(sx + 0.5 + Math.cos(ang) * 8, d.y + Math.sin(ang) * 8); g.stroke();
      R(g, BRASS_DK, sx - 1, d.y - 1, 3, 2);
    }
    for (const e of EXITS) { // the EXIT sign has a bad tube
      const sx = e.x - cx; if (sx < -40 || sx > W + 10) continue;
      const on = !(Math.floor(t / 4) % 37 === 3 || Math.floor(t / 4) % 37 === 5 || Math.floor(t / 90) % 5 === 2 && Math.floor(t / 6) % 2);
      R(g, on ? '#3a1010' : '#1a0808', sx, e.y, e.w, e.h);
      Y.signText(g, 'EXIT', sx, e.y, e.w, e.h, { face: 'pixel', col: on ? '#ff4030' : '#5a2018', pad: 1 });
      if (on) glow(g, sx + e.w / 2, e.y + 5, 22, 'rgba(255,60,40,0.4)', 0.5);
    }
  }
  function fore(g, cx, t) {
    const a = areaOf(cx);
    if (a < 2) { // lantern chains hanging close to the camera, silhouettes at the top of the frame
      for (let X = a === 0 ? 240 : HALL_X + 330, i = 0; X < (a === 0 ? C_END : H_END); X += 620, i++) {
        const sx = Math.round((X - cx) * 1.25 - 60); if (sx < -20 || sx > W + 20) continue;
        for (let y = 0; y < 16; y += 3) R(g, '#0a0806', sx, y, 2, 2);
        poly(g, '#0a0806', [sx - 7, 22, sx + 9, 22, sx + 1, 15]); R(g, '#0a0806', sx - 5, 22, 13, 6);
        R(g, '#ffc070', sx - 3, 24, 9, 2);
      }
    }
    if (a === 0) for (const X of [760, 1560]) { // the edge of a nearer pier drifting past
      const sx = Math.round((X - cx) * 1.45 - 180); if (sx < -14 || sx > W + 2) continue;
      R(g, '#1a1612', sx, 0, 7, H); R(g, '#3a3126', sx + 6, 0, 1, H);
    }
  }

  // ---------------------------------------------------------------- the theme
  function make() {
    LANTERNS.length = SCONCES.length = MOTES.length = EXITS.length = DIALS.length = SCREENS.length = DOORS.length = 0;
    const near = buildNear();
    const BACK = [
      [{ c: commonsFar(), par: 0.45 }, { c: commonsMid(), par: 0.72, anim: commonsMidAnim }],
      [{ c: hallRooms(), par: 0.9 }],
      [{ c: cityLayer(), par: 0.12, anim: cityAnim }],
    ];
    const bg = new Y.ParallaxBG({
      layers: [], near, anim, fore,
      grade: makeGrade({ top: 'rgba(30,40,90,0.16)', bottom: 'rgba(10,6,4,0.18)', vig: 'rgba(0,0,10,0.38)' }),
    });
    // each room has its own back layers, scrolled from that room's left edge
    const base = bg.drawLayers;
    bg.drawLayers = function (g, camX, t, G, sg) {
      const a = areaOf(camX), c0 = CAM[a][0];
      R(g, '#050406', 0, 0, W, H);
      for (const L of BACK[a]) { const lx = -Math.round((camX - c0) * L.par); g.drawImage(L.c, lx, 0); if (L.anim) L.anim(g, lx, t); }
      base.call(this, g, camX, t, G, sg);
    };
    return bg;
  }
  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.cathedral = make;
  Y.CATHEDRAL_GEO = { LEN, C_END, DOOR0, HALL_X, H_END, DOOR1, TOP_X };
})(window.Y);
