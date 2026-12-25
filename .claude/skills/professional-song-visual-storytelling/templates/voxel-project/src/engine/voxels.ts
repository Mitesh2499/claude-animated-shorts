// Block grid -> merged mesh of exposed faces with per-corner ambient occlusion (the soft contact shading of reference A), plus words and plants.
import * as THREE from "three";
import { blockMat, cutoutMat, depthMat, rnd, spriteTex } from "./core";
type Faces = { top: string; side: string; bottom: string };
const SPLIT: Record<string, Faces> = { grass: { top: "grass", side: "grassSide", bottom: "dirt" }, snow: { top: "snow", side: "snowSide", bottom: "dirt" }, log: { top: "logTop", side: "log", bottom: "logTop" }, pineSnow: { top: "snow", side: "pineSnow", bottom: "pine" } };
const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// per face: tangent u, tangent v with u x v = normal
const TAN = [[[0, 0, -1], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]]];
const O = 512, key = (x: number, y: number, z: number) => (x + O) * 1048576 + (y + O) * 1024 + (z + O);

export class Voxels {
  m = new Map<number, string>();
  set(x: number, y: number, z: number, b: string | null) { b ? this.m.set(key(x, y, z), b) : this.m.delete(key(x, y, z)); return this; }
  get(x: number, y: number, z: number) { return this.m.get(key(x, y, z)); }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, b: string | null) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, b); return this; }
  /** any block within r of a world point (grid at the origin, scale 1) */
  hits(p: THREE.Vector3, r = 0.25) { for (const a of [-r, r]) for (const b of [-r, r]) for (const c of [-r, r]) if (this.get(Math.floor(p.x + a), Math.floor(p.y + b), Math.floor(p.z + c))) return true; return false; }
  /** shell: walls only */
  room(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, b: string) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || z === z0 || z === z1) this.set(x, y, z, b); return this; }
  /** lift: every block keeps all six faces and its own centre, so the grid can come apart (keep such grids thin: 2-3 layers) */
  mesh(o: { wave?: 0 | 1 | -1; jitter?: number; shadow?: boolean; lift?: boolean } = {}) {
    const by = new Map<string, { p: number[]; n: number[]; uv: number[]; c: number[]; i: number[]; b: number[] }>(), occ = (x: number, y: number, z: number) => (this.m.has(key(x, y, z)) ? 1 : 0);
    for (const [k, b] of this.m) {
      const x = Math.floor(k / 1048576) - O, y = (Math.floor(k / 1024) % 1024) - O, z = (k % 1024) - O, sp = SPLIT[b], j = 1 - (o.jitter ?? 0.07) * rnd(x, y, z);
      for (let f = 0; f < 6; f++) {
        const [dx, dy, dz] = DIR[f]; if (!o.lift && occ(x + dx, y + dy, z + dz)) continue;
        const name = sp ? (f === 2 ? sp.top : f === 3 ? sp.bottom : sp.side) : b; let g = by.get(name); if (!g) by.set(name, (g = { p: [], n: [], uv: [], c: [], i: [], b: [] }));
        const [u, v] = TAN[f], base = g.p.length / 3, ao: number[] = [];
        for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const at = (s: number, t: number) => occ(x + dx + u[0] * s + v[0] * t, y + dy + u[1] * s + v[1] * t, z + dz + u[2] * s + v[2] * t), s1 = at(a, 0), s2 = at(0, c), q = s1 && s2 ? 0 : 3 - s1 - s2 - at(a, c);
          const l = [0.48, 0.66, 0.84, 1][q] * j; ao.push(q); if (o.lift) g.b.push(x + 0.5, y + 0.5, z + 0.5); g.c.push(l, l, l); g.n.push(dx, dy, dz); g.uv.push((a + 1) / 2, (c + 1) / 2);
          g.p.push(x + 0.5 + dx / 2 + (u[0] * a + v[0] * c) / 2, y + 0.5 + dy / 2 + (u[1] * a + v[1] * c) / 2, z + 0.5 + dz / 2 + (u[2] * a + v[2] * c) / 2);
        }
        g.i.push(...(ao[0] + ao[2] >= ao[1] + ao[3] ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0]).map((q) => q + base));
      }
    }
    const root = new THREE.Group();
    for (const [name, g] of by) {
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(g.p, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(g.n, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(g.uv, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(g.c, 3)); geo.setIndex(g.i); if (o.lift) geo.setAttribute("cell", new THREE.Float32BufferAttribute(g.b, 3));
      const me = new THREE.Mesh(geo, blockMat(name, { wave: o.wave, lift: o.lift })); me.castShadow = me.receiveShadow = o.shadow !== false; if (o.wave || o.lift) me.customDepthMaterial = depthMat({ wave: o.wave, lift: o.lift }); if (o.lift) me.frustumCulled = false; root.add(me);
    } return root;
  }
}

/** A sung word built from blocks, one group per letter so it can arrive as it is sung. Works for any script the font covers (Latin, Devanagari ...).
 *  px = letter height in blocks, size = height in world units, maxWidth keeps long words inside a 9:16 frame. Only use words that are in song.json. */
export const wordBlocks = (text: string, o: { block?: string; px?: number; depth?: number; font?: string; size?: number; maxWidth?: number; join?: boolean } = {}) => {
  const px = o.px ?? 9, font = `${px * 1.35}px ${o.font ?? "'Arial Black', Arial, 'Nirmala UI'"}`, root = new THREE.Group(), c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!; g.font = font;
  const parts = o.join || /[^\u0000-\u024f]/.test(text) ? text.split(" ") : [...text]; let x = 0; const letters: THREE.Group[] = []; // joined scripts reveal per word
  for (const ch of parts) {
    g.font = font; const w = Math.ceil(g.measureText(ch || " ").width) + 2, adv = w - 1, h = Math.ceil(px * 2.2); if (!ch.trim()) { x += Math.ceil(px * 0.45); continue; }
    c.width = w; c.height = h; g.font = font; g.textBaseline = "alphabetic"; g.fillStyle = "#fff"; g.fillText(ch, 1, Math.round(px * 1.5)); const d = g.getImageData(0, 0, w, h).data, v = new Voxels();
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (d[(j * w + i) * 4 + 3] > 120) for (let k = 0; k < (o.depth ?? 2); k++) v.set(i, Math.round(px * 1.5) - 1 - j, -k, o.block ?? "gold");
    const m = v.mesh({ jitter: 0.04 }); m.position.x = x; root.add(m); letters.push(m); x += adv;
  }
  const s = Math.min((o.size ?? 3) / px, o.maxWidth ? o.maxWidth / x : 9); root.children.forEach((l) => (l.position.x -= x / 2)); root.scale.setScalar(s);
  /** k: 0..1 per word; letters rise out of the ground one after another and stop dead (no wobble) */
  const reveal = (k: number) => letters.forEach((l, i) => { const q = Math.min(1, Math.max(0, k * (letters.length + 1.5) - i) / 1.5), e = 1 - (1 - q) ** 3; l.visible = q > 0; l.position.y = (e - 1) * px * 0.9; });
  return { group: root, reveal, width: x * s };
};

/** A word whose blocks fly in and later leave. update(kIn, kOut): both 0..1. from / to: drift of the farthest blocks in world units */
export const flyWord = (text: string, o: { block: string; px?: number; depth?: number; font?: string; weight?: string; size: number; maxWidth?: number; glow?: number; from?: number[]; to?: number[]; spread?: number; /** wrap round a standing cylinder of this radius (belt, bangle, balloon) */ wrap?: number; /** bend into an arch of this radius */ arch?: number }) => {
  const px = o.px ?? 11, font = `${o.weight ?? "normal"} ${px * 1.35}px ${o.font ?? "'Arial Black', Arial, 'Nirmala UI'"}`, c = document.createElement("canvas"); let g = c.getContext("2d", { willReadFrequently: true })!; g.font = font; const w = Math.ceil(g.measureText(text).width) + 2, h = Math.ceil(px * 2.2); c.width = w; c.height = h; g = c.getContext("2d")!; g.font = font; g.fillStyle = "#fff"; const base = Math.round(px * 1.5); g.fillText(text, 1, base);
  const d = g.getImageData(0, 0, w, h).data, cells: number[][] = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (d[(j * w + i) * 4 + 3] > 120) for (let k = 0; k < (o.depth ?? 2); k++) cells.push([i - w / 2, base - 1 - j + 0.5, -k]);
  const s = Math.min(o.size / px, (o.maxWidth ?? 1e9) / w), geo = new THREE.BoxGeometry(s, s, s); geo.setAttribute("color", new THREE.Float32BufferAttribute(new Array(72).fill(1), 3)); const mat = blockMat(o.block).clone() as THREE.MeshLambertMaterial; if (o.glow) { mat.emissive.set("#ffffff"); mat.emissiveMap = mat.map; mat.emissiveIntensity = o.glow; }
  const m = new THREE.InstancedMesh(geo, mat, cells.length), q = new THREE.Matrix4(), e = new THREE.Euler(), v = new THREE.Vector3(), F = o.from ?? [0, -o.size * 1.6, 0], T = o.to ?? [0, -o.size * 1.6, 0], sp = o.spread ?? o.size; m.frustumCulled = false; m.castShadow = true;
  const update = (kIn: number, kOut = 0) => { m.visible = kIn > 0 && kOut < 1; if (!m.visible) return; cells.forEach(([x, y, z], i) => { const r = rnd(i, 1), a = Math.min(1, Math.max(0, (kIn * 1.7 - (x / w + 0.5) * 0.45 - r * 0.25))), A = (1 - a) ** 3, b = Math.min(1, Math.max(0, kOut * 1.6 - rnd(i, 2) * 0.6)), B = b * b, u = A + B, j = [rnd(i, 3) - 0.5, rnd(i, 4) - 0.5, rnd(i, 5) - 0.5];
    v.setScalar(a <= 0 ? 0 : 1 - B * 0.7); const W = o.wrap, R = o.arch, an = (x * s) / (W ?? R ?? 1), bx = W ? Math.sin(an) * (W + z * s) : R ? Math.sin(an) * (R + y * s) : x * s, by = R && !W ? Math.cos(an) * (R + y * s) - R : y * s, bz = W ? Math.cos(an) * (W + z * s) - W : z * s; q.makeRotationFromEuler(e.set(j[0] * 7 * u, j[1] * 7 * u + (W ? an : 0), R && !W ? -an : 0)).scale(v).setPosition(bx + F[0] * A + T[0] * B * (0.4 + r) + j[0] * sp * 2 * u, by + F[1] * A + T[1] * B * (0.4 + r) + j[1] * sp * 2 * u, bz + F[2] * A + T[2] * B * (0.4 + r) + j[2] * sp * 2 * u); m.setMatrixAt(i, q); }); m.instanceMatrix.needsUpdate = true; };
  update(0); return { group: m, update, width: w * s };
};

const cross = () => { const a = new THREE.PlaneGeometry(1, 1); a.translate(0, 0.5, 0); const b = a.clone().rotateY(Math.PI / 2), g = new THREE.BufferGeometry(); for (const n of ["position", "uv"]) g.setAttribute(n, new THREE.Float32BufferAttribute([...a.attributes[n].array, ...b.attributes[n].array], n === "uv" ? 2 : 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(8).fill([0, 1, 0]).flat(), 3)); g.setIndex([...a.index!.array, ...[...b.index!.array].map((i) => i + 4)]); return g.rotateY(Math.PI / 4); };
export const PLANTS: Record<string, [string[], Record<string, string>]> = {
  tuft: [["................", "..........a.....", "...a......a.....", "...a..b...ab....", "...ab.b...ab..a.", "a..ab.b..aab..a.", "ab.ab.bb.aab.ab.", "ab.abbab.abb.ab.", ".babcbab.abbcab.", ".babcbabcabbcb..", ".cabcbabcabbcb..", ".cabccabcabccb..", ".ccbccabccbccb..", "..cbccabccbcc...", "..cccccbcccc....", "...ccccccccc...."], { a: "#8fc050", b: "#6ea53d", c: "#4f7f2c" }],
  sunflower: [["......yyyy......", "....yyYYYYyy....", "...yYYoooYYYy...", "...yYoBBBBoYy...", "..yYYoBbbBoYYy..", "..yYYoBbbBoYYy..", "...yYoBBBBoYy...", "...yYYooooYYy...", "....yyYYYYyy....", "......yyyy......", ".......gg.......", "...GG..gg..GG...", "....GGGggGGG....", ".......gg.......", ".......gg.......", ".......gg......."], { y: "#ffbf1a", Y: "#ffdf45", o: "#e8961c", B: "#5a3516", b: "#7a4a20", g: "#3f7a2a", G: "#57993a" }],
  daisy: [["................", "................", "................", "................", "................", "................", "......ww........", ".....wyyw.......", ".....wyyw..w....", "......ww..wyw...", "......g....w....", "......g....g....", ".....gg...gg....", "......gg.gg.....", ".......ggg......", ".......gg......."], { w: "#f6f4ff", y: "#ffd23f", g: "#4f8a33" }],
};
/** instanced crossed-plane plants: list of [x, y, z, scale] */
export const plants = (kind: keyof typeof PLANTS | string, at: number[][], o: { wave?: 0 | 1 | -1; wind?: number; lift?: boolean } = {}) => {
  const [r, p] = PLANTS[kind], t = spriteTex(r, p), op = { wave: o.wave, lift: o.lift, wind: o.wind ?? 0.08 }, m = new THREE.InstancedMesh(cross(), cutoutMat(t, op), at.length), q = new THREE.Matrix4();
  at.forEach(([x, y, z, s], i) => m.setMatrixAt(i, q.makeRotationY(rnd(x, z) * 0.6).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z))); m.customDepthMaterial = depthMat(op, t); m.castShadow = kind !== "tuft"; m.receiveShadow = true; m.frustumCulled = false; return m;
};
