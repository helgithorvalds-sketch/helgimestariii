// Code Kafli 4 reuses moves to src/shared/ on its first reuse (Task 4.1), never copied: Kafli 1's steam and smoke
// drawings (shared/look/fx-world.ts; kafli01/fx.ts re-exports them, so Kafli 1 draws the very same functions), the
// house kit's chimney (shared/kit/houses.ts chimneyAt: where a house's chimney top is, which the kit itself builds
// from and Kafli 4's coal smoke rises from) and the bike helmet (an opt-in hat in shared/look/toon.ts).
import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { fakeCanvas, recordCanvas } from "./helpers/canvas";

describe("steam and smoke drawings moved to shared/look/fx-world.ts", () => {
  it("Kafli 1's fx.ts re-exports the shared functions themselves (one copy)", async () => {
    const k1 = await import("../src/kaflar/kafli01/fx");
    const sh = await import("../src/shared/look/fx-world");
    for (const n of ["fxPuff", "steamBillows", "fxSteamCol", "wispLayers", "fxSteamWisp"] as const) {
      expect(typeof sh[n], n).toBe("function");
      expect(k1[n], n).toBe(sh[n]);
    }
  });
});

describe("houses chimneyAt (shared/kit/houses.ts)", () => {
  it("the chimney's top stands over the roof's ridge, inside the house's footprint, and the kit builds its chimney there", async () => {
    fakeCanvas();
    const { chimneyAt, barujarnshus } = await import("../src/shared/kit/houses");
    for (const seed of [3, 17, 40]) {
      const o = { w: 9, d: 8, h: 3.5, wall: "#c94a2c", roof: "#b33a2e", seed };
      const c = chimneyAt(o);
      expect(Math.abs(c[0])).toBeLessThan(o.w / 2); expect(Math.abs(c[2])).toBeLessThan(o.d / 2);
      expect(c[1]).toBeGreaterThan(o.h + 0.5 * (o.d / 2));
      // the highest point of the built house is the chimney's cap, just over c
      const box = new THREE.Box3().setFromObject(barujarnshus(o));
      expect(box.max.y).toBeCloseTo(c[1] + 0.12, 4);
    }
  });
});

describe("the bike helmet (toon.ts hat \"helmet\", opt-in)", () => {
  it("draws a helmet (paints, no throw) over the braids", async () => {
    const { bodyFront, Pen } = await import("../src/shared/look/toon");
    const { SOLEY, SEEDS } = await import("../src/shared/cast/recurring");
    const rec = recordCanvas();
    try {
      const p = new Pen(document.createElement("canvas").getContext("2d")!);
      bodyFront(p, { ...SOLEY, hat: "helmet", cap: "#e9b949" }, { mode: "stand", seed: SEEDS.soley, expr: "grin" });
      const n = rec.log.length;
      rec.log.length = 0;
      bodyFront(p, { ...SOLEY, hat: "beanie", cap: "#e9b949" }, { mode: "stand", seed: SEEDS.soley, expr: "grin" });
      expect(n).toBeGreaterThan(20);
      expect(n).not.toBe(rec.log.length); // a hat of its own, not a beanie
    } finally { rec.restore(); }
  });
});
