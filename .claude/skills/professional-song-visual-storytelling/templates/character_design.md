# Character design -> bible.json `characters`

One block per character. The text is pasted word for word into every prompt; `look` is what the voxel engine draws. Keep both describing the same person.

| Field | Write |
|---|---|
| `name`, `role`, `motivation` | who they are and what they want in this story |
| `face`, `hair`, `proportions` | fixed facts only: shape, colour, length. No moods |
| `outfits.default` | every garment with its colour. Another key only when the story changes clothes |
| `accessories` | carried objects and which hand |
| `expressions` | allowed list. Each scene names one; for the engine it must be a key in `look.faces` |
| `reference_image` | approved sheet in `refs/` |

**`look` (voxel)**
- `pal`: one letter per colour. Needed: `s` skin, `S` darker skin, `b` boot sole.
- `faces.<expression>`: 8 rows of 8 letters, row 1 is the top. Eyes on row 5, two pixels each (white + iris), mouth on rows 6-7. `closed` is used for blinking.
- `hair`, `top`, `sleeve`, `legs`: 2-3 close shades each. `hairLength` 4 (short) to 10 (long), in pixels. `slim` arms, optional `scarf`, `satchel`.

**Check**
- [ ] Told apart as silhouettes at thumbnail size
- [ ] One signature colour each, not used by the background
- [ ] One gesture that returns
- [ ] Sheet rendered: front, side, back, all expressions, by day and by night
- [ ] Not a copy of a known character, game skin or the reference pair

Locations, palettes and motifs live in the same file: a location is described once, **empty**, with 2-3 landmarks; a palette lists colours by job (sky, light, shadow, accent); a motif is one object and its states.
