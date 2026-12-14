'use strict';
// Stage 11 — inside Jerry's Records after hours. A long, crowded room of wooden bins
// under a pressed-tin ceiling and slow fans: rock, jazz & soul (and the listening
// station), the polka & Pittsburgh section and the dollar bins, classical and
// soundtracks with the rolling ladder, the back hall of unpriced crates, and the
// vault, where Vinyl Vic keeps his speaker stack.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5000;
  const { R, poly, glow, grime, makeGrade, BASE_Y } = Y.BGU;
  const PAR_BACK = 0.86;
  const S = { rock: 420, jazz: 1420, polka: 2220, classical: 2940, hall: 3640, vault: 4300 };
  const SPINES = ['#141418', '#2a2a30', '#c03020', '#2a5aa0', '#e8c040', '#3a8a3a', '#e8e0d0', '#8a3aa0', '#e06020', '#40a0c0', '#5a3a2a'];

  function cover(g, rnd, x, y, s) { // an original little album cover
    const bg = ['#c03020', '#2a5aa0', '#e8c040', '#141418', '#e8e0d0', '#3a8a3a', '#8a3aa0', '#e06020', '#40a0c0', '#f0a0c0'][Math.floor(rnd() * 10)];
    const fg = ['#f4f0e0', '#141418', '#ffd040', '#e04020', '#40c0e0'][Math.floor(rnd() * 5)];
    R(g, '#0c0c0c', x - 1, y - 1, s + 2, s + 2); R(g, bg, x, y, s, s);
    switch (Math.floor(rnd() * 6)) {
      case 0: g.fillStyle = fg; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.32, 0, 7); g.fill(); break;
      case 1: for (let k = 0; k < 4; k++) R(g, k % 2 ? fg : Y.shade(bg, 0.7), x, y + k * s / 4, s, s / 8); break;
      case 2: poly(g, fg, [x + 2, y + s - 2, x + s - 2, y + s - 2, x + s / 2, y + 3]); break;
      case 3: R(g, fg, x + 2, y + 2, s - 4, 3); R(g, fg, x + 2, y + 7, s * 0.5, 2); break; // big type
      case 4: g.fillStyle = '#e8c8a8'; g.beginPath(); g.arc(x + s / 2, y + s * 0.45, s * 0.22, 0, 7); g.fill(); R(g, '#2a1a10', x + s * 0.3, y + s * 0.2, s * 0.4, s * 0.12); R(g, fg, x + s * 0.25, y + s * 0.7, s * 0.5, s * 0.3); break; // a portrait
      default: for (let k = 0; k < 3; k++) { g.strokeStyle = fg; g.lineWidth = 1; g.beginPath(); g.arc(x + s / 2, y + s / 2, 2 + k * 3, 0, 7); g.stroke(); }
    }
    R(g, 'rgba(255,255,255,0.12)', x, y, s, 1);
  }

  function buildSky() { const c = Y.mkCanvas(W, H), g = c.getContext('2d'); R(g, '#1a1214', 0, 0, W, H); return c; }
  // back wall, zone by zone: framed covers, new arrivals, the stereo-gear wall, CDs, shirts, tapes
  function wallCovers(g, rnd, x, w) {
    R(g, '#6a4a2a', x, 44, w, 2); // picture rail
    for (let r = 0; r < 3; r++) for (let k = x + 6 + (r % 2) * 9; k < x + w - 20; k += 22 + Math.floor(rnd() * 6)) { if (rnd() < 0.12) continue; const y = 50 + r * 21 + Math.floor(rnd() * 3); R(g, '#2a1a10', k - 2, y - 2, 20, 20); cover(g, rnd, k, y, 16); }
    for (let k = x + 30; k < x + w - 20; k += 90) { R(g, '#c8a040', k, 46, 10, 3); R(g, '#8a6a20', k + 4, 44, 2, 2); }
  }
  function wallNew(g, rnd, x, w) {
    R(g, '#3a2414', x - 2, 46, w + 4, 64); R(g, '#b8885a', x, 48, w, 60); for (let i = 0; i < w; i++) R(g, rnd() < 0.5 ? '#a87848' : '#c89868', x + rnd() * w, 48 + rnd() * 60, 1, 1);
    R(g, '#141418', x + w / 2 - 50, 50, 100, 14); Y.signText(g, 'NEW ARRIVALS', x + w / 2 - 50, 50, 100, 14, { face: 'black', col: '#e8c040' });
    for (let r = 0; r < 2; r++) { const y = 70 + r * 19; g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 4, y); g.quadraticCurveTo(x + w / 2, y + 4, x + w - 4, y); g.stroke(); for (let k = x + 8; k < x + w - 18; k += 20) { const yy = y + 1 + Math.sin((k - x) / w * Math.PI) * 3; cover(g, rnd, k, yy, 15); R(g, '#d8c8a0', k + 6, yy - 2, 3, 4); } }
  }
  function wallStereo(g, rnd, x, w) {
    R(g, '#2a1a12', x, 44, w, 116);
    for (const y of [74, 104, 134]) { R(g, '#5a3a22', x, y, w, 3); R(g, '#7a5232', x, y, w, 1); }
    for (let k = x + 4; k < x + w - 40; k += 44 + Math.floor(rnd() * 10)) { // receivers and tape decks, silver faces and lit dials
      for (const y of [56, 86]) { const h = 14 + Math.floor(rnd() * 4), kind = rnd(); R(g, '#0c0c0c', k - 1, y + 18 - h - 1, 40, h + 2); R(g, kind < 0.6 ? '#b8bcc4' : '#2a2a2e', k, y + 18 - h, 38, h);
        if (kind < 0.6) { R(g, '#f0c060', k + 3, y + 20 - h, 18, 4); R(g, '#3a3a3a', k + 26, y + 21 - h, 4, 4); R(g, '#3a3a3a', k + 32, y + 21 - h, 4, 4); for (let j = 0; j < 6; j++) R(g, '#6a6e76', k + 3 + j * 3, y + 14 - 2, 2, 2); }
        else { R(g, '#4a4a50', k + 4, y + 21 - h, 12, 7); R(g, '#4a4a50', k + 20, y + 21 - h, 12, 7); R(g, '#e04040', k + 34, y + 21 - h, 2, 2); } }
    }
    { const rx = x + w - 40; R(g, '#2a2a2e', rx, 106, 36, 28); for (const dx of [10, 26]) { g.fillStyle = '#5a5e66'; g.beginPath(); g.arc(rx + dx, 116, 7, 0, 7); g.fill(); g.fillStyle = '#2a2a2e'; g.beginPath(); g.arc(rx + dx, 116, 2, 0, 7); g.fill(); } } // reel-to-reel
    for (let k = x + 6; k < x + w - 50; k += 30) { R(g, '#3a2418', k, 110, 24, 24); R(g, '#5a4a3a', k + 2, 112, 20, 20); g.fillStyle = '#1a1410'; g.beginPath(); g.arc(k + 12, 124, 6, 0, 7); g.fill(); g.beginPath(); g.arc(k + 12, 115, 2, 0, 7); g.fill(); } // bookshelf speakers
    R(g, '#f4f0e0', x + 8, 136, 40, 10); Y.signText(g, 'TESTED', x + 8, 136, 40, 10, { face: 'mono', col: '#c02020' });
    for (let k = x + 4; k < x + w - 4; k += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], k, 140, 2, 20);
  }
  function wallCDs(g, rnd, x, w) {
    R(g, '#2a1a12', x, 46, w, 66);
    for (let y = 50; y < 108; y += 14) { R(g, '#5a3a22', x, y + 11, w, 2); for (let k = x + 2; k < x + w - 2; k += 1) R(g, rnd() < 0.15 ? '#e8e0d0' : SPINES[Math.floor(rnd() * SPINES.length)], k, y + 1, 1, 10); }
    R(g, '#e8c040', x + w / 2 - 22, 40, 44, 10); Y.signText(g, 'CDs $2', x + w / 2 - 22, 40, 44, 10, { face: 'bold', col: '#141418' });
  }
  function wallShirts(g, rnd, x, w) {
    R(g, '#8a8e96', x, 50, w, 2);
    for (let k = x + 6; k < x + w - 26; k += 28) {
      const col = ['#141418', '#e8e0d0', '#2a5aa0', '#c03020', '#3a3a3a', '#e8c040'][Math.floor(rnd() * 6)], d = Y.shade(col, 0.8);
      R(g, '#c8ccd2', k + 10, 50, 2, 4); poly(g, col, [k + 2, 56, k + 9, 53, k + 15, 53, k + 22, 56, k + 25, 64, k + 20, 66, k + 20, 86, k + 4, 86, k + 4, 66, k - 1, 64]);
      R(g, d, k + 4, 84, 16, 2); g.fillStyle = col === '#e8e0d0' || col === '#e8c040' ? '#141418' : '#e8c040'; g.beginPath(); g.arc(k + 12, 70, 4, 0, 7); g.fill(); R(g, g.fillStyle, k + 7, 77, 10, 2);
    }
  }
  function wallTapes(g, rnd, x, w) {
    R(g, '#3a2414', x - 2, 46, w + 4, 64); R(g, '#1a1410', x, 48, w, 60);
    for (let y = 50; y < 106; y += 7) for (let k = x + 2; k < x + w - 10; k += 11) { R(g, SPINES[Math.floor(rnd() * SPINES.length)], k, y, 10, 5); R(g, '#e8e0d0', k + 1, y + 1, 8, 1); }
    R(g, '#f0a0c0', x + w / 2 - 26, 40, 52, 10); Y.signText(g, 'TAPES', x + w / 2 - 26, 40, 52, 10, { face: 'tall', col: '#141418' });
  }
  function buildBack() {
    const w = Math.ceil(W + LEN * PAR_BACK) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1101);
    // pressed-tin ceiling
    R(g, '#8a8470', 0, 0, w, 34);
    for (let x = 0; x < w; x += 12) for (let y = 2; y < 32; y += 12) { R(g, '#a8a088', x + 1, y + 1, 10, 10); R(g, '#7a7460', x + 3, y + 3, 6, 6); R(g, '#c8c0a4', x + 5, y + 5, 2, 2); }
    R(g, '#5a4a3a', 0, 34, w, 4); R(g, '#7a6a50', 0, 34, w, 1);
    // the wall: paint changes from room to room
    const hall0 = S.hall * PAR_BACK - 60, hall1 = S.vault * PAR_BACK + 40;
    R(g, '#5a2420', 0, 38, w, BASE_Y - 38);
    R(g, '#2a3a2e', S.jazz * PAR_BACK - 40, 38, (S.polka - S.jazz) * PAR_BACK, BASE_Y - 38); // jazz room: green
    R(g, '#4a3420', S.classical * PAR_BACK - 40, 38, (S.hall - S.classical) * PAR_BACK, BASE_Y - 38); // classical: wood panelling
    for (let x = S.classical * PAR_BACK - 40; x < S.hall * PAR_BACK - 40; x += 30) R(g, '#3a2614', x, 38, 1, BASE_Y - 38);
    // lower shelves of records spine-out, all the way along (except the back hall)
    R(g, '#4a3020', 0, 112, w, 4); for (let x = 0; x < w; x += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], x, 116, 2, 20 + (rnd() < 0.1 ? -4 : 0));
    R(g, '#4a3020', 0, 136, w, 4); for (let x = 0; x < w; x += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], x, 140, 2, 22);
    R(g, '#3a2418', 0, 162, w, BASE_Y - 162);
    // upper wall: a run of different displays
    const ZONES = [wallCovers, wallNew, wallCovers, wallStereo, wallShirts, wallCovers, wallCDs, wallTapes];
    for (let x = 8, i = 0; x < hall0 - 100; i++) { const zw = 150 + Math.floor(rnd() * 120), f = ZONES[i % ZONES.length]; f(g, rnd, x, Math.min(zw, hall0 - x - 20)); x += zw + 16; }
    // the back hall: bare brick, pipes, a fuse box
    Y.BGU.brickTex(g, rnd, hall0, 38, hall1 - hall0, BASE_Y - 38, '#6a3a2a');
    R(g, '#5a5e66', hall0, 46, hall1 - hall0, 3); R(g, '#8a8e96', hall0, 46, hall1 - hall0, 1); R(g, '#7a6a5a', hall0, 54, hall1 - hall0, 2);
    R(g, '#6a6e76', hall0 + 120, 70, 24, 30); R(g, '#4a4e56', hall0 + 122, 72, 20, 26);
    for (let x = hall0 + 40; x < hall1; x += 160) { R(g, '#2a2a2a', x, 38, 1, 20); g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(x + 0.5, 60, 2.5, 0, 7); g.fill(); glow(g, x, 62, 40, 'rgba(255,230,160,0.3)'); }
    R(g, 'rgba(30,10,24,0.3)', 0, 38, hall0, BASE_Y - 38); // after hours: the house lights are down
    // brass picture lights left burning here and there
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let x = 90; x < hall0; x += 210 + rnd() * 90) {
      R(g, '#c8a040', x - 8, 40, 16, 3); R(g, '#fff0c0', x - 6, 43, 12, 1);
      const pg = g.createLinearGradient(0, 43, 0, 150); pg.addColorStop(0, 'rgba(255,210,140,0.32)'); pg.addColorStop(1, 'rgba(255,210,140,0)');
      g.fillStyle = pg; g.beginPath(); g.moveTo(x - 7, 43); g.lineTo(x + 7, 43); g.lineTo(x + 44, 150); g.lineTo(x - 44, 150); g.fill();
    }
    g.restore();
    grime(g, 0, 38, w, BASE_Y - 38, 0.15);
    return c;
  }

  // ---------------------------------------------------------------- near pieces
  const WOODS = [['#5a3a20', '#7a5030', '#3a2414'], ['#6a4a2a', '#8a6038', '#4a3018'], ['#2a4a3a', '#3a6a4e', '#1a3024'], ['#4a2a2a', '#6a3a38', '#2a1414'], ['#3a2a1e', '#5a4430', '#24180e']];
  function bin(g, rnd, x, w, labels, style) { // a long browser bin: the front record of every row faces out over the lip
    const top = BASE_Y - 44, [base, lite, dark] = WOODS[style || 0];
    R(g, dark, x, top - 2, w, 8); // the inside of the bin, in shadow
    for (let sx = x + 3; sx < x + w - 18; sx += 19) {
      for (let k = 0; k < 16; k += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], sx + k, top - 12 - Math.floor(rnd() * 3), 2, 8);
      if (rnd() < 0.8) cover(g, rnd, sx, top - 8, 16); else for (let k = 0; k < 16; k += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], sx + k, top - 6, 2, 10);
    }
    (labels || []).forEach((t, i) => {
      const lx = x + 6 + i * ((w - 22) / Math.max(1, labels.length - 1 || 1));
      R(g, '#f4f0e0', lx - 1, top - 16, 14, 9); R(g, '#c8c0a0', lx - 1, top - 8, 14, 1);
      Y.signText(g, t, lx - 1, top - 16, 14, 8, { face: 'small', col: '#1a1a1a', pad: 1, padY: 0 });
    });
    R(g, dark, x, top + 4, w, 40); R(g, lite, x + 1, top + 4, w - 2, 3); R(g, base, x + 1, top + 7, w - 2, 36);
    for (let k = x + 20; k < x + w - 10; k += 40) R(g, dark, k, top + 8, 1, 32);
    for (let i = 0; i < w / 4; i++) R(g, 'rgba(0,0,0,0.12)', x + rnd() * w, top + 8 + rnd() * 30, 3, 1); // knocks and scuffs
    R(g, '#2a180c', x + 2, BASE_Y - 4, w - 4, 4);
    if (rnd() < 0.6) { const px = x + 10 + rnd() * (w - 40); R(g, '#f4f0e0', px, top + 10, 20, 9); Y.signText(g, ['$5', '$8', '2/$10', '$3', 'NEW'][Math.floor(rnd() * 5)], px, top + 10, 20, 9, { face: 'tall', col: '#c02020', pad: 1, padY: 0 }); }
    // under the bin: milk crates, boxes, overflow
    for (let k = x + 6; k < x + w - 26; k += 30) {
      const kind = rnd();
      if (kind < 0.55) { R(g, '#1a1a1a', k, BASE_Y - 26, 24, 20); R(g, ['#d0a020', '#2a5aa8', '#c02020', '#3a8a3a'][Math.floor(rnd() * 4)], k + 1, BASE_Y - 25, 22, 18); for (let j = 3; j < 22; j += 5) R(g, 'rgba(0,0,0,0.3)', k + j, BASE_Y - 22, 2, 12); for (let j = 2; j < 22; j += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], k + j, BASE_Y - 29, 2, 5); }
      else if (kind < 0.85) { R(g, '#3a2a14', k, BASE_Y - 24, 26, 18); R(g, '#a87c48', k + 1, BASE_Y - 23, 24, 16); R(g, '#8a6038', k + 1, BASE_Y - 16, 24, 1); }
    }
  }
  function lamp(g, x, y, kind) { // pendant lamps hanging from the tin ceiling
    R(g, '#2a2a2a', x, 38, 1, y - 38);
    if (kind === 0) { poly(g, '#1e5a2e', [x - 9, y + 7, x + 10, y + 7, x + 6, y, x - 5, y]); R(g, '#3a8a4a', x - 4, y + 1, 4, 1); R(g, '#fff0c0', x - 7, y + 7, 15, 1); }
    else if (kind === 1) { poly(g, '#e8e4d8', [x - 10, y + 8, x + 11, y + 8, x + 3, y, x - 2, y]); R(g, '#2a2a2a', x - 10, y + 8, 21, 1); R(g, '#fff4d0', x - 3, y + 8, 7, 2); }
    else { R(g, '#3a3020', x - 1, y, 3, 3); g.fillStyle = '#ffe8a8'; g.beginPath(); g.ellipse(x + 0.5, y + 7, 3, 4, 0, 0, 7); g.fill(); R(g, '#ffa040', x, y + 5, 1, 4); }
    g.save(); g.globalCompositeOperation = 'lighter';
    const cg = g.createLinearGradient(0, y + 8, 0, BASE_Y); cg.addColorStop(0, 'rgba(255,214,150,0.26)'); cg.addColorStop(1, 'rgba(255,214,150,0.02)');
    g.fillStyle = cg; g.beginPath(); g.moveTo(x - 8, y + 8); g.lineTo(x + 9, y + 8); g.lineTo(x + 46, BASE_Y); g.lineTo(x - 45, BASE_Y); g.fill();
    g.restore(); glow(g, x, y + 8, 16, 'rgba(255,230,170,0.5)');
  }
  function cat(g, x, y) { // the shop cat, asleep on the counter
    g.fillStyle = '#d88a3a'; g.beginPath(); g.ellipse(x, y - 5, 10, 5, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(x + 9, y - 7, 4, 0, 7); g.fill(); poly(g, '#d88a3a', [x + 6, y - 9, x + 8, y - 13, x + 9, y - 9]); poly(g, '#d88a3a', [x + 10, y - 9, x + 12, y - 13, x + 13, y - 9]);
    for (let k = -6; k < 6; k += 3) R(g, '#a85a20', x + k, y - 9, 1, 4);
    R(g, '#5a2a10', x + 8, y - 7, 2, 1); R(g, '#5a2a10', x + 11, y - 7, 2, 1); R(g, '#f0d0b0', x + 4, y - 3, 6, 2);
    g.strokeStyle = '#d88a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9, y - 3); g.quadraticCurveTo(x - 14, y + 1, x - 4, y); g.stroke();
  }
  function rug(g, rnd, x, y, w, h, c0, c1, c2) { // a worn oriental rug
    R(g, c0, x, y, w, h); R(g, c1, x + 3, y + 3, w - 6, h - 6); R(g, c0, x + 6, y + 6, w - 12, h - 12);
    for (let k = x + 8; k < x + w - 8; k += 10) { poly(g, c2, [k, y + h / 2, k + 5, y + h / 2 - 5, k + 10, y + h / 2, k + 5, y + h / 2 + 5]); R(g, c1, k + 4, y + h / 2 - 1, 2, 2); }
    for (let k = x; k < x + w; k += 3) { R(g, '#e8dcc0', k, y - 2, 1, 2); R(g, '#e8dcc0', k, y + h, 1, 2); }
    for (let i = 0; i < w * h / 30; i++) R(g, 'rgba(255,240,210,0.12)', x + rnd() * w, y + rnd() * h, 3, 1);
  }
  function genreSign(g, x, y, w, h, txt, o) { // hand-lettered card hung from the ceiling on strings
    R(g, '#2a2a2a', x + 4, 38, 1, y - 38); R(g, '#2a2a2a', x + w - 5, 38, 1, y - 38);
    R(g, '#0c0c0c', x - 1, y - 1, w + 2, h + 2); R(g, o.bg, x, y, w, h);
    Y.signText(g, txt, x, y, w, h, Object.assign({ pad: 4 }, o));
  }
  function poster(g, rnd, x, y, w, h, title, face) { // gig poster, original art
    const bg = ['#e8c040', '#c03020', '#2a5aa0', '#e8e0d0', '#3a8a3a'][Math.floor(rnd() * 5)];
    R(g, '#0c0c0c', x - 1, y - 1, w + 2, h + 2); R(g, bg, x, y, w, h);
    g.fillStyle = Y.shade(bg, 0.6); g.beginPath(); g.arc(x + w / 2, y + h * 0.42, w * 0.3, 0, 7); g.fill();
    Y.signText(g, title, x, y + h - 14, w, 12, { face: face || 'black', col: '#141418', pad: 2 });
  }
  function counter(g, rnd, x) {
    // big painted wall sign
    R(g, '#141418', x + 30, 48, 300, 46); R(g, '#e8c040', x + 32, 50, 296, 42);
    Y.signText(g, "Jerry's Records", x + 36, 51, 288, 26, { face: 'italic', col: '#c02020', lower: true, max: 20, shadow: '#141418' });
    Y.signText(g, 'WE BUY RECORDS', x + 36, 77, 288, 13, { face: 'tall', col: '#141418' });
    // counter: turntable, register, stickers on the front
    R(g, '#2a180c', x + 40, 128, 220, BASE_Y - 128); R(g, '#8a5a30', x + 38, 124, 224, 6);
    for (let i = 0; i < 26; i++) R(g, ['#e8e0d0', '#c02020', '#e8c040', '#40a0c0', '#3a8a3a'][i % 5], x + 46 + rnd() * 200, 134 + rnd() * 26, 6 + rnd() * 8, 4 + rnd() * 4); // stickers
    R(g, '#1a1a1a', x + 70, 114, 40, 10); g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(x + 86, 116, 7, 0, 7); g.fill(); R(g, '#c02020', x + 85, 115, 2, 2); R(g, '#c8ccd2', x + 100, 110, 2, 8);
    R(g, '#3a3a40', x + 160, 106, 30, 18); R(g, '#40e060', x + 164, 108, 14, 5); R(g, '#c8ccd2', x + 190, 114, 14, 10);
    R(g, '#f4f0e0', x + 210, 108, 44, 14); Y.signText(g, 'NO CHECKS', x + 210, 108, 44, 14, { face: 'small', col: '#c02020' });
    // the front windows: night street outside
    for (let k = 0; k < 2; k++) {
      const wx = x + 340 + k * 40; R(g, '#3a2418', wx - 2, 54, 34, 70); const ng = g.createLinearGradient(0, 56, 0, 122); ng.addColorStop(0, '#0e1430'); ng.addColorStop(1, '#2a2440');
      g.fillStyle = ng; g.fillRect(wx, 56, 30, 66); R(g, '#ffd080', wx + 6, 100, 3, 4); R(g, '#ffd080', wx + 20, 92, 2, 3); R(g, '#3a2418', wx + 14, 56, 2, 66);
    }
  }
  function listening(g, rnd, x) { // listening station: turntable on a cabinet, headphones, two old chairs
    R(g, '#3a2414', x, 120, 70, BASE_Y - 120); R(g, '#6a4428', x - 2, 116, 74, 5);
    R(g, '#1a1a1a', x + 8, 108, 36, 8); g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(x + 22, 110, 6, 0, 7); g.fill(); R(g, '#e8c040', x + 21, 109, 2, 2);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 2; g.beginPath(); g.arc(x + 56, 110, 6, Math.PI, 0); g.stroke(); R(g, '#1a1a1a', x + 49, 109, 3, 5); R(g, '#1a1a1a', x + 60, 109, 3, 5);
    R(g, '#e8e0d0', x + 6, 96, 60, 10); Y.signText(g, 'Listening Station', x + 6, 96, 60, 10, { face: 'italic', col: '#5a2420', lower: true, max: 8 });
    for (const cx of [x + 90, x + 130]) { R(g, '#6a2a2a', cx, BASE_Y - 30, 28, 14); R(g, '#7a3a3a', cx, BASE_Y - 44, 28, 16); R(g, '#3a1a1a', cx - 3, BASE_Y - 34, 5, 20); R(g, '#3a1a1a', cx + 26, BASE_Y - 34, 5, 20); R(g, '#2a1a10', cx + 2, BASE_Y - 16, 3, 16); R(g, '#2a1a10', cx + 23, BASE_Y - 16, 3, 16); }
  }
  function fortyFives(g, rnd, x, y) { // a pegboard of 45s in sleeves
    R(g, '#6a4a2a', x - 2, y - 2, 124, 54); R(g, '#a8784a', x, y, 120, 50);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { const sx = x + 3 + k * 15, sy = y + 3 + r * 16; R(g, ['#e8e0d0', '#c8a878', '#e8c040', '#c03020'][Math.floor(rnd() * 4)], sx, sy, 13, 13); g.fillStyle = '#141418'; g.beginPath(); g.arc(sx + 6.5, sy + 6.5, 5, 0, 7); g.fill(); R(g, '#e8e0d0', sx + 5, sy + 5, 3, 3); }
  }
  function ladder(g, x) { R(g, '#3a3a3a', x, 40, 60, 2); R(g, '#6a4428', x + 10, 42, 3, BASE_Y - 42); R(g, '#6a4428', x + 28, 42, 3, BASE_Y - 42); for (let y = 56; y < BASE_Y; y += 14) R(g, '#8a5a30', x + 10, y, 21, 2); R(g, '#1a1a1a', x + 8, BASE_Y - 3, 6, 3); R(g, '#1a1a1a', x + 26, BASE_Y - 3, 6, 3); }
  function crate(g, rnd, x, y, col) { // milk crate seen a little from above, records peeking out
    R(g, '#141414', x, y, 30, 22); R(g, col, x + 1, y + 3, 28, 18); R(g, Y.shade(col, 1.2), x + 1, y + 1, 28, 2);
    for (let j = 4; j < 28; j += 6) R(g, Y.shade(col, 0.6), x + j, y + 7, 3, 10);
    for (let j = 3; j < 27; j += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], x + j, y - 3, 2, 5);
  }
  function box(g, rnd, x, y, w, h) { R(g, '#3a2a14', x, y, w, h); R(g, '#b88a50', x + 1, y + 1, w - 2, h - 2); R(g, '#9a7040', x + w - 6, y + 1, 5, h - 2); R(g, '#d8c8a0', x + w / 2 - 3, y + 1, 6, h - 2); R(g, '#8a6a38', x + 1, y + h / 2, w - 2, 1); }
  function hallStacks(g, rnd, x0, x1) { // the back hall: towers of crates and boxes, a hand truck, a door with a sign
    const CC = ['#d0a020', '#2a5aa8', '#c02020', '#3a8a3a', '#6a6a6a'];
    for (let x = x0 + 10; x < x1 - 120; x += 36 + Math.floor(rnd() * 12)) {
      if (rnd() < 0.15) { x += 24; continue; }
      const n = 2 + Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) {
        const by = BASE_Y - 22 - k * 22, dx = Math.floor((rnd() - 0.5) * 4);
        if (rnd() < 0.35) { box(g, rnd, x + dx, by, 30, 22); if (rnd() < 0.6) { R(g, '#f4f0e0', x + dx + 3, by + 4, 22, 7); Y.signText(g, ['UNPRICED', 'JAZZ?', 'POLKA', '78s', 'ESTATE'][Math.floor(rnd() * 5)], x + dx + 3, by + 4, 22, 7, { face: 'small', col: '#1a1a1a', pad: 0, padY: 0 }); } }
        else crate(g, rnd, x + dx, by, CC[Math.floor(rnd() * CC.length)]);
      }
    }
    // hand truck leaning on a stack, a bicycle someone left, a broom
    const hx = x0 + 300; R(g, '#c02020', hx, BASE_Y - 60, 3, 60); R(g, '#c02020', hx + 12, BASE_Y - 60, 3, 60); R(g, '#c02020', hx, BASE_Y - 60, 15, 3); R(g, '#8a8e96', hx - 2, BASE_Y - 4, 20, 3); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(hx + 7, BASE_Y - 4, 5, 0, 7); g.fill();
    const bx = x0 + 480; g.strokeStyle = '#2a6ab0'; g.lineWidth = 2; for (const wx of [bx, bx + 34]) { g.beginPath(); g.arc(wx, BASE_Y - 11, 10, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(bx, BASE_Y - 11); g.lineTo(bx + 14, BASE_Y - 28); g.lineTo(bx + 30, BASE_Y - 28); g.lineTo(bx + 34, BASE_Y - 11); g.lineTo(bx + 18, BASE_Y - 11); g.lineTo(bx + 14, BASE_Y - 28); g.stroke(); R(g, '#1a1a1a', bx + 10, BASE_Y - 32, 8, 2); R(g, '#c8ccd2', bx + 28, BASE_Y - 34, 8, 2);
    R(g, '#c8a060', x0 + 560, BASE_Y - 70, 2, 70); R(g, '#3a3a2a', x0 + 556, BASE_Y - 8, 10, 8);
    const dx = x1 - 80;
    R(g, '#2a1a10', dx, 84, 50, BASE_Y - 84); R(g, '#5a3a20', dx + 3, 87, 44, BASE_Y - 87); R(g, '#4a2e18', dx + 7, 92, 36, 30); R(g, '#4a2e18', dx + 7, 128, 36, 34); R(g, '#c8a040', dx + 38, 130, 3, 3);
    R(g, '#f4f0e0', dx + 6, 98, 38, 16); Y.signText(g, 'EMPLOYEES ONLY', dx + 6, 98, 38, 16, { face: 'small', col: '#c02020' });
    R(g, '#141418', dx - 5, 66, 60, 14); Y.signText(g, 'VAULT >', dx - 5, 66, 60, 14, { face: 'mono', col: '#c8a0ff' }); glow(g, dx + 25, 73, 30, 'rgba(192,96,255,0.2)');
  }
  function vault(g, rnd, x0, x1) {
    R(g, '#141018', x0, 38, x1 - x0, BASE_Y - 38); // the back room is darker
    // rare records behind glass, lit from inside
    for (let k = 0; k < 3; k++) {
      const vx = x0 + 60 + k * 130;
      R(g, '#3a2a1a', vx - 4, 52, 108, 70);
      const lg = g.createLinearGradient(0, 54, 0, 120); lg.addColorStop(0, '#3a2a48'); lg.addColorStop(1, '#1a1428');
      g.fillStyle = lg; g.fillRect(vx, 56, 100, 62);
      for (let j = 0; j < 5; j++) cover(g, rnd, vx + 4 + j * 19, 64 + (j % 2) * 4, 16);
      for (let j = 0; j < 5; j++) cover(g, rnd, vx + 4 + j * 19, 90 + (j % 2) * 4, 16);
      R(g, 'rgba(200,220,255,0.12)', vx, 56, 100, 62); R(g, 'rgba(255,255,255,0.25)', vx + 6, 58, 2, 56);
      glow(g, vx + 50, 86, 70, 'rgba(160,100,255,0.15)');
    }
    R(g, '#141418', x0 + 120, 130, 200, 12); Y.signText(g, 'THE VAULT', x0 + 120, 130, 200, 12, { face: 'serif', col: '#c8a0ff', max: 11 });
    // DJ booth and the speaker stack
    const sx = x0 + 480;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
      const bx = sx + k * 40, by = BASE_Y - 38 - r * 38;
      R(g, '#0c0c0c', bx, by, 38, 38); R(g, '#2a2a2a', bx + 2, by + 2, 34, 34);
      g.fillStyle = '#141414'; g.beginPath(); g.arc(bx + 19, by + 22, 11, 0, 7); g.fill(); g.fillStyle = '#4a4a4a'; g.beginPath(); g.arc(bx + 19, by + 22, 4, 0, 7); g.fill();
      g.fillStyle = '#141414'; g.beginPath(); g.arc(bx + 19, by + 7, 3, 0, 7); g.fill();
    }
    R(g, '#2a2a30', sx + 100, 130, 100, BASE_Y - 130); R(g, '#3a3a44', sx + 98, 126, 104, 6);
    for (const tx of [sx + 108, sx + 158]) { R(g, '#141418', tx, 118, 34, 9); g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(tx + 15, 120, 7, 0, 7); g.fill(); R(g, '#c060ff', tx + 14, 119, 2, 2); }
    R(g, '#c060ff', sx + 104, 140, 92, 2); glow(g, sx + 150, 141, 50, 'rgba(192,96,255,0.3)');
    R(g, '#0c0c0c', sx + 110, 150, 80, 14); Y.signText(g, 'VINYL VIC', sx + 110, 150, 80, 14, { face: 'black', col: '#c060ff' });
    // a matching stack on the other side of the booth
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
      const bx = sx + 212 + k * 40, by = BASE_Y - 38 - r * 38;
      R(g, '#0c0c0c', bx, by, 38, 38); R(g, '#2a2a2a', bx + 2, by + 2, 34, 34);
      g.fillStyle = '#141414'; g.beginPath(); g.arc(bx + 19, by + 22, 11, 0, 7); g.fill(); g.fillStyle = '#4a4a4a'; g.beginPath(); g.arc(bx + 19, by + 22, 4, 0, 7); g.fill();
      g.fillStyle = '#141414'; g.beginPath(); g.arc(bx + 19, by + 7, 3, 0, 7); g.fill();
    }
    // the mirror ball over the booth
    R(g, '#5a5a5a', sx + 150, 38, 1, 22); g.fillStyle = '#9aa0b0'; g.beginPath(); g.arc(sx + 150.5, 70, 10, 0, 7); g.fill();
    for (let yy = -9; yy < 10; yy += 3) for (let xx = -9; xx < 10; xx += 3) if (xx * xx + yy * yy < 90) R(g, (xx + yy) % 2 ? '#e8ecf8' : '#6a7080', sx + 150 + xx, 70 + yy, 2, 2);
    // gold records framed on the wall, a velvet couch, velvet rope in front of the cases
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
      const fx = sx + 310 + k * 40, fy = 58 + r * 44;
      R(g, '#c8a040', fx, fy, 32, 38); R(g, '#141418', fx + 2, fy + 2, 28, 34); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(fx + 16, fy + 16, 11, 0, 7); g.fill(); g.fillStyle = '#a88020'; g.beginPath(); g.arc(fx + 16, fy + 16, 4, 0, 7); g.fill(); R(g, '#f4f0e0', fx + 6, fy + 30, 20, 3);
    }
    { const cx = sx + 320; R(g, '#3a1a4a', cx, BASE_Y - 34, 130, 14); R(g, '#4a2a5a', cx, BASE_Y - 22, 130, 14); R(g, '#2a1238', cx - 6, BASE_Y - 30, 10, 26); R(g, '#2a1238', cx + 126, BASE_Y - 30, 10, 26); for (let k = 20; k < 130; k += 32) R(g, '#2a1238', cx + k, BASE_Y - 33, 1, 11); R(g, '#c8a040', cx + 2, BASE_Y - 8, 3, 8); R(g, '#c8a040', cx + 125, BASE_Y - 8, 3, 8); }
    for (let k = 0; k < 5; k++) { const px = x0 + 50 + k * 100; R(g, '#c8a040', px, BASE_Y - 26, 3, 24); R(g, '#e8c860', px - 1, BASE_Y - 28, 5, 3); R(g, '#a88020', px - 3, BASE_Y - 3, 9, 3); if (k < 4) { g.strokeStyle = '#a01830'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 2, BASE_Y - 24); g.quadraticCurveTo(px + 52, BASE_Y - 10, px + 102, BASE_Y - 24); g.stroke(); } }
    // a back exit
    const ex = sx + 520; R(g, '#2a2a30', ex, 90, 46, BASE_Y - 90); R(g, '#3a3a44', ex + 3, 93, 40, BASE_Y - 93); R(g, '#8a8e96', ex + 6, 128, 34, 3); R(g, '#1a3a1a', ex + 8, 76, 30, 10); Y.signText(g, 'EXIT', ex + 8, 76, 30, 10, { face: 'mono', col: '#60ff80' }); glow(g, ex + 23, 81, 22, 'rgba(80,255,120,0.25)');
  }

  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1199);
    counter(g, rnd, 0);
    // rock & pop
    bin(g, rnd, S.rock, 300, ['A', 'B', 'C', 'D', 'E', 'F', 'G'], 0); bin(g, rnd, S.rock + 320, 300, ['H', 'K', 'L', 'M', 'P', 'R', 'S'], 4);
    poster(g, rnd, S.rock + 640, 54, 40, 56, 'THE YINZERS', 'black'); poster(g, rnd, S.rock + 690, 60, 34, 48, 'MON RIVER', 'tall');
    bin(g, rnd, S.rock + 740, 220, ['T', 'V', 'W', 'Z'], 1);
    genreSign(g, S.rock + 100, 52, 60, 16, 'ROCK', { face: 'black', col: '#ffffff', bg: '#c02020' });
    genreSign(g, S.rock + 500, 52, 50, 16, 'Pop', { face: 'italic', col: '#141418', bg: '#f0a0c0', lower: true });
    // jazz & soul + listening station
    bin(g, rnd, S.jazz, 280, ['BOP', 'COOL', 'FREE', 'FUSN'], 2);
    listening(g, rnd, S.jazz + 300);
    bin(g, rnd, S.jazz + 490, 290, ['FUNK', 'SOUL', 'R&B', 'GOSP'], 3);
    genreSign(g, S.jazz + 90, 52, 64, 16, 'Jazz', { face: 'serif', col: '#e8c040', bg: '#141418', lower: true, max: 13 });
    genreSign(g, S.jazz + 580, 52, 90, 16, 'Soul & Funk', { face: 'italic', col: '#ffffff', bg: '#8a3aa0', lower: true });
    // polka, Pittsburgh, the dollar bins
    bin(g, rnd, S.polka, 240, ['POLKA', 'TAMB', 'LOCAL'], 1);
    fortyFives(g, rnd, S.polka + 270, 58);
    for (let k = 0; k < 5; k++) { const cx = S.polka + 270 + k * 34; R(g, '#1a1a1a', cx, BASE_Y - 26, 30, 26); R(g, '#c02020', cx + 1, BASE_Y - 25, 28, 24); for (let j = 3; j < 28; j += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], cx + j, BASE_Y - 30, 2, 6); }
    R(g, '#f4f0e0', S.polka + 290, 118, 120, 18); Y.signText(g, 'ALL CRATES $1', S.polka + 290, 118, 120, 18, { face: 'bold', col: '#c02020' });
    genreSign(g, S.polka + 40, 52, 70, 16, 'POLKA', { face: 'tall', col: '#ffffff', bg: '#2a8a3a' });
    genreSign(g, S.polka + 140, 52, 90, 16, "Pittsburgh n'at", { face: 'sans', col: '#141418', bg: '#e8c040', lower: true });
    // classical & soundtracks, floor-to-ceiling shelves, the rolling ladder
    for (let k = 0; k < 4; k++) { const sx = S.classical + 20 + k * 150; R(g, '#3a2414', sx, 42, 130, BASE_Y - 42); for (let y = 46; y < BASE_Y - 6; y += 24) { R(g, '#6a4428', sx + 2, y + 20, 126, 3); for (let xx = sx + 4; xx < sx + 126; xx += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], xx, y + 2, 2, 18); } }
    ladder(g, S.classical + 250);
    genreSign(g, S.classical + 60, 52, 80, 16, 'Classical', { face: 'serif', col: '#141418', bg: '#e8e0d0', lower: true });
    genreSign(g, S.classical + 380, 52, 104, 16, 'SOUNDTRACKS', { face: 'mono', col: '#ffffff', bg: '#2a5aa0' });
    cat(g, 132, 124);
    const LAMPS = [[S.rock + 260, 0], [S.rock + 420, 1], [S.rock + 690, 2], [S.rock + 880, 0], [S.jazz + 220, 2], [S.jazz + 335, 0], [S.jazz + 470, 2], [S.jazz + 760, 1], [S.polka + 300, 1], [S.polka + 440, 2], [S.classical + 200, 0], [S.classical + 540, 0]];
    for (const [lx, k] of LAMPS) lamp(g, lx, 60 + (lx % 3) * 4, k);
    hallStacks(g, rnd, S.hall, S.vault);
    vault(g, rnd, S.vault, w);
    // the vault doorway: a thick brick jamb and a steel door swung open
    Y.BGU.brickTex(g, rnd, S.vault - 14, 38, 28, BASE_Y - 38, '#5a2a22'); R(g, '#2a1410', S.vault + 12, 38, 3, BASE_Y - 38);
    R(g, '#4a4e56', S.vault + 16, 60, 10, BASE_Y - 60); R(g, '#6a6e76', S.vault + 17, 60, 2, BASE_Y - 60); R(g, '#c8ccd2', S.vault + 22, 110, 3, 10);
    // ---- worn wooden floor, a rug by the listening station
    const fl = g.createLinearGradient(0, BASE_Y, 0, H); fl.addColorStop(0, '#6a4428'); fl.addColorStop(1, '#4a2e1a');
    g.fillStyle = fl; g.fillRect(0, BASE_Y, w, H - BASE_Y);
    for (let y = BASE_Y + 4; y < H; y += 7) { R(g, '#3a2414', 0, y, w, 1); for (let x = (y * 37) % 90; x < w; x += 90 + ((x * 7) % 60)) R(g, '#3a2414', x, y - 6, 1, 6); }
    for (let i = 0; i < w / 3; i++) R(g, rnd() < 0.5 ? 'rgba(140,100,60,0.5)' : 'rgba(40,24,12,0.4)', rnd() * w, BASE_Y + 2 + rnd() * (H - BASE_Y), 3 + rnd() * 8, 1);
    const worn = g.createLinearGradient(0, BASE_Y, 0, H); worn.addColorStop(0, 'rgba(160,120,80,0)'); worn.addColorStop(0.5, 'rgba(160,120,80,0.18)'); worn.addColorStop(1, 'rgba(160,120,80,0)');
    g.fillStyle = worn; g.fillRect(0, BASE_Y, S.vault, H - BASE_Y);
    { const rx = S.jazz + 290; R(g, '#6a1a1a', rx, 186, 180, 40); R(g, '#a84a2a', rx + 4, 190, 172, 32); for (let k = 0; k < 172; k += 12) R(g, '#e8c040', rx + 6 + k, 192, 4, 28); R(g, '#6a1a1a', rx + 10, 198, 160, 16); }
    rug(g, rnd, S.rock + 40, 204, 820, 26, '#2a3a5a', '#c8a040', '#8a2a2a');
    rug(g, rnd, S.classical + 80, 196, 420, 44, '#5a1a1a', '#c8a040', '#2a4a6a');
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [lx] of LAMPS) { const pg = g.createRadialGradient(lx, BASE_Y + 14, 2, lx, BASE_Y + 14, 60); pg.addColorStop(0, 'rgba(255,200,130,0.2)'); pg.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(lx, BASE_Y + 14, 60, 16, 0, 0, 7); g.fill(); }
    g.restore();
    R(g, '#141018', S.vault, BASE_Y, w - S.vault, H - BASE_Y); R(g, '#8a8e96', S.vault - 14, BASE_Y, 30, H - BASE_Y); R(g, '#6a6e76', S.vault - 14, BASE_Y, 2, H - BASE_Y); for (let y = BASE_Y + 6; y < H; y += 8) R(g, '#20182a', S.vault, y, w - S.vault, 1); // the vault's black floor
    { const vx = S.vault + 630, pg = g.createRadialGradient(vx, BASE_Y + 20, 4, vx, BASE_Y + 20, 200); pg.addColorStop(0, 'rgba(192,96,255,0.3)'); pg.addColorStop(1, 'rgba(192,96,255,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(vx, BASE_Y + 20, 200, 40, 0, 0, 7); g.fill();
      for (let k = 0; k < 3; k++) { const cx = S.vault + 110 + k * 130; R(g, 'rgba(160,100,255,0.1)', cx, BASE_Y + 2, 100, 30); } }
    Y.BGU.baseShadow(g, 0, w, BASE_Y, 0.35);
    neon.push({ x: S.vault + 584, y: 138, w: 96, h: 6 });
    return c;
  }

  function anim(g, cx, t) { // the vault lights pulse; the turntable on the counter spins
    const vx = S.vault + 580 - cx;
    if (vx > -200 && vx < W + 60) {
      const k = (Math.sin(t * 0.08) + 1) / 2;
      glow(g, vx + 50, 60, 140, `rgba(192,96,255,${0.08 + k * 0.1})`);
      for (let i = 0; i < 6; i++) { const a = t * 0.02 + i; R(g, ['#ff40c0', '#40e0ff', '#ffe040'][i % 3], Math.round(vx - 300 + ((i * 97 + t) % 500)), Math.round(50 + Math.sin(a) * 20 + i * 12), 2, 2); } // mirror-ball flecks
    }
    const tx = 86 - cx; if (tx > -10 && tx < W + 10) { const a = t * 0.3; R(g, '#e8c040', Math.round(tx + Math.cos(a) * 4), Math.round(116 + Math.sin(a) * 1.5), 1, 1); }
  }
  function fore(g, cx, t) {
    // ceiling fans turning slowly, close to the camera
    for (let x = 300; x < LEN + W; x += 520) {
      const sx = Math.round((x - cx) * 1.15 - 30);
      if (sx < -40 || sx > W + 40) continue;
      R(g, '#2a1a10', sx, 0, 2, 10); R(g, '#3a2a1a', sx - 4, 10, 10, 5);
      const a = t * 0.12 + x, l = Math.cos(a) * 26;
      R(g, '#4a3020', Math.round(sx + 1 - Math.abs(l)), 13, Math.round(Math.abs(l) * 2) + 1, 2);
      R(g, '#fff0c8', sx - 2, 15, 6, 3); glow(g, sx + 1, 18, 30, 'rgba(255,220,150,0.25)');
    }
    // dust drifting in the lamplight
    for (let i = 0; i < 18; i++) {
      const mx = ((i * 173 - t * 0.12) % (W + 20) + W + 20) % (W + 20) - 10, my = 40 + ((i * 61 + t * 0.15) % 140);
      R(g, 'rgba(255,230,180,0.45)', Math.round(mx), Math.round(my), 1, 1);
    }
    // a bin of records right in front of the camera
    for (let x = 900; x < LEN + W; x += 1300) {
      const sx = Math.round((x - cx) * 1.3 - 100);
      if (sx < -150 || sx > W + 10) continue;
      for (let k = 0; k < 136; k += 3) R(g, ['#141418', '#6a2a22', '#2a3a5a', '#7a6a30'][(k / 3) % 4], sx + 2 + k, H - 42 + (k % 5), 3, 14);
      R(g, '#2a180c', sx, H - 30, 140, 30); R(g, '#6a4428', sx + 2, H - 30, 136, 3); R(g, '#3a2414', sx + 46, H - 26, 1, 26); R(g, '#3a2414', sx + 92, H - 26, 1, 26);
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.records = () => {
    const neon = [];
    const near = buildNear(neon);
    return new Y.ParallaxBG({
      sky: buildSky(),
      layers: [{ c: buildBack(), par: PAR_BACK }],
      near, neon: neon.map((n, i) => Object.assign(n, { seed: i * 37 })),
      anim, fore,
      grade: makeGrade({ top: 'rgba(40,10,40,0.25)', bottom: 'rgba(255,160,80,0.05)', vig: 'rgba(10,0,10,0.5)' }),
    });
  };
  Y.RECORDS_GEO = { S, LEN };
})(window.Y);
