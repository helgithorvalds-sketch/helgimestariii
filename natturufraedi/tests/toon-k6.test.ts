// Opt-in work clothes in shared/look/toon.ts (Task 6.1, Kafli 6's scientists on the drill site): a hard hat
// (Outfit hat "hardhat", in `cap`) and a high-visibility vest over the jacket (Outfit `vest`: [vest colour, reflective
// band colour]). Both draw nothing new when unset: an outfit without them paints exactly the calls it always did
// (tools/regress.sh and the Kafli 2-5 cmp prove the finished and built films).
import { describe, it, expect } from "vitest";
import { bodyFront, Pen, type Outfit } from "../src/shared/look/toon";
import { recordCanvas } from "./helpers/canvas";

const WORKER: Outfit = { jacket: "#2f3a52", pants: "#3a3f4a", boots: "#2b2a30", hat: "cap", cap: "#3a3a40", noButtons: true, skin: "#f5c9a0" };
const paint = (o: Outfit) => {
  const rec = recordCanvas();
  try {
    const p = new Pen(document.createElement("canvas").getContext("2d")!);
    bodyFront(p, o, { mode: "stand", seed: 7, expr: "stern" });
    return rec.log;
  } finally { rec.restore(); }
};
const uses = (log: { style: string }[], col: string) => log.filter((l) => l.style.toLowerCase().includes(col.toLowerCase())).length;

describe("hard hat (hat \"hardhat\")", () => {
  it("paints a hard hat in its colour (its brim and its ridge in flat colour, unlike a cap of the same colour)", () => {
    const cap = paint({ ...WORKER, cap: "#f2f2ee" }), hard = paint({ ...WORKER, hat: "hardhat", cap: "#f2f2ee" });
    expect(uses(hard, "#f2f2ee")).toBeGreaterThanOrEqual(uses(cap, "#f2f2ee") + 2);
    expect(hard).not.toEqual(cap);
  });
});

describe("high-visibility vest (Outfit vest)", () => {
  it("paints the vest's colour and its reflective bands over the jacket only when asked", () => {
    const plain = paint(WORKER), vest = paint({ ...WORKER, vest: ["#d8f03a", "#e6e9ee"] });
    expect(uses(plain, "#d8f03a")).toBe(0); expect(uses(plain, "#e6e9ee")).toBe(0);
    expect(uses(vest, "#d8f03a")).toBeGreaterThan(0);
    expect(uses(vest, "#e6e9ee")).toBeGreaterThanOrEqual(2); // two bands round the body (and the braces)
    expect(vest.length).toBeGreaterThan(plain.length);
  });
  it("an outfit without the new fields paints exactly the same calls as before (the fields are inert when unset)", () => {
    expect(paint({ ...WORKER, vest: undefined })).toEqual(paint(WORKER));
  });
});
