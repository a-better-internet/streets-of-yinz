'use strict';
// Stage 6 — THE 40TH STREET BRIDGE. Sundown over the Allegheny, Lawrenceville to
// Millvale, the city and its bridges stacked down the river. Big Rusty's job site
// waits at the north end.
(function (Y) {
  Y.STAGE6 = {
    name: '40TH STREET BRIDGE',
    short: '40TH ST BRIDGE',
    subtitle: 'FINAL STAGE',
    theme: 'bridge', length: 5200, music: 'bridge', snow: false, swatch: '#e07040',
    difficulty: { dmg: 1.15, hp: 1.15, speed: 1.08, aggr: 1.15, cool: 0.85, tokens: 3, tokensMany: 3, manyAt: 4, proj: 0.85, special: 0.85 },
    story: [
      'SUNDOWN. 40TH STREET.',
      '',
      "GUS COUGHED UP THE LAST NAME: BIG RUSTY,",
      'THE IRONWORKER WHO BANKROLLED THE WHOLE GANG.',
      '',
      "HE'S CLOSED THE BRIDGE TO MILLVALE AND",
      "HE'S LOADIN' THE LOOT ON A BARGE.",
      '',
      'ONE BRIDGE LEFT TO CROSS.',
    ],
    storyTitle: ['40TH STREET BRIDGE', 'LAWRENCEVILLE TO MILLVALE'],
    clearLine: "THE BRIDGE IS OPEN. WELCOME TO MILLVALE, N'AT.",
    sections: [
      { at: 200, waves: [ // the Lawrenceville end
        [['jagoff', 'R'], ['vinny', 'L'], ['carol', 'R']],
        [['biker', 'R'], ['jagoffJr', 'L']],
      ] },
      { at: 760, waves: [ // past the barricades
        [['riveter', 'R'], ['frank', 'L']],
        [['biker', 'R'], ['tony', 'L'], ['nan', 'R']],
      ] },
      { at: 1360, waves: [
        [['moe', 'R'], ['riveter', 'L'], ['angie', 'R']],
        [['biker', 'L'], ['mikey', 'R'], ['gino', 'R']],
      ] },
      { at: 2060, waves: [ // midspan
        [['stelko', 'R'], ['riveter', 'R'], ['raven', 'L']],
        [['biker', 'R'], ['ghoul', 'L'], ['dan', 'R'], ['nonno', 'L']],
      ] },
      { at: 2760, waves: [
        [['riveter', 'R'], ['riveter', 'L'], ['kevin', 'R']],
        [['biker', 'L'], ['moe', 'R'], ['digger', 'R'], ['carol', 'L']],
      ] },
      { at: 3440, waves: [
        [['tony', 'R'], ['biker', 'L'], ['raven', 'R']],
        [['stelko', 'L'], ['riveter', 'R'], ['ghoul', 'R'], ['angie', 'L']],
      ] },
      { at: 4040, waves: [ // the job site
        [['moe', 'R'], ['riveter', 'L'], ['biker', 'R']],
        [['mikey', 'L'], ['gino', 'R'], ['riveter', 'R'], ['frank', 'L']],
      ] },
      { at: 4620, boss: true }, // at the north pylon
    ],
    props: [
      ['barrel', 380, 186, ['food', 'pierogi']],
      ['trash', 860, 187, ['weapon', 'pipe']],
      ['toolbox', 1180, 186, ['weapon', 'wrench']],
      ['barrel', 1560, 186, ['food', 'citychicken']],
      ['crate', 1900, 186, ['food', 'cash']],
      ['toolbox', 2260, 187, ['food', 'haluski']],
      ['barrel', 2620, 186, ['food', 'meatball']],
      ['toolbox', 3060, 186, ['weapon', 'wrench']],
      ['crate', 3380, 187, ['food', 'towel']],
      ['barrel', 3760, 186, ['food', 'chippedham']],
      ['toolbox', 4180, 186, ['food', 'citychicken']],
      ['crate', 4460, 186, ['food', 'pierogi']],
      ['barrel', 5000, 187, ['food', 'haluski']],
    ],
    items: [
      ['weapon', 'pipe', 420, 240],
      ['weapon', 'wrench', 1100, 246],
      ['weapon', 'bat', 1900, 238],
      ['weapon', 'skillet', 2700, 244],
      ['weapon', 'wrench', 3500, 240],
      ['weapon', 'chair', 4300, 236],
    ],
    boss: {
      id: 'rusty',
      lines: [
        ['BIG RUSTY', "THIS BRIDGE IS CLOSED, BUD. CAN'T YINZ READ?"],
        ['BIG RUSTY', 'I BUILT HALF THE STEEL IN THIS TOWN. FIGURED I WAS OWED A LITTLE.'],
        ['STOSH', "YOU AIN'T OWED NOTHIN'. THE NEIGHBORHOOD WANTS ITS STUFF BACK."],
        ['BIG RUSTY', "THEN COME GET IT. I'LL RIVET YOU TO THE RAILIN'."],
      ],
    },
  };
})(window.Y);
