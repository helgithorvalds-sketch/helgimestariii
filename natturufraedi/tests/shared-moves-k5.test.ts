// Code Kafli 5 reuses moves to src/shared/ on its first reuse (Task 5.1), never copied: Kafli 1's star field (now
// shared/look/rig.ts starField, which Kafli 1's world calls: the same 900 stars) and its moon drawing (shared/look/fx.ts
// fxMoon; kafli01/fx.ts re-exports it), and Kafli 4's face anchors on a teen card (shared/cast/cards.ts facePts; Kafli
// 4's cast imports it). Kafli 1's pixels are proven by tools/regress.sh, Kafli 4's by cmp of its stills.
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";

beforeAll(() => fakeCanvas());

describe("the star field (shared/look/rig.ts starField)", () => {
  it("Kafli 1's sky: 900 stars on a 3000 m sphere above 7 degrees, unfogged, never inked, drawn just after the sky dome", async () => {
    const { starField } = await import("../src/shared/look/rig");
    const { NOINK } = await import("../src/shared/look/ink");
    const s = starField();
    const p = s.geometry.attributes.position as THREE.BufferAttribute;
    expect(p.count).toBe(900);
    for (let i = 0; i < p.count; i += 37) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i);
      expect(v.length()).toBeCloseTo(3000, 2); expect(v.y / 3000).toBeGreaterThanOrEqual(0.12 - 1e-9);
    }
    // the first star as Kafli 1 always placed it
    const a = Math.sin(0 * 12.9898) * 43758.5453, b = Math.sin(0 * 78.233) * 12345.678, az = (a - Math.floor(a)) * Math.PI * 2, el = Math.asin(0.12 + 0.88 * (b - Math.floor(b)));
    expect(p.getX(0)).toBeCloseTo(Math.cos(el) * Math.cos(az) * 3000, 3); expect(p.getY(0)).toBeCloseTo(Math.sin(el) * 3000, 3);
    expect(s.frustumCulled).toBe(false); expect(s.layers.mask).toBe(1 << NOINK); expect(s.renderOrder).toBe(-0.5);
    expect((s.material as THREE.PointsMaterial).fog).toBe(false);
  });
});

describe("the moon drawing (shared/look/fx.ts fxMoon)", () => {
  it("Kafli 1's fx.ts re-exports the shared function itself (one copy)", async () => {
    const k1 = await import("../src/kaflar/kafli01/fx");
    const sh = await import("../src/shared/look/fx");
    expect(typeof sh.fxMoon).toBe("function");
    expect(k1.fxMoon).toBe(sh.fxMoon);
  });
});

describe("face anchors on a teen card (shared/cast/cards.ts facePts)", () => {
  it("standing: the nose and mouth sit inside the head, under its middle; the shoulders either side of it", async () => {
    const { facePts } = await import("../src/shared/cast/cards");
    const P = facePts(21, 0);
    expect(P.nose[1]).toBeGreaterThan(P.hc); expect(P.mouth[1]).toBeGreaterThan(P.nose[1]);
    expect(P.shoulder(-1)[0]).toBeLessThan(300); expect(P.shoulder(1)[0]).toBeGreaterThan(300);
    // the crown is above the head's middle by its half-height; sitting, the whole head is lower on the card
    expect(P.crown).toBeLessThan(P.hc);
    const S = facePts(21, 0, "sit");
    expect(S.hc).toBeGreaterThan(P.hc + 50);
  });
});
