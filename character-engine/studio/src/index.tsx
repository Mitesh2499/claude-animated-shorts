// Remotion side of the character engine: loads the engine as it is (the same files the browser demo uses), then asks the film for the picture at each frame.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Composition, cancelRender, continueRender, delayRender, registerRoot, staticFile, useCurrentFrame } from "remotion";
import T from "./timeline.json";
import V from "./voice.json";
import { film } from "./film";
const FILES = ["vendor/svg.min.js", "vendor/gsap.min.js", ...["core/geo", "core/paint", "library/assets", "library/looks", "library/props", "library/parts", "characters/krishna", "characters/figure", "characters/boy", "characters/shani", "animation/controller", "film/stage", "film/sets", "film/space"].map((f) => `src/${f}.js`)];
let ready: Promise<void> | null = null;
const load = () => (ready ??= (async () => { for (const f of FILES) await new Promise<void>((ok, bad) => { const s = document.createElement("script"); s.src = staticFile("ke/" + f); s.onload = () => ok(); s.onerror = () => bad(new Error("not loaded: " + f)); document.head.append(s); }); const font = new FontFace("Baloo", `url(${staticFile("fonts/Baloo2.ttf")})`, { weight: "400 800" }); (document.fonts as any).add(await font.load()); })());
const Soft: React.FC = () => { const box = useRef<HTMLDivElement>(null), F = useRef<any>(null), [on, setOn] = useState(false), [h] = useState(() => delayRender("engine", { timeoutInMilliseconds: 120000 })), frame = useCurrentFrame();
  useEffect(() => { load().then(() => { const w = window as any, draw = w.SVG().addTo(box.current).size(1080, 1920).viewbox(0, 0, 1080, 1920); F.current = new w.KE.Film(draw, T, V); film(F.current, w.KE); setOn(true); }).catch(cancelRender); }, []);
  useLayoutEffect(() => { if (!on) return; try { F.current.seek(frame / T.fps); } catch (e) { cancelRender(e as Error); } continueRender(h); }, [on, frame, h]);
  return <AbsoluteFill style={{ background: "#ffe9b8" }}><div ref={box} style={{ width: 1080, height: 1920 }} /></AbsoluteFill>; };
registerRoot(() => <Composition id="Soft" component={Soft} durationInFrames={T.frames} fps={T.fps} width={1080} height={1920} />);
