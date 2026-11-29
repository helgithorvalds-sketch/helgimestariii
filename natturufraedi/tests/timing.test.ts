import { describe, it, expect } from "vitest";
import fixture from "./fixtures/geysir-chunks.json";
import geysirWords from "../src/kaflar/geysir/words.json";
import { GEYSIR_HL } from "../src/kaflar/geysir/Overlays";
import { captionChunks, captionSize, norm, wordAt } from "../src/shared/timing";
import PIPELINE from "../pipeline.json";

describe("timing", () => {
  it("captionChunks reproduces the Geysir chunks", () => {
    expect(captionChunks(geysirWords, GEYSIR_HL)).toEqual(fixture);
  });
  it("the last caption holds through the picture's tail (pipeline.json), as TOTAL does", () => {
    const ws = [0, 1].map((i) => ({ i, word: `orðið${i}.`, start: i * 0.5, end: i * 0.5 + 0.3 }));
    const c = captionChunks(ws, new Set());
    expect(c[c.length - 1].b).toBe(Math.round(0.8 * 30) + PIPELINE.tail);
  });
  it("chunks never overlap (words spaced at least a caption apart)", () => {
    const ws = [0, 1, 2, 3].map((i) => ({ i, word: `orðið${i}`, start: i * 0.5, end: i * 0.5 + 0.3 }));
    const c = captionChunks(ws, new Set());
    for (let k = 0; k < c.length - 1; k++) expect(c[k].b).toBeLessThanOrEqual(c[k + 1].a);
  });
  it("Geysir chunks overlap by at most 5 frames (the 6-frame minimum duration; Captions shows the first match)", () => {
    // The brief asks for strict non-overlap, but the unchanged Geysir algorithm (pinned by the fixture) breaks it
    // by up to 5 frames where a one-word chunk is stretched to its 6-frame minimum.
    const c = captionChunks(geysirWords, GEYSIR_HL);
    for (let k = 0; k < c.length - 1; k++) expect(c[k].b - c[k + 1].a).toBeLessThanOrEqual(5);
  });
  it("noOverlap (opt-in) clamps each chunk's b to the next chunk's a and changes nothing else", () => {
    const d = captionChunks(geysirWords, GEYSIR_HL), c = captionChunks(geysirWords, GEYSIR_HL, 30, { noOverlap: true });
    expect(captionChunks(geysirWords, GEYSIR_HL, 30, {})).toEqual(d); // empty options = the Geysir default
    expect(c.length).toBe(d.length);
    expect(d.some((x, k) => k < d.length - 1 && x.b > d[k + 1].a)).toBe(true); // the default does overlap somewhere
    c.forEach((x, k) => {
      expect({ ...x, b: 0 }).toEqual({ ...d[k], b: 0 });
      expect(x.b).toBe(k < c.length - 1 ? Math.min(d[k].b, d[k + 1].a) : d[k].b);
      if (k < c.length - 1) expect(x.b).toBeLessThanOrEqual(c[k + 1].a);
    });
  });
  it("hlIdx (opt-in) highlights a chunk by word index, not by text", () => {
    const ws = ["hraun", "er", "ekki", "eldur,", "þið", "ekki", "bara."].map((word, i) => ({ i, word, start: i * 0.6, end: i * 0.6 + 0.4 }));
    const c = captionChunks(ws, new Set(), 30, { hlIdx: new Set([2]) });
    expect(c.map((x) => [x.text, x.hl])).toEqual([["hraun", false], ["er ekki", true], ["eldur", false], ["þið ekki", false], ["bara", false]]);
  });
  it("norm strips punctuation and lowercases", () => {
    expect(norm("Þrýstingurinn,")).toBe("þrýstingurinn");
  });
  it("captionSize follows the Geysir rule and fits 1000px", () => {
    expect(captionSize("EN")).toBe(112);
    expect(captionSize("JARÐSKORPUFLEKARNIR") * 0.62 * 19).toBeLessThanOrEqual(1000);
  });
  it("wordAt finds by normalised text", () => {
    expect(wordAt(geysirWords, "BÚMM").word.startsWith("BÚMM")).toBe(true);
    expect(() => wordAt(geysirWords, "xyz")).toThrow("word not found: xyz#0");
  });
});
