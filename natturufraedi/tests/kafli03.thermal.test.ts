// Kafli 3's thermal view (row 22) is crossfade-safe (Task 3.1 review 2): ChapterFilm draws two Worlds across a
// crossfade, and the room's materials are page-wide (kmat's cache), so the thermal swap (the room's prints to plain
// white, the window's view to the thermal violet) must happen per draw, bracketing each of the thermal World's own
// meshes, never by writing the shared materials in update().
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { SHOTS, is3D } from "../src/kaflar/kafli03/story";

type W = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
let A: W, B: W;
const camA = new THREE.PerspectiveCamera(), camB = new THREE.PerspectiveCamera(), sceneA = new THREE.Scene(), sceneB = new THREE.Scene();
const shot = (row: number) => SHOTS.find((s) => s.row === row)!;
/** a World's room meshes whose (shared, two-tone) materials carry a print map */
const mapped = (w: W) => {
  const out: THREE.Mesh[] = [];
  (w as unknown as { herb: THREE.Object3D }).herb.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !Array.isArray(m.material) && (m.material as THREE.MeshLambertMaterial).isMeshLambertMaterial && (m.material as THREE.MeshLambertMaterial).map) out.push(m); });
  return out;
};
const mapOf = (m: THREE.Mesh) => (m.material as THREE.MeshLambertMaterial).map;
/** every room material's own map, before any World is posed */
const ORIG = new Map<THREE.Material, THREE.Texture | null>();
/** draw one mesh as the renderer would: its onBeforeRender, then (the draw), then its onAfterRender */
const draw = (m: THREE.Mesh, cam: THREE.Camera, scene: THREE.Scene, during: () => void) => {
  const r = {} as THREE.WebGLRenderer, g = m.geometry, mat = m.material as THREE.Material;
  m.onBeforeRender(r, scene, cam, g, mat, null as never); during(); m.onAfterRender(r, scene, cam, g, mat, null as never);
};

beforeAll(async () => {
  fakeCanvas();
  const { World } = await import("../src/kaflar/kafli03/world");
  A = new World() as unknown as W; B = new World() as unknown as W;
  for (const m of [...mapped(A), ...mapped(B)]) ORIG.set(m.material as THREE.Material, mapOf(m));
});

describe("kafli03 thermal view across a crossfade (two Worlds, shared materials)", () => {
  it("a World in row 22 leaves the other World's room maps and window alone outside its own draws", () => {
    const t = shot(22), o = shot(21);
    expect(ORIG.size).toBeGreaterThan(3);
    A.update(t.id, t.a + 5, camA, sceneA); B.update(o.id, o.a + 5, camB, sceneB);
    for (const m of mapped(B)) expect(mapOf(m), m.name).toBe(ORIG.get(m.material as THREE.Material));
    const view = (B.root.getObjectByName("view") as THREE.Mesh).material as THREE.MeshBasicMaterial;
    expect(view.color.getHexString()).toBe("ffffff");
    // the order reversed (the other layer posed first) changes nothing
    B.update(o.id, o.a + 6, camB, sceneB); A.update(t.id, t.a + 6, camA, sceneA);
    for (const m of mapped(B)) expect(mapOf(m), m.name).toBe(ORIG.get(m.material as THREE.Material));
    expect(view.color.getHexString()).toBe("ffffff");
  });
  it("the thermal World's own draws see plain white maps and the violet window; the other World's draws the prints", () => {
    const t = shot(22), o = shot(21);
    A.update(t.id, t.a + 7, camA, sceneA); B.update(o.id, o.a + 7, camB, sceneB);
    for (const a of mapped(A).filter((m) => m.visible)) {
      const keep = ORIG.get(a.material as THREE.Material);
      draw(a, camA, sceneA, () => { const map = mapOf(a)!; expect(map, a.name).not.toBe(keep); expect((map.image as { width: number }).width).toBe(1); });
      expect(mapOf(a), a.name).toBe(keep);
    }
    for (const b of mapped(B)) draw(b, camB, sceneB, () => expect(mapOf(b), b.name).toBe(ORIG.get(b.material as THREE.Material)));
    const va = A.root.getObjectByName("view") as THREE.Mesh, vb = B.root.getObjectByName("view") as THREE.Mesh;
    draw(va, camA, sceneA, () => expect((va.material as THREE.MeshBasicMaterial).color.getHexString()).not.toBe("ffffff"));
    draw(vb, camB, sceneB, () => expect((vb.material as THREE.MeshBasicMaterial).color.getHexString()).toBe("ffffff"));
    expect((va.material as THREE.MeshBasicMaterial).color.getHexString()).toBe("ffffff");
  });
  it("after the thermal shot ends (the layer moves on, or is dropped mid-swap), every map is back", () => {
    const t = shot(22), o = shot(28);
    A.update(t.id, t.a + 3, camA, sceneA);
    // the crossfade's thermal layer is unmounted; the remaining World is posed on row 22, then on row 28
    B.update(t.id, t.a + 4, camB, sceneB); B.update(o.id, o.a + 2, camB, sceneB);
    for (const m of [...mapped(A), ...mapped(B)]) expect(mapOf(m), m.name).toBe(ORIG.get(m.material as THREE.Material));
  });
});

describe("kafli03 the per-draw guard (Task 5.1 review 1, I1): no per-draw material shared with an unhooked mesh in a World", () => {
  it("posed on every shot (the thermal row 22 among them), every mesh of a material that some mesh sets per draw is hooked", () => {
    const W = new (A.constructor as new () => W)(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    for (const s of SHOTS.filter((x) => is3D(x.id))) { W.update(s.id, s.a + 10, cam, sc); expectPerDrawSafe(W.root, `row ${s.row}`); }
  }, 120000);
});
