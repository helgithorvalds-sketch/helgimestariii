// Shared set `stofa`: Amma's living room on Heimaey today (moved from Kafli 1's build.ts on its first reuse, Kafli 7).
// Built from an option object, never edited for a later chapter: the painted view through its window (the pilot's
// summer day, or the town at night with its street and harbour lights) and the opt-in cardboard box in a calm, dark
// spot by the left wall (Kafli 7). Every room has its wallpaper and wainscot, the plank
// floor and the rug, the mustard sofa, the coffee table, Amma's teal wool armchair front and centre, the floor lamp,
// the bookshelf, the red pendant lamp, the family photos and the painted Heimaey through its window. In metres in the
// set's own frame: the floor at y = 0, the back wall (and its window) at z = STOFA_ROOM.z0, the open side toward +z;
// a chapter places the group (Kafli 1 far off the island, at its STOFA).
// Materials and textures keep the pilot's own cache keys ("k1:..."), so its textures (a canvas texture is seeded by its
// key) and so its pixels stay byte-identical; the opt-in parts use "set:stofa:..." (and the kit's box, "kit:kassi...").
import * as THREE from "three";
import { Batch, kmat, box, quad, V, rp } from "../kit/batch";
import { ctex } from "../look/paint";
import { Pen } from "../look/toon";
import { fxWindowView, fxWindowViewNott } from "./stofa-paint";
import { pappakassi } from "../kit/kassi";
import { STOFA_ROOM, STOFA_SPOTS } from "./stofa-geo";

export type StofaOpts = {
  /** the painted view through the window: the pilot's summer day ("dag", the default), or Heimaey at night ("nott",
   *  Kafli 7): the dark harbour and Heimaklettur under the moon, the town's windows, street lamps and quay lights */
  view?: "dag" | "nott";
  /** opt-in (Kafli 7): a closed cardboard box with small air holes on the floor by the left wall, in a calm, dark spot
   *  away from the lamps and the window (STOFA_SPOTS.box); group "box" */
  box?: boolean;
};
export { STOFA_ROOM, STOFA_WINDOW, STOFA_SPOTS, type V3 } from "./stofa-geo";

// ---------------- painted textures (the pilot's keys) ----------------
const wallpaperTex = () => ctex("k1:wallpaper", 256, 256, (g) => {
  g.fillStyle = "#ead9b8"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(196,120,80,0.28)";
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) {
    const ox = (y / 64) % 2 ? 32 : 0;
    g.beginPath(); g.ellipse(x + ox + 32, y + 32, 9, 15, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + ox + 32, y + 32, 15, 9, 0, 0, 7); g.fill();
  }
});
const plankTex = () => ctex("k1:planks", 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) {
    const c = 150 + r() * 30; g.fillStyle = `rgb(${c},${c * 0.68},${c * 0.45})`; g.fillRect(0, i * 64, 512, 64);
    g.fillStyle = "rgba(60,30,20,0.35)"; g.fillRect(0, i * 64, 512, 3); g.fillRect(((i * 197) % 400) + 50, i * 64, 3, 64);
    for (let k = 0; k < 6; k++) { g.strokeStyle = "rgba(90,50,30,0.18)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, i * 64 + 10 + k * 9); g.bezierCurveTo(170, i * 64 + 6 + k * 9, 340, i * 64 + 16 + k * 9, 512, i * 64 + 10 + k * 9); g.stroke(); }
  }
});
const rugTex = () => ctex("k1:rug", 512, 320, (g) => {
  g.fillStyle = "#9c3a33"; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = "#efe2c6"; g.lineWidth = 10; g.strokeRect(22, 22, 468, 276);
  g.fillStyle = "#2f4470"; g.fillRect(44, 44, 424, 232);
  g.fillStyle = "#efe2c6";
  for (let x = 74; x < 460; x += 52) for (const y of [92, 160, 228]) { g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 14, y); g.lineTo(x, y + 18); g.lineTo(x - 14, y); g.closePath(); g.fill(); }
});
const framePic = (key: string, draw: (g: CanvasRenderingContext2D) => void) => ctex(key, 160, 200, (g) => {
  g.fillStyle = "#6b4a35"; g.fillRect(0, 0, 160, 200); g.fillStyle = "#f1e6cc"; g.fillRect(12, 12, 136, 176); draw(g);
});
/** upholstery wool (128 x 128, seamless): a fine twill and flecks of lighter and darker yarn over `base` */
const woolTex = (base: string) => ctex("k1:wool" + base, 128, 128, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.lineWidth = 2; g.strokeStyle = "rgba(0,0,0,0.09)";
  for (let i = -128; i < 128; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); }
  for (let k = 0; k < 260; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * 126, r() * 126, 2, 2); }
});

/** the room as a Group at the set's origin (named parts: "view", the painted Heimaey through the window; "box" when
 *  asked for) */
export const buildStofa = (opts: StofaOpts = {}) => {
  const g = new THREE.Group(), b = new Batch();
  const wall = kmat("k1:wallpaper", () => ({ map: rp(wallpaperTex()) })), wood = kmat("k1:wainscot", () => ({ color: "#a8703f" }));
  const floor = kmat("k1:planks", () => ({ map: rp(plankTex()) })), white = kmat("k1:sill", () => ({ color: "#f4f0e6" }));
  const { x0: W0, x1: W1, z0: Z0, h: H } = STOFA_ROOM;
  b.add(quad(V(W0, 0, 9), V(W1, 0, 9), V(W1, 0, Z0), V(W0, 0, Z0), 3.6, 5.8), floor);
  // back wall with a window hole (x 0.9..2.5, y 1.0..2.3), left wall, wainscot and skirting
  const back = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x0, y0, Z0), V(x1, y0, Z0), V(x1, y1, Z0), V(x0, y1, Z0), (x1 - x0) / 1.2, (y1 - y0) / 1.2, x0 / 1.2, y0 / 1.2), wall);
  back(W0, 0.9, 1.0, H); back(2.5, W1, 1.0, H); back(0.9, 2.5, 2.3, H); back(W0, W1, 0.95, 1.0);
  b.add(box(V(W0, 0, Z0 - 0.2), V(W1, 0.95, Z0 + 0.04)), wood);
  b.add(box(V(W0, 0.92, Z0), V(W1, 1.0, Z0 + 0.07)), white);
  b.add(quad(V(W0, 0, 3), V(W0, 0, Z0), V(W0, H, Z0), V(W0, H, 3), 4.6, 2.4), wall);
  b.add(box(V(W0 - 0.2, 0, Z0), V(W0 + 0.04, 0.95, 3)), wood);
  b.add(box(V(W0 - 0.1, 2.9, Z0 - 0.3), V(W1, 3.02, Z0 + 0.08)), white); // picture rail / cornice
  b.add(quad(V(W0, 3.02, Z0 + 0.01), V(W1, 3.02, Z0 + 0.01), V(W1, H, Z0 + 0.01), V(W0, H, Z0 + 0.01)), kmat("k1:upperwall", () => ({ color: "#f1e6cf" })));
  // window frame + sill + cross bars; the painted view behind it
  for (const [x0, y0, x1, y1] of [[0.82, 0.96, 2.58, 1.06], [0.82, 2.24, 2.58, 2.34], [0.82, 0.96, 0.92, 2.34], [2.48, 0.96, 2.58, 2.34], [1.66, 1.0, 1.74, 2.3], [0.9, 1.62, 2.5, 1.68]] as const)
    b.add(box(V(x0, y0, Z0 - 0.06), V(x1, y1, Z0 + 0.06)), white);
  b.add(box(V(0.75, 0.94, Z0), V(2.65, 1.0, Z0 + 0.24)), white);
  // sofa (mustard wool), coffee table, rug, floor lamp, bookshelf, side table
  const sofa = kmat("k1:sofa", () => ({ color: "#c9962f" })), sofaD = kmat("k1:sofaD", () => ({ color: "#a87a24" })), dark = kmat("k1:darkwood", () => ({ color: "#6b4a35" }));
  b.add(box(V(-1.6, 0.12, -2.45), V(0.9, 0.45, -1.5)), sofa);
  b.add(box(V(-1.6, 0.45, -2.55), V(0.9, 1.05, -2.2)), sofaD);
  for (const x of [-1.85, 0.9]) b.add(box(V(x, 0.12, -2.55), V(x + 0.25, 0.68, -1.45)), sofaD);
  for (const x of [-1.5, 0.75]) b.add(box(V(x, 0, -1.65), V(x + 0.08, 0.12, -1.55)), dark);
  b.add(box(V(-1.2, 0.38, -1.05), V(0.4, 0.45, -0.45)), dark);
  for (const [x, z] of [[-1.15, -1.0], [0.3, -1.0], [-1.15, -0.55], [0.3, -0.55]]) b.add(box(V(x, 0, z), V(x + 0.06, 0.38, z + 0.06)), dark);
  b.add(quad(V(-2.4, 0.01, 0.6), V(1.4, 0.01, 0.6), V(1.4, 0.01, -1.6), V(-2.4, 0.01, -1.6)), kmat("k1:rug", () => ({ map: rugTex() })));
  // Amma's armchair, front and centre (teal wool against the mustard sofa): seat top 0.42 m; woven upholstery, so it
  // reads as a wool chair rather than painted blocks
  const chair = kmat("k1:armchair2", () => ({ map: rp(woolTex("#2f7a7a")) })), chairD = kmat("k1:armchairD2", () => ({ map: rp(woolTex("#24605f")) }));
  b.add(box(V(-0.42, 0.12, 0.98), V(0.42, 0.42, 1.62), 0.25), chair);
  b.add(box(V(-0.44, 0.42, 0.86), V(0.44, 0.86, 1.0), 0.25), chairD); // a low back: it never hides the kids beside it
  for (const x of [-0.54, 0.42]) b.add(box(V(x, 0.12, 0.9), V(x + 0.12, 0.6, 1.62), 0.25), chairD);
  for (const [x, z] of [[-0.5, 0.94], [0.42, 0.94], [-0.5, 1.54], [0.42, 1.54]]) b.add(box(V(x, 0, z), V(x + 0.08, 0.12, z + 0.08)), dark);
  b.add(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8).translate(-2.75, 0.75, -2.0), dark);
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16).translate(-2.75, 0.02, -2.0), dark);
  b.add(new THREE.CylinderGeometry(0.17, 0.3, 0.36, 18, 1, true).translate(-2.75, 1.62, -2.0), kmat("k1:lampshade", () => ({ color: "#f2dca6", emissive: new THREE.Color(0.9, 0.7, 0.4), emissiveIntensity: 0.6, side: THREE.DoubleSide })));
  b.add(box(V(2.75, 0, -2.55), V(3.55, 2.1, -2.1)), dark);
  const books = ["#b8402e", "#2f5d8f", "#e9bf4c", "#3f7a4e", "#efe9dc"];
  for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) b.add(box(V(2.82 + i * 0.085, 0.12 + s * 0.5, -2.45), V(2.89 + i * 0.085, 0.42 + s * 0.5 - (i % 3) * 0.04, -2.12)), kmat("k1:book" + books[(i + s) % 5], () => ({ color: books[(i + s) % 5] })));
  for (let s = 0; s < 4; s++) b.add(box(V(2.75, 0.08 + s * 0.5, -2.55), V(3.55, 0.12 + s * 0.5, -2.1)), dark);
  // a pendant lamp over the coffee table (fills the tall frame's top, warm glow)
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 2.0, 6).translate(-0.4, 3.6, -0.75), dark);
  b.add(new THREE.CylinderGeometry(0.12, 0.42, 0.34, 20, 1, true).translate(-0.4, 2.45, -0.75), kmat("k1:pendant", () => ({ color: "#c8402f", emissive: new THREE.Color(0.5, 0.3, 0.15), emissiveIntensity: 0.4, side: THREE.DoubleSide })));
  b.add(new THREE.SphereGeometry(0.09, 12, 8).translate(-0.4, 2.3, -0.75), kmat("k1:bulb", () => ({ color: "#fff4d6", emissive: new THREE.Color(1.6, 1.3, 0.8), emissiveIntensity: 1 })));
  // framed family photos above the sofa
  const pics = [
    framePic("k1:pic1", (g2) => { g2.fillStyle = "#c9a77c"; g2.fillRect(24, 24, 112, 152); g2.fillStyle = "#7a5a3a"; g2.beginPath(); g2.moveTo(30, 150); g2.lineTo(80, 60); g2.lineTo(130, 150); g2.fill(); }),
    framePic("k1:pic2", (g2) => { g2.fillStyle = "#9fc2d8"; g2.fillRect(24, 24, 112, 152); g2.fillStyle = "#3f6fa8"; g2.fillRect(24, 120, 112, 56); g2.fillStyle = "#b33a2e"; g2.fillRect(50, 100, 60, 26); }),
    framePic("k1:pic3", (g2) => { g2.fillStyle = "#e9dcc0"; g2.fillRect(24, 24, 112, 152); g2.fillStyle = "#c98f6a"; g2.beginPath(); g2.arc(80, 90, 30, 0, 7); g2.fill(); g2.fillStyle = "#6e4328"; g2.fillRect(50, 130, 60, 46); }),
  ];
  pics.forEach((t, i) => {
    const x = -1.25 + i * 0.75, y = 1.65 + (i % 2) * 0.1, w = 0.42, h = 0.52;
    b.add(quad(V(x, y, Z0 + 0.03), V(x + w, y, Z0 + 0.03), V(x + w, y + h, Z0 + 0.03), V(x, y + h, Z0 + 0.03)), kmat("k1:picm" + i, () => ({ map: t })));
  });
  b.build(g);
  // Heimaey through the window (painted, unlit, far enough behind for a little parallax)
  const viewTex = opts.view === "nott" ? ctex("set:stofa:viewNott", 1024, 768, (g2) => fxWindowViewNott(new Pen(g2))) : ctex("k1:view", 1024, 768, (g2) => fxWindowView(new Pen(g2)));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.5), new THREE.MeshBasicMaterial({ map: viewTex, fog: false }));
  view.position.set(1.7, 1.75, Z0 - 2.2);
  view.name = "view";
  g.add(view);
  // ---- opt-in parts (Kafli 7) ----
  if (opts.box) {
    const k = pappakassi({ open: false, holes: true });
    k.position.set(...STOFA_SPOTS.box); k.rotation.y = 0.35; k.name = "box";
    g.add(k);
  }
  return g;
};
