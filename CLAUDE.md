# Streets of Yinz: rules for agents

A browser beat-'em-up set in Pittsburgh. Plain JavaScript, no build step, no libraries, no image or
audio files: all art is drawn in code on a canvas and all sound is synthesized with WebAudio.
Open `index.html` to play. README.md describes the game for players; this file is for agents.

**Read SPEC.md before any work, and update it after.** SPEC.md holds the goals, decisions (with
reasons) and acceptance criteria. When you make or change a decision, record it there with its reason.
When you add a feature, add its acceptance criteria.

## Workflow

Follow this loop for every new request:

1. **Spec first.** One subagent questions the request and drafts the change to SPEC.md. A second
   subagent critiques that draft without editing it.
2. **Bring the user the open questions** from both.
3. **Wait for the user to approve the spec** before building.
4. **Build with a single builder** (see "Parallel work" below for the exception).
5. **Review.** Run the `reviewer` agent (`.claude/agents/reviewer.md`). It has not seen the build
   discussion, and should not be told it. Fix what it finds, then report to the user what changed
   and anything still open.

Small fixes the user dictates exactly (a typo, a color, "move this sign left") can skip steps 1-3,
but still get recorded in SPEC.md if they change a decision.

### Visual feedback

- The user sends annotated screenshots. Fix every marked issue, and list each one in the report.
- Show before-and-after screenshots for each visual change. Chromium and Playwright are installed
  in the cloud environment; see `tools/`. If a browser is not available, say so.

### Parallel work

The game is already split into separate files, so parallel builders are possible, but **ask the
user before going parallel**.

- **Safe to split:** each stage's `js/stageN.js` and `js/backgroundN.js` pair belongs to one builder.
  `js/houses.js` and `js/audio.js` can each have their own owner.
- **Shared files: one owner per round.** `js/data.js` (styles, weapons, foods, enemy types, bosses),
  `js/entities.js` (AI, boss moves, projectiles), `js/figure.js` (weapon shapes), `js/game.js`
  (stage list, menus, ending), `index.html` (script tags), `README.md` and `SPEC.md`. Builders on
  other files send the additions they need to the owner, or add them in one merge step at the end.
- Editing subagents run with `isolation: worktree` (each gets its own copy) and their branches are
  merged afterward. Check that the merge doesn't drop entries from shared tables.
- Do not turn on agent teams without the user's approval (experimental, costly in tokens).

## Git and publishing

- Work on the branch the session names (as of Round 7: `claude/funny-lovelace-jj3lav`). Never push
  elsewhere without permission. No pull requests unless asked.
- Don't put model names in code, commits or files.
- The game is published as a claude.ai artifact (slug `22412fda-e3c6-44bf-bfb2-4826b71776c2`).
  Republish changed files in patch mode after each round, with the live version as base.

## Content rules

- Original work only. Don't recreate an existing game's characters, art, music or levels.
- Real Pittsburgh places are fine when the user asks for them. Don't depict real people (no owner or
  staff likenesses), real phone numbers, real bus routes, sports team names, or real businesses the user didn't ask for.
  Invent neighbor shops ("BAGELS BIALYS COFFEE", "TAILOR ALTERATIONS").
- Tone: affectionate Pittsburghese ("yinz", "n'at", "jagoff", "dahntahn"), PG violence, comic.
- Enemy and boss names are alliterative nicknames (Vinyl Vic, Road Rage Randy).

## Visual rules

- **Resolution:** internal canvas 480x270, scaled up crisp (no smoothing). Pixel art drawn with
  `fillRect` and polygons; no anti-aliased text.
- **Layout constants:** `BASE_Y` 170 (building base), `CURB_Y` 196; fighters walk on y 180-262. The
  HUD covers y 0-30, so nothing important goes up there.
- **Text:** all sign lettering goes through `Y.signText(g, str, x, y, w, h, opts)`. Every face is a
  bitmap pixel face (D37); text is never squeezed by a fraction. Vary `face` (pixel, small, tall,
  bold, serif, italic, sans, black, mono, condensed) to suit the business; `node tools/fontsheet.js
  out.png 4` shows them all. `max` is the lettering height cap: 2x needs `max` >= 14. Keep `max` (size cap, default 10)
  small; only hero signs get big. Two-line signs are two calls, not `wrap`, when the box is short.
  Size boxes for the words: if the audit flags a sign, shorten the wording or enlarge the box.
  **Run `node tools/signaudit.js <outDir> <stages>` for every stage you touch, fix every flag, and
  look at its contact sheet** before reporting.
- **Color:** each stage has its own time of day and palette, finished with a `grade` overlay. Lit
  windows, neon and fire use `glow`. Keep backgrounds lower in contrast than the fighters, so
  fighters and items read clearly.
- **Depth:** back layers move slower (`par` < 1); the near layer moves with the camera; the `fore`
  hook draws in front of the fighters and should be sparse (roof edges, weeds, smoke), never a block
  that hides fights.
- **Detail:** Pittsburgh specifics (houses, signs, landmarks) matter more than generic filler. Vary
  repeated elements with the seeded random helper, never `Math.random()` in drawing code, so
  backgrounds stay the same every frame.

## Code rules

- Everything hangs off the global `Y`. Each file is an IIFE that adds to it. Script order in
  `index.html` matters: core, input, audio, figure, data, background kit, houses, backgrounds,
  entities, stages, title, game, main.
- **Stages** are data (`Y.STAGEn` in `js/stageN.js`), listed in `STAGES()` in `js/game.js`. Fields:
  name, short, subtitle, theme, len, music, difficulty, story lines, sections (`at`, waves), props,
  items, boss id and dialogue, clearLine (sets up the next stage's story), optional `areas`/doors
  and `slope`.
- **Backgrounds** register `Y.BG_THEMES.name` and return a `Y.ParallaxBG` spec: `sky`, `layers`
  (`{c, par, y, anim}`), `near`, `anim`, `fore`, `grade`. Pre-render static art into the layer
  canvases; only moving things go in `anim`/`fore`. Layer canvas width is `ceil(W + LEN*par) + 4`.
  Use the shared kit `Y.BGU` (brickTex, lampPost, meter, hydrant, sidewalkDetail, streetDetail,
  glow, grime, foliage...).
- **Hills** (stages with `slope`): scenery is always upright and only the ground inclines (D39-D41).
  The theme gets `o.hill`, builds its near layer with `hillCanvas`, stands each piece with `hillLift`
  (plus a plinth painter such as `stonePlinth` where the ground falls away), paints ground surfaces flat
  and lays them with `hillBand`, and places world pieces in `anim` with `hill.y(x) - camY`. Never shear
  or skew a layer. `node tools/slopecheck.js` must pass; `js/background5.js` is the worked example.
- **Enemies and bosses** are data in `js/data.js` (`STYLES`, `ETYPES`, `BOSSES`); new attack
  behaviors go in `js/entities.js` (`EATK`, `RANGED`, boss move handlers). Bosses summon backup at
  62% and 30% health.
- **Weapons** need an entry in `Y.WEAPONS`, a shape and a `WEAPON_LEN` in `js/figure.js`.
- Game logic runs on a fixed 60 Hz timestep. Keep per-frame drawing cheap; 60 fps on a laptop.
- No new dependencies and no build step. Tests use the preinstalled Playwright only.

## Testing

Run from the repo root. Stage numbers in URLs are 1-based; tool arguments are 0-based.

- Syntax: `for f in js/*.js; do node --check $f || break; done`
- `node tools/signaudit.js /tmp/signs 1,2`: every sign in those stages (1-based), flags unreadable
  lettering and writes a 3x contact sheet per stage. Must flag 0.
- `node tools/speccheck.js`: checks the testable SPEC.md criteria (sign text, no "vault", no team
  names, stage/boss/README consistency). Must report 0 failed. Add a check when you add a criterion
  that can be tested by reading code or data.
- Dev URLs: `index.html?stage=12`, `&boss` (jump to boss), `&section=3`, `&god` (no damage).
- `node tools/bot.js "file://$PWD/index.html?stage=13&god" /tmp/b13/s 150`: plays the stage
  automatically for 150 s, logs state every 10 s and screenshots. Pass if it reaches the boss or
  clears, and prints `errors: 0` with no `PAGEERR`.
- `node tools/slopecheck.js 5,7`: hill stages keep feet on the ground, whole-pixel camera, no holes,
  no skewed draws. Must report 0 failed.
- `node tools/padprobe.js [outDir]`: fake gamepads (standard, retro, hat, phantom, unplugged, blocked
  API), PAD SETUP, menu confirm/back/repeat with pad and keyboard, and the title's pixels. Must
  report 0 failed. Real pads still need the user.
- `ST=12,13 node tools/bossprobe.js`: cycles each boss through its moves; every move in the boss's
  `moves` list should show up, with 0 errors.
- `node tools/survey.js 12 0,480,960 /tmp/s13-`: clean background screenshots (no HUD or fighters)
  at camera x positions, for checking art and signs.
- Look at the screenshots before reporting. A change isn't done until it's been seen.
