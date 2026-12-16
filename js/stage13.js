'use strict';
// Stage 13 — CARRIE FURNACE. A grey Monday afternoon in Rankin: through the fence and the
// ore yard, under the cold hot-blast stoves, and into the cast house of No. 7, where the
// Old Man has stashed the loot in a furnace that hasn't been lit in decades. He gets away
// in the limo (bossEscape), which ends up stuck in the tunnel in stage 14.
(function (Y) {
  const G = Y.FURNACE_GEO;
  Y.STAGE13 = {
    name: 'CARRIE BLAST FURNACE',
    short: 'CARRIE FURNACE',
    subtitle: 'STAGE 13',
    theme: 'furnace', length: G.LEN, music: 'furnace', snow: false, swatch: '#7a7c80',
    difficulty: { dmg: 1.3, hp: 1.3, speed: 1.15, aggr: 1.3, cool: 0.78, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.77, special: 0.77 },
    story: [
      'MONDAY AFTERNOON. RANKIN.',
      '',
      'THE CARRIE BLAST FURNACES. COLD AND',
      'RUSTIN\' SINCE THE MILLS SHUT DAHN.',
      '',
      "THE OLD MAN STASHED THE REST OF THE LOOT",
      'INSIDE FURNACE No. 7, AND HIS LIMO IS',
      'WAITIN\' BY THE CAST HOUSE TO HAUL IT OFF.',
      '',
      'GET THERE BEFORE IT LEAVES, STOSH.',
    ],
    storyTitle: ['CARRIE BLAST FURNACE', 'RANKIN'],
    clearLine: "THE IRON BARON GOT AWAY IN THE LIMO, HEADED FER THE PARKWAY.",
    bossEscape: true, // he limps to the limo and is driven off (background13 provides escapeCar)
    escapeLine: 'BERTRAM! START THE CAR!',
    sections: [
      { at: 160, waves: [ // through the fence
        [['sasha', 'R'], ['jagoff', 'L'], ['scott', 'R']],
        [['raven', 'R'], ['sasha', 'L'], ['scott', 'L']],
      ] },
      { at: 820, waves: [ // the ore yard and the deer
        [['scott', 'R'], ['sasha', 'L'], ['riveter', 'R']],
        [['sid', 'L'], ['sasha', 'R'], ['scott', 'R']],
      ] },
      { at: 1520, waves: [ // by the engine house
        [['sasha', 'R'], ['scott', 'L'], ['raven', 'R']],
        [['stelko', 'L'], ['scott', 'R'], ['sasha', 'R'], ['riveter', 'L']],
      ] },
      { at: 2240, waves: [ // under the stoves
        [['scott', 'R'], ['scott', 'L'], ['sasha', 'R']],
        [['sid', 'L'], ['bertram', 'R'], ['sasha', 'R'], ['chip', 'L']],
      ] },
      { at: 2960, waves: [ // into the cast house
        [['riveter', 'R'], ['sasha', 'L'], ['scott', 'R']],
        [['sid', 'L'], ['scott', 'R'], ['pam', 'R'], ['sasha', 'L']],
      ] },
      { at: 3680, waves: [
        [['bertram', 'R'], ['chip', 'L'], ['scott', 'R']],
        [['sid', 'L'], ['sasha', 'R'], ['riveter', 'R'], ['scott', 'L']],
      ] },
      { at: 4400, waves: [ // along the cold runner trough
        [['scott', 'R'], ['sasha', 'L'], ['sid', 'R']],
        [['stelko', 'L'], ['bertram', 'R'], ['sasha', 'R'], ['scott', 'L'], ['chip', 'R']],
      ] },
      { at: 5100, boss: true }, // the old taphole of No. 7, the limo waiting by the cast house door
    ],
    props: [
      ['drum', 320, 186, ['food', 'coffee']],
      ['crate', 640, 188, ['weapon', 'rebar']],
      ['drum', 1000, 186, ['food', 'pierogi']],
      ['drum', 1400, 187, ['weapon', 'pipe']],
      ['toolbox', 1800, 186, ['food', 'jumbo']],
      ['drum', 2200, 188, ['food', 'cash']],
      ['drum', 2600, 186, ['weapon', 'rebar']],
      ['toolbox', 3000, 187, ['food', 'kielbasa']],
      ['drum', 3400, 186, ['food', 'towel']],
      ['drum', 3800, 188, ['weapon', 'wrench']],
      ['toolbox', 4200, 186, ['food', 'chipchop']],
      ['drum', 4700, 187, ['food', 'sammich']],
      ['drum', 5170, 186, ['food', 'pierogi']], // by the old taphole, clear of the limo's path
    ],
    items: [
      ['weapon', 'rebar', 400, 240],
      ['weapon', 'pipe', 1200, 246],
      ['weapon', 'spraycan', 1700, 238],
      ['weapon', 'maul', 2500, 244],
      ['weapon', 'rebar', 3300, 240],
      ['weapon', 'wrench', 4000, 236],
      ['weapon', 'slag', 4600, 240],
    ],
    boss: {
      id: 'elderF',
      lines: [
        ['OLD MAN JAGGERBUSH', 'AH, STOSH. YOU FOUND MY LITTLE HIDEY-HOLE.'],
        ['OLD MAN JAGGERBUSH', "MY FATHER WAS A STEEL BARON. I'M THE LAST ONE LEFT. CALL ME THE IRON BARON."],
        ['THE IRON BARON', "THIS FURNACE HASN'T BEEN LIT IN FORTY YEARS. NOBODY LOOKS INSIDE A COLD FURNACE."],
        ['STOSH', "THIS PLACE MADE IRON FER THE WHOLE COUNTRY, PAPPY. IT AIN'T YER PIGGY BANK."],
        ['THE IRON BARON', 'THEN COME AND GET IT, YINZER. IRON TO IRON!'],
      ],
    },
  };
})(window.Y);
