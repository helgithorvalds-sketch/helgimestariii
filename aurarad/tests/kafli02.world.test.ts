// Auraráð Kafli 2's world (Recipe W): the timeline's 3D shots stand in their places and lights (the supermarket's till,
// Amma's living room; tests/kafli02.story.test.ts checks the timing), every new set builder is deterministic for a fixed
// seed, the posed World's per-draw writes are safe in every shot, and the world's contract behaves as the story needs:
// the shop's shelves, chilled wall, checkout and stockroom where a supermarket has them; Sóley behind the till; the
// room's calendar, bin and seats; the signs in full Icelandic; and who looks how in each scene.
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli02/story";
import {
  FACES, keyOf, stateOf, lightOf, akey, BUD_AT, BUD_ROOM, BUD_NAME, GONDOLAS, GONDOLA, KAELIR, KASSI, SCANNER, TILL, AVEXTIR, LAGER, LAGER_DOOR_SIGN,
  LAGER_SEATS, BUD_SPOTS, STOFA_AT, CALENDAR, BIN, CHAIR_FRONT, ROOM_SPOTS, SOFA_SEAT, SIT, type ShotDef,
} from "../src/kaflar/kafli02/geo";
import { STOFA_ROOM, STOFA_SPOTS } from "../src/shared/sets/stofa-geo";

const local = (p: readonly number[], o: readonly number[]) => [p[0] - o[0], p[1] - o[1], p[2] - o[2]];

describe("kafli02 timeline's 3D shots", () => {
  const D3 = SHOTS.filter((s) => s.scene !== "bord");
  it("the 3D rows of the Skotlisti, each in its place: the shop's till (2, 3, 18), the living room (5-9, 24, 25, 34, 38)", () => {
    expect(D3.map((s) => [s.row, s.scene])).toEqual([[2, "bud"], [3, "bud"], [5, "stofa"], [6, "stofa"], [7, "stofa"], [8, "stofa"], [9, "stofa"],
      [18, "bud"], [24, "stofa"], [25, "stofa"], [34, "stofa"], [38, "stofa"]]);
    for (const s of SHOTS) expect(is3D(s.id), `row ${s.row}`).toBe(s.scene !== "bord");
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("lights: the shop under its warm panels, the room by day; keys from beside the lens's shoulder", () => {
    for (const s of D3) {
      expect(s.light, `row ${s.row}`).toBe(s.scene === "bud" ? "salur" : "day"); expect(lightOf(s)).toBe(s.light);
      const k = keyOf(s);
      expect(Math.abs(k.az), `row ${s.row}`).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), `row ${s.row}`).toBeLessThanOrEqual(130);
    }
  });
});

describe("kafli02 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const bud = await import("../src/kaflar/kafli02/bud");
    const extra = await import("../src/kaflar/kafli02/stofa-extra");
    B = { bud: (seed) => bud.buildBud({ seed }), extra: () => extra.buildStofaExtra({ calendar: { key: akey("calendar"), month: "JÚNÍ", day: "1." }, bin: true, flowers: true }) };
  }, 120000);
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(1)), b = digest(build(1));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  }, 120000);
  it("the shop's goods change with the seed", () => {
    expect(digest(B.bud(2))).not.toEqual(digest(B.bud(1)));
  }, 120000);
  it("the belt's goods slide toward the scanner on this World's own group, and stop short of it", async () => {
    const { buildBud, setBud } = await import("../src/kaflar/kafli02/bud");
    const g = buildBud({ seed: 1 }), goods = g.getObjectByName("beltGoods")!;
    const x0 = goods.children.map((m) => m.position.x);
    setBud(g, 0.2);
    goods.children.forEach((m, i) => { expect(m.position.x).toBeGreaterThanOrEqual(x0[i]); expect(m.position.x).toBeLessThan(SCANNER[0]); });
    expect(buildBud({ seed: 1 }).getObjectByName("beltGoods")!.children[0].position.x, "another World's belt is untouched").toBeCloseTo(x0[0], 6);
  });
});

describe("kafli02 world contract", () => {
  it("cache keys are this chapter's own (a02:)", () => { expect(akey("calendar")).toBe("a02:calendar"); });
  it("the shop: the shelf runs, the chilled wall and the checkout inside the room, clear of each other; the stockroom behind the back wall", () => {
    for (const G of GONDOLAS) {
      expect(G.x - GONDOLA.d / 2).toBeGreaterThan(BUD_ROOM.x0); expect(G.z0).toBeGreaterThan(KAELIR.z + 0.8); expect(G.z1).toBeLessThan(AVEXTIR.z - AVEXTIR.d / 2);
      expect(G.x + GONDOLA.d / 2, "the shelves stand clear of the checkout").toBeLessThan(KASSI.x0 - 1);
    }
    expect(GONDOLAS[1].x - GONDOLAS[0].x - GONDOLA.d, "an aisle between the runs").toBeGreaterThan(1.5);
    expect(KASSI.beltX0).toBeGreaterThan(KASSI.x0); expect(KASSI.beltX1).toBeLessThan(SCANNER[0]); expect(TILL[0]).toBeGreaterThan(SCANNER[0]); expect(TILL[0]).toBeLessThan(KASSI.x1);
    expect(LAGER.z1).toBeLessThan(BUD_ROOM.z0); expect(LAGER.doorX - 0.6).toBeGreaterThan(KAELIR.x1); expect(LAGER.doorX + 0.6).toBeLessThan(BUD_ROOM.x1);
    for (const s of [LAGER_SEATS.a, LAGER_SEATS.b]) { expect(s[0]).toBeGreaterThan(LAGER.x0 + 0.5); expect(s[0]).toBeLessThan(LAGER.x1 - 0.5); expect(s[2]).toBeGreaterThan(LAGER.z0 + 1.5); expect(s[2]).toBeLessThan(LAGER.z1 - 1); }
    expect(Math.hypot(BUD_AT[0], BUD_AT[2])).toBeGreaterThan(3000);
  });
  it("Sóley stands behind the till on the cashier's side, by the scanner, clear of the counter", () => {
    const p = local(BUD_SPOTS.soleyTill, BUD_AT);
    expect(p[1]).toBe(0); expect(p[2]).toBeLessThan(KASSI.z0 - 0.3); expect(Math.abs(p[0] - SCANNER[0])).toBeLessThan(0.3);
  });
  it("the signs are in full Icelandic", () => {
    expect(BUD_NAME).toBe("MATVÖRUBÚÐIN"); expect(LAGER.sign).toBe("LAGER"); expect(LAGER_DOOR_SIGN).toBe("AÐEINS STARFSFÓLK");
    expect(KAELIR.sign).toBe("MJÓLKURVÖRUR"); expect(AVEXTIR.sign).toBe("ÁVEXTIR OG GRÆNMETI");
    expect(GONDOLAS.flatMap((g) => g.signs)).toEqual(["MORGUNMATUR", "BRAUÐ", "DRYKKIR", "SÆLGÆTI"]);
  });
  it("the room: the calendar on the back wall over the sofa's left end, the bin on the floor clear of the sofa; Sóley on the seat, Kári in Amma's armchair", () => {
    expect(CALENDAR.at[2]).toBeGreaterThan(STOFA_ROOM.z0); expect(CALENDAR.at[2]).toBeLessThan(STOFA_ROOM.z0 + 0.05);
    expect(CALENDAR.at[1] - CALENDAR.h / 2).toBeGreaterThan(1.0);
    expect(BIN[0]).toBeGreaterThan(0.9 + 0.2);
    const s = local(ROOM_SPOTS.soleySofa, STOFA_AT);
    expect(s[0]).toBeGreaterThan(-1.6); expect(s[0]).toBeLessThan(0.9); expect(s[1]).toBeCloseTo(SOFA_SEAT - SIT, 6);
    expect(Math.abs(s[0] - CALENDAR.at[0])).toBeLessThan(0.6);
    // Kári perches on the armchair's front edge, his card just in front of the seat's face (his legs hang over it)
    const k = local(ROOM_SPOTS.kariChair, STOFA_AT);
    expect(k[0]).toBeCloseTo(STOFA_SPOTS.amma[0], 6); expect(k[1]).toBeCloseTo(STOFA_SPOTS.amma[1], 6);
    expect(k[2]).toBeGreaterThan(CHAIR_FRONT); expect(k[2]).toBeLessThan(CHAIR_FRONT + 0.1);
  });
  it("standing cards stand clear of the coffee table and the armchair", () => {
    const table = { x0: -1.2, x1: 0.4, z0: -1.05, z1: -0.45 }, chair = { x0: -0.54, x1: 0.54, z0: 0.86, z1: 1.62 };
    for (const k of ["soleyUp", "kariStand", "ammaBin", "ammaPlate"] as const) {
      const p = local(ROOM_SPOTS[k], STOFA_AT);
      for (const r of [table, chair]) expect(p[0] > r.x1 + 0.25 || p[0] < r.x0 - 0.25 || p[2] > r.z1 + 0.15 || p[2] < r.z0 - 0.15, k).toBe(true);
    }
  });
  it("who looks how in each Skotlisti row", () => {
    expect(FACES(2)).toMatchObject({ soley: "curious" });
    expect(FACES(3)).toMatchObject({ soley: "grin", scan: true });
    expect(FACES(5)).toMatchObject({ soley: "grin", phone: "lap" });
    expect(FACES(6, true)).toMatchObject({ soley: "shock", phone: "face" });
    expect(FACES(7)).toMatchObject({ soley: "shock", phone: "up" });
    expect(FACES(8)).toMatchObject({ kari: "stern", point: true });
    expect(FACES(9)).toMatchObject({ amma: "smile_closed", soley: "curious", slip: true });
    expect(FACES(18)).toMatchObject({ soley: "smile" });
    expect(FACES(24)).toMatchObject({ soley: "shock", kari: "grin", head: true, kariBeside: true });
    expect(FACES(25)).toMatchObject({ amma: "smile", knit: true, finger: false });
    expect(FACES(34)).toMatchObject({ soley: "curious", reading: true });
    expect(FACES(38)).toMatchObject({ kari: "nervous", amma: "smile", plate: true });
  });
  it("story state: the belt runs only while Sóley scans (row 3)", () => {
    const st = (r: number, k: number) => { const s = SHOTS.find((x) => x.row === r) as ShotDef; return stateOf(s, s.a + Math.round(k * (s.b - s.a - 1))); };
    expect(st(3, 1).belt).toBeGreaterThan(st(3, 0).belt); expect(st(2, 1).belt).toBe(0); expect(st(18, 1).belt).toBe(0);
  });
});

describe("kafli02 World: per-draw writes are safe (the guard on the posed World)", () => {
  it("in every shot, every mesh that shares a material some mesh hooks is hooked too", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli02/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { W.update(s.id, s.a + 10, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.scene}`); }
  }, 240000);
});
