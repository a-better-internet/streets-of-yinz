'use strict';
// Stage 7 — Millvale on a rainy night. Down off the bridge into the river town:
// the shops on North Avenue (with the old high-water mark painted on the wall),
// the borough building and library, the climb up the hill past frame houses on
// stone walls and the city steps, the railroad crossing, the bridge over the creek,
// and the brewery's beer garden by the tanks. Everything is wet: the street and
// sidewalk mirror the lit windows, and the rain shows in the lamp light.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, brickTex, stoneTex, grime, winDetail, poster, graffiti, baseShadow, makeGrade, BASE_Y, CURB_Y, hillCanvas, hillBase, hillLift, hillBand, stonePlinth, SLOPE_EXT } = Y.BGU;
  const PAR = { ridge: 0.06, far: 0.2, mid: 0.45 };
  const RR_X = 2280, CREEK_X = 2730, BREW_X = 3080, GARDEN_X = 4380;
  const LIT = ['#ffe0a0', '#ffd080', '#fff0c8', '#ffc870'];
  const LAMPS = [300, 696, 1226, 1640, 2040, 2620, 2840, 3500, 4000, 4640, 5050];
  const WET = 'rgba(170,190,220,0.55)'; // rain sheen on ledges, sills and railings

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 170);
    gr.addColorStop(0, '#0a0e18'); gr.addColorStop(0.6, '#1a2232'); gr.addColorStop(1, '#3a3a48');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const lo = g.createLinearGradient(0, 90, 0, 170); lo.addColorStop(0, 'rgba(120,90,70,0)'); lo.addColorStop(1, 'rgba(120,90,70,0.28)'); // town glow under the cloud
    g.fillStyle = lo; g.fillRect(0, 90, W, 80);
    const rnd = Y.rng(701);
    for (let i = 0; i < 26; i++) { // low, heavy rain clouds
      const x = rnd() * W, y = 10 + rnd() * 80, w = 50 + rnd() * 90;
      g.fillStyle = `rgba(${40 + rnd() * 20},${46 + rnd() * 20},${62 + rnd() * 20},0.75)`; g.beginPath(); g.ellipse(x, y, w, 10 + rnd() * 10, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(120,110,120,0.18)'; g.beginPath(); g.ellipse(x, y + 6, w * 0.8, 4, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 14; i++) { const x = rnd() * W; g.fillStyle = 'rgba(90,100,120,0.10)'; g.fillRect(x, 40 + rnd() * 40, 20 + rnd() * 30, 130); } // rain curtains
    return c;
  }
  function hillHouses(g, rnd, w, hy, col, lit, s) {
    for (let x = 0; x < w; x += 9 * s + rnd() * 10 * s) {
      const y = hy(x) + 4 + rnd() * 34, c2 = Y.shade(col, 0.85 + rnd() * 0.3);
      R(g, c2, x, y - 9 * s, 7 * s, 9 * s); poly(g, Y.shade(c2, 0.8), [x - 1, y - 9 * s, x + 7 * s + 1, y - 9 * s, x + 3.5 * s, y - 13 * s]);
      if (rnd() < lit) R(g, LIT[Math.floor(rnd() * 4)], x + 2 * s, y - 6 * s, 2 * s, 2 * s);
      if (rnd() < lit * 0.5) R(g, LIT[Math.floor(rnd() * 4)], x + 2 * s, y - 3 * s, 2 * s, 2 * s);
    }
  }
  function mist(g, w, y0, y1, a) {
    const m = g.createLinearGradient(0, y0, 0, y1); m.addColorStop(0, 'rgba(60,70,90,0)'); m.addColorStop(1, `rgba(60,70,90,${a})`);
    g.fillStyle = m; g.fillRect(0, y0, w, y1 - y0);
  }
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(711);
    const hy = (x) => 70 + Math.sin(x * 0.011) * 14 + Math.sin(x * 0.037) * 5;
    g.fillStyle = '#141c22'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x)); g.lineTo(w, 200); g.fill();
    g.fillStyle = '#18222a'; for (let x = 0; x < w; x += 5) { g.beginPath(); g.arc(x, hy(x) + 2, 4 + rnd() * 3, 0, 7); g.fill(); }
    hillHouses(g, rnd, w, hy, '#2a2a34', 0.4, 0.8);
    mist(g, w, 70, 150, 0.45);
    return c;
  }
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(721);
    const hy = (x) => 88 + Math.sin(x * 0.018) * 12;
    g.fillStyle = '#1e2830'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x)); g.lineTo(w, 200); g.fill();
    for (let x = 0; x < w; x += 6) { g.fillStyle = rnd() < 0.5 ? '#1a242a' : '#222e30'; g.beginPath(); g.arc(x, hy(x) + 1, 3 + rnd() * 3, 0, 7); g.fill(); } // tree fringe
    hillHouses(g, rnd, w, hy, '#3a3440', 0.5, 1.2);
    // twin-domed church on the hillside, lit up
    const cx = 330, cy = hy(330) + 10;
    glow(g, cx + 20, cy - 30, 70, 'rgba(255,220,160,0.22)');
    R(g, '#b8ac98', cx, cy - 34, 40, 34); poly(g, '#7a6a5a', [cx - 2, cy - 34, cx + 42, cy - 34, cx + 20, cy - 48]);
    for (const dx of [-5, 37]) { R(g, '#b8ac98', cx + dx, cy - 60, 8, 60); g.fillStyle = '#4a7a6a'; g.beginPath(); g.ellipse(cx + dx + 4, cy - 62, 5.5, 7, 0, Math.PI, 0); g.fill(); R(g, '#e8d070', cx + dx + 3.5, cy - 75, 1, 6); R(g, '#e8d070', cx + dx + 2, cy - 73, 4, 1); R(g, '#3a3440', cx + dx + 2, cy - 52, 4, 6); }
    R(g, '#ffd890', cx + 16, cy - 24, 8, 14); g.fillStyle = '#ffd890'; g.beginPath(); g.arc(cx + 20, cy - 24, 4, Math.PI, 0); g.fill();
    g.fillStyle = '#ffd890'; g.beginPath(); g.arc(cx + 20, cy - 38, 3, 0, 7); g.fill(); // rose window
    // water tower on the hilltop
    // (4 px taller than it was, so its name clears the crossing's crossbucks when the layer drops on the hill)
    g.save(); g.translate(0, -4);
    R(g, '#2a2a30', 760, 52, 2, 44); R(g, '#2a2a30', 778, 52, 2, 44); R(g, '#2a2a30', 769, 52, 2, 44); R(g, '#4a4a54', 752, 38, 36, 16); poly(g, '#4a4a54', [752, 38, 788, 38, 770, 28]);
    Y.signText(g, 'MILLVALE', 752, 41, 36, 9, { face: 'small', col: '#b8b8c0', pad: 2 });
    R(g, '#ff3030', 769, 26, 2, 2);
    g.restore();
    mist(g, w, 90, 170, 0.5);
    return c;
  }
  function buildMid() { // the rail line on its stone wall, the back of the river flats
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(731);
    for (let x = 0; x < w;) {
      const bw = 40 + Math.floor(rnd() * 40), col = ['#3a2e30', '#2e2a34', '#3a3236', '#34302c'][Math.floor(rnd() * 4)], top = 70 + rnd() * 30;
      R(g, col, x, top, bw, 140 - top); R(g, Y.shade(col, 1.2), x, top, bw, 2);
      if (rnd() < 0.5) poly(g, Y.shade(col, 0.8), [x - 1, top, x + bw + 1, top, x + bw / 2, top - 10]); // gable roof
      else if (rnd() < 0.4) { R(g, '#2a2a30', x + 6, top - 8, 2, 8); R(g, '#2a2a30', x + 4, top - 8, 6, 2); } // chimney
      for (let yy = top + 8; yy < 118; yy += 14) for (let xx = x + 5; xx < x + bw - 8; xx += 11) R(g, rnd() < 0.32 ? LIT[Math.floor(rnd() * 4)] : '#1a1820', xx, yy, 4, 7);
      x += bw + Math.floor(rnd() * 4);
    }
    mist(g, w, 80, 124, 0.35);
    stoneTex(g, rnd, 0, 126, w, 20, '#46443f');
    R(g, '#2a2a2e', 0, 122, w, 4); for (let x = 0; x < w; x += 6) R(g, '#4a3a2a', x, 121, 3, 2);
    R(g, '#6a6a70', 0, 120, w, 1);
    // telegraph poles along the line, wires sagging between them
    for (let x = 40; x < w; x += 140) { R(g, '#2a2420', x, 80, 3, 42); R(g, '#2a2420', x - 9, 84, 21, 2); for (const d of [-8, -3, 5, 10]) R(g, '#8a9a8a', x + d, 82, 1, 2); }
    g.strokeStyle = 'rgba(30,30,36,0.9)'; g.lineWidth = 1;
    for (const d of [-8, 10]) { g.beginPath(); for (let x = 40; x + 140 < w; x += 140) { g.moveTo(x + d, 83); g.quadraticCurveTo(x + 70 + d, 92, x + 140 + d, 83); } g.stroke(); }
    return c;
  }

  // ---------------------------------------------------------------- near: shop kit
  function clapboard(g, x, y, w, h, col) { R(g, col, x, y, w, h); for (let yy = y + 3; yy < y + h; yy += 3) R(g, Y.shade(col, 0.8), x, yy, w, 1); }
  function wetWall(g, rnd, x, y, w, h) { // rain-darkened wall with run-off streaks
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(10,14,30,0.05)'); gr.addColorStop(1, 'rgba(10,14,30,0.3)');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    for (let i = 0; i < w / 14; i++) R(g, 'rgba(10,14,24,0.16)', x + rnd() * w, y + 6, 1, 8 + rnd() * 40);
  }
  function sash9(g, rnd, x, y, w, h, frame, arch) { // tall narrow upper window
    R(g, frame, x - 1, y - 1, w + 2, h + 2);
    const lit = rnd() < 0.42, lc = LIT[Math.floor(rnd() * 4)];
    R(g, lit ? lc : '#1c2232', x, y, w, h);
    winDetail(g, rnd, x, y, w, h, lit ? lc : null);
    R(g, frame, x, y + Math.floor(h / 2), w, 1);
    if (arch) { g.fillStyle = frame; g.beginPath(); g.arc(x + w / 2, y, w / 2 + 2, Math.PI, 0); g.fill(); g.fillStyle = lit ? Y.shade(lc, 0.85) : '#1c2232'; g.beginPath(); g.arc(x + w / 2, y, w / 2, Math.PI, 0); g.fill(); }
    else R(g, '#8a8478', x - 2, y - 3, w + 4, 2); // stone lintel
    R(g, '#8a8478', x - 2, y + h + 1, w + 4, 2); R(g, WET, x - 2, y + h + 1, w + 4, 1);
    return lit;
  }
  function cornice(g, rnd, x, top, w, kind, col) {
    if (kind === 'parapet') { // stepped brick parapet with stone coping
      const mid = x + w / 2;
      brickTex(g, rnd, mid - 22, top - 8, 44, 8, col); R(g, '#8a8478', mid - 24, top - 10, 48, 2); R(g, '#8a8478', x - 2, top - 2, w + 4, 2); R(g, WET, x - 2, top - 2, w + 4, 1);
    } else if (kind === 'bracket') { // pressed-metal cornice on brackets
      R(g, '#2a2a30', x - 3, top - 4, w + 6, 6); R(g, '#4a4a54', x - 3, top - 4, w + 6, 1);
      for (let i = x; i < x + w; i += 9) R(g, '#2a2a30', i, top + 2, 3, 6);
      R(g, '#3a3a42', x - 1, top + 8, w + 2, 2); R(g, WET, x - 3, top - 4, w + 6, 1);
    } else { R(g, Y.shade(col, 0.6), x - 2, top - 2, w + 4, 4); R(g, WET, x - 2, top - 2, w + 4, 1); }
  }
  // one shop on North Avenue. o: col, top, frame, cornice, arch, sign, face, signBg, signFg, neon, awning,
  // canopy, interior (null = closed), grille, glass (painted window lettering), display, hang (hanging sign icon)
  function shop(g, rnd, x, w, o, L) {
    const top = o.top, col = o.col;
    if (o.frame) clapboard(g, x, top, w, BASE_Y - top, col); else brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    wetWall(g, rnd, x, top, w, BASE_Y - top);
    R(g, Y.shade(col, 0.7), x + w - 2, top, 2, BASE_Y - top);
    cornice(g, rnd, x, top, w, o.cornice, col);
    // upper floors
    const fl = Math.max(1, Math.floor((92 - top - 10) / 26)), fh = (92 - top - 10) / fl, n = Math.max(2, Math.floor((w - 14) / 20));
    for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) {
      const wx = x + 10 + i * ((w - 29) / (n - 1)), wy = top + 14 + f * fh;
      if (o.bay && i > 0 && i < n - 1) continue;
      sash9(g, rnd, wx, wy, 9, Math.min(18, fh - 8), Y.shade(col, 0.5), o.arch);
    }
    if (o.bay) { // a projecting oriel window over the shop
      const bx = x + w / 2 - 20, by = top + 12, bh = 92 - by - 4;
      R(g, '#3a3a42', bx - 2, by - 3, 44, 3); R(g, Y.shade(col, 0.6), bx, by, 40, bh); R(g, 'rgba(0,0,0,0.25)', bx, by, 8, bh);
      for (let k = 0; k < 3; k++) { const lit = rnd() < 0.6; R(g, lit ? LIT[k] : '#1c2232', bx + 3 + k * 13, by + 5, 9, bh - 12); if (lit) winDetail(g, rnd, bx + 3 + k * 13, by + 5, 9, bh - 12, LIT[k]); }
      poly(g, '#3a3a42', [bx, by + bh, bx + 40, by + bh, bx + 34, by + bh + 5, bx + 6, by + bh + 5]); R(g, WET, bx - 2, by - 3, 44, 1);
    }
    R(g, Y.shade(col, 0.6), x, 92, w, 4); R(g, WET, x, 92, w, 1); // belt course
    // sign
    const sx = x + 5, sw = w - 10;
    if (o.neon) {
      R(g, '#141418', sx, 98, sw, 14); R(g, '#2a2a30', sx, 98, sw, 1);
      glow(g, x + w / 2, 105, w * 0.45, o.neon, 0.45); // the glow first, so the tubes stay crisp on top
      Y.signText(g, o.sign, sx, 98, sw, 14, { face: o.face, col: o.signFg, max: 11, shadow: Y.shade(o.signFg, 0.4) });
      if (o.neonList) o.neonList.push({ x: sx, y: 98, w: sw, h: 14 });
    } else {
      R(g, Y.shade(o.signBg, 0.6), sx - 1, 97, sw + 2, 16); R(g, o.signBg, sx, 98, sw, 14); R(g, Y.shade(o.signBg, 1.4), sx, 98, sw, 1);
      Y.signText(g, o.sign, sx, 98, sw, 14, { face: o.face, col: o.signFg, max: 10, wrap: o.wrap });
      for (const lx of [sx + 8, sx + sw - 10]) { R(g, '#1a1a1e', lx, 92, 1, 4); R(g, '#1a1a1e', lx, 92, 4, 1); R(g, '#3a3a40', lx + 2, 93, 3, 2); glow(g, lx + 3, 98, 10, 'rgba(255,220,160,0.35)'); } // gooseneck lamps
    }
    // awning or canopy
    if (o.awning) {
      const ac = o.awning;
      for (let i = 0; i < w - 8; i += 6) poly(g, ac[(i / 6) % ac.length], [x + 4 + i, 113, x + 10 + i, 113, x + 11 + i, 121, x + 3 + i, 121]);
      for (let i = 0; i < w - 8; i += 6) { g.fillStyle = Y.shade(ac[(i / 6) % ac.length], 0.75); g.beginPath(); g.arc(x + 7 + i, 121, 3, 0, Math.PI); g.fill(); }
      R(g, WET, x + 3, 113, w - 6, 1);
      for (let i = 0; i < w / 10; i++) R(g, 'rgba(190,210,240,0.5)', x + 5 + rnd() * (w - 10), 126 + rnd() * 30, 1, 2); // drips off the edge
    } else if (o.canopy) { R(g, '#2a2a30', x + 2, 113, w - 4, 4); R(g, '#5a5a64', x + 2, 113, w - 4, 1); R(g, WET, x + 2, 117, w - 4, 1); }
    // storefront glass + recessed door
    const gy = 124, gh = BASE_Y - gy - 8, lit = o.interior;
    R(g, '#241e1a', x + 4, gy - 2, w - 8, gh + 8);
    const dw = 16, dx = o.doorLeft ? x + 8 : x + w - 8 - dw;
    const gx0 = o.doorLeft ? dx + dw + 2 : x + 6, gx1 = o.doorLeft ? x + w - 6 : dx - 2;
    const gr = g.createLinearGradient(0, gy, 0, gy + gh);
    if (lit) { gr.addColorStop(0, Y.shade(lit, 0.55)); gr.addColorStop(1, lit); } else { gr.addColorStop(0, '#141a28'); gr.addColorStop(1, '#222c40'); }
    g.fillStyle = gr; g.fillRect(gx0, gy, gx1 - gx0, gh);
    if (lit && o.display) o.display(g, gx0, gy, gx1 - gx0, gh, rnd);
    // a transom bar under the window lettering; the mullions start below it, clear of the letters
    if (o.glass) R(g, '#3a2a20', gx0, gy + 12, gx1 - gx0, 1);
    for (let k = 1; k < 3; k++) R(g, '#3a2a20', gx0 + k * (gx1 - gx0) / 3, o.glass ? gy + 12 : gy, 1, o.glass ? gh - 12 : gh);
    g.globalAlpha = 0.16; poly(g, '#ffffff', [gx0 + 6, gy, gx0 + 16, gy, gx0 + 6, gy + gh, gx0 - 4, gy + gh]); g.globalAlpha = 1;
    if (o.glass) Y.signText(g, o.glass, gx0 + 4, gy + 3, gx1 - gx0 - 8, 8, { face: 'small', col: lit ? '#fff8e0' : '#c8b878', pad: 1 });
    R(g, '#1a1410', dx - 1, gy - 4, dw + 2, gh + 12); R(g, lit ? Y.shade(lit, 0.7) : '#1a2236', dx + 2, gy, dw - 4, 7); // transom
    R(g, '#3a2a1c', dx + 1, gy + 8, dw - 2, gh); R(g, lit ? Y.shade(lit, 0.8) : '#1a2236', dx + 4, gy + 11, dw - 8, gh - 16); R(g, '#d8b060', dx + dw - 5, gy + 22, 1, 3);
    if (o.grille) { R(g, 'rgba(90,94,104,0.9)', gx0, gy - 1, gx1 - gx0, gh + 2); for (let yy = gy; yy < gy + gh; yy += 2) R(g, 'rgba(50,52,60,0.9)', gx0, yy, gx1 - gx0, 1); R(g, '#3a3a40', gx0 - 1, gy - 3, gx1 - gx0 + 2, 3); }
    R(g, Y.shade(col, 0.45), x + 4, BASE_Y - 8, w - 8, 6); R(g, '#6a6a70', dx - 1, BASE_Y - 2, dw + 2, 2);
    if (rnd() < 0.7) poster(g, rnd, x + 1, 128 + rnd() * 12);
    if (o.hang) { // hanging sign on an iron bracket
      const hx = x + (o.doorLeft ? w - 30 : 6); R(g, '#1a1a1e', hx, 110, 26, 2); R(g, '#1a1a1e', hx + 4, 112, 1, 3); R(g, '#1a1a1e', hx + 21, 112, 1, 3);
    }
    if (o.downspout !== false) { const px = o.doorLeft ? x + w - 4 : x + 1; R(g, '#3a3e44', px, top + 2, 2, BASE_Y - top - 2); R(g, '#5a5e66', px, top + 2, 1, BASE_Y - top - 2); R(g, '#3a3e44', px - 1, BASE_Y - 3, 4, 3); }
    if (lit) { glow(g, x + w / 2, gy + gh, w * 0.55, 'rgba(255,200,120,0.18)'); L.push({ x: (gx0 + gx1) / 2, w: gx1 - gx0, col: lit }); }
    if (o.neon) L.push({ x: x + w / 2, w: w * 0.5, col: o.neon, top: true });
  }
  const DISPLAY = {
    bikes(g, x, y, w, h) { for (let k = 0; k < 2; k++) { const bx = x + 8 + k * 30, by = y + h - 8; g.strokeStyle = '#2a2a30'; g.lineWidth = 1; for (const d of [0, 16]) { g.beginPath(); g.arc(bx + d, by, 5, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + 7, by - 7); g.lineTo(bx + 16, by); g.moveTo(bx + 7, by - 7); g.lineTo(bx + 14, by - 8); g.stroke(); } },
    pierogi(g, x, y, w, h) { for (let i = 0; i < 4; i++) { g.fillStyle = '#f4e4b0'; g.beginPath(); g.arc(x + 8 + i * 9, y + h - 6, 4, Math.PI, 0); g.fill(); } R(g, '#ffffff', x + 3, y + h - 6, w - 6, 2); R(g, '#8a1e1e', x + 4, y + 15, w - 8, 1); }, // a shelf rail below the window lettering
    tattoo(g, x, y, w, h) { for (let k = 0; k < 6; k++) R(g, ['#ff4060', '#40c0ff', '#f0d060'][k % 3], x + 4 + (k % 3) * 12, y + 12 + Math.floor(k / 3) * 10, 8, 7); },
    records(g, x, y, w, h) { for (let k = 0; k < Math.floor(w / 13); k++) { R(g, ['#c84030', '#3060a0', '#e0c040', '#40a060'][k % 4], x + 3 + k * 13, y + 12, 11, 11); g.fillStyle = '#141414'; g.beginPath(); g.arc(x + 8 + k * 13, y + 17, 3, 0, 7); g.fill(); } },
    cafe(g, x, y, w, h) { for (let k = 0; k < 3; k++) { R(g, '#3a2a1a', x + 6 + k * 16, y + h - 12, 10, 2); R(g, '#2a1e1a', x + 8 + k * 16, y + h - 22, 5, 9); g.fillStyle = '#2a1e1a'; g.beginPath(); g.arc(x + 10.5 + k * 16, y + h - 24, 3, 0, 7); g.fill(); } },
    laundry(g, x, y, w, h) { for (let k = 0; k < Math.floor((w - 4) / 15); k++) { R(g, '#e8ecf0', x + 3 + k * 15, y + h - 20, 13, 18); R(g, '#3a4050', x + 3 + k * 15, y + h - 20, 13, 3); g.fillStyle = '#6a90b8'; g.beginPath(); g.arc(x + 9.5 + k * 15, y + h - 9, 4, 0, 7); g.fill(); } },
  };

  // ---------------------------------------------------------------- near: landmarks
  // public city steps up the hill (the kit's, with the street sign hung right of its post, clear
  // of the house next door, and wide enough for the condensed face)
  // On the hill (D40) the flight starts at the street at its downhill (left) foot; the brush behind it is
  // cut off along the rising ground, so nothing hangs over the sidewalk and nothing floats
  function cityStep(g, rnd, x, w, name, poles, hill) {
    const d = hill ? hill.y(x) : 0;
    g.save();
    if (hill) { g.beginPath(); g.moveTo(x, -400); g.lineTo(x + w, -400); for (let xx = x + w; xx >= x; xx--) g.lineTo(xx, BASE_Y + hill.y(xx)); g.closePath(); g.clip(); }
    g.translate(0, d);
    R(g, '#2a3a2a', x, 40, w, BASE_Y - 40 + 24); // the hill behind: brush
    for (let k = 0; k < 30; k++) { g.fillStyle = ['#2e4a2e', '#3a5a34', '#24402a'][k % 3]; g.beginPath(); g.arc(x + rnd() * w, 40 + rnd() * (BASE_Y - 60), 5 + rnd() * 8, 0, 7); g.fill(); }
    const n = 22;
    for (let k = 0; k < n; k++) {
      const yy = BASE_Y - 4 - k * 5.4, xx = x + 8 + k * ((w - 34) / n);
      R(g, '#a8a8a2', xx, yy, 18, 4); R(g, '#c8c8c2', xx, yy, 18, 1); R(g, '#6a6a64', xx, yy + 4, 18, 2);
    }
    g.strokeStyle = '#b8bcc0'; g.lineWidth = 1;
    for (const off of [-1, 19]) { g.beginPath(); g.moveTo(x + 8 + off, BASE_Y - 12); g.lineTo(x + 8 + off + (w - 34), BASE_Y - 12 - n * 5.4); g.stroke(); }
    let sx = x + 1; // the sign and its post step aside from any utility pole
    for (const p of poles || []) if (p + 3 > sx && p < sx + 52) sx = p + 56 <= x + w ? p + 4 : p - 53;
    R(g, '#5a5a5a', sx + 3, BASE_Y - 40, 2, 40); R(g, '#1e5a30', sx, BASE_Y - 47, 52, 11); R(g, '#e8f0e8', sx + 1, BASE_Y - 46, 50, 1);
    Y.signText(g, name, sx, BASE_Y - 45, 52, 9, { face: 'condensed', col: '#ffffff', padY: 1 });
    g.restore();
  }
  function floodMark(g, rnd, x0, x1, gx) { // the town remembers the high water
    R(g, 'rgba(60,90,120,0.22)', x0, 147, x1 - x0, BASE_Y - 151);
    for (let x = x0; x < x1; x += 3) R(g, rnd() < 0.8 ? '#dde4ee' : '#8a9ab0', x, 146, 3, 1);
    // a flood staff gauge on its post at the curb
    R(g, '#3a3e44', gx, 96, 3, BASE_Y + 8 - 96); R(g, '#f0f0f0', gx - 6, 100, 6, 70);
    for (let y = 102; y < 170; y += 4) R(g, '#1a1a1a', gx - 6, y, y % 16 === 6 ? 5 : 3, 1);
    R(g, '#c02020', gx - 8, 145, 12, 2);
    R(g, '#1a2a3a', gx + 4, 126, 52, 20); R(g, '#6a7a8a', gx + 4, 126, 52, 1);
    Y.signText(g, 'HIGH WATER', gx + 4, 127, 52, 9, { face: 'small', col: '#e8f0f8', pad: 1 });
    Y.signText(g, 'SEPT 17 2004', gx + 4, 136, 52, 9, { face: 'small', col: '#f0d070', pad: 1 });
  }
  // wing(x0, x1, fn): how the library wing is placed (on the hill it stands a step up the slope, on a plinth)
  function borough(g, rnd, x, L, wing) { // the borough building, with the library wing
    const w = 220, top = 46;
    stoneTex(g, rnd, x, top, w, BASE_Y - top, '#7a7468'); wetWall(g, rnd, x, top, w, BASE_Y - top);
    R(g, '#5a5448', x - 4, top - 4, w + 8, 6); R(g, WET, x - 4, top - 4, w + 8, 1);
    poly(g, '#6a6458', [x + 50, top - 4, x + 170, top - 4, x + 110, top - 22]); poly(g, '#7a7468', [x + 58, top - 6, x + 162, top - 6, x + 110, top - 19]);
    g.fillStyle = '#c8c0a8'; g.beginPath(); g.arc(x + 110, top - 11, 4, 0, 7); g.fill(); R(g, '#3a3428', x + 110, top - 13, 1, 3); R(g, '#3a3428', x + 110, top - 11, 2, 1); // clock
    R(g, '#4a463c', x + 50, top + 4, 120, 12); Y.signText(g, 'BOROUGH OF MILLVALE', x + 50, top + 4, 120, 12, { face: 'serif', col: '#d8d0b8', max: 9 });
    for (let k = 0; k < 4; k++) { const cx = x + 58 + k * 32; R(g, '#a8a090', cx, top + 18, 8, BASE_Y - top - 30); R(g, '#c8c0b0', cx + 1, top + 18, 2, BASE_Y - top - 30); R(g, '#8a8478', cx - 2, top + 16, 12, 3); R(g, '#8a8478', cx - 2, BASE_Y - 14, 12, 3); }
    for (const wx of [x + 12, x + 32, x + 180, x + 200]) for (const wy of [66, 108]) sash9(g, rnd, wx, wy, 10, 22, '#4a463c', wy > 100);
    for (const wx of [x + 72, x + 136]) sash9(g, rnd, wx, 66, 10, 22, '#4a463c');
    R(g, '#2a2018', x + 96, 112, 28, BASE_Y - 124); R(g, '#ffd890', x + 99, 116, 10, 20); R(g, '#ffd890', x + 111, 116, 10, 20); R(g, '#3a2a1a', x + 109, 116, 2, 20);
    g.fillStyle = '#ffd890'; g.beginPath(); g.arc(x + 110, 112, 12, Math.PI, 0); g.fill(); R(g, '#4a463c', x + 109, 100, 2, 12);
    for (let k = 0; k < 3; k++) R(g, Y.shade('#8a8478', 1 - k * 0.08), x + 46 - k * 4, BASE_Y - 12 + k * 4, 128 + k * 8, 4); // front steps
    for (const lx of [x + 86, x + 132]) { R(g, '#1a1a1e', lx, 120, 2, 30); R(g, '#e8f0c8', lx - 2, 114, 6, 7); glow(g, lx + 1, 117, 16, 'rgba(255,240,200,0.5)'); }
    L.push({ x: x + 110, w: 24, col: '#ffd890' });
    // library wing: lower brick, big arched reading-room windows with the shelves showing
    const lx = x + w + 4, lw = 110;
    (wing || ((a, b, f) => f()))(lx - 2, lx + lw + 2, () => {
    brickTex(g, rnd, lx, 88, lw, BASE_Y - 88, '#6a3e30'); wetWall(g, rnd, lx, 88, lw, BASE_Y - 88);
    R(g, '#8a8478', lx - 2, 84, lw + 4, 5); R(g, WET, lx - 2, 84, lw + 4, 1);
    for (let k = 0; k < 3; k++) {
      const wx = lx + 8 + k * 34;
      R(g, '#3a2418', wx - 2, 102, 26, 44); g.fillStyle = '#3a2418'; g.beginPath(); g.arc(wx + 11, 102, 13, Math.PI, 0); g.fill();
      R(g, '#ffe2a8', wx, 102, 22, 42); g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(wx + 11, 102, 11, Math.PI, 0); g.fill();
      for (const sy of [112, 124, 136]) { R(g, '#6a4a2a', wx, sy + 7, 22, 1); for (let b = 0; b < 21; b += 2) R(g, ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#c8a040', '#5a3a6a'][Math.floor(rnd() * 5)], wx + b, sy + 1 + Math.floor(rnd() * 2), 2, 6 - Math.floor(rnd() * 2)); }
      R(g, '#3a2418', wx + 10, 92, 2, 52); R(g, '#8a8478', wx - 3, 146, 28, 2);
      L.push({ x: wx + 11, w: 18, col: '#ffe2a8' });
    }
    R(g, '#1e3a6a', lx + 14, 150, 64, 20); R(g, '#3a5a8a', lx + 14, 150, 64, 1);
    Y.signText(g, 'COMMUNITY', lx + 14, 152, 64, 7, { face: 'serif', col: '#f0f0f0', padY: 0 }); Y.signText(g, 'LIBRARY', lx + 14, 161, 64, 7, { face: 'serif', col: '#f0f0f0', padY: 0 });
    R(g, '#2a4a8a', lx + 92, BASE_Y - 20, 14, 18); R(g, '#1a2a5a', lx + 92, BASE_Y - 20, 14, 3); R(g, '#c8c8d0', lx + 95, BASE_Y - 14, 8, 1); // book return
    });
    // flag on a bracket over the door
    g.strokeStyle = '#c8c8c8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 40, 64); g.lineTo(x + 22, 52); g.stroke();
    R(g, '#e8e8e8', x + 8, 52, 14, 9); for (let k = 0; k < 3; k++) R(g, '#b02a2a', x + 8, 53 + k * 3, 14, 1); R(g, '#2a3a7a', x + 16, 52, 6, 5);
    return w + 4 + lw;
  }
  function hillBack(g, rnd, x0, x1, hill) { // the hillside rising behind the houses: brush, trees, more houses higher up
    const gy = (x) => (hill ? hill.y(x) : 0); // the hillside climbs with the street (D40); what stands on it is upright
    const hy = (x) => 44 - (x - x0) * 0.02 + Math.sin(x * 0.03) * 5 + gy(x);
    g.fillStyle = '#182018'; g.beginPath(); g.moveTo(x0, BASE_Y + gy(x0)); for (let x = x0; x <= x1; x += 4) g.lineTo(x, hy(x)); g.lineTo(x1, hy(x1)); for (let x = x1; x >= x0; x -= 2) g.lineTo(x, BASE_Y + gy(x)); g.fill();
    for (let x = x0; x < x1; x += 14 + rnd() * 18) Y.BGU.foliage(g, rnd, x, hy(x) + 4, 8 + rnd() * 7, ['#121a14', '#1a261c', '#22321f', '#34482c']);
    for (let x = x0 + 10; x < x1 - 20; x += 30 + rnd() * 30) {
      const y = Math.round(hy(x) + 16 + rnd() * 20), c2 = ['#4a4a54', '#5a5048', '#3e4a52'][Math.floor(rnd() * 3)];
      R(g, c2, x, y, 14, 20); poly(g, Y.shade(c2, 0.7), [x - 2, y, x + 16, y, x + 7, y - 9]);
      if (rnd() < 0.6) { R(g, LIT[Math.floor(rnd() * 4)], x + 3, y + 5, 3, 4); glow(g, x + 4, y + 7, 8, 'rgba(255,210,140,0.3)'); }
      if (rnd() < 0.4) R(g, LIT[Math.floor(rnd() * 4)], x + 8, y + 12, 3, 4);
    }
    g.fillStyle = 'rgba(40,50,60,0.28)'; // rain haze
    for (let x = x0; x < x1;) { const d = gy(x); let x2 = x + 1; while (x2 < x1 && gy(x2) === d) x2++; g.fillRect(x, 30 + d, x2 - x, BASE_Y - 30); x = x2; }
  }
  function utilityPoles(g, xs, top, hill) { // wooden poles with sagging wires along the hill street
    const gy = (x) => (hill ? hillBase(hill, x, x + 3) : 0);
    for (const x of xs) { g.save(); g.translate(0, gy(x)); R(g, '#3a2e24', x, top, 3, BASE_Y + 8 - top); R(g, '#2a221a', x - 10, top + 4, 23, 2); R(g, '#2a221a', x - 7, top + 14, 17, 2); for (const d of [-9, -2, 4, 11]) R(g, '#9aaa9a', x + d, top + 2, 1, 2); R(g, '#4a4e54', x + 4, top + 18, 6, 9); R(g, WET, x, top, 1, BASE_Y - top); g.restore(); }
    g.strokeStyle = 'rgba(20,20,24,0.95)'; g.lineWidth = 1;
    for (let i = 0; i + 1 < xs.length; i++) for (const [d, s] of [[-9, 9], [11, 7], [-6, 12]]) { const a = xs[i], b = xs[i + 1], ya = top + 3 + (s === 12 ? 11 : 0) + gy(a), yb = top + 3 + (s === 12 ? 11 : 0) + gy(b); g.beginPath(); g.moveTo(a + d, ya); g.quadraticCurveTo((a + b) / 2, (ya + yb) / 2 + s * 1.6, b + d, yb); g.stroke(); }
  }
  function crossing(g, x) { // railroad crossing: crossbuck, twin red lights, the gate arm raised
    R(g, '#d8d8d8', x - 1, 60, 3, BASE_Y + 10 - 60); for (let y = 66; y < BASE_Y; y += 12) R(g, '#1a1a1a', x - 1, y, 3, 6);
    for (const a of [0.5, -0.5]) { g.save(); g.translate(x + 0.5, 66); g.rotate(a); R(g, '#f4f4f4', -20, -3, 40, 6); R(g, '#1a1a1a', -20, -3, 40, 1); g.restore(); }
    R(g, '#1a1a1a', x - 14, 84, 30, 3); for (const dx of [-12, 10]) { g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + dx, 92, 6, 0, 7); g.fill(); g.fillStyle = '#4a1010'; g.beginPath(); g.arc(x + dx, 92, 4, 0, 7); g.fill(); R(g, '#1a1a1a', x + dx - 6, 85, 12, 2); }
    R(g, '#f4f4f4', x - 3, 104, 8, 10); Y.signText(g, '2', x - 3, 104, 8, 10, { face: 'pixel', col: '#1a1a1a', pad: 1 }); // two tracks
    R(g, '#4a4a52', x + 3, 118, 10, 16); R(g, '#6a6a72', x + 3, 118, 10, 1); // gate mechanism
    for (let y = 40; y < 120; y += 8) R(g, (y / 8) % 2 ? '#e8e8e8' : '#c02020', x + 7, y, 3, 8); // arm up, striped
    R(g, '#2a2a2e', x + 4, 132, 8, 6); R(g, WET, x - 1, 60, 1, 110);
  }
  function railCorridor(g, rnd, x0, x1) { // the tracks running back from the street into the dark
    R(g, '#1c2418', x0, 136, x1 - x0, BASE_Y - 136);
    for (let i = 0; i < (x1 - x0) * 0.8; i++) R(g, rnd() < 0.5 ? '#2a3a22' : '#141c12', x0 + rnd() * (x1 - x0), 132 + rnd() * (BASE_Y - 132), 1, 2 + rnd() * 4); // weeds
    const c = RR_X + 4, hz = 128;
    poly(g, '#3a3430', [RR_X - 44, BASE_Y, RR_X + 48, BASE_Y, c + 10, hz, c - 10, hz]);
    for (let i = 0; i < 260; i++) { const t = rnd(), y = hz + t * (BASE_Y - hz), hw = 10 + t * 36; R(g, rnd() < 0.5 ? '#4a4440' : '#2a2624', c - hw + rnd() * hw * 2, y, 1, 1); }
    for (let t = 0.02; t < 1; t += 0.06 + t * 0.06) { const y = hz + t * t * (BASE_Y - hz), hw = 9 + t * t * 38; R(g, '#2a2018', c - hw, y, hw * 2, 1 + Math.floor(t * 2)); } // ties
    for (const s of [-30, -12, 12, 30]) { g.strokeStyle = '#9a9aa4'; g.lineWidth = 1; g.beginPath(); g.moveTo(c + s * 0.22, hz); g.lineTo(c + s * 1.1, BASE_Y); g.stroke(); }
    // relay hut, a signal mast down the line, the warning sign, a chain-link fence
    const hx = x0 + 18; R(g, '#7a7e84', hx, 128, 34, 42); R(g, '#5a5e64', hx - 2, 124, 38, 5); R(g, '#5a5e64', hx + 4, 136, 10, 26); for (let k = 0; k < 4; k++) R(g, '#4a4e54', hx + 20, 134 + k * 4, 10, 2); R(g, WET, hx - 2, 124, 38, 1);
    R(g, '#2a2a2e', c + 30, 100, 2, 30); R(g, '#1a1a1e', c + 27, 96, 8, 12); R(g, '#40ff80', c + 29, 98, 3, 3); glow(g, c + 30, 99, 8, 'rgba(60,255,120,0.5)'); R(g, '#3a3a20', c + 29, 103, 3, 3);
    for (const [a, b] of [[x0, RR_X - 70], [RR_X + 76, x1]]) { for (let x = a; x < b; x += 3) R(g, 'rgba(150,150,160,0.35)', x, 146, 1, 24); R(g, '#7a7a82', a, 145, b - a, 1); for (let x = a; x < b; x += 30) R(g, '#5a5a62', x, 143, 2, 27); }
    // the warning sign, clear of the crossing gear and in front of the fence: three short lines
    R(g, '#3a3a40', x1 - 18, 150, 2, 20); R(g, '#e8e8e8', x1 - 31, 128, 29, 22); R(g, '#9a9aa0', x1 - 31, 149, 29, 1);
    for (const [t, ty] of [['DO NOT', 130], ['STOP ON', 137], ['TRACKS', 144]]) Y.signText(g, t, x1 - 31, ty, 29, 5, { face: 'small', col: '#1a1a1a', pad: 1, padY: 0 });
  }
  function creekBridge(g, rnd, x0, x1) { // the bridge over the creek: open balustrade, the run below
    const gz = g.createLinearGradient(0, 120, 0, BASE_Y); gz.addColorStop(0, '#141c1c'); gz.addColorStop(1, '#0a0e12');
    g.fillStyle = gz; g.fillRect(x0, 110, x1 - x0, BASE_Y - 110);
    for (const tx of [x0 + 40, x1 - 60]) { R(g, '#6a665a', tx, 84, 5, 50); R(g, '#8a8676', tx + 3, 84, 1, 50); g.strokeStyle = '#6a665a'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + 2, 100); g.lineTo(tx - 18, 82); g.moveTo(tx + 3, 94); g.lineTo(tx + 20, 76); g.stroke(); for (let k = 0; k < 6; k++) Y.BGU.foliage(g, rnd, tx + (rnd() - 0.5) * 60, 72 + rnd() * 24, 9 + rnd() * 6, ['#0e1612', '#16221a', '#1e2e20', '#2e4028']); } // sycamores on the bank
    for (let x = x0; x < x1; x += 12 + rnd() * 14) Y.BGU.foliage(g, rnd, x, 112 + rnd() * 12, 10 + rnd() * 8, ['#0e1612', '#16221a', '#1e2e20', '#2e4028']); // trees down the banks
    const wy = 152; R(g, '#18283a', x0, wy, x1 - x0, 12);
    for (let i = 0; i < (x1 - x0) / 4; i++) R(g, rnd() < 0.6 ? 'rgba(255,210,140,0.35)' : 'rgba(160,200,255,0.3)', x0 + rnd() * (x1 - x0), wy + 1 + rnd() * 10, 2 + rnd() * 5, 1);
    // balustrade
    R(g, '#8a8a84', x0 - 4, 136, x1 - x0 + 8, 5); R(g, '#a8a8a0', x0 - 4, 136, x1 - x0 + 8, 1); R(g, WET, x0 - 4, 137, x1 - x0 + 8, 1);
    for (let x = x0 + 4; x < x1 - 4; x += 8) { R(g, '#7a7a74', x, 141, 4, 25); R(g, '#9a9a92', x, 141, 1, 25); }
    R(g, '#6a6a64', x0 - 4, 164, x1 - x0 + 8, 6);
    for (const px of [x0 - 6, (x0 + x1) / 2 - 7, x1 - 8]) { stoneTex(g, rnd, px, 128, 14, BASE_Y - 128, '#7a7a72'); R(g, '#9a9a92', px - 2, 125, 18, 4); }
    const mx = (x0 + x1) / 2; R(g, '#2a3a2a', mx - 28, 142, 56, 13); R(g, '#8a9a6a', mx - 28, 142, 56, 1);
    Y.signText(g, "GIRTY'S RUN", mx - 28, 143, 56, 11, { face: 'serif', col: '#d8e0c0', max: 9 });
  }
  function mural(g, rnd, x0, x1) {
    brickTex(g, rnd, x0, 92, x1 - x0, BASE_Y - 92, '#5a3a30'); R(g, '#8a8478', x0 - 2, 88, x1 - x0 + 4, 5); R(g, WET, x0 - 2, 88, x1 - x0 + 4, 1);
    const mx = x0 + 8, mw = x1 - x0 - 16, my = 98, mh = BASE_Y - 108;
    const mg = g.createLinearGradient(0, my, 0, my + mh); mg.addColorStop(0, '#2a3a6a'); mg.addColorStop(0.5, '#5a4a7a'); mg.addColorStop(1, '#1a5a7a');
    g.fillStyle = mg; g.fillRect(mx, my, mw, mh);
    g.fillStyle = '#f0d890'; g.beginPath(); g.arc(mx + 30, my + 14, 7, 0, 7); g.fill();
    // the hill with its houses and the twin domes, painted
    poly(g, '#2a3a4a', [mx, my + 40, mx + 50, my + 22, mx + 120, my + 30, mx + 180, my + 18, mx + mw, my + 32, mx + mw, my + 46, mx, my + 46]);
    for (let k = 0; k < 14; k++) { const hx = mx + 8 + k * (mw - 16) / 14, hy2 = my + 32 + (k % 3) * 3; R(g, ['#e8d8a8', '#c86a5a', '#a8c8d8', '#e8e4d8'][k % 4], hx, hy2, 8, 8); poly(g, '#3a2a2a', [hx - 1, hy2, hx + 9, hy2, hx + 4, hy2 - 4]); }
    R(g, '#e8e0c8', mx + 150, my + 16, 3, 14); R(g, '#e8e0c8', mx + 162, my + 16, 3, 14); g.fillStyle = '#5aa08a'; for (const dx of [151.5, 163.5]) { g.beginPath(); g.arc(mx + dx, my + 16, 3, Math.PI, 0); g.fill(); }
    for (let k = 0; k < 5; k++) { g.strokeStyle = ['#e8f4ff', '#60c0e0'][k % 2]; g.lineWidth = 2; g.beginPath(); for (let xx = 0; xx <= mw; xx += 8) g.lineTo(mx + xx, my + 46 + k * 4 + Math.sin(xx * 0.08 + k) * 2); g.stroke(); }
    Y.signText(g, 'the Boro', mx + mw - 96, my + 2, 90, 16, { face: 'italic', lower: true, col: '#ffd060', shadow: '#1a2a4a', max: 12 });
    graffiti(g, rnd, x0 + 20, BASE_Y - 10, 30);
  }
  function smallShops(g, rnd, x, L, neon) { // laundromat + tailor between the creek and the brewery
    shop(g, rnd, x, 132, { top: 58, col: '#5a4a44', cornice: 'parapet', sign: 'SPIN CYCLE LAUNDRY', face: 'bold', signBg: '#1e5a8a', signFg: '#ffffff', canopy: true, interior: '#e8f0ff', display: DISPLAY.laundry, glass: 'OPEN 24 HRS', doorLeft: true }, L);
    shop(g, rnd, x + 136, 102, { top: 48, col: '#c8c0b0', frame: true, cornice: 'bracket', sign: 'TAILOR ALTERATIONS', face: 'tall', wrap: false, signBg: '#2a2a2a', signFg: '#e8d8a8', interior: null, grille: true }, L);
  }
  function brewery(g, rnd, x0, x1, L) {
    // A: the tall brewhouse, B: the stock house and docks, C: the old malt house with its stack
    const A1 = x0 + 400, B1 = x0 + 820;
    brickTex(g, rnd, x0, 22, A1 - x0, BASE_Y - 22, '#7a3e2a'); wetWall(g, rnd, x0, 22, A1 - x0, BASE_Y - 22);
    brickTex(g, rnd, A1, 58, B1 - A1, BASE_Y - 58, '#6e3a2a'); wetWall(g, rnd, A1, 58, B1 - A1, BASE_Y - 58);
    brickTex(g, rnd, B1, 34, x1 - B1, BASE_Y - 34, '#74402e'); wetWall(g, rnd, B1, 34, x1 - B1, BASE_Y - 34);
    for (const [a, b, t] of [[x0, A1, 22], [A1, B1, 58], [B1, x1, 34]]) { // corbel table cornice
      R(g, '#4a2016', a - 3, t - 4, b - a + 6, 5); R(g, WET, a - 3, t - 4, b - a + 6, 1);
      for (let x = a + 2; x < b - 4; x += 8) { R(g, '#5a2a1a', x, t + 1, 5, 3); R(g, '#5a2a1a', x + 1, t + 4, 3, 2); }
    }
    for (let x = x0; x < x1; x += 46) { if (x > A1 - 10 && x < A1 + 10) continue; R(g, 'rgba(70,30,20,0.5)', x, 30, 5, BASE_Y - 34); } // pilasters
    // brewhouse windows: two rows of arches; lit ones show the copper kettles
    for (let x = x0 + 16, k = 0; x < A1 - 30; x += 46, k++) for (const y of [54, 92]) {
      const r = rnd(), lit = r < 0.55, bricked = !lit && r > 0.85, wh = y < 80 ? 23 : 32; // upper row shorter, clear of the painted name
      R(g, '#3a1e14', x - 2, y - 2, 26, wh + 4); g.fillStyle = '#3a1e14'; g.beginPath(); g.arc(x + 11, y + 1, 13, Math.PI, 0); g.fill();
      if (bricked) { brickTex(g, rnd, x, y - 8, 22, wh + 8, '#64321f'); continue; }
      const wc = lit ? '#ffc870' : '#1e1a24';
      R(g, wc, x, y, 22, wh); g.fillStyle = wc; g.beginPath(); g.arc(x + 11, y + 1, 11, Math.PI, 0); g.fill();
      if (lit && y > 80 && k % 2 === 0) { g.fillStyle = '#b8682a'; g.beginPath(); g.arc(x + 11, y + 26, 10, Math.PI, 0); g.fill(); R(g, '#8a4a1a', x + 1, y + 26, 20, 6); R(g, '#d88a3a', x + 6, y + 18, 3, 2); }
      R(g, '#3a1e14', x + 10, y - 10, 2, wh + 10); R(g, '#3a1e14', x, y + 14, 22, 2); R(g, '#8a8478', x - 3, y + wh, 28, 2); R(g, WET, x - 3, y + wh, 28, 1);
      if (lit) L.push({ x: x + 11, w: 16, col: '#ffc870', a: 0.6 });
    }
    // the painted name, faded, across the top of the brewhouse, and the year on a roundel
    // (a faded cream band on the brick between the corbels and the upper arches, dark lettering)
    { const nw = Y.signMeasure('RIVERTOWN BREWING CO.', 'serif').w + 16, nx = x0 + 200 - nw / 2;
      R(g, 'rgba(214,200,168,0.82)', nx, 31, nw, 9); R(g, 'rgba(120,70,50,0.35)', nx, 39, nw, 1);
      Y.signText(g, 'RIVERTOWN BREWING CO.', nx, 31, nw, 9, { face: 'serif', col: '#3a140c', max: 9 }); }
    g.fillStyle = '#8a8478'; g.beginPath(); g.arc(x0 + 188, 80, 9, 0, 7); g.fill(); Y.signText(g, '1888', x0 + 179, 76, 18, 8, { face: 'small', col: '#2a140c', pad: 0 }); // the roundel sits in the pier between windows
    // the taproom door at the brewhouse's end
    const tx = A1 - 86;
    R(g, '#2a1a10', tx - 2, 126, 60, BASE_Y - 126); R(g, '#1a1a1e', tx - 6, 120, 68, 5); R(g, '#3a3a42', tx - 6, 120, 68, 1);
    R(g, '#e0a030', tx + 4, 106, 48, 13); Y.signText(g, 'Taproom', tx + 4, 106, 48, 13, { face: 'italic', col: '#2a1a0a', lower: true, max: 10 });
    R(g, '#ffd890', tx + 2, 130, 18, 24); R(g, '#ffd890', tx + 36, 130, 18, 24); R(g, '#4a2a14', tx + 22, 130, 12, BASE_Y - 130);
    for (let k = 0; k < 5; k++) R(g, ['#c84030', '#e0c040', '#3a8a5a', '#e8e8e8', '#6a3aa0'][k], tx + 4 + k * 3, 134, 2, 6); // tap handles
    R(g, '#3a2a1a', tx + 2, 141, 18, 2); R(g, '#2a1e1a', tx + 40, 140, 5, 10); g.fillStyle = '#2a1e1a'; g.beginPath(); g.arc(tx + 42.5, 138, 3, 0, 7); g.fill();
    R(g, '#ff3040', tx + 37, 131, 17, 7); Y.signText(g, 'OPEN', tx + 37, 131, 17, 7, { face: 'small', col: '#ffe0e0', pad: 1, padY: 1 }); glow(g, tx + 46, 133, 10, 'rgba(255,60,60,0.5)');
    L.push({ x: tx + 11, w: 16, col: '#ffd890' }); L.push({ x: tx + 45, w: 16, col: '#ffd890' });
    // stock house: high strip windows, a second ghost sign, loading docks and kegs
    for (let x = A1 + 14; x < B1 - 20; x += 34) { const lit = rnd() < 0.35; R(g, '#3a1e14', x - 1, 69, 22, 12); R(g, lit ? '#ffd890' : '#1e1a24', x, 70, 20, 10); R(g, '#3a1e14', x + 9, 70, 1, 10); R(g, WET, x - 1, 81, 22, 1); }
    R(g, 'rgba(214,200,168,0.62)', A1 + 40, 86, 300, 18); Y.signText(g, 'LAGER  -  ALE  -  PORTER', A1 + 40, 86, 300, 18, { face: 'black', col: '#3a140c', max: 12 });
    for (let k = 0; k < 3; k++) {
      const dx = A1 + 30 + k * 120; R(g, '#5a5a62', dx, 122, 80, BASE_Y - 122); for (let y = 124; y < BASE_Y; y += 5) R(g, '#4a4a52', dx, y, 80, 1);
      R(g, '#ffc020', dx, 118, 80, 4); for (let s = 0; s < 80; s += 10) R(g, '#1a1a1a', dx + s, 118, 5, 4);
      R(g, '#2a2a30', dx - 4, 112, 88, 4); R(g, WET, dx - 4, 112, 88, 1); R(g, '#ffd890', dx + 36, 116, 8, 2); glow(g, dx + 40, 120, 26, 'rgba(255,220,150,0.35)');
      L.push({ x: dx + 40, w: 10, col: '#ffd890', a: 0.4 });
    }
    for (let k = 0; k < 9; k++) { const kx = A1 + 380 + (k % 5) * 14 + (k > 4 ? 7 : 0), ky = BASE_Y - 14 - (k > 4 ? 13 : 0); R(g, '#9aa0a8', kx, ky, 12, 14); R(g, '#c8ccd2', kx + 2, ky, 3, 14); R(g, '#6a7078', kx, ky + 3, 12, 1); R(g, '#6a7078', kx, ky + 10, 12, 1); }
    // malt house: square windows, some bricked up, a fire escape, the smokestack
    for (let x = B1 + 20; x < x1 - 20; x += 38) for (const y of [52, 88, 124]) {
      const r = rnd(); R(g, '#8a8478', x - 2, y - 3, 22, 2);
      if (r < 0.2) brickTex(g, rnd, x, y, 18, 20, '#5e3020');
      else { const lit = r < 0.5; R(g, lit ? '#ffd080' : '#1e1a24', x, y, 18, 20); R(g, '#3a1e14', x + 8, y, 1, 20); R(g, '#3a1e14', x, y + 9, 18, 1); if (lit) winDetail(g, rnd, x, y, 18, 20, '#ffd080'); }
      R(g, '#8a8478', x - 2, y + 20, 22, 2); R(g, WET, x - 2, y + 20, 22, 1);
    }
    const fx = B1 + 130; for (let k = 0; k < 3; k++) { const fy = 80 + k * 36; R(g, '#1a1a1e', fx, fy, 56, 2); for (let j = 0; j < 56; j += 4) R(g, '#1a1a1e', fx + j, fy - 8, 1, 8); R(g, '#1a1a1e', fx, fy - 8, 56, 1); g.strokeStyle = '#1a1a1e'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx + (k % 2 ? 4 : 50), fy); g.lineTo(fx + (k % 2 ? 50 : 4), fy + 36); g.stroke(); R(g, WET, fx, fy, 56, 1); }
    const sx = B1 + 300; brickTex(g, rnd, sx, -20, 26, 56, '#6a3424'); R(g, '#4a2014', sx - 3, -20, 32, 6); for (let k = 0; k < 3; k++) R(g, '#4a2014', sx, 2 + k * 10, 26, 2);
  }
  function tanks(g, rnd, x, n) { // stainless fermenters behind the beer garden, with a catwalk across the tops
    for (let k = 0; k < n; k++) {
      const tx = x + k * 66, top = 34 + (k % 2) * 6;
      const gr = g.createLinearGradient(tx, 0, tx + 44, 0); gr.addColorStop(0, '#4a5058'); gr.addColorStop(0.3, '#b8c0c8'); gr.addColorStop(0.45, '#d8e0e8'); gr.addColorStop(0.7, '#7a8290'); gr.addColorStop(1, '#3a4048');
      g.fillStyle = gr; g.fillRect(tx, top + 10, 44, 104); g.beginPath(); g.ellipse(tx + 22, top + 10, 22, 10, 0, Math.PI, 0); g.fill();
      for (let y = top + 24; y < top + 112; y += 22) R(g, 'rgba(30,30,40,0.35)', tx, y, 44, 1);
      for (let i = 0; i < 10; i++) R(g, 'rgba(200,220,255,0.35)', tx + 4 + rnd() * 36, top + 14 + rnd() * 90, 1, 3 + rnd() * 6); // rain running down
      poly(g, '#5a6068', [tx, top + 114, tx + 44, top + 114, tx + 30, top + 122, tx + 14, top + 122]); // cone bottom
      R(g, '#3a3e44', tx + 4, top + 114, 3, BASE_Y - top - 114); R(g, '#3a3e44', tx + 37, top + 114, 3, BASE_Y - top - 114);
      R(g, '#8a9098', tx + 20, top + 122, 4, 8); R(g, '#c02020', tx + 18, top + 128, 8, 2); // valve
      let lx = tx + 14; for (const l of LAMPS) if (l + 2 > lx && l - 1 < lx + 16) lx = l - 18 >= tx ? l - 18 : l + 4; // keep the label clear of the street lights
      R(g, '#1a1a1a', lx, top + 56, 16, 9); Y.signText(g, 'FV' + (k + 1), lx, top + 56, 16, 9, { face: 'small', col: '#e0e0e0', pad: 1 });
    }
    const cw = 30; R(g, '#2a2e34', x - 4, cw, n * 66 - 18, 2); R(g, WET, x - 4, cw, n * 66 - 18, 1);
    for (let k = x - 4; k < x + n * 66 - 22; k += 12) R(g, '#2a2e34', k, cw - 8, 1, 8);
    R(g, '#2a2e34', x - 4, cw - 8, n * 66 - 18, 1);
    for (let y = cw; y < BASE_Y; y += 6) R(g, '#2a2e34', x - 10, y, 6, 1); R(g, '#2a2e34', x - 10, cw, 1, BASE_Y - cw); R(g, '#2a2e34', x - 5, cw, 1, BASE_Y - cw); // ladder
    R(g, '#6a7078', x, BASE_Y - 30, n * 66 - 22, 3); R(g, '#9aa0a8', x, BASE_Y - 30, n * 66 - 22, 1); // pipe manifold
  }
  function beerGarden(g, rnd, x0, x1, L) {
    tanks(g, rnd, x0 + 110, 6);
    // chain-link along the back
    for (let x = x0; x < x1; x += 5) R(g, 'rgba(160,160,170,0.3)', x, 132, 1, BASE_Y - 132);
    for (let y = 134; y < BASE_Y; y += 5) R(g, 'rgba(160,160,170,0.18)', x0, y, x1 - x0, 1);
    R(g, '#8a8a92', x0, 130, x1 - x0, 2);
    // timber gateway with the sign on its beam
    for (const px of [x0 + 6, x0 + 86]) { R(g, '#4a3220', px, 92, 7, BASE_Y - 92); R(g, '#5e4028', px + 1, 92, 2, BASE_Y - 92); }
    R(g, '#3a2818', x0, 90, 100, 5); R(g, '#2a2a2a', x0 + 10, 96, 80, 16); R(g, '#e0a030', x0 + 12, 98, 76, 12);
    Y.signText(g, 'BEER GARDEN', x0 + 12, 98, 76, 12, { face: 'black', col: '#2a1a0a', max: 10 });
    for (const lx of [x0 + 20, x0 + 80]) { R(g, '#1a1a1e', lx, 86, 1, 4); glow(g, lx, 92, 12, 'rgba(255,220,150,0.4)'); }
    // the pavilion: shed roof on posts, the outdoor bar lit underneath
    const px = x0 + 500, pw = 180;
    R(g, '#2a1e16', px, 104, pw, BASE_Y - 104);
    const bg = g.createLinearGradient(0, 110, 0, BASE_Y); bg.addColorStop(0, '#5a3a20'); bg.addColorStop(1, '#c88a40'); g.fillStyle = bg; g.fillRect(px + 4, 112, pw - 8, BASE_Y - 112);
    for (let k = 0; k < 12; k++) R(g, ['#8a5a2a', '#3a6a3a', '#c8a040', '#6a2a2a'][k % 4], px + 20 + k * 12, 120, 6, 12); // bottles on the back bar
    R(g, '#2a1e16', px + 14, 117, pw - 28, 2); R(g, '#2a1e16', px + 14, 133, pw - 28, 2);
    R(g, '#3a2818', px + 4, 146, pw - 8, 24); R(g, '#5e4028', px + 4, 146, pw - 8, 2);
    for (let k = 0; k < 8; k++) R(g, ['#c84030', '#e0c040', '#3a8a5a', '#e8e8e8'][k % 4], px + 40 + k * 14, 140, 2, 6);
    for (let k = 0; k < 3; k++) { const sx = px + 30 + k * 50; R(g, '#1e1a1a', sx, 132, 7, 14); g.fillStyle = '#1e1a1a'; g.beginPath(); g.arc(sx + 3.5, 129, 3.5, 0, 7); g.fill(); } // regulars at the bar
    poly(g, '#3a3a42', [px - 10, 106, px + pw + 10, 106, px + pw + 4, 96, px - 4, 96]); R(g, WET, px - 10, 106, pw + 20, 1);
    for (const k of [px, px + pw / 2, px + pw - 6]) R(g, '#4a3220', k, 106, 6, BASE_Y - 106);
    R(g, '#1a1a1a', px + 60, 84, 60, 12); Y.signText(g, 'ON TAP', px + 60, 84, 60, 12, { face: 'tall', col: '#f0f0e0' }); R(g, '#3a3a40', px + 70, 96, 1, 2); R(g, '#3a3a40', px + 109, 96, 1, 2);
    glow(g, px + pw / 2, 140, 90, 'rgba(255,190,110,0.25)'); L.push({ x: px + pw / 2, w: pw - 30, col: '#e8a050' });
    // a food truck parked by the gate at the far end
    const fx = x0 + 700;
    R(g, '#e8e0d0', fx, 116, 96, 44); R(g, '#c8c0b0', fx, 152, 96, 8); poly(g, '#e8e0d0', [fx + 96, 128, fx + 112, 132, fx + 112, 160, fx + 96, 160]); R(g, '#88aacc', fx + 98, 132, 10, 10);
    R(g, '#2a2a30', fx + 14, 124, 52, 22); R(g, '#ffd890', fx + 16, 126, 48, 18); R(g, '#c03a2a', fx + 12, 120, 56, 4);
    R(g, '#2a6a3a', fx + 6, 106, 84, 10); Y.signText(g, 'HALUSKI HUT', fx + 6, 106, 84, 10, { face: 'bold', col: '#ffffff' });
    R(g, '#1a1a1a', fx + 12, 156, 14, 12); R(g, '#1a1a1a', fx + 78, 156, 14, 12); R(g, '#8a8a92', fx + 16, 160, 6, 4); R(g, '#8a8a92', fx + 82, 160, 6, 4);
    L.push({ x: fx + 40, w: 40, col: '#ffd890' });
    // picnic tables, umbrellas furled against the rain
    for (let k = 0; k < 4; k++) {
      const tx = x0 + 140 + k * 92;
      R(g, '#6a4a2a', tx, BASE_Y - 12, 44, 3); R(g, WET, tx, BASE_Y - 12, 44, 1); R(g, '#5a3a1e', tx + 4, BASE_Y - 9, 3, 9); R(g, '#5a3a1e', tx + 37, BASE_Y - 9, 3, 9);
      R(g, '#6a4a2a', tx - 6, BASE_Y - 6, 56, 2);
      const uc = ['#c02a2a', '#2a6a3a', '#e0a020', '#2a4a8a'][k];
      R(g, '#3a3a3e', tx + 21, 112, 2, BASE_Y - 124); poly(g, uc, [tx + 19, 116, tx + 25, 116, tx + 23, 140, tx + 21, 140]); R(g, Y.shade(uc, 0.6), tx + 20, 128, 4, 2);
    }
  }
  function lamp(g, x) { // cobra-head street light
    R(g, '#2a2e34', x - 1, 70, 3, BASE_Y + 10 - 70); R(g, '#2a2e34', x - 3, BASE_Y + 6, 7, 5); R(g, WET, x - 1, 70, 1, BASE_Y - 70);
    g.strokeStyle = '#2a2e34'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 72); g.quadraticCurveTo(x, 60, x + 16, 62); g.stroke();
    R(g, '#3a3e44', x + 12, 60, 12, 4); R(g, '#ffe6b0', x + 14, 64, 8, 2);
    g.save(); g.globalCompositeOperation = 'lighter';
    const lg = g.createLinearGradient(0, 66, 0, BASE_Y); lg.addColorStop(0, 'rgba(255,220,160,0.16)'); lg.addColorStop(1, 'rgba(255,220,160,0.02)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(x + 14, 66); g.lineTo(x + 22, 66); g.lineTo(x + 52, BASE_Y); g.lineTo(x - 16, BASE_Y); g.fill(); g.restore();
    glow(g, x + 18, 66, 34, 'rgba(255,220,160,0.4)');
  }
  // mirror the lights in the wet sidewalk and street: broken vertical smears under each one
  function reflections(g, rnd, lights) {
    for (const l of lights) {
      const a0 = l.a == null ? 1 : l.a, hw = Math.max(2, l.w / 2);
      g.globalAlpha = 0.2 * a0; R(g, l.col, l.x - hw, BASE_Y + 2, hw * 2, CURB_Y - BASE_Y - 4); // the sheen on the slabs
      for (let y = CURB_Y + 3; y < H; y += 2) {
        const f = 1 - (y - CURB_Y) / (H - CURB_Y), ww = hw * (0.5 + rnd() * 0.5) * (l.top ? 0.6 : 1);
        if (rnd() < 0.3) continue;
        g.globalAlpha = (0.1 + rnd() * 0.16) * (0.3 + 0.7 * f) * a0; R(g, l.col, l.x - ww + (rnd() - 0.5) * 3, y, ww * 2, 1);
      }
    }
    g.globalAlpha = 1;
  }

  // The near layer. On the hill (D40) every building, pole and lamp stands upright at the ground height of
  // its footprint; the frame houses climb on stepped stone retaining walls with their stoops carried down
  // to the sidewalk (SL10); the sidewalk and street are painted flat on `gb` and laid along the hill at the end
  const WALL = stonePlinth('#6a645a');
  function buildNear(neon, hill) {
    const w = LEN + W, c = hillCanvas(w, hill), g = c.getContext('2d'), rnd = Y.rng(799), L = [];
    const bc = Y.mkCanvas(w, H + (hill ? SLOPE_EXT : 0)), gb = bc.getContext('2d');
    const lift = (x0, x1, fn, plinth) => hillLift(g, hill, x0, x1, fn, BASE_Y, plinth || null);
    // window glows stop at the building line: the sidewalk is laid in behind later and must not take them
    const above = (fn) => { g.save(); g.beginPath(); g.rect(-50, -2000, w + 100, 2000 + BASE_Y); g.clip(); fn(); g.restore(); };
    let x = 0;
    lift(0, 1000, () => {
    // ---- North Avenue: the shops that took the water
    above(() => {
    shop(g, rnd, x, 150, { top: 40, col: '#6a3a2a', cornice: 'bracket', sign: 'BORO BIKE SHOP', face: 'black', signBg: '#1e3a5a', signFg: '#f4e8c0', awning: ['#1e3a5a', '#e8e0d0'], interior: '#ffe0a0', display: DISPLAY.bikes, glass: 'REPAIRS', hang: true }, L); x += 154;
    shop(g, rnd, x, 140, { top: 30, col: '#7a4a32', cornice: 'parapet', arch: true, sign: 'Pierogi Palace', face: 'italic', neon: 'rgba(255,90,70,0.6)', signFg: '#ff6a50', neonList: neon, awning: ['#8a1e1e', '#f4e8c0'], interior: '#ffd890', display: DISPLAY.pierogi, glass: 'HOMEMADE', doorLeft: true }, L); x += 144;
    shop(g, rnd, x, 150, { top: 46, col: '#4a3a3a', cornice: 'flat', sign: 'FLOOD CITY TATTOO', face: 'mono', neon: 'rgba(255,60,120,0.6)', signFg: '#ff4080', neonList: neon, canopy: true, interior: '#e8b0c0', display: DISPLAY.tattoo, glass: 'WALK INS' }, L); x += 154;
    });
    floodMark(g, rnd, 0, x - 4, 150);
    above(() => {
    Y.HOUSES.mill(g, rnd, x + 3, 84, { wallTop: 140 }); x += 96;
    shop(g, rnd, x, 146, { top: 36, col: '#6a4a3a', cornice: 'bracket', bay: true, sign: 'RECORD EXCHANGE', face: 'serif', signBg: '#3a1e5a', signFg: '#f0d0ff', awning: ['#3a1e5a', '#d8c8e8'], interior: '#f0c890', display: DISPLAY.records, glass: 'BUY SELL TRADE' }, L); x += 150;
    shop(g, rnd, x, 158, { top: 26, col: '#7a3a2a', cornice: 'parapet', sign: 'NORTH AVE HARDWARE', face: 'tall', signBg: '#c02a2a', signFg: '#ffffff', awning: ['#c02a2a', '#f4f4f4'], interior: null, grille: true, doorLeft: true }, L); x += 162;
    shop(g, rnd, x, 136, { top: 50, col: '#d8c8a0', frame: true, cornice: 'bracket', sign: "GIRTY'S RUN CAFE", face: 'sans', signBg: '#2a5a3a', signFg: '#f4e8c0', awning: ['#2a5a3a', '#e8e0d0', '#2a5a3a', '#c8a040'], interior: '#ffd080', display: DISPLAY.cafe, glass: 'COFFEE SOUP PIE' }, L); x += 140;
    });
    });
    // ---- the borough building + library
    hillBack(g, rnd, x + 230, RR_X - 140, hill);
    { const bx = x + 4; let lw = 0; lift(bx - 4, bx + 224, () => above(() => { lw = borough(g, rnd, bx, L, (a, b, f) => lift(a, b, f, WALL)); })); x += lw + 12; }
    // ---- up the hill: frame houses perched on retaining walls, and the city steps
    const hill0 = x, poles = [hill0 + 40, hill0 + 230, hill0 + 430, hill0 + 640, RR_X - 160];
    for (let k = 0; x < RR_X - 150; k++) {
      if (k === 3) { cityStep(g, rnd, x, 92, 'CITY STEPS', poles.concat(LAMPS), hill); x += 96; continue; }
      const hw = [84, 76, 90, 80, 74][k % 5], hx = x;
      // up on its own stretch of the hill; the wall's lower tier and the stoop go down to the sidewalk
      const d = hill ? hillBase(hill, hx - 4, hx + hw + 4) : 0, drop = hill ? (xx) => hill.y(xx) - d : null;
      lift(hx - 4, hx + hw + 4, () => Y.HOUSES.mill(g, rnd, hx, hw, { wallTop: 126 + ((k * 7) % 16), insul: k === 5, drop }));
      x += hw + 4 + (k % 2) * 4;
    }
    utilityPoles(g, poles, 36, hill);
    // ---- the railroad crossing, and everything on from there: up on the hilltop, all at one height
    lift(RR_X - 146, w, () => {
    railCorridor(g, rnd, RR_X - 146, RR_X + 104);
    crossing(g, RR_X - 50); crossing(g, RR_X + 60);
    // ---- the mural wall, the creek bridge, the laundromat and the tailor
    above(() => {
    mural(g, rnd, RR_X + 104, CREEK_X - 120);
    creekBridge(g, rnd, CREEK_X - 116, CREEK_X + 106);
    smallShops(g, rnd, CREEK_X + 112, L, neon);
    // ---- the brewery and its beer garden
    brewery(g, rnd, BREW_X, GARDEN_X - 40, L);
    beerGarden(g, rnd, GARDEN_X, w, L);
    // string lights over the beer garden
    for (let k = 0; k < 6; k++) { const x0 = GARDEN_X + 100 + k * 140, x1 = x0 + 140; for (let i = 0; i <= 14; i++) { const tt = i / 14, px = x0 + (x1 - x0) * tt, py = 80 + 16 * 4 * tt * (1 - tt); R(g, '#2a2a2a', px, py, 1, 1); if (i % 2) { R(g, '#ffe8a0', px - 1, py + 1, 3, 3); glow(g, px, py + 2, 8, 'rgba(255,220,140,0.45)'); } } }
    });
    });
    for (const lx of LAMPS) { lift(lx - 3, lx + 4, () => lamp(g, lx)); L.push({ x: lx + 18, w: 8, col: '#ffe6b0', a: 0.8 }); }
    // ---- ground: rain-slick sidewalk and street, painted flat and laid along the hill
    { const g = gb;
    R(g, '#44444e', 0, BASE_Y, w, CURB_Y - BASE_Y);
    for (let xx = 0; xx < w; xx += 28) R(g, '#383842', xx, BASE_Y, 1, CURB_Y - BASE_Y);
    R(g, '#3c3c46', 0, BASE_Y + 13, w, 1);
    Y.BGU.sidewalkDetail(g, rnd, 0, w);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#14141c'); st.addColorStop(1, '#1e1e28');
    g.fillStyle = st; g.fillRect(0, CURB_Y, w, H - CURB_Y);
    R(g, '#7a7a84', 0, CURB_Y, w, 2); R(g, '#a8b0c0', 0, CURB_Y, w, 1);
    R(g, 'rgba(40,60,90,0.35)', 0, CURB_Y + 2, w, 3); // water running in the gutter
    Y.BGU.streetDetail(g, rnd, 0, w);
    for (let xx = 0; xx < w; xx += 44) R(g, '#b89020', xx, 230, 22, 2);
    // the crossing in the street: four rails in rubber panels, the RXR marking on the approach
    for (const [y0, y1] of [[BASE_Y, CURB_Y], [CURB_Y + 2, H]]) poly(g, y0 === BASE_Y ? '#4a4a52' : '#24242c', [RR_X - 44, y0, RR_X + 48, y0, RR_X + 48 + (y1 - BASE_Y) * 0.1, y1, RR_X - 44 - (y1 - BASE_Y) * 0.1, y1]);
    for (const s of [-30, -12, 12, 30]) { g.strokeStyle = '#9a9aa4'; g.lineWidth = 1; g.beginPath(); g.moveTo(RR_X + 4 + s * 1.1, BASE_Y); g.lineTo(RR_X + 4 + s * 1.1 + s * 0.12, H); g.stroke(); g.strokeStyle = '#141418'; g.beginPath(); g.moveTo(RR_X + 5 + s * 1.1, BASE_Y); g.lineTo(RR_X + 5 + s * 1.1 + s * 0.12, H); g.stroke(); }
    for (const ax of [RR_X - 190, RR_X + 170]) {
      g.strokeStyle = 'rgba(220,220,220,0.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax - 30, 206); g.lineTo(ax + 30, 224); g.moveTo(ax - 30, 224); g.lineTo(ax + 30, 206); g.stroke();
      Y.signText(g, 'R', ax - 30, 210, 14, 10, { face: 'tall', col: 'rgba(220,220,220,0.7)', pad: 0 }); Y.signText(g, 'R', ax + 16, 210, 14, 10, { face: 'tall', col: 'rgba(220,220,220,0.7)', pad: 0 });
    }
    reflections(g, rnd, L);
    // puddles: dark mirrors catching a bit of sky
    for (let i = 0; i < 46; i++) { const xx = rnd() * w, yy = CURB_Y + 10 + rnd() * 60; g.fillStyle = 'rgba(30,40,60,0.45)'; g.beginPath(); g.ellipse(xx, yy, 14 + rnd() * 20, 3 + rnd() * 2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(150,170,210,0.12)'; g.beginPath(); g.ellipse(xx - 3, yy - 1, 8, 1, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 30; i++) { const xx = rnd() * w; g.fillStyle = 'rgba(30,40,60,0.4)'; g.beginPath(); g.ellipse(xx, BASE_Y + 8 + rnd() * 16, 8 + rnd() * 10, 2, 0, 0, 7); g.fill(); }
    baseShadow(g, 0, w, BASE_Y, 0.4);
    if (hill) below(g, w, H, SLOPE_EXT);
    }
    hillBand(c, bc, hill); // the ground goes in behind everything standing on it
    return c;
  }
  // below the frame on the climb: the wet street keeps going (no repeated lane paint or curb)
  function below(g, w, top, ext) {
    const r2 = Y.rng(777), gr = g.createLinearGradient(0, top, 0, top + ext); gr.addColorStop(0, '#1e1e28'); gr.addColorStop(1, '#14141c');
    g.fillStyle = gr; g.fillRect(0, top, w, ext);
    for (let i = 0; i < w * ext * 0.01; i++) R(g, r2() < 0.5 ? '#26262f' : '#18181f', r2() * w, top + r2() * ext, 1 + Math.floor(r2() * 2), 1);
    for (let i = 0; i < w / 40; i++) { const xx = r2() * w, yy = top + 6 + r2() * (ext - 12); g.fillStyle = 'rgba(30,40,60,0.45)'; g.beginPath(); g.ellipse(xx, yy, 12 + r2() * 18, 2 + r2() * 2, 0, 0, 7); g.fill(); R(g, 'rgba(150,170,210,0.12)', xx - 6, yy - 1, 8, 1); }
    for (let x = 0; x < w; x += 90 + Math.floor(r2() * 120)) R(g, '#101016', x, top + Math.floor(r2() * ext), 30 + Math.floor(r2() * 40), 1); // patched cracks
  }

  // the crossing lights flash, the puddles ripple, rain shows in the lamp light; on the hill each sits at
  // its own ground height less the camera's (D41), the neon flickers here (the hill renderer has no neon pass)
  let HILL = null, NEON = [];
  function anim(g, cx, t, G) {
    const cy = HILL && G ? Math.round(G.camY || 0) : 0, hy = (x) => (HILL ? HILL.y(x) - cy : 0);
    const crossD = hy(RR_X), lampD = (lx) => (HILL ? hillBase(HILL, lx - 3, lx + 4) - cy : 0);
    for (const n of NEON) {
      const sx = n.x - cx; if (sx < -n.w || sx > W) continue;
      const k = Math.floor(t / 5 + n.seed) % 97;
      if (k === 3 || k === 5 || k === 40) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(sx, n.y + n.d - cy, n.w, n.h); }
    }
    for (const xx of [RR_X - 50, RR_X + 60]) {
      const sx = xx - cx; if (sx < -30 || sx > W + 30) continue;
      const on = (t >> 4) % 2;
      for (const [dx, k] of [[-12, 0], [10, 1]]) if (on === k) { g.fillStyle = '#ff3030'; g.beginPath(); g.arc(sx + dx, 92 + crossD, 4, 0, 7); g.fill(); glow(g, sx + dx, 92 + crossD, 22, 'rgba(255,60,40,0.6)'); }
    }
    g.fillStyle = 'rgba(230,236,255,0.55)';
    for (const lx of LAMPS) {
      const sx = lx + 18 - cx; if (sx < -40 || sx > W + 40) continue;
      const ld = lampD(lx);
      for (let i = 0; i < 9; i++) { const y = 68 + ((t * 5 + i * 37 + lx) % 100), sp = (y - 66) * 0.32; g.fillRect(Math.round(sx - sp + ((i * 53 + lx) % 100) / 100 * sp * 2), y + ld, 1, 5); }
    }
    for (let i = 0; i < 10; i++) {
      const ph = (t + i * 23) % 60, x = ((i * 137 + Math.floor((t + i * 23) / 60) * 71) % W), y = 200 + (i * 29) % 60 + hy(cx + x);
      g.strokeStyle = `rgba(200,220,255,${0.4 * (1 - ph / 60)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, ph * 0.25, ph * 0.08, 0, 0, 7); g.stroke();
    }
    g.fillStyle = 'rgba(200,215,240,0.5)';
    for (let i = 0; i < 14; i++) { const k = Math.floor(t / 4) + i * 7, x = (k * 97 + i * 61) % W, y = BASE_Y + 4 + (k * 31 + i * 17) % (H - BASE_Y - 6) + hy(cx + x); g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); } // splashes
  }
  function fore(g, cx, t) {
    // lightning: a quick double flash every so often
    const lt = t % 900;
    if (lt < 6 || (lt > 10 && lt < 14)) { g.fillStyle = 'rgba(220,230,255,0.22)'; g.fillRect(0, 0, W, H); }
    // rain
    g.strokeStyle = 'rgba(180,200,230,0.35)'; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < 90; i++) {
      const sp = 7 + (i % 5), x = ((i * 97 + t * 2.2 - cx * 0.2) % (W + 40) + W + 40) % (W + 40) - 20, y = ((i * 53 + t * sp) % (H + 30)) - 20;
      g.moveTo(x, y); g.lineTo(x - 3, y + 10);
    }
    g.stroke();
  }
  function midAnim(g, lx, t) { // far-off lightning forks over the hills, in step with the flash
    const lt = t % 900; if (!(lt < 6 || (lt > 10 && lt < 14))) return;
    const k = Math.floor(t / 900) % 3, bx = [120, 300, 410][k];
    g.strokeStyle = 'rgba(230,235,255,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, 32);
    let x = bx; for (let y = 40; y <= 96; y += 8) { x += ((y * 7 + k * 13) % 11) - 5; g.lineTo(x, y); }
    g.stroke();
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.millvale = (o) => {
    const hill = (o && o.hill) || null, neon = [];
    HILL = hill;
    const near = buildNear(neon, hill);
    neon.forEach((n, i) => Object.assign(n, { seed: i * 31, d: hill ? hillBase(hill, n.x, n.x + n.w) : 0 }));
    NEON = hill ? neon : [];
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge, anim: midAnim }, { c: buildFar(), par: PAR.far, parY: 0.06 }, { c: buildMid(), par: PAR.mid }],
      near, hill, neon: hill ? [] : neon,
      anim, fore,
      grade: makeGrade({ top: 'rgba(20,40,80,0.22)', bottom: 'rgba(20,30,60,0.12)', vig: 'rgba(0,6,20,0.4)' }),
    });
  };
})(window.Y);
