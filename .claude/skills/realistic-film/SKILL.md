---
name: realistic-film
description: Turn one prompt into a REALISTIC cinematic short video made only with code (three.js, no paid AI video service): real-looking landscapes, lakes, sea, mountains, forests, temples, houses, lamps, rain, snow, mist, close-ups of objects, with film light, lens blur, water reflections and sound. Works like a film director - a written shot list first (camera, the one brightest thing, what moves first and what follows, sound), then the build, then checks. Learned from the two videos in Raw/new Style ("Realistic scene. Code only." and "Claude had to be the director first"). Use when the user says "realistic video", "make it look real", "cinematic scene", "like a movie", "like the new Style videos", "photoreal nature / temple / village / rain scene from a prompt", or wants a mood film. Not for realistic human faces or acting (code cannot do that well; say so), nor for block, cartoon, neon or chart videos (use those skills).
---

# Realistic film from a prompt

**Input:** one sentence. **Output:** `out/final.mp4`, usually 15-30 s, 9:16, with sound.
`$SK` = this folder, `$F` = `node C:/Projects/claude-animated-shorts/studio/film.mjs`, `D` = the film folder. Python is `py -3.10`.

## Rules
1. **Direct first.** No film code before `shots.json` passes `shots.py`. A lazy one-line build is exactly what the reference warns about.
2. **One brightest thing per shot.** Everything else is darker or softer than it.
3. **Nothing moves alone.** Something leads, something follows 60-300 ms later (body, then cloth; wind, then grass, then ripples).
4. **Real sizes in metres.** A diya is 9 cm, a pine 14 m, a door 2 m. Wrong sizes are the first thing that looks fake.
5. **Bright and colourful** unless the story needs dark: the user's reels are for Instagram. Daylight shots 45-60 lightness, dusk 32-40, never muddy. Colour comes from things (flowers, cloth, flags, blossom), not from a filter.
6. **Look at the picture after every change** and write down what is wrong before touching code.
7. **A folder, not a project** (`studio/README.md`). Reuse what the engine has before building anything.
8. **Be honest about people.** Faces, hands and acting do not look real in code. Show people from behind, far away, as a silhouette, wrapped in a shawl, or show what they touch. If the prompt needs a face, tell the user before you start.
9. The references teach method. Do not copy their valley, their Santa or their words.

## Steps
### 1. Folder
`$F new realistic C:/Projects/Reel/<nn-name>` gives `film.json`, a filled example `shots.json` and `src/film.ts` ("The Last Lamp"). Replace both with your own film.

### 2. Shot list -> `shots.json`
Read `references/directing.md`. Think of three ideas, take the one with a change in it (small -> big, dark -> lit, alone -> together). 3-5 shots, different sizes (wide, close, medium, wide). Then
```bash
py -3.10 $SK/scripts/shots.py D
```
Fix every FAIL, answer every REVIEW. It writes `src/timeline.json` (the only clock) and `docs/shot_list.md`. If the user is there, show them the list in a few lines: this is the cheap moment to change.

### 3. Build -> `src/film.ts`
Read `references/engine.md` (what exists, how to use it) and `references/realism.md` (the ten techniques and the usual faults). Order: land and water -> camera of shot 1 -> light -> main subject -> plants -> small life -> other shots. One `Place` can serve all shots; a second place gets its own.

### 4. Look
```bash
$F check D && $F stills D 0,60,120 --samples 6 --scale 0.5     # first, middle, last frame of every shot
$F preview D                                                    # whole film, small: motion, jumps
```
Put the stills side by side with `references/frames/` and go through the fault list in `realism.md`. Expect 3-5 rounds.

### 5. Sound
`py -3.10 $SK/scripts/sound.py D` makes `audio/mix.wav` from the `sound` lines of the shot list (wind, water, waterfall, sea, rain, fire, crickets, birds, bell, thunder ... plus a quiet music bed; `"music": "none"` turns it off). For a voice use Kokoro hm_omega as in the data-story skill and mix it on top.

### 6. Final
```bash
$F video D --samples 18        # in the background: about 0.6 s per frame here, close-ups 1.5-2 s; drawn in pieces, a failed run goes on where it stopped
$F mux D audio/mix.wav final
py -3.10 -I C:/Projects/claude-animated-shorts/templates/_shared/reel_qa.py D/out/final.mp4 --expect <seconds> --out D/out/qa
```
Look at `out/qa/sheet.jpg`. A slow film is meant to be calm: answer pace REVIEWs, do not add cuts for them. Never change the engine while a final render runs.

### 7. Deliver
Path, length, the idea in one sentence, what was measured, what only the user can judge (the sound: you cannot hear it). Add the film to `skills-index/skills.json` and run `py -3.10 skills-index/build.py`. A part that will be useful again goes from `film.ts` into the engine file it belongs to, plus one line in `references/engine.md`.

## Files
- `templates/realistic-engine/` the engine (look `realistic` in `studio/looks.json`; clock, camera keys and shot joins come from the voxel engine below it)
- `scripts/shots.py`, `scripts/sound.py`; `references/directing.md`, `engine.md`, `realism.md`, `frames/` (stills of the references, study only)
- `examples/three-weathers/` a second film: three places joined by melts (house, boat and palms in the rain; log cabin in night snow; waterfall)
