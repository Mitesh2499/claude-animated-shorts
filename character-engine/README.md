# Character engine

2D characters drawn completely in code (SVG.js) and moved by GSAP. No pictures, no build step: open `index.html` by double click.

| File | What it is |
|---|---|
| `index.html` | demo: animations, expressions, sliders, joints, asset library, save as SVG |
| `sheet.html`, `sheet_bhakti.html` | design sheets: Krishna alone, whole cast of the Bhakti film |
| `check.html` | automatic checks; `check.html#flute`, `#talk+flute` or `#boy:talk,smile` checks only those |
| `src/core/geo.js` | curves, limbs, elbow calculation, cloth outline |
| `src/core/paint.js` | gradients, soft shading, one shape with its shadows |
| `src/library/assets.js` | props and jewellery, one master drawing each, reused everywhere |
| `src/library/props.js` | crow, milk, thali, oil, coins, lamp, halo, Shani's crown |
| `src/library/looks.js` | colours, expressions, mouth shapes for speech |
| `src/library/parts.js` | `Face`, `Hair`, `Hand`, `Arm` (with wide sleeve) for any character |
| `src/characters/krishna.js` | Krishna; `{ seat: true }` makes him sit on a block |
| `src/characters/figure.js` | what other standing characters share: pose, head, arms, joints |
| `src/characters/boy.js`, `shani.js` | the boy, Shani Dev (`{ crow: false }` leaves out the crow) |
| `src/animation/controller.js` | GSAP timeline and the states |

Drawing and animation meet in one place: `character.pose`, a plain list of numbers. GSAP changes the numbers, `render()` draws them.

## Use

```js
const draw = SVG().addTo("#stage").viewbox(0, 0, 1240, 1540);
const krishna = new KE.characters.krishna(draw).at(590, 1450, 1);   // floor point, size
const c = new KE.Controller(krishna);
c.express("happy");
c.hand("L", { x: -196, y: -716, r: -92, bend: -1 }, "bless");       // side of the picture, place, grip
c.talk([["m", 0.1], ["a", 0.14], ["o", 0.12]]);                      // mouth shapes with seconds
KE.states.flute(c);
```

For a film: `new KE.Controller(krishna, { paused: true })`, line up everything with times (`KE.states.talk(c, 0); KE.states.flute(c, 6)`), then `c.seek(frame / 30)` for each frame. The same time always gives the same picture. Line up states in the order they happen.

## Make a film

```bash
node studio/film.mjs new soft-2d C:/Projects/Reel/<nn-name>      # starter with two shots
node studio/film.mjs sheet <folder> 9 --scale 0.17               # whole film as pictures
node studio/film.mjs video <folder>
```
`src/film/stage.js` has `Film`, `Shot` (layers with depth and blur, camera, stickers) and `Actor` (character whose mouth follows the voice); `src/film/sets.js` has room, temple, hill, garden, rays, petals. Sound, shot list and checks: skill `mythology-2d-skit`. Maker's name in the picture: `F.watermark("MiteshJourney", { shotId: [[x, y, turn]] })`, one or more places per shot, on clothes and drawings, never on a face or a word. Complete films: `examples/bhakti-schedule/` (dialogue), `examples/the-third-house/` (narrator).

`F.cue("name")` gives the second of a cue; the shot on screen is searched first, so several shots may use the same cue name.

`src/film/space.js` (`KE.space`): eight planet houses, doors, street in space, sun lamp, tally row, NOT HOME stamp, dust. `F.captions(words, { at, skip })` writes the narrator's words with the spoken one in yellow; words = `[from, to, text, piece]`.

### Film with our own narrator

Copy `examples/the-third-house/audio/` to `<folder>/audio/` and change the texts. `V` = `C:/Projects/voice-lab/.venv/Scripts/python`, `D` = film folder.

```bash
$V D/audio/job.py D                                      # texts -> job.json (voice, speed)
$V C:/Projects/voice-lab/kokoro_tts.py D/audio/job.json  # one wav per piece, with word times
$V D/audio/place.py D                                    # pieces on one timeline, with the pauses
$V D/audio/mix.py D                                      # own music and effects -> music.m4a
$V D/audio/shots.py D                                    # word times -> shots.json, words, captions
```

## Add a character

1. Add colours under `KE.palettes` in `looks.js` (same keys as `krishna`).
2. Copy `characters/boy.js` to `characters/<name>.js`. It extends `KE.Figure`: give the sizes in the constructor, draw in `build`, move cloth and hair in `body`; `(0, 0)` is the floor between the feet and up is negative.
3. Keep `Face`, `Hair`, `Hand`, `Arm`. Change the face outline with `new KE.Face(p, H, C, { shape: "M..." })` and the eye colour with `{ iris: [light, mid, dark] }`; give your own list of hair locks (`L` = line from root to tip, `w` = half width along it, `sway` = how far the tip swings).
4. Draw the clothes with `p.shape(...)`, then `.shade()` for soft shadow and `.fold()` for folds.
5. New props go in `assets.js`: one function per prop, then `lib.use(group, "name", { x, y, r, s })`.
6. Register it: `KE.characters.<name> = ...`, add the script line to the pages, and run `check.html`.

A new expression is one line in `KE.expressions`; a new grip is one line in `KE.grips`; a new state is one function in `KE.states`.

## Limits today

Everyone stands in one leg pose; Krishna can also sit. Only Krishna can play the flute. Walking and a side view are not built.

Libraries: SVG.js 3.2.12 (MIT), GSAP 3.15.1 (standard no-charge licence), both in `vendor/`.
