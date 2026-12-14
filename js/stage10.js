'use strict';
// Stage 10 — FRICK PARK. Golden hour on the nature trails: down into Fern Hollow,
// along the creek, up the old stone steps, to the Hermit's camp in the clearing.
(function (Y) {
  Y.STAGE10 = {
    name: 'FRICK PARK',
    short: 'FRICK PARK',
    subtitle: 'STAGE 10',
    theme: 'frick', length: 5400, music: 'frick', snow: false, swatch: '#5a8a34',
    slope: [[1500, 2100, 0.2], [3260, 3860, -0.2]], // down into the hollow, up the far side
    difficulty: { dmg: 1.25, hp: 1.27, speed: 1.13, aggr: 1.27, cool: 0.8, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.8, special: 0.8 },
    story: [
      'SUNDAY. GOLDEN HOUR. FRICK PARK.',
      '',
      "DOM SAYS THE REST OF THE OLD MAN'S LOOT",
      'IS BURIED DEEP IN FERN HOLLOW, GUARDED',
      'BY A HERMIT WHO HASN\'T LEFT THE WOODS',
      'SINCE THE STEELERS PLAYED AT THREE RIVERS.',
      '',
      'THE TRAILS ARE FULL OF RUNNERS, BIRDERS,',
      'AND MOUNTAIN BIKERS. NONE OF THEM FRIENDLY.',
    ],
    storyTitle: ['FRICK PARK', 'THE NATURE TRAILS'],
    clearLine: 'THE HERMIT TALKS: THE MONEY IS IN THE RECORD STACKS.',
    sections: [
      { at: 200, waves: [ // the nature center
        [['trina', 'R'], ['bob', 'L'], ['jagoff', 'R']],
        [['dustin', 'R'], ['trina', 'L'], ['bob', 'R']],
      ] },
      { at: 820, waves: [ // into the woods
        [['bob', 'R'], ['trina', 'L'], ['dustin', 'R']],
        [['raven', 'L'], ['trina', 'R'], ['bob', 'R'], ['pam', 'L']],
      ] },
      { at: 1500, waves: [ // down into the hollow
        [['dustin', 'R'], ['dustin', 'L'], ['trina', 'R']],
        [['bob', 'L'], ['ghoul', 'R'], ['trina', 'R'], ['dustin', 'L']],
      ] },
      { at: 2300, waves: [ // the creek and the footbridge
        [['bob', 'R'], ['trina', 'L'], ['carl', 'R']],
        [['stelko', 'L'], ['bob', 'R'], ['dustin', 'R'], ['trina', 'L']],
      ] },
      { at: 3100, waves: [
        [['trina', 'R'], ['trina', 'L'], ['bob', 'R']],
        [['dustin', 'L'], ['digger', 'R'], ['bob', 'R'], ['trina', 'L']],
      ] },
      { at: 3800, waves: [ // up the stone steps
        [['dustin', 'R'], ['bob', 'L'], ['trina', 'R']],
        [['tony', 'L'], ['dustin', 'R'], ['trina', 'R'], ['bob', 'L']],
      ] },
      { at: 4300, waves: [ // the meadow
        [['trina', 'R'], ['dustin', 'L'], ['bob', 'R'], ['raven', 'L']],
      ] },
      { at: 4760, boss: true }, // the Hermit's camp
    ],
    props: [
      ['trash', 340, 187, ['food', 'apple']],
      ['stump', 700, 186, ['weapon', 'branch']],
      ['stump', 1100, 188, ['food', 'trailmix']],
      ['stump', 1640, 186, ['food', 'cash']],
      ['stump', 2000, 190, ['weapon', 'pinecone']],
      ['stump', 2460, 186, ['food', 'pbj']],
      ['stump', 2900, 187, ['food', 'towel']],
      ['stump', 3340, 186, ['weapon', 'branch']],
      ['stump', 3700, 188, ['food', 'apple']],
      ['stump', 4180, 186, ['food', 'pierogi']],
      ['stump', 4500, 187, ['food', 'trailmix']],
      ['stump', 5100, 186, ['food', 'pbj']],
    ],
    items: [
      ['weapon', 'branch', 460, 240],
      ['weapon', 'pinecone', 1240, 246],
      ['weapon', 'stick', 1900, 238],
      ['weapon', 'branch', 2700, 244],
      ['weapon', 'shovel', 3560, 240],
      ['weapon', 'pinecone', 4100, 236],
    ],
    boss: {
      id: 'hermit',
      lines: [
        ['THE HERMIT', 'HALT. YOU STAND IN FERN HOLLOW. FEW WHO ENTER EVER FIND THE BUS STOP AGAIN.'],
        ['STOSH', "I'M JUST HERE FER THE LOOT, BUDDY."],
        ['THE HERMIT', 'THE OLD MAN PAYS ME IN TRAIL MIX AND SILENCE. I WILL NOT BETRAY HIM.'],
        ['THE HERMIT', 'THE FOREST FIGHTS WITH ME!'],
      ],
    },
  };
})(window.Y);
