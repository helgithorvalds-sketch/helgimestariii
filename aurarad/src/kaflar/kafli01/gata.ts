// Kafli 1's street (gata): a Reykjavík residential street running east-west. The asphalt, the kerbs and the concrete
// pavements, the low concrete garden walls, the gardens' grass (the daylight pack's faded macro) with a rowan here and
// there, the bárujárnshús behind them (shared/kit/houses.ts), Leikjabúðin's shop front (its window full of games, its
// sign, its glass door, a flat above it), the fire station (three red engine doors, its hose tower, SLÖKKVISTÖÐ on its
// front), the school across the end of the street (GRUNNSKÓLI, three floors of windows, the flag), the street lamps
// (6 m poles, their heads, the pools of light under them at dusk), parked cars (shared/kit/car.ts), the town's far
// houses and Esja on the horizon. setGata sets the dusk: the lamp heads, their pools, the houses' lit windows and the
// shop window glow on this World's own materials (never the page-wide ones), so a crossfade's two Worlds never write
// each other's.
import * as THREE from "three";
import { Batch, kmat, box, quad, V, rp } from "../../shared/kit/batch";
import { barujarnshus, HouseCache, glassLitMat, glassMat, concreteMat, WALLS, ROOFS } from "../../shared/kit/houses";
import { buildCar } from "../../shared/kit/car";
import { twoTone } from "../../shared/look/shade";
import { NOINK } from "../../shared/look/ink";
import { withMacro, DAYLIGHT_FADE } from "../../shared/look/macro";
import { ctex } from "../../shared/look/paint";
import { hh } from "../../shared/math";
import { akey, STREET, CROSS, SKOLI, SLOKKVISTOD, BUD, HOUSES, HOUSE_SETBACK, LAMPS, LAMP_H, lampHead, CARS, ESJA, KERB } from "./geo";
import { signTex, asphaltTex, slabTex, grassNearTex, grassMacro, poolTex, shopWindowTex, shopDoorTex, shopSignTex, engineDoorTex, windowBandTex, windowBandGlowTex } from "./gata-paint";

const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(akey(name), make);
/** a texture repeating n x m times over a quad (its own clone of the cached canvas) */
const tiled = (t: THREE.Texture, n: number, m: number) => { const c = rp(t.clone()); c.repeat.set(n, m); c.needsUpdate = true; return c; };
export type GataOpts = { seed: number };
/** the lamp heads' HDR colour at dusk (the bloom takes them) and by day (a pale unlit lens) */
const LAMP_HDR = new THREE.Color(3.4, 2.4, 1.3), LAMP_DAY = new THREE.Color(0.78, 0.77, 0.72);
/** the lit windows' glow at dusk */
const WINDOW_DUSK = 1.35;
const rnd = (seed: number, i: number, k: number) => hh(i + seed * 101, k);

/** a quad lying flat at height y over [x0, x1] x [z0, z1], facing up, its uv in metres / tile */
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
/** a quad standing on the plane z = z (facing +z when dir = 1, -z when -1) over [x0, x1] x [y0, y1] */
const wallZ = (x0: number, x1: number, y0: number, y1: number, z: number, dir: 1 | -1, u = 1, v = 1) =>
  dir > 0 ? quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), u, v) : quad(V(x1, y0, z), V(x0, y0, z), V(x0, y1, z), V(x1, y1, z), u, v);
/** a quad standing on the plane x = x (facing +x) over [z0, z1] x [y0, y1] (z1 to the left as seen from +x) */
const wallX = (z0: number, z1: number, y0: number, y1: number, x: number, u = 1, v = 1) => quad(V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1), u, v);

/** the street as a Group (named parts: "lamps" with each lamp's "lampHead<i>" and "pool<i>", "shopWindow"; userData: the per-World materials) */
export function buildGata(o: GataOpts): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), seed = o.seed;
  const { x0: SX0, x1: SX1, z0: Z0, z1: Z1, walk: W } = STREET;
  // ---- the ground: the gardens' grass everywhere off the street (the daylight pack's faded macro) ----
  const grass = withMacro(mat("grass", () => ({ color: "#8a9a6e", map: rp(grassNearTex()) })), rp(grassMacro()), "a01grass", 60, 17, { fade: DAYLIGHT_FADE });
  const ground = new THREE.PlaneGeometry(4400, 5200, 44, 52).rotateX(-Math.PI / 2).translate(-1800, -0.02, 0);
  const uv = ground.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4400 / 2, uv.getY(i) * 5200 / 2);
  const gm = new THREE.Mesh(ground, grass); gm.receiveShadow = true; gm.name = "ground"; g.add(gm);
  // ---- the asphalt: the street and the cross street; the kerbs and the pavements ----
  const asphalt = mat("asphalt", () => ({ color: "#7c7872", map: rp(asphaltTex()) })), pave = mat("pavement", () => ({ color: "#d2cec6", map: rp(slabTex()) }));
  const kerb = mat("kerb", () => ({ color: "#b9b6ae" }));
  b.add(flat(CROSS.x + CROSS.half, SX1 + 300, Z0 - 0.4, Z1 + 0.4, 0.01, 4), asphalt);
  b.add(flat(CROSS.x - CROSS.half, CROSS.x + CROSS.half, -300, 300, 0.01, 4), asphalt);
  for (const s of [-1, 1]) {
    const zi = s > 0 ? Z1 : Z0, zo = s * W;
    const [za, zb] = s > 0 ? [zi, zo] : [zo, zi];
    // the pavement's top (slabs) and its kerb face toward the street
    b.add(box(V(CROSS.x + CROSS.half + 1.6, -0.02, za), V(SX1 + 300, KERB, zb), 1), pave);
    b.add(box(V(CROSS.x + CROSS.half + 1.6, 0, s > 0 ? zi : zi - 0.22), V(SX1 + 300, KERB + 0.005, s > 0 ? zi + 0.22 : zi)), kerb);
    // the pavements of the cross street, either side of the street's mouth
    b.add(box(V(CROSS.x + CROSS.half, -0.02, za), V(CROSS.x + CROSS.half + 1.6, KERB, zb), 1), pave);
  }
  b.add(box(V(CROSS.x + CROSS.half, -0.02, -300), V(CROSS.x + CROSS.half + 2.6, KERB, Z0 - 0.4), 1), pave);
  b.add(box(V(CROSS.x + CROSS.half, -0.02, Z1 + 0.4), V(CROSS.x + CROSS.half + 2.6, KERB, 300), 1), pave);
  b.add(box(V(CROSS.x - CROSS.half - 2.6, -0.02, -300), V(CROSS.x - CROSS.half, KERB, 300), 1), pave);
  // ---- the low concrete garden walls behind the pavements (a gate's gap in front of each house) ----
  const C = concreteMat(), gates = (side: number) => HOUSES.filter((h) => h.side === side).map((h) => h.x);
  for (const s of [-1, 1] as const) {
    const z = s * (W + 0.12), xs = [...gates(s)].sort((a, c) => a - c);
    let x = CROSS.x + CROSS.half + 2.6;
    const stops: [number, number][] = s > 0 ? [[BUD.x - BUD.w / 2, BUD.x + BUD.w / 2], [SLOKKVISTOD.x - SLOKKVISTOD.w / 2 - 1, SLOKKVISTOD.x + SLOKKVISTOD.w / 2 + 4]] : [];
    const run = (a: number, c: number) => {
      for (const [p, q] of stops) if (c > p && a < q) { run(a, Math.min(c, p)); run(Math.max(a, q), c); return; }
      if (c - a > 0.2) b.add(box(V(a, 0, z - 0.12), V(c, 0.62, z + 0.12)), C);
    };
    for (const gx of [...xs, SX1 + 4]) { run(x, gx - 0.7); x = gx + 0.7; }
  }
  // ---- the houses behind their gardens (their doors to the street) and the hedges and rowans in the gardens ----
  const hedge = mat("hedge", () => ({ color: "#4e6a44" })), leaf = mat("rowan", () => ({ color: "#55734a" })), bark = mat("bark", () => ({ color: "#5a4636" }));
  const wallsC = [WALLS.red, WALLS.blue, WALLS.yellow, WALLS.white, "#3f8a86", "#e6d6b0"], roofsC = [ROOFS.red, ROOFS.green, "#3a4a5e", ROOFS.red];
  HOUSES.forEach((h, i) => {
    const w = 7.6 + 2.2 * rnd(seed, i, 1), d = 6.4 + 1.6 * rnd(seed, i, 2), ht = rnd(seed, i, 3) < 0.45 ? 6.0 : 4.4 + 0.8 * rnd(seed, i, 4);
    const wall = wallsC[Math.floor(rnd(seed, i, 5) * wallsC.length)], roof = roofsC[Math.floor(rnd(seed, i, 6) * roofsC.length)];
    const house = barujarnshus({ w, d, h: ht, wall, roof, seed: seed * 31 + i });
    const zc = h.side * (HOUSE_SETBACK + d / 2);
    b.addGroup(house, new THREE.Matrix4().compose(V(h.x, 0, zc), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), h.side > 0 ? Math.PI : 0), V(1, 1, 1)));
    // a hedge along the garden wall's inside, either side of the gate
    for (const e of [-1, 1]) b.add(box(V(h.x + e * 0.9 + (e < 0 ? -3.2 : 0), 0, h.side * (W + 0.3) - 0.3), V(h.x + e * 0.9 + (e < 0 ? 0 : 3.2), 0.95 + 0.2 * rnd(seed, i, 7 + e), h.side * (W + 0.3) + 0.3)), hedge);
    // a rowan in some gardens
    if (rnd(seed, i, 9) < 0.55) {
      const tx = h.x + (rnd(seed, i, 10) - 0.5) * w * 0.9, tz = h.side * (W + 2.2 + 2.2 * rnd(seed, i, 11)), th = 3.2 + 1.6 * rnd(seed, i, 12);
      b.add(new THREE.CylinderGeometry(0.1, 0.16, th, 7).translate(tx, th / 2, tz), bark);
      for (let k = 0; k < 4; k++) {
        const r = 1.0 + 0.6 * rnd(seed, i, 13 + k), a = k * 1.9 + rnd(seed, i, 20);
        b.add(new THREE.IcosahedronGeometry(r, 1).translate(tx + Math.cos(a) * 0.8, th + 0.2 + 0.7 * (k % 2), tz + Math.sin(a) * 0.8), leaf);
      }
    }
  });
  // ---- the town's far houses: rows behind the street's houses, and along the cross street past the school ----
  const hc = new HouseCache(), far = new Batch();
  // the far houses' window bands: this World's own material, warm at dusk (setGata)
  const farGlass = twoTone(new THREE.MeshLambertMaterial({ color: "#4a5070", emissive: new THREE.Color(1.0, 0.74, 0.42), emissiveIntensity: 0 }));
  for (let i = 0; i < 70; i++) {
    const row = i % 2 ? -1 : 1, x = SX1 - 6 - (i >> 1) * 6.4 - 3 * rnd(seed, i, 30), z = row * (30 + 8 * rnd(seed, i, 31));
    if (x < CROSS.x + 8) continue;
    const ho = { w: 8 + 2 * rnd(seed, i, 32), d: 7, h: 4.6 + 1.4 * rnd(seed, i, 33), wall: wallsC[i % wallsC.length], roof: roofsC[(i * 3) % roofsC.length], seed: 500 + i };
    hc.addLod(far, ho, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), row > 0 ? Math.PI : 0), V(1, 1, 1)), farGlass);
  }
  for (let i = 0; i < 60; i++) { // the hill of houses rising behind the school, far down the lens's line
    const x = SKOLI.x - 40 - 14 * Math.floor(i / 12) - 4 * rnd(seed, i, 40), z = -90 + 15 * (i % 12) + 4 * rnd(seed, i, 41);
    const ho = { w: 9, d: 7.5, h: 5 + 2 * rnd(seed, i, 42), wall: wallsC[(i * 5) % wallsC.length], roof: roofsC[i % roofsC.length], seed: 700 + i };
    hc.addLod(far, ho, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2), V(1, 1, 1)), farGlass);
  }
  // the town going on past the street's east end (the dusk lens looks up the street that way): low far houses either
  // side of the road's line, the road's corridor kept open so the peach horizon shows at its end
  for (let i = 0; i < 40; i++) {
    const side = i % 2 ? -1 : 1, x = SX1 + 14 + (i >> 1) * 13 + 5 * rnd(seed, i, 50), z = side * (11 + 26 * rnd(seed, i, 51));
    const ho = { w: 8 + 2 * rnd(seed, i, 52), d: 7, h: 4.4 + 1.2 * rnd(seed, i, 53), wall: wallsC[(i * 7) % wallsC.length], roof: roofsC[(i * 5) % roofsC.length], seed: 900 + i };
    hc.addLod(far, ho, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), side > 0 ? Math.PI : 0), V(1, 1, 1)), farGlass);
  }
  far.build(g, false, true);
  // ---- Leikjabúðin's building ----
  shopBuilding(b);
  // ---- the fire station ----
  fireStation(b);
  // ---- the school across the end of the street ----
  school(b, g);
  // ---- Esja on the horizon: a long flat-topped mountain, its face sloping toward the town ----
  b.add(esja(), mat("esja", () => ({ color: "#7d8a96" })));
  // ---- the street lamps: poles and arms (static), the heads and the pools under them (this World's glow) ----
  const pole = mat("lampPole", () => ({ color: "#4a4d55" })), heads: THREE.BufferGeometry[] = [], pools: THREE.BufferGeometry[] = [];
  for (const L of LAMPS) {
    const [x, z] = L, [hx, hy, hz] = lampHead(L);
    b.add(new THREE.CylinderGeometry(0.07, 0.11, LAMP_H, 8).translate(x, LAMP_H / 2, z), pole);
    b.add(box(V(x - 0.04, LAMP_H - 0.06, Math.min(z, hz) - 0.04), V(x + 0.04, LAMP_H + 0.04, Math.max(z, hz) + 0.04)), pole);
    b.add(box(V(hx - 0.2, hy + 0.08, hz - 0.36), V(hx + 0.2, hy + 0.28, hz + 0.36)), pole);
    heads.push(new THREE.BoxGeometry(0.36, 0.08, 0.62).translate(hx, hy + 0.04, hz));
    pools.push(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2).translate(hx, KERB + 0.03, hz + Math.sign(z) * 0.6));
  }
  // ---- the parked cars ----
  CARS.forEach((c, i) => {
    const car = buildCar({ seed: seed + i, body: c.body });
    car.position.set(c.x, 0.01, c.z); car.rotation.y = c.z < 0 ? Math.PI : 0; car.name = "car" + i;
    car.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    g.add(car);
  });
  b.build(g);
  // ---- this World's own glowing materials: each lamp's head and pool its own, so they can come on one by one ----
  const lampG = new THREE.Group(); lampG.name = "lamps"; g.add(lampG);
  const headMats: THREE.MeshBasicMaterial[] = [], poolMats: THREE.MeshBasicMaterial[] = [], poolMeshes: THREE.Mesh[] = [];
  const pt = poolTex();
  LAMPS.forEach((_, i) => {
    const headMat = new THREE.MeshBasicMaterial({ color: LAMP_DAY.clone(), fog: false });
    const hm = new THREE.Mesh(merge([heads[i]]), headMat); hm.name = "lampHead" + i; lampG.add(hm);
    const poolMat = new THREE.MeshBasicMaterial({ map: pt, color: new THREE.Color(1.9, 1.55, 1.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false });
    const pm = new THREE.Mesh(merge([pools[i]]), poolMat); pm.name = "pool" + i; pm.layers.set(NOINK); pm.renderOrder = 1; pm.visible = false; lampG.add(pm);
    headMats.push(headMat); poolMats.push(poolMat); poolMeshes.push(pm);
  });
  // the houses' lit windows on a material of this World's own (its glow set per frame)
  const lit = glassLitMat(), win = twoTone(new THREE.MeshLambertMaterial({ map: lit.map, emissive: lit.emissive.clone(), emissiveMap: lit.emissiveMap, emissiveIntensity: 0 }));
  g.traverse((m) => { const mesh = m as THREE.Mesh; if (mesh.isMesh && mesh.material === lit) mesh.material = win; });
  // the rest of the houses' windows: lit too at dusk, a little dimmer (the street's evening: most homes have a lamp on)
  const dark = glassMat(), dim = twoTone(new THREE.MeshLambertMaterial({ map: dark.map, emissive: new THREE.Color(1.0, 0.8, 0.5), emissiveMap: lit.emissiveMap, emissiveIntensity: 0 }));
  g.traverse((m) => { const mesh = m as THREE.Mesh; if (mesh.isMesh && mesh.material === dark) mesh.material = dim; });
  // the shop window: its own material, the shop's warm inside glowing at dusk
  const swTex = shopWindowTex(), shopWin = twoTone(new THREE.MeshLambertMaterial({ map: swTex, emissive: new THREE.Color(1, 0.86, 0.66), emissiveMap: swTex, emissiveIntensity: 0.12 }));
  const sw = new THREE.Mesh(wallZ(BUD.x - 5.4, BUD.x + 1.8, 0.55, 3.15, BUD.z - 0.02, -1), shopWin); sw.name = "shopWindow"; sw.receiveShadow = true; g.add(sw);
  // the school's and the fire station's windows: their own materials, lit (three panes of four) at dusk
  const bands: THREE.MeshLambertMaterial[] = [];
  for (const n of ["skoliWin", "stodWin"]) {
    const shared = mat(n, () => ({})), own = twoTone(new THREE.MeshLambertMaterial({ map: shared.map, emissive: new THREE.Color(1.0, 0.78, 0.48), emissiveMap: rp(windowBandGlowTex()), emissiveIntensity: 0 }));
    if (shared.map) own.emissiveMap!.repeat.copy(shared.map.repeat);
    g.traverse((m) => { const mesh = m as THREE.Mesh; if (mesh.isMesh && mesh.material === shared) mesh.material = own; });
    bands.push(own);
  }
  g.userData = { headMats, poolMats, poolMeshes, win, dim, farGlass, shopWin, bands };
  return g;
}

/** the dusk on this World's street: 0 by day .. 1 the windows full on; `lamp(i)` 0..1 each lamp's head and pool (by
 *  default all with the windows) */
export function setGata(g: THREE.Object3D, glow: number, lamp: (i: number) => number = () => glow) {
  const u = g.userData as { headMats: THREE.MeshBasicMaterial[]; poolMats: THREE.MeshBasicMaterial[]; poolMeshes: THREE.Mesh[]; win: THREE.MeshLambertMaterial; dim: THREE.MeshLambertMaterial; farGlass: THREE.MeshLambertMaterial; shopWin: THREE.MeshLambertMaterial; bands: THREE.MeshLambertMaterial[] };
  u.headMats.forEach((m, i) => m.color.copy(LAMP_DAY).lerp(LAMP_HDR, lamp(i)));
  u.poolMats.forEach((m, i) => { m.opacity = lamp(i); u.poolMeshes[i].visible = lamp(i) > 0.02; });
  u.win.emissiveIntensity = WINDOW_DUSK * glow;
  u.dim.emissiveIntensity = 0.8 * glow;
  u.farGlass.emissiveIntensity = 0.9 * glow;
  u.shopWin.emissiveIntensity = 0.12 + 0.75 * glow;
  for (const m of u.bands) m.emissiveIntensity = 1.1 * glow;
}

const merge = (gs: THREE.BufferGeometry[]) => {
  const m = new THREE.BufferGeometry(), all = gs.map((x) => x.toNonIndexed()), n = all.reduce((s, x) => s + x.attributes.position.count, 0);
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let k = 0;
  for (const x of all) { pos.set(x.attributes.position.array as Float32Array, k * 3); uv.set(x.attributes.uv.array as Float32Array, k * 2); k += x.attributes.position.count; }
  m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); m.computeVertexNormals();
  return m;
};

/** Leikjabúðin's two-floor building at the back of the south pavement: painted concrete, its shop front (the window,
 *  the glass door, the sign over them on a navy board), a flat above with three windows, a flat roof with a parapet */
function shopBuilding(b: Batch) {
  const { x, z, w, d, h } = BUD, x0 = x - w / 2, x1 = x + w / 2, zf = z, zb = z + d;
  const plaster = mat("budWall", () => ({ color: "#e7d7b4" })), trim = mat("budTrim", () => ({ color: "#f4f0e6" })), dark = mat("budDark", () => ({ color: "#3a3f4c" }));
  b.add(box(V(x0, 0, zf), V(x1, h, zb)), plaster);
  b.add(box(V(x0 - 0.15, h, zf - 0.15), V(x1 + 0.15, h + 0.45, zb + 0.15)), trim); // the parapet
  b.add(box(V(x0 - 0.05, 0, zf - 0.08), V(x1 + 0.05, 0.5, zf)), dark); // the plinth under the window
  // the shop window's frame (the glass is this World's own: buildGata), the door, the sign
  b.add(box(V(x - 5.6, 0.45, zf - 0.12), V(x + 2.0, 0.6, zf)), trim); b.add(box(V(x - 5.6, 3.1, zf - 0.12), V(x + 2.0, 3.25, zf)), trim);
  for (const xx of [x - 5.6, x + 1.85]) b.add(box(V(xx, 0.45, zf - 0.12), V(xx + 0.15, 3.25, zf)), trim);
  b.add(wallZ(x + 2.6, x + 4.4, 0.02, 2.9, zf - 0.03, -1), mat("budDoor", () => ({ map: shopDoorTex() })));
  b.add(box(V(x + 2.45, 2.9, zf - 0.1), V(x + 4.55, 3.05, zf)), trim);
  b.add(box(V(x + 2.4, 0, zf - 0.9), V(x + 4.6, KERB + 0.02, zf)), concreteMat()); // the step
  b.add(box(V(x0 + 0.3, 3.35, zf - 0.22), V(x1 - 0.3, 4.45, zf)), dark);
  b.add(wallZ(x0 + 0.35, x1 - 0.35, 3.4, 4.4, zf - 0.23, -1), mat("budSign", () => ({ map: shopSignTex() })));
  // the flat's windows above (cross windows from the houses' kit look: white frames, blue glass)
  const band = mat("budWin", () => ({ map: windowBandTex("bud", "#e7d7b4", "#f4f0e6") }));
  b.add(wallZ(x0 + 1.2, x1 - 1.2, 4.75, 6.55, zf - 0.02, -1), band);
  // the side walls' corner boards
  for (const xx of [x0, x1 - 0.18]) b.add(box(V(xx, 0, zf - 0.05), V(xx + 0.18, h, zf + 0.2)), trim);
}

/** the fire station on the street's south side, down from the shop: white concrete with a red band, three red engine
 *  doors facing the street over its forecourt, SLÖKKVISTÖÐ over them, and the hose tower at its east end (112 on its
 *  red top, toward the lens up the street). Built in its own frame (its front at z = 0 facing +z) and turned to face
 *  the street */
function fireStation(b0: Batch) {
  const { x, z, w, d, h } = SLOKKVISTOD, x0 = -w / 2, x1 = w / 2;
  const M = new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI), V(1, 1, 1));
  const b = { add: (geo: THREE.BufferGeometry, m: THREE.Material) => b0.add(geo, m, M) };
  const white = mat("stodWall", () => ({ color: "#ece8de" })), red = mat("stodRed", () => ({ color: "#c8352b" })), door = mat("stodDoor", () => ({ map: engineDoorTex() }));
  b.add(box(V(x0, 0, -d), V(x1, h, 0)), white);
  b.add(box(V(x0 - 0.1, h - 0.9, -d - 0.1), V(x1 + 0.1, h, 0.1)), red); // the red band under the roof
  b.add(box(V(x0 - 0.2, h, -d - 0.2), V(x1 + 0.2, h + 0.3, 0.2)), mat("stodRoof", () => ({ color: "#5a5e66" })));
  for (let i = 0; i < 3; i++) { const dx = x0 + 1.2 + i * 5.4; b.add(wallZ(dx, dx + 4.4, 0.02, 4.2, 0.03, 1), door); b.add(box(V(dx - 0.15, 4.2, 0), V(dx + 4.55, 4.4, 0.12)), red); }
  b.add(wallZ(x0 + 1.5, x1 - 1.5, 4.8, 6.0, 0.04, 1), mat("stodSign", () => ({ map: signTex("stod", 1024, 128, "SLÖKKVISTÖÐ", "#ece8de", "#c8352b", { weight: 900 }) })));
  // the hose tower at the end (in the world the east end, toward the lens), taller, its top red with 112 on it
  const tx = x0 - 1.7, tz0 = -4.6, tz1 = -0.6;
  b.add(box(V(tx - 1.7, 0, tz0), V(tx + 1.7, 13, tz1)), white);
  b.add(box(V(tx - 1.8, 13, tz0 - 0.1), V(tx + 1.8, 16.2, tz1 + 0.1)), red);
  b.add(box(V(tx - 1.95, 16.2, tz0 - 0.25), V(tx + 1.95, 16.5, tz1 + 0.25)), mat("stodRoof", () => ({ color: "#5a5e66" })));
  const n112 = mat("stod112", () => ({ map: signTex("112", 256, 256, "112", "#c8352b", "#ffffff", { weight: 900 }) }));
  const xs = tx - 1.81; // the tower's outer face (local -x)
  b.add(quad(V(xs, 13.3, tz0 + 0.3), V(xs, 13.3, tz1 - 0.3), V(xs, 15.9, tz1 - 0.3), V(xs, 15.9, tz0 + 0.3)), n112);
  b.add(quad(V(tx - 1.5, 13.3, tz1 + 0.11), V(tx + 1.5, 13.3, tz1 + 0.11), V(tx + 1.5, 15.9, tz1 + 0.11), V(tx - 1.5, 15.9, tz1 + 0.11)), n112);
  b.add(wallZ(tx - 1.0, tx + 1.0, 8.5, 10.5, tz1 + 0.03, 1, 1, 1), mat("stodWin", () => ({ map: windowBandTex("stodT", "#ece8de", "#c8352b") })));
  // the forecourt down to the kerb
  b.add(flat(x0 - 0.2, x1 + 0.2, 0, z - STREET.z1 - 0.22, KERB + 0.004, 4), concreteMat());
}

/** the school across the end of the street: a long three-floor white block facing east up the street, its bands of
 *  windows, coloured panels between them, GRUNNSKÓLI over the door, the flag on its pole by the forecourt */
function school(b: Batch, g: THREE.Group) {
  const { x, z, w, d, h } = SKOLI, z0 = z - w / 2, z1 = z + w / 2, xf = x, xb = x - d;
  const wall = mat("skoliWall", () => ({ color: "#e4dfd2" })), panel = mat("skoliPanel", () => ({ color: "#e9a23a" })), roof = mat("skoliRoof", () => ({ color: "#5a5e66" }));
  b.add(box(V(xb, 0, z0), V(xf, h, z1)), wall);
  b.add(box(V(xb - 0.3, h, z0 - 0.3), V(xf + 0.3, h + 0.5, z1 + 0.3)), roof);
  const band = mat("skoliWin", () => ({ map: rp(windowBandTex("skoli", "#e4dfd2", "#f4f0e6")) }));
  for (let fl = 0; fl < 3; fl++) {
    const y0 = 1.0 + fl * 3.2;
    b.add(wallX(z0 + 1, z1 - 1, y0, y0 + 2.0, xf + 0.03, (w - 2) / 8, 1), band);
    b.add(box(V(xf, y0 + 2.2, z0 + 1), V(xf + 0.08, y0 + 2.6, z1 - 1)), panel);
  }
  // the entrance in the middle: a canopy, the doors, the name over them
  b.add(box(V(xf, 0, z - 3.2), V(xf + 2.4, 0.2, z + 3.2)), concreteMat());
  b.add(box(V(xf, 3.0, z - 3.4), V(xf + 2.6, 3.3, z + 3.4)), mat("skoliCanopy", () => ({ color: "#2f5d8f" })));
  b.add(wallX(z - 1.6, z + 1.6, 0.2, 2.8, xf + 0.05), mat("skoliDoor", () => ({ map: shopDoorTex() })));
  b.add(wallX(z - 4.5, z + 4.5, 3.4, 4.25, xf + 0.1), mat("skoliSign", () => ({ map: signTex("skoli", 1024, 96, "GRUNNSKÓLI", "#2f5d8f", "#f4f0e6") })));
  // the flag on its pole
  const fz = z + 9, fx = xf + 4;
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 11, 8).translate(fx, 5.5, fz), mat("flagPole", () => ({ color: "#f4f0e6" })));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.72), twoTone(new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide })));
  flag.position.set(fx, 10.0, fz + 1.25); flag.rotation.y = Math.PI / 2 + 0.25; flag.castShadow = true; flag.name = "flag";
  g.add(flag);
}
/** Iceland's flag (330 x 240): the red cross edged white on blue */
const flagTex = () => ctex(akey("flag"), 330, 240, (g) => {
  g.fillStyle = "#02529c"; g.fillRect(0, 0, 330, 240);
  g.fillStyle = "#ffffff"; g.fillRect(90, 0, 60, 240); g.fillRect(0, 90, 330, 60);
  g.fillStyle = "#dc1e35"; g.fillRect(105, 0, 30, 240); g.fillRect(0, 105, 330, 30);
});

/** Esja: a long ridge seen across the bay, its top nearly flat with a few gentle notches, its face sloping down toward
 *  the town over 400 m */
function esja() {
  const n = 64, pos: number[] = [], { x, z0, z1, h } = ESJA;
  const top = (t: number) => h * (0.86 + 0.1 * Math.sin(t * 9.1) * Math.sin(t * 3.3) + 0.06 * Math.sin(t * 23)) * Math.min(1, t * 5, (1 - t) * 4);
  for (let i = 0; i < n; i++) {
    const ta = i / n, tb = (i + 1) / n, za = z0 + (z1 - z0) * ta, zb = z0 + (z1 - z0) * tb, ya = top(ta), yb = top(tb);
    // the face: from the foot 420 m in front of the crest up to the crest (facing +x, the town)
    pos.push(x + 420, -5, zb, x + 420, -5, za, x, ya, za, x + 420, -5, zb, x, ya, za, x, yb, zb);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}
