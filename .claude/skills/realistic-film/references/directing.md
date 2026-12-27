# Directing: the shot list

From reference B (Santa, 32.7 s): the same idea typed as one lazy line gave a flat cartoon in 53 seconds; planned first, it gave a film in about 2 hours. The plan was a shot list with one sentence of idea ("One small warm light crossing a big cold night, and the kind face behind it"), three shots, and for each shot camera, light, movement order and sound.

## The idea sentence
Subject + contrast + change. "One small flame goes out alone on a big dark lake, and hundreds answer it." If there is no change in it, it is a wallpaper.

## Questions for each shot (fields of `shots.json`)
| Field | Question | Good answer |
|---|---|---|
| `why` | What would be missing without it? | "The turn: it is not alone" |
| `camera.size` | wide, medium, close, macro | never the same twice in a row |
| `camera.move` | from where to where, in metres | "crane down and push in, 7 m to 5 m" |
| `camera.focus` | what is sharp, does it change | "flowers, then the temple" |
| `light` | time of day, where the sun is | "low sun from the right" |
| `brightest` | the ONE brightest thing | "the flame" |
| `motion` | what leads, what follows after how many ms | body 0, arm +60, sack +90, pompom +150 |
| `sound` | what do we hear and when | on the action, a step sound on every step |
| `cues` | moments the code must hit | `{"cue": "others", "at": 1.4}` |
| `text` | optional, two short lines | most films need none |

## Shapes that work in 15-30 s
- **Small to big:** wide (the world), close (the hero), follow, very wide (the answer).
- **One place, one day:** the same view from morning to night, the light tells the story.
- **Arriving:** door, path, first sight, inside.
- **Before the storm:** still, wind, first drop, flood of rain, one safe light.

## Camera
One move per shot, slow, with an end (`hold: true`). Rise, push, slide or follow; no spins. Eye height 1.6 m, low 0.3-0.7 m feels close to the ground, a crane tops out at 8-12 m. Lens: `fov` 46-50 wide, 36 close. In 9:16 the picture is narrow: at 60 m and fov 47 it is only 29 m wide, so stack things in depth (flowers, water, temple, forest, peaks) instead of side by side. First frame = cover: something bright and sharp near the lens, no fade-in.
