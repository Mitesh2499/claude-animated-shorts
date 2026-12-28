import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { FPS, FRAMES } from "./engine/clock";
import { Fonts } from "./engine/stage";
import { Film } from "./film";
import { Design, DESIGN } from "./design";
const Whole: React.FC = () => <AbsoluteFill><Fonts /><Film /></AbsoluteFill>;
registerRoot(() => <><Composition id="Puppet" component={Whole} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} /><Composition id="Design" component={Design} durationInFrames={1} fps={30} width={DESIGN[0]} height={DESIGN[1]} /></>);
