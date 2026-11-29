// Material and texture cache keys are per chapter (review Minor 9): the caches are page-wide, so in Remotion Studio a
// key copied into a new chapter would hand it the other chapter's material. key("02", name) is "k02:name".
import { describe, it, expect } from "vitest";
import { key, kmat } from "../src/shared/kit/batch";

describe("cache keys", () => {
  it("key prefixes a name with its chapter, kNN:", () => {
    expect(key("02", "grass")).toBe("k02:grass");
    expect(key("10", "sky")).toBe("k10:sky");
  });
  it("the same name in two chapters gives two materials", () => {
    const a = kmat(key("02", "wall"), () => ({ color: "#ff0000" })), b = kmat(key("03", "wall"), () => ({ color: "#00ff00" }));
    expect(a).not.toBe(b);
    expect(kmat(key("02", "wall"), () => ({ color: "#0000ff" }))).toBe(a);
  });
  it("a chapter is its two-digit number (Kafli 1 predates the helper and keeps its own k1: keys)", () => {
    expect(() => key("2", "x")).toThrow("chapter");
    expect(() => key("k02", "x")).toThrow("chapter");
  });
});
