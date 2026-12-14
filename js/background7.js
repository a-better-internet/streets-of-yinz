'use strict';
// Stage 7 — Millvale on a rainy night. Down off the bridge into the river town:
// the shops on North Avenue (with the old high-water mark painted on the wall),
// the railroad crossing, the creek, and the brewery's beer garden by the tanks.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, brickTex, stoneTex, grime, winDetail, poster, baseShadow, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.06, far: 0.2, mid: 0.45 };
  const RR_X = 2280, CREEK_X = 2700, BREW_X = 3080, GARDEN_X = 4380;
  const LIT = ['#ffe0a0', '#ffd080', '#fff0c8', '#ffc870'];

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 170);
    gr.addColorStop(0, '#0a0e18'); gr.addColorStop(0.6, '#1a2232'); gr.addColorStop(1, '#3a3a48');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(701);
    for (let i = 0; i < 26; i++) { // low, heavy rain clouds
      const x = rnd() * W, y = 10 + rnd() * 80, w = 50 + rnd() * 90;
      g.fillStyle = `rgba(${40 + rnd() * 20},${46 + rnd() * 20},${62 + rnd() * 20},0.75)`; g.beginPath(); g.ellipse(x, y, w, 10 + rnd() * 10, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(120,110,120,0.18)'; g.beginPath(); g.ellipse(x, y + 6, w * 0.8, 4, 0, 0, 7); g.fill();
    }
    return c;
  }
  function hillHouses(g, rnd, w, hy, col, lit, s) {
    for (let x = 0; x < w; x += 9 * s + rnd() * 10 * s) {
      const y = hy(x) + 4 + rnd() * 34;
      R(g, col, x, y - 7 * s, 9 * s, 7 * s); poly(g, Y.shade(col, 0.8), [x - 1, y - 7 * s, x + 9 * s + 1, y - 7 * s, x + 4.5 * s, y - 11 * s]);
      if (rnd() < lit) R(g, LIT[Math.floor(rnd() * 4)], x + 2 * s, y - 5 * s, 2 * s, 2 * s);
    }
  }
  function buildRidge() {
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(711);
    const hy = (x) => 70 + Math.sin(x * 0.011) * 14 + Math.sin(x * 0.037) * 5;
    g.fillStyle = '#141c22'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x)); g.lineTo(w, 200); g.fill();
    g.fillStyle = '#18222a'; for (let x = 0; x < w; x += 5) { g.beginPath(); g.arc(x, hy(x) + 2, 4 + rnd() * 3, 0, 7); g.fill(); }
    hillHouses(g, rnd, w, hy, '#2a2a34', 0.4, 0.8);
    return c;
  }
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(721);
    const hy = (x) => 88 + Math.sin(x * 0.018) * 12;
    g.fillStyle = '#1e2830'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x)); g.lineTo(w, 200); g.fill();
    hillHouses(g, rnd, w, hy, '#3a3440', 0.5, 1.2);
    // twin-domed church on the hillside, lit up
    const cx = 330, cy = hy(330) + 10;
    glow(g, cx + 20, cy - 30, 70, 'rgba(255,220,160,0.25)');
    R(g, '#c8bca8', cx, cy - 34, 40, 34); poly(g, '#8a7a6a', [cx - 2, cy - 34, cx + 42, cy - 34, cx + 20, cy - 48]);
    for (const dx of [-5, 37]) { R(g, '#c8bca8', cx + dx, cy - 60, 8, 60); g.fillStyle = '#4a7a6a'; g.beginPath(); g.ellipse(cx + dx + 4, cy - 62, 5.5, 7, 0, Math.PI, 0); g.fill(); R(g, '#e8d070', cx + dx + 3.5, cy - 75, 1, 6); R(g, '#e8d070', cx + dx + 2, cy - 73, 4, 1); }
    R(g, '#ffd890', cx + 16, cy - 24, 8, 14); g.fillStyle = '#ffd890'; g.beginPath(); g.arc(cx + 20, cy - 24, 4, Math.PI, 0); g.fill();
    // water tower
    R(g, '#2a2a30', 760, 52, 2, 40); R(g, '#2a2a30', 778, 52, 2, 40); R(g, '#4a4a54', 754, 38, 32, 16); poly(g, '#4a4a54', [754, 38, 786, 38, 770, 28]);
    Y.text(g, 'MILLVALE', 770, 42, '#c8c8d0', 1, 'center', null);
    return c;
  }
  function buildMid() { // the rail embankment with a stone retaining wall and catenary poles
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(731);
    for (let x = 0; x < w; x += 56) { const col = ['#3a2e30', '#2e2a34', '#3a3236'][Math.floor(rnd() * 3)], top = 70 + rnd() * 30; R(g, col, x, top, 56, 140 - top); for (let yy = top + 8; yy < 128; yy += 14) for (let xx = x + 6; xx < x + 50; xx += 12) if (rnd() < 0.5) R(g, LIT[Math.floor(rnd() * 4)], xx, yy, 5, 7); else R(g, '#1a1820', xx, yy, 5, 7); }
    stoneTex(g, rnd, 0, 126, w, 20, '#4a4844');
    R(g, '#2a2a2e', 0, 122, w, 4); for (let x = 0; x < w; x += 6) R(g, '#4a3a2a', x, 121, 3, 2);
    for (let x = 40; x < w; x += 180) { R(g, '#2a2a2e', x, 84, 3, 40); R(g, '#2a2a2e', x - 10, 86, 24, 2); }
    g.strokeStyle = 'rgba(30,30,36,0.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 89); g.lineTo(w, 89); g.stroke();
    return c;
  }

  // ---------------------------------------------------------------- near
  function floodLine(g, x0, x1) { // the town remembers the high water
    R(g, 'rgba(60,90,120,0.26)', x0, 148, x1 - x0, BASE_Y - 148);
    R(g, '#e8e8f0', x0, 147, x1 - x0, 2);
    for (const tx of [x0 + 40, x0 + 300]) { R(g, '#1a2a3a', tx - 4, 136, 116, 10); Y.text(g, 'HIGH WATER 9.17.04', tx, 138, '#e8e8f0', 1, 'left', null); }
  }
  function crossing(g, x) { // railroad crossing: crossbuck + twin red lights
    R(g, '#d8d8d8', x - 1, 60, 3, BASE_Y + 10 - 60); for (let y = 66; y < BASE_Y; y += 12) R(g, '#1a1a1a', x - 1, y, 3, 6);
    for (const a of [0.5, -0.5]) { g.save(); g.translate(x + 0.5, 66); g.rotate(a); R(g, '#f4f4f4', -20, -3, 40, 6); R(g, '#1a1a1a', -20, -3, 40, 1); g.restore(); }
    Y.text(g, 'RR', x + 1, 74, '#1a1a1a', 1, 'center', null);
    R(g, '#1a1a1a', x - 14, 84, 30, 3); for (const dx of [-12, 10]) { g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + dx, 92, 6, 0, 7); g.fill(); g.fillStyle = '#4a1010'; g.beginPath(); g.arc(x + dx, 92, 4, 0, 7); g.fill(); }
    R(g, '#f4f4f4', x - 2, 106, 6, 10); Y.text(g, '2', x + 1, 108, '#1a1a1a', 1, 'center', null);
  }
  function railTracks(g, rnd, x) { // tracks crossing the street
    for (const y of [BASE_Y + 4, 212, 236]) { R(g, '#3a3030', x - 30, y, 60, 3); for (let k = -28; k < 30; k += 8) R(g, '#4a3a2a', x + k, y - 2, 4, 7); R(g, '#8a8a90', x - 30, y, 60, 1); }
    R(g, '#2a2a30', x - 34, BASE_Y, 68, H - BASE_Y); for (const y of [BASE_Y + 6, 214, 238]) { R(g, '#8a8a90', x - 34, y, 68, 1); R(g, '#8a8a90', x - 34, y + 8, 68, 1); }
    for (let i = 0; i < 40; i++) R(g, '#3a3438', x - 34 + rnd() * 68, BASE_Y + rnd() * (H - BASE_Y), 2, 1);
  }
  function brewery(g, rnd, x0, x1) {
    // big old brick brewhouse with arched windows and a ghost sign
    brickTex(g, rnd, x0, 20, x1 - x0, BASE_Y - 20, '#7a3e2a'); grime(g, x0, 20, x1 - x0, BASE_Y - 20, 0.3);
    R(g, '#5a2a1a', x0 - 4, 16, x1 - x0 + 8, 6);
    for (let x = x0 + 20; x < x1 - 30; x += 46) for (const y of [40, 92]) {
      const lit = rnd() < 0.6; R(g, '#3a1e14', x - 2, y - 2, 26, 36); R(g, lit ? '#ffc870' : '#1e1a24', x, y, 22, 32);
      g.fillStyle = '#3a1e14'; g.beginPath(); g.arc(x + 11, y + 1, 13, Math.PI, 0); g.fill(); g.fillStyle = lit ? '#ffc870' : '#1e1a24'; g.beginPath(); g.arc(x + 11, y + 1, 11, Math.PI, 0); g.fill();
      R(g, '#3a1e14', x + 10, y - 10, 2, 42); R(g, '#3a1e14', x, y + 14, 22, 2);
    }
    R(g, 'rgba(232,224,200,0.55)', x0 + 60, 24, 300, 14); Y.signText(g, 'RIVERTOWN BREWING CO.  EST. 1888', x0 + 60, 24, 300, 14, { face: 'serif', col: '#5a2a1a', max: 11 });
    // loading dock with roll-up doors and stacked kegs
    for (let k = 0; k < 3; k++) { const dx = x0 + 420 + k * 120; R(g, '#5a5a62', dx, 120, 80, BASE_Y - 120); for (let y = 122; y < BASE_Y; y += 5) R(g, '#4a4a52', dx, y, 80, 1); R(g, '#ffc020', dx, 116, 80, 4); for (let s = 0; s < 80; s += 10) R(g, '#1a1a1a', dx + s, 116, 5, 4); }
    for (let k = 0; k < 9; k++) { const kx = x0 + 380 + (k % 5) * 14 + (k > 4 ? 7 : 0), ky = BASE_Y - 14 - (k > 4 ? 13 : 0); R(g, '#9aa0a8', kx, ky, 12, 14); R(g, '#c8ccd2', kx + 2, ky, 3, 14); R(g, '#6a7078', kx, ky + 3, 12, 1); R(g, '#6a7078', kx, ky + 10, 12, 1); }
    R(g, '#e0a030', x0 + 300, 120, 60, 16); Y.signText(g, 'Taproom', x0 + 300, 120, 60, 16, { face: 'italic', col: '#2a1a0a', lower: true, max: 12 });
    R(g, '#2a1a10', x0 + 304, 138, 52, BASE_Y - 138); R(g, '#ffd890', x0 + 308, 142, 20, 20); R(g, '#ffd890', x0 + 332, 142, 20, 20);
  }
  function tanks(g, rnd, x, n) { // stainless fermenters behind the beer garden
    for (let k = 0; k < n; k++) {
      const tx = x + k * 64, top = 30 + (k % 2) * 10;
      const gr = g.createLinearGradient(tx, 0, tx + 44, 0); gr.addColorStop(0, '#6a7078'); gr.addColorStop(0.35, '#e8ecf0'); gr.addColorStop(0.6, '#a8b0b8'); gr.addColorStop(1, '#4a5058');
      g.fillStyle = gr; g.fillRect(tx, top + 10, 44, 110); g.beginPath(); g.ellipse(tx + 22, top + 10, 22, 10, 0, Math.PI, 0); g.fill();
      for (let y = top + 24; y < top + 116; y += 22) R(g, 'rgba(40,40,50,0.35)', tx, y, 44, 1);
      R(g, '#3a3e44', tx + 6, top + 120, 4, BASE_Y - top - 120); R(g, '#3a3e44', tx + 34, top + 120, 4, BASE_Y - top - 120);
      R(g, '#1a1a1a', tx + 14, top + 60, 16, 10); Y.text(g, 'FV' + (k + 1), tx + 22, top + 62, '#e0e0e0', 1, 'center', null);
    }
  }
  function beerGarden(g, rnd, x0, x1) {
    tanks(g, rnd, x0 + 40, 7);
    // chain-link + picnic tables + umbrellas
    for (let x = x0; x < x1; x += 6) R(g, 'rgba(160,160,170,0.35)', x, 128, 1, BASE_Y - 128);
    R(g, '#8a8a92', x0, 126, x1 - x0, 2);
    for (let k = 0; k < 4; k++) {
      const tx = x0 + 60 + k * 120;
      R(g, '#6a4a2a', tx, BASE_Y - 12, 44, 3); R(g, '#5a3a1e', tx + 4, BASE_Y - 9, 3, 9); R(g, '#5a3a1e', tx + 37, BASE_Y - 9, 3, 9);
      R(g, '#6a4a2a', tx - 6, BASE_Y - 6, 56, 2);
      R(g, '#3a3a3e', tx + 21, 120, 2, BASE_Y - 132); poly(g, ['#c02a2a', '#2a6a3a', '#e0a020', '#2a4a8a'][k], [tx - 4, 124, tx + 48, 124, tx + 22, 110]);
    }
    R(g, '#2a2a2a', x0 + 10, 92, 110, 20); R(g, '#e0a030', x0 + 12, 94, 106, 16); Y.signText(g, 'BEER GARDEN', x0 + 12, 94, 106, 16, { face: 'black', col: '#2a1a0a', max: 12 });
  }
  function rowhouse(g, rnd, x, w, col) { Y.BGU.rowhouse(g, rnd, x, w, col); }
  function lamp(g, x) { // plain cobra-head street light
    R(g, '#2a2e34', x - 1, 70, 3, BASE_Y + 10 - 70); R(g, '#2a2e34', x - 3, BASE_Y + 6, 7, 5);
    g.strokeStyle = '#2a2e34'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 72); g.quadraticCurveTo(x, 60, x + 16, 62); g.stroke();
    R(g, '#3a3e44', x + 12, 60, 12, 4); R(g, '#ffe6b0', x + 14, 64, 8, 2); glow(g, x + 18, 70, 46, 'rgba(255,220,160,0.35)');
  }

  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(799);
    const SF = Y.BGU.storefront;
    const shops = [
      ['BORO BIKE SHOP', '#6a3a2a', '#1e3a5a', '#f4e8c0', ['#1e3a5a', '#e8e0d0']],
      ['PIEROGI PALACE', '#7a4a32', '#8a1e1e', '#ffe0a0', ['#8a1e1e', '#f4e8c0']],
      ['FLOOD CITY TATTOO', '#4a3a3a', '#141418', '#ff4060', ['#141418', '#ff4060']],
      ['RECORD EXCHANGE', '#6a4a3a', '#3a1e5a', '#f0d0ff', ['#3a1e5a', '#d8c8e8']],
      ['NORTH AVE HARDWARE', '#7a3a2a', '#c02a2a', '#ffffff', ['#c02a2a', '#f4f4f4']],
      ['GIRTY\'S RUN CAFE', '#5a4a3a', '#2a5a3a', '#f4e8c0', ['#2a5a3a', '#e8e0d0']],
    ];
    let x = 0;
    for (const [name, col, bg, fg, aw] of shops.slice(0, 3)) { SF(g, rnd, x, 150, { color: col, sign: name, signBg: bg, signFg: fg, awning: aw }); x += 156; }
    floodLine(g, 0, x - 6);
    Y.HOUSES.mill(g, rnd, x + 3, 84, { wallTop: 140 }); x += 96;
    for (const [name, col, bg, fg, aw] of shops.slice(3)) { SF(g, rnd, x, 150, { color: col, sign: name, signBg: bg, signFg: fg, awning: aw }); x += 156; }
    // the borough building + library
    stoneTex(g, rnd, x, 40, 230, BASE_Y - 40, '#8a8478'); grime(g, x, 40, 230, BASE_Y - 40, 0.3);
    R(g, '#6a6458', x - 4, 36, 238, 6); poly(g, '#7a7468', [x + 60, 36, x + 170, 36, x + 115, 16]);
    for (let k = 0; k < 4; k++) R(g, '#c8c0b0', x + 40 + k * 50, 70, 8, 90);
    R(g, '#1e2a3a', x + 70, 50, 90, 12); Y.signText(g, 'BOROUGH OF MILLVALE', x + 70, 50, 90, 12, { face: 'serif', col: '#e8e0c8' });
    R(g, '#3a2a1a', x + 98, 110, 34, BASE_Y - 110); R(g, '#ffd890', x + 102, 114, 12, 18); R(g, '#ffd890', x + 116, 114, 12, 18);
    R(g, '#2a4a8a', x + 10, 140, 50, 12); Y.text(g, 'LIBRARY', x + 35, 143, '#ffffff', 1, 'center', null);
    x += 240;
    // up the hill: frame houses perched on retaining walls, and the city steps
    for (let k = 0; x < RR_X - 150; k++) {
      if (k === 3) { Y.HOUSES.cityStep(g, rnd, x, 92, 'CITY STEPS'); x += 96; continue; }
      const w = [84, 76, 90, 80, 74][k % 5];
      Y.HOUSES.mill(g, rnd, x, w, { wallTop: 126 + ((k * 7) % 16), insul: k === 5 });
      x += w + 4 + (k % 2) * 4;
    }
    // railroad crossing + tracks
    crossing(g, RR_X - 50); crossing(g, RR_X + 60);
    // the creek bridge: stone parapet, the creek below in the gap
    stoneTex(g, rnd, CREEK_X - 140, 140, 280, BASE_Y - 140, '#6a6a64'); R(g, '#8a8a84', CREEK_X - 144, 136, 288, 5);
    R(g, '#1e2a3a', CREEK_X - 40, 100, 80, 14); Y.text(g, 'GIRTY\'S RUN', CREEK_X, 104, '#e8f0f4', 1, 'center', null); R(g, '#5a5a5a', CREEK_X - 1, 114, 2, 26);
    for (let k = 0; k < 4; k++) R(g, '#3a3a3e', CREEK_X - 120 + k * 80, 120, 3, 20);
    brewery(g, rnd, BREW_X, GARDEN_X - 40);
    beerGarden(g, rnd, GARDEN_X, w);
    for (const lx of [300, 760, 1240, 1700, 2100, 2900, 3500, 4000]) lamp(g, lx);
    // mural wall between the tracks and the creek
    brickTex(g, rnd, RR_X + 100, 92, 300, BASE_Y - 92, '#5a3a30');
    const mg = g.createLinearGradient(0, 100, 0, BASE_Y); mg.addColorStop(0, '#2a4a7a'); mg.addColorStop(1, '#1a6a8a');
    g.fillStyle = mg; g.fillRect(RR_X + 110, 100, 280, BASE_Y - 110);
    for (let k = 0; k < 6; k++) { g.strokeStyle = ['#e8f4ff', '#60c0e0'][k % 2]; g.lineWidth = 2; g.beginPath(); for (let xx = 0; xx <= 280; xx += 8) g.lineTo(RR_X + 110 + xx, 136 + k * 7 + Math.sin(xx * 0.08 + k) * 3); g.stroke(); }
    poly(g, '#2a2a34', [RR_X + 160, 132, RR_X + 220, 104, RR_X + 280, 132]); poly(g, '#3a3a44', [RR_X + 240, 132, RR_X + 300, 112, RR_X + 360, 132]);
    Y.signText(g, 'the Boro', RR_X + 190, 102, 120, 18, { face: 'italic', lower: true, col: '#ffd060', shadow: '#1a2a4a', max: 14 });
    // string lights over the beer garden
    for (let k = 0; k < 6; k++) { const x0 = GARDEN_X + k * 140, x1 = x0 + 140; for (let i = 0; i <= 14; i++) { const tt = i / 14, px = x0 + (x1 - x0) * tt, py = 80 + 16 * 4 * tt * (1 - tt); R(g, '#2a2a2a', px, py, 1, 1); if (i % 2) { R(g, '#ffe8a0', px - 1, py + 1, 3, 3); glow(g, px, py + 2, 8, 'rgba(255,220,140,0.45)'); } } }
    // ---- ground: rain-slick sidewalk and street
    R(g, '#4a4a54', 0, BASE_Y, w, CURB_Y - BASE_Y);
    for (let xx = 0; xx < w; xx += 28) R(g, '#3e3e48', xx, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(g, rnd, 0, w);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#16161e'); st.addColorStop(1, '#22222c');
    g.fillStyle = st; g.fillRect(0, CURB_Y, w, H - CURB_Y);
    R(g, '#7a7a84', 0, CURB_Y, w, 2);
    Y.BGU.streetDetail(g, rnd, 0, w);
    for (let xx = 0; xx < w; xx += 44) R(g, '#c8a020', xx, 230, 22, 2);
    railTracks(g, rnd, RR_X);
    // wet reflections: streaks of lamp and window light in the puddled road
    for (let i = 0; i < 260; i++) {
      const xx = rnd() * w, yy = CURB_Y + 6 + rnd() * (H - CURB_Y - 8), col = rnd() < 0.7 ? 'rgba(255,210,140,' : 'rgba(150,200,255,';
      R(g, col + (0.08 + rnd() * 0.14) + ')', xx, yy, 1 + rnd() * 2, 6 + rnd() * 14);
    }
    for (let i = 0; i < 40; i++) { const xx = rnd() * w, yy = CURB_Y + 10 + rnd() * 50; g.fillStyle = 'rgba(30,40,60,0.5)'; g.beginPath(); g.ellipse(xx, yy, 14 + rnd() * 20, 3 + rnd() * 2, 0, 0, 7); g.fill(); }
    baseShadow(g, 0, w, BASE_Y, 0.4);
    neon.push({ x: 312 + 10, y: 98, w: 130, h: 14 });
    return c;
  }

  // the crossing lights flash, the puddles ripple, lightning now and then
  function anim(g, cx, t) {
    for (const xx of [RR_X - 50, RR_X + 60]) {
      const sx = xx - cx; if (sx < -30 || sx > W + 30) continue;
      const on = (t >> 4) % 2;
      for (const [dx, k] of [[-12, 0], [10, 1]]) if (on === k) { g.fillStyle = '#ff3030'; g.beginPath(); g.arc(sx + dx, 92, 4, 0, 7); g.fill(); glow(g, sx + dx, 92, 22, 'rgba(255,60,40,0.6)'); }
    }
    for (let i = 0; i < 10; i++) {
      const ph = (t + i * 23) % 60, x = ((i * 137 + Math.floor((t + i * 23) / 60) * 71) % W), y = 200 + (i * 29) % 60;
      g.strokeStyle = `rgba(200,220,255,${0.4 * (1 - ph / 60)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, ph * 0.25, ph * 0.08, 0, 0, 7); g.stroke();
    }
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

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.millvale = () => {
    const neon = [];
    const near = buildNear(neon);
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
      near, neon: neon.map((n, i) => Object.assign(n, { seed: i * 31 })),
      anim, fore,
      grade: makeGrade({ top: 'rgba(20,40,80,0.22)', bottom: 'rgba(20,30,60,0.12)', vig: 'rgba(0,6,20,0.4)' }),
    });
  };
})(window.Y);
