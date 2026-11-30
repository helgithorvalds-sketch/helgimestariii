// Kafli 6's 2D effect drawings and card extras (cards; cast.ts places them): the greyish gas cloud that drifts to the
// borehole (row 1), the white crystal flake broken off the pump (9), Kári's thought bubble of a borehole (12), his long
// white beard of a thousand years (12), a gloved hand, the glass of ice he lifts (14) and a fizz of soda water (25).
// Every drawing is a pure function of its arguments, so the pool caches canvases by key.
import { Pen, INK } from "../../shared/look/toon";
import { r1 } from "../../shared/math";

type P2 = [number, number];

/** a greyish gas cloud (256 x 224): soft overlapping lobes, a paler crown, a light plum outline; see-through on its
 *  card (row 1: "gráleitt gasský") */
export const fxGas = (p: Pen, seed: number) => {
  const lobes: [number, number, number][] = [];
  for (let i = 0; i < 6; i++) { const a = Math.PI * (0.9 + 1.2 * (i / 5)), d = 50 + 14 * r1(seed + i); lobes.push([128 + Math.cos(a) * d * 1.2, 124 + Math.sin(a) * d * 0.7, 36 + 18 * r1(seed + i + 7)]); }
  lobes.push([128, 136, 62]);
  for (const [x, y, r] of lobes) p.ell(x, y, r, r * 0.88, "#aeb2bc", 6);
  for (const [x, y, r] of lobes) p.ell(x, y, r - 4, r * 0.88 - 4, "#aeb2bc", 0);
  for (const [x, y, r] of lobes.slice(0, 4)) p.ell(x - r * 0.15, y - r * 0.2, r * 0.55, r * 0.4, "#c8cbd3", 0);
};
/** a white crystal flake (128 x 128): an angular chip, faceted, its broken edge darker */
export const fxFlake = (p: Pen) => {
  const pts: P2[] = [[20, 70], [44, 26], [86, 18], [112, 52], [100, 98], [56, 110]];
  p.poly(pts, "#f4f2ea", 6);
  p.poly([[44, 26], [86, 18], [74, 56], [40, 60]], "#ffffff", 0);
  p.poly([[100, 98], [56, 110], [60, 82], [92, 74]], "#d9d4c6", 0);
  p.stroke([[40, 60], [74, 56], [92, 74]], 3, "rgba(36,23,38,0.6)");
};
/** Kári's thought bubble (512 x 512): a cloud with its trail of little puffs, inside it a wellhead on the mossy lava
 *  under a blue sky and a tiny bearded Kári on a stool beside it, waiting */
export const fxThought = (p: Pen) => {
  const lobes: [number, number, number][] = [[256, 200, 150], [140, 210, 96], [372, 210, 96], [190, 120, 92], [322, 120, 92], [256, 300, 110]];
  for (const [x, y, r] of lobes) p.ell(x, y, r, r * 0.86, "#fbfaf6", 10);
  for (const [x, y, r] of lobes) p.ell(x, y, r - 6, r * 0.86 - 6, "#fbfaf6", 0);
  for (const [x, y, r] of [[118, 380, 30], [84, 438, 20], [62, 480, 13]] as const) p.ell(x, y, r, r * 0.9, "#fbfaf6", 8);
  const g = p.g; g.save(); p.path(Array.from({ length: 40 }, (_, i) => [256 + 168 * Math.cos((i / 40) * 6.283), 212 + 118 * Math.sin((i / 40) * 6.283)] as P2), true); g.clip();
  g.fillStyle = "#8fc4ec"; g.fillRect(0, 0, 512, 512);
  p.poly([[60, 260], [180, 240], [300, 252], [460, 236], [460, 400], [60, 400]], "#86a05a", 0);
  // the wellhead: a grey stack with its red wheel
  p.poly([[270, 268], [300, 268], [300, 168], [270, 168]], "#7d8a98", 5); p.poly([[258, 180], [312, 180], [312, 166], [258, 166]], "#7d8a98", 5);
  g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.arc(285, 212, 24, 0, 6.283); g.stroke();
  g.strokeStyle = "#d9453c"; g.lineWidth = 8; g.beginPath(); g.arc(285, 212, 24, 0, 6.283); g.stroke();
  // tiny Kári on a stool: teal beanie, red hoodie, a long white beard to his knees
  p.poly([[176, 262], [212, 262], [208, 238], [180, 238]], "#c08a54", 4);
  p.ell(194, 196, 26, 38, "#c8402f", 5);
  p.ell(194, 146, 24, 22, "#f5c9a0", 5);
  p.poly([[170, 140], [218, 140], [214, 122], [174, 122]], "#2f8a7a", 4);
  p.poly([[178, 156], [210, 156], [214, 236], [196, 252], [176, 236]], "#f4f2ec", 4);
  p.stroke([[184, 148], [190, 150]], 3, INK); p.stroke([[198, 150], [204, 148]], 3, INK);
  g.restore();
};
/** a long white beard on a face (canvas units of the card): from under the nose (P.nose) and the cheeks down past the
 *  chin to the belly, wavy-edged, with a moustache; u = the card's unit */
export const beardOn = (p: Pen, P: { nose: P2; mouth: P2; a: number; chin: number; u: number }) => {
  const [nx, ny] = P.nose, a = P.a, u = P.u, top = ny + 6 * u, bot = P.chin + 150 * u, mid = nx;
  const L: P2[] = [], R: P2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, y = top + (bot - top) * t, w = a * (0.78 - 0.62 * t ** 1.4) + 5 * u * Math.sin(t * 13);
    L.push([mid - w, y]); R.unshift([mid + w * 0.95, y + 2 * u * Math.sin(t * 9)]);
  }
  p.poly([...L, [mid, bot + 12 * u], ...R], "#f4f2ec", 4.5 * u);
  for (let i = 0; i < 6; i++) p.stroke([[mid - 0.35 * a + 0.14 * a * i, top + 40 * u], [mid - 0.32 * a + 0.13 * a * i, top + 90 * u + 10 * u * (i % 2)]], 1.8 * u, "#cfcbc0");
  // the moustache: two white curls under the nose, over the mouth's corners
  for (const s of [-1, 1]) p.poly([[mid, ny + 4 * u], [mid + s * 0.42 * a, ny + 10 * u], [mid + s * 0.5 * a, ny + 2 * u], [mid + s * 0.25 * a, ny - 1 * u]], "#f8f6f0", 3.5 * u);
  // the mouth stays: a dark gap in the beard where it yawns
  p.ell(P.mouth[0], P.mouth[1] + 4 * u, 0.16 * a, 0.12 * a, "#5a2a32", 2.5 * u);
};
/** a work glove on a hand point (canvas units): a padded mitten in the glove's colour, an ink rim and a cuff */
export const gloveOn = (p: Pen, x: number, y: number, u: number, col = "#e9b949") => {
  p.ell(x, y, 9 * u, 8 * u, col, 2.4 * u);
  p.poly([[x - 7 * u, y + 5 * u], [x + 7 * u, y + 5 * u], [x + 8 * u, y + 13 * u], [x - 8 * u, y + 13 * u]], "#3a3440", 2 * u);
  p.ell(x + 7 * u, y - 4 * u, 3.5 * u, 4.5 * u, col, 1.8 * u);
};
/** a glass of water with ice cubes held at a hand point (canvas units), lifted to the lens: a tall tumbler (its rim an
 *  ellipse), clear blue water two thirds up it, three ice cubes bobbing at the top, a glint down its side, the fingers
 *  round it */
export const glassIce = (p: Pen, x: number, y: number, u: number) => {
  const wt = 13 * u, wb = 11 * u, h = 62 * u, top = y - h * 0.62, bot = y + h * 0.38, wl = top + h * 0.3;
  const side = (t: number) => wt + (wb - wt) * t;
  p.poly([[x - wt, top], [x + wt, top], [x + wb, bot], [x - wb, bot]], "#dff1fa", 0);
  p.poly([[x - side(0.3), wl], [x + side(0.3), wl], [x + wb, bot], [x - wb, bot]], "#6fbce8", 0);
  p.ell(x, wl, side(0.3), 3.2 * u, "#9fd6f2", 0);
  for (const [dx, dy, r] of [[-5, -1, 0.35], [5, 1, -0.25], [0, 7, 0.1]] as const) {
    const cx = x + dx * u, cy = wl + dy * u, s2 = 5.5 * u, c = Math.cos(r), sn = Math.sin(r);
    p.poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + s2 * (a * c - b * sn), cy + s2 * (a * sn + b * c)] as P2), "#f4fbff", 1.6 * u);
  }
  p.poly([[x - wt, top], [x + wt, top], [x + wb, bot], [x - wb, bot]], null, 3 * u);
  p.ell(x, top, wt, 3.4 * u, null, 2.4 * u);
  p.stroke([[x - wt * 0.62, top + 7 * u], [x - wb * 0.6, bot - 6 * u]], 2.6 * u, "rgba(255,255,255,0.9)");
  for (const dy of [-2, 4, 10]) p.stroke([[x + wb - 1 * u, y + dy * u], [x + wb + 4 * u, y + dy * u + u]], 4.5 * u, INK);
  p.dot(x - wb - 1 * u, y + 3 * u, 5.5 * u);
};
/** where the open soda bottle's mouth is for a hand at (hx, hy) holding it (toon's prop ["bottle", 2]: the bottle tipped
 *  12 degrees, its mouth 56 u above the hand) */
export const bottleMouth = (hx: number, hy: number, u: number): P2 => { const a = (-12 * Math.PI) / 180; return [hx + 56 * u * Math.sin(a), hy - 56 * u * Math.cos(a)]; };
