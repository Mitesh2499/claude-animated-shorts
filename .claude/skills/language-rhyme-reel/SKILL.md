---
name: language-rhyme-reel
description: Make a ~57 s vertical LANGUAGE-LEARNING reel in ANY language (Marathi, Hindi, Kannada, Tamil, Spanish, French, Japanese ...) - a cartoon kid asks 8 words, the grandparent answers in the language being taught, all 8 words rhyme, a small mystery runs underneath (who stole the laddoo?), then the words become a sung karaoke verse and a night-dance chorus. Flat, bright, thick-ink vector cartoon with a sign board showing spelling, native script and meaning. Everything is generated from ONE pack.json - pictures (Remotion SVG), voices (edge-tts), sung vocals and an original song. Learned from the Kannada "8 words, 1 stolen bowl of milk" reel in Raw/songs_visually. Use when the user asks for a "learn <language>" reel, vocabulary, rhyming words, "teach 8 words", "like the Kannada video", a kid + grandma language song, or says "use the language skill". Not for the English alphabet (phonics-song-short) and not for an existing song (professional-song-visual-storytelling).
---

# Language rhyme reel

Template: `templates/language-rhyme/` (complete, proven). Format and measurements: `references/format.md`.
Pack fields, gags, scenes, props: `references/pack.md`. Proofs: `C:\Projects\Reel\18-marathi-laddoo-rhyme`
(Marathi, -डू) and `C:\Projects\Reel\19-spanish-cookie-rhyme` (Spanish, -ato): same code, only `pack.json` differs.

The reference belongs to another creator: study only. Never reuse their characters, words-story, sound or handle.

## Steps
1. **Rhyme first.** Pick the language, then ONE ending that gives 8 everyday, drawable words (nouns first, 1-2 adjectives or
   feelings at most). Write 12-15 candidates, keep the 8 a beginner would really use. No forced, rare or rude words.
2. **Find the story inside the words:** 1 treat, 1 thief (an animal, best if it is one of the 8 words), 1 funny reason.
   Marathi: buddy monkey steals the laddoo, but it is bitter, so he cries. The hook line promises it: "8 words. 1 missing laddoo."
3. **Verse = 8 half lines**, 2-4 cards each, every half ends on a rhyme word, at least 6 of the 8 words used, and it must be
   grammatical and mean what the English board says. Simple beats clever.
4. **Write `packs/<language>.json`** (copy the nearest pack). Give each word a different gag and each half line a different scene.
5. **A film is a folder, never a project** (`studio/README.md`): no copied template, no `node_modules`, no junction. `py -3.10 templates/language-rhyme/new_project.py <pack> C:/Projects/Reel/<nn-name>`, then `node studio/film.mjs run C:/Projects/Reel/<nn-name> scripts/make.sh`:
   pack check -> voices -> song -> type check -> 28 test frames in `out/stills.png`. **Look at every frame.**
6. The same command with `final` at the end renders (3-4 min), adds the sound and runs the QA. Run it in the background.
7. **Speech check:** in the film folder, run `<skills repo>/templates/language-rhyme/scripts/hear.py <lang code>` (voice-lab Python, processor only). It is a hint, not a judge.
8. **Tell the user** which words, spellings and meanings to confirm. Claude cannot hear and is not a native speaker.
9. Add the video to `skills-index/skills.json` (example of this skill) and run `py -3.10 skills-index/build.py`.

## Any language
- **Voice:** `voice.elder` = any edge-tts voice of the language (`py -3.10 -m edge_tts --list-voices`, 142 locales).
  No voice for the language? Put recordings in `audio/recorded/<id>.wav`; ids are listed at the top of `audio/voices.py`.
- **Script:** `nativeScript: true` shows spelling + native script + meaning; `false` for Latin-script languages (two rows).
  Baloo 2 covers Latin and Devanagari; other scripts fall back to Windows fonts (Nirmala UI for Indian scripts, Yu Gothic, Malgun).
  For a matching look add an open-licence font to `public/fonts` and set `"font"` (Baloo Tamma 2 = Kannada, Baloo Thambi 2 = Tamil ...).
- **Spelling for learners:** write what an English reader will say right ("goad", not "god", for गोड).
- **Learner's language:** the `en` texts and the kid's voice can be any language (teach English to Marathi speakers: swap them).
- **TTS misreads a word:** add `"say"` to that word or half line (spoken text only, the board does not change).

## Rules that make it work
1. Something new every 1.4 s: one bar = one word = one gag. The answer lands on beat 3 with a pop.
2. Question first, answer later. The gap lets the viewer guess; never show both at once.
3. The theft happens in the foreground while the two are talking. Nobody mentions it. That is the comment bait.
4. Text only on the board (14-30 % of the height), faces 34-62 %, nothing important lower.
5. The verse is seen twice: English with pictures, then sung with the karaoke board and four NEW pictures.
6. Everything moves on the beat grid (43 frames = 1 bar, about 167 bpm); `src/cues.json` is the only timing source.
7. Last frame = first frame, so it loops.
8. Bright: day scenes lightness 60+, the chorus is night but full of light and colour.

## Learned the hard way
- **Never run Whisper on the graphics card while Remotion renders.** It hung the Nvidia driver until the PC restarted.
- Two Remotion jobs at once fight for the browser; run renders one after the other.
- Raised arms are drawn in front of the head (threshold in `people.tsx`), otherwise they vanish behind the hair.
- Marks under Devanagari letters (डू) need room: the native row sits 76 px under the spelling.
- **The kid must say the language's name right.** en-US-AnaNeural says "Marathi" like "Morality". en-IN-NeerjaNeural with
  `kidPitch` +45Hz and `kidForm` 1.13 (smaller voice) says it correctly. Run `hear.py` before the final render, not after.
- Print UTF-8 from Python on Windows (`sys.stdout.reconfigure`), or the voice step dies on native text.
- Sung vocals: `pyworld` (`py -3.10 -m pip install pyworld`) keeps the TTS voice and moves it onto the melody.
