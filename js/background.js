'use strict';
// Downtown Pittsburgh at dusk, in December. Everything is painted procedurally
// into parallax layers once at startup.
(function (Y) {
  const W = Y.W, H = Y.H, SW = 5000; // downtown stage length
  const BASE_Y = 170;      // where storefronts meet the sidewalk
  const CURB_Y = 196;      // sidewalk/street edge
  const PAR = { ridge: 0.08, far: 0.22, mid: 0.5 };
  let NEON = null, TRAFFIC = null; // animated bits collected while a near layer is built

  function R(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function poly(g, c, pts) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
  function glow(g, x, y, r, col, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.globalAlpha = a == null ? 1 : a; g.globalCompositeOperation = 'lighter';
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  function windows(g, rnd, x, y, w, h, cw, ch, gx, gy, lit, dark, p) {
    for (let yy = y; yy + ch <= y + h; yy += ch + gy)
      for (let xx = x; xx + cw <= x + w; xx += cw + gx)
        R(g, rnd() < p ? lit[Math.floor(rnd() * lit.length)] : dark, xx, yy, cw, ch);
  }
  const LIT = ['#ffd889', '#ffe7b0', '#f6c86a', '#fff2cf'];
  const LIT_FAR = ['#e8c070', '#d8b060', '#f0d090'];

  // ---------------------------------------------------------------- texture kit (shared with the other stages)
  function brickTex(g, rnd, x, y, w, h, col) {
    R(g, Y.shade(col, 0.7), x, y, w, h); // mortar
    for (let yy = y, row = 0; yy < y + h; yy += 3, row++) {
      const off = (row % 2) * 3;
      for (let xx = x - off; xx < x + w; xx += 6) {
        const r = rnd(), f = r < 0.05 ? 0.78 : (r > 0.96 ? 1.14 : 0.93 + rnd() * 0.12);
        const bx = Math.max(x, xx), bw = Math.min(xx + 5, x + w) - bx;
        if (bw > 0) R(g, Y.shade(col, f), bx, yy, bw, Math.min(2, y + h - yy));
      }
    }
  }
  function stoneTex(g, rnd, x, y, w, h, col) {
    R(g, col, x, y, w, h);
    for (let yy = y + 6, row = 0; yy < y + h; yy += 7, row++) {
      R(g, Y.shade(col, 0.82), x, yy, w, 1);
      for (let xx = x + (row % 2) * 9; xx < x + w; xx += 18) R(g, Y.shade(col, 0.86), xx, yy - 6, 1, 6);
    }
    for (let i = 0; i < w * h * 0.025; i++) R(g, rnd() < 0.5 ? Y.shade(col, 0.9) : Y.shade(col, 1.08), x + rnd() * w, y + rnd() * h, 1, 1);
  }
  function grime(g, x, y, w, h, a) {
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, 'rgba(10,5,10,0)'); gr.addColorStop(1, `rgba(10,5,10,${a == null ? 0.28 : a})`);
    g.fillStyle = gr; g.fillRect(x, y, w, h);
  }
  // detail inside one upper window: curtains, blinds, people, plants
  function winDetail(g, rnd, x, y, w, h, lit, frame) {
    if (lit) {
      const r = rnd();
      if (r < 0.3) { R(g, Y.shade(lit, 0.62), x, y, 3, h); R(g, Y.shade(lit, 0.62), x + w - 3, y, 3, h); }
      else if (r < 0.5) { for (let yy = y; yy < y + h * 0.55; yy += 2) R(g, Y.shade(lit, 0.82), x, yy, w, 1); }
      else if (r < 0.65) { // someone looking out
        R(g, '#2a1e1a', x + w / 2 - 2, y + h - 7, 5, 7); g.fillStyle = '#2a1e1a'; g.beginPath(); g.arc(x + w / 2 + 0.5, y + h - 9, 2.2, 0, 7); g.fill();
      } else if (r < 0.75) { R(g, '#2a5a2a', x + 2, y + h - 5, w - 4, 3); R(g, '#3a7a3a', x + 3, y + h - 8, 2, 4); R(g, '#3a7a3a', x + w - 5, y + h - 7, 2, 3); }
      else if (r < 0.82) { R(g, '#ff4040', x + 2, y + 2, 1, 1); R(g, '#40ff40', x + 5, y + 2, 1, 1); R(g, '#ffd040', x + 8, y + 2, 1, 1); }
    } else {
      g.globalAlpha = 0.22; poly(g, '#8a9ac8', [x + w * 0.5, y, x + w, y, x + w * 0.3, y + h, x, y + h]); g.globalAlpha = 1;
      if (rnd() < 0.15) { R(g, '#8a8a90', x + 1, y + h - 5, w - 2, 5); R(g, '#5a5a60', x + 1, y + h - 2, w - 2, 1); } // window AC unit
    }
  }
  const POSTER_COLS = ['#ffb612', '#e83a3a', '#3a8ae8', '#f4f4f4', '#40c060', '#ff70c0'];
  function poster(g, rnd, x, y) {
    const w = 6 + Math.floor(rnd() * 4), h = 8 + Math.floor(rnd() * 4), c = POSTER_COLS[Math.floor(rnd() * POSTER_COLS.length)];
    R(g, c, x, y, w, h);
    R(g, '#141414', x + 1, y + 2, w - 2, 1); R(g, Y.shade(c, 0.6), x + 1, y + 4, w - 3, 1); R(g, Y.shade(c, 0.6), x + 1, y + 6, w - 2, 1);
    R(g, '#d8d0c0', x + w - 2, y + h - 2, 2, 2); // torn corner
  }
  function graffiti(g, rnd, x, y, w) {
    const c = ['#e83ae0', '#3ae8e0', '#e8e83a', '#ff6a30', '#f4f4f4'][Math.floor(rnd() * 5)];
    g.save(); g.globalAlpha = 0.75; g.strokeStyle = c; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath();
    let px = x, py = y + rnd() * 6;
    g.moveTo(px, py);
    for (let i = 0; i < 6 + rnd() * 5; i++) { px += 2 + rnd() * (w / 6); py = y + rnd() * 8; g.lineTo(px, py); }
    g.stroke(); g.restore();
  }
  function pigeonShape(g, x, y, f, ph, flying) {
    g.fillStyle = '#5a5e6e'; g.fillRect(x - 3, y - 4, 6, 3);
    g.fillStyle = '#7a7e8e'; g.fillRect(x - 2, y - 5, 4, 1);
    g.fillStyle = '#4a7a6a'; g.fillRect(x + f * 2, y - 6, 2, 2);
    g.fillStyle = '#3a3e4a'; g.fillRect(x + f * 3, y - 7 + (flying ? 0 : (ph > 0.5 ? 2 : 0)), 2, 2);
    if (flying) { g.fillStyle = '#6a6e7e'; const u = ph > 0.5 ? -3 : 1; g.fillRect(x - 4, y - 5 + u, 3, 2); g.fillRect(x + 1, y - 5 + u, 3, 2); }
    else { g.fillStyle = '#d07040'; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); }
  }

  // ================================================================ SKY
  function buildSky() {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 190);
    gr.addColorStop(0, '#0b0820'); gr.addColorStop(0.35, '#231642'); gr.addColorStop(0.62, '#5a2a5e');
    gr.addColorStop(0.82, '#b8505a'); gr.addColorStop(1, '#f08a4a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rnd = Y.rng(7);
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.4 + rnd() * 0.6; R(g, '#ffffff', rnd() * W, rnd() * 70, 1, 1); }
    g.globalAlpha = 1;
    // moon
    g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(400, 34, 11, 0, 7); g.fill();
    g.fillStyle = '#d8ceb0'; g.beginPath(); g.arc(396, 31, 3, 0, 7); g.arc(404, 38, 2, 0, 7); g.fill();
    glow(g, 400, 34, 40, 'rgba(255,240,200,0.35)');
    // wispy clouds
    g.globalAlpha = 0.35;
    for (let i = 0; i < 7; i++) { const x = rnd() * W, y = 60 + rnd() * 70, w = 60 + rnd() * 90; R(g, '#3a2050', x, y, w, 2); R(g, '#7a3a60', x + 10, y + 2, w * 0.7, 1); }
    g.globalAlpha = 1;
    return c;
  }

  // ================================================================ RIDGE (Mt. Washington-ish hills, far)
  function buildRidge() {
    const w = Math.ceil(W + SW * PAR.ridge) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(11);
    g.fillStyle = '#2a1d3e'; g.beginPath(); g.moveTo(0, 190);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, 128 + Math.sin(x * 0.013) * 7 + Math.sin(x * 0.041) * 3);
    g.lineTo(w, 190); g.fill();
    for (let i = 0; i < 120; i++) { const x = rnd() * w; R(g, rnd() < 0.5 ? '#ffd080' : '#ffffff', x, 134 + Math.sin(x * 0.013) * 7 + rnd() * 30, 1, 1); }
    // the incline climbing the hillside, with the overlook up top
    for (const ix of [70, 330]) {
      const top = 128 + Math.sin(ix * 0.013) * 7;
      g.strokeStyle = '#140e20'; g.lineWidth = 2; g.beginPath(); g.moveTo(ix, 190); g.lineTo(ix + 40, top - 2); g.stroke();
      g.strokeStyle = '#4a3a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(ix + 1, 190); g.lineTo(ix + 41, top - 2); g.stroke();
      R(g, '#c83a2a', ix + 18, 150, 5, 4); R(g, '#ffe080', ix + 19, 151, 3, 1);
      R(g, '#1a1424', ix + 34, top - 10, 18, 8); R(g, '#ffd080', ix + 36, top - 8, 2, 2); R(g, '#ffd080', ix + 42, top - 8, 2, 2);
      glow(g, ix + 43, top - 6, 14, 'rgba(255,210,140,0.4)');
    }
    return c;
  }

  // ================================================================ FAR skyline with landmarks
  function tower(g, rnd, x, top, w, col, opts) {
    opts = opts || {};
    R(g, col, x, top, w, 200 - top);
    R(g, Y.shade(col, 0.78), x + w * 0.62, top, w * 0.38, 200 - top);
    windows(g, rnd, x + 2, top + 4, w - 4, 196 - top, opts.cw || 2, opts.ch || 2, opts.gx || 2, opts.gy || 3, LIT_FAR, Y.shade(col, 0.85), opts.lit || 0.18);
  }
  function usSteel(g, rnd, x) { // tall dark rusty triangular tower
    const top = 14, w = 70, col = '#3e2a24';
    R(g, '#4e352a', x, top, w * 0.45, 200);
    R(g, col, x + w * 0.45, top, w * 0.55, 200);
    for (let i = 0; i < 18; i++) R(g, i < 8 ? '#5e4434' : '#4a3226', x + 2 + i * 3.9, top, 1, 200);
    windows(g, rnd, x + 3, top + 4, w - 6, 180, 1, 2, 2.9, 2, LIT_FAR, 'rgba(0,0,0,0)', 0.12);
    R(g, '#2a1c18', x + 8, top - 4, w - 16, 4); R(g, '#2a1c18', x + 30, top - 14, 2, 10);
    R(g, '#ff3030', x + 30, top - 15, 2, 2);
  }
  function ppg(g, rnd, x, sc) { // glass neo-gothic castle with many spires
    sc = sc || 1;
    const glass = (xx, top, w, h) => {
      const gr = g.createLinearGradient(xx, top, xx + w, top + h);
      gr.addColorStop(0, '#7f93c0'); gr.addColorStop(0.5, '#3c4a78'); gr.addColorStop(1, '#2a3358');
      g.fillStyle = gr; g.fillRect(xx, top, w, h);
      for (let i = 0; i < w; i += 3 * sc) R(g, 'rgba(200,220,255,0.18)', xx + i, top, 1, h);
      const sp = 6 * sc;
      for (let i = 0; i <= w - sp + 0.1; i += sp) poly(g, '#5a6c9c', [xx + i, top, xx + i + sp, top, xx + i + sp / 2, top - 9 * sc]);
    };
    glass(x + 46 * sc, 92, 34 * sc, 120);
    glass(x, 100, 30 * sc, 120);
    const mw = 44 * sc, mt = 44;
    glass(x + 18 * sc, mt, mw, 170);
    poly(g, '#6a80b0', [x + 18 * sc + mw / 2 - 5 * sc, mt - 6, x + 18 * sc + mw / 2 + 5 * sc, mt - 6, x + 18 * sc + mw / 2, mt - 34 * sc]);
    windows(g, rnd, x + 20 * sc, mt + 6, mw - 4, 120, 1, 1, 3, 4, LIT_FAR, 'rgba(0,0,0,0)', 0.25);
  }
  function gulf(g, rnd, x) { // stepped pyramid crown with weather beacon
    const w = 40, top = 56, col = '#8a765c';
    tower(g, rnd, x, top, w, col, { lit: 0.22 });
    for (let i = 0; i < 4; i++) R(g, Y.shade(col, 0.95 - i * 0.05), x + 3 + i * 4, top - 5 - i * 5, w - 6 - i * 8, 5);
    R(g, '#4ab0ff', x + 16, top - 30, 8, 6);
    glow(g, x + 20, top - 27, 16, 'rgba(80,170,255,0.7)');
  }
  function fifthAve(g, rnd, x) { // pointy mast spire
    const w = 38, top = 70, col = '#4a5a7c';
    tower(g, rnd, x, top, w, col, { lit: 0.2 });
    poly(g, '#5a6a8c', [x, top, x + w, top, x + w / 2, top - 16]);
    R(g, '#8a9ab8', x + w / 2 - 1, top - 44, 2, 30);
    R(g, '#ff3030', x + w / 2 - 1, top - 46, 2, 2);
  }
  function mellon(g, rnd, x) { const top = 32, w = 58; tower(g, rnd, x, top, w, '#262a3a', { lit: 0.16, cw: 1, gx: 2 }); for (let i = 0; i < w; i += 6) R(g, '#30364a', x + i, top, 1, 170); }
  function oxford(g, rnd, x) { // octagonal stacked tiers
    const col = '#6c768e';
    poly(g, col, [x + 8, 52, x + 42, 52, x + 50, 60, x + 50, 200, x, 200, x, 60]);
    poly(g, Y.shade(col, 1.1), [x + 14, 40, x + 36, 40, x + 42, 46, x + 42, 52, x + 8, 52, x + 8, 46]);
    windows(g, rnd, x + 3, 62, 44, 130, 1, 2, 2, 2, LIT_FAR, '#59627a', 0.2);
  }
  function koppers(g, rnd, x) { // art deco with copper-green chateau roof
    const w = 40, top = 78;
    tower(g, rnd, x, top, w, '#9a8a6e', { lit: 0.25 });
    poly(g, '#3f8a6e', [x - 2, top, x + w + 2, top, x + w - 6, top - 16, x + 6, top - 16]);
    R(g, '#5aa88a', x + 6, top - 16, w - 12, 2);
  }
  function bridgePeek(g, x, w) { // yellow suspension bridge glimpse
    const y = 150;
    g.strokeStyle = '#e8b818'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, y - 2); g.quadraticCurveTo(x + w / 2, y - 26, x + w, y - 2); g.stroke();
    R(g, '#e8b818', x, y, w, 3);
    for (let i = 8; i < w; i += 8) R(g, '#c89810', x + i, y - 2 - Math.sin((i / w) * Math.PI) * 11, 1, 3 + Math.sin((i / w) * Math.PI) * 11);
    R(g, '#e8b818', x - 2, y - 16, 4, 20); R(g, '#e8b818', x + w - 2, y - 16, 4, 20);
  }

  function buildFar() {
    const w = Math.ceil(W + SW * PAR.far) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(21);
    // haze
    const gr = g.createLinearGradient(0, 100, 0, 200); gr.addColorStop(0, 'rgba(240,138,74,0)'); gr.addColorStop(1, 'rgba(240,138,74,0.25)');
    bridgePeek(g, 20, 90); bridgePeek(g, 1300, 100);
    // generic filler towers
    for (let x = -10; x < w; x += 18 + rnd() * 26) {
      const tw = 18 + rnd() * 26, top = 85 + rnd() * 55;
      tower(g, rnd, x, top, tw, ['#2e3150', '#34304e', '#2a2c48', '#3a3554'][Math.floor(rnd() * 4)], { lit: 0.15 });
    }
    usSteel(g, rnd, 130);
    gulf(g, rnd, 300);
    oxford(g, rnd, 420);
    ppg(g, rnd, 545);
    fifthAve(g, rnd, 760);
    mellon(g, rnd, 880);
    koppers(g, rnd, 1030);
    usSteel(g, rnd, 1180);
    gulf(g, rnd, 1400);
    g.fillStyle = gr; g.fillRect(0, 100, w, 100);
    return c;
  }

  // ================================================================ MID layer: closer rooftops
  function buildMid() {
    const w = Math.ceil(W + SW * PAR.mid) + 4, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(33);
    const cols = ['#4a3440', '#3e3848', '#523a3a', '#3a3a50', '#5a4438', '#454055'];
    let x = -20;
    while (x < w) {
      const bw = 50 + rnd() * 70, top = 70 + rnd() * 60, col = cols[Math.floor(rnd() * cols.length)];
      R(g, col, x, top, bw, 200);
      R(g, Y.shade(col, 1.25), x, top, bw, 2);
      R(g, Y.shade(col, 0.8), x + bw - 6, top, 6, 200);
      windows(g, rnd, x + 4, top + 6, bw - 12, 120, 3, 4, 3, 4, LIT, Y.shade(col, 0.7), 0.28);
      const r = rnd();
      if (r < 0.2) { // water tank
        R(g, '#2a2228', x + 10, top - 14, 12, 12); poly(g, '#2a2228', [x + 9, top - 14, x + 23, top - 14, x + 16, top - 20]);
        R(g, '#2a2228', x + 11, top - 2, 1, 3); R(g, '#2a2228', x + 20, top - 2, 1, 3); R(g, '#c8ccd8', x + 11, top - 17, 9, 1);
      } else if (r < 0.35) { // antenna
        R(g, '#2a2228', x + bw / 2, top - 22, 1, 22); R(g, '#ff3030', x + bw / 2 - 0.5, top - 23, 2, 2);
      } else if (r < 0.5) { // cornice
        R(g, Y.shade(col, 1.35), x - 2, top - 3, bw + 4, 3);
      } else if (r < 0.65) { // mansard roof with dormers
        poly(g, Y.shade(col, 0.7), [x + 2, top, x + bw - 2, top, x + bw - 8, top - 12, x + 8, top - 12]);
        for (let k = x + 12; k < x + bw - 16; k += 14) { R(g, Y.shade(col, 0.85), k, top - 10, 6, 8); R(g, rnd() < 0.4 ? '#e8c070' : '#2a2438', k + 1, top - 8, 4, 5); }
        R(g, '#c8ccd8', x + 8, top - 13, bw - 16, 1);
      } else if (r < 0.78) { // setback penthouse
        const pw = bw * 0.5; R(g, Y.shade(col, 0.9), x + bw * 0.2, top - 16, pw, 16); R(g, '#c8ccd8', x + bw * 0.2, top - 17, pw, 1);
        windows(g, rnd, x + bw * 0.2 + 3, top - 12, pw - 6, 10, 3, 4, 3, 4, LIT, Y.shade(col, 0.7), 0.4);
      }
      R(g, '#c8ccd8', x, top - 1, bw, 1); // snow along the roof edge
      if (rnd() < 0.25) for (let k = x + 3; k < x + bw - 3; k += 3) R(g, ['#ff6060', '#ffe080', '#80c0ff', '#80ff90'][(k / 3 | 0) % 4], k, top + 2, 1, 1); // rooftop holiday lights
      x += bw + rnd() * 6;
    }
    // a tower crane over the Liberty Ave job (sits behind the scaffolding at this depth)
    const kx = 1000, ky = 36;
    for (let y = ky + 2; y < 200; y += 6) { R(g, '#a88a2a', kx, y, 1, 6); R(g, '#a88a2a', kx + 6, y, 1, 6); R(g, '#8a7020', kx, y + 5, 7, 1); }
    R(g, '#a88a2a', kx - 60, ky, 130, 2); R(g, '#8a7020', kx - 60, ky + 4, 130, 1);
    for (let k = kx - 60; k < kx + 70; k += 6) R(g, '#8a7020', k, ky + 1, 1, 4);
    poly(g, '#a88a2a', [kx, ky, kx + 7, ky, kx + 3.5, ky - 8]); R(g, '#ff3030', kx + 3, ky - 10, 2, 2); R(g, '#ff3030', kx + 69, ky - 2, 2, 2);
    R(g, '#3a3a40', kx - 50, ky + 4, 14, 8); R(g, '#c8a030', kx + 2, ky + 6, 5, 6);
    R(g, '#2a2228', kx + 46, ky + 4, 1, 34); R(g, '#2a2228', kx + 44, ky + 38, 5, 3);
    // gothic church spire (Trinity-ish)
    const cx = 640;
    R(g, '#3a2e3a', cx, 60, 26, 150); poly(g, '#3a2e3a', [cx - 2, 60, cx + 28, 60, cx + 13, 8]);
    R(g, '#f0c060', cx + 10, 80, 6, 12); poly(g, '#f0c060', [cx + 10, 80, cx + 16, 80, cx + 13, 76]);
    // rooftop billboards
    // placed where the near rooflines dip low enough to show them (the near towers hide this layer elsewhere)
    billboard(g, 520, 34, 'PIEROGIES N\'AT', '#ffb612', '#141414', 'black');
    billboard(g, 1080, 44, 'REDD UP DAHNTAHN', '#141414', '#ffb612', 'italic');
    billboard(g, 1260, 38, 'YINZ DESERVE BETTER', '#1a3a8a', '#ffffff', 'serif');
    billboard(g, 1450, 46, 'ARN CITY - STEEL TOWN', '#8a1a1a', '#ffe0a0', 'tall');
    return c;
  }
  function billboard(g, x, y, txt, bg, fg, face) {
    const w = Y.textWidth(txt, 1) + 14;
    R(g, '#1a1418', x + 6, y + 18, 2, 22); R(g, '#1a1418', x + w - 8, y + 18, 2, 22);
    for (let k = x + 6; k < x + w - 6; k += 6) R(g, '#1a1418', k, y + 26, 1, 14); // catwalk railing
    R(g, '#1a1418', x + 4, y + 25, w - 8, 1);
    R(g, '#1a1418', x - 1, y - 1, w + 2, 20); R(g, bg, x, y, w, 18); R(g, '#e8ecf4', x - 1, y - 2, w + 2, 1);
    Y.signText(g, txt, x, y, w, 18, { face: face || 'pixel', col: fg, pad: 5, max: 9 });
    for (const lx of [x + w * 0.25, x + w * 0.75]) { R(g, '#1a1418', lx, y + 19, 1, 3); glow(g, lx, y + 6, 18, 'rgba(255,240,180,0.22)'); }
  }

  // ================================================================ NEAR layer: the street itself
  // a stepped (pixel) semicircle whose flat side sits on y
  function archTop(g, c, cx, y, r) {
    for (let i = 0; i < r; i++) { const hw = Math.round(Math.sqrt(r * r - (r - i - 0.5) * (r - i - 0.5))); R(g, c, cx - hw, y - r + i, hw * 2, 1); }
  }
  const WIN_STYLES = ['grid', 'arch', 'pair', 'tall', 'grid', 'bay'];
  const CORNICES = ['bracket', 'pediment', 'parapet', 'corbel'];
  // upper floors: several window patterns so neighbouring buildings don't repeat
  function upperWindows(g, rnd, x, w, top, col, style, fireEscape) {
    const winTop = top + 14, winBot = 92;
    const lintel = Y.shade(col, 1.3), rev = Y.shade(col, 0.55), sill = Y.shade(col, 1.2), mull = Y.shade(col, 0.6);
    const pane = (xx, yy, ww, hh, arch) => {
      const lit = rnd() < 0.42, lc = LIT[Math.floor(rnd() * 4)], gc = lit ? lc : '#232a44';
      R(g, rev, xx - 1, yy - 1, ww + 2, hh + 1);
      if (arch) { archTop(g, rev, xx + ww / 2, yy, ww / 2 + 1); archTop(g, lit ? Y.shade(lc, 0.85) : '#1e2440', xx + ww / 2, yy, ww / 2); }
      R(g, gc, xx, yy, ww, hh);
      winDetail(g, rnd, xx, yy, ww, hh, lit ? lc : null);
      if (ww >= 8) R(g, mull, xx + Math.floor(ww / 2), yy, 1, hh);
      R(g, mull, xx, yy + Math.round(hh * 0.42), ww, 1);
      R(g, sill, xx - 2, yy + hh, ww + 4, 2); R(g, '#f2f2f8', xx - 2, yy + hh - 1, ww + 4, 1);
    };
    const rows = [];
    if (style === 'tall') {
      for (let yy = winTop; yy + 18 <= winBot; yy += 24) { rows.push(yy); for (let xx = x + 8; xx + 7 <= x + w - 7; xx += 12) { R(g, lintel, xx - 1, yy - 3, 9, 2); pane(xx, yy, 7, 18); } }
    } else if (style === 'pair') {
      for (let yy = winTop; yy + 14 <= winBot; yy += 20) { rows.push(yy); for (let xx = x + 9; xx + 20 <= x + w - 7; xx += 27) { R(g, lintel, xx - 2, yy - 3, 24, 2); R(g, Y.shade(col, 1.45), xx + 9, yy - 4, 2, 3); pane(xx, yy, 9, 14); pane(xx + 11, yy, 9, 14); } }
    } else if (style === 'arch') {
      for (let yy = winTop + 5; yy + 12 <= winBot; yy += 20) { rows.push(yy); for (let xx = x + 8; xx + 10 <= x + w - 6; xx += 17) { archTop(g, lintel, xx + 5, yy - 1, 7); R(g, Y.shade(col, 1.45), xx + 4, yy - 9, 2, 3); pane(xx, yy, 10, 12, true); } }
    } else {
      for (let yy = winTop; yy + 14 <= winBot; yy += 20) { rows.push(yy); for (let xx = x + 8; xx + 10 <= x + w - 6; xx += 17) { R(g, lintel, xx - 1, yy - 2, 12, 2); pane(xx, yy, 10, 14); } }
      if (style === 'bay' && rows.length) { // a projecting oriel bay over the middle
        const bw = 38, bx = Math.round(x + w / 2 - bw / 2), by = rows[0] - 6, bc = Y.shade(col, 1.06);
        R(g, bc, bx, by, bw, 92 - by); R(g, Y.shade(col, 0.72), bx + bw - 3, by, 3, 92 - by); R(g, Y.shade(col, 1.3), bx, by, 2, 92 - by);
        poly(g, '#3f6a5a', [bx - 3, by, bx + bw + 3, by, bx + bw - 2, by - 6, bx + 2, by - 6]); R(g, '#f2f2f8', bx + 2, by - 7, bw - 4, 1);
        for (const yy of rows) for (let k = 0; k < 3; k++) pane(bx + 4 + k * 11, yy, 8, 14);
        poly(g, Y.shade(col, 0.6), [bx, 92, bx + bw, 92, bx + bw - 6, 96, bx + 6, 96]);
      }
    }
    if (fireEscape && rows.length) { // landings with railings, ladders between them
      const fx = x + 5, fw = Math.min(56, w * 0.5), ink = '#1c1c22';
      for (let i = 0; i < rows.length; i++) {
        const py = rows[i] + 16;
        R(g, ink, fx, py, fw, 2); R(g, '#f2f2f8', fx, py - 1, fw, 1);
        R(g, ink, fx, py - 7, fw, 1); for (let k = 0; k <= fw; k += 4) R(g, ink, fx + k, py - 7, 1, 7);
        if (i > 0) { g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.moveTo(fx + fw - 4.5, py); g.lineTo(fx + fw - 18.5, rows[i - 1] + 16); g.stroke(); }
      }
      R(g, ink, fx + 4, rows[rows.length - 1] + 18, 1, 6); R(g, ink, fx + 8, rows[rows.length - 1] + 18, 1, 6); // drop ladder
    }
    return rows;
  }
  // roofline: bracketed cornice, pediment, stepped parapet with a date stone, or corbelled brick
  function cornice(g, rnd, x, w, top, col, style, date) {
    const dk = Y.shade(col, 0.55), lt = Y.shade(col, 1.25);
    if (style === 'parapet') {
      const pw = Math.min(54, w * 0.45), px = Math.round(x + w / 2 - pw / 2);
      R(g, Y.shade(col, 0.95), px, top - 12, pw, 12); R(g, dk, px - 1, top - 13, pw + 2, 2); R(g, '#f2f2f8', px - 1, top - 15, pw + 2, 2);
      if (date !== false && top - 11 >= 32) { R(g, Y.shade(col, 1.35), px + pw / 2 - 12, top - 11, 24, 8); /* (no date stone up under the HUD) */ Y.signText(g, date || '1911', px + pw / 2 - 12, top - 11, 24, 8, { face: 'small', col: Y.shade(col, 0.45), pad: 1, padY: 1 }); }
    } else if (style === 'pediment') {
      const pw = Math.min(70, w * 0.6), px = x + w / 2 - pw / 2;
      poly(g, '#f2f2f8', [px - 2, top - 1, px + pw + 2, top - 1, px + pw / 2, top - 13]);
      poly(g, Y.shade(col, 1.05), [px, top, px + pw, top, px + pw / 2, top - 11]);
      poly(g, dk, [px + 6, top - 1, px + pw - 6, top - 1, px + pw / 2, top - 8]);
      g.fillStyle = Y.shade(col, 1.3); g.fillRect(Math.round(px + pw / 2 - 2), top - 5, 4, 3);
    }
    R(g, dk, x - 2, top, w + 4, 5); R(g, lt, x - 2, top + 5, w + 4, 1);
    if (style === 'corbel') { for (let i = x + 2; i < x + w - 4; i += 8) { archTop(g, dk, i + 3, top + 10, 3); R(g, lt, i, top + 6, 1, 4); } }
    else for (let i = x; i < x + w; i += 5) R(g, dk, i, top + 6, 2, style === 'bracket' ? 3 : 2);
    R(g, '#f2f2f8', x - 2, top - 2, w + 4, 2); // snow on the ledge
    for (let i = x; i < x + w; i += 7 + Math.floor(rnd() * 9)) R(g, '#dfe4ee', i, top + 1, 1, 1 + Math.floor(rnd() * 3)); // icicles
  }
  // projecting vertical sign, one letter per cell
  function bladeSign(g, rnd, x, y, txt, bg, fg, neon) {
    // a dark board with a tube border and bold letters; the glow goes on first so it never washes the letters
    const bw = 12, h = txt.length * 8 + 5, trim = Y.shade(fg, 0.55);
    if (neon) glow(g, x + bw / 2, y + h / 2, h * 0.7, neon, 0.35);
    R(g, '#1a1a1a', x - 4, y + 2, 5, 1); R(g, '#1a1a1a', x - 4, y + h - 4, 5, 1);
    R(g, '#0c0c0e', x - 1, y - 1, bw + 2, h + 2); R(g, bg, x, y, bw, h);
    R(g, trim, x + 1, y + 1, bw - 2, 1); R(g, trim, x + 1, y + h - 2, bw - 2, 1); R(g, trim, x + 1, y + 1, 1, h - 2); R(g, trim, x + bw - 2, y + 1, 1, h - 2);
    for (let i = 0; i < txt.length; i++) Y.signText(g, txt[i], x, y + 2 + i * 8, bw, 8, { face: 'bold', col: fg, pad: 0, padY: 0 });
    if (neon && NEON) NEON.push({ x, y, w: bw, h, seed: rnd() * 1000 });
  }
  function storefront(g, rnd, x, w, o) {
    const top = o.top != null ? o.top : 30 + rnd() * 30;
    const col = o.color;
    if (o.brick) brickTex(g, rnd, x, top, w, BASE_Y - top, col);
    else stoneTex(g, rnd, x, top, w, BASE_Y - top, col);
    grime(g, x, top + (BASE_Y - top) * 0.5, w, (BASE_Y - top) * 0.5, 0.22);
    R(g, Y.shade(col, 0.7), x + w - 3, top, 3, BASE_Y - top);
    R(g, Y.shade(col, 1.12), x, top + 8, 2, BASE_Y - top - 8); // pilaster
    if (o.quoins) for (let yy = top + 8; yy < 92; yy += 8) { R(g, Y.shade(col, 1.22), x, yy, 6, 4); R(g, Y.shade(col, 1.22), x + w - 7, yy + 4, 6, 4); }
    cornice(g, rnd, x, w, top, col, o.cornice || CORNICES[Math.floor(rnd() * CORNICES.length)], o.date);
    upperWindows(g, rnd, x, w, top, col, o.win || WIN_STYLES[Math.floor(rnd() * WIN_STYLES.length)], o.fireEscape);
    // band between floors
    R(g, Y.shade(col, 0.6), x, 94, w, 4); R(g, Y.shade(col, 1.15), x, 94, w, 1);
    if (o.blade) bladeSign(g, rnd, x + w - 16, o.blade.y || 48, o.blade.t, o.blade.bg || '#141414', o.blade.fg || '#ffb612', o.blade.neon);
    // flyers on the pier between door and window, a tag or two lower down
    if (rnd() < 0.6) { poster(g, rnd, x + 2 + rnd() * 4, 128 + rnd() * 10); if (rnd() < 0.5) poster(g, rnd, x + w - 12, 132 + rnd() * 8); }
    if (!o.clean && rnd() < 0.35) graffiti(g, rnd, x + 6 + rnd() * (w - 40), 160, 20 + rnd() * 10);
    // sign
    const sy = 99, sbg = o.signBg || '#141414';
    R(g, Y.shade(sbg, 0.6), x + 5, sy - 1, w - 10, 14);
    R(g, sbg, x + 6, sy, w - 12, 12);
    R(g, Y.shade(sbg, 1.6), x + 6, sy, w - 12, 1);
    if (o.sign) {
      Y.signText(g, o.sign, x + 6, sy, w - 12, 12, { face: o.font || Y.faceFor(o.sign), col: o.signFg || '#ffb612', max: 9 });
      if (o.neon) { glow(g, x + w / 2, sy + 6, w * 0.45, o.neon, 0.4); if (rnd() < 0.5 && NEON) NEON.push({ x: x + 6, y: sy, w: w - 12, h: 12, seed: rnd() * 1000 }); }
      // gooseneck lamps over the sign
      for (const lx of [x + 12, x + w - 13]) { R(g, '#1a1a1a', lx, sy - 4, 1, 4); R(g, '#1a1a1a', lx - 2, sy - 5, 4, 2); glow(g, lx, sy - 2, 8, 'rgba(255,220,160,0.35)'); }
    }
    // awning, metal canopy, or a prism-glass transom
    const ay = 113, front = o.front || 'awning';
    if (front === 'canopy') {
      R(g, '#22201e', x + 2, ay, w - 4, 5); R(g, '#4a4440', x + 2, ay, w - 4, 1); R(g, '#f4f4fa', x + 2, ay - 1, w - 4, 1);
      for (let i = x + 10; i < x + w - 8; i += 16) { R(g, '#fff0c8', i, ay + 5, 3, 1); glow(g, i + 1, ay + 7, 9, 'rgba(255,220,150,0.4)'); }
      R(g, '#2a2420', x + 4, ay + 6, w - 8, 5);
    } else if (front === 'transom') {
      R(g, '#2a2420', x + 4, ay - 1, w - 8, 12);
      for (let i = x + 6; i < x + w - 7; i += 4) { R(g, rnd() < 0.5 ? '#c89a5a' : '#a8804a', i, ay + 1, 3, 3); R(g, rnd() < 0.5 ? '#d8b070' : '#b89060', i, ay + 5, 3, 3); }
      R(g, '#f4f4fa', x + 4, ay - 1, w - 8, 1);
    } else {
      const ac = o.awning || ['#ffb612', '#141414'];
      for (let i = 0; i < w - 8; i += 6) poly(g, ac[(i / 6) % 2], [x + 4 + i, ay, x + 10 + i, ay, x + 11 + i, ay + 9, x + 3 + i, ay + 9]);
      R(g, '#f4f4fa', x + 3, ay - 1, w - 6, 2); // snow on awning
      for (let i = 0; i < w - 8; i += 6) { R(g, Y.shade(ac[(i / 6) % 2], 0.7), x + 4 + i, ay + 9, 6, 2); R(g, Y.shade(ac[(i / 6) % 2], 0.7), x + 6 + i, ay + 11, 2, 1); }
    }
    // storefront glass
    const gy = 124, gh = BASE_Y - gy - 6;
    R(g, '#2a2420', x + 4, gy, w - 8, gh + 6);
    const lit = o.dark ? null : (o.interior || '#f4c46a');
    const panes = Math.max(2, Math.floor((w - 8) / 34));
    const pw = (w - 8 - 4) / panes;
    const doorI = o.doorIndex != null ? o.doorIndex : Math.floor(rnd() * panes);
    const neonPane = doorI === 0 ? 1 : 0;
    const iron = o.iron || rnd() < 0.35; // cast-iron columns between the panes
    for (let i = 0; i < panes; i++) {
      const px = x + 6 + i * pw;
      if (i === doorI) {
        o.door = [px, pw]; // so extras (the pawn shop's grate) can leave the door clear
        R(g, '#1a1410', px + 2, gy + 1, pw - 4, gh + 5); // recessed entry
        R(g, '#3a2a1c', px + 5, gy + 3, pw - 10, gh + 3);
        R(g, lit ? Y.shade(lit, 0.75) : '#1a2236', px + 8, gy + 6, pw - 16, gh - 14);
        R(g, '#3a2a1c', px + 8, gy + 12, pw - 16, 1);
        R(g, '#1e1610', px + 8, gy + 6, pw - 16, 7); // dark transom plate behind the gilt numbers
        Y.signText(g, String(100 + Math.floor(rnd() * 800)), px + 8, gy + 6, pw - 16, 7, { face: 'small', col: '#f0c860', pad: 1, padY: 1 }); // gilt address on the door glass
        R(g, '#d8b060', px + pw - 11, gy + gh / 2 + 2, 2, 3);
        if (lit) glow(g, px + pw / 2, gy + gh / 2, pw * 0.5, 'rgba(255,200,120,0.15)');
        continue;
      }
      const gr = g.createLinearGradient(0, gy, 0, gy + gh);
      if (lit) { gr.addColorStop(0, Y.shade(lit, 0.6)); gr.addColorStop(1, lit); }
      else { gr.addColorStop(0, '#1a2236'); gr.addColorStop(1, '#2c3a5a'); }
      g.fillStyle = gr; g.fillRect(px + 1, gy + 2, pw - 2, gh - 2);
      // stuff in the windows (neon OPEN signs only in one pane)
      if (lit && o.display && (o.display !== displays.neon || i === neonPane)) o.display(g, px + 1, gy + 2, pw - 2, gh - 2, rnd);
      else if (lit && o.display2) o.display2(g, px + 1, gy + 2, pw - 2, gh - 2, rnd);
      g.globalAlpha = 0.25; poly(g, '#ffffff', [px + pw * 0.2, gy + 2, px + pw * 0.35, gy + 2, px + pw * 0.1, gy + gh, px - 0.05 * pw, gy + gh]); g.globalAlpha = 1;
      R(g, '#1a1410', px + 1, gy + gh - 2, pw - 2, 4);
      R(g, '#4a3a2a', px, gy + 1, pw, 1); R(g, '#4a3a2a', px, gy + 1, 1, gh); // mullions
      if (iron && i > 0) { R(g, '#2e2a2a', px - 1, gy, 3, gh + 6); R(g, '#4a4444', px - 1, gy, 1, gh + 6); R(g, '#2e2a2a', px - 2, gy, 5, 2); }
      if (lit && rnd() < 0.4) { // painted window lettering
        g.globalAlpha = 0.85; R(g, '#f4f4f4', px + 4, gy + 6, Math.min(pw - 8, 14), 1); R(g, '#f4f4f4', px + 4, gy + 9, Math.min(pw - 10, 10), 1); g.globalAlpha = 1;
      }
      if (rnd() < 0.5) { R(g, '#3a7a3a', px + 2, gy + 3, pw - 4, 1); for (let k = px + 3; k < px + pw - 3; k += 5) R(g, ['#ff4040', '#ffd040', '#40a0ff'][Math.floor(k) % 3], k, gy + 4, 1, 1); } // garland
    }
    // bulkhead under the glass, with panels
    R(g, Y.shade(col, 0.45), x + 4, BASE_Y - 10, w - 8, 6);
    for (let i = x + 8; i < x + w - 12; i += 14) R(g, Y.shade(col, 0.38), i, BASE_Y - 9, 10, 4);
    if (lit) glow(g, x + w / 2, gy + gh, w * 0.6, 'rgba(255,200,120,0.18)');
    R(g, Y.shade(col, 0.5), x, BASE_Y - 4, w, 4);
    if (o.extra) o.extra(g, x, w, top);
  }

  // window displays
  const displays = {
    pierogi(g, x, y, w, h) { for (let i = 0; i < 3; i++) { g.fillStyle = '#f4e4b0'; g.beginPath(); g.arc(x + 8 + i * 8, y + h - 8, 4, Math.PI, 0); g.fill(); } R(g, '#ffffff', x + 3, y + h - 8, w - 6, 2); },
    jerseys(g, x, y, w, h) { for (let i = 0; i < 2; i++) { R(g, '#141414', x + 4 + i * 14, y + 8, 10, 14); R(g, '#ffb612', x + 4 + i * 14, y + 14, 10, 2); } },
    xmas(g, x, y, w, h, rnd) { poly(g, '#1f6a3a', [x + w / 2, y + 4, x + w / 2 + 9, y + h - 6, x + w / 2 - 9, y + h - 6]); for (let i = 0; i < 6; i++) R(g, ['#ff3030', '#ffd040', '#40a0ff'][i % 3], x + w / 2 - 6 + rnd() * 12, y + 10 + rnd() * (h - 18), 2, 2); },
    tools(g, x, y, w, h) { R(g, '#888888', x + 4, y + 6, 2, h - 12); R(g, '#c83030', x + 10, y + 10, 8, 6); R(g, '#3060c0', x + 20, y + 14, 6, 10); },
    neon(g, x, y, w, h) { // tubes on a dark backboard hung in the window, as real neon reads against a dark shop
      const bx = Math.round(x + w / 2 - 16);
      glow(g, x + w / 2, y + 10, 18, 'rgba(255,60,90,0.5)');
      R(g, '#2a1a1e', bx - 1, y + 3, 34, 13); R(g, '#120a0e', bx, y + 4, 32, 11);
      R(g, '#7a2034', bx + 1, y + 5, 30, 1); R(g, '#7a2034', bx + 1, y + 13, 30, 1);
      Y.signText(g, 'OPEN', bx + 1, y + 5, 30, 9, { face: 'pixel', col: '#ff5a74', pad: 3, padY: 1 });
    },
    food(g, x, y, w, h) { R(g, '#e8d090', x + 4, y + h - 12, 14, 5); R(g, '#d06030', x + 4, y + h - 9, 14, 2); R(g, '#ffe070', x + 6, y + h - 14, 2, 3); R(g, '#ffe070', x + 10, y + h - 15, 2, 4); },
    cookies(g, x, y, w, h, rnd) { // the cookie table: tiered plates piled high
      for (let t = 0; t < 2; t++) { const ty = y + h - 6 - t * 12, tw = w - 8 - t * 10; R(g, '#f4f0e8', x + 4 + t * 5, ty, tw, 2);
        for (let k = 0; k < tw - 2; k += 3) R(g, ['#e8c890', '#c88a50', '#f4e8d0', '#e86a8a', '#7a4a2a'][Math.floor(rnd() * 5)], x + 5 + t * 5 + k, ty - 2 - (k % 2), 2, 2); }
    },
    tailor(g, x, y, w, h) { // dress forms
      for (let i = 6; i < w - 6; i += 14) { R(g, '#6a5040', x + i + 2, y + h - 8, 1, 8); R(g, ['#3a4a6a', '#6a2a3a', '#4a4a4a'][(i / 14) % 3 | 0], x + i - 1, y + 8, 8, 14); R(g, '#e8dcc8', x + i + 2, y + 6, 2, 2); }
      R(g, '#e8d8b0', x + 2, y + h - 3, w - 4, 1);
    },
    shoes(g, x, y, w, h) { for (let r = 0; r < 2; r++) { R(g, '#d8c8a0', x + 2, y + h - 4 - r * 12, w - 4, 1); for (let i = 3; i < w - 8; i += 8) R(g, ['#3a2418', '#8a2a1a', '#141414', '#a8743a'][(i + r) % 4], x + i, y + h - 7 - r * 12, 6, 3); } },
    books(g, x, y, w, h) { for (let r = 0; r < 3; r++) { R(g, '#5a3a20', x + 2, y + h - 2 - r * 11, w - 4, 1); for (let i = 3; i < w - 4; i += 2) R(g, ['#8a2a2a', '#2a4a6a', '#c8a040', '#3a6a3a', '#e8e0d0'][(i * 7 + r) % 5], x + i, y + h - 10 - r * 11 + ((i * 3) % 3), 2, 8 - ((i * 3) % 3)); } },
  };

  function lampPost(g, x) {
    R(g, '#1e2a22', x - 1, 62, 3, BASE_Y + 14 - 62);
    R(g, '#1e2a22', x - 3, BASE_Y + 8, 7, 6);
    R(g, '#1e2a22', x - 1, 62, 10, 2);
    R(g, '#ffe9b0', x + 6, 64, 6, 4); R(g, '#1e2a22', x + 5, 62, 8, 2);
    glow(g, x + 9, 68, 46, 'rgba(255,220,150,0.45)');
    // holiday wreath
    g.strokeStyle = '#1f6a3a'; g.lineWidth = 2; g.beginPath(); g.arc(x, 100, 4, 0, 7); g.stroke();
    R(g, '#d02020', x - 1, 104, 3, 2);
  }
  function hydrant(g, x) { // yellow hydrant
    const y = BASE_Y + 8;
    R(g, '#e8c018', x - 3, y - 12, 7, 12); R(g, '#e8c018', x - 4, y - 14, 9, 3); R(g, '#c8a010', x - 6, y - 9, 13, 3);
    R(g, '#f4f4fa', x - 4, y - 15, 9, 1);
  }
  function meter(g, x) { R(g, '#3a3a40', x, BASE_Y + 1, 2, 24); R(g, '#5a6068', x - 2, BASE_Y - 6, 6, 8); R(g, '#c8d0d8', x - 1, BASE_Y - 4, 4, 2); }
  // bus shelter: glass box, ad panel, bench (route sign left blank on purpose)
  function busStop(g, x) {
    const y0 = 128, y1 = BASE_Y + 10;
    R(g, '#3a4048', x - 1, y0, 2, y1 - y0); R(g, '#3a4048', x + 41, y0, 2, y1 - y0);
    R(g, '#2a3038', x - 3, y0 - 3, 48, 4); R(g, '#f4f4fa', x - 3, y0 - 4, 48, 1);
    g.globalAlpha = 0.22; R(g, '#a8c8e8', x + 1, y0 + 1, 40, y1 - y0 - 6); g.globalAlpha = 1;
    R(g, '#141820', x + 28, y0 + 4, 12, 24); R(g, '#e8d8b0', x + 29, y0 + 5, 10, 22); // lit ad panel
    R(g, '#7a2a1a', x + 31, y0 + 14, 6, 7); R(g, '#7a2a1a', x + 37, y0 + 15, 2, 1); R(g, '#7a2a1a', x + 38, y0 + 15, 1, 4); R(g, '#7a2a1a', x + 37, y0 + 18, 2, 1); R(g, '#e8d8b0', x + 32, y0 + 15, 4, 1); // a mug of cocoa, no words
    R(g, '#b89a80', x + 32, y0 + 9, 1, 2); R(g, '#b89a80', x + 33, y0 + 7, 1, 2); R(g, '#b89a80', x + 35, y0 + 10, 1, 2); R(g, '#b89a80', x + 34, y0 + 8, 1, 2); R(g, '#c02020', x + 30, y0 + 23, 8, 2);
    glow(g, x + 34, y0 + 16, 16, 'rgba(255,230,180,0.4)');
    R(g, '#4a3a2a', x + 4, BASE_Y + 1, 20, 2); R(g, '#3a3a40', x + 6, BASE_Y + 3, 1, 5); R(g, '#3a3a40', x + 21, BASE_Y + 3, 1, 5);
    R(g, '#5a6068', x - 8, 113, 2, BASE_Y + 14 - 113); R(g, '#f4f4fa', x - 15, 112, 16, 1); R(g, '#1a3a8a', x - 15, 113, 16, 11); Y.signText(g, 'BUS', x - 15, 113, 16, 11, { face: 'small', col: '#ffffff', pad: 1 }); // short pole: keeps clear of the shop signs above
  }
  function bench(g, x) {
    R(g, '#2a3a30', x, BASE_Y - 4, 26, 2); R(g, '#2a3a30', x, BASE_Y - 9, 26, 2); R(g, '#f2f2f8', x, BASE_Y - 10, 26, 1);
    R(g, '#4a3a28', x, BASE_Y + 1, 26, 2); R(g, '#f2f2f8', x + 2, BASE_Y, 22, 1);
    R(g, '#1e2a22', x + 2, BASE_Y - 9, 2, 16); R(g, '#1e2a22', x + 22, BASE_Y - 9, 2, 16);
  }
  function planter(g, rnd, x, w) { // concrete planter, a little evergreen, snow cap
    R(g, '#6a6a72', x, BASE_Y - 2, w, 9); R(g, '#7e7e88', x, BASE_Y - 2, w, 1); R(g, '#55555e', x, BASE_Y + 5, w, 2);
    for (let i = 0; i < 3; i++) poly(g, i % 2 ? '#1a4a2e' : '#1f5a36', [x + w / 2 - 9 + i * 2, BASE_Y - 3 - i * 6, x + w / 2 + 9 - i * 2, BASE_Y - 3 - i * 6, x + w / 2, BASE_Y - 13 - i * 6]);
    R(g, '#f2f2f8', x + 1, BASE_Y - 3, w - 2, 1);
    for (let i = 0; i < 4; i++) R(g, ['#ff4040', '#ffd040', '#40a0ff', '#ffffff'][i], x + w / 2 - 5 + rnd() * 10, BASE_Y - 20 + rnd() * 14, 1, 1);
  }
  function sandwichBoard(g, x, t, bg, fg) {
    poly(g, '#3a2a1c', [x, BASE_Y + 9, x + 3, BASE_Y - 10, x + 19, BASE_Y - 10, x + 22, BASE_Y + 9]);
    R(g, bg, x + 3, BASE_Y - 8, 16, 14); R(g, '#f2f2f8', x + 3, BASE_Y - 11, 16, 1);
    Y.signText(g, t, x + 2, BASE_Y - 7, 18, 12, { face: 'small', col: fg, pad: 1, padY: 0 });
  }
  function bikeRack(g, x) { for (let i = 0; i < 3; i++) { R(g, '#5a6068', x + i * 7, BASE_Y + 1, 1, 7); R(g, '#5a6068', x + i * 7 + 5, BASE_Y + 1, 1, 7); R(g, '#5a6068', x + i * 7, BASE_Y, 6, 1); } }
  function streetSign(g, x, name) {
    R(g, '#5a6068', x, 70, 2, BASE_Y + 20 - 70);
    const w = Y.textWidth(name, 1) + 8;
    R(g, '#1a6a3a', x - w / 2 + 1, 64, w, 10); R(g, '#ffffff', x - w / 2 + 1, 64, w, 1);
    Y.signText(g, name, x - w / 2 + 1, 65, w, 9, { face: 'pixel', col: '#ffffff', pad: 1, padY: 1 });
    // traffic light
    R(g, '#1a1a1a', x + 1, 40, 22, 2); R(g, '#1a1a1a', x + 18, 40, 8, 20);
    R(g, '#401010', x + 20, 43, 4, 4); R(g, '#403a10', x + 20, 49, 4, 4); R(g, '#103a20', x + 20, 55, 4, 4);
    R(g, '#2a2a2a', x + 17, 42, 1, 16); R(g, '#f2f2f8', x + 18, 39, 8, 1);
    if (TRAFFIC) TRAFFIC.push({ x: x + 20, y: 43, seed: x });
    // walk signal on the pole
    R(g, '#1a1a1a', x - 6, 110, 8, 8); R(g, '#f0f0f0', x - 4, 112, 4, 4);
  }
  function crossStreet(g, rnd, x, w, name) {
    // looking down a side street: buildings stepping back, a far glow at the end
    const gr = g.createLinearGradient(0, 40, 0, BASE_Y);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,10,30,0.6)');
    glow(g, x + w / 2, 146, 26, 'rgba(255,190,120,0.35)');
    for (let i = 0; i < 4; i++) {
      const bx = x + 4 + i * (w / 4), bw = w / 4 - 3, top = 40 + rnd() * 40;
      const bc = ['#3a2c40', '#40303c', '#302c44'][i % 3];
      R(g, bc, bx, top, bw, BASE_Y - top); R(g, Y.shade(bc, 1.3), bx, top, bw, 1); R(g, '#c8ccd8', bx, top - 1, bw, 1);
      windows(g, rnd, bx + 2, top + 4, bw - 4, BASE_Y - top - 12, 2, 3, 2, 3, LIT, '#262036', 0.35);
    }
    g.fillStyle = gr; g.fillRect(x, 40, w, BASE_Y - 40);
    poly(g, '#34323e', [x, BASE_Y, x + w, BASE_Y, x + w * 0.62, 150, x + w * 0.38, 150]);
    poly(g, '#c8ccd8', [x, BASE_Y, x + 4, BASE_Y, x + w * 0.38 + 1, 150, x + w * 0.38, 150]); // snowy curbs running away
    poly(g, '#c8ccd8', [x + w - 4, BASE_Y, x + w, BASE_Y, x + w * 0.62, 150, x + w * 0.62 - 1, 150]);
    for (let i = 0; i < 4; i++) R(g, '#c8c070', x + w / 2 - 1, 154 + i * 4, 2, 2);
    R(g, '#ff3a30', x + w / 2 - 5, 151, 2, 1); R(g, '#ff3a30', x + w / 2 + 3, 151, 2, 1); // tail lights far down the block
    streetSign(g, x + 8, name);
  }
  function construction(g, rnd, x0, x1) {
    // scaffolding over facades
    for (let x = x0; x < x1; x += 22) R(g, '#8a8e94', x, 24, 2, 94 - 24);
    for (const x of [x0, 1230, 1370, 1500, x1 - 2]) R(g, '#8a8e94', x, 94, 2, BASE_Y - 94); // lower posts at the party walls, clear of the shop signs
    for (let y = 30; y < 94; y += 26) { R(g, '#8a8e94', x0, y, x1 - x0, 2); R(g, '#7a5a30', x0, y - 3, x1 - x0, 3); R(g, '#f2f2f8', x0, y - 4, x1 - x0, 1); }
    R(g, '#5a4a3a', x0, 92, x1 - x0, 4); R(g, '#f2f2f8', x0, 91, x1 - x0, 1);
    for (let x = x0; x < x1 - 22; x += 44) { g.strokeStyle = 'rgba(138,142,148,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 22, 56); g.stroke(); }
    // netting, with a few work lamps clipped on
    g.globalAlpha = 0.15; R(g, '#2a8a4a', x0, 24, x1 - x0, 70); g.globalAlpha = 1;
    for (let x = x0 + 70; x < x1; x += 176) { R(g, '#ffe080', x, 58, 3, 2); glow(g, x + 1, 60, 18, 'rgba(255,220,140,0.45)'); }
    for (let x = x0 + 30; x < x1; x += 132) { R(g, '#ff7a10', x, 62, 4, 4); R(g, '#141414', x + 1, 63, 2, 2); } // amber blinkers
    signBoard(g, x0 + 60, 'ROAD WORK AHEAD', '#ff7a10', '#141414');
    signBoard(g, x0 + 300, 'CONE ZONE SINCE 1972', '#ff7a10', '#141414'); // boards stand clear of the lamp posts
    signBoard(g, x0 + 550, 'DETOUR >', '#ff7a10', '#141414');
  }
  function signBoard(g, x, t, bg, fg) {
    const w = Y.textWidth(t, 1) + 10;
    const y = 146; // low, below the door numbers on the glass
    R(g, '#3a3a3a', x + 4, y + 10, 2, BASE_Y + 4 - y - 10); R(g, '#3a3a3a', x + w - 6, y + 10, 2, BASE_Y + 4 - y - 10);
    R(g, '#141414', x - 1, y - 1, w + 2, 15); R(g, bg, x, y, w, 13); R(g, '#f4f4fa', x - 1, y - 2, w + 2, 1);
    Y.signText(g, t, x, y, w, 13, { face: 'pixel', col: fg, pad: 4 });
  }
  function barrel(g, x, y) {
    for (let i = 0; i < 4; i++) R(g, i % 2 ? '#f4f4f4' : '#ff6a10', x - 6, y - 20 + i * 5, 12, 5);
    R(g, '#2a2a2a', x - 7, y, 14, 3);
  }
  // holiday scenes for the big store's display windows
  const SCENES = [
    (g, x, y, w, h, rnd) => displays.xmas(g, x, y, w, h, rnd),
    (g, x, y, w, h) => { // toy train on a loop of track
      R(g, '#5a3a2a', x + 4, y + h - 8, w - 8, 2);
      R(g, '#c02020', x + 10, y + h - 16, 14, 8); R(g, '#1a1a1a', x + 20, y + h - 22, 4, 6); R(g, '#ffd040', x + 12, y + h - 14, 4, 3);
      R(g, '#2a6a3a', x + 26, y + h - 14, 12, 6); R(g, '#1a3a8a', x + 40, y + h - 14, 12, 6);
      for (const k of [12, 20, 28, 36, 42, 50]) R(g, '#1a1a1a', x + k, y + h - 8, 3, 2);
      R(g, '#e8e8f0', x + 18, y + h - 28, 3, 3); R(g, '#e8e8f0', x + 15, y + h - 32, 4, 3);
    },
    (g, x, y, w, h) => { // snowman and gifts
      const cx = x + w / 2;
      R(g, '#f4f4fa', cx - 7, y + h - 16, 14, 14); R(g, '#f4f4fa', cx - 5, y + h - 26, 10, 10); R(g, '#141414', cx - 4, y + h - 32, 8, 6); R(g, '#141414', cx - 6, y + h - 27, 12, 1);
      R(g, '#141414', cx - 2, y + h - 23, 1, 1); R(g, '#141414', cx + 1, y + h - 23, 1, 1); R(g, '#f08a20', cx, y + h - 21, 3, 1); R(g, '#c02020', cx - 5, y + h - 17, 10, 2);
      for (const [dx, c] of [[-26, '#c02020'], [-18, '#2a6a3a'], [14, '#1a3a8a'], [22, '#ffb612']]) { R(g, c, cx + dx, y + h - 9, 7, 7); R(g, '#f4e8c0', cx + dx + 3, y + h - 9, 1, 7); }
    },
    (g, x, y, w, h) => { // toy soldiers on parade
      for (let i = 8; i < w - 8; i += 14) { R(g, '#c02020', x + i, y + h - 22, 6, 8); R(g, '#1a1a3a', x + i, y + h - 14, 6, 10); R(g, '#e8b48a', x + i + 1, y + h - 26, 4, 4); R(g, '#141414', x + i, y + h - 32, 6, 6); R(g, '#ffd040', x + i, y + h - 19, 6, 1); }
    },
  ];
  function deptStore(g, rnd, x, w) {
    const col = '#c8b48a', base = '#8a7e70';
    stoneTex(g, rnd, x, -10, w, 104, col);
    grime(g, x, 50, w, 44, 0.16);
    // pilasters split the facade into bays; two windows a bay with panels between floors
    const bays = 6, bw = w / bays;
    for (let b = 0; b < bays; b++) {
      const bx = x + b * bw;
      R(g, Y.shade(col, 1.1), bx, -10, 6, 104); R(g, Y.shade(col, 0.82), bx + 5, -10, 1, 104);
      for (let yy = 4; yy < 86; yy += 20) for (let k = 0; k < 2; k++) {
        const wx = Math.round(bx + 12 + k * (bw - 6) / 2), ww = Math.round((bw - 6) / 2 - 10);
        R(g, Y.shade(col, 0.7), wx - 1, yy - 1, ww + 2, 13);
        const lit = rnd() < 0.5;
        R(g, lit ? LIT[Math.floor(rnd() * 4)] : '#2a3048', wx, yy, ww, 11); R(g, Y.shade(col, 0.6), wx + ww / 2, yy, 1, 11);
        if (lit && rnd() < 0.3) { g.strokeStyle = '#1f6a3a'; g.lineWidth = 2; g.beginPath(); g.arc(wx + ww / 2 + 0.5, yy + 5.5, 3, 0, 7); g.stroke(); R(g, '#d02020', wx + ww / 2 - 1, yy + 8, 3, 2); } // wreath
        R(g, Y.shade(col, 0.88), wx, yy + 12, ww, 6); R(g, '#f2f2f8', wx - 1, yy + 11, ww + 2, 1);
      }
    }
    R(g, Y.shade(col, 1.2), x, 88, w, 2); R(g, Y.shade(col, 0.6), x, 90, w, 4); R(g, '#f2f2f8', x, 87, w, 1);
    // granite ground floor
    stoneTex(g, rnd, x, 94, w, BASE_Y - 94, base);
    // the store's name in gilt, on a dark band
    R(g, '#141414', x + 40, 97, w - 80, 14); R(g, '#c8a040', x + 40, 97, w - 80, 1); R(g, '#c8a040', x + 40, 110, w - 80, 1);
    Y.signText(g, 'THE BIG STORE', x + 60, 98, w - 160, 12, { face: 'serif', col: '#e6c878', max: 10 });
    Y.signText(g, 'EST. 1887', x + 44, 99, 36, 10, { face: 'small', col: '#c8a868' });
    Y.signText(g, 'EST. 1887', x + w - 80, 99, 36, 10, { face: 'small', col: '#c8a868' });
    // garland swags along the band
    for (let i = x + 4; i < x + w - 20; i += 30) {
      g.strokeStyle = '#1f5a32'; g.lineWidth = 2; g.beginPath(); g.moveTo(i, 92); g.quadraticCurveTo(i + 15, 100, i + 30, 92); g.stroke();
      R(g, '#d02020', i - 1, 91, 3, 3);
    }
    // holiday display windows either side of a revolving door under a canopy
    const ex = x + w / 2 - 22, slots = [x + 10, x + 88, x + w / 2 + 30, x + w / 2 + 108];
    slots.forEach((px, i) => {
      const pw = 70;
      R(g, '#2a2420', px - 3, 116, pw + 6, 52); R(g, '#c8a040', px - 3, 116, pw + 6, 1);
      const gr = g.createLinearGradient(0, 120, 0, 166); gr.addColorStop(0, '#8a3a2a'); gr.addColorStop(1, '#ffd080');
      g.fillStyle = gr; g.fillRect(px, 119, pw, 46);
      for (let k = px + 2; k < px + pw; k += 6) R(g, '#f4f4fa', k, 120 + ((k * 7) % 30), 1, 1); // paper snowflakes
      SCENES[i % SCENES.length](g, px, 119, pw, 46, rnd);
      g.globalAlpha = 0.2; poly(g, '#ffffff', [px + 12, 119, px + 22, 119, px + 6, 165, px - 4, 165]); g.globalAlpha = 1;
      R(g, '#f4f4fa', px - 3, 115, pw + 6, 1);
    });
    R(g, '#1a1410', ex, 118, 44, 52); R(g, '#f4c46a', ex + 4, 124, 36, 42);
    for (let k = 0; k < 3; k++) R(g, '#3a2a1c', ex + 4 + k * 12, 124, 2, 42); R(g, '#c8a040', ex + 4, 144, 36, 1);
    R(g, '#2a2420', ex - 8, 112, 60, 5); R(g, '#c8a040', ex - 8, 116, 60, 1); R(g, '#f4f4fa', ex - 8, 111, 60, 1);
    for (let k = ex - 4; k < ex + 52; k += 8) R(g, '#ffe8b0', k, 117, 2, 1);
    glow(g, x + w / 2, 150, w * 0.5, 'rgba(255,190,110,0.25)');
    R(g, Y.shade(base, 0.6), x, BASE_Y - 3, w, 3);
    // the corner clock on its bracket
    const cx = x + 30, cy = 70;
    R(g, '#3a2c18', cx - 2, cy - 24, 4, 10); R(g, '#3a2c18', cx - 14, cy - 22, 16, 2);
    R(g, '#6a5428', cx - 14, cy - 14, 28, 30);
    g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fill();
    for (let k = 0; k < 12; k++) R(g, '#5a4a30', cx + Math.round(Math.sin(k * 0.5236) * 8), cy - Math.round(Math.cos(k * 0.5236) * 8), 1, 1);
    g.strokeStyle = '#2a2010'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 7); g.moveTo(cx, cy); g.lineTo(cx + 5, cy + 2); g.stroke();
    R(g, '#c8a040', cx - 14, cy - 15, 28, 2); R(g, '#c8a040', cx - 14, cy + 15, 28, 2); R(g, '#f4f4fa', cx - 14, cy - 16, 28, 1);
    glow(g, cx, cy, 26, 'rgba(255,230,170,0.4)');
  }
  function bank(g, rnd, x, w) {
    const col = '#a8a090';
    stoneTex(g, rnd, x, 20, w, BASE_Y - 20, col);
    grime(g, x, 100, w, 70, 0.18);
    poly(g, '#f2f2f8', [x - 6, 39, x + w + 6, 39, x + w / 2, 15]);
    poly(g, Y.shade(col, 1.1), [x - 4, 40, x + w + 4, 40, x + w / 2, 18]);
    poly(g, Y.shade(col, 0.8), [x + 14, 38, x + w - 14, 38, x + w / 2, 24]);
    g.fillStyle = Y.shade(col, 1.15); g.fillRect(x + w / 2 - 6, 30, 12, 6); // carved shield
    // entablature with the name cut in the stone, dentils below
    R(g, Y.shade(col, 1.05), x - 2, 40, w + 4, 14); R(g, Y.shade(col, 0.7), x - 2, 40, w + 4, 1);
    Y.signText(g, 'FIRST BANK OF YINZ', x + 30, 41, w - 60, 12, { face: 'serif', col: '#4a4232', max: 9 });
    for (let i = x; i < x + w; i += 5) R(g, Y.shade(col, 0.7), i, 54, 3, 2);
    R(g, Y.shade(col, 0.7), x, 56, w, 3);
    // tall barred windows between the columns
    const n = 6, sp = (w - 30) / (n - 1);
    for (let i = 0; i < n - 1; i++) {
      const wx = x + 26 + i * sp, ww = sp - 24;
      if (i === 2) continue; // the doors go here
      R(g, '#2a2a34', wx, 72, ww, 70); archTop(g, '#2a2a34', wx + ww / 2, 72, ww / 2);
      R(g, rnd() < 0.5 ? '#3a4058' : '#5a5a48', wx + 2, 74, ww - 4, 66);
      for (let k = wx + 4; k < wx + ww - 2; k += 4) R(g, '#1a1a20', k, 74, 1, 66);
      R(g, Y.shade(col, 1.2), wx - 2, 142, ww + 4, 2); R(g, '#f2f2f8', wx - 2, 141, ww + 4, 1);
    }
    // columns with capitals and bases
    for (let i = 0; i < n; i++) {
      const cx = x + 12 + i * sp;
      R(g, Y.shade(col, 1.2), cx, 62, 8, 96); R(g, Y.shade(col, 0.75), cx + 6, 62, 2, 96); R(g, Y.shade(col, 1.05), cx + 3, 62, 1, 96);
      R(g, Y.shade(col, 1.3), cx - 2, 58, 12, 4); R(g, Y.shade(col, 1.3), cx - 2, 156, 12, 4);
    }
    // bronze doors, lanterns either side, wreaths
    const dx = x + 26 + 2 * sp, dw = sp - 24;
    R(g, '#2a2420', dx - 2, 112, dw + 4, 48); R(g, '#7a5a2a', dx, 116, dw, 44); R(g, '#5a4020', dx + dw / 2, 116, 1, 44);
    R(g, '#f4c46a', dx + 2, 104, dw - 4, 8); for (let k = dx + 4; k < dx + dw - 2; k += 4) R(g, '#3a2a1c', k, 104, 1, 8);
    for (const wx of [dx + dw / 4, dx + dw * 3 / 4]) { g.strokeStyle = '#1f6a3a'; g.lineWidth = 2; g.beginPath(); g.arc(wx, 130, 4, 0, 7); g.stroke(); R(g, '#d02020', wx - 1, 134, 3, 2); }
    for (const lx of [dx - 10, dx + dw + 7]) { R(g, '#1a1a1a', lx, 118, 4, 7); R(g, '#ffe8b0', lx + 1, 119, 2, 5); glow(g, lx + 2, 122, 14, 'rgba(255,220,150,0.5)'); }
    // granite steps with snow
    for (let k = 0; k < 3; k++) { R(g, Y.shade(col, 0.9 - k * 0.08), x + 4 - k * 3, 160 + k * 3, w - 8 + k * 6, 3); R(g, '#f2f2f8', x + 4 - k * 3 + (k * 37) % 40, 160 + k * 3, 30, 1); }
  }
  // a wooden holiday-market hut with a peaked, snow-capped roof
  function chalet(g, rnd, x, name, cc) {
    const w = 46, y0 = 128, y1 = 166, wood = cc || '#7a4a2a';
    R(g, wood, x, y0, w, y1 - y0);
    for (let yy = y0 + 3; yy < y1; yy += 4) R(g, Y.shade(wood, 0.8), x, yy, w, 1);
    poly(g, '#3a2418', [x - 5, y0 + 1, x + w + 5, y0 + 1, x + w / 2, y0 - 14]);
    poly(g, '#f2f2f8', [x - 5, y0 - 1, x + w + 5, y0 - 1, x + w / 2, y0 - 15, x + w / 2 - 2, y0 - 13]);
    R(g, '#2a1810', x + 5, y0 + 10, w - 10, 16); R(g, '#f4c46a', x + 6, y0 + 11, w - 12, 14);
    for (let k = x + 8; k < x + w - 8; k += 6) R(g, ['#c02020', '#ffd040', '#2a6a3a', '#e8e0d0', '#8a5a2a'][Math.floor(rnd() * 5)], k, y0 + 19, 4, 4);
    R(g, Y.shade(wood, 1.2), x + 3, y0 + 25, w - 6, 3);
    R(g, '#e8dcc0', x + 4, y0 + 1, w - 8, 8);
    Y.signText(g, name, x + 4, y0 + 1, w - 8, 8, { face: 'small', col: '#5a2a10', pad: 1, padY: 1 });
    for (let k = x - 3; k <= x + w + 3; k += 4) { const t = (k - x + 3) / (w + 6); R(g, ['#ff5050', '#ffd040', '#50d0ff', '#80ff80'][(k >> 2) % 4], k, y0 + 1 - 14 * (1 - Math.abs(t * 2 - 1)), 1, 1); }
    glow(g, x + w / 2, y0 + 18, 22, 'rgba(255,200,120,0.35)');
  }
  // a bare winter tree wrapped in white lights
  function litTree(g, rnd, x, y) {
    R(g, '#2a1e16', x - 1, y - 30, 3, 30);
    g.strokeStyle = '#2a1e16'; g.lineWidth = 1;
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (rnd() - 0.5) * 2.2, l = 8 + rnd() * 8, sy = y - 22 - rnd() * 10;
      g.beginPath(); g.moveTo(x, sy); g.lineTo(x + Math.cos(a) * l, sy + Math.sin(a) * l); g.stroke(); }
    for (let k = 0; k < 26; k++) { const px = x + (rnd() - 0.5) * 30, py = y - 26 - rnd() * 22; R(g, '#fff4c8', px, py, 1, 1); }
    glow(g, x, y - 38, 20, 'rgba(255,240,190,0.3)');
  }
  function marketSquare(g, rnd, x0, x1) {
    // buildings across the square (further away = smaller): cornices, snow, little shops
    let x = x0;
    const fac = ['#8a3a2e', '#c8a070', '#5a6a8a', '#a8603a', '#7a2a3a', '#d8c8a0', '#4a6a5a'];
    const shops = ['CHOWDER', 'BOOKS', 'CAFE', 'TAVERN', 'CIGARS', 'GIFTS', 'BAKERY', 'NOODLES', 'TOYS', 'BAGELS'];
    let si = 0;
    while (x < x1) {
      const bw = Math.min(40 + rnd() * 40, x1 - x), top = 60 + rnd() * 30, col = fac[Math.floor(rnd() * fac.length)];
      if (bw < 20) break;
      if (rnd() < 0.5) brickTex(g, rnd, x, top, bw, 140 - top, col); else R(g, col, x, top, bw, 140 - top);
      R(g, Y.shade(col, 0.6), x - 1, top, bw + 2, 3); R(g, '#f2f2f8', x - 1, top - 1, bw + 2, 2);
      if (rnd() < 0.4) { R(g, Y.shade(col, 0.9), x + bw / 2 - 8, top - 6, 16, 6); R(g, '#f2f2f8', x + bw / 2 - 8, top - 7, 16, 1); }
      const tall = rnd() < 0.5;
      windows(g, rnd, x + 4, top + 7, bw - 8, 100 - top - 8, tall ? 3 : 4, tall ? 8 : 6, 4, 5, LIT, '#2a3048', 0.45);
      R(g, Y.shade(col, 0.5), x, 116, bw, 4);
      R(g, '#2a2420', x + 3, 124, bw - 6, 16); R(g, '#f4c46a', x + 5, 126, bw - 10, 12);
      // shop sign on the band above the huts' roofs and the trees' lights
      // keep the sign beside the street lamps out front (near layer), not behind them
      let sx = x + 3, sw = bw - 6;
      for (const lx of [2200, 2460, 2720]) if (lx > sx - 3 && lx < sx + sw + 1) { if (lx - sx > sx + sw - lx) sw = lx - 4 - sx; else { sw = sx + sw - (lx + 5); sx = lx + 5; } }
      if (x > x0 + 44 && sw >= 30) { // none behind the MARKET SQUARE sign, none on a sliver of a building
      R(g, '#3a3028', sx - 1, 102, sw + 2, 11); R(g, '#141414', sx, 103, sw, 9);
      Y.signText(g, shops[si++ % shops.length], sx, 103, sw, 9, { face: ['sans', 'serif', 'condensed'][si % 3], col: ['#ffd080', '#ff9a9a', '#a0e0ff'][si % 3], pad: 2, padY: 1, max: 7 });
      }
      R(g, Y.shade(col, 0.75), x + bw - 2, top, 2, 140 - top);
      x += bw;
    }
    // plaza floor
    R(g, '#6a5a58', x0, 140, x1 - x0, BASE_Y - 140);
    for (let y = 142; y < BASE_Y; y += 5) for (let xx = x0 + (y % 10); xx < x1; xx += 10) R(g, '#5a4a48', xx, y, 5, 1);
    for (let i = 0; i < (x1 - x0) / 4; i++) R(g, '#e8ecf4', x0 + rnd() * (x1 - x0), 141 + rnd() * 28, 2, 1); // snow dusting
    // string lights
    for (let i = x0; i < x1 - 60; i += 120) {
      g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(i, 80); g.quadraticCurveTo(i + 60, 104, i + 120, 80); g.stroke();
      for (let k = 0; k <= 12; k++) { const t = k / 12, px = i + 120 * t, py = 80 + 24 * 2 * t * (1 - t) * 1.0; R(g, ['#ffd040', '#ff5050', '#50d0ff', '#80ff80'][k % 4], px, py, 2, 2); glow(g, px + 1, py + 1, 5, 'rgba(255,220,140,0.5)'); }
    }
    // the holiday market: wooden huts, bare trees in lights, benches
    const huts = ['ORNAMENTS', 'KIELBASA', 'HOT COCOA', 'NUT ROLL', 'KNIT HATS', 'PIEROGIES', 'CANDLES'];
    let hi = 0;
    for (let i = x0 + 70; i < x1 - 60; i += 130) chalet(g, rnd, i, huts[hi++ % huts.length], ['#7a4a2a', '#6a3e24', '#8a5a34'][hi % 3]);
    for (let i = x0 + 20; i < x1 - 20; i += 130) litTree(g, rnd, i + 18, 160);
    for (let i = x0 + 150; i < x1 - 40; i += 260) { R(g, '#2a3a30', i, 158, 18, 2); R(g, '#2a3a30', i, 153, 18, 2); R(g, '#f2f2f8', i, 152, 18, 1); R(g, '#1e2a22', i + 1, 153, 1, 9); R(g, '#1e2a22', i + 16, 153, 1, 9); }
    // wayfinding sign by the curb
    R(g, '#3a4048', x0 + 24, 112, 2, BASE_Y + 10 - 112);
    R(g, '#1a3a2a', x0 + 6, 93, 38, 21); R(g, '#c8a040', x0 + 6, 93, 38, 1); R(g, '#c8a040', x0 + 6, 113, 38, 1); R(g, '#f2f2f8', x0 + 6, 92, 38, 1);
    Y.signText(g, 'MARKET', x0 + 6, 94, 38, 9, { face: 'condensed', col: '#f4e8c0', pad: 2, padY: 1, max: 7 });
    Y.signText(g, 'SQUARE', x0 + 6, 103, 38, 10, { face: 'condensed', col: '#f4e8c0', pad: 2, padY: 1, max: 7 });
  }
  function ppgPlaza(g, rnd, x0, x1) {
    // the glass castle, up close
    const draw = (x, w, top) => {
      const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, '#8ea4d0'); gr.addColorStop(0.4, '#4a5c8c'); gr.addColorStop(1, '#27304e');
      g.fillStyle = gr; g.fillRect(x, top, w, BASE_Y - top);
      for (let i = 0; i < w; i += 8) { R(g, 'rgba(220,235,255,0.35)', x + i, top, 2, BASE_Y - top); R(g, 'rgba(10,20,40,0.35)', x + i + 4, top, 2, BASE_Y - top); }
      for (let y = top + 10; y < BASE_Y - 40; y += 12) { R(g, 'rgba(20,30,60,0.5)', x, y, w, 1); R(g, 'rgba(200,220,255,0.12)', x, y + 1, w, 1); }
      // spires: every third one taller, each with a little finial
      for (let i = 0, n = 0; i < w; i += 16, n++) {
        const th = n % 3 === 1 ? 34 : 22;
        poly(g, '#6a7eb0', [x + i, top, x + i + 16, top, x + i + 8, top - th]);
        poly(g, '#8a9ed0', [x + i, top, x + i + 8, top, x + i + 8, top - th]);
        R(g, '#a8b8e0', x + i + 7, top - th - 4, 2, 4);
      }
      // a reflected strip of the city lights
      g.globalAlpha = 0.16; R(g, '#ffb070', x, top + 40, w, 3); g.globalAlpha = 1;
      windows(g, rnd, x + 3, top + 4, w - 6, BASE_Y - top - 50, 2, 3, 6, 9, ['#ffe7b0', '#fff2cf'], 'rgba(0,0,0,0)', 0.2);
      // gothic arcade at ground
      for (let i = 4; i < w - 20; i += 26) {
        R(g, '#1c2238', i + x, BASE_Y - 42, 20, 42);
        g.fillStyle = '#1c2238'; g.beginPath(); g.moveTo(x + i, BASE_Y - 42); g.lineTo(x + i + 10, BASE_Y - 56); g.lineTo(x + i + 20, BASE_Y - 42); g.fill();
        R(g, '#f4c46a', x + i + 3, BASE_Y - 38, 14, 34);
        R(g, '#d8a850', x + i + 9, BASE_Y - 38, 2, 34); R(g, '#d8a850', x + i + 3, BASE_Y - 24, 14, 1);
      }
      R(g, '#3a4466', x, BASE_Y - 44, w, 2);
    };
    const bgr = g.createLinearGradient(0, 0, 0, BASE_Y);
    bgr.addColorStop(0, '#1e2644'); bgr.addColorStop(1, '#2c3658');
    g.fillStyle = bgr; g.fillRect(x0 + 30, 0, x1 - x0, BASE_Y);
    for (let i = x0 + 30; i < x1; i += 6) R(g, 'rgba(120,150,210,0.18)', i, 0, 1, BASE_Y);
    windows(g, rnd, x0 + 34, 6, x1 - x0, 110, 1, 2, 5, 6, ['#ffe7b0'], 'rgba(0,0,0,0)', 0.12);
    draw(x0 + 40, 300, 40);
    draw(x0 + 380, 420, -40);
    draw(x0 + 840, x1 - x0 - 820, 10);
    glow(g, x0 + 600, 140, 200, 'rgba(255,210,150,0.18)');
    // the granite obelisk in the middle of the rink
    const ox = x0 + 570;
    poly(g, '#8a7a80', [ox - 7, 150, ox + 7, 150, ox + 5, 64, ox - 5, 64]);
    poly(g, '#a8989e', [ox - 7, 150, ox, 150, ox, 64, ox - 5, 64]);
    poly(g, '#b8a8ae', [ox - 5, 64, ox + 5, 64, ox, 54]); R(g, '#f2f2f8', ox - 1, 54, 2, 3);
    R(g, '#6a5a60', ox - 10, 146, 20, 4);
    // ice rink boards
    R(g, '#f4f4fa', x0 + 300, 150, 540, 18); R(g, '#1a3a8a', x0 + 300, 150, 540, 3);
    for (let i = 0; i < 540; i += 30) R(g, '#c8c8d0', x0 + 300 + i, 150, 1, 18);
    R(g, '#1a3a8a', x0 + 520, 155, 100, 9);
    Y.signText(g, 'SKATE DAHNTAHN', x0 + 520, 155, 100, 9, { face: 'pixel', col: '#ffffff', pad: 3 });
    for (const bx of [x0 + 332, x0 + 650]) { R(g, '#c02020', bx, 155, 60, 9); Y.signText(g, 'HAPPY HOLIDAYS', bx, 155, 60, 9, { face: 'small', col: '#ffffff', pad: 3, padY: 2 }); }
    // the giant holiday tree
    const tx = x0 + 800;
    for (let i = 0; i < 6; i++) poly(g, i % 2 ? '#1a5a32' : '#1f6a3a', [tx - 12 - i * 9, 30 + i * 22 + 22, tx + 12 + i * 9, 30 + i * 22 + 22, tx, 22 + i * 20]);
    for (let i = 0; i < 6; i++) poly(g, 'rgba(10,40,20,0.35)', [tx, 22 + i * 20, tx + 12 + i * 9, 30 + i * 22 + 22, tx, 30 + i * 22 + 22]); // shaded side
    R(g, '#3a2a1a', tx - 4, 160, 8, 10);
    for (let i = 0; i < 90; i++) {
      const yy = 30 + rnd() * 128, spread = ((yy - 22) / 140) * 60;
      const px = tx + (rnd() * 2 - 1) * spread * 0.95;
      const c = ['#ff3030', '#ffd040', '#40a0ff', '#ffffff', '#ff80ff'][i % 5];
      R(g, c, px, yy, 2, 2); glow(g, px + 1, yy + 1, 4, 'rgba(255,230,160,0.6)');
    }
    poly(g, '#ffe040', [tx, 6, tx + 4, 16, tx + 10, 18, tx + 5, 22, tx + 7, 30, tx, 25, tx - 7, 30, tx - 5, 22, tx - 10, 18, tx - 4, 16]);
    glow(g, tx, 18, 30, 'rgba(255,230,120,0.7)');
  }
  // plaza lantern: black post, four-sided glass head
  function plazaLamp(g, x) {
    R(g, '#141820', x - 1, 112, 3, BASE_Y + 8 - 112); R(g, '#141820', x - 3, BASE_Y + 4, 7, 4);
    R(g, '#141820', x - 4, 104, 9, 2); R(g, '#fff0c8', x - 3, 106, 7, 6); R(g, '#141820', x - 4, 112, 9, 1); R(g, '#141820', x, 106, 1, 6);
    poly(g, '#141820', [x - 4, 104, x + 5, 104, x + 0.5, 99]); R(g, '#f2f2f8', x - 3, 103, 7, 1);
    glow(g, x + 0.5, 109, 30, 'rgba(255,220,150,0.45)');
  }

  function buildNear() {
    const w = SW + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(99);
    // ---- Section A: Smithfield-ish block
    const A = [
      [0, 150, { color: '#7a3226', brick: true, sign: 'YINZ TAVERN', signFg: '#ff5a5a', neon: 'rgba(255,80,80,0.8)', awning: ['#7a1a1a', '#e8e8e8'], display: displays.neon, display2: displays.food, fireEscape: true, top: 10, win: 'grid', cornice: 'bracket',
        blade: { t: 'BAR', bg: '#141414', fg: '#ff5a5a', neon: 'rgba(255,80,80,0.8)', y: 44 } }],
      [150, 140, { color: '#a8603a', brick: true, sign: 'PIEROGIES', font: 'italic', display: displays.pierogi, win: 'arch', cornice: 'parapet', date: '1902' }],
      [290, 130, { color: '#5a5e6a', sign: "N'AT HARDWARE", font: 'black', signBg: '#1a3a8a', signFg: '#ffffff', awning: ['#1a3a8a', '#e8e8e8'], display: displays.tools, top: 40, win: 'pair', cornice: 'corbel' }],
      [420, 150, { color: '#9a8a70', sign: 'STEEL CITY OFFICE', font: 'serif', signBg: '#2a2a2a', signFg: '#e8d8b0', dark: false, top: -10, front: 'canopy', win: 'tall', cornice: 'bracket', quoins: true, display: displays.books }],
      [570, 140, { color: '#6e2a22', brick: true, sign: 'CHIPPED HAM DELI', font: 'sans', signBg: '#e8e8e8', signFg: '#a01818', awning: ['#a01818', '#e8e8e8'], display: displays.food, fireEscape: true, win: 'grid', cornice: 'pediment' }],
      [710, 130, { color: '#4a4440', sign: 'JAGOFF PAWN', font: 'tall', signFg: '#40ff60', neon: 'rgba(64,255,96,0.7)', front: 'transom', top: 50, win: 'arch', cornice: 'parapet', date: '1923', display: displays.tools,
        blade: { t: 'LOANS', bg: '#101410', fg: '#40ff60', neon: 'rgba(64,255,96,0.6)', y: 50 },
        extra(g, x, w) { for (let i = x + 8; i < x + w - 8; i += 4) if (i < this.door[0] || i > this.door[0] + this.door[1]) R(g, '#1a1a1a', i, 124, 1, 40); } }],
      [840, 140, { color: '#b8a888', sign: 'DAHNTAHN DINER', font: 'italic', signBg: '#20a0a0', signFg: '#ffffff', neon: 'rgba(60,220,220,0.6)', awning: ['#20a0a0', '#f4f4f4'], display: displays.food, win: 'bay', cornice: 'bracket' }],
    ];
    A.forEach(([x, ww, o]) => storefront(g, rnd, x, ww, o));
    crossStreet(g, rnd, 980, 80, 'WOOD ST');
    // ---- Section B: Liberty Ave construction zone
    const B = [
      [1060, 170, { color: '#6a3028', brick: true, sign: 'BLACK N GOLD SPORTS', font: 'black', display: displays.jerseys, top: 20, win: 'pair', cornice: 'corbel' }],
      [1230, 140, { color: '#8a7058', sign: 'SAMMICH SHOP', font: 'mono', signBg: '#e8e8e8', signFg: '#2a6a2a', awning: ['#2a6a2a', '#e8e8e8'], display: displays.food, win: 'grid', cornice: 'pediment' }],
      [1370, 130, { color: '#5a4a5a', brick: true, sign: 'POP & HOAGIES', font: 'bold', signBg: '#a01818', signFg: '#ffffff', awning: ['#a01818', '#ffb612'], display: displays.food, top: 46, win: 'arch', cornice: 'bracket' }],
      [1500, 180, { color: '#7a3a2a', brick: true, sign: '412 SPORTS BAR', font: 'tall', signFg: '#ffb612', neon: 'rgba(255,182,18,0.6)', display: displays.neon, display2: displays.jerseys, fireEscape: true, top: 4, win: 'tall', cornice: 'parapet', date: false }],
    ];
    B.forEach(([x, ww, o]) => storefront(g, rnd, x, ww, o));
    bank(g, rnd, 1680, 280);
    construction(g, rnd, 1060, 1680);
    crossStreet(g, rnd, 1960, 80, 'MARKET ST');
    // ---- Section C: Market Square
    marketSquare(g, rnd, 2040, 2960);
    crossStreet(g, rnd, 2960, 80, 'FIFTH AVE');
    // ---- Section D: Fifth Ave & the big store clock
    deptStore(g, rnd, 3040, 360);
    const D = [
      [3400, 140, { color: '#7a3226', brick: true, sign: 'HOT DOGS & FRIES', font: 'black', signBg: '#ffb612', signFg: '#a01818', awning: ['#a01818', '#ffb612'], display: displays.food, win: 'pair', cornice: 'bracket' }],
      [3540, 130, { color: '#3a4a5a', sign: 'ARN CITY TAVERN', font: 'serif', signFg: '#ffe0a0', neon: 'rgba(255,220,150,0.6)', display: displays.neon, display2: displays.food, top: 30, front: 'transom', win: 'bay', cornice: 'corbel',
        blade: { t: 'BEER', bg: '#141414', fg: '#ffe0a0', neon: 'rgba(255,220,150,0.6)', y: 50 } }],
      [3670, 130, { color: '#a89070', sign: 'COOKIE TABLE', font: 'italic', signBg: '#f4d0e0', signFg: '#a02060', awning: ['#f4d0e0', '#ffffff'], display: displays.cookies, top: 50, win: 'arch', cornice: 'pediment' }],
      [3800, 80, { color: '#5a3028', brick: true, sign: 'TAILOR', font: 'serif', signBg: '#1a1a2a', signFg: '#e8d8b0', top: 40, win: 'tall', cornice: 'parapet', date: '1915', display: displays.tailor, front: 'transom' }],
    ];
    D.forEach(([x, ww, o]) => storefront(g, rnd, x, ww, o));
    crossStreet(g, rnd, 3880, 80, 'FOURTH AVE');
    // ---- Section E: the glass castle plaza (boss arena)
    ppgPlaza(g, rnd, 3960, w);

    // ---- sidewalk
    const plazaX = 4300;
    const sg = g.createLinearGradient(0, BASE_Y, 0, CURB_Y);
    sg.addColorStop(0, '#7a7a84'); sg.addColorStop(1, '#9a9aa4');
    g.fillStyle = sg; g.fillRect(0, BASE_Y, plazaX, CURB_Y - BASE_Y);
    for (let x = 0; x < plazaX; x += 28) { g.strokeStyle = '#6a6a74'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, BASE_Y); g.lineTo(x - 8, CURB_Y); g.stroke(); }
    R(g, '#6e6e78', 0, BASE_Y + 12, plazaX, 1);
    sidewalkDetail(g, rnd, 0, plazaX);
    R(g, '#e8e8f0', 0, BASE_Y, plazaX, 2);
    // ---- street
    const st = g.createLinearGradient(0, CURB_Y, 0, H);
    st.addColorStop(0, '#2e2e38'); st.addColorStop(1, '#3c3c48');
    g.fillStyle = st; g.fillRect(0, CURB_Y, plazaX, H - CURB_Y);
    R(g, '#b8b8c4', 0, CURB_Y, plazaX, 2); R(g, '#5a5a66', 0, CURB_Y + 2, plazaX, 2);
    for (let x = 0; x < plazaX; x += 46) R(g, '#d8d8d8', x, 232, 22, 2);
    // asphalt noise & slush
    for (let i = 0; i < 2600; i++) { const x = rnd() * plazaX, y = CURB_Y + 4 + rnd() * (H - CURB_Y - 4); R(g, rnd() < 0.5 ? '#26262e' : '#44444e', x, y, 1, 1); }
    for (let x = 0; x < plazaX; x += 6 + rnd() * 10) { R(g, '#d8dce8', x, CURB_Y + 3, 4 + rnd() * 10, 1 + rnd() * 2); }
    for (let x = 30; x < plazaX; x += 190 + rnd() * 120) { g.fillStyle = 'rgba(200,205,220,0.35)'; g.beginPath(); g.ellipse(x, 214 + rnd() * 40, 14 + rnd() * 10, 3, 0, 0, 7); g.fill(); }
    streetDetail(g, rnd, 0, plazaX);
    // manholes
    for (let x = 340; x < plazaX; x += 640) { g.fillStyle = '#22222a'; g.beginPath(); g.ellipse(x, 246, 12, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#4a4a52'; g.beginPath(); g.ellipse(x, 246, 10, 3, 0, 0, 7); g.stroke(); }
    // crosswalks at intersections
    [980, 1960, 2960, 3880].forEach((cx) => {
      for (let y = CURB_Y + 6; y < H - 2; y += 9) R(g, '#e4e4ec', cx + 6, y, 68, 5);
      R(g, '#9a9aa4', cx, BASE_Y, 80, CURB_Y - BASE_Y); // curb cut
    });
    // plaza floor (granite) for the boss arena; its edge runs off at an angle where the street ends
    const edge = (y) => plazaX - (y - BASE_Y) * 0.45;
    g.save(); g.beginPath(); g.moveTo(edge(BASE_Y), BASE_Y); g.lineTo(w, BASE_Y); g.lineTo(w, H); g.lineTo(edge(H), H); g.closePath(); g.clip();
    const pg = g.createLinearGradient(0, BASE_Y, 0, H);
    pg.addColorStop(0, '#8a7a7c'); pg.addColorStop(1, '#a8989a');
    g.fillStyle = pg; g.fillRect(plazaX - 60, BASE_Y, w - plazaX + 60, H - BASE_Y);
    for (let y = BASE_Y; y < H; y += 12) R(g, '#7a6a6c', plazaX - 60, y, w - plazaX + 60, 1);
    for (let y = BASE_Y; y < H; y += 12) for (let x = plazaX - 60 + ((y / 12) % 2) * 20; x < w; x += 40) R(g, '#7a6a6c', x, y, 1, 12);
    for (let x = plazaX + 120; x < w; x += 240) for (let y = BASE_Y + 24; y < H; y += 48) { R(g, '#958587', x, y, 40, 12); R(g, '#6e5e60', x, y + 11, 40, 1); } // inlaid darker squares
    for (let i = 0; i < 400; i++) R(g, '#f0f0f8', plazaX - 60 + rnd() * (w - plazaX + 60), BASE_Y + rnd() * (H - BASE_Y), 2, 1);
    g.globalAlpha = 0.25; R(g, '#ffd8a0', plazaX - 60, BASE_Y, w - plazaX + 60, H - BASE_Y); g.globalAlpha = 1;
    g.restore();
    // granite curb along the angled edge, with bollards
    g.strokeStyle = '#c8c0c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(edge(BASE_Y), BASE_Y); g.lineTo(edge(H), H); g.stroke();
    g.strokeStyle = '#5a5054'; g.lineWidth = 1; g.beginPath(); g.moveTo(edge(BASE_Y) - 2.5, BASE_Y); g.lineTo(edge(H) - 2.5, H); g.stroke();
    for (let y = BASE_Y + 6; y < H - 4; y += 18) { const bx = Math.round(edge(y)) + 6; R(g, '#3a3640', bx, y - 10, 4, 10); R(g, '#5a5660', bx, y - 10, 1, 10); R(g, '#f2f2f8', bx, y - 11, 4, 1); R(g, 'rgba(0,0,0,0.25)', bx - 1, y, 6, 1); }
    // ---- street furniture
    // lamps stand at the party walls, so they never cross a shop sign
    [150, 420, 710, 1230, 1500, 1680, 2200, 2460, 2720, 3400, 3670, 4150].forEach((x) => lampPost(g, x));
    [230, 1300, 2700, 3480].forEach((x) => hydrant(g, x));
    for (let x = 60; x < 950; x += 110) meter(g, x);
    for (let x = 3420; x < 3860; x += 110) meter(g, x);
    busStop(g, 760);
    bench(g, 2880); bench(g, 4010);
    bikeRack(g, 470); bikeRack(g, 3740);
    planter(g, rnd, 2240, 22); planter(g, rnd, 2500, 22); planter(g, rnd, 2780, 22);
    sandwichBoard(g, 196, 'HOT', '#1a1a1a', '#f4f4f4');
    sandwichBoard(g, 890, 'SOUP', '#2a3a2a', '#f4f4f4');
    sandwichBoard(g, 3700, 'YUM', '#3a1a2a', '#ffd0e0');
    for (let x = plazaX + 60; x < w - 40; x += 180) if (Math.abs(x - 4530) > 70) plazaLamp(g, x); // none in front of the rink sign and obelisk
    for (const x of [plazaX + 150, plazaX + 510, plazaX + 870]) planter(g, rnd, x, 26);
    // construction barrels and barriers on the sidewalk
    for (let x = 1090; x < 1650; x += 70) barrel(g, x, BASE_Y + 12);
    for (let x = 1120; x < 1640; x += 140) { R(g, '#d8d8d8', x, BASE_Y + 14, 30, 10); R(g, '#ff7a10', x, BASE_Y + 16, 30, 3); R(g, '#ff7a10', x + 6, BASE_Y + 20, 18, 2); R(g, '#3a3a3a', x + 2, BASE_Y + 24, 3, 2); R(g, '#3a3a3a', x + 25, BASE_Y + 24, 3, 2); }
    // snow piles along the curb
    for (let x = 0; x < plazaX - 24; x += 20 + rnd() * 30) { g.fillStyle = '#e8ecf4'; g.beginPath(); g.ellipse(x, CURB_Y - 1, 6 + rnd() * 12, 3 + rnd() * 2, 0, Math.PI, 0); g.fill(); }
    return c;
  }

  // sidewalk: slab joints, cracks, gum, stains, litter
  function sidewalkDetail(g, rnd, x0, x1, y0, y1) {
    y0 = y0 || BASE_Y; y1 = y1 || CURB_Y;
    for (let i = 0; i < (x1 - x0) / 9; i++) { // cracks
      let x = x0 + rnd() * (x1 - x0), y = y0 + 3 + rnd() * (y1 - y0 - 6);
      g.strokeStyle = 'rgba(40,40,50,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { x += rnd() * 6 - 1; y += rnd() * 4 - 2; g.lineTo(x, Math.min(y1 - 1, Math.max(y0 + 1, y))); }
      g.stroke();
    }
    for (let i = 0; i < (x1 - x0) / 3; i++) R(g, rnd() < 0.7 ? '#5a5a62' : '#b0b0ba', x0 + rnd() * (x1 - x0), y0 + 2 + rnd() * (y1 - y0 - 3), 1, 1); // gum + specks
    for (let i = 0; i < (x1 - x0) / 120; i++) { g.fillStyle = 'rgba(40,30,40,0.18)'; g.beginPath(); g.ellipse(x0 + rnd() * (x1 - x0), y0 + 6 + rnd() * (y1 - y0 - 10), 5 + rnd() * 8, 1.5 + rnd() * 2, 0, 0, 7); g.fill(); }
    for (let i = 0; i < (x1 - x0) / 70; i++) { // litter
      const x = x0 + rnd() * (x1 - x0), y = y0 + 4 + rnd() * (y1 - y0 - 6), r = rnd();
      if (r < 0.4) R(g, '#e8e0d0', x, y, 3, 2);
      else if (r < 0.6) { R(g, '#c02030', x, y, 3, 1); R(g, '#c8ccd4', x + 3, y, 1, 1); }
      else if (r < 0.75) R(g, '#c89a50', x, y, 2, 2);
    }
  }
  // asphalt: cracks, tar snakes, patches, oil, drains, worn paint
  function streetDetail(g, rnd, x0, x1, y0, y1) {
    y0 = y0 || CURB_Y + 4; y1 = y1 || H;
    for (let i = 0; i < (x1 - x0) / 200; i++) { // patched asphalt: irregular, tar-sealed edges
      const x = x0 + rnd() * (x1 - x0), y = y0 + 8 + rnd() * (y1 - y0 - 16), pw = 16 + rnd() * 26, ph = 5 + rnd() * 6, dark = rnd() < 0.6;
      const pts = [];
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; pts.push(x + Math.cos(a) * pw * (0.8 + rnd() * 0.3), y + Math.sin(a) * ph * (0.75 + rnd() * 0.35)); }
      g.globalAlpha = 0.28; poly(g, dark ? '#16161c' : '#6a6a76', pts);
      g.globalAlpha = 0.45; g.strokeStyle = '#121216'; g.lineWidth = 1; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.closePath(); g.stroke();
      g.globalAlpha = 1;
    }
    for (let i = 0; i < (x1 - x0) / 55; i++) {
      let x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
      g.strokeStyle = rnd() < 0.5 ? 'rgba(20,20,28,0.6)' : 'rgba(16,16,20,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += 3 + rnd() * 8; y += rnd() * 6 - 3; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < (x1 - x0) / 220; i++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + 14 + rnd() * (y1 - y0 - 20);
      g.fillStyle = 'rgba(10,10,20,0.4)'; g.beginPath(); g.ellipse(x, y, 7 + rnd() * 7, 2 + rnd() * 1.5, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(140,90,200,0.18)'; g.beginPath(); g.ellipse(x - 2, y, 3, 1, 0, 0, 7); g.fill(); // oily sheen
    }
    for (let x = x0 + 150; x < x1; x += 420 + rnd() * 200) { R(g, '#18181e', x, y0 - 2, 14, 4); for (let k = 1; k < 14; k += 3) R(g, '#4a4a52', x + k, y0 - 2, 1, 4); }
  }

  // ================================================================ shared parallax renderer
  // spec: { sky, skyPar, layers: [{ c, par, y }], near, neon, traffic, pigeons, steam, anim(g, cx, t, G), fore(g, cx, t, G) }
  class ParallaxBG {
    constructor(spec) { Object.assign(this, { neon: [], traffic: [], pigeons: [], steam: [] }, spec); this.pg = this.pigeons.map((p) => ({ x: p.x, y: p.y, hx: p.x, home: p.y, f: p.f || 1, fly: 0, vx: 0 })); }
    // Angled streets need more street below the frame; paint it once (repeating the roadway,
    // or with the theme's own `below` painter).
    extend(ext, below) {
      if (this.ext) return;
      const n = Y.mkCanvas(this.near.width, H + ext), g = n.getContext('2d');
      g.drawImage(this.near, 0, 0);
      if (below || this.below) (below || this.below)(g, this.near.width, H, ext);
      else {
        const band = 26, src = H - band;
        for (let y = H; y < H + ext; y += band) g.drawImage(this.near, 0, src, this.near.width, band, 0, y, this.near.width, band);
        const gr = g.createLinearGradient(0, H, 0, H + ext); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)');
        g.fillStyle = gr; g.fillRect(0, H, this.near.width, ext);
      }
      this.near = n; this.ext = ext;
    }
    draw(g, camX, t, G) {
      if (this.sky) g.drawImage(this.sky, -Math.round(camX * (this.skyPar || 0)), 0);
      const cx = Math.round(camX);
      this.updatePigeons(G);
      if (this.hill) { this.drawHill(g, camX, t, G); return; }
      if (!(G && G.slope)) { this.drawLayers(g, camX, t, G, null); return; }
      for (const sg of G.slopeSegs(cx)) {
        g.save(); g.beginPath(); g.rect(Math.floor(sg.a), -60, Math.ceil(sg.b - sg.a) + 1, H + 120); g.clip();
        this.drawLayers(g, camX, t, G, sg);
        g.restore();
      }
    }
    // hill stages (D39-D41): nothing skews. Back layers rise and fall at half their parallax (parY), the
    // near layer is a world-space canvas read at the camera's height, anim gets G (camY) and places itself
    drawHill(g, camX, t, G) {
      const cy = Math.round(G && G.camY ? G.camY : 0), cx = Math.round(camX);
      for (const L of this.layers) {
        const lx = -Math.round(camX * L.par), dy = -Math.round(cy * (L.parY != null ? L.parY : L.par / 2));
        g.drawImage(L.c, lx, (L.y || 0) + dy);
        if (L.anim) { g.save(); g.translate(0, dy); L.anim(g, lx, t); g.restore(); }
      }
      const sy = Math.max(0, Math.min(this.near.height - H, cy - this.hill.top));
      g.drawImage(this.near, cx, sy, W, H, 0, 0, W, H);
      if (this.anim) this.anim(g, cx, t, G);
    }
    // shear a piece of the view: verticals stay upright, horizontals tilt with the street
    shear(g, sg, par) { if (sg) g.transform(1, sg.k * par, 0, 1, 0, par * (sg.d0 - sg.k * sg.a)); }
    drawLayers(g, camX, t, G, sg) {
      for (const L of this.layers) {
        const lx = -Math.round(camX * L.par);
        g.save(); this.shear(g, sg, L.par);
        g.drawImage(L.c, lx, L.y || 0); if (L.anim) L.anim(g, lx, t);
        g.restore();
      }
      const cx = Math.round(camX);
      g.save(); this.shear(g, sg, 1);
      const nh = H + (this.ext || 0);
      g.drawImage(this.near, cx, 0, W, nh, 0, 0, W, nh);
      // flickering neon
      for (const n of this.neon) {
        const sx = n.x - cx;
        if (sx < -n.w || sx > W) continue;
        const k = Math.floor(t / 5 + n.seed) % 97;
        if (k === 3 || k === 5 || k === 40) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(sx, n.y, n.w, n.h); }
      }
      // traffic lights cycle
      for (const L of this.traffic) {
        const sx = L.x - cx;
        if (sx < -10 || sx > W + 10) continue;
        const ph = Math.floor((t + L.seed * 7) / 60) % 9, col = ph < 4 ? 2 : (ph < 5 ? 1 : 0);
        const cc = ['#ff3a30', '#ffd030', '#40ff80'][col], gc = ['rgba(255,60,50,0.6)', 'rgba(255,210,50,0.6)', 'rgba(64,255,128,0.6)'][col];
        g.fillStyle = cc; g.fillRect(sx, L.y + col * 6, 4, 4);
        glow(g, sx + 2, L.y + col * 6 + 2, 10, gc);
      }
      // steam vents
      for (const x of this.steam) {
        const sx = x - cx;
        if (sx < -40 || sx > W + 40) continue;
        for (let i = 0; i < 5; i++) {
          const ph = ((t * 0.6 + i * 20) % 100) / 100;
          g.globalAlpha = 0.18 * (1 - ph);
          g.fillStyle = '#e0e0f0';
          g.beginPath(); g.arc(sx + Math.sin(t * 0.03 + i) * 6 * ph, 244 - ph * 50, 5 + ph * 10, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
      }
      for (const p of this.pg) {
        const sx = Math.round(p.x - cx);
        if (sx < -10 || sx > W + 10 || p.y < -10) continue;
        pigeonShape(g, sx, Math.round(p.y), p.f, ((t + p.x) % 40) / 40, p.fly > 0);
      }
      if (this.anim) this.anim(g, cx, t, G);
      g.restore();
    }
    // pigeons: peck about, scatter when Stosh comes near (once per frame, however the view is cut)
    updatePigeons(G) {
      const px = G && G.player && G.state === 'play' ? G.player.x : -9999;
      for (const p of this.pg) {
        if (!p.fly && Math.abs(px - p.x) < 46) { p.fly = 1; p.vx = (p.x > px ? 1 : -1) * (1.6 + Math.random()); p.f = Math.sign(p.vx); }
        if (p.fly) { p.fly++; p.x += p.vx; p.y -= 1.4; if (p.fly > 400 && Math.abs(px - p.hx) > 260) { p.fly = 0; p.x = p.hx; p.y = p.home; } }
      }
    }
    drawFore(g, camX, t, G) {
      if (this.fore) {
        const cx = Math.round(camX);
        if (G && G.slope && !this.foreFlat && !this.hill) for (const sg of G.slopeSegs(cx)) { g.save(); g.beginPath(); g.rect(Math.floor(sg.a), -60, Math.ceil(sg.b - sg.a) + 1, H + 120); g.clip(); this.shear(g, sg, 1); this.fore(g, cx, t, G); g.restore(); }
        else this.fore(g, cx, t, G);
      }
      if (this.grade) g.drawImage(this.grade, 0, 0);
    }
  }

  // skaters circling behind the rink boards (only their upper halves show)
  const SK = [['#c02020', '#f0c8a0', 0], ['#1a3a8a', '#8a5a3a', 1.7], ['#2a6a3a', '#e8b48a', 3.1], ['#ffb612', '#c88a5e', 4.4], ['#e8e8f0', '#f0c8a0', 5.6]];
  function skaters(g, cx, t) {
    const x0 = 4290, x1 = 4770;
    if (x1 - cx < -10 || x0 - cx > W + 10) return;
    for (const [coat, skin, ph] of SK) {
      const u = (Math.sin(t * 0.006 + ph) + 1) / 2, sx = Math.round(x0 + 14 + u * (x1 - x0 - 28) - cx), lean = Math.cos(t * 0.006 + ph) > 0 ? 1 : -1;
      const bob = Math.round(Math.sin(t * 0.08 + ph * 3));
      R(g, coat, sx - 3, 141 + bob, 7, 9 - bob); R(g, coat, sx + lean * 4, 143 + bob, 2, 4);
      R(g, skin, sx - 1, 137 + bob, 4, 4); R(g, Y.shade(coat, 0.6), sx - 2, 135 + bob, 6, 2);
    }
  }
  function buildDowntown() {
    NEON = []; TRAFFIC = [];
    const near = buildNear();
    const spec = {
      sky: buildSky(),
      layers: [{ c: buildRidge(), par: PAR.ridge }, { c: buildFar(), par: PAR.far }, { c: buildMid(), par: PAR.mid }],
      near, neon: NEON, traffic: TRAFFIC, grade: makeGrade({ top: 'rgba(30,40,110,0.18)', vig: 'rgba(0,0,20,0.32)' }),
      steam: [340, 980, 1620, 2260, 2900, 3540, 4180],
      anim: skaters,
      pigeons: [{ x: 520, y: 184 }, { x: 532, y: 190 }, { x: 1280, y: 186 }, { x: 2300, y: 182 }, { x: 2312, y: 188 }, { x: 3300, y: 186 }],
    };
    NEON = TRAFFIC = null;
    return spec;
  }

  // soft contact shadow where walls meet the sidewalk
  function baseShadow(g, x0, x1, y, a) {
    y = y || BASE_Y;
    const gr = g.createLinearGradient(0, y, 0, y + 7); gr.addColorStop(0, `rgba(0,0,0,${a || 0.35})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x0, y, x1 - x0, 7);
  }
  // a background passer-by (smaller, flatter than the fighters so they never read as enemies)
  function shopper(g, rnd, x, y0, o) {
    o = o || {};
    const coats = o.coats || ['#7a3a2a', '#2a4a6a', '#5a5a3a', '#6a2a4a', '#3a5a5a', '#8a6a3a', '#ffb612', '#141414'];
    const coat = coats[Math.floor(rnd() * coats.length)], skin = ['#e8b48a', '#c88a5e', '#8a5a3a', '#f0c8a0'][Math.floor(rnd() * 4)];
    const hair = ['#2a1a10', '#6a4020', '#c8a060', '#8a8a8a', '#1a1a1a'][Math.floor(rnd() * 5)], pants = ['#2a3050', '#3a3a3a', '#4a3a2a'][Math.floor(rnd() * 3)];
    const h = o.h || (44 + Math.floor(rnd() * 8)), f = rnd() < 0.5 ? 1 : -1, wide = rnd() < 0.3 ? 2 : 0;
    const legH = Math.round(h * 0.44), body = Math.round(h * 0.38), top = y0 - legH - body;
    const k = o.fade == null ? 0.85 : o.fade, S = (c) => Y.shade(c, k);
    R(g, S(pants), x - 3, y0 - legH, 3, legH); R(g, S(pants), x + 1, y0 - legH, 3, legH - (rnd() < 0.4 ? 2 : 0));
    R(g, S('#2a2020'), x - 4, y0 - 1, 4, 2); R(g, S('#2a2020'), x + 1, y0 - 1, 4, 2);
    R(g, S(coat), x - 5 - wide / 2, top, 10 + wide, body + 2); R(g, S(Y.shade(coat, 0.75)), x - 5 - wide / 2, top, 2, body + 2);
    R(g, S(coat), x + f * 5 - (f < 0 ? 2 : 0), top + 2, 2, body - 4);
    R(g, S(skin), x - 1, top - 2, 3, 2);
    g.fillStyle = S(skin); g.beginPath(); g.arc(x + f, top - 6, 4, 0, 7); g.fill();
    R(g, S(hair), x - 3 + (f < 0 ? 1 : -1), top - 11, 7, 4);
    if (rnd() < 0.45) { const hc = rnd() < 0.5 ? '#ffb612' : '#141414'; R(g, S(hc), x - 4, top - 12, 9, 4); R(g, S(hc), x + f * 4, top - 9, 3, 1); R(g, S('#f4f4f0'), x, top - 14, 1, 2); }
    if (o.bags !== false && rnd() < 0.6) { const bx = x - f * 7; R(g, S(rnd() < 0.5 ? '#e8dcc0' : '#c8a070'), bx - 2, top + body - 6, 5, 7); R(g, S('#8a7050'), bx - 1, top + body - 8, 3, 1); }
  }
  // flag bunting strung between two points (sags in the middle)
  function bunting(g, x0, x1, y, cols, sag) {
    sag = sag == null ? 10 : sag;
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); g.stroke();
    const n = Math.max(2, Math.floor((x1 - x0) / 9));
    for (let i = 1; i < n; i++) { const t = i / n, px = x0 + (x1 - x0) * t, py = y + 4 * sag * t * (1 - t);
      poly(g, cols[i % cols.length], [px - 3, py, px + 3, py, px, py + 7]); }
  }
  // a screen-sized colour grade: top tint, bottom tint and a vignette (drawn over everything)
  function makeGrade(o) {
    const c = Y.mkCanvas(W, H), g = c.getContext('2d');
    if (o.top) { const gr = g.createLinearGradient(0, 0, 0, H * 0.6); gr.addColorStop(0, o.top); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (o.bottom) { const gr = g.createLinearGradient(0, H * 0.6, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, o.bottom); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (o.vig) { const gr = g.createRadialGradient(W / 2, H * 0.55, 130, W / 2, H * 0.55, 320); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, o.vig); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    return c;
  }

  // a clump of leaves: a dark mass, then leaf dabs lit from one side. pal = [shadow, mid, lit, catch]; lx = light from the right (1) or left (-1)
  function foliage(g, rnd, x, y, r, pal, flat, lx) {
    const ry = r * (flat || 0.78), sx = lx == null ? 1 : lx;
    g.fillStyle = pal[0]; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill();
    const n = Math.floor(r * r * 0.55);
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * (ry / r);
      const v = ((px - x) * 0.55 * sx - (py - y)) / r + (rnd() - 0.5) * 0.9;
      g.fillStyle = v > 0.85 ? pal[3] : v > 0.15 ? pal[2] : v > -0.45 ? pal[1] : pal[0];
      g.fillRect(px | 0, py | 0, rnd() < 0.4 ? 3 : 2, 2);
    }
  }

  // ================================================================ hills (D39-D41): the ground inclines, scenery stays upright
  // A stage's `slope` is a list of [x0, x1, k(, ease)] runs: between x0 and x1 the ground drops k px for every
  // px walked right (negative climbs); each bend is eased in 5 steps. at(x) = how far the ground at x sits
  // below the flat floor; y(x) = the same, whole pixels. top = the world y of a hill near canvas's first row.
  const SLOPE_EXT = 150;
  Y.makeHill = function (segs) {
    if (!segs || !segs.length) return null;
    const P = []; let o = 0;
    const run = (a, b, k) => { if (!P.length || P[P.length - 1][0] !== a) P.push([a, o]); o += k * (b - a); P.push([b, o]); };
    for (const [a, b, k, ease] of segs) {
      const e = Math.min(ease == null ? 110 : ease, (b - a) / 3), n = 5, st = e / n;
      for (let i = 0; i < n; i++) run(a + i * st, a + (i + 1) * st, k * (i + 0.5) / n);
      run(a + e, b - e, k);
      for (let i = 0; i < n; i++) run(b - e + i * st, b - e + (i + 1) * st, k * (n - i - 0.5) / n);
    }
    const end = o;
    const at = (x) => {
      if (x <= P[0][0]) return 0;
      for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return x1 === x0 ? y1 : y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
      return end;
    };
    const ys = P.map((p) => p[1]).concat([0]), minY = Math.floor(Math.min(...ys)), maxY = Math.ceil(Math.max(...ys));
    return { P, at, y: (x) => Math.round(at(x)), minY, maxY, top: Math.min(0, minY) - 16, ext: SLOPE_EXT };
  };
  // the canvas a hill stage's near layer is built on: world space, from hill.top down past the lowest ground
  function hillCanvas(w, hill) {
    const c = Y.mkCanvas(w, hill ? H + SLOPE_EXT + Math.max(0, hill.maxY) - hill.top : H);
    if (hill) c.getContext('2d').translate(0, -hill.top);
    return c;
  }
  // the lowest ground under a footprint: an upright piece stands at its uphill edge (D40)
  function hillBase(hill, x0, x1) {
    if (!hill) return 0;
    let d = Infinity; for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) d = Math.min(d, hill.y(x));
    return d;
  }
  // draw an upright piece at the hill height of its footprint; plinth(g, x, y, w, h) fills from its base
  // (baseY, flat coordinates) down to the ground where the ground falls away under it
  function hillLift(g, hill, x0, x1, fn, baseY, plinth) {
    if (!hill) { fn(0); return; }
    const d = hillBase(hill, x0, x1);
    g.save(); g.translate(0, d); fn(d); g.restore();
    if (!plinth) return;
    for (let x = Math.floor(x0); x < Math.ceil(x1);) {
      const gy = hill.y(x); let x2 = x + 1; while (x2 < Math.ceil(x1) && hill.y(x2) === gy) x2++;
      if (gy > d) plinth(g, x, baseY + d, x2 - x, gy - d);
      x = x2;
    }
  }
  // a stone retaining wall/terrace face, coursed to world coordinates so neighbouring plinths line up
  function stonePlinth(col) {
    const mo = Y.shade(col, 0.72), cap = Y.shade(col, 1.25);
    return (g, x, y, w, h) => {
      R(g, col, x, y, w, h);
      for (let yy = y; yy < y + h; yy++) {
        if (yy % 6 === 0) R(g, mo, x, yy, w, 1);
        else for (let xx = x; xx < x + w; xx++) if ((xx + (Math.floor(yy / 6) % 2) * 7) % 14 === 0) R(g, mo, xx, yy, 1, 1);
      }
      R(g, cap, x, y, w, 1);
    };
  }
  // copy a flat-painted ground canvas (lawn, sidewalk, road, grass: rows ≥ 0 of `src`) onto the hill canvas,
  // column by column at the ground's height, BEHIND what is already there (destination-over)
  function hillBand(dst, src, hill) {
    const g = dst.getContext('2d');
    dst.band = src; // kept for tools/slopecheck.js
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over';
    if (!hill) { g.drawImage(src, 0, 0); g.restore(); return; }
    const w = src.width, sh = src.height, rep = 40;
    for (let x = 0; x < w;) {
      const d = hill.y(x); let x2 = x + 1; while (x2 < w && hill.y(x2) === d) x2++;
      const ty = d - hill.top;
      g.drawImage(src, x, 0, x2 - x, sh, x, ty, x2 - x, sh);
      for (let yy = ty + sh; yy < dst.height; yy += rep) g.drawImage(src, x, sh - rep, x2 - x, rep, x, yy, x2 - x, rep); // keep the bottom going
      g.drawImage(src, x, 0, x2 - x, 1, x, 0, x2 - x, ty); // and the top (sky is transparent anyway)
      x = x2;
    }
    g.restore();
  }
  Y.BGU = { foliage, baseShadow, shopper, bunting, makeGrade, R, poly, glow, windows, LIT, LIT_FAR, brickTex, stoneTex, grime, winDetail, poster, graffiti, sidewalkDetail, streetDetail, lampPost, hydrant, meter, BASE_Y, CURB_Y, hillCanvas, hillBase, hillLift, hillBand, stonePlinth, SLOPE_EXT };
  Y.ParallaxBG = ParallaxBG;
  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.downtown = () => new ParallaxBG(buildDowntown());
  // slope: the stage's slope runs; a theme that builds for hills receives { hill } and returns a spec with `hill`
  Y.makeBackground = (theme, slope) => (Y.BG_THEMES[theme] || Y.BG_THEMES.downtown)({ hill: Y.makeHill(slope) });
  Y.BASE_Y = BASE_Y;
})(window.Y);
