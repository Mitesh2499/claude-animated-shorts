"""Create a project folder for one song.
  py new_project.py C:/Projects/MusicVideo/<slug> --song <file> [--example] [--no-voxel]
Copies the voxel render project + blank bible/storyboard, links node_modules from an existing Remotion 4.0.250 project (nothing is downloaded).
--example fills it with Lantern Road instead (its song is synthesised, no --song needed). --no-voxel: planning files only (external generators)."""
import argparse, json, os, shutil, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument("dest"); ap.add_argument("--song"); ap.add_argument("--example", action="store_true"); ap.add_argument("--no-voxel", action="store_true"); ap.add_argument("--modules", default="C:/Projects/bitter-fruit/node_modules"); a = ap.parse_args()
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.abspath(a.dest); EX = os.path.join(SK, "examples", "lantern-road")
if os.path.exists(D) and os.listdir(D): sys.exit(D + " is not empty")
if not a.example and not (a.song and os.path.isfile(a.song)): sys.exit("--song <file> is required and must exist")
os.makedirs(D, exist_ok=True)
if not a.no_voxel:
    if not os.path.isdir(os.path.join(a.modules, "three")): sys.exit("no three.js in " + a.modules + " (pass --modules <a Remotion project's node_modules>)")
    shutil.copytree(os.path.join(SK, "templates", "voxel-project"), D, dirs_exist_ok=True)
    subprocess.run(["cmd", "/c", "mklink", "/J", os.path.join(D, "node_modules"), os.path.abspath(a.modules)], check=True, stdout=subprocess.DEVNULL)
for d in ("song", "refs", "clips", "out", "analysis"): os.makedirs(os.path.join(D, d), exist_ok=True)
if a.example:
    shutil.copytree(os.path.join(EX, "analysis"), os.path.join(D, "analysis"), dirs_exist_ok=True)
    for f in ("bible.json", "storyboard.json"): shutil.copy(os.path.join(EX, f), D)
    if not a.no_voxel: shutil.copy(os.path.join(EX, "film.ts"), os.path.join(D, "src", "film.ts"))
    wav = os.path.join(D, "song", "demo.wav"); subprocess.run([sys.executable, os.path.join(EX, "make_demo_song.py"), wav], check=True)
    p = os.path.join(D, "analysis", "song.json"); s = json.load(open(p, encoding="utf-8")); s["file"] = wav.replace("\\", "/"); json.dump(s, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
else:
    shutil.copy2(a.song, os.path.join(D, "song"))          # the original stays untouched where it is
    for f in ("bible.json", "storyboard.json"): shutil.copy(os.path.join(SK, "templates", f), D)
for f in os.listdir(os.path.join(SK, "templates")):
    if f.endswith(".md"): os.makedirs(os.path.join(D, "docs"), exist_ok=True); shutil.copy(os.path.join(SK, "templates", f), os.path.join(D, "docs"))
print("created", D)
