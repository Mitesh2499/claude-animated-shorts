// Starter for the neon-lyrics look: one wet street, one toy, the first words of the song on a marquee. Replace with your storyboard
// (complete example: examples/neon-thread/film.ts in the skill). Times come only from scene() / cue() / word().
import * as THREE from "three";
import T from "./timeline.json";
import { DUR } from "./engine/clock";
import { rnd } from "./engine/core";
import { cameraAt, Key } from "./engine/camera";
import type { Film } from "./engine/View";
import { marquee } from "./neon/letters";
import { bokeh, house, mirror, Night, rain, skyline } from "./neon/world";
import { Toy } from "./neon/toy";
export const makeFilm = (): Film => {
  const s = new THREE.Scene(), n = new Night(s), m = mirror(80, 80, { tiles: 1.1 }), r = rain(), b = bokeh(70, (i) => [(rnd(i) - 0.5) * 70, 2 + rnd(i, 1) * 14, -34 - rnd(i, 2) * 10]), h = house(7.5, 3), W = (T.words as { w: string; t0: number; t1: number }[]).slice(0, 4), e = Math.ceil(W.length / 2);
  h.group.position.z = -5; const sign = marquee([W.slice(0, e), W.slice(e)].filter((x) => x.length).map((x) => x.map((w) => ({ w: w.w, t: w }))), { size: 1 }); sign.group.scale.setScalar(Math.min(1, 5 / sign.width)); sign.group.position.set(0, 5, -4.6);
  const toy = new Toy({ skin: "#d99a66", hair: "#2a1620", top: "#ff3d8b", bottom: "#17b8a0", skirt: true, braid: true, bindi: true }); s.add(m.mesh, r.mesh, b.mesh, h.group, sign.group, toy.root, skyline(24, (i) => [(i - 12) * 5, -26 - rnd(i) * 10]));
  const keys: Key[] = [{ t: 0, pos: [1.5, 2, 9], look: [0, 3, 0], fov: 46, blur: 0.03 }, { t: DUR, pos: [-1, 1.6, 7], look: [0, 2.8, 0], fov: 46, blur: 0.03 }];
  return { frame: (t) => { const shot = cameraAt(keys, t); toy.pose(t, new THREE.Vector3(), 0.2, { mood: "smile" }); n.at(new THREE.Vector3(), shot.pos); m.update(t); r.update(t * 11, shot.look); b.update(t); sign.update(t); return { a: { scene: s, shot, exposure: 1.25, saturation: 1.12, bloom: 0.5, lift: 0.1 } }; } };
};
