# Every spoken line of the pack as edge-tts audio + word times.   py -3.10 audio/voices.py [--force]
# Kid = the English side, elder = the language being taught. Own recordings win: put audio/recorded/<id>.wav (mono or stereo).
# ids: hook easy d0e..d7e (English) d0t..d7t (target) twist yes ask v0e..v7e v0t..v7t end
import asyncio, inspect, json, os, subprocess, sys
import edge_tts
sys.stdout.reconfigure(encoding="utf8")
TPL = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ROOT = os.environ.get('FILM') or TPL   # FILM: the film folder, set by studio/film.mjs
P = json.load(open(os.path.join(ROOT, "pack.json"), encoding="utf8"))
OUT = os.path.join(ROOT, "audio", "voice"); os.makedirs(OUT, exist_ok=True)
FF = os.environ.get("FFMPEG") or "C:/Projects/claude-animated-shorts/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
KW = {"boundary": "WordBoundary"} if "boundary" in inspect.signature(edge_tts.Communicate).parameters else {}
nat = lambda o: o.get("say") or o.get("n") or o["t"]
clean = lambda s: s.replace("[", "").replace("]", "")
L = {"hook": ("kid", P["hook"]["say"]), "easy": ("elder", nat(P["easy"])), "twist": ("kid", P["twist"]["say"]),
     "yes": ("elder", nat(P["twist"]["yes"])), "ask": ("kid", P["ask"]["say"]), "end": ("elder", P["chorus"]["endSay"])}
for i, w in enumerate(P["words"]):
    L[f"d{i}e"] = ("kid", w["en"] + "?"); L[f"d{i}t"] = ("elder", nat(w) + "!")
for i, v in enumerate(P["verse"]):
    L[f"v{i}e"] = ("kid", clean(v["en"])); L[f"v{i}t"] = ("elder", v.get("say") or " ".join(w[1] or w[0] for w in v["words"]))

async def one(k, who, text, sem):
    v = P["voice"]; mp3, wav, js = (os.path.join(OUT, f"{k}.{e}") for e in ("mp3", "wav", "json"))
    key = [text, v[who], v[who + "Rate"], v[who + "Pitch"]]
    if "--force" not in sys.argv and os.path.exists(wav) and os.path.exists(js) and json.load(open(js, encoding="utf8"))["key"] == key: return
    async with sem:
        for a in range(6):
            try:
                c = edge_tts.Communicate(text, v[who], rate=v[who + "Rate"], pitch=v[who + "Pitch"], **KW); W = []
                with open(mp3, "wb") as f:
                    async for ch in c.stream():
                        if ch["type"] == "audio": f.write(ch["data"])
                        elif ch["type"] == "WordBoundary": W.append([ch["text"], ch["offset"] / 1e7, ch["duration"] / 1e7])
                if os.path.getsize(mp3) < 1000: raise RuntimeError("empty audio")
                subprocess.run([FF, "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", "48000", wav], check=True)
                json.dump({"key": key, "words": W}, open(js, "w", encoding="utf8"), ensure_ascii=False); print("ok", k, text, len(W)); return
            except Exception as e:
                print("retry", k, a, e); await asyncio.sleep(1.5 + a)
        raise SystemExit(f"no voice for {k}: {text}")

async def main():
    sem = asyncio.Semaphore(4); await asyncio.gather(*[one(k, *v, sem) for k, v in L.items()])
if __name__ == "__main__": asyncio.run(main())
