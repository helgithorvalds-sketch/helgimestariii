// Auraráð Kafli 4's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story
// beat, world ramp and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly
// (Recipe T). The shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly
// +30. The anchor snapshot pins which occurrence of each word every anchor resolves to; Kári's question holds its field
// through the spliced second after "máli" and the reveal lands on "Einmitt"; every caption and slam fits 1000 px; every
// overlay string is in the embedded faces; and the posed World is per-draw safe on every real shot.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import words from "../src/kaflar/kafli04/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, stateAt, XFADE, AGE_SIGNS, ballR } from "../src/kaflar/kafli04/story";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, FIELDS } from "../src/kaflar/kafli04/cues";
import { captionTop, SLAMS, BADGES, FOOTNOTE, OVERLAY_TEXTS, badgeWidth, badgeScale } from "../src/kaflar/kafli04/Overlays";
import { FONT_FACES } from "../src/fonts-data";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, shiftedFixture } from "./helpers/chapter";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
/** the Skotlisti (handrit/kafli-04.md): each row's scene id, in order */
const SKOTLISTI = (() => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-04.md"), "utf8");
  return [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
})();
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));
const rowShot = (r: number) => SHOTS.find((s) => s.row === r)!;
const BOARD_ROWS = [1, 2, 6, 9, 10, 11, 15, 16, 17, 19, 20, 21, 22, 27, 28, 29, 30, 33, 34, 35, 37, 38];

describe("kafli04 timeline", () => {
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
    expect(TOTAL).toBe(5843);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(TOTAL).toBeLessThanOrEqual(PIPELINE.maxTotal);
  });
  it("covers the 39 Skotlisti rows in order, one shot each, in its scene; only bord is flat, and every scene is used", () => {
    expect(SKOTLISTI.length).toBe(39);
    expect(SHOTS.map((s) => s.row)).toEqual(SKOTLISTI.map((r) => r.row));
    for (const s of SHOTS) {
      expect(s.scene, `shot ${s.id} row ${s.row}`).toBe(SKOTLISTI.find((r) => r.row === s.row)!.scene);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of ["stofa", "brekka", "bord"]) expect(SHOTS.some((s) => s.scene === sc), sc).toBe(true);
  });
  it("the 22 boards (more than half the chapter): the fund, the numbers, the snowball, the return, the insurance, the ageing nation, the summary", () => {
    expect(SHOTS.filter((s) => s.scene === "bord").map((s) => s.row)).toEqual(BOARD_ROWS);
    const board = SHOTS.filter((s) => s.scene === "bord").reduce((n, s) => n + s.b - s.a, 0);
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
  it("every 3D shot has its own camera (keys from its first frame, its own framing) and its own lens key; camAt refuses a board", () => {
    const threeD = SHOTS.filter((x) => is3D(x.id));
    expect(threeD.length).toBe(17);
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
    expect(Object.keys(BEATS).length).toBeGreaterThan(8);
    for (const [k, b] of Object.entries(BEATS)) {
      expect(b.lead, k).toBeGreaterThanOrEqual(0);
      expect(b.lead, k).toBeLessThanOrEqual(3);
      expect(b.f, k).toBe(at(W, b.word, b.nth) - b.lead);
    }
    const beatFrames = new Set(Object.values(BEATS).map((b) => b.f));
    for (const f of FLASHES) expect(beatFrames.has(f), `flash ${f}`).toBe(true);
    for (const [f] of KICKS) expect(beatFrames.has(f), `kick ${f}`).toBe(true);
    // every ramp and face swap is a beat (or the shot's own cut)
    for (const s of SHOTS) {
      for (const f of s.ramp ?? []) expect(beatFrames.has(f) || f === s.a, `shot ${s.id} ramp ${f}`).toBe(true);
      if (s.swap !== undefined) expect(beatFrames.has(s.swap), `shot ${s.id} swap`).toBe(true);
    }
  });
  it("crossfades join two 3D shots only (a board has no 3D layer to fade)", () => {
    for (const id of Object.keys(XFADE).map(Number)) {
      expect(is3D(id), `shot ${id}`).toBe(true);
      expect(is3D(id - 1), `shot ${id - 1}`).toBe(true);
    }
  });
  it("the snowball follows the words: made at the top (13), off on 'rúllar' and growing (14), past the 27 sign on 'tíu' and the 47 sign on 'þrjátíu' (23), stopped by the 67 sign on 'sjö' (24); the signs spring up on 'Brekkan ... tíminn' (18)", () => {
    const B = TL.BEATS, s13 = rowShot(13), s14 = rowShot(14), s18 = rowShot(18), s23 = rowShot(23), s24 = rowShot(24);
    expect(stateAt(s13.id, s13.a).run).toBe(0); expect(stateAt(s13.id, s13.b - 1).run).toBe(0);
    expect(stateAt(s14.id, B.rullar.f).run).toBe(0);
    expect(ballR(stateAt(s14.id, s14.b - 1).run)).toBeGreaterThan(3 * ballR(0));
    expect(stateAt(s23.id, B.tiu.f).run).toBeCloseTo(AGE_SIGNS[1].s, 6);
    expect(stateAt(s23.id, B.thrjatiu.f).run).toBeCloseTo(AGE_SIGNS[2].s, 6);
    // the cut from 23 to 24 keeps the ball where it was (within a ball's turn)
    expect(Math.abs(stateAt(s24.id, s24.a).run - stateAt(s23.id, s23.b - 1).run)).toBeLessThan(0.02);
    expect(stateAt(s24.id, B.sjo.f).run).toBe(1); expect(stateAt(s24.id, s24.b - 1).run).toBe(1);
    expect(stateAt(s18.id, B.brekkan.f).signs[0]).toBe(0);
    expect(stateAt(s18.id, s18.b - 1).signs).toEqual(AGE_SIGNS.map(() => 1));
    const midR = Math.round((B.brekkan.f + B.timinn.f) / 2);
    expect(stateAt(s18.id, midR).signs[0]).toBeGreaterThan(0.5); expect(stateAt(s18.id, midR).signs[3]).toBe(0);
    expect(stateAt(rowShot(23).id, s23.a).signs).toEqual(AGE_SIGNS.map(() => 1));
    // before row 18 the hill has no signs yet (13, 14)
    expect(stateAt(rowShot(13).id, rowShot(13).a).signs).toEqual(AGE_SIGNS.map(() => 0)); expect(stateAt(rowShot(14).id, rowShot(14).b - 1).signs).toEqual(AGE_SIGNS.map(() => 0));
  });
  it("the faces change on their words: Amma's phone on 'peningar' (4), Kári leans in on 'hvernig' (12), grins on 'lengur' (26), smiles on 'brosir' (39)", () => {
    const B = TL.BEATS;
    for (const [row, beat] of [[4, "peningar"], [12, "hvernig"], [26, "lengur"], [39, "brosir"]] as const) {
      const s = rowShot(row);
      expect(s.swap, `row ${row}`).toBe(B[beat].f);
      expect(stateAt(s.id, B[beat].f - 1).late).toBe(false);
      expect(stateAt(s.id, B[beat].f).late).toBe(true);
    }
  });
});

describe("kafli04 cues and captions", () => {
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
  it("every board cue lies inside a board shot, every badge inside a 3D shot", () => {
    const shotOf = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b)!;
    for (const c of CUES) {
      if (c.id === "fotnota") continue;
      if (c.kind === "board") expect(shotOf(c.a).scene, c.id).toBe("bord");
      if (c.kind === "badge") expect(shotOf(c.a).scene, c.id).not.toBe("bord");
    }
  });
  it("the Skotlisti's slams land on their words: 8.878 ma. kr., ≈ 22,5 milljónir, 15,5 %, 1.000 kr., ≈ 5.600 kr.", () => {
    const c = (id: string) => CUES.find((x) => x.id === id)!;
    const want: Record<string, [string, number, string]> = {
      "slam-8878": ["níu", 0, "8.878 ma. kr."], "slam-225": ["tuttugu", 0, "≈ 22,5 milljónir"], "slam-155": ["fimmtán", 0, "15,5 %"],
      "slam-1000": ["þúsund", 1, "1.000 kr."], "slam-5600": ["fimm", 0, "≈ 5.600 kr."],
    };
    expect(Object.keys(SLAMS).sort()).toEqual(Object.keys(want).sort());
    for (const [id, [word, nth, text]] of Object.entries(want)) {
      expect([c(id)?.word, c(id)?.nth], id).toEqual([word, nth]);
      expect(SLAMS[id as keyof typeof SLAMS].text, id).toBe(text);
    }
    expect(SLAMS["slam-225"].sub).toBe("KRÓNA Á HVERN ÍSLENDING");
    expect(SLAMS["slam-8878"].sub).toBe("≈ 9.000 MILLJARÐAR");
    expect(FOOTNOTE).toBe("3,5 % raunávöxtun á föstu verðlagi; ávöxtun er ekki tryggð");
  });
  it("the badges: 40+ ÁR (3), 1. HVERS MÁNAÐAR (4), the ball's sum at 27 then 47 on the hill (23); none repeats a caption", () => {
    const rows: Record<string, number> = { "badge-40": 3, "badge-1": 4, "badge-1400": 23, "badge-2800": 23 };
    expect(Object.keys(BADGES).sort()).toEqual(Object.keys(rows).sort());
    for (const [id, row] of Object.entries(rows)) { const c = CUES.find((x) => x.id === id)!; expect(SHOTS.find((s) => c.a >= s.a && c.a < s.b)!.row, id).toBe(row); }
    expect(BADGES["badge-1"].text).toBe("1. HVERS MÁNAÐAR");
    expect(BADGES["badge-1400"].text).toBe("27 ÁRA: ≈ 1.400 kr."); expect(BADGES["badge-2800"].text).toBe("47 ÁRA: ≈ 2.800 kr.");
    // every badge, scaled to fit, keeps 60 px from both edges
    for (const id of Object.keys(BADGES) as (keyof typeof BADGES)[]) expect(badgeWidth(BADGES[id].text) * badgeScale(BADGES[id].text), id).toBeLessThanOrEqual(960);
  });
  it("board shots put captions at top 1610, 3D shots at 1390", () => {
    for (const s of SHOTS) {
      const m = Math.floor((s.a + s.b) / 2);
      expect(captionTop(m), `shot ${s.id}`).toBe(s.scene === "bord" ? 1610 : 1390);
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
  it("the questions sit on coloured fields: AF HVERJU? (2), EKKERT EFTIR? (7), MESTU MÁLI? (25), AF HVERJU? (32)", () => {
    const f = CAPTIONS.filter((c) => c.field);
    expect(f.map((c) => c.text)).toEqual(FIELDS.map((x) => x.text));
    expect(f.map((c) => SHOTS.find((s) => c.a >= s.a && c.a < s.b)!.row)).toEqual([2, 7, 25, 32]);
  });
  it("the prediction pause: Kári's question holds through the spliced second after 'máli', and the reveal lands on 'Einmitt'", () => {
    const mali = wordAt(W, "máli", 0), next = W[W.indexOf(mali) + 1], p1 = frameOf(next) - 2;
    expect(next.word).toBe("Einmitt.");
    const q = captions(W).find((c) => c.field && c.text === "Mestu máli?")!;
    expect(q.a).toBeLessThan(p1 - FPS);
    expect(q.b).toBe(p1);
    // a re-aligned take that puts the silence in the gap after "máli?" (not inside its "?") still holds through it
    const k = W.indexOf(mali), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.3 } : w));
    expect(captions(gap).find((c) => c.field && c.text === "Mestu máli?")!.b).toBe(p1);
    // the reveal: the next caption is EINMITT, on its word; the question shot holds through, the answer shot cuts on it
    const after = captions(W).find((c) => c.a >= p1)!;
    expect(after.a).toBe(p1);
    expect(after.text).toMatch(/^Einmitt/);
    expect(rowShot(25).b).toBe(p1);
    expect(rowShot(26).a).toBe(p1);
    expect(rowShot(26).anchor).toMatchObject({ word: "einmitt", nth: 0 });
    for (const c of CUES) expect(c.a >= p1 - FPS && c.a < p1, c.id).toBe(false);
  });
});

describe("kafli04 anchors, caption fit, glyphs and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli04-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every caption chunk and slam fits 1000 px (no exceptions)", () => {
    captionsFit("Kafli04", CAPTIONS, Object.values(SLAMS));
  });
  it("every overlay string (captions, slams, badges, board labels) is in the embedded faces", () => {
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
  it("npx tsx tools/export_shots.ts Kafli04 writes the shots, the crossfades and every cue", () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shots-")), "shots.json");
    execFileSync("npx", ["tsx", "tools/export_shots.ts", "Kafli04", out], { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
    const j = JSON.parse(fs.readFileSync(out, "utf8"));
    expect(j.total).toBe(TOTAL);
    expect(j.shots.length).toBe(SHOTS.length);
    expect(j.cues.length).toBe(CUES.length);
    expect(j.xfade.length).toBe(Object.keys(XFADE).length);
  }, 60_000);
});

describe("kafli04 shifted fixture (+1.0 s)", () => {
  it("every word-anchored boundary, beat, camera and lens key, cue, caption and world ramp moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    A.SHOTS.forEach((s, i) => {
      const b = B.SHOTS[i];
      if (s.ramp) expect(b.ramp, `shot ${s.id} ramp`).toEqual(s.ramp.map((f) => f + 30));
      if (s.swap !== undefined) expect(b.swap, `shot ${s.id} swap`).toBe(s.swap + 30);
    });
    expect(A.SHOTS.filter((s) => s.ramp).length).toBe(5);
    expect(A.SHOTS.filter((s) => s.swap !== undefined).length).toBe(4);
  });
});

describe("kafli04 per-draw safety on the real timeline", () => {
  type Wd = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
  let World: new () => Wd;
  beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli04/world")).World as unknown as new () => Wd; }, 120000);
  it("one World posed on every 3D shot in turn (every set built): no material is both hooked and used unhooked", () => {
    const w = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { w.update(s.id, Math.floor((s.a + s.b) / 2), cam, sc); expectPerDrawSafe(w.root, `shot ${s.id} row ${s.row}`); }
  }, 240000);
});
