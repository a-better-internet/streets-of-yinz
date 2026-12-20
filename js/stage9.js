'use strict';
// Stage 9 — HIGHLAND PARK RESERVOIR. Sunrise. Through the grand entrance, past the
// Italian garden, around the reservoir to the old gatehouse, where the Old Man waits.
(function (Y) {
  Y.STAGE9 = {
    name: 'HIGHLAND PARK RESERVOIR',
    short: 'THE RESERVOIR',
    subtitle: 'STAGE 9',
    theme: 'reservoir', length: 5400, music: 'reservoir', snow: false, swatch: '#e89a70',
    difficulty: { dmg: 1.24, hp: 1.24, speed: 1.12, aggr: 1.24, cool: 0.8, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.8, special: 0.8 },
    story: [
      'SUNRISE. HIGHLAND PARK.',
      '',
      'PICKLE PETE SANG LIKE A CANARY.',
      '"THE OLD MAN" IS OLD MAN JAGGERBUSH,',
      "BOSS JAGGERBUSH'S FATHER, THE BRAINS",
      'BEHIND THE WHOLE OPERATION.',
      '',
      'HIS LIMO PICKS UP THE BARRELS AT THE',
      'RESERVOIR AT SUNUP. GET THERE FIRST, STOSH.',
    ],
    storyTitle: ['HIGHLAND PARK RESERVOIR', 'SUNUP'],
    clearLine: "THE OLD MAN LIMPED TO HIS LIMO. HE'S GONE, WITH HALF THE LOOT.",
    sections: [
      { at: 160, waves: [ // the grand entrance
        [['pam', 'R'], ['jagoff', 'L'], ['bertram', 'R']],
        [['chip', 'R'], ['pam', 'L'], ['jagoffJr', 'R']],
      ] },
      { at: 800, waves: [ // the Italian garden
        [['bertram', 'R'], ['chip', 'L'], ['pam', 'R']],
        [['angie', 'L'], ['nonno', 'R'], ['pam', 'R'], ['chip', 'L']],
      ] },
      { at: 1440, waves: [ // by the fountain
        [['stelko', 'R'], ['bertram', 'L']],
        [['pam', 'L'], ['chip', 'R'], ['raven', 'R'], ['darlene', 'L']],
      ] },
      { at: 2100, waves: [ // the reservoir promenade
        [['chip', 'R'], ['chip', 'L'], ['pam', 'R']],
        [['terry', 'L'], ['bertram', 'R'], ['skyler', 'R'], ['pam', 'L']],
      ] },
      { at: 2800, waves: [
        [['pam', 'R'], ['pam', 'L'], ['bertram', 'R']],
        [['moe', 'R'], ['greg', 'L'], ['chip', 'R'], ['biker', 'L']],
      ] },
      { at: 3460, waves: [
        [['chip', 'R'], ['bertram', 'L'], ['carl', 'R']],
        [['tony', 'L'], ['pam', 'R'], ['rick', 'R'], ['chip', 'L']],
      ] },
      { at: 4140, waves: [
        [['terry', 'R'], ['bertram', 'L'], ['pam', 'R']],
        [['stelko', 'L'], ['chip', 'R'], ['pam', 'R'], ['bertram', 'L'], ['skyler', 'R']],
      ] },
      { at: 4880, boss: true }, // the gatehouse
    ],
    bossEscape: true, // the Old Man gets up, limps to his limo and is driven off (game.js updateEscape)
    props: [
      ['planter', 320, 186, ['food', 'coffee']],
      ['urn', 660, 186, ['weapon', 'golfclub']],
      ['planter', 980, 187, ['food', 'pancakes']],
      ['urn', 1320, 186, ['food', 'cash']],
      ['planter', 1660, 186, ['food', 'coffee']],
      ['trash', 2040, 188, ['weapon', 'plate']],
      ['trash', 2440, 186, ['food', 'pancakes']],
      ['trash', 2840, 186, ['food', 'towel']],
      ['trash', 3260, 187, ['food', 'coffee']],
      ['trash', 3640, 186, ['weapon', 'golfclub']],
      ['trash', 4020, 186, ['food', 'pancakes']],
      ['trash', 4500, 187, ['food', 'sammich']],
      ['planter', 5200, 186, ['food', 'pancakes']],
    ],
    items: [
      ['weapon', 'pipe', 380, 240],
      ['weapon', 'golfclub', 1140, 246],
      ['weapon', 'bat', 1900, 238],
      ['weapon', 'plate', 2700, 244],
      ['weapon', 'chair', 3400, 240],
      ['weapon', 'maul', 4400, 236],
    ],
    boss: {
      id: 'elder',
      lines: [
        ['OLD MAN JAGGERBUSH', 'SO YOU\'RE THE YINZER WHO\'S BEEN RUINING MY WEEK.'],
        ['OLD MAN JAGGERBUSH', 'MY BOY, MY BREWER, MY PICKLE MAN... ALL BESTED BY A FELLOW IN A TOBOGGAN.'],
        ['STOSH', "THE LOOT GOES BACK TO THE NEIGHBORHOODS, PAPPY. ALL OF IT."],
        ['OLD MAN JAGGERBUSH', 'BERTRAM, WARM UP THE CAR. ...VERY WELL. I\'LL PLAY THROUGH. FORE!'],
      ],
    },
  };
})(window.Y);
