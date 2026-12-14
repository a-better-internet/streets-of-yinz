'use strict';
// Stage 3 — BELVEDERE'S. Butler Street, Lawrenceville, on 80s night: the street,
// the bar, the game room, and the back-room stage where Keytar Kenny headlines.
(function (Y) {
  Y.STAGE3 = {
    name: "BELVEDERE'S",
    short: "BELVEDERE'S",
    subtitle: 'STAGE 3',
    theme: 'bar', length: 4200, music: 'bar', snow: false, swatch: '#3a1430',
    difficulty: { dmg: 1.0, hp: 1.0, speed: 1.0, aggr: 1.0, cool: 1.0, tokens: 2, tokensMany: 3, manyAt: 5, proj: 1.0, special: 1.0 },
    story: [
      'SATURDAY NIGHT. LAWRENCEVILLE.',
      '',
      "THE LAST OF THE GANG IS HOLED UP AT BELVEDERE'S",
      'ON BUTLER STREET FER 80S NIGHT.',
      '',
      'THE HEADLINER? KEYTAR KENNY.',
      'HE STOLE THE JUKEBOX. HE STOLE THE PIEROGIES.',
      '',
      'TIME TO SHUT DAHN THE SHOW.',
    ],
    storyTitle: ["BELVEDERE'S", 'BUTLER ST, LAWRENCEVILLE'],
    clearLine: 'LAST CALL, JAGOFFS.',
    sections: [
      { at: 200, waves: [ // out on Butler St
        [['hank', 'R'], ['jagoff', 'L']],
        [['rhonda', 'R'], ['jagoffJr', 'L'], ['jagoff', 'R']],
      ] },
      { at: 760, waves: [ // the front door
        [['hank', 'R'], ['rhonda', 'L'], ['vinny', 'R']],
        [['moe', 'R']],
      ] },
      { at: 1300, waves: [ // the bar
        [['mikey', 'L'], ['hank', 'R'], ['rhonda', 'R']],
        [['pauly', 'R'], ['nan', 'L'], ['jagoffJr', 'R'], ['kevin', 'L']],
      ] },
      { at: 1900, waves: [
        [['moe', 'L'], ['rhonda', 'R'], ['hank', 'R']],
        [['vinny', 'L'], ['mikey', 'R'], ['carol', 'R']],
      ] },
      { at: 2460, waves: [ // game room
        [['tony', 'R'], ['hank', 'L']],
        [['rhonda', 'R'], ['rhonda', 'L'], ['frank', 'R'], ['jagoff', 'L']],
      ] },
      { at: 3000, waves: [
        [['moe', 'R'], ['stelko', 'L']],
        [['mikey', 'R'], ['nan', 'L'], ['hank', 'R'], ['vinny', 'L']],
      ] },
      { at: 3720, boss: true }, // the dance floor
    ],
    props: [
      ['trash', 300, 186, ['food', 'pierogi']],
      ['news', 470, 185, ['weapon', 'bottle']],
      ['trash', 700, 187, ['food', 'cash']],
      ['keg', 1080, 186, ['food', 'wings']],
      ['crate', 1400, 187, ['weapon', 'pitcher']],
      ['keg', 1700, 186, ['food', 'chippedham']],
      ['crate', 2060, 186, ['weapon', 'dart']],
      ['keg', 2280, 187, ['food', 'towel']],
      ['crate', 2600, 186, ['weapon', 'cue']],
      ['keg', 2900, 186, ['food', 'wings']],
      ['amp', 3180, 187, ['food', 'sammich']],
      ['amp', 3560, 186, ['weapon', 'stool']],
      ['keg', 3900, 186, ['food', 'pierogi']],
      ['amp', 4380, 188, ['food', 'wings']],
    ],
    items: [
      ['weapon', 'bat', 380, 244],
      ['weapon', 'stool', 1200, 240],
      ['weapon', 'cue', 1960, 246],
      ['weapon', 'dart', 2520, 236],
      ['weapon', 'pitcher', 3100, 244],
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
