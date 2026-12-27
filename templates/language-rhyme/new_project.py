# py -3.10 new_project.py <pack.json> <folder>      a reel is a folder with pack.json only; engine and packages stay in the skills repo
import os, shutil, subprocess, sys
S = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "studio", "film.mjs")); pack, dst = sys.argv[1:3]
if os.path.exists(os.path.join(dst, "pack.json")): sys.exit("this folder already has a reel")
subprocess.run(["node", S, "new", "language-rhyme", dst], check=True); shutil.copy(pack, os.path.join(dst, "pack.json"))
print(f'next: node "{S}" run "{dst}" scripts/make.sh')
