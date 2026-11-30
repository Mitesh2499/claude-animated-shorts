# Rules Review: the rules we follow today, and what to change

This reviews every rule the reel pipeline follows today. The rules come from saved memories, skill files and the habits of the "Revision Before Doomsday" builds.

Each rule gets:
- **Verdict:** ✅ KEEP · 🟡 ADJUST · 🔴 REPLACE
- **Before / After:** what a frame or setting looks like now, and with the change applied.

Nothing has been changed yet. Say which rules to apply and they will go into the shared scenes and skills.

**Summary:**
- **Keep (10):** the rules for text placement, contrast, audio levels, accuracy and folders are right.
- **Adjust (8):** mostly rules that were correct for text but got applied to everything, especially the safe zone.
- **Replace (2):** "fill to 180 s" and "QA stillness is only a note".

---

## A. Layout and screen use

### A1. Safe zone: nothing in the top 14 % or bottom 35 % — 🟡 ADJUST

**Today:** *"Nothing important in 0–14 % or 65–100 %."* In practice nothing at all is drawn below 65 %.

**Is the rule right?** Partly.
- **The numbers are the standard default.** 14 % top, 35 % bottom and 6 % sides is the widely used version of Meta's Reels ad guidance. Ads with a disclaimer need the bottom 40 % clear. ([Hopper HQ](https://www.hopperhq.com/blog/instagram-reel-size/), [Lilach Bullock](https://www.lilachbullock.com/instagram-reels-safe-zone/), [Strike Social](https://strikesocial.com/blog/maximize-ad-visibility-and-cut-through-the-noise-with-safe-zone-guides))
- **Organic Reels are different.** Instagram publishes no margins for them. The organic overlay (username, a 1–2 line caption, audio strip) is smaller than an ad's CTA block, so 35 % is a cautious figure.
- **Where we went wrong:** the rule protects *text and key elements*, not the picture. We applied it to everything, so a third of every frame is plain white.

**New rule:** three layers.
1. **Critical:** text, subtitles, faces, numbers. Keep them in 15–66 % of the height, with 65 px left and 120 px right margins.
2. **Picture:** backgrounds, blurred stills, cut-out bodies, particles. These may fill 0–100 %.
3. **Right column:** no faces or text in the right 120 px below 55 %, where the like/comment/share buttons sit.

**Example: Cap 2 at 63.5 s, the Zemo explainer**
```
BEFORE                                  AFTER
0-14 %   white                          0-14 %   blurred Civil War still (85 % white wash)
15-24 %  kicker "// FILE 10"            15-20 %  kicker
24-56 %  LIVE card + "BARON ZEMO?"      20-60 %  LIVE card + term, 25 % larger
56-65 %  subtitles                      60-66 %  subtitles
65-100 % empty white                    66-100 % blurred still continues + grid drift
                                                  (covered by the caption: harmless)
Picture uses ~33 % of the screen        Picture uses ~100 %; text still 100 % readable
```

### A2. Band sizes: headline 15–24 %, visual 24–56 %, subtitles 56–65 % — 🟡 ADJUST

**Before:** the main visual is 615 px tall, 32 % of the frame.
**After:** headline 15–20 %, visual **20–60 %** (770 px, 40 %), subtitles 60–66 %.

**Why:** the headline is usually 1 line; 9 % of the height for it wastes space the photo needs.

**Example: Cap 2 at 115.5 s, "Cap is worthy"**
- **Before:** Mjolnir still at 950 × 550 px.
- **After:** Mjolnir still at 950 × 700 px. Cap's face and the hammer are both bigger, and the freeze frame hits harder.

### A3. Cut-outs stay inside the card — 🟡 ADJUST

**Before:** charCard PNGs pop *up* above the card but stop at its bottom edge, 56 %.
**After:** the bottom of the cut-out (legs, shield, shadow) may continue down to about 75 %. The name and role text stay in the safe band.

**Example: Cap 2 at 79.5 s, the shield card**
- **Before:** the shield sits inside the white card and falls out of view.
- **After:** the shield falls *through* the bottom of the card into the lower frame. A real 3D-break moment, and no text is at risk.

### A4. One fact on screen at a time — ✅ KEEP (with one exception)

The rule is right: it keeps the Hinglish readable at speed.
**Exception:** allow one quiet "context strip" below 66 %, e.g. `CAP · PART 2 ▸▸▸▸▸▹▹▹ 45 %`. It is visual decoration, not a second fact.

### A5. Subtitles: 2 lines max, 52–78 px — ✅ KEEP + small add

- **Before:** `Siberia mein Zemo ne 1991 ka video dikhaya:`, all in ink.
- **After:** the same line, with **1991** in shield red. One key word per line, so viewers watching muted get the point.

---

## B. Colour and theme

### B1. White background on every post — 🟡 ADJUST

**Today:** *"All posts white; dark only when asked."*
**Verdict:** keep white as the *brand*, since the feed and covers match. Change what sits on the canvas: white cards on a white canvas have almost no separation, which is why Cap 1 measured 44 % alive.

| | Before | After |
|---|---|---|
| Canvas | #FFFFFF + grid | #FFFFFF + grid **plus** the current still, blurred to 40 px at 12–15 % opacity |
| Cards | white, #E5E7EB border | white, border plus a 1 px accent top line and a stronger shadow |
| Cover | white | white (unchanged, so the feed stays consistent) |

### B2. Contrast: text ≥ 4.5:1, graphics ≥ 3:1, measured per region — ✅ KEEP

This is correct and matches WCAG AA. It must also apply to the new blurred background from B1: subtitles are checked against the blurred layer.

### B3. A character colour used only as an accent (Loki green, Cap navy and red, Doom green) — ✅ KEEP

It gives each character file its own identity without breaking the series look. Add a written rule: **one accent per frame, plus a second only at a reveal.**

---

## C. Voice and audio

### C1. Kokoro hm_omega at 1.10 speed, hm_psi for the presenter — 🟡 ADJUST

- **Before:** every section at 1.10.
- **After:** the speed follows the mood, from the same voice and cache:
```
hook / action sections : 1.15
explainers (hm_psi)    : 1.10
emotional / mute beats : 1.00
```
**Why:** the voice comparison saved earlier found the reference voices varied their rhythm while Kokoro speaks evenly. Changing speed by section adds that variation for free.

### C2. Master at −14 LUFS, true peak ≤ −1.5 dBTP, −0.8 dB at mux — ✅ KEEP

All 7 reels pass. Nothing to change.

### C3. "Mute" sections that cut the music — 🟡 ADJUST

- **Before:** Cap 2 has 6 mute or fade sections.
- **After:** at most **2 hard mutes** per reel (the emotional low point and the final reveal). Use "fade" for the rest.

**Why:** silence only hits hard if it's rare. Six silences feel like gaps, and the QA measures them as low-energy stretches.

---

## D. Length and structure

### D1. "Fill up to the 3:00 Reels cap" (every reel was 149–180 s) — 🔴 REPLACE

**Before:** script → trim until ≤ 180 s → post.
**After:** every part ships **two cuts** from one script:
```
FULL     <= 180 s   all sections            -> post as the series episode
SHORT    60-75 s    sections tagged core    -> post as a Trial Reel / discovery cut
         (hook + 3 biggest beats + cliffhanger + follow)
```
**Why:** 180 s is a ceiling, not a target. How much of a reel people finish matters more than its length, and a 60 s cut is far easier to finish.

### D2. About 2.6 spoken words per second; trim to fit — ✅ KEEP

The length model works: it predicted 175 s for Cap 2, and the actual length was 176 s. Also use it for the short cut: 60 s ≈ 150 words.

### D3. Unconfirmed claims are asked, never stated — ✅ KEEP

Example: *"kya isse timeline mein gadbad hui?"*. This protects trust. Add a `facts_checked` list at the top of each make_script file, so a quote like "stolen lives" can't ship unchecked.

### D4. MCU 101 presenter asides — 🟡 ADJUST

- **Before:** 4–6 asides per reel, any length. Cap 2 has 6.
- **After:** **at most 4**, each **6 s or less**. Every aside adds one personal-opinion line ("meri theory…").

**Why:** asides are where the reel slows down most. Your opinion is also what makes the reel count as original commentary rather than a recap.

### D5. The Object → Secret → Connection device, cliffhanger and follow card — ✅ KEEP

It works: the Bucky silhouette in Cap 1 and the Doom diagram in Cap 2 are the strongest beats. Add a re-hook at 45–60 s ("asli twist abhi baaki hai…").

---

## E. QA

### E1. Stillness, end hold and alive windows are only "NOTE" — 🔴 REPLACE

| Gate | Before | After |
|---|---|---|
| Longest still run | NOTE if > 1.5 s | **FAIL if > 2.0 s** (Cap 2: 4.73 s would fail) |
| Alive windows | needs > 0 | **FAIL if < 65 %** (Cap 1 44 % and Cap 2 56 % would fail) |
| End hold | NOTE if > 1.4 s | **FAIL if > 1.6 s** |
| Cuts with a sound hit | reported only | **FAIL if < 90 %** |

**Why:** every reel shipped with the same notes, so a note doesn't get anything fixed.

### E2. Contact-sheet review before delivery — ✅ KEEP + add

Draw red guide lines on the sheet at 14 %, 66 % and the right 120 px, so placement can be checked at a glance.

---

## F. Workflow and assets

### F1. Folder layout: reels in C:\Projects\Reel\<name>, carousels in C:\Projects\Carousel\<name> — ✅ KEEP

### F2. Each series shares one project, and every rebuild overwrites script.json — 🟡 ADJUST

- **Before:** each rebuild_*.cmd writes the shared `script.json`, `timeline.json` and `mix.wav`, so two builds can't run at once and an old part can be overwritten by mistake.
- **After:** `build.py --script script_c2.json` writes `public/audio/mix_c2.wav` and `src/timeline_c2.json`. Each part becomes self-contained.

### F3. Licences: PNG libraries are personal use; don't bypass blocked sites — ✅ KEEP

Add a column in `images/SOURCES.md` marking each asset "safe for monetised", "personal only" or "replace before monetising".

---

## What happens if all changes are applied

| Metric | Cap 2 now | Expected after |
|---|---|---|
| Screen area with picture | ~33 % | ~100 % (text area unchanged) |
| Main visual height | 615 px | 770 px |
| Alive windows | 56 % | 70 %+ (blurred moving background + floating tiles) |
| Longest still | 4.73 s | ≤ 2.0 s (enforced by QA) |
| Outputs per part | 1 (176 s) | 2 (176 s full + ~65 s short) |
| Asides | 6 | 4, each ≤ 6 s |

**Suggested order:**
1. A1 + B1 (full-bleed background): biggest visible change; one shared-scene edit applies to every reel.
2. E1: stricter QA gates.
3. D1: the short cut.
4. The rest.
