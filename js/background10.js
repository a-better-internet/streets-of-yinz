'use strict';
// Stage 10 — Construction Junction, inside the salvage warehouse on a Saturday afternoon.
// Orange-and-blue pallet racking under the roof trusses, skylight sunbeams full of
// sawdust, aisle after aisle: doors, windows and stained glass, plumbing (a whole
// pegboard of toilet seats), lighting, the lumber racks, cabinets and appliances,
// a ramp up to the back half, and the loading dock where Demo Dom works.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, grime, makeGrade, BASE_Y, hillCanvas, hillBase, hillBand, SLOPE_EXT } = Y.BGU;
  const PAR_BACK = 0.82;
  // the forklift ramp (stage slope run 3760-3980) climbs to the raised back half. Its deck starts a
  // little before the ramp: a concrete dock edge with a hazard nosing and a rail (SL10)
  const DECK_X0 = 3654, RAMP0 = 3760, RAMP1 = 3980;
  let HILL = null;
  const S = { doors: 420, windows: 1260, plumbing: 1860, lighting: 2760, lumber: 3360, cabinets: 3980, dock: 4600 };
  const BLUE = '#2a5aa8', BLUE_D = '#1a3a78', ORANGE = '#e8780c', ORANGE_D = '#a85008';
  const WOODS = ['#a8743a', '#c89050', '#8a5a28', '#d8b078', '#6a4220', '#b88a58'];
  const PAINTS = ['#e8e0d0', '#2a4a6a', '#8a2a2a', '#3a6a4a', '#e0c060', '#f4f4f0', '#5a3a2a', '#9ab0c0'];

  // ---------------------------------------------------------------- the roof and the back wall
  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, BASE_Y); gr.addColorStop(0, '#1e2228'); gr.addColorStop(1, '#3a3e42');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    return c;
  }
  function buildBack() {
    const w = Math.ceil(W + LEN * PAR_BACK) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    // roof deck: corrugated steel ribs
    R(g, '#4a4e54', 0, 0, w, 30); for (let x = 0; x < w; x += 4) R(g, '#3e4248', x, 0, 2, 30);
    // skylights
    for (let x = 120; x < w; x += 330) {
      R(g, '#2a2e34', x - 2, 0, 74, 12); const sk = g.createLinearGradient(0, 0, 0, 10); sk.addColorStop(0, '#fffbe8'); sk.addColorStop(1, '#e8f0ff');
      g.fillStyle = sk; g.fillRect(x, 0, 70, 10); for (let k = 0; k < 70; k += 14) R(g, '#9aa0a8', x + k, 0, 1, 10);
      glow(g, x + 35, 10, 60, 'rgba(255,250,220,0.35)');
    }
    // the long girder truss, joists butting into it; level, and kept below the HUD (y 31 on) at every camera height
    R(g, '#3e4248', 0, 30, w, 1); R(g, '#5a5e64', 0, 31, w, 3); R(g, '#7a7e84', 0, 31, w, 1); R(g, '#5a5e64', 0, 45, w, 3);
    g.strokeStyle = '#5a5e64'; g.lineWidth = 2; g.beginPath();
    for (let x = 0; x < w; x += 16) { g.moveTo(x, 34); g.lineTo(x + 8, 45); g.lineTo(x + 16, 34); }
    g.stroke();
    for (let x = 0; x < w; x += 48) { R(g, '#4a4e54', x, 33, 3, 13); R(g, '#6a6e74', x, 33, 1, 13); }
    // sprinkler main and conduit
    R(g, '#c02020', 0, 51, w, 2); for (let x = 30; x < w; x += 96) { R(g, '#c02020', x, 51, 1, 5); R(g, '#c8a040', x - 1, 56, 3, 2); }
    R(g, '#7a7e84', 0, 58, w, 1);
    // painted concrete-block back wall with a safety stripe
    R(g, '#b8b4a8', 0, 60, w, BASE_Y - 60);
    for (let y = 60; y < BASE_Y; y += 8) { R(g, '#a8a498', 0, y, w, 1); for (let x = ((y / 8) % 2) * 12; x < w; x += 24) R(g, '#a8a498', x, y, 1, 8); }
    R(g, '#2a5aa8', 0, 118, w, 4); R(g, '#e0c020', 0, BASE_Y - 10, w, 10);
    for (let x = 0; x < w; x += 20) poly(g, '#1a1a1a', [x, BASE_Y - 10, x + 8, BASE_Y - 10, x + 2, BASE_Y, x - 6, BASE_Y]);
    grime(g, 0, 60, w, BASE_Y - 60, 0.18);
    // the floor runs on under the wall's foot (seen when the camera climbs the ramp, D41)
    R(g, '#7a7a74', 0, BASE_Y, w, H - BASE_Y); R(g, '#5a5a56', 0, BASE_Y, w, 2);
    // spiral duct running under the roof deck, on hangers
    const dg = g.createLinearGradient(0, 14, 0, 26); dg.addColorStop(0, '#6a6e74'); dg.addColorStop(0.35, '#c8ccd2'); dg.addColorStop(1, '#5a5e64');
    g.fillStyle = dg; g.fillRect(0, 14, w, 12); for (let x = 0; x < w; x += 10) R(g, 'rgba(40,44,50,0.35)', x, 14, 1, 12); for (let x = 0; x < w; x += 120) { R(g, '#3a3e44', x, 0, 1, 14); R(g, '#3a3e44', x - 2, 12, 5, 2); }
    // painted wall graphics and the usual warehouse fittings. The racks (near layer) hide most
    // of the wall, so each is placed where a gap between racks shows it as the camera passes,
    // clear of the high windows (drawn last). Positions are fixed, not seeded: the sign audit
    // checks each one against the racks.
    const STENCILS = [[970, 'DIG THROUGH IT', '#8a3a06', 'tall'], [1500, 'REUSE', '#2a5aa8', 'tall'], [3720, 'SAVE IT FROM THE LANDFILL', '#3a6a4a', 'black'], [4120, 'NO REFUNDS NO KIDDING', '#8a2a2a', 'black']];
    for (const [x, txt, col, face] of STENCILS) { // stencilled straight onto the block, high up, sized to the words
      g.globalAlpha = 0.75; Y.signText(g, txt, x, 64, Y.signMeasure(txt, face).w + 16, 16, { face, col, max: 12 }); g.globalAlpha = 1;
    }
    const FITTINGS = [[440, 0], [863, 0], [1261, 0], [1543, 2], [2001, 1], [2401, 2], [2742, 0], [3280, 2], [3470, 1], [3830, 3]];
    for (const [x, k] of FITTINGS) {
      if (k === 0) { R(g, '#8a8e94', x, 126, 22, 30); R(g, '#6a6e74', x + 2, 128, 18, 26); R(g, '#e0c020', x + 7, 132, 8, 6); R(g, '#5a5e64', x + 10, 90, 2, 36); R(g, '#6a6e74', x + 7, 86, 8, 5); } // electrical panel, conduit to a junction box (under the stencils)
      else if (k === 1) { R(g, '#c02020', x, 140, 6, 16); R(g, '#1a1a1a', x + 1, 137, 4, 3); R(g, '#c02020', x - 7, 124, 20, 10); Y.signText(g, 'FIRE', x - 7, 124, 20, 10, { face: 'small', col: '#ffffff' }); }
      else if (k === 2) { R(g, '#1a3a1a', x, 90, 26, 10); Y.signText(g, 'EXIT', x, 90, 26, 10, { face: 'mono', col: '#60ff80' }); glow(g, x + 13, 95, 20, 'rgba(80,255,120,0.25)'); } // below the stencils and the high windows
      else { R(g, '#5a5e64', x - 1, 121, 54, 31); R(g, '#f4f0e0', x, 122, 52, 29); R(g, '#c02020', x, 122, 52, 9); Y.signText(g, 'SAFETY FIRST', x, 122, 52, 9, { face: 'small', col: '#ffffff' }); Y.signText(g, 'DAYS SINCE', x, 133, 52, 8, { face: 'small', col: '#1a1a1a' }); Y.signText(g, 'LAST DROP: 0', x, 141, 52, 8, { face: 'small', col: '#1a1a1a' }); }
    }
    // high windows in the back wall, light leaking in
    for (let x = 260; x < w; x += 520) { R(g, '#6a6e74', x - 2, 64, 84, 22); R(g, '#e8f0f8', x, 66, 80, 18); for (let k = 0; k < 80; k += 10) R(g, '#8a8e96', x + k, 66, 1, 18); R(g, '#8a8e96', x, 75, 80, 1); }
    return c;
  }

  // ---------------------------------------------------------------- racking & the things on it
  // pallet rack: blue uprights, orange beams; fill(level, x, top, w) stocks each shelf
  function rack(g, rnd, x, w, fill, ys) {
    const top = 62;
    const beams = (ys || [24, 54, 84]).map((d) => top + d);
    const lv = [top].concat(beams.map((y) => y + 4));
    beams.forEach((y, i) => fill(i, x + 4, lv[i], w - 8, y - lv[i]));
    fill(beams.length, x + 4, lv[lv.length - 1], w - 8, BASE_Y - lv[lv.length - 1]);
    for (const ux of [x, x + w - 4]) {
      R(g, BLUE_D, ux, top - 4, 4, BASE_Y - top + 4); R(g, BLUE, ux, top - 4, 3, BASE_Y - top + 4);
      for (let y = top; y < BASE_Y; y += 5) R(g, BLUE_D, ux + 1, y, 1, 2);
      R(g, '#1a1a1a', ux - 1, BASE_Y - 2, 6, 2);
    }
    for (const y of beams) { R(g, ORANGE_D, x, y, w, 4); R(g, ORANGE, x, y, w, 3); R(g, '#ffb050', x, y, w, 1); }
    R(g, '#e0c020', x - 1, BASE_Y - 14, 6, 12); R(g, '#e0c020', x + w - 5, BASE_Y - 14, 6, 12); // post protectors
  }
  function tag(g, x, y, txt, col) { const w = Math.max(15, Y.signMeasure(txt, 'small').w + 4); R(g, '#1a1a1a', x - 1, y - 1, w + 2, 9); R(g, col || '#f4f0e0', x, y, w, 7); Y.signText(g, txt, x, y, w, 7, { face: 'small', col: '#c01818', pad: 2, padY: 1 }); }
  function doorFace(g, rnd, x, y, w, h, kind) {
    const col = kind === 'wood' ? WOODS[Math.floor(rnd() * WOODS.length)] : PAINTS[Math.floor(rnd() * PAINTS.length)];
    R(g, '#1a1410', x - 1, y - 1, w + 2, h + 1); R(g, col, x, y, w, h);
    const d = Y.shade(col, 0.82), l = Y.shade(col, 1.12);
    if (kind === 'glass') { // french door
      for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { const gx = x + 3 + k * ((w - 6) / 2), gy = y + 3 + r * ((h - 10) / 4); R(g, '#9ac0d8', gx, gy, (w - 6) / 2 - 1, (h - 10) / 4 - 1); R(g, 'rgba(255,255,255,0.4)', gx + 1, gy + 1, 2, 1); }
    } else if (kind === 'screen') {
      R(g, '#5a6a6a', x + 3, y + 3, w - 6, h * 0.45); R(g, '#5a6a6a', x + 3, y + h * 0.55, w - 6, h * 0.4); R(g, l, x + 3, y + h * 0.48, w - 6, 2);
    } else { // six-panel
      const pw = (w - 8) / 2;
      for (const [py, ph] of [[0.06, 0.18], [0.3, 0.34], [0.7, 0.24]]) for (let k = 0; k < 2; k++) {
        const px = x + 3 + k * (pw + 2); R(g, d, px, y + h * py, pw, h * ph); R(g, l, px, y + h * py, pw, 1); R(g, l, px, y + h * py, 1, h * ph);
      }
    }
    R(g, '#d8b040', x + w - 4, y + h * 0.52, 2, 2); R(g, 'rgba(0,0,0,0.12)', x, y, 2, h);
  }
  function sash(g, x, y, w, h, frame) {
    R(g, '#1a1a1a', x - 1, y - 1, w + 2, h + 2); R(g, frame, x, y, w, h);
    const gl = g.createLinearGradient(x, y, x + w, y + h); gl.addColorStop(0, '#a8c8e0'); gl.addColorStop(0.5, '#e8f4ff'); gl.addColorStop(1, '#88a8c0');
    const cw = (w - 4) / 3, ch = (h - 4) / 2;
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { g.fillStyle = gl; g.fillRect(x + 2 + k * cw, y + 2 + r * ch, cw - 1, ch - 1); }
  }
  function stained(g, rnd, x, y, w, h) {
    R(g, '#2a2420', x - 2, y - 2, w + 4, h + 4); R(g, '#5a4a3a', x - 1, y - 1, w + 2, h + 2);
    const cols = ['#c02030', '#e0a020', '#2a6ac0', '#3a9a4a', '#8a3aa0', '#f0e0a0', '#e06020'];
    for (let yy = 0; yy < h; yy += 4) for (let xx = 0; xx < w; xx += 4) R(g, cols[Math.floor(rnd() * cols.length)], x + xx, y + yy, Math.min(4, w - xx), Math.min(4, h - yy));
    // a rose window motif: rings of lead
    g.strokeStyle = '#2a2420'; g.lineWidth = 1;
    for (let yy = 4; yy < h; yy += 4) { g.beginPath(); g.moveTo(x, y + yy + 0.5); g.lineTo(x + w, y + yy + 0.5); g.stroke(); }
    for (let xx = 4; xx < w; xx += 4) { g.beginPath(); g.moveTo(x + xx + 0.5, y); g.lineTo(x + xx + 0.5, y + h); g.stroke(); }
    g.beginPath(); g.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.32, 0, 7); g.stroke();
    glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.8, 'rgba(255,220,160,0.18)');
  }
  function toilet(g, x, y, col) { // side-on, tank at the back, sitting on y
    const d = Y.shade(col, 0.8);
    R(g, '#2a2a2a', x - 1, y - 21, 9, 12); R(g, col, x, y - 20, 7, 10); R(g, Y.shade(col, 1.1), x + 1, y - 19, 2, 8);
    R(g, '#2a2a2a', x + 5, y - 12, 12, 5); R(g, col, x + 6, y - 11, 10, 3); R(g, d, x + 6, y - 9, 10, 1);
    R(g, col, x + 7, y - 8, 6, 8); R(g, d, x + 7, y - 2, 6, 2);
  }
  function seat(g, x, y, col) { // hanging toilet seat (front view)
    g.fillStyle = col; g.beginPath(); g.ellipse(x, y, 5, 7, 0, 0, 7); g.fill();
    g.fillStyle = '#7a5a34'; g.beginPath(); g.ellipse(x, y + 0.5, 2.6, 4.4, 0, 0, 7); g.fill();
    R(g, Y.shade(col, 0.75), x - 4, y - 8, 8, 2);
  }
  function tub(g, x, y, col) { // clawfoot tub on the floor
    R(g, '#1a1a1a', x - 1, y - 15, 44, 11); g.fillStyle = '#f0ece4'; g.beginPath(); g.ellipse(x + 21, y - 12, 22, 4, 0, 0, 7); g.fill();
    R(g, col, x, y - 13, 42, 9); R(g, Y.shade(col, 1.15), x + 2, y - 12, 38, 1); R(g, Y.shade(col, 0.8), x + 4, y - 5, 34, 1);
    for (const fx of [x + 4, x + 36]) { R(g, '#c8a040', fx, y - 5, 3, 5); R(g, '#c8a040', fx - 1, y - 1, 5, 1); }
    R(g, '#c8ccd2', x + 38, y - 20, 2, 7); R(g, '#c8ccd2', x + 34, y - 20, 5, 2);
  }
  function sink(g, x, y) { R(g, '#2a2a2a', x - 1, y - 11, 18, 7); R(g, '#f0ece4', x, y - 10, 16, 5); R(g, '#c8c4bc', x + 2, y - 10, 12, 1); R(g, '#f0ece4', x + 5, y - 5, 6, 5); R(g, '#c8ccd2', x + 7, y - 14, 2, 4); }
  function fridge(g, x, y, col, tall) {
    const h = tall ? 48 : 34;
    R(g, '#1a1a1a', x - 1, y - h - 1, 24, h + 1); R(g, col, x, y - h, 22, h); R(g, Y.shade(col, 1.1), x + 1, y - h + 1, 3, h - 2);
    if (tall) R(g, Y.shade(col, 0.8), x, y - h + 18, 22, 1);
    R(g, '#c8ccd2', x + 18, y - h + 6, 2, 8); if (tall) R(g, '#c8ccd2', x + 18, y - h + 22, 2, 12);
  }
  function stove(g, x, y, col) {
    R(g, '#1a1a1a', x - 1, y - 30, 26, 30); R(g, col, x, y - 29, 24, 29); R(g, '#2a2a2a', x + 2, y - 18, 20, 12); R(g, '#5a5a5a', x + 3, y - 17, 18, 2);
    R(g, col, x, y - 36, 24, 6); R(g, '#2a2a2a', x, y - 31, 24, 2); for (let k = 0; k < 4; k++) R(g, '#1a1a1a', x + 3 + k * 5, y - 28, 3, 2);
  }
  function cabinet(g, rnd, x, y, w, h) {
    const col = WOODS[Math.floor(rnd() * WOODS.length)];
    R(g, '#1a1410', x - 1, y - h - 1, w + 2, h + 1); R(g, col, x, y - h, w, h);
    const n = w > 24 ? 2 : 1, dw = (w - 2 - n) / n;
    for (let k = 0; k < n; k++) { R(g, Y.shade(col, 0.85), x + 1 + k * (dw + 1), y - h + 2, dw, h - 4); R(g, Y.shade(col, 1.12), x + 2 + k * (dw + 1), y - h + 3, dw - 2, 1); R(g, '#d8c070', x + (k ? 3 + k * (dw + 1) : dw - 2), y - h + 5, 1, 3); }
  }
  function chandelier(g, x, y, col) {
    R(g, '#3a3a3a', x, 0, 1, y);
    R(g, col, x - 1, y, 3, 6); R(g, col, x - 12, y + 6, 25, 2);
    for (const k of [-12, -6, 0, 6, 12]) { R(g, col, x + k, y + 3, 1, 3); R(g, '#fff4d0', x + k - 1, y + 1, 3, 3); }
    for (const k of [-9, -3, 3, 9]) R(g, '#e0f0ff', x + k, y + 9, 1, 4);
    glow(g, x, y + 4, 26, 'rgba(255,230,170,0.35)');
  }
  function lampShade(g, x, y, col) { poly(g, col, [x - 6, y - 4, x + 6, y - 4, x + 4, y - 12, x - 4, y - 12]); R(g, '#c8a040', x - 1, y - 4, 2, 4); R(g, '#c8a040', x - 3, y, 6, 1); }
  function boards(g, rnd, x, y, w, h) { // stacked lumber, ends flush, grain lines
    for (let yy = y + h - 4; yy > y; yy -= 4) {
      const lx = x + Math.floor(rnd() * 10), lw = w - Math.floor(rnd() * 20);
      R(g, '#3a2414', lx, yy, lw, 4); R(g, WOODS[Math.floor(rnd() * 4)], lx, yy, lw, 3);
      for (let k = 0; k < lw; k += 14 + Math.floor(rnd() * 20)) R(g, 'rgba(90,50,20,0.4)', lx + k, yy + 1, 6, 1);
    }
  }
  function hangSign(g, x, y, w, h, txt, o) {
    R(g, '#3a3a3a', x + 6, y - 10, 1, 10); R(g, '#3a3a3a', x + w - 7, y - 10, 1, 10);
    R(g, '#1a1a1a', x - 1, y - 1, w + 2, h + 2); R(g, o.bg, x, y, w, h);
    Y.signText(g, txt, x, y, w, h, Object.assign({ pad: 4 }, o));
  }

  function radiator(g, x, y, n, col) { // cast iron, column by column
    const h = 26, d = Y.shade(col, 0.7), l = Y.shade(col, 1.25);
    R(g, '#1a1a1a', x - 1, y - h - 1, n * 4 + 2, h + 1);
    for (let k = 0; k < n; k++) { R(g, col, x + k * 4, y - h, 3, h - 3); R(g, l, x + k * 4, y - h, 1, h - 3); R(g, d, x + k * 4 + 2, y - h + 2, 1, h - 6); R(g, d, x + k * 4, y - h + 8, 3, 1); }
    R(g, d, x, y - 4, n * 4, 2); R(g, col, x + 1, y - 3, 2, 3); R(g, col, x + n * 4 - 3, y - 3, 2, 3); R(g, '#c8a040', x + n * 4 - 2, y - h + 2, 3, 3);
  }
  function pipeRack(g, rnd, x, w) { // copper, black iron and PVC lengths on cantilever arms
    R(g, BLUE_D, x, 72, 6, BASE_Y - 72 - 32); R(g, BLUE, x, 72, 4, BASE_Y - 72 - 32); R(g, BLUE_D, x + w - 6, 72, 6, BASE_Y - 104); R(g, BLUE, x + w - 6, 72, 4, BASE_Y - 104);
    const COL = [['#c87a3a', '#e8a060'], ['#2a2a2a', '#5a5a5a'], ['#f0f0ec', '#ffffff'], ['#8a8e94', '#c8ccd2']];
    for (const [y, ci] of [[90, 0], [106, 2], [122, 1], [138, 3]]) {
      R(g, ORANGE_D, x, y, w, 3); R(g, ORANGE, x, y, w, 2);
      for (let r = 0; r < 4; r++) { let px = x + 4 + rnd() * 10; while (px < x + w - 14) { const [c0, c1] = COL[(ci + (rnd() < 0.2 ? 1 : 0)) % 4], len = Math.min(x + w - 4 - px, 24 + rnd() * 90); R(g, '#1a1a1a', px, y - 4 - r * 3, len, 3); R(g, c0, px, y - 4 - r * 3, len - 1, 2); R(g, c1, px, y - 4 - r * 3, len - 1, 1); R(g, Y.shade(c0, 0.6), px + len - 2, y - 4 - r * 3, 1, 2); px += len + 2 + rnd() * 8; } }
    }
    tag(g, x + 20, 80, 'CU'); tag(g, x + w - 40, 112, 'PVC');
  }
  function slatWall(g, x, y, w, h, col) { R(g, '#1a1410', x - 2, y - 2, w + 4, h + 4); R(g, col, x, y, w, h); for (let yy = y + 6; yy < y + h; yy += 7) { R(g, Y.shade(col, 0.55), x, yy, w, 2); R(g, Y.shade(col, 1.2), x, yy + 2, w, 1); } }
  function sconce(g, x, y, kind) {
    R(g, '#8a7040', x - 2, y, 5, 2); R(g, '#c8a040', x, y - 6, 1, 8);
    if (kind === 0) { poly(g, '#f0e0c0', [x - 4, y - 6, x + 5, y - 6, x + 3, y - 12, x - 2, y - 12]); }
    else if (kind === 1) { g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(x + 0.5, y - 9, 4, 0, 7); g.fill(); R(g, '#c8a040', x - 2, y - 5, 5, 1); }
    else { R(g, '#e8f0ff', x - 3, y - 12, 7, 7); R(g, '#2a2a2a', x - 3, y - 12, 7, 1); R(g, '#2a2a2a', x - 3, y - 6, 7, 1); }
    glow(g, x, y - 8, 14, 'rgba(255,230,170,0.32)');
  }
  function pendant(g, rnd, x, y, kind) { // all sorts hanging from the trusses
    R(g, '#2a2a2a', x, 0, 1, y);
    if (kind === 'crystal') {
      for (let tier = 0; tier < 3; tier++) { const r = 16 - tier * 5, ty = y + tier * 7; R(g, '#c8a040', x - r, ty + 4, r * 2 + 1, 2); for (let k = -r; k <= r; k += 3) { R(g, '#e8f4ff', x + k, ty + 6, 1, 4 + (k % 2 ? 2 : 0)); R(g, '#fff4d0', x + k - 1, ty + 1, 2, 3); } }
      glow(g, x, y + 10, 40, 'rgba(255,235,190,0.42)'); for (let k = 0; k < 8; k++) R(g, '#ffffff', x - 14 + rnd() * 28, y + 6 + rnd() * 16, 1, 1);
    } else if (kind === 'drum') { R(g, '#1a1a1a', x - 13, y, 27, 14); R(g, '#e8d8b8', x - 12, y + 1, 25, 12); R(g, '#fff8e0', x - 12, y + 12, 25, 2); glow(g, x, y + 16, 30, 'rgba(255,230,170,0.35)'); }
    else if (kind === 'globe') { R(g, '#3a3a3a', x - 3, y, 7, 3); g.fillStyle = '#f4f0e4'; g.beginPath(); g.arc(x + 0.5, y + 9, 7, 0, 7); g.fill(); R(g, '#d8d0c0', x - 5, y + 13, 11, 1); glow(g, x, y + 9, 24, 'rgba(255,240,200,0.35)'); }
    else if (kind === 'wheel') { g.strokeStyle = '#5a3a1e'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 4, 20, 4, 0, 0, 7); g.stroke(); for (let k = -16; k <= 16; k += 8) { R(g, '#5a3a1e', x + k, y + 1, 1, 6); R(g, '#fff0c8', x + k - 1, y - 2, 3, 3); } glow(g, x, y, 30, 'rgba(255,220,150,0.3)'); }
    else if (kind === 'tiffany') { const C = ['#c02030', '#e0a020', '#3a9a4a', '#2a6ac0', '#e06020']; for (let k = 0; k < 8; k++) poly(g, C[k % 5], [x - 14 + k * 3.5, y + 10, x - 10 + k * 3.5, y + 10, x - 6 + k * 2.5, y, x - 9 + k * 2.5, y]); R(g, '#3a2a1a', x - 15, y + 10, 31, 2); glow(g, x, y + 14, 28, 'rgba(255,200,120,0.35)'); }
    else if (kind === 'fan') { R(g, '#5a3a1e', x - 5, y, 11, 6); for (const d of [-1, 1]) { poly(g, '#8a5a28', [x + d * 5, y + 2, x + d * 30, y + 1, x + d * 30, y + 5, x + d * 5, y + 5]); } R(g, '#f4f0e0', x - 3, y + 6, 7, 4); }
  }
  function floorLamp(g, x, col) { R(g, '#2a2a2a', x - 6, BASE_Y - 2, 13, 2); R(g, '#c8a040', x, BASE_Y - 56, 1, 54); poly(g, col, [x - 8, BASE_Y - 56, x + 9, BASE_Y - 56, x + 6, BASE_Y - 68, x - 5, BASE_Y - 68]); glow(g, x, BASE_Y - 58, 18, 'rgba(255,230,170,0.3)'); }
  function neon(g, x, y, w, h, txt, col, glowc) { R(g, '#0a0a0e', x, y, w, h); g.strokeStyle = col; g.lineWidth = 1; g.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5); Y.signText(g, txt, x + 3, y + 3, w - 6, h - 6, { face: 'italic', col, max: 12 }); glow(g, x + w / 2, y + h / 2, w * 0.7, glowc); }
  function paintCans(g, rnd, x, n) { for (let k = 0; k < n; k++) { const c = PAINTS[Math.floor(rnd() * PAINTS.length)], cx = x + (k % 4) * 9, cy = BASE_Y - Math.floor(k / 4) * 10; R(g, '#8a8e94', cx, cy - 10, 8, 10); R(g, c, cx, cy - 7, 8, 4); R(g, '#c8ccd2', cx, cy - 10, 8, 1); R(g, Y.shade(c, 0.8), cx, cy - 4, 8, 1); } }
  function palletStack(g, rnd, x, w, n) { for (let k = 0; k < n; k++) { const py = BASE_Y - 5 - k * 5; R(g, '#8a6a3a', x, py, w, 2); R(g, '#a8844a', x, py, w, 1); for (let b = 0; b < 3; b++) R(g, '#5a4224', x + b * (w - 4) / 2, py + 2, 4, 3); } }
  function cone(g, x) { poly(g, '#e86010', [x - 2, BASE_Y - 14, x + 2, BASE_Y - 14, x + 5, BASE_Y - 2, x - 5, BASE_Y - 2]); R(g, '#f4f4f0', x - 3, BASE_Y - 9, 6, 2); R(g, '#e86010', x - 7, BASE_Y - 2, 14, 2); }
  function countertops(g, rnd, x) { // granite and laminate slabs leaning face-out against the wall
    const C = [['#3a3a40', '#8a8a90'], ['#c8bca8', '#8a7a68'], ['#e8e4dc', '#a8a49c'], ['#5a2a2a', '#9a6a5a'], ['#2a3a2a', '#7a8a7a']];
    for (let k = 0; k < 5; k++) {
      const [b, sp] = C[k], sx = x + k * 16, top = 98 + (k % 2) * 8, sw = 34;
      poly(g, '#1a1a1a', [sx - 1, BASE_Y, sx + 5, top - 1, sx + sw + 6, top - 1, sx + sw + 1, BASE_Y]);
      poly(g, b, [sx, BASE_Y, sx + 6, top, sx + sw + 5, top, sx + sw, BASE_Y]);
      for (let i = 0; i < 60; i++) { const fy = rnd(), fx = rnd(); R(g, sp, sx + fx * (sw - 2) + (1 - fy) * 6, top + fy * (BASE_Y - top - 2), 1, 1); }
      R(g, Y.shade(b, 1.3), sx + 6, top, sw - 1, 1); R(g, 'rgba(255,255,255,0.12)', sx + 10, top + 4, 3, BASE_Y - top - 8);
    }
    tag(g, x + 40, 120, '$50');
  }

  // ---------------------------------------------------------------- the sections
  function checkout(g, rnd, x0) {
    // the store sign painted on the block
    R(g, '#2a5aa8', x0 + 20, 70, 300, 40); R(g, '#1a3a78', x0 + 20, 106, 300, 4);
    Y.signText(g, 'CONSTRUCTION JUNCTION', x0 + 24, 72, 292, 20, { face: 'black', col: '#ffffff', max: 15 });
    Y.signText(g, 'Building materials for reuse', x0 + 24, 92, 292, 14, { face: 'italic', col: '#ffd040', lower: true, max: 11 });
    // bulletin board with flyers
    R(g, '#6a4a2a', x0 + 330, 76, 70, 46); R(g, '#c8a070', x0 + 332, 78, 66, 42);
    for (let i = 0; i < 9; i++) { const fx = x0 + 334 + (i % 3) * 21, fy = 80 + Math.floor(i / 3) * 13; R(g, ['#f4f4f0', '#ffe080', '#a0e0ff', '#ffb0c0'][i % 4], fx, fy, 18, 11); R(g, '#5a5a5a', fx + 2, fy + 3, 12, 1); R(g, '#5a5a5a', fx + 2, fy + 6, 9, 1); R(g, '#c02020', fx + 8, fy, 2, 2); }
    // checkout counter + register
    R(g, '#3a2a1a', x0 + 40, 134, 170, 36); R(g, '#8a6a4a', x0 + 40, 132, 170, 4); for (let k = 0; k < 170; k += 34) R(g, '#2a1a10', x0 + 40 + k, 136, 1, 34);
    R(g, '#2a2a30', x0 + 70, 118, 26, 14); R(g, '#40e060', x0 + 73, 120, 12, 4); R(g, '#c8ccd2', x0 + 96, 124, 12, 8);
    // CHECK OUT hangs from the trusses over the register, clear of the banner; the house rule is a card on the counter
    hangSign(g, x0 + 52, 42, 72, 16, 'CHECK OUT', { face: 'bold', col: '#ffffff', bg: '#c02020', max: 7 });
    R(g, '#1a1a1a', x0 + 129, 141, 66, 11); R(g, '#f4f0e0', x0 + 130, 142, 64, 9); Y.signText(g, 'ALL SALES FINAL', x0 + 130, 142, 64, 9, { face: 'small', col: '#c01818' });
    // flatbed carts
    for (const cx of [x0 + 250, x0 + 290]) { R(g, '#2a5aa8', cx, 150, 34, 4); R(g, '#2a5aa8', cx + 30, 126, 3, 28); R(g, '#1a1a1a', cx + 2, 154, 6, 6); R(g, '#1a1a1a', cx + 24, 154, 6, 6); }
  }
  function doorsAisle(g, rnd, x0, x1) {
    for (let x = x0; x < x1 - 120; x += 180) {
      rack(g, rnd, x, 170, (lv, sx, sy, sw, sh) => {
        if (lv < 2) { // slabs and bifolds laid flat, edges out
          for (let yy = sy + sh - 3; yy > sy + 2; yy -= 3) R(g, (yy % 6) ? PAINTS[Math.floor(rnd() * PAINTS.length)] : WOODS[Math.floor(rnd() * 6)], sx + rnd() * 6, yy, sw - 8 - rnd() * 14, 3);
          if (rnd() < 0.7) tag(g, sx + 10 + rnd() * (sw - 30), sy + sh - 9, '$' + (5 + Math.floor(rnd() * 8) * 5));
        } else { // doors standing on edge in a bin
          for (let xx = sx; xx < sx + sw - 2; xx += 3) { const c = rnd() < 0.5 ? WOODS[Math.floor(rnd() * 6)] : PAINTS[Math.floor(rnd() * PAINTS.length)]; R(g, '#1a1410', xx, sy + 4, 3, sh - 4); R(g, c, xx, sy + 4 + rnd() * 6, 2, sh - 10); }
        }
      }, [24, 54]);
    }
    // the door wall: a run of doors on display, all different
    let dx = x1 - 110;
    for (let k = 0; k < 4; k++) { doorFace(g, rnd, dx + k * 26, 96, 22, BASE_Y - 98, ['panel', 'glass', 'wood', 'screen'][(k + Math.floor(rnd() * 4)) % 4]); tag(g, dx + k * 26 + 4, 132, '$' + (20 + k * 15)); }
    hangSign(g, x0 + 140, 36, 70, 18, 'DOORS', { face: 'black', col: '#ffffff', bg: '#c02020', max: 14 });
  }
  function windowsAisle(g, rnd, x0, x1) {
    rack(g, rnd, x0, 200, (lv, sx, sy, sw, sh) => {
      if (lv === 3) { for (let k = 0; k < 4; k++) sash(g, sx + 4 + k * 46, sy + 6, 40, sh - 8, ['#f4f4f0', '#8a5a28', '#2a4a3a', '#c8c0b0'][k]); return; }
      for (let xx = sx + 2; xx < sx + sw - 30; xx += 34) sash(g, xx, sy + 3, 30, sh - 4, rnd() < 0.5 ? '#f4f4f0' : '#a8743a');
    });
    // stained glass, backlit on the wall — the good stuff
    for (let k = 0; k < 3; k++) stained(g, rnd, x0 + 230 + k * 64, 68 + (k % 2) * 6, 48, 70 - (k % 2) * 12);
    { const sx = x0 + 230 + 3 * 64; R(g, '#2a2420', sx - 2, 66, 52, 72); g.fillStyle = '#2a2420'; g.beginPath(); g.arc(sx + 24, 66, 26, Math.PI, 0); g.fill(); stained(g, rnd, sx, 66, 48, 70); }
    // mirrors
    for (let k = 0; k < 2; k++) { const mx = x0 + 500 + k * 40; R(g, '#c8a040', mx, 100, 30, 50); const mg = g.createLinearGradient(mx, 100, mx + 30, 150); mg.addColorStop(0, '#8aa0b0'); mg.addColorStop(0.5, '#e8f0f8'); mg.addColorStop(1, '#6a8090'); g.fillStyle = mg; g.fillRect(mx + 2, 102, 26, 46); }
    hangSign(g, x0 + 260, 36, 120, 18, 'Windows & Stained Glass', { face: 'serif', col: '#2a2a2a', bg: '#f4f0e0', lower: true, max: 12 });
  }
  function plumbingAisle(g, rnd, x0, x1) {
    const COLS = ['#f4f4f0', '#f4f4f0', '#e8b0c0', '#9aa858', '#a8c8e0', '#e8d8a8', '#f4f4f0'];
    rack(g, rnd, x0, 260, (lv, sx, sy, sw, sh) => {
      if (lv === 3) { tub(g, sx + 6, sy + sh, '#f0ece4'); tub(g, sx + 60, sy + sh, '#e8b0c0'); sink(g, sx + 120, sy + sh); sink(g, sx + 150, sy + sh); sink(g, sx + 180, sy + sh); tag(g, sx + 24, sy + sh - 15, '$75'); return; }
      for (let xx = sx + 2; xx < sx + sw - 16; xx += 20) toilet(g, xx, sy + sh, COLS[Math.floor(rnd() * COLS.length)]);
      tag(g, sx + 8, sy + 2, '$15');
    });
    // the famous wall: a pegboard of toilet seats
    const px = x0 + 290, pw = 210;
    R(g, '#5a3a1e', px - 3, 64, pw + 6, 84); R(g, '#a8784a', px, 67, pw, 78);
    for (let y = 70; y < 145; y += 5) for (let x = px + 3; x < px + pw; x += 5) R(g, '#6a4a2a', x, y, 1, 1);
    const SC = ['#f4f4f0', '#e8b0c0', '#9aa858', '#a8c8e0', '#1a1a1a', '#c8a060', '#e8d8a8', '#40a0e0', '#f4f4f0', '#c02030'];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 13; k++) seat(g, px + 9 + k * 16 + (r % 2) * 4, 80 + r * 22, SC[(k * 3 + r * 7) % SC.length]);
    R(g, '#f4f0e0', px + pw / 2 - 40, 50, 80, 12); Y.signText(g, 'SEATS $3 EA.', px + pw / 2 - 40, 50, 80, 12, { face: 'tall', col: '#c01818' });
    // a row of toilets on a pallet on the floor, waiting for new homes
    for (let k = 0; k < 6; k++) toilet(g, px + 520 - 300 + k * 16, BASE_Y, COLS[k % COLS.length]);
    R(g, '#8a6a3a', px + 218, BASE_Y - 2, 100, 3);
    hangSign(g, x0 + 80, 36, 92, 18, 'PLUMBING', { face: 'tall', col: '#ffffff', bg: '#2a5aa8' });
    // pipe and fittings rack; old cast-iron radiators lined up on the floor in front
    pipeRack(g, rnd, x0 + 640, 250);
    const RC = ['#c8ccd2', '#c8a040', '#e8e4dc', '#8a8e94', '#6a7a6a'];
    for (let k = 0, rx = x0 + 640; k < 5; k++) { const n = 6 + Math.floor(rnd() * 6); radiator(g, rx, BASE_Y, n, RC[k]); rx += n * 4 + 8; }
    tag(g, x0 + 660, BASE_Y - 40, '$60');
    // vanity mirrors and medicine cabinets on the column
    for (let k = 0; k < 3; k++) { const mx = x0 + 520 + k * 34, my = 74 + (k % 2) * 8; R(g, '#c8ccd2', mx, my, 26, 34); const mg = g.createLinearGradient(mx, my, mx + 26, my + 34); mg.addColorStop(0, '#8aa0b0'); mg.addColorStop(0.5, '#e8f0f8'); mg.addColorStop(1, '#6a8090'); g.fillStyle = mg; g.fillRect(mx + 2, my + 2, 22, 30); R(g, '#8a8e94', mx + 12, my + 2, 1, 30); }
    hangSign(g, x0 + 660, 36, 100, 18, 'Pipe & Fittings', { face: 'sans', col: '#1a1a1a', bg: '#c87a3a', lower: true, max: 12 });
  }
  function lightingAisle(g, rnd, x0, x1) {
    rack(g, rnd, x0, 180, (lv, sx, sy, sw, sh) => {
      if (lv === 3) { for (let k = 0; k < 6; k++) { R(g, '#a8885a', sx + 4 + k * 28, sy + sh - 18, 22, 18); R(g, '#c8a878', sx + 4 + k * 28, sy + sh - 18, 22, 2); R(g, '#6a5034', sx + 8 + k * 28, sy + sh - 12, 14, 4); } R(g, '#3a2a1a', sx + 7, sy + sh - 17, 40, 9); R(g, '#f4f0e0', sx + 8, sy + sh - 16, 38, 7); Y.signText(g, 'FIXTURES', sx + 8, sy + sh - 16, 38, 7, { face: 'small', col: '#3a2a1a' }); return; }
      if (lv === 1) { for (let xx = sx + 18; xx < sx + sw - 20; xx += 54) pendant(g, rnd, xx, sy + sh - 10, 'fan'); R(g, '#2a2a2a', sx, sy, sw, 0); return; }
      for (let xx = sx + 8; xx < sx + sw - 4; xx += 16) lampShade(g, xx, sy + sh, ['#f0e0c0', '#e0c080', '#c8e0d0', '#f0c0c0', '#e8e8e8'][Math.floor(rnd() * 5)]);
    });
    // a long slat wall of sconces, lit up; a neon sign somebody donated
    const wx = x0 + 200, ww = 380;
    slatWall(g, wx, 70, ww, 92, '#3a2a22');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) if (!(r === 0 && k >= 4 && k <= 7)) sconce(g, wx + 18 + k * 34 + (r % 2) * 10, 92 + r * 26, (k + r) % 3);
    neon(g, wx + 140, 74, 96, 24, 'Cold Beer', '#ff70c0', 'rgba(255,90,180,0.35)');
    // fixtures hanging from the trusses, each one different
    const KINDS = ['crystal', 'drum', 'globe', 'tiffany', 'wheel', 'globe', 'crystal'];
    for (let k = 0; k < 7; k++) pendant(g, rnd, wx + 20 + k * 56, 52 + (k % 3) * 10, KINDS[k]);
    for (const [fx, col] of [[wx + 30, '#f0e0c0'], [wx + 160, '#e0c080'], [wx + 300, '#c8e0d0']]) floorLamp(g, fx, col);
    R(g, '#c8a878', wx + 196, BASE_Y - 14, 40, 14); R(g, '#a8885a', wx + 196, BASE_Y - 14, 40, 2); Y.signText(g, 'BULBS $1', wx + 196, BASE_Y - 12, 40, 10, { face: 'small', col: '#3a2a1a' });
    hangSign(g, x0 + 40, 36, 96, 18, 'Lighting', { face: 'italic', col: '#ffe060', bg: '#1a1a1a', lower: true, max: 13 });
  }
  function lumberAisle(g, rnd, x0, x1, lift) {
    // cantilever racks: arms sticking out of a center column, boards on every arm. lift(x, fn) stands a
    // piece on the lower floor or up on the dock deck, by where it is
    for (let x = x0; x < x1 - 40; x += 300) lift(x, () => {
      R(g, BLUE_D, x + 140, 58, 8, BASE_Y - 58); R(g, BLUE, x + 140, 58, 6, BASE_Y - 58);
      for (const y of [86, 116, 146]) { R(g, ORANGE_D, x, y, 288, 4); R(g, ORANGE, x, y, 288, 3); boards(g, rnd, x + 4, y - 22, 280, 22); }
      boards(g, rnd, x + 4, BASE_Y - 22, 280, 22);
      R(g, BLUE_D, x + 136, BASE_Y - 3, 16, 3); // the column's foot plate
      tag(g, x + 60, 92, '2X4'); tag(g, x + 240, 122, 'TRIM'); // clear of the moulding bins and the ramp sign's pole
    });
    // bins of trim moulding standing up
    for (let k = 0; k < 4; k++) { const bx = x0 + 30 + k * 150; lift(bx, () => { for (let j = 0; j < 12; j++) R(g, WOODS[(j + k) % 6], bx + j * 2, BASE_Y - 60 - (j * 7) % 14, 2, 60 + (j * 7) % 14); R(g, '#3a3a3a', bx - 2, BASE_Y - 16, 28, 16); R(g, '#5a5a5a', bx - 2, BASE_Y - 16, 28, 1); }); }
    // the hanging signs hang from the level ceiling, so they are not lifted with the deck
    hangSign(g, x0 + 200, 36, 84, 18, 'LUMBER', { face: 'bold', col: '#1a1a1a', bg: '#e0c020' });
    hangSign(g, x0 + 420, 36, 60, 18, 'Trim', { face: 'serif', col: '#ffffff', bg: '#3a6a4a', lower: true });
  }
  function cabinetsAisle(g, rnd, x0, x1) {
    rack(g, rnd, x0, 240, (lv, sx, sy, sw, sh) => {
      if (lv === 2) { fridge(g, sx + 4, sy + sh, '#9aa858', true); fridge(g, sx + 30, sy + sh, '#e0b040', true); stove(g, sx + 58, sy + sh, '#e0b040'); stove(g, sx + 86, sy + sh, '#f4f4f0'); fridge(g, sx + 114, sy + sh, '#a05a2a', true); stove(g, sx + 142, sy + sh, '#9aa858'); tag(g, sx + 172, sy + sh - 12, '$40'); return; }
      for (let xx = sx + 2; xx < sx + sw - 20; xx += 30 + Math.floor(rnd() * 8)) cabinet(g, rnd, xx, sy + sh, 26 + Math.floor(rnd() * 6), sh - 4);
    }, [24, 54]);
    // hardware: a wall of little labeled bins
    const hx = x0 + 280;
    R(g, '#3a3a40', hx - 3, 66, 206, 84);
    const LBL = ['HINGES', 'KNOBS', 'PULLS', 'LOCKS', 'HOOKS', 'BOLTS', 'TILE', 'GROUT', 'SCREWS', 'NAILS', 'PIPE', 'VALVES'];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) {
      const bx = hx + k * 34, by = 69 + r * 20;
      R(g, ['#c02020', '#2a5aa8', '#e0c020', '#3a8a3a'][(r + k) % 4], bx, by, 32, 18); R(g, 'rgba(0,0,0,0.25)', bx, by + 12, 32, 6);
      R(g, '#f4f0e0', bx + 3, by + 3, 26, 7); Y.signText(g, LBL[(r * 6 + k) % LBL.length], bx + 3, by + 3, 26, 7, { face: 'small', col: '#1a1a1a', pad: 1, padY: 0 });
    }
    countertops(g, rnd, x0 + 500);
    hangSign(g, x0 + 70, 36, 100, 18, 'Cabinets', { face: 'sans', col: '#ffffff', bg: '#5a3a2a', lower: true, max: 13 });
    hangSign(g, hx + 60, 36, 90, 18, 'HARDWARE', { face: 'pixel', col: '#1a1a1a', bg: '#e0c020' });
  }
  function dock(g, rnd, x0, x1) {
    // two roll-up doors; the first open to a sunny afternoon
    for (let k = 0; k < 2; k++) {
      const dx = x0 + 160 + k * 360, open = k === 0;
      R(g, '#3a3a40', dx - 8, 54, 176, BASE_Y - 54); R(g, '#e0c020', dx - 8, 54, 176, 4);
      if (open) {
        const sk = g.createLinearGradient(0, 62, 0, BASE_Y); sk.addColorStop(0, '#9ad0f0'); sk.addColorStop(0.6, '#e8f4f8'); sk.addColorStop(1, '#c8c0a0');
        g.fillStyle = sk; g.fillRect(dx, 84, 160, BASE_Y - 84);
        R(g, '#6a8a4a', dx, 124, 160, 14); for (let i = 0; i < 20; i++) R(g, '#4a6a3a', dx + rnd() * 156, 118 + rnd() * 10, 4, 8);
        R(g, '#f4f4f0', dx + 20, 116, 90, 40); R(g, '#2a5aa8', dx + 20, 140, 90, 4); R(g, '#1a1a1a', dx + 30, 154, 12, 8); R(g, '#1a1a1a', dx + 90, 154, 12, 8); // box truck backed in
        // the rolled-up door, ribbed
        R(g, '#8a8e96', dx, 62, 160, 22); for (let y = 64; y < 84; y += 3) R(g, '#6a6e76', dx, y, 160, 1);
        glow(g, dx + 80, 140, 120, 'rgba(255,250,220,0.25)');
      } else {
        R(g, '#8a8e96', dx, 62, 160, BASE_Y - 62); for (let y = 64; y < BASE_Y; y += 4) R(g, '#6a6e76', dx, y, 160, 1);
        R(g, '#5a5e66', dx + 70, BASE_Y - 10, 20, 4); grime(g, dx, 62, 160, BASE_Y - 62, 0.3);
      }
      R(g, '#1a1a1a', dx - 6, BASE_Y - 26, 6, 26); R(g, '#1a1a1a', dx + 160, BASE_Y - 26, 6, 26); // dock bumpers
      const lx = k ? dx + 14 : dx + 60; // the second door's label hangs left, where the camera reaches it
      R(g, '#f4f0e0', lx, 40, 40, 12); Y.signText(g, 'DOCK ' + (k + 1), lx, 40, 40, 12, { face: 'mono', col: '#1a1a1a' });
    }
    // pallets and a forklift between the doors
    const fx = x0 + 360;
    R(g, '#e0a020', fx, 122, 36, 34); R(g, '#c08010', fx, 150, 36, 6); R(g, '#1a1a1a', fx + 4, 112, 2, 14); R(g, '#1a1a1a', fx + 28, 112, 2, 14); R(g, '#1a1a1a', fx + 2, 110, 30, 3);
    R(g, '#3a3a3a', fx + 38, 96, 4, 64); R(g, '#3a3a3a', fx + 42, 154, 16, 3); R(g, '#1a1a1a', fx + 4, 154, 12, 12); R(g, '#1a1a1a', fx + 22, 154, 10, 10);
    for (let k = 0; k < 3; k++) { const py = BASE_Y - 6 - k * 6; R(g, '#8a6a3a', fx - 80, py, 60, 2); R(g, '#6a4a2a', fx - 80, py + 2, 4, 4); R(g, '#6a4a2a', fx - 52, py + 2, 4, 4); R(g, '#6a4a2a', fx - 24, py + 2, 4, 4); }
    R(g, '#f4f0e0', x0 + 40, 90, 80, 30); Y.signText(g, 'DONATIONS RECEIVED HERE', x0 + 40, 90, 80, 30, { face: 'sans', col: '#2a5aa8' });
  }
  function ramp(g, rnd, x, onGround) { // the ramp up to the back half: its sign on a post and two bollards, each standing on the ramp
    onGround(x + 30, x + 36, () => {
      R(g, '#1a1a1a', x - 3, 83, 72, 22); R(g, '#e0c020', x - 2, 84, 70, 20); Y.signText(g, 'FORKLIFT RAMP', x - 2, 84, 70, 20, { face: 'black', col: '#1a1a1a' });
      R(g, '#3a3a3a', x + 32, 105, 2, BASE_Y - 105); R(g, '#2a2a2a', x + 29, BASE_Y - 2, 8, 2);
    });
    for (const bx of [x - 60, x + 100]) onGround(bx, bx + 8, () => { R(g, '#e0c020', bx, BASE_Y - 28, 8, 28); R(g, '#fff070', bx + 1, BASE_Y - 28, 1, 28); R(g, '#1a1a1a', bx, BASE_Y - 20, 8, 3); R(g, '#1a1a1a', bx, BASE_Y - 10, 8, 3); R(g, '#3a3a3a', bx - 1, BASE_Y - 2, 10, 2); });
  }
  // the raised back half's dock edge (SL10): poured concrete with form-tie holes, a yellow-and-black
  // steel nosing, rubber bumpers and a pipe rail, from the deck's start to the top of the ramp. Upright:
  // only its foot follows the ramp. A steel stair climbs onto the deck at its left end
  function deckEdge(g, hill, x0, x1, up, front) {
    const top = BASE_Y + up, gyAt = (x) => BASE_Y + (hill ? hill.y(x) : 0);
    if (front) { // drawn after the racks on the deck: the rail and the stair
      const ry = top - 2;
      for (let x = x0 + 6; x < x1 - 6; x += 46) { R(g, '#1a1a1a', x - 1, ry - 17, 4, 18); R(g, '#d8b818', x, ry - 16, 2, 16); }
      R(g, '#1a1a1a', x0 + 6, ry - 18, x1 - x0 - 12, 4); R(g, '#d8b818', x0 + 6, ry - 17, x1 - x0 - 12, 2); R(g, '#fff070', x0 + 6, ry - 17, x1 - x0 - 12, 1);
      R(g, '#1a1a1a', x0 + 6, ry - 10, x1 - x0 - 12, 3); R(g, '#b89810', x0 + 6, ry - 9, x1 - x0 - 12, 1);
      const sx = x0 - 16, n = 3, rise = (BASE_Y - top) / n;
      poly(g, '#3a3e44', [sx, BASE_Y, sx + 4, BASE_Y, x0 + 1, top + 1, x0 - 3, top + 1]);
      for (let i = 1; i <= n; i++) { const ty = Math.round(BASE_Y - i * rise), tx = Math.round(sx + i * 16 / (n + 1)); R(g, '#1a1a1a', tx - 1, ty - 1, 12, 3); R(g, '#8a8e94', tx, ty, 10, 1); }
      R(g, '#d8b818', sx + 2, BASE_Y - 18, 2, 18); R(g, '#d8b818', x0 - 2, top - 16, 2, 16);
      g.strokeStyle = '#d8b818'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + 3, BASE_Y - 17); g.lineTo(x0 - 1, top - 15); g.stroke();
      return;
    }
    for (let x = x0; x < x1;) { // the face, column run by column run
      const gy = gyAt(x); let x2 = x + 1; while (x2 < x1 && gyAt(x2) === gy) x2++;
      if (gy > top) {
        R(g, '#7e7a70', x, top, x2 - x, gy - top);
        for (let xx = x; xx < x2; xx++) {
          if (xx % 32 === 0) R(g, '#6a665e', xx, top + 4, 1, gy - top - 4); // form joints
          if (xx % 16 === 8) for (let yy = top + 9; yy < gy - 3; yy += 9) R(g, '#5a564e', xx, yy, 1, 1); // form ties
        }
        R(g, '#6e6a62', x, top + 13, x2 - x, 1);
        R(g, 'rgba(30,28,24,0.35)', x, gy - 3, x2 - x, 3);
      }
      x = x2;
    }
    // nosing: a steel angle with hazard stripes along the deck's front edge
    R(g, '#1a1a1a', x0, top - 1, x1 - x0, 5); R(g, '#e0c020', x0, top, x1 - x0, 3);
    for (let x = x0 + 2; x < x1 - 4; x += 8) poly(g, '#1a1a1a', [x, top, x + 3, top, x + 1, top + 3, x - 2, top + 3]);
    R(g, '#8a8e94', x0, top + 3, x1 - x0, 1);
    // rubber dock bumpers where the face is tall enough
    for (const bx of [x0 + 26, x0 + 74]) if (gyAt(bx + 6) - top > 18) { R(g, '#1a1a1a', bx, top + 4, 7, 13); R(g, '#3a3a3a', bx + 1, top + 5, 2, 11); R(g, '#5a5e64', bx + 1, top + 6, 5, 1); R(g, '#5a5e64', bx + 1, top + 14, 5, 1); }
  }

  // ---------------------------------------------------------------- on the floor (CJ2)
  // carts and salvage parked along the back of the floor, behind the walking band; muted, so nothing reads
  // as a pickup. Each stands at its own ground height
  function flatCart(g, rnd, x, load) {
    const y = BASE_Y + 6; // wheels on the back strip of the floor
    R(g, '#1a1a1a', x - 1, y - 7, 46, 4); R(g, '#3a5a8a', x, y - 6, 44, 2); R(g, '#2a3a5a', x, y - 4, 44, 1);
    R(g, '#2a3a5a', x + 41, y - 26, 2, 20); R(g, '#2a3a5a', x + 38, y - 26, 5, 2); // push handle
    for (const wx of [x + 3, x + 35]) { R(g, '#1a1a1a', wx, y - 3, 5, 3); R(g, '#5a5a5a', wx + 2, y - 2, 1, 1); }
    if (load === 0) { for (let k = 0; k < 4; k++) { const c = rnd() < 0.5 ? WOODS[Math.floor(rnd() * 6)] : PAINTS[Math.floor(rnd() * PAINTS.length)]; R(g, '#1a1410', x + 2, y - 10 - k * 3, 36, 3); R(g, Y.shade(c, 0.85), x + 3, y - 10 - k * 3, 34, 2); } } // door slabs laid flat
    else if (load === 1) { sink(g, x + 4, y - 7); R(g, '#a8885a', x + 22, y - 19, 16, 12); R(g, '#c8a878', x + 22, y - 19, 16, 2); R(g, '#6a5034', x + 26, y - 14, 8, 3); } // a pedestal sink and a box
    else { R(g, '#1a1a1a', x + 3, y - 31, 30, 25); R(g, '#8a5a28', x + 4, y - 30, 28, 23); R(g, '#9ac0d8', x + 6, y - 28, 11, 9); R(g, '#9ac0d8', x + 19, y - 28, 11, 9); R(g, '#9ac0d8', x + 6, y - 18, 11, 9); R(g, '#9ac0d8', x + 19, y - 18, 11, 9); R(g, 'rgba(255,255,255,0.35)', x + 7, y - 27, 3, 1); } // a window sash standing up
  }
  function palletJack(g, x) {
    const y = BASE_Y + 6;
    R(g, '#1a1a1a', x - 1, y - 5, 40, 3); R(g, '#b86a10', x, y - 4, 38, 2); R(g, '#1a1a1a', x + 2, y - 2, 4, 2); R(g, '#1a1a1a', x + 30, y - 2, 4, 2);
    R(g, '#1a1a1a', x + 37, y - 12, 8, 10); R(g, '#b86a10', x + 38, y - 11, 6, 8);
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 42, y - 11); g.lineTo(x + 50, y - 30); g.stroke(); R(g, '#2a2a2a', x + 46, y - 32, 9, 3);
    for (let k = 0; k < 2; k++) { R(g, '#8a6a3a', x + 2, y - 8 - k * 4, 32, 2); for (let b = 0; b < 3; b++) R(g, '#5a4224', x + 2 + b * 14, y - 6 - k * 4, 4, 2); } // two empty pallets on the forks
  }
  function belgianBlock(g, rnd, x) { // a pallet of old street pavers, pulled up from a Pittsburgh street
    const y = BASE_Y + 6;
    R(g, '#8a6a3a', x, y - 4, 46, 2); for (let b = 0; b < 3; b++) R(g, '#5a4224', x + 1 + b * 20, y - 2, 4, 2);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r; k++) { const bx = x + 2 + r * 3 + k * 7, by = y - 9 - r * 5, c = ['#6a645c', '#7a746a', '#5e5850', '#847c70'][Math.floor(rnd() * 4)]; R(g, '#2a2824', bx, by, 7, 5); R(g, c, bx, by, 6, 4); R(g, Y.shade(c, 1.2), bx, by, 6, 1); }
    tag(g, x + 12, y - 30, '$2 EA'); R(g, '#3a3a3a', x + 20, y - 23, 1, 8);
  }
  function pew(g, rnd, x) { // a church pew from a closed parish, back to the wall
    const y = BASE_Y, c = '#6a4220', d = Y.shade(c, 0.75), l = Y.shade(c, 1.25);
    R(g, '#1a1410', x - 1, y - 31, 82, 31); R(g, c, x, y - 30, 80, 16); R(g, l, x, y - 30, 80, 1); for (let k = 8; k < 80; k += 18) R(g, d, x + k, y - 27, 12, 10);
    R(g, c, x, y - 14, 80, 4); R(g, l, x, y - 14, 80, 1);
    for (const ex of [x - 2, x + 76]) { R(g, '#1a1410', ex - 1, y - 35, 8, 35); R(g, d, ex, y - 34, 6, 34); g.fillStyle = d; g.beginPath(); g.arc(ex + 3, y - 34, 3, Math.PI, 0); g.fill(); }
    R(g, '#1a1410', x + 6, y - 10, 2, 10); R(g, '#1a1410', x + 72, y - 10, 2, 10);
    tag(g, x + 30, y - 26, '$150');
  }
  // markings painted on the floor (flat, laid along the hill with it): taped pallet bays, lane arrows, drains
  function floorMark(fb, x, k) {
    if (k === 0) { const c = 'rgba(224,192,32,0.5)'; R(fb, c, x, 182, 64, 1); R(fb, c, x, 197, 64, 1); R(fb, c, x, 182, 1, 16); R(fb, c, x + 63, 182, 1, 16); R(fb, c, x + 31, 182, 2, 3); }
    else if (k === 1) { const c = 'rgba(236,236,226,0.26)', dir = (x >> 4) % 2 ? 1 : -1, y = 234; R(fb, c, x, y - 1, 26, 3); poly(fb, c, dir > 0 ? [x + 26, y - 5, x + 34, y + 0.5, x + 26, y + 6] : [x, y - 5, x - 8, y + 0.5, x, y + 6]); }
    else if (k === 2) { R(fb, 'rgba(30,30,28,0.55)', x, 213, 14, 7); for (let i = 1; i < 14; i += 3) R(fb, 'rgba(120,120,114,0.5)', x + i, 214, 1, 5); R(fb, 'rgba(255,255,255,0.12)', x, 220, 14, 1); }
    else { for (let i = 0; i < 48; i += 6) poly(fb, 'rgba(224,192,32,0.32)', [x + i, 200, x + i + 3, 200, x + i - 1, 208, x + i - 4, 208]); R(fb, 'rgba(224,192,32,0.32)', x - 4, 199, 52, 1); R(fb, 'rgba(224,192,32,0.32)', x - 4, 208, 52, 1); } // keep-clear hatching
  }

  // the near layer. On the hill (D40) the back half, from the dock edge on, stands upright on the deck,
  // UP px higher; the ramp's sign and bollards stand on the ramp itself; the hanging signs stay at the
  // level ceiling. The floor is painted flat on `fb` and laid along the hill at the end
  function buildNear(hill) {
    const w = LEN + W, c = hillCanvas(w, hill), g = c.getContext('2d'), rnd = Y.rng(909), top = hill ? hill.top : 0;
    const fc = Y.mkCanvas(w, H + (hill ? SLOPE_EXT : 0)), fb = fc.getContext('2d'), FH = fc.height;
    const UP = hill ? hill.y(RAMP1) : 0;
    const at = (d, fn) => { if (!d) { fn(); return; } g.save(); g.translate(0, d); fn(); g.restore(); };
    const lift = (x, fn) => at(x >= DECK_X0 ? UP : 0, fn);
    const onGround = (x0, x1, fn) => at(hillBase(hill, x0, x1), fn);
    checkout(g, rnd, 0);
    doorsAisle(g, rnd, S.doors, S.windows);
    windowsAisle(g, rnd, S.windows, S.plumbing);
    plumbingAisle(g, rnd, S.plumbing, S.lighting);
    lightingAisle(g, rnd, S.lighting, S.lumber);
    deckEdge(g, hill, DECK_X0, RAMP1 + 2, UP);
    lumberAisle(g, rnd, S.lumber, S.cabinets, lift);
    deckEdge(g, hill, DECK_X0, RAMP1 + 2, UP, true);
    ramp(g, rnd, S.cabinets - 120, onGround);
    at(UP, () => { cabinetsAisle(g, rnd, S.cabinets, S.dock); dock(g, rnd, S.dock, w); });
    // odds and ends along the foot of the racks
    paintCans(g, rnd, S.doors + 120, 7); palletStack(g, rnd, S.doors + 430, 50, 4); cone(g, S.windows - 40);
    paintCans(g, rnd, S.windows + 210, 5); palletStack(g, rnd, S.plumbing - 70, 46, 3);
    paintCans(g, rnd, S.lumber - 40, 8); cone(g, S.lumber + 266); at(UP, () => palletStack(g, rnd, S.cabinets + 250, 40, 6));
    // salvage, carts and a pallet jack parked along the back of the floor; the church pew by the stained glass
    { const fr = Y.rng(1010);
      at(0, () => pew(g, fr, S.windows + 246));
      for (const [x, k] of [[360, 0], [1010, 2], [1690, 1], [2330, 3], [2950, 0], [3240, 4], [4430, 1], [5060, 2]]) {
        onGround(x, x + 56, () => (k === 3 ? palletJack(g, x) : k === 4 ? belgianBlock(g, fr, x) : flatCart(g, fr, x, k)));
      }
    }
    { const bx = S.plumbing + 600; R(g, '#e0c020', bx, BASE_Y - 14, 16, 12); R(g, '#c0a010', bx, BASE_Y - 4, 16, 2); R(g, '#1a1a1a', bx + 1, BASE_Y - 2, 3, 2); R(g, '#1a1a1a', bx + 12, BASE_Y - 2, 3, 2); R(g, '#8a6a3a', bx + 8, BASE_Y - 40, 2, 28); R(g, '#d8d0c0', bx + 5, BASE_Y - 16, 8, 3); } // mop bucket
    // ---- polished concrete floor (flat, on fb), the room reflected in it: each column reflects what
    // stands at its own ground height
    const band = Y.mkCanvas(w, 70), bg2 = band.getContext('2d');
    for (let x = 0; x < w;) {
      const d = hill ? hill.y(x) : 0; let x2 = x + 1; while (x2 < w && hill && hill.y(x2) === d) x2++;
      if (!hill) x2 = w;
      bg2.drawImage(c, x, BASE_Y - 70 + d - top, x2 - x, 70, x, 0, x2 - x, 70);
      x = x2;
    }
    const fl = fb.createLinearGradient(0, BASE_Y, 0, H); fl.addColorStop(0, '#8a8a84'); fl.addColorStop(1, '#6a6a66');
    fb.fillStyle = fl; fb.fillRect(0, BASE_Y, w, H - BASE_Y);
    if (FH > H) { R(fb, '#6a6a66', 0, H, w, FH - H); for (let y = H + 24; y < FH; y += 32) R(fb, 'rgba(60,60,56,0.5)', 0, y, w, 1); }
    for (let i = 0; i < 14; i++) { // flipped, fading strip by strip
      fb.globalAlpha = 0.17 * (1 - i / 14);
      fb.save(); fb.translate(0, BASE_Y + i * 5); fb.scale(1, -1); fb.drawImage(band, 0, 70 - (i + 1) * 5, w, 5, 0, -5, w, 5); fb.restore();
    }
    fb.globalAlpha = 1;
    R(fb, '#5a5a56', 0, BASE_Y, w, 2);
    for (const y of [196, 228]) R(fb, 'rgba(60,60,56,0.5)', 0, y, w, 1);
    for (let x = 0; x < w; x += 96) { fb.strokeStyle = 'rgba(60,60,56,0.5)'; fb.lineWidth = 1; fb.beginPath(); fb.moveTo(x + 0.5, BASE_Y); fb.lineTo(x - 30.5, H); fb.stroke(); }
    for (const y of [176, 258]) for (let x = 0; x < w; x += 1) { if ((x % 600) < 560) R(fb, '#e0c020', x, y, 1, 2); }
    for (let i = 0; i < 70; i++) { fb.fillStyle = 'rgba(30,28,24,' + (0.08 + rnd() * 0.12) + ')'; fb.beginPath(); fb.ellipse(rnd() * w, BASE_Y + 10 + rnd() * 90, 6 + rnd() * 16, 2 + rnd() * 4, 0, 0, 7); fb.fill(); }
    for (let i = 0; i < 900; i++) R(fb, rnd() < 0.5 ? 'rgba(200,170,120,0.5)' : 'rgba(255,255,255,0.15)', rnd() * w, BASE_Y + 4 + rnd() * (H - BASE_Y), 1, 1); // sawdust
    for (let i = 0; i < 12; i++) { const tx = rnd() * w, ty = 200 + rnd() * 50; fb.strokeStyle = 'rgba(30,30,30,0.18)'; fb.lineWidth = 3; fb.beginPath(); fb.moveTo(tx, ty); fb.quadraticCurveTo(tx + 60, ty - 10, tx + 140, ty + 6); fb.stroke(); } // forklift tire marks
    // the ramp: diamond plate where it meets each floor, anti-slip grooves up the slope
    for (const px of [RAMP0 - 3, RAMP1 - 3]) { R(fb, 'rgba(110,114,118,0.55)', px, BASE_Y + 2, 6, FH - BASE_Y - 2); for (let y = BASE_Y + 3; y < FH; y += 3) R(fb, 'rgba(150,154,158,0.35)', px + 1 + (y % 6 ? 2 : 0), y, 2, 1); R(fb, 'rgba(50,50,46,0.4)', px + 6, BASE_Y + 2, 1, FH - BASE_Y - 2); }
    for (let y = BASE_Y + 8; y < H; y += 6) R(fb, 'rgba(50,50,46,0.22)', RAMP0 + 6, y, RAMP1 - RAMP0 - 12, 1);
    { let i = 0; for (let x = 90; x < w - 40; x += 150) { if (x > RAMP0 - 70 && x < RAMP1 + 10) continue; floorMark(fb, x + ((i * 37) % 40), i % 4); i++; } }
    // dock apron: light pouring in through the open door
    const ap = fb.createLinearGradient(0, BASE_Y, 0, H); ap.addColorStop(0, 'rgba(255,250,220,0.35)'); ap.addColorStop(1, 'rgba(255,250,220,0)');
    fb.fillStyle = ap; fb.beginPath(); fb.moveTo(S.dock + 160, BASE_Y); fb.lineTo(S.dock + 320, BASE_Y); fb.lineTo(S.dock + 380, H); fb.lineTo(S.dock + 120, H); fb.fill();
    Y.BGU.baseShadow(fb, 0, w, BASE_Y, 0.3);
    hillBand(c, fc, hill); // the floor goes in behind everything standing on it
    return c;
  }

  // ---------------------------------------------------------------- in front: columns, strip lights, sunbeams
  // the donated neon flickers now and then (on the lower floor, placed at its ground height less the camera's)
  const NEON = { x: S.lighting + 340, y: 74, w: 96, h: 24, seed: 7 };
  function anim(g, cx, t, G) {
    const sx = NEON.x - cx; if (sx < -NEON.w || sx > W) return;
    const k = Math.floor(t / 5 + NEON.seed) % 97;
    if (k === 3 || k === 5 || k === 40) { const dy = HILL ? HILL.y(NEON.x) - Math.round((G && G.camY) || 0) : 0; g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(sx, NEON.y + dy, NEON.w, NEON.h); }
  }
  function fore(g, cx, t, G) {
    // the strip lights and sunbeams belong to the level roof: they drop with the back layer as the camera climbs
    const dyB = HILL && G ? -Math.round(Math.round(G.camY || 0) * PAR_BACK / 2) : 0;
    for (let x = 300; x < LEN + W; x += 640) { // steel columns, a little nearer than the action
      const sx = Math.round((x - cx) * 1.25 - 60);
      if (sx < -20 || sx > W + 20) continue;
      R(g, '#2a2e34', sx, 0, 12, H); R(g, '#4a4e56', sx + 2, 0, 3, H); R(g, '#e0c020', sx - 1, H - 40, 14, 40);
      for (let y = H - 36; y < H; y += 10) poly(g, '#1a1a1a', [sx - 1, y, sx + 13, y - 6, sx + 13, y - 2, sx - 1, y + 4]);
    }
    for (let x = 100; x < LEN + W; x += 220) { // fluorescent strips hanging low
      const sx = Math.round((x - cx) * 1.1 - 20);
      if (sx < -50 || sx > W + 10) continue;
      R(g, '#2a2a2a', sx + 6, 0, 1, 6 + dyB); R(g, '#2a2a2a', sx + 34, 0, 1, 6 + dyB);
      const off = (x === 1640 && (t >> 3) % 9 === 0) || (x === 3840 && (t >> 2) % 13 < 2);
      R(g, '#5a5e64', sx, 6 + dyB, 42, 3); R(g, off ? '#8a8e90' : '#f4fbff', sx + 1, 9 + dyB, 40, 2);
      if (!off) glow(g, sx + 21, 11 + dyB, 30, 'rgba(230,245,255,0.18)');
    }
    // sunbeams slanting down from the skylights, dust drifting through them
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let x = 120; x < LEN + W; x += 330) {
      const bx = Math.round(x - cx * PAR_BACK);
      if (bx < -200 || bx > W + 60) continue;
      const y0 = 10 + dyB, gr = g.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, 'rgba(255,240,200,0.14)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(bx, y0); g.lineTo(bx + 70, y0); g.lineTo(bx + 70 + 120, H); g.lineTo(bx + 60, H); g.fill();
      for (let i = 0; i < 6; i++) {
        const ph = ((t * 0.3 + i * 37 + x) % 200) / 200, mx = bx + 20 + ph * 120 + Math.sin(t * 0.02 + i) * 8, my = y0 + 10 + ph * 220;
        g.fillStyle = 'rgba(255,240,200,0.5)'; g.fillRect(Math.round(mx), Math.round(my), 1, 1);
      }
    }
    g.restore();
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.junction = (o) => {
    const hill = (o && o.hill) || null; HILL = hill;
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildBack(), par: PAR_BACK }],
      near: buildNear(hill), hill,
      neon: hill ? [] : [NEON], anim: hill ? anim : null,
      fore,
      grade: makeGrade({ top: 'rgba(20,30,50,0.25)', bottom: 'rgba(255,200,120,0.05)', vig: 'rgba(10,10,20,0.4)' }),
    });
  };
  Y.JUNCTION_GEO = { S, LEN };
})(window.Y);
