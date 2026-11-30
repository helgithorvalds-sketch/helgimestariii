// Kafli 6's set `sneid`: the cut under the injection well (row 1: the lens sinks down into it), a cake slice of the
// heath in its own frame at SNEID_AT. Its face (z = 0) runs from the mossy surface down through young broken lava and
// broad basalt flows with rusty scoria between them to the porous basalt deep down; the borehole is a slot in the face
// (its steel casing down to the porous zone, the carbonated water in it); where the lens comes close the pores are real
// cups in the face (uneven rims, shared point for point with the face's holes), filled with deep water and lined with a
// pale calcite crust near the rim, and white crystals grow unevenly from their walls (setSneid: each World's own
// instance matrices, so a crossfade's two Worlds keep their own growth). On top: the surface strip of moss (the heath's
// material) and the wellhead (holur.ts).
import * as THREE from "three";
import { Batch, V } from "../../shared/kit/batch";
import { heightfield } from "../../shared/kit/terrain";
import { hh, sm, vnoise } from "../../shared/math";
import { SNEID, SNEID_AT, PORES, crystalR, poreR, poreRim, type V3 } from "./geo";
import { sneidTex } from "./paint";
import { mat, heathMat, heathCol } from "./heidi";
import { wellhead } from "./holur";

/** the crystals in the pores (pure, deterministic): 5-14 per pore at uneven angles round its wall, more than half of
 *  them on its lower side; a ring w up the cup's wall (0 its floor .. pi/2 its rim) and a length factor each */
export const XTALS: { pore: number; a: number; w: number; len: number }[] = PORES.flatMap((p) => {
  const n = 5 + Math.floor(10 * hh(p.i, 48));
  return Array.from({ length: n }, (_, j) => {
    const q = p.i * 31 + j, low = hh(q, 49) < 0.55;
    return { pore: p.i, a: low ? -Math.PI / 2 + (hh(q, 50) - 0.5) * 2.2 : 2 * Math.PI * hh(q, 51), w: 0.85 + 0.5 * hh(q, 52), len: 0.62 + 0.38 * hh(q, 53) };
  });
});
/** the cup's lining by its ring (0 the rim .. 1 the floor): a pale crust of calcite on the wall near the rim, the deep
 *  water's teal below */
const LINING = new THREE.Color("#b9c4c0"), WATER = new THREE.Color("#2a5f70");
/** a pore's cup in the face, built on its rim's own points (so the face's hole and the cup meet in one edge): rings from
 *  the rim down to its floor, 0.75 of its mean radius deep, facing out of the face (lit from its opening) */
const cup = (p: (typeof PORES)[number], rings = 6) => {
  const rim = poreRim(p), N = rim.length, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color();
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, w = (Math.PI / 2) * (1 - t), k = Math.sin(w), z = i === 0 ? 0 : -0.75 * p.r * Math.cos(w);
    c.copy(LINING).lerp(WATER, Math.min(1, t * 2.2));
    for (const [x, y] of rim) { pos.push(i === 0 ? x : p.x + (x - p.x) * k, i === 0 ? y : p.y + (y - p.y) * k, z); col.push(c.r, c.g, c.b); }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N), cc = a + N, d = b + N; idx.push(a, b, cc, b, d, cc); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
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
  for (const p of PORES) shape.holes.push(new THREE.Path(poreRim(p).map(([x, y]) => new THREE.Vector2(x, y))));
  // (the slot's long edges carry a point at every height its walls have a vertex, so face and walls meet in one edge)
  const SLOT_Y = [...Array.from({ length: 65 }, (_, k) => -0.6 + ((poreTop + 0.6) * k) / 64), ...Array.from({ length: 40 }, (_, k) => poreTop - k - 1)];
  // (its opening 4 cm inside the walls' radius: the face's edge then always has the wall behind it, a clean depth step
  // for the ink, never a tie between two surfaces at the same depth that the ink would draw dashed)
  const lip = boreR - 0.04, slot = new THREE.Path([...SLOT_Y.map((y) => new THREE.Vector2(bore - lip, y)), ...SLOT_Y.slice().reverse().map((y) => new THREE.Vector2(bore + lip, y))]);
  shape.holes.push(slot);
  const fg = new THREE.ShapeGeometry(shape, 20), fp = fg.attributes.position as THREE.BufferAttribute, fu = fg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) fu.setXY(i, (fp.getX(i) + w / 2) / w, (fp.getY(i) + depth) / depth);
  const face = new THREE.Mesh(fg, mat("sneidFace" + s, () => ({ map: sneidTex(s) }))); face.name = "face"; face.receiveShadow = true; g.add(face);
  // ---- the pores: cups of deep water, a pale calcite crust lining them near the rim ----
  const pores = new THREE.Group(), pb = new Batch(); pores.name = "pores";
  for (const p of PORES) pb.add(cup(p), mat("poreCup", () => ({ vertexColors: true })));
  pb.build(pores, false, true); g.add(pores);
  // ---- the borehole: its slot's walls (the casing down to the porous zone, then bare rock) and the water in it ----
  const half = (y0: number, y1: number, col: string, name: string, rows: number) => {
    const c = new THREE.CylinderGeometry(boreR, boreR, y0 - y1, 16, rows, true, Math.PI / 2, Math.PI).scale(-1, 1, 1).translate(bore, (y0 + y1) / 2, 0);
    b.add(c, mat(name, () => ({ color: col, side: THREE.DoubleSide })));
  };
  half(-0.6, poreTop, "#7d8a98", "boreCasing", 64); half(poreTop, -104, "#2a2e36", "boreRock", 40);
  b.add(new THREE.PlaneGeometry(boreR * 0.9, 103.4).translate(bore, -52.3, -boreR * 0.7), mat("boreWater2", () => ({ color: "#2f5d74" })));
  // ---- the surface strip: the heath's moss on the slab's top, flat at its cut edge; the wellhead over the bore ----
  const top = heightfield(-w / 2, w / 2, -70, 0, 46, 70, (x, z) => 0.35 * vnoise(x + s * 9, z, 1 / 5) * sm(0, 1.5, -z) * (1 - sm(-3, 3, Math.abs(x - bore) - 3) * sm(-4, -1, z)),
    (x, z, y, sl) => heathCol(x, z, y, sl, "sumar", new THREE.Color(), s), 6);
  const surface = new THREE.Mesh(top, heathMat("sumar")); surface.name = "surface"; surface.receiveShadow = true; g.add(surface);
  wellhead(b, [bore, 0, -1.2]);
  b.build(g);
  // ---- the crystals: white calcite growing from each pore's wall toward its middle ----
  const cm = mat("calcite", () => ({ color: "#f3f1ea" }));
  const crystals = new THREE.InstancedMesh(crystalGeo(), cm, XTALS.length);
  crystals.name = "crystals"; crystals.castShadow = false; crystals.receiveShadow = true; crystals.frustumCulled = false;
  g.add(crystals);
  setSneid(g, { crystal: 0 });
  return g;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** the crystals' growth (0..1) for this World's frame: each crystal stands on its pore's wall and reaches toward the
 *  pore's middle (a little out of the face), its length its share of the wall's own radius there, so the crystals
 *  close in on the middle as they grow but never cross it */
export function setSneid(g: THREE.Object3D, st: { crystal: number }) {
  const m = g.getObjectByName("crystals") as THREE.InstancedMesh;
  XTALS.forEach((x, n) => {
    const p = PORES[x.pore], R = poreR(p, x.a), reach = crystalR(p, st.crystal) / p.r;
    const foot: V3 = [p.x + R * Math.sin(x.w) * Math.cos(x.a), p.y + R * Math.sin(x.w) * Math.sin(x.a), -0.75 * p.r * Math.cos(x.w)];
    const dir = V(p.x - foot[0], p.y - foot[1], 0.3 * p.r - foot[2]).normalize(), len = reach * R * x.len;
    Q.setFromUnitVectors(UP, dir); P3.set(...foot); S3.set(len * 1.4, len, len * 1.4);
    M.compose(P3, Q, len > 1e-6 ? S3 : S3.set(0, 0, 0)); m.setMatrixAt(n, M);
  });
  m.instanceMatrix.needsUpdate = true;
}
