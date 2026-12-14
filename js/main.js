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

  // dev shortcuts: ?boss  ?section=N  jump straight into the action
  const qs = new URLSearchParams(location.search);
  if (qs.has('boss') || qs.has('section')) {
    game.beginStage();
    const n = qs.has('boss') ? Y.STAGE1.sections.length - 1 : Math.min(+qs.get('section') || 0, Y.STAGE1.sections.length - 1);
    const sec = Y.STAGE1.sections[n];
    game.secI = n; game.camX = sec.at; game.player.x = sec.at + 120;
    game.startSection(sec);
    game.bannerT = 0;
  }

  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    document.body.classList.add('touch');
  }
  Y.Input.bindTouch(document.getElementById('touch'));
  window.addEventListener('pointerdown', () => Y.Audio.unlock());
  // clicking the screen focuses the page (embedded viewers) and acts as START on menus
  canvas.addEventListener('pointerdown', () => {
    window.focus();
    if (['title', 'story', 'continue', 'gameover', 'clear'].includes(game.state)) Y.Input._latch.start = true;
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
