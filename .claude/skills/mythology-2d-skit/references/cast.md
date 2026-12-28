# Cast and rig
Figures take a pose and know nothing about the story. Units: pixels at scale 1; `(0,0)` = between the feet (Vishnu 1000 high, Asur 860) or middle of the lotus (Brahma 760).

**Face:** `open` 0-1, `wide` -1 round .. 1 wide, `smile` -1..1, `turn` -1 left .. 1 right, `tilt` degrees, `look` [x, y] -1..1, `lid` 0 open .. 1 shut, `brow` up/down, `angry` 1 .. -1 worried, `sweat` 0-1 (runs down), `vein`, `messy` (crooked crown). Give a talking face `...face(who, t, {...})`: mouth, blinks, nods come from the sound.
Neutral: nothing. Tired: `lid .45, brow -.35, smile -.35`. Smug: `lid .4, smile .55`. Shock: `brow 1, wide -.6, open .6`. Rage: `angry 1, vein 1`. Embarrassed: `angry -1, smile .5, sweat`.

**Arms** `fL fR` (front) `bL bR` (back): L and R = side of the PICTURE. `{ to: [x, y], g, r, bend, flip, hold, holdFront }`, `to` = wrist, `r` = direction of the fingers (0 right, -90 up, 180 left).
| Pose | left side of picture | right side |
|---|---|---|
| hanging, on the hip | `bend 1` | `bend -1` |
| raised (elbow must point down) | `bend -1` | `bend 1` |
| palm to the viewer, thumb inside | `bless, r -90, flip true` | `bless, r -90` |
| palm offered to the side | `flat, r 190, flip true` | `flat, r -20` |

Reach is about 290 (Vishnu), 270 (Brahma). Hands: open, bless, fist, point, flat, pinch, hang, thumb.
**Props in a hand:** `hold: <Up r={same r} x={..}><Gada /></Up>`: `Up` keeps the thing upright, `x` pushes it along the fingers. `hold` is behind the fingers, `holdFront` in front. Push it far enough that its marks are visible: Shankh `x 128`, Gada by its knob `y 146 r 180` (head down, red tip in view) or upright `y -70`.

**Colours**
| | main | shade | light | dress |
|---|---|---|---|---|
| Vishnu | #3f8fd2 | #25589c | #a5dcff | #ffc93c, sash #e23a46, garland green and pink |
| Brahma | #f0b184 | #c0704e | #ffe0c4 | #ff7a3c, #fff0c8, beard #fdf8ec |
| Asur | #a868d8 (`skin`, `dark`, `cloth2` change him; never blue) | #6a329e | | #ff5a4a |

Gold #f0b93a / #b9741c / #fff0b0, ink #2a1722. Rudraksha: always `RUDRAKSHA` from `kit`. These are the colours of the brief, made brighter for phone screens.

**A new person:** copy the build order of `Vishnu`: halo, hair, back arms, legs and dress, `Body` with upper arms + neck + trunk (they melt into one outline), jewellery, head (ears, face shape, hair, `Features`, mark on the forehead, crown), front forearms last. Read how the person is traditionally shown (number of arms, what each hand holds, colour, vehicle) before drawing, and add him or her to `design.tsx`.

**Traps found**
- `useId` is base 32: an id made from another id plus a letter can be the same as a third one. Use `_s`.
- `rotate` comes before the mirror (`sx -1`): an angle for a mirrored part needs the opposite sign (angry brows looked worried).
- Highlights and shade are clips of the same outline: only ever change `d`, never draw shade by hand.
- Big snake heads need the cobra hood below the head; eyes inside the hood look like a veil.
