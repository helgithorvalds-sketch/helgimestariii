// Shared set `himinn`: Akureyri and Eyjafjörður under the sky (Task 5.1; Kafli 10 reuses it). Built from an option
// object, never edited for a later chapter: the time (a January evening "kvold", winter noon in blue twilight
// "hadegi-vetur", the bright June night "jonott"), the northern lights (`aurora`) and the sun's glow behind the hills
// (`sunBehindHills`). The land (himinn-geo.ts: the town's slope, the fjord, Vaðlaheiði, Hlíðarfjall), white in winter
// and green in June; the town of bárujárnshús (the shared kit: detailed with snow on their roofs round Sóley's lot,
// low-detail further off), their lit windows; the ploughed streets and the street lamps with their warm pools;
// Akureyrarkirkja on its knoll, floodlit; Sóley's garden (a fence, a birch, a snowman in winter); the stars after
// dark. A world places Sóley's room (the shared set herbergi) on her lot (himinn-geo.ts lot / HOME), moves the stars
// onto its lens, and sets per frame (setHiminn) how strongly the windows glow and the aurora's time and strength: read
// per draw, or on the set's own materials, so a crossfade's two Worlds keep their own. Cache keys "set:himinn:...".
import * as THREE from "three";
import { Batch, kmat, box, V, rp } from "../kit/batch";
import { HouseCache, glassLitMat, glassMat } from "../kit/houses";
import { gradedPolarGround } from "../kit/terrain";
import { starField } from "../look/rig";
import { NOINK } from "../look/ink";
import { hh, sm, vnoise } from "../math";
import { himinnH, HOME, CHURCH, townPlan, lampSpots, STREETS, CROSS, SHORE_ROAD, shoreX, lot, creaseK, WINTER, WINDOW_GLOW, type HiminnTime, type V3 } from "./himinn-geo";
import { snowTex, streetTex, poolTex, sunGlowTex, churchTex } from "./himinn-paint";
import { buildAurora, setAurora } from "./himinn-aurora";

export type HiminnOpts = {
  seed?: number;
  /** a January evening (dark: the windows and lamps lit, the stars out), winter noon in blue twilight, the June night */
  time: HiminnTime;
  /** the northern lights: green curtains over the fjord and the town */
  aurora: boolean;
  /** the sun's warm glow behind the hills: south behind the valley's mountains at winter noon, north at midsummer */
  sunBehindHills: boolean;
};
/** what a world sets per frame: the aurora's time (s) and strength (0..1), how strongly the lit windows glow */
export type HiminnState = { t: number; aurora: number; windows: number };
/** houses within this far (m) of Sóley's lot are the kit's detailed ones; further off the low-detail ones */
export const NEAR_R = 230;

const M = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat("set:himinn:" + name, make);
const basics = new Map<string, THREE.MeshBasicMaterial>();
/** a cached unlit material (light: the lamps, their pools); never written after it is made */
const B = (name: string, make: () => THREE.MeshBasicMaterialParameters) => {
  let m = basics.get(name);
  if (!m) { m = new THREE.MeshBasicMaterial(make()); basics.set(name, m); }
  return m;
};
const C = (hex: string) => new THREE.Color(hex);
const SNOW = C("#d8e0ec"), SNOW2 = C("#c2ccdb"), ROCK = C("#3f4552"), FOREST = C("#2b3a37"), SHORE = C("#55606e"),
  GRASS = C("#5f8f4c"), GRASS2 = C("#4f7d44"), SCREE = C("#6e6a64"), FOREST_S = C("#2f5a34"), SHORE_S = C("#5a5a5e");
/** the land's tint: winter snow in two soft tones, the dark rock where the mountains are steep, the spruce of
 *  Kjarnaskógur south-west of the town, the dark shore; in June grass in the town and on the low slopes, scree higher
 *  and snow only on the tops (thresholds on vnoise: no lattice) */
export const landCol = (x: number, z: number, y: number, slope: number, seed: number, winter: boolean, c: THREE.Color) => {
  const v = vnoise(x + seed * 131, z, 1 / 180), big = vnoise(x, z - seed * 77, 1 / 1400), d = shoreX(z) - x;
  const steep = Math.max(sm(0.36, 0.68, slope) * sm(60, 220, y), 0.75 * sm(0.3, 0.85, creaseK(x, z))) * (0.55 + 0.45 * sm(-0.3, 0.4, vnoise(x, z, 1 / 90)));
  const forest = sm(-0.05, 0.3, vnoise(x + 500, z, 1 / 520)) * sm(900, 1300, z) * (1 - sm(2700, 3300, z)) * sm(500, 800, d) * (1 - sm(1900, 2400, d));
  // birch scrub and farmland edges on the low slopes outside the town: dark patches that give the far shore its shape
  const scrub = sm(0.15, 0.45, vnoise(x - 300, z + seed * 41, 1 / 340)) * sm(12, 40, y) * (1 - sm(220, 380, y)) * (d > 1800 || x > shoreX(z) ? 1 : 0);
  const shore = sm(2.5, 0.3, y) * (1 - sm(-3, -6, y));
  if (winter) {
    c.copy(SNOW).lerp(SNOW2, 0.35 * sm(-0.2, 0.6, v) + 0.25 * sm(0, 0.8, big));
    c.lerp(ROCK, steep).lerp(FOREST, Math.max(0.8 * forest, 0.55 * scrub)).lerp(SHORE, shore);
  } else {
    c.copy(GRASS).lerp(GRASS2, 0.5 * sm(-0.3, 0.5, v)).lerp(SCREE, sm(250, 600, y) * 0.85 + steep * 0.5).lerp(FOREST_S, 0.8 * forest).lerp(SHORE_S, shore);
    c.lerp(SNOW, sm(700, 850, y + 80 * vnoise(x, z, 1 / 600)));
  }
  return c;
};

/** a ribbon along a street on the land (points x, z), `half` m either side, lifted clear of the coarser ground far off */
const ribbon = (b: Batch, pts: [number, number][], half: number, mat: THREE.Material) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let n = 0, s0 = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i], [xa, za] = pts[Math.max(0, i - 1)], [xb, zb] = pts[Math.min(pts.length - 1, i + 1)], dx = xb - xa, dz = zb - za, l = Math.hypot(dx, dz) || 1;
    if (i) s0 += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
    if (Math.hypot(x - HOME.x, z - HOME.z) < HOME.r + 4) { n = 0; continue; }
    const lift = 0.12 + 0.0007 * Math.hypot(x - HOME.x, z - HOME.z);
    for (const sd of [-1, 1]) { const px = x - (dz / l) * sd * half, pz = z + (dx / l) * sd * half; pos.push(px, himinnH(px, pz) + lift, pz); uv.push((sd + 1) / 2, s0 / 16); }
    if (n) { const a = pos.length / 3 - 4; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    n++;
  }
  if (!idx.length) return;
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  b.add(geo, mat);
};

/** a mesh's emissive glow by its set's window value, set per draw and put back after (the material is page-wide) */
const glowPerDraw = (mesh: THREE.Mesh, set: THREE.Object3D, k = 1) => {
  let keep = 0;
  mesh.onBeforeRender = () => { const m = mesh.material as THREE.MeshLambertMaterial; keep = m.emissiveIntensity; m.emissiveIntensity = k * (set.userData.state as HiminnState).windows; };
  mesh.onAfterRender = () => { (mesh.material as THREE.MeshLambertMaterial).emissiveIntensity = keep; };
};

/** the set as a Group (named parts: land, fjord, town with its litWindows and litBands, streets, lamps (not on the June
 *  night), church, garden, stars (after dark), and the opt-in aurora and sunGlow) */
export function buildHiminn(o: HiminnOpts): THREE.Group {
  const seed = o.seed ?? 5, winter = WINTER[o.time], night = o.time === "kvold", g = new THREE.Group();
  g.name = "himinn";
  g.userData.state = { t: 0, aurora: 1, windows: WINDOW_GLOW[o.time] } as HiminnState;
  // ---- the land and the fjord ----
  const geo = gradedPolarGround({ centre: [HOME.x, HOME.z], rMax: 30000, step: [4, 0.022], na: 480, uvScale: 6, height: himinnH,
    colour: (x, z, y, sl, c) => landCol(x, z, y, sl, seed, winter, c) });
  const land = new THREE.Mesh(geo, winter ? M("land", () => ({ vertexColors: true, map: rp(snowTex()) })) : M("landSummer", () => ({ vertexColors: true })));
  land.name = "land"; land.receiveShadow = true; land.matrixAutoUpdate = false; g.add(land);
  const fjord = new THREE.Mesh(new THREE.PlaneGeometry(5600, 35000).rotateX(-Math.PI / 2).translate(2200, 0, -14500), M(winter ? "fjord" : "fjordSummer", () => ({ color: winter ? "#1d2c44" : "#3d6f8f" })));
  fjord.name = "fjord"; fjord.receiveShadow = true; g.add(fjord);
  // ---- the town ----
  const town = new THREE.Group(), near = new Batch(), far = new Batch(), cache = new HouseCache(), dark = glassMat();
  town.name = "town";
  const lodLit = M("lodLit", () => ({ color: "#ffe2a0", emissive: new THREE.Color(1.0, 0.7, 0.32), emissiveIntensity: 1 }));
  const snowRoof = "#e2e9f2";
  townPlan(seed).forEach((h, i) => {
    const m = new THREE.Matrix4().makeRotationY(h.yaw).setPosition(h.x, himinnH(h.x, h.z) - 0.35, h.z);
    if (Math.hypot(h.x - HOME.x, h.z - HOME.z) < NEAR_R) cache.add(near, { ...h, snow: winter }, m, o.time === "jonott" ? dark : undefined);
    else cache.addLod(far, { ...h, roof: winter ? snowRoof : h.roof }, m, o.time !== "jonott" && hh(i, seed + 21) < 0.6 ? lodLit : undefined);
  });
  for (const mesh of [...near.build(town), ...far.build(town, false, true)]) {
    if (mesh.material === glassLitMat()) { mesh.name = "litWindows"; glowPerDraw(mesh, g); }
    if (mesh.material === lodLit) { mesh.name = "litBands"; glowPerDraw(mesh, g, 0.8); }
  }
  g.add(town);
  // ---- the streets: the contour streets along the slope, the cross streets climbing it, the shore road ----
  const streets = new THREE.Group(), sb = new Batch(), sm8 = M("street-" + (winter ? "vetur" : "sumar"), () => ({ map: streetTex(winter), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  streets.name = "streets";
  for (const st of [SHORE_ROAD, ...STREETS]) {
    const pts: [number, number][] = [];
    for (let z = st.z0; z <= st.z1; z += 10) { if (Math.abs(z + 1550) < 24) { if (pts.length > 1) ribbon(sb, pts.splice(0), st === SHORE_ROAD ? 5 : 3.5, sm8); pts.length = 0; continue; } pts.push([shoreX(z) - st.d, z]); }
    ribbon(sb, pts, st === SHORE_ROAD ? 5 : 3.5, sm8);
  }
  for (const c of CROSS) { const pts: [number, number][] = []; for (let d = 20; d <= c.d1; d += 10) pts.push([shoreX(c.z) - d, c.z]); ribbon(sb, pts, 3.5, sm8); }
  sb.build(streets, false, true);
  streets.traverse((x) => x.layers.set(NOINK)); // (no ink lines along every street: a busy outlined ground)
  g.add(streets);
  // ---- the street lamps and their warm pools on the snow (not on the bright June night) ----
  if (o.time !== "jonott") {
    const lamps = new THREE.Group(), lb = new Batch(), head = B("lampHead", () => ({ color: new THREE.Color(3.2, 1.9, 0.75) })), pole = M("lampPole", () => ({ color: "#3a3f4a" }));
    lamps.name = "lamps";
    const pools: number[] = [], pu: number[] = [], pi: number[] = [];
    for (const [x, z] of lampSpots()) {
      const y = himinnH(x, z);
      lb.add(new THREE.CylinderGeometry(0.07, 0.09, 6.4, 4).translate(x, y + 3.2, z), pole);
      lb.add(new THREE.SphereGeometry(0.32, 6, 4).translate(x, y + 6.5, z), head);
      const r = 9, k = pools.length / 3;
      for (const [dx, dz, u, v] of [[-r, -r, 0, 0], [r, -r, 1, 0], [r, r, 1, 1], [-r, r, 0, 1]] as const) { pools.push(x + dx, himinnH(x + dx, z + dz) + 0.25 + 0.0007 * Math.hypot(x - HOME.x, z - HOME.z), z + dz); pu.push(u, v); }
      pi.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
    lb.build(lamps, false, false);
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(pools, 3)); pg.setAttribute("uv", new THREE.Float32BufferAttribute(pu, 2)); pg.setIndex(pi);
    const pm = new THREE.Mesh(pg, B("lampPool", () => ({ map: poolTex(), color: new THREE.Color(1.0, 0.55, 0.2), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })));
    pm.name = "lampPools"; pm.renderOrder = 1; pm.frustumCulled = false; lamps.add(pm);
    lamps.traverse((x) => x.layers.set(NOINK));
    g.add(lamps);
  }
  // the town's lights seen from afar: every lamp's head and every far lit house's windows as a few pixels of warm light
  // (unattenuated points: a lamp 2 km off is still a point of light, as the eye sees it at night)
  if (o.time !== "jonott") {
    const lp: number[] = [], wp: number[] = [];
    for (const [x, z] of lampSpots()) lp.push(x, himinnH(x, z) + 6.5, z);
    townPlan(seed).forEach((h, i) => {
      if (Math.hypot(h.x - HOME.x, h.z - HOME.z) < NEAR_R || hh(i, seed + 21) >= 0.6) return;
      const c = Math.cos(h.yaw), s = Math.sin(h.yaw), y = himinnH(h.x, h.z) + 1.8;
      for (const side of [-1, 1]) wp.push(h.x + side * s * (h.d / 2 + 0.6), y, h.z + side * c * (h.d / 2 + 0.6));
    });
    const pts = (name: string, arr: number[], col: THREE.Color, size: number) => {
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size, sizeAttenuation: false, depthWrite: false, fog: false }));
      p.name = name; p.layers.set(NOINK); p.frustumCulled = false; p.renderOrder = 1;
      return p;
    };
    const k = o.time === "kvold" ? 1 : 0.7;
    g.add(pts("lampLights", lp, new THREE.Color(2.6 * k, 1.5 * k, 0.55 * k), 3.6), pts("windowLights", wp, new THREE.Color(2.0 * k, 1.3 * k, 0.5 * k), 2.6));
  }
  g.add(buildChurch(o.time));
  g.add(buildGarden(winter, seed));
  // ---- the sky's own things ----
  if (night) { const s = starField(1500, 3000, new THREE.Color(1.15, 1.15, 1.3), 2.0); s.name = "stars"; g.add(s); }
  if (o.aurora) g.add(buildAurora(seed));
  if (o.sunBehindHills) {
    const at: V3 = o.time === "jonott" ? [9000, -200, -16000] : [900, -200, 17000]; // (its foot below the ridges: the sun is behind them)
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(17000, 6400).translate(0, 2600, 0), new THREE.MeshBasicMaterial({ map: sunGlowTex(), color: new THREE.Color(1.4, 1.15, 0.85), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    glow.name = "sunGlow"; glow.position.set(...at); glow.lookAt(HOME.x, at[1], HOME.z); glow.layers.set(NOINK); glow.renderOrder = -0.4; glow.frustumCulled = false;
    g.add(glow);
  }
  return g;
}

/** this set's state for the frame: the aurora's time and strength, the windows' glow (any left out keep their value) */
export function setHiminn(g: THREE.Object3D, s: Partial<HiminnState>) {
  const st = { ...(g.userData.state as HiminnState), ...s };
  g.userData.state = st;
  const a = g.getObjectByName("aurora");
  if (a) setAurora(a, st.t, st.aurora);
}

// ---------------- Akureyrarkirkja ----------------
/** the church on its knoll: the long nave with its dark roof, the two towers either side of its front (facing east down
 *  to the centre), their small dark spires, the steps down toward the town; floodlit after dark (a constant glow, no
 *  per-frame write), snow on its roofs in winter (group "church") */
const buildChurch = (time: HiminnTime) => {
  const g = new THREE.Group(), b = new Batch(), winter = WINTER[time], lit = time !== "jonott";
  g.name = "church";
  const wall = M("church-" + (lit ? "lit" : "day"), () => ({ map: rp(churchTex()), ...(lit ? { emissive: new THREE.Color(0.42, 0.38, 0.3), emissiveMap: churchTex() } : {}) }));
  const roof = M("churchRoof", () => ({ color: "#3b4a4c" })), snow = M("churchSnow", () => ({ color: "#e6edf5" })), white = M("churchTrim", () => ({ color: "#f4f1ea" }));
  // in the church's own frame: x toward its front (east), z across, y up from the knoll
  b.add(box(V(-30, -3, -8.5), V(-4, 15, 8.5), 8), wall);                              // the nave
  const ridge = (x0: number, x1: number, w: number, y0: number, rh: number, mat: THREE.Material, lift = 0) => {
    const shape = new THREE.Shape([new THREE.Vector2(-w, 0), new THREE.Vector2(w, 0), new THREE.Vector2(0, rh)]);
    b.add(new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x0, y0 + lift, 0), mat);
  };
  ridge(-30.6, -3.4, 9.4, 15, 7, roof);
  if (winter) ridge(-30.4, -3.6, 9.0, 15, 6.6, snow, 0.35);
  b.add(new THREE.CylinderGeometry(7.5, 7.5, 16, 20, 1, false, Math.PI / 2, Math.PI).translate(-30, 5, 0), wall); // the apse
  for (const s of [-1, 1]) {                                                             // the towers
    b.add(box(V(-6, -3, s * 6.6 - 3.2), V(1.5, 29, s * 6.6 + 3.2), 8), wall);
    b.add(box(V(-6.4, 29, s * 6.6 - 3.6), V(1.9, 30.2, s * 6.6 + 3.6)), white);
    b.add(new THREE.ConeGeometry(3.4, 6.5, 4).rotateY(Math.PI / 4).translate(-2.25, 33.5, s * 6.6), roof);
    if (winter) b.add(new THREE.ConeGeometry(3.5, 2.2, 4).rotateY(Math.PI / 4).translate(-2.25, 31.5, s * 6.6), snow);
  }
  b.add(box(V(-4, -3, -3.4), V(0.8, 22, 3.4), 8), wall);                              // the front between them
  for (let i = 0; i < 10; i++) b.add(box(V(1 + i * 2.2, -3 - i * 1.15, -5), V(3.4 + i * 2.2, -2.2 - i * 1.15, 5)), white); // the steps
  b.build(g);
  g.position.set(CHURCH[0], CHURCH[1] + 2.6, CHURCH[2]);
  return g;
};

// ---------------- Sóley's garden ----------------
/** in front of her window wall (the lot's -z): a painted wooden fence round it, a birch (bare and snowy in winter,
 *  in leaf in June), a snowman (winter); group "garden" */
const buildGarden = (winter: boolean, seed: number) => {
  const g = new THREE.Group(), b = new Batch(), wood = M("fence", () => ({ color: "#e8dcc8" })), snow = M("gardenSnow", () => ({ color: "#eef2f7" }));
  g.name = "garden";
  const yaw = new THREE.Matrix4().makeRotationY(HOME.yaw);
  const at = (geo: THREE.BufferGeometry, x: number, y: number, z: number) => geo.applyMatrix4(yaw).translate(...lot([x, y, z]));
  // the fence: posts every 1.6 m along the far edge and down both sides, two rails, snow caps on the posts
  const posts: [number, number][] = [];
  for (let x = -8; x <= 8.01; x += 1.6) posts.push([x, -13]);
  for (let z = -11.4; z > -2.7; z += 1.6) posts.push([-8, z], [8, z]);
  for (const [x, z] of posts) {
    b.add(at(new THREE.BoxGeometry(0.1, 1.05, 0.1), x, 0.52, z), wood);
    if (winter) b.add(at(new THREE.SphereGeometry(0.09, 8, 6).scale(1, 0.6, 1), x, 1.08, z), snow);
  }
  for (const y of [0.4, 0.85]) {
    b.add(at(new THREE.BoxGeometry(16, 0.08, 0.04), 0, y, -13), wood);
    for (const x of [-8, 8]) b.add(at(new THREE.BoxGeometry(0.04, 0.08, 10.4), x, y, -7.8), wood);
  }
  if (winter) b.add(at(new THREE.BoxGeometry(16, 0.06, 0.12), 0, 0.92, -13), snow);
  // the birch
  const bark = M("birch", () => ({ color: "#e9e4da" })), twig = M("twig", () => ({ color: "#5a4a44" }));
  b.add(at(new THREE.CylinderGeometry(0.09, 0.15, 4.2, 7), -5.5, 2.1, -9.5), bark);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + seed, up = 1.6 + 2.3 * hh(i, seed), len = 0.9 + 0.9 * hh(i, seed + 1), tilt = 0.55 + 0.3 * hh(i, seed + 2);
    const br = new THREE.CylinderGeometry(0.02, 0.05, len, 5).translate(0, len / 2, 0).rotateZ(tilt).rotateY(a);
    b.add(at(br, -5.5, up, -9.5), twig);
    if (winter && i % 2 === 0) b.add(at(new THREE.SphereGeometry(0.08, 6, 4).scale(2.2, 0.5, 1).translate(0, len * 0.7, 0).rotateZ(tilt * 0.6).rotateY(a), -5.5, up, -9.5), snow);
    if (!winter) b.add(at(new THREE.IcosahedronGeometry(0.55 + 0.3 * hh(i, seed + 3), 1).translate(Math.sin(a) * len * 0.6, up + len * 0.7, Math.cos(a) * len * 0.6), -5.5, 0, -9.5), M("leaf", () => ({ color: "#5f9a3e" })));
  }
  // the snowman: three balls, coal eyes and buttons, a carrot nose, a red scarf
  if (winter) {
    const sx = 4.6, sz = -10;
    for (const [r, y] of [[0.46, 0.42], [0.34, 1.08], [0.25, 1.55]] as const) b.add(at(new THREE.SphereGeometry(r, 18, 12), sx, y, sz), snow);
    const coal = M("coal", () => ({ color: "#1e1c22" }));
    const face = new THREE.Matrix4().makeRotationY(Math.PI); // (he faces the house: the lens in the garden shots looks out from it)
    const ft = (geo: THREE.BufferGeometry, x: number, y: number, z: number) => at(geo.applyMatrix4(face), sx + x, y, sz + z);
    for (const dx of [-0.08, 0.08]) b.add(ft(new THREE.SphereGeometry(0.03, 6, 4), dx, 1.6, 0.22), coal);
    for (const y of [1.0, 1.15]) b.add(ft(new THREE.SphereGeometry(0.035, 6, 4), 0, y, 0.33), coal);
    b.add(ft(new THREE.ConeGeometry(0.04, 0.22, 8).rotateX(Math.PI / 2), 0, 1.54, 0.33), M("carrot", () => ({ color: "#e8762c" })));
    b.add(at(new THREE.TorusGeometry(0.25, 0.06, 6, 16).rotateX(Math.PI / 2), sx, 1.33, sz), M("scarf", () => ({ color: "#c8402f" })));
  }
  b.build(g);
  return g;
};
