// The story-test helpers every chapter uses (tests/helpers/chapter.ts) fail when they should: a slam's sub line or a
// field caption too wide for 1000 px, exceptions outside Kafli 1, overlapping captions, and a missing or changed
// anchor snapshot.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import geysirWords from "../src/kaflar/geysir/words.json";
import { GEYSIR_HL } from "../src/kaflar/geysir/Overlays";
import { captionChunks, type Word } from "../src/shared/timing";
import { anchors, captionDefaults, shotsOf } from "../src/shared/timeline";
import { anchorsMatchSnapshot, captionsFit, captionsNeverOverlap, maxTotal } from "./helpers/chapter";
import PIPELINE from "../pipeline.json";

describe("captionsFit", () => {
  it("measures a slam's sub line at its own size (subSize, else size x 0.28) with 0.12 em spacing", () => {
    const slam = { text: "12 ÁRA", size: 240, sub: "KYNÞROSKASKEIÐIÐ BYRJAR" }; // 23 x 67.2 px x 0.74 = 1144 px
    expect(() => captionsFit("Kafli09", [], [slam])).toThrow("KYNÞROSKASKEIÐIÐ BYRJAR");
    captionsFit("Kafli09", [], [{ ...slam, subSize: 50 }]); // 851 px
  });
  it("measures a slam with its letter spacing", () => {
    captionsFit("Kafli04", [], [{ text: "ABCDEFGHIJ", size: 150 }]); // 930 px
    expect(() => captionsFit("Kafli04", [], [{ text: "ABCDEFGHIJ", size: 150, letterSpacing: 0.1 }])).toThrow("ABCDEFGHIJ"); // 1080 px
  });
  it("measures a field caption at its x1.15 size", () => {
    const q = "AF HVERJU GERIST ÞAÐ?"; // 21 characters: 76 px as a caption (1009 x 0.97), 87 px on its field
    captionsFit("Kafli03", [{ text: q }], []);
    expect(() => captionsFit("Kafli03", [{ text: q, field: true }], [])).toThrow(q);
  });
  it("only Kafli 1 may list exceptions (Ruling 2)", () => {
    const wide = { text: "OF LÖNG FYRIRSÖGN Á SKJÁ", size: 200 };
    expect(() => captionsFit("Kafli02", [], [wide], [wide.text])).toThrow("Kafli01");
    captionsFit("Kafli01", [], [wide], [wide.text]);
  });
});

describe("captionsNeverOverlap", () => {
  it("fails for chunks built without captionDefaults (the Geysir words overlap by up to 5 frames), passes with it", () => {
    expect(() => captionsNeverOverlap(captionChunks(geysirWords, GEYSIR_HL))).toThrow("overlap");
    captionsNeverOverlap(captionChunks(geysirWords, GEYSIR_HL, 30, { ...captionDefaults }));
  });
});

describe("anchorsMatchSnapshot", () => {
  const W: Word[] = ["Halló", "heimur", "halló", "aftur."].map((word, i) => ({ i, word, start: 0.5 + i * 0.6, end: 0.9 + i * 0.6 }));
  const { A, TOTAL } = anchors(W);
  const SHOTS = shotsOf([{ scene: "a" }, { scene: "b", at: ["halló", 1] as [string, number] }], A, TOTAL);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "anchors-"));
  afterEach(() => { vi.unstubAllEnvs(); });

  it("a missing snapshot fails and writes nothing", () => {
    const file = path.join(dir, "missing.json");
    expect(() => anchorsMatchSnapshot(file, SHOTS, [], W)).toThrow("UPDATE_SNAPSHOTS=1");
    expect(fs.existsSync(file)).toBe(false);
  });
  it("with UPDATE_SNAPSHOTS=1 it writes the snapshot and still fails, asking for a commit; then it passes", () => {
    const file = path.join(dir, "new.json");
    vi.stubEnv("UPDATE_SNAPSHOTS", "1");
    expect(() => anchorsMatchSnapshot(file, SHOTS, [], W)).toThrow("commit");
    expect(fs.readFileSync(file, "utf8")).toBe('[\n ["shot:2","halló#1",2,"aftur."]\n]\n');
    anchorsMatchSnapshot(file, SHOTS, [], W); // nothing to write: passes
    vi.unstubAllEnvs();
    anchorsMatchSnapshot(file, SHOTS, [], W);
  });
  it("a re-targeted anchor fails against the snapshot", () => {
    const file = path.join(dir, "changed.json");
    fs.writeFileSync(file, '[\n ["shot:2","halló#1",0,"heimur"]\n]\n');
    expect(() => anchorsMatchSnapshot(file, SHOTS, [], W)).toThrow();
  });
});

describe("maxTotal", () => {
  it("is each chapter's longest TOTAL: 3000 (about 100 s) for 05, 07 and 09 (pipeline.json maxTotalBy, Ruling 29), else 2700", () => {
    const every = Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, "0"));
    expect(Object.fromEntries(every.map((nn) => [nn, maxTotal(nn)])))
      .toEqual(Object.fromEntries(every.map((nn) => [nn, ["05", "07", "09"].includes(nn) ? 3000 : 2700])));
    expect(PIPELINE.maxTotal).toBe(2700);
  });
});
