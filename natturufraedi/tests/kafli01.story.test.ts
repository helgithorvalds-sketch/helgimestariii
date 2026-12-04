// Kafli 1's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story
// beat and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly. The
// shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly +30. The anchor
// snapshot pins which occurrence of each word every anchor resolves to (tests/helpers/chapter.ts, as every chapter's),
// and tools/export_shots.ts writes exactly the committed shots.json (Ruling 4).
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import words from "../src/kaflar/kafli01/words.json";
import { build as buildStory, SHOTS, TOTAL, TAIL, is3D, FPS, TL, camAt, boatsFor, HARBOUR_MOUTH } from "../src/kaflar/kafli01/story";
import { build as buildCues, CUES, CAPTIONS, CAPTION_ANCHORS, captions, PAUSE_Q } from "../src/kaflar/kafli01/cues";
import { captionTop, SLAMS } from "../src/kaflar/kafli01/Overlays";
import { kvikaColumn } from "../src/kaflar/kafli01/boards";
import { passengers, wakeSpots } from "../src/kaflar/kafli01/deck";
import { Fleet } from "../src/shared/kit/boats";
import { frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, maxTotal, shiftedFixture } from "./helpers/chapter";
import PIPELINE from "../pipeline.json";

const W = words as Word[];
// Task 6's scene set (handrit/kafli-01.md, Skotlisti)
const SCENES = ["stofa", "nott", "hofn", "hraun", "slongur", "idag", "bord"];
const at = (ws: Word[], word: string, nth: number) => frameOf(wordAt(ws, word, nth));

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
  it("TOTAL = the last word's end + the tail (pipeline.json), inside 1800-maxTotal", () => {
    expect(PIPELINE.tail).toBe(18);
    expect(TAIL).toBe(PIPELINE.tail);
    expect(TOTAL).toBe(Math.round(W[W.length - 1].end * FPS) + PIPELINE.tail);
    expect(TOTAL).toBe(2674);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(TOTAL).toBeLessThanOrEqual(maxTotal("01"));
  });
  it("every scene is in the Task 6 set, each one is used, and only bord is flat", () => {
    for (const s of SHOTS) {
      expect(SCENES).toContain(s.scene);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of SCENES) expect(SHOTS.some((s) => s.scene === sc), sc).toBe(true);
  });
  it("covers the 31 Skotlisti rows in order", () => {
    const rows = SHOTS.map((s) => s.row ?? -1); // a shot without a row fails the set check below
    expect([...new Set(rows)]).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
    rows.forEach((r, i) => { if (i) expect(r).toBeGreaterThanOrEqual(rows[i - 1]); });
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
  it("every 3D shot has its own camera keys, and camAt refuses a shot without any", () => {
    for (const s of SHOTS.filter((x) => is3D(x.id))) {
      expect(TL.CAMS[s.id]?.length, `shot ${s.id}`).toBeGreaterThan(0);
      expect(TL.CAMS[s.id][0].f, `shot ${s.id}`).toBe(s.a);
    }
    const board = SHOTS.find((s) => !is3D(s.id))!;
    expect(() => camAt(board.id, board.a)).toThrow();
  });
  it("row 26: the boat sailing home carries its crew and its wake (one pose for hull, crew and wake)", () => {
    const s = SHOTS.find((x) => x.row === 26)!;
    for (const f of [s.a, Math.floor((s.a + s.b) / 2), s.b - 1]) {
      const b = boatsFor(s, f)[0], t = f / FPS;
      expect(b.moving).toBe(true);
      expect(Math.hypot(b.x - HARBOUR_MOUTH[0], b.z - HARBOUR_MOUTH[2]), "in through the mouth").toBeLessThan(70);
      for (const p of passengers(b, 0, t)) expect(Math.hypot(p.seat[0] - b.x, p.seat[2] - b.z)).toBeLessThan(Fleet.LENGTH / 2 + 0.5);
      for (const w of wakeSpots(b)) expect(Math.hypot(w.x - b.x, w.z - b.z)).toBeLessThan(Fleet.LENGTH);
    }
  });
  it("every story beat lands 0-3 frames before its word", () => {
    const { BEATS } = buildStory(W);
    expect(Object.keys(BEATS).length).toBeGreaterThan(5);
    for (const [k, b] of Object.entries(BEATS)) {
      expect(b.lead, k).toBeGreaterThanOrEqual(0);
      expect(b.lead, k).toBeLessThanOrEqual(3);
      expect(b.f, k).toBe(at(W, b.word, b.nth) - b.lead);
    }
  });
});

describe("kafli01 cues", () => {
  it("every cue has 0 <= lead <= 3 and a = frameOf(wordAt(word, nth)) - lead, inside the film", () => {
    expect(CUES.length).toBeGreaterThan(15);
    for (const c of CUES) {
      expect(c.lead, c.id).toBeGreaterThanOrEqual(0);
      expect(c.lead, c.id).toBeLessThanOrEqual(3);
      expect(c.a, c.id).toBe(at(W, c.word, c.nth) - c.lead);
      expect(c.b, c.id).toBeGreaterThan(c.a);
      expect(c.b, c.id).toBeLessThanOrEqual(TOTAL);
    }
    expect(new Set(CUES.map((c) => c.id)).size).toBe(CUES.length);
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
    ch.forEach((c) => {
      expect(c.text).not.toMatch(/[„“”"]/);
      expect(c.b).toBeGreaterThan(c.a);
    });
  });
  it("the prediction pause holds the question for the full second, and nothing reveals before 'Það storknar'", () => {
    const thad = at(W, "það", 3), storknar = at(W, "storknar", 0), q1 = thad - 2;
    const held = captions(W).filter((c) => c.text === PAUSE_Q);
    expect(held.length).toBe(1);
    expect(held[0].a).toBe(q1 - FPS); // the full second before "Það"
    expect(held[0].b).toBe(q1);
    // a re-aligned take that puts the silence in the gap after "kólnar" (not inside its "?") still holds the full second
    const k = W.findIndex((w) => w.i === wordAt(W, "kólnar", 0).i), gap = W.map((w, i) => (i === k ? { ...w, end: w.start + 0.45 } : w));
    const held2 = captions(gap).filter((c) => c.text === PAUSE_Q);
    expect([held2[0].a, held2[0].b]).toEqual([q1 - FPS, q1]);
    // every cue that starts inside the question shot is the question itself; the reveal waits for "storknar"
    for (const c of CUES) if (c.a > at(W, "hvað", 0) && c.a < thad) expect(c.id, c.id).toMatch(/^cool-(hover|q)/);
    const reveal = CUES.find((c) => c.id === "cool-snap")!;
    expect(reveal.a).toBeGreaterThanOrEqual(storknar - 3);
  });
  it("no caption shows the answer before it is spoken: STORKNAR appears on its own word", () => {
    const sk = captions(W).filter((c) => /storknar/i.test(c.text));
    expect(sk.length).toBe(2);
    sk.forEach((c, nth) => expect(c.a, c.text).toBeGreaterThanOrEqual(at(W, "storknar", nth) - 3));
  });
  it("the rift's kvika is one solid column: its outline never crosses itself, and the dome joins the two top corners", () => {
    const cross = (p: number[], q: number[], r: number[], s: number[]) => {
      const d = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      return d(p, q, r) * d(p, q, s) < 0 && d(r, s, p) * d(r, s, q) < 0;
    };
    for (const [f, rise] of [[1240, 0.12], [1260, 0.5], [1300, 0.9], [1400, 1]] as const) {
      const pts = kvikaColumn(f, rise, 560), n = pts.length;
      expect(n).toBeGreaterThan(8);
      for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        expect(cross(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n]), `f ${f}: edges ${i} and ${j}`).toBe(false);
      }
      const top = Math.min(...pts.map((p) => p[1]));
      expect(pts.filter((p) => p[1] < top + 90).every((p) => p[0] > 400 && p[0] < 680), "the dome sits over the column").toBe(true);
    }
  });
});

describe("kafli01 anchors, caption fit and shots.json", () => {
  it("every shot, cue, caption and beat anchor resolves to the word it was written for (the committed snapshot)", () => {
    const extra = Object.fromEntries(Object.entries(CAPTION_ANCHORS).map(([k, a]) => [`caption:${k}`, a]));
    anchorsMatchSnapshot("./fixtures/kafli01-anchors.json", SHOTS, CUES, W, { beats: TL.BEATS, extra });
  });
  it("every caption chunk and slam fits 1000 px, but the slams the approved pilot sized by hand (Ruling 2)", () => {
    captionsFit("Kafli01", CAPTIONS, Object.values(SLAMS), ["2 cm Á ÁRI", "1000 °C", "6 MILLJÓNIR TONNA", "+2,2 km²", "SJÓÐANDI VATN: 100 °C"]);
  });
  it("npx tsx tools/export_shots.ts Kafli01 writes exactly the committed tests/fixtures/kafli01-shots.json (Ruling 4)", () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shots-")), "shots.json");
    execFileSync("npx", ["tsx", "tools/export_shots.ts", "Kafli01", out], { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
    expect(fs.readFileSync(out, "utf8"), "out/kafli01/shots.json as exported now").toBe(fs.readFileSync(path.resolve(__dirname, "fixtures/kafli01-shots.json"), "utf8"));
  }, 60_000);
});

describe("kafli01 shifted fixture (+1.0 s)", () => {
  it("every word-anchored shot boundary, beat, flash, camera and lens key, kick, cue and caption moves by exactly +30 frames", () => {
    const { A, B } = shiftedFixture(W, { story: buildStory, cues: buildCues, captions });
    A.SHOTS.forEach((s, i) => {
      if (s.fissureAt !== undefined) expect(B.SHOTS[i].fissureAt, `shot ${s.id} fissureAt`).toBe(s.fissureAt + 30);
      if (s.frontCool) expect(B.SHOTS[i].frontCool, `shot ${s.id} frontCool`).toEqual(s.frontCool.map((f) => f + 30));
      if (s.outline) expect(B.SHOTS[i].outline, `shot ${s.id} outline`).toEqual(s.outline.map((f) => f + 30));
      if (s.gap !== undefined) expect(B.SHOTS[i].gap, `shot ${s.id} gap`).toBe(s.gap + 30);
    });
  });
});
