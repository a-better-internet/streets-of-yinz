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
  function buildBack() { // back wall: covers in rows, shelving, tin ceiling
    const w = Math.ceil(W + LEN * PAR_BACK) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1101);
    // pressed-tin ceiling
    R(g, '#8a8470', 0, 0, w, 34);
    for (let x = 0; x < w; x += 12) for (let y = 2; y < 32; y += 12) { R(g, '#a8a088', x + 1, y + 1, 10, 10); R(g, '#7a7460', x + 3, y + 3, 6, 6); R(g, '#c8c0a4', x + 5, y + 5, 2, 2); }
    R(g, '#5a4a3a', 0, 34, w, 4); R(g, '#7a6a50', 0, 34, w, 1);
    // wall: deep red paint, then floor-to-ceiling cover display
    R(g, '#5a2420', 0, 38, w, BASE_Y - 38);
    for (let x = 4; x < w - 16; x += 17) for (let y = 44; y < 108; y += 17) if (rnd() < 0.9) cover(g, rnd, x, y, 14);
    R(g, 'rgba(30,10,24,0.28)', 0, 40, w, 72); // after hours: the lights over the covers are off
    // shelf of records spine-out under them
    R(g, '#4a3020', 0, 112, w, 4); for (let x = 0; x < w; x += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], x, 116, 2, 20 + (rnd() < 0.1 ? -4 : 0));
    R(g, '#4a3020', 0, 136, w, 4); for (let x = 0; x < w; x += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], x, 140, 2, 22);
    R(g, '#3a2418', 0, 162, w, BASE_Y - 162);
    grime(g, 0, 38, w, BASE_Y - 38, 0.15);
    return c;
  }

  // ---------------------------------------------------------------- near pieces
  function bin(g, rnd, x, w, labels) { // a long wooden bin, LPs filed upright, divider cards poking up
    const top = BASE_Y - 44;
    for (let xx = x + 2; xx < x + w - 2; xx += 2) { const h = 14 + rnd() * 3; R(g, SPINES[Math.floor(rnd() * SPINES.length)], xx, top - h + 16, 2, h); }
    (labels || []).forEach((t, i) => {
      const lx = x + 6 + i * ((w - 16) / Math.max(1, labels.length - 1 || 1));
      R(g, '#f4f0e0', lx - 1, top - 6, 14, 9); R(g, '#c8c0a0', lx - 1, top + 2, 14, 1);
      Y.signText(g, t, lx - 1, top - 6, 14, 8, { face: 'small', col: '#1a1a1a', pad: 1, padY: 0 });
    });
    R(g, '#3a2414', x, top + 4, w, 40); R(g, '#7a5030', x + 1, top + 4, w - 2, 3); R(g, '#5a3a20', x + 1, top + 7, w - 2, 36);
    for (let k = x + 20; k < x + w - 10; k += 40) R(g, '#4a2e18', k, top + 8, 1, 32);
    R(g, '#2a180c', x + 2, BASE_Y - 4, w - 4, 4);
    // a row of crates under the bin
    for (let k = x + 6; k < x + w - 26; k += 30) { R(g, '#1a1a1a', k, BASE_Y - 26, 24, 20); R(g, ['#d0a020', '#2a5aa8', '#c02020'][Math.floor(rnd() * 3)], k + 1, BASE_Y - 25, 22, 18); for (let j = 3; j < 22; j += 5) R(g, 'rgba(0,0,0,0.3)', k + j, BASE_Y - 22, 2, 12); }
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
  function hallStacks(g, rnd, x0, x1) { // the back hall: towers of crates and boxes, a door with a sign
    for (let x = x0; x < x1 - 30; x += 34) {
      const n = 3 + Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) {
        const by = BASE_Y - 22 - k * 22, box = rnd() < 0.35;
        if (box) { R(g, '#3a2a14', x, by, 30, 22); R(g, '#b88a50', x + 1, by + 1, 28, 20); R(g, '#8a6a38', x + 1, by + 10, 28, 1); if (rnd() < 0.5) Y.signText(g, rnd() < 0.5 ? 'UNPRICED' : 'JAZZ?', x + 2, by + 4, 26, 6, { face: 'small', col: '#1a1a1a', pad: 0, padY: 0 }); }
        else { R(g, '#1a1a1a', x, by, 30, 22); R(g, ['#d0a020', '#2a5aa8', '#c02020', '#3a8a3a'][Math.floor(rnd() * 4)], x + 1, by + 1, 28, 20); for (let j = 3; j < 28; j += 2) R(g, SPINES[Math.floor(rnd() * SPINES.length)], x + j, by - 3, 2, 6); }
      }
    }
    const dx = x1 - 80;
    R(g, '#2a1a10', dx, 84, 50, BASE_Y - 84); R(g, '#5a3a20', dx + 3, 87, 44, BASE_Y - 87); R(g, '#c8a040', dx + 38, 130, 3, 3);
    R(g, '#f4f0e0', dx + 6, 98, 38, 16); Y.signText(g, 'EMPLOYEES ONLY', dx + 6, 98, 38, 16, { face: 'small', col: '#c02020' });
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
  }

  function buildNear(neon) {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1199);
    counter(g, rnd, 0);
    // rock & pop
    bin(g, rnd, S.rock, 300, ['A', 'B', 'C', 'D', 'E', 'F', 'G']); bin(g, rnd, S.rock + 320, 300, ['H', 'K', 'L', 'M', 'P', 'R', 'S']);
    poster(g, rnd, S.rock + 640, 54, 40, 56, 'THE YINZERS', 'black'); poster(g, rnd, S.rock + 690, 60, 34, 48, 'MON RIVER', 'tall');
    bin(g, rnd, S.rock + 740, 220, ['T', 'V', 'W', 'Z']);
    genreSign(g, S.rock + 100, 52, 60, 16, 'ROCK', { face: 'black', col: '#ffffff', bg: '#c02020' });
    genreSign(g, S.rock + 500, 52, 50, 16, 'Pop', { face: 'italic', col: '#141418', bg: '#f0a0c0', lower: true });
    // jazz & soul + listening station
    bin(g, rnd, S.jazz, 280, ['BOP', 'COOL', 'FREE', 'FUSN']);
    listening(g, rnd, S.jazz + 300);
    bin(g, rnd, S.jazz + 490, 290, ['FUNK', 'SOUL', 'R&B', 'GOSP']);
    genreSign(g, S.jazz + 90, 52, 64, 16, 'Jazz', { face: 'serif', col: '#e8c040', bg: '#141418', lower: true, max: 13 });
    genreSign(g, S.jazz + 580, 52, 90, 16, 'Soul & Funk', { face: 'italic', col: '#ffffff', bg: '#8a3aa0', lower: true });
    // polka, Pittsburgh, the dollar bins
    bin(g, rnd, S.polka, 240, ['POLKA', 'TAMB', 'LOCAL']);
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
    R(g, '#141018', S.vault, BASE_Y, w - S.vault, H - BASE_Y); R(g, '#8a8e96', S.vault - 14, BASE_Y, 30, H - BASE_Y); R(g, '#6a6e76', S.vault - 14, BASE_Y, 2, H - BASE_Y); for (let y = BASE_Y + 6; y < H; y += 8) R(g, '#20182a', S.vault, y, w - S.vault, 1); // the vault's black floor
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
