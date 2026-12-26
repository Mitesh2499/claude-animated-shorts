// node scripts/stills.mjs outDir frame,frame,... [scale]    bundles once, shoots 4 stills at a time
import fs from "node:fs"; import path from "node:path";
const tmp = "C:/Users/mithi/AppData/Local/Temp/remotion-tmp"; fs.mkdirSync(tmp, { recursive: true }); process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler"); const { renderStill, selectComposition, openBrowser } = await import("@remotion/renderer");
const [out, frames, scale] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe", chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"), enableCaching: false });
const br = await openBrowser("chrome", { browserExecutable, chromiumOptions }), composition = await selectComposition({ serveUrl, id: "LanguageRhyme", puppeteerInstance: br, onBrowserLog: (l) => l.type === "error" && console.log(l.text) });
const q = frames.split(",").map(Number);
await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const f = q.shift(); await renderStill({ composition, serveUrl, frame: f, output: `${out}/${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 90, scale: Number(scale || 0.35), puppeteerInstance: br }); } }));
await br.close({ silent: true }); console.log("stills done");
