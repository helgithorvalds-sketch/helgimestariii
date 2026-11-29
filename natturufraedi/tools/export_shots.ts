// Writes out/kafli01/shots.json for scripts/short_qa.py (and Tasks 8-9): the shot boundaries, the planned white
// flashes and the crossfades of Kafli 1, all built from words.json by story.ts / cues.ts.
//   npx tsx tools/export_shots.ts [out.json]
// short_qa.py reads `shots` [{id, a, b}], `flash` [a, b], `xfade` [[a, b], ...] and `planned` [[a, b], ...]; it ignores the
// rest (row, scene, light, the cue table), which is there for the sound pass and the final render.
import fs from "node:fs";
import path from "node:path";
import { SHOTS, TOTAL, XFADE, FLASHES, FPS } from "../src/kaflar/kafli01/story";
import { CUES } from "../src/kaflar/kafli01/cues";

const out = process.argv[2] ?? "out/kafli01/shots.json";
const flashes = FLASHES.map((f) => [f, f + 4] as [number, number]);
const xfade = SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]);
const meta = {
  composition: "Kafli01", fps: FPS, total: TOTAL,
  shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, row: s.row, scene: s.scene, light: s.light, ...(s.set ? { set: s.set } : {}), ...(s.anchor ? { anchor: `${s.anchor.word}#${s.anchor.nth}` } : {}) })),
  flash: flashes[0],
  xfade,
  planned: flashes.slice(1),
  cues: CUES.map(({ kind, id, word, nth, lead, a, b }) => ({ kind, id, word: `${word}#${nth}`, lead, a, b })),
};
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(meta, null, 1) + "\n");
console.log(`wrote ${out}: ${meta.shots.length} shots, ${TOTAL} frames, flashes ${FLASHES.join(", ")}, xfades ${xfade.map((x) => x.join("-")).join(", ")}`);
