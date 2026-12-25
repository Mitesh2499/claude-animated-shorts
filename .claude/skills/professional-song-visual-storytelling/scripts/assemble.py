"""Picture + the ORIGINAL song -> final mp4. The song is never re-mixed, normalised, trimmed or sped up.
  py assemble.py <project> --video out/picture.mp4        voxel route: one silent render
  py assemble.py <project> --video "out/part_*.mp4"       parts rendered with --range, joined losslessly in name order
  py assemble.py <project> --clips clips                  generator route: clips/<scene_id>.mp4, conformed to the storyboard
AAC sources are stream-copied; anything else is encoded once to AAC 320k at unity gain (mp4 players do not all take mp3/flac/pcm)."""
import argparse, glob, json, os, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument("project"); ap.add_argument("--video"); ap.add_argument("--clips"); ap.add_argument("--out", default="out/final.mp4"); a = ap.parse_args()
P = lambda *x: os.path.join(a.project, *x); song = json.load(open(P("analysis", "song.json"), encoding="utf-8")); sb = json.load(open(P("storyboard.json"), encoding="utf-8")); fps = sb["format"]["fps"]; W, H = sb["format"]["size"]
run = lambda c: subprocess.run(c, check=True); probe = lambda f, s, e: subprocess.run(["ffprobe", "-v", "error", "-select_streams", s, "-show_entries", e, "-of", "csv=p=0", f], capture_output=True, text=True, check=True).stdout.strip().strip(",")
os.makedirs(os.path.dirname(P(a.out)) or ".", exist_ok=True); frames = round(song["duration"] * fps); X = {"dissolve": "fade", "fade": "fadeblack"}
if bool(a.video) == bool(a.clips): sys.exit("give exactly one of --video / --clips")
pic = P(a.video) if a.video else P("out", "picture.mp4")
if a.video and "*" in a.video:
    parts = sorted(glob.glob(P(a.video)))
    if not parts: sys.exit("no parts match " + a.video)
    lst = P("out", "parts.txt"); open(lst, "w", encoding="utf-8").write("".join(f"file '{os.path.abspath(f)}'\n" for f in parts).replace("\\", "/")); pic = P("out", "picture.mp4"); run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", pic]); print(f"joined {len(parts)} parts")
if a.clips:
    S = sb["scenes"]; inp, flt = [], []; ov = []
    for i, s in enumerate(S):       # a transition of d frames is centred on the scene border: both clips carry d/2 extra frames
        d = round(s["transition_out"].get("seconds", 0.5) * fps / 2) * 2 if s["transition_out"]["type"] in X else 0; ov.append(d)
    for i, s in enumerate(S):
        f = P(a.clips, s["id"] + ".mp4")
        if not os.path.exists(f): sys.exit("missing clip " + f)
        need = round(s["t1"] * fps) - round(s["t0"] * fps) + ov[i] // 2 + (ov[i - 1] // 2 if i else 0); have = float(probe(f, "v:0", "stream=duration") or 0) * fps
        if have < need * 0.8: sys.exit(f"{s['id']}: clip has {have:.0f} frames, scene needs {need}. Regenerate longer; do not freeze or loop it.")
        k = max(1.0, need / have); print(f"{s['id']}: {need} frames" + (f", slowed x{k:.2f}" if k > 1.001 else "")); inp += ["-i", f]
        # neighbour scaling keeps block edges crisp when a pixel-art clip is smaller than the frame
        sc = "neighbor" if sb.get("style", "").startswith("voxel") or "pixel" in sb.get("style", "") else "lanczos"
        flt.append(f"[{i}:v]setpts=(PTS-STARTPTS)*{k:.6f},fps={fps},scale={W}:{H}:force_original_aspect_ratio=increase:flags={sc},crop={W}:{H},setsar=1,format=yuv420p,tpad=stop_mode=clone:stop=3,trim=end_frame={need},setpts=PTS-STARTPTS,settb=1/{fps}[c{i}]")
    cur, n = "c0", round(S[0]["t1"] * fps) + ov[0] // 2
    for i in range(1, len(S)):
        ln = round(S[i]["t1"] * fps) - round(S[i]["t0"] * fps) + ov[i] // 2 + ov[i - 1] // 2; d = ov[i - 1]
        flt.append(f"[{cur}][c{i}]" + (f"xfade=transition={X[S[i-1]['transition_out']['type']]}:duration={d/fps:.6f}:offset={(n-d)/fps:.6f}" if d else "concat=n=2:v=1:a=0") + f",settb=1/{fps},fps={fps}[j{i}]"); cur = f"j{i}"; n += ln - d
    run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(flt), "-map", f"[{cur}]", "-frames:v", str(frames), "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", pic])
got = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", pic], capture_output=True, text=True, check=True).stdout.strip().strip(","))
if abs(got - frames) > 1: sys.exit(f"picture has {got} frames, song needs {frames}: fix the picture, never the song")
codec = probe(song["file"], "a:0", "stream=codec_name"); au = ["-c:a", "copy"] if codec == "aac" else ["-c:a", "aac", "-b:a", "320k"]
run(["ffmpeg", "-v", "error", "-y", "-i", pic, "-i", song["file"], "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", *au, "-map_metadata", "-1", "-movflags", "+faststart", P(a.out)]); print(f"{P(a.out)}: {got} frames, song {'copied bit for bit' if codec == 'aac' else codec + ' -> AAC 320k, unity gain'}")
