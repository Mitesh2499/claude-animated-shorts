// Several small worlds joined without a visible cut, the way the reference reels do it (references/keep-watching.md).
// sequence([...]) picks the world for t and hides each join in: a whip pan, a dive into an object, something crossing the lens, an iris or a flash.
import * as THREE from "three";
import { blockMat, clamp, mix, smooth } from "./core";
import type { Pic } from "./View";
import type { Shot } from "./camera";
type P3 = [number, number, number];
/** How a world is ENTERED. dur = whole join in seconds, centred on `from`.
 *  whip: dir [1,0] pans right, [0,1] tilts up. dive: camera flies into `into` (old world) and out of `outOf` (new world); give both the same colour.
 *  wipe: `mesh` (default a red curtain) crosses the lens. iris: black circle closes on `into` and opens on `outOf`. flash: burns to white and back. melt: slow dissolve for smooth songs; keep the subject at the same place and size in both worlds, and give each world its OWN copy of it (both are drawn at once). cut: plain. */
export type Join = { type: "cut" } | { type: "whip"; dir?: [number, number]; deg?: number; dur?: number } | { type: "dive"; into: P3; outOf: P3; near?: number; dur?: number } | { type: "wipe"; mesh?: THREE.Object3D; dir?: 1 | -1; dur?: number } | { type: "iris"; into?: P3; outOf?: P3; dur?: number } | { type: "flash"; power?: number; dur?: number } | { type: "melt"; dur?: number };
export type World = { from: number; join?: Join; frame: (t: number) => Pic };
const DUR: Record<string, number> = { cut: 0, whip: 0.3, dive: 0.7, wipe: 0.5, iris: 0.9, flash: 0.6, melt: 0.7 };
const q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0);
/** puts an object in front of the lens, axes along the picture (x right, y up). dist in blocks */
export const lensMount = (o: THREE.Object3D, s: Shot, dist = 1) => { m4.lookAt(s.pos, s.look, Y); o.quaternion.setFromRotationMatrix(m4).multiply(q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), s.roll)); o.position.set(0, 0, -dist).applyQuaternion(o.quaternion).add(s.pos); };
const onTop = (o: THREE.Object3D) => { o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.renderOrder = 999; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; } }); return o; };
/** folded cloth, 3 x 3 at distance 1 fills any frame up to fov 60; gold hem at the bottom */
export const curtain = (color = "#c8101e", hem = "#ffc02e", w = 3, h = 3) => { const g = new THREE.Group(), n = 40, c = new THREE.Color(); for (let i = 0; i < n; i++) { const l = 0.62 + 0.38 * Math.abs(Math.sin(i * 0.9)); for (const [col, y, hh] of [[color, 0, h], [hem, -h * 0.13, h * 0.012]] as [string, number, number][]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / n + 0.002, hh), new THREE.MeshBasicMaterial({ color: c.set(col).clone().multiplyScalar(l), fog: false, depthTest: false, side: THREE.DoubleSide })); m.position.set((i + 0.5) * (w / n) - w / 2, y, y ? 0.001 : 0); m.userData.top = !!y; g.add(m); } } onTop(g); g.children.forEach((m) => (m.renderOrder = m.userData.top ? 1000 : 999)); return g; };

export const sequence = (L: World[]) => {
  L.forEach((w, i) => { if (i && w.from <= L[i - 1].from) throw new Error(`world ${i} starts at ${w.from} s, not after ${L[i - 1].from} s`); });
  const d = (w: World) => (w.join as any)?.dur ?? DUR[w.join?.type ?? "cut"]; L.forEach((w, i) => { if (i && d(w) / 2 + (L[i + 1] ? d(L[i + 1]) / 2 : 0) > (L[i + 1]?.from ?? 1e9) - w.from) throw new Error(`world ${i} is shorter than its joins`); });
  const cloth = L.map((w) => (w.join?.type === "wipe" ? (w.join.mesh ? onTop(w.join.mesh) : curtain()) : null)); const hole = new THREE.Mesh(new THREE.RingGeometry(1, 600, 72, 1), new THREE.MeshBasicMaterial({ color: "#07060c", fog: false, depthTest: false, side: THREE.DoubleSide })); onTop(hole);
  return (t: number): { a: Pic; b?: Pic; k?: number; boost: number } => {
    let i = 0; while (i < L.length - 1 && t >= L[i + 1].from) i++;
    const a = L[i].frame(t), s = { ...a.shot, pos: a.shot.pos.clone(), look: a.shot.look.clone(), focus: a.shot.focus.clone() }; let pic: Pic = { ...a, shot: s }, boost = 1, b: Pic | undefined, mk = 0; hole.visible = false; cloth.forEach((c) => c && (c.visible = false));
    for (const [w, n, side] of [[L[i], i, 1], [L[i + 1], i + 1, -1]] as [World | undefined, number, number][]) {
      if (!w || !w.join || n === 0) continue; const j = w.join, half = d(w) / 2, x = half ? (t - w.from) / half : 9; if (Math.abs(x) >= 1) continue; const k = 1 - Math.abs(x); // 0 = untouched, 1 = at the join
      if (j.type === "whip") { const an = (-side * k ** 3 * (j.deg ?? 55) * Math.PI) / 180, [dx, dy] = j.dir ?? [1, 0], v = s.look.clone().sub(s.pos), r = new THREE.Vector3().crossVectors(v, Y).normalize(); v.applyAxisAngle(Y, -an * dx).applyAxisAngle(r, an * dy); const f = s.focus.distanceTo(s.pos); s.look.copy(s.pos).add(v); s.focus.copy(s.pos).addScaledVector(v.normalize(), f); s.blur = 0; if (k > 0.25) boost = 4; }
      if (j.type === "dive") { const c = new THREE.Vector3(...(side < 0 ? j.into : j.outOf)), e = k * k * (3 - 2 * k), v = s.pos.clone().sub(c), D = v.length(), near = j.near ?? 0.25; s.pos.copy(c).addScaledVector(v.normalize(), D * Math.pow(near / D, e)); s.look.lerp(c, smooth(0, 0.35, k)); s.focus.copy(s.look); s.blur *= 1 - e; boost = 2; }
      if (j.type === "wipe") { const c = cloth[n]!; a.scene.add(c); c.visible = true; lensMount(c, s); c.translateX((j.dir ?? 1) * x * 1.95); s.blur *= 1 - k; boost = 2; }
      if (j.type === "iris") { const at = side < 0 ? j.into : j.outOf; a.scene.add(hole); hole.visible = true; lensMount(hole, s); const e = smooth(0.12, 0.9, k); if (at) { const l = new THREE.Vector3(...at).sub(s.pos).applyQuaternion(hole.quaternion.clone().invert()); if (l.z < 0) hole.translateX((-l.x / l.z)).translateY(-l.y / l.z); } hole.scale.setScalar(Math.max(0.002, mix(1.3, 0, Math.pow(e, 0.45)))); s.blur *= 1 - k; boost = 2; }
      if (j.type === "melt") { b = L[side > 0 ? n - 1 : n].frame(t); mk = 0.5 * (1 - smooth(0, 1, Math.abs(x))); }
      if (j.type === "flash") { const e = k * k; pic = { ...pic, exposure: pic.exposure * (1 + (j.power ?? 40) * e * e), bloom: (pic.bloom ?? 0.32) + 0.5 * e }; }
    }
    if (b) { const u = mk, g = (p: number, v: number) => mix(p, v, u); pic = { ...pic, exposure: g(pic.exposure, b.exposure), saturation: g(pic.saturation, b.saturation), lift: g(pic.lift ?? 0, b.lift ?? 0), vibrance: g(pic.vibrance ?? 0, b.vibrance ?? 0), bloom: g(pic.bloom ?? 0.32, b.bloom ?? 0.32) }; }
    return { a: pic, b, k: mk, boost };
  };
};
/** height above its place for something that falls in and LANDS at t0 (backdrop, sign, prop): a fast drop, one small bounce */
export const landAt = (t: number, t0: number, h = 12, dur = 0.28) => (t < t0 ? h * clamp((t0 - t) / dur) * (2 - clamp((t0 - t) / dur)) : 0.05 * h * Math.abs(Math.sin((t - t0) * 14)) * Math.exp(-(t - t0) * 11));
/** 0 -> 1 with a small overshoot; reaches 1 first at t0, so the thing is there on the beat */
export const popAt = (t: number, t0: number, dur = 0.22) => { const x = clamp((t - t0 + dur) / dur, 0, 4); return x < 1 ? x * x * (3 - 2 * x) : 1 + 0.14 * Math.sin((x - 1) * 5) * Math.exp(-(x - 1) * 2.2); };
/** a board that flips open to show its word. word: a flyWord or wordBlocks result, already sized to fit. k from popAt */
export const signBoard = (word: { group: THREE.Object3D; width: number }, o: { h?: number; frame?: string; board?: string } = {}) => { const g = new THREE.Group(), h = o.h ?? 1.6, w = word.width + 0.6, b = (a: number, c: number, e: number, n: string, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, c, e), blockMat(n)); (m.geometry as THREE.BufferGeometry).setAttribute("color", new THREE.Float32BufferAttribute(new Array(72).fill(1), 3)); m.position.z = z; m.castShadow = m.receiveShadow = true; g.add(m); }; b(w + 0.24, h + 0.24, 0.2, o.frame ?? "gold", -0.35); b(w, h, 0.12, o.board ?? "darkPlanks", -0.22); g.add(word.group); return { group: g, update: (k: number) => { g.visible = k > 0.02; g.rotation.x = -(1 - k) * Math.PI * 0.5; } }; };
