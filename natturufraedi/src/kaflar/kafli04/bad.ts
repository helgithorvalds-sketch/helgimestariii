// Kafli 4's set `bad`: Sóley's bathroom today (rows 1, 11, 30). The shower corner, tiled to the ceiling, with its tray,
// a chrome riser and head, the duck curtain pulled back; the basin under a mirror (which mists as the steam spreads,
// row 30) and a warm light over it on the left wall, with the small window beside it, open onto the town (the steam
// drifts out of it); a towel rail with towels, a bath mat, a laundry basket, a plant, a rubber duck; mint tiles to
// shoulder height and warm white paint above, a ceiling lamp. In metres in the set's own frame (the floor at y = 0, the
// back wall at z = ROOM.z0, the open side toward +z). setBad sets its lamps and the mirror's mist per bathroom.
import * as THREE from "three";
import { Batch, box, quad, roundBox, V, rp, key, kmat } from "../../shared/kit/batch";
import { wallTileTex, floorTileTex, curtainTex, mirrorTex, mistTex } from "./paint";
import { paintTex, viewTex } from "../../shared/sets/eldhus-paint";
import type { V3 } from "./geo";

export const ROOM = { x0: -1.4, x1: 1.5, z0: -1.4, z1: 2.0, h: 2.45 };
/** the shower corner (back right), its tray's top */
export const SHOWER = { x0: 0.35, x1: 1.5, z0: -1.4, z1: -0.35, tray: 0.06 };
/** the shower head's face (the water starts here, falling a little toward the room) */
export const SHOWER_HEAD: V3 = [0.95, 2.02, -1.12];
/** the basin under the mirror on the left wall, the mirror (z range, y range), the light over it */
export const BASIN = { x: ROOM.x0 + 0.24, z: -0.7, top: 0.86 };
export const MIRROR = { z0: -1.05, z1: -0.35, y0: 1.12, y1: 1.82 };
/** the small window in the left wall (open onto the town) */
export const WIN = { z0: 0.25, z1: 0.95, y0: 1.38, y1: 2.06 };
/** where Sóley stands at the shower */
export const SOLEY_AT: V3 = [0.12, 0, -0.5];

const M = (n: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("04", "bad:" + n), make);
type Glow = { lamp: number; mist: number };

/** the bathroom as a Group (named parts: shower, curtain, basin, mirror, mist, window, view, towels, ceilingLamp) */
export function buildBad(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), b0 = new Batch(), { x0, x1, z0, z1, h } = ROOM, S = SHOWER;
  g.name = "bad"; g.userData.glow = { lamp: 1, mist: 0 } as Glow;
  // (the tiles a shade down: at #a9ddd0 / #8fb6dc the room's key put them at p95 luma 0.90-0.91, brighter than her face)
  const tile = M("tile", () => ({ map: rp(wallTileTex()), color: "#91c0b4" })), tileW = M("tileB", () => ({ map: rp(wallTileTex()), color: "#7a9cc0" }));
  const paint = M("paintRose", () => ({ map: rp(paintTex()), color: "#cf9a82" })), white = M("white", () => ({ color: "#e2e0da" })); // (the tray and basin a shade down with the tiles)
  const chrome = M("chrome", () => ({ color: "#e2e6ee" }));
  const TH = 1.3; // tiles to shoulder height, paint above
  // ---- floor, ceiling; walls: tiles below, paint above; the shower corner tiled to the ceiling ----
  b0.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), (x1 - x0) / 0.6, (z1 - z0) / 0.6), M("floor", () => ({ map: rp(floorTileTex()) })));
  b0.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1), 2, 2), M("ceiling", () => ({ color: "#f6f2ea" })));
  const wallBand = (a: THREE.Vector3, c: THREE.Vector3, y0: number, y1: number, m: THREE.Material) => { // a vertical band of wall from a to c (floor points)
    const L = a.distanceTo(c), uOff = (a.x + a.z) / 0.8;
    b0.add(quad(V(a.x, y0, a.z), V(c.x, y0, c.z), V(c.x, y1, c.z), V(a.x, y1, a.z), uOff + L / 0.8, y1 / 0.8, uOff, y0 / 0.8), m);
  };
  // back wall: tiled band left of the shower, the shower's full-height tiles
  wallBand(V(x0, 0, z0), V(S.x0, 0, z0), 0, TH, tile); wallBand(V(x0, 0, z0), V(S.x0, 0, z0), TH, h, paint);
  wallBand(V(S.x0, 0, z0), V(x1, 0, z0), 0, h, tileW);
  // right wall: the shower's tiles, then the room's band
  wallBand(V(x1, 0, z0), V(x1, 0, S.z1), 0, h, tileW); wallBand(V(x1, 0, S.z1), V(x1, 0, z1), 0, TH, tile); wallBand(V(x1, 0, S.z1), V(x1, 0, z1), TH, h, paint);
  // left wall, round the window's hole
  const W = WIN, lw = (za: number, zb: number, y0: number, y1: number) => { wallBand(V(x0, 0, zb), V(x0, 0, za), Math.max(y0, 0), Math.min(y1, TH), tile); if (y1 > TH) wallBand(V(x0, 0, zb), V(x0, 0, za), Math.max(y0, TH), y1, paint); };
  lw(z0, W.z0, 0, h); lw(W.z1, z1, 0, h); lw(W.z0, W.z1, 0, W.y0); lw(W.z0, W.z1, W.y1, h);
  // a slim white trim along the tiles' top edge
  b0.add(box(V(x0, TH, z0), V(S.x0, TH + 0.025, z0 + 0.015)), white); b0.add(box(V(x0, TH, z0), V(x0 + 0.015, TH + 0.025, z1)), white); b0.add(box(V(x1 - 0.015, TH, S.z1), V(x1, TH + 0.025, z1)), white);
  // ---- the shower: tray, riser and head, the curtain on its rod pulled back ----
  const sh = new THREE.Group(), sb = new Batch(); sh.name = "shower";
  sb.add(box(V(S.x0, 0, S.z0), V(S.x1, S.tray, S.z1)), white);
  sb.add(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 14).translate((S.x0 + S.x1) / 2, S.tray + 0.002, (S.z0 + S.z1) / 2), M("drain", () => ({ color: "#3a3440" })));
  const [hx, hy, hz] = SHOWER_HEAD;
  sb.add(new THREE.CylinderGeometry(0.013, 0.013, 1.1, 8).translate(hx, 1.45, z0 + 0.05), chrome);
  sb.add(new THREE.CylinderGeometry(0.012, 0.012, hz - z0 - 0.04, 8).rotateX(Math.PI / 2).translate(hx, hy + 0.06, (z0 + 0.05 + hz) / 2), chrome);
  sb.add(new THREE.CylinderGeometry(0.075, 0.05, 0.06, 20).translate(hx, hy + 0.02, hz), chrome);
  sb.add(roundBox(0.12, 0.08, 0.05, 0.02, 3).translate(hx, 1.1, z0 + 0.06), chrome);           // the mixer
  sb.add(roundBox(0.03, 0.03, 0.09, 0.01, 2).rotateX(-0.6).translate(hx + 0.08, 1.12, z0 + 0.11), M("lever", () => ({ color: "#d9453c" })));
  sb.add(new THREE.CylinderGeometry(0.008, 0.008, S.x1 - S.x0, 6).rotateZ(Math.PI / 2).translate((S.x0 + S.x1) / 2, 2.12, S.z1), chrome);
  sb.build(sh); sh.traverse((m) => ((m as THREE.Mesh).castShadow = true)); g.add(sh);
  const cur = (() => { // the curtain bunched at the shower's outer end, folds along it
    const n = 18, pos: number[] = [], uv: number[] = [], idx: number[] = [], xa = S.x1 - 0.3, xb = S.x1 - 0.01;
    for (let i = 0; i <= n; i++) for (const [y, v] of [[0.32, 0], [2.11, 1]] as const) { const u = i / n; pos.push(xa + (xb - xa) * u, y, S.z1 + 0.06 * Math.sin(u * Math.PI * 7) + 0.02); uv.push(u * 1.6, v * 3); }
    for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, M("curtain", () => ({ map: rp(curtainTex()), side: THREE.DoubleSide }))); m.name = "curtain"; m.castShadow = true; m.receiveShadow = true; return m;
  })();
  g.add(cur);
  // ---- the basin, the mirror and its light, the window ----
  const B = BASIN, basin = new THREE.Group(), bb = new Batch(); basin.name = "basin";
  bb.add(roundBox(0.46, 0.14, 0.56, 0.05, 6).translate(B.x, B.top - 0.07, B.z), white);
  bb.add(box(V(x0, 0.05, B.z - 0.25), V(x0 + 0.38, B.top - 0.14, B.z + 0.25)), M("vanity", () => ({ color: "#e9b949" })));
  bb.add(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8).translate(x0 + 0.06, B.top + 0.08, B.z), chrome);
  bb.add(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8).rotateZ(Math.PI / 2).translate(x0 + 0.12, B.top + 0.15, B.z), chrome);
  bb.add(new THREE.SphereGeometry(0.05, 12, 8).scale(1, 0.8, 1.2).translate(B.x + 0.02, B.top + 0.04, B.z + 0.2), M("duck", () => ({ color: "#f2c230" })));
  bb.add(new THREE.SphereGeometry(0.03, 10, 8).translate(B.x + 0.02, B.top + 0.1, B.z + 0.23), M("duck", () => ({ color: "#f2c230" })));
  bb.add(new THREE.CylinderGeometry(0.03, 0.026, 0.1, 12).translate(B.x - 0.1, B.top + 0.05, B.z - 0.22), M("cup", () => ({ color: "#3f78b8" })));
  for (const [dz, c] of [[-0.01, "#d9453c"], [0.015, "#3f8a4f"]] as const) bb.add(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 6).rotateZ(0.15).translate(B.x - 0.1, B.top + 0.13, B.z - 0.22 + dz), M("brush" + c, () => ({ color: c })));
  bb.build(basin); g.add(basin);
  const Mr = MIRROR;
  const mirror = new THREE.Mesh(quad(V(x0 + 0.02, Mr.y0, Mr.z1), V(x0 + 0.02, Mr.y0, Mr.z0), V(x0 + 0.02, Mr.y1, Mr.z0), V(x0 + 0.02, Mr.y1, Mr.z1)), M("mirror2", () => ({ map: mirrorTex() })));
  mirror.name = "mirror"; g.add(mirror);
  b.add(box(V(x0, Mr.y0 - 0.03, Mr.z0 - 0.03), V(x0 + 0.018, Mr.y1 + 0.03, Mr.z1 + 0.03)), M("mirrorFrame", () => ({ color: "#3a3440" })));
  const mist = new THREE.Mesh(quad(V(x0 + 0.024, Mr.y0, Mr.z1), V(x0 + 0.024, Mr.y0, Mr.z0), V(x0 + 0.024, Mr.y1, Mr.z0), V(x0 + 0.024, Mr.y1, Mr.z1)),
    new THREE.MeshLambertMaterial({ map: mistTex(), transparent: true, opacity: 0, depthWrite: false }));
  mist.name = "mist"; mist.onBeforeRender = () => { (mist.material as THREE.MeshLambertMaterial).opacity = (g.userData.glow as Glow).mist; }; g.add(mist);
  const lamp = new THREE.Mesh(roundBox(0.06, 0.06, 0.52, 0.02, 3).translate(x0 + 0.05, Mr.y1 + 0.1, (Mr.z0 + Mr.z1) / 2), M("glow-bar", () => ({ color: "#fff2d6", emissive: new THREE.Color(2.6, 2.0, 1.2), emissiveIntensity: 0 })));
  lamp.onBeforeRender = () => { (lamp.material as THREE.MeshLambertMaterial).emissiveIntensity = (g.userData.glow as Glow).lamp; }; g.add(lamp);
  const win = new THREE.Group(), wb = new Batch(); win.name = "window";
  for (const [za, zb, ya, yb] of [[W.z0 - 0.05, W.z1 + 0.05, W.y0 - 0.05, W.y0], [W.z0 - 0.05, W.z1 + 0.05, W.y1, W.y1 + 0.05], [W.z0 - 0.05, W.z0, W.y0, W.y1], [W.z1, W.z1 + 0.05, W.y0, W.y1]] as const) wb.add(box(V(x0 - 0.06, ya, za), V(x0 + 0.02, yb, zb)), white);
  wb.add(box(V(x0, W.y0 - 0.05, W.z0 - 0.08), V(x0 + 0.14, W.y0 - 0.02, W.z1 + 0.08)), white);
  // the casement, hung from its top and pushed open outward
  const sash = new THREE.Matrix4().makeTranslation(x0 - 0.08, W.y1, (W.z0 + W.z1) / 2).multiply(new THREE.Matrix4().makeRotationZ(-0.5));
  wb.add(box(V(-0.025, -(W.y1 - W.y0), -(W.z1 - W.z0) / 2), V(0.0, 0, (W.z1 - W.z0) / 2)).applyMatrix4(sash), M("glassPane", () => ({ color: "#b8d4e6" })));
  wb.add(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 12).translate(x0 + 0.08, W.y0 + 0.02, W.z1 - 0.1), M("pot", () => ({ color: "#c86a3e" })));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + o.seed; wb.add(new THREE.SphereGeometry(0.04, 8, 6).scale(1, 0.5, 2).rotateX(-0.7).rotateY(a).translate(x0 + 0.08 + 0.03 * Math.sin(a), W.y0 + 0.11, W.z1 - 0.1 + 0.03 * Math.cos(a)), M("leaf", () => ({ color: "#4f8a4a" }))); }
  wb.build(win);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.7).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: viewTex("vetur"), fog: false, color: new THREE.Color(0.8, 0.8, 0.8) })); // (the winter day outside a step down, under the faces)
  view.name = "view"; view.position.set(x0 - 1.3, (W.y0 + W.y1) / 2 + 0.2, (W.z0 + W.z1) / 2); win.add(view); g.add(win);
  // ---- the towel rail and towels on the back wall, the bath mat, the laundry basket ----
  const tw = new THREE.Group(), tb = new Batch(); tw.name = "towels";
  tb.add(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8).rotateZ(Math.PI / 2).translate(-0.3, 1.45, z0 + 0.08), chrome);
  for (const [x, c, w2] of [[-0.48, "#e8743a", 0.26], [-0.14, "#e9b949", 0.3]] as const) tb.add(roundBox(w2, 0.6, 0.05, 0.02, 3).translate(x, 1.17, z0 + 0.1), M("towel" + c, () => ({ color: c })));
  tb.add(roundBox(0.7, 0.02, 0.45, 0.01, 2).translate(0.35, 0.011, -0.05), M("mat", () => ({ color: "#3f78b8" })));
  tb.add(new THREE.CylinderGeometry(0.2, 0.17, 0.5, 18).translate(x1 - 0.3, 0.25, 1.4), M("basket", () => ({ color: "#d8c79a" })));
  tb.build(tw); g.add(tw);
  // ---- the ceiling lamp: a round glass dome, warm ----
  const cl = new THREE.Group(); cl.name = "ceilingLamp";
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI).translate(0.05, h, 0.3), M("glow-dome", () => ({ color: "#fff4dc", emissive: new THREE.Color(2.2, 1.8, 1.2), emissiveIntensity: 0 })));
  dome.onBeforeRender = () => { (dome.material as THREE.MeshLambertMaterial).emissiveIntensity = (g.userData.glow as Glow).lamp; };
  dome.castShadow = false; cl.add(dome); g.add(cl);
  b0.build(g, false, true);
  b.build(g);
  return g;
}

/** the bathroom's lamps (0..1) and its mirror's mist (0 clear .. 1 misted) for this frame, per bathroom */
export function setBad(room: THREE.Object3D, s: Partial<Glow>) {
  room.userData.glow = { ...(room.userData.glow as Glow), ...s };
}
