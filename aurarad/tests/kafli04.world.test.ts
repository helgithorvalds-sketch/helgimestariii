// Auraráð Kafli 4's world (Recipe W): the timeline's 3D shots stand in their places and lights (Amma's living room by
// day, the snowy hill below Esja in the daylight pack's clear day; tests/kafli04.story.test.ts checks the timing), the posed
// World's per-draw writes are safe in every shot, and the world's contract behaves as the story needs: the snowball is
// small at the top and grows faster the further down it rolls; the age signs say "NN ÁRA" in order along its run,
// clear of every ball and track; the hill's snow is white with blue shade (never grey, never violet); Amma and the kids
// on the sofa; who looks how in each scene; and the hill opts into the daylight pack.
import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { describeDaylightChapter } from "./helpers/daylight";
import { SHOTS, is3D } from "../src/kaflar/kafli04/story";
import {
  FACES, keyOf, stateOf, lightOf, akey, ROOM_SPOTS, STOFA_AT, SOFA_SEAT, SIT, RUN, runK, ballR, ballAt, AGE_SIGNS, signAt, GENERATIONS, MANY_END,
  brekkaH, SLOPE, ESJA, HORIZON, type ShotDef,
} from "../src/kaflar/kafli04/geo";

const local = (p: readonly number[], o: readonly number[]) => [p[0] - o[0], p[1] - o[1], p[2] - o[2]];

describe("kafli04 timeline's 3D shots", () => {
  const D3 = SHOTS.filter((s) => s.scene !== "bord");
  it("the 3D rows of the Skotlisti, each in its place: the room (3, 4, 5, 7, 8, 12, 25, 26, 31, 32, 39), the hill (13, 14, 18, 23, 24, 36)", () => {
    expect(D3.map((s) => [s.row, s.scene])).toEqual([[3, "stofa"], [4, "stofa"], [5, "stofa"], [7, "stofa"], [8, "stofa"], [12, "stofa"], [13, "brekka"],
      [14, "brekka"], [18, "brekka"], [23, "brekka"], [24, "brekka"], [25, "stofa"], [26, "stofa"], [31, "stofa"], [32, "stofa"], [36, "brekka"], [39, "stofa"]]);
    for (const s of SHOTS) expect(is3D(s.id), `row ${s.row}`).toBe(s.scene !== "bord");
  });
  it("lights: the room by day, the hill the clear day; keys from beside the lens's shoulder, the winter sun low (higher on the close ball)", () => {
    for (const s of D3) {
      expect(s.light).toBe(s.scene === "brekka" ? "clearday" : "day"); expect(lightOf(s)).toBe(s.light);
      const k = keyOf(s); expect(Math.abs(k.az)).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az)).toBeLessThanOrEqual(130);
      // the close shots of the ball (rows 13-14) take a higher sun, so its shadow stays under it instead of a fin beside it;
      // rows 23 and 36 too, so posts and signs out of frame throw no long wedges into it
      if (s.scene === "brekka") { expect(k.el).toBeGreaterThanOrEqual(18); expect(k.el).toBeLessThanOrEqual([13, 14, 23, 36].includes(s.row ?? 0) ? 50 : 32); }
    }
  });
});

describe("kafli04 world contract", () => {
  it("cache keys are this chapter's own (a04:)", () => { expect(akey("snow")).toBe("a04:snow"); });
  it("the hill rises toward Esja: the slope's top above its foot, the plateau above the top, Esja far above all", () => {
    expect(brekkaH(0, SLOPE.zFoot)).toBeLessThan(0.5);
    expect(brekkaH(0, SLOPE.zTop)).toBeCloseTo(SLOPE.h, 0);
    expect(brekkaH(0, -900)).toBeGreaterThan(SLOPE.h + 10);
    expect(ESJA.base + ESJA.h * 0.9).toBeGreaterThan(brekkaH(0, ESJA.zCrest) + 600);
    expect(HORIZON).toBeGreaterThanOrEqual(-ESJA.zCrest);
  });
  it("the snowball starts small at the top and grows ever faster as it rolls down toward the lens", () => {
    expect(ballR(0)).toBeLessThan(0.15); expect(ballR(1)).toBeGreaterThan(2);
    let prevR = 0, prevZ = -Infinity, prevD = 0;
    for (let i = 0; i <= 20; i++) {
      const s = i / 20, r = ballR(s), z = ballAt(s)[2];
      expect(r).toBeGreaterThan(prevR); expect(z).toBeGreaterThan(prevZ);
      if (i > 1) expect(r - prevR).toBeGreaterThanOrEqual(prevD - 1e-9);
      if (i) prevD = r - prevR;
      prevR = r; prevZ = z;
    }
    // it sits on the snow, and it speeds up through the run
    for (const s of [0, 0.5, 1]) { const [x, y, z] = ballAt(s); expect(y - brekkaH(x, z)).toBeCloseTo(ballR(s) * 0.94, 6); }
    expect(runK(0.5)).toBeLessThan(0.5);
    expect(RUN.z0).toBeLessThan(RUN.z1);
  });
  it("the age signs: Icelandic \"NN ÁRA\", in order down the run, clear of every ball and its track", () => {
    expect(AGE_SIGNS.map((S) => S.text)).toEqual(["17 ÁRA", "27 ÁRA", "47 ÁRA", "67 ÁRA"]);
    for (const S of AGE_SIGNS) expect(S.text).toMatch(/^\d{2} ÁRA$/);
    const half = (i: number) => (AGE_SIGNS[i].s >= 1 ? 1.65 : 1.1) / 2;
    AGE_SIGNS.forEach((S, i) => {
      const [x, , z] = signAt(i);
      if (i) expect(z).toBeGreaterThan(signAt(i - 1)[2]);
      // the main ball passes it on the lens's left (its widest there is its radius at that point)
      expect(x - half(i)).toBeGreaterThan(ballR(S.s) + 0.1);
      // the generations' balls and tracks: either they stop above the sign, or pass clear of it
      for (const G of GENERATIONS) {
        if (ballAt(G.s, G.x)[2] < z - 1) continue;
        expect(Math.abs(G.x - x)).toBeGreaterThan(half(i) + ballR(S.s) + 0.1);
      }
    });
  });
  it("every generation's ball keeps its own run (their balls and tracks never touch)", () => {
    const runs = [{ x: 0, s: MANY_END }, ...GENERATIONS];
    for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) {
      // the one further up (lo) sits beside the other's track there, as wide as that ball was at that point
      const lo = Math.min(runs[i].s, runs[j].s);
      expect(Math.abs(runs[i].x - runs[j].x)).toBeGreaterThan(ballR(lo) * 1.75 + 0.3);
    }
  });
  it("the hill's snow is white with blue shade: bright, blue above red, never grey or violet", async () => {
    fakeCanvas();
    const { snowCol } = await import("../src/kaflar/kafli04/brekka");
    const c = new THREE.Color();
    for (const [x, z, sl] of [[0, -40, 0], [8, -90, 0.3], [-30, -400, 0.1], [200, -1200, 0.6], [5, -10, 0.9]]) {
      snowCol(x, z, 0, sl, c);
      expect(Math.min(c.r, c.g, c.b)).toBeGreaterThan(0.55);
      expect(c.b).toBeGreaterThanOrEqual(c.g); expect(c.g).toBeGreaterThanOrEqual(c.r);
    }
  });
  it("the hill builds the same every time, with its balls, tracks and Esja", async () => {
    fakeCanvas();
    const { buildBrekka } = await import("../src/kaflar/kafli04/brekka");
    const a = buildBrekka({ seed: 4 }), b = buildBrekka({ seed: 4 });
    expect(digest(a)).toEqual(digest(b));
    for (const n of ["ball", "ballTrack", "balls", "esja", "ground"]) expect(a.getObjectByName(n), n).toBeTruthy();
  });
  it("the World rolls the ball per shot: small at the top (row 13), huge at the bottom (row 24), the generations only in row 36; the hill's signs stay down in row 18 (drawn flat there)", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli04/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene(), at = (row: number) => SHOTS.find((s) => s.row === row)!;
    const pose = (row: number, f = at(row).b - 1) => { const s = at(row); W.update(s.id, f, cam, sc); const g = W.set("brekka"); return { r: g.getObjectByName("ball")!.scale.x, many: g.getObjectByName("balls")!.visible, sign: g.getObjectByName("sign3")!.scale.y }; };
    const p13 = pose(13), p24 = pose(24), p36 = pose(36);
    expect(p13.r).toBeLessThan(0.15); expect(p24.r).toBeGreaterThan(2); expect(p13.many).toBe(false); expect(p24.many).toBe(false); expect(p36.many).toBe(true);
    // row 18 draws its signs flat over the slope (boards/skilti.tsx), so the hill's own stay down there
    expect(pose(18, at(18).a).sign).toBeLessThan(0.05); expect(pose(18).sign).toBeLessThan(0.05); expect(p24.sign).toBe(1);
  }, 120000);
  it("in the room: Amma and a grandchild side by side on the sofa's seat; Kári in the armchair", () => {
    for (const p of [ROOM_SPOTS.amma, ROOM_SPOTS.soley, ROOM_SPOTS.kariSofa]) { const q = local(p, STOFA_AT); expect(q[0]).toBeGreaterThan(-1.6); expect(q[0]).toBeLessThan(0.9); expect(q[1]).toBeCloseTo(SOFA_SEAT - SIT, 6); }
    const d = ROOM_SPOTS.soley[0] - ROOM_SPOTS.amma[0]; expect(d).toBeGreaterThan(0.45); expect(d).toBeLessThan(0.75);
  });
  it("who looks how in each scene, and the faces that change on their word", () => {
    expect(FACES(3)).toMatchObject({ amma: "smile" });
    expect(FACES(4)).toMatchObject({ amma: "smile_closed", knit: true }); expect(FACES(4, true)).toMatchObject({ amma: "smile", phone: true });
    expect(FACES(5)).toMatchObject({ amma: "smile", flip: true });
    expect(FACES(7)).toMatchObject({ kari: "stern", cross: true });
    expect(FACES(8)).toMatchObject({ amma: "curious", soley: "grin", glasses: true });
    expect(FACES(12)).toMatchObject({ kari: "stern", cross: true }); expect(FACES(12, true)).toMatchObject({ kari: "curious", lean: true });
    expect(FACES(13)).toMatchObject({ mittens: true });
    expect(FACES(25)).toMatchObject({ kari: "curious", lean: true });
    expect(FACES(26)).toMatchObject({ amma: "smile", kari: "curious", nod: true }); expect(FACES(26, true)).toMatchObject({ kari: "grin" });
    expect(FACES(31)).toMatchObject({ amma: "laugh", cup: true, phone: true });
    expect(FACES(32)).toMatchObject({ kari: "curious", shrug: true });
    expect(FACES(39)).toMatchObject({ amma: "smile_closed", kari: "curious", photo: true }); expect(FACES(39, true)).toMatchObject({ kari: "smile" });
    for (const r of [3, 4, 5, 7, 12, 25, 31, 32, 39]) expect(FACES(r).soley, `row ${r}`).toBeUndefined();
  });
  it("the generations' slope (row 36): from a raised lens every generation's ball reads side by side, the nearest >= 12 % of the frame's height, every one 60 px clear of the edges and above the captions", async () => {
    const { camAt } = await import("../src/kaflar/kafli04/story");
    const s = SHOTS.find((x) => x.many)!, cam = new THREE.PerspectiveCamera(), c = camAt(s.id, (s.a + s.b) >> 1);
    cam.fov = c.fov; cam.aspect = 1080 / 1920; cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const run = stateOf(s, (s.a + s.b) >> 1).run, back = MANY_END - run;
    const runs = [{ x: 0, s: run }, ...GENERATIONS.map((G) => ({ x: G.x, s: G.s - back }))].map((g) => ({ p: ballAt(g.s, g.x), r: ballR(g.s) }));
    const share = runs.map(({ p, r }) => {
      const t = new THREE.Vector3(p[0], p[1] + r, p[2]).project(cam), b = new THREE.Vector3(p[0], p[1] - r, p[2]).project(cam), m = new THREE.Vector3(...p).project(cam);
      const h = (t.y - b.y) / 2;
      const px = (m.x + 1) / 2 * 1080, py = (1 - m.y) / 2 * 1920, rp = h * 960;
      expect(px - rp).toBeGreaterThan(60); expect(px + rp).toBeLessThan(1020); expect(py - rp).toBeGreaterThan(60); expect(py + rp).toBeLessThan(1390);
      return h;
    });
    expect(Math.max(...share)).toBeGreaterThanOrEqual(0.12);
  });
  it("story state: the ball rolls on through a shot on the slope, made and stopped shots hold still", () => {
    const s23 = SHOTS.find((x) => x.row === 23) as ShotDef, s13 = SHOTS.find((x) => x.row === 13) as ShotDef, s24 = SHOTS.find((x) => x.row === 24) as ShotDef;
    expect(stateOf(s23, s23.b - 1).run).toBeGreaterThan(stateOf(s23, s23.a).run);
    expect(stateOf(s13, s13.b - 1).run).toBe(0); expect(stateOf(s24, s24.b - 1).run).toBe(1);
  });
});

describe("kafli04 World: per-draw writes are safe (the guard on the posed World)", () => {
  it("in every shot, every mesh that shares a material some mesh hooks is hooked too", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli04/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { W.update(s.id, (s.a + s.b) >> 1, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.scene}`); }
  }, 240000);
});

describeDaylightChapter({
  nn: "04",
  story: async () => {
    const st = await import("../src/kaflar/kafli04/story"), g = await import("../src/kaflar/kafli04/geo");
    return { SHOTS: st.SHOTS, dofAt: st.dofAt, keyOf: g.keyOf as never };
  },
  world: async () => import("../src/kaflar/kafli04/world"),
  // the room is indoors; the snowy hill opts into the daylight pack
  indoor: (s) => s.scene === "stofa" || s.scene === "bord",
  aerial: [],
});
