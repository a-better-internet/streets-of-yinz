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
    // ---- Bloomfield
    angie: {
      scale: 0.98, bulk: 1.0, belly: 0.4, skin: '#e8b48a', shirt: '#c02424', sleeves: 'short', torso: 'apron', coat: '#f4f0e4',
      pants: '#26262c', shoes: '#1a1a1a', shoeSole: '#7a7a7a',
      head: { hair: 'beehive', hairColor: '#1a1210', lipstick: true, earring: true, lashes: true, calm: false },
    },
    gino: {
      scale: 1.0, bulk: 0.95, skin: '#d8a070', shirt: '#1e6a3a', sleeves: 'long', torso: 'track', pants: '#1e6a3a',
      shoes: '#f4f4f4', shoeSole: '#c02424', chain: true,
      head: { hair: 'slick', hairColor: '#120e0c', shades: true, stubble: true },
    },
    nonno: {
      scale: 0.96, bulk: 0.95, belly: 0.6, skin: '#e8b898', shirt: '#6a5a48', inner: '#e8e2d0', sleeves: 'long', torso: 'jacket',
      pants: '#5a4a3a', shoes: '#2a1a10',
      head: { hair: 'bald', hairColor: '#c8c8c8', hat: 'cap', hatColor: '#4a4038', stache: true, stacheColor: '#e8e8e8', glasses: true },
    },
    vito: {
      scale: 1.56, bulk: 1.42, belly: 1.05, skin: '#d8a070', shirt: '#14141a', inner: '#f4f4f0', sleeves: 'long', torso: 'track', pants: '#14141a',
      shoes: '#f4f4f4', shoeSole: '#1e6a3a', chain: true, rings: true,
      head: { hair: 'slick', hairColor: '#0e0c0a', stubble: true, earring: true },
    },
    // ---- Allegheny Cemetery
    raven: {
      scale: 0.98, bulk: 0.9, skin: '#f4e0d8', shirt: '#141418', inner: '#6a1a4a', sleeves: 'long', torso: 'jacket',
      pants: '#141418', shoes: '#0a0a0a', shoeSole: '#3a3a3a', kneePatch: true,
      head: { hair: 'long', hairColor: '#0c0a10', lipstick: true, lashes: true, earring: true, calm: false },
    },
    ghoul: {
      scale: 1.05, bulk: 1.1, belly: 0.5, skin: '#9ab08a', shirt: '#5a4a3a', sleeves: 'long', torso: 'flannel',
      pants: '#3a3a2a', shoes: '#2a2018',
      head: { hair: 'combover', hairColor: '#6a6a5a', stubble: true },
    },
    digger: {
      scale: 1.08, bulk: 1.2, belly: 0.7, skin: '#d8a882', shirt: '#7a6a4a', sleeves: 'long', torso: 'overalls',
      pants: '#3a4a3a', shoes: '#3a2814', gloves: '#6a5a40',
      head: { hair: 'buzz', hairColor: '#5a4a3a', hat: 'beanie', hatColor: '#3a4a2a', beard: true, beardColor: '#6a5a4a' },
    },
    gus: {
      scale: 1.62, bulk: 1.5, belly: 1.15, skin: '#d8a882', shirt: '#5a5a4a', sleeves: 'long', torso: 'overalls',
      pants: '#2e3a2e', shoes: '#2a1a0c', gloves: '#5a4a30',
      head: { hair: 'bald', hairColor: '#8a8a80', beard: true, beardColor: '#a8a8a0', hat: 'beanie', hatColor: '#2a3a22' },
    },
    // ---- 40th Street Bridge
    biker: {
      scale: 1.06, bulk: 1.15, belly: 0.8, skin: '#e0a882', shirt: '#1a1a1a', sleeves: 'none', torso: 'leathervest', tattoo: '#3a6a3a',
      pants: '#22222a', shoes: '#0c0c0c',
      head: { hair: 'long', hairColor: '#5a4a3a', hat: 'bandana', hatColor: '#1a1a1a', beard: true, beardColor: '#5a4a3a', shades: true },
    },
    riveter: {
      scale: 1.04, bulk: 1.1, belly: 0.6, skin: '#d8a070', shirt: '#2a4a7a', sleeves: 'long', torso: 'flannel',
      pants: '#2a3040', shoes: '#4a2a10', gloves: '#7a5a30',
      head: { hair: 'buzz', hairColor: '#2a1a10', hat: 'hardhat', hatColor: '#ffb612', stache: true, stacheColor: '#2a1a10' },
    },
    rusty: {
      scale: 1.7, bulk: 1.6, belly: 1.2, skin: '#e8b090', shirt: '#a02424', inner: '#141414', sleeves: 'long', torso: 'flannel',
      pants: '#2a3a5a', shoes: '#3a2010', gloves: '#6a4a24',
      head: { hair: 'buzz', hairColor: '#c05a1a', hat: 'hardhat', hatColor: '#ffb612', beard: true, beardColor: '#c05a1a' },
    },
    // ---- Millvale
    greg: {
      scale: 1.02, bulk: 1.05, belly: 0.7, skin: '#f0c4a0', shirt: '#2e4a6a', coat: '#6a4426', sleeves: 'long', torso: 'apron', stains: '#e0a020',
      pants: '#2a2a30', shoes: '#4a2e18',
      head: { hair: 'long', hairColor: '#8a4a1e', hat: 'beanie', hatColor: '#c86a1a', beard: true, beardColor: '#8a4a1e', glasses: true },
    },
    rick: {
      scale: 1.06, bulk: 1.15, belly: 0.6, skin: '#d8a070', shirt: '#4a5a6a', vest: '#ff7a10', sleeves: 'long', torso: 'vest',
      pants: '#2a3448', shoes: '#3a2414', gloves: '#c8a050',
      head: { hair: 'buzz', hairColor: '#3a2a1a', hat: 'cap', hatColor: '#3a4a7a', capLogo: '#f4f4f4', stache: true, stacheColor: '#3a2a1a' },
    },
    carl: {
      scale: 1.0, bulk: 1.05, belly: 0.8, skin: '#e0a882', shirt: '#8a3a2a', sleeves: 'long', torso: 'overalls', vest: '#2e4a32',
      pants: '#2e4a32', shoes: '#2e4a32',
      head: { hair: 'buzz', hairColor: '#9a9a90', hat: 'cap', hatColor: '#5a6a3a', beard: true, beardColor: '#a8a8a0' },
    },
    bruno: {
      scale: 1.62, bulk: 1.5, belly: 1.2, skin: '#f0c0a0', shirt: '#d8d0c0', coat: '#5a3a1e', sleeves: 'short', torso: 'apron', stains: '#e0a020',
      pants: '#22262e', shoes: '#1a1a1a', gloves: '#2a2a2a', tattoo: '#3a5a8a',
      head: { hair: 'bald', hairColor: '#c05a1a', beard: true, beardColor: '#c05a1a', earring: true },
    },
    // ---- Sharpsburg
    skyler: {
      scale: 0.96, bulk: 0.88, skin: '#f0c8a8', shirt: '#2a8a8a', sleeves: 'long', torso: 'hoodie', shorts: true,
      pants: '#3a3a44', shoes: '#f4f4f4', shoeSole: '#c02020',
      head: { hair: 'long', hairColor: '#d8b060', hat: 'cap', hatColor: '#c02020', backwards: true },
    },
    darlene: {
      scale: 1.0, bulk: 1.0, belly: 0.4, skin: '#e8b090', shirt: '#141418', inner: '#e8e0d0', sleeves: 'short', torso: 'jacket',
      pants: '#1e2a4a', shoes: '#1a1a1a', tattoo: '#5a2a6a',
      head: { hair: 'ponytail', hairColor: '#c03a1a', lipstick: true, earring: true, lashes: true, calm: false },
    },
    terry: {
      scale: 1.12, bulk: 1.45, belly: 1.0, skin: '#d8a070', shirt: '#c8c0a8', vest: '#1e2a4a', sleeves: 'short', torso: 'overalls',
      pants: '#1e2a4a', shoes: '#2a1a0c', gloves: '#5a5a5a', tattoo: '#3a3a6a',
      head: { hair: 'buzz', hairColor: '#2a1a10', hat: 'cap', hatColor: '#d0a020', beard: true, beardColor: '#2a1a10' },
    },
    pete: {
      scale: 1.6, bulk: 1.5, belly: 1.25, skin: '#f0c0a0', shirt: '#f4f4f0', coat: '#3a8a3a', sleeves: 'short', torso: 'apron', stains: '#8ac040',
      pants: '#2a2a30', shoes: '#f4f4f4', gloves: '#e8e4d8',
      head: { hair: 'buzz', hairColor: '#2a1a10', hat: 'toque', stache: true, stacheColor: '#2a1a10' },
    },
    // ---- Highland Park
    pam: {
      scale: 0.98, bulk: 0.92, skin: '#f0c8a8', shirt: '#c040a0', sleeves: 'long', torso: 'track', pants: '#c040a0',
      shoes: '#f4f4f4', shoeSole: '#40c0ff',
      head: { hair: 'ponytail', hairColor: '#e8c860', hat: 'visor', hatColor: '#ffffff', lipstick: true, lashes: true, earring: true },
    },
    bertram: {
      scale: 1.04, bulk: 0.9, skin: '#f0d0b8', shirt: '#141418', inner: '#f4f4f4', sleeves: 'long', torso: 'longcoat', gloves: '#f4f4f4',
      pants: '#141418', shoes: '#0a0a0a',
      head: { hair: 'slick', hairColor: '#b8b8b0', stache: true, stacheColor: '#b8b8b0', calm: true },
    },
    chip: {
      scale: 1.0, bulk: 0.98, skin: '#f4c8a0', shirt: '#f4f4f0', vest: '#3a6a9a', vestStyle: 'sweater', sleeves: 'short', torso: 'vest',
      pants: '#d8cca0', shoes: '#f4f4f4', shoeSole: '#3a2a1a', gloves: '#f4f4f4',
      head: { hair: 'slick', hairColor: '#c8a060', hat: 'cap', hatColor: '#f4f4f4', capLogo: '#3a6a9a', shades: true },
    },
    elder: {
      scale: 1.55, bulk: 1.35, belly: 1.15, skin: '#ecc0a0', shirt: '#1a1418', coat: '#2a1a2e', fur: '#e8e0d0', inner: '#6a0e18',
      sleeves: 'long', sleeveColor: '#2a1a2e', pants: '#18181c', shoes: '#0c0c0c', torso: 'furcoat', chain: true, rings: true,
      head: { hair: 'slick', hairColor: '#e8e8e8', hat: 'tophat', stache: true, stacheColor: '#f0f0f0', glasses: true, cigar: true },
    },
    // ---- Construction Junction (salvage warehouse)
    ruth: {
      scale: 0.98, bulk: 0.95, skin: '#e8b898', shirt: '#3a6a8a', sleeves: 'long', torso: 'flannel', pants: '#5a6a8a', shoes: '#6a4a2a',
      kneePatch: '#c8b088', gloves: '#e0c060',
      head: { hair: 'ponytail', hairColor: '#8a4a2a', hat: 'bandana', hatColor: '#c02a2a', glasses: true, lipstick: true, earring: true },
    },
    larry: {
      scale: 1.12, bulk: 1.3, belly: 0.8, skin: '#d8a078', shirt: '#c8302a', sleeves: 'long', torso: 'flannel', pants: '#2a3a5a', shoes: '#7a5020',
      gloves: '#c8a050', belt: '#3a2410',
      head: { hair: 'buzz', hairColor: '#6a4020', hat: 'beanie', hatColor: '#e07a10', beard: true, beardColor: '#7a4a20' },
    },
    phil: {
      scale: 1.0, bulk: 1.0, skin: '#f0c8a8', shirt: '#e8e4d8', vest: '#d8ff30', sleeves: 'short', torso: 'vest', pants: '#c8b890', shoes: '#a87a40',
      gloves: '#3a3a3a', tattoo: '#3a5a8a',
      head: { hair: 'slick', hairColor: '#d8b060', hat: 'cap', hatColor: '#1a1a1a', backwards: true, shades: true, stubble: true },
    },
    dom: {
      scale: 1.58, bulk: 1.5, belly: 1.15, skin: '#d89a74', shirt: '#7a7a72', vest: '#ff7a10', sleeves: 'short', torso: 'overalls',
      pants: '#3a3a30', shoes: '#5a3a1a', gloves: '#c8a050', tattoo: '#2a4a2a',
      head: { hair: 'bald', hairColor: '#3a2410', hat: 'hardhat', hatColor: '#ffd020', beard: true, beardColor: '#3a2a1a', glasses: true },
    },
    // ---- Frick Park
    trina: {
      scale: 0.96, bulk: 0.86, skin: '#c88a5a', shirt: '#ff5a8a', sleeves: 'none', torso: 'tank', shorts: true, pants: '#1a1a24',
      shoes: '#40e0a0', shoeSole: '#f4f4f4',
      head: { hair: 'ponytail', hairColor: '#2a1a10', hat: 'headband', hatColor: '#40e0a0', lashes: true, earring: true },
    },
    bob: {
      scale: 1.0, bulk: 1.05, belly: 0.7, skin: '#f0c8a8', shirt: '#8a9a6a', vest: '#6a7a4a', vestStyle: 'pockets', sleeves: 'long', torso: 'vest', shorts: true,
      pants: '#a89a70', shoes: '#6a4a2a', shoeSole: '#2a2a2a',
      head: { hair: 'buzz', hairColor: '#b8b0a0', hat: 'bucket', hatColor: '#c8b888', glasses: true, beard: true, beardColor: '#c8c0b0' },
    },
    dustin: {
      scale: 0.98, bulk: 0.92, skin: '#f0c0a0', shirt: '#2a2a3a', trim: '#e0ff30', sleeveStripe: '#e0ff30', sleeves: 'long', torso: 'jersey', shorts: true,
      pants: '#3a3a44', shoes: '#1a1a1a', shoeSole: '#e0ff30', gloves: '#1a1a1a', kneePatch: '#1a1a1a',
      head: { hair: 'long', hairColor: '#c8903a', hat: 'helmet', hatColor: '#e0ff30', shades: true, stubble: true },
    },
    hermit: {
      scale: 1.56, bulk: 1.35, belly: 0.9, skin: '#d8a880', shirt: '#4a5a3a', coat: '#5a4a2e', fur: '#8a7a5a', inner: '#3a4a2a',
      sleeves: 'long', sleeveColor: '#5a4a2e', pants: '#3a3020', shoes: '#2a1a0c', torso: 'longcoat', kneePatch: '#6a5a3a',
      head: { hair: 'long', hairColor: '#c8c0b0', beard: true, beardColor: '#d8d0c0', hat: 'bucket', hatColor: '#4a5a2a', calm: true },
    },
    // ---- Jerry's Records
    dave: {
      scale: 1.0, bulk: 1.0, belly: 0.5, skin: '#e8b898', shirt: '#2a2a30', sleeves: 'short', torso: 'tank', pants: '#3a4a6a', shoes: '#c02020', shoeSole: '#f4f4f4',
      tattoo: '#3a3a6a',
      head: { hair: 'long', hairColor: '#3a2414', hat: 'beanie', hatColor: '#c87a20', glasses: true, beard: true, beardColor: '#3a2414' },
    },
    artie: {
      scale: 1.04, bulk: 0.94, skin: '#f0d0b8', shirt: '#e8e0cc', vest: '#5a3a2a', vestStyle: 'sweater', sleeves: 'long', torso: 'vest', pants: '#2a2a2a', shoes: '#4a2a14',
      head: { hair: 'slick', hairColor: '#7a7a7a', glasses: true, stache: true, stacheColor: '#7a7a7a', headphones: true, phonesColor: '#1a1a1a', phonesAccent: '#c8a050', calm: true },
    },
    pauline: {
      scale: 1.0, bulk: 1.05, belly: 0.6, skin: '#f2c6a4', shirt: '#f4f0e8', vest: '#c02a2a', vestStyle: 'open', vestTrim: '#2a8a3a', sleeves: 'short', torso: 'vest', pants: '#2a4a8a', shoes: '#1a1a1a',
      head: { hair: 'beehive', hairColor: '#e8c860', lipstick: true, lashes: true, earring: true },
    },
    vic: {
      scale: 1.52, bulk: 1.3, belly: 1.0, skin: '#c88a60', shirt: '#e8c020', coat: '#5a2a7a', fur: '#e8e0f0', inner: '#141418',
      sleeves: 'long', sleeveColor: '#5a2a7a', pants: '#1a1a1e', shoes: '#f4f4f4', shoeSole: '#c02020', torso: 'furcoat', chain: true, rings: true,
      head: { hair: 'pomp', hairColor: '#1a1a1a', shades: true, stache: true, stacheColor: '#1a1a1a', headphones: true, phonesColor: '#c02020', phonesAccent: '#f4f4f4' },
    },
    // ---- Squirrel Hill Tunnel
    connie: {
      scale: 0.98, bulk: 0.94, skin: '#e8b898', shirt: '#2a3a5a', inner: '#f4f0e8', sleeves: 'long', torso: 'jacket', pants: '#2a3a5a', shoes: '#f4f4f4', shoeSole: '#c8c8c8',
      head: { hair: 'ponytail', hairColor: '#5a3418', lipstick: true, lashes: true, earring: true, glasses: true },
    },
    roy: {
      scale: 1.06, bulk: 1.12, belly: 0.7, skin: '#d8a078', shirt: '#6a6a6a', vest: '#e8ff30', vestStyle: 'pockets', sleeves: 'long', torso: 'vest', pants: '#3a4a6a', shoes: '#6a4a2a',
      gloves: '#c8a050', belt: '#2a1a0c',
      head: { hair: 'buzz', hairColor: '#4a3020', hat: 'hardhat', hatColor: '#f4f4f0', beard: true, beardColor: '#6a4a2a', shades: true },
    },
    lou: {
      scale: 1.0, bulk: 1.0, skin: '#f0c8a8', shirt: '#1a1a1a', sleeves: 'long', torso: 'leather', pants: '#2a2a34', shoes: '#141414', gloves: '#1a1a1a', kneePatch: '#3a3a3a',
      head: { hair: 'slick', hairColor: '#2a1a10', hat: 'helmet', hatColor: '#c02020', shades: true, stubble: true },
    },
    randy: {
      scale: 1.56, bulk: 1.45, belly: 1.2, skin: '#e8a888', shirt: '#c02a2a', sleeves: 'long', torso: 'flannel', pants: '#3a4a6a', shoes: '#6a4a20',
      gloves: '#8a5a2a', tattoo: '#2a3a5a', belt: '#2a1a0c',
      head: { hair: 'mullet', hairColor: '#8a5a2a', hat: 'cap', hatColor: '#1a1a1a', capLogo: '#ffb612', backwards: true, shades: true, stache: true, stacheColor: '#8a5a2a' },
    },
    // ---- Carrie Furnace
    sasha: {
      scale: 0.97, bulk: 0.9, skin: '#c88a5a', shirt: '#3a7a5a', sleeves: 'long', torso: 'hoodie', pants: '#2a2a2a', shoes: '#f4f4f4', shoeSole: '#ff40a0', gloves: '#1a1a1a',
      stains: '#ff40a0',
      head: { hair: 'long', hairColor: '#1a1a1a', hat: 'beanie', hatColor: '#ff40a0', lashes: true, earring: true },
    },
    scott: {
      scale: 1.02, bulk: 1.02, skin: '#e8b898', shirt: '#5a6a4a', sleeves: 'long', torso: 'hoodie', pants: '#4a4a3a', shoes: '#3a2a1a', gloves: '#c8a050', kneePatch: '#6a6a5a',
      head: { hair: 'buzz', hairColor: '#6a4a2a', hat: 'beanie', hatColor: '#3a3a3a', stubble: true },
    },
    sid: {
      scale: 1.14, bulk: 1.35, belly: 0.9, skin: '#d89a74', shirt: '#4a4a4a', coat: '#b8bcc4', fur: '#9aa0a8', inner: '#3a3a3a', sleeves: 'long', sleeveColor: '#b8bcc4', torso: 'longcoat',
      pants: '#2a2a2a', shoes: '#2a1a0c', gloves: '#c8a050',
      head: { hair: 'bald', hairColor: '#3a2a1a', hat: 'hardhat', hatColor: '#c8ccd2', beard: true, beardColor: '#5a4a3a', glasses: true },
    },
    // ---- Cathedral of Learning
    gradgreg: {
      scale: 0.98, bulk: 0.92, skin: '#e0b090', shirt: '#6a2a3a', sleeves: 'long', torso: 'hoodie', pants: '#4a5a6a', shoes: '#c8c0b0',
      head: { hair: 'long', hairColor: '#3a2a1a', glasses: true, stubble: true },
    },
    gary: {
      scale: 1.12, bulk: 1.3, belly: 1.0, skin: '#c88a60', shirt: '#8aa0c0', sleeves: 'short', torso: 'shirt', pants: '#1e2638', shoes: '#141414', belt: '#141414',
      head: { hair: 'buzz', hairColor: '#2a2a2a', hat: 'cap', hatColor: '#1e2638', stache: true, stacheColor: '#2a2a2a' },
    },
    mo: {
      scale: 1.0, bulk: 1.05, skin: '#f0c8a8', shirt: '#3a4a6a', inner: '#3a4a6a', sleeves: 'long', torso: 'jacket', pants: '#5a5a5a', shoes: '#2a2a2a', gloves: '#e8d040',
      head: { hair: 'ponytail', hairColor: '#8a4a2a', earring: true, lashes: true },
    },
    norm: {
      scale: 1.5, bulk: 1.36, belly: 1.15, skin: '#e0a888', shirt: '#2e3e5e', inner: '#2e3e5e', sleeves: 'long', torso: 'jacket', pants: '#5a5a5a', shoes: '#1a1a1a',
      gloves: '#e8d040', belt: '#2a1a0c',
      head: { hair: 'buzz', hairColor: '#9a9a9a', hat: 'cap', hatColor: '#2e3e5e', capLogo: '#9a9a9a', stache: true, stacheColor: '#b0b0b0', glasses: true },
    },
    elderF: {
      scale: 1.58, bulk: 1.38, belly: 1.15, skin: '#ecc0a0', shirt: '#1a1418', coat: '#b8bcc4', fur: '#8a8e96', inner: '#6a0e18',
      sleeves: 'long', sleeveColor: '#b8bcc4', pants: '#18181c', shoes: '#0c0c0c', torso: 'furcoat', chain: true, rings: true, stains: '#3a3a3a',
      head: { hair: 'slick', hairColor: '#e8e8e8', hat: 'tophat', stache: true, stacheColor: '#f0f0f0', glasses: true, cigar: true },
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
    rollingpin: { name: 'ROLLING PIN',  dmg: 13, reach: 32, uses: 8,  dur: 22, active: [8, 12], kd: false, stun: 24, sfx: 'thwack', throwDmg: 14 },
    bocce:   { name: 'BOCCE BALL',      dmg: 9,  reach: 22, uses: 3,  dur: 18, active: [6, 9], kd: false, stun: 20, sfx: 'thwack', throwDmg: 18 },
    cane:    { name: "NONNO'S CANE",    dmg: 10, reach: 42, uses: 8,  dur: 22, active: [8, 12], kd: false, stun: 20, sfx: 'thwack', throwDmg: 0, stab: true },
    spade:   { name: 'GRAVE SPADE',     dmg: 14, reach: 46, uses: 8,  dur: 28, active: [11, 16], kd: true, sfx: 'clang', throwDmg: 0 },
    lantern: { name: 'OIL LANTERN',     dmg: 10, reach: 26, uses: 2,  dur: 18, active: [6, 9], kd: false, stun: 20, sfx: 'clang', throwDmg: 20, breakSfx: 'glass', shatter: true },
    wrench:  { name: 'PIPE WRENCH',     dmg: 15, reach: 36, uses: 9,  dur: 26, active: [10, 14], kd: true, sfx: 'clang', throwDmg: 0 },
    growler: { name: 'GROWLER',         dmg: 11, reach: 26, uses: 2,  dur: 18, active: [6, 9], kd: false, stun: 22, sfx: 'thwack', throwDmg: 18, breakSfx: 'glass', shatter: true },
    maul:    { name: 'SPIKE MAUL',      dmg: 19, reach: 38, uses: 6,  dur: 34, active: [14, 19], kd: true, sfx: 'clang', throwDmg: 0 },
    rod:     { name: 'FISHING ROD',     dmg: 9,  reach: 58, uses: 8,  dur: 24, active: [9, 14], kd: false, stun: 22, sfx: 'whoosh', throwDmg: 0 },
    tray:    { name: 'BAR TRAY',        dmg: 11, reach: 30, uses: 7,  dur: 20, active: [7, 11], kd: false, stun: 24, sfx: 'bong', throwDmg: 16 },
    jar:     { name: 'PICKLE JAR',      dmg: 11, reach: 24, uses: 2,  dur: 18, active: [6, 9], kd: false, stun: 22, sfx: 'thwack', throwDmg: 18, breakSfx: 'glass', shatter: true },
    chain:   { name: 'TOW CHAIN',       dmg: 14, reach: 50, uses: 8,  dur: 30, active: [12, 17], kd: true, sfx: 'clang', throwDmg: 0 },
    golfclub: { name: 'GOLF DRIVER',    dmg: 14, reach: 44, uses: 8,  dur: 24, active: [9, 13], kd: true, sfx: 'thwack', throwDmg: 0 },
    plate:   { name: 'FINE CHINA',      dmg: 8,  reach: 22, uses: 2,  dur: 16, active: [5, 8], kd: false, stun: 18, sfx: 'thwack', throwDmg: 16, breakSfx: 'glass', shatter: true, multiThrow: true },
    // Construction Junction
    toiletseat: { name: 'TOILET SEAT',  dmg: 13, reach: 30, uses: 6,  dur: 24, active: [9, 13], kd: false, stun: 26, sfx: 'bong', throwDmg: 18 },
    plunger: { name: 'PLUNGER',         dmg: 9,  reach: 40, uses: 9,  dur: 20, active: [7, 11], kd: false, stun: 26, sfx: 'thwack', throwDmg: 0, stab: true },
    lumber:  { name: '2X4',             dmg: 16, reach: 46, uses: 6,  dur: 30, active: [12, 17], kd: true, sfx: 'thwack', throwDmg: 0, breakSfx: 'break' },
    crowbar: { name: 'CROWBAR',         dmg: 14, reach: 38, uses: 10, dur: 24, active: [9, 13], kd: false, stun: 26, sfx: 'clang', throwDmg: 0 },
    // Frick Park
    branch:  { name: 'FALLEN BRANCH',   dmg: 12, reach: 48, uses: 5,  dur: 28, active: [11, 16], kd: true, sfx: 'thwack', throwDmg: 0, breakSfx: 'break' },
    pinecone: { name: 'PINECONES',      dmg: 5,  reach: 22, uses: 4,  dur: 14, active: [4, 7], kd: false, stun: 14, sfx: 'thwack', throwDmg: 10, multiThrow: true },
    // Jerry's Records
    record:  { name: 'VINYL RECORDS',   dmg: 8,  reach: 26, uses: 5,  dur: 16, active: [5, 8], kd: false, stun: 20, sfx: 'slash', throwDmg: 16, multiThrow: true, shatter: true },
    micstand: { name: 'MIC STAND',      dmg: 14, reach: 50, uses: 8,  dur: 28, active: [11, 16], kd: true, sfx: 'clang', throwDmg: 0 },
    accordion: { name: 'ACCORDION',    dmg: 14, reach: 30, uses: 5,  dur: 28, active: [11, 16], kd: true, sfx: 'bong', throwDmg: 18 },
    crate:   { name: 'MILK CRATE',      dmg: 17, reach: 32, uses: 3,  dur: 30, active: [12, 17], kd: true, sfx: 'crash', throwDmg: 20 },
    // Squirrel Hill Tunnel
    tireiron: { name: 'TIRE IRON',      dmg: 14, reach: 36, uses: 10, dur: 24, active: [9, 13], kd: false, stun: 26, sfx: 'clang', throwDmg: 0 },
    stopsign: { name: 'STOP/SLOW PADDLE', dmg: 13, reach: 50, uses: 7, dur: 28, active: [11, 16], kd: true, sfx: 'bong', throwDmg: 0 },
    hubcap:  { name: 'HUBCAP',          dmg: 10, reach: 26, uses: 4,  dur: 18, active: [6, 9], kd: false, stun: 22, sfx: 'bong', throwDmg: 18 },
    mug:     { name: 'TRAVEL MUG',      dmg: 8,  reach: 22, uses: 2,  dur: 16, active: [5, 8], kd: false, stun: 18, sfx: 'thwack', throwDmg: 14, shatter: true },
    // Carrie Furnace
    rebar:   { name: 'REBAR',           dmg: 14, reach: 48, uses: 9,  dur: 26, active: [10, 15], kd: false, stun: 26, sfx: 'clang', throwDmg: 0 },
    spraycan: { name: 'SPRAY PAINT',    dmg: 7,  reach: 22, uses: 2,  dur: 16, active: [5, 8], kd: false, stun: 18, sfx: 'clang', throwDmg: 14, shatter: true },
    slag:    { name: 'SLAG CHUNK',      dmg: 12, reach: 24, uses: 2,  dur: 20, active: [7, 10], kd: true, sfx: 'thwack', throwDmg: 20, shatter: true },
    // Cathedral of Learning
    mop:     { name: 'MOP',             dmg: 11, reach: 50, uses: 8,  dur: 26, active: [10, 15], kd: false, stun: 26, sfx: 'thwack', throwDmg: 0 },
    flashlight: { name: 'FLASHLIGHT',   dmg: 12, reach: 34, uses: 8,  dur: 22, active: [8, 12], kd: false, stun: 22, sfx: 'clang', throwDmg: 0 },
    textbook: { name: 'TEXTBOOK',       dmg: 9,  reach: 22, uses: 3,  dur: 18, active: [6, 9], kd: false, stun: 22, sfx: 'thwack', throwDmg: 16 },
    keyring: { name: 'RING OF KEYS',    dmg: 6,  reach: 20, uses: 3,  dur: 14, active: [5, 8], kd: false, stun: 18, sfx: 'clang', throwDmg: 14 },
    wetsign: { name: 'WET FLOOR SIGN',  dmg: 12, reach: 44, uses: 6,  dur: 26, active: [10, 15], kd: true, sfx: 'bong', throwDmg: 0 },
    tapbar:  { name: 'TAPPING BAR',     dmg: 16, reach: 54, uses: 6,  dur: 30, active: [12, 17], kd: true, sfx: 'clang', throwDmg: 0 },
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
    meatball: { name: 'MEATBALL HOAGIE', heal: 50 },
    biscotti: { name: 'BISCOTTI', heal: 15 },
    haluski: { name: 'HALUSKI', heal: 35 },
    citychicken: { name: 'CITY CHICKEN', heal: 45 },
    pretzel: { name: 'SOFT PRETZEL', heal: 20 },
    kielbasa: { name: 'KIELBASA & KRAUT', heal: 45 },
    fries: { name: 'FRIES W/ KETCHUP', heal: 30 },
    pancakes: { name: 'PANCAKE STACK', heal: 60 },
    coffee: { name: 'HOT COFFEE', heal: 15 },
    donut: { name: 'DOZEN DONUTS', heal: 25 },
    hotdog: { name: 'HOT DOG CART DOG', heal: 30 },
    apple: { name: 'APPLE', heal: 12 },
    trailmix: { name: 'TRAIL MIX', heal: 20 },
    pbj: { name: 'PB&J', heal: 35 },
    pizza: { name: 'SLICE O\' PIZZA', heal: 40 },
    pop: { name: 'BOTTLE O\' POP', heal: 15 },
    jumbo: { name: 'FRIED JUMBO SAMMICH', heal: 45 },
    chipchop: { name: 'CHIPPED CHOPPED HAM', heal: 30 },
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
    // ---- Bloomfield
    angie:    { name: 'AUNT ANGIE', style: 'angie', hp: 38, speed: 1.25, range: 28, aggr: 0.55, cool: [40, 80], score: 550,
                attacks: ['pinSwing', 'slap'], weapon: 'rollingpin', combo: true, quips: ['MANGIA THIS!', 'YOU EAT YET?', 'SIT DAHN, I MADE GRAVY!'] },
    gino:     { name: 'MOPED GINO', style: 'gino', hp: 36, speed: 1.3, range: 24, aggr: 0.5, cool: [45, 85], score: 550,
                attacks: ['punch', 'kick'], vehicle: 'moped', quips: ['BEEP BEEP, JAGOFF!', 'OUTTA THE WAY!', 'IT\'S A VESPA, NOT A SCOOTER'] },
    nonno:    { name: 'NONNO SAL JR.', style: 'nonno', hp: 34, speed: 0.85, range: 36, aggr: 0.35, cool: [55, 100], score: 500,
                attacks: ['caneJab'], weapon: 'cane', ranged: 'bocce', keepAway: true, quips: ['IN MY DAY WE WALKED UPHILL BOTH WAYS', 'YOU CALL THAT A POINT?', 'EH!'] },
    vito:     { name: 'BOCCE VITO', style: 'vito', hp: 380, speed: 1.05, range: 36, aggr: 1, cool: [35, 75], score: 22000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Allegheny Cemetery
    raven:    { name: 'RAVEN', style: 'raven', hp: 36, speed: 1.55, range: 22, aggr: 0.6, cool: [32, 66], score: 600,
                attacks: ['slap', 'kick', 'kick'], leap: true, backflip: true, quips: ['NEVERMORE, N\'AT', 'UGH. DAYLIGHT PEOPLE.', 'THIS IS MY SPOT'] },
    ghoul:    { name: 'GHOUL', style: 'ghoul', hp: 56, speed: 0.7, range: 26, aggr: 0.5, cool: [60, 110], score: 650,
                attacks: ['ghoulSwipe', 'hug'], quips: ['BRAAAINS... N\'AT', 'IT\'S A COSTUME, JAGOFF', 'GRRRAAAH'] },
    digger:   { name: 'GRAVEDIGGER', style: 'digger', hp: 48, speed: 0.9, range: 36, aggr: 0.45, cool: [55, 105], score: 700,
                attacks: ['spadeSwing'], weapon: 'spade', ranged: 'dirt', quips: ['SIX FEET, BUDDY', 'I GOT A PLOT FER YINZ', 'DIG IT?'] },
    gus:      { name: 'GRAVEDIGGER GUS', style: 'gus', hp: 400, speed: 1.0, range: 40, aggr: 1, cool: [35, 75], score: 25000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- 40th Street Bridge
    biker:    { name: 'BRIDGE BIKER', style: 'biker', hp: 46, speed: 1.1, range: 26, aggr: 0.5, cool: [45, 90], score: 700,
                attacks: ['punch', 'hook', 'kick'], vehicle: 'bike', quips: ['VROOOM!', 'NICE TOBOGGAN, LOSER', 'MILLVALE OR BUST'] },
    riveter:  { name: 'RIVET RAY', style: 'riveter', hp: 42, speed: 1.0, range: 26, aggr: 0.45, cool: [50, 95], score: 650,
                attacks: ['punch', 'hook'], ranged: 'rivet', quips: ['HOT RIVET COMIN\' THRU!', 'I BUILT THIS BRIDGE, PAL', 'CATCH!'] },
    rusty:    { name: 'BIG RUSTY', style: 'rusty', hp: 460, speed: 1.05, range: 40, aggr: 1, cool: [30, 70], score: 50000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Millvale
    greg:     { name: 'GROWLER GREG', style: 'greg', hp: 40, speed: 1.0, range: 26, aggr: 0.3, cool: [50, 95], score: 700,
                attacks: ['punch', 'hook'], ranged: 'growler', keepAway: true, quips: ['IT\'S A HAZY IPA, BRO', 'NOTES OF CITRUS AND PAIN', 'SMALL BATCH, JAGOFF'] },
    rick:     { name: 'RAIL YARD RICK', style: 'rick', hp: 54, speed: 0.85, range: 34, aggr: 0.5, cool: [60, 110], score: 750,
                attacks: ['maulSwing'], weapon: 'maul', quips: ['ALL ABOARD!', 'NEXT STOP: THE FLOOR', 'CLEAR THE TRACKS!'] },
    carl:     { name: 'CATFISH CARL', style: 'carl', hp: 46, speed: 0.95, range: 46, aggr: 0.45, cool: [50, 95], score: 700,
                attacks: ['rodWhip', 'rodWhip', 'punch'], weapon: 'rod', reel: true, quips: ['GOT ONE!', 'REEL \'IM IN!', 'BIGGEST ONE IN THE ALLEGHENY'] },
    bruno:    { name: 'BREWMASTER BRUNO', style: 'bruno', hp: 480, speed: 1.05, range: 40, aggr: 1, cool: [30, 70], score: 55000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Sharpsburg
    skyler:   { name: 'SK8 SKYLER', style: 'skyler', hp: 36, speed: 1.4, range: 22, aggr: 0.55, cool: [40, 80], score: 650,
                attacks: ['punch', 'kick'], combo: true, vehicle: 'board', quips: ['KICKFLIP!', 'SKATE OR DIE, N\'AT', 'GNARLY, DUDE'] },
    darlene:  { name: 'DIVE BAR DARLENE', style: 'darlene', hp: 44, speed: 1.2, range: 28, aggr: 0.55, cool: [40, 80], score: 700,
                attacks: ['traySwing', 'slap'], weapon: 'tray', combo: true, quips: ['LAST CALL WAS AN HOUR AGO', 'TAB\'S DUE, HON', 'YOU\'RE CUT OFF!'] },
    terry:    { name: 'TOW TRUCK TERRY', style: 'terry', hp: 120, speed: 0.8, range: 34, aggr: 0.5, cool: [65, 115], score: 1800,
                attacks: ['chainSwing', 'hug'], weapon: 'chain', armor: true, heavy: true, charge: true, quips: ['YER PARKED IN A TOW ZONE', 'HOOKED!', 'THAT\'LL BE TWO HUNNERT'] },
    pete:     { name: 'PICKLE PETE', style: 'pete', hp: 500, speed: 1.05, range: 40, aggr: 1, cool: [30, 70], score: 60000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Highland Park
    pam:      { name: 'POWER WALKER PAM', style: 'pam', hp: 40, speed: 1.65, range: 22, aggr: 0.65, cool: [30, 62], score: 700,
                attacks: ['slap', 'slap', 'kick'], dash: true, quips: ['FOUR MILES BEFORE BREAKFAST!', 'ON YER LEFT!', 'PUMP THOSE ARMS!'] },
    bertram:  { name: 'BERTRAM THE BUTLER', style: 'bertram', hp: 42, speed: 1.0, range: 24, aggr: 0.3, cool: [50, 95], score: 750,
                attacks: ['slap', 'punch'], ranged: 'plate', keepAway: true, quips: ['THE MASTER IS NOT RECEIVING', 'MIND THE CHINA, SIR', 'HOW DREADFULLY YINZER'] },
    chip:     { name: 'COUNTRY CLUB CHIP', style: 'chip', hp: 48, speed: 1.05, range: 40, aggr: 0.45, cool: [50, 95], score: 800,
                attacks: ['clubSwing'], weapon: 'golfclub', ranged: 'golfball', quips: ['FORE!', 'NICE SHOES. DID YOUR MOM BUY THEM?', 'MEMBERS ONLY, PAL'] },
    elder:    { name: 'OLD MAN JAGGERBUSH', style: 'elder', hp: 560, speed: 1.1, range: 42, aggr: 1, cool: [28, 64], score: 100000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Construction Junction
    ruth:     { name: 'REHAB RUTH', style: 'ruth', hp: 40, speed: 1.1, range: 26, aggr: 0.3, cool: [50, 95], score: 750,
                attacks: ['slap', 'punch'], ranged: 'toiletseat', keepAway: true, quips: ['I\'M FLIPPIN\' THIS HOUSE!', 'IT\'S ALL ORIGINAL!', 'AVOCADO IS COMIN\' BACK!'] },
    larry:    { name: 'LUMBER LARRY', style: 'larry', hp: 58, speed: 0.85, range: 36, aggr: 0.5, cool: [60, 110], score: 800,
                attacks: ['lumberSwing'], weapon: 'lumber', quips: ['MEASURE TWICE, PUNCH ONCE', 'TIMBERRR!', 'THAT\'S A GOOD PIECE A WOOD'] },
    phil:     { name: 'FLIPPER PHIL', style: 'phil', hp: 42, speed: 1.15, range: 24, aggr: 0.4, cool: [45, 90], score: 750,
                attacks: ['punch', 'kick'], weapon: 'nailgun', ranged: 'nail', combo: true, quips: ['OPEN CONCEPT, BABY!', 'SHIPLAP EVERYTHING!', 'NAILED IT!'] },
    dom:      { name: 'DEMO DOM', style: 'dom', hp: 520, speed: 1.05, range: 40, aggr: 1, cool: [30, 70], score: 65000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Frick Park
    trina:    { name: 'TRAIL RUNNER TRINA', style: 'trina', hp: 40, speed: 1.75, range: 22, aggr: 0.65, cool: [28, 60], score: 750,
                attacks: ['punch', 'kick', 'kick'], dash: true, leap: true, quips: ['TEN K BEFORE WORK!', 'HILL REPEATS!', 'STRAVA OR IT DIDN\'T HAPPEN'] },
    bob:      { name: 'BIRDER BOB', style: 'bob', hp: 42, speed: 1.0, range: 24, aggr: 0.3, cool: [50, 95], score: 750,
                attacks: ['slap', 'punch'], ranged: 'pinecone', keepAway: true, quips: ['SHHH! A WARBLER!', 'YOU SCARED OFF THE TITMOUSE!', 'THAT\'S A LIFER!'] },
    dustin:   { name: 'DOWNHILL DUSTIN', style: 'dustin', hp: 44, speed: 1.3, range: 24, aggr: 0.5, cool: [45, 85], score: 800,
                attacks: ['punch', 'kick'], vehicle: 'mtb', quips: ['SEND IT!', 'BRAAAP!', 'TRAIL\'S TOO TECHY FER YA?'] },
    hermit:   { name: 'THE HERMIT', style: 'hermit', hp: 540, speed: 1.05, range: 42, aggr: 1, cool: [30, 70], score: 70000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Jerry's Records
    dave:     { name: 'CRATE DIGGER DAVE', style: 'dave', hp: 42, speed: 1.05, range: 24, aggr: 0.3, cool: [50, 95], score: 800,
                attacks: ['punch', 'slap'], ranged: 'record', keepAway: true, quips: ['FIRST PRESSING!', 'IT SOUNDS WARMER, MAN', 'DEEP CUT!'] },
    artie:    { name: 'AUDIOPHILE ARTIE', style: 'artie', hp: 50, speed: 0.95, range: 40, aggr: 0.5, cool: [50, 95], score: 850,
                attacks: ['micSwing', 'micSwing', 'punch'], weapon: 'micstand', combo: true, quips: ['YOU CAN HEAR THE DIFFERENCE', 'MONO IS SUPERIOR', 'CHECK ONE-TWO'] },
    pauline:  { name: 'POLKA PAULINE', style: 'pauline', hp: 46, speed: 1.0, range: 26, aggr: 0.45, cool: [50, 95], score: 800,
                attacks: ['accordionBash', 'slap'], weapon: 'accordion', ranged: 'note', quips: ['IN HEAVEN THERE IS NO BEER!', 'OOM-PAH-PAH!', 'ROLL OUT THE BARREL, HON!'] },
    vic:      { name: 'VINYL VIC', style: 'vic', hp: 560, speed: 1.1, range: 42, aggr: 1, cool: [28, 66], score: 80000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Squirrel Hill Tunnel
    connie:   { name: 'COMMUTER CONNIE', style: 'connie', hp: 42, speed: 1.15, range: 24, aggr: 0.35, cool: [45, 90], score: 850,
                attacks: ['slap', 'slap', 'kick'], ranged: 'mug', keepAway: true, quips: ['I HAVE A FIVE O\'CLOCK!', 'ZIPPER MERGE, JAGOFF!', 'EVERY. SINGLE. DAY.'] },
    roy:      { name: 'ROAD CREW ROY', style: 'roy', hp: 56, speed: 0.9, range: 40, aggr: 0.5, cool: [55, 105], score: 900,
                attacks: ['signSwing'], weapon: 'stopsign', ranged: 'cone', quips: ['SLOW!', 'LEFT LANE CLOSED!', 'ORANGE BARRELS FOREVER!'] },
    lou:      { name: 'LANE SPLITTER LOU', style: 'lou', hp: 46, speed: 1.3, range: 24, aggr: 0.5, cool: [45, 85], score: 900,
                attacks: ['punch', 'hook', 'kick'], vehicle: 'bike', quips: ['BETWEEN THE LANES, BABY!', 'MOVE IT OR LOSE IT!', 'VROOOM!'] },
    randy:    { name: 'ROAD RAGE RANDY', style: 'randy', hp: 580, speed: 1.1, range: 40, aggr: 1, cool: [28, 64], score: 90000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    // ---- Carrie Furnace
    sasha:    { name: 'SPRAY CAN SASHA', style: 'sasha', hp: 42, speed: 1.35, range: 22, aggr: 0.4, cool: [40, 80], score: 900,
                attacks: ['punch', 'kick'], ranged: 'spraycan', keepAway: true, leap: true, quips: ['THIS WALL\'S MY CANVAS!', 'TAG, YER IT!', 'IT\'S ART, JAGOFF!'] },
    scott:    { name: 'SCRAPPER SCOTT', style: 'scott', hp: 52, speed: 1.0, range: 40, aggr: 0.5, cool: [50, 95], score: 950,
                attacks: ['rebarSwing', 'rebarSwing', 'punch'], weapon: 'rebar', combo: true, quips: ['SCRAP\'S UP A NICKEL!', 'THAT COPPER\'S MINE!', 'FINDERS KEEPERS!'] },
    sid:      { name: 'SLAG HEAP SID', style: 'sid', hp: 130, speed: 0.8, range: 32, aggr: 0.5, cool: [65, 115], score: 2000,
                attacks: ['axe', 'hug'], armor: true, heavy: true, charge: true, ranged: 'slag', quips: ['I POURED IRON THIRTY YEARS!', 'COLD STEEL COMIN\' THRU!', 'HNNNGH!'] },
    // ---- Cathedral of Learning
    gradgreg: { name: 'GRAD STUDENT GREG', style: 'gradgreg', hp: 40, speed: 1.1, range: 24, aggr: 0.35, cool: [45, 90], score: 850,
                attacks: ['punch', 'punch', 'kick'], ranged: 'textbook', keepAway: true, quips: ['I HAVE A THESIS DUE!', 'SEVEN YEARS, JAGOFF!', 'SHHH! QUIET FLOOR!'] },
    gary:     { name: 'NIGHT GUARD GARY', style: 'gary', hp: 110, speed: 0.85, range: 34, aggr: 0.5, cool: [60, 110], score: 1800,
                attacks: ['lightSwing', 'hug'], weapon: 'flashlight', armor: true, heavy: true, quips: ['BUILDING\'S CLOSED, BUD!', 'LIGHTS OUT!', 'SHOW ME SOME ID!'] },
    mo:       { name: 'MOP CREW MO', style: 'mo', hp: 52, speed: 1.0, range: 40, aggr: 0.5, cool: [50, 100], score: 900,
                attacks: ['mopSwing'], weapon: 'mop', quips: ['I JUST MOPPED THAT!', 'WATCH YER STEP!', 'NIGHT SHIFT, BABY!'] },
    norm:     { name: 'NIGHT SHIFT NORM', style: 'norm', hp: 600, speed: 1.08, range: 42, aggr: 1, cool: [28, 64], score: 100000,
                attacks: ['bossCombo'], armor: true, heavy: true, quips: [] },
    elderF:   { name: 'THE IRON BARON', style: 'elderF', hp: 640, speed: 1.12, range: 44, aggr: 1, cool: [26, 60], score: 150000,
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
    vito: { combo: ['bossJab', 'bossJab', 'vitoHook'], moves: { toss: 0.5, charge: 0.4, slam: 0.22 }, chargeSpeed: 5.0,
      summons: [['angie', 'gino'], ['nonno', 'angie', 'gino']], summonLine: 'FAMIGLIA! GET OVER HERE!', dizzy: 60, portrait: 'vito', color: '#40c060' },
    gus: { weapon: 'spade', combo: ['gusSwing', 'gusSwing', 'bossUpper'], moves: { dig: 0.45, dirt: 0.45, slam: 0.25, charge: 0.25 }, chargeSpeed: 4.8,
      summons: [['raven', 'ghoul'], ['digger', 'raven', 'ghoul']], summonLine: 'RISE AND SHINE, YINZ!', dizzy: 55, portrait: 'gus', color: '#9ad080' },
    rusty: { weapon: 'wrench', combo: ['bossJab', 'wrenchSwing', 'wrenchSwing', 'bossUpper'], moves: { spin: 0.45, rivets: 0.4, charge: 0.35, slam: 0.3 }, chargeSpeed: 5.6,
      summons: [['biker', 'riveter', 'vinny'], ['moe', 'biker', 'raven', 'riveter']], summonLine: 'CLOCK IN, BOYS! OVERTIME!', dizzy: 45, portrait: 'rusty', color: '#ff7030' },
    bruno: { weapon: 'paddle', combo: ['bossJab', 'paddleSwing', 'paddleSwing', 'bossUpper'], moves: { flood: 0.45, roll: 0.4, toss: 0.3, charge: 0.3, slam: 0.25 }, chargeSpeed: 5.4,
      rollType: 'keg', rollLines: ['ROLL OUT THE BARREL!', 'KEG STAND!'], tossType: 'growler', tossLines: ['FRESH FROM THE TAP!', 'TASTING FLIGHT!'],
      summons: [['greg', 'carl', 'rick'], ['rick', 'greg', 'biker', 'carl']], summonLine: 'LAST CALL, LADS!', dizzy: 45, portrait: 'bruno', color: '#e0a030' },
    pete: { weapon: 'jar', combo: ['bossJab', 'bossJab', 'vitoHook', 'bossUpper'], moves: { brine: 0.45, roll: 0.4, toss: 0.35, charge: 0.35, slam: 0.25 }, chargeSpeed: 5.6,
      rollType: 'barrel', rollLines: ['BARREL OF PICKLES!', 'DILL WITH IT!'], tossType: 'jar', tossLines: ['IN A PICKLE NAH?', 'KOSHER DILLS!'],
      summons: [['skyler', 'darlene', 'terry'], ['darlene', 'skyler', 'moe', 'skyler']], summonLine: 'BRINE TIME, YINZ!', dizzy: 42, portrait: 'pete', color: '#60c040' },
    elder: { weapon: 'golfclub', combo: ['bossJab', 'clubSwing', 'clubSwing', 'bossUpper'], moves: { drive: 0.45, cash: 0.4, spin: 0.35, charge: 0.35, slam: 0.3 }, chargeSpeed: 5.8,
      tossType: 'cashbag', tossLines: ['KEEP THE CHANGE!', 'MONEY TALKS, JAGOFF!'], spinAtk: 'clubSpin', spinLines: ['A GENTLEMAN\'S SWING!', 'FORE! FORE! FORE!'],
      summons: [['bertram', 'chip', 'pam'], ['stelko', 'bertram', 'chip', 'pam']], summonLine: 'BERTRAM! THE HIRED HELP!', dizzy: 40, portrait: 'elder', color: '#d0b060' },
    dom: { weapon: 'crowbar', combo: ['bossJab', 'crowbarSwing', 'crowbarSwing', 'bossUpper'], moves: { drop: 0.45, toss: 0.4, roll: 0.35, charge: 0.3, slam: 0.25 }, chargeSpeed: 5.4,
      dropTypes: ['door', 'toilet', 'sink'], dropLines: ['LOOK OUT BELOW!', 'EVERYTHING MUST GO!', 'CLEARANCE!'],
      rollType: 'paintcan', rollLines: ['OOPS, ALL PAINT!', 'EGGSHELL WHITE!'], tossType: 'toiletseat', tossLines: ['TAKE A SEAT!', 'GOT A FLUSH FER YA!'],
      summons: [['ruth', 'larry', 'phil'], ['larry', 'phil', 'ruth', 'terry']], summonLine: 'CREW! WE GOT A WALK-IN!', dizzy: 44, portrait: 'dom', color: '#ff8a20' },
    hermit: { weapon: 'staff', combo: ['bossJab', 'staffSwing', 'staffSwing', 'bossUpper'], moves: { drop: 0.45, roll: 0.4, toss: 0.35, charge: 0.3, slam: 0.25 }, chargeSpeed: 5.2,
      dropTypes: ['branch', 'branch', 'rock'], dropLines: ['THE FOREST PROVIDES!', 'TIMBER!', 'MIND THE CANOPY!'],
      rollType: 'log', rollLines: ['LOG ROLL!', 'NATURE\'S BOWLING BALL!'], tossType: 'pinecone', tossLines: ['PINECONES!', 'SEED DISPERSAL!'],
      summons: [['trina', 'bob', 'dustin'], ['dustin', 'trina', 'bob', 'raven']], summonLine: 'CREATURES OF THE GLEN!', dizzy: 44, portrait: 'hermit', color: '#80c060' },
    vic: { weapon: 'micstand', combo: ['bossJab', 'micSwing', 'micSwing', 'bossUpper'], moves: { volley: 0.5, sonic: 0.35, drop: 0.3, charge: 0.3, slam: 0.25 }, chargeSpeed: 5.6, chargePose: 'slide',
      volleyType: 'record', volleyLines: ['SPIN THIS!', 'B-SIDES!', 'NEW RELEASES!'], sonicLines: ['BASS DROP!', 'TURN IT UP!'],
      dropTypes: ['crate', 'crate', 'speaker'], dropLines: ['CRATE DIG THIS!', 'STACKS ON STACKS!'],
      summons: [['dave', 'artie', 'pauline'], ['pauline', 'dave', 'artie', 'hank']], summonLine: 'DROP THE NEEDLE, BOYS!', dizzy: 42, portrait: 'vic', color: '#c060ff' },
    randy: { weapon: 'tireiron', combo: ['bossJab', 'tireSwing', 'tireSwing', 'bossUpper'], moves: { sonic: 0.45, toss: 0.4, roll: 0.4, charge: 0.35, slam: 0.25 }, chargeSpeed: 5.8,
      sonicLines: ['HONNNNK!', 'LAY ON THE HORN!', 'GREEN MEANS GO!'],
      rollType: 'tire', rollLines: ['SPARE TIRE!', 'ROLL WITH IT!'], tossType: 'hubcap', tossLines: ['HUBCAPS!', 'NICE RIMS, HUH?'],
      summons: [['connie', 'roy', 'lou'], ['lou', 'roy', 'connie', 'terry']], summonLine: 'EVERYBODY OUTTA THE CARS!', dizzy: 42, portrait: 'randy', color: '#e04030' },
    norm: { weapon: 'mop', combo: ['bossJab', 'mopSwing', 'mopSwing', 'bossUpper'], moves: { charge: 0.45, flood: 0.35, toss: 0.4, spin: 0.3, slam: 0.25 }, chargeSpeed: 5.6,
      chargeRide: 'buffer', chargeLines: ['BUFFER COMIN\' THROUGH!', 'FRESHLY WAXED!'],
      tossType: 'keyring', tossLines: ['CATCH, BUD!', 'WHICH KEY IS IT?'],
      spinAtk: 'mopSpin', spinLines: ['MOP AND GLOW!', 'SWIRLY!'], floodKind: 'soap', floodLines: ['WET FLOOR!', 'CAUTION: SLIPPERY!'],
      summons: [['gradgreg', 'gary', 'mo'], ['mo', 'gradgreg', 'gary', 'gradgreg']], summonLine: 'NIGHT SHIFT! ON ME!', dizzy: 40, portrait: 'norm', color: '#6a8ac8' },
    elderF: { weapon: 'tapbar', combo: ['bossJab', 'barSwing', 'barSwing', 'bossUpper'], moves: { drop: 0.45, roll: 0.4, cash: 0.35, spin: 0.35, flood: 0.25, charge: 0.3, slam: 0.3 }, chargeSpeed: 6.0,
      dropTypes: ['scrap', 'girder', 'ingot', 'scrap'], dropLines: ['DROP THE ORE BRIDGE!', 'PIG IRON, PAL!', 'HEAVY METAL!'],
      rollType: 'oreball', rollLines: ['ROLL OUT THE ORE!', 'TACONITE, PAL!'], tossType: 'cashbag', tossLines: ['KEEP THE CHANGE!', 'I CAN BUY A NEW CITY!'],
      spinAtk: 'barSpin', spinLines: ['IRON FIST!', 'FEEL THE IRON!'], floodKind: 'cinder', floodLines: ['OPEN THE SLUICE!', 'MUD AND CINDER!'],
      summons: [['sasha', 'scott', 'sid'], ['stelko', 'bertram', 'scott', 'sasha']], summonLine: 'BERTRAM! EVERYONE! TO ME!', dizzy: 38, portrait: 'elder', color: '#a8603a' },
  };
})(window.Y);
