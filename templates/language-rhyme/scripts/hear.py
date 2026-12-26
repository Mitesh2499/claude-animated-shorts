# What does a listener hear? Whisper on the voices without the band. Hint only: sung nonsense-short words are hard for it.
#   C:/Projects/voice-lab/.venv/Scripts/python scripts/hear.py [lang code, e.g. mr]
import sys, os, json   # CPU on purpose: Whisper on the GPU next to a render once hung the Nvidia driver until a reboot
sys.stdout.reconfigure(encoding="utf8")
from faster_whisper import WhisperModel
import soundfile as sf, numpy as np
from scipy.signal import resample_poly
m = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=3); x, sr = sf.read("audio/vocals_only.wav"); x = resample_poly(x.mean(1), 1, sr // 16000).astype("float32"); c = json.load(open("src/cues.json")); P = json.load(open("pack.json", encoding="utf8")); lang = sys.argv[1] if len(sys.argv) > 1 else None
def t(a, b, l): return " ".join(s.text for s in m.transcribe(x[int(a * 16000):int(b * 16000)], language=l, beam_size=5, temperature=0, max_new_tokens=60, condition_on_previous_text=False)[0]).strip()
s = {k: (v[0] / 30, (v[0] + v[1]) / 30) for k, v in c["sections"].items()}; b = 43 / 30
print("hook", t(*s["hook"], "en")); print("easy", t(*s["easy"], lang)); print("ask", t(*s["ask"], "en"))
for i in range(0, 8, 2): print("EN", i, t(s["english"][0] + i * b, s["english"][0] + (i + 2) * b, "en")); print("SUNG", i, t(s["sung"][0] + i * b - .1, s["sung"][0] + (i + 2) * b, lang), "|", " ".join(w[1] or w[0] for v in P["verse"][i:i + 2] for w in v["words"]))
for i in range(0, 8, 4): print("DRILL", i, t(s["drill"][0] + i * b, s["drill"][0] + (i + 4) * b, lang))
print("CHORUS", t(s["chorus"][0], s["chorus"][1], lang))
