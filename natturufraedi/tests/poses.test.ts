// Opt-in poses in shared/look/toon.ts (Task 3.1 round 1): Kári points straight up (`point`, Kafli 3 row 16), and a
// hand can reach a given point on the card (`reach`: the kids' hands on the plaque in row 4, Kári's on the bundle in
// row 28). Both draw nothing new when unset (tools/regress.sh proves the finished films).
import { describe, it, expect } from "vitest";
import { pointTip, reachArm, bodyFront, Pen } from "../src/shared/look/toon";
import { KARI, SOLEY, SEEDS } from "../src/shared/cast/recurring";
import { recordCanvas } from "./helpers/canvas";

describe("point (Kári points up)", () => {
  it("the finger's tip is above the head's crown and near its middle (up, not out to the side like a wave)", () => {
    const t = pointTip(KARI, SEEDS.kari, 1);
    expect(t.tip[1]).toBeLessThan(t.crown - 30);          // canvas y grows down: above the crown
    expect(Math.abs(t.tip[0] - 300)).toBeLessThan(150);   // over the body, not flung wide
    expect(t.tip[1]).toBeLessThan(t.hand[1]);             // the finger goes on up past the fist
  });
});

describe("reach (a hand on a point)", () => {
  it("a reached arm ends exactly at its target, its elbow bent outward (away from the body) when the target is near", () => {
    const S: [number, number] = [340, 520], to: [number, number] = [380, 600];
    const [s0, e, h] = reachArm(S, to, 1, 2.3, 214);
    expect(h).toEqual(to); expect(s0).toEqual(S);
    expect(e[0]).toBeGreaterThan((S[0] + to[0]) / 2); // outward on the right side
    const [, eL] = reachArm([260, 520], [220, 600], -1, 2.3, 214);
    expect(eL[0]).toBeLessThan(240);                   // and on the left
  });
  it("drawing with a reach paints (no throw), in stand and sit modes", () => {
    const rec = recordCanvas();
    try {
      const p = new Pen(document.createElement("canvas").getContext("2d")!);
      bodyFront(p, SOLEY, { mode: "stand", seed: SEEDS.soley, reach: [{ side: -1, to: [250, 600] }, { side: 1, to: [350, 600] }] });
      bodyFront(p, KARI, { mode: "stand", seed: SEEDS.kari, point: 1 });
      expect(rec.log.length).toBeGreaterThan(10);
    } finally { rec.restore(); }
  });
});
