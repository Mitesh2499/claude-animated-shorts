// Block characters: one definition per character (from bible.json), so face, hair, outfit and proportions cannot drift between shots.
// Units: 16 px = 1 block. Head 8x8x8, body 8x12x4, arms 3-4x12x4, legs 4x12x4 = 32 px tall, as in reference A.
import * as THREE from "three";
import { clustered, rnd, spriteTex } from "./core";
export type Look = { pal: Record<string, string>; faces: Record<string, string[]>; hair: string[]; top: string[]; sleeve: string[]; legs: string[]; boots: string; hand: string; hairLength?: number; scarf?: string[]; slim?: boolean; satchel?: string[] };
const P = 1 / 16, flat = (cols: string[], w: number, h: number, seed: number) => { const f = clustered(cols, 2, 3), R: string[] = [], pal: Record<string, string> = {}; cols.forEach((c, i) => (pal[i] = c)); for (let y = 0; y < h; y++) { let r = ""; for (let x = 0; x < w; x++) r += cols.indexOf(f(x, y, seed)); R.push(r); } return spriteTex(R, pal); };
const lam = (map: THREE.Texture) => new THREE.MeshLambertMaterial({ map, alphaTest: 0.5 });
const box = (w: number, h: number, d: number, cols: string[], seed: number, front?: THREE.Texture) => { const s = (a: number, b: number, k: number) => lam(flat(cols, a, b, seed + k)), f = front ? lam(front) : s(w, h, 5); const m = new THREE.Mesh(new THREE.BoxGeometry(w * P, h * P, d * P), [s(d, h, 1), s(d, h, 2), s(w, d, 3), s(w, d, 4), f, s(w, h, 6)]); m.castShadow = m.receiveShadow = true; return m; };
export type Pose = { walk?: number; stride?: number; armR?: number; armL?: number; armRz?: number; armLz?: number; headYaw?: number; headPitch?: number; lean?: number; sit?: boolean; bob?: number };

export class Character {
  root = new THREE.Group(); head = new THREE.Group(); armR = new THREE.Group(); armL = new THREE.Group(); legR = new THREE.Group(); legL = new THREE.Group(); torso = new THREE.Group(); handR = new THREE.Group(); handL = new THREE.Group();
  private faceMat: THREE.MeshLambertMaterial; private faces: Record<string, THREE.Texture>; private tail?: THREE.Mesh; expression = "neutral"; seed: number;
  constructor(public name: string, L: Look) {
    const seed = (this.seed = [...name].reduce((a, c) => a + c.charCodeAt(0), 0)), aw = L.slim ? 3 : 4, skin = [L.pal.s, L.pal.s, L.pal.S ?? L.pal.s];
    for (const [k, r] of Object.entries(L.faces)) if (r.length !== 8 || r.some((v) => v.length !== 8)) throw new Error(`${name}: face '${k}' must be 8 rows of 8`);
    this.faces = Object.fromEntries(Object.entries(L.faces).map(([k, r]) => [k, spriteTex(r, L.pal)]));
    const h = box(8, 8, 8, L.hair, seed, this.faces.neutral); h.position.y = 4 * P; this.faceMat = (h.material as THREE.MeshLambertMaterial[])[4]; this.head.add(h);
    const cap = box(8.8, 2.4, 8.8, L.hair, seed + 20); cap.position.y = 7.4 * P; this.head.add(cap); const back = box(8.7, L.hairLength ?? 6, 1.2, L.hair, seed + 21); back.position.set(0, (8 - (L.hairLength ?? 6) / 2) * P, -4 * P); this.head.add(back);
    for (const s of [-1, 1]) { const side = box(0.9, (L.hairLength ?? 6) - 1, 5, L.hair, seed + 22 + s); side.position.set(s * 4.1 * P, (8 - ((L.hairLength ?? 6) - 1) / 2) * P, -1.6 * P); this.head.add(side); }
    const b = box(8, 12, 4, L.top, seed + 30); b.position.y = 6 * P; this.torso.add(b); this.head.position.y = 12 * P; this.torso.add(this.head);
    if (L.scarf) { const c = box(8.8, 2.4, 5, L.scarf, seed + 40); c.position.y = 11.3 * P; this.tail = box(2.6, 8, 0.9, L.scarf, seed + 41); this.tail.geometry.translate(0, -4 * P, 0); this.tail.position.set(2 * P, 11.6 * P, -2.6 * P); this.torso.add(c, this.tail); }
    if (L.satchel) { const c = box(5, 5, 2, L.satchel, seed + 50); c.position.set(-3 * P, 1.5 * P, -3 * P); this.torso.add(c); }
    for (const [g, s, hand] of [[this.armR, -1, this.handR], [this.armL, 1, this.handL]] as const) { const u = box(aw, 9.5, 4, L.sleeve, seed + 60 + s), k = box(aw - 0.2, 2.6, 3.8, skin, seed + 64 + s); u.position.y = -2.75 * P; k.position.y = -8.7 * P; hand.position.y = -10 * P; g.add(u, k, hand); g.position.set(s * (4 + aw / 2) * P, 10 * P, 0); this.torso.add(g); }
    for (const [g, s] of [[this.legR, -1], [this.legL, 1]] as const) { const u = box(3.95, 9, 4, L.legs, seed + 70 + s), k = box(4.1, 3.2, 4.3, [L.boots, L.boots, L.pal.b ?? L.boots], seed + 74 + s); u.position.y = -4.5 * P; k.position.y = -10.4 * P; g.add(u, k); g.position.set(s * 2 * P, 12 * P, 0); this.root.add(g); }
    this.torso.position.y = 12 * P; this.root.add(this.torso);
  }
  /** keep a carried object hanging straight down whatever the arm does; call after pose() */
  hang(o: THREE.Object3D, side: "R" | "L") { o.quaternion.copy(this.torso.quaternion).multiply((side === "R" ? this.armR : this.armL).quaternion).invert(); }
  /** facing: radians, 0 = towards +z (camera side), Math.PI = into the scene */
  pose(t: number, pos: THREE.Vector3, facing: number, p: Pose = {}) {
    const w = (p.walk ?? 0) * Math.PI * 2, a = p.stride ?? 0, sw = Math.sin(w) * 0.62 * a, br = Math.sin(t * 1.9 + this.seed) * 0.012; this.root.position.copy(pos); this.root.position.y += Math.abs(Math.cos(w)) * 0.05 * a + (p.bob ?? 0) - (p.sit ? 0.56 : 0); this.root.rotation.y = facing;
    this.legR.rotation.x = p.sit ? -1.45 : sw; this.legL.rotation.x = p.sit ? -1.4 : -sw; this.armR.rotation.set(p.armR ?? -sw * 0.8, 0, (p.armRz ?? 0) - 0.05 - br); this.armL.rotation.set(p.armL ?? sw * 0.8, 0, (p.armLz ?? 0) + 0.05 + br);
    this.torso.rotation.x = (p.lean ?? 0) + br; this.head.rotation.set((p.headPitch ?? 0) + br, p.headYaw ?? 0, 0); if (this.tail) this.tail.rotation.x = 0.18 + a * 0.55 + Math.sin(t * 4.1 + this.seed) * (0.06 + a * 0.12);
    // blink: about every 3-4 s for ~0.12 s, unless the expression already has closed eyes
    const slot = Math.floor(t / 3.4), at = rnd(slot, this.seed) * 2.8, blink = t - slot * 3.4 > at && t - slot * 3.4 < at + 0.12 && this.faces.closed; const f = blink ? this.faces.closed : this.faces[this.expression]; if (!f) throw new Error(`${this.name}: no face '${this.expression}'`); if (this.faceMat.map !== f) this.faceMat.map = f;
  }
}
