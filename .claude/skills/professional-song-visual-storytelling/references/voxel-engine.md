# Voxel engine (code route)

`templates/voxel-project/`: three.js 0.170 inside Remotion 4.0.250, shared by all films through `studio/film.mjs`. `./engine/...` in a `film.ts` is found there. Fix a bug or add a feature in the shared file; only for a change that other films must not get, `film.mjs own . src/engine/<file>` gives this film its own copy. Read `examples/lantern-road/film.ts` first; it is a full film in about 100 lines.

| File (`src/engine/`) | Gives you |
|---|---|
| `clock.ts` | `scene(id)`, `cue(name)`, `word("...")`, `energy(t)`, `pulse(t)`, all from `timeline.json` |
| `voxels.ts` | `Voxels` grid (`set`, `box`, `room`, `mesh`, `hits`), `wordBlocks`, `plants` |
| `core.ts` | seeded noise, 16 px block textures (`PAINT`, `addPaint`), the dissolve wave |
| `character.ts` | `Character(name, look)`, `pose()`, `expression`, `hang()` for carried objects |
| `library.ts` | finished parts from earlier films: `makeBird`, `makeFlock`, `makeCage`, `cloudMesh`, `thread`, `flyBlocks` (pictures: `studio/parts/voxel.jpg`) |
| `props.ts` | lantern, lamp post, boat, campfire, trees, cottage, `part()` for new ones |
| `sky.ts` | `MOODS`, `mixMood`, `Sky`, `makeWater` (also ice), `particles` |
| `stage.ts` | `sequence(worlds)` with hidden joins (whip, dive, wipe, iris, flash, melt), `landAt`, `popAt`, `signBoard`, `curtain`, `lensMount` |
| `camera.ts` | `cameraAt(keys, t)`: smooth, never overshoots a key |
| `View.tsx` | sub-frame accumulation (motion blur + depth of field + anti-aliasing), bloom, grade |

## Writing `film.ts`
`makeFilm()` builds the world once and returns `frame(t)`. **`frame(t)` must be a pure function of `t`**: frames render in parallel and out of order, several times each. No `Math.random`, no counters, no "previous frame".
Inside `frame`: pose characters -> set lights and props -> choose the mood -> `cameraAt` -> `sky.apply` -> water and particles -> return the picture.

- **Several places:** make one `THREE.Scene` and `Sky` per world, use `sequence()` from `stage.ts` (times from `scene()`; give each world its own keys that start before and end after it). Fast joins raise the sub-frames by themselves, so those frames cost 2-4 times more. For a dissolve return `{ a, b, k }`.
- **Dissolve wave:** build two grids of the same ground, `mesh({ wave: -1 })` old and `mesh({ wave: 1 })` new, and grow `U.uWave` (x, z, radius).
- **World breaks apart / rebuilds:** `mesh({ lift: true })` and `plants(..., { lift: true })`, then drive `U.uLift` (centre x, centre z, front radius, height) and `U.uPull` (drift x, y, z, share swallowed). It is reversible: run the radius back to rebuild. Keep such grids 2-3 layers thin, and raise the swallowed share before a big picture, or debris hides it.
- **Eclipse:** `MOODS.eclipse`, and `mood.eclipse` 0..1 slides a black disc over the sun. Bright words inside the disc read very well.
- **Flying words:** `flyWord("END", { block, size, maxWidth, glow, from, to })`, `update(kIn, kOut)`: assembles from loose blocks and breaks up again. `wrap: r` bends it round a cylinder (put the group at the surface; keep `maxWidth` under about 1.7 r or the ends turn away), `arch: r` over a circle.
- **Hidden change of place:** go black around a character with only their lamp lit, move character and camera together (keys relative to the character), light the new place.
- **Words:** `const w = wordBlocks("LIGHT", { block: "gold", size: 3, maxWidth: 5 })`, add `w.group`, call `w.reveal((t - word("light").t0) / 0.4)`.
- **Camera keys** can ride with a character: `pos: (t) => ...`. In 9:16 the horizontal view is only about 26 degrees at `fov` 45: keep `look` on or near the subject while circling, or it leaves the frame.
- **Collision guard:** return `solid: (p) => name | null`. Preview lists every collision; the final render stops at the first.
- `blur` is the lens radius in blocks: 0.02-0.05. Above 0.1, raise `--samples`, or the blur shows as separate copies.

## Look checks
- Lantern-type lights: `emissiveIntensity` about 0.6 and light power about 4-5. Higher burns to white and loses the pixels.
- Camera towards the sun gives the reference glow, but faces go dark. For a face moment, light it with a prop or turn away from the sun.
- `blackout` should still show the silhouette. Check on a phone at half brightness.
- Yellow turns green when too bright: go more orange and darker in the texture.

## Cost (RTX 3050 laptop, 1080x1920)
Preview of 28 s: about 90 s. Final of 28 s (846 frames) at 12 samples: 357 s. A full song is many times that: render by range (`film.mjs video . --to out/part_01.mp4 --range 0-1799`, next `--range 1800-3599` ...), join with `assemble.py . --video "out/part_*.mp4"`, and keep the parts so that one fix does not cost a full render. Each mirror surface nearly doubles the cost of the frames that show it; hide it (`mesh.visible = false`) when it is off screen.
