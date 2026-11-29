// Kafli 2's world (Recipe W, Task 2.1): the sampler timeline covers every 3D scene of the Skotlisti (one 20-frame shot
// each, the cutaways their own), every set builder is deterministic for a fixed seed, and the world's contract (the
// bridge breaking away, the ice in the flood, the flake spalling off the cliff) behaves as the Skotlisti needs.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli02/story";
import { spanPose, BRIDGE, BREAK_SPANS, iceAt, N_ICE, flakeAt, talusY, stateOf, type ShotDef } from "../src/kaflar/kafli02/geo";

/** the scene ids of the Skotlisti table in handrit/kafli-02.md (column "Á skjá": the backticked id first) */
const skotlistiScenes = () => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-02.md"), "utf8");
  const ids = [...md.matchAll(/^\| \d+ \| `(\w+)`/gm)].map((m) => m[1]);
  expect(ids.length).toBe(29);
  return [...new Set(ids)];
};

describe("kafli02 sampler timeline", () => {
  it("shots are contiguous from 0 to TOTAL, numbered 1..n, 20 frames each", () => {
    expect(SHOTS[0].a).toBe(0);
    SHOTS.forEach((s, i) => {
      expect(s.id).toBe(i + 1);
      expect(s.b - s.a).toBe(20);
      if (i) expect(s.a).toBe(SHOTS[i - 1].b);
    });
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("every 3D scene of the Skotlisti has a shot, and it is 3D; bord is the only flat one", () => {
    const scenes = skotlistiScenes();
    expect(scenes).toContain("bord");
    for (const sc of scenes.filter((x) => x !== "bord")) {
      const s = SHOTS.find((x) => x.scene === sc);
      expect(s, `no sampler shot for ${sc}`).toBeDefined();
      expect(is3D(s!.id), sc).toBe(true);
    }
    expect(SHOTS.every((s) => s.scene !== "bord")).toBe(true);
  });
  it("each 3D scene has exactly one plain shot; the cutaways (sneid, log) and the bridge are their scene's extra shots", () => {
    const plain = SHOTS.filter((s) => !s.set);
    expect(plain.map((s) => s.scene).sort()).toEqual(["berg", "bill", "hlaup", "jokull", "sandur", "skafl"]);
    expect(SHOTS.filter((s) => s.set).map((s) => `${s.scene}/${s.set}`).sort()).toEqual(["hlaup/bru", "jokull/sneid", "sandur/log"]);
  });
  it("lights: day for hlaup, jokull and sandur, the new overcast-winter for skafl", () => {
    for (const s of SHOTS) {
      if (s.scene === "hlaup" || s.scene === "jokull" || s.scene === "sandur") expect(s.light, `${s.scene}`).toBe("day");
      if (s.scene === "skafl") expect(s.light).toBe("overcast");
    }
  });
});

describe("kafli02 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const { buildSandur } = await import("../src/shared/kit/sandur");
    const { buildJokull } = await import("../src/shared/kit/jokull");
    const k = await import("../src/kaflar/kafli02/build");
    const c = await import("../src/kaflar/kafli02/cutaways");
    B = {
      sandur: (seed) => buildSandur({ seed, x0: -400, x1: 400, z0: -300, z1: 300, cell: 20 }),
      jokull: (seed) => buildJokull({ seed, front: [0, 0, 0], width: 600, length: 900, height: 140 }),
      plain: (seed) => k.buildPlain({ seed }),
      bridge: (seed) => k.buildBridge({ seed }),
      car: (seed) => k.buildCar({ seed }),
      berg: (seed) => k.buildBerg({ seed }),
      skafl: (seed) => k.buildSkafl({ seed }),
      sneid: (seed) => c.buildSneid({ seed }),
      log: (seed) => c.buildLog({ seed }),
    };
  });
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(7)), b = digest(build(7));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  });
  it("the seeded ones (sand, ice, the plain, the cliff, the snow, the cutaways) change with the seed", () => {
    for (const name of ["sandur", "jokull", "plain", "berg", "skafl", "sneid", "log"]) expect(digest(B[name](8)), name).not.toEqual(digest(B[name](7)));
  });
});

describe("kafli02 world contract", () => {
  it("the bridge stands at k = 0; at k = 1 its breaking spans are gone downstream and under, the rest unmoved", () => {
    for (let i = 0; i < BRIDGE.spans; i++) {
      expect(spanPose(i, 0)).toMatchObject({ dx: 0, dy: 0, dz: 0, yaw: 0, roll: 0 });
      const p = spanPose(i, 1);
      if (BREAK_SPANS.includes(i)) {
        expect(p.dz, `span ${i}`).toBeGreaterThan(40);
        expect(p.dy, `span ${i}`).toBeLessThan(-BRIDGE.deck);
      } else expect(p).toMatchObject({ dx: 0, dy: 0, dz: 0, yaw: 0, roll: 0 });
    }
    expect(BREAK_SPANS.length).toBeGreaterThanOrEqual(2);
    // it goes one way: downstream and down, never back
    for (const i of BREAK_SPANS) for (let k = 0.05; k <= 1; k += 0.05) {
      expect(spanPose(i, k).dz).toBeGreaterThanOrEqual(spanPose(i, k - 0.05).dz - 1e-9);
      expect(spanPose(i, k).dy).toBeLessThanOrEqual(spanPose(i, k - 0.05).dy + 1e-9);
    }
  });
  it("ice in the flood rides downstream and tumbles, the same at the same time", () => {
    expect(N_ICE).toBeGreaterThanOrEqual(30);
    for (let i = 0; i < N_ICE; i++) {
      expect(iceAt(i, 3.2)).toEqual(iceAt(i, 3.2));
      const a = iceAt(i, 2), b = iceAt(i, 2.5);
      if (!a.wrap && !b.wrap) expect(b.s, `ice ${i}`).toBeGreaterThan(a.s);
      expect(b.roll, `ice ${i}`).not.toBe(a.roll);
    }
  });
  it("the flake sits in the cliff until it spalls, then falls and breaks, never through the talus", () => {
    const rest = flakeAt(-1);
    expect(rest.pieces).toBe(1);
    expect(flakeAt(0)).toMatchObject({ y: rest.y, pieces: 1 });
    let broke = false;
    for (let u = 0; u <= 3; u += 1 / 30) {
      const p = flakeAt(u);
      for (const q of p.at) expect(q[1], `u ${u.toFixed(2)}`).toBeGreaterThanOrEqual(talusY(q[0], q[2]) - 1e-6);
      if (p.pieces > 1) broke = true;
    }
    expect(broke).toBe(true);
    expect(flakeAt(3).at[0][1]).toBeLessThan(rest.y - 2);
  });
  it("stateOf ramps the flood, the break and the frost over a shot", () => {
    const s: ShotDef = { id: 1, a: 100, b: 140, scene: "hlaup", light: "day", flood: [0.2, 1], bridge: [0, 0.6] };
    expect(stateOf(s, 100)).toMatchObject({ flood: 0.2, brk: 0 });
    expect(stateOf(s, 139).flood).toBeCloseTo(1, 9);
    expect(stateOf(s, 139).brk).toBeCloseTo(0.6, 9);
    const q: ShotDef = { id: 2, a: 0, b: 20, scene: "berg", light: "day" };
    expect(stateOf(q, 10)).toMatchObject({ flood: 0, brk: 0, frost: 0, ice: 0 });
  });
});
