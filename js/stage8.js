'use strict';
// Stage 8 — SHARPSBURG. Two in the morning on Main Street, under the Route 28
// expressway, along the river, into the yard of the old pickle works.
(function (Y) {
  Y.STAGE8 = {
    name: 'SHARPSBURG',
    short: 'SHARPSBURG',
    subtitle: 'STAGE 8',
    slope: [[2060, 2620, 0.2]], // down the hill under the expressway toward the river
    theme: 'sharpsburg', length: 5200, music: 'sharpsburg', snow: false, swatch: '#4a8a3a',
    difficulty: { dmg: 1.22, hp: 1.22, speed: 1.11, aggr: 1.22, cool: 0.8, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.8, special: 0.8 },
    story: [
      '2 A.M. SHARPSBURG.',
      '',
      "BRUNO'S COLD ROOM WAS EMPTY. HIS LEDGER SAYS",
      'THE LOOT WENT UPRIVER ON A PICKLE TRUCK,',
      'TO THE OLD PICKLE WORKS ON THE RIVER.',
      '',
      'PICKLE PETE IS PACKIN\' IT IN BARRELS',
      'FER SOMEBODY THEY ALL CALL "THE OLD MAN."',
      '',
      'THE DINER IS OPEN. THE FIGHT IS ON.',
    ],
    storyTitle: ['SHARPSBURG', 'MAIN STREET, 2 A.M.'],
    clearLine: 'PETE CRACKS: THE OLD MAN. THE RESERVOIR. SUNUP.',
    sections: [
      { at: 200, waves: [ // Main Street
        [['darlene', 'R'], ['jagoff', 'L'], ['hank', 'R']],
        [['skyler', 'R'], ['jagoffJr', 'L'], ['darlene', 'L']],
      ] },
      { at: 740, waves: [ // the dive bar and the fire hall
        [['darlene', 'R'], ['moe', 'L']],
        [['skyler', 'L'], ['rhonda', 'R'], ['darlene', 'R'], ['kevin', 'L']],
      ] },
      { at: 1340, waves: [
        [['terry', 'R'], ['skyler', 'L']],
        [['darlene', 'L'], ['vinny', 'R'], ['greg', 'R'], ['skyler', 'L']],
      ] },
      { at: 2000, waves: [ // under the expressway
        [['skyler', 'R'], ['skyler', 'L'], ['mikey', 'R']],
        [['terry', 'L'], ['darlene', 'R'], ['raven', 'R'], ['skyler', 'L']],
      ] },
      { at: 2700, waves: [
        [['terry', 'R'], ['carl', 'L'], ['skyler', 'R']],
        [['stelko', 'L'], ['darlene', 'R'], ['rick', 'R'], ['biker', 'L']],
      ] },
      { at: 3340, waves: [ // the riverfront
        [['carl', 'R'], ['skyler', 'L'], ['darlene', 'R']],
        [['terry', 'R'], ['riveter', 'L'], ['skyler', 'R'], ['digger', 'L']],
      ] },
      { at: 4020, waves: [ // the pickle works
        [['terry', 'R'], ['darlene', 'L'], ['greg', 'R']],
        [['tony', 'L'], ['skyler', 'R'], ['terry', 'R'], ['darlene', 'L']],
      ] },
      { at: 4640, boss: true }, // the factory yard
    ],
    props: [
      ['trash', 360, 186, ['food', 'fries']],
      ['crate', 680, 186, ['weapon', 'tray']],
      ['trash', 1060, 187, ['food', 'coffee']],
      ['barrel', 1400, 186, ['food', 'cash']],
      ['toolbox', 1760, 186, ['weapon', 'chain']],
      ['trash', 2160, 188, ['food', 'fries']],
      ['toolbox', 2500, 186, ['weapon', 'wrench']],
      ['crate', 2900, 186, ['food', 'towel']],
      ['trash', 3260, 187, ['food', 'kielbasa']],
      ['barrel', 3600, 186, ['food', 'fries']],
      ['barrel', 3960, 186, ['weapon', 'jar']],
      ['barrel', 4340, 187, ['food', 'pierogi']],
      ['barrel', 4980, 186, ['food', 'fries']],
    ],
    items: [
      ['weapon', 'pipe', 400, 240],
      ['weapon', 'tray', 1160, 246],
      ['weapon', 'bat', 1900, 238],
      ['weapon', 'chain', 2640, 244],
      ['weapon', 'jar', 3420, 240],
      ['weapon', 'chair', 4240, 236],
    ],
    boss: {
      id: 'pete',
      lines: [
        ['PICKLE PETE', "AY! THIS IS A FOOD FACILITY. WHERE'S YER HAIRNET?"],
        ['PICKLE PETE', "THE OLD MAN PAYS GOOD. ALL I GOTTA DO IS KEEP YINZ OUTTA THE BARRELS."],
        ['STOSH', "WHO'S THE OLD MAN, PETE?"],
        ['PICKLE PETE', "YOU'LL FIND OUT AFTER I PUT YOU IN A JAR. KOSHER STYLE!"],
      ],
    },
  };
})(window.Y);
