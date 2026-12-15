'use strict';
// All sound is synthesized with WebAudio — no audio files needed.
(function (Y) {
  const A = {
    ctx: null, master: null, sfxGain: null, musGain: null, noise: null,
    muted: false, track: null, step: 0, nextT: 0, timer: null, wanted: null,
  };

  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    A.ctx = new AC();
    A.master = A.ctx.createGain(); A.master.gain.value = A.muted ? 0 : 0.8; A.master.connect(A.ctx.destination);
    A.sfxGain = A.ctx.createGain(); A.sfxGain.gain.value = 0.7; A.sfxGain.connect(A.master);
    A.musFilt = A.ctx.createBiquadFilter(); A.musFilt.type = 'lowpass'; A.musFilt.frequency.value = A.muffled ? 420 : 20000; A.musFilt.Q.value = 0.7;
    A.musFilt.connect(A.master);
    A.musGain = A.ctx.createGain(); A.musGain.gain.value = A.muffled ? 0.2 : 0.32; A.musGain.connect(A.musFilt);
    const len = A.ctx.sampleRate;
    A.noise = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    const d = A.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    if (A.wanted) A.music(A.wanted, true);
  };

  // Muffle the music, as if it's coming through a wall (outside the bar). 'instant'
  // snaps; otherwise it opens up over 'secs' seconds (the door swinging open).
  A.muffle = function (on, instant, secs) {
    A.muffled = !!on;
    if (!A.ctx || !A.musFilt) return;
    const t = A.ctx.currentTime, f = on ? 420 : 20000, gv = on ? 0.2 : 0.32;
    A.musFilt.frequency.cancelScheduledValues(t); A.musGain.gain.cancelScheduledValues(t);
    if (instant) { A.musFilt.frequency.setValueAtTime(f, t); A.musGain.gain.setValueAtTime(gv, t); return; }
    A.musFilt.frequency.setValueAtTime(A.musFilt.frequency.value, t);
    A.musFilt.frequency.exponentialRampToValueAtTime(f, t + (secs || 1));
    A.musGain.gain.setValueAtTime(A.musGain.gain.value, t);
    A.musGain.gain.linearRampToValueAtTime(gv, t + (secs || 1));
  };

  A.toggleMute = function () {
    A.muted = !A.muted;
    if (A.master) A.master.gain.value = A.muted ? 0 : 0.8;
  };

  function tone(f, dur, type, vol, f2, when, dest) {
    const c = A.ctx, t = when || c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(dest || A.sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, ftype, freq, when, dest, q) {
    const c = A.ctx, t = when || c.currentTime;
    const s = c.createBufferSource(); s.buffer = A.noise;
    const f = c.createBiquadFilter(); f.type = ftype || 'lowpass'; f.frequency.value = freq || 2000; f.Q.value = q || 0.8;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || A.sfxGain);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  const SFX = {
    engine() { tone(55, 1.3, 'sawtooth', 0.2, 150); noise(1.1, 0.22, 'lowpass', 420); },
    punch() { noise(0.07, 0.6, 'lowpass', 1800); tone(150, 0.08, 'square', 0.25, 60); },
    hit() { noise(0.14, 0.8, 'lowpass', 1300); tone(110, 0.16, 'square', 0.35, 40); },
    whoosh() { noise(0.09, 0.18, 'bandpass', 1400, 0, 0, 1.2); },
    jump() { tone(260, 0.1, 'square', 0.08, 520); },
    land() { noise(0.06, 0.25, 'lowpass', 500); },
    thud() { tone(80, 0.25, 'sine', 0.6, 35); noise(0.18, 0.5, 'lowpass', 400); },
    pickup() { const t = A.ctx.currentTime; tone(660, 0.07, 'square', 0.12, 0, t); tone(990, 0.1, 'square', 0.12, 0, t + 0.07); },
    food() { const t = A.ctx.currentTime; [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.1, 'square', 0.1, 0, t + i * 0.06)); },
    oneup() { const t = A.ctx.currentTime; [523, 784, 659, 1046, 1318].forEach((f, i) => tone(f, 0.12, 'square', 0.12, 0, t + i * 0.08)); },
    glass() { noise(0.3, 0.5, 'highpass', 3500); tone(2200, 0.12, 'triangle', 0.15, 1800); tone(3100, 0.18, 'triangle', 0.1, 2600); },
    bong() { tone(230, 0.6, 'triangle', 0.5, 220); tone(345, 0.45, 'sine', 0.3, 340); noise(0.05, 0.3, 'bandpass', 2500); },
    clang() { tone(520, 0.25, 'square', 0.15, 480); tone(780, 0.3, 'triangle', 0.2, 760); noise(0.08, 0.4, 'highpass', 2500); },
    thwack() { noise(0.1, 0.7, 'bandpass', 900); tone(180, 0.1, 'square', 0.25, 90); },
    crash() { noise(0.35, 0.8, 'lowpass', 2500); tone(140, 0.3, 'sawtooth', 0.25, 50); tone(600, 0.2, 'square', 0.1, 300); },
    slash() { noise(0.12, 0.35, 'highpass', 3000); tone(1400, 0.08, 'sawtooth', 0.06, 700); },
    break() { noise(0.25, 0.7, 'bandpass', 700); tone(120, 0.15, 'square', 0.2, 50); },
    spin() { tone(300, 0.4, 'sawtooth', 0.12, 900); noise(0.4, 0.2, 'bandpass', 1500); },
    special() { const t = A.ctx.currentTime; [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'square', 0.14, 0, t + i * 0.07)); },
    die() { tone(440, 0.8, 'square', 0.2, 80); },
    select() { tone(880, 0.06, 'square', 0.12); },
    go() { const t = A.ctx.currentTime; tone(880, 0.09, 'square', 0.12, 0, t); tone(880, 0.12, 'square', 0.12, 0, t + 0.14); },
    roar() { tone(90, 0.8, 'sawtooth', 0.35, 55); noise(0.8, 0.4, 'lowpass', 600); },
    quake() { noise(0.6, 0.9, 'lowpass', 250); tone(55, 0.6, 'sine', 0.6, 30); },
    throw() { noise(0.1, 0.2, 'bandpass', 1800, 0, 0, 1.5); tone(400, 0.08, 'square', 0.05, 200); },
    hurt() { tone(300, 0.12, 'square', 0.15, 150); },
    stomp() { tone(60, 0.18, 'sine', 0.5, 30); },
    tick() { tone(1200, 0.03, 'square', 0.06); },
    door() { tone(170, 0.45, 'sawtooth', 0.05, 240); tone(120, 0.3, 'triangle', 0.08, 150); noise(0.12, 0.35, 'lowpass', 500); },
  };

  A.sfx = function (name) {
    if (!A.ctx || A.muted) return;
    const f = SFX[name];
    if (f) try { f(); } catch (e) { /* ignore */ }
  };

  // ---------------------------------------------------------------- music
  // Original tunes. Arrays are 16th-note steps: midi note, 0 = rest, -1 = hold.
  const AM = [57, 60, 64], FM = [53, 57, 60], GM = [55, 59, 62], DM = [50, 53, 57], BB = [46, 50, 53], CM = [48, 52, 55];
  const TRACKS = {
    stage: {
      bpm: 128,
      bass: [
        33, 0, 33, 45, 0, 33, 43, 0, 33, 0, 33, 45, 0, 40, 43, 45,
        33, 0, 33, 45, 0, 33, 43, 0, 33, 0, 36, 0, 38, 0, 40, 0,
        29, 0, 29, 41, 0, 29, 40, 0, 29, 0, 29, 41, 0, 36, 38, 41,
        31, 0, 31, 43, 0, 31, 38, 0, 31, 0, 35, 0, 38, 0, 43, 0,
      ],
      lead: [
        69, -1, 72, -1, 76, -1, 74, 72, 0, 69, -1, -1, 67, 69, -1, -1,
        69, -1, 72, -1, 76, -1, 79, -1, 77, 76, 74, -1, 72, -1, -1, -1,
        65, -1, 69, -1, 72, -1, 74, 72, 0, 69, -1, -1, 72, 74, -1, -1,
        74, -1, 76, -1, 79, -1, 77, 76, 74, -1, 71, -1, 74, -1, -1, -1,
      ],
      chords: [AM, AM, FM, GM],
      drums: 'k.h.s.h.k.kks.hhk.h.s.h.k.k.s.sh',
    },
    boss: {
      bpm: 152,
      bass: [
        38, 38, 50, 38, 38, 50, 38, 48, 38, 38, 50, 38, 41, 43, 45, 48,
        34, 34, 46, 34, 34, 46, 34, 45, 36, 36, 48, 36, 40, 43, 45, 48,
        38, 38, 50, 38, 38, 50, 38, 48, 38, 38, 50, 38, 41, 43, 45, 48,
        34, 34, 46, 34, 36, 36, 48, 36, 37, 37, 49, 37, 40, 43, 45, 49,
      ],
      lead: [
        74, -1, -1, 77, -1, -1, 76, -1, 74, -1, 72, -1, 69, -1, -1, -1,
        70, -1, -1, 74, -1, -1, 72, -1, 70, -1, 69, -1, 67, -1, 69, -1,
        74, -1, -1, 77, -1, -1, 81, -1, 79, -1, 77, -1, 76, -1, 77, -1,
        82, -1, 81, -1, 79, -1, 77, -1, 76, -1, 74, -1, 73, -1, -1, -1,
      ],
      chords: [DM, BB, DM, BB],
      drums: 'k.hkskh.k.hkskhsk.hkskh.kkhkssss',
    },
    // Stage 2: a bouncy market polka in F
    strip: {
      bpm: 140,
      bass: [
        41, 0, 0, 0, 36, 0, 0, 0, 41, 0, 0, 0, 36, 0, 0, 0,
        36, 0, 0, 0, 43, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0,
        34, 0, 0, 0, 41, 0, 0, 0, 34, 0, 0, 0, 41, 0, 0, 0,
        36, 0, 0, 0, 43, 0, 0, 0, 41, 0, 40, 0, 38, 0, 36, 0,
      ],
      lead: [
        72, -1, 69, -1, 72, -1, 77, -1, 76, -1, 74, -1, 72, -1, -1, -1,
        70, -1, 67, -1, 70, -1, 76, -1, 74, -1, 72, -1, 70, -1, -1, -1,
        69, -1, 70, -1, 72, -1, 74, -1, 74, -1, 72, -1, 70, -1, 69, -1,
        67, -1, 69, -1, 70, -1, 72, -1, 77, -1, -1, -1, 0, 0, 0, 0,
      ],
      chords: [[53, 57, 60], [48, 52, 55], [50, 53, 58], [48, 52, 55]],
      drums: 'k.h.s.h.k.h.s.h.',
    },
    // Stage 3: driving 80s synth rock in E minor
    bar: {
      bpm: 118,
      bass: [
        40, 0, 40, 0, 40, 0, 40, 0, 40, 0, 40, 0, 40, 0, 52, 0,
        36, 0, 36, 0, 36, 0, 36, 0, 36, 0, 36, 0, 36, 0, 48, 0,
        43, 0, 43, 0, 43, 0, 43, 0, 43, 0, 43, 0, 43, 0, 55, 0,
        38, 0, 38, 0, 38, 0, 38, 0, 38, 0, 38, 0, 42, 0, 45, 0,
      ],
      lead: [
        76, -1, -1, 79, -1, -1, 78, -1, 76, -1, 74, -1, 71, -1, -1, -1,
        72, -1, -1, 76, -1, -1, 74, -1, 72, -1, 71, -1, 67, -1, -1, -1,
        71, -1, 74, -1, 79, -1, -1, -1, 78, -1, 79, -1, 81, -1, 79, -1,
        78, -1, -1, -1, 74, -1, -1, -1, 76, -1, -1, -1, -1, -1, 0, 0,
      ],
      chords: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]],
      drums: 'k...s...k.k.s..hk...s...k.k.s.ss',
    },
    // Stage 4: a quick tarantella in A minor
    bloomfield: {
      bpm: 150,
      bass: [
        45, 0, 0, 52, 0, 0, 45, 0, 0, 52, 0, 0, 45, 0, 52, 0,
        38, 0, 0, 45, 0, 0, 38, 0, 0, 45, 0, 0, 38, 0, 45, 0,
        40, 0, 0, 47, 0, 0, 40, 0, 0, 47, 0, 0, 40, 0, 44, 0,
        45, 0, 0, 52, 0, 0, 45, 0, 0, 52, 0, 0, 40, 0, 44, 0,
      ],
      lead: [
        76, -1, -1, 77, 76, 74, 72, -1, -1, 74, 72, 71, 69, -1, 72, -1,
        74, -1, -1, 77, -1, -1, 81, -1, -1, 77, -1, -1, 74, -1, 77, -1,
        76, -1, -1, 80, -1, -1, 83, -1, -1, 80, -1, -1, 76, -1, 74, -1,
        72, -1, 71, -1, 72, -1, 74, -1, 72, -1, 71, -1, 69, -1, -1, -1,
      ],
      chords: [[57, 60, 64], [57, 62, 65], [56, 59, 64], [57, 60, 64]],
      drums: 'k..h.hs..h.hk..h.hs..h.hk.hs.hs.',
    },
    // Stage 5: slow and spooky, D minor
    cemetery: {
      bpm: 92,
      bass: [
        38, 0, 0, 0, 0, 0, 0, 0, 38, 0, 0, 0, 37, 0, 0, 0,
        34, 0, 0, 0, 0, 0, 0, 0, 34, 0, 0, 0, 33, 0, 0, 0,
        31, 0, 0, 0, 0, 0, 0, 0, 31, 0, 0, 0, 34, 0, 0, 0,
        33, 0, 0, 0, 0, 0, 0, 0, 33, 0, 0, 0, 37, 0, 0, 0,
      ],
      lead: [
        74, -1, -1, -1, 77, -1, -1, -1, 76, -1, -1, -1, 73, -1, -1, -1,
        70, -1, -1, -1, 74, -1, -1, -1, 69, -1, -1, -1, -1, -1, 0, 0,
        67, -1, 70, -1, 74, -1, 79, -1, 77, -1, -1, -1, 74, -1, -1, -1,
        73, -1, -1, -1, 76, -1, 79, -1, 81, -1, -1, -1, -1, -1, 0, 0,
      ],
      chords: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]],
      drums: 'k.......s.......k..k....s.....h.',
    },
    // Final stage: driving rock in E minor
    bridge: {
      bpm: 144,
      bass: [
        40, 0, 40, 0, 52, 0, 40, 0, 40, 0, 52, 0, 40, 0, 50, 0,
        36, 0, 36, 0, 48, 0, 36, 0, 36, 0, 48, 0, 36, 0, 47, 0,
        38, 0, 38, 0, 50, 0, 38, 0, 38, 0, 50, 0, 38, 0, 45, 0,
        35, 0, 35, 0, 47, 0, 35, 0, 35, 0, 47, 0, 42, 0, 47, 0,
      ],
      lead: [
        79, -1, -1, 78, -1, -1, 76, -1, 71, -1, -1, -1, 74, -1, 76, -1,
        72, -1, -1, 71, -1, -1, 69, -1, 67, -1, -1, -1, 72, -1, 71, -1,
        74, -1, -1, 76, -1, -1, 78, -1, 81, -1, -1, -1, 79, -1, 78, -1,
        75, -1, -1, -1, 78, -1, -1, -1, 83, -1, -1, -1, -1, -1, 0, 0,
      ],
      chords: [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 51, 54]],
      drums: 'k.h.s.h.k.k.s.h.k.h.s.h.k.kss.s.',
    },
    // Millvale: a rainy-night minor shuffle.
    millvale: {
      bpm: 128,
      bass: [
        38, 0, 38, 50, 0, 38, 48, 0, 38, 0, 38, 50, 0, 45, 48, 0,
        34, 0, 34, 46, 0, 34, 44, 0, 34, 0, 34, 46, 0, 41, 44, 0,
        36, 0, 36, 48, 0, 36, 46, 0, 36, 0, 36, 48, 0, 43, 46, 0,
        33, 0, 33, 45, 0, 33, 43, 0, 33, 0, 40, 45, 0, 44, 45, 0,
      ],
      lead: [
        74, -1, 77, -1, 81, -1, -1, 79, 77, -1, 76, -1, 74, -1, -1, -1,
        70, -1, 74, -1, 77, -1, -1, 76, 74, -1, 72, -1, 70, -1, 69, -1,
        72, -1, 76, -1, 79, -1, -1, 77, 76, -1, 74, -1, 72, -1, 76, -1,
        73, -1, -1, 76, -1, -1, 81, -1, 79, -1, 76, -1, 73, -1, 0, 0,
      ],
      chords: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]],
      drums: 'k..hs.h.k.khs.h.k..hs.h.k.khs.ss',
    },
    // Sharpsburg: 2 a.m. surf-punk under the expressway.
    sharpsburg: {
      bpm: 152,
      bass: [
        43, 43, 55, 43, 43, 43, 53, 43, 43, 43, 55, 43, 46, 0, 50, 0,
        39, 39, 51, 39, 39, 39, 50, 39, 39, 39, 51, 39, 43, 0, 46, 0,
        41, 41, 53, 41, 41, 41, 51, 41, 41, 41, 53, 41, 45, 0, 48, 0,
        38, 38, 50, 38, 38, 38, 48, 38, 38, 0, 42, 0, 45, 0, 50, 0,
      ],
      lead: [
        79, -1, -1, 82, -1, 79, 77, -1, 74, -1, -1, -1, 77, -1, 79, -1,
        75, -1, -1, 79, -1, 75, 74, -1, 70, -1, -1, -1, 74, -1, 75, -1,
        77, -1, -1, 81, -1, 77, 76, -1, 72, -1, -1, -1, 77, -1, 81, -1,
        78, -1, -1, -1, 81, -1, -1, -1, 86, -1, -1, -1, -1, -1, 0, 0,
      ],
      chords: [[55, 58, 62], [51, 55, 58], [53, 57, 60], [50, 54, 57]],
      drums: 'k.hhs.hhk.kks.hhk.hhs.hhk.kss.ss',
    },
    // Highland Park Reservoir: sunrise, the final march.
    reservoir: {
      bpm: 140,
      bass: [
        36, 0, 48, 0, 36, 0, 48, 0, 36, 0, 48, 0, 43, 0, 48, 0,
        33, 0, 45, 0, 33, 0, 45, 0, 33, 0, 45, 0, 40, 0, 45, 0,
        41, 0, 53, 0, 41, 0, 53, 0, 41, 0, 53, 0, 48, 0, 53, 0,
        43, 0, 55, 0, 43, 0, 55, 0, 43, 0, 50, 0, 47, 0, 50, 0,
      ],
      lead: [
        72, -1, 76, -1, 79, -1, 84, -1, -1, -1, 83, -1, 79, -1, 76, -1,
        81, -1, -1, -1, 79, -1, 76, -1, 72, -1, -1, -1, 76, -1, 79, -1,
        77, -1, 81, -1, 84, -1, -1, -1, 86, -1, 84, -1, 81, -1, 77, -1,
        79, -1, -1, -1, -1, -1, 83, -1, 86, -1, -1, -1, -1, -1, 0, 0,
      ],
      chords: [[48, 52, 55], [45, 48, 52], [53, 57, 60], [55, 59, 62]],
      drums: 'k.h.s.h.k.h.s.hkk.h.s.h.k.h.s.ss',
    },
    // Construction Junction: a hammering work-shift groove.
    junction: {
      bpm: 124,
      bass: [
        40, 0, 40, 52, 0, 40, 50, 52, 40, 0, 47, 0, 50, 0, 52, 0,
        36, 0, 36, 48, 0, 36, 46, 48, 36, 0, 43, 0, 46, 0, 48, 0,
        38, 0, 38, 50, 0, 38, 48, 50, 38, 0, 45, 0, 48, 0, 50, 0,
        35, 0, 35, 47, 0, 35, 45, 47, 35, 0, 42, 0, 45, 0, 47, 0,
      ],
      lead: [
        76, -1, 0, 76, 74, -1, 71, -1, 67, -1, 69, -1, 71, -1, -1, -1,
        72, -1, 0, 72, 71, -1, 67, -1, 64, -1, 67, -1, 72, -1, -1, -1,
        74, -1, 0, 74, 72, -1, 69, -1, 66, -1, 69, -1, 74, -1, 76, -1,
        75, -1, -1, -1, 71, -1, -1, -1, 78, -1, -1, -1, 0, 0, 0, 0,
      ],
      chords: [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 51, 54]],
      drums: 'k.hsk.hsk.hsk.hhk.hsk.hsk.hsksss',
    },
    // Frick Park: a walk in the woods that turns into a chase.
    frick: {
      bpm: 112,
      bass: [
        43, 0, 0, 50, 0, 0, 55, 0, 43, 0, 0, 50, 0, 0, 47, 0,
        40, 0, 0, 47, 0, 0, 52, 0, 40, 0, 0, 47, 0, 0, 43, 0,
        36, 0, 0, 43, 0, 0, 48, 0, 36, 0, 0, 43, 0, 0, 40, 0,
        38, 0, 0, 45, 0, 0, 50, 0, 38, 0, 0, 45, 0, 42, 45, 0,
      ],
      lead: [
        74, -1, -1, 71, -1, -1, 67, -1, 69, -1, 71, -1, 74, -1, -1, -1,
        76, -1, -1, 74, -1, -1, 71, -1, 67, -1, -1, -1, 64, -1, 67, -1,
        72, -1, -1, 71, -1, -1, 69, -1, 67, -1, 64, -1, 67, -1, 72, -1,
        71, -1, -1, -1, 69, -1, -1, -1, 66, -1, 69, -1, 74, -1, 0, 0,
      ],
      chords: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]],
      drums: 'k..h.hs..h.hk..h.hs..h.hk.hhs.hs',
    },
    // Jerry's Records: after-hours disco-funk from the listening station.
    records: {
      bpm: 116,
      bass: [
        33, 0, 45, 0, 33, 45, 0, 43, 33, 0, 45, 0, 40, 43, 45, 0,
        38, 0, 50, 0, 38, 50, 0, 48, 38, 0, 50, 0, 45, 48, 50, 0,
        33, 0, 45, 0, 33, 45, 0, 43, 33, 0, 45, 0, 40, 43, 45, 0,
        31, 0, 43, 0, 31, 43, 0, 41, 31, 0, 43, 0, 38, 40, 43, 45,
      ],
      lead: [
        0, 0, 76, -1, 74, 72, -1, 69, -1, -1, 72, -1, 74, -1, 76, -1,
        78, -1, -1, 74, -1, -1, 69, -1, 71, -1, 72, -1, 74, -1, -1, -1,
        0, 0, 76, -1, 79, -1, 76, 74, -1, 72, -1, 69, 72, -1, 74, -1,
        71, -1, -1, -1, 67, -1, 71, -1, 74, -1, -1, -1, 79, -1, 0, 0,
      ],
      chords: [[57, 60, 64], [50, 54, 57], [57, 60, 64], [55, 59, 62]],
      drums: 'k.hhs.hhk.hhs.hhk.hhs.hhk.hks.ss',
    },
    // Squirrel Hill Tunnel: stop-and-go rush-hour synth, horns on the off-beat.
    tunnel: {
      bpm: 134,
      bass: [
        42, 0, 42, 42, 0, 42, 54, 0, 42, 0, 42, 42, 0, 45, 47, 0,
        38, 0, 38, 38, 0, 38, 50, 0, 38, 0, 38, 38, 0, 42, 45, 0,
        40, 0, 40, 40, 0, 40, 52, 0, 40, 0, 40, 40, 0, 44, 47, 0,
        37, 0, 37, 37, 0, 37, 49, 0, 37, 0, 41, 0, 44, 0, 49, 0,
      ],
      lead: [
        78, -1, -1, 78, -1, -1, 81, -1, 80, -1, 78, -1, 76, -1, -1, -1,
        74, -1, -1, 74, -1, -1, 78, -1, 76, -1, 74, -1, 73, -1, -1, -1,
        76, -1, -1, 76, -1, -1, 80, -1, 83, -1, 81, -1, 80, -1, 76, -1,
        77, -1, -1, -1, 73, -1, -1, -1, 80, -1, -1, -1, -1, -1, 0, 0,
      ],
      chords: [[54, 57, 61], [50, 54, 57], [52, 56, 59], [49, 53, 56]],
      drums: 'k.hhs.hhk.k.s.hhk.hhs.hhk.k.sshs',
    },
    // Cathedral of Learning: night under the stone arches. Pipe-organ arpeggios over a driving bass, D minor.
    cathedral: {
      bpm: 126,
      bass: [
        38, 0, 38, 0, 50, 0, 38, 0, 38, 0, 38, 0, 50, 0, 45, 0,
        34, 0, 34, 0, 46, 0, 34, 0, 34, 0, 34, 0, 46, 0, 41, 0,
        36, 0, 36, 0, 48, 0, 36, 0, 36, 0, 36, 0, 48, 0, 43, 0,
        33, 0, 33, 0, 45, 0, 33, 0, 37, 0, 40, 0, 45, 0, 49, 0,
      ],
      lead: [
        74, 77, 81, 77, 74, 77, 81, 86, 84, -1, 81, -1, 77, -1, 74, -1,
        70, 74, 77, 74, 70, 74, 77, 82, 81, -1, 77, -1, 74, -1, 70, -1,
        72, 76, 79, 76, 72, 76, 79, 84, 82, -1, 79, -1, 76, -1, 72, -1,
        69, 73, 76, 73, 69, 73, 76, 81, 79, -1, 77, -1, 76, -1, 73, -1,
      ],
      chords: [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]],
      drums: 'k...s...k.k.s...k...s...k.k.s.ss',
    },
    // Carrie Furnace: heavy, fast, C minor.
    furnace: {
      bpm: 150,
      bass: [
        36, 36, 0, 36, 48, 0, 36, 0, 36, 36, 0, 36, 46, 0, 43, 0,
        32, 32, 0, 32, 44, 0, 32, 0, 32, 32, 0, 32, 43, 0, 39, 0,
        34, 34, 0, 34, 46, 0, 34, 0, 34, 34, 0, 34, 46, 0, 41, 0,
        31, 31, 0, 31, 43, 0, 31, 0, 31, 0, 35, 0, 38, 0, 43, 0,
      ],
      lead: [
        72, -1, -1, 75, -1, -1, 79, -1, 77, -1, 75, -1, 74, -1, 72, -1,
        68, -1, -1, 72, -1, -1, 75, -1, 74, -1, 72, -1, 68, -1, -1, -1,
        70, -1, -1, 74, -1, -1, 77, -1, 82, -1, -1, -1, 80, -1, 79, -1,
        79, -1, -1, -1, 74, -1, -1, -1, 83, -1, -1, -1, 84, -1, 0, 0,
      ],
      chords: [[48, 51, 55], [44, 48, 51], [46, 50, 53], [43, 47, 50]],
      drums: 'k.k.s.h.k.k.s.hkk.k.s.h.k.kss.ss',
    },
    title: {
      bpm: 104,
      bass: [
        33, 0, 0, 33, 0, 0, 45, 0, 33, 0, 0, 33, 0, 0, 43, 0,
        29, 0, 0, 29, 0, 0, 41, 0, 31, 0, 0, 31, 0, 0, 43, 0,
      ],
      lead: [
        76, -1, -1, -1, 74, -1, 72, -1, 69, -1, -1, -1, -1, -1, 0, 0,
        72, -1, -1, -1, 71, -1, 67, -1, 69, -1, -1, -1, -1, -1, 0, 0,
      ],
      chords: [AM, GM],
      drums: 'k...s...k.k.s...',
    },
  };

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function playStep(tr, i, t) {
    const stepDur = 60 / tr.bpm / 4;
    const b = tr.bass[i % tr.bass.length];
    if (b > 0) {
      tone(mtof(b), stepDur * 1.6, 'triangle', 0.55, 0, t, A.musGain);
      tone(mtof(b), stepDur * 0.9, 'square', 0.08, 0, t, A.musGain);
    }
    const L = tr.lead, li = i % L.length, n = L[li];
    if (n > 0) {
      let len = 1;
      while (L[(li + len) % L.length] === -1 && len < 16) len++;
      tone(mtof(n), stepDur * len * 0.95, 'square', 0.11, 0, t, A.musGain);
      tone(mtof(n) * 1.005, stepDur * len * 0.9, 'triangle', 0.09, 0, t, A.musGain);
    }
    const bar = Math.floor(i / 16) % tr.chords.length;
    if (i % 4 === 2) tr.chords[bar].forEach((m) => tone(mtof(m), stepDur * 0.8, 'square', 0.025, 0, t, A.musGain));
    const d = tr.drums[i % tr.drums.length];
    if (d === 'k') tone(150, 0.12, 'sine', 0.8, 40, t, A.musGain);
    else if (d === 's') { noise(0.12, 0.35, 'bandpass', 1800, t, A.musGain); tone(190, 0.06, 'triangle', 0.25, 0, t, A.musGain); }
    else if (d === 'h') noise(0.03, 0.15, 'highpass', 7000, t, A.musGain);
  }

  function sched() {
    if (!A.ctx || !A.track) return;
    const tr = A.track, dt = 60 / tr.bpm / 4;
    while (A.nextT < A.ctx.currentTime + 0.15) {
      playStep(tr, A.step, A.nextT);
      A.nextT += dt; A.step++;
    }
  }

  A.music = function (name, force) {
    if (A.wanted === name && !force) return;
    A.wanted = name;
    A.stopMusic(true);
    if (!A.ctx || !name) return;
    A.track = TRACKS[name];
    A.step = 0; A.nextT = A.ctx.currentTime + 0.08;
    A.timer = setInterval(sched, 25);
  };
  A.stopMusic = function (keepWanted) {
    if (A.timer) clearInterval(A.timer);
    A.timer = null; A.track = null;
    if (!keepWanted) A.wanted = null;
  };
  A.jingle = function () {
    if (!A.ctx) return;
    A.stopMusic();
    const t = A.ctx.currentTime + 0.05;
    const seq = [[69, 0.15], [72, 0.15], [76, 0.15], [81, 0.45], [79, 0.15], [81, 0.8]];
    let o = 0;
    for (const [m, d] of seq) {
      tone(mtof(m), d * 0.95, 'square', 0.14, 0, t + o, A.musGain);
      tone(mtof(m - 24), d * 0.95, 'triangle', 0.4, 0, t + o, A.musGain);
      o += d;
    }
  };

  Y.Audio = A;
})(window.Y);
