// The shared set `eldhus` (src/shared/sets/eldhus.ts, Task 4.1): Kári's kitchen in Akureyri, built from an option
// object so chapters 4, 6, 8 and 9 each ask for their own (the door frame's pencil marks, the stove, what is on the
// table, the season through the window) without editing the set. The options are opt-in: a part is there exactly when
// asked for, the rest of the kitchen never moves, and the layout constants the chapters stage on agree with the room.
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";

type Mod = typeof import("../src/shared/sets/eldhus");
let E: Mod;
const base = { seed: 4, marks: false, stove: false, table: "tomt", view: "vetur" } as const;
const names = (g: THREE.Object3D) => { const s = new Set<string>(); g.traverse((o) => o.name && s.add(o.name)); return s; };
const strip = (g: THREE.Object3D, ...parts: string[]) => { for (const p of parts) { const o = g.getObjectByName(p); o?.parent?.remove(o); } return digest(g); };

beforeAll(async () => { fakeCanvas(); E = await import("../src/shared/sets/eldhus"); });

describe("eldhus options", () => {
  it("the same options give the same kitchen", () => {
    expect(digest(E.buildEldhus({ ...base, stove: true, marks: true }))).toEqual(digest(E.buildEldhus({ ...base, stove: true, marks: true })));
  });
  it("the stove and the door frame's pencil marks are there exactly when asked for", () => {
    for (const part of ["stove", "marks"] as const) {
      expect(names(E.buildEldhus(base)).has(part), `${part} off`).toBe(false);
      expect(names(E.buildEldhus({ ...base, [part]: true })).has(part), `${part} on`).toBe(true);
    }
  });
  it("the table: empty, or the soda water (a bottle, a glass with ice, a box of blocks), or the pancakes", () => {
    expect(names(E.buildEldhus(base)).has("tableItems")).toBe(false);
    const soda = names(E.buildEldhus({ ...base, table: "sodavatn" }));
    for (const p of ["tableItems", "bottle", "glass", "blocks"]) expect(soda.has(p), p).toBe(true);
    const pan = names(E.buildEldhus({ ...base, table: "pankokur" }));
    for (const p of ["tableItems", "pancakes"]) expect(pan.has(p), p).toBe(true);
    expect(pan.has("bottle")).toBe(false);
  });
  it("every kitchen has its sink and tap under the window, the counter, the table, the door frame and the ceiling lamp", () => {
    const n = names(E.buildEldhus(base));
    for (const part of ["sink", "tap", "window", "view", "counter", "table", "doorFrame", "ceilingLamp", "fridge"]) expect(n.has(part), part).toBe(true);
  });
  it("an option only adds its own part: the rest of the kitchen is untouched", () => {
    const plain = digest(E.buildEldhus(base));
    expect(strip(E.buildEldhus({ ...base, marks: true }), "marks")).toEqual(plain);
    expect(strip(E.buildEldhus({ ...base, stove: true }), "stove")).toEqual(plain);
    expect(strip(E.buildEldhus({ ...base, table: "sodavatn" }), "tableItems")).toEqual(plain);
    expect(strip(E.buildEldhus({ ...base, table: "pankokur" }), "tableItems")).toEqual(plain);
  });
  it("the view changes only what is seen through the window", () => {
    const viewMap = (g: THREE.Object3D) => ((g.getObjectByName("view") as THREE.Mesh).material as THREE.MeshBasicMaterial).map;
    const a = E.buildEldhus(base), b = E.buildEldhus({ ...base, view: "sumar" });
    expect(viewMap(a)).not.toBe(viewMap(b));
    expect(strip(a, "view")).toEqual(strip(b, "view"));
  });
});

describe("eldhus layout", () => {
  it("the sink is under the window in the counter along the back wall; the tap's mouth hangs over the basin", () => {
    const { ROOM, WINDOW, SINK, TAP_MOUTH, COUNTER } = E;
    expect(COUNTER.z0).toBeCloseTo(ROOM.z0, 6);
    expect(SINK.x0).toBeGreaterThanOrEqual(WINDOW.x0 - 0.2); expect(SINK.x1).toBeLessThanOrEqual(WINDOW.x1 + 0.2);
    expect(TAP_MOUTH[0]).toBeGreaterThan(SINK.x0); expect(TAP_MOUTH[0]).toBeLessThan(SINK.x1);
    expect(TAP_MOUTH[2]).toBeGreaterThan(SINK.z0); expect(TAP_MOUTH[2]).toBeLessThan(SINK.z1);
    expect(TAP_MOUTH[1]).toBeGreaterThan(COUNTER.top + 0.1);
    expect(WINDOW.y0).toBeGreaterThan(COUNTER.top);
  });
  it("the door frame is in the left wall; its marks climb with the years (chapter 9 measures Kári on it)", () => {
    const { ROOM, DOOR, MARKS } = E;
    expect(DOOR.x).toBeCloseTo(ROOM.x0, 6);
    expect(MARKS.length).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < MARKS.length; i++) { expect(MARKS[i].year).toBeGreaterThan(MARKS[i - 1].year); expect(MARKS[i].h).toBeGreaterThan(MARKS[i - 1].h); }
    for (const m of MARKS) { expect(m.h).toBeGreaterThan(0.7); expect(m.h).toBeLessThan(1.7); }
  });
  it("the people's spots are on the floor inside the room, clear of the counter and the table", () => {
    const { ROOM, SPOTS, COUNTER, TABLE } = E;
    for (const [k, p] of Object.entries(SPOTS)) {
      expect(p[0], k).toBeGreaterThan(ROOM.x0); expect(p[0], k).toBeLessThan(ROOM.x1);
      expect(p[2], k).toBeGreaterThan(COUNTER.z1); expect(p[2], k).toBeLessThan(ROOM.z1);
      const inTable = p[0] > TABLE.x0 && p[0] < TABLE.x1 && p[2] > TABLE.z0 && p[2] < TABLE.z1;
      expect(inTable, k).toBe(false);
    }
  });
});

describe("eldhus round 1: the marks are data, the seats", () => {
  it("marks: any list of marks (who, height, label); the default list is Kári's; the data changes only the marks' texture", () => {
    const { DEFAULT_MARKS } = E;
    expect(DEFAULT_MARKS.every((m) => m.who === "kari")).toBe(true);
    const k = E.buildEldhus({ ...base, marks: true }), d = E.buildEldhus({ ...base, marks: DEFAULT_MARKS });
    const tex = (g: THREE.Object3D) => ((g.getObjectByName("marks") as THREE.Mesh).material as THREE.MeshLambertMaterial).map;
    expect(tex(d)).toBe(tex(k)); // marks: true is the default list
    const ch9 = [...DEFAULT_MARKS, { who: "soley" as const, h: 1.5, label: "2025" }, { who: "pabbi" as const, h: 1.98, label: "PABBI" }];
    const n = E.buildEldhus({ ...base, marks: ch9 });
    expect(tex(n)).not.toBe(tex(k));
    expect(strip(n, "marks")).toEqual(strip(k, "marks"));
  });
  it("the jamb's frame for a live line (MARKS_AT: its face's x, its middle z, its foot y)", () => {
    expect(E.MARKS_AT[0]).toBeCloseTo(E.ROOM.x0 + 0.026, 6);
    expect(E.MARKS_AT[2]).toBeGreaterThan(E.DOOR.z1);
  });
  it("chairs: 2 by default; 4 adds two (its own part); a seat per chair, on the chairs at the table", () => {
    expect(names(E.buildEldhus(base)).has("moreChairs")).toBe(false);
    const four = E.buildEldhus({ ...base, chairs: 4 });
    expect(names(four).has("moreChairs")).toBe(true);
    expect(strip(four, "moreChairs")).toEqual(digest(E.buildEldhus(base)));
    expect(E.seats(2).length).toBe(2); expect(E.seats(4).length).toBe(4);
    for (const s of E.seats(4)) {
      expect(s.at[1]).toBeGreaterThan(0.4); expect(s.at[1]).toBeLessThan(0.55);
      expect(Math.hypot(s.at[0] - (E.TABLE.x0 + E.TABLE.x1) / 2, s.at[2] - (E.TABLE.z0 + E.TABLE.z1) / 2)).toBeLessThan(1.0);
    }
  });
});
