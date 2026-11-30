// Task 6.1's shared moves (on first reuse, never copied): the magician's sparkle, from Kafli 4's fx.ts to
// shared/look/fx.ts (Kafli 6's glint off the pump's crystal crust). Kafli 4 re-exports the very same function, so its
// pixels cannot change (and its kitchen stills are cmp-identical).
import { describe, it, expect } from "vitest";
import * as shared from "../src/shared/look/fx";
import * as k04 from "../src/kaflar/kafli04/fx";

describe("fxSparkle moved to shared/look/fx.ts", () => {
  it("Kafli 4's fxSparkle is the shared one (a re-export, not a copy)", () => {
    expect(typeof shared.fxSparkle).toBe("function");
    expect(k04.fxSparkle).toBe(shared.fxSparkle);
  });
});

describe("plume and inkPx moved to shared/look/fx-world.ts (fix round 1, review I2)", () => {
  it("Kafli 1's plume and inkPx are the shared ones (re-exports, not copies)", async () => {
    (await import("./helpers/canvas")).fakeCanvas();
    const fw = await import("../src/shared/look/fx-world");
    const k01 = await import("../src/kaflar/kafli01/cast");
    expect(typeof fw.plume).toBe("function"); expect(typeof fw.inkPx).toBe("function");
    expect(k01.plume).toBe(fw.plume); expect(k01.inkPx).toBe(fw.inkPx);
  });
  it("inkPx keeps one outline weight on screen: the same card at twice the distance gets twice the canvas width", async () => {
    const { inkPx } = await import("../src/shared/look/fx-world");
    const THREE = await import("three");
    const c = { cam: { pos: new THREE.Vector3(0, 0, 0) }, kpx: 1920 / (2 * Math.tan((44 * Math.PI) / 360)) };
    const near = inkPx(c, 0, 0, -400, 40, 256), far = inkPx(c, 0, 0, -800, 40, 256); // (clear of its 1.5 / 18 px clamps)
    expect(near).toBeGreaterThan(1.5); expect(far).toBeLessThan(18);
    expect(far / near).toBeCloseTo(2, 1);
  });
});
