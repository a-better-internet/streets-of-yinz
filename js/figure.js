'use strict';
// Procedural character renderer. Every fighter is a jointed figure drawn from a
// "style" (palette, clothes, hair, hats...) and a "pose" (joint angles).
// Angle convention: 0 = pointing straight down, +PI/2 = forward (facing dir), PI = up.
(function (Y) {
  const BASE = {
    lean: 0.08, bob: 0, head: 0, rot: 0,
    la1: 0.55, la2: 1.9, ra1: 0.35, ra2: 2.25,
    ll1: -0.2, ll2: -0.12, rl1: 0.24, rl2: 0.1,
    wr: 0, // wrist: how far a held weapon turns away from the line of the forearm
  };
  const KEYS = Object.keys(BASE);
  const P = (o) => Object.assign({}, BASE, o);

  const POSES = {
    idle: P({}),
    idle2: P({ la2: 2.0, ra2: 2.35, lean: 0.11 }),
    relaxed: P({ la1: 0.15, la2: 0.3, ra1: -0.1, ra2: 0.1, lean: 0.02 }),
    jab: P({ lean: 0.2, ra1: 1.52, ra2: 1.56, la1: 0.6, la2: 2.1, rl1: 0.32, ll1: -0.32 }),
    jabWind: P({ lean: 0.02, ra1: 0.4, ra2: 2.5, la1: 0.6, la2: 2.0 }),
    cross: P({ lean: 0.34, la1: 1.52, la2: 1.56, ra1: 0.45, ra2: 2.4, ll1: -0.4, rl1: 0.32 }),
    crossWind: P({ lean: -0.02, la1: 0.1, la2: 1.5 }),
    upper: P({ lean: 0.1, ra1: 1.2, ra2: 2.85, la1: 0.3, la2: 1.9, bob: -2, rl1: 0.3, ll1: -0.25 }),
    upperWind: P({ lean: 0.32, ra1: 0.1, ra2: 1.0, rl1: 0.5, rl2: -0.2, ll1: -0.3, ll2: -0.5 }),
    kick: P({ lean: -0.34, rl1: 1.48, rl2: 1.58, ll1: -0.05, ll2: -0.05, ra1: 0.2, ra2: 1.3, la1: -0.5, la2: 0.5 }),
    kickWind: P({ lean: -0.08, rl1: 1.2, rl2: -0.1, ll1: 0, ll2: 0, ra1: 0.5, ra2: 2.0 }),
    jump: P({ rl1: 0.9, rl2: -0.2, ll1: 0.35, ll2: -0.8, la1: -0.7, la2: 0.3, ra1: 1.0, ra2: 2.2 }),
    jumpKick: P({ lean: -0.28, rl1: 1.45, rl2: 1.55, ll1: 0.7, ll2: -0.6, la1: -0.9, la2: 0.1, ra1: 0.5, ra2: 1.9 }),
    land: P({ lean: 0.3, rl1: 1.0, rl2: -0.3, ll1: 0.3, ll2: -0.9, la1: 0.6, la2: 1.0, ra1: 0.7, ra2: 1.4 }),
    hurt: P({ lean: -0.38, head: -0.35, la1: -0.7, la2: -0.3, ra1: -0.35, ra2: 0.2, rl1: 0.35, ll1: -0.15 }),
    hurt2: P({ lean: 0.5, head: 0.35, la1: 0.35, la2: 0.2, ra1: 0.45, ra2: 0.35, rl1: 0.4, rl2: -0.2, ll1: -0.1, ll2: -0.4 }),
    fall: P({ lean: -0.5, rot: -0.7, la1: -1.8, la2: -1.4, ra1: -1.3, ra2: -0.8, rl1: 0.9, rl2: 0.5, ll1: 0.5, ll2: 0.2 }),
    down: P({ rot: -1.5708, lean: 0, head: 0.15, la1: -2.7, la2: -2.9, ra1: -2.3, ra2: -2.0, rl1: 0.15, rl2: 0.05, ll1: 0.3, ll2: 0.35 }),
    downFace: P({ rot: 1.5708, lean: 0, head: -0.2, la1: 2.6, la2: 2.8, ra1: 2.9, ra2: 3.0, rl1: -0.1, rl2: -0.2, ll1: 0.1, ll2: 0.0 }),
    crouch: P({ lean: 0.62, rl1: 1.35, rl2: -0.25, ll1: 0.4, ll2: -1.1, ra1: 1.0, ra2: 0.9, la1: 0.8, la2: 1.0 }),
    pickup: P({ lean: 0.8, rl1: 1.35, rl2: -0.25, ll1: 0.4, ll2: -1.1, ra1: 0.9, ra2: 0.5, la1: 0.6, la2: 0.6 }),
    grab: P({ lean: 0.16, ra1: 1.3, ra2: 1.75, la1: 1.2, la2: 1.85 }),
    knee: P({ lean: 0.28, ra1: 1.0, ra2: 1.5, la1: 0.9, la2: 1.6, rl1: 1.7, rl2: 0.15 }),
    throw: P({ lean: -0.6, ra1: 2.9, ra2: 3.1, la1: 2.7, la2: 3.0, rl1: 0.45, ll1: -0.45 }),
    swingWind: P({ lean: -0.18, ra1: 2.75, ra2: 3.05, la1: 0.2, la2: 1.6, rl1: 0.3, ll1: -0.3 }),
    swing: P({ lean: 0.38, ra1: 1.3, ra2: 1.3, la1: 0.5, la2: 1.4, rl1: 0.45, ll1: -0.45 }),
    // a weapon swing in five beats: ready, cocked behind the shoulder (weight back), mid-swing with
    // the wrist still lagging, contact (weight forward, wrist snapped through), follow-through
    swingReady: P({ lean: 0.04, ra1: 0.9, ra2: 2.35, wr: 0.55, la1: 0.6, la2: 2.0 }),
    swingCock: P({ lean: -0.24, head: 0.06, ra1: 3.05, ra2: 3.85, wr: 0.6, rl1: 0.08, rl2: 0.04, ll1: -0.42, ll2: -0.28, bob: 0.5 }),
    swingMid: P({ lean: 0.1, ra1: 2.3, ra2: 2.8, wr: 0.85, rl1: 0.42, rl2: 0.08, ll1: -0.4, ll2: -0.2 }),
    swingHit: P({ lean: 0.42, head: -0.08, ra1: 1.45, ra2: 1.38, wr: -0.04, rl1: 0.64, rl2: 0.22, ll1: -0.55, ll2: -0.36, bob: 1 }),
    swingFollow: P({ lean: 0.5, head: -0.1, ra1: 0.5, ra2: 0.1, wr: -0.78, rl1: 0.6, rl2: 0.22, ll1: -0.5, ll2: -0.42, bob: 1.6 }),
    stab: P({ lean: 0.3, ra1: 1.5, ra2: 1.6, la1: 0.3, la2: 1.5, rl1: 0.5, rl2: 0.3, ll1: -0.5, ll2: -0.3 }),
    elbow: P({ lean: -0.25, ra1: -1.4, ra2: -0.1, la1: -1.0, la2: 0.3, rl1: 0.1, ll1: -0.45 }),
    elbowWind: P({ lean: 0.2, ra1: 1.0, ra2: 2.6, la1: 0.6, la2: 2.2 }),
    victory: P({ ra1: 2.95, ra2: 3.05, la1: 0.25, la2: 0.5, lean: -0.05 }),
    spin: P({ la1: 1.57, la2: 1.57, ra1: 1.57, ra2: 1.6, lean: 0, rl1: 0.3, ll1: -0.3 }),
    throwWind: P({ lean: -0.2, ra1: 2.6, ra2: 2.4, la1: 0.8, la2: 1.4 }),
    throwRel: P({ lean: 0.35, ra1: 1.35, ra2: 1.45, la1: 0.2, la2: 0.6, rl1: 0.5, ll1: -0.4 }),
    charge: P({ lean: 0.65, ra1: 0.7, ra2: 1.5, la1: 0.6, la2: 1.2, rl1: 0.75, rl2: 0.2, ll1: -0.7, ll2: -0.6, head: -0.3 }),
    slam: P({ ra1: 3.0, ra2: 3.1, la1: 2.85, la2: 3.1, lean: -0.22 }),
    slamHit: P({ ra1: 1.25, ra2: 0.85, la1: 1.1, la2: 0.8, lean: 0.55, rl1: 0.5, rl2: -0.1, ll1: -0.3, ll2: -0.4 }),
    dizzy: P({ lean: -0.1, head: 0.4, la1: 0.3, la2: 0.2, ra1: 0.2, ra2: 0.1 }),
    held: P({ la1: 0.05, la2: 0.1, ra1: 0.05, ra2: 0.1, lean: -0.15, head: -0.3, rl1: 0.1, ll1: -0.1 }),
    hug: P({ lean: 0.15, ra1: 1.6, ra2: 2.4, la1: 1.5, la2: 2.3 }),
    dropkick: P({ lean: -1.0, rl1: 1.62, rl2: 1.62, ll1: 1.4, ll2: 1.5, la1: -1.2, la2: -0.6, ra1: -0.8, ra2: -0.2 }),
    taunt: P({ ra1: 1.0, ra2: 2.9, la1: 0.6, la2: 1.0, lean: -0.1 }),
    point: P({ ra1: 1.55, ra2: 1.65, la1: 0.3, la2: 0.6, lean: 0.0 }),
    slide: P({ lean: -0.45, head: -0.2, rl1: 1.3, rl2: 1.1, ll1: 0.15, ll2: -1.5, ra1: 2.2, ra2: 2.6, la1: 1.6, la2: 2.2 }),
    whistle: P({ ra1: 1.8, ra2: 3.0, la1: 0.4, la2: 0.7, lean: -0.1, head: -0.15 }),
  };
  Y.POSES = POSES;

  Y.walkPose = function (ph, amp, lean) {
    amp = amp || 0.45;
    const s = Math.sin(ph), c2 = Math.cos(ph * 2);
    const kb = (x) => 0.45 * (0.5 + 0.5 * Math.sin(x));
    return P({
      lean: (lean == null ? 0.1 : lean) + 0.03 * c2,
      bob: -0.9 * amp * (1 + c2) * 0.5,
      head: -0.05 * c2,
      rl1: amp * s, rl2: amp * s - kb(ph - 1.3) * (amp / 0.45),
      ll1: -amp * s, ll2: -amp * s - kb(ph + Math.PI - 1.3) * (amp / 0.45),
      ra1: 0.35 - amp * 0.7 * s, ra2: 1.75 - amp * 0.45 * s,
      la1: 0.45 + amp * 0.7 * s, la2: 1.75 + amp * 0.45 * s,
    });
  };
  // blend two poses into an optional reusable output object
  Y.mixPose = function (a, b, t, out) {
    out = out || {};
    for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t;
    return out;
  };
  Y.lerpPose = function (a, b, t) {
    const o = {};
    for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
    return o;
  };
  Y.copyPose = (p) => Object.assign({}, p);
  // target pose t frames into a weapon swing (attack a), eased between the five beats
  const ease = (u) => u * u * (3 - 2 * u);
  Y.swingAt = function (t, a, out) {
    const A0 = a.active[0], A1 = a.active[1], c = Math.max(2, A0 - 3);
    const K = [[0, POSES.swingReady], [c, POSES.swingCock], [A0, POSES.swingMid], [A1, POSES.swingHit], [A1 + 7, POSES.swingFollow]];
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / Math.max(1, K[i][0] - K[i - 1][0]); return Y.mixPose(K[i - 1][1], K[i][1], ease(Math.max(0, Math.min(1, u))), out); }
    return Y.mixPose(POSES.swingFollow, POSES.swingFollow, 0, out);
  };
  // weapons gripped with both hands
  Y.TWO_HANDED = new Set(['bat', 'pipe', 'stick', 'shovel', 'spade', 'golfclub', 'maul', 'paddle', 'chair', 'stool', 'rod', 'lumber', 'branch', 'staff', 'micstand', 'crate']);

  // ------------------------------------------------------------------ drawing helpers
  function seg(g, x, y, a, len, w, col) {
    const ex = x + Math.sin(a) * len, ey = y + Math.cos(a) * len;
    g.strokeStyle = col; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    return [ex, ey];
  }
  function circ(g, x, y, r, col) {
    g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  function ell(g, x, y, rx, ry, col, rot) {
    g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); g.fill();
  }
  function poly(g, pts, col) {
    g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath(); g.fill();
  }

  // ------------------------------------------------------------------ weapons
  // drawn along +y from the grip at (0,0)
  Y.drawWeaponShape = function (g, type, C) {
    C = C || ((c) => c);
    switch (type) {
      case 'pipe':
        g.fillStyle = C('#7d848c'); g.fillRect(-1.6, -4, 3.2, 30);
        g.fillStyle = C('#c9ced4'); g.fillRect(-0.8, -4, 1, 30);
        g.fillStyle = C('#5a6068'); g.fillRect(-2.2, 23, 4.4, 4);
        break;
      case 'bat':
        poly(g, [-1.2, -4, 1.2, -4, 3, 26, 0, 29, -3, 26], C('#c99255'));
        g.fillStyle = C('#e6b880'); g.fillRect(-0.4, 2, 1, 22);
        g.fillStyle = C('#222222'); g.fillRect(-1.5, -4, 3, 7);
        break;
      case 'stick':
        g.fillStyle = C('#1d1d1d'); g.fillRect(-1.3, -4, 2.6, 32);
        g.fillStyle = C('#ffb612'); g.fillRect(-1.4, 6, 2.8, 2); g.fillRect(-1.4, 11, 2.8, 2);
        poly(g, [-1.3, 26, 1.3, 26, 11, 31, 11, 34, -1.3, 33], C('#1d1d1d'));
        g.fillStyle = C('#f4f4f4'); g.fillRect(3, 30, 6, 1.5);
        break;
      case 'knife':
        g.fillStyle = C('#3b2416'); g.fillRect(-1.3, -2, 2.6, 6);
        g.fillStyle = C('#888888'); g.fillRect(-2, 3.5, 4, 1.2);
        poly(g, [-1.4, 4.5, 1.6, 4.5, 0.4, 15], C('#d9dde2'));
        break;
      case 'skillet':
        g.fillStyle = C('#2a2a2a'); g.fillRect(-1.3, -3, 2.6, 11);
        circ(g, 0, 15, 7.5, C('#1a1a1a'));
        circ(g, 0, 15, 5.8, C('#3a3a3a'));
        circ(g, -1.5, 13.5, 1.5, C('#5a5a5a'));
        break;
      case 'chair': // folding parking chair
        g.fillStyle = C('#c0c4c8');
        g.fillRect(-8, 0, 2, 22); g.fillRect(6, 0, 2, 22);
        g.fillRect(-8, 0, 16, 2); g.fillRect(-8, 20, 16, 2);
        for (let i = 0; i < 4; i++) { g.fillStyle = C(i % 2 ? '#f4f4f4' : '#2f8a4a'); g.fillRect(-6, 2 + i * 4.5, 12, 4.5); }
        g.fillStyle = C('#9aa0a6'); g.fillRect(-9, 10, 18, 1.5);
        break;
      case 'bottle':
        g.fillStyle = C('#6b3a12'); g.fillRect(-2.4, 4, 4.8, 10); g.fillRect(-1.1, -2, 2.2, 7);
        g.fillStyle = C('#e8d6a0'); g.fillRect(-2.4, 7, 4.8, 3);
        g.fillStyle = C('#c8a040'); g.fillRect(-1.2, -3, 2.4, 1.4);
        break;
      case 'shovel':
        g.fillStyle = C('#9a6a3a'); g.fillRect(-1.2, -6, 2.4, 28);
        g.fillStyle = C('#222222'); g.fillRect(-3, -7, 6, 2);
        poly(g, [-6, 21, 6, 21, 7, 34, -7, 34], C('#2a6fd0'));
        g.fillStyle = C('#5f9cf0'); g.fillRect(-5, 22, 2, 11);
        g.fillStyle = C('#b8c0c8'); g.fillRect(-7, 33, 14, 1.6);
        break;
      case 'cone':
        poly(g, [-4, 8, 4, 8, 0.6, -6, -0.6, -6], C('#ff6a10'));
        g.fillStyle = C('#f4f4f4'); g.fillRect(-2.5, 0, 5, 2);
        g.fillStyle = C('#ff6a10'); g.fillRect(-6, 8, 12, 2);
        break;
      case 'fish': // frozen whole fish, held by the tail
        poly(g, [-4, -4, 4, -4, 0.8, 2, -0.8, 2], C('#6a8aa0'));
        ell(g, 0, 13, 4.2, 12, C('#8fb0c4'));
        ell(g, 1.2, 13, 1.6, 10, C('#c8dce6'));
        g.fillStyle = C('#4a6a80'); g.fillRect(-3.2, 8, 1.2, 9);
        circ(g, 1.2, 21.5, 1.1, C('#101010'));
        g.fillStyle = C('#e8f4ff'); g.fillRect(-2, 4, 1, 3); g.fillRect(2, 15, 1, 2);
        break;
      case 'salami':
        g.fillStyle = C('#f0e8d8'); g.fillRect(-0.5, -5, 1, 4);
        ell(g, 0, 11, 3.4, 12, C('#8a2a22'));
        g.fillStyle = C('#c05048'); g.fillRect(-1.6, 1, 1.1, 20);
        g.fillStyle = C('#f0e0d0'); for (let i = 0; i < 5; i++) g.fillRect(-2 + (i % 2) * 2.4, 3 + i * 3.6, 1, 1);
        g.strokeStyle = C('#e8e0c8'); g.lineWidth = 0.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-3.3, 2 + i * 5); g.lineTo(3.3, 4 + i * 5); g.stroke(); }
        break;
      case 'cue':
        poly(g, [-1.4, -4, 1.4, -4, 0.7, 40, -0.7, 40], C('#d8b070'));
        g.fillStyle = C('#3a2010'); g.fillRect(-1.5, -4, 3, 12);
        g.fillStyle = C('#e8e8e8'); g.fillRect(-1.5, 8, 3, 1);
        g.fillStyle = C('#f4f0e0'); g.fillRect(-0.7, 38, 1.4, 1.5);
        g.fillStyle = C('#2a60c0'); g.fillRect(-0.7, 39.5, 1.4, 1.2);
        break;
      case 'stool': // bar stool, held by a leg
        g.fillStyle = C('#9aa0a8'); g.fillRect(-1, -4, 2, 24); g.fillRect(-7, 4, 2, 17); g.fillRect(5, 4, 2, 17);
        g.fillRect(-7, 10, 14, 1.4);
        g.fillStyle = C('#a01820'); g.fillRect(-9, 20, 18, 5);
        g.fillStyle = C('#d04050'); g.fillRect(-8, 20, 16, 1.4);
        break;
      case 'dart':
        g.fillStyle = C('#c8ccd2'); g.fillRect(-0.5, 4, 1, 6);
        g.fillStyle = C('#303030'); g.fillRect(-1, -1, 2, 6);
        poly(g, [0, -1, -3, -5, 3, -5], C('#e02040'));
        break;
      case 'pitcher':
        g.fillStyle = C('#d8e0e8'); g.fillRect(-4, 0, 8, 13);
        g.fillStyle = C('#e0a020'); g.fillRect(-3.4, 3, 6.8, 9.4);
        g.fillStyle = C('#fffbe8'); g.fillRect(-3.4, 2, 6.8, 2);
        g.strokeStyle = C('#d8e0e8'); g.lineWidth = 1.4; g.beginPath(); g.arc(-5, 6, 3, Math.PI * 0.5, Math.PI * 1.5); g.stroke();
        break;
      case 'can':
        g.fillStyle = C('#c8ccd4'); g.fillRect(-2.2, 0, 4.4, 8);
        g.fillStyle = C('#c02030'); g.fillRect(-2.2, 2, 4.4, 4);
        g.fillStyle = C('#f0f0f0'); g.fillRect(-2.2, 3.5, 4.4, 0.8);
        break;
      case 'cleaver':
        g.fillStyle = C('#3a2010'); g.fillRect(-1.3, -3, 2.6, 9);
        poly(g, [-1.5, 6, 7, 6, 7, 18, -1.5, 16], C('#c8ced6'));
        g.fillStyle = C('#f0f4f8'); g.fillRect(5.5, 6.5, 1.3, 11);
        circ(g, 4.5, 8.5, 1, C('#5a6068'));
        break;
      case 'cheese': // wheel, drawn centred
        circ(g, 0, 0, 7, C('#f0c030'));
        circ(g, 0, 0, 5, C('#f8d860'));
        g.fillStyle = C('#d09a10'); g.fillRect(-1, -7, 2, 14);
        break;
      case 'keytar':
        poly(g, [-3, -6, 3, -6, 4, 12, 9, 26, 2, 32, -4, 22], C('#f040a0'));
        g.fillStyle = C('#f8f8f8'); g.fillRect(-2.5, 6, 4, 16);
        g.fillStyle = C('#101010'); for (let i = 0; i < 5; i++) g.fillRect(-0.5, 7 + i * 3.2, 2, 1.6);
        g.fillStyle = C('#40e0ff'); g.fillRect(-2.5, -4, 5, 2);
        break;
      case 'mic':
        g.fillStyle = C('#202020'); g.fillRect(-1, -3, 2, 9);
        circ(g, 0, 8, 2.4, C('#a0a8b0'));
        break;
      case 'rollingpin':
        g.fillStyle = C('#8a5a2a'); g.fillRect(-1, -4, 2, 5); g.fillRect(-1, 23, 2, 5);
        g.fillStyle = C('#e0b878'); g.fillRect(-3, 1, 6, 22);
        g.fillStyle = C('#f4d8a0'); g.fillRect(-2, 2, 1.4, 20);
        g.fillStyle = C('#c89a58'); g.fillRect(1.6, 2, 1, 20);
        break;
      case 'bocce': // ball, drawn centred-ish
        circ(g, 0, 4, 5, C('#b01e1e'));
        circ(g, -1.6, 2.4, 1.6, C('#f06060'));
        g.strokeStyle = C('#f4e8c0'); g.lineWidth = 0.8; g.beginPath(); g.arc(0, 4, 5, 0.3, 1.4); g.stroke();
        break;
      case 'cane':
        g.fillStyle = C('#5a3418'); g.fillRect(-1, -2, 2, 34);
        g.strokeStyle = C('#5a3418'); g.lineWidth = 2; g.beginPath(); g.arc(-3, -2, 3, Math.PI, 0, true); g.stroke();
        g.fillStyle = C('#c8a040'); g.fillRect(-1.2, 8, 2.4, 1.4);
        g.fillStyle = C('#1a1a1a'); g.fillRect(-1.2, 31, 2.4, 2);
        break;
      case 'spade': // pointed grave-digging spade
        g.fillStyle = C('#7a5430'); g.fillRect(-1.2, -6, 2.4, 30);
        g.fillStyle = C('#3a2a18'); g.fillRect(-3.5, -8, 7, 2);
        poly(g, [-5, 23, 5, 23, 5.5, 32, 0, 37, -5.5, 32], C('#5a6068'));
        g.fillStyle = C('#9aa0a8'); g.fillRect(-4, 24, 1.6, 9);
        g.fillStyle = C('#5a3a1e'); g.fillRect(-4, 33, 8, 1.2);
        break;
      case 'lantern':
        g.fillStyle = C('#2a2a2a'); g.fillRect(-0.5, -4, 1, 4);
        g.fillStyle = C('#3a3a3a'); g.fillRect(-4, 0, 8, 2); g.fillRect(-4, 12, 8, 2);
        g.fillStyle = C('#ffd060'); g.fillRect(-3, 2, 6, 10);
        g.fillStyle = C('#fff4c0'); g.fillRect(-1, 4, 2, 5);
        g.fillStyle = C('#3a3a3a'); g.fillRect(-4, 2, 1, 10); g.fillRect(3, 2, 1, 10);
        break;
      case 'wrench': // big red pipe wrench
        g.fillStyle = C('#b01e1e'); g.fillRect(-1.8, -4, 3.6, 24);
        g.fillStyle = C('#d84040'); g.fillRect(-1.2, -3, 1, 22);
        g.fillStyle = C('#8a9098'); g.fillRect(-2.5, 19, 5, 4);
        poly(g, [-3, 23, 6, 23, 6, 27, 1, 27, 1, 30, -3, 30], C('#9aa0a8'));
        g.fillStyle = C('#c8ccd2'); g.fillRect(-3, 23, 9, 1);
        break;
      case 'dirt': // clod of cemetery dirt
        circ(g, 0, 3, 3.6, C('#5a3a1e'));
        circ(g, 1.4, 2, 1.6, C('#7a5430'));
        g.fillStyle = C('#4a7a3a'); g.fillRect(-2, -1, 1, 2);
        break;
      case 'rivet': // red-hot rivet
        g.fillStyle = C('#ff6020'); g.fillRect(-1.6, 0, 3.2, 6);
        g.fillStyle = C('#ffd060'); g.fillRect(-2.6, -1, 5.2, 2);
        g.fillStyle = C('#fff0a0'); g.fillRect(-0.5, 1, 1, 4);
        break;
      case 'growler': // brown glass jug with a handle
        g.fillStyle = C('#5a2e0e'); g.fillRect(-3, 2, 6, 10); g.fillRect(-1.5, -2, 3, 4);
        g.fillStyle = C('#8a4a1a'); g.fillRect(-2, 3, 1.5, 8);
        g.fillStyle = C('#f0e0b0'); g.fillRect(-3, 5, 6, 3);
        g.fillStyle = C('#2a2a2a'); g.fillRect(-1.6, -3, 3.2, 1.4);
        g.strokeStyle = C('#5a2e0e'); g.lineWidth = 1.2; g.beginPath(); g.arc(3, 4, 2, -1.5, 1.5); g.stroke();
        break;
      case 'maul': // railroad spike maul
        g.fillStyle = C('#8a6a3a'); g.fillRect(-1.2, -4, 2.4, 26);
        g.fillStyle = C('#a8844a'); g.fillRect(-0.6, -3, 0.8, 24);
        g.fillStyle = C('#3a3e44'); g.fillRect(-6, 20, 12, 5);
        g.fillStyle = C('#5a6068'); g.fillRect(-6, 20, 12, 1.4); g.fillRect(-8, 21, 2, 3); g.fillRect(6, 21, 3, 3);
        break;
      case 'rod': // fishing rod with a reel and a dangling bobber
        g.strokeStyle = C('#2a2a30'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 40); g.stroke();
        g.fillStyle = C('#6a4a2a'); g.fillRect(-1.3, -4, 2.6, 9);
        g.fillStyle = C('#9aa0a8'); circ(g, 2.2, 6, 2, C('#9aa0a8'));
        g.strokeStyle = C('rgba(230,230,240,0.7)'); g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, 40); g.lineTo(3, 44); g.stroke();
        circ(g, 3, 45, 1.6, C('#e02020')); g.fillStyle = C('#f4f4f4'); g.fillRect(1.6, 45, 2.8, 1.2);
        break;
      case 'paddle': // brewer's mash paddle
        g.fillStyle = C('#a8783a'); g.fillRect(-1.4, -4, 2.8, 22);
        g.fillStyle = C('#c8985a'); g.fillRect(-0.6, -3, 0.8, 20);
        g.fillStyle = C('#a8783a'); g.fillRect(-4.5, 17, 9, 14);
        g.fillStyle = C('#7a5426'); for (let i = 0; i < 3; i++) g.fillRect(-3 + i * 2.6, 20, 1.2, 8);
        break;
      case 'keg': // aluminium keg, drawn centred (rolls)
        g.fillStyle = C('#9aa0a8'); g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
        g.fillStyle = C('#c8ccd2'); g.beginPath(); g.arc(0, 0, 5.2, 0, 7); g.fill();
        g.fillStyle = C('#6a7078'); g.fillRect(-7, -1, 14, 2); g.fillRect(-1, -7, 2, 14);
        g.fillStyle = C('#3a3e44'); g.beginPath(); g.arc(0, 0, 1.8, 0, 7); g.fill();
        break;
      case 'tray': // round bar tray
        g.fillStyle = C('#6a6e76'); g.fillRect(-0.8, -4, 1.6, 6);
        g.fillStyle = C('#b8bcc4'); g.beginPath(); g.ellipse(0, 9, 7, 7, 0, 0, 7); g.fill();
        g.fillStyle = C('#8a8e96'); g.beginPath(); g.ellipse(0, 9, 5.2, 5.2, 0, 0, 7); g.fill();
        g.fillStyle = C('#d8dce4'); g.fillRect(-4, 5, 3, 1);
        break;
      case 'jar': // pickle jar
        g.fillStyle = C('#c8ccd2'); g.fillRect(-3.2, -1, 6.4, 2);
        g.fillStyle = C('rgba(190,230,200,0.85)'); g.fillRect(-3.6, 1, 7.2, 10);
        g.fillStyle = C('#4a7a2a'); g.fillRect(-2.6, 3, 2, 7); g.fillRect(0.6, 2, 2, 8);
        g.fillStyle = C('#f0e8c8'); g.fillRect(-3.6, 5, 7.2, 3);
        break;
      case 'barrel': // pickle barrel, drawn centred (rolls)
        g.fillStyle = C('#7a4a22'); g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill();
        g.fillStyle = C('#9a6230'); g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
        g.strokeStyle = C('#3a3e44'); g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 7.2, 0, 7); g.stroke();
        g.fillStyle = C('#5a3414'); for (let i = -4; i <= 4; i += 4) g.fillRect(i - 0.5, -6, 1, 12);
        break;
      case 'chain': // heavy tow chain with a hook
        for (let i = 0; i < 7; i++) { g.strokeStyle = C(i % 2 ? '#8a8e96' : '#6a6e76'); g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, i * 4.2, i % 2 ? 1.2 : 2.2, 2.6, 0, 0, 7); g.stroke(); }
        g.strokeStyle = C('#9aa0a8'); g.lineWidth = 2; g.beginPath(); g.arc(2, 32, 3, Math.PI, 0, true); g.stroke();
        break;
      case 'golfclub': // driver
        g.strokeStyle = C('#b8bcc4'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 30); g.stroke();
        g.fillStyle = C('#1a1a1a'); g.fillRect(-1.3, -4, 2.6, 7);
        g.fillStyle = C('#2a2a34'); g.beginPath(); g.ellipse(2.5, 32, 4, 2.6, 0, 0, 7); g.fill();
        g.fillStyle = C('#8a8e96'); g.fillRect(0, 31, 5, 1);
        break;
      case 'golfball':
        circ(g, 0, 2, 2.2, C('#f8f8f8')); g.fillStyle = C('#c8c8d0'); g.fillRect(-0.5, 1.5, 1, 1);
        break;
      case 'plate': // fine china, spinning
        g.fillStyle = C('#f4f4f0'); g.beginPath(); g.ellipse(0, 4, 6, 6, 0, 0, 7); g.fill();
        g.strokeStyle = C('#3a5aa8'); g.lineWidth = 0.8; g.beginPath(); g.ellipse(0, 4, 4.6, 4.6, 0, 0, 7); g.stroke();
        g.fillStyle = C('#e0c060'); g.fillRect(-1, 3, 2, 2);
        break;
      case 'cashbag': // bag of money
        g.fillStyle = C('#c8b07a'); g.beginPath(); g.ellipse(0, 6, 5.5, 5, 0, 0, 7); g.fill();
        g.fillStyle = C('#a8905a'); g.fillRect(-2, -1, 4, 3);
        g.fillStyle = C('#3a6a2a'); g.fillRect(-1.5, 4, 3, 1); g.fillRect(-0.5, 2.5, 1, 6);
        break;
      case 'toiletseat': { // salvaged toilet seat, lid up, gripped at the hinge
        g.fillStyle = C('#c8c8c0'); g.fillRect(-4, -1, 8, 2);
        g.fillStyle = C('#f4f2ea'); g.beginPath(); g.ellipse(0, 9, 6, 8.5, 0, 0, 7); g.fill();
        g.fillStyle = C('#3a3a40'); g.beginPath(); g.ellipse(0, 10, 3.4, 5.4, 0, 0, 7); g.fill();
        g.fillStyle = C('#d8d6ce'); g.beginPath(); g.ellipse(0, 9, 6, 8.5, 0, Math.PI * 0.1, Math.PI * 0.9); g.fill();
        g.fillStyle = C('#3a3a40'); g.beginPath(); g.ellipse(0, 10, 3.4, 5.4, 0, 0, 7); g.fill();
        break;
      }
      case 'plunger':
        g.fillStyle = C('#c89050'); g.fillRect(-1, -3, 2, 22);
        g.fillStyle = C('#b02020'); g.beginPath(); g.ellipse(0, 22, 5, 4, 0, Math.PI, 0); g.fill(); g.fillRect(-5, 21, 10, 3);
        g.fillStyle = C('#e04040'); g.fillRect(-3, 19, 2, 2);
        break;
      case 'lumber': // a two-by-four
        g.fillStyle = C('#d8b070'); g.fillRect(-2, -3, 4, 36);
        g.fillStyle = C('#b88a48'); g.fillRect(-2, 2, 1, 26); g.fillRect(0.5, 8, 1, 18); g.fillRect(-2, -3, 4, 1);
        g.fillStyle = C('#8a5a2a'); g.fillRect(-1, 14, 1, 1); g.fillRect(0, 25, 1, 1);
        break;
      case 'crowbar':
        g.fillStyle = C('#2a2a30'); g.fillRect(-1, -3, 2.2, 26);
        g.strokeStyle = C('#2a2a30'); g.lineWidth = 2.2; g.beginPath(); g.arc(-2.5, 23, 3, 0, Math.PI); g.stroke();
        g.fillStyle = C('#c02020'); g.fillRect(-1, -3, 2.2, 3);
        break;
      case 'record': { // a vinyl LP
        g.fillStyle = C('#121214'); g.beginPath(); g.arc(0, 7, 7.5, 0, 7); g.fill();
        g.strokeStyle = C('#2e2e34'); g.lineWidth = 0.6; for (const r of [6, 4.6]) { g.beginPath(); g.arc(0, 7, r, 0, 7); g.stroke(); }
        g.fillStyle = C('#e04020'); g.beginPath(); g.arc(0, 7, 2.4, 0, 7); g.fill();
        g.fillStyle = C('#f0e0c0'); g.fillRect(-0.5, 6.5, 1, 1);
        g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-4, 2, 2, 1);
        break;
      }
      case 'micstand':
        g.fillStyle = C('#b8bcc4'); g.fillRect(-1, -6, 2, 34);
        g.fillStyle = C('#2a2a2e'); g.fillRect(-1.8, 2, 3.6, 4);
        g.fillStyle = C('#2a2a2e'); g.beginPath(); g.ellipse(0, 30, 2.6, 3.6, 0, 0, 7); g.fill();
        g.fillStyle = C('#8a8a90'); g.fillRect(-2, 28, 4, 1);
        break;
      case 'branch': // a fallen limb, still in leaf
        g.strokeStyle = C('#5a3a22'); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -3); g.lineTo(1, 12); g.lineTo(-1, 24); g.lineTo(1, 34); g.stroke();
        g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, 14); g.lineTo(6, 20); g.moveTo(-1, 24); g.lineTo(-6, 29); g.stroke();
        for (const [lx, ly] of [[6, 21], [-6, 30], [2, 35], [-3, 33], [5, 31]]) { g.fillStyle = C(['#4a7a2a', '#6a9a3a', '#3a6a24'][(lx + ly) & 1 ? 0 : 1]); g.beginPath(); g.ellipse(lx, ly, 2.6, 1.6, 0.6, 0, 7); g.fill(); }
        break;
      case 'staff': // the hermit's gnarled walking staff
        g.strokeStyle = C('#6a4428'); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -12); g.lineTo(1, 10); g.lineTo(-1, 32); g.stroke();
        g.fillStyle = C('#5a3418'); g.beginPath(); g.arc(0, -13, 3.4, 0, 7); g.fill();
        g.fillStyle = C('#8a6a48'); g.fillRect(-1, 0, 2, 1); g.fillRect(0, 18, 2, 1);
        break;
      case 'pinecone':
        g.fillStyle = C('#7a4e26'); g.beginPath(); g.ellipse(0, 3, 3, 4.4, 0, 0, 7); g.fill();
        g.fillStyle = C('#a8743e'); for (let k = 0; k < 4; k++) { g.fillRect(-2.5, k * 2, 2, 1); g.fillRect(0.5, k * 2 + 1, 2, 1); }
        break;
      case 'crate': // milk crate full of records
        g.fillStyle = C('#d0a020'); g.fillRect(-7, 1, 14, 13);
        g.fillStyle = C('#a07a10'); for (let k = -5; k < 7; k += 3) g.fillRect(k, 4, 1, 9);
        g.fillStyle = C('#1a1a1a'); for (let k = -6; k < 7; k += 1.5) g.fillRect(k, -2, 1, 4);
        g.fillStyle = C('#e04020'); g.fillRect(-2, -3, 3, 1);
        break;
      case 'nailgun':
        g.fillStyle = C('#e8b818'); g.fillRect(-2, -2, 4, 8); g.fillRect(-2, 4, 10, 4);
        g.fillStyle = C('#1a1a1a'); g.fillRect(6, 3, 3, 6); g.fillRect(-2, -2, 4, 2);
        break;
      case 'nail':
        g.fillStyle = C('#c8ccd4'); g.fillRect(-3, -0.5, 6, 1); g.fillRect(-3, -1, 1, 2);
        break;
      case 'note': // a polka note, flying
        g.fillStyle = C('#141418'); g.beginPath(); g.ellipse(0, 3, 2.6, 2, -0.4, 0, 7); g.fill();
        g.fillRect(2, -5, 1, 8); g.fillRect(2, -5, 4, 2);
        break;
      case 'accordion':
        g.fillStyle = C('#c02030'); g.fillRect(-6, 2, 4, 12);
        g.fillStyle = C('#f4f0e0'); for (let k = 0; k < 5; k++) g.fillRect(-2, 2 + k * 2.5, 6, 1.4);
        g.fillStyle = C('#c02030'); g.fillRect(4, 2, 4, 12);
        g.fillStyle = C('#f4f4f0'); for (let k = 0; k < 4; k++) g.fillRect(-5.5, 3 + k * 3, 3, 1);
        break;
      case 'log': // end of a log, rolling
        g.fillStyle = C('#4a3020'); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill();
        g.fillStyle = C('#c89a60'); g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
        g.strokeStyle = C('#9a6a38'); g.lineWidth = 0.8; for (const r of [5, 3, 1.4]) { g.beginPath(); g.arc(0.5, 0.5, r, 0, 7); g.stroke(); }
        g.fillStyle = C('#3a2414'); g.fillRect(-1, -9, 2, 3);
        break;
      case 'tireiron': // lug wrench: bent bar with a socket
        g.fillStyle = C('#3a3a40'); g.fillRect(-1, -3, 2.2, 26);
        g.fillStyle = C('#6a6a72'); g.fillRect(-0.5, -3, 0.8, 24);
        g.fillStyle = C('#2a2a30'); g.fillRect(-3, 21, 6, 4); g.fillRect(-1, -6, 2, 4);
        break;
      case 'stopsign': // flagger's STOP/SLOW paddle
        g.fillStyle = C('#8a6a40'); g.fillRect(-1, -4, 2, 30);
        g.fillStyle = C('#f4f4f0'); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; g.lineTo(Math.cos(a) * 8, 32 + Math.sin(a) * 8); } g.closePath(); g.fill();
        g.fillStyle = C('#c81e1e'); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; g.lineTo(Math.cos(a) * 7, 32 + Math.sin(a) * 7); } g.closePath(); g.fill();
        g.fillStyle = C('#ffffff'); g.fillRect(-5, 31, 10, 2);
        break;
      case 'hubcap':
        g.fillStyle = C('#6a6e76'); g.beginPath(); g.arc(0, 6, 7, 0, 7); g.fill();
        g.fillStyle = C('#c8ccd4'); g.beginPath(); g.arc(0, 6, 6, 0, 7); g.fill();
        g.fillStyle = C('#8a8e96'); for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.fillRect(Math.cos(a) * 3.5 - 0.5, 6 + Math.sin(a) * 3.5 - 0.5, 1.4, 1.4); }
        g.fillStyle = C('#f4f4f8'); g.beginPath(); g.arc(0, 6, 1.8, 0, 7); g.fill();
        break;
      case 'mug': // stainless travel mug
        g.fillStyle = C('#9aa0a8'); g.fillRect(-2.5, 0, 5, 9);
        g.fillStyle = C('#d8dce2'); g.fillRect(-1.5, 0, 1.4, 9);
        g.fillStyle = C('#1a1a1a'); g.fillRect(-3, -2, 6, 2); g.fillRect(-2.5, 4, 5, 1);
        break;
      case 'rebar': // length of rusty ribbed rebar
        g.fillStyle = C('#6a3a1e'); g.fillRect(-1, -6, 2, 40);
        g.fillStyle = C('#9a5a2a'); for (let k = -5; k < 33; k += 3) g.fillRect(-1.4, k, 2.8, 1);
        break;
      case 'spraycan':
        g.fillStyle = C('#2a2a2e'); g.fillRect(-2.5, 0, 5, 9);
        g.fillStyle = C('#ff40a0'); g.fillRect(-2.5, 2, 5, 4);
        g.fillStyle = C('#c8ccd4'); g.fillRect(-2, -2, 4, 2); g.fillStyle = C('#f4f4f4'); g.fillRect(-1, -3, 2, 1);
        break;
      case 'slag': // a cold, glassy chunk of old slag
        g.fillStyle = C('#3a3836'); g.beginPath(); g.moveTo(-5, 2); g.lineTo(-2, -3); g.lineTo(4, -2); g.lineTo(6, 3); g.lineTo(2, 7); g.lineTo(-4, 6); g.closePath(); g.fill();
        g.fillStyle = C('#6a5a48'); g.fillRect(-2, 1, 4, 1); g.fillRect(1, 3, 2, 2); g.fillStyle = C('#8a9a98'); g.fillRect(-1, 1, 1, 1);
        g.fillStyle = C('#5a524e'); g.fillRect(-2, -2, 3, 1);
        break;
      case 'tapbar': // an old furnace tapping bar, cold and scaled with rust
        g.fillStyle = C('#3a3a3e'); g.fillRect(-1.3, -8, 2.6, 44);
        g.fillStyle = C('#7a4226'); g.fillRect(-1.3, 30, 2.6, 6); g.fillStyle = C('#a8603a'); g.fillRect(-0.6, 33, 1.2, 3);
        g.fillStyle = C('#1a1a1a'); g.fillRect(-2.5, -8, 5, 4);
        break;
      // ---- Cathedral of Learning (night custodians and the study crowd)
      case 'mop': // wooden-handled string mop, still wet
        g.fillStyle = C('#b08a58'); g.fillRect(-1, -6, 2, 34);
        g.fillStyle = C('#9aa0a8'); g.fillRect(-3, 26, 6, 3);
        g.fillStyle = C('#a8a28a'); g.beginPath(); g.moveTo(-4, 29); g.lineTo(4, 29); g.lineTo(7, 39); g.lineTo(-7, 39); g.closePath(); g.fill();
        g.fillStyle = C('#e0dcc4'); for (let k = -6; k <= 5; k += 2) g.fillRect(k, 30 + Math.abs(k) * 0.3, 1, 9 - Math.abs(k) * 0.3);
        g.fillStyle = C('#c8c2a8'); g.fillRect(-4, 29, 8, 2);
        break;
      case 'flashlight': // a long, heavy guard's flashlight
        g.fillStyle = C('#1a1a1e'); g.fillRect(-1.6, -2, 3.2, 20);
        g.fillStyle = C('#3a3a40'); g.fillRect(-2.4, 16, 4.8, 6);
        g.fillStyle = C('#f8f0c0'); g.fillRect(-2, 21, 4, 1.5);
        g.fillStyle = C('#5a5a62'); for (let k = 0; k < 14; k += 3) g.fillRect(-1.6, k, 3.2, 1);
        break;
      case 'textbook': // a fat hardcover textbook
        g.fillStyle = C('#2a3a6a'); g.fillRect(-5, -1, 10, 12);
        g.fillStyle = C('#f4f0e0'); g.fillRect(4, 0, 1.5, 10);
        g.fillStyle = C('#d8b040'); g.fillRect(-4, 2, 7, 1); g.fillRect(-4, 7, 5, 1);
        break;
      case 'keyring': // the custodian's big ring of keys
        g.strokeStyle = C('#9aa0a8'); g.lineWidth = 1; g.beginPath(); g.arc(0, 4, 3.5, 0, 7); g.stroke();
        g.fillStyle = C('#d8b040'); g.fillRect(2, 5, 1.5, 6); g.fillRect(-3, 6, 1.5, 5);
        g.fillStyle = C('#c8ccd2'); g.fillRect(-0.5, 7, 1.5, 6); g.fillRect(3, 2, 5, 1.2);
        break;
      case 'wetsign': // yellow CAUTION WET FLOOR A-frame, folded
        g.fillStyle = C('#e8c020'); g.beginPath(); g.moveTo(-1, -2); g.lineTo(1, -2); g.lineTo(6, 26); g.lineTo(-6, 26); g.closePath(); g.fill();
        g.fillStyle = C('#1a1a1a'); g.fillRect(-3, 8, 6, 1); g.fillRect(-1, 11, 2, 5); g.fillRect(-4, 19, 8, 1);
        break;
      case 'tire': // a whole tire, rolling
        g.fillStyle = C('#141416'); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill();
        g.fillStyle = C('#2a2a2e'); g.beginPath(); g.arc(0, 0, 7.6, 0, 7); g.fill();
        g.fillStyle = C('#9aa0a8'); g.beginPath(); g.arc(0, 0, 4.6, 0, 7); g.fill();
        g.fillStyle = C('#5a5e66'); for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.fillRect(Math.cos(a) * 2.6 - 0.6, Math.sin(a) * 2.6 - 0.6, 1.2, 1.2); }
        g.fillStyle = C('#3a3a40'); for (let k = 0; k < 10; k++) { const a = k * 0.628; g.fillRect(Math.cos(a) * 8.2 - 0.5, Math.sin(a) * 8.2 - 0.5, 1, 1); }
        break;
      case 'oreball': // a rolling ball of rusty taconite and scale, off the old ore pile
        g.fillStyle = C('#3a2216'); g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill();
        g.fillStyle = C('#7a4226'); g.beginPath(); g.arc(0, 0, 6.8, 0, 7); g.fill();
        g.fillStyle = C('#a8603a'); g.beginPath(); g.arc(-1.8, -1.8, 3.4, 0, 7); g.fill();
        g.fillStyle = C('#2a1a12'); g.fillRect(2, -5, 3, 2); g.fillRect(-6, 2, 3, 2); g.fillRect(1, 3, 2, 2); g.fillRect(-3, -6, 2, 1);
        g.fillStyle = C('#6a6a66'); g.fillRect(3, 1, 2, 1); g.fillRect(-4, -2, 1, 1);
        break;
      case 'slagball': // a rolling ball of molten slag
        g.fillStyle = C('#5a1a0a'); g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill();
        g.fillStyle = C('#e04a10'); g.beginPath(); g.arc(0, 0, 6.6, 0, 7); g.fill();
        g.fillStyle = C('#ffb040'); g.beginPath(); g.arc(-1.5, -1.5, 3.6, 0, 7); g.fill();
        g.fillStyle = C('#3a2a26'); g.fillRect(2, -5, 3, 2); g.fillRect(-6, 2, 3, 2); g.fillRect(1, 3, 2, 2);
        break;
      case 'paintcan':
        g.fillStyle = C('#8a8e96'); g.beginPath(); g.arc(0, 0, 6.5, 0, 7); g.fill();
        g.fillStyle = C('#c8ccd2'); g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill();
        g.fillStyle = C('#3a8ad0'); g.beginPath(); g.arc(1, 1, 3.2, 0, 7); g.fill();
        g.fillStyle = C('#5a5e66'); g.fillRect(-0.5, -6.5, 1, 13);
        break;
    }
  };


  // ------------------------------------------------------------------ tiny 3x5 digits (jersey numbers)
  const DIG = {
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
    '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001010010',
    '8': '111101111101111', '9': '111101111001111',
  };
  function digits(g, str, x, y, px) {
    for (let i = 0; i < str.length; i++) {
      const d = DIG[str[i]]; if (!d) continue;
      for (let j = 0; j < 15; j++) if (d[j] === '1') g.fillRect(x + i * 4 * px + (j % 3) * px, y + ((j / 3) | 0) * px, px, px);
    }
  }

  // distance from the grip to the striking end of each held weapon
  Y.WEAPON_LEN = { pipe: 26, bat: 28, stick: 33, knife: 14, skillet: 22, chair: 22, bottle: 13, shovel: 34, cone: 8,
    fish: 25, salami: 22, cue: 40, stool: 25, dart: 8, pitcher: 13, can: 8, cleaver: 16, keytar: 30, mic: 9,
    rollingpin: 26, bocce: 8, cane: 33, spade: 35, lantern: 13, wrench: 28,
    growler: 12, maul: 25, rod: 42, paddle: 30, tray: 14, jar: 10, chain: 30, golfclub: 33, plate: 8, cashbag: 10, golfball: 4 , toiletseat: 17, plunger: 25, lumber: 33, crowbar: 26, record: 14, micstand: 32, branch: 34, staff: 32, pinecone: 6, crate: 14, nailgun: 8, accordion: 12, tireiron: 24, stopsign: 34, hubcap: 10, mug: 8, rebar: 36, spraycan: 8, slag: 6, tapbar: 40, mop: 38, flashlight: 22, textbook: 10, keyring: 10, wetsign: 26 };

  // ------------------------------------------------------------------ head
  // o: { blink, expr ('hurt' | 'grit' | 'ko'), sway }
  function drawHead(g, st, s, C, R, o, flat) {
    o = o || {};
    const H = st.head || {};
    const skin = C(st.skin), skinD = C(Y.shade(st.skin, 0.8)), skinDD = C(Y.shade(st.skin, 0.66));
    const hairC = C(H.hairColor || '#3a2412');
    const hairL = flat ? hairC : Y.lighten(H.hairColor || '#3a2412', 0.18);
    const sw = (o.sway || 0) * R * 0.25; // hair trails behind when moving
    // hair behind the head
    if (H.hair === 'mullet') {
      poly(g, [-R * 0.9, -R * 0.2, -R * 0.2, 0, -R * 0.35 - sw * 0.6, R * 1.95, -R * 0.8 - sw, R * 2.1, -R * 1.3 - sw, R * 1.6], hairC);
      if (!flat) { g.fillStyle = hairL; g.fillRect(-R * 0.75 - sw * 0.5, R * 0.4, R * 0.18, R * 1.1); }
    } else if (H.hair === 'long') {
      poly(g, [-R * 0.9, -R * 0.5, R * 0.1, -R * 0.2, -R * 0.3 - sw * 0.6, R * 1.6, -R * 1.2 - sw, R * 1.4], hairC);
    } else if (H.hair === 'ponytail') {
      ell(g, -R * 1.1 - sw, R * 0.1, R * 0.45, R * 0.75, hairC, 0.5 + sw * 0.08);
    } else if (H.hair === 'pomp') {
      ell(g, -R * 0.2, R * 0.6, R * 0.9, R * 0.8, hairC);
    }
    // hood (behind)
    if (st.torso === 'hoodie' && H.hood) ell(g, -R * 0.35, R * 0.35, R * 1.15, R * 1.2, C(st.shirt));
    // head + jaw
    ell(g, 0, 0, R * 0.95, R, skin);
    ell(g, R * 0.35, R * 0.55, R * 0.6, R * 0.45, skin);
    if (!flat) {
      // soft shading on the back of the skull and under the jaw
      g.globalAlpha *= 0.55;
      g.fillStyle = skinD; g.beginPath(); g.ellipse(-R * 0.15, R * 0.05, R * 0.8, R * 0.95, 0, Math.PI * 0.55, Math.PI * 1.45); g.fill();
      g.fillStyle = skinDD; g.fillRect(R * 0.0, R * 0.92, R * 0.6, R * 0.12);
      g.globalAlpha /= 0.55;
      g.fillStyle = Y.lighten(st.skin, 0.25); g.globalAlpha *= 0.6;
      g.fillRect(R * 0.45, -R * 0.62, R * 0.3, R * 0.14); // forehead shine
      g.globalAlpha /= 0.6;
    }
    // ear
    ell(g, -R * 0.15, R * 0.1, R * 0.22, R * 0.3, skinD);
    if (!flat) ell(g, -R * 0.12, R * 0.12, R * 0.09, R * 0.15, skinDD);
    // nose
    ell(g, R * 0.93, R * 0.12, R * 0.26, R * 0.22, skinD);
    if (!flat) { g.fillStyle = skinDD; g.fillRect(R * 0.82, R * 0.26, R * 0.22, R * 0.08); }
    // hair top
    switch (H.hair) {
      case 'mullet': case 'buzz': case 'long': case 'ponytail':
        g.fillStyle = hairC; g.beginPath(); g.arc(0, 0, R, Math.PI * 0.95, Math.PI * 1.95); g.fill();
        if (H.hair !== 'buzz') { g.fillStyle = hairC; g.fillRect(-R * 0.98, -R * 0.1, R * 0.45, R * 0.5); }
        if (!flat) { g.fillStyle = hairL; g.fillRect(-R * 0.3, -R * 0.9, R * 0.6, R * 0.14); }
        break;
      case 'slick':
        g.fillStyle = hairC; g.beginPath(); g.arc(-R * 0.05, -R * 0.1, R * 1.02, Math.PI * 0.9, Math.PI * 1.9); g.fill();
        g.fillStyle = C('#8a8a9a'); g.fillRect(-R * 0.4, -R * 0.95, R * 0.9, R * 0.18);
        break;
      case 'pomp':
        g.fillStyle = hairC; g.beginPath(); g.arc(0, -R * 0.15, R * 1.05, Math.PI * 0.95, Math.PI * 1.95); g.fill();
        ell(g, R * 0.45, -R * 0.95, R * 0.75, R * 0.45, hairC, -0.3);
        g.fillStyle = C('#9a9aaa'); g.fillRect(-R * 0.2, -R * 1.25, R * 0.8, R * 0.15);
        break;
      case 'curlers':
        ell(g, -R * 0.1, -R * 0.45, R * 1.15, R * 0.85, hairC);
        for (let i = 0; i < 4; i++) {
          g.fillStyle = C(i % 2 ? '#ff7ab8' : '#7ac8ff');
          g.fillRect(-R * 0.9 + i * R * 0.52, -R * 1.15 + (i % 2) * R * 0.2, R * 0.42, R * 0.32);
        }
        break;
      case 'mohawk':
        for (let i = 0; i < 5; i++) {
          const x = -R * 0.7 + i * R * 0.35;
          poly(g, [x - R * 0.2, -R * 0.75, x + R * 0.2, -R * 0.8, x - R * 0.1 - R * 0.15 - sw * 0.3, -R * 1.9 + Math.abs(i - 2) * R * 0.15], hairC);
        }
        break;
      case 'bald':
        g.fillStyle = C('#ffffff'); g.globalAlpha *= 0.3; g.fillRect(-R * 0.2, -R * 0.85, R * 0.5, R * 0.2); g.globalAlpha /= 0.3;
        break;
      case 'combover':
        g.fillStyle = hairC; g.fillRect(-R * 0.6, -R * 0.95, R * 1.2, R * 0.2); g.fillRect(-R * 0.95, -R * 0.4, R * 0.35, R * 0.6);
        break;
      case 'beehive':
        ell(g, -R * 0.15, -R * 1.0, R * 0.95, R * 1.05, hairC);
        g.fillStyle = hairC; g.beginPath(); g.arc(0, 0, R, Math.PI * 0.95, Math.PI * 1.95); g.fill();
        if (!flat) { g.fillStyle = hairL; g.fillRect(-R * 0.4, -R * 1.7, R * 0.25, R * 0.9); }
        break;
    }
    // eyes / brows
    const eye = C(H.eye || '#1a1010');
    const ex = R * 0.36, ey = -R * 0.32;
    if (H.shades) {
      g.fillStyle = C('#111111'); g.fillRect(R * 0.15, -R * 0.34, R * 0.88, R * 0.4);
      g.fillStyle = C('#6a7aa0'); g.fillRect(R * 0.45, -R * 0.29, R * 0.28, R * 0.1);
      g.fillStyle = C('#111111'); g.fillRect(-R * 0.4, -R * 0.24, R * 0.6, R * 0.1);
    } else {
      const ex2 = o.expr;
      if (o.blink || ex2 === 'ko') {
        g.fillStyle = eye; g.fillRect(ex, -R * 0.14, R * 0.38, R * 0.1);
      } else if (ex2 === 'hurt') {
        g.fillStyle = eye; g.save(); g.translate(ex + R * 0.18, -R * 0.14); g.rotate(-0.4); g.fillRect(-R * 0.2, -R * 0.06, R * 0.4, R * 0.12); g.restore();
      } else {
        g.fillStyle = C('#f4f0e8'); g.fillRect(ex, ey, R * 0.4, R * 0.36);
        g.fillStyle = eye; g.fillRect(ex + R * 0.17, ey + R * 0.04, R * 0.2, R * 0.32);
        if (!flat) { g.fillStyle = '#ffffff'; g.fillRect(ex + R * 0.2, ey + R * 0.06, R * 0.07, R * 0.07); }
      }
      g.fillStyle = C(H.browColor || H.hairColor || '#2a1a10');
      const brow = ex2 === 'hurt' ? -0.25 : (ex2 === 'grit' ? 0.5 : (H.calm ? 0 : 0.35));
      g.save(); g.translate(R * 0.55, -R * 0.44); g.rotate(brow); g.fillRect(-R * 0.3, -R * 0.08, R * 0.62, R * 0.17); g.restore();
      if (H.glasses) {
        g.strokeStyle = C('#d0d0e0'); g.lineWidth = Math.max(0.8, R * 0.12);
        g.strokeRect(R * 0.25, -R * 0.42, R * 0.6, R * 0.5);
      }
      if (H.lashes) { g.fillStyle = eye; g.fillRect(ex + R * 0.3, ey - R * 0.12, R * 0.16, R * 0.1); }
    }
    // mouth
    if (o.expr === 'hurt' || o.expr === 'ko') {
      ell(g, R * 0.7, R * 0.66, R * 0.16, R * 0.2, C('#3a0e0e'));
    } else if (o.expr === 'grit') {
      g.fillStyle = C('#3a0e0e'); g.fillRect(R * 0.5, R * 0.56, R * 0.42, R * 0.2);
      g.fillStyle = C('#f4f0e8'); g.fillRect(R * 0.53, R * 0.58, R * 0.36, R * 0.07);
    } else {
      g.fillStyle = C(Y.shade(st.skin, 0.55)); g.fillRect(R * 0.56, R * 0.64, R * 0.34, R * 0.09);
    }
    if (H.lipstick) { g.fillStyle = C('#c0204a'); g.fillRect(R * 0.56, R * 0.58, R * 0.34, R * 0.16); }
    // facial hair
    if (H.beard) {
      g.fillStyle = C(H.beardColor || H.hairColor || '#3a2412');
      g.beginPath(); g.arc(R * 0.25, R * 0.25, R * 0.82, -0.25, Math.PI * 0.95); g.fill();
      if (!flat) { g.fillStyle = Y.lighten(H.beardColor || H.hairColor || '#3a2412', 0.15); g.fillRect(R * 0.3, R * 0.75, R * 0.4, R * 0.1); }
      if (o.expr === 'hurt' || o.expr === 'grit') { g.fillStyle = C('#3a0e0e'); g.fillRect(R * 0.55, R * 0.55, R * 0.3, R * 0.16); }
    }
    if (H.stache) {
      const sc = H.stacheColor || H.hairColor || '#3a2412';
      g.fillStyle = C(sc);
      g.fillRect(R * 0.35, R * 0.3, R * 0.78, R * 0.3);
      g.fillRect(R * 0.32, R * 0.4, R * 0.22, R * 0.45);
      if (!flat) { g.fillStyle = Y.lighten(sc, 0.2); g.fillRect(R * 0.5, R * 0.31, R * 0.5, R * 0.08); }
    }
    if (H.stubble) { g.fillStyle = C('#000000'); g.globalAlpha *= 0.18; g.beginPath(); g.arc(R * 0.3, R * 0.3, R * 0.75, -0.1, Math.PI * 0.9); g.fill(); g.globalAlpha /= 0.18; }
    if (H.cigar) {
      g.fillStyle = C('#5a3418'); g.fillRect(R * 0.8, R * 0.45, R * 0.9, R * 0.22);
      g.fillStyle = C('#c8a040'); g.fillRect(R * 1.0, R * 0.45, R * 0.15, R * 0.22);
      g.fillStyle = C('#ff6020'); g.fillRect(R * 1.65, R * 0.45, R * 0.18, R * 0.22);
    }
    if (H.earring) circ(g, -R * 0.12, R * 0.45, Math.max(0.8, R * 0.12), C('#ffd040'));
    // hats
    switch (H.hat) {
      case 'toboggan': { // the classic black & gold stocking cap
        const a = C(H.hatColor || '#111111'), b = C(H.hatColor2 || '#ffb612');
        g.fillStyle = a; g.beginPath(); g.arc(0, -R * 0.1, R * 1.05, Math.PI * 0.98, Math.PI * 2.02); g.fill();
        if (!flat) { // knit ribbing
          g.fillStyle = Y.lighten(H.hatColor || '#111111', 0.12);
          for (let i = -3; i <= 3; i++) g.fillRect(i * R * 0.28 - R * 0.04, -R * 0.95 + Math.abs(i) * R * 0.06, R * 0.08, R * 0.3);
        }
        g.fillStyle = b; g.fillRect(-R * 1.05, -R * 0.62, R * 2.1, R * 0.3);
        g.fillStyle = a; g.fillRect(-R * 1.08, -R * 0.32, R * 2.16, R * 0.34);
        circ(g, -R * 0.1 - (o.sway || 0) * R * 0.15, -R * 1.25, R * 0.38, b);
        if (!flat) circ(g, -R * 0.2 - (o.sway || 0) * R * 0.15, -R * 1.35, R * 0.14, Y.lighten(H.hatColor2 || '#ffb612', 0.4));
        break;
      }
      case 'cap': // ball cap, bill forward (or back)
        g.fillStyle = C(H.hatColor || '#222222');
        g.beginPath(); g.arc(0, -R * 0.15, R * 1.0, Math.PI, Math.PI * 2); g.fill();
        if (H.backwards) g.fillRect(-R * 1.6, -R * 0.35, R * 0.8, R * 0.22);
        else g.fillRect(R * 0.5, -R * 0.35, R * 1.0, R * 0.24);
        if (H.capLogo) { g.fillStyle = C(H.capLogo); g.fillRect(R * 0.1, -R * 0.75, R * 0.4, R * 0.3); }
        break;
      case 'hardhat':
        g.fillStyle = C(H.hatColor || '#ffd400');
        g.beginPath(); g.arc(0, -R * 0.25, R * 1.02, Math.PI, Math.PI * 2); g.fill();
        g.fillRect(-R * 1.2, -R * 0.35, R * 2.5, R * 0.25);
        g.fillStyle = C('#ffffff'); g.globalAlpha *= 0.35; g.fillRect(-R * 0.1, -R * 1.15, R * 0.3, R * 0.75); g.globalAlpha /= 0.35;
        break;
      case 'beanie':
        g.fillStyle = C(H.hatColor || '#203060');
        g.beginPath(); g.arc(0, -R * 0.1, R * 1.05, Math.PI * 0.98, Math.PI * 2.02); g.fill();
        g.fillStyle = C(Y.shade(H.hatColor || '#203060', 0.75)); g.fillRect(-R * 1.06, -R * 0.35, R * 2.12, R * 0.3);
        break;
      case 'paper': // butcher's paper hat
        poly(g, [-R * 1.0, -R * 0.35, R * 1.0, -R * 0.35, R * 0.75, -R * 1.15, -R * 0.85, -R * 1.15], C(H.hatColor || '#f4f4f0'));
        g.fillStyle = C('#c02020'); g.fillRect(-R * 1.0, -R * 0.5, R * 2.0, R * 0.12);
        break;
      case 'bandana':
        g.fillStyle = C(H.hatColor || '#c02020');
        g.beginPath(); g.arc(0, -R * 0.05, R * 1.03, Math.PI * 0.95, Math.PI * 2.0); g.fill();
        poly(g, [-R * 0.9, -R * 0.2, -R * 1.6 - (o.sway || 0) * R * 0.3, R * 0.3, -R * 1.3, R * 0.5], C(H.hatColor || '#c02020'));
        break;
      case 'headband':
        g.fillStyle = C(H.hatColor || '#ff40a0'); g.fillRect(-R * 1.0, -R * 0.62, R * 2.0, R * 0.26);
        break;
      case 'tophat': // tall silk hat with a band
        g.fillStyle = C(H.hatColor || '#121216');
        g.fillRect(-R * 1.35, -R * 0.5, R * 2.7, R * 0.24);
        g.fillRect(-R * 0.82, -R * 2.3, R * 1.64, R * 1.85);
        g.fillStyle = C(H.hatColor2 || '#7a1a2a'); g.fillRect(-R * 0.82, -R * 0.85, R * 1.64, R * 0.3);
        g.fillStyle = C(Y.lighten(H.hatColor || '#121216', 0.25)); g.fillRect(-R * 0.6, -R * 2.2, R * 0.2, R * 1.2);
        break;
      case 'toque': // brewer's/cook's tall white hat
        g.fillStyle = C(H.hatColor || '#f4f4f0');
        g.fillRect(-R * 0.95, -R * 0.75, R * 1.9, R * 0.42);
        circ(g, -R * 0.45, -R * 1.25, R * 0.6, C(H.hatColor || '#f4f4f0')); circ(g, R * 0.4, -R * 1.3, R * 0.62, C(H.hatColor || '#f4f4f0')); circ(g, 0, -R * 1.55, R * 0.6, C(H.hatColor || '#f4f4f0'));
        g.fillStyle = C('#d8d8d0'); g.fillRect(-R * 0.95, -R * 0.42, R * 1.9, R * 0.1);
        break;
      case 'visor':
        g.fillStyle = C(H.hatColor || '#ffffff'); g.fillRect(-R * 1.0, -R * 0.62, R * 2.0, R * 0.24);
        g.fillRect(R * 0.5, -R * 0.5, R * 1.05, R * 0.2);
        break;
      case 'bucket': // floppy bucket hat
        g.fillStyle = C(H.hatColor || '#7a8a5a');
        g.beginPath(); g.arc(0, -R * 0.25, R * 0.92, Math.PI, Math.PI * 2); g.fill();
        poly(g, [-R * 1.45, -R * 0.05, R * 1.45, -R * 0.05, R * 1.05, -R * 0.42, -R * 1.05, -R * 0.42], C(H.hatColor || '#7a8a5a'));
        g.fillStyle = C(Y.shade(H.hatColor || '#7a8a5a', 0.7)); g.fillRect(-R * 0.92, -R * 0.5, R * 1.84, R * 0.14);
        break;
      case 'helmet': // vented bike helmet
        g.fillStyle = C(H.hatColor || '#30a0e0');
        g.beginPath(); g.ellipse(-R * 0.1, -R * 0.45, R * 1.15, R * 0.85, 0, Math.PI, Math.PI * 2); g.fill();
        g.fillRect(R * 0.6, -R * 0.55, R * 0.7, R * 0.18);
        g.fillStyle = C('#1a1a1a'); for (let i = -2; i <= 1; i++) g.fillRect(i * R * 0.38, -R * 1.05, R * 0.18, R * 0.4);
        g.fillStyle = C('#2a2a2a'); g.fillRect(R * 0.05, -R * 0.2, R * 0.12, R * 0.9);
        break;
    }
    if (H.headphones) { // big over-ear cans
      g.strokeStyle = C(H.phonesColor || '#1a1a1a'); g.lineWidth = Math.max(1, R * 0.22);
      g.beginPath(); g.arc(0, -R * 0.05, R * 1.08, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.fillStyle = C(H.phonesColor || '#1a1a1a'); g.fillRect(-R * 0.5, -R * 0.15, R * 0.6, R * 0.8);
      g.fillStyle = C(H.phonesAccent || '#e04020'); g.fillRect(-R * 0.4, -R * 0.05, R * 0.4, R * 0.6);
    }
  }
  Y.drawHeadOnly = function (g, st, x, y, R, o) {
    g.save(); g.translate(x, y); drawHead(g, st, 1, (c) => c, R, o || {}, false); g.restore();
  };

  // ------------------------------------------------------------------ figure
  // Shaded limb: base stroke + shadow along the back edge + highlight along the front edge.
  function limb(g, x, y, a, len, w, base, flat) {
    const sa = Math.sin(a), ca = Math.cos(a);
    const ex = x + sa * len, ey = y + ca * len;
    g.strokeStyle = base; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    if (!flat && w >= 3) {
      const nx = ca, ny = -sa, k = w * 0.27;
      g.lineWidth = w * 0.34; g.strokeStyle = Y.shade(base, 0.7);
      g.beginPath(); g.moveTo(x - nx * k, y - ny * k); g.lineTo(ex - nx * k, ey - ny * k); g.stroke();
      g.lineWidth = Math.max(0.8, w * 0.2); g.strokeStyle = Y.lighten(base, 0.2);
      g.beginPath(); g.moveTo(x + nx * k, y + ny * k); g.lineTo(ex + nx * k, ey + ny * k); g.stroke();
    }
    return [ex, ey];
  }

  // Points (relative to the anchor) of hands / feet / weapon tip, filled by the last draw.
  const PTS = { hand: { x: 0, y: 0 }, hand2: { x: 0, y: 0 }, foot: { x: 0, y: 0 }, foot2: { x: 0, y: 0 }, tip: { x: 0, y: 0 }, head: { x: 0, y: 0 } };
  let M0e = 0, M0f = 0;
  function mark(g, key, lx, ly) {
    const m = g.getTransform();
    const P = PTS[key];
    P.x = m.a * lx + m.c * ly + m.e - M0e;
    P.y = m.b * lx + m.d * ly + m.f - M0f;
  }

  function drawRaw(g, st, p, x, y, face, o) {
    const s = (st.scale || 1) * Y.FIG, b = st.bulk || 1;
    const TH = 12 * s, SH = 12 * s, TO = 16.5 * s * (st.torsoLen || 1), UA = 9.5 * s * (st.armLen || 1), FA = 9 * s * (st.armLen || 1);
    const R = 5.6 * s * (st.headScale || 1);
    const fl = o.flash, flat = !!fl;
    const C = fl ? () => fl : (c) => c;
    const D = fl ? () => fl : (c) => Y.shade(c, 0.72);
    const sway = o.sway || 0, time = o.time || 0;

    g.save();
    g.translate(Math.round(x), Math.round(y));
    { const m = g.getTransform(); M0e = m.e; M0f = m.f; }
    if (o.alpha != null) g.globalAlpha = o.alpha;
    g.scale(face, 1);
    g.lineCap = 'round';
    g.lineJoin = 'round';

    const legH = (a1, a2) => TH * Math.cos(a1) + SH * Math.cos(a2);
    const hipY = -Math.max(legH(p.ll1, p.ll2), legH(p.rl1, p.rl2), 6 * s) + p.bob;
    if (p.rot) {
      const k = Math.min(1, Math.abs(p.rot) / 1.5708);
      g.translate(k * 18 * s * Math.sign(-p.rot), -k * 5 * s * b);
      g.rotate(p.rot);
    }
    const hx = 0, hy = hipY;
    const sx = hx + Math.sin(p.lean) * TO, sy = hy - Math.cos(p.lean) * TO;
    const nx = Math.cos(p.lean), ny = Math.sin(p.lean); // perpendicular (towards front)

    const pants = st.pants, shoes = st.shoes || '#2a1a10';
    const legW = 5.4 * s * Math.min(1.35, b), shinW = 4.6 * s * Math.min(1.35, b);
    const armW = 4.2 * s * Math.min(1.4, b), foreW = 3.8 * s * Math.min(1.4, b);
    const sleeveU = st.sleeves === 'none' ? st.skin : (st.sleeveColor || st.shirt);
    const sleeveF = st.sleeves === 'long' ? (st.sleeveColor2 || st.sleeveColor || st.shirt) : st.skin;

    function leg(a1, a2, back) {
      const col = back ? D : C;
      const ox = back ? -1.2 * s : 1.2 * s;
      const [kx, ky] = limb(g, hx + ox, hy, a1, TH, legW, col(pants), flat);
      if (st.kneePatch && !back && !flat) circ(g, kx, ky, legW * 0.32, Y.shade(pants, 0.8));
      const shinCol = st.shorts ? st.skin : pants;
      const [fx, fy] = limb(g, kx, ky, a2, SH, shinW, col(shinCol), flat);
      if (st.shorts) { g.fillStyle = col(pants); g.beginPath(); g.arc(kx, ky, legW * 0.55, 0, 7); g.fill(); }
      if (st.skates) { // roller skates
        g.save(); g.translate(fx, fy); g.rotate(-(a2) * 0.5);
        g.fillStyle = col(st.shoes || '#f0f0f0'); g.fillRect(-2.4 * s, -4.5 * s, 7.2 * s, 5.4 * s);
        g.fillStyle = col('#202020'); g.fillRect(-2.6 * s, 0.9 * s, 7.8 * s, 1 * s);
        circ(g, -1 * s, 3 * s, 1.5 * s, col(st.wheels || '#ff40a0')); circ(g, 3.6 * s, 3 * s, 1.5 * s, col(st.wheels || '#ff40a0'));
        g.restore();
      } else {
        // shoe with toe cap, sole and a top highlight
        g.save(); g.translate(fx, fy); g.rotate(-(a2) * 0.5);
        const sc = col(shoes);
        g.fillStyle = sc; g.fillRect(-2.2 * s, -2.4 * s, 6.2 * s, 3.6 * s);
        g.beginPath(); g.arc(4 * s, -0.6 * s, 1.8 * s, 0, 7); g.fill();
        if (!flat) { g.fillStyle = Y.lighten(back ? Y.shade(shoes, 0.72) : shoes, 0.25); g.fillRect(-1.5 * s, -2.4 * s, 4.6 * s, 0.8 * s); }
        if (st.shoeSole) { g.fillStyle = col(st.shoeSole); g.fillRect(-2.2 * s, 0.6 * s, 7.6 * s, 1.1 * s); }
        else if (!flat) { g.fillStyle = Y.shade(shoes, 0.6); g.fillRect(-2.2 * s, 0.7 * s, 7.6 * s, 0.7 * s); }
        g.restore();
      }
      mark(g, back ? 'foot2' : 'foot', fx, fy);
    }
    function arm(a1, a2, back, weapon) {
      const col = back ? D : C;
      const ox = back ? -1.5 * s : 1.0 * s;
      const [ex, ey] = limb(g, sx + ox, sy + 2 * s, a1, UA, armW, col(sleeveU), flat);
      if (st.sleeveStripe && st.sleeves !== 'none') {
        const t = 0.72;
        g.strokeStyle = col(st.sleeveStripe); g.lineWidth = armW;
        const x0 = sx + ox + Math.sin(a1) * UA * t, y0 = sy + 2 * s + Math.cos(a1) * UA * t;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.sin(a1) * UA * 0.18, y0 + Math.cos(a1) * UA * 0.18); g.stroke();
      }
      const [wx, wy] = limb(g, ex, ey, a2, FA, foreW, col(sleeveF), flat);
      if (st.sleeves === 'long' && !flat && st.cuff) { g.strokeStyle = col(st.cuff); g.lineWidth = foreW; g.beginPath(); g.moveTo(wx - Math.sin(a2) * 2 * s, wy - Math.cos(a2) * 2 * s); g.lineTo(wx - Math.sin(a2) * 1 * s, wy - Math.cos(a2) * 1 * s); g.stroke(); }
      if (st.tattoo && !back) { g.strokeStyle = col(st.tattoo); g.lineWidth = 2; g.beginPath(); g.moveTo(ex + Math.sin(a2) * 2, ey + Math.cos(a2) * 2); g.lineTo(ex + Math.sin(a2) * (2 + 4 * s), ey + Math.cos(a2) * (2 + 4 * s)); g.stroke(); }
      if (weapon) {
        g.save(); g.translate(wx, wy); g.rotate(-(a2 + (back ? 0 : (p.wr || 0))));
        Y.drawWeaponShape(g, weapon, back ? D : C);
        if (!back) mark(g, 'tip', 0, (Y.WEAPON_LEN && Y.WEAPON_LEN[weapon]) || 26);
        g.restore();
      }
      // fist with knuckle shading
      const hr = 2.6 * s * Math.min(1.3, b), hc = st.gloves || st.skin;
      circ(g, wx, wy, hr, col(hc));
      if (!flat) {
        const base = back ? Y.shade(hc, 0.72) : hc;
        g.fillStyle = Y.shade(base, 0.75); g.beginPath(); g.arc(wx, wy, hr, 0.2, Math.PI - 0.2); g.fill();
        g.fillStyle = Y.lighten(base, 0.25); g.fillRect(wx - hr * 0.5, wy - hr * 0.7, hr * 0.6, hr * 0.4);
      }
      if (st.rings && !back) { g.fillStyle = C('#ffd040'); g.fillRect(wx - 1, wy - 1, 2, 2); }
      mark(g, back ? 'hand2' : 'hand', wx, wy);
      if (!weapon && !back) { PTS.tip.x = PTS.hand.x; PTS.tip.y = PTS.hand.y; }
    }

    // --- towel (draped over the back shoulder), trails with movement ---
    if (st.towel && !o.noTowel) {
      const fl2 = Math.sin(time * 0.25) * 1.5 + sway * 4;
      const lift = Math.max(0, sway) * 3;
      const tx = sx - 1 * s, ty = sy;
      poly(g, [tx + 2 * s, ty - 1.5 * s, tx - 4 * s, ty - 1, tx - 7.5 * s - fl2, ty + 18 * s - lift, tx - 1.5 * s - fl2 * 0.6, ty + 19 * s - lift * 0.5], D('#ffcc1a'));
      if (!flat) {
        g.fillStyle = '#b88a00'; g.fillRect(tx - 7 * s - fl2, ty + 15 * s - lift, 5.5 * s, 1.3 * s);
        g.fillStyle = '#e0b010'; g.fillRect(tx - 3.5 * s - fl2 * 0.5, ty + 2 * s, 1 * s, 14 * s);
      }
    }
    // coat tail (behind legs)
    if (st.torso === 'furcoat' || st.torso === 'longcoat' || st.torso === 'apron') {
      const cc = st.torso === 'furcoat' ? st.coat : (st.torso === 'apron' ? (st.coat || '#f4f4f0') : st.shirt);
      const tl = sway * 3;
      poly(g, [hx - 6.5 * s * b, hy - 4, hx + 6.5 * s * b, hy - 4, hx + 7.5 * s * b - tl * 0.4, hy + 12 * s, hx - 8 * s * b - tl, hy + 12 * s], D(cc));
    }

    // two-handed grip: the back hand reaches for the handle just past the front hand
    let la1 = p.la1, la2 = p.la2;
    if (o.twoHand && o.weapon) {
      const ex = sx + 1.0 * s + Math.sin(p.ra1) * UA, ey = sy + 2 * s + Math.cos(p.ra1) * UA;
      const hx2 = ex + Math.sin(p.ra2) * FA, hy2 = ey + Math.cos(p.ra2) * FA, wa = p.ra2 + (p.wr || 0);
      const tx = hx2 + Math.sin(wa) * 4 * s, ty = hy2 + Math.cos(wa) * 4 * s;
      const ox = sx - 1.5 * s, oy = sy + 2 * s, dx = tx - ox, dy = ty - oy;
      const d = Math.min(Math.hypot(dx, dy), (UA + FA) * 0.985);
      const th = Math.atan2(dx, dy), cb = Math.max(-1, Math.min(1, (UA * UA + d * d - FA * FA) / (2 * UA * d || 1))), be = Math.acos(cb);
      // of the two elbow solutions, keep the one with the elbow lower (more natural)
      const c1 = th + be, c2 = th - be;
      la1 = Math.cos(c1) > Math.cos(c2) ? c1 : c2;
      const lex = ox + Math.sin(la1) * UA, ley = oy + Math.cos(la1) * UA;
      la2 = Math.atan2(tx - lex, ty - ley);
    }
    arm(la1, la2, true, o.weapon2);
    leg(p.ll1, p.ll2, true);
    leg(p.rl1, p.rl2, false);
    // seat of the pants bridges the legs
    circ(g, hx, hy, legW * 0.62, C(pants));

    // --- torso ---
    const hw = 5.2 * s * b, sw = 6.4 * s * b;
    const shirtHex = st.shirt;
    const shirt = C(shirtHex);
    poly(g, [hx - nx * hw, hy - ny * hw, hx + nx * hw, hy + ny * hw, sx + nx * sw, sy + ny * sw, sx - nx * sw, sy - ny * sw], shirt);
    // shoulders round
    circ(g, sx, sy + 2 * s, Math.min(sw * 0.85, 6.2 * s), shirt);
    if (!flat) {
      // shade the back third, highlight the front edge
      g.fillStyle = Y.shade(shirtHex, 0.74);
      poly(g, [hx - nx * hw, hy - ny * hw, hx - nx * hw * 0.35, hy - ny * hw * 0.35, sx - nx * sw * 0.4, sy - ny * sw * 0.4, sx - nx * sw, sy - ny * sw], Y.shade(shirtHex, 0.74));
      g.strokeStyle = Y.lighten(shirtHex, 0.16); g.lineWidth = Math.max(1, 1.1 * s);
      g.beginPath(); g.moveTo(hx + nx * hw * 0.78, hy + ny * hw * 0.78); g.lineTo(sx + nx * sw * 0.78, sy + ny * sw * 0.78 + 2 * s); g.stroke();
    }
    const mx = (hx + sx) / 2, my = (hy + sy) / 2;
    if (st.belly) {
      const bc = st.bellyColor || shirtHex;
      const jig = o.jiggle || 0;
      ell(g, mx + nx * hw * 0.75, my + ny * hw * 0.75 + 2 * s + jig, st.belly * 4.5 * s, st.belly * 5.5 * s - jig * 0.5, C(bc), p.lean);
      if (!flat) {
        g.globalAlpha *= 0.5;
        ell(g, mx + nx * hw * 0.75, my + ny * hw * 0.75 + 4.5 * s + jig, st.belly * 3.6 * s, st.belly * 2.6 * s, Y.shade(bc, 0.7), p.lean);
        g.globalAlpha /= 0.5;
        ell(g, mx + nx * hw * 0.95, my + ny * hw * 0.95 - 1 * s + jig, st.belly * 1.2 * s, st.belly * 1.6 * s, Y.lighten(bc, 0.14), p.lean);
      }
    }

    const T = st.torso;
    if (T === 'jersey') {
      g.save(); g.translate(sx, sy); g.rotate(p.lean);
      g.fillStyle = C(st.trim);
      g.fillRect(-2 * s, -0.5 * s, 6 * s, 1.6 * s);   // collar
      g.fillRect(-sw * 0.4, 9 * s, sw * 1.2, 1.3 * s); // hem stripe
      if (st.number) {
        const px = Math.max(1, Math.round(0.78 * s));
        const wNum = st.number.length * 4 * px - px;
        g.fillStyle = C(st.numberColor || st.trim);
        digits(g, st.number, Math.round(sw * 0.62 - wNum * 0.5), Math.round(2.6 * s), px);
      }
      g.restore();
    } else if (T === 'hoodie') {
      g.save(); g.translate(mx, my); g.rotate(p.lean);
      g.fillStyle = C(Y.shade(st.shirt, 0.82)); g.fillRect(-1 * s, 0, hw * 1.2, 5 * s);
      g.fillStyle = C('#e8e8e8'); g.fillRect(hw * 0.5, -8 * s, 0.9 * s, 5 * s); g.fillRect(hw * 0.8, -8 * s, 0.9 * s, 4 * s);
      if (st.logo) { g.fillStyle = C(st.logo); g.fillRect(hw * 0.1, -5 * s, hw * 0.8, 2.4 * s); }
      g.restore();
    } else if (T === 'jacket' || T === 'leather') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.inner || '#f0f0f0'); g.fillRect(hw * 0.25, -TO + 2 * s, hw * 0.7, TO - 3 * s);
      if (!flat) { g.fillStyle = Y.lighten(st.shirt, 0.2); g.fillRect(hw * 0.15, -TO + 2 * s, 0.8 * s, TO - 3 * s); }
      if (T === 'leather' && !flat) { g.fillStyle = '#c8ccd2'; g.fillRect(hw * 0.2, -TO * 0.5, 0.8 * s, 0.8 * s); g.fillRect(hw * 0.2, -TO * 0.3, 0.8 * s, 0.8 * s); }
      g.restore();
      if (st.chain) { g.strokeStyle = C('#ffd040'); g.lineWidth = 1.2; g.beginPath(); g.arc(sx + nx * 2, sy + 3 * s, 3.5 * s, 0.2, 2.2); g.stroke(); }
    } else if (T === 'vest') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      const vs = st.vestStyle || 'hivis', vc = st.vest || '#ff7a10', x0 = -hw * 0.95, vw = hw * 1.95;
      if (vs === 'hivis' || vs === 'sweater') {
        g.fillStyle = C(vc); g.fillRect(x0, -TO + 1, vw, TO - 1);
        if (vs === 'hivis') { g.fillStyle = C('#e8f040'); g.fillRect(x0, -TO * 0.55, vw, 1.6 * s); g.fillRect(x0, -TO * 0.25, vw, 1.6 * s); }
        else { // V-neck and a ribbed hem
          g.fillStyle = C(st.shirt); g.beginPath(); g.moveTo(x0 + vw * 0.55, -TO + 1); g.lineTo(x0 + vw * 0.95, -TO + 1); g.lineTo(x0 + vw * 0.75, -TO * 0.55); g.closePath(); g.fill();
          g.fillStyle = C(Y.shade(vc, 0.78)); g.fillRect(x0, -TO * 0.14, vw, TO * 0.14); for (let k = 0; k < vw; k += 2 * s) g.fillRect(x0 + k, -TO + 2, 0.6 * s, TO * 0.8);
        }
      } else { // open-front: two panels with the shirt showing between
        const pw = vw * 0.34;
        g.fillStyle = C(vc); g.fillRect(x0, -TO + 1, pw, TO - 1); g.fillRect(x0 + vw - pw, -TO + 1, pw, TO - 1);
        if (vs === 'pockets') { g.fillStyle = C(Y.shade(vc, 0.8)); for (const px of [x0 + 1, x0 + vw - pw + 1]) { g.fillRect(px, -TO * 0.7, pw - 2, TO * 0.2); g.fillRect(px, -TO * 0.4, pw - 2, TO * 0.24); } }
        else { g.fillStyle = C(st.vestTrim || '#f4f0e0'); g.fillRect(x0 + pw - 1, -TO + 1, 1, TO - 1); g.fillRect(x0 + vw - pw, -TO + 1, 1, TO - 1); for (let k = 3; k < TO; k += 4 * s) { g.fillRect(x0 + 1, -TO + k, pw - 2, 0.8 * s); g.fillRect(x0 + vw - pw + 1, -TO + k, pw - 2, 0.8 * s); } }
      }
      g.restore();
    } else if (T === 'overalls') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.pants); g.fillRect(-hw * 0.6, -TO * 0.6, hw * 1.7, TO * 0.62);
      g.fillRect(-hw * 0.5, -TO, 2 * s, TO * 0.45); g.fillRect(hw * 0.6, -TO, 2 * s, TO * 0.45);
      g.fillStyle = C('#d0c070'); g.fillRect(hw * 0.6, -TO * 0.6, 1.6 * s, 1.6 * s);
      if (!flat) { g.fillStyle = Y.lighten(st.pants, 0.2); g.fillRect(hw * 0.1, -TO * 0.45, hw * 0.6, 0.8 * s); }
      g.restore();
    } else if (T === 'track') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C('#ffffff'); g.fillRect(-0.6 * s, -TO, 1.2 * s, TO);
      g.fillStyle = C(Y.shade(st.shirt, 0.8)); g.fillRect(hw * 0.2, -TO + 1, 1 * s, TO * 0.7);
      g.restore();
    } else if (T === 'flannel') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C('#1a1a1a'); g.globalAlpha *= 0.45;
      for (let i = -1; i < 3; i++) g.fillRect(-hw + i * 4 * s, -TO, 1.2 * s, TO);
      for (let j = 1; j < 5; j++) g.fillRect(-hw, -j * 4 * s, hw * 2, 1.2 * s);
      g.globalAlpha /= 0.45;
      g.fillStyle = C(st.inner || '#f2f2f2'); g.fillRect(hw * 0.3, -TO + 2 * s, hw * 0.5, TO - 3 * s);
      if (st.innerLogo) { g.fillStyle = C(st.innerLogo); g.fillRect(hw * 0.35, -TO * 0.65, hw * 0.4, 2 * s); }
      g.restore();
    } else if (T === 'leathervest') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.skin); g.fillRect(hw * 0.25, -TO + 2 * s, hw * 0.75, TO - 3 * s);
      g.fillStyle = C('#d0d4da');
      for (let j = 0; j < 4; j++) g.fillRect(-hw * 0.6, -TO + 3 * s + j * 3.5 * s, 1.2, 1.2);
      g.restore();
    } else if (T === 'furcoat') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.coat); g.fillRect(-hw * 1.05, -TO, hw * 1.55, TO + 2 * s);
      if (!flat) { g.fillStyle = Y.shade(st.coat, 0.8); for (let j = 0; j < 4; j++) g.fillRect(-hw * 0.9 + j * hw * 0.35, -TO * 0.7, 0.8 * s, TO * 0.65); }
      g.fillStyle = C(st.inner || '#601010'); g.fillRect(hw * 0.5, -TO + 2 * s, hw * 0.55, TO - 2 * s);
      g.restore();
      const fc = C(st.fur || '#d8c0a0');
      for (let i = 0; i < 6; i++) circ(g, sx - 5 * s + i * 2.2 * s + nx * 2, sy + 1.5 * s + Math.sin(i * 2) * 1.2, 2.6 * s, fc);
      if (!flat) for (let i = 0; i < 6; i++) circ(g, sx - 5.4 * s + i * 2.2 * s + nx * 2, sy + 0.8 * s + Math.sin(i * 2) * 1.2, 1 * s, Y.lighten(st.fur || '#d8c0a0', 0.3));
      if (st.chain) { g.strokeStyle = C('#ffd040'); g.lineWidth = 1.6; g.beginPath(); g.arc(sx + nx * 3, sy + 4 * s, 4.5 * s, 0.1, 2.0); g.stroke(); }
    } else if (T === 'tank') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.skin); g.fillRect(-hw * 0.2, -TO - 1, hw * 1.0, 3 * s);
      if (st.logo) { g.fillStyle = C(st.logo); g.fillRect(hw * 0.0, -TO * 0.6, hw * 0.8, 3 * s); }
      g.restore();
    } else if (T === 'apron') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.coat || '#f4f4f0'); g.fillRect(-hw * 0.5, -TO * 0.75, hw * 1.55, TO * 0.75 + 12 * s);
      if (st.stains !== false) {
        g.fillStyle = C(st.stains || '#a01818'); g.globalAlpha *= 0.7;
        g.fillRect(hw * 0.3, -TO * 0.3, 2 * s, 1.5 * s); g.fillRect(-hw * 0.1, -TO * 0.1, 1.4 * s, 2 * s); g.fillRect(hw * 0.6, 4 * s, 2 * s, 1.2 * s);
        g.globalAlpha /= 0.7;
      }
      g.fillStyle = C('#d8d8d0'); g.fillRect(-hw * 0.5, -TO * 0.78, hw * 1.55, 1 * s);
      g.restore();
    } else if (T === 'striped') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.stripe || '#ffffff');
      for (let j = 1; j < 6; j++) g.fillRect(-hw, -j * 3 * s, hw * 2, 1.2 * s);
      g.restore();
    }
    // towel front flap over the shoulder
    if (st.towel && !o.noTowel) {
      const fs = sway * 1.2;
      poly(g, [sx - 2 * s, sy - 1.5 * s, sx + 3.5 * s, sy - 0.5 * s, sx + 3 * s - fs, sy + 8 * s, sx - 0.5 * s - fs, sy + 7 * s], C('#ffcc1a'));
      if (!flat) { g.fillStyle = '#fff0a0'; g.fillRect(sx + 1.6 * s - fs * 0.5, sy, 0.9 * s, 6 * s); g.fillStyle = '#c99a00'; g.fillRect(sx - 0.5 * s - fs, sy + 5.5 * s, 3.4 * s, 0.9 * s); }
    }
    // belt + buckle
    g.save(); g.translate(hx, hy); g.rotate(p.lean);
    if (T !== 'furcoat' && T !== 'overalls' && T !== 'longcoat' && T !== 'apron') {
      g.fillStyle = C(st.belt || '#1a1410'); g.fillRect(-hw, -2.2 * s, hw * 2, 2.4 * s);
      if (!flat) { g.fillStyle = st.buckle || '#c8b070'; g.fillRect(hw * 0.45, -2.2 * s, 2.2 * s, 2.4 * s); g.fillStyle = Y.shade(st.belt || '#1a1410', 0.5); g.fillRect(hw * 0.7, -1.6 * s, 0.9 * s, 1.2 * s); }
    }
    g.restore();

    // --- neck + head ---
    const ha = p.lean + p.head;
    const ncx = sx + Math.sin(p.lean) * 2 * s, ncy = sy - Math.cos(p.lean) * 2 * s;
    limb(g, sx, sy + 1, p.lean + Math.PI, 3 * s, 4 * s * Math.min(1.5, b), C(st.skin), true);
    if (!flat) { g.fillStyle = Y.shade(st.skin, 0.72); g.globalAlpha *= 0.6; circ(g, sx - nx * 1 * s, sy - 0.5 * s, 1.6 * s * Math.min(1.5, b), Y.shade(st.skin, 0.72)); g.globalAlpha /= 0.6; }
    g.save();
    g.translate(ncx + Math.sin(ha) * R * 0.95 + nx * 0.8, ncy - Math.cos(ha) * R * 0.95);
    g.rotate(p.head + p.lean * 0.5);
    mark(g, 'head', 0, 0);
    drawHead(g, st, s, C, R, o, flat);
    g.restore();

    // --- front arm (with weapon) ---
    arm(p.ra1, p.ra2, false, o.weapon);

    g.restore();
    return PTS;
  }

  // ------------------------------------------------------------------ outlined compositing
  // Each figure is rendered to a scratch canvas, then a dark silhouette is stamped at
  // 1px offsets underneath it to give the crisp sprite outline.
  const SCW = 260, SCH = 250, AX = 130, AY = 200;
  let S1 = null, S1g, S2, S2g;
  Y.OUTLINE = '#100a0c';
  Y.figOutline = true;
  Y.drawFigure = function (g, st, p, x, y, face, o) {
    o = o || {};
    if (!Y.figOutline || o.noOutline) return drawRaw(g, st, p, x, y, face, o);
    if (!S1) {
      S1 = Y.mkCanvas(SCW, SCH); S1g = S1.getContext('2d');
      S2 = Y.mkCanvas(SCW, SCH); S2g = S2.getContext('2d');
    }
    const alpha = o.alpha;
    S1g.setTransform(1, 0, 0, 1, 0, 0); S1g.globalAlpha = 1; S1g.clearRect(0, 0, SCW, SCH);
    o.alpha = null;
    const pts = drawRaw(S1g, st, p, AX, AY, face, o);
    o.alpha = alpha;
    S2g.globalCompositeOperation = 'copy'; S2g.drawImage(S1, 0, 0);
    S2g.globalCompositeOperation = 'source-in'; S2g.fillStyle = o.outline || Y.OUTLINE; S2g.fillRect(0, 0, SCW, SCH);
    S2g.globalCompositeOperation = 'source-over';
    const dx = Math.round(x) - AX, dy = Math.round(y) - AY;
    const ga = g.globalAlpha;
    if (alpha != null) g.globalAlpha = ga * alpha;
    g.drawImage(S2, dx - 1, dy); g.drawImage(S2, dx + 1, dy);
    g.drawImage(S2, dx, dy - 1); g.drawImage(S2, dx, dy + 1);
    g.drawImage(S1, dx, dy);
    g.globalAlpha = ga;
    return pts;
  };
})(window.Y);
