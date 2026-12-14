'use strict';
// Stage 2 — THE STRIP. Saturday morning on Penn Ave, through the wholesale
// warehouses to the produce terminal docks where Big Sal runs the show.
(function (Y) {
  Y.STAGE2 = {
    name: 'THE STRIP',
    short: 'THE STRIP',
    subtitle: 'STAGE 2',
    theme: 'strip', length: 5200, music: 'strip', snow: false, swatch: '#5a8ac8',
    difficulty: { dmg: 0.85, hp: 0.95, speed: 0.96, aggr: 0.85, cool: 1.2, tokens: 2, tokensMany: 2, manyAt: 5, proj: 1.25, special: 1.2 },
    story: [
      'SATURDAY MORNING. THE STRIP DISTRICT.',
      '',
      "WORD ON PENN AVE IS JAGGERBUSH'S COUSIN,",
      "BIG SAL, IS SHAKIN' DAHN EVERY VENDOR",
      'FROM THE FISH MARKET TO THE PRODUCE TERMINAL.',
      '',
      'NO CANNOLI IS SAFE.',
      '',
      'STOSH GRABS A COFFEE AND HEADS IN.',
    ],
    storyTitle: ['THE STRIP', "PENN AVE N'AT"],
    clearLine: 'THE STRIP IS OPEN FER BUSINESS AGAIN.',
    sections: [
      { at: 260, waves: [
        [['frank', 'R'], ['jagoff', 'L']],
        [['carol', 'R'], ['jagoffJr', 'L'], ['jagoff', 'R']],
      ] },
      { at: 760, waves: [
        [['vinny', 'R'], ['carol', 'L']],
        [['frank', 'L'], ['kevin', 'R'], ['nan', 'R']],
      ] },
      { at: 1340, waves: [ // the shops past 21st
        [['mikey', 'R'], ['jagoff', 'L'], ['carol', 'R']],
        [['tony', 'R']],
      ] },
      { at: 2140, waves: [ // wholesale warehouses
        [['dan', 'R'], ['frank', 'L'], ['pauly', 'R']],
        [['mikey', 'L'], ['carol', 'R'], ['jagoffJr', 'R']],
      ] },
      { at: 2980, waves: [
        [['tony', 'L'], ['vinny', 'R']],
        [['frank', 'R'], ['nan', 'L'], ['kevin', 'R'], ['carol', 'L']],
      ] },
      { at: 3700, waves: [ // terminal docks
        [['stelko', 'R'], ['mikey', 'L']],
        [['frank', 'R'], ['jagoffJr', 'L'], ['carol', 'R'], ['vinny', 'L']],
      ] },
      { at: 4720, boss: true }, // produce terminal loading docks
    ],
    props: [
      ['produce', 420, 186, ['food', 'cannoli']],
      ['icebox', 640, 185, ['weapon', 'fish']],
      ['produce', 900, 187, ['food', 'pierogi']],
      ['crate', 1180, 186, ['food', 'cash']],
      ['produce', 1450, 188, ['weapon', 'salami']],
      ['icebox', 1620, 186, ['food', 'fishsammich']],
      ['trash', 1880, 187, null],
      ['crate', 2260, 185, ['weapon', 'skillet']],
      ['produce', 2520, 187, ['food', 'cookies']],
      ['barrel', 2760, 186, ['food', 'chippedham']],
      ['crate', 3140, 186, ['food', 'towel']],
      ['icebox', 3380, 187, ['food', 'cannoli']],
      ['produce', 3620, 186, ['weapon', 'bat']],
      ['crate', 3960, 187, ['food', 'sammich']],
      ['produce', 4300, 186, ['food', 'pierogi']],
      ['icebox', 4880, 188, ['food', 'fishsammich']],
    ],
    items: [
      ['weapon', 'fish', 380, 240],
      ['weapon', 'salami', 1260, 246],
      ['weapon', 'knife', 2200, 236],
      ['weapon', 'pipe', 3060, 244],
      ['weapon', 'chair', 4100, 240],
    ],
    boss: {
      id: 'bigsal',
      lines: [
        ['BIG SAL', "HEY! NOBODY WORKS THE STRIP WITHOUT GOIN' THROUGH SAL."],
        ['BIG SAL', "JAGGERBUSH IS MY COUSIN'S WIFE'S BROTHER. YOU MESSED WITH FAMILY."],
        ['STOSH', "I'M JUST HERE FER A POUND OF CHIPPED HAM, BUD."],
        ['BIG SAL', "THE ONLY THING GETTIN' CHIPPED TODAY IS YOU!"],
      ],
    },
  };
})(window.Y);
