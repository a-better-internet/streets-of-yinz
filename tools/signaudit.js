// signaudit.js: find unreadable or sloppy sign lettering before it ships.
//   node tools/signaudit.js [outDir] [stages]     e.g.  node tools/signaudit.js /tmp/signs 1,2
// Builds every stage's background with Y.signAudit on, records every Y.signText call, and flags:
//   SQUEEZE  text scaled by a fraction (drops or doubles pixel columns)
//   VECTOR   a browser-font face (rasterized small, it comes out ragged)
//   TINY     lettering under 5 px tall
//   SPILL    lettering outside its box
//   OVERLAP  two signs' lettering on top of each other in the same layer
// It also walks the camera through each stage so signs drawn every frame (anim/near/fore) are seen.
// Writes <outDir>/signs-<stage>.png: every sign cropped from what is drawn, at 3x, flagged ones in red.
// Prints one line per flag and a total; exit code 1 if anything is flagged. Stage numbers are 1-based.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const outDir = process.argv[2] || '/tmp/signaudit';
const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForTimeout(400);
  const n = await p.evaluate(() => Y.STAGE_LIST().length);
  let total = 0;
  for (let si = 0; si < n; si++) {
    if (only && !only.includes(si + 1)) continue;
    const r = await p.evaluate((si) => {
      const VEC = ['serif', 'italic', 'sans', 'black', 'mono'];
      const S = Y.STAGE_LIST()[si], recs = [];
      const crop = (cv, a) => {
        const [x, y, w, h] = a.out, pad = 3;
        const c = Y.mkCanvas(w + pad * 2, h + pad * 2);
        c.getContext('2d').drawImage(cv, x - pad, y - pad, w + pad * 2, h + pad * 2, 0, 0, w + pad * 2, h + pad * 2);
        return c;
      };
      // 1) static layers: build the background and crop from the finished layer canvases
      Y.signAudit = [];
      Y.makeBackground(S.theme);
      const stat = Y.signAudit; Y.signAudit = null;
      stat.forEach((a) => { a.where = 'layer'; recs.push(a); });
      const crops = new Map(stat.map((a) => [a, crop(a.cv, a)]));
      // 2) per-frame signs: walk the camera, draw a frame, crop from the screen
      const g = Y.game; g.warpTo(si, -1, true);
      g.enemies.length = 0; g.items.length = 0; g.props.length = 0; g.player.x = -999; g.drawHUD = () => {}; g.bannerT = 0; if (!g._u0) { g._u0 = g.update; g.update = function () { this.frame = (this.frame || 0) + 1; }; }
      const seen = new Set(), len = S.length || 3000;
      const screen = document.querySelector('canvas');
      for (let x = 0; x < len; x += 240) {
        g.camX = x; g.lock = { x }; Y.signAudit = [];
        g.render(screen.getContext('2d'));
        const fr = Y.signAudit; Y.signAudit = null;
        for (const a of fr) {
          if (a.cv === stat[0]?.cv) continue;
          const key = a.s + '|' + Math.round(a.box[0] + x) + '|' + Math.round(a.box[1]);
          if (seen.has(key) || a.out[0] < 0 || a.out[0] + a.out[2] > 480) continue;
          seen.add(key); a.where = 'frame@' + x; recs.push(a); crops.set(a, crop(a.cv, a));
        }
      }
      // checks
      const flagged = [];
      for (const a of recs) {
        const f = [];
        const squeeze = VEC.includes(a.face) ? (a.sx < ({ serif: 0.92, italic: 0.95, sans: 0.8, black: 0.78, mono: 0.86 }[a.face]) - 1e-9) : a.sx < 1 - 1e-9;
        if (squeeze || a.sy < 1 - 1e-9) f.push('SQUEEZE x' + a.sx.toFixed(2) + (a.sy < 1 ? ' y' + a.sy.toFixed(2) : ''));
        if (VEC.includes(a.face)) f.push('VECTOR ' + a.face);
        if (a.out[3] < 5) f.push('TINY ' + a.out[3] + 'px');
        const [bx, by, bw, bh] = a.box, [ox, oy, ow, oh] = a.out;
        if (ox < bx - 1 || oy < by - 1 || ox + ow > bx + bw + 1 || oy + oh > by + bh + 1) f.push('SPILL');
        a.flags = f;
      }
      for (let i = 0; i < recs.length; i++) for (let j = i + 1; j < recs.length; j++) {
        const A = recs[i], B = recs[j];
        if (A.cv !== B.cv || A.where !== B.where) continue;
        const [ax, ay, aw, ah] = A.out, [bx, by, bw, bh] = B.out;
        const ix = Math.min(ax + aw, bx + bw) - Math.max(ax, bx), iy = Math.min(ay + ah, by + bh) - Math.max(ay, by);
        if (ix > 1 && iy > 1 && !(A.s === B.s && ax === bx && ay === by)) { A.flags.push('OVERLAP "' + B.s + '"'); B.flags.push('OVERLAP "' + A.s + '"'); }
      }
      // contact sheet
      const Z = 3, colW = 480, rows = [];
      let x = 6, y = 18, rowH = 0;
      const placed = recs.map((a) => {
        const c = crops.get(a), w = c.width * Z, h = c.height * Z + 10;
        if (x + Math.min(w, colW - 12) > colW - 6) { x = 6; y += rowH + 6; rowH = 0; }
        const pos = { a, c, x, y, w: Math.min(w, colW - 12), h }; x += pos.w + 8; rowH = Math.max(rowH, h); return pos;
      });
      const sheet = Y.mkCanvas(colW, y + rowH + 8), sg = sheet.getContext('2d');
      sg.imageSmoothingEnabled = false; sg.fillStyle = '#202024'; sg.fillRect(0, 0, sheet.width, sheet.height);
      Y.text(sg, 'STAGE ' + (si + 1) + ' ' + S.name + '  SIGNS ' + recs.length + '  FLAGGED ' + recs.filter((a) => a.flags.length).length, 6, 5, '#ffffff', 1);
      for (const q of placed) {
        sg.drawImage(q.c, 0, 0, q.c.width, q.c.height, q.x, q.y, q.c.width * Z, q.c.height * Z);
        if (q.a.flags.length) { sg.strokeStyle = '#ff3030'; sg.lineWidth = 2; sg.strokeRect(q.x - 1, q.y - 1, Math.min(q.c.width * Z, q.w) + 2, q.c.height * Z + 2); }
        Y.signText(sg, (q.a.flags.length ? '! ' : '') + q.a.s.slice(0, 40), q.x, q.y + q.c.height * Z + 1, q.w, 8, { face: 'small', col: q.a.flags.length ? '#ff8080' : '#9a9aa8', align: 'left', pad: 0, padY: 0 });
      }
      return {
        name: S.name, n: recs.length, png: sheet.toDataURL('image/png'),
        flags: recs.filter((a) => a.flags.length).map((a) => `"${a.s}" [${a.asked}->${a.face}] box ${a.box.map(Math.round).join(',')} ${a.where}: ${a.flags.join('; ')}`),
      };
    }, si);
    fs.writeFileSync(path.join(outDir, `signs-${si + 1}.png`), Buffer.from(r.png.split(',')[1], 'base64'));
    console.log(`stage ${si + 1} ${r.name}: ${r.n} signs, ${r.flags.length} flagged`);
    for (const f of r.flags) console.log('  ' + f);
    total += r.flags.length;
  }
  console.log(`flagged ${total}, errors ${errs.length}` + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  process.exit(total || errs.length ? 1 : 0);
})();
