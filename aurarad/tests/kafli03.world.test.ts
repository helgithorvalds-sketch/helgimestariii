// Auraráð Kafli 3's world (Recipe W): the timeline's 3D shots stand in their places and lights (the supermarket's
// aisles and stockroom, Amma's living room; tests/kafli03.story.test.ts checks the timing), the posed World's per-draw writes
// are safe in every shot, and the world's contract behaves as the story needs: the kids in the shop's aisles, on the
// stockroom's cartons and clear of the shelves; Amma beside Sóley on the sofa; Bjarki, a smaller Kári of his own, on
// his skateboard in the open floor; and who looks how in each scene. (The shop itself is Kafli 2's set, tested there.)
import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { SHOTS, TOTAL, is3D, bjarkiAt } from "../src/kaflar/kafli03/story";
import { FACES, keyOf, stateOf, lightOf, akey, SHOP_SPOTS, ROOM_SPOTS, BUD_AT, STOFA_AT, LAGER_SEATS, SOFA_SEAT, SIT, type ShotDef } from "../src/kaflar/kafli03/geo";
import { GONDOLAS, GONDOLA, LAGER, BUD_ROOM } from "../src/kaflar/kafli02/geo";

const local = (p: readonly number[], o: readonly number[]) => [p[0] - o[0], p[1] - o[1], p[2] - o[2]];

describe("kafli03 timeline's 3D shots", () => {
  const D3 = SHOTS.filter((s) => is3D(s.id));
  it("the 3D rows of the Skotlisti, each in its place: the shop and its stockroom (3, 4, 5, 7, 8, 20, 21), the living room (26, 29, 30)", () => {
    expect(D3.map((s) => [s.row, s.scene])).toEqual([[3, "bud"], [4, "bud"], [5, "bud"], [7, "bud"], [8, "bud"], [20, "bud"], [21, "bud"], [26, "stofa"], [29, "stofa"], [30, "stofa"]]);
    for (const s of SHOTS) expect(is3D(s.id), `row ${s.row}`).toBe(s.scene === "bud" || s.scene === "stofa");
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("lights: the shop under its panels, the room by day; keys from beside the lens's shoulder", () => {
    for (const s of D3) {
      expect(s.light).toBe(s.scene === "bud" ? "salur" : "day"); expect(lightOf(s)).toBe(s.light);
      const k = keyOf(s); expect(Math.abs(k.az)).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az)).toBeLessThanOrEqual(130);
    }
  });
});

describe("kafli03 world contract", () => {
  it("cache keys are this chapter's own (a03:)", () => { expect(akey("calendar")).toBe("a03:calendar"); });
  it("in the aisle the kids stand between the first two shelf runs, clear of both", () => {
    const [g0, g1] = GONDOLAS;
    for (const p of [SHOP_SPOTS.kariAisle, SHOP_SPOTS.soleyAisle].map((q) => local(q, BUD_AT))) {
      expect(p[0] - 0.2).toBeGreaterThan(g0.x + GONDOLA.d / 2); expect(p[0] + 0.2).toBeLessThan(g1.x - GONDOLA.d / 2);
      expect(p[2]).toBeGreaterThan(g0.z0); expect(p[2]).toBeLessThan(g0.z1);
    }
  });
  it("Kári stacks the second run from the open floor beside it; Sóley stands in front of him", () => {
    const k = local(SHOP_SPOTS.kariShelf, BUD_AT), s = local(SHOP_SPOTS.soleyHips, BUD_AT);
    expect(k[0] - 0.2).toBeGreaterThan(GONDOLAS[1].x + GONDOLA.d / 2); expect(k[0] - (GONDOLAS[1].x + GONDOLA.d / 2)).toBeLessThan(0.8);
    expect(s[2]).toBeGreaterThan(k[2] + 0.3); expect(s[0]).toBeGreaterThan(k[0] + 0.6); expect(Math.hypot(s[0] - k[0], s[2] - k[2])).toBeLessThan(1.3);
  });
  it("in the stockroom they sit on its cartons (their soles at the carton's top less a sitting card's lift), Sóley stands up in front of hers", () => {
    for (const [p, seat] of [[SHOP_SPOTS.kariBox, LAGER_SEATS.b], [SHOP_SPOTS.soleyBox, LAGER_SEATS.a]] as const) {
      const q = local(p, BUD_AT);
      expect(q[0]).toBeCloseTo(seat[0], 6); expect(q[1]).toBeCloseTo(seat[1] - SIT, 6); expect(q[2] - seat[2]).toBeGreaterThan(0.1); expect(q[2] - seat[2]).toBeLessThan(0.3);
      expect(q[0]).toBeGreaterThan(LAGER.x0); expect(q[0]).toBeLessThan(LAGER.x1); expect(q[2]).toBeLessThan(BUD_ROOM.z0);
    }
    const u = local(SHOP_SPOTS.soleyUp, BUD_AT);
    expect(u[1]).toBe(0); expect(u[2]).toBeGreaterThan(LAGER_SEATS.a[2] + 0.45); expect(u[2]).toBeLessThan(LAGER.z1);
  });
  it("in the room: Sóley and Amma side by side on the sofa's seat; Bjarki rolls in on the open floor, clear of the table and the armchair", () => {
    for (const p of [ROOM_SPOTS.soley, ROOM_SPOTS.amma]) { const q = local(p, STOFA_AT); expect(q[0]).toBeGreaterThan(-1.6); expect(q[0]).toBeLessThan(0.9); expect(q[1]).toBeCloseTo(SOFA_SEAT - SIT, 6); }
    const d = ROOM_SPOTS.amma[0] - ROOM_SPOTS.soley[0]; expect(d).toBeGreaterThan(0.45); expect(d).toBeLessThan(0.75);
    for (const r of [0, 0.6]) { const b = local(bjarkiAt(r), STOFA_AT); expect(b[0]).toBeGreaterThan(0.4 + 0.5); expect(b[2]).toBeLessThan(0.86 - 0.3); expect(b[0]).toBeLessThan(2.75); }
  });
  it("Bjarki is his own card: a smaller Kári in a cap", async () => {
    fakeCanvas();
    const { BJARKI, BJARKI_SCALE, KID_SCALE, drawBjarki } = await import("../src/kaflar/kafli03/cast");
    expect(BJARKI.hat).toBe("cap"); expect(BJARKI.freckles).toBe(true); expect(BJARKI_SCALE).toBeLessThan(KID_SCALE - 0.05);
    expect(typeof drawBjarki).toBe("function");
  });
  it("who looks how in each Skotlisti row", () => {
    expect(FACES(3)).toMatchObject({ kari: "grin", soley: "smile" });
    expect(FACES(4)).toMatchObject({ carton: true });
    expect(FACES(5)).toMatchObject({ kari: "curious", soley: "curious", slips: true });
    expect(FACES(7)).toMatchObject({ soley: "shock", wave: true }); expect(FACES(7, true)).toMatchObject({ soley: "stern", wave: true });
    expect(FACES(8)).toMatchObject({ kari: "nervous", handsUp: true }); expect(FACES(8, true)).toMatchObject({ kari: "smile_closed", yfirlit: true });
    expect(FACES(20)).toMatchObject({ kari: "whistle", stack: true });
    expect(FACES(21)).toMatchObject({ soley: "stern", hips: true });
    expect(FACES(26)).toMatchObject({ soley: "relief", amma: "smile", pat: true });
    expect(FACES(29)).toMatchObject({ soley: "dazed", wait: true });
    expect(FACES(30)).toMatchObject({ bjarki: "curious", board: true });
  });
  it("story state: Bjarki rolls in through row 30; the calendar flips from June to June in row 29", () => {
    const s = SHOTS.find((x) => x.row === 30) as ShotDef, c = SHOTS.find((x) => x.row === 29) as ShotDef;
    expect(stateOf(s, s.b - 1).roll).toBeLessThan(stateOf(s, s.a).roll);
    expect(stateOf(c, c.a).month).toBe(0); expect(stateOf(c, c.b - 1).month).toBe(12);
  });
});

describe("kafli03 World: per-draw writes are safe (the guard on the posed World)", () => {
  it("in every shot, every mesh that shares a material some mesh hooks is hooked too", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli03/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { W.update(s.id, s.a + 10, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.scene}`); }
  }, 240000);
});
