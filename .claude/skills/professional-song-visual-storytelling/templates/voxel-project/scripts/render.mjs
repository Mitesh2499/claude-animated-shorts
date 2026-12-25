// node scripts/render.mjs video out/picture.mp4 [--samples 12] [--range 0-300]        silent picture; assemble.py adds the original song
// node scripts/render.mjs preview out/preview.mp4                                       whole film, 1 sample, quarter size: check staging first
// node scripts/render.mjs stills out/stills/s_ 0,60,120 [--samples 6] [--scale 0.5]
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const tmp = process.env.REMOTION_TMP || path.join(os.tmpdir(), "remotion-tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler"); const { renderMedia, renderStill, selectComposition } = await import("@remotion/renderer");
const [mode, out, ...rest] = process.argv.slice(2), opt = (n, d) => { const i = rest.indexOf("--" + n); return i < 0 ? d : rest[i + 1]; };
if (!["video", "stills", "preview"].includes(mode) || !out) { console.error("usage: render.mjs video <out.mp4> | stills <prefix> <frames>"); process.exit(1); }
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe", browserExecutable = fs.existsSync(chrome) ? chrome : undefined, chromiumOptions = { gl: "angle" }, inputProps = { samples: Number(opt("samples", { video: 12, stills: 8, preview: 1 }[mode])), scale: Number(opt("scale", { video: 1, stills: 0.5, preview: 0.25 }[mode])), preview: mode === "preview" };
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const hits = []; // camera collisions, listed at the end of a preview (a final render stops at the first one)
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "MusicVideo", browserExecutable, chromiumOptions, inputProps }), t0 = Date.now();
if (mode === "stills") { const Q = rest[0].split(",").map(Number); await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const f = Q.shift(); await renderStill({ composition, serveUrl, frame: Math.min(f, composition.durationInFrames - 1), output: `${out}${String(f).padStart(5, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 90, scale: inputProps.scale, browserExecutable, chromiumOptions, inputProps }); } })); }
else { const r = opt("range"); let last = -10; await renderMedia({ composition, serveUrl, codec: "h264", crf: 15, scale: mode === "preview" ? inputProps.scale : 1, imageFormat: "jpeg", jpegQuality: 95, pixelFormat: "yuv420p", outputLocation: out, muted: true, concurrency: Number(opt("concurrency", 3)), frameRange: r ? r.split("-").map(Number) : undefined, timeoutInMilliseconds: 300000, onBrowserLog: ({ text }) => { const m = text.match(/HIT (.*?) at .*frame (\d+)/); if (m) hits.push([Number(m[2]), m[1]]); }, browserExecutable, chromiumOptions, inputProps, onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 10) { last = p; console.log(p + "%"); } } }); }
hits.sort((a, b) => a[0] - b[0]).forEach(([f, m], i) => { if (!i || f - hits[i - 1][0] > 2) console.log("COLLISION from frame", f, m); });
console.log("done", ((Date.now() - t0) / 1000).toFixed(0) + " s"); process.exit(0);
