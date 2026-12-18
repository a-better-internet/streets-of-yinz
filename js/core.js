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

  // largest whole scale (up to max) at which s fits in maxW pixels
  Y.fitScale = (s, maxW, max) => Math.max(1, Math.min(max || 3, Math.floor((maxW + 1) / (String(s).length * 6))));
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

  // ---------------------------------------------------------------- sign lettering
  // Several faces for shop signs, always fitted inside their box. Pixel faces are bitmap
  // fonts; the others are vector faces rendered small and snapped to hard pixels.
  const F3 = { // 3x5 condensed
    A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4],
    G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7],
    M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5],
    S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5],
    Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7], 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6],
    4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6], 6: [3, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 6],
    '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], "'": [2, 2, 0, 0, 0], '-': [0, 0, 7, 0, 0],
    ':': [0, 2, 0, 2, 0], '&': [2, 5, 2, 5, 3], '/': [1, 1, 2, 4, 4], '$': [3, 6, 2, 3, 6], '#': [5, 7, 5, 7, 5], ' ': [0, 0, 0, 0, 0],
    '"': [5, 5, 0, 0, 0], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '+': [0, 2, 7, 2, 0], '*': [5, 2, 7, 2, 5], '%': [5, 1, 2, 4, 5],
    '=': [0, 7, 0, 7, 0], '<': [1, 2, 4, 2, 1], '>': [4, 2, 1, 2, 4], '~': [0, 3, 6, 0, 0],
  };
  // bitmap faces: glyph lookup, glyph width, rows, advance
  const PIX = {
    pixel: { gl: (c) => F[c] || F['?'], gw: 5, rows: [0, 1, 2, 3, 4, 5, 6], adv: 6 },
    small: { gl: (c) => F3[c] || F3['?'], gw: 3, rows: [0, 1, 2, 3, 4], adv: 4 },
    tall: { gl: (c) => F[c] || F['?'], gw: 5, rows: [0, 1, 1, 2, 3, 3, 4, 5, 5, 6], adv: 6 },
    bold: { gl: (c) => (F[c] || F['?']).map((r) => (r << 1 | r)), gw: 6, rows: [0, 1, 2, 3, 4, 5, 6], adv: 7 },
  };
  const VEC = {
    serif: { f: 'bold {s}px Georgia, "Times New Roman", "DejaVu Serif", "Liberation Serif", serif', sx: 0.92 },
    italic: { f: 'italic bold {s}px Georgia, "Times New Roman", "DejaVu Serif", "Liberation Serif", serif', sx: 0.95 },
    sans: { f: 'bold {s}px "Arial Narrow", Arial, Helvetica, "Liberation Sans", "DejaVu Sans", sans-serif', sx: 0.8 },
    black: { f: '900 {s}px Impact, "Arial Black", "Liberation Sans", "DejaVu Sans", sans-serif', sx: 0.78 },
    mono: { f: 'bold {s}px "Courier New", Courier, "Liberation Mono", "DejaVu Sans Mono", monospace', sx: 0.86 },
  };
  Y.SIGN_FACES = Object.keys(PIX).concat(Object.keys(VEC));
  // pick a face for a sign from its text, so every shop keeps its own lettering
  Y.faceFor = function (s, list) {
    list = list || ['serif', 'italic', 'sans', 'black', 'mono', 'tall', 'bold', 'pixel'];
    let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return list[h % list.length];
  };
  const signCache = new Map();
  let mctx = null;
  function pixGlyphs(s, face, col) {
    const P = PIX[face], wd = Math.max(1, s.length * P.adv - (P.adv - P.gw)), ht = P.rows.length;
    const c = Y.mkCanvas(wd, ht), g = c.getContext('2d');
    g.fillStyle = col;
    for (let i = 0; i < s.length; i++) {
      const gl = P.gl(s[i]);
      P.rows.forEach((r, yy) => { const row = gl[r]; if (!row) return; for (let b = 0; b < P.gw; b++) if (row & (1 << (P.gw - 1 - b))) g.fillRect(i * P.adv + b, yy, 1, 1); });
    }
    return c;
  }
  function vecGlyphs(s, face, size, col) {
    const V = VEC[face], font = V.f.replace('{s}', size);
    if (!mctx) mctx = Y.mkCanvas(4, 4).getContext('2d');
    mctx.font = font;
    const tw = Math.ceil(mctx.measureText(s).width) + 2, th = Math.ceil(size * 1.3) + 2;
    const c = Y.mkCanvas(tw, th), g = c.getContext('2d');
    g.font = font; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffffff';
    g.fillText(s, 1, Math.round(size * 0.98));
    // snap to hard pixels and find the ink bounds
    const d = g.getImageData(0, 0, tw, th), a = d.data;
    let x0 = tw, x1 = -1, y0 = th, y1 = -1;
    for (let yy = 0; yy < th; yy++) for (let xx = 0; xx < tw; xx++) {
      const k = (yy * tw + xx) * 4, on = a[k + 3] > 105;
      a[k + 3] = on ? 255 : 0;
      if (on) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    }
    if (x1 < 0) return Y.mkCanvas(1, 1);
    g.putImageData(d, 0, 0);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, tw, th);
    const o = Y.mkCanvas(x1 - x0 + 1, y1 - y0 + 1);
    o.getContext('2d').drawImage(c, -x0, -y0);
    return o;
  }
  function glyphs(s, face, size, col) {
    const key = face + '|' + size + '|' + col + '|' + s;
    let c = signCache.get(key);
    if (!c) { if (signCache.size > 800) signCache.clear(); c = PIX[face] ? pixGlyphs(s, face, col) : vecGlyphs(s, face, size, col); signCache.set(key, c); }
    return c;
  }
  // Draw s fitted inside the box (x, y, w, h). o: face, col, shadow (color), outline (color),
  // max (largest font px for vector faces, default 10), align ('center' | 'left' | 'right'), pad.
  // Shrinks (then squeezes horizontally) until it fits; never spills outside the box.
  Y.signText = function (g, s, x, y, w, h, o) {
    o = o || {};
    s = o.lower ? String(s) : String(s).toUpperCase();
    let face = o.face || 'pixel';
    const pad = o.pad == null ? 2 : o.pad, aw = Math.max(1, w - pad * 2), ah = Math.max(1, h - (o.padY == null ? 2 : o.padY * 2));
    const col = o.col || '#ffffff';
    let c, sx = 1;
    if (PIX[face]) {
      c = glyphs(s, face, 0, col);
      if ((c.width > aw || c.height > ah) && face !== 'small') { face = (face === 'tall' && c.width <= aw) ? 'pixel' : 'small'; c = glyphs(s, face, 0, col); }
    } else {
      let size = Math.min(o.max || 10, Math.floor(ah * 1.25));
      const sxv = VEC[face].sx;
      for (; size >= 6; size--) { c = glyphs(s, face, size, col); if (c.width * sxv <= aw && c.height <= ah) break; }
      if (size < 6) c = glyphs(s, face, 6, col);
      sx = sxv;
    }
    if (c.width * sx > aw) {
      // too long for one line: break at the space nearest the middle and stack two lines
      const sp = [...s].map((ch, i) => (ch === ' ' ? i : -1)).filter((i) => i > 0);
      if (o.wrap !== false && sp.length && aw / c.width < 0.86 && h >= 10) {
        const mid = s.length / 2, cut = sp.reduce((m, i) => (Math.abs(i - mid) < Math.abs(m - mid) ? i : m), sp[0]);
        const hh = h / 2, o2 = Object.assign({}, o, { wrap: false, padY: 0, lower: true }, hh < 8 ? { face: 'small', shadow: null } : {});
        const r1 = Y.signText(g, s.slice(0, cut), x, y + 1, w, hh - 0.5, o2), r2 = Y.signText(g, s.slice(cut + 1), x, y + hh - 0.5, w, hh - 0.5, o2);
        return { x: Math.min(r1.x, r2.x), y: r1.y, w: Math.max(r1.w, r2.w), h: r2.y + r2.h - r1.y };
      }
      sx = aw / c.width;
    }
    const sy = c.height > ah ? ah / c.height : 1;
    const dw = c.width * sx, dh = c.height * sy;
    const al = o.align || 'center';
    const dx = Math.round(al === 'left' ? x + pad : al === 'right' ? x + w - pad - dw : x + (w - dw) / 2);
    const dy = Math.round(y + (h - dh) / 2);
    const put = (cc, ox, oy) => g.drawImage(cc, 0, 0, cc.width, cc.height, dx + ox, dy + oy, Math.max(1, Math.round(dw)), Math.max(1, Math.round(dh)));
    const k = PIX[face] ? 0 : 1;
    if (o.outline || o.shadow) {
      const oc = PIX[face] ? glyphs(s, face, 0, o.outline || o.shadow) : recolor(c, o.outline || o.shadow);
      if (o.outline) { for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(oc, ox, oy); }
      else put(oc, 1, 1);
    }
    put(c, 0, 0);
    if (Y.signAudit) Y.signAudit.push({ s, face, asked: o.face || 'pixel', box: [x, y, w, h], out: [dx, dy, Math.round(dw), Math.round(dh)], sx, sy, gh: c.height, cv: g.canvas, outline: o.outline || o.shadow || null, col });
    return { x: dx, y: dy, w: dw, h: dh };
  };
  const recolorCache = new WeakMap();
  function recolor(c, col) {
    let m = recolorCache.get(c); if (!m) { m = {}; recolorCache.set(c, m); }
    if (m[col]) return m[col];
    const o = Y.mkCanvas(c.width, c.height), g = o.getContext('2d');
    g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    return (m[col] = o);
  }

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
