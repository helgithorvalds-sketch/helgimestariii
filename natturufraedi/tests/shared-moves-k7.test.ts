// Task 7.1's shared moves (on first reuse, never copied; each a pure move, Kafli 1's pixels byte-identical by
// tools/regress.sh and by cmp of its living-room stills):
//  - Amma's living room, from Kafli 1's build.ts (and its spots from geo.ts, the hug spot from stofa.ts) to the shared
//    set shared/sets/stofa.ts (its layout in stofa-geo.ts, its painted window view in stofa-paint.ts).
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";

beforeAll(() => fakeCanvas());

describe("stofa moved to shared/sets/stofa.ts", () => {
  it("Kafli 1's spots in the room are the very numbers they were (the shared set's spots, placed at STOFA)", async () => {
    const g = await import("../src/kaflar/kafli01/geo");
    expect(g.STOFA).toEqual([0, 0, 4000]);
    expect(g.SOLEY_SPOT).toEqual([0 - 0.6, 0, 4000 + 0.78]);
    expect(g.KARI_SPOT).toEqual([0 + 0.6, 0, 4000 + 0.88]);
    expect(g.AMMA_SOFA).toEqual([0, 0 + 0.42 - 0.095, 4000 + 1.27]);
    expect(g.PHOTO).toEqual([0, 0 + 0.98, 4000 + 1.52]);
    expect(g.HUG_SPOT).toEqual([0 + -0.56, 0 + 0, 4000 + 1.34]);
  });
  it("Kafli 1's fxWindowView is the shared one (a re-export, not a copy)", async () => {
    const k1 = await import("../src/kaflar/kafli01/fx"), sh = await import("../src/shared/sets/stofa-paint");
    expect(typeof sh.fxWindowView).toBe("function");
    expect(k1.fxWindowView).toBe(sh.fxWindowView);
  });
  it("the room is built at the set's origin, the same every time; its window's view is named", async () => {
    const { buildStofa, STOFA_ROOM } = await import("../src/shared/sets/stofa");
    const a = buildStofa(), b = buildStofa();
    expect(digest(a)).toEqual(digest(b));
    expect(a.position.toArray()).toEqual([0, 0, 0]);
    const box = new THREE.Box3().setFromObject(a);
    expect(box.min.x).toBeCloseTo(STOFA_ROOM.x0 - 0.2, 6); expect(box.min.z).toBeLessThan(STOFA_ROOM.z0);
    expect(a.getObjectByName("view")).toBeDefined();
  });
});
