"""Song -> song.json + song_breakdown.md + song_map.png. Measures the supplied audio; never modifies it.
Run with the voice-lab venv (librosa, faster-whisper, matplotlib are already installed there):
  C:/Projects/voice-lab/.venv/Scripts/python analyse_song.py <song> --out <project>/analysis [--lyrics lyrics.txt]
     [--lang hi] [--model medium] [--no-lyrics] [--bpm 92] [--downbeat 1.51]
Everything here is measurement or a labelled guess: sections get neutral letters (A, B, A ...) plus a `hint`;
machine-heard lyrics carry a probability and `source: "whisper"`. Confirm both before you direct from them."""
import argparse, difflib, json, os, re, subprocess, sys, tempfile
import numpy as np
import librosa
from scipy.ndimage import uniform_filter1d

SR, HOP = 22050, 512
KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
norm = lambda w: re.sub(r"[^\w]", "", w.lower(), flags=re.UNICODE)
r2 = lambda v: round(float(v), 3)


def decode(path):
    """ffmpeg decode: exact duration as a player hears it, any container"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    y = np.frombuffer(raw, np.float32)
    if not len(y): sys.exit("no audio stream in " + path)
    return y


def tempo_grid(y, onset, forced):
    tempo, bf = librosa.beat.beat_track(onset_envelope=onset, sr=SR, hop_length=HOP, start_bpm=forced or 110, tightness=100, **({"bpm": forced} if forced else {}))
    beats = librosa.frames_to_time(bf, sr=SR, hop_length=HOP)
    ibi = np.diff(beats)
    if len(ibi) < 4: return None, beats, 0.0, 0, 0.0
    stab = float(np.clip(1 - np.std(ibi) / np.mean(ibi) * 4, 0, 1))
    k = np.arange(len(beats)); bpm = 60 / (np.polyfit(k, beats, 1)[0] if stab > 0.7 else np.median(ibi))      # line fit: finer than the 23 ms frame grid
    # extend a steady grid over quiet intros/outros the tracker skipped (local spacing from the 8 nearest beats)
    if stab > 0.7:
        g0, g1, end = np.median(ibi[:8]), np.median(ibi[-8:]), len(y) / SR
        beats = np.r_[np.arange(beats[0] - g0, -0.06, -g0)[::-1].clip(0), beats, np.arange(beats[-1] + g1, end - 0.1, g1)]
    # downbeat phase (4/4 assumption): chords and arrangement change on beat 1, so compare the 2 beats after each beat with
    # the 2 before it (low-register chroma), add big energy steps, and use low-end weight only as a tie-breaker
    bf = np.clip(librosa.time_to_frames(beats, sr=SR, hop_length=HOP), 0, len(onset) - 1); S = np.abs(librosa.stft(y, hop_length=HOP)); low = S[: int(150 / (SR / 2048))].sum(0)
    ch = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=HOP, fmin=librosa.note_to_hz("C2"), n_octaves=3); e = np.log1p(S.sum(0)); n = len(bf); har, eng, lo = np.zeros(n), np.zeros(n), np.zeros(n)
    for i in range(n):
        a, c = bf[max(0, i - 2)], bf[min(n - 1, i + 2)]; lo[i] = low[max(0, bf[i] - 1): bf[i] + 4].max()
        if i >= 2 and i <= n - 3 and bf[i] > a and c > bf[i]:
            u, v = ch[:, a: bf[i]].mean(1), ch[:, bf[i]: c].mean(1); har[i] = 1 - np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9); eng[i] = abs(e[bf[i]: c].mean() - e[a: bf[i]].mean())
    score = har / (har.mean() + 1e-9) + 0.8 * eng / (eng.mean() + 1e-9) + 0.3 * lo / (lo.mean() + 1e-9)
    ph = np.array([score[p::4].mean() for p in range(4)]); order = np.argsort(-ph)
    return bpm, beats, stab, int(order[0]), float((ph[order[0]] - ph[order[1]]) / ph[order[0]])


def segment(y, beats, bar_t, dur):
    """section borders on bar lines, letters by similarity"""
    edges = np.array([0.0] + [t for t in bar_t if 0.3 < t < dur - 0.3] + [dur])
    if len(edges) < 6: return [(0.0, dur, 0)]
    fr = lambda t: int(t * SR / HOP)
    mf = librosa.feature.mfcc(y=y, sr=SR, hop_length=HOP, n_mfcc=13); ch = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=HOP)
    rms = librosa.amplitude_to_db(librosa.feature.rms(y=y, hop_length=HOP) + 1e-6)
    z = lambda M: (M - M.mean(1, keepdims=True)) / (M.std(1, keepdims=True) + 1e-6)
    F = np.vstack([z(mf) * 0.5, z(ch) * 0.35, z(rms) * 1.6])
    B = np.array([F[:, fr(a): max(fr(a) + 1, fr(b))].mean(1) for a, b in zip(edges, edges[1:])]).T
    n = B.shape[1]; w = min(4, max(2, n // 5)); D = np.linalg.norm(B[:, :, None] - B[:, None, :], axis=0)
    # novelty: mean distance across a border minus mean distance within its two sides
    nov = np.zeros(n)
    for i in range(2, n - 1):
        l, r = slice(max(0, i - w), i), slice(i, min(n, i + w))
        nov[i] = D[l, r].mean() - 0.5 * (D[l, l].mean() + D[r, r].mean())
    thr = nov.mean() + 0.6 * nov.std(); picks = []
    for i in np.argsort(-nov):
        if nov[i] > thr and all(abs(i - p) >= (4 if n > 24 else 2) for p in picks): picks.append(int(i))
    b = [0] + sorted(picks) + [n]; cent = [B[:, p:q].mean(1) for p, q in zip(b, b[1:])]
    lab, reps = [], []; ref = np.median(D[D > 0]) * 0.62
    for c in cent:
        d = [np.linalg.norm(c - r) for r in reps]
        if d and min(d) < ref: lab.append(int(np.argmin(d)))
        else: reps.append(c); lab.append(len(reps) - 1)
    return [(float(edges[p]), float(edges[q]), l) for p, q, l in zip(b, b[1:], lab)]


def transcribe(path, model, lang):
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device="cpu", compute_type="int8")
    segs, info = m.transcribe(path, language=lang, word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
    lines, words = [], []
    for s in segs:
        ws = [{"w": w.word.strip(), "t0": r2(w.start), "t1": r2(w.end), "p": r2(w.probability)} for w in (s.words or [])]
        if s.no_speech_prob > 0.8 and (not ws or np.mean([w["p"] for w in ws]) < 0.5): continue      # hallucination over instrumentals
        if not ws: continue
        lines.append({"t0": ws[0]["t0"], "t1": ws[-1]["t1"], "text": s.text.strip(), "p": r2(np.mean([w["p"] for w in ws])), "source": "whisper"}); words += ws
    return info.language, lines, words


def align_user(text, words):
    """user's lyrics are the text of record; whisper only supplies times. Unmatched words are interpolated and flagged."""
    src = [l.strip() for l in text.splitlines() if l.strip() and not re.match(r"^\[.*\]$", l.strip())]
    flat = [(i, w) for i, l in enumerate(src) for w in l.split() if norm(w)]
    sm = difflib.SequenceMatcher(None, [norm(w) for _, w in flat], [norm(w["w"]) for w in words], autojunk=False)
    t = [None] * len(flat)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): t[a + k] = (words[b + k]["t0"], words[b + k]["t1"])
    known = [i for i, v in enumerate(t) if v]
    if not known: return None, None, 0.0
    out = []
    for i, (li, w) in enumerate(flat):
        est = t[i] is None
        if est:
            lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
            if lo is None: a = t[hi][0] - 0.3 * (hi - i); v = (max(0, a), max(0.05, a + 0.3))
            elif hi is None: a = t[lo][1] + 0.3 * (i - lo - 1); v = (a, a + 0.3)
            else: s = (t[hi][0] - t[lo][1]) / max(1, hi - lo - 1); a = t[lo][1] + s * (i - lo - 1); v = (a, a + max(0.05, s))
        else: v = t[i]
        out.append({"w": w, "t0": r2(v[0]), "t1": r2(v[1]), "line": li, "estimated": est})
    lines = []
    for li, l in enumerate(src):
        ws = [w for w in out if w["line"] == li]
        if ws: lines.append({"t0": ws[0]["t0"], "t1": ws[-1]["t1"], "text": l, "p": r2(np.mean([not w["estimated"] for w in ws])), "source": "user"})
    return lines, out, len(known) / len(flat)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("song"); ap.add_argument("--out", required=True); ap.add_argument("--lyrics"); ap.add_argument("--lang")
    ap.add_argument("--model", default="medium"); ap.add_argument("--no-lyrics", action="store_true"); ap.add_argument("--bpm", type=float); ap.add_argument("--title"); ap.add_argument("--downbeat", type=float, help="time of any beat 1, when the guess is wrong")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); sys.stdout.reconfigure(encoding="utf-8")
    y = decode(a.song); dur = len(y) / SR
    onset = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP); onset = onset / (onset.max() + 1e-9)
    bpm, beats, stab, phase, dconf = tempo_grid(y, onset, a.bpm)
    if a.downbeat is not None and bpm: phase, dconf = int(np.abs(beats - a.downbeat).argmin()) % 4, 1.0
    downs = beats[phase::4] if bpm else np.array([])
    rms = librosa.feature.rms(y=y, hop_length=HOP)[0]; db = 20 * np.log10(rms + 1e-6); ft = np.arange(len(rms)) * HOP / SR
    lo, hi = np.percentile(db, 5), np.percentile(db, 97); energy = np.clip((db - max(lo, hi - 36)) / (hi - max(lo, hi - 36) + 1e-9), 0, 1)
    cent = librosa.feature.spectral_centroid(y=y, sr=SR, hop_length=HOP)[0]
    slow = uniform_filter1d(energy, int(1.0 * SR / HOP)); at = lambda arr, t: float(np.interp(t, ft, arr[: len(ft)]))

    lang, lines, words, lyr = None, [], [], {"status": "skipped"}
    if not a.no_lyrics:
        lang, lines, words = transcribe(a.song, a.model, a.lang)
        lyr = {"status": "machine-heard: verify by ear before using any line on screen" if words else "no vocals detected", "language": lang, "mean_probability": r2(np.mean([w["p"] for w in words])) if words else None}
        if a.lyrics:
            ul, uw, m = align_user(open(a.lyrics, encoding="utf-8").read(), words)
            if ul: lines, words = ul, uw; lyr = {"status": "user-supplied text, aligned to the vocal", "language": lang, "matched_words": r2(m)}
            else: lyr["status"] = "user lyrics could not be aligned to the audio: check they belong to this song"
    elif a.lyrics: sys.exit("--lyrics needs the transcription for timing; drop --no-lyrics")
    vocal_known = not a.no_lyrics

    segs = segment(y, beats, downs, dur); sections = []; mean_e = [energy[int(s * SR / HOP): max(int(s * SR / HOP) + 1, int(e * SR / HOP))].mean() for s, e, _ in segs]
    count = {}
    for (_, _, l) in segs: count[l] = count.get(l, 0) + 1
    for i, ((s, e, l), me) in enumerate(zip(segs, mean_e)):
        m = (ft >= s) & (ft < e); vs = sum(max(0, min(e, w["t1"]) - max(s, w["t0"])) for w in words) / (e - s) if vocal_known else None
        half = m.sum() // 2; idx = np.where(m)[0]; rise = float(energy[idx[half:]].mean() - energy[idx[:half]].mean()) if half else 0.0
        hint = []
        if i == 0 and (vs is None or vs < 0.15): hint.append("possible intro")
        if i == len(segs) - 1 and me < np.mean(mean_e): hint.append("possible outro")
        if vs is not None and vs < 0.12: hint.append("instrumental")
        if count[l] > 1 and me >= np.percentile(mean_e, 70) and (vs is None or vs > 0.2): hint.append("repeats at high energy: chorus candidate")
        elif vs is not None and vs > 0.3: hint.append("sung")
        if rise > 0.12: hint.append("building")
        if rise < -0.12: hint.append("falling away")
        sections.append({"id": f"S{i+1:02d}", "label": chr(65 + l % 26), "t0": r2(s), "t1": r2(e), "energy": r2(me), "energy_change": r2(rise), "brightness_hz": int(cent[: len(m)][m[: len(cent)]].mean()),
                         "vocal_share": None if vs is None else r2(vs), "hint": "; ".join(hint) or "none", "role": None, "emotion": None})

    # events: accents, pauses, drops/lifts
    pk = librosa.util.peak_pick(onset, pre_max=8, post_max=8, pre_avg=20, post_avg=20, delta=0.12, wait=10); t_on = librosa.frames_to_time(pk, sr=SR, hop_length=HOP)
    keep = sorted(sorted(zip(onset[pk], t_on), reverse=True)[: max(8, int(dur / 4))], key=lambda v: v[1]); events = [{"t": r2(t), "type": "accent", "strength": r2(v)} for v, t in keep]
    quiet = db < hi - 38; st = None
    for i, q in enumerate(np.r_[quiet, False]):
        if q and st is None: st = i
        if not q and st is not None:
            if (i - st) * HOP / SR >= 0.25: events.append({"t": r2(ft[st]), "type": "pause", "length": r2((i - st) * HOP / SR)})
            st = None
    k = int(1.5 * SR / HOP); jump = np.array([energy[i: i + k].mean() - energy[i - k: i].mean() if k <= i < len(energy) - k else 0 for i in range(len(energy))])
    for sign, name in ((1, "lift"), (-1, "drop-out")):
        j = jump * sign
        while j.max() > 0.18: i = int(j.argmax()); events.append({"t": r2(ft[i]), "type": name, "strength": r2(j[i])}); j[max(0, i - 2 * k): i + 2 * k] = 0
    events.sort(key=lambda v: v["t"])
    ch = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=HOP).mean(1)
    maj, mnr = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
    ks = sorted([(np.corrcoef(np.roll(p, i), ch)[0, 1], f"{KEYS[i]} {n}") for i in range(12) for p, n in ((maj, "major"), (mnr, "minor"))], reverse=True)

    song = {"title": a.title or os.path.splitext(os.path.basename(a.song))[0], "file": os.path.abspath(a.song).replace("\\", "/"), "duration": round(dur, 4),
            "tempo": {"bpm": bpm and round(float(bpm), 2), "steadiness": r2(stab), "alternatives": bpm and [round(float(bpm) / 2, 1), round(float(bpm) * 2, 1)], "downbeat_confidence": r2(dconf), "meter": "4/4 assumed"},
            "key_estimate": {"best": ks[0][1], "next": ks[1][1], "margin": r2(ks[0][0] - ks[1][0])}, "beats": [r2(t) for t in beats], "downbeats": [r2(t) for t in downs],
            "sections": sections, "events": events, "lyrics": {**lyr, "lines": lines, "words": words}, "energy_curve": {"hz": 10, "values": [r2(at(slow, t)) for t in np.arange(0, dur, 0.1)]}}
    json.dump(song, open(os.path.join(a.out, "song.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    ts = lambda t: f"{int(t // 60)}:{t % 60:05.2f}"; L = [f"# Song breakdown: {song['title']}", "", f"- Duration: **{dur:.3f} s** ({ts(dur)})",
        f"- Tempo: **{bpm:.1f} BPM** (steadiness {stab:.2f}; could also be felt at {bpm/2:.0f} or {bpm*2:.0f}), downbeat confidence {dconf:.2f}" if bpm else "- Tempo: no steady pulse found",
        f"- Key estimate: {ks[0][1]} (runner-up {ks[1][1]}, margin {ks[0][0]-ks[1][0]:.2f})", f"- Lyrics: {lyr['status']}", "", "## Sections (letters = similarity; fill `role` and `emotion` in song.json after checking)", "",
        "| Id | Label | Start | End | Length | Energy | Change | Vocal share | Hint |", "|---|---|---|---|---|---|---|---|---|"]
    L += [f"| {s['id']} | {s['label']} | {ts(s['t0'])} | {ts(s['t1'])} | {s['t1']-s['t0']:.1f} s | {s['energy']:.2f} | {s['energy_change']:+.2f} | {'?' if s['vocal_share'] is None else format(s['vocal_share'], '.0%')} | {s['hint']} |" for s in sections]
    L += ["", "## Events", "", "| Time | Type | Strength / length |", "|---|---|---|"] + [f"| {ts(e['t'])} | {e['type']} | {e.get('strength', e.get('length'))} |" for e in events]
    if lines: L += ["", "## Lyric timing", "", "| Start | End | Confidence | Line |", "|---|---|---|---|"] + [f"| {ts(l['t0'])} | {ts(l['t1'])} | {l['p']:.2f} | {l['text']} |" for l in lines]
    open(os.path.join(a.out, "song_breakdown.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")

    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(figsize=(min(40, max(14, dur / 6)), 4)); ax.fill_between(ft, energy[: len(ft)], color="#c9d3e6"); ax.plot(ft, slow[: len(ft)], color="#27407a", lw=1.5)
    cm = plt.get_cmap("Set2")
    for s in sections: ax.axvspan(s["t0"], s["t1"], ymin=0.93, color=cm((ord(s["label"]) - 65) % 8)); ax.text((s["t0"] + s["t1"]) / 2, 1.08, f"{s['id']} {s['label']}", ha="center", va="center", fontsize=9)
    for t in downs: ax.axvline(t, color="#999", lw=0.4)
    for e, c in (("lift", "#1a8f3c"), ("drop-out", "#c0392b"), ("pause", "#8e44ad")):
        for i, v in enumerate([v for v in events if v["type"] == e]): ax.axvline(v["t"], color=c, lw=1.6, label=e if i == 0 else None)
    for w in words: ax.plot([w["t0"], w["t1"]], [0.02, 0.02], color="#e67e22", lw=4)
    ax.set(xlim=(0, dur), ylim=(0, 1.15), xlabel="seconds (thin lines: downbeats; orange: sung words)", ylabel="energy"); h, _ = ax.get_legend_handles_labels()
    if h: ax.legend(loc="lower right")
    fig.tight_layout(); fig.savefig(os.path.join(a.out, "song_map.png"), dpi=90); print("\n".join(L[:14 + len(sections)])); print(f"{len(events)} events, {len(words)} sung words"); print("->", a.out)


if __name__ == "__main__": main()
