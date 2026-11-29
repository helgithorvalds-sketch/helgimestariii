// Row 5's second shot: young Amma wakes at her bedroom window, the fire lighting her face. A small set off the island
// (geo.WIN): a yellow bárujárn wall facing east with an open white cross window, the casement swung out, a dark
// bedroom behind (wallpaper, a shelf, the bed's end), the eave and the red roof above. The eruption key comes from the
// east through story's keyFrom, so the fire lights the wall and her face; world.ts flickers it.
import * as THREE from "three";
import { Batch, kmat, box, quad, V } from "../../shared/kit/batch";
import { wallMat, roofMat, trimMat, concreteMat, WALLS, ROOFS } from "../../shared/kit/houses";
import { ctex } from "../../shared/look/paint";
import { bodyFront, Outfit } from "../../shared/look/toon";
import { AMMA_UNG, SEEDS } from "../../shared/cast/recurring";
import { card, lidAt, hh, Stage, CamInfo } from "../../shared/cast/cards";
import { WIN, WIN_AMMA } from "./geo";
import { fxGlow } from "../../shared/look/fx";
import { fxBomb, fxFountain, fxAshFlake } from "./fx";

/** the window hole in the wall (z across, y up; relative to WIN) */
const WZ = 0.62, WY0 = 1.0, WY1 = 2.15;
/** the casement swings out on its north jamb by this angle (rad) */
const CAS_ROT = 1.15;
/** a world point on the casement's pane: zl across it (0..2 WZ), yl up it (0..WY1 - WY0), n off the glass toward the
 *  street (and the lens) */
const onPane = (zl: number, yl: number, n: number): [number, number, number] => {
  const c = Math.cos(CAS_ROT), s = Math.sin(CAS_ROT);
  return [WIN[0] + 0.04 + zl * s + n * c, WIN[1] + WY0 + yl, WIN[2] - WZ + zl * c - n * s];
};
const nightWallpaperTex = () => ctex("k1:wallpaperNight", 256, 256, (g) => {
  g.fillStyle = "#7a6a8e"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(240,220,190,0.22)";
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { const o = (y / 64) % 2 ? 32 : 0; g.beginPath(); g.arc(x + o + 32, y + 32, 9, 0, 7); g.fill(); }
});

/** the window set, built once (hidden until a shot uses it) */
export const buildWindow = (root: THREE.Object3D) => {
  const g = new THREE.Group(), b = new Batch();
  g.position.set(...WIN);
  const W = wallMat(WALLS.yellow), T = trimMat("#f4f0e6"), R = roofMat(ROOFS.red), C = concreteMat();
  // the outer wall (x = 0, facing +x) with the hole; corrugations run up
  const wall = (z0: number, z1: number, y0: number, y1: number) => b.add(quad(V(0, y0, z1), V(0, y0, z0), V(0, y1, z0), V(0, y1, z1), (z1 - z0) / 2, (y1 - y0) / 2), W);
  wall(-4, -WZ, 0.5, 3.4); wall(WZ, 4, 0.5, 3.4); wall(-WZ, WZ, 0.5, WY0); wall(-WZ, WZ, WY1, 3.4);
  b.add(box(V(-0.3, -0.7, -4), V(0.08, 0.55, 4), 2), C); // plinth
  // the window: frame, mullion, sill, and the casement swung out on its north hinge
  for (const [z0, z1, y0, y1] of [[-WZ - 0.08, WZ + 0.08, WY0 - 0.08, WY0], [-WZ - 0.08, WZ + 0.08, WY1, WY1 + 0.08], [-WZ - 0.08, -WZ, WY0, WY1], [WZ, WZ + 0.08, WY0, WY1]] as const)
    b.add(box(V(-0.12, y0, z0), V(0.06, y1, z1)), T);
  b.add(box(V(-0.12, WY0 - 0.12, -WZ - 0.14), V(0.22, WY0 - 0.04, WZ + 0.14)), T);
  const cas = new THREE.Group(), cb = new Batch(), h = WY1 - WY0, w = 2 * WZ;
  for (const [z0, z1, y0, y1] of [[0, w, 0, 0.06], [0, w, h - 0.06, h], [0, 0.06, 0, h], [w - 0.06, w, 0, h], [w / 2 - 0.03, w / 2 + 0.03, 0, h], [0, w, h * 0.55 - 0.03, h * 0.55 + 0.03]] as const)
    cb.add(box(V(-0.03, y0, z0), V(0.03, y1, z1)), T);
  cb.add(quad(V(0, 0.06, w - 0.06), V(0, 0.06, 0.06), V(0, h - 0.06, 0.06), V(0, h - 0.06, w - 0.06)), kmat("k1:casGlass", () => ({ color: "#3c4775", transparent: true, opacity: 0.55 })));
  cb.build(cas);
  cas.position.set(0.04, WY0, -WZ); cas.rotation.y = CAS_ROT; // hinged at the north jamb, swung out (east)
  g.add(cas);
  // eave and roof edge above
  b.add(box(V(-0.2, 3.4, -4), V(0.25, 3.55, 4)), T);
  const roof = new THREE.Matrix4().makeTranslation(0.25, 3.9, 0).multiply(new THREE.Matrix4().makeRotationZ(-0.55));
  b.add(box(V(-1.6, -0.08, -4.3), V(0.55, 0.08, 4.3), 2).applyMatrix4(roof), R);
  // the bedroom behind: floor, back and side walls, a shelf with a lamp and a doll, the bed's end
  const paper = kmat("k1:wallpaperNight", () => ({ map: (() => { const t = nightWallpaperTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
  b.add(quad(V(-3, 0, 3), V(0, 0, 3), V(0, 0, -3), V(-3, 0, -3)), kmat("k1:bedFloor", () => ({ color: "#6b4a35" })));
  b.add(quad(V(-3, 0, 3), V(-3, 0, -3), V(-3, 3.4, -3), V(-3, 3.4, 3), 4, 2.6), paper);
  b.add(quad(V(-3, 0, -3), V(0, 0, -3), V(0, 3.4, -3), V(-3, 3.4, -3), 2.4, 2.6), paper);
  b.add(quad(V(0, 0, 3), V(-3, 0, 3), V(-3, 3.4, 3), V(0, 3.4, 3), 2.4, 2.6), paper);
  b.add(quad(V(-3, 3.4, -3), V(0, 3.4, -3), V(0, 3.4, 3), V(-3, 3.4, 3)), kmat("k1:bedCeil", () => ({ color: "#5a4a66" })));
  const wood = kmat("k1:bedWood", () => ({ color: "#8a5a3a" }));
  b.add(box(V(-2.95, 1.55, -1.6), V(-2.6, 1.6, 0.2)), wood);
  b.add(box(V(-2.9, 1.6, -1.4), V(-2.7, 1.9, -1.15)), kmat("k1:dollRed", () => ({ color: "#c8402f" })));
  b.add(box(V(-2.9, 1.6, -0.6), V(-2.66, 1.66, -0.1)), kmat("k1:books", () => ({ color: "#2f5d8f" })));
  b.add(box(V(-2.2, 0, 0.9), V(-0.9, 0.75, 2.9)), wood); // the bed's end
  b.add(box(V(-2.15, 0.75, 0.95), V(-0.95, 0.95, 2.85)), kmat("k1:quilt", () => ({ color: "#d9c27a" })));
  b.build(g);
  // the ground outside (gravel, frosted)
  const grd = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2).translate(12, -0.6, 0), kmat("k1:winGround", () => ({ color: "#55505a" })));
  grd.receiveShadow = true; g.add(grd);
  g.visible = false;
  root.add(g);
  return g;
};

/** young Amma just out of bed: pyjamas, braids, no húfa */
const AMMA_NOTT: Outfit = { ...AMMA_UNG, jacket: "#9fc6e6", anorak: false, noButtons: false, buttons: "#f4efe3", pants: "#9fc6e6", boots: "#f2d7c4", hat: "hair", hair: "#6e4328" };

/** Amma at the window (shock), sparks and ash drifting past outside, the fire's reflection in the open casement */
export const windowStage = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [x, y, z] = WIN_AMMA, lid = lidAt(f, 47);
  // her face is at WIN_AMMA: the standing teen card's eyes sit ~1.4 m above its soles
  out.places.push(card(cam, "amma-nott", { e: "shock", b: lid }, (p, light) => bodyFront(p, AMMA_NOTT, { mode: "stand", expr: "shock", seed: SEEDS.amma, light, blink: lid, look: 1, headTilt: -3 }), x, y - 1.29, z));
  // the fire's light, reflected in the casement's glass: small fountains in its two lower panes (clear of the mullion
  // and the transom), additive, just on the lens side of the pane
  for (let k = 0; k < 4; k++) {
    const ph = Math.round(((t * 2.3 + k * 0.31) % 1) * 3) / 3, [x, y, z] = onPane([0.22, 0.42, 0.82, 1.02][k], 0.2 + 0.06 * (k % 2), 0.02);
    out.fx.push({ key: `fount${ph}`, cw: 300, ch: 1000, draw: (p) => fxFountain(p, ph), x, y, z, w: 0.12, h: 0.36 - 0.08 * (k % 2), mode: "add", tint: [0.9, 0.45, 0.15], opacity: 0.8 });
  }
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: WIN[0] + 0.3, y: WIN[1] + 1.5, z: WIN[2], w: 3.2, h: 2.6, mode: "add", tint: [0.45, 0.2, 0.06], opacity: 0.55 });
  // sparks and ash flakes drifting down past the window
  for (let k = 0; k < 18; k++) {
    const u = (t * 0.22 + hh(k, 3)) % 1, spark = k % 3 === 0;
    const px = WIN[0] + 0.4 + 1.6 * hh(k, 4), py = WIN[1] + 3.2 - 3.4 * u, pz = WIN[2] - 1.3 + 2.8 * hh(k, 5) + 0.2 * Math.sin(t * 2 + k);
    if (spark) out.fx.push({ key: "bomb", cw: 96, ch: 96, draw: fxBomb, x: px, y: py, z: pz, w: 0.035, h: 0.035, tint: [2.6, 1.5, 0.8] });
    else out.fx.push({ key: `ashflake${k % 3}`, cw: 64, ch: 64, draw: (p) => fxAshFlake(p, k % 3), x: px, y: py, z: pz, w: 0.05, h: 0.04, rot: t * 2 + k });
  }
};
