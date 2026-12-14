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
    canvas.style.width = Math.floor(Y.W * s) + 'px';
    canvas.style.height = Math.floor(Y.H * s) + 'px';
  }
  window.addEventListener('resize', resize);
  resize();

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
  Y.Input.bindTouch(document.getElementById('touch'));
  window.addEventListener('pointerdown', () => Y.Audio.unlock());
  // clicking the screen focuses the page (embedded viewers) and acts as START on menus
  canvas.addEventListener('pointerdown', () => {
    window.focus();
    if (['title', 'story', 'continue', 'gameover', 'clear', 'ending'].includes(game.state)) Y.Input._latch.start = true;
  });

  const STEP = 1000 / 60;
  let acc = 0, last = performance.now();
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
    game.render(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(window.Y);
