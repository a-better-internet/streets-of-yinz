# Streets of Yinz

A side-scrolling beat 'em up set in downtown Pittsburgh, playable in any modern browser. It plays like
the classic arcade brawlers: you walk the street, the camera locks, waves of thugs come at you, and you
clear them to move on. Every character, background, sound and song is original. The art is drawn in
code and the audio is synthesized, so there are no image or audio files.

**Stage 1: Dahntahn.** A December night in downtown Pittsburgh, from the storefront blocks through the
Liberty Ave construction zone, Market Square and the big department store clock, ending at the glass
castle plaza with its giant holiday tree, where Boss Jaggerbush is waiting.

## Play it

Open `index.html` in a browser. There's no build step and no server is needed.

If you'd rather serve it locally:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Controls

| Action | Keyboard | Gamepad |
| --- | --- | --- |
| Move | Arrows / WASD | D-pad / left stick |
| Attack / pick up | J or Z | X / B |
| Jump | K, X or Space | A |
| Special | L or C | Y / bumpers |
| Pause / start | Enter (or Esc, P) | Start |
| Mute | M | |

On a phone or tablet, on-screen buttons appear automatically.

**Moves**

- **Combo:** tap attack for jab, cross, uppercut, kick. The kick knocks the enemy down. The combo only
  advances while your hits land.
- **Run:** double-tap left or right. Attack while running is a shoulder barge, and jumping while running
  gives a long jump.
- **Jump kick:** attack while in the air.
- **Back attack:** press attack and jump together for an elbow behind you.
- **Grab:** walk into an enemy. Then press attack for knees (the third knee knocks them down), or hold
  back and press attack to throw them over your shoulder. A thrown enemy knocks down anyone they land on.
- **Towel spin (special):** hits everything around you and makes you briefly invulnerable. It costs a
  little health.
- **Pierogi Stampede (super):** the gold meter fills as you land hits. When it's full, Special sends a
  herd of giant racing pierogies across the screen.
- **Weapons:** press attack while standing on one to pick it up. Weapons break after some uses.
  Throwable ones fly with Special.

## The cast

**Stosh Kowalski**: our yinzer. He wears a black and gold toboggan, a mullet, a big 'stache, a black
and gold jersey over a thermal, jeans and work boots, with a gold towel over his shoulder.

| Enemy | Look | What they do |
| --- | --- | --- |
| Jagoff | Gray hoodie, beanie | Basic brawler; punch into hook |
| Jagoff Jr. | Red hoodie, backwards cap | Faster; punch into kick combo |
| Slick Vinny | Leather jacket, gold chain | Knife slashes, lunging stab, throws knives |
| Nebby Nan | Curlers, purple tracksuit | Fast slaps, flying jump kick, backflips away |
| Cleveland Kevin | Brown and orange jersey | Keeps his distance and lobs beer bottles |
| Detour Dan | Hard hat, safety vest | Long snow-shovel swings, throws traffic cones |
| Parking Chair Pauly | Flannel and combover | Smashes with his parking chair, then throws it |
| Mohawk Mikey | Green mohawk, studded vest | Rushes in with a running dropkick |
| Big Stelko | Huge steelworker in overalls | Super armor, double-axe slam, bear hug (mash to escape), shoulder charge |
| **Boss Jaggerbush** | Fur coat, pompadour, shades, cigar | Punch combos into an uppercut, a bull-rush charge (he gets dizzy after), a jumping ground slam with shockwaves you have to jump over, and he calls in backup when hurt |

**Weapons:** lead pipe, baseball bat, hockey stick, knife, cast-iron skillet, parking chair, beer
bottle, snow shovel.

**Food and goodies:** pierogies, the cookie table, a chipped ham sammich, a sammich with fries on it
(full heal), a jagoff's wallet (points) and a gold towel (1-up).

## Project layout

```
index.html          page, canvas and touch controls
css/style.css
js/core.js          constants, helpers, 5x7 pixel font
js/input.js         keyboard, gamepad and touch
js/audio.js         synthesized sound effects and chiptune music (WebAudio)
js/figure.js        jointed character renderer, poses, weapon shapes
js/data.js          character looks, weapons, food, enemy roster
js/background.js    procedural downtown Pittsburgh parallax layers
js/entities.js      player, enemy AI, boss, items, breakables, projectiles, super move
js/stage1.js        stage 1 sections, waves, breakables, boss dialogue
js/game.js          game flow, camera locks, waves, effects, HUD, menus
js/main.js          boot and fixed-timestep loop
```

### Adding the next stage

- **Waves:** a stage is a data object like `Y.STAGE1`. Each section locks the camera at `at` and runs
  its waves, given as `[enemyType, 'L' | 'R' | '?']`.
- **Enemies:** add a look to `Y.STYLES` and an entry to `Y.ETYPES` in `js/data.js`. A new enemy is
  mostly a palette, clothes, hair and hat, plus its stats and attack list.
- **Backgrounds:** `js/background.js` builds each layer from small painter functions (`storefront`,
  `crossStreet`, `ppgPlaza`, ...), so a new neighborhood is a new list of those.

### Dev shortcuts

- `index.html?boss` starts at the boss fight.
- `index.html?section=3` starts at that section (0 is the first).
