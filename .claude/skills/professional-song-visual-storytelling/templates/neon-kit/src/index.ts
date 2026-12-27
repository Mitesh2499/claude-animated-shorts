// Neon-lyrics look: same engine and clock as the voxel look, but the letter font must be ready before the film is built.
import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender, registerRoot, staticFile } from "remotion";
import { FPS, FRAMES, SIZE } from "./engine/clock";
import { View } from "./engine/View";
import { makeFilm } from "./film";
const Film: React.FC = () => { const [ok, set] = useState(false), [h] = useState(() => delayRender("letter font")); useEffect(() => { new FontFace("Neon", `url(${staticFile("fonts/Baloo2.ttf")})`, { weight: "400 800" }).load().then((f) => { (document.fonts as any).add(f); set(true); continueRender(h); }); }, []); return ok ? React.createElement(View, { make: makeFilm }) : null; };
registerRoot(() => React.createElement(Composition, { id: "MusicVideo", component: Film, durationInFrames: FRAMES, fps: FPS, width: SIZE[0], height: SIZE[1] }));
