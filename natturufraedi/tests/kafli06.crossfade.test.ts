// Kafli 6's world is crossfade-safe (the Kafli 3 thermalMaps and Kafli 4 warmGlass lessons): ChapterFilm draws two
// Worlds across a crossfade and the material caches are page-wide, so nothing a World changes per frame may be
// written onto a shared material in update(). What Kafli 6 changes per frame lives on each World's own objects (the
// pump on the crane's cable, the gauge's needle, the crystals in the cut's pores, the melting ice, the tipped blocks),
// and the changes on shared materials (the control box's blinking red lamp, the pump darkened in shadow) are set per
// draw. Each test poses two real Worlds and calls their meshes' own draw hooks by hand (which cannot see the GPU's
// uniform caching); the shared guard (tests/helpers/perDraw.ts) covers that: within a posed World, every mesh that uses
// a material some mesh hooks must itself be hooked (three r170 draws one material's meshes back to back and uploads
// its uniforms once).
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { SHOTS } from "../src/kaflar/kafli06/story";

type W = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
const shot = (row: number, set?: string) => SHOTS.find((s) => s.row === row && (set === undefined || (s.set ?? "") === set))!;
const draw = (m: THREE.Mesh, cam: THREE.Camera, scene: THREE.Scene, during: () => void) => {
  const r = {} as THREE.WebGLRenderer, g = m.geometry, mat = m.material as THREE.Material;
  m.onBeforeRender(r, scene, cam, g, mat, null as never); during(); m.onAfterRender(r, scene, cam, g, mat, null as never);
};
const pose = (row: number, k: number, set?: string) => {
  const w = new World(), s = shot(row, set), cam = new THREE.PerspectiveCamera(), scene = new THREE.Scene(), f = s.a + Math.round(k * (s.b - s.a - 1));
  w.update(s.id, f, cam, scene);
  return { w, s, cam, scene, f };
};

let World: new () => W;
let stateOf: typeof import("../src/kaflar/kafli06/geo").stateOf;
beforeAll(async () => {
  fakeCanvas();
  World = (await import("../src/kaflar/kafli06/world")).World as unknown as new () => W;
  stateOf = (await import("../src/kaflar/kafli06/geo")).stateOf;
}, 120000);

describe("the control box's red lamp, per draw", () => {
  it("two Worlds on rows 6 (the lamp blinking, on) and 7 (no alarm): the shared lamp material is untouched outside a draw, each draw sees its own World's light", () => {
    const r6 = shot(6);
    let f6 = r6.a; while (stateOf(r6, f6).alarm < 1) f6++;
    const A = new World(), B = new World(), r7 = shot(7), ca = new THREE.PerspectiveCamera(), cb = new THREE.PerspectiveCamera(), sa = new THREE.Scene(), sb = new THREE.Scene();
    A.update(r6.id, f6, ca, sa); B.update(r7.id, r7.a + 10, cb, sb);
    const la = A.root.getObjectByName("alarmLamp") as THREE.Mesh, lb = B.root.getObjectByName("alarmLamp") as THREE.Mesh;
    const mat = la.material as THREE.MeshLambertMaterial;
    expect(lb.material).toBe(mat);
    const rest = mat.emissiveIntensity;
    B.update(r7.id, r7.a + 11, cb, sb); A.update(r6.id, f6, ca, sa); // the other order changes nothing outside a draw
    expect(mat.emissiveIntensity).toBe(rest);
    let a = 0, b = 1;
    draw(la, ca, sa, () => (a = mat.emissiveIntensity)); draw(lb, cb, sb, () => (b = mat.emissiveIntensity));
    expect(a).toBeGreaterThan(1); expect(b).toBe(0);
    expect(mat.emissiveIntensity).toBe(rest);
  }, 120000);
});

describe("the shared per-draw guard", () => {
  it("one World posed on every sampler shot in turn (every set built): no material is both hooked and used unhooked", () => {
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS) { W.update(s.id, s.a + 10, cam, sc); expectPerDrawSafe(W.root, `row ${s.row} ${s.set ?? ""}`); }
  }, 180000);
});

describe("the pump in shadow (row 8), per draw", () => {
  it("two Worlds on rows 8 (the pump hangs in shadow) and 9 (the light falls on it): the crust's shared material is untouched outside a draw; row 8's draw is darker", () => {
    const A = pose(8, 0.5), B = pose(9, 0.5);
    const crust = (w: W) => { let m: THREE.Mesh | undefined; w.root.getObjectByName("pump")!.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh && (x.material as THREE.MeshLambertMaterial).map && !m) m = x; }); return m!; };
    const ma = crust(A.w), mb = crust(B.w), mat = ma.material as THREE.MeshLambertMaterial;
    expect(mb.material).toBe(mat);
    const rest = mat.color.getHex();
    A.w.update(A.s.id, A.f, A.cam, A.scene); B.w.update(B.s.id, B.f, B.cam, B.scene);
    expect(mat.color.getHex()).toBe(rest);
    let a = 0, b = 0;
    draw(ma, A.cam, A.scene, () => (a = mat.color.r)); draw(mb, B.cam, B.scene, () => (b = mat.color.r));
    expect(a).toBeLessThan(0.6 * b);
    expect(mat.color.getHex()).toBe(rest);
  }, 120000);
});

describe("per-World objects", () => {
  it("the pump and its cable: each World hangs its own pump at its own haul (rows 7 and 30)", () => {
    const A = pose(7, 0.5), B = pose(30, 0.5);
    const pa = A.w.root.getObjectByName("pump")!, pb = B.w.root.getObjectByName("pump")!;
    expect(pa).not.toBe(pb);
    const ha = stateOf(A.s, A.f).haul, hb = stateOf(B.s, B.f).haul;
    expect(ha).toBeLessThan(hb);
    pa.updateMatrixWorld(true); pb.updateMatrixWorld(true);
    expect(new THREE.Vector3().setFromMatrixPosition(pa.matrixWorld).y).toBeLessThan(new THREE.Vector3().setFromMatrixPosition(pb.matrixWorld).y);
  }, 120000);
  it("the gauge's needle: row 6 falling, read from each World's own needle", () => {
    const A = pose(6, 0), B = pose(6, 1);
    const na = A.w.root.getObjectByName("needle")!, nb = B.w.root.getObjectByName("needle")!;
    expect(na).not.toBe(nb);
    expect(na.rotation.z).not.toBeCloseTo(nb.rotation.z, 3);
  }, 120000);
  it("the crystals in the cut: two Worlds at different k keep their own growth (instance matrices on their own meshes)", () => {
    const A = new World(), B = new World(), s = shot(1, "sneid"), cam = new THREE.PerspectiveCamera(), scene = new THREE.Scene();
    A.update(s.id, s.a, cam, scene); B.update(s.id, s.b - 1, cam, scene);
    const ca = A.root.getObjectByName("crystals") as THREE.InstancedMesh, cb = B.root.getObjectByName("crystals") as THREE.InstancedMesh;
    expect(ca).not.toBe(cb);
    const scale = (m: THREE.InstancedMesh) => { const M = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(); let t = 0; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); M.decompose(p, q, s3); t += s3.x; } return t; };
    expect(scale(cb)).toBeGreaterThan(scale(ca));
  }, 120000);
  it("the kitchen: the set's glass and blocks are hidden only in the World whose row takes them up (rows 14, 21), the others keep them", () => {
    const A = pose(14, 0.5), B = pose(13, 0.5), C = pose(21, 0.5);
    const vis = (w: W, n: string) => { let v = false; w.root.traverse((o) => { if (o.name === n) v = o.visible; }); return v; };
    expect(vis(A.w, "glass")).toBe(false); expect(vis(B.w, "glass")).toBe(true);
    expect(vis(C.w, "blocks")).toBe(false); expect(vis(B.w, "blocks")).toBe(true);
  }, 120000);
});
