// Heimaey today with Kafli 7's options, on the pilot's island (kaflar/kafli01/heimaey.ts, imported, never copied): the
// streets wet after rain (a dark asphalt laid just over the pilot's, so the lamps' pools and sheen read on it), the
// street lamps along the town's streets (6 m poles, their heads glowing, a pool of warm light under each on the
// asphalt), the quay's floodlights and the beacons' lamps on the breakwaters, the town's lit windows, the car parked on
// the night street (the shared kit's car) and the car coming slowly down it, the garden fence the cat sits on, and the
// boats moored at the quay (one coming in through the harbour mouth at dusk), and the open cardboard box on the street
// (row 10). setEyjar sets how brightly the windows
// and lamps glow (by day off, at dusk coming on, by night full), the sea's colour and the boats' poses. Everything set
// per frame is on this World's own objects (its own materials for the glows, not the page-wide ones), so a crossfade's
// two Worlds never write each other's.
import * as THREE from "three";
import { Batch, kmat, key, box, V, rp } from "../../shared/kit/batch";
import { glassLitMat } from "../../shared/kit/houses";
import { buildCar } from "../../shared/kit/car";
import { Fleet } from "../../shared/kit/boats";
import { ctex } from "../../shared/look/paint";
import { twoTone, untone } from "../../shared/look/shade";
import { NOINK } from "../../shared/look/ink";
import { buildHeimaeyToday, boatsAt, boatMatrix, N_BOATS, LAND_Y, type BoatPose } from "../kafli01/heimaey";
import { LAMPS, LAMP_H, LAMP_ARM, QUAY_LIGHTS, BEACON_LAMPS, GATA } from "./geo";
import { pappakassi } from "../../shared/kit/kassi";
import { STREETS_X, STREETS_Z, QUAY } from "../kafli01/heimaey";

const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("07", name), make);
export type EyjarOpts = { seed: number };
/** the lit windows' glow at full night (the pilot's), the lamp heads' HDR colour (the bloom takes them) */
const WINDOW_NIGHT = 1.6, LAMP_HDR = new THREE.Color(3.2, 2.3, 1.25);

/** wet asphalt (256 x 256, 6 m a tile): a dark blue-grey, soft darker patches where the water lies, a fine speckle */
const wetTex = () => ctex(key("07", "wetAsphalt"), 256, 256, (g, r) => {
  g.fillStyle = "#8d919c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 14; i++) { const x = r() * 256, y = r() * 256, rad = 20 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(40,46,64,0.35)"); gr.addColorStop(1, "rgba(40,46,64,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "rgba(200,206,220,0.25)" : "rgba(30,32,40,0.25)"; g.fillRect(r() * 256, r() * 256, 2, 2); }
});
/** the sea (1024 x 1024, 30 m a tile, the colour is the material's): soft pale swells, a few broad crests, no fine
 *  strokes */
const seaTex = () => ctex(key("07", "sea"), 1024, 1024, (g, r) => {
  g.fillStyle = "#e6eaf2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 1024, rx = 60 + r() * 200, ry = 30 + r() * 80; for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rx); const c = r() > 0.5 ? "255,255,255" : "190,200,222"; gr.addColorStop(0, `rgba(${c},0.3)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, 0, 0, 7); g.fill(); } }
});
/** a soft round pool of light (256 x 256) for the street under a lamp: warm, brightest under the head, fading out */
const poolTex = () => ctex(key("07", "lampPool"), 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,214,150,0.9)"); gr.addColorStop(0.35, "rgba(255,196,120,0.45)"); gr.addColorStop(1, "rgba(255,180,100,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** the street's side of a lamp at (x, z): which way its arm reaches (toward the street's middle) */
const armDir = (x: number, z: number): [number, number] => {
  const ew = [0, 50, 100, 150].find((sz) => Math.abs(Math.abs(z - sz) - 4.8) < 0.6);
  if (ew !== undefined) return [0, Math.sign(ew - z)];
  const ns = [-160, -80, 0, 80, 160].find((sx) => Math.abs(Math.abs(x - sx) - 4.8) < 0.6)!;
  return [Math.sign(ns - x), 0];
};
/** a lamp head's world point (its glowing underside) */
export const lampHead = ([x, z]: [number, number]): [number, number, number] => { const [dx, dz] = armDir(x, z); return [x + dx * LAMP_ARM, LAND_Y + LAMP_H - 0.2, z + dz * LAMP_ARM]; };

/** Heimaey today with Kafli 7's options as a Group (named parts: "island", "lampHeads", "pools", "car", "farCar",
 *  "fence", "fleet"); its glows and the sea are set per frame by setEyjar */
export function buildEyjar(_o: EyjarOpts): THREE.Group {
  const g = new THREE.Group(), H = buildHeimaeyToday();
  H.group.name = "island"; g.add(H.group);
  // this World's sea (its material is its own): a calmer surface than the pilot's crest marks, which shimmer into
  // radial stripes at the low angles of this chapter's sea and slope shots
  const seaM = H.sea.material as THREE.MeshBasicMaterial; seaM.map = rp(seaTex()); seaM.needsUpdate = true;
  // the town's lit windows on a material of this World's own (its glow is set per frame)
  const lit = glassLitMat(), win = twoTone(new THREE.MeshLambertMaterial({ map: lit.map, emissive: lit.emissive.clone(), emissiveMap: lit.emissiveMap, emissiveIntensity: 0 }));
  H.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.material === lit) m.material = win; });
  // the wet streets, a hair over the pilot's asphalt (its own material: the pilot's stays as it is)
  const wb = new Batch(), wet = mat("wetAsphalt", () => ({ color: "#8a90a0", map: rp(wetTex()) })), Yw = LAND_Y + 0.036;
  const top = (x0: number, x1: number, z0: number, z1: number) => wb.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, Yw, (z0 + z1) / 2), wet);
  for (const z of STREETS_Z) top(-200, 200, z - 4, z + 4);
  for (const x of STREETS_X) top(x - 4, x + 4, QUAY.z + 1, 172);
  const wetG = new THREE.Group(); wetG.name = "wet"; wb.build(wetG); g.add(wetG);
  for (const m of wetG.children) m.receiveShadow = true;
  // the street lamps: poles and arms (static), the heads and the pools under them (this World's glow)
  const b = new Batch(), pole = mat("lampPole", () => ({ color: "#3a3c42" })), heads: THREE.BufferGeometry[] = [], pools: THREE.BufferGeometry[] = [];
  for (const L of LAMPS) {
    const [x, z] = L, [dx, dz] = armDir(x, z), [hx, hy, hz] = lampHead(L);
    b.add(new THREE.CylinderGeometry(0.07, 0.1, LAMP_H, 8).translate(x, LAND_Y + LAMP_H / 2, z), pole);
    b.add(box(V(Math.min(x, hx) - 0.04, LAND_Y + LAMP_H - 0.06, Math.min(z, hz) - 0.04), V(Math.max(x, hx) + 0.04, LAND_Y + LAMP_H + 0.04, Math.max(z, hz) + 0.04)), pole);
    b.add(box(V(hx - 0.28 - Math.abs(dx) * 0.1, hy + 0.08, hz - 0.28 - Math.abs(dz) * 0.1), V(hx + 0.28 + Math.abs(dx) * 0.1, hy + 0.3, hz + 0.28 + Math.abs(dz) * 0.1)), pole);
    heads.push(new THREE.BoxGeometry(0.5, 0.1, 0.5).translate(hx, hy + 0.04, hz));
    pools.push(new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2).translate(hx, LAND_Y + 0.045, hz));
  }
  // the quay's floodlights: taller poles along the harbour, their heads facing the water; the beacons' lamps
  for (const [x, z] of QUAY_LIGHTS) {
    b.add(new THREE.CylinderGeometry(0.09, 0.13, 9, 8).translate(x, LAND_Y + 4.5, z), pole);
    b.add(box(V(x - 0.35, LAND_Y + 8.7, z - 0.5), V(x + 0.35, LAND_Y + 9.3, z + 0.1)), pole);
    heads.push(new THREE.BoxGeometry(0.62, 0.12, 0.5).translate(x, LAND_Y + 8.66, z - 0.22));
    pools.push(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2).translate(x, LAND_Y + 0.05, z + 4));
  }
  b.build(g);
  const headMat = new THREE.MeshBasicMaterial({ color: LAMP_HDR.clone(), fog: false });
  const hm = new THREE.Mesh(merge(heads), headMat); hm.name = "lampHeads"; g.add(hm);
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false });
  const pm = new THREE.Mesh(merge(pools), poolMat); pm.name = "pools"; pm.layers.set(NOINK); pm.renderOrder = 1; g.add(pm);
  const beacons = new THREE.Group(); beacons.name = "beaconLamps";
  for (const [x, y, z, c] of BEACON_LAMPS) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.4), fog: false })); m.position.set(x, y, z); beacons.add(m); }
  g.add(beacons);
  // the parked car (row 2) and the car far down the street (row 9), the garden fence (row 9)
  const car = buildCar({ seed: 7, body: GATA.car.body }); car.name = "car";
  car.position.set(GATA.car.x, LAND_Y, GATA.car.z); car.rotation.y = GATA.car.yaw; g.add(car);
  const far = buildCar({ seed: 8, body: "#c8402f" }); far.name = "farCar"; far.rotation.y = Math.PI; far.visible = false; g.add(far);
  for (const c of [car, far]) c.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.add(fence());
  const kassi = pappakassi({ open: true, holes: true }); kassi.name = "box"; kassi.position.set(...GATA.box); kassi.rotation.y = 0.2; kassi.visible = false; g.add(kassi);
  // the boats at the quay
  const fleet = new Fleet(N_BOATS, ["#2f5d8f", "#3f7a4e", "#f2eee4", "#2f8a86", "#b8402e", "#2a2a30"]);
  fleet.group.name = "fleet"; g.add(fleet.group);
  g.userData = { sea: H.sea, win, headMat, poolMat, beacons, fleet, far, box: kassi };
  return g;
}
const merge = (gs: THREE.BufferGeometry[]) => { const m = new THREE.BufferGeometry(), all = gs.map((x) => x.toNonIndexed()), n = all.reduce((s, x) => s + x.attributes.position.count, 0); const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2); let k = 0; for (const x of all) { pos.set(x.attributes.position.array as Float32Array, k * 3); uv.set(x.attributes.uv.array as Float32Array, k * 2); k += x.attributes.position.count; } m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); m.computeVertexNormals(); return m; };

/** the garden fence in front of the yellow house on the street's south side (row 9: the cat sits on its top rail):
 *  white pickets with pointed tops on two rails, between two posts */
const fence = () => {
  const { x0, x1, z, h } = GATA.fence, b = new Batch(), white = mat("fence", () => ({ color: "#ece7dc" })), Y = LAND_Y;
  for (const x of [x0, x1]) b.add(box(V(x - 0.07, Y, z - 0.07), V(x + 0.07, Y + h + 0.12, z + 0.07)), white);
  for (const y of [0.3, h - 0.08]) b.add(box(V(x0, Y + y - 0.04, z - 0.05), V(x1, Y + y + 0.04, z + 0.01)), white);
  for (let x = x0 + 0.12; x < x1 - 0.05; x += 0.16) {
    b.add(box(V(x - 0.04, Y + 0.08, z + 0.01), V(x + 0.04, Y + h - 0.06, z + 0.04)), white);
    b.add(new THREE.ConeGeometry(0.057, 0.1, 4).rotateY(Math.PI / 4).translate(x, Y + h - 0.01, z + 0.025), white);
  }
  const g = new THREE.Group(); g.name = "fence"; b.build(g);
  for (const m of g.children) { m.castShadow = true; m.receiveShadow = true; }
  return g;
};

export type EyjarState = {
  /** the windows' and lamps' glow, 0 (day) .. 1 (full night) */
  glow: number;
  /** the sea's on-screen colour */
  sea: string;
  /** film time (s), the boats' mode ("moor": all at the quay; "home": boat 0 coming in through the mouth) and the
   *  shot's first second */
  t: number; boats: "moor" | "home"; t0: number;
  /** the far car (row 9): where it is on its road (0..1), or hidden */
  farCar?: number;
  /** the open box on the street (row 10) */
  box?: boolean;
};
/** poses Heimaey for a frame: the glows, the sea's colour, the boats; returns the boats' poses (the cast's wakes) */
export function setEyjar(g: THREE.Object3D, st: EyjarState): BoatPose[] {
  const u = g.userData as { sea: THREE.Mesh; win: THREE.MeshLambertMaterial; headMat: THREE.MeshBasicMaterial; poolMat: THREE.MeshBasicMaterial; beacons: THREE.Group; fleet: Fleet; far: THREE.Object3D; box: THREE.Object3D };
  u.box.visible = !!st.box;
  u.win.emissiveIntensity = WINDOW_NIGHT * st.glow;
  u.headMat.color.copy(LAMP_HDR).multiplyScalar(0.25 + 0.75 * st.glow);
  u.poolMat.opacity = 0.9 * st.glow; u.poolMat.visible = st.glow > 0.02;
  u.beacons.visible = st.glow > 0.05;
  untone(st.sea, (u.sea.material as THREE.MeshBasicMaterial).color);
  const boats = boatsAt("hofn", st.t, st.boats, st.t0);
  boats.forEach((bt, i) => u.fleet.setMatrix(i, boatMatrix(bt, i, st.t)));
  u.fleet.commit();
  u.far.visible = st.farCar !== undefined;
  if (st.farCar !== undefined) u.far.position.set(GATA.farCar.x0 + (GATA.farCar.x1 - GATA.farCar.x0) * st.farCar, LAND_Y, GATA.farCar.z);
  return boats;
}
