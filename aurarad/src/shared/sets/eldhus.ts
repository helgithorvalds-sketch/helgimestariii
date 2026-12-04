// Shared set `eldhus`: Kári's kitchen in Akureyri (Kafli 4; Kafli 6, 8 and 9 reuse it). Built from an option object,
// never edited for a later chapter: the door frame's pencil marks with their years (`marks`, Kafli 9 measures Kári on
// it), a cooker against the right wall (`stove`, Kafli 8's pancakes), what is on the table (`table`: nothing; Kafli 6's
// soda water, a glass with ice and a box of blocks; Kafli 8's pancakes) and the season through the window (`view`).
// Every kitchen has its counter along the back wall with the sink and its mixer tap under the window onto the town and
// Eyjafjörður, the cupboards, the fridge, the table and its chairs, the door frame to the hall in the left wall, a clock
// and the ceiling lamp. The people are the chapters' own cards, stood on SPOTS. In metres in the set's own frame: the
// floor at y = 0, the back wall at z = ROOM.z0, the open side toward +z. setEldhus turns its lamps on and off per
// kitchen. Materials and textures: cache keys "set:eldhus:...".
import * as THREE from "three";
import { Batch, kmat, box, quad, roundBox, V, rp } from "../kit/batch";
import { paintTex, floorTex, tileTex, doorTex, fridgeTex, clockTex, labelTex, marksTex, viewTex } from "./eldhus-paint";

export type V3 = [number, number, number];
export type EldhusOpts = {
  seed?: number;
  /** the door frame's pencil marks: false, true (Kári's, DEFAULT_MARKS) or any list (Kafli 9: Sóley's beside his, a
   *  top mark for pabbi) */
  marks: boolean | readonly Mark[];
  /** chairs at the table: 2 (default) or 4 (Kafli 8 and 9 seat the family) */
  chairs?: 2 | 4;
  /** a cooker with its hood against the right wall */
  stove: boolean;
  /** what is on the table */
  table: "tomt" | "sodavatn" | "pankokur";
  /** the season through the window */
  view: "vetur" | "sumar";
};

/** the room: x from x0 (left wall, the door to the hall) to x1 (right wall), z from z0 (back wall, the counter and the
 *  window) toward the lens to z1, ceiling height h */
export const ROOM = { x0: -1.9, x1: 1.9, z0: -1.6, z1: 2.4, h: 2.5 };
/** the counter along the back wall (from the fridge to the right wall): its depth and worktop height */
export const COUNTER = { x0: -1.22, x1: 1.9, z0: -1.6, z1: -1.0, top: 0.9 };
/** the window over the sink (sill y0, head y1) */
export const WINDOW = { x0: -0.55, x1: 0.65, y0: 1.1, y1: 2.0 };
/** the sink's basin in the worktop */
export const SINK = { x0: -0.33, x1: 0.43, z0: -1.5, z1: -1.12, depth: 0.2 };
/** where the mixer tap's water comes out (over the basin) */
export const TAP_MOUTH: V3 = [0.05, 1.16, -1.29];
/** the tap's lever (a hand on it turns the water on and off) */
export const TAP_LEVER: V3 = [0.05, 1.12, -1.5];
/** the fridge in the back-left corner */
export const FRIDGE = { x0: -1.9, x1: -1.24, z0: -1.6, z1: -0.95, h: 1.85 };
/** the table and its top's height */
export const TABLE = { x0: 0.3, x1: 1.25, z0: 0.45, z1: 1.25, top: 0.74 };
/** the cooker against the right wall (when there is one) */
export const STOVE = { x0: 1.3, x1: 1.9, z0: -0.85, z1: -0.25, top: 0.9 };
/** the door to the hall in the left wall: its casing's x, the opening z0..z1, its height */
export const DOOR = { x: ROOM.x0, z0: 0.55, z1: 1.4, h: 2.05 };
/** the pencil marks on the door frame (Kári's height, year by year) */
export const MARKS: readonly { h: number; year: number }[] = [
  { h: 0.96, year: 2018 }, { h: 1.04, year: 2019 }, { h: 1.11, year: 2020 }, { h: 1.18, year: 2021 }, { h: 1.25, year: 2022 },
  { h: 1.31, year: 2023 }, { h: 1.38, year: 2024 }, { h: 1.44, year: 2025 },
];
/** a pencil mark on the door frame: its height (m), its label (a year, a name) and whose it is (each in its own pencil) */
export type Mark = { h: number; label: string; who?: string };
/** Kári's marks, year by year (what `marks: true` draws) */
export const DEFAULT_MARKS: readonly Mark[] = MARKS.map((m) => ({ h: m.h, label: String(m.year), who: "kari" }));
/** the jamb's face the marks are drawn on: its x (the face), foot y and middle z (a chapter lays a live line on it) */
export const MARKS_AT: V3 = [ROOM.x0 + 0.026, 0, DOOR.z1 + 0.045];
/** the chairs at the table, in order (2 or 4 of them): each one's middle, its turn about y (its back away from the
 *  table: the sitter faces the table) and its paint */
const CHAIRS: { x: number; z: number; yaw: number; col: string }[] = [
  { x: TABLE.x0 + 0.48, z: TABLE.z1 + 0.3, yaw: Math.PI, col: "#d9453c" }, { x: TABLE.x1 + 0.28, z: (TABLE.z0 + TABLE.z1) / 2, yaw: -Math.PI / 2, col: "#e9b949" },
  { x: TABLE.x0 - 0.28, z: (TABLE.z0 + TABLE.z1) / 2, yaw: Math.PI / 2, col: "#3f78b8" }, { x: TABLE.x0 + 0.48, z: TABLE.z0 - 0.3, yaw: 0, col: "#3f8a4f" },
];
/** a seat per chair (n = 2 or 4): its middle, on the seat, and the chair's turn */
export const seats = (n: 2 | 4) => CHAIRS.slice(0, n).map((c) => ({ at: [c.x, 0.48, c.z] as V3, yaw: c.yaw }));
/** where people stand (card feet): at the sink, beside it, at the cooker, by the table, in the door */
export const SPOTS: Record<"sink" | "sinkLeft" | "sinkRight" | "stove" | "table" | "door", V3> = {
  sink: [0.05, 0, -0.62], sinkLeft: [-0.62, 0, -0.6], sinkRight: [0.72, 0, -0.6], stove: [1.0, 0, -0.55], table: [0.75, 0, 1.6], door: [-1.45, 0, 0.98],
};
/** the ceiling lamp's shade */
export const LAMP: V3 = [0.1, 2.08, 0.2];

const M = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat("set:eldhus:" + name, make);
type Glow = { lamp: number; window: number };
const glowMat = (name: string, col: string, e: [number, number, number]) => M("glow-" + name, () => ({ color: col, emissive: new THREE.Color(...e), emissiveIntensity: 0 }));
const glowing = (room: THREE.Object3D, mesh: THREE.Mesh, which: keyof Glow) => {
  mesh.onBeforeRender = () => { (mesh.material as THREE.MeshLambertMaterial).emissiveIntensity = (room.userData.glow as Glow)?.[which] ?? 0; };
};

/** the kitchen as a Group (named parts: counter, sink, tap, window, view, fridge, table, doorFrame, ceilingLamp, clock;
 *  and the opt-in marks, stove, tableItems with bottle / glass / blocks or pancakes) */
export function buildEldhus(o: EldhusOpts): THREE.Group {
  const seed = o.seed ?? 4, g = new THREE.Group(), b = new Batch(), b0 = new Batch(), { x0, x1, z0, z1, h } = ROOM;
  g.name = "eldhus";
  g.userData.glow = { lamp: 1, window: 0 } as Glow;
  const wall = M("wall", () => ({ map: rp(paintTex()), color: "#ecc97a" }));
  const white = M("trim", () => ({ color: "#f4f0e6" }));
  const cup = M("cupboard", () => ({ map: doorTex(), color: "#9cc9b4" })), worktop = M("worktop", () => ({ color: "#6a5446" }));
  const steel = M("steel", () => ({ color: "#c9ced6" })), steelD = M("steelD", () => ({ color: "#8a9099" })), oak = M("oak", () => ({ color: "#c08a54" })), oakD = M("oakD", () => ({ color: "#94643a" }));
  // ---- floor, ceiling, walls (the window's hole in the back wall, the door's in the left) ----
  b0.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), (x1 - x0) / 1.2, (z1 - z0) / 1.2), M("floor", () => ({ map: rp(floorTex()) })));
  b0.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1), 2, 2), M("ceiling", () => ({ color: "#f4eee2" })));
  const W = WINDOW, back = (a: number, c: number, y0: number, y1: number) => b0.add(quad(V(a, y0, z0), V(c, y0, z0), V(c, y1, z0), V(a, y1, z0), c / 1.6, y1 / 1.6, a / 1.6, y0 / 1.6), wall);
  back(x0, W.x0, 0, h); back(W.x1, x1, 0, h); back(W.x0, W.x1, 0, W.y0); back(W.x0, W.x1, W.y1, h);
  const left = (za: number, zb: number, y0: number, y1: number) => b0.add(quad(V(x0, y0, zb), V(x0, y0, za), V(x0, y1, za), V(x0, y1, zb), -za / 1.6, y1 / 1.6, -zb / 1.6, y0 / 1.6), wall);
  left(z0, DOOR.z0, 0, h); left(DOOR.z1, z1, 0, h); left(DOOR.z0, DOOR.z1, DOOR.h, h);
  b0.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, h, z1), V(x1, h, z0), z1 / 1.6, h / 1.6, z0 / 1.6, 0), wall);
  // the hall beyond the door: a dim wall with a coat on a hook
  b0.add(quad(V(x0 - 1.2, 0, DOOR.z0 - 0.3), V(x0 - 1.2, 0, DOOR.z1 + 0.3), V(x0 - 1.2, h, DOOR.z1 + 0.3), V(x0 - 1.2, h, DOOR.z0 - 0.3)), M("hall", () => ({ color: "#b49a78" })));
  b0.add(quad(V(x0 - 1.2, 0, DOOR.z0 - 0.3), V(x0, 0, DOOR.z0 - 0.3), V(x0, 0, DOOR.z1 + 0.3), V(x0 - 1.2, 0, DOOR.z1 + 0.3)), M("hallFloor", () => ({ color: "#8a6a4a" })));
  b.add(roundBox(0.1, 0.62, 0.34, 0.05, 4).translate(x0 - 1.12, 1.25, (DOOR.z0 + DOOR.z1) / 2), M("coat", () => ({ color: "#2f5d8f" })));
  // skirting
  b0.add(box(V(x0, 0, z0), V(x1, 0.09, z0 + 0.02)), white); b0.add(box(V(x1 - 0.02, 0, z0), V(x1, 0.09, z1)), white);
  // ---- the splashback between the worktop and the cupboards ----
  b0.add(quad(V(COUNTER.x0, COUNTER.top, z0 + 0.005), V(x1, COUNTER.top, z0 + 0.005), V(x1, 1.48, z0 + 0.005), V(COUNTER.x0, 1.48, z0 + 0.005), (x1 - COUNTER.x0) / 1.2, 1), M("tiles", () => ({ map: rp(tileTex()) })));
  // ---- the counter: cupboards under a worktop with the basin's hole; the sink and its tap ----
  const C = COUNTER, S = SINK, counter = new THREE.Group(), cb = new Batch(); counter.name = "counter";
  for (let x = C.x0; x < C.x1 - 0.05; x += 0.6) cb.add(quad(V(x + 0.01, 0.1, C.z1), V(Math.min(C.x1, x + 0.6) - 0.01, 0.1, C.z1), V(Math.min(C.x1, x + 0.6) - 0.01, C.top - 0.04, C.z1), V(x + 0.01, C.top - 0.04, C.z1)), cup);
  cb.add(box(V(C.x0, 0, C.z0), V(C.x1, 0.1, C.z1 - 0.06)), M("plinth", () => ({ color: "#3a3440" })));
  cb.add(box(V(C.x0, 0.1, C.z0), V(C.x1, C.top - 0.04, C.z1 - 0.005)), cup);
  for (const [a, c, za, zb] of [[C.x0, S.x0, C.z0, C.z1 + 0.02], [S.x1, C.x1, C.z0, C.z1 + 0.02], [S.x0, S.x1, C.z0, S.z0], [S.x0, S.x1, S.z1, C.z1 + 0.02]] as const)
    cb.add(box(V(a, C.top - 0.04, za), V(c, C.top, zb)), worktop);
  cb.build(counter); g.add(counter);
  const sink = new THREE.Group(), sb = new Batch(); sink.name = "sink";
  sb.add(quad(V(S.x0, C.top - S.depth, S.z1), V(S.x1, C.top - S.depth, S.z1), V(S.x1, C.top - S.depth, S.z0), V(S.x0, C.top - S.depth, S.z0)), steelD);
  sb.add(quad(V(S.x0, C.top - S.depth, S.z0), V(S.x1, C.top - S.depth, S.z0), V(S.x1, C.top, S.z0), V(S.x0, C.top, S.z0)), steel);
  sb.add(quad(V(S.x1, C.top - S.depth, S.z1), V(S.x0, C.top - S.depth, S.z1), V(S.x0, C.top, S.z1), V(S.x1, C.top, S.z1)), steel);
  sb.add(quad(V(S.x0, C.top - S.depth, S.z1), V(S.x0, C.top - S.depth, S.z0), V(S.x0, C.top, S.z0), V(S.x0, C.top, S.z1)), steel);
  sb.add(quad(V(S.x1, C.top - S.depth, S.z0), V(S.x1, C.top - S.depth, S.z1), V(S.x1, C.top, S.z1), V(S.x1, C.top, S.z0)), steel);
  sb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.005, 12).translate((S.x0 + S.x1) / 2, C.top - S.depth + 0.004, (S.z0 + S.z1) / 2), M("drain", () => ({ color: "#3a3440" })));
  sb.build(sink); g.add(sink);
  const tap = new THREE.Group(), tb = new Batch(), chrome = M("chrome", () => ({ color: "#e4e8ee" })); tap.name = "tap";
  const [mx, my, mz] = TAP_MOUTH;
  tb.add(new THREE.CylinderGeometry(0.03, 0.036, 0.22, 14).translate(mx, C.top + 0.11, C.z0 + 0.1), chrome);
  const arc = new THREE.CatmullRomCurve3([V(mx, C.top + 0.2, C.z0 + 0.1), V(mx, my + 0.12, C.z0 + 0.12), V(mx, my + 0.1, mz - 0.06), V(mx, my + 0.01, mz)]);
  tb.add(new THREE.TubeGeometry(arc, 24, 0.016, 10), chrome);
  tb.add(roundBox(0.03, 0.03, 0.14, 0.012, 3).rotateX(-0.5).translate(TAP_LEVER[0], TAP_LEVER[1], TAP_LEVER[2] + 0.05), chrome);
  tb.build(tap); tap.traverse((m) => ((m as THREE.Mesh).castShadow = true)); g.add(tap);
  // on the worktop: a dish rack, the kettle, a fruit bowl, a cutting board
  b.add(roundBox(0.34, 0.12, 0.24, 0.02, 3).translate(0.72, C.top + 0.06, C.z0 + 0.2), M("rack", () => ({ color: "#d9dde3" })));
  for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 20).rotateX(Math.PI / 2 - 0.2).translate(0.62 + i * 0.06, C.top + 0.15, C.z0 + 0.2), M("plate" + (i % 2), () => ({ color: i % 2 ? "#f4f0e6" : "#5b93cc" })));
  b.add(new THREE.CylinderGeometry(0.075, 0.09, 0.2, 16).translate(1.32, C.top + 0.1, C.z0 + 0.2), M("kettle", () => ({ color: "#d9453c" })));
  b.add(new THREE.SphereGeometry(0.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(-0.85, C.top + 0.1, C.z0 + 0.22), M("bowl", () => ({ color: "#e9b949" })));
  for (let i = 0; i < 4; i++) b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(-0.85 + 0.05 * Math.cos(i * 1.7), C.top + 0.08 + 0.02 * (i % 2), C.z0 + 0.22 + 0.05 * Math.sin(i * 1.7)), M("fruit" + (i % 3), () => ({ color: ["#e8743a", "#7fb04a", "#d9453c"][i % 3] })));
  b.add(roundBox(0.32, 0.02, 0.22, 0.01, 2).rotateY(0.2).translate(-0.6, C.top + 0.01, C.z0 + 0.3), oak);
  // ---- the cupboards on the wall either side of the window ----
  for (const [a, c] of [[C.x0, W.x0 - 0.12], [W.x1 + 0.12, x1]] as const) {
    b.add(box(V(a, 1.52, z0), V(c, 2.22, z0 + 0.34)), cup);
    for (let x = a; x < c - 0.05; x += 0.5) b.add(quad(V(x + 0.01, 1.53, z0 + 0.342), V(Math.min(c, x + 0.5) - 0.01, 1.53, z0 + 0.342), V(Math.min(c, x + 0.5) - 0.01, 2.21, z0 + 0.342), V(x + 0.01, 2.21, z0 + 0.342)), cup);
  }
  // ---- the window: frame, mullion, the sill with a plant; the view beyond ----
  const win = new THREE.Group(), wb = new Batch(); win.name = "window";
  for (const [a, c, y0, y1] of [[W.x0 - 0.06, W.x1 + 0.06, W.y0 - 0.05, W.y0], [W.x0 - 0.06, W.x1 + 0.06, W.y1, W.y1 + 0.06], [W.x0 - 0.06, W.x0, W.y0, W.y1], [W.x1, W.x1 + 0.06, W.y0, W.y1], [(W.x0 + W.x1) / 2 - 0.025, (W.x0 + W.x1) / 2 + 0.025, W.y0, W.y1]] as const)
    wb.add(box(V(a, y0, z0 - 0.08), V(c, y1, z0 + 0.03)), white);
  wb.add(box(V(W.x0 - 0.1, W.y0 - 0.06, z0), V(W.x1 + 0.1, W.y0 - 0.02, z0 + 0.16)), white);
  for (const [a, c, y0, y1, nm] of [[W.x0, W.x0, W.y0, W.y1, 0], [W.x1, W.x1, W.y0, W.y1, 1]] as const)
    wb.add(quad(V(a, y0, z0 + (nm ? 0 : -0.2)), V(c, y0, z0 + (nm ? -0.2 : 0)), V(c, y1, z0 + (nm ? -0.2 : 0)), V(a, y1, z0 + (nm ? 0 : -0.2))), wall);
  wb.add(quad(V(W.x0, W.y1, z0), V(W.x1, W.y1, z0), V(W.x1, W.y1, z0 - 0.2), V(W.x0, W.y1, z0 - 0.2)), wall);
  wb.add(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12).translate(W.x1 - 0.14, W.y0 + 0.03, z0 + 0.09), M("pot", () => ({ color: "#c86a3e" })));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + seed; wb.add(new THREE.SphereGeometry(0.045, 8, 6).scale(1, 0.5, 2).rotateX(-0.7).rotateY(a).translate(W.x1 - 0.14 + 0.04 * Math.sin(a), W.y0 + 0.13, z0 + 0.09 + 0.04 * Math.cos(a)), M("leaf", () => ({ color: "#4f8a4a" }))); }
  wb.build(win);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.15), new THREE.MeshBasicMaterial({ map: viewTex(o.view), fog: false }));
  view.name = "view"; view.position.set((W.x0 + W.x1) / 2, (W.y0 + W.y1) / 2 + 0.15, z0 - 1.4);
  win.add(view); g.add(win);
  // ---- the fridge ----
  const F = FRIDGE, fridge = new THREE.Group(), fb = new Batch(); fridge.name = "fridge";
  fb.add(box(V(F.x0, 0, F.z0), V(F.x1, F.h, F.z1 - 0.005)), M("fridgeBody", () => ({ color: "#efeae0" })));
  fb.add(quad(V(F.x0 + 0.01, 0.04, F.z1), V(F.x1 - 0.01, 0.04, F.z1), V(F.x1 - 0.01, F.h - 0.02, F.z1), V(F.x0 + 0.01, F.h - 0.02, F.z1)), M("fridgeFront", () => ({ map: fridgeTex() })));
  fb.build(fridge); g.add(fridge);
  // ---- the table and two chairs ----
  const T = TABLE, table = new THREE.Group(), tbb = new Batch(); table.name = "table";
  tbb.add(box(V(T.x0, T.top - 0.04, T.z0), V(T.x1, T.top, T.z1)), oak);
  for (const [x, z] of [[T.x0 + 0.05, T.z0 + 0.05], [T.x1 - 0.05, T.z0 + 0.05], [T.x0 + 0.05, T.z1 - 0.05], [T.x1 - 0.05, T.z1 - 0.05]]) tbb.add(box(V(x - 0.025, 0, z - 0.025), V(x + 0.025, T.top - 0.04, z + 0.025)), oakD);
  const chair = (cb: Batch, c: (typeof CHAIRS)[number]) => { // turned by yaw: its back away from the table
    const m = new THREE.Matrix4().makeTranslation(c.x, 0, c.z).multiply(new THREE.Matrix4().makeRotationY(c.yaw)), cm = M("chair" + c.col, () => ({ color: c.col }));
    cb.add(box(V(-0.2, 0.44, -0.2), V(0.2, 0.48, 0.2)).applyMatrix4(m), cm);
    cb.add(box(V(-0.2, 0.48, -0.22), V(0.2, 0.92, -0.18)).applyMatrix4(m), cm);
    for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) cb.add(box(V(x - 0.018, 0, z - 0.018), V(x + 0.018, 0.44, z + 0.018)).applyMatrix4(m), oakD);
  };
  chair(tbb, CHAIRS[0]); chair(tbb, CHAIRS[1]);
  tbb.build(table); g.add(table);
  if (o.chairs === 4) { const more = new THREE.Group(), mb = new Batch(); more.name = "moreChairs"; chair(mb, CHAIRS[2]); chair(mb, CHAIRS[3]); mb.build(more); g.add(more); }
  if (o.table !== "tomt") {
    const items = new THREE.Group(); items.name = "tableItems";
    const at = (dx: number, dz: number) => [T.x0 + dx, T.top, T.z0 + dz] as const;
    if (o.table === "sodavatn") {
      const bottle = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.04, 0], [0.04, 0.17], [0.018, 0.24], [0.014, 0.29], [0, 0.29]].map(([x, y]) => new THREE.Vector2(x, y)), 16).translate(...at(0.35, 0.35)), M("bottleGlass", () => ({ color: "#5fa87a" })));
      bottle.name = "bottle"; bottle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.0405, 0.07, 16, 1, true).translate(T.x0 + 0.35, T.top + 0.09, T.z0 + 0.35), M("label", () => ({ map: labelTex() }))));
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.11, 16).translate(T.x0 + 0.52, T.top + 0.055, T.z0 + 0.42), M("glass", () => ({ color: "#cfe7f2" })));
      glass.name = "glass";
      for (let i = 0; i < 3; i++) glass.add(new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.025).rotateY(i).translate(T.x0 + 0.51 + 0.012 * i, T.top + 0.1 + 0.008 * (i % 2), T.z0 + 0.41 + 0.01 * i), M("ice", () => ({ color: "#f4fbff" }))));
      const blocks = new THREE.Group(); blocks.name = "blocks";
      const bx = new Batch(); bx.add(box(V(T.x0 + 0.55, T.top, T.z0 + 0.1), V(T.x0 + 0.8, T.top + 0.1, T.z0 + 0.28)), M("blockBox", () => ({ color: "#c9a060" })));
      for (let i = 0; i < 8; i++) { const c = ["#d9453c", "#2f6fb5", "#e9b949", "#3f8a4f"][i % 4]; bx.add(box(V(0, 0, 0), V(0.04, 0.04, 0.04)).translate(T.x0 + 0.57 + 0.05 * (i % 4), T.top + 0.1 + 0.04 * Math.floor(i / 4) * 0.5, T.z0 + 0.13 + 0.05 * Math.floor(i / 4)), M("block" + c, () => ({ color: c }))); }
      bx.build(blocks);
      items.add(bottle, glass, blocks);
    } else {
      const pan = new THREE.Group(); pan.name = "pancakes";
      const pb = new Batch(); pb.add(new THREE.CylinderGeometry(0.14, 0.12, 0.015, 24).translate(...at(0.45, 0.4)), M("plateW", () => ({ color: "#f4f0e6" })));
      for (let i = 0; i < 7; i++) pb.add(new THREE.CylinderGeometry(0.115, 0.115, 0.012, 24).translate(T.x0 + 0.45 + 0.004 * Math.sin(i * 2), T.top + 0.02 + i * 0.013, T.z0 + 0.4 + 0.004 * Math.cos(i * 3)), M("pancake" + (i % 2), () => ({ color: i % 2 ? "#d9a45c" : "#e8bc74" })));
      pb.add(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 14).translate(...at(0.75, 0.25)).translate(0, 0.04, 0), M("jam", () => ({ color: "#a8243a" })));
      pb.add(new THREE.CylinderGeometry(0.05, 0.04, 0.06, 14).translate(...at(0.2, 0.2)).translate(0, 0.03, 0), M("sugar", () => ({ color: "#f4f0e6" })));
      pb.build(pan); items.add(pan);
    }
    items.traverse((m) => { if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).castShadow = true; });
    g.add(items);
  }
  // ---- the door frame to the hall, and its pencil marks ----
  const D = DOOR, door = new THREE.Group(), drb = new Batch(); door.name = "doorFrame";
  for (const [za, zb, ya, yb] of [[D.z0 - 0.09, D.z0, 0, D.h + 0.09], [D.z1, D.z1 + 0.09, 0, D.h + 0.09], [D.z0 - 0.09, D.z1 + 0.09, D.h, D.h + 0.09]] as const) drb.add(box(V(x0, ya, za), V(x0 + 0.025, yb, zb)), white);
  drb.build(door); g.add(door);
  if (o.marks) {
    const list = o.marks === true ? DEFAULT_MARKS : o.marks, tex = marksTex(list);
    const marks = new THREE.Mesh(new THREE.PlaneGeometry(0.09, D.h).rotateY(Math.PI / 2).translate(MARKS_AT[0], D.h / 2, MARKS_AT[2]), M("marks" + tex.name, () => ({ map: tex, transparent: true, depthWrite: false })));
    marks.name = "marks"; g.add(marks);
  }
  // ---- the cooker against the right wall, its hood over it ----
  if (o.stove) {
    const st = new THREE.Group(), stb = new Batch(), P = STOVE; st.name = "stove";
    stb.add(box(V(P.x0, 0, P.z0), V(P.x1, P.top, P.z1)), M("stoveBody", () => ({ color: "#efeae0" })));
    stb.add(box(V(P.x0 - 0.005, 0.12, P.z0 + 0.06), V(P.x0, 0.7, P.z1 - 0.06)), M("ovenDoor", () => ({ color: "#2b2d34" })));
    for (const [dx, dz] of [[0.15, 0.15], [0.42, 0.15], [0.15, 0.42], [0.42, 0.42]]) stb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 20).translate(P.x0 + dx, P.top + 0.006, P.z0 + dz), M("ring", () => ({ color: "#3a3440" })));
    stb.add(box(V(P.x0 + 0.04, 1.6, P.z0 - 0.02), V(P.x1, 1.72, P.z1 + 0.02)), steel);
    stb.add(box(V(P.x0 + 0.2, 1.72, P.z0 + 0.15), V(P.x1, 2.5, P.z1 - 0.15)), steel);
    stb.build(st); g.add(st);
  }
  // ---- the clock on the right wall, the ceiling lamp ----
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32).rotateY(-Math.PI / 2).translate(x1 - 0.015, 1.95, 0.75), M("clock", () => ({ map: clockTex() })));
  clock.name = "clock"; g.add(clock);
  const cl = new THREE.Group(); cl.name = "ceilingLamp";
  cl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, h - LAMP[1] - 0.1, 6).translate(LAMP[0], (h + LAMP[1] + 0.1) / 2, LAMP[2]), M("wire", () => ({ color: "#3a3a3a" }))));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 24, 1, true).translate(LAMP[0], LAMP[1], LAMP[2]), M("lampShade", () => ({ color: "#d9553f", side: THREE.DoubleSide })));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8).translate(LAMP[0], LAMP[1] - 0.09, LAMP[2]), glowMat("bulb", "#fff4d6", [3.0, 2.4, 1.5]));
  glowing(g, bulb, "lamp"); shade.castShadow = false;
  cl.add(shade, bulb); g.add(cl);
  // a calendar and a child's drawing on the wall by the door
  b.add(quad(V(x0 + 0.012, 1.15, -0.35), V(x0 + 0.012, 1.15, -0.75), V(x0 + 0.012, 1.68, -0.75), V(x0 + 0.012, 1.68, -0.35)), M("calendar", () => ({ color: "#f4f0e6" })));
  b.add(quad(V(x0 + 0.014, 1.5, -0.38), V(x0 + 0.014, 1.5, -0.72), V(x0 + 0.014, 1.66, -0.72), V(x0 + 0.014, 1.66, -0.38)), M("calTop", () => ({ color: "#2f6fb5" })));
  b0.build(g, false, true);
  b.build(g);
  return g;
}

/** the kitchen's lamps for this frame (0 off .. 1 on): per kitchen, read by its emissive parts as they draw */
export function setEldhus(room: THREE.Object3D, s: Partial<Glow>) {
  room.userData.glow = { ...(room.userData.glow as Glow), ...s };
}
