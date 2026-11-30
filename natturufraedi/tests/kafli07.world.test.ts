// Kafli 7's world (Recipe W, Task 7.1): the sampler timeline covers every 3D scene of the Skotlisti (one 20-frame shot
// per row whose world differs, in its light: the night street, the aerial at dusk, the dark sea, Amma's living room,
// the puffin slope at dusk, Höfðavík by day, the sea's food chain under water), every new set builder is deterministic
// for a fixed seed, the posed World's per-draw writes are safe, the daylight shots opt into the daylight pack, and the
// world's contract behaves as the Skotlisti needs: the street on the pilot's Heimaey between its houses, its lamps,
// the parked car with the puffling under it, the garden fence with the cat; the burrows on Heimaklettur's grass slope;
// the beach at the water; the sea's layers (the sunlit surface over the algae, the sandeels, the sand bottom), and who
// looks how in each row.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { describeDaylightChapter } from "./helpers/daylight";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli07/story";
import { FACES, keyOf, stateOf, GATA, LAMPS, BREKKA, BURROWS, FJARA, HAF, LIGHT_OF, whereOf, type ShotDef } from "../src/kaflar/kafli07/geo";
import { LAND_Y, STREETS_Z, STREETS_X, coastDist, groundAt, townPlan, HEIMAKLETTUR } from "../src/kaflar/kafli01/heimaey";

/** the scene ids of the Skotlisti table in handrit/kafli-07.md (column "Á skjá": the backticked id first) */
const skotlisti = () => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-07.md"), "utf8");
  const rows = [...md.matchAll(/^\| (\d+) \| `(\w+)`/gm)].map((m) => ({ row: +m[1], scene: m[2] }));
  expect(rows.length).toBe(34);
  return rows;
};
const row = (r: number) => SHOTS.filter((s) => s.row === r);

describe("kafli07 sampler timeline", () => {
  it("shots are contiguous from 0 to TOTAL, numbered 1..n, 20 frames each", () => {
    expect(SHOTS[0].a).toBe(0);
    SHOTS.forEach((s, i) => {
      expect(s.id).toBe(i + 1);
      expect(s.b - s.a).toBe(20);
      if (i) expect(s.a).toBe(SHOTS[i - 1].b);
    });
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("every 3D scene of the Skotlisti has a shot, and it is 3D; bord is the only flat one, and the sampler has none", () => {
    const scenes = [...new Set(skotlisti().map((r) => r.scene))].sort();
    expect(scenes).toEqual(["bord", "haf", "idag", "nott", "stofa"]);
    for (const sc of scenes.filter((x) => x !== "bord")) {
      const s = SHOTS.find((x) => x.scene === sc);
      expect(s, `no sampler shot for ${sc}`).toBeDefined();
      expect(is3D(s!.id), sc).toBe(true);
    }
    expect(SHOTS.every((s) => s.scene !== "bord")).toBe(true);
  });
  it("every 3D row of the Skotlisti has its shot, in its own scene", () => {
    for (const r of skotlisti().filter((x) => x.scene !== "bord")) {
      expect(row(r.row).length, `row ${r.row}`).toBeGreaterThanOrEqual(1);
      for (const s of row(r.row)) expect(s.scene, `row ${r.row}`).toBe(r.scene);
    }
  });
  it("the sub-sets: the street (1, 2, 8, 9, 10), the aerial (3), over the sea (6, 7); the slope (5, 30) and Höfðavík (33, 34)", () => {
    for (const r of [1, 2, 8, 9, 10]) expect(row(r)[0].set, `row ${r}`).toBe("gata");
    expect(row(3)[0].set).toBe("loft");
    for (const r of [6, 7]) expect(row(r)[0].set, `row ${r}`).toBe("sjor");
    for (const r of [5, 30]) expect(row(r)[0].set, `row ${r}`).toBe("brekka");
    for (const r of [33, 34]) expect(row(r)[0].set, `row ${r}`).toBe("fjara");
  });
  it("lights: the street under its lamps, the aerial and the slope at dusk, the dark sea by the moon, the room by its lamps, Höfðavík by day, the sea's food chain under water", () => {
    const want: Record<string, string> = { gata: "gotuljos", loft: "rokkur", sjor: "night", brekka: "rokkur", fjara: "clearday", stofa: "evening", haf: "underwater" };
    for (const s of SHOTS) expect(s.light, `row ${s.row} ${whereOf(s)}`).toBe(want[whereOf(s)]);
    for (const [w, l] of Object.entries(want)) expect(LIGHT_OF[w as keyof typeof LIGHT_OF], w).toBe(l);
  });
  it("keys: from beside the lens's shoulder (|az| 100-130); outdoor ground shots el 22-32 (faces lit), the aerial low (el 14-18), the lamps and the surface from high above", () => {
    for (const s of SHOTS) {
      const k = keyOf(s), w = whereOf(s), tag = `row ${s.row} ${w}`;
      expect(Math.abs(k.az), tag).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), tag).toBeLessThanOrEqual(130);
      if (w === "loft") { expect(k.el, tag).toBeGreaterThanOrEqual(14); expect(k.el, tag).toBeLessThanOrEqual(18); }
      else if (w === "brekka" || w === "fjara") { expect(k.el, tag).toBeGreaterThanOrEqual(22); expect(k.el, tag).toBeLessThanOrEqual(32); }
      else if (w === "gata" || w === "haf") expect(k.el, tag).toBeGreaterThanOrEqual(40);
    }
  });
});

describe("kafli07 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const eyjar = await import("../src/kaflar/kafli07/eyjar");
    const brekka = await import("../src/kaflar/kafli07/brekka");
    const fjara = await import("../src/kaflar/kafli07/fjara");
    const haf = await import("../src/kaflar/kafli07/haf");
    const { buildStofa } = await import("../src/shared/sets/stofa");
    const { buildHeimaeyToday } = await import("../src/kaflar/kafli01/heimaey");
    const island = buildHeimaeyToday().group;
    B = {
      eyjar: (seed) => eyjar.buildEyjar({ seed }),
      brekka: (seed) => brekka.buildBrekka({ seed, island }),
      fjara: (seed) => fjara.buildFjara({ seed }),
      haf: (seed) => haf.buildHaf({ seed }),
      stofa: () => buildStofa({ view: "nott", box: true }),
    };
  }, 120000);
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(7)), b = digest(build(7));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  }, 120000);
  it("the seeded ones (the slope's burrows and tussocks, the beach, the sea floor) change with the seed", () => {
    for (const name of ["brekka", "fjara", "haf"]) expect(digest(B[name](8)), name).not.toEqual(digest(B[name](7)));
  }, 120000);
});

describe("the shared stofa's options for Kafli 7 (opt-in)", () => {
  let S: typeof import("../src/shared/sets/stofa");
  beforeAll(async () => { fakeCanvas(); S = await import("../src/shared/sets/stofa"); });
  it("the box is there exactly when asked for and only adds itself; it stands on the floor at its spot, by the left wall", () => {
    expect(S.buildStofa().getObjectByName("box")).toBeUndefined();
    const g = S.buildStofa({ box: true }), b = g.getObjectByName("box")!;
    expect(b).toBeDefined();
    const bb = new THREE.Box3().setFromObject(b);
    expect(bb.min.y).toBeCloseTo(0, 3);
    expect(bb.min.x).toBeGreaterThan(S.STOFA_ROOM.x0); expect(bb.min.x).toBeLessThan(S.STOFA_ROOM.x0 + 1);
    b.parent!.remove(b);
    expect(digest(g)).toEqual(digest(S.buildStofa()));
  });
  it("the night view changes only the window's picture, never the room", () => {
    const d = S.buildStofa(), n = S.buildStofa({ view: "nott" });
    const map = (g: THREE.Object3D) => ((g.getObjectByName("view") as THREE.Mesh).material as THREE.MeshBasicMaterial).map;
    expect(map(n)).not.toBe(map(d));
    expect(digest(n)).toEqual(digest(d));
  });
});

describe("kafli07 world contract", () => {
  it("the street (rows 1, 2, 8-10): on the pilot's east-west street between its houses; the kids, Amma and the box on the asphalt", () => {
    expect(STREETS_Z).toContain(GATA.street.z);
    for (const p of [GATA.soley, GATA.kari, GATA.amma, GATA.pysja, GATA.land, GATA.box]) {
      expect(Math.abs(p[2] - GATA.street.z), `${p}`).toBeLessThan(4);
      expect(p[1]).toBeCloseTo(LAND_Y, 6);
    }
    const houses = townPlan().filter((h) => Math.abs(h.x - GATA.soley[0]) < 30);
    expect(houses.some((h) => h.z < GATA.street.z - 4)).toBe(true); expect(houses.some((h) => h.z > GATA.street.z + 4)).toBe(true);
    for (const h of houses) expect(Math.abs(h.z - GATA.street.z), "no house on the street").toBeGreaterThan(5);
  });
  it("the street lamps stand along the town's streets, on their edges, at most 40 m apart, never in a house", () => {
    expect(LAMPS.length).toBeGreaterThanOrEqual(12);
    const plan = townPlan();
    for (const [x, z] of LAMPS) {
      const onEW = STREETS_Z.some((sz) => Math.abs(Math.abs(z - sz) - 4.8) < 0.6), onNS = STREETS_X.some((sx) => Math.abs(Math.abs(x - sx) - 4.8) < 0.6);
      expect(onEW || onNS, `${x}, ${z}`).toBe(true);
      for (const h of plan) expect(Math.hypot(h.x - x, h.z - z), `lamp ${x}, ${z}`).toBeGreaterThan(Math.max(h.w, h.d) / 2 + 0.5);
    }
    const near = LAMPS.filter(([, z]) => Math.abs(z - GATA.street.z) < 6).map(([x]) => x).sort((a, b) => a - b);
    expect(near.length).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < near.length; i++) expect(near[i] - near[i - 1]).toBeLessThanOrEqual(40);
    expect(LAMPS.some(([x, z]) => Math.hypot(x - GATA.land[0], z - GATA.land[2]) < 3), "row 8: the chick lands under a lamp").toBe(true);
  });
  it("the parked car stands at the street's edge; the chick hides under it, between its wheels (row 2)", () => {
    const c = GATA.car, p = GATA.pysja;
    expect(Math.abs(c.z - GATA.street.z)).toBeGreaterThan(1.5); expect(Math.abs(c.z - GATA.street.z)).toBeLessThan(3.5);
    expect(Math.abs(p[0] - c.x)).toBeLessThan(1.2); expect(Math.abs(p[2] - c.z)).toBeLessThan(0.7);
  });
  it("the puffin slope: on Heimaklettur's upper grass, its burrows scattered over it, none on top of another", () => {
    const d = Math.hypot((BREKKA.at[0] - HEIMAKLETTUR.x) / HEIMAKLETTUR.ax, (BREKKA.at[2] - HEIMAKLETTUR.z) / HEIMAKLETTUR.az);
    expect(d).toBeLessThan(0.9);
    expect(BURROWS.length).toBeGreaterThanOrEqual(18);
    for (let i = 0; i < BURROWS.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(BURROWS[i][0] - BURROWS[j][0], BURROWS[i][1] - BURROWS[j][1])).toBeGreaterThan(0.9);
  });
  it("Höfðavík: on the island's south coast, the beach running down into the sea", () => {
    expect(coastDist(FJARA.at[0], FJARA.at[2])).toBeGreaterThan(-25); expect(coastDist(FJARA.at[0], FJARA.at[2])).toBeLessThan(25);
    expect(FJARA.at[2]).toBeGreaterThan(500); // the south of the island
    expect(groundAt(FJARA.at[0], FJARA.at[2] - 60)).toBeGreaterThan(0);
  });
  it("the sea: the sunlit surface over the algae near it, the sandeels in mid-water, the sand bottom deep below, far off the island", () => {
    expect(HAF.surface).toBe(0);
    expect(HAF.bottom).toBeLessThan(-10);
    expect(HAF.algae[1]).toBeGreaterThan(HAF.algae[0]); expect(HAF.algae[1]).toBeLessThanOrEqual(-0.5); expect(HAF.algae[0]).toBeGreaterThan(-8);
    expect(HAF.school).toBeLessThan(HAF.algae[0]); expect(HAF.school).toBeGreaterThan(HAF.bottom + 2);
    expect(Math.hypot(HAF.at[0], HAF.at[2])).toBeGreaterThan(3000);
  });
  it("who looks how: the Skotlisti's faces in each row", () => {
    const at = (r: number, k = 0.5) => FACES(r, k);
    expect(at(1).soley).toBe("grin"); expect(at(1).kari).toBe("grin"); expect(at(1).vests).toBe(true); expect(at(1).torch).toBe(true);
    expect(at(4).amma).toBe("smile_closed"); expect(at(4).soley).toBe("smile"); expect(at(4).knit).toBe(true);
    expect(at(10).soley).toBe("smile"); expect(at(10).amma).toBe("relief"); expect(at(10).vests).toBe(true);
    expect(at(12).amma).toBe("neutral"); expect(at(12).album).toBe(true);
    expect(at(13).soley).toBe("whistle"); expect(at(13).sitFloor).toBe(true);
    expect(at(22).kari).toBe("pained"); expect(at(22).nose).toBe(true);
    expect(at(33).soley).toBe("relief_open"); expect(at(33).amma).toBeDefined(); expect(at(33).kari).toBeDefined();
    expect(at(34).soley).toBe("laugh"); expect(at(34).kari).toBe("smile");
    for (const r of [2, 3, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 21, 23, 24, 30]) expect(at(r).soley, `row ${r}`).toBeUndefined();
  });
  it("story state: the chick flies (5-7, 34), lands (8), is put in the box (10); the algae glow and multiply (16), the dead fish sinks (21) and dissolves (24)", () => {
    const st = (r: number, k: number) => { const s = row(r)[0] as ShotDef; return stateOf(s, s.a + Math.round(k * (s.b - s.a - 1))); };
    expect(st(5, 1).fly).toBeGreaterThan(st(5, 0).fly);
    expect(st(8, 1).fly).toBeLessThan(st(8, 0).fly + 1e-9);
    expect(st(16, 1).bloom).toBeGreaterThan(st(16, 0).bloom);
    expect(st(21, 1).sink).toBeGreaterThan(st(21, 0).sink);
    expect(st(24, 1).dissolve).toBeGreaterThan(st(24, 0).dissolve);
    expect(st(23, 0.5).dissolve).toBe(0);
  });
});

describe("kafli07 World: per-draw writes are safe (the guard on the posed World)", () => {
  it("in every shot, every mesh that shares a material some mesh hooks is hooked too", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli07/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS) { W.update(s.id, s.a + 10, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.set ?? ""}`); }
  }, 240000);
});

describeDaylightChapter({
  nn: "07",
  story: async () => {
    const st = await import("../src/kaflar/kafli07/story"), g = await import("../src/kaflar/kafli07/geo");
    return { SHOTS: st.SHOTS, dofAt: st.dofAt, keyOf: g.keyOf as never };
  },
  world: async () => import("../src/kaflar/kafli07/world"),
  // the room and the sea's floor are not outdoors; the street and the sea by night keep the night's own lights
  indoor: (s) => s.scene === "stofa" || s.scene === "haf",
  exempt: (s) => s.set === "gata" || s.set === "sjor",
  aerial: [3],
});
