# Adding a style (anime, realistic, illustrated ...)

The analysis, story, storyboard, assembly and QA steps do not depend on style. A style is three things:

1. **A profile** `references/style-<name>.md`, written from real reference frames, using `templates/reference_analysis.md`. Measure before describing: cuts, shot lengths, brightness, palette, loop, how text behaves, what moves.
   `py -3.10 C:/Projects/claude-animated-shorts/templates/_shared/probe_reference.py <video> --out <dir>` gives cuts, camera moves and sound sync.
2. **A `style` block** in `bible.json`: `profile`, `image_prefix`, `rendering`, `motion_rules`, `negative`. Every prompt is compiled from it, so changing it restyles the whole film.
3. **A route**: a generator, or an engine in `templates/<name>-project/` that reads the same `src/timeline.json` and exports a silent `out/picture.mp4`.

Things that change with style:

| | Voxel | Anime / illustrated | Realistic |
|---|---|---|---|
| Emotion carried by | posture, light, distance | eyes, hair, line | micro-expression, lens |
| Safe motion | camera flight | held drawings, layered parallax, few in-betweens | slow camera, small gestures |
| Usual failure | looks like plain game footage | style drifts between shots | faces and hands morph |
| Scale when conforming clips | nearest neighbour | lanczos | lanczos |

`assemble.py` picks nearest neighbour when `storyboard.style` starts with `voxel` or contains `pixel`.
Add a row to the style table in SKILL.md, and render one 5-second test scene before planning a full song in a new style.
