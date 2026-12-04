// Shared set `herbergi`: Sóley's room in Akureyri (Kafli 3; Kafli 5 and 10 reuse it). Built from an option object,
// never edited for a later chapter: the season outside the window ("haust" autumn dusk, "vetur" winter), the town
// (Akureyri), and the opt-in parts (the bedside lamp, the radiator under the window, the torch on the desk). Every
// room has its bed with pillows and Sóley's duvet against the back wall, the window with curtains and the painted view
// of Eyjafjörður, the door with its metal handle and the light switch on the left wall, the desk with its chair, globe,
// books and corkboard on the right wall, posters, a shelf, fairy lights, the rug on the floorboards and the ceiling
// lamp. In metres in the set's own frame: the floor at y = 0, the back wall at z = ROOM.z0, the open side toward +z.
// setHerbergi turns its lights on and off per room. Materials and textures: cache keys "set:herbergi:...".
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, kmat, box, quad, slab, roundBox, V, rp } from "../kit/batch";
import { hh } from "../math";
import { plasterTex, floorTex, rugTex, duvetTex, pillowTex, curtainTex, posterTex, corkTex, viewTex, poolTex, paneTex } from "./herbergi-paint";
import { wallMat, roofMat, concreteMat, glassMat, glassLitMat } from "../kit/houses";
import { NOINK } from "../look/ink";
/** how many duvet covers duvetMat has (0 = Sóley's) */
export { DUVETS as DUVET_COVERS } from "./herbergi-paint";

export type V3 = [number, number, number];
export type HerbergiOpts = {
  seed?: number;
  /** outside the window: autumn dusk ("haust") or winter ("vetur", snow on the town and the mountains) */
  season: "haust" | "vetur";
  /** the town outside (the view's painting) */
  city: "akureyri";
  /** a lamp on the bedside table (else a book and a clock) */
  lamp: boolean;
  /** a panel radiator under the window */
  radiator: boolean;
  /** a torch lying on the desk */
  torch: boolean;
  /** opt-in (Kafli 5): glass in the window: clear, or with frost (héla) grown in from its corners and edges */
  pane?: "clear" | "frost";
  /** opt-in (Kafli 5): the house's outside round the room: its corrugated walls (`wall`) and roof, the window's outer
   *  frame and sill seen from the garden, a lit and a dark window beside it; snow on the sill, the roof and its eave
   *  (with icicles) when `snow`. It never casts shadows (the key lights the room as if from its lamp) */
  outside?: { wall: string; snow: boolean };
};

/** the room's walls: x from x0 (left wall, the door) to x1 (right wall, the desk), z from z0 (back wall, the bed and
 *  the window) toward the lens to z1, ceiling height h */
export const ROOM = { x0: -2.1, x1: 2.1, z0: -2.0, z1: 2.4, h: 2.55 };
/** the bed along the back wall, its foot at the left wall and its head (pillows, headboard) toward the window; top =
 *  the mattress's top (where a card sits) */
export const BED = { x0: -2.1, x1: -0.18, z0: -2.0, z1: -1.06, top: 0.53 };
/** the bedside table at the bed's head */
export const BEDSIDE = { x0: -0.1, x1: 0.34, z0: -2.0, z1: -1.6, top: 0.56 };
/** the lamp's bulb (when there is a lamp) */
export const LAMP: V3 = [0.12, 0.94, -1.8];
/** the window in the back wall (sill y0, head y1) */
export const WINDOW = { x0: 0.5, x1: 1.7, y0: 0.92, y1: 2.06 };
/** the radiator under the window (when there is one) */
export const RADIATOR = { x0: 0.58, x1: 1.62, y0: 0.14, y1: 0.7 };
/** the door in the left wall, its hinge at z0 */
export const DOOR = { z0: 0.35, z1: 1.2, h: 2.05 };
/** the door's metal handle (its lever's middle) and the light switch beside the door */
export const HANDLE: V3 = [ROOM.x0 + 0.075, 1.0, DOOR.z1 - 0.1];
export const SWITCH: V3 = [ROOM.x0 + 0.02, 1.22, DOOR.z1 + 0.24];
/** the desk against the right wall */
export const DESK = { x0: 1.5, x1: 2.1, z0: -1.6, z1: -0.3, top: 0.74 };
/** the torch on the desk (when there is one) */
export const TORCH: V3 = [1.72, DESK.top + 0.03, -0.62];
/** the ceiling lamp's paper globe */
export const CEIL_LAMP: V3 = [0.15, 2.02, 0.1];

const M = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat("set:herbergi:" + name, make);
const tiled = (t: THREE.Texture) => rp(t);
/** a texture with its own repeat (the cached one is shared, so it is cloned) */
const reps = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
/** Sóley's duvet cover (v = 0) and the spares (1..3), for the chapters that pile them up */
export const duvetMat = (v = 0) => M("duvet" + v, () => ({ map: reps(duvetTex(v), 1.6, 1.6) }));

/** an emissive glow material whose intensity a room sets per draw (setHerbergi): its own key per light */
const glowMat = (name: string, col: string, emissive: [number, number, number]) => M("glow-" + name, () => ({ color: col, emissive: new THREE.Color(...emissive), emissiveIntensity: 0 }));
type Glow = { lamp: number; ceiling: number; fairy: number };
const glowing = (room: THREE.Object3D, mesh: THREE.Mesh, which: keyof Glow, k = 1) => {
  mesh.onBeforeRender = () => { (mesh.material as THREE.MeshLambertMaterial).emissiveIntensity = k * ((room.userData.glow as Glow)?.[which] ?? 0); };
};

/** the room as a Group (named parts: bed, duvet, window, view, curtains, door, handle, switch, desk, ceilingLamp, fairy,
 *  and the opt-in lamp, radiator, torch) */
export function buildHerbergi(o: HerbergiOpts): THREE.Group {
  // (the shell, b0: floor, ceiling, walls and their trim, which take shadows but never cast them, so the key lights the
  // room as if from its lamp; b: the furniture and things, which cast)
  const seed = o.seed ?? 3, g = new THREE.Group(), b = new Batch(), b0 = new Batch(), { x0, x1, z0, z1, h } = ROOM;
  g.name = "herbergi";
  g.userData.glow = { lamp: o.lamp ? 1 : 0, ceiling: 0, fairy: 1 } as Glow;
  const wall = M("wall", () => ({ map: tiled(plasterTex()), color: "#4c5e7c" })); // (dusky: the lamp's pool and the window read on it; final, Task 3.1 round 2)
  const ceil = M("ceiling", () => ({ map: tiled(plasterTex()), color: "#efe6d6" }));
  const white = M("trim", () => ({ color: "#f3efe6" }));
  const oak = M("oak", () => ({ color: "#b07a4a" })), oakD = M("oakD", () => ({ color: "#8a5a36" }));
  // ---- floor, ceiling, walls (the window's hole in the back wall, the door's in the left) ----
  b0.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), (x1 - x0) / 2, (z1 - z0) / 2), M("floor", () => ({ map: tiled(floorTex()) })));
  b0.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1), (x1 - x0) / 1.6, (z1 - z0) / 1.6), ceil);
  // (uv by position, 1.6 m a tile, so the plaster runs on across the holes' edges)
  const back = (a: number, c: number, y0: number, y1: number) => b0.add(quad(V(a, y0, z0), V(c, y0, z0), V(c, y1, z0), V(a, y1, z0), c / 1.6, y1 / 1.6, a / 1.6, y0 / 1.6), wall);
  const W = WINDOW;
  back(x0, W.x0, 0, h); back(W.x1, x1, 0, h); back(W.x0, W.x1, 0, W.y0); back(W.x0, W.x1, W.y1, h);
  const left = (za: number, zb: number, y0: number, y1: number) => b0.add(quad(V(x0, y0, zb), V(x0, y0, za), V(x0, y1, za), V(x0, y1, zb), -za / 1.6, y1 / 1.6, -zb / 1.6, y0 / 1.6), wall);
  left(z0, DOOR.z0, 0, h); left(DOOR.z1, z1, 0, h); left(DOOR.z0, DOOR.z1, DOOR.h, h);
  b0.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, h, z1), V(x1, h, z0), z1 / 1.6, h / 1.6, z0 / 1.6, 0), wall);
  // skirting and the cornice
  b0.add(box(V(x0, 0, z0), V(x1, 0.1, z0 + 0.02)), white);
  b0.add(box(V(x0, 0, z0), V(x0 + 0.02, 0.1, DOOR.z0 - 0.08)), white); b0.add(box(V(x0, 0, DOOR.z1 + 0.08), V(x0 + 0.02, 0.1, z1)), white);
  b0.add(box(V(x1 - 0.02, 0, z0), V(x1, 0.1, z1)), white);
  b0.add(box(V(x0, h - 0.07, z0), V(x1, h, z0 + 0.05)), white); b0.add(box(V(x0, h - 0.07, z0), V(x0 + 0.05, h, z1)), white); b0.add(box(V(x1 - 0.05, h - 0.07, z0), V(x1, h, z1)), white);
  // ---- the window: frame, mullion and transom, the sill; the view beyond ----
  const win = new THREE.Group(), wb = new Batch();
  win.name = "window";
  for (const [a, c, y0, y1] of [[W.x0 - 0.07, W.x1 + 0.07, W.y0 - 0.06, W.y0], [W.x0 - 0.07, W.x1 + 0.07, W.y1, W.y1 + 0.07], [W.x0 - 0.07, W.x0, W.y0, W.y1], [W.x1, W.x1 + 0.07, W.y0, W.y1],
    [(W.x0 + W.x1) / 2 - 0.03, (W.x0 + W.x1) / 2 + 0.03, W.y0, W.y1], [W.x0, W.x1, W.y0 + 0.62 * (W.y1 - W.y0) - 0.025, W.y0 + 0.62 * (W.y1 - W.y0) + 0.025]] as const)
    wb.add(box(V(a, y0, z0 - 0.08), V(c, y1, z0 + 0.03)), white);
  wb.add(box(V(W.x0 - 0.12, W.y0 - 0.08, z0), V(W.x1 + 0.12, W.y0 - 0.03, z0 + 0.2)), white); // the sill
  // the reveal (the wall's thickness round the hole)
  wb.add(quad(V(W.x0, W.y0, z0 - 0.2), V(W.x0, W.y0, z0), V(W.x0, W.y1, z0), V(W.x0, W.y1, z0 - 0.2)), wall);
  wb.add(quad(V(W.x1, W.y0, z0), V(W.x1, W.y0, z0 - 0.2), V(W.x1, W.y1, z0 - 0.2), V(W.x1, W.y1, z0)), wall);
  wb.add(quad(V(W.x0, W.y1, z0), V(W.x1, W.y1, z0), V(W.x1, W.y1, z0 - 0.2), V(W.x0, W.y1, z0 - 0.2)), wall);
  wb.add(quad(V(W.x0, W.y0, z0 - 0.2), V(W.x1, W.y0, z0 - 0.2), V(W.x1, W.y0, z0), V(W.x0, W.y0, z0)), white);
  // a potted plant on the sill
  wb.add(new THREE.CylinderGeometry(0.075, 0.06, 0.12, 14).translate(W.x1 - 0.2, W.y0 - 0.03 + 0.06, z0 + 0.1), M("pot", () => ({ color: "#c86a3e" })));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.283 + seed, l = 0.12 + 0.06 * hh(i, seed);
    wb.add(new THREE.SphereGeometry(0.05, 8, 6).scale(1, 0.45, 2.2).rotateX(-0.8).rotateY(a).translate(W.x1 - 0.2 + Math.sin(a) * l * 0.5, W.y0 + 0.14 + 0.04 * hh(i, 2), z0 + 0.1 + Math.cos(a) * l * 0.5), M("leaf", () => ({ color: "#4f8a4a" })));
  }
  wb.build(win);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), new THREE.MeshBasicMaterial({ map: viewTex(o.season), fog: false }));
  view.name = "view"; view.position.set((W.x0 + W.x1) / 2, (W.y0 + W.y1) / 2 + 0.1, z0 - 1.3);
  win.add(view);
  g.add(win);
  // the curtains either side, on a rod
  const cur = new THREE.Group(), cb = new Batch();
  cur.name = "curtains";
  const curtain = (xa: number, xb: number) => {
    const n = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [], top = W.y1 + 0.26, bot = W.y0 - 0.12;
    for (let i = 0; i <= n; i++) for (const [y, v] of [[bot, 0], [top, 1]] as const) {
      const u = i / n, x = xa + (xb - xa) * u; pos.push(x, y, z0 + 0.09 + 0.045 * Math.sin(u * Math.PI * 5)); uv.push(u, v);
    }
    for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    cb.add(geo, M("curtain", () => ({ map: curtainTex(), side: THREE.DoubleSide })));
  };
  curtain(W.x0 - 0.42, W.x0 + 0.04); curtain(W.x1 - 0.04, W.x1 + 0.42);
  cb.add(new THREE.CylinderGeometry(0.015, 0.015, W.x1 - W.x0 + 1.0, 8).rotateZ(Math.PI / 2).translate((W.x0 + W.x1) / 2, W.y1 + 0.28, z0 + 0.1), oakD);
  cb.build(cur);
  g.add(cur);
  // ---- the bed: frame, legs, the headboard, the mattress, pillows; Sóley's duvet over it, its edge hanging down ----
  const bed = new THREE.Group(), bb = new Batch(), B = BED, bx = (B.x0 + B.x1) / 2, bz = (B.z0 + B.z1) / 2;
  bed.name = "bed";
  bb.add(box(V(B.x0, 0.14, B.z0), V(B.x1, 0.3, B.z1)), oak);
  for (const [x, z] of [[B.x0 + 0.06, B.z1 - 0.06], [B.x1 - 0.06, B.z1 - 0.06]]) bb.add(box(V(x - 0.04, 0, z - 0.04), V(x + 0.04, 0.14, z + 0.04)), oakD);
  bb.add(box(V(B.x1, 0, B.z0), V(B.x1 + 0.07, 1.02, B.z1)), oak); // the headboard
  bb.add(box(V(B.x1 - 0.01, 0.98, B.z0), V(B.x1 + 0.08, 1.06, B.z1 + 0.02)), oakD);
  bb.add(box(V(B.x0, 0, B.z0), V(B.x0 + 0.06, 0.62, B.z1)), oak); // the footboard at the wall
  bb.add(roundBox(B.x1 - B.x0 - 0.06, 0.24, B.z1 - B.z0 - 0.02, 0.06, 6).translate(bx, 0.41, bz), M("sheet", () => ({ color: "#eef0f2" })));
  const pil = M("pillow", () => ({ map: pillowTex() }));
  bb.add(roundBox(0.62, 0.14, 0.42, 0.06, 6, 0.03).rotateZ(-0.35).translate(B.x1 - 0.2, B.top + 0.16, B.z0 + 0.3), pil);
  bb.add(roundBox(0.58, 0.13, 0.4, 0.06, 6, 0.03).rotateZ(-0.25).rotateY(0.08).translate(B.x1 - 0.32, B.top + 0.1, B.z0 + 0.66), pil);
  bb.build(bed);
  g.add(bed);
  const duvet = new THREE.Group(), db = new Batch(), dm = duvetMat(0);
  duvet.name = "duvet";
  db.add(roundBox(1.42, 0.12, B.z1 - B.z0 + 0.06, 0.05, 8, 0.03).translate(B.x0 + 0.06 + 0.71, B.top + 0.05, bz + 0.02), dm);
  db.add(roundBox(1.42, 0.34, 0.07, 0.035, 6).translate(B.x0 + 0.06 + 0.71, B.top - 0.12, B.z1 + 0.04), dm); // over the front edge
  db.add(roundBox(0.42, 0.13, B.z1 - B.z0 + 0.04, 0.05, 6, 0.02).rotateZ(0.15).translate(B.x0 + 1.62, B.top + 0.12, bz + 0.01), dm); // turned back at the pillows
  db.build(duvet);
  g.add(duvet);
  // ---- the bedside table: a lamp on it, or a book and a clock ----
  const S = BEDSIDE;
  b.add(box(V(S.x0, 0, S.z0), V(S.x1, S.top, S.z1)), oak);
  b.add(box(V(S.x0 + 0.03, 0.3, S.z1), V(S.x1 - 0.03, 0.48, S.z1 + 0.012)), oakD);
  b.add(new THREE.SphereGeometry(0.018, 8, 6).translate((S.x0 + S.x1) / 2, 0.39, S.z1 + 0.02), M("brass", () => ({ color: "#d8b060" })));
  if (o.lamp) {
    const lamp = new THREE.Group(), lb = new Batch();
    lamp.name = "lamp";
    lb.add(new THREE.SphereGeometry(0.075, 14, 10).scale(1, 1.15, 1).translate(LAMP[0], S.top + 0.085, LAMP[2]), M("lampBase", () => ({ color: "#3f7a6e" })));
    lb.add(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6).translate(LAMP[0], S.top + 0.25, LAMP[2]), M("brass", () => ({ color: "#d8b060" })));
    lb.build(lamp);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.17, 20, 1, true).translate(LAMP[0], LAMP[1] + 0.04, LAMP[2]), glowMat("shade", "#f4dcaa", [1.6, 1.05, 0.45]));
    (shade.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
    shade.castShadow = false; shade.receiveShadow = false; glowing(g, shade, "lamp");
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8).translate(LAMP[0], LAMP[1] - 0.01, LAMP[2]), glowMat("bulb", "#fff4d6", [3.2, 2.6, 1.6]));
    glowing(g, bulb, "lamp");
    // its warm pool on the back wall (additive, on NOINK: light, not a thing), as bright as the lamp is, per room and draw
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3).translate(LAMP[0], LAMP[1] + 0.12, ROOM.z0 + 0.006),
      new THREE.MeshBasicMaterial({ map: poolTex(), color: "#ffb35c", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.name = "lampPool"; pool.layers.set(NOINK); pool.renderOrder = 2;
    pool.onBeforeRender = () => { (pool.material as THREE.MeshBasicMaterial).opacity = 0.32 * ((g.userData.glow as Glow)?.lamp ?? 0); };
    lamp.add(shade, bulb, pool);
    g.add(lamp);
  } else {
    b.add(box(V(S.x0 + 0.06, S.top, S.z0 + 0.08), V(S.x0 + 0.26, S.top + 0.04, S.z0 + 0.3)), M("bookRed", () => ({ color: "#b8402e" })));
    b.add(roundBox(0.1, 0.1, 0.05, 0.02, 3).translate(S.x1 - 0.1, S.top + 0.05, S.z0 + 0.2), M("clock", () => ({ color: "#e9b949" })));
  }
  // ---- the fairy lights on the back wall over the bed: a sagging wire, warm bulbs ----
  const fairy = new THREE.Group(); fairy.name = "fairy";
  const hooks = [-2.02, -1.45, -0.88, -0.3], yh = 2.12, pts: THREE.Vector3[] = [], bulbs: THREE.BufferGeometry[] = [];
  for (let k = 0; k < hooks.length - 1; k++) for (let i = 0; i <= 12; i++) {
    const u = i / 12, x = hooks[k] + (hooks[k + 1] - hooks[k]) * u, y = yh - 0.16 * Math.sin(Math.PI * u);
    if (i < 12 || k === hooks.length - 2) pts.push(V(x, y, z0 + 0.025));
    if (i % 3 === 1) bulbs.push(new THREE.SphereGeometry(0.022, 8, 6).scale(1, 1.3, 1).translate(x, y - 0.03, z0 + 0.04));
  }
  fairy.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.004, 4), M("wire", () => ({ color: "#3a3a3a" }))));
  const fb = new THREE.Mesh(mergeGeometries(bulbs, false), glowMat("fairy", "#fff0c8", [2.6, 1.8, 0.8]));
  glowing(g, fb, "fairy");
  fairy.add(fb);
  g.add(fairy);
  // ---- the walls' things: the glacier poster over the bed, the horse on the left wall, the shelf, the planets ----
  const pic = (t: THREE.Texture, name: string, a: THREE.Vector3, bq: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => b.add(quad(a, bq, c, d), M(name, () => ({ map: t })));
  pic(posterTex(0), "poster0", V(-1.22, 1.18, z0 + 0.012), V(-0.72, 1.18, z0 + 0.012), V(-0.72, 1.85, z0 + 0.012), V(-1.22, 1.85, z0 + 0.012));
  pic(posterTex(1), "poster1", V(x0 + 0.012, 1.15, -1.22), V(x0 + 0.012, 1.15, -1.72), V(x0 + 0.012, 1.82, -1.72), V(x0 + 0.012, 1.82, -1.22));
  pic(posterTex(2), "poster2", V(x1 - 0.012, 1.1, 0.25), V(x1 - 0.012, 1.1, 0.75), V(x1 - 0.012, 1.77, 0.75), V(x1 - 0.012, 1.77, 0.25));
  b.add(box(V(-2.06, 1.42, z0), V(-1.4, 1.45, z0 + 0.22)), oak); // the shelf over the bed's foot
  const books = ["#b8402e", "#2f5d8f", "#e9bf4c", "#3f7a4e", "#efe9dc", "#7a4a8a"];
  for (let i = 0; i < 9; i++) { const x = -2.02 + i * 0.045, hb = 0.16 + 0.07 * hh(i, seed + 4); b.add(box(V(x, 1.45, z0 + 0.03), V(x + 0.038, 1.45 + hb, z0 + 0.19)), M("book" + books[i % 6], () => ({ color: books[i % 6] }))); }
  b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(-1.52, 1.53, z0 + 0.11), M("leaf", () => ({ color: "#4f8a4a" })));
  b.add(new THREE.CylinderGeometry(0.05, 0.045, 0.08, 12).translate(-1.52, 1.49, z0 + 0.11), M("pot", () => ({ color: "#c86a3e" })));
  // ---- the desk and its chair on the right wall: the corkboard over it, books, a pencil cup, the globe ----
  const D = DESK;
  b.add(box(V(D.x0, D.top - 0.04, D.z0), V(D.x1, D.top, D.z1)), oak);
  b.add(box(V(D.x0 + 0.02, 0, D.z0 + 0.02), V(D.x1, D.top - 0.04, D.z0 + 0.06)), oakD);
  b.add(box(V(D.x0 + 0.02, 0, D.z1 - 0.42), V(D.x1, D.top - 0.04, D.z1 - 0.02)), oakD); // the drawer unit
  for (let k = 0; k < 3; k++) b.add(box(V(D.x0, 0.08 + k * 0.21, D.z1 - 0.4), V(D.x0 + 0.012, 0.25 + k * 0.21, D.z1 - 0.04)), oak);
  b.add(quad(V(x1 - 0.01, 1.08, D.z0 + 0.1), V(x1 - 0.01, 1.08, D.z1 - 0.1), V(x1 - 0.01, 1.68, D.z1 - 0.1), V(x1 - 0.01, 1.68, D.z0 + 0.1)), M("cork", () => ({ map: corkTex() })));
  for (let i = 0; i < 4; i++) { const z = D.z0 + 0.12 + i * 0.05; b.add(box(V(D.x1 - 0.32, D.top, z), V(D.x1 - 0.06, D.top + 0.22 + 0.03 * hh(i, 7), z + 0.045)), M("book" + books[(i + 2) % 6], () => ({ color: books[(i + 2) % 6] }))); }
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 10).translate(D.x1 - 0.18, D.top + 0.05, D.z1 - 0.2), M("cup", () => ({ color: "#d9453c" })));
  b.add(new THREE.SphereGeometry(0.13, 18, 12).translate(D.x0 + 0.24, D.top + 0.24, D.z0 + 0.55), M("globe", () => ({ color: "#4f8fd0" })));
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 0.06, 12).translate(D.x0 + 0.24, D.top + 0.03, D.z0 + 0.55), oakD);
  b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6).translate(D.x0 + 0.24, D.top + 0.09, D.z0 + 0.55), oakD);
  const chair = new THREE.Matrix4().makeTranslation(D.x0 - 0.32, 0, (D.z0 + D.z1) / 2 + 0.1).multiply(new THREE.Matrix4().makeRotationY(-0.35));
  b.add(box(V(-0.22, 0.44, -0.22), V(0.22, 0.48, 0.22)).applyMatrix4(chair), M("chair", () => ({ color: "#e9b949" })));
  b.add(box(V(0.18, 0.48, -0.22), V(0.22, 0.95, 0.22)).applyMatrix4(chair), M("chair", () => ({ color: "#e9b949" })));
  for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) b.add(box(V(x - 0.02, 0, z - 0.02), V(x + 0.02, 0.44, z + 0.02)).applyMatrix4(chair), oakD);
  if (o.torch) {
    const torch = new THREE.Group(), tb = new Batch();
    torch.name = "torch";
    tb.add(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 12).rotateZ(Math.PI / 2).rotateY(0.5).translate(...TORCH), M("torchBody", () => ({ color: "#d9453c" })));
    tb.add(new THREE.CylinderGeometry(0.034, 0.024, 0.05, 12).rotateZ(Math.PI / 2).rotateY(0.5).translate(TORCH[0] + 0.09 * Math.cos(0.5), TORCH[1] + 0.006, TORCH[2] - 0.09 * Math.sin(0.5)), M("torchHead", () => ({ color: "#2a2c34" })));
    tb.build(torch);
    g.add(torch);
  }
  // ---- the door with its metal handle, and the light switch beside it ----
  const door = new THREE.Group(), drb = new Batch(); door.name = "door";
  drb.add(box(V(x0 - 0.02, 0, DOOR.z0), V(x0 + 0.035, DOOR.h, DOOR.z1)), white);
  for (const [ya, yb] of [[0.15, 0.95], [1.1, 1.9]] as const) drb.add(box(V(x0 + 0.035, ya, DOOR.z0 + 0.1), V(x0 + 0.05, yb, DOOR.z1 - 0.1)), M("doorPanel", () => ({ color: "#e9e4da" })));
  for (const [za, zb, ya, yb] of [[DOOR.z0 - 0.08, DOOR.z0, 0, DOOR.h + 0.08], [DOOR.z1, DOOR.z1 + 0.08, 0, DOOR.h + 0.08], [DOOR.z0 - 0.08, DOOR.z1 + 0.08, DOOR.h, DOOR.h + 0.08]] as const)
    drb.add(box(V(x0, ya, za), V(x0 + 0.04, yb, zb)), white);
  drb.build(door);
  g.add(door);
  const metal = M("metal", () => ({ color: "#c9ced6" }));
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 14).rotateZ(Math.PI / 2).translate(x0 + 0.055, HANDLE[1], HANDLE[2] + 0.06), metal);
  handle.name = "handle"; handle.castShadow = true;
  const lever = new THREE.Mesh(slab(0.028, 0.026, 0.13, new THREE.Matrix4().makeTranslation(HANDLE[0], HANDLE[1], HANDLE[2])), metal);
  lever.castShadow = true; handle.add(lever);
  g.add(handle);
  const sw = new THREE.Mesh(box(V(SWITCH[0], SWITCH[1] - 0.05, SWITCH[2] - 0.045), V(SWITCH[0] + 0.012, SWITCH[1] + 0.05, SWITCH[2] + 0.045)), white);
  sw.name = "switch"; sw.receiveShadow = true;
  sw.add(new THREE.Mesh(box(V(SWITCH[0] + 0.012, SWITCH[1] - 0.025, SWITCH[2] - 0.02), V(SWITCH[0] + 0.024, SWITCH[1] + 0.025, SWITCH[2] + 0.02)), M("rocker", () => ({ color: "#e4e0d8" }))));
  g.add(sw);
  // hooks by the door: Sóley's red húfa and her school bag
  b.add(box(V(x0, 1.62, DOOR.z1 + 0.32), V(x0 + 0.04, 1.66, DOOR.z1 + 0.82)), oak);
  b.add(new THREE.SphereGeometry(0.11, 12, 8).scale(0.7, 1, 1).translate(x0 + 0.08, 1.5, DOOR.z1 + 0.45), M("hufa", () => ({ color: "#c8402f" })));
  b.add(roundBox(0.16, 0.38, 0.3, 0.05, 4).translate(x0 + 0.1, 1.38, DOOR.z1 + 0.68), M("bag", () => ({ color: "#2f5d8f" })));
  // ---- the radiator under the window ----
  if (o.radiator) {
    const rad = new THREE.Group(), rb = new Batch(), R = RADIATOR, rm = M("radiator", () => ({ color: "#eeece6" }));
    rad.name = "radiator";
    for (let x = R.x0; x < R.x1 - 0.01; x += 0.06) rb.add(roundBox(0.045, R.y1 - R.y0, 0.08, 0.015, 3).translate(x + 0.025, (R.y0 + R.y1) / 2, z0 + 0.1), rm);
    rb.add(box(V(R.x0 - 0.02, R.y0 + 0.03, z0 + 0.05), V(R.x1 + 0.02, R.y0 + 0.07, z0 + 0.09)), rm);
    rb.add(new THREE.CylinderGeometry(0.014, 0.014, R.y0 + 0.05, 8).translate(R.x0 - 0.06, (R.y0 + 0.05) / 2, z0 + 0.08), metal);
    rb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 10).translate(R.x0 - 0.06, R.y0 + 0.08, z0 + 0.08), M("valve", () => ({ color: "#f4f1ea" })));
    rb.build(rad);
    g.add(rad);
  }
  // ---- the ceiling lamp: a paper globe on its cord ----
  const cl = new THREE.Group(); cl.name = "ceilingLamp";
  cl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, h - CEIL_LAMP[1] - 0.2, 6).translate(CEIL_LAMP[0], (h + CEIL_LAMP[1] + 0.2) / 2, CEIL_LAMP[2]), M("wire", () => ({ color: "#3a3a3a" }))));
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14).translate(...CEIL_LAMP), glowMat("ceiling", "#f6f0e2", [1.8, 1.5, 1.0]));
  glowing(g, globe, "ceiling"); globe.castShadow = false;
  cl.add(globe);
  g.add(cl);
  // ---- the rug ----
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.95, 48).rotateX(-Math.PI / 2).translate(0.35, 0.006, -0.25), M("rug", () => ({ map: rugTex(), alphaTest: 0.5 })));
  rug.receiveShadow = true; g.add(rug);
  if (o.pane) g.add(buildPane(o.pane));
  if (o.outside) g.add(buildOutside(o.outside));
  b0.build(g, false, true);
  b.build(g);
  return g;
}

/** the window's glass (opt-in): one pane over the whole window inside its frame, see-through; on NOINK and not in the
 *  depth buffer (glass is not a thing the ink outlines or that hides what is behind it from the ink) */
const buildPane = (kind: "clear" | "frost") => {
  const W = WINDOW, m = new THREE.Mesh(new THREE.PlaneGeometry(W.x1 - W.x0, W.y1 - W.y0).translate((W.x0 + W.x1) / 2, (W.y0 + W.y1) / 2, ROOM.z0 - 0.03),
    M("pane-" + kind, () => ({ map: paneTex(kind), transparent: true, depthWrite: false, side: THREE.DoubleSide })));
  m.name = "pane"; m.layers.set(NOINK); m.renderOrder = 3; m.castShadow = false; m.receiveShadow = false;
  return m;
};

/** the house's own lit window (opt-in outside): the kit's lit glass and glow mask on a material of its own, a steady
 *  glow (never the kit's page-wide glassLit, whose glow another set may set per draw: a world's draws of one material
 *  share the uniforms the first of them uploaded, Task 5.1 review 1, I1) */
const outsideLit = () => M("outsideLit", () => ({ map: glassLitMat().map, emissive: new THREE.Color(1.0, 0.72, 0.36), emissiveMap: glassLitMat().emissiveMap, emissiveIntensity: 1.2 }));
/** the house round the room (opt-in, HerbergiOpts.outside), in the room's frame: the house is 12.4 m wide (x) and 9 m
 *  deep behind the window wall (+z), its ground 0.5 m under the room's floor; two storeys and a gable roof ridged
 *  along x; the window wall's outer face (z0 - 0.2, toward the garden at -z) with the room's window, its outer frame
 *  and sill, a lit window to the left and two dark ones upstairs; snow on the sill, the roof and its eave, icicles */
const buildOutside = (o: { wall: string; snow: boolean }) => {
  const g = new THREE.Group(), b = new Batch(), W = WINDOW, zf = ROOM.z0 - 0.2, zb = zf + 9, xl = -6.2, xr = 6.2, y0 = -0.9, ye = 5.6;
  g.name = "outside";
  const wall = wallMat(o.wall), white = M("trim", () => ({ color: "#f3efe6" })), con = concreteMat(), snow = M("snowOut", () => ({ color: "#e6edf5" }));
  // the window wall's outer face (facing -z), round the window's hole; uv 2 m a repeat, the corrugations upright
  const front = (xa: number, xb: number, ya: number, yb: number) => b.add(quad(V(xb, ya, zf), V(xa, ya, zf), V(xa, yb, zf), V(xb, yb, zf), -xa / 2, yb / 2, -xb / 2, ya / 2), wall);
  front(xl, W.x0, y0, ye); front(W.x1, xr, y0, ye); front(W.x0, W.x1, y0, W.y0); front(W.x0, W.x1, W.y1, ye);
  // the other three walls (facing out), the gables on the sides
  b.add(quad(V(xl, y0, zb), V(xl, y0, zf), V(xl, ye, zf), V(xl, ye, zb), 4.5, ye / 2), wall);
  b.add(quad(V(xr, y0, zf), V(xr, y0, zb), V(xr, ye, zb), V(xr, ye, zf), 4.5, ye / 2), wall);
  b.add(quad(V(xr, y0, zb), V(xl, y0, zb), V(xl, ye, zb), V(xr, ye, zb), 6.2, ye / 2), wall);
  const zm = (zf + zb) / 2, rh = 2.4;
  for (const [x, s] of [[xl, -1], [xr, 1]] as const) b.add(new THREE.BufferGeometry().setFromPoints(s < 0 ? [V(x, ye, zf), V(x, ye, zb), V(x, ye + rh, zm)] : [V(x, ye, zb), V(x, ye, zf), V(x, ye + rh, zm)]), wall); // (wound to face out)
  b.add(box(V(xl - 0.1, y0 - 0.5, zf - 0.1), V(xr + 0.1, y0 + 0.4, zb + 0.1), 2), con); // the plinth
  // the roof's two slopes (overhanging 0.45 m at the eaves, 0.3 at the gables) and the barge boards
  const a = Math.atan2(rh, zm - zf), L = (zm - zf + 0.45) / Math.cos(a);
  for (const s of [-1, 1]) {
    const m = new THREE.Matrix4().makeTranslation(0, ye + rh - ((L * Math.cos(a)) / 2) * Math.tan(a), zm + (s * L * Math.cos(a)) / 2).multiply(new THREE.Matrix4().makeRotationX(s * a));
    b.add(slab(xr - xl + 0.6, 0.16, L, m, 2), roofMat("#3f4652"));
    if (o.snow) b.add(slab(xr - xl + 0.4, 0.26, L - 0.05, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.2, 0))), snow);
  }
  // the room's window from outside: its frame, and the outer sill under it (snow on it when asked)
  for (const [xa, xb, ya, yb] of [[W.x0 - 0.1, W.x1 + 0.1, W.y1, W.y1 + 0.1], [W.x0 - 0.1, W.x0, W.y0, W.y1], [W.x1, W.x1 + 0.1, W.y0, W.y1]] as const)
    b.add(box(V(xa, ya, zf - 0.07), V(xb, yb, zf + 0.01)), white);
  const sill = new THREE.Mesh(box(V(W.x0 - 0.16, W.y0 - 0.1, zf - 0.2), V(W.x1 + 0.16, W.y0 - 0.02, zf + 0.01)), white);
  sill.name = "outerSill"; sill.receiveShadow = true;
  g.add(sill);
  // the other windows: a lit one downstairs to the left (another room), two dark ones upstairs
  const pane = (x0: number, x1: number, yA: number, yB: number, lit: boolean) => {
    b.add(quad(V(x1, yA, zf - 0.02), V(x0, yA, zf - 0.02), V(x0, yB, zf - 0.02), V(x1, yB, zf - 0.02)), lit ? outsideLit() : glassMat());
    b.add(box(V(x0 - 0.1, yA - 0.1, zf - 0.16), V(x1 + 0.1, yA - 0.02, zf + 0.01)), white);
    if (o.snow) b.add(roundBox(x1 - x0 + 0.22, 0.07, 0.16, 0.03, 3).translate((x0 + x1) / 2, yA + 0.0, zf - 0.08), snow);
  };
  pane(-4.6, -3.4, 0.92, 2.06, true); pane(-3.4, -2.2, 3.4, 4.6, false); pane(2.2, 3.4, 3.4, 4.6, false);
  b.build(g, false, true);
  if (o.snow) {
    const sg = new THREE.Group(), sb = new Batch();
    sg.name = "snow";
    sb.add(roundBox(W.x1 - W.x0 + 0.34, 0.09, 0.2, 0.04, 4).translate((W.x0 + W.x1) / 2, W.y0 - 0.0, zf - 0.1), snow); // on the sill
    for (let i = 0; i < 26; i++) { // icicles along the front eave
      const x = xl + 0.2 + ((xr - xl - 0.4) * (i + 0.5 * hh(i, 7))) / 26, l = 0.12 + 0.34 * hh(i, 9);
      sb.add(new THREE.ConeGeometry(0.025 + 0.015 * hh(i, 8), l, 5).rotateX(Math.PI).translate(x, ye + 0.02 - l / 2, zf - 0.42), M("icicle", () => ({ color: "#dce8f4" })));
    }
    sb.build(sg, false, true);
    g.add(sg);
  }
  return g;
};

/** the room's lights for this frame (0 off .. 1 on, or brighter): the bedside lamp, the ceiling lamp, the fairy lights.
 *  Per room: the emissive parts read them as they draw, so two rooms on a page (a crossfade) keep their own */
export function setHerbergi(room: THREE.Object3D, s: Partial<Glow>) {
  room.userData.glow = { ...(room.userData.glow as Glow), ...s };
}
