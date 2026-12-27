import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import T from "./timeline.json";
import { FPS, FRAMES, SIZE } from "./engine/clock";
import { smooth } from "./engine/core";
import { View } from "./engine/View";
import { makeFilm } from "./film";
/** optional words over a shot ("text" in shots.json): two lines at most, inside the safe area */
const Titles: React.FC = () => { const t = useCurrentFrame() / FPS, s = (T.scenes as any[]).find((x) => x.text && t >= x.from / FPS && t < x.to / FPS); if (!s) return null; const a = s.from / FPS + 0.25, b = s.to / FPS - 0.35, k = smooth(a, a + 0.5, t) * (1 - smooth(b, b + 0.3, t)); return React.createElement(AbsoluteFill, { style: { top: "15%", padding: "0 7%", color: "#fff", font: `800 ${Math.round(SIZE[0] * 0.074)}px/1.15 'Segoe UI', 'Nirmala UI', sans-serif`, letterSpacing: "-0.01em", whiteSpace: "pre-line", textShadow: "0 2px 22px rgba(0,0,0,.65), 0 1px 3px rgba(0,0,0,.7)", opacity: k, transform: `translateY(${(1 - k) * 14}px)` } }, s.text); };
const Film: React.FC = () => React.createElement(AbsoluteFill, null, React.createElement(View, { make: makeFilm }), React.createElement(Titles));
registerRoot(() => React.createElement(Composition, { id: "RealFilm", component: Film, durationInFrames: FRAMES, fps: FPS, width: SIZE[0], height: SIZE[1] }));
