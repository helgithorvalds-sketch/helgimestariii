// Auraráð Kafli 2's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story
// beat, world ramp and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly
// (Recipe T). The shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly
// +30. The anchor snapshot pins which occurrence of each word every anchor resolves to; Sóley's question holds its
// field through the spliced second after "krónur?" and the reveal lands on "Kári"; every caption and slam fits
// 1000 px; every overlay string is in the embedded faces; and the posed World is per-draw safe on every real shot.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import words from "../src/kaflar/kafli02/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, stateAt, XFADE, FACES } from "../src/kaflar/kafli02/story";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, FIELDS } from "../src/kaflar/kafli02/cues";
import { captionTop, SLAMS, OVERLAY_TEXTS } from "../src/kaflar/kafli02/Overlays";
import { FONT_FACES } from "../src/fonts-data";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, shiftedFixture } from "./helpers/chapter";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
/** the Skotlisti (handrit/kafli-02.md): each row's scene id, in order */
const SKOTLISTI = (() => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-02.md"), "utf8");
  return [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
})();
/** the Skotlisti's scene ids as the film stages them: `framtid` (Sóley at seventy) is an inset on a board */
const STAGED: Record<string, { scene: string; inset: boolean }> = {
  bud: { scene: "bud", inset: false }, stofa: { scene: "stofa", inset: false }, bord: { scene: "bord", inset: false },
  framtid: { scene: "bord", inset: true },
};
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));
const rowShot = (r: number) => SHOTS.find((s) => s.row === r)!;
const BOARD_ROWS = [1, 4, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 26, 27, 28, 29, 30, 31, 32, 33, 35, 36, 37];

describe("kafli02 timeline", () => {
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
    expect(TOTAL).toBe(6129);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(TOTAL).toBeLessThanOrEqual(PIPELINE.maxTotal);
    expect(PIPELINE.maxTotal).toBe(9000);
  });
  it("covers the 38 Skotlisti rows in order, one shot each, in its scene; only bord is flat, and every scene is used", () => {
    expect(SKOTLISTI.length).toBe(38);
    expect(SHOTS.map((s) => s.row)).toEqual(SKOTLISTI.map((r) => r.row));
    for (const s of SHOTS) {
      const want = STAGED[SKOTLISTI.find((r) => r.row === s.row)!.scene];
      expect(want, `row ${s.row}`).toBeDefined();
      expect(s.scene, `shot ${s.id} row ${s.row}`).toBe(want.scene);
      expect(!!s.inset, `shot ${s.id} row ${s.row} inset`).toBe(want.inset);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of Object.keys(STAGED)) expect(SHOTS.some((s) => s.scene === STAGED[sc].scene && !!s.inset === STAGED[sc].inset), sc).toBe(true);
  });
  it("the 26 boards (most of the chapter): the phone, the agreement, the payslip line by line, the union, the tax, the allowance, take-home pay, the employer's share, the summary", () => {
    expect(SHOTS.filter((s) => s.scene === "bord").map((s) => s.row)).toEqual(BOARD_ROWS);
    const board = SHOTS.filter((s) => s.scene === "bord").reduce((n, s) => n + s.b - s.a, 0);
    expect(board / TOTAL).toBeGreaterThan(0.6);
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
  it("the world's story follows the words: the goods ride the belt while Sóley is named (3), her smile freezes on the figure (6), shock turns to indignation on 'hvert' (7), Amma's finger comes up on 'manstu' (25), Kári smiles on 'afsökunarbeiðni' (38)", () => {
    const B = TL.BEATS, s3 = rowShot(3), s6 = rowShot(6), s7 = rowShot(7), s25 = rowShot(25), s38 = rowShot(38);
    expect(stateAt(s3.id, s3.a).belt).toBe(0);
    expect(stateAt(s3.id, s3.b - 1).belt).toBeGreaterThan(0.2);
    expect(s3.ramp).toEqual([B.scan.f, at(W, "samkvæmt", 0) - 2]);
    for (const [s, k] of [[s6, "frys"], [s7, "hvert"], [s25, "manstu"], [s38, "afsokun"]] as const) {
      expect(s.swap, `row ${s.row}`).toBe(B[k].f);
      expect(stateAt(s.id, B[k].f - 1).late, `row ${s.row}`).toBe(false);
      expect(stateAt(s.id, B[k].f).late, `row ${s.row}`).toBe(true);
    }
    expect(FACES(6, false).soley).toBe("grin"); expect(FACES(6, true).soley).toBe("shock");
    expect(FACES(7, false).soley).toBe("shock"); expect(FACES(7, true).soley).toBe("stern");
    expect(FACES(25, true)).toMatchObject({ amma: "smile", knit: true, finger: true });
    expect(FACES(38, false).kari).toBe("nervous"); expect(FACES(38, true).kari).toBe("smile_closed");
  });
});

describe("kafli02 cues and captions", () => {
  it("every cue has 0 <= lead <= 3 and a = frameOf(wordAt(word, nth)) - lead, inside the film", () => {
    expect(CUES.length).toBeGreaterThan(80);
    for (const c of CUES) {
      expect(c.lead, c.id).toBeGreaterThanOrEqual(0);
      expect(c.lead, c.id).toBeLessThanOrEqual(3);
      expect(c.a, c.id).toBe(at(W, c.word, c.nth) - c.lead);
      expect(c.b, c.id).toBeGreaterThan(c.a);
      expect(c.b, c.id).toBeLessThanOrEqual(TOTAL);
    }
    expect(new Set(CUES.map((c) => c.id)).size).toBe(CUES.length);
  });
  it("the Skotlisti's slams land on their words, with the facts' figures: 481.932 kr., 386.083 kr., 19.277 kr., 3.374 kr., 462.655 kr., 145.690 kr., 73.198 kr., 15,2 %, RÁÐSTÖFUNARTEKJUR, +55.422 kr.", () => {
    const c = (id: string) => CUES.find((x) => x.id === id)!;
    const want: Record<string, [string, number, string]> = {
      "slam-481932": ["fjögur", 0, "481.932 kr."], "slam-386083": ["þrjú", 0, "386.083 kr."], "slam-481932b": ["fjögur", 1, "481.932 kr."],
      "slam-19277": ["nítján", 0, "19.277 kr."], "slam-3374": ["þrjú", 1, "3.374 kr."], "slam-462655": ["fjögur", 3, "462.655 kr."],
      "slam-145690": ["hundrað", 1, "145.690 kr."], "slam-73198": ["sjötíu", 1, "73.198 kr."], "slam-152": ["fimmtán", 0, "15,2 %"],
      "slam-386083b": ["útborguð", 0, "386.083 kr."], "slam-radstofun": ["ráðstöfunartekjurnar", 0, "RÁÐSTÖFUNARTEKJUR"], "slam-55422": ["fimmtíu", 0, "+55.422 kr."],
    };
    expect(Object.keys(SLAMS).sort()).toEqual(Object.keys(want).sort());
    for (const [id, [word, nth, text]] of Object.entries(want)) {
      expect([c(id)?.word, c(id)?.nth], id).toEqual([word, nth]);
      expect(SLAMS[id as keyof typeof SLAMS].text, id).toBe(text);
    }
    expect(SLAMS["slam-481932"].sub).toBe("Á MÁNUÐI");
    expect(SLAMS["slam-55422"].sub).toBe("Á MÁNUÐI");
  });
  it("the payslip's figures add up as the facts say: 481.932 − 19.277 − 3.374 − 73.198 = 386.083; 462.655 × 31,49 % ≈ 145.690; − 72.492 = 73.198; 95.849 gone", () => {
    expect(481932 - 19277).toBe(462655);
    expect(Math.round(462655 * 0.3149)).toBe(145690);
    expect(145690 - 72492).toBe(73198);
    expect(481932 - 19277 - 3374 - 73198).toBe(386083);
    expect(481932 - 386083).toBe(95849);
    expect(Math.round(481932 * 0.04)).toBe(19277); expect(Math.round(481932 * 0.007)).toBe(3374); expect(Math.round(481932 * 0.115)).toBe(55422);
    expect((73198 / 481932 * 100).toFixed(1)).toBe("15.2");
    for (const t of ["481.932 kr.", "−19.277 kr.", "−3.374 kr.", "−73.198 kr.", "386.083 kr."]) expect(OVERLAY_TEXTS.display, t).toContain(t);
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
  it("Sóley's two questions sit on coloured fields: HVERT? in the room (row 7) and MEIRA EN LAUNIN? (row 34)", () => {
    const f = CAPTIONS.filter((c) => c.field);
    expect(f.map((c) => c.text)).toEqual(FIELDS.map((x) => x.text));
    expect(f.map((c) => c.text)).toEqual(["Hvert?", "Meira en launin?"]);
    expect(SHOTS.find((s) => f[0].a >= s.a && f[0].a < s.b)!.row).toBe(7);
    expect(SHOTS.find((s) => f[1].a >= s.a && f[1].a < s.b)!.row).toBe(34);
  });
  it("the prediction pause: Sóley's question holds through the spliced second after 'krónur?', and the reveal lands on 'Kári'", () => {
    const kr = wordAt(W, "krónur", 2), next = W[W.indexOf(kr) + 1], p1 = frameOf(next) - 2;
    expect(next.word).toBe("Kári");
    expect(next.start - kr.start, "the spoken word plus the spliced second").toBeGreaterThan(1.0);
    const q = captions(W).find((c) => c.field && c.text === "Hvert?")!;
    expect(q.a).toBeLessThan(p1 - FPS);
    expect(q.b).toBe(p1);
    // a re-aligned take that puts the silence in the gap after "krónur?" still holds through it
    const k = W.indexOf(kr), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.3 } : w));
    expect(captions(gap).find((c) => c.field && c.text === "Hvert?")!.b).toBe(p1);
    // the reveal: the next caption starts with KÁRI, on its word; the question shot holds through, the answer cuts on it
    const after = captions(W).find((c) => c.a >= p1)!;
    expect(after.a).toBe(p1);
    expect(after.text).toMatch(/^Kári/);
    expect(rowShot(7).b).toBe(p1);
    expect(rowShot(8).a).toBe(p1);
    expect(rowShot(8).anchor).toMatchObject({ word: "kári", nth: 0 });
    for (const c of CUES) expect(c.a >= p1 - FPS && c.a < p1, c.id).toBe(false);
    // the missing sum stays up through the pause too, and goes on the reveal
    const m = CUES.find((c) => c.id === "badge-95849")!;
    expect(m.a).toBeLessThan(p1 - FPS); expect(m.b).toBe(p1);
  });
});

describe("kafli02 anchors, caption fit, glyphs and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli02-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every caption chunk and slam fits 1000 px (no exceptions)", () => {
    captionsFit("Kafli02", CAPTIONS, Object.values(SLAMS));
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
  it("npx tsx tools/export_shots.ts Kafli02 writes the shots, the crossfades and every cue", () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shots-")), "shots.json");
    execFileSync("npx", ["tsx", "tools/export_shots.ts", "Kafli02", out], { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
    const j = JSON.parse(fs.readFileSync(out, "utf8"));
    expect(j.total).toBe(TOTAL);
    expect(j.shots.length).toBe(SHOTS.length);
    expect(j.cues.length).toBe(CUES.length);
    expect(j.xfade.length).toBe(Object.keys(XFADE).length);
  }, 60_000);
});

describe("kafli02 shifted fixture (+1.0 s)", () => {
  it("every word-anchored boundary, beat, camera and lens key, cue, caption and world ramp moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    A.SHOTS.forEach((s, i) => {
      const b = B.SHOTS[i];
      if (s.ramp) expect(b.ramp, `shot ${s.id} ramp`).toEqual(s.ramp.map((f) => f + 30));
    });
    expect(A.SHOTS.filter((s) => s.ramp).length).toBe(1);
    A.SHOTS.forEach((s, i) => { if (s.swap !== undefined) expect(B.SHOTS[i].swap, `shot ${s.id} swap`).toBe(s.swap + 30); });
  });
});

describe("kafli02 per-draw safety on the real timeline", () => {
  type Wd = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
  let World: new () => Wd;
  beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli02/world")).World as unknown as new () => Wd; }, 120000);
  it("one World posed on every 3D shot in turn (every set built): no material is both hooked and used unhooked", () => {
    const w = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { w.update(s.id, Math.floor((s.a + s.b) / 2), cam, sc); expectPerDrawSafe(w.root, `shot ${s.id} row ${s.row}`); }
  }, 240000);
});
