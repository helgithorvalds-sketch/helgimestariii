// Kafli 4's world (Recipe W, Task 4.1): the sampler timeline covers every 3D scene of the Skotlisti (one 20-frame shot
// per row whose world differs, in its light), every set builder is deterministic for a fixed seed, and the world's
// contract behaves as the Skotlisti needs: Reykjavík 1930 with about seventy warm houses round Austurbæjarskóli and
// coal smoke from every other chimney, the 1930 pipe from Þvottalaugar to the school and the 1943 one from Reykir, the
// long hill Sóley rides down, the reservoir, the 400 m shaft beside five stacked Hallgrímskirkjur that fall short of
// its top, and who looks how in each row.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { describeDaylightChapter } from "./helpers/daylight";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli04/story";
import {
  townPlan, WARM_N, SCHOOL, LAUGAR, REYKIR, OSKJUHLID, landH, PIPE_1930, PIPE_1943, pathAt, pathLength, FACES, keyOf, KEYS, stateOf,
  roadAt, ROAD, bikeAt, SHAFT, LAKE_Y, CHURCH_H, churchTop, type ShotDef,
} from "../src/kaflar/kafli04/geo";

/** the scene ids of the Skotlisti table in handrit/kafli-04.md (column "Á skjá": the backticked id first) */
const skotlistiScenes = () => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-04.md"), "utf8");
  const ids = [...md.matchAll(/^\| \d+ \| `(\w+)`/gm)].map((m) => m[1]);
  expect(ids.length).toBe(32);
  return [...new Set(ids)];
};
const row = (r: number) => SHOTS.filter((s) => s.row === r);

describe("kafli04 sampler timeline", () => {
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
    expect(scenes.sort()).toEqual(["bad", "baer", "bord", "brekka", "eldhus", "laugar", "skoli", "virkjun"]);
    for (const sc of scenes.filter((x) => x !== "bord")) {
      const s = SHOTS.find((x) => x.scene === sc);
      expect(s, `no sampler shot for ${sc}`).toBeDefined();
      expect(is3D(s!.id), sc).toBe(true);
    }
    expect(SHOTS.every((s) => s.scene !== "bord")).toBe(true);
  });
  it("every row whose world differs has a shot (the sub-sets too: the maps, the street, the cut and the hall)", () => {
    const rows = SHOTS.map((s) => s.row);
    for (const r of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 15, 18, 19, 20, 24, 26, 27, 28, 30, 31, 32]) expect(rows, `row ${r}`).toContain(r);
    expect(row(5)[0].set).toBe("kort"); expect(row(9)[0].set).toBe("kort");
    expect(row(8).map((s) => s.set).sort()).toEqual(["gata", "loft"]);   // the smoke from the air, and the street
    expect(row(24)[0].set).toBe("lon"); expect(row(26)[0].set).toBe("sneid"); expect(row(27)[0].set).toBe("sneid"); expect(row(28)[0].set).toBe("salur");
    expect(row(5)[0].pipe).toBe("1930"); expect(row(9)[0].pipe).toBe("1943");
    expect(row(27)[0].churches![1]).toBe(5);
  });
  it("lights: the 1930 scenes in the new warm-sepia 1930 light, today's outdoors in the clear day, the rooms in daylight, the hall in its own warm light", () => {
    for (const s of SHOTS) {
      const tag = `row ${s.row} ${s.scene}/${s.set ?? ""}`;
      if (["laugar", "skoli", "baer"].includes(s.scene)) expect(s.light, tag).toBe("fortid");
      if (s.scene === "brekka" || (s.scene === "virkjun" && s.set !== "salur")) expect(s.light, tag).toBe("clearday");
      if (s.scene === "bad" || s.scene === "eldhus") expect(s.light, tag).toBe("day");
      if (s.set === "salur") expect(s.light, tag).toBe("salur");
    }
  });
  it("outdoor keys from beside or behind the lens's shoulder (|az| 100-130, el 22-32); the aerials and maps lower (el 14-18)", () => {
    const outdoor = ["laugar", "brekka", "baer", "virkjun"] as const;
    for (const s of SHOTS) {
      if (!outdoor.includes(s.scene as never) || s.set === "salur") continue;
      const k = keyOf(s), aerial = s.set === "kort" || s.set === "loft" || s.set === "lon";
      expect(Math.abs(k.az), `row ${s.row}`).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), `row ${s.row}`).toBeLessThanOrEqual(130);
      if (aerial) { expect(k.el, `row ${s.row}`).toBeGreaterThanOrEqual(14); expect(k.el, `row ${s.row}`).toBeLessThanOrEqual(18); }
      else { expect(k.el, `row ${s.row}`).toBeGreaterThanOrEqual(22); expect(k.el, `row ${s.row}`).toBeLessThanOrEqual(32); }
    }
    expect(KEYS.bad).toBeDefined(); expect(KEYS.eldhus).toBeDefined();
  });
});

describe("kafli04 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const bad = await import("../src/kaflar/kafli04/bad");
    const skoli = await import("../src/kaflar/kafli04/skoli");
    const rvk = await import("../src/kaflar/kafli04/reykjavik");
    const laugar = await import("../src/kaflar/kafli04/laugar");
    const brekka = await import("../src/kaflar/kafli04/brekka");
    const virkjun = await import("../src/kaflar/kafli04/virkjun");
    const { buildEldhus } = await import("../src/shared/sets/eldhus");
    B = {
      bad: (seed) => bad.buildBad({ seed }),
      eldhus: (seed) => buildEldhus({ seed, marks: false, stove: false, table: "tomt", view: "vetur" }),
      skoli: (seed) => skoli.buildSkoli({ seed }),
      land: (seed) => rvk.buildLand({ seed }),
      town: (seed) => rvk.buildTown({ seed }),
      laugar: (seed) => laugar.buildLaugar({ seed }),
      brekka: (seed) => brekka.buildBrekka({ seed }),
      bike: (seed) => brekka.buildBike({ seed }),
      lon: (seed) => virkjun.buildLon({ seed }),
      sneid: (seed) => virkjun.buildSneid({ seed }),
      salur: (seed) => virkjun.buildSalur({ seed }),
    };
  });
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(7)), b = digest(build(7));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  }, 120000);
  it("the seeded outdoor ones (the land, the hill, the highland) change with the seed", () => {
    for (const name of ["land", "brekka", "lon"]) expect(digest(B[name](8)), name).not.toEqual(digest(B[name](7)));
  }, 60000);
});

describe("kafli04 world contract", () => {
  it("Reykjavík 1930: houses on the land, never in the sea; exactly about seventy warm ones, all round Austurbæjarskóli on Skólavörðuholt", () => {
    const T = townPlan();
    expect(T.length).toBeGreaterThan(200);
    const warm = T.filter((h) => h.warm);
    expect(WARM_N).toBe(70);
    expect(warm.length).toBe(WARM_N);
    for (const h of T) expect(landH(h.x, h.z), `house at ${h.x.toFixed(0)}, ${h.z.toFixed(0)}`).toBeGreaterThan(2);
    const far = Math.max(...warm.map((h) => Math.hypot(h.x - SCHOOL[0], h.z - SCHOOL[2])));
    const nearCold = Math.min(...T.filter((h) => !h.warm).map((h) => Math.hypot(h.x - SCHOOL[0], h.z - SCHOOL[2])));
    expect(far).toBeLessThan(450);
    expect(nearCold).toBeGreaterThanOrEqual(far - 1e-9); // the warm ones are the nearest seventy
  });
  it("the 1930 pipe runs from Þvottalaugar to the school (a few km); the 1943 one from Reykir to the town, much longer", () => {
    const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    expect(d(pathAt(PIPE_1930, 0), LAUGAR)).toBeLessThan(30);
    expect(d(pathAt(PIPE_1930, 1), SCHOOL)).toBeLessThan(60);
    expect(pathLength(PIPE_1930)).toBeGreaterThan(1800); expect(pathLength(PIPE_1930)).toBeLessThan(3500);
    expect(d(pathAt(PIPE_1943, 1), REYKIR)).toBeLessThan(30);   // row 9: it grows from the town out to Reykir
    expect(d(pathAt(PIPE_1943, 0), OSKJUHLID)).toBeLessThan(80);
    expect(pathLength(PIPE_1943)).toBeGreaterThan(3 * pathLength(PIPE_1930));
    for (const P of [PIPE_1930, PIPE_1943]) for (let k = 0.1; k <= 1; k += 0.1) {
      const p = pathAt(P, k); expect(p[1]).toBeCloseTo(landH(p[0], p[2]), 6); // it lies on the ground
    }
  });
  it("the long hill: the road falls steadily from its top to its foot (a long, real slope), and the bike rides on it", () => {
    let prev = Infinity;
    for (let s = 0; s <= 1.0001; s += 0.05) { const p = roadAt(s); expect(p[1]).toBeLessThan(prev + 1e-9); prev = p[1]; }
    const top = roadAt(0), foot = roadAt(1);
    expect(ROAD.length).toBeGreaterThan(300);
    expect(top[1] - foot[1]).toBeGreaterThan(25);
    for (const s of [0, 0.4, 1]) { const b = bikeAt(s, 0); expect(b.at).toEqual(roadAt(s)); }
    expect(bikeAt(0.5, 0).spin).toBeGreaterThan(bikeAt(0.1, 0).spin); // the wheels turn as it rolls
  });
  it("the shaft falls 400 m below the reservoir; five Hallgrímskirkjur (74.5 m) stacked beside it fall short of its top", () => {
    expect(SHAFT.top - SHAFT.bottom).toBeCloseTo(400, 6);
    expect(LAKE_Y).toBeGreaterThanOrEqual(SHAFT.top);
    expect(CHURCH_H).toBe(74.5);
    expect(churchTop(5)).toBeCloseTo(SHAFT.bottom + 5 * 74.5, 6);
    expect(churchTop(5)).toBeLessThan(SHAFT.top);
    expect(churchTop(0)).toBe(SHAFT.bottom);
  });
  it("faces per row: Sóley ojbara at the shower (1), holding her nose (11), spennt on the bike (18) and hissa at its brakes (20), sátt at the tap (31); Kári grins (2, 15) and gapes (27); both laugh (32); the 1930 kids glow (6), the street coughs (8)", () => {
    expect(FACES(1)).toMatchObject({ soley: "pained", towel: true, hand: "stream" });
    expect(FACES(11)).toMatchObject({ soley: "whistle", hand: "nose" });
    expect(FACES(2)).toMatchObject({ kari: "grin", sniff: true });
    expect(FACES(15)).toMatchObject({ kari: "grin", blow: true });
    expect(FACES(18)).toMatchObject({ soley: "grin", helmet: true });
    expect(FACES(20)).toMatchObject({ soley: "shock", helmet: true, onBike: false });
    expect(FACES(27).kari).toBe("shock");
    expect(FACES(31)).toMatchObject({ soley: "smile" });
    expect(FACES(32)).toMatchObject({ soley: "laugh", kari: "laugh" });
    expect(FACES(6).kids).toBe("relief");
    expect(FACES(8).street).toBe("pained");
    expect(FACES(4).women).toBe("neutral");
  });
  it("stateOf ramps a shot's story over it: the smoke thickens and dims the sun (row 8), the bike rolls, the brakes heat, the steam spreads", () => {
    const s: ShotDef = { id: 1, a: 100, b: 140, scene: "baer", light: "fortid", smoke: [0.2, 1], ride: [0, 0.5], heat: [0, 1], steam: [0.3, 1] };
    const a = stateOf(s, 100), b = stateOf(s, 139);
    expect(b.smoke).toBeGreaterThan(a.smoke);
    expect(b.sun).toBeLessThan(a.sun); expect(b.sun).toBeGreaterThan(0.3);
    expect(b.ride).toBeCloseTo(0.5, 9); expect(b.heat).toBeCloseTo(1, 9); expect(b.steam).toBeCloseTo(1, 9);
    const q: ShotDef = { id: 2, a: 0, b: 20, scene: "bad", light: "day" };
    expect(stateOf(q, 10)).toMatchObject({ smoke: 0, sun: 1, ride: 0, heat: 0, steam: 0, tap: 1, churches: 0, pipe: 1 });
  });
});

describeDaylightChapter({
  nn: "04", story: async () => (await import("../src/kaflar/kafli04/story")) as never, world: async () => (await import("../src/kaflar/kafli04/world")) as never,
  indoor: (s) => s.scene === "bad" || s.scene === "eldhus" || s.scene === "skoli" || s.set === "salur", aerial: [5, 7, 9, 24],
});
