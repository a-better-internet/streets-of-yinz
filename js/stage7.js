'use strict';
// Stage 7 — MILLVALE. Off the bridge into the river town on a rainy night: North
// Avenue's shops, the railroad crossing, the creek, and the brewery's beer garden.
(function (Y) {
  Y.STAGE7 = {
    name: 'MILLVALE',
    short: 'MILLVALE',
    subtitle: 'STAGE 7',
    slope: [[1250, 1850, -0.22]],
    theme: 'millvale', length: 5200, music: 'millvale', snow: false, swatch: '#2a5a8a',
    difficulty: { dmg: 1.2, hp: 1.2, speed: 1.1, aggr: 1.2, cool: 0.82, tokens: 3, tokensMany: 3, manyAt: 4, proj: 0.82, special: 0.82 },
    story: [
      'MIDNIGHT. MILLVALE. RAININ\' CATS AND DOGS.',
      '',
      'BIG RUSTY TALKED. THE LOOT NEVER MADE THE BARGE.',
      "IT'S STASHED IN THE COLD ROOM AT RIVERTOWN BREWING,",
      'AND BREWMASTER BRUNO AIN\'T SHARIN\'.',
      '',
      'STOSH PULLS HIS TOBOGGAN DAHN TIGHT',
      'AND WALKS INTO THE RAIN.',
    ],
    storyTitle: ['MILLVALE', 'NORTH AVE IN THE RAIN'],
    clearLine: 'LAST CALL AT THE BREWERY. ON THE HOUSE.',
    sections: [
      { at: 220, waves: [
        [['greg', 'R'], ['jagoff', 'L'], ['carol', 'R']],
        [['carl', 'R'], ['jagoffJr', 'L'], ['vinny', 'R']],
      ] },
      { at: 760, waves: [ // the shops past the high-water mark
        [['rick', 'R'], ['greg', 'L']],
        [['carl', 'L'], ['mikey', 'R'], ['nan', 'R'], ['greg', 'L']],
      ] },
      { at: 1400, waves: [ // the borough building
        [['tony', 'R'], ['carl', 'L'], ['greg', 'R']],
        [['rick', 'L'], ['raven', 'R'], ['biker', 'R']],
      ] },
      { at: 2120, waves: [ // the railroad crossing
        [['rick', 'R'], ['rick', 'L'], ['greg', 'R']],
        [['moe', 'R'], ['carl', 'L'], ['gino', 'R'], ['angie', 'L']],
      ] },
      { at: 2760, waves: [ // the creek
        [['carl', 'R'], ['carl', 'L'], ['riveter', 'R']],
        [['stelko', 'L'], ['greg', 'R'], ['rick', 'R'], ['hank', 'L']],
      ] },
      { at: 3420, waves: [ // the brewery loading docks
        [['greg', 'R'], ['rick', 'L'], ['biker', 'R']],
        [['moe', 'R'], ['carl', 'L'], ['greg', 'R'], ['rhonda', 'L']],
      ] },
      { at: 4040, waves: [
        [['rick', 'R'], ['greg', 'L'], ['ghoul', 'R']],
        [['tony', 'L'], ['carl', 'R'], ['rick', 'R'], ['greg', 'L']],
      ] },
      { at: 4640, boss: true }, // the beer garden by the tanks
    ],
    props: [
      ['trash', 380, 186, ['food', 'pretzel']],
      ['crate', 700, 186, ['weapon', 'growler']],
      ['trash', 1000, 187, ['food', 'kielbasa']],
      ['barrel', 1320, 186, ['food', 'cash']],
      ['crate', 1640, 186, ['food', 'pretzel']],
      ['trash', 1980, 188, ['weapon', 'maul']],
      ['barrel', 2400, 186, ['food', 'kielbasa']],
      ['crate', 2860, 186, ['food', 'towel']],
      ['keg', 3240, 187, ['food', 'pretzel']],
      ['keg', 3600, 186, ['weapon', 'growler']],
      ['keg', 3900, 186, ['food', 'kielbasa']],
      ['keg', 4300, 187, ['food', 'pierogi']],
      ['keg', 4980, 186, ['food', 'kielbasa']],
    ],
    items: [
      ['weapon', 'pipe', 420, 240],
      ['weapon', 'rod', 1180, 246],
      ['weapon', 'bat', 1900, 238],
      ['weapon', 'maul', 2620, 244],
      ['weapon', 'growler', 3300, 240],
      ['weapon', 'skillet', 4200, 236],
    ],
    boss: {
      id: 'bruno',
      lines: [
        ['BREWMASTER BRUNO', "WE'RE CLOSED, BUD. TAPROOM OPENS AT NOON."],
        ['BREWMASTER BRUNO', "THAT LOOT'S AGIN' IN MY COLD ROOM. IT'S GOT A NICE HEAD ON IT."],
        ['STOSH', "I'LL TAKE IT TO GO, N'AT."],
        ['BREWMASTER BRUNO', 'THEN YOU CAN HAVE A FLIGHT. STARTIN\' WITH THIS ONE!'],
      ],
    },
  };
})(window.Y);
