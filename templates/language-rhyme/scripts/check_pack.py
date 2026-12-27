# Is the language pack complete and really a rhyme?   py -3.10 scripts/check_pack.py [pack.json] [--online]
# FAIL stops the build, REVIEW is for your eyes. --online also asks edge-tts whether the two voices exist.
import json, os, re, sys, unicodedata
sys.stdout.reconfigure(encoding="utf8"); TPL = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ROOT = os.environ.get('FILM') or TPL   # FILM: the film folder, set by studio/film.mjs
args = [a for a in sys.argv[1:] if not a.startswith("--")]; P = json.load(open(args[0] if args else os.path.join(ROOT, "pack.json"), encoding="utf8")); F, R = [], []
src = open(os.path.join(TPL, "src/props.tsx"), encoding="utf8").read(); D = src[src.index("const D:"):src.index("export const PROPS")]
animals = re.findall(r"(\w+): \[\"#", open(os.path.join(TPL, "src/people.tsx"), encoding="utf8").read()); props = set(re.findall(r"^  (\w+): \(", D, re.M)) | set(animals)
sc = open(os.path.join(TPL, "src/scenes.tsx"), encoding="utf8").read(); gags = set(re.findall(r'if \(g === "(\w+)"\)', sc)); scenes = set(re.findall(r"(\w+): [A-Z]", sc[sc.index("const VS:"):sc.index("export const VERSE_SCENES")])) - {"VS"}
bare = lambda s: re.sub(r"[^\w]", "", "".join(c for c in s.lower() if unicodedata.category(c)[0] != "P" or c == "'")) if s.isascii() else "".join(c for c in s.lower() if unicodedata.category(c)[0] in "LM")
def prop(p, where):
    if p.startswith("emoji:"): R.append(f"{where}: '{p}' is an emoji stand-in; draw it in src/props.tsx for the final")
    elif p not in props: F.append(f"{where}: no drawing called '{p}' (have: {', '.join(sorted(props))})")
W = P["words"]
if len(W) != 8: F.append(f"needs exactly 8 words, has {len(W)}")
if len({w["t"].lower() for w in W}) != len(W): F.append("a word is used twice")
nat = P["nativeScript"]
for w in W:
    x = w["n"] if nat else w["t"]
    if not x: F.append(f"{w['en']}: native spelling missing")
    elif not bare(x).endswith(bare(P["rhyme"])): F.append(f"{w['en']} = {x} does not end in '{P['rhyme']}'")
    if len(w["t"]) > 10: R.append(f"{w['t']}: long word, only about 0.7 s to say it")
    prop(w["prop"], w["en"]); w["gag"] in gags or F.append(f"{w['en']}: no gag '{w['gag']}' (have: {', '.join(sorted(gags))})")
V = P["verse"]; used = set()
if len(V) != 8: F.append(f"the verse needs 8 half lines, has {len(V)}")
for i, v in enumerate(V):
    line = bare("".join(w[1] if nat else w[0] for w in v["words"])); full = " ".join(w[1] if nat else w[0] for w in v["words"])
    if "[" not in v["en"]: F.append(f"half line {i + 1}: mark the key word like [this]")
    if not 2 <= len(v["words"]) <= 4: F.append(f"half line {i + 1}: 2 to 4 cards, has {len(v['words'])}")
    if any(len(w) != 3 or not w[2] or (nat and not w[1]) for w in v["words"]): F.append(f"half line {i + 1}: every card is [spelling, native, meaning]")
    if not line.endswith(bare(P["rhyme"])): R.append(f"half line {i + 1} does not end on the rhyme: {full}")
    used |= {w["t"] for w in W if bare(w["n"] if nat else w["t"]) in line}
    prop(v["prop"], f"half line {i + 1}"); v["scene"] in scenes or F.append(f"half line {i + 1}: no scene '{v['scene']}' (have: {', '.join(sorted(scenes))})")
if len(used) < 6: F.append(f"the verse uses only {len(used)} of the 8 words (6 or more)")
elif len(used) < 8: R.append("not in the verse: " + ", ".join(w["t"] for w in W if w["t"] not in used))
for a in [P["cast"]["thief"], *P["cast"]["suspects"]]: a in animals or F.append(f"no animal '{a}' (have: {', '.join(animals)})")
if P["cast"]["thief"] not in P["cast"]["suspects"]: F.append("the thief must be one of the three suspects")
prop(P["treat"], "treat")
if "--online" in sys.argv:
    import asyncio, edge_tts; have = {v["ShortName"] for v in asyncio.run(edge_tts.list_voices())}
    for k in ("kid", "elder"): P["voice"][k] in have or F.append(f"no edge-tts voice {P['voice'][k]}")
R.append("a native speaker (or the user) must read the pack once: spelling, meaning, nothing rude in slang")
for x in F: print("FAIL  ", x)
for x in R: print("REVIEW", x)
print("PACK", "FAIL" if F else "OK", "-", P["lang"], "rhyme", P["rhyme"]); sys.exit(1 if F else 0)
