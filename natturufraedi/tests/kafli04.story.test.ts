// Kafli 4's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story beat,
// world ramp and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly
// (Recipe T). The shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly
// +30. The anchor snapshot pins which occurrence of each word every anchor resolves to; the prediction pause after
// "bremsurnar?" holds its question through the spliced second and the reveal lands on "Þær", with HITNA never shown
// before it is spoken; the world's story (the pipes drawn, the coal smoke, the tap, the bike, the hot brakes, the
// churches, the steam) runs on its words; no crossfade joins the smoke-dimmed street to an undimmed shot; every caption
// and slam fits 1000 px; every overlay string is in the embedded faces; and the posed World is per-draw safe on every
// real shot and across every crossfade.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import words from "../src/kaflar/kafli04/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, stateAt, XFADE, STREET, streetAt } from "../src/kaflar/kafli04/story";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, PAUSE_Q, FIELDS } from "../src/kaflar/kafli04/cues";
import { captionTop, SLAMS, BURSTS, OVERLAY_TEXTS } from "../src/kaflar/kafli04/Overlays";
import { FONT_FACES } from "../src/fonts-data";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, maxTotal, shiftedFixture } from "./helpers/chapter";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
/** the Skotlisti (handrit/kafli-04.md): each row's scene id, in order */
const SKOTLISTI = (() => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-04.md"), "utf8");
  return [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
})();
const SCENES = ["bad", "eldhus", "laugar", "skoli", "baer", "brekka", "virkjun", "bord"];
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));
const rowShot = (r: number) => SHOTS.find((s) => s.row === r)!;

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
  it("TOTAL = the last word's end + the tail (pipeline.json), inside 1800-maxTotal (2700)", () => {
    expect(TAIL).toBe(PIPELINE.tail);
    expect(TOTAL).toBe(Math.round(W[W.length - 1].end * FPS) + PIPELINE.tail);
    expect(TOTAL).toBe(2631);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(maxTotal("04")).toBe(2700);
    expect(TOTAL).toBeLessThanOrEqual(maxTotal("04"));
  });
  it("covers the 32 Skotlisti rows in order, one shot each, in its own scene; only bord is flat, and every scene is used", () => {
    expect(SKOTLISTI.length).toBe(32);
    expect(SHOTS.length).toBe(32);
    expect(SHOTS.map((s) => s.row)).toEqual(SKOTLISTI.map((r) => r.row));
    for (const s of SHOTS) {
      expect(SCENES).toContain(s.scene);
      expect(s.scene, `shot ${s.id} row ${s.row}`).toBe(SKOTLISTI.find((r) => r.row === s.row)!.scene);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of SCENES) expect(SHOTS.some((s) => s.scene === sc), sc).toBe(true);
  });
  it("the 11 boards: the map, the magma, the nose, the energy's thread, the star, its forms, the meters (3), the likeness, the chain", () => {
    expect(SHOTS.filter((s) => s.scene === "bord").map((s) => s.row)).toEqual([10, 12, 13, 14, 16, 17, 21, 22, 23, 25, 29]);
  });
  it("the sub-sets: the maps (5, 9), the town from the air (7), its smoky street (8), the reservoir (24), the cut (26, 27), the hall (28)", () => {
    expect([5, 7, 8, 9, 24, 26, 27, 28].map((r) => rowShot(r).set)).toEqual(["kort", "loft", "gata", "kort", "lon", "sneid", "sneid", "salur"]);
    expect(rowShot(5).pipe).toBe("1930"); expect(rowShot(9).pipe).toBe("1943");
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
  it("rooms with the window in frame take their key from the window's side (M9): the bathroom, the kitchen and the classroom set a sunAz per shot", () => {
    for (const s of SHOTS.filter((x) => x.scene === "bad" || x.scene === "eldhus" || x.scene === "skoli")) expect(s.sunAz, `row ${s.row}`).toBeDefined();
  });
  it("row 8's push never drives the lens into a cougher: at least 2 m from each head, every frame (look round 1, I2)", () => {
    const s8 = SHOTS.find((x) => x.row === 8)!, heads = ([[81.5, 0.25], [87, 1.35], [90, 0.85]] as const).map(([dx, a]) => { const p = streetAt(STREET.x0 + dx, a); return [p[0], p[1] + 1.45, p[2]]; });
    for (let f = s8.a; f < s8.b; f++) { const c = camAt(s8.id, f).pos; for (const h of heads) expect(Math.hypot(c[0] - h[0], c[1] - h[1], c[2] - h[2]), `frame ${f}`).toBeGreaterThanOrEqual(2); }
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
  it("crossfades join two 3D shots only, and never a smoke-dimmed shot to an undimmed one (M10)", () => {
    expect(Object.keys(XFADE).length).toBeGreaterThan(0);
    for (const id of Object.keys(XFADE).map(Number)) {
      expect(is3D(id), `shot ${id}`).toBe(true);
      expect(is3D(id - 1), `shot ${id - 1}`).toBe(true);
      const f = SHOTS[id - 1].a, a = stateAt(id - 1, f).smoke > 0, b = stateAt(id, f).smoke > 0;
      expect(a, `xfade ${id}: smoke out ${a}, in ${b}`).toBe(b);
    }
    expect(XFADE[rowShot(8).id]).toBeUndefined();
    expect(XFADE[rowShot(9).id]).toBeUndefined();
  });
  it("the world's story follows the words: the pipes draw on their words, the smoke thickens on 'kolareykur', the tap, the bike, the hot brakes, the churches and the steam", () => {
    const B = TL.BEATS, st = (r: number, f: number) => stateAt(rowShot(r).id, f);
    // row 5: the 1930 pipe draws on "leitt í pípu"; row 9: the 1943 one grows on "leitar lengra"
    expect(st(5, B.leitt.f - 1).pipe).toBeLessThan(0.2);
    expect(st(5, rowShot(5).b - 1).pipe).toBe(1);
    expect(st(9, B.leitar.f - 1).pipe).toBe(0);
    expect(st(9, rowShot(9).b - 1).pipe).toBe(1);
    // row 8: the smoke thickens from "kolareykur" and the sun is dimmed by "bænum"
    const s8 = rowShot(8);
    expect(st(8, B.kolareykur.f).smoke).toBeLessThan(st(8, B.baenum.f).smoke);
    expect(st(8, B.baenum.f).sun).toBeLessThan(0.7);
    expect(st(8, s8.a).smoke).toBeGreaterThan(0);
    // row 15: Kári turns the hot water off on "búinn"; row 31: Sóley turns it on on "nýtt"
    expect(st(15, B.buinn.f - 1).tap).toBe(1);
    expect(st(15, B.buinn.f + 8).tap).toBe(0);
    expect(st(31, B.nytt.f - 1).tap).toBe(0);
    expect(st(31, B.nytt.f + 8).tap).toBe(1);
    // row 18: she rolls off on "bremsir"
    expect(st(18, B.bremsir.f - 1).ride).toBe(0);
    expect(st(18, rowShot(18).b - 1).ride).toBeGreaterThan(0.01);
    // row 19: the brakes stay cold while the question is asked and start to glow in the pause; row 20: hot on "hitna"
    const s19 = rowShot(19);
    expect(st(19, at(W, "bremsurnar", 0))).toMatchObject({ heat: expect.any(Number) });
    expect(st(19, at(W, "bremsurnar", 0)).heat).toBeLessThanOrEqual(0.3);
    expect(st(19, s19.b - 1).heat).toBeGreaterThan(0.3);
    expect(st(20, B.hitna.f - 1).heat).toBeLessThan(st(20, B.hitna.f + 12).heat);
    expect(st(20, B.hitna.f + 12).heat).toBe(1);
    expect(st(20, rowShot(20).a).ride).toBe(1);
    // row 27: none of the churches before "fimm"; all five stacked by the end of "Hallgrímskirkjur"
    expect(st(27, B.fimm.f - 1).churches).toBe(0);
    expect(st(27, at(W, "en", 4) - 4).churches).toBe(5);
    // row 30: the steam spreads through the room on "dreifist"
    expect(st(30, B.dreifist.f - 1).steam).toBeLessThan(st(30, rowShot(30).b - 1).steam);
    expect(st(30, rowShot(30).b - 1).steam).toBeGreaterThan(0.85);
  });
});

describe("kafli04 cues and captions", () => {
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
  it("the Skotlisti's overlays have their cues: PRUMP?!, 1930, ≈ 70 HÚS, 1943, HÆTTULAUS, HEITAR!, 400 m, > 5 HALLGRÍMSKIRKJUR and Kári's inset", () => {
    const c = (id: string) => CUES.find((x) => x.id === id)!;
    expect([c("slam-prump").word, c("slam-prump").nth]).toEqual(["prump", 0]);
    expect(c("badge-1930").kind).toBe("badge");
    expect(c("badge-1930").a).toBeGreaterThanOrEqual(rowShot(3).a);
    expect(c("badge-1930").b).toBeLessThanOrEqual(rowShot(4).a);
    expect([c("slam-70").word, c("slam-70").nth]).toEqual(["sjötíu", 0]);
    expect(c("badge-1943").a).toBeGreaterThanOrEqual(rowShot(9).a);
    expect(c("badge-1943").b).toBeLessThanOrEqual(rowShot(10).a);
    expect([c("stamp-haettulaus").word, c("stamp-haettulaus").kind]).toEqual(["hættulaus", "stamp"]);
    expect([c("burst-heitar").word, c("burst-heitar").kind]).toEqual(["hitna", "burst"]);
    expect([c("slam-400").word, c("slam-400").nth]).toEqual(["fjögur", 0]);
    expect([c("slam-kirkjur").word, c("slam-kirkjur").nth]).toEqual(["fimm", 0]);
    expect(c("kari-gapir").a).toBeGreaterThanOrEqual(rowShot(27).a);
    expect(c("kari-gapir").b).toBeLessThanOrEqual(rowShot(28).a);
    expect(SLAMS["slam-prump"].text).toBe("PRUMP?!");
    expect(SLAMS["slam-70"].text).toBe("≈ 70 HÚS");
    expect(SLAMS["slam-400"].text).toBe("400 m");
    expect(SLAMS["slam-kirkjur"]).toMatchObject({ text: "> 5", sub: "HALLGRÍMSKIRKJUR" });
    expect(BURSTS["burst-heitar"].text).toBe("HEITAR!");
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
  it("the yellow words are the Skotlisti's (FÚLEGG ... FÚLEGGJALYKT), each on its own row", () => {
    const hl = CAPTIONS.filter((c) => c.hl && !c.field).map((c) => c.text.toUpperCase());
    for (const w of ["FÚLEGG", "ÞVOTTALAUGUNUM", "AUSTURBÆJARSKÓLA", "KOLAREYKUR", "JARÐHITI", "KVIKU", "ORKU", "HVERFUR", "ALDREI", "FORM",
      "BREMSIR", "STÖÐUORKU", "HREYFIORKU", "VARMA", "VATNSAFLSVIRKJUN", "RAFORKU", "DREIFIST", "FÚLEGGJALYKT"]) {
      expect(hl.some((t) => t.includes(w)), w).toBe(true);
    }
  });
  it("Sóley's question sits on a coloured field: AF HVERJU? (row 11, in the bathroom); Kári's HORFIN? (row 15, in the kitchen)", () => {
    const f = CAPTIONS.filter((c) => c.field);
    expect(f.map((c) => c.text)).toEqual(FIELDS.map((x) => x.text));
    expect(f.map((c) => c.text)).toEqual(["Af hverju?", "Horfin?"]);
    expect(SHOTS.find((s) => f[0].a >= s.a && f[0].a < s.b)!.row).toBe(11);
    expect(SHOTS.find((s) => f[1].a >= s.a && f[1].a < s.b)!.row).toBe(15);
    for (const c of f) expect(c.b - c.a, c.text).toBeGreaterThanOrEqual(30);
  });
  it("the prediction pause: HVAÐ HELDURÐU? holds the full spliced second after 'bremsurnar?', and the reveal lands on 'Þær', the first word after it", () => {
    const br = wordAt(W, "bremsurnar", 0), next = W[W.indexOf(br) + 1], p1 = frameOf(next) - 2;
    expect(br.i).toBe(127);
    expect(next.i).toBe(128);
    expect(next.word).toMatch(/^Þær/);
    expect(PAUSE_Q).toBe("Hvað heldurðu?");
    const held = captions(W).filter((c) => c.text === PAUSE_Q);
    expect(held.length).toBe(1);
    expect([held[0].a, held[0].b]).toEqual([p1 - FPS, p1]);
    // a re-aligned take that puts the silence in the gap after "bremsurnar?" (not inside its "?") still holds the full second
    const k = W.indexOf(br), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.4 } : w));
    const held2 = captions(gap).filter((c) => c.text === PAUSE_Q);
    expect([held2[0].a, held2[0].b]).toEqual([p1 - FPS, p1]);
    // the question shot (row 19) holds through it; row 20 (the reveal) cuts on the first word after the pause
    const q = rowShot(19), r = rowShot(20);
    expect(q.b).toBe(p1);
    expect(r.a).toBe(p1);
    expect(r.anchor).toMatchObject({ word: "þær", nth: 0 });
    // nothing else starts inside the pause; the burst lands on "hitna"
    for (const c of CUES) expect(c.a >= p1 - FPS && c.a < p1, c.id).toBe(false);
    expect(CUES.find((c) => c.id === "burst-heitar")!.a).toBeGreaterThanOrEqual(at(W, "hitna", 0) - 3);
  });
  it("no caption shows the answer before it is spoken: HITNA appears on its own word, after ÞÆR on the cut", () => {
    const m = captions(W).filter((c) => /hitna/i.test(c.text));
    expect(m.length).toBe(1);
    expect(m[0].a).toBeGreaterThanOrEqual(at(W, "hitna", 0) - 3);
    const thaer = captions(W).find((c) => /^þær$/i.test(c.text.trim()))!;
    expect(thaer.a).toBe(rowShot(20).a);
  });
});

describe("kafli04 anchors, caption fit, glyphs and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli04-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every burst's word sits inside its star's body, not over its points (the shared Burst: points 250 / 420 px out, the body 155 px high; at the word's half-height the body is about 480 px wide)", () => {
    for (const [id, b] of Object.entries(BURSTS)) expect(b.text.length * b.size * 0.62, id).toBeLessThanOrEqual(480);
  });
  it("every caption chunk, slam and burst fits 1000 px (no exceptions outside Kafli 1)", () => {
    captionsFit("Kafli04", CAPTIONS, [...Object.values(SLAMS), ...Object.values(BURSTS)]);
  });
  it("every overlay string (captions, slams, bursts, badges, stamp, fields, board labels) is in the embedded faces", () => {
    const covers = (range: string, cp: number) => range.split(",").some((r) => {
      const [a, b] = r.trim().replace(/^U\+/, "").split("-").map((h) => parseInt(h, 16));
      return cp >= a && cp <= (b ?? a);
    });
    const missing = (family: string, texts: string[]) => {
      const faces = FONT_FACES.filter((f) => f.family === family && f.style === "normal");
      return [...new Set(texts.join("").toUpperCase() + texts.join(""))].filter((ch) => ch.trim() && !faces.some((f) => covers(f.unicodeRange, ch.codePointAt(0)!)));
    };
    expect(OVERLAY_TEXTS.display.length).toBeGreaterThan(15);
    for (const s of ["≈ 70 HÚS", "STÖÐUORKA", "HREYFIORKA", "RAFORKA", "VARMI", "="]) expect(OVERLAY_TEXTS.display.join(" "), s).toContain(s);
    expect(missing("Plus Jakarta Sans", [...OVERLAY_TEXTS.display, ...CAPTIONS.map((c) => c.text)])).toEqual([]);
    expect(missing("Inter", OVERLAY_TEXTS.sub)).toEqual([]);
  });
  it("npx tsx tools/export_shots.ts Kafli04 writes the shots, the flashes, the crossfades and every cue", () => {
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
  it("every word-anchored boundary, beat, flash, camera and lens key, kick, cue, caption and world ramp moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    let ramps = 0;
    A.SHOTS.forEach((s, i) => {
      const b = B.SHOTS[i];
      for (const [k, r] of Object.entries(s.ramps ?? {})) { ramps++; expect(b.ramps![k as keyof typeof s.ramps], `shot ${s.id} ramp ${k}`).toEqual(r!.map((f) => f + 30)); }
    });
    expect(ramps).toBeGreaterThan(8);
  });
});

describe("kafli04 per-draw safety on the real timeline", () => {
  type Wd = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
  let World: new () => Wd;
  beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli04/world")).World as unknown as new () => Wd; }, 120000);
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
