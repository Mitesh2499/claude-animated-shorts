// Every join in engine/stage.ts, one world per two bars-ish, each labelled. Runs in a `new_project.py --example` project: copy over src/film.ts.
// Study piece: the labels are not lyrics. A real film may only show words from song.json.
import * as THREE from "three";
import bible from "../bible.json";
import T from "./timeline.json";
import { addPaint, rnd, U } from "./engine/core";
import { cameraAt, Key } from "./engine/camera";
import { Character, Look } from "./engine/character";
import { MOODS, Sky } from "./engine/sky";
import { landAt, popAt, sequence, signBoard, World } from "./engine/stage";
import { flyWord, plants, Voxels } from "./engine/voxels";
import { part } from "./engine/props";
import type { Film, Pic } from "./engine/View";

export const makeFilm = (): Film => {
  addPaint("pinkClay", (x, y, s) => ["#ff8fa3", "#ff9db0", "#f77f96"][Math.floor(rnd(x >> 1, y >> 1, s) * 3)]); addPaint("teal", (x, y, s) => ["#14b8a6", "#19c7b4", "#10a394"][Math.floor(rnd(x >> 1, y >> 1, s) * 3)]); addPaint("sunset", (x, y, s) => (y % 8 === 0 ? "#e2562b" : ["#ff8a3d", "#ff9a4a", "#ffa65c"][Math.floor(rnd(x >> 1, y >> 1, s) * 3)]));
  const beat = (T.beats as number[]), B = (i: number) => beat[i];
  const make = (ground: string, mood: string, keys: Key[], extra: (s: THREE.Scene) => ((t: number) => void) | void) => {
    const s = new THREE.Scene(), sky = new Sky(s), v = new Voxels(), c = new Character("Noor", bible.characters.noor.look as unknown as Look); for (let x = -22; x <= 22; x++) for (let z = -30; z <= 9; z++) v.set(x, -1, z, ground); s.add(v.mesh(), c.root); const up = extra(s);
    return (t: number): Pic => { U.uT.value = t; const m = MOODS[mood], shot = cameraAt(keys, t); c.expression = "smile"; c.pose(t, new THREE.Vector3(0, 0, 0), 0.2, { armR: -2.4 + Math.sin(t * 9) * 0.4 }); up?.(t); sky.apply(m, new THREE.Vector3(), shot.pos); return { scene: s, shot, exposure: m.exposure, saturation: m.saturation, lift: 0.15 }; };
  };
  const cam = (a: number, b: number, dx = 0.5, z = 7): Key[] => [{ t: a - 0.6, pos: [-dx, 1.9, z], look: [0, 1.9, 0], fov: 46 }, { t: b + 0.6, pos: [dx, 2.1, z - 0.7], look: [0, 1.9, 0], fov: 46 }];
  const label = (s: THREE.Scene, text: string, at: number, block = "red", o: any = {}) => { const w = flyWord(text, { block, size: 0.8, maxWidth: 3, glow: 0.4, ...o }); w.group.position.set(0, 3, 0); s.add(w.group); return (t: number) => w.update(Math.min(1, Math.max(0, (t - at) / 0.35 + 0.5))); };
  const I = [0, 4, 7, 10, 14, 19, 23, 27].map(B); // each world starts on a beat; lengths vary
  const L: World[] = [
    { from: 0, frame: make("grass", "sunny", cam(0, I[1]), (s) => { s.add(plants("sunflower", Array.from({ length: 90 }, (_, i) => [(rnd(i) - 0.5) * 16, 0, -3 - rnd(i, 1) * 12, 1.2]))); return label(s, "START", 0.3); }) },
    { from: I[1], join: { type: "whip", dir: [1, 0] }, frame: make("pinkClay", "candy", cam(I[1], I[2]), (s) => label(s, "WHIP", I[1])) },
    { from: I[2], join: { type: "whip", dir: [0, 1] }, frame: make("teal", "festive", cam(I[2], I[3]), (s) => { const drum = new THREE.Group(); drum.add(new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 1.2, 40), new THREE.MeshLambertMaterial({ color: "#e0218a" }))); drum.position.set(0, 3.1, -1.5); s.add(drum); const w = flyWord("WRAP", { block: "gold", size: 0.8, maxWidth: 2.5, glow: 0.4, wrap: 1.55, from: [0, 0, 3] }); w.group.position.set(0, -0.35, 1.6); drum.add(w.group); return (t) => { w.update(Math.min(1, Math.max(0, (t - I[2]) / 0.35 + 0.5))); drum.rotation.y = Math.sin((t - I[2]) * 1.6) * 0.35; }; }) },
    { from: I[3], join: { type: "dive", into: [0, 3.1, -0.05], outOf: [0, 3.1, -0.9] }, frame: make("snow", "candy", cam(I[3], I[4]), (s) => { s.add(part(2.4, 2.4, 0.2, "coral", 0, 3.1, -1)); const w = flyWord("DIVE", { block: "white", size: 0.7, maxWidth: 2.1, glow: 0.4 }); w.group.position.set(0, 2.8, -0.6); s.add(w.group); return (t) => w.update(Math.min(1, Math.max(0, (t - I[3] - 0.35) / 0.35))); }) },
    { from: I[4], join: { type: "wipe" }, frame: make("planks", "sunny", cam(I[4], I[5]), (s) => { const drop = new Voxels(); for (let x = -9; x <= 8; x++) for (let y = 0; y < 12; y++) drop.set(x, y, 0, (x + 90) % 6 < 3 ? "teal" : "sunset"); const m = drop.mesh(); s.add(m); const w = flyWord("WIPE", { block: "gold", size: 0.7, maxWidth: 1.9, glow: 0.4 }); w.update(1); w.group.position.y = -0.3; const b = signBoard(w); b.group.position.set(0, 3.2, 0); s.add(b.group); return (t) => { m.position.set(0, landAt(t, B(16), 13), -4); b.update(popAt(t, B(17))); }; }) },
    { from: I[5], join: { type: "iris", into: [0, 1.75, 0.3], outOf: [0, 1.75, 0.3] }, frame: make("sand", "sunny", cam(I[5], I[6]), (s) => label(s, "IRIS", I[5] + 0.3, "coral", { arch: 2.2 })) },
    { from: I[6], join: { type: "flash" }, frame: make("sunset", "festive", cam(I[6], I[7]), (s) => label(s, "FLASH", I[6] + 0.2, "gold")) },
    { from: I[7], join: { type: "whip", dir: [-1, 0] }, frame: make("grass", "sunny", cam(I[7], I[7] + 3), (s) => label(s, "LOOP", I[7])) },
  ];
  return { frame: sequence(L) };
};
