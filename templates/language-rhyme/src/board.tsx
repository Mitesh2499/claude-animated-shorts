// The sign board: cream for questions and drills, navy for the karaoke. Text always fits (measured with the real font).
import React from "react";
import { PACK, CUES, INK, BAR, back, out, clamp, ramp } from "./kit";
export const FONT = "Lang, 'Nirmala UI', 'Yu Gothic', 'Malgun Gothic', 'Leelawadee UI', Ebrima, sans-serif";
let ctx: CanvasRenderingContext2D | null = null;
export const wid = (s: string, size: number, w = 800) => { ctx = ctx || document.createElement("canvas").getContext("2d")!; ctx.font = `${w} ${size}px ${FONT}`; return ctx.measureText(s).width; };
const fit = (s: string, size: number, max: number, w = 800) => Math.min(size, (size * max) / wid(s, size, w));
const TEAL = "#00787c", NAVY = "#16243f", ORANGE = "#e8430c";
const T: React.FC<{ x?: number; y: number; s: number; c: string; w?: number; a?: any; children: React.ReactNode }> = ({ x = 540, y, s, c, w = 800, a = "middle", children }) => <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} fontFamily={FONT}>{children}</text>;
const Pop: React.FC<{ k: number; y: number; x?: number; children: React.ReactNode }> = ({ k, y, x = 540, children }) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * back(k)}) translate(${-x} ${-y})`} opacity={clamp(k * 3)}>{children}</g>;
export const Y0 = 262, BH = 312;
const Frame: React.FC<{ navy: boolean; children: React.ReactNode; s: number }> = ({ navy, children, s }) => { const a = navy ? "#ffb81c" : "#00838a", b = navy ? "#0d2348" : "#fff6e2", c = navy ? "#2fd3c4" : "#ffb81c";
  return <g transform={`translate(540 ${Y0 + BH / 2}) scale(${s}) translate(-540 ${-Y0 - BH / 2})`}><rect x={46} y={Y0 + 14} width={988} height={BH} rx={40} fill="#2b1a33" opacity={.28} /><rect x={46} y={Y0} width={988} height={BH} rx={40} fill={a} stroke={INK} strokeWidth={6} /><rect x={62} y={Y0 + 16} width={956} height={BH - 32} rx={27} fill={b} /><rect x={74} y={Y0 + 28} width={932} height={BH - 56} rx={18} fill="none" stroke={c} strokeWidth={4} />
    {[[80, Y0 + 34], [1000, Y0 + 34], [80, Y0 + BH - 34], [1000, Y0 + BH - 34]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={14} fill="#ff4f7b" stroke={a} strokeWidth={6} /></g>)}{children}</g>; };
const Karaoke: React.FC<{ f: number; words: any[]; times: number[][]; small?: boolean }> = ({ f, words, times }) => {
  const nat = PACK.nativeScript, rowsNat = nat && words.some((w) => w[1]);
  const nS = (z: number) => Math.max(46, z * .5), gS = (z: number) => Math.max(44, z * .56); let s = 100; const gap = 34, col = (z: number) => words.map((w) => Math.max(wid(w[0], z), wid(w[1] || "", nS(z), 600), wid(w[2], gS(z), 700))), tot = (z: number) => col(z).reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  while (tot(s) > 890 && s > 40) s -= 2; const c = col(s); let x = 540 - tot(s) / 2; const y1 = Y0 + (rowsNat ? 114 : 150);
  return <g>{words.map((w, i) => { const cx = x + c[i] / 2; x += c[i] + gap; const on = f >= times[i][0] - 1 && f < times[i][1] - .5, done = f >= times[i][0] - 1, k = clamp((f - times[i][0] + 1) / 5), tw = wid(w[0], s);
    return <g key={i}>{on && <rect x={cx - tw / 2 - 14} y={y1 - s * .82} width={tw + 28} height={s * 1.12} rx={16} fill="#ffcf24" stroke={INK} strokeWidth={5} transform={`translate(${cx} ${y1 - s * .3}) scale(${.86 + .14 * back(k)}) translate(${-cx} ${-y1 + s * .3})`} />}
      <T x={cx} y={y1} s={s} c={on ? "#0d2348" : done ? "#ffcf24" : "#ffe9a3"}>{w[0]}</T>{rowsNat && <T x={cx} y={y1 + 76} s={nS(s)} c="#8fd6ff" w={600}>{w[1]}</T>}<T x={cx} y={y1 + (rowsNat ? 134 : 84)} s={gS(s)} c="#fff" w={700}>{w[2]}</T></g>; })}</g>;
};
export const Board: React.FC<{ f: number }> = ({ f }) => {
  const S = CUES.sections, at = (k: string) => f >= S[k][0], ord = ["hook", "easy", "drill", "twist", "ask", "english", "sung", "chorus"], sec = [...ord].reverse().find(at) || "hook", l = f - S[sec][0], bi = Math.floor(l / BAR), lb = l - bi * BAR, m = Y0 + BH / 2;
  const Easy = (o: any, k: number) => { const s = fit(o.t, 128, 880), sub = fit(`${o.g}  ${o.n}`, 60, 820, 600); return <Pop k={k} y={m}><T y={m + 6} s={s} c={TEAL}>{o.t}</T><text x={540} y={m + 86} textAnchor="middle" fontFamily={FONT} fontSize={sub}><tspan fill={NAVY} fontWeight={700}>{o.g}</tspan>{o.n && <tspan fill="#6b5f74" fontWeight={600} dx={18}>{o.n}</tspan>}</text></Pop>; };
  let body: React.ReactNode, pulse = 1 + .035 * (1 - out(lb / 7)), navy = false;
  if (sec === "hook") { const s = fit(PACK.hook.big, 116, 880); pulse = 1; body = <><T y={m + 4} s={s} c={TEAL}>{PACK.hook.big}</T><T y={m + 82} s={fit(PACK.hook.small, 62, 860, 700)} c={NAVY} w={700}>{PACK.hook.small}</T></>; }
  else if (sec === "easy") body = Easy(PACK.easy, ramp(l, 0, 7));
  else if (sec === "drill") { const w = PACK.words[Math.min(7, bi)], h = BAR / 2, k = ramp(lb, h - 3, h + 4), nat = PACK.nativeScript && w.n, s1 = fit(w.en, 118, 850), n0 = 70, s2 = Math.min(138, 138 * 850 / (wid(w.t, 138) + (nat ? 26 + wid(w.n, n0, 700) : 0))), tw = wid(w.t, s2), nw = nat ? 26 + wid(w.n, n0 * s2 / 138, 700) : 0, x0 = 540 - (tw + nw) / 2; pulse = 1 + .035 * (1 - out((lb >= h ? lb - h : lb) / 7));
    body = <><Pop k={ramp(lb, -3, 4)} y={Y0 + 100}><T y={Y0 + 134} s={s1} c={NAVY}>{w.en}</T></Pop><Pop k={k} y={Y0 + 220}><T x={x0} y={Y0 + 258} s={s2} c={TEAL} a="start">{w.t}</T>{nat && <T x={x0 + tw + 26} y={Y0 + 254} s={n0 * s2 / 138} c="#6b5f74" w={700} a="start">{w.n}</T>}</Pop></>; }
  else if (sec === "twist") { pulse = bi === 1 || bi === 2 ? pulse : 1; body = bi < 2 ? <><T y={bi ? m - 14 : m + 34} s={bi ? 92 : 128} c={NAVY}>{PACK.twist.wait}</T>{bi === 1 && <Pop k={ramp(lb, 0, 6)} y={m + 60}><T y={m + 88} s={fit(PACK.twist.line, 118, 880)} c={ORANGE}>{PACK.twist.line}</T></Pop>}</> : Easy(PACK.twist.yes, ramp(l - 2 * BAR, 0, 7)); }
  else if (sec === "ask") { pulse = 1; body = <><T y={m - 10} s={fit(PACK.ask.a, 100, 880)} c={NAVY}>{PACK.ask.a}</T><Pop k={ramp(l, 24, 31)} y={m + 60}><T y={m + 88} s={fit(PACK.ask.b, 108, 880)} c={TEAL}>{PACK.ask.b}</T></Pop></>; }
  else if (sec === "english") { const v = PACK.verse[Math.min(7, bi)], parts = v.en.split(/(\[.*?\])/).filter(Boolean), plain = v.en.replace(/[[\]]/g, ""), s = fit(plain, 124, 870); body = <Pop k={ramp(lb, -2, 5)} y={m}><text x={540} y={m + s * .32} textAnchor="middle" fontSize={s} fontWeight={800} fontFamily={FONT} fill={NAVY} style={{ whiteSpace: "pre" }}>{parts.map((p: string, i: number) => <tspan key={i} fill={p[0] === "[" ? ORANGE : NAVY}>{p.replace(/[[\]]/g, "")}</tspan>)}</text></Pop>; }
  else if (sec === "sung") { navy = true; const i = Math.min(7, bi); body = <Karaoke f={f} words={PACK.verse[i].words} times={CUES.words.sung[i]} />; }
  else { navy = true; const g = Math.floor(bi / 2); if (g < 2) { const a = PACK.words.slice(g * 4, g * 4 + 4); body = <Karaoke f={f} words={a.map((w: any) => [w.t.toLowerCase(), w.n, w.en.toLowerCase()])} times={CUES.words.chorus.slice(g * 4, g * 4 + 4)} />; }
    else { const n = CUES.words.end.filter((t: number[]) => f >= t[0] - 1), k = n.length ? ramp(f, n[n.length - 1][0] - 1, n[n.length - 1][0] + 5) : 0; body = <Pop k={.45 + .55 * k} y={m}><T y={PACK.nativeScript ? m - 4 : m + 44} s={fit(PACK.chorus.end, 158, 880)} c="#ffcf24">{PACK.chorus.end}</T>{PACK.nativeScript && <T y={m + 90} s={72} c="#8fd6ff" w={700}>{PACK.chorus.endNative}</T>}</Pop>; } }
  return <g>{PACK.handle && <g><rect x={540 - wid(PACK.handle, 34, 700) / 2 - 26} y={194} width={wid(PACK.handle, 34, 700) + 52} height={54} rx={27} fill={INK} opacity={.85} /><T y={232} s={34} c="#fff" w={700}>{PACK.handle}</T></g>}<Frame navy={navy} s={pulse}>{body}</Frame></g>;
};
