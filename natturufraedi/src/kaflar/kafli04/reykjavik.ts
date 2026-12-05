// Kafli 4's Reykjavík in 1930 (sets `laugar`'s map, `baer`): the land (a polar grid round the town, dense where the
// lens comes close: green meadows and gardens, the dark shore, Laugardalur, the Mosfellssveit hills, Esja's ridge with
// snow across the bay) and the sea; the town (the shared bárujárnshús kit, house by house from geo.ts townPlan: the
// seventy round the school on the hot water with warm glowing windows, every other house cold, its windows dark), its
// gravel streets and Austurbæjarskóli, white with its chimney tower; and the map shots' pipe lines (rows 5 and 9),
// ribbons on the land that the world draws a share of. The town's chimney tops are where cast.ts puts the coal smoke.
import * as THREE from "three";
import { Batch, box, V, rp, key, kmat, C } from "../../shared/kit/batch";
import { HouseCache, chimneyAt, glassMat } from "../../shared/kit/houses";
import { withMacro, DAYLIGHT_FADE } from "../../shared/look/macro";
import { ctex } from "../../shared/look/paint";
import { sm, vnoise } from "../../shared/math";
import { gradedPolarGround } from "../../shared/kit/terrain";
import { landH, seaK, townPlan, townCore, streetZ, SCHOOL, type House, type Path, pathAt, pathLength, type V3 } from "./geo";
import { meadowMacro, grassNearTex, gravelTex } from "./paint";

export const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("04", name), make);
/** the polar grid's middle (between the old town and Laugardalur) and its reach */
const MID: [number, number] = [600, -300];
export const LAND_R = 42000;

const GRASS = C("#82a482"), GRASS2 = C("#6c8c72"), MUD = C("#928e82"), // (a cool green: the sepia warms it to a meadow, not mud)
  SHORE = C("#7a776e"), ROCK = C("#7a7670"), SNOW = C("#eef1f4"), FARC = C("#7d8a78");
/** the land's tint: meadows and gardens in broad greens, muddier in the town, a dark stony shore, Esja's slopes greener
 *  low and rocky high with snow on its ridge; thresholds on vnoise (no lattice) */
export const landCol = (x: number, z: number, y: number, slope: number, seed: number, c: THREE.Color) => {
  const v = vnoise(x + 300 * seed, z, 1 / 700), town = Math.exp(-(((x + 500) / 1700) ** 2) - ((z + 200) / 800) ** 2);
  c.copy(GRASS).lerp(GRASS2, 0.5 * sm(-0.3, 0.5, v)).lerp(MUD, 0.45 * town);
  // (a soft stony band, low in contrast and about as wide as the polar grid's cells there: a narrow dark band drawn by
  // vertex colours read as a saw-tooth along the shore from the air)
  c.lerp(SHORE, 0.6 * sm(7, 0.5, y) * (1 - sm(-2, -6, y)));
  c.lerp(ROCK, sm(120, 420, y) * 0.8 + sm(0.25, 0.5, slope) * 0.4).lerp(SNOW, sm(560, 760, y + 60 * vnoise(x, z, 1 / 900)));
  c.lerp(FARC, sm(8000, 20000, Math.hypot(x - MID[0], z - MID[1])) * 0.35);
  return c;
};

/** the land and the sea: one graded polar grid out to LAND_R (rings 15 m apart near the middle, 1.2 % of r further
 *  out, so the shores' ramps span several rings and read smooth from the air, not as a saw-tooth; shared/kit/terrain.ts) */
export function buildLand(o: { seed: number }): THREE.Group {
  const g = new THREE.Group();
  const geo = gradedPolarGround({ centre: MID, rMax: LAND_R, step: [15, 0.012], na: 420, uvScale: 4, height: landH, colour: (x, z, y, sl, c) => landCol(x, z, y, sl, o.seed, c) });
  const m = mat("land", () => ({ vertexColors: true, map: rp(grassNearTex()) }));
  if (!m.userData.macro) { m.userData.macro = true; withMacro(m, rp(meadowMacro()), "k04meadow", 300, 83, { fade: DAYLIGHT_FADE }); }
  const land = new THREE.Mesh(geo, m); land.name = "land"; land.receiveShadow = true; land.matrixAutoUpdate = false; g.add(land);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(LAND_R, 96).rotateX(-Math.PI / 2).translate(MID[0], 0, MID[1]), mat("sea", () => ({ color: "#3d6f8f" })));
  sea.name = "sea"; sea.receiveShadow = true; g.add(sea);
  return g;
}

/** Austurbæjarskóli's walls (512 x 256, a 16 x 8 m tile): white concrete with rows of tall dark windows in white frames */
const schoolTex = () => ctex(key("04", "schoolWall"), 512, 256, (g) => {
  g.fillStyle = "#efebe2"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 8; i++) for (const y of [36, 150]) { g.fillStyle = "#3b4058"; g.fillRect(i * 64 + 16, y, 32, 74); g.fillStyle = "#f8f6f0"; g.fillRect(i * 64 + 30, y, 4, 74); g.fillRect(i * 64 + 16, y + 30, 32, 4); }
  g.fillStyle = "rgba(120,110,100,0.18)"; g.fillRect(0, 124, 512, 4);
});
/** the school: a long white block with a low red hipped roof, two short wings toward the street, and its tall chimney
 *  tower (the landmark on the slope) */
const buildSchool = (b: Batch) => {
  const [sx, , sz] = SCHOOL, y = landH(sx, sz) - 1, wall = mat("school", () => ({ map: rp(schoolTex()) })), roof = mat("schoolRoof", () => ({ color: "#a8402e" }));
  const block = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    b.add(box(V(sx + x0, y, sz + z0), V(sx + x1, y + h, sz + z1), 16), wall);
    const rx = (x1 - x0) / 2, rz = (z1 - z0) / 2, cx = sx + (x0 + x1) / 2, cz = sz + (z0 + z1) / 2;
    b.add(new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4).scale(rx * 1.45, 3.2, rz * 1.45).translate(cx, y + h + 1.6, cz), roof);
  };
  block(-45, -8, 45, 8, 13); block(-45, 8, -31, 26, 11); block(31, 8, 45, 26, 11);
  b.add(box(V(sx - 4, y, sz - 12), V(sx + 4, y + 33, sz - 4), 8), wall);
  b.add(new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4).scale(6, 4, 6).translate(sx, y + 35, sz - 8), roof);
};

/** the warm seventy's windows (built only here: a page-wide material, its glow set per draw by its town) */
const warmGlassMat = () => mat("warmGlass", () => ({ color: "#ffe7a0", emissive: new THREE.Color(1.6, 0.95, 0.4), emissiveIntensity: 1 }));
/** the town: every house of townPlan (cold ones with dark windows, the warm ones' windows aglow), its gravel streets and
 *  the school (Groups "cold", "warm" with its "warmWindows", "streets"). lod: every house drawn for distance (true: the
 *  maps and aerials), none (false), or all but those within r of a point (the street) */
export function buildTown(o: { seed: number; lod?: boolean | { near: [number, number]; r: number } }): THREE.Group {
  const g = new THREE.Group(), cold = new Batch(), warm = new Batch(), streets = new Batch(), dark = glassMat(), warmGlass = warmGlassMat(), lod = o.lod ?? false;
  g.userData.warm = 1;
  const cache = new HouseCache();
  for (const h of townPlan()) {
    const far = lod === true || (typeof lod === "object" && Math.hypot(h.x - lod.near[0], h.z - lod.near[1]) > lod.r);
    const m = new THREE.Matrix4().makeRotationY(h.yaw).setPosition(h.x, landH(h.x, h.z) - 0.3, h.z);
    if (far) cache.addLod(h.warm ? warm : cold, h, m, h.warm ? warmGlass : undefined); else cache.add(h.warm ? warm : cold, h, m, h.warm ? warmGlass : dark);
  }
  buildSchool(warm);
  // the streets: gravel ribbons along the town's bending east-west lines and its north-south cross streets, on the land
  const gravel = mat("street", () => ({ map: rp(gravelTex()), color: "#d6ccb8", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const ribbon = (pts2: [number, number][], half: number) => {
    const pts: number[] = [], uv: number[] = [], idx: number[] = [];
    let n = 0, s0 = 0;
    for (let i = 0; i < pts2.length; i++) {
      const [x, z] = pts2[i], [xa, za] = pts2[Math.max(0, i - 1)], [xb, zb] = pts2[Math.min(pts2.length - 1, i + 1)], dx = xb - xa, dz = zb - za, l = Math.hypot(dx, dz) || 1;
      if (i) s0 += Math.hypot(x - pts2[i - 1][0], z - pts2[i - 1][1]);
      if (seaK(x, z) > 0.01) { n = 0; continue; }
      for (const sd of [-1, 1]) { const px = x - (dz / l) * sd * half, pz = z + (dx / l) * sd * half; pts.push(px, landH(px, pz) + 0.12, pz); uv.push(s0 / 3, (sd + 1) * half / 3); }
      if (n) { const a = pts.length / 3 - 4; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      n++;
    }
    if (idx.length) { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); streets.add(geo, gravel); }
  };
  for (let z = -800; z <= 520; z += 75) {
    const x0 = -2200 + 400 * sm(-800, 0, -z), x1 = z < -300 ? 1900 : 1200 - 0.4 * Math.max(0, z - 200), line: [number, number][] = [];
    for (let x = x0; x <= x1; x += 8) line.push([x, streetZ(z, x)]);
    ribbon(line, 4);
  }
  for (let x = -2400 + 140 * 2; x <= 1800; x += 140) {
    const line: [number, number][] = [];
    for (let z = -830; z <= 560; z += 8) if (townCore(x, z) > 0.12) line.push([x, z]);
    if (line.length > 3) ribbon(line, 3);
  }
  const cg = new THREE.Group(); cg.name = "cold"; cold.build(cg); g.add(cg);
  const wg = new THREE.Group(); wg.name = "warm"; warm.build(wg); g.add(wg);
  // the warm windows glow by this town's own value, set per draw (a crossfade's two Worlds share the material)
  for (const c of wg.children) {
    const mesh = c as THREE.Mesh;
    if (mesh.material !== warmGlass) continue;
    mesh.name = "warmWindows";
    mesh.onBeforeRender = () => { warmGlass.emissiveIntensity = (g.userData.warm as number) ?? 1; };
    mesh.onAfterRender = () => { warmGlass.emissiveIntensity = 1; };
  }
  const sg = new THREE.Group(); sg.name = "streets"; streets.build(sg, false, true); g.add(sg);
  return g;
}

/** how strongly this town's warm windows glow (1 = their own; the world raises it for row 7) */
export const setTown = (town: THREE.Object3D, s: { warm: number }) => { town.userData.warm = s.warm; };
/** a house's chimney top in the world (where its smoke rises) */
export const chimneyTop = (h: House): V3 => {
  const [cx, cy, cz] = chimneyAt({ w: h.w, d: h.d, h: h.h, wall: h.wall, roof: h.roof, seed: h.seed }), c = Math.cos(h.yaw), s = Math.sin(h.yaw);
  return [h.x + cx * c + cz * s, landH(h.x, h.z) - 0.3 + cy, h.z - cx * s + cz * c];
};

/** a map line along a path: a ribbon `w` m wide floating `lift` m over the land, glowing orange (HDR, so the bloom
 *  takes it) with dark edges; the world shows a share of it by its draw range (setPipe) */
export function buildPipe(P: Path, w: number, lift: number, name: string): THREE.Mesh {
  const n = Math.max(2, Math.ceil(pathLength(P) / (w * 0.8))), pts: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, p = pathAt(P, k), q = pathAt(P, Math.min(1, k + 1 / n)), r = pathAt(P, Math.max(0, k - 1 / n)), dx = q[0] - r[0], dz = q[2] - r[2], l = Math.hypot(dx, dz) || 1;
    for (const s of [-1, 1]) { const x = p[0] - (dz / l) * s * w / 2, z = p[2] + (dx / l) * s * w / 2; pts.push(x, Math.max(landH(x, z), 0) + lift, z); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 0.32, 0.06), fog: false, side: THREE.DoubleSide }));
  m.name = name; m.userData.tris = n * 6; m.frustumCulled = false;
  // its dark outline: the same ribbon half again as wide, just under it (the ink pass inks its edges)
  const og = geo.clone(), op = og.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= n; i++) {
    const a = i * 2, b = a + 1, cx = (op.getX(a) + op.getX(b)) / 2, cz = (op.getZ(a) + op.getZ(b)) / 2;
    for (const k of [a, b]) op.setXYZ(k, cx + (op.getX(k) - cx) * 1.7, op.getY(k) - lift * 0.25, cz + (op.getZ(k) - cz) * 1.7);
  }
  const outline = new THREE.Mesh(og, new THREE.MeshBasicMaterial({ color: "#2a1618", fog: false, side: THREE.DoubleSide }));
  outline.frustumCulled = false; outline.onBeforeRender = () => og.setDrawRange(0, geo.drawRange.count); m.add(outline);
  return m;
}
/** show the first share k (0..1) of a map line */
export const setPipe = (m: THREE.Mesh, k: number) => m.geometry.setDrawRange(0, Math.round(Math.max(0, Math.min(1, k)) * (m.userData.tris as number) / 6) * 6);
