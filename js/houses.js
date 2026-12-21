'use strict';
// Neighborhood houses, drawn in code. Bloomfield: narrow two-story brick and frame rowhouses with
// raised porches, striped aluminum awnings, iron railings and a Mary statue in the yard. Millvale:
// tall frame houses up the hillside, perched on stone retaining walls with long concrete steps.
(function (Y) {
  const { R, poly, glow, brickTex, stoneTex, grime, winDetail, LIT, BASE_Y } = Y.BGU;

  // ---------------------------------------------------------------- shared bits
  function siding(g, x, y, w, h, col, step) { // painted clapboard / vinyl siding
    R(g, col, x, y, w, h);
    step = step || 3;
    for (let yy = y + step; yy < y + h; yy += step) { R(g, Y.shade(col, 0.82), x, yy, w, 1); R(g, Y.lighten(col, 0.08), x, yy + 1, w, 1); }
  }
  function insulbrick(g, rnd, x, y, w, h) { // tar-paper "brick" siding, a Pittsburgh classic
    R(g, '#6a6460', x, y, w, h);
    for (let yy = y, r = 0; yy < y + h; yy += 4, r++) for (let xx = x - (r % 2) * 4; xx < x + w; xx += 8) {
      const c = ['#8a3e2e', '#94452f', '#7e3a2c', '#9a4a34'][Math.floor(rnd() * 4)];
      const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + 7);
      if (x1 > x0) R(g, c, x0, yy, x1 - x0, 3);
    }
    for (let k = 0; k < 2; k++) if (rnd() < 0.5) R(g, '#2a2626', x + rnd() * (w - 10), y + rnd() * (h - 8), 4 + rnd() * 6, 3 + rnd() * 4); // torn patches
  }
  function shingles(g, rnd, x, y, w, h, col) { // asbestos shingle siding
    R(g, Y.shade(col, 0.7), x, y, w, h);
    for (let yy = y, r = 0; yy < y + h; yy += 6, r++) for (let xx = x - (r % 2) * 5; xx < x + w; xx += 10) {
      const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + 9);
      if (x1 > x0) { R(g, Y.shade(col, 0.95 + rnd() * 0.1), x0, yy, x1 - x0, 5); R(g, Y.lighten(col, 0.12), x0, yy, x1 - x0, 1); }
    }
  }
  function sash(g, rnd, x, y, w, h, trim, o) { // a double-hung window with its trim, sill and lintel
    o = o || {};
    R(g, trim, x - 2, y - 2, w + 4, h + 4);
    const lit = o.lit != null ? o.lit : rnd() < 0.45, lc = LIT[Math.floor(rnd() * LIT.length)];
    R(g, lit ? lc : '#2a2838', x, y, w, h);
    winDetail(g, rnd, x, y, w, h, lit ? lc : null);
    R(g, trim, x, y + Math.floor(h / 2), w, 1); // meeting rail
    if (!lit && rnd() < 0.5) { g.globalAlpha = 0.5; R(g, ['#e8e0c8', '#c8d8e8', '#e8c8c8'][Math.floor(rnd() * 3)], x, y, w, Math.floor(h * (0.3 + rnd() * 0.3))); g.globalAlpha = 1; } // blinds half down
    R(g, Y.shade(trim, 0.8), x - 3, y + h + 2, w + 6, 2); // sill
    if (o.lintel) R(g, o.lintel, x - 3, y - 4, w + 6, 3);
    if (o.ac) { // window air conditioner
      R(g, '#a8acb0', x - 1, y + h - 7, w + 2, 8); R(g, '#7a7e84', x - 1, y + h + 1, w + 2, 1);
      for (let k = 0; k < w; k += 2) R(g, '#6a6e74', x + k, y + h - 5, 1, 4);
    }
    return lit;
  }
  function mary(g, x, y) { // Mary on the half shell: a statue in a blue-painted grotto
    g.fillStyle = '#e8e4dc'; g.beginPath(); g.ellipse(x, y - 9, 7, 11, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#5a8ad0'; g.beginPath(); g.ellipse(x, y - 9, 6, 10, 0, Math.PI, 0); g.fill();
    R(g, '#e8e4dc', x - 7, y - 9, 14, 9);
    R(g, '#5a8ad0', x - 6, y - 9, 12, 8);
    R(g, '#f4f4f0', x - 2, y - 16, 4, 14); R(g, '#f4f4f0', x - 1, y - 18, 2, 2); R(g, '#8ab0e8', x - 2, y - 15, 4, 2);
    R(g, '#c8c0b0', x - 8, y - 1, 16, 2);
    for (let k = 0; k < 3; k++) { R(g, ['#d02828', '#f0d040', '#e8e8f0'][k], x - 6 + k * 5, y - 3, 2, 2); R(g, '#3a7a2a', x - 6 + k * 5, y - 1, 2, 1); }
  }
  function flag(g, x, y, kind) {
    R(g, '#c8c8c8', x, y, 1, 18);
    if (kind === 'it') { R(g, '#2a8a3a', x + 1, y + 1, 4, 9); R(g, '#f4f4f0', x + 5, y + 1, 4, 9); R(g, '#c82828', x + 9, y + 1, 4, 9); }
    else if (kind === 'us') { for (let k = 0; k < 5; k++) R(g, k % 2 ? '#f4f4f0' : '#c82828', x + 1, y + 1 + k * 2, 12, 2); R(g, '#2a3a8a', x + 1, y + 1, 5, 5); }
    else { R(g, '#141414', x + 1, y + 1, 12, 9); R(g, '#ffb612', x + 1, y + 4, 12, 2); R(g, '#ffb612', x + 5, y + 2, 2, 6); }
  }
  function dish(g, x, y) { g.fillStyle = '#d8d8d8'; g.beginPath(); g.ellipse(x, y, 4, 5, -0.4, 0, 7); g.fill(); R(g, '#8a8a8a', x, y, 5, 1); R(g, '#6a6a6a', x + 4, y - 1, 2, 2); }
  function steps(g, x, yTop, w, n, col) { // concrete steps facing the street, widening as they come down
    const h = (BASE_Y + 2 - yTop) / n;
    for (let k = 0; k < n; k++) {
      const yy = yTop + k * h, ww = w + k * 1.2;
      R(g, Y.shade(col, 0.82), x - (ww - w) / 2, yy, ww, h); R(g, Y.lighten(col, 0.1), x - (ww - w) / 2, yy, ww, 1);
    }
  }

  function winAwning(g, x, y, w, ac) { // a little striped aluminum awning over an upper window
    const x0 = x - 3, x1 = x + w + 3, y0 = y - 6, y1 = y + 3;
    R(g, 'rgba(0,0,0,0.25)', x, y + 3, w, 3);
    for (let i = 0; x0 + i < x1; i += 3) poly(g, ac[(i / 3) % 2], [x0 + i, y0, Math.min(x1, x0 + i + 3), y0, Math.min(x1, x0 + i + 3), y1, x0 + i, y1]);
    R(g, Y.shade(ac[0], 0.7), x0, y0 - 1, x1 - x0, 1);
    for (let i = 0; x0 + i < x1; i += 3) { g.fillStyle = ac[(i / 3) % 2]; g.beginPath(); g.arc(x0 + i + 1.5, y1, 1.5, 0, Math.PI); g.fill(); }
    poly(g, Y.shade(ac[0], 0.8), [x0, y0, x0, y1, x0 - 1, y1]); poly(g, Y.shade(ac[0], 0.8), [x1, y0, x1, y1, x1 + 1, y1]);
  }

  // ---------------------------------------------------------------- Bloomfield
  // kind: 'brick' (flat roof, bracketed cornice), 'frame' (front gable, siding), 'insul', 'shingle'
  const AWN = [['#2a6a3a', '#f0ece0'], ['#6a3a1a', '#e8d8b0'], ['#8a1e2a', '#f4f0e8'], ['#1e3a6a', '#f0f0f0'], ['#3a5a3a', '#e8e0a0']];
  function bloom(g, rnd, x, w, o) {
    o = o || {};
    const kind = o.kind || ['brick', 'frame', 'insul', 'shingle'][Math.floor(rnd() * 4)];
    const col = o.col || (kind === 'brick' ? ['#9a5a44', '#8a4a3a', '#a86a4a', '#7a4a3a'][Math.floor(rnd() * 4)] : kind === 'frame' ? ['#d8d0b0', '#b8c8c0', '#e0d8c8', '#c8b890', '#9aa8b8', '#e8e0d0'][Math.floor(rnd() * 6)] : ['#a8c0a8', '#c0b8a8', '#b8c0c8'][Math.floor(rnd() * 3)]);
    const trim = o.trim || ['#f0ece0', '#e8e0c8', '#3a2a1a', '#2a3a2a'][Math.floor(rnd() * 4)];
    const gable = kind !== 'brick' && rnd() < 0.75;
    const top = gable ? 66 + Math.floor(rnd() * 6) : 52 + Math.floor(rnd() * 10), porchY = 136;
    // walls
    if (kind === 'brick') brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    else if (kind === 'insul') insulbrick(g, rnd, x, top, w, BASE_Y - top);
    else if (kind === 'shingle') shingles(g, rnd, x, top, w, BASE_Y - top, col);
    else siding(g, x, top, w, BASE_Y - top, col);
    if (kind !== 'brick') { R(g, trim, x, top, 2, BASE_Y - top); R(g, trim, x + w - 2, top, 2, BASE_Y - top); } // corner boards
    // roof
    if (gable) {
      const peak = top - 26 - Math.floor(rnd() * 6), rc = ['#3a3a40', '#4a3028', '#2e3a44'][Math.floor(rnd() * 3)];
      poly(g, rc, [x - 4, top + 1, x + w + 4, top + 1, x + w / 2, peak - 2]);
      for (let k = 1; k < 6; k++) { const yy = peak + (top - peak) * k / 6; const hw = (w / 2 + 4) * k / 6; R(g, Y.shade(rc, 0.8), x + w / 2 - hw, yy, hw * 2, 1); }
      // gable wall inset, with an attic window
      if (kind === 'insul') poly(g, '#8a3e2e', [x + 3, top, x + w - 3, top, x + w / 2, peak + 3]);
      else poly(g, kind === 'shingle' ? col : Y.shade(col, 0.96), [x + 3, top, x + w - 3, top, x + w / 2, peak + 3]);
      poly(g, trim, [x + w / 2 - 6, top - 3, x + w / 2 + 6, top - 3, x + w / 2, top - 10]);
      R(g, rnd() < 0.4 ? LIT[0] : '#2a2838', x + w / 2 - 3, top - 8, 6, 5);
      R(g, trim, x - 4, top, w + 8, 2);
      if (rnd() < 0.3) dish(g, x + w - 14, top - 8);
    } else {
      // flat roof: a bracketed sheet-metal cornice with dentils, or a plain parapet with clay tile coping
      if (o.parapet || (o.parapet == null && rnd() < 0.35)) {
        R(g, Y.shade(col, 0.85), x, top - 6, w, 6); R(g, '#a85a3a', x - 2, top - 8, w + 4, 3); for (let k = x - 2; k < x + w + 2; k += 4) R(g, '#7a3a2a', k + 3, top - 8, 1, 3);
        for (let k = x + 6; k < x + w - 6; k += 8) R(g, Y.shade(col, 0.6), k, top - 3, 4, 1);
        R(g, '#c8c0b0', x + w / 2 - 10, top + 2, 20, 4); // a stone date panel
      } else {
      const cc = o.cornice || ['#3a2a20', '#2a2a30', '#e8e0c8', '#5a3a2a'][Math.floor(rnd() * 4)];
      R(g, cc, x - 2, top - 8, w + 4, 8); R(g, Y.lighten(cc, 0.2), x - 2, top - 8, w + 4, 1);
      for (let k = x + 2; k < x + w - 2; k += 4) R(g, Y.shade(cc, 0.7), k, top - 3, 2, 2);
      for (const bx of [x - 1, x + w / 2 - 2, x + w - 3]) { R(g, cc, bx, top - 8, 4, 12); R(g, Y.shade(cc, 0.7), bx, top + 2, 4, 2); }
      }
      if (rnd() < 0.35) dish(g, x + 10 + rnd() * (w - 20), top - 13);
    }
    // second floor windows
    const n = w >= 78 ? 2 : 1, ww = 12, wh = 18, wy = top + 14 + (gable ? 0 : 4);
    const acI = rnd() < 0.35 ? Math.floor(rnd() * n) : -1;
    const upAwn = o.upAwn !== undefined ? o.upAwn : (kind !== 'frame' && rnd() < 0.45 ? AWN[Math.floor(rnd() * AWN.length)] : null);
    for (let i = 0; i < n; i++) {
      const wx = n === 1 ? x + w / 2 - ww / 2 : x + 12 + i * (w - 24 - ww);
      sash(g, rnd, wx, wy, ww, wh, kind === 'brick' ? '#e8e0d0' : trim, { lintel: kind === 'brick' ? '#c8b8a0' : null, ac: i === acI });
      if (upAwn) winAwning(g, wx, wy, ww, upAwn);
    }
    // first floor: door one side, picture window the other
    const doorLeft = rnd() < 0.5, dw = 11, dx = doorLeft ? x + 9 : x + w - 9 - dw, dy = porchY - 26;
    R(g, trim, dx - 2, dy - 3, dw + 4, 29); R(g, ['#4a2a1a', '#2a3a5a', '#6a1a1a', '#f0ece0'][Math.floor(rnd() * 4)], dx, dy, dw, 26);
    R(g, LIT[1], dx + 2, dy + 3, dw - 4, 6); R(g, '#d8b060', dx + dw - 3, dy + 14, 2, 2);
    const hnum = String(4000 + Math.floor(rnd() * 900)); // house number: drawn on the porch roof front below, where the awning can't cover it
    R(g, '#2a2a2a', doorLeft ? dx + dw + 3 : dx - 7, dy + 6, 5, 7); // mailbox
    const px = doorLeft ? x + w - 34 : x + 10;
    sash(g, rnd, px, porchY - 24, 22, 18, kind === 'brick' ? '#e8e0d0' : trim, {});
    // porch floor and foundation
    const fnd = kind === 'brick' ? Y.shade(col, 0.8) : '#8a8478';
    if (kind === 'brick') brickTex(g, rnd, x, porchY + 3, w, BASE_Y - porchY - 3, Y.shade(col, 0.85)); else stoneTex(g, rnd, x, porchY + 3, w, BASE_Y - porchY - 3, fnd);
    { const bx = x + (doorLeft ? w - 22 : 8); R(g, '#5a5a5a', bx - 1, porchY + 11, 15, 10); for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 3; xx++) { R(g, '#b8c8d0', bx + xx * 4.5, porchY + 12 + yy * 4.5, 4, 4); R(g, '#e0ecf0', bx + xx * 4.5, porchY + 12 + yy * 4.5, 2, 1); } } // glass-block basement window
    R(g, '#9a9a9e', x + 1, porchY, w - 2, 3); R(g, '#c8c8cc', x + 1, porchY, w - 2, 1);
    // porch roof: striped aluminum awning (brick) or a shingled shed roof on wooden posts (frame)
    const awnY = porchY - 34, iron = kind === 'brick' || rnd() < 0.4;
    if (iron) {
      const ac = o.awn || AWN[Math.floor(rnd() * AWN.length)];
      poly(g, 'rgba(0,0,0,0.3)', [x + 1, awnY, x + w - 1, awnY, x + w - 1, awnY + 14, x + 1, awnY + 14]);
      for (let i = 0; i < w - 2; i += 5) poly(g, ac[(i / 5) % 2], [x + 1 + i, awnY - 4, x + 6 + i, awnY - 4, x + 6 + i, awnY + 6, x + 1 + i, awnY + 6]);
      R(g, Y.shade(ac[0], 0.7), x, awnY - 5, w, 2);
      for (let i = 0; i < w - 2; i += 5) { g.fillStyle = ac[(i / 5) % 2]; g.beginPath(); g.arc(x + 3.5 + i, awnY + 6, 2.5, 0, Math.PI); g.fill(); } // scalloped valance
      // ornamental iron posts
      for (const k of [x + 2, x + w - 4]) { R(g, '#f0f0f0', k, awnY + 7, 2, porchY - awnY - 7); for (let yy = awnY + 12; yy < porchY - 4; yy += 8) { R(g, '#f0f0f0', k - 2, yy, 6, 1); } }
    } else {
      const rc = '#3a3a40';
      poly(g, rc, [x - 2, awnY + 4, x + w + 2, awnY + 4, x + w, awnY - 4, x, awnY - 4]);
      R(g, trim, x - 2, awnY + 4, w + 4, 3);
      for (const k of [x + 2, x + w / 2 - 1, x + w - 5]) R(g, trim, k, awnY + 7, 3, porchY - awnY - 7);
    }
    { const nx = dx + dw / 2 - 10; R(g, '#2a2a2a', nx - 1, awnY - 4, 22, 10); R(g, '#e8e0c8', nx, awnY - 3, 20, 8); Y.signText(g, hnum, nx, awnY - 3, 20, 8, { face: 'small', col: '#2a2a2a', pad: 1, padY: 1 }); }
    // porch light by the door, already on; sometimes a hanging fern
    { const lx = doorLeft ? dx - 6 : dx + dw + 3; R(g, '#2a2a2a', lx, dy + 1, 3, 2); R(g, '#fff0c0', lx, dy + 3, 3, 4); glow(g, lx + 1.5, dy + 5, 14, 'rgba(255,220,150,0.5)'); }
    if (rnd() < 0.4) { const fx = doorLeft ? x + w - 18 : x + 14; R(g, '#3a3a3a', fx, awnY + 6, 1, 6); R(g, '#8a5a3a', fx - 4, awnY + 12, 9, 4); for (let k = 0; k < 5; k++) R(g, k % 2 ? '#4a8a3a' : '#3a7a2a', fx - 6 + k * 3, awnY + 13 + (k % 2) * 2, 2, 5 + (k % 3)); }
    // railing: iron balusters or wooden spindles, open where the steps come up
    const sx0 = dx - 3, sx1 = dx + dw + 3, railC = iron ? '#f0f0f0' : trim;
    R(g, railC, x + 1, porchY - 10, sx0 - x - 1, 2); R(g, railC, sx1, porchY - 10, x + w - 1 - sx1, 2);
    for (let k = x + 2; k < x + w - 1; k += iron ? 3 : 4) if (k < sx0 || k > sx1) R(g, railC, k, porchY - 8, 1, 8);
    if (rnd() < 0.5) for (let k = 0; k < 2; k++) { const fx = (k ? x + w - 12 : x + 4); if (fx > sx0 - 6 && fx < sx1) continue; R(g, '#a85a2a', fx, porchY - 14, 6, 4); R(g, '#d82828', fx, porchY - 16, 2, 2); R(g, '#d82828', fx + 3, porchY - 17, 2, 2); R(g, '#3a7a2a', fx + 1, porchY - 15, 4, 1); } // geraniums
    if (rnd() < 0.45) { R(g, '#e8e8e8', x + (doorLeft ? w - 24 : 18), porchY - 9, 7, 6); R(g, '#c8c8c8', x + (doorLeft ? w - 24 : 18), porchY - 13, 7, 4); } // plastic chair
    // stoop down to the sidewalk with a handrail
    steps(g, dx - 2, porchY + 3, dw + 4, 4, '#a8a8a4');
    g.strokeStyle = railC; g.lineWidth = 1; g.beginPath(); g.moveTo(sx1 + 1, porchY - 10); g.lineTo(sx1 + 4, BASE_Y - 8); g.lineTo(sx1 + 4, BASE_Y + 1); g.stroke();
    // yard: the Mary statue, flags
    if (o.mary || rnd() < 0.35) mary(g, doorLeft ? x + w - 16 : x + 14, BASE_Y + 1);
    const fr = rnd();
    if (fr < 0.28) flag(g, doorLeft ? x + 2 : x + w - 15, awnY + 10, 'it');
    else if (fr < 0.42) flag(g, doorLeft ? x + 2 : x + w - 15, awnY + 10, 'steel');
    // a downspout and the gas meter
    R(g, '#8a8a8a', x + w - 3, top, 2, BASE_Y - top); R(g, '#6a6a6a', x + w - 5, BASE_Y - 3, 5, 3);
    if (rnd() < 0.5) { R(g, '#7a7a70', x + 3, BASE_Y - 12, 6, 8); R(g, '#c8c8c0', x + 4, BASE_Y - 11, 4, 3); }
    grime(g, x, top, w, BASE_Y - top, 0.12);
    const sun = g.createLinearGradient(0, top, 0, porchY); sun.addColorStop(0, 'rgba(255,170,90,0.16)'); sun.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = sun; g.fillRect(x, top, w, porchY - top);
    return kind;
  }

  // ---------------------------------------------------------------- Millvale
  // A tall frame house up on the hillside: stone retaining wall at the sidewalk, long steps up.
  const MCOL = ['#e8e4d8', '#b8c8d8', '#e0d090', '#a8b898', '#c8a8a0', '#d8d8d0', '#8aa0b8', '#c86a5a'];
  function mill(g, rnd, x, w, o) {
    o = o || {};
    const col = o.col || MCOL[Math.floor(rnd() * MCOL.length)], trim = o.trim || (rnd() < 0.7 ? '#f0ece4' : '#3a3a40');
    const wallTop = o.wallTop || (128 + Math.floor(rnd() * 14)); // porch floor sits up on the hill
    const eave = wallTop - 76 - Math.floor(rnd() * 10), peak = eave - 24 - Math.floor(rnd() * 6);
    // siding body, steep front gable
    if (o.insul) insulbrick(g, rnd, x, eave, w, wallTop - eave); else siding(g, x, eave, w, wallTop - eave, col);
    R(g, trim, x, eave, 2, wallTop - eave); R(g, trim, x + w - 2, eave, 2, wallTop - eave);
    const rc = ['#3a3a40', '#4a3a34', '#2a3438', '#5a2a2a'][Math.floor(rnd() * 4)];
    poly(g, rc, [x - 5, eave + 2, x + w + 5, eave + 2, x + w / 2, peak - 3]);
    poly(g, o.insul ? '#8a3e2e' : Y.shade(col, 0.97), [x + 3, eave + 1, x + w - 3, eave + 1, x + w / 2, peak + 3]);
    for (let yy = peak + 6; yy < eave; yy += 3) { const hw = (w / 2 - 3) * (yy - peak - 3) / (eave - peak - 2); if (hw > 1) R(g, Y.shade(col, 0.84), x + w / 2 - hw, yy, hw * 2, 1); }
    R(g, trim, x - 5, eave + 1, w + 10, 2);
    g.strokeStyle = trim; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4, eave + 1); g.lineTo(x + w / 2, peak - 2); g.lineTo(x + w + 4, eave + 1); g.stroke();
    // attic window (often a pair) up in the gable
    const aw = 6, ay = eave - 14;
    if (rnd() < 0.5) { sash(g, rnd, x + w / 2 - aw - 2, ay, aw, 10, trim, {}); sash(g, rnd, x + w / 2 + 2, ay, aw, 10, trim, {}); }
    else sash(g, rnd, x + w / 2 - 4, ay, 8, 10, trim, {});
    // two upper floors of tall narrow windows
    const n = w >= 80 ? 3 : 2;
    for (const fy of [eave + 8, eave + 40]) for (let i = 0; i < n; i++) {
      const wx = x + 10 + i * ((w - 20 - 9) / (n - 1));
      sash(g, rnd, wx, fy, 9, 20, trim, { ac: fy > eave + 30 && i === 0 && rnd() < 0.3 });
    }
    // porch: shed roof on turned posts, spindle railing, a glider or a chair
    const pr = wallTop - 30;
    poly(g, rc, [x - 3, pr + 3, x + w + 3, pr + 3, x + w + 1, pr - 5, x - 1, pr - 5]);
    R(g, trim, x - 3, pr + 3, w + 6, 2);
    R(g, 'rgba(0,0,0,0.28)', x + 1, pr + 5, w - 2, 25);
    for (const k of [x + 2, x + w / 2 - 1, x + w - 5]) { R(g, trim, k, pr + 5, 3, wallTop - pr - 5); R(g, Y.shade(trim, 0.8), k, pr + 12, 3, 2); }
    const door = x + (rnd() < 0.5 ? 10 : w - 22);
    R(g, Y.shade(trim, 0.9), door - 2, wallTop - 27, 15, 27); R(g, ['#4a2a1a', '#6a1a1a', '#2a4a3a', '#e8e0d0'][Math.floor(rnd() * 4)], door, wallTop - 25, 11, 25); R(g, LIT[1], door + 2, wallTop - 22, 7, 7);
    R(g, trim, x + 1, wallTop - 11, w - 2, 2);
    for (let k = x + 3; k < x + w - 2; k += 4) R(g, trim, k, wallTop - 9, 1, 9);
    if (rnd() < 0.4) { R(g, '#6a8a6a', x + w / 2 - 6, wallTop - 10, 13, 7); R(g, '#4a6a4a', x + w / 2 - 6, wallTop - 14, 13, 4); } // porch glider
    if (rnd() < 0.3) flag(g, x + w - 16, pr + 8, rnd() < 0.5 ? 'steel' : 'us');
    R(g, '#9a9a9e', x, wallTop, w, 3);
    // the retaining wall at the sidewalk, and long steps up through it with a pipe railing
    stoneTex(g, rnd, x - 2, wallTop + 3, w + 4, BASE_Y - wallTop - 3, o.wallCol || ['#7a7468', '#6a6458', '#8a8070'][Math.floor(rnd() * 3)]);
    for (let k = 0; k < 3; k++) { g.globalAlpha = 0.35; R(g, '#3a5a2a', x + rnd() * w, wallTop + 3, 2, 6 + rnd() * 16); g.globalAlpha = 1; } // moss streaks
    R(g, '#5a5a54', x - 2, wallTop + 3, w + 4, 2);
    const sx = door - 2;
    steps(g, sx, wallTop + 3, 15, 7, '#b0b0aa');
    g.strokeStyle = '#a8acb0'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx + 17, wallTop - 8); g.lineTo(sx + 17, BASE_Y); g.moveTo(sx + 17, wallTop - 4); g.lineTo(sx + 21, BASE_Y - 4); g.stroke();
    R(g, '#a8acb0', sx + 21, BASE_Y - 6, 1, 7);
    if (o.drop) millFoot(g, x, w, sx, o.drop);
    grime(g, x, eave, w, BASE_Y - eave, 0.1);
  }
  // On a hill (D40, SL10) the house stands at its uphill edge; drop(xx) says how far the ground falls below
  // BASE_Y at column xx. Below the old wall a lower tier of the retaining wall steps out under a coping
  // ledge and runs down to the sidewalk, and the stoop steps carry on down it with their pipe rail.
  // Its own seeded random, so the layout's rnd() order is unchanged.
  function millFoot(g, x, w, sx, drop) {
    const x0 = x - 4, x1 = x + w + 4; let mx = 0;
    for (let xx = x0; xx < x1; xx++) mx = Math.max(mx, drop(xx));
    if (mx < 1) return;
    g.save(); g.beginPath(); // only down to the ground, column run by column run
    for (let xx = x0; xx < x1;) { const d = drop(xx); let x2 = xx + 1; while (x2 < x1 && drop(x2) === d) x2++; if (d > 0) g.rect(xx, BASE_Y, x2 - xx, d); xx = x2; }
    g.clip();
    const r2 = Y.rng(9000 + (x | 0)), col = '#6a645a';
    Y.BGU.stoneTex(g, r2, x0, BASE_Y, x1 - x0, mx, col);
    for (let k = 0; k < 3; k++) { g.globalAlpha = 0.3; R(g, '#3a5a2a', x0 + r2() * (x1 - x0), BASE_Y + 2, 2, 4 + r2() * mx * 0.6); g.globalAlpha = 1; } // moss
    R(g, '#4e4a44', x0, BASE_Y, 2, mx); R(g, '#4e4a44', x1 - 2, BASE_Y, 2, mx); // the tier's dressed corners
    R(g, '#8a867c', x0, BASE_Y, x1 - x0, 2); R(g, '#4a4640', x0, BASE_Y + 2, x1 - x0, 1); // coping where the wall steps out
    // the stoop: more steps straight on down to the sidewalk, the rail post going with them
    const dd = drop(sx + 7);
    if (dd > 1) {
      const n = Math.max(1, Math.round(dd / 4)), h = dd / n;
      for (let k = 0; k < n; k++) { const yy = BASE_Y + 2 + k * h, ww = 15 + 8.4 + k * 1.2; R(g, Y.shade('#b0b0aa', 0.82), sx + 7.5 - ww / 2, yy, ww, h); R(g, Y.lighten('#b0b0aa', 0.1), sx + 7.5 - ww / 2, yy, ww, 1); }
      R(g, '#a8acb0', sx + 21, BASE_Y, 1, dd); R(g, '#a8acb0', sx + 17, BASE_Y, 1, dd);
    }
    g.restore();
  }
  // public "city steps" climbing the hill between houses, with pipe railings and a street sign
  function cityStep(g, rnd, x, w, name) {
    R(g, '#2a3a2a', x, 40, w, BASE_Y - 40); // the hill behind: brush
    for (let k = 0; k < 30; k++) { g.fillStyle = ['#2e4a2e', '#3a5a34', '#24402a'][k % 3]; g.beginPath(); g.arc(x + rnd() * w, 40 + rnd() * (BASE_Y - 60), 5 + rnd() * 8, 0, 7); g.fill(); }
    const n = 22;
    for (let k = 0; k < n; k++) {
      const yy = BASE_Y - 4 - k * 5.4, xx = x + 8 + k * ((w - 34) / n);
      R(g, '#a8a8a2', xx, yy, 18, 4); R(g, '#c8c8c2', xx, yy, 18, 1); R(g, '#6a6a64', xx, yy + 4, 18, 2);
    }
    g.strokeStyle = '#b8bcc0'; g.lineWidth = 1;
    for (const off of [-1, 19]) { g.beginPath(); g.moveTo(x + 8 + off, BASE_Y - 12); g.lineTo(x + 8 + off + (w - 34), BASE_Y - 12 - n * 5.4); g.stroke(); }
    R(g, '#5a5a5a', x + 4, BASE_Y - 40, 2, 40); R(g, '#1e5a30', x - 12, BASE_Y - 46, 34, 9);
    Y.signText(g, name || 'CITY STEPS', x - 12, BASE_Y - 46, 34, 9, { face: 'small', col: '#ffffff', pad: 1 });
  }

  Y.HOUSES = { bloom, mill, cityStep, mary, flag, siding, insulbrick, shingles, sash, steps };
})(window.Y);
