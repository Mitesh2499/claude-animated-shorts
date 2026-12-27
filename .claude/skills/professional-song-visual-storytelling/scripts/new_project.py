"""Make the folder for one song film. A film is only a folder with its own files; engine and packages stay in the skills repo (studio/film.mjs).
  py new_project.py C:/Projects/MusicVideo/<slug> --song <file> [--example] [--no-voxel] [--look neon-lyrics]
--example fills it with Lantern Road instead (its song is synthesised, no --song needed). --no-voxel: planning files only (external generators).
--look neon-lyrics: ONLY when the user asked for that look by name. Without it: voxel."""
import argparse, json, os, shutil, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument("dest"); ap.add_argument("--song"); ap.add_argument("--example", action="store_true"); ap.add_argument("--no-voxel", action="store_true"); ap.add_argument("--look", choices=["voxel", "neon-lyrics"], default="voxel"); a = ap.parse_args()
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); STUDIO = os.path.join(SK, "..", "..", "..", "studio", "film.mjs"); D = os.path.abspath(a.dest); EX = os.path.join(SK, "examples", "lantern-road")
if os.path.exists(D) and os.listdir(D): sys.exit(D + " is not empty")
if a.look != "voxel" and (a.example or a.no_voxel): sys.exit("--look goes with --song, not with --example or --no-voxel")
if not a.example and not (a.song and os.path.isfile(a.song)): sys.exit("--song <file> is required and must exist")
if not a.no_voxel: subprocess.run(["node", os.path.normpath(STUDIO), "new", a.look, D], check=True)
for d in ("song", "analysis", "docs", "out") + (("clips", "refs") if a.no_voxel else ()): os.makedirs(os.path.join(D, d), exist_ok=True)
if a.example:
    shutil.copytree(os.path.join(EX, "analysis"), os.path.join(D, "analysis"), dirs_exist_ok=True)
    for f in ("bible.json", "storyboard.json"): shutil.copy(os.path.join(EX, f), D)
    if not a.no_voxel: shutil.copy(os.path.join(EX, "film.ts"), os.path.join(D, "src", "film.ts"))
    wav = os.path.join(D, "song", "demo.wav"); subprocess.run([sys.executable, os.path.join(EX, "make_demo_song.py"), wav], check=True)
    p = os.path.join(D, "analysis", "song.json"); s = json.load(open(p, encoding="utf-8")); s["file"] = wav.replace("\\", "/"); json.dump(s, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
else:
    shutil.copy2(a.song, os.path.join(D, "song"))          # the original stays untouched where it is
    for f in ("bible.json", "storyboard.json"): shutil.copy(os.path.join(SK, "templates", f), D)
shutil.copy(os.path.join(SK, "templates", "visual_story.md"), os.path.join(D, "docs"))          # the only document written per film; the check lists stay in the skill's templates/
print("created", D)
