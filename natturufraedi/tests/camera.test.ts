// The camera grammar every chapter's story.ts uses (src/shared/camera.ts): smootherstep glides between keys or hard
// cuts, push-ins, dollies and lens zooms, and 7-frame sign-flipping impact kicks.
import { describe, it, expect } from "vitest";
import { at, cameras, dolly, glide, pushK, zoom, type Key } from "../src/shared/camera";

describe("camera grammar", () => {
  it("glide is a smootherstep from 0 to 1, clamped", () => {
    expect([-1, 0, 0.5, 1, 2].map(glide)).toEqual([0, 0, 0.5, 1, 1]);
    expect(glide(0.25)).toBeCloseTo(0.103516, 6);
  });
  it("pushK shrinks the framing at `rate` per frame from f0, and nothing before it", () => {
    expect(pushK(90, 100, 0.01)).toBe(1);
    expect(pushK(110, 100, 0.01)).toBeCloseTo(Math.exp(-0.1), 12);
    expect(pushK(140, 100, 0.001, 0.01, 20)).toBeLessThan(pushK(140, 100, 0.001)); // a punch pushes harder
  });
  it("dolly moves the camera toward its target by k; zoom narrows the lens by k instead", () => {
    expect(dolly([10, 0, 0], [0, 0, 0], 0.5)).toEqual({ pos: [5, 0, 0], look: [0, 0, 0] });
    const z = zoom([10, 0, 0], [0, 0, 0], 40, 0.5, { roll: 0.1 });
    expect(z.pos).toEqual([10, 0, 0]);
    expect(Math.tan((z.fov! * Math.PI) / 360)).toBeCloseTo(Math.tan((40 * Math.PI) / 360) * 0.5, 12);
    expect(z.roll).toBe(0.1);
    expect(at([1, 2, 3], [1, 1, 1])).toEqual([2, 3, 4]);
  });
  it("camAt follows a shot's keys (a glide over dur, or a cut) and refuses a shot without any", () => {
    const keys: Key[] = [
      { f: 0, s: () => ({ pos: [0, 0, 0], look: [0, 0, -1] }) },
      { f: 10, dur: 10, s: () => ({ pos: [10, 0, 0], look: [10, 0, -1], fov: 60 }) },
      { f: 30, cut: true, s: () => ({ pos: [0, 5, 0], look: [0, 5, -1], roll: 0.2 }) },
    ];
    const { camAt } = cameras({ 1: keys }, []);
    expect(camAt(1, 5)).toEqual({ pos: [0, 0, 0], look: [0, 0, -1], fov: 40, roll: 0 });
    expect(camAt(1, 15).pos[0]).toBeCloseTo(5, 12); // half way through the glide
    expect(camAt(1, 15).fov).toBeCloseTo(50, 12);
    expect(camAt(1, 25)).toEqual({ pos: [10, 0, 0], look: [10, 0, -1], fov: 60, roll: 0 });
    expect(camAt(1, 30)).toEqual({ pos: [0, 5, 0], look: [0, 5, -1], fov: 40, roll: 0.2 });
    expect(() => camAt(2, 0)).toThrow("shot 2 has no camera");
  });
  it("a kick flips sign every frame and dies out over 7 frames; camAt shakes the look target and the roll with it", () => {
    const { camAt, kickAt } = cameras({ 1: [{ f: 0, s: () => ({ pos: [0, 0, 10], look: [0, 0, 0] }) }] }, [[100, 1]]);
    const k = [99, 100, 101, 102, 106, 107].map(kickAt);
    expect(k[0]).toBe(0);
    expect(k[1]).toBe(1);
    expect(k[2]).toBeLessThan(0);
    expect(k[3]).toBeGreaterThan(0);
    expect(Math.abs(k[4])).toBeLessThan(0.1);
    expect(k[5]).toBe(0);
    expect(camAt(1, 99)).toEqual({ pos: [0, 0, 10], look: [0, 0, 0], fov: 40, roll: 0 });
    expect(camAt(1, 100).look).not.toEqual([0, 0, 0]);
    expect(camAt(1, 100).roll).toBeCloseTo(0.004, 12);
  });
});
