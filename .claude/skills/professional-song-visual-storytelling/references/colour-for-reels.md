# Colour for reels

Default for anything meant for a social feed. Use a dark look only when the story needs it, and then only for one passage.

## What is known, and how well (checked 2026-12-25)
| Claim | Source | Strength |
|---|---|---|
| Reels are ranked on predicted reshares, watching to the end, likes, visits to the audio page | Instagram, about.instagram.com "Instagram ranking explained" (May 2023) | official |
| Low resolution, watermarks, borders, muted, mostly-text and reposted reels are recommended less | same page | official |
| Watch time, likes per reach, sends per reach are the top three | Mosseri, Jan 2025, via trade press | second-hand |
| Instagram ranks on colour or brightness | nobody; its pages say nothing about it | **not a ranking factor** |
| Lighter images got ~24 % more likes; blue beat red | Curalate, 8 M photos, 2013 | company data, old, photos, correlation |
| Colour richness works best in the **middle**, not at the maximum | NC State, 148 k images | peer-reviewed, small effect (~3 %) |
| Colourfulness goes with engagement in short video ads | J. Business Research 2025 (TikTok) | correlation |

So colour does not please the algorithm. It helps a person stop and keep watching, and that is what gets ranked. Never promise reach from a grade.

## Working targets (our own, from measuring our films and Raw/ references)
| | Day | Night | First version of dhaga-dhaga |
|---|---|---|---|
| Mean lightness (LAB L, 0-100) | 52-62 | 42-50 | 35, night 21-26 |
| Pixels darker than L 20 | < 8 % | < 12 % | 35 %, night ~60 % |
| Mean saturation (HSV) | 45-65 % | 55-70 % | 69 % |

Too dark is usually the fault, not too little saturation. Raise light first; push saturation last.

## How
1. **Moods** `MOODS.sunny` -> `candy` -> `festive`: turquoise day, pink sunset, luminous violet night. Each act has its own colour family, so the picture renews itself every few seconds.
2. **Hero colour against its opposite.** The object the story follows needs a sky that is not its own colour (red thread on turquoise, not on orange).
3. **Light surfaces:** pale rock, warm wood, painted house walls in 4-6 colours. Dark basalt and brown wood eat the frame.
4. **Fill light at the lens** (`PointLight`, about 2 by day, 5 at night) keeps faces readable.
5. `lift` 0.1-0.2 opens shadows, `vibrance` 0.2 colours only dull areas. Both are off unless returned from `frame()`.
6. **Word colours:** white, marigold, aqua on violet or pink; crimson, magenta on pale sky. Turn `material.fog` off for far words.
7. Night stays darker than day, or lamps stop glowing.

Check on a phone at half brightness.
