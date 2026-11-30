// The shared set `herbergi` (src/shared/sets/herbergi.ts, Task 3.1): Sóley's room in Akureyri, built from an option
// object so chapters 3, 5 and 10 each ask for their own (autumn or winter outside, the lamp, the radiator, the torch)
// without editing the set. The options are opt-in: a part is there exactly when asked for, the defaults never move,
// and the same options always give the same room. The layout constants the chapters stage on agree with the room.
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";

type Mod = typeof import("../src/shared/sets/herbergi");
let H: Mod;
const base = { seed: 3, season: "haust", city: "akureyri", lamp: false, radiator: false, torch: false } as const;
const names = (g: THREE.Object3D) => { const s = new Set<string>(); g.traverse((o) => o.name && s.add(o.name)); return s; };

beforeAll(async () => { fakeCanvas(); H = await import("../src/shared/sets/herbergi"); });

describe("herbergi options", () => {
  it("the same options give the same room", () => {
    expect(digest(H.buildHerbergi({ ...base, lamp: true }))).toEqual(digest(H.buildHerbergi({ ...base, lamp: true })));
  });
  it("the lamp, the radiator and the torch are there exactly when asked for", () => {
    for (const part of ["lamp", "radiator", "torch"] as const) {
      expect(names(H.buildHerbergi(base)).has(part), `${part} off`).toBe(false);
      expect(names(H.buildHerbergi({ ...base, [part]: true })).has(part), `${part} on`).toBe(true);
    }
  });
  it("every room has the bed and its duvet, the window and its view, the door with its metal handle, the light switch and the ceiling lamp", () => {
    const n = names(H.buildHerbergi(base));
    for (const part of ["bed", "duvet", "window", "view", "door", "handle", "switch", "ceilingLamp", "fairy"]) expect(n.has(part), part).toBe(true);
  });
  it("an option only adds its own part: the rest of the room is untouched", () => {
    const strip = (g: THREE.Object3D, part: string) => { const o = g.getObjectByName(part); o?.parent?.remove(o); return digest(g); };
    expect(strip(H.buildHerbergi({ ...base, radiator: true }), "radiator")).toEqual(digest(H.buildHerbergi(base)));
    expect(strip(H.buildHerbergi({ ...base, torch: true }), "torch")).toEqual(digest(H.buildHerbergi(base)));
  });
  it("the season changes only the view through the window (autumn dusk or winter snow), never the room", () => {
    const a = H.buildHerbergi(base), w = H.buildHerbergi({ ...base, season: "vetur" });
    const viewMap = (g: THREE.Object3D) => ((g.getObjectByName("view") as THREE.Mesh).material as THREE.MeshBasicMaterial).map;
    expect(viewMap(a)).not.toBe(viewMap(w));
    const strip = (g: THREE.Object3D) => { const o = g.getObjectByName("view")!; o.parent!.remove(o); return digest(g); };
    expect(strip(w)).toEqual(strip(a));
  });
});

describe("herbergi options for Kafli 5 (opt-in: glass in the window, the house's outside round it)", () => {
  it("the pane and the outside are there exactly when asked for; each only adds its own part", () => {
    expect(names(H.buildHerbergi(base)).has("pane")).toBe(false);
    expect(names(H.buildHerbergi(base)).has("outside")).toBe(false);
    const strip = (g: THREE.Object3D, part: string) => { const o = g.getObjectByName(part); expect(o, part).toBeDefined(); o!.parent!.remove(o!); return digest(g); };
    expect(strip(H.buildHerbergi({ ...base, pane: "frost" }), "pane")).toEqual(digest(H.buildHerbergi(base)));
    expect(strip(H.buildHerbergi({ ...base, pane: "clear" }), "pane")).toEqual(digest(H.buildHerbergi(base)));
    expect(strip(H.buildHerbergi({ ...base, outside: { wall: "#3f6fa8", snow: true } }), "outside")).toEqual(digest(H.buildHerbergi(base)));
  });
  it("the pane fills the window's hole in the back wall; it is glass, not a thing: never inked, never written to depth; frost only changes its picture", async () => {
    const { NOINK } = await import("../src/shared/look/ink");
    const { WINDOW, ROOM } = H;
    const f = H.buildHerbergi({ ...base, pane: "frost" }).getObjectByName("pane") as THREE.Mesh, c = H.buildHerbergi({ ...base, pane: "clear" }).getObjectByName("pane") as THREE.Mesh;
    const box = new THREE.Box3().setFromObject(f);
    expect(box.min.x).toBeGreaterThanOrEqual(WINDOW.x0 - 0.01); expect(box.max.x).toBeLessThanOrEqual(WINDOW.x1 + 0.01);
    expect(box.min.y).toBeGreaterThanOrEqual(WINDOW.y0 - 0.01); expect(box.max.y).toBeLessThanOrEqual(WINDOW.y1 + 0.01);
    expect(box.max.z).toBeLessThan(ROOM.z0); expect(box.min.z).toBeGreaterThan(ROOM.z0 - 0.2);
    for (const m of [f, c]) { expect(m.layers.mask).toBe(1 << NOINK); expect((m.material as THREE.Material).depthWrite).toBe(false); expect((m.material as THREE.Material).transparent).toBe(true); }
    expect((f.material as THREE.MeshLambertMaterial).map).not.toBe((c.material as THREE.MeshLambertMaterial).map);
  });
  it("the outside is the house's wall round the window (its outer face toward the garden), the outer sill under the window, snow on it when asked", () => {
    const { WINDOW, ROOM } = H;
    const o = H.buildHerbergi({ ...base, outside: { wall: "#3f6fa8", snow: true } }).getObjectByName("outside")!;
    const box = new THREE.Box3().setFromObject(o);
    expect(box.min.x).toBeLessThan(ROOM.x0 - 1); expect(box.max.x).toBeGreaterThan(ROOM.x1 + 1);   // wider than the room
    expect(box.max.y).toBeGreaterThan(ROOM.h + 1);                                                   // up past its ceiling
    expect(box.min.z).toBeLessThan(ROOM.z0 - 0.15);                                                  // out in front of the back wall
    expect(o.getObjectByName("outerSill")).toBeDefined();
    expect(o.getObjectByName("snow")).toBeDefined();
    expect(H.buildHerbergi({ ...base, outside: { wall: "#3f6fa8", snow: false } }).getObjectByName("outside")!.getObjectByName("snow")).toBeUndefined();
    const sill = new THREE.Box3().setFromObject(o.getObjectByName("outerSill")!);
    expect(sill.max.y).toBeLessThanOrEqual(WINDOW.y0 + 0.01); expect(sill.min.z).toBeLessThan(ROOM.z0 - 0.2);
  });
});

describe("herbergi layout", () => {
  it("the bed stands against the back wall inside the room; its mattress top is a sitting height", () => {
    const { ROOM, BED } = H;
    expect(BED.z0).toBeCloseTo(ROOM.z0, 6);
    expect(BED.x0).toBeGreaterThanOrEqual(ROOM.x0); expect(BED.x1).toBeLessThanOrEqual(ROOM.x1);
    expect(BED.top).toBeGreaterThan(0.4); expect(BED.top).toBeLessThan(0.65);
  });
  it("the radiator sits under the window, the floor in front of it clear of the bed (chapter 10 sits there)", () => {
    const { WINDOW, RADIATOR, BED } = H;
    expect(RADIATOR.x0).toBeGreaterThanOrEqual(WINDOW.x0 - 0.1); expect(RADIATOR.x1).toBeLessThanOrEqual(WINDOW.x1 + 0.1);
    expect(RADIATOR.y1).toBeLessThan(WINDOW.y0);
    expect(WINDOW.x0).toBeGreaterThan(BED.x1);
  });
  it("the door's handle is on the door, the switch on the wall beside it at hand height", () => {
    const { DOOR, HANDLE, SWITCH, ROOM } = H;
    expect(HANDLE[0]).toBeCloseTo(ROOM.x0, 0);
    expect(HANDLE[2]).toBeGreaterThan(DOOR.z0); expect(HANDLE[2]).toBeLessThan(DOOR.z1);
    expect(HANDLE[1]).toBeGreaterThan(0.85); expect(HANDLE[1]).toBeLessThan(1.15);
    expect(SWITCH[2] < DOOR.z0 || SWITCH[2] > DOOR.z1).toBe(true);
    expect(SWITCH[1]).toBeGreaterThan(1.0); expect(SWITCH[1]).toBeLessThan(1.4);
  });
  it("evening (Task 3.1 round 2): the walls are a dusky mid-dark blue (sRGB luma <= 0.38), so the lamp's pool reads on them", async () => {
    const { kmat } = await import("../src/shared/kit/batch");
    H.buildHerbergi({ ...base, lamp: true });
    const c = kmat("set:herbergi:wall", () => ({})).color.clone().convertLinearToSRGB();
    expect(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b).toBeLessThanOrEqual(0.38);
  });
  it("the lamp throws a warm pool on the back wall behind it, glowing with the lamp (per room, per draw), never outlined; no lamp, no pool", async () => {
    const { NOINK } = await import("../src/shared/look/ink");
    expect(H.buildHerbergi(base).getObjectByName("lampPool")).toBeUndefined();
    const a = H.buildHerbergi({ ...base, lamp: true }), p = a.getObjectByName("lampPool") as THREE.Mesh, m = p.material as THREE.MeshBasicMaterial;
    expect(p.layers.mask).toBe(1 << NOINK);
    expect(m.blending).toBe(THREE.AdditiveBlending); expect(m.depthWrite).toBe(false);
    const box = new THREE.Box3().setFromObject(p), mid = box.getCenter(new THREE.Vector3());
    expect(Math.abs(mid.z - H.ROOM.z0)).toBeLessThan(0.02);                              // on the back wall
    expect(Math.abs(mid.x - H.LAMP[0])).toBeLessThan(0.15); expect(Math.abs(mid.y - H.LAMP[1])).toBeLessThan(0.3);
    expect(box.max.x - box.min.x).toBeGreaterThan(0.8);                                   // a pool, not a dot
    const draw = () => { p.onBeforeRender({} as THREE.WebGLRenderer, new THREE.Scene(), new THREE.PerspectiveCamera(), p.geometry, m, null as never); return m.opacity; };
    H.setHerbergi(a, { lamp: 0 }); expect(draw()).toBe(0);
    H.setHerbergi(a, { lamp: 1 }); const on = draw(); expect(on).toBeGreaterThan(0.2);
    H.setHerbergi(a, { lamp: 1.6 }); expect(draw()).toBeGreaterThan(on);
  });
  it("setHerbergi turns the lights on and off per room (two rooms on a page keep their own)", () => {
    const a = H.buildHerbergi({ ...base, lamp: true }), b = H.buildHerbergi({ ...base, lamp: true });
    H.setHerbergi(a, { lamp: 1, ceiling: 0, fairy: 1 }); H.setHerbergi(b, { lamp: 0, ceiling: 1, fairy: 0 });
    expect(a.userData.glow).toMatchObject({ lamp: 1, ceiling: 0, fairy: 1 });
    expect(b.userData.glow).toMatchObject({ lamp: 0, ceiling: 1, fairy: 0 });
  });
});
