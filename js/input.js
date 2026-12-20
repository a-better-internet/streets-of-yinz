'use strict';
// Keyboard + gamepad + touch input, sampled once per fixed game step.
(function (Y) {
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    KeyJ: 'attack', KeyZ: 'attack', KeyK: 'jump', KeyX: 'jump', Space: 'jump',
    KeyL: 'special', KeyC: 'special', Enter: 'start', Escape: 'start', KeyP: 'start',
    KeyM: 'mute',
  };
  const ACTIONS = ['left', 'right', 'up', 'down', 'attack', 'jump', 'special', 'start', 'mute'];

  const I = {
    held: {}, pressed: {},
    _key: {}, _latch: {}, _pad: {}, _padPrev: {}, _touch: {},
    anyPressed() { return ACTIONS.some((a) => this.pressed[a]); },
  };
  ACTIONS.forEach((a) => { I.held[a] = false; I.pressed[a] = false; });

  window.addEventListener('keydown', (e) => {
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    if (!e.repeat) I._latch[a] = true;
    I._key[a] = true;
    if (Y.Audio) Y.Audio.unlock();
  });
  window.addEventListener('keyup', (e) => {
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    I._key[a] = false;
  });
  window.addEventListener('blur', () => { I._key = {}; if (I.releaseTouch) I.releaseTouch(); });

  function pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const p = {};
    for (const gp of pads) {
      if (!gp) continue;
      const b = (i) => gp.buttons[i] && gp.buttons[i].pressed;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      p.left = p.left || ax < -0.4 || b(14);
      p.right = p.right || ax > 0.4 || b(15);
      p.up = p.up || ay < -0.4 || b(12);
      p.down = p.down || ay > 0.4 || b(13);
      p.attack = p.attack || b(2) || b(1);
      p.jump = p.jump || b(0);
      p.special = p.special || b(3) || b(5) || b(4);
      p.start = p.start || b(9);
      p.mute = p.mute || b(8); // Select / Back / View: sound on/off (D32)
      break;
    }
    return p;
  }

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
  };

  Y.Input = I;
})(window.Y);
