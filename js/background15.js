'use strict';
// Stage 15 — the Cathedral of Learning, inside, at night. STUB: plain placeholder art so the
// stage plays; the Cathedral builder replaces this file. Geometry (CATHEDRAL_GEO) is what
// stage15.js relies on: three areas joined by doors.
//   Commons Room 0..C_END, door at DOOR0 -> Nationality Rooms corridor HALL_X..H_END,
//   door at DOOR1 -> upper floor TOP_X..LEN (Norm's fight).
(function (Y) {
  const W = Y.W, H = Y.H, LEN = 5200;
  const C_END = 1900, DOOR0 = 1780, HALL_X = 2000, H_END = 3500, DOOR1 = 3380, TOP_X = 3600;
  const { R, BASE_Y, makeGrade } = Y.BGU;
  function buildSky() { const c = Y.mkCanvas(W, H), g = c.getContext('2d'); R(g, '#0a0c1a', 0, 0, W, H); return c; }
  function buildNear() {
    const w = LEN + W, c = Y.mkCanvas(w, H), g = c.getContext('2d');
    R(g, '#6a665e', 0, 0, w, BASE_Y); R(g, '#4a4640', 0, BASE_Y, w, H - BASE_Y);
    for (let x = 0; x < w; x += 120) { R(g, '#57534c', x, 0, 14, BASE_Y); }
    for (const [x0, x1] of [[C_END, HALL_X], [H_END, TOP_X]]) R(g, '#07050f', x0, 0, x1 - x0, H);
    for (const dx of [DOOR0, DOOR1]) R(g, '#3a2a1a', dx - 20, BASE_Y - 70, 40, 70);
    return c;
  }
  Y.BG_THEMES = Y.BG_THEMES || {};
  Y.BG_THEMES.cathedral = () => new Y.ParallaxBG({
    sky: buildSky(), layers: [], near: buildNear(),
    grade: makeGrade({ top: 'rgba(40,50,90,0.08)', bottom: 'rgba(0,0,0,0.06)', vig: 'rgba(0,0,10,0.3)' }),
  });
  Y.CATHEDRAL_GEO = { LEN, C_END, DOOR0, HALL_X, H_END, DOOR1, TOP_X };
})(window.Y);
