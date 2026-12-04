// World-kit plumbing shared by every chapter: cached two-tone materials (shade.ts), simple geometry pieces in metres,
// and a Batch that merges static pieces into one mesh per material (so a whole town is a handful of draw calls).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { twoTone } from "../look/shade";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** a colour from hex, and the mix of two (t clamped to 0..1) */
export const C = (hex: string) => new THREE.Color(hex);
export const mixC = (a: string, b: string, t: number) => C(a).lerp(C(b), Math.max(0, Math.min(1, t)));
/** a texture set to repeat, sharp at grazing angles (anisotropy 16) */
export const rp = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };

/** a material or texture cache key for chapter `ch` ("02".."10"): "k02:grass". The caches (kmat, ctex) are page-wide,
 *  so a key copied into another chapter would hand it this chapter's material in Remotion Studio (review Minor 9).
 *  Kafli 1's keys predate it and stay "k1:...". */
export const key = (ch: string, name: string) => {
  if (!/^\d\d$/.test(ch)) throw new Error(`key: the chapter is its two-digit number ("02"), not ${JSON.stringify(ch)}`);
  return `k${ch}:${name}`;
};

const mats = new Map<string, THREE.Material>();
/** cached two-tone Lambert material by key (the same key always returns the same material, so batches merge by it);
 *  `lift` is twoTone's shade lift (default 1: unchanged), part of the material: the cache holds one material per key
 *  and lift, so a key asked for with another lift gets its own material, never the one made first */
export const kmat = (key: string, make: () => THREE.MeshLambertMaterialParameters, lift = 1): THREE.MeshLambertMaterial => {
  const k = lift === 1 ? key : `${key}|lift${lift.toFixed(3)}`;
  let m = mats.get(k) as THREE.MeshLambertMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(make()), lift); mats.set(k, m); }
  return m;
};

const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};

/** quad a,b,c,d counter-clockwise seen from its front; uv (u0, v0) at a, (u1, v1) at c */
export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};
/** triangle with planar uv: u along a->b in metres / tile, v up */
export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, tile = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  if (tile) {
    const e = b.clone().sub(a).normalize(), up = n.clone().cross(e);
    const uv = [a, b, c].flatMap((p) => { const d = p.clone().sub(a); return [d.dot(e) / tile, d.dot(up) / tile]; });
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  } else g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};
/** axis box from min to max; texture tiled every `tile` metres (0 = one image per face); top face always, bottom optional */
export const box = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z], [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};
/** box of size (sx, sy, sz) centred at the origin, then moved by matrix m (for rotated slabs, boards and beams) */
export const slab = (sx: number, sy: number, sz: number, m: THREE.Matrix4, tile = 0) =>
  box(V(-sx / 2, -sy / 2, -sz / 2), V(sx / 2, sy / 2, sz / 2), tile, true).applyMatrix4(m);

/** collects pieces by material and merges them into one static mesh per material */
export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (src.attributes.color) x.setAttribute("color", f32(src.attributes.color));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  /** every mesh of a group (its world matrix times m), by its own material */
  addGroup(o: THREE.Object3D, m: THREE.Matrix4 = new THREE.Matrix4(), filter: (mesh: THREE.Mesh) => boolean = () => true) {
    o.updateMatrixWorld(true);
    o.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh || !filter(mesh)) return;
      this.add(mesh.geometry, mesh.material as THREE.Material, new THREE.Matrix4().multiplyMatrices(m, mesh.matrixWorld));
    });
  }
  get empty() { return this.g.size === 0; }
  build(parent: THREE.Object3D, cast = true, receive = true) {
    const out: THREE.Mesh[] = [];
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = receive; mesh.matrixAutoUpdate = false;
      parent.add(mesh); out.push(mesh);
    }
    this.g.clear();
    return out;
  }
}

/** a soft box (cushions, mattresses, duvets): size (sx, sy, sz) centred at the origin, its edges and corners rounded
 *  with radius r (a box of `seg` segments a side, each vertex pulled onto the rounded shell); `puff` (m) bulges the top
 *  and bottom faces outward in their middles, like a filled cushion. Uv 0..1 across each face */
export const roundBox = (sx: number, sy: number, sz: number, r: number, seg = 8, puff = 0) => {
  const g = new THREE.BoxGeometry(sx, sy, sz, seg, seg, seg), p = g.attributes.position as THREE.BufferAttribute, nm = g.attributes.normal as THREE.BufferAttribute;
  const hx = sx / 2 - r, hy = sy / 2 - r, hz = sz / 2 - r, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    const d = v.clone().sub(c), n = d.length();
    if (n > 1e-9) { v.copy(c).addScaledVector(d, r / n); d.divideScalar(n); nm.setXYZ(i, d.x, d.y, d.z); } // the shell's own normal: no seams
    if (puff) v.y += Math.sign(v.y) * puff * Math.max(0, 1 - (v.x / (sx / 2)) ** 2) * Math.max(0, 1 - (v.z / (sz / 2)) ** 2);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
};
