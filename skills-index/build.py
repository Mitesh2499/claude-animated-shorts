# Builds index.html (repo root) = every skill, its look, its use cases and its sample prompts on one page.
#   py -3.10 skills-index/build.py            after adding or changing a skill, or finishing a good video
# Text lives in skills-index/skills.json, the page in skills-index/page.html (it draws itself from the data put in here).
# Nothing we build can go missing: a skill folder that is not in the JSON still gets a plain card, and finished work that is
# not on the page is printed as CHECK. Pictures are cut from the example videos into skills-index/thumbs/.
import datetime, glob, hashlib, json, os, re, subprocess, sys
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding="utf8")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); TH = os.path.join(HERE, "thumbs"); os.makedirs(TH, exist_ok=True)
D = json.load(open(os.path.join(HERE, "skills.json"), encoding="utf8")); warn, keep = [], set()
have = {os.path.basename(os.path.dirname(p)): p for p in glob.glob(os.path.join(ROOT, ".claude/skills/*/SKILL.md"))}
for s in D["skills"]:
    if s["id"] not in have: warn.append(f"{s['id']} is in skills.json but has no skill folder")
for k in sorted(set(have) - {s["id"] for s in D["skills"]}):
    t = open(have[k], encoding="utf8").read(); m = re.search(r"^description:\s*(?:[>|]-?\s*)?(.+?)(?=^\w[\w-]*:|^---)", t, re.S | re.M); d = re.sub(r"\s+", " ", m.group(1)).strip(" '\"") if m else ""
    D["skills"].append({"id": k, "group": "video", "name": k.replace("-", " ").capitalize(), "status": "in development", "makes": re.split(r"(?<=[.!?])\s", d)[0][:240], "facts": [], "give": "", "prompts": [f"Use the {k} skill. [say what you want]"], "examples": []})
    warn.append(f"{k}: no entry in skills.json yet, made a plain card. Add a name, prompts, uses, goals/gets/starts and examples")

def cut(p, t):
    """one picture of a video at t seconds (None past the end); ffmpeg seeks, so a big file costs a second, not minutes"""
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-threads", "2", "-ss", f"{t:.2f}", "-i", p, "-frames:v", "1", "-vf", "scale=-2:480", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True)
    return cv2.imdecode(np.frombuffer(r.stdout, np.uint8), cv2.IMREAD_COLOR) if r.stdout else None
def thumb(path, t=None, auto=False):
    """small jpg of a picture, or of a video at t seconds -> (web path, width / height). auto = also try a little later and keep the
    picture with the most detail, so a cover is never a fade or an empty stage"""
    p = os.path.normpath(os.path.join(ROOT, path)); st = os.stat(p); n = hashlib.md5(f"{path}|{t}|{st.st_size}|{int(st.st_mtime)}{'|best' if auto else ''}".encode()).hexdigest()[:12] + ".jpg"; keep.add(n); o = os.path.join(TH, n)
    if not os.path.exists(o):
        if t is None: im = cv2.imread(p); im = cv2.resize(im, (round(im.shape[1] * 480 / im.shape[0]), 480), interpolation=cv2.INTER_AREA)
        else:
            c = [x for x in (cut(p, t + d) for d in ((0, 1.3, 2.6) if auto else (0,))) if x is not None]
            if not c: raise RuntimeError(f"no picture at {t} s in {path}")
            im = max(c, key=lambda x: cv2.Laplacian(cv2.GaussianBlur(cv2.cvtColor(x, cv2.COLOR_BGR2GRAY), (3, 3), 0), cv2.CV_64F).var())
        cv2.imwrite(o, im, [cv2.IMWRITE_JPEG_QUALITY, 82])
    im = cv2.imread(o); return "skills-index/thumbs/" + n, round(im.shape[1] / im.shape[0], 3)
def length(p):
    c = cv2.VideoCapture(p); f = c.get(cv2.CAP_PROP_FPS); return round(c.get(cv2.CAP_PROP_FRAME_COUNT) / f, 1) if f else 0
def work(e, owner):
    """one finished video or set of slides, with its pictures; None when its file is not there"""
    fs = sorted(glob.glob(os.path.join(ROOT, e["glob"]))) if "glob" in e else [os.path.join(ROOT, e["file"])]
    if not fs or not all(os.path.exists(f) for f in fs): warn.append(f"{owner}: example not found: {e.get('file') or e.get('glob')}"); return None
    rel = [os.path.relpath(f, ROOT).replace("\\", "/") for f in fs]; vid = rel[0].endswith(".mp4")
    w = {"title": e["title"], **({"v": e["v"]} if "v" in e else {}), "video": vid, "date": datetime.date.fromtimestamp(max(os.path.getmtime(f) for f in fs)).isoformat()}
    if vid:
        w["len"] = length(fs[0]); ts = e.get("t") or [round(w["len"] * q, 1) for q in (.06, .34, .6, .82)]
        
        with ThreadPoolExecutor(3) as ex: w["shots"] = [[*r, rel[0], t] for r, t in zip(ex.map(lambda t: thumb(rel[0], t, not e.get("t")), ts), ts)]
    else: w["shots"] = [[*thumb(r), r, 0] for r in rel]
    return w
def added(k):
    """day the skill came into the repo (git), or today for one that is not committed yet"""
    r = subprocess.run(["git", "-C", ROOT, "log", "--diff-filter=A", "--format=%as", "--", f".claude/skills/{k}/SKILL.md"], capture_output=True, text=True).stdout.split()
    return r[-1] if r else datetime.date.today().isoformat()
for s in D["skills"]:
    s["works"] = [w for w in (work(e, s["id"]) for e in s.pop("examples", [])) if w]; s["added"] = added(s["id"])
    for k in ("goals", "gets", "starts", "uses", "next", "prompts"): s.setdefault(k, [])
    V = s.get("versions", [])      # a skill with several looks: each one has id, name, note, prompts (and a sample when there is no example); every example says which look it is ("v")
    for w in s["works"]:
        if V and w.get("v") not in [v["id"] for v in V]: warn.append(f"{s['id']}: example '{w['title']}' has no known version in \"v\"")
    if not V and not s["prompts"]: warn.append(f"{s['id']}: no prompt")
    if not s["works"] and "sample" not in s and not any("sample" in v for v in V): warn.append(f"{s['id']}: no example and no written sample")
    if not s["uses"]: warn.append(f"{s['id']}: no use cases")
    for a, b in (("goals", "goals"), ("gets", "gets"), ("starts", "starts")):
        for x in s[a]:
            if x not in [g[0] for g in D[b]]: warn.append(f"{s['id']}: unknown {a} tag '{x}'")
    for n in s["next"]:
        if n not in have: warn.append(f"{s['id']}: 'next' names a skill that does not exist: {n}")
D["other"] = [w for w in (work(e, "other") for e in D.get("other", [])) if w]

# finished work that is not on the page
src = json.load(open(os.path.join(HERE, "skills.json"), encoding="utf8")); shown = [e.get("file") or e.get("glob") for s in src["skills"] for e in s["examples"]] + [e["file"] for e in src.get("other", [])] + list(src.get("not_shown", {}))
shown = [os.path.normpath(x) for x in shown]
for pat in ("stories/*", "../Reel/*", "../Carousel/*", "../MusicVideo/*/*"):
    for p in glob.glob(os.path.join(ROOT, pat)):
        r = os.path.normpath(os.path.relpath(p, ROOT)); done = [f for f in glob.glob(os.path.join(p, "*.mp4")) + glob.glob(os.path.join(p, "out", "*.mp4")) + glob.glob(os.path.join(p, "out", "0*.png")) if not re.search(r"silent|preview|picture|draft|no_audio", f)]
        if done and not any(x.startswith(r + os.sep) or x == r or (("*" in x) and x.split("*")[0] and r.startswith(x.split("*")[0])) for x in shown): warn.append(f"finished work is not on the page: {r}")

data = json.dumps({k: D[k] for k in ("groups", "goals", "gets", "starts", "skills", "other")}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
page = open(os.path.join(HERE, "page.html"), encoding="utf8").read().replace("{{DATA}}", data).replace("{{N}}", str(len(D["skills"])))
open(os.path.join(ROOT, "index.html"), "w", encoding="utf8", newline="\n").write(page)
for f in os.listdir(TH):
    if f.endswith(".jpg") and f not in keep: os.remove(os.path.join(TH, f))      # only old thumbnails this script made
for w in warn: print("CHECK", w)
print(f"index.html: {len(D['skills'])} skills, {sum(len(s['works']) for s in D['skills']) + len(D['other'])} finished works, {len(keep)} pictures")
