// Writes a chapter's shots.json for scripts/short_qa.py, its mix (audio/mixkit.py) and its music plan
// (tools/music.py): the shot boundaries, the planned white flashes, the crossfades and the overlay cues, all built
// from the chapter's words.json by its story.ts / cues.ts (looked up in src/kaflar/registry.ts).
//   npx tsx tools/export_shots.ts <KafliNN> [out.json]      (default out/kafliNN/shots.json)
// short_qa.py reads `shots` [{id, a, b}], `flash` [a, b], `xfade` [[a, b], ...] and `planned` [[a, b], ...]; it ignores the
// rest (row, scene, light, the cue table), which is there for the sound pass and the final render.
import fs from "node:fs";
import path from "node:path";
import { REGISTRY } from "../src/kaflar/registry";

const [comp, outArg] = process.argv.slice(2);
const chapter = comp ? REGISTRY[comp] : undefined;
if (!chapter) {
  console.error(`usage: npx tsx tools/export_shots.ts <composition> [out.json]; ${comp ? `no chapter '${comp}'; ` : ""}` +
    `known: ${Object.keys(REGISTRY).join(", ")} (src/kaflar/registry.ts)`);
  process.exit(2);
}
const { SHOTS, TOTAL, XFADE, FLASHES, FPS, CUES } = chapter;
const out = outArg ?? `out/${comp.toLowerCase()}/shots.json`;
const flashes = FLASHES.map((f) => [f, f + 4] as [number, number]);
const xfade = SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]);
const meta = {
  composition: comp, fps: FPS, total: TOTAL,
  shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, row: s.row, scene: s.scene, light: s.light, ...(s.set ? { set: s.set } : {}), ...(s.anchor ? { anchor: `${s.anchor.word}#${s.anchor.nth}` } : {}) })),
  flash: flashes[0],
  xfade,
  planned: flashes.slice(1),
  cues: CUES.map(({ kind, id, word, nth, lead, a, b }) => ({ kind, id, word: `${word}#${nth}`, lead, a, b })),
};
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(meta, null, 1) + "\n");
console.log(`wrote ${out}: ${meta.shots.length} shots, ${TOTAL} frames, flashes ${FLASHES.join(", ")}, xfades ${xfade.map((x) => x.join("-")).join(", ")}`);
