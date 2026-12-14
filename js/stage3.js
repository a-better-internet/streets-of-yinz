'use strict';
// Stage 3 — BELVEDERE'S. Butler Street, Lawrenceville, on 80s night: the street,
// the bar, the game room, and the back-room stage where Keytar Kenny headlines.
(function (Y) {
  const G = Y.BAR_GEO;
  Y.STAGE3 = {
    name: "BELVEDERE'S",
    short: "BELVEDERE'S",
    subtitle: 'STAGE 3',
    theme: 'bar', length: 4700, music: 'bar', snow: false, swatch: '#3a1430',
    difficulty: { dmg: 1.0, hp: 1.0, speed: 1.0, aggr: 1.0, cool: 1.0, tokens: 2, tokensMany: 3, manyAt: 5, proj: 1.0, special: 1.0 },
    story: [
      'SATURDAY NIGHT. LAWRENCEVILLE.',
      '',
      "JAGGERBUSH'S CREW IS HOLED UP AT BELVEDERE'S",
      'ON BUTLER STREET FER 80S NIGHT.',
      '',
      'THE HEADLINER? KEYTAR KENNY.',
      'HE STOLE THE JUKEBOX. HE STOLE THE PIEROGIES.',
      '',
      'TIME TO SHUT DAHN THE SHOW.',
    ],
    storyTitle: ["BELVEDERE'S", 'BUTLER ST, LAWRENCEVILLE'],
    clearLine: 'LAST CALL, JAGOFFS.',
    // Two places, one stage: Butler St (the band thumping through the wall) and, after
    // the side door, the bar itself.
    areas: [
      { camMin: 0, camMax: G.EXT_END - 480, muffle: true, wall: { side: 'R', x: G.WX0, k: G.K },
        door: { x: G.WX0 + G.doorTx, y: Math.round(G.doorDepth) } },
      { camMin: G.INT_X, camMax: G.LEN - 480, indoor: true, wall: { side: 'L', x: G.IW0, k: G.K },
        enter: { x: G.IW0 - G.doorTx, y: Math.round(G.doorDepth) }, caption: ["BELVEDERE'S", 'THROUGH THE SIDE DOOR'] },
    ],
    sections: [
      { at: 150, waves: [ // out on Butler St
        [['hank', 'R'], ['jagoff', 'L']],
        [['rhonda', 'R'], ['jagoffJr', 'L'], ['jagoff', 'R']],
      ] },
      { at: 460, waves: [ // by the doughboy
        [['hank', 'R'], ['rhonda', 'L'], ['vinny', 'R']],
        [['moe', 'R']],
      ] },
      { at: 670, waves: [ // the parking lot — they come out the side door
        [['mikey', 'D'], ['jagoff', 'L']],
        [['vinny', 'D'], ['rhonda', 'L'], ['hank', 'D']],
      ] },
      { at: 1440, waves: [ // the bar
        [['mikey', 'R'], ['hank', 'R'], ['rhonda', 'D']],
        [['pauly', 'R'], ['nan', 'D'], ['jagoffJr', 'R'], ['kevin', 'R']],
      ] },
      { at: 1960, waves: [
        [['moe', 'L'], ['rhonda', 'R'], ['hank', 'R']],
        [['vinny', 'L'], ['mikey', 'R'], ['carol', 'R']],
      ] },
      { at: 2560, waves: [ // game room
        [['tony', 'R'], ['hank', 'L']],
        [['rhonda', 'R'], ['rhonda', 'L'], ['frank', 'R'], ['jagoff', 'L']],
      ] },
      { at: 3200, waves: [
        [['moe', 'R'], ['stelko', 'L']],
        [['mikey', 'R'], ['nan', 'L'], ['hank', 'R'], ['vinny', 'L']],
      ] },
      { at: 4220, boss: true }, // the dance floor
    ],
    props: [
      ['trash', 300, 186, ['food', 'pierogi']],
      ['news', 470, 185, ['weapon', 'bottle']],
      ['trash', 800, 187, ['food', 'cash']],
      ['crate', 900, 186, ['weapon', 'pitcher']],
      ['keg', 1700, 186, ['food', 'wings']],
      ['crate', 1900, 187, ['weapon', 'dart']],
      ['keg', 2240, 186, ['food', 'chippedham']],
      ['crate', 2700, 186, ['weapon', 'cue']],
      ['keg', 2980, 187, ['food', 'towel']],
      ['keg', 3400, 186, ['food', 'wings']],
      ['amp', 3700, 187, ['food', 'sammich']],
      ['amp', 4000, 186, ['weapon', 'stool']],
      ['keg', 4360, 186, ['food', 'pierogi']],
      ['amp', 4640, 188, ['food', 'wings']],
    ],
    items: [
      ['weapon', 'bat', 380, 244],
      ['weapon', 'stool', 1560, 240],
      ['weapon', 'cue', 2300, 246],
      ['weapon', 'dart', 2860, 236],
      ['weapon', 'pitcher', 3560, 244],
    ],
    boss: {
      id: 'kenny',
      lines: [
        ['KEYTAR KENNY', "WELCOME TO 80S NIGHT, BABY! THE BAND'S BEEN WAITIN' FER YOU."],
        ['KEYTAR KENNY', "SAL AND JAGGERBUSH? OPENING ACTS. I'M THE HEADLINER."],
        ['STOSH', 'BUD, NOBODY ASKED FER AN ENCORE.'],
        ['KEYTAR KENNY', 'TOO BAD! HIT IT! ONE, TWO, THREE, FOUR!'],
      ],
    },
  };
})(window.Y);
