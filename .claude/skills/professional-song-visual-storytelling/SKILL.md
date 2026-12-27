---
name: professional-song-visual-storytelling
description: Turn ONE complete song (mp3/wav/m4a) into ONE finished cinematic story music video, cut to that exact song, which stays untouched as the soundtrack. Analyses the audio, develops an original story with recurring characters, writes a timed storyboard with prompts, renders, assembles and QAs. Default look is the voxel pixel-art of Raw/songs_visually (block world, golden-hour light, one unbroken camera), rendered with three.js in Remotion; a second look, "neon lyrics" (clay toys in a rainy neon city, every sung word a sign that lights up), is used ONLY when the user names it; also halftone-comic, and extensible to anime, realistic or illustrated styles. Use when the user gives a song and asks for a music video, "song to video", "visualise this song", "lyric video with a story", "like the songs_visually videos", "Minecraft-style song video" or "pixel art song video". Not for kids' alphabet songs (phonics-song-short) or narrated stories without a song (illustrated-parallax-short, cartoon-3d-short).
---

# Song -> cinematic story video

**Input:** one song file. **Output:** `out/final.mp4`, same length as the song, song unchanged.
`$SK` = this folder. `$F` = `node C:/Projects/claude-animated-shorts/studio/film.mjs`. Work in `C:/Projects/MusicVideo/<slug>`, called `.` below. System Python is `py -3.10`; analysis needs the voice-lab venv.

## Rules that decide everything
1. **The song is the law.** Never trim, loop, normalise, re-mix or speed it up. Picture is fitted to it, frame for frame.
2. **Look before you make.** Open the frames in `references/frames/` and read the style profile. "Pixel art" here does not mean flat sprites or 8-bit.
3. **Story before shots.** Someone wants something, it costs them, something changes. A picture per lyric line is not a story.
4. **One clock.** Times live in `storyboard.json`. Film code asks `scene()`, `cue()`, `word()`; it never contains typed-in seconds.
5. **One description per character.** `bible.json` feeds both the prompts (verbatim) and the block character's pixels.
6. **Never invent lyrics.** Only words in `song.json` may appear. Machine-heard words are guesses until the user or a lyric sheet confirms them.
7. **Original story and designs.** The reference videos teach look and craft; do not copy their characters, scenes or creator tag.

8. **Bright by default.** Reels are watched small, on phones, between brighter posts. Follow `references/colour-for-reels.md` and its targets unless the story needs the dark.
9. **Something new all the time.** A new place, view, thing or action at least every 3 s, hidden joins, words that are objects. Read `references/keep-watching.md` before the storyboard; movement alone does not count.
10. **Voxel unless named.** The neon-lyrics look is opt-in: use it only when the user's own request says "neon lyrics" (look / style), "lyric signs look" or points at the AQOZwb reference. A lyric video, a night song or "more text" does not count. Do not pick it yourself, and do not mix looks.
11. **A folder, not a project.** A film folder holds only what is its own: song, analysis, bible, storyboard, `src/film.ts`, `out/`. Engine and packages stay in the skills repo and are shared (`studio/README.md`). Never copy the engine, make a junction or install packages.
12. **Reuse before you build.** Look at `studio/parts/voxel.jpg` or `studio/parts/neon-lyrics.jpg` and the `film.ts` of earlier films before modelling anything. Reuse the thing (bird, gate, houses, a walk), not the story: a new film still needs its own idea, people and colours.

## Workflow
Do the phases in order. Each ends with something you check.

### 0. Set up
```bash
py -3.10 $SK/scripts/new_project.py C:/Projects/MusicVideo/<slug> --song "<file>"      # --no-voxel for generator-only work
```
Ask the user only what changes the work and cannot be found out: lyric sheet if there is one, aspect ratio if the destination is unclear (default 9:16; reference A is 1:1). Otherwise choose and say what you chose.

### 1. Analyse the song -> `analysis/`
```bash
C:/Projects/voice-lab/.venv/Scripts/python $SK/scripts/analyse_song.py song/<file> --out analysis [--lyrics lyrics.txt] [--lang hi]
```
Read `song_breakdown.md`, look at `song_map.png`, then fill `role` and `emotion` for each section in `song.json`. How to read it, and what it gets wrong: `references/song-analysis.md`. You cannot hear the song: say so, and have the user confirm anything the story leans on (chorus position, lyrics when confidence is under about 0.8).

### 2. Choose the style and the route
| Style profile | Status | Route |
|---|---|---|
| `references/style-voxel-cinematic.md` (**default**, reference A) | engine included and proven | **Code**: three.js in Remotion |
| `references/style-neon-lyrics.md` (**only when the user names it**) | kit included and proven; set up with `--look neon-lyrics` | **Code**: same engine + `templates/neon-kit` |
| `references/style-comic-halftone.md` (reference B) | documented; no engine yet | generator, or build shaders on `templates/bridge` ink code |
| anything else (anime, realistic, illustrated) | write a profile first: `references/adding-a-style.md` | generator |

No image or video generator is installed in this project. The code route needs none, and it keeps characters identical and pixels stable by construction, so prefer it for voxel work. For the generator route, `references/generation.md`.

### 3. Story -> `docs/visual_story.md`
Read `references/directing.md`, then write logline, want, cost, turn, ending, motifs, the object that runs through the film, and the emotional curve against the song's sections. Think of three different concepts and pick the one that needs *this* song. Fill it in before any storyboard.

### 4. Bible -> `bible.json`
Characters (text + 8x8 face pixels + colours), locations, palettes, motifs, style block. Guide: `docs/character_design.md`. Render or generate one reference sheet per character and look at it before going on.

### 5. Storyboard -> `storyboard.json`
Every scene carries all 15 fields (`docs/scene_breakdown.md`). Mark what is `new` at each sync point (`references/keep-watching.md`). Then:
```bash
py -3.10 $SK/scripts/storyboard.py prompts .  && py -3.10 $SK/scripts/storyboard.py check . && py -3.10 $SK/scripts/storyboard.py timeline .
```
`check` fails on gaps, wrong length, unknown characters/outfits, uncompiled prompts and lyrics that are not in the song. It flags stretches with nothing new, uniform pacing, off-beat borders, motifs without a payoff. Fix every FAIL; answer every REVIEW. Show the user the story and storyboard here if they are around: this is the cheap moment to change direction.

### 6. Make the picture
Import finished parts first: `engine/library.ts` (bird, flock, cage, cloud, thread, flying blocks), `neon/library.ts` (cast, boat ride, houses, heart sign, planet, water gate ...), `engine/props.ts`.
**Code route** (`references/voxel-engine.md`; joins between worlds: `engine/stage.ts`): write `src/film.ts`, then go up the ladder and look at the result at every rung.
```bash
$F check . && $F stills . 0,120,240      # out/test/: composition, one per scene start / middle / end
$F preview .                            # out/preview.mp4: whole film, quarter size: staging, collisions
$F video .                              # out/picture.mp4: final
py -3.10 $SK/scripts/pace.py out/preview.mp4 C:/Projects/claude-animated-shorts/Raw/songs_visually/*.mp4   # enough new pictures?
```
**Generator route**: clips named `clips/<scene_id>.mp4`, made from the compiled prompts and approved start frames.

### 7. Assemble with the original song
```bash
py -3.10 $SK/scripts/assemble.py . --video out/picture.mp4      # or --clips clips
```

### 8. QA
```bash
py -3.10 $SK/scripts/qa_music_video.py .
```
Fix FAILs, then open `out/qa/scenes.jpg` and `transitions.jpg` and go through `docs/quality_control.md` honestly. Editing and sync rules: `references/sync-and-editing.md`. The project-wide −14 LUFS and reel-length gates (`templates/_shared/reel_qa.py`) do **not** apply here: they would change the song.

### 9. Deliver
Give the path, length, story in two sentences, what was verified by measurement, and what only the user can judge (how the sync feels, lyrics accuracy). If the song is not the user's own, mention once that publishing needs the rights.
When the user has accepted the film: `$F clean .` lists previews, test frames and the silent copy; add `--yes` to delete them. If this film needed something another film already had, or made something useful for the next, move it into the library, add one line to `studio/parts/<look>/src/film.ts` and run `py -3.10 studio/parts/make.py <look>`.

## Files
- `scripts/` new_project, analyse_song, storyboard (prompts / check / timeline), assemble, qa_music_video, pace (new pictures per 10 s, against the references)
- `templates/*.md` working documents and check lists (read them here; only `visual_story.md` is copied, and `docs/x.md` above means `templates/x.md` for the others); `templates/*.json` blank bible and storyboard; `templates/voxel-project/` the one shared render engine
- `examples/lantern-road/` complete worked example with its own synthesised song. Build it with `new_project.py <dest> --example`
- `templates/neon-kit/` + `examples/neon-thread/`, `examples/neon-water-gate/` the opt-in neon-lyrics look and two full films made with it
- `examples/transition-lab/` every join and word form in one 20 s film: copy its `film.ts` into an `--example` film
- `references/frames/` stills from the four reference videos, for style study only
