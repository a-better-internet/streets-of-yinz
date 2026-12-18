// fontsheet.js: specimen sheet of every sign face (D37).
//   node tools/fontsheet.js [out.png] [zoom]
// Draws each face at 1x (and a few at 2x) with the alphabet, digits, punctuation and sample shop
// names, through Y.signText, and checks every face has every glyph. Exit code 1 on a missing glyph.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2] || '/tmp/fontsheet.png', Z = +(process.argv[3] || 4);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForTimeout(300);
  const r = await p.evaluate((Z) => {
    const faces = Y.SIGN_FACES, missing = [];
    const need = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?\'-:&/$#"()+*%=<>~ ';
    for (const f of faces) for (const ch of need) {
      const a = Y.signMeasure(ch, f).w, q = Y.signMeasure('?', f).w;
      // a glyph is missing if it falls back to '?' (same width and same pixels)
      const c1 = Y.mkCanvas(20, 12), c2 = Y.mkCanvas(20, 12);
      Y.signText(c1.getContext('2d'), ch, 0, 0, 20, 12, { face: f, pad: 0, padY: 0, wrap: false, max: 12 });
      Y.signText(c2.getContext('2d'), '?', 0, 0, 20, 12, { face: f, pad: 0, padY: 0, wrap: false, max: 12 });
      if (ch !== '?' && a === q && c1.toDataURL() === c2.toDataURL()) missing.push(f + ':' + ch);
    }
    const lines = [];
    const samples = ["SAMMY'S FISH MARKET", 'STRIP COFFEE ROASTERS', 'STEEL CITY OFFICE', 'CHIPPED HAM DELI', 'PIEROGI HAUS', 'BREAD & BISCOTTI', 'FARM FRESH', '3 FER $20'];
    for (const f of faces) {
      lines.push({ t: f.toUpperCase() + '  (' + Y.signMeasure('A', f).h + ' rows)', f: 'small', c: '#9a9aa8' });
      lines.push({ t: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', f });
      lines.push({ t: '0123456789 .,!?\'-:&/$#"()+*%=<>~', f });
      lines.push({ t: samples.slice(0, 3).join('  '), f });
      lines.push({ t: samples.slice(3, 6).join('  '), f });
      lines.push({ t: samples.slice(6).join('  ') + '  MHN OD0Q S5 I1 B8 Taproom', f });
    }
    for (const f of ['serif', 'black', 'italic', 'sans']) lines.push({ t: f.toUpperCase() + ' 2X', f: 'small', c: '#9a9aa8' }, { t: 'BREAD & BISCOTTI 3 FER $20', f, k: 2 });
    const W = 420;
    const lh = (l) => Y.signMeasure('A', l.f).h * (l.k || 1), lg = (l) => (l.f === 'small' ? 2 : 4);
    let H = 4; for (const l of lines) H += lh(l) + lg(l);
    const c = Y.mkCanvas(W, H + 4), g = c.getContext('2d');
    g.fillStyle = '#26262c'; g.fillRect(0, 0, W, H + 4);
    let y = 4;
    for (const l of lines) {
      const h = lh(l);
      const bg = l.c ? null : '#f2ead8';
      if (bg) { g.fillStyle = bg; g.fillRect(2, y - 1, W - 4, h + 2); }
      Y.signText(g, l.t, 4, y, W - 8, h, { face: l.f, col: l.c || '#1a1a22', align: 'left', pad: 0, padY: 0, wrap: false, max: h });
      y += h + lg(l);
    }
    const big = Y.mkCanvas(W * Z, c.height * Z), bg2 = big.getContext('2d');
    bg2.imageSmoothingEnabled = false; bg2.drawImage(c, 0, 0, W * Z, c.height * Z);
    return { missing, png: big.toDataURL('image/png') };
  }, Z);
  fs.writeFileSync(out, Buffer.from(r.png.split(',')[1], 'base64'));
  console.log('wrote ' + out + '; missing glyphs: ' + (r.missing.length ? r.missing.join(' ') : 'none') + '; errors: ' + errs.length + (errs.length ? ' ' + errs[0] : ''));
  await b.close();
  process.exit(r.missing.length || errs.length ? 1 : 0);
})();
