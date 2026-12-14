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
  window.addEventListener('blur', () => { I._key = {}; I._touch = {}; });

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
      break;
    }
    return p;
  }

  // touch: buttons in #touch carry data-act
  I.bindTouch = function (root) {
    if (!root) return;
    const set = (el, v) => {
      const a = el.dataset.act;
      if (!a) return;
      if (v && !I._touch[a]) I._latch[a] = true;
      I._touch[a] = v;
      el.classList.toggle('on', v);
    };
    root.querySelectorAll('[data-act]').forEach((el) => {
      el.addEventListener('touchstart', (e) => { e.preventDefault(); if (Y.Audio) Y.Audio.unlock(); set(el, true); }, { passive: false });
      el.addEventListener('touchend', (e) => { e.preventDefault(); set(el, false); }, { passive: false });
      el.addEventListener('touchcancel', () => set(el, false));
    });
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
