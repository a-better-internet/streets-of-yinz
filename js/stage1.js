'use strict';
// Stage 1 — DAHNTAHN. Sections lock the camera at `at` (camera x) and run their waves.
// Wave entries: [enemyType, side] where side is 'L', 'R' or '?' (random).
(function (Y) {
  Y.STAGE1 = {
    name: 'DAHNTAHN',
    short: 'DAHNTAHN',
    subtitle: 'STAGE 1',
    theme: 'downtown', length: 5000, music: 'stage', snow: true, swatch: '#2a2440',
    // Stage 1 is the gentle one: fewer attackers at once, softer hits, slower throws.
    difficulty: { dmg: 0.65, hp: 0.85, speed: 0.9, aggr: 0.7, cool: 1.45, tokens: 1, tokensMany: 2, manyAt: 4, proj: 1.6, special: 1.5 },
    story: [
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
    ],
    storyTitle: ['STOSH KOWALSKI', "412 'TIL HE DIES"],
    clearLine: "DAHNTAHN'S REDD UP... FER NAH.",
    sections: [
      { at: 240, waves: [
        [['jagoff', 'R']],
        [['jagoff', 'R'], ['jagoff', 'L']],
      ] },
      { at: 700, waves: [
        [['jagoff', 'R'], ['jagoffJr', 'L']],
        [['vinny', 'R'], ['jagoff', 'L']],
      ] },
      { at: 1240, waves: [ // Liberty Ave construction zone
        [['dan', 'R']],
        [['jagoff', 'L'], ['kevin', 'R'], ['jagoffJr', 'R']],
      ] },
      { at: 2080, waves: [ // Market Square
        [['pauly', 'R'], ['jagoff', 'L']],
        [['nan', 'R'], ['kevin', 'R']],
        [['mikey', 'L'], ['jagoff', 'R'], ['vinny', 'R']],
      ] },
      { at: 3060, waves: [ // under the clock
        [['stelko', 'R']],
        [['jagoffJr', 'L'], ['pauly', 'R']],
      ] },
      { at: 3640, waves: [
        [['mikey', 'R'], ['nan', 'L'], ['jagoff', 'R']],
        [['dan', 'R'], ['vinny', 'L'], ['kevin', 'R']],
      ] },
      { at: 4520, boss: true }, // the glass castle plaza
    ],
    // breakables: [type, x, y, drop]
    props: [
      ['trash', 420, 186, ['food', 'pierogi']],
      ['news', 640, 185, ['food', 'cash']],
      ['trash', 960, 187, ['weapon', 'bat']],
      ['barrel', 1180, 186, ['food', 'cookies']],
      ['crate', 1330, 188, ['weapon', 'stick']],
      ['crate', 1470, 186, ['food', 'chippedham']],
      ['barrel', 1620, 187, null],
      ['trash', 1880, 186, ['weapon', 'skillet']],
      ['news', 2260, 185, ['food', 'pierogi']],
      ['trash', 2560, 187, ['food', 'cookies']],
      ['crate', 2820, 186, ['weapon', 'bottle']],
      ['news', 3160, 186, ['food', 'cash']],
      ['trash', 3420, 187, ['food', 'chippedham']],
      ['crate', 3560, 186, ['food', 'towel']],
      ['trash', 3900, 186, ['weapon', 'pipe']],
      ['crate', 4230, 187, ['food', 'sammich']],
      ['trash', 4600, 186, ['food', 'pierogi']],
      ['crate', 4920, 188, ['food', 'chippedham']],
    ],
    // loose items on the ground: [kind, type, x, y]
    items: [
      ['weapon', 'pipe', 330, 238],
      ['weapon', 'knife', 1100, 250],
      ['weapon', 'bottle', 2380, 230],
      ['weapon', 'stick', 3300, 244],
      ['weapon', 'bat', 4350, 240],
    ],
    boss: {
      id: 'boss',
      lines: [
        ['JAGGERBUSH', 'WELL WELL. LOOK WHO WANDERED DAHNTAHN.'],
        ['JAGGERBUSH', "THIS CITY'S MINE NAH, JAGOFF. EVERY PARKING SPOT. EVERY PIEROGI."],
        ['STOSH', 'YINZ GOT ONE CHANCE TO REDD UP N\' GIT AHT.'],
        ['JAGGERBUSH', "HAH! I'M GONNA FOLD YOU UP LIKE A PARKING CHAIR!"],
      ],
    },
  };
})(window.Y);
