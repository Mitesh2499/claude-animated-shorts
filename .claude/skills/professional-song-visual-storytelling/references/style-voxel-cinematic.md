# Style profile: voxel-cinematic (default)

Source: reference A (`Raw/songs_visually/AQNed6...mp4`, 720x720, 30 fps, 30.0 s). Measured 2026-12-25. Look at `frames/refA_*.jpg` before working.

## What it is, in one sentence
A Minecraft-like block world photographed like a film: hard 16-pixel textures and cube edges, but with soft real-looking light, haze, reflections, depth of field and motion blur, crossed by **one camera move that never cuts**.

The tension between *crude geometry* and *expensive light* is the style. Lose either half and it becomes generic.

## Measured
| | |
|---|---|
| Hard cuts | **0** in 30 s |
| Loop | first and last frame are the same white wool block (difference 3.7/255; a random middle frame differs by 89) |
| Mean brightness per place | golden plain 132-156, sea at dusk 105, underwater 103, night town 58-112, black night 31, ice night 59 |
| Mean motion | highest at the emotional peak (seconds 12-15), lowest for the last 7 s, which play almost like a held shot |
| Song form | A A B, then an instrumental tail; each part gets its own place and time of day |

## Rendering rules
- **Blocks:** 1 m cubes. Textures 16x16, nearest-neighbour, 4-6 close shades in short clustered runs. No gradients in a texture, no smoothing, no per-pixel white noise.
- **Contact shading:** soft darkening where blocks meet (ambient occlusion). Without it the world looks like plastic.
- **Light:** one key light, low, warm, usually ahead of the camera, so subjects are rim-lit; blue-violet fill in the shadows. Practical lights (windows, fire, lava, lanterns) glow amber.
- **Sky:** realistic soft clouds and a huge soft sun disc behind the hard blocks. At night, near-black navy, pin-sharp stars, an oversized round moon.
- **Lens:** gentle blur in front of and behind the subject, motion blur on fast travel, a little bloom on light sources only, slight vignette.
- **Water / ice:** real reflections. They double every light and every word.
- **Detail density:** crossed-plane grass and flowers in the foreground, 2-3 readable landmarks, a hazy silhouette behind. Always three depths.

## Palettes (k-means of the frames)
| Mood | Main colours | Engine mood |
|---|---|---|
| Golden plain | `#edbc94 #fce8c7 #dea880 #6b6623 #a07431` | `golden` |
| Dusk sea | `#302531 #d3a186 #766072 #b27650` | `violet` |
| Underwater | `#124276 #3272ac #a29531` | write one |
| Night / void | `#01030b #050b1b #232835 #9b9ba3` | `night`, `blackout` |
| Ice sunset | `#7f6f8a #bd9080 #4f4f84 #f4ca9c` | between `golden` and `violet` |
| Ice night | `#1e3a88 #172152` | `night` with more blue |

One accent per film: yellow (sunflower, text) and one red ("love") are the only saturated colours.

## Characters
Box limbs, 32 px tall: head 8x8x8, body 8x12x4, arms 3-4 wide, legs 4 wide. Face is 8x8 pixels: eyes are two pixels each, mouth 2-4. Emotion comes from **posture, head angle, distance and light**, hardly ever from the face. Two leads, told apart by silhouette and one colour each (black suit / orange hair and green). They wear the same thing throughout. Design your own; do not use the reference pair.

## Sung words are objects
Each important word is built in the scene from a material that belongs there: written on a windmill sail, painted on a ship's sail, coral on the sea bed, chalk on the road, carved in an iceberg and mirrored in the ice. They appear as they are sung and the camera flies past them. Small connecting words may sit on props. No caption bar, no overlay. Typeface and block change per place.
For Hindi or Marathi lyrics keep whole words together (`wordBlocks` does this).

## Transitions (the signature)
Nothing cuts; each place *becomes* the next. Observed devices:
1. **Pull out of a texture:** the frame is one block's surface, then the world appears around it.
2. **Dissolve in block pixels:** snow turns to meadow in a wave, border breaking into pixels.
3. **Cross a surface:** camera sinks through the water line, sky swaps for sea bed.
4. **Rise into another time of day:** under water at dusk, out at night.
5. **Tilt to top-down** until the street becomes a picture inside a portal frame.
6. **Scale jump:** the portal shrinks to the pupil of the character's eye.
7. **Light collapse:** everything but the frame goes black, then the next place lights up.

Each works because the two sides share a shape, a colour or a direction. Plan that shared element first.

## Storytelling worth keeping
A flower given at the start is held out at the end and not taken. The last third slows right down: two figures, one gesture, then she leaves, he freezes to ice, night falls. It ends on the opening image. Plant early, pay late, get quieter.

## Where to be better than the reference
- Story clarity: the relationship is only readable in the last 8 s. Introduce the want in the first quarter.
- Let some shots rest in the middle; seconds 12-18 are close to too fast to read.
- Faces turn away most of the time. Give the audience 2-3 clear looks.
- 9:16: stage in depth (near / middle / far along the road) instead of side by side; keep faces and words between 14 % and 65 % of the height.

## Do not
Cut on every beat. Float text over the picture. Use game UI, hearts or hotbars. Copy the creator tag. Use rounded shapes, toon outlines, neon, or flat 2D sprites.
