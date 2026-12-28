# Studio: one engine, one packages folder, many small film folders

**Rule: never make a new project for a video. Make a folder.** `node studio/film.mjs new <look> <folder>`

```
claude-animated-shorts/            the skills repo
  node_modules  -> link            the only packages folder (Remotion, three.js, React)
  studio/film.mjs                  makes, checks, renders and cleans every film
  studio/looks.json                look -> its engine folder(s)
  studio/parts/*.jpg               photos of every finished, reusable part
  templates/..., .claude/skills/.../templates/   the engines, once each
C:/Projects/MusicVideo/<slug>/     a song film:  film.json, song/, analysis/, bible.json, storyboard.json, src/film.ts, out/
C:/Projects/Reel/<nn-name>/        a reel:       film.json, script.json (or pack.json, song.json), own pictures in public/, out/
```

| Look (`film.json`) | Skill |
|---|---|
| `voxel`, `neon-lyrics` (only when named) | professional-song-visual-storytelling (start with its `new_project.py`) |
| `story` | silent-story-film (80 s with three people: about 20 minutes) |
| `realistic` | realistic-film |
| `language-rhyme` | language-rhyme-reel (start with `templates/language-rhyme/new_project.py`) |
| `puppet-2d` | mythology-2d-skit (SVG cartoon that talks, 35 s film: about 5-10 minutes) |
| `soft-2d` | mythology-2d-skit, soft-shaded characters of `character-engine/` (Krishna, Boy, Shani Dev) |
| `data-story`, `kinetic-listicle`, `phonics` | the skill of the same name |

Cartoon-3d and illustrated shorts live in one project already: one folder each in `C:/Projects/bitter-fruit/src/videos/`.

**How it works.** `film.mjs` looks for each file in the film folder first, then in the engine of its look. So a film can replace any file by having its own (`film.mjs own <folder> <file>`), and an engine fix reaches every film. Commands: run `film.mjs` without arguments.

**Older films.** They have their own engine copy and still render: `film.mjs video <old folder>` works on them as they are. `film.json` stores the engine commit a film was started with; if a later engine change alters an old film, render it from that commit.

**See the whole film in a minute:** `film.mjs sheet <folder> 27 --samples 3` (one browser page for all pictures; `stills` starts the world again for each picture).

**Reuse.** Before building: look at `parts/*.jpg`, then search earlier films (`grep -n "^const make\|^const .* = (S" C:/Projects/MusicVideo/**/src/film.ts`). Used a second time -> move it to the look's `library.ts`, add one line in `parts/<look>/src/film.ts`, run `py -3.10 studio/parts/make.py <look>`.

**Speed.** `film.mjs` makes its own browser use the fast graphics card (found 2026-12-27: all films before that were drawn by the slow one). Looks with `chunk` are drawn in pieces and joined without quality loss; run the same command again after a failure.

**Space.** Nothing is left in TEMP after a run. After the user accepts a film, `film.mjs clean <folder>` lists what can be made again.
