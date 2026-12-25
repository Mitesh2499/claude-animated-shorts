"""Storyboard tools (stdlib only). One file, storyboard.json, drives prompts, render, assembly and QA.
  py storyboard.py prompts  <project>   compile the image / video / negative prompt of every scene + prompts.md
  py storyboard.py check    <project>   validate against analysis/song.json; exit 1 on FAIL
  py storyboard.py timeline <project>   write timeline.md (human edit list) and voxel src/timeline.json
<project> holds analysis/song.json, bible.json, storyboard.json (see the skill's templates/)."""
import json, os, re, statistics as st, sys

REQ = ["id", "t0", "t1", "section", "music_event", "story_purpose", "characters", "action", "environment", "foreground", "background", "camera", "lighting", "animation", "transition_out"]
CAM = ["shot", "angle", "start_frame", "move", "end_frame"]
ASPECT = {"9:16": [1080, 1920], "1:1": [1080, 1080], "16:9": [1920, 1080], "4:5": [1080, 1350]}      # same table as src/engine/clock.ts
TRANS = {"continuous", "match", "cut", "dissolve", "fade", "end"}


def load(p):
    rd = lambda *n: json.load(open(os.path.join(p, *n), encoding="utf-8")); return rd("analysis", "song.json"), rd("bible.json"), rd("storyboard.json")


def cast(sc, bible):
    """character text is pasted verbatim from the bible, so it cannot drift between scenes"""
    out = []
    for c in sc.get("characters") or []:
        b = bible["characters"][c["id"]]; o = b["outfits"][c.get("outfit", "default")]
        out.append((b["name"], f"{b['name']}: {b['face']}; {b['hair']}; {b['proportions']}; wearing {o}; {b.get('accessories') or 'no accessories'}. Expression: {c['expression']}."))
    return out


def prompts(p):
    song, bible, sb = load(p); style = bible["style"]; S = sb["scenes"]; md = [f"# Generation prompts: {song['title']}", "", "Compiled by storyboard.py from bible.json + storyboard.json. Edit those and recompile; never edit this file.", ""]
    for i, s in enumerate(S):
        loc = bible["locations"][s["environment"]["location"]]; c = cast(s, bible); cam = s["camera"]; prev = S[i - 1] if i else None; nxt = S[i + 1] if i + 1 < len(S) else None
        motifs = [f"{m}: {bible['motifs'][m]}" for m in s.get("motifs", [])]; pal = bible["palettes"][s["lighting"]["palette"]]; ref = [bible["characters"][x["id"]].get("reference_image") for x in s["characters"]] + [loc.get("reference_image")]
        cont = (f"Continues from {prev['id']}, which ends on: {prev['camera']['end_frame']}. " if prev else "Opening image of the film. ") + (f"Must lead into {nxt['id']}, which opens on: {nxt['camera']['start_frame']}." if nxt else "Final image of the film.")
        s["image_prompt"] = " ".join([style["image_prefix"].rstrip(".") + ".", f"{cam['shot']}, {cam['angle']}. {cam['start_frame']}.", "Characters: " + " ".join(t for _, t in c) if c else "No characters in frame.", f"Action: {s['action']}.",
            f"Setting: {loc['description']}. {s['environment']['detail']}.", f"Foreground: {s['foreground']}. Background: {s['background']}.", ("Recurring objects: " + "; ".join(motifs) + ".") if motifs else "",
            f"Lighting: {s['lighting']['description']}. Palette: {pal}.", f"Rendering: {style['rendering']}.", f"Mood: {s['lighting']['mood']}.", f"Continuity: {cont}", f"Aspect ratio {sb['format']['aspect']}."]).replace("  ", " ").replace("..", ".")
        ends = "; ".join(f"at {v['t'] - s['t0']:.2f}s {v['do']}" for v in s.get("sync", []))
        s["video_prompt"] = " ".join([f"Start frame: {cam['start_frame']}.", f"Subject motion: {s['action']}.", f"Environment motion (subtle, looping): {s['animation']}.", f"Camera: {cam['move']}, one steady move, no zoom pumping.",
            f"Motion direction: {cam.get('direction', 'as described by the camera move')}.", f"End frame: {cam['end_frame']}.", f"Duration: {s['t1'] - s['t0']:.2f}s at {sb['format']['fps']} fps.", (f"Sync: {ends}." if ends else f"Sync: {s['music_event']}."),
            "Continuity: " + cont, "Keep unchanged throughout: " + ("; ".join(n for n, _ in c) + " exactly as in the start frame (face, hair, outfit, proportions); " if c else "") + style["motion_rules"] + "."]).replace("..", ".")
        s["negative_prompt"] = ", ".join([style["negative"]] + ([s["avoid"]] if s.get("avoid") else [])); s["reference_images"] = [r for r in ref if r]
        md += [f"## {s['id']} ({s['t0']:.2f}-{s['t1']:.2f} s)", "", "**Image**", "", s["image_prompt"], "", "**Video**", "", s["video_prompt"], "", "**Negative**", "", s["negative_prompt"], "", "**References:** " + (", ".join(s["reference_images"]) or "none yet: make the character and location sheets first"), ""]
    json.dump(sb, open(os.path.join(p, "storyboard.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1); open(os.path.join(p, "prompts.md"), "w", encoding="utf-8").write("\n".join(md)); print(f"compiled {len(S)} scenes -> prompts.md")


def check(p):
    song, bible, sb = load(p); S = sb["scenes"]; F, R = [], []; fps = sb["format"]["fps"]; dur = song["duration"]; tol = 1 / fps
    beats, downs = song["beats"], song["downbeats"]; near = lambda t, a: min((abs(t - b) for b in a), default=9)
    phr = [x["t0"] for x in song["sections"]] + [e["t"] for e in song["events"] if e["type"] in ("lift", "drop-out", "pause")] + [x["t0"] for x in song["lyrics"]["lines"]] + [x["t1"] for x in song["lyrics"]["lines"]]
    heard = " ".join(re.sub(r"[^\w\s]", "", w["w"].lower()) for w in song["lyrics"]["words"]); ids = [s.get("id") for s in S]
    if len(set(ids)) != len(ids): F.append("duplicate scene ids")
    if abs(S[0]["t0"]) > 1e-6: F.append(f"first scene starts at {S[0]['t0']}, not 0")
    if abs(S[-1]["t1"] - dur) > tol: F.append(f"last scene ends at {S[-1]['t1']}, song is {dur:.3f}")
    todo = [k for k in ("bible.json", "storyboard.json") if 'TODO' in open(os.path.join(p, k), encoding="utf-8").read()]
    F += [f"{k} still contains TODO" for k in todo]
    if sb["format"]["aspect"] not in ASPECT or ASPECT[sb["format"]["aspect"]] != sb["format"]["size"]: F.append(f"format: aspect {sb['format']['aspect']} needs size {ASPECT.get(sb['format']['aspect'], 'one of ' + ', '.join(ASPECT))}")
    for n, x in [*bible["characters"].items(), *bible["locations"].items()]:
        f = x.get("reference_image")
        if f and not os.path.exists(os.path.join(p, f)): F.append(f"bible {n}: reference image {f} does not exist (make it, or set null)")
    for s in song["sections"]:
        if not s.get("role") or not s.get("emotion"): R.append(f"song.json {s['id']}: role/emotion not filled in")
    for i, s in enumerate(S):
        n = s.get("id", f"#{i}")
        for k in REQ:
            if s.get(k) in (None, "") or (k not in ("characters",) and s.get(k) == []): F.append(f"{n}: missing {k}")
        if any(k not in s for k in REQ): continue
        F += [f"{n}: camera.{k} missing" for k in CAM if not s["camera"].get(k)]
        for k in ("image_prompt", "video_prompt", "negative_prompt"):
            if not s.get(k): F.append(f"{n}: {k} not compiled (run `prompts`)")
        if s["t1"] <= s["t0"]: F.append(f"{n}: zero or negative length")
        if i and abs(s["t0"] - S[i - 1]["t1"]) > 1e-3: F.append(f"{n}: gap/overlap with {ids[i-1]} ({s['t0'] - S[i-1]['t1']:+.3f} s)")
        if s["section"] not in [x["id"] for x in song["sections"]]: F.append(f"{n}: section {s['section']} is not in song.json")
        if s["environment"].get("location") not in bible["locations"]: F.append(f"{n}: unknown location {s['environment'].get('location')}")
        if s["lighting"].get("palette") not in bible["palettes"]: F.append(f"{n}: unknown palette {s['lighting'].get('palette')}")
        F += [f"{n}: motif '{m}' is not in the bible" for m in s.get("motifs", []) if m not in bible["motifs"]]
        for c in s["characters"]:
            b = bible["characters"].get(c.get("id"))
            if not b: F.append(f"{n}: unknown character {c.get('id')}")
            elif c.get("outfit", "default") not in b["outfits"]: F.append(f"{n}: {c['id']} has no outfit '{c['outfit']}'")
            elif not c.get("expression"): F.append(f"{n}: {c['id']} has no expression")
        tr = s["transition_out"].get("type")
        if tr not in TRANS: F.append(f"{n}: transition type '{tr}' (use {', '.join(sorted(TRANS))})")
        if (tr == "end") != (i == len(S) - 1): F.append(f"{n}: 'end' belongs on the last scene only")
        if s.get("lyric"):
            q = re.sub(r"[^\w\s]", "", s["lyric"].lower()).split()
            if " ".join(q) not in heard: F.append(f"{n}: lyric is not in song.json; do not invent lyrics")
        for v in s.get("sync", []):
            if not s["t0"] - tol <= v["t"] <= s["t1"] + tol: F.append(f"{n}: sync point {v['t']} is outside the scene")
            elif near(v["t"], beats + phr + [e["t"] for e in song["events"]]) > 2.5 / fps and not v.get("off_beat_reason"): R.append(f"{n}: sync point {v['t']} is on no beat, word or event")
        if i and near(s["t0"], downs) > 2.5 / fps and near(s["t0"], phr) > 2.5 / fps and not s.get("off_beat_reason"):
            R.append(f"{n}: starts {near(s['t0'], downs):.2f} s from a downbeat and on no phrase edge (retime or give off_beat_reason)")
    new = sorted([(s["t0"], "place") for i, s in enumerate(S) if i] + [(v["t"], v["new"]) for s in S for v in s.get("sync", []) if v.get("new")])
    if not any(v.get("new") for s in S for v in s.get("sync", [])): R.append("no sync point says what is `new`: a reel needs something new every 3 s (references/keep-watching.md)")
    else:
        for kinds, lim, what in ((None, 3, "nothing new"), (("place", "view"), 6, "no new place or view")):
            ts = [0] + [t for t, k in new if not kinds or k in kinds] + [dur]
            for a, b in zip(ts, ts[1:]):
                if b - a > lim + tol and not any(s.get("hold_reason") and s["t0"] < b and s["t1"] > a for s in S): R.append(f"{what} from {a:.1f} to {b:.1f} s (add an idea, or hold_reason on the scene)")
        if new[0][0] > 1 + tol: R.append(f"the first new thing comes at {new[0][0]:.1f} s: open with movement inside the first second")
        if new[-1][0] < dur * 0.85: R.append("nothing new in the last 15 %: keep one surprise for the end")
        bad = sorted({k for _, k in new} - {"place", "view", "thing", "action", "word-form", "light"})
        if bad: F.append(f"unknown `new` value: {', '.join(bad)}")
    L = [s["t1"] - s["t0"] for s in S]
    if len(L) > 3 and st.pstdev(L) / st.mean(L) < 0.15: R.append("scene lengths are nearly uniform: let the music set the pacing")
    cuts = [s["t1"] for s in S[:-1] if s["transition_out"].get("type") == "cut"]
    for t in cuts:
        if sum(t <= u < t + 10 for u in cuts) > 5: R.append(f"more than 5 hard cuts in the 10 s from {t:.1f} s"); break
    if S[-1].get("section") != song["sections"][-1]["id"]: F.append("the last scene does not cover the last section")
    use = {}
    for s in S:
        for m in s.get("motifs", []): use.setdefault(m, []).append(s["id"])
    R += [f"motif '{m}' appears once: plant it and pay it off, or drop it" for m, v in use.items() if len(v) == 1]
    if not any(s.get("callback_to") for s in S): R.append("no scene has callback_to: add at least one visual callback")
    F += [f"{s['id']}: callback_to {s['callback_to']} is not an earlier scene" for s in S if s.get("callback_to") and s["callback_to"] not in ids[: ids.index(s["id"])]]
    for x in F: print("FAIL  ", x)
    for x in R: print("REVIEW", x)
    print(f"{'FAIL' if F else 'PASS'}: {len(S)} scenes, {dur:.2f} s, lengths {min(L):.1f}-{max(L):.1f} s, {len(cuts)} hard cuts, {len(R)} to review"); return 1 if F else 0


def timeline(p):
    song, bible, sb = load(p); fps = sb["format"]["fps"]; md = [f"# Edit timeline: {song['title']}", "", f"{song['duration']:.3f} s, {round(song['duration'] * fps)} frames at {fps} fps", "", "| Scene | In | Out | Frames | Section | Music event | Sync points | Out transition |", "|---|---|---|---|---|---|---|---|"]
    fr = lambda t: round(t * fps); T = []
    for s in sb["scenes"]:
        md.append(f"| {s['id']} | {s['t0']:.2f} | {s['t1']:.2f} | {fr(s['t0'])}-{fr(s['t1']) - 1} | {s['section']} | {s['music_event']} | " + "; ".join(f"{v['t']:.2f} {v['do']}" for v in s.get("sync", [])) + f" | {s['transition_out']['type']}: {s['transition_out'].get('how', '')} |")
        T.append({"id": s["id"], "from": fr(s["t0"]), "to": fr(s["t1"]), "set": s.get("set"), "transition": s["transition_out"]["type"], "sync": [{**v, "f": fr(v["t"])} for v in s.get("sync", [])]})
    open(os.path.join(p, "timeline.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
    if os.path.isdir(os.path.join(p, "src")):
        json.dump({"fps": fps, "frames": round(song["duration"] * fps), "aspect": sb["format"]["aspect"], "beats": song["beats"], "downbeats": song["downbeats"], "energy": song["energy_curve"], "words": song["lyrics"]["words"], "scenes": T},
                  open(os.path.join(p, "src", "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print("timeline.md" + (" + src/timeline.json" if os.path.isdir(os.path.join(p, "src")) else ""))


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("prompts", "check", "timeline"): sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8"); sys.exit({"prompts": prompts, "check": check, "timeline": timeline}[sys.argv[1]](sys.argv[2]) or 0)
