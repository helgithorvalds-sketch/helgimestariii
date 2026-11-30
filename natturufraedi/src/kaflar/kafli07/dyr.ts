// Kafli 7's animals, drawn with the cast's Pen (plum ink, flat fills, a soft shade crescent away from the key) so they
// sit in the same inked cartoon world as the bean-head kids: the puffling (pysja: a grey ball of down with big dark eyes
// and a thin dark bill; standing, flapping, flying, held), the adult puffin flying under water (with a row of sandeels
// in its bill), a sandeel, a copepod (dýrasvif: a tiny orange crustacean), the dead fish with crosses for eyes (drawn
// mild: no wounds), and the cat on the fence (a dark silhouette; its eyes are the world's glow: shared fxGlow). The
// glowing decomposers and the glints of the dissolving fish are the shared fxGlow and fxSparkle. Every drawing is a pure
// function of its arguments, so the card pools cache canvases by key. Character-card drawings (pysja, lundi, cat) use the
// 600 x 1000 design with the soles at y = 975; the small swarm drawings their own canvases.
import { Pen, INK } from "../../shared/look/toon";

type P2 = [number, number];
const DOWN = "#9a979c", DOWN_D = "#6f6c74", DOWN_L = "#c9c6c8", CAP = "#4b4852";
/** points round an ellipse whose rim is scalloped like down (n tufts, each `fluff` deep) */
const fluffy = (cx: number, cy: number, rx: number, ry: number, n: number, fluff: number, seed = 0): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < n * 6; i++) {
    const t = (i / (n * 6)) * Math.PI * 2, bump = Math.abs(Math.sin((t * n) / 2)) ** 0.6, j = 1 + 0.03 * Math.sin(i * 1.7 + seed);
    out.push([cx + Math.cos(t) * (rx + fluff * bump) * j, cy + Math.sin(t) * (ry + fluff * bump) * j]);
  }
  return out;
};
/** the puffling's eyes: big dark eyes with a white glint, a lid that closes (blink 0 open .. 1 shut); `daze` tilts
 *  them into a wobble (row 8: dazed but unhurt) */
const eyes = (p: Pen, cx: number, cy: number, gap: number, r: number, blink: number, daze = 0) => {
  for (const s of [-1, 1]) {
    const x = cx + s * gap, y = cy + (daze ? s * daze * 6 : 0);
    if (blink > 0.7) { p.arc(x, y, r, r * 0.55, 15, 165, r * 0.38); continue; }
    p.ell(x, y, r, r * (1 - 0.8 * blink), "#1c1820", 0);
    p.dot(x - r * 0.32, y - r * 0.35, r * 0.32, "#ffffff");
    p.dot(x + r * 0.3, y + r * 0.25, r * 0.13, "#ffffff");
  }
};
/** the puffling's thin dark bill, pointing a little toward `look` (-1 left .. 1 right) */
const bill = (p: Pen, cx: number, cy: number, look: number, open = 0) => {
  const x = cx + look * 14;
  p.poly([[x - 16, cy - 4], [x + 16, cy - 4], [x + look * 8, cy + 26]], "#3a3438", 7);
  if (open > 0) p.poly([[x - 10, cy + 4], [x + 10, cy + 4], [x + look * 6, cy + 14 + 8 * open]], "#d96a5a", 0);
};
/** a stubby wing of down on side s (-1 left, 1 right), its root at (x, y), raised by `up` (0 folded .. 1 up high) */
const wing = (p: Pen, x: number, y: number, s: number, up: number, L = 120) => {
  const a = (-0.35 - 2.0 * up) * s, tip: P2 = [x + s * L * Math.cos(Math.abs(a) * 0.45) * (0.55 + 0.45 * up), y + L * Math.sin(-up * 1.4 + 0.6)];
  const mid: P2 = [(x + tip[0]) / 2 + s * 12, (y + tip[1]) / 2 + 10];
  p.poly([[x, y - 22], [mid[0], mid[1] - 26], tip, [mid[0] - s * 6, mid[1] + 20], [x, y + 30]], DOWN_D, 8);
  p.stroke([[x + s * 10, y], [mid[0], mid[1] + 2]], 4, "#57535c");
};

export type PysjaPose = "stand" | "flap" | "fly" | "turn" | "land";
export type PysjaOpts = { pose: PysjaPose; blink?: number; flap?: number; look?: number; daze?: number; light?: number };
/** the puffling (pysja) on a 600 x 1000 card, standing on y = 975 (stand, flap: waddling out of its burrow, flapping;
 *  land: just down, its wings still up, dazed) or in the air (fly: wings spread, seen from ahead; turn: banking toward
 *  `look`). About 430 design units tall: at card scale 0.25 it is ~23 cm, a puffling's size */
export const drawPysja = (p: Pen, o: PysjaOpts) => {
  const { pose, blink = 0, flap = 0.5, look = 0, daze = 0 } = o, air = pose === "fly" || pose === "turn";
  const bank = pose === "turn" ? look * 0.32 : 0;
  const cy = air ? 700 : 800, cx = 300;
  p.g.save();
  if (bank) { p.g.translate(cx, cy); p.g.rotate(bank); p.g.translate(-cx, -cy); }
  // feet (orange-grey webs) under the body when on the ground; tucked back in the air
  if (!air) for (const s of [-1, 1]) p.poly([[cx + s * 50 - 30, 975], [cx + s * 50 + 30, 975], [cx + s * 50 + 10, 940], [cx + s * 50 - 10, 940]], "#d0805a", 7);
  else for (const s of [-1, 1]) p.poly([[cx + s * 34 - 18, cy + 160], [cx + s * 34 + 18, cy + 160], [cx + s * 30, cy + 128]], "#c27a58", 6);
  // the wings behind the body when raised
  const up = pose === "stand" ? 0.08 : pose === "land" ? 0.85 : flap;
  for (const s of [-1, 1]) wing(p, cx + s * 120, cy - 10, s, up, air ? 190 : 130);
  // the body: a ball of grey down, a paler belly, the shade crescent away from the light
  const body = fluffy(cx, cy, 150, air ? 150 : 165, 9, 12, 3);
  p.poly(body, DOWN, 0);
  if (o.light !== undefined) p.shadedFill(body, DOWN, DOWN_D, o.light, 160, 0.45, 0.95, 1.3);
  p.poly(fluffy(cx + look * 10, cy + 40, 92, 104, 7, 8, 5), DOWN_L, 0);
  p.poly(body, null, 10);
  // the head: a darker grey cap over the eyes
  const hy = cy - (air ? 150 : 165), head = fluffy(cx + look * 12, hy, 112, 98, 8, 9, 7);
  p.poly(head, DOWN, 0);
  if (o.light !== undefined) p.shadedFill(head, DOWN, DOWN_D, o.light, 120, 0.45, 0.95, 1.3);
  p.clip(head, () => p.ell(cx + look * 12, hy - 70, 130, 70, CAP, 0));
  p.poly(head, null, 10);
  eyes(p, cx + look * 22, hy + 6, 44, 21, blink, daze);
  bill(p, cx + look * 18, hy + 30, look, air ? 0.4 : 0);
  if (daze) for (let i = 0; i < 3; i++) { const a = i * 2.1 + daze * 3; p.dot(cx + Math.cos(a) * 120, hy - 120 + Math.sin(a) * 22, 9, "#fff3b0"); } // a little ring of stars
  p.g.restore();
};

/** the adult puffin flying under water (a 600 x 1000 card, its body across the card's middle, heading `dir`: 1 right,
 *  -1 left): a black back and head, the white face and belly, the grey-based red-and-yellow bill, its wings out like
 *  oars, orange feet trailing; with `eels` a row of silver sandeels hanging crosswise from its bill */
export const drawLundi = (p: Pen, dir: 1 | -1, stroke: number, eels: boolean, light?: number) => {
  const g = p.g, cy = 520;
  g.save(); g.translate(300, 0); g.scale(dir, 1); g.translate(-300, 0);
  // feet trailing behind
  for (const k of [0, 1]) p.poly([[110, cy + 20 + k * 22], [40, cy + 6 + k * 30], [52, cy + 40 + k * 24]], "#f08a3a", 7);
  // the far wing, then the body, then the near wing (strokes down and up)
  const w = (s: number, y0: number) => { const tip: P2 = [250 - 40 * stroke, cy + s * (150 - 70 * stroke)]; p.poly([[300, y0], [360, y0 + s * 20], tip, [210, cy + s * 30]], "#1f1c24", 9); };
  w(-1, cy - 30);
  const body: P2[] = [];
  for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2; body.push([300 + Math.cos(t) * 190, cy + Math.sin(t) * 82 * (Math.cos(t) > 0 ? 0.92 : 0.8)]); }
  p.poly(body, "#26222c", 0);
  p.clip(body, () => { p.ell(320, cy + 70, 200, 70, "#f4f2ee", 0); if (light !== undefined) p.ell(300, cy - 60, 200, 40, "rgba(120,150,170,0.25)", 0); });
  p.poly(body, null, 10);
  // the head with its white face disc and the big bill
  const hx = 470, hy = cy - 40;
  p.ell(hx, hy, 78, 70, "#26222c", 10);
  p.ell(hx + 12, hy + 8, 52, 44, "#f1efea", 0);
  p.dot(hx + 22, hy - 4, 11, "#1c1820"); p.dot(hx + 18, hy - 8, 4, "#ffffff");
  p.stroke([[hx + 30, hy - 4], [hx + 44, hy - 10]], 5, "#c8402f"); // the red eye-ring's tail
  const bx = hx + 60;
  p.poly([[bx, hy - 36], [bx + 78, hy + 4], [bx, hy + 40]], "#e8562e", 9);
  p.poly([[bx, hy - 36], [bx + 22, hy - 24], [bx + 22, hy + 28], [bx, hy + 40]], "#6a6f78", 0);
  p.stroke([[bx + 40, hy - 14], [bx + 44, hy + 22]], 6, "#f2c230");
  p.stroke([[bx, hy + 2], [bx + 76, hy + 4]], 5, INK);
  if (eels) for (let i = 0; i < 4; i++) { // sandeels held crosswise in the bill, their heads and tails drooping either side
    const x = bx + 16 + i * 13, L = 70 + 8 * (i % 2), pts: P2[] = [], back: P2[] = [];
    for (let k = 0; k <= 10; k++) {
      const v = k / 10 * 2 - 1, y = hy + v * L, x0 = x - 18 * v * v - 4 * i * v, w = 7 * (1 - 0.75 * Math.abs(v));
      pts.push([x0 - w, y]); back.unshift([x0 + w, y]);
    }
    p.poly([...pts, ...back], "#d8e6ee", 5);
    p.stroke(pts.map(([px, py]) => [px + 4, py] as P2), 3, "#7f9bb0");
  }
  w(1, cy + 10);
  g.restore();
};

/** a sandeel (256 x 64): long and slim, a blue-grey back, a silver belly, a pointed head with its eye, a forked tail;
 *  heading right */
export const fxSili = (p: Pen, seed: number) => {
  const bend = 6 * Math.sin(seed * 1.7), pts: P2[] = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20, x = 24 + 200 * u, w = 13 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05)) ** 0.7; pts.push([x, 32 + bend * Math.sin(u * 3.1) - w]); }
  for (let i = 20; i >= 0; i--) { const u = i / 20, x = 24 + 200 * u, w = 13 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05)) ** 0.7; pts.push([x, 32 + bend * Math.sin(u * 3.1) + w * 0.9]); }
  p.poly([[30, 32 + bend * 0.1], [6, 18], [14, 32], [6, 46]], "#7f9bb0", 4);
  p.poly(pts, "#dfe9ef", 4);
  p.clip(pts, () => { p.g.fillStyle = "#6f8fa8"; p.g.fillRect(0, 0, 256, 30 + bend * 0.5); p.g.fillStyle = "rgba(255,255,255,0.7)"; p.g.fillRect(40, 34, 160, 3); });
  p.poly(pts, null, 4);
  p.dot(206, 28 + bend * Math.sin(3.1 * 0.9), 4.5, "#1c1820");
};

/** a copepod (128 x 128; dýrasvif): a tiny orange-red crustacean, its teardrop body in segments, a thin tail, two long
 *  antennae swept back, a dark eye; heading up-right */
export const fxAta = (p: Pen, seed: number) => {
  const a = 0.15 * Math.sin(seed * 2.3);
  p.g.save(); p.g.translate(64, 64); p.g.rotate(-0.6 + a); p.g.translate(-64, -64);
  for (const s of [-1, 1]) p.stroke([[78, 56 + s * 6], [96, 46 + s * 26], [104, 30 + s * 50]], 3, "#7a2e24");
  p.stroke([[34, 64], [14, 66], [6, 60]], 3.5, "#c2503a");
  p.ell(58, 64, 26, 15, "#ef7a4a", 4);
  for (const x of [46, 56, 66]) p.stroke([[x, 51], [x - 2, 77]], 2, "rgba(122,46,36,0.6)");
  p.ell(62, 60, 10, 5, "rgba(255,210,170,0.7)", 0);
  p.dot(76, 60, 4, "#1c1820");
  p.g.restore();
};

/** the dead fish (512 x 256): a plain grey-green fish on its side, a pale belly, crosses for eyes, its mouth a little
 *  open; drawn mild, no wounds (the Skotlisti) */
export const fxDauduFiskur = (p: Pen) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([70 + 330 * u, 128 - 62 * Math.sin(Math.PI * Math.min(1, u * 1.08 + 0.02)) ** 0.75]); }
  for (let i = 30; i >= 0; i--) { const u = i / 30; pts.push([70 + 330 * u, 128 + 56 * Math.sin(Math.PI * Math.min(1, u * 1.08 + 0.02)) ** 0.75]); }
  p.poly([[86, 128], [20, 70], [40, 128], [20, 186]], "#7d9488", 8);
  p.poly([[230, 68], [290, 40], [320, 72]], "#7d9488", 7);
  p.poly(pts, "#9fb3a6", 0);
  p.clip(pts, () => { p.ell(250, 172, 190, 46, "#e6ece6", 0); for (let i = 0; i < 12; i++) p.arc(150 + i * 20, 120, 12, 9, 200, 340, 2.5, "rgba(60,80,70,0.35)"); });
  p.poly(pts, null, 8);
  p.poly([[300, 150], [340, 176], [290, 168]], "#7d9488", 6);
  const ex = 360, ey = 112;
  p.ell(ex, ey, 20, 20, "#f4f2ee", 6);
  p.stroke([[ex - 10, ey - 10], [ex + 10, ey + 10]], 6); p.stroke([[ex + 10, ey - 10], [ex - 10, ey + 10]], 6);
  p.stroke([[392, 136], [404, 132], [398, 146]], 5);
};

/** the cat on the fence (600 x 1000 card, sitting on y = 975): a dark silhouette, ears up, the tail hanging down
 *  over the fence's front; its eyes are left dark (the world lays their glow over them, CAT_EYES) */
export const drawKottur = (p: Pen) => {
  const body: P2[] = [[220, 975], [205, 900], [215, 830], [250, 790], [300, 780], [350, 790], [385, 830], [395, 900], [380, 975]];
  p.poly(body, "#25222a", 10);
  p.poly([[250, 800], [232, 720], [280, 760], [320, 760], [368, 720], [350, 800], [330, 830], [270, 830]], "#25222a", 10);
  p.stroke([[370, 965], [430, 990], [450, 1060]], 22, INK); p.stroke([[370, 965], [430, 990], [450, 1060]], 12, "#25222a");
  p.stroke([[276, 806], [290, 812]], 3, "#3a3640"); p.stroke([[324, 806], [310, 812]], 3, "#3a3640");
};
/** where the cat's eyes are on its card (design units) */
export const CAT_EYES: P2[] = [[282, 784], [318, 784]];

/** an alga up close (128 x 128; svifþörungur): a little green cell, inked thin, a paler band across its middle and a
 *  few darker grains; kind 0 a round cell, 1 a chain of three, 2 a long boat-shaped one */
export const fxAlga = (p: Pen, kind: number) => {
  const cell = (x: number, y: number, rx: number, ry: number, a = 0) => {
    p.ell(x, y, rx, ry, "#6fc24a", 4, 0, 360, a);
    p.ell(x, y, rx * 0.8, ry * 0.32, "#b9ec8a", 0, 0, 360, a);
    for (const [dx, dy] of [[-0.35, 0.3], [0.3, -0.35], [0.1, 0.45]]) p.dot(x + dx * rx, y + dy * ry, Math.max(2, rx * 0.12), "#2f7a2e");
  };
  if (kind === 0) cell(64, 64, 34, 30);
  else if (kind === 1) for (const k of [-1, 0, 1]) cell(64 + k * 34, 64 + k * 10, 18, 16);
  else cell(64, 64, 52, 16, 0.5);
};
