// Auraráð Kafli 1's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story
// beat, world ramp and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly
// (Recipe T). The shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly
// +30. The anchor snapshot pins which occurrence of each word every anchor resolves to; Kári's second question holds
// its field through the spliced second after "mínum" and the reveal lands on "Ekki"; every caption and slam fits
// 1000 px; every overlay string is in the embedded faces; and the posed World is per-draw safe on every real shot.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import words from "../src/kaflar/kafli01/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, stateAt, XFADE } from "../src/kaflar/kafli01/story";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, FIELDS } from "../src/kaflar/kafli01/cues";
import { captionTop, SLAMS, OVERLAY_TEXTS } from "../src/kaflar/kafli01/Overlays";
import { FONT_FACES } from "../src/fonts-data";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, shiftedFixture } from "./helpers/chapter";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
/** the Skotlisti (handrit/kafli-01.md): each row's scene id, in order */
const SKOTLISTI = (() => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-01.md"), "utf8");
  return [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
})();
/** the Skotlisti's scene ids as the world stages them: `rokkur` is the street (gata) at dusk */
const STAGED: Record<string, { scene: string; dusk: boolean }> = {
  gata: { scene: "gata", dusk: false }, rokkur: { scene: "gata", dusk: true }, verslun: { scene: "verslun", dusk: false },
  stofa: { scene: "stofa", dusk: false }, bord: { scene: "bord", dusk: false },
};
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));
const rowShot = (r: number) => SHOTS.find((s) => s.row === r)!;
const BOARD_ROWS = [4, 5, 7, 10, 11, 12, 13, 15, 16, 17, 19, 20, 21, 22, 23, 26, 27, 28, 29, 30, 33, 34, 35, 36, 37, 38];

describe("kafli01 timeline", () => {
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
    expect(TOTAL).toBe(7147);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(TOTAL).toBeLessThanOrEqual(PIPELINE.maxTotal);
    expect(PIPELINE.maxTotal).toBe(9000);
  });
  it("covers the 39 Skotlisti rows in order, one shot each, in its scene; only bord is flat, and every scene is used", () => {
    expect(SKOTLISTI.length).toBe(39);
    expect(SHOTS.map((s) => s.row)).toEqual(SKOTLISTI.map((r) => r.row));
    for (const s of SHOTS) {
      const want = STAGED[SKOTLISTI.find((r) => r.row === s.row)!.scene];
      expect(want, `row ${s.row}`).toBeDefined();
      expect(s.scene, `shot ${s.id} row ${s.row}`).toBe(want.scene);
      expect(!!s.dusk, `shot ${s.id} row ${s.row} dusk`).toBe(want.dusk);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of Object.keys(STAGED)) expect(SHOTS.some((s) => s.scene === STAGED[sc].scene && !!s.dusk === STAGED[sc].dusk), sc).toBe(true);
  });
  it("the 26 boards (about half the chapter): the VAT, the pizza, the bike, the brackets, the allowance, the summary", () => {
    expect(SHOTS.filter((s) => s.scene === "bord").map((s) => s.row)).toEqual(BOARD_ROWS);
    const board = SHOTS.filter((s) => s.scene === "bord").reduce((n, s) => n + s.b - s.a, 0);
    expect(board / TOTAL).toBeGreaterThan(0.4);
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
    for (const id of Object.keys(XFADE).map(Number)) {
      expect(is3D(id), `shot ${id}`).toBe(true);
      expect(is3D(id - 1), `shot ${id - 1}`).toBe(true);
    }
  });
  it("the world's story follows the words: Kári walks up to the shop and stops (2), stands up on 'bíddu' (24), sits back down relieved (31), and the lamps come on one by one as he walks home (39)", () => {
    const B = TL.BEATS, s2 = rowShot(2), s24 = rowShot(24), s31 = rowShot(31), s39 = rowShot(39);
    expect(stateAt(s2.id, s2.a).walk).toBe(0);
    expect(stateAt(s2.id, B.stops.f).walk).toBe(1);
    expect(s24.stand).toBe(B.stands.f);
    expect(stateAt(s24.id, B.stands.f - 1).up).toBe(0);
    expect(stateAt(s24.id, s24.b - 1).up).toBe(1);
    expect(stateAt(s31.id, s31.a).up).toBe(1);
    expect(stateAt(s31.id, s31.b - 1).up).toBe(0);
    expect(stateAt(s39.id, s39.a).lamps).toBeLessThan(0.2);
    expect(stateAt(s39.id, s39.b - 1).lamps).toBe(1);
    expect(stateAt(s39.id, s39.b - 1).walk).toBeGreaterThan(stateAt(s39.id, s39.a).walk);
  });
});

describe("kafli01 cues and captions", () => {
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
  it("the Skotlisti's slams land on their words: 10.000 kr., 1.935 kr., ANSI DÝRT, TEKJUSKATTUR, 400.000 kr., 31,49 %, ≈ 126.000 kr., 72.492 kr., ≈ 53.000 kr., 0 kr.", () => {
    const c = (id: string) => CUES.find((x) => x.id === id)!;
    const want: Record<string, [string, number, string]> = {
      "slam-10000": ["tíu", 0, "10.000 kr."], "slam-1935": ["ríkisins", 0, "1.935 kr."], "slam-dyrt": ["ansi", 0, "ANSI DÝRT"],
      "slam-tekjuskattur": ["tekjuskattur", 0, "TEKJUSKATTUR"], "slam-400": ["fjögur", 0, "400.000 kr."], "slam-3149": ["þrjátíu", 0, "31,49 %"],
      "slam-126": ["hundrað", 0, "≈ 126.000 kr."], "slam-72492": ["sjötíu", 0, "72.492 kr."], "slam-53": ["fimmtíu", 0, "≈ 53.000 kr."], "slam-0": ["ekkert", 0, "0 kr."],
    };
    for (const [id, [word, nth, text]] of Object.entries(want)) {
      expect([c(id)?.word, c(id)?.nth], id).toEqual([word, nth]);
      expect(SLAMS[id as keyof typeof SLAMS].text, id).toBe(text);
    }
    expect(SLAMS["slam-1935"].sub).toBe("TIL RÍKISINS");
    expect(SLAMS["slam-72492"].sub).toBe("Á MÁNUÐI");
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
  it("Kári's two questions sit on coloured fields: AF HVERJU? on the street (row 8) and 126.000 KRÓNUR? in the room (row 24)", () => {
    const f = CAPTIONS.filter((c) => c.field);
    expect(f.map((c) => c.text)).toEqual(FIELDS.map((x) => x.text));
    expect(f.map((c) => c.text)).toEqual(["Af hverju?", "126.000 krónur?"]);
    expect(SHOTS.find((s) => f[0].a >= s.a && f[0].a < s.b)!.row).toBe(8);
    expect(SHOTS.find((s) => f[1].a >= s.a && f[1].a < s.b)!.row).toBe(24);
  });
  it("the prediction pause: Kári's question holds through the spliced second after 'mínum', and the reveal lands on 'Ekki'", () => {
    const minum = wordAt(W, "mínum", 0), next = W[W.indexOf(minum) + 1], p1 = frameOf(next) - 2;
    expect(next.word).toBe("Ekki");
    const q = captions(W).find((c) => c.field && c.text === "126.000 krónur?")!;
    expect(q.a).toBeLessThan(p1 - FPS);
    expect(q.b).toBe(p1);
    // a re-aligned take that puts the silence in the gap after "mínum?" (not inside its "?") still holds through it
    const k = W.indexOf(minum), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.3 } : w));
    expect(captions(gap).find((c) => c.field && c.text === "126.000 krónur?")!.b).toBe(p1);
    // the reveal: the next caption is EKKI, on its word; the question shot holds through, the answer shot cuts on it
    const after = captions(W).find((c) => c.a >= p1)!;
    expect(after.a).toBe(p1);
    expect(after.text).toMatch(/^Ekki/);
    expect(rowShot(24).b).toBe(p1);
    expect(rowShot(25).a).toBe(p1);
    expect(rowShot(25).anchor).toMatchObject({ word: "ekki", nth: 5 });
    for (const c of CUES) expect(c.a >= p1 - FPS && c.a < p1, c.id).toBe(false);
  });
});

describe("kafli01 anchors, caption fit, glyphs and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli01-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every caption chunk and slam fits 1000 px (no exceptions)", () => {
    captionsFit("Kafli01", CAPTIONS, Object.values(SLAMS));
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
  it("npx tsx tools/export_shots.ts Kafli01 writes the shots, the crossfades and every cue", () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shots-")), "shots.json");
    execFileSync("npx", ["tsx", "tools/export_shots.ts", "Kafli01", out], { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
    const j = JSON.parse(fs.readFileSync(out, "utf8"));
    expect(j.total).toBe(TOTAL);
    expect(j.shots.length).toBe(SHOTS.length);
    expect(j.cues.length).toBe(CUES.length);
    expect(j.xfade.length).toBe(Object.keys(XFADE).length);
  }, 60_000);
});

describe("kafli01 shifted fixture (+1.0 s)", () => {
  it("every word-anchored boundary, beat, camera and lens key, cue, caption and world ramp moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    A.SHOTS.forEach((s, i) => {
      const b = B.SHOTS[i];
      if (s.ramp) expect(b.ramp, `shot ${s.id} ramp`).toEqual(s.ramp.map((f) => f + 30));
      if (s.stand !== undefined) expect(b.stand, `shot ${s.id} stand`).toBe(s.stand + 30);
    });
    expect(A.SHOTS.filter((s) => s.ramp).length).toBe(3);
  });
});

describe("kafli01 per-draw safety on the real timeline", () => {
  type Wd = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
  let World: new () => Wd;
  beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli01/world")).World as unknown as new () => Wd; }, 120000);
  it("one World posed on every 3D shot in turn (every set built): no material is both hooked and used unhooked", () => {
    const w = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { w.update(s.id, Math.floor((s.a + s.b) / 2), cam, sc); expectPerDrawSafe(w.root, `shot ${s.id} row ${s.row}`); }
  }, 240000);
});
