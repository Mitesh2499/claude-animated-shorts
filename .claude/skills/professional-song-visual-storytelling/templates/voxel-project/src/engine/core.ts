// Shared maths, deterministic noise, 16 px block textures and the material factory. No Math.random anywhere: frames render in parallel.
import * as THREE from "three";
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const rnd = (...n: number[]) => { let h = 2166136261; for (const v of n) { h = Math.imul(h ^ (Math.floor(v * 1000) | 0), 16777619); h ^= h >>> 13; } h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export const noise2 = (x: number, y: number, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t: number) => t * t * (3 - 2 * t); return mix(mix(rnd(i, j, s), rnd(i + 1, j, s), f(u)), mix(rnd(i, j + 1, s), rnd(i + 1, j + 1, s), f(u)), f(v)); };

/** uniforms every patched material shares */
export const U = { uT: { value: 0 }, uWave: { value: new THREE.Vector3(0, 0, -1) }, uLift: { value: new THREE.Vector4(0, 0, -10, 12) }, uPull: { value: new THREE.Vector4(0, 0, 0, 0) } }; // wave: centre x, centre z, radius. lift: centre x, centre z, front radius, height; pull: where loose blocks drift, w = share of them swallowed (0..1)

const canvasTex = (w: number, h: number, draw: (x: number, y: number) => string | null) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = draw(x, y); if (v) { g.fillStyle = v; g.fillRect(x, y, 1, 1); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.anisotropy = 8; return t;
};
/** pixel art from strings: one char = one pixel, looked up in the palette ('.' = transparent) */
export const spriteTex = (rows: string[], pal: Record<string, string>) => canvasTex(rows[0].length, rows.length, (x, y) => pal[rows[y][x]] ?? null);

// 16x16 block textures: 4-6 close shades in clustered runs (reference A), never per-pixel white noise and never a flat colour
type Paint = (x: number, y: number, s: number) => string;
const run = (cols: string[], lx: number, ly: number): Paint => (x, y, s) => cols[Math.floor((rnd(Math.floor((x + Math.floor(rnd(y, s) * lx)) / lx), Math.floor(y / ly), s) * 0.8 + rnd(x, y, s + 9) * 0.2) * cols.length)];
const rows = (cols: string[], gap: string, h: number, joint: number): Paint => (x, y, s) => (y % h === h - 1 || (x + (Math.floor(y / h) % 2) * (joint / 2)) % joint === joint - 1 ? gap : run(cols, 5, 1)(x, y, s));
const over = (top: Paint, edge: number, side: Paint): Paint => (x, y, s) => (y < edge + Math.floor(rnd(x, s) * 3) ? top(x, y, s) : side(x, y, s));
const dirt = run(["#6b4a30", "#7d583a", "#8a6442", "#5b3e29"], 2, 2), grass = run(["#4f7f2c", "#5f9434", "#6ea53d", "#7db548", "#578a30"], 2, 2), snow = run(["#e9f0fb", "#dfe8f6", "#f5f9ff", "#d5e0f1"], 4, 1);
const PAINT: Record<string, Paint> = {
  dirt, grass, snow, grassSide: over(grass, 3, dirt), snowSide: over(snow, 5, dirt),
  sand: run(["#dccb98", "#e6d7a8", "#d2bf88", "#ecdfb6"], 3, 1), stone: run(["#77797f", "#83858b", "#6b6d73", "#8f9197"], 4, 2), ice: run(["#7fa6ee", "#8fb4f4", "#a5c4f9", "#7198e4"], 6, 1),
  path: run(["#b79a68", "#c6a976", "#a88b5b", "#d0b584"], 3, 2), packed: run(["#c3d0e6", "#cfdaed", "#b6c5df", "#d9e3f3"], 3, 2), wool: run(["#d9dde3", "#c9ced6", "#e6e9ee", "#bcc3cd"], 2, 3),
  planks: rows(["#a37a45", "#b0874f", "#97703e", "#ba9159"], "#6b4c28", 4, 16), darkPlanks: rows(["#5d3a20", "#6a4426", "#52321b", "#734b2b"], "#33200f", 4, 16), bricks: rows(["#77747f", "#84818d", "#6b6873", "#8f8c98"], "#4b4954", 8, 16),
  roof: rows(["#8c4a42", "#9a544a", "#7d4039", "#a65e53"], "#5b2d28", 4, 8), log: (x, y, s) => run(["#5a4128", "#6b4e31", "#4b3520", "#77583a"], 1, 5)(x, y, s), logTop: (x, y) => (Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) > 7 ? "#4b3520" : Math.floor(Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5))) % 2 ? "#b08b58" : "#96733f"),
  leaves: run(["#2f5f22", "#3c7429", "#4b8a33", "#26501c", "#5b9c3d"], 2, 2), pine: run(["#1f4437", "#2a5545", "#18382d", "#356653"], 2, 2), pineSnow: (x, y, s) => (rnd(x, y, s) > 0.72 ? PAINT.pine(x, y, s) : snow(x, y, s)),
  gold: run(["#f2c230", "#ffd84d", "#e0aa1f", "#ffe680"], 3, 1), ink: run(["#241a14", "#2e221a", "#1b130e"], 3, 1), white: run(["#f4f1e6", "#e9e5d6", "#fffdf4"], 3, 1), red: run(["#a51d1d", "#b92626", "#8f1616"], 3, 1), coral: run(["#c22a52", "#d83c64", "#a81f44", "#e85a7c"], 2, 2),
  lava: run(["#ff7a1a", "#ff9a2e", "#f25c0a", "#ffc04d"], 4, 3), window: (x, y) => (x % 8 === 0 || y % 8 === 0 ? "#4a3018" : "#ffd98a"), portal: (x, y, s) => (rnd(x, y, s) > 0.86 ? "#b9d0ff" : rnd(x, y, s) > 0.72 ? "#4c5fae" : "#070a1c"),
};
export const addPaint = (name: string, p: Paint) => { PAINT[name] = p; };
export { run as clustered };
const texCache = new Map<string, THREE.Texture>();
export const blockTex = (name: string) => { if (!texCache.has(name)) { const s = [...name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973; if (!PAINT[name]) throw new Error("no block texture: " + name); texCache.set(name, canvasTex(16, 16, (x, y) => PAINT[name](x, y, s))); } return texCache.get(name)!; };
export const EMISSIVE: Record<string, number> = { lava: 2.2, window: 1.8, portal: 1.2 };

/** wave: +1 = visible only inside the wave radius, -1 = only outside. The border dissolves in 1/8-block pixels, like reference A at 3.3 s. */
type Opt = { wave?: 0 | 1 | -1; wind?: number; lift?: boolean };
const LIFT = `uniform vec4 uLift; uniform vec4 uPull; float lh(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float liftK(vec3 c){ return 1. - exp(-.14 * max(0., uLift.z - distance(c.xz, uLift.xy) - lh(c) * 6.)); }
  mat3 liftR(vec3 c, float k){ vec3 a = normalize(vec3(lh(c + 3.), lh(c + 5.), lh(c + 7.)) - .5); float g = k * (lh(c + 11.) - .5) * 9. + k * uT * (lh(c + 13.) - .5) * .8, s = sin(g), o = cos(g), i = 1. - o; return mat3(o + a.x*a.x*i, a.y*a.x*i + a.z*s, a.z*a.x*i - a.y*s, a.x*a.y*i - a.z*s, o + a.y*a.y*i, a.z*a.y*i + a.x*s, a.x*a.z*i + a.y*s, a.y*a.z*i - a.x*s, o + a.z*a.z*i); }
  vec3 liftP(vec3 p, vec3 c){ float k = liftK(c); if (k <= 0.) return p; float h = lh(c + 17.); return liftR(c, k) * (p - c) * (1. - .35 * k) * (1. - smoothstep(0., .25, uPull.w * 1.25 - lh(c + 29.)) * step(.001, uPull.w)) + c + vec3((lh(c + 19.) - .5) * 9., uLift.w * (.25 + .95 * h), (lh(c + 23.) - .5) * 5.) * k + uPull.xyz * k * k * (.35 + .65 * h); }
`;
const patch = (m: THREE.Material, { wave = 0, wind = 0, lift = false }: Opt) => {
  if (!wave && !wind && !lift) return m;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    const cell = `vec3 cc = vec3(0.);\n#ifdef USE_INSTANCING\ncc = vec3(floor(instanceMatrix[3].x) + .5, floor(instanceMatrix[3].y + .01) - .5, floor(instanceMatrix[3].z) + .5);\n#else\ncc = cell;\n#endif\n`;
    s.vertexShader = "uniform float uT; varying vec3 vWP;\n" + (lift ? LIFT + "#ifndef USE_INSTANCING\nattribute vec3 cell;\n#endif\n" : "") + s.vertexShader
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${wind ? `{ float px = 0., pz = 0.;\n#ifdef USE_INSTANCING\npx = instanceMatrix[3].x; pz = instanceMatrix[3].z;\n#endif\nfloat k = ${wind.toFixed(3)} * max(0., position.y); transformed.x += k * (sin(uT * 1.5 + px * .35 + pz * .22) + .35 * sin(uT * 3.7 + px * 1.3)); transformed.z += k * .5 * sin(uT * 1.1 + pz * .4); }` : ""}`)
      .replace("#include <project_vertex>", lift ? `vec4 lq = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nlq = instanceMatrix * lq;\n#endif\n{ ${cell} lq.xyz = liftP(lq.xyz, cc); } vWP = lq.xyz; vec4 mvPosition = modelViewMatrix * lq; gl_Position = projectionMatrix * mvPosition;` : "#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvWP = (modelMatrix * q).xyz; }")
      .replace("#include <worldpos_vertex>", lift ? "vec4 worldPosition = lq;" : "#include <worldpos_vertex>");
    s.fragmentShader = "uniform vec3 uWave; varying vec3 vWP; float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }\n" + s.fragmentShader
      .replace("#include <map_fragment>", `#include <map_fragment>\n${wave ? `{ vec3 c = floor(vWP * 8. + .01); float d = distance(vWP.xz, uWave.xy) + (h31(c) - .5) * 5.; if (${wave > 0 ? "d > uWave.z" : "d <= uWave.z"}) discard; }` : ""}`);
  };
  m.customProgramCacheKey = () => `v${wave}w${wind}l${lift}${m.type}`; return m;
};
const matCache = new Map<string, THREE.Material>();
export const blockMat = (name: string, o: Opt = {}) => {
  const k = name + JSON.stringify(o); if (!matCache.has(k)) {
    const map = blockTex(name), e = EMISSIVE[name];
    matCache.set(k, patch(new THREE.MeshLambertMaterial({ map, vertexColors: true, ...(e ? { emissive: "#ffffff", emissiveMap: map, emissiveIntensity: e } : {}) }), o));
  } return matCache.get(k)!;
};
export const cutoutMat = (map: THREE.Texture, o: Opt = {}) => patch(new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide }), o);
export const depthMat = (o: Opt, map?: THREE.Texture) => patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, ...(map ? { map, alphaTest: 0.5 } : {}) }), o);
