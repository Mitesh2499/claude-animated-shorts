# Generator route (external image and video models)

Nothing in this project can generate images or video from a prompt (checked 2026-12-25: no API keys, no local model, 4 GB GPU). Use this route when the user has a service, or generates by hand from `prompts.md`. Check the service's current limits (clip length, reference images, seeds, aspect ratios) before planning. Uploading the song, or a photo of a person, to a service needs the user's agreement first.

## Order
1. **Character sheets:** front, side, back and the expressions, neutral light, plain background. Approve, save to `refs/`, never regenerate afterwards.
2. **Location sheets:** one empty wide per location, per light state.
3. **Start frames:** one per scene from the compiled image prompt plus the reference images. Lay them side by side and compare with the character sheet before animating anything.
4. **End frames** for scenes joined by `match`; the end frame of a scene is the start frame of the next.
5. **Clips** from the start (and end) frame with the video prompt. Best of 2-3 takes.
6. Reject and redo; do not repair in the edit.

## Prompts
`storyboard.py prompts` compiles them, in a fixed order: style, camera, characters (verbatim from the bible), action, place, foreground/background, motifs, light, palette, rendering, mood, continuity, format. So write the *fields* well:
- concrete nouns and materials ("four log lamp posts", not "nice props"); one action per scene; one camera move per scene
- directions relative to the frame ("walks away from camera, up the frame"), not "forward"
- light as source + direction + colour + shadow
- what is **still**, as well as what moves
- the state of each motif (lit, dead, broken)

Change the bible or the fields and recompile. A prompt edited by hand drifts from the rest of the film.

## Keeping it stable
- Same reference images and same seed family per character. If the outfit changes, define a second outfit in the bible.
- Motion: subject moves, or camera moves; both only when slow. Environment loops (snow, water, leaves, smoke, cloth) at low amplitude.
- Pixel and voxel art shimmer when models resample them. Generate at the service's native size, avoid zooms, prefer lateral or forward travel, and reject clips whose textures crawl. For voxel work, the code route has none of these problems.
- Mixing routes works: a rendered voxel still makes an exact start frame for a generator.

## Accept a take only if
face, hair, outfit and proportions match the sheet in the first, middle and last frame; nothing appears or vanishes; no text or watermark; the background layout holds; the last frame can join the next scene.
