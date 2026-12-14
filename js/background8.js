'use strict';
// Stage 8 — Sharpsburg, two in the morning. Main Street's diner and dive bar, the
// fire hall, under the Route 28 expressway where the skaters hang out, along the
// river, and into the yard of the old pickle works.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, brickTex, stoneTex, grime, winDetail, poster, graffiti, baseShadow, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { ridge: 0.06, far: 0.2, mid: 0.45 };
  const OVER0 = 1900, OVER1 = 2700, RIVER0 = 2780, RIVER1 = 3800, WORKS_X = 3880;
  const LIT = ['#ffe0a0', '#ffd080', '#fff0c8', '#ffc870'];

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 160);
    gr.addColorStop(0, '#05060e'); gr.addColorStop(0.7, '#12182a'); gr.addColorStop(1, '#3a2a30');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(801);
    for (let i = 0; i < 160; i++) { g.globalAlpha = 0.25 + rnd() * 0.7; R(g, '#ffffff', rnd() * W, rnd() * 100, 1, 1); }
    g.globalAlpha = 1;
    g.fillStyle = '#e8e4d0'; g.beginPath(); g.arc(90, 34, 7, 0, 7); g.fill(); g.fillStyle = '#12182a'; g.beginPath(); g.arc(94, 32, 6, 0, 7); g.fill(); // crescent
    return c;
  }
  function buildRidge() { // the far bank: wooded hills with a scatter of porch lights
    const w = Math.ceil(W + LEN * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(811);
    const hy = (x) => 84 + Math.sin(x * 0.013) * 12 + Math.sin(x * 0.041) * 4;
    g.fillStyle = '#10161e'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 5) g.lineTo(x, hy(x)); g.lineTo(w, 200); g.fill();
    for (let i = 0; i < 90; i++) { const x = rnd() * w; R(g, LIT[Math.floor(rnd() * 4)], x, hy(x) + 6 + rnd() * 30, 1, 1); }
    return c;
  }
  function buildFar() { // the river with the far-shore town and a bridge downstream
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(821);
    R(g, '#141c26', 0, 112, w, 14);
    for (let x = 0; x < w; x += 7 + rnd() * 9) { R(g, '#1e2430', x, 112 - rnd() * 10, 6, 14); if (rnd() < 0.6) R(g, LIT[Math.floor(rnd() * 4)], x + 2, 116 - rnd() * 6, 1, 1); }
    const rv = g.createLinearGradient(0, 124, 0, 170); rv.addColorStop(0, '#1a2436'); rv.addColorStop(1, '#0e1420');
    g.fillStyle = rv; g.fillRect(0, 124, w, 60);
    for (let i = 0; i < 120; i++) R(g, `rgba(255,210,140,${0.15 + rnd() * 0.3})`, rnd() * w, 126 + rnd() * 40, 2 + rnd() * 6, 1);
    // a steel deck-truss bridge crossing the river
    const bx = 700; R(g, '#2a2e3a', bx - 260, 108, 520, 3);
    g.strokeStyle = '#2a2e3a'; g.lineWidth = 1; g.beginPath();
    for (let k = -260; k < 260; k += 12) { g.moveTo(bx + k, 111); g.lineTo(bx + k + 6, 118); g.lineTo(bx + k + 12, 111); }
    g.stroke(); R(g, '#2a2e3a', bx - 260, 118, 520, 1);
    for (const k of [-180, -60, 60, 180]) R(g, '#2a2e3a', bx + k - 2, 118, 4, 30);
    for (let k = -250; k < 260; k += 26) R(g, '#ffe0a0', bx + k, 106, 1, 1);
    return c;
  }
  function buildMid() { // Route 28: the elevated expressway along the river
    const w = Math.ceil(W + LEN * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(831);
    for (let x = 30; x < w; x += 150) { R(g, '#5a5a60', x, 96, 14, 60); R(g, '#6a6a70', x, 96, 3, 60); R(g, '#4a4a50', x - 6, 92, 26, 6); }
    R(g, '#6a6a70', 0, 82, w, 10); R(g, '#7a7a80', 0, 82, w, 2); R(g, '#4a4a50', 0, 92, w, 3);
    R(g, '#8a8a90', 0, 76, w, 6); R(g, '#5a5a60', 0, 81, w, 1); // jersey barrier
    for (let x = 60; x < w; x += 200) { R(g, '#3a3a40', x, 46, 2, 30); R(g, '#3a3a40', x, 46, 12, 2); R(g, '#ffd890', x + 8, 48, 6, 2); glow(g, x + 11, 52, 20, 'rgba(255,200,120,0.3)'); }
    for (let x = 400; x < w; x += 900) { R(g, '#1e6a3a', x, 54, 60, 18); R(g, '#e8f0e8', x + 1, 55, 58, 1); Y.signText(g, '28 NORTH', x, 55, 60, 16, { face: 'sans', col: '#ffffff' }); R(g, '#3a3a40', x + 28, 72, 3, 4); }
    return c;
  }
  function midAnim(g, lx, t) { // headlights and tail lights on the expressway
    for (let k = 0; k < 7; k++) {
      const dir = k % 2 ? 1 : -1, sp = 3 + (k % 3), x = ((k * 173 + t * sp * dir) % 1400 + 1400) % 1400 - 200;
      if (x < -20 || x > W + 20) continue;
      R(g, '#1a1a20', x - 8, 72, 16, 5);
      R(g, dir > 0 ? '#fff6d0' : '#ff3020', x + (dir > 0 ? 7 : -8), 74, 2, 2);
      if (dir > 0) { g.fillStyle = 'rgba(255,240,200,0.18)'; g.beginPath(); g.moveTo(x + 9, 75); g.lineTo(x + 40, 70); g.lineTo(x + 40, 80); g.fill(); }
    }
  }

  // ---------------------------------------------------------------- near
  function fireHall(g, rnd, x) {
    brickTex(g, rnd, x, 34, 220, BASE_Y - 34, '#8a3a2a'); grime(g, x, 34, 220, BASE_Y - 34, 0.25);
    R(g, '#e8e0d0', x - 4, 30, 228, 6); R(g, '#e8e0d0', x + 20, 44, 180, 16);
    Y.signText(g, 'VOLUNTEER FIRE CO. No. 1', x + 20, 44, 180, 16, { face: 'serif', col: '#8a1a1a', lower: true, max: 11 });
    for (let k = 0; k < 2; k++) {
      const dx = x + 20 + k * 100; R(g, '#e8e0d0', dx - 4, 92, 88, 4); R(g, '#3a3a42', dx, 96, 80, BASE_Y - 96);
      for (let yy = 100; yy < BASE_Y; yy += 14) for (let xx = dx + 4; xx < dx + 76; xx += 18) R(g, '#ffe0a0', xx, yy, 14, 9);
      if (k === 0) { R(g, '#c01818', dx + 6, 126, 68, 34); R(g, '#e8e0d0', dx + 6, 138, 68, 2); R(g, '#1a1a1a', dx + 12, 156, 12, 6); R(g, '#1a1a1a', dx + 54, 156, 12, 6); R(g, '#88aacc', dx + 50, 128, 20, 10); }
    }
    for (let k = 0; k < 4; k++) R(g, '#1e2234', x + 20 + k * 48, 66, 18, 20);
    R(g, '#ff2020', x + 104, 64, 12, 6); glow(g, x + 110, 67, 16, 'rgba(255,40,40,0.5)');
  }
  function diner(g, rnd, x, neon) { // chrome-and-glass 24-hour diner
    R(g, '#b8bcc4', x, 92, 200, BASE_Y - 92); for (let yy = 96; yy < BASE_Y; yy += 4) R(g, '#a8acb4', x, yy, 200, 1);
    R(g, '#c02a3a', x, 120, 200, 6); R(g, '#e8e8f0', x, 126, 200, 1);
    const gl = g.createLinearGradient(0, 100, 0, 120); gl.addColorStop(0, '#ffe8b0'); gl.addColorStop(1, '#ffd080');
    g.fillStyle = gl; g.fillRect(x + 8, 98, 184, 20); for (let k = 0; k < 8; k++) R(g, '#8a8e96', x + 8 + k * 23, 98, 2, 20);
    for (let k = 0; k < 5; k++) { R(g, '#2a2a34', x + 20 + k * 36, 106, 6, 12); R(g, '#e8c8a8', x + 21 + k * 36, 103, 4, 4); } // late-night regulars
    R(g, '#ffd080', x + 8, 130, 40, BASE_Y - 136); R(g, '#3a3a40', x + 27, 130, 2, BASE_Y - 136);
    R(g, '#141418', x + 30, 56, 140, 30); R(g, '#c8ccd2', x + 30, 56, 140, 2);
    Y.signText(g, 'SHARPSBURG', x + 30, 57, 140, 11, { face: 'small', col: '#ff4070', pad: 4 }); Y.signText(g, 'Diner', x + 30, 67, 140, 18, { face: 'italic', lower: true, col: '#40e0ff', max: 15 });
    glow(g, x + 100, 70, 80, 'rgba(255,80,140,0.22)');
    R(g, '#ff4070', x + 150, 132, 40, 10); Y.text(g, 'OPEN 24', x + 170, 134, '#ffffff', 1, 'center', null);
    neon.push({ x: x + 30, y: 56, w: 140, h: 30 });
  }
  function diveBar(g, rnd, x, neon) {
    brickTex(g, rnd, x, 50, 170, BASE_Y - 50, '#3a2a2a'); grime(g, x, 50, 170, BASE_Y - 50, 0.4);
    R(g, '#141418', x + 10, 90, 150, 18); Y.signText(g, 'The Rusty Anchor', x + 10, 90, 150, 18, { face: 'serif', lower: true, col: '#ffb040', max: 12 });
    for (const [dx, col, t] of [[14, '#ff3030', 'BEER'], [66, '#40c0ff', 'POOL'], [118, '#40ff80', 'OPEN']]) {
      R(g, '#0e0c10', x + dx, 118, 40, 30); Y.text(g, t, x + dx + 20, 128, col, 1, 'center', null); glow(g, x + dx + 20, 131, 24, col === '#ff3030' ? 'rgba(255,60,60,0.4)' : col === '#40c0ff' ? 'rgba(60,180,255,0.4)' : 'rgba(60,255,120,0.4)');
    }
    R(g, '#2a1a10', x + 66, 150, 40, BASE_Y - 150);
    for (let k = 0; k < 3; k++) { R(g, '#1e2234', x + 16 + k * 52, 60, 30, 20); R(g, '#3a2a2a', x + 30 + k * 52, 60, 2, 20); }
    poly(g, '#3a3a40', [x + 150, 40, x + 172, 40, x + 166, 54, x + 156, 54]); // anchor-shaped sign? a plain blade
    neon.push({ x: x + 10, y: 90, w: 150, h: 18 });
  }
  function overpass(g, rnd, x0, x1) { // the expressway crossing overhead, piers and all
    const deck = g.createLinearGradient(0, 0, 0, 46); deck.addColorStop(0, '#4a4a50'); deck.addColorStop(1, '#2a2a30');
    g.fillStyle = deck; g.fillRect(x0 - 40, 0, x1 - x0 + 80, 46);
    R(g, '#1e1e24', x0 - 40, 46, x1 - x0 + 80, 6);
    for (let x = x0 - 40; x < x1 + 40; x += 30) R(g, '#3a3a40', x, 0, 2, 46);
    // gloom under the deck
    const sh = g.createLinearGradient(0, 52, 0, BASE_Y); sh.addColorStop(0, 'rgba(10,10,16,0.92)'); sh.addColorStop(1, 'rgba(20,20,28,0.6)');
    g.fillStyle = sh; g.fillRect(x0 - 40, 52, x1 - x0 + 80, BASE_Y - 52);
    for (let x = x0; x < x1; x += 200) {
      stoneTex(g, rnd, x, 52, 34, BASE_Y - 52, '#6a6a70'); R(g, '#7a7a80', x - 6, 52, 46, 8);
      graffiti(g, rnd, x - 2, 120, 38);
    }
    // the skate spot: a DIY quarter pipe and a rail
    const sx = x0 + 300;
    poly(g, '#5a5a62', [sx, BASE_Y, sx + 50, BASE_Y, sx + 50, BASE_Y - 24]); R(g, '#8a8a92', sx + 48, BASE_Y - 26, 4, 26);
    R(g, '#c8ccd2', sx + 80, BASE_Y - 12, 50, 2); R(g, '#8a8e96', sx + 84, BASE_Y - 10, 2, 10); R(g, '#8a8e96', sx + 124, BASE_Y - 10, 2, 10);
    // Terry's tow truck parked in the shade
    const tx = x0 + 520;
    R(g, '#d0a020', tx, 118, 60, 36); R(g, '#a88010', tx, 146, 60, 4); R(g, '#88aacc', tx + 38, 122, 18, 12);
    R(g, '#d0a020', tx - 70, 130, 72, 22); R(g, '#3a3a40', tx - 60, 104, 6, 28);
    g.strokeStyle = '#3a3a40'; g.lineWidth = 3; g.beginPath(); g.moveTo(tx - 57, 106); g.lineTo(tx - 92, 96); g.stroke();
    g.strokeStyle = '#8a8e96'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx - 92, 96); g.lineTo(tx - 92, 140); g.stroke();
    R(g, '#1a1a1a', tx - 54, 148, 16, 16); R(g, '#1a1a1a', tx + 30, 148, 16, 16); R(g, '#ff8a20', tx + 20, 114, 8, 4);
    R(g, '#f4e8c0', tx - 66, 132, 64, 10); Y.signText(g, "TERRY'S TOWING", tx - 66, 132, 64, 10, { face: 'bold', col: '#1a1a1a' });
    // sodium lamps bolted under the deck, orange pools below them
    for (let x = x0 + 100; x < x1; x += 200) { R(g, '#2a2a30', x, 52, 14, 4); R(g, '#ffb050', x + 2, 56, 10, 2); g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, 56, 0, BASE_Y); lg.addColorStop(0, 'rgba(255,150,60,0.22)'); lg.addColorStop(1, 'rgba(255,150,60,0.04)'); g.fillStyle = lg; g.beginPath(); g.moveTo(x + 2, 58); g.lineTo(x + 12, 58); g.lineTo(x + 50, BASE_Y); g.lineTo(x - 36, BASE_Y); g.fill(); g.restore(); }
    // chain-link fence along the back with the river glinting through, rust streaks down the piers, pigeons on the bent
    for (let x = x0 - 40; x < x1 + 40; x += 2) { if ((x >> 1) % 3 === 0) R(g, 'rgba(255,200,120,0.12)', x, 140 + ((x * 7) % 8), 2, 1); }
    for (let x = x0 - 40; x < x1 + 40; x += 4) { R(g, 'rgba(140,140,150,0.35)', x, 124, 1, BASE_Y - 124); }
    for (let y = 124; y < BASE_Y; y += 4) R(g, 'rgba(140,140,150,0.2)', x0 - 40, y, x1 - x0 + 80, 1);
    R(g, '#5a5a62', x0 - 40, 122, x1 - x0 + 80, 2);
    for (let x = x0; x < x1; x += 200) { for (let k = 0; k < 4; k++) R(g, 'rgba(120,60,30,0.35)', x + 4 + k * 8, 60, 2, 30 + k * 10); for (let k = 0; k < 3; k++) { R(g, '#5a5a66', x + 6 + k * 10, 48, 5, 3); R(g, '#8a8a96', x + 9 + k * 10, 47, 2, 2); } }
    // a mural on one pier: the river and a sternwheeler
    { const mx = x0 + 400; R(g, '#2a4a7a', mx + 2, 70, 30, 40); R(g, '#3a6aa0', mx + 2, 96, 30, 14); R(g, '#e8e0d0', mx + 8, 88, 16, 8); R(g, '#c02020', mx + 10, 84, 3, 5); R(g, '#c02020', mx + 18, 84, 3, 5); R(g, '#e8c040', mx + 2, 72, 6, 6); }
    // a shopping cart and stacked jersey barriers
    { const cx = x0 + 180; g.strokeStyle = '#8a8e96'; g.lineWidth = 1; g.strokeRect(cx + 0.5, BASE_Y - 22.5, 22, 12); for (let k = 3; k < 22; k += 3) R(g, '#6a6e76', cx + k, BASE_Y - 22, 1, 12); R(g, '#8a8e96', cx - 4, BASE_Y - 26, 6, 2); R(g, '#1a1a1a', cx + 2, BASE_Y - 4, 4, 4); R(g, '#1a1a1a', cx + 17, BASE_Y - 4, 4, 4); }
    for (let k = 0; k < 3; k++) { const jx = x0 + 640 + k * 34; poly(g, '#9a9aa0', [jx, BASE_Y, jx + 32, BASE_Y, jx + 26, BASE_Y - 18, jx + 6, BASE_Y - 18]); R(g, '#b8b8c0', jx + 6, BASE_Y - 18, 20, 2); R(g, 'rgba(0,0,0,0.25)', jx + 2, BASE_Y - 6, 28, 1); }
  }
  function riverfront(g, rnd, x0, x1) { // the river park: a stone river wall, sycamores, the boat launch, a bait shack
    // grass bank sloping down to the stone river wall behind the railing
    R(g, '#22321f', x0, 128, x1 - x0, BASE_Y - 128);
    for (let i = 0; i < (x1 - x0) * 1.4; i++) R(g, rnd() < 0.5 ? '#1c2a1a' : '#34503a', x0 + rnd() * (x1 - x0), 128 + rnd() * (BASE_Y - 128), 1, 2);
    stoneTex(g, rnd, x0, 126, x1 - x0, 10, '#5a5a5e'); R(g, '#7a7a80', x0, 125, x1 - x0, 2);
    // sycamores, pale bark catching the lamplight
    for (const tx of [x0 + 60, x0 + 300, x0 + 640, x0 + 930]) {
      R(g, '#9a9688', tx, 50, 10, BASE_Y - 50); R(g, '#c8c4b4', tx + 6, 50, 3, BASE_Y - 50); for (let k = 0; k < 8; k++) R(g, rnd() < 0.5 ? '#d8d4c8' : '#6a6658', tx + rnd() * 6, 60 + rnd() * 90, 4, 4);
      g.strokeStyle = '#9a9688'; g.lineWidth = 3; g.beginPath(); g.moveTo(tx + 5, 80); g.quadraticCurveTo(tx + 25, 60, tx + 40, 40); g.moveTo(tx + 5, 70); g.quadraticCurveTo(tx - 15, 50, tx - 30, 36); g.stroke();
      for (let k = 0; k < 7; k++) Y.BGU.foliage(g, rnd, tx + 5 + (rnd() - 0.5) * 90, 26 + rnd() * 34, 12 + rnd() * 8, ['#0e1a14', '#16261c', '#223a28', '#4a5a3a']);
    }
    // the boat launch: a concrete ramp down to the water, a pickup with an empty trailer, a dock with a johnboat
    const lx = x0 + 360;
    poly(g, '#6a6a70', [lx, 128, lx + 120, 128, lx + 160, 146, lx + 40, 146]); for (let k = 0; k < 120; k += 6) R(g, '#5a5a60', lx + 4 + k + 20, 130 + (k % 12) / 2, 4, 1);
    R(g, '#4a3a2a', lx + 170, 132, 120, 4); for (let k = 0; k < 120; k += 30) R(g, '#3a2a1a', lx + 172 + k, 136, 3, 10); // the dock
    poly(g, '#7a8a6a', [lx + 190, 126, lx + 260, 126, lx + 252, 132, lx + 196, 132]); R(g, '#5a6a4a', lx + 196, 130, 56, 2); R(g, '#2a2a2a', lx + 250, 120, 4, 6);
    R(g, '#2a3a5a', lx - 90, 140, 56, 16); R(g, '#2a3a5a', lx - 76, 130, 30, 12); R(g, '#88aacc', lx - 72, 132, 12, 8); R(g, '#ffe0a0', lx - 36, 144, 3, 3); R(g, '#1a1a1a', lx - 84, 152, 10, 10); R(g, '#1a1a1a', lx - 50, 152, 10, 10); // pickup
    R(g, '#6a6a70', lx - 34, 148, 40, 2); R(g, '#1a1a1a', lx - 14, 148, 8, 8); // trailer
    // the bait shack
    const bx = x0 + 700; R(g, '#5a4a3a', bx, 104, 110, BASE_Y - 104); for (let y = 106; y < BASE_Y; y += 4) R(g, '#4a3a2a', bx, y, 110, 1);
    poly(g, '#3a3a40', [bx - 8, 106, bx + 118, 106, bx + 108, 92, bx + 2, 92]); R(g, '#ffd080', bx + 12, 120, 30, 20); R(g, '#3a2a1a', bx + 26, 120, 2, 20); R(g, '#2a1a10', bx + 66, 124, 22, BASE_Y - 124);
    R(g, '#e8e0c8', bx + 20, 96, 70, 12); Y.signText(g, 'BAIT & ICE', bx + 20, 96, 70, 12, { face: 'black', col: '#1e4a7a' });
    R(g, '#e8e8f0', bx + 48, 150, 16, 18); Y.signText(g, 'ICE', bx + 48, 152, 16, 7, { face: 'small', col: '#2a6ac0' }); glow(g, bx + 27, 130, 30, 'rgba(255,210,130,0.3)');
    R(g, '#ff4040', bx + 92, 130, 14, 6); glow(g, bx + 99, 133, 12, 'rgba(255,60,60,0.5)'); Y.signText(g, 'OPEN', bx + 92, 130, 14, 6, { face: 'small', col: '#ffffff', pad: 0, padY: 0 });
    // the railing along the river walk, a life ring on a post
    R(g, '#2a2a30', x0, 140, x1 - x0, 2); R(g, '#2a2a30', x0, 150, x1 - x0, 1);
    for (let x = x0; x < x1; x += 30) R(g, '#2a2a30', x, 140, 2, BASE_Y - 140);
    R(g, '#3a3a40', x0 + 560, 120, 3, BASE_Y - 120); g.strokeStyle = '#e86010'; g.lineWidth = 3; g.beginPath(); g.arc(x0 + 561, 130, 6, 0, 7); g.stroke(); for (let a = 0; a < 4; a++) { g.strokeStyle = '#f4f4f0'; g.beginPath(); g.arc(x0 + 561, 130, 6, a * 1.57, a * 1.57 + 0.4); g.stroke(); }
    for (const bx2 of [x0 + 160, x0 + 880]) { R(g, '#6a4a2a', bx2, BASE_Y - 12, 40, 3); R(g, '#6a4a2a', bx2, BASE_Y - 20, 40, 3); R(g, '#2a2a2a', bx2 + 4, BASE_Y - 10, 2, 10); R(g, '#2a2a2a', bx2 + 34, BASE_Y - 10, 2, 10); }
    R(g, '#3a3a40', x0 + 400, 110, 2, BASE_Y - 110); R(g, '#1e4a7a', x0 + 370, 96, 62, 16); Y.signText(g, 'BOAT LAUNCH', x0 + 370, 96, 62, 16, { face: 'tall', col: '#ffffff' });
    R(g, '#3a3a40', x0 + 1000, 112, 2, BASE_Y - 112); R(g, '#e8e0c8', x0 + 960, 98, 82, 16); Y.signText(g, 'ALLEGHENY RIVER', x0 + 960, 98, 82, 16, { face: 'serif', col: '#2a2a2a' });
  }
  function pickleWorks(g, rnd, x0, x1, neon) {
    brickTex(g, rnd, x0, 34, x1 - x0, BASE_Y - 34, '#7a4030'); grime(g, x0, 34, x1 - x0, BASE_Y - 34, 0.35);
    R(g, '#5a2a1a', x0 - 4, 30, x1 - x0 + 8, 6);
    brickTex(g, rnd, x0 + 790, 18, x1 - x0 - 790, BASE_Y - 18, '#5e3226'); grime(g, x0 + 790, 18, x1 - x0 - 790, BASE_Y - 18, 0.3); R(g, '#3a1a12', x0 + 786, 14, x1 - x0 - 782, 5); for (let x = x0 + 790; x < x1; x += 8) R(g, '#4a2418', x, 19, 4, 3); // the taller brine house, its own brick and cornice
    // ghost sign painted on the brick
    R(g, 'rgba(232,224,190,0.45)', x0 + 40, 42, 420, 30);
    Y.signText(g, 'SHARPSBURG PICKLE & RELISH WORKS', x0 + 40, 42, 420, 16, { face: 'black', col: '#2a4a1a', max: 13 });
    Y.signText(g, 'Pure Food Since 1869', x0 + 40, 57, 420, 14, { face: 'italic', lower: true, col: '#7a2a1a', max: 11 });
    for (let x = x0 + 40; x < x1 - 40; x += 60) for (const y of [84]) { const lit = rnd() < 0.4; R(g, '#3a1e14', x - 2, y - 2, 34, 28); R(g, lit ? '#c8e890' : '#1a1e1a', x, y, 30, 24); for (let k = 0; k < 3; k++) R(g, '#3a1e14', x + k * 10, y, 1, 24); R(g, '#3a1e14', x, y + 12, 30, 1); }
    // the tall stack and the big neon pickle on the roof
    stoneTex(g, rnd, x0 + 600, -40, 26, 74, '#6a3424'); R(g, '#4a2014', x0 + 596, -40, 34, 6);
    const px = x0 + 300, py = 10;
    R(g, '#3a3a40', px - 2, py + 12, 2, 20); R(g, '#3a3a40', px + 80, py + 12, 2, 20);
    g.fillStyle = '#40c040'; g.beginPath(); g.ellipse(px + 40, py + 6, 44, 10, -0.05, 0, 7); g.fill();
    g.fillStyle = '#2a8a2a'; for (let k = -30; k <= 30; k += 10) { g.beginPath(); g.arc(px + 40 + k, py + 3 + (k % 20 ? 2 : 0), 2, 0, 7); g.fill(); }
    glow(g, px + 40, py + 6, 70, 'rgba(80,255,80,0.25)');
    neon.push({ x: px - 4, y: py - 4, w: 88, h: 20 });
    // the yard end, where Pickle Pete holds court: a second painted sign and the giant pickle
    R(g, 'rgba(232,224,190,0.45)', x0 + 790, 42, 400, 30);
    Y.signText(g, 'DILLS  -  SWEETS  -  RELISH', x0 + 790, 42, 400, 16, { face: 'serif', col: '#2a4a1a', max: 12 });
    Y.signText(g, 'KRAUT BY THE BARREL', x0 + 790, 57, 400, 14, { face: 'tall', col: '#7a2a1a' });
    stoneTex(g, rnd, x0 + 1240, -40, 26, 74, '#6a3424'); R(g, '#4a2014', x0 + 1236, -40, 34, 6);
    { const qx = x0 + 1040, qy = 96;
      R(g, '#3a3a40', qx - 30, qy + 10, 3, 24); R(g, '#3a3a40', qx + 28, qy + 10, 3, 24);
      g.fillStyle = '#3aa83a'; g.beginPath(); g.ellipse(qx, qy, 40, 13, -0.08, 0, 7); g.fill();
      g.fillStyle = '#2a7a2a'; for (let k = -30; k <= 30; k += 8) { g.beginPath(); g.arc(qx + k, qy - 3 + (k % 16 ? 3 : 0), 2, 0, 7); g.fill(); }
      g.fillStyle = '#8ae08a'; g.beginPath(); g.ellipse(qx - 8, qy - 6, 16, 2.5, -0.08, 0, 7); g.fill();
      R(g, '#141418', qx - 40, qy + 18, 80, 12); Y.signText(g, 'PICKLE PETE', qx - 40, qy + 18, 80, 12, { face: 'mono', col: '#60ff60' });
      glow(g, qx, qy, 70, 'rgba(80,255,80,0.22)'); neon.push({ x: qx - 40, y: qy + 18, w: 80, h: 12 }); }
    // a water tank on the roof, fire escapes zig-zagging down, pipes along the wall
    { const wx = x0 + 470; R(g, '#3a3a40', wx + 4, 6, 3, 28); R(g, '#3a3a40', wx + 36, 6, 3, 28); g.strokeStyle = '#3a3a40'; g.lineWidth = 1; g.beginPath(); g.moveTo(wx + 5, 8); g.lineTo(wx + 37, 30); g.moveTo(wx + 37, 8); g.lineTo(wx + 5, 30); g.stroke(); R(g, '#6a4a30', wx, -18, 44, 26); for (let k = 0; k < 44; k += 5) R(g, '#5a3a22', wx + k, -18, 1, 26); R(g, '#3a3a40', wx, -12, 44, 2); R(g, '#3a3a40', wx, 2, 44, 2); }
    for (const fx of [x0 + 110, x0 + 1300]) { for (let k = 0; k < 3; k++) { const fy = 80 + k * 24; R(g, '#1e1e24', fx, fy, 50, 2); for (let j = 0; j < 50; j += 4) R(g, '#1e1e24', fx + j, fy - 8, 1, 8); R(g, '#1e1e24', fx, fy - 8, 50, 1); g.strokeStyle = '#1e1e24'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx + (k % 2 ? 4 : 46), fy); g.lineTo(fx + (k % 2 ? 46 : 4), fy + 24); g.stroke(); } }
    R(g, '#5a5a62', x0, 112, x1 - x0, 3); R(g, '#7a7a82', x0, 112, x1 - x0, 1); for (let x = x0 + 20; x < x1; x += 120) R(g, '#4a4a52', x, 112, 4, 6);
    // the alley between the two buildings: a chain-link gate and the night sky
    { const ax = x0 + 740; R(g, '#0e1220', ax, -10, 50, BASE_Y + 10); for (let i = 0; i < 12; i++) R(g, '#ffffff', ax + rnd() * 50, rnd() * 60, 1, 1); brickTex(g, rnd, ax + 4, 120, 42, BASE_Y - 120, '#4a2a20');
      for (let x = ax; x < ax + 50; x += 3) R(g, 'rgba(160,160,170,0.5)', x, 96, 1, BASE_Y - 96); for (let y = 96; y < BASE_Y; y += 3) R(g, 'rgba(160,160,170,0.35)', ax, y, 50, 1); R(g, '#6a6a72', ax, 94, 50, 2);
      g.strokeStyle = '#8a8a92'; g.lineWidth = 1; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(ax + 3 + k * 5, 90, 2, 0, 7); g.stroke(); } // razor wire
      R(g, '#2a2a2a', ax + 10, BASE_Y - 26, 18, 24); R(g, '#3a5a3a', ax + 11, BASE_Y - 25, 16, 6); // dumpster
    }
    // loading docks + barrels
    for (let k = 0; k < 3; k++) { const dx = x0 + 160 + k * 230; R(g, '#5a5a62', dx, 120, 90, BASE_Y - 120); for (let y = 122; y < BASE_Y; y += 5) R(g, '#4a4a52', dx, y, 90, 1); R(g, '#3a3a40', dx - 6, 114, 102, 6); R(g, '#ffd890', dx + 40, 108, 10, 4); glow(g, dx + 45, 112, 30, 'rgba(255,220,150,0.4)'); }
    for (let k = 0; k < 12; k++) { const bx = x0 + 40 + (k % 6) * 22 + Math.floor(k / 6) * 520, by = BASE_Y - 18; g.fillStyle = '#7a4a22'; g.fillRect(bx, by, 18, 18); R(g, '#9a6230', bx + 3, by, 4, 18); R(g, '#3a3e44', bx, by + 4, 18, 2); R(g, '#3a3e44', bx, by + 12, 18, 2); }
    // a box truck backed up to the first dock
    { const tx = x0 + 160; R(g, '#e8e4dc', tx + 4, 112, 82, 48); R(g, '#c8c4bc', tx + 4, 152, 82, 8); R(g, '#3aa83a', tx + 10, 124, 70, 14); Y.signText(g, 'FRESH DILLS', tx + 10, 124, 70, 14, { face: 'italic', col: '#ffffff', lower: true }); R(g, '#1a1a1a', tx + 12, 156, 12, 10); R(g, '#1a1a1a', tx + 62, 156, 12, 10); R(g, '#c02020', tx + 6, 150, 4, 4); R(g, '#c02020', tx + 80, 150, 4, 4); }
  }

  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(899);
    const SF = Y.BGU.storefront;
    let x = 0;
    SF(g, rnd, x, 140, { color: '#6a3a2a', sign: 'MAIN ST. BARBER', signBg: '#1e3a6a', signFg: '#ffffff', awning: ['#c02020', '#f4f4f4', '#1e3a6a'] }); x += 146;
    diner(g, rnd, x, neon); x += 206;
    SF(g, rnd, x, 140, { color: '#5a3a30', sign: 'RIVER PIZZA', signBg: '#8a1e1e', signFg: '#ffe0a0', awning: ['#8a1e1e', '#f4e8c0'] }); x += 146;
    diveBar(g, rnd, x, neon); x += 176;
    fireHall(g, rnd, x); x += 226;
    SF(g, rnd, x, 140, { color: '#6a4a3a', sign: 'SHARPS PHARMACY', signBg: '#2a6a5a', signFg: '#ffffff', awning: ['#2a6a5a', '#e8e0d0'] }); x += 146;
    for (let k = 0; x < OVER0 - 60; k++) { Y.BGU.rowhouse(g, rnd, x, 84, ['#5a3a30', '#6a4a3a', '#4a3a3a'][k % 3]); x += 90; }
    overpass(g, rnd, OVER0, OVER1);
    riverfront(g, rnd, RIVER0, RIVER1);
    pickleWorks(g, rnd, WORKS_X, w, neon);
    for (const lx of [400, 1000, 1600, RIVER0 + 60, RIVER0 + 700, WORKS_X + 520, WORKS_X + 1190]) lamp(g, lx);
    // ---- ground
    R(g, '#4e4c54', 0, BASE_Y, w, CURB_Y - BASE_Y);
    for (let xx = 0; xx < w; xx += 28) R(g, '#42404a', xx, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(g, rnd, 0, w);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#1c1c24'); st.addColorStop(1, '#2a2a32');
    g.fillStyle = st; g.fillRect(0, CURB_Y, w, H - CURB_Y);
    R(g, '#8a8a94', 0, CURB_Y, w, 2);
    Y.BGU.streetDetail(g, rnd, 0, w);
    for (let xx = 0; xx < w; xx += 44) R(g, '#c8a020', xx, 230, 22, 2);
    // overpass shadow on the road
    g.fillStyle = 'rgba(0,0,8,0.45)'; g.fillRect(OVER0 - 40, BASE_Y, OVER1 - OVER0 + 80, H - BASE_Y);
    // factory yard: concrete pad with drain and rail spur
    R(g, '#3a3a40', WORKS_X, CURB_Y + 2, w - WORKS_X, H - CURB_Y - 2);
    for (let xx = WORKS_X; xx < w; xx += 60) R(g, '#2e2e34', xx, CURB_Y + 2, 1, H - CURB_Y);
    for (const y of [244, 252]) R(g, '#6a6a70', WORKS_X + 60, y, w - WORKS_X - 60, 2);
    for (let xx = WORKS_X + 60; xx < w; xx += 10) R(g, '#3a2a20', xx, 242, 5, 14);
    baseShadow(g, 0, w, BASE_Y, 0.4);
    return c;
  }
  function lamp(g, x) {
    R(g, '#2a2e34', x - 1, 70, 3, BASE_Y + 10 - 70); R(g, '#2a2e34', x - 3, BASE_Y + 6, 7, 5);
    g.strokeStyle = '#2a2e34'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 72); g.quadraticCurveTo(x, 60, x + 16, 62); g.stroke();
    R(g, '#3a3e44', x + 12, 60, 12, 4); R(g, '#ffb860', x + 14, 64, 8, 2); glow(g, x + 18, 70, 46, 'rgba(255,180,100,0.35)');
  }

  function anim(g, cx, t) { // traffic overhead on the near overpass
    const sx0 = OVER0 - 40 - cx, sx1 = OVER1 + 40 - cx;
    if (sx1 < 0 || sx0 > W) return;
    for (let k = 0; k < 3; k++) {
      const x = sx0 + ((t * (4 + k) + k * 300) % (sx1 - sx0 + 60)) - 30;
      if (x < sx0 || x > sx1) continue;
      g.fillStyle = 'rgba(255,240,200,0.5)'; g.fillRect(Math.round(x), 30 + k * 4, 30, 2);
    }
    if ((t >> 5) % 4 === 0) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(Math.max(0, sx0), 52, Math.min(W, sx1) - Math.max(0, sx0), BASE_Y - 52); }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.sharpsburg = () => {
    const neon = [];
    const near = buildNear(neon);
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid, anim: midAnim }],
      near, neon: neon.map((n, i) => Object.assign(n, { seed: i * 37 })),
      steam: [WORKS_X + 300, WORKS_X + 760],
      anim,
      grade: makeGrade({ top: 'rgba(30,20,80,0.2)', bottom: 'rgba(255,120,60,0.06)', vig: 'rgba(0,0,20,0.42)' }),
    });
  };
})(window.Y);
