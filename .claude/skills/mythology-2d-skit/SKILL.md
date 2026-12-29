---
name: mythology-2d-skit
description: Make a bright 2D cut-out CARTOON reel (9:16, 20-60 s) with Indian mythology characters who TALK - Vishnu, Brahma with several heads, Asuras, Sheshnag - drawn completely in code as SVG (ink outline, two-tone cel shading, soft highlights), lip-synced to a given audio, with close-ups, reaction shots, joke cutaways, Hindi stickers and torn-paper joins. No AI pictures, no image files. Learned from six viral skits in Raw/new Style. Use when the user asks for a 2D / flat / vector / puppet / cel-shaded cartoon, "like the Vishnu ji video", "gods POV", a mythology comedy skit, a boon / vardaan joke, a dialogue or trending audio turned into a cartoon, or gives the "Premium Indian Mythological Vector Animation" brief. For 3D films without words use silent-story-film, for painted-card stories illustrated-parallax-short.
---

# 2D mythology skit

**Input:** an audio with dialogue (or a video to take it from) and, if there is one, an idea. **Output:** `out/final.mp4`, sound unchanged, plus a design sheet.
`$SK` = this folder, `$F` = `node C:/Projects/claude-animated-shorts/studio/film.mjs`, `D` = `C:/Projects/Reel/<nn-name>`, `VL` = `C:/Projects/voice-lab/.venv/Scripts/python`. Look name: `puppet-2d`.

## Rules
1. **Everything is drawn in code.** No generated pictures, no PNG or JPG figures, no downloaded art.
2. **A thing looks the same everywhere.** One component per prop, used on the sheet, in the hand and in the story. Hold it so that what makes it recognisable stays in view (red tip of the gada, gold band of the shankha). Never redraw a prop inside a scene.
3. **Look at the people before the story:** design sheet first, and again after every change to `people.tsx` or `props.tsx`.
4. **Who speaks is measured, not guessed.** `voice.py` prints the pitch of every line. A wrong mouth moving is the worst mistake here.
5. **Hold a pose, let the face act.** One clear pose per shot; then mouth, eyes, one hand, a small nod. Not everything moves at once.
6. **Every line gets its own picture**, average 1.5-3 s. Cut on the line. A claim or a memory ("200 years", "three worlds") is a cutaway, not a talking head.
7. **Bright, with opposite backgrounds:** blue Vishnu in front of pink, gold, orange; orange Brahma in front of blue. Background blurred behind medium and close shots, sharp in wide shots.
8. **Kind comedy.** The gods are tired, polite, clever or embarrassed, never foolish or insulted. No jokes about worship or believers.
9. **Words on screen only when they are certain.** The transcript is machine-heard: stickers use only clear words. Tell the user what was unclear.
10. A folder, not a project. No final before a sheet of the whole film was looked at.

## Two looks
| Look | Drawing | Cast ready | Pick it when |
|---|---|---|---|
| `soft-2d` (**default for Krishna, Shani Dev, a child**) | soft gradients, big glossy eyes, rich jewellery (SVG.js + GSAP, `character-engine/`) | Krishna standing or sitting, Boy, Shani Dev with crow | the user wants beautiful, soft characters; approved 2026-12-28 |
| `puppet-2d` | ink outline, two-tone cel shading (React SVG, in this skill) | Vishnu, Brahma, Asur, Sheshnag | like the viral Vishnu skits |

The steps below are the same for both. For `soft-2d`: `$F new soft-2d D`; the film is `D/src/film.ts`, plain functions, no React; full examples `character-engine/examples/bhakti-schedule/` (dialogue) and `the-third-house/` (story told by our own narrator, captions, space street; sound steps in `character-engine/README.md`); look at one picture per shot with `py -3.10 character-engine/studio/shots.py D`; characters, props and hands: `character-engine/README.md`. **New characters: draw the design sheet into `D/docs/` and wait for the user's yes before the film.**

## Steps
### 1. Sound and words
```bash
$F new puppet-2d D ; mkdir -p D/audio
ffmpeg -i <video> -vn -c:a copy D/audio/music.m4a          # never re-encode the user's sound
```
Transcribe with faster-whisper (voice-lab; pieces of 12 s, language "hi", word times). Read it for sense, then watch who opens the mouth (`silent-story-film/scripts/study.py` gives sheets).

### 2. Shot list
Fill in `D/shots.json`: `frames` = length of the sound x 30, `lines` = `[from, to, who, words]`, `shots` with `see` and `why`, `cues` = seconds of the important moments. Read `references/staging.md` first.
```bash
$VL $SK/scripts/voice.py D        # mouths + pitch per line: check the speakers
py -3.10 $SK/scripts/plan.py D    # clock + docs/shot_list.md; must say PASS
```

### 3. Characters
```bash
$F stills D 0 --comp Design --scale 0.75 --to out/test/design_
```
Compare every held prop with its picture in the bottom row. New character: `references/cast.md`.

### 4. Film
Write `D/src/film.tsx`: one component per shot (start from the starter; a complete film: `examples/vardaan/film.tsx`).
```bash
$F check D
$F stills D 35,85,140 --scale 0.35 ; py -3.10 $SK/scripts/tile.py D    # one frame per shot
$F sheet D 9 --scale 0.2                                               # the whole film, under a minute
```
Look for: hand over face, word over mouth or hand, thumb on the wrong side, elbow up in the air, prop cut off, empty picture longer than half a second, two shots alike in a row, an asura as blue as Vishnu.

### 5. Render and check
```bash
$F video D                                                              # 35 s film: about 5-10 minutes
py -3.10 .claude/skills/silent-story-film/scripts/finish.py D           # adds the sound unchanged; must say PASS
```
Watch lip-sync on at least three lines (frames in steps of 2). Then add the film to `skills-index/skills.json` and run `skills-index/build.py`.

## Report
File, length, what is certain and what only the user can judge (Hindi, sound). Say that the audio belongs to its maker. Motion is timed frame by frame in the shared renderer (Remotion), not GSAP.

## Files
- `references/style-study.md`: what the six viral videos do, measured.
- `references/staging.md`: shots, jokes, backgrounds, joins, text places.
- `references/cast.md`: how the puppets work, poses that look right, adding people and props.
- `templates/puppet-engine/src/engine/`: `kit` (ink, shading, limbs, hands), `people`, `props`, `sets`, `stage` (camera, words, paper), `voice` (mouths, blinks), `clock`.
