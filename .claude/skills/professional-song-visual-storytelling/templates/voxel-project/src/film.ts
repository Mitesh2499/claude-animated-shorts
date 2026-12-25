// Starter film: proves the project renders. Replace the set, the action and the keys with your storyboard
// (a complete example is examples/lantern-road/film.ts in the skill). Times come only from scene() / cue() / word().
import * as THREE from "three";
import bible from "../bible.json";
import { DUR, word } from "./engine/clock";
import { noise2, rnd, U } from "./engine/core";
import { cameraAt, Key } from "./engine/camera";
import { Character, Look } from "./engine/character";
import { MOODS, particles, Sky } from "./engine/sky";
import { plants, Voxels } from "./engine/voxels";
import type { Film } from "./engine/View";
void word; // wordBlocks(text).reveal((t - word("...").t0) / 0.4) builds a sung word in the world

export const makeFilm = (): Film => {
  const world = new THREE.Scene(), sky = new Sky(world), land = new Voxels(), tufts: number[][] = [], h = (x: number, z: number) => Math.floor(noise2(x * 0.08, z * 0.08) * 5 * Math.min(1, Math.hypot(x, z) / 14));
  for (let x = -40; x <= 40; x++) for (let z = -60; z <= 12; z++) { for (let y = h(x, z) - 2; y <= h(x, z); y++) land.set(x, y, z, y === h(x, z) ? "grass" : "dirt"); if (rnd(x, z) > 0.4 && !(Math.abs(x) < 5 && z > -3)) tufts.push([x + rnd(x, z, 1), h(x, z) + 1, z + rnd(x, z, 2), 0.8]); }
  const dust = particles(120, { color: "#ffe3a0", size: 0.05, box: [20, 10, 20], vel: [0.3, 0.1, 0.4], sway: 0.4 }); world.add(land.mesh(), plants("tuft", tufts), dust.mesh);
  const cast = Object.values(bible.characters).map((c) => new Character(c.name, c.look as unknown as Look)); cast.forEach((c) => world.add(c.root));
  const keys: Key[] = [{ t: 0, pos: [3, 2.4, 5], look: [0, 2.2, 0], fov: 42, blur: 0.04 }, { t: DUR, pos: [-2, 3, 7], look: [0, 2.4, -2], fov: 45, blur: 0.04 }];
  return { frame: (t) => { U.uT.value = t; const m = MOODS.golden, shot = cameraAt(keys, t); cast.forEach((c, i) => c.pose(t, new THREE.Vector3((i - (cast.length - 1) / 2) * 1.8, 1, 0), 0.3)); sky.apply(m, new THREE.Vector3(), shot.pos); dust.update(t, shot.pos); return { a: { scene: world, shot, exposure: m.exposure, saturation: m.saturation } }; } };
};
