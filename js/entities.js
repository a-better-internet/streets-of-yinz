'use strict';
// Fighters (player, enemies, boss), items, breakables, projectiles.
(function (Y) {
  const { clamp, rand, randi, choice, sign } = Y;
  const GRAV = Y.GRAV;

  function A(o) {
    const a = Object.assign({ dur: 20, active: [5, 8], dmg: 5, r: [6, 30], zr: [22, 50], depth: 10, kb: 1.4, kd: false, stun: 16,
      hs: 4, sfx: 'punch', pose: 'jab', wind: 'jabWind', lift: 3.4 }, o);
    a.r = [a.r[0] * Y.REACH, a.r[1] * Y.REACH];
    return a;
  }
  Y.mkAtk = A;

  // ------------------------------------------------------------------ player moves
  Y.PATK = {
    jab: A({ dur: 13, active: [3, 5], dmg: 4, stun: 20, pose: 'jab', wind: 'jabWind' }),
    jab2: A({ dur: 13, active: [3, 5], dmg: 4, stun: 20, pose: 'cross', wind: 'crossWind' }),
    hook: A({ dur: 17, active: [4, 7], dmg: 6, stun: 22, pose: 'upper', wind: 'upperWind', kb: 1.6 }),
    kick: A({ dur: 24, active: [6, 10], dmg: 9, kd: true, kb: 3.4, pose: 'kick', wind: 'kickWind', zr: [10, 42], r: [6, 38], hs: 6, sfx: 'hit' }),
    jumpKick: A({ dmg: 10, kd: true, kb: 3, zr: [-4, 42], r: [0, 34], pose: 'jumpKick', wind: 'jumpKick', hs: 5, sfx: 'hit', depth: 12 }),
    runAtk: A({ dur: 26, active: [3, 16], dmg: 10, kd: true, kb: 3.6, pose: 'charge', wind: 'charge', r: [0, 28], sfx: 'hit', hs: 6 }),
    back: A({ dur: 18, active: [4, 9], dmg: 8, kd: true, kb: 3, r: [-32, -2], pose: 'elbow', wind: 'elbowWind', sfx: 'hit' }),
    spin: A({ dur: 34, active: [4, 28], dmg: 6, kd: true, kb: 3.2, r: [-36, 36], zr: [0, 56], pose: 'spin', wind: 'spin', sfx: 'hit', multi: 8, omni: true, spin: true, depth: 14 }),
  };
  Y.weaponAtk = function (type) {
    const w = Y.WEAPONS[type];
    if (!w._atk) w._atk = A({ dur: w.dur, active: w.active, dmg: w.dmg, r: [2, w.reach], zr: [6, 54], kd: w.kd, kb: w.kd ? 3.2 : 1.8,
      stun: w.stun || 20, sfx: w.sfx, pose: w.stab ? 'stab' : 'swing', wind: w.stab ? 'jabWind' : 'swingWind', hs: w.kd ? 7 : 5, weapon: true, depth: 12 });
    return w._atk;
  };

  // ------------------------------------------------------------------ enemy moves
  Y.EATK = {
    punch: A({ dur: 30, active: [12, 15], dmg: 5, stun: 18, pose: 'jab', wind: 'jabWind' }),
    hook: A({ dur: 34, active: [14, 17], dmg: 8, stun: 22, pose: 'upper', wind: 'upperWind', kb: 1.8 }),
    kick: A({ dur: 36, active: [15, 19], dmg: 9, kd: true, kb: 3, pose: 'kick', wind: 'kickWind', zr: [10, 42], r: [6, 36], sfx: 'hit', hs: 5 }),
    slap: A({ dur: 22, active: [9, 11], dmg: 5, stun: 14, pose: 'cross', wind: 'crossWind' }),
    slash: A({ dur: 28, active: [11, 14], dmg: 8, stun: 18, pose: 'stab', wind: 'swingWind', sfx: 'slash', r: [6, 32] }),
    shovelSwing: A({ dur: 42, active: [19, 23], dmg: 11, kd: true, kb: 3, r: [8, 46], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 6 }),
    chairSmash: A({ dur: 46, active: [22, 26], dmg: 14, kd: true, kb: 3.2, r: [6, 40], pose: 'swing', wind: 'swingWind', sfx: 'crash', hs: 7 }),
    axe: A({ dur: 52, active: [26, 30], dmg: 16, kd: true, kb: 3.5, r: [6, 44], zr: [6, 64], pose: 'slamHit', wind: 'slam', sfx: 'hit', hs: 8, depth: 13 }),
    dropkick: A({ dmg: 10, kd: true, kb: 3.5, r: [0, 32], zr: [-6, 44], pose: 'dropkick', sfx: 'hit', hs: 6 }),
    lunge: A({ dmg: 9, stun: 20, r: [4, 34], pose: 'stab', sfx: 'slash' }),
    charge: A({ dmg: 14, kd: true, kb: 4.5, lift: 4, r: [-4, 28], zr: [0, 64], pose: 'charge', sfx: 'hit', hs: 8, depth: 13 }),
    nanKick: A({ dmg: 8, kd: true, kb: 3, r: [0, 30], zr: [-6, 42], pose: 'jumpKick', sfx: 'hit', depth: 12 }),
    bossJab: A({ dur: 26, active: [11, 14], dmg: 9, stun: 22, r: [6, 44], zr: [20, 80], pose: 'jab', wind: 'jabWind', depth: 13 }),
    bossUpper: A({ dur: 42, active: [17, 21], dmg: 14, kd: true, kb: 3.6, lift: 4.6, r: [6, 46], zr: [10, 80], pose: 'upper', wind: 'upperWind', sfx: 'hit', hs: 8, depth: 13 }),
    bossCombo: null,
  };
  const THROWN_HIT = A({ dmg: 10, kd: true, kb: 3, lift: 3.4, sfx: 'hit', hs: 5 });
  const STAMPEDE_HIT = A({ dmg: 40, kd: true, kb: 5, lift: 5, sfx: 'hit', hs: 3 });
  const RESPAWN_HIT = A({ dmg: 4, kd: true, kb: 3.5, lift: 4, sfx: 'hit', hs: 2 });

  const NOHIT = new Set(['fall', 'down', 'getup', 'dead', 'thrown', 'enter', 'intro', 'respawn', 'super', 'victory']);

  // ================================================================== Fighter
  class Fighter {
    constructor(o) {
      this.x = 0; this.y = 220; this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0; this.facing = 1;
      this.state = 'idle'; this.t = 0; this.anim = 0; this.hp = 100; this.maxHp = 100; this.inv = 0; this.flash = 0;
      this.weapon = null; this.remove = false; this.hitList = new Set(); this.atk = null; this.stun = 0; this.bounced = 0;
      this.moving = false; this.poseK = 0.35; this.drawFace = null; this.blinkOn = false;
      Object.assign(this, o);
      this.style = typeof this.style === 'string' ? Y.STYLES[this.style] : this.style;
      this.scale = this.style.scale || 1; this.bulk = this.style.bulk || 1;
      this.pose = Y.copyPose(Y.POSES.idle); this.hurtPose = 'hurt';
    }
    get h() { return 50 * this.scale * Y.FIG; }
    get w() { return 8 * this.scale * Y.FIG * Math.min(1.4, this.bulk); }
    set(s) { this.state = s; this.t = 0; this.hitList.clear(); }
    move() {
      let landed = false;
      this.x += this.vx; this.y += this.vy;
      if (this.z > 0 || this.vz > 0) {
        this.vz -= GRAV; this.z += this.vz;
        if (this.z <= 0) { this.z = 0; this.vz = 0; landed = true; }
      }
      this.y = clamp(this.y, Y.FLOOR_TOP, Y.FLOOR_BOT);
      return landed;
    }
    hittable() { return !this.remove && this.inv <= 0 && !NOHIT.has(this.state); }
    knockDown(G, dir, kb, lift) {
      this.dropWeapon(G);
      this.set('fall');
      this.vz = lift || 3.4; this.z = Math.max(this.z, 1);
      this.vx = dir * (kb || 2.5); this.vy = 0; this.facing = -dir; this.bounced = 0;
    }
    dropWeapon(G) {
      if (!this.weapon) return;
      G.dropItem('weapon', this.weapon.type, this.x, this.y, this.weapon.uses, this.z + 24);
      this.weapon = null;
    }
    fallUpdate(G) {
      const landed = this.move();
      if (landed) {
        if (this.bounced < 1 && Math.abs(this.vx) > 0.6) {
          this.bounced++; this.vz = 1.9; this.z = 0.1; this.vx *= 0.45;
          Y.Audio.sfx('thud'); G.dust(this.x, this.y); G.shakeIt(this.heavy ? 6 : 2);
        } else {
          this.vx = 0; this.set('down'); G.dust(this.x, this.y);
          return true;
        }
      }
      return false;
    }
    stance() { return (this.anim >> 5) % 2 ? Y.POSES.idle2 : Y.POSES.idle; }
    targetPose() {
      const P = Y.POSES, t = this.t;
      switch (this.state) {
        case 'idle': return this.moving ? Y.walkPose(this.anim * 0.21 * (this.walkRate || 1)) : this.stance();
        case 'walk': case 'enter': return Y.walkPose(this.anim * 0.21 * (this.walkRate || 1));
        case 'run': return Y.walkPose(this.anim * 0.34, 0.95, 0.34);
        case 'attack': {
          const a = this.atk;
          if (t < a.active[0]) return P[a.wind];
          if (t <= a.active[1] + 4) return P[a.pose];
          return this.stance();
        }
        case 'hurt': return P[this.hurtPose];
        case 'fall': case 'thrown': return P.fall;
        case 'down': case 'dead': return P.down;
        case 'getup': return t < 9 ? P.crouch : P.land;
        case 'grabbed': return P.hurt2;
        case 'held': return P.held;
        case 'dizzy': return P.dizzy;
        case 'land': case 'prejump': return P.land;
        case 'jump': return P.jump;
        case 'victory': return P.victory;
        default: return P.idle;
      }
    }
    updatePose() {
      const tp = this.targetPose();
      const fast = this.state === 'attack' && this.atk && this.t >= this.atk.active[0] - 1;
      this.pose = Y.lerpPose(this.pose, tp, fast ? 0.65 : this.poseK);
    }
    drawShadow(ctx, cam) {
      const sc = Math.max(0.35, 1 - this.z / 120);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(Math.round(this.x - cam), Math.round(this.y), 13 * this.scale * Y.FIG * Math.min(1.4, this.bulk) * sc, 4 * sc, 0, 0, 7);
      ctx.fill();
    }
    draw(ctx, cam, G) {
      if (this.blink && (G.frame >> 2) % 2) return;
      if (this.inv > 0 && this.blinkOn && (G.frame >> 2) % 2) return;
      let x = this.x - cam;
      if (this.shakeX) x += (G.frame % 2 ? 1 : -1) * this.shakeX;
      Y.drawFigure(ctx, this.style, this.pose, x, this.y - this.z, this.drawFace || this.facing,
        { flash: this.flash > 0 ? '#ffffff' : this.tint || null, weapon: this.weapon && this.weapon.type, time: G.frame });
    }
  }

  // ================================================================== Player
  class Player extends Fighter {
    constructor() {
      super({ team: 'player', style: 'stosh', x: 70, y: 226, hp: 100, maxHp: 100 });
      this.name = 'STOSH'; this.lives = 3; this.score = 0; this.sup = 0;
      this.combo = 0; this.comboT = 99; this.connected = false; this.buf = false;
      this.tapL = -99; this.tapR = -99; this.jumpF = -99; this.hurtCount = 0; this.hurtT = 0;
      this.grabbed = null; this.grabT = 0; this.knees = 0; this.mash = 0; this.holder = null;
    }
    targetable() { return this.hp > 0 && !['dead', 'respawn', 'down', 'fall'].includes(this.state); }
    alive() { return this.hp > 0 && this.state !== 'dead'; }

    update(G) {
      const I = Y.Input;
      this.t++; this.anim++; this.comboT++;
      if (this.inv > 0) this.inv--; if (this.flash > 0) this.flash--;
      if (this.hurtT > 0) this.hurtT--; else this.hurtCount = 0;
      this.poseK = 0.35; this.drawFace = null; this.shakeX = 0;

      if (G.cutscene && ['idle', 'walk', 'run', 'land'].includes(this.state)) {
        this.state = 'idle'; this.vx = this.vy = 0; this.moving = false;
        if (G.cutscene.face) this.facing = G.cutscene.face;
        this.updatePose(); return;
      }
      switch (this.state) {
        case 'idle': case 'walk': this.ctlGround(G, I); break;
        case 'run': this.ctlRun(G, I); break;
        case 'prejump':
          this.vx *= 0.5; this.vy *= 0.5;
          if (I.pressed.attack) { this.startAtk(G, Y.PATK.back); break; }
          if (this.t >= 3) {
            this.set('jump'); this.vz = 5.7; this.z = 0.1;
            this.vx = this.jdx * (this.runJump ? 3.0 : 1.9); this.vy = this.jdy * 0.9; this.jk = false;
            Y.Audio.sfx('jump');
          }
          break;
        case 'jump':
          if (I.pressed.attack && !this.jk) {
            this.jk = true; this.jkT = 0; this.hitList.clear(); this.usedSwing = false;
            this.atk = this.weapon ? Y.weaponAtk(this.weapon.type) : Y.PATK.jumpKick;
            Y.Audio.sfx('whoosh');
          }
          if (this.jk) { this.jkT++; if (this.jkT >= 3) { const n = G.hits(this, this.atk); if (n) this.onConnect(G, n); } }
          if (this.move()) { this.set('land'); this.vx = this.vy = 0; this.jk = false; Y.Audio.sfx('land'); G.dust(this.x, this.y); }
          break;
        case 'land': if (this.t >= 6) this.set('idle'); break;
        case 'attack': this.ctlAttack(G, I); break;
        case 'grab': this.ctlGrab(G, I); break;
        case 'knee': this.ctlKnee(G); break;
        case 'throw': this.ctlThrow(G); break;
        case 'throwW': if (this.t === 7) this.releaseWeaponThrow(G); if (this.t >= 16) this.set('idle'); break;
        case 'pickup': if (this.t >= 10) this.set('idle'); break;
        case 'super': if (this.t === 16) G.startStampede(); if (this.t >= 48) this.set('idle'); break;
        case 'hurt': this.vx *= 0.8; this.move(); if (--this.stun <= 0) this.set('idle'); break;
        case 'held': this.ctlHeld(G, I); break;
        case 'fall': this.fallUpdate(G); break;
        case 'down':
          if (this.t >= (this.hp <= 0 ? 60 : 34)) {
            if (this.hp <= 0) { this.set('dead'); } else { this.set('getup'); }
          }
          break;
        case 'getup': if (this.t >= 16) { this.set('idle'); this.inv = 60; this.blinkOn = true; } break;
        case 'dead': if (this.t === 1) Y.Audio.sfx('die'); if (this.t >= 50) G.playerDied(); break;
        case 'respawn': this.vx = this.vy = 0; if (this.move()) { this.set('land'); G.respawnBlast(this); } break;
        case 'victory': break;
      }
      const b = G.bounds();
      this.x = clamp(this.x, b.l + 12, b.r - 12);
      this.updatePose();
    }

    ctlGround(G, I) {
      const mx = (I.held.right ? 1 : 0) - (I.held.left ? 1 : 0), my = (I.held.down ? 1 : 0) - (I.held.up ? 1 : 0), f = G.frame;
      if (I.pressed.right) { if (f - this.tapR < 15) { this.facing = 1; this.set('run'); return; } this.tapR = f; }
      if (I.pressed.left) { if (f - this.tapL < 15) { this.facing = -1; this.set('run'); return; } this.tapL = f; }
      if (I.pressed.jump) this.jumpF = f;
      if (I.pressed.special) { this.doSpecial(G); return; }
      if (I.pressed.attack) {
        if (I.pressed.jump || (I.held.jump && f - this.jumpF < 5)) { this.startAtk(G, Y.PATK.back); return; }
        if (this.tryPickup(G)) return;
        this.comboAttack(G); return;
      }
      if (I.pressed.jump) { this.jdx = mx; this.jdy = my; this.runJump = false; this.set('prejump'); return; }
      this.vx = mx * 1.8; this.vy = my * 1.25;
      if (mx) this.facing = mx;
      this.moving = !!(mx || my);
      this.state = this.moving ? 'walk' : 'idle';
      this.move();
      if (mx && mx === this.facing) { const e = G.findGrabbable(this); if (e) this.startGrab(G, e); }
    }
    ctlRun(G, I) {
      const my = (I.held.down ? 1 : 0) - (I.held.up ? 1 : 0);
      const fwd = this.facing > 0 ? I.held.right : I.held.left;
      if (I.pressed.attack) { this.startAtk(G, Y.PATK.runAtk); this.vx = this.facing * 3.4; return; }
      if (I.pressed.jump) { this.jdx = this.facing; this.jdy = my; this.runJump = true; this.set('prejump'); return; }
      if (I.pressed.special) { this.doSpecial(G); return; }
      if (!fwd) { this.set('idle'); return; }
      this.vx = this.facing * 3.1; this.vy = my * 0.9; this.moving = true;
      this.move();
      if (this.t % 10 === 0) G.dust(this.x - this.facing * 6, this.y, true);
    }
    startAtk(G, a) {
      this.set('attack'); this.atk = a; this.buf = false; this.connected = false; this.usedSwing = false;
      Y.Audio.sfx(a.spin ? 'spin' : 'whoosh');
      if (a !== Y.PATK.runAtk) this.vx = 0;
      this.vy = 0;
    }
    comboAttack(G) {
      if (this.weapon) { this.startAtk(G, Y.weaponAtk(this.weapon.type)); return; }
      this.combo = this.comboT < 24 && this.connected ? (this.combo + 1) % 4 : 0;
      this.startAtk(G, [Y.PATK.jab, Y.PATK.jab2, Y.PATK.hook, Y.PATK.kick][this.combo]);
    }
    ctlAttack(G, I) {
      const a = this.atk;
      this.vx *= a === Y.PATK.runAtk ? 0.94 : 0.6;
      this.vy = 0; this.move();
      if (a.spin) this.drawFace = (this.t >> 2) % 2 ? this.facing : -this.facing;
      if (this.t >= a.active[0] && this.t <= a.active[1]) {
        if (a.multi && (this.t - a.active[0]) % a.multi === 0) this.hitList.clear();
        const n = G.hits(this, a);
        if (n) this.onConnect(G, n);
      }
      if (I.pressed.attack && this.t >= a.active[0] - 1) this.buf = true;
      if (this.t >= a.dur) {
        this.set('idle'); this.comboT = 0;
        if (this.buf) { this.buf = false; if (!this.tryPickup(G)) this.comboAttack(G); }
      }
    }
    onConnect(G, n) {
      this.connected = true;
      this.sup = Math.min(100, this.sup + n * 3);
      if (this.atk.weapon && this.weapon && !this.usedSwing) {
        this.usedSwing = true; this.weapon.uses--;
        if (this.weapon.uses <= 0) this.breakWeapon(G);
      }
    }
    breakWeapon(G) {
      const w = Y.WEAPONS[this.weapon.type];
      Y.Audio.sfx(w.breakSfx || 'break');
      G.debris(this.x + this.facing * 20, this.y, 30, this.weapon.type === 'bottle' ? ['#6b3a12', '#a86a30', '#e8d6a0'] : ['#9aa0a8', '#c99255', '#555555'], 10);
      G.popup(this.x, this.y - this.h - 8, 'BROKE!', '#ff8080');
      this.weapon = null;
    }
    doSpecial(G) {
      if (this.weapon && Y.WEAPONS[this.weapon.type].throwDmg > 0) { this.set('throwW'); this.vx = this.vy = 0; Y.Audio.sfx('throw'); return; }
      if (this.sup >= 100) {
        this.sup = 0; this.set('super'); this.vx = this.vy = 0; this.inv = 60; this.blinkOn = false;
        Y.Audio.sfx('special'); G.popup(this.x, this.y - this.h - 14, 'HERE WE GO!', '#ffb612', 2);
        return;
      }
      if (this.hp > 1) this.hp = Math.max(1, this.hp - 6);
      this.startAtk(G, Y.PATK.spin);
      this.inv = Y.PATK.spin.dur; this.blinkOn = false;
    }
    releaseWeaponThrow(G) {
      if (!this.weapon) return;
      const w = this.weapon; this.weapon = null;
      G.spawnProj({ kind: 'weapon', wtype: w.type, uses: w.uses, x: this.x + this.facing * 14, y: this.y, z: 34, vx: this.facing * 6.4, vz: 0.5, grav: 0.035,
        team: 'player', atk: A({ dmg: Y.WEAPONS[w.type].throwDmg, kd: true, kb: 3, sfx: Y.WEAPONS[w.type].sfx, hs: 6 }), spin: w.type !== 'knife' });
    }
    tryPickup(G) {
      const it = G.items.find((i) => !i.remove && i.z <= 1 && Math.abs(i.x - this.x) < 18 && Math.abs(i.y - this.y) < 10);
      if (!it) return false;
      if (it.kind === 'weapon') {
        if (this.weapon) this.dropWeapon(G);
        this.weapon = { type: it.type, uses: it.uses };
        Y.Audio.sfx('pickup');
        G.popup(it.x, this.y - this.h - 8, Y.WEAPONS[it.type].name, '#ffffff');
      } else G.consume(it, this);
      it.remove = true;
      this.set('pickup'); this.vx = this.vy = 0;
      return true;
    }
    // ---- grabs
    startGrab(G, e) {
      this.set('grab'); this.grabbed = e; this.grabT = 0; this.knees = 0;
      e.set('grabbed'); e.grabber = this; e.facing = -this.facing; e.vx = e.vy = 0;
      if (e.releaseToken) e.releaseToken();
    }
    holdPos() { const e = this.grabbed; e.x = this.x + this.facing * 20; e.y = this.y + 0.5; e.z = 0; }
    releaseGrab() {
      const e = this.grabbed;
      if (e && e.state === 'grabbed') { e.set('idle'); e.x += this.facing * 6; e.cool = 30; }
      this.grabbed = null;
      if (['grab', 'knee', 'throw'].includes(this.state)) this.set('idle');
    }
    ctlGrab(G, I) {
      const e = this.grabbed; this.grabT++;
      if (!e || e.state !== 'grabbed') { this.grabbed = null; this.set('idle'); return; }
      this.holdPos();
      if (this.grabT > 120) { this.releaseGrab(); return; }
      if (I.pressed.attack) {
        const back = this.facing > 0 ? I.held.left : I.held.right;
        this.set(back ? 'throw' : 'knee');
        return;
      }
      if (I.pressed.jump) { this.releaseGrab(); this.jdx = 0; this.jdy = 0; this.runJump = false; this.set('prejump'); }
    }
    ctlKnee(G) {
      const e = this.grabbed; this.grabT++;
      if (!e || e.state !== 'grabbed') { this.grabbed = null; if (this.t >= 10) this.set('idle'); return; }
      this.holdPos();
      if (this.t === 5) {
        this.knees++;
        const fin = this.knees >= 3;
        e.grabHit(G, fin ? 9 : 5, this, fin);
        this.sup = Math.min(100, this.sup + 4);
        if (fin) this.grabbed = null;
      }
      if (this.t >= 14) this.set(this.grabbed ? 'grab' : 'idle');
    }
    ctlThrow(G) {
      const e = this.grabbed;
      if (this.t < 9 && e && e.state === 'grabbed') { this.holdPos(); e.z = this.t * 3; e.x = this.x + this.facing * (20 - this.t * 2.8); }
      if (this.t === 9 && e && e.state === 'grabbed') {
        e.set('thrown'); e.x = this.x - this.facing * 8; e.z = 28; e.vz = 3.4; e.vx = -this.facing * 4.4; e.vy = 0;
        e.facing = this.facing; e.thrower = this; this.grabbed = null; Y.Audio.sfx('throw');
      }
      if (this.t >= 22) this.set('idle');
    }
    ctlHeld(G, I) {
      const h = this.holder;
      if (!h || h.state !== 'hug') { this.holder = null; this.set('idle'); return; }
      if (I.pressed.attack || I.pressed.jump || I.pressed.left || I.pressed.right || I.pressed.up || I.pressed.down) { this.mash++; this.shakeX = 2; }
      if (this.mash >= 10) {
        this.holder = null; h.hugBroken(G); this.set('idle'); this.inv = 40; this.blinkOn = false;
        G.popup(this.x, this.y - this.h - 8, 'BROKE FREE!', '#ffb612');
      }
    }
    targetPose() {
      const P = Y.POSES;
      switch (this.state) {
        case 'grab': return P.grab;
        case 'knee': return this.t < 5 ? P.grab : P.knee;
        case 'throw': return this.t < 9 ? P.grab : P.throw;
        case 'throwW': return this.t < 7 ? P.throwWind : P.throwRel;
        case 'pickup': return P.pickup;
        case 'super': return this.t < 14 ? P.crouch : P.victory;
        case 'respawn': return P.jump;
        case 'jump': return this.jk ? (this.atk && this.atk.weapon ? (this.jkT < 6 ? P.swingWind : P.swing) : P.jumpKick) : P.jump;
        default: return super.targetPose();
      }
    }
    takeHit(atk, src, dir, G) {
      if (!this.hittable()) return false;
      if (this.grabbed) this.releaseGrab();
      this.hp -= atk.dmg; this.flash = 6; this.hurtCount++; this.hurtT = 70;
      G.hitstop = Math.max(G.hitstop, atk.hs); Y.Audio.sfx(atk.sfx || 'punch');
      G.spark(this.x - dir * 4, this.y, this.z + 32, atk.kd);
      if (this.hp <= 0) { this.hp = 0; this.knockDown(G, dir, 2.8, 4); G.shakeIt(6); return true; }
      if (atk.kd || this.z > 0 || this.hurtCount >= 4) { this.hurtCount = 0; this.knockDown(G, dir, atk.kb, atk.lift); G.shakeIt(4); }
      else { this.set('hurt'); this.stun = atk.stun; this.vx = dir * atk.kb * 0.6; this.vy = 0; this.facing = -dir; this.hurtPose = Math.random() < 0.5 ? 'hurt' : 'hurt2'; }
      return true;
    }
    draw(ctx, cam, G) {
      super.draw(ctx, cam, G);
      if (this.state === 'attack' && this.atk && this.atk.spin && this.t >= 3 && this.t <= 30) {
        // towel whirl
        const cx = this.x - cam, cy = this.y - this.h * 0.55;
        ctx.save(); ctx.strokeStyle = '#ffcc1a'; ctx.lineWidth = 3; ctx.globalAlpha = 0.85;
        const a0 = this.t * 0.7;
        ctx.beginPath(); ctx.ellipse(cx, cy, 34, 10, 0, a0, a0 + 2.4); ctx.stroke();
        ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.ellipse(cx, cy, 34, 10, 0, a0 + 3.1, a0 + 4.6); ctx.stroke();
        ctx.restore();
      }
    }
  }

  // ================================================================== Enemy
  class Enemy extends Fighter {
    constructor(type, x, y) {
      const T = Y.ETYPES[type];
      super({ team: 'enemy', style: T.style, x, y, hp: T.hp, maxHp: T.hp });
      this.type = type; this.T = T; this.name = T.name; this.heavy = !!T.heavy;
      this.weapon = T.weapon ? { type: T.weapon, uses: Y.WEAPONS[T.weapon].uses } : null;
      this.thinkT = randi(10, 30); this.cool = randi(30, 70); this.projCool = randi(90, 170); this.specCool = randi(60, 140);
      this.token = false; this.tokenT = 0; this.mode = 'hover'; this.hoverOff = { x: 90, y: 0 };
      this.poise = T.armor ? (T.poiseMax || 30) : 0; this.walkRate = T.speed;
      this.set('enter'); this.moving = true;
    }
    releaseToken() { this.token = false; }
    update(G) {
      this.t++; this.anim++;
      if (this.inv > 0) this.inv--; if (this.flash > 0) this.flash--;
      if (this.cool > 0) this.cool--; if (this.projCool > 0) this.projCool--; if (this.specCool > 0) this.specCool--;
      this.poseK = 0.3; this.drawFace = null; this.tint = null;
      switch (this.state) {
        case 'enter': this.ctlEnter(G); break;
        case 'idle': this.ctlIdle(G); break;
        case 'attack': this.ctlAttack(G); break;
        case 'hurt': this.vx *= 0.8; this.move(); if (--this.stun <= 0) this.set('idle'); break;
        case 'fall': this.fallUpdate(G); break;
        case 'thrown': this.ctlThrown(G); break;
        case 'down':
          if (this.t >= (this.hp <= 0 ? 26 : 42)) { if (this.hp <= 0) this.set('dead'); else this.set('getup'); }
          break;
        case 'getup': if (this.t >= 18) { this.set('idle'); this.inv = 20; this.thinkT = randi(0, 10); } break;
        case 'dead': this.blink = true; if (this.t >= 44 && !this.isBoss) this.remove = true; break;
        case 'grabbed': if (!this.grabber || !['grab', 'knee', 'throw'].includes(this.grabber.state)) this.set('idle'); break;
        case 'throwP': this.ctlThrowP(G); break;
        default: this.ctlSpecial(G);
      }
      if (G.lock && !['enter', 'thrown', 'fall', 'intro'].includes(this.state)) {
        const b = G.bounds(); this.x = clamp(this.x, b.l + 8, b.r - 8);
      }
      if (this.state === 'thrown') { this.pose = Y.lerpPose(Y.POSES.fall, Y.POSES.fall, 0); this.pose.rot = -0.5 - this.t * 0.3; }
      else this.updatePose();
    }
    ctlEnter(G) {
      const b = G.bounds();
      const tx = clamp(this.x, b.l + 34, b.r - 34);
      if (Math.abs(tx - this.x) < 2) { this.set('idle'); this.thinkT = randi(4, 20); return; }
      this.vx = sign(tx - this.x) * Math.max(1, this.T.speed); this.vy = 0;
      this.facing = sign(this.vx); this.moving = true;
      this.move();
    }
    ctlIdle(G) {
      const p = G.player, T = this.T;
      const ok = p.targetable();
      if (!ok) { this.releaseToken(); if (this.mode === 'engage') this.mode = 'hover'; }
      this.facing = sign(p.x - this.x) || this.facing;
      if (this.token) { this.tokenT--; if (this.tokenT <= 0) { this.releaseToken(); this.thinkT = 0; } }
      if (--this.thinkT <= 0) this.think(G);
      if (this.state !== 'idle') return;
      let gx, gy;
      const range = T.range * Y.REACH;
      if (this.mode === 'engage' && ok) { const side = sign(this.x - p.x); gx = p.x + side * range; gy = p.y; }
      else { gx = p.x + this.hoverOff.x; gy = clamp(p.y + this.hoverOff.y, Y.FLOOR_TOP, Y.FLOOR_BOT); }
      const b = G.bounds();
      gx = clamp(gx, b.l + 16, b.r - 16);
      const dx = gx - this.x, dy = gy - this.y, sp = T.speed * (this.mode === 'engage' ? 1 : 0.7);
      this.vx = Math.abs(dx) > 2 ? sign(dx) * Math.min(sp, Math.abs(dx)) : 0;
      this.vy = Math.abs(dy) > 1.5 ? sign(dy) * Math.min(sp * 0.65, Math.abs(dy)) : 0;
      for (const o of G.enemies) {
        if (o === this || o.remove || o.hp <= 0) continue;
        const ox = this.x - o.x, oy = this.y - o.y;
        if (Math.abs(ox) < 18 && Math.abs(oy) < 8) { this.vy += oy >= 0 ? 0.35 : -0.35; this.vx += ox >= 0 ? 0.2 : -0.2; }
      }
      this.moving = Math.abs(this.vx) + Math.abs(this.vy) > 0.25;
      this.move();
      if (this.mode === 'engage' && ok && this.cool <= 0 && Math.abs(p.y - this.y) < 7 &&
        Math.abs(Math.abs(p.x - this.x) - range) < 10 && p.z < 24) this.chooseAttack(G);
    }
    think(G) {
      const p = G.player, dx = Math.abs(p.x - this.x), dy = Math.abs(p.y - this.y);
      this.thinkT = randi(14, 32);
      if (!p.targetable()) { this.mode = 'hover'; this.hoverOff = { x: sign(this.x - p.x) * rand(90, 140), y: rand(-30, 30) }; return; }
      if (this.trySpecial(G, dx, dy)) return;
      if (this.token) { this.mode = 'engage'; return; }
      if (!this.T.keepAway && G.takeToken(this)) { this.token = true; this.tokenT = randi(160, 300); this.mode = 'engage'; return; }
      if (this.T.keepAway && dx < 50 && Math.random() < 0.5 && G.takeToken(this)) { this.token = true; this.tokenT = 120; this.mode = 'engage'; return; }
      this.mode = 'hover';
      const side = G.hoverSide(this);
      const far = this.T.keepAway ? rand(110, 170) : rand(62, 115);
      this.hoverOff = { x: side * far, y: rand(-30, 30) };
    }
    trySpecial(G, dx, dy) {
      const T = this.T, r = Math.random();
      if (T.ranged && this.projCool <= 0 && dx > 80 && dx < 260 && dy < (T.ranged === 'bottle' || T.ranged === 'cone' ? 40 : 10)) {
        if (T.ranged === 'chair' && !this.weapon) return false;
        if (r < 0.7) { this.startThrow(G, T.ranged); return true; }
      }
      if (this.specCool > 0) return false;
      if (this.type === 'nan' && dx > 46 && dx < 130 && dy < 14 && r < 0.45) { this.set('leap'); this.vx = this.vy = 0; this.specCool = randi(100, 180); return true; }
      if (this.type === 'mikey' && dx > 60 && dx < 210 && dy < 8 && r < 0.55) { this.set('dash'); this.vx = this.vy = 0; this.specCool = randi(110, 190); return true; }
      if (this.type === 'vinny' && dx > 40 && dx < 90 && dy < 7 && r < 0.4) { this.set('lunge'); this.vx = this.vy = 0; this.specCool = randi(100, 180); return true; }
      if (this.type === 'stelko' && dx > 90 && dy < 10 && r < 0.45) { this.set('chargeWind'); this.vx = this.vy = 0; this.specCool = randi(180, 280); return true; }
      return false;
    }
    chooseAttack(G) {
      const name = choice(this.T.attacks);
      if (name === 'hug') { this.set('hugTry'); this.vx = this.facing * 1.6; this.vy = 0; return; }
      this.startAtk(G, Y.EATK[name]);
    }
    startAtk(G, a) { this.set('attack'); this.atk = a; this.vx = this.vy = 0; this.connected = false; }
    ctlAttack(G) {
      const a = this.atk;
      this.vx *= 0.6; this.move();
      if (this.t === a.active[0]) Y.Audio.sfx('whoosh');
      if (this.t >= a.active[0] && this.t <= a.active[1]) { if (G.hits(this, a)) this.connected = true; }
      if (this.t >= a.dur) {
        if (this.T.combo && this.connected && a !== Y.EATK.kick && Math.random() < 0.7) { this.startAtk(G, Y.EATK.kick); return; }
        if (this.type === 'jagoff' && this.connected && a === Y.EATK.punch && Math.random() < 0.4) { this.startAtk(G, Y.EATK.hook); return; }
        this.afterAttack();
      }
    }
    afterAttack() {
      this.set('idle');
      this.cool = randi(this.T.cool[0], this.T.cool[1]);
      if (Math.random() < 0.6) this.releaseToken();
      this.thinkT = randi(4, 12);
      if (this.type === 'nan' && Math.random() < 0.35) { this.set('backflip'); this.vz = 4.2; this.z = 0.1; this.vx = -this.facing * 2.4; }
    }
    startThrow(G, kind) { this.set('throwP'); this.projKind = kind; this.vx = this.vy = 0; this.projCool = randi(140, 240); }
    ctlThrowP(G) {
      const wind = 16, p = G.player, f = this.facing;
      if (this.t === wind) {
        Y.Audio.sfx('throw');
        const dist = p.x - this.x;
        if (this.projKind === 'knife') {
          G.spawnProj({ kind: 'weapon', wtype: 'knife', x: this.x + f * 12, y: this.y, z: 32, vx: f * 4.6, team: 'enemy', atk: A({ dmg: 8, stun: 20, sfx: 'slash' }) });
        } else if (this.projKind === 'bottle') {
          const T = 42, grav = 0.16;
          G.spawnProj({ kind: 'weapon', wtype: 'bottle', x: this.x + f * 10, y: this.y, z: 36, vx: clamp(dist / T, -4, 4), vy: clamp((p.y - this.y) / T, -1, 1), vz: 1.8, grav, team: 'enemy', spin: true, atk: A({ dmg: 8, stun: 22, sfx: 'glass' }) });
        } else if (this.projKind === 'cone') {
          const T = 46, grav = 0.18;
          G.spawnProj({ kind: 'weapon', wtype: 'cone', x: this.x + f * 10, y: this.y, z: 40, vx: clamp(dist / T, -4, 4), vy: clamp((p.y - this.y) / T, -1, 1), vz: 2.6, grav, team: 'enemy', spin: true, atk: A({ dmg: 7, stun: 22, sfx: 'thwack' }) });
        } else if (this.projKind === 'chair' && this.weapon) {
          this.weapon = null;
          G.spawnProj({ kind: 'weapon', wtype: 'chair', x: this.x + f * 12, y: this.y, z: 34, vx: f * 4.4, vz: 0.6, grav: 0.05, team: 'enemy', spin: true, dropAs: 'chair', atk: A({ dmg: 12, kd: true, kb: 3, sfx: 'crash', hs: 6 }) });
        }
      }
      if (this.t >= wind + 16) this.afterAttack();
    }
    // ---- type specific states
    ctlSpecial(G) {
      const p = G.player, f = this.facing;
      switch (this.state) {
        case 'leap': // Nebby Nan's flying kick
          if (this.t < 12) { this.tint = this.t % 4 < 2 ? '#ffe0f0' : null; break; }
          if (this.t === 12) {
            this.vz = 5.0; this.z = 0.1; this.atk = Y.EATK.nanKick;
            this.vx = clamp((p.x - this.x) / 30, -3.6, 3.6); this.vy = clamp((p.y - this.y) / 30, -1.2, 1.2);
            Y.Audio.sfx('jump');
          }
          if (this.t > 16) G.hits(this, this.atk);
          if (this.move()) { this.set('landE'); this.vx = this.vy = 0; G.dust(this.x, this.y); }
          break;
        case 'landE': if (this.t >= 12) this.afterAttack(); break;
        case 'backflip':
          if (this.move()) { this.set('idle'); this.vx = 0; }
          break;
        case 'dash': // Mohawk Mikey's running dropkick
          if (this.t < 14) { this.tint = this.t % 4 < 2 ? '#ffffff' : null; break; }
          if (this.t === 14) { this.vx = f * 4.8; this.vz = 3.5; this.z = 0.1; this.atk = Y.EATK.dropkick; Y.Audio.sfx('whoosh'); this.bubbleSay(G, "OI!"); }
          if (this.t > 15) G.hits(this, this.atk);
          if (this.move()) { this.set('sprawl'); this.vx = f * 1.2; G.dust(this.x, this.y); Y.Audio.sfx('land'); }
          break;
        case 'sprawl': this.vx *= 0.85; this.move(); if (this.t >= 30) this.afterAttack(); break;
        case 'lunge': // Slick Vinny's stab
          if (this.t < 10) break;
          if (this.t === 10) { this.vx = f * 4.2; this.atk = Y.EATK.lunge; Y.Audio.sfx('slash'); }
          if (this.t <= 24) { G.hits(this, this.atk); this.move(); this.vx *= 0.93; }
          if (this.t >= 34) this.afterAttack();
          break;
        case 'chargeWind': // Big Stelko winds up a shoulder charge
          this.tint = this.t % 6 < 3 ? '#ff8080' : null; this.shakeX = 1;
          if (this.t === 1) this.bubbleSay(G, 'HNNNGH!');
          if (this.t >= 30) { this.set('charge'); this.atk = Y.EATK.charge; Y.Audio.sfx('roar'); }
          break;
        case 'charge': {
          this.vx = f * (this.isBoss ? 5.2 : 3.9); this.vy = 0; this.move();
          G.hits(this, this.atk);
          if (this.t % 6 === 0) G.dust(this.x - f * 10, this.y, true);
          const b = G.bounds();
          if (this.t > 75 || this.x < b.l + 20 || this.x > b.r - 20) {
            this.set(this.isBoss ? 'dizzy' : 'recover'); this.vx = 0;
            if (this.isBoss) { G.shakeIt(8); Y.Audio.sfx('crash'); }
          }
          break;
        }
        case 'recover': if (this.t >= 30) this.afterAttack(); break;
        case 'hugTry':
          this.move(); this.vx *= 0.9;
          if (this.t >= 6 && this.t <= 14 && p.targetable() && p.hittable() && p.z < 4 && Math.abs(p.y - this.y) < 8 && Math.abs(p.x - (this.x + f * 26)) < 18) {
            if (p.grabbed) p.releaseGrab();
            p.set('held'); p.holder = this; p.mash = 0; p.vx = p.vy = 0;
            this.set('hug'); Y.Audio.sfx('punch'); this.bubbleSay(G, 'BEAR HUG!');
            break;
          }
          if (this.t >= 26) this.afterAttack();
          break;
        case 'hug':
          if (p.state !== 'held' || p.holder !== this) { this.afterAttack(); break; }
          p.x = this.x + f * 24; p.y = this.y + 0.5; p.z = 6; p.facing = -f;
          if (this.t % 24 === 12) { p.hp = Math.max(1, p.hp - 3); p.flash = 5; Y.Audio.sfx('hurt'); G.shakeIt(2); }
          if (this.t >= 120) {
            p.holder = null; p.hp = Math.max(0, p.hp - 8); p.z = 10;
            p.knockDown(G, f, 3.4, 4.4); G.shakeIt(6); Y.Audio.sfx('hit');
            this.afterAttack();
          }
          break;
      }
    }
    hugBroken(G) { this.set('hurt'); this.stun = 40; this.hurtPose = 'hurt'; this.flash = 6; }
    bubbleSay(G, s) { G.bubble(this, s, 70); }
    targetPose() {
      const P = Y.POSES, t = this.t;
      switch (this.state) {
        case 'throwP': return t < 16 ? P.throwWind : P.throwRel;
        case 'leap': return t < 12 ? P.crouch : (this.t > 16 ? P.jumpKick : P.jump);
        case 'landE': return P.land;
        case 'backflip': return Object.assign(Y.copyPose(P.jump), { rot: -t * 0.4 });
        case 'dash': return t < 14 ? P.crouch : P.dropkick;
        case 'sprawl': return t < 18 ? P.downFace : P.crouch;
        case 'lunge': return t < 10 ? P.jabWind : P.stab;
        case 'chargeWind': return P.crouch;
        case 'charge': return Y.lerpPose(P.charge, Y.walkPose(this.anim * 0.5, 0.8, 0.6), 0.4);
        case 'recover': return P.dizzy;
        case 'hugTry': return P.hug;
        case 'hug': return Object.assign(Y.copyPose(P.hug), { ra1: 1.3 + Math.sin(t * 0.3) * 0.1, la1: 1.2 });
        case 'intro': return Y.walkPose(this.anim * 0.18);
        case 'taunt': return P.taunt;
        default: return super.targetPose();
      }
    }
    takeHit(atk, src, dir, G) {
      if (!this.hittable()) return false;
      const dmg = atk.dmg;
      this.hp -= dmg; this.flash = 6;
      G.hitstop = Math.max(G.hitstop, atk.hs); Y.Audio.sfx(atk.sfx || 'punch');
      G.spark(this.x - dir * 6, this.y, this.z + this.h * 0.62, atk.kd || dmg >= 12);
      G.setTarget(this); G.addScore(dmg * 10);
      if (this.state === 'grabbed' && this.grabber) this.grabber.releaseGrab();
      if (this.state === 'hug' && G.player.holder === this) { G.player.holder = null; G.player.set('idle'); }
      if (this.hp <= 0) { this.hp = 0; this.die(G, dir, atk); return true; }
      if (this.T.armor) {
        this.poise -= dmg * (atk.kd ? 2 : 1);
        if (this.poise <= 0) { this.poise = this.T.poiseMax || 30; this.knockDown(G, dir, atk.kb * 0.8, (atk.lift || 3.4) * 0.8); this.releaseToken(); return true; }
        if (['attack', 'chargeWind', 'charge', 'hugTry', 'slamWind', 'slamAir', 'summon', 'throwP'].includes(this.state)) return true;
        this.set('hurt'); this.stun = atk.kd ? 16 : 9; this.hurtPose = 'hurt2'; this.vx = 0;
        return true;
      }
      if (atk.kd || this.z > 0) { this.knockDown(G, dir, atk.kb, atk.lift); this.releaseToken(); }
      else {
        this.set('hurt'); this.stun = atk.stun; this.vx = dir * atk.kb * 0.6; this.vy = 0; this.facing = -dir;
        this.hurtPose = atk.zr && atk.zr[0] < 18 ? 'hurt2' : 'hurt';
        if (Math.random() < 0.3) this.releaseToken();
      }
      return true;
    }
    grabHit(G, dmg, src, fin) {
      this.hp -= dmg; this.flash = 6; G.setTarget(this); G.addScore(dmg * 10);
      Y.Audio.sfx(fin ? 'hit' : 'punch'); G.hitstop = Math.max(G.hitstop, fin ? 6 : 3);
      G.spark(this.x - src.facing * 4, this.y, this.z + this.h * 0.45, fin);
      if (this.hp <= 0) { this.hp = 0; this.die(G, src.facing, { kb: 3, lift: 4 }); return; }
      if (fin) this.knockDown(G, src.facing, 3, 3.8);
    }
    die(G, dir, atk) {
      this.knockDown(G, dir, Math.max(2.8, atk.kb || 0), Math.max(3.8, atk.lift || 0));
      this.releaseToken();
      G.onKill(this);
    }
    ctlThrown(G) {
      for (const o of G.enemies) {
        if (o === this || !o.hittable()) continue;
        if (Math.abs(o.x - this.x) < 22 && Math.abs(o.y - this.y) < 12 && this.z < o.h) o.takeHit(THROWN_HIT, this, sign(this.vx), G);
      }
      if (this.move()) {
        this.hp -= 12; G.addScore(120); G.shakeIt(5); Y.Audio.sfx('thud'); G.dust(this.x, this.y); this.vx = 0;
        G.setTarget(this);
        if (this.hp <= 0) { this.hp = 0; G.onKill(this); }
        this.set('down');
      }
    }
  }

  // ================================================================== Boss: Jaggerbush
  class Boss extends Enemy {
    constructor(x, y) {
      super('boss', x, y);
      this.isBoss = true; this.T = Object.assign({}, this.T, { poiseMax: 55 }); this.poise = 55;
      this.summoned = 0; this.comboStep = 0; this.set('intro'); this.weapon = null;
    }
    startFight() { this.set('idle'); this.thinkT = 20; this.token = true; this.mode = 'engage'; }
    update(G) {
      if (this.state === 'intro') {
        this.t++; this.anim++;
        if (this.introTarget != null && this.x > this.introTarget) { this.x -= 1.2; this.facing = -1; this.moving = true; }
        else { this.moving = false; this.state = 'introStand'; }
        this.updatePose(); return;
      }
      if (this.state === 'introStand') { this.t++; this.anim++; this.facing = -1; this.updatePose(); return; }
      const enraged = this.hp < this.maxHp * 0.5;
      this.T.speed = enraged ? 1.25 : 1.0;
      super.update(G);
    }
    think(G) {
      const p = G.player, dx = Math.abs(p.x - this.x), dy = Math.abs(p.y - this.y);
      this.thinkT = randi(10, 22);
      this.token = true; this.mode = 'engage';
      if (!p.targetable()) { this.mode = 'hover'; this.hoverOff = { x: sign(this.x - p.x) * 120, y: 0 }; return; }
      if ((this.summoned < 1 && this.hp < this.maxHp * 0.62) || (this.summoned < 2 && this.hp < this.maxHp * 0.3)) {
        this.summoned++; this.set('summon'); this.vx = this.vy = 0; return;
      }
      if (this.specCool > 0) return;
      const r = Math.random();
      if (dx > 100 && dy < 16 && r < 0.55) { this.set('chargeWind'); this.vx = this.vy = 0; this.specCool = randi(150, 230); return; }
      if (r < 0.3) { this.set('slamWind'); this.vx = this.vy = 0; this.specCool = randi(160, 240); return; }
    }
    chooseAttack(G) { this.comboStep = 0; this.startAtk(G, Y.EATK.bossJab); }
    ctlAttack(G) {
      const a = this.atk;
      this.vx *= 0.6; this.move();
      if (this.t === a.active[0]) Y.Audio.sfx('whoosh');
      if (this.t >= a.active[0] && this.t <= a.active[1]) { if (G.hits(this, a)) this.connected = true; }
      if (this.t >= a.dur) {
        this.comboStep++;
        if (this.comboStep === 1 && Math.random() < 0.75) { this.startAtk(G, Y.EATK.bossJab); return; }
        if (this.comboStep === 2 && Math.random() < 0.8) { this.startAtk(G, Y.EATK.bossUpper); return; }
        this.set('idle'); this.cool = this.hp < this.maxHp * 0.5 ? randi(25, 55) : randi(45, 85); this.thinkT = randi(4, 12);
      }
    }
    ctlSpecial(G) {
      const p = G.player;
      switch (this.state) {
        case 'dizzy':
          if (this.t >= 70) { this.set('idle'); this.thinkT = 5; }
          break;
        case 'slamWind':
          this.tint = this.t % 6 < 3 ? '#ffd080' : null;
          if (this.t === 1) G.bubble(this, 'HUP!', 40);
          if (this.t >= 20) {
            this.set('slamAir'); this.vz = 7.2; this.z = 0.1;
            this.vx = clamp((p.x - this.x) / 40, -3.2, 3.2); this.vy = clamp((p.y - this.y) / 40, -1.4, 1.4);
            Y.Audio.sfx('jump');
          }
          break;
        case 'slamAir':
          if (this.move()) {
            this.vx = this.vy = 0; this.set('slamLand');
            G.shakeIt(12); Y.Audio.sfx('quake'); G.dust(this.x - 20, this.y); G.dust(this.x + 20, this.y);
            const shock = A({ dmg: 12, kd: true, kb: 3, lift: 4, sfx: 'hit', hs: 5 });
            G.spawnProj({ kind: 'shock', x: this.x - 22, y: this.y, z: 0, vx: -4.2, team: 'enemy', atk: shock, life: 90, depth: 15, pierce: true });
            G.spawnProj({ kind: 'shock', x: this.x + 22, y: this.y, z: 0, vx: 4.2, team: 'enemy', atk: shock, life: 90, depth: 15, pierce: true });
            if (p.hittable() && p.z < 10 && Math.abs(p.x - this.x) < 34 && Math.abs(p.y - this.y) < 14) p.takeHit(A({ dmg: 14, kd: true, kb: 3.5, lift: 4.5, sfx: 'hit', hs: 6 }), this, sign(p.x - this.x), G);
          }
          break;
        case 'slamLand': if (this.t >= 28) { this.set('idle'); this.cool = 20; } break;
        case 'summon':
          if (this.t === 8) { G.bubble(this, "GET 'IM, YINZ!", 90); Y.Audio.sfx('roar'); }
          if (this.t === 30) {
            const list = this.summoned === 1 ? ['jagoff', 'jagoffJr'] : ['mikey', 'kevin', 'vinny'];
            list.forEach((tp, i) => G.spawnEnemy(tp, i % 2 ? 'L' : 'R'));
          }
          if (this.t >= 50) { this.set('idle'); this.thinkT = 30; }
          break;
        default: super.ctlSpecial(G);
      }
    }
    targetPose() {
      const P = Y.POSES;
      switch (this.state) {
        case 'introStand': return P.taunt;
        case 'slamWind': return P.crouch;
        case 'slamAir': return P.slam;
        case 'slamLand': return P.slamHit;
        case 'summon': return P.whistle;
        case 'dizzy': return Object.assign(Y.copyPose(P.dizzy), { head: 0.4 * Math.sin(this.t * 0.2), lean: -0.1 + 0.08 * Math.sin(this.t * 0.15) });
        default: return super.targetPose();
      }
    }
    draw(ctx, cam, G) {
      super.draw(ctx, cam, G);
      if (this.state === 'dizzy') {
        for (let i = 0; i < 3; i++) {
          const a = G.frame * 0.15 + i * 2.1;
          Y.text(ctx, '*', this.x - cam + Math.cos(a) * 14, this.y - this.h - 14 + Math.sin(a) * 4, '#ffe040', 1, 'center', null);
        }
      }
    }
  }

  // ================================================================== Item (weapons and food on the ground)
  class Item {
    constructor(kind, type, x, y, uses, z) {
      this.kind = kind; this.type = type; this.x = x; this.y = clamp(y, Y.FLOOR_TOP, Y.FLOOR_BOT); this.z = z || 0; this.vz = z ? 2 : 0;
      this.uses = uses != null ? uses : (kind === 'weapon' ? Y.WEAPONS[type].uses : 0);
      this.remove = false; this.t = 0;
    }
    update() {
      this.t++;
      if (this.z > 0 || this.vz > 0) {
        this.vz -= GRAV; this.z += this.vz;
        if (this.z <= 0) { this.z = 0; if (this.vz < -1.6) { this.vz = -this.vz * 0.35; this.z = 0.1; } else this.vz = 0; }
      }
    }
    drawShadow(ctx, cam) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(Math.round(this.x - cam), Math.round(this.y), 10, 2.5, 0, 0, 7); ctx.fill();
    }
    draw(ctx, cam, G) {
      const sx = Math.round(this.x - cam), sy = Math.round(this.y - this.z);
      ctx.save(); ctx.translate(sx, sy);
      if (this.kind === 'weapon') {
        if (this.type === 'chair') drawStandingChair(ctx);
        else { ctx.translate(-14, -3); ctx.rotate(-Math.PI / 2); Y.drawWeaponShape(ctx, this.type); }
      } else drawFood(ctx, this.type, G.frame);
      ctx.restore();
      // glint
      const ph = (G.frame + this.x) % 90;
      if (ph < 10) { ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 8 + ph * 1.6, sy - 6, 1, 1); ctx.fillRect(sx - 9 + ph * 1.6, sy - 5, 3, 1); }
    }
  }
  function drawStandingChair(ctx) {
    ctx.fillStyle = '#b8bcc0';
    ctx.fillRect(-7, -22, 2, 22); ctx.fillRect(5, -22, 2, 22); ctx.fillRect(-7, -12, 14, 2);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#f4f4f4' : '#2f8a4a'; ctx.fillRect(-5, -22 + i * 3.4, 10, 3.4); }
    ctx.fillStyle = '#2f8a4a'; ctx.fillRect(-7, -12, 14, 3);
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(-9, -2, 2, 2); ctx.fillRect(7, -2, 2, 2);
  }
  function drawFood(ctx, type, t) {
    const plate = () => { ctx.fillStyle = '#f4f4f8'; ctx.beginPath(); ctx.ellipse(0, -2, 11, 3.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c8c8d0'; ctx.fillRect(-9, -1, 18, 1); };
    switch (type) {
      case 'pierogi':
        plate();
        for (let i = 0; i < 3; i++) { ctx.fillStyle = '#f2dc9a'; ctx.beginPath(); ctx.arc(-6 + i * 6, -3, 4, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#d8b060'; ctx.fillRect(-10 + i * 6, -3, 8, 1); }
        ctx.fillStyle = '#c87830'; ctx.fillRect(-4, -8, 2, 1); ctx.fillRect(2, -8, 2, 1);
        break;
      case 'cookies':
        plate();
        for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#e8c890', '#ff90c0', '#a0603a', '#f4f4f4', '#e8c890'][i]; ctx.fillRect(-8 + (i % 3) * 6, -5 - Math.floor(i / 3) * 3, 4, 3); }
        break;
      case 'chippedham':
        plate();
        ctx.fillStyle = '#e8b070'; ctx.fillRect(-7, -6, 14, 2);
        ctx.fillStyle = '#ff9aa8'; ctx.fillRect(-8, -8, 16, 2); ctx.fillRect(-7, -9, 3, 1); ctx.fillRect(1, -9, 4, 1);
        ctx.fillStyle = '#f0c070'; ctx.fillRect(-7, -11, 14, 3); ctx.fillStyle = '#ffe0a0'; ctx.fillRect(-5, -11, 6, 1);
        break;
      case 'sammich': // the famous kind, with fries and slaw right on it
        plate();
        ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-8, -6, 16, 3);
        ctx.fillStyle = '#ffd040'; for (let i = 0; i < 7; i++) ctx.fillRect(-9 + i * 3, -9 - (i % 2), 2, 4);
        ctx.fillStyle = '#d8f0b0'; ctx.fillRect(-7, -10, 14, 2);
        ctx.fillStyle = '#c03030'; ctx.fillRect(-7, -12, 14, 2);
        ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-8, -15, 16, 3); ctx.fillStyle = '#fff0d0'; ctx.fillRect(-6, -15, 7, 1);
        break;
      case 'cash':
        ctx.fillStyle = '#6a4020'; ctx.fillRect(-7, -7, 14, 7); ctx.fillStyle = '#4a2a10'; ctx.fillRect(-7, -4, 14, 1);
        ctx.fillStyle = '#60c060'; ctx.fillRect(-5, -9, 10, 2);
        Y.text(ctx, '$', 0, -16 - (t >> 3) % 2, '#80ff80', 1, 'center');
        break;
      case 'towel':
        ctx.fillStyle = '#ffcc1a'; ctx.fillRect(-8, -7, 16, 7); ctx.fillStyle = '#c99a00'; ctx.fillRect(-8, -3, 16, 1);
        Y.text(ctx, '1UP', 0, -17 - (t >> 3) % 2, '#ffcc1a', 1, 'center');
        break;
    }
  }

  // ================================================================== Breakable props
  class Prop {
    constructor(type, x, y, drop) {
      this.type = type; this.x = x; this.y = y; this.z = 0; this.drop = drop; this.team = 'prop';
      this.hp = type === 'crate' ? 2 : 1; this.flash = 0; this.shk = 0; this.remove = false; this.state = 'idle';
      this.h = 40; this.w = type === 'crate' ? 12 : 9; // tall hit area so punches connect
    }
    hittable() { return !this.remove; }
    update() { if (this.flash > 0) this.flash--; if (this.shk > 0) this.shk--; }
    takeHit(atk, src, dir, G) {
      this.hp--; this.flash = 5; this.shk = 8;
      G.hitstop = Math.max(G.hitstop, 3);
      if (this.hp > 0) { Y.Audio.sfx('punch'); return true; }
      this.remove = true; Y.Audio.sfx(this.type === 'trash' ? 'clang' : 'break');
      const cols = { trash: ['#8a9098', '#6a7078', '#c8ccd0'], news: ['#2a5ab0', '#e8e8e8', '#1a3a80'], crate: ['#a8743a', '#8a5a28', '#c89050'], barrel: ['#ff6a10', '#f4f4f4'] }[this.type];
      G.debris(this.x, this.y, 12, cols, 12);
      if (this.type === 'trash') G.debris(this.x, this.y, 10, ['#e8e0c0', '#7a6a50', '#4a8a3a'], 6);
      if (this.drop) G.dropItem(this.drop[0], this.drop[1], this.x, this.y + 2, null, 12);
      G.addScore(50);
      return true;
    }
    drawShadow(ctx, cam) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(Math.round(this.x - cam), Math.round(this.y), 11, 3, 0, 0, 7); ctx.fill(); }
    draw(ctx, cam, G) {
      const x = Math.round(this.x - cam + (this.shk ? (this.shk % 2 ? 1 : -1) : 0)), y = Math.round(this.y);
      const C = this.flash ? () => '#ffffff' : (c) => c;
      const R = (c, a, b, w, h) => { ctx.fillStyle = C(c); ctx.fillRect(x + a, y + b, w, h); };
      switch (this.type) {
        case 'trash':
          R('#6a7078', -8, -22, 16, 22); R('#8a9098', -7, -22, 5, 22); R('#4a5058', -8, -16, 16, 1); R('#4a5058', -8, -8, 16, 1);
          R('#7a8088', -9, -25, 18, 4); R('#4a5058', -3, -27, 6, 2); R('#f2f2f8', -9, -26, 18, 1);
          break;
        case 'news':
          R('#2a5ab0', -8, -24, 16, 24); R('#1a3a80', -8, -6, 16, 2); R('#c8d8f0', -6, -20, 12, 8); R('#202020', -5, -19, 10, 1); R('#202020', -5, -16, 7, 1);
          R('#f2f2f8', -8, -25, 16, 1);
          ctx.save(); ctx.translate(x, y); Y.text(ctx, 'NEWS', 0, -10, this.flash ? '#ffffff' : '#ffffff', 1, 'center', null); ctx.restore();
          break;
        case 'crate':
          R('#8a5a28', -11, -20, 22, 20); R('#a8743a', -10, -19, 20, 4); R('#a8743a', -10, -12, 20, 4); R('#a8743a', -10, -5, 20, 4);
          R('#6a4018', -11, -20, 2, 20); R('#6a4018', 9, -20, 2, 20); R('#f2f2f8', -11, -21, 22, 1);
          break;
        case 'barrel':
          for (let i = 0; i < 4; i++) R(i % 2 ? '#f4f4f4' : '#ff6a10', -7, -24 + i * 6, 14, 6);
          R('#2a2a2a', -8, -2, 16, 3);
          break;
      }
    }
  }

  // ================================================================== Projectiles
  class Proj {
    constructor(o) {
      Object.assign(this, { x: 0, y: 0, z: 30, vx: 0, vy: 0, vz: 0, grav: 0, life: 220, t: 0, remove: false, depth: 10, pierce: false, rot: 0 }, o);
      this.hit = new Set();
      this.w = 6; this.h = 6;
    }
    update(G) {
      this.t++;
      this.x += this.vx; this.y += this.vy; this.vz -= this.grav; this.z += this.vz;
      if (this.spin) this.rot += 0.35 * sign(this.vx);
      if (this.kind !== 'shock' && this.z <= 0) { this.z = 0; this.land(G); return; }
      if (this.t > this.life || this.x < G.camX - 90 || this.x > G.camX + Y.W + 90) { this.remove = true; return; }
      if (this.kind === 'shock' && this.t % 4 === 0) G.dust(this.x, this.y, true);
      const targets = this.team === 'enemy' ? [G.player] : G.enemies.concat(G.props);
      for (const t of targets) {
        if (this.hit.has(t) || !t.hittable()) continue;
        if (Math.abs(t.x - this.x) < t.w + 7 && Math.abs(t.y - this.y) < this.depth && this.z >= t.z - 6 && this.z <= t.z + t.h) {
          if (this.kind === 'shock' && t.z > 6) continue;
          this.hit.add(t);
          t.takeHit(this.atk, this, sign(this.vx), G);
          if (this.team === 'player') G.player.sup = Math.min(100, G.player.sup + 4);
          if (!this.pierce) { this.shatter(G); return; }
        }
      }
    }
    shatter(G) {
      this.remove = true;
      if (this.wtype === 'bottle') { Y.Audio.sfx('glass'); G.debris(this.x, this.y, this.z, ['#6b3a12', '#a86a30', '#e8d6a0'], 10); }
      else if (this.wtype === 'cone') G.debris(this.x, this.y, this.z, ['#ff6a10', '#f4f4f4'], 6);
      else if (this.wtype) G.debris(this.x, this.y, this.z, ['#9aa0a8', '#555555', '#c99255'], 6);
    }
    land(G) {
      if (this.wtype === 'bottle') { this.shatter(G); return; }
      this.remove = true;
      if (this.team === 'player' && this.wtype && this.uses > 0) { G.dropItem('weapon', this.wtype, this.x, this.y, this.uses, 0); return; }
      if (this.dropAs) { G.dropItem('weapon', this.dropAs, this.x, this.y, 2, 0); return; }
      if (this.wtype === 'cone') { G.debris(this.x, this.y, 0, ['#ff6a10', '#f4f4f4'], 4); Y.Audio.sfx('land'); }
    }
    drawShadow(ctx, cam) {
      if (this.kind === 'shock') return;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(Math.round(this.x - cam), Math.round(this.y), 6, 2, 0, 0, 7); ctx.fill();
    }
    draw(ctx, cam, G) {
      const sx = this.x - cam, sy = this.y - this.z;
      if (this.kind === 'shock') {
        const a = Math.max(0, 1 - this.t / this.life);
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = '#ffe9a0';
        for (let i = 0; i < 4; i++) { const h = 6 + ((this.t + i * 3) % 8) * 1.8; ctx.fillRect(sx - 8 + i * 5 * sign(this.vx), sy - h, 3, h); }
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 4, 0, 0, 7); ctx.fill();
        ctx.restore();
        return;
      }
      ctx.save(); ctx.translate(Math.round(sx), Math.round(sy));
      ctx.rotate(this.spin ? this.rot : (this.vx > 0 ? -Math.PI / 2 : Math.PI / 2));
      ctx.translate(0, -8);
      Y.drawWeaponShape(ctx, this.wtype);
      ctx.restore();
    }
  }

  // ================================================================== Pierogi Stampede (super move)
  class Stampede {
    constructor(G) {
      this.runners = [];
      const n = 6;
      for (let i = 0; i < n; i++) {
        this.runners.push({ x: G.camX - 40 - i * 34 - (i % 2) * 20, y: Y.FLOOR_TOP + 6 + (i / (n - 1)) * (Y.FLOOR_BOT - Y.FLOOR_TOP - 10), ph: i * 1.3, col: ['#f2dc9a', '#f4e4b0', '#e8d08a'][i % 3], num: i + 1 });
      }
      this.hit = new Set(); this.done = false; this.t = 0;
    }
    update(G) {
      this.t++;
      let alive = false;
      for (const r of this.runners) {
        r.x += 6; r.ph += 0.45;
        if (r.x < G.camX + Y.W + 60) alive = true;
        for (const e of G.enemies) {
          if (this.hit.has(e) || !e.hittable()) continue;
          if (Math.abs(e.x - r.x) < 24 && Math.abs(e.y - r.y) < 18) { this.hit.add(e); e.takeHit(STAMPEDE_HIT, { facing: 1 }, 1, G); }
        }
        for (const p of G.props) if (!p.remove && Math.abs(p.x - r.x) < 16 && Math.abs(p.y - r.y) < 16) p.takeHit(STAMPEDE_HIT, null, 1, G);
      }
      if (this.t % 6 === 0) Y.Audio.sfx('stomp');
      if (!alive) this.done = true;
    }
    drawables() {
      return this.runners.map((r) => ({
        y: r.y,
        drawShadow: (ctx, cam) => { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(r.x - cam, r.y, 14, 3.5, 0, 0, 7); ctx.fill(); },
        draw: (ctx, cam) => drawPierogiRunner(ctx, r, r.x - cam, r.y),
      }));
    }
  }
  function drawPierogiRunner(ctx, r, x, y) {
    const s = Math.sin(r.ph);
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(1.45, 1.45);
    ctx.lineCap = 'round';
    // legs
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-4 + s * 6, -2); ctx.moveTo(4, -14); ctx.lineTo(4 - s * 6, -2); ctx.stroke();
    ctx.fillStyle = '#e83030'; ctx.fillRect(-7 + s * 6, -3, 7, 3); ctx.fillRect(1 - s * 6, -3, 7, 3);
    // dumpling body (half moon)
    ctx.fillStyle = r.col; ctx.beginPath(); ctx.arc(0, -14, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8b060';
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; ctx.beginPath(); ctx.arc(Math.cos(a) * 17, -14 + Math.sin(a) * 17, 2.2, 0, 7); ctx.fill(); }
    ctx.fillRect(-17, -15, 34, 2);
    // face
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(4, -24, 2, 3); ctx.fillRect(10, -24, 2, 3);
    ctx.fillStyle = '#a02020'; ctx.fillRect(5, -19, 7, 2);
    // bib
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-10, -24, 9, 7);
    Y.text(ctx, String(r.num), -5, -23, '#1a1a1a', 1, 'center', null);
    // arms
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-15, -18); ctx.lineTo(-21, -22 - s * 5); ctx.moveTo(15, -18); ctx.lineTo(21, -22 + s * 5); ctx.stroke();
    ctx.restore();
  }

  Y.Player = Player; Y.Enemy = Enemy; Y.Boss = Boss; Y.Item = Item; Y.Prop = Prop; Y.Proj = Proj; Y.Stampede = Stampede;
  Y.drawFood = drawFood;
})(window.Y);
