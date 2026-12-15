'use strict';
// Stage 13 — the Carrie Blast Furnaces, Rankin. (Being redrawn: cold, overcast, no festival look.)
// tonight one of them is lit again. In past the fence and the ore yard (graffiti on the
// bin walls, the great ore bridge overhead, a deer's head built out of scrap on the
// slag hill), under the hot-blast stoves and downcomers, and into the cast house, where
// iron runs in the sand troughs and the Old Man waits at the taphole.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5600;
  const { R, poly, glow, grime, makeGrade, BASE_Y } = Y.BGU;
  const PAR = { far: 0.25, back: 0.55, mid: 0.82 };
  const Z = { yard: 0, stoves: 1500, cast: 3100, hearth: 5250 };
  const RUST = ['#4a2a1e', '#5e3424', '#7a4430', '#8a5236'], HOT = '#ff8a2a';

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const sg = g.createLinearGradient(0, 0, 0, BASE_Y); sg.addColorStop(0, '#0a0a1e'); sg.addColorStop(0.6, '#2a1a34'); sg.addColorStop(1, '#7a3a2a');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(1401);
    for (let i = 0; i < 90; i++) R(g, `rgba(255,255,240,${0.3 + rnd() * 0.6})`, rnd() * W, rnd() * 90, 1, 1);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(160,80,60,0.25)'; g.beginPath(); g.ellipse(rnd() * W, 60 + rnd() * 50, 60, 8, 0, 0, 7); g.fill(); }
    return c;
  }
  // ---------------------------------------------------------------- far: the Mon valley
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1402);
    poly(g, '#1a1426', [0, 140, 0, 96, 200, 80, 420, 92, 700, 74, 1000, 90, 1300, 70, 1600, 86, w, 78, w, 140]);
    for (let i = 0; i < 160; i++) R(g, rnd() < 0.7 ? '#ffd080' : '#c8e0ff', rnd() * w, 96 + rnd() * 40, 1, 1); // Homestead's lights up the hill
    R(g, '#141020', 0, 138, w, 34); // the river
    for (let i = 0; i < 120; i++) R(g, 'rgba(255,200,120,0.35)', rnd() * w, 140 + rnd() * 30, 4 + rnd() * 8, 1);
    // a long truss bridge across the river, its lights reflected
    const bx = 220, bw = 900;
    for (let k = 0; k < 6; k++) { R(g, '#2a2232', bx + k * bw / 5, 112, 6, 30); }
    R(g, '#2a2232', bx, 108, bw, 5);
    for (let k = 0; k < bw; k += 10) { g.strokeStyle = '#2a2232'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx + k, 108); g.lineTo(bx + k + 5, 98); g.lineTo(bx + k + 10, 108); g.stroke(); }
    R(g, '#2a2232', bx, 97, bw, 2);
    for (let k = 4; k < bw; k += 24) { R(g, '#ffe0a0', bx + k, 106, 1, 1); R(g, 'rgba(255,224,160,0.4)', bx + k, 144 + (k % 3), 1, 6); }
    return c;
  }
  // ---------------------------------------------------------------- back: the furnaces, stoves, ore bridge
  function lattice(g, x0, y0, x1, y1, col, n) { // a truss between two points
    g.strokeStyle = col; g.lineWidth = 1;
    for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n; g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); g.lineTo(x0 + (x1 - x0) * b + 2, y0 + (y1 - y0) * b - 8); g.stroke(); g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a - 8); g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); g.stroke(); }
    g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.moveTo(x0, y0 - 8); g.lineTo(x1, y1 - 8); g.stroke();
  }
  function stove(g, x, w, top, lit) { // hot-blast stove: a tall riveted cylinder with a dome
    R(g, '#3a2622', x, top, w, BASE_Y - top); R(g, '#5a3a2e', x + 2, top, w - 6, BASE_Y - top);
    g.fillStyle = '#3a2622'; g.beginPath(); g.ellipse(x + w / 2, top, w / 2, 10, 0, Math.PI, 0); g.fill();
    for (let y = top + 8; y < BASE_Y; y += 12) R(g, '#2e1e1a', x, y, w, 1);
    R(g, lit ? '#c06a3a' : '#6a4a3a', x + w - 4, top, 2, BASE_Y - top); // rim light off the furnace
    if (lit) { const lg = g.createLinearGradient(0, BASE_Y, 0, top); lg.addColorStop(0, 'rgba(255,120,40,0.45)'); lg.addColorStop(1, 'rgba(255,120,40,0.05)'); g.fillStyle = lg; g.fillRect(x, top, w, BASE_Y - top); }
  }
  function furnace(g, x, lit) { // furnace shell, bustle pipe, downcomers, skip incline
    const fx = x, top = 22;
    if (lit) for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(200,90,50,${0.22 - k * 0.025})`; g.beginPath(); g.ellipse(fx + k * 14, top - 10 - k * 12, 26 + k * 10, 10 + k * 2, 0, 0, 7); g.fill(); } // a lit plume over the top
    poly(g, '#3e2a22', [fx - 26, BASE_Y, fx - 34, 90, fx - 22, 50, fx + 22, 50, fx + 34, 90, fx + 26, BASE_Y]);
    poly(g, '#5e3a2c', [fx - 20, BASE_Y, fx - 28, 90, fx - 18, 52, fx + 4, 52, fx + 4, BASE_Y]);
    R(g, '#2e1e18', fx - 40, 104, 80, 8); // bustle pipe
    R(g, '#3e2a22', fx - 10, top, 20, 30); R(g, '#3e2a22', fx - 14, top - 6, 28, 8); // top and bleeders
    for (const d of [-1, 1]) { g.strokeStyle = '#3e2a22'; g.lineWidth = 6; g.beginPath(); g.moveTo(fx + d * 8, top); g.quadraticCurveTo(fx + d * 40, top - 20, fx + d * 70, 40); g.lineTo(fx + d * 74, 100); g.stroke(); }
    R(g, '#3e2a22', fx + 62, 96, 26, 40); g.fillStyle = '#3e2a22'; g.beginPath(); g.ellipse(fx + 75, 96, 13, 8, 0, Math.PI, 0); g.fill(); // dust catcher
    lattice(g, fx - 200, BASE_Y - 6, fx - 16, top + 18, '#3e2a22', 12); // the skip incline
    for (let k = 0; k < 4; k++) R(g, '#3e2a22', fx - 190 + k * 50, BASE_Y - 6 - k * 34, 3, 6 + k * 34);
    g.strokeStyle = lit ? '#d0743a' : '#7a5040'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx + 26, BASE_Y); g.lineTo(fx + 34, 90); g.lineTo(fx + 22, 50); g.stroke(); // rim
    for (let y = 60; y < BASE_Y; y += 10) R(g, 'rgba(20,10,8,0.35)', fx - 30, y, 60, 1); // shell courses
    if (lit) { const lg = g.createLinearGradient(0, BASE_Y, 0, 40); lg.addColorStop(0, 'rgba(255,110,30,0.45)'); lg.addColorStop(1, 'rgba(255,110,30,0)'); g.fillStyle = lg; g.fillRect(fx - 36, 40, 72, BASE_Y - 40); }
  }
  const FLAMES = []; // furnace-top bleeder flames, in back-layer coordinates
  function buildBack() {
    const w = Math.ceil(W + LEN * PAR.back) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1403);
    FLAMES.length = 0;
    // the ore bridge: a huge truss on two legs, rail spans and a trolley
    const ob = 80;
    for (const lx of [ob + 40, ob + 560]) { poly(g, '#24161a', [lx - 30, BASE_Y, lx - 4, 50, lx + 4, 50, lx + 30, BASE_Y]); poly(g, '#1a1014', [lx - 20, BASE_Y, lx - 2, 58, lx + 2, 58, lx + 6, BASE_Y]); }
    R(g, '#24161a', ob - 60, 40, 760, 12); R(g, '#24161a', ob - 60, 62, 760, 4);
    for (let k = ob - 60; k < ob + 700; k += 12) { g.strokeStyle = '#24161a'; g.lineWidth = 1; g.beginPath(); g.moveTo(k, 52); g.lineTo(k + 6, 62); g.lineTo(k + 12, 52); g.stroke(); }
    R(g, '#24161a', ob + 250, 30, 40, 40); R(g, '#1a1014', ob + 268, 70, 2, 40); R(g, '#24161a', ob + 260, 108, 22, 10); // trolley and grab bucket
    // the furnaces and their stoves
    for (const [fx, lit] of [[1050, false], [1780, true]]) {
      for (let k = 0; k < 4; k++) stove(g, fx + 90 + k * 44, 38, 44 + (k % 2) * 6, lit);
      furnace(g, fx, lit);
      FLAMES.push({ x: fx, y: 16, lit });
    }
    // more of the old works off to the east: sheds, a tall stack, a water tower
    for (let x = 2300; x < w; x += 160 + Math.floor(rnd() * 80)) { const h = 40 + rnd() * 50; R(g, '#20161c', x, BASE_Y - h, 120, h); poly(g, '#20161c', [x - 4, BASE_Y - h, x + 60, BASE_Y - h - 20, x + 124, BASE_Y - h]); }
    R(g, '#20161c', 2500, 20, 14, BASE_Y - 20); R(g, '#20161c', 2900, 40, 12, BASE_Y - 40);
    R(g, '#20161c', 2700, 70, 40, 24); poly(g, '#20161c', [2696, 70, 2720, 58, 2744, 70]); for (const lx of [2704, 2734]) R(g, '#20161c', lx, 94, 2, 60);
    // the lit furnace's glow on everything near it
    glow(g, 1780, 120, 260, 'rgba(255,110,40,0.25)');
    return c;
  }
  function backAnim(g, lx, t) {
    for (const f of FLAMES) {
      if (!f.lit) continue;
      const x = lx + f.x; if (x < -60 || x > W + 60) continue;
      for (const d of [-12, 12]) {
        const h = 10 + Math.sin(t * 0.3 + d) * 3 + Math.sin(t * 0.71 + d * 2) * 2;
        poly(g, 'rgba(255,140,40,0.85)', [x + d - 3, f.y, x + d, f.y - h, x + d + 3, f.y]);
        poly(g, 'rgba(255,230,140,0.9)', [x + d - 1.5, f.y, x + d, f.y - h * 0.55, x + d + 1.5, f.y]);
        glow(g, x + d, f.y - 4, 18, 'rgba(255,140,40,0.35)');
      }
    }
  }

  // ---------------------------------------------------------------- mid: bin walls & graffiti, the deer, hopper cars, the cast house wall
  function graffitiWall(g, rnd, x, w) {
    R(g, '#4a4440', x, 84, w, BASE_Y - 84); R(g, '#5a544e', x, 84, w, 3);
    for (let k = x; k < x + w; k += 60) R(g, '#3a3430', k, 87, 1, BASE_Y - 87);
    grime(g, x, 84, w, BASE_Y - 84, 0.2);
    const COLS = ['#ff40a0', '#40e0ff', '#ffe040', '#60ff80', '#ff7a20', '#a060ff', '#f4f4f0'];
    for (let k = x + 10; k < x + w - 70; k += 90 + Math.floor(rnd() * 40)) {
      const a = COLS[Math.floor(rnd() * COLS.length)], b = COLS[Math.floor(rnd() * COLS.length)];
      const kind = Math.floor(rnd() * 4);
      if (kind === 0) { g.fillStyle = a; g.beginPath(); g.ellipse(k + 35, 128, 34, 20, 0, 0, 7); g.fill(); Y.signText(g, ['YINZ', 'MON', 'IRON', 'STEEL', 'RUST'][Math.floor(rnd() * 5)], k + 6, 116, 58, 24, { face: 'black', col: b, outline: '#141418', pad: 0 }); }
      else if (kind === 1) { for (let j = 0; j < 5; j++) { g.fillStyle = j % 2 ? a : b; g.beginPath(); g.arc(k + 10 + j * 12, 120 + Math.sin(j) * 8, 9, 0, 7); g.fill(); } } // bubbles
      else if (kind === 2) { poly(g, a, [k, 160, k + 30, 100, k + 60, 160]); poly(g, b, [k + 14, 160, k + 30, 126, k + 46, 160]); } // a mountain/mill shape
      else { g.fillStyle = a; g.beginPath(); g.arc(k + 30, 124, 22, 0, 7); g.fill(); R(g, '#141418', k + 20, 118, 5, 5); R(g, '#141418', k + 36, 118, 5, 5); R(g, '#141418', k + 22, 132, 18, 3); } // a face
    }
  }
  function deer(g, x, y) { // a deer's head and antlers welded up out of scrap, on the slag hill
    poly(g, '#3a3030', [x - 90, BASE_Y, x - 40, y + 40, x + 50, y + 34, x + 100, BASE_Y]); // the hill
    const C = '#7a5a44', D = '#4a3428';
    poly(g, D, [x - 12, y + 40, x - 16, y + 4, x - 8, y - 10, x + 8, y - 10, x + 16, y + 4, x + 12, y + 40]); // neck
    poly(g, C, [x - 14, y - 4, x - 18, y - 24, x - 6, y - 32, x + 10, y - 32, x + 22, y - 18, x + 36, y - 8, x + 34, y + 2, x + 14, y + 2]); // head, muzzle forward
    R(g, '#141010', x + 2, y - 24, 4, 3); poly(g, C, [x - 10, y - 30, x - 22, y - 42, x - 6, y - 34]); // eye, ear
    g.strokeStyle = C; g.lineWidth = 3; g.lineCap = 'round';
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 2, y - 32); g.lineTo(x + d * 16, y - 60); g.lineTo(x + d * 30, y - 82); g.moveTo(x + d * 12, y - 52); g.lineTo(x + d * 26, y - 56); g.moveTo(x + d * 22, y - 70); g.lineTo(x + d * 12, y - 86); g.moveTo(x + d * 26, y - 76); g.lineTo(x + d * 40, y - 78); g.stroke(); }
    g.strokeStyle = D; g.lineWidth = 1; for (let k = -10; k < 20; k += 5) { g.beginPath(); g.moveTo(x + k, y - 30); g.lineTo(x + k + 6, y); g.stroke(); } // welded seams
    glow(g, x + 10, y - 10, 50, 'rgba(255,120,50,0.18)');
  }
  function hopper(g, x) { // a rusty ore hopper car on the siding
    poly(g, RUST[1], [x, 116, x + 110, 116, x + 100, 150, x + 10, 150]); R(g, RUST[2], x, 116, 110, 3);
    for (let k = x + 12; k < x + 100; k += 14) R(g, RUST[0], k, 119, 2, 30);
    R(g, '#1a1414', x + 6, 150, 98, 6); for (const wx of [x + 18, x + 34, x + 76, x + 92]) { g.fillStyle = '#141010'; g.beginPath(); g.arc(wx, 160, 6, 0, 7); g.fill(); }
    R(g, '#2a2020', x - 20, 166, 150, 2);
  }
  function engineHouse(g, rnd, x, w) { // the brick blowing-engine house with tall arched windows
    Y.BGU.brickTex(g, rnd, x, 70, w, BASE_Y - 70, '#5a3022');
    poly(g, '#3a2018', [x - 6, 70, x + w / 2, 44, x + w + 6, 70]);
    for (let k = x + 20; k < x + w - 30; k += 46) { R(g, '#2a140e', k - 2, 86, 28, 64); g.fillStyle = '#2a140e'; g.beginPath(); g.arc(k + 12, 86, 14, Math.PI, 0); g.fill();
      R(g, '#3a2a30', k, 88, 24, 60); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (rnd() < 0.7) R(g, rnd() < 0.2 ? 'rgba(255,140,60,0.5)' : '#4a3a44', k + 1 + i * 8, 90 + j * 14, 6, 12); }
  }
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1404);
    // ore yard: bin walls with murals, the deer on its hill, hopper cars on the siding
    graffitiWall(g, rnd, 0, 520);
    deer(g, 700, 90);
    graffitiWall(g, rnd, 860, 320);
    hopper(g, 1200); hopper(g, 1330);
    engineHouse(g, rnd, 1480, 280);
    // low pipe runs and a valve stand under the stoves (kept low so the furnaces show)
    R(g, '#2a1a14', 1900, 132, 640, 8); R(g, '#5a3424', 1900, 132, 640, 1);
    for (let k = 1920; k < 2540; k += 90) { R(g, '#2a1a14', k, 140, 4, 30); }
    for (const vx of [2100, 2380]) { R(g, '#3a2218', vx, 112, 14, 20); g.fillStyle = '#8a2a1a'; g.beginPath(); g.arc(vx + 7, 110, 8, 0, 7); g.fill(); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(vx + 7, 110, 3, 0, 7); g.fill(); }
    // the cast house: corrugated back wall with big openings onto the glow
    const cx0 = Math.round(Z.cast * PAR.mid) - 60;
    R(g, '#3a2018', cx0, 56, w - cx0, BASE_Y - 56);
    for (let x = cx0; x < w; x += 4) R(g, '#4a2a1e', x, 56, 2, BASE_Y - 56);
    for (let x = cx0 + 60; x < w - 100; x += 260) {
      R(g, '#1a0c08', x, 80, 120, 70);
      const og = g.createLinearGradient(0, 80, 0, 150); og.addColorStop(0, '#4a1a10'); og.addColorStop(1, '#e05a1a');
      g.fillStyle = og; g.fillRect(x + 4, 84, 112, 66);
      for (let k = x + 10; k < x + 110; k += 24) R(g, '#2a140c', k, 96, 8, 54); // structure beyond, against the glow
      R(g, '#2a1a14', x, 80, 120, 4);
    }
    grime(g, cx0, 56, w - cx0, BASE_Y - 56, 0.2);
    R(g, '#2a1610', cx0, 54, w - cx0, 4);
    return c;
  }

  // ---------------------------------------------------------------- near
  function weeds(g, rnd, x0, x1) {
    for (let x = x0; x < x1; x += 4 + Math.floor(rnd() * 8)) {
      const h = 6 + rnd() * 20, col = ['#2a3a22', '#3a4a26', '#4a4a2a', '#5a4a2e'][Math.floor(rnd() * 4)];
      g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x, BASE_Y + 2); g.quadraticCurveTo(x + 2, BASE_Y - h / 2, x + (rnd() - 0.5) * 8, BASE_Y - h); g.stroke();
      if (rnd() < 0.08) { g.fillStyle = '#5a2a20'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 3 - 4, BASE_Y - h - k * 3, 4, 2, 0.5, 0, 7); g.fill(); } } // sumac
    }
  }
  function fence(g, x0, x1) { // chain-link at the back of the yard
    for (let x = x0; x < x1; x += 50) R(g, '#5a5a5e', x, BASE_Y - 46, 2, 46);
    g.strokeStyle = 'rgba(120,120,128,0.5)'; g.lineWidth = 1;
    for (let x = x0 - 40; x < x1; x += 5) { g.beginPath(); g.moveTo(x, BASE_Y - 44); g.lineTo(x + 40, BASE_Y); g.stroke(); g.beginPath(); g.moveTo(x + 40, BASE_Y - 44); g.lineTo(x, BASE_Y); g.stroke(); }
    R(g, '#6a6a70', x0, BASE_Y - 46, x1 - x0, 2);
    for (let x = x0; x < x1; x += 4) R(g, '#7a7a80', x, BASE_Y - 52 + (x % 8 ? 0 : 2), 2, 2); // barbed wire
  }
  function rails(g, x0, x1, y) {
    for (let x = x0; x < x1; x += 12) R(g, '#3a2a20', x, y - 2, 8, 10);
    R(g, '#6a5a50', x0, y, x1 - x0, 2); R(g, '#9a8a80', x0, y, x1 - x0, 1); R(g, '#6a5a50', x0, y + 6, x1 - x0, 2);
  }
  function column(g, x) { // a cast-house I-beam column with knee braces
    R(g, '#2a1a14', x, 30, 12, BASE_Y - 30); R(g, '#4a2a1e', x + 2, 30, 3, BASE_Y - 30); R(g, '#1a100c', x + 9, 30, 3, BASE_Y - 30);
    g.strokeStyle = '#2a1a14'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 6, 64); g.lineTo(x - 26, 32); g.moveTo(x + 6, 64); g.lineTo(x + 38, 32); g.stroke();
    for (let y = 40; y < BASE_Y; y += 16) R(g, '#5a3a2a', x + 5, y, 2, 2); // rivets
  }
  function hearth(g, x) { // the furnace hearth, the taphole and the iron trough
    R(g, '#2a1812', x - 70, 40, 140, BASE_Y - 40);
    poly(g, '#3a2218', [x - 70, BASE_Y, x - 80, 90, x - 60, 40, x + 60, 40, x + 80, 90, x + 70, BASE_Y]);
    for (let y = 50; y < BASE_Y; y += 14) R(g, '#2a1812', x - 76, y, 152, 2);
    for (let k = x - 60; k < x + 60; k += 20) { R(g, '#1a0e0a', k, 84, 6, 16); R(g, '#5a2a1a', k + 1, 96, 4, 3); } // tuyeres
    poly(g, '#1a0c08', [x - 22, BASE_Y, x - 18, BASE_Y - 26, x + 18, BASE_Y - 26, x + 22, BASE_Y]); // the taphole's clay-lined mouth
    const tg = g.createRadialGradient(x, BASE_Y - 12, 2, x, BASE_Y - 12, 16); tg.addColorStop(0, '#fff4c0'); tg.addColorStop(0.5, '#ffa040'); tg.addColorStop(1, '#c03a10');
    g.fillStyle = tg; g.beginPath(); g.ellipse(x, BASE_Y - 12, 12, 9, 0, 0, 7); g.fill();
    // iron spilling out of the hole, down over the lip and into the trough
    poly(g, '#ff8a20', [x - 8, BASE_Y - 8, x + 8, BASE_Y - 8, x + 4, BASE_Y + 10, x - 30, BASE_Y + 10, x - 26, BASE_Y + 5]);
    poly(g, '#fff0a0', [x - 4, BASE_Y - 7, x + 4, BASE_Y - 7, x, BASE_Y + 8, x - 22, BASE_Y + 8]);
    glow(g, x, BASE_Y - 8, 90, 'rgba(255,130,40,0.45)');
    R(g, '#c8c0b0', x - 40, 60, 80, 16); Y.signText(g, 'No. 7', x - 40, 60, 80, 16, { face: 'serif', col: '#2a1812' });
  }
  function ladle(g, x) { // a torpedo car on the rails, waiting for iron
    R(g, '#1a1210', x, BASE_Y - 12, 200, 6);
    for (const wx of [x + 16, x + 40, x + 160, x + 184]) { g.fillStyle = '#141010'; g.beginPath(); g.arc(wx, BASE_Y - 4, 6, 0, 7); g.fill(); }
    g.fillStyle = RUST[1]; g.beginPath(); g.ellipse(x + 100, BASE_Y - 34, 96, 22, 0, 0, 7); g.fill();
    g.fillStyle = RUST[2]; g.beginPath(); g.ellipse(x + 100, BASE_Y - 40, 92, 12, 0, Math.PI, 0); g.fill();
    R(g, '#2a1a14', x + 86, BASE_Y - 62, 28, 8); R(g, '#ff8a2a', x + 90, BASE_Y - 62, 20, 2); glow(g, x + 100, BASE_Y - 62, 30, 'rgba(255,140,40,0.4)');
    for (let k = x + 20; k < x + 180; k += 18) R(g, RUST[0], k, BASE_Y - 50, 1, 30);
  }
  const RUNNER = { y: BASE_Y + 8, x0: Z.cast + 120, x1: Z.hearth };
  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1499);
    // ---- the yard: ballast and cinders, rails, puddles holding the glow
    const yg = g.createLinearGradient(0, BASE_Y, 0, H); yg.addColorStop(0, '#2e2622'); yg.addColorStop(1, '#221c1a');
    g.fillStyle = yg; g.fillRect(0, BASE_Y, Z.cast, H - BASE_Y);
    for (let i = 0; i < Z.cast * 1.2; i++) R(g, ['#3a322c', '#1a1614', '#4a3a30', '#5a3a2a'][Math.floor(rnd() * 4)], rnd() * Z.cast, BASE_Y + rnd() * (H - BASE_Y), 1 + rnd() * 2, 1);
    rails(g, 0, Z.cast, BASE_Y + 14); rails(g, 0, Z.cast, 246);
    for (let i = 0; i < 14; i++) { const px = rnd() * Z.cast, py = 200 + rnd() * 30; g.fillStyle = 'rgba(255,120,50,0.18)'; g.beginPath(); g.ellipse(px, py, 18 + rnd() * 20, 3 + rnd() * 2, 0, 0, 7); g.fill(); R(g, 'rgba(255,200,140,0.35)', px - 6, py, 8, 1); }
    fence(g, 0, 1100);
    R(g, '#e8e4d8', 300, BASE_Y - 40, 60, 22); Y.signText(g, 'NO TRESPASSING', 300, BASE_Y - 40, 60, 22, { face: 'sans', col: '#c02020', wrap: true });
    weeds(g, rnd, 0, Z.cast);
    // scrap and I-beams lying about
    for (const sx of [1240, 1900, 2640]) { for (let k = 0; k < 3; k++) { R(g, RUST[k % 4], sx + k * 6, BASE_Y - 8 - k * 6, 90, 6); R(g, RUST[3], sx + k * 6, BASE_Y - 8 - k * 6, 90, 1); } }
    // under the stoves: the massive legs come right down beside us
    for (let x = Z.stoves + 80; x < Z.cast - 40; x += 300) { R(g, '#1e1410', x, 0, 22, BASE_Y); R(g, '#3a2418', x + 3, 0, 5, BASE_Y); R(g, '#1e1410', x - 8, BASE_Y - 8, 38, 8); for (let y = 10; y < BASE_Y; y += 18) R(g, '#4a2e20', x + 10, y, 2, 2); }
    R(g, '#1e1410', Z.stoves + 60, 30, Z.cast - Z.stoves - 100, 12); R(g, '#3a2418', Z.stoves + 60, 30, Z.cast - Z.stoves - 100, 2); // a pipe bridge overhead
    for (let x = Z.stoves + 120; x < Z.cast - 60; x += 120) { R(g, '#2a1a14', x, 42, 4, 16); R(g, '#e8c040', x - 10, 58, 24, 10); Y.signText(g, 'DANGER', x - 10, 58, 24, 10, { face: 'small', col: '#141418', pad: 1, padY: 0 }); }
    // ---- the cast house floor: steel plate and sand, the iron runner
    const fg = g.createLinearGradient(0, BASE_Y, 0, H); fg.addColorStop(0, '#3a2e26'); fg.addColorStop(1, '#2a221c');
    g.fillStyle = fg; g.fillRect(Z.cast, BASE_Y, w - Z.cast, H - BASE_Y);
    for (let x = Z.cast; x < w; x += 48) for (let y = BASE_Y + 20; y < H; y += 24) { R(g, '#2a221c', x, y, 48, 1); R(g, '#2a221c', x, y, 1, 24); R(g, '#4a3a30', x + 2, y + 2, 2, 2); }
    for (let i = 0; i < (w - Z.cast); i++) R(g, rnd() < 0.5 ? 'rgba(140,110,80,0.2)' : 'rgba(20,14,10,0.3)', Z.cast + rnd() * (w - Z.cast), BASE_Y + rnd() * (H - BASE_Y), 2 + rnd() * 4, 1);
    // the runner: a sand trough along the back of the floor, iron glowing in it
    R(g, '#5a4a3a', RUNNER.x0 - 4, RUNNER.y - 5, RUNNER.x1 - RUNNER.x0 + 8, 10); R(g, '#2a1a12', RUNNER.x0, RUNNER.y - 3, RUNNER.x1 - RUNNER.x0, 6);
    const ig = g.createLinearGradient(RUNNER.x0, 0, RUNNER.x1, 0); ig.addColorStop(0, '#6a2a10'); ig.addColorStop(0.6, '#e05a10'); ig.addColorStop(1, '#ffb040');
    g.fillStyle = ig; g.fillRect(RUNNER.x0, RUNNER.y - 2, RUNNER.x1 - RUNNER.x0, 4);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let x = RUNNER.x0 + 400; x < RUNNER.x1 + 200; x += 60) { const pg = g.createRadialGradient(x, RUNNER.y + 20, 2, x, RUNNER.y + 20, 70); pg.addColorStop(0, `rgba(255,110,30,${0.06 + 0.14 * (x - RUNNER.x0) / (RUNNER.x1 - RUNNER.x0)})`); pg.addColorStop(1, 'rgba(255,110,30,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(x, RUNNER.y + 20, 70, 24, 0, 0, 7); g.fill(); }
    g.restore();
    // columns and the roof trusses over the cast house
    R(g, '#1a100c', Z.cast - 30, 0, w - Z.cast + 30, 26);
    for (let x = Z.cast - 30; x < w; x += 20) { g.strokeStyle = '#2a1a14'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 26); g.lineTo(x + 10, 36); g.lineTo(x + 20, 26); g.stroke(); }
    R(g, '#2a1a14', Z.cast - 30, 36, w - Z.cast + 30, 3);
    for (let x = Z.cast; x < w - 100; x += 340) column(g, x);
    // a hanging hoist hook, a tool rack of tapping bars, oxygen bottles
    for (const hx of [Z.cast + 560, Z.cast + 1500]) { R(g, '#3a3a3e', hx, 39, 2, 70); g.strokeStyle = '#3a3a3e'; g.lineWidth = 3; g.beginPath(); g.arc(hx + 1, 114, 6, 0, Math.PI); g.stroke(); R(g, '#e8c040', hx - 6, 100, 14, 6); }
    for (const rx of [Z.cast + 900, Z.cast + 1880]) { R(g, '#2a1a14', rx, BASE_Y - 50, 60, 4); for (let k = 0; k < 6; k++) R(g, '#4a4a4e', rx + 4 + k * 9, BASE_Y - 70, 2, 70); }
    for (const ox of [Z.cast + 1260, Z.cast + 1600]) for (let k = 0; k < 3; k++) { R(g, ['#2a6a3a', '#c8ccd2', '#2a6a3a'][k], ox + k * 10, BASE_Y - 40, 8, 40); R(g, '#9aa0a8', ox + k * 10 + 2, BASE_Y - 44, 4, 4); }
    R(g, '#e8c040', Z.cast + 130, 60, 110, 26); Y.signText(g, 'HOT METAL', Z.cast + 132, 61, 106, 12, { face: 'black', col: '#141418' }); Y.signText(g, 'KEEP CLEAR', Z.cast + 132, 73, 106, 12, { face: 'sans', col: '#141418' });
    // the hearth of No. 7, lit, and a ladle car on the rails
    hearth(g, Z.hearth);
    ladle(g, Z.hearth + 110);
    Y.BGU.baseShadow(g, 0, w, BASE_Y, 0.35);
    return c;
  }
  function anim(g, cx, t) {
    // iron creeping down the runner: bright blobs moving left from the taphole
    const x0 = RUNNER.x0 - cx, x1 = RUNNER.x1 - cx;
    if (x1 > -20 && x0 < W + 20) {
      for (let k = 0; k < 16; k++) {
        const px = x1 - ((t * 0.8 + k * 70) % (RUNNER.x1 - RUNNER.x0));
        if (px < -10 || px > W + 10) continue;
        R(g, '#fff0a0', Math.round(px), RUNNER.y - 1, 6, 2);
      }
    }
    // the taphole spits sparks
    const hx = Z.hearth - cx;
    if (hx > -80 && hx < W + 80) for (let k = 0; k < 10; k++) {
      const ph = ((t * 1.3 + k * 13) % 40) / 40, a = k * 0.9;
      R(g, ph < 0.5 ? '#fff4b0' : '#ff9a30', Math.round(hx + Math.cos(a) * ph * 50), Math.round(BASE_Y - 12 - Math.sin(a * 0.7 + 0.6) * ph * 40 + ph * ph * 30), 1, 1);
    }
  }
  function fore(g, cx, t) {
    // embers riding the heat up through the whole night
    for (let i = 0; i < 26; i++) {
      const ex = ((i * 211 - cx * 1.1 + Math.sin(t * 0.02 + i) * 20) % (W + 40) + W + 40) % (W + 40) - 20;
      const ey = H - ((t * (0.4 + (i % 5) * 0.12) + i * 47) % (H + 20));
      R(g, i % 3 ? 'rgba(255,150,60,0.8)' : 'rgba(255,230,150,0.9)', Math.round(ex), Math.round(ey), 1, 1);
    }
    // steam and smoke drifting across low
    for (let i = 0; i < 4; i++) {
      const sx = ((i * 330 - cx * 1.2 + t * 0.25) % (W + 300) + W + 300) % (W + 300) - 150;
      g.fillStyle = 'rgba(80,60,60,0.12)'; g.beginPath(); g.ellipse(sx, 60 + i * 30, 120, 14, 0, 0, 7); g.fill();
    }
    // weeds right in front of the camera out in the yard
    for (let x = 80; x < Z.cast; x += 360) {
      const sx = Math.round((x - cx) * 1.25 - 40); if (sx < -60 || sx > W + 20) continue;
      for (let k = 0; k < 9; k++) { g.strokeStyle = '#141210'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + k * 5, H); g.quadraticCurveTo(sx + k * 5 + 4, H - 14, sx + k * 5 - 4 + (k % 3) * 6, H - 26 - (k % 4) * 5); g.stroke(); }
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.furnace = () => new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildFar(), par: PAR.far }, { c: buildBack(), par: PAR.back, anim: backAnim }, { c: buildMid(), par: PAR.mid }],
    near: buildNear(),
    anim, fore,
    grade: makeGrade({ top: 'rgba(20,10,40,0.25)', bottom: 'rgba(255,90,20,0.12)', vig: 'rgba(10,0,0,0.5)' }),
  });
  Y.FURNACE_GEO = { LEN, Z };
})(window.Y);
