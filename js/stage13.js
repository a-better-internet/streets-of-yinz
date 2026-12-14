'use strict';
// Stage 13 — THE SQUIRREL HILL TUNNEL. Outbound on the Parkway East at rush hour: in
// through the west portal and on through the bore, between two lanes of cars that have
// not moved in twenty minutes, to the far portal and the last of the daylight.
(function (Y) {
  const G = Y.TUNNEL_GEO;
  Y.STAGE13 = {
    name: 'SQUIRREL HILL TUNNEL',
    short: 'THE TUNNEL',
    subtitle: 'STAGE 13',
    theme: 'tunnel', length: G.LEN, music: 'tunnel', snow: false, swatch: '#d8a040',
    difficulty: { dmg: 1.3, hp: 1.3, speed: 1.15, aggr: 1.3, cool: 0.78, tokens: 3, tokensMany: 4, manyAt: 4, proj: 0.78, special: 0.78 },
    story: [
      'MONDAY. 5:15 P.M. THE PARKWAY EAST.',
      '',
      "THE OLD MAN'S LIMO MADE FOR THE PARKWAY",
      'AT RUSH HOUR. IT GOT AS FAR AS THE',
      'SQUIRREL HILL TUNNEL. NOBODY IS MOVIN\'.',
      '',
      'HE PAID A FEW DRIVERS TO KEEP YINZ BACK.',
      'THEY ARE ALREADY OUTTA THEIR CARS.',
      '',
      'WALK IT, STOSH.',
    ],
    storyTitle: ['SQUIRREL HILL TUNNEL', 'OUTBOUND, RUSH HOUR'],
    clearLine: "THE OLD MAN RAN FER IT ON FOOT. HE'S HEADED FER THE OLD FURNACES.",
    sections: [
      { at: 160, waves: [ // the approach
        [['connie', 'R'], ['jagoff', 'L'], ['roy', 'R']],
        [['lou', 'R'], ['jagoffJr', 'L'], ['connie', 'L']],
      ] },
      { at: 760, waves: [ // in through the portal
        [['roy', 'R'], ['dan', 'L'], ['connie', 'R']],
        [['lou', 'L'], ['connie', 'R'], ['roy', 'R'], ['kevin', 'L']],
      ] },
      { at: 1460, waves: [
        [['lou', 'R'], ['connie', 'L'], ['vinny', 'R']],
        [['terry', 'L'], ['connie', 'R'], ['lou', 'R'], ['roy', 'L']],
      ] },
      { at: 2160, waves: [ // the halfway mark
        [['connie', 'R'], ['connie', 'L'], ['roy', 'R']],
        [['pauly', 'L'], ['lou', 'R'], ['darlene', 'R'], ['connie', 'L']],
      ] },
      { at: 2860, waves: [
        [['roy', 'R'], ['lou', 'L'], ['biker', 'R']],
        [['moe', 'L'], ['connie', 'R'], ['roy', 'R'], ['lou', 'L']],
      ] },
      { at: 3560, waves: [
        [['connie', 'R'], ['roy', 'L'], ['dan', 'R']],
        [['tony', 'L'], ['lou', 'R'], ['connie', 'R'], ['roy', 'L']],
      ] },
      { at: 4240, waves: [ // by the Old Man's empty limo
        [['bertram', 'R'], ['lou', 'L'], ['connie', 'R']],
        [['terry', 'L'], ['roy', 'R'], ['lou', 'R'], ['bertram', 'L'], ['connie', 'R']],
      ] },
      { at: 4920, boss: true }, // the east portal
    ],
    props: [
      ['barrel', 300, 186, ['food', 'coffee']],
      ['barrel', 640, 187, ['weapon', 'tireiron']],
      ['trash', 1000, 186, ['food', 'hotdog']],
      ['toolbox', 1400, 188, ['weapon', 'hubcap']],
      ['barrel', 1820, 186, ['food', 'fries']],
      ['trash', 2240, 187, ['food', 'cash']],
      ['barrel', 2620, 186, ['weapon', 'stopsign']],
      ['toolbox', 3000, 188, ['food', 'chipchop']],
      ['barrel', 3400, 186, ['food', 'towel']],
      ['trash', 3800, 187, ['weapon', 'tireiron']],
      ['barrel', 4180, 186, ['food', 'jumbo']],
      ['barrel', 4600, 187, ['food', 'coffee']],
      ['toolbox', 5240, 186, ['food', 'sammich']],
    ],
    items: [
      ['weapon', 'tireiron', 420, 240],
      ['weapon', 'hubcap', 1200, 246],
      ['weapon', 'stopsign', 2000, 238],
      ['weapon', 'bat', 2800, 244],
      ['weapon', 'hubcap', 3600, 240],
      ['weapon', 'chain', 4400, 236],
    ],
    boss: {
      id: 'randy',
      lines: [
        ['ROAD RAGE RANDY', "TWENTY MINUTES I BEEN SITTIN' HERE! TWENTY MINUTES!"],
        ['STOSH', "BUDDY, NOBODY'S MOVIN'. THE OLD MAN'S GETTIN' AWAY."],
        ['ROAD RAGE RANDY', "HE PAID ME A HUNNERT BUCKS TO STOP YINZ. AND I'M IN A MOOD."],
        ['ROAD RAGE RANDY', 'GET OUTTA MY LANE!'],
      ],
    },
  };
})(window.Y);
