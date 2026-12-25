# Style profile: comic-halftone

Source: reference B (`Raw/songs_visually/AQOUZl...mp4`, 720x1280, 30 fps, 32.8 s). Look at `frames/refB_*.jpg`. **This one is not pixel art**: checked at 4x zoom, the edges are drawn ink lines, not pixels. It is included because it sits in the same reference folder; use it when the user asks for this look.

## Look
- Printed-comic rendering of 3D scenes: dark ink contours, 3-4 flat tone steps, hatched shadow lines, halftone dots in gradients, red/cyan misregistration at edges, slight paper grain.
- Palette: indigo and purple darks (`#381943 #573f7a #190b35`) against magenta-orange sunset (`#d85458 #edb132`), one cyan accent (`#2cbbb9`). Saturation about 170/255 (reference A: 80-168).
- Composition: one symmetrical, impossible image. A city hangs upside down from the top; a canyon rises from below; the sun sits in the gap. The gap closes for 20 s. The whole story is that distance.

## Structure
Almost a single shot: about 1.5 s hook of the ending (two planets touching), whip back in time, a very slow push while the two worlds approach, contact on the chorus word, explosion, pull out to space where the opening image returns and cracks. Three big changes, each within 2 frames of a hit in the music.

## Type
Italic heavy comic capitals. Small words in tilted yellow or white boxes with an ink edge, added word by word as sung; the key noun huge with a halftone gradient and offset colour shadow, landing oversized and settling in about 5 frames. Kept in the lower-middle, off the focal gap.

## To produce it
Generator route: use `style` text such as "printed comic-book illustration, bold dark ink contour lines, flat cel tones, halftone dot gradients, hatched shadows, slight cyan/red misregistration, indigo-magenta-orange palette". Negative: "photoreal, soft gradients, pixel art, voxel, pastel".
Code route: not built. The nearest pieces are `templates/bridge/ink.ts` (contour pass) and `toon.ts` (tone steps); a halftone and misregistration pass would be new work.
