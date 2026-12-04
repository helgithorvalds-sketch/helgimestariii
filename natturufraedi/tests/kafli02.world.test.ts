// Kafli 2's world (Recipe W, Task 2.1): the timeline (Task 2.2's, from the words) covers every 3D scene of the
// Skotlisti (the cutaways their own), every set builder is deterministic for a fixed seed, and the world's contract
// (the bridge breaking away, the ice in the flood, the flake spalling off the cliff) behaves as the Skotlisti needs.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli02/story";
import { spanPose, BRIDGE, BREAK_SPANS, iceAt, N_ICE, flakeAt, talusY, stateOf, type ShotDef, wallBlocks, N_WALL, SNOUT, floodLevel, floodSpeed, floodHalf,
  settleAt, botnBed, N_GRAIN, BOTN, FACES } from "../src/kaflar/kafli02/geo";
import { seatBottle } from "../src/shared/look/toon";
import { KARI } from "../src/shared/cast/recurring";
import { describeDaylightChapter } from "./helpers/daylight";

/** the scene ids of the Skotlisti table in handrit/kafli-02.md (column "Á skjá": the backticked id first) */
const skotlistiScenes = () => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-02.md"), "utf8");
  const ids = [...md.matchAll(/^\| \d+ \| `(\w+)`/gm)].map((m) => m[1]);
  expect(ids.length).toBe(29);
  return [...new Set(ids)];
};

describe("kafli02 timeline covers the world", () => {
  it("shots are contiguous from 0 to TOTAL, numbered 1..n", () => {
    expect(SHOTS[0].a).toBe(0);
    SHOTS.forEach((s, i) => {
      expect(s.id).toBe(i + 1);
      expect(s.b).toBeGreaterThan(s.a);
      if (i) expect(s.a).toBe(SHOTS[i - 1].b);
    });
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("every 3D scene of the Skotlisti has a shot, and it is 3D; bord is the only flat one", () => {
    const scenes = skotlistiScenes();
    expect(scenes).toContain("bord");
    for (const sc of scenes.filter((x) => x !== "bord")) {
      const s = SHOTS.find((x) => x.scene === sc);
      expect(s, `no shot for ${sc}`).toBeDefined();
      expect(is3D(s!.id), sc).toBe(true);
    }
    for (const s of SHOTS) expect(is3D(s.id), `shot ${s.id}`).toBe(s.scene !== "bord");
  });
  it("the second sets (bridge, the cut under the ice, the pit under the road, the slow water's bed) have their shots", () => {
    expect([...new Set(SHOTS.filter((s) => s.set).map((s) => `${s.scene}/${s.set}`))].sort()).toEqual(["hlaup/botn", "hlaup/bru", "jokull/sneid", "sandur/log"]);
  });
  it("the Skotlisti rows the world must stage each have a shot: the wall breaking (7), Kári's bottle (12), Sóley at her window (17), the flood slowing (20) and dropping its load (21)", () => {
    const rows = SHOTS.map((s) => s.row);
    for (const r of [1, 2, 3, 5, 7, 12, 17, 18, 20, 21, 24, 26, 27]) expect(rows, `row ${r}`).toContain(r);
    expect(SHOTS.find((s) => s.row === 7)!.wall).toBeDefined();
    expect(SHOTS.find((s) => s.row === 20)!.slow).toBeDefined();
    expect(SHOTS.find((s) => s.row === 21)!.set).toBe("botn");
    expect(SHOTS.filter((s) => s.scene === "bill").every((s) => s.inside)).toBe(true);
  });
  it("lights: the daylight pack's clear day for hlaup, jokull, sandur and berg, the overcast winter for skafl", () => {
    for (const s of SHOTS) {
      if (s.scene === "hlaup" || s.scene === "jokull" || s.scene === "sandur" || s.scene === "berg") expect(s.light, `${s.scene}`).toBe("clearday");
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
    const c = { ...(await import("../src/kaflar/kafli02/cutaways")), ...(await import("../src/kaflar/kafli02/botn")) };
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
      lid: (seed) => c.buildLid({ seed }),
      botn: (seed) => c.buildBotn({ seed }),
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
    for (const name of ["sandur", "jokull", "plain", "berg", "skafl", "sneid", "log", "lid", "botn"]) expect(digest(B[name](8)), name).not.toEqual(digest(B[name](7)));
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
  it("the ice wall at the outlet stands until it breaks, then its blocks topple into the flood downstream (row 7)", () => {
    expect(N_WALL).toBeGreaterThanOrEqual(5);
    const water = floodLevel(SNOUT.z, 1);
    for (let i = 0; i < N_WALL; i++) {
      const a = wallBlocks(0)[i], b = wallBlocks(1)[i];
      expect(a.fallen, `block ${i}`).toBe(0);
      expect(a.at[1] - a.r, `block ${i} stands above the water`).toBeGreaterThan(water - 1);
      expect(b.at[1], `block ${i} is down in the flood`).toBeLessThan(water + b.r);
      expect(b.at[2], `block ${i} went downstream`).toBeGreaterThan(a.at[2] + 10);
      for (let k = 0.05; k <= 1.0001; k += 0.05) expect(wallBlocks(k)[i].at[1]).toBeLessThanOrEqual(wallBlocks(k - 0.05)[i].at[1] + 1e-9);
    }
  });
  it("a slowing flood runs slower and spreads wider; its flow time never jumps (row 20)", () => {
    expect(floodSpeed(0, 1, 0.8)).toBeLessThan(0.5 * floodSpeed(0, 1, 0));
    expect(floodHalf(0, 1, 1)).toBeGreaterThan(1.4 * floodHalf(0, 1, 0));
    const s: ShotDef = { id: 1, a: 300, b: 400, scene: "hlaup", light: "day", flood: [1, 1], slow: [0, 0.8] };
    let prev = -Infinity;
    for (let f = 300; f < 400; f++) {
      const st = stateOf(s, f), step = st.flowT - prev;
      if (f > 300) { expect(step).toBeGreaterThan(0); expect(step).toBeLessThanOrEqual(1 / 30 + 1e-9); }
      prev = st.flowT;
    }
    expect(stateOf(s, 300).flowT).toBeCloseTo(10, 9); // it starts at the shot's own film time
    expect(stateOf({ ...s, slow: undefined }, 350).flowT).toBeCloseTo(350 / 30, 9);
  });
  it("a shot's slowing runs over the whole shot, never its ramp; flowT is its integral (ShotDef.slow)", () => {
    const s: ShotDef = { id: 1, a: 300, b: 400, scene: "hlaup", light: "day", flood: [0, 1], slow: [0, 0.8], ramp: [320, 340] };
    expect(stateOf(s, 340).flood).toBe(1); // the ramped flood is done by the ramp's end ...
    expect(stateOf(s, 340).slow).toBeCloseTo((0.8 * 40) / 99, 9); // ... the slowing is not: it runs a..b-1
    expect(stateOf(s, 300).slow).toBe(0);
    expect(stateOf(s, 399).slow).toBeCloseTo(0.8, 9);
    for (let f = 301; f < 400; f++) expect(stateOf(s, f).slow).toBeGreaterThan(stateOf(s, f - 1).slow);
    // flowT: the film time held back by slowFactor, summed frame by frame (trapezoid) it matches the closed form
    let sum = 300 / 30;
    for (let f = 301; f < 400; f++) {
      sum += ((1 - 0.85 * stateOf(s, f - 1).slow + 1 - 0.85 * stateOf(s, f).slow) / 2) / 30;
      expect(stateOf(s, f).flowT).toBeCloseTo(sum, 9);
    }
  });
  it("stones and sand settle out of the slow water: they only sink, bigger ones first, and lie on the growing bed (row 21)", () => {
    expect(N_GRAIN).toBeGreaterThanOrEqual(40);
    for (let i = 0; i < N_GRAIN; i++) {
      let prev = Infinity;
      for (let u = 0; u <= 4; u += 0.05) {
        const g = settleAt(i, u);
        expect(g.at[1], `grain ${i} u ${u.toFixed(2)}`).toBeLessThanOrEqual(prev + 1e-9);
        // falling, it is never under the bed (once it lies there, the sand that follows may cover it)
        if (!g.landed) expect(g.at[1] - g.r, `grain ${i} u ${u.toFixed(2)} under the bed`).toBeGreaterThanOrEqual(botnBed(g.at[0], u) - 1e-6);
        prev = g.at[1];
      }
      expect(settleAt(i, 4).landed, `grain ${i}`).toBe(true);
    }
    const land = (i: number) => { let u = 0; while (!settleAt(i, u).landed && u < 5) u += 0.02; return u; };
    const sorted = Array.from({ length: N_GRAIN }, (_, i) => i).sort((p, q) => settleAt(q, 0).r - settleAt(p, 0).r);
    expect(land(sorted[0])).toBeLessThan(land(sorted[sorted.length - 1])); // the biggest stone lands before the finest sand
    expect(botnBed(0, 4)).toBeGreaterThan(botnBed(0, 0)); // the bed builds up
    expect(BOTN.depth).toBeGreaterThan(1);
  });
  it("faces per row: Kári pours from his bottle (12), Sóley looks out of her window (17), Kári goes from thinking to shock (28), each change on its word (late)", () => {
    expect(FACES(12, false)).toMatchObject({ kari: "grin", bottle: true });
    expect(FACES(17, false).soley).toBe("whistle");
    expect(FACES(17, true).soleyLook).toBeGreaterThan(0); // toward her window
    expect(FACES(28, false).kari).toBe("whistle");
    expect(FACES(28, true).kari).toBe("shock");
  });
  it("Kári's seated bottle pours into his cupped hand: its mouth above the palm, both on the card", () => {
    const { mouth, palm } = seatBottle(KARI, 34);
    expect(mouth[1]).toBeLessThan(palm[1] - 20); // canvas y grows downward
    for (const [x, y] of [mouth, palm]) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(600); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(1000); }
  });
  it("stateOf ramps the flood, the break and the frost over a shot", () => {
    const s: ShotDef = { id: 1, a: 100, b: 140, scene: "hlaup", light: "day", flood: [0.2, 1], bridge: [0, 0.6] };
    expect(stateOf(s, 100)).toMatchObject({ flood: 0.2, brk: 0 });
    expect(stateOf(s, 139).flood).toBeCloseTo(1, 9);
    expect(stateOf(s, 139).brk).toBeCloseTo(0.6, 9);
    const q: ShotDef = { id: 2, a: 0, b: 20, scene: "berg", light: "day" };
    expect(stateOf(q, 10)).toMatchObject({ flood: 0, brk: 0, frost: 0, ice: 0, wall: 0, slow: 0, inside: false });
    expect(stateOf({ ...q, scene: "bill", inside: true }, 10).inside).toBe(true);
  });
});

describe("kafli02 cut under the ice", () => {
  it("the shelf lifts over the lake near the cut and nowhere far back in the ice (a dome, not a trough to the horizon)", async () => {
    const { sneidLift } = await import("../src/kaflar/kafli02/cutaways");
    const { ICE_CUT: I } = await import("../src/kaflar/kafli02/geo");
    const x = (I.lake0 + I.lake1) / 2;
    expect(sneidLift(x, -30, 1)).toBeGreaterThan(0.5 * I.lift);
    expect(sneidLift(x, -600, 1)).toBeLessThan(0.02 * I.lift);
    expect(sneidLift(x, -1500, 1)).toBeLessThan(1e-3);
  });
});

// (the boards have no 3D layer and no lens: like the cabin, they are not outdoor shots; rows 3, 20 and 29 are the aerials
// over the flat sand)
describeDaylightChapter({
  nn: "02", story: async () => (await import("../src/kaflar/kafli02/story")) as never, world: async () => (await import("../src/kaflar/kafli02/world")) as never,
  indoor: (s) => s.scene === "bill" || s.scene === "bord", aerial: [3, 20, 29], exempt: (s) => s.scene === "skafl",
});
