// Kafli 1's timeline (story.ts) and overlay cues (cues.ts) are built from words.json: every shot boundary, story
// beat and overlay cue is a word onset minus a 0-3 frame lead, so the picture follows the narration exactly. The
// shifted fixture proves it: move every word by +1.0 s and every word-anchored frame moves by exactly +30.
import { describe, it, expect } from "vitest";
import words from "../src/kaflar/kafli01/words.json";
import { build as buildStory, SHOTS, TOTAL, is3D, FPS } from "../src/kaflar/kafli01/story";
import { build as buildCues, CUES, captions, PAUSE_Q } from "../src/kaflar/kafli01/cues";
import { captionTop } from "../src/kaflar/kafli01/Overlays";
import { frameOf, wordAt, type Word } from "../src/shared/timing";

const W = words as Word[];
// Task 6's scene set (handrit/kafli-01.md, Skotlisti)
const SCENES = ["stofa", "nott", "hofn", "hraun", "slongur", "idag", "bord"];
const shift = (ws: Word[], s: number): Word[] => ws.map((w) => ({ ...w, start: w.start + s, end: w.end + s }));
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
  it("TOTAL = the last word's end + 18 frames, inside 1800-2700", () => {
    expect(TOTAL).toBe(Math.round(W[W.length - 1].end * FPS) + 18);
    expect(TOTAL).toBe(2674);
    expect(TOTAL).toBeGreaterThanOrEqual(1800);
    expect(TOTAL).toBeLessThanOrEqual(2700);
  });
  it("every scene is in the Task 6 set, each one is used, and only bord is flat", () => {
    for (const s of SHOTS) {
      expect(SCENES).toContain(s.scene);
      expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
    }
    for (const sc of SCENES) expect(SHOTS.some((s) => s.scene === sc), sc).toBe(true);
  });
  it("covers the 31 Skotlisti rows in order", () => {
    const rows = SHOTS.map((s) => s.row);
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
    ch.forEach((c, k) => {
      expect(c.text).not.toMatch(/[„“”"]/);
      expect(c.b).toBeGreaterThan(c.a);
      if (k) expect(c.a).toBeGreaterThanOrEqual(ch[k - 1].b);
    });
  });
  it("the prediction pause holds the question for the full second, and nothing reveals before 'Það storknar'", () => {
    const kolnar = wordAt(W, "kólnar", 0), thad = at(W, "það", 3), storknar = at(W, "storknar", 0);
    const q0 = Math.round((kolnar.end - 1.0) * FPS), q1 = thad - 2;
    const held = captions(W).filter((c) => c.text === PAUSE_Q);
    expect(held.length).toBe(1);
    expect(held[0].a).toBeLessThanOrEqual(q0);
    expect(held[0].b).toBe(q1);
    expect(q1 - q0).toBeGreaterThanOrEqual(FPS - 2);
    // every cue that starts inside the question shot is the question itself; the reveal waits for "storknar"
    for (const c of CUES) if (c.a > at(W, "hvað", 0) && c.a < thad) expect(c.id, c.id).toMatch(/^cool-(hover|q)/);
    const reveal = CUES.find((c) => c.id === "cool-snap")!;
    expect(reveal.a).toBeGreaterThanOrEqual(storknar - 3);
  });
});

describe("kafli01 shifted fixture (+1.0 s)", () => {
  const S = shift(W, 1.0);
  it("every word-anchored shot boundary, beat and flash moves by exactly +30 frames", () => {
    const A = buildStory(W), B = buildStory(S);
    expect(B.SHOTS.length).toBe(A.SHOTS.length);
    A.SHOTS.forEach((s, i) => {
      expect(B.SHOTS[i].a, `shot ${s.id} a`).toBe(i ? s.a + 30 : 0);
      expect(B.SHOTS[i].b, `shot ${s.id} b`).toBe(s.b + 30);
      if (s.fissureAt !== undefined) expect(B.SHOTS[i].fissureAt).toBe(s.fissureAt + 30);
    });
    expect(B.TOTAL).toBe(A.TOTAL + 30);
    expect(B.FLASHES).toEqual(A.FLASHES.map((f) => f + 30));
    for (const k of Object.keys(A.BEATS)) expect(B.BEATS[k].f, k).toBe(A.BEATS[k].f + 30);
  });
  it("every cue's a and b move by exactly +30 frames", () => {
    const A = buildCues(W), B = buildCues(S);
    expect(B.length).toBe(A.length);
    A.forEach((c, i) => {
      expect(B[i].id).toBe(c.id);
      expect(B[i].a, c.id).toBe(c.a + 30);
      expect(B[i].b, c.id).toBe(c.b + 30);
    });
    const ca = captions(W), cb = captions(S);
    expect(cb.map((c) => [c.text, c.a - 30, c.b - 30])).toEqual(ca.map((c) => [c.text, c.a, c.b]));
  });
});
