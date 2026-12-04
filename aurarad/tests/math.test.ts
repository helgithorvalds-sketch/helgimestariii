// shared/math.ts's value noise (Task 3.1 round 1): `noise` is a sum of sines, so thresholding it near its peaks
// puts features on a lattice (rows of rust dots from the air). `vnoise` is a hash-based smooth value noise, two octaves
// at incommensurate rotations: no period, so a threshold scatters. Rule for terrain: threshold vnoise, never noise.
import { describe, it, expect } from "vitest";
import { vnoise } from "../src/shared/math";

describe("vnoise", () => {
  it("is deterministic, within -1..1, and smooth (a small step makes a small change)", () => {
    for (let i = 0; i < 400; i++) {
      const x = i * 7.31 - 900, z = i * -3.77 + 120, v = vnoise(x, z);
      expect(v).toBe(vnoise(x, z));
      expect(Math.abs(v)).toBeLessThanOrEqual(1);
      expect(Math.abs(vnoise(x + 0.002, z) - v)).toBeLessThan(0.02);
    }
  });
  it("its peaks don't repeat on a lattice: shifting by noise()'s periods doesn't reproduce it", () => {
    // noise() repeats (in its first term) every 2 pi / 0.031 m in x and 2 pi / 0.027 m in z
    const px = (2 * Math.PI) / 0.031, pz = (2 * Math.PI) / 0.027;
    let same = 0, n = 0;
    for (let i = 0; i < 300; i++) {
      const x = (i * 37.7) % 3000, z = (i * 91.3) % 3000;
      n++; if (Math.abs(vnoise(x, z) - vnoise(x + px, z + pz)) < 0.05) same++;
    }
    expect(same / n).toBeLessThan(0.3);
  });
  it("spreads: thresholded at its top 5 %, the hits are not in rows (their x and z positions don't cluster on a few values)", () => {
    const hits: [number, number][] = [];
    for (let i = 0; i < 120; i++) for (let j = 0; j < 120; j++) if (vnoise(i * 9, j * 9) > 0.55) hits.push([i, j]);
    expect(hits.length).toBeGreaterThan(5);
    const rows = new Set(hits.map((h) => h[1])), cols = new Set(hits.map((h) => h[0]));
    expect(rows.size).toBeGreaterThan(hits.length * 0.15);
    expect(cols.size).toBeGreaterThan(hits.length * 0.15);
  });
});
