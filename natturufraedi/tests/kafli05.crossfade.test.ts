// Kafli 5's world is crossfade-safe (the Kafli 3 thermalMaps and Kafli 4 warmGlass lessons): ChapterFilm draws two
// Worlds across a crossfade and the material caches are page-wide, so nothing a World changes per frame may be
// written onto a shared material in update(). What Kafli 5 changes per frame is set per draw, bracketing each of the
// World's own meshes: the spark's blue light on the door's metal handle, the town's lit windows; the aurora's motion
// lives on each set's own materials. Each test poses two real Worlds and calls their meshes' draw hooks (before, the
// draw, after) in a renderer's order; that cannot see three's uniform cache, so the per-draw guard
// (tests/helpers/perDraw.ts) also checks that every mesh sharing a per-draw material is hooked (Task 5.1 review 1, I1).
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { SHOTS } from "../src/kaflar/kafli05/story";

type W = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
const shot = (row: number, set?: string) => SHOTS.find((s) => s.row === row && (set === undefined || (s.set ?? "") === set))!;
const draw = (m: THREE.Mesh, cam: THREE.Camera, scene: THREE.Scene, during: () => void) => {
  const r = {} as THREE.WebGLRenderer, g = m.geometry, mat = m.material as THREE.Material;
  m.onBeforeRender(r, scene, cam, g, mat, null as never); during(); m.onAfterRender(r, scene, cam, g, mat, null as never);
};
/** the frame of a shot where its spark is brightest */
const sparkFrame = async (row: number) => {
  const { stateOf } = await import("../src/kaflar/kafli05/geo");
  const s = shot(row); let best = s.a, v = -1;
  for (let f = s.a; f < s.b; f++) { const k = stateOf(s, f).spark; if (k > v) { v = k; best = f; } }
  return best;
};

let World: new () => W;
beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli05/world")).World as unknown as new () => W; }, 120000);

describe("the spark's light on the door handle, per draw", () => {
  it("two Worlds on rows 9 (the spark) and 8 (the finger, no spark yet): the shared metal is untouched outside a draw, each draw sees its own World's glow", async () => {
    const A = new World(), B = new World(), r9 = shot(9), r8 = shot(8), ca = new THREE.PerspectiveCamera(), cb = new THREE.PerspectiveCamera(), sa = new THREE.Scene(), sb = new THREE.Scene();
    const f9 = await sparkFrame(9);
    A.update(r9.id, f9, ca, sa); B.update(r8.id, r8.a + 10, cb, sb);
    const ha = A.root.getObjectByName("handle") as THREE.Mesh, hb = B.root.getObjectByName("handle") as THREE.Mesh;
    const mat = ha.material as THREE.MeshLambertMaterial;
    expect(hb.material).toBe(mat);
    const rest = { i: mat.emissiveIntensity, c: mat.emissive.getHex() };
    // the other order (B posed last) changes nothing outside a draw
    B.update(r8.id, r8.a + 11, cb, sb); A.update(r9.id, f9, ca, sa);
    expect(mat.emissiveIntensity).toBe(rest.i); expect(mat.emissive.getHex()).toBe(rest.c);
    let a = 0, b = 1, ab = 0;
    draw(ha, ca, sa, () => { a = mat.emissiveIntensity; ab = mat.emissive.b; }); draw(hb, cb, sb, () => (b = mat.emissiveIntensity * (mat.emissive.r + mat.emissive.g + mat.emissive.b)));
    expect(a).toBeGreaterThan(0.5); expect(ab).toBeGreaterThan(0); expect(b).toBe(0);
    expect(mat.emissiveIntensity).toBe(rest.i); expect(mat.emissive.getHex()).toBe(rest.c);
  }, 120000);
});

describe("the town's lit windows and the aurora, per World", () => {
  it("two Worlds on rows 2 (the aurora over the roofs) and 3 (the frosty town before it): the aurora shows only in its own World; the lit windows' shared material is untouched outside a draw", () => {
    const A = new World(), B = new World(), r2 = shot(2), r3 = shot(3), ca = new THREE.PerspectiveCamera(), cb = new THREE.PerspectiveCamera(), sa = new THREE.Scene(), sb = new THREE.Scene();
    A.update(r2.id, r2.a + 10, ca, sa); B.update(r3.id, r3.a + 10, cb, sb);
    expect(A.root.getObjectByName("aurora")!.visible).toBe(true);
    expect(B.root.getObjectByName("aurora")!.visible).toBe(false);
    const wa = A.root.getObjectByName("litWindows") as THREE.Mesh, wb = B.root.getObjectByName("litWindows") as THREE.Mesh, mat = wa.material as THREE.MeshLambertMaterial, rest = mat.emissiveIntensity;
    expect(wb.material).toBe(mat);
    B.update(r3.id, r3.a + 11, cb, sb); A.update(r2.id, r2.a + 11, ca, sa);
    expect(mat.emissiveIntensity).toBe(rest);
    let a = 0, b = 0;
    draw(wa, ca, sa, () => (a = mat.emissiveIntensity)); draw(wb, cb, sb, () => (b = mat.emissiveIntensity));
    expect(a).toBeGreaterThan(0.5); expect(b).toBeGreaterThan(0.5);
    expect(mat.emissiveIntensity).toBe(rest);
  }, 120000);
  it("the aurora moves with each World's own frame (its time on its own materials)", () => {
    const A = new World(), B = new World(), r2 = shot(2), r29 = shot(29), ca = new THREE.PerspectiveCamera(), cb = new THREE.PerspectiveCamera(), sa = new THREE.Scene(), sb = new THREE.Scene();
    A.update(r2.id, r2.a + 3, ca, sa); B.update(r29.id, r29.a + 15, cb, sb);
    const t = (w: W) => { let v = NaN; w.root.getObjectByName("aurora")!.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial; if ((o as THREE.Mesh).isMesh && Number.isNaN(v)) v = m.uniforms.uTime.value as number; }); return v; };
    expect(t(A)).not.toBeCloseTo(t(B), 3);
    expect(t(A)).toBeCloseTo((r2.a + 3) / 30, 6); expect(t(B)).toBeCloseTo((r29.a + 15) / 30, 6);
  }, 120000);
});

describe("the per-draw guard: no per-draw material is shared with an unhooked mesh in the same World", () => {
  it("every shot posed: the handle's metal, the town's lit windows and the house's own window each drawn only by hooked meshes", () => {
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS) { W.update(s.id, s.a + 10, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.set ?? ""}`); }
  }, 120000);
});
