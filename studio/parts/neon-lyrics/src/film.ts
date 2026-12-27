// Catalogue of finished neon-lyrics parts: one part per second. Add a line here whenever a part goes into neon/library.ts or neon/world.ts.
import * as THREE from "three";
import T from "./timeline.json";
import type { Film, Pic } from "./engine/View";
import { marquee, neonThread, windowWord } from "./neon/letters";
import { bulbs, fleet, house, lamp, lantern, moon, paperBoat, spool, tower, umbrella } from "./neon/world";
import { gate, NeonSet, V, wordRow } from "./neon/set";
import { Toy } from "./neon/toy";
import { AWN, BOATS, bob, carry, CAST, gantry, HANDS, hangingDrops, heartSign, homes, passer, planet, quay, ride, roll, waterGate } from "./neon/library";
type W = { w: string; t0: number; t1: number }; const w = T.words as W[], two = w.map((x) => ({ w: x.w, t: x }));
type Made = { at?: (t: number) => void; dist?: number; y?: number; sea?: boolean }; const put = (S: NeonSet, o: THREE.Object3D, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); S.add(o); return o; };
const PARTS: Record<string, (S: NeonSet) => Made> = {
  "CAST juhi neel tara kabir": (S) => { const P = Object.values(CAST).map((l) => new Toy(l)); P.forEach((p) => S.add(p.root)); return { at: (t) => P.forEach((p, i) => p.pose(t, V((i - 1.5) * 1.05, 0, 0), 0, { mood: "smile" })), dist: 5.2, y: 1 }; },
  "passer (umbrella)": (S) => { const P = [0, 1, 2].map((i) => passer(i)); P.forEach((p) => S.add(p.root)); return { at: (t) => P.forEach((p, i) => p.pose(t, V((i - 1) * 1.5, 0, 0), 0.3, { r: [-0.3, 0.92, 0.22] })), dist: 5.4, y: 1.2 }; },
  "carry + quay": (S) => { const y = quay(S, 0, 4, 0, 1.4), p = new Toy(CAST.tara); carry(p, "#ff7f2a"); S.add(p.root); return { at: (t) => p.pose(t, V(0, y, 0), 0.4, { ...HANDS }), dist: 4, y: 1.1, sea: true }; },
  "ride": (S) => { const r = ride(S, CAST.kabir, "#25b9ff"); return { at: (t) => r.at(t, V(0, bob(t), 0), 0.3, { mood: "smile" }, roll(t)), dist: 6.5, y: 1.4, sea: true }; },
  "homes": (S) => { homes(S, 5, -7, 3.5, -4); return { dist: 10, y: 3.4 }; },
  "gantry": (S) => { const g = gantry(w[0], 2.2); S.add(g.group); return { at: g.set, dist: 7, y: 2.2 }; },
  "heartSign": (S) => { const h = heartSign(); put(S, h.group, 0, 2.7, 0); return { at: (t) => { h.draw(1); h.beat(t); }, dist: 6.5, y: 2.6 }; },
  "planet": (S) => { const p = planet(); put(S, p, 0, 2.6, 0); return { at: (t) => (p.rotation.z = t), dist: 7.5, y: 2.6 }; },
  "waterGate": (S) => { const g = waterGate(); S.add(g.group); return { at: () => { g.open(0.45); g.wheel(0.4); }, dist: 11, y: 2.6, sea: true }; },
  "hangingDrops": (S) => { const d = hangingDrops(); S.add(d.mesh); return { at: () => d.update(0.6), dist: 5, y: 2.2 }; },
  "marquee (letters)": (S) => { const m = marquee([two], { size: 1 }); m.group.scale.setScalar(4 / m.width); put(S, m.group, 0, 1.6, 0); return { at: (t) => m.update(t), dist: 6.5, y: 2 }; },
  "wordRow (set)": (S) => { const r = wordRow([{ w: w[0], tone: "amber" }, { w: w[1], tone: "pink" }], 4, 1.4); put(S, r.group, 0, 1.4, 0); return { at: r.set, dist: 6.5, y: 1.9 }; },
  "gate (set)": (S) => { const g = gate([{ w: w[0] }, { w: w[1], tone: "heart" }], 2.4); S.add(g.group); return { at: g.set, dist: 8, y: 2.2 }; },
  "windowWord (letters)": (S) => { const x = windowWord(w[1].w, 5); put(S, x.group, 0, 2.4, 0); return { at: () => x.set(1), dist: 7, y: 2.4 }; },
  "neonThread (letters)": (S) => { const n = neonThread([V(-2, 0.3, 0), V(-1, 2.4, 0), V(0, 0.8, 0), V(1, 2.6, 0), V(2, 1, 0)], { r: 0.05 }); S.add(n.group); return { at: () => n.set(1), dist: 6, y: 1.6 }; },
  "house (world)": (S) => { const h = house(5, 3); put(S, h.group, 0, 0, -1); return { dist: 11, y: 3.4 }; },
  "tower (world)": (S) => { const x = tower(4, 9, 3) as any; put(S, x.isObject3D ? x : x.group, 0, 4.5, -2); return { dist: 14, y: 4.5 }; },
  "fleet + paperBoat": (S) => { const f = fleet(40, BOATS, 1), b = paperBoat("#ff7a22", 1.3); S.add(f.mesh, b); b.position.z = 2.2; return { at: (t) => f.update((i) => ({ p: [((i * 37) % 40) / 5 - 4, bob(t, i), 1 - Math.floor(i / 8) * 1.3], yaw: i, s: 0.7, roll: roll(t, i) })), dist: 6.5, y: 0.8, sea: true }; },
  "lamp lantern bulbs": (S) => { put(S, lamp(), -1.4); put(S, lantern(AWN[0]), 0.3, 1.7); put(S, lantern(AWN[2]), 1.3, 2.3); S.add(bulbs(V(-2.5, 3.6, 0), V(2.5, 3.4, 0), 0.4, 18)); return { dist: 6.5, y: 2 }; },
  "umbrella spool moon": (S) => { put(S, umbrella("#ffd23f"), -1.1, 1.2); put(S, spool(), 0.7, 0.5).scale.setScalar(2.4); put(S, moon(1.6), 2.2, 4.4, -6); return { dist: 5.4, y: 1.5 }; },
};
export const makeFilm = (): Film => { const made: Record<number, (t: number) => Pic> = {}, L = Object.values(PARTS); return { frame: (t) => { const i = Math.min(L.length - 1, Math.floor(t)); made[i] ??= (() => { const S = new NeonSet(), p = L[i](S), d = p.dist ?? 6, y = p.y ?? 1.5; return (t: number) => { p.at?.(t); return S.pic(t, [{ t: 0, pos: [d * 0.2, y + d * 0.06, d], look: [0, y, 0], fov: 45, blur: 0 }], V(0, 1, 0), { wet: 0 }); }; })(); return { a: made[i](t) }; } }; };
