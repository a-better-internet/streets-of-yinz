'use strict';
// Keyboard + gamepad + touch input, sampled once per fixed game step.
(function (Y) {
  // each key gives one or more actions; menus read `confirm` and `back` (D50), so
  // Enter/J/Z confirm and Esc/K/X/Space go back exactly as before
  const KEYMAP = {
    ArrowLeft: ['left'], KeyA: ['left'], ArrowRight: ['right'], KeyD: ['right'],
    ArrowUp: ['up'], KeyW: ['up'], ArrowDown: ['down'], KeyS: ['down'],
    KeyJ: ['attack', 'confirm'], KeyZ: ['attack', 'confirm'], KeyK: ['jump', 'back'], KeyX: ['jump', 'back'], Space: ['jump', 'back'],
    KeyL: ['special'], KeyC: ['special'], Enter: ['start', 'confirm'], Escape: ['start', 'back'], KeyP: ['start'],
    KeyM: ['mute'],
  };
  const ACTIONS = ['left', 'right', 'up', 'down', 'attack', 'jump', 'special', 'start', 'mute', 'confirm', 'back'];
  const DIRS = ['up', 'down', 'left', 'right'];

  const I = {
    held: {}, pressed: {}, menu: {}, rep: {},
    _key: {}, _latch: {}, _pad: {}, _padPrev: {}, _touch: {}, _holdF: {},
    last: 'key', // 'key' | 'pad' | 'touch': whichever sent the latest real press (D53)
    lastPadId: null, toastMsg: null, capture: null,
    anyPressed() { return ACTIONS.some((a) => this.pressed[a]); },
  };
  ACTIONS.forEach((a) => { I.held[a] = false; I.pressed[a] = false; });
  I.toast = function (text) { I.toastMsg = { text, t: 120 }; };

  window.addEventListener('keydown', (e) => {
    const acts = KEYMAP[e.code];
    if (!acts) return;
    e.preventDefault();
    for (const a of acts) { if (!e.repeat) I._latch[a] = true; I._key[a] = true; }
    if (!e.repeat) I.last = 'key';
    if (Y.Audio) Y.Audio.unlock();
  });
  window.addEventListener('keyup', (e) => {
    const acts = KEYMAP[e.code];
    if (!acts) return;
    e.preventDefault();
    for (const a of acts) I._key[a] = false;
  });
  window.addEventListener('blur', () => { I._key = {}; if (I.releaseTouch) I.releaseTouch(); });

  // ---------------------------------------------------------------- pads (D47-D49)
  // Every connected pad is read and merged into the one player, but a pad only
  // counts once it has sent a button press, and each axis is ignored until it has
  // been seen at rest: a phantom device or a stuck axis can't hold a direction.
  const PADS = {}; // gamepad index -> state
  I.pads = PADS;
  function padState(gp) {
    let st = PADS[gp.index];
    // a button already down when the pad is first seen isn't a press edge (a jammed button can't count the pad)
    if (!st || st.id !== gp.id) st = PADS[gp.index] = { id: gp.id, counted: false, rest: [], hat: [], sign: [], prevB: gp.buttons.map((x, i) => bdown(gp, i)), holdB: [] };
    return st;
  }
  // a d-pad reported as one "hat" axis: -1 up, then clockwise in steps of 2/7; neutral rests above 1
  const HAT = [['up'], ['up', 'right'], ['right'], ['down', 'right'], ['down'], ['down', 'left'], ['left'], ['up', 'left']];
  function hatDir(v) { if (v > 1.05 || v < -1.05) return null; const k = Math.round((v + 1) * 3.5); return k >= 0 && k <= 7 ? HAT[k] : null; }
  // one axis with hysteresis: on past 0.5, off below 0.35 (D49)
  function axisSign(st, a, v) {
    const s = st.sign[a] || 0;
    let n = s;
    if (s && (Math.abs(v) < 0.35 || Math.sign(v) !== s)) n = 0;
    if (!n && Math.abs(v) > 0.5) n = Math.sign(v);
    st.sign[a] = n;
    return n;
  }
  // saved PAD SETUP layouts, per pad id (D48)
  const BINDS = {};
  I.binding = function (id) {
    if (!(id in BINDS)) { let b = null; try { b = JSON.parse((Y.settings && Y.settings.get('pad:' + id, '')) || 'null'); } catch (e) { b = null; } BINDS[id] = b; }
    return BINDS[id];
  };
  I.setBinding = function (id, b) { BINDS[id] = b; if (Y.settings) Y.settings.set('pad:' + id, b ? JSON.stringify(b) : ''); };

  function listPads() {
    let pads = [];
    try { pads = navigator.getGamepads ? navigator.getGamepads() || [] : []; } catch (e) { pads = []; } // blocked in some frames (D47)
    const out = [];
    for (let i = 0; i < pads.length; i++) { const gp = pads[i]; if (gp && gp.connected !== false && gp.buttons && gp.buttons.length) out.push(gp); }
    return out;
  }
  const bdown = (gp, i) => { const b = gp.buttons[i]; return !!b && (b.pressed || b.value > 0.5); };

  function readPad(gp, st) {
    const p = {}, std = gp.mapping === 'standard', B = I.binding(gp.id), ax = gp.axes || [];
    const b = (i) => i != null && bdown(gp, i);
    // axes: note when each has been seen at rest; a hat is spotted by its neutral value
    for (let a = 0; a < ax.length; a++) {
      const v = ax[a] || 0;
      if (!std && (v > 1.05 || v < -1.05)) st.hat[a] = true;
      if (st.hat[a] ? (v > 1.05 || v < -1.05) : Math.abs(v) < (a < 2 ? 0.2 : 0.05)) st.rest[a] = true;
    }
    const dir = {};
    const on = (d) => { dir[d] = true; };
    // left stick / axes 0-1, with a radial deadzone
    const x0 = ax[0] || 0, y0 = ax[1] || 0, dead = Math.hypot(x0, y0) < 0.25;
    if (st.rest[0]) { const s = dead ? axisSign(st, 0, 0) : axisSign(st, 0, x0); if (s < 0) on('left'); if (s > 0) on('right'); }
    if (st.rest[1]) { const s = dead ? axisSign(st, 1, 0) : axisSign(st, 1, y0); if (s < 0) on('up'); if (s > 0) on('down'); }
    if (std) {
      if (b(12)) on('up'); if (b(13)) on('down'); if (b(14)) on('left'); if (b(15)) on('right');
    } else {
      // fallback (D48): a hat axis, or extra digital axes in pairs (even = across, odd = up/down), or buttons 12-15
      for (let a = 2; a < ax.length; a++) {
        if (!st.rest[a]) continue;
        if (st.hat[a]) { const h = hatDir(ax[a]); if (h) h.forEach(on); continue; }
        if (a < 4) continue; // axes 2-3 are usually a right stick, not a d-pad
        const s = axisSign(st, a, ax[a] || 0);
        if (s) on(a % 2 ? (s < 0 ? 'up' : 'down') : (s < 0 ? 'left' : 'right'));
      }
      if (gp.buttons.length > 15) { if (b(12)) on('up'); if (b(13)) on('down'); if (b(14)) on('left'); if (b(15)) on('right'); }
    }
    if (B && B.dir) {
      for (const d of DIRS) {
        const k = B.dir[d];
        if (!k) continue;
        if (k.b != null && b(k.b)) on(d);
        if (k.a != null && st.rest[k.a] && Math.sign(ax[k.a] || 0) === k.s && Math.abs(ax[k.a] || 0) > 0.5) on(d);
      }
    }
    Object.assign(p, dir);
    if (B) {
      p.jump = b(B.jump); p.attack = b(B.attack); p.special = b(B.special); p.start = b(B.start);
      p.confirm = p.jump || p.start; p.back = p.attack;
      const used = [B.jump, B.attack, B.special, B.start];
      p.mute = !used.includes(8) && b(8);
    } else {
      p.jump = b(0); p.attack = b(1) || b(2); p.special = b(3) || b(4) || b(5); p.start = b(9); p.mute = b(8);
      p.confirm = b(0) || b(2) || b(9); p.back = b(1);
    }
    return p;
  }

  function pollPad() {
    const out = {}, pads = listPads();
    for (const gp of pads) {
      const st = padState(gp);
      let edge = false, held = false;
      for (let i = 0; i < gp.buttons.length; i++) {
        const d = bdown(gp, i);
        if (d && !st.prevB[i]) edge = true;
        if (d) held = true;
        st.holdB[i] = d ? (st.holdB[i] || 0) + 1 : 0;
      }
      // a button already down when the pad was first seen counts once it is let go: browsers often
      // reveal a pad on the very press that wakes it, while a jammed button never lets go
      if (!st.counted && st.prevB.some((d, i) => d && !bdown(gp, i))) { st.counted = true; I.last = 'pad'; I.lastPadId = gp.id; }
      if (edge && !st.counted) st.counted = true;
      if (I.capture) { captureStep(gp, st); st.prevB = gp.buttons.map((x, i) => bdown(gp, i)); continue; }
      st.prevB = gp.buttons.map((x, i) => bdown(gp, i));
      if (!st.counted) continue;
      const p = readPad(gp, st);
      for (const a of ACTIONS) if (p[a]) out[a] = true;
      if (edge || DIRS.some((d) => p[d] && !I._padPrev[d])) { I.last = 'pad'; I.lastPadId = gp.id; }
      if (held) I.lastPadId = I.lastPadId || gp.id;
    }
    return out;
  }
  I.countedPads = () => listPads().filter((gp) => PADS[gp.index] && PADS[gp.index].counted);

  // PAD SETUP capture (D48): while it runs, pads drive nothing; each new button or
  // axis move is handed to the setup screen
  function captureStep(gp, st) {
    const C = I.capture, ax = gp.axes || [];
    if (C.id && C.id !== gp.id) return;
    for (let i = 0; i < gp.buttons.length; i++) {
      if (st.holdB[i] >= 120) { C.cb({ kind: 'hold', id: gp.id }); st.holdB[i] = -9999; return; }
      if (bdown(gp, i) && !st.prevB[i]) { C.cb({ kind: 'button', i, id: gp.id }); return; }
    }
    st.cap = st.cap || [];
    for (let a = 0; a < ax.length; a++) {
      const v = ax[a] || 0;
      if (v > 1.05 || v < -1.05) { st.hat[a] = true; st.rest[a] = true; st.cap[a] = 0; continue; }
      if (Math.abs(v) < 0.2) { st.rest[a] = true; st.cap[a] = 0; continue; }
      if (st.rest[a] && Math.abs(v) > 0.5 && !st.cap[a]) { st.cap[a] = 1; C.cb({ kind: 'axis', a, s: Math.sign(v), hat: !!st.hat[a], v, id: gp.id }); return; }
    }
  }

  window.addEventListener('gamepadconnected', () => I.toast('CONTROLLER READY'));
  window.addEventListener('gamepaddisconnected', (e) => {
    const idx = e.gamepad ? e.gamepad.index : -1, was = PADS[idx] && PADS[idx].counted;
    if (I.capture && was && I.capture.id === PADS[idx].id) I.capture.id = null; // set-up pad gone: any pad may carry on
    delete PADS[idx];
    I.toast('CONTROLLER UNPLUGGED');
    // nothing left in hand mid-fight: pause, by the same rules as losing focus (D52)
    if (was && !I.countedPads().some((gp) => gp.index !== idx) && Y.autoPause) Y.autoPause();
  });

  // prompt wording follows the last input (D53)
  const NAMES = {
    key: { confirm: 'ENTER', start: 'ENTER', back: 'ESC', attack: 'J', jump: 'K', special: 'L', mute: 'M' },
    pad: { confirm: 'A', start: 'START', back: 'B', attack: 'B', jump: 'A', special: 'Y', mute: 'SELECT' },
    touch: { confirm: 'HIT', start: 'START', back: 'JUMP', attack: 'HIT', jump: 'JUMP', special: 'SP', mute: 'SOUND' },
  };
  Y.btnName = function (a) {
    if (I.last === 'pad') {
      const B = I.lastPadId && I.binding(I.lastPadId);
      const m = { jump: 'jump', attack: 'attack', special: 'special', start: 'start', confirm: 'jump', back: 'attack' }[a];
      if (B && m && B[m] != null) return 'BUTTON ' + (B[m] + 1);
    }
    return (NAMES[I.last] || NAMES.key)[a] || a.toUpperCase();
  };
  Y.prompt = function (kind) {
    const tap = I.last === 'touch', st = tap ? 'TAP START' : 'PRESS ' + Y.btnName('start');
    if (kind === 'skip') return tap ? 'TAP TO SKIP' : 'PRESS ' + Y.btnName('confirm') + ' TO SKIP';
    if (kind === 'warp') return st + ' TO WARP';
    if (kind === 'jagoff') return st + ', JAGOFF!';
    return st;
  };

  // ---------------------------------------------------------------- touch (D31)
  // Every finger is tracked by its touch identifier. A finger that lands in the
  // pad zone steers the 8-way thumb pad until it lifts, however far it slides;
  // a finger on a button can roll onto a neighbouring action button. Buttons
  // carry data-act, a space-separated list (BACK is "jump attack": both in one
  // step, which is how the player's back attack is read).
  const fingers = new Map(); // identifier -> { pad: bool, el, acts: [] }
  const SECT = [['right'], ['down', 'right'], ['down'], ['down', 'left'], ['left'], ['up', 'left'], ['up'], ['up', 'right']];
  const pad = { base: null, knob: null, home: null, cx: 0, cy: 0, r: 60, sect: -1 };
  let touchRoot = null;

  function acts(el) { return el && el.dataset.act ? el.dataset.act.split(' ') : []; }

  // which of the 8 sectors the thumb points at, with a dead zone and a little
  // stickiness so a thumb resting on a border doesn't flicker between two
  function padSector(dx, dy) {
    const d = Math.hypot(dx, dy), r = pad.r;
    if (d < (pad.sect < 0 ? 0.3 : 0.22) * r) return -1;
    const a = Math.atan2(dy, dx), step = Math.PI / 4;
    if (pad.sect >= 0) {
      let off = a - pad.sect * step;
      off = Math.atan2(Math.sin(off), Math.cos(off));
      if (Math.abs(off) < step / 2 + 0.17) return pad.sect;
    }
    return ((Math.round(a / step) % 8) + 8) % 8;
  }

  function padHome() {
    const b = pad.home.getBoundingClientRect();
    pad.cx = b.left + b.width / 2; pad.cy = b.top + b.height / 2; pad.r = b.width / 2;
  }

  function placePad(x, y, kx, ky) {
    pad.base.style.transform = 'translate(' + Math.round(x - pad.hx) + 'px,' + Math.round(y - pad.hy) + 'px)';
    pad.knob.style.transform = 'translate(' + Math.round(kx) + 'px,' + Math.round(ky) + 'px)';
  }

  function padMove(f, x, y) {
    let dx = x - pad.cx, dy = y - pad.cy, d = Math.hypot(dx, dy);
    // the pad follows a thumb that slides past its rim, so turning back is quick
    const reach = pad.r * 1.25;
    if (d > reach) { const k = (d - reach) / d; pad.cx += dx * k; pad.cy += dy * k; dx = x - pad.cx; dy = y - pad.cy; d = reach; }
    pad.sect = padSector(dx, dy);
    f.acts = pad.sect < 0 ? [] : SECT[pad.sect];
    const kd = Math.min(d, pad.r * 0.6), ka = Math.atan2(dy, dx);
    placePad(pad.cx, pad.cy, d ? Math.cos(ka) * kd : 0, d ? Math.sin(ka) * kd : 0);
    pad.base.classList.toggle('on', pad.sect >= 0);
  }

  function padRelease() {
    pad.sect = -1; padHome(); placePad(pad.cx, pad.cy, 0, 0);
    pad.base.classList.remove('on');
  }

  // recompute held touch actions from every live finger; a new action latches a press
  function syncTouch() {
    const now = {};
    for (const f of fingers.values()) for (const a of f.acts) now[a] = true;
    // HIT chooses; JUMP and BACK (jump + attack) go back in menus
    if (now.attack && !now.jump) now.confirm = true;
    if (now.jump) now.back = true;
    for (const a of ACTIONS) {
      if (now[a] && !I._touch[a]) I._latch[a] = true;
      I._touch[a] = !!now[a];
    }
    if (!touchRoot) return;
    touchRoot.querySelectorAll('button[data-act]').forEach((el) => {
      let on = false;
      for (const f of fingers.values()) if (f.el === el) on = true;
      el.classList.toggle('on', on);
    });
  }

  I.releaseTouch = function () {
    fingers.clear(); I._touch = {};
    if (pad.base) padRelease();
    if (touchRoot) touchRoot.querySelectorAll('.on').forEach((el) => el.classList.remove('on'));
  };

  I.bindTouch = function (root) {
    if (!root) return;
    touchRoot = root;
    pad.home = root.querySelector('.padzone .home');
    pad.base = root.querySelector('.padzone .base');
    pad.knob = root.querySelector('.padzone .knob');
    const zone = root.querySelector('.padzone');
    const hasPad = !!(pad.home && pad.base && pad.knob && zone);
    if (hasPad) {
      // the base is positioned by transform from the zone's top-left
      const fit = () => {
        const z = zone.getBoundingClientRect(), b = pad.base.getBoundingClientRect();
        pad.hx = z.left + b.width / 2; pad.hy = z.top + b.height / 2;
        if (!fingers.size) padRelease();
      };
      pad.hx = 0; pad.hy = 0; fit();
      window.addEventListener('resize', fit);
      I._fitPad = fit;
    }

    const swapBtn = (f, t) => {
      // a finger rolled from one action button onto another (not START/SOUND)
      const hit = document.elementFromPoint(t.clientX, t.clientY);
      const el = hit && hit.closest && hit.closest('button.b');
      if (el && el !== f.el && f.el && f.el.classList.contains('b')) { f.el = el; f.acts = acts(el); }
    };

    root.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (Y.Audio) Y.Audio.unlock();
      I.last = 'touch';
      for (const t of e.changedTouches) {
        const tgt = t.target && t.target.closest ? t.target : null;
        const btn = tgt && tgt.closest('button[data-act]');
        if (btn) { fingers.set(t.identifier, { pad: false, el: btn, acts: acts(btn) }); continue; }
        if (hasPad && tgt && tgt.closest('.padzone')) {
          // a pad finger already down keeps the pad; a second one is ignored
          for (const f of fingers.values()) if (f.pad) { fingers.set(t.identifier, { pad: false, el: null, acts: [] }); break; }
          if (fingers.has(t.identifier)) continue;
          const f = { pad: true, el: null, acts: [] };
          fingers.set(t.identifier, f);
          padHome();
          // landing well outside the ring re-centres the pad under the thumb
          if (Math.hypot(t.clientX - pad.cx, t.clientY - pad.cy) > pad.r * 1.5) { pad.cx = t.clientX; pad.cy = t.clientY; }
          padMove(f, t.clientX, t.clientY);
        }
      }
      syncTouch();
    }, { passive: false });

    root.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const f = fingers.get(t.identifier);
        if (!f) continue;
        if (f.pad) padMove(f, t.clientX, t.clientY); else if (f.el) swapBtn(f, t);
      }
      syncTouch();
    }, { passive: false });

    const end = (e) => {
      if (e.cancelable) e.preventDefault();
      for (const t of e.changedTouches) {
        const f = fingers.get(t.identifier);
        if (!f) continue;
        fingers.delete(t.identifier);
        if (f.pad) padRelease();
      }
      syncTouch();
    };
    root.addEventListener('touchend', end, { passive: false });
    root.addEventListener('touchcancel', end, { passive: false });
  };

  // re-queue this step's presses (used when the game skips a step, e.g. hit-stop)
  I.carry = function () { for (const a of ACTIONS) if (I.pressed[a]) I._latch[a] = true; };

  // called once per fixed update
  I.update = function () {
    const pad = pollPad();
    for (const a of ACTIONS) {
      const padEdge = pad[a] && !I._padPrev[a];
      I.held[a] = !!(I._key[a] || pad[a] || I._touch[a]);
      I.pressed[a] = !!(I._latch[a] || padEdge);
      I._latch[a] = false;
    }
    I._padPrev = pad;
    // menu repeat (D51): a held direction steps again after 18 frames, then every 6
    for (const d of DIRS) {
      const f = I.held[d] ? (I._holdF[d] || 0) + 1 : 0;
      I._holdF[d] = f;
      I.rep[d] = f >= 19 && (f - 19) % 6 === 0;
      I.menu[d] = I.pressed[d] || I.rep[d];
    }
    if (I.toastMsg && --I.toastMsg.t <= 0) I.toastMsg = null;
  };

  Y.Input = I;
})(window.Y);
