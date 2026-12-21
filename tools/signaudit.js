// signaudit.js: find unreadable or sloppy sign lettering before it ships.
//   node tools/signaudit.js [outDir] [stages]     e.g.  node tools/signaudit.js /tmp/signs 1,2
// Builds every stage's background with Y.signAudit on, records every Y.signText call, and flags:
//   SQUEEZE  text scaled by a fraction (drops or doubles pixel columns)
//   OVERFLOW nothing fit, so the 3x5 face was drawn clipped to the box (shorten the words or grow the box)
//   TINY     lettering under 5 px tall
//   SPILL    lettering outside its box
//   OVERLAP  two signs' lettering on top of each other in the same layer
//   COVERED  other art drawn later paints over part of the lettering (awning, pole, lamp, another sign)
//   FAINT    lettering too close in brightness to the board behind it, when drawn or in the finished
//            picture (a wash or fade drawn later counts); "barely drawn" = almost no visible ink
//   TIGHT    nothing fit with padding, so the letters touch the box edge
//   HIDDEN   on the finished screen (all layers, fore and grade composited, sign centred) art from
//            another layer hides the lettering, e.g. a nearer rack in front of a back-wall stencil
//            (tried with the sign at 50%, 20% and 80% across; it must be fully readable at one)
//   OFFSCREEN a layer sign the camera never brings fully on screen
//   TRANSFORM the lettering was drawn under a scale, skew, mirror or half-pixel shift
// Pixel checks compare snapshots that signText takes of its box (only while auditing).
// ALL=1 lists every sign with its contrast, flagged or not.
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
  if (process.env.ALL) await p.evaluate(() => { window.__ALL = true; }); // ALL=1 lists every sign with its contrast
  let total = 0;
  for (let si = 0; si < n; si++) {
    if (only && !only.includes(si + 1)) continue;
    const r = await p.evaluate((si) => {
      const S = Y.STAGE_LIST()[si], recs = [];
      const crop = (cv, a) => {
        const [ox, oy, w, h] = a.out, pad = 3, P = a.snap; // crop in canvas pixels (a hill near canvas is drawn translated)
        const x = P ? P.x + 2 + Math.round(ox - a.box[0]) : ox, y = P ? P.y + 2 + Math.round(oy - a.box[1]) : oy;
        const c = Y.mkCanvas(w + pad * 2, h + pad * 2);
        c.getContext('2d').drawImage(cv, x - pad, y - pad, w + pad * 2, h + pad * 2, 0, 0, w + pad * 2, h + pad * 2);
        return c;
      };
      // 1) static layers: build the background and crop from the finished layer canvases
      Y.signAudit = [];
      const bg1 = Y.makeBackground(S.theme, S.slope);
      const stat = Y.signAudit; Y.signAudit = null;
      stat.forEach((a) => { a.where = 'layer'; if (a.snap) a.snap.fin = a.cv.getContext('2d').getImageData(a.snap.x, a.snap.y, a.snap.w, a.snap.h); recs.push(a); });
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
          seen.add(key); a.where = 'frame@' + x; if (a.snap) a.snap.fin = a.cv.getContext('2d').getImageData(a.snap.x, a.snap.y, a.snap.w, a.snap.h); recs.push(a); crops.set(a, crop(a.cv, a));
        }
      }
      // 3) what the player sees: with the sign at the middle, left or right of the screen, render the whole frame (every layer,
      // near, anim, fore, grade, slope shear), then render it again with the sign's ink painted magenta in
      // its layer. Ink pixels that do not change the screen are hidden by art in front (HIDDEN).
      const layIdx = (cv) => (cv === bg1.near ? -1 : bg1.layers.findIndex((L) => L.c === cv));
      const camTop = Math.max(0, ...(S.areas || [{ camMax: len - 480 }]).map((A) => A.camMax));
      const sc = screen.getContext('2d'), same = g.bg.layers.length === bg1.layers.length;
      const shot = () => { g.render(sc); return sc.getImageData(0, 0, 480, 270).data; };
      if (same) for (const a of stat) {
        const li = layIdx(a.cv); if (li < -1 || !a.snap || !a.snap.fin) continue;
        const L = li < 0 ? { par: 1, y: 0, c: g.bg.near } : g.bg.layers[li], P = a.snap;
        const [ox, , ow] = a.out, par = L.par || 0.0001;
        const B = P.before.data, A = P.after.data, lg = L.c.getContext('2d');
        const mask = []; for (let q = 0; q < B.length / 4; q++) { const i = q * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 6) mask.push(q); }
        if (mask.length < 4) continue;
        // try the sign at the left, middle and right of the screen; it must be fully readable at one of them
        for (const fx of [0.5, 0.2, 0.8]) {
          let cam = Math.round((ox + ow / 2 - 480 * fx) / par);
          cam = Math.max(0, Math.min(camTop, cam));
          const lx = Math.round(cam * L.par);
          if (P.x - lx < 0 || P.x - lx + P.w > 480) continue;
          g.camX = cam; g.lock = { x: cam };
          const s0 = shot(), keep = lg.getImageData(P.x, P.y, P.w, P.h), mk = lg.getImageData(P.x, P.y, P.w, P.h);
          for (const q of mask) { mk.data[q * 4] = 255; mk.data[q * 4 + 1] = 0; mk.data[q * 4 + 2] = 255; mk.data[q * 4 + 3] = 255; }
          lg.putImageData(mk, P.x, P.y); const s1 = shot(); lg.putImageData(keep, P.x, P.y);
          let ch = 0; for (let i = 31 * 480 * 4; i < s0.length; i += 4) /* under the HUD doesn't count (SL3) */ if (Math.abs(s0[i] - s1[i]) + Math.abs(s0[i + 1] - s1[i + 1]) + Math.abs(s0[i + 2] - s1[i + 2]) > 40) ch++;
          const hid = Math.max(0, 1 - ch / mask.length);
          if (a.hid == null || hid < a.hid) { a.hid = hid; a.scrCam = cam; }
          if (hid <= 0.1) break;
        }
        if (a.hid == null) a.offscreen = true;
      }
      // checks
      const flagged = [];
      for (const a of recs) {
        const f = [];
        if (a.sx !== 1 || a.sy !== 1) f.push('SQUEEZE x' + a.sx.toFixed(2) + ' y' + a.sy.toFixed(2));
        if (a.over) f.push('OVERFLOW');
        if (a.out[3] < 5) f.push('TINY ' + a.out[3] + 'px');
        const [bx, by, bw, bh] = a.box, [ox, oy, ow, oh] = a.out;
        if (ox < bx - 1 || oy < by - 1 || ox + ow > bx + bw + 1 || oy + oh > by + bh + 1) f.push('SPILL');
        // pixel checks: ink = pixels the lettering changed; COVERED = ink later painted over by other
        // art; FAINT = lettering too close in brightness to the board right behind it
        const P = a.snap;
        if (P && P.fin) {
          const B = P.before.data, A = P.after.data, Fn = P.fin.data, N = B.length / 4;
          const d = (X, Z2, i) => Math.abs(X[i] - Z2[i]) + Math.abs(X[i + 1] - Z2[i + 1]) + Math.abs(X[i + 2] - Z2[i + 2]);
          const L = (X, i) => 0.299 * X[i] + 0.587 * X[i + 1] + 0.114 * X[i + 2];
          const ink = [], rest = [];
          const inOut2 = (i) => { const q = i / 4, xx = q % P.w + P.x, yy = Math.floor(q / P.w) + P.y; const dx0 = P.x + 2 + (a.out[0] - a.box[0]), dy0 = P.y + 2 + (a.out[1] - a.box[1]); return xx >= dx0 && xx < dx0 + a.out[2] && yy >= dy0 && yy < dy0 + a.out[3]; };
          for (let q = 0; q < N; q++) { const i = q * 4; (d(A, B, i) > 6 ? ink : rest).push(i); }
          const area = Math.max(1, a.out[2] * a.out[3]);
          if (ink.length < Math.max(4, area * 0.08)) f.push('FAINT (barely drawn)');
          else {
            const med = (arr) => { const v = arr.slice().sort((m, n) => m - n); return v.length ? v[v.length >> 1] : 0; };
            const drift = med(rest.map((i) => d(Fn, A, i))); // whole-scene change (color grade, glow) to ignore
            const cov = ink.filter((i) => d(Fn, A, i) - drift > 60 && d(Fn, A, i) > 0.5 * d(A, B, i)).length / ink.length;
            if (cov > 0.06) f.push('COVERED ' + Math.round(cov * 100) + '%');
            // contrast when drawn, and again in the finished picture (a wash or fade drawn later can sink it)
            const con0 = Math.abs(med(ink.map((i) => L(A, i))) - med(ink.map((i) => L(B, i))));
            // board = unpainted pixels between the letters (inside the lettering's own rect)
            const inOut = (i) => { const q = i / 4, xx = q % P.w + P.x, yy = Math.floor(q / P.w) + P.y; const dx0 = P.x + 2 + (a.out[0] - a.box[0]), dy0 = P.y + 2 + (a.out[1] - a.box[1]); return xx >= dx0 && xx < dx0 + a.out[2] && yy >= dy0 && yy < dy0 + a.out[3]; };
            const board = rest.filter(inOut);
            const con1 = board.length > 6 ? Math.abs(med(ink.map((i) => L(Fn, i))) - med(board.map((i) => L(Fn, i)))) : con0;
            const con = Math.min(con0, con1);
            a.contrast = Math.round(con);
            if (con < 45) f.push('FAINT ' + Math.round(con));
          }
          if (a.offscreen) f.push('OFFSCREEN (the camera never brings it fully on screen)');
          if (a.hid > 0.1) f.push('HIDDEN ' + Math.round(a.hid * 100) + '% on screen at camera ' + a.scrCam);
          const [ta, tb, tc, td, te, tf] = P.T;
          if (tb || tc || ta !== 1 || td !== 1 || te % 1 || tf % 1) f.push('TRANSFORM ' + P.T.map((v) => +v.toFixed(2)).join(','));
        }
        if (a.tight) f.push('TIGHT');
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
        const c = crops.get(a), z = c.width * Z <= colW - 12 ? Z : c.width * 2 <= colW - 12 ? 2 : 1, w = c.width * z, h = c.height * z + 10;
        if (x + Math.min(w, colW - 12) > colW - 6) { x = 6; y += rowH + 6; rowH = 0; }
        const pos = { a, c, z, x, y, w: Math.min(w, colW - 12), h }; x += pos.w + 8; rowH = Math.max(rowH, h); return pos;
      });
      const sheet = Y.mkCanvas(colW, y + rowH + 8), sg = sheet.getContext('2d');
      sg.imageSmoothingEnabled = false; sg.fillStyle = '#202024'; sg.fillRect(0, 0, sheet.width, sheet.height);
      Y.text(sg, 'STAGE ' + (si + 1) + ' ' + S.name + '  SIGNS ' + recs.length + '  FLAGGED ' + recs.filter((a) => a.flags.length).length, 6, 5, '#ffffff', 1);
      for (const q of placed) {
        sg.drawImage(q.c, 0, 0, q.c.width, q.c.height, q.x, q.y, q.c.width * q.z, q.c.height * q.z);
        if (q.a.flags.length) { sg.strokeStyle = '#ff3030'; sg.lineWidth = 2; sg.strokeRect(q.x - 1, q.y - 1, Math.min(q.c.width * q.z, q.w) + 2, q.c.height * q.z + 2); }
        Y.signText(sg, (q.a.flags.length ? '! ' : '') + q.a.s.slice(0, 40), q.x, q.y + q.c.height * q.z + 1, q.w, 8, { face: 'small', col: q.a.flags.length ? '#ff8080' : '#9a9aa8', align: 'left', pad: 0, padY: 0 });
      }
      return {
        name: S.name, n: recs.length, png: sheet.toDataURL('image/png'),
        flags: recs.filter((a) => a.flags.length || window.__ALL).map((a) => `"${a.s}" [${a.asked}->${a.face}${a.k > 1 ? ' x' + a.k : ''}${a.lines > 1 ? ' 2 lines' : ''}] box ${a.box.map(Math.round).join(',')} ${a.where}: ${a.flags.join('; ')}${a.contrast != null ? ' (contrast ' + a.contrast + ')' : ''}`),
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
