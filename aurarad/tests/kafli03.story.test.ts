// Auraráð Kafli 3's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story
// beat, world ramp and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly
// (Recipe T). The shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly
// +30. The anchor snapshot pins which occurrence of each word every anchor resolves to; Sóley's second question holds
// its field through the spliced second after "spyr Sóley" and the reveal lands on "Af"; every caption and slam fits
// 1000 px; every overlay string is in the embedded faces; and the posed World is per-draw safe on every real shot.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import words from "../src/kaflar/kafli03/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, stateAt, XFADE, MONTHS } from "../src/kaflar/kafli03/story";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, FIELDS } from "../src/kaflar/kafli03/cues";
import { captionTop, SLAMS, OVERLAY_TEXTS } from "../src/kaflar/kafli03/Overlays";
import { FONT_FACES } from "../src/fonts-data";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, shiftedFixture } from "./helpers/chapter";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
/** the Skotlisti (handrit/kafli-03.md): each row's scene id, in order */
const SKOTLISTI = (() => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-03.md"), "utf8");
  return [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
})();
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));
const rowShot = (r: number) => SHOTS.find((s) => s.row === r)!;
/** the flat rows: the boards (bord) and the phone close-ups (simi), no 3D layer */
const FLAT_ROWS = [1, 2, 6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 22, 23, 24, 25, 27, 28, 31, 32, 33, 34, 35, 36];
const flat = (scene: string) => scene === "bord" || scene === "simi";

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
  it("TOTAL = the last word's end + the tail (pipeline.json), inside 1800-maxTotal (this chapter is long)", () => {
    expect(TAIL).toBe(PIPELINE.tail);
    expect(TOTAL).toBe(Math.round(W[W.length - 1].end * FPS) + PIPELINE.tail);
    expect(TOTAL).toBe(5877);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(TOTAL).toBeLessThanOrEqual(PIPELINE.maxTotal);
  });
  it("covers the 36 Skotlisti rows in order, one shot each, in its scene; only bord and simi are flat, and every scene is used", () => {
    expect(SKOTLISTI.length).toBe(36);
    expect(SHOTS.map((s) => s.row)).toEqual(SKOTLISTI.map((r) => r.row));
    for (const s of SHOTS) {
      expect(s.scene, `shot ${s.id} row ${s.row}`).toBe(SKOTLISTI.find((r) => r.row === s.row)!.scene);
      expect(is3D(s.id), `shot ${s.id}`).toBe(!flat(s.scene));
    }
    for (const sc of ["bud", "stofa", "bord", "simi"]) expect(SHOTS.some((s) => s.scene === sc), sc).toBe(true);
  });
  it("the 26 flat rows (well over half the chapter): the allowance, the payslips, the meter, the phone, the refund, the children's rule", () => {
    expect(SHOTS.filter((s) => flat(s.scene)).map((s) => s.row)).toEqual(FLAT_ROWS);
    const board = SHOTS.filter((s) => flat(s.scene)).reduce((n, s) => n + s.b - s.a, 0);
    expect(board / TOTAL).toBeGreaterThan(0.5);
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
  it("every 3D shot has its own camera (keys from its first frame, its own framing) and its own lens key; camAt refuses a flat shot", () => {
    const threeD = SHOTS.filter((x) => is3D(x.id));
    expect(threeD.map((s) => s.row)).toEqual([3, 4, 5, 7, 8, 20, 21, 26, 29, 30]);
    for (const s of threeD) {
      expect(TL.CAMS[s.id]?.length, `shot ${s.id}`).toBeGreaterThan(0);
      expect(TL.CAMS[s.id][0].f, `shot ${s.id}`).toBe(s.a);
      expect(TL.DOF.some((d) => d.f === s.a), `shot ${s.id} lens key`).toBe(true);
    }
    const sig = threeD.map((s) => { const c = camAt(s.id, s.a + 5); return [...c.pos, ...c.look, c.fov].map((v) => v.toFixed(2)).join(); });
    expect(new Set(sig).size).toBe(sig.length);
    for (const s of SHOTS.filter((x) => !is3D(x.id))) expect(() => camAt(s.id, s.a)).toThrow();
  });
  it("every story beat, flash and kick lands 0-3 frames before its word", () => {
    const { BEATS, FLASHES, KICKS } = buildStory(W);
    expect(Object.keys(BEATS).length).toBeGreaterThan(4);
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
    for (const id of Object.keys(XFADE).map(Number)) {
      expect(is3D(id), `shot ${id}`).toBe(true);
      expect(is3D(id - 1), `shot ${id - 1}`).toBe(true);
    }
  });
  it("the world's story follows the words: Sóley's shock turns stern on 'Við' (7), Kári's hands come down to the statement on 'nýtti' (8), the calendar flips a year and lands on June on 'júní' (29), Bjarki rolls in (30)", () => {
    const B = TL.BEATS, s7 = rowShot(7), s8 = rowShot(8), s29 = rowShot(29), s30 = rowShot(30);
    expect(s7.swap).toBe(B.vid.f); expect(B.vid).toMatchObject({ word: "við", nth: 1 });
    expect(stateAt(s7.id, B.vid.f - 1).late).toBe(false); expect(stateAt(s7.id, B.vid.f).late).toBe(true);
    expect(s8.swap).toBe(B.nytti.f); expect(B.nytti).toMatchObject({ word: "nýtti", nth: 0 });
    expect(stateAt(s29.id, s29.a).month).toBe(0);
    expect(stateAt(s29.id, B.juni.f).month).toBe(12); expect(B.juni).toMatchObject({ word: "júní", nth: 3 });
    expect(stateAt(s29.id, Math.floor((s29.ramp![0] + s29.ramp![1]) / 2)).month).toBe(6);
    expect(MONTHS[0]).toBe("JÚNÍ"); expect(MONTHS[12]).toBe("JÚNÍ"); expect(MONTHS.length).toBe(13);
    expect(stateAt(s30.id, s30.a).roll).toBeGreaterThan(0.5);
    expect(stateAt(s30.id, s30.b - 1).roll).toBe(0);
  });
});

describe("kafli03 cues and captions", () => {
  it("every cue has 0 <= lead <= 3 and a = frameOf(wordAt(word, nth)) - lead, inside the film", () => {
    expect(CUES.length).toBeGreaterThan(60);
    for (const c of CUES) {
      expect(c.lead, c.id).toBeGreaterThanOrEqual(0);
      expect(c.lead, c.id).toBeLessThanOrEqual(3);
      expect(c.a, c.id).toBe(at(W, c.word, c.nth) - c.lead);
      expect(c.b, c.id).toBeGreaterThan(c.a);
      expect(c.b, c.id).toBeLessThanOrEqual(TOTAL);
    }
    expect(new Set(CUES.map((c) => c.id)).size).toBe(CUES.length);
  });
  it("the Skotlisti's slams land on their words: 404.823 kr., ≈ 50.000 kr., 0 kr. (twice), 72.492 kr., 434.952 kr., 300.000 kr., 6 %", () => {
    const c = (id: string) => CUES.find((x) => x.id === id)!;
    const want: Record<string, [string, number, string]> = {
      "slam-404823": ["fjögur", 0, "404.823 kr."], "slam-50": ["fimmtíu", 0, "≈ 50.000 kr."], "slam-0kari": ["krónu", 0, "0 kr."],
      "slam-72492": ["sjötíu", 1, "72.492 kr."], "slam-434952": ["fjögur", 3, "434.952 kr."], "slam-0sumar": ["engan", 1, "0 kr."],
      "slam-300": ["þrjú", 0, "300.000 kr."], "slam-6": ["sex", 2, "6 %"],
    };
    for (const [id, [word, nth, text]] of Object.entries(want)) {
      expect([c(id)?.word, c(id)?.nth], id).toEqual([word, nth]);
      expect(SLAMS[id as keyof typeof SLAMS].text, id).toBe(text);
    }
    expect(Object.keys(SLAMS).sort()).toEqual(Object.keys(want).sort());
    expect(SLAMS["slam-72492"].sub).toBe("Á MÁNUÐI");
    expect(SLAMS["slam-300"].sub).toBe("Á ÁRI");
    // each slam sits inside its row's shot
    const rows: Record<string, number> = { "slam-404823": 4, "slam-50": 6, "slam-0kari": 6, "slam-72492": 10, "slam-434952": 18, "slam-0sumar": 20, "slam-300": 32, "slam-6": 33 };
    for (const [id, r] of Object.entries(rows)) { const s = rowShot(r); expect(c(id).a, id).toBeGreaterThanOrEqual(s.a); expect(c(id).b, id).toBeLessThanOrEqual(s.b); }
  });
  it("flat shots put captions at top 1610, 3D shots at 1390", () => {
    for (const s of SHOTS) {
      const mid = Math.floor((s.a + s.b) / 2);
      expect(captionTop(mid), `shot ${s.id}`).toBe(flat(s.scene) ? 1610 : 1390);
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
  it("the three questions sit on coloured fields: HVERFUR HANN? (row 2), HVERNIG? (row 7), AF HVERJU? (row 21)", () => {
    const f = CAPTIONS.filter((c) => c.field);
    expect(f.map((c) => c.text)).toEqual(FIELDS.map((x) => x.text));
    expect(f.map((c) => c.text)).toEqual(["Hverfur hann?", "Hvernig?", "Af hverju?"]);
    expect(f.map((c) => SHOTS.find((s) => c.a >= s.a && c.a < s.b)!.row)).toEqual([2, 7, 21]);
  });
  it("the prediction pause: Sóley's question holds through the spliced second after 'Sóley', and the reveal lands on 'Af'", () => {
    const soley = wordAt(W, "sóley", 3), next = W[W.indexOf(soley) + 1], p1 = frameOf(next) - 2;
    expect(next.word).toBe("Af");
    expect(p1 - frameOf(soley)).toBeGreaterThan(FPS);
    const q = captions(W).find((c) => c.field && c.text === "Af hverju?")!;
    expect(q.a).toBeLessThan(p1 - FPS);
    expect(q.b).toBe(p1);
    // a re-aligned take that puts the silence in the gap after "Sóley." still holds through it
    const k = W.indexOf(soley), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.3 } : w));
    expect(captions(gap).find((c) => c.field && c.text === "Af hverju?")!.b).toBe(p1);
    // the reveal: the next caption starts AF ÞVÍ, on its word; the question shot holds through, the answer cuts on it
    const after = captions(W).find((c) => c.a >= p1)!;
    expect(after.a).toBe(p1);
    expect(after.text).toMatch(/^Af/);
    expect(rowShot(21).b).toBe(p1);
    expect(rowShot(22).a).toBe(p1);
    expect(rowShot(22).anchor).toMatchObject({ word: "af", nth: 3 });
    for (const c of CUES) expect(c.a >= p1 - FPS && c.a < p1, c.id).toBe(false);
  });
  it("the key terms are yellow: SÖMU, UPPSAFNAÐAN PERSÓNUAFSLÁTT, SAFNAST UPP, INNEIGN, SJÁLFKRAFA, LAUNAGREIÐANDANN, SKATTFRAMTALI, ENDURGREITT, FRÍTEKJUMARK", () => {
    const hl = (word: string, nth: number) => { const w = wordAt(W, word, nth), f = frameOf(w) - 2; return CAPTIONS.find((c) => c.a <= f && c.b > f && !c.field)?.hl; };
    for (const [w, n] of [["sömu", 0], ["uppsafnaðan", 0], ["persónuafslátt", 0], ["safnast", 0], ["inneign", 0], ["sjálfkrafa", 0], ["launagreiðandann", 0],
      ["skattframtali", 0], ["endurgreitt", 0], ["frítekjumark", 0], ["safnast", 1]] as [string, number][]) expect(hl(w, n), `${w}#${n}`).toBe(true);
  });
});

describe("kafli03 anchors, caption fit, glyphs and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli03-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every caption chunk and slam fits 1000 px (no exceptions)", () => {
    captionsFit("Kafli03", CAPTIONS, Object.values(SLAMS));
  });
  it("every overlay string (captions, slams, board labels) is in the embedded faces", () => {
    const covers = (range: string, cp: number) => range.split(",").some((r) => {
      const [a, b] = r.trim().replace(/^U\+/, "").split("-").map((h) => parseInt(h, 16));
      return cp >= a && cp <= (b ?? a);
    });
    const missing = (family: string, texts: string[]) => {
      const faces = FONT_FACES.filter((f) => f.family === family && f.style === "normal");
      return [...new Set(texts.join("").toUpperCase() + texts.join(""))].filter((ch) => ch.trim() && !faces.some((f) => covers(f.unicodeRange, ch.codePointAt(0)!)));
    };
    expect(OVERLAY_TEXTS.display.length).toBeGreaterThan(40);
    expect(missing("Plus Jakarta Sans", [...OVERLAY_TEXTS.display, ...CAPTIONS.map((c) => c.text)])).toEqual([]);
    expect(missing("Inter", OVERLAY_TEXTS.sub)).toEqual([]);
  });
  it("npx tsx tools/export_shots.ts Kafli03 writes the shots, the crossfades and every cue", () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shots-")), "shots.json");
    execFileSync("npx", ["tsx", "tools/export_shots.ts", "Kafli03", out], { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
    const j = JSON.parse(fs.readFileSync(out, "utf8"));
    expect(j.total).toBe(TOTAL);
    expect(j.shots.length).toBe(SHOTS.length);
    expect(j.cues.length).toBe(CUES.length);
    expect(j.xfade.length).toBe(Object.keys(XFADE).length);
  }, 60_000);
});

describe("kafli03 shifted fixture (+1.0 s)", () => {
  it("every word-anchored boundary, beat, camera and lens key, cue, caption, swap and world ramp moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    A.SHOTS.forEach((s, i) => {
      const b = B.SHOTS[i];
      if (s.ramp) expect(b.ramp, `shot ${s.id} ramp`).toEqual(s.ramp.map((f) => f + 30));
      if (s.swap !== undefined) expect(b.swap, `shot ${s.id} swap`).toBe(s.swap + 30);
    });
    expect(A.SHOTS.filter((s) => s.ramp).length).toBe(2);
    expect(A.SHOTS.filter((s) => s.swap !== undefined).length).toBe(2);
  });
});

describe("kafli03 per-draw safety on the real timeline", () => {
  type Wd = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
  let World: new () => Wd;
  beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli03/world")).World as unknown as new () => Wd; }, 120000);
  it("one World posed on every 3D shot in turn (every set built): no material is both hooked and used unhooked", () => {
    const w = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) {
      for (const f of [s.a, Math.floor((s.a + s.b) / 2), s.b - 1]) { w.update(s.id, f, cam, sc); expectPerDrawSafe(w.root, `shot ${s.id} row ${s.row} f ${f}`); }
    }
  }, 240000);
});
