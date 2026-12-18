'use strict';
// Stage 14 — inside the Squirrel Hill Tunnel at rush hour. Dusk at the near
// portal, then half a mile of tiled bore under sodium lights: lane-control signals and
// NO LANE CHANGE signs, emergency phones and fire cabinets in their niches, the
// catwalk along the wall, and both lanes jammed solid. Nobody is moving. Brake lights
// and exhaust all the way to the far portal, where the fight ends in the last light.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5400;
  const { R, poly, glow, grime, makeGrade, BASE_Y } = Y.BGU;
  const PAR_BACK = 0.86;
  const P0 = 520, P0W = 180, SEAM0 = 560;        // west portal headwall (near) and where the back layer turns from hillside to tunnel
  const P1 = 5200, P1W = 100, SEAM1 = 4590;      // east portal
  const TILE = '#d8ccae', TILE2 = '#c8bc9c', BAND = '#2a6a7a';
  const CARS = []; // filled by buildNear: { x, w, base, tail, hazard, honk, limo }

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const sg = g.createLinearGradient(0, 0, 0, BASE_Y); sg.addColorStop(0, '#2a2a5a'); sg.addColorStop(0.5, '#8a4a6a'); sg.addColorStop(1, '#f09a5a');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,170,130,0.35)'; g.beginPath(); g.ellipse(40 + i * 100, 60 + (i % 2) * 18, 46, 5, 0, 0, 7); g.fill(); }
    return c;
  }

  // ================================================================ back layer: hillside, then the bore's far wall
  function hillside(g, rnd, x0, x1) {
    poly(g, '#3a3a48', [x0, BASE_Y, x0, 70, x0 + (x1 - x0) * 0.3, 40, x0 + (x1 - x0) * 0.7, 50, x1, 30, x1, BASE_Y]);
    for (let x = x0; x < x1; x += 14) { g.fillStyle = ['#2a3a2e', '#34442e', '#3a3238'][Math.floor(rnd() * 3)]; g.beginPath(); g.arc(x + rnd() * 8, 60 + rnd() * 30, 10 + rnd() * 8, 0, 7); g.fill(); }
    for (let x = x0; x < x1; x += 30) { R(g, '#5a4a58', x, 100 + rnd() * 20, 18, 14); R(g, rnd() < 0.5 ? '#ffd080' : '#4a3a48', x + 4, 104 + rnd() * 20, 4, 4); } // houses up the hill, porch lights on
    R(g, '#4a4a52', x0, BASE_Y - 26, x1 - x0, 26); R(g, '#6a6a72', x0, BASE_Y - 26, x1 - x0, 2); // the parkway's retaining wall
  }
  function tunnelWall(g, rnd, x0, x1) {
    const w = x1 - x0;
    // ceiling slab with air slots, the dark plenum above
    R(g, '#1a1a1c', x0, 0, w, 14);
    R(g, '#5a5a58', x0, 14, w, 30); for (let x = x0; x < x1; x += 40) { R(g, '#4a4a48', x, 14, 1, 30); R(g, '#2a2a2a', x + 8, 22, 24, 4); for (let k = 0; k < 24; k += 3) R(g, '#5a5a58', x + 8 + k, 22, 1, 4); }
    R(g, '#3a3a38', x0, 44, w, 3);
    // the light line along the top of the wall
    for (let x = x0 + 4; x < x1; x += 22) { R(g, '#2a2a28', x, 47, 18, 6); R(g, '#ffd890', x + 1, 48, 16, 3); }
    // tiled wall
    R(g, TILE, x0, 53, w, 92);
    for (let y = 53; y < 145; y += 6) R(g, TILE2, x0, y, w, 1);
    for (let y = 53, r = 0; y < 145; y += 6, r++) for (let x = x0 + (r % 2) * 6; x < x1; x += 12) R(g, TILE2, x, y, 1, 6);
    R(g, BAND, x0, 96, w, 6); R(g, '#3a8a9a', x0, 96, w, 1);
    // soot: heavy up top from the exhaust, spray-grime down low
    const sg = g.createLinearGradient(0, 53, 0, 90); sg.addColorStop(0, 'rgba(30,24,18,0.55)'); sg.addColorStop(1, 'rgba(30,24,18,0)'); g.fillStyle = sg; g.fillRect(x0, 53, w, 37);
    const lg = g.createLinearGradient(0, 118, 0, 145); lg.addColorStop(0, 'rgba(40,34,26,0)'); lg.addColorStop(1, 'rgba(40,34,26,0.5)'); g.fillStyle = lg; g.fillRect(x0, 118, w, 27);
    for (let i = 0; i < w / 10; i++) R(g, 'rgba(40,30,20,0.2)', x0 + rnd() * w, 53 + rnd() * 20, 1, 6 + rnd() * 20);
    // niches: emergency phone, fire cabinet, cross-passage door; distance plaques
    for (let x = x0 + 60, i = 0; x < x1 - 60; x += 210, i++) {
      const k = i % 3;
      if (k === 0) { R(g, '#3a3428', x - 2, 64, 34, 52); R(g, '#e8e4d8', x, 66, 30, 48); R(g, '#1a4a9a', x + 2, 68, 26, 10); Y.signText(g, 'SOS', x + 2, 68, 26, 10, { face: 'bold', col: '#ffffff', pad: 1, padY: 1 }); R(g, '#e8c040', x + 9, 84, 12, 18); R(g, '#1a1a1a', x + 12, 87, 6, 8); glow(g, x + 15, 62, 14, 'rgba(80,140,255,0.5)'); R(g, '#4080ff', x + 13, 60, 4, 3); }
      else if (k === 1) { R(g, '#3a3428', x - 2, 70, 30, 44); R(g, '#c02020', x, 72, 26, 40); R(g, '#e8e4d8', x + 3, 75, 20, 8); Y.signText(g, 'FIRE', x + 3, 75, 20, 8, { face: 'small', col: '#c02020', pad: 0, padY: 0 }); R(g, '#8a1010', x + 3, 86, 20, 22); R(g, '#e8e4d8', x + 20, 96, 2, 4); }
      else { R(g, '#2a2a28', x - 3, 68, 40, 77); R(g, '#7a8a6a', x, 71, 34, 74); R(g, '#5a6a4a', x + 16, 71, 2, 74); R(g, '#c8ccd2', x + 26, 104, 4, 3); R(g, '#1a6a2a', x - 2, 58, 38, 9); Y.signText(g, 'EXIT >', x - 2, 58, 38, 9, { face: 'mono', col: '#ffffff', pad: 1, padY: 0 }); }
      if (i % 4 === 2) { R(g, '#1a1a1a', x + 90, 106, 30, 12); Y.signText(g, (i * 100 + 300) + ' FT', x + 90, 106, 30, 12, { face: 'mono', col: '#ffffff', pad: 1, padY: 1 }); }
    }
    // catwalk: a raised ledge with a pipe railing
    R(g, '#8a8478', x0, 145, w, 7); R(g, '#a8a298', x0, 145, w, 1); R(g, '#5a564e', x0, 152, w, 18);
    for (let x = x0; x < x1; x += 40) R(g, '#4a463e', x, 152, 1, 18);
    R(g, '#c8b040', x0, 129, w, 2); R(g, '#8a7a30', x0, 131, w, 1); for (let x = x0 + 10; x < x1; x += 50) R(g, '#c8b040', x, 129, 2, 16);
    // conduit
    R(g, '#6a6a68', x0, 120, w, 2);
  }
  function buildBack() {
    const w = Math.ceil(W + LEN * PAR_BACK) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1301);
    hillside(g, rnd, 0, SEAM0);
    tunnelWall(g, rnd, SEAM0, SEAM1);
    hillside(g, rnd, SEAM1, w);
    // far-end daylight spilling onto the last stretch of wall
    const eg = g.createLinearGradient(SEAM1 - 400, 0, SEAM1, 0); eg.addColorStop(0, 'rgba(255,160,100,0)'); eg.addColorStop(1, 'rgba(255,160,100,0.35)');
    g.fillStyle = eg; g.fillRect(SEAM1 - 400, 0, 400, BASE_Y);
    return c;
  }

  // ================================================================ cars
  const BODY = ['#c8ccd2', '#1a1a1e', '#8a1a1a', '#2a3a5a', '#e8e4dc', '#5a5e66', '#3a5a3a', '#9a8a6a', '#1a3a6a', '#7a2a4a', '#d8a020', '#4a4a50'];
  const KINDS = { sedan: [124, 34], hatch: [104, 34], suv: [128, 46], pickup: [140, 42], minivan: [130, 44], box: [186, 72], bus: [240, 78], limo: [200, 34], lifted: [150, 54] };
  function wheel(g, x, y, r) { g.fillStyle = '#0c0c0e'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#8a8e96'; g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); g.fillStyle = '#4a4e56'; g.beginPath(); g.arc(x, y, r * 0.18, 0, 7); g.fill(); }
  function head(g, x, y, rnd) { const hc = ['#2a1a10', '#6a4a2a', '#c8a060', '#1a1a1a', '#9a9a9a'][Math.floor(rnd() * 5)]; g.fillStyle = '#d8a888'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, y - 1.5, 4, Math.PI, 0); g.fill(); }
  // a stopped vehicle facing right (outbound): x = rear bumper, base = ground line
  function car(g, rnd, x, base, kind, col) {
    const [w, h] = KINDS[kind], d = Y.shade(col, 0.72), l = Y.shade(col, 1.18), wr = kind === 'box' || kind === 'bus' ? 9 : kind === 'lifted' ? 10 : 8;
    const by = base - wr; // where the wheel centres sit
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(x + w / 2, base, w / 2 + 4, 4, 0, 0, 7); g.fill();
    if (kind === 'bus') {
      R(g, '#1a1a1e', x, base - h, w, h - 4); R(g, col, x + 1, base - h + 1, w - 2, h - 8); R(g, d, x + 1, base - 22, w - 2, 14);
      for (let k = x + 20; k < x + w - 30; k += 26) { R(g, '#2a3440', k, base - h + 10, 22, 22); head(g, k + 11, base - h + 24, rnd); R(g, 'rgba(255,255,255,0.12)', k + 2, base - h + 11, 3, 20); }
      R(g, '#2a3440', x + w - 22, base - h + 8, 18, 40); R(g, '#ffd040', x + 6, base - h + 4, 60, 4); R(g, '#1a1a1a', x + w - 70, base - h + 1, 60, 9); Y.signText(g, 'EXPRESS', x + w - 70, base - h + 1, 60, 9, { face: 'mono', col: '#ffb040', pad: 1, padY: 1 });
      wheel(g, x + 36, by, wr); wheel(g, x + w - 44, by, wr);
      R(g, '#ff2020', x, base - 30, 3, 8); R(g, '#fff0c0', x + w - 3, base - 20, 3, 5);
      return { w, tail: base - 26, headY: base - 18 };
    }
    if (kind === 'box') {
      R(g, '#1a1a1e', x - 1, base - h - 1, 128, h - 8); R(g, '#e8e4dc', x, base - h, 126, h - 10); R(g, '#c8c4bc', x, base - h, 126, 2);
      for (let k = x + 10; k < x + 120; k += 12) R(g, '#d0ccc4', k, base - h + 3, 1, h - 16);
      Y.signText(g, 'MOVING DAY', x + 14, base - h + 18, 98, 16, { face: 'black', col: '#e04020' });
      R(g, '#2a2a2e', x, base - 18, 186, 8); R(g, col, x + 130, base - 52, 54, 42); R(g, d, x + 130, base - 18, 54, 8);
      R(g, '#2a3440', x + 150, base - 48, 30, 18); head(g, x + 162, base - 36, rnd); R(g, '#ff2020', x, base - 20, 3, 6); R(g, '#fff0c0', x + 183, base - 24, 3, 5);
      wheel(g, x + 24, by, wr); wheel(g, x + 104, by, wr); wheel(g, x + 160, by, wr);
      return { w, tail: base - 18, headY: base - 22 };
    }
    // ordinary cars: a lower body, a cabin, windows
    const bodyTop = base - (kind === 'lifted' ? 34 : kind === 'suv' || kind === 'minivan' ? 26 : 22);
    const cab0 = kind === 'pickup' || kind === 'lifted' ? x + w * 0.42 : kind === 'hatch' ? x + 10 : x + w * 0.22, cab1 = kind === 'pickup' || kind === 'lifted' ? x + w * 0.74 : kind === 'suv' || kind === 'minivan' ? x + w * 0.84 : x + w * 0.72;
    const roof = base - h;
    // cabin / greenhouse
    if (kind === 'suv' || kind === 'minivan') poly(g, col, [x + 4, bodyTop, x + 6, roof + 2, cab1 - 4, roof, cab1 + 10, bodyTop]);
    else poly(g, col, [cab0 - 10, bodyTop, cab0 + 6, roof, cab1 - 12, roof, cab1 + 6, bodyTop]);
    if (kind === 'limo') { R(g, col, x + 30, roof, 110, bodyTop - roof); }
    // windows
    const wy0 = roof + 3, wy1 = bodyTop - 2;
    g.fillStyle = '#2a3440';
    if (kind === 'suv' || kind === 'minivan') { g.beginPath(); g.moveTo(x + 9, wy1); g.lineTo(x + 10, wy0 + 1); g.lineTo(cab1 - 6, wy0); g.lineTo(cab1 + 4, wy1); g.fill(); }
    else { g.beginPath(); g.moveTo(cab0 - 5, wy1); g.lineTo(cab0 + 8, wy0); g.lineTo(cab1 - 13, wy0); g.lineTo(cab1 + 1, wy1); g.fill(); }
    if (kind === 'limo') { R(g, '#14141a', x + 30, wy0, 110, wy1 - wy0); }
    const pillarX = kind === 'suv' || kind === 'minivan' ? [x + w * 0.3, x + w * 0.56] : kind === 'limo' ? [x + 30, x + 140] : [x + w * 0.47];
    for (const px of pillarX) R(g, d, px, wy0, 3, wy1 - wy0);
    if (kind !== 'limo') head(g, cab1 - 16, wy1 - 6, rnd); // the driver, going nowhere
    if (kind !== 'limo' && rnd() < 0.5) head(g, cab1 - 40, wy1 - 6, rnd);
    R(g, 'rgba(255,255,255,0.12)', cab0 + 4, wy0 + 1, 3, wy1 - wy0 - 2);
    // lower body
    R(g, d, x, bodyTop, w, base - bodyTop - 4); R(g, col, x + 1, bodyTop + 1, w - 2, base - bodyTop - 9); R(g, l, x + 2, bodyTop + 1, w - 4, 1);
    if (kind === 'pickup' || kind === 'lifted') { R(g, d, x + 2, bodyTop - 4, cab0 - x - 12, 4); R(g, Y.shade(col, 0.5), x + 4, bodyTop - 2, cab0 - x - 16, 2); }
    R(g, Y.shade(col, 0.6), x, base - 12, w, 3); // rocker
    for (const dx of kind === 'suv' || kind === 'minivan' || kind === 'sedan' ? [w * 0.45, w * 0.68] : [w * 0.55]) R(g, d, x + dx, bodyTop + 2, 1, base - bodyTop - 14); // door seams
    R(g, '#1a1a1a', cab1 - 2, bodyTop - 4, 5, 3); // mirror
    R(g, '#1a1a1a', x - 2, base - 14, 6, 5); R(g, '#1a1a1a', x + w - 4, base - 14, 6, 5); // bumpers
    R(g, '#e8e4c8', x + 1, base - 19, 1, 5); // plate edge
    const r = Math.max(wr, 8);
    wheel(g, x + w * 0.18, by, r); wheel(g, x + w * 0.8, by, r);
    if (kind === 'limo') wheel(g, x + w * 0.5, by, r);
    // lights: tail at the back, head at the front
    R(g, '#ff2020', x, bodyTop + 2, 3, 6); R(g, '#fff0c0', x + w - 3, bodyTop + 3, 3, 4);
    return { w, tail: bodyTop + 5, headY: bodyTop + 5 };
  }

  // ================================================================ near layer
  function portal(g, rnd, x, w, flip) { // a concrete headwall with the tunnel's name across it
    R(g, '#6a6660', x, 0, w, BASE_Y); for (let y = 6; y < BASE_Y; y += 14) R(g, '#5a5650', x, y, w, 1);
    for (let y = 0, r = 0; y < BASE_Y; y += 14, r++) for (let k = x + (r % 2) * 18; k < x + w; k += 36) R(g, '#5a5650', k, y, 1, 14);
    grime(g, x, 0, w, BASE_Y, 0.2);
    const ex = flip ? x : x + w - 22; // the edge of the mouth, in shadow
    const sg = g.createLinearGradient(ex, 0, ex + 22, 0); sg.addColorStop(flip ? 1 : 0, 'rgba(10,8,6,0)'); sg.addColorStop(flip ? 0 : 1, 'rgba(10,8,6,0.85)');
    g.fillStyle = sg; g.fillRect(ex, 0, 22, BASE_Y);
    R(g, '#4a4640', x, 30, w, 34); R(g, '#7a766e', x, 30, w, 2);
    const NAME = 'SQUIRREL HILL TUNNEL';
    if (Y.signMeasure(NAME, 'serif').w <= w - 16) Y.signText(g, NAME, x + 6, 34, w - 12, 26, { face: 'serif', col: '#e8e4d8', max: 14 });
    else { // a narrow headwall: two lines, set by hand so they don't crowd each other
      Y.signText(g, 'SQUIRREL', x + 6, 38, w - 12, 7, { face: 'serif', col: '#e8e4d8', padY: 0 });
      Y.signText(g, 'HILL TUNNEL', x + 6, 48, w - 12, 7, { face: 'serif', col: '#e8e4d8', padY: 0 });
    }
  }
  function signGantry(g, x, txt) { // a black sign on the ceiling slab, hung over the lanes
    R(g, '#3a3a38', x + 10, 30, 2, 14); R(g, '#3a3a38', x + 58, 30, 2, 14);
    R(g, '#0c0c0e', x, 44, 70, 24); R(g, '#f4f4f0', x + 1, 45, 68, 22); R(g, '#141418', x + 2, 46, 66, 20);
    if (txt === 'SPEED LIMIT 45') { // two lines: on one line the 45 runs into the frame
      Y.signText(g, 'SPEED LIMIT', x + 2, 48, 66, 7, { face: 'sans', col: '#f4f4f0', pad: 2, padY: 0 });
      Y.signText(g, '45', x + 2, 57, 66, 7, { face: 'bold', col: '#f4f4f0', pad: 2, padY: 0 });
    } else Y.signText(g, txt, x + 2, 47, 66, 18, { face: 'sans', col: '#f4f4f0', wrap: true, pad: 2, padY: 1 });
  }
  function laneSignals(g, x) { // lane-control signals: green arrow over our lane, red X over the jammed one
    R(g, '#3a3a38', x + 14, 30, 2, 16); R(g, '#0c0c0e', x, 46, 30, 16); R(g, '#0c0c0e', x + 40, 46, 30, 16);
    g.strokeStyle = '#ff3030'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 8, 49); g.lineTo(x + 22, 59); g.moveTo(x + 22, 49); g.lineTo(x + 8, 59); g.stroke();
    R(g, '#3a3a38', x + 54, 30, 2, 16); R(g, '#40ff60', x + 54, 48, 2, 9); poly(g, '#40ff60', [x + 50, 55, x + 60, 55, x + 55, 60]);
  }
  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1399);
    CARS.length = 0;
    // ---- roadway: concrete deck, tire-polished lanes, the double white line
    const rg = g.createLinearGradient(0, BASE_Y, 0, H); rg.addColorStop(0, '#5a5650'); rg.addColorStop(1, '#4a4640');
    g.fillStyle = rg; g.fillRect(0, BASE_Y, w, H - BASE_Y);
    for (let i = 0; i < w / 2; i++) R(g, rnd() < 0.5 ? 'rgba(30,28,24,0.35)' : 'rgba(140,134,120,0.18)', rnd() * w, BASE_Y + rnd() * (H - BASE_Y), 2 + rnd() * 8, 1);
    for (let x = 0; x < w; x += 60) R(g, 'rgba(30,28,24,0.4)', x, BASE_Y, 1, H - BASE_Y); // deck joints
    for (const ty of [BASE_Y + 3, BASE_Y + 6, 222, 228, 252, 258]) R(g, 'rgba(25,22,18,0.25)', 0, ty, w, 2); // tire tracks
    R(g, '#e8e4d8', 0, 194, w, 2); R(g, '#e8e4d8', 0, 198, w, 2); // NO LANE CHANGE: double white
    R(g, '#d8c040', 0, BASE_Y + 1, w, 1); // edge line by the catwalk
    for (let x = 30; x < w; x += 80) { R(g, '#c8c8c0', x, 196, 4, 2); } // raised markers
    // light pools from the sodium strip
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let x = SEAM0 + 40; x < P1; x += 88) { const pg = g.createRadialGradient(x, 232, 4, x, 232, 70); pg.addColorStop(0, 'rgba(255,190,90,0.09)'); pg.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(x, 232, 70, 18, 0, 0, 7); g.fill(); }
    g.restore();
    // outside: the parkway before the west portal and after the east one
    for (const [a, b] of [[0, P0], [P1 + P1W, w]]) { R(g, '#4a4a50', a, BASE_Y, b - a, H - BASE_Y); for (let x = a; x < b; x += 60) R(g, '#e8e4d8', x, 196, 30, 2); R(g, '#e8e4d8', a, BASE_Y + 2, b - a, 2); }
    // guide rail out in the open
    for (const [a, b] of [[0, P0], [P1 + P1W, w]]) { R(g, '#9aa0a8', a, BASE_Y - 16, b - a, 6); R(g, '#c8ccd2', a, BASE_Y - 16, b - a, 1); for (let x = a + 6; x < b; x += 40) R(g, '#6a6e74', x, BASE_Y - 12, 3, 12); }
    // big green signs before the portal
    R(g, '#6a6e74', 140, 20, 4, BASE_Y - 20); R(g, '#6a6e74', 380, 20, 4, BASE_Y - 20); R(g, '#6a6e74', 140, 24, 244, 3);
    R(g, '#e8e4d8', 160, 30, 100, 40); R(g, '#1e6a3a', 162, 32, 96, 36); Y.signText(g, 'TURN ON', 166, 36, 88, 14, { face: 'sans', col: '#f4f4f0' }); Y.signText(g, 'HEADLIGHTS', 166, 51, 88, 13, { face: 'sans', col: '#f4f4f0' });
    R(g, '#e8e4d8', 270, 30, 96, 40); R(g, '#1e6a3a', 272, 32, 92, 36); Y.signText(g, 'NO LANE CHANGE', 276, 36, 84, 14, { face: 'sans', col: '#f4f4f0' }); Y.signText(g, 'IN TUNNEL', 276, 51, 84, 13, { face: 'sans', col: '#f4f4f0' });
    // ---- inside: signs and signals hung from the slab
    for (let x = SEAM0 + 200, i = 0; x < P1 - 100; x += 420, i++) {
      if (i % 3 === 1) signGantry(g, x, ['NO LANE CHANGE', 'STAY IN LANE', 'NO STOPPING', 'SPEED LIMIT 45'][i % 4]);
      else laneSignals(g, x);
    }
    portal(g, rnd, P0, P0W, false);
    portal(g, rnd, P1, P1W, true);
    // ---- the jam: bumper to bumper in the far lane, the whole way through
    const SEQ = ['sedan', 'suv', 'hatch', 'pickup', 'sedan', 'minivan', 'suv', 'sedan', 'box', 'hatch', 'sedan', 'suv', 'pickup', 'sedan', 'minivan', 'bus', 'sedan', 'hatch', 'suv', 'sedan'];
    let x = 20, i = 0;
    while (x < w - 120) {
      let kind = SEQ[i % SEQ.length], col = BODY[Math.floor(rnd() * BODY.length)];
      const limo = x > 4100 && x < 4400 && !CARS.some((k) => k.limo); // the Old Man's limo, stuck like everybody else
      if (limo) { kind = 'limo'; col = '#141418'; }
      if (x > 4700 && x < 5100 && !CARS.some((k) => k.lifted)) { kind = 'lifted'; col = '#8a1a1a'; } // Randy's truck, driver door open
      const info = car(g, rnd, x, BASE_Y + 6, kind, col);
      CARS.push({ x, w: info.w, base: BASE_Y + 6, tail: info.tail, headY: info.headY, hazard: rnd() < 0.12, honk: rnd() < 0.25, limo: kind === 'limo', lifted: kind === 'lifted' });
      if (limo) { R(g, '#c8a040', x + 98, BASE_Y - 12, 6, 2); }
      x += info.w + 6 + Math.floor(rnd() * 10); i++;
    }
    Y.BGU.baseShadow(g, 0, w, BASE_Y, 0.3);
    return c;
  }

  // ---------------------------------------------------------------- moving bits
  function anim(g, cx, t) {
    for (const k of CARS) {
      const sx = k.x - cx;
      if (sx > W + 10 || sx + k.w < -40) continue;
      // brake lights glowing, exhaust curling from the tailpipe
      glow(g, sx + 1, k.tail, 10, 'rgba(255,40,30,0.45)');
      glow(g, sx + k.w - 1, k.headY, 12, 'rgba(255,240,200,0.4)');
      for (let p = 0; p < 3; p++) {
        const ph = ((t * 0.6 + p * 20 + k.x) % 60) / 60, px = sx - 4 - ph * 22, py = k.base - 6 - ph * 18;
        g.fillStyle = `rgba(180,170,160,${0.28 * (1 - ph)})`; g.beginPath(); g.arc(Math.round(px), Math.round(py), 2 + ph * 6, 0, 7); g.fill();
      }
      if (k.hazard && (t >> 4) % 2) { R(g, '#ffb020', sx, k.tail + 4, 3, 3); R(g, '#ffb020', sx + k.w - 3, k.headY + 4, 3, 3); glow(g, sx + 1, k.tail + 5, 10, 'rgba(255,170,40,0.5)'); }
      if (k.honk) { const ph = (t + k.x * 3) % 400; if (ph < 40) { const hx = Math.round(sx + k.w - 30), hy = k.base - 56 - Math.floor(ph / 8); R(g, '#f4f4f0', hx - 1, hy - 1, 30, 10); Y.signText(g, 'HONK!', hx - 1, hy - 1, 30, 10, { face: 'black', col: '#c81e1a', pad: 1, padY: 0 }); } }
    }
  }
  function fore(g, cx, t) {
    // roofs of the near lane's cars, poking up into the bottom of the frame
    for (let x = 160, i = 0; x < LEN + W; x += 340 + ((i * 97) % 160), i++) {
      const sx = Math.round((x - cx) * 1.22 - 60);
      if (sx < -200 || sx > W + 20) continue;
      const col = BODY[(i * 5) % BODY.length], d = Y.shade(col, 0.7), kind = i % 4;
      const top = H - (kind === 2 ? 20 : 12), len = kind === 2 ? 150 : 120;
      poly(g, col, [sx, H, sx + 14, top, sx + len - 26, top, sx + len, H]);
      R(g, Y.shade(col, 1.2), sx + 16, top, len - 44, 1);
      R(g, '#2a3440', sx + 10, top + 4, 20, H - top - 4); R(g, '#2a3440', sx + len - 38, top + 4, 24, H - top - 4);
      if (kind === 1) { R(g, '#1a1a1a', sx + 30, top - 3, len - 60, 3); R(g, '#1a1a1a', sx + 34, top - 1, 2, 2); R(g, '#1a1a1a', sx + len - 36, top - 1, 2, 2); } // roof rack
      if (kind === 3) { R(g, '#f0d040', sx + len / 2 - 10, top - 6, 20, 6); R(g, '#1a1a1a', sx + len / 2 - 8, top - 5, 16, 3); } // a pizza-delivery topper
      glow(g, sx + 2, H - 4, 14, 'rgba(255,40,30,0.4)');
      R(g, d, sx, H - 2, len, 2);
    }
    // the exhaust haze hanging in the bore
    g.fillStyle = 'rgba(120,100,70,0.06)'; g.fillRect(0, 0, W, H);
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.tunnel = () => {
    const near = buildNear();
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildBack(), par: PAR_BACK }],
      near, anim, fore,
      grade: makeGrade({ top: 'rgba(60,40,10,0.2)', bottom: 'rgba(40,24,0,0.12)', vig: 'rgba(10,6,0,0.45)' }),
    });
  };
  Y.TUNNEL_GEO = { LEN, P0, P1 };
})(window.Y);
