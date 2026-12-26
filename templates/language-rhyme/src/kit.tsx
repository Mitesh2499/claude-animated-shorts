// Small helpers: everything is a pure function of the frame. PACK = the language, CUES = the sound grid (audio/song.py).
import React from "react";
import pack from "../pack.json"; import cues from "./cues.json";
export const PACK = pack as any, CUES = cues as any;
export const W = 1080, H = 1920, FPS = 30, BAR: number = CUES.bar, BEAT = BAR / 4;
export const INK = "#2b1a33";
export type V = [number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const out = (x: number) => 1 - (1 - clamp(x)) ** 3;
export const back = (x: number) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
export const ramp = (f: number, a: number, b: number) => clamp((f - a) / (b - a || 1));
/** keyed value: [[frame, value], ...] with smooth steps */
export const key = (f: number, k: V[]) => { if (f <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return lerp(k[i - 1][1], k[i][1], ease(ramp(f, k[i - 1][0], k[i][0]))); return k[k.length - 1][1]; };
export const bob = (f: number, per = 1) => Math.abs(Math.sin((Math.PI * f) / (BEAT * per)));
export const sway = (f: number, per = 2, ph = 0) => Math.sin((Math.PI * f) / (BEAT * per) + ph);
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const blink = (f: number, s = 0) => { const k = (f + s * 37) % 97; return k < 5 ? [0.6, 0.1, 0.05, 0.3, 0.8][k] : 1; };
export const mouthAt = (who: "kid" | "elder", f: number): number => CUES.mouth[who][Math.max(0, Math.min(CUES.frames - 1, Math.round(f)))] || 0;
/** hit = quick squash that rings out; use for landings */
export const hit = (f: number, at: number, amp = 0.14) => (f < at ? 0 : amp * Math.exp(-(f - at) / 5) * Math.cos((f - at) * 0.75));
export const G: React.FC<{ x?: number; y?: number; s?: number; sx?: number; sy?: number; r?: number; o?: number; children?: React.ReactNode }> = ({ x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0, o, children }) =>
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * sx} ${s * sy})`} opacity={o}>{children}</g>;
export const Cam: React.FC<{ x: number; y: number; z: number; r?: number; children: React.ReactNode }> = ({ x, y, z, r = 0, children }) =>
  <g transform={`translate(540 1050) rotate(${r}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
export const uid = () => "u" + React.useId().replace(/[^a-z0-9]/gi, "");
export const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255))); return `rgb(${c.join(",")})`; };
export const Rays: React.FC<{ x: number; y: number; n?: number; r?: number; rot?: number; c: string; o?: number; r0?: number }> = ({ x, y, n = 16, r = 1700, rot = 0, c, o = 1, r0 = 0 }) =>
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, d = Math.PI / n / 2; return <path key={i} d={`M${Math.cos(a - d * .5) * r0} ${Math.sin(a - d * .5) * r0} L${Math.cos(a - d) * r} ${Math.sin(a - d) * r} L${Math.cos(a + d) * r} ${Math.sin(a + d) * r}Z`} fill={c} />; })}</g>;
export const Puff: React.FC<{ x: number; y: number; k: number; s?: number; c?: string }> = ({ x, y, k, s = 1, c = "#fff" }) => k <= 0 || k >= 1 ? null :
  <g opacity={1 - k * k}>{[-2, -1, 0, 1, 2].map((i) => <circle key={i} cx={x + i * 46 * s * (0.5 + out(k))} cy={y - (2 - Math.abs(i)) * 14 * s - 26 * s * k} r={(30 - Math.abs(i) * 5) * s * (0.5 + out(k) * .7)} fill={c} stroke={INK} strokeWidth={5} />)}</g>;
export const CONF = ["#ff4f7b", "#ffd23f", "#2fd3c4", "#5b8cff", "#ff8a3d", "#a66bff", "#7ddf64"];
export const Confetti: React.FC<{ f: number; n?: number; top?: number; seed?: number }> = ({ f, n = 60, top = 560, seed = 0 }) => <g>{Array.from({ length: n }, (_, i) => {
  const a = rnd(i + seed), sp = 5 + rnd(i * 3 + 1) * 6, y = top + ((a * 1500 + f * sp) % 1450), x = rnd(i * 7 + 2) * 1080 + Math.sin(f / 9 + i) * 26;
  return <rect key={i} x={-10} y={-6} width={20} height={12} rx={3} fill={CONF[i % 7]} transform={`translate(${x} ${y}) rotate(${f * 9 + i * 50}) scale(1 ${Math.cos(f / 4 + i)})`} />; })}</g>;
