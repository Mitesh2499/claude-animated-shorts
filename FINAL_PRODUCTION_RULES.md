# Final Production Rules: Reels

These are the approved rules as of 2026-11-28: [RULES_REVIEW.md](RULES_REVIEW.md) as revised by the user. Where the two differ, this file wins.

**First reel built on them:** Magneto Part 1, in `C:\Projects\Reel\13-thor-before-doomsday\out\mag1\`.

**Status markers:**
- ✅ **live:** already in the shared code or pipeline.
- 🧪 **testing:** switched on per reel; judge it before making it the default.
- 📋 **manual:** a checklist item, not automated yet.
- ⏳ **later:** not built yet; planned for Phase 3–4.

---

## Phase 1: Visual

| Rule | Final spec | Status |
|---|---|---|
| **A1 Three-layer safe zone** | **Critical** (text, subtitles, faces): 14–65 % of the height, 65 px left margin, about 120 px right margin. **Picture** (blurred stills, cut-outs, particles): may fill the whole frame. **Right rail** (below 55 %, right 120 px): no important face or text. Meta's 14/35/6 % figures are for Reels *ads*; we use them as a cautious default for organic Reels. | ✅ `"frame": "full"` |
| **A2 Larger visual band** | The visual band is now 21–56 % (400–1080 px), up from 24–56 %. Photo cards are 650 px tall instead of 550. The composition decides the size, so nothing is forced to one height. | ✅ |
| **A3 Cut-outs break out of their cards** | Character PNG feet and shadows extend about 110 px below the card. Name and role text stay protected. | ✅ |
| **A4 One fact per screen** | Keep. | ✅ |
| **A5 Subtitles** | 2 lines at most. Highlight only 1–2 key words per subtitle beat. Check on a real phone. | ✅ / 📋 phone check |
| **B1 Blurred still behind the picture** | Test first. A faint still (blur equivalent to about 40 px, about 14 % opacity) behind photo, character, connection, tree and end-card scenes. MCU/Marvel 101 explainers stay plain white. Chains get it only when the section sets `"bg"`; `"bg": false` turns it off. Keep it only where it improves the composition. | 🧪 |
| **B2 Contrast** | 4.5:1 for normal text; 3:1 for large text and meaningful graphics (WCAG AA). | ✅ img_contrast.py |
| **B3 Accent colour** | One primary character colour per frame; a second only when a reveal needs it. Never tint the whole screen. | 📋 |
| **E2 Contact-sheet guides** | Red lines at 14 % and 65 %, plus an orange right-rail line below 55 %. Still to add: a full overlay of Instagram's own UI. | ✅ lines / ⏳ UI overlay |

## Phase 2: Quality control

| Rule | Final spec | Status |
|---|---|---|
| **C2 Audio targets** | About −14 LUFS integrated and a true peak of −1.5 dBTP or lower, **measured on the final MP4**, not the WAV. The mux step's `volume=-0.8dB` *lowers* the level (it gives headroom for the AAC encode). Never add gain without measuring again. | ✅ reel_qa measures the MP4 |
| **C3 Silences** | Usually 1–2 intentional hard mutes. Use music dips (fades) for other emotional moments. Every silence must be on purpose. | 📋 the script prints the count |
| **E1 QA classes** | **FAIL:** a technical or layout fault. **REVIEW:** a possible creative problem. **PASS:** clean. Thresholds are in the next table. | ✅ reel_qa.py |

| QA check | Behaviour |
|---|---|
| Black frames, empty frames, platform cap, loudness, true peak, audio length | **FAIL** |
| Text in an unsafe region, a face under the right rail | **FAIL** (checked by eye on the guide lines today) 📋 |
| Unverified MCU claim | **FAIL** (the `facts_checked` block in make_script) 📋 |
| Unlicensed asset | **BLOCK PUBLISHING** (SOURCES.md) 📋 |
| Still frame > 2 s | **REVIEW**: allowed if it is an intended emotional beat |
| Meaningful motion < 65 % of windows | **REVIEW**: target 65–75 %. This is our creative target, not an Instagram rule. |
| End card > 1.6 s | **REVIEW**: 1.5–2.5 s is fine if the call to action needs reading time |
| Sound hit on every cut | **Not required.** Accent about 25–40 % of transitions: the meaningful ones. |

## Phase 3: Content

| Rule | Final spec | Status |
|---|---|---|
| **C1 Voice speed by mood** | Starting preset: 1.15 for hooks and action, 1.10 for explainers, 1.00 for emotional beats. Listen before keeping it; names must stay clear. | ⏳ needs per-section speed in kokoro_tts |
| **D1 Two cuts** | A FULL episode (≤ 180 s) plus a DISCOVERY cut (60–75 s). The discovery cut is a complete mini-story (hook → 3 beats → curiosity loop → CTA), not just the first minute. | ⏳ |
| **D2 Words per second** | 2.6 words/s is an estimate only. The recorded voice decides the final runtime. | ✅ |
| **D3 Facts** | Every make_script file opens with `facts_checked`, grouped as confirmed / officially revealed / comics background / fan theory. Speculation is always phrased as a question. | ✅ from Magneto 1 |
| **D4 Presenter asides** | About 3–4 per reel, each about 6 s or less. Add an original observation only when it adds something; no forced "meri theory". | ✅ from Magneto 1 |
| **D5 Object → Secret → Connection** | A series signature, plus a re-hook at 45–60 s. | ✅ |

## Phase 4: Pipeline

| Rule | Final spec | Status |
|---|---|---|
| **F1 Folders** | Reels in `C:\Projects\Reel\<nn-slug>`, carousels in `C:\Projects\Carousel\<nn-slug>`. | ✅ |
| **F2 Independent builds** | Each part gets its own script, voice cache and output folder (done). The shared `script.json`, `timeline.json` and `mix.wav` are still overwritten by each build, so run one rebuild at a time. Full isolation is planned. | 🧪 partial / ⏳ |
| **F3 Asset register** | Track source, permission and status for every asset. PNG-library cut-outs are "personal only: replace before monetising". Never bypass a site that blocks downloads. | 📋 SOURCES.md |

---

## Measuring results

Use the 7 finished reels as the baseline: Thor 1–3, Loki 1–2 and Cap 1–2. For the next 3 reels, compare these numbers about 48 hours after posting:
- average watch time
- likes per reach
- sends per reach

Adam Mosseri has named these as key ranking signals. Change one rule group at a time, so we know which change helped.

> **Rule zero:** don't force 100 % motion into every frame. Some moments need stillness and silence. Better storytelling and better use of the screen matter more than extra effects.
