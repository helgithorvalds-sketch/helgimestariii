// Terrain helpers shared by every chapter's world (moved from Kafli 1's build.ts on their first reuse, Kafli 2): a
// smooth noise of a ground position, a heightfield over a grid and a hill on a polar grid, both vertex-coloured by a
// function of the position, the height and the slope.
import * as THREE from "three";

/** a smooth noise of (x, z) in about -1.75..1.75; s scales its features */
export const noise = (x: number, z: number, s = 1) =>
  Math.sin(x * 0.031 * s + 1.3) * Math.sin(z * 0.027 * s + 0.7) + 0.5 * Math.sin(x * 0.083 * s + z * 0.061 * s + 2.1) + 0.25 * Math.sin(x * 0.19 * s - z * 0.17 * s);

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
