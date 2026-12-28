// The only clock. Everything in film.tsx asks here; nothing in film.tsx contains a typed-in second. Regenerate with plan.py.
import T from "../timeline.json";
import { clamp } from "./kit";
export const FPS = T.fps, FRAMES = T.frames, DUR = T.frames / T.fps, SIZE: [number, number] = ({ "9:16": [1080, 1920], "1:1": [1080, 1080], "16:9": [1920, 1080], "4:5": [1080, 1350] } as any)[T.aspect];
export const scene = (id: string) => { const s = (T.scenes as any[]).find((x) => x.id === id); if (!s) throw new Error("no scene " + id); const t0 = s.from / T.fps, t1 = s.to / T.fps; return { t0, t1, at: (k: number) => t0 + (t1 - t0) * k, k: (t: number) => clamp((t - t0) / (t1 - t0)) }; };
export const cue = (name: string) => { for (const s of T.scenes as any[]) for (const v of s.sync as any[]) if (v.cue === name) return v.f / T.fps; throw new Error("no cue " + name); };
