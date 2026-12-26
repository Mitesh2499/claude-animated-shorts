// The edit: which picture is on, and the joins between them. The board stays on top of everything.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { CUES, BAR, ramp, ease, clamp, PACK, CONF, INK } from "./kit";
import { YardAct, VerseScene, SungScene, Chorus } from "./scenes";
import { Board } from "./board";
const h = delayRender("font"); const ff = new FontFace("Lang", `url(${staticFile("fonts/" + (PACK.font || "Baloo2.ttf"))})`, { weight: "400 800" });
ff.load().then((x) => { (document.fonts as any).add(x); continueRender(h); });
const S = CUES.sections; type Join = "left" | "right" | "up" | "iris" | "blinds";
const JOINS: Join[] = ["iris", "left", "right", "up", "iris", "blinds", "left", "up"];
const CLIPS: { a: number; join: Join; el: (f: number, l: number) => React.ReactNode }[] = [
  { a: 0, join: "left", el: (f) => <YardAct f={f} /> },
  ...Array.from({ length: 8 }, (_, i) => ({ a: S.english[0] + i * BAR, join: JOINS[i], el: (f: number, l: number) => <VerseScene i={i} f={f} l={l} /> })),
  ...Array.from({ length: 4 }, (_, i) => ({ a: S.sung[0] + i * 2 * BAR, join: (["blinds", "right", "iris", "left"] as Join[])[i], el: (f: number, l: number) => <SungScene i={i} f={f} l={l} /> })),
  { a: S.chorus[0], join: "iris", el: (f, l) => <Chorus f={f} l={l} /> },
  { a: CUES.frames, join: "blinds", el: (f) => <YardAct f={Math.max(0, f - CUES.frames)} /> },          // the hook again = a clean loop
];
const PRE = 7, POST = 2;                                                        // the join is over 2 frames after the beat
export const Film: React.FC = () => { const f = useCurrentFrame();
  const last = CUES.frames - 1, i = CLIPS.reduce((k, c, j) => (f >= c.a - PRE ? j : k), 0), c = CLIPS[i], final = i === CLIPS.length - 1;
  const k = i === 0 ? 1 : clamp((f - (c.a - PRE) + 1) / (final ? PRE : PRE + POST)), e = ease(k), prev = k < 1 ? CLIPS[i - 1] : null;
  const dir: any = { left: [1080, 0], right: [-1080, 0], up: [0, 1920] }, v = dir[c.join];
  return <AbsoluteFill style={{ background: "#ffd23f" }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    {prev && <g transform={v ? `translate(${-v[0] * e} ${-v[1] * e})` : undefined}>{prev.el(f, f - prev.a)}</g>}
    <defs><clipPath id="join">{c.join === "iris" ? <circle cx={540} cy={1080} r={1330 * e} /> : Array.from({ length: 8 }, (_, j) => <rect key={j} x={j * 135 - 1} y={0} width={137 * clamp(k * 1.7 - j * .1)} height={1920} />)}</clipPath></defs>
    <g transform={v && k < 1 ? `translate(${v[0] * (1 - e)} ${v[1] * (1 - e)})` : undefined} clipPath={!v && k < 1 ? "url(#join)" : undefined}>{c.el(f, Math.max(0, f - c.a))}</g>
    {prev && c.join === "iris" && <circle cx={540} cy={1080} r={1330 * e} fill="none" stroke={CONF[i % 7]} strokeWidth={44 * (1 - k) + 14} />}{prev && c.join === "blinds" && Array.from({ length: 8 }, (_, j) => { const u = clamp(k * 1.7 - j * .1); return u > 0 && u < 1 && <rect key={j} x={j * 135 + 137 * u - 9} width={18} height={1920} fill={CONF[j % 7]} />; })}
    <Board f={final && f >= last - 2 ? 0 : f} />
  </svg></AbsoluteFill>; };
