# Builds index.html (repo root) = every skill, its look and its sample prompts on one page.
#   py -3.10 skills-index/build.py            after adding or changing a skill
# Text lives in skills-index/skills.json. A skill folder that is not in there yet still gets a card (made from its SKILL.md)
# and a warning here, so nothing we build can go missing. Pictures are cut from the example videos into skills-index/thumbs/.
import glob, hashlib, html, json, os, re, sys
import cv2
sys.stdout.reconfigure(encoding="utf8")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); TH = os.path.join(HERE, "thumbs"); os.makedirs(TH, exist_ok=True)
D = json.load(open(os.path.join(HERE, "skills.json"), encoding="utf8")); warn, keep = [], set()
have = {os.path.basename(os.path.dirname(p)): p for p in glob.glob(os.path.join(ROOT, ".claude/skills/*/SKILL.md"))}
for s in D["skills"]:
    if s["id"] not in have: warn.append(f"{s['id']} is in skills.json but has no skill folder")
for k in sorted(set(have) - {s["id"] for s in D["skills"]}):
    t = open(have[k], encoding="utf8").read(); m = re.search(r"^description:\s*(?:[>|]-?\s*)?(.+?)(?=^\w[\w-]*:|^---)", t, re.S | re.M); d = re.sub(r"\s+", " ", m.group(1)).strip(" '\"") if m else ""
    D["skills"].append({"id": k, "group": "video", "name": k.replace("-", " ").capitalize(), "status": "in development", "makes": re.split(r"(?<=[.!?])\s", d)[0][:240], "facts": [], "give": "", "prompts": [f"Use the {k} skill. [say what you want]"], "examples": []})
    warn.append(f"{k}: no entry in skills.json yet, made a plain card. Add a name, prompts and examples")

def thumb(path, t=None):
    """small jpg of a picture, or of a video at t seconds"""
    p = os.path.normpath(os.path.join(ROOT, path)); st = os.stat(p); n = hashlib.md5(f"{path}|{t}|{st.st_size}|{int(st.st_mtime)}".encode()).hexdigest()[:12] + ".jpg"; keep.add(n); o = os.path.join(TH, n)
    if not os.path.exists(o):
        if t is None: im = cv2.imread(p)
        else:
            c = cv2.VideoCapture(p); c.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, im = c.read()
            if not ok: raise RuntimeError(f"no picture at {t} s in {path}")
        h = 480; im = cv2.resize(im, (round(im.shape[1] * h / im.shape[0]), h), interpolation=cv2.INTER_AREA); cv2.imwrite(o, im, [cv2.IMWRITE_JPEG_QUALITY, 82])
    return "skills-index/thumbs/" + n
E_ = lambda x: html.escape(str(x), quote=True)
def shots(s):
    o = []
    for e in s["examples"]:
        fs = sorted(glob.glob(os.path.join(ROOT, e["glob"])))[: e.get("n", 4)] if "glob" in e else [os.path.join(ROOT, e["file"])]
        if not fs or not all(os.path.exists(f) for f in fs): warn.append(f"{s['id']}: example not found: {e.get('file') or e.get('glob')}"); continue
        for f in fs:
            rel = os.path.relpath(f, ROOT).replace("\\", "/"); vid = rel.endswith(".mp4")
            for t in (e.get("t", [1]) if vid else [None]): o.append(f'<button class="shot" data-src="{E_(rel)}" data-t="{t or 0}" data-title="{E_(e["title"])}"><img loading="lazy" src="{thumb(rel, t)}" alt="{E_(e["title"])}"></button>')
    return "".join(o)
ph = lambda p: re.sub(r"\[(.+?)\]", r"<mark>\1</mark>", E_(p))
def card(s):
    im = shots(s); st = s.get("status"); tag = f'<span class="tag">{E_(st)}</span>' if st else ""
    pr = "".join(f'<div class="prompt"><p contenteditable="plaintext-only" spellcheck="false">{ph(p)}</p><button class="copy">Copy</button></div>' for p in s["prompts"])
    text = " ".join([s["name"], s["id"], s["makes"], *s["facts"], *s["prompts"], *(e["title"] for e in s["examples"])]).lower()
    return f'''<article class="{'wide' if im else 'small'}" id="{s['id']}" data-text="{E_(text)}">{f'<div class="shots">{im}</div>' if im else ''}<div class="body"><h3>{E_(s['name'])}{tag}</h3><p class="makes">{E_(s['makes'])}</p><p class="facts">{E_('  ·  '.join(s['facts']))}</p>{f'<p class="give"><b>You give:</b> {E_(s["give"])}</p>' if s['give'] else ''}{pr}<p class="id">Skill: <a href=".claude/skills/{s['id']}/SKILL.md">{s['id']}</a></p></div></article>'''
note = lambda g: '<p class="note">' + E_(g['note']) + '</p>' if g['note'] else ''
sec, nav = '', ''
for g in D["groups"]:
    c = [s for s in D["skills"] if s["group"] == g["id"]]; nav += f'<a href="#{g["id"]}">{E_(g["title"])} <span>{len(c)}</span></a>'
    c.sort(key=lambda s: not s["examples"]); a = "".join(card(s) for s in c if s["examples"]); b = "".join(card(s) for s in c if not s["examples"])
    sec += f'<section id="{g["id"]}"><h2>{E_(g["title"])}</h2>{note(g)}{a}<div class="grid">{b}</div></section>'
page = open(os.path.join(HERE, "page.html"), encoding="utf8").read().replace("{{NAV}}", nav).replace("{{SECTIONS}}", sec).replace("{{N}}", str(len(D["skills"])))
open(os.path.join(ROOT, "index.html"), "w", encoding="utf8", newline="\n").write(page)
for f in os.listdir(TH):
    if f.endswith(".jpg") and f not in keep: os.remove(os.path.join(TH, f))      # only old thumbnails this script made
for w in warn: print("CHECK", w)
print(f"index.html: {len(D['skills'])} skills, {len(keep)} pictures")
