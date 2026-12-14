'use strict';
// Game flow: title → story → stage → boss → clear. Camera locks, waves, effects and HUD.
(function (Y) {
  const { W, H } = Y;
  const { clamp, rand, randi, choice, sign } = Y;
  const STAGE = () => Y.STAGE1;

  class Game {
    constructor() {
      this.bg = new Y.Background();
      this.frame = 0;
      this.state = 'title';
      this.titleT = 0;
      this.hi = +(localStorage.getItem('yinz_hi') || 50000);
      this.snow = [];
      for (let i = 0; i < 90; i++) this.snow.push({ x: rand(0, W), y: rand(0, H), s: rand(0.3, 1), ph: rand(0, 6) });
      this.newRun();
    }

    // ------------------------------------------------------------ setup
    newRun() { this.player = new Y.Player(); this.resetStage(); }
    resetStage() {
      this.camX = 0; this.enemies = []; this.items = []; this.props = []; this.projs = []; this.fx = []; this.bubbles = [];
      this.stamp = null; this.secI = 0; this.lock = null; this.spawnQ = []; this.waveI = 0;
      this.hitstop = 0; this.shake = 0; this.target = null; this.targetT = 0; this.goT = 0;
      this.cutscene = null; this.boss = null; this.bossDead = false; this.bossDeadT = 0; this.time = 0; this.bannerT = 200; this.flashT = 0;
      const S = STAGE();
      S.props.forEach(([type, x, y, drop]) => this.props.push(new Y.Prop(type, x, y, drop)));
      S.items.forEach(([kind, type, x, y]) => this.items.push(new Y.Item(kind, type, x, y)));
      const p = this.player;
      p.x = 70; p.y = 226; p.z = 0; p.set('idle'); p.facing = 1; p.weapon = null;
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
    dropItem(kind, type, x, y, uses, z) { this.items.push(new Y.Item(kind, type, x, y, uses, z || 0)); }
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
      const max = live >= 5 ? 3 : 2;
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
      const x = side === 'L' ? this.camX - 30 : this.camX + W + 30;
      const y = randi(Y.FLOOR_TOP + 6, Y.FLOOR_BOT - 4);
      const e = new Y.Enemy(type, x, y);
      e.facing = side === 'L' ? 1 : -1;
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
      }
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
      p.hp = p.maxHp; p.x = this.camX + 100; p.y = 226; p.z = 160; p.vz = 0; p.vx = p.vy = 0;
      p.weapon = null; p.grabbed = null; p.holder = null; p.set('respawn'); p.inv = 160; p.blinkOn = true;
      this.popup(p.x, 150, "STOSH IS BACK N'AT!", '#ffb612');
    }

    // ------------------------------------------------------------ main update
    update() {
      this.frame++;
      const I = Y.Input;
      if (I.pressed.mute) Y.Audio.toggleMute();
      this.updateSnow();
      switch (this.state) {
        case 'title': this.updateTitle(I); break;
        case 'story': this.updateStory(I); break;
        case 'play': this.updatePlay(I); break;
        case 'pause': if (I.pressed.start) { this.state = 'play'; Y.Audio.sfx('select'); } break;
        case 'continue': this.updateContinue(I); break;
        case 'gameover': this.goT2++; if (this.goT2 > 300 || (this.goT2 > 60 && I.pressed.start)) this.toTitle(); break;
        case 'clear': this.updateClear(I); break;
      }
    }
    toTitle() {
      this.state = 'title'; this.titleT = 0; this.newRun(); Y.Audio.music('title');
    }
    updateTitle(I) {
      this.titleT++;
      if (this.titleT === 1) Y.Audio.music('title');
      this.camX = (this.titleT * 0.5) % 3800;
      if (I.pressed.start || (this.titleT > 30 && I.pressed.attack)) { Y.Audio.sfx('select'); this.state = 'story'; this.storyT = 0; this.newRun(); }
    }
    updateStory(I) {
      this.storyT++;
      if (this.storyT > 20 && (I.pressed.start || I.pressed.attack || I.pressed.jump)) {
        if (this.storyT < 520) { this.storyT = 520; return; }
        this.beginStage();
      }
      if (this.storyT > 1400) this.beginStage();
    }
    beginStage() {
      this.state = 'play'; this.resetStage(); this.bannerT = 200; Y.Audio.music('stage'); Y.Audio.sfx('go');
    }
    updateContinue(I) {
      this.contT--;
      if (this.contT % 60 === 0) Y.Audio.sfx('tick');
      if (I.pressed.start || I.pressed.attack) {
        const p = this.player;
        p.lives = 2; p.score = 0; p.sup = 50;
        this.state = 'play'; this.respawn(); Y.Audio.sfx('select');
        Y.Audio.music(this.boss && !this.bossDead && !this.cutscene ? 'boss' : 'stage');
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
      if (this.clearT > 200 && I.pressed.start) this.toTitle();
    }
    saveHi() {
      if (this.player.score > this.hi) { this.hi = this.player.score; try { localStorage.setItem('yinz_hi', String(this.hi)); } catch (e) { /* private mode */ } }
    }

    updatePlay(I) {
      if (I.pressed.start && !this.cutscene) { this.state = 'pause'; Y.Audio.sfx('select'); return; }
      if (this.bannerT > 0) this.bannerT--;
      if (this.flashT > 0) this.flashT--;
      if (this.hitstop > 0) { this.hitstop--; this.updateFx(); I.carry(); return; }
      // slow motion after the boss falls
      if (this.bossDead) { this.bossDeadT++; if (this.bossDeadT < 90 && this.bossDeadT % 3) { this.updateFx(); I.carry(); return; } }
      if (!this.cutscene && !this.bossDead) this.time++;

      this.player.update(this);
      for (const e of this.enemies) e.update(this);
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
      if (this.bossDead && this.bossDeadT > 200 && this.state === 'play') {
        this.state = 'clear'; this.clearT = 0; Y.Audio.jingle();
        this.player.set('victory'); this.player.weapon = null; this.player.vx = this.player.vy = 0;
      }
    }
    updateCamera() {
      const p = this.player;
      if (!this.lock && !this.bossDead) {
        const target = p.x - W * 0.45;
        if (target > this.camX) this.camX = Math.min(target, this.camX + 3.2);
        this.camX = Math.min(this.camX, Y.STAGE_W - W);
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
      const b = new Y.Boss(this.camX + W + 50, 224);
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
      this.bubbles = this.bubbles.filter((b) => b.t < b.life && !b.ent.remove && b.ent.hp > 0);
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
        case 'story': this.drawStory(ctx); break;
        default:
          this.drawWorld(ctx);
          this.drawHUD(ctx);
          if (this.state === 'pause') this.drawPause(ctx);
          if (this.state === 'continue') this.drawContinue(ctx);
          if (this.state === 'gameover') this.drawGameOver(ctx);
          if (this.state === 'clear') this.drawClear(ctx);
      }
    }
    drawWorld(ctx) {
      const sx = this.shake ? rand(-this.shake, this.shake) : 0, sy = this.shake ? rand(-this.shake, this.shake) * 0.6 : 0;
      ctx.save(); ctx.translate(Math.round(sx), Math.round(sy));
      const cam = Math.round(this.camX);
      this.bg.draw(ctx, cam, this.frame);
      const list = [].concat(this.props, this.items, this.enemies, [this.player], this.projs, this.stamp ? this.stamp.drawables() : []);
      for (const e of list) e.drawShadow(ctx, cam);
      list.sort((a, b) => a.y - b.y);
      for (const e of list) e.draw(ctx, cam, this);
      this.drawFx(ctx, cam);
      this.drawBubbles(ctx, cam);
      this.drawSnow(ctx);
      ctx.restore();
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
          if (k > 0.75 && (f.t >> 1) % 2) continue;
          Y.text(ctx, f.text, f.x - cam, f.y, f.col, f.sc, 'center');
        }
      }
    }
    drawBubbles(ctx, cam) {
      for (const b of this.bubbles) {
        const e = b.ent, txt = b.text;
        const w = Y.textWidth(txt, 1) + 8, x = clamp(Math.round(e.x - cam - w / 2), 2, W - w - 2), y = Math.round(e.y - e.z - e.h - 22);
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
      Y.drawHeadOnly(ctx, Y.STYLES[who === 'STOSH' ? 'stosh' : 'boss'], bx + 20, by + 22, 11);
      ctx.restore();
      Y.text(ctx, who, bx + 42, by + 5, who === 'STOSH' ? '#ffb612' : '#ff6060');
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
        Y.textOutline(ctx, STAGE().name, W / 2, 96, '#ffb612', 4, 'center');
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
      Y.textOutline(ctx, 'PAUSED', W / 2, 60, '#ffb612', 3, 'center');
      Y.text(ctx, 'TAKE A BREAK, GRAB A POP', W / 2, 90, '#ffffff', 1, 'center');
      drawControls(ctx, 112);
      Y.text(ctx, 'ENTER: RESUME     M: MUTE', W / 2, 238, '#9a9aa8', 1, 'center');
    }
    drawContinue(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, W, H);
      Y.textOutline(ctx, 'CONTINUE?', W / 2, 70, '#ffb612', 3, 'center');
      Y.textOutline(ctx, String(Math.max(0, Math.ceil(this.contT / 60) - 1)), W / 2, 110, '#ffffff', 5, 'center');
      Y.text(ctx, 'PRESS START, JAGOFF!', W / 2, 170, (this.frame >> 4) % 2 ? '#ffffff' : '#ffb612', 1, 'center');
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
      Y.text(ctx, "DAHNTAHN'S REDD UP... FER NAH.", W / 2, 82, '#ffffff', 1, 'center');
      if (t > 60) {
        Y.text(ctx, 'LIFE BONUS', 150, 106, '#ffffff'); Y.text(ctx, String(Math.min(this.lifeBonus, Math.floor(this.lifeBonus * (t - 60) / 100))), 330, 106, '#ffd23a', 1, 'right');
        Y.text(ctx, 'TIME BONUS', 150, 120, '#ffffff'); Y.text(ctx, String(Math.min(this.timeBonus, Math.floor(this.timeBonus * (t - 60) / 100))), 330, 120, '#ffd23a', 1, 'right');
        Y.text(ctx, 'SCORE', 150, 140, '#ffffff'); Y.text(ctx, String(this.player.score), 330, 140, '#ffb612', 1, 'right');
      }
      if (t > 200) {
        Y.text(ctx, 'TO BE CONTINUED IN...', W / 2, 172, '#9a9aa8', 1, 'center');
        Y.textOutline(ctx, 'STAGE 2: THE STRIP', W / 2, 186, '#ffffff', 2, 'center');
        if ((this.frame >> 4) % 2) Y.text(ctx, 'PRESS START', W / 2, 214, '#ffb612', 1, 'center');
      }
    }

    // ------------------------------------------------------------ title & story
    drawTitle(ctx) {
      this.bg.draw(ctx, Math.round(this.camX), this.frame);
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, 'rgba(5,3,15,0.55)'); gr.addColorStop(0.6, 'rgba(5,3,15,0.25)'); gr.addColorStop(1, 'rgba(5,3,15,0.85)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      this.drawSnow(ctx);
      // hero + rogues
      const t = this.titleT;
      Y.drawFigure(ctx, Y.STYLES.stosh, (t >> 5) % 2 ? Y.POSES.victory : Y.POSES.idle, 70, 238, 1, { time: t });
      Y.drawFigure(ctx, Y.STYLES.boss, Y.POSES.taunt, 420, 238, -1, { time: t });
      Y.drawFigure(ctx, Y.STYLES.stelko, Y.POSES.idle, 372, 244, -1, {});
      Y.drawFigure(ctx, Y.STYLES.nan, Y.POSES.idle2, 452, 250, -1, {});
      // logo
      const bob = Math.round(Math.sin(t * 0.05) * 2);
      Y.textOutline(ctx, 'STREETS OF', W / 2, 26 + bob, '#ffffff', 3, 'center');
      Y.textOutline(ctx, 'YINZ', W / 2 + 3, 56 + bob, '#141414', 8, 'center', '#141414');
      Y.textOutline(ctx, 'YINZ', W / 2, 52 + bob, '#ffb612', 8, 'center');
      ctx.fillStyle = '#ffb612'; ctx.fillRect(W / 2 - 110, 116, 220, 2);
      Y.text(ctx, "A DAHNTAHN PITTSBURGH BEAT 'EM UP", W / 2, 124, '#ffffff', 1, 'center');
      if ((t >> 5) % 2) Y.textOutline(ctx, 'PRESS ENTER', W / 2, 150, '#ffffff', 2, 'center');
      Y.text(ctx, 'MOVE ARROWS/WASD   ATTACK J/Z   JUMP K/X/SPACE   SPECIAL L/C', W / 2, 178, '#c8c8d8', 1, 'center');
      Y.text(ctx, 'HI ' + String(this.hi).padStart(7, '0'), W / 2, 194, '#ffb612', 1, 'center');
    }
    drawStory(ctx) {
      ctx.fillStyle = '#07050f'; ctx.fillRect(0, 0, W, H);
      this.drawSnow(ctx);
      const lines = [
        'DECEMBER. DAHNTAHN PITTSBURGH.',
        '',
        'BOSS JAGGERBUSH AND HIS GANG OF JAGOFFS',
        'HAVE TAKEN OVER THE STREETS.',
        '',
        "THEY'RE STEALIN' SHOVELED PARKING SPOTS,",
        "SWIPIN' PIEROGIES, AND CUTTIN' IN LINE",
        'AT THE WEDDING COOKIE TABLE.',
        '',
        'ONE YINZER HAS HAD ENOUGH.',
      ];
      const t = this.storyT;
      lines.forEach((ln, i) => {
        const a = clamp((t - i * 40) / 30, 0, 1);
        if (a <= 0) return;
        ctx.globalAlpha = a;
        Y.text(ctx, ln, W / 2, 30 + i * 14, i === 0 ? '#ffb612' : '#ffffff', 1, 'center');
      });
      ctx.globalAlpha = clamp((t - 440) / 40, 0, 1);
      Y.textOutline(ctx, 'STOSH KOWALSKI', W / 2, 190, '#ffb612', 3, 'center');
      Y.text(ctx, "412 'TIL HE DIES", W / 2, 218, '#ffffff', 1, 'center');
      ctx.globalAlpha = 1;
      if (t > 40 && (this.frame >> 4) % 2) Y.text(ctx, t < 520 ? 'PRESS ENTER TO SKIP' : 'PRESS ENTER', W - 8, H - 12, '#6a6a7a', 1, 'right');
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
    const rows = [
      ['MOVE', 'ARROWS / WASD'], ['ATTACK / PICK UP', 'J  or  Z'], ['JUMP', 'K  /  X  /  SPACE'],
      ['SPECIAL (TOWEL SPIN)', 'L  or  C   (COSTS A LITTLE HEALTH)'], ['SUPER (METER FULL)', 'L   - PIEROGI STAMPEDE!'],
      ['THROW WEAPON', 'L WHILE HOLDING ONE'], ['RUN', 'DOUBLE-TAP LEFT / RIGHT'], ['BACK ATTACK', 'ATTACK + JUMP TOGETHER'],
      ['GRAB', 'WALK INTO AN ENEMY'], ['THROW', 'GRAB + BACK + ATTACK'],
    ];
    rows.forEach(([a, b], i) => { Y.text(ctx, a, W / 2 - 10, y + i * 11, '#ffb612', 1, 'right'); Y.text(ctx, b, W / 2 + 6, y + i * 11, '#ffffff'); });
  }

  Y.Game = Game;
})(window.Y);
