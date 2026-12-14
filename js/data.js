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
      torso: 'jersey', towel: true, number: '412',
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
    // ---- Strip District
    frank: {
      scale: 1.06, bulk: 1.2, belly: 0.9, skin: '#e8b090', shirt: '#4a6a90', sleeves: 'short', torso: 'apron', coat: '#eeeae0',
      pants: '#2a2a30', shoes: '#e8c020', shoeSole: '#8a7010',
      head: { hair: 'buzz', hairColor: '#8a8a8a', hat: 'cap', hatColor: '#1e3a6a', stache: true, stacheColor: '#7a7a7a', stubble: true },
    },
    carol: {
      scale: 0.97, bulk: 1.0, belly: 0.5, skin: '#f0c8a8', shirt: '#22a898', inner: '#f090b8', sleeves: 'long', torso: 'jacket',
      pants: '#e4dccb', shoes: '#f2f2f2', shoeSole: '#b0b0b0',
      head: { hair: 'beehive', hairColor: '#e8c860', glasses: true, lipstick: true, earring: true, lashes: true, calm: false },
    },
    tony: {
      scale: 1.42, bulk: 1.45, belly: 1.25, skin: '#d49a6a', shirt: '#f2f0ea', stripe: '#c02424', sleeves: 'short', torso: 'striped',
      pants: '#3a3a44', shoes: '#2a1a10', gloves: '#c8c0a0',
      head: { hair: 'slick', hairColor: '#141210', stache: true, stacheColor: '#141210', hat: 'cap', hatColor: '#1e6a3a' },
    },
    bigsal: {
      scale: 1.6, bulk: 1.55, belly: 1.35, skin: '#e0a880', shirt: '#f4f4f0', sleeves: 'short', torso: 'apron', coat: '#f8f6f0',
      pants: '#303038', shoes: '#1a1a1a', rings: true,
      head: { hair: 'buzz', hairColor: '#1a1414', hat: 'paper', stache: true, stacheColor: '#1a1414', earring: true },
    },
    // ---- Lawrenceville
    hank: {
      scale: 1.0, bulk: 0.9, skin: '#f0c8a8', shirt: '#7a2a2a', inner: '#1e1e1e', innerLogo: '#d8d8d8', sleeves: 'long', torso: 'flannel',
      pants: '#26262c', shoes: '#c03030', shoeSole: '#f0f0f0',
      head: { hair: 'buzz', hairColor: '#5a3a1a', hat: 'beanie', hatColor: '#c89a20', beard: true, beardColor: '#6a4420', glasses: true },
    },
    rhonda: {
      scale: 1.0, bulk: 0.95, skin: '#c88a60', shirt: '#ff3a98', logo: '#ffffff', sleeves: 'none', torso: 'tank', shorts: true,
      pants: '#1c1c24', shoes: '#f4f4f4', skates: true, wheels: '#30d8ff', kneePatch: true,
      head: { hair: 'ponytail', hairColor: '#a01c1c', hat: 'headband', hatColor: '#30d8ff', lipstick: true, lashes: true, calm: false },
    },
    moe: {
      scale: 1.45, bulk: 1.5, belly: 0.9, skin: '#8a5a3a', shirt: '#141418', logo: '#e8e8e8', sleeves: 'short', torso: 'tank',
      pants: '#2a2a32', shoes: '#0c0c0c',
      head: { hair: 'bald', hairColor: '#1a1010', shades: true, stubble: true, earring: true },
    },
    kenny: {
      scale: 1.5, bulk: 1.25, skin: '#f0c098', shirt: '#1a1a1e', inner: '#ff40a0', chain: true, sleeves: 'long',
      pants: '#4a2a7a', shoes: '#f2f2f2', shoeSole: '#ff40a0', torso: 'leather', kneePatch: true,
      head: { hair: 'long', hairColor: '#e8b840', hat: 'headband', hatColor: '#ff40a0', shades: true },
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
    fish:    { name: 'FROZEN FISH',     dmg: 12, reach: 36, uses: 6,  dur: 24, active: [9, 13], kd: false, stun: 26, sfx: 'thwack', throwDmg: 15 },
    salami:  { name: 'HARD SALAMI',     dmg: 11, reach: 32, uses: 9,  dur: 20, active: [7, 11], kd: false, stun: 22, sfx: 'thwack', throwDmg: 0 },
    cue:     { name: 'POOL CUE',        dmg: 12, reach: 54, uses: 7,  dur: 24, active: [8, 13], kd: false, stun: 24, sfx: 'thwack', throwDmg: 0, stab: true, breakSfx: 'break' },
    stool:   { name: 'BAR STOOL',       dmg: 19, reach: 36, uses: 4,  dur: 32, active: [13, 18], kd: true, sfx: 'crash', throwDmg: 22 },
    dart:    { name: 'DARTS',           dmg: 6,  reach: 24, uses: 3,  dur: 14, active: [4, 7], kd: false, stun: 14, sfx: 'slash', throwDmg: 14, stab: true, multiThrow: true },
    pitcher: { name: 'BEER PITCHER',    dmg: 13, reach: 28, uses: 2,  dur: 20, active: [7, 10], kd: true, sfx: 'thwack', throwDmg: 16, breakSfx: 'glass', shatter: true },
  };
  Y.WEAPONS.bottle.shatter = true;

  // ------------------------------------------------------------------ food & goodies
  Y.FOODS = {
    pierogi: { name: 'PIEROGIES', heal: 20 },
    cookies: { name: 'COOKIE TABLE', heal: 12 },
    chippedham: { name: 'CHIPPED HAM SAMMICH', heal: 35 },
    sammich: { name: "SAMMICH W/ FRIES ON IT", heal: 100 },
    cash: { name: "JAGOFF'S WALLET", score: 1000 },
    towel: { name: 'GOLD TOWEL 1-UP', life: 1 },
    cannoli: { name: 'CANNOLI', heal: 25 },
    wings: { name: 'BAR WINGS', heal: 40 },
    fishsammich: { name: 'FISH SAMMICH', heal: 60 },
  };

  // ------------------------------------------------------------------ enemy roster
  // range: preferred melee distance. aggr: chance to take an attack token.
  Y.ETYPES = {
    jagoff:   { name: 'JAGOFF', style: 'jagoff', hp: 30, speed: 1.0, range: 24, aggr: 0.45, cool: [50, 100], score: 300,
                attacks: ['punch', 'punch', 'hook'], quips: ['JAGOFF!', "C'MERE YINZ!", 'GIT AHT!'] },
    jagoffJr: { name: 'JAGOFF JR.', style: 'jagoffJr', hp: 36, speed: 1.2, range: 24, aggr: 0.55, cool: [40, 80], score: 400,
                attacks: ['punch', 'kick'], combo: true, quips: ['MY DAD SAYS YER A JAGOFF', "WHAT'S HAPPENIN'?"] },
    vinny:    { name: 'SLICK VINNY', style: 'vinny', hp: 32, speed: 1.3, range: 26, aggr: 0.5, cool: [45, 85], score: 500,
                attacks: ['slash'], weapon: 'knife', ranged: 'knife', lunge: true, quips: ['NICE TOWEL, PAL', 'I GOT A GUY'] },
    nan:      { name: 'NEBBY NAN', style: 'nan', hp: 34, speed: 1.45, range: 22, aggr: 0.6, cool: [35, 70], score: 500,
                attacks: ['slap', 'slap', 'kick'], leap: true, backflip: true, quips: ["WHAT'S GOIN' ON AHT HERE?", 'I SEEN YOU!', 'REDD UP YER ROOM!'] },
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
    // ---- Strip District
    frank:    { name: 'FISHMONGER FRANK', style: 'frank', hp: 42, speed: 0.95, range: 30, aggr: 0.5, cool: [55, 100], score: 600,
                attacks: ['fishSlap'], weapon: 'fish', ranged: 'fish', quips: ['FRESH OFF THE TRUCK!', 'SMELL THAT? THAT\'S YOU!', 'WHOLE OR FILLETED?'] },
    carol:    { name: 'COUPON CAROL', style: 'carol', hp: 34, speed: 1.25, range: 22, aggr: 0.55, cool: [40, 80], score: 500,
                attacks: ['slap', 'slap', 'kick'], cart: true, quips: ['EXCUSE ME, I WAS HERE FIRST!', 'I HAVE A COUPON FER YINZ!', 'MOVE YER CART!'] },
    tony:     { name: 'BIG TONY', style: 'tony', hp: 100, speed: 0.75, range: 30, aggr: 0.5, cool: [70, 120], score: 1500,
                attacks: ['axe', 'hug'], armor: true, heavy: true, charge: true, quips: ['TWO FER FIVE, PAL', 'HNNNGH!'] },
    bigsal:   { name: 'BIG SAL', style: 'bigsal', hp: 320, speed: 1.0, range: 36, aggr: 1, cool: [40, 80], score: 15000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Lawrenceville
    hank:     { name: 'HIPSTER HANK', style: 'hank', hp: 32, speed: 1.05, range: 24, aggr: 0.3, cool: [55, 100], score: 450,
                attacks: ['punch', 'punch'], ranged: 'can', keepAway: true, quips: ['I LIKED THIS BAR BEFORE IT WAS COOL', "IT'S CRAFT, N'AT", 'IRONICALLY, YER DONE'] },
    rhonda:   { name: 'ROLLER RHONDA', style: 'rhonda', hp: 36, speed: 1.5, range: 22, aggr: 0.6, cool: [35, 70], score: 550,
                attacks: ['punch', 'kick'], combo: true, skate: true, quips: ['JAM ON!', 'HIP CHECK!', 'OUTTA MY LANE!'] },
    moe:      { name: 'BOUNCER MOE', style: 'moe', hp: 110, speed: 0.8, range: 30, aggr: 0.5, cool: [65, 115], score: 1600,
                attacks: ['axe', 'hug'], armor: true, heavy: true, charge: true, quips: ["YER NOT ON THE LIST", 'ID, PAL.', 'LAST CALL.'] },
    kenny:    { name: 'KEYTAR KENNY', style: 'kenny', hp: 360, speed: 1.1, range: 38, aggr: 1, cool: [35, 75], score: 20000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
  };

  // ------------------------------------------------------------------ bosses
  // combo: attack chain from EATK. moves: chance weights for specials. summons: waves called at 62% / 30% hp.
  Y.BOSSES = {
    boss: { combo: ['bossJab', 'bossJab', 'bossUpper'], moves: { charge: 0.55, slam: 0.3 }, chargeSpeed: 5.2,
      summons: [['jagoff', 'jagoffJr'], ['mikey', 'kevin', 'vinny']], summonLine: "GET 'IM, YINZ!", dizzy: 70, portrait: 'boss', color: '#ff6060' },
    bigsal: { weapon: 'cleaver', combo: ['salChop', 'salChop', 'bossUpper'], moves: { roll: 0.45, charge: 0.4, slam: 0.22 }, chargeSpeed: 4.8,
      summons: [['frank', 'carol'], ['tony', 'jagoffJr']], summonLine: 'CLEANUP ON AISLE FIVE!', dizzy: 70, portrait: 'bigsal', color: '#ff8a40' },
    kenny: { weapon: 'keytar', combo: ['kennyJab', 'keytarSwing'], moves: { sonic: 0.5, slide: 0.45, slam: 0.25 }, chargeSpeed: 5.6, chargePose: 'slide',
      summons: [['hank', 'rhonda'], ['rhonda', 'mikey', 'hank']], summonLine: 'HIT IT, BAND!', dizzy: 55, portrait: 'kenny', color: '#ff40a0' },
  };
})(window.Y);
