// Controller and title probe (Round 11: GP1-GP9, TS2). Stubs navigator.getGamepads
// with fake pads, stops the rAF loop and steps the game by hand, so every check is
// deterministic. Usage: node tools/padprobe.js [outDir]
// Prints one line per check and "failed N, errors N".
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const outDir = process.argv[2] || null;

// runs in the page before any game script
function stub(mode) {
  window.__pads = [];
  if (mode === 'none') { try { delete Navigator.prototype.getGamepads; } catch (e) { /* */ } Object.defineProperty(navigator, 'getGamepads', { value: undefined, configurable: true }); }
  else if (mode === 'throw') Object.defineProperty(navigator, 'getGamepads', { value: () => { throw new Error('blocked by permissions policy'); }, configurable: true });
  else Object.defineProperty(navigator, 'getGamepads', { value: () => window.__pads.slice(), configurable: true });
  window.requestAnimationFrame = () => 0; // the probe steps the game itself
  window.__mk = (index, o) => {
    const p = { index, id: o.id || ('Probe pad ' + index), connected: true, mapping: o.mapping == null ? 'standard' : o.mapping,
      axes: (o.axes || [0, 0, 0, 0]).slice(), buttons: [] };
    for (let i = 0; i < (o.nb || 17); i++) p.buttons.push({ pressed: false, value: 0 });
    window.__pads[index] = p;
    return p;
  };
  window.__btn = (index, b, on) => { const x = window.__pads[index].buttons[b]; x.pressed = on; x.value = on ? 1 : 0; };
  window.__ax = (index, a, v) => { window.__pads[index].axes[a] = v; };
  window.__step = (n) => { for (let i = 0; i < (n || 1); i++) { Y.Input.update(); Y.game.update(); } };
  window.__tap = (index, b) => { window.__btn(index, b, true); window.__step(1); window.__btn(index, b, false); window.__step(1); };
}

(async () => {
  const browser = await chromium.launch();
  let failed = 0, errors = 0;
  const ok = (id, cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + id + '  ' + msg); if (!cond) failed++; };
  async function open(mode, ctx) {
    const page = await (ctx || browser).newPage({ viewport: { width: 480, height: 270 } });
    page.on('pageerror', (e) => { errors++; console.log('PAGEERR', e.message); });
    await page.addInitScript(stub, mode || 'pads');
    await page.goto(URL);
    await page.waitForFunction(() => window.Y && Y.game);
    return page;
  }
  const ev = (page, f, a) => page.evaluate(f, a);

  // ------------------------------------------------------------- GP1, GP2
  let page = await open();
  let r = await ev(page, () => {
    const g = Y.game, I = Y.Input, o = {};
    __mk(0, { axes: [-1, 0, 0, 0] }); // phantom: stuck axis, never at rest
    __mk(1, {});
    g.warpTo(0, -1, true); __step(5);
    __tap(0, 7); // even a press doesn't free a stuck axis
    __mk(2, {}); __btn(2, 4, true); __step(20); o.jammedHeld = I.held.special; // a button down from the first poll never counts
    const x0 = g.player.x; __step(40); o.phantomMoved = g.player.x !== x0 || I.held.left;
    __tap(1, 0); __step(30); // count the real pad, let the jump land
    const x1 = g.player.x; __btn(1, 15, true); __step(30); __btn(1, 15, false); o.realMoved = g.player.x > x1 + 10;
    __btn(1, 2, true); __step(1); o.attack = I.held.attack; __btn(1, 2, false); __step(20);
    __tap(1, 9); o.paused = g.state === 'pause';
    __tap(1, 1); o.bResumes = g.state === 'play';
    // GP2: the standard layout
    const held = (b) => { __btn(1, b, true); __step(1); const h = Object.keys(I.held).filter((k) => I.held[k]); __btn(1, b, false); __step(1); return h.sort().join(','); };
    o.map = { 0: held(0), 1: held(1), 2: held(2), 3: held(3), 4: held(4), 5: held(5), 12: held(12), 13: held(13), 14: held(14) };
    __ax(1, 1, -0.9); __step(1); o.stickUp = I.held.up; __ax(1, 1, 0); __step(1);
    const s0 = Y.Sound.on(); __tap(1, 8); o.select = Y.Sound.on() !== s0; __tap(1, 8);
    return o;
  });
  ok('GP1', !r.phantomMoved && !r.jammedHeld && r.realMoved && r.attack && r.paused, 'phantom pad with a stuck axis ignored; real pad in slot 1 moves, attacks, pauses');
  ok('GP2', r.map[0] === 'confirm,jump' && r.map[1] === 'attack,back' && r.map[2] === 'attack,confirm' && r.map[3] === 'special' && r.map[4] === 'special'
    && r.map[5] === 'special' && r.map[12] === 'up' && r.map[13] === 'down' && r.map[14] === 'left' && r.stickUp && r.select && r.bResumes,
  'standard layout ' + JSON.stringify(r.map) + ' stick ' + r.stickUp + ' select ' + r.select);

  // ------------------------------------------------------------- GP3
  r = await ev(page, () => {
    const I = Y.Input, o = {}, dirs = () => ['up', 'down', 'left', 'right'].filter((d) => I.held[d]).join('+');
    __pads.length = 0; for (const k in I.pads) delete I.pads[k];
    // retro pad, d-pad on axes 0/1
    __mk(0, { mapping: '', axes: [0, 0], nb: 12 }); __tap(0, 2);
    o.digital = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [0, 0]].map(([x, y]) => { __ax(0, 0, x); __ax(0, 1, y); __step(1); return dirs(); });
    // retro pad, d-pad as a hat on axis 9, held up on the very first poll
    __pads.length = 0; for (const k in I.pads) delete I.pads[k];
    const ax = [0, 0, 0, 0, 0, 0, 0, 0, 0, -1];
    __mk(0, { mapping: '', axes: ax, nb: 12 }); __tap(0, 2);
    o.firstPoll = dirs(); // held on the very first poll: not yet known as a hat, so nothing moves
    __ax(0, 9, 1.286); __step(1); // released: the neutral value marks it as a hat
    const vals = [-1, -0.714, -0.429, -0.143, 0.143, 0.429, 0.714, 1, 1.286];
    o.hat = vals.map((v) => { __ax(0, 9, v); __step(1); return dirs(); });
    // a 16+ button pad with no standard mapping: buttons 12-15
    __pads.length = 0; for (const k in I.pads) delete I.pads[k];
    __mk(0, { mapping: '', axes: [0, 0], nb: 17 }); __tap(0, 2);
    o.btns = [12, 13, 14, 15].map((b) => { __btn(0, b, true); __step(1); const d = dirs(); __btn(0, b, false); __step(1); return d; });
    return o;
  });
  const EIGHT = ['right', 'down+right', 'down', 'down+left', 'left', 'up+left', 'up', 'up+right', ''];
  const HATX = ['up', 'up+right', 'right', 'down+right', 'down', 'down+left', 'left', 'up+left', ''];
  ok('GP3', JSON.stringify(r.digital) === JSON.stringify(EIGHT) && JSON.stringify(r.hat) === JSON.stringify(HATX) && r.firstPoll === ''
    && r.btns.join(',') === 'up,down,left,right', 'axes ' + r.digital.join(' ') + ' | hat ' + r.hat.join(' ') + ' | first poll "' + r.firstPoll + '" | buttons ' + r.btns.join(' '));

  // ------------------------------------------------------------- GP4
  r = await ev(page, () => {
    const I = Y.Input, g = Y.game, o = {};
    __pads.length = 0; for (const k in I.pads) delete I.pads[k];
    __mk(0, {}); __tap(0, 2);
    __ax(0, 0, 0.2); __step(2); o.low = I.held.right;
    __ax(0, 0, 0.6); __step(1); o.on = I.held.right;
    __ax(0, 0, 0.45); __step(5); o.stay = I.held.right;
    __ax(0, 0, 0.3); __step(1); o.off = !I.held.right;
    __ax(0, 0, 0); __step(1);
    g.toTitle(); __step(40); g.menuI = 0;
    __ax(0, 1, 0.8); __step(12); __ax(0, 1, 0); __step(3); o.steps = g.menuI;
    return o;
  });
  ok('GP4', !r.low && r.on && r.stay && r.off && r.steps === 1, 'deadzone/hysteresis ' + JSON.stringify(r));

  // ------------------------------------------------------------- GP5 (pad)
  r = await ev(page, () => {
    const g = Y.game, o = {};
    g.toTitle(); __step(40); g.menuI = 0;
    __tap(0, 0); o.titleA = g.state === 'story';
    g.toTitle(); __step(40); g.menuI = 1; __tap(0, 0); o.toWarp = g.state === 'warp'; __step(12); __tap(0, 1); o.warpB = g.state === 'title';
    g.warpTo(0, -1, true); __step(5);
    __tap(0, 9); o.pause = g.state === 'pause'; __tap(0, 0); o.pauseA = g.state === 'play';
    __tap(0, 9); g.pauseI = 0; __tap(0, 9); o.pauseStart = g.state === 'play';
    __step(30); __btn(0, 0, true); __step(4); o.playJump = g.player.z > 0 || g.player.state === 'jump'; __btn(0, 0, false); __step(40);
    // CONTINUE?: mashing A as you fall doesn't spend a continue; Start does, at once
    g.state = 'continue'; g.contT = 600; __tap(0, 0); o.contNoMash = g.state === 'continue'; __tap(0, 9); o.contStart = g.state === 'play';
    return o;
  });
  ok('GP5', Object.values(r).every(Boolean), 'pad menus ' + JSON.stringify(r));

  // ------------------------------------------------------------- GP5 (keyboard regression)
  const key = async (k) => { await page.keyboard.down(k); await ev(page, () => __step(1)); await page.keyboard.up(k); await ev(page, () => __step(1)); };
  const st = () => ev(page, () => [Y.game.state, Y.game.pauseI, Y.Sound.on()]);
  const kb = {};
  await ev(page, () => { const g = Y.game; g.toTitle(); __step(40); g.menuI = 0; });
  await key('Enter'); kb.enterTitle = (await st())[0] === 'story';
  await ev(page, () => { const g = Y.game; g.toTitle(); __step(40); g.menuI = 0; });
  await key('KeyJ'); kb.jTitle = (await st())[0] === 'story';
  await ev(page, () => { const g = Y.game; g.warpTo(0, -1, true); __step(5); });
  await key('KeyP'); kb.pPause = (await st())[0] === 'pause';
  await key('Escape'); kb.escResume = (await st())[0] === 'play';
  await key('Enter'); kb.enterPause = (await st())[0] === 'pause';
  await ev(page, () => { Y.game.pauseI = 1; });
  let s0 = (await st())[2]; await key('KeyJ'); kb.jSound = (await st())[2] !== s0 && (await st())[0] === 'pause'; await key('KeyJ');
  await key('Enter'); kb.enterOnSound = (await st())[0] === 'play';
  await ev(page, () => { const g = Y.game; g.toTitle(); __step(40); g.menuI = 1; });
  await key('Enter'); await ev(page, () => __step(12)); await key('KeyX'); kb.xWarpBack = (await st())[0] === 'title';
  await ev(page, () => { const g = Y.game; g.menuI = 1; }); await key('Enter'); await ev(page, () => __step(12)); await key('Escape'); kb.escWarpBack = (await st())[0] === 'title';
  await ev(page, () => { const g = Y.game; g.menuI = 1; }); await key('Enter'); await ev(page, () => __step(12)); await key('Enter'); kb.enterWarps = (await st())[0] === 'play';
  ok('GP5k', Object.values(kb).every(Boolean), 'keyboard menus unchanged ' + JSON.stringify(kb));

  // ------------------------------------------------------------- GP6
  r = await ev(page, () => {
    const g = Y.game, o = {};
    g.toTitle(); __step(40); g.state = 'warp'; g.warpT = 20; g.warp.row = 0; g.warp.stage = 0;
    __btn(0, 15, true); __step(60); __btn(0, 15, false); __step(2); o.pad60 = g.warp.stage;
    __btn(0, 15, true); __step(200); __btn(0, 15, false); __step(2); o.padEnd = g.warp.stage;
    __tap(0, 15); o.freshWrap = g.warp.stage;
    g.warp.stage = 0;
    return o;
  });
  await page.keyboard.down('ArrowRight'); await ev(page, () => __step(60)); await page.keyboard.up('ArrowRight'); await ev(page, () => __step(2));
  r.key60 = await ev(page, () => Y.game.warp.stage);
  const n = await ev(page, () => Y.STAGE_LIST().length);
  ok('GP6', r.pad60 === 8 && r.padEnd === n - 1 && r.freshWrap === 0 && r.key60 === 8, 'hold 60 frames: pad ' + r.pad60 + ', keyboard ' + r.key60 + '; held to ' + r.padEnd + ', fresh press wraps to ' + r.freshWrap);

  // ------------------------------------------------------------- GP7
  r = await ev(page, () => {
    const g = Y.game, I = Y.Input, o = {};
    const plug = (on, idx) => { const e = new Event(on ? 'gamepadconnected' : 'gamepaddisconnected'); e.gamepad = { index: idx }; window.dispatchEvent(e); };
    __pads.length = 0; for (const k in I.pads) delete I.pads[k];
    __mk(0, {}); plug(true, 0); __step(1); o.toast = !!(I.toastMsg && /READY/.test(I.toastMsg.text));
    __tap(0, 0);
    g.warpTo(0, -1, true); __step(5);
    __pads.length = 0; plug(false, 0); o.unplugPause = g.state === 'pause';
    g.state = 'play';
    __mk(0, {}); __tap(0, 2); g.cutscene = { t: 0, fake: true }; __pads.length = 0; plug(false, 0); o.cutsceneNoPause = g.state === 'play'; g.cutscene = null;
    __mk(0, {}); __tap(0, 2); g.toTitle(); __step(2); __pads.length = 0; plug(false, 0); o.titleNoPause = g.state === 'title';
    // two pads: unplugging one leaves the other, no pause
    __mk(0, {}); __mk(1, {}); __tap(0, 2); __tap(1, 2); g.warpTo(0, -1, true); __step(5);
    __pads[1] = null; plug(false, 1); o.otherPadNoPause = g.state === 'play';
    return o;
  });
  ok('GP7', Object.values(r).every(Boolean), 'connect toast, unplug pause rules ' + JSON.stringify(r));

  // ------------------------------------------------------------- GP9 PAD SETUP
  await ev(page, () => { try { localStorage.clear(); } catch (e) { /* */ } });
  r = await ev(page, () => {
    const g = Y.game, I = Y.Input, o = {};
    __pads.length = 0; for (const k in I.pads) delete I.pads[k];
    __mk(0, { mapping: '', axes: [0, 0], nb: 12, id: 'Retro USB Gamepad (Vendor: 0079 Product: 0011)' });
    g.toTitle(); __step(40); g.menuI = 2;
    __tap(0, 9); o.open = g.state === 'padsetup';
    __step(10); __tap(0, 9); o.capturing = g.ps && g.ps.phase === 'cap';
    for (const b of [3, 0, 1, 7]) { __tap(0, b); __step(2); }
    __step(250); // no d-pad press: keep the automatic d-pad
    o.back = g.state === 'title';
    o.saved = JSON.stringify(I.binding('Retro USB Gamepad (Vendor: 0079 Product: 0011)'));
    __btn(0, 3, true); __step(1); o.jump = I.held.jump && !I.held.special; __btn(0, 3, false); __step(1);
    __btn(0, 0, true); __step(1); o.attack = I.held.attack && !I.held.jump; __btn(0, 0, false); __step(1);
    __btn(0, 7, true); __step(1); o.start = I.held.start; __btn(0, 7, false); __step(1);
    return o;
  });
  await page.reload(); await page.waitForFunction(() => window.Y && Y.game);
  const kept = await ev(page, () => JSON.stringify(Y.Input.binding('Retro USB Gamepad (Vendor: 0079 Product: 0011)')));
  const reset = await ev(page, () => {
    const g = Y.game, I = Y.Input;
    __mk(0, { mapping: '', axes: [0, 0], nb: 12, id: 'Retro USB Gamepad (Vendor: 0079 Product: 0011)' });
    __tap(0, 7); g.toTitle(); __step(40); g.menuI = 2; __tap(0, 7);
    __step(10); g.ps.sel = 1; __tap(0, 7);
    return I.binding('Retro USB Gamepad (Vendor: 0079 Product: 0011)');
  });
  ok('GP9', r.open && r.capturing && r.back && r.jump && r.attack && r.start && kept === r.saved && reset === null,
    'setup ' + JSON.stringify(r) + ' kept after reload ' + (kept === r.saved) + ' reset ' + reset);

  // ------------------------------------------------------------- TS3 touch on the title, pause and WARP; TS4 title frame time
  r = await ev(page, () => {
    const g = Y.game, I = Y.Input, o = {};
    const touch = (acts) => { for (const a of acts) { I._latch[a] = true; } __step(1); };
    g.toTitle(); __step(40); g.menuI = 0;
    // a click on the WARP row picks it, then START goes there
    const cv = document.getElementById('game'), r = cv.getBoundingClientRect();
    const click = (gy) => cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + gy * r.height / Y.H }));
    click(146 + 17 + 5); __step(1); o.rowClickWarp = g.state === 'warp';
    __step(12); touch(['jump', 'back']); o.touchBackWarp = g.state === 'title'; // JUMP goes back
    __step(12); g.menuI = 1; touch(['start']); __step(12); touch(['jump', 'attack', 'back']); o.touchBACKbtn = g.state === 'title'; // BACK button too
    g.warpTo(0, -1, true); __step(5); touch(['start']); o.touchPause = g.state === 'pause';
    g.pauseI = 4; touch(['start']); o.touchStartResumesOnQuit = g.state === 'play';
    touch(['start']); g.pauseI = 0; touch(['attack', 'confirm']); o.touchHitResumes = g.state === 'play';
    // title frame time (update + draw)
    g.toTitle(); __step(5); const c = document.getElementById('game').getContext('2d'); for (let i = 0; i < 20; i++) { __step(1); g.render(c); }
    const t0 = performance.now(); for (let i = 0; i < 300; i++) { __step(1); g.render(c); } c.getImageData(0, 0, 1, 1);
    o.ms = +((performance.now() - t0) / 300).toFixed(2);
    return o;
  });
  ok('TS3', r.rowClickWarp && r.touchBackWarp && r.touchBACKbtn && r.touchPause && r.touchStartResumesOnQuit && r.touchHitResumes, 'touch/click menus ' + JSON.stringify(r));
  ok('TS4', r.ms < 8, 'title frame ' + r.ms + ' ms (update + draw)');

  // ------------------------------------------------------------- TS2 title pixels
  r = await ev(page, () => {
    const g = Y.game; g.toTitle(); __step(2); g.titleT = 100; g.camX = 600; g.frame = 100;
    const c = document.createElement('canvas'); c.width = Y.W; c.height = Y.H; const x = c.getContext('2d');
    g.drawTitle(x);
    const d = x.getImageData(0, 0, Y.W, Y.H).data, at = (px, py) => { const i = (py * Y.W + px) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    let gold = 0, black = 0; const cols = new Set(); let lit = 0;
    for (let py = 4; py < 120; py++) for (let px = 0; px < Y.W; px++) { const [r, gg, b] = at(px, py); if (r > 200 && gg > 120 && b < 90) gold++; if (r < 16 && gg < 16 && b < 16) black++; }
    for (let py = 135; py < Y.H; py++) for (let px = 0; px < Y.W; px += 2) { const [r, gg, b] = at(px, py); cols.add((r >> 3) + ',' + (gg >> 3) + ',' + (b >> 3)); if (r > 200 && gg > 150) lit++; }
    // sky darker than the plain stage draw at the same camera
    const y = document.createElement('canvas'); y.width = Y.W; y.height = Y.H; const yx = y.getContext('2d'); g.bg.draw(yx, 600, 100);
    const e = yx.getImageData(0, 0, Y.W, 12).data; let a1 = 0, a2 = 0; for (let i = 0; i < e.length; i += 4) { a1 += e[i] + e[i + 1] + e[i + 2]; a2 += d[i] + d[i + 1] + d[i + 2]; }
    return { gold, black, colours: cols.size, lit, darker: a2 < a1 * 0.8 };
  });
  ok('TS2', r.gold > 2000 && r.black > 1000 && r.colours > 60 && r.lit > 40 && r.darker, 'title pixels ' + JSON.stringify(r));
  if (outDir) { const fs = require('fs'); fs.mkdirSync(outDir, { recursive: true }); await page.setViewportSize({ width: 960, height: 540 }); await ev(page, () => { Y.game.render(document.getElementById('game').getContext('2d')); }); await page.screenshot({ path: path.join(outDir, 'title.png') }); }
  await page.close();

  // ------------------------------------------------------------- GP8 no API / blocked API
  for (const mode of ['none', 'throw']) {
    const before = errors;
    const p2 = await open(mode);
    const okRun = await ev(p2, () => { Y.game.warpTo(0, -1, true); __step(200); Y.game.render(document.getElementById('game').getContext('2d')); return Y.game.state; });
    ok('GP8' + (mode === 'none' ? 'a' : 'b'), okRun === 'play' && errors === before, 'getGamepads ' + (mode === 'none' ? 'undefined' : 'throws') + ': plays, state ' + okRun);
    await p2.close();
  }

  await browser.close();
  console.log('failed ' + failed + ', errors ' + errors);
  process.exit(failed || errors ? 1 : 0);
})();
