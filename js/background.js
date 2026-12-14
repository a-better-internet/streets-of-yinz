'use strict';
// Downtown Pittsburgh at dusk, in December. Everything is painted procedurally
// into parallax layers once at startup.
(function (Y) {
  const W = Y.W, H = Y.H, SW = Y.STAGE_W;
  const BASE_Y = 170;      // where storefronts meet the sidewalk
  const CURB_Y = 196;      // sidewalk/street edge
  const PAR = { ridge: 0.08, far: 0.22, mid: 0.5 };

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
        R(g, '#2a2228', x + 11, top - 2, 1, 3); R(g, '#2a2228', x + 20, top - 2, 1, 3);
      } else if (r < 0.35) { // antenna
        R(g, '#2a2228', x + bw / 2, top - 22, 1, 22); R(g, '#ff3030', x + bw / 2 - 0.5, top - 23, 2, 2);
      } else if (r < 0.5) { // cornice
        R(g, Y.shade(col, 1.35), x - 2, top - 3, bw + 4, 3);
      }
      x += bw + rnd() * 6;
    }
    // gothic church spire (Trinity-ish)
    const cx = 640;
    R(g, '#3a2e3a', cx, 60, 26, 150); poly(g, '#3a2e3a', [cx - 2, 60, cx + 28, 60, cx + 13, 8]);
    R(g, '#f0c060', cx + 10, 80, 6, 12); poly(g, '#f0c060', [cx + 10, 80, cx + 16, 80, cx + 13, 76]);
    // rooftop billboards
    billboard(g, 300, 64, 'PIEROGIES N\'AT', '#ffb612', '#141414');
    billboard(g, 1250, 70, 'YINZ DESERVE BETTER', '#1a3a8a', '#ffffff');
    billboard(g, 1900, 60, 'ARN CITY - STEEL TOWN', '#8a1a1a', '#ffe0a0');
    billboard(g, 2500, 72, 'REDD UP DAHNTAHN', '#141414', '#ffb612');
    return c;
  }
  function billboard(g, x, y, txt, bg, fg) {
    const w = Y.textWidth(txt, 1) + 14;
    R(g, '#1a1418', x + 6, y + 18, 2, 22); R(g, '#1a1418', x + w - 8, y + 18, 2, 22);
    R(g, '#1a1418', x - 1, y - 1, w + 2, 20); R(g, bg, x, y, w, 18);
    Y.text(g, txt, x + 7, y + 6, fg, 1, 'left', null);
    glow(g, x + w / 2, y - 2, 24, 'rgba(255,240,180,0.25)');
  }

  // ================================================================ NEAR layer: the street itself
  function storefront(g, rnd, x, w, o) {
    const top = o.top != null ? o.top : 30 + rnd() * 30;
    const col = o.color;
    R(g, col, x, top, w, BASE_Y - top);
    // brick texture
    if (o.brick) {
      g.globalAlpha = 0.18;
      for (let yy = top; yy < BASE_Y; yy += 3) for (let xx = x + ((yy / 3) % 2) * 3; xx < x + w; xx += 6) R(g, '#000000', xx, yy, 1, 1);
      g.globalAlpha = 1;
    }
    R(g, Y.shade(col, 0.7), x + w - 3, top, 3, BASE_Y - top);
    // cornice
    R(g, Y.shade(col, 0.55), x - 2, top, w + 4, 5); R(g, Y.shade(col, 1.25), x - 2, top + 5, w + 4, 1);
    for (let i = x; i < x + w; i += 5) R(g, Y.shade(col, 0.55), i, top + 6, 2, 2);
    R(g, '#f2f2f8', x - 2, top - 2, w + 4, 2); // snow on the ledge
    // upper windows
    const winTop = top + 14, winBot = 92;
    for (let yy = winTop; yy + 14 <= winBot; yy += 20) {
      for (let xx = x + 8; xx + 10 <= x + w - 6; xx += 17) {
        R(g, Y.shade(col, 1.3), xx - 1, yy - 2, 12, 2);
        const lit = rnd() < 0.42;
        R(g, lit ? LIT[Math.floor(rnd() * 4)] : '#232a44', xx, yy, 10, 14);
        if (!lit) { R(g, '#3a4466', xx + 1, yy + 1, 3, 12); }
        R(g, Y.shade(col, 0.6), xx + 4.5, yy, 1, 14);
        R(g, '#f2f2f8', xx - 1, yy + 14, 12, 1);
      }
    }
    if (o.fireEscape) {
      for (let yy = winTop + 14; yy < 92; yy += 20) { R(g, '#1c1c20', x + 6, yy, w * 0.5, 2); for (let i = 0; i < w * 0.5; i += 3) R(g, '#1c1c20', x + 6 + i, yy - 6, 1, 6); }
    }
    // band between floors
    R(g, Y.shade(col, 0.6), x, 94, w, 4);
    // sign
    const sy = 99;
    R(g, o.signBg || '#141414', x + 6, sy, w - 12, 12);
    R(g, Y.shade(o.signBg || '#141414', 1.6), x + 6, sy, w - 12, 1);
    if (o.sign) {
      Y.text(g, o.sign, x + w / 2, sy + 3, o.signFg || '#ffb612', 1, 'center', null);
      if (o.neon) glow(g, x + w / 2, sy + 6, w * 0.45, o.neon, 0.4);
    }
    // awning
    const ay = 113;
    const ac = o.awning || ['#ffb612', '#141414'];
    for (let i = 0; i < w - 8; i += 6) poly(g, ac[(i / 6) % 2], [x + 4 + i, ay, x + 10 + i, ay, x + 11 + i, ay + 9, x + 3 + i, ay + 9]);
    R(g, '#f4f4fa', x + 3, ay - 1, w - 6, 2); // snow on awning
    for (let i = 0; i < w - 8; i += 6) R(g, Y.shade(ac[(i / 6) % 2], 0.7), x + 4 + i, ay + 9, 6, 2);
    // storefront glass
    const gy = 124, gh = BASE_Y - gy - 6;
    R(g, '#2a2420', x + 4, gy, w - 8, gh + 6);
    const lit = o.dark ? null : (o.interior || '#f4c46a');
    const panes = Math.max(2, Math.floor((w - 8) / 34));
    const pw = (w - 8 - 4) / panes;
    const doorI = o.doorIndex != null ? o.doorIndex : Math.floor(rnd() * panes);
    for (let i = 0; i < panes; i++) {
      const px = x + 6 + i * pw;
      if (i === doorI) {
        R(g, '#3a2a1c', px + 4, gy + 2, pw - 8, gh + 4);
        R(g, lit ? Y.shade(lit, 0.75) : '#1a2236', px + 7, gy + 5, pw - 14, gh - 12);
        R(g, '#d8b060', px + pw - 10, gy + gh / 2 + 2, 2, 3);
        continue;
      }
      const gr = g.createLinearGradient(0, gy, 0, gy + gh);
      if (lit) { gr.addColorStop(0, Y.shade(lit, 0.6)); gr.addColorStop(1, lit); }
      else { gr.addColorStop(0, '#1a2236'); gr.addColorStop(1, '#2c3a5a'); }
      g.fillStyle = gr; g.fillRect(px + 1, gy + 2, pw - 2, gh - 2);
      // stuff in the windows
      if (lit && o.display) o.display(g, px + 1, gy + 2, pw - 2, gh - 2, rnd);
      g.globalAlpha = 0.25; poly(g, '#ffffff', [px + pw * 0.2, gy + 2, px + pw * 0.35, gy + 2, px + pw * 0.1, gy + gh, px - 0.05 * pw, gy + gh]); g.globalAlpha = 1;
      R(g, '#1a1410', px + 1, gy + gh - 2, pw - 2, 4);
    }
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
    neon(g, x, y, w, h) { Y.text(g, 'OPEN', x + w / 2, y + 6, '#ff4060', 1, 'center', null); glow(g, x + w / 2, y + 9, 16, 'rgba(255,60,90,0.6)'); },
    food(g, x, y, w, h) { R(g, '#e8d090', x + 4, y + h - 12, 14, 5); R(g, '#d06030', x + 4, y + h - 9, 14, 2); R(g, '#ffe070', x + 6, y + h - 14, 2, 3); R(g, '#ffe070', x + 10, y + h - 15, 2, 4); },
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
  function busStop(g, x) {
    R(g, '#5a6068', x, 70, 2, BASE_Y + 14 - 70); R(g, '#1a3a8a', x - 8, 72, 18, 14); Y.text(g, 'BUS', x + 1, 76, '#ffffff', 1, 'center', null);
  }
  function streetSign(g, x, name) {
    R(g, '#5a6068', x, 70, 2, BASE_Y + 20 - 70);
    const w = Y.textWidth(name, 1) + 8;
    R(g, '#1a6a3a', x - w / 2 + 1, 64, w, 10); R(g, '#ffffff', x - w / 2 + 1, 64, w, 1);
    Y.text(g, name, x + 1, 66, '#ffffff', 1, 'center', null);
    // traffic light
    R(g, '#1a1a1a', x + 1, 40, 22, 2); R(g, '#1a1a1a', x + 18, 40, 8, 20);
    R(g, '#401010', x + 20, 43, 4, 4); R(g, '#403a10', x + 20, 49, 4, 4); R(g, '#40ff80', x + 20, 55, 4, 4);
    glow(g, x + 22, 57, 10, 'rgba(64,255,128,0.6)');
  }
  function crossStreet(g, rnd, x, w, name) {
    // looking down a side street
    const gr = g.createLinearGradient(0, 40, 0, BASE_Y);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,10,30,0.6)');
    for (let i = 0; i < 4; i++) {
      const bx = x + 4 + i * (w / 4), bw = w / 4 - 3, top = 40 + rnd() * 40;
      R(g, ['#3a2c40', '#40303c', '#302c44'][i % 3], bx, top, bw, BASE_Y - top);
      windows(g, rnd, bx + 2, top + 4, bw - 4, BASE_Y - top - 12, 2, 3, 2, 3, LIT, '#262036', 0.35);
    }
    g.fillStyle = gr; g.fillRect(x, 40, w, BASE_Y - 40);
    poly(g, '#34323e', [x, BASE_Y, x + w, BASE_Y, x + w * 0.62, 150, x + w * 0.38, 150]);
    for (let i = 0; i < 4; i++) R(g, '#c8c070', x + w / 2 - 1, 154 + i * 4, 2, 2);
    streetSign(g, x + 8, name);
  }
  function construction(g, rnd, x0, x1) {
    // scaffolding over facades
    for (let x = x0; x < x1; x += 22) R(g, '#8a8e94', x, 24, 2, 94 - 24);
    for (let x = x0; x < x1; x += 88) R(g, '#8a8e94', x, 94, 2, BASE_Y - 94);
    for (let y = 30; y < 94; y += 26) { R(g, '#8a8e94', x0, y, x1 - x0, 2); R(g, '#7a5a30', x0, y - 3, x1 - x0, 3); }
    R(g, '#5a4a3a', x0, 92, x1 - x0, 4); R(g, '#f2f2f8', x0, 91, x1 - x0, 1);
    for (let x = x0; x < x1 - 22; x += 44) { g.strokeStyle = 'rgba(138,142,148,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 22, 56); g.stroke(); }
    // netting
    g.globalAlpha = 0.15; R(g, '#2a8a4a', x0, 24, x1 - x0, 70); g.globalAlpha = 1;
    signBoard(g, x0 + 60, 'ROAD WORK AHEAD', '#ff7a10', '#141414');
    signBoard(g, x0 + 320, 'CONE ZONE SINCE 1972', '#ff7a10', '#141414');
    signBoard(g, x0 + 600, 'DETOUR >', '#ff7a10', '#141414');
  }
  function signBoard(g, x, t, bg, fg) {
    const w = Y.textWidth(t, 1) + 10;
    R(g, '#3a3a3a', x + 4, 140, 2, 34); R(g, '#3a3a3a', x + w - 6, 140, 2, 34);
    R(g, '#141414', x - 1, 129, w + 2, 15); R(g, bg, x, 130, w, 13);
    Y.text(g, t, x + 5, 133, fg, 1, 'left', null);
  }
  function barrel(g, x, y) {
    for (let i = 0; i < 4; i++) R(g, i % 2 ? '#f4f4f4' : '#ff6a10', x - 6, y - 20 + i * 5, 12, 5);
    R(g, '#2a2a2a', x - 7, y, 14, 3);
  }
  function deptStore(g, rnd, x, w) {
    const col = '#c8b48a';
    R(g, col, x, -10, w, BASE_Y + 10);
    for (let yy = 4; yy < 92; yy += 18) for (let xx = x + 8; xx < x + w - 14; xx += 20) {
      R(g, Y.shade(col, 1.15), xx - 2, yy - 2, 16, 15);
      R(g, rnd() < 0.5 ? LIT[0] : '#2a3048', xx, yy, 12, 11);
    }
    R(g, Y.shade(col, 0.6), x, 94, w, 4);
    R(g, '#141414', x + 20, 99, w - 40, 12); Y.text(g, 'THE BIG STORE - EST. 1887', x + w / 2, 102, '#e6d2a0', 1, 'center', null);
    // big holiday display windows
    for (let i = 0; i < 4; i++) {
      const px = x + 12 + i * ((w - 24) / 4), pw = (w - 24) / 4 - 8;
      R(g, '#2a2420', px - 2, 118, pw + 4, 50);
      const gr = g.createLinearGradient(0, 120, 0, 166); gr.addColorStop(0, '#a85030'); gr.addColorStop(1, '#ffd080');
      g.fillStyle = gr; g.fillRect(px, 120, pw, 46);
      displays.xmas(g, px, 120, pw, 46, rnd);
      R(g, '#f4f4fa', px - 2, 116, pw + 4, 2);
    }
    glow(g, x + w / 2, 160, w * 0.5, 'rgba(255,190,110,0.25)');
    // the famous corner clock on a bracket
    const cx = x + 30, cy = 70;
    R(g, '#3a2c18', cx - 2, cy - 24, 4, 10);
    R(g, '#6a5428', cx - 14, cy - 14, 28, 30);
    g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fill();
    g.strokeStyle = '#2a2010'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 7); g.moveTo(cx, cy); g.lineTo(cx + 5, cy + 2); g.stroke();
    R(g, '#c8a040', cx - 14, cy - 15, 28, 2); R(g, '#c8a040', cx - 14, cy + 15, 28, 2);
    glow(g, cx, cy, 26, 'rgba(255,230,170,0.4)');
  }
  function bank(g, rnd, x, w) {
    const col = '#a8a090';
    R(g, col, x, 20, w, BASE_Y - 20);
    poly(g, Y.shade(col, 1.1), [x - 4, 40, x + w + 4, 40, x + w / 2, 18]);
    R(g, '#f2f2f8', x - 4, 38, w + 8, 2);
    Y.text(g, 'FIRST BANK OF YINZ', x + w / 2, 46, '#4a4232', 1, 'center', null);
    for (let i = 0; i < 6; i++) { R(g, Y.shade(col, 1.2), x + 12 + i * ((w - 30) / 5), 58, 8, 108); R(g, Y.shade(col, 0.75), x + 18 + i * ((w - 30) / 5), 58, 2, 108); }
    R(g, Y.shade(col, 0.7), x, 56, w, 4); R(g, Y.shade(col, 0.7), x, 164, w, 6);
    R(g, '#2a2420', x + w / 2 - 14, 120, 28, 46); R(g, '#f4c46a', x + w / 2 - 10, 124, 20, 40);
  }
  function marketSquare(g, rnd, x0, x1) {
    // buildings across the square (further away = smaller)
    let x = x0;
    const fac = ['#8a3a2e', '#c8a070', '#5a6a8a', '#a8603a', '#7a2a3a', '#d8c8a0', '#4a6a5a'];
    while (x < x1) {
      const bw = 40 + rnd() * 40, top = 60 + rnd() * 30, col = fac[Math.floor(rnd() * fac.length)];
      R(g, col, x, top, bw, 140 - top);
      R(g, '#f2f2f8', x, top - 1, bw, 2);
      R(g, Y.shade(col, 0.6), x, top, bw, 2);
      windows(g, rnd, x + 4, top + 6, bw - 8, 140 - top - 26, 4, 6, 4, 5, LIT, '#2a3048', 0.45);
      R(g, '#2a2420', x + 4, 124, bw - 8, 16); R(g, '#f4c46a', x + 6, 126, bw - 12, 12);
      R(g, Y.shade(col, 0.5), x, 118, bw, 4);
      x += bw;
    }
    // plaza floor
    R(g, '#6a5a58', x0, 140, x1 - x0, BASE_Y - 140);
    for (let y = 142; y < BASE_Y; y += 5) for (let xx = x0 + (y % 10); xx < x1; xx += 10) R(g, '#5a4a48', xx, y, 5, 1);
    // string lights
    for (let i = x0; i < x1 - 60; i += 120) {
      g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(i, 80); g.quadraticCurveTo(i + 60, 104, i + 120, 80); g.stroke();
      for (let k = 0; k <= 12; k++) { const t = k / 12, px = i + 120 * t, py = 80 + 24 * 2 * t * (1 - t) * 1.0; R(g, ['#ffd040', '#ff5050', '#50d0ff', '#80ff80'][k % 4], px, py, 2, 2); glow(g, px + 1, py + 1, 5, 'rgba(255,220,140,0.5)'); }
    }
    // trees + cafe umbrellas
    for (let i = x0 + 40; i < x1 - 20; i += 140) {
      R(g, '#3a2a1a', i, 118, 3, 40);
      g.fillStyle = '#1e3a2a'; g.beginPath(); g.arc(i + 1, 110, 18, 0, 7); g.fill();
      g.fillStyle = '#e8ecf4'; g.fillRect(i - 10, 93, 6, 2); g.fillRect(i + 4, 95, 8, 2); g.fillRect(i - 4, 92, 6, 1);
      for (let k = 0; k < 6; k++) R(g, '#ffd040', i - 12 + rnd() * 26, 98 + rnd() * 24, 1, 1);
    }
    for (let i = x0 + 110; i < x1 - 30; i += 140) {
      R(g, '#dcdcdc', i, 132, 2, 30);
      poly(g, '#ffb612', [i - 16, 134, i + 18, 134, i + 1, 122]);
      R(g, '#141414', i - 16, 134, 34, 2);
      R(g, '#4a3a30', i - 10, 152, 22, 2); R(g, '#4a3a30', i - 8, 154, 2, 10); R(g, '#4a3a30', i + 8, 154, 2, 10);
    }
    const w = Y.textWidth('MARKET SQUARE', 1) + 12;
    R(g, '#141414', x0 + 380, 40, w, 13); Y.text(g, 'MARKET SQUARE', x0 + 386, 43, '#ffb612', 1, 'left', null);
    R(g, '#141414', x0 + 380 + w / 2, 53, 2, 70);
  }
  function ppgPlaza(g, rnd, x0, x1) {
    // the glass castle, up close
    const draw = (x, w, top) => {
      const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, '#8ea4d0'); gr.addColorStop(0.4, '#4a5c8c'); gr.addColorStop(1, '#27304e');
      g.fillStyle = gr; g.fillRect(x, top, w, BASE_Y - top);
      for (let i = 0; i < w; i += 8) { R(g, 'rgba(220,235,255,0.35)', x + i, top, 2, BASE_Y - top); R(g, 'rgba(10,20,40,0.35)', x + i + 4, top, 2, BASE_Y - top); }
      for (let y = top + 10; y < BASE_Y - 40; y += 12) R(g, 'rgba(20,30,60,0.5)', x, y, w, 1);
      // spires
      for (let i = 0; i < w; i += 16) poly(g, '#6a7eb0', [x + i, top, x + i + 16, top, x + i + 8, top - 22]);
      windows(g, rnd, x + 3, top + 4, w - 6, BASE_Y - top - 50, 2, 3, 6, 9, ['#ffe7b0', '#fff2cf'], 'rgba(0,0,0,0)', 0.2);
      // gothic arcade at ground
      for (let i = 4; i < w - 20; i += 26) {
        R(g, '#1c2238', i + x, BASE_Y - 42, 20, 42);
        g.fillStyle = '#1c2238'; g.beginPath(); g.moveTo(x + i, BASE_Y - 42); g.lineTo(x + i + 10, BASE_Y - 56); g.lineTo(x + i + 20, BASE_Y - 42); g.fill();
        R(g, '#f4c46a', x + i + 3, BASE_Y - 38, 14, 34);
      }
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
    // ice rink boards
    R(g, '#f4f4fa', x0 + 300, 150, 540, 18); R(g, '#1a3a8a', x0 + 300, 150, 540, 3);
    for (let i = 0; i < 540; i += 30) R(g, '#c8c8d0', x0 + 300 + i, 150, 1, 18);
    Y.text(g, 'SKATE DAHNTAHN', x0 + 570, 158, '#1a3a8a', 1, 'center', null);
    // the giant holiday tree
    const tx = x0 + 800;
    for (let i = 0; i < 6; i++) poly(g, i % 2 ? '#1a5a32' : '#1f6a3a', [tx - 12 - i * 9, 30 + i * 22 + 22, tx + 12 + i * 9, 30 + i * 22 + 22, tx, 22 + i * 20]);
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

  function buildNear() {
    const w = SW + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    const rnd = Y.rng(99);
    // ---- Section A: Smithfield-ish block
    const A = [
      [0, 150, { color: '#7a3226', brick: true, sign: 'YINZ TAVERN', signFg: '#ff5a5a', neon: 'rgba(255,80,80,0.8)', awning: ['#7a1a1a', '#e8e8e8'], display: displays.neon, fireEscape: true, top: 10 }],
      [150, 140, { color: '#a8603a', brick: true, sign: 'PIEROGIES', display: displays.pierogi }],
      [290, 130, { color: '#5a5e6a', sign: "N'AT HARDWARE", signBg: '#1a3a8a', signFg: '#ffffff', awning: ['#1a3a8a', '#e8e8e8'], display: displays.tools, top: 40 }],
      [420, 150, { color: '#9a8a70', sign: 'STEEL CITY OFFICE', signBg: '#2a2a2a', signFg: '#e8d8b0', dark: false, top: -10, awning: ['#2a2a2a', '#3a3a3a'] }],
      [570, 140, { color: '#6e2a22', brick: true, sign: 'CHIPPED HAM DELI', signBg: '#e8e8e8', signFg: '#a01818', awning: ['#a01818', '#e8e8e8'], display: displays.food, fireEscape: true }],
      [710, 130, { color: '#4a4440', sign: 'JAGOFF PAWN', signFg: '#40ff60', neon: 'rgba(64,255,96,0.7)', awning: ['#2a2a2a', '#4a4a4a'], top: 50,
        extra(g, x, w) { for (let i = x + 8; i < x + w - 8; i += 4) R(g, '#1a1a1a', i, 124, 1, 40); } }],
      [840, 140, { color: '#b8a888', sign: 'DAHNTAHN DINER', signBg: '#20a0a0', signFg: '#ffffff', neon: 'rgba(60,220,220,0.6)', awning: ['#20a0a0', '#f4f4f4'], display: displays.food }],
    ];
    A.forEach(([x, ww, o]) => storefront(g, rnd, x, ww, o));
    crossStreet(g, rnd, 980, 80, 'WOOD ST');
    // ---- Section B: Liberty Ave construction zone
    const B = [
      [1060, 170, { color: '#6a3028', brick: true, sign: 'BLACK N GOLD SPORTS', display: displays.jerseys, top: 20 }],
      [1230, 140, { color: '#8a7058', sign: 'SAMMICH SHOP', signBg: '#e8e8e8', signFg: '#2a6a2a', awning: ['#2a6a2a', '#e8e8e8'], display: displays.food }],
      [1370, 130, { color: '#5a4a5a', brick: true, sign: 'POP & HOAGIES', signBg: '#a01818', signFg: '#ffffff', awning: ['#a01818', '#ffb612'], display: displays.food, top: 46 }],
      [1500, 180, { color: '#7a3a2a', brick: true, sign: '412 SPORTS BAR', signFg: '#ffb612', neon: 'rgba(255,182,18,0.6)', display: displays.neon, fireEscape: true, top: 4 }],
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
      [3400, 140, { color: '#7a3226', brick: true, sign: 'HOT DOGS & FRIES', signBg: '#ffb612', signFg: '#a01818', awning: ['#a01818', '#ffb612'], display: displays.food }],
      [3540, 130, { color: '#3a4a5a', sign: 'ARN CITY TAVERN', signFg: '#ffe0a0', neon: 'rgba(255,220,150,0.6)', display: displays.neon, top: 30 }],
      [3670, 130, { color: '#a89070', sign: "GRANDMA'S COOKIE TABLE", signBg: '#f4d0e0', signFg: '#a02060', awning: ['#f4d0e0', '#ffffff'], display: displays.food, top: 50 }],
      [3800, 80, { color: '#5a3028', brick: true, sign: 'PAWN', signFg: '#40ff60', top: 40 }],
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
    // manholes
    for (let x = 340; x < plazaX; x += 640) { g.fillStyle = '#22222a'; g.beginPath(); g.ellipse(x, 246, 12, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#4a4a52'; g.beginPath(); g.ellipse(x, 246, 10, 3, 0, 0, 7); g.stroke(); }
    // crosswalks at intersections
    [980, 1960, 2960, 3880].forEach((cx) => {
      for (let y = CURB_Y + 6; y < H - 2; y += 9) R(g, '#e4e4ec', cx + 6, y, 68, 5);
      R(g, '#9a9aa4', cx, BASE_Y, 80, CURB_Y - BASE_Y); // curb cut
    });
    // plaza floor (granite) for the boss arena
    const pg = g.createLinearGradient(0, BASE_Y, 0, H);
    pg.addColorStop(0, '#8a7a7c'); pg.addColorStop(1, '#a8989a');
    g.fillStyle = pg; g.fillRect(plazaX, BASE_Y, w - plazaX, H - BASE_Y);
    for (let y = BASE_Y; y < H; y += 12) R(g, '#7a6a6c', plazaX, y, w - plazaX, 1);
    for (let y = BASE_Y; y < H; y += 12) for (let x = plazaX + ((y / 12) % 2) * 20; x < w; x += 40) R(g, '#7a6a6c', x, y, 1, 12);
    for (let i = 0; i < 400; i++) R(g, '#f0f0f8', plazaX + rnd() * (w - plazaX), BASE_Y + rnd() * (H - BASE_Y), 2, 1);
    g.globalAlpha = 0.25; R(g, '#ffd8a0', plazaX, BASE_Y, w - plazaX, H - BASE_Y); g.globalAlpha = 1;
    // ---- street furniture
    for (let x = 120; x < plazaX; x += 260) if (![980, 1960, 2960, 3880].some((cx) => Math.abs(cx + 40 - x) < 70)) lampPost(g, x);
    [230, 1300, 2700, 3480].forEach((x) => hydrant(g, x));
    for (let x = 60; x < 950; x += 110) meter(g, x);
    for (let x = 3420; x < 3860; x += 110) meter(g, x);
    busStop(g, 760);
    // construction barrels and barriers on the sidewalk
    for (let x = 1090; x < 1650; x += 70) barrel(g, x, BASE_Y + 12);
    for (let x = 1120; x < 1640; x += 140) { R(g, '#d8d8d8', x, BASE_Y + 14, 30, 10); R(g, '#ff7a10', x, BASE_Y + 16, 30, 3); }
    // snow piles along the curb
    for (let x = 0; x < plazaX; x += 20 + rnd() * 30) { g.fillStyle = '#e8ecf4'; g.beginPath(); g.ellipse(x, CURB_Y - 1, 6 + rnd() * 12, 3 + rnd() * 2, 0, Math.PI, 0); g.fill(); }
    return c;
  }

  // ================================================================ public
  class Background {
    constructor() {
      this.sky = buildSky();
      this.ridge = buildRidge();
      this.far = buildFar();
      this.mid = buildMid();
      this.near = buildNear();
      this.flicker = 0;
    }
    draw(g, camX, t) {
      g.drawImage(this.sky, 0, 0);
      g.drawImage(this.ridge, -Math.round(camX * PAR.ridge), 0);
      g.drawImage(this.far, -Math.round(camX * PAR.far), 0);
      g.drawImage(this.mid, -Math.round(camX * PAR.mid), 0);
      const cx = Math.round(camX);
      g.drawImage(this.near, cx, 0, W, H, 0, 0, W, H);
      // steam from manholes
      for (let x = 340; x < 4300; x += 640) {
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
    }
  }
  Y.Background = Background;
  Y.BASE_Y = BASE_Y;
})(window.Y);
