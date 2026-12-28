// Mouths. voice.json comes from scripts/voice.py: how loud (o) and how wide or round (w) the voice is, 60 times a second, and who speaks when.
import V from "../voice.json";
import { clamp, mix, rnd, smooth } from "./kit";
const at = (L: number[], t: number) => { const x = clamp(t * V.hz, 0, L.length - 1), i = Math.floor(x); return mix(L[i], L[Math.min(L.length - 1, i + 1)], x - i); };
export const says = (who: string, t: number) => (V.who as [number, number, string][]).some(([a, b, n]) => n === who && t >= a - 0.03 && t < b + 0.05);
/** drawn on twos: a mouth holds its shape for 2 frames, as in cut-out films */
export const talk = (who: string, t: number) => { const q = Math.floor(t * 15 + 0.001) / 15; if (!says(who, t)) return { open: 0 }; const o = at(V.o as number[], q + 0.02), w = at(V.w as number[], q + 0.02); return { open: o < 0.1 ? 0 : 0.14 + 0.78 * o, wide: w }; };
export const loud = (t: number) => at(V.o as number[], t);
/** eyes shut for a moment every 2-5 s, each person at other times */
export const blink = (t: number, seed: number) => { const c = Math.floor(t / 2.7), a = c * 2.7 + 0.4 + 1.9 * rnd(seed, c); return t > a && t < a + 0.17 ? Math.sin(((t - a) / 0.17) * Math.PI) ** 0.5 : 0; };
/** small nods on loud syllables */
export const nod = (who: string, t: number, a = 3) => (says(who, t) ? a * (at(V.o as number[], t - 0.05) - 0.35) + Math.sin(t * 3.1) * a * 0.35 : Math.sin(t * 1.3) * 0.8);
export { smooth };
