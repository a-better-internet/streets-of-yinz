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
  // per-stage difficulty, set by the game when a stage starts
  const DIFF0 = { dmg: 1, hp: 1, speed: 1, aggr: 1, cool: 1, tokens: 2, tokensMany: 3, manyAt: 5, proj: 1, special: 1 };
  const DF = () => Y.DIFF || DIFF0;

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
    fishSlap: A({ dur: 30, active: [12, 16], dmg: 8, stun: 24, r: [6, 40], pose: 'swing', wind: 'swingWind', sfx: 'thwack', hs: 5 }),
    salChop: A({ dur: 30, active: [13, 16], dmg: 10, stun: 22, r: [6, 46], zr: [10, 80], pose: 'swing', wind: 'swingWind', sfx: 'slash', hs: 6, depth: 13 }),
    kennyJab: A({ dur: 24, active: [10, 13], dmg: 8, stun: 22, r: [6, 44], zr: [20, 80], pose: 'jab', wind: 'jabWind', depth: 13 }),
    keytarSwing: A({ dur: 36, active: [15, 19], dmg: 13, kd: true, kb: 3.6, lift: 4.2, r: [6, 52], zr: [10, 84], pose: 'swing', wind: 'swingWind', sfx: 'crash', hs: 8, depth: 14 }),
    cartRam: A({ dmg: 9, kd: true, kb: 3.6, lift: 3.8, r: [-4, 34], zr: [0, 40], pose: 'grab', sfx: 'crash', hs: 6, depth: 12 }),
    skateCheck: A({ dmg: 8, kd: true, kb: 3.4, r: [-6, 26], zr: [0, 50], pose: 'charge', sfx: 'hit', hs: 5, depth: 12 }),
    pinSwing: A({ dur: 26, active: [10, 13], dmg: 8, stun: 22, r: [6, 36], pose: 'swing', wind: 'swingWind', sfx: 'thwack', hs: 5 }),
    caneJab: A({ dur: 30, active: [12, 16], dmg: 7, stun: 20, r: [6, 46], pose: 'stab', wind: 'jabWind', sfx: 'thwack' }),
    spadeSwing: A({ dur: 42, active: [19, 23], dmg: 12, kd: true, kb: 3, r: [8, 48], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 6 }),
    ghoulSwipe: A({ dur: 38, active: [17, 21], dmg: 9, stun: 24, r: [6, 34], pose: 'cross', wind: 'crossWind', sfx: 'hit' }),
    vitoHook: A({ dur: 40, active: [16, 20], dmg: 14, kd: true, kb: 3.8, lift: 4.4, r: [6, 46], zr: [10, 80], pose: 'upper', wind: 'upperWind', sfx: 'hit', hs: 8, depth: 13 }),
    gusSwing: A({ dur: 34, active: [15, 19], dmg: 12, stun: 24, r: [6, 54], zr: [10, 80], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 6, depth: 13 }),
    wrenchSwing: A({ dur: 32, active: [14, 18], dmg: 13, stun: 24, r: [6, 52], zr: [10, 86], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 7, depth: 14 }),
    gusErupt: A({ dmg: 15, kd: true, kb: 3.6, lift: 5, r: [-30, 30], zr: [-10, 80], pose: 'upper', sfx: 'hit', hs: 8, depth: 16, omni: true }),
    wrenchSpin: A({ dmg: 9, kd: true, kb: 3.8, lift: 3.6, r: [-44, 44], zr: [0, 80], pose: 'spin', sfx: 'clang', hs: 5, depth: 15, omni: true }),
    mopedRam: A({ dmg: 9, kd: true, kb: 3.6, lift: 3.8, r: [-4, 34], zr: [0, 44], pose: 'grab', sfx: 'crash', hs: 6, depth: 12 }),
    bikeRam: A({ dmg: 12, kd: true, kb: 4.2, lift: 4.2, r: [-4, 38], zr: [0, 48], pose: 'grab', sfx: 'crash', hs: 7, depth: 12 }),
    boardRam: A({ dmg: 10, kd: true, kb: 3.8, lift: 4, r: [-4, 30], zr: [0, 50], pose: 'charge', sfx: 'hit', hs: 6, depth: 12 }),
    maulSwing: A({ dur: 50, active: [24, 28], dmg: 15, kd: true, kb: 3.6, r: [8, 46], zr: [0, 70], pose: 'slamHit', wind: 'slam', sfx: 'clang', hs: 8, depth: 13 }),
    rodWhip: A({ dur: 30, active: [12, 16], dmg: 7, stun: 22, r: [10, 60], pose: 'swing', wind: 'swingWind', sfx: 'whoosh', hs: 4 }),
    traySwing: A({ dur: 24, active: [9, 12], dmg: 8, stun: 24, r: [6, 34], pose: 'swing', wind: 'swingWind', sfx: 'bong', hs: 5 }),
    chainSwing: A({ dur: 44, active: [20, 25], dmg: 14, kd: true, kb: 3.4, r: [8, 56], zr: [0, 70], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 7, depth: 13 }),
    clubSwing: A({ dur: 30, active: [13, 17], dmg: 12, kd: true, kb: 3.4, lift: 3.6, r: [6, 50], zr: [0, 84], pose: 'swing', wind: 'swingWind', sfx: 'thwack', hs: 6, depth: 14 }),
    paddleSwing: A({ dur: 34, active: [15, 19], dmg: 13, stun: 26, r: [6, 54], zr: [10, 86], pose: 'swing', wind: 'swingWind', sfx: 'thwack', hs: 7, depth: 14 }),
    clubSpin: A({ dmg: 10, kd: true, kb: 3.8, lift: 3.8, r: [-48, 48], zr: [0, 84], pose: 'spin', sfx: 'thwack', hs: 5, depth: 15, omni: true }),
    reelYank: A({ dmg: 5, stun: 34, kb: 5, sfx: 'whoosh', hs: 4 }),
    lumberSwing: A({ dur: 46, active: [21, 26], dmg: 14, kd: true, kb: 3.4, r: [8, 50], zr: [0, 70], pose: 'swing', wind: 'swingWind', sfx: 'thwack', hs: 7, depth: 13 }),
    micSwing: A({ dur: 32, active: [14, 18], dmg: 12, kd: true, kb: 3.4, lift: 3.6, r: [6, 52], zr: [0, 84], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 6, depth: 14 }),
    accordionBash: A({ dur: 34, active: [15, 19], dmg: 10, stun: 26, r: [6, 34], pose: 'swing', wind: 'swingWind', sfx: 'bong', hs: 6 }),
    crowbarSwing: A({ dur: 30, active: [13, 17], dmg: 13, stun: 24, r: [6, 50], zr: [10, 86], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 7, depth: 14 }),
    signSwing: A({ dur: 40, active: [18, 22], dmg: 11, kd: true, kb: 3, r: [8, 48], pose: 'swing', wind: 'swingWind', sfx: 'bong', hs: 6 }),
    rebarSwing: A({ dur: 30, active: [13, 17], dmg: 9, stun: 24, r: [6, 46], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 5 }),
    tireSwing: A({ dur: 30, active: [13, 17], dmg: 13, stun: 24, r: [6, 48], zr: [10, 86], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 7, depth: 14 }),
    barSwing: A({ dur: 32, active: [14, 18], dmg: 14, kd: true, kb: 3.6, lift: 3.8, r: [6, 58], zr: [0, 86], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 7, depth: 14 }),
    mopSwing: A({ dur: 32, active: [14, 18], dmg: 11, stun: 26, r: [6, 52], zr: [8, 86], pose: 'swing', wind: 'swingWind', sfx: 'thwack', hs: 6, depth: 14 }),
    lightSwing: A({ dur: 28, active: [12, 16], dmg: 12, stun: 24, r: [6, 40], pose: 'swing', wind: 'swingWind', sfx: 'clang', hs: 6 }),
    mopSpin: A({ dmg: 9, kd: true, kb: 3.4, lift: 3.4, r: [-50, 50], zr: [0, 84], pose: 'spin', sfx: 'thwack', hs: 5, depth: 15, omni: true }),
    barSpin: A({ dmg: 10, kd: true, kb: 3.8, lift: 3.8, r: [-52, 52], zr: [0, 84], pose: 'spin', sfx: 'clang', hs: 5, depth: 15, omni: true }),
    staffSwing: A({ dur: 32, active: [14, 18], dmg: 12, stun: 26, r: [6, 58], zr: [10, 86], pose: 'swing', wind: 'swingWind', sfx: 'thwack', hs: 7, depth: 14 }),
    mtbRam: A({ dmg: 11, kd: true, kb: 4, lift: 4.2, r: [-4, 34], zr: [0, 48], pose: 'grab', sfx: 'crash', hs: 6, depth: 12 }),
  };
  // thrown things the enemies lob (arc) or fling (straight)
  const RANGED = {
    growler: { arc: true, T: 42, vz: 2.0, grav: 0.17, z: 36, atk: { dmg: 9, stun: 22, sfx: 'glass' } },
    jar: { arc: true, T: 42, vz: 2.0, grav: 0.17, z: 36, atk: { dmg: 9, stun: 22, sfx: 'glass' } },
    plate: { vx: 4.8, z: 34, spin: true, atk: { dmg: 7, stun: 20, sfx: 'glass' } },
    golfball: { vx: 6.4, z: 30, atk: { dmg: 8, stun: 22, sfx: 'thwack', hs: 4 }, trail: 'rgba(255,255,255,0.35)' },
    toiletseat: { arc: true, T: 42, vz: 2.2, grav: 0.18, z: 38, atk: { dmg: 10, stun: 24, sfx: 'bong', hs: 5 }, drop: 0.35 },
    pinecone: { arc: true, T: 38, vz: 2.4, grav: 0.2, z: 40, n: 3, spread: 16, atk: { dmg: 5, stun: 18, sfx: 'thwack' } },
    record: { vx: 5.4, z: 32, spin: true, atk: { dmg: 8, stun: 20, sfx: 'slash', hs: 4 }, trail: 'rgba(200,200,220,0.25)' },
    nail: { vx: 7.4, z: 30, n: 3, spread: 7, atk: { dmg: 5, stun: 16, sfx: 'slash' }, trail: 'rgba(220,220,230,0.45)' },
    note: { vx: 3.2, z: 30, n: 2, spread: 10, wave: true, atk: { dmg: 7, stun: 20, sfx: 'tick', hs: 3 } },
    mug: { arc: true, T: 40, vz: 2.0, grav: 0.17, z: 36, atk: { dmg: 8, stun: 22, sfx: 'thwack' } },
    spraycan: { arc: true, T: 40, vz: 2.2, grav: 0.18, z: 38, atk: { dmg: 7, stun: 22, sfx: 'clang' } },
    textbook: { arc: true, T: 40, vz: 2.2, grav: 0.18, z: 38, atk: { dmg: 8, stun: 22, sfx: 'thwack' } },
    keyring: { vx: 5.4, z: 32, spin: true, atk: { dmg: 7, stun: 20, sfx: 'clang', hs: 4 }, trail: 'rgba(220,220,200,0.3)' },
    slag: { arc: true, T: 46, vz: 2.4, grav: 0.17, z: 40, atk: { dmg: 11, kd: true, kb: 2.8, lift: 3.2, sfx: 'thwack', hs: 5 } },
  };
  const THROWN_HIT = A({ dmg: 10, kd: true, kb: 3, lift: 3.4, sfx: 'hit', hs: 5 });
  // sitting astride a moped / motorbike, hands on the bars
  const BOARD = Object.assign({}, Y.POSES.idle, { lean: 0.12, bob: 4, ll1: -0.35, ll2: 0.45, rl1: 0.4, rl2: 0.35, la1: -0.9, la2: 0.3, ra1: 1.1, ra2: 0.4, head: 0.05 });
  const RIDE = Object.assign({}, Y.POSES.idle, { lean: 0.22, bob: 9, ll1: 1.35, ll2: -0.05, rl1: 1.2, rl2: 0.05, la1: 1.15, la2: 1.5, ra1: 1.3, ra2: 1.55, head: 0.05 });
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
      this.wph = 0; this.sway = 0; this.seed = Math.random() * 6.28; this.trail = []; this.px = null; this.py = 0; this.jig = 0;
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
      if (Y.wall) this.x = Y.wall(this.x, this.y);
      return landed;
    }
    hittable() { return !this.remove && !this.escaping && this.inv <= 0 && !NOHIT.has(this.state); }
    knockDown(G, dir, kb, lift) {
      this.dropWeapon(G);
      this.set('fall');
      this.vz = lift || 3.4; this.z = Math.max(this.z, 1);
      this.vx = dir * (kb || 2.5); this.vy = 0; this.facing = -dir; this.bounced = 0;
    }
    dropWeapon(G) {
      if (!this.weapon) return;
      if (!Y.WEAPONS[this.weapon.type]) { G.debris(this.x, this.y, this.z + 24, ['#e0c020', '#2a2a2a', '#9aa0a8'], 6); this.weapon = null; return; }
      G.dropItem('weapon', this.weapon.type, this.x, this.y, this.weapon.uses, this.z + 24, true);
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
    // idle breathing: blend the two guard poses on a slow sine, offset per fighter
    stance() {
      const k = 0.5 + 0.5 * Math.sin(this.anim * 0.07 + this.seed);
      return Y.mixPose(Y.POSES.idle, Y.POSES.idle2, k, this._stance || (this._stance = {}));
    }
    targetPose() {
      const P = Y.POSES, t = this.t;
      switch (this.state) {
        case 'idle': return this.moving ? Y.walkPose(this.wph) : this.stance();
        case 'walk': case 'enter': return Y.walkPose(this.wph);
        case 'run': return Y.walkPose(this.wph, 0.95, 0.34);
        case 'attack': {
          const a = this.atk;
          if (a.pose === 'swing' && t <= a.active[1] + 7) return Y.swingAt(t, a, this._sw || (this._sw = {}));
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
      // walk cycle advances with distance actually travelled, so feet don't skate
      if (this.px == null) { this.px = this.x; this.py = this.y; }
      const dx = this.x - this.px, dy = this.y - this.py;
      this.px = this.x; this.py = this.y;
      const spd = Math.min(8, Math.hypot(dx, dy));
      this.wph += Math.max(spd, this.moving ? 0.6 : 0) * (this.state === 'run' ? 0.095 : 0.118);
      this.sway += (clamp(dx * this.facing, -4, 4) * 0.3 - this.sway) * 0.12;
      if (this.jig > 0) this.jig *= 0.82;
      const tp = this.targetPose();
      const st = this.state;
      const fast = (st === 'attack' && this.atk && (this.t >= this.atk.active[0] - 1 || this.atk.pose === 'swing')) ||
        ((st === 'hurt' || st === 'fall' || st === 'grabbed') && this.t < 4);
      this.pose = Y.lerpPose(this.pose, tp, fast ? 0.65 : this.poseK);
    }
    expr() {
      switch (this.state) {
        case 'hurt': case 'fall': case 'thrown': case 'grabbed': case 'held': case 'dizzy': case 'recover': return 'hurt';
        case 'down': case 'dead': return 'ko';
        case 'attack': case 'charge': case 'lunge': case 'dash': case 'slamAir': case 'throwP': case 'throwW': case 'knee': case 'throw': return 'grit';
        default: return null;
      }
    }
    // which limb end leaves a motion smear this frame
    strikeLimb() {
      const a = this.atk;
      if (this.state === 'attack' && a && !a.spin) {
        if (this.t < a.active[0] - 2 || this.t > a.active[1] + 1) return null;
        if (a.weapon) return 'tip';
        if (a.pose === 'kick' || a.pose === 'jumpKick' || a.pose === 'dropkick') return 'foot';
        if (a.pose === 'cross') return 'hand2';
        return a.pose === 'elbow' || a.pose === 'charge' ? null : 'tip';
      }
      if (this.state === 'jump' && this.jk && this.jkT >= 1 && this.jkT < 12) return this.weapon ? 'tip' : 'foot';
      if ((this.state === 'leap' && this.t > 16) || (this.state === 'dash' && this.t >= 14 && this.t < 30)) return 'foot';
      if (this.state === 'lunge' && this.t >= 9 && this.t < 16) return 'tip';
      return null;
    }
    drawShadow(ctx, cam) {
      if (this.hidden) return;
      const sc = Math.max(0.35, 1 - this.z / 120);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(Math.round(this.x - cam), Math.round(this.y), 13 * this.scale * Y.FIG * Math.min(1.4, this.bulk) * sc, 4 * sc, 0, 0, 7);
      ctx.fill();
    }
    draw(ctx, cam, G) {
      if (this.hidden) return;
      if (this.blink && (G.frame >> 2) % 2) return;
      if (this.inv > 0 && this.blinkOn && (G.frame >> 2) % 2) return;
      let x = this.x - cam;
      if (this.shakeX) x += (G.frame % 2 ? 1 : -1) * this.shakeX;
      const o = this._fo || (this._fo = {});
      o.flash = this.flash > 0 ? '#ffffff' : this.tint || null;
      o.weapon = this.weapon && this.weapon.type; o.time = G.frame;
      o.twoHand = !!(o.weapon && Y.TWO_HANDED.has(o.weapon) && TWO_STATES.has(this.state) && !(this.state === 'attack' && this.atk && this.atk.pose !== 'swing'));
      o.sway = this.sway; o.expr = this.expr(); o.jiggle = this.jig;
      o.blink = ((G.frame + ((this.seed * 40) | 0)) % 170) < 6;
      const pts = Y.drawFigure(ctx, this.style, this.pose, x, this.y - this.z, this.drawFace || this.facing, o);
      // motion smear on strikes
      const key = this.strikeLimb();
      const tr = this.trail;
      // weapon swings sweep a swoosh between the hand and the tip of the weapon
      const sw = this.sw || (this.sw = []);
      if (key === 'tip' && pts && this.weapon && this.state === 'attack' && this.atk && this.atk.pose === 'swing') {
        sw.push([this.x + pts.hand.x, this.y - this.z + pts.hand.y, this.x + pts.tip.x, this.y - this.z + pts.tip.y]);
        if (sw.length > 6) sw.shift();
      } else if (sw.length) sw.splice(0, 2);
      if (sw.length >= 2) {
        ctx.save();
        for (let i = 1; i < sw.length; i++) {
          const a = sw[i - 1], b = sw[i], k = i / (sw.length - 1);
          ctx.globalAlpha = 0.12 + 0.3 * k; ctx.fillStyle = '#eef4ff';
          ctx.beginPath();
          ctx.moveTo(a[0] + (a[2] - a[0]) * 0.45 - cam, a[1] + (a[3] - a[1]) * 0.45); ctx.lineTo(a[2] - cam, a[3]);
          ctx.lineTo(b[2] - cam, b[3]); ctx.lineTo(b[0] + (b[2] - b[0]) * 0.45 - cam, b[1] + (b[3] - b[1]) * 0.45);
          ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 0.7; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath();
        sw.forEach((p, i) => (i ? ctx.lineTo(p[2] - cam, p[3]) : ctx.moveTo(p[2] - cam, p[3]))); ctx.stroke();
        ctx.restore();
        return;
      }
      if (key && pts) {
        tr.push(this.x + pts[key].x, this.y - this.z + pts[key].y);
        if (tr.length > 10) tr.splice(0, 2);
      } else if (tr.length) tr.splice(0, 4);
      if (tr.length >= 4) {
        ctx.save(); ctx.lineCap = 'round';
        const n = tr.length / 2;
        for (let i = 1; i < n; i++) {
          const k = i / (n - 1);
          ctx.globalAlpha = 0.18 + 0.4 * k;
          ctx.strokeStyle = this.weapon ? '#e8f0ff' : '#fff6d8';
          ctx.lineWidth = 1 + 4 * k * Math.min(1.5, this.scale);
          ctx.beginPath(); ctx.moveTo(tr[i * 2 - 2] - cam, tr[i * 2 - 1]); ctx.lineTo(tr[i * 2] - cam, tr[i * 2 + 1]); ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  const TWO_STATES = new Set(['idle', 'walk', 'run', 'attack', 'enter', 'land', 'prejump']);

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
          if (this.move()) { this.set('land'); this.vx = this.vy = 0; this.jk = false; this.jig = 3; Y.Audio.sfx('land'); G.dust(this.x, this.y); }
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
      const w = this.weapon, W = Y.WEAPONS[w.type];
      let uses = w.uses;
      if (W.multiThrow && w.uses > 1) { w.uses--; uses = 0; } // darts: throw one, keep the rest
      else this.weapon = null;
      const straight = w.type === 'knife' || w.type === 'dart', disc = w.type === 'record';
      G.spawnProj({ kind: 'weapon', wtype: w.type, uses: W.multiThrow ? 0 : uses, x: this.x + this.facing * 14, y: this.y, z: 34, vx: this.facing * (straight || disc ? 7 : 6.4), vz: disc ? 0.2 : 0.5, grav: straight || disc ? 0.012 : 0.035,
        team: 'player', atk: A({ dmg: W.throwDmg, kd: !W.multiThrow, stun: 24, kb: 3, sfx: W.sfx, hs: 6 }), spin: !straight, trail: disc ? 'rgba(200,200,220,0.25)' : null });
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
      this.hp -= Y.GOD ? 0 : Math.max(1, Math.round(atk.dmg * DF().dmg)); this.flash = 6; this.hurtCount++; this.hurtT = 70;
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
      const T0 = Y.ETYPES[type], D = DF();
      // per-instance copy of the type, tuned by the stage difficulty
      const T = Object.assign({}, T0, {
        hp: Math.round(T0.hp * D.hp), speed: T0.speed * D.speed, aggr: T0.aggr * D.aggr,
        cool: [Math.round(T0.cool[0] * D.cool), Math.round(T0.cool[1] * D.cool)],
      });
      super({ team: 'enemy', style: T.style, x, y, hp: T.hp, maxHp: T.hp });
      this.type = type; this.T = T; this.name = T.name; this.heavy = !!T.heavy; this.D = D;
      this.weapon = T.weapon ? { type: T.weapon, uses: Y.WEAPONS[T.weapon] ? Y.WEAPONS[T.weapon].uses : 0 } : null;
      this.thinkT = randi(10, 30); this.cool = randi(30, 70) * D.cool; this.projCool = randi(90, 170) * D.proj; this.specCool = randi(60, 140) * D.special;
      this.token = false; this.tokenT = 0; this.mode = 'hover'; this.hoverOff = { x: 90, y: 0 };
      this.poise = T.armor ? (T.poiseMax || 30) : 0; this.walkRate = T.speed;
      this.set('enter'); this.moving = true;
    }
    releaseToken() { this.token = false; }
    draw(ctx, cam, G) {
      super.draw(ctx, cam, G);
      if (this.state === 'cast' && this.castLen > 0) {
        const sx = Math.round(this.x - cam), sy = Math.round(this.y - 40 * this.scale), ex = sx + this.facing * this.castLen, ey = Math.round(this.y - 26 + (G && G.slope ? G.yoff(this.x + this.facing * this.castLen) - G.yoff(this.x) : 0));
        ctx.strokeStyle = 'rgba(235,235,245,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx + this.facing * 14, sy); ctx.quadraticCurveTo((sx + ex) / 2, sy - 18, ex, ey); ctx.stroke();
        ctx.fillStyle = '#e02020'; ctx.fillRect(ex - 2, ey - 2, 4, 3); ctx.fillStyle = '#f4f4f4'; ctx.fillRect(ex - 2, ey + 1, 4, 2);
      }
      if (this.isBoss && (this.state === 'chargeWind' || this.state === 'charge') && (Y.BOSSES[this.type] || {}).chargeRide === 'buffer')
        drawBuffer(ctx, Math.round(this.x - cam + this.facing * 30 * this.scale), Math.round(this.y), this.facing, this.t, this.state === 'charge');
      if (this.state === 'cartWind' || this.state === 'cart') {
        const V = this.T.vehicle;
        if (V) drawRide(ctx, V, Math.round(this.x - cam), Math.round(this.y), this.facing, this.t, this.state === 'cart');
        else drawCart(ctx, Math.round(this.x - cam + this.facing * 24 * this.scale), Math.round(this.y), this.facing, this.t);
      }
    }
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
      if (T.ranged && this.projCool <= 0 && dx > 80 && dx < 260 && dy < (['bottle', 'cone', 'can', 'bocce', 'dirt'].includes(T.ranged) || (RANGED[T.ranged] && RANGED[T.ranged].arc) ? 40 : 10)) {
        if (T.ranged === 'chair' && !this.weapon) return false;
        if (r < 0.7) { this.startThrow(G, T.ranged); return true; }
      }
      if (this.specCool > 0) return false;
      const sc = this.D.special;
      const go = (st, a, b) => { this.set(st); this.vx = this.vy = 0; this.specCool = randi(a, b) * sc; return true; };
      if (T.leap && dx > 46 && dx < 130 && dy < 14 && r < 0.45) return go('leap', 100, 180);
      if (T.dash && dx > 60 && dx < 210 && dy < 8 && r < 0.55) return go('dash', 110, 190);
      if (T.lunge && dx > 40 && dx < 90 && dy < 7 && r < 0.4) return go('lunge', 100, 180);
      if (T.charge && dx > 90 && dy < 10 && r < 0.45) return go('chargeWind', 180, 280);
      if ((T.cart || T.vehicle) && dx > 70 && dx < 260 && dy < 8 && r < 0.5) return go('cartWind', 140, 220);
      if (T.skate && dx > 60 && dx < 220 && dy < 9 && r < 0.55) return go('skateWind', 110, 190);
      if (T.reel && dx > 64 && dx < 170 && dy < 9 && r < 0.5) return go('castWind', 130, 210);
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
      if (this.T.backflip && Math.random() < 0.35) { this.set('backflip'); this.vz = 4.2; this.z = 0.1; this.vx = -this.facing * 2.4; }
    }
    startThrow(G, kind) { this.set('throwP'); this.projKind = kind; this.vx = this.vy = 0; this.projCool = randi(140, 240) * this.D.proj; }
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
        } else if (this.projKind === 'can') {
          const T = 40, grav = 0.17;
          G.spawnProj({ kind: 'weapon', wtype: 'can', x: this.x + f * 10, y: this.y, z: 36, vx: clamp(dist / T, -4, 4), vy: clamp((p.y - this.y) / T, -1, 1), vz: 2.0, grav, team: 'enemy', spin: true, atk: A({ dmg: 7, stun: 20, sfx: 'clang' }) });
        } else if (this.projKind === 'fish') {
          G.spawnProj({ kind: 'weapon', wtype: 'fish', x: this.x + f * 12, y: this.y, z: 32, vx: f * 4.2, vz: 0.5, grav: 0.04, team: 'enemy', spin: true, dropAs: 'fish', atk: A({ dmg: 9, stun: 24, sfx: 'thwack' }) });
        } else if (this.projKind === 'bocce') {
          const T = 44, grav = 0.17;
          G.spawnProj({ kind: 'weapon', wtype: 'bocce', x: this.x + f * 10, y: this.y, z: 36, vx: clamp(dist / T, -4, 4), vy: clamp((p.y - this.y) / T, -1, 1), vz: 2.2, grav, team: 'enemy', spin: true, dropAs: Math.random() < 0.4 ? 'bocce' : null, atk: A({ dmg: 8, stun: 22, sfx: 'thwack' }) });
        } else if (this.projKind === 'dirt') {
          const T = 40, grav = 0.17;
          for (const oy of [-14, 0, 14]) G.spawnProj({ kind: 'weapon', wtype: 'dirt', x: this.x + f * 14, y: this.y, z: 30, vx: clamp(dist / T, -4, 4) * (0.85 + Math.random() * 0.3), vy: clamp((p.y + oy - this.y) / T, -1.2, 1.2), vz: 2.0, grav, team: 'enemy', spin: true, atk: A({ dmg: 5, stun: 18, sfx: 'land' }) });
        } else if (this.projKind === 'rivet') {
          G.spawnProj({ kind: 'weapon', wtype: 'rivet', x: this.x + f * 12, y: this.y, z: 34, vx: f * 5.4, team: 'enemy', atk: A({ dmg: 8, stun: 20, sfx: 'clang' }) });
        } else if (RANGED[this.projKind]) {
          const R = RANGED[this.projKind], w = this.projKind, n = R.n || 1;
          for (let k = 0; k < n; k++) {
            const oy = n > 1 ? (k - (n - 1) / 2) * (R.spread || 14) : 0;
            if (R.arc) G.spawnProj({ kind: 'weapon', wtype: w, x: this.x + f * 10, y: this.y, z: R.z, vx: clamp(dist / R.T, -4, 4) * (n > 1 ? 0.9 + 0.1 * k : 1), vy: clamp((p.y + oy - this.y) / R.T, -1.2, 1.2), vz: R.vz, grav: R.grav, team: 'enemy', spin: true,
              dropAs: R.drop && Math.random() < R.drop ? w : null, atk: A(R.atk) });
            else G.spawnProj({ kind: 'weapon', wtype: w, x: this.x + f * (12 + k * 6), y: this.y, z: R.z, vx: f * R.vx, vy: oy / 60, team: 'enemy', spin: !!R.spin, wave: R.wave, trail: R.trail, atk: A(R.atk) });
          }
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
        case 'cartWind': { // Coupon Carol rams a shopping cart; Gino and the bikers ride theirs
          const V = this.T.vehicle || 'cart';
          if (this.t === 1) this.bubbleSay(G, choice(V === 'moped' ? ['BEEP BEEP!', 'CIAO, JAGOFF!'] : V === 'bike' ? ['VROOOM!', 'EAT ASPHALT!'] : V === 'board' ? ['KICKFLIP!', 'GRIND TIME!'] : V === 'mtb' ? ['SEND IT!', 'DROPPIN\' IN!', 'STRAVA SEGMENT!'] : ['OUTTA MY WAY!', 'CLEANUP ON AISLE YOU!']));
          this.tint = this.t % 6 < 3 ? '#ffffff' : null;
          if (V !== 'cart' && V !== 'mtb' && this.t % 4 === 0) Y.Audio.sfx('tick');
          if (this.t >= (V === 'bike' ? 30 : V === 'board' || V === 'mtb' ? 16 : 22)) { this.set('cart'); this.atk = Y.EATK[V === 'moped' ? 'mopedRam' : V === 'bike' ? 'bikeRam' : V === 'board' ? 'boardRam' : V === 'mtb' ? 'mtbRam' : 'cartRam']; Y.Audio.sfx(V === 'cart' || V === 'board' || V === 'mtb' ? 'whoosh' : 'roar'); }
          break;
        }
        case 'cart': {
          const V = this.T.vehicle || 'cart';
          this.vx = f * (V === 'bike' ? 5.2 : V === 'moped' ? 4.4 : V === 'board' ? 4.8 : V === 'mtb' ? 5.0 : 3.9); this.vy = 0; this.move(); G.hits(this, this.atk);
          if (this.t % 5 === 0) Y.Audio.sfx('tick');
          if (V !== 'cart' && this.t % 4 === 0) G.dust(this.x - f * 18, this.y, true);
          const b = G.bounds();
          if (this.t > 70 || this.x < b.l + 14 || this.x > b.r - 14) {
            this.set('recover'); this.vx = 0; Y.Audio.sfx('crash');
            G.debris(this.x + f * 20, this.y, 10, V === 'moped' ? ['#e8e4d8', '#1e8a3a', '#c02424'] : V === 'board' ? ['#c8a060', '#2a2a2a', '#40c0c0'] : V === 'mtb' ? ['#5a3a1e', '#e0ff30', '#2a2a2a'] : V === 'bike' ? ['#1a1a1a', '#c8ccd2', '#c02020'] : ['#c8ccd2', '#9aa0a8', '#e83030'], 8);
          }
          break;
        }
        case 'castWind': // Catfish Carl casts his line...
          this.facing = sign(p.x - this.x) || f;
          if (this.t === 1) this.bubbleSay(G, choice(['FISH ON!', 'HERE FISHY FISHY']));
          if (this.t === 18) Y.Audio.sfx('whoosh');
          if (this.t >= 20) { this.set('cast'); this.castLen = 0; this.castHit = false; }
          break;
        case 'cast': { // ...and reels Stosh in if the bobber lands on him
          this.castLen = Math.min(170, this.castLen + 14);
          if (!this.castHit && p.hittable() && p.z < 20 && Math.abs(p.y - this.y) < 10) {
            const d = (p.x - this.x) * this.facing;
            if (d > 20 && d < this.castLen + 6) {
              this.castHit = true; p.takeHit(Y.EATK.reelYank, this, -this.facing, G);
              this.bubbleSay(G, choice(['GOT ONE!', 'REEL \'IM IN!'])); Y.Audio.sfx('tick');
            }
          }
          if (this.t >= 26) { this.castLen = 0; this.afterAttack(); this.cool = this.castHit ? 4 : this.cool; }
          break;
        }
        case 'skateWind':
          this.tint = this.t % 4 < 2 ? '#c0f4ff' : null;
          if (this.t >= 12) { this.set('skate'); this.atk = Y.EATK.skateCheck; this.skX = p.x; Y.Audio.sfx('whoosh'); if (Math.random() < 0.5) this.bubbleSay(G, 'JAM ON!'); }
          break;
        case 'skate': {
          this.vx = f * 4.8; this.vy = clamp((p.y - this.y) * 0.05, -0.6, 0.6); this.move(); G.hits(this, this.atk);
          if (this.t % 6 === 0) G.dust(this.x - f * 8, this.y, true);
          const b = G.bounds();
          if (this.t > 60 || (this.x - this.skX) * f > 70 || this.x < b.l + 14 || this.x > b.r - 14) { this.set('skateStop'); this.vx = f * 2; }
          break;
        }
        case 'skateStop': this.vx *= 0.9; this.move(); if (this.t >= 20) { this.facing = -f; this.afterAttack(); } break;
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
          if (this.t % 24 === 12) { if (!Y.GOD) p.hp = Math.max(1, p.hp - Math.max(1, Math.round(3 * DF().dmg))); p.flash = 5; Y.Audio.sfx('hurt'); G.shakeIt(2); }
          if (this.t >= 120) {
            p.holder = null; if (!Y.GOD) p.hp = Math.max(0, p.hp - Math.round(8 * DF().dmg)); p.z = 10;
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
        case 'charge': return this.chargePose ? P[this.chargePose] : Y.lerpPose(P.charge, Y.walkPose(this.anim * 0.5, 0.8, 0.6), 0.4);
        case 'recover': return P.dizzy;
        case 'hugTry': return P.hug;
        case 'hug': return Object.assign(Y.copyPose(P.hug), { ra1: 1.3 + Math.sin(t * 0.3) * 0.1, la1: 1.2 });
        case 'intro': return Y.walkPose(this.wph);
        case 'taunt': return P.taunt;
        case 'cartWind': return this.T.vehicle === 'board' ? BOARD : this.T.vehicle ? RIDE : P.crouch;
        case 'cart': return this.T.vehicle === 'board' ? BOARD : this.T.vehicle ? RIDE : Y.lerpPose(P.grab, Y.walkPose(this.anim * 0.45, 0.7, 0.4), 0.45);
        case 'skateWind': return P.crouch;
        case 'castWind': return P.swingWind;
        case 'cast': return P.swing;
        case 'skate': return Object.assign(Y.copyPose(P.charge), { ll1: -0.9, ll2: -0.7, rl1: 0.5, rl2: 0.3, head: 0 });
        case 'skateStop': return P.land;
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

  // ================================================================== Bosses (configured by Y.BOSSES)
  class Boss extends Enemy {
    constructor(x, y, id) {
      id = id || 'boss';
      super(id, x, y);
      const cfg = this.cfg = Y.BOSSES[id];
      this.isBoss = true; this.T = Object.assign({}, this.T, { poiseMax: 55 }); this.poise = 55;
      this.baseSpeed = this.T.speed;
      this.summoned = 0; this.comboStep = 0; this.set('intro');
      this.weapon = cfg.weapon ? { type: cfg.weapon, uses: 999 } : null;
      this.chargePose = cfg.chargePose || null;
    }
    dropWeapon() { if (!this.cfg.weapon) super.dropWeapon(); }
    hittable() { if (this.hidden || this.state === 'dig' || this.state === 'digWarn' || (this.state === 'digDown' && this.t > 12)) return false; return super.hittable(); }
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
      this.T.speed = this.baseSpeed * (enraged ? 1.25 : 1.0);
      super.update(G);
    }
    think(G) {
      const p = G.player, dx = Math.abs(p.x - this.x), dy = Math.abs(p.y - this.y), C = this.cfg, M = C.moves;
      this.thinkT = randi(10, 22);
      this.token = true; this.mode = 'engage';
      if (!p.targetable()) { this.mode = 'hover'; this.hoverOff = { x: sign(this.x - p.x) * 120, y: 0 }; return; }
      if ((this.summoned < 1 && this.hp < this.maxHp * 0.62) || (this.summoned < 2 && this.hp < this.maxHp * 0.3)) {
        this.summoned++; this.set('summon'); this.vx = this.vy = 0; return;
      }
      if (this.specCool > 0) return;
      const r = Math.random(), sc = this.D.special;
      const go = (st, a, b) => { this.set(st); this.vx = this.vy = 0; this.specCool = randi(a, b) * sc; };
      if ((M.charge || M.slide) && dx > 100 && dy < 16 && r < (M.charge || M.slide)) return go('chargeWind', 150, 230);
      if (M.roll && dx > 70 && Math.random() < M.roll) return go('rollWind', 150, 220);
      if (M.toss && dx > 70 && Math.random() < M.toss) return go('tossWind', 140, 210);
      if (M.dirt && dx > 60 && Math.random() < M.dirt) return go('dirtWind', 140, 210);
      if (M.dig && dx > 50 && Math.random() < M.dig) return go('digDown', 200, 280);
      if (M.spin && dx < 170 && Math.random() < M.spin) return go('spinWind', 170, 250);
      if (M.rivets && dx > 80 && Math.random() < M.rivets) { this.shot = 'rivet'; return go('rivetWind', 150, 220); }
      if (M.drive && dx > 80 && Math.random() < M.drive) { this.shot = 'golfball'; return go('rivetWind', 140, 210); }
      if (M.cash && dx > 70 && Math.random() < M.cash) return go('tossWind', 140, 210);
      if (M.flood && Math.random() < M.flood) return go('floodWind', 200, 280);
      if (M.brine && dx > 50 && Math.random() < M.brine) return go('brineWind', 170, 250);
      if (M.sonic && dx > 60 && Math.random() < M.sonic) return go('sonicWind', 150, 230);
      if (M.drop && Math.random() < M.drop) return go('dropWind', 170, 250);
      if (M.volley && dx > 60 && Math.random() < M.volley) return go('volleyWind', 140, 210);
      if (M.slam && Math.random() < M.slam) return go('slamWind', 160, 240);
    }
    chooseAttack(G) { this.comboStep = 0; this.startAtk(G, Y.EATK[this.cfg.combo[0]]); }
    ctlAttack(G) {
      const a = this.atk, combo = this.cfg.combo;
      this.vx *= 0.6; this.move();
      if (this.t === a.active[0]) Y.Audio.sfx('whoosh');
      if (this.t >= a.active[0] && this.t <= a.active[1]) { if (G.hits(this, a)) this.connected = true; }
      if (this.t >= a.dur) {
        this.comboStep++;
        if (this.comboStep < combo.length && Math.random() < 0.8) { this.startAtk(G, Y.EATK[combo[this.comboStep]]); return; }
        this.set('idle'); this.cool = (this.hp < this.maxHp * 0.5 ? randi(25, 55) : randi(45, 85)) * this.D.cool; this.thinkT = randi(4, 12);
      }
    }
    ctlSpecial(G) {
      const p = G.player, f = this.facing, C = this.cfg;
      switch (this.state) {
        case 'dizzy':
          if (this.t >= (C.dizzy || 70)) { this.set('idle'); this.thinkT = 5; }
          break;
        case 'chargeWind':
          if (this.chargePose) { // power slide: short wind-up, no grunt
            this.tint = this.t % 6 < 3 ? '#ffb0e0' : null;
            if (this.t === 1) G.bubble(this, 'POWER SLIDE!', 50);
            if (this.t >= 24) { this.set('charge'); this.atk = Y.EATK.charge; Y.Audio.sfx('whoosh'); }
            break;
          }
          super.ctlSpecial(G);
          if (this.t === 1 && C.chargeLines) G.bubble(this, choice(C.chargeLines), 50);
          break;
        case 'charge': {
          this.vx = f * (C.chargeSpeed || 5.2); this.vy = 0; this.move();
          G.hits(this, this.atk);
          if (this.t % 6 === 0) G.dust(this.x - f * 10, this.y, true);
          const b = G.bounds();
          if (this.t > 75 || this.x < b.l + 20 || this.x > b.r - 20) {
            this.set('dizzy'); this.vx = 0; G.shakeIt(8); Y.Audio.sfx('crash');
          }
          break;
        }
        case 'slamWind':
          this.tint = this.t % 6 < 3 ? '#ffd080' : null;
          if (this.t === 1) G.bubble(this, this.chargePose ? 'STAGE DIVE!' : 'HUP!', 40);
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
        case 'rollWind': // Big Sal bowls cheese wheels along the floor
          this.facing = sign(p.x - this.x) || f;
          if (this.t === 1) G.bubble(this, choice(C.rollLines || ['SAY CHEESE!', 'IMPORTED, JAGOFF!']), 50);
          if (this.t === 20) {
            Y.Audio.sfx('throw');
            const two = this.hp < this.maxHp * 0.5;
            const lanes = two ? [-14, 14] : [0];
            for (const dy of lanes) {
              G.spawnProj({ kind: 'roll', wtype: C.rollType || 'cheese', x: this.x + this.facing * 18, y: clamp(this.y + dy, Y.FLOOR_TOP + 2, Y.FLOOR_BOT - 2), z: 0, vx: this.facing * 3.4,
                team: 'enemy', spin: true, pierce: true, life: 200, depth: 11, atk: A({ dmg: 11, kd: true, kb: 3, lift: 3.6, sfx: 'thwack', hs: 5 }) });
            }
          }
          if (this.t >= 40) { this.set('idle'); this.cool = 25; }
          break;
        case 'sonicWind': // Keytar Kenny shreds a sonic wave along the floor (jump it!)
          this.facing = sign(p.x - this.x) || f;
          if (this.t === 1) G.bubble(this, choice(C.sonicLines || ['SHRED!', 'FEEL THE SYNTH!']), 50);
          if (this.t % 4 === 0) Y.Audio.sfx('tick');
          {
            const waves = this.hp < this.maxHp * 0.5 ? [22, 40, 58] : [22, 44];
            if (waves.includes(this.t)) {
              Y.Audio.sfx('special'); G.shakeIt(3);
              G.spawnProj({ kind: 'sonic', x: this.x + this.facing * 24, y: this.y, z: 0, vx: this.facing * 4.4, team: 'enemy', pierce: true, life: 120, depth: 16,
                atk: A({ dmg: 10, kd: true, kb: 3.2, lift: 4, sfx: 'hit', hs: 5 }) });
            }
          }
          if (this.t >= 72) { this.set('idle'); this.cool = 20; }
          break;
        case 'tossWind': { // Bocce Vito lobs bocce balls in a spread
          this.facing = sign(p.x - this.x) || f;
          if (this.t === 1) G.bubble(this, choice(C.tossLines || ['BOCCE!', 'WHO WANTS A POINT?', 'KISS THE PALLINO!']), 50);
          const at = this.hp < this.maxHp * 0.5 ? [16, 26, 36, 46] : [18, 30, 42], i = at.indexOf(this.t);
          if (i >= 0) {
            Y.Audio.sfx('throw');
            const oy = [-18, 18, 0, 0][i], T = 40, dist = p.x - this.x;
            G.spawnProj({ kind: 'weapon', wtype: C.tossType || 'bocce', x: this.x + this.facing * 16, y: this.y, z: 50, vx: clamp(dist / T * (0.8 + i * 0.12), -5, 5), vy: clamp((p.y + oy - this.y) / T, -1.4, 1.4), vz: 2.4, grav: 0.2,
              team: 'enemy', spin: true, atk: A({ dmg: 10, kd: true, kb: 3, lift: 3.4, sfx: 'thwack', hs: 5 }) });
          }
          if (this.t >= at[at.length - 1] + 14) { this.set('idle'); this.cool = 25; }
          break;
        }
        case 'dirtWind': { // Gravedigger Gus flings a spade of dirt
          this.facing = sign(p.x - this.x) || f;
          if (this.t === 1) G.bubble(this, choice(['HAVE SOME DIRT!', 'DUST TO DUST!']), 50);
          const at = this.hp < this.maxHp * 0.5 ? [20, 36] : [22];
          if (at.includes(this.t)) {
            Y.Audio.sfx('whoosh'); G.debris(this.x + this.facing * 20, this.y, 20, ['#5a3a1e', '#7a5430'], 6);
            const T = 38, dist = p.x - this.x;
            for (const oy of [-26, -13, 0, 13, 26]) G.spawnProj({ kind: 'weapon', wtype: 'dirt', x: this.x + this.facing * 22, y: this.y, z: 40, vx: clamp(dist / T, -4.6, 4.6) * (0.85 + Math.random() * 0.3), vy: clamp((p.y + oy - this.y) / T, -1.5, 1.5), vz: 2.2, grav: 0.18,
              team: 'enemy', spin: true, atk: A({ dmg: 7, stun: 22, sfx: 'land' }) });
          }
          if (this.t >= at[at.length - 1] + 22) { this.set('idle'); this.cool = 20; }
          break;
        }
        case 'digDown': // ...and digs himself into the ground
          if (this.t === 1) G.bubble(this, choice(['SEE YA DAHN BELOW!', 'GOIN\' UNDER!']), 50);
          if (this.t % 4 === 0) { G.debris(this.x + rand(-14, 14), this.y, 6, ['#5a3a1e', '#7a5430', '#3a2614'], 3); Y.Audio.sfx('land'); }
          if (this.t >= 24) { this.set('dig'); this.hidden = true; Y.Audio.sfx('quake'); G.shakeIt(4); }
          break;
        case 'dig': { // a mound of dirt tunnels after Stosh
          const dx = p.x - this.x, dy = p.y - this.y, b = G.bounds(), sp = this.hp < this.maxHp * 0.5 ? 3.0 : 2.4;
          this.x = clamp(this.x + clamp(dx, -sp, sp), b.l + 20, b.r - 20); this.y = clamp(this.y + clamp(dy, -1.3, 1.3), Y.FLOOR_TOP, Y.FLOOR_BOT);
          if (this.t % 5 === 0) G.dust(this.x, this.y, true);
          if (this.t % 10 === 0) Y.Audio.sfx('stomp');
          if ((Math.abs(dx) < 6 && Math.abs(dy) < 4 && this.t > 30) || this.t > 100) this.set('digWarn');
          break;
        }
        case 'digWarn': // the ground shakes — move!
          if (this.t % 3 === 0) G.debris(this.x + rand(-10, 10), this.y, 2, ['#5a3a1e', '#7a5430'], 1);
          if (this.t >= 26) {
            this.set('digUp'); this.hidden = false; this.vz = 6.2; this.z = 0.1; this.vx = this.vy = 0;
            G.shakeIt(10); Y.Audio.sfx('quake'); G.debris(this.x, this.y, 10, ['#5a3a1e', '#7a5430', '#3a2614', '#4a7a3a'], 16);
          }
          break;
        case 'digUp':
          if (this.t < 16) G.hits(this, Y.EATK.gusErupt);
          if (this.move()) { this.set('slamLand'); G.dust(this.x - 14, this.y); G.dust(this.x + 14, this.y); Y.Audio.sfx('thud'); }
          break;
        case 'spinWind': // Big Rusty winds up the wrench cyclone
          this.tint = this.t % 6 < 3 ? '#ffb080' : null;
          if (this.t === 1) G.bubble(this, choice(C.spinLines || ['WRENCH TIME!', 'TIGHTEN UP!']), 50);
          if (this.t >= 22) { this.set('spin'); this.atk = Y.EATK[C.spinAtk || 'wrenchSpin']; }
          break;
        case 'spin': {
          const dx = p.x - this.x, dy = p.y - this.y, sp = this.hp < this.maxHp * 0.5 ? 2.9 : 2.3;
          this.vx = clamp(dx * 0.05, -sp, sp); this.vy = clamp(dy * 0.05, -1, 1); this.move();
          this.facing = (this.t >> 2) % 2 ? 1 : -1;
          if (this.t % 14 === 0) { this.hitList.clear(); Y.Audio.sfx('spin'); }
          G.hits(this, this.atk);
          if (this.t % 6 === 0) G.dust(this.x + rand(-12, 12), this.y, true);
          if (this.t > 96) { this.set('dizzy'); this.vx = this.vy = 0; this.t = Math.round((C.dizzy || 60) * 0.3); }
          break;
        }
        case 'rivetWind': { // hot rivets, three lanes
          this.facing = sign(p.x - this.x) || f;
          const golf = this.shot === 'golfball';
          if (this.t === 1) G.bubble(this, choice(golf ? ['FORE!', 'GRIP IT AND RIP IT!'] : ['HOT RIVETS!', 'CATCH, JAGOFF!']), 50);
          const at = this.hp < this.maxHp * 0.5 ? [14, 22, 30, 38, 46] : [16, 26, 36], i = at.indexOf(this.t);
          if (i >= 0) {
            Y.Audio.sfx('throw');
            const oy = [-14, 14, 0, -7, 7][i];
            G.spawnProj({ kind: 'weapon', wtype: golf ? 'golfball' : 'rivet', x: this.x + this.facing * 18, y: this.y, z: golf ? 30 : 44, vx: this.facing * (golf ? 6.6 : 5.6), vy: clamp((p.y + oy - this.y) / 50, -0.8, 0.8),
              team: 'enemy', trail: golf ? 'rgba(255,255,255,0.4)' : null, atk: A({ dmg: 9, stun: 22, sfx: golf ? 'thwack' : 'clang', hs: 4 }) });
          }
          if (this.t >= at[at.length - 1] + 14) { this.set('idle'); this.cool = 20; }
          break;
        }
        case 'floodWind': { // Brewmaster Bruno busts a fermenter: a wave of beer rolls the whole floor (jump it!)
          this.facing = sign(p.x - this.x) || f;
          this.tint = this.t % 6 < 3 ? '#ffe080' : null;
          if (this.t === 1) G.bubble(this, choice(C.floodLines || ['FLOOD WARNING!', 'ON THE HOUSE!', 'IT\'S A KEG PARTY!']), 60);
          if (this.t % 6 === 0 && this.t < 30) Y.Audio.sfx('tick');
          const waves = this.hp < this.maxHp * 0.5 ? [30, 62] : [30];
          const wi = waves.indexOf(this.t);
          if (wi >= 0) {
            Y.Audio.sfx('crash'); G.shakeIt(6);
            const b = G.bounds(), fromBack = wi === 1, dir = fromBack ? -this.facing : this.facing;
            const x0 = fromBack ? (dir > 0 ? b.l - 20 : b.r + 20) : this.x + this.facing * 26;
            G.spawnProj({ kind: 'foam', lava: C.floodKind === 'lava', fk: C.floodKind, x: x0, y: (Y.FLOOR_TOP + Y.FLOOR_BOT) / 2, z: 0, vx: dir * 3.4, team: 'enemy', pierce: true, life: 190, depth: (Y.FLOOR_BOT - Y.FLOOR_TOP) / 2 + 4,
              atk: A({ dmg: 11, kd: true, kb: 3.4, lift: 4.2, sfx: 'crash', hs: 5 }) });
          }
          if (this.t >= waves[waves.length - 1] + 26) { this.set('idle'); this.cool = 20; }
          break;
        }
        case 'brineWind': { // Pickle Pete lobs jars that leave slick brine puddles
          this.facing = sign(p.x - this.x) || f;
          if (this.t === 1) G.bubble(this, choice(['BRINE TIME!', 'MIND THE FLOOR, HON!', 'SLIPPERY WHEN DILL!']), 50);
          const at = this.hp < this.maxHp * 0.5 ? [16, 26, 36, 46] : [18, 30, 42], i = at.indexOf(this.t);
          if (i >= 0) {
            Y.Audio.sfx('throw');
            const tx = p.x + [-30, 30, 0, 50][i] * (i % 2 ? 1 : -1) * 0.6, ty = clamp(p.y + [-14, 14, 0, -8][i], Y.FLOOR_TOP + 4, Y.FLOOR_BOT - 4), T = 40;
            G.spawnProj({ kind: 'weapon', wtype: 'jar', puddle: true, x: this.x + this.facing * 16, y: this.y, z: 50, vx: clamp((tx - this.x) / T, -5, 5), vy: clamp((ty - this.y) / T, -1.6, 1.6), vz: 2.6, grav: 0.195,
              team: 'enemy', spin: true, atk: A({ dmg: 8, stun: 22, sfx: 'glass', hs: 4 }) });
          }
          if (this.t >= at[at.length - 1] + 16) { this.set('idle'); this.cool = 22; }
          break;
        }
        case 'dropWind': { // things come down from the racks / the canopy / the crate stacks — watch the shadows!
          this.facing = sign(p.x - this.x) || f;
          this.tint = this.t % 6 < 3 ? '#ffe0a0' : null;
          if (this.t === 1) G.bubble(this, choice(C.dropLines || ['LOOK OUT BELOW!']), 60);
          if (this.t === 14) { Y.Audio.sfx('crash'); G.shakeIt(5); }
          const enr = this.hp < this.maxHp * 0.5, at = enr ? [14, 20, 26, 32, 38] : [14, 22, 30], i = at.indexOf(this.t);
          if (i >= 0) {
            const types = C.dropTypes || ['crate'], b = G.bounds();
            const tx = clamp(i === 0 ? p.x : p.x + rand(-90, 90), b.l + 16, b.r - 16), ty = clamp(i === 0 ? p.y : p.y + rand(-26, 26), Y.FLOOR_TOP + 4, Y.FLOOR_BOT - 4);
            G.spawnProj({ kind: 'drop', wtype: types[i % types.length], x: tx, y: ty, z: 280, delay: 34, team: 'enemy', pierce: true, life: 400, depth: 9,
              atk: A({ dmg: 13, kd: true, kb: 2.6, lift: 3.6, sfx: 'crash', hs: 6 }) });
          }
          if (this.t >= at[at.length - 1] + 20) { this.set('idle'); this.cool = 25; }
          break;
        }
        case 'volleyWind': { // Vinyl Vic flings fans of records like frisbees
          this.facing = sign(p.x - this.x) || f;
          if (this.t === 1) G.bubble(this, choice(C.volleyLines || ['SPIN THIS!']), 50);
          const enr = this.hp < this.maxHp * 0.5, at = enr ? [16, 32, 48] : [18, 38];
          if (at.includes(this.t)) {
            Y.Audio.sfx('throw');
            const fan = enr ? [-24, -12, 0, 12, 24] : [-16, 0, 16];
            for (const oy of fan) G.spawnProj({ kind: 'weapon', wtype: C.volleyType || 'record', x: this.x + this.facing * 18, y: this.y, z: 36, vx: this.facing * 4.6, vy: oy / 46,
              team: 'enemy', spin: true, trail: 'rgba(200,180,255,0.3)', atk: A({ dmg: 9, stun: 22, sfx: 'slash', hs: 4 }) });
          }
          if (this.t >= at[at.length - 1] + 16) { this.set('idle'); this.cool = 22; }
          break;
        }
        case 'summon':
          if (this.t === 8) { G.bubble(this, C.summonLine, 90); Y.Audio.sfx('roar'); }
          if (this.t === 30) {
            const list = C.summons[Math.min(this.summoned, C.summons.length) - 1];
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
        case 'rollWind': return this.t < 20 ? P.pickup : P.throwRel;
        case 'sonicWind': return Object.assign(Y.copyPose(P.taunt), { ra2: 2.9 + Math.sin(this.t * 0.9) * 0.25, lean: -0.15 });
        case 'tossWind': case 'brineWind': case 'volleyWind': return (this.t % 10) < 5 ? P.throwWind : P.throwRel;
        case 'dropWind': return this.t < 12 ? P.swingWind : (this.t < 18 ? P.upper : Object.assign(Y.copyPose(P.taunt), { la1: -2.6, ra1: -2.6, la2: 0.3, ra2: 0.3, head: -0.25 }));
        case 'rivetWind': return this.shot === 'golfball' ? ((this.t % 10) < 6 ? P.swingWind : P.swing) : ((this.t % 10) < 5 ? P.throwWind : P.throwRel);
        case 'floodWind': return this.t < 26 ? P.crouch : P.upper;
        case 'dirtWind': return (this.t % 16) < 10 ? P.swingWind : P.swing;
        case 'digDown': case 'dig': case 'digWarn': return P.crouch;
        case 'digUp': return P.upper;
        case 'spinWind': return P.crouch;
        case 'spin': return P.spin;
        case 'chargeWind': return this.chargePose ? P.crouch : P.crouch;
        case 'dizzy': return Object.assign(Y.copyPose(P.dizzy), { head: 0.4 * Math.sin(this.t * 0.2), lean: -0.1 + 0.08 * Math.sin(this.t * 0.15) });
        default: return super.targetPose();
      }
    }
    draw(ctx, cam, G) {
      if (this.state === 'dig' || this.state === 'digWarn' || (this.state === 'digDown' && this.t > 14)) { // the dirt mound
        const sx = Math.round(this.x - cam + (this.state === 'digWarn' ? (G.frame % 2 ? 2 : -2) : 0)), sy = Math.round(this.y);
        ctx.fillStyle = '#3a2614'; ctx.beginPath(); ctx.ellipse(sx, sy, 20, 7, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#5a3a1e'; ctx.beginPath(); ctx.ellipse(sx - 2, sy - 1, 16, 5, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#7a5430'; for (let i = 0; i < 5; i++) ctx.fillRect(sx - 12 + i * 6, sy - 4 - ((G.frame + i * 3) % 4), 2, 2);
        if (this.state === 'digWarn') Y.text(ctx, '!', sx, sy - 22, '#ff4040', 2, 'center', null);
        if (this.state !== 'digDown') return;
      }
      super.draw(ctx, cam, G);
      if (this.state === 'dizzy') {
        for (let i = 0; i < 3; i++) {
          const a = G.frame * 0.15 + i * 2.1;
          Y.text(ctx, '*', this.x - cam + Math.cos(a) * 14, this.y - this.h - 14 + Math.sin(a) * 4, '#ffe040', 1, 'center', null);
        }
      }
      if (this.state === 'sonicWind' && (G.frame >> 2) % 2) {
        Y.text(ctx, choice(['~', '*']), this.x - cam + this.facing * 26, this.y - this.h * 0.7 - rand(0, 10), '#ff80e0', 1, 'center', null);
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
      if (this.loose && this.t >= 900) this.remove = true;
      if (this.z > 0 || this.vz > 0) {
        this.vz -= GRAV; this.z += this.vz;
        if (this.z <= 0) { this.z = 0; if (this.vz < -1.6) { this.vz = -this.vz * 0.35; this.z = 0.1; } else this.vz = 0; }
      }
    }
    drawShadow(ctx, cam) {
      if (this.loose && this.t >= 720 && (this.t >> 2) % 2) return; // blinks with the item
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(Math.round(this.x - cam), Math.round(this.y), 10, 2.5, 0, 0, 7); ctx.fill();
    }
    draw(ctx, cam, G) {
      if (this.loose && this.t >= 720 && (this.t >> 2) % 2) return; // about to vanish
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
  // a floor buffer pushed out in front (Night Shift Norm's charge): round pad, motor housing, handle back to his hands
  function drawBuffer(ctx, x, y, f, t, on) {
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#141416'; ctx.fillRect(-17, -6, 34, 6); ctx.fillStyle = '#3a3a40'; ctx.fillRect(-16, -5, 32, 2);
    ctx.fillStyle = '#101010'; ctx.fillRect(-14, -19, 28, 14);
    ctx.fillStyle = on && t % 4 < 2 ? '#d84040' : '#c02a2a'; ctx.fillRect(-13, -18, 26, 12);
    ctx.fillStyle = '#e86060'; ctx.fillRect(-12, -18, 24, 2); ctx.fillStyle = '#8a1a1a'; for (let k = -9; k < 12; k += 4) ctx.fillRect(k, -14, 2, 6);
    ctx.fillStyle = '#6a6e76'; ctx.fillRect(-15, -36, 3, 20); ctx.fillStyle = '#2a2a2e'; ctx.fillRect(-24, -40, 14, 4);
    ctx.strokeStyle = '#141414'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, -16); ctx.quadraticCurveTo(-30, -14, -32, -26); ctx.stroke();
    if (on) { ctx.fillStyle = 'rgba(230,240,250,0.7)'; for (let k = 0; k < 4; k++) ctx.fillRect(-18 - ((t * 3 + k * 7) % 22), -3 - k, 4, 1); }
    ctx.restore();
  }
  function drawCart(ctx, x, y, f, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
    ctx.fillStyle = '#101010'; ctx.fillRect(-13, -21, 27, 15); // outline
    ctx.fillStyle = '#c8ccd2'; ctx.fillRect(-12, -20, 25, 13);
    ctx.fillStyle = '#7a8088';
    for (let i = -10; i < 13; i += 3) ctx.fillRect(i, -20, 1, 13);
    for (let j = -17; j < -7; j += 3) ctx.fillRect(-12, j, 25, 1);
    ctx.fillStyle = '#e83030'; ctx.fillRect(-15, -24, 4, 2); ctx.fillRect(-14, -22, 2, 4); // handle
    ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-10, -7, 22, 2);
    ctx.fillStyle = '#3a8a3a'; ctx.fillRect(-6, -24, 6, 4); ctx.fillStyle = '#e8c040'; ctx.fillRect(2, -23, 7, 3); // groceries
    const sp = (t >> 1) % 2;
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-10, -5, 4, 4); ctx.fillRect(8, -5, 4, 4);
    ctx.fillStyle = '#6a6a6a'; ctx.fillRect(-9 + sp, -4, 1, 1); ctx.fillRect(9 + sp, -4, 1, 1);
    ctx.restore();
  }
  // Gino's moped and the bikers' choppers, drawn over the rider's legs
  function drawRide(ctx, V, x, y, f, t, moving) {
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
    const R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
    const wheel = (cx, cy, r) => {
      ctx.fillStyle = '#101010'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a8a90'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.45, 0, 7); ctx.fill();
      const a = moving ? t * 0.6 : 0; ctx.fillStyle = '#d8d8e0'; ctx.fillRect(cx + Math.cos(a) * r * 0.6 - 0.5, cy + Math.sin(a) * r * 0.6 - 0.5, 1.5, 1.5);
    };
    if (V === 'mtb') { // full-suspension mountain bike, mud on the tires
      const knob = (cx, cy) => {
        ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
        ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
        const a0 = moving ? t * 0.5 : 0;
        ctx.fillStyle = '#c8ccd2'; for (let k = 0; k < 4; k++) { const a = a0 + k * 1.57; ctx.fillRect(cx + Math.cos(a) * 2.5 - 0.5, cy + Math.sin(a) * 2.5 - 0.5, 1, 1); }
        ctx.fillStyle = '#6a4a2a'; for (let k = 0; k < 8; k++) { const a = a0 + k * 0.785; ctx.fillRect(cx + Math.cos(a) * 7 - 1, cy + Math.sin(a) * 7 - 1, 2, 2); }
      };
      knob(-16, -7); knob(17, -7);
      ctx.lineCap = 'round'; ctx.strokeStyle = '#141414'; ctx.lineWidth = 3.4;
      const tube = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) ctx.lineTo(pts[k], pts[k + 1]); ctx.stroke(); };
      tube([-16, -7, -2, -10, 10, -24]); tube([-2, -10, -6, -23]); tube([-16, -7, -6, -19]); tube([-6, -19, 9, -21]); tube([10, -24, 17, -7]);
      ctx.strokeStyle = '#e0ff30'; ctx.lineWidth = 2;
      tube([-16, -7, -2, -10, 10, -24]); tube([-2, -10, -6, -23]); tube([-16, -7, -6, -19]); tube([-6, -19, 9, -21]);
      ctx.strokeStyle = '#c8ccd2'; tube([11, -22, 17, -7]); ctx.strokeStyle = '#2a2a2a'; tube([10, -24, 12, -19]);
      R('#e03020', -8, -18, 4, 3); // rear shock spring
      R('#141414', -11, -26, 10, 3); R('#3a3a3a', -10, -26, 8, 1); // saddle
      R('#141414', 9, -29, 2, 5); R('#141414', 6, -30, 9, 2); R('#e0ff30', 5, -30, 2, 2); // bars + grips
      R('#9aa0a8', -4, -12, 4, 4); R('#141414', -6, -9, 8, 1); // crank & chainring
      if (moving && (t >> 1) % 2) { ctx.fillStyle = 'rgba(120,90,50,0.6)'; for (let k = 0; k < 3; k++) ctx.fillRect(-26 - k * 4 - (t % 5), -4 - k * 3, 2, 2); }
    } else if (V === 'board') { // skateboard deck with griptape
      wheel(-9, -2, 2); wheel(9, -2, 2);
      R('#1a1a1a', -14, -5, 28, 2); R('#c8a060', -14, -3, 28, 1); R('#40c0c0', -6, -3, 12, 1);
      R('#1a1a1a', -15, -6, 2, 1); R('#1a1a1a', 13, -6, 2, 1);
      if (moving && (t >> 1) % 2) { ctx.fillStyle = 'rgba(255,220,120,0.8)'; ctx.fillRect(-16 - (t % 4), -2, 2, 1); }
    } else if (V === 'moped') {
      wheel(-14, -5, 5); wheel(15, -5, 5);
      ctx.fillStyle = '#100c0c'; ctx.beginPath(); ctx.ellipse(-10, -15, 13, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8e4d8'; ctx.beginPath(); ctx.ellipse(-10, -15, 12, 8, 0, 0, 7); ctx.fill();
      R('#c8c2b4', -20, -12, 18, 3); R('#1e8a3a', -18, -17, 5, 2); R('#f4f4f0', -13, -17, 5, 2); R('#c02424', -8, -17, 5, 2);
      R('#2a2420', -20, -24, 16, 4); R('#100c0c', -3, -10, 15, 4); R('#c8c2b4', -2, -9, 13, 2);
      ctx.fillStyle = '#100c0c'; ctx.beginPath(); ctx.moveTo(7, -7); ctx.lineTo(14, -7); ctx.lineTo(14, -34); ctx.lineTo(9, -31); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8e4d8'; ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(13, -8); ctx.lineTo(13, -33); ctx.lineTo(10, -30); ctx.closePath(); ctx.fill();
      R('#9aa0a8', 12, -42, 2, 10); R('#2a2a2a', 6, -43, 12, 2); R('#ffe890', 14, -39, 3, 3);
      R('#9aa0a8', 13, -8, 2, 4);
      if (moving && (t >> 2) % 2) { ctx.fillStyle = 'rgba(200,200,210,0.6)'; ctx.beginPath(); ctx.arc(-24 - (t % 6), -8, 3, 0, 7); ctx.fill(); }
    } else { // chopper
      wheel(-20, -7, 7); wheel(22, -7, 7);
      R('#101010', -20, -16, 30, 3); R('#101010', -22, -22, 4, 15);
      ctx.strokeStyle = '#b8bcc4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, -32); ctx.lineTo(22, -7); ctx.stroke();
      R('#c8ccd2', -6, -15, 12, 8); R('#8a8e96', -5, -12, 10, 1); R('#8a8e96', -5, -9, 10, 1);
      R('#c8ccd2', -24, -9, 16, 2); R('#9aa0a8', -26, -10, 4, 3);
      ctx.fillStyle = '#100c0c'; ctx.beginPath(); ctx.ellipse(4, -21, 10, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#b01818'; ctx.beginPath(); ctx.ellipse(4, -21, 9, 4, 0, 0, 7); ctx.fill();
      R('#ffb030', 0, -22, 6, 1); R('#ff6020', 2, -21, 6, 1); R('#ffd0d0', 1, -24, 5, 1);
      R('#1a1a1a', -18, -25, 14, 4);
      R('#b8bcc4', 12, -46, 2, 14); R('#b8bcc4', 8, -47, 8, 2); R('#ffe890', 16, -32, 4, 4);
      if (moving && (t >> 1) % 2) { ctx.fillStyle = 'rgba(80,80,90,0.5)'; ctx.beginPath(); ctx.arc(-30 - (t % 8), -9, 4, 0, 7); ctx.fill(); }
    }
    ctx.restore();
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
      case 'cannoli':
        plate();
        for (let i = 0; i < 2; i++) {
          ctx.fillStyle = '#d8a050'; ctx.fillRect(-8 + i * 8, -7 - i, 8, 4);
          ctx.fillStyle = '#fff6e0'; ctx.fillRect(-9 + i * 8, -7 - i, 2, 4); ctx.fillRect(-1 + i * 8, -7 - i, 2, 4);
          ctx.fillStyle = '#5a3018'; ctx.fillRect(-9 + i * 8, -6 - i, 1, 1); ctx.fillStyle = '#40a040'; ctx.fillRect(0 + i * 8, -5 - i, 1, 1);
        }
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-4, -10, 1, 1); ctx.fillRect(3, -11, 1, 1);
        break;
      case 'wings':
        ctx.fillStyle = '#e8e8f0'; ctx.fillRect(-9, -6, 18, 6); ctx.fillStyle = '#c03020'; ctx.fillRect(-9, -6, 18, 1);
        for (let i = 0; i < 4; i++) { ctx.fillStyle = '#d0501a'; ctx.beginPath(); ctx.ellipse(-6 + i * 4, -7, 2.6, 1.8, 0.4, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#7ac040'; ctx.fillRect(6, -11, 1, 5); ctx.fillRect(8, -10, 1, 4);
        break;
      case 'meatball': // hoagie with meatballs and gravy
        plate();
        ctx.fillStyle = '#d8a050'; ctx.fillRect(-10, -7, 20, 4); ctx.fillStyle = '#e8c070'; ctx.fillRect(-10, -7, 20, 1);
        for (let i = 0; i < 4; i++) { ctx.fillStyle = '#7a3418'; ctx.beginPath(); ctx.arc(-7 + i * 4.6, -8, 2.4, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#c02818'; ctx.fillRect(-8, -7, 16, 1); ctx.fillStyle = '#f4f0d0'; ctx.fillRect(-5, -10, 2, 1); ctx.fillRect(3, -10, 2, 1);
        break;
      case 'biscotti':
        ctx.fillStyle = '#c8a060'; ctx.fillRect(-7, -6, 6, 5); ctx.fillRect(1, -7, 6, 5);
        ctx.fillStyle = '#e8c890'; ctx.fillRect(-7, -6, 6, 1); ctx.fillRect(1, -7, 6, 1);
        ctx.fillStyle = '#8a5a28'; ctx.fillRect(-5, -4, 1, 1); ctx.fillRect(3, -5, 1, 1); ctx.fillRect(5, -3, 1, 1);
        break;
      case 'haluski': // buttered noodles + cabbage in a bowl
        ctx.fillStyle = '#e8e8f0'; ctx.beginPath(); ctx.ellipse(0, -3, 10, 4, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(-10, -5, 20, 2);
        ctx.fillStyle = '#f0d890'; for (let i = 0; i < 6; i++) ctx.fillRect(-8 + i * 3, -8 + (i % 2), 3, 2);
        ctx.fillStyle = '#a8c880'; ctx.fillRect(-5, -8, 3, 2); ctx.fillRect(3, -9, 3, 2);
        break;
      case 'pretzel': // big soft pretzel with salt
        ctx.strokeStyle = '#a8642a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-3, -6, 4, 0.3, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(3, -6, 4, Math.PI * 1.1, Math.PI * 2.7); ctx.stroke();
        ctx.fillStyle = '#f4f4f4'; ctx.fillRect(-5, -9, 1, 1); ctx.fillRect(2, -10, 1, 1); ctx.fillRect(5, -6, 1, 1); ctx.fillRect(-2, -3, 1, 1);
        break;
      case 'kielbasa': // kielbasa on a bed of kraut
        plate();
        ctx.fillStyle = '#e8e0a0'; for (let i = 0; i < 7; i++) ctx.fillRect(-9 + i * 3, -6 + (i % 2), 3, 1);
        ctx.fillStyle = '#8a2a1a'; ctx.beginPath(); ctx.ellipse(0, -8, 10, 2.6, -0.1, 0, 7); ctx.fill();
        ctx.fillStyle = '#b84a2a'; ctx.fillRect(-7, -10, 12, 1); ctx.fillStyle = '#5a1a0e'; ctx.fillRect(-4, -8, 1, 2); ctx.fillRect(2, -8, 1, 2);
        break;
      case 'fries': // paper boat of fries + ketchup
        ctx.fillStyle = '#f4f4f0'; ctx.fillRect(-7, -6, 14, 5); ctx.fillStyle = '#c02020'; ctx.fillRect(-7, -6, 14, 1);
        ctx.fillStyle = '#f0c040'; for (let i = 0; i < 6; i++) ctx.fillRect(-6 + i * 2.2, -12 + (i % 3), 1.6, 7);
        ctx.fillStyle = '#c01818'; ctx.beginPath(); ctx.ellipse(3, -9, 3, 1.4, 0, 0, 7); ctx.fill();
        break;
      case 'pancakes': // stack with butter and syrup
        plate();
        for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#d8a050' : '#e8b868'; ctx.fillRect(-8, -6 - i * 2, 16, 2); }
        ctx.fillStyle = '#9a4a10'; ctx.fillRect(-8, -14, 16, 1); ctx.fillRect(-6, -13, 2, 4); ctx.fillRect(4, -13, 2, 3);
        ctx.fillStyle = '#fff2a0'; ctx.fillRect(-2, -16, 4, 2);
        break;
      case 'coffee': // diner mug, steaming
        ctx.fillStyle = '#f4f4f0'; ctx.fillRect(-4, -9, 8, 8); ctx.strokeStyle = '#f4f4f0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(5, -5, 2.4, -1.4, 1.4); ctx.stroke();
        ctx.fillStyle = '#4a2a14'; ctx.fillRect(-3, -9, 6, 1.5); ctx.fillStyle = '#c02020'; ctx.fillRect(-4, -6, 8, 1);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.25 * Math.sin(t * 0.1)) + ')'; ctx.fillRect(-1, -13 - (t >> 3) % 3, 1, 3); ctx.fillRect(1, -14 + (t >> 3) % 2, 1, 3);
        break;
      case 'citychicken': // cubes on skewers, breaded
        plate();
        for (let i = 0; i < 2; i++) { ctx.fillStyle = '#e8e0d0'; ctx.fillRect(-10 + i * 2, -6 - i * 3, 20, 1); for (let k = 0; k < 4; k++) { ctx.fillStyle = '#c8842a'; ctx.fillRect(-7 + k * 4 + i * 2, -8 - i * 3, 3, 4); } }
        break;
      case 'fishsammich': // a fish sandwich bigger than the bun
        plate();
        ctx.fillStyle = '#e8c070'; ctx.fillRect(-6, -6, 12, 2);
        ctx.fillStyle = '#c88a30'; ctx.fillRect(-11, -9, 22, 3); ctx.fillStyle = '#e0a848'; ctx.fillRect(-10, -9, 20, 1);
        ctx.fillStyle = '#e8c070'; ctx.fillRect(-6, -12, 12, 3); ctx.fillStyle = '#ffe0a0'; ctx.fillRect(-4, -12, 5, 1);
        break;
      case 'donut': // pink box, a few left
        ctx.fillStyle = '#f0a0c0'; ctx.fillRect(-9, -6, 18, 6); ctx.fillStyle = '#d07090'; ctx.fillRect(-9, -6, 18, 1);
        for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#c87a3a', '#f4a0c0', '#5a3018'][i]; ctx.beginPath(); ctx.arc(-5 + i * 5, -8, 2.6, 0, 7); ctx.fill(); ctx.fillStyle = '#f0d8b0'; ctx.fillRect(-5.5 + i * 5, -8.5, 1, 1); }
        ctx.fillStyle = '#ffe060'; ctx.fillRect(-1, -10, 1, 1); ctx.fillStyle = '#60c0ff'; ctx.fillRect(1, -9, 1, 1);
        break;
      case 'hotdog':
        ctx.fillStyle = '#e8b868'; ctx.beginPath(); ctx.ellipse(0, -5, 9, 3, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#b8482a'; ctx.beginPath(); ctx.ellipse(0, -7, 10, 2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#f0d020'; for (let i = 0; i < 5; i++) ctx.fillRect(-7 + i * 3, -8 + (i % 2), 2, 1);
        break;
      case 'apple':
        ctx.fillStyle = '#c02020'; ctx.beginPath(); ctx.arc(-1.5, -5, 4, 0, 7); ctx.arc(1.5, -5, 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#ff6060'; ctx.fillRect(-3, -7, 2, 2); ctx.fillStyle = '#4a2a10'; ctx.fillRect(0, -11, 1, 3); ctx.fillStyle = '#3a8a2a'; ctx.fillRect(1, -11, 3, 2);
        break;
      case 'trailmix': // zip bag of gorp
        ctx.fillStyle = 'rgba(230,240,250,0.85)'; ctx.fillRect(-6, -13, 12, 13); ctx.fillStyle = '#3a6ac0'; ctx.fillRect(-6, -13, 12, 2);
        for (let i = 0; i < 12; i++) { ctx.fillStyle = ['#a86a30', '#e8c070', '#c02020', '#3a6ac0', '#5a3018'][i % 5]; ctx.fillRect(-5 + (i * 7) % 10, -9 + Math.floor(i / 4) * 3, 2, 2); }
        break;
      case 'pbj': // sandwich in waxed paper
        ctx.fillStyle = '#f0ece0'; ctx.fillRect(-9, -4, 18, 4);
        ctx.fillStyle = '#e8c890'; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(8, -4); ctx.lineTo(0, -13); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#7a2a5a'; ctx.fillRect(-5, -6, 10, 1); ctx.fillStyle = '#b07a3a'; ctx.fillRect(-6, -5, 12, 1);
        break;
      case 'pizza': // a big floppy slice
        ctx.fillStyle = '#c8843a'; ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(10, -9); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f4d060'; ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(8, -8); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#b02a1a'; ctx.fillRect(-4, -7, 2, 2); ctx.fillRect(2, -7, 2, 2); ctx.fillRect(-1, -5, 2, 2);
        ctx.fillStyle = '#a86020'; ctx.fillRect(-10, -10, 20, 2);
        break;
      case 'jumbo': // fried jumbo (bologna) on white bread
        ctx.fillStyle = '#e8d4a8'; ctx.fillRect(-8, -9, 16, 3); ctx.fillRect(-8, -3, 16, 3);
        ctx.fillStyle = '#d87a8a'; ctx.fillRect(-9, -6, 18, 3); ctx.fillStyle = '#8a3a2a'; ctx.fillRect(-9, -5, 18, 1);
        ctx.fillStyle = '#f0c020'; ctx.fillRect(-5, -6, 6, 1); ctx.fillStyle = '#c8a060'; ctx.fillRect(-8, -10, 16, 1);
        break;
      case 'chipchop': // chipped chopped ham in a deli wrap
        ctx.fillStyle = '#f4f0e4'; ctx.fillRect(-9, -6, 18, 6); ctx.fillStyle = '#e8a0a8'; ctx.fillRect(-7, -9, 14, 4);
        ctx.fillStyle = '#d07880'; for (let k = -6; k < 7; k += 3) ctx.fillRect(k, -8, 2, 1);
        ctx.fillStyle = '#c02a2a'; ctx.fillRect(-9, -4, 18, 1);
        break;
      case 'pop': // glass bottle of pop
        ctx.fillStyle = '#7a3a12'; ctx.fillRect(-2, -12, 4, 12); ctx.fillRect(-1, -15, 2, 3);
        ctx.fillStyle = '#e8e0c0'; ctx.fillRect(-2, -8, 4, 3); ctx.fillStyle = '#c02020'; ctx.fillRect(-1, -16, 2, 1);
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-1, -11, 1, 3);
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
      this.hp = type === 'crate' || type === 'keg' || type === 'amp' || type === 'drum' || type === 'turntable' || type === 'toolbox' || type === 'toilet' || type === 'bin' || type === 'stump' ? 2 : 1; this.flash = 0; this.shk = 0; this.remove = false; this.state = 'idle';
      this.h = 40; this.w = type === 'crate' ? 12 : 9; // tall hit area so punches connect
    }
    hittable() { return !this.remove; }
    update() { if (this.flash > 0) this.flash--; if (this.shk > 0) this.shk--; }
    takeHit(atk, src, dir, G) {
      this.hp--; this.flash = 5; this.shk = 8;
      G.hitstop = Math.max(G.hitstop, 3);
      if (this.hp > 0) { Y.Audio.sfx('punch'); return true; }
      this.remove = true; Y.Audio.sfx(this.type === 'trash' ? 'clang' : 'break');
      const cols = { trash: ['#8a9098', '#6a7078', '#c8ccd0'], news: ['#2a5ab0', '#e8e8e8', '#1a3a80'], crate: ['#a8743a', '#8a5a28', '#c89050'], barrel: ['#ff6a10', '#f4f4f4'],
        produce: ['#a8743a', '#d82a1a', '#3a9a2a'], icebox: ['#2a6aa0', '#e8f4ff', '#8fb0c4'], keg: ['#9aa2aa', '#c8d0d8', '#e0a020'], amp: ['#1a1a1a', '#c8b070', '#3a3a3a'],
        planter: ['#a8a090', '#c02424', '#3a8a3a', '#5a3a1e'], toolbox: ['#c02424', '#9aa0a8', '#2a2a2a'], urn: ['#6a6a62', '#8a8a80', '#5a3a1e', '#a03060'],
        toilet: ['#f4f4f0', '#e8b0c0', '#c8ccd2'], bin: ['#8a5a30', '#141418', '#e04020', '#40a0e0'], stump: ['#5a3a20', '#c89a60', '#4a7a3a'],
        drum: ['#7a3a1a', '#3a1e10', '#c87a30'], turntable: ['#2a2a2e', '#c03020', '#e8c040'] }[this.type];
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
          R('#1a3a80', -8, -11, 16, 7); Y.signText(ctx, 'NEWS', x - 8, y - 11, 16, 7, { face: 'small', col: '#ffffff', pad: 0, padY: 1 });
          break;
        case 'crate':
          R('#8a5a28', -11, -20, 22, 20); R('#a8743a', -10, -19, 20, 4); R('#a8743a', -10, -12, 20, 4); R('#a8743a', -10, -5, 20, 4);
          R('#6a4018', -11, -20, 2, 20); R('#6a4018', 9, -20, 2, 20); R('#f2f2f8', -11, -21, 22, 1);
          break;
        case 'barrel':
          for (let i = 0; i < 4; i++) R(i % 2 ? '#f4f4f4' : '#ff6a10', -7, -24 + i * 6, 14, 6);
          R('#2a2a2a', -8, -2, 16, 3);
          break;
        case 'produce': // crate of tomatoes / peppers
          R('#8a5a28', -11, -14, 22, 14); R('#a8743a', -10, -13, 20, 3); R('#a8743a', -10, -6, 20, 3); R('#6a4018', -11, -14, 2, 14); R('#6a4018', 9, -14, 2, 14);
          for (let i = 0; i < 6; i++) { R(i % 3 === 2 ? '#3a9a2a' : '#d82a1a', -9 + i * 3, -18 + (i % 2), 4, 4); }
          R('#ff8a70', -8, -17, 1, 1); R('#ff8a70', -2, -17, 1, 1);
          break;
        case 'icebox': // fish on ice
          R('#2a6aa0', -11, -16, 22, 16); R('#3a8ad0', -10, -15, 20, 2); R('#e8f4ff', -11, -19, 22, 4);
          R('#8fb0c4', -8, -21, 9, 3); R('#8fb0c4', 1, -20, 8, 2); R('#101010', -2, -21, 1, 1);
          R('#f2f2f8', -11, -16, 22, 1);
          break;
        case 'keg':
          R('#9aa2aa', -8, -22, 16, 22); R('#c8d0d8', -6, -22, 4, 22); R('#6a727a', -8, -15, 16, 2); R('#6a727a', -8, -7, 16, 2);
          R('#2a2a2a', -2, -25, 4, 3);
          break;
        case 'planter': // stone planter with red geraniums
          R('#8a8478', -9, -12, 18, 12); R('#a8a090', -10, -14, 20, 3); R('#6a6458', -7, -2, 14, 2);
          R('#1e8a3a', -8, -9, 5, 2); R('#f4f4f0', -3, -9, 6, 2); R('#c02424', 3, -9, 5, 2);
          for (let i = 0; i < 5; i++) { R('#2a6a2a', -8 + i * 4, -19, 3, 5); R(i % 2 ? '#e02828' : '#ff4a4a', -8 + i * 4, -21 - (i % 2), 3, 3); }
          break;
        case 'urn': // cemetery flower urn on a little plinth
          R('#5a5a54', -6, -6, 12, 6); R('#6a6a62', -9, -16, 18, 10); R('#8a8a80', -10, -18, 20, 3); R('#7a7a70', -8, -15, 3, 8);
          for (let i = 0; i < 4; i++) { R('#3a5a2a', -7 + i * 4, -22, 2, 5); R(['#a03060', '#e8e0f0', '#c02020', '#e8c040'][i], -8 + i * 4, -24, 4, 3); }
          break;
        case 'toolbox': // steelworker's toolbox
          R('#a01818', -11, -12, 22, 12); R('#c02424', -10, -11, 20, 3); R('#7a1010', -11, -3, 22, 2);
          R('#2a2a2a', -4, -16, 8, 2); R('#2a2a2a', -5, -16, 1, 4); R('#2a2a2a', 4, -16, 1, 4); R('#c8ccd2', -1, -9, 2, 2);
          break;
        case 'toilet': // a pink salvage toilet with a price tag
          R('#5a3a44', -7, -26, 14, 11); R('#e8b0c0', -6, -25, 12, 9); R('#f4d0dc', -5, -24, 4, 1); R('#5a3a44', -7, -27, 14, 2);
          R('#5a3a44', -9, -16, 18, 6); R('#e8b0c0', -8, -15, 16, 4); R('#5a3a44', -4, -10, 8, 10); R('#e8b0c0', -3, -10, 6, 9);
          R('#f4f4f0', 5, -22, 6, 4); R('#1a1a1a', 6, -21, 4, 1); R('#c8a050', 4, -23, 1, 2);
          break;
        case 'bin': // wooden record bin stuffed with LPs
          R('#5a3a1a', -12, -18, 24, 18); R('#8a5a30', -11, -17, 22, 16); R('#6a4220', -11, -10, 22, 1);
          for (let k = -10; k < 11; k += 2) R(['#141418', '#c03020', '#2a5aa0', '#e8c040', '#3a8a3a'][(k + 10) % 5], k, -23 + ((k * 7) & 1), 2, 6);
          R('#f4f0e0', -4, -26, 8, 4); R('#1a1a1a', -3, -25, 6, 1);
          break;
        case 'stump': // cut stump with rings, moss on the side
          R('#3a2414', -10, -12, 20, 12); R('#5a3a20', -9, -12, 18, 12); R('#4a3018', -5, -11, 1, 11); R('#4a3018', 4, -11, 1, 11);
          ctx.fillStyle = C('#c89a60'); ctx.beginPath(); ctx.ellipse(x, y - 13, 10, 3, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = C('#9a6a38'); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(x, y - 13, 6, 1.8, 0, 0, 7); ctx.stroke();
          R('#4a7a3a', -10, -8, 3, 7); R('#5a8a3a', -11, -4, 3, 4);
          break;
        case 'drum': // rusty 55-gallon drum
          R('#3a1e10', -8, -22, 16, 22); R('#7a3a1a', -7, -22, 12, 22); R('#9a5a2a', -5, -22, 3, 22); R('#3a1e10', -8, -15, 16, 1); R('#3a1e10', -8, -7, 16, 1);
          R('#5a2a14', -8, -24, 16, 2); R('#c87a30', 1, -12, 3, 2);
          break;
        case 'turntable': // listening-station turntable cart
          R('#2a2a2e', -11, -16, 22, 16); R('#4a4a52', -10, -15, 20, 2); R('#1a1a1e', -9, -20, 18, 4); R('#141414', -7, -21, 11, 2); R('#c8ccd2', 5, -22, 1, 3);
          for (let i = 0; i < 6; i++) R(['#c03020', '#e8c040', '#2a5aa0'][i % 3], -9 + i * 3, -11, 2, 9);
          break;
        case 'amp': // guitar amp
          R('#1a1a1a', -10, -22, 20, 22); R('#3a3a3a', -8, -16, 16, 14); R('#c8b070', -9, -21, 18, 3);
          for (let i = 0; i < 4; i++) R('#2a2a2a', -8, -14 + i * 3, 16, 1);
          break;
      }
    }
  }

  // things that fall on yinz' heads (origin: bottom centre)
  function drawDropShape(g, type) {
    const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    switch (type) {
      case 'door': // salvaged six-panel door, falling flat-ish
        R('#2a1a0c', -9, -36, 18, 36); R('#a8743a', -8, -35, 16, 34);
        for (const yy of [-32, -21, -10]) { R('#8a5a28', -6, yy, 5, 8); R('#8a5a28', 1, yy, 5, 8); R('#c89050', -6, yy, 5, 1); R('#c89050', 1, yy, 5, 1); }
        R('#e0c040', 5, -18, 2, 2); break;
      case 'toilet': // a whole toilet, avocado green
        R('#2a3a1a', -8, -26, 13, 12); R('#9aa858', -7, -25, 11, 10); R('#b8c878', -6, -24, 4, 1);
        R('#2a3a1a', -9, -15, 19, 6); R('#9aa858', -8, -14, 17, 4); R('#2a3a1a', -4, -9, 9, 9); R('#9aa858', -3, -9, 7, 8); R('#7a8840', -3, -3, 7, 1); break;
      case 'sink': // pedestal sink
        R('#5a5a5a', -11, -24, 22, 7); R('#f0ece4', -10, -23, 20, 5); R('#c8c4bc', -8, -22, 16, 1);
        R('#9aa0a8', -1, -27, 2, 4); R('#c8ccd2', -3, -28, 6, 1);
        R('#5a5a5a', -4, -18, 8, 18); R('#f0ece4', -3, -18, 6, 17); R('#c8c4bc', -3, -2, 6, 2); break;
      case 'branch': // big limb with leaves
        g.strokeStyle = '#3a2414'; g.lineWidth = 4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-18, -4); g.lineTo(16, -10); g.moveTo(0, -7); g.lineTo(8, -20); g.moveTo(-8, -5); g.lineTo(-12, -16); g.stroke();
        g.strokeStyle = '#5a3a20'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, -5); g.lineTo(16, -11); g.stroke();
        for (const [a, b] of [[16, -12], [8, -22], [-12, -18], [-2, -12], [12, -16]]) { g.fillStyle = '#2e5a22'; g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); g.fillStyle = '#4a7a2e'; g.beginPath(); g.arc(a - 1, b - 1, 3, 0, 7); g.fill(); }
        break;
      case 'rock': // mossy chunk of sandstone off the ravine wall
        g.fillStyle = '#4a4a44'; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-12, -9); g.lineTo(-5, -16); g.lineTo(6, -15); g.lineTo(12, -7); g.lineTo(10, 0); g.closePath(); g.fill();
        g.fillStyle = '#7a7468'; g.beginPath(); g.moveTo(-9, -2); g.lineTo(-10, -9); g.lineTo(-4, -14); g.lineTo(5, -13); g.lineTo(9, -7); g.lineTo(7, -2); g.closePath(); g.fill();
        R('#4a7a3a', -6, -15, 9, 2); R('#5a8a3a', -4, -16, 5, 1); R('#9a9488', -5, -11, 4, 1); break;
      case 'crate': // milk crate full of records
        R('#1a1a1a', -10, -18, 20, 18); R('#d0a020', -9, -17, 18, 16);
        for (let k = -7; k < 9; k += 4) R('#a07a10', k, -14, 2, 12);
        for (let k = -8; k < 9; k += 2) R(k % 4 ? '#141418' : '#2a2a30', k, -22, 2, 6);
        R('#e04020', -3, -23, 4, 2); R('#40a0e0', 4, -22, 3, 1); break;
      case 'ingot': // a cold, rusty pig of iron
        R('#2a1a14', -12, -9, 24, 9); R('#5a3a2a', -11, -8, 22, 7); R('#8a5a3a', -10, -8, 20, 2); R('#6a3a22', -8, -3, 16, 1); R('#3a2418', -4, -8, 1, 7); R('#3a2418', 4, -8, 1, 7); break;
      case 'girder': // short length of rusted I-beam
        R('#3a1e10', -18, -12, 36, 3); R('#3a1e10', -18, -3, 36, 3); R('#5a3018', -2, -10, 4, 7); R('#8a4a22', -18, -12, 36, 1); R('#8a4a22', -18, -3, 36, 1);
        for (let k = -15; k < 18; k += 6) R('#2a140a', k, -11, 1, 1); R('#a86a30', -10, -12, 6, 1); break;
      case 'scrap': // tangle of scrap metal
        g.strokeStyle = '#6a4a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, -2); g.lineTo(8, -16); g.moveTo(-6, -16); g.lineTo(12, -3); g.moveTo(-14, -9); g.lineTo(14, -10); g.stroke();
        R('#4a3a30', -8, -8, 14, 6); R('#8a6a4a', -7, -8, 12, 1); R('#9aa0a8', 2, -14, 6, 4); break;
      case 'speaker': // PA speaker cabinet
        R('#0c0c0c', -11, -30, 22, 30); R('#2a2a2a', -10, -29, 20, 28);
        g.fillStyle = '#141414'; g.beginPath(); g.arc(0, -10, 7, 0, 7); g.fill(); g.fillStyle = '#4a4a4a'; g.beginPath(); g.arc(0, -10, 3, 0, 7); g.fill();
        g.fillStyle = '#141414'; g.beginPath(); g.arc(0, -24, 3, 0, 7); g.fill(); R('#c8b070', -10, -29, 20, 1); break;
    }
  }

  // ================================================================== Projectiles
  class Proj {
    constructor(o) {
      Object.assign(this, { x: 0, y: 0, z: 30, vx: 0, vy: 0, vz: 0, grav: 0, life: 220, t: 0, remove: false, depth: 10, pierce: false, rot: 0 }, o);
      this.hit = new Set();
      this.w = 6; this.h = 6;
      if (this.wave) this.z0 = this.z;
    }
    updateDrop(G) { // a falling door / toilet / branch / crate: shadow first, then it comes down
      if (this.t < this.delay) { if (this.t === this.delay - 12) Y.Audio.sfx('whoosh'); return; }
      this.vz -= 0.5; this.z += this.vz;
      const p = G.player;
      if (this.z < 44 && !this.hit.has(p) && p.hittable() && Math.abs(p.x - this.x) < 15 && Math.abs(p.y - this.y) < this.depth && p.z < this.z + 10) {
        this.hit.add(p); p.takeHit(this.atk, this, sign(p.x - this.x) || 1, G);
      }
      if (this.z <= 0) {
        this.remove = true; G.shakeIt(5); Y.Audio.sfx(this.wtype === 'branch' || this.wtype === 'rock' ? 'thud' : 'crash'); G.dust(this.x - 10, this.y); G.dust(this.x + 10, this.y);
        const cols = { door: ['#8a5a30', '#c8a070', '#e8e0d0'], toilet: ['#f4f4f0', '#c8ccd2', '#a8d0e0'], sink: ['#e8e4dc', '#c8ccd2', '#9aa0a8'], branch: ['#4a3020', '#3a6a2a', '#6a8a3a'],
          rock: ['#7a7a70', '#5a5a52', '#4a6a3a'], crate: ['#d0a020', '#1a1a1a', '#e04020'], speaker: ['#1a1a1a', '#3a3a3a', '#c8b070'],
          ingot: ['#5a3a2a', '#8a5a3a', '#2a1a14'], girder: ['#5a3018', '#8a4a22', '#3a1e10'], scrap: ['#6a4a30', '#9aa0a8', '#4a3a30'] }[this.wtype] || ['#9aa0a8', '#555555'];
        G.debris(this.x, this.y, 4, cols, 14);
        if (this.wtype === 'crate') for (let k = 0; k < 3; k++) G.spawnProj({ kind: 'weapon', wtype: 'record', x: this.x, y: this.y, z: 6, vx: rand(-2.5, 2.5), vy: rand(-0.6, 0.6), vz: rand(1.5, 2.6), grav: 0.2, team: 'none', spin: true, life: 60 });
      }
    }
    update(G) {
      this.t++;
      if (this.kind === 'drop') { this.updateDrop(G); return; }
      this.x += this.vx; this.y += this.vy; this.vz -= this.grav; this.z += this.vz;
      if (this.wave) this.z = this.z0 + Math.sin(this.t * 0.2) * 7;
      if (this.spin) this.rot += 0.35 * sign(this.vx);
      const ground = this.kind === 'shock' || this.kind === 'roll' || this.kind === 'sonic' || this.kind === 'puddle' || this.kind === 'foam';
      if (!ground && this.z <= 0) { this.z = 0; this.land(G); return; }
      if (this.t > this.life || this.x < G.camX - 90 || this.x > G.camX + Y.W + 90) { this.remove = true; return; }
      if (this.kind === 'shock' && this.t % 4 === 0) G.dust(this.x, this.y, true);
      if (this.kind === 'roll' && this.t % 8 === 0) G.dust(this.x - sign(this.vx) * 6, this.y, true);
      if (this.kind === 'foam' && this.t % 3 === 0) G.debris(this.x + rand(-6, 6), this.y + rand(-this.depth, this.depth), 4, this.lava ? ['#fff0a0', '#ff8020', '#c02a10'] : this.fk === 'cinder' ? ['#b8b0a0', '#6a5a48', '#8a5a3a'] : this.fk === 'soap' ? ['#ffffff', '#d8ecf8', '#a8c8e8'] : ['#fff8e0', '#f0c040', '#e8a020'], 1);
      const targets = this.team === 'enemy' ? [G.player] : this.team === 'none' ? [] : G.enemies.concat(G.props);
      for (const t of targets) {
        if (this.hit.has(t) || !t.hittable()) continue;
        if (Math.abs(t.x - this.x) < t.w + 7 && Math.abs(t.y - this.y) < this.depth && this.z >= t.z - 6 && this.z <= t.z + t.h) {
          if (ground && t.z > 6) continue;
          this.hit.add(t);
          t.takeHit(this.atk, this, sign(this.vx), G);
          if (this.team === 'player') G.player.sup = Math.min(100, G.player.sup + 4);
          if (!this.pierce) { this.shatter(G); return; }
        }
      }
    }
    shatter(G) {
      this.remove = true;
      if (this.puddle) G.spawnProj({ kind: 'puddle', x: this.x, y: clamp(this.y, Y.FLOOR_TOP + 4, Y.FLOOR_BOT - 4), z: 0, team: 'enemy', pierce: true, life: 420, depth: 9, atk: A({ dmg: 4, kd: true, kb: 1.4, lift: 2.6, sfx: 'land', hs: 3 }) });
      if (this.wtype === 'cashbag') { Y.Audio.sfx('pickup'); G.debris(this.x, this.y, this.z, ['#ffd23a', '#c8b07a', '#3a8a3a'], 12); if (this.team === 'enemy' && Math.random() < 0.3) G.dropItem('food', 'cash', this.x, this.y, 0, 0); return; }
      if (this.wtype === 'growler' || this.wtype === 'jar') { Y.Audio.sfx('glass'); G.debris(this.x, this.y, this.z, this.wtype === 'jar' ? ['#c8f0d0', '#4a7a2a', '#e8f4e8'] : ['#5a2e0e', '#f0c040', '#fff8e0'], 10); return; }
      if (this.wtype === 'plate') { Y.Audio.sfx('glass'); G.debris(this.x, this.y, this.z, ['#f4f4f0', '#3a5aa8', '#e0c060'], 10); return; }
      if (this.wtype === 'golfball') { Y.Audio.sfx('thwack'); G.debris(this.x, this.y, this.z, ['#f8f8f8', '#c8c8d0'], 3); return; }
      if (this.wtype === 'record') { Y.Audio.sfx('break'); G.debris(this.x, this.y, this.z, ['#121214', '#2e2e34', '#e04020'], 8); return; }
      if (this.wtype === 'note') { G.debris(this.x, this.y, this.z, ['#141418', '#ffe060', '#ff80c0'], 5); return; }
      if (this.wtype === 'nail') { Y.Audio.sfx('clang'); G.debris(this.x, this.y, this.z, ['#c8ccd4', '#8a8e96'], 3); return; }
      if (this.wtype === 'pinecone') { G.debris(this.x, this.y, this.z, ['#6a4a2a', '#8a6a3a', '#4a3020'], 5); return; }
      if (this.wtype === 'toiletseat') { Y.Audio.sfx('bong'); G.debris(this.x, this.y, this.z, ['#f4f4f0', '#c8ccd2'], 5); }
      if (this.wtype === 'bottle') { Y.Audio.sfx('glass'); G.debris(this.x, this.y, this.z, ['#6b3a12', '#a86a30', '#e8d6a0'], 10); }
      else if (this.wtype === 'pitcher') { Y.Audio.sfx('glass'); G.debris(this.x, this.y, this.z, ['#d8e0e8', '#e0a020', '#fffbe8'], 12); }
      else if (this.wtype === 'can') { Y.Audio.sfx('clang'); G.debris(this.x, this.y, this.z, ['#c8ccd4', '#c02030', '#f0e0a0'], 6); }
      else if (this.wtype === 'fish') { Y.Audio.sfx('thwack'); G.debris(this.x, this.y, this.z, ['#8fb0c4', '#c8dce6', '#e8f4ff'], 6); }
      else if (this.wtype === 'cone') G.debris(this.x, this.y, this.z, ['#ff6a10', '#f4f4f4'], 6);
      else if (this.wtype === 'dirt') { Y.Audio.sfx('land'); G.debris(this.x, this.y, this.z, ['#5a3a1e', '#7a5430', '#3a2614'], 7); }
      else if (this.wtype === 'rivet') { Y.Audio.sfx('clang'); G.debris(this.x, this.y, this.z, ['#ffb040', '#ff6020', '#fff0a0'], 6); }
      else if (this.wtype === 'mug') { Y.Audio.sfx('thwack'); G.debris(this.x, this.y, this.z, ['#c8ccd4', '#2a2a2a', '#6a3a1a'], 7); }
      else if (this.wtype === 'spraycan') { Y.Audio.sfx('clang'); G.debris(this.x, this.y, this.z, ['#ff40a0', '#40e0ff', '#ffe040'], 10); }
      else if (this.wtype === 'slag') { Y.Audio.sfx('thud'); G.debris(this.x, this.y, this.z, ['#3a3a3a', '#6a6a6a', '#5a4a3a'], 9); }
      else if (this.wtype === 'lantern') { Y.Audio.sfx('glass'); G.debris(this.x, this.y, this.z, ['#ffd060', '#ff8020', '#c8ccd2'], 10); }
      else if (this.wtype) G.debris(this.x, this.y, this.z, ['#9aa0a8', '#555555', '#c99255'], 6);
    }
    land(G) {
      if (this.wtype === 'can' || this.wtype === 'dirt' || this.wtype === 'rivet' || this.wtype === 'cashbag' || this.wtype === 'golfball' || (this.wtype && Y.WEAPONS[this.wtype] && Y.WEAPONS[this.wtype].shatter)) { this.shatter(G); return; }
      if (this.wtype === 'bocce' && this.team === 'enemy' && !this.dropAs) { this.remove = true; Y.Audio.sfx('land'); G.dust(this.x, this.y, true); return; }
      this.remove = true;
      if (this.team === 'player' && this.wtype && this.uses > 0) { G.dropItem('weapon', this.wtype, this.x, this.y, this.uses, 0, true); return; }
      if (this.dropAs) { G.dropItem('weapon', this.dropAs, this.x, this.y, 2, 0, true); return; }
      if (this.wtype === 'cone') { G.debris(this.x, this.y, 0, ['#ff6a10', '#f4f4f4'], 4); Y.Audio.sfx('land'); }
    }
    drawShadow(ctx, cam) {
      if (this.kind === 'shock' || this.kind === 'sonic' || this.kind === 'puddle' || this.kind === 'foam') return;
      if (this.kind === 'drop') { // growing shadow + a pulsing warning ring
        const k = clamp(1 - this.z / 280, 0, 1), sx = Math.round(this.x - cam), sy = Math.round(this.y), rw = 6 + k * 12;
        ctx.fillStyle = 'rgba(0,0,0,' + (0.15 + k * 0.3) + ')'; ctx.beginPath(); ctx.ellipse(sx, sy, rw, rw * 0.3, 0, 0, 7); ctx.fill();
        if ((this.t >> 2) % 2 === 0) { ctx.strokeStyle = 'rgba(255,70,40,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx, sy, 17, 5, 0, 0, 7); ctx.stroke(); }
        return;
      }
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
      if (this.kind === 'sonic') {
        const a = Math.max(0, 1 - this.t / this.life), d = sign(this.vx);
        ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = i === 1 ? '#40e0ff' : '#ff40c0';
          const r = 8 + i * 5 + ((this.t >> 1) % 3);
          ctx.beginPath(); ctx.ellipse(sx - d * i * 6, sy - 14, r * 0.45, r * 1.2, 0, d > 0 ? -1.2 : Math.PI - 1.2, d > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,128,224,0.35)'; ctx.beginPath(); ctx.ellipse(sx, sy, 14, 3, 0, 0, 7); ctx.fill();
        ctx.restore();
        return;
      }
      if (this.kind === 'puddle') { // slick of pickle brine — slip on it and down you go
        const a = Math.min(1, (this.life - this.t) / 40, this.t / 8);
        ctx.save(); ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = 'rgba(150,200,90,0.55)'; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(200,240,150,0.7)'; ctx.beginPath(); ctx.ellipse(sx - 4, sy - 1, 6, 1.5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#4a7a2a'; ctx.fillRect(Math.round(sx + 5), Math.round(sy - 1), 4, 2);
        ctx.restore(); return;
      }
      if (this.kind === 'foam') { // a rolling wall of beer and foam — jump it!
        const d = sign(this.vx), a = Math.min(1, (this.life - this.t) / 30);
        ctx.save(); ctx.globalAlpha = Math.max(0, a);
        const top = sy - this.depth, bot = sy + this.depth;
        const R = (x1, x2, y, h) => ctx.fillRect(Math.round(Math.min(x1, x2)), Math.round(y), Math.round(Math.abs(x2 - x1)), Math.round(h));
        const L = this.lava, K = this.fk === 'cinder', S = this.fk === 'soap', P4 = L ? ['#7a1a08', '#e04a10', '#ffb040', '#fff0b0'] : K ? ['#3a2e26', '#6a5040', '#8a7462', '#c8c0b0'] : S ? ['#6a9ac8', '#a8cce8', '#e0f0fa', '#ffffff'] : ['#b86a10', '#e8a020', '#ffd050', '#fff8e0'];
        ctx.fillStyle = L ? 'rgba(60,20,10,0.4)' : K ? 'rgba(60,46,36,0.4)' : S ? 'rgba(160,200,235,0.3)' : 'rgba(232,160,32,0.28)'; R(sx - d * 70, sx - d * 20, top - 2, bot - top + 4); // wet wash (or cooling crust) behind the wave
        ctx.fillStyle = L ? 'rgba(255,120,40,0.4)' : K ? 'rgba(200,190,170,0.35)' : 'rgba(255,248,224,0.35)'; for (let k = 0; k < 6; k++) R(sx - d * (30 + ((k * 23 + this.t * 2) % 40)), sx - d * (24 + ((k * 23 + this.t * 2) % 40)), top + k * (bot - top) / 6, 1);
        for (let yy = top; yy <= bot; yy += 3) { // back rows first so nearer rows overlap
          const ph = this.t * 0.35 + yy * 0.3, h = 15 + Math.sin(ph) * 3, fx = sx + d * Math.sin(ph * 0.7) * 2;
          ctx.fillStyle = P4[0]; R(fx - d * 26, fx, yy - h * 0.55, h * 0.55);
          ctx.fillStyle = P4[1]; R(fx - d * 20, fx, yy - h, h * 0.6);
          ctx.fillStyle = P4[2]; R(fx - d * 12, fx - d * 2, yy - h + 2, 3);
          ctx.fillStyle = P4[3];
          ctx.beginPath(); ctx.arc(Math.round(fx - d * 3), Math.round(yy - h), 5, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(Math.round(fx - d * 11), Math.round(yy - h + 1), 4, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(Math.round(fx + d * 2), Math.round(yy - h + 4), 3, 0, 7); ctx.fill();
        }
        ctx.restore(); return;
      }
      if (this.kind === 'drop') {
        if (this.t < this.delay - 2) return;
        ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.rotate(Math.sin(this.t * 0.3 + this.x) * 0.08);
        drawDropShape(ctx, this.wtype); ctx.restore(); return;
      }
      if (this.kind === 'roll') {
        ctx.save(); ctx.translate(Math.round(sx), Math.round(sy - (this.wtype === 'log' || this.wtype === 'tire' ? 9 : this.wtype === 'oreball' ? 8 : 7))); ctx.rotate(this.rot);
        Y.drawWeaponShape(ctx, this.wtype || 'cheese');
        ctx.restore();
        return;
      }
      if (this.wtype === 'rivet' || this.trail) { ctx.fillStyle = this.trail || 'rgba(255,150,40,0.35)'; ctx.fillRect(Math.round(sx - sign(this.vx) * 10), Math.round(sy - 1), 10, 2); }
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
