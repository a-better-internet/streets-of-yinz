'use strict';
// Streets of Yinz — core helpers, constants and the pixel font.
window.Y = window.Y || {};
(function (Y) {
  Y.W = 480;            // internal resolution (16:9)
  Y.H = 270;
  Y.FLOOR_TOP = 180;    // walkable depth band (screen y of feet)
  Y.FLOOR_BOT = 262;
  Y.STAGE_W = 5000;     // world length of stage 1
  Y.GRAV = 0.36;
  Y.FIG = 1.2;          // global character scale
  Y.REACH = 1.15;       // attack reach scale to match

  Y.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  Y.lerp = (a, b, t) => a + (b - a) * t;
  Y.rand = (a, b) => a + Math.random() * (b - a);
  Y.randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  Y.choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  Y.sign = (v) => (v < 0 ? -1 : 1);
  Y.approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));

  // deterministic RNG so the city looks the same every run
  Y.rng = function (seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const shadeCache = new Map();
  Y.shade = function (hex, f) {
    const key = hex + f;
    let v = shadeCache.get(key);
    if (v) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
    const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
    const b = Math.min(255, Math.round((n & 255) * f));
    v = '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
    shadeCache.set(key, v);
    return v;
  };

  // mix a colour toward white by k (0..1)
  Y.lighten = function (hex, k) {
    const key = 'L' + hex + k;
    let v = shadeCache.get(key);
    if (v) return v;
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.round(c + (255 - c) * k);
    v = '#' + ((1 << 24) | (f((n >> 16) & 255) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
    shadeCache.set(key, v);
    return v;
  };

  Y.mkCanvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };

  // ---------------------------------------------------------------- pixel font (5x7)
  const F = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
    D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
    G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
    J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
    0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31],
    3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
    6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 2, 12],
    '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4], '.': [0, 0, 0, 0, 0, 12, 12],
    ',': [0, 0, 0, 0, 12, 4, 8], "'": [12, 4, 8, 0, 0, 0, 0], ':': [0, 12, 12, 0, 12, 12, 0],
    '-': [0, 0, 0, 31, 0, 0, 0], '/': [1, 1, 2, 4, 8, 16, 16], '+': [0, 4, 4, 31, 4, 4, 0],
    '#': [10, 10, 31, 10, 31, 10, 10], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8],
    '&': [12, 18, 20, 8, 21, 18, 13], '"': [10, 10, 0, 0, 0, 0, 0], '>': [8, 4, 2, 1, 2, 4, 8],
    '<': [2, 4, 8, 16, 8, 4, 2], '$': [4, 15, 20, 14, 5, 30, 4], '=': [0, 0, 31, 0, 31, 0, 0],
    '*': [0, 4, 21, 14, 21, 4, 0], '[': [14, 8, 8, 8, 8, 8, 14], ']': [14, 2, 2, 2, 2, 2, 14], '_': [0, 0, 0, 0, 0, 0, 31], '~': [0, 0, 8, 21, 2, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0], '%': [24, 25, 2, 4, 8, 19, 3], ' ': [0, 0, 0, 0, 0, 0, 0],
  };
  Y.FONT = F;

  Y.textWidth = (s, sc) => Math.max(0, String(s).length * 6 * (sc || 1) - (sc || 1));

  const txtCache = new Map();
  function strCanvas(s, col, sc) {
    const key = s + '|' + col + '|' + sc;
    let c = txtCache.get(key);
    if (c) return c;
    if (txtCache.size > 600) txtCache.clear();
    c = Y.mkCanvas(Math.max(1, Y.textWidth(s, sc)), 7 * sc);
    const g = c.getContext('2d');
    g.fillStyle = col;
    for (let i = 0; i < s.length; i++) {
      const gl = F[s[i]] || F['?'];
      for (let r = 0; r < 7; r++) {
        const row = gl[r];
        if (!row) continue;
        for (let b = 0; b < 5; b++) if (row & (16 >> b)) g.fillRect((i * 6 + b) * sc, r * sc, sc, sc);
      }
    }
    txtCache.set(key, c);
    return c;
  }

  // draw text; align: left|center|right; shadow: color or null for none
  Y.text = function (ctx, s, x, y, col, sc, align, shadow) {
    s = String(s).toUpperCase();
    sc = sc || 1;
    const c = strCanvas(s, col || '#ffffff', sc);
    let dx = x;
    if (align === 'center') dx = x - Math.floor(c.width / 2);
    else if (align === 'right') dx = x - c.width;
    dx = Math.round(dx); y = Math.round(y);
    if (shadow !== null) ctx.drawImage(strCanvas(s, shadow || '#000000', sc), dx + sc, y + sc);
    ctx.drawImage(c, dx, y);
  };

  // outlined text (for logos / big callouts)
  Y.textOutline = function (ctx, s, x, y, col, sc, align, outline) {
    s = String(s).toUpperCase();
    const o = strCanvas(s, outline || '#000000', sc);
    const c = strCanvas(s, col, sc);
    let dx = x;
    if (align === 'center') dx = x - Math.floor(c.width / 2);
    else if (align === 'right') dx = x - c.width;
    dx = Math.round(dx); y = Math.round(y);
    const d = Math.max(1, Math.round(sc / 2));
    for (let ox = -d; ox <= d; ox += d) for (let oy = -d; oy <= d + d; oy += d) ctx.drawImage(o, dx + ox, y + oy);
    ctx.drawImage(c, dx, y);
  };
})(window.Y);
