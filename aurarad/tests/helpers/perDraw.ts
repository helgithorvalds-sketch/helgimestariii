// The per-draw guard (Task 5.1 review 1, I1). A World that sets a page-wide material's value per draw (an
// onBeforeRender write, put back in onAfterRender) is crossfade-safe only if EVERY mesh that uses that material in
// the World is hooked: three r170 sorts a render list's opaque draws by material id and uploads a material's uniforms
// only when the material changes between draws, so the meshes of one material draw back to back and all of them get
// the values the first one uploaded. An unhooked mesh that sorts first hands its rest value to the hooked ones (their
// per-draw value never reaches the GPU); a hooked one that sorts first hands its value to the unhooked ones.
// perDrawGaps walks a posed World's root, groups its meshes by material, and lists every material that some mesh
// hooks (its onBeforeRender is not the prototype's) but another mesh uses unhooked.
import * as THREE from "three";
import { expect } from "vitest";

const REST = THREE.Object3D.prototype.onBeforeRender;
/** does the object set something per draw (an onBeforeRender of its own) */
export const hooked = (o: THREE.Object3D) => o.onBeforeRender !== REST;

export type PerDrawGap = { material: string; hooked: string[]; unhooked: string[] };
/** the materials under root that some mesh hooks and another uses unhooked (an empty list: safe) */
export function perDrawGaps(root: THREE.Object3D): PerDrawGap[] {
  const users = new Map<THREE.Material, THREE.Mesh[]>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const mat of ([] as THREE.Material[]).concat(m.material)) { const l = users.get(mat); if (l) l.push(m); else users.set(mat, [m]); }
  });
  const label = (m: THREE.Mesh) => {
    let n = m.name || "(unnamed)", p = m.parent;
    while (p && p !== root) { if (p.name) n = `${p.name}/${n}`; p = p.parent; }
    return n;
  };
  const gaps: PerDrawGap[] = [];
  for (const [mat, ms] of users) {
    const h = ms.filter(hooked);
    if (h.length && h.length < ms.length) {
      const col = (mat as THREE.MeshLambertMaterial).color?.getHexString?.() ?? "";
      gaps.push({ material: `${mat.type} #${col} ${mat.uuid.slice(0, 8)}`, hooked: h.map(label), unhooked: ms.filter((m) => !hooked(m)).map(label) });
    }
  }
  return gaps;
}
/** asserts a posed World's per-draw writes are safe within the World (no material both hooked and used unhooked) */
export function expectPerDrawSafe(root: THREE.Object3D, tag: string) {
  expect(perDrawGaps(root), tag).toEqual([]);
}
