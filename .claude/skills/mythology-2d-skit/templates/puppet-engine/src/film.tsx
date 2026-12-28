// Starter: two speakers, two shots. One component per shot; times come from shots.json (scene, cue) and from the voice. A finished film to read: examples/vardaan/film.tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, cue, scene } from "./engine/clock";
import { G, mix, settle } from "./engine/kit";
import { Brahma, Pose, Vishnu } from "./engine/people";
import { Clouds, Hoods, Milk, Palace, Sky } from "./engine/sets";
import { Drift, Layer, Paper, Stage, Sticker } from "./engine/stage";
import { blink, loud, nod, says, talk } from "./engine/voice";
type S = { t: number; u: number; L: number };
const face = (who: string, t: number, x: Partial<Pose> = {}): Partial<Pose> & { t: number } => ({ t, ...talk(who, t), ...x, lid: Math.max(x.lid ?? 0, blink(t, who.length + who.charCodeAt(0))), tilt: (x.tilt ?? 0) + nod(who, t), brow: (x.brow ?? 0) + (says(who, t) ? 0.35 * loud(t) : 0) });
const Ask: React.FC<S> = ({ t, u, L }) => { const k = settle(t, cue("hand")); return <Stage t={t} cam={{ z: 1 + 0.06 * (u / L) }}><Layer d={0.1} blur={9}><Sky id="v" c={["#ff7ab0", "#ffa88a", "#ffd86a", "#fff0b0"]} /><Clouds t={t} y={500} c="#fff6ea" d="#ffb0a0" /></Layer><Layer d={0.4} blur={9}><Milk t={t} y={1240} /></Layer><Layer d={0.85} blur={3}><G x={600} y={1560}><Hoods t={t} s={1.7} /></G></Layer><Layer><G x={540} y={2000} s={1.3}><Vishnu {...face("vishnu", t, { look: [-0.7, 0], turn: -0.3 })} fL={{ to: [-250, mix(-470, -640, k)], g: "flat", r: 190, bend: -1, flip: true }} /></G></Layer></Stage>; };
const Answer: React.FC<S> = ({ t, u, L }) => <><Stage t={t} cam={{ z: 1 + 0.08 * (u / L) }}><Layer d={0.1} blur={10}><Sky id="b" c={["#1f8af0", "#66d0ff", "#c8f6ff", "#fff2c8"]} /><Clouds t={t} y={420} seed={3} /></Layer><Layer d={0.4} blur={10}><Palace x={830} y={1120} s={0.95} t={t} /><Milk t={t} y={1240} /></Layer><Layer><G x={540} y={1600} s={1.5}><Brahma {...face("brahma", t, { angry: -1, smile: 0.5, sweat: 0.05 + 0.4 * u, look: [0.8, 0] })} /></G></Layer><Layer d={1.3}><Drift t={t} n={10} s={1.3} /></Layer></Stage><svg viewBox="0 0 1080 1920" style={{ position: "absolute" }}><Sticker t={t} at={2.3} x={540} y={420} text="...!" /></svg></>;
const SHOTS: [string, React.FC<S>][] = [["ask", Ask], ["answer", Answer]];
export const Film: React.FC = () => { const f = useCurrentFrame(), t = f / FPS, [id, Shot] = SHOTS[Math.max(0, SHOTS.findIndex(([n]) => f < Math.round(scene(n).t1 * FPS)))], s = scene(id); return <AbsoluteFill><Shot t={t} u={t - s.t0} L={s.t1 - s.t0} /><Paper /></AbsoluteFill>; };
