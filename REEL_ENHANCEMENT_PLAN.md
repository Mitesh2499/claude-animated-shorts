# Reel Enhancement Plan: "Revision Before Doomsday" series

These suggestions are based on the QA sheets of the 7 reels made so far: Thor 1–3, Loki 1–2 and Cap 1–2. They also draw on how Instagram ranks Reels. Nothing has been changed yet; this is the to-do list.

**Priority:**
- **P1:** do next reel
- **P2:** soon
- **P3:** nice to have

**Effort:**
- **S:** under 1 hour
- **M:** half a day
- **L:** new scene or tool

---

## 0. What the QA numbers already tell us

| Reel | Length | Cuts/min | Alive windows | Longest still | End hold |
|---|---|---|---|---|---|
| Thor 1 | 179.6 s | 13.0 | **90 %** | 2.13 s | 1.80 s |
| Thor 2 | 172.4 s | 11.5 | 76 % | 2.67 s | 1.70 s |
| Thor 3 | 170.3 s | 12.0 | 84 % | 1.70 s | 1.70 s |
| Loki 1 | 166.7 s | 11.2 | 83 % | 1.80 s | 1.80 s |
| Loki 2 | 148.8 s | 11.7 | 67 % | 2.63 s | 1.73 s |
| Cap 1 | 167.5 s | **7.5** | **44 %** | 2.93 s | 1.70 s |
| Cap 2 | 176.0 s | 10.9 | 56 % | **4.73 s** | 1.67 s |

"Alive windows" is the share of 0.4-second slices in which the picture changes.

**Patterns:**
1. **Real movie stills keep the picture moving.** Thor 1, built mostly from photos, is 90 % alive. Cap 1, built mostly from white cards and chains, is 44 % alive.
2. **Every reel has a still moment longer than 1.5 s,** and Cap 2 has one of 4.7 s. These are the frames where viewers swipe away.
3. **Every reel holds 1.7–1.8 s on the end card,** against a 1.4 s target.
4. **Every reel runs 150–180 s.** That is the hardest length to keep people watching to the end.
5. **Some cuts have no sound hit:** 3–4 per reel (for example 28 of 32 in Cap 2). Every cut should land on a sound.

---

## 1. Algorithm and distribution (biggest impact, no code)

What Instagram has said publicly:
- For reaching people who don't follow you, the strongest signals are watch time, likes per reach, and **sends per reach** (DM shares).
- Reposted or unoriginal content is pushed down.
- The 3-minute limit only allows long Reels. It does not favour them.

| # | Change | Why | Pri | Effort |
|---|---|---|---|---|
| 1.1 | **Make a 60–75 s cut of every part.** Keep the hook, 3 big beats and the cliffhanger. Post it as a Trial Reel first, or as the main Reel with the full 3-min version as part 2. | Completion rate counts for more than length. A 60 s reel watched 70 % of the way beats a 176 s reel watched 30 % of the way. | P1 | M |
| 1.2 | **Design for sends:** end every reel with one tag-a-friend line, e.g. "Us dost ko bhejo jo Team Iron Man hai". | Sends per reach is the top signal for reaching new viewers. | P1 | S |
| 1.3 | **Use a comment-bait question with exactly two choices,** e.g. "Team Cap ya Team Tony?" (Cap 2 does this; the others should too). | Two-choice questions get many more replies than open questions. | P1 | S |
| 1.4 | **Keep the presenter visible in every MCU 101 aside,** with your own take, not only the plot. | Your face and opinion make it original commentary. A plain recap is more likely to be seen as unoriginal or to get a copyright claim. | P1 | S |
| 1.5 | **Post the parts 24–48 h apart and pin Part 1 on the grid.** Each new part's caption links the previous part: "Part 1 → profile pe pinned". | Binge chains send viewers to your profile, which feeds follows. | P2 | S |
| 1.6 | **Add an Instagram "Series" or playlist** called "Revision Before Doomsday", ordered by character. | Lets a binge continue without searching. | P2 | S |
| 1.7 | **Plan the countdown:** Doomsday releases Dec 18, 2026. Post the remaining characters on a schedule that ends with a "Watch-order recap" the week of release. | Trend timing: searches peak release week. | P1 | S |

---

## 2. Hook (0–3 s)

| # | Change | Why | Pri | Effort |
|---|---|---|---|---|
| 2.1 | **Put the movement in frame 1.** Cap 2 opens on a slow push-in; start instead on the glitch or Doom flash, then go back to the story. | Most swipe decisions are made in the first second. A still opening loses viewers. | P1 | S |
| 2.2 | **Add a 3-word on-screen promise at 0.0 s,** before the voice starts. For example "Steve ne multiverse tod diya?". | Many viewers watch muted. Text has to make the promise before the voice does. | P1 | S |
| 2.3 | **Flash the payoff in the hook:** show the Doom silhouette for 0.4 s at 2 s ("…end mein dikhega"). | An open question carried from the start keeps people watching to the end. | P2 | S |
| 2.4 | **A/B test the first 3 s with Trial Reels.** Same reel, two hooks; keep the one with the better 3-second hold. | Real data beats guesses. | P2 | S |

---

## 3. Motion and editing (fix the QA notes)

| # | Change | Why | Pri | Effort |
|---|---|---|---|---|
| 3.1 | **Add a QA gate:** fail the build if the picture is still for more than 2.0 s, or if alive windows drop below 65 %. Today it is only a NOTE. | Makes the fix automatic instead of something we have to remember. | P1 | S |
| 3.2 | **Give every chain tile a small 3D float or shadow drift** while it waits. Shift the camera 2 % every 1.2 s. | Chains and explainers are the still scenes (Cap 1 at 31 s and 119 s; Cap 2's 4.7 s hold). | P1 | M |
| 3.3 | **Add a background layer behind white cards,** such as a slow-moving blurred film still or a paper texture drift. Keep the white grid. | White cards on white are the least alive frames. | P2 | M |
| 3.4 | **Trim end holds to 1.2 s** using the endCard `minDur` and the follow card timing. | The G3 gate notes this on every reel. | P1 | S |
| 3.5 | **Add a sound hit to every cut:** the missing 3–4 cuts per reel get a whoosh or clack automatically. | A silent cut feels like a glitch, while a cut with a hit feels deliberate. | P1 | S |
| 3.6 | **Every 6–8 s, change the pattern:** zoom punch, colour flash, presenter pop, or a quick 3-frame flash-back. | Sameness, not slowness, is what makes viewers swipe. | P2 | M |
| 3.7 | **Shorten the median shot from 5–6 s to 3.5–4 s** by splitting long photo sections into 2 shots. | Cuts/min is 11–13 in the good reels and 7.5 in Cap 1. | P2 | S |
| 3.8 | **Use speed ramps on reveal stills:** a fast push of 0.3 s, then a slow drift. | Makes stills feel like footage. | P3 | M |

---

## 4. Story and script

| # | Change | Why | Pri | Effort |
|---|---|---|---|---|
| 4.1 | **Add a mid-roll re-hook at 45–60 s:** "Lekin asli twist abhi baaki hai…" | Viewing drops off in the middle; a re-hook keeps people going. | P1 | S |
| 4.2 | **Give each part one emotional low point with silence,** as Loki 2 and Cap 2 do. Keep it to one. | Contrast creates rewatches and shares. | P2 | S |
| 4.3 | **Cut 10–15 % of words from the explainers.** One definition line plus one "matlab…" line is enough. | MCU 101 asides are where the pace slows. | P2 | S |
| 4.4 | **Add a 3-beat "Connection" recap at the end of each character:** for example Steve → Peggy → Doom, as a connect diagram. | Ties the series to Doomsday and is screenshot- and save-worthy. | P2 | S |
| 4.5 | **Use quotes only when they are verified** (Cap 2's "stolen lives" line is unverified). Keep a `facts_checked` list in each make_script file. | One wrong claim in the comments hurts trust and shares. | P1 | S |

---

## 5. Text, subtitles and safe zone

| # | Change | Why | Pri | Effort |
|---|---|---|---|---|
| 5.1 | **Use 2-line subtitles at most, and highlight 1 key word in red per line** (already partly done). | Easy to read on mute. | P1 | S |
| 5.2 | **Keep scene titles to 3 words or fewer.** Long kicker titles shrink. | Small text = scroll. | P2 | S |
| 5.3 | **Burn in a Hinglish + English keyword strip** for searchable terms, e.g. "SOKOVIA ACCORDS". | Instagram reads on-screen text for search. | P2 | S |
| 5.4 | **Keep everything important within 15–65 % of the height** (existing rule). Add a QA overlay check for it. | The bottom UI covers subtitles placed low. | P2 | M |

---

## 6. Audio

| # | Change | Why | Pri | Effort |
|---|---|---|---|---|
| 6.1 | **Ride the music under the voice:** drop it 4–6 dB while words play, raise it in pauses. | Clearer voice, more energy in the gaps. | P2 | M |
| 6.2 | **Give the start of each act (or "file") a signature sound,** such as a short brass sting for Cap. | Audio branding; viewers recognise it. | P3 | S |
| 6.3 | **Add a trending audio or a remix version,** with the voice-over on top at 10 % music. | Trending audio can be an extra discovery path. | P3 | S |
| 6.4 | **Keep -14 LUFS / -1.5 dBTP.** The masters are already correct. | No change needed. | — | — |

---

## 7. SEO and post package

| # | Change | Why | Pri | Effort |
|---|---|---|---|---|
| 7.1 | **Make the first line of the caption a searchable question:** "Captain America ne Doomsday se pehle kya kiya? Steve Rogers full story (Part 2)". | The caption opening is indexed and shown in search. | P1 | S |
| 7.2 | **Use 3–5 hashtags only,** mixing 1 broad, 2 niche and 1 series tag. For example: #MCU #AvengersDoomsday #CaptainAmerica #RevisionBeforeDoomsday. | More tags add nothing; relevance matters. | P1 | S |
| 7.3 | **Write alt text for every reel** (Advanced settings). | Extra keywords for search. | P2 | S |
| 7.4 | **Use a consistent cover:** a character cut-out plus 3 big words plus the part number. | Covers are the grid and the Series thumbnail. | P1 | S |
| 7.5 | **Add a pinned comment** with the watch order and the question. | Starts the comment thread. | P2 | S |
| 7.6 | **Generate the post package automatically** (caption, hashtags, alt text, pinned comment) as `out/<part>/post.md` from the script. | Saves time and keeps posts consistent. | P2 | M |

---

## 8. New additions (scenes and tools)

| # | Addition | What it does | Pri | Effort |
|---|---|---|---|---|
| 8.1 | **`compare` scene** | A two-column face-off (Team Cap vs Team Iron Man), with vote bars that fill on cue. | P2 | L |
| 8.2 | **`quote` scene** | A large film-still quote card with a typewriter reveal, for lines like "I knew it!". | P2 | M |
| 8.3 | **`timeline` strip scene** | A horizontal year ruler (1945 → 2012 → 2016 → 2023 → Doomsday) that slides with each act. | P2 | L |
| 8.4 | **Auto-cutdown script** | Builds the 60–75 s version from tagged `"core": true` sections. | P1 | M |
| 8.5 | **Cover generator** | Renders `cover.jpg` from the title, PNG and part number instead of grabbing a frame. | P2 | M |
| 8.6 | **Retention-risk report** | Lists every window longer than 1.5 s with its section name, so you can fix it before posting. | P1 | S |

---

## 9. Measure after posting

Record these for each reel in a small table, about 48 hours after posting:
- 3-second hold
- average watch time
- percentage watched
- sends
- saves
- comments
- follows

Compare hooks and lengths across the series, and keep what wins.

**Rule of thumb:**
- If the 3-second hold is under 60 %, fix the hook.
- If the average watch is under 40 % of the length, fix the middle or cut the reel shorter.

---

## 10. Rights and safety

- **PNG libraries:** several are personal or non-commercial use only. Replace them before monetising.
- **Movie stills:** use them as commentary. Keep the presenter visible, add your own analysis, and avoid long runs of stills only.
- **Unconfirmed trailer claims:** always phrase them as questions ("kya…?").
