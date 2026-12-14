'use strict';
// Stage 4 — BLOOMFIELD. Little Italy at golden hour: Liberty Avenue's bakeries and
// pizza joints, the church, and the bocce courts where Bocce Vito runs the neighborhood.
(function (Y) {
  Y.STAGE4 = {
    name: 'BLOOMFIELD',
    short: 'BLOOMFIELD',
    subtitle: 'STAGE 4',
    theme: 'bloomfield', length: 5000, music: 'bloomfield', snow: false, swatch: '#3a9a4a',
    difficulty: { dmg: 1.05, hp: 1.05, speed: 1.02, aggr: 1.05, cool: 0.95, tokens: 2, tokensMany: 3, manyAt: 5, proj: 0.95, special: 0.95 },
    story: [
      'SUNDAY EVENING. LIBERTY AVENUE.',
      '',
      "KEYTAR KENNY SANG LIKE A CANARY. THE GANG'S",
      'MONEY MAN IS BOCCE VITO, AND HE RUNS',
      'BLOOMFIELD FROM THE BACK OF THE BOCCE CLUB.',
      '',
      "HE'S SHAKIN' DAHN EVERY BAKERY ON THE AVENUE.",
      '',
      "STOSH SKIPS DINNER. ALMOST.",
    ],
    storyTitle: ['BLOOMFIELD', 'LITTLE ITALY'],
    clearLine: 'MANGIA, BLOOMFIELD. THE COURTS ARE OPEN.',
    sections: [
      { at: 240, waves: [
        [['angie', 'R'], ['jagoff', 'L']],
        [['vinny', 'R'], ['jagoffJr', 'L'], ['carol', 'R']],
      ] },
      { at: 720, waves: [
        [['gino', 'R'], ['frank', 'L']],
        [['nonno', 'R'], ['angie', 'L'], ['jagoff', 'R']],
      ] },
      { at: 1320, waves: [ // past Pearl St
        [['mikey', 'R'], ['angie', 'L'], ['nan', 'R']],
        [['gino', 'L'], ['tony', 'R']],
      ] },
      { at: 2040, waves: [
        [['nonno', 'R'], ['dan', 'L'], ['angie', 'R']],
        [['gino', 'R'], ['vinny', 'L'], ['kevin', 'R']],
      ] },
      { at: 2720, waves: [ // by the church
        [['stelko', 'R'], ['angie', 'L']],
        [['nonno', 'L'], ['gino', 'R'], ['carol', 'R'], ['frank', 'L']],
      ] },
      { at: 3460, waves: [
        [['tony', 'L'], ['angie', 'R'], ['gino', 'R']],
        [['mikey', 'R'], ['nonno', 'L'], ['pauly', 'R'], ['angie', 'L']],
      ] },
      { at: 4520, boss: true }, // the bocce courts
    ],
    props: [
      ['planter', 400, 186, ['food', 'biscotti']],
      ['trash', 620, 187, ['weapon', 'rollingpin']],
      ['planter', 980, 186, ['food', 'meatball']],
      ['crate', 1260, 186, ['food', 'cannoli']],
      ['planter', 1580, 187, ['weapon', 'bocce']],
      ['barrel', 1860, 186, ['food', 'cash']],
      ['planter', 2200, 186, ['food', 'biscotti']],
      ['trash', 2480, 188, ['food', 'pierogi']],
      ['planter', 2860, 186, ['weapon', 'cane']],
      ['crate', 3180, 186, ['food', 'meatball']],
      ['planter', 3560, 187, ['food', 'towel']],
      ['barrel', 3900, 186, ['food', 'cannoli']],
      ['crate', 4300, 186, ['food', 'meatball']],
      ['planter', 4860, 187, ['food', 'biscotti']],
    ],
    items: [
      ['weapon', 'rollingpin', 360, 240],
      ['weapon', 'bocce', 1140, 246],
      ['weapon', 'bat', 2100, 238],
      ['weapon', 'bocce', 3020, 244],
      ['weapon', 'cane', 4200, 240],
    ],
    boss: {
      id: 'vito',
      lines: [
        ['BOCCE VITO', "AY, AY! YOU'RE STANDIN' ON MY COURT IN THEM BOOTS?"],
        ['BOCCE VITO', 'EVERY BAKERY ON LIBERTY PAYS VITO. THAT INCLUDES THE CANNOLI YOU JUST ATE.'],
        ['STOSH', "THEY WERE FREE SAMPLES, BUD. NAH I'M HERE FER THE SHAKEDAHN."],
        ['BOCCE VITO', "LET'S SEE HOW CLOSE YOU GET TO THE PALLINO. FAMIGLIA!"],
      ],
    },
  };
})(window.Y);
