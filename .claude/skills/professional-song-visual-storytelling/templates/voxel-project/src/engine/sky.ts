// Sky dome, moods (time of day), sun light, reflective water and block particles.
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { mix, rnd, U } from "./core";
export type Mood = { zenith: string; horizon: string; glow: string; cloud: string; cloudShade: string; sun: string; ambient: string; ground: string; water: string; sunPower: number; ambientPower: number; disc: number; moon: number; stars: number; clouds: number; fog: number; exposure: number; saturation: number; az: number; el: number; /** 0 = off .. 1 = a black disc fully covers the sun */ eclipse?: number };
// colours sampled from reference A (style-voxel-cinematic.md)
export const MOODS: Record<string, Mood> = {
  golden: { zenith: "#4c4f9a", horizon: "#f08a50", glow: "#ffd391", cloud: "#ffd2a6", cloudShade: "#94647c", sun: "#ffc27a", ambient: "#b9b4dc", ground: "#8a6a4a", water: "#2b3560", sunPower: 4.4, ambientPower: 2.1, disc: 1, moon: 0, stars: 0, clouds: 0.62, fog: 0.0045, exposure: 0.84, saturation: 1.32, az: 0, el: 9 },
  violet: { zenith: "#2c3a78", horizon: "#b98c98", glow: "#ffc79a", cloud: "#e6b7a2", cloudShade: "#5d4f6e", sun: "#ff9d62", ambient: "#8f8ec4", ground: "#4d4258", water: "#1a1c38", sunPower: 2.6, ambientPower: 1.2, disc: 0.6, moon: 0, stars: 0.15, clouds: 0.75, fog: 0.008, exposure: 0.95, saturation: 1.1, az: 0, el: 6 },
  // bright set for social feeds (references/colour-for-reels.md): blue day, candy sunset, luminous night
  sunny: { zenith: "#1670dc", horizon: "#7fdcf0", glow: "#ffd95e", cloud: "#ffffff", cloudShade: "#9fc4f0", sun: "#fff0cc", ambient: "#cfe6ff", ground: "#b09a78", water: "#0a9fb4", sunPower: 3.7, ambientPower: 2.3, disc: 0.62, moon: 0, stars: 0, clouds: 0.5, fog: 0.0018, exposure: 0.92, saturation: 1.18, az: 0, el: 13 },
  candy: { zenith: "#5a49d6", horizon: "#ff9a9e", glow: "#ffe08a", cloud: "#ffd3df", cloudShade: "#b27ad8", sun: "#ffc48e", ambient: "#dcc8ff", ground: "#a0708a", water: "#2f62c8", sunPower: 3.4, ambientPower: 2.3, disc: 1, moon: 0, stars: 0, clouds: 0.62, fog: 0.003, exposure: 0.95, saturation: 1.14, az: 0, el: 6 },
  festive: { zenith: "#1f1f92", horizon: "#9a4fc8", glow: "#c9b6ff", cloud: "#8f74ea", cloudShade: "#3d2f9e", sun: "#cdd6ff", ambient: "#aab0ff", ground: "#6a4f9a", water: "#1a3fae", sunPower: 2.0, ambientPower: 1.8, disc: 0, moon: 1, stars: 1, clouds: 0.4, fog: 0.0028, exposure: 1.04, saturation: 1.12, az: 0, el: 30 },
  // total eclipse: red horizon all round, stars out, almost no light
  eclipse: { zenith: "#04051a", horizon: "#5c2434", glow: "#ffd2a0", cloud: "#4a2a40", cloudShade: "#120c22", sun: "#ffb58a", ambient: "#4a4c94", ground: "#2a1626", water: "#070714", sunPower: 0.7, ambientPower: 0.95, disc: 0.25, moon: 0, stars: 1, clouds: 0.3, fog: 0.006, exposure: 1, saturation: 1.15, az: 0, el: 15 },
  night: { zenith: "#02040f", horizon: "#152346", glow: "#7f9be0", cloud: "#2b3a66", cloudShade: "#0a1024", sun: "#8fabf0", ambient: "#4a66b8", ground: "#141c38", water: "#060b1e", sunPower: 0.85, ambientPower: 0.75, disc: 0, moon: 1, stars: 1, clouds: 0.35, fog: 0.012, exposure: 1.05, saturation: 1.1, az: 0, el: 24 },
  blackout: { zenith: "#010208", horizon: "#0a1126", glow: "#33426e", cloud: "#10182f", cloudShade: "#04070f", sun: "#5f78b8", ambient: "#2c3f78", ground: "#0a0f20", water: "#03060f", sunPower: 0.6, ambientPower: 0.65, disc: 0, moon: 0.5, stars: 0.5, clouds: 0.5, fog: 0.018, exposure: 1, saturation: 0.95, az: 0, el: 24 },
};
const ca = new THREE.Color(), cb = new THREE.Color();
export const mixMood = (a: Mood, b: Mood, k: number): Mood => Object.fromEntries(Object.keys(a).map((n) => { const x = (a as any)[n], y = (b as any)[n]; return [n, typeof x === "number" ? mix(x, y, k) : "#" + ca.set(x).lerp(cb.set(y), k).getHexString()]; })) as Mood;

const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
export class Sky {
  u: Record<string, { value: any }> = { uT: U.uT, zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, cl: { value: new THREE.Color() }, cs: { value: new THREE.Color() }, sd: { value: new THREE.Vector3() }, disc: { value: 1 }, moon: { value: 0 }, stars: { value: 0 }, cov: { value: 0.5 }, ecl: { value: 0 } };
  dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u,
    vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 d; uniform vec3 zen,hor,glow,cl,cs,sd; uniform float disc,moon,stars,cov,uT,ecl; ${NOISE}
    void main(){ vec3 n = normalize(d); float y = max(n.y, 0.), c = dot(n, sd); vec3 col = mix(hor, zen, pow(smoothstep(0., .52, y), .7));
      col = mix(col, glow, disc * .5 * exp(-(1. - c) * 15.)); col += glow * disc * (smoothstep(.976, .984, c) * .42 + exp(-(1. - c) * 60.) * .25);
      vec2 sp = n.xz / (abs(n.y) + .35) * 60.; float st = h21(floor(sp * 3.)); vec2 fq = fract(sp * 3.) - .5; col += stars * step(.985, st) * smoothstep(.22, .0, length(fq)) * (.5 + .5 * sin(uT * 1.3 + st * 900.)) * smoothstep(.02, .2, n.y) * vec3(.85, .9, 1.) * 1.3;
      if (moon > 0.) { vec3 r = normalize(cross(sd, vec3(0, 1, 0))), up = cross(r, sd); vec2 m = vec2(dot(n, r), dot(n, up)) / .105; m = floor(m * 14.) / 14. + .035; float l = length(m); float cr = .82 + .3 * vn(m * 3.1 + 4.) - .25 * smoothstep(.55, .75, vn(m * 5.3)); if (c > 0.) { col = mix(col, vec3(.93, .95, 1.) * cr * 1.25, moon * step(l, 1.)); col += vec3(.35, .45, .75) * moon * exp(-max(0., l - 1.) * 1.6) * .35 * step(1., l); } }
      vec2 q = n.xz / (n.y + .22); float f = fbm(q * 1.15 + vec2(uT * .012, 0.)), f2 = fbm(q * 1.15 + sd.xz * .22 + vec2(uT * .012, 0.)), a = smoothstep(.72 - cov * .42, .86 - cov * .3, f) * smoothstep(.0, .12, n.y);
      col = mix(col, mix(cl, cs, clamp((f2 - f) * 3.2 + .5, 0., 1.)) + glow * disc * exp(-(1. - c) * 9.) * .35, a * .88); if (ecl > 0. && c > 0.) { vec3 r = normalize(cross(sd, vec3(0, 1, 0))), up = cross(r, sd); vec2 m = vec2(dot(n, r), dot(n, up)) / .212 - vec2(1., .35) * (1. - ecl) * 2.6; float tot = smoothstep(.93, 1., ecl), an = atan(m.y, m.x), lc = length(m); col += glow * tot * (exp(-max(0., lc - 1.) * 6.) * 1.1 + exp(-max(0., lc - 1.) * 2.2) * .22 * (.6 + .7 * vn(vec2(an * 5., 2.)))); m = (floor(m * 20.) + .5) / 20.; col = mix(col, vec3(.004, .004, .012), step(length(m), 1.) * smoothstep(-.02, .04, n.y)); }
      if (n.y < 0.) col = hor; gl_FragColor = vec4(col, 1.); }` }));
  sun = new THREE.DirectionalLight(); hemi = new THREE.HemisphereLight(); fog = new THREE.FogExp2(0xffffff, 0.01); mood = MOODS.golden;
  constructor(scene: THREE.Scene, span = 34) { this.dome.renderOrder = -10; this.dome.frustumCulled = false; const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(4096, 4096); Object.assign(s.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 220 }); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.04; s.shadow.radius = 2.5; scene.add(this.dome, s, s.target, this.hemi); scene.fog = this.fog; }
  /** az: degrees from -z (into the scene) towards +x. lightEl: the light may stand higher than the drawn sun so shadows stay readable */
  apply(m: Mood, focus: THREE.Vector3, cam: THREE.Vector3, lightEl = Math.max(m.el, 26)) {
    this.mood = m; const dir = (el: number) => { const a = (m.az * Math.PI) / 180, e = (el * Math.PI) / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); }, u = this.u;
    u.zen.value.set(m.zenith); u.hor.value.set(m.horizon); u.glow.value.set(m.glow); u.cl.value.set(m.cloud); u.cs.value.set(m.cloudShade); u.sd.value.copy(dir(m.el)); u.disc.value = m.disc; u.moon.value = m.moon; u.stars.value = m.stars; u.cov.value = m.clouds; u.ecl.value = m.eclipse ?? 0;
    this.dome.position.copy(cam); this.sun.color.set(m.sun); this.sun.intensity = m.sunPower; const f = focus.clone().round(); this.sun.target.position.copy(f); this.sun.position.copy(f).addScaledVector(dir(lightEl), 90); this.sun.target.updateMatrixWorld();
    this.hemi.color.set(m.ambient); this.hemi.groundColor.set(m.ground); this.hemi.intensity = m.ambientPower * 1.6; this.fog.color.set(m.horizon); this.fog.density = m.fog;
  }
}

/** mirror water with drifting ripples; ice = sharper mirror, no drift */
export const makeWater = (w: number, d: number, o: { ice?: boolean; res?: number } = {}) => {
  const r = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: o.res ?? 768, textureHeight: Math.round((o.res ?? 768) * 1.6), clipBias: 0.01, multisample: 0, shader: { name: "BlockWater", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, deep: { value: new THREE.Color() }, fogC: { value: new THREE.Color() }, fogD: { value: 0.01 }, ice: { value: o.ice ? 1 : 0 } },
    vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 wp; void main(){ vUv = textureMatrix * vec4(position, 1.); wp = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform vec3 color, deep, fogC; uniform sampler2D tDiffuse; uniform float uT, fogD, ice; varying vec4 vUv; varying vec3 wp; ${NOISE}
    void main(){ vec3 v = cameraPosition - wp; float dist = length(v); v /= dist; vec2 p = wp.xz * vec2(.55, 1.5); float t = uT * .55 * (1. - ice); vec2 n = vec2(fbm(p + t) - .5, fbm(p * 1.3 - t + 7.) - .5) * mix(.085, .018, ice) / (1. + dist * .025); vec4 q = vUv; q.xy += n * q.w; vec3 rf = texture2DProj(tDiffuse, q).rgb; float fr = mix(.32, .96, pow(1. - max(v.y, 0.), 3.)); vec3 c = mix(deep, rf, fr); if (ice > .5) c += vec3(.25, .38, .7) * .12 * smoothstep(.5, .75, fbm(wp.xz * vec2(1.2, .35)));
      c = mix(fogC, c, exp(-fogD * fogD * dist * dist)); gl_FragColor = vec4(c, 1.); }` } } as any);
  r.rotation.x = -Math.PI / 2; const u = (r.material as THREE.ShaderMaterial).uniforms; return { mesh: r, update: (t: number, m: Mood) => { u.uT.value = t; u.deep.value.set(m.water); u.fogC.value.set(m.horizon); u.fogD.value = m.fog; } };
};

/** small cubes in a box around the camera (snow, petals, embers, rain); position is a pure function of time, so scrubbing and parallel rendering agree */
export const particles = (n: number, o: { color: string; size: number; box: [number, number, number]; vel: [number, number, number]; sway?: number; glow?: number; stretch?: number }) => {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.color).multiplyScalar(o.glow ?? 1), transparent: true, fog: true }), m = new THREE.InstancedMesh(new THREE.BoxGeometry(o.size, o.size * (o.stretch ?? 1), o.size), mat, n), q = new THREE.Matrix4(), e = new THREE.Euler(); m.frustumCulled = false; const wrap = (v: number, L: number) => ((v % L) + L) % L - L / 2;
  return { mesh: m, update: (t: number, c: THREE.Vector3, amount = 1) => { mat.opacity = Math.min(1, amount * 1.5); m.visible = amount > 0.01; for (let i = 0; i < n; i++) { const a = rnd(i, 1), b = rnd(i, 2), d = rnd(i, 3), k = 0.6 + rnd(i, 4) * 0.8, [X, Y, Z] = o.box; const dx = wrap(a * X + o.vel[0] * k * t + (o.sway ?? 0) * Math.sin(t * k + d * 9) - c.x, X), dy = wrap(b * Y + o.vel[1] * k * t - c.y, Y), dz = wrap(d * Z + o.vel[2] * k * t - c.z, Z);
    const s = i < n * amount ? Math.min(1, Math.max(0, Math.hypot(dx, dy, dz) - 1.4) / 0.8) : 0; // shrink away near the lens, or a flake fills the frame
    q.makeRotationFromEuler(e.set(o.stretch ? 0 : t * k + a * 9, o.stretch ? 0 : t * k * 0.7 + b * 9, 0)).scale(new THREE.Vector3(s, s, s)).setPosition(c.x + dx, c.y + dy, c.z + dz); m.setMatrixAt(i, q); } m.instanceMatrix.needsUpdate = true; } };
};
