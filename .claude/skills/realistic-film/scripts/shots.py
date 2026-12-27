"""The shot list comes before the code.  py -3.10 shots.py <film folder>   checks shots.json, writes src/timeline.json and docs/shot_list.md
Every shot answers the director's five questions: where is the camera, what is the ONE brightest thing, what moves first and what follows, what do we hear, why does the shot exist."""
import json, os, sys
D = sys.argv[1] if len(sys.argv) > 1 else "."; S = json.load(open(os.path.join(D, "shots.json"), encoding="utf-8")); fps = S.get("fps", 30); fail, rev = [], []
def need(s, k): v = s.get(k); (fail.append(f"{s.get('id')}: '{k}' is empty") if not v or "TODO" in json.dumps(v, ensure_ascii=False) else None); return v
for k in ("title", "idea", "shots"): need(S, k)
scenes, f, md, seen = [], 0, [f"# {S.get('title')}\n\n> {S.get('idea')}\n"], []
for i, s in enumerate(S["shots"]):
    n = round(s.get("seconds", 0) * fps); need(s, "id"); need(s, "why"); need(s, "see"); cam, mv, snd = need(s, "camera") or {}, need(s, "motion") or [], need(s, "sound") or []; need(s, "brightest"); need(s, "light")
    for k in ("move", "size", "focus"): (fail.append(f"{s['id']}: camera.{k} is empty") if not cam.get(k) else None)
    if not 1.5 <= s.get("seconds", 0) <= 9: rev.append(f"{s['id']}: {s.get('seconds')} s is unusual for one shot (1.5-9)")
    if len(mv) < 2: rev.append(f"{s['id']}: only one thing moves; name what follows it (ms later)")
    if not any(m.get("after_ms") for m in mv): rev.append(f"{s['id']}: everything moves at once; give followers an 'after_ms'")
    if cam.get("size") in seen[-1:]: rev.append(f"{s['id']}: same shot size as the one before ({cam.get('size')})")
    seen.append(cam.get("size"))
    for q in s.get("cues", []): (fail.append(f"{s['id']}: cue '{q['cue']}' at {q['at']} s is outside the shot") if not 0 <= q["at"] <= s["seconds"] else None)
    for a in snd: (fail.append(f"{s['id']}: sound '{a.get('what')}' starts after the shot") if a.get("at", 0) > s["seconds"] else None)
    t = s.get("text"); (rev.append(f"{s['id']}: text is long ({len(t)} letters)") if t and len(t) > 46 else None)
    scenes.append({"id": s["id"], "from": f, "to": f + n, "sync": [{"cue": q["cue"], "f": f + round(q["at"] * fps)} for q in s.get("cues", [])], **({"text": t} if t else {}), **{k: s[k] for k in ("title", "tags", "head") if s.get(k)}}); f += n
    md.append(f"## {i + 1}. {s['id']}: {s.get('see')} ({s.get('seconds')} s)\n- **Why:** {s.get('why')}\n- **Camera:** {cam.get('size')}, {cam.get('move')}, focus on {cam.get('focus')}\n- **Light:** {s.get('light')}. Brightest: {s.get('brightest')}\n- **Moves:** " + "; ".join(f"{m['what']}" + (f" (+{m['after_ms']} ms)" if m.get("after_ms") else "") for m in mv) + "\n- **Sound:** " + "; ".join(f"{a['what']} at {a.get('at', 0)} s" for a in snd) + "\n")
if len(S["shots"]) > 1 and len(set(seen)) < 2: rev.append("all shots have the same size: a film needs wide, medium and close")
for x in rev: print("REVIEW", x)
for x in fail: print("FAIL  ", x)
if fail: sys.exit(1)
os.makedirs(os.path.join(D, "src"), exist_ok=True); os.makedirs(os.path.join(D, "docs"), exist_ok=True); n = f // (fps // 2) + 2
json.dump({"fps": fps, "frames": f, "aspect": S.get("aspect", "9:16"), "scenes": scenes, "words": [], "beats": [0, 0.5], "energy": {"hz": 2, "values": [0.5] * n}}, open(os.path.join(D, "src", "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
open(os.path.join(D, "docs", "shot_list.md"), "w", encoding="utf-8").write("\n".join(md)); print(f"PASS: {len(scenes)} shots, {f} frames, {f / fps:.1f} s")
