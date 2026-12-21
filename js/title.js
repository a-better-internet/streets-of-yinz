'use strict';
// Title screen art (D45, D46): Dahntahn under a winter-night grade with its lights
// put back on top, and our own logo: "STREETS OF" on a black steel girder over a
// big gold block "YINZ". Everything is whole-pixel rects; the logo and the light
// masks are built once and cached.
(function (Y) {
  const W = Y.W, H = Y.H;

  // ---------------------------------------------------------------- block letters
  // 6x8 cells, 8 px each: chunky upright block letters (no slant, no brush)
  const CELL = 8;
  const GLYPH = {
    Y: ['##..##', '##..##', '##..##', '.####.', '..##..', '..##..', '..##..', '..##..'],
    I: ['######', '######', '..##..', '..##..', '..##..', '..##..', '######', '######'],
    N: ['##..##', '###.##', '###.##', '######', '##.###', '##.###', '##..##', '##..##'],
    Z: ['######', '######', '....##', '...##.', '..##..', '.##...', '######', '######'],
  };
  const GAP = 8, PAD = 6; // letter gap; room around the face for outline and shadow
  // face bands, top to bottom: pale gold to deep amber (whole-pixel bands, no smoothing)
  const BANDS = ['#fff4b8', '#ffe27a', '#ffd04a', '#ffc028', '#ffb612', '#f0a010', '#dc8a0c', '#c47408', '#a85e06'];

  let LOGO = null; // { c, face, w, h }
  function buildLogo() {
    if (LOGO) return LOGO;
    const word = 'YINZ', gw = 6 * CELL, gh = 8 * CELL;
    const fw = word.length * gw + (word.length - 1) * GAP, w = fw + PAD * 2 + 4, h = gh + PAD * 2 + 4;
    // boolean face mask
    const m = new Uint8Array(w * h);
    for (let k = 0; k < word.length; k++) {
      const G = GLYPH[word[k]], ox = PAD + k * (gw + GAP), oy = PAD;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) if (G[r][c] === '#') {
        for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) m[(oy + r * CELL + y) * w + ox + c * CELL + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[y * w + x] : 0);
    const c = Y.mkCanvas(w, h), g = c.getContext('2d');
    const face = Y.mkCanvas(w, h), fg = face.getContext('2d');
    const px = (ctx, col, x, y) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
    // hard drop shadow (4 px down-right) and a 3 px black outline
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (at(x, y)) continue;
      let near = false;
      for (let dy = -3; dy <= 3 && !near; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.abs(dx) + Math.abs(dy) <= 4 && at(x + dx, y + dy)) { near = true; break; }
      let sh = false;
      for (let dy = 0; dy <= 6 && !sh; dy++) for (let dx = 0; dx <= 6; dx++) if (at(x - dx, y - dy)) { sh = true; break; }
      if (near) px(g, '#0a0806', x, y); else if (sh) px(g, 'rgba(0,0,0,0.55)', x, y);
    }
    // gold face in bands, a light bevel on top/left edges, a dark one on bottom/right
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!at(x, y)) continue;
      const band = BANDS[Math.min(BANDS.length - 1, Math.floor((y - PAD) / (gh / BANDS.length)))];
      let col = band;
      if (!at(x, y - 1) || !at(x - 1, y)) col = '#fffbe0';
      else if (!at(x, y - 2) || !at(x - 2, y)) col = '#fff0a8';
      else if (!at(x, y + 1) || !at(x + 1, y)) col = '#6e3c04';
      else if (!at(x, y + 2) || !at(x + 2, y)) col = '#8e5006';
      px(g, col, x, y); px(fg, '#ffffff', x, y);
    }
    // a rolled-steel seam across every letter, a third of the way down
    const sy = PAD + Math.round(gh * 0.36);
    for (let x = 0; x < w; x++) {
      if (at(x, sy) && at(x - 2, sy) && at(x + 2, sy)) { px(g, '#b8700a', x, sy); px(g, '#fff0a0', x, sy + 1); }
    }
    LOGO = { c, face, w, h };
    return LOGO;
  }

  // a black steel girder: flanges, web, rivets, gold lettering
  let GIRDER = null;
  function buildGirder() {
    if (GIRDER) return GIRDER;
    const w = 188, h = 26, c = Y.mkCanvas(w + 4, h + 4), g = c.getContext('2d');
    const R = (col, x, y, ww, hh) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
    R('rgba(0,0,0,0.55)', 4, 4, w, h); // shadow
    R('#0a0a0c', 0, 0, w, h); // outline
    R('#3c3c44', 1, 1, w - 2, 4); R('#5a5a66', 1, 1, w - 2, 1); R('#26262c', 1, 4, w - 2, 1); // top flange
    R('#16161a', 1, 5, w - 2, h - 10); R('#1e1e24', 1, 5, w - 2, 1); // web
    R('#3c3c44', 1, h - 5, w - 2, 4); R('#5a5a66', 1, h - 5, w - 2, 1); R('#26262c', 1, h - 2, w - 2, 1); // bottom flange
    for (const x of [6, 14, w - 17, w - 9]) for (const y of [9, h - 12]) { R('#7a6420', x, y, 3, 3); R('#ffd860', x, y, 2, 2); R('#3a2a08', x + 2, y + 2, 1, 1); }
    R('#2a2a30', 1, 1, 1, h - 2); R('#2a2a30', w - 2, 1, 1, h - 2);
    Y.textOutline(g, 'STREETS OF', w / 2, 7, '#ffb612', 2, 'center', '#000000');
    GIRDER = { c, w, h };
    return GIRDER;
  }

  // ---------------------------------------------------------------- night city
  // the bright pixels (lit windows, signs, lamps) of each layer, kept to draw over the grade
  const LIGHTS = new WeakMap();
  function lightMask(src, maxY) {
    if (LIGHTS.has(src)) return LIGHTS.get(src);
    const w = src.width, h = Math.min(src.height, maxY || src.height), out = Y.mkCanvas(w, h);
    try {
      const d = src.getContext('2d').getImageData(0, 0, w, h), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        const r = a[i], gg = a[i + 1], b = a[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        // warm or coloured light, or a near-white lamp; grey stone and snow stay dark
        const lit = a[i + 3] > 200 && mx > 170 && (mx - mn > 60 || mx > 235);
        if (!lit) a[i + 3] = 0;
      }
      out.getContext('2d').putImageData(d, 0, 0);
    } catch (e) { /* a tainted canvas can't be read: no lights, just the grade */ }
    LIGHTS.set(src, out);
    return out;
  }

  let STARS = null;
  function stars() {
    if (STARS) return STARS;
    STARS = Y.mkCanvas(W, 120); const g = STARS.getContext('2d'), rnd = Y.rng(1145);
    for (let i = 0; i < 70; i++) { g.fillStyle = rnd() < 0.2 ? '#fff0c8' : '#c8d0ff'; g.globalAlpha = 0.35 + rnd() * 0.5; g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 110), 1, 1); }
    g.globalAlpha = 1;
    return STARS;
  }

  let GRADE = null, LIT = null;
  function grade() {
    if (GRADE) return GRADE;
    GRADE = Y.mkCanvas(W, H); const g = GRADE.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(6,4,24,0.9)'); gr.addColorStop(0.42, 'rgba(18,12,58,0.68)');
    gr.addColorStop(0.75, 'rgba(14,10,44,0.62)'); gr.addColorStop(1, 'rgba(4,3,14,0.86)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    return GRADE;
  }

  function drawCity(ctx, game) {
    const bg = game.bg, cx = Math.round(game.camX);
    bg.draw(ctx, cx, game.frame);
    ctx.drawImage(grade(), 0, 0);
    ctx.drawImage(stars(), 0, 0);
    // lights back on, a touch dimmer than by day so the logo stays the brightest thing; the back
    // layers' lights are cut away wherever the near layer covers them, as in the real draw
    if (!LIT) LIT = Y.mkCanvas(W, H);
    const l = LIT.getContext('2d');
    l.clearRect(0, 0, W, H);
    for (const L of bg.layers) l.drawImage(lightMask(L.c), -Math.round(cx * L.par), L.y || 0);
    if (bg.near) {
      l.globalCompositeOperation = 'destination-out'; l.drawImage(bg.near, cx, 0, W, H, 0, 0, W, H);
      l.globalCompositeOperation = 'source-over';
      // near layer: the buildings only; the street's texture specks would read as confetti
      const m = lightMask(bg.near, Y.BASE_Y + 2); l.drawImage(m, cx, 0, W, m.height, 0, 0, W, m.height);
    }
    ctx.globalAlpha = 0.85; ctx.drawImage(LIT, 0, 0);
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- logo
  let GLINT = null;
  function drawLogo(ctx, t) {
    const L = buildLogo(), Gd = buildGirder();
    const gx = Math.round(W / 2 - Gd.w / 2), lx = Math.round(W / 2 - L.w / 2);
    ctx.drawImage(Gd.c, gx, 14);
    ctx.drawImage(L.c, lx, 42);
    // a glint sweeps across YINZ every 4 s (a slanted bar, clipped to the letter faces)
    const ph = t % 240;
    if (ph < 40) {
      if (!GLINT) GLINT = Y.mkCanvas(L.w, L.h);
      const g = GLINT.getContext('2d');
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, L.w, L.h);
      const x = Math.round(-40 + (L.w + 80) * ph / 40);
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 10, 0); g.lineTo(x - 14, L.h); g.lineTo(x - 24, L.h); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x + 14, 0); g.lineTo(x + 17, 0); g.lineTo(x - 7, L.h); g.lineTo(x - 10, L.h); g.closePath(); g.fill();
      g.globalCompositeOperation = 'destination-in'; g.drawImage(L.face, 0, 0);
      g.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.7; ctx.drawImage(GLINT, lx, 42); ctx.globalAlpha = 1;
    }
    Y.textOutline(ctx, "A PITTSBURGH BEAT 'EM UP", W / 2, 126, '#ffffff', 1, 'center', '#000000');
  }

  Y.Title = { drawCity, drawLogo, buildLogo };
})(window.Y);
