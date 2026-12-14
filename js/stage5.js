'use strict';
// Stage 5 — ALLEGHENY CEMETERY. Through the Butler Street gatehouse by moonlight,
// down the lanes past the old families and the lake, to a fresh-dug plot.
(function (Y) {
  Y.STAGE5 = {
    name: 'ALLEGHENY CEMETERY',
    short: 'THE CEMETERY',
    subtitle: 'STAGE 5',
    slope: [[1500, 2080, 0.2], [2920, 3420, -0.18]], // the winding cemetery lanes: down into the hollow, back up the hill
    theme: 'cemetery', length: 5200, music: 'cemetery', snow: false, swatch: '#3a4a7a',
    difficulty: { dmg: 1.1, hp: 1.1, speed: 1.05, aggr: 1.1, cool: 0.9, tokens: 2, tokensMany: 3, manyAt: 4, proj: 0.9, special: 0.9 },
    story: [
      'MIDNIGHT. BUTLER STREET.',
      '',
      "VITO'S LEDGER SAYS THE GANG STASHED THEIR LOOT",
      'SOMEWHERE IN ALLEGHENY CEMETERY.',
      '',
      'GRAVEDIGGER GUS IS DIGGIN\' IT UP TONIGHT,',
      'AND HE BROUGHT HIS CREW.',
      '',
      "STOSH DOESN'T BELIEVE IN GHOSTS. MOSTLY.",
    ],
    storyTitle: ['ALLEGHENY CEMETERY', 'LAWRENCEVILLE, MIDNIGHT'],
    clearLine: 'REST EASY, YINZ. THE LOOT IS SAFE.',
    sections: [
      { at: 220, waves: [ // Butler St, outside the gate
        [['jagoff', 'R'], ['raven', 'L']],
        [['vinny', 'R'], ['carol', 'L'], ['jagoffJr', 'R']],
      ] },
      { at: 700, waves: [ // through the gatehouse
        [['ghoul', 'R'], ['frank', 'L']],
        [['raven', 'R'], ['digger', 'R'], ['jagoff', 'L']],
      ] },
      { at: 1320, waves: [
        [['digger', 'R'], ['raven', 'L'], ['nan', 'R']],
        [['ghoul', 'L'], ['mikey', 'R']],
      ] },
      { at: 2040, waves: [
        [['tony', 'R'], ['raven', 'L'], ['digger', 'R']],
        [['ghoul', 'R'], ['kevin', 'L'], ['raven', 'R'], ['carol', 'L']],
      ] },
      { at: 2600, waves: [ // the lake
        [['stelko', 'R'], ['ghoul', 'L']],
        [['digger', 'L'], ['raven', 'R'], ['dan', 'R']],
      ] },
      { at: 3300, waves: [
        [['ghoul', 'R'], ['digger', 'L'], ['raven', 'R']],
        [['mikey', 'L'], ['tony', 'R'], ['raven', 'L'], ['ghoul', 'R']],
      ] },
      { at: 3980, waves: [
        [['digger', 'R'], ['digger', 'L'], ['raven', 'R']],
        [['ghoul', 'L'], ['stelko', 'R'], ['raven', 'R'], ['carol', 'L']],
      ] },
      { at: 4560, boss: true }, // the open grave
    ],
    props: [
      ['trash', 420, 186, ['food', 'pierogi']],
      ['urn', 860, 186, ['weapon', 'lantern']],
      ['urn', 1120, 187, ['food', 'haluski']],
      ['urn', 1480, 186, ['food', 'cash']],
      ['urn', 1760, 186, ['weapon', 'spade']],
      ['urn', 2120, 188, ['food', 'citychicken']],
      ['urn', 2460, 186, ['food', 'haluski']],
      ['urn', 2980, 186, ['weapon', 'lantern']],
      ['urn', 3260, 187, ['food', 'towel']],
      ['urn', 3620, 186, ['food', 'citychicken']],
      ['urn', 3900, 186, ['food', 'pierogi']],
      ['urn', 4320, 187, ['food', 'haluski']],
      ['urn', 4880, 186, ['food', 'citychicken']],
    ],
    items: [
      ['weapon', 'pipe', 360, 240],
      ['weapon', 'lantern', 1040, 246],
      ['weapon', 'spade', 1980, 238],
      ['weapon', 'bat', 2800, 244],
      ['weapon', 'lantern', 3500, 240],
      ['weapon', 'spade', 4420, 236],
    ],
    boss: {
      id: 'gus',
      lines: [
        ['GRAVEDIGGER GUS', "SHHH. YINZ'LL WAKE THE NEIGHBORS."],
        ['GRAVEDIGGER GUS', "FORTY YEARS I DUG HOLES IN THIS HILL. TONIGHT I DIG UP SOMETHIN' FER ME."],
        ['STOSH', "THAT LOOT BELONGS TO THE NEIGHBORHOOD, BUD. PUT THE SHOVEL DAHN."],
        ['GRAVEDIGGER GUS', "I GOT A SPOT PICKED OUT FER YOU. SIX FEET, NICE VIEW."],
      ],
    },
  };
})(window.Y);
