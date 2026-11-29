// Set builders paint their textures on canvases (shared/look/paint.ts ctex), and vitest runs in node, which has no
// `document`. fakeCanvas() installs a stand-in whose canvases take every 2D call and paint nothing, so a builder runs
// whole and its geometry can be compared (digest). It never replaces a real document.
import * as THREE from "three";

/** a function-proxy that answers every property read and call with itself (a 2D context, a gradient, image data) */
const sink: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : sink), apply: () => sink, set: () => true });

export function fakeCanvas() {
  const g = globalThis as { document?: unknown };
  if (g.document) return;
  g.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => sink }) };
}

/** a set's geometry as numbers: per mesh (in traversal order) its vertex count and a weighted sum of its positions
 *  (world space) and of its colours, rounded to 1e-4; equal for equal geometry */
export function digest(o: THREE.Object3D): number[][] {
  o.updateMatrixWorld(true);
  const out: number[][] = [];
  const v = new THREE.Vector3();
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position, col = m.geometry.attributes.color;
    let s = 0, k = 0;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
      s += v.x * ((i % 7) + 1) + v.y * ((i % 5) + 2) + v.z * ((i % 3) + 3);
      if (col) k += col.getX(i) + 2 * col.getY(i) + 3 * col.getZ(i);
    }
    out.push([p.count, Math.round(s * 1e4) / 1e4, Math.round(k * 1e4) / 1e4]);
  });
  return out;
}
