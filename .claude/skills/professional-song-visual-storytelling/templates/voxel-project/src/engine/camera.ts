// One continuous camera through time-stamped keys. Vectors may be functions of time (to ride with a character).
import * as THREE from "three";
import { clamp } from "./core";
type V = [number, number, number] | ((t: number) => THREE.Vector3);
/** hold: the move comes to rest here. focus: point kept sharp (default: look). blur: lens radius in blocks (0 = all sharp, 0.03 gentle, 0.12 strong) */
export type Key = { t: number; pos: V; look: V; fov?: number; roll?: number; blur?: number; focus?: V; hold?: boolean };
const ev = (v: V, t: number) => (typeof v === "function" ? v(t) : new THREE.Vector3(...v));
const herm = (p0: number, p1: number, m0: number, m1: number, u: number, h: number) => { const a = u * u, b = a * u; return (2 * b - 3 * a + 1) * p0 + (b - 2 * a + u) * h * m0 + (3 * a - 2 * b) * p1 + (b - a) * h * m1; };
/** monotone (Fritsch-Carlson) tangents: smooth through keys, never overshoots past one */
const interp = (T: number[], Y: number[], hold: boolean[], t: number) => {
  const n = T.length; if (t <= T[0]) return Y[0]; if (t >= T[n - 1]) return Y[n - 1]; let i = 0; while (t > T[i + 1]) i++; const sl = (k: number) => (Y[k + 1] - Y[k]) / (T[k + 1] - T[k]);
  const tan = (k: number) => { if (hold[k] || k === 0 || k === n - 1) return 0; const a = sl(k - 1), b = sl(k); if (a * b <= 0) return 0; const h0 = T[k] - T[k - 1], h1 = T[k + 1] - T[k], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / a + w2 / b); }; const h = T[i + 1] - T[i]; return herm(Y[i], Y[i + 1], tan(i), tan(i + 1), (t - T[i]) / h, h);
};
export type Shot = { pos: THREE.Vector3; look: THREE.Vector3; focus: THREE.Vector3; fov: number; roll: number; blur: number };
export const cameraAt = (K: Key[], t: number, handheld = 0.012): Shot => {
  const T = K.map((k) => k.t), H = K.map((k) => !!k.hold); for (let i = 1; i < T.length; i++) if (T[i] <= T[i - 1]) throw new Error(`camera key ${i} at ${T[i]} s is not after ${T[i - 1]} s`);
  const vec = (f: (k: Key) => V) => { const P = K.map((k) => ev(f(k), t)); return new THREE.Vector3(interp(T, P.map((p) => p.x), H, t), interp(T, P.map((p) => p.y), H, t), interp(T, P.map((p) => p.z), H, t)); }, num = (f: (k: Key) => number) => interp(T, K.map(f), H, t);
  const s = { pos: vec((k) => k.pos), look: vec((k) => k.look), focus: vec((k) => k.focus ?? k.look), fov: num((k) => k.fov ?? 45), roll: num((k) => k.roll ?? 0), blur: num((k) => k.blur ?? 0.02) }; const d = clamp(s.pos.distanceTo(s.look) / 10, 0.02, 1) * handheld * 4;
  s.pos.x += Math.sin(t * 0.83) * d; s.pos.y += Math.sin(t * 0.61 + 2) * d * 0.7; return s;
};
