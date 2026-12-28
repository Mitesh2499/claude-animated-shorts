"""Shot list -> clock.  py -3.10 plan.py <film folder>   checks shots.json, writes src/timeline.json and docs/shot_list.md
shots: id, to (second where the shot ends), size (wide|two|medium|close|cutaway), see, why, cues {name: second}. lines: [from, to, who, words]."""
import json, os, sys
D = sys.argv[1]; S = json.load(open(os.path.join(D, "shots.json"), encoding="utf-8")); fps = S.get("fps", 30); N = S["frames"]; fail, rev, sc, a, size = [], [], [], 0, None; md = [f"# {S['title']}\n\n> {S['idea']}\n"]
for i, s in enumerate(S["shots"]):
    b = N if i == len(S["shots"]) - 1 else round(s["to"] * fps); L = (b - a) / fps
    for k in ("id", "size", "see", "why"): (fail.append(f"shot {i + 1}: '{k}' is empty") if not s.get(k) else None)
    if L < 0.7: fail.append(f"{s['id']}: {L:.1f} s is too short to read")
    if L > 4.2: rev.append(f"{s['id']}: {L:.1f} s in one shot: give it a second thing to look at")
    if s["size"] == size and size != "cutaway": rev.append(f"{s['id']}: same size as the shot before ({size})")
    for q, t in s.get("cues", {}).items(): (fail.append(f"{s['id']}: cue {q} at {t} is outside {a / fps:.2f}-{b / fps:.2f}") if not a / fps <= t <= b / fps else None)
    for l in S["lines"]:
        if l[0] + 0.35 < b / fps < l[1] - 0.35: rev.append(f"{s['id']}: the cut at {b / fps:.2f} is inside a line ({l[0]}-{l[1]} {l[2]}): fine for a cutaway, bad for a talking face")
    sc.append({"id": s["id"], "from": a, "to": b, "sync": [{"cue": q, "f": round(t * fps)} for q, t in s.get("cues", {}).items()]}); md.append(f"{i + 1}. **{s['id']}** {a / fps:.2f}-{b / fps:.2f} s, {s['size']}: {s['see']}  \n   *{s['why']}*"); a, size = b, s["size"]
for r in rev: print("REVIEW", r)
for r in fail: print("FAIL  ", r)
if fail: sys.exit(1)
os.makedirs(os.path.join(D, "docs"), exist_ok=True); json.dump({"fps": fps, "frames": N, "aspect": "9:16", "scenes": sc}, open(os.path.join(D, "src", "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1); open(os.path.join(D, "docs", "shot_list.md"), "w", encoding="utf-8").write("\n".join(md) + "\n"); print(f"PASS: {len(sc)} shots, {N / fps:.2f} s, average {N / fps / len(sc):.1f} s")
