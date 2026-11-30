// Kafli 5's world (Recipe W, Task 5.1): the sampler timeline covers every 3D scene of the Skotlisti (one 20-frame shot
// per row whose world differs, in its light), every set builder is deterministic for a fixed seed, and the world's
// contract behaves as the Skotlisti needs: Sóley's room (the shared herbergi, a frosty January evening in Akureyri)
// stands in her house on the slope above the town of the shared himinn, its window looking out over the roofs to
// Eyjafjörður and the northern sky; the lamp-lit evening, the dark room in blue moonlight, the room lit green by the
// aurora; the static spark at the door's metal handle; the hair that rises; who looks how in each row.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { SHOTS, TOTAL, is3D, camAt } from "../src/kaflar/kafli05/story";
import { FACES, KEYS, keyOf, stateOf, inRoom, ROOM_YAW, type ShotDef } from "../src/kaflar/kafli05/geo";
import { HOME, himinnH, inFjord, shoreX } from "../src/shared/sets/himinn-geo";

/** the scene ids of the Skotlisti table in handrit/kafli-05.md (column "Á skjá": the backticked id first) */
const skotlistiScenes = () => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-05.md"), "utf8");
  const ids = [...md.matchAll(/^\| \d+ \| `(\w+)`/gm)].map((m) => m[1]);
  expect(ids.length).toBe(30);
  return [...new Set(ids)];
};
const row = (r: number) => SHOTS.filter((s) => s.row === r);

describe("kafli05 sampler timeline", () => {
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
    expect(scenes.sort()).toEqual(["bord", "herbergi", "himinn"]);
    for (const sc of scenes.filter((x) => x !== "bord")) {
      const s = SHOTS.find((x) => x.scene === sc);
      expect(s, `no sampler shot for ${sc}`).toBeDefined();
      expect(is3D(s!.id), sc).toBe(true);
    }
    expect(SHOTS.every((s) => s.scene !== "bord")).toBe(true);
  });
  it("every row whose world differs has a shot (the sub-sets too: the roofs, the wide town, the window from outside, the garden)", () => {
    const rows = SHOTS.map((s) => s.row);
    for (const r of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 29, 30]) expect(rows, `row ${r}`).toContain(r);
    expect(row(2)[0].set).toBe("thok"); expect(row(3)[0].set).toBe("breid");
    expect(row(10).map((s) => s.set ?? "").sort()).toEqual(["", "glugginn"]); // through the window, and the faces at it from outside
    expect(row(29)[0].set).toBe("gardur"); expect(row(30)[0].set).toBe("gardur");
  });
  it("lights: the lamp-lit evening (1, 4-6), the dark room in moonlight and the frosty town before the aurora (3, 7-9), the aurora's green (2, 10-12, 29, 30)", () => {
    for (const s of SHOTS) {
      const tag = `row ${s.row} ${s.scene}/${s.set ?? ""}`;
      if ([1, 4, 5, 6].includes(s.row!)) expect(s.light, tag).toBe("evening");
      if ([3, 7, 8, 9].includes(s.row!)) expect(s.light, tag).toBe("night");
      if ([2, 10, 11, 12, 29, 30].includes(s.row!)) expect(s.light, tag).toBe("aurora");
    }
  });
  it("the aurora shows exactly in the aurora shots (row 3's frosty town is before it lights up)", () => {
    for (const s of SHOTS) expect(stateOf(s, s.a + 10).aurora > 0, `row ${s.row}`).toBe(s.light === "aurora");
  });
  it("keys from beside or behind the lens's shoulder (|az| 95-135), never straight from the lens (front light)", () => {
    for (const s of SHOTS) {
      const k = keyOf(s);
      expect(Math.abs(k.az), `row ${s.row}`).toBeGreaterThanOrEqual(95); expect(Math.abs(k.az), `row ${s.row}`).toBeLessThanOrEqual(135);
      expect(k.el, `row ${s.row}`).toBeGreaterThanOrEqual(14); expect(k.el, `row ${s.row}`).toBeLessThanOrEqual(45);
    }
    expect(KEYS.herbergi).toBeDefined(); expect(KEYS.himinn).toBeDefined();
  });
  it("every sampler camera is finite and looks somewhere", () => {
    for (const s of SHOTS) for (const f of [s.a, s.b - 1]) {
      const c = camAt(s.id, f);
      for (const v of [...c.pos, ...c.look, c.fov]) expect(Number.isFinite(v), `row ${s.row}`).toBe(true);
      expect(Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2])).toBeGreaterThan(0.05);
    }
  });
});

describe("kafli05 world contract", () => {
  it("Sóley's room stands in her house on the slope above the town (land, above the shore), its window looking out east-north-east over the fjord", () => {
    expect(inFjord(HOME.x, HOME.z)).toBe(false);
    expect(HOME.x).toBeLessThan(shoreX(HOME.z) - 250);
    expect(HOME.y).toBeGreaterThan(25);
    const floor = inRoom([0, 0, 0]);
    expect(floor[1]).toBeGreaterThan(himinnH(HOME.x, HOME.z)); // on its plinth
    // the window is in the room's back wall (local -z): its outward normal in the world
    const a = inRoom([1.1, 1.4, -2]), b = inRoom([1.1, 1.4, -3]), nx = b[0] - a[0], nz = b[2] - a[2];
    expect(nx).toBeGreaterThan(0.6);          // toward the fjord (east)
    expect(nz).toBeLessThan(-0.2);            // and the northern sky
    expect(Math.abs(Math.hypot(nx, nz) - 1)).toBeLessThan(1e-9);
    expect(Number.isFinite(ROOM_YAW)).toBe(true);
    // looking out of it, the fjord is below and ahead
    let water = false;
    for (let d = 100; d < 4000; d += 50) if (inFjord(a[0] + nx * d, a[2] + nz * d)) { water = true; break; }
    expect(water).toBe(true);
  });
  it("who looks how: pained at the shock (6), shock then grin at the spark (9), agndofa at the window (10), the question (11), Kári's mirror (12), the garden (29, 30)", () => {
    expect(FACES(1, 0.5).soley).toBe("grin");
    expect(FACES(4, 0.5)).toMatchObject({ soley: "smile", kari: expect.any(String), parka: true, hatInHand: true, kariReads: true });
    expect(FACES(5, 0.5)).toMatchObject({ soley: "shock", kari: "laugh", hair: expect.any(Number) });
    expect(FACES(5, 0.5).hair!).toBeGreaterThan(0.6);
    expect(FACES(6, 0.5)).toMatchObject({ soley: "pained", reach: "handle" });
    expect(FACES(7, 0.5)).toMatchObject({ soley: "stern", reach: "switch" });
    expect(FACES(9, 0.1).soley).toBe("shock"); expect(FACES(9, 0.9).soley).toBe("grin");
    expect(FACES(10, 0.5)).toMatchObject({ soley: "shock", kari: "shock", atWindow: true });
    expect(["whistle", "curious"]).toContain(FACES(11, 0.5).soley);
    expect(FACES(11, 0.5).point).toBe(true);
    expect(FACES(12, 0.5)).toMatchObject({ kari: "grin", mirror: true });
    expect(FACES(29, 0.5)).toMatchObject({ soley: "smile_closed", kari: "smile_closed", outdoor: true });
    expect(FACES(30, 0.5)).toMatchObject({ soley: "laugh", kari: "laugh", outdoor: true, hatInHand: true, point: true });
    expect(FACES(30, 0.5).hair!).toBeGreaterThan(0.6);
  });
  it("the spark: at the handle in rows 6 and 9 (a flash in mid-shot), never elsewhere; the hat's crackle at its brim in rows 1 and 30", () => {
    const peak = (s: ShotDef) => Math.max(...Array.from({ length: s.b - s.a }, (_, i) => stateOf(s, s.a + i).spark));
    for (const s of SHOTS) {
      if (s.row === 6 || s.row === 9) expect(peak(s), `row ${s.row}`).toBeGreaterThan(0.9);
      else expect(peak(s), `row ${s.row}`).toBe(0);
    }
    for (const r of [1, 30]) expect(stateOf(row(r)[0], row(r)[0].a + 10).crackle).toBeGreaterThan(0);
    expect(stateOf(row(4)[0], row(4)[0].a + 10).crackle).toBe(0);
  });
});

describe("kafli05 the spark (Task 5.1 review 1: I2, the finger; row 6's flash on the lit door)", () => {
  beforeAll(() => fakeCanvas());
  type Fx = { key: string; x: number; y: number; z: number; w: number; mode?: string };
  /** a shot at its spark's peak, staged and seen from its own lens */
  const staged = async (r: number) => {
    const { stage } = await import("../src/kaflar/kafli05/cast");
    const s = row(r)[0];
    let f = s.a; for (let g = s.a; g < s.b; g++) if (stateOf(s, g).spark > stateOf(s, f).spark) f = g;
    const c = camAt(s.id, f), cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.04, 100);
    cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const info = { pos: cam.position, right, sun: new THREE.Vector3(0, 1, 0) };
    return { s, f, info, cam, st: stage(s, s.id, f, info, up, [0.3, 0.3, 0.3], new THREE.Vector3(...c.look), c.fov) };
  };
  it("rows 6 and 9: the finger points at the lever, and the bolt leaves from the fingertip, not from the hand", async () => {
    const { fingerAt, LEVER } = await import("../src/kaflar/kafli05/cast");
    for (const r of [6, 9]) {
      const { s, f, info, cam, st } = await staged(r);
      const P = (v: readonly number[]) => new THREE.Vector3(v[0], v[1], v[2]).project(cam), A = 1080 / 1920;
      const fg = fingerAt(s, f, info), hand = P(fg.hand), tip = P(fg.tip), lever = P(inRoom(LEVER));
      // the finger (hand -> tip) points at the lever on screen, within 25 degrees, and its tip is nearer it than the hand
      const a = Math.atan2(tip.y - hand.y, (tip.x - hand.x) * A), b = Math.atan2(lever.y - hand.y, (lever.x - hand.x) * A);
      expect(Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), `row ${r} finger`).toBeLessThan(0.44);
      expect(Math.hypot(lever.x - tip.x, lever.y - tip.y), `row ${r}`).toBeLessThan(Math.hypot(lever.x - hand.x, lever.y - hand.y));
      // the bolt's middle lies between the tip and the lever on screen
      const bolt = (st.fx as Fx[]).find((x) => /^spark\d/.test(x.key))!, m = P([bolt.x, bolt.y, bolt.z]);
      expect(Math.hypot(m.x - (tip.x + lever.x) / 2, m.y - (tip.y + lever.y) / 2), `row ${r} bolt`).toBeLessThan(0.02);
    }
  });
  it("by lamplight (row 6) the bolt is also an inked cut-out (normal blend, 1.4x), the additive star and glow over it; in the dark (row 9) it is light alone", async () => {
    const six = (await staged(6)).st.fx as Fx[], nine = (await staged(9)).st.fx as Fx[];
    const ink = six.find((x) => /^sparkInk/.test(x.key)), add6 = six.find((x) => /^spark\d/.test(x.key));
    expect(ink, "row 6 inked bolt").toBeDefined(); expect(ink!.mode).toBe("cut");
    expect(ink!.w).toBeCloseTo(1.4 * add6!.w, 3);
    for (const k of ["star", "glow"]) expect(six.some((x) => x.key === k && x.mode === "add"), k).toBe(true);
    expect(six.findIndex((x) => /^sparkInk/.test(x.key))).toBeLessThan(six.findIndex((x) => x.key === "star"));
    expect(nine.some((x) => /^sparkInk/.test(x.key))).toBe(false);
    expect(nine.some((x) => /^spark\d/.test(x.key) && x.mode === "add")).toBe(true);
  });
});

describe("kafli05 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const { buildHiminn } = await import("../src/shared/sets/himinn");
    const { buildHerbergi } = await import("../src/shared/sets/herbergi");
    const { ROOM_OPTS } = await import("../src/kaflar/kafli05/geo");
    B = {
      himinnKvold: (seed) => buildHiminn({ seed, time: "kvold", aurora: true, sunBehindHills: false }),
      himinnNoon: (seed) => buildHiminn({ seed, time: "hadegi-vetur", aurora: false, sunBehindHills: true }),
      himinnJune: (seed) => buildHiminn({ seed, time: "jonott", aurora: false, sunBehindHills: true }),
      herbergi: (seed) => buildHerbergi({ ...ROOM_OPTS, seed }),
    };
  }, 60000);
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(7)), b = digest(build(7));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  }, 240000);
  it("himinn's land and town change with the seed", () => {
    expect(digest(B.himinnKvold(8))).not.toEqual(digest(B.himinnKvold(7)));
  }, 120000);
});
