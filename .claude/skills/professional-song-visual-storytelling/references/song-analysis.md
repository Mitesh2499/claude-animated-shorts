# Reading the song analysis

`analyse_song.py` measures; you interpret. Tested on a synthetic song with known answers (tempo and all bar lines right within 40 ms) and on the two reference tracks, where it finds their A A B form.

| Field | Trust | Notes |
|---|---|---|
| `duration` | exact | decoded length; the video is `round(duration x fps)` frames |
| `tempo.bpm` | good if `steadiness` > 0.8 | may be half or double the felt tempo. Below 0.6 (rubato, live playing) work from phrases and events, not bars |
| `downbeats` | **check when `downbeat_confidence` < 0.15** | common on real songs. Compare with chord changes, or lines that start a phrase; then rerun with `--downbeat <time of any beat 1>`. Assumes 4/4: for 3/4 or 6/8 use `beats` and ignore `downbeats` |
| `sections` | borders good, meaning unknown | letters mean "sounds alike". `hint` is only a hint: "chorus candidate" = repeats at high energy. A quiet intro and verse can be merged: split them yourself where bass or voice enters |
| `events` | good | `lift` (energy arrives), `drop-out` (energy leaves, also between sung lines), `pause`, `accent` (strongest hits) |
| `lyrics` | varies | per-word probability. Music lowers accuracy, more so for Hindi and Marathi. Pass `--lyrics` whenever a lyric sheet exists: its text wins, the audio supplies only the timing, words that could not be matched are marked `estimated` |

Instrumental songs: `lyrics.status` says no vocals. Do not write words on screen. Let instruments carry roles (a melody is a voice).

Then translate it for the director in `docs/song_analysis.md`: what each section *feels* like, where the single biggest moment is, where the song breathes, and how it ends (hard stop, ring-out or fade). Those four answers shape the film.
