// Kafli 4's set `skoli`: a classroom in the new Austurbæjarskóli on 9 November 1930, the day the hot water came (row
// 6). Tall windows down the left wall with cast-iron column radiators under them (the kids put their palms on the
// middle one), the blackboard, the teacher's desk and a wall map of Iceland on the front wall, rows of wooden double
// desks with their benches, coats and caps on hooks at the back, green wainscot below cream walls, oiled floorboards
// and two globe lamps. Through the windows: Reykjavík's roofs, the bay and Esja under snow. In metres in the set's own
// frame (the floor at y = 0, the window wall at x = ROOM.x0).
import * as THREE from "three";
import { Batch, box, quad, roundBox, V, rp, key, kmat } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { boardTex, mapTex, wainscotTex, boardsTex } from "./paint";
import { paintTex } from "../../shared/sets/eldhus-paint";
import type { V3 } from "./geo";

export const ROOM = { x0: -3.6, x1: 3.6, z0: -3.2, z1: 3.8, h: 3.4 };
/** the windows' middles (z) down the left wall, their width, sill and head */
export const WINDOWS = { z: [-1.9, 0.3, 2.5], w: 1.3, y0: 0.98, y1: 2.95 };
/** the hot radiator before the middle window, standing a little out from the wall on its feet (its pipes along the
 *  floor to the wall): its face toward the room (x), its length (z0..z1), its top; the others sit under their windows */
export const RADIATOR = { x: ROOM.x0 + 0.95, z0: WINDOWS.z[1] - 0.66, z1: WINDOWS.z[1] + 0.66, y0: 0.14, top: 0.8 };
const WALL_RAD = ROOM.x0 + 0.24;
/** where the three kids stand, between the radiator and the window, facing the room (card feet) */
//  (close behind it, so their palms reach its top)
export const KIDS_AT: V3[] = [[ROOM.x0 + 0.62, 0, WINDOWS.z[1] - 0.42], [ROOM.x0 + 0.66, 0, WINDOWS.z[1] + 0.02], [ROOM.x0 + 0.62, 0, WINDOWS.z[1] + 0.45]];

const M = (n: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("04", "skoli:" + n), make);
/** Reykjavík through the classroom's window in November 1930 (1024 x 768): grey and red roofs and chimneys going down
 *  to the bay, Esja white across it under a pale sky */
const viewTex = () => ctex(key("04", "skoliView"), 1024, 768, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, "#8fa8c8"); sky.addColorStop(1, "#dfe4e8"); g.fillStyle = sky; g.fillRect(0, 0, 1024, 768);
  g.fillStyle = "#eef1f4"; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= 1024; x += 24) g.lineTo(x, 250 - 60 * Math.sin(x / 300 + 1) - 20 * Math.sin(x / 70)); g.lineTo(1024, 380); g.lineTo(0, 380); g.fill();
  g.fillStyle = "#b9c4d0"; g.beginPath(); g.moveTo(0, 360); for (let x = 0; x <= 1024; x += 24) g.lineTo(x, 330 - 14 * Math.sin(x / 120)); g.lineTo(1024, 380); g.lineTo(0, 380); g.fill();
  g.fillStyle = "#6f8aa2"; g.fillRect(0, 372, 1024, 60);
  for (let i = 0; i < 30; i++) {
    const x = (i * 83 + 30 * r()) % 1080 - 40, y = 430 + (i % 4) * 60 + 20 * r(), w = 80 + 50 * r();
    g.fillStyle = ["#d8d0c0", "#9a958e", "#c94a2c", "#e6e0d2", "#7a7670"][i % 5]; g.fillRect(x, y, w, 120);
    g.fillStyle = ["#b33a2e", "#5a5458", "#3f4a4e"][i % 3]; g.beginPath(); g.moveTo(x - 8, y + 4); g.lineTo(x + w / 2, y - 30); g.lineTo(x + w + 8, y + 4); g.closePath(); g.fill();
    g.fillStyle = "#4a4448"; g.fillRect(x + w * 0.7, y - 40, 12, 26);
    g.fillStyle = "#33304a"; g.fillRect(x + 14, y + 26, 14, 18); g.fillRect(x + w - 30, y + 26, 14, 18);
  }
});

/** the classroom as a Group (named parts: windows, view, radiator, radiators, blackboard, map, desks, lamps) */
export function buildSkoli(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), b0 = new Batch(), { x0, x1, z0, z1, h } = ROOM, W = WINDOWS, WH = 1.15;
  g.name = "skoli";
  const plaster = M("plaster", () => ({ map: rp(paintTex()), color: "#efe2c4" })), wains = M("wainscot", () => ({ map: rp(wainscotTex()), color: "#7f9a86" }));
  const white = M("white", () => ({ color: "#f2ede2" })), oak = M("oak", () => ({ color: "#8a5a36" })), oakL = M("oakL", () => ({ color: "#b07a4a" }));
  // ---- floor, ceiling, walls (green wainscot below WH, cream above; the left wall round the windows) ----
  b0.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), (x1 - x0) / 2, (z1 - z0) / 2), M("floor", () => ({ map: rp(boardsTex()) })));
  b0.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1), 3, 3), M("ceiling", () => ({ color: "#f4eee0" })));
  const band = (a: THREE.Vector3, c: THREE.Vector3, y0: number, y1: number) => {
    if (y1 <= y0) return;
    const L = a.distanceTo(c), u0 = (a.x + a.z) / 1.6;
    if (y0 < WH) b0.add(quad(V(a.x, y0, a.z), V(c.x, y0, c.z), V(c.x, Math.min(WH, y1), c.z), V(a.x, Math.min(WH, y1), a.z), (L + a.x + a.z), Math.min(WH, y1), a.x + a.z, y0), wains);
    if (y1 > WH) b0.add(quad(V(a.x, Math.max(WH, y0), a.z), V(c.x, Math.max(WH, y0), c.z), V(c.x, y1, c.z), V(a.x, y1, a.z), u0 + L / 1.6, y1 / 1.6, u0, Math.max(WH, y0) / 1.6), plaster);
  };
  band(V(x0, 0, z0), V(x1, 0, z0), 0, h); band(V(x1, 0, z0), V(x1, 0, z1), 0, h); band(V(x1, 0, z1), V(x0, 0, z1), 0, h);
  let zc = z0;
  for (const wz of W.z) { band(V(x0, 0, wz - W.w / 2), V(x0, 0, zc), 0, h); band(V(x0, 0, wz + W.w / 2), V(x0, 0, wz - W.w / 2), 0, W.y0); band(V(x0, 0, wz + W.w / 2), V(x0, 0, wz - W.w / 2), W.y1, h); zc = wz + W.w / 2; }
  band(V(x0, 0, z1), V(x0, 0, zc), 0, h);
  b0.add(box(V(x0, WH, z0), V(x1, WH + 0.04, z0 + 0.03)), oak); b0.add(box(V(x1 - 0.03, WH, z0), V(x1, WH + 0.04, z1)), oak); b0.add(box(V(x0, WH, z0), V(x0 + 0.03, WH + 0.04, z1)), oak);
  // ---- the windows: white frames with glazing bars, deep reveals, the view; a radiator under each ----
  const wins = new THREE.Group(), wb = new Batch(); wins.name = "windows";
  for (const wz of W.z) {
    const a = wz - W.w / 2, c = wz + W.w / 2;
    for (const [za, zb, ya, yb] of [[a - 0.06, c + 0.06, W.y0 - 0.06, W.y0], [a - 0.06, c + 0.06, W.y1, W.y1 + 0.06], [a - 0.06, a, W.y0, W.y1], [c, c + 0.06, W.y0, W.y1], [wz - 0.025, wz + 0.025, W.y0, W.y1]] as const) wb.add(box(V(x0 - 0.1, ya, za), V(x0 + 0.02, yb, zb)), white);
    for (const t of [0.33, 0.66]) wb.add(box(V(x0 - 0.1, W.y0 + (W.y1 - W.y0) * t - 0.02, a), V(x0 + 0.01, W.y0 + (W.y1 - W.y0) * t + 0.02, c)), white);
    wb.add(box(V(x0, W.y0 - 0.06, a - 0.1), V(x0 + 0.22, W.y0 - 0.02, c + 0.1)), white);
    wb.add(quad(V(x0 - 0.3, W.y0, a), V(x0, W.y0, a), V(x0, W.y1, a), V(x0 - 0.3, W.y1, a)), plaster);
    wb.add(quad(V(x0, W.y0, c), V(x0 - 0.3, W.y0, c), V(x0 - 0.3, W.y1, c), V(x0, W.y1, c)), plaster);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: viewTex(), fog: false }));
    v.name = "view"; v.position.set(x0 - 2.2, (W.y0 + W.y1) / 2 + 0.3, wz); wins.add(v);
  }
  wb.build(wins); g.add(wins);
  // cast iron: the cold ones pale grey; the hot one a warm mid-dark bronze-grey with heat glowing in the metal
  const ironCold = M("iron", () => ({ color: "#d8d2c4" })), ironD = M("ironD", () => ({ color: "#8f8a80" }));
  const ironHot = M("ironHot", () => ({ color: "#9a8678", emissive: new THREE.Color(0.62, 0.2, 0.05), emissiveIntensity: 0.55 }));
  const radiator = (wz: number, name: string, fx: number) => { // cast-iron columns on two feet, a valve and its pipe
    const grp = new THREE.Group(), rb = new Batch(), R = { ...RADIATOR, x: fx }, len = R.z1 - R.z0, iron = name === "radiator" ? ironHot : ironCold; grp.name = name;
    // (fewer, thinner columns with a dark core behind them: the gaps read as depth, not as a picket fence)
    for (let z = -len / 2; z < len / 2 - 0.02; z += 0.078) rb.add(roundBox(0.16, R.top - R.y0, 0.04, 0.018, 3).translate(R.x - 0.08, (R.top + R.y0) / 2, wz + z + 0.039), iron);
    rb.add(box(V(R.x - 0.13, R.y0 + 0.05, wz - len / 2), V(R.x - 0.11, R.top - 0.06, wz + len / 2)), M("ironCore", () => ({ color: "#3e3834" })));
    rb.add(box(V(R.x - 0.15, R.y0 + 0.04, wz - len / 2), V(R.x - 0.01, R.y0 + 0.09, wz + len / 2)), ironD);
    rb.add(box(V(R.x - 0.15, R.top - 0.1, wz - len / 2), V(R.x - 0.01, R.top - 0.05, wz + len / 2)), ironD);
    rb.add(new THREE.CylinderGeometry(0.02, 0.02, R.y0 + 0.2, 8).translate(R.x - 0.08, (R.y0 + 0.2) / 2, wz - len / 2 - 0.08), ironD);
    rb.add(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 10).rotateZ(Math.PI / 2).translate(R.x - 0.03, R.y0 + 0.24, wz - len / 2 - 0.08), M("valve", () => ({ color: "#b8402e" })));
    if (fx > WALL_RAD + 0.1) rb.add(new THREE.CylinderGeometry(0.02, 0.02, fx - ROOM.x0, 8).rotateZ(Math.PI / 2).translate((fx + ROOM.x0) / 2 - 0.08, 0.05, wz - len / 2 - 0.08), ironD); // its pipe to the wall
    rb.build(grp); grp.traverse((m) => ((m as THREE.Mesh).castShadow = true)); return grp;
  };
  g.add(radiator(W.z[1], "radiator", RADIATOR.x));
  const others = new THREE.Group(); others.name = "radiators"; others.add(radiator(W.z[0], "radiator0", WALL_RAD), radiator(W.z[2], "radiator2", WALL_RAD)); g.add(others);
  // ---- the front wall: the blackboard on its ledge, the teacher's desk, the map of Iceland ----
  const board = new THREE.Mesh(quad(V(-1.7, 1.0, z0 + 0.03), V(1.7, 1.0, z0 + 0.03), V(1.7, 2.3, z0 + 0.03), V(-1.7, 2.3, z0 + 0.03)), M("board", () => ({ map: boardTex() })));
  board.name = "blackboard"; g.add(board);
  b.add(box(V(-1.78, 0.93, z0), V(1.78, 2.37, z0 + 0.025)), oak); b.add(box(V(-1.75, 0.96, z0), V(1.75, 1.0, z0 + 0.1)), oak);
  const map = new THREE.Mesh(quad(V(2.0, 1.3, z0 + 0.02), V(3.2, 1.3, z0 + 0.02), V(3.2, 2.2, z0 + 0.02), V(2.0, 2.2, z0 + 0.02)), M("map", () => ({ map: mapTex() })));
  map.name = "map"; g.add(map);
  b.add(box(V(-0.7, 0, z0 + 0.6), V(0.7, 0.78, z0 + 1.3)), oak); b.add(box(V(-0.75, 0.78, z0 + 0.56), V(0.75, 0.82, z0 + 1.34)), oakL);
  b.add(box(V(0.2, 0.82, z0 + 0.8), V(0.5, 0.9, z0 + 1.0)), M("books", () => ({ color: "#2f5d3a" })));
  // ---- the desks: double desks with sloping lids and their benches, in rows facing the board ----
  const desks = new THREE.Group(), db = new Batch(); desks.name = "desks";
  for (const dx of [-1.3, 0.5, 2.3]) for (const dz of [-0.8, 0.5, 1.8, 3.1]) {
    const lid = new THREE.Matrix4().makeTranslation(dx, 0.74, dz - 0.18).multiply(new THREE.Matrix4().makeRotationX(0.18));
    db.add(box(V(-0.6, -0.025, -0.22), V(0.6, 0.025, 0.22)).applyMatrix4(lid), oakL);
    db.add(box(V(dx - 0.6, 0.3, dz - 0.38), V(dx + 0.6, 0.7, dz - 0.34)), oak);
    for (const s of [-1, 1]) db.add(box(V(dx + s * 0.58 - 0.03, 0, dz - 0.42), V(dx + s * 0.58 + 0.03, 0.72, dz + 0.3)), oak);
    db.add(box(V(dx - 0.6, 0.42, dz + 0.12), V(dx + 0.6, 0.46, dz + 0.36)), oakL);
    db.add(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 8).translate(dx - 0.3, 0.78, dz - 0.32), M("ink", () => ({ color: "#2a2c3a" })));
  }
  db.build(desks); g.add(desks);
  // ---- the back wall: a row of hooks with caps and coats ----
  b.add(box(V(-3.0, 1.62, z1 - 0.05), V(3.0, 1.7, z1)), oak);
  for (let i = 0; i < 9; i++) {
    const x = -2.8 + i * 0.7, c = ["#3a3f4a", "#5a4636", "#2f4470", "#6a3a32"][i % 4];
    b.add(roundBox(0.32, 0.7, 0.12, 0.05, 3).translate(x, 1.28, z1 - 0.08), M("coat" + c, () => ({ color: c })));
    if (i % 2) b.add(new THREE.SphereGeometry(0.11, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 1.66, z1 - 0.1), M("cap", () => ({ color: "#4a4448" })));
  }
  // ---- two globe lamps on rods (lit: a grey November morning) ----
  const lamps = new THREE.Group(); lamps.name = "lamps";
  for (const [lx, lz] of [[-0.4, -1.0], [-0.4, 1.8]]) {
    lamps.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6).translate(lx, h - 0.45, lz), M("rod", () => ({ color: "#3a3440" }))));
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12).translate(lx, h - 0.98, lz), M("globe", () => ({ color: "#fff4dc", emissive: new THREE.Color(2.2, 1.7, 1.0), emissiveIntensity: 1 })));
    gl.castShadow = false; lamps.add(gl);
  }
  g.add(lamps);
  void o;
  b0.build(g, false, true);
  b.build(g);
  return g;
}
