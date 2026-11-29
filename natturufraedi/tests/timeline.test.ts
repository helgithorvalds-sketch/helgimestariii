// The word-timing lookups (src/shared/timing.ts: frameOf, wordAt, captionSize) and the timeline scaffolding every
// chapter's story.ts builds on (src/shared/timeline.ts): word anchors, rows -> contiguous shots, the frame lookups
// (shot, layers, lens), the chapter caption default and the anchor snapshot.
import { describe, it, expect } from "vitest";
import geysirWords from "../src/kaflar/geysir/words.json";
import { GEYSIR_HL } from "../src/kaflar/geysir/Overlays";
import { captionChunks, captionSize, frameOf, wordAt, type Word } from "../src/shared/timing";
import { anchors, anchorSnapshot, captionDefaults, CUT, lookups, shotsOf, TAIL, type Dof } from "../src/shared/timeline";
import PIPELINE from "../pipeline.json";

// six words, 0.6 s apart: onsets at frames 15, 33, 51, 69, 87, 105; the last ends at 3.9 s (frame 117)
const W: Word[] = ["Halló", "heimur,", "halló", "aftur.", "Bless", "heimur."].map((word, i) => ({ i, word, start: 0.5 + i * 0.6, end: 0.9 + i * 0.6 }));

describe("timing: frameOf, wordAt, captionSize", () => {
  it("frameOf rounds a word's onset to the nearest frame, at 30 fps or the given rate", () => {
    const w = (start: number) => ({ i: 0, word: "x", start, end: start + 0.2 });
    expect(frameOf(w(1.016))).toBe(30); // 30.48
    expect(frameOf(w(1.017))).toBe(31); // 30.51
    expect(frameOf(w(0))).toBe(0);
    expect(frameOf(w(1.02), 25)).toBe(26); // 25.5 rounds up
  });
  it("wordAt finds the nth occurrence (nth > 0) by normalised text, and names a missing one", () => {
    expect(wordAt(W, "heimur", 0).i).toBe(1);
    expect(wordAt(W, "heimur", 1).i).toBe(5); // "heimur." : punctuation stripped
    expect(wordAt(W, "HALLÓ", 1).i).toBe(2); // case folded
    expect(() => wordAt(W, "heimur", 2)).toThrow("word not found: heimur#2");
  });
  it("captionSize steps 112 / 98 / 86 at 10 and 14 characters, then shrinks so every length fits 1000 px", () => {
    const t = (n: number) => "Ð".repeat(n);
    expect([1, 9, 10, 13, 14, 18].map((n) => captionSize(t(n)))).toEqual([112, 112, 98, 98, 86, 86]);
    expect(captionSize(t(19))).toBe(84); // floor(1000 / (0.62 * 19)): the cap takes over from the step rule
    for (let n = 1; n <= 40; n++) expect(captionSize(t(n)) * 0.62 * n, `${n} characters`).toBeLessThanOrEqual(1000);
  });
});

describe("timeline: anchors and shots", () => {
  it("A is a word's onset frame minus the lead (CUT = 2 by default), beat names it, TOTAL is the last end + TAIL", () => {
    const { A, beat, TOTAL } = anchors(W);
    expect(CUT).toBe(2);
    expect(TAIL).toBe(PIPELINE.tail);
    expect(A("heimur", 1)).toBe(105 - 2);
    expect(A("halló", 1, 0)).toBe(51);
    expect(beat("aftur")).toEqual({ word: "aftur", nth: 0, lead: 2, f: 67 });
    expect(TOTAL).toBe(117 + PIPELINE.tail);
  });
  it("rows become contiguous shots 1..n: each cuts on its word, the first at 0, the last ends at TOTAL", () => {
    const { A, TOTAL } = anchors(W);
    const rows: { scene: string; at?: [string, number] }[] = [{ scene: "a" }, { scene: "b", at: ["halló", 1] }, { scene: "c", at: ["bless", 0] }];
    const S = shotsOf(rows, A, TOTAL);
    expect(S).toEqual([
      { scene: "a", id: 1, a: 0, b: 49 },
      { scene: "b", id: 2, a: 49, b: 85, anchor: { word: "halló", nth: 1, lead: 2 } },
      { scene: "c", id: 3, a: 85, b: TOTAL, anchor: { word: "bless", nth: 0, lead: 2 } },
    ]);
  });
});

describe("timeline: frame lookups", () => {
  const SHOTS = [{ id: 1, a: 0, b: 30 }, { id: 2, a: 30, b: 60 }, { id: 3, a: 60, b: 90 }];
  const focus = (): [number, number, number] => [1, 2, 3];
  const DOF: Dof[] = [{ f: 0, cInf: 0 }, { f: 30, cInf: 10, focus }, { f: 60, dur: 10, cInf: 4 }];
  const { shotAt, layersAt, dofAt } = lookups({ SHOTS, XFADE: { 3: 8 }, DOF });
  it("shotAt: the shot under f (a boundary frame belongs to the next shot; past the end, the last)", () => {
    expect([0, 29, 30, 59, 60, 89, 200].map((f) => shotAt(f).id)).toEqual([1, 1, 2, 2, 3, 3, 3]);
  });
  it("layersAt: one layer, but two across a crossfade of x frames centred on the cut, the new one fading in", () => {
    expect(layersAt(40)).toEqual([{ id: 2, alpha: 1 }]);
    expect(layersAt(55)).toEqual([{ id: 2, alpha: 1 }]);
    expect(layersAt(56)).toEqual([{ id: 2, alpha: 1 }, { id: 3, alpha: 1 / 9 }]);
    expect(layersAt(63)).toEqual([{ id: 2, alpha: 1 }, { id: 3, alpha: 8 / 9 }]);
    expect(layersAt(64)).toEqual([{ id: 3, alpha: 1 }]);
    expect(layersAt(30)).toEqual([{ id: 2, alpha: 1 }]); // a hard cut
  });
  it("dofAt: the lens steps at each key, or glides from the previous one over dur frames", () => {
    expect(dofAt(10)).toEqual({ cInf: 0, focus: undefined });
    expect(dofAt(30)).toEqual({ cInf: 10, focus });
    expect(dofAt(65)).toEqual({ cInf: 7, focus: undefined }); // halfway from 10 to 4
    expect(dofAt(75).cInf).toBe(4);
  });
});

describe("timeline: chapter captions", () => {
  it("captionDefaults is noOverlap: the Geysir words, which overlap by default, never overlap with it", () => {
    expect(captionDefaults).toEqual({ noOverlap: true });
    const d = captionChunks(geysirWords, GEYSIR_HL), c = captionChunks(geysirWords, GEYSIR_HL, 30, { ...captionDefaults });
    expect(d.some((x, k) => k < d.length - 1 && x.b > d[k + 1].a)).toBe(true);
    c.forEach((x, k) => { if (k < c.length - 1) expect(x.b).toBeLessThanOrEqual(c[k + 1].a); });
  });
});

describe("timeline: anchorSnapshot", () => {
  const { A, beat, TOTAL } = anchors(W);
  const SHOTS = shotsOf([{ scene: "a" }, { scene: "b", at: ["halló", 1] as [string, number] }], A, TOTAL);
  const CUES = [{ id: "slam", word: "heimur", nth: 1, until: { word: "heimur", nth: 1 } }, { id: "badge", word: "aftur", nth: 0 }];
  // shots, cue starts and ends, the extra (caption-level) anchors under their own names, then the beats
  it("resolves every anchor: [id, word#nth, its Word.i, the word after it]", () => {
    expect(anchorSnapshot(SHOTS, CUES, W, { beats: { hi: beat("halló") }, extra: { "caption:pause": ["bless", 0] } })).toEqual([
      ["shot:2", "halló#1", 2, "aftur."],
      ["cue:slam", "heimur#1", 5, null],
      ["cue:slam/b", "heimur#1", 5, null],
      ["cue:badge", "aftur#0", 3, "Bless"],
      ["caption:pause", "bless#0", 4, "heimur."],
      ["beat:hi", "halló#0", 0, "heimur,"],
    ]);
  });
  it("catches a re-targeted anchor: a word added before it moves the occurrence the same ref resolves to", () => {
    const edited = [{ i: 0, word: "halló", start: 0.1, end: 0.3 }, ...W.map((w) => ({ ...w, i: w.i + 1 }))];
    const { A: A2, TOTAL: T2 } = anchors(edited);
    const S2 = shotsOf([{ scene: "a" }, { scene: "b", at: ["halló", 1] as [string, number] }], A2, T2);
    expect(anchorSnapshot(S2, [], edited)).toEqual([["shot:2", "halló#1", 1, "heimur,"]]);
    expect(anchorSnapshot(S2, [], edited)).not.toEqual(anchorSnapshot(SHOTS, [], W));
  });
});
