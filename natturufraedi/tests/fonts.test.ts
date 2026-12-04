// The embedded fonts (src/fonts-data.ts) cover the signs the boards and slams write (review Minor 8): -> ~= superscript
// 2 and 3, the degree sign, subscript 2 and 4, in the display face (Plus Jakarta Sans: captions, slams, tags) and in
// Inter (slam subs), so none of them falls back to another face. GlyphTest shows them on a still.
import { describe, it, expect } from "vitest";
import { FONT_FACES } from "../src/fonts-data";

const covers = (range: string, cp: number) => range.split(",").some((r) => {
  const [a, b] = r.trim().replace(/^U\+/, "").split("-").map((h) => parseInt(h, 16));
  return cp >= a && cp <= (b ?? a);
});
const SIGNS = ["→", "≈", "²", "³", "°", "₂", "₄", "×"];

describe("embedded fonts", () => {
  for (const family of ["Plus Jakarta Sans", "Inter"]) {
    it(`${family}: every sign is in one of its faces' subsets`, () => {
      const faces = FONT_FACES.filter((f) => f.family === family && f.style === "normal");
      expect(SIGNS.filter((s) => !faces.some((f) => covers(f.unicodeRange, s.codePointAt(0)!)))).toEqual([]);
    });
  }
  it("every face is woff2 data, variable in weight", () => {
    for (const f of FONT_FACES) {
      expect(f.data.startsWith("data:font/woff2;base64,d09GMg"), `${f.family} ${f.unicodeRange}`).toBe(true); // "wOF2"
      expect(f.weight).toMatch(/^\d00 800$/);
    }
  });
});
