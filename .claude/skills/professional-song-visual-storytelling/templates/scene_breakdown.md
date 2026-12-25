# Scene breakdown -> storyboard.json

One entry per scene, contiguous from 0 to the exact song length. You write 1-12; `storyboard.py prompts` compiles 13-15.

| # | Field | Write |
|---|---|---|
| 1 | `id` | short and stable, e.g. `SC07`; also the clip's file name |
| 2 | `t0`, `t1` | seconds from `song.json` (downbeats, phrase edges, events); `off_beat_reason` if not |
| 3 | `section` | id in `song.json` |
| 4 | `lyric`, `music_event` | the sung words exactly as in `song.json`, or null; what the music does |
| 5 | `story_purpose` | what the audience knows or feels after it that they did not before |
| 6 | `characters`, `action` | `[{id, outfit?, expression}]`; one clear action |
| 7 | `environment` | `{location, detail}`: location from the bible + what is different now |
| 8 | `foreground`, `background` | what is near the lens; what is far |
| 9 | `camera` | `shot`, `angle`, `start_frame`, `move`, `end_frame`, `direction?` |
| 10 | `lighting` | `{palette, description, mood}`: source, direction, colour, shadow |
| 11 | `animation` | environmental motion, small and continuous |
| 12 | `transition_out` | `{type, how, seconds?}` |
| 13-15 | `image_prompt`, `video_prompt`, `negative_prompt` | compiled |

Optional: `motifs` (from the bible), `callback_to` (earlier scene id), `sync: [{t, cue?, do, new?}]` (`cue` names are used by the film code; `new`: `place`, `view`, `thing`, `action`, `word-form` or `light`, see `references/keep-watching.md`), `hold_reason` (why a scene may stay still), `avoid` (extra negatives), `set`.

Before `check`: does each `end_frame` equal or lead into the next `start_frame`? Do lengths vary? Does the `story_purpose` column read as a story?
