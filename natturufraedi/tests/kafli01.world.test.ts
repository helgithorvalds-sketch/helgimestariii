// The Heimaey world's lasting contract (story.ts): the lava front, the fissure, the lava lobe and the per-shot story
// state. Task 7 replaces the sampler SHOTS; these functions stay, so they are tested here (Ruling 14 / M1).
import { describe, it, expect } from "vitest";
import { lavaFront, fissure, LAVA_STOP, LAVA_FAR, lavaLobe, HARBOUR_MOUTH, stateOf, FPS, ShotDef, SHOTS, CALM_BASIN, MOLE_W, MOLE_E } from "../src/kaflar/kafli01/story";
import { newLandOutline, areaOf } from "../src/kaflar/kafli01/newland";
import { coastDist } from "../src/kaflar/kafli01/build";
import { steamBillows } from "../src/kaflar/kafli01/fx";

describe("kafli01 world contract", () => {
  it("lavaFront creeps toward the harbour mouth and stops 100 m short", () => {
    expect(LAVA_STOP).toBe(100);
    expect(lavaFront(1)).toBeCloseTo(LAVA_STOP, 6);
    expect(lavaFront(0)).toBeCloseTo(LAVA_FAR, 6);
    expect(lavaFront(0)).toBeGreaterThan(300);
    let prev = Infinity;
    for (let u = -0.2; u <= 1.2; u += 0.05) { const d = lavaFront(u); expect(d).toBeLessThanOrEqual(prev + 1e-9); prev = d; }
    expect(lavaFront(2)).toBeCloseTo(LAVA_STOP, 6); // it never passes the stop
  });
  it("fissure fountains are 0 before the ground tears and tall once it has", () => {
    expect(fissure(-1)).toBe(0);
    expect(fissure(0)).toBe(0);
    for (const t of [1.5, 3, 10, 40]) expect(fissure(t)).toBeGreaterThan(40);
  });
  it("lavaLobe's tip is exactly D from the harbour mouth", () => {
    for (const D of [LAVA_STOP, 150, 220, 300]) {
      const { tip } = lavaLobe(D);
      expect(Math.hypot(tip[0] - HARBOUR_MOUTH[0], tip[1] - HARBOUR_MOUTH[2])).toBeCloseTo(D, 6);
    }
  });
  it("stateOf opens the fissure at fissureAt and drives fis from it", () => {
    const s: ShotDef = { id: 1, a: 0, b: 300, light: "eruption", scene: "nott", fissureAt: 100, lava: [0.2, 0.8], ash: 0.4, cone: 0 };
    expect(stateOf(s, 99)).toMatchObject({ open: false, fis: 0 });
    expect(stateOf(s, 100).open).toBe(true);
    expect(stateOf(s, 100 + 2 * FPS).fis).toBeCloseTo(fissure(2), 9);
    expect(stateOf(s, 0).D).toBeCloseTo(lavaFront(0.2), 9);
    expect(stateOf(s, 299).D).toBeCloseTo(lavaFront(0.8), 9);
    const quiet: ShotDef = { id: 2, a: 0, b: 20, light: "night", scene: "nott" };
    expect(stateOf(quiet, 10)).toMatchObject({ open: false, fis: 0, D: null });
  });
});

// the new land outlined in row 27 (newland.ts): the part of the stopped lobe beyond the old coast
describe("kafli01 new land", () => {
  it("is a closed outline beyond the old coast, inside the stopped lobe, with a real area", () => {
    const pts = newLandOutline(LAVA_STOP);
    expect(pts.length).toBeGreaterThan(20);
    for (const [x, z] of pts) expect(coastDist(x, z), `${x.toFixed(1)}, ${z.toFixed(1)}`).toBeLessThan(0.5);
    const { tip } = lavaLobe(LAVA_STOP);
    expect(Math.min(...pts.map(([x, z]) => Math.hypot(x - tip[0], z - tip[1])))).toBeLessThan(2); // it reaches the front's tip
    expect(areaOf(pts)).toBeGreaterThan(5000);
  });
});

describe("kafli01 round-2 look guards", () => {
  it("steam billows stay at least 10 px inside their 128 x 320 canvas (no hard card edges)", () => {
    for (let seed = 0; seed < 4; seed++) for (const [x, y, r] of steamBillows(seed)) {
      expect(x - r, `seed ${seed}`).toBeGreaterThanOrEqual(10);
      expect(x + r, `seed ${seed}`).toBeLessThanOrEqual(118);
      expect(y - r, `seed ${seed}`).toBeGreaterThanOrEqual(10);
      expect(y + r, `seed ${seed}`).toBeLessThanOrEqual(310);
    }
  });
  it("the storm's calm water stays inside the harbour: on the basin side of the mouth line between the breakwater heads", () => {
    const A = MOLE_W[MOLE_W.length - 1], B = MOLE_E[MOLE_E.length - 1]; // the two heads
    const side = (p: [number, number]) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]);
    const basin = side([150, -150]); // a point well inside the harbour
    expect(basin).not.toBe(0);
    // it closes along the mouth itself (the two heads are neighbours), and nothing but the west breakwater lies past it
    const ia = CALM_BASIN.findIndex((p) => p[0] === A[0] && p[1] === A[1]), ib = CALM_BASIN.findIndex((p) => p[0] === B[0] && p[1] === B[1]);
    expect(ia).toBeGreaterThanOrEqual(0);
    expect(Math.abs(ia - ib) === 1 || Math.abs(ia - ib) === CALM_BASIN.length - 1).toBe(true);
    const onMoleW = (p: [number, number]) => MOLE_W.some((q) => q[0] === p[0] && q[1] === p[1]);
    for (const p of CALM_BASIN) if (!onMoleW(p) && !(p[0] === B[0] && p[1] === B[1])) expect(side(p) * Math.sign(basin), `${p}`).toBeGreaterThan(0);
  });
  it("the lava wall's glow is per-shot state (each crossfade layer draws its own), not a module global", () => {
    const r25 = SHOTS.find((s) => s.row === 25)!, r26 = SHOTS.find((s) => s.row === 26)!, r19 = SHOTS.find((s) => s.row === 19)!;
    expect(stateOf(r25, r25.a).wallGlow).toBeCloseTo(0.35, 6);
    expect(stateOf(r26, r26.a).wallGlow).toBeCloseTo(0.7, 6);
    expect(stateOf(r19, r19.a).wallGlow).toBeLessThan(0.3);
  });
});
