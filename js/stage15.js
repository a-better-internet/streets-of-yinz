'use strict';
// Stage 15 — THE CATHEDRAL OF LEARNING. Monday night in Oakland, inside only: the vaulted
// stone Commons Room, a corridor of Nationality Room doorways, then the stairs and elevators
// up to a high floor with the city lights below, where Night Shift Norm makes his stand.
// The Old Man slips away again; TO BE CONTINUED.
(function (Y) {
  const G = Y.CATHEDRAL_GEO;
  Y.STAGE15 = {
    name: 'CATHEDRAL OF LEARNING',
    short: 'CATHEDRAL',
    subtitle: 'STAGE 15',
    theme: 'cathedral', length: G.LEN, music: 'cathedral', snow: false, swatch: '#8a8270',
    difficulty: { dmg: 1.34, hp: 1.34, speed: 1.17, aggr: 1.34, cool: 0.76, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.76, special: 0.76 },
    story: [
      'MONDAY NIGHT. OAKLAND.',
      '',
      'THE OLD MAN RAN UP THE HILL AND DUCKED',
      'INTO THE CATHEDRAL OF LEARNING. FORTY-TWO',
      "STORIES OF STONE, AND HE'S IN THERE SOMEWHERE.",
      '',
      "NIGHT SHIFT NORM RUNS THE BUILDING AFTER",
      "DARK, AND THE OLD MAN'S BEEN PAYIN' HIM.",
      '',
      'KEEP IT DAHN, STOSH. PEOPLE ARE STUDYIN\'.',
    ],
    storyTitle: ['CATHEDRAL OF LEARNING', 'OAKLAND, AFTER HOURS'],
    clearLine: "NORM SAYS THE OLD MAN SLIPPED OUT A SIDE DOOR. HE'S STILL OUT THERE.",
    // Inside only (D24): Commons Room, then the Nationality Rooms corridor, then the high floor.
    areas: [
      { camMin: 0, camMax: G.C_END - 480, indoor: true, door: { x: G.DOOR0, y: Y.BASE_Y + 10 } },
      { camMin: G.HALL_X, camMax: G.H_END - 480, indoor: true, enter: { x: G.HALL_X + 60, y: Y.BASE_Y + 14 }, caption: ['NATIONALITY ROOMS', 'FIRST AND THIRD FLOORS'], door: { x: G.DOOR1, y: Y.BASE_Y + 10 } },
      { camMin: G.TOP_X, camMax: G.LEN - 480, indoor: true, enter: { x: G.TOP_X + 60, y: Y.BASE_Y + 14 }, caption: ['THE UPPER FLOORS', 'GOIN\' UP'] },
    ],
    sections: [
      { at: 160, waves: [ // the Commons Room
        [['gradgreg', 'R'], ['mo', 'L'], ['gradgreg', 'R']],
        [['gary', 'R'], ['gradgreg', 'L']],
      ] },
      { at: 760, waves: [ // between the study tables
        [['mo', 'R'], ['gradgreg', 'L'], ['jagoff', 'R']],
        [['gary', 'L'], ['mo', 'R'], ['gradgreg', 'R']],
      ] },
      { at: 1400, waves: [ // under the great arches
        [['gradgreg', 'R'], ['gradgreg', 'L'], ['mo', 'R']],
        [['gary', 'R'], ['mo', 'L'], ['bertram', 'R'], ['gradgreg', 'L']],
      ] },
      { at: G.HALL_X + 80, waves: [ // the Nationality Rooms corridor
        [['mo', 'R'], ['gradgreg', 'R'], ['gradgreg', 'R']],
        [['gary', 'R'], ['mo', 'R'], ['gradgreg', 'R']],
      ] },
      { at: G.HALL_X + 760, waves: [
        [['gradgreg', 'R'], ['mo', 'L'], ['gary', 'R']],
        [['stelko', 'L'], ['gradgreg', 'R'], ['mo', 'R'], ['gradgreg', 'L']],
      ] },
      { at: G.TOP_X + 80, waves: [ // off the elevator, the high floor
        [['mo', 'R'], ['gradgreg', 'R'], ['gary', 'R']],
        [['gary', 'R'], ['mo', 'L'], ['gradgreg', 'R'], ['mo', 'R']],
      ] },
      { at: G.LEN - 480 - 20, boss: true }, // the window over the city
    ],
    props: [
      ['crate', 400, 188, ['food', 'coffee']],
      ['trash', 900, 186, ['weapon', 'textbook']],
      ['crate', 1300, 187, ['food', 'pierogi']],
      ['trash', 1650, 186, ['weapon', 'wetsign']],
      ['crate', G.HALL_X + 300, 188, ['food', 'sammich']],
      ['trash', G.HALL_X + 900, 186, ['weapon', 'mop']],
      ['crate', G.HALL_X + 1300, 187, ['food', 'cash']],
      ['trash', G.TOP_X + 300, 186, ['food', 'chipchop']],
      ['crate', G.TOP_X + 800, 188, ['food', 'towel']],
    ],
    items: [
      ['weapon', 'textbook', 380, 240],
      ['weapon', 'mop', 1100, 246],
      ['weapon', 'wetsign', 1500, 238],
      ['weapon', 'flashlight', G.HALL_X + 500, 244],
      ['weapon', 'textbook', G.HALL_X + 1100, 240],
      ['weapon', 'keyring', G.TOP_X + 500, 236],
    ],
    boss: {
      id: 'norm',
      lines: [
        ['NIGHT SHIFT NORM', "BUILDING'S CLOSED, BUD. I JUST WAXED THIS WHOLE FLOOR."],
        ['STOSH', "WHERE'S THE OLD MAN, NORM?"],
        ['NIGHT SHIFT NORM', "THIRTY YEARS I'VE MOPPED THESE FLOORS. HE PAYS BETTER THAN THE BUILDING DOES."],
        ['NIGHT SHIFT NORM', 'WATCH YER STEP, YINZER. IT\'S SLIPPERY!'],
      ],
    },
  };
})(window.Y);
