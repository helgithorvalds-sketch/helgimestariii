// Kafli 6's set `sneid`: the cut under the injection well (row 1: the lens sinks down into it), a cake slice of the
// heath in its own frame at SNEID_AT. Its face (z = 0) runs from the mossy surface down through young broken lava and
// broad basalt flows with rusty scoria between them to the porous basalt deep down; the borehole is a slot in the face
// (its steel casing down to the porous zone, the carbonated water in it); where the lens comes close the pores are real
// cups in the face, filled with deep teal water, and white crystals grow from their walls (setSneid: each World's own
// instance matrices, so a crossfade's two Worlds keep their own growth). On top: the surface strip of moss (the heath's
// material) and the wellhead (holur.ts).
import * as THREE from "three";
import { Batch, V } from "../../shared/kit/batch";
import { heightfield } from "../../shared/kit/terrain";
import { hh, sm, vnoise } from "../../shared/math";
import { SNEID, SNEID_AT, PORES, crystalR, type V3 } from "./geo";
import { sneidTex } from "./paint";
import { mat, heathMat, heathCol } from "./heidi";
import { wellhead } from "./holur";

/** crystals per pore */
export const PER_PORE = 10;
/** a pore's cup in the face: inward-facing (lit from its opening), its depth 0.75 of its radius */
const cup = (x: number, y: number, r: number, seg = 20, rings = 6) => {
  const pos: number[] = [], nrm: number[] = [], idx: number[] = [], P = (a: number, f: number) => [x + r * Math.sin(a) * Math.cos(f), y + r * Math.sin(a) * Math.sin(f), -0.75 * r * Math.cos(a)];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
    const a = (Math.PI / 2) * (i / rings), f = (2 * Math.PI * j) / seg, p = P(a, f), n = V(-Math.sin(a) * Math.cos(f), -Math.sin(a) * Math.sin(f), Math.cos(a) / 0.75).normalize();
    pos.push(...p); nrm.push(n.x, n.y, n.z);
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx);
  return g;
};
/** a calcite crystal (unit length along +y from its foot): a six-sided prism with a pointed tip */
const crystalGeo = () => {
  const g = new THREE.CylinderGeometry(0.0, 0.2, 0.32, 6, 1).translate(0, 0.84, 0);
  const prism = new THREE.CylinderGeometry(0.2, 0.2, 0.68, 6, 1).translate(0, 0.34, 0);
  const pos = [...(prism.toNonIndexed().attributes.position.array as Float32Array), ...(g.toNonIndexed().attributes.position.array as Float32Array)];
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.computeVertexNormals();
  out.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  return out;
};

/** the cut as a Group at SNEID_AT (named parts: face, pores, crystals, bore, surface) */
export function buildSneid(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), s = o.seed, { w, depth, bore, boreR, poreTop } = SNEID, b = new Batch();
  g.name = "sneid"; g.position.set(...SNEID_AT);
  // ---- the face: the strata painting with the near pores and the borehole's slot cut out of it ----
  const shape = new THREE.Shape([new THREE.Vector2(-w / 2, -depth), new THREE.Vector2(w / 2, -depth), new THREE.Vector2(w / 2, 0), new THREE.Vector2(-w / 2, 0)]);
  for (const p of PORES) { const h = new THREE.Path(); h.absarc(p.x, p.y, p.r, 0, Math.PI * 2, true); shape.holes.push(h); }
  const slot = new THREE.Path([new THREE.Vector2(bore - boreR, -0.6), new THREE.Vector2(bore - boreR, -104), new THREE.Vector2(bore + boreR, -104), new THREE.Vector2(bore + boreR, -0.6)]);
  shape.holes.push(slot);
  const fg = new THREE.ShapeGeometry(shape, 20), fp = fg.attributes.position as THREE.BufferAttribute, fu = fg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) fu.setXY(i, (fp.getX(i) + w / 2) / w, (fp.getY(i) + depth) / depth);
  const face = new THREE.Mesh(fg, mat("sneidFace" + s, () => ({ map: sneidTex(s) }))); face.name = "face"; face.receiveShadow = true; g.add(face);
  // ---- the pores: cups of deep teal water ----
  const pores = new THREE.Group(), pb = new Batch(); pores.name = "pores";
  for (const p of PORES) pb.add(cup(p.x, p.y, p.r), mat("poreWater", () => ({ color: "#2f7f9a" })));
  pb.build(pores, false, true); g.add(pores);
  // ---- the borehole: its slot's walls (the casing down to the porous zone, then bare rock) and the water in it ----
  const half = (y0: number, y1: number, col: string, name: string) => {
    const c = new THREE.CylinderGeometry(boreR, boreR, y0 - y1, 16, 1, true, Math.PI / 2, Math.PI).scale(-1, 1, 1).translate(bore, (y0 + y1) / 2, 0);
    b.add(c, mat(name, () => ({ color: col, side: THREE.DoubleSide })));
  };
  half(-0.6, poreTop, "#7d8a98", "boreCasing"); half(poreTop, -104, "#2a2e36", "boreRock");
  b.add(new THREE.PlaneGeometry(boreR * 1.4, 103.4).translate(bore, -52.3, -boreR * 0.55), mat("boreWater", () => ({ color: "#5a9cc4" })));
  // ---- the surface strip: the heath's moss on the slab's top, flat at its cut edge; the wellhead over the bore ----
  const top = heightfield(-w / 2, w / 2, -70, 0, 46, 70, (x, z) => 0.35 * vnoise(x + s * 9, z, 1 / 5) * sm(0, 1.5, -z) * (1 - sm(-3, 3, Math.abs(x - bore) - 3) * sm(-4, -1, z)),
    (x, z, y, sl) => heathCol(x, z, y, sl, "sumar", new THREE.Color(), s), 6);
  const surface = new THREE.Mesh(top, heathMat("sumar")); surface.name = "surface"; surface.receiveShadow = true; g.add(surface);
  wellhead(b, [bore, 0, -1.2]);
  b.build(g);
  // ---- the crystals: white calcite growing from each pore's wall toward its middle ----
  const cm = mat("calcite", () => ({ color: "#f3f1ea" }));
  const crystals = new THREE.InstancedMesh(crystalGeo(), cm, PORES.length * PER_PORE);
  crystals.name = "crystals"; crystals.castShadow = false; crystals.receiveShadow = true; crystals.frustumCulled = false;
  g.add(crystals);
  setSneid(g, { crystal: 0 });
  return g;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** the crystals' growth (0..1) for this World's frame: each pore's crystals reach crystalR into it from its wall */
export function setSneid(g: THREE.Object3D, st: { crystal: number }) {
  const m = g.getObjectByName("crystals") as THREE.InstancedMesh;
  let n = 0;
  for (const p of PORES) {
    const R = crystalR(p, st.crystal);
    for (let j = 0; j < PER_PORE; j++) {
      const f = (2 * Math.PI * (j + 0.4 * hh(p.i * 7 + j, 71))) / PER_PORE, a = 0.95 + 0.4 * hh(p.i * 7 + j, 72);
      const foot: V3 = [p.x + p.r * Math.sin(a) * Math.cos(f), p.y + p.r * Math.sin(a) * Math.sin(f), -0.75 * p.r * Math.cos(a)];
      const dir = V(p.x - foot[0], p.y - foot[1], 0.35 * p.r - foot[2]).normalize();
      const len = R * (0.75 + 0.5 * hh(p.i * 7 + j, 73));
      Q.setFromUnitVectors(UP, dir); P3.set(...foot); S3.set(len * 1.4, len, len * 1.4);
      M.compose(P3, Q, len > 1e-6 ? S3 : S3.set(0, 0, 0)); m.setMatrixAt(n++, M);
    }
  }
  m.instanceMatrix.needsUpdate = true;
}
