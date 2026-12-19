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
  // Shop-sign faces. Every face is a hand-made bitmap (D37): no browser fonts, and lettering is
  // only ever drawn at whole-number scales, so every letter keeps even strokes and spacing.
  const F3 = { // 3x5 small
    A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4],
    G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7],
    M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5],
    S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5],
    Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7], 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6],
    4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6], 6: [3, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 6],
    '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], "'": [2, 2, 0, 0, 0], '-': [0, 0, 7, 0, 0],
    ':': [0, 2, 0, 2, 0], '&': [2, 5, 2, 5, 3], '/': [1, 1, 2, 4, 4], '$': [3, 6, 2, 3, 6], '#': [5, 7, 5, 7, 5], ' ': [0, 0, 0, 0, 0],
    '"': [5, 5, 0, 0, 0], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '+': [0, 2, 7, 2, 0], '*': [5, 2, 7, 2, 5], '%': [5, 1, 2, 4, 5],
    '=': [0, 7, 0, 7, 0], '<': [1, 2, 4, 2, 1], '>': [4, 2, 1, 2, 4], '~': [0, 3, 6, 0, 0], '[': [3, 2, 2, 2, 3], ']': [6, 2, 2, 2, 6], '_': [0, 0, 0, 0, 7],
  };
  // Glyph art: one glyph per line, the character and then its rows ('#' ink, '.' blank).
  // A glyph's width is its row length, so faces with art here are proportional.
  const SERIF = `
A ...#... ..#.#.. ..#.#.. .#...#. .#####. .#...#. ##...##
B ####. .#..# .#..# .###. .#..# .#..# ####.
C .#### #...# #.... #.... #.... #...# .###.
D ####. .#..# .#..# .#..# .#..# .#..# ####.
E ##### .#..# .#... .###. .#... .#..# #####
F ##### .#..# .#... .###. .#... .#... ###..
G .#### #...# #.... #..## #...# #...# .###.
H ##..## .#..#. .#..#. .####. .#..#. .#..#. ##..##
I ### .#. .#. .#. .#. .#. ###
J ..### ...#. ...#. ...#. ...#. #..#. .##..
K ###.## .#..#. .#.#.. .##... .#.#.. .#..#. ###.##
L ###.. .#... .#... .#... .#... .#..# #####
M ##...## .##.##. .#.#.#. .#.#.#. .#...#. .#...#. ###.###
N ##..## .##.#. .##.#. .#.##. .#.##. .#..#. ##..#.
O .###. #...# #...# #...# #...# #...# .###.
P ####. .#..# .#..# .###. .#... .#... ###..
Q .###. #...# #...# #...# #.#.# #..#. .##.#
R ####.. .#..#. .#..#. .###.. .#.#.. .#..#. ###.##
S .#### #...# #.... .###. ....# #...# ####.
T ##### #.#.# ..#.. ..#.. ..#.. ..#.. .###.
U ##..## .#..#. .#..#. .#..#. .#..#. .#..#. ..##..
V ##...## .#...#. .#...#. ..#.#.. ..#.#.. ...#... ...#...
W ##...## .#...#. .#...#. .#.#.#. .#.#.#. .##.##. .#...#.
X ##...## .#...#. ..#.#.. ...#... ..#.#.. .#...#. ##...##
Y ##...## .#...#. ..#.#.. ...#... ...#... ...#... ..###..
Z ##### #...# ...#. ..#.. .#... #...# #####
0 .###. #...# #..## #.#.# ##..# #...# .###.
1 ..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.
2 .###. #...# ....# ...#. ..#.. .#..# #####
3 .###. #...# ....# ..##. ....# #...# .###.
4 ...#. ..##. .#.#. #..#. ##### ...#. ..###
5 ##### #.... ####. ....# ....# #...# .###.
6 ..##. .#... #.... ####. #...# #...# .###.
7 ##### #...# ...#. ..#.. ..#.. ..#.. ..#..
8 .###. #...# #...# .###. #...# #...# .###.
9 .###. #...# #...# .#### ....# ...#. .##..
' ## .# #. .. .. .. ..
, .. .. .. .. ## .# #.
&  .##.. #..#. #.#.. .#... #.#.# #..#. .##.#
`;
  const SANS = `
A ..#.. .#.#. .#.#. #...# ##### #...# #...#
B ###. #..# #..# ###. #..# #..# ###.
C .###. #...# #.... #.... #.... #...# .###.
D ###. #..# #..# #..# #..# #..# ###.
E #### #... #... ###. #... #... ####
F #### #... #... ###. #... #... #...
G .###. #...# #.... #.### #...# #...# .###.
H #..# #..# #..# #### #..# #..# #..#
I # # # # # # #
J ...# ...# ...# ...# ...# #..# .##.
K #..# #..# #.#. ##.. #.#. #..# #..#
L #... #... #... #... #... #... ####
M #...# ##.## #.#.# #.#.# #...# #...# #...#
N #...# ##..# #.#.# #.#.# #..## #...# #...#
O .###. #...# #...# #...# #...# #...# .###.
P ###. #..# #..# ###. #... #... #...
Q .###. #...# #...# #...# #.#.# #..#. .##.#
R ###. #..# #..# ###. #.#. #..# #..#
S .### #... #... .##. ...# ...# ###.
T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
U #..# #..# #..# #..# #..# #..# .##.
V #...# #...# #...# .#.#. .#.#. .#.#. ..#..
W #...# #...# #...# #.#.# #.#.# ##.## #...#
X #...# #...# .#.#. ..#.. .#.#. #...# #...#
Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
Z #### ...# ...# ..#. .#.. #... ####
0 .##. #..# #..# #..# #..# #..# .##.
1 .# ## .# .# .# .# .#
2 .##. #..# ...# ..#. .#.. #... ####
3 ###. ...# ...# .##. ...# ...# ###.
4 #..# #..# #..# #### ...# ...# ...#
5 #### #... #... ###. ...# ...# ###.
6 .##. #... #... ###. #..# #..# .##.
7 #### ...# ...# ..#. ..#. .#.. .#..
8 .##. #..# #..# .##. #..# #..# .##.
9 .##. #..# #..# .### ...# ...# .##.
' # # . . . . .
`;
  // condensed: the sans letters held to 4 px (M W V X 5), for long names
  const COND = `
A .##. #..# #..# #### #..# #..# #..#
C .### #... #... #... #... #... .###
G .### #... #... #.## #..# #..# .###
I ### .#. .#. .#. .#. .#. ###
M #...# ##.## #.#.# #.#.# #...# #...# #...#
N #..# ##.# ##.# #.## #.## #..# #..#
O .##. #..# #..# #..# #..# #..# .##.
Q .##. #..# #..# #..# #..# #.#. .#.#
T ### .#. .#. .#. .#. .#. .#.
V #...# #...# #...# .#.#. .#.#. .#.#. ..#..
X #...# #...# .#.#. ..#.. .#.#. #...# #...#
Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
0 .##. #..# #..# #.## ##.# #..# .##.
1 .#. ##. .#. .#. .#. .#. ###
`;
  const BLACK = `
A ..#.. .###. ##.## ##.## ##### ##.## ##.##
B ####. ##.## ##.## ####. ##.## ##.## ####.
C .#### ##... ##... ##... ##... ##... .####
D ####. ##.## ##.## ##.## ##.## ##.## ####.
E ##### ##... ##... ####. ##... ##... #####
F ##### ##... ##... ####. ##... ##... ##...
G .#### ##... ##... ##.## ##.## ##.## .####
H ##.## ##.## ##.## ##### ##.## ##.## ##.##
I ## ## ## ## ## ## ##
J ...## ...## ...## ...## ...## ##.## .###.
K ##.## ##.## ####. ###.. ####. ##.## ##.##
L ##... ##... ##... ##... ##... ##... #####
M ##...## ###.### ####### ##.#.## ##...## ##...## ##...##
N ##..## ###.## ###.## ###### ##.### ##.### ##..##
O .####. ##..## ##..## ##..## ##..## ##..## .####.
P ####. ##.## ##.## ####. ##... ##... ##...
Q .####. ##..## ##..## ##..## ##.### ##..## .###.#
R ####. ##.## ##.## ####. ##.## ##.## ##.##
S .#### ##... ##... .###. ...## ...## ####.
T ###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##..
U ##.## ##.## ##.## ##.## ##.## ##.## .###.
V ##.## ##.## ##.## ##.## ##.## .###. ..#..
W ##...## ##...## ##...## ##.#.## ####### ###.### ##...##
X ##..## ##..## .####. ..##.. .####. ##..## ##..##
Y ##..## ##..## ##..## .####. ..##.. ..##.. ..##..
Z ##### ...## ...## ..##. .##.. ##... #####
0 .###. ##.## ##.## ##.## ##.## ##.## .###.
1 .## ### .## .## .## .## .##
2 .###. ##.## ...## ..##. .##.. ##... #####
3 ####. ...## ...## .###. ...## ...## ####.
4 ##.## ##.## ##.## ##### ...## ...## ...##
5 ##### ##... ##... ####. ...## ...## ####.
6 .###. ##... ##... ####. ##.## ##.## .###.
7 ##### ...## ...## ..##. ..##. .##.. .##..
8 .###. ##.## ##.## .###. ##.## ##.## .###.
9 .###. ##.## ##.## .#### ...## ...## .###.
. .. .. .. .. .. ## ##
, .. .. .. .. ## ## #.
' ## ## #. .. .. .. ..
! ## ## ## ## ## .. ##
: .. ## ## .. ## ## ..
- .. .. .. #### .. .. ..
`;
  // typewriter: the pixel face with slab serifs on the plain-stemmed letters
  const MONO = `
B ####. .#..# .#..# .###. .#..# .#..# ####.
D ####. .#..# .#..# .#..# .#..# .#..# ####.
E ##### .#..# .#... .###. .#... .#..# #####
F ##### .#..# .#... .###. .#... .#... ###..
J ..### ...#. ...#. ...#. ...#. #..#. .##..
L ###.. .#... .#... .#... .#... .#..# #####
P ####. .#..# .#..# .###. .#... .#... ###..
R ####. .#..# .#..# .###. .#.#. .#..# ###.#
T ##### #.#.# ..#.. ..#.. ..#.. ..#.. .###.
1 ..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.
`;
  function parseArt(src) {
    const m = {};
    for (const line of src.split('\n')) {
      if (!line.trim()) continue;
      const k = line[0], rows = line.slice(1).trim().split(/\s+/), w = Math.max(...rows.map((r) => r.length));
      m[k] = { w, r: rows.map((r) => { let v = 0; for (let i = 0; i < w; i++) v = (v << 1) | (r[i] === '#' ? 1 : 0); return v; }) };
    }
    return m;
  }
  // a glyph table built from an n-bit-wide bitmap table (F or F3), optionally trimmed to its ink
  function fromBits(tab, n, trim, xform) {
    const m = {};
    for (const k in tab) {
      let r = tab[k].slice(), w = n;
      if (xform) { r = r.map(xform); w = n + 1; }
      if (trim && k !== ' ') {
        let lo = w, hi = -1;
        r.forEach((v) => { for (let b = 0; b < w; b++) if (v & (1 << (w - 1 - b))) { lo = Math.min(lo, b); hi = Math.max(hi, b); } });
        if (hi >= 0) { r = r.map((v) => v >> (w - 1 - hi)); w = hi - lo + 1; }
      }
      m[k] = { w, r };
    }
    return m;
  }
  const PUNCT = '.,!?\'-:&/$#"()+*%=<>~[]_';
  // proportional face: its own art, punctuation from the pixel face trimmed to its ink, a narrow space
  function propFace(art, base, spaceW, punct) {
    const m = Object.assign({}, base);
    for (const ch of PUNCT) if (punct[ch]) m[ch] = punct[ch];
    Object.assign(m, art);
    m[' '] = { w: spaceW, r: [0, 0, 0, 0, 0, 0, 0] };
    return m;
  }
  const PT = fromBits(F, 5, true), PTB = fromBits(F, 5, true, (v) => (v << 1) | v);
  const sansArt = parseArt(SANS);
  const G = {
    pixel: fromBits(F, 5, false),
    // 3x5, letters fixed at 3 wide; a 2 px space and narrow . , : ! ' so short boxes hold more
    small: Object.assign(fromBits(F3, 3, false), fromBits({ '.': F3['.'], ',': F3[','], ':': F3[':'], '!': F3['!'], "'": F3["'"] }, 3, true), { ' ': { w: 2, r: [0, 0, 0, 0, 0] } }),
    bold: fromBits(F, 5, false, (v) => (v << 1) | v),
    serif: propFace(parseArt(SERIF), {}, 3, PT),
    sans: propFace(sansArt, {}, 2, PT),
    condensed: propFace(parseArt(COND), sansArt, 2, PT),
    black: propFace(parseArt(BLACK), {}, 2, PTB),
    mono: Object.assign(fromBits(F, 5, false), parseArt(MONO)),
    italic: Object.assign({}, PT, { ' ': { w: 3, r: [0, 0, 0, 0, 0, 0, 0] } }),
  };
  G.tall = G.pixel;
  // face: glyphs, rows drawn (row map; tall doubles some), letter gap, slant (pixels each row is
  // pushed right, for italic), mono (fixed cell width) and the faces to try if it doesn't fit
  const FACES = {
    pixel: { g: G.pixel, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, mono: 5, alt: [] },
    small: { g: G.small, rows: [0, 1, 2, 3, 4], gap: 1, alt: [] },
    tall: { g: G.tall, rows: [0, 1, 1, 2, 3, 3, 4, 5, 5, 6], gap: 1, mono: 5, alt: ['pixel'] },
    bold: { g: G.bold, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, mono: 6, alt: ['pixel'] },
    serif: { g: G.serif, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, alt: [] },
    italic: { g: G.italic, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, slant: [1, 1, 1, 1, 0, 0, 0], alt: [] },
    sans: { g: G.sans, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, alt: [] },
    black: { g: G.black, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, alt: [] },
    mono: { g: G.mono, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, mono: 5, alt: ['pixel'] },
    condensed: { g: G.condensed, rows: [0, 1, 2, 3, 4, 5, 6], gap: 1, alt: [] },
  };
  Y.SIGN_FACES = Object.keys(FACES);
  Y.SIGN_FACE_DEFS = FACES; // for tools/fontsheet.js
  Y.SIGN_FACE_INFO = Y.SIGN_FACES.map((f) => ({ face: f, h: FACES[f].rows.length }));
  // pick a face for a sign from its text, so every shop keeps its own lettering
  Y.faceFor = function (s, list) {
    list = list || ['serif', 'italic', 'sans', 'black', 'mono', 'tall', 'bold', 'pixel'];
    let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return list[h % list.length];
  };
  function glyph(F_, ch) {
    return F_.g[ch] || F_.g[ch.toUpperCase()] || F_.g['?'] || G.pixel['?'];
  }
  // width and height of s in face at 1x
  function measure(s, face) {
    const F_ = FACES[face];
    let w = 0;
    for (const ch of s) w += (F_.mono || glyph(F_, ch).w) + F_.gap;
    return { w: Math.max(1, w - F_.gap + (F_.slant ? F_.slant[0] : 0)), h: F_.rows.length };
  }
  Y.signMeasure = (s, face) => measure(String(s), face || 'pixel');
  const signCache = new Map();
  function glyphs(s, face, k, col) {
    const key = face + '|' + k + '|' + col + '|' + s;
    let c = signCache.get(key);
    if (c) return c;
    if (signCache.size > 1500) signCache.clear();
    const F_ = FACES[face], m = measure(s, face);
    c = Y.mkCanvas(m.w * k, m.h * k);
    const g = c.getContext('2d');
    g.fillStyle = col;
    let x = 0;
    for (const ch of s) {
      const gl = glyph(F_, ch), cw = F_.mono || gl.w, ox = x + ((cw - gl.w) >> 1);
      F_.rows.forEach((r, yy) => {
        const row = gl.r[r]; if (!row) return;
        const sx = ox + (F_.slant ? F_.slant[yy] : 0);
        for (let b = 0; b < gl.w; b++) {
          if (!(row & (1 << (gl.w - 1 - b)))) continue;
          let e = b; while (e + 1 < gl.w && (row & (1 << (gl.w - 2 - e)))) e++; // run of ink
          g.fillRect((sx + b) * k, yy * k, (e - b + 1) * k, k); b = e;
        }
      });
      x += cw + F_.gap;
    }
    signCache.set(key, c);
    return c;
  }
  // Work out how s is lettered in a box (aw x ah after padding): the requested face at the
  // largest whole scale its max allows, then 1x, then its plainer alternates, then condensed,
  // then two lines, then the 3x5 small face; then all that again using the whole box without
  // padding (tight). Returns null if nothing fits.
  const planCache = new Map();
  function plan(s, face, aw, ah, ah2, max, wrap, bw, bh) {
    const key = s + '|' + face + '|' + aw + '|' + ah + '|' + ah2 + '|' + max + '|' + wrap + '|' + bw + '|' + bh;
    if (planCache.has(key)) return planCache.get(key);
    if (planCache.size > 3000) planCache.clear();
    let p = null;
    const ok = (f, k) => FACES[f].rows.length * k <= max;
    const one = (f, k) => { if (!ok(f, k)) return null; const m = measure(s, f); return m.w * k <= aw && m.h * k <= ah ? { face: f, k, lines: [s] } : null; };
    const chain = [face].concat(FACES[face].alt, face === 'condensed' ? [] : ['condensed']);
    const kTop = Math.max(1, Math.floor(max / FACES[face].rows.length));
    for (let k = kTop; k >= 1 && !p; k--) p = one(face, k);
    for (const f of chain) { if (p) break; p = one(f, 1); }
    const sp = [...s].map((ch, i) => (ch === ' ' ? i : -1)).filter((i) => i > 0 && i < s.length - 1);
    if (!p && wrap && sp.length) {
      const mid = s.length / 2, cut = sp.reduce((m, i) => (Math.abs(i - mid) < Math.abs(m - mid) ? i : m), sp[0]);
      const L = [s.slice(0, cut), s.slice(cut + 1)];
      for (const f of chain.concat(['small'])) {
        if (!ok(f, 1)) continue;
        const h = FACES[f].rows.length;
        if (2 * h + 1 <= ah2 && L.every((t) => measure(t, f).w <= aw)) { p = { face: f, k: 1, lines: L }; break; }
      }
    }
    if (!p) p = one('small', 1);
    // last resort before overflow: let the lettering use the whole box, padding and all
    if (!p && (aw < bw || ah < bh)) { p = plan(s, face, bw, bh, bh, max, wrap, bw, bh); if (p) p = Object.assign({ tight: true }, p); }
    planCache.set(key, p);
    return p;
  }
  // Draw s fitted inside the box (x, y, w, h). o: face, col, shadow (color), outline (color),
  // max (largest lettering height in px; sets the whole-number scale; default 10, or 5 for small),
  // align ('center' | 'left' | 'right'), pad, padY, wrap (false: never two lines), lower (keep case).
  // Never scales by a fraction. If nothing fits, draws the small face clipped to the box and the
  // audit records it as an overflow.
  Y.signText = function (g, s, x, y, w, h, o) {
    o = o || {};
    s = o.lower ? String(s) : String(s).toUpperCase();
    const asked = FACES[o.face] ? o.face : 'pixel';
    const pad = o.pad == null ? 2 : o.pad, aw = Math.max(1, Math.floor(w - pad * 2));
    const ah = Math.max(1, Math.floor(h - (o.padY == null ? 2 : o.padY * 2))), ah2 = ah; // two lines keep the same top/bottom margin as one
    const max = o.max || (asked === 'small' ? 5 : 10);
    const col = o.col || '#ffffff';
    let p = plan(s, asked, aw, ah, ah2, max, o.wrap !== false, Math.floor(w), Math.floor(h)), over = false;
    if (!p) { p = { face: 'small', k: 1, lines: [s] }; over = true; }
    const F_ = FACES[p.face], k = p.k, lh = F_.rows.length * k;
    const cs = p.lines.map((t) => glyphs(t, p.face, k, col));
    const dh = cs.length * lh + (cs.length - 1) * k, dw = Math.max(...cs.map((c) => c.width));
    const al = o.align || 'center';
    const dy = Math.round(y + (h - dh) / 2);
    let bx = Infinity;
    // audit only: snapshot the box before drawing (device pixels), to find the ink and judge contrast/cover later
    let snap = null;
    if (Y.signAudit && g.getImageData) {
      const T = g.getTransform(), sx0 = Math.floor(T.a * x + T.c * y + T.e) - 2, sy0 = Math.floor(T.b * x + T.d * y + T.f) - 2;
      const sw = Math.ceil(w * Math.abs(T.a)) + 4, sh = Math.ceil(h * Math.abs(T.d)) + 4;
      snap = { x: sx0, y: sy0, w: sw, h: sh, T: [T.a, T.b, T.c, T.d, T.e, T.f], before: g.getImageData(sx0, sy0, sw, sh) };
    }
    if (over) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); }
    const px = p.tight ? 0 : pad;
    cs.forEach((c, i) => {
      const dx = Math.round(al === 'left' ? x + px : al === 'right' ? x + w - px - c.width : x + (w - c.width) / 2), ly = dy + i * (lh + k);
      bx = Math.min(bx, dx);
      if (o.outline || o.shadow) {
        const oc = glyphs(p.lines[i], p.face, k, o.outline || o.shadow);
        if (o.outline) { for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(oc, dx + ox, ly + oy); }
        else g.drawImage(oc, dx + k, ly + k);
      }
      g.drawImage(c, dx, ly);
    });
    if (over) g.restore();
    if (snap) snap.after = g.getImageData(snap.x, snap.y, snap.w, snap.h);
    if (Y.signAudit) Y.signAudit.push({ s, face: p.face, asked, k, lines: cs.length, over, tight: !!p.tight, snap, box: [x, y, w, h], out: [bx, dy, dw, dh], sx: 1, sy: 1, gh: lh, cv: g.canvas, outline: o.outline || o.shadow || null, col });
    return { x: bx, y: dy, w: dw, h: dh };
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
