'use strict';
// Game data: character looks, weapons, food, enemy roster. Add new levels' content here.
(function (Y) {
  // ------------------------------------------------------------------ looks
  Y.STYLES = {
    // Our hero: Stosh Kowalski — black & gold toboggan, mullet, big 'stache,
    // black-and-gold jersey over a thermal, jeans, work boots, gold towel on the shoulder.
    stosh: {
      scale: 1.13, bulk: 1.1, belly: 0.75,
      skin: '#f0bf8e', shirt: '#17171c', trim: '#ffb612', sleeveStripe: '#ffb612',
      sleeves: 'long', sleeveColor: '#17171c', sleeveColor2: '#9a9aa2',
      pants: '#3d5f95', shoes: '#7a4a22', shoeSole: '#3a2410', belt: '#3a2410',
      torso: 'jersey', towel: true,
      head: { hair: 'mullet', hairColor: '#7a4520', hat: 'toboggan', hatColor: '#141414', hatColor2: '#ffb612', stache: true, stacheColor: '#5e3216', calm: true },
    },
    jagoff: {
      scale: 1.0, bulk: 1.0, skin: '#e3b088', shirt: '#6e7080', pants: '#2c3550', shoes: '#e8e8e8', shoeSole: '#999999',
      torso: 'hoodie', sleeves: 'long',
      head: { hair: 'buzz', hairColor: '#2a1c10', hat: 'beanie', hatColor: '#2a3a6a', stubble: true },
    },
    jagoffJr: {
      scale: 1.0, bulk: 0.95, skin: '#c98e62', shirt: '#a42a2a', pants: '#3a3a40', shoes: '#1a1a1a', shoeSole: '#e0e0e0',
      torso: 'hoodie', sleeves: 'long',
      head: { hair: 'buzz', hairColor: '#1a1010', hat: 'cap', hatColor: '#202020', backwards: true },
    },
    vinny: {
      scale: 1.02, bulk: 0.95, skin: '#d6a070', shirt: '#1c1c1e', inner: '#f4f4f4', chain: true,
      pants: '#5a5a66', shoes: '#101010', torso: 'leather', sleeves: 'long',
      head: { hair: 'slick', hairColor: '#0e0e12', stubble: true },
    },
    nan: {
      scale: 0.95, bulk: 0.95, skin: '#f2c6a4', shirt: '#6a2c8e', pants: '#6a2c8e', shoes: '#f0f0f0', shoeSole: '#c0c0c0',
      torso: 'track', sleeves: 'long', tattoo: null,
      head: { hair: 'curlers', hairColor: '#b8a8a0', glasses: true, lipstick: true, calm: false },
    },
    kevin: {
      scale: 1.03, bulk: 1.15, belly: 1.1, skin: '#f0c8a8', shirt: '#4b2e1e', trim: '#ff5a00', sleeveStripe: '#ff5a00',
      sleeves: 'short', pants: '#40506a', shoes: '#ffffff', shoeSole: '#999999', torso: 'jersey',
      head: { hair: 'buzz', hairColor: '#a06030', hat: 'cap', hatColor: '#ff5a00', beard: true, beardColor: '#a06030' },
    },
    dan: {
      scale: 1.05, bulk: 1.1, belly: 0.6, skin: '#e0a882', shirt: '#7a7a82', vest: '#ff7a10', sleeves: 'long',
      pants: '#34405a', shoes: '#6a4020', torso: 'vest',
      head: { hair: 'buzz', hairColor: '#5a3a20', hat: 'hardhat', hatColor: '#ffffff', beard: true, beardColor: '#6a4428' },
    },
    pauly: {
      scale: 1.0, bulk: 1.1, belly: 1.0, skin: '#f0c098', shirt: '#b02a2a', sleeves: 'long', pants: '#585860', shoes: '#4a3020',
      torso: 'flannel',
      head: { hair: 'combover', hairColor: '#4a3a30', glasses: true, stache: true, stacheColor: '#4a3a30' },
    },
    mikey: {
      scale: 1.0, bulk: 0.95, skin: '#e8b890', shirt: '#151515', sleeves: 'none', pants: '#2a3a5a', shoes: '#111111', shoeSole: '#555555',
      torso: 'leathervest', tattoo: '#2a5aa0',
      head: { hair: 'mohawk', hairColor: '#40d040', stubble: true },
    },
    stelko: {
      scale: 1.48, bulk: 1.5, belly: 1.2, skin: '#e09a78', shirt: '#d8d4cc', sleeves: 'long',
      pants: '#2a4a7a', shoes: '#3a2814', torso: 'overalls', gloves: '#7a5a30',
      head: { hair: 'bald', hairColor: '#3a2410', beard: true, beardColor: '#3a2410' },
    },
    boss: {
      scale: 1.62, bulk: 1.45, belly: 1.1, skin: '#e8b48c', shirt: '#2a1a14', coat: '#7a5230', fur: '#e6d2b0', inner: '#6a0e18',
      sleeves: 'long', sleeveColor: '#7a5230', pants: '#18181c', shoes: '#0c0c0c', torso: 'furcoat', chain: true, rings: true,
      head: { hair: 'pomp', hairColor: '#141418', shades: true, cigar: true },
    },
  };

  // ------------------------------------------------------------------ weapons
  // dmg, reach, uses, swing timing. throwDmg>0 => throwable with the special button.
  Y.WEAPONS = {
    pipe:    { name: 'LEAD PIPE',       dmg: 12, reach: 38, uses: 10, dur: 24, active: [9, 13], kd: false, stun: 24, sfx: 'clang', throwDmg: 0 },
    bat:     { name: 'BASEBALL BAT',    dmg: 15, reach: 42, uses: 8,  dur: 26, active: [10, 14], kd: true, sfx: 'thwack', throwDmg: 0 },
    stick:   { name: 'HOCKEY STICK',    dmg: 11, reach: 48, uses: 10, dur: 24, active: [9, 14], kd: false, stun: 22, sfx: 'thwack', throwDmg: 0 },
    knife:   { name: 'KNIFE',           dmg: 9,  reach: 28, uses: 14, dur: 15, active: [4, 7], kd: false, stun: 16, sfx: 'slash', throwDmg: 20, stab: true },
    skillet: { name: 'CAST-IRON SKILLET', dmg: 16, reach: 30, uses: 7, dur: 26, active: [10, 14], kd: true, sfx: 'bong', throwDmg: 18 },
    chair:   { name: 'PARKING CHAIR',   dmg: 20, reach: 36, uses: 4,  dur: 32, active: [13, 18], kd: true, sfx: 'crash', throwDmg: 22 },
    bottle:  { name: 'BEER BOTTLE',     dmg: 10, reach: 26, uses: 2,  dur: 18, active: [6, 9], kd: false, stun: 20, sfx: 'thwack', throwDmg: 14, breakSfx: 'glass' },
    shovel:  { name: 'SNOW SHOVEL',     dmg: 13, reach: 46, uses: 9,  dur: 28, active: [11, 16], kd: true, sfx: 'clang', throwDmg: 0 },
  };

  // ------------------------------------------------------------------ food & goodies
  Y.FOODS = {
    pierogi: { name: 'PIEROGIES', heal: 20 },
    cookies: { name: 'COOKIE TABLE', heal: 12 },
    chippedham: { name: 'CHIPPED HAM SAMMICH', heal: 35 },
    sammich: { name: "SAMMICH W/ FRIES ON IT", heal: 100 },
    cash: { name: "JAGOFF'S WALLET", score: 1000 },
    towel: { name: 'GOLD TOWEL 1-UP', life: 1 },
  };

  // ------------------------------------------------------------------ enemy roster
  // range: preferred melee distance. aggr: chance to take an attack token.
  Y.ETYPES = {
    jagoff:   { name: 'JAGOFF', style: 'jagoff', hp: 30, speed: 1.0, range: 24, aggr: 0.45, cool: [50, 100], score: 300,
                attacks: ['punch', 'punch', 'hook'], quips: ['JAGOFF!', "C'MERE YINZ!", 'GIT AHT!'] },
    jagoffJr: { name: 'JAGOFF JR.', style: 'jagoffJr', hp: 36, speed: 1.2, range: 24, aggr: 0.55, cool: [40, 80], score: 400,
                attacks: ['punch', 'kick'], combo: true, quips: ['MY DAD SAYS YER A JAGOFF', "WHAT'S HAPPENIN'?"] },
    vinny:    { name: 'SLICK VINNY', style: 'vinny', hp: 32, speed: 1.3, range: 26, aggr: 0.5, cool: [45, 85], score: 500,
                attacks: ['slash'], weapon: 'knife', ranged: 'knife', quips: ['NICE TOWEL, PAL', 'I GOT A GUY'] },
    nan:      { name: 'NEBBY NAN', style: 'nan', hp: 34, speed: 1.45, range: 22, aggr: 0.6, cool: [35, 70], score: 500,
                attacks: ['slap', 'slap', 'kick'], quips: ["WHAT'S GOIN' ON AHT HERE?", 'I SEEN YOU!', 'REDD UP YER ROOM!'] },
    kevin:    { name: 'CLEVELAND KEVIN', style: 'kevin', hp: 28, speed: 1.05, range: 24, aggr: 0.25, cool: [60, 110], score: 450,
                attacks: ['punch'], ranged: 'bottle', keepAway: true, quips: ["CLEVELAND'S BETTER!", 'YOUR TOWEL STINKS!'] },
    dan:      { name: 'DETOUR DAN', style: 'dan', hp: 44, speed: 0.9, range: 34, aggr: 0.45, cool: [60, 110], score: 600,
                attacks: ['shovelSwing'], weapon: 'shovel', ranged: 'cone', quips: ["ROAD'S CLOSED, BUDDY", 'DETOUR!', 'CONE ZONE!'] },
    pauly:    { name: 'PARKING CHAIR PAULY', style: 'pauly', hp: 42, speed: 1.0, range: 30, aggr: 0.5, cool: [60, 110], score: 600,
                attacks: ['chairSmash'], weapon: 'chair', ranged: 'chair', quips: ["THAT'S MY SPOT!", 'I SHOVELED IT, I OWN IT!'] },
    mikey:    { name: 'MOHAWK MIKEY', style: 'mikey', hp: 32, speed: 1.6, range: 22, aggr: 0.6, cool: [35, 70], score: 500,
                attacks: ['punch', 'punch', 'kick'], dash: true, quips: ['OI!', 'PUNK ROCK, N\'AT!'] },
    stelko:   { name: 'BIG STELKO', style: 'stelko', hp: 95, speed: 0.75, range: 30, aggr: 0.5, cool: [70, 120], score: 1500,
                attacks: ['axe', 'hug'], armor: true, heavy: true, charge: true, quips: ['I EAT GIRDERS FER BREAKFAST', 'HNNNGH!'] },
    boss:     { name: 'BOSS JAGGERBUSH', style: 'boss', hp: 300, speed: 1.0, range: 34, aggr: 1, cool: [40, 80], score: 10000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
  };
})(window.Y);
