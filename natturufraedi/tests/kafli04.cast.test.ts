// Kafli 4's kitchen cast keeps each kid's own head: a pose tweak for one (Kári's sniff, row 2) must not overwrite the
// other's default head tilt (Sóley's curious +4 from recurring.ts) in the shared kitchen loop.
import { describe, it, expect, vi } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";

const seen: { who: string; opts: Record<string, unknown> }[] = [];
vi.mock("../src/shared/cast/recurring", async (orig) => {
  const m = (await orig()) as Record<string, unknown>;
  return {
    ...m,
    drawSoley: (_p: unknown, _e: unknown, opts: Record<string, unknown> = {}) => { seen.push({ who: "soley", opts }); },
    drawKari: (_p: unknown, _e: unknown, opts: Record<string, unknown> = {}) => { seen.push({ who: "kari", opts }); },
  };
});

fakeCanvas();
const { SHOTS } = await import("../src/kaflar/kafli04/story");
const { stage } = await import("../src/kaflar/kafli04/cast");

/** what the kitchen cast asks each kid's drawing for, in row `row` */
const kitchenOpts = (row: number) => {
  const s = SHOTS.find((x) => x.row === row)!, cam = { pos: new THREE.Vector3(1.2, 1.2, 3), right: new THREE.Vector3(1, 0, 0), sun: new THREE.Vector3(0, 1, 0) };
  seen.length = 0;
  for (const p of stage(s, s.id, s.a + 10, cam, new THREE.Vector3(0, 1, 0), [0, 0, 0]).places) p.draw({ stroke() {}, fill() {}, path() {} } as never);
  return [...seen];
};

describe("the kitchen cast keeps each kid's own head tilt", () => {
  it("Sóley in the kitchen (rows 31, 32) is drawn with her own head tilt, not Kári's", () => {
    for (const row of [31, 32]) {
      const soley = kitchenOpts(row).filter((d) => d.who === "soley");
      expect(soley.length, `row ${row}`).toBeGreaterThan(0);
      for (const d of soley) expect("headTilt" in d.opts, `row ${row}: ${JSON.stringify(d.opts.headTilt)}`).toBe(false);
    }
  });
  it("Kári sniffing at the sink (row 2) cocks his head toward the stream; elsewhere he keeps his own slouch", () => {
    const sniff = kitchenOpts(2).filter((d) => d.who === "kari");
    expect(sniff.length).toBeGreaterThan(0);
    for (const d of sniff) expect(Math.abs(d.opts.headTilt as number)).toBe(12);
    for (const d of kitchenOpts(32).filter((k) => k.who === "kari")) expect("headTilt" in d.opts).toBe(false);
  });
  it("Kári sniffing leans INTO the stream (O1, 4.1 review 2): his body and head tilt toward the tap he faces, not away", () => {
    // canvas rotation is clockwise-positive and `facing` is +1 toward the card's right: a lean toward the tap on his
    // right is a positive tilt, so both tilts carry his facing's sign
    const sniff = kitchenOpts(2).filter((d) => d.who === "kari");
    expect(sniff.length).toBeGreaterThan(0);
    for (const d of sniff) {
      const fac = d.opts.facing as number;
      expect(Math.abs(fac)).toBe(1);
      expect(d.opts.headTilt, `facing ${fac}`).toBe(12 * fac);
      expect(d.opts.tilt, `facing ${fac}`).toBe(9 * fac);
    }
  });
});
