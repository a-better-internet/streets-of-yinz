'use strict';
// Stage 11 — JERRY'S RECORDS. After hours in the record store: rock, jazz & soul, the
// polka and dollar bins, classical, the back hall of unpriced crates, and the vault.
(function (Y) {
  Y.STAGE11 = {
    name: "JERRY'S RECORDS",
    short: "JERRY'S RECORDS",
    subtitle: 'STAGE 11',
    theme: 'records', length: 5000, music: 'records', snow: false, swatch: '#c060ff',
    difficulty: { dmg: 1.28, hp: 1.28, speed: 1.14, aggr: 1.28, cool: 0.79, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.79, special: 0.79 },
    story: [
      'SUNDAY NIGHT. SQUIRREL HILL.',
      '',
      "THE OLD MAN'S CASH IS HID IN RECORD SLEEVES",
      'IN THE BACK OF A RECORD STORE, A MILLION',
      "RECORDS DEEP. THE STORE'S CLOSED.",
      '',
      'VINYL VIC, THE GANG\'S FENCE, IS IN THE',
      'VAULT WITH HIS CREW, SPINNIN\' AND COUNTIN\'.',
      '',
      'DROP THE NEEDLE, STOSH.',
    ],
    storyTitle: ["JERRY'S RECORDS", 'AFTER HOURS'],
    clearLine: 'VIC SPILLS IT: THE OLD MAN. THE RESERVOIR. SUNUP.',
    sections: [
      { at: 200, waves: [ // the counter
        [['dave', 'R'], ['jagoff', 'L'], ['artie', 'R']],
        [['pauline', 'R'], ['dave', 'L'], ['hank', 'R']],
      ] },
      { at: 760, waves: [ // rock & pop
        [['artie', 'R'], ['dave', 'L'], ['rhonda', 'R']],
        [['pauline', 'L'], ['dave', 'R'], ['artie', 'R'], ['mikey', 'L']],
      ] },
      { at: 1500, waves: [ // jazz & soul
        [['artie', 'R'], ['pauline', 'L'], ['dave', 'R']],
        [['moe', 'L'], ['dave', 'R'], ['artie', 'R'], ['pauline', 'L']],
      ] },
      { at: 2300, waves: [ // polka & the dollar bins
        [['pauline', 'R'], ['pauline', 'L'], ['dave', 'R']],
        [['angie', 'L'], ['pauline', 'R'], ['artie', 'R'], ['nonno', 'L']],
      ] },
      { at: 3000, waves: [ // classical & soundtracks
        [['artie', 'R'], ['dave', 'L'], ['bertram', 'R']],
        [['dave', 'L'], ['artie', 'R'], ['pauline', 'R'], ['kevin', 'L']],
      ] },
      { at: 3700, waves: [ // the back hall
        [['dave', 'R'], ['artie', 'L'], ['pauline', 'R']],
        [['stelko', 'L'], ['dave', 'R'], ['artie', 'R'], ['pauline', 'L']],
      ] },
      { at: 4420, boss: true }, // the vault
    ],
    props: [
      ['bin', 360, 186, ['food', 'coffee']],
      ['bin', 700, 188, ['weapon', 'record']],
      ['trash', 1100, 187, ['food', 'pizza']],
      ['bin', 1600, 186, ['weapon', 'micstand']],
      ['crate', 1960, 190, ['food', 'cash']],
      ['bin', 2300, 186, ['food', 'pierogi']],
      ['bin', 2700, 187, ['weapon', 'record']],
      ['crate', 3100, 186, ['food', 'towel']],
      ['bin', 3480, 188, ['food', 'pop']],
      ['crate', 3800, 186, ['weapon', 'crate']],
      ['bin', 4180, 187, ['food', 'pizza']],
      ['amp', 4760, 186, ['food', 'kielbasa']],
    ],
    items: [
      ['weapon', 'record', 440, 240],
      ['weapon', 'micstand', 1160, 246],
      ['weapon', 'record', 1900, 238],
      ['weapon', 'accordion', 2500, 244],
      ['weapon', 'crate', 3240, 240],
      ['weapon', 'record', 4000, 236],
    ],
    boss: {
      id: 'vic',
      lines: [
        ['VINYL VIC', "STORE'S CLOSED, MAN. COME BACK SATURDAY."],
        ['STOSH', "I'M NOT HERE TO BROWSE, VIC."],
        ['VINYL VIC', "ALL THIS CASH, AND ALL THESE RECORDS... AND YOU WANNA BE THE B-SIDE?"],
        ['VINYL VIC', 'LET\'S SEE IF YOU CAN KEEP UP WITH THE BEAT!'],
      ],
    },
  };
})(window.Y);
