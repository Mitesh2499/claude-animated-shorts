// The only clock. Everything in film.ts asks here; nothing in film.ts contains a typed-in second. Regenerate with storyboard.py timeline.
import T from "../timeline.json";
import { clamp } from "./core";
export const FPS = T.fps, FRAMES = T.frames, DUR = T.frames / T.fps, SIZE: [number, number] = ({ "9:16": [1080, 1920], "1:1": [1080, 1080], "16:9": [1920, 1080], "4:5": [1080, 1350] } as any)[T.aspect];
export const scene = (id: string) => { const s = T.scenes.find((x) => x.id === id); if (!s) throw new Error("no scene " + id); const t0 = s.from / T.fps, t1 = s.to / T.fps; return { t0, t1, at: (k: number) => t0 + (t1 - t0) * k, k: (t: number) => clamp((t - t0) / (t1 - t0)) }; };
/** time of a named sync point: { "t": 12.0, "cue": "lamp-dies", "do": "..." } in storyboard.json */
export const cue = (name: string) => { for (const s of T.scenes) for (const v of s.sync as any[]) if (v.cue === name) return v.f / T.fps; throw new Error("no cue " + name); };
export const energy = (t: number) => { const v = T.energy.values as number[], x = clamp(t * T.energy.hz, 0, v.length - 1), i = Math.floor(x); return v[i] + ((v[Math.min(v.length - 1, i + 1)] ?? v[i]) - v[i]) * (x - i); };
/** 1 on a beat, decaying: for small light swells only, never for camera or characters */
export const pulse = (t: number, decay = 5) => { let b = -9; for (const x of T.beats as number[]) if (x <= t) b = x; else break; return Math.exp(-(t - b) * decay); };
/** start and end of the n-th sung word that matches */
export const word = (w: string, n = 0) => { const n1 = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, ""), m = (T.words as any[]).filter((x) => n1(x.w) === n1(w))[n]; if (!m) throw new Error(`'${w}' is not sung (${n})`); return m as { t0: number; t1: number }; };
