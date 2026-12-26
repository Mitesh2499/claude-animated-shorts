# pack.json

| Field | Meaning |
|---|---|
| `lang`, `langNative`, `rhyme`, `nativeScript` | names, the shared ending (in native script if there is one), show the native row or not |
| `handle` | your handle in a small pill over the board; empty = hidden |
| `voice` | `elder`, `kid` = edge-tts voices, each with `Rate` and `Pitch` |
| `look.place` | `konkan` (tiled house, palms, toran, tulsi) or `pueblo` (pink house, bunting, cactus). New place = new entry in `src/places.tsx` |
| `look.kid`, `look.elder` | skin, dress, trim ...; kid hair `braids` / `short`; elder `saree` / `dress`; `bindi`, `gajra` |
| `cast` | `thief` + 3 `suspects` (thief included): monkey cat duck crow dog mouse bear |
| `treat` | what is stolen: laddoo, cookie, milk ... |
| `hook`, `easy`, `twist`, `ask` | board texts; `t` spelling, `n` native, `g` meaning, `say` spoken text |
| `words[8]` | `en`, `t`, `n`, `prop`, `gag` |
| `verse[8]` | `en` with the key word in [brackets], `words` = cards `[spelling, native, meaning]`, `scene`, `prop` |
| `chorus` | the closing shout made of the rhyme ("du du du!"); `endSay` = one syllable |

**Gags** (what happens on a word): `bounce` ball off both heads · `serve` three fly onto the plate · `sweep` · `draw` a flower on the
floor · `pour` over the kid's head · `taste` sour face · `cry` flood and umbrella · `enter` an animal is hugged (use for the thief) ·
`queue` five walk past · `wear` lands on the head · `drop` falls from the sky · `hold` held up in a burst of light.

**Verse scenes:** `giant` huge prop, kid on top · `shower` raining props · `action` elder uses it in a room · `empty` upside down in the
desert · `suspects` spotlights · `reveal` the culprit hugged · `taste` close-up, turns green · `flood` thief cries, boats.
Shots 1-4 of the sung verse (juggle, parade, search, showdown) take their props from the half lines.

**Props:** see `D` in `src/props.tsx`. Missing one? Draw it there in a 200 x 200 box (5 minutes). `"emoji:X"` works as a draft.
