// Kafli 6's world (Recipe W, Task 6.1): the sampler timeline covers every 3D scene of the Skotlisti (one 20-frame shot
// per row whose world differs, in its light, and per version of Hellisheiði: the snow-dusted 2012, the summer 2013,
// today's domes), every set builder is deterministic for a fixed seed, and the world's contract behaves as the
// Skotlisti needs: the injection well and the monitoring well on their flat pads on the mossy lava, the power plant
// some 750 m north-east with Hengill behind it, the steam pipes on their supports, the small crane over the
// monitoring well hauling the long pump up out of it, today's domed well houses, the cut under the injection well whose
// pores fill with white crystals, and who looks how in each row.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { describeDaylightChapter } from "./helpers/daylight";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli06/story";
import {
  heathH, BORHOLA, MAELIHOLA, PAD, PLANT, HENGILL, PIPES, pipeAt, PIPE_LIFT, DOMES, CRANE, PUMP, CASING_TOP, pumpAt,
  SNEID, PORES, crystalR, FACES, keyOf, stateOf, eraOf, type ShotDef,
} from "../src/kaflar/kafli06/geo";

/** the scene ids of the Skotlisti table in handrit/kafli-06.md (column "Á skjá": the backticked id first) */
const skotlistiScenes = () => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-06.md"), "utf8");
  const ids = [...md.matchAll(/^\| \d+ \| `(\w+)`/gm)].map((m) => m[1]);
  expect(ids.length).toBe(31);
  return [...new Set(ids)];
};
const row = (r: number) => SHOTS.filter((s) => s.row === r);
const d2 = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[2] - b[2]);

describe("kafli06 sampler timeline", () => {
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
    expect(scenes.sort()).toEqual(["bord", "eldhus", "hellisheidi"]);
    for (const sc of scenes.filter((x) => x !== "bord")) {
      const s = SHOTS.find((x) => x.scene === sc);
      expect(s, `no sampler shot for ${sc}`).toBeDefined();
      expect(is3D(s!.id), sc).toBe(true);
    }
    expect(SHOTS.every((s) => s.scene !== "bord")).toBe(true);
  });
  it("every 3D row whose world differs has a shot: Hellisheiði's rows (the hook's wide shot and its cut), the kitchen's", () => {
    const rows = SHOTS.map((s) => s.row);
    for (const r of [1, 2, 6, 7, 8, 9, 28, 30, 31, 12, 13, 14, 16, 18, 21, 25]) expect(rows, `row ${r}`).toContain(r);
    expect(row(1).map((s) => s.set).sort()).toEqual(["heidi", "sneid"]); // the wide shot, then down into the cut
    expect(row(2)[0].set).toBe("borhola");
    for (const r of [6, 7, 8, 9, 30, 31]) expect(row(r)[0].set, `row ${r}`).toBe("maeli");
    expect(row(28)[0].set).toBe("heidi");
  });
  it("Hellisheiði in 2012-13 and today: row 2 in the 2012 snow, the pump's rows in summer 2013, row 28 today", () => {
    expect(eraOf(row(2)[0])).toBe("2012");
    for (const r of [6, 7, 8, 9, 30, 31]) expect(eraOf(row(r)[0]), `row ${r}`).toBe("2013");
    expect(eraOf(row(28)[0])).toBe("idag");
    expect(eraOf(row(1).find((s) => s.set === "heidi")!)).toBe("2013");
  });
  it("lights: Hellisheiði outdoors in the daylight pack's clear day, the kitchen in daylight", () => {
    for (const s of SHOTS) {
      if (s.scene === "hellisheidi") expect(s.light, `row ${s.row}`).toBe("clearday");
      if (s.scene === "eldhus") expect(s.light, `row ${s.row}`).toBe("day");
    }
  });
  it("outdoor keys from beside the lens's shoulder (|az| 100-130, el 22-32), the hook's wide shot from above and its cut low (el 14-18); row 8's pump hangs against the light (in shadow)", () => {
    for (const s of SHOTS.filter((x) => x.scene === "hellisheidi")) {
      const k = keyOf(s), wide = s.row === 1, tag = `row ${s.row} ${s.set}`;
      if (s.row === 8) { expect(Math.abs(k.az), tag).toBeLessThanOrEqual(40); continue; } // backlit: "í skugga"
      expect(Math.abs(k.az), tag).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), tag).toBeLessThanOrEqual(130);
      if (wide) { expect(k.el, tag).toBeGreaterThanOrEqual(14); expect(k.el, tag).toBeLessThanOrEqual(18); }
      else { expect(k.el, tag).toBeGreaterThanOrEqual(22); expect(k.el, tag).toBeLessThanOrEqual(32); }
    }
    expect(Math.abs(keyOf(row(9)[0]).az)).toBeGreaterThanOrEqual(100); // row 9: the light falls on it
  });
});

describe("kafli06 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const heidi = await import("../src/kaflar/kafli06/heidi");
    const holur = await import("../src/kaflar/kafli06/holur");
    const sneid = await import("../src/kaflar/kafli06/sneid");
    const props = await import("../src/kaflar/kafli06/props");
    const { buildEldhus } = await import("../src/shared/sets/eldhus");
    B = {
      heidiSumar: (seed) => heidi.buildHeidi({ seed, season: "sumar" }),
      heidiVetur: (seed) => heidi.buildHeidi({ seed, season: "vetur" }),
      plant: (seed) => heidi.buildPlant({ seed }),
      borhola: (seed) => holur.buildBorhola({ seed, season: "vetur" }),
      maeli: (seed) => holur.buildMaeli({ seed, season: "sumar" }),
      crane: (seed) => holur.buildCrane({ seed }),
      domes: (seed) => holur.buildDomes({ seed }),
      sneid: (seed) => sneid.buildSneid({ seed }),
      kitchenProps: (seed) => props.buildKitchenProps({ seed }),
      eldhus: (seed) => buildEldhus({ seed, marks: false, stove: false, table: "sodavatn", view: "sumar" }),
    };
  });
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(7)), b = digest(build(7));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  }, 120000);
  it("the seeded ones (the heath, the cut's rock) change with the seed", () => {
    for (const name of ["heidiSumar", "sneid"]) expect(digest(B[name](8)), name).not.toEqual(digest(B[name](7)));
  }, 60000);
  it("the 2012 heath is the summer one under snow: the same land, other colours", () => {
    const pos = (o: THREE.Object3D) => ((o.getObjectByName("ground") as THREE.Mesh).geometry.attributes.position.array as Float32Array);
    const col = (o: THREE.Object3D) => ((o.getObjectByName("ground") as THREE.Mesh).geometry.attributes.color.array as Float32Array);
    const s = B.heidiSumar(6), v = B.heidiVetur(6);
    expect(Array.from(pos(v))).toEqual(Array.from(pos(s)));
    const mean = (a: Float32Array) => a.reduce((x, y) => x + y, 0) / a.length;
    expect(mean(col(v))).toBeGreaterThan(mean(col(s)) + 0.15); // snow-dusted: much paler
  }, 60000);
});

describe("kafli06 world contract", () => {
  it("the two wells stand on flat gravel pads in the lava; the monitoring well a few tens of metres from the injection well", () => {
    for (const w of [BORHOLA, MAELIHOLA]) {
      expect(w[1]).toBeCloseTo(heathH(w[0], w[2]), 6);
      for (let a = 0; a < 6.28; a += 0.5) for (const r of [2, 5, PAD.r - 2]) {
        expect(Math.abs(heathH(w[0] + Math.cos(a) * r, w[2] + Math.sin(a) * r) - w[1]), `pad at ${r} m`).toBeLessThan(0.06);
      }
    }
    const d = d2(BORHOLA, MAELIHOLA);
    expect(d).toBeGreaterThan(2 * PAD.r); expect(d).toBeLessThan(150);
  });
  it("the power plant lies some 750 m north-east of the wells (pulled in from its real ~3 km), on the heath; Hengill rises behind it", () => {
    const d = d2(PLANT.at, BORHOLA);
    expect(d).toBeGreaterThan(700); expect(d).toBeLessThan(2000);
    expect(PLANT.at[0]).toBeGreaterThan(0); expect(PLANT.at[2]).toBeLessThan(0); // east (+x) and north (-z)
    expect(PLANT.at[1]).toBeCloseTo(heathH(PLANT.at[0], PLANT.at[2]), 6);
    expect(HENGILL[1] - PLANT.at[1]).toBeGreaterThan(300);
    expect(d2(HENGILL, BORHOLA)).toBeGreaterThan(d + 1000); // beyond the plant, seen from the wells
    expect(PLANT.stacks.length).toBeGreaterThanOrEqual(5); // the cooling towers' fan stacks: the steam's sources
    for (const p of PLANT.stacks) expect(p[1]).toBeGreaterThan(PLANT.at[1] + 10);
  });
  it("the steam pipes run from the wells' field to the plant on supports, clear of the moss everywhere", () => {
    expect(PIPES.length).toBeGreaterThanOrEqual(2);
    for (const P of PIPES) {
      expect(d2(pipeAt(P, 1), PLANT.at)).toBeLessThan(200);
      for (let k = 0; k <= 1.0001; k += 0.01) {
        const p = pipeAt(P, k), lift = p[1] - heathH(p[0], p[2]);
        expect(lift, `pipe at ${k.toFixed(2)}`).toBeGreaterThan(PIPE_LIFT * 0.6);
        expect(lift, `pipe at ${k.toFixed(2)}`).toBeLessThan(12);
      }
    }
    // one runs close past the wells, so a lens there sees it cross the moss
    expect(Math.min(...PIPES.map((P) => { let m = Infinity; for (let k = 0; k <= 1; k += 0.005) m = Math.min(m, d2(pipeAt(P, k), BORHOLA)); return m; }))).toBeLessThan(120);
  });
  it("today the injection wells are in domed houses on the lava, the 2012 well among them", () => {
    expect(DOMES.length).toBeGreaterThanOrEqual(3);
    expect(Math.min(...DOMES.map((d) => d2(d.at, BORHOLA)))).toBeLessThan(0.5);
    for (const d of DOMES) { expect(d.at[1]).toBeCloseTo(heathH(d.at[0], d.at[2]), 6); expect(d.r).toBeGreaterThan(2.5); expect(d.r).toBeLessThan(6); }
  });
  it("the small crane stands by the monitoring well, its boom's tip over the well; the pump rises with the haul from down the well to clear of it", () => {
    expect(d2(CRANE.tip, MAELIHOLA)).toBeLessThan(0.05);
    expect(CRANE.tip[1] - MAELIHOLA[1]).toBeGreaterThan(PUMP.len + 2.5);
    const truck = d2(CRANE.base, MAELIHOLA);
    expect(truck).toBeGreaterThan(2.5); expect(truck).toBeLessThan(PAD.r);
    let prev = -Infinity;
    for (let h = 0; h <= 1.0001; h += 0.05) { const p = pumpAt(h); expect(p.top).toBeGreaterThan(prev); prev = p.top; expect(p.top - p.bottom).toBeCloseTo(PUMP.len, 6); expect(p.top).toBeLessThan(CRANE.tip[1] - 0.5); }
    expect(pumpAt(0).top).toBeLessThan(CASING_TOP);           // down the well
    expect(pumpAt(1).bottom).toBeGreaterThan(CASING_TOP + 0.3); // clear of the wellhead, hanging in the crane
  });
  it("the cut under the injection well: rock strata over a porous zone; the pores' crystals grow with k, none at 0, never past the pore", () => {
    expect(PORES.length).toBeGreaterThan(20);
    for (const p of PORES) {
      expect(p.y).toBeLessThan(SNEID.poreTop); expect(p.y).toBeGreaterThan(-SNEID.depth);
      expect(Math.abs(p.x)).toBeLessThan(SNEID.w / 2);
      expect(crystalR(p, 0)).toBe(0);
      let prev = 0;
      for (let k = 0.1; k <= 1.0001; k += 0.1) { const r = crystalR(p, k); expect(r).toBeGreaterThanOrEqual(prev); expect(r).toBeLessThan(p.r); prev = r; }
      expect(crystalR(p, 1)).toBeGreaterThan(0.45 * p.r);
    }
    expect(SNEID.poreTop).toBeLessThan(-0.4 * SNEID.depth); // the porous basalt deep down, under the strata
  });
  it("faces per row: the scientists einbeittir (2), áhyggjufullir (6), undrandi (9), hugsi (30), fagna (31); Kári geispar with the beard (12), viss (14), skemmt (25); Sóley glottir (13), ákveðin (18), glöð (21)", () => {
    expect(FACES(2).sci).toBe("stern");
    expect(FACES(6).sci).toBe("nervous");
    expect(FACES(9)).toMatchObject({ sci: "shock", flake: true });
    expect(FACES(30).sci).toBe("whistle");
    expect(FACES(31)).toMatchObject({ sci: "relief_open", cheer: true });
    expect(FACES(7).sci).toBeDefined(); // at a safe distance while the crane hauls
    expect(FACES(12)).toMatchObject({ kari: "dazed", beard: true });
    expect(FACES(13)).toMatchObject({ soley: "grin", bags: true });
    expect(FACES(13).beard).toBeFalsy();
    expect(FACES(14)).toMatchObject({ kari: "grin", glass: "lift" });
    expect(FACES(18)).toMatchObject({ soley: "stern", stone: true });
    expect(FACES(21)).toMatchObject({ soley: "smile" });
    expect(FACES(25)).toMatchObject({ kari: "laugh", bottle: "open" });
    expect(FACES(16)).toEqual({});
  });
  it("stateOf ramps a shot's story over it: the pump hauled up, the gauge falling, the crystals growing, the ice melting, the box tipping, the bags falling", () => {
    const s: ShotDef = { id: 1, a: 100, b: 140, scene: "hellisheidi", set: "maeli", light: "clearday", haul: [0, 1], needle: [1, 0], crystal: [0, 1], melt: [0, 1], tip: [0, 1], bags: [0, 1] };
    const a = stateOf(s, 100), b = stateOf(s, 139);
    for (const k of ["haul", "crystal", "melt", "tip", "bags"] as const) { expect(b[k], k).toBeGreaterThan(a[k]); expect(b[k], k).toBeCloseTo(1, 9); }
    expect(b.needle).toBeLessThan(a.needle);
    const q: ShotDef = { id: 2, a: 0, b: 20, scene: "eldhus", light: "day" };
    expect(stateOf(q, 10)).toMatchObject({ haul: 0, needle: 1, crystal: 0, melt: 0, tip: 0, bags: 0, alarm: 0 });
    const r6: ShotDef = { id: 3, a: 0, b: 40, scene: "hellisheidi", set: "maeli", light: "clearday", alarm: true };
    const on = Array.from({ length: 40 }, (_, f) => stateOf(r6, f).alarm);
    expect(Math.max(...on)).toBe(1); expect(Math.min(...on)).toBe(0); // it blinks
  });
});

describeDaylightChapter({
  nn: "06", story: async () => (await import("../src/kaflar/kafli06/story")) as never, world: async () => (await import("../src/kaflar/kafli06/world")) as never,
  indoor: (s) => s.scene === "eldhus", aerial: [1],
});

describe("the plant's steam (fix round 1, review I2)", () => {
  it("never pops: a puff that is gone the next frame had already faded out (the shared plume's rise, its head fading)", async () => {
    fakeCanvas();
    const { stage } = await import("../src/kaflar/kafli06/cast");
    const { camAt } = await import("../src/kaflar/kafli06/story");
    const s = SHOTS.find((x) => x.row === 1 && x.set === "heidi")!;
    const puffs = (f: number) => {
      const c = camAt(s.id, f), cam = new THREE.PerspectiveCamera(c.fov ?? 40);
      cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld();
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      return stage(s, s.id, f, { pos: cam.position, right, sun: new THREE.Vector3(0, 1, 0) }, up, [0.4, 0.4, 0.4], cam.fov).fx.filter((p) => p.key.startsWith("puff"));
    };
    let popped = 0, checked = 0;
    for (let f = s.a; f < s.a + 600; f++) { // twenty seconds of the plant's steam (longer than any puff's rise)
      const A = puffs(f), B = puffs(f + 1);
      for (const p of A) {
        checked++;
        const kept = B.some((q) => Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < 1.0); // (a frame's rise is well under a metre)
        if (!kept && (p.opacity ?? 1) > 0.12) popped++;
      }
    }
    expect(checked).toBeGreaterThan(5000);
    expect(popped).toBe(0);
  }, 120000);
});

describe("the cut (fix round 1, review W1 / M3 / M6)", () => {
  it("no pore is a button: each rim's radius varies round it by at least 15 % (a lumpy, turned ellipse), never touching a neighbour", async () => {
    const { poreRim, RIM_N } = await import("../src/kaflar/kafli06/geo");
    expect(RIM_N).toBeGreaterThanOrEqual(40);
    for (const p of PORES) {
      const rim = poreRim(p), rs = rim.map(([x, y]) => Math.hypot(x - p.x, y - p.y));
      expect(rim.length).toBe(RIM_N);
      expect((Math.max(...rs) - Math.min(...rs)) / p.r, `pore ${p.i}`).toBeGreaterThan(0.15);
      expect(Math.max(...rs)).toBeLessThan(1.45 * p.r);
    }
    for (const p of PORES) for (const q of PORES) if (p.i < q.i) {
      const d = Math.hypot(p.x - q.x, p.y - q.y), rp = Math.max(...poreRim(p).map(([x, y]) => Math.hypot(x - p.x, y - p.y))), rq = Math.max(...poreRim(q).map(([x, y]) => Math.hypot(x - q.x, y - q.y)));
      expect(d, `pores ${p.i} and ${q.i}`).toBeGreaterThan(rp + rq);
    }
  });
  it("the face's holes and the cups share their rims point for point (one tessellation: no dashed ink)", async () => {
    fakeCanvas();
    const { buildSneid } = await import("../src/kaflar/kafli06/sneid");
    const { poreRim } = await import("../src/kaflar/kafli06/geo");
    const g = buildSneid({ seed: 6 }), face = g.getObjectByName("face") as THREE.Mesh, cups = g.getObjectByName("pores")!;
    const key = (x: number, y: number) => `${Math.fround(x)},${Math.fround(y)}`; // (positions are stored as float32)
    const fp = face.geometry.attributes.position as THREE.BufferAttribute, faceSet = new Set<string>();
    for (let i = 0; i < fp.count; i++) faceSet.add(key(fp.getX(i), fp.getY(i)));
    const cupSet = new Set<string>();
    cups.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const p = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i)) < 1e-6) cupSet.add(key(p.getX(i), p.getY(i))); });
    for (const p of PORES) for (const [x, y] of poreRim(p)) { expect(faceSet.has(key(x, y)), `face rim of pore ${p.i}`).toBe(true); expect(cupSet.has(key(x, y)), `cup rim of pore ${p.i}`).toBe(true); }
  });
  it("crystals grow irregularly: 5-14 per pore, more of them on the lower wall", async () => {
    const { XTALS } = await import("../src/kaflar/kafli06/sneid");
    const per = new Map<number, number>(); let low = 0;
    for (const x of XTALS) { per.set(x.pore, (per.get(x.pore) ?? 0) + 1); if (Math.sin(x.a) < 0) low++; }
    for (const p of PORES) { const n = per.get(p.i) ?? 0; expect(n, `pore ${p.i}`).toBeGreaterThanOrEqual(5); expect(n, `pore ${p.i}`).toBeLessThanOrEqual(14); }
    expect(new Set(per.values()).size).toBeGreaterThan(4);
    expect(low / XTALS.length).toBeGreaterThan(0.58);
  });
  it("the cut's lens sees past the sky dome (far clip > the dome's 3500 m radius)", async () => {
    fakeCanvas();
    const { CLIP } = await import("../src/kaflar/kafli06/world");
    expect(CLIP.sneid[1]).toBeGreaterThanOrEqual(4000);
  });
});

describe("the heath reads as moss-covered lava (fix round 1, review X2)", () => {
  it("the summer moss is a grey-green woolly moss (hraungambri), not a lawn: hue 78-95 degrees, saturation <= 0.25", async () => {
    fakeCanvas();
    const { MOSS } = await import("../src/kaflar/kafli06/heidi");
    for (const [name, hex] of Object.entries(MOSS)) {
      const c = new THREE.Color(hex), hsl = { h: 0, s: 0, l: 0 }, rgb = { r: 0, g: 0, b: 0 }; c.getHSL(hsl, THREE.SRGBColorSpace); c.getRGB(rgb, THREE.SRGBColorSpace);
      const mx = Math.max(rgb.r, rgb.g, rgb.b), sat = (mx - Math.min(rgb.r, rgb.g, rgb.b)) / mx; // (HSV saturation, in sRGB)
      expect(hsl.h * 360, name).toBeGreaterThanOrEqual(78); expect(hsl.h * 360, name).toBeLessThanOrEqual(95);
      expect(sat, name).toBeLessThanOrEqual(0.25);
    }
  });
  it("a near band of low moss-capped lava hummocks round every pad and dome; none on a pad, a track or a dome", async () => {
    const { HUMMOCKS, padK, trackK } = await import("../src/kaflar/kafli06/geo");
    const anchors = [BORHOLA, MAELIHOLA, ...DOMES.map((d) => d.at)];
    for (const a of anchors) {
      const near = HUMMOCKS.filter((h) => { const d = Math.hypot(h.x - a[0], h.z - a[2]); return d > 6 && d < 45; });
      expect(near.length, `round ${a[0].toFixed(0)}, ${a[2].toFixed(0)}`).toBeGreaterThanOrEqual(12);
    }
    for (const h of HUMMOCKS) {
      expect(padK(h.x, h.z)).toBe(0); expect(trackK(h.x, h.z)).toBe(0);
      for (const d of DOMES) expect(Math.hypot(h.x - d.at[0], h.z - d.at[2])).toBeGreaterThan(d.r + 2);
      expect(h.h).toBeGreaterThanOrEqual(0.4); expect(h.h).toBeLessThanOrEqual(1.2);
    }
  });
});
