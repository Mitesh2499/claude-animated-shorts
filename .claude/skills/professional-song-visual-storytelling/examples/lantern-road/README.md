# Lantern Road: worked example

28.2 s, 9:16, one unbroken shot. Original story, characters and song (synthesised by `make_demo_song.py`), so nothing here belongs to anyone else.

A keeper carries the last lit lantern through a winter night. When the music stops, it dies. On the next downbeat the sun comes up, the snow dissolves into a meadow, and she reaches the one who was waiting. The last frame is the first frame.

```bash
py -3.10 $SK/scripts/new_project.py <dest> --example && cd <dest>
py -3.10 $SK/scripts/storyboard.py check . && py -3.10 $SK/scripts/storyboard.py timeline .
node scripts/render.mjs video out/picture.mp4
py -3.10 $SK/scripts/assemble.py . --video out/picture.mp4 && py -3.10 $SK/scripts/qa_music_video.py .
```

What to learn from it: `bible.json` drives both prompts and pixels; `film.ts` contains no typed-in cue times; the stillness at 12.7-13.35 s is what makes the dawn work; lamps light every two beats and nothing else is tied to the beat.
