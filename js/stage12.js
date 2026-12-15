'use strict';
// Stage 12 — JERRY'S RECORDS. Out front on Murray Avenue, up the stairs (COME ON UP!),
// then aisle after aisle of browser bins: the counter, rock A to Z, heavy metal and
// punk, soul, blues and jazz, the teal new-arrival cards, soundtracks and classical by
// the ladder, and the back corner where Vinyl Vic makes his stand.
(function (Y) {
  const G = Y.RECORDS_GEO;
  Y.STAGE12 = {
    name: "JERRY'S RECORDS",
    short: "JERRY'S RECORDS",
    subtitle: 'STAGE 12',
    theme: 'records', length: G.LEN, music: 'records', snow: false, swatch: '#c81e1a',
    difficulty: { dmg: 1.28, hp: 1.28, speed: 1.14, aggr: 1.28, cool: 0.79, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.79, special: 0.79 },
    story: [
      'MONDAY MORNING. SQUIRREL HILL.',
      '',
      "THE OLD MAN'S CASH IS STUFFED IN RECORD",
      'SLEEVES, FILED AWAY IN A RECORD STORE',
      'WITH A MILLION RECORDS IN IT.',
      '',
      "VINYL VIC, THE GANG'S FENCE, IS UP THERE",
      "WITH HIS CREW, PULLIN' 'EM OUT OF THE BINS.",
      '',
      'COME ON UP, STOSH.',
    ],
    storyTitle: ["JERRY'S RECORDS", 'SQUIRREL HILL'],
    clearLine: "VIC SPILLS IT: THE REST OF THE LOOT IS AT THE OLD FURNACES.",
    // Two places, one stage: the sidewalk out front, and (up the stairs) the store.
    areas: [
      { camMin: 0, camMax: G.EXT_END - 480, door: { x: G.DOOR_X, y: Y.BASE_Y + 10 } },
      { camMin: G.INT_X, camMax: G.LEN - 480, indoor: true, enter: { x: G.INT_X + 60, y: Y.BASE_Y + 14 }, caption: ["JERRY'S RECORDS", 'COME ON UP!'] },
    ],
    sections: [
      { at: 150, waves: [ // out on the sidewalk
        [['dave', 'R'], ['jagoff', 'L'], ['artie', 'R']],
        [['pauline', 'R'], ['hank', 'L']],
      ] },
      { at: G.INT_X + 80, waves: [ // the counter
        [['dave', 'R'], ['artie', 'R'], ['jagoffJr', 'R']],
        [['pauline', 'R'], ['dave', 'R'], ['mikey', 'R']],
      ] },
      { at: 1620, waves: [ // rock, A to Z
        [['artie', 'R'], ['dave', 'L'], ['rhonda', 'R']],
        [['pauline', 'L'], ['dave', 'R'], ['artie', 'R'], ['mikey', 'L']],
      ] },
      { at: 2400, waves: [ // soul, blues, jazz
        [['artie', 'R'], ['pauline', 'L'], ['dave', 'R']],
        [['moe', 'L'], ['dave', 'R'], ['artie', 'R'], ['pauline', 'L']],
      ] },
      { at: 3080, waves: [ // new arrivals
        [['dave', 'R'], ['dave', 'L'], ['artie', 'R']],
        [['hank', 'L'], ['pauline', 'R'], ['artie', 'R'], ['dave', 'L']],
      ] },
      { at: 3700, waves: [ // soundtracks & classical
        [['artie', 'R'], ['dave', 'L'], ['bertram', 'R']],
        [['stelko', 'L'], ['dave', 'R'], ['pauline', 'R'], ['kevin', 'L']],
      ] },
      { at: 4440, boss: true }, // the back corner
    ],
    props: [
      ['trash', 230, 186, ['food', 'coffee']],
      ['crate', 480, 190, ['weapon', 'record']],
      ['bin', 1300, 188, ['food', 'pizza']],
      ['bin', 1760, 186, ['weapon', 'micstand']],
      ['crate', 2100, 190, ['food', 'cash']],
      ['bin', 2560, 186, ['food', 'pierogi']],
      ['bin', 2900, 187, ['weapon', 'record']],
      ['crate', 3260, 186, ['food', 'towel']],
      ['bin', 3560, 188, ['food', 'pop']],
      ['crate', 3940, 186, ['weapon', 'crate']],
      ['bin', 4240, 187, ['food', 'pizza']],
      ['turntable', 4800, 186, ['food', 'kielbasa']],
    ],
    items: [
      ['weapon', 'record', 380, 240],
      ['weapon', 'micstand', 1400, 246],
      ['weapon', 'record', 2000, 238],
      ['weapon', 'accordion', 2700, 244],
      ['weapon', 'crate', 3400, 240],
      ['weapon', 'record', 4100, 236],
    ],
    boss: {
      id: 'vic',
      lines: [
        ['VINYL VIC', "WE'RE CLOSED FER INVENTORY, MAN. COME BACK SATURDAY."],
        ['STOSH', "I'M NOT HERE TO BROWSE, VIC."],
        ['VINYL VIC', "A MILLION RECORDS IN HERE, AND YOU WANNA BE THE B-SIDE?"],
        ['VINYL VIC', "LET'S SEE IF YOU CAN KEEP UP WITH THE BEAT!"],
      ],
    },
  };
})(window.Y);
