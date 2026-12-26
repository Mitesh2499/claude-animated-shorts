# py -3.10 new_project.py <pack.json> <new folder> [folder that already has Remotion 4 in node_modules]
import os, shutil, subprocess, sys
T = os.path.dirname(os.path.abspath(__file__)); pack, dst = sys.argv[1:3]; nm = sys.argv[3] if len(sys.argv) > 3 else r"C:\Projects\bitter-fruit"
if os.path.exists(os.path.join(dst, "pack.json")): sys.exit("this folder already has a project")
shutil.copytree(T, dst, dirs_exist_ok=True, ignore=shutil.ignore_patterns("node_modules", "out", "voice", "__pycache__", "*.wav", "new_project.py"))
shutil.copy(pack, os.path.join(dst, "pack.json")); subprocess.run(["cmd", "/c", "mklink", "/J", os.path.join(os.path.abspath(dst), "node_modules"), os.path.join(nm, "node_modules")], check=True)
print("next: cd", dst, "and bash scripts/make.sh")
