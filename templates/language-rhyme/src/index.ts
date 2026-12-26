import React from "react"; import { Composition, registerRoot } from "remotion"; import { Film } from "./Film"; import { CUES } from "./kit";
registerRoot(() => React.createElement(Composition, { id: "LanguageRhyme", component: Film, durationInFrames: CUES.frames, fps: 30, width: 1080, height: 1920 }));
