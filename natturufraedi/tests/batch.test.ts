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
  it("a key asked for with two shade lifts gives two materials, each its own lift (whichever came first never wins)", () => {
    const make = () => ({ color: "#808080" });
    const plain = kmat(key("09", "liftTest"), make), lifted = kmat(key("09", "liftTest"), make, 2.2);
    expect(lifted).not.toBe(plain);
    expect(lifted.customProgramCacheKey()).toBe("twoTone5_2.200");
    expect(plain.customProgramCacheKey()).toBe("twoTone5_1.000");
    expect(kmat(key("09", "liftTest"), make, 2.2)).toBe(lifted);
    expect(kmat(key("09", "liftTest"), make)).toBe(plain);
    expect(kmat(key("09", "liftTest"), make, 1)).toBe(plain);
  });
  it("a chapter is its two-digit number (Kafli 1 predates the helper and keeps its own k1: keys)", () => {
    expect(() => key("2", "x")).toThrow("chapter");
    expect(() => key("k02", "x")).toThrow("chapter");
  });
});
