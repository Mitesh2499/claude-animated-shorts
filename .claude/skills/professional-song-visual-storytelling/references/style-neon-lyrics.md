# Style profile: neon-lyrics (opt-in, never the default)

**Use it only when the user asks for it by name**: "neon lyrics look", "neon lyrics style", "lyric signs look", or "like the AQOZwb video". A request for a "lyric video", "more text", a rainy or a night song is not enough: stay with voxel. Do not mix the two looks in one film.

Source: `Raw/songs_visually/AQOZwb-Tn2Wt...mp4` (720x1280, 30 fps, 64.3 s), measured 2026-12-26. Learn the craft; never copy its people, umbrella story, scenes or creator tag.

## In one sentence
Smooth clay toys in a rainy neon city, where **every sung word stands in the picture as a sign and lights up, left to right, while it is sung**.

## What the reference does
| | |
|---|---|
| Text | nearly every sung word is an object; a new kind of sign almost every line; at most two lines at once; none in the instrumental part |
| Life of a word | already there but dark -> lit syllable by syllable -> stays for the rest of the line |
| World | wet mirror ground doubling every light, warm arched windows, far lights out of focus, rain streaks |
| People | round heads, glossy eyes, blush; one strong prop colour each |
| Joins | whip pans, tilts to a top view, drop into water, through a light |
| Picture | lightness 40, dark 26 %, saturation 50. Ours is brighter on purpose (`colour-for-reels.md`) |

## The kit
`new_project.py <dest> --song <file> --look neon-lyrics` makes a film folder that finds `./neon/...` in the shared kit (nothing is copied). Clock, camera, joins, View, render, assemble and QA are the same as for voxel.

| File | Gives |
|---|---|
| `neon/letters.ts` | `neonWord(text, {size, tone, maxWidth})` solid bulb letters for any script the font covers, `.set(sung(t, word))`; `marquee(rows)` board; `windowWord` word in tower windows; `neonThread(points)` glowing line that draws itself |
| `neon/world.ts` | `Night` (sky + lights), `mirror` (wet ground or water), `rain`, `bokeh`, `skyline`, `tower`, `house`, `bulbs`, `lamp`, `lantern`, `umbrella`, `spool`, `paperBoat`, `fleet` (hundreds of boats, one draw call), `moon`, `clay`, `glow` |
| `neon/set.ts` | `NeonSet` one ready world with `.pic()`, `wordRow(words, width, size, plate)`, `gate`, `lazy` (build a world when first shown; use it above about 8 worlds) |
| `neon/library.ts` | finished parts from earlier films: `CAST`, `passer`, `carry`, `ride`, `homes`, `quay`, `gantry`, `heartSign`, `planet`, `waterGate`, `hangingDrops`, `bob`, `roll` (pictures: `studio/parts/neon-lyrics.jpg`) |
| `neon/toy.ts` | `Toy(look)`, `.pose(t, at, yaw, {l, r, walk, mood, turn, nod, hop, look})`, `.hold(hand, thing)` |

Tones: `amber` normal words, `heart` the key word, `pink` tender, `water` cold or wet, `white`, `green`. Full worked films: `examples/neon-thread/` (30 s), `examples/neon-water-gate/` (64 s, with an instrumental half).
Font: Baloo 2 (Devanagari + Latin). For another script put a bold font in `public/fonts/`, load it in `src/index.ts`, and read a still before going on.

## Rules
1. **Only sung words**, spelled as in `song.json`, lit from their own times. Look at a still of every word at its last lit frame: whole, uncropped, not covered.
2. **One idea per line of the song, and the sign joins the story.** She hides behind the word "to hide"; "link" hangs over the bridge; "new" is a stage to stand on. A sign that only shows text is a subtitle.
3. **Change the kind of sign each scene:** board, letters on the street, gates over a road, tower windows, words out of water, words on the ground from above, giant word as a stage.
4. **Width:** the picture is about `1.12 * distance * tan(fov / 2)` wide at 9:16; keep a word under 85 % of it. Size with `maxWidth`, then check a still.
5. **When the camera flies past words, let it lag 0.4 s behind the voice,** or the word leaves the picture before it is lit.
6. **Silence has no text.** Hold the rain in the air (`fall` constant), one object, one colour.
7. Two people, one prop colour each, one object that runs through the film. Bright city colours; lift stays about 0.05, more looks foggy.
8. Mirrors cost a second render of the scene: one mirror per world, 8 samples for the final.

9. **Dark plate behind words** that stand in front of lit houses or the moon (`wordRow(..., true)`); amber on yellow walls disappears.
10. **Word times:** the speech recogniser placed starts up to 0.9 s early. Check them on a voice spectrogram, and read lyrics from the source video's own signs when it has some.
11. Glowing things in crowds (boats, lanterns) need power about 1.0; brighter turns them white.

## Check
Storyboard check, preview, `pace.py`, `qa_music_video.py` as always, plus the word stills of rule 1.
