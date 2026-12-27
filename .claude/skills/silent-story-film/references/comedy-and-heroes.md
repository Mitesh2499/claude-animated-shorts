# Comedy on somebody's audio, and comic heroes

Learned from reel 23, "DOOMSDAY in 40 sec". Use when the user gives a comedy or lip-sync video and wants the same audio with our characters.

## Steps
1. `study.py` on the video. Look who stands where, who speaks, what they hold: the props tell the joke.
2. Transcript **scene by scene** (cut the audio at the picture cuts, normalise each piece, `no_speech_threshold=None`). A whole-file run returned nothing for the sung half.
3. Write a table: time, line, why it is funny, our picture. A joke needs a picture that adds something: do not only copy the pose.
4. `src/voice.json`: loudness of the voice at 60 per second (`env`) and who speaks when (`who: [[from, to, name]]`). `say(t, name)` opens the mouth, lifts the brows and nods.
5. `head` (label on top) and `tags` (names that pop up) are fields in `shots.json`; put tags on the legs, never on faces or hands.

## Heroes (`engine/heroes.ts`)
`DOOM()`, `DOOM(true)` without mask, `CAP()`, `THOR()`, `MAGNETO()`, `SHANG()`, `HAWKEYE()`, `ODIN()`; props `shield()`, `hammer()`, `ring()`, `bow()`, `spear()`. New ones: a `Look` with `suit`, `legs`, `arms` (GLSL painted on the body, q = place / height), then `wear(bone, mesh)`, `cape(material)`, masks from `headF`. `beard`, `collar`, `gloves`, `hero: true` (broad shoulders).
Places and magic (`engine/realm.ts`): `gate`, `castle`, `floaters`, `hall`, `bubble`, `swirl`, `shock`, `dizzy`; lightning: `bolt(from, to, seed, thick, power)`, 0.03 thick near people.
Hands near the face: `pole: [0.6, -1, 0]` keeps the elbows down and the fingers up.

## Fair play
Cartoon faces only, never an actor's face or voice clone. Say once: characters and audio belong to others, label it as parody, expect possible muting of the song part.
