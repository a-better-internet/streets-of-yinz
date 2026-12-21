'use strict';
// Boot: fixed 60 Hz simulation, render on animation frames, integer scaling.
(function (Y) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = Y.W; canvas.height = Y.H;

  function resize() {
    const sw = window.innerWidth, sh = window.innerHeight;
    let s = Math.min(sw / Y.W, sh / Y.H);
    if (s >= 2) s = Math.floor(s);
    const cw = Math.floor(Y.W * s), ch = Math.floor(Y.H * s);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    // touch START/SOUND sit in the side margins when there's room, else just under the HUD (y 0-30)
    const gx = Math.max(0, (sw - cw) / 2), gy = Math.max(0, (sh - ch) / 2), root = document.documentElement.style;
    root.setProperty('--hud-b', Math.round(gy + 31 * s) + 'px');
    root.setProperty('--gy', Math.round(gy) + 'px');
    root.setProperty('--gx', Math.round(gx) + 'px');
    document.body.classList.toggle('wide', gx >= 68);
    if (Y.Input && Y.Input._fitPad) Y.Input._fitPad();
  }
  window.addEventListener('resize', resize);
  resize();

  // Saved settings (D32). Every localStorage use sits inside try/catch: private
  // browsing and sandboxed frames can throw on read or write.
  Y.settings = {
    get(k, dflt) { try { const v = localStorage.getItem('yinz_' + k); return v === null ? dflt : v; } catch (e) { return dflt; } },
    set(k, v) { try { localStorage.setItem('yinz_' + k, String(v)); } catch (e) { /* private mode */ } },
  };
  // Sound on/off, remembered between visits. Uses only Y.Audio.muted / toggleMute.
  Y.Sound = {
    on() { return !Y.Audio.muted; },
    set(on) { if (Y.Audio.muted === !!on) Y.Audio.toggleMute(); syncSound(); },
    toggle() { Y.Sound.set(!Y.Sound.on()); },
  };
  const soundBtn = document.querySelector('#touch .sound');
  let shownMuted = null;
  function syncSound() {
    // whoever flips the mute (M key, gamepad Select, the SOUND button, the pause menu) gets it saved
    if (Y.Audio.muted === shownMuted) return;
    if (shownMuted !== null) Y.settings.set('sound', Y.Audio.muted ? 'off' : 'on');
    shownMuted = Y.Audio.muted;
    if (soundBtn) { soundBtn.classList.toggle('off', shownMuted); soundBtn.textContent = shownMuted ? 'MUTED' : 'SOUND'; }
  }
  if (Y.settings.get('sound', 'on') === 'off' && !Y.Audio.muted) Y.Audio.toggleMute();
  syncSound();

  const game = new Y.Game();
  Y.game = game;

  // dev shortcuts: ?stage=N  ?section=N  ?boss  ?god — jump straight into the action
  const qs = new URLSearchParams(location.search);
  if (qs.has('stage') || qs.has('boss') || qs.has('section')) {
    const si = Math.max(0, Math.min(Y.STAGE_LIST().length - 1, (+qs.get('stage') || 1) - 1));
    const S = Y.STAGE_LIST()[si];
    const sec = qs.has('boss') ? S.sections.length - 1 : (qs.has('section') ? Math.min(+qs.get('section') || 0, S.sections.length - 1) : -1);
    game.warpTo(si, sec, qs.has('god'));
  }

  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    document.body.classList.add('touch');
    // held upright: the CSS covers the screen with a "turn your phone" card, so pause the fight
    const portrait = window.matchMedia('(orientation: portrait)');
    const onTurn = () => { if (portrait.matches && game.state === 'play' && !game.cutscene && !game.trans) { game.state = 'pause'; game.pauseI = 0; } };
    portrait.addEventListener ? portrait.addEventListener('change', onTurn) : portrait.addListener(onTurn);
    onTurn();
  }
  // losing focus or hiding the tab mid-fight opens the pause menu (D32, PS1); keys
  // and touches are already dropped on blur, so Stosh would otherwise stand still
  function autoPause() {
    if (Y.Input.releaseTouch) Y.Input.releaseTouch();
    if (game.state === 'play' && !game.cutscene && !game.trans) { game.state = 'pause'; game.pauseI = 0; }
  }
  Y.autoPause = autoPause;
  window.addEventListener('blur', autoPause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
  Y.Input.bindTouch(document.getElementById('touch'));
  window.addEventListener('pointerdown', () => Y.Audio.unlock());
  // clicking the screen focuses the page (embedded viewers) and acts as START on menus;
  // the thumb-pad zone lies over the canvas, so it counts too (but not the buttons)
  window.addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (t !== canvas && !(t.closest && t.closest('.padzone'))) return;
    window.focus();
    // on the title, a click or tap on a menu row picks that row (TS3)
    if (game.state === 'title' && t === canvas) {
      const r = canvas.getBoundingClientRect(), gy = (e.clientY - r.top) * Y.H / r.height;
      const row = game.titleRowAt ? game.titleRowAt(gy) : -1;
      if (row >= 0) game.menuI = row; // elsewhere on the screen starts the highlighted row, as before
    }
    if (['title', 'story', 'continue', 'gameover', 'clear', 'ending'].includes(game.state)) Y.Input._latch.start = true;
  });

  const STEP = 1000 / 60;
  let acc = 0, last = performance.now(), padMode = false;
  function frame(now) {
    acc += Math.min(250, now - last);
    last = now;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      Y.Input.update();
      game.update();
      acc -= STEP; steps++;
    }
    if (steps === 5) acc = 0;
    syncSound();
    // a pad in hand on a touch device hides the on-screen buttons until the next touch (D53)
    const pm = Y.Input.last === 'pad';
    if (pm !== padMode) { padMode = pm; document.body.classList.toggle('padmode', pm); }
    game.render(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(window.Y);
