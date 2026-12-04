// Kafli 2's world contract (from Task 2.1's look round 2, review 2): the bits that hold whatever the camera, since
// Task 2.2 gives every shot its own lens. Each scene's default key comes from beside or behind the lens's shoulder (X1); the
// glacier kit can keep its snout cliff at an outlet and cut a dark arch in it (X5), and row 7's blocks break from that
// cliff's lip; the hero bergs below the outlet stand tall in the torrent; the slowing flood spreads in lobes on a grid
// fine enough at its margins; the slow water's bed is a cut through the plain itself (row 21), its grains trailing
// as they sink; the car can be staged where a shot needs it, and Sóley looks up and out of her window (row 17); the
// aerial road's bridges are wide enough to read.
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";
import { SHOTS } from "../src/kaflar/kafli02/story";
import {
  keyOf, KEYS, type ShotDef, wallBlocks, N_WALL, SNOUT, OUTLET, PORTAL, floodLevel, floodHalf, HERO, BOTN, settleAt, N_GRAIN, FACES,
  carAt, carOf, FPS, BRIDGES, ROAD_W, ROAD_Z, RIVERS, PLAIN,
} from "../src/kaflar/kafli02/geo";
import { jokullShape } from "../src/shared/kit/jokull";

describe("X1: the default key per scene", () => {
  it("every outdoor scene and set lights from beside or behind the lens's shoulder, high enough to light what faces it", () => {
    for (const [name, k] of Object.entries(KEYS)) {
      if (name === "bill") continue; // the cabin's window light
      expect(Math.abs(k.az), name).toBeGreaterThanOrEqual(100);
      expect(Math.abs(k.az), name).toBeLessThanOrEqual(130);
      expect(k.el, name).toBeGreaterThanOrEqual(22);
      expect(k.el, name).toBeLessThanOrEqual(32);
    }
  });
  it("every outdoor shot keeps its key beside or behind the lens's shoulder (|az| 100-130, el 22-32); the aerials over the flat sand (rows 3, 20, 29) only lower it (the daylight pack's low key)", () => {
    for (const s of SHOTS.filter((x) => x.scene !== "bord" && x.scene !== "bill")) {
      const k = keyOf(s), tag = `shot ${s.id} row ${s.row}`;
      expect(Math.abs(k.az), tag).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), tag).toBeLessThanOrEqual(130);
      if (s.row === 3 || s.row === 20 || s.row === 29) { expect(k, tag).toEqual({ az: KEYS[s.set ?? s.scene].az, el: 16 }); continue; }
      expect(k.el, tag).toBeGreaterThanOrEqual(22); expect(k.el, tag).toBeLessThanOrEqual(32);
    }
    const s: ShotDef = { id: 1, a: 0, b: 20, scene: "hlaup", light: "day", sunAz: 30, sunEl: 5 };
    expect(keyOf(s)).toEqual({ az: 30, el: 5 }); // a shot may still set its own
  });
});

describe("X5: the outlet portal and row 7's wall", () => {
  const base = { seed: 3, front: [0, 0, 0] as [number, number, number], width: 2000, length: 3000, height: 400, cliff: 24 };
  it("with a portal the snout keeps its cliff across the outlet (a notch ramps it down)", () => {
    const P = jokullShape({ ...base, portal: { u: 0, half: 55, h: 18 } }), N = jokullShape({ ...base, outlet: { u: 0, half: 55 } });
    expect(P.height(0, 6)).toBeGreaterThan(0.9 * 24);
    expect(N.height(0, 6)).toBeLessThan(0.5 * 24);
    expect(P.height(0, 1)).toBeGreaterThan(0.8 * 24); // a near-vertical face at the arch, not a 16 m ramp
  });
  it("the kit builds the arch only when asked: a dark mouth and its inked rim", async () => {
    fakeCanvas();
    const { buildJokull } = await import("../src/shared/kit/jokull");
    const g = buildJokull({ ...base, portal: { u: 0, half: 55, h: 18 } });
    for (const n of ["portal", "arch", "archRim", "archInk"]) expect(g.getObjectByName(n), n).toBeDefined();
    const box = new THREE.Box3().setFromObject(g.getObjectByName("arch")!);
    expect(box.max.y).toBeGreaterThan(17);
    expect(box.max.x - box.min.x).toBeGreaterThan(105);
    expect(buildJokull(base).getObjectByName("portal")).toBeUndefined();
  });
  it("the plain's snout has the arch where the flood comes out, as wide as the flood there", () => {
    expect(PORTAL.half).toBeGreaterThanOrEqual(0.85 * floodHalf(SNOUT.z, 1));
    expect(PORTAL.h).toBeGreaterThan(floodLevel(SNOUT.z, 1) + 8);
    expect(PORTAL.h).toBeLessThan(SNOUT.cliff - 3);
  });
  it("row 7's blocks stand on the cliff's lip over the arch until they break, then fall out into the flood", () => {
    const water = floodLevel(SNOUT.z, 1);
    for (let i = 0; i < N_WALL; i++) {
      const a = wallBlocks(0)[i], b = wallBlocks(1)[i];
      expect(Math.abs(a.at[0] - OUTLET.x), `block ${i} over the arch`).toBeLessThanOrEqual(PORTAL.half + 12);
      expect(a.at[1] - a.r * 0.75, `block ${i} on the lip`).toBeGreaterThan(SNOUT.cliff - 3);
      expect(a.at[2], `block ${i} on the lip, not in front of it`).toBeLessThanOrEqual(SNOUT.z + 1);
      expect(b.at[1]).toBeLessThan(water + b.r);
      expect(b.at[2]).toBeGreaterThan(SNOUT.z + 10);
    }
  });
});

describe("the flood: hero bergs, lobes, its margin grid", () => {
  it("three or more big bergs (10-15 m) sit in the torrent's middle 120-300 m below the outlet, standing tall", async () => {
    const big = HERO.filter(([s, q, r]) => r >= 10 && r <= 15 && s >= 120 && s <= 300 && Math.abs(q) <= 0.6);
    expect(big.length).toBeGreaterThanOrEqual(3);
    const { bergRise } = await import("../src/kaflar/kafli02/flood");
    for (const [, , r] of big) expect(bergRise(r), `r ${r}`).toBeGreaterThanOrEqual(4); // its lowest top above the water
  });
  it("as it slows it spreads in lobes along its sides, never narrower than the full flood's", () => {
    const ratios: number[] = [];
    for (let z = 0; z <= 1600; z += 20) ratios.push(floodHalf(z, 1, 1) / floodHalf(z, 1, 0));
    expect(Math.min(...ratios)).toBeGreaterThan(1.25);
    expect(Math.max(...ratios) - Math.min(...ratios)).toBeGreaterThan(0.15);
  });
  it("its grid is fine at the margins and along the plain, so its edge on the sand does not saw-tooth", async () => {
    const { floodGrid } = await import("../src/kaflar/kafli02/flood");
    const { qs, zs } = floodGrid();
    expect(qs.filter((q) => Math.abs(q) >= 0.85 && Math.abs(q) <= 1.05).length).toBeGreaterThanOrEqual(20 * 2);
    for (let j = 1; j < zs.length; j++) if (zs[j] > SNOUT.z && zs[j] < 1600) expect(zs[j] - zs[j - 1], `z ${zs[j].toFixed(0)}`).toBeLessThanOrEqual(5 + 1e-9);
  });
});

describe("row 21: the slow water's bed, a cut through the plain", () => {
  it("the cut sits on the plain, clear of the rivers' threads, the road and the flood's course", () => {
    const [x, , z] = BOTN.at;
    expect(x).toBeGreaterThan(PLAIN.x0 + 500); expect(x).toBeLessThan(PLAIN.x1 - 500);
    expect(Math.abs(z - ROAD_Z)).toBeGreaterThan(200);
    expect(z).toBeGreaterThan(SNOUT.z + 300);
    for (const r of RIVERS) expect(Math.abs(x - r.x), `river ${r.x}`).toBeGreaterThan(0.85 * r.width + BOTN.W + 40);
    expect(Math.abs(x)).toBeGreaterThan(floodHalf(z, 1) + BOTN.W + 60);
  });
  it("stones are 0.2-0.4 m across, sand grains a few cm", () => {
    for (let i = 0; i < N_GRAIN; i++) {
      const g = settleAt(i, 0);
      if (g.stone) { expect(2 * g.r).toBeGreaterThanOrEqual(0.2); expect(2 * g.r).toBeLessThanOrEqual(0.4); }
      else expect(2 * g.r).toBeLessThan(0.15);
    }
  });
  it("the set: the plain's sand around it (holes, and a lid for the other shots), the water's surface, the new layer, a trail over every sinking grain; no pale back wall", async () => {
    fakeCanvas();
    const { plainOpts } = await import("../src/kaflar/kafli02/build");
    const { buildBotn, setBotn, buildBotnLid } = await import("../src/kaflar/kafli02/botn");
    const [x, , z] = BOTN.at, holes = plainOpts(2).holes ?? [];
    expect(holes.some(([a0, a1, b0, b1]) => a0 <= x - BOTN.half && a1 >= x + BOTN.half && b0 < z && b1 >= z)).toBe(true);
    expect(buildBotnLid({ seed: 2 }).children.length).toBeGreaterThan(0);
    const g = buildBotn({ seed: 2 });
    for (const n of ["surface", "newLayer", "silt", "cutInk"]) expect(g.getObjectByName(n), n).toBeDefined();
    expect(g.getObjectByName("back")).toBeUndefined();
    for (let i = 0; i < N_GRAIN; i++) expect(g.getObjectByName("trail" + i), `trail ${i}`).toBeDefined();
    setBotn(g, 0.3);
    const falling = Array.from({ length: N_GRAIN }, (_, i) => i).filter((i) => !settleAt(i, 0.3).landed);
    expect(falling.length).toBeGreaterThan(0);
    for (const i of falling) expect(g.getObjectByName("trail" + i)!.visible, `trail ${i}`).toBe(true);
    setBotn(g, 12);
    for (let i = 0; i < N_GRAIN; i++) expect(g.getObjectByName("trail" + i)!.visible, `trail ${i} landed`).toBe(false);
  });
});

describe("the car and the cabin", () => {
  it("a shot can stage the car: at carX on its first frame, then on at the car's speed; unstaged it runs on film time", () => {
    const s: ShotDef = { id: 1, a: 300, b: 360, scene: "bill", light: "cabin", inside: true, carX: 40 };
    expect(carOf(s, 300)[0]).toBeCloseTo(40, 9);
    expect(carOf(s, 330)[0] - carOf(s, 300)[0]).toBeCloseTo(carAt(1)[0] - carAt(0)[0], 6);
    expect(carOf({ ...s, carX: undefined }, 330)).toEqual(carAt(330 / FPS));
  });
  it("row 17: Sóley looks up and out of her window (eyes to it, raised to the glacier), whistling, then wide-eyed", () => {
    expect(FACES(17, false).soley).toBe("whistle");
    expect(FACES(17, true).soley).toBe("curious"); // her eyes open on the window (whistle's are dashes)
    const w = FACES(17, true);
    expect(w.soleyLook).toBeGreaterThan(0);
    expect(w.soleyY).toBeLessThan(0); // + looks down
  });
});

describe("the aerial road's bridges", () => {
  it("each bridge on the aerial road is a pale slab 3x the road's width, with its shadow", async () => {
    fakeCanvas();
    const { buildPlain } = await import("../src/kaflar/kafli02/build");
    const air = buildPlain({ seed: 2 }).getObjectByName("roadAir")!;
    BRIDGES.forEach(([x0, x1], i) => {
      const slab = air.getObjectByName("airBridge" + i)!, shadow = air.getObjectByName("airBridgeShadow" + i)!;
      expect(slab, `bridge ${i}`).toBeDefined(); expect(shadow, `shadow ${i}`).toBeDefined();
      const b = new THREE.Box3().setFromObject(slab);
      expect(b.max.z - b.min.z).toBeGreaterThanOrEqual(3 * ROAD_W);
      expect(b.min.x).toBeLessThanOrEqual(x0 + 1); expect(b.max.x).toBeGreaterThanOrEqual(x1 - 1);
    });
  });
});
