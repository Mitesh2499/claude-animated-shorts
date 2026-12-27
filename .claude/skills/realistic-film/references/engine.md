# Engine: what exists

Everything is in metres, +y up. Imports are `./engine/...`. Read `src/film.ts` of the starter ("The Last Lamp") once: a full film in about 60 lines. A `frame(t)` must depend on `t` only (frames render out of order; use `rnd(i, seed)`, never `Math.random`).

```ts
const P = new Place({ shade: 230 });                                  // shade = metres that get shadows round the subject
const land = makeLand(height, landMat({ water: 0, snowFrom: 135 }), { size: 1100, near: [0, -4] }); P.add(land.mesh);
lake(P, land, { y: 0, wave: 0.6 });                                   // mirror water; one per place
P.add(copies(pine(17), scatter(land, 9000, { box: [-300, -600, 300, -120], gap: 4, ok: (x, z, h, flat) => h > 1.5 && flat > 0.6 })));
return { frame: (t) => { const shot = cameraAt(keys, t); P.light(t, MOODS.golden, V(0, 1, -8)); return { a: { place: P, scene: P.scene, shot, exposure: m.exposure, saturation: m.saturation, bloom: m.bloom }, boost: 1 }; } };
```

| File | Gives |
|---|---|
| `place.ts` | `Place` (`add`, `light(t, mood, at)`), `MOODS`: morning, noon, golden, sunset, dusk, night, overcast; `mixMood(a, b, k)` for a sunset inside a shot; `G.wind.value.set(x, z, strength, 0)` |
| `land.ts` | `makeLand(height(x, z), material, { size, cells, drops (rain erosion), keep (no erosion here), near, n, rough })` -> `.mesh .h(x, z) .flat(x, z)`; `scatter(land, n, { box or at + r, gap, seed, ok })`; `copies(parts, spots, { min, max, sink, lean, tint })` |
| `material.ts` | `landMat({ rock, grass, soil, snow, snowFrom, water, grassTo, steep })`; `solidMat(color, { kind: stone plaster wood cloth clay smooth, blocks: [w, h], moss, dirt, metal, rough, bump, scale, local })` (`local: true` for things that move); `glowMat`, `leafMat`, `real()` for your own surface |
| `plants.ts` | `pine(h, lod)`, `tree(h, { w, leaf, dark, form })` (blossom: pink leaf), `palm(h)`, `grass({ h, blades, color })`, `flower("daisy" "poppy" "lupin" "marigold")`, `marigold()` head, `flowerHead(rings)` for others |
| `water.ts` | `lake` (`wave` 0.1 pond, 1 lake, 2.4 sea; `foam`), `place.water.ripple(i, x, z, size, strength)`, `waterfall(w, h)`, `puffs(n, { box, size, rise, life })` spray, smoke, steam; `falling("rain" or "snow")` then `.at(camera)` each frame |
| `build.ts` | `temple(h)` and `house(w, h, d, { kind })`, both with `.lit(0..1)`; `diya()`, `leafBowl()`, `flames([[x, y, z, size]])` + `.set(i, ...)`, `fireLight(power, reach)` + `.flick(t)`, `flag`, `boat(length, color)`, `rockGeo(seed)`, `birds(n)`, and `box`, `lathe`, `mesh` for new things |
| `joins.ts` | `sequence([{ from, join, frame }])` + `lazy` for several places |
| `camera.ts`, `clock.ts` | `cameraAt(keys, t)`; `scene(id).t0 .t1 .k(t) .at(k)`, `cue(name)` |

## Picture settings
- `Mood`: `sun`, `power`, `soft` (sun size), `sky` (sky light), `clear` (km until haze wins), `mist` (0.003 light, 0.012 thick), `mistH`, `rays`, `clouds` 0-1, `stars`, `exposure`, `saturation`, `bloom`. Copy one and change it: `{ ...MOODS.golden, az: 62, mist: 0.0035 }`. `az` 0 = sun toward +z (behind a camera that looks to -z), 90 = right, 180 = in the picture.
- Key: `pos`, `look`, `fov`, `blur` (lens radius in m: 0.006 wide, 0.012 close), `focus`, `hold`. Low cameras: `pos: () => V(x, land.h(x, z) + 0.7, z)`.
- Light `at` = the place where shadows are sharpest. Move it per shot.
- `boost` on a shot multiplies the exposures: 2-3 for a close-up with strong blur.

## New things
Build from `lathe` (anything round), `box`, extruded shapes and `solidMat`; bend the corners, add one flaw, then scatter small stuff round it. If a second film needs it, move it into `build.ts` or `plants.ts`.

## Cost (RTX 3050 laptop, 1080x1920, 14 exposures)
About 8 s to start, then about 0.6 s per frame for wide shots and 1.5-2 s with `boost: 2.5`: 21.5 s of film in about 10 minutes. `studio/film.mjs` asks Chrome for the NVIDIA card; without that (`GPU=slow`, or an old script) everything takes 4 times longer. Pieces of 110 frames, one render at a time: one long run filled the memory. Biggest savings: fewer pines with `lod 1`, smaller `n` in `makeLand`, hide the lake when it is not in the picture.
