// The daylight pack's opt-in checks for a chapter (Task 0.3; moved here from tests/daylight.test.ts so chapters 4-10
// call it from their own world test instead of copying it): every outdoor sunlit shot takes a DAYLIGHT preset, has
// depth of field on a subject (aerials a tilt-shift of about 6), aerials over flat land take a low key from the side,
// and the world's haze is full only at the horizon (weather and indoor sets excepted).
import { describe, it, expect } from "vitest";
import { DAYLIGHT, type Light } from "../../src/shared/look/lights";
import { fakeCanvas } from "./canvas";

export type DaylightShot = { id: number; a: number; b: number; light: Light; scene: string; set?: string; row?: number };
/** what a chapter hands the checks: its sampler (or timeline), its world's haze tables, and which shots are indoors,
 *  weather (their haze is the weather's own), aerial (by Skotlisti row) or exempt from the daylight presets */
export type DaylightChapter = {
  nn: string;
  story: () => Promise<{ SHOTS: DaylightShot[]; dofAt: (f: number) => { cInf: number; focus?: unknown }; keyOf: (s: never) => { az: number; el: number } }>;
  world: () => Promise<{ FOG: Record<string, [number, number]>; CLIP: Record<string, [number, number]>; HORIZON: number; WEATHER: readonly string[]; INDOOR: readonly string[] }>;
  indoor: (s: DaylightShot) => boolean;
  aerial: number[];
  /** outdoor shots that keep a light of their own (e.g. Kafli 2's overcast winter yard) */
  exempt?: (s: DaylightShot) => boolean;
};

/** registers the daylight opt-in checks for one chapter */
export function describeDaylightChapter(c: DaylightChapter) {
  describe(`Kafli ${c.nn} opts into the daylight pack`, () => {
    it("every outdoor sunlit shot takes a daylight preset", async () => {
      const { SHOTS } = await c.story();
      for (const s of SHOTS) {
        if (c.indoor(s) || c.exempt?.(s)) continue;
        expect(DAYLIGHT, `Kafli ${c.nn} shot ${s.id} (row ${s.row})`).toContain(s.light);
      }
    });
    it("outdoor shots have depth of field, cInf 6-10 with a focus; aerials about 6", async () => {
      const { SHOTS, dofAt } = await c.story();
      for (const s of SHOTS) {
        if (c.indoor(s)) continue;
        for (const f of [s.a, Math.floor((s.a + s.b) / 2), s.b - 1]) {
          const d = dofAt(f), tag = `Kafli ${c.nn} shot ${s.id} (row ${s.row}) frame ${f}`;
          expect(d.focus, tag).toBeDefined();
          if (c.aerial.includes(s.row!)) { expect(d.cInf, tag).toBeGreaterThanOrEqual(5.5); expect(d.cInf, tag).toBeLessThanOrEqual(6.5); }
          else { expect(d.cInf, tag).toBeGreaterThanOrEqual(6); expect(d.cInf, tag).toBeLessThanOrEqual(10); }
        }
      }
    });
    it("aerials over flat land take a low key (el 14-18) from the side (|az| 100-130)", async () => {
      const { SHOTS, keyOf } = await c.story();
      for (const s of SHOTS.filter((x) => c.aerial.includes(x.row!))) {
        const k = keyOf(s as never), tag = `Kafli ${c.nn} row ${s.row}`;
        expect(k.el, tag).toBeGreaterThanOrEqual(14); expect(k.el, tag).toBeLessThanOrEqual(18);
        expect(Math.abs(k.az), tag).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), tag).toBeLessThanOrEqual(130);
      }
    });
    it("haze rule: full fog only at the horizon (fog far >= the farthest land the set draws), except weather and indoors", async () => {
      fakeCanvas();
      const W = await c.world();
      for (const [set, [, far]] of Object.entries(W.FOG)) {
        if (W.WEATHER.includes(set) || W.INDOOR.includes(set)) continue;
        expect(far, `Kafli ${c.nn} ${set}`).toBeGreaterThanOrEqual(Math.min(W.HORIZON, W.CLIP[set][1]));
      }
    });
  });
}
