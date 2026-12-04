// Auraráð Kafli 1's world (Recipe W): the timeline's 3D shots stand in their places and lights (Leikjabúðin inside, the
// street by day and at dusk, Amma's living room; tests/kafli01.story.test.ts checks the timing), every new set builder is
// deterministic for a fixed seed, the posed World's per-draw writes are safe, the street opts into the daylight pack,
// and the world's contract behaves as the story needs: the street's pavements, houses, lamps and cars where a street
// has them; the shop's counter, display and Kári in front of it; the room's seats; the signs in full Icelandic; and who
// looks how in each scene.
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { describeDaylightChapter } from "./helpers/daylight";
import { SHOTS, TOTAL, is3D, walkAt } from "../src/kaflar/kafli01/story";
import {
  FACES, keyOf, stateOf, lightOf, whereOf, akey, STREET, CROSS, SKOLI, SLOKKVISTOD, BUD, HOUSES, HOUSE_SETBACK, LAMPS, lampHead, CARS, GATA,
  KERB, ROOM, COUNTER, SCREEN, SHOP, VERSLUN, STOFA, ROOM_SPOTS, PRICE, SHOP_NAME, ESJA, HORIZON, type ShotDef,
} from "../src/kaflar/kafli01/geo";
import { STOFA_SPOTS } from "../src/shared/sets/stofa-geo";

const row = (r: number) => SHOTS.filter((s) => s.row === r);

describe("kafli01 timeline's 3D shots", () => {
  const D3 = SHOTS.filter((s) => s.scene !== "bord");
  it("the 3D rows of the Skotlisti, each in its place: the street by day (1, 2, 8, 9, 14) and at dusk (39), the shop (3, 6), the room (18, 24, 25, 31, 32)", () => {
    expect(D3.map((s) => [s.row, s.scene, !!s.dusk])).toEqual([[1, "gata", false], [2, "gata", false], [3, "verslun", false], [6, "verslun", false], [8, "gata", false],
      [9, "gata", false], [14, "gata", false], [18, "stofa", false], [24, "stofa", false], [25, "stofa", false], [31, "stofa", false], [32, "stofa", false], [39, "gata", true]]);
    for (const s of SHOTS) expect(is3D(s.id), `row ${s.row}`).toBe(s.scene !== "bord");
  });
  it("lights: the shop under its warm lamps, the street by day and at dusk in the daylight pack, the room by day", () => {
    const want = { verslun: "salur", gata: "clearday", stofa: "day" } as Record<string, string>;
    for (const s of D3) { expect(s.light, `row ${s.row}`).toBe(s.dusk ? "rokkur" : want[s.scene]); expect(lightOf(s)).toBe(s.light); }
  });
  it("keys: from beside the lens's shoulder (|az| 100-130); the street el 22-32 (faces lit)", () => {
    for (const s of D3) {
      const k = keyOf(s), tag = `row ${s.row}`;
      expect(Math.abs(k.az), tag).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), tag).toBeLessThanOrEqual(130);
      if (whereOf(s) === "gata") { expect(k.el, tag).toBeGreaterThanOrEqual(22); expect(k.el, tag).toBeLessThanOrEqual(32); }
    }
  });
});

describe("kafli01 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const gata = await import("../src/kaflar/kafli01/gata");
    const verslun = await import("../src/kaflar/kafli01/verslun");
    const { buildStofa } = await import("../src/shared/sets/stofa");
    B = { gata: (seed) => gata.buildGata({ seed }), verslun: (seed) => verslun.buildVerslun({ seed }), stofa: () => buildStofa() };
  }, 120000);
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(1)), b = digest(build(1));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  }, 120000);
  it("the seeded ones (the street's houses and gardens, the shop's shelves) change with the seed", () => {
    expect(digest(B.gata(2))).not.toEqual(digest(B.gata(1)));
  }, 120000);
  it("the street's dusk lives on its own materials: the lamp heads, their pools and the lit windows, never the kit's", async () => {
    const { buildGata, setGata } = await import("../src/kaflar/kafli01/gata");
    const { glassLitMat } = await import("../src/shared/kit/houses");
    const g = buildGata({ seed: 1 }), lit = glassLitMat(), before = lit.emissiveIntensity;
    let shared = 0;
    g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.material === lit) shared++; });
    expect(shared, "no mesh keeps the kit's page-wide lit glass").toBe(0);
    setGata(g, 1);
    expect(lit.emissiveIntensity).toBe(before);
    expect((g.getObjectByName("pool0") as THREE.Mesh).visible).toBe(true);
    // at dusk every home has a lamp on: the dark windows and the far houses' bands glow too (this World's own)
    expect(g.userData.dim.emissiveIntensity).toBeGreaterThan(0.5);
    expect(g.userData.farGlass.emissiveIntensity).toBeGreaterThan(0.5);
    setGata(g, 0);
    expect(g.userData.dim.emissiveIntensity).toBe(0);
    expect((g.getObjectByName("pool0") as THREE.Mesh).visible).toBe(false);
  });
});

describe("kafli01 world contract", () => {
  it("cache keys are this chapter's own (a01:), never the pilot's k1:", () => {
    expect(akey("grass")).toBe("a01:grass");
  });
  it("the street: pavements raised a kerb over the asphalt either side; the houses behind their gardens, none on the street or in the shop or the fire station", () => {
    expect(KERB).toBeGreaterThan(0.08); expect(KERB).toBeLessThan(0.2);
    expect(STREET.walk).toBeGreaterThan(STREET.z1 + 1.5);
    expect(HOUSES.filter((h) => h.side === 1).length).toBeGreaterThanOrEqual(6); expect(HOUSES.filter((h) => h.side === -1).length).toBeGreaterThanOrEqual(6);
    for (const h of HOUSES) {
      expect(HOUSE_SETBACK).toBeGreaterThan(STREET.walk + 2);
      if (h.side === 1) {
        expect(Math.abs(h.x - BUD.x), `house ${h.x}`).toBeGreaterThan(BUD.w / 2 + 4);
        expect(Math.abs(h.x - SLOKKVISTOD.x), `house ${h.x}`).toBeGreaterThan(SLOKKVISTOD.w / 2 + 4);
      }
      expect(h.x).toBeGreaterThan(CROSS.x + CROSS.half + 4);
    }
  });
  it("the school stands across the street's end, the fire station and the shop on its south side behind the pavement", () => {
    expect(SKOLI.x).toBeLessThan(CROSS.x - CROSS.half);
    expect(Math.abs(SKOLI.z)).toBeLessThan(SKOLI.w / 4);
    expect(SLOKKVISTOD.z).toBeGreaterThanOrEqual(STREET.walk); expect(BUD.z).toBeGreaterThanOrEqual(STREET.walk);
    expect(SLOKKVISTOD.x).toBeLessThan(BUD.x - 20);
    expect(ESJA.x).toBeLessThan(-2000); expect(HORIZON).toBeGreaterThanOrEqual(Math.abs(ESJA.x));
  });
  it("the street lamps stand on the kerb edge every 18 m, alternating sides, their heads over the asphalt", () => {
    expect(LAMPS.length).toBeGreaterThanOrEqual(8);
    for (const L of LAMPS) {
      expect(Math.abs(Math.abs(L[1]) - STREET.z1)).toBeLessThan(0.8);
      const h = lampHead(L);
      expect(h[2]).toBeGreaterThan(STREET.z0); expect(h[2]).toBeLessThan(STREET.z1);
      expect(h[1]).toBeGreaterThan(5);
    }
    for (let i = 1; i < LAMPS.length; i++) expect(LAMPS[i - 1][0] - LAMPS[i][0]).toBeLessThanOrEqual(20);
  });
  it("the parked cars stand on the asphalt at the kerb", () => {
    for (const c of CARS) { expect(Math.abs(c.z)).toBeGreaterThan(1.5); expect(Math.abs(c.z)).toBeLessThan(STREET.z1 - 0.9); }
  });
  it("Kári on the street: on the south pavement by the shop (3), and walking home along it toward the lens (4, the lens looking east up the street)", () => {
    expect(GATA.kari[1]).toBeCloseTo(KERB, 6);
    expect(GATA.kari[2]).toBeGreaterThan(STREET.z1 + 0.3); expect(GATA.kari[2]).toBeLessThan(STREET.walk - 0.3);
    expect(Math.abs(GATA.kari[0] - BUD.x)).toBeLessThan(BUD.w / 2);
    const a = walkAt(0), b = walkAt(1);
    for (const p of [a, b]) { expect(p[2]).toBeGreaterThan(STREET.z1 + 0.3); expect(p[2]).toBeLessThan(STREET.walk - 0.3); expect(p[1]).toBeCloseTo(KERB, 6); }
    expect(b[0]).toBeLessThan(a[0]); // west along the pavement, toward the lens looking up the street (east) at the dusk horizon
    for (const L of LAMPS) for (const p of [GATA.kari, a, b]) expect(Math.hypot(L[0] - p[0], L[1] - p[2]), "nobody stands in a lamp's pole").toBeGreaterThan(0.8);
  });
  it("the shop: the counter inside the room, its display on it facing the floor; Kári on the floor in front of the counter, clear of it", () => {
    expect(COUNTER.x0).toBeGreaterThan(ROOM.x0); expect(COUNTER.x1).toBeLessThan(ROOM.x1); expect(COUNTER.z0).toBeGreaterThan(ROOM.z0);
    const [sx, sy, sz] = SCREEN.at;
    expect(sx).toBeGreaterThan(COUNTER.x0); expect(sx).toBeLessThan(COUNTER.x1);
    expect(sz).toBeGreaterThan(COUNTER.z0); expect(sz).toBeLessThan(COUNTER.z1);
    expect(sy - SCREEN.h / 2).toBeGreaterThan(COUNTER.h);
    const k = SHOP.kari;
    expect(k[1]).toBe(0);
    expect(k[2] - VERSLUN[2]).toBeGreaterThan(COUNTER.z1 + 0.5);
    expect(Math.hypot(VERSLUN[0], VERSLUN[2])).toBeGreaterThan(3000);
  });
  it("the signs and the price are in full Icelandic", () => {
    expect(SHOP_NAME).toBe("LEIKJABÚÐIN");
    expect(PRICE).toBe("10.000 kr.");
  });
  it("the room: Amma in her armchair, the kids on the sofa's seat, side by side, clear of her", () => {
    expect(ROOM_SPOTS.amma).toEqual([STOFA[0] + STOFA_SPOTS.amma[0], STOFA[1] + STOFA_SPOTS.amma[1], STOFA[2] + STOFA_SPOTS.amma[2]]);
    for (const p of [ROOM_SPOTS.soley, ROOM_SPOTS.kari]) {
      const x = p[0] - STOFA[0], z = p[2] - STOFA[2];
      expect(x).toBeGreaterThan(-1.6); expect(x).toBeLessThan(0.9);   // on the seat, between its arms
      expect(z).toBeGreaterThan(-2.2); expect(z).toBeLessThan(-1.5);
      expect(p[1]).toBeCloseTo(0.45 - 0.095, 6);
    }
    expect(Math.abs(ROOM_SPOTS.kari[0] - ROOM_SPOTS.soley[0])).toBeGreaterThan(0.9);
  });
  it("who looks how in each scene, and the faces that change on their word", () => {
    expect(FACES(2)).toMatchObject({ kari: "curious", money: true, walk: true });
    expect(FACES(3)).toMatchObject({ kari: "grin", game: "up" });
    expect(FACES(6)).toMatchObject({ kari: "curious", receipt: true });
    expect(FACES(8)).toMatchObject({ kari: "shock", bag: true }); expect(FACES(8, true)).toMatchObject({ kari: "stern", question: true });
    expect(FACES(9)).toMatchObject({ kari: "curious", shrug: true });
    expect(FACES(24)).toMatchObject({ kari: "shock", payslip: true, knit: true });
    expect(FACES(25)).toMatchObject({ amma: "neutral", kari: "shock" }); expect(FACES(25, true)).toMatchObject({ amma: "smile_closed", kari: "curious" });
    expect(FACES(31)).toMatchObject({ kari: "relief" });
    expect(FACES(32).five).toBeFalsy(); expect(FACES(32, true)).toMatchObject({ kari: "grin", soley: "grin", amma: "smile", five: true });
    expect(FACES(39)).toMatchObject({ kari: "smile", bag: true, walk: true });
    for (const r of [2, 3, 6, 8, 9, 39]) { expect(FACES(r).soley, `row ${r}`).toBeUndefined(); expect(FACES(r).amma, `row ${r}`).toBeUndefined(); }
  });
  it("story state: the lamps glow only at dusk, coming on along the walk; Kári walks (2, 39), gets up (24) and sits back down (31)", () => {
    const st = (r: number, k: number) => { const s = row(r)[0] as ShotDef; return stateOf(s, s.a + Math.round(k * (s.b - s.a - 1))); };
    expect(st(14, 0.5).glow).toBe(0); expect(st(39, 0.5).glow).toBe(1);
    expect(st(39, 1).lamps).toBeGreaterThan(st(39, 0).lamps);
    expect(st(39, 1).walk).toBeGreaterThan(st(39, 0).walk); expect(st(2, 1).walk).toBeGreaterThan(st(2, 0).walk);
    expect(st(24, 0).up).toBe(0); expect(st(24, 1).up).toBe(1);
    expect(st(31, 0).up).toBe(1); expect(st(31, 1).up).toBe(0);
    expect(st(18, 0.5).up).toBe(0);
  });
  it("in the room Kári gets up to a spot clear of the sofa and of Amma", () => {
    const u = ROOM_SPOTS.kariUp, z = u[2] - STOFA[2];
    expect(u[1]).toBe(STOFA[1]); expect(z).toBeGreaterThan(-1.5);
    expect(Math.hypot(u[0] - ROOM_SPOTS.amma[0], u[2] - ROOM_SPOTS.amma[2])).toBeGreaterThan(0.8);
  });
});

describe("kafli01 World: per-draw writes are safe (the guard on the posed World)", () => {
  it("in every shot, every mesh that shares a material some mesh hooks is hooked too", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli01/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { W.update(s.id, (s.a + s.b) >> 1, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.scene}`); }
  }, 240000);
});

describeDaylightChapter({
  nn: "01",
  story: async () => {
    const st = await import("../src/kaflar/kafli01/story"), g = await import("../src/kaflar/kafli01/geo");
    return { SHOTS: st.SHOTS, dofAt: st.dofAt, keyOf: g.keyOf as never };
  },
  world: async () => import("../src/kaflar/kafli01/world"),
  // the shop and the room are indoors; the street (by day and at dusk) opts into the daylight pack
  indoor: (s) => s.scene === "verslun" || s.scene === "stofa" || s.scene === "bord",
  aerial: [],
});
