# Streets of Yinz: spec

The living spec. Read it before work; update it after. Each decision records its reason. Each
feature has acceptance criteria that the `reviewer` agent checks against.

Status: rounds 1-7 are built. This spec was written after the fact from those rounds and the user
approved it as the baseline (Round 8), along with decisions D14-D19.

## Goals

1. A side-scrolling beat-'em-up in the classic arcade style, set in real Pittsburgh places, that
   plays in any modern browser with keyboard, gamepad or touch.
2. Each stage should feel like the actual place: recognizable buildings, signs, houses and landmarks,
   at a distinct time of day.
3. Funny and affectionate about Pittsburgh: yinzer dialogue, local food, local junk as weapons.
4. Easy to pick up: stage 1 is gentle, and difficulty climbs stage by stage.
5. All original: code-drawn pixel art and synthesized audio, no asset files, no build step.

## Non-goals

- No recreation of any existing game's characters, art, music or levels.
- No real people's likenesses, real phone numbers, real transit routes, or real businesses the user
  didn't ask for.
- No online features, accounts, save files or monetization.
- No frameworks, bundlers or asset pipelines.

## Decisions

| # | Decision | Reason |
| --- | --- | --- |
| D1 | Vanilla JS on a 480x270 canvas, scaled up crisp; split into files under `js/` sharing a global `Y` | Runs from `file://` with no server or build; separate files keep stages independent so they can be worked on in parallel |
| D2 | All art drawn in code, all audio synthesized | No asset licensing, tiny download, art can be tuned in code |
| D3 | Stages are data objects; backgrounds are themes built on a shared parallax kit | Adding a stage is mostly data plus one background file |
| D4 | Stage order follows the story chain below | The user set it (Round 7: Highland Park comes right after Sharpsburg; tunnel and furnace added at the end) |
| D5 | Stage 1 gentle, difficulty rises per stage (`difficulty` multipliers from dmg 0.65 / 1 attacker at a time in stage 1, up to 1.32 / 3-4 attackers in stage 14) | The user found the first version too hard (Round 2) |
| D6 | Sign text always goes through `Y.signText` with font variety and size caps | The user asked for varied fonts that fit their boxes and are not oversized (Round 5) |
| D7 | Some stretches are angled streets (`slope`) with the camera following up and down | The user asked for levels that aren't only side-scrolling (Round 5) |
| D8 | Long weapons swing two-handed with wind-up and follow-through | The user asked for more realistic swings (Round 5) |
| D9 | Indoor stages are entered through a door transition (fade + caption) from an outdoor area | Belvedere's side door (Round 3) and Jerry's "COME ON UP" stairs (Round 7) |
| D10 | Real businesses appear only where the user named them (Belvedere's, Construction Junction, Jerry's Records); neighbors are invented; no owner or staff likenesses | Avoid misrepresenting real people and businesses |
| D11 | Jerry's Records matches the user's photos; there is no "vault" | The user asked to match the real store and remove the vault (Round 7) |
| D12 | A warp menu (stage select, start point, god mode) and dev URL flags | Testing any stage quickly, for the user and for agents |
| D13 | Old Man Jaggerbush escapes at Highland Park and is the final boss at Carrie Furnace | Keeps the story going after Highland Park stopped being the last stage |
| D14 | No sports team names (Steelers, Penguins, Pirates...) anywhere in the game or README | The user's call (Round 8); same caution as real businesses |
| D15 | The WARP menu stays visible on the title and pause menus; warping resets the score | The user's call (Round 8); useful for players and testers alike |
| D16 | At Highland Park the Old Man's escape is a short scene: he gets up, limps to the limo, the door opens and shuts, and it drives off, then STAGE CLEAR | The user asked for the scene over text only (Round 8) |
| D17 | At Carrie Furnace he calls himself THE IRON BARON, and the boss bar uses that name | The user's pick (Round 8); tells the two fights apart |
| D18 | Phones play sideways only; held upright, a "turn yer phone" card covers the screen and the game pauses | The user's call (Round 8); the wide screen and touch layout don't fit upright |
| D19 | `tools/speccheck.js` checks the testable criteria automatically; builders and the reviewer run it every round | The user approved it (Round 8) |

## Story and stage order

Stosh Kowalski chases the Jaggerbush family's stolen loot across Pittsburgh. Each stage's
`clearLine` points to the next stage, and that stage's story card picks it up.

| # | Stage | Time | Boss |
| --- | --- | --- | --- |
| 1 | Dahntahn | December night | Boss Jaggerbush |
| 2 | The Strip | Saturday morning | Big Sal |
| 3 | Belvedere's (outside, side door, inside) | Saturday night | Keytar Kenny |
| 4 | Bloomfield | Golden hour | Bocce Vito |
| 5 | Allegheny Cemetery | Midnight | Gravedigger Gus |
| 6 | 40th Street Bridge | Sundown | Big Rusty |
| 7 | Millvale | Rainy night | Brewmaster Bruno |
| 8 | Sharpsburg | 2 a.m. | Pickle Pete |
| 9 | Highland Park Reservoir | Sunrise | Old Man Jaggerbush (escapes) |
| 10 | Construction Junction (inside) | Saturday afternoon | Demo Dom |
| 11 | Frick Park trails | Golden hour | The Hermit |
| 12 | Jerry's Records (sidewalk, stairs, store) | Monday morning | Vinyl Vic |
| 13 | Squirrel Hill Tunnel | Monday 5:15 p.m. | Road Rage Randy |
| 14 | Carrie Blast Furnace (final) | Monday night | The Iron Baron (the Old Man) |

## Acceptance criteria

### Whole game

- A0. `node tools/speccheck.js` reports 0 failed.
- A1. `index.html` opens from `file://` with no console errors. Tested in Chromium (Playwright); Firefox and Safari are checked by hand when the user can.
- A2. `tools/bot.js` in god mode, run for 150 s per stage, reaches that stage's boss section (or clears it) and prints `errors: 0` with no `PAGEERR`.
- A3. In `tools/bossprobe.js`, every boss uses every move in its `moves` list (moves with a range gate, like Randy's horn at distance > 60, count if they fire at any point), and summons backup at 62% and 30% health
  (`tools/bossprobe.js`).
- A4. Warp menu lists all 14 stages and can start any of them at the start, any area, or the boss.
- A5. After stage 14 the ending plays and returns to the title.
- A6. Keyboard, gamepad and touch controls all work as listed in README.md.
- A6b. On a touch device held upright, only the "TURN YER PHONE SIDEWAYS, N'AT" card shows and a
  fight in progress pauses; turned sideways, the game and touch buttons show.
- A7. In headless Chromium the update + draw of one frame averages under 8 ms in every stage (half the 16.7 ms budget, leaving room for slower machines).
- A8. No sign text overlaps other text or spills out of its box; no sign is oversized.
- A9. Fighters, items and projectiles stand out clearly against every background.
- A10. Nothing in the `fore` layer hides a fight for more than a moment.
- A11. README.md describes every stage, boss, enemy, weapon and food that exists in the code.

### Stage 12: Jerry's Records

- J1. Opens on the sidewalk outside: tan corrugated storefront under a brick upper story; a white
  hand-painted sign with red letters reading JERRY'S / FINE USED / RECORDS / BUY SELL TRADE; a "WE PAY
  $ CASH $ FOR RECORDS 33'S 45'S 78'S" poster; COME ON UP! with up arrows by the door.
- J2. When the sidewalk is clear, walking to the door plays the transition into the store with the
  caption "JERRY'S RECORDS / COME ON UP!".
- J3. Inside: white steel deck ceiling, silver ducts, fluorescent tubes; white walls with wooden LP
  shelves and boxes stacked on top; shirts and jerseys hung up; rows of browser bins with
  hand-lettered genre cards (including black HEAVY METAL and teal "vinyl GOOD NEW ARRIVALS" cards);
  concrete floor with a grey carpet runner; a ladder, a 45s rack and a cardboard standee.
- J4. `grep -ri vault js/ README.md` finds nothing.
- J5. Vinyl records are thrown weapons; Vinyl Vic is fought in the back corner.

### Stage 13: Squirrel Hill Tunnel

- T1. Starts outside the west portal at dusk, with TURN ON HEADLIGHTS and NO LANE CHANGE signs.
- T2. Inside: tiled walls, sodium lights, lane signals, emergency niches, catwalk.
- T3. The back lane is full of cars, trucks, a bus and the limo. Cars are drawn into the static
  layer, so none of them move; only brake lights, exhaust, hazards and HONK bubbles animate.
- T4. Road Rage Randy's horn shockwave can be jumped; tires and hubcaps can be dodged.

### Stage 14: Carrie Blast Furnace

- C1. Night. Ore yard with graffiti walls and a scrap deer head; ore bridge; two furnaces with hot
  stoves, one lit; brick engine house; cast house with molten iron running down the trough.
- C2. Old Man Jaggerbush's molten-iron flood can be jumped; dropped iron and girders show a shadow
  before they land.
- C3. His boss bar and dialogue name him THE IRON BARON (he explains the name in his first lines).
  Beating him plays the ending.

### Stage 9: Highland Park Reservoir

- H1. Comes right after Sharpsburg. After his defeat the Old Man gets up, says "BERTRAM! THE CAR!",
  limps to the limo by the gatehouse, gets in (door opens and shuts), and the limo drives off screen
  to the right with exhaust. Only then does STAGE CLEAR appear, and the story continues to stage 10.
- H2. The player can't hit or stop him during the escape, and the scene can't stall the stage.

## Open questions

- Q9. Stages 12-14 are next for refinement. What in particular is off? Photos or annotated
  screenshots of the real places (or of the game) would help.

Resolved in Round 8: baseline approved (Q1); next stages 12-14 (Q2); sideways only (Q3, D18); warp
stays (Q4, D15); limo scene (Q5, D16); THE IRON BARON (Q6, D17); no team names (Q7, D14);
speccheck (Q8, D19).

## Change log

- Round 1: game built (stage 1).
- Round 2: easier stage 1; Strip District, Belvedere's; warp menu.
- Round 3: Belvedere's side door; Bloomfield, Allegheny Cemetery, 40th St Bridge.
- Round 4: Millvale, Sharpsburg, Highland Park Reservoir.
- Round 5: neighborhood houses, sign fonts, angled streets, realistic swings; Construction
  Junction, Frick Park, Jerry's Records.
- Round 6: background refinement across stages.
- Round 7: Jerry's Records rebuilt from photos, vault removed; Highland Park moved to stage 9;
  Squirrel Hill Tunnel and Carrie Blast Furnace added.
- Workflow: CLAUDE.md, SPEC.md, reviewer agent and `tools/` test scripts added.
- Round 8: spec approved; limo escape scene, THE IRON BARON, no team names, turn-your-phone card,
  `tools/speccheck.js`.
