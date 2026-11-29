// Kafli 2's third cake-slice (row 21: "it drops its load"): a cut through the plain itself, across a slow channel on
// the black sand between the road and the glacier (geo BOTN), the sand cut away south of it. The cut face shows the
// plain's layered sediment under both banks and, under the channel, the old bed, the new layer the water is laying
// down (tan, an ink line on its top), and the water itself, silty and see-through, the stones and sand sinking through
// it with short trails over them. The channel's water runs on north between its banks, calm, its streaks scrolling.
// setBotn poses it u seconds after the water slowed. The plain's sand has holes where the set is (build.ts plainOpts);
// buildBotnLid fills them for every other shot.
import * as THREE from "three";
import { Batch, key, quad, V, rp } from "../../shared/kit/batch";
import { buildSandur, sandurField } from "../../shared/kit/sandur";
import { ctex } from "../../shared/look/paint";
import { untone } from "../../shared/look/shade";
import { NOINK } from "../../shared/look/ink";
import { mat, plainOpts } from "./build";
import { paintLog, stoneGeo } from "./cutaways";
import { buildSlowWater } from "./flood";
import { BOTN, N_GRAIN, settleAt, botnBed, smooth } from "./geo";

const [BX, BY, BZ] = BOTN.at, { half: HALF, depth: D, W, front: FRONT, back: BACK } = BOTN;
/** the cut's bottom (local y; the bed's base is 0) */
const BOTTOM = -10;
/** the layered sediment (1024 x 512 px: 32 m across, 16 m down from 0.2 m above the sand's top) */
const layerTex = (seed: number) => ctex(key("02", "botnLayers" + seed), 1024, 512, (g) => paintLog(g, 1024, 512, 32, 32, 0.2, false, seed));
/** uv of a local point on a layered face: u along it, v by its height under the sand's top */
const luv = (along: number, y: number): [number, number] => [along / 32, 1 - (0.2 - (y + BY)) / 16];
/** motion trails (64 x 128): three short streaks over a sinking grain, fading upward */
const trailTex = () => ctex(key("02", "botnTrail"), 64, 128, (g) => {
  g.clearRect(0, 0, 64, 128);
  for (const [x, w, top] of [[14, 6, 40], [32, 8, 8], [50, 6, 30]] as const) {
    const gr = g.createLinearGradient(0, top, 0, 128);
    gr.addColorStop(0, "rgba(255,250,240,0)"); gr.addColorStop(1, "rgba(255,250,240,0.85)");
    g.fillStyle = gr; g.fillRect(x - w / 2, top, w, 128 - top);
  }
});

/** a vertical strip of layered face: columns (along, x, z, y bottom, y top) */
const strip = (cols: [number, number, number, number, number][]) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  cols.forEach(([a, x, z, y0, y1], i) => {
    pos.push(x, y0, z, x, y1, z); uv.push(...luv(a, y0), ...luv(a, y1));
    if (i) { const k = (i - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const BOTN_N = 60;

/** the set at BOTN: "face" (layered), "newLayer" and its ink, "bedTop", "silt", "surface", "cutInk", the grains
 *  ("stone{i}" / "sand{i}") and their "trail{i}"; posed by setBotn */
export function buildBotn(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), s = o.seed, F = sandurField(plainOpts(s)), b = new Batch();
  g.position.set(BX, BY, BZ);
  const gl = (x: number, z: number) => F.height(BX + x, BZ + z) - BY; // the sand's top, local
  const lay = mat("botnLayers" + s, () => ({ map: rp(layerTex(s)) }));
  // the cut face: under the banks the sediment to the sand's top, under the channel to the old bed's top
  const xs = [...new Set([...Array.from({ length: Math.round((W - HALF - 2) / 2) }, (_, i) => -W + 2 * i), ...Array.from({ length: 2 * (HALF + 2) * 2 + 1 }, (_, i) => -HALF - 2 + 0.5 * i),
    ...Array.from({ length: Math.round((W - HALF - 2) / 2) }, (_, i) => W - 2 * i), -HALF + 0.02, HALF - 0.02].map((x) => Math.round(x * 1000) / 1000))].sort((p, q) => p - q);
  const top = (x: number) => (Math.abs(x) <= HALF - 0.01 ? 0.18 : gl(x, 0)); // (the columns at +-HALF take the bank's top)
  b.add(strip(xs.map((x) => [x, x, 0, BOTTOM, top(x)])), lay);
  // the channel's banks (their faces into the water), the cut-away block's floor and walls round it
  for (const sg of [-1, 1]) {
    const cols: [number, number, number, number, number][] = [];
    for (let z = 0; z >= -BACK - 1e-9; z -= 3) cols.push([-z, sg * HALF, z, 0, gl(sg * HALF, z)]);
    const geo = strip(sg > 0 ? cols.reverse() : cols); // (each faces into the channel)
    b.add(geo, lay);
    const side: [number, number, number, number, number][] = [];
    for (let z = 0; z <= FRONT + 1e-9; z += 2) side.push([z, sg * W, z, BOTTOM, gl(sg * W, z)]);
    b.add(strip(sg > 0 ? side : side.reverse()), lay);
  }
  const back: [number, number, number, number, number][] = [];
  for (let x = W; x >= -W - 1e-9; x -= 2) back.push([x, x, FRONT, BOTTOM, gl(x, FRONT)]);
  b.add(strip(back), lay);
  b.add(quad(V(-W, BOTTOM, FRONT), V(W, BOTTOM, FRONT), V(W, BOTTOM, 0), V(-W, BOTTOM, 0)), mat("botnFloor", () => ({ color: "#2b2724" })));
  b.build(g);
  // the cut's top edge inked: the water line across the channel, the sand's top over the banks
  const ink: [number, number, number, number, number][] = xs.map((x) => { const y = Math.abs(x) < HALF ? D : gl(x, 0); return [x, x, 0.05, y - 0.07, y + 0.02]; });
  const cutInk = new THREE.Mesh(strip(ink), new THREE.MeshBasicMaterial({ color: untone("#1d1a18") }));
  cutInk.name = "cutInk"; g.add(cutInk);
  // the bed's top behind the face, the new layer on the face (tan, inked on top), the silt in the water, the surface
  const posed = (name: string, n: number, m: THREE.Material) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, m); mesh.name = name; mesh.frustumCulled = false; g.add(mesh);
    return mesh;
  };
  posed("bedTop", BOTN_N, mat("botnBedTop", () => ({ color: "#5d5245", side: THREE.DoubleSide }))).receiveShadow = true;
  posed("newLayer", BOTN_N, mat("botnNew", () => ({ color: "#b09066" }))).receiveShadow = true;
  posed("newInk", BOTN_N, new THREE.MeshBasicMaterial({ color: untone("#2a2018") }));
  const silt = new THREE.Mesh(new THREE.PlaneGeometry(2 * HALF, D - 0.18).translate(0, (D + 0.18) / 2, 0.03), new THREE.MeshBasicMaterial({ color: untone("#6b6458"), transparent: true, opacity: 0.6, depthWrite: false }));
  silt.name = "silt"; silt.renderOrder = 3; silt.layers.set(NOINK); g.add(silt);
  const surface = buildSlowWater(2 * HALF, BACK, s);
  surface.position.y = D; g.add(surface);
  // the load: stones and sand, each with a trail over it while it sinks
  const tm = new THREE.MeshBasicMaterial({ map: trailTex(), transparent: true, depthWrite: false, color: untone("#efe6d6") });
  for (let i = 0; i < N_GRAIN; i++) {
    const gr = settleAt(i, 0), m = new THREE.Mesh(gr.stone ? stoneGeo(gr.r, s + i) : new THREE.SphereGeometry(gr.r, 6, 4), mat(gr.stone ? "botnStone" : "botnSand", () => ({ color: gr.stone ? "#6b6d73" : "#8a7a62" })));
    m.name = (gr.stone ? "stone" : "sand") + i; m.castShadow = gr.stone; g.add(m);
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), tm);
    tr.name = "trail" + i; tr.renderOrder = 2; tr.layers.set(NOINK); g.add(tr);
  }
  setBotn(g, 0);
  return g;
}

/** the bed, the new layer, the silt and the load u seconds after the water slowed */
export function setBotn(g: THREE.Object3D, u: number) {
  const ud = g.userData as { u?: number };
  if (ud.u !== undefined && Math.abs(ud.u - u) < 1e-4) return;
  ud.u = u;
  const put = (name: string, fn: (x: number) => [number, number, number, number]) => { // per column: y0, z0, y1, z1
    const m = g.getObjectByName(name) as THREE.Mesh, P = m.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < BOTN_N; i++) { const x = -HALF + (2 * HALF * i) / (BOTN_N - 1), [y0, z0, y1, z1] = fn(x); P.setXYZ(i * 2, x, y0, z0); P.setXYZ(i * 2 + 1, x, y1, z1); }
    P.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
  };
  put("bedTop", (x) => [botnBed(x, u), 0, botnBed(x, u), -BACK]);
  put("newLayer", (x) => [0.18, 0.02, Math.max(0.181, botnBed(x, u)), 0.02]);
  put("newInk", (x) => [Math.max(0.18, botnBed(x, u) - 0.035), 0.025, Math.max(0.185, botnBed(x, u) + 0.01), 0.025]);
  ((g.getObjectByName("silt") as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.6 - 0.2 * smooth(u / 3); // the water clears as its load settles
  for (const t of (g.getObjectByName("surface")!.userData.tex as THREE.Texture[])) t.offset.set(0, -u * 0.012);
  for (let i = 0; i < N_GRAIN; i++) {
    const gr = settleAt(i, u), m = g.getObjectByName((gr.stone ? "stone" : "sand") + i)!, tr = g.getObjectByName("trail" + i)!;
    m.position.set(...gr.at); m.rotation.set(0.3 * i, 0.7 * i + (gr.landed ? 0 : u * (1 + (i % 3))), 0);
    tr.visible = !gr.landed;
    if (tr.visible) { const was = settleAt(i, Math.max(0, u - 0.18)).at[1]; tr.position.set(gr.at[0], gr.at[1] + gr.r * 0.6, gr.at[2] + 0.01); tr.scale.set(2.4 * gr.r, Math.max(0.08, 1.4 * (was - gr.at[1]) + 4 * gr.r), 1); }
  }
}

/** the plain's sand where the set's holes are, for every other shot */
export function buildBotnLid(o: { seed: number }): THREE.Group {
  const g = new THREE.Group();
  for (const [x0, x1, z0, z1] of [[BX - HALF, BX + HALF, BZ - BACK, BZ], [BX - W, BX + W, BZ, BZ + FRONT]]) {
    g.add(buildSandur(plainOpts(o.seed, { x0, x1, z0, z1, cell: 1.5, grow: 0, focus: [BX, BZ], holes: [], rivers: [] })));
  }
  return g;
}
