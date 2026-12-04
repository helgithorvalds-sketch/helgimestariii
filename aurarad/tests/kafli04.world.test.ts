// Auraráð Kafli 4's world (Recipe W): the sampler timeline covers the chapter's distinct 3D setups (one 20-frame shot
// each, in its light: Amma's living room by day, the snowy hill below Esja in the daylight pack's clear day), the posed
// World's per-draw writes are safe in every shot, and the world's contract behaves as the story needs: the snowball is
// small at the top and grows faster the further down it rolls; the age signs say "NN ÁRA" in order along its run,
// clear of every ball and track; the hill's snow is white with blue shade (never grey, never violet); Amma and the kids
// on the sofa; who looks how in each scene; and the hill opts into the daylight pack.
import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { describeDaylightChapter } from "./helpers/daylight";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli04/story";
import {
  FACES, keyOf, stateOf, lightOf, akey, ROOM_SPOTS, STOFA_AT, SOFA_SEAT, SIT, RUN, runK, ballR, ballAt, AGE_SIGNS, signAt, GENERATIONS,
  brekkaH, SLOPE, ESJA, HORIZON, type ShotDef,
} from "../src/kaflar/kafli04/geo";

const local = (p: readonly number[], o: readonly number[]) => [p[0] - o[0], p[1] - o[1], p[2] - o[2]];

describe("kafli04 sampler timeline", () => {
  it("shots are contiguous from 0 to TOTAL, numbered 1..n, 20 frames each, at most 8", () => {
    expect(SHOTS[0].a).toBe(0); expect(SHOTS.length).toBeLessThanOrEqual(8);
    SHOTS.forEach((s, i) => { expect(s.id).toBe(i + 1); expect(s.b - s.a).toBe(20); if (i) expect(s.a).toBe(SHOTS[i - 1].b); });
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("the Skotlisti's 3D places, all 3D: the room (1-3, 8), the hill (4-7)", () => {
    expect(SHOTS.map((s) => s.scene)).toEqual(["stofa", "stofa", "stofa", "brekka", "brekka", "brekka", "brekka", "stofa"]);
    for (const s of SHOTS) expect(is3D(s.id)).toBe(true);
  });
  it("lights: the room by day, the hill the clear day; keys from beside the lens's shoulder, the winter sun low", () => {
    for (const s of SHOTS) {
      expect(s.light).toBe(s.scene === "brekka" ? "clearday" : "day"); expect(lightOf(s)).toBe(s.light);
      const k = keyOf(s); expect(Math.abs(k.az)).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az)).toBeLessThanOrEqual(130);
      if (s.scene === "brekka") { expect(k.el).toBeGreaterThanOrEqual(18); expect(k.el).toBeLessThanOrEqual(32); }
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
    const runs = [{ x: 0, s: runK(0.91) }, ...GENERATIONS];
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
  it("the World rolls the ball per shot: small at the top (row 4), huge at the bottom (row 6), the generations only in row 7", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli04/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene(), at = (row: number) => SHOTS.find((s) => s.row === row)!;
    const pose = (row: number) => { const s = at(row); W.update(s.id, s.a + 10, cam, sc); const g = W.set("brekka"); return { r: g.getObjectByName("ball")!.scale.x, many: g.getObjectByName("balls")!.visible }; };
    const p4 = pose(4), p6 = pose(6), p7 = pose(7);
    expect(p4.r).toBeLessThan(0.15); expect(p6.r).toBeGreaterThan(2); expect(p4.many).toBe(false); expect(p6.many).toBe(false); expect(p7.many).toBe(true);
  }, 120000);
  it("in the room: Amma and a grandchild side by side on the sofa's seat; Kári in the armchair", () => {
    for (const p of [ROOM_SPOTS.amma, ROOM_SPOTS.soley, ROOM_SPOTS.kariSofa]) { const q = local(p, STOFA_AT); expect(q[0]).toBeGreaterThan(-1.6); expect(q[0]).toBeLessThan(0.9); expect(q[1]).toBeCloseTo(SOFA_SEAT - SIT, 6); }
    const d = ROOM_SPOTS.soley[0] - ROOM_SPOTS.amma[0]; expect(d).toBeGreaterThan(0.45); expect(d).toBeLessThan(0.75);
  });
  it("who looks how in each scene", () => {
    expect(FACES(1, 0.5)).toMatchObject({ amma: "smile" });
    expect(FACES(2, 0.5)).toMatchObject({ kari: "stern", cross: true });
    expect(FACES(3, 0.5)).toMatchObject({ amma: "curious", soley: "grin", glasses: true });
    expect(FACES(4, 0.5)).toMatchObject({ mittens: true });
    expect(FACES(8, 0.5)).toMatchObject({ amma: "smile_closed", kari: "smile", photo: true });
  });
  it("the generations' slope (row 7): the nearest ball fills >= 30 % of the frame's height, and every ball is wholly in frame", async () => {
    const { camAt } = await import("../src/kaflar/kafli04/story");
    const s = SHOTS.find((x) => x.many)!, cam = new THREE.PerspectiveCamera(), c = camAt(s.id, (s.a + s.b) >> 1);
    cam.fov = c.fov; cam.aspect = 1080 / 1920; cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const runs = [{ x: 0, s: runK(s.ball!) }, ...GENERATIONS].map((g) => ({ p: ballAt(g.s, g.x), r: ballR(g.s) }));
    const share = runs.map(({ p, r }) => {
      const t = new THREE.Vector3(p[0], p[1] + r, p[2]).project(cam), b = new THREE.Vector3(p[0], p[1] - r, p[2]).project(cam), m = new THREE.Vector3(...p).project(cam);
      const h = (t.y - b.y) / 2;
      expect(Math.abs(m.x) + h * (1920 / 1080)).toBeLessThan(1); expect(Math.abs(m.y) + h).toBeLessThan(1);
      return h;
    });
    expect(Math.max(...share)).toBeGreaterThanOrEqual(0.3);
  });
  it("story state: the ball rolls on through a shot on the slope, made and stopped shots hold still", () => {
    const s5 = SHOTS.find((x) => x.row === 5) as ShotDef, s4 = SHOTS.find((x) => x.row === 4) as ShotDef, s6 = SHOTS.find((x) => x.row === 6) as ShotDef;
    expect(stateOf(s5, s5.b - 1).run).toBeGreaterThan(stateOf(s5, s5.a).run);
    expect(stateOf(s4, s4.b - 1).run).toBe(0); expect(stateOf(s6, s6.a).run).toBe(1);
  });
});

describe("kafli04 World: per-draw writes are safe (the guard on the posed World)", () => {
  it("in every shot, every mesh that shares a material some mesh hooks is hooked too", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli04/world");
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS) { W.update(s.id, s.a + 10, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.scene}`); }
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
