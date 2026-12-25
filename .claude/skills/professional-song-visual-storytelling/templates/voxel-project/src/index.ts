import React from "react";
import { Composition, registerRoot } from "remotion";
import { DUR, FPS, FRAMES, SIZE } from "./engine/clock";
import { View } from "./engine/View";
import { makeFilm } from "./film";
const Film: React.FC = () => React.createElement(View, { make: makeFilm });
registerRoot(() => React.createElement(Composition, { id: "MusicVideo", component: Film, durationInFrames: FRAMES, fps: FPS, width: SIZE[0], height: SIZE[1] }));
void DUR;
