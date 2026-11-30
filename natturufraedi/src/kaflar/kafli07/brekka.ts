// The puffin slope (Kafli 7, rows 5 and 30): a patch of Heimaklettur's upper grass laid exactly over the pilot's own
// mountain (its facets read from the island's mesh, not copied), with what the close shots need: soft tussocks of
// late-summer grass, the burrows (a dark mouth in the slope, a lip of bare earth and its spoil heap downhill of it), a
// few grey stones. It opts into the daylight pack (dusk is the pack's
// rokkur): its grass is a soft micro map faded with distance under a budgeted macro (shared/look/macro.ts), so far
// off it settles into the mountain's own green. The puffling's burrow is BURROWS[0], in the patch's middle.
import * as THREE from "three";
import { Batch, kmat, key, rp, C, mixC } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { withMacro, budgetMacroTex, DAYLIGHT_FADE } from "../../shared/look/macro";
import { vnoise, hh, sm } from "../../shared/math";
import { HEIMAKLETTUR } from "../kafli01/heimaey";
import { BREKKA, BURROWS } from "./geo";

const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("07", name), make);
export type BrekkaOpts = { seed: number; island: THREE.Object3D };

/** a height lookup on a mesh's surface seen from above: its triangles binned on a coarse x-z grid; h(x, z) is the
 *  highest facet over (x, z) (the mountain's own shape, exactly), or null off it */
export const surfaceOf = (mesh: THREE.Mesh, cell = 12) => {
  const p = mesh.geometry.attributes.position, idx = mesh.geometry.index, n = idx ? idx.count : p.count;
  mesh.updateWorldMatrix(true, false);
  const v = (i: number) => new THREE.Vector3().fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(mesh.matrixWorld);
  const bins = new Map<string, THREE.Vector3[][]>(), k = (i: number, j: number) => `${i}|${j}`;
  for (let t = 0; t < n; t += 3) {
    const tri = [v(t), v(t + 1), v(t + 2)];
    const xs = tri.map((q) => q.x), zs = tri.map((q) => q.z);
    for (let i = Math.floor(Math.min(...xs) / cell); i <= Math.floor(Math.max(...xs) / cell); i++) for (let j = Math.floor(Math.min(...zs) / cell); j <= Math.floor(Math.max(...zs) / cell); j++) {
      const l = bins.get(k(i, j)); if (l) l.push(tri); else bins.set(k(i, j), [tri]);
    }
  }
  return (x: number, z: number) => {
    let best: number | null = null;
    for (const [a, b, c] of bins.get(k(Math.floor(x / cell), Math.floor(z / cell))) ?? []) {
      const d = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z);
      if (Math.abs(d) < 1e-9) continue;
      const l1 = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / d, l2 = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / d, l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const y = l1 * a.y + l2 * b.y + l3 * c.y;
      if (best === null || y > best) best = y;
    }
    return best;
  };
};
/** the island's Heimaklettur mesh (the one standing over the massif's middle and reaching its height) */
export const heimaklettur = (island: THREE.Object3D) => {
  let hk: THREE.Mesh | null = null;
  island.updateMatrixWorld(true);
  island.traverse((o) => {
    const m = o as THREE.Mesh;
    if (hk || !m.isMesh) return;
    m.geometry.computeBoundingBox();
    const bb = m.geometry.boundingBox!;
    if (bb.min.x < HEIMAKLETTUR.x && bb.max.x > HEIMAKLETTUR.x && bb.min.z < HEIMAKLETTUR.z && bb.max.z > HEIMAKLETTUR.z && bb.max.y > 150) hk = m;
  });
  if (!hk) throw new Error("brekka: no Heimaklettur in the island");
  return hk as THREE.Mesh;
};

/** late-summer grass up close (512 x 512, ~4 m a tile): a soft green ground with fine, faint blades (no rims) */
const grassNearTex = () => ctex(key("07", "grassNear"), 512, 512, (g, r) => {
  g.fillStyle = "#c8cfa8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, rad = 40 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() > 0.5 ? "232,226,170" : "150,170,110"; gr.addColorStop(0, `rgba(${c},0.22)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.lineCap = "round"; g.lineWidth = 2;
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, h = 5 + r() * 9; g.strokeStyle = r() < 0.5 ? "rgba(250,248,210,0.22)" : "rgba(70,90,50,0.2)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - h); g.stroke(); }
});
/** the slope's soft macro, inside the texture budget: broad pale dry patches and darker damp hollows */
const slopeMacro = () => budgetMacroTex(key("07", "slopeMacro"), "#d8d8cf", [
  { n: 22, rx: [60, 160], ry: [30, 90], rgb: [255, 246, 200], alpha: 0.14 },
  { n: 18, rx: [40, 120], ry: [30, 80], rgb: [60, 80, 50], alpha: 0.13 },
], 0.05);
const grassMat = () => withMacro(mat("brekka", () => ({ vertexColors: true, map: rp(grassNearTex()) })), rp(slopeMacro()), "k07slope", 60, 17, { fade: DAYLIGHT_FADE });

const GRASS = C("#8fb35a"), DRY = C("#b8b070"), SOIL = C("#6e5240");

/** the slope as a Group: "ground" (the patch), "burrows" (the dark mouths), "stones" */
export function buildBrekka(o: BrekkaOpts): THREE.Group {
  const hk = heimaklettur(o.island), H = surfaceOf(hk), [cx, , cz] = BREKKA.at, R = BREKKA.r, s = o.seed;
  // (this World's own mountain, lying a hand's breadth under the patch, casts no shadow on it: at the low dusk key its
  // facets would stripe the grass)
  hk.castShadow = false;
  // the mountain under the patch, its facets' creases softened (a cross of samples 2.5 m apart): at the low lens of the
  // close shots a crease between two big facets reads as a ridge line across the grass; the patch's lift keeps it over
  // the facets (a softened convex crease dips under them by a few centimetres)
  const raw = (x: number, z: number) => H(x, z) ?? BREKKA.at[1], E = 2.5;
  const base = (x: number, z: number) => (2 * raw(x, z) + raw(x + E, z) + raw(x - E, z) + raw(x, z + E) + raw(x, z - E)) / 6;
  // where each burrow is, and which way its mouth looks (downhill)
  const down = (x: number, z: number): [number, number] => { const e = 0.6, gx = base(x + e, z) - base(x - e, z), gz = base(x, z + e) - base(x, z - e), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; };
  // (the puffling's own burrow, the first, looks west along the slope, so the row-5 lens beside it sees into its mouth)
  const holes = BURROWS.map(([bx, bz], i) => { const x = cx + bx + (i ? 0.4 * (hh(i, s) - 0.5) : 0), z = cz + bz + (i ? 0.4 * (hh(i, s + 1) - 0.5) : 0); return { x, z, d: i ? down(x, z) : [-1, 0] as [number, number] }; });
  // the patch: the mountain's facets, a hand's breadth over them, plus tussocks and the burrows' lips and heaps
  const step = 0.4, n = Math.round((2 * R) / step), pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  const c = new THREE.Color();
  /** the patch's height at (x, z) (its lift, the tussocks, the burrows' banks, heaps and hollows) and how much bare
   *  earth shows there (0..1) */
  const lie = (x: number, z: number) => {
    const edge = sm(R, R * 0.78, Math.max(Math.abs(x - cx), Math.abs(z - cz)));
    let tus = 0.07 * Math.max(0, vnoise(x, z, 1.1 + 0.07 * s)) + 0.02 * vnoise(x * 2.3, z * 2.3, 1.7), soil = 0;
    for (const hl of holes) {
      const dx = x - hl.x, dz = z - hl.z;
      if (dx * dx + dz * dz > 4) continue;
      const along = dx * hl.d[0] + dz * hl.d[1], side = -dx * hl.d[1] + dz * hl.d[0], r = Math.hypot(dx, dz);
      tus += 0.22 * Math.exp(-((along - 0.55) ** 2 / 0.09 + side ** 2 / 0.1)) + 0.2 * Math.exp(-((along + 0.2) ** 2 / 0.05 + side ** 2 / 0.12)) - 0.12 * Math.exp(-(r * r) / 0.03); // the heap downhill, the bank the mouth opens in, its hollow
      soil = Math.max(soil, Math.exp(-(((along - 0.3) ** 2) / 0.18 + side ** 2 / 0.14)));
    }
    return { y: base(x, z) + edge * (0.15 + tus) - (1 - edge) * 0.05, soil, edge, tus };
  };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = cx - R + i * step, z = cz - R + j * step, { y, soil, edge, tus } = lie(x, z);
    pos.push(x, y, z); uv.push(x / 4, z / 4);
    c.copy(mixC("#93b65a", "#76994a", 0.5 + 0.5 * vnoise(x * 0.5, z * 0.5, 0.9 + 0.05 * s))).lerp(DRY, 0.35 * Math.max(0, vnoise(x, z, 0.7)) + 0.2 * Math.max(0, tus * 4 - 0.4)).lerp(GRASS, 1 - edge).lerp(SOIL, Math.min(0.85, soil));
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, cc = a + n + 1, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = new THREE.Group(), ground = new THREE.Mesh(geo, grassMat());
  ground.name = "ground"; ground.receiveShadow = true; g.add(ground);
  // the burrows' mouths: a dark oval in the slope, looking downhill, a little sunk into the heap's uphill face
  const bb = new Batch(), dark = mat("burrow", () => ({ color: "#1d1714", side: THREE.DoubleSide })), rim = mat("burrowRim", () => ({ color: "#4a3628", side: THREE.DoubleSide }));
  holes.forEach((hl, i) => {
    const w = 0.38 + 0.1 * hh(i, s + 3), h = 0.28 + 0.06 * hh(i, s + 4), y = base(hl.x, hl.z) + 0.27;
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), new THREE.Vector3(hl.d[0], -0.25, hl.d[1]), new THREE.Vector3(0, 1, 0)).setPosition(hl.x + hl.d[0] * 0.12, y, hl.z + hl.d[1] * 0.12);
    bb.add(new THREE.CircleGeometry(1, 18).scale(w / 2 + 0.05, h / 2 + 0.04, 1).translate(0, 0, -0.005).applyMatrix4(m), rim);
    bb.add(new THREE.CircleGeometry(1, 18).scale(w / 2, h / 2, 1).applyMatrix4(m), dark);
  });
  const burrows = new THREE.Group(); burrows.name = "burrows"; bb.build(burrows); g.add(burrows);
  // a few grey stones (near-lens detail: the ink rims them)
  const sb = new Batch(), stone = mat("stone", () => ({ color: "#8d8a86" }));
  for (let i = 0; i < 9; i++) {
    const x = cx + (hh(i, s + 11) - 0.5) * 2 * R * 0.7, z = cz + (hh(i, s + 12) - 0.5) * 2 * R * 0.7, r = 0.2 + 0.45 * hh(i, s + 13);
    if (holes.some((hl) => Math.hypot(hl.x - x, hl.z - z) < 1.2)) continue;
    sb.add(new THREE.IcosahedronGeometry(r, 0).scale(1.3, 0.6, 1).rotateY(6.28 * hh(i, s + 14)).translate(x, base(x, z) + r * 0.25, z), stone);
  }
  const tufts = new THREE.Group(); tufts.name = "stones"; sb.build(tufts); g.add(tufts);
  for (const m of tufts.children) { m.castShadow = true; m.receiveShadow = true; }
  for (const m of burrows.children) m.receiveShadow = true; // (a mouth casting at the low key would draw a line down the slope)
  g.userData.holes = holes; g.userData.y = (x: number, z: number) => lie(x, z).y;
  return g;
}
/** the slope's ground height at (x, z), where a card stands (the patch's own surface: its lift, the burrows' heaps) */
export const brekkaY = (g: THREE.Object3D, x: number, z: number) => (g.userData.y as (x: number, z: number) => number)(x, z);
