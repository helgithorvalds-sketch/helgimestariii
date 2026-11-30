// Task 7.1's shared moves (on first reuse, never copied; each a pure move, Kafli 1's pixels byte-identical by
// tools/regress.sh and by cmp of its living-room stills):
//  - Amma's living room, from Kafli 1's build.ts (and its spots from geo.ts, the hug spot from stofa.ts) to the shared
//    set shared/sets/stofa.ts (its layout in stofa-geo.ts, its painted window view in stofa-paint.ts).
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";

beforeAll(() => fakeCanvas());

describe("stofa moved to shared/sets/stofa.ts", () => {
  it("Kafli 1's spots in the room are the very numbers they were (the shared set's spots, placed at STOFA)", async () => {
    const g = await import("../src/kaflar/kafli01/geo");
    expect(g.STOFA).toEqual([0, 0, 4000]);
    expect(g.SOLEY_SPOT).toEqual([0 - 0.6, 0, 4000 + 0.78]);
    expect(g.KARI_SPOT).toEqual([0 + 0.6, 0, 4000 + 0.88]);
    expect(g.AMMA_SOFA).toEqual([0, 0 + 0.42 - 0.095, 4000 + 1.27]);
    expect(g.PHOTO).toEqual([0, 0 + 0.98, 4000 + 1.52]);
    expect(g.HUG_SPOT).toEqual([0 + -0.56, 0 + 0, 4000 + 1.34]);
  });
  it("Kafli 1's fxWindowView is the shared one (a re-export, not a copy)", async () => {
    const k1 = await import("../src/kaflar/kafli01/fx"), sh = await import("../src/shared/sets/stofa-paint");
    expect(typeof sh.fxWindowView).toBe("function");
    expect(k1.fxWindowView).toBe(sh.fxWindowView);
  });
  it("the room is built at the set's origin, the same every time; its window's view is named", async () => {
    const { buildStofa, STOFA_ROOM } = await import("../src/shared/sets/stofa");
    const a = buildStofa(), b = buildStofa();
    expect(digest(a)).toEqual(digest(b));
    expect(a.position.toArray()).toEqual([0, 0, 0]);
    const box = new THREE.Box3().setFromObject(a);
    expect(box.min.x).toBeCloseTo(STOFA_ROOM.x0 - 0.2, 6); expect(box.min.z).toBeLessThan(STOFA_ROOM.z0);
    expect(a.getObjectByName("view")).toBeDefined();
  });
});

//  - Heimaey today, importable through kaflar/kafli01/heimaey.ts: the pilot's own geography and builders, re-exported
//    unchanged (the same functions and numbers, not copies), and the island put together from them.
describe("Heimaey today through kafli01/heimaey.ts", () => {
  it("re-exports the pilot's own geography and builders (the very same objects)", async () => {
    const H = await import("../src/kaflar/kafli01/heimaey"), geo = await import("../src/kaflar/kafli01/geo"), build = await import("../src/kaflar/kafli01/build"), deck = await import("../src/kaflar/kafli01/deck");
    for (const k of ["LAND_Y", "QUAY", "HARBOUR_MOUTH", "ELDFELL", "HELGAFELL", "HEIMAKLETTUR", "MOLE_W", "MOLE_E", "LAVA_STOP", "lavaLobe", "boatsAt", "onMole"] as const) expect(H[k], k).toBe(geo[k]);
    for (const k of ["COAST", "coastDist", "groundAt", "STREETS_X", "STREETS_Z", "townPlan", "buildSea", "buildIsland", "buildTown", "buildHarbour", "buildMountains", "buildEldfellToday", "LavaLobe", "lavaTodayMat"] as const) expect(H[k], k).toBe(build[k]);
    expect(H.boatMatrix).toBe(deck.boatMatrix);
  });
  it("buildHeimaeyToday: the same island every time, today's Eldfell and the mossy new land, no ash", async () => {
    const { buildHeimaeyToday, lavaTodayMat } = await import("../src/kaflar/kafli01/heimaey");
    const a = buildHeimaeyToday(), b = buildHeimaeyToday();
    expect(digest(a.group)).toEqual(digest(b.group));
    expect(a.newLand.material).toBe(lavaTodayMat());
    expect(a.group.children).toContain(a.sea); expect(a.group.children).toContain(a.ground); expect(a.group.children).toContain(a.eldfell);
    let ash = 0; a.group.traverse((o) => { if (o.name === "ash") ash++; });
    expect(ash).toBe(0);
  }, 60000);
});

//  - the sea's effects, from Kafli 1's fx.ts (the glints on rippled water, a whitecap, a boat's wake) and cast.ts (the
//    path of glints toward the lens) to shared/look/fx-world.ts, beside the steam that moved there in Kafli 4.
describe("the sea's effects moved to shared/look/fx-world.ts", () => {
  it("Kafli 1's fxGlints, fxWhitecap and fxWake are the shared ones (re-exports, not copies)", async () => {
    const k1 = await import("../src/kaflar/kafli01/fx"), sh = await import("../src/shared/look/fx-world");
    for (const k of ["fxGlints", "fxWhitecap", "fxWake"] as const) { expect(typeof sh[k], k).toBe("function"); expect(k1[k], k).toBe(sh[k]); }
  });
  it("seaPath lays its glint cards from the point toward the lens, flat and additive, fading as they come", async () => {
    const { seaPath } = await import("../src/shared/look/fx-world");
    const out = { places: [], fx: [] as { x: number; z: number; flat?: boolean; mode?: string; opacity?: number; key: string }[] };
    seaPath(out as never, { pos: new THREE.Vector3(0, 10, 100) }, 0, 0, 90, 10, [1, 1, 1], 4, 0.8);
    expect(out.fx.length).toBe(10);
    out.fx.forEach((g, k) => { expect(g.flat).toBe(true); expect(g.mode).toBe("add"); expect(g.x).toBeCloseTo(0, 9); expect(g.z).toBeCloseTo(4.5 + 9 * k, 9); if (k) expect(g.opacity!).toBeLessThan(out.fx[k - 1].opacity!); });
    expect(out.fx[0].key).toBe("glints1");
  });
});

//  - the car, from Kafli 2's sets.ts to shared/kit/car.ts (Kafli 7's car parked on the street): Kafli 2 re-exports it;
//    its default is Kafli 2's mustard car to the vertex, a body colour is an option.
describe("the car moved to shared/kit/car.ts", () => {
  it("Kafli 2's buildCar is the shared one; the default car is the same every time; a colour only changes the body's material", async () => {
    const k2 = await import("../src/kaflar/kafli02/sets"), kit = await import("../src/shared/kit/car");
    expect(k2.buildCar).toBe(kit.buildCar);
    const a = kit.buildCar({ seed: 2 }), b = kit.buildCar(), c = kit.buildCar({ body: "#3f6fa8" });
    expect(digest(a)).toEqual(digest(b)); expect(digest(c)).toEqual(digest(a));
    const cols = (g: THREE.Object3D) => { const s: string[] = []; g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial; if ((o as THREE.Mesh).isMesh) s.push(m.color.getHexString()); }); return s; };
    expect(cols(a)).toContain("dca23a"); expect(cols(c)).toContain("3f6fa8"); expect(cols(c)).not.toContain("dca23a");
    for (const n of ["glass", "front"]) expect(a.getObjectByName(n), n).toBeDefined();
  });
});
