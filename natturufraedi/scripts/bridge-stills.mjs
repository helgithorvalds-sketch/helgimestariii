// usage: COMP=<Comp> node scripts/bridge-stills.mjs <outPrefix> <frame,frame,...> [scale=0.5]   -> <outPrefix><frame>.jpg
// Bundles once, then renders each frame as a jpeg (quality 88). COMP defaults to GeysirShort.
// Env: REMOTION_GL (default swangle: CPU WebGL, as render_chunks.sh; on a machine with a GPU, angle), REMOTION_BROWSER
// (the browser executable: unset, not an executable file or another build than the README Toolchain's, it refuses with
// exit 2 before it bundles or renders anything, tools/browser_guard.sh, Ruling 30), REMOTION_TMP (the bundle temp
// folder). BRIDGE_ENTRY=src/sandboxes/<name>/index.tsx renders a sandbox copy instead of the main project entry.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const guard = spawnSync("bash", [fileURLToPath(new URL("../tools/browser_guard.sh", import.meta.url)), "bridge-stills"], { stdio: "inherit" });
if (guard.status !== 0) process.exit(guard.status ?? 2);
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER;
const chromiumOptions = { gl: process.env.REMOTION_GL || "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "GeysirShort", browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
