// Kafli 2's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story beat,
// world ramp and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly
// (Recipe T). The shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly
// +30. The anchor snapshot pins which occurrence of each word every anchor resolves to; the prediction pause holds its
// question through the spliced second and the reveal lands on the first word after it; every caption and slam fits
// 1000 px; every overlay string is in the embedded faces; and the posed World is per-draw safe on every real shot.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import words from "../src/kaflar/kafli02/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, dofAt, stateAt, XFADE } from "../src/kaflar/kafli02/story";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, PAUSE_Q, FIELDS } from "../src/kaflar/kafli02/cues";
import { captionTop, SLAMS, BURSTS, OVERLAY_TEXTS } from "../src/kaflar/kafli02/Overlays";
import { FONT_FACES } from "../src/fonts-data";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, maxTotal, shiftedFixture } from "./helpers/chapter";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
/** the Skotlisti (handrit/kafli-02.md): each row's scene id, in order */
const SKOTLISTI = (() => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-02.md"), "utf8");
  return [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
})();
const SCENES = ["hlaup", "jokull", "bill", "berg", "skafl", "sandur", "bord"];
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));
const rowShots = (r: number) => SHOTS.filter((s) => s.row === r);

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
  it("TOTAL = the last word's end + the tail (pipeline.json), inside 1800-maxTotal (2700)", () => {
    expect(TAIL).toBe(PIPELINE.tail);
    expect(TOTAL).toBe(Math.round(W[W.length - 1].end * FPS) + PIPELINE.tail);
    expect(TOTAL).toBe(2569);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(maxTotal("02")).toBe(2700);
    expect(TOTAL).toBeLessThanOrEqual(maxTotal("02"));
  });
  it("covers the 29 Skotlisti rows in order, each in its own scene; only bord is flat, and every scene is used", () => {
    expect(SKOTLISTI.length).toBe(29);
    const rows = SHOTS.map((s) => s.row ?? -1);
    expect([...new Set(rows)]).toEqual(SKOTLISTI.map((r) => r.row));
    rows.forEach((r, i) => { if (i) expect(r).toBeGreaterThanOrEqual(rows[i - 1]); });
    for (const s of SHOTS) {
      expect(SCENES).toContain(s.scene);
      expect(s.scene, `shot ${s.id} row ${s.row}`).toBe(SKOTLISTI.find((r) => r.row === s.row)!.scene);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of SCENES) expect(SHOTS.some((s) => s.scene === sc), sc).toBe(true);
  });
  it("the 8 boards: 50,000 tonnes a second, 20 pools, the river section, 2x speed, 64x heavier, ROF, SET, the drift", () => {
    expect(SHOTS.filter((s) => s.scene === "bord").map((s) => s.row)).toEqual([8, 9, 13, 14, 15, 16, 22, 25]);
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
    for (const id of Object.keys(XFADE).map(Number)) {
      expect(is3D(id), `shot ${id}`).toBe(true);
      expect(is3D(id - 1), `shot ${id - 1}`).toBe(true);
    }
  });
  it("the world's story follows the words: the bridge tears on 'hrifsaði' and goes on 'hverfur', the wall breaks on 'brýst', the flake spalls on 'brýtur', the faces change on their words", () => {
    const B = TL.BEATS, s2 = rowShots(2)[0], s11 = rowShots(11)[0], s7 = rowShots(7)[0], s19 = rowShots(19)[0];
    expect(stateAt(s2.id, B.tear.f - 1).brk).toBe(0);
    expect(stateAt(s2.id, s2.b - 1).brk).toBeGreaterThan(0.4);
    expect(stateAt(s11.id, s11.b - 1).brk).toBeGreaterThan(0.95);
    expect(stateAt(s7.id, B.burst.f - 1).wall).toBe(0);
    expect(stateAt(s7.id, s7.b - 1).wall).toBeGreaterThan(0.3);
    expect(s19.spall).toBe(B.krakk.f);
    const s17 = rowShots(17)[0], s28 = rowShots(28)[0];
    expect(s17.swap).toBe(B.grjotid.f);
    expect(s28.swap).toBe(B.bruna.f);
    expect(stateAt(s17.id, s17.swap! - 1).late).toBe(false);
    expect(stateAt(s17.id, s17.swap!).late).toBe(true);
  });
});

describe("kafli02 cues and captions", () => {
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
  it("the Skotlisti's overlays have their cues: BÚMM on 'hrifsaði' and 'brýst', the calendar, HORFIN, KRAKK, MISSIR FARMINN", () => {
    const c = (id: string) => CUES.find((x) => x.id === id)!;
    expect(c("burst-bumm").word).toBe("hrifsaði");
    expect(c("burst-brystur").word).toBe("brýst");
    expect(c("badge-nov").word).toBe("nóvember");
    expect(c("badge-weeks").word).toBe("fimm");
    expect(c("stamp-horfin").word).toBe("hverfur");
    expect([c("burst-krakk").word, c("burst-krakk").nth]).toEqual(["brýtur", 1]);
    expect(c("burst-farm").word).toBe("missir");
    for (const id of ["slam-bru", "slam-tonn", "slam-20", "slam-2x", "slam-64x"]) expect(c(id), id).toBeDefined();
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
  it("the two questions sit on coloured fields: VATN ER MJÚKT? (Kári, row 12) and HVAÐAN? (Sóley, row 17)", () => {
    const f = CAPTIONS.filter((c) => c.field);
    expect(f.map((c) => c.text)).toEqual(FIELDS.map((x) => x.text));
    expect(f.map((c) => c.text)).toEqual(["Vatn er mjúkt?", "Hvaðan?"]);
    for (const c of f) expect(SHOTS.find((s) => c.a >= s.a && c.a < s.b)!.scene).toBe("bill");
  });
  it("the prediction pause: HVAÐ HELDURÐU? holds the full spliced second after 'sér?', and the reveal lands on the first word after it", () => {
    const ser = wordAt(W, "sér", 1), next = W[W.indexOf(ser) + 1], p1 = frameOf(next) - 2;
    expect(ser.i).toBe(140);
    expect(next.word).toMatch(/^Það/);
    const held = captions(W).filter((c) => c.text === PAUSE_Q);
    expect(held.length).toBe(1);
    expect([held[0].a, held[0].b]).toEqual([p1 - FPS, p1]);
    // a re-aligned take that puts the silence in the gap after "sér?" (not inside its "?") still holds the full second
    const k = W.indexOf(ser), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.25 } : w));
    const held2 = captions(gap).filter((c) => c.text === PAUSE_Q);
    expect([held2[0].a, held2[0].b]).toEqual([p1 - FPS, p1]);
    // the question shot (row 20) holds through it; row 21 (the reveal) cuts on the first word after the pause
    const q = rowShots(20)[0], r = rowShots(21)[0];
    expect(q.b).toBe(p1);
    expect(r.a).toBe(p1);
    expect(r.anchor).toMatchObject({ word: "það", nth: 7 });
    // nothing else starts inside the pause; the burst lands on "missir"
    for (const c of CUES) expect(c.a >= p1 - FPS && c.a < p1, c.id).toBe(false);
    expect(CUES.find((c) => c.id === "burst-farm")!.a).toBeGreaterThanOrEqual(at(W, "missir", 0) - 3);
  });
  it("no caption shows the answer before it is spoken: MISSIR appears on its own word", () => {
    const m = captions(W).filter((c) => /missir/i.test(c.text));
    expect(m.length).toBe(1);
    expect(m[0].a).toBeGreaterThanOrEqual(at(W, "missir", 0) - 3);
  });
});

describe("kafli02 anchors, caption fit, glyphs and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli02-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every caption chunk, slam and burst fits 1000 px (no exceptions outside Kafli 1)", () => {
    captionsFit("Kafli02", CAPTIONS, [...Object.values(SLAMS), ...Object.values(BURSTS)]);
  });
  it("every overlay string (captions, slams, bursts, badges, stamp, board labels) is in the embedded faces", () => {
    const covers = (range: string, cp: number) => range.split(",").some((r) => {
      const [a, b] = r.trim().replace(/^U\+/, "").split("-").map((h) => parseInt(h, 16));
      return cp >= a && cp <= (b ?? a);
    });
    const missing = (family: string, texts: string[]) => {
      const faces = FONT_FACES.filter((f) => f.family === family && f.style === "normal");
      return [...new Set(texts.join("").toUpperCase() + texts.join(""))].filter((ch) => ch.trim() && !faces.some((f) => covers(f.unicodeRange, ch.codePointAt(0)!)));
    };
    expect(OVERLAY_TEXTS.display.length).toBeGreaterThan(20);
    expect(missing("Plus Jakarta Sans", [...OVERLAY_TEXTS.display, ...CAPTIONS.map((c) => c.text)])).toEqual([]);
    expect(missing("Inter", OVERLAY_TEXTS.sub)).toEqual([]);
  });
  it("npx tsx tools/export_shots.ts Kafli02 writes the shots, the flashes, the crossfades and every cue", () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shots-")), "shots.json");
    execFileSync("npx", ["tsx", "tools/export_shots.ts", "Kafli02", out], { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
    const j = JSON.parse(fs.readFileSync(out, "utf8"));
    expect(j.total).toBe(TOTAL);
    expect(j.shots.length).toBe(SHOTS.length);
    expect(j.cues.length).toBe(CUES.length);
    expect(j.flash).toEqual([TL.FLASHES[0], TL.FLASHES[0] + 4]);
    expect(j.xfade.length).toBe(Object.keys(XFADE).length);
  }, 60_000);
});

describe("kafli02 shifted fixture (+1.0 s)", () => {
  it("every word-anchored boundary, beat, flash, camera and lens key, kick, cue, caption and world ramp moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    A.SHOTS.forEach((s, i) => {
      const b = B.SHOTS[i];
      if (s.ramp) expect(b.ramp, `shot ${s.id} ramp`).toEqual(s.ramp.map((f) => f + 30));
      if (s.spall !== undefined) expect(b.spall, `shot ${s.id} spall`).toBe(s.spall + 30);
      if (s.swap !== undefined) expect(b.swap, `shot ${s.id} swap`).toBe(s.swap + 30);
    });
    expect(A.SHOTS.filter((s) => s.ramp).length).toBeGreaterThan(4);
  });
});

describe("kafli02 per-draw safety on the real timeline", () => {
  type Wd = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
  let World: new () => Wd;
  beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli02/world")).World as unknown as new () => Wd; }, 120000);
  it("one World posed on every 3D shot in turn (every set built): no material is both hooked and used unhooked", () => {
    const w = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { w.update(s.id, Math.floor((s.a + s.b) / 2), cam, sc); expectPerDrawSafe(w.root, `shot ${s.id} row ${s.row} ${s.set ?? ""}`); }
  }, 240000);
  it("each crossfade's two Worlds, posed on its two shots: each is per-draw safe, and neither writes a page-wide lit-window glow", async () => {
    const { glassLitMat } = await import("../src/shared/kit/houses");
    for (const id of Object.keys(XFADE).map(Number)) {
      const A = new World(), Bw = new World(), f = SHOTS[id - 1].a, cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
      const before = glassLitMat().emissiveIntensity;
      A.update(id - 1, f, cam, sc); Bw.update(id, f, cam, sc);
      expectPerDrawSafe(A.root, `xfade ${id}: out`); expectPerDrawSafe(Bw.root, `xfade ${id}: in`);
      expect(glassLitMat().emissiveIntensity).toBe(before);
    }
  }, 240000);
});
