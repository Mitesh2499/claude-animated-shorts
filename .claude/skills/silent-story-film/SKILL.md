---
name: silent-story-film
description: Make a cinematic 3D story film WITHOUT dialogue, cut to a given piece of music (default 60-80 s, 9:16) - own characters with acting faces, hair and cloth, a hero, a wrong, a struggle, a wonder and a tender ending, title card - built only with code (three.js, no paid AI video service). Learned frame by frame from the "red sign" film in Raw/new Style (AQM1dBSot...). Includes a study tool that measures any reference film shot by shot and takes out its music untouched. Also comedy / lip-sync parody on a given audio with comic heroes. Use when the user wants "a cinematic video with a story but no dialogue", "a film like this one", "animated movie style short", "mythic / superhero / emotional short film", "story film on this music", or gives a film and says "make our own like this". Not for songs whose lyrics must be shown (professional-song-visual-storytelling), places without people (realistic-film), or narrated stories (cartoon-3d-short, illustrated-parallax-short).
---

# Silent story film

**Input:** a music file or a reference film, and one line of idea (or none). **Output:** `out/final.mp4` with the music unchanged.
`$SK` = this folder, `$F` = `node C:/Projects/claude-animated-shorts/studio/film.mjs`, `D` = `C:/Projects/Reel/<nn-name>`. Python `py -3.10`.

## Rules
1. **Story first, and it must work with the faces covered.** Fill in `references/story.md` before any shot.
2. **One object carries the story.** It is loved, lost, carried, changed, handed on.
3. **The music decides the cuts.** Lifts = movement, drop-outs = decisions and tenderness, last big hit = title. Never change the music.
4. **Our own story, people and design.** The reference teaches craft. Do not copy its heroine, goddess, shots or title.
5. **Three light worlds, one meaning each:** warm evening (what we love), dark (struggle), clean morning (put right). Magic has one colour.
6. **Faces only at decisions.** Backs, feet, hands, silhouettes do the rest. Hands never cover a face.
7. **Something follows everything:** hair, sash, flame, spray come later than the body.
8. **Be honest about the look.** This is a stylised animated film: clean clay-like people with real light. It is not the skin, hair and cloth of a big-studio film or an AI video generator. If the user needs exactly that look, use the shot list with a generator service (see the end) and say that it costs money.
9. A folder, not a project. Never render finals on the first try: at least three contact sheets.

## Steps
### 1. Study (only when there is a new reference)
```bash
py -3.10 $SK/scripts/study.py <video> <scratch folder>       # shots.md, sheets, music.m4a + music.wav
```
Look at every sheet, then write down: story per movement, object, camera, colour, what sits on which musical moment. Finished example: `references/film-study.md`.

### 2. Music map
```bash
C:/Projects/voice-lab/.venv/Scripts/python C:/Projects/claude-animated-shorts/.claude/skills/professional-song-visual-storytelling/scripts/analyse_song.py music.wav --out D/analysis
```
Use the Events table (lift, drop-out, accent, pause). You cannot hear it: say so.

### 3. Story -> `D/docs/story.md`, shot list -> `D/shots.json`
`$F new story D` gives the folder with "DARYA" as the example; replace story, `cast.ts` and shots. Put the music in `D/audio/` and set `"music_file"`. Shots start exactly on musical events; 20-30 shots for 80 s: wides 3-5 s, action 1-2.5 s, one long tender shot (6-7 s). `"title": ["NAME", "small line"]` on the last shot makes the gold title card. Then
`py -3.10 $SK/../realistic-film/scripts/shots.py D` (writes the clock; answers to REVIEW lines belong in the story notes).

### 4. Cast -> `src/cast.ts`
2-4 people, each readable as a silhouette and by one colour (`references/people.md`). Render one still of each before staging.

### 5. Stage it -> `src/film.ts`
One world, one function per shot: who is seen, pose, object, light, camera (`references/staging.md`). Things to reuse: `engine/coast.ts` (lighthouse, storm lantern, fishing boat, pier, whale of light, lightning), `engine/sea.ts` (swell that boats ride, living light, spray), everything in the realistic engine (temple, house, palms, pines, rain, snow, diya ...).

### 6. Look, correct, look again
```bash
$F check D && $F sheet D 27 --samples 3          # the whole film as pictures in about a minute -> out/sheet1.jpg ...
$F sheet D 6 --range 1200-1400                   # one action, closely
```
Read every sheet as a stranger: is the story clear? Then go through the fault list in `staging.md`.

### 7. Final
```bash
$F video D --samples 18                          # in the background, drawn in pieces
py -3.10 $SK/scripts/finish.py D                 # adds the untouched music, checks length, sound, black frames
```

### 8. Deliver
Path, story in three sentences, what was measured, what only the user can judge (sync feeling, music). Say once that the music of another creator needs permission before publishing. Add to `skills-index/skills.json`, run its build. Parts worth keeping go from `film.ts` into `engine/`.

## If the user has an AI video service
The same work gives it everything it needs: `docs/shot_list.md`, `cast.ts` as text, sheets as start frames. Follow `../professional-song-visual-storytelling/references/generation.md`. Ask before uploading anything.

## Variant: comedy or lip-sync on somebody's audio
The user gives a skit and wants our characters on the same sound (comic heroes, mimicry, meme audio): follow `references/comedy-and-heroes.md`. Lips follow the voice; everything else in this skill stays the same. Example: `C:/Projects/Reel/23-doomsday-40-sec`.

## Files
`scripts/study.py`, `scripts/finish.py`; `references/film-study.md`, `story.md`, `people.md`, `staging.md`, `frames/` (study only); `templates/story-engine/` (look `story`), with the full film "DARYA" as starter
