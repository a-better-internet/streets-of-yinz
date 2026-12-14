'use strict';
// Procedural character renderer. Every fighter is a jointed figure drawn from a
// "style" (palette, clothes, hair, hats...) and a "pose" (joint angles).
// Angle convention: 0 = pointing straight down, +PI/2 = forward (facing dir), PI = up.
(function (Y) {
  const BASE = {
    lean: 0.08, bob: 0, head: 0, rot: 0,
    la1: 0.55, la2: 1.9, ra1: 0.35, ra2: 2.25,
    ll1: -0.2, ll2: -0.12, rl1: 0.24, rl2: 0.1,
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
    whistle: P({ ra1: 1.8, ra2: 3.0, la1: 0.4, la2: 0.7, lean: -0.1, head: -0.15 }),
  };
  Y.POSES = POSES;

  Y.walkPose = function (ph, amp, lean) {
    amp = amp || 0.45;
    const s = Math.sin(ph);
    const kb = (x) => 0.45 * (0.5 + 0.5 * Math.sin(x));
    return P({
      lean: lean == null ? 0.1 : lean,
      rl1: amp * s, rl2: amp * s - kb(ph - 1.3) * (amp / 0.45),
      ll1: -amp * s, ll2: -amp * s - kb(ph + Math.PI - 1.3) * (amp / 0.45),
      ra1: 0.35 - amp * 0.7 * s, ra2: 1.7 - amp * 0.5 * s,
      la1: 0.45 + amp * 0.7 * s, la2: 1.7 + amp * 0.5 * s,
    });
  };
  Y.lerpPose = function (a, b, t) {
    const o = {};
    for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
    return o;
  };
  Y.copyPose = (p) => Object.assign({}, p);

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
    }
  };

  // ------------------------------------------------------------------ head
  function drawHead(g, st, s, C, R) {
    const H = st.head || {};
    const skin = C(st.skin), skinD = C(Y.shade(st.skin, 0.8));
    const hairC = C(H.hairColor || '#3a2412');
    // hair behind the head
    if (H.hair === 'mullet') {
      poly(g, [-R * 0.9, -R * 0.2, -R * 0.2, 0, -R * 0.4, R * 1.9, -R * 1.25, R * 1.6], hairC);
    } else if (H.hair === 'long') {
      poly(g, [-R * 0.9, -R * 0.5, R * 0.1, -R * 0.2, -R * 0.3, R * 1.6, -R * 1.2, R * 1.4], hairC);
    } else if (H.hair === 'ponytail') {
      ell(g, -R * 1.1, R * 0.1, R * 0.45, R * 0.75, hairC, 0.5);
    } else if (H.hair === 'pomp') {
      ell(g, -R * 0.2, R * 0.6, R * 0.9, R * 0.8, hairC);
    }
    // hood (behind)
    if (st.torso === 'hoodie' && H.hood) ell(g, -R * 0.35, R * 0.35, R * 1.15, R * 1.2, C(st.shirt));
    // neck already drawn; head
    ell(g, 0, 0, R * 0.95, R, skin);
    // jaw / chin
    ell(g, R * 0.35, R * 0.55, R * 0.6, R * 0.45, skin);
    // ear
    ell(g, -R * 0.15, R * 0.1, R * 0.22, R * 0.3, skinD);
    // nose
    ell(g, R * 0.93, R * 0.12, R * 0.26, R * 0.22, skinD);
    // hair top
    switch (H.hair) {
      case 'mullet': case 'buzz': case 'long': case 'ponytail':
        g.fillStyle = hairC; g.beginPath(); g.arc(0, 0, R, Math.PI * 0.95, Math.PI * 1.95); g.fill();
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
          poly(g, [x - R * 0.2, -R * 0.75, x + R * 0.2, -R * 0.8, x - R * 0.1 - R * 0.15, -R * 1.9 + Math.abs(i - 2) * R * 0.15], hairC);
        }
        break;
      case 'bald':
        g.fillStyle = C('#ffffff'); g.globalAlpha *= 0.3; g.fillRect(-R * 0.2, -R * 0.85, R * 0.5, R * 0.2); g.globalAlpha /= 0.3;
        break;
      case 'combover':
        g.fillStyle = hairC; g.fillRect(-R * 0.6, -R * 0.95, R * 1.2, R * 0.2); g.fillRect(-R * 0.95, -R * 0.4, R * 0.35, R * 0.6);
        break;
    }
    // eyes / brows
    const eye = C(H.eye || '#1a1010');
    if (H.shades) {
      g.fillStyle = C('#111111'); g.fillRect(R * 0.15, -R * 0.32, R * 0.85, R * 0.38);
      g.fillStyle = C('#6a7aa0'); g.fillRect(R * 0.45, -R * 0.28, R * 0.25, R * 0.1);
    } else {
      g.fillStyle = eye; g.fillRect(R * 0.42, -R * 0.28, R * 0.24, R * 0.32);
      g.fillStyle = C(H.browColor || H.hairColor || '#2a1a10');
      g.save(); g.translate(R * 0.52, -R * 0.42); g.rotate(H.calm ? 0 : 0.35); g.fillRect(-R * 0.3, -R * 0.08, R * 0.6, R * 0.16); g.restore();
      if (H.glasses) {
        g.strokeStyle = C('#d0d0e0'); g.lineWidth = Math.max(0.8, R * 0.12);
        g.strokeRect(R * 0.25, -R * 0.42, R * 0.6, R * 0.5);
      }
    }
    if (H.lipstick) { g.fillStyle = C('#c0204a'); g.fillRect(R * 0.62, R * 0.5, R * 0.3, R * 0.14); }
    // facial hair
    if (H.beard) {
      g.fillStyle = C(H.beardColor || H.hairColor || '#3a2412');
      g.beginPath(); g.arc(R * 0.25, R * 0.25, R * 0.82, -0.25, Math.PI * 0.95); g.fill();
    }
    if (H.stache) {
      g.fillStyle = C(H.stacheColor || H.hairColor || '#3a2412');
      g.fillRect(R * 0.35, R * 0.3, R * 0.78, R * 0.3);
      g.fillRect(R * 0.32, R * 0.4, R * 0.22, R * 0.45);
    }
    if (H.stubble) { g.fillStyle = C('#000000'); g.globalAlpha *= 0.18; g.beginPath(); g.arc(R * 0.3, R * 0.3, R * 0.75, -0.1, Math.PI * 0.9); g.fill(); g.globalAlpha /= 0.18; }
    if (H.cigar) {
      g.fillStyle = C('#5a3418'); g.fillRect(R * 0.8, R * 0.45, R * 0.9, R * 0.22);
      g.fillStyle = C('#ff6020'); g.fillRect(R * 1.65, R * 0.45, R * 0.18, R * 0.22);
    }
    // hats
    switch (H.hat) {
      case 'toboggan': { // the classic black & gold stocking cap
        const a = C(H.hatColor || '#111111'), b = C(H.hatColor2 || '#ffb612');
        g.fillStyle = a; g.beginPath(); g.arc(0, -R * 0.1, R * 1.05, Math.PI * 0.98, Math.PI * 2.02); g.fill();
        g.fillStyle = b; g.fillRect(-R * 1.05, -R * 0.62, R * 2.1, R * 0.3);
        g.fillStyle = a; g.fillRect(-R * 1.08, -R * 0.32, R * 2.16, R * 0.34);
        circ(g, -R * 0.1, -R * 1.25, R * 0.38, b);
        break;
      }
      case 'cap': // ball cap, bill forward (or back)
        g.fillStyle = C(H.hatColor || '#222222');
        g.beginPath(); g.arc(0, -R * 0.15, R * 1.0, Math.PI, Math.PI * 2); g.fill();
        if (H.backwards) g.fillRect(-R * 1.6, -R * 0.35, R * 0.8, R * 0.22);
        else g.fillRect(R * 0.5, -R * 0.35, R * 1.0, R * 0.24);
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
    }
  }
  Y.drawHeadOnly = function (g, st, x, y, R) {
    g.save(); g.translate(x, y); drawHead(g, st, 1, (c) => c, R); g.restore();
  };

  // ------------------------------------------------------------------ figure
  Y.drawFigure = function (g, st, p, x, y, face, o) {
    o = o || {};
    const s = (st.scale || 1) * Y.FIG, b = st.bulk || 1;
    const TH = 12 * s, SH = 12 * s, TO = 16.5 * s * (st.torsoLen || 1), UA = 9.5 * s * (st.armLen || 1), FA = 9 * s * (st.armLen || 1);
    const R = 5.6 * s * (st.headScale || 1);
    const fl = o.flash;
    const C = fl ? () => fl : (c) => c;
    const D = fl ? () => fl : (c) => Y.shade(c, 0.72);

    g.save();
    g.translate(Math.round(x), Math.round(y));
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
      const [kx, ky] = seg(g, hx + ox, hy, a1, TH, legW, col(pants));
      const shinCol = st.shorts ? st.skin : pants;
      const [fx, fy] = seg(g, kx, ky, a2, SH, shinW, col(shinCol));
      if (st.shorts) { g.fillStyle = col(pants); g.beginPath(); g.arc(kx, ky, legW * 0.55, 0, 7); g.fill(); }
      // shoe
      g.save(); g.translate(fx, fy); g.rotate(-(a2) * 0.5);
      g.fillStyle = col(shoes); g.fillRect(-2.2 * s, -2.4 * s, 7.4 * s, 3.6 * s);
      if (st.shoeSole) { g.fillStyle = col(st.shoeSole); g.fillRect(-2.2 * s, 0.6 * s, 7.4 * s, 1.1 * s); }
      g.restore();
    }
    function arm(a1, a2, back, weapon) {
      const col = back ? D : C;
      const ox = back ? -1.5 * s : 1.0 * s;
      const [ex, ey] = seg(g, sx + ox, sy + 2 * s, a1, UA, armW, col(sleeveU));
      if (st.sleeveStripe && st.sleeves !== 'none') {
        const t = 0.72; seg(g, sx + ox + Math.sin(a1) * UA * t, sy + 2 * s + Math.cos(a1) * UA * t, a1, UA * 0.18, armW, col(st.sleeveStripe));
      }
      const [wx, wy] = seg(g, ex, ey, a2, FA, foreW, col(sleeveF));
      if (st.tattoo && !back) seg(g, ex + Math.sin(a2) * 2, ey + Math.cos(a2) * 2, a2, 4 * s, 2, col(st.tattoo));
      if (weapon) {
        g.save(); g.translate(wx, wy); g.rotate(-a2);
        Y.drawWeaponShape(g, weapon, back ? D : C);
        g.restore();
      }
      circ(g, wx, wy, 2.6 * s * Math.min(1.3, b), col(st.gloves || st.skin));
      if (st.rings && !back) { g.fillStyle = C('#ffd040'); g.fillRect(wx - 1, wy - 1, 2, 2); }
    }

    // --- towel (draped over the back shoulder) ---
    if (st.towel && !o.noTowel) {
      const fl2 = Math.sin((o.time || 0) * 0.25) * 2;
      const tx = sx - 1 * s, ty = sy;
      poly(g, [tx + 2 * s, ty - 1.5 * s, tx - 4 * s, ty - 1, tx - 7.5 * s - fl2, ty + 18 * s, tx - 1.5 * s - fl2, ty + 19 * s], C('#ffcc1a'));
      g.fillStyle = C('#c99a00'); g.fillRect(tx - 7 * s - fl2, ty + 15 * s, 5.5 * s, 1.3 * s);
      g.fillStyle = C('#ffe680'); g.fillRect(tx - 2.5 * s, ty, 1.2 * s, 10 * s);
    }
    // coat tail (behind legs)
    if (st.torso === 'furcoat' || st.torso === 'longcoat') {
      const cc = st.torso === 'furcoat' ? st.coat : st.shirt;
      poly(g, [hx - 6.5 * s * b, hy - 4, hx + 6.5 * s * b, hy - 4, hx + 7.5 * s * b, hy + 12 * s, hx - 8 * s * b, hy + 12 * s], D(cc));
    }

    arm(p.la1, p.la2, true, o.weapon2);
    leg(p.ll1, p.ll2, true);
    leg(p.rl1, p.rl2, false);

    // --- torso ---
    const hw = 5.2 * s * b, sw = 6.4 * s * b;
    const shirt = C(st.shirt);
    poly(g, [hx - nx * hw, hy - ny * hw, hx + nx * hw, hy + ny * hw, sx + nx * sw, sy + ny * sw, sx - nx * sw, sy - ny * sw], shirt);
    // shoulders round
    circ(g, sx, sy + 2 * s, Math.min(sw * 0.85, 6.2 * s), shirt);
    const mx = (hx + sx) / 2, my = (hy + sy) / 2;
    if (st.belly) ell(g, mx + nx * hw * 0.75, my + ny * hw * 0.75 + 2 * s, st.belly * 4.5 * s, st.belly * 5.5 * s, C(st.bellyColor || st.shirt), p.lean);

    const T = st.torso;
    if (T === 'jersey') {
      // gold collar + number-ish stripes
      g.fillStyle = C(st.trim); g.save(); g.translate(sx, sy); g.rotate(p.lean);
      g.fillRect(-2 * s, -0.5 * s, 6 * s, 1.6 * s);
      g.fillRect(-sw * 0.4, 9 * s, sw * 1.2, 1.3 * s);
      g.restore();
    } else if (T === 'hoodie') {
      g.save(); g.translate(mx, my); g.rotate(p.lean);
      g.fillStyle = C(Y.shade(st.shirt, 0.82)); g.fillRect(-1 * s, 0, hw * 1.2, 5 * s);
      g.fillStyle = C('#e8e8e8'); g.fillRect(hw * 0.5, -8 * s, 0.9 * s, 5 * s); g.fillRect(hw * 0.8, -8 * s, 0.9 * s, 4 * s);
      g.restore();
    } else if (T === 'jacket' || T === 'leather') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.inner || '#f0f0f0'); g.fillRect(hw * 0.25, -TO + 2 * s, hw * 0.7, TO - 3 * s);
      g.restore();
      if (st.chain) { g.strokeStyle = C('#ffd040'); g.lineWidth = 1.2; g.beginPath(); g.arc(sx + nx * 2, sy + 3 * s, 3.5 * s, 0.2, 2.2); g.stroke(); }
    } else if (T === 'vest') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.vest || '#ff7a10'); g.fillRect(-hw * 0.95, -TO + 1, hw * 1.95, TO - 1);
      g.fillStyle = C('#e8f040'); g.fillRect(-hw * 0.95, -TO * 0.55, hw * 1.95, 1.6 * s); g.fillRect(-hw * 0.95, -TO * 0.25, hw * 1.95, 1.6 * s);
      g.restore();
    } else if (T === 'overalls') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.pants); g.fillRect(-hw * 0.6, -TO * 0.6, hw * 1.7, TO * 0.62);
      g.fillRect(-hw * 0.5, -TO, 2 * s, TO * 0.45); g.fillRect(hw * 0.6, -TO, 2 * s, TO * 0.45);
      g.fillStyle = C('#d0c070'); g.fillRect(hw * 0.6, -TO * 0.6, 1.6 * s, 1.6 * s);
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
      g.fillStyle = C('#f2f2f2'); g.fillRect(hw * 0.3, -TO + 2 * s, hw * 0.5, TO - 3 * s);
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
      g.fillStyle = C(st.inner || '#601010'); g.fillRect(hw * 0.5, -TO + 2 * s, hw * 0.55, TO - 2 * s);
      g.restore();
      // fur collar
      const fc = C(st.fur || '#d8c0a0');
      for (let i = 0; i < 6; i++) circ(g, sx - 5 * s + i * 2.2 * s + nx * 2, sy + 1.5 * s + Math.sin(i * 2) * 1.2, 2.6 * s, fc);
      if (st.chain) { g.strokeStyle = C('#ffd040'); g.lineWidth = 1.6; g.beginPath(); g.arc(sx + nx * 3, sy + 4 * s, 4.5 * s, 0.1, 2.0); g.stroke(); }
    } else if (T === 'tank') {
      g.save(); g.translate(hx, hy); g.rotate(p.lean);
      g.fillStyle = C(st.skin); g.fillRect(-hw * 0.2, -TO - 1, hw * 1.0, 3 * s);
      g.restore();
    }
    // towel front flap over the shoulder
    if (st.towel && !o.noTowel) poly(g, [sx - 2 * s, sy - 1.5 * s, sx + 3.5 * s, sy - 0.5 * s, sx + 3 * s, sy + 8 * s, sx - 0.5 * s, sy + 7 * s], C('#ffcc1a'));
    // belt
    g.save(); g.translate(hx, hy); g.rotate(p.lean);
    if (T !== 'furcoat' && T !== 'overalls' && T !== 'longcoat') { g.fillStyle = C(st.belt || '#1a1410'); g.fillRect(-hw, -2.2 * s, hw * 2, 2.4 * s); }
    g.restore();

    // --- head ---
    const ha = p.lean + p.head;
    const ncx = sx + Math.sin(p.lean) * 2 * s, ncy = sy - Math.cos(p.lean) * 2 * s;
    seg(g, sx, sy + 1, p.lean, -3 * s, 4 * s * Math.min(1.5, b), C(st.skin));
    g.save();
    g.translate(ncx + Math.sin(ha) * R * 0.95 + nx * 0.8, ncy - Math.cos(ha) * R * 0.95);
    g.rotate(p.head + p.lean * 0.5);
    drawHead(g, st, s, C, R);
    g.restore();

    // --- front arm (with weapon) ---
    arm(p.ra1, p.ra2, false, o.weapon);

    g.restore();
  };
})(window.Y);
