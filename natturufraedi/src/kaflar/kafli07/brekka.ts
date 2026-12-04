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
import { gradedGrid } from "../../shared/kit/terrain";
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
  g.fillStyle = "#cbcfc2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, rad = 40 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() > 0.5 ? "236,234,214" : "150,165,140"; gr.addColorStop(0, `rgba(${c},0.22)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.lineCap = "round"; g.lineWidth = 2;
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, h = 5 + r() * 9; g.strokeStyle = r() < 0.5 ? "rgba(250,250,236,0.22)" : "rgba(70,86,64,0.2)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - h); g.stroke(); }
});
/** the slope's soft macro, inside the texture budget: broad pale dry patches and darker damp hollows */
const slopeMacro = () => budgetMacroTex(key("07", "slopeMacro"), "#d8d8d2", [
  { n: 22, rx: [60, 160], ry: [30, 90], rgb: [255, 250, 226], alpha: 0.14 },
  { n: 18, rx: [40, 120], ry: [30, 80], rgb: [60, 76, 58], alpha: 0.13 },
], 0.05);
const grassMat = () => withMacro(mat("brekka", () => ({ vertexColors: true, map: rp(grassNearTex()) })), rp(slopeMacro()), "k07slope", 60, 17, { fade: DAYLIGHT_FADE });

/** the slope's tones: Icelandic late-summer grass, grey-green (on the render at dusk, hue 81-96 and saturation about
 *  0.2-0.35, Geysir's grass; the pilot island's green measured lawn-lime there, 0.85-0.9), its drier tussocks, the
 *  bare earth of the burrows' heaps */
const LUSH = "#9cb094", DAMP = "#8e9b86", DRY = C("#b2b39c"), SOIL = C("#6e5a4c"), LIP = "#7d9078";
/** a colour toward its own grey, keeping k of its chroma (sRGB) */
const desat = (c: THREE.Color, k: number) => { const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; return c.setRGB(y + (c.r - y) * k, y + (c.g - y) * k, y + (c.b - y) * k, THREE.SRGBColorSpace); };
/** Heimaklettur's vertex colours with its grass as the slope's (the pilot's island grass, lime at dusk, kept at 0.3 of
 *  its chroma, a little bluer): the World shows them in the slope's shots only (per shot), so the patch meets its mountain in one tone */
export const duskColours = (hk: THREE.Mesh) => {
  const src = hk.geometry.attributes.color as THREE.BufferAttribute, out = src.clone(), c = new THREE.Color();
  for (let i = 0; i < out.count; i++) { desat(c.setRGB(out.getX(i), out.getY(i), out.getZ(i), THREE.LinearSRGBColorSpace), 0.3); c.b *= 1.12; out.setXYZ(i, c.r, c.g, c.b); }
  return out;
};
/** an unlit material by chapter key (page-wide, as kmat's): the burrows' insides, which no light reaches (a lit dark
 *  is lifted to brown by the dusk preset's shade lift) */
const unlit = new Map<string, THREE.MeshBasicMaterial>();
const umat = (name: string, color: string) => { const k = key("07", name); let m = unlit.get(k); if (!m) { m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }); unlit.set(k, m); } return m; };

/** the slope as a Group: "ground" (the patch), "burrows" (the dark mouths), "stones" */
export function buildBrekka(o: BrekkaOpts): THREE.Group {
  const hk = heimaklettur(o.island), H = surfaceOf(hk), [cx, , cz] = BREKKA.at, R = BREKKA.r, s = o.seed;
  // the mountain under the patch made smooth: a Catmull-Rom spline through its height sampled every 2.5 m (smooth
  // slopes, no creases). The facets' creases, even softened, kink the depth at the close shots' grazing lens and the
  // ink draws them as long straight lines across the grass. Where the spline rounds a convex crease it dips under the
  // facets, so the patch lies that much higher (`lift`: the deepest dip over the patch, plus 2 cm; over most of it the
  // patch then lies about where the old softened one did, a hand's breadth over the facets)
  const raw = (x: number, z: number) => H(x, z) ?? BREKKA.at[1], G = 2.5, x0 = cx - R - 2 * G, z0 = cz - R - 2 * G, nl = Math.ceil((2 * R + 4 * G) / G) + 1;
  const lat = Array.from({ length: nl }, (_, i) => Array.from({ length: nl }, (_, j) => raw(x0 + i * G, z0 + j * G)));
  const bs = (t: number) => [(-(t ** 3) + 2 * t * t - t) / 2, (3 * t ** 3 - 5 * t * t + 2) / 2, (-3 * t ** 3 + 4 * t * t + t) / 2, (t ** 3 - t * t) / 2];
  const base = (x: number, z: number) => {
    const u = (x - x0) / G, v = (z - z0) / G, i = Math.min(nl - 3, Math.max(1, Math.floor(u))), j = Math.min(nl - 3, Math.max(1, Math.floor(v))), bu = bs(u - i), bv = bs(v - j);
    let y = 0;
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) y += bu[a] * bv[b] * lat[i - 1 + a][j - 1 + b];
    return y;
  };
  let dip = 0;
  for (let x = cx - R; x <= cx + R; x += 0.5) for (let z = cz - R; z <= cz + R; z += 0.5) dip = Math.max(dip, raw(x, z) - base(x, z));
  const lift = 0.02 + dip;
  // where each burrow is, and which way its mouth looks (downhill)
  const down = (x: number, z: number): [number, number] => { const e = 0.6, gx = base(x + e, z) - base(x - e, z), gz = base(x, z + e) - base(x, z - e), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; };
  // (the puffling's own burrow, the first, looks west along the slope, so the row-5 lens beside it sees into its mouth)
  const holes = BURROWS.map(([bx, bz], i) => { const x = cx + bx + (i ? 0.4 * (hh(i, s) - 0.5) : 0), z = cz + bz + (i ? 0.4 * (hh(i, s + 1) - 0.5) : 0); return { x, z, d: i ? down(x, z) : [-1, 0] as [number, number] }; });
  // the patch: the mountain's facets, a hand's breadth over them, plus tussocks and the burrows' lips and heaps
  const step = 0.4, n = Math.round((2 * R) / step), grid = Array.from({ length: n + 1 }, (_, i) => i * step);
  /** the patch's height at (x, z) (its lift, the tussocks, the burrows' banks, heaps and hollows) and how much bare
   *  earth shows there (0..1) */
  const lie = (x: number, z: number) => {
    const edge = sm(R, R * 0.78, Math.max(Math.abs(x - cx), Math.abs(z - cz)));
    const tn = vnoise(x, z, 1.1 + 0.07 * s);
    // (the tussocks rise smoothly out of the grass: a hard max(0, noise) kinks the ground along the noise's zero line,
    // and at the close shots' grazing lens the ink drew that kink as a long line across the slope)
    let tus = 0.035 * (tn + Math.sqrt(tn * tn + 0.09)) + 0.02 * vnoise(x * 2.3, z * 2.3, 1.7), soil = 0;
    for (const hl of holes) {
      const dx = x - hl.x, dz = z - hl.z;
      if (dx * dx + dz * dz > 4) continue;
      const along = dx * hl.d[0] + dz * hl.d[1], side = -dx * hl.d[1] + dz * hl.d[0], r = Math.hypot(dx, dz);
      // (the heap is low and broad: a tall narrow one, seen across the slope from the close lens, stood its crest up
      // against the grass behind it and the ink drew that crest as a long line under the puffling)
      tus += 0.12 * Math.exp(-((along - 0.65) ** 2 / 0.3 + side ** 2 / 0.2)) + 0.12 * Math.exp(-((along + 0.24) ** 2 / 0.05 + side ** 2 / 0.08)) - 0.1 * Math.exp(-(r * r) / 0.03); // the heap downhill, the bank the mouth opens in, its hollow
      soil = Math.max(soil, Math.exp(-(((along - 0.3) ** 2) / 0.18 + side ** 2 / 0.14)));
    }
    return { y: base(x, z) + edge * (lift + tus) - (1 - edge) * 0.05, soil, edge, tus };
  };
  const geo = gradedGrid(grid.map((v) => cx - R + v), grid.map((v) => cz - R + v), (x, z, c) => {
    const { y, soil, edge, tus } = lie(x, z);
    c.copy(mixC(LUSH, DAMP, 0.5 + 0.5 * vnoise(x * 0.5, z * 0.5, 0.9 + 0.05 * s))).lerp(DRY, 0.35 * Math.max(0, vnoise(x, z, 0.7)) + 0.2 * Math.max(0, tus * 4 - 0.4)).lerp(SOIL, Math.min(0.85, soil));
    return y;
  }, 4);
  const g = new THREE.Group(), ground = new THREE.Mesh(geo, grassMat());
  ground.name = "ground"; ground.receiveShadow = true; g.add(ground);
  // the burrows' mouths: a dark opening in the bank's downhill face, standing near upright and leaning a little out
  // over the slope (so it reads face-on from in front and from up the slope alike), its sides following the ground's
  // fall across it, its foot sunk in the hollow; black inside (unlit: a lit dark is lifted to brown by the dusk
  // preset's shade lift), under a lip of turf arching over its top (the bank's edge)
  const bb = new Batch(), inside = umat("burrowIn", "#0b0909"), lip = mat("burrowLip", () => ({ color: LIP })), lean = -0.22;
  holes.forEach((hl, i) => {
    const w = 0.4 + 0.1 * hh(i, s + 3), h = 0.3 + 0.06 * hh(i, s + 4), [dx, dz] = hl.d, x = hl.x + dx * 0.1, z = hl.z + dz * 0.1;
    const k = (lie(x - dz * 0.3, z + dx * 0.3).y - lie(x + dz * 0.3, z - dx * 0.3).y) / 0.6; // the ground's fall across the mouth
    const X = new THREE.Vector3(-dz, k, dx), N = new THREE.Vector3(dx * Math.cos(lean), Math.sin(lean), dz * Math.cos(lean)), Y = new THREE.Vector3().crossVectors(X, N).normalize();
    const m = new THREE.Matrix4().makeBasis(X, Y, N).setPosition(x, lie(x, z).y + 0.08, z);
    bb.add(new THREE.CircleGeometry(1, 20).scale(w / 2, h / 2, 1).applyMatrix4(m), inside);
    bb.add(new THREE.TorusGeometry(1, 0.16, 6, 18, Math.PI).scale(w / 2 + 0.03, h / 2 + 0.03, 0.45).applyMatrix4(m), lip);
  });
  const burrows = new THREE.Group(); burrows.name = "burrows"; bb.build(burrows, false, true); g.add(burrows); // (a mouth casting at the low key would draw a line down the slope)
  // a few grey stones (near-lens detail: the ink rims them)
  const sb = new Batch(), stone = mat("stone", () => ({ color: "#8d8a86" }));
  for (let i = 0; i < 9; i++) {
    const x = cx + (hh(i, s + 11) - 0.5) * 2 * R * 0.7, z = cz + (hh(i, s + 12) - 0.5) * 2 * R * 0.7, r = 0.2 + 0.45 * hh(i, s + 13);
    if (holes.some((hl) => Math.hypot(hl.x - x, hl.z - z) < 1.2)) continue;
    sb.add(new THREE.IcosahedronGeometry(r, 0).scale(1.3, 0.6, 1).rotateY(6.28 * hh(i, s + 14)).translate(x, lie(x, z).y + r * 0.1, z), stone);
  }
  const tufts = new THREE.Group(); tufts.name = "stones"; sb.build(tufts); g.add(tufts);
  for (const m of tufts.children) { m.castShadow = true; m.receiveShadow = true; }
  g.userData.holes = holes; g.userData.y = (x: number, z: number) => lie(x, z).y;
  return g;
}
/** the slope's ground height at (x, z), where a card stands (the patch's own surface: its lift, the burrows' heaps) */
export const brekkaY = (g: THREE.Object3D, x: number, z: number) => (g.userData.y as (x: number, z: number) => number)(x, z);
