'use strict';
// Stage 10 — CONSTRUCTION JUNCTION. Saturday afternoon inside the salvage warehouse:
// doors, windows, plumbing, lighting, lumber, cabinets, up the forklift ramp and out
// to the loading dock.
(function (Y) {
  Y.STAGE10 = {
    name: 'CONSTRUCTION JUNCTION',
    short: 'CONST. JUNCTION',
    subtitle: 'STAGE 10',
    theme: 'junction', length: 5200, music: 'junction', snow: false, swatch: '#e8780c',
    slope: [[3760, 3980, -0.2]], // the forklift ramp up to the back half
    difficulty: { dmg: 1.25, hp: 1.25, speed: 1.12, aggr: 1.25, cool: 0.8, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.8, special: 0.8 },
    story: [
      'SATURDAY AFTERNOON. POINT BREEZE.',
      '',
      "THE OLD MAN'S LIMO WAS RIDIN' TOO LOW.",
      'BERTRAM DUMPED THE HEAVY BARRELS AT A',
      'SALVAGE WAREHOUSE, BEHIND A WALL OF OLD',
      'DOORS AND TOILETS.',
      '',
      'DEMO DOM RUNS THE LOADING DOCK. HE TEARS',
      'DOWN HOUSES FER FUN AND KEEPS THE GOOD STUFF.',
      '',
      'MIND THE RACKS. THINGS FALL OFF.',
    ],
    storyTitle: ['CONSTRUCTION JUNCTION', 'THE SALVAGE WAREHOUSE'],
    clearLine: "DOM'S DEMOLISHED. THE REST IS HID IN FRICK PARK.",
    sections: [
      { at: 200, waves: [ // checkout
        [['ruth', 'R'], ['jagoff', 'L'], ['phil', 'R']],
        [['larry', 'R'], ['jagoffJr', 'L'], ['ruth', 'L']],
      ] },
      { at: 760, waves: [ // the doors aisle
        [['phil', 'R'], ['larry', 'L']],
        [['ruth', 'L'], ['phil', 'R'], ['hank', 'R'], ['larry', 'L']],
      ] },
      { at: 1400, waves: [ // windows & stained glass
        [['larry', 'R'], ['ruth', 'L'], ['carol', 'R']],
        [['phil', 'L'], ['phil', 'R'], ['darlene', 'R']],
      ] },
      { at: 2060, waves: [ // plumbing: the toilet-seat wall
        [['ruth', 'R'], ['ruth', 'L'], ['phil', 'R']],
        [['terry', 'L'], ['larry', 'R'], ['ruth', 'R'], ['mikey', 'L']],
      ] },
      { at: 2860, waves: [ // lighting
        [['phil', 'R'], ['larry', 'L'], ['raven', 'R']],
        [['stelko', 'L'], ['ruth', 'R'], ['phil', 'R'], ['larry', 'L']],
      ] },
      { at: 3480, waves: [ // lumber racks
        [['larry', 'R'], ['larry', 'L'], ['ruth', 'R']],
        [['phil', 'L'], ['rick', 'R'], ['larry', 'R'], ['ruth', 'L']],
      ] },
      { at: 4120, waves: [ // cabinets & hardware, up the ramp
        [['ruth', 'R'], ['phil', 'L'], ['larry', 'R']],
        [['terry', 'L'], ['phil', 'R'], ['ruth', 'R'], ['larry', 'L']],
      ] },
      { at: 4640, boss: true }, // the loading dock
    ],
    props: [
      ['crate', 360, 186, ['food', 'coffee']],
      ['toilet', 700, 188, ['weapon', 'toiletseat']],
      ['trash', 1060, 187, ['food', 'donut']],
      ['crate', 1500, 186, ['weapon', 'crowbar']],
      ['toilet', 1960, 186, ['food', 'cash']],
      ['toilet', 2240, 190, ['weapon', 'plunger']],
      ['toolbox', 2600, 186, ['food', 'hotdog']],
      ['crate', 3000, 186, ['food', 'towel']],
      ['crate', 3440, 187, ['weapon', 'lumber']],
      ['toolbox', 3700, 186, ['food', 'pierogi']],
      ['toilet', 4300, 187, ['food', 'pizza']],
      ['crate', 4980, 186, ['food', 'pop']],
    ],
    items: [
      ['weapon', 'toiletseat', 420, 240],
      ['weapon', 'plunger', 1160, 246],
      ['weapon', 'lumber', 1900, 238],
      ['weapon', 'toiletseat', 2400, 250],
      ['weapon', 'crowbar', 3200, 244],
      ['weapon', 'pipe', 3600, 240],
      ['weapon', 'wrench', 4400, 236],
    ],
    boss: {
      id: 'dom',
      lines: [
        ['DEMO DOM', "WE'RE CLOSED, PAL. DONATIONS ONLY TILL FOUR."],
        ['STOSH', "I'M HERE FER WHAT WAS IN PETE'S BARRELS."],
        ['DEMO DOM', "EVERYTHING IN HERE GOT A SECOND LIFE. EXCEPT YOU."],
        ['DEMO DOM', 'TIME FER A GUT REHAB!'],
      ],
    },
  };
})(window.Y);
