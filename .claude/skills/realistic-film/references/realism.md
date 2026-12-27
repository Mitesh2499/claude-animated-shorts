# Realism: ten techniques and the usual faults

Reference A (45 s, 720x1280, 30 fps, one voice) takes a plastic-looking valley and adds one thing at a time. Same list here, with where it lives in our engine:

| # | Technique | What it fixes | Engine |
|---|---|---|---|
| 1 | Displacement | smooth cones instead of mountains | `makeLand(height, ...)` + rain erosion (`drops`) |
| 2 | Procedural textures | flat colour | `landMat` (rock on steep, grass on flat, snow above a height, wet at the shore), `solidMat` |
| 3 | Alpha-cut foliage | trees like paper cones | `pine`, `tree`, `palm` |
| 4 | Instancing | bare ground | `scatter` + `copies`: 26,000 grass tufts in one draw |
| 5 | Soft shadows | things float | sun moves inside its disc in every exposure (`Mood.soft`) |
| 6 | Light through thin things | dead leaves and petals | `leafMat({ thin })` |
| 7 | Planar reflection | blue plastic water | `lake()` mirrors the real scene |
| 8 | Moving normals | frozen water | `lake({ wave })`, `ripple()`, `waterfall()` |
| 9 | Air | no depth | `Mood.mist`, `clear`, `rays` (real sun rays through shadows) |
| 10 | Glow | lamps look painted | `glowMat`, `flames`, `Mood.bloom` |

Ours adds: every frame is the average of 14 exposures, so motion blur, lens blur, soft sun and **sky light that leaves corners dark** are real, not faked.

## Fault list (look for these in every still)
- **A wall in front:** hills too steep and near. Leave sky: skyline about 60-75 % up the picture in a wide shot.
- **Everything the same distance:** needs foreground, middle, far, very far; each paler than the one before.
- **Bare island, bare wall, bare table:** real places have clutter: stones, weeds at the edge, stains, one crooked thing.
- **Burnt-out subject:** a fire light 5 cm from petals needs power about 0.05, not 0.35. White flowers next to a flame = too strong.
- **Camouflage:** big soft stains on stone. Raise `scale`, lower `dirt` and `moss`.
- **Petals or leaves with needle points:** real ones end round and a little torn.
- **Glow everywhere:** only the brightest thing may bloom.
- **Purple dusk:** keep the sky blue and only the horizon warm.
- **Camera in the grass or under the ground:** use `land.h(x, z) + metres` for low cameras.
- **A light that pops off:** something hidden still shines (no shadow on it).
- **Blocky blur spots:** raise `boost` for that shot (2-3), or lower `blur`.
- **A flat empty foreground:** put the lens behind flowers, a branch, a railing, a wet stone.
- **Giraffe skin:** crack patterns on stone or plaster. Cracks must be rare and thin.
- **Lamp light too strong at night:** `exposure` is high in the night moods, so a lamp needs 3-5, not 15.
- **Final differs from the test pictures:** always compare the same second at the final `--samples`. (Two such faults were found and fixed in the engine on 2026-12-27: light directions that lined up at 14 exposures, and sky light kept from the first frame of a piece.)
- **Toy look:** wrong size, too much blur in a wide shot (keep `blur` under 0.008 beyond 20 m), or too clean.

## What does not look real (do not promise it)
Faces, hands, talking people, animals close up, crowds, food in close-up, cars and city streets with signs. Possible with work: a person from behind in cloth, a boat, a bicycle, simple rooms, objects of clay, stone, wood, metal, glass.
If the user needs those, the honest answer is a generator service (`professional-song-visual-storytelling/references/generation.md`): none is installed here, the graphics card has 4 GB, and most services cost money.
