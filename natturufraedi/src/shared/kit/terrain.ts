// Terrain helpers shared by every chapter's world (moved from Kafli 1's build.ts on their first reuse, Kafli 2): a
// smooth noise of a ground position (now in shared/math.ts, re-exported here), a heightfield over a grid and a hill on
// a polar grid, both vertex-coloured by a function of the position, the height and the slope.
import * as THREE from "three";

// (noise moved to shared/math.ts on its first reuse by a pure contract, Kafli 3's geo.ts)
export { noise } from "../math";

/** heightfield over a grid; h(x, z) in metres, vertex colours from col(x, z, y, slope 0 flat .. 1 vertical) */
export const heightfield = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, h: (x: number, z: number) => number,
  col: (x: number, z: number, y: number, slope: number) => THREE.Color, uvScale = 20) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, h(x, z)); uv.setXY(i, x / uvScale, z / uvScale); }
  g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute, cols = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const c = col(p.getX(i), p.getZ(i), p.getY(i), 1 - n.getY(i)); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  return g;
};
/** a cone / mountain on a polar grid around (cx, cz): profile(r 0..R) in metres, vertex colours like heightfield */
export const polarHill = (R: number, nr: number, na: number, prof: (r: number, a: number) => number, col: (x: number, z: number, y: number, slope: number, r: number) => THREE.Color) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nr; i++) for (let j = 0; j < na; j++) {
    const r = (R * i) / nr, a = (j / na) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    pos.push(x, prof(r, a), z); uv.push(x / 20, z / 20);
  }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) {
    const a = i * na + j, b = i * na + ((j + 1) % na), c = (i + 1) * na + j, d = (i + 1) * na + ((j + 1) % na);
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, cols = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), c = col(x, z, p.getY(i), 1 - n.getY(i), Math.hypot(x, z)); cols.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  return g;
};

/** a chapter's ground as a polar grid round `centre` (moved from Kafli 3's Ok, Kafli 4's 1930 land and hill on their
 *  reuse): rings `step[0]` m apart near the middle, `step[1]` x r further out, out past rMax; `na` vertices a ring; the
 *  height and the vertex colour (fed the vertex's position, read back from the float array, and its slope) are the
 *  chapter's; uv = position / uvScale */
export const gradedPolarGround = (o: { centre: [number, number]; rMax: number; step: [number, number]; na: number; uvScale: number;
  height: (x: number, z: number) => number; colour: (x: number, z: number, y: number, slope: number, c: THREE.Color) => THREE.Color }) => {
  const [cx, cz] = o.centre, NA = o.na, rings = [0];
  while (rings[rings.length - 1] < o.rMax) { const r = rings[rings.length - 1]; rings.push(r + Math.max(o.step[0], o.step[1] * r)); }
  const nv = 1 + (rings.length - 1) * NA, pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  pos.set([cx, o.height(cx, cz), cz]);
  for (let i = 1; i < rings.length; i++) for (let j = 0; j < NA; j++) {
    const a = (j / NA) * Math.PI * 2, x = cx + Math.cos(a) * rings[i], z = cz + Math.sin(a) * rings[i], k = 1 + (i - 1) * NA + j;
    pos.set([x, o.height(x, z), z], k * 3); uv.set([x / o.uvScale, z / o.uvScale], k * 2);
  }
  const idx: number[] = [];
  for (let j = 0; j < NA; j++) idx.push(0, 1 + ((j + 1) % NA), 1 + j);
  for (let i = 1; i < rings.length - 1; i++) for (let j = 0; j < NA; j++) {
    const a = 1 + (i - 1) * NA + j, b = 1 + (i - 1) * NA + ((j + 1) % NA), c = a + NA, d = b + NA;
    idx.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const nrm = geo.attributes.normal as THREE.BufferAttribute, c = new THREE.Color();
  for (let k = 0; k < nv; k++) { o.colour(pos[k * 3], pos[k * 3 + 2], pos[k * 3 + 1], 1 - nrm.getY(k), c); col.set([c.r, c.g, c.b], k * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
};

/** a ground over a graded grid (moved from Kafli 7's slope, beach and sea floor, its three users): a vertex at every
 *  (x, z) of the ascending lists xs x zs, so it can be finer where the lens is close; `at(x, z, c)` gives the height
 *  there and sets the vertex's colour in c; uv = position / uvScale */
export const gradedGrid = (xs: readonly number[], zs: readonly number[], at: (x: number, z: number, c: THREE.Color) => number, uvScale: number) => {
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color(), nx = xs.length;
  for (const z of zs) for (const x of xs) { pos.push(x, at(x, z, c), z); uv.push(x / uvScale, z / uvScale); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
};
