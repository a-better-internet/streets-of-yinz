'use strict';
// Stage 6 — crossing the 40th Street Bridge at sundown, Lawrenceville to Millvale.
// Looking downriver: the Allegheny runs off toward the city, with the skyline at the
// vanishing point and the other bridges stacked across the water in between.
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const { R, poly, glow, brickTex, stoneTex, grime, winDetail, baseShadow, makeGrade, BASE_Y, CURB_Y } = Y.BGU;
  const PAR = { far: 0.08, mid: 0.2 };
  const PYL_S = 540, PYL_N = 4960, WORKS0 = 4120, WORKS1 = 4880;
  const HZ = 92; // horizon / water vanishing line

  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, HZ + 6);
    gr.addColorStop(0, '#1e1a46'); gr.addColorStop(0.35, '#4a2a5e'); gr.addColorStop(0.65, '#a84a5a'); gr.addColorStop(0.86, '#f08a4a'); gr.addColorStop(1, '#ffc46a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(601);
    for (let i = 0; i < 30; i++) { g.globalAlpha = 0.3 + rnd() * 0.5; R(g, '#ffffff', rnd() * W, rnd() * 30, 1, 1); }
    g.globalAlpha = 1;
    for (let i = 0; i < 14; i++) { // long streaky clouds lit from below
      const x = rnd() * W, y = 24 + rnd() * 70, w = 40 + rnd() * 110;
      g.fillStyle = y > 60 ? 'rgba(255,150,110,0.5)' : 'rgba(150,80,120,0.55)'; g.beginPath(); g.ellipse(x, y, w, 2 + rnd() * 2, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,210,150,0.35)'; g.fillRect(x - w * 0.6, y + 1, w * 1.2, 1);
    }
    return c;
  }

  // ---------- far: hills, downtown at the vanishing point, the river, the distant bridges
  function skyline(g, rnd, cx, base) {
    const sil = '#3e2a4e', lit = '#ffd890';
    const B = [[-58, 8, 10], [-50, 7, 16], [-43, 6, 12], [-37, 9, 24, 'pyr'], [-28, 6, 18], [-22, 8, 32, 'castle'], [-13, 7, 21], [-6, 10, 40, 'dark'],
      [4, 7, 27, 'mast'], [11, 8, 22], [19, 9, 30, 'oct'], [28, 6, 16], [34, 8, 20, 'cap'], [42, 7, 13], [49, 9, 9]];
    for (const [dx, w, h, kind] of B) {
      const x = cx + dx, top = base - h;
      R(g, kind === 'dark' ? '#2e2034' : sil, x, top, w, h);
      if (kind === 'pyr') poly(g, sil, [x, top, x + w, top, x + w / 2, top - 6]);
      if (kind === 'mast') { poly(g, sil, [x + 1, top, x + w - 1, top, x + w / 2, top - 5]); R(g, sil, x + w / 2, top - 11, 1, 6); }
      if (kind === 'oct') { R(g, sil, x + 1, top - 3, w - 2, 3); R(g, sil, x + 3, top - 6, w - 6, 3); }
      if (kind === 'cap') poly(g, '#4a6a5a', [x, top, x + w, top, x + w - 2, top - 4, x + 2, top - 4]);
      if (kind === 'castle') { for (let k = 0; k < w; k += 2) poly(g, '#5a5a7a', [x + k, top, x + k + 2, top, x + k + 1, top - 4 - (k % 4)]); R(g, '#6a6a8a', x, top, w, h); for (let yy = top + 2; yy < base; yy += 3) R(g, 'rgba(255,200,140,0.35)', x, yy, w, 1); }
      if (kind === 'dark') for (let yy = top + 2; yy < base - 2; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (rnd() < 0.15) R(g, '#c05030', xx, yy, 1, 1);
      for (let yy = top + 2; yy < base - 1; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (rnd() < 0.25) R(g, lit, xx, yy, 1, 1);
    }
    R(g, '#ff3030', cx - 3, base - 46, 1, 1);
  }
  function suspension(g, x0, x1, deckY, towerH, col) { // little self-anchored suspension bridge
    const tA = x0 + (x1 - x0) * 0.25, tB = x0 + (x1 - x0) * 0.75;
    R(g, col, x0, deckY, x1 - x0, 1);
    R(g, col, tA, deckY - towerH, 1, towerH + 3); R(g, col, tB, deckY - towerH, 1, towerH + 3);
    g.strokeStyle = col; g.lineWidth = 0.6; g.beginPath();
    g.moveTo(x0, deckY); g.quadraticCurveTo((x0 + tA) / 2, deckY - towerH * 0.2, tA, deckY - towerH);
    g.quadraticCurveTo((tA + tB) / 2, deckY + towerH * 0.6, tB, deckY - towerH);
    g.quadraticCurveTo((tB + x1) / 2, deckY - towerH * 0.2, x1, deckY); g.stroke();
  }
  function buildFar() {
    const w = Math.ceil(W + LEN * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(611), VX = Math.round(W / 2 + PAR.far * LEN / 2);
    // the sun going down behind the city
    glow(g, VX - 14, HZ - 14, 120, 'rgba(255,190,110,0.55)');
    g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(VX - 14, HZ - 14, 13, 0, 7); g.fill();
    // hazy hills on both sides of the valley (higher to the left, behind the city)
    g.fillStyle = '#6a3a5a'; g.beginPath(); g.moveTo(0, HZ + 2);
    for (let x = 0; x <= w; x += 4) {
      const d = (x - VX) / w;
      g.lineTo(x, HZ - 6 - Math.abs(d) * 70 - Math.sin(x * 0.05) * 2 - (d < 0 ? 10 : 0) * Math.min(1, -d * 6));
    }
    g.lineTo(w, HZ + 2); g.fill();
    g.fillStyle = '#583050'; g.beginPath(); g.moveTo(0, HZ + 2);
    for (let x = 0; x <= w; x += 4) { const d = (x - VX) / w; g.lineTo(x, HZ - Math.abs(d) * 46 + Math.sin(x * 0.09) * 2); }
    g.lineTo(w, HZ + 2); g.fill();
    for (let i = 0; i < 160; i++) { const x = rnd() * w, d = Math.abs(x - VX) / w; if (d > 0.08) R(g, rnd() < 0.7 ? '#ffd890' : '#ffffff', x, HZ - rnd() * d * 40, 1, 1); }
    skyline(g, rnd, VX, HZ + 1);
    // the land below the horizon on both banks, then the river wedge
    g.fillStyle = '#3a2440'; g.fillRect(0, HZ, w, H - HZ);
    for (let i = 0; i < 200; i++) { const x = rnd() * w, y = HZ + 2 + rnd() * 40; R(g, rnd() < 0.6 ? '#ffd890' : '#ff9a50', x, y, 1, 1); }
    const half = (y) => 6 + (y - HZ) * 12;
    const rg = g.createLinearGradient(0, HZ, 0, H);
    rg.addColorStop(0, '#f0a060'); rg.addColorStop(0.1, '#b86060'); rg.addColorStop(0.45, '#5a3a5e'); rg.addColorStop(1, '#2a2040');
    g.fillStyle = rg; g.beginPath(); g.moveTo(VX - 6, HZ); g.lineTo(VX + 6, HZ); g.lineTo(VX + half(H), H); g.lineTo(VX - half(H), H); g.fill();
    // ripples: the sky's colours broken into streaks, darker troughs between, the banks reflected at the edges
    g.save(); g.beginPath(); g.moveTo(VX - 6, HZ); g.lineTo(VX + 6, HZ); g.lineTo(VX + half(H), H); g.lineTo(VX - half(H), H); g.closePath(); g.clip();
    for (let y = HZ + 2; y < H; y += 1 + Math.floor((y - HZ) / 14)) {
      const hw = half(y), n = 4 + Math.floor((y - HZ) * 1.2), t = (y - HZ) / (H - HZ);
      for (let i = 0; i < n; i++) {
        const x = VX - hw + rnd() * hw * 2, len = 2 + rnd() * (4 + (y - HZ) * 0.8);
        g.fillStyle = rnd() < 0.45 ? `rgba(255,${200 - t * 60},${150 - t * 30},${0.5 - t * 0.3})` : `rgba(40,20,60,${0.3 + t * 0.2})`; g.fillRect(Math.round(x), y, Math.round(len), 1);
      }
      for (const s of [-1, 1]) { g.fillStyle = 'rgba(40,24,48,0.35)'; g.fillRect(Math.round(VX + s * hw - (s > 0 ? 6 + (y - HZ) * 0.6 : 0)), y, Math.round(6 + (y - HZ) * 0.6), 1); }
    }
    g.restore();
    // city lights trembling in the water
    for (let i = 0; i < 60; i++) { const x = VX - 50 + rnd() * 100, y = HZ + 1 + rnd() * 6; if (Math.abs(x - VX) < half(y)) R(g, 'rgba(255,220,150,0.6)', x, y, 1 + rnd() * 2, 1); }
    // the bridges between us and the city, smallest/farthest first
    for (let k = 0; k < 3; k++) { const y = HZ + 1 + k * 0.8, hw = half(y) + 3; suspension(g, VX - hw, VX + hw, y, 3 + k * 0.5, '#f0c020'); } // the yellow sisters
    { const y = HZ + 4, hw = half(y) + 6; R(g, '#3a3448', VX - hw, y, hw * 2, 1); for (let k = -2; k <= 2; k++) R(g, '#3a3448', VX + k * hw / 2.5, y, 1, 3); } // a plain girder span
    { // the arch with the golden spheres on its pylons
      const y = HZ + 8, hw = half(y) + 10;
      R(g, '#4a5060', VX - hw, y, hw * 2, 1);
      g.strokeStyle = '#4a5060'; g.lineWidth = 1; g.beginPath(); g.moveTo(VX - hw * 0.8, y + 4); g.quadraticCurveTo(VX, y - 10, VX + hw * 0.8, y + 4); g.stroke();
      for (const s of [-1, 1]) { const px = VX + s * hw * 0.82; R(g, '#5a5048', px - 1, y - 4, 3, 8); g.fillStyle = '#ffd040'; g.beginPath(); g.arc(px + 0.5, y - 6, 2, 0, 7); g.fill(); R(g, '#5a5048', px - 1, y - 4, 3, 8); }
    }
    return c;
  }
  function farAnim(g, lx, t) {
    const VX = lx + Math.round(W / 2 + PAR.far * LEN / 2);
    // sun shimmer column on the water
    for (let i = 0; i < 18; i++) {
      const y = HZ + 2 + i * 4 + (i * i) * 0.25, sw = 2 + i * 1.4, ph = Math.sin(t * 0.05 + i * 1.7);
      g.fillStyle = `rgba(255,220,150,${0.55 - i * 0.025})`; g.fillRect(Math.round(VX - 14 - sw / 2 + ph * (1 + i * 0.4)), Math.round(y), Math.round(sw * (0.6 + 0.4 * Math.abs(ph))), 1);
    }
    // headlights crossing the far bridges
    for (let k = 0; k < 4; k++) {
      const y = HZ + 1 + (k % 3) * 0.8 - 1, hw = 6 + (y + 1 - HZ) * 12 + 3, ph = ((t * 0.25 + k * 37) % 100) / 100;
      const x = k % 2 ? VX - hw + ph * hw * 2 : VX + hw - ph * hw * 2;
      g.fillStyle = k % 2 ? '#fff6d0' : '#ff5040'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }

  // ---------- mid: the near banks (Lawrenceville works / Millvale hillside) and two closer bridges
  const MW = Math.ceil(W + LEN * PAR.mid) + 4, VXM = Math.round(W / 2 + PAR.mid * LEN / 2);
  const half = (y) => 6 + (y - HZ) * 12;
  function house(g, rnd, x, y, s) {
    const col = ['#7a4a3a', '#8a7a6a', '#5a5a6a', '#9a6a4a', '#6a7a8a', '#c8b89a'][Math.floor(rnd() * 6)];
    const w = 10 * s, h = 9 * s;
    R(g, Y.shade(col, 0.7), x, y - h, w, h); poly(g, Y.shade(col, 0.45), [x - 1, y - h, x + w + 1, y - h, x + w / 2, y - h - 5 * s]);
    if (rnd() < 0.7) R(g, '#ffd890', x + 2 * s, y - h + 3 * s, 2 * s, 2 * s);
    if (rnd() < 0.5) R(g, '#ffd890', x + 6 * s, y - h + 3 * s, 2 * s, 2 * s);
  }
  function buildMid() {
    const c = Y.mkCanvas(MW, H), g = c.getContext('2d');
    const rnd = Y.rng(621);
    // ---- left (south) bank: rail yard, warehouses, stacks
    const Ly = (x) => HZ + Math.max(0, (VXM - x - 6)) / 12; // waterline (inverse of half())
    g.fillStyle = '#3a2836'; g.beginPath(); g.moveTo(0, HZ - 17); g.lineTo(VXM - 130, HZ - 7); g.lineTo(VXM - 6, HZ); g.lineTo(0, Ly(0)); g.fill();
    for (let x = 30; x < VXM - 200; x += 60 + rnd() * 50) {
      const base = Ly(x) - 6, s = 0.6 + (VXM - x) / VXM * 1.4, ww = 30 * s, hh = 16 * s;
      R(g, '#4a3040', x, base - hh, ww, hh); R(g, '#5a3848', x, base - hh, ww, 2);
      for (let k = 0; k < ww - 4; k += 5 * s) R(g, '#ffd890', x + 2 + k, base - hh * 0.6, 2 * s, 1.5 * s);
      if (rnd() < 0.5) { R(g, '#3a2632', x + ww * 0.7, base - hh - 40 * s, 5 * s, 40 * s); for (let k = 0; k < 3; k++) R(g, '#c04040', x + ww * 0.7, base - hh - 36 * s + k * 10 * s, 5 * s, 1.5 * s); }
    }
    // smoke drifting off the stacks
    for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(200,150,170,0.18)'; g.beginPath(); g.ellipse(100 + i * 32 + rnd() * 20, 22 + rnd() * 20, 20, 5, -0.2, 0, 7); g.fill(); }
    // water tower + rail line on the bank
    R(g, '#2e2230', 180, 52, 2, 34); R(g, '#2e2230', 196, 52, 2, 34); R(g, '#4a3448', 176, 40, 26, 14); poly(g, '#4a3448', [176, 40, 202, 40, 189, 32]);
    for (let x = 0; x < VXM - 40; x += 2) { const y = Ly(x) - 3; R(g, '#2a1c28', x, y, 2, 3); }
    // ---- right (north) bank: Millvale climbing up the hill
    const Ry = (x) => HZ + Math.max(0, (x - VXM - 6)) / 12;
    const hill = (x) => HZ - 56 + 36 * Math.max(0, 1 - (x - VXM) / 500) + Math.sin(x * 0.02) * 6;
    g.fillStyle = '#3a3040'; g.beginPath(); g.moveTo(VXM + 6, HZ); for (let x = VXM + 6; x <= MW; x += 6) g.lineTo(x, Math.min(hill(x), Ry(x))); g.lineTo(MW, Ry(MW)); g.fill();
    g.fillStyle = '#2e3a30'; for (let x = VXM + 40; x < MW; x += 9) { const y = hill(x); g.beginPath(); g.arc(x, y + 2, 5 + rnd() * 3, 0, 7); g.fill(); }
    // houses sit along streets that follow the hill's contours; trees fill the gaps, city steps climb between
    const ST = [0.12, 0.3, 0.48, 0.66, 0.84];
    for (let r = 0; r < ST.length; r++) {
      const f = ST[r], yAt = (x) => hill(x) + 8 + (Ry(x) - 6 - hill(x) - 8) * f;
      for (let x = VXM + 60; x < MW - 6; x += 2) if (yAt(x) < Ry(x) - 4) R(g, '#2a2232', x, yAt(x), 2, 1);
      for (let x = VXM + 60 + rnd() * 10; x < MW - 14; ) {
        const s = 0.8 + (x - VXM) / MW * 0.8, y = yAt(x);
        if (y > Ry(x) - 6) { x += 10; continue; }
        if (rnd() < 0.2) { g.fillStyle = rnd() < 0.5 ? '#2e3a30' : '#34402e'; g.beginPath(); g.arc(x + 6 * s, y - 5 * s, 6 * s, 0, 7); g.fill(); x += 14 * s; continue; }
        house(g, rnd, x, y, s); x += 10 * s + 1 + (rnd() < 0.3 ? 3 * s : 0);
      }
    }
    for (const sx of [VXM + 160, VXM + 380, VXM + 700, VXM + 900]) { if (sx > MW - 20) continue; const y0 = hill(sx) + 12, y1 = Ry(sx) - 6; for (let y = y0; y < y1; y += 2) R(g, '#8a7a78', sx + (y - y0) * 0.15, y, 2, 1); for (let y = y0 + 6; y < y1; y += 14) R(g, '#ffe0a0', sx + (y - y0) * 0.15 + 2, y, 1, 1); }
    // lit windows shiver in the water below the shore
    for (let x = VXM + 30; x < MW; x += 3 + rnd() * 6) if (rnd() < 0.5) { const y = Ry(x) + 1; g.fillStyle = `rgba(255,216,137,${0.15 + rnd() * 0.2})`; g.fillRect(Math.round(x), Math.round(y), 1 + Math.floor(rnd() * 2), 2 + Math.floor(rnd() * 5)); }
    for (let x = 0; x < VXM - 40; x += 3 + rnd() * 8) if (rnd() < 0.35) { const y = Ly(x) + 1; g.fillStyle = `rgba(255,190,120,${0.12 + rnd() * 0.18})`; g.fillRect(Math.round(x), Math.round(y), 1 + Math.floor(rnd() * 2), 2 + Math.floor(rnd() * 5)); }
    { // the twin-towered church on the slope
      const x = VXM + 520, y = Ry(x) - 26;
      R(g, '#c8b8a0', x, y - 30, 40, 30); poly(g, '#8a6a5a', [x - 2, y - 30, x + 42, y - 30, x + 20, y - 44]);
      for (const dx of [-4, 36]) { R(g, '#c8b8a0', x + dx, y - 52, 8, 52); g.fillStyle = '#5a8a7a'; g.beginPath(); g.ellipse(x + dx + 4, y - 54, 5, 6, 0, Math.PI, 0); g.fill(); R(g, '#e8d070', x + dx + 3.5, y - 66, 1, 6); R(g, '#e8d070', x + dx + 2, y - 64, 4, 1); }
      R(g, '#ffd890', x + 16, y - 22, 8, 12); g.fillStyle = '#ffd890'; g.beginPath(); g.arc(x + 20, y - 22, 4, Math.PI, 0); g.fill();
    }
    for (let x = VXM + 30; x < MW; x += 2) R(g, '#2a2630', x, Ry(x) - 3, 2, 3); // riverside road
    // ---- the two closer bridges, back to front: a through-arch, then a rail truss
    { const y = 118, hw = half(y), d = 104;
      R(g, '#3a3240', VXM - hw - 40, d, hw * 2 + 80, 2); R(g, '#c89a50', VXM - hw - 40, d - 1, hw * 2 + 80, 1);
      for (let x = VXM - hw * 0.5; x < VXM + hw * 0.5; x += 3) R(g, 'rgba(30,20,40,0.25)', x, y + 1, 2, 3 + ((x * 7) % 5));
      g.strokeStyle = '#7a6040'; g.lineWidth = 2; g.beginPath(); g.moveTo(VXM - hw * 0.55, d + 1); g.quadraticCurveTo(VXM, d - 22, VXM + hw * 0.55, d + 1); g.stroke();
      g.lineWidth = 1; for (let k = -6; k <= 6; k++) { const x = VXM + k * hw * 0.08, top = d + 1 - 11.5 * (1 - (k / 6.9) ** 2); g.beginPath(); g.moveTo(x, top); g.lineTo(x, d); g.stroke(); }
      for (const k of [-1, 1]) { R(g, '#3a3240', VXM + k * hw * 0.55 - 2, d, 4, y - d); R(g, '#5a4a48', VXM + k * hw * 0.55 - 2, d, 1, y - d); R(g, 'rgba(30,20,40,0.35)', VXM + k * hw * 0.55 - 2, y, 4, 6); }
      for (let k = 0; k < 18; k++) R(g, '#ffe0a0', VXM - hw + k * hw / 9, d - 3, 1, 1);
    }
    { const y = 144, hw = half(y), d = 118, th = 14;
      R(g, '#2a2430', VXM - hw - 60, d, hw * 2 + 120, 3);
      g.strokeStyle = '#3a2e3a'; g.lineWidth = 1.2; g.beginPath();
      const segs = 22, x0 = VXM - hw, sw = hw * 2 / segs;
      for (let k = 0; k < segs; k++) { const xa = x0 + k * sw, xb = xa + sw; g.moveTo(xa, d); g.lineTo(xa, d - th); g.lineTo(xb, d - th); g.moveTo(xa, d - th); g.lineTo(xb, d); g.moveTo(xa, d); g.lineTo(xb, d); }
      g.lineTo(x0 + hw * 2, d - th); g.stroke();
      R(g, '#d8a060', VXM - hw - 60, d - th - 1, hw * 2 + 120, 1);
      for (let k = 1; k < 5; k++) { const px = x0 + k * hw * 2 / 5; R(g, '#3a3036', px - 4, d + 3, 8, y - d - 3); R(g, '#6a5048', px - 4, d + 3, 2, y - d - 3); }
    }
    return c;
  }
  function midAnim(g, lx, t) {
    { // a freight easing along the Lawrenceville bank toward the city
      const Ly = (x) => HZ + Math.max(0, (VXM - x - 6)) / 12, head = ((t * 0.35) % (VXM + 900)) - 300;
      for (let k = 0; k < 16; k++) {
        const x = head - k * 26; if (x < 0 || x > VXM - 60) continue;
        const sx = lx + x; if (sx < -30 || sx > W + 10) continue;
        const s = 0.6 + (VXM - x) / VXM * 1.4, y = Ly(x) - 3;
        if (k === 0) { R(g, '#1a1418', sx, y - 9 * s, 20 * s, 8 * s); R(g, '#c8a020', sx, y - 5 * s, 20 * s, 1); R(g, '#ffe6a0', sx + 19 * s, y - 7 * s, 2, 2); }
        else { R(g, k % 3 ? '#2a1e22' : '#3a2620', sx, y - 7 * s, 22 * s, 6 * s); R(g, '#5a4038', sx, y - 7 * s, 22 * s, 1); }
      }
    }
    // a towboat pushing coal barges downriver, shrinking into the distance
    const ph = (t % 2400) / 2400, y = 190 - ph * 44, s = (y - HZ) / 60, x = lx + VXM - 40 * s;
    if (ph > 0.97) return;
    g.globalAlpha = Math.min(1, (1 - ph) * 8);
    for (let k = 0; k < 3; k++) { R(g, '#2a2228', x - 60 * s - k * 40 * s, y - 6 * s, 38 * s, 6 * s); R(g, '#1a1418', x - 58 * s - k * 40 * s, y - 8 * s, 34 * s, 2 * s); }
    R(g, '#e8e0d0', x, y - 10 * s, 18 * s, 10 * s); R(g, '#c03028', x, y - 4 * s, 18 * s, 2 * s); R(g, '#e8e0d0', x + 4 * s, y - 16 * s, 10 * s, 6 * s); R(g, '#ffd890', x + 6 * s, y - 14 * s, 6 * s, 2 * s);
    R(g, '#1a1418', x + 6 * s, y - 22 * s, 2 * s, 6 * s); R(g, '#1a1418', x + 10 * s, y - 22 * s, 2 * s, 6 * s);
    g.fillStyle = 'rgba(255,240,220,0.35)'; for (let k = 0; k < 4; k++) g.fillRect(x + 18 * s + k * 6 * s, y - 1, 4 * s, 1);
    g.globalAlpha = 1;
  }

  // ---------- near: the bridge deck itself
  function pylon(g, rnd, x, label) {
    const col = '#b8ac98';
    stoneTex(g, rnd, x - 32, 40, 64, BASE_Y - 40, col);
    R(g, Y.shade(col, 1.15), x - 36, 34, 72, 8); R(g, Y.shade(col, 0.8), x - 36, 42, 72, 3);
    for (let k = 0; k < 4; k++) R(g, Y.shade(col, 0.88), x - 28 + k * 16, 50, 4, 70);
    R(g, Y.shade(col, 1.1), x - 26, 24, 52, 10); R(g, Y.shade(col, 0.9), x - 20, 16, 40, 8);
    // bronze plaque
    grime(g, x - 32, 40, 64, BASE_Y - 40, 0.3);
    // bronze plaque with raised, polished letters (drawn after the grime so the lettering stays crisp)
    R(g, '#3a2a14', x - 26, 104, 52, 34); R(g, '#6a4c22', x - 25, 105, 50, 32); R(g, '#8a6a34', x - 25, 105, 50, 1);
    for (const [t, ty] of [['40TH ST.', 109], ['BRIDGE', 118], ['1924', 127]]) Y.signText(g, t, x - 25, ty, 50, 7, { face: 'serif', col: '#e8c878', padY: 0 });
    R(g, '#2a3a30', x - 2, -2, 4, 18); R(g, '#e8d080', x - 5, -6, 10, 8); glow(g, x, -2, 34, 'rgba(255,220,140,0.5)');
    if (label) { R(g, '#1e4a2e', x - 46, 146, 92, 14); R(g, '#e8f0e8', x - 45, 147, 90, 1); Y.signText(g, label, x - 46, 148, 92, 12, { face: 'sans', col: '#e8f0e8', max: 9 }); }
  }
  function lampPost(g, x) { // green double-lantern standard
    R(g, '#1e3a2a', x - 4, BASE_Y - 16, 9, 16); R(g, '#2a4a36', x - 3, BASE_Y - 22, 7, 6);
    R(g, '#1e3a2a', x - 1, 64, 3, BASE_Y - 86); R(g, '#2a4a36', x, 64, 1, BASE_Y - 86);
    g.strokeStyle = '#1e3a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 14, 70); g.quadraticCurveTo(x, 58, x + 15, 70); g.stroke();
    for (const dx of [-14, 15]) { poly(g, '#1e3a2a', [x + dx - 4, 70, x + dx + 4, 70, x + dx + 3, 82, x + dx - 3, 82]); R(g, '#ffe6a0', x + dx - 2, 72, 5, 8); glow(g, x + dx, 76, 30, 'rgba(255,220,150,0.45)'); }
    poly(g, '#1e3a2a', [x - 3, 64, x + 4, 64, x + 0.5, 56]);
  }
  function railing(g, x0, x1, pc) { // ornamental steel rail: the river shows between the bars
    const top = 132, mid = 154, C = pc || '#2e3a34', HI = pc ? Y.shade(pc, 1.2) : '#4a5a50';
    R(g, '#8a8478', x0, mid + 4, x1 - x0, BASE_Y - mid - 4); R(g, '#a8a294', x0, mid + 4, x1 - x0, 2); R(g, '#5a564e', x0, BASE_Y - 3, x1 - x0, 3);
    for (let x = x0; x < x1; x += 4) R(g, 'rgba(60,50,40,0.25)', x, mid + 7, 1, BASE_Y - mid - 10);
    R(g, C, x0, top, x1 - x0, 3); R(g, '#c89060', x0, top, x1 - x0, 1); R(g, C, x0, mid + 2, x1 - x0, 2); R(g, '#7a6a50', x0, mid + 2, x1 - x0, 1);
    for (let x = x0; x < x1; x += 2) R(g, '#5a4e40', x, mid + 4 + ((x * 13) % 7 < 2 ? 1 : 0), 1, 1); // rivets along the fascia
    g.strokeStyle = C; g.lineWidth = 1;
    for (let x = x0; x < x1; x += 40) {
      R(g, C, x, top - 3, 4, mid + 6 - top + 3); R(g, HI, x, top - 3, 1, mid + 6 - top + 3); R(g, C, x - 1, top - 5, 6, 3);
      for (let k = 8; k < 40; k += 8) R(g, C, x + k, top + 3, 1, mid - top - 1);
      g.beginPath(); g.ellipse(x + 22, (top + mid) / 2 + 1, 6, 6, 0, 0, 7); g.stroke();
    }
  }
  function barricade(g, x, y, txt) {
    for (const dx of [2, 50]) { R(g, '#5a5a5a', x + dx, y - 22, 2, 22); R(g, '#5a5a5a', x + dx - 3, y - 1, 8, 2); }
    for (let k = 0; k < 2; k++) { const by = y - 22 + k * 9; R(g, '#f0f0f0', x, by, 54, 6); for (let s = 0; s < 54; s += 8) poly(g, '#ff7a20', [x + s, by + 6, x + s + 4, by + 6, x + s + 8, by, x + s + 4, by]); }
    if (txt) { R(g, '#ff9a20', x + 2, y - 46, 50, 22); R(g, '#1a1a1a', x + 3, y - 45, 48, 1); R(g, '#1a1a1a', x + 3, y - 26, 48, 1); Y.signText(g, txt[0], x + 2, y - 43, 50, 7, { face: 'pixel', col: '#1a1a1a', padY: 0 }); Y.signText(g, txt[1], x + 2, y - 34, 50, 7, { face: 'pixel', col: '#1a1a1a', padY: 0 }); }
    R(g, '#ffb030', x + 3, y - 26, 3, 3); R(g, '#ffb030', x + 49, y - 26, 3, 3);
  }
  function cone(g, x, y) { poly(g, '#ff6a10', [x - 3, y, x + 3, y, x + 1, y - 10, x - 1, y - 10]); R(g, '#f0f0f0', x - 2, y - 6, 4, 2); R(g, '#2a2a2a', x - 4, y - 1, 8, 2); }
  function ibeams(g, x, y, n) {
    for (let k = 0; k < n; k++) { const yy = y - k * 6; R(g, '#9a3a20', x + (k % 2) * 6, yy - 6, 90, 6); R(g, '#b8502a', x + (k % 2) * 6, yy - 6, 90, 1); R(g, '#6a2810', x + (k % 2) * 6, yy - 3, 90, 1); R(g, '#3a2010', x + (k % 2) * 6 + 90, yy - 6, 2, 6); }
    R(g, '#3a3020', x + 20, y - 1, 6, 2); R(g, '#3a3020', x + 70, y - 1, 6, 2);
  }
  function workTrailer(g, rnd, x) {
    R(g, '#e8e4d8', x, BASE_Y - 46, 120, 40); R(g, '#c8c4b8', x, BASE_Y - 46, 120, 3);
    for (let k = 0; k < 120; k += 4) R(g, '#d8d4c8', x + k, BASE_Y - 43, 1, 37);
    R(g, '#ffd890', x + 10, BASE_Y - 38, 22, 12); R(g, '#3a3a3a', x + 20, BASE_Y - 38, 1, 12); winDetail(g, rnd, x + 10, BASE_Y - 38, 22, 12, '#ffd890');
    R(g, '#6a6a70', x + 46, BASE_Y - 40, 14, 30); R(g, '#c8c8cc', x + 57, BASE_Y - 26, 2, 2);
    R(g, '#1e4a8a', x + 64, BASE_Y - 40, 54, 20); Y.signText(g, 'TRI-RIVER', x + 64, BASE_Y - 38, 54, 7, { face: 'bold', col: '#ffffff', padY: 0 }); Y.signText(g, 'STEEL', x + 64, BASE_Y - 29, 54, 7, { face: 'black', col: '#ffd040', padY: 0 });
    R(g, '#3a3a3a', x + 10, BASE_Y - 6, 100, 6); R(g, '#1a1a1a', x + 16, BASE_Y - 8, 10, 10); R(g, '#1a1a1a', x + 94, BASE_Y - 8, 10, 10);
    for (let k = 0; k < 3; k++) R(g, '#6a6a6a', x + 36 + k * 3, BASE_Y - 10 + k * 3, 10, 2);
  }
  function crane(g, x) { // a boom crane leaning out over the river
    R(g, '#d8a020', x, BASE_Y - 40, 60, 30); R(g, '#a87810', x, BASE_Y - 16, 60, 4); R(g, '#88aacc', x + 40, BASE_Y - 36, 14, 12);
    R(g, '#2a2a2a', x - 4, BASE_Y - 10, 68, 10); for (let k = 0; k < 7; k++) R(g, '#4a4a4a', x - 2 + k * 10, BASE_Y - 8, 6, 6);
    g.strokeStyle = '#d8a020'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 14, BASE_Y - 40); g.lineTo(x - 120, 10); g.stroke();
    g.lineWidth = 1; for (let k = 0; k < 12; k++) { const a = k / 12, b = (k + 1) / 12; g.beginPath(); g.moveTo(x + 14 - 134 * a, BASE_Y - 40 - (BASE_Y - 50) * a + 3); g.lineTo(x + 14 - 134 * b, BASE_Y - 40 - (BASE_Y - 50) * b - 3); g.stroke(); }
    g.strokeStyle = '#1a1a1a'; g.beginPath(); g.moveTo(x - 118, 12); g.lineTo(x - 118, 110); g.stroke();
    R(g, '#3a3a3a', x - 122, 110, 8, 6); R(g, '#9a3a20', x - 160, 118, 80, 5);
  }
  function rowhouses(g, rnd, x0, x1, shopName) {
    for (let x = x0, k = 0; x < x1; x += 70, k++) {
      const col = ['#7a3a2a', '#6a4a3a', '#8a4a32', '#5a3a3a'][k % 4], top = 46 + (k % 3) * 10;
      brickTex(g, rnd, x, top, 70, BASE_Y - top, col); R(g, '#2a2228', x - 2, top - 6, 74, 6); R(g, '#3e343a', x - 2, top - 6, 74, 1); for (let b = x + 2; b < x + 70; b += 8) R(g, '#201a1e', b, top, 3, 4);
      for (let yy = top + 10; yy + 16 < BASE_Y - 40; yy += 24) for (let xx = x + 8; xx + 10 < x + 66; xx += 20) { const lit = rnd() < 0.55; R(g, lit ? '#ffd889' : '#2a2438', xx, yy, 10, 15); winDetail(g, rnd, xx, yy, 10, 15, lit ? '#ffd889' : null); }
      if (shopName && k === 1) { R(g, '#1a1410', x + 4, BASE_Y - 40, 62, 40); R(g, '#ffd889', x + 8, BASE_Y - 34, 34, 22); R(g, '#3a2a1a', x + 46, BASE_Y - 34, 16, 34); R(g, '#2a4a8a', x + 2, BASE_Y - 50, 66, 10); Y.signText(g, shopName, x + 2, BASE_Y - 50, 66, 10, { face: Y.faceFor(shopName, ['serif', 'sans', 'bold']), col: '#ffffff', max: 8 });
        for (let j = 0; j < 5; j++) R(g, ['#c84030', '#3a6ac0', '#e8c040', '#5a8a3a', '#c8ccd2'][(j + shopName.length) % 5], x + 10 + j * 6, BASE_Y - 18, 4, 6); R(g, '#8a6a40', x + 8, BASE_Y - 12, 34, 2); } // goods in the window
      else { R(g, '#3a1e14', x + 28, BASE_Y - 30, 14, 30); R(g, '#ffd889', x + 30, BASE_Y - 28, 10, 4); for (let st = 0; st < 3; st++) R(g, ['#5a5654', '#6a6662', '#7a7670'][st], x + 26 - st * 2, BASE_Y - 6 + st * 2, 18 + st * 4, 2); }
      grime(g, x, top, 70, BASE_Y - top, 0.25);
    }
  }
  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(699);
    // Lawrenceville end
    rowhouses(g, rnd, 0, PYL_S - 60, 'HARDWARE');
    R(g, '#2a6a3a', 300, 96, 70, 12); R(g, '#e8f0e8', 301, 97, 68, 1); Y.signText(g, 'BUTLER ST', 300, 98, 70, 10, { face: 'bold', col: '#ffffff' }); R(g, '#5a5a5a', 334, 108, 2, BASE_Y - 108);
    // the span
    railing(g, PYL_S + 30, PYL_N - 30);
    { // the painters' stretch: rail stripped and primed in red oxide, drop cloths and cans on the walk
      const a = PYL_S + 30 + 40 * 41, b = a + 280;
      railing(g, a, b, '#7a3624');
      for (let x = b; x < b + 40; x += 2) if (((x * 7) % 5) < 3) R(g, '#7a3624', x, 133, 2, 1); // primer creeping onto the old paint
      R(g, '#d8d0c0', a + 10, BASE_Y + 1, 120, 6); R(g, '#c8c0b0', a + 10, BASE_Y + 6, 120, 1); for (let k = 0; k < 14; k++) R(g, k % 2 ? '#7a3624' : '#2e3a34', a + 14 + ((k * 37) % 110), BASE_Y + 2 + (k % 4), 2, 1);
      for (const cx of [a + 40, a + 52, a + 170]) { R(g, '#c8ccd2', cx, BASE_Y - 4, 7, 8); R(g, '#7a3624', cx, BASE_Y - 4, 7, 2); R(g, '#3a3a3a', cx + 1, BASE_Y - 6, 5, 1); }
      R(g, '#8a6a40', a + 64, BASE_Y - 1, 14, 2); R(g, '#e8e0d0', a + 76, BASE_Y - 2, 4, 3); // a roller on its handle
    }
    pylon(g, rnd, PYL_S, 'ALLEGHENY RIVER');
    pylon(g, rnd, PYL_N, null);
    // stone pier bays every so often over the river piers, each with a bronze medallion
    for (let x = PYL_S + 480; x < PYL_N - 200; x += 840) {
      stoneTex(g, rnd, x - 12, 118, 24, BASE_Y - 118, '#b8ac98'); R(g, '#d0c4b0', x - 15, 114, 30, 5); R(g, '#8a8070', x - 15, 119, 30, 1); poly(g, '#c8bca8', [x - 12, 114, x + 12, 114, x, 106]);
      g.fillStyle = '#6a5a28'; g.beginPath(); g.arc(x, 132, 8, 0, 7); g.fill(); g.fillStyle = '#a88a40'; g.beginPath(); g.arc(x, 132, 6, 0, 7); g.fill(); R(g, '#6a5a28', x - 3, 130, 6, 1); R(g, '#6a5a28', x - 1, 128, 2, 8);
      grime(g, x - 12, 118, 24, BASE_Y - 118, 0.3);
    }
    // padlocks clipped to the railing, a gull or two on the posts
    for (let k = 0; k < 9; k++) { const lx = PYL_S + 260 + k * 470 + Math.floor(rnd() * 60); for (let j = 0; j < 7; j++) R(g, ['#c8a040', '#c02020', '#2a6ac0', '#c8ccd2', '#e86aa0'][Math.floor(rnd() * 5)], lx + j * 3 + Math.floor(rnd() * 2), 150 + Math.floor(rnd() * 4), 2, 3); }
    for (const gx of [PYL_S + 640, 2280, 3120, 3960]) { const x = gx - (gx % 40) + 1; R(g, '#f0f0ec', x - 2, 120, 7, 4); R(g, '#c8ccd2', x - 4, 121, 3, 2); R(g, '#f0f0ec', x + 4, 117, 3, 3); R(g, '#e8a020', x + 7, 118, 2, 1); R(g, '#e8a020', x, 124, 1, 3); }
    for (let x = PYL_S + 300, k = 0; x < PYL_N - 100; x += 340, k++) { // lamp-post banners in three designs: river waves, a bridge arch, three rivers meeting
      lampPost(g, x); const d = k % 3, bc = ['#1e3a6a', '#c8a020', '#2a5a3a'][d], fg = ['#e8d070', '#1a1a1a', '#e8f0e8'][d];
      R(g, '#1e3a2a', x + 2, 88, 10, 1); R(g, bc, x + 2, 89, 10, 24); poly(g, bc, [x + 2, 113, x + 12, 113, x + 7, 118]); R(g, Y.shade(bc, 1.3), x + 2, 89, 1, 24);
      if (d === 0) for (let j = 0; j < 3; j++) { R(g, fg, x + 4, 96 + j * 5, 2, 1); R(g, fg, x + 6, 95 + j * 5, 2, 1); R(g, fg, x + 8, 96 + j * 5, 2, 1); }
      else if (d === 1) { g.strokeStyle = fg; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 3, 106); g.quadraticCurveTo(x + 7, 94, x + 11, 106); g.stroke(); R(g, fg, x + 3, 100, 8, 1); }
      else { R(g, fg, x + 4, 96, 1, 6); R(g, fg, x + 9, 96, 1, 6); R(g, fg, x + 5, 102, 4, 1); R(g, fg, x + 6.5, 102, 1, 8); }
      g.fillStyle = 'rgba(255,220,150,0.12)'; g.beginPath(); g.ellipse(x, BASE_Y + 12, 34, 9, 0, 0, 7); g.fill(); // pool of lamplight on the walk
    }
    // the bridge is closed to cars, which is why there's room to fight
    barricade(g, PYL_S + 90, BASE_Y + 6, ['BRIDGE', 'CLOSED']);
    barricade(g, PYL_S + 150, BASE_Y + 6, null);
    for (const x of [PYL_S + 220, 1500, 1560, 2600, 3410, 3460]) cone(g, x, BASE_Y + 8);
    { const x = 1840; R(g, '#5a5a5a', x, 120, 2, BASE_Y - 120); R(g, '#f0f0f0', x - 26, 100, 54, 22); R(g, '#1a1a1a', x - 25, 101, 52, 20); R(g, '#f0f0f0', x - 24, 102, 50, 18); Y.signText(g, 'WEIGHT', x - 24, 103, 50, 7, { face: 'bold', col: '#1a1a1a', padY: 0 }); Y.signText(g, 'LIMIT 26T', x - 24, 112, 50, 7, { face: 'condensed', col: '#1a1a1a', padY: 0 }); }
    { const x = 2900; R(g, '#5a5a5a', x, 118, 2, BASE_Y - 118); poly(g, '#ff9a20', [x + 1, 82, x + 33, 106, x + 1, 130, x - 31, 106]); Y.signText(g, 'STEEL', x - 15, 97, 32, 7, { face: 'pixel', col: '#1a1a1a', padY: 0 }); Y.signText(g, 'WORK', x - 15, 106, 32, 7, { face: 'pixel', col: '#1a1a1a', padY: 0 }); }
    // the works near the north end — Big Rusty's job site
    // where the old railing is cut out: orange safety netting on temporary posts, a tarp hung over scaffold
    { const a = WORKS0 + 150, b = WORKS0 + 300;
      g.clearRect(a, 104, b - a, 52);
      R(g, '#8a6a40', a - 2, 156, b - a + 4, 3); // raw steel stub of the removed rail
      for (let x = a; x < b; x++) for (let y = 112; y < 154; y++) if ((x + y) % 6 === 0 || (x - y + 600) % 6 === 0) R(g, '#e8701c', x, y, 1, 1);
      for (let x = a; x <= b; x += 30) { R(g, '#5a5a5a', x, 106, 2, 52); R(g, '#3a3a3a', x - 2, 156, 6, 2); }
      R(g, '#ff8a30', a, 110, b - a, 2); R(g, '#ff8a30', a, 152, b - a, 1); }
    crane(g, WORKS0 + 140);
    ibeams(g, WORKS0 + 200, BASE_Y + 4, 4);
    workTrailer(g, rnd, WORKS0 + 320);
    ibeams(g, WORKS0 + 470, BASE_Y + 4, 2);
    for (let k = 0; k < 3; k++) { const x = WORKS0 + 580 + k * 26; g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(x, BASE_Y - 10, 10, 0, 7); g.fill(); g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(x, BASE_Y - 10, 7, 0, 7); g.fill(); g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(x, BASE_Y - 10, 3, 0, 7); g.fill(); }
    for (const x of [WORKS0 + 60, WORKS0 + 680]) { R(g, '#3a3a3a', x, 104, 2, BASE_Y - 104); R(g, '#3a3a3a', x - 8, BASE_Y - 2, 18, 2); R(g, '#e8e8e8', x - 6, 98, 14, 8); glow(g, x + 1, 102, 50, 'rgba(255,255,230,0.5)'); }
    { const a = WORKS0 + 560, b = WORKS0 + 660; // scaffold with a blue tarp hanging from it
      for (let x = a; x <= b; x += 25) R(g, '#8a8a90', x, 112, 2, BASE_Y - 112); for (const y of [112, 140]) R(g, '#8a8a90', a, y, b - a + 2, 2);
      R(g, '#a8763a', a - 2, 138, b - a + 6, 3);
      poly(g, '#2a5a9a', [a + 28, 114, b - 2, 114, b - 4, 142, b - 26, 138, a + 50, 144, a + 30, 138]); for (let x = a + 36; x < b - 8; x += 12) R(g, '#1e4a80', x, 116, 2, 22); R(g, '#4a7ab8', a + 28, 114, b - a - 30, 1);
      R(g, '#3a3a3a', a + 70, 148, 22, 14); R(g, '#c02020', a + 72, 150, 18, 8); R(g, '#1a1a1a', a + 74, 160, 4, 4); R(g, '#1a1a1a', a + 84, 160, 4, 4); // welder's generator
      g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(a + 80, 148); g.quadraticCurveTo(a + 60, 120, a + 46, 112); g.stroke(); }
    R(g, '#2a6aa0', WORKS0 + 689, BASE_Y - 44, 18, 44); R(g, '#3a7ab0', WORKS0 + 689, BASE_Y - 44, 18, 3); R(g, '#1e5a90', WORKS0 + 698, BASE_Y - 38, 1, 34); R(g, '#e8e8e8', WORKS0 + 693, BASE_Y - 34, 3, 3); // the porta-john
    barricade(g, WORKS1 - 60, BASE_Y + 6, ['HARD', 'HAT AREA']);
    // Millvale end
    rowhouses(g, rnd, PYL_N + 60, w, 'PIEROGI & DELI');
    { const x = PYL_N + 42; R(g, '#3a2a1a', x, 112, 3, BASE_Y - 112); R(g, '#3a2a1a', x + 81, 112, 3, BASE_Y - 112);
      R(g, '#1e3a6a', x - 4, 84, 92, 30); R(g, '#e8d070', x - 3, 85, 90, 1); R(g, '#e8d070', x - 3, 112, 90, 1);
      Y.signText(g, 'WELCOME TO', x - 4, 87, 92, 9, { face: 'pixel', col: '#e8d070' }); Y.signText(g, 'MILLVALE', x - 4, 96, 92, 15, { face: 'serif', col: '#ffffff', max: 12 }); }

    // ---- the deck: sidewalk, curb, roadway with expansion joints
    R(g, '#8a8680', 0, BASE_Y, w, CURB_Y - BASE_Y);
    for (let x = 0; x < w; x += 30) R(g, '#7a766e', x, BASE_Y, 1, CURB_Y - BASE_Y);
    Y.BGU.sidewalkDetail(g, rnd, 0, w);
    const st = g.createLinearGradient(0, CURB_Y, 0, H); st.addColorStop(0, '#3a3638'); st.addColorStop(1, '#4a4446');
    g.fillStyle = st; g.fillRect(0, CURB_Y, w, H - CURB_Y);
    R(g, '#b8b4ac', 0, CURB_Y, w, 2); R(g, '#5a5650', 0, CURB_Y + 2, w, 2);
    Y.BGU.streetDetail(g, rnd, 0, w);
    for (let x = 0; x < w; x += 40) R(g, '#d8d4c8', x, 230, 20, 2); // lane dashes
    // a green bike lane along the curb, a bike stencil now and then
    R(g, 'rgba(60,140,70,0.55)', PYL_S, 200, PYL_N - PYL_S, 10); R(g, '#e8e8e0', PYL_S, 211, PYL_N - PYL_S, 1);
    for (let x = PYL_S + 120; x < PYL_N; x += 380) { g.strokeStyle = '#e8e8e0'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, 206, 3, 2, 0, 0, 7); g.ellipse(x + 10, 206, 3, 2, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 206); g.lineTo(x + 4, 203); g.lineTo(x + 9, 203); g.lineTo(x + 10, 206); g.moveTo(x + 4, 203); g.lineTo(x + 5, 206); g.lineTo(x + 9, 203); g.stroke(); }
    for (let x = PYL_S + 30; x < PYL_N; x += 420) { // finger-plate expansion joints
      R(g, '#6e6c68', x - 2, BASE_Y + 2, 10, CURB_Y - BASE_Y - 3); R(g, '#86847e', x - 2, BASE_Y + 2, 10, 1); for (let y = BASE_Y + 5; y < CURB_Y - 2; y += 4) R(g, '#5e5c58', x, y, 6, 1); // cover plate on the walk
      R(g, '#2a2a2c', x, CURB_Y + 4, 4, H - CURB_Y - 4); for (let y = CURB_Y + 4; y < H; y += 3) R(g, '#5a5a60', x + (y % 6 ? 0 : 2), y, 2, 2);
    }
    // sundown light raking across the deck
    const lg = g.createLinearGradient(0, BASE_Y, 0, H); lg.addColorStop(0, 'rgba(255,170,100,0.10)'); lg.addColorStop(1, 'rgba(255,170,100,0)');
    g.fillStyle = lg; g.fillRect(PYL_S, BASE_Y, PYL_N - PYL_S, H - BASE_Y);
    for (let x = PYL_S + 30; x < PYL_N - 30; x += 8) { const post = (x - PYL_S - 30) % 40 === 0; g.fillStyle = `rgba(40,20,40,${post ? 0.22 : 0.1})`; g.beginPath(); g.moveTo(x, BASE_Y); g.lineTo(x + (post ? 4 : 1), BASE_Y); g.lineTo(x + (post ? 2 : 0) - 8, CURB_Y - 1); g.lineTo(x - 9, CURB_Y - 1); g.fill(); }
    baseShadow(g, 0, w, BASE_Y, 0.35);
    return c;
  }

  function fore(g, cx) { // the front rail of the bridge, just out of focus at the bottom of the frame
    const off = cx * 1.15, x0 = PYL_S * 1.15 - off, x1 = PYL_N * 1.15 - off;
    if (x1 < 0 || x0 > W) return;
    const a = Math.max(0, x0), b = Math.min(W, x1);
    g.fillStyle = 'rgba(20,24,22,0.85)'; g.fillRect(a, 264, b - a, 6);
    for (let x = Math.ceil((a + off) / 46) * 46 - off; x < b; x += 46) g.fillRect(Math.round(x), 256, 5, 14);
  }

  // a welder at work on the scaffold: an arc that flickers blue-white and throws sparks
  const WELD_X = WORKS0 + 606, WELD_Y = 112;
  function anim(g, cx, t) {
    const x = WELD_X - cx; if (x < -40 || x > W + 40) return;
    const on = ((t >> 3) % 11) < 7;
    if (!on) return;
    const f = 0.6 + 0.4 * Math.abs(Math.sin(t * 0.9));
    glow(g, x, WELD_Y, 16 + f * 8, `rgba(170,200,255,${0.45 * f})`);
    R(g, '#ffffff', x - 1, WELD_Y - 1, 2, 2);
    for (let i = 0; i < 6; i++) { const ph = ((t * 1.7 + i * 23) % 40) / 40, sx = x + (i - 2.5) * 3 * ph * 3, sy = WELD_Y + ph * ph * 40; R(g, ph < 0.5 ? '#fff0a0' : '#ff9a30', Math.round(sx), Math.round(sy), 1, 1); }
  }

  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.bridge = () => new Y.ParallaxBG({
    sky: buildSky(),
    layers: [{ c: buildFar(), par: PAR.far, anim: farAnim }, { c: buildMid(), par: PAR.mid, anim: midAnim }],
    near: buildNear(),
    anim, fore,
    grade: makeGrade({ top: 'rgba(255,120,70,0.10)', bottom: 'rgba(40,20,70,0.16)', vig: 'rgba(20,0,20,0.32)' }),
  });
})(window.Y);
