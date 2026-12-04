// Kafli 2's supermarket (bud), which Kafli 3 builds through this file too: the shop floor with its two double-sided
// shelf runs of goods (each with its hanging aisle sign), the chilled wall of dairy along the back under the shop's
// name, the produce stand by the doors, the checkout (its counter, the conveyor belt with goods riding on it toward the
// scanner, the divider bar, the till and its screen, the card terminal), the stockroom door (AÐEINS STARFSFÓLK), and
// behind the back wall the stockroom itself (LAGER: concrete floor, steel racks of cartons, a pallet, a stack of
// cartons to sit on, its fluorescent tubes). Pale vinyl floor, warm ceiling panels. In metres in the set's own frame
// (geo.ts BUD_ROOM: the floor at y = 0, the back wall at z0, the doors toward +z); the World places the group at
// BUD_AT. setBud(g, belt) slides the goods on the belt (this World's own group). Every word in it is Icelandic.
import * as THREE from "three";
import { Batch, kmat, box, quad, V, rp } from "../../shared/kit/batch";
import { BUD_ROOM, BUD_NAME, GONDOLAS, GONDOLA, KAELIR, KASSI, SCANNER, TILL, AVEXTIR, LAGER, LAGER_DOOR_SIGN, LAGER_SEATS } from "./geo";
import { signTex, goodsTex, dairyTex, produceTex, floorTex, beltTex, tillTex, concreteTex, cartonTex } from "./paint";

/** the shop's own cache keys ("a02:bud:..."): one set, whichever chapter builds it */
const K = (name: string) => `a02:bud:${name}`;
const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(K(name), make);
export type BudOpts = { seed: number };
const at = (x: number, z: number, yaw: number, y = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1));
/** a vertical quad facing +z in its own frame, w x h, its bottom-left at (x, y) */
const panel = (x: number, y: number, w: number, h: number, z = 0) => quad(V(x, y, z), V(x + w, y, z), V(x + w, y + h, z), V(x, y + h, z));
const sign = (name: string, w: number, h: number, text: string, bg: string, fg: string, o: Parameters<typeof signTex>[6] = {}) =>
  mat("sign:" + name, () => ({ map: signTex(K("signTex:" + name), w, h, text, bg, fg, o) }));

/** the goods riding the belt: their x along the belt at belt-run 0, size, colour */
const BELT_GOODS: { x: number; s: [number, number, number]; c: string }[] = [
  { x: 0.75, s: [0.2, 0.26, 0.08], c: "#e9a23a" }, { x: 1.05, s: [0.1, 0.24, 0.1], c: "#f4f6f8" }, { x: 1.28, s: [0.12, 0.12, 0.12], c: "#c8402f" },
  { x: 1.58, s: [0.26, 0.1, 0.16], c: "#f2c230" }, { x: 1.88, s: [0.09, 0.28, 0.09], c: "#3f8a6a" }, { x: 2.14, s: [0.18, 0.2, 0.12], c: "#2f5d8f" },
];

export function buildBud(o: BudOpts): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), { x0, x1, z0, z1, h } = BUD_ROOM, seed = o.seed;
  // ---- floor, ceiling, walls: a warm cream upper wall over a sage band ----
  const floor = mat("floor", () => ({ map: rp(floorTex(K("floorTex"))) }));
  b.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), (x1 - x0) / 1.2, (z1 - z0) / 1.2), floor);
  b.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1)), mat("ceiling", () => ({ color: "#eeeae0" })));
  const wall = mat("wall", () => ({ color: "#efe6d2" })), band = mat("wallBand", () => ({ color: "#5f8a76" }));
  const door = LAGER.doorX;
  // the back wall, with the stockroom's door hole (doorX +- 0.6, 2.2 high)
  b.add(quad(V(x0, 0, z0), V(door - 0.6, 0, z0), V(door - 0.6, h, z0), V(x0, h, z0)), wall);
  b.add(quad(V(door + 0.6, 0, z0), V(x1, 0, z0), V(x1, h, z0), V(door + 0.6, h, z0)), wall);
  b.add(quad(V(door - 0.6, 2.2, z0), V(door + 0.6, 2.2, z0), V(door + 0.6, h, z0), V(door - 0.6, h, z0)), wall);
  b.add(quad(V(x0, 0, z1), V(x0, 0, z0), V(x0, h, z0), V(x0, h, z1)), wall);
  b.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, h, z1), V(x1, h, z0)), wall);
  b.add(quad(V(x1, 0, z1), V(x0, 0, z1), V(x0, h, z1), V(x1, h, z1)), wall);
  for (const [a0, a1] of [[x0, door - 0.62], [door + 0.62, x1]] as const) b.add(box(V(a0, 0.0, z0), V(a1, 0.18, z0 + 0.03)), band);
  b.add(box(V(x0, 0, z0), V(x0 + 0.03, 0.18, z1)), band); b.add(box(V(x1 - 0.03, 0, z0), V(x1, 0.18, z1)), band);
  b.add(box(V(x0, h - 0.16, z0), V(x1, h, z0 + 0.1)), band);
  // the stockroom door: a grey steel leaf ajar into the stockroom, its frame, the sign on the shop's side
  const steel = mat("steel", () => ({ color: "#8d949c" })), dark = mat("dark", () => ({ color: "#474c58" }));
  b.add(box(V(door - 0.66, 0, z0 - 0.06), V(door - 0.6, 2.26, z0 + 0.06)), dark); b.add(box(V(door + 0.6, 0, z0 - 0.06), V(door + 0.66, 2.26, z0 + 0.06)), dark);
  b.add(box(V(door - 0.66, 2.2, z0 - 0.06), V(door + 0.66, 2.26, z0 + 0.06)), dark);
  b.add(box(V(-0.6, 0, -0.025), V(0.6, 2.18, 0.025)).applyMatrix4(at(door - 0.6, z0 - 0.02, 1.1).multiply(new THREE.Matrix4().makeTranslation(0.6, 0, 0))), steel);
  b.add(panel(door - 0.42, 2.34, 0.84, 0.3, z0 + 0.012), sign("lagerDoor", 512, 160, LAGER_DOOR_SIGN, "#f4efe3", "#c8402f", { border: "#c8402f" }));
  // ---- the chilled wall along the back: white cabinet, its lit dairy shelves, the shop's name over it ----
  const { x0: kx0, x1: kx1, z: kz, h: kh } = KAELIR;
  const white = mat("cabinet", () => ({ color: "#f1f2f0" }));
  b.add(box(V(kx0, 0, z0), V(kx1, 0.36, kz + 0.1)), white);
  b.add(box(V(kx0, kh, z0), V(kx1, kh + 0.24, kz + 0.05)), white);
  for (let x = kx0; x <= kx1 + 0.01; x += (kx1 - kx0) / 4) b.add(box(V(x - 0.04, 0.36, kz - 0.02), V(x + 0.04, kh, kz + 0.06)), white);
  const dairy = mat("dairy", () => ({ map: dairyTex(K("dairyTex")) }));
  for (let i = 0; i < 2; i++) { const a0 = kx0 + i * (kx1 - kx0) / 2; b.add(quad(V(a0, 0.36, kz - 0.3), V(a0 + (kx1 - kx0) / 2, 0.36, kz - 0.3), V(a0 + (kx1 - kx0) / 2, kh, kz - 0.3), V(a0, kh, kz - 0.3)), dairy); }
  b.add(box(V(kx0, 0.36, z0), V(kx1, kh, kz - 0.34)), mat("cabinetIn", () => ({ color: "#dfe6ea" })));
  b.add(panel(kx0 + 0.6, kh + 0.03, 3.2, 0.2, kz + 0.06), sign("kaelir", 1024, 64, KAELIR.sign, "#2f5d8f", "#f4efe3"));
  b.add(panel(-4.2, 2.5, 4.6, 0.72, z0 + 0.03), sign("budName", 1536, 240, BUD_NAME, "#c8402f", "#f4efe3", { border: "#f2c230", shadow: "#7a2a1e" }));
  // ---- the shelf runs: a kick plate, the back panel, the shelves, the goods each side, an end cap, the aisle sign ----
  const shelfM = mat("shelf", () => ({ color: "#e4e2dc" })), kick = mat("kick", () => ({ color: "#5f8a76" }));
  GONDOLAS.forEach((G, gi) => {
    const d = GONDOLA.d / 2, H = GONDOLA.h, len = G.z1 - G.z0, n = Math.round(len / 2);
    b.add(box(V(G.x - d, 0, G.z0), V(G.x + d, 0.14, G.z1)), kick);
    b.add(box(V(G.x - 0.03, 0.14, G.z0), V(G.x + 0.03, H, G.z1)), shelfM);
    for (let k = 0; k < GONDOLA.shelves; k++) { const y = 0.14 + k * (H - 0.14) / GONDOLA.shelves; b.add(box(V(G.x - d, y, G.z0), V(G.x + d, y + 0.03, G.z1)), shelfM); }
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const za = G.z0 + i * len / n, zb = za + len / n, xx = G.x + s * (d - 0.04), m = mat("goods" + ((gi * 4 + i * 2 + (s > 0 ? 1 : 0) + seed) % 6), () => ({ map: goodsTex(K("goodsTex" + ((gi * 4 + i * 2 + (s > 0 ? 1 : 0) + seed) % 6)), (gi * 4 + i * 2 + (s > 0 ? 1 : 0) + seed) % 6) }));
      b.add(s > 0 ? quad(V(xx, 0.14, zb), V(xx, 0.14, za), V(xx, H, za), V(xx, H, zb)) : quad(V(xx, 0.14, za), V(xx, 0.14, zb), V(xx, H, zb), V(xx, H, za)), m);
    }
    // the uprights at the ends and every 2 m
    for (let i = 0; i <= n; i++) { const z = G.z0 + i * len / n; b.add(box(V(G.x - d, 0, z - 0.03), V(G.x + d, H + 0.04, z + 0.03)), shelfM); }
    // the end cap toward the doors: an offer board over a cap of goods
    b.add(box(V(G.x - d, 0, G.z1), V(G.x + d, 0.14, G.z1 + 0.42)), kick);
    b.add(quad(V(G.x - d, 0.14, G.z1 + 0.4), V(G.x + d, 0.14, G.z1 + 0.4), V(G.x + d, H - 0.3, G.z1 + 0.4), V(G.x - d, H - 0.3, G.z1 + 0.4)), mat("goods" + ((gi + 3) % 6), () => ({ map: goodsTex(K("goodsTex" + ((gi + 3) % 6)), (gi + 3) % 6) })));
    b.add(box(V(G.x - d, H - 0.3, G.z1 + 0.02), V(G.x + d, H - 0.26, G.z1 + 0.42)), shelfM);
    b.add(quad(V(G.x - d, H - 0.26, G.z1 + 0.42), V(G.x + d, H - 0.26, G.z1 + 0.42), V(G.x + d, H + 0.12, G.z1 + 0.42), V(G.x - d, H + 0.12, G.z1 + 0.42)), sign("tilbod", 400, 170, "TILBOÐ", "#f2c230", "#c8402f", { border: "#c8402f" }));
    // the hanging aisle signs (both faces), on two rods from the ceiling, over the run's middle
    G.signs.forEach((t, si) => {
      const zc = G.z0 + (si + 0.5) * len / 2, m = sign("aisle" + t, 768, 200, t, "#2f5d8f", "#f4efe3", { border: "#f2c230" });
      b.add(quad(V(G.x, 2.55, zc + 0.9), V(G.x, 2.55, zc - 0.9), V(G.x, 3.0, zc - 0.9), V(G.x, 3.0, zc + 0.9)), m);
      b.add(quad(V(G.x + 0.01, 2.55, zc - 0.9), V(G.x + 0.01, 2.55, zc + 0.9), V(G.x + 0.01, 3.0, zc + 0.9), V(G.x + 0.01, 3.0, zc - 0.9)), m);
      for (const dz of [-0.7, 0.7]) b.add(box(V(G.x - 0.008, 3.0, zc + dz - 0.008), V(G.x + 0.008, h, zc + dz + 0.008)), dark);
    });
  });
  // ---- the produce stand by the doors: tilted crates on a wooden stand, its sign ----
  {
    const { x, z, w, d } = AVEXTIR, wood = mat("standWood", () => ({ color: "#a8703f" }));
    b.add(box(V(x - w / 2, 0, z - d / 2), V(x + w / 2, 0.62, z + d / 2)), wood);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const cx = x - w / 2 + (i + 0.5) * w / 3, cz = z - d / 4 + j * d / 2, k = (i + j * 3 + seed) % 5;
      const m4 = new THREE.Matrix4().compose(V(cx, 0.72 + (1 - j) * 0.12, cz), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.32, 0, 0)), V(1, 1, 1));
      b.add(box(V(-w / 6 + 0.03, -0.1, -d / 4 + 0.03), V(w / 6 - 0.03, 0.0, d / 4 - 0.03)).applyMatrix4(m4), wood);
      b.add(quad(V(-w / 6 + 0.05, 0.005, d / 4 - 0.05), V(w / 6 - 0.05, 0.005, d / 4 - 0.05), V(w / 6 - 0.05, 0.005, -d / 4 + 0.05), V(-w / 6 + 0.05, 0.005, -d / 4 + 0.05)).applyMatrix4(m4), mat("produce" + k, () => ({ map: produceTex(K("produceTex" + k), k) })));
    }
    b.add(panel(x - 1.0, 1.32, 2.0, 0.34, z - d / 2 - 0.02), sign("avextir", 1024, 176, AVEXTIR.sign, "#3f7a4e", "#f4efe3", { border: "#f2c230" }));
    for (const s of [-1, 1]) b.add(box(V(x + s * 0.95 - 0.02, 0.62, z - d / 2 - 0.06), V(x + s * 0.95 + 0.02, 1.34, z - d / 2 - 0.02)), dark);
  }
  // ---- the checkout: the counter's body, its front with the shop's name, the belt, the scanner end ----
  const { x0: cx0, x1: cx1, z0: cz0, z1: cz1, h: ch, belt: bh, beltX0, beltX1 } = KASSI;
  b.add(box(V(cx0, 0, cz0), V(cx1, ch - 0.04, cz1)), mat("counterBody", () => ({ color: "#5f8a76" })));
  b.add(quad(V(cx0, 0.12, cz1 + 0.006), V(cx1, 0.12, cz1 + 0.006), V(cx1, ch - 0.1, cz1 + 0.006), V(cx0, ch - 0.1, cz1 + 0.006)), sign("counterFront", 1536, 256, BUD_NAME, "#5f8a76", "#f4efe3", { border: "#f2c230" }));
  b.add(box(V(cx0 - 0.03, ch - 0.04, cz0 - 0.03), V(cx1 + 0.03, ch, cz1 + 0.03)), mat("counterTop", () => ({ color: "#c9ccd0" })));
  // the belt: its steel sides, the rubber top (uv runs along x), the guard rail on the customer's side
  b.add(box(V(beltX0 - 0.04, ch, 1.6), V(beltX1 + 0.04, bh - 0.01, 2.12)), steel);
  b.add(quad(V(beltX0, bh, 2.08), V(beltX1, bh, 2.08), V(beltX1, bh, 1.64), V(beltX0, bh, 1.64), (beltX1 - beltX0) / 0.3, 1), mat("belt", () => ({ map: rp(beltTex(K("beltTex"))) })));
  b.add(box(V(beltX0, bh, 2.1), V(beltX1, bh + 0.06, 2.14)), steel); b.add(box(V(beltX0, bh, 1.6), V(beltX1, bh + 0.06, 1.64)), steel);
  // the divider bar on the belt (NÆSTI VIÐSKIPTAVINUR), lying across it
  b.add(box(V(0.6, bh + 0.005, 1.7), V(0.68, bh + 0.07, 2.02)), mat("divider", () => ({ map: signTex(K("dividerTex"), 512, 64, "NÆSTI VIÐSKIPTAVINUR", "#c8402f", "#f4efe3") })));
  // the scanner's glass in the counter top, its red window (unlit, added below), the bagging shelf past it
  b.add(box(V(SCANNER[0] - 0.2, ch, SCANNER[2] - 0.18), V(SCANNER[0] + 0.2, ch + 0.012, SCANNER[2] + 0.18)), dark);
  b.add(box(V(SCANNER[0] - 0.2, ch, SCANNER[2] - 0.22), V(SCANNER[0] + 0.2, ch + 0.12, SCANNER[2] - 0.17)), steel);
  // the till: its drawer body, the screen on a post toward the cashier, the card terminal toward the customer
  const [tx, ty, tz] = TILL;
  b.add(box(V(tx - 0.22, ty, tz - 0.16), V(tx + 0.22, ty + 0.14, tz + 0.14)), dark);
  b.add(box(V(tx - 0.02, ty + 0.14, tz - 0.02), V(tx + 0.02, ty + 0.3, tz + 0.02)), dark);
  const scr = new THREE.Matrix4().compose(V(tx, ty + 0.4, tz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, Math.PI - 0.5, 0)), V(1, 1, 1));
  b.add(box(V(-0.17, -0.13, -0.03), V(0.17, 0.13, 0.0)).applyMatrix4(scr), dark);
  b.add(panel(-0.15, -0.11, 0.3, 0.22, 0.004).applyMatrix4(scr), mat("tillScreen", () => ({ map: tillTex(K("tillTex")) })));
  b.add(box(V(tx - 0.06, ty, tz + 0.3), V(tx + 0.06, ty + 0.17, tz + 0.36)), dark);
  b.add(box(V(tx - 0.05, ty + 0.1, tz + 0.362), V(tx + 0.05, ty + 0.16, tz + 0.365)), mat("terminalLcd", () => ({ color: "#9fd8b8" })));
  // a second checkout lane behind it (closed), toward the window wall, so the front reads as a row of tills
  b.add(box(V(cx0, 0, cz0 + 2.4), V(cx1, ch - 0.04, cz1 + 2.4)), mat("counterBody", () => ({ color: "#5f8a76" })));
  b.add(box(V(cx0 - 0.03, ch - 0.04, cz0 + 2.37), V(cx1 + 0.03, ch, cz1 + 2.43)), mat("counterTop", () => ({ color: "#c9ccd0" })));
  // the lane numbers on poles
  for (const [n, z] of [["1", 1.85], ["2", 4.25]] as const) {
    b.add(box(V(cx0 + 0.02, ch, z - 0.02), V(cx0 + 0.06, 2.25, z + 0.02)), dark);
    b.add(box(V(cx0 - 0.18, 2.25, z - 0.03), V(cx0 + 0.26, 2.6, z + 0.03)), sign("lane" + n, 256, 200, n, "#2f5d8f", "#f4efe3", { border: "#f2c230" }));
  }
  // a wire basket stack and a cart by the doors
  for (let k = 0; k < 4; k++) b.add(box(V(4.6, 0.02 + k * 0.08, 4.4), V(5.1, 0.24 + k * 0.08, 4.8)), mat("basket", () => ({ color: "#c8402f" })));
  // ---- the ceiling's warm panels (unlit) over the shop floor ----
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.14, 0.96), fog: false });
  const pg: THREE.BufferGeometry[] = [];
  for (const x of [-5.4, -2.6, 0.6, 3.6, 6.2]) for (const z of [-5.6, -2.8, 0, 2.8, 5.0]) pg.push(new THREE.PlaneGeometry(1.4, 0.36).rotateX(Math.PI / 2).translate(x, h - 0.01, z));
  for (const gg of pg) g.add(Object.assign(new THREE.Mesh(gg, lamp), { name: "light" }));
  // ---- the stockroom (LAGER) behind the back wall ----
  buildLager(b, g, seed, steel, dark, lamp);
  b.build(g);
  // the scanner's red window (unlit, so it reads in any light)
  const red = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.18, 0.12), fog: false }));
  red.rotation.x = -Math.PI / 2; red.position.set(SCANNER[0], ch + 0.014, SCANNER[2]); red.name = "scanLine"; g.add(red);
  // the goods on the belt: this World's own group, slid by setBud
  const goods = new THREE.Group(); goods.name = "beltGoods";
  for (const [i, it] of BELT_GOODS.entries()) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...it.s).translate(0, it.s[1] / 2, 0), mat("beltGood" + i, () => ({ color: it.c })));
    m.position.set(it.x, bh + 0.002, 1.86 + 0.06 * Math.sin(i * 2.1)); m.rotation.y = 0.2 * Math.sin(i * 1.3); m.userData.x0 = it.x; m.castShadow = true;
    goods.add(m);
  }
  g.add(goods);
  return g;
}

/** the goods on the belt slid `run` m toward the scanner (they stop short of it) */
export function setBud(g: THREE.Object3D, run: number) {
  const goods = g.getObjectByName("beltGoods");
  if (!goods) return;
  for (const m of goods.children) m.position.x = Math.min(KASSI.beltX1 - 0.12, (m.userData.x0 as number) + run);
}

/** the stockroom: its own walls and floor behind the shop's back wall, steel racks of cartons along its back and right
 *  walls, a pallet of cartons, two cartons stacked to sit on in its middle, fluorescent tubes, the LAGER sign over the
 *  door on its side */
function buildLager(b: Batch, g: THREE.Group, seed: number, steel: THREE.Material, dark: THREE.Material, lamp: THREE.Material) {
  const { x0, x1, z0, z1, h, doorX } = LAGER;
  b.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), (x1 - x0) / 2, (z1 - z0) / 2), mat("concrete", () => ({ map: rp(concreteTex(K("concreteTex"))) })));
  b.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1)), mat("lagerCeil", () => ({ color: "#d8d6d0" })));
  const wall = mat("lagerWall", () => ({ color: "#d9d4c6" })), band = mat("lagerBand", () => ({ color: "#2f5d8f" }));
  b.add(quad(V(x0, 0, z0), V(x1, 0, z0), V(x1, h, z0), V(x0, h, z0)), wall);
  b.add(quad(V(x0, 0, z1), V(x0, 0, z0), V(x0, h, z0), V(x0, h, z1)), wall);
  b.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, h, z1), V(x1, h, z0)), wall);
  // the shop side of the stockroom (its door wall), facing into it
  b.add(quad(V(x1, 0, z1), V(doorX + 0.6, 0, z1), V(doorX + 0.6, h, z1), V(x1, h, z1)), wall);
  b.add(quad(V(doorX - 0.6, 0, z1), V(x0, 0, z1), V(x0, h, z1), V(doorX - 0.6, h, z1)), wall);
  b.add(quad(V(doorX + 0.6, 2.2, z1), V(doorX - 0.6, 2.2, z1), V(doorX - 0.6, h, z1), V(doorX + 0.6, h, z1)), wall);
  b.add(box(V(x0, 0, z0), V(x1, 0.12, z0 + 0.02)), band); b.add(box(V(x0, 0, z0), V(x0 + 0.02, 0.12, z1)), band); b.add(box(V(x1 - 0.02, 0, z0), V(x1, 0.12, z1)), band);
  b.add(quad(V(doorX + 0.5, 2.3, z1 - 0.01), V(doorX - 0.5, 2.3, z1 - 0.01), V(doorX - 0.5, 2.7, z1 - 0.01), V(doorX + 0.5, 2.7, z1 - 0.01)), mat("sign:lager", () => ({ map: signTex(K("signTex:lager"), 512, 200, LAGER.sign, "#2f5d8f", "#f4efe3", { border: "#f2c230" }) })));
  // a LAGER sign on the back wall too, over the racks, so the lens sees it from the boxes
  b.add(quad(V(3.0, 2.55, z0 + 0.01), V(5.0, 2.55, z0 + 0.01), V(5.0, 3.15, z0 + 0.01), V(3.0, 3.15, z0 + 0.01)), mat("sign:lager", () => ({ map: signTex(K("signTex:lager"), 512, 200, LAGER.sign, "#2f5d8f", "#f4efe3", { border: "#f2c230" }) })));
  // steel racks: blue uprights, orange beams, three levels of cartons
  const up = mat("rackUp", () => ({ color: "#2f5d8f" })), beam = mat("rackBeam", () => ({ color: "#e07a2a" }));
  const carton = (i: number) => mat("carton" + (i % 3), () => ({ map: cartonTex(K("cartonTex" + (i % 3)), i % 3) }));
  const rack = (m: THREE.Matrix4, w: number, k0: number) => {
    const D = 0.7;
    for (const x of [-w / 2, w / 2]) for (const z of [-D, 0]) b.add(box(V(x - 0.04, 0, z - 0.04), V(x + 0.04, 2.4, z + 0.04)).applyMatrix4(m), up);
    for (const y of [0.12, 0.9, 1.68]) {
      b.add(box(V(-w / 2, y, -0.06), V(w / 2, y + 0.08, 0)).applyMatrix4(m), beam); b.add(box(V(-w / 2, y, -D), V(w / 2, y + 0.08, -D + 0.06)).applyMatrix4(m), beam);
      b.add(box(V(-w / 2, y + 0.06, -D), V(w / 2, y + 0.08, 0)).applyMatrix4(m), steel);
      let x = -w / 2 + 0.06, i = k0 + Math.round(y * 10);
      while (x < w / 2 - 0.4) {
        const bw = 0.42 + 0.16 * ((i * 7 + seed) % 3) / 2, bh = 0.34 + 0.2 * ((i * 5) % 3) / 2;
        if (x + bw > w / 2 - 0.04) break;
        if ((i + seed) % 7 !== 3) b.add(box(V(x, y + 0.08, -D + 0.08), V(x + bw, y + 0.08 + bh, -0.06)).applyMatrix4(m), carton(i));
        x += bw + 0.05; i++;
      }
    }
  };
  rack(new THREE.Matrix4().makeTranslation(3.0, 0, z0 + 0.75), 2.4, 0);
  rack(new THREE.Matrix4().makeTranslation(5.6, 0, z0 + 0.75), 2.4, 11);
  rack(at(x1 - 0.75, -11.6, -Math.PI / 2), 2.6, 23);
  // a pallet of cartons by the left wall
  const pal = mat("pallet", () => ({ color: "#b98a56" }));
  for (const dz of [-0.5, 0, 0.5]) b.add(box(V(1.9, 0, -10.2 + dz - 0.05), V(3.1, 0.1, -10.2 + dz + 0.05)), pal);
  b.add(box(V(1.9, 0.1, -10.75), V(3.1, 0.14, -9.65)), pal);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) b.add(box(V(1.95 + i * 0.58, 0.14 + k * 0.4, -10.7 + j * 0.52), V(2.5 + i * 0.58, 0.52 + k * 0.4, -10.22 + j * 0.52)), carton(i + j + k));
  // the cartons the kids sit on (their tops at LAGER_SEATS' y)
  for (const s of [LAGER_SEATS.a, LAGER_SEATS.b]) b.add(box(V(s[0] - 0.26, 0, s[2] - 0.2), V(s[0] + 0.26, s[1], s[2] + 0.2)), carton(Math.round(s[0])));
  // a roll cage of bread trays and a hand truck by the door
  b.add(box(V(5.9, 0, -9.3), V(6.6, 0.06, -8.7)), dark);
  for (let k = 0; k < 6; k++) b.add(box(V(5.92, 0.1 + k * 0.22, -9.28), V(6.58, 0.24 + k * 0.22, -8.72)), mat("trays", () => ({ color: "#c8402f" })));
  // fluorescent tubes
  const pg: THREE.BufferGeometry[] = [];
  for (const x of [3.0, 5.8]) for (const z of [-12.4, -9.8]) pg.push(new THREE.PlaneGeometry(1.4, 0.16).rotateX(Math.PI / 2).translate(x, h - 0.01, z));
  for (const gg of pg) g.add(Object.assign(new THREE.Mesh(gg, lamp), { name: "light" }));
}
