// Lantern Road: the worked example. One world, one unbroken camera, every time comes from the storyboard (scene / cue).
import * as THREE from "three";
import bible from "../bible.json";
import { cue, pulse, scene } from "./engine/clock";
import { clamp, mix, noise2, rnd, smooth, U } from "./engine/core";
import { cameraAt, Key } from "./engine/camera";
import { Character, Look } from "./engine/character";
import { boat, campfire, cottage, Lantern, lampPost, pineTree, roundTree } from "./engine/props";
import { makeWater, mixMood, Mood, MOODS, particles, Sky } from "./engine/sky";
import { plants, Voxels } from "./engine/voxels";
import type { Film } from "./engine/View";

const SHORE = -46, roadX = (z: number) => 2.6 * Math.sin(z * 0.085) * smooth(2, -8, z) * smooth(SHORE, SHORE + 12, z);
/** top block of the ground at a column; walkers stand at height + 1 */
const ground = (x: number, z: number) => { const d = Math.abs(x - roadX(z)); if (z < SHORE - 1) return -1 - Math.min(3, Math.floor((SHORE - 1 - z) / 2)); const hill = noise2(x * 0.06 + 9, z * 0.06, 1) * 7 * smooth(3, 13, d) + noise2(x * 0.09, z * 0.09, 2) * 13 * smooth(16, 40, d); return Math.floor((1 + 3 * smooth(SHORE + 6, -14, z) + hill) * smooth(SHORE - 1, SHORE + 7, z)); };
const walkY = (z: number) => { let s = 0; for (let i = -3; i <= 3; i++) s += ground(roadX(z), Math.floor(z + i * 0.35)); return s / 7 + 1; };

export const makeFilm = (): Film => {
  const world = new THREE.Scene(), sky = new Sky(world), winter = new Voxels(), summer = new Voxels(), both = new Voxels(), far = new Voxels(), flowers: number[][] = [], tufts: number[][] = [], daisies: number[][] = [];
  const T = { step: cue("first-step"), lamps: [cue("lamp1"), cue("lamp2"), cue("lamp3")], postsDie: cue("posts-die"), dies: cue("lantern-dies"), dawn: cue("dawn"), run: cue("run"), arrive: cue("arrive"), pass: cue("pass-light"), s5: scene("LR05"), s6: scene("LR06"), s3: scene("LR03") };
  // Noor's walk: distance along the road is a pure function of time
  const zAt = (t: number) => { const stop = T.dies - 0.1, a = -2.35 * (Math.max(0, Math.min(t, stop) - T.step)), end = -2.35 * (stop - T.step), k = clamp((t - T.run) / (T.arrive - T.run)); return a + (SHORE + 3.2 - end) * (k + 0.06 * Math.sin(k * Math.PI * 2) * -1); };
  const posts = T.lamps.map((t) => ({ ...lampPost(), z: Math.round(zAt(t)) - 5 }));

  for (let x = -46; x <= 46; x++) for (let z = 16; z >= SHORE - 9; z--) {
    const h = ground(x, z), d = Math.abs(x - roadX(z)), sand = z < SHORE + 5 - noise2(x * 0.3, 1) * 3, road = d < 1.7 + rnd(x, z) * 0.5 && z < 2 && !sand;
    for (let y = h - 3; y < h; y++) { winter.set(x, y, z, "dirt"); summer.set(x, y, z, sand ? "sand" : "dirt"); }
    winter.set(x, h, z, road ? "packed" : "snow"); summer.set(x, h, z, sand ? "sand" : road ? "path" : "grass"); if (sand || z > 14) continue;
    const r = rnd(x, z, 5), nearHome = Math.abs(x) < 9 && z > 1; if (d > 8.5 && !nearHome && r > 0.976) { pineTree(winter, x, h + 1, z, 4 + Math.floor(rnd(x, z, 6) * 5)); if (r > 0.984) roundTree(summer, x, h + 1, z, 4 + Math.floor(rnd(x, z, 7) * 2)); continue; }
    if (d > 1.9 && d < 34 && !nearHome && !(z < SHORE + 14 && x > 0 && x < 9)) for (let i = 0; i < (d < 14 ? 3 : 2); i++) { const px = x + rnd(x, z, 10 + i), pz = z + rnd(x, z, 20 + i), q = rnd(x, z, 30 + i), patch = noise2(x * 0.16, z * 0.16, 4); (patch > 0.42 && q > 0.62 ? flowers : q > 0.9 ? daisies : tufts).push([px, h + 1, pz, patch > 0.42 && q > 0.62 ? 0.85 + q * 0.35 : 0.6 + q * 0.4]); }
  }
  const hy = ground(0, 8) + 1; both.box(-4, hy - 1, 4, 4, hy - 1, 11, "stone"); winter.box(-4, hy, 4, 4, hy + 9, 11, null); summer.box(-4, hy, 4, 4, hy + 9, 11, null); cottage(both, -3, hy, 5); for (const x of [-2, 2]) both.set(x, hy + 1, 5, "window"); both.box(0, hy, 5, 0, hy + 1, 5, "darkPlanks");
  for (let x = -70; x <= 70; x++) for (let z = 0; z < 12; z++) { const h = Math.floor(noise2(x * 0.09, z * 0.12, 8) * 9 * Math.sin(((z + 1) / 13) * Math.PI) + noise2(x * 0.3, z * 0.3, 3) * 3); for (let y = Math.max(-1, h - 4); y <= h; y++) far.set(x, y, z, h > 5 && y === h ? "snow" : "stone"); }
  const farM = far.mesh({ shadow: false }); farM.scale.setScalar(2); farM.position.set(0, -1, -150); world.add(farM, winter.mesh({ wave: -1 }), summer.mesh({ wave: 1 }), both.mesh(), plants("sunflower", flowers, { wave: 1 }), plants("tuft", tufts, { wave: 1, wind: 0.12 }), plants("daisy", daisies, { wave: 1 }));
  posts.forEach((p, i) => { const s = i % 2 ? -1 : 1, x = Math.floor(roadX(p.z)) + (s > 0 ? 2.6 : -4.4); p.group.position.set(x, ground(x, Math.floor(p.z)) + 1, p.z); p.group.rotation.y = s > 0 ? Math.PI : 0; world.add(p.group); });
  const lake = makeWater(260, 200); lake.mesh.position.set(0, 0.45, SHORE - 98); world.add(lake.mesh); const bt = boat(); bt.position.set(-5.2, 0.75, SHORE - 2.5); bt.rotation.y = 0.5; world.add(bt); const fire = campfire(); fire.group.position.set(-3.1, ground(-3, SHORE + 3) + 1, SHORE + 3.4); world.add(fire.group);
  const snow = particles(900, { color: "#f2f6ff", size: 0.055, box: [26, 16, 26], vel: [0.35, -1.25, 0.2], sway: 0.35 }), petals = particles(170, { color: "#ffd75a", size: 0.09, box: [26, 11, 26], vel: [0.9, 0.12, 1.1], sway: 0.6 }), embers = particles(70, { color: "#ff9a3c", size: 0.045, box: [9, 7, 9], vel: [0.12, 0.7, 0.1], sway: 0.3, glow: 3 }); world.add(snow.mesh, petals.mesh, embers.mesh);

  const noor = new Character("Noor", bible.characters.noor.look as unknown as Look), ilan = new Character("Ilan", bible.characters.ilan.look as unknown as Look), ln = new Lantern(), li = new Lantern(); noor.handR.add(ln.group); ilan.handL.add(li.group); world.add(noor.root, ilan.root);
  const lp = new THREE.Vector3(), np = new THREE.Vector3(), at = (v: () => THREE.Vector3, x: number, y: number, z: number) => () => v().clone().add(new THREE.Vector3(x, y, z)), N = () => np, L = () => lp, ix = 1.5;
  // The camera script. Offsets ride with Noor (N) or her lantern (L); she faces -z, so negative z is in front of her.
  const keys: Key[] = [
    { t: 0, pos: at(L, 0, 0, -0.62), look: L, fov: 38, blur: 0 },
    { t: 1.1, pos: at(L, 0.05, 0.02, -0.95), look: L, fov: 38, blur: 0.004 },
    { t: scene("LR01").at(0.8), pos: at(N, 1.7, 1.5, -6.2), look: at(N, 0, 1.25, 0), fov: 42, blur: 0.03 },
    { t: T.step + 0.5, pos: at(N, 4.6, 1.8, -3.4), look: at(N, 0.2, 1.3, -0.3), fov: 46, blur: 0.03, focus: at(N, 0, 1.4, 0) },
    { t: T.lamps[0] + 0.25, pos: at(N, 4.4, 2.0, 3.0), look: at(N, 0.1, 1.5, -1.0), fov: 48, blur: 0.03, focus: at(N, 0, 1.4, 0) },
    { t: T.lamps[1] + 0.3, pos: at(N, 1.6, 2.5, 5.6), look: at(N, 0.1, 1.9, -3), fov: 47, blur: 0.04, focus: at(N, 0, 1.4, 0) },
    { t: T.s3.t0 + 0.1, pos: at(N, 0.4, 2.0, 5.2), look: at(N, 0, 1.8, -1), fov: 47, blur: 0.04, focus: at(N, 0, 1.4, 0) },
    { t: T.s3.t0 + 0.75, pos: at(N, -3.0, 2.3, 3.2), look: at(N, 0, 1.45, -0.2), fov: 46, blur: 0.04, focus: at(N, 0, 1.4, 0) },
    { t: T.postsDie, pos: at(N, -3.6, 1.4, -0.6), look: at(N, 0, 1.4, -0.1), fov: 43, blur: 0.04, focus: at(N, 0, 1.6, 0) },
    { t: T.dies + 0.25, pos: at(N, -1.0, 1.25, -2.9), look: at(N, 0, 1.45, 0), fov: 40, blur: 0.03, hold: true },
    { t: T.dawn + 0.15, pos: at(N, -0.9, 1.25, -2.8), look: at(N, 0, 1.5, 0), fov: 40, blur: 0.03, hold: true },
    { t: T.run + 0.1, pos: at(N, -3.6, 3.0, 2.6), look: at(N, 0, 1.6, -0.5), fov: 50, blur: 0.03, focus: at(N, 0, 1.4, 0) },
    { t: scene("LR04").at(0.68), pos: at(N, -1.2, 4.9, 8.2), look: at(N, 0, 2.7, -9), fov: 50, blur: 0.03, focus: at(N, 0, 1.4, 0) },
    { t: T.s5.at(0.12), pos: at(N, 1.8, 3.0, 6.6), look: at(N, 0.2, 1.9, -4), fov: 48, blur: 0.03, focus: at(N, 0, 1.4, 0) },
    { t: T.arrive - 0.35, pos: [2.2, 3.6, SHORE + 11.6], look: [0.9, 2.0, SHORE + 2.6], fov: 44, blur: 0.04 },
    { t: T.pass - 0.1, pos: [1.0, 3.3, SHORE + 10], look: [0.85, 2.15, SHORE + 3.0], fov: 42, blur: 0.05 },
    { t: T.s6.at(0.1), pos: [7.0, 5.6, SHORE + 3.6], look: [0.75, 1.8, SHORE + 3.1], fov: 46, blur: 0.04 },
    { t: T.s6.at(0.42), pos: [0.75, 2.8, SHORE - 5.4], look: [0.85, 2.55, SHORE + 3], fov: 41, blur: 0.05 },
    { t: T.s6.at(0.8), pos: at(L, 0.03, 0.02, -0.98), look: L, fov: 38, blur: 0.004 },
    { t: T.s6.t1 - 1 / 30, pos: at(L, 0, 0, -0.62), look: L, fov: 38, blur: 0 },
  ];
  const solid = (t: number) => (p: THREE.Vector3) => (both.hits(p) ? "the cottage" : (t < T.dawn ? winter : summer).hits(p) ? "the ground or a tree" : [noor, ilan].find((c) => Math.hypot(p.x - c.root.position.x, p.z - c.root.position.z) < 0.45 && p.y < c.root.position.y + 2.1)?.name ?? null);
  return { frame: (t) => {
    const z = zAt(t), moving = (t > T.step && t < T.dies - 0.1) || (t > T.run && t < T.arrive), speed = moving ? (t > T.run ? 1 : 0.72) * Math.min(1, smooth(t > T.run ? T.run : T.step, (t > T.run ? T.run : T.step) + 0.3, t), 1 - smooth(T.arrive - 0.35, T.arrive, t), t < T.dawn ? 1 - smooth(T.dies - 0.5, T.dies - 0.1, t) : 1) : 0;
    const away = 1 - smooth(T.arrive - 1, T.arrive, t), dead = smooth(T.dies - 0.2, T.dies + 0.05, t) * (1 - smooth(T.dawn, T.dawn + 0.5, t)), lift = smooth(T.dawn, T.dawn + 0.7, t), down = smooth(T.dies, T.dies + 0.4, t) * (1 - lift), give = smooth(T.pass - 0.75, T.pass - 0.05, t) * (1 - smooth(T.pass + 0.8, T.s6.t0 + 0.5, t));
    U.uT.value = t; np.set(roadX(z) * away, walkY(z), z); const turn = Math.atan2(roadX(z - 1) - roadX(z), -1) * away + (away < 1 ? Math.PI * (1 - away) : 0);
    noor.expression = t < T.dies ? "neutral" : t < T.dawn + 0.25 ? "sad" : t < T.s5.at(0.4) ? "hope" : "smile"; ilan.expression = t < T.pass ? "hope" : "smile";
    noor.pose(t, np, (t < T.arrive - 1 ? mix(-Math.PI * Math.sign(-turn), turn, smooth(T.step - 0.3, T.step + 0.4, t)) : Math.PI) - give * 0.75, { walk: -z / 1.75, stride: speed * (t > T.run ? 1.15 : 0.8), armR: mix(-1.32 - give * 0.12, -0.75, down), headPitch: 0.62 * down - 0.16 * lift * (1 - smooth(T.run, T.run + 1, t)), headYaw: -0.25 * give, lean: t > T.run ? speed * 0.14 : 0 });
    ilan.pose(t, new THREE.Vector3(ix, walkY(SHORE + 3.2), SHORE + 3.2), Math.PI + 0.75 * give + (1 - smooth(T.s5.at(0.35), T.arrive, t)) * 0.9, { armL: -1.05 - 0.35 * smooth(T.arrive, T.pass - 0.1, t), headYaw: 0.3 * give + (1 - smooth(T.arrive, T.pass, t)) * 0.3 });
    noor.hang(ln.group, "R"); ilan.hang(li.group, "L"); noor.root.updateMatrixWorld(true); ln.group.getWorldPosition(lp); lp.y -= 0.42 * 0.75;
    const breath = 0.94 + 0.06 * pulse(t), gutter = t > T.postsDie && t < T.dies ? 0.55 + 0.45 * Math.sin(Math.floor(t * 12) * 2.4) : 1; ln.set((1 - dead) * breath * gutter); li.set(smooth(T.pass, T.pass + 0.3, t) * breath);
    posts.forEach((p, i) => p.lamp.set(Math.max(smooth(T.lamps[i], T.lamps[i] + 0.18, t) * (1 - smooth(T.postsDie + i * 0.16, T.postsDie + i * 0.16 + 0.1, t)), smooth(T.s6.t0 + 0.25 * (2 - i), T.s6.t0 + 0.25 * (2 - i) + 0.2, t)) * breath, 7)); fire.update(t, 1);
    U.uWave.value.set(roadX(zAt(T.dies)), zAt(T.dies), t < T.dawn ? -10 : 1 + 95 * Math.pow(clamp((t - T.dawn) / 2.6), 1.7));
    let m: Mood = t < T.dawn ? mixMood(MOODS.night, MOODS.blackout, smooth(T.postsDie, T.dies + 0.2, t)) : mixMood(MOODS.blackout, MOODS.golden, smooth(T.dawn, T.dawn + 0.9, t)); if (t > T.s5.t0) m = mixMood(MOODS.golden, MOODS.violet, smooth(T.s5.t0 + 0.6, T.pass + 0.2, t)); if (t > T.s6.t0 - 0.9) m = mixMood(MOODS.violet, MOODS.night, smooth(T.s6.t0 - 0.9, T.s6.t0 + 1.4, t));
    const shot = cameraAt(keys, t, t < 1 || t > T.s6.at(0.75) ? 0 : 0.012); sky.apply(m, np, shot.pos); lake.update(t, m); snow.update(t, shot.pos, t < T.dawn ? 1 : 1 - smooth(T.dawn, T.dawn + 0.7, t)); petals.update(t, shot.pos, smooth(T.dawn + 0.5, T.run + 0.8, t) * (1 - smooth(T.s6.t0 - 1, T.s6.t0, t))); embers.update(t, fire.group.position.clone().add(new THREE.Vector3(0, 3, 0)), smooth(T.s5.t0, T.arrive, t));
    return { a: { scene: world, shot, exposure: m.exposure, saturation: m.saturation, bloom: 0.3, solid: solid(t) } };
  } };
};
