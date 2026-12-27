# Staging in code

`film.ts` has one world and a table `SH` with one function per shot: `(t, k, u)` = film time, 0..1 in the shot, seconds in the shot. It shows who is needed (everything is hidden before each frame), poses them, sets sea, wind and light, and returns camera keys. Keys start 0.1 s before and end 0.1 s after the shot.

## Recipes that worked in DARYA
| Moment | How |
|---|---|
| Lightning kills the lamp | `flash()` multiplies the sky light for 0.3 s, `bolt()`, tower `.on(0)`, small camera shake that dies in 0.5 s |
| Object finds the hero | lens 20 cm over the ground, object slides in, feet step in behind it |
| Decision | eyes on the flame, 0.7 s, head goes up, brows go down, hold 0.8 s |
| Run | camera behind and low, tower grows in front, splashes on musical accents, left and right in turn |
| Too big | small figure at the bottom, the wave fills two thirds of the picture and stops the sky |
| Touch | silence in the music; one hand, one spark, her face and her reflection in one picture |
| Wake | from her shoulder up to 15 m while the light runs outward to the boats |
| Leap | far camera (40 m) so the whole animal fits a 9:16 picture; path mostly upward; drops hang in the air |
| Hug | from the side, eyes closed, 7 s, nearly still camera, third person watching in soft focus |

## Fault list from three rounds of sheets
- Night looked like day: night `exposure` 1.5 and `sky` 0.3 at most; light only where there is a source.
- Glowing sea like a swimming pool: strength 0.5-0.9, `road()` to keep it in a lane.
- Straight lines on the far sea: small waves must fade out before the grid gets coarse; never repeat one noise tile, turn the second layer.
- Snowball spray: drop size 0.02, many (5000), nothing closer than 2 m to the lens.
- Lantern burns the face: lamp power 0.2 at 30 cm.
- Hands in front of the mouth: see the heights in `people.md`.
- Camera inside a building: check first and last key of every shot against the big things.
- Whale half outside: a 13 m animal needs 40 m distance at fov 50.
- Empty beginning or end of a shot: the action starts within 0.5 s of the cut.
- Hero small and lost: she keeps the same colours, and nothing else in the picture has them.
- Night faces dark and green: the sky gives almost no light at night. Give every night shot a warm `key(x, y, z, strength, reach)` near the camera side: 2.5 at 1 m for a face, 50-150 at 8-20 m for boats.
- A sheet that looks unchanged: read the end of the render output, the run may have failed.

## Camera
Heights: insert 0.2 m, child's eyes 1.1 m, adult 1.6 m, crane 8-15 m. `fov` 35-38 faces, 42-46 two people, 48-54 big pictures. `blur` 0.009-0.012 for faces, 0.004 for wides. Shake only on impact: 0.05-0.12, dying in half a second; people stop reading the picture above that.

## Cost
About 90 frames for a sheet in 45-60 s. Final 80 s film: see the README line in `studio/README.md`; the start of every piece (110 frames) costs about 15 s because people are sculpted again.
