# People (`engine/people.ts`)

One smooth body per person, sculpted from soft shapes at start (about a second each), moved by 16 bones. Elbows and knees solve themselves: you only say where hands and feet are.

```ts
const girl = new Person(GIRL); P.add(girl.root);
girl.pose(t, { at: V(0, 2.2, -12), yaw: Math.PI, handR: [-0.24, 1.66, 0.12], smile: 0.6, headPitch: -0.1, wind: [1.5, 0.3] });
```

## Look (`cast.ts`)
`tall` (m), `head` (1 = film proportion), `girth`, `skin`, `hair`, `eye`, `lip`, `top`, `topEdge`, `bottom`, `dress`: skirt, trousers, lungi, dhoti; `sleeves`: short, long; `hairdo`: braid, long, bun, short, bald; `cap`, `moustache`, `old`, `female`, `bindi`, `sash`, `shoes`, `jaw`.
Give each person ONE strong colour, a different height and a different head shape. Skin: a little less orange than you think; evening light adds orange.

## Pose
- `at` feet on the ground, `yaw` 0 looks to +z, PI looks to -z.
- `handL/R`, `footL/R`: body space, x = the person's left, y up from the ground, z front. For a body of 1 m: shoulder y 0.68, belly 0.5, hip 0.4; multiply by `tall`. **Child of 1.32 m: belly hands y 0.62, chest 0.79; 0.86 already covers the mouth.**
- `low` lowers the hips (kneel: 0.27 x tall with feet behind and `knee: [0.1, -0.1, 1]`), `lean`, `side`, `twist`.
- `...gait(phase, tall, run)` walks (0) or runs (1); phase = seconds x 2.75 for a running child, speed 4.6 m/s.
- Face: `smile` -1..1, `open`, `brow` (1 surprise, -0.75 resolve), `worry`, `lid` (1 closed), `look: [x, y]` eyes, `headYaw/Pitch/Tilt`. Blinks come by themselves.
- `wind: [x, z]` in body space pulls hair, skirt and sash: running = z -2.8; storm from the side = x 1.6.
- Things in hands: `palm(0 left | 1 right)` gives the matrix. A person can sit in a boat: add `root` to the boat, then `at` is in boat space.
- The cap can change heads: `capMesh`, `headMatrix()` (see shot "cap" in DARYA).

## What acts well, what does not
Good: looking up, looking away, tears by lids and brows, wonder, running from behind, kneeling, hugging from the side, waving, holding up a lamp.
Weak: fingers doing fine work, talking, hands near the lens, two faces touching from the front, crowds. Stage around them: use the back, the silhouette, or an insert of the object.
