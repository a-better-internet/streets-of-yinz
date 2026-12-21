'use strict';
// Game flow: title → story → stage → boss → clear. Camera locks, waves, effects and HUD.
(function (Y) {
  const { W, H } = Y;
  const { clamp, rand, randi, choice, sign } = Y;
  // A stage's `slope` is a list of [x0, x1, k] runs: between x0 and x1 the street turns, and the
  // ground drops k pixels on screen for every pixel walked to the right (negative climbs).
  // A stage's `slope` is built by Y.makeHill (js/background.js); the same hill shapes its background.
  const makeSlope = (segs) => Y.makeHill(segs);
  const TITLE_MENU = ['START GAME', 'WARP (STAGE SELECT)', 'PAD SETUP'];
  const PAUSE_N = 5;
  const PAD_STEPS = [
    { k: 'jump', label: 'JUMP', help: 'THE BUTTON YOU WANT FOR JUMP (USUALLY THE BOTTOM ONE)' },
    { k: 'attack', label: 'ATTACK', help: 'THE BUTTON FOR PUNCHES AND PICKING THINGS UP' },
    { k: 'special', label: 'SPECIAL', help: 'THE BUTTON FOR THE TOWEL SPIN AND THROWS' },
    { k: 'start', label: 'START', help: 'THE BUTTON THAT PAUSES' },
    { k: 'up', dir: true, label: 'UP', help: 'UP ON THE D-PAD' },
    { k: 'down', dir: true, label: 'DOWN', help: 'DOWN ON THE D-PAD' },
    { k: 'left', dir: true, label: 'LEFT', help: 'LEFT ON THE D-PAD' },
    { k: 'right', dir: true, label: 'RIGHT', help: 'RIGHT ON THE D-PAD' },
  ];
  const STAGES = Y.STAGE_LIST = () => [Y.STAGE1, Y.STAGE2, Y.STAGE3, Y.STAGE4, Y.STAGE5, Y.STAGE6, Y.STAGE7, Y.STAGE8, Y.STAGE9, Y.STAGE10, Y.STAGE11, Y.STAGE12, Y.STAGE13, Y.STAGE14, Y.STAGE15].filter(Boolean);
  let curStage = 0;
  const STAGE = () => STAGES()[curStage];
  const bgCache = {};
  const getBg = (theme, slope) => bgCache[theme] || (bgCache[theme] = Y.makeBackground(theme, slope));

  class Game {
    constructor() {
      this.stageI = 0;
      this.bg = getBg('downtown');
      this.menuI = 0; this.warp = { stage: 0, cp: 0, god: false, row: 0 }; this.pauseI = 0;
      this.frame = 0;
      this.state = 'title';
      this.titleT = 0;
      let hi = null; try { hi = localStorage.getItem('yinz_hi'); } catch (e) { /* storage blocked (sandboxed frame) */ }
      this.hi = +(hi || 50000);
      this.snow = [];
      for (let i = 0; i < 90; i++) this.snow.push({ x: rand(0, W), y: rand(0, H), s: rand(0.3, 1), ph: rand(0, 6) });
      this.newRun();
    }

    // ------------------------------------------------------------ setup
    newRun() { this.player = new Y.Player(); this.setStage(0); this.resetStage(); }
    setStage(i) {
      this.stageI = curStage = i;
      const S = STAGE();
      this.bg = getBg(S.theme, S.slope);
      this.slope = makeSlope(S.slope);
      this.camY = 0;
      Y.DIFF = S.difficulty;
    }
    // ---- angled streets: how far the ground at world x sits below the flat floor, minus the camera
    yoff(x) { return this.slope ? this.slope.at(x) - this.camY : 0; }
    updateCamY() {
      if (!this.slope) { this.camY = 0; return; }
      const a = this.camX, b = this.camX + W, sl = this.slope;
      let lo = Math.min(sl.at(a), sl.at(b)), hi = Math.max(sl.at(a), sl.at(b));
      for (const [px, py] of sl.P) if (px > a && px < b) { lo = Math.min(lo, py); hi = Math.max(hi, py); }
      // keep the whole walkable band on screen: its deepest edge above the bottom, its far edge below the HUD
      const want = sl.at(this.camX + W / 2), minY = hi - 6, maxY = lo + 140;
      this.camY = Math.round(minY <= maxY ? clamp(want, minY, maxY) : (minY + maxY) / 2); // whole pixels: feet and baked ground agree
    }
    stageMusic() { return STAGE().music || 'stage'; }
    resetStage() {
      this.camX = 0; this.enemies = []; this.items = []; this.props = []; this.projs = []; this.fx = []; this.bubbles = [];
      this.stamp = null; this.secI = 0; this.lock = null; this.spawnQ = []; this.waveI = 0;
      this.hitstop = 0; this.shake = 0; this.target = null; this.targetT = 0; this.goT = 0;
      this.cutscene = null; this.boss = null; this.bossDead = false; this.bossDeadT = 0; this.time = 0; this.bannerT = 200; this.flashT = 0;
      this.trans = null; this.fade = 0; this.escape = null;
      const S = STAGE();
      this.setArea(0);
      S.props.forEach(([type, x, y, drop]) => this.props.push(new Y.Prop(type, x, y, drop)));
      S.items.forEach(([kind, type, x, y]) => this.items.push(new Y.Item(kind, type, x, y)));
      const p = this.player;
      p.x = 70; p.y = 226; p.z = 0; p.set('idle'); p.facing = 1; p.weapon = null; p.grabbed = null; p.holder = null;
      p.hp = p.maxHp; p.inv = 0; p.px = null;
    }

    // ------------------------------------------------------------ areas (a stage can be split by a door)
    areas() { const S = STAGE(); return S.areas || [{ camMin: 0, camMax: S.length - W }]; }
    area() { return this.areas()[this.areaI]; }
    setArea(i) {
      this.areaI = i;
      const A = this.area();
      Y.wall = A.wall ? this.makeWall(A.wall) : null;
      Y.Audio.muffle(!!A.muffle, true);
    }
    // a wall seen at an angle: its base runs diagonally across the floor, so how far you
    // can walk depends on depth. side 'R' blocks walking right, 'L' blocks walking left.
    makeWall(w) {
      const k = w.k || 1.3, base = Y.BASE_Y;
      if (w.side === 'R') return (x, y) => Math.min(x, w.x + (y - base) * k - 10);
      return (x, y) => Math.max(x, w.x - (y - base) * k + 10);
    }
    areaFor(camX) { const A = this.areas(); for (let i = A.length - 1; i >= 0; i--) if (camX >= A[i].camMin) return i; return 0; }
    exitReady() {
      const A = this.area();
      if (!A.door || this.lock || this.trans || this.spawnQ.length) return false;
      if (this.enemies.some((e) => e.hp > 0)) return false;
      const sec = STAGE().sections[this.secI];
      return !sec || sec.at > A.camMax;
    }
    startTrans() {
      const A = this.area(), p = this.player;
      this.trans = { phase: 0, t: 0, door: A.door, next: this.areas()[this.areaI + 1] };
      p.vx = p.vy = 0; this.goT = 0;
    }
    autoWalk(p, tx, ty) {
      const dx = tx - p.x, dy = ty - p.y;
      p.vx = clamp(dx, -1.7, 1.7); p.vy = clamp(dy, -1.2, 1.2);
      p.moving = Math.abs(dx) > 1 || Math.abs(dy) > 1;
      if (Math.abs(dx) > 1) p.facing = sign(dx);
      p.state = p.moving ? 'walk' : 'idle';
      p.x += p.vx; p.y += p.vy; p.t++; p.anim++;
      p.updatePose();
      return !p.moving;
    }
    updateTrans() {
      const T = this.trans, p = this.player;
      T.t++;
      if (T.phase === 0) { // walk up to the door, it swings open, the music leaks out
        const arrived = this.autoWalk(p, T.door.x - 4, T.door.y);
        if (T.t === 14) { Y.Audio.sfx('door'); Y.Audio.muffle(false, false, 2.5); }
        if ((arrived && T.t > 34) || T.t > 140) { T.phase = 1; T.t = 0; }
        if (arrived) { p.facing = 1; }
      } else if (T.phase === 1) { // step through, fade to black
        p.x += 0.8; p.state = 'walk'; p.moving = true; p.anim++; p.updatePose();
        this.fade = Math.min(1, T.t / 28);
        if (T.t >= 28) {
          const n = this.areaI + 1;
          this.setArea(n); Y.Audio.muffle(false, true);
          const A = this.area();
          this.camX = A.camMin;
          p.x = A.enter.x; p.y = A.enter.y; p.facing = 1; p.z = 0;
          this.items = this.items.filter((it) => it.x > A.camMin);
          this.projs = []; this.fx = [];
          T.phase = 2; T.t = 0;
        }
      } else if (T.phase === 2) { // hold on black with a caption
        this.fade = 1;
        if (T.t >= 56) { T.phase = 3; T.t = 0; }
      } else { // fade up as Stosh walks in
        this.fade = Math.max(0, 1 - T.t / 30);
        const A = this.area();
        this.autoWalk(p, A.enter.x + 64, A.enter.y + 6);
        if (T.t >= 46) { this.trans = null; this.fade = 0; p.set('idle'); this.bannerT = 0; }
      }
    }
    spawnPoint(side) {
      const A = this.area(), d = A.door || A.enter;
      return d ? { x: d.x, y: d.y } : null;
    }

    // ------------------------------------------------------------ helpers used by entities
    bounds() { return { l: this.camX, r: this.camX + W }; }
    shakeIt(n) { this.shake = Math.max(this.shake, n); }
    addScore(n) { this.player.score += n; }
    setTarget(e) { this.target = e; this.targetT = 180; }
    spark(x, y, z, big) { this.fx.push({ k: 'spark', x, y, z, t: 0, life: big ? 12 : 9, big }); }
    dust(x, y, small) { this.fx.push({ k: 'dust', x, y, t: 0, life: small ? 14 : 22, small }); }
    popup(x, y, text, col, sc) { this.fx.push({ k: 'pop', x, y, text, col: col || '#ffffff', t: 0, life: 70, sc: sc || 1 }); }
    bubble(ent, text, life) { this.bubbles = this.bubbles.filter((b) => b.ent !== ent); this.bubbles.push({ ent, text, t: 0, life: life || 80 }); }
    debris(x, y, z, cols, n) {
      for (let i = 0; i < n; i++) this.fx.push({ k: 'deb', x, y: y + rand(-3, 3), z: z + rand(0, 10), vx: rand(-2.5, 2.5), vz: rand(1.5, 4.5), col: choice(cols), t: 0, life: 60, s: randi(1, 3) });
    }
    dropItem(kind, type, x, y, uses, z, loose) {
      const it = new Y.Item(kind, type, x, y, uses, z || 0);
      if (loose && kind === 'weapon') { // dropped or thrown (D34): blinks at 12 s, gone at 15 s, at most 6 lying about
        it.loose = true;
        const L = this.items.filter((i) => i.loose && !i.remove);
        if (L.length >= 6) L[0].remove = true;
      }
      this.items.push(it);
    }
    spawnProj(o) { this.projs.push(new Y.Proj(o)); }
    startStampede() { this.stamp = new Y.Stampede(this); this.shakeIt(4); }
    consume(it, p) {
      const f = Y.FOODS[it.type];
      if (f.heal) { p.hp = Math.min(p.maxHp, p.hp + f.heal); Y.Audio.sfx('food'); this.popup(it.x, p.y - p.h - 8, f.name, '#ffd23a'); this.addScore(100); }
      if (f.score) { this.addScore(f.score); Y.Audio.sfx('pickup'); this.popup(it.x, p.y - p.h - 8, '+' + f.score, '#80ff80'); }
      if (f.life) { p.lives++; Y.Audio.sfx('oneup'); this.popup(it.x, p.y - p.h - 8, f.name, '#ffcc1a'); }
    }
    hits(a, atk) {
      let n = 0;
      const targets = a.team === 'player' ? this.enemies.concat(this.props) : [this.player];
      const x0 = a.x + a.facing * atk.r[0], x1 = a.x + a.facing * atk.r[1];
      const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
      for (const t of targets) {
        if (t === a || t.remove || a.hitList.has(t) || !t.hittable()) continue;
        if (t.x < lo - t.w || t.x > hi + t.w) continue;
        if (Math.abs(t.y - a.y) > atk.depth) continue;
        const az0 = a.z + atk.zr[0], az1 = a.z + atk.zr[1];
        if (az1 < t.z || az0 > t.z + t.h) continue;
        a.hitList.add(t);
        const dir = atk.omni ? sign(t.x - a.x) : (atk.r[0] < 0 ? -a.facing : a.facing);
        if (t.takeHit(atk, a, dir, this)) n++;
      }
      return n;
    }
    findGrabbable(p) {
      for (const e of this.enemies) {
        if (e.T.heavy || !['idle', 'hurt'].includes(e.state) || e.z > 0 || e.hp <= 0) continue;
        const dx = (e.x - p.x) * p.facing;
        if (dx > 4 && dx < 24 && Math.abs(e.y - p.y) < 7) return e;
      }
      return null;
    }
    takeToken(e) {
      const n = this.enemies.filter((o) => o.token && o.hp > 0 && !o.isBoss).length;
      const live = this.enemies.filter((o) => o.hp > 0).length;
      const D = Y.DIFF || {};
      const max = live >= (D.manyAt || 5) ? (D.tokensMany || 3) : (D.tokens || 2);
      return n < max && Math.random() < e.T.aggr + 0.15;
    }
    hoverSide(e) {
      const p = this.player;
      let l = 0, r = 0;
      for (const o of this.enemies) { if (o === e || o.hp <= 0) continue; if (o.x < p.x) l++; else r++; }
      const cur = sign(e.x - p.x);
      if (cur < 0 && l > r + 1) return 1;
      if (cur > 0 && r > l + 1) return -1;
      return cur;
    }
    spawnEnemy(type, side) {
      if (side === '?') side = Math.random() < 0.5 ? 'L' : 'R';
      let x = side === 'L' ? this.camX - 30 : this.camX + W + 30;
      let y = randi(Y.FLOOR_TOP + 6, Y.FLOOR_BOT - 4);
      const dp = side === 'D' && this.spawnPoint();
      if (dp) { x = dp.x + rand(-4, 4); y = dp.y + rand(-6, 6); this.doorOpenT = 40; }
      const e = new Y.Enemy(type, x, y);
      e.facing = side === 'L' || (dp && x < this.camX + W / 2) ? 1 : -1;
      this.enemies.push(e);
      if (Math.random() < 0.4 && e.T.quips.length) this.bubble(e, choice(e.T.quips), 110);
      return e;
    }
    onKill(e) {
      this.addScore(e.T.score);
      this.popup(e.x, e.y - e.h - 6, '+' + e.T.score, '#ffd23a');
      if (e.isBoss) {
        this.bossDead = true; this.bossDeadT = 0; this.flashT = 16; this.shakeIt(14);
        Y.Audio.stopMusic(); Y.Audio.sfx('roar');
        for (const o of this.enemies) if (o !== e && o.hp > 0) { o.hp = 0; o.knockDown(this, sign(o.x - e.x), 3, 4); }
        this.projs = [];
        if (STAGE().bossEscape && this.bg.escapeCar) this.escape = { e, t: 0, ph: 'down', dx: 0, v: 0, door: false, done: false };
      }
    }
    // a boss who gets away: gets up, limps to the waiting car and is driven off (stage bossEscape).
    // The background theme supplies escapeCar {x, door} and draws the car itself from G.escape
    // ({ph, dx, v, door}) in its anim hook; see background9.js.
    updateEscape() {
      const E = this.escape; if (!E || E.done) return;
      const L = this.bg.escapeCar, e = E.e; E.t++; E.all = (E.all || 0) + 1;
      if (E.all > 900) { E.done = true; e.remove = true; return; } // never let the scene stall the stage
      if (E.ph === 'down' && E.t > 110) { E.ph = 'limp'; E.t = 0; e.set('idle'); e.blink = false; e.escaping = true; this.bubble(e, STAGE().escapeLine || 'BERTRAM! THE CAR!', 120); }
      if (E.ph === 'limp') {
        const tx = L.x + L.door + 8, ty = Y.BASE_Y + 12, ddx = tx - e.x, ddy = ty - e.y, d = Math.hypot(ddx, ddy);
        if (d < 2) { E.ph = 'board'; E.t = 0; E.door = true; e.moving = false; e.facing = 1; Y.Audio.sfx('door'); }
        else { const sp = Math.min(d, 0.8 + 0.5 * Math.abs(Math.sin(E.t * 0.12))); e.x += ddx / d * sp; e.y += ddy / d * sp; e.facing = sign(ddx) || 1; e.moving = true; }
      }
      if (E.ph === 'board') {
        if (E.t === 20) { e.remove = true; if (this.boss === e) this.boss = null; }
        if (E.t === 40) { E.door = false; Y.Audio.sfx('thud'); }
        if (E.t === 64) { E.ph = 'drive'; E.t = 0; Y.Audio.sfx('engine'); }
      }
      if (E.ph === 'drive') { E.v = Math.min(9, E.v + 0.1); E.dx += E.v; if (L.x + E.dx - this.camX > W + 40) E.done = true; }
      if ((E.ph === 'limp' || E.ph === 'board') && !e.remove) { e.t++; e.anim++; e.updatePose(); }
    }
    respawnBlast(p) {
      this.shakeIt(6); Y.Audio.sfx('thud'); this.dust(p.x - 12, p.y); this.dust(p.x + 12, p.y);
      for (const e of this.enemies) if (e.hittable() && Math.abs(e.x - p.x) < 80 && Math.abs(e.y - p.y) < 30) e.takeHit(Y.mkAtk({ dmg: 2, kd: true, kb: 3.5, lift: 4, sfx: 'hit', hs: 2 }), p, sign(e.x - p.x), this);
    }
    playerDied() {
      const p = this.player;
      if (p.lives > 0) { p.lives--; this.respawn(); }
      else { this.state = 'continue'; this.contT = 600; Y.Audio.stopMusic(); }
    }
    respawn() {
      const p = this.player;
      p.dead = false;
      p.hp = p.maxHp; p.x = this.camX + 100; p.y = 226; p.z = 160; p.vz = 0; p.vx = p.vy = 0;
      p.weapon = null; p.grabbed = null; p.holder = null; p.set('respawn'); p.inv = 160; p.blinkOn = true;
      this.popup(p.x, 150, "STOSH IS BACK N'AT!", '#ffb612');
    }

    // ------------------------------------------------------------ main update
    update() {
      this.frame++;
      const I = Y.Input;
      if (I.pressed.mute) Y.Sound.toggle();
      this.updateSnow();
      if (this.bg && this.bg.updatePigeons) this.bg.updatePigeons(this);
      switch (this.state) {
        case 'title': this.updateTitle(I); break;
        case 'warp': this.updateWarp(I); break;
        case 'story': this.updateStory(I); break;
        case 'play': this.updatePlay(I); break;
        case 'pause': this.updatePause(I); break;
        case 'ending': this.updateEnding(I); break;
        case 'continue': this.updateContinue(I); break;
        case 'gameover': this.goT2++; if (this.goT2 > 300 || (this.goT2 > 60 && (I.pressed.start || I.pressed.confirm))) this.toTitle(); break;
        case 'clear': this.updateClear(I); break;
        case 'padsetup': this.updatePadSetup(I); break;
      }
    }
    toTitle() {
      Y.GOD = false;
      this.state = 'title'; this.titleT = 0; this.newRun(); Y.Audio.music('title');
    }
    updateTitle(I) {
      this.titleT++;
      if (this.titleT === 1) Y.Audio.music('title');
      if (this.stageI !== 0) this.setStage(0);
      this.camX = (this.titleT * 0.5) % 3800;
      const n = TITLE_MENU.length;
      if (I.menu.up) { this.menuI = (this.menuI + n - 1) % n; Y.Audio.sfx('tick'); }
      if (I.menu.down) { this.menuI = (this.menuI + 1) % n; Y.Audio.sfx('tick'); }
      if (I.pressed.start || (this.titleT > 30 && I.pressed.confirm)) {
        Y.Audio.sfx('select');
        if (this.menuI === 1) { this.state = 'warp'; this.warpT = 0; return; }
        if (this.menuI === 2) { this.openPadSetup('title'); return; }
        Y.GOD = false;
        this.newRun(); this.state = 'story'; this.storyT = 0;
      }
    }
    // ---- warp / stage select (for testing)
    warpPoints(i) {
      const S = STAGES()[i], pts = [{ label: 'START', sec: -1 }];
      S.sections.forEach((sec, k) => pts.push(sec.boss ? { label: 'BOSS', sec: k } : { label: 'AREA ' + (k + 1), sec: k }));
      return pts;
    }
    updateWarp(I) {
      const w = this.warp, n = STAGES().length;
      this.warpT++;
      if (this.warpT > 10 && I.pressed.back) { this.state = 'title'; this.titleT = 2; Y.Audio.sfx('select'); return; }
      if (I.menu.up) { w.row = (w.row + 3) % 4; Y.Audio.sfx('tick'); }
      if (I.menu.down) { w.row = (w.row + 1) % 4; Y.Audio.sfx('tick'); }
      const dx = (I.menu.right ? 1 : 0) - (I.menu.left ? 1 : 0), held = I.rep.left || I.rep.right;
      if (dx) {
        Y.Audio.sfx('tick');
        // a held direction stops at the ends of the stage list; a fresh press still wraps (D51)
        if (w.row === 0) { const nx = held ? Math.max(0, Math.min(n - 1, w.stage + dx)) : (w.stage + dx + n) % n; if (nx !== w.stage) w.cp = 0; w.stage = nx; }
        else if (w.row === 1) { const m = this.warpPoints(w.stage).length; w.cp = (w.cp + dx + m) % m; }
        else if (w.row === 2 && (I.pressed.left || I.pressed.right)) w.god = !w.god;
      }
      if (this.warpT > 10 && (I.pressed.start || I.pressed.confirm)) {
        Y.Audio.sfx('select');
        if (w.row === 2) { w.god = !w.god; return; }
        if (w.row === 3) { this.state = 'title'; this.titleT = 2; return; }
        this.warpTo(w.stage, this.warpPoints(w.stage)[w.cp].sec, w.god);
      }
    }
    warpTo(stage, sec, god) {
      Y.GOD = !!god;
      if (!this.player || this.state === 'title' || this.state === 'warp') this.player = new Y.Player();
      this.setStage(stage);
      this.beginStage();
      if (sec >= 0) {
        const S = STAGE(), s = S.sections[sec];
        this.setArea(this.areaFor(s.at));
        this.secI = sec; this.camX = s.at; this.player.x = s.at + 120;
        if (this.area().enter && s.at <= this.area().camMin + 10) { this.player.x = this.area().enter.x + 60; this.player.y = this.area().enter.y; }
        // drop finished-section pickups behind us
        this.startSection(s);
        this.bannerT = 0;
      }
    }
    updateStory(I) {
      this.storyT++;
      const S = STAGE(), full = S.story.length * 40 + 120;
      if (this.storyT > 20 && (I.pressed.start || I.pressed.attack || I.pressed.jump)) {
        if (this.storyT < full) { this.storyT = full; return; }
        this.beginStage();
      }
      if (this.storyT > full + 900) this.beginStage();
    }
    beginStage() {
      this.state = 'play'; this.resetStage(); this.bannerT = 200; Y.Audio.music(this.stageMusic(), true); Y.Audio.sfx('go');
    }
    nextStage() {
      const p = this.player;
      if (this.stageI + 1 >= STAGES().length) { this.state = 'ending'; this.endT = 0; this.saveHi(); Y.Audio.music('title', true); return; }
      this.setStage(this.stageI + 1);
      p.hp = p.maxHp; p.weapon = null;
      this.state = 'story'; this.storyT = 0; Y.Audio.stopMusic();
    }
    updatePause(I) {
      const N = PAUSE_N; // RESUME, SOUND, PAD SETUP, WARP, QUIT
      // back (Esc, K, pad B) always resumes (D50)
      if (I.pressed.back) { this.state = 'play'; Y.Audio.sfx('select'); return; }
      if (I.menu.up) { this.pauseI = (this.pauseI + N - 1) % N; Y.Audio.sfx('tick'); }
      if (I.menu.down) { this.pauseI = (this.pauseI + 1) % N; Y.Audio.sfx('tick'); }
      if (this.pauseI === 1 && (I.pressed.left || I.pressed.right)) { Y.Sound.toggle(); Y.Audio.sfx('select'); return; }
      // P and touch START (start without confirm) resume from any row
      if (I.pressed.start && !I.pressed.confirm) { this.state = 'play'; Y.Audio.sfx('select'); return; }
      if (I.pressed.confirm) {
        // on SOUND, confirm alone (J, pad A) toggles; Enter (start + confirm) resumes, so leaving the menu never flips the setting
        if (this.pauseI === 1 && !I.pressed.start) { Y.Sound.toggle(); Y.Audio.sfx('select'); return; }
        Y.Audio.sfx('select');
        if (this.pauseI <= 1) this.state = 'play';
        else if (this.pauseI === 2) this.openPadSetup('pause');
        else if (this.pauseI === 3) { this.state = 'warp'; this.warpT = 0; this.warp.stage = this.stageI; this.warp.cp = 0; this.player = new Y.Player(); }
        else this.toTitle();
      }
    }
    // ---- PAD SETUP (D48): press each action's button in turn; saved per pad
    openPadSetup(from) {
      this.ps = { from, phase: 'menu', sel: 0, step: 0, map: {}, id: null, t: 0, note: '' };
      this.state = 'padsetup';
    }
    closePadSetup() {
      Y.Input.capture = null;
      const from = this.ps.from; this.ps = null;
      if (from === 'pause') { this.state = 'pause'; this.pauseI = 2; } else { this.state = 'title'; this.titleT = 2; this.menuI = 2; }
    }
    updatePadSetup(I) {
      const ps = this.ps;
      ps.t++;
      if (ps.phase === 'menu') {
        if (ps.t > 8 && I.pressed.back) { Y.Audio.sfx('select'); this.closePadSetup(); return; }
        if (I.menu.up) { ps.sel = (ps.sel + 2) % 3; Y.Audio.sfx('tick'); }
        if (I.menu.down) { ps.sel = (ps.sel + 1) % 3; Y.Audio.sfx('tick'); }
        if (ps.t > 8 && (I.pressed.confirm || I.pressed.start)) {
          Y.Audio.sfx('select');
          if (ps.sel === 0) this.startCapture();
          else if (ps.sel === 1) { const id = Y.Input.lastPadId; if (id) Y.Input.setBinding(id, null); Y.Input.toast(id ? 'DEFAULT BUTTONS' : 'NO CONTROLLER YET'); }
          else this.closePadSetup();
        }
        return;
      }
      // capturing: only the keyboard's back key cancels; pads are being read raw
      if (I.pressed.back) { Y.Audio.sfx('select'); Y.Input.capture = null; ps.phase = 'menu'; ps.t = 0; return; }
      const step = PAD_STEPS[ps.step];
      if (step && step.dir && ps.t - ps.stepT > 240) { this.finishCapture(); return; } // no d-pad press: keep the automatic d-pad
      if (ps.t - ps.stepT > 900) { Y.Input.capture = null; ps.phase = 'menu'; ps.t = 0; ps.sel = 0; } // 15 s with no press: give up, nothing saved
    }
    startCapture() {
      const ps = this.ps;
      ps.phase = 'cap'; ps.step = 0; ps.map = { dir: {} }; ps.id = null; ps.stepT = ps.t; ps.note = '';
      Y.Input.capture = { id: null, cb: (ev) => this.padEvent(ev) };
    }
    padEvent(ev) {
      const ps = this.ps;
      if (!ps || ps.phase !== 'cap') return;
      if (ev.kind === 'hold') { Y.Input.setBinding(ev.id, null); Y.Input.toast('DEFAULT BUTTONS'); Y.Input.capture = null; ps.phase = 'menu'; ps.t = 0; return; }
      if (!ps.id) { ps.id = ev.id; Y.Input.capture.id = ev.id; }
      const step = PAD_STEPS[ps.step];
      if (!step.dir) {
        if (ev.kind !== 'button') return;
        if (['jump', 'attack', 'special', 'start'].some((k) => ps.map[k] === ev.i)) { ps.note = 'ALREADY USED - PICK ANOTHER'; Y.Audio.sfx('tick'); return; }
        ps.map[step.k] = ev.i;
      } else {
        if (ev.kind === 'axis' && ev.hat) { this.finishCapture(); return; } // a hat is decoded on its own
        ps.map.dir[step.k] = ev.kind === 'button' ? { b: ev.i } : { a: ev.a, s: ev.s };
      }
      ps.note = ''; Y.Audio.sfx('select');
      ps.step++; ps.stepT = ps.t;
      if (ps.step >= PAD_STEPS.length) this.finishCapture();
    }
    finishCapture() {
      const ps = this.ps, m = ps.map;
      if (!Object.keys(m.dir || {}).length) delete m.dir;
      if (ps.id) { Y.Input.setBinding(ps.id, m); Y.Input.lastPadId = ps.id; Y.Input.last = 'pad'; }
      Y.Input.toast('CONTROLLER SAVED');
      Y.Input.capture = null;
      this.closePadSetup();
    }
    updateEnding(I) {
      this.endT++;
      if (this.endT > 320 && (I.pressed.start || I.pressed.confirm)) this.toTitle();
    }
    updateContinue(I) {
      this.contT--;
      if (this.contT % 60 === 0) Y.Audio.sfx('tick');
      // start at once; confirm (attack, pad A) only after half a second, so mashing as you fall can't spend a continue
      if (I.pressed.start || (this.contT < 570 && I.pressed.confirm)) {
        const p = this.player;
        p.lives = 2; p.sup = 50; p.conts = (p.conts || 0) + 1; // keeps the score (D35)
        this.state = 'play'; this.respawn(); Y.Audio.sfx('select');
        Y.Audio.music(this.boss && !this.bossDead && !this.cutscene ? 'boss' : this.stageMusic());
        return;
      }
      if (this.contT <= 0) { this.state = 'gameover'; this.goT2 = 0; this.saveHi(); }
    }
    updateClear(I) {
      this.clearT++;
      const p = this.player;
      if (this.clearT === 60) { this.lifeBonus = p.hp * 100; this.timeBonus = Math.max(0, 600 - Math.floor(this.time / 60)) * 20; }
      if (this.clearT > 60 && this.clearT < 160 && this.clearT % 4 === 0) Y.Audio.sfx('tick');
      if (this.clearT === 160) { p.score += this.lifeBonus + this.timeBonus; this.saveHi(); }
      p.update(this);
      if (this.clearT > 200 && (I.pressed.start || I.pressed.confirm)) this.nextStage();
    }
    saveHi() {
      if (this.player.score > this.hi) { this.hi = this.player.score; try { localStorage.setItem('yinz_hi', String(this.hi)); } catch (e) { /* private mode */ } }
    }

    updatePlay(I) {
      if (I.pressed.start && !this.cutscene) { this.state = 'pause'; this.pauseI = 0; Y.Audio.sfx('select'); return; }
      if (this.bannerT > 0) this.bannerT--;
      if (this.flashT > 0) this.flashT--;
      if (this.hitstop > 0) { this.hitstop--; this.updateFx(); I.carry(); return; }
      // slow motion after the boss falls
      if (this.bossDead) { this.bossDeadT++; if (this.bossDeadT < 90 && this.bossDeadT % 3) { this.updateFx(); I.carry(); return; } }
      if (!this.cutscene && !this.bossDead) this.time++;
      if (this.doorOpenT > 0) this.doorOpenT--;
      if (this.trans) {
        this.updateTrans();
        for (const it of this.items) it.update(this);
        this.updateFx(); I.carry();
        return;
      }
      if (this.exitReady() && ['idle', 'walk', 'run'].includes(this.player.state) && this.player.z <= 0 && this.player.x > this.area().door.x - 70) this.startTrans();

      this.player.update(this);
      for (const e of this.enemies) if (!this.escape || e !== this.escape.e || this.escape.ph === 'down') e.update(this);
      this.updateEscape();
      for (const p of this.projs) p.update(this);
      for (const it of this.items) it.update(this);
      for (const p of this.props) p.update(this);
      if (this.stamp) { this.stamp.update(this); if (this.stamp.done) this.stamp = null; }
      this.updateFx();
      this.enemies = this.enemies.filter((e) => !e.remove);
      this.projs = this.projs.filter((p) => !p.remove);
      this.items = this.items.filter((i) => !i.remove && i.x > this.camX - 200);
      this.props = this.props.filter((p) => !p.remove);
      this.updateCamera();
      this.updateWaves();
      this.updateCutscene(I);
      if (this.targetT > 0) this.targetT--;
      if (this.goT > 0) this.goT--;
      if (this.bossDead && this.bossDeadT > 200 && (!this.escape || this.escape.done) && this.state === 'play') {
        this.state = 'clear'; this.clearT = 0; Y.Audio.jingle();
        this.player.set('victory'); this.player.weapon = null; this.player.vx = this.player.vy = 0;
      }
    }
    updateCamera() {
      const p = this.player;
      if (!this.lock && !this.bossDead) {
        const target = p.x - W * 0.45;
        if (target > this.camX) this.camX = Math.min(target, this.camX + 3.2);
        this.camX = Math.min(this.camX, this.area().camMax);
        const sec = STAGE().sections[this.secI];
        if (sec && this.camX >= sec.at) { this.camX = sec.at; this.startSection(sec); }
      }
      if (this.shake > 0.3) this.shake *= 0.86; else this.shake = 0;
    }
    startSection(sec) {
      this.lock = sec; this.waveI = 0; this.goT = 0;
      if (sec.boss) this.startBoss(); else this.queueWave(sec.waves[0]);
    }
    queueWave(w) {
      let d = 15;
      for (const [type, side] of w) { this.spawnQ.push({ type, side, t: d }); d += randi(25, 60); }
    }
    updateWaves() {
      for (const s of this.spawnQ) s.t--;
      while (this.spawnQ.length && this.spawnQ[0].t <= 0) { const s = this.spawnQ.shift(); this.spawnEnemy(s.type, s.side); }
      if (!this.lock || this.lock.boss) return;
      const alive = this.enemies.filter((e) => e.hp > 0).length;
      if (this.spawnQ.length === 0 && alive === 0) {
        this.waveI++;
        if (this.waveI < this.lock.waves.length) this.queueWave(this.lock.waves[this.waveI]);
        else { this.lock = null; this.secI++; this.goT = 240; Y.Audio.sfx('go'); }
      }
    }
    startBoss() {
      const b = new Y.Boss(this.camX + W + 50, 224, STAGE().boss.id || 'boss');
      b.introTarget = this.camX + W - 120;
      this.boss = b; this.enemies.push(b);
      this.cutscene = { step: 0, t: 0, line: 0, face: 1 };
      Y.Audio.stopMusic();
    }
    updateCutscene(I) {
      const c = this.cutscene;
      if (!c) return;
      c.t++;
      const b = this.boss;
      if (!b) { this.cutscene = null; return; } // the boss is already gone (e.g. killed during the intro)
      if (c.step === 0) {
        if (b.state === 'introStand') { c.step = 1; c.t = 0; Y.Audio.sfx('roar'); this.shakeIt(6); }
        return;
      }
      const lines = STAGE().boss.lines;
      if ((c.t > 25 && (I.pressed.attack || I.pressed.start || I.pressed.jump)) || c.t > 300) {
        c.line++; c.t = 0; Y.Audio.sfx('select');
        if (c.line >= lines.length) {
          this.cutscene = null; b.startFight(); Y.Audio.music('boss', true);
          this.popup(b.x, b.y - b.h - 20, 'FIGHT!', '#ff4040', 2);
        }
      }
    }

    // ------------------------------------------------------------ effects
    updateFx() {
      for (const f of this.fx) {
        f.t++;
        if (f.k === 'deb') {
          f.x += f.vx; f.vz -= 0.3; f.z += f.vz;
          if (f.z <= 0) { f.z = 0; f.vz = -f.vz * 0.4; f.vx *= 0.6; }
        } else if (f.k === 'pop') f.y -= 0.5;
      }
      this.fx = this.fx.filter((f) => f.t < f.life);
      for (const b of this.bubbles) b.t++;
      this.bubbles = this.bubbles.filter((b) => b.t < b.life && !b.ent.remove && (b.ent.hp > 0 || b.ent.escaping));
    }
    updateSnow() {
      for (const s of this.snow) {
        s.y += 0.25 + s.s * 0.45; s.x += Math.sin(this.frame * 0.02 + s.ph) * 0.25 - 0.1;
        if (s.y > H) { s.y = -2; s.x = rand(0, W); }
        if (s.x < 0) s.x += W;
      }
    }

    // ------------------------------------------------------------ rendering
    render(ctx) {
      ctx.imageSmoothingEnabled = false;
      switch (this.state) {
        case 'title': this.drawTitle(ctx); break;
        case 'warp': this.drawWarp(ctx); break;
        case 'story': this.drawStory(ctx); break;
        case 'ending': this.drawEnding(ctx); break;
        case 'padsetup': this.drawPadSetup(ctx); break;
        default:
          this.drawWorld(ctx);
          this.drawHUD(ctx);
          if (this.state === 'pause') this.drawPause(ctx);
          if (this.state === 'continue') this.drawContinue(ctx);
          if (this.state === 'gameover') this.drawGameOver(ctx);
          if (this.state === 'clear') this.drawClear(ctx);
      }
      this.drawToast(ctx);
    }
    drawWorld(ctx) {
      const sx = this.shake ? rand(-this.shake, this.shake) : 0, sy = this.shake ? rand(-this.shake, this.shake) * 0.6 : 0;
      ctx.save(); ctx.translate(Math.round(sx), Math.round(sy));
      const cam = Math.round(this.camX);
      this.updateCamY();
      this.bg.draw(ctx, cam, this.frame, this);
      const list = [].concat(this.props, this.items, this.enemies, [this.player], this.projs, this.stamp ? this.stamp.drawables() : []);
      const sl = !!this.slope, at = (e, f) => { if (!sl) { f(); return; } const d = Math.round(this.yoff(e.x)); ctx.save(); ctx.translate(0, d); f(); ctx.restore(); };
      for (const e of list) at(e, () => e.drawShadow(ctx, cam));
      list.sort((a, b) => a.y - b.y);
      for (const e of list) at(e, () => e.draw(ctx, cam, this));
      this.bg.drawFore(ctx, cam, this.frame, this);
      this.drawFx(ctx, cam);
      this.drawBubbles(ctx, cam);
      if (STAGE().snow && !(this.area().indoor)) this.drawSnow(ctx);
      if (STAGE().overlay) STAGE().overlay(ctx, this);
      ctx.restore();
      if (this.fade > 0) {
        ctx.fillStyle = `rgba(0,0,0,${this.fade})`; ctx.fillRect(0, 0, W, H);
        const T = this.trans;
        if (T && T.next && T.next.caption && (T.phase === 2 || (T.phase === 1 && T.t > 20) || (T.phase === 3 && T.t < 12))) {
          const [a, b] = T.next.caption;
          Y.text(ctx, a, W / 2, 116, '#ffb612', 2, 'center');
          if (b) Y.text(ctx, b, W / 2, 140, '#e8e0d0', 1, 'center');
        }
      }
      if (this.flashT > 0) { ctx.fillStyle = `rgba(255,255,255,${this.flashT / 16})`; ctx.fillRect(0, 0, W, H); }
      if (this.cutscene) this.drawCutscene(ctx);
    }
    drawSnow(ctx) {
      ctx.fillStyle = '#ffffff';
      for (const s of this.snow) { ctx.globalAlpha = 0.35 + s.s * 0.5; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s > 0.75 ? 2 : 1, s.s > 0.75 ? 2 : 1); }
      ctx.globalAlpha = 1;
    }
    drawFx(ctx, cam) {
      for (const f of this.fx) {
        if (this.slope) { ctx.save(); ctx.translate(0, Math.round(this.yoff(f.x))); this.drawFx1(ctx, cam, f); ctx.restore(); } else this.drawFx1(ctx, cam, f);
      }
    }
    drawFx1(ctx, cam, f) {
      {
        const k = f.t / f.life;
        if (f.k === 'spark') {
          const x = f.x - cam, y = f.y - f.z, r = (f.big ? 16 : 10) * (0.5 + k);
          ctx.save(); ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = f.big ? '#ffe040' : '#ffffff'; ctx.lineWidth = f.big ? 2.5 : 2;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + f.x; const rr = i % 2 ? r * 0.55 : r; ctx.moveTo(x + Math.cos(a) * rr * 0.3, y + Math.sin(a) * rr * 0.3); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
          ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, (1 - k) * (f.big ? 6 : 4), 0, 7); ctx.fill();
          ctx.restore();
        } else if (f.k === 'dust') {
          ctx.fillStyle = `rgba(220,220,230,${0.5 * (1 - k)})`;
          const r = (f.small ? 4 : 7) + k * (f.small ? 6 : 12);
          ctx.beginPath(); ctx.ellipse(f.x - cam, f.y - 2 - k * 4, r, r * 0.45, 0, 0, 7); ctx.fill();
        } else if (f.k === 'deb') {
          ctx.fillStyle = f.col; ctx.globalAlpha = Math.min(1, (1 - k) * 3);
          ctx.fillRect(Math.round(f.x - cam), Math.round(f.y - f.z), f.s, f.s); ctx.globalAlpha = 1;
        } else if (f.k === 'pop') {
          if (k > 0.75 && (f.t >> 1) % 2) return;
          Y.text(ctx, f.text, f.x - cam, f.y, f.col, f.sc, 'center');
        }
      }
    }
    drawBubbles(ctx, cam) {
      for (const b of this.bubbles) {
        const e = b.ent, txt = b.text;
        const w = Y.textWidth(txt, 1) + 8, x = clamp(Math.round(e.x - cam - w / 2), 2, W - w - 2), y = Math.max(24, Math.round(e.y - e.z - e.h - 22 + this.yoff(e.x)));
        ctx.fillStyle = '#000000'; ctx.fillRect(x - 1, y - 1, w + 2, 13);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, 11);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(e.x - cam) - 2, y + 11, 4, 3); ctx.fillRect(Math.round(e.x - cam) - 1, y + 14, 2, 2);
        Y.text(ctx, txt, x + 4, y + 2, '#111111', 1, 'left', null);
      }
    }
    drawCutscene(ctx) {
      const c = this.cutscene;
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, 22); ctx.fillRect(0, H - 22, W, 22);
      if (c.step < 1) return;
      const [who, line] = STAGE().boss.lines[Math.min(c.line, STAGE().boss.lines.length - 1)];
      const bx = 20, by = H - 64, bw = W - 40, bh = 40;
      ctx.fillStyle = 'rgba(10,8,20,0.88)'; ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#ffb612'; ctx.fillRect(bx, by, bw, 1); ctx.fillRect(bx, by + bh - 1, bw, 1);
      ctx.fillStyle = '#202028'; ctx.fillRect(bx + 4, by + 4, 32, 32);
      ctx.save(); ctx.beginPath(); ctx.rect(bx + 4, by + 4, 32, 32); ctx.clip();
      const bc = Y.BOSSES[STAGE().boss.id || 'boss'];
      Y.drawHeadOnly(ctx, Y.STYLES[who === 'STOSH' ? 'stosh' : bc.portrait], bx + 20, by + 22, who === 'STOSH' ? 11 : 10);
      ctx.restore();
      Y.text(ctx, who, bx + 42, by + 5, who === 'STOSH' ? '#ffb612' : bc.color);
      const shown = line.slice(0, Math.floor(c.t * 1.3));
      wrap(shown, 62).forEach((ln, i) => Y.text(ctx, ln, bx + 42, by + 16 + i * 10, '#ffffff'));
      if (c.t > 25 && (this.frame >> 4) % 2) Y.text(ctx, '>', bx + bw - 10, by + bh - 10, '#ffb612');
    }

    drawHUD(ctx) {
      const p = this.player;
      ctx.fillStyle = 'rgba(8,6,18,0.62)'; ctx.fillRect(0, 0, W, 30);
      ctx.fillStyle = '#ffb612'; ctx.fillRect(0, 30, W, 1);
      // portrait
      ctx.fillStyle = '#ffb612'; ctx.fillRect(4, 3, 24, 24);
      ctx.fillStyle = '#1c1c26'; ctx.fillRect(5, 4, 22, 22);
      ctx.save(); ctx.beginPath(); ctx.rect(5, 4, 22, 22); ctx.clip();
      Y.drawHeadOnly(ctx, Y.STYLES.stosh, 16, 17, 8);
      ctx.restore();
      Y.text(ctx, 'STOSH', 32, 3, '#ffb612');
      Y.text(ctx, 'x' + Math.max(0, p.lives), 68, 3, '#ffffff');
      Y.text(ctx, String(p.score).padStart(7, '0'), 142, 3, '#ffffff', 1, 'right');
      if (p.conts) Y.text(ctx, 'CONT ' + p.conts, 146, 12, '#9a9aa8');
      bar(ctx, 32, 12, 110, 7, p.hp / p.maxHp, p.hp < 30 && (this.frame >> 3) % 2 ? '#ff4040' : '#ffd23a');
      // super meter
      ctx.fillStyle = '#2a2030'; ctx.fillRect(32, 21, 110, 4);
      ctx.fillStyle = p.sup >= 100 ? ((this.frame >> 2) % 2 ? '#ffffff' : '#ffb612') : '#c98a10';
      ctx.fillRect(32, 21, Math.round(110 * p.sup / 100), 4);
      if (p.sup >= 100) Y.text(ctx, 'SUPER! [L]', 146, 20, (this.frame >> 3) % 2 ? '#ffb612' : '#ffffff');
      // weapon
      if (p.weapon) {
        const w = Y.WEAPONS[p.weapon.type];
        Y.text(ctx, w.name, 150, 4, '#ffffff');
        for (let i = 0; i < p.weapon.uses; i++) { ctx.fillStyle = '#ffb612'; ctx.fillRect(150 + i * 4, 13, 3, 3); }
        if (w.throwDmg) Y.text(ctx, 'L:THROW', 150 + Math.max(p.weapon.uses * 4, 0) + 4, 12, '#9a9aa8');
      }
      // hi score
      Y.text(ctx, 'HI ' + String(Math.max(this.hi, p.score)).padStart(7, '0'), W / 2 + 70, 3, '#9a9aa8', 1, 'center');
      // enemy target / boss
      const t = (this.boss && !this.cutscene && this.boss.hp > 0) ? this.boss : (this.targetT > 0 && this.target && !this.target.remove ? this.target : null);
      if (t) {
        const bw = t.isBoss ? 150 : 110;
        Y.text(ctx, t.name, W - 6, 3, t.isBoss ? '#ff6060' : '#ffffff', 1, 'right');
        bar(ctx, W - 6 - bw, 12, bw, 7, t.hp / t.maxHp, t.isBoss ? '#ff4040' : '#ff8a3a');
      }
      // banners
      if (this.bannerT > 0 && this.state === 'play') {
        const a = Math.min(1, this.bannerT / 30);
        ctx.globalAlpha = a;
        Y.textOutline(ctx, STAGE().subtitle, W / 2, 78, '#ffffff', 2, 'center');
        Y.textOutline(ctx, STAGE().name, W / 2, 96, '#ffb612', Y.fitScale(STAGE().name, 440, 3), 'center');
        ctx.globalAlpha = 1;
      }
      if (this.goT > 0 && !this.lock && (this.frame >> 4) % 2) {
        Y.textOutline(ctx, 'GO!', W - 54, 92, '#ffb612', 3, 'center');
        Y.textOutline(ctx, '>>>', W - 54, 118, '#ffffff', 2, 'center');
        Y.text(ctx, "GIT GOIN'!", W - 54, 134, '#ffffff', 1, 'center');
      }
    }
    drawPause(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
      Y.textOutline(ctx, 'PAUSED', W / 2, 40, '#ffb612', 3, 'center');
      if (!Y.Input.toastMsg) Y.text(ctx, 'TAKE A BREAK, GRAB A POP', W / 2, 66, '#ffffff', 1, 'center');
      ['RESUME', 'SOUND: ' + (Y.Sound.on() ? 'ON' : 'OFF'), 'PAD SETUP', 'WARP (STAGE SELECT)', 'QUIT TO TITLE'].forEach((o, i) => {
        const on = i === this.pauseI;
        Y.text(ctx, (on ? '> ' : '  ') + o, W / 2 - 60, 78 + i * 11, on ? '#ffb612' : '#c8c8d8');
      });
      drawControls(ctx, 136);
      const pad = Y.Input.last === 'pad';
      Y.text(ctx, pad ? 'D-PAD + ' + Y.btnName('confirm') + ': CHOOSE   ' + Y.btnName('back') + ': RESUME   SELECT: SOUND'
        : Y.Input.last === 'touch' ? 'PAD + HIT: CHOOSE   START/BACK: RESUME'
          : 'UP/DOWN + ENTER: CHOOSE   ESC/P: RESUME   M: SOUND', W / 2, 256, '#9a9aa8', 1, 'center');
    }
    drawToast(ctx) {
      // controller notes sit bottom centre, above the title's HI line, never over the logo or HUD (D52)
      const m = Y.Input.toastMsg;
      if (!m) return;
      // on the pause screen it takes the tagline's line, clear of the controls list
      const w = m.text.length * 6 + 16, x = Math.round(W / 2 - w / 2), y = this.state === 'pause' ? 61 : 230;
      ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(x, y, w, 14);
      ctx.fillStyle = '#ffb612'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + 13, w, 1);
      Y.text(ctx, m.text, W / 2, y + 4, '#ffffff', 1, 'center');
    }
    drawPadSetup(ctx) {
      const ps = this.ps;
      if (ps.from === 'pause') this.drawWorld(ctx); else Y.Title.drawCity(ctx, this);
      ctx.fillStyle = 'rgba(6,4,16,0.8)'; ctx.fillRect(0, 0, W, H);
      Y.textOutline(ctx, 'PAD SETUP', W / 2, 22, '#ffb612', 3, 'center');
      const pads = Y.Input.countedPads(), id = ps.id || Y.Input.lastPadId || (pads[0] && pads[0].id);
      Y.text(ctx, id ? padLabel(id) : 'PRESS ANY BUTTON ON YOUR CONTROLLER', W / 2, 52, id ? '#c8c8d8' : '#ffffff', 1, 'center');
      if (ps.phase === 'menu') {
        ['SET UP BUTTONS', 'RESET TO DEFAULT', 'BACK'].forEach((o, i) => {
          const on = i === ps.sel;
          Y.textOutline(ctx, (on ? '> ' : '  ') + o, W / 2 - 80, 82 + i * 20, on ? '#ffb612' : '#c8c8d8', 2);
        });
        Y.text(ctx, 'FOR USB PADS WHOSE BUTTONS LAND IN THE WRONG PLACES.', W / 2, 160, '#9a9aa8', 1, 'center');
        Y.text(ctx, 'PRESS EACH BUTTON IN TURN - THIS PAD REMEMBERS IT.', W / 2, 172, '#9a9aa8', 1, 'center');
        Y.text(ctx, 'HOLD ANY BUTTON 2 SECONDS DURING SETUP TO RESET.', W / 2, 184, '#9a9aa8', 1, 'center');
        return;
      }
      const step = PAD_STEPS[Math.min(ps.step, PAD_STEPS.length - 1)];
      Y.text(ctx, 'STEP ' + (ps.step + 1) + ' OF ' + PAD_STEPS.length, W / 2, 74, '#9a9aa8', 1, 'center');
      Y.textOutline(ctx, 'PRESS ' + step.label, W / 2, 96, '#ffffff', 2, 'center');
      Y.text(ctx, step.help, W / 2, 124, '#c8c8d8', 1, 'center');
      if (step.dir) {
        const left = Math.max(0, Math.ceil((240 - (ps.t - ps.stepT)) / 60));
        Y.text(ctx, 'OR WAIT ' + left + ' S TO KEEP THE D-PAD AS IT IS', W / 2, 140, '#9a9aa8', 1, 'center');
      }
      if (ps.note) Y.text(ctx, ps.note, W / 2, 160, '#ff6a50', 1, 'center');
      PAD_STEPS.forEach((st, i) => {
        const v = st.dir ? ps.map.dir && ps.map.dir[st.k] : ps.map[st.k];
        const txt = st.label + ' ' + (v == null ? '-' : v.b != null ? 'B' + (v.b + 1) : v.a != null ? 'AXIS ' + v.a + (v.s < 0 ? '-' : '+') : 'B' + (v + 1));
        Y.text(ctx, txt, 60 + (i % 4) * 100, 186 + Math.floor(i / 4) * 12, i === ps.step ? '#ffb612' : '#8a8a9a');
      });
      Y.text(ctx, 'ESC: CANCEL   HOLD ANY BUTTON 2 S: DEFAULT BUTTONS', W / 2, 246, '#9a9aa8', 1, 'center');
    }
    drawWarp(ctx) {
      this.bg.draw(ctx, Math.round(this.camX), this.frame);
      ctx.fillStyle = 'rgba(6,4,16,0.82)'; ctx.fillRect(0, 0, W, H);
      const w = this.warp, S = STAGES()[w.stage], pts = this.warpPoints(w.stage);
      Y.textOutline(ctx, 'WARP ZONE', W / 2, 22, '#ffb612', 3, 'center');
      Y.text(ctx, 'STAGE SELECT FOR TESTIN\' N\'AT', W / 2, 50, '#9a9aa8', 1, 'center');
      const rows = [
        ['STAGE', '< ' + S.subtitle + ': ' + S.name + ' >'],
        ['START AT', '< ' + pts[w.cp].label + ' >'],
        ['GOD MODE', w.god ? '< ON >' : '< OFF >'],
        ['', 'BACK TO TITLE'],
      ];
      rows.forEach(([a, b], i) => {
        const on = i === w.row, y = 70 + i * 19;
        if (on) { ctx.fillStyle = 'rgba(255,182,18,0.16)'; ctx.fillRect(40, y - 4, W - 80, 15); }
        Y.text(ctx, a, 150, y, on ? '#ffb612' : '#9a9aa8', 1, 'right');
        Y.text(ctx, b, 166, y, on ? '#ffffff' : '#c8c8d8');
      });
      // stage preview strip
      STAGES().forEach((st, i) => {
        const x = 16 + (i % 5) * 91, y = 140 + Math.floor(i / 5) * 25, on = i === w.stage;
        ctx.fillStyle = on ? '#ffb612' : '#3a3a4a'; ctx.fillRect(x - 2, y - 2, 88, 24);
        ctx.fillStyle = st.swatch || '#202030'; ctx.fillRect(x, y, 84, 20);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y + 9, 84, 11);
        Y.signText(ctx, st.subtitle, x, y + 1, 84, 9, { col: '#ffffff', padY: 1 });
        Y.signText(ctx, st.short || st.name, x, y + 10, 84, 10, { col: on ? '#ffb612' : '#e8e8f0', padY: 1, wrap: false });
      });
      Y.text(ctx, Y.Input.last === 'pad' ? 'D-PAD: ROW / CHANGE   ' + Y.btnName('confirm') + ': GO!   ' + Y.btnName('back') + ': BACK'
        : Y.Input.last === 'touch' ? 'PAD: ROW / CHANGE   HIT: GO!   BACK: BACK'
          : 'UP/DOWN: ROW   LEFT/RIGHT: CHANGE   ENTER: GO!   ESC/K: BACK', W / 2, 240, '#9a9aa8', 1, 'center');
      if ((this.frame >> 4) % 2) Y.text(ctx, Y.prompt('warp'), W / 2, 254, '#ffb612', 1, 'center');
    }
    drawEnding(ctx) {
      const t = this.endT;
      ctx.fillStyle = '#07050f'; ctx.fillRect(0, 0, W, H);
      // nothing is final yet: more stages are coming, and the Old Man is still out there
      const lines = [
        'MIDNIGHT. OAKLAND.',
        '',
        'THE LOOT STOSH WON BACK IS GOIN\' HOME,',
        'ONE NEIGHBORHOOD AT A TIME.',
        '',
        'BUT SOMEWHERE OUT THERE, AN OLD MAN IN A',
        'TOP HAT IS COUNTIN\' WHAT\'S LEFT...',
        'AND MAKIN\' PLANS.',
      ];
      lines.forEach((ln, i) => {
        const a = clamp((t - i * 30) / 30, 0, 1);
        if (a <= 0) return;
        ctx.globalAlpha = a; Y.text(ctx, ln, W / 2, 16 + i * 11, i === 0 ? '#ffb612' : '#ffffff', 1, 'center');
      });
      ctx.globalAlpha = clamp((t - 270) / 40, 0, 1);
      Y.drawFigure(ctx, Y.STYLES.stosh, (t >> 5) % 2 ? Y.POSES.idle : Y.POSES.taunt, W / 2, 236, 1, { time: t });
      Y.textOutline(ctx, 'TO BE CONTINUED...', W / 2, 130, '#ffb612', 2, 'center');
      Y.text(ctx, 'SCORE ' + this.player.score, W / 2, 248, '#ffffff', 1, 'center');
      ctx.globalAlpha = 1;
      if (t > 320 && (this.frame >> 4) % 2) Y.text(ctx, Y.prompt('press'), W - 8, H - 12, '#6a6a7a', 1, 'right');
    }
    drawContinue(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, W, H);
      Y.textOutline(ctx, 'CONTINUE?', W / 2, 70, '#ffb612', 3, 'center');
      Y.textOutline(ctx, String(Math.max(0, Math.ceil(this.contT / 60) - 1)), W / 2, 110, '#ffffff', 5, 'center');
      Y.text(ctx, Y.prompt('jagoff'), W / 2, 170, (this.frame >> 4) % 2 ? '#ffffff' : '#ffb612', 1, 'center');
    }
    drawGameOver(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, W, H);
      Y.textOutline(ctx, 'GAME OVER', W / 2, 90, '#ff4040', 4, 'center');
      Y.text(ctx, 'YINZ GOT JAGOFFED.', W / 2, 136, '#ffffff', 1, 'center');
      Y.text(ctx, 'SCORE ' + this.player.score, W / 2, 156, '#ffb612', 1, 'center');
    }
    drawClear(ctx) {
      const t = this.clearT;
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.6, t / 80)})`; ctx.fillRect(0, 31, W, H - 31);
      Y.textOutline(ctx, 'STAGE CLEAR!', W / 2, 52, '#ffb612', 3, 'center');
      Y.text(ctx, STAGE().clearLine, W / 2, 82, '#ffffff', 1, 'center');
      if (t > 60) {
        Y.text(ctx, 'LIFE BONUS', 150, 106, '#ffffff'); Y.text(ctx, String(Math.min(this.lifeBonus, Math.floor(this.lifeBonus * (t - 60) / 100))), 330, 106, '#ffd23a', 1, 'right');
        Y.text(ctx, 'TIME BONUS', 150, 120, '#ffffff'); Y.text(ctx, String(Math.min(this.timeBonus, Math.floor(this.timeBonus * (t - 60) / 100))), 330, 120, '#ffd23a', 1, 'right');
        Y.text(ctx, 'SCORE', 150, 140, '#ffffff'); Y.text(ctx, String(this.player.score), 330, 140, '#ffb612', 1, 'right');
      }
      if (t > 200) {
        const nx = STAGES()[this.stageI + 1];
        Y.text(ctx, nx ? 'NEXT UP...' : 'THAT\'S THE LAST OF \'EM...', W / 2, 172, '#9a9aa8', 1, 'center');
        if (nx) { const s = nx.subtitle + ': ' + nx.name; Y.textOutline(ctx, s, W / 2, 186, '#ffffff', Y.fitScale(s, 440, 2), 'center'); }
        if ((this.frame >> 4) % 2) Y.text(ctx, Y.prompt('press'), W / 2, 214, '#ffb612', 1, 'center');
      }
    }

    // ------------------------------------------------------------ title & story
    titleRowAt(y) { // the title menu row under screen row y, or -1
      for (let i = 0; i < TITLE_MENU.length; i++) { const ry = 146 + i * 17; if (y >= ry - 2 && y < ry + 15) return i; }
      return -1;
    }
    drawTitle(ctx) {
      // Dahntahn at night, no characters (D45); our own logo (D46)
      const t = this.titleT;
      Y.Title.drawCity(ctx, this);
      this.drawSnow(ctx);
      Y.Title.drawLogo(ctx, t);
      // a soft dark band under the menu so it reads over the street's clutter
      ctx.fillStyle = 'rgba(4,3,14,0.5)'; ctx.fillRect(0, 140, W, 52);
      ctx.fillStyle = 'rgba(4,3,14,0.25)'; ctx.fillRect(0, 136, W, 4); ctx.fillRect(0, 192, W, 4);
      TITLE_MENU.forEach((o, i) => {
        const on = i === this.menuI, y = 146 + i * 17;
        const cx = W / 2 - Math.max(...TITLE_MENU.map((m) => m.length)) * 6 - 12; // left of the widest row
        if (on && !((t >> 4) % 2)) Y.textOutline(ctx, '>', cx, y, '#ffb612', 2, 'center', '#000000');
        Y.textOutline(ctx, o, W / 2, y, on ? '#ffffff' : '#8a8aa4', 2, 'center', '#000000');
      });
      if ((t >> 5) % 3 !== 2) Y.textOutline(ctx, Y.prompt('press'), W / 2, 206, '#ffb612', 1, 'center', '#000000');
      Y.textOutline(ctx, 'HI ' + String(this.hi).padStart(7, '0'), W / 2, 254, '#ffd860', 1, 'center', '#000000');
    }
    drawStory(ctx) {
      ctx.fillStyle = '#07050f'; ctx.fillRect(0, 0, W, H);
      const S = STAGE();
      if (S.snow) this.drawSnow(ctx);
      const lines = S.story, t = this.storyT, full = lines.length * 40 + 40;
      lines.forEach((ln, i) => {
        const a = clamp((t - i * 40) / 30, 0, 1);
        if (a <= 0) return;
        ctx.globalAlpha = a;
        Y.text(ctx, ln, W / 2, 30 + i * 14, i === 0 ? '#ffb612' : '#ffffff', 1, 'center');
      });
      ctx.globalAlpha = clamp((t - full) / 40, 0, 1);
      Y.textOutline(ctx, S.storyTitle[0], W / 2, 190, '#ffb612', Y.fitScale(S.storyTitle[0], 400, 3), 'center');
      Y.text(ctx, S.storyTitle[1], W / 2, 218, '#ffffff', 1, 'center');
      ctx.globalAlpha = 1;
      if (t > 40 && (this.frame >> 4) % 2) Y.text(ctx, t < full + 80 ? Y.prompt('skip') : Y.prompt('press'), W - 8, H - 12, '#6a6a7a', 1, 'right');
    }
  }

  function bar(ctx, x, y, w, h, frac, col) {
    ctx.fillStyle = '#000000'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#4a1414'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.fillRect(x, y, Math.round(w * clamp(frac, 0, 1)), h);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y, Math.round(w * clamp(frac, 0, 1)), 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 10; i < w; i += 10) ctx.fillRect(x + i, y, 1, h);
  }
  function wrap(s, n) {
    const words = s.split(' '), out = [];
    let cur = '';
    for (const wd of words) { if ((cur + ' ' + wd).trim().length > n) { out.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }
    if (cur) out.push(cur);
    return out;
  }
  function drawControls(ctx, y) {
    const n = Y.btnName;
    const rows = Y.Input.last === 'pad' ? [
      ['MOVE', 'D-PAD / LEFT STICK'], ['ATTACK / PICK UP', n('attack') === 'B' ? 'B or X  (RIGHT / LEFT)' : n('attack')],
      ['JUMP', n('jump') === 'A' ? 'A  (BOTTOM)' : n('jump')],
      ['SPECIAL (TOWEL SPIN)', (n('special') === 'Y' ? 'Y, LB or RB' : n('special')) + '  (COSTS A LITTLE HEALTH)'], ['SUPER (METER FULL)', 'SPECIAL - PIEROGI STAMPEDE!'],
      ['THROW WEAPON', 'SPECIAL WHILE HOLDING ONE'], ['RUN', 'DOUBLE-TAP LEFT / RIGHT'], ['BACK ATTACK', 'ATTACK + JUMP TOGETHER'],
      ['GRAB', 'WALK INTO AN ENEMY'], ['THROW', 'GRAB + BACK + ATTACK'],
    ] : [
      ['MOVE', 'ARROWS / WASD'], ['ATTACK / PICK UP', 'J  or  Z'], ['JUMP', 'K  /  X  /  SPACE'],
      ['SPECIAL (TOWEL SPIN)', 'L  or  C   (COSTS A LITTLE HEALTH)'], ['SUPER (METER FULL)', 'L   - PIEROGI STAMPEDE!'],
      ['THROW WEAPON', 'L WHILE HOLDING ONE'], ['RUN', 'DOUBLE-TAP LEFT / RIGHT'], ['BACK ATTACK', 'ATTACK + JUMP TOGETHER'],
      ['GRAB', 'WALK INTO AN ENEMY'], ['THROW', 'GRAB + BACK + ATTACK'],
    ];
    rows.forEach(([a, b], i) => { Y.text(ctx, a, W / 2 - 10, y + i * 11, '#ffb612', 1, 'right'); Y.text(ctx, b, W / 2 + 6, y + i * 11, '#ffffff'); });
  }

  function padLabel(id) {
    // pad ids are long vendor strings; keep the readable part, letters and digits only
    const s = String(id).replace(/\(.*?\)/g, ' ').replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase();
    return (s || 'CONTROLLER').slice(0, 44);
  }

  Y.Game = Game;
})(window.Y);
