# Keep them watching: what the best references do

Read this before the storyboard of any reel. Sources: reference C (clockwork heart, 1:1, 28.8 s) and reference D (theatre and green bangle, 9:16, 61 s, Hindi) in `Raw/songs_visually`, studied frame by frame 2026-12-25; stills `frames/refC_*`, `frames/refD_*`. Study them, never copy their characters, scenes or creator tag.

## The finding
Our films already *move* more than the references (colour change per second 37-49 against 23-33). They keep watching because **something new arrives all the time**, not because everything shakes.

| `scripts/pace.py` | length | settings found | per 10 s |
|---|---|---|---|
| Ref C | 29 s | 12 | 4.2 |
| Ref D | 61 s | 22 | 3.6 |
| Ref A | 30 s | 13 | 4.4 |
| Our aika-dajiba | 22 s | 4 | 1.8 |

Aika Dajiba keeps one street and one camera distance for its first 9.5 s and repeats one gag. By eye, D changes picture about every 2.3 s (longest stay: 8 s, on faces, at the emotional peak); C stays 4-7 s per world, but the world itself transforms every 1-2 s.

## Twelve things they do
1. **The first second is a door.** D: a closed curtain opens and the camera flies through it by 0.6 s. C: a gear shrinks to reveal a heart. Movement and a question at frame 0, no title, no slow fade.
2. **A new picture every 1.5-3 s, and never twice the same.** Place, distance, angle or light must change; confetti alone does not count.
3. **A travel montage at the first lift.** D 17-23 s: field, lake, desert, train roof, balloon, moon. Six worlds in six seconds, one sung word each, joined by whip pans. The couple keep the same size and place on screen, so the eye never searches.
4. **Every join is hidden and motivated.** See the table below. 0.15-0.3 s for a whip, 0.5-0.9 s for a dive or iris.
5. **The word is a thing in the world.** On a shop sign that flips open, wrapped round a bangle, painted on a balloon, as ripples in the lake, on a headband, as a belt round the Earth, over an arch. Neighbouring words rarely share a form.
6. **The word causes the next thing.** A tear falls on "Cry", the splash becomes rings, the camera dives into the ring, inside is space.
7. **One object runs through everything.** The green bangle is held, becomes a tunnel, falls, is given, is worn. The heart opens and closes C. The object is also the way through several joins.
8. **Pose change on almost every sung word**: a look, a wink, a hat swap, a finger on the lips. Small, one at a time, held between.
9. **Scale swings.** Theatre wide, face, tunnel, two tiny figures from above, face. Neighbouring pictures differ by at least one shot size.
10. **Colour chapters.** Blue night, orange market, green tunnel, black spotlight, yellow field, turquoise lake. Neighbours are far apart on the colour wheel.
11. **Quiet on purpose.** D whispers 40-41.7 s, with only the finger on the lips and small "shh" words, right before the biggest run (six curtains, blue to gold, in 2.5 s). C goes black for half a second before the Earth.
12. **A late surprise and a closed loop.** D: at 59 s the audience turns out to hold a child who winks, and the last frame is the first. Keep one new idea for the last 10 %.

## Joins, and how to make them
`engine/stage.ts`: `sequence([{ from, join, frame }, ...])`; each world is its own scene. Every join is shown working in `examples/transition-lab/film.ts`.

| Seen in the references | Engine | Use for |
|---|---|---|
| Whip pan; both sides turn the same way, fastest at the join | `{ type: "whip", dir: [1,0] }` (`[0,1]` = up) | montage, energy, one word per world |
| Fly into the bangle / eye / ring, out of another thing of the same colour | `{ type: "dive", into, outOf }` | "inside her thoughts", a new chapter |
| Curtain or cart crosses the lens | `{ type: "wipe", mesh? }` | the world is swapped behind it |
| Circle closes on black, opens elsewhere | `{ type: "iris", into, outOf }` | the breath before a big picture |
| Slow dissolve while the subject keeps its place, size and movement | `{ type: "melt", dur: 0.5-0.8 }` | smooth, flowing songs: change the world on the downbeat, never the subject. Each world needs its own copy of the subject |
| Explosion to white | `{ type: "flash" }` | the hardest hit; once per film |
| Backdrop drops in behind the same people | `landAt(t, t0)` on a group | new place while the acting goes on |
| Sign flips open | `signBoard(word)` + `popAt(t, t0)` | words on the beat |
| Word round a bangle, belt, balloon / in an arch | `flyWord(..., { wrap: r })`, `{ arch: r }` | words as things |
| Word lying on ground or water | rotate `word.group` by -90 degrees about x | views from above |

Do not use one kind of join more than twice running, except inside a montage. In a montage keep the subject at the same place and size on screen and turn a different way each time. Land the join on a beat or on the start of a word.

## Plan it: the "what is new" list
In `storyboard.json`, give sync points a `new` field: `place`, `view` (distance/angle), `thing`, `action`, `word-form`, `light`. `storyboard.py check` counts them and scene starts, and asks for a review when
- 3 s pass with nothing new, or 6 s with no new `place` or `view` (a held face may do this once, at the emotional peak; say so in `hold_reason`),
- the first new thing comes after 1 s,
- the last 15 % brings nothing new.

For a 30 s reel plan 8-14 pictures, 4-7 places, one montage, one real quiet, one late surprise. Build places small: only what the camera sees in two seconds.
After the preview run `pace.py out/preview.mp4 <references>`; aim for 3.5-4.5 settings per 10 s in an energetic song, about 2-3 in a slow one. It sees colour and layout only: a flicker can raise it, so also look at the sheet and ask of each second "what is new here?".

## What research supports, and what it does not
- **Instagram:** Adam Mosseri named watch time, likes and sends as the most important ranking signals (January 2025, reported by [Social Media Today](https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-for-2025/738034/)). Pace helps only through watch time; a moment worth *sending to someone* is worth planning too.
- **Cuts and memory:** in work by Annie Lang and others, more camera changes *within the same scene* raised arousal and memory, but fast editing on top of already arousing content lowered recall, and fast *unrelated* cuts are not remembered (second-hand: [LC4MP](https://www.wikipedia.org/wiki/LC4MP) and a summary; original papers not read). So: change often, keep characters and object constant, one idea at a time.
- **Movement hides a join:** people miss a cut more often when motion carries on through it (Smith and Martin-Portugues Santacreu, match-action cuts; read as a search summary only).
- **Not proven:** we found no study showing that cut rate or motion *causes* better retention on Reels or TikTok. "+32 % retention" claims in blogs have no source. We also have no view counts for these references: that they work is the user's judgement and ours. Compare retention graphs of our own posts to learn more.
