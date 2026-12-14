'use strict';
// Stage 14 — CARRIE FURNACE. Monday night in Rankin: through the fence and the ore yard,
// under the hot-blast stoves, and into the cast house of No. 7, lit again for one last
// pour. The final showdown.
(function (Y) {
  const G = Y.FURNACE_GEO;
  Y.STAGE14 = {
    name: 'CARRIE BLAST FURNACE',
    short: 'CARRIE FURNACE',
    subtitle: 'FINAL STAGE',
    theme: 'furnace', length: G.LEN, music: 'furnace', snow: false, swatch: '#ff6a20',
    difficulty: { dmg: 1.32, hp: 1.32, speed: 1.16, aggr: 1.32, cool: 0.77, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.77, special: 0.77 },
    story: [
      'MONDAY NIGHT. RANKIN.',
      '',
      'THE CARRIE BLAST FURNACES. COLD FER',
      'DECADES. TONIGHT ONE OF THEM IS LIT.',
      '',
      "THE OLD MAN'S GONNA MELT THE LOOT DOWN",
      'TO PIG IRON SO NOBODY CAN EVER GIVE',
      'IT BACK TO THE NEIGHBORHOODS.',
      '',
      'THIS IS IT, STOSH. ONE LAST FIGHT.',
    ],
    storyTitle: ['CARRIE BLAST FURNACE', 'THE FINAL SHOWDOWN'],
    clearLine: 'THE IRON BARON IS DONE. THE CITY IS YOURS, STOSH.',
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
      { at: 4400, waves: [ // the runner, iron glowing in the sand
        [['scott', 'R'], ['sasha', 'L'], ['sid', 'R']],
        [['stelko', 'L'], ['bertram', 'R'], ['sasha', 'R'], ['scott', 'L'], ['chip', 'R']],
      ] },
      { at: 5100, boss: true }, // the taphole of No. 7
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
      ['drum', 5500, 186, ['food', 'pierogi']],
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
        ['OLD MAN JAGGERBUSH', 'AH, STOSH. RIGHT ON TIME FER THE POUR.'],
        ['OLD MAN JAGGERBUSH', "MY FATHER WAS A STEEL BARON. TONIGHT I'M THE LAST ONE. CALL ME THE IRON BARON."],
        ['THE IRON BARON', "EVERY DIME I EVER TOOK FROM THIS CITY GOES IN THAT FURNACE. IF I CAN'T KEEP IT, NOBODY CAN."],
        ['STOSH', "THIS PLACE MADE IRON FER THE WHOLE COUNTRY, PAPPY. IT AIN'T YER PIGGY BANK."],
        ['THE IRON BARON', 'THEN COME AND GET IT, YINZER. HOT METAL!'],
      ],
    },
  };
})(window.Y);
