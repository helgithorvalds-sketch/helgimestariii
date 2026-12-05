// Kafli 3's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story beat,
// world ramp and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly
// (Recipe T). The shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly
// +30. The anchor snapshot pins which occurrence of each word every anchor resolves to; the prediction pause holds its
// question through the spliced second and the reveal lands on the first word after it; the ppm counter and the
// thermometer roll as odometers and land on their words; every caption and slam fits 1000 px; every overlay string is
// in the embedded faces; and the posed World is per-draw safe on every real shot and across every crossfade.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import words from "../src/kaflar/kafli03/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, stateAt, dofAt, XFADE, LAST_SENTENCE, onPlaque, hikerAt, HERB_AT, arrowAt, N_ARROWS, okHeight, iceThick, type V3 } from "../src/kaflar/kafli03/story";
import { BED } from "../src/shared/sets/herbergi";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, PAUSE_Q, FIELDS, cue } from "../src/kaflar/kafli03/cues";
import { captionTop, SLAMS, BURSTS, OVERLAY_TEXTS } from "../src/kaflar/kafli03/Overlays";
import { odometer } from "../src/kaflar/kafli03/boards/odometer";
import { ppmAt } from "../src/kaflar/kafli03/boards/sameindir";
import { tempAt } from "../src/kaflar/kafli03/boards/frost";
import { FONT_FACES } from "../src/fonts-data";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, burstsFit, captionsFit, captionsNeverOverlap, maxTotal, shiftedFixture } from "./helpers/chapter";
import { LABELS as HJUP_LABELS } from "../src/kaflar/kafli03/boards/hjup";
import { PUSH as KORT_PUSH, kortView, coastPx } from "../src/kaflar/kafli03/boards/kort";
import { COCOON } from "../src/kaflar/kafli03/props";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
/** the Skotlisti (handrit/kafli-03.md): each row's scene id, in order */
const SKOTLISTI = (() => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-03.md"), "utf8");
  return [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
})();
const SCENES = ["ok", "skjoldur", "herbergi", "bord"];
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));
const rowShot = (r: number) => SHOTS.find((s) => s.row === r)!;

describe("kafli03 timeline", () => {
  it("SHOTS are contiguous from 0 to TOTAL, with ids 1..n in order", () => {
    expect(SHOTS[0].a).toBe(0);
    SHOTS.forEach((s, i) => {
      expect(s.id).toBe(i + 1);
      expect(s.b).toBeGreaterThan(s.a);
      if (i) expect(s.a).toBe(SHOTS[i - 1].b);
    });
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("TOTAL = the last word's end + the tail (pipeline.json), inside 1800-maxTotal (2700)", () => {
    expect(TAIL).toBe(PIPELINE.tail);
    expect(TOTAL).toBe(Math.round(W[W.length - 1].end * FPS) + PIPELINE.tail);
    expect(TOTAL).toBe(2623);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(maxTotal("03")).toBe(2700);
    expect(TOTAL).toBeLessThanOrEqual(maxTotal("03"));
  });
  it("covers the 31 Skotlisti rows in order, one shot each, in its own scene; only bord is flat, and every scene is used", () => {
    expect(SKOTLISTI.length).toBe(31);
    expect(SHOTS.length).toBe(31);
    expect(SHOTS.map((s) => s.row)).toEqual(SKOTLISTI.map((r) => r.row));
    for (const s of SHOTS) {
      expect(SCENES).toContain(s.scene);
      expect(s.scene, `shot ${s.id} row ${s.row}`).toBe(SKOTLISTI.find((r) => r.row === s.row)!.scene);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of SCENES) expect(SHOTS.some((s) => s.scene === sc), sc).toBe(true);
  });
  it("the 13 boards: the map, the glaciers going, the molecules, the counter back and on, the ozone, the greenhouse (3), the duvet, the pull, the freezer, the thermometer", () => {
    expect(SHOTS.filter((s) => s.scene === "bord").map((s) => s.row)).toEqual([10, 11, 13, 14, 15, 17, 18, 19, 20, 23, 24, 25, 26]);
  });
  it("every shot after the first starts on its anchor word, 0-3 frames early", () => {
    for (const s of SHOTS.slice(1)) {
      expect(s.anchor, `shot ${s.id}`).toBeDefined();
      const { word, nth, lead } = s.anchor!;
      expect(lead).toBeGreaterThanOrEqual(0);
      expect(lead).toBeLessThanOrEqual(3);
      expect(s.a, `shot ${s.id} ${word}#${nth}`).toBe(at(W, word, nth) - lead);
    }
  });
  it("every 3D shot has its own camera (keys from its first frame, its own framing) and its own lens key; camAt refuses a board", () => {
    const threeD = SHOTS.filter((x) => is3D(x.id));
    for (const s of threeD) {
      expect(TL.CAMS[s.id]?.length, `shot ${s.id}`).toBeGreaterThan(0);
      expect(TL.CAMS[s.id][0].f, `shot ${s.id}`).toBe(s.a);
      expect(TL.DOF.some((d) => d.f === s.a), `shot ${s.id} lens key`).toBe(true);
    }
    // no two 3D shots share a framing (a camera reused across rows is a sampler leftover)
    const sig = threeD.map((s) => { const c = camAt(s.id, s.a + 5); return [...c.pos, ...c.look, c.fov].map((v) => v.toFixed(2)).join(); });
    expect(new Set(sig).size).toBe(sig.length);
    const board = SHOTS.find((s) => !is3D(s.id))!;
    expect(() => camAt(board.id, board.a)).toThrow();
  });
  it("every story beat, flash and kick lands 0-3 frames before its word", () => {
    const { BEATS, FLASHES, KICKS } = buildStory(W);
    expect(Object.keys(BEATS).length).toBeGreaterThan(5);
    for (const [k, b] of Object.entries(BEATS)) {
      expect(b.lead, k).toBeGreaterThanOrEqual(0);
      expect(b.lead, k).toBeLessThanOrEqual(3);
      expect(b.f, k).toBe(at(W, b.word, b.nth) - b.lead);
    }
    const beatFrames = new Set(Object.values(BEATS).map((b) => b.f));
    for (const f of FLASHES) expect(beatFrames.has(f), `flash ${f}`).toBe(true);
    for (const [f] of KICKS) expect(beatFrames.has(f), `kick ${f}`).toBe(true);
  });
  it("crossfades join two 3D shots only (a board has no 3D layer to fade)", () => {
    expect(Object.keys(XFADE).length).toBeGreaterThan(0);
    for (const id of Object.keys(XFADE).map(Number)) {
      expect(is3D(id), `shot ${id}`).toBe(true);
      expect(is3D(id - 1), `shot ${id - 1}`).toBe(true);
    }
  });
  it("the world's story follows the words: the press on 'skjöld', the ppm line on 'fjögur hundruð og fimmtán', the cap thinning, the faces and the extra duvet on their words, the last sentence word by word", () => {
    const B = TL.BEATS;
    const s4 = rowShot(4);
    expect(stateAt(s4.id, B.skjold.f - 1).press).toBe(0);
    expect(stateAt(s4.id, B.skjold.f).walk).toBe(1);
    expect(stateAt(s4.id, s4.b - 1).press).toBe(1);
    const s6 = rowShot(6);
    expect(stateAt(s6.id, B.fjogur.f - 1).lit).toBe(0);
    expect(stateAt(s6.id, B.fimmtan.f).lit).toBe(1);
    const s7 = rowShot(7), s8 = rowShot(8), s9 = rowShot(9);
    expect(stateAt(s7.id, s7.a).ice).toBe(1);
    expect(stateAt(s7.id, s7.a).arrows).toBe(1);
    expect(stateAt(s8.id, s8.a).ice).toBe(1);
    expect(stateAt(s8.id, s8.b - 1).ice).toBeLessThan(0.45);
    expect(stateAt(s8.id, s8.b - 1).arrows).toBe(0);
    expect(stateAt(s9.id, s9.a).ice).toBeLessThan(0.1);
    const s12 = rowShot(12), s28 = rowShot(28);
    expect(s12.swap).toBe(B.talan.f);
    expect(stateAt(s12.id, B.talan.f - 1).late).toBe(false);
    expect(stateAt(s12.id, B.talan.f).late).toBe(true);
    expect(s28.swap).toBe(B.thykka.f);
    expect(stateAt(s28.id, B.thykka.f - 1).duvets).toBe(3);
    expect(stateAt(s28.id, B.thykka.f + 1).duvets).toBe(4);
    // row 31: no word lit before "aðeins"; each of the seven lights on its own spoken word; all seven by "eitthvað"
    const s31 = rowShot(31);
    expect(LAST_SENTENCE.length).toBe(7);
    expect(s31.wordsAt!.length).toBe(7);
    ["aðeins", "þú", "veist", "hvort", "við", "gerðum", "eitthvað"].forEach((wd, i) => {
      const nth = wd === "þú" || wd === "við" ? 1 : 0;
      expect(s31.wordsAt![i], wd).toBe(at(W, wd, nth) - 2);
      expect(stateAt(s31.id, s31.wordsAt![i] - 1).words, wd).toBeLessThanOrEqual(i);
    });
    expect(stateAt(s31.id, s31.wordsAt![6] + 6).words).toBe(7);
  });
});

describe("kafli03 counters (odometers that land on their words)", () => {
  it("an odometer place rolls only while every place below it passes 9 -> 0: no leading digit ever rests half-scrolled", () => {
    for (let v = 0; v <= 1000; v += 0.37) {
      const pl = odometer(v, 3);
      expect(pl.map((p) => p.d).join("")).toBe(String(Math.floor(v) % 1000).padStart(3, "0"));
      for (let i = 0; i < 2; i++) if (pl[i].fr > 0) expect(pl.slice(i + 1).every((p) => p.d === 9), `v ${v.toFixed(2)} place ${i}`).toBe(true);
    }
  });
  it("the ppm counter: 415 on 'fimmtán' (row 13), back to 280 on 'áttatíu' (row 14), 415 again at the cut to row 15, then it keeps ticking up", () => {
    expect(ppmAt(at(W, "fimmtán", 1) - 2)).toBe(415);
    expect(ppmAt(at(W, "áttatíu", 0) - 2)).toBe(280);
    expect(ppmAt(rowShot(15).a)).toBe(415);
    const s15 = rowShot(15);
    let prev = 415;
    for (let f = s15.a + 12; f < s15.b; f += 6) { expect(ppmAt(f)).toBeGreaterThanOrEqual(prev); prev = ppmAt(f); }
    expect(ppmAt(s15.b - 1)).toBeGreaterThan(416);
    // it rolls back through the 300s (no jump): every frame of row 14 within a step of the last on the way down; the
    // roll back up after the word is quicker (its tens digit at most 1.5 a frame)
    const at280 = cue("ppm-280").a;
    for (let f = rowShot(14).a + 1; f < s15.a; f++) expect(Math.abs(ppmAt(f) - ppmAt(f - 1)), `frame ${f}`).toBeLessThan(f <= at280 ? 10 : 15);
  });
  it("the thermometer plunges to -18 on 'frost' (row 26) and stays there", () => {
    const s26 = rowShot(26), frost = at(W, "frost", 0) - 2;
    expect(tempAt(s26.a)).toBeGreaterThan(0);
    expect(tempAt(frost)).toBe(-18);
    expect(tempAt(s26.b - 1)).toBe(-18);
    for (let f = s26.a + 1; f <= frost; f++) expect(tempAt(f), `frame ${f}`).toBeLessThanOrEqual(tempAt(f - 1));
  });
});

describe("kafli03 cues and captions", () => {
  it("every cue has 0 <= lead <= 3 and a = frameOf(wordAt(word, nth)) - lead, inside the film", () => {
    expect(CUES.length).toBeGreaterThan(20);
    for (const c of CUES) {
      expect(c.lead, c.id).toBeGreaterThanOrEqual(0);
      expect(c.lead, c.id).toBeLessThanOrEqual(3);
      expect(c.a, c.id).toBe(at(W, c.word, c.nth) - c.lead);
      expect(c.b, c.id).toBeGreaterThan(c.a);
      expect(c.b, c.id).toBeLessThanOrEqual(TOTAL);
    }
    expect(new Set(CUES.map((c) => c.id)).size).toBe(CUES.length);
  });
  it("the Skotlisti's overlays have their cues: FYRIR JÖKUL?!, ÁGÚST 2019, 415, 2014, EKKI JÖKULL, 200 ÁR, FRYSTIKISTA!, -18 °C", () => {
    const c = (id: string) => CUES.find((x) => x.id === id)!;
    expect([c("slam-jokul").word, c("slam-jokul").nth]).toEqual(["fyrir", 0]);
    expect(c("badge-agust").word).toBe("ágúst");
    expect([c("slam-415").word, c("slam-415").nth]).toEqual(["fimmtán", 0]);
    expect(c("badge-2014").word).toBe("okjökull");
    expect([c("stamp-ekki").word, c("stamp-ekki").nth]).toEqual(["ekki", 0]);
    expect([c("badge-200").word, c("badge-200").nth]).toEqual(["tvö", 1]);
    expect(c("burst-frysti").word).toBe("frystikista");
    expect(c("slam-18").word).toBe("frost");
    expect(SLAMS["slam-jokul"].text).toBe("FYRIR JÖKUL?!");
    expect(SLAMS["slam-415"].text).toBe("415");
    expect(SLAMS["slam-18"]).toMatchObject({ text: "−18 °C", sub: "EINS OG Í FRYSTIKISTU" });
    expect(BURSTS["burst-frysti"].text).toBe("FRYSTIKISTA!");
  });
  it("board shots put captions at top 1610, 3D shots at 1390", () => {
    for (const s of SHOTS) {
      const mid = Math.floor((s.a + s.b) / 2);
      expect(captionTop(mid), `shot ${s.id}`).toBe(s.scene === "bord" ? 1610 : 1390);
    }
  });
  it("captions never overlap, show no quote marks and keep the word order", () => {
    const ch = captions(W);
    captionsNeverOverlap(ch);
    ch.forEach((c, i) => {
      expect(c.text).not.toMatch(/[„“”"]/);
      expect(c.b).toBeGreaterThan(c.a);
      if (i) expect(c.a).toBeGreaterThanOrEqual(ch[i - 1].a);
    });
  });
  it("Sóley's question sits on a coloured field: HVAÐ ÞÝÐIR 415? (row 12, in the room)", () => {
    const f = CAPTIONS.filter((c) => c.field);
    expect(f.map((c) => c.text)).toEqual(FIELDS.map((x) => x.text));
    expect(f.map((c) => c.text)).toEqual(["Hvað þýðir 415?"]);
    for (const c of f) expect(SHOTS.find((s) => c.a >= s.a && c.a < s.b)!.row).toBe(12);
  });
  it("the prediction pause: HVAÐ HELDURÐU? holds the full spliced second after 'sæng?', and the reveal lands on the first word after it", () => {
    const saeng = wordAt(W, "sæng", 1), next = W[W.indexOf(saeng) + 1], p1 = frameOf(next) - 2;
    expect(saeng.i).toBe(173);
    expect(next.word).toMatch(/^Hún/);
    expect(PAUSE_Q).toBe("Hvað heldurðu?");
    const held = captions(W).filter((c) => c.text === PAUSE_Q);
    expect(held.length).toBe(1);
    expect([held[0].a, held[0].b]).toEqual([p1 - FPS, p1]);
    // a re-aligned take that puts the silence in the gap after "sæng?" (not inside its "?") still holds the full second
    const k = W.indexOf(saeng), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.25 } : w));
    const held2 = captions(gap).filter((c) => c.text === PAUSE_Q);
    expect([held2[0].a, held2[0].b]).toEqual([p1 - FPS, p1]);
    // the question shot (row 24) holds through it; row 25 (the reveal) cuts on the first word after the pause
    const q = rowShot(24), r = rowShot(25);
    expect(q.b).toBe(p1);
    expect(r.a).toBe(p1);
    expect(r.anchor).toMatchObject({ word: "hún", nth: 1 });
    // nothing else starts inside the pause; the burst lands on "frystikista"
    for (const c of CUES) expect(c.a >= p1 - FPS && c.a < p1, c.id).toBe(false);
    expect(CUES.find((c) => c.id === "burst-frysti")!.a).toBeGreaterThanOrEqual(at(W, "frystikista", 0) - 3);
  });
  it("no caption shows the answer before it is spoken: FRYSTIKISTA appears on its own word", () => {
    const m = captions(W).filter((c) => /frystikista/i.test(c.text));
    expect(m.length).toBe(1);
    expect(m[0].a).toBeGreaterThanOrEqual(at(W, "frystikista", 0) - 3);
  });
});

describe("kafli03 anchors, caption fit, glyphs and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli03-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every caption chunk, slam and burst fits 1000 px (no exceptions outside Kafli 1)", () => {
    captionsFit("Kafli03", CAPTIONS, [...Object.values(SLAMS), ...Object.values(BURSTS)]);
  });
  it("every overlay string (captions, slams, bursts, badges, stamp, board labels, the plaque's CO₂ and ppm) is in the embedded faces", () => {
    const covers = (range: string, cp: number) => range.split(",").some((r) => {
      const [a, b] = r.trim().replace(/^U\+/, "").split("-").map((h) => parseInt(h, 16));
      return cp >= a && cp <= (b ?? a);
    });
    const missing = (family: string, texts: string[]) => {
      const faces = FONT_FACES.filter((f) => f.family === family && f.style === "normal");
      return [...new Set(texts.join("").toUpperCase() + texts.join(""))].filter((ch) => ch.trim() && !faces.some((f) => covers(f.unicodeRange, ch.codePointAt(0)!)));
    };
    expect(OVERLAY_TEXTS.display.length).toBeGreaterThan(15);
    for (const s of ["CO₂", "ppm", "→", "−18 °C", "280 → 415"]) expect(OVERLAY_TEXTS.display.join(" "), s).toContain(s);
    expect(missing("Plus Jakarta Sans", [...OVERLAY_TEXTS.display, ...CAPTIONS.map((c) => c.text)])).toEqual([]);
    expect(missing("Inter", OVERLAY_TEXTS.sub)).toEqual([]);
  });
  it("npx tsx tools/export_shots.ts Kafli03 writes the shots, the flashes, the crossfades and every cue", () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shots-")), "shots.json");
    execFileSync("npx", ["tsx", "tools/export_shots.ts", "Kafli03", out], { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
    const j = JSON.parse(fs.readFileSync(out, "utf8"));
    expect(j.total).toBe(TOTAL);
    expect(j.shots.length).toBe(SHOTS.length);
    expect(j.cues.length).toBe(CUES.length);
    expect(j.flash).toEqual([TL.FLASHES[0], TL.FLASHES[0] + 4]);
    expect(j.xfade.length).toBe(Object.keys(XFADE).length);
  }, 60_000);
});

describe("kafli03 shifted fixture (+1.0 s)", () => {
  it("every word-anchored boundary, beat, flash, camera and lens key, kick, cue, caption and world ramp moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    let ramps = 0;
    A.SHOTS.forEach((s, i) => {
      const b = B.SHOTS[i];
      for (const [k, r] of Object.entries(s.ramps ?? {})) { ramps++; expect(b.ramps![k as keyof typeof s.ramps], `shot ${s.id} ramp ${k}`).toEqual(r!.map((f) => f + 30)); }
      if (s.swap !== undefined) expect(b.swap, `shot ${s.id} swap`).toBe(s.swap + 30);
      if (s.wordsAt) expect(b.wordsAt, `shot ${s.id} wordsAt`).toEqual(s.wordsAt.map((f) => f + 30));
    });
    expect(ramps).toBeGreaterThan(4);
  });
});

describe("kafli03 per-draw safety on the real timeline", () => {
  type Wd = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
  let World: new () => Wd;
  beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli03/world")).World as unknown as new () => Wd; }, 120000);
  it("one World posed on every 3D shot in turn (every set built): no material is both hooked and used unhooked", () => {
    const w = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { w.update(s.id, Math.floor((s.a + s.b) / 2), cam, sc); expectPerDrawSafe(w.root, `shot ${s.id} row ${s.row} ${s.set ?? ""}`); }
  }, 240000);
  it("each crossfade's two Worlds, posed on its two shots at the cut: each is per-draw safe", () => {
    for (const id of Object.keys(XFADE).map(Number)) {
      const A = new World(), Bw = new World(), f = SHOTS[id - 1].a, cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
      A.update(id - 1, f, cam, sc); Bw.update(id, f, cam, sc);
      expectPerDrawSafe(A.root, `xfade ${id}: out`); expectPerDrawSafe(Bw.root, `xfade ${id}: in`);
    }
  }, 240000);
});

// ---------------- look round 1 (task-3.2-review-1.md) ----------------
/** where a world point lands in the 1080 x 1920 frame at frame f (the shot's camera, no kick) */
const project = (f: number, p: V3) => {
  const s = camAt(SHOTS.find((x) => f >= x.a && f < x.b)!.id, f), c = new THREE.PerspectiveCamera(s.fov ?? 40, 1080 / 1920, 0.01, 1e5);
  c.position.set(...s.pos); c.lookAt(new THREE.Vector3(...s.look)); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return { x: (v.x + 1) * 540, y: (1 - v.y) * 960 };
};
const framesOf = (r: number, step = 3) => { const s = rowShot(r), out: number[] = []; for (let f = s.a; f < s.b; f += step) out.push(f); out.push(s.b - 1); return out; };
/** the plaque's lines (paint.ts layout, measured in DejaVu Serif): the last sentence spans u -0.56..0.56 between
 *  v 0.635 (its first line's cap height) and 0.735 (its second baseline); the engraved text ends at v 0.89 (under the
 *  ppm line's baseline at 0.86) */
const LAST_BOX: V3[] = [[-0.56, 0.635, 0], [0.56, 0.635, 0], [-0.56, 0.735, 0], [0.56, 0.735, 0]];
const TEXT_END = 0.89;

describe("kafli03 look round 1", () => {
  it("I1: the film's last frames show the whole lit last sentence, no word cut (inside x 60-1020)", () => {
    for (const f of [TOTAL - 3, TOTAL - 1]) for (const [u, v] of LAST_BOX) {
      const q = project(f, onPlaque(u, v, 0));
      expect(q.x, `frame ${f} u ${u} v ${v}`).toBeGreaterThanOrEqual(60); expect(q.x).toBeLessThanOrEqual(1020);
      expect(q.y).toBeGreaterThan(200); expect(q.y).toBeLessThan(1380);
    }
  });
  it("I2: the ppm counter rests on 280 while 'áttatíu' is spoken (to about 1135: at280 + 15), units digit still, and is 415 again on 'þeim'", () => {
    // (look round 2, m1: it left 280 at 1128, mid-word; the word's last syllable ends about 1135)
    const at280 = cue("ppm-280").a;
    for (let f = at280; f <= at280 + 15; f++) expect(ppmAt(f), `frame ${f}`).toBe(280);
    expect(ppmAt(cue("ppm-aftur").a)).toBe(415);
  });
  it("I3: row 1 focuses on the leader (the subject), who stands right of centre, the line running back diagonally", () => {
    const s = rowShot(1), mid = Math.floor((s.a + s.b) / 2), lead = hikerAt(0, mid / FPS).at, foc = dofAt(mid).focus!(mid);
    expect(Math.hypot(foc[0] - lead[0], foc[2] - lead[2]), "focus on the leader").toBeLessThan(1.2);
    for (const f of [s.a, mid, s.b - 1]) {
      const h0 = hikerAt(0, f / FPS).at, h3 = hikerAt(3, f / FPS).at, p0 = project(f, [h0[0], h0[1] + 1.0, h0[2]]), p3 = project(f, [h3[0], h3[1] + 1.0, h3[2]]);
      expect(p0.x, `frame ${f}: the leader in frame`).toBeGreaterThan(540); expect(p0.x).toBeLessThan(980);
      expect(p0.x - p3.x, `frame ${f}: the line runs back on a diagonal`).toBeGreaterThan(250);
    }
  });
  it("I4: every burst's word fits inside its star", () => {
    burstsFit(Object.values(BURSTS));
  });
  it("I5: row 28 keeps both kids' heads in frame; row 21 acts 'skríður undir og stingur höfðinu út' (her head up out of the duvet over its first 14 frames)", () => {
    const W3 = (l: V3): V3 => [HERB_AT[0] + l[0], HERB_AT[1] + l[1], HERB_AT[2] + l[2]];
    const chin = W3([-1.02, BED.top + COCOON.h + 0.03, -1.52]), kari = W3([0.02, 1.0, -0.96]);
    for (const f of framesOf(28, 6)) for (const [p, dx] of [[chin, 0.17], [kari, 0.17]] as [V3, number][]) for (const sx of [-1, 1]) {
      const q = project(f, [p[0] + sx * dx, p[1] + 0.2, p[2]]);
      expect(q.x, `frame ${f}`).toBeGreaterThan(30); expect(q.x).toBeLessThan(1050);
    }
    const s21 = rowShot(21), r = s21.ramps?.burrow;
    expect(r, "row 21 ramps 'burrow' on its word").toBeDefined();
    expect(r![1] - r![0]).toBeGreaterThanOrEqual(12); expect(r![1] - r![0]).toBeLessThanOrEqual(16);
    expect(stateAt(s21.id, s21.a).burrow).toBe(1);
    expect(stateAt(s21.id, r![1]).burrow).toBe(0);
    for (const s of SHOTS) if (s.row !== 21) expect(stateAt(s.id, s.a).burrow, `row ${s.row}`).toBe(0);
  });
  it("rows 5, 6, 30 and 31: the caption band (y 1390-1500) never lies over the plaque's engraved lines", () => {
    for (const r of [5, 6, 30, 31]) for (const f of framesOf(r)) {
      const end = project(f, onPlaque(0, TEXT_END, 0)), top = project(f, onPlaque(0, 0.06, 0));
      expect(end.y <= 1385 || top.y >= 1505, `row ${r} frame ${f}: the text ends at y ${Math.round(end.y)}`).toBe(true);
    }
  });
  it("row 29: the daylight rule's shallowest focus (cInf 10, on the lip), so the near pebbles soften and the eye goes to the water and the lip", () => {
    // (shared/look/lensblur.ts: blur = cInf x (1 - focus / d), so a near pebble's blur grows with cInf, not with less of it)
    const s = rowShot(29);
    expect(dofAt(s.a + 10).cInf).toBeGreaterThanOrEqual(9.5);
  });
  it("row 2: once the lens has risen, it is on the near rubble (focus 90-140 m off, cInf <= 7), so the scree in the lower half reads as stones, not a smear", () => {
    const s = rowShot(2), f = s.b - 2, foc = dofAt(f).focus!(f), cam = camAt(s.id, f).pos;
    const d = Math.hypot(foc[0] - cam[0], foc[1] - cam[1], foc[2] - cam[2]);
    expect(d).toBeGreaterThanOrEqual(90); expect(d).toBeLessThanOrEqual(140);
    expect(dofAt(f).cInf).toBeLessThanOrEqual(7);
  });
  it("rows 10-11: the whole of Iceland stays in frame through the push toward Ok (its coast inside x 24-1050, y 300-1560 on every frame: its 12 px ink and drop shadow too), and the push still reads (>= 0.08)", () => {
    const pts = coastPx();
    let most = 0;
    for (const r of [10, 11]) for (const f of framesOf(r, 1)) {
      const v = kortView(f); most = Math.max(most, v.push);
      const xs = pts.map(([x]) => v.ox + (x - v.ox) * v.scale), ys = pts.map(([, y]) => v.oy + (y - v.oy) * v.scale);
      expect(Math.min(...xs), `frame ${f}: the west`).toBeGreaterThanOrEqual(24); expect(Math.max(...xs), `frame ${f}: the east`).toBeLessThanOrEqual(1050);
      expect(Math.min(...ys), `frame ${f}: the north`).toBeGreaterThanOrEqual(300); expect(Math.max(...ys), `frame ${f}: the south`).toBeLessThanOrEqual(1560);
    }
    expect(most).toBeGreaterThanOrEqual(0.08);
  });
  it("row 10: the map pushes in by at most 0.15, so the West Fjords and Snæfellsnes stay in frame; row 20 drops the tag that repeated its caption", () => {
    expect(KORT_PUSH).toBeLessThanOrEqual(0.15);
    expect(HJUP_LABELS).not.toContain("GRÓÐURHÚSAÁHRIF");
  });
});

// Task 3.2 look round 2 (task-3.2-review-2.md): row 5's crane ends on the lone stone on a bare plain to the horizon
// (N1); the creep arrows that point at the lens keep their heads clear of the dome (N4)
describe("kafli03 look round 2", () => {
  it("N1: row 5's crane ends looking out over the bare plain: at most 15 degrees down, the horizon inside the frame's upper half, the plaque's text still above the caption band", () => {
    const s = rowShot(5), f = s.b - 1, c = camAt(s.id, f), p = new THREE.Vector3(...c.pos), d = new THREE.Vector3(...c.look).sub(p).normalize();
    expect((Math.asin(-d.y) * 180) / Math.PI, "pitch down").toBeLessThanOrEqual(15);
    const h = new THREE.Vector3(d.x, 0, d.z).normalize().multiplyScalar(5000).add(p), cam = new THREE.PerspectiveCamera(c.fov ?? 40, 1080 / 1920, 0.01, 1e5);
    cam.position.copy(p); cam.lookAt(new THREE.Vector3(...c.look)); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const y = (1 - h.project(cam).y) * 960;
    expect(y, "the horizon").toBeGreaterThan(60); expect(y).toBeLessThan(960);
  });
  it("N4: rows 7-8: every creep arrow's sprite (420 m tall, facing the lens) clears the ice: its anchor at least 0.4 of its height over the thick cap", () => {
    for (const r of [7, 8]) for (const f of framesOf(r, 6)) for (let i = 0; i < N_ARROWS; i++) {
      const a = arrowAt(i, f / FPS), [x, , z] = a.at;
      expect(a.at[1] - 0.4 * 420, `row ${r} frame ${f} arrow ${i}`).toBeGreaterThanOrEqual(okHeight(x, z) + iceThick(x, z, 1));
    }
  });
});
