import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import T from "./timeline.json";
import { FPS, FRAMES, SIZE } from "./engine/clock";
import { smooth } from "./engine/core";
import { View } from "./engine/View";
import { makeFilm } from "./film";
/** end card: "title": ["NAME", "small line"] on a shot in shots.json. Gold letters that light up from left to right */
const Card: React.FC = () => { const t = useCurrentFrame() / FPS, s = (T.scenes as any[]).find((x) => x.title && t >= x.from / FPS && t < x.to / FPS); if (!s) return null; const u = t - s.from / FPS, [big, small] = s.title as string[], W = SIZE[0], k = smooth(0.05, 0.5, u), sh = -40 + 190 * smooth(0.3, 2.2, u); const gold = `linear-gradient(100deg, #fff6d0 ${sh - 12}%, #ffffff ${sh}%, #ffe9a0 ${sh + 12}%), linear-gradient(180deg, #fff3c4 0%, #ffd057 38%, #d98d1c 62%, #ffe08a 100%)`; const st: React.CSSProperties = { backgroundImage: gold, backgroundBlendMode: "soft-light", WebkitBackgroundClip: "text", color: "transparent", filter: `drop-shadow(0 ${W * 0.004}px ${W * 0.006}px rgba(40,18,0,.75)) drop-shadow(0 0 ${W * 0.03}px rgba(255,190,70,.4))` };
  return React.createElement(AbsoluteFill, { style: { alignItems: "center", top: "13.5%", fontFamily: "'Palatino Linotype', 'Nirmala UI', Georgia, serif", textAlign: "center", opacity: k, transform: `scale(${1.06 - 0.06 * smooth(0, 1.6, u)})` } }, React.createElement("div", { style: { ...st, fontWeight: 700, fontSize: W * Math.min(0.2, 1.02 / big.length), letterSpacing: W * 0.012, lineHeight: 1.05 } }, big), small ? React.createElement("div", { style: { ...st, fontWeight: 700, fontSize: W * 0.036, letterSpacing: W * 0.0075, marginTop: W * 0.012, opacity: smooth(0.7, 1.4, u) } }, small) : null); };
const Film: React.FC = () => React.createElement(AbsoluteFill, null, React.createElement(View, { make: makeFilm }), React.createElement(Card));
registerRoot(() => React.createElement(Composition, { id: "RealFilm", component: Film, durationInFrames: FRAMES, fps: FPS, width: SIZE[0], height: SIZE[1] }));
