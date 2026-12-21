# Streets of Yinz: spec

The living spec. Read it before work; update it after. Each decision records its reason. Each
feature has acceptance criteria that the `reviewer` agent checks against.

Status: rounds 1-9 are built. The spec was written after the fact from rounds 1-7; the user
approved it as the baseline in Round 8, with D14-D19. Round 9 (D20-D28) was approved and built. Round 10 (D29-D43) is specified and approved; the upright-hills redesign (D39-D44) is built on all five hill stages. Round 10 is built and reviewed. Round 11 (D45-D56: night title screen, USB controllers with PAD SETUP) is approved and built.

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
| D4 | Stage order follows the story chain below | The user set it (Round 7: Highland Park right after Sharpsburg; Round 9: Carrie before the tunnel, the Cathedral of Learning after it) |
| D5 | Stage 1 gentle, difficulty rises per stage (`difficulty` multipliers from dmg 0.65 / 1 attacker at a time in stage 1, 1.22 / 1.24 / 1.26 at stages 8-10 (D33), 1.30 at Carrie (13), 1.32 in the tunnel (14), 1.34 at the Cathedral (15), 3-4 attackers) | The user found the first version too hard (Round 2) |
| D6 | Sign text always goes through `Y.signText` with font variety and size caps (faces revised by D37) | The user asked for varied fonts that fit their boxes and are not oversized (Round 5) |
| D7 | Some stretches are angled streets (`slope`) with the camera following up and down. Only the walkable ground is inclined; scenery stays upright (D39) | The user asked for levels that aren't only side-scrolling (Round 5); amended in Round 10 after the user found the sheared scenery distorted |
| D8 | Long weapons swing two-handed with wind-up and follow-through | The user asked for more realistic swings (Round 5) |
| D9 | Indoor stages are entered through a door transition (fade + caption) from an outdoor area | Belvedere's side door (Round 3) and Jerry's "COME ON UP" stairs (Round 7) |
| D10 | Real businesses appear only where the user named them (Belvedere's, Construction Junction, Jerry's Records); neighbors are invented; no owner or staff likenesses | Avoid misrepresenting real people and businesses |
| D11 | Jerry's Records matches the user's photos; there is no "vault" | The user asked to match the real store and remove the vault (Round 7) |
| D12 | A warp menu (stage select, start point, god mode) and dev URL flags | Testing any stage quickly, for the user and for agents |
| D13 | Old Man Jaggerbush escapes at Highland Park, and again at Carrie Furnace (in the limo, which then gets stuck in the tunnel traffic). He is still at large after stage 15 | Nothing is final; more levels are coming (Round 9) |
| D14 | No sports team names (Steelers, Penguins, Pirates...) anywhere in the game or README | The user's call (Round 8); same caution as real businesses |
| D15 | The WARP menu stays visible on the title and pause menus; warping resets the score | The user's call (Round 8); useful for players and testers alike |
| D16 | At Highland Park the Old Man's escape is a short scene: he gets up, limps to the limo, the door opens and shuts, and it drives off, then STAGE CLEAR | The user asked for the scene over text only (Round 8) |
| D17 | At Carrie Furnace he calls himself THE IRON BARON, and the boss bar uses that name | The user's pick (Round 8); tells the two fights apart |
| D18 | Phones play sideways only; held upright, a "turn yer phone" card covers the screen and the game pauses | The user's call (Round 8); the wide screen and touch layout don't fit upright |
| D19 | `tools/speccheck.js` checks the testable criteria automatically; builders and the reviewer run it every round | The user approved it (Round 8) |
| D20 | Carrie Furnace looks as it does with no event: overcast afternoon; furnaces 6 and 7 and the stoves cold, rust and grey; layered, sun-faded graffiti; the scrap deer; weeds, sumac and saplings; cinder, puddles, birds. No neon, flames, glowing openings or molten iron | The user didn't want it to look like a music festival (Round 9) |
| D21 | Carrie's boss fight keeps its moves, re-skinned: the hot-metal wave becomes a slide of cinder and rusty water, molten slag balls become rusty ore balls, dropped pig iron becomes rusty scrap. Story: he hid the loot in the cold furnace | The user's call (Round 9): change the look, not the fight |
| D22 | No stage is final. Every subtitle is "STAGE N". After the last stage a TO BE CONTINUED card plays (the Old Man is still out there), then the score, then the title. The ending text claims nothing is resolved | More levels are coming (Round 9) |
| D23 | File numbers follow play order: Carrie moves to `stage13.js`/`background13.js`, the tunnel to `stage14.js`/`background14.js`; the Cathedral is `stage15.js`/`background15.js` | Keeps CLAUDE.md, the tools and the warp numbers in step |
| D24 | The Cathedral of Learning is interior-only: the story card leads straight into the Commons Room, then a Nationality Rooms corridor, then stairwell and elevators up to a high floor. Areas join with the fade + caption transition | The user: "it starts inside so there is no outside portion" (Round 9) |
| D25 | The Cathedral boss is an invented night-shift custodian, Night Shift Norm: floor-buffer charges, mop swings, wet-floor slides, thrown key rings; calls in backup | The user's pick (Round 9) |
| D26 | The Cathedral shows no university name, seal, mascot or team names, and no real people's portraits; Nationality Room flags and crests are generic and invented. "Cathedral of Learning", "Commons Room" and "Nationality Rooms" as place names are fine | Content rules (D10, D14) |
| D27 | Graphics refinement this round: stages 1-8, one builder per pair of stages in its own worktree, with before/after surveys. Sections and waves stay as they are | The user's pick (Round 9); parallel builders approved |
| D28 | Parallel builds: shared files (`data.js`, `entities.js`, `figure.js`, `game.js`, `audio.js`, `index.html`, the `background.js` kit, `houses.js`, README, SPEC) have one owner, the lead session; builders send needed additions to the lead. Exception this round: `houses.js` goes to the stage 3-4 builder (Bloomfield), who must keep Millvale's houses working | Avoids agents overwriting each other (CLAUDE.md) |
| D29 | Round 10 art: stage 9 (Highland Park) and stage 10 (Construction Junction) get a refinement pass, with before/after surveys; sections, waves, props, slopes and the limo position stay as they are. Frick Park waits | The user's pick (Round 10) |
| D30 | *(Superseded by D39: there are no slope slices left to overlap.)* Slope segments were clipped to exact integer columns | Kept for history |
| D31 | On touch screens the four arrow buttons become one 8-way thumb pad that follows a sliding thumb; each touch is tracked by its id; a BACK button sends jump+hit together, and a SOUND button mutes | Diagonals and sliding are constant in a beat-'em-up; the back attack needed two buttons in 5 frames. The user's pick (Round 10) |
| D32 | The game pauses itself when the window loses focus or the tab is hidden during play. The pause menu has SOUND ON/OFF; gamepad Select toggles it; the choice is remembered in localStorage (read inside try/catch, like every localStorage use) | Losing focus clears keys, so Stosh stood still while enemies hit him; touch and gamepad players had no mute. The user's pick (Round 10) |
| D31b | Touch details: a 128 px pad ring; a finger anywhere in the left 42% of the screen steers it; the pad follows a thumb that slides past 1.25x its radius; START and SOUND sit in the side margins when they are at least 68 px wide, otherwise just under the HUD; gamepad Select (button 8) toggles sound; the setting is stored as `yinz_sound` | Built in Round 10; keeps the score and HI clear of buttons on narrow phones |
| D33 | Difficulty never stalls: from stage 2 on, each stage's `dmg` and `hp` are at least the previous stage's and one is higher. Stages 8-10 are spread out (8: 1.22, 9: 1.24, 10: 1.26) instead of all 1.25 | Stages 8-10 were identical, against D5. The user's pick (Round 10) |
| D34 | Loose weapons on the floor that nobody placed there (dropped or thrown) blink after 12 s and vanish at 15 s; at most 6 loose weapons, the oldest goes first. Weapons a stage places stay until picked up | Inside a locked section dropped weapons piled up (9 on the floor at 50 s in stage 10) and cluttered the fight. The user's pick (Round 10) |
| D35 | Continuing after GAME OVER keeps the score; the HUD shows the number of continues used | The user's pick (Round 10); wiping the score punished the player for wanting to keep playing |
| D36 | Parallel builds this round: the lead owns the shared files (D28) and also does the kit fix, D33 and D34 itself; one builder per art stage (9, 10) in its own worktree; one gameplay builder owns `input.js`, `main.js`, `index.html` and `css/style.css` for D31 and D32, and sends the lead the few `game.js` lines it needs (pause-menu SOUND item, continue count) | The user approved parallel builders (Round 10); keeps each file with one owner |
| D37 | Sign lettering is bitmap only. The browser-font faces (serif, italic, sans, black, mono) are replaced by hand-made pixel faces with the same names, so every call keeps working: a 5x7 serif, a slanted italic made by whole-pixel row shifts, a heavy block face, a 4-wide condensed face for long names, plus the existing pixel, small, tall and bold. Larger signs use whole-number scales (2x, 3x) when the box and `max` allow. Text is never scaled by a fraction: if it doesn't fit, `signText` tries the condensed face, then two lines when the box is tall enough, then the 3x5 small face; if nothing fits, the audit flags it (OVERFLOW) and the sign's wording or box is changed. `max` is the largest lettering height: scale = floor(max / face height), so a 7-row face needs `max` >= 14 for 2x; default `max` is 10 (5 for `small`). `Y.signMeasure(s, face)` gives the 1x size for sizing boxes; `tools/fontsheet.js` draws a specimen of every face | The user found many signs unreadable or sloppy (Round 10). Browser fonts drawn 6-7 px tall and snapped to pixels come out ragged, and fractional squeezing drops pixel columns at random; every bitmap-face sign read fine |
| D38 | `tools/signaudit.js` checks every sign in every stage before anything ships: it builds each background, records each `signText` call, flags fractional squeezing, lettering that doesn't fit (overflow), lettering outside its box, lettering on top of other lettering, and, from pixel snapshots, lettering that later art paints over (COVERED), lettering too faint against its board (FAINT), letters touching the box edge (TIGHT) and lettering drawn under a scale or skew; it writes a contact sheet of every sign at 3x. Builders run it and look at the sheet for each stage they touch; the reviewer looks at the sheets; speccheck fails if it flags anything | The user asked that these problems be found and fixed in advance. The first run flagged 362 of 850 signs, including every bad sign in the user's screenshots. The pixel checks were added after review: the call-only checks passed signs that were covered or faint. The second review found signs hidden behind nearer layers (Construction Junction's back-wall stencils behind the racks, Jerry's far bin cards behind the counter), so the audit now also renders the finished screen: HIDDEN (not fully readable at any of three camera positions) and OFFSCREEN (a layer sign the camera never shows). Fixes follow two rules: a sign goes where the player can read it, or it carries no lettering; and art meant to be seen ends inside the camera's reach (a layer's reachable x is camMax x par + 480) |
| D39 | **Scenery never skews.** Nothing but an integer translate is applied to any layer, the near layer, `anim` or `fore` when drawn to the screen. `ParallaxBG.shear`, `slopeSegs` and `foreFlat` are removed | The user (Round 10): sheared backgrounds look "distorted and bent", "not how traditional side scrolling fighting games handle this". Classic games incline only the ground and stand upright pieces at the ground's height. It is also cheaper: one draw per layer instead of about 12 clipped draws |
| D40 | **Hill-aware near layer.** `Y.makeHill(slope)` (in the kit; game.js uses the same one) gives `at(x)` and integer `y(x)`. Themes get the hill (`null` on flat stages, which build exactly as before). The near canvas is world-space, from `nearTop = -min(y)` above to `H + max(y) + ext` below. `hill.place` draws an upright piece at the ground height of its anchor and fills a plinth (stepped stone, concrete, terrace; the theme's choice) down to the ground; `hill.band` copies a flat-painted ground strip column by column at `y(x)`. Only lines that follow the ground (curb, road paint, path edge, fence rails) incline; walls, roofs, stones, trunks, posts, piers and signs are upright; water is level. Structures not on the ground (Sharpsburg's expressway deck, the Junction ceiling) stay level, placed or camera-limited so they never leave the screen or go under the HUD; their piers lengthen | Upright pieces on stepped bases are how hills read in pixel art, and Pittsburgh has the real thing (houses on retaining walls, city steps, terraced cemetery sections). Baking at build time keeps the cost of a flat stage. User's pick: overheads level and always visible |
| D41 | **Back layers rise and fall at half their parallax rate**: each is drawn at `dy = -round(camY * parY)`, `parY = par / 2` by default (a theme may lower it). `camY` is a whole number so feet and the baked ground agree to the pixel. Every slope stage paints a real `foot` under each back layer (hillside, terraces, more wall), deep enough for its camY range; no smeared repeat of the bottom rows. The sky stays fixed | User's pick (half rate): calmer, and less art needed below each layer. A foot means a hollow never shows a gap |
| D42 | **Gameplay is unchanged**: slope runs, easing, `at(x)`, camera clamping, fighter/shadow/effect offsets, sections, waves, props and items stay as they are. No walkable stairs; stairs and terraces appear as scenery | User's pick: keep smooth slopes. Keeping the walk path identical keeps bot.js and the fights valid |
| D43 | **Build order**: before surveys of all five slope stages first; the lead builds the kit, game.js and tools, and converts stage 5 (the user's screenshot) as the pilot, then shows the user before/after. Only after the user's OK do builders convert 7+8, 10 (with its D29 art pass) and 11 in parallel. Hill work is not put in the artifact until all five stages are converted and reviewed | User's pick (pilot first). A half-converted stage looks broken |
| D44 | Hill details as built: Sharpsburg's expressway deck is level, drawn from a slab in `anim` with its underside at world y 100, and never higher on screen than y 48, so it stays below the HUD; its piers lengthen down to the road. Millvale's houses stand on stepped stone retaining walls (`Y.HOUSES.mill` option `drop`), and its far layer uses `parY` 0.06. At Construction Junction the raised back floor is a concrete dock deck from x 3654, the hanging signs stay at ceiling height and the truss sits at y 31-50. Frick Park's dry-laid walls step with the grade in 30 px lengths and its WPA steps each stand on their own ground. Neon, steam and pigeons on hill stages are drawn by the theme's `anim` | Recorded from the Round 10 hill conversions; the deck rule is the only way to keep it level and on screen across Sharpsburg's 90 px drop without changing the camera |
| D45 | **Title screen** (genre conventions only, nothing copied from the reference): stage 1 Dahntahn fills the screen, panning slowly, under a deep indigo winter-night grade; lit windows, neon and lamps are redrawn as glows above the grade so the city sparkles; snow keeps falling. **No characters.** The stacked logo fills the top; START GAME / WARP stay visible under it (D15 unchanged); HI and a one-line prompt ("PRESS START" / "PRESS ENTER" / "TAP START", by last input) at the bottom. No controls line, no copyright, company or license lines | User's request and picks: a level behind, no characters, Dahntahn at night, menu always visible. Content rules allow only the shared conventions (big stacked logo over a night city), so the palette and lettering are our own |
| D46 | **Logo**: "STREETS OF" in gold letters on a black steel girder bar (rivets, flanges); "YINZ" as the hero word, about 64 px tall, upright block letters drawn with whole-pixel rects: gold face shaded in bands (pale gold to deep amber), a 1-px light bevel on top/left, a thick black outline and a hard black drop shadow. A light glint sweeps across YINZ every few seconds. Tagline "A PITTSBURGH BEAT 'EM UP" under it. No flame, brush, slant, overlap or chrome-blue gradient | User's pick (gold steel block). Black and gold is the city's look; steel and rivets nod to the bridges and mills |
| D47 | **Pads are read safely and all at once**: `getGamepads()` is wrapped in try/catch (the game may run in an iframe that blocks the API). Every connected pad counts, merged into the one player, but a pad only counts after it has sent a button press (a button already down when the pad is first seen counts once it is released, since browsers often reveal a pad on that very press; a jammed button never counts it), and each axis is ignored until it has been seen near rest (so a stuck axis or phantom device can't hold a direction) | One phantom device must not block the real pad, and no device may jam the controls; a blocked API must never crash the game |
| D48 | **Layouts**: `mapping: 'standard'` pads use the W3C layout as today. Other pads (most retro USB SNES/Genesis pads) use a fallback: d-pad from axes 0/1 (-1/0/1), or from a hat axis (an axis resting outside -1..1, decoded to 8 directions by value), or buttons 12-15; buttons 0-3 face, 4/5 shoulders, 8 select, 9 start. On top of either, a **PAD SETUP** screen (title and pause menus) asks the player to press JUMP, ATTACK, SPECIAL, START in turn, then UP, DOWN, LEFT, RIGHT (waiting 4 s at a direction keeps the automatic d-pad; a hat press covers all four; 15 s with no press leaves setup unsaved); the result is saved in localStorage per pad id and used from then on. Holding START for 2 s in setup, or choosing RESET, goes back to the default | User's pad is a retro USB pad; their button numbers vary by maker and browser, so a guessed layout alone can't be trusted. A press-to-assign screen makes any pad work |
| D49 | **Stick**: radial deadzone 0.25; a direction turns on at 0.5 and off below 0.35 (hysteresis) | No drift and no flutter registering as repeated menu presses |
| D50 | **Menu confirm/back** are their own actions, `confirm` and `back`, read by every menu. Keyboard: confirm = Enter/attack keys as today, back = Esc on warp/setup, X/K stay "back" in WARP as today. Pad: confirm = the JUMP button (bottom face) or START or ATTACK; back = the right face button in WARP and PAD SETUP, and resumes from the pause menu. In play the mapping is unchanged | Pad players press A first to confirm; today it does nothing on the title or pause. Separate actions keep keyboard menus exactly as they are |
| D51 | **Menu repeat**: holding a direction in a menu repeats after 18 frames, then every 6; the WARP stage list stops at its ends when held (a fresh press still wraps) | Stepping through 15 stages one press at a time is tedious |
| D52 | **Connect/disconnect toast** ("CONTROLLER READY" / "CONTROLLER UNPLUGGED", ~2 s, bottom centre above the HI line so it never covers the logo or HUD). Unplugging during play, with no other counted pad left, pauses through the existing autoPause (PS1 rules: not in cutscenes or door fades) | Feedback that the pad was seen; Stosh is never left defenceless (as D32) |
| D53 | **Prompts follow the last input**: `Y.Input.last` is 'key' (default), 'pad' or 'touch', set only by a real press (a mouse click doesn't count as touch; a stick or axis only counts past the on-threshold). One shared prompt helper words every prompt (title, story skip, pause help and controls list, WARP, continue, game over, clear, ending, cutscene skip). Pad names are letters in prompts, with positions in the pause controls list: "A (BOTTOM)", "B (RIGHT)", "START", "SELECT", or the player's PAD SETUP names. When a pad is last used on a touch device, the on-screen buttons hide until the next touch | Players see the buttons they hold; retro pads label faces differently, so positions are clearer than letters alone |
| D54 | **Build**: one builder owns `js/input.js`, `js/game.js`, `js/main.js`, `css/style.css`, README.md, SPEC.md, `tools/speccheck.js` and a new `tools/padprobe.js` (Playwright with a stubbed `navigator.getGamepads` and synthetic connect events). The title logo is drawn in `js/game.js` (or a new `js/title.js` loaded before game.js) | All shared files; too small to split |
| D55 | **No rumble, no remapping for keyboard, single player only** | Not asked for; many USB pads have no rumble |
| D56 | **Round 11 review fixes**: CONTINUE? takes Start at once but confirm (attack, pad A) only after half a second, so mashing while falling can't spend a continue; GOD MODE toggles on fresh presses only; on retro pads only a hat, or axes 4 and up, act as an extra d-pad (axes 2-3 are usually a right stick); a click or tap on a title row picks it; the high score read is guarded like every other storage use; if the pad being set up is unplugged, any pad may finish the setup | Found by the reviewer; each makes a pad or touch player's first try do the expected thing |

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
| 13 | Carrie Blast Furnace | Monday afternoon, overcast | The Iron Baron (the Old Man; escapes in the limo) |
| 14 | Squirrel Hill Tunnel | Monday 5:15 p.m. | Road Rage Randy (the limo is stuck in the jam; the Old Man flees on foot) |
| 15 | Cathedral of Learning (inside) | Monday night | Night Shift Norm (the Old Man gets away again) |

## Acceptance criteria

### Whole game

- A0. `node tools/speccheck.js` reports 0 failed.
- A1. `index.html` opens from `file://` with no console errors. Tested in Chromium (Playwright); Firefox and Safari are checked by hand when the user can.
- A2. `tools/bot.js` in god mode, run for 150 s per stage, reaches that stage's boss section (or clears it) and prints `errors: 0` with no `PAGEERR`.
- A3. In `tools/bossprobe.js`, every boss uses every move in its `moves` list (moves with a range gate, like Randy's horn at distance > 60, count if they fire at any point), and summons backup at 62% and 30% health
  (`tools/bossprobe.js`).
- A4. Warp menu lists all 15 stages and can start any of them at the start, any area, or the boss.
- A5. After the last stage, TO BE CONTINUED plays, then the score, then the title. No stage file says
  FINAL STAGE or "one last fight", and the ending text doesn't say the Old Man is caught.
- A5b. Each stage's `clearLine` leads into the next stage's story card.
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
- J4. Jerry's Records has no vault: `grep -i vault js/stage12.js js/background12.js` finds nothing. (Other stages may use the word, e.g. the Cathedral's stone vaults.)
- J5. Vinyl records are thrown weapons; Vinyl Vic is fought in the back corner.

### Stage 13: Carrie Blast Furnace

- C1. Overcast afternoon daylight. Furnaces and stoves in rust and grey, all cold: no flames, plume,
  glowing openings, molten runner or HOT METAL sign; no warm `glow` light sources in the background.
- C2. Graffiti is layered, faded and weathered, lower in contrast than the fighters; no saturated
  neon colors; the color grade is not orange.
- C3. The scrap deer stands on the slag hill; weeds, sumac and saplings in the gravel and cinder;
  puddles reflect the grey sky; birds move.
- C4. The cast house has corrugated walls partly open to the sky and a cold trough full of debris.
- C5. The boss's moves are the same as before but none are molten: the cinder/rusty-water slide can
  be jumped, rusty ore balls roll, dropped scrap shows a shadow before it lands. `floodKind: 'lava'`
  is not used anywhere.
- C6. The boss bar says THE IRON BARON. After his defeat he escapes in the limo (as in H1), and the
  story continues to the tunnel.

### Stage 14: Squirrel Hill Tunnel

- T1. Starts outside the portal at dusk, with TURN ON HEADLIGHTS and NO LANE CHANGE signs. The story
  text names no direction (no "outbound").
- T2. Inside: tiled walls, sodium lights, lane signals, emergency niches, catwalk.
- T3. The back lane is full of cars, trucks, a bus and the Old Man's empty limo. Cars are drawn into
  the static layer, so none of them move; only brake lights, exhaust, hazards and HONK bubbles animate.
- T4. Road Rage Randy's horn shockwave can be jumped; tires and hubcaps can be dodged.

### Stage 15: Cathedral of Learning

- L1. No outside. The story card leads straight into the Commons Room: grey stone Gothic arches and
  vaults rising out of the top of the screen, iron lanterns, dark wood study tables and chairs, tall
  leaded windows (night outside), stone floor.
- L2. Then a corridor of Nationality Room doorways (each different: carved wood, stone, painted;
  generic invented flags and crests), then a stairwell and elevator lobby up to a high floor with
  night city lights in the windows, where Norm is fought. Areas join with the fade + caption.
- L3. Night: warm lantern light on stone, cool blue windows. Signs follow the text rules.
- L4. No university name, seal, mascot, team names or real people's portraits (D26).
- L5. Night Shift Norm has entries in BOSSES and ETYPES, backup at 62% and 30%, every move firing in
  bossprobe, and a README entry. His wet-floor slide can be jumped; floor-buffer charges telegraph.
- L6. After Norm, the clear text says the Old Man slipped away again, and TO BE CONTINUED plays.

### Graphics refinement (stages 1-8)

- R1. Each refined stage gets a before/after `survey.js` sheet at the same camera positions.
- R2. Sections, waves, props and slopes are unchanged; `bot.js` still reaches the boss with no errors.
- R3. More place-specific detail (CLAUDE.md visual rules), signs fit their boxes, fighters still read
  clearly, and frame time stays within A7.

### Round 10

- S1. `node tools/signaudit.js` flags nothing in any stage (no squeeze, overflow, lettering under 5 px,
  spill or overlap), and speccheck runs it.
- S1b. No other art (awnings, people, poles, props, a nearer layer, the fore) hides a sign's
  lettering on the finished screen: the audit renders the whole frame with each layer sign at 50%,
  20% and 80% across, and the sign must be fully readable at one of them (HIDDEN). A layer sign the
  camera never brings on screen is flagged too (OFFSCREEN); drop it or move it where it is seen.
- S1c. Two-line signs keep the same top and bottom margin as one-line signs (no line touching the
  box edge). Lettering is never drawn mirrored, scaled or at a half-pixel offset (TRANSFORM), except
  background3's mirrored EXIT seen from behind the door glass.
- S1d. Backgrounds, houses and stages letter every sign with `Y.signText`, so the audit sees it;
  no `Y.text(` or `fillText` there apart from that one mirror helper (speccheck).
- S2. On each stage's contact sheet every sign can be read at a glance at 1x, letters are evenly
  spaced, and no two lines of lettering touch. The reviewer looks at all 15 sheets.
- S3. The signs in the user's screenshots read cleanly: STEEL CITY OFFICE, CHIPPED HAM DELI and the
  blue sign in Dahntahn; SAMMY'S FISH MARKET, STRIP COFFEE ROASTERS, the FARM FRESH awning (no
  second line drawn over it), the chalkboards and the black sign at the right edge in the Strip.
- S4. Shops still look different from each other: at least five faces are used across the game,
  and neighbouring shops don't share a face and color.
- K1. *(Retired with D30: no slope joins remain.)*
- SL1. (speccheck) `js/background.js` has no `shear`, `slopeSegs` or `foreFlat`; `js/game.js` has no
  `slopeSegs`; no background file sets `foreFlat`.
- SL2. (`tools/slopecheck.js`) On every slope stage, layer, near and sky images are drawn under an
  integer translate only, and no `anim` or `fore` image, rect or path is drawn under a shear; anything
  else is flagged SKEW. (Moved from signaudit: slopecheck already renders every slope run.)
- SL3. (signaudit) HIDDEN and OFFSCREEN account for the vertical offset: a sign is on screen only if
  its box is inside y 31-270 at the tried camera position.
- SL4. (`tools/slopecheck.js`) Across every slope run, at 30 px camera steps: the ground band's top
  edge is at `y(x) - camY` (feet on the ground), `camY` is an integer, the near layer's source row is
  never clamped (CLAMP), and no transparent pixel or gap shows below the HUD.
- SL5. Flat stages are pixel-identical before and after (survey stages 1, 9, 13 at 0, 1200, 2400).
- SL6. (reviewer, surveys) On every hill, mausoleums, stones, houses, piers, racks, trees, posts and
  signs are upright; every base meets the ground or a plinth (no floating bases, no doors cut by the
  ground); water and the expressway deck are level and on screen; back layers move without bending.
- SL7. Animated pieces (candle flames, steam, neon, ripples, the fore's weeds and trunks) stay on the
  object they belong to at two different camY values on each slope stage.
- SL8. Frame time on slope stages (mean draw over 300 frames at fixed camX, Playwright) is no worse
  than before; A7 holds.
- SL9. bot.js reaches the boss on stages 5, 7, 8, 10 and 11 with errors 0; sections, waves, props,
  items and slope runs in `stageN.js` are unchanged.
- SL10. Each slope stage has one place-specific hill treatment: cemetery terraces or plinths;
  Millvale houses on stepped retaining walls with stoop steps; Sharpsburg piers lengthening under the
  level deck; the Junction ramp as a dock edge with upright racks; Frick's stepped stone wall and
  trees rooted at path height.
- HP1. Highland Park: the reservoir water is open and visible across at least half the survey shots,
  at least 30 px tall, with a sunrise reflection and gentle movement (ripples or birds).
- HP2. Highland Park: at least four distinct landmarks along the loop (the gate statues, the
  gatehouse, plus two new ones named in the builder's report); no two survey shots 900 px apart show
  the same fence-and-lamp run. The walking surface has detail and stays lower in contrast than the
  fighters. H1 and H2 still pass.
- CJ1. Construction Junction: no sign or card covers another sign's text, and every card is fully
  visible at some camera position (reviewer checks the survey sheet at 240 px steps).
- CJ2. Construction Junction: the floor has salvage, carts or markings at least every 240 px,
  none bright enough to be mistaken for an item (A9).
- TC1. Touch: holding the pad toward up-right moves diagonally, and sliding the thumb across the pad
  changes direction without lifting (Playwright with `hasTouch`, dispatching touch events).
- TC2. Touch: the pad and any button work at the same time; BACK does the back attack with one tap.
  The user tries it on a real phone, since Playwright can't stand in for a thumb.
- PS1. Losing focus or hiding the tab during play opens the pause menu; nothing pauses on the title,
  story or menus. Cutscenes (boss intros) and door fades don't auto-pause either: resuming always
  returns to play, which would cut them short.
- PS2. The pause menu's SOUND item works with keyboard, gamepad and touch; gamepad Select toggles
  sound; the setting survives a reload. On the SOUND row, attack and left/right toggle it, while
  Esc, P and Enter (start) resume, so leaving the menu never flips the setting by accident. P and
  touch START resume from any row (Round 11 review); Enter still chooses the highlighted row.
- DF1. (speccheck) From stage 2 on, `difficulty.dmg` and `difficulty.hp` are at least the previous
  stage's, and one of them is higher.
- LW1. In a stage 10 bot run, never more than 6 dropped weapons are on the floor at once, and stage-
  placed weapons are still there until picked up.
- CN1. After GAME OVER and CONTINUE, the score is the same as before, and the HUD shows the
  continues used.
- M1. (speccheck) `index.html`'s meta description gives the right number of stages and doesn't call
  any stage final.


### Round 11: title screen

- TS1. (speccheck) `drawTitle` calls no `drawFigure`, `fillText` or skewing transform; its text includes
  STREETS OF, YINZ, START GAME and WARP; no "©", "(C)", "LICENSED", "ALL RIGHTS" or "SEGA".
- TS2. (padprobe) On a title frame with the camera and frame pinned: the logo area (y 4-120) has gold
  and black outline pixels; the lower half shows the level (many distinct colours, lit-window
  highlights), not a flat overlay; the grade leaves the sky darker than before (baseline compare).
- TS3. (padprobe) START GAME and WARP are visible at once and work with keyboard, pad, touch and a
  click on a row; touch HIT chooses, JUMP and BACK go back, touch START resumes from pause; WARP still
  reaches every stage, area and boss (A4). The bottom prompt's wording follows the last input.
- TS4. (padprobe) Title frame time (update + draw) averages under 8 ms in headless Chromium (A7).
- TS5. The reviewer is shown the reference screenshot's description and the before/after title: no
  flame, brush, slanted or overlapping hero word, no chrome-blue first line, no copyright lines.

### Round 11: controllers

- GP1. (padprobe) A phantom pad in slot 0 with a stuck axis (axis 0 = -1, never at rest, no presses)
  and the real pad in slot 1: the real pad moves Stosh, attacks and pauses; the phantom moves
  nothing. With two real pads, either one works.
- GP2. (padprobe) Standard pad: d-pad, left stick, A jump, B/X attack, Y/LB/RB special, Start pause,
  Select sound.
- GP3. (padprobe) `mapping: ''` pads: d-pad on axes 0/1 (-1/0/1) moves in 8 directions; a hat axis
  (Chrome/Windows values: -1 up, -0.714 up-right, -0.429 right, -0.143 down-right, 0.143 down, 0.429
  down-left, 0.714 left, 1 up-left, 1.286 neutral) moves in 8 directions and rests at neutral, also
  when the d-pad is held on the first poll: nothing moves until it is released once (its neutral
  value marks the hat), then all 8 work; buttons 12-15 move.
- GP4. (padprobe) A stick held at 0.2 moves nothing; pushed to 0.6 then eased to 0.45 it stays held;
  a push shorter than 18 frames makes exactly one menu step.
- GP5. (padprobe) On the title and pause menus, the bottom face button and Start confirm; B resumes
  from pause and goes back from WARP and PAD SETUP; in play, A still jumps. Keyboard regression: Enter,
  J/Z, Esc, P, X/K behave exactly as before on every menu.
- GP6. (padprobe) Holding down in WARP for 60 frames moves exactly 8 rows' worth of steps (1 + 7
  repeats) and stops at the last stage; keyboard held ArrowDown does the same.
- GP7. (padprobe) A synthetic connect shows the toast; disconnect during play with no other pad opens
  pause; during a boss intro, door fade or on the title it doesn't.
- GP8. (padprobe) With `navigator.getGamepads` undefined, and with it throwing, the game loads and
  plays with 0 errors (A1).
- GP9. (padprobe) PAD SETUP: assigning JUMP=3, ATTACK=0, SPECIAL=1, START=7 on a `mapping: ''` pad
  makes those buttons do those actions; a reload keeps it; RESET restores the default.
- GP10. The user plugs in their retro USB pad: after one button press it is seen, PAD SETUP maps it,
  and it moves, fights, pauses and works every menu, in the local `index.html` and (if the browser
  allows pads in the embedded page) the artifact.

### Stage 9: Highland Park Reservoir

- H1. Comes right after Sharpsburg. After his defeat the Old Man gets up, says "BERTRAM! THE CAR!",
  limps to the limo by the gatehouse, gets in (door opens and shuts), and the limo drives off screen
  to the right with exhaust. Only then does STAGE CLEAR appear, and the story continues to stage 10.
- H2. The player can't hit or stop him during the escape, and the scene can't stall the stage.

## Open questions

- None open. Q9 (what to refine in Jerry's and the tunnel) waits for the user's marked screenshots.
- Later: Frick Park landmarks, hit-feel changes (combo counter, enemy spacing), title-screen
  difficulty choice. Offered in Round 10 and not picked.

Resolved in Round 9: Carrie overcast, no festival (D20); re-skinned fight (D21); the Old Man keeps
escaping (D13); TO BE CONTINUED (D22); Cathedral rooms (D24) and custodian boss (D25); refine stages
1-8 with parallel builders (D27, D28).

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
- Round 9: Carrie Furnace redrawn as a cold, overcast industrial site and moved to stage 13 (the
  Iron Baron escapes in the limo); the tunnel is stage 14; new stage 15, the Cathedral of Learning
  interior, with Night Shift Norm and his crew; the ending says TO BE CONTINUED; stages 1-8 refined.
  Built by five parallel builders. Review fixes: the Cathedral's Grad Student Greg had reused the
  key `greg` and replaced Growler Greg in stages 7-9 (renamed `gradgreg`; speccheck now rejects
  duplicate keys); the ending can't be skipped before TO BE CONTINUED shows; the stage 13 escape is
  tested too; J4 scoped to Jerry's Records.
- Round 10: Highland Park and Construction Junction art passes; phone controls, pause SOUND item,
  difficulty, weapon litter, continues that keep the score; sign lettering rebuilt (D37, D38);
  hills redrawn upright on all five slope stages (D39-D44), with `tools/slopecheck.js`.
- Round 11: new title screen (Dahntahn at night, gold girder-and-block logo, no characters, menu
  kept); USB controllers: all pads read safely, retro-pad fallback and hat d-pads, PAD SETUP, A to
  confirm and B to go back, menu repeat, plug/unplug toast and pause, prompts that follow the last
  input; `tools/padprobe.js`.
