// Catalogue of finished voxel parts: one part per second. Add a line here whenever a part goes into engine/library.ts or engine/props.ts.
import * as THREE from "three";
import { U } from "./engine/core";
import { cameraAt } from "./engine/camera";
import { boat, campfire, cottage, lampPost, pineTree, roundTree } from "./engine/props";
import { MOODS, Sky } from "./engine/sky";
import { curtain, signBoard } from "./engine/stage";
import { flyWord, plants, Voxels } from "./engine/voxels";
import { cloudMesh, flyBlocks, makeBird, makeCage, makeFlock, thread } from "./engine/library";
import type { Film, Pic } from "./engine/View";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z); type Made = { o: THREE.Object3D; at?: (t: number) => void; dist?: number; y?: number };
const grp = (x: any): THREE.Object3D => (x.isObject3D ? x : x.group ?? x.g ?? x.root ?? x.mesh), vox = (f: (v: Voxels) => void, dist = 14, y = 4): Made => { const v = new Voxels(); f(v); return { o: v.mesh(), dist, y }; };
const PARTS: Record<string, () => Made> = {
  "makeBird (library)": () => { const b = makeBird(); return { o: b.g, at: (t) => b.pose(t, V(0, 1.4, 0), 0.6), dist: 3.4, y: 1.4 }; },
  "makeFlock (library)": () => { const f = makeFlock(24, ["#ff5fa2", "#ffd23f", "#35c8ff"]); return { o: f.root, at: (t) => { for (let i = 0; i < 24; i++) f.put(i, t, ((i % 6) - 2.5) * 1.5, 1 + Math.floor(i / 6) * 1.2, -(i % 3), 0.5, 0.7); }, dist: 9, y: 3 }; },
  "makeCage (library)": () => { const c = makeCage(); return { o: c.g, at: (t) => { c.open(t % 1); }, dist: 7, y: 1.8 }; },
  "cloudMesh (library)": () => { const o = new THREE.Group(), m = cloudMesh(3, 8); m.position.y = 4; o.add(m); return { o, dist: 24, y: 4 }; },
  "thread (library)": () => { const h = thread(90, 0.07); return { o: h.mesh, at: () => h.update((s) => V(Math.sin(s * 12) * 1.4, 0.4 + s * 3, Math.cos(s * 12) * 1.4), 1), dist: 6, y: 1.9 }; },
  "flyBlocks (library)": () => { const L = Array.from({ length: 40 }, (_, i) => ({ p: V((i % 8) - 3.5, 0.5 + Math.floor(i / 8), 0), yaw: 0, s: V(1, 1, 1), o: i / 40 })), f = flyBlocks("rani", L); return { o: f.mesh, at: (t) => f.update(t % 1, 0, 0.8), dist: 11, y: 2 }; },
  "boat (props)": () => ({ o: grp(boat()), dist: 7, y: 0.8 }),
  "lampPost (props)": () => ({ o: grp(lampPost()), dist: 7, y: 2 }),
  "campfire (props)": () => ({ o: grp(campfire()), dist: 4, y: 0.5 }),
  "cottage (props)": () => vox((v) => cottage(v, 0, 1, 0), 16, 4),
  "roundTree (props)": () => vox((v) => roundTree(v, 0, 1, 0, 5)),
  "pineTree (props)": () => vox((v) => pineTree(v, 0, 1, 0, 8), 16, 5),
  "plants (voxels)": () => ({ o: plants("tuft", Array.from({ length: 40 }, (_, i) => [(i % 8) - 3.5, 0.5, Math.floor(i / 8) - 2, 0.9])), dist: 6, y: 0.8 }),
  "flyWord + signBoard": () => { const w = flyWord("गाना", { block: "rani", size: 1.6 } as any), o = new THREE.Group(); (w as any).update?.(9); const s = signBoard(w as any); o.add(grp(s)); grp(s).position.y = 1.5; return { o, dist: 9, y: 2 }; },
  "curtain (stage)": () => ({ o: (() => { const c = grp(curtain()); return c; })(), dist: 6, y: 1 }),
};
export const makeFilm = (): Film => { const made: Record<number, (t: number) => Pic> = {}, L = Object.values(PARTS); return { frame: (t) => { U.uT.value = t; const i = Math.min(L.length - 1, Math.floor(t)); made[i] ??= (() => { const s = new THREE.Scene(), sky = new Sky(s), g = new Voxels(), p = L[i](); for (let x = -14; x <= 14; x++) for (let z = -14; z <= 14; z++) g.set(x, 0, z, "grass"); const land = g.mesh(); land.position.y = -0.5; s.add(land, p.o); const d = p.dist ?? 6, y = p.y ?? 1.5, m = MOODS.golden; return (t: number) => { p.at?.(t); const shot = cameraAt([{ t: 0, pos: [d * 0.35, y + d * 0.18, d], look: [0, y, 0], fov: 45, blur: 0 }], t); sky.apply(m, V(0, 0, 0), shot.pos); return { scene: s, shot, exposure: m.exposure, saturation: m.saturation }; }; })(); return { a: made[i](t) }; } }; };
