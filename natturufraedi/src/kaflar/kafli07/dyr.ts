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

/** the adult puffin's colours: its black back and head, white face and belly, the bill's red, its grey base plate and
 *  the yellow stripe between them, the orange feet, the sandeels' silver and blue-grey back */
export const LUNDI = { back: "#26222c", face: "#f1efea", belly: "#f4f2ee", bill: "#e8562e", billBase: "#6a6f78", billStripe: "#f2c230", groove: "#f6a23a", feet: "#f08a3a", eel: "#d8e6ee", eelBack: "#7f9bb0" };
/** half of a sandeel hanging from a bill (the other half hangs down the bill's far side): a slim silver body from
 *  `a` (held in the bill) drooping to `b`, bowed out by `bow`; at b its head (an eye) or its tail (a fork) */
const eelHalf = (p: Pen, a: P2, b: P2, bow: number, head: boolean) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, L = LUNDI;
  const at = (u: number): P2 => [a[0] + dx * u + nx * bow * 4 * u * (1 - u), a[1] + dy * u + ny * bow * 4 * u * (1 - u)];
  const side: P2[] = [], other: P2[] = [];
  for (let k = 0; k <= 10; k++) { const u = k / 10, w = 7 * (head ? 1 - 0.55 * u * u : 1 - 0.8 * u), [x, y] = at(u); side.push([x + nx * w, y + ny * w]); other.unshift([x - nx * w, y - ny * w]); }
  if (!head) { const [x, y] = at(1); p.poly([[x, y - 2], [x - 9, y + 13], [x, y + 7], [x + 9, y + 13]], L.eelBack, 3); }
  p.poly([...side, ...other], L.eel, 4);
  p.stroke(side.slice(1, 9).map(([x, y]) => [x - nx * 3, y - ny * 3] as P2), 3, L.eelBack);
  if (head) { const [x, y] = at(0.93); p.dot(x, y, 2.6, "#1c1820"); }
};

/** the adult puffin flying under water (a 600 x 1000 card, all of it inside the card, its body across the middle,
 *  heading `dir`: 1 right, -1 left): a stubby black body over a white belly, a big round black head with its white
 *  face, a black collar under it, and the big bill (a grey base plate, a yellow stripe, red), its narrow wings out like
 *  oars, orange feet trailing; with `eels` a row of silver sandeels hanging from its bill, their heads and tails
 *  drooping either side (drawn first, the bill over them) */
export const drawLundi = (p: Pen, dir: 1 | -1, stroke: number, eels: boolean, light?: number) => {
  const g = p.g, cy = 520, L = LUNDI;
  g.save(); g.translate(300, 0); g.scale(dir, 1); g.translate(-300, 0);
  // feet trailing behind, and the short tail
  for (const k of [0, 1]) p.poly([[128, cy + 12 + k * 20], [54, cy + 2 + k * 28], [66, cy + 36 + k * 22]], L.feet, 7);
  p.poly([[132, cy - 14], [92, cy + 2], [132, cy + 18]], L.back, 8);
  // a narrow wing swept back from the body (s -1 the far one, above; 1 the near one, below), its tip out by the stroke
  const wing = (s: number) => {
    const r0: P2 = [312, cy + s * 14], r1: P2 = [236, cy + s * 18], tip: P2 = [168 - 34 * stroke, cy + s * (150 - 64 * stroke)];
    p.poly([r0, [262, cy + s * (62 - 10 * stroke)], tip, [216, cy + s * 52], r1], L.back, 9);
  };
  wing(-1);
  // the body: stubby, black over a white belly
  const body: P2[] = [];
  for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2, c = Math.cos(t); body.push([272 + c * (c > 0 ? 150 : 140), cy + Math.sin(t) * 74 * (c > 0 ? 0.96 : 0.8)]); }
  p.poly(body, L.back, 0);
  p.clip(body, () => { p.ell(286, cy + 62, 170, 54, L.belly, 0); if (light !== undefined) p.ell(272, cy - 58, 180, 34, "rgba(120,150,170,0.25)", 0); });
  p.poly(body, null, 10);
  // the head: big and round, black, its white face disc (the black crown above it, the collar below)
  const hx = 414, hy = cy - 36;
  p.ell(hx, hy, 76, 70, L.back, 10);
  p.ell(hx + 16, hy + 8, 52, 44, L.face, 0);
  p.poly([[hx + 18, hy - 14], [hx + 34, hy - 14], [hx + 26, hy - 30]], "#8a8f98", 0); // the grey horn over the eye
  p.dot(hx + 26, hy - 2, 11, "#1c1820"); p.dot(hx + 22, hy - 6, 4, "#ffffff");
  p.arc(hx + 26, hy - 2, 14, 14, 0, 360, 3, "#c8402f"); // the red eye-ring
  p.stroke([[hx + 38, hy + 2], [hx + 48, hy + 8]], 4, "#3b3742"); // the line from the eye back over the face
  // the bill's shape: tall at the base, its ridge arched to the tip; its gape from the face to the tip
  const bx = hx + 60, tip: P2 = [bx + 82, hy + 8];
  const bill: P2[] = [[bx - 4, hy - 40], [bx + 30, hy - 36], [bx + 56, hy - 22], [bx + 74, hy - 6], tip, [bx + 58, hy + 18], [bx + 28, hy + 34], [bx - 4, hy + 44]];
  const low = (x: number) => hy + 44 - ((x - bx + 4) / 86) * 36; // the lower mandible's edge
  // the sandeels, hanging crosswise from the lower mandible (their middles in the bill): heads drooping one side,
  // tails the other
  if (eels) for (let i = 0; i < 3; i++) {
    const x = bx + 12 + i * 20, y = low(x) - 12, L1 = 96 + 10 * (i % 2), L2 = 86 + 8 * ((i + 1) % 2);
    eelHalf(p, [x, y], [x - 26 - 4 * i, y + L1], -9, i % 2 === 0);
    eelHalf(p, [x + 2, y], [x + 22 + 4 * i, y + L2], 9, i % 2 === 1);
  }
  // the bill over them: red, its grey base plate and the yellow stripe between, two pale grooves near the tip
  p.poly(bill, L.bill, 0);
  p.clip(bill, () => {
    p.poly([[bx - 20, hy - 60], [bx + 20, hy - 60], [bx + 20, hy + 60], [bx - 20, hy + 60]], L.billBase, 0);
    p.poly([[bx + 20, hy - 60], [bx + 30, hy - 60], [bx + 30, hy + 60], [bx + 20, hy + 60]], L.billStripe, 0);
    for (const k of [0, 1]) p.stroke([[bx + 46 + k * 13, hy - 40], [bx + 42 + k * 13, hy + 40]], 3.5, L.groove);
  });
  p.poly(bill, null, 9);
  p.stroke([[bx - 6, hy + 8], [bx + 34, hy + 10], [tip[0] - 4, tip[1]]], 4.5, INK); // the gape
  p.dot(bx - 6, hy + 9, 7, L.billStripe); // the yellow rosette at its corner
  wing(1);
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
