'use strict';
// Stage 12 — Jerry's Records, Squirrel Hill. Out front on the sidewalk: the tan
// corrugated storefront under the brick, the big hand-painted sign, COME ON UP! Then
// up the stairs into the store: a long bright room under a white-painted steel deck,
// silver ducts and fluorescent tubes; white walls lined floor to ceiling with wooden
// shelves of LPs and boxes stacked on top; row after row of browser bins with
// hand-lettered divider cards; T-shirts hung from the ceiling; grey concrete floor with
// a carpet runner down the main aisle. The fight ends in the back corner.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5000;
  const { R, poly, glow, grime, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR_BACK = 0.86, PAR_MID = 0.93;
  const MID_END = Math.round((LEN - W) * PAR_MID) + W; // the far right edge of the middle layer the camera ever shows
  const EXT_END = 960, INT_X = 1060, DOOR_X = 704; // the street; the store upstairs starts at INT_X
  const S = { counter: INT_X + 120, rock: 1560, soul: 2380, fresh: 3080, sound: 3720, back: 4380 };
  const SPINES = ['#141418', '#2a2a30', '#3a3a40', '#c03020', '#2a5aa0', '#e8c040', '#3a8a3a', '#e8e0d0', '#8a3aa0', '#e06020', '#40a0c0', '#5a3a2a', '#1e1e22', '#6a5a4a'];
  const SLEEVE = 'rgba(230,236,244,0.55)';
  const sp = (rnd) => SPINES[Math.floor(rnd() * SPINES.length)];

  function cover(g, rnd, x, y, s, h) { // an original little album cover (h: how much of it shows)
    h = h || s;
    const bg = ['#c03020', '#2a5aa0', '#e8c040', '#141418', '#e8e0d0', '#3a8a3a', '#8a3aa0', '#e06020', '#40a0c0', '#f0a0c0', '#6a6a6a'][Math.floor(rnd() * 11)];
    const fg = ['#f4f0e0', '#141418', '#ffd040', '#e04020', '#40c0e0'][Math.floor(rnd() * 5)];
    g.save(); g.beginPath(); g.rect(x - 1, y - 1, s + 2, h + 1); g.clip();
    R(g, '#0c0c0c', x - 1, y - 1, s + 2, s + 2); R(g, bg, x, y, s, s);
    switch (Math.floor(rnd() * 6)) {
      case 0: g.fillStyle = fg; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.32, 0, 7); g.fill(); break;
      case 1: for (let k = 0; k < 4; k++) R(g, k % 2 ? fg : Y.shade(bg, 0.7), x, y + k * s / 4, s, s / 8); break;
      case 2: poly(g, fg, [x + 2, y + s - 2, x + s - 2, y + s - 2, x + s / 2, y + 3]); break;
      case 3: R(g, fg, x + 2, y + 2, s - 4, 3); R(g, fg, x + 2, y + 7, s * 0.5, 2); break;
      case 4: g.fillStyle = '#e8c8a8'; g.beginPath(); g.arc(x + s / 2, y + s * 0.45, s * 0.22, 0, 7); g.fill(); R(g, '#2a1a10', x + s * 0.3, y + s * 0.2, s * 0.4, s * 0.12); R(g, fg, x + s * 0.25, y + s * 0.7, s * 0.5, s * 0.3); break;
      default: for (let k = 0; k < 3; k++) { g.strokeStyle = fg; g.lineWidth = 1; g.beginPath(); g.arc(x + s / 2, y + s / 2, 2 + k * 3, 0, 7); g.stroke(); }
    }
    g.restore();
    R(g, SLEEVE, x - 1, y - 1, s + 2, 1); R(g, 'rgba(255,255,255,0.18)', x + 1, y, 1, h - 1); // the plastic outer sleeve
  }
  // a hand-lettered card: marker on white (or teal, or black) poster board
  function card(g, x, y, w, h, txt, o) {
    o = o || {};
    const bg = o.bg || '#f6f4ee';
    R(g, 'rgba(0,0,0,0.25)', x + 1, y + 1, w, h); R(g, bg, x, y, w, h); R(g, Y.shade(bg, 0.85), x, y + h - 1, w, 1);
    if (o.lines) { // stacked lines, each its own call: [text, face, color], laid out with a 2 px gap
      const hs = o.lines.map(([, f]) => (f === 'small' ? 5 : f === 'tall' ? 10 : 7)), tot = hs.reduce((a, b) => a + b, 0) + 2 * (hs.length - 1);
      let ly = y + Math.floor((h - tot) / 2);
      o.lines.forEach(([t, f, c], i) => { Y.signText(g, t, x, ly, w, hs[i], { face: f, col: c || o.col || '#141418', pad: 2, padY: 0, wrap: false }); ly += hs[i] + 2; });
      return;
    }
    Y.signText(g, txt, x, y, w, h, Object.assign({ face: 'tall', col: '#141418', pad: 2, padY: 1, wrap: true }, o));
  }

  // ================================================================ sky (out front only)
  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const sg = g.createLinearGradient(0, 0, 0, BASE_Y); sg.addColorStop(0, '#7eaed8'); sg.addColorStop(1, '#d8e4ec');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(1203);
    for (let i = 0; i < 7; i++) { const cx = rnd() * W, cy = 20 + rnd() * 50; for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(cx + k * 9 - 22, cy + Math.sin(k) * 3, 14, 6, 0, 0, 7); g.fill(); } }
    return c;
  }

  // ================================================================ back layer
  function shelfUnit(g, rnd, x, w, top, bot) { // tall wooden shelving packed with LPs, spine-out
    R(g, '#5a3c22', x, top, w, bot - top); R(g, '#8a6038', x + 2, top, w - 4, bot - top);
    for (let y = top + 4; y < bot - 14; y += 21) {
      R(g, '#3a2614', x + 3, y, w - 6, 17); // the shadowed back of the shelf
      for (let k = x + 4; k < x + w - 4; k += 1 + (rnd() < 0.3 ? 1 : 0)) {
        const h = 15 - (rnd() < 0.15 ? 2 : 0), c = rnd() < 0.12 ? '#e8e4dc' : sp(rnd);
        R(g, c, k, y + 17 - h, 1, h); if (rnd() < 0.2) R(g, 'rgba(255,255,255,0.25)', k, y + 17 - h, 1, 1);
      }
      if (rnd() < 0.3) { const gx = x + 6 + rnd() * (w - 20); R(g, '#3a2614', gx, y, 6, 17); } // a gap someone pulled from
      R(g, '#a87848', x + 2, y + 17, w - 4, 3); R(g, '#c89868', x + 2, y + 17, w - 4, 1);
    }
    R(g, '#4a3018', x, top, 2, bot - top); R(g, '#4a3018', x + w - 2, top, 2, bot - top);
    // cardboard boxes stacked on top, right up to the ducts
    for (let k = x + 2; k < x + w - 14;) {
      const bw = 16 + Math.floor(rnd() * 14), bh = 8 + Math.floor(rnd() * 8), n = rnd() < 0.5 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const by = top - bh * (j + 1); if (by < 40) break;
        R(g, '#6a4a28', k, by, Math.min(bw, x + w - k - 2), bh); R(g, ['#b88a50', '#c8a068', '#a87c48'][j % 3], k + 1, by + 1, Math.min(bw, x + w - k - 2) - 2, bh - 2);
        R(g, '#d8c8a0', k + bw / 2 - 2, by + 1, 4, bh - 2);
      }
      k += bw + 1;
    }
  }
  function buildBack() {
    const w = Math.ceil(W + LEN * PAR_BACK) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1201);
    // ---- out front (x < 900): Squirrel Hill rooftops, a steeple and trees over the shop roofs
    for (let x = 0; x < 900; x += 40 + Math.floor(rnd() * 30)) {
      const h = 40 + rnd() * 50; R(g, '#8a9aa8', x, 120 - h, 44, h + 40); R(g, '#7a8a98', x, 120 - h, 44, 3);
      for (let wy = 128 - h; wy < 150; wy += 12) for (let wx = x + 5; wx < x + 38; wx += 10) R(g, '#a8b8c4', wx, wy, 5, 6);
    }
    R(g, '#8a96a2', 420, 10, 10, 70); poly(g, '#7a8694', [416, 12, 434, 12, 425, -14]); // a church steeple
    for (let x = 0; x < 900; x += 26) { g.fillStyle = ['#5a7a4a', '#4a6a3e', '#6a8a52'][(x / 26) % 3]; g.beginPath(); g.arc(x + rnd() * 10, 92 + rnd() * 10, 16 + rnd() * 8, 0, 7); g.fill(); }
    // ---- the store (x >= 900)
    const x0 = 900;
    // white-painted steel deck: corrugations, joists, the big silver duct, a sprinkler line
    R(g, '#dfe2e4', x0, 0, w - x0, 42);
    for (let y = 2; y < 40; y += 3) R(g, '#cfd3d7', x0, y, w - x0, 1);
    for (let x = x0 + 10; x < w; x += 64) { R(g, '#f2f4f6', x, 0, 5, 40); R(g, '#bfc4c8', x + 5, 0, 1, 40); R(g, '#f2f4f6', x - 3, 36, 11, 3); }
    R(g, '#f4f6f8', x0, 38, w - x0, 4); R(g, '#b8bcc0', x0, 42, w - x0, 1); // the girder along the wall
    { // spiral-seam duct
      const dg = g.createLinearGradient(0, 8, 0, 26); dg.addColorStop(0, '#f0f2f4'); dg.addColorStop(0.45, '#c4c8cc'); dg.addColorStop(1, '#8a8e94');
      g.fillStyle = dg; g.fillRect(x0, 8, w - x0, 18);
      for (let x = x0; x < w; x += 9) { g.strokeStyle = 'rgba(90,96,104,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 6, 26); g.stroke(); }
      for (let x = x0 + 30; x < w; x += 150) { R(g, '#7a7e84', x, 0, 1, 8); R(g, '#7a7e84', x - 2, 7, 5, 20); R(g, '#a8acb0', x - 1, 7, 1, 20); }
    }
    R(g, '#9a9ea4', x0, 31, w - x0, 2); for (let x = x0 + 40; x < w; x += 120) { R(g, '#c8a030', x, 33, 2, 3); R(g, '#9a9ea4', x - 1, 29, 4, 2); }
    for (let x = x0 + 20; x < w; x += 92) { R(g, '#6a6e74', x + 10, 28, 1, 4); R(g, '#f4f8ff', x, 32, 22, 3); R(g, '#c8ccd2', x, 35, 22, 1); glow(g, x + 11, 34, 26, 'rgba(240,248,255,0.35)'); } // far tubes
    // white walls, and the wall of shelves along them
    R(g, '#ebe9e3', x0, 43, w - x0, 102);
    for (let x = x0; x < w;) {
      if (rnd() < 0.26) { // a stretch of bare wall: framed covers, a band of 45 sleeves, a poster
        const gw = 70 + Math.floor(rnd() * 50);
        for (let k = x + 8; k < x + gw - 20; k += 22) for (let r = 0; r < 2; r++) { R(g, '#2a2a2a', k - 1, 66 + r * 24, 18, 18); cover(g, rnd, k, 67 + r * 24, 16); }
        x += gw; continue;
      }
      const uw = 84 + Math.floor(rnd() * 30);
      shelfUnit(g, rnd, x, uw, 58, 145); x += uw;
    }
    // the strip of 45s and banners along the top of the wall
    for (let x = x0; x < w; x += 7) { R(g, ['#e8c040', '#c03020', '#2a5aa0', '#3a8a3a', '#e8e0d0', '#e06020', '#8a3aa0'][Math.floor(rnd() * 7)], x, 44, 6, 6); g.fillStyle = '#141418'; g.beginPath(); g.arc(x + 3, 47, 1.5, 0, 7); g.fill(); }
    R(g, '#5a5a5a', x0, 50, w - x0, 1);
    // far floor: concrete, with the tops of far bins on it
    const fg = g.createLinearGradient(0, 145, 0, BASE_Y); fg.addColorStop(0, '#a8aaa8'); fg.addColorStop(1, '#9a9c9a');
    g.fillStyle = fg; g.fillRect(x0, 145, w - x0, H - 145);
    R(g, '#4a4a48', x0, 144, w - x0, 2); // baseboard
    for (let i = 0; i < (w - x0) / 6; i++) R(g, rnd() < 0.5 ? 'rgba(80,80,78,0.25)' : 'rgba(255,255,255,0.15)', x0 + rnd() * (w - x0), 146 + rnd() * 24, 2 + rnd() * 6, 1);
    grime(g, x0, 43, w - x0, 102, 0.06);
    return c;
  }

  // the aisles, laid out left to right: rock, soul & jazz, new arrivals, soundtracks &
  // classical, then the back corner (boxes, the EMPLOYEES ONLY door), which has to end
  // inside LEN: the camera stops at LEN - W, so anything past LEN is never seen
  const TEAL = { bg: '#3aa6b0', col: '#f4f4f0' }, BIG = (t, o) => Object.assign({ face: 'black', w: 60, h: 18 }, o);
  const RUN = [
    ['bin', 220, ['A', 'B', 'C', 'D', 'E', 'F', 'G'], 0, [[150, 'ROCK', BIG()]]], 12,
    ['bin', 240, ['H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S'], 2, [[182, 'ROCK', BIG({ w: 54 })]]], 12,
    ['bin', 150, null, 0, [[20, 'HEAVY METAL', { bg: '#141418', col: '#f4f4f0', face: 'black', w: 70, h: 18 }]]], 12,
    ['bin', 170, null, 2, [[8, 'ALTERNATIVE / PUNK  NEW ARRIVALS BEHIND THIS BROWSER', { w: 92, h: 25, lines: [['ALTERNATIVE / PUNK', 'condensed', '#141418'], ['NEW ARRIVALS', 'small', '#c81e1a'], ['BEHIND THIS BROWSER', 'small', '#141418']] }], [110, 'T-Z', { face: 'tall', w: 22, h: 12 }]]], 28,
    ['bin', 180, null, 1, [[50, 'SOUL', BIG({ col: '#c81e1a', w: 64, h: 20 })]]], 12,
    ['bin', 200, null, 0, [[14, 'BLUES + R&B', { w: 76, h: 16, face: 'serif' }], [130, 'FUNK', { w: 36 }]]], 12,
    ['bin', 210, null, 1, [[20, 'NEW', { face: 'italic', col: '#c81e1a', w: 30, h: 12 }], [54, 'JAZZ', { face: 'serif', w: 48, h: 18 }], [140, 'VOCALS', { w: 40 }]]], 28,
    ['bin', 200, null, 0, [[14, 'vinyl  GOOD  NEW ARRIVALS', Object.assign({ w: 60, h: 24 }, TEAL)], [120, 'vinyl  GOOD  NEW ARRIVALS', Object.assign({ w: 60, h: 24 }, TEAL)]]], 12,
    ['bin', 170, null, 2, [[24, 'SEALED  GOOD STUFF', { w: 64, h: 22, col: '#c81e1a', lines: [['SEALED', 'black'], ['GOOD STUFF', 'pixel']] }]]], 12,
    ['bin', 190, null, 0, [[16, 'IMPORTS', BIG({ w: 56, h: 16 })], [110, 'vinyl  GOOD  NEW ARRIVALS', Object.assign({ w: 60, h: 24 }, TEAL)]]], 28,
    ['bin', 190, null, 1, [[14, 'SOUND TRACKS', BIG()], [100, 'NEW SOUNDTRACKS', { w: 60, h: 20, lines: [['NEW', 'pixel', '#c81e1a'], ['SOUNDTRACKS', 'condensed']] }]]], 12,
    ['shelf', 130], 8, ['ladder', 30], 12,
    ['bin', 200, null, 0, [[14, 'CLASSICAL', { face: 'serif', w: 64, h: 16 }], [120, 'FOLK', { w: 36 }]]], 12,
    ['bin', 140, null, 1, [[14, 'POLKA', BIG({ col: '#2a7a3a', w: 50, h: 16 })], [76, "PGH n'at", { face: 'italic', w: 44, lower: true }]]], 28,
    ['45s', 120], 20, ['standee', 40], 16,
    ['bin', 180, null, 2, [[16, 'COUNTRY', { w: 50 }], [90, 'COMEDY', { w: 46 }]]], 16,
    ['boxes', 170], 8, ['door', 60],
  ];
  function layout() { // where each RUN item starts on the near layer
    const out = []; let x = S.counter + 330;
    for (const it of RUN) { if (typeof it === 'number') x += it; else { out.push({ it, x }); x += it[1]; } }
    return out;
  }
  // rough boxes {x0, x1, y0, y1} of tall near-layer art, which covers whatever the middle
  // layer has behind it: the stairwell, the wall behind the counter, shelves, the standee, the door
  function nearOccluders() {
    const o = [[INT_X - 20, INT_X + 125, 96, H], [S.counter + 20, S.counter + 320, 46, 110], [S.counter + 6, S.counter + 306, BASE_Y - 76, H]];
    for (const { it: [kind, iw], x } of layout()) {
      if (kind === 'shelf') o.push([x, x + iw, 34, H]);
      else if (kind === 'standee') o.push([x - 1, x + 44, BASE_Y - 94, H]);
      else if (kind === 'door') o.push([x, x + iw, 96, H]);
      else if (kind === 'bin') o.push([x, x + iw, BASE_Y - 52, H]);
      else o.push([x, x + iw, BASE_Y - 82, H]);
    }
    return o;
  }

  // ================================================================ middle layer: more rows of bins, shirts on strings
  function smallBin(g, rnd, x, w, base, cards) {
    const top = base - 22;
    for (let k = x + 2; k < x + w - 8; k += 9) { R(g, sp(rnd), k, top - 6, 1, 6); R(g, sp(rnd), k + 2, top - 5, 1, 5); cover(g, rnd, k + 3, top - 7, 7); }
    R(g, '#141416', x, top, w, 22); R(g, '#2a2a2e', x, top, w, 2); for (let k = x + 30; k < x + w; k += 30) R(g, '#0a0a0c', k, top + 3, 1, 19);
    for (let k = x + 4; k < x + w - 16; k += 18) { R(g, '#a87c48', k, top + 6, 14, 10); R(g, '#8a6038', k, top + 11, 14, 1); } // boxes under the bin
    // the far divider cards: too far back to read, and the near bins stand in front of them,
    // so they are plain colored cards with a smudge of marker, not lettering
    for (const [cx, t, o] of cards || []) {
      const cw = Math.max(18, t.length * 4 + 6), bg = (o && o.bg) || '#f6f4ee', cy = top - 20;
      R(g, 'rgba(0,0,0,0.25)', x + cx + 1, cy + 1, cw, 11); R(g, bg, x + cx, cy, cw, 11); R(g, Y.shade(bg, 0.85), x + cx, cy + 10, cw, 1);
      R(g, (o && o.col) ? 'rgba(244,244,240,0.45)' : 'rgba(20,20,24,0.3)', x + cx + 3, cy + 4, cw - 6, 2);
    }
  }
  function shirt(g, rnd, x, y, col, o) { // a T-shirt or jersey pinned to a string
    o = o || {};
    const d = Y.shade(col, 0.8);
    poly(g, col, [x, y + 3, x + 7, y, x + 13, y, x + 20, y + 3, x + 23, y + 11, x + 18, y + 13, x + 18, y + 32, x + 2, y + 32, x + 2, y + 13, x - 3, y + 11]);
    R(g, d, x + 2, y + 30, 16, 2); R(g, Y.shade(col, 0.6), x + 7, y, 6, 2);
    if (o.jersey) {
      R(g, o.trim, x - 3, y + 9, 5, 2); R(g, o.trim, x + 18, y + 9, 5, 2);
      if (o.num) Y.signText(g, o.num, x + 3, y + 12, 14, 12, { face: 'black', col: o.trim, pad: 0, padY: 0 });
      else { R(g, o.trim, x + 2, y + 16, 16, 2); R(g, o.trim, x + 2, y + 20, 16, 2); } // a striped one where the number would never show
    }
    else { g.fillStyle = col === '#e8e0d0' || col === '#e8c040' ? '#141418' : '#f4f0e0'; g.beginPath(); g.arc(x + 10, y + 15, 4, 0, 7); g.fill(); R(g, g.fillStyle, x + 5, y + 22, 10, 2); }
  }
  const GENRES_FAR = ['ROCK', 'JAZZ', 'SOUL', 'BLUES', 'COUNTRY', 'FOLK', 'POP', 'REGGAE', 'GOSPEL', 'LATIN', 'COMEDY', 'XMAS', 'DISCO', 'PUNK', 'METAL', 'IMPORTS', 'CLASSICAL', '$1', '$3'];
  function buildMid() {
    const w = Math.ceil(W + LEN * PAR_MID) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1207);
    const x0 = 970, end = MID_END; // nothing past what the camera ever shows of this layer
    const occ = nearOccluders();
    // is a mid-layer box (x..x+bw, y0..y1) covered by near art at every audit camera
    // position (the box at 50%, 20% and 80% across the screen)?
    const hidden = (x, bw, y0, y1) => [0.5, 0.2, 0.8].every((p) => {
      const cam = Math.max(INT_X, Math.min(LEN - W, (x + bw / 2 - p * W) / PAR_MID)), sx = x - Math.round(cam * PAR_MID) + cam;
      return occ.some(([a, b, t, u]) => sx + bw > a && sx < b && y1 > t && y0 < u);
    });
    // shirts and jerseys strung up under the deck
    for (let x = x0 + 40; x < end - 40; x += 120 + Math.floor(rnd() * 80)) {
      const n = 3 + Math.floor(rnd() * 3), y = 52 + Math.floor(rnd() * 8);
      if (x + n * 28 + 8 > end) break; // the whole string shows (no shirt cut off, none out of reach)
      g.strokeStyle = '#5a5a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 6, 42); g.quadraticCurveTo(x + n * 14, y + 6, x + n * 28 + 6, 42); g.stroke();
      for (let k = 0; k < n; k++) {
        const jersey = rnd() < 0.3, col = jersey ? ['#141418', '#e8c040', '#f4f4f0'][Math.floor(rnd() * 3)] : ['#141418', '#e8e0d0', '#2a5aa0', '#c03020', '#3a3a3a', '#e8c040', '#3a8a3a', '#8a3aa0'][Math.floor(rnd() * 8)];
        const sx = x + k * 28, sy = y + Math.round(Math.sin((k + 0.5) / n * Math.PI) * 4) - 2;
        const num = jersey ? String(Math.floor(rnd() * 99) + 1) : '';
        shirt(g, rnd, sx, sy, col, jersey ? { jersey: true, trim: col === '#141418' ? '#e8c040' : '#141418', num: hidden(sx + 3, 14, sy + 12, sy + 24) ? '' : num } : null);
      }
    }
    // the far rows of bins, cards sticking up
    for (let x = x0; x < end - 60;) {
      const bw = Math.min(120 + Math.floor(rnd() * 120), end - 4 - x);
      const cards = []; for (let k = 10; k < bw - 30; k += 50 + rnd() * 40) cards.push([k, GENRES_FAR[Math.floor(rnd() * GENRES_FAR.length)], rnd() < 0.15 ? { bg: '#3aa0a8', col: '#f4f4f0' } : rnd() < 0.15 ? { bg: '#141418', col: '#f4f4f0' } : {}]);
      smallBin(g, rnd, x, bw, 164, cards.filter(([k, t]) => k + Math.max(18, t.length * 4 + 6) <= bw));
      x += bw + 26 + Math.floor(rnd() * 30);
    }
    return c;
  }

  // ================================================================ near layer
  // -------- out front
  function neighbor(g, rnd, x, w, col, top, sign, o) { // a plain brick two-storey shop
    Y.BGU.brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    R(g, Y.shade(col, 0.55), x - 2, top, w + 4, 4); R(g, Y.shade(col, 1.2), x - 2, top + 4, w + 4, 1);
    for (let k = x + 12; k < x + w - 24; k += 34) { R(g, '#3a3030', k - 1, top + 16, 22, 34); R(g, '#9ab0c4', k, top + 17, 20, 32); R(g, 'rgba(255,255,255,0.35)', k + 2, top + 18, 3, 30); R(g, Y.shade(col, 1.3), k - 3, top + 50, 26, 3); }
    const st = top + 64;
    R(g, '#2a2a2e', x + 4, st, w - 8, 14); Y.signText(g, sign, x + 6, st + 1, w - 12, 12, Object.assign({ face: 'serif', col: '#f0e0b0' }, o));
    R(g, '#3a3a40', x + 4, st + 14, w - 8, BASE_Y - st - 14); R(g, '#7a94a8', x + 8, st + 18, w - 48, BASE_Y - st - 24); R(g, 'rgba(255,255,255,0.3)', x + 12, st + 20, 4, BASE_Y - st - 30);
    R(g, '#2a2a2e', x + w - 36, st + 18, 26, BASE_Y - st - 18); R(g, '#6a8498', x + w - 33, st + 21, 20, BASE_Y - st - 24); R(g, '#c8ccd2', x + w - 15, st + 44, 2, 6);
  }
  function storefront(g, rnd) {
    const x0 = 300, x1 = 820, mid = 84;
    // brick upper storey: the store is up here, the tubes showing through the windows
    Y.BGU.brickTex(g, rnd, x0, 4, x1 - x0, mid - 4, '#8a4a34');
    R(g, '#5a3022', x0 - 3, 4, x1 - x0 + 6, 5); R(g, '#b0705a', x0 - 3, 9, x1 - x0 + 6, 1);
    for (let k = x0 + 30; k < x1 - 50; k += 98) {
      R(g, '#4a2a1e', k - 2, 18, 64, 52); R(g, '#e8f0f4', k, 20, 60, 48);
      R(g, '#ffffff', k + 4, 22, 52, 2); R(g, '#d8dee2', k + 4, 25, 52, 1); // a tube fixture inside
      for (let s = 0; s < 3; s++) { R(g, '#8a6038', k + 2 + s * 20, 36, 16, 32); for (let j = k + 4 + s * 20; j < k + 16 + s * 20; j += 2) R(g, sp(rnd), j, 40, 1, 12); R(g, '#a87848', k + 2 + s * 20, 52, 16, 2); for (let j = k + 4 + s * 20; j < k + 16 + s * 20; j += 2) R(g, sp(rnd), j, 55, 1, 12); }
      R(g, 'rgba(255,255,255,0.3)', k + 4, 20, 6, 48); R(g, '#4a2a1e', k + 29, 20, 2, 48); R(g, '#b07058', k - 4, 70, 68, 3);
    }
    // the tan corrugated metal storefront
    R(g, '#a8946c', x0, mid, x1 - x0, BASE_Y - mid);
    for (let x = x0; x < x1; x += 4) { R(g, '#cbb890', x, mid, 2, BASE_Y - mid); R(g, '#b8a47c', x + 2, mid, 1, BASE_Y - mid); }
    R(g, '#8a7656', x0, mid, x1 - x0, 2); R(g, '#7a6a4a', x0, BASE_Y - 6, x1 - x0, 6);
    for (let i = 0; i < 40; i++) R(g, 'rgba(90,70,40,0.18)', x0 + rnd() * (x1 - x0), mid + 10 + rnd() * 70, 1, 4 + rnd() * 10); // streaks
    // the big hand-painted sign
    const sx = 322, sy = 92, sw = 330, sh = 49;
    R(g, '#6a5a44', sx - 2, sy - 2, sw + 4, sh + 4); R(g, '#f6f4ec', sx, sy, sw, sh);
    for (let i = 0; i < 60; i++) R(g, 'rgba(160,150,130,0.12)', sx + rnd() * sw, sy + rnd() * sh, 3, 1);
    Y.signText(g, "JERRY'S", sx + 8, sy + 3, 128, 21, { face: 'black', col: '#c81e1a', pad: 0, padY: 0, max: 21 });
    Y.signText(g, 'FINE USED', sx + 8, sy + 28, 128, 7, { face: 'bold', col: '#c81e1a', pad: 0, padY: 0, max: 7 });
    Y.signText(g, 'BUY  SELL  TRADE', sx + 8, sy + 39, 128, 7, { face: 'sans', col: '#c81e1a', pad: 0, padY: 0, max: 7 });
    Y.signText(g, 'RECORDS', sx + 146, sy + 17, 176, 30, { face: 'black', col: '#c81e1a', pad: 0, padY: 0, max: 21 });
    // a music staff with notes across the top right of the sign
    for (let k = 0; k < 5; k++) R(g, '#c81e1a', sx + 146, sy + 4 + k * 2.6, 176, 1);
    for (const [nx, ny] of [[160, 11], [184, 7], [208, 13], [232, 9], [256, 5], [282, 12], [304, 8]]) { g.fillStyle = '#c81e1a'; g.beginPath(); g.ellipse(sx + nx, sy + ny, 2.6, 1.8, -0.4, 0, 7); g.fill(); R(g, '#c81e1a', sx + nx + 2, sy + ny - 9, 1, 9); }
    // the display window: 78s on stands and a T-shirt
    const wx = 340, wy = 146, ww = 124, wh = BASE_Y - 8 - wy;
    R(g, '#4a4a4e', wx - 3, wy - 3, ww + 6, wh + 6); R(g, '#2a3038', wx, wy, ww, wh);
    for (let k = 0; k < 4; k++) { const rx = wx + 16 + k * 26, ry = wy + 10 + (k % 2) * 3; g.fillStyle = '#0c0c0e'; g.beginPath(); g.arc(rx, ry, 9, 0, 7); g.fill(); g.fillStyle = ['#c03020', '#e8c040', '#2a5aa0', '#3a8a3a'][k]; g.beginPath(); g.arc(rx, ry, 3, 0, 7); g.fill(); R(g, '#8a8e96', rx - 1, ry + 9, 2, 4); }
    shirt(g, rnd, wx + ww - 30, wy - 4, '#e8e0d0');
    R(g, 'rgba(200,220,240,0.25)', wx + 4, wy + 2, 30, wh - 4); R(g, 'rgba(255,255,255,0.35)', wx + 8, wy + 2, 3, wh - 4);
    // WE PAY $ CASH $ FOR RECORDS
    const px = 474, py = 145;
    R(g, '#2a2a2a', px - 1, py - 1, 72, 27); R(g, '#f6f4ec', px, py, 70, 25); // room round the words
    Y.signText(g, 'WE PAY $ CASH $', px, py + 3, 70, 5, { face: 'small', col: '#c81e1a', pad: 2, padY: 0 });
    Y.signText(g, 'FOR RECORDS', px, py + 10, 70, 5, { face: 'small', col: '#141418', pad: 2, padY: 0 });
    Y.signText(g, "33'S 45'S 78'S", px, py + 17, 70, 5, { face: 'small', col: '#c81e1a', pad: 2, padY: 0 });
    // store hours, taped up
    R(g, '#f4f4f0', 548, 146, 26, 18); Y.signText(g, 'HOURS', 548, 147, 26, 5, { face: 'small', col: '#141418', pad: 1, padY: 0 }); for (let k = 0; k < 4; k++) R(g, '#5a5a5a', 551, 155 + k * 2, 20, 1);
    // COME ON UP! with its red arrows
    const cx = DOOR_X - 38, cy = 84;
    R(g, '#2a2a2a', cx - 5, cy - 1, 86, 30); R(g, '#f6f4ec', cx - 4, cy, 84, 28); // a margin round the lettering
    Y.signText(g, 'COME ON UP!', cx + 2, cy + 14, 72, 11, { face: 'black', col: '#c81e1a', pad: 0, padY: 0, max: 14 });
    for (const ax of [cx + 14, cx + 38, cx + 62]) { poly(g, '#c81e1a', [ax - 6, cy + 8, ax, cy + 2, ax + 6, cy + 8]); R(g, '#c81e1a', ax - 2, cy + 8, 4, 5); }
    // the glass door to the stairs: you can see the steps going up
    const dx = DOOR_X - 20, dy = 112;
    R(g, '#7a7e84', dx - 3, dy - 3, 46, BASE_Y - dy + 3); R(g, '#3a3e44', dx, dy, 40, BASE_Y - dy);
    for (let k = 0; k < 9; k++) { R(g, '#6a6e74', dx + 2, BASE_Y - 8 - k * 6, 36, 2); R(g, '#4a4e54', dx + 2, BASE_Y - 6 - k * 6, 36, 4); }
    R(g, 'rgba(220,240,255,0.35)', dx, dy, 40, 18); R(g, '#f4f8ff', dx + 8, dy + 4, 24, 2); glow(g, dx + 20, dy + 10, 30, 'rgba(240,248,255,0.4)');
    R(g, '#9aa0a8', dx + 34, dy + 50, 3, 16); R(g, 'rgba(255,255,255,0.25)', dx + 4, dy + 2, 3, BASE_Y - dy - 4);
    R(g, '#9aa0a8', dx - 3, dy - 3, 46, 3); R(g, '#9aa0a8', dx - 3, dy - 3, 3, BASE_Y - dy + 3); R(g, '#9aa0a8', dx + 40, dy - 3, 3, BASE_Y - dy + 3);
    R(g, '#f4f4f0', dx + 12, dy + 40, 16, 10); Y.signText(g, 'OPEN', dx + 12, dy + 40, 16, 10, { face: 'small', col: '#c81e1a', pad: 0, padY: 0 });
    // the other door (the shop downstairs), and a doorbell plate
    R(g, '#5a4a34', 760, 120, 40, BASE_Y - 120); R(g, '#7a6a50', 763, 123, 34, BASE_Y - 123); R(g, '#6a8a9a', 767, 128, 26, 28); R(g, '#c8a040', 792, 150, 2, 4);
  }
  function exterior(g, rnd) {
    neighbor(g, rnd, 0, 300, '#7a5a48', 26, 'BAGELS  BIALYS  COFFEE');
    storefront(g, rnd);
    neighbor(g, rnd, 820, 200, '#6a5a52', 40, 'TAILOR  ALTERATIONS', { face: 'italic' });
    // sidewalk and Murray Ave
    R(g, '#a8a8a4', 0, BASE_Y, EXT_END + 40, CURB_Y - BASE_Y); for (let x = 0; x < EXT_END + 40; x += 30) R(g, '#8e8e8a', x, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(g, rnd, 0, EXT_END + 40);
    R(g, '#d8d8d4', 0, BASE_Y, EXT_END + 40, 1);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#4a4a4e'); st.addColorStop(1, '#3a3a3e');
    g.fillStyle = st; g.fillRect(0, CURB_Y, EXT_END + 40, H - CURB_Y);
    R(g, '#c8c8c4', 0, CURB_Y, EXT_END + 40, 2); R(g, '#2a2a2e', 0, CURB_Y + 2, EXT_END + 40, 2);
    for (let x = 10; x < EXT_END + 40; x += 60) R(g, '#e8d040', x, 236, 30, 2); // the centre line
    Y.BGU.streetDetail(g, rnd, 0, EXT_END + 40, CURB_Y + 4, H);
    Y.BGU.lampPost(g, 297); Y.BGU.lampPost(g, 816); Y.BGU.meter(g, 150); Y.BGU.meter(g, 540); Y.BGU.hydrant(g, 312); // lamps at the party walls, clear of the shop signs
    // a bike rack with one bike, a sidewalk sign
    R(g, '#3a3a40', 600, BASE_Y + 4, 2, 14); R(g, '#3a3a40', 616, BASE_Y + 4, 2, 14); R(g, '#3a3a40', 600, BASE_Y + 4, 18, 2);
    g.strokeStyle = '#2a8a5a'; g.lineWidth = 2; for (const bx of [596, 624]) { g.beginPath(); g.arc(bx, BASE_Y + 14, 7, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(596, BASE_Y + 14); g.lineTo(606, BASE_Y + 4); g.lineTo(618, BASE_Y + 4); g.lineTo(624, BASE_Y + 14); g.stroke();
    poly(g, '#2a2a2e', [547, BASE_Y + 24, 566, BASE_Y - 6, 585, BASE_Y + 24]); R(g, '#2a2a2e', 546, BASE_Y - 3, 40, 20); R(g, '#f4f4f0', 547, BASE_Y - 2, 38, 18);
    Y.signText(g, 'RECORDS', 547, BASE_Y, 38, 5, { face: 'small', col: '#c81e1a', pad: 2, padY: 0 }); Y.signText(g, 'UPSTAIRS', 547, BASE_Y + 7, 38, 5, { face: 'small', col: '#141418', pad: 2, padY: 0 }); poly(g, '#c81e1a', [563, BASE_Y + 13, 569, BASE_Y + 13, 566, BASE_Y + 16]);
  }

  // -------- upstairs
  const BIN_STYLES = [['#141416', '#2a2a2e', '#0a0a0c'], ['#7a5030', '#9a6a40', '#5a3a20'], ['#1e1e22', '#34343a', '#101014']];
  // a browser bin, end-on to the camera: compartments of records in plastic sleeves, the
  // front one in each leaning back to show its cover, divider cards sticking up
  function bin(g, rnd, x, w, cards, style) {
    const top = BASE_Y - 40, [base, lite, dark] = BIN_STYLES[style || 0];
    R(g, dark, x, top - 3, w, 6);
    for (let cx = x + 2; cx < x + w - 18; cx += 20) {
      for (let k = 0; k < 17; k += 2) { const h = 9 + Math.floor(rnd() * 3); R(g, sp(rnd), cx + k, top - h, 2, h); R(g, SLEEVE, cx + k, top - h - 1, 2, 1); }
      if (rnd() < 0.85) cover(g, rnd, cx + 1, top - 12, 16, 12);
      R(g, lite, cx + 18, top - 4, 1, 4);
    }
    R(g, dark, x, top, w, 40); R(g, lite, x, top, w, 2); R(g, base, x + 1, top + 2, w - 2, 14);
    for (let k = x + 40; k < x + w - 10; k += 40) R(g, dark, k, top + 2, 1, 14);
    R(g, dark, x, top + 16, w, 2);
    // the open shelf under the bin: boxes and stacks of overflow
    R(g, '#141416', x + 2, top + 18, w - 4, 22);
    for (let k = x + 4; k < x + w - 20;) {
      const kind = rnd(), bw = 18 + Math.floor(rnd() * 10);
      if (kind < 0.55) { R(g, '#5a3e22', k, top + 22, bw, 18); R(g, ['#b88a50', '#c8a068', '#a87c48'][Math.floor(rnd() * 3)], k + 1, top + 23, bw - 2, 16); R(g, '#d8c8a0', k + bw / 2 - 2, top + 23, 4, 16); }
      else if (kind < 0.85) for (let j = 0; j < bw - 2; j += 1) R(g, sp(rnd), k + j, top + 26, 1, 14);
      k += bw + 2;
    }
    R(g, lite, x, top + 38, w, 2); R(g, dark, x + 3, BASE_Y - 2, 4, 2); R(g, dark, x + w - 7, BASE_Y - 2, 4, 2);
    for (let i = 0; i < w / 6; i++) R(g, 'rgba(255,255,255,0.06)', x + rnd() * w, top + 3 + rnd() * 12, 3, 1); // scuffs
    for (const [cx, t, o] of cards || []) { const cw = (o && o.w) || Math.max(22, Math.min(64, t.length * 4 + 8)), ch = (o && o.h) || 14; card(g, x + cx, top - 12 - ch, cw, ch, t, o); }
    if (rnd() < 0.5) { const px = x + 10 + rnd() * (w - 50); R(g, '#f4f0e0', px, top + 4, 22, 9); Y.signText(g, ['$5', '$8', '2/$10', '$3', '$1'][Math.floor(rnd() * 5)], px, top + 4, 22, 9, { face: 'tall', col: '#c81e1a', pad: 1, padY: 0 }); }
  }
  function letters(a, b) { const out = []; for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) out.push(String.fromCharCode(c)); return out; }
  function binRun(g, rnd, x, w, labels, style, big) { // alphabet tabs evenly along a bin, plus a big section card or two
    const span = big && big.length ? Math.min(...big.map((b) => b[0])) - 10 : w - 30; // tabs stop short of the big card
    const cards = labels.map((t, i) => [6 + Math.round(i * Math.min(20, (span - 12) / Math.max(1, labels.length - 1))), t, { face: 'tall', w: 12, h: 10, pad: 1 }]);
    bin(g, rnd, x, w, cards.concat(big || []), style);
  }
  function stairs(g, rnd, x) { // the top of the stairs: banister and balusters around the stairwell
    R(g, '#d8d4cc', x, 96, 110, BASE_Y - 96); // the stairwell wall
    for (let k = 0; k < 7; k++) R(g, '#9a9690', x + 10 + k * 14, 150 - k * 8, 14, 2);
    R(g, '#5a3a22', x, BASE_Y - 34, 120, 4); R(g, '#7a5232', x, BASE_Y - 34, 120, 1);
    for (let k = x + 4; k < x + 118; k += 8) R(g, '#f0eee8', k, BASE_Y - 30, 2, 30);
    R(g, '#5a3a22', x + 116, BASE_Y - 42, 8, 42); R(g, '#7a5232', x + 115, BASE_Y - 44, 10, 3);
    card(g, x + 20, 108, 70, 22, 'WATCH YOUR STEP', { face: 'tall', col: '#c81e1a' });
  }
  function counter(g, rnd, x) {
    // behind the counter: new arrivals faced out on the wall, a WE BUY RECORDS card
    R(g, '#f6f4ee', x + 20, 58, 300, 52); for (let r = 0; r < 2; r++) for (let k = 0; k < 13; k++) cover(g, rnd, x + 26 + k * 22, 64 + r * 22, 18);
    card(g, x + 90, 46, 150, 14, 'NEW ARRIVALS  -  ASK AT COUNTER', { face: 'tall', col: '#c81e1a' });
    // the counter itself: plywood front plastered with stickers and flyers
    R(g, '#3a2a1a', x + 10, BASE_Y - 46, 290, 46); R(g, '#a87c50', x + 12, BASE_Y - 44, 286, 42); R(g, '#5a3e24', x + 6, BASE_Y - 50, 300, 5); R(g, '#c89868', x + 6, BASE_Y - 50, 300, 1);
    for (let i = 0; i < 22; i++) R(g, ['#f4f0e0', '#c02020', '#e8c040', '#40a0c0', '#3a8a3a', '#141418'][i % 6], x + 20 + rnd() * 270, BASE_Y - 40 + rnd() * 30, 6 + rnd() * 9, 4 + rnd() * 6);
    card(g, x + 110, BASE_Y - 40, 90, 20, 'WE BUY RECORDS', { face: 'black', col: '#c81e1a' });
    // turntable, register, stacks being priced, a box of 45s
    R(g, '#1a1a1a', x + 30, BASE_Y - 58, 44, 8); g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(x + 48, BASE_Y - 57, 8, 0, 7); g.fill(); R(g, '#c03020', x + 47, BASE_Y - 58, 2, 2); R(g, '#c8ccd2', x + 66, BASE_Y - 64, 2, 9);
    R(g, '#3a3a40', x + 160, BASE_Y - 66, 32, 16); R(g, '#40e060', x + 164, BASE_Y - 64, 14, 4); R(g, '#c8ccd2', x + 192, BASE_Y - 58, 14, 8);
    for (let k = 0; k < 4; k++) cover(g, rnd, x + 100 + k * 1, BASE_Y - 70 + k * 4, 18, 4);
    for (let j = 0; j < 3; j++) for (let k = 0; k < 18; k += 2) R(g, sp(rnd), x + 220 + j * 22 + k / 2, BASE_Y - 62, 1, 12);
    R(g, '#b88a50', x + 268, BASE_Y - 64, 26, 14); R(g, '#d8c8a0', x + 279, BASE_Y - 64, 4, 14);
    R(g, '#f4f0e0', x + 225, BASE_Y - 76, 46, 10); Y.signText(g, 'CASH ONLY?', x + 225, BASE_Y - 76, 46, 10, { face: 'small', col: '#141418' });
  }
  function standee(g, x) { // a cardboard cut-out rocker holding up a record (original, nobody in particular)
    const b = BASE_Y;
    poly(g, '#a8845a', [x + 10, b, x + 14, b - 60, x + 18, b]); // the easel back
    R(g, '#2a2a34', x - 8, b - 34, 7, 34); R(g, '#2a2a34', x + 1, b - 34, 7, 34); R(g, '#f4f4f4', x - 9, b - 3, 9, 3); R(g, '#f4f4f4', x + 1, b - 3, 9, 3);
    R(g, '#1a1a1a', x - 11, b - 62, 22, 30); R(g, '#c03020', x - 4, b - 62, 8, 26); R(g, '#3a3a3a', x - 11, b - 62, 2, 30); // jacket, red tee
    R(g, '#1a1a1a', x - 17, b - 60, 6, 20); R(g, '#e8b898', x - 17, b - 42, 6, 5); // arm down
    R(g, '#1a1a1a', x + 11, b - 72, 6, 14); // arm up, holding the record
    g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(x + 17, b - 82, 11, 0, 7); g.fill(); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(x + 17, b - 82, 3.5, 0, 7); g.fill();
    R(g, '#e8b898', x - 5, b - 74, 10, 12); R(g, '#3a2414', x - 9, b - 80, 18, 8); R(g, '#3a2414', x - 10, b - 74, 4, 12); R(g, '#3a2414', x + 6, b - 74, 4, 12); // big hair
    R(g, '#141418', x - 4, b - 70, 9, 3); R(g, '#c06060', x - 2, b - 65, 4, 1);
    R(g, 'rgba(255,255,255,0.12)', x - 11, b - 80, 2, 80);
  }
  function ladder(g, x) { // aluminum stepladder
    const b = BASE_Y, t = b - 96;
    g.strokeStyle = '#a8acb2'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, b); g.lineTo(x + 14, t); g.lineTo(x + 28, b); g.stroke();
    g.strokeStyle = '#c8ccd2'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 1, b); g.lineTo(x + 15, t); g.stroke();
    for (let k = 1; k < 7; k++) { const y = b - k * 13, half = 14 * (1 - k * 13 / 96); R(g, '#8a8e94', x + 14 - half, y, half + 2, 3); }
    R(g, '#c03020', x + 8, t - 2, 14, 5); R(g, '#1a1a1a', x - 2, b - 2, 5, 2); R(g, '#1a1a1a', x + 26, b - 2, 5, 2);
  }
  function fortyFives(g, rnd, x) { // a rack of 45s in paper sleeves, by the back wall
    R(g, '#3a2614', x, BASE_Y - 64, 120, 64); R(g, '#6a4a2a', x + 2, BASE_Y - 62, 116, 60);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) {
      const sx = x + 5 + k * 16, sy = BASE_Y - 58 + r * 19;
      R(g, ['#e8e0d0', '#c8a878', '#e8c040', '#c03020', '#2a5aa0'][Math.floor(rnd() * 5)], sx, sy, 14, 14); g.fillStyle = '#141418'; g.beginPath(); g.arc(sx + 7, sy + 7, 5, 0, 7); g.fill(); R(g, '#e8e0d0', sx + 6, sy + 6, 2, 2);
    }
    card(g, x + 36, BASE_Y - 82, 48, 16, "45's", { face: 'black', col: '#141418' });
  }
  function bigShelf(g, rnd, x, w) { // floor-to-ceiling shelving close up, boxes on top
    R(g, '#4a3018', x, 54, w, BASE_Y - 54); R(g, '#8a6038', x + 2, 54, w - 4, BASE_Y - 54);
    for (let y = 58; y < BASE_Y - 10; y += 24) { R(g, '#3a2614', x + 4, y, w - 8, 20); for (let k = x + 5; k < x + w - 5; k += 2) { const h = 18 - (rnd() < 0.15 ? 3 : 0); R(g, rnd() < 0.1 ? '#e8e4dc' : sp(rnd), k, y + 20 - h, 2, h); } R(g, '#b88a58', x + 2, y + 20, w - 4, 4); }
    for (let k = x + 2; k < x + w - 20; k += 26) { R(g, '#6a4a28', k, 34, 24, 20); R(g, '#c8a068', k + 1, 35, 22, 18); R(g, '#d8c8a0', k + 10, 35, 4, 18); }
  }

  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d'), rnd = Y.rng(1299);
    exterior(g, rnd);
    // ---- upstairs: the floor first
    const x0 = INT_X - 40;
    const fl = g.createLinearGradient(0, BASE_Y, 0, H); fl.addColorStop(0, '#9c9e9c'); fl.addColorStop(1, '#8a8c8a');
    g.fillStyle = fl; g.fillRect(x0, BASE_Y, w - x0, H - BASE_Y);
    for (let i = 0; i < (w - x0) / 2; i++) R(g, rnd() < 0.5 ? 'rgba(70,70,68,0.22)' : 'rgba(255,255,255,0.12)', x0 + rnd() * (w - x0), BASE_Y + rnd() * (H - BASE_Y), 2 + rnd() * 10, 1);
    for (let x = x0 + 200; x < w; x += 420) { R(g, 'rgba(60,60,58,0.35)', x, BASE_Y, 1, H - BASE_Y); } // saw-cut joints
    for (let i = 0; i < 26; i++) { const sx = x0 + rnd() * (w - x0), sy = BASE_Y + 6 + rnd() * 80; g.fillStyle = 'rgba(70,64,56,0.12)'; g.beginPath(); g.ellipse(sx, sy, 10 + rnd() * 20, 3 + rnd() * 4, 0, 0, 7); g.fill(); } // stains
    // the long grey carpet runner down the main aisle
    R(g, '#4a4e54', x0 + 140, 204, w - x0 - 140, 30); R(g, '#5c6066', x0 + 142, 206, w - x0 - 144, 26); R(g, '#6a6e74', x0 + 142, 206, w - x0 - 144, 1);
    for (let i = 0; i < (w - x0) / 3; i++) R(g, 'rgba(40,44,50,0.25)', x0 + 142 + rnd() * (w - x0 - 144), 207 + rnd() * 24, 2, 1);
    for (let x = x0 + 900; x < w; x += 1100) { R(g, '#b8b8b0', x, 204, 4, 30); R(g, 'rgba(200,200,190,0.6)', x + 4, 204, 1, 30); } // duct-tape seams
    // fluorescent light lying on the concrete
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let x = x0 + 60; x < w; x += 184) { const pg = g.createRadialGradient(x, BASE_Y + 30, 2, x, BASE_Y + 30, 70); pg.addColorStop(0, 'rgba(220,235,255,0.12)'); pg.addColorStop(1, 'rgba(220,235,255,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(x, BASE_Y + 30, 70, 14, 0, 0, 7); g.fill(); }
    g.restore();
    // ---- the store
    stairs(g, rnd, INT_X - 20);
    counter(g, rnd, S.counter);
    // the aisles (RUN, above), left to right
    let cx = 0;
    for (const { it, x: ix } of layout()) {
      const [kind, iw] = it; cx = ix;
      if (kind === 'bin') { if (it[2]) binRun(g, rnd, cx, iw, it[2], it[3], it[4]); else bin(g, rnd, cx, iw, it[4], it[3]); }
      else if (kind === 'shelf') bigShelf(g, rnd, cx, iw);
      else if (kind === 'ladder') ladder(g, cx);
      else if (kind === '45s') fortyFives(g, rnd, cx);
      else if (kind === 'standee') standee(g, cx + 16);
      else if (kind === 'boxes') for (let k = 0; k < 5; k++) { const bx = cx + k * 34, n = 2 + (k % 3); for (let j = 0; j < n; j++) { R(g, '#5a3e22', bx, BASE_Y - 22 - j * 22, 30, 22); R(g, '#c8a068', bx + 1, BASE_Y - 21 - j * 22, 28, 20); R(g, '#d8c8a0', bx + 13, BASE_Y - 21 - j * 22, 4, 20); if ((j + k) % 3 === 0) { R(g, '#f4f4f0', bx + 2, BASE_Y - 16 - j * 22, 26, 8); Y.signText(g, ['AS IS', 'ESTATE', "78's", 'JAZZ?'][(j + k) % 4], bx + 2, BASE_Y - 16 - j * 22, 26, 8, { face: 'small', col: '#141418', pad: 1 }); } } }
      else if (kind === 'door') { R(g, '#f6f4ee', cx, 96, 60, BASE_Y - 96); R(g, '#c8c4bc', cx + 2, 98, 56, BASE_Y - 98); R(g, '#9a9690', cx + 48, 130, 3, 8); card(g, cx + 6, 106, 48, 16, 'EMPLOYEES ONLY', { face: 'small', col: '#c81e1a' }); }
      cx += iw;
    }
    Y.RECORDS_END = cx;
    Y.BGU.baseShadow(g, x0, w, BASE_Y, 0.25);
    return c;
  }

  // ---------------------------------------------------------------- moving bits
  function anim(g, cx, t) {
    const tx = S.counter + 48 - cx; // the counter turntable keeps spinning
    if (tx > -10 && tx < W + 10) { const a = t * 0.3; R(g, '#e8c040', Math.round(tx + Math.cos(a) * 5), Math.round(BASE_Y - 57 + Math.sin(a) * 1.5), 1, 1); }
  }
  function fore(g, cx, t) {
    if (cx < INT_X - 200) return; // out on the street there is no ceiling
    // two-tube fluorescent fixtures hanging close to the camera; one of them flickers
    for (let x = INT_X + 120, i = 0; x < LEN + W; x += 260, i++) {
      const sx = Math.round((x - cx) * 1.12 - 30);
      if (sx < -80 || sx > W + 20) continue;
      R(g, '#6a6e74', sx + 10, 0, 1, 6); R(g, '#6a6e74', sx + 58, 0, 1, 6);
      R(g, '#c8ccd2', sx, 6, 70, 6); R(g, '#e8ecf0', sx, 6, 70, 1);
      const off = i % 5 === 3 && (Math.sin(t * 0.7) > 0.6 || Math.sin(t * 0.13) > 0.92);
      R(g, off ? '#9aa0a8' : '#ffffff', sx + 3, 12, 64, 2); R(g, off ? '#8a9098' : '#f4f8ff', sx + 3, 15, 64, 2);
      if (!off) glow(g, sx + 35, 15, 44, 'rgba(235,245,255,0.35)');
    }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.records = () => new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildBack(), par: PAR_BACK }, { c: buildMid(), par: PAR_MID }],
    near: buildNear(),
    anim, fore,
    grade: makeGrade({ top: 'rgba(220,236,255,0.06)', bottom: 'rgba(0,0,0,0.05)', vig: 'rgba(0,0,10,0.22)' }),
  });
  Y.RECORDS_GEO = { S, LEN, EXT_END, INT_X, DOOR_X };
})(window.Y);
