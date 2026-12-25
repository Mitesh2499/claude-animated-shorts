# Video prompt (what the compiler builds, and how to fill it)

`Start frame. Subject motion. Environment motion. Camera (one move). Direction. End frame. Duration and fps. Sync. Continuity. Keep unchanged.`

- **Subject:** one action with a beginning and an end that fits the length. A 2-second scene holds a glance, not a journey.
- **Environment:** 1-3 loops from: snow, rain, water, leaves, grass, clouds, smoke, light flicker, hair, cloth. Say "slow", "small".
- **Camera:** one of static / push / pull / track / crane / arc, with speed. No zoom and move together.
- **Direction:** relative to the frame; keep it across a `match`.
- **Sync:** seconds from the start of the clip. Models hit these only roughly: aim for the action to exist, then trim so that it lands.
- **Keep unchanged:** compiled from the characters and the style's `motion_rules`.

Reject a take for: morphing face or clothes, flicker, crawling textures, new objects, background sliding against itself, speed changes, text.
