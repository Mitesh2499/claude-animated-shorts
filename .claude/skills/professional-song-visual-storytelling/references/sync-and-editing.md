# Synchronising and editing

## Hierarchy
1. **Sections** change place, light or time.
2. **Phrases** (2, 4 or 8 bars, or a sung line) change the shot or the direction of the camera.
3. **Events** (lift, pause, strongest accents) carry the reveals.
4. **Beats** carry small things only: a lamp lighting, a footfall, a light swell.

Aim for about one deliberate sync point every 1-3 s in a reel (2-4 s in a full-length song), each bringing something *new* (`keep-watching.md`), and one planned quiet before the biggest moment. New is not the same as loud: a look or a wink counts. If everything hits hard, nothing does.

## Rules
- Scenes start on a downbeat or a phrase edge, within 2 frames. If you break this on purpose, write `off_beat_reason`.
- **Anticipate movement, land the change.** A camera move starts before the beat and arrives on it; a light, a reveal or a cut happens *on* it, never late. 1 frame early is invisible, 2 late is felt.
- Vary scene lengths. Long, short, long. `check` flags near-uniform lengths.
- Hold stillness through real pauses. Do not fill silence.
- Walking looks right when the step rate is close to the beat or half of it; do not snap each step to a beat.
- Words appear with the voice: `word("...").t0`. A word that assembles or rises must be *readable* on the sung start, so begin its animation about 80 % of its length earlier. A word that simply appears: never earlier, at most 2 frames later.
- Resolve on the last phrase: the last deliberate action lands on the final note; the ring-out gets a slow move or a hold. The picture ends with the audio, not before.

## Transitions
| `type` | Use | Assembly |
|---|---|---|
| `continuous` | same shot goes on (code route) | nothing |
| `match` | shape, colour or direction carries over the border | butt join |
| `cut` | a real hard cut: shock, or energy in a loud section | butt join |
| `dissolve` | time passes; `seconds` 0.3-1.0 | cross-fade centred on the border |
| `fade` | through black: chapter end | centred on the border |
| `end` | last scene only | |

The default style *looks* unbroken: use `continuous` and `match`. Whip, dive, wipe, iris, flash and melt from `engine/stage.ts` are all `match` (name the kind in `how`). Change worlds often in a reel; hide the change in full-frame darkness, a texture filling the frame, or a surface being crossed.

## Clips from a generator
A clip needs the scene length plus half of each neighbouring dissolve. Up to 1.25x slow-down is applied automatically; anything shorter is refused: regenerate it. Never freeze or loop a clip to fill time.
Put the clip's action peak on the sync point by trimming its head before you copy it to `clips/`.

## The song
AAC input is copied bit for bit. Other formats are encoded once at 320 kbit/s without a gain change. QA compares the soundtrack with the file: correlation, offset, gain, length.
