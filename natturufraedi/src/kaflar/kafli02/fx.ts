// 2D effect drawings for Kafli 2, drawn with the cast's Pen (plum ink, flat fills) so water, ice and snow sit in the
// same inked cartoon world: foam on the flood, spray crowns where it hits the bridge and bursts from the ice, cracks
// running through ice, the trickle into the cliff's crack, drifting snow. Every drawing is a pure function of its
// arguments (the card pool caches canvases by key).
import { Pen, INK } from "../../shared/look/toon";
import { r1 } from "../../shared/math";

type P2 = [number, number];

/** foam lying on the flood (256 x 160, its long side across the card's height = down the flow): a raft of cream
 *  bubbles and torn scraps with a thin ink rim and pale tops */
export const fxFoamRaft = (p: Pen, seed: number) => {
  for (let i = 0; i < 14; i++) {
    const x = 30 + 196 * r1(seed + i), y = 24 + 112 * r1(seed + i + 20), rx = 10 + 22 * r1(seed + i + 40), ry = rx * (0.5 + 0.4 * r1(seed + i + 60));
    p.ell(x, y, rx, ry, "#f3ead8", 4, 0, 360, (r1(seed + i + 80) - 0.5) * 50);
    p.ell(x - rx * 0.2, y - ry * 0.25, rx * 0.55, ry * 0.45, "#fffaf0", 0);
  }
};
/** spray thrown up where the flood hits (400 x 400, upright): a burst of rounded foam lobes, pale tan in the shade and
 *  white on top, over a churning foot, flying drops around it; ph = its phase (0 rising .. 1 falling apart) */
export const fxSprayCrown = (p: Pen, ph: number, seed = 0) => {
  const h = 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.2 + ph)), lobes: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const u = (i / 8) * 2 - 1, r = (34 + 30 * r1(seed + i + ph * 3)) * (1 - 0.35 * Math.abs(u));
    lobes.push([200 + u * 140 + 12 * (r1(seed + i + 9) - 0.5), 360 - (90 + 190 * (1 - u * u)) * h * (0.75 + 0.35 * r1(seed + i + 4)), r]);
  }
  lobes.push([200, 330, 70], [120, 350, 50], [280, 350, 50]);
  for (const [x, y, r] of lobes) p.ell(x, y, r, r * 0.9, "#e6d6b8", 5);
  for (const [x, y, r] of lobes) p.ell(x - r * 0.15, y - r * 0.18, r * 0.72, r * 0.62, "#fffaf2", 0);
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (1.08 + 0.84 * r1(seed + i * 3)), d = (120 + 140 * h) * (0.7 + 0.5 * r1(seed + i + 7)) * (0.6 + 0.6 * ph), r = 6 + 8 * r1(i + seed);
    const x = 200 + Math.cos(a) * d * 1.2, y = 340 + Math.sin(a) * d + 160 * ph * ph;
    if (y > 14 && y < 390 && x > 12 && x < 388) p.ell(x, y, r, r * 1.2, "#f3ead8", 3);
  }
};
/** a crack (512 x 96) run through ice or rock, drawn up to k (0..1) of its length from the left: a jagged ink line
 *  with short branches, `col` the deep colour inside it */
export const fxCrack = (p: Pen, k: number, seed: number, col = "#1d3550") => {
  const pts: P2[] = [];
  for (let i = 0; i <= 14; i++) pts.push([12 + (488 * i) / 14, 48 + (i % 2 ? 1 : -1) * (4 + 12 * r1(seed + i))]);
  const n = Math.max(1, Math.round(14 * k)), main = pts.slice(0, n + 1);
  p.stroke(main, 12, INK); p.stroke(main, 5, col);
  for (let i = 2; i < n; i += 3) { const [x, y] = pts[i], d = r1(seed + i + 30) > 0.5 ? 1 : -1; p.stroke([[x, y], [x + 30, y + d * 18], [x + 44, y + d * 30]], 6, INK); }
};
/** water trickling down into the crack (48 x 512): a wavy blue thread with a white glint, its blobs moving down (ph) */
export const fxTrickle = (p: Pen, ph: number) => {
  const pts: P2[] = [];
  for (let y = 0; y <= 512; y += 16) pts.push([24 + 6 * Math.sin(y * 0.05 + 1), y]);
  p.stroke(pts, 12, INK); p.stroke(pts, 8, "#5fb0e6");
  for (let i = 0; i < 4; i++) { const y = ((i / 4 + ph) % 1) * 500; p.ell(24 + 6 * Math.sin(y * 0.05 + 1), y, 7, 11, "#7cc4ef", 3); }
  p.stroke(pts.map(([x, y]) => [x - 2, y] as P2), 2.5, "#e8f6ff");
};
/** a streak of drifting snow (128 x 24, soft): a white smear, bright in the middle, fading at both ends */
export const fxSnowStreak = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 128, 0);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.beginPath(); g.ellipse(64, 12, 62, 7, 0, 0, Math.PI * 2); g.fill();
};
/** a blown snowflake (48 x 16, soft): a short streak along the wind, 3:1, bright at its head */
export const fxFlakeStreak = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 48, 0);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.7, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0.6)");
  g.fillStyle = gr; g.beginPath(); g.ellipse(24, 8, 23, 5.5, 0, 0, Math.PI * 2); g.fill();
};
/** snow smoking off a ridge or a drift's crest (256 x 96, soft): a plume streaming right (downwind) from its root at
 *  the left, dense and narrow at the root, widening, lifting and thinning out */
export const fxSnowPlume = (p: Pen, seed: number) => {
  const g = p.g;
  for (let i = 0; i < 16; i++) {
    const u = i / 15, x = 22 + 200 * u + 12 * (r1(seed + i) - 0.5), y = 70 - 26 * u + 12 * (r1(seed + i + 5) - 0.5), rx = 18 + 44 * u, ry = 9 + 16 * u;
    const gr = g.createRadialGradient(x, y, 0, x, y, rx);
    gr.addColorStop(0, `rgba(255,255,255,${(0.95 * (1 - u) ** 0.55).toFixed(3)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, Math.PI * 2); g.fill(); g.restore();
  }
};
/** a low band of blowing snow (512 x 96, soft): wisps along the wind, densest at the foot */
export const fxSnowHaze = (p: Pen, seed: number) => {
  const g = p.g;
  for (let i = 0; i < 16; i++) {
    const x = 40 + 432 * r1(seed + i), y = 50 + 34 * r1(seed + i + 9), rx = 40 + 70 * r1(seed + i + 3), ry = 8 + 10 * r1(seed + i + 6);
    const gr = g.createRadialGradient(x, y, 0, x, y, rx);
    gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, Math.PI * 2); g.fill(); g.restore();
  }
};
/** a piece of the torn bridge riding the flood (256 x 128, upright): kind 0 a twisted length of railing (galvanised
 *  posts and rails, bent), 1 a broken deck slab (concrete edge, asphalt top, jagged ends) */
export const fxDebris = (p: Pen, kind: number) => {
  if (kind === 0) {
    const bend = (x: number) => 64 + 22 * Math.sin(x / 40) - 0.08 * x;
    for (const dy of [0, 26]) p.line([[14, bend(14) + dy], [80, bend(80) + dy], [150, bend(150) + dy + 6], [240, bend(240) + dy - 4]], "#c9cfd4", 7);
    for (let x = 20; x < 240; x += 36) p.line([[x, bend(x) - 6], [x + 4, bend(x) + 36]], "#b4bac0", 6);
  } else {
    p.poly([[10, 70], [40, 52], [200, 48], [246, 62], [236, 98], [180, 92], [120, 104], [20, 96]], "#9a968e", 5);
    p.poly([[40, 52], [200, 48], [246, 62], [196, 66], [44, 66]], "#4a4b50", 4);
    p.stroke([[60, 60], [180, 57]], 3, "#f2efe6");
  }
};
