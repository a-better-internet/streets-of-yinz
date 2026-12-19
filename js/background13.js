'use strict';
// Stage 13 — the Carrie Blast Furnaces, Rankin, on an ordinary overcast afternoon. Nothing
// has been lit here in decades. Across the Mon the far hillside, its houses and a truss bridge
// sit grey-blue in the haze. In through the chain-link and the ore yard (concrete bin walls
// with layers of sun-faded, overpainted graffiti; the ore bridge crane spanning the yard; the
// deer's head built out of scrap on the slag hill; weeds, sumac and birch saplings in the
// cinders), past the brick engine house with its broken windows, under the rusted hot-blast
// stoves and furnaces No. 6 and No. 7, and into No. 7's cast house: corrugated walls half gone
// so the sky shows through, a cold runner trough full of rubble, racks of old tapping bars and
// rusted oxygen bottles. The Iron Baron's black limo idles on the cinder road by the cast
// house door, drawn live in anim so it can drive him off (escapeCar, as in background9.js).
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5600;
  const { R, poly, grime, makeGrade, baseShadow, BASE_Y } = Y.BGU;
  const PAR = { far: 0.25, back: 0.55, mid: 0.82 };
  const Z = { yard: 0, stoves: 1500, cast: 3100, hearth: 5150, door: 5255 };
  const RUST = ['#5e4638', '#6e5040', '#80604a', '#8e6a50'];

  // keep things behind the fighters hazy: tint only what is already drawn in a box
  function haze(g, x, y, w, h, col) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(x, y, w, h); g.restore(); }
  function hole(g, x, y, w, h) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(x, y, w, h); g.restore(); }
  function streaks(g, rnd, x, y, w, h, n, col) { // rust running down from seams and rivets
    for (let i = 0; i < n; i++) { const sx = x + rnd() * w, sy = y + rnd() * h * 0.6; R(g, col || 'rgba(120,70,44,0.35)', sx, sy, 1, 4 + rnd() * h * 0.4); }
  }

  // ---------------------------------------------------------------- sky: flat overcast
  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d'), rnd = Y.rng(1401);
    const sg = g.createLinearGradient(0, 0, 0, BASE_Y); sg.addColorStop(0, '#a6aab0'); sg.addColorStop(0.55, '#c2c4c4'); sg.addColorStop(1, '#d4d4ce');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { // soft cloud banks: pale tops, grey undersides
      const x = rnd() * W, y = 18 + rnd() * 80, w = 110 + rnd() * 160;
      for (let k = 0; k < 7; k++) {
        const kx = x + (rnd() - 0.5) * w, kw = 30 + rnd() * 50, kh = 6 + rnd() * 6;
        g.fillStyle = 'rgba(140,146,152,0.22)'; g.beginPath(); g.ellipse(kx, y + 4, kw, kh * 0.6, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(226,226,222,0.32)'; g.beginPath(); g.ellipse(kx + 4, y - 1, kw * 0.8, kh * 0.6, 0, 0, 7); g.fill();
      }
    }
    return c;
  }

  // ---------------------------------------------------------------- far: the Mon valley in haze
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1402);
    const hy = (x) => 92 + Math.sin(x * 0.006) * 8 + Math.sin(x * 0.021) * 3;
    g.fillStyle = '#a2a9ae'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= w; x += 4) g.lineTo(x, hy(x) - 8); g.lineTo(w, 150); g.fill(); // the far ridge
    g.fillStyle = '#98a0a6'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= w; x += 4) g.lineTo(x, hy(x)); g.lineTo(w, 150); g.fill();
    for (let x = 0; x < w; x += 3) { const y = hy(x); R(g, rnd() < 0.5 ? '#8e979d' : '#a0a7a9', x, y - 2 - rnd() * 3, 3, 3); } // bare treetops on the crest
    const HC = ['#aca69e', '#9e9892', '#b2aea6', '#949aa0', '#a69c90', '#8e9298'];
    for (let x = 6; x < w; x += 5 + rnd() * 9) { // hillside houses in rows down to the river
      const top = hy(x) + 6, n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const y = top + rnd() * (128 - top), hw = 4 + Math.floor(rnd() * 3);
        R(g, HC[Math.floor(rnd() * HC.length)], x, y, hw, 4); poly(g, '#80868c', [x - 1, y, x + hw + 1, y, x + hw / 2, y - 2]);
        if (rnd() < 0.5) R(g, '#7e8488', x + 1, y + 1, 1, 1);
      }
      if (rnd() < 0.3) R(g, '#8c9598', x, top + rnd() * 30, 4, 3); // a tree between the houses
    }
    R(g, '#8a9290', 0, 128, w, 6); for (let x = 0; x < w; x += 3) R(g, rnd() < 0.5 ? '#828a88' : '#929a96', x, 126 + rnd() * 3, 3, 3); // the far bank
    const rg = g.createLinearGradient(0, 134, 0, 172); rg.addColorStop(0, '#aab2b6'); rg.addColorStop(1, '#949ea4');
    g.fillStyle = rg; g.fillRect(0, 134, w, 38); // the Monongahela
    for (let i = 0; i < 220; i++) R(g, `rgba(214,218,220,${0.25 + rnd() * 0.3})`, rnd() * w, 136 + rnd() * 34, 4 + rnd() * 14, 1);
    for (const bx of [140, 1380]) { R(g, '#767c80', bx, 146, 60, 4); R(g, '#868c90', bx + 4, 144, 52, 2); R(g, '#7a8084', bx + 64, 147, 10, 3); } // barges tied up
    // a long truss bridge over the river
    const bx = 420, bw = 860, BC = '#7c868e';
    for (let k = 0; k <= 4; k++) R(g, '#828a90', bx + k * bw / 4 - 3, 112, 7, 36);
    R(g, BC, bx, 110, bw, 3);
    for (let s = 0; s < 4; s++) {
      const sx = bx + s * bw / 4, sw = bw / 4, arc = (u) => 110 - 4 - 12 * Math.sin(Math.PI * u);
      g.strokeStyle = BC; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, 110); for (let u = 0; u <= 1.001; u += 0.05) g.lineTo(sx + sw * u, arc(u)); g.lineTo(sx + sw, 110); g.stroke();
      for (let k = 0; k < sw; k += 9) { g.beginPath(); g.moveTo(sx + k, 110); g.lineTo(sx + k, arc(k / sw)); g.lineTo(sx + k + 9, 110); g.stroke(); }
    }
    for (let k = 4; k < bw; k += 30) R(g, 'rgba(110,118,124,0.45)', bx + k, 150, 2, 8); // its reflection
    haze(g, 0, 0, w, H, 'rgba(196,200,202,0.28)');
    return c;
  }

  // ---------------------------------------------------------------- back: ore bridge, furnaces No. 6 & 7, stoves
  function lattice(g, x0, y0, x1, y1, col, n) { // a truss between two points
    g.strokeStyle = col; g.lineWidth = 1;
    for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n; g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); g.lineTo(x0 + (x1 - x0) * b + 2, y0 + (y1 - y0) * b - 8); g.stroke(); g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a - 8); g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); g.stroke(); }
    g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.moveTo(x0, y0 - 8); g.lineTo(x1, y1 - 8); g.stroke();
  }
  const SH = { base: '#6a5244', dark: '#544238', lite: '#846654', strut: '#4c423e' };
  function stove(g, rnd, x, w, top) { // hot-blast stove: a tall riveted cylinder with a dome, long cold
    const col = Y.shade(SH.base, 0.92 + rnd() * 0.16);
    R(g, col, x, top, w, BASE_Y - top); R(g, Y.shade(col, 1.18), x + 4, top, 6, BASE_Y - top); R(g, Y.shade(col, 0.78), x + w - 7, top, 7, BASE_Y - top);
    g.fillStyle = col; g.beginPath(); g.ellipse(x + w / 2, top, w / 2, 10, 0, Math.PI, 0); g.fill();
    R(g, SH.strut, x + w / 2 - 3, top - 14, 6, 6); // the stack valve on the dome
    for (let y = top + 8; y < BASE_Y; y += 12) R(g, Y.shade(col, 0.8), x, y, w, 1);
    streaks(g, rnd, x, top, w, BASE_Y - top, 10);
    if (rnd() < 0.6) { const py = top + 30 + rnd() * 60; R(g, '#3a3230', x + 8 + rnd() * (w - 22), py, 10, 12); } // a panel off: brick lining behind
    for (let k = 0; k < 3; k++) R(g, SH.strut, x - 2, BASE_Y - 30 - k * 40, w + 4, 2); // platforms
  }
  function furnace(g, rnd, fx, label) { // cold furnace: shell, bustle pipe, downcomers, dust catcher, skip incline
    const top = 14;
    lattice(g, fx - 230, BASE_Y - 6, fx - 20, top + 24, SH.strut, 14); // the skip incline
    for (let k = 0; k < 4; k++) R(g, SH.strut, fx - 220 + k * 56, BASE_Y - 6 - k * 36, 3, 6 + k * 36);
    poly(g, SH.dark, [fx - 34, BASE_Y, fx - 46, 92, fx - 30, 40, fx + 30, 40, fx + 46, 92, fx + 34, BASE_Y]);
    poly(g, SH.base, [fx - 28, BASE_Y, fx - 40, 92, fx - 26, 42, fx + 8, 42, fx + 10, BASE_Y]);
    poly(g, SH.lite, [fx - 26, BASE_Y, fx - 36, 92, fx - 23, 44, fx - 16, 44, fx - 20, BASE_Y]);
    for (let y = 50; y < BASE_Y; y += 10) R(g, 'rgba(40,30,26,0.3)', fx - 42, y, 84, 1); // shell courses
    streaks(g, rnd, fx - 34, 46, 68, BASE_Y - 46, 26);
    R(g, SH.strut, fx - 54, 100, 108, 8); R(g, SH.lite, fx - 54, 100, 108, 1); // bustle pipe
    for (let k = fx - 42; k <= fx + 42; k += 12) R(g, SH.strut, k, 108, 2, 14); // tuyere stocks
    poly(g, SH.dark, [fx - 30, 40, fx - 16, top + 6, fx + 16, top + 6, fx + 30, 40]); // the top cone
    R(g, SH.strut, fx - 18, top, 36, 8); // top platform and bleeders
    for (const d of [-12, 0, 12]) R(g, SH.strut, fx + d - 1, top - 14, 3, 14);
    for (const d of [-1, 1]) { g.strokeStyle = SH.dark; g.lineWidth = 7; g.beginPath(); g.moveTo(fx + d * 10, top + 4); g.quadraticCurveTo(fx + d * 50, top - 16, fx + d * 84, 34); g.lineTo(fx + d * 88, 70); g.stroke(); }
    // dust catcher on its legs
    R(g, SH.base, fx + 72, 64, 32, 62); R(g, SH.lite, fx + 74, 64, 4, 62); g.fillStyle = SH.base; g.beginPath(); g.ellipse(fx + 88, 64, 16, 8, 0, Math.PI, 0); g.fill();
    poly(g, SH.dark, [fx + 72, 126, fx + 104, 126, fx + 92, 144, fx + 84, 144]);
    for (const lx of [fx + 73, fx + 101]) R(g, SH.strut, lx, 126, 2, BASE_Y - 126);
    streaks(g, rnd, fx + 72, 64, 32, 62, 8);
    // platforms with railings round the shell
    for (const py of [40, 92]) { R(g, SH.strut, fx - 56, py, 112, 2); for (let k = fx - 56; k <= fx + 56; k += 8) R(g, SH.strut, k, py - 6, 1, 6); R(g, SH.strut, fx - 56, py - 6, 112, 1); }
    // panels gone: the sky shows through the casing
    for (let i = 0; i < 5; i++) hole(g, fx - 28 + rnd() * 46, 52 + rnd() * 90, 4 + rnd() * 6, 6 + rnd() * 9);
    R(g, '#b0aca2', fx - 16, 64, 32, 10); Y.signText(g, label, fx - 16, 64, 32, 10, { face: 'small', col: '#4a3a32', pad: 1, padY: 0 });
  }
  const BIRDS = [];
  function buildBack() {
    const w = Math.ceil(W + LEN * PAR.back) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1403);
    // the ore bridge: a huge truss on two legs spanning the yard, its trolley parked
    const ob = 80, OC = '#5e544e';
    for (const lx of [ob + 40, ob + 560]) { poly(g, OC, [lx - 30, BASE_Y, lx - 4, 50, lx + 4, 50, lx + 30, BASE_Y]); hole(g, lx - 14, 80, 28, 70); R(g, OC, lx - 1, 60, 2, BASE_Y - 60); for (let y = 70; y < BASE_Y; y += 22) R(g, OC, lx - 18 + (y - 70) * -0.1, y, 36 + (y - 70) * 0.2, 2); }
    R(g, OC, ob - 60, 40, 760, 10); R(g, '#706660', ob - 60, 40, 760, 1); R(g, OC, ob - 60, 62, 760, 4);
    for (let k = ob - 60; k < ob + 700; k += 12) { g.strokeStyle = OC; g.lineWidth = 1; g.beginPath(); g.moveTo(k, 50); g.lineTo(k + 6, 62); g.lineTo(k + 12, 50); g.stroke(); }
    hole(g, ob + 410, 41, 30, 8); // a gap where the deck plates fell
    R(g, '#665a52', ob + 250, 30, 40, 32); R(g, '#4a403c', ob + 268, 62, 2, 44); poly(g, '#5a4e48', [ob + 256, 106, ob + 284, 106, ob + 280, 118, ob + 260, 118]); // trolley and grab bucket
    streaks(g, rnd, ob + 250, 30, 40, 30, 8);
    // the hot-blast main and gas lines between the furnaces
    R(g, SH.strut, 1180, 64, 1780, 8); R(g, SH.lite, 1180, 64, 1780, 1);
    for (let x = 1500; x < 2700; x += 110) { R(g, SH.strut, x, 72, 3, BASE_Y - 72); g.strokeStyle = SH.strut; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 90); g.lineTo(x + 55, 72); g.lineTo(x + 110, 90); g.stroke(); }
    // between them: the old blower house and a water tower, grey in the distance
    Y.BGU.brickTex(g, rnd, 1640, 96, 300, BASE_Y - 96, '#7a6a62'); poly(g, '#6a5e58', [1634, 96, 1790, 76, 1946, 96]);
    for (let k = 1660; k < 1920; k += 32) R(g, '#4e4a4a', k, 110, 16, 34);
    R(g, '#6e625c', 2120, 58, 44, 28); poly(g, '#625650', [2116, 58, 2142, 46, 2168, 58]); for (const lx of [2124, 2156]) R(g, '#5a4e48', lx, 86, 2, BASE_Y - 86);
    for (const [fx, n] of [[1150, 'No. 6'], [2880, 'No. 7']]) furnace(g, rnd, fx, n);
    for (let k = 0; k < 4; k++) stove(g, rnd, 1270 + k * 46, 38, 40 + (k % 2) * 6);
    for (let k = 0; k < 4; k++) stove(g, rnd, 3000 + k * 46, 38, 42 + ((k + 1) % 2) * 6);
    // more of the old works downriver: sheds and a tall stack
    for (let x = 3220; x < w; x += 120 + Math.floor(rnd() * 60)) { const h = 40 + rnd() * 40; R(g, '#6e6662', x, BASE_Y - h, 100, h); poly(g, '#645c58', [x - 4, BASE_Y - h, x + 50, BASE_Y - h - 14, x + 104, BASE_Y - h]); if (rnd() < 0.6) hole(g, x + 20 + rnd() * 50, BASE_Y - h - 4, 14, 8); }
    R(g, '#6a625e', 3380, 24, 12, BASE_Y - 24);
    haze(g, 0, 0, w, H, 'rgba(176,180,184,0.3)');
    // birds: crows and pigeons hopping between perches on the beams
    BIRDS.length = 0;
    const perch = [[ob + 120, 39], [ob + 330, 29], [ob + 540, 39], [ob + 690, 39], [1150 - 30, 39], [1150 + 30, 91], [1289, 22], [1335, 28], [2880 - 26, 39], [3019, 24], [3065, 30], [2142, 45], [1790, 75]];
    const pairs = [[0, 1], [2, 3], [3, 4], [5, 6], [7, 6], [8, 9], [10, 9], [11, 12], [1, 2], [8, 5]];
    pairs.forEach(([a, b], i) => BIRDS.push({ a: perch[a], b: perch[b], per: 420 + i * 97, off: i * 151, crow: i % 3 === 0 }));
    return c;
  }
  function bird(g, x, y, crow, fly, ph) {
    const c = crow ? '#2c2c30' : '#5e6268';
    x = Math.round(x); y = Math.round(y);
    if (!fly) { R(g, c, x - 1, y - 2, 3, 2); R(g, c, x + 1, y - 3, 1, 1); return; }
    R(g, c, x - 1, y, 3, 1); const u = ph ? -2 : 1; R(g, c, x - 3, y + u, 2, 1); R(g, c, x + 2, y + u, 2, 1);
  }
  function backAnim(g, lx, t) {
    for (const b of BIRDS) {
      const ax = lx + b.a[0], bx = lx + b.b[0]; if (Math.max(ax, bx) < -10 || Math.min(ax, bx) > W + 10) continue;
      const n = Math.floor((t + b.off) / b.per), p = (t + b.off) % b.per;
      const [s, e] = n % 2 ? [b.b, b.a] : [b.a, b.b];
      const F = Math.max(40, Math.hypot(e[0] - s[0], e[1] - s[1]) / 1.3);
      if (p < F) { const u = p / F; bird(g, lx + s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * u - 18 * Math.sin(Math.PI * u), b.crow, true, (t >> 2) % 2); }
      else bird(g, lx + e[0], e[1], b.crow, false);
    }
  }

  // ---------------------------------------------------------------- mid: bin walls & graffiti, the deer, engine house, the cast house wall
  // dull spray colours: sun and rain have taken the shine off all of it
  const WORDS = ['YINZ', 'RUST', 'MON', "N'AT", 'IRON', 'SLAG', 'DAHN', 'ORE', 'KWIK', 'ZEKE', 'MILL', 'RANKIN'];
  const DARKS = ['#4a4e58', '#54443e', '#4a5246', '#4e4652', '#5a4a3a', '#3e4a4c'];
  const PALES = ['#d2ccbe', '#c8b89a', '#b8c4bc', '#d4b8a8', '#c4c8d2'];
  const USED = new Set(); // each big word only once along the yard
  function graffitiWall(g, rnd, x, w) {
    const top = 84, h = BASE_Y - top, CON = '#8c8880';
    R(g, CON, x, top, w, h); R(g, '#9e9a92', x, top, w, 3); R(g, '#76726c', x, top + 3, w, 1);
    for (let k = x; k < x + w; k += 60) R(g, '#6e6a64', k, top + 4, 1, h - 4); // panel joints
    for (let k = x + 15; k < x + w; k += 30) for (let y = top + 14; y < BASE_Y - 6; y += 24) R(g, '#76726a', k, y, 1, 1); // form ties
    // weather first, so it sits under the paint (the pieces are newer than the rust runs)
    haze(g, x, top, w, h, 'rgba(206,202,194,0.12)'); // sun-bleached
    streaks(g, rnd, x, top, w, 30, w / 14, 'rgba(90,70,56,0.3)'); // rust and rain running down from the top
    // A few bold pieces side by side, never stacked: each is a dark, sun-dulled fill panel with the
    // word in faded pale paint and a dark outline (muted, no neon, but readable at 1x).
    const pickD = () => DARKS[Math.floor(rnd() * DARKS.length)], pickL = () => PALES[Math.floor(rnd() * PALES.length)];
    let last = '';
    for (let k = x + 8; k < x + w - 70;) {
      const pw = Math.min(100 + Math.floor(rnd() * 30), x + w - k - 8);
      if (pw < 70) break;
      let word; do word = WORDS[Math.floor(rnd() * WORDS.length)]; while (word === last || USED.has(word)); last = word; USED.add(word);
      const by = top + 12 + Math.floor(rnd() * 4), fill = pickD();
      R(g, fill, k - 2, by, pw + 4, 32); // the fill panel, edges chewed below
      for (let j = 0; j < 5; j++) R(g, fill, k + rnd() * pw, by + 32, 1, 3 + rnd() * 8); // drips
      for (let j = 0; j < pw; j += 6) if (rnd() < 0.5) R(g, CON, k - 2 + j, by + 30, 4 + rnd() * 4, 2);
      Y.signText(g, word, k, by + 3, pw, 26, { face: 'black', col: pickL(), outline: '#2e2a28', pad: 2, max: 18 });
      // buffed over by the owners in grey that never quite matched (below the word, not across it)
      if (rnd() < 0.7) R(g, rnd() < 0.5 ? '#827e76' : '#96928a', k + rnd() * pw * 0.5, top + 52 + rnd() * 30, 20 + rnd() * 40, 6 + rnd() * 10);
      // a later throw-up in the lower band, on its own dark bubble
      if (rnd() < 0.6) {
        const tx = k + 4 + rnd() * (pw - 58), ty = top + 51 + rnd() * 5;
        g.fillStyle = pickD(); g.beginPath(); g.ellipse(tx + 25, ty + 10, 28, 12, 0, 0, 7); g.fill();
        let tw; do tw = WORDS[Math.floor(rnd() * WORDS.length)]; while (tw === word || tw.length > 4);
        Y.signText(g, tw, tx, ty, 50, 20, { face: 'bold', col: '#d2cec4', pad: 1, max: 14 });
      }
      // tags scrawled low, under the throw-ups' line
      g.strokeStyle = rnd() < 0.6 ? 'rgba(52,50,48,0.6)' : 'rgba(140,80,70,0.55)'; g.lineWidth = 1;
      for (let j = 0; j < 2; j++) { let px = k + rnd() * (pw - 30), py = top + 80 + rnd() * 3; g.beginPath(); g.moveTo(px, py); for (let s = 0; s < 6; s++) { px += 2 + rnd() * 4; py += (rnd() - 0.5) * 4; g.lineTo(px, py); } g.stroke(); }
      // peeling: bare concrete showing through, around the edges of the panel, not through letters
      for (let j = 0; j < 4; j++) { const px = k - 2 + rnd() * pw, py = by + (rnd() < 0.5 ? 0 : 29), s = 2 + rnd() * 3; R(g, CON, px, py, s, 2); }
      k += pw + 16 + Math.floor(rnd() * 24);
    }
    grime(g, x, top, w, h, 0.18);
  }
  function sapling(g, rnd, x, base, h) { // a birch sapling growing out of the cinders
    R(g, '#d6d2c8', x, base - h, 2, h); for (let y = base - h + 3; y < base; y += 4 + rnd() * 4) R(g, '#3a3632', x, y, 2, 1);
    g.strokeStyle = '#8a8478'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 1, base - h * 0.6); g.lineTo(x + 6, base - h * 0.8); g.moveTo(x + 1, base - h * 0.45); g.lineTo(x - 5, base - h * 0.65); g.stroke();
    for (let i = 0; i < 26; i++) R(g, ['#7a8648', '#8e9a56', '#a4a464', '#6a7440'][Math.floor(rnd() * 4)], x - 7 + rnd() * 15, base - h - 4 + rnd() * h * 0.55, 2, 2);
  }
  function sumac(g, rnd, x, base) { // staghorn sumac: a clump of fronds, dusty green going rusty red
    for (let s = 0; s < 4; s++) {
      const sx = x + s * 5 - 8, sh = 14 + rnd() * 12;
      g.strokeStyle = '#5a4a3c'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, base); g.lineTo(sx + 2, base - sh); g.stroke();
      for (let k = 0; k < 6; k++) { const col = rnd() < 0.35 ? '#8a5444' : rnd() < 0.5 ? '#6e7444' : '#5e6a3e'; R(g, col, sx - 5 + k * 2, base - sh - 2 + Math.abs(k - 2.5) * 1.5, 2, 1); R(g, col, sx - 4 + k * 2, base - sh + 2 + Math.abs(k - 2.5), 2, 1); }
      R(g, '#7a4a3a', sx + 1, base - sh - 4, 2, 3); // the fuzzy seed head
    }
  }
  function tufts(g, rnd, x0, x1, base, n) {
    for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0), hh = 3 + rnd() * 9; g.strokeStyle = ['#5e6a3e', '#6e7448', '#7e7a52', '#8a7e5a'][Math.floor(rnd() * 4)]; g.lineWidth = 1; g.beginPath(); g.moveTo(x, base); g.lineTo(x + (rnd() - 0.5) * 5, base - hh); g.stroke(); }
  }
  function deer(g, rnd, x, y) { // a deer's head and antlers welded up out of scrap, on the slag hill
    g.fillStyle = '#6a625a'; g.beginPath(); g.moveTo(x - 110, BASE_Y); g.quadraticCurveTo(x - 50, y + 26, x, y + 34); g.quadraticCurveTo(x + 60, y + 30, x + 120, BASE_Y); g.fill(); // the hill
    for (let i = 0; i < 260; i++) { const px = x - 100 + rnd() * 210, py = y + 40 + rnd() * (BASE_Y - y - 40); R(g, ['#5a5450', '#7a726a', '#5e4e44', '#827a70'][Math.floor(rnd() * 4)], px, py, 2, 1); }
    // the neck post and a plinth of slag blocks
    R(g, '#5a524c', x - 18, y + 28, 36, 8); R(g, '#4e4640', x - 14, y + 20, 28, 9);
    const P = ['#6e5040', '#80604a', '#5e4638', '#8e6a50', '#6a625a', '#7a5a46'];
    const plate = (pts) => { poly(g, P[Math.floor(rnd() * P.length)], pts); };
    // neck and head: overlapping scrap plates, each a different rust
    for (let k = 0; k < 8; k++) { const yy = y + 20 - k * 4; plate([x - 10 + rnd() * 2, yy, x + 10 - rnd() * 2, yy, x + 9, yy - 6, x - 9, yy - 6]); }
    for (let k = 0; k < 12; k++) { const px = x - 14 + rnd() * 34, py = y - 32 + rnd() * 26; plate([px, py, px + 8 + rnd() * 6, py + rnd() * 2, px + 7, py + 6 + rnd() * 3, px - 1, py + 5]); }
    plate([x + 18, y - 16, x + 36, y - 8, x + 34, y + 2, x + 16, y + 2]); // the muzzle
    R(g, '#2a2624', x + 33, y - 7, 3, 3); // nose
    R(g, '#2a2624', x + 4, y - 24, 4, 3); R(g, '#8e8a82', x + 5, y - 24, 1, 1); // a bolt-head eye
    plate([x - 10, y - 30, x - 24, y - 44, x - 6, y - 34]); plate([x + 6, y - 32, x + 4, y - 46, x + 14, y - 34]);
    g.strokeStyle = '#3e3430'; g.lineWidth = 1; for (let k = -10; k < 24; k += 5) { g.beginPath(); g.moveTo(x + k, y - 30); g.lineTo(x + k + 3, y); g.stroke(); } // weld seams
    // antlers of pipe and rebar
    g.lineCap = 'round';
    for (const d of [-1, 1]) {
      g.strokeStyle = '#6e5446'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + d * 2, y - 32); g.lineTo(x + d * 16, y - 60); g.lineTo(x + d * 30, y - 82); g.stroke();
      g.strokeStyle = '#7e604c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + d * 12, y - 52); g.lineTo(x + d * 26, y - 56); g.moveTo(x + d * 22, y - 70); g.lineTo(x + d * 12, y - 86); g.moveTo(x + d * 26, y - 76); g.lineTo(x + d * 40, y - 78); g.moveTo(x + d * 30, y - 82); g.lineTo(x + d * 34, y - 94); g.stroke();
    }
    g.lineCap = 'butt';
    streaks(g, rnd, x - 12, y - 30, 40, 50, 6, 'rgba(110,64,40,0.4)');
    // what grows on the hill
    sumac(g, rnd, x - 70, BASE_Y - 4); sumac(g, rnd, x + 74, BASE_Y - 2); sapling(g, rnd, x - 40, y + 50, 30); sapling(g, rnd, x + 52, y + 56, 24); sapling(g, rnd, x + 96, BASE_Y - 2, 36);
    tufts(g, rnd, x - 100, x + 110, BASE_Y, 60);
  }
  function hopper(g, rnd, x) { // a rusty ore hopper car left on the siding
    poly(g, RUST[1], [x, 116, x + 110, 116, x + 100, 150, x + 10, 150]); R(g, RUST[3], x, 116, 110, 3);
    for (let k = x + 12; k < x + 100; k += 14) R(g, RUST[0], k, 119, 2, 30);
    streaks(g, rnd, x + 4, 118, 100, 30, 10, 'rgba(70,44,30,0.4)');
    R(g, '#3e3634', x + 6, 150, 98, 6); for (const wx of [x + 18, x + 34, x + 76, x + 92]) { g.fillStyle = '#34302e'; g.beginPath(); g.arc(wx, 160, 6, 0, 7); g.fill(); R(g, '#5a524c', wx - 1, 159, 2, 2); }
    R(g, '#4a4440', x - 20, 166, 150, 2);
    tufts(g, rnd, x - 10, x + 120, 168, 20);
  }
  function engineHouse(g, rnd, x, w) { // the brick blowing-engine house: tall arched windows, mostly broken
    const T = 100;
    Y.BGU.brickTex(g, rnd, x, T, w, BASE_Y - T, '#745e56');
    poly(g, '#5e504a', [x - 6, T, x + w / 2, T - 18, x + w + 6, T]); R(g, '#a8a296', x - 4, T - 2, w + 8, 3);
    hole(g, x + w * 0.62, T - 12, 18, 6); hole(g, x + w * 0.3, T - 8, 10, 5); // roof slates gone
    R(g, '#b0aaa0', x + w / 2 - 50, T + 2, 100, 10); Y.signText(g, 'ENGINE HOUSE', x + w / 2 - 50, T + 2, 100, 10, { face: 'serif', col: '#5a4a42', pad: 2, padY: 1 });
    for (let k = x + 20; k < x + w - 30; k += 46) {
      R(g, '#a8a296', k - 4, 150, 32, 3); // stone sill
      R(g, '#4a3c36', k - 2, 126, 28, 24); g.fillStyle = '#4a3c36'; g.beginPath(); g.arc(k + 12, 126, 14, Math.PI, 0); g.fill();
      R(g, '#2e2c2e', k, 126, 24, 22); g.fillStyle = '#2e2c2e'; g.beginPath(); g.arc(k + 12, 126, 12, Math.PI, 0); g.fill();
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const px = k + 1 + i * 8, py = 116 + j * 11, r = rnd();
        if (r < 0.3) { R(g, '#8e969c', px, py, 6, 9); R(g, '#a8aeb2', px + 1, py + 1, 2, 3); } // a pane still in, catching the sky
        else if (r < 0.45) R(g, '#7a6a58', px, py, 6, 9); // boarded
        else if (r < 0.65) { R(g, '#8e969c', px, py, 6, 9); poly(g, '#2e2c2e', [px + 1, py + 2, px + 5, py + 4, px + 2, py + 8]); } // broken
      }
      R(g, '#4a3c36', k + 11, 114, 2, 34);
    }
    streaks(g, rnd, x, T, w, 30, 14, 'rgba(60,50,46,0.3)');
    grime(g, x, T, w, BASE_Y - T, 0.22);
  }
  function castWall(g, rnd, x0, x1) { // corrugated siding, half of it gone so the sky shows through
    const top = 56;
    for (let x = x0; x < x1; x += 24) {
      const r = rnd(); if (r < 0.28) continue; // whole sheet gone
      const st = r < 0.42 ? top + 20 + rnd() * 40 : top, en = r > 0.9 ? BASE_Y - 20 - rnd() * 30 : BASE_Y; // partly torn
      const base = ['#7a6e64', '#726860', '#806e60', '#6e665e'][Math.floor(rnd() * 4)];
      R(g, base, x, st, 24, en - st);
      for (let k = 0; k < 24; k += 4) R(g, Y.shade(base, 0.84), x + k, st, 2, en - st);
      if (rnd() < 0.5) { const ry = st + rnd() * (en - st - 20); R(g, 'rgba(130,78,50,0.35)', x, ry, 24, 10 + rnd() * 20); } // rust bloom
      if (st > top) poly(g, base, [x, st, x + 24, st, x + 18, st - 4 - rnd() * 6, x + 6, st - 2]); // ragged torn edge
    }
    for (let x = x0; x < x1; x += 120) { R(g, '#4e4642', x, top - 4, 8, BASE_Y - top + 4); R(g, '#62584f', x + 1, top - 4, 2, BASE_Y - top + 4); }
    for (const gy of [96, 136]) R(g, '#564c46', x0, gy, x1 - x0, 3); // girts
    for (let x = x0; x < x1; x += 30) if (rnd() < 0.7) R(g, '#5a504a', x, top - 4, 30, 4); // eave, with gaps
    // a sheet hanging by one corner
    for (let i = 0; i < 4; i++) { const hx = x0 + 200 + rnd() * (x1 - x0 - 300); poly(g, '#7a6e64', [hx, top + 10, hx + 6, top + 8, hx + 30, top + 50, hx + 22, top + 54]); }
    grime(g, x0, top, x1 - x0, BASE_Y - top, 0.2);
  }
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1404);
    USED.clear(); graffitiWall(g, rnd, 0, 540);
    deer(g, rnd, 715, 92);
    graffitiWall(g, rnd, 880, 320);
    hopper(g, rnd, 1220); hopper(g, rnd, 1345);
    engineHouse(g, rnd, 1490, 280);
    sapling(g, rnd, 1478, BASE_Y, 40); sumac(g, rnd, 1790, BASE_Y);
    // low pipe runs and valve stands under the stoves (kept low so the furnaces show)
    R(g, '#5a4e46', 1900, 132, 640, 8); R(g, '#7a6a5e', 1900, 132, 640, 1); streaks(g, rnd, 1900, 132, 640, 8, 30, 'rgba(120,70,44,0.4)');
    for (let k = 1920; k < 2540; k += 90) R(g, '#4e4640', k, 140, 4, 30);
    for (const vx of [2100, 2380]) { R(g, '#5a4e46', vx, 112, 14, 20); g.strokeStyle = '#7a4e40'; g.lineWidth = 2; g.beginPath(); g.arc(vx + 7, 110, 7, 0, 7); g.stroke(); R(g, '#7a4e40', vx + 6, 103, 2, 14); }
    tufts(g, rnd, 1780, 2560, BASE_Y, 90);
    sapling(g, rnd, 2240, BASE_Y, 30);
    // No. 7's cast house: corrugated back wall, ragged where it stops
    castWall(g, rnd, 2560, 4300);
    // past the cast house: a cinder bank grown over with sumac and birches
    g.fillStyle = '#6e6660'; g.beginPath(); g.moveTo(4290, BASE_Y); g.quadraticCurveTo(4420, 120, 4600, 128); g.lineTo(w, 132); g.lineTo(w, BASE_Y); g.fill();
    for (let i = 0; i < 300; i++) R(g, ['#5e5852', '#7a726a', '#665044'][Math.floor(rnd() * 3)], 4300 + rnd() * (w - 4300), 134 + rnd() * 36, 2, 1);
    for (let x = 4340; x < w; x += 40 + rnd() * 40) rnd() < 0.5 ? sapling(g, rnd, x, 136 + rnd() * 20, 24 + rnd() * 20) : sumac(g, rnd, x, 140 + rnd() * 20);
    tufts(g, rnd, 4300, w, BASE_Y, 80);
    return c;
  }

  // ---------------------------------------------------------------- near
  function weeds(g, rnd, x0, x1) {
    for (let x = x0; x < x1; x += 4 + Math.floor(rnd() * 8)) {
      const h = 4 + rnd() * 16, col = ['#5a6438', '#6a7044', '#7a764e', '#8a7c56'][Math.floor(rnd() * 4)];
      g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x, BASE_Y + 2); g.quadraticCurveTo(x + 2, BASE_Y - h / 2, x + (rnd() - 0.5) * 8, BASE_Y - h); g.stroke();
      if (rnd() < 0.03) sumac(g, rnd, x, BASE_Y + 2);
      else if (rnd() < 0.015) sapling(g, rnd, x, BASE_Y + 2, 30 + rnd() * 24);
    }
  }
  function fence(g, x0, x1) { // chain-link round the site
    for (let x = x0; x < x1; x += 50) { R(g, '#7a7a7c', x, BASE_Y - 46, 2, 46); R(g, '#9a9a9a', x, BASE_Y - 46, 1, 46); }
    g.strokeStyle = 'rgba(110,112,116,0.5)'; g.lineWidth = 1;
    for (let x = x0 - 40; x < x1; x += 5) { g.beginPath(); g.moveTo(x, BASE_Y - 44); g.lineTo(x + 40, BASE_Y); g.stroke(); g.beginPath(); g.moveTo(x + 40, BASE_Y - 44); g.lineTo(x, BASE_Y); g.stroke(); }
    R(g, '#8a8a8c', x0, BASE_Y - 46, x1 - x0, 2);
    for (let x = x0; x < x1; x += 4) R(g, '#6e6e72', x, BASE_Y - 52 + (x % 8 ? 0 : 2), 2, 2); // barbed wire
  }
  function rails(g, x0, x1, y) {
    for (let x = x0; x < x1; x += 12) R(g, '#5a4c42', x, y - 2, 8, 10);
    R(g, '#6e6258', x0, y, x1 - x0, 2); R(g, '#8e8278', x0, y, x1 - x0, 1); R(g, '#6e6258', x0, y + 6, x1 - x0, 2);
  }
  function puddle(g, x, y, w) { // rainwater holding the grey sky
    g.fillStyle = '#4e4844'; g.beginPath(); g.ellipse(x, y, w + 2, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#a4a8aa'; g.beginPath(); g.ellipse(x, y, w, 3, 0, 0, 7); g.fill();
    R(g, '#c4c6c4', x - w * 0.5, y - 1, w * 0.6, 1); R(g, 'rgba(80,74,70,0.5)', x - w * 0.2, y + 1, w * 0.4, 1);
  }
  function column(g, x) { // a cast-house I-beam column with knee braces
    R(g, '#4e4440', x, 30, 12, BASE_Y - 30); R(g, '#6e625a', x + 2, 30, 3, BASE_Y - 30); R(g, '#3e3634', x + 9, 30, 3, BASE_Y - 30);
    g.strokeStyle = '#4e4440'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 6, 64); g.lineTo(x - 26, 32); g.moveTo(x + 6, 64); g.lineTo(x + 38, 32); g.stroke();
    for (let y = 40; y < BASE_Y; y += 16) R(g, '#7a6a5e', x + 5, y, 2, 2); // rivets
    R(g, 'rgba(120,70,44,0.4)', x + 4, 70, 1, 60);
  }
  function hearth(g, rnd, x) { // No. 7's hearth: the taphole plugged with clay forty years ago
    R(g, '#5a4c44', x - 70, 40, 140, BASE_Y - 40);
    poly(g, '#6a564a', [x - 70, BASE_Y, x - 80, 90, x - 60, 40, x + 60, 40, x + 80, 90, x + 70, BASE_Y]);
    poly(g, '#7a6252', [x - 66, BASE_Y, x - 74, 90, x - 56, 42, x - 40, 42, x - 50, 90, x - 46, BASE_Y]);
    for (let y = 50; y < BASE_Y; y += 14) R(g, '#4e423c', x - 76, y, 152, 2);
    streaks(g, rnd, x - 70, 44, 140, BASE_Y - 50, 22);
    for (let k = x - 60; k < x + 60; k += 20) { R(g, '#3e3634', k, 84, 6, 16); R(g, '#6e5a4e', k + 1, 96, 4, 3); g.strokeStyle = '#4e4440'; g.lineWidth = 2; g.beginPath(); g.moveTo(k + 3, 84); g.lineTo(k + 3, 66); g.stroke(); } // tuyeres and blowpipes
    poly(g, '#3a3230', [x - 22, BASE_Y, x - 18, BASE_Y - 26, x + 18, BASE_Y - 26, x + 22, BASE_Y]); // the taphole's mouth
    g.fillStyle = '#8a827a'; g.beginPath(); g.ellipse(x, BASE_Y - 12, 12, 9, 0, 0, 7); g.fill(); // the clay plug, cold and grey
    R(g, '#6a625a', x - 6, BASE_Y - 14, 12, 2); R(g, '#a29a90', x - 8, BASE_Y - 18, 6, 2);
    R(g, '#b0aca2', x - 40, 60, 80, 16); Y.signText(g, 'No. 7', x - 40, 60, 80, 16, { face: 'serif', col: '#4a3a32', max: 12 });
    for (let i = 0; i < 5; i++) { const px = x - 60 + rnd() * 110; R(g, '#3e3a38', px, 110 + rnd() * 40, 4 + rnd() * 6, 3 + rnd() * 4); } // spalled brick
  }
  const RUNNER = { y: BASE_Y + 8, x0: Z.cast + 120, x1: Z.hearth - 20 };
  const DRIP = { x: Z.stoves + 700, y0: 42, y1: 212 };
  const SWAY = [];
  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1499);
    // ---- the yard: cinder and gravel, rails, puddles
    const yg = g.createLinearGradient(0, BASE_Y, 0, H); yg.addColorStop(0, '#6a645e'); yg.addColorStop(1, '#5c5652');
    g.fillStyle = yg; g.fillRect(0, BASE_Y, Z.cast, H - BASE_Y);
    for (let i = 0; i < Z.cast * 1.4; i++) R(g, ['#5a5450', '#76706a', '#4e4844', '#7a6656', '#848078'][Math.floor(rnd() * 5)], rnd() * Z.cast, BASE_Y + rnd() * (H - BASE_Y), 1 + rnd() * 2, 1);
    rails(g, 0, Z.cast, BASE_Y + 14); rails(g, 0, Z.cast, 246);
    for (let i = 0; i < 14; i++) puddle(g, rnd() * Z.cast, 204 + rnd() * 30, 12 + rnd() * 18);
    puddle(g, DRIP.x, DRIP.y1, 16);
    fence(g, 0, 1100);
    weeds(g, rnd, 0, Z.cast);
    // the sign goes up after the weeds, so no stalk crosses its lettering
    R(g, '#d2d0c8', 300, BASE_Y - 44, 60, 22); R(g, '#a8a69e', 300, BASE_Y - 44, 60, 1); R(g, 'rgba(120,70,44,0.5)', 304, BASE_Y - 23, 1, 6);
    Y.signText(g, 'NO TRESPASSING', 300, BASE_Y - 44, 60, 22, { face: 'sans', col: '#a03a30', wrap: true });
    for (const sx of [600, 1960, 2900]) sapling(g, rnd, sx, BASE_Y + 2, 40 + rnd() * 16);
    // scrap and I-beams lying about
    for (const sx of [1240, 1900, 2640]) { for (let k = 0; k < 3; k++) { R(g, RUST[k % 4], sx + k * 6, BASE_Y - 8 - k * 6, 90, 6); R(g, RUST[3], sx + k * 6, BASE_Y - 8 - k * 6, 90, 1); } tufts(g, rnd, sx, sx + 100, BASE_Y, 12); }
    // under the stoves: the massive legs come right down beside us
    for (let x = Z.stoves + 80; x < Z.cast - 40; x += 300) { R(g, '#4e4440', x, 0, 22, BASE_Y); R(g, '#6e5e52', x + 3, 0, 5, BASE_Y); R(g, '#4e4440', x - 8, BASE_Y - 8, 38, 8); for (let y = 10; y < BASE_Y; y += 18) R(g, '#7a6a5e', x + 10, y, 2, 2); streaks(g, rnd, x, 20, 22, BASE_Y - 30, 4); }
    R(g, '#4e4440', Z.stoves + 60, 30, Z.cast - Z.stoves - 100, 12); R(g, '#6e5e52', Z.stoves + 60, 30, Z.cast - Z.stoves - 100, 2); // a pipe bridge overhead
    R(g, '#3e3634', DRIP.x - 2, 42, 5, 3); // the leaky flange
    for (let x = Z.stoves + 120; x < Z.cast - 60; x += 240) { R(g, '#4e4440', x, 42, 4, 16); R(g, '#b4a464', x - 12, 58, 28, 10); Y.signText(g, 'DANGER', x - 12, 58, 28, 10, { face: 'small', col: '#3a3632', pad: 2, padY: 0 }); }
    // ---- the cast house floor: steel plate, cinder and sand
    const fg = g.createLinearGradient(0, BASE_Y, 0, H); fg.addColorStop(0, '#66605a'); fg.addColorStop(1, '#5a5450');
    g.fillStyle = fg; g.fillRect(Z.cast, BASE_Y, w - Z.cast, H - BASE_Y);
    for (let x = Z.cast; x < Z.door; x += 48) for (let y = BASE_Y + 20; y < H; y += 24) { R(g, '#4e4844', x, y, 48, 1); R(g, '#4e4844', x, y, 1, 24); R(g, '#7a726a', x + 2, y + 2, 2, 2); }
    for (let i = 0; i < (w - Z.cast) * 1.2; i++) R(g, ['rgba(140,128,112,0.35)', 'rgba(60,54,50,0.35)', 'rgba(130,90,64,0.3)'][Math.floor(rnd() * 3)], Z.cast + rnd() * (w - Z.cast), BASE_Y + rnd() * (H - BASE_Y), 2 + rnd() * 4, 1);
    for (let i = 0; i < 6; i++) puddle(g, Z.cast + 200 + rnd() * (Z.door - Z.cast - 400), 220 + rnd() * 30, 10 + rnd() * 14);
    // the runner: a cold trough along the back of the floor, full of rubble, brick and weeds
    R(g, '#8a8076', RUNNER.x0 - 4, RUNNER.y - 5, RUNNER.x1 - RUNNER.x0 + 8, 10); R(g, '#3e3834', RUNNER.x0, RUNNER.y - 3, RUNNER.x1 - RUNNER.x0, 6);
    for (let x = RUNNER.x0; x < RUNNER.x1; x += 2 + rnd() * 4) R(g, ['#6a625a', '#7a5a48', '#585250', '#8a6a52', '#4a4644'][Math.floor(rnd() * 5)], x, RUNNER.y - 3 + rnd() * 3, 2 + rnd() * 4, 2 + rnd() * 2);
    for (let i = 0; i < 20; i++) { const px = RUNNER.x0 + rnd() * (RUNNER.x1 - RUNNER.x0); R(g, '#9a9e9e', px, RUNNER.y, 6 + rnd() * 8, 1); } // standing water
    tufts(g, rnd, RUNNER.x0, RUNNER.x1, RUNNER.y - 2, 120);
    // columns and the roof trusses over the cast house, roofing gone in places
    R(g, '#4a4240', Z.cast - 30, 0, Z.door - Z.cast + 30, 26);
    for (let x = Z.cast + 60; x < Z.door - 40; x += 90 + rnd() * 120) hole(g, x, 0, 30 + rnd() * 50, 24);
    for (let x = Z.cast - 30; x < Z.door; x += 20) { g.strokeStyle = '#4e4440'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 26); g.lineTo(x + 10, 36); g.lineTo(x + 20, 26); g.stroke(); }
    R(g, '#4e4440', Z.cast - 30, 36, Z.door - Z.cast + 30, 3);
    for (let x = Z.cast; x < Z.hearth - 120; x += 340) column(g, x);
    R(g, '#b0aca2', Z.cast + 130, 60, 110, 12); Y.signText(g, 'CAST HOUSE No. 7', Z.cast + 130, 60, 110, 12, { face: 'tall', col: '#4a3e38', pad: 2, padY: 1 });
    // hanging hoist hooks, racks of old tapping bars, rusted oxygen bottles
    for (const hx of [Z.cast + 560, Z.cast + 1500]) { R(g, '#5a5452', hx, 39, 2, 70); g.strokeStyle = '#5e5650'; g.lineWidth = 3; g.beginPath(); g.arc(hx + 1, 114, 6, 0, Math.PI); g.stroke(); R(g, '#8a7a50', hx - 6, 100, 14, 6); }
    for (const rx of [Z.cast + 900, Z.cast + 1880]) { R(g, '#4e4440', rx, BASE_Y - 50, 60, 4); R(g, '#4e4440', rx + 2, BASE_Y - 50, 3, 50); R(g, '#4e4440', rx + 55, BASE_Y - 50, 3, 50); for (let k = 0; k < 6; k++) { R(g, ['#6a5246', '#7a5a48', '#5e4a40'][k % 3], rx + 4 + k * 9, BASE_Y - 70 + (k % 2) * 4, 2, 70 - (k % 2) * 4); } R(g, '#6a5246', rx - 30, BASE_Y - 2, 70, 2); }
    for (const ox of [Z.cast + 1260, Z.cast + 1600]) {
      for (let k = 0; k < 3; k++) { const bc = ['#5e6a54', '#7a7268', '#5e6a54'][k]; R(g, bc, ox + k * 10, BASE_Y - 40, 8, 40); R(g, '#6e665e', ox + k * 10 + 2, BASE_Y - 44, 4, 4); R(g, 'rgba(130,78,50,0.55)', ox + k * 10, BASE_Y - 30 + k * 6, 8, 8); R(g, 'rgba(130,78,50,0.4)', ox + k * 10 + 3, BASE_Y - 40, 2, 14); }
      R(g, '#5e6a54', ox + 34, BASE_Y - 8, 36, 8); R(g, 'rgba(130,78,50,0.55)', ox + 50, BASE_Y - 8, 14, 8); R(g, '#6e665e', ox + 70, BASE_Y - 6, 4, 4); // one fallen over
    }
    hearth(g, rnd, Z.hearth);
    // the cast house's end door, rolled open onto the cinder road where the limo waits
    R(g, '#4e4440', Z.door - 10, 30, 14, BASE_Y - 30); R(g, '#6e625a', Z.door - 8, 30, 3, BASE_Y - 30);
    R(g, '#5a504a', Z.door - 4, 38, 40, 10); for (let k = 0; k < 40; k += 3) R(g, '#6e645c', Z.door - 4 + k, 39, 1, 8); // the roll-up door, wound up
    R(g, '#7a6e64', Z.door + 4, 48, 26, 5); R(g, '#4a4240', Z.door + 4, 52, 26, 1);
    // ---- outside: the cinder access road, ruts and puddles, weeds, the fence again
    const rg = g.createLinearGradient(0, BASE_Y, 0, H); rg.addColorStop(0, '#6e6862'); rg.addColorStop(1, '#605a56');
    g.fillStyle = rg; g.fillRect(Z.door + 4, BASE_Y, w - Z.door - 4, H - BASE_Y);
    for (let i = 0; i < 1400; i++) R(g, ['#5a5450', '#7e7870', '#4e4844', '#80705e'][Math.floor(rnd() * 4)], Z.door + 4 + rnd() * (w - Z.door), BASE_Y + rnd() * (H - BASE_Y), 1 + rnd() * 2, 1);
    for (const ry of [188, 200, 236, 248]) R(g, 'rgba(60,54,50,0.35)', Z.door + 4, ry, w - Z.door, 3); // tire ruts
    puddle(g, Z.door + 420, 242, 22); puddle(g, Z.door + 150, 230, 12);
    tufts(g, rnd, Z.door + 4, w, BASE_Y + 1, 90);
    fence(g, Z.door + 420, w);
    sapling(g, rnd, Z.door + 330, BASE_Y + 2, 50); sumac(g, rnd, Z.door + 300, BASE_Y + 2);
    baseShadow(g, 0, w, BASE_Y, 0.25);
    // weed clumps that sway live (in anim)
    SWAY.length = 0; for (let x = 140; x < w - 200; x += 260 + Math.floor(rnd() * 140)) if (Math.abs(x - (Z.door + 140)) > 180) SWAY.push(x);
    return c;
  }

  const LIMO_X = Z.door + 35; // the Iron Baron's getaway car: drawn live, so it can drive off
  Y.FURNACE_LIMO = { x: LIMO_X, door: 104 };
  function limo(g, x, doorOpen) { // a long black limousine, engine running
    const y = BASE_Y + 2;
    R(g, '#0e0e12', x, y - 22, 220, 16); R(g, '#1a1a22', x + 20, y - 34, 150, 13);
    poly(g, '#1a1a22', [x + 20, y - 34, x + 8, y - 22, x + 20, y - 22]); poly(g, '#1a1a22', [x + 170, y - 34, x + 190, y - 22, x + 170, y - 22]);
    for (let k = 0; k < 5; k++) R(g, '#2a2a3a', x + 26 + k * 29, y - 31, 24, 8);
    R(g, '#8a9098', x + 26 + 4 * 29, y - 31, 24, 8); R(g, '#a8aeb4', x + 28 + 4 * 29, y - 30, 6, 2); // the driver's window, catching the grey sky
    R(g, '#c8ccd2', x, y - 14, 220, 1); R(g, '#c8ccd2', x + 210, y - 20, 10, 4); R(g, '#e8e8e0', x + 214, y - 19, 6, 2);
    for (const wx of [x + 34, x + 180]) { g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(wx, y - 5, 7, 0, 7); g.fill(); g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(wx, y - 5, 3, 0, 7); g.fill(); }
    R(g, '#d0b060', x + 96, y - 20, 18, 3); // the family crest on the door
    if (doorOpen) { R(g, '#06060a', x + 92, y - 32, 26, 24); R(g, '#1a1a22', x + 118, y - 34, 6, 28); R(g, '#2a2a3a', x + 119, y - 31, 4, 8); R(g, '#5a2a2a', x + 94, y - 22, 22, 8); }
  }
  function anim(g, cx, t, G) {
    // weeds and grass stirring in the breeze
    for (const x of SWAY) {
      const sx = x - cx; if (sx < -20 || sx > W + 20) continue;
      for (let k = 0; k < 6; k++) {
        const s = Math.sin(t * 0.035 + x * 0.1 + k * 0.7) * 2.5, h = 10 + (k * 7) % 12;
        g.strokeStyle = ['#6a7044', '#7e7a52', '#5e6a3e'][k % 3]; g.lineWidth = 1;
        g.beginPath(); g.moveTo(sx + k * 3, BASE_Y + 3); g.quadraticCurveTo(sx + k * 3 + s * 0.4, BASE_Y - h / 2, sx + k * 3 - 3 + (k % 3) * 3 + s, BASE_Y - h); g.stroke();
      }
    }
    // water dripping from the leaky flange on the pipe bridge into its puddle
    const dx = DRIP.x - cx;
    if (dx > -20 && dx < W + 20) {
      const ph = t % 90, fall = DRIP.y1 - DRIP.y0 - 3;
      if (ph < 30) R(g, 'rgba(170,176,180,0.9)', dx, DRIP.y0 + 1, 1, 1 + Math.floor(ph / 15)); // a drop gathering
      else if (ph < 60) { const u = (ph - 30) / 30; R(g, 'rgba(180,186,190,0.85)', dx, Math.round(DRIP.y0 + 3 + fall * u * u), 1, 3); }
      else { const r = (ph - 60) * 0.5; g.strokeStyle = `rgba(210,214,214,${0.6 * (1 - (ph - 60) / 30)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(dx, DRIP.y1, 2 + r, (2 + r) * 0.25, 0, 0, 7); g.stroke(); }
    }
    // the limo: idling by the cast house door, or pulling away with the Iron Baron in it
    const E = G && G.escape, lx = Math.round(LIMO_X + (E ? E.dx : 0) - cx);
    if (lx > -240 && lx < W + 20) {
      limo(g, lx, E && E.door);
      const v = E ? E.v : 0;
      for (let i = 0; i < 4; i++) { // exhaust from the tailpipe at the back (left) end
        const ph = ((t * (1 + v * 0.3) + i * 12) % 48) / 48;
        g.fillStyle = `rgba(200,200,210,${(0.3 + v * 0.05) * (1 - ph)})`;
        g.beginPath(); g.arc(lx - 4 - ph * (10 + v * 14), BASE_Y - 6 - ph * 8, 2 + ph * 5, 0, 7); g.fill();
      }
    }
  }
  function fore(g, cx, t) {
    // dust lifting off the cinders and drifting
    for (let i = 0; i < 10; i++) {
      const ex = ((i * 173 - cx * 1.1 + t * (0.2 + (i % 3) * 0.1)) % (W + 40) + W + 40) % (W + 40) - 20;
      const ey = 150 + ((i * 37 + Math.sin(t * 0.01 + i) * 30) % 100);
      R(g, 'rgba(206,200,188,0.5)', Math.round(ex), Math.round(ey), 1, 1);
    }
    const ph = t % 900; // now and then a low gust of grit along the ground
    if (ph < 240) { const u = ph / 240, sx = -120 + u * (W + 240); g.fillStyle = `rgba(170,162,150,${0.1 * Math.sin(Math.PI * u)})`; g.beginPath(); g.ellipse(sx, 236, 90, 10, 0, 0, 7); g.fill(); }
    // weeds right in front of the camera out in the yard
    for (let x = 80; x < Z.cast; x += 360) {
      const sx = Math.round((x - cx) * 1.25 - 40); if (sx < -60 || sx > W + 20) continue;
      for (let k = 0; k < 9; k++) { const s = Math.sin(t * 0.03 + k) * 1.5; g.strokeStyle = '#3a3c2e'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + k * 5, H); g.quadraticCurveTo(sx + k * 5 + 4, H - 14, sx + k * 5 - 4 + (k % 3) * 6 + s, H - 26 - (k % 4) * 5); g.stroke(); }
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.furnace = () => new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildFar(), par: PAR.far }, { c: buildBack(), par: PAR.back, anim: backAnim }, { c: buildMid(), par: PAR.mid }],
    near: buildNear(),
    pigeons: [{ x: 420, y: 186 }, { x: 434, y: 190 }, { x: 1610, y: 184 }, { x: 2380, y: 188 }, { x: 2392, y: 184 }],
    escapeCar: Y.FURNACE_LIMO,
    anim, fore,
    grade: makeGrade({ top: 'rgba(190,196,204,0.12)', bottom: 'rgba(40,44,50,0.12)', vig: 'rgba(24,26,30,0.3)' }),
  });
  Y.FURNACE_GEO = { LEN, Z };
})(window.Y);
