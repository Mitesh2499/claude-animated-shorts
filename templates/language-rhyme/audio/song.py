# The whole soundtrack from pack.json + the voices, on ONE grid shared with the picture (43 frames = 1 bar of 4 beats).
# Spoken parts stay spoken; the verse and the chorus are SUNG: the WORLD vocoder (pyworld) puts the elder's own voice on the
# melody and fits each word to its beats, with the kid's octave as a second voice.   py -3.10 audio/song.py
# -> audio/mix.wav, src/cues.json (sections, word times, mouth curves, sfx) = the only timing source of the picture.
import json, os, sys, wave
import numpy as np, pyworld as pw
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.environ.get('FILM') or os.path.dirname(HERE); AUD = os.path.join(ROOT, 'audio'); os.makedirs(os.path.join(ROOT, 'src'), exist_ok=True); sys.path.insert(0, HERE)
sys.stdout.reconfigure(encoding="utf8")
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, widen, dbg, write_wav, make_ir, convolve_st, pan
from instruments import m2f, pluck, glock, triangle, cymbal, pad
from audio_master import master, lufs
P = json.load(open(os.path.join(ROOT, "pack.json"), encoding="utf8"))
FPS, FBAR = 30, 43
BAR = FBAR / FPS; BEAT = BAR / 4; E8 = BAR / 8
SECT = [("hook", 2), ("easy", 2), ("drill", 8), ("twist", 4), ("ask", 2), ("english", 8), ("sung", 8), ("chorus", 6)]
S, b = {}, 0
for k, n in SECT: S[k] = b; b += n
BARS = b; DUR = BARS * BAR; N = ns(DUR) + ns(2)
KEY = P.get("key", -5)                       # semitones from C major
CH = {"C": ([60, 64, 67, 72], 36), "F": ([60, 65, 69, 72], 41), "G": ([59, 62, 67, 71], 43), "Am": ([60, 64, 69, 72], 45)}
MEL = [[64, 64, 67, 67, 69, 69, 67, 67], [65, 65, 67, 67, 69, 69, 65, 65], [62, 62, 67, 67, 71, 69, 67, 67], [67, 67, 64, 64, 62, 62, 60, 60]]
CYC = ["C", "F", "G", "C"]
vox, mus, sfx = (np.zeros((2, N)) for _ in range(3))
cues = {"fps": FPS, "bar": FBAR, "frames": BARS * FBAR, "sections": {k: [S[k] * FBAR, n * FBAR] for k, n in SECT}, "words": {}, "mouth": {}}
mouth = {w: np.zeros(BARS * FBAR + 60) for w in ("kid", "elder")}

# ------------------------------------------------------------ voices
def load(k):
    own = os.path.join(AUD, "recorded", k + ".wav"); p = own if os.path.exists(own) else os.path.join(AUD, "voice", k + ".wav")
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768; x = x.reshape(-1, w.getnchannels()).mean(1); sr = w.getframerate()
    if sr != SR: x = signal.resample_poly(x, SR, sr)
    j = os.path.join(AUD, "voice", k + ".json")
    W = json.load(open(j, encoding="utf8"))["words"] if p != own and os.path.exists(j) else []
    e = np.convolve(np.abs(x), np.ones(480) / 480, "same"); on = np.nonzero(e > e.max() * 0.04)[0]
    a, z = max(0, on[0] - 480), min(len(x), on[-1] + 1400)
    return x[a:z] / np.sqrt(np.mean(x[a:z] ** 2)) * 0.12, [[w[0], w[1] - a / SR, w[2]] for w in W]

def world(x):
    f0, t = pw.harvest(x, SR, f0_floor=90, f0_ceil=700, frame_period=5); return f0, pw.cheaptrick(x, f0, t, SR), pw.d4c(x, f0, t, SR)

def warp(x, src, dst, notes=None, form=1.0, octv=0):
    """time map src->dst (s); notes = [(t0, midi)] turns speech into singing; form > 1 = a smaller (child) voice"""
    f0, sp, ap = world(x); n = int(dst[-1] / 0.005) + 1; tn = np.arange(n) * 0.005
    ix = np.clip(np.interp(tn, dst, src) / 0.005, 0, len(f0) - 1); i0 = ix.astype(int); i1 = np.minimum(i0 + 1, len(f0) - 1); fr = (ix - i0)[:, None]
    sp2, ap2 = sp[i0] * (1 - fr) + sp[i1] * fr, ap[i0] * (1 - fr) + ap[i1] * fr; f = f0[np.round(ix).astype(int)]
    if notes:
        tgt = np.zeros(n)
        for t0, m in notes: tgt[tn >= t0 - 0.015] = m + 12 * octv
        tgt = np.convolve(np.pad(tgt, 6, mode="edge"), np.ones(13) / 13, "valid")          # 65 ms glides between notes
        med = np.median(f0[f0 > 0]); drift = np.where(f > 0, 12 * np.log2(np.maximum(f, 1) / med), 0)
        vib = 0.18 * np.sin(TAU * 5.4 * tn) * np.clip((tn - dst[-1] + 0.45) / 0.3, 0, 1)
        f = np.where(f > 0, m2f(tgt + 0.12 * np.clip(drift, -4, 4) + vib), 0.0)
    if form != 1:
        k = np.arange(sp2.shape[1]); sp2 = np.stack([np.interp(k / form, k, r) for r in sp2])
    return fades(pw.synthesize(f.astype(float), np.ascontiguousarray(sp2), np.ascontiguousarray(ap2), SR, 5.0), 0.004, 0.03)

def fit(x, maxs):
    d = len(x) / SR
    if d <= maxs: return x
    if d / maxs > 1.45: print(f"  WARNING speech squeezed x{d / maxs:.2f} - shorten this line")
    return warp(x, [0, d], [0, maxs])

def put(x, t, who, g=1.0, buf=None, p=0.0):
    place(vox if buf is None else buf, pan(x, p), t, g)
    e = np.sqrt(np.convolve(x ** 2, np.ones(1600) / 1600, "same")); e = e / (np.percentile(e, 95) + 1e-9)
    for i in range(int(len(x) / SR * FPS) + 1):
        f = int(round(t * FPS)) + i
        if 0 <= f < len(mouth[who]): mouth[who][f] = max(mouth[who][f], float(np.clip(e[min(len(e) - 1, int(i / FPS * SR))], 0, 1)))

def say(k, t, who, maxs, g=1.0):
    x, _ = load(k); x = fit(x, maxs); kf = P["voice"].get("kidForm", 1.0)
    if who == "kid" and kf != 1: d = len(x) / SR; x = warp(x, [0, d], [0, d], form=kf)          # an adult voice made smaller
    put(x, t, who, g); return t, len(x) / SR

syl = lambda w: max(1, sum(w.lower().count(v) for v in "aeiouáéíóúü") - sum(w.lower().count(d) for d in ("aa", "ee", "oo", "ai", "au", "ie", "ue", "ia", "ei")))
sec = lambda k, bar=0.0: (S[k] + bar) * BAR
fr = lambda t: round(t * FPS, 1)

say("hook", sec("hook") + 0.12, "kid", 2 * BAR - 0.35); say("easy", sec("easy") + 0.1, "elder", 1.9)
cues["words"]["drill"] = []
for i in range(8):
    t = sec("drill", i); say(f"d{i}e", t + 0.03, "kid", 2 * BEAT - 0.02); a, d = say(f"d{i}t", t + 2 * BEAT - 0.02, "elder", 2 * BEAT + 0.05, 1.1)
    cues["words"]["drill"].append([fr(t), fr(t + 2 * BEAT)])
say("twist", sec("twist") + 0.15, "kid", 2 * BAR - 0.35); say("yes", sec("twist", 2) + 0.05, "elder", 1.6, 1.1); say("ask", sec("ask") + 0.1, "kid", 2 * BAR - 0.3)
cues["words"]["english"] = []
for i in range(8):
    t = sec("english", i); say(f"v{i}e", t + 0.04, "kid", BAR - 0.1); cues["words"]["english"].append(fr(t))

def sing(x, W, words, t0, mel, g=1.0):
    """words -> eighth-note slots: the rhyme word takes the last half bar, the others share the first half by syllables"""
    k = len(words); d = len(x) / SR
    if len(W) == k and k > 1: st = [0.0] + [max(0.02, w[1] - 0.02) for w in W[1:]] + [d]
    else:                                                    # no usable word times: share by syllables
        c = np.cumsum([0] + [syl(w) for w in words]); st = list(c / c[-1] * d)
    if k == 1: slots = [0, 8]
    else:
        c = np.cumsum([0] + [syl(w) for w in words[:-1]]); slots = list(np.maximum.accumulate(np.round(c / c[-1] * 4))) + [8]
        for j in range(1, k): slots[j] = max(slots[j], slots[j - 1] + 1)
        slots[k - 1] = 4
    dst = [s * E8 for s in slots]; dst[-1] = min(8 * E8 - 0.04, dst[-2] + 1.9 * (st[-1] - st[-2]))
    notes = [(j * E8, m + KEY) for j, m in enumerate(mel)]
    put(warp(x, st, dst, notes), t0 - 0.03, "elder", g, p=-0.12)
    put(warp(x, st, dst, notes, form=1.17, octv=1), t0 - 0.02, "kid", g * 0.42, p=0.3)
    return [[fr(t0 + a * E8), fr(t0 + z * E8)] for a, z in zip(slots, slots[1:])]

cues["words"]["sung"] = []
for i, v in enumerate(P["verse"]):
    x, W = load(f"v{i}t"); lat = [w[0] for w in v["words"]]; nat = [w[1] or w[0] for w in v["words"]]
    if len(W) != len(nat) and len(W) == sum(len(a.split()) for a in nat):        # "el pato" = one card word, two spoken words
        J, q = [], 0
        for a in nat: J.append(W[q]); q += len(a.split())
        W = J
    cues["words"]["sung"].append(sing(x, W, lat, sec("sung", i), MEL[i % 4]))
# chorus: words on every half bar (2 groups), then all 8 again double time is too fast to read -> "du du du" + shout
cues["words"]["chorus"] = []
CM = [[69, 67], [69, 65], [71, 67], [67, 64], [69, 72], [69, 65], [71, 67], [64, 60]]
for i, w in enumerate(P["words"]):
    x, _ = load(f"d{i}t"); d = len(x) / SR; t = sec("chorus") + i * 2 * BEAT; L_ = min(2 * BEAT - 0.03, d * 1.25)
    nt = [(0, CM[i][0] + KEY), (L_ * 0.45, CM[i][1] + KEY)]
    put(warp(x, [0, d], [0, L_], nt), t - 0.03, "elder", 1.05, p=-0.12); put(warp(x, [0, d], [0, L_], nt, form=1.17, octv=1), t - 0.02, "kid", 0.45, p=0.3)
    cues["words"]["chorus"].append([fr(t), fr(t + 2 * BEAT)])
x, _ = load("end"); d = len(x) / SR; cues["words"]["end"] = []
for j, (o, m, L_) in enumerate([(0, 67, .9), (1, 69, .9), (2, 72, 1.7), (4, 67, .9), (5, 69, .9), (6, 60, 1.8)]):
    t = sec("chorus", 4) + o * BEAT; L2 = min(L_ * BEAT, d * 1.5)
    put(warp(x, [0, d], [0, L2], [(0, m + KEY)]), t - 0.02, "elder", 1.0); put(warp(x, [0, d], [0, L2], [(0, m + KEY)], form=1.17, octv=1), t - 0.02, "kid", 0.5, p=0.3)
    cues["words"]["end"].append([fr(t), fr(t + L_ * BEAT)])

# ------------------------------------------------------------ band (original, own synthesis)
r = rng(5)
def dha(v=0.9, f=62):
    t = tt(0.42); return fades((np.sin(TAU * np.cumsum(f + 70 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.17) + 0.3 * lp(r.standard_normal(len(t)), 1800) * np.exp(-t / 0.006)) * v, 0.0004, 0.03)
def ta(v=0.6, f=430):
    t = tt(0.16); return fades((sum(a * np.sin(TAU * f * k * t) * np.exp(-t / (0.05 / k ** .5)) for k, a in ((1, .8), (1.51, .5), (2.27, .35))) + 0.5 * bp(r.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.012)) * v, 0.0003, 0.02)
def clap(v=0.6):
    t = tt(0.25); z = bp(r.standard_normal(len(t)), 900, 5200)
    return z * (sum(np.exp(-np.clip(t - d, 0, None) / 0.005) * (t >= d) for d in (0, .012, .024)) * .5 + np.exp(-np.clip(t - .03, 0, None) / .07) * (t >= .03)) * v * .7
def shake(v=0.3):
    t = tt(0.07); return hp(r.standard_normal(len(t)), 6500) * np.sin(np.pi * t / t[-1]) ** 2 * v * .5
def pop(v=.5, lo=320, up=900):
    t = tt(0.16); return fades(np.sin(TAU * np.cumsum(lo + up * (1 - np.exp(-t / .035))) / SR) * np.exp(-t / .05) * v, .001, .02)
def swish(d=.34, v=.35, up=True):
    n = ns(d); t = np.arange(n) / SR; f, t2, Z = signal.stft(r.standard_normal(n), SR, nperseg=1024); c = 900 * 6 ** ((t2 if up else d - t2) / d)
    Z *= np.exp(-(np.log(np.maximum(f[:, None], 1) / np.maximum(c, 1)[None]) ** 2) / .35); y = signal.istft(Z, SR, nperseg=1024)[1][:n]; y = np.pad(y, (0, n - len(y)))
    return y / np.abs(y).max() * np.sin(np.pi * t / d) ** 1.5 * v
def slide(f0, f1, d=.45, v=.3):                             # slide whistle
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return fades(np.sin(TAU * np.cumsum(f) / SR + .3 * np.sin(TAU * 6 * t)) * v, .02, .06)
def strum(ch, v=.6, up=False, d=.45):
    o = np.zeros(ns(d + .1)); nn = ch[::-1] if up else ch
    for k, m in enumerate(nn):
        x = pluck(m2f(m + KEY), vel=v, r=r, dur=d, bright=.6, pos=.2); i = ns(k * .011); o[i:i + len(x)] += x[:len(o) - i]
    return o
def bassn(m, d=.5, v=.8): return lp(pluck(m2f(m + KEY), vel=v, r=r, dur=d, bright=.3, pos=.3), 900)

PROG = {"hook": ["C", "F"], "easy": ["G", "C"], "drill": ["C", "C", "F", "F", "G", "G", "Am", "G"], "twist": ["C", "Am", "F", "G"], "ask": ["F", "G"],
        "english": ["C", "F", "G", "C"] * 2, "sung": CYC * 2, "chorus": ["C", "G", "Am", "G", "F", "C"]}
LEV = {"hook": 2, "easy": 2, "drill": 2, "twist": 1, "ask": 2, "english": 2, "sung": 3, "chorus": 4}
for k, n in SECT:
    for bi in range(n):
        t0 = sec(k, bi); ch, root = CH[PROG[k][bi]]; lv = LEV[k]
        if k == "twist" and bi == 0: place(mus, bassn(root, 1.0), t0, .8); continue       # the "Wait..." hole
        if k == "chorus" and bi == 5:
            for o in (0, 1, 2): place(mus, dha(1), t0 + o * BEAT, .8); place(mus, widen(strum(ch, .8), r), t0 + o * BEAT, .6)
            continue
        for p_, up, v in [(0, 0, .75), (1, 0, .5), (1.5, 1, .4), (2, 0, .65), (2.5, 1, .4), (3.5, 1, .5)]: place(mus, widen(strum(ch, v, bool(up)), r, 8, .5), t0 + p_ * BEAT, .5)
        for p_, m in [(0, root), (1.5, root), (2, root + 7), (3, root)]: place(mus, bassn(m), t0 + p_ * BEAT, .8)
        for p_ in (0, 1.5, 2) if lv > 1 else (0,): place(mus, dha(.9), t0 + p_ * BEAT, .75)
        for p_, v in [(.5, .4), (1, .8), (2.5, .4), (3, .85), (3.5, .45)] if lv > 1 else [(1, .5), (3, .5)]: place(mus, pan(ta(v, 430 if p_ != 3.5 else 520), .2), t0 + p_ * BEAT, .5)
        if lv >= 2: [place(mus, widen(clap(.6), r, 12, .6), t0 + p_ * BEAT, .45) for p_ in (1, 3)]
        if lv >= 3: [place(mus, shake(.34 if q % 2 else .2), t0 + q * BEAT / 2, .7) for q in range(8)]
        if lv >= 4:
            place(mus, pad([m2f(m + KEY) for m in ch[:3]], BAR * .9, .3, r, .05, .3)[:, :ns(BAR * 1.3)], t0, .10)
            [place(mus, pan(ta(.35, 640), -.4), t0 + (q + .5) * BEAT / 2, .4) for q in range(8)]
        if k in ("hook", "easy", "drill", "ask", "english"):                          # answer melody between the words
            for p_, m in zip((0, .5, 1, 3, 3.5), (ch[1], ch[2], ch[3], ch[2], ch[3])): place(mus, widen(glock(m2f(m + KEY + 12), .35, r, 1.0), r, 9, .4), t0 + p_ * BEAT, .22)
        if k in ("sung", "chorus"):
            mm = MEL[bi % 4] if k == "sung" else [x for q in (bi * 2, bi * 2 + 1) for x in (CM[q % 8][0],) * 2 + (CM[q % 8][1],) * 2]
            for q in range(0, 8, 2): place(mus, widen(glock(m2f(mm[q] + KEY + 12), .4, r, 1.0), r, 9, .4), t0 + q * E8, .3)
for k in ("drill", "english", "sung", "chorus"): place(mus, cymbal(.5, r, 1.8), sec(k), .22)
place(mus, triangle(.4, r, 1.2), sec("chorus", 5) + 2 * BEAT, .4)
for i in range(8):
    place(sfx, pop(.55, 300 + 25 * i), sec("drill", i) + 2 * BEAT, .8); place(sfx, swish(.22, .2), sec("drill", i) - .11, .7)
    if i: place(sfx, widen(swish(.36, .35, i % 2 == 0), r, 10, .8), sec("english", i) - .2, .9)
    place(sfx, triangle(.3, r, .6, 1320 * 2 ** (i / 12)), sec("chorus") + i * 2 * BEAT, .5)
for i in range(0, 8, 2): place(sfx, widen(swish(.36, .35), r, 10, .8), sec("sung", i) - .2, .9)
place(sfx, slide(900, 380, .6), sec("twist") + .05, .5); place(sfx, slide(420, 1000, .7, .25), sec("twist", 2) + 1.2, .5); place(sfx, pop(.6, 700, -350), sec("twist", 3) + .75, .9)
place(sfx, widen(swish(.5, .4), r, 10, .8), sec("sung") - .3, 1); place(sfx, widen(swish(.45, .35), r, 10, .8), DUR - .4, .9)

# ------------------------------------------------------------ mix
vox = hp(vox, 110); vox = vox + .10 * convolve_st(vox, make_ir(.7, 7)); mus = mus + .08 * convolve_st(mus, make_ir(.9, 8))
lv = lufs(vox.T, SR); mus *= dbg(lv - 6.5 - lufs(mus.T, SR)); sfx *= dbg(lv - 13 - lufs(sfx.T, SR))
env = np.convolve(np.abs(vox).max(0), np.ones(2400) / 2400, "same"); du = 1 - (1 - dbg(-3)) * np.clip(env / (env.max() * .15), 0, 1); du = np.convolve(du, np.ones(3840) / 3840, "same")
m = (vox + mus * du + sfx)[:, :ns(DUR)]; m[:, -1400:] *= np.linspace(1, 0, 1400)
y, rep = master(m.T, SR); write_wav(os.path.join(AUD, "mix.wav"), y.T)
write_wav(os.path.join(AUD, "vocals_only.wav"), vox[:, :ns(DUR)])
sm = lambda a: [round(float(v), 2) for v in np.convolve(a, [.2, .6, .2], "same")[: BARS * FBAR]]
cues["mouth"] = {k: sm(v) for k, v in mouth.items()}
json.dump(cues, open(os.path.join(ROOT, "src", "cues.json"), "w"))
print(rep, f"{DUR:.2f}s {BARS * FBAR} frames"); print("sung", cues["words"]["sung"])
