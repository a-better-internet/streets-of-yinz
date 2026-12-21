// slopecheck.js: checks hill stages (D39-D41, SL4). node tools/slopecheck.js [stages]  e.g. 5,7 (1-based)
// For every stage with a slope, steps the camera across each slope run every 30 px and checks:
//   CAMY     the camera's y is a whole number (fighters' feet and the baked ground agree to the pixel)
//   BAND     the near layer's ground was laid at the hill's height: for x every 60 px across the screen, the
//            flat-painted ground column sits exactly y(x) rows lower in the near canvas
//   HOLE     no transparent pixel shows below the HUD (a back layer or the near ran out)
//   SKEW     no layer, near or sky canvas is drawn under anything but a whole-pixel translate (D39, SL2)
//   LEGACY   the stage still uses the old sheared renderer (not converted yet)
// Exit code 1 if anything fails.
const { chromium } = require('playwright');
const path = require('path');
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  const res = await p.evaluate((only) => {
    const out = [], L = Y.STAGE_LIST(), g = Y.game;
    for (let si = 0; si < L.length; si++) {
      const S = L[si]; if (!S.slope || (only && !only.includes(si + 1))) continue;
      g.warpTo(si, -1, true);
      g.enemies.length = 0; g.items.length = 0; g.props.length = 0; g.player.x = -999; g.drawHUD = () => {}; g.bannerT = 0;
      if (!g._u0) { g._u0 = g.update; g.update = function () { this.frame = (this.frame || 0) + 1; }; }
      const bg = g.bg, fails = [], hill = bg.hill;
      if (!hill) { out.push({ si, name: S.name, fails: ['LEGACY: still drawn with the shear'] }); continue; }
      const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270; const c = cv.getContext('2d');
      const canv = new Set([bg.near, bg.sky].concat(bg.layers.map((l) => l.c)));
      const di = c.drawImage.bind(c);
      c.drawImage = function (img, ...a) { if (canv.has(img)) { const T = c.getTransform(); if (T.b || T.c || T.a !== 1 || T.d !== 1 || T.e % 1 || T.f % 1) fails.push('SKEW at camera ' + Math.round(g.camX)); } return di(img, ...a); };
      // anim and fore draws (any image, rect or path) may never shear the scene (SL2)
      const skewed = () => { const T = c.getTransform(); return T.b || T.c; };
      for (const fn of ['fillRect', 'fill', 'stroke']) { const o = c[fn].bind(c); c[fn] = function (...a) { if (skewed()) fails.push('SKEW ' + fn + ' at camera ' + Math.round(g.camX)); return o(...a); }; }
      const di2 = c.drawImage; c.drawImage = function (img, ...a) { if (!canv.has(img) && skewed()) fails.push('SKEW drawImage at camera ' + Math.round(g.camX)); return di2(img, ...a); };
      const band = bg.near.band, nd = bg.near.getContext('2d');
      for (const [x0, x1] of S.slope) {
        for (let cam = Math.max(0, x0 - 480); cam <= x1 + 30; cam += 30) {
          g.camX = cam; g.lock = { x: cam }; c.clearRect(0, 0, 480, 270); g.render(c);
          if (g.camY % 1) fails.push('CAMY ' + g.camY + ' at camera ' + cam);
          { const sy = Math.round(g.camY) - hill.top; if (sy < 0 || sy > bg.near.height - 270) fails.push('CLAMP near source row ' + sy + ' at camera ' + cam); }
          const im = c.getImageData(0, 31, 480, 239).data; let holes = 0;
          for (let i = 3; i < im.length; i += 4) if (im[i] < 255) holes++;
          if (holes) fails.push('HOLE ' + holes + ' px at camera ' + cam);
          if (band) for (let sx = 0; sx < 480; sx += 60) {
            const wx = cam + sx, d = hill.y(wx), rows = 60, r0 = Y.BGU.BASE_Y + 10;
            const A = band.getContext('2d').getImageData(wx, r0, 1, rows).data, B = nd.getImageData(wx, r0 + d - hill.top, 1, rows).data;
            let bad = 0; for (let i = 0; i < A.length; i += 4) if (A[i + 3] === 255 && (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2])) bad++;
            if (bad > rows / 4) fails.push('BAND off at x ' + wx);
          }
        }
      }
      out.push({ si, name: S.name, fails: [...new Set(fails)].slice(0, 12), n: fails.length });
    }
    return out;
  }, only);
  let bad = 0;
  for (const r of res) { console.log(`stage ${r.si + 1} ${r.name}: ${r.fails.length ? 'FAIL' : 'ok'}`); for (const f of r.fails) console.log('  ' + f); if (r.fails.length) bad++; }
  console.log(`failed ${bad}, errors ${errs.length}` + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
