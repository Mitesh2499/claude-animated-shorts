// Renders the film: each frame averages N sub-frames (shutter time + lens position + sub-pixel jitter), which gives motion blur,
// depth of field and anti-aliasing in one pass, like reference A. Then bloom, filmic tone curve, grade, vignette.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { TexturePass } from "three/examples/jsm/postprocessing/TexturePass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { cancelRender, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { Shot } from "./camera";
export type Pic = { scene: THREE.Scene; shot: Shot; exposure: number; saturation: number; /** opens dark areas: 0 = off, 0.3 = strong */ lift?: number; /** colours the dull parts only, leaves vivid ones alone: 0 = off */ vibrance?: number; fade?: number; bloom?: number; /** name of whatever fills a point, or null: guards the camera against flying through things */ solid?: (p: THREE.Vector3) => string | null };
/** a film returns one picture, or two with a weight while a dissolve runs */
export type Film = { frame: (t: number) => { a: Pic; b?: Pic; k?: number; /** x sub-frames, for very fast camera moves (sequence() sets it) */ boost?: number } };
const halton = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const GRADE = { uniforms: { tDiffuse: { value: null }, ex: { value: 1 }, sat: { value: 1 }, fade: { value: 0 }, lift: { value: 0 }, vib: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }",
  fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float ex, sat, fade, lift, vib; vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  void main(){ vec3 c = texture2D(tDiffuse, v).rgb * ex * .82; c = aces(c); float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, sat); if (vib > 0.) { float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)); c = mix(vec3(l), c, 1. + vib * (1. - clamp((hi - lo) / max(hi, .001), 0., 1.))); } c += vec3(-.004, .0, .012) * (1. - l); c = pow(max(c, 0.), vec3(1./2.2)); if (lift > 0.) { float y = dot(c, vec3(.2126,.7152,.0722)); c *= 1. + lift * 1.6 * pow(1. - clamp(y, 0., 1.), 3.); } vec2 q = v - .5; c *= 1. - dot(q, q) * .42; c *= 1. - fade; c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }` };

export const View: React.FC<{ make: () => Film }> = ({ make }) => {
  const f = useCurrentFrame(), { width: W, height: H, fps } = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null), p = getInputProps() as { samples?: number; scale?: number; preview?: boolean }, N0 = p.samples ?? 12, S = p.scale ?? 1;
  const film = useMemo(make, [make]), kit = useRef<any>(null);
  useLayoutEffect(() => {
    const h = delayRender(`voxel frame ${f}`);
    try {
      if (!kit.current) {
        const w = Math.round(W * S), hh = Math.round(H * S), r = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); r.setPixelRatio(1); r.setSize(w, hh, false); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
        const one = new THREE.WebGLRenderTarget(w, hh, { type: THREE.HalfFloatType }), acc = new THREE.WebGLRenderTarget(w, hh, { type: THREE.FloatType, depthBuffer: false }), add = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: one.texture }, k: { value: 1 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec2 v; uniform sampler2D t; uniform float k; void main(){ gl_FragColor = vec4(min(texture2D(t, v).rgb, 24.) * k, 1.); }", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true }));
        const comp = new EffectComposer(r); comp.setPixelRatio(1); comp.setSize(w, hh); comp.addPass(new TexturePass(acc.texture)); const bloom = new UnrealBloomPass(new THREE.Vector2(w, hh), 0.32, 0.75, 0.92), grade = new ShaderPass(GRADE); comp.addPass(bloom); comp.addPass(grade); r.extensions.get("EXT_float_blend");
        kit.current = { r, one, acc, add, comp, bloom, grade, cam: new THREE.PerspectiveCamera(45, W / H, 0.05, 900), w, hh };
      }
      const { r, one, acc, add, comp, bloom, grade, cam, w, hh } = kit.current as any, right = new THREE.Vector3(), up = new THREE.Vector3(), fw = new THREE.Vector3(); r.setRenderTarget(acc); r.setClearColor(0, 1); r.clear();
      const N = N0 > 1 ? Math.round(N0 * (film.frame(f / fps).boost ?? 1)) : 1; let mid: Pic | null = null;
      for (let i = 0; i < N; i++) {
        const t = Math.max(0, (f + (N > 1 ? ((i + 0.5) / N - 0.5) * 0.5 : 0)) / fps), q = film.frame(t); if (i === N >> 1) { mid = q.a; const hit = q.a.solid?.(q.a.shot.pos); if (hit) { const msg = `camera is inside ${hit} at ${t.toFixed(2)} s (frame ${f})`; if (p.preview) console.log("HIT " + msg); else throw new Error(msg + ": move the key"); } } // 180 degree shutter
        for (const [pic, k] of [[q.a, 1 - (q.k ?? 0)], [q.b, q.k ?? 0]] as [Pic | undefined, number][]) {
          if (!pic || k <= 0) continue; const s = pic.shot; cam.fov = s.fov; cam.position.copy(s.pos); cam.up.set(0, 1, 0); cam.lookAt(s.look); cam.rotateZ(s.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.matrixWorld.extractBasis(right, up, fw);
          const d = Math.max(0.1, -s.focus.clone().sub(s.pos).dot(fw)), rr = Math.sqrt((i + 0.5) / N) * (N > 1 ? s.blur : 0), an = i * 2.39996 + f * 1.3, a = Math.cos(an) * rr, b = Math.sin(an) * rr; cam.position.addScaledVector(right, a).addScaledVector(up, b); cam.updateMatrixWorld(); const e = cam.projectionMatrix.elements;
          e[8] += (-e[0] * a) / d + ((halton(i + 1, 2) - 0.5) * 2) / w; e[9] += (-e[5] * b) / d + ((halton(i + 1, 3) - 0.5) * 2) / hh; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
          r.shadowMap.needsUpdate = i === 0 || !!q.b; r.setRenderTarget(one); r.setClearColor(0, 1); r.clear(); r.render(pic.scene, cam); r.autoClear = false; add.material.uniforms.k.value = k / N; r.setRenderTarget(acc); add.render(r); r.autoClear = true;
        }
      }
      grade.uniforms.ex.value = mid!.exposure; grade.uniforms.sat.value = mid!.saturation; grade.uniforms.fade.value = mid!.fade ?? 0; grade.uniforms.lift.value = mid!.lift ?? 0; grade.uniforms.vib.value = mid!.vibrance ?? 0; bloom.strength = mid!.bloom ?? 0.32; r.setRenderTarget(null); comp.render(); r.getContext().finish(); continueRender(h);
    } catch (e) { cancelRender(e); }
  }, [f]);
  return <canvas ref={ref} style={{ width: W, height: H }} />;
};
