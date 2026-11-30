---
name: instagram-carousel
description: Research, write and render a scroll-stopping Instagram CAROUSEL (7-10 static 1080x1350 slides) in the premium creator style learned from Raw/Carousel - dev-educator grid slides, news-explainer highlight slides, editorial big-stat slides - with real charts (bars, columns, rings), tables, code cards, myth/fact, checklists, and a follow/CTA slide, plus a publishing package (caption, SEO keywords, 3-5 hashtags, alt text per slide, sources). Slides are data-driven HTML rendered to PNG by headless Chrome with auto-fit text and layout QA. Proven on "The AI Trust Gap" (2026-11-25). Use when the user asks for a carousel, swipe post, Instagram/LinkedIn slides, "like the Raw/Carousel images", an infographic series, turning a reel/topic/data into a carousel, or gives the master carousel prompt. For videos use the reel skills instead.
---

# Instagram carousel (strategy → research → slides → publishing package)

Template: `templates/carousel/` (`build.mjs` renderer + QA, `slide.css` themes/layouts, `fonts/fonts.css` embedded Google Fonts).
Proof: `stories/carousel01-ai-trust-gap/` (carousel.json, PLAN.md, out/*.png, out/post.md). All layouts/themes: `stories/carousel00-theme-demo/`.
What the references taught us: `references/design-dna.md` (read it before designing a new look).
Brand: `brand/profile.json` (@MiteshJourney, Electric Blue #2563EB, Follow-only CTA, never promise resources that don't exist), logo `brand/logos/logo.png`, icons `brand/icons/` (+ `python -I brand/fetch_icon.py ui <slug>`).

## 0. Intake (one AskUserQuestion round, only for what you can't infer)
- Topic / angle, and any data, links or images the user already has.
- Goal: followers / shares / saves / comments / brand enquiries (one primary goal).
- Language (English default; Hindi works: `"lang": "hi"`, Noto Sans Devanagari is embedded).
- Theme: `notebook` (tech/education, default), `explainer` (news/trend/lifestyle), `editorial` (stats/records/finance, with a photo), `midnight` (brand dark). Mixing per slide is allowed, but keep ONE theme per post for series recognition.
If the user gave just a topic, don't ask: pick the goal from the topic and go.

## 1. Research (never skip for factual posts)
- WebSearch standard mode, parallel queries: the primary source (survey/report/paper/official), 1-2 reputable outlets, and the counter-view or caveat.
- Record every number with source + date in a table in `PLAN.md`. Cross-check numbers that differ between outlets and use the primary source's wording; say on the slide what the number measures ("use or plan to use").
- Never invent stats, quotes or sources. Label estimates (≈), projections and opinions ("Why it matters", "Fair caveat"). Small studies get a caveat slide or line.
- Don't claim things for the creator ("habits I use") unless the user said so.
- Images: the user's own or licensed files (`brand/cards/`, `brand/logos/`). **When the user gives links to official posters/trailers (or asks for the subject's images), download them** (same as the reels, user decision 2026-11-28): save originals to `<story>/images/_raw/` (YouTube: `https://i.ytimg.com/vi/<id>/maxresdefault.jpg`; Disney/studio pages: ask a web-fetch agent for the direct image URLs), log every file in `images/SOURCES.md`, credit the art in the slide `source` and `post.firstComment`, and crop with `box` (CSS object-view-box) instead of editing files. Crop out baked-in text ("Official Trailer", dates, logos) and check each crop by eye. Never generate a likeness.
- **Subject palettes:** each subject gets its own colours, taken from its own artwork (e.g. Ramayana saffron #C2410C + maroon on ivory; Doomsday Doom green #2F6B3A + gunmetal/silver). A slide about one subject uses that subject's palette via `"vars"` (and may switch to a dark theme if the art is dark); comparison slides stay white with subject A colour vs subject B colour. No glow effects.

## 2. Strategy (write it in PLAN.md: research table, 5 hooks + chosen one, audience, objective, arc, business angle)
- 5 hooks → choose the most specific, TRUE contradiction or number. Patterns: "X% do A. Only Y% B." / "They felt faster. They were slower." / "Not wrong code. Almost-right code." / a triplet ("Fastest 100. Fastest 200. Most sixes."). Ban "Everything you need to know", "Did you know?", "5 amazing tips".
- Cover must work as a 3:4 grid thumbnail for a stranger: who + what + number, ≤ 12 words in the title.
- Arc (flex 7-10 slides): Hook → Context/scoreboard → Evidence → Deeper insight/trend → Surprise → Fair caveat → Payoff (save-worthy checklist/table) → CTA (question + follow).
- Engagement per slide: one SHARE moment (the contradiction), one SAVE slide (checklist/table, `"save": true` shows "Save this"), one COMMENT question with fixed answers ("Comment FASTER, SLOWER or SAME"), follow card with a value line. Only one primary CTA.

## 3. carousel.json (story folder `stories/carouselNN-<slug>/`)
Top: `title, theme, series (pill top-right), followLine, accent?, accent2?, lang?, slides[], post{caption, hashtags[3-5], keywords{primary, secondary[], longtail[]}, firstComment}, sources[]`.
Every slide: `layout, title, sub?, kicker?, takeaway?, takeawayLabel?, note?, source?, save?, theme?, image?{src, fit: bleed|right|full, pos}, alt` (alt is REQUIRED: describe the visual + every number).
Text mini-markup: `*accent*`, `==highlight box==`, `**bold**`, `__marker__`, `~~struck~~`, `\n` line break.

| layout | use | fields |
|---|---|---|
| `cover` | hook slide; Swipe pill goes in the footer | `kicker, title, sub, visual?` visual = `rings{items[{v,label,color}]}`, `bigstat{v,label,color}`, `vs{a{label,icon?,color,v?,note?},b}` (v = big number, note = small caps line), `icons{items[]}`, `image{src}` |
| `statement` | big claim + visual | `title, visual` |
| `bars` | horizontal ranking/percentages; `groups` = several charts on one slide, each its own zero scale | `items[{label,v,display?,color?,hi?,note?}], max, unit` or `groups[{label, items, max, unit}]` |
| `columns` | 2-5 columns, supports negatives (−19%) | `items[{label,sub?,v,display?,color?,dashed?}], unit, height` |
| `stat` | one giant number (editorial record style) | `value, unit?, color, label, extra[{v,label,color}]` |
| `points` | 3-4 icon rows (explainer style) | `items[{icon,title,text}]` |
| `numbered` | ranked/numbered list | `items[{title,text,n?}]` |
| `checklist` | save-worthy habits/steps | `items[{title,text}]`, set `save: true` |
| `compare` | A vs B cards | `a{title,icon,color,items[]}, b{…}` |
| `table` | feature matrix; `yes`/`no` become ✓/✗ | `columns[], rows[[…]]` (≤ 4 columns, ≤ 6 rows) |
| `code` | code cards (dark, mac dots, highlighted) | `blocks[{label,file,code}]` (≤ 8 lines) |
| `mythfact` | myth vs fact | `myth, fact, mythLabel?, factLabel?` |
| `timeline` | dated events | `items[{when,text,hi?}]` |
| `quote` | quote card | `quote, by, kicker?` |
| `cta` | last slide: question + recap + nudges + follow card | `title, sub, recap[], nudges[comment,save,share,like]` |
| `tiles` | 2-4 giant stat rows (career numbers) | `items[{v,label,sub,color}]` |
| `board` | compact leaderboard with colour code chips (team purses, rankings), sorted by v | `rows[{code,name,v,display?,meta?,color,ink?,hi?}], colLabels[2], total?` (`total` is checked against the row sum) |

Themes: `notebook`, `explainer`, `editorial`, `midnight`, and **`arena`** (sports/news stat posts: navy stadium-light background, Anton display type for titles and big numbers only, `accent` = money/hero colour). For sports posts, set `accent`/`accent2` from the hero photo's kit colours. Proof: `stories/carousel02-stokes-ipl2027-auction/`.
Image fits: `bleed`, `right`, `full`, and **`cutout`** (transparent PNG player cut-out, bottom-right, text keeps the left 58 %). Trim the alpha bounding box first.
Photos of real people: use the user's own files, or Wikimedia Commons public-domain/CC images with the credit in `source`. Check the user's photo for signs of editing (wrong kit, era, stars or sponsors) and flag it. Never generate a likeness. League and team logos are trademarks and not in the theSVG registry, so use colour code chips unless the user supplies the logos.
Colours: `accent, accent2, amber, good, bad, mute, violet, ink` or any hex. Icons: file stems in `brand/icons/` (`folder, layers, refresh-cw, bot, sparkles, lock, trophy, trending-up, trending-down, triangle-alert, chart-column, brain-circuit, database, globe, search, …`).

### Cinematic pieces (2026-11-28, proof: C:/Projects/Carousel/01-ramayana-vs-doomsday)
- `layout: "split"` cover: `a`/`b` = {src, box?, pos?, v, label, note?, color}, two full-height images cut by a diagonal seam, title + big numbers on a dark bottom shade. Use `"theme": "arena"` and `vars` {ac, ac2} for the title colours (`*A*` = ac, `__B__` = ac2).
- `photo` on any slide: a card under the title, {src, box?, pos?, h?, tag?, color?}, or `[a, b]` for a duo with a VS badge (good on the CTA).
- `vars` per slide: any CSS variable (`bg, card, tile, line, ink, sub, mute, ac, ac2, stx` = stat-box text).
- `still` {src, o}: a faint blurred still behind the slide (reel rule B1). The finish (grain + vignette, reel rule 11) is on by default; `"finish": false` turns it off.
- Compare cards take `img`; column items take `img` (round subject thumbs).
- Auto-fit also shrinks the slide when the source line would touch the content.
- **POP-OUT frames** (v2, proof: C:/Projects/Carousel/02-ramayana-vs-doomsday-popout): `pop` on any slide (single or `[a, b]` duo with VS), `layout: "popcover"` (a/b = pop + {v, label, note}), and `pop` on compare cards. pop = {bg, bgBox?, bgPos?, cut (transparent PNG), scale (cut height ÷ frame height, 1.25-1.45), cx (cut centre %), h (frame px), tilt (±2.5°), color, tag}. The cut-out leaves the frame only upwards: sides and bottom are clipped, so a flat crop edge never shows.
- **Making cut-outs:** `rembg` (installed in the user's Python, model isnet-general-use in ~/.u2net). Copy `tools/make_cutouts.py` + `preview.py` from the v2 proof; crop to the subject before removal; run with `py -3 -E` (`-I` hides the user site-packages where rembg lives). Check `cut/_preview.jpg`. Sources under ~600 px give blurry cut-outs, and watermarked stills (e.g. Bollywood Hungama) must not be used where the watermark shows: crop around it or drop the image. Background frame art should differ from the cut-out's own still (another poster/banner) so the character isn't doubled.

## 4. Build + QA
```
node templates/carousel/build.mjs stories/<folder>            # all slides, 1080x1350 PNG (~3.5 s/slide)
node templates/carousel/build.mjs stories/<folder> --only 3,5 # iterate on some slides
node templates/carousel/build.mjs stories/<folder> --hd       # 1440x1800 export (same 4:5, sharper)
node templates/carousel/build.mjs stories/<folder> --no-shot  # layout QA + post.md only
```
Outputs in `<folder>/out/`: `NN_<layout>.png`, `overview.png` (contact sheet), `qa.json`, `post.md` (caption, hashtags, SEO, alt text, sources), `html/` (debug).
The renderer auto-fits: text scales with `--k` (shrinks to 0.72 when dense; grows to 1.22 for sparse list/table/quote slides). QA fails a slide on overflow, text outside the margins, or a broken image, and warns on text < 24 px, > 75 words, or heavy shrinking.
Then LOOK: Read `out/overview.png`, then every slide that matters at full size (at least the cover, chart slides and CTA). Fix collisions, orphan words, dead space and weak hierarchy, then rebuild. Don't deliver on the QA pass alone.

## 5. Writing rules (mobile-first)
- Titles: 2-8 words, one claim, accent on 1-3 words. Body ≤ 12 words per line item; ≤ 60 words per slide.
- One number per slide gets the spotlight; every chart has units, a labelled baseline, and a `source` line.
- Never fake social proof: no verified tick, no invented poll results, no "link in bio" resources that don't exist.
- Caption: line 1 = hook + primary keyword; 2-3 short paragraphs with secondary keywords naturally; point to the save slide; end with ONE question. Hashtags 3-5, relevant only.
- Deliver: slides in order (separate PNGs), `post.md`, and a short summary of hooks/strategy (PLAN.md). Publishing is the user's job: never post for them.

## Gotchas
- Chrome blocks file:// fonts → fonts are base64-inlined in `fonts/fonts.css` (re-run `node templates/carousel/fetch_fonts.mjs` to add families). Chrome path: env `CHROME` or the default Windows install.
- `--only` rewrites qa.json and post.md for those slides only; do a full build before delivery.
- Long unbreakable words in titles shrink the title (`--tk`) instead of overflowing; prefer manual `\n` breaks so words don't get orphaned.
- `image.fit: bleed` reserves the bottom 46 % for the photo (footer turns white). `right` keeps text in the left 56 %. Use photos the user owns.
- Hindi: set `"lang": "hi"`. Line-height is raised automatically; keep titles shorter (Devanagari is wider).
- **White is the user's feed default** (2026-11-25): all posts use light backgrounds. For sports use `"theme": "arena light"`; use dark `arena`/`midnight` only when asked. On white, kit colours such as CSK yellow are fills under dark text, never text (check contrast: text ≥ 4.5:1, bars/graphics ≥ 3:1). Proof: `stories/carousel03-stokes-ipl2027-auction-white/`.

## Icons and graphics (2026-11-25)
- **Icons: theSVG first** ([thesvg.org](https://thesvg.org), MIT, 7,900+ brand logos and 1,100+ UI icons): `python -I brand/fetch_icon.py search <words>`, then `ui <slug> [look]` or `brand <slug>`.
- **Animated assets:** `python -I brand/fetch_anim.py search <words>`, then one of:
  - `motive <slug>` (CC0);
  - `assetpolish <pack>/<name>` (CC0);
  - `sketchvalley <slug>`;
  - `lottie <url>` (LottieFiles / Lottieflow);
  - `url <file> --license ...` (IconKing, Sveegees, Pulsar, SVG Repo, Openverse).
- `fetch_anim.py sources` lists every library with its licence. Every file is logged in `brand/animated/CREDITS.json`, and `fetch_anim.py credits` prints the caption credit lines (Pulsar and some SVG Repo / Openverse items need them).
- Carousels are static PNGs: animated SVGs render only their first frame, so prefer theSVG static icons and the code-drawn visuals. AssetPolish **stickers** (CC0) work as static decorations.
- Text over any icon or image still follows the contrast rule (4.5:1).
