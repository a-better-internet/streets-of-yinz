'use strict';
// Stage 1 — DAHNTAHN. Sections lock the camera at `at` (camera x) and run their waves.
// Wave entries: [enemyType, side] where side is 'L', 'R' or '?' (random).
(function (Y) {
  Y.STAGE1 = {
    name: 'DAHNTAHN',
    subtitle: 'STAGE 1',
    sections: [
      { at: 240, waves: [
        [['jagoff', 'R'], ['jagoff', 'L']],
        [['jagoff', 'R'], ['jagoffJr', 'R'], ['jagoff', 'L']],
      ] },
      { at: 700, waves: [
        [['vinny', 'R'], ['jagoff', 'L']],
        [['nan', 'R'], ['jagoffJr', 'L'], ['jagoff', 'R']],
      ] },
      { at: 1240, waves: [ // Liberty Ave construction zone
        [['dan', 'R'], ['jagoff', 'L']],
        [['dan', 'L'], ['kevin', 'R'], ['jagoffJr', 'R']],
      ] },
      { at: 2080, waves: [ // Market Square
        [['pauly', 'R'], ['kevin', 'R']],
        [['mikey', 'L'], ['nan', 'R'], ['jagoff', 'R']],
        [['mikey', 'R'], ['kevin', 'L'], ['vinny', 'R']],
      ] },
      { at: 3060, waves: [ // under the clock
        [['stelko', 'R']],
        [['vinny', 'L'], ['jagoffJr', 'R'], ['pauly', 'R']],
      ] },
      { at: 3640, waves: [
        [['stelko', 'L'], ['mikey', 'R']],
        [['dan', 'R'], ['nan', 'L'], ['vinny', 'R'], ['kevin', 'L']],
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
      lines: [
        ['JAGGERBUSH', 'WELL WELL. LOOK WHO WANDERED DAHNTAHN.'],
        ['JAGGERBUSH', "THIS CITY'S MINE NAH, JAGOFF. EVERY PARKING SPOT. EVERY PIEROGI."],
        ['STOSH', 'YINZ GOT ONE CHANCE TO REDD UP N\' GIT AHT.'],
        ['JAGGERBUSH', "HAH! I'M GONNA FOLD YOU UP LIKE A PARKING CHAIR!"],
      ],
    },
  };
})(window.Y);
