// Kafli 4's 2D effect drawings (cards; cast.ts places them): the stream of hot water from a shower or a tap, the
// cartoon smell lines of the rotten-egg gas, heat shimmer over the radiator and the hot brakes, the drawn thermometer
// that shoots up, a magician's sparkle, a puff of breath, a dark coal-smoke haze, and the water rushing down the shaft.
// Every drawing is a pure function of its arguments, so the pool caches canvases by key.
import { Pen, INK, headBlob, reachArm, mix } from "../../shared/look/toon";
import { r1 } from "../../shared/math";
import { steamBillows } from "../../shared/look/fx-world";

/** a falling stream of water (128 x 512): a bundle of bluish-white lines, wider at the bottom, broken into dashes that
 *  slide with the phase ph (0..1), a white core */
export const fxStream = (p: Pen, ph: number, spread = 1) => {
  const g = p.g;
  for (let k = 0; k < 9; k++) {
    const x0 = 64 + (k - 4) * 3, x1 = 64 + (k - 4) * 9 * spread, off = ((r1(k + 3) + ph) % 1) * 90;
    g.strokeStyle = k % 3 ? "rgba(120,180,230,0.9)" : "rgba(255,255,255,0.98)"; g.lineWidth = k === 4 ? 9 : 5; g.lineCap = "round";
    for (let y = -90 + off; y < 512; y += 90) {
      const t0 = Math.max(0, y) / 512, t1 = Math.min(512, y + 58) / 512;
      g.beginPath(); g.moveTo(x0 + (x1 - x0) * t0, Math.max(0, y)); g.lineTo(x0 + (x1 - x0) * t1, Math.min(512, y + 58)); g.stroke();
    }
  }
};
/** the smell (256 x 256): three wavy rising lines in sickly yellow-green with ink edges and a curl at the top */
export const fxStink = (p: Pen, ph: number) => {
  for (let k = 0; k < 3; k++) {
    const pts: [number, number][] = [], x0 = 70 + k * 58;
    for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x0 + 16 * Math.sin(t * 9 + ph * 6.283 + k), 236 - 200 * t]); }
    p.stroke(pts, 14, INK); p.stroke(pts, 8, ["#b9cf4a", "#d4dc6a", "#a4c23e"][k]);
  }
};
/** heat shimmer (256 x 256): wavy translucent orange-red lines rising, fading at the top */
export const fxShimmer = (p: Pen, ph: number) => {
  const g = p.g;
  for (let k = 0; k < 5; k++) {
    const x0 = 40 + k * 44, a = 0.75 - 0.08 * k;
    g.strokeStyle = `rgba(255,${120 + k * 20},60,${a})`; g.lineWidth = 7; g.lineCap = "round"; g.beginPath();
    for (let i = 0; i <= 20; i++) { const t = i / 20, x = x0 + 12 * Math.sin(t * 12 + ph * 6.283 + k * 1.3), y = 246 - 230 * t; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  }
};
/** a drawn thermometer (128 x 512): a white tube with ink outline and ticks, a red bulb and its column up to level k */
export const fxThermo = (p: Pen, k: number) => {
  const top = 40, bot = 420, lvl = bot - (bot - top) * Math.max(0.08, Math.min(1, k));
  p.poly([[44, top - 20], [84, top - 20], [84, bot], [44, bot]], "#ffffff", 8);
  p.ell(64, 450, 40, 40, "#e8342a", 8);
  p.poly([[54, lvl], [74, lvl], [74, 450], [54, 450]], "#e8342a", 0);
  for (let i = 0; i < 6; i++) p.stroke([[84, top + i * 62], [104, top + i * 62]], 5, INK);
  p.ell(54, 440, 10, 12, "#ff9a8a", 0);
};
// (fxSparkle, the magician's sparkle, moved to shared/look/fx.ts on its first reuse, Kafli 6: re-exported here)
export { fxSparkle } from "../../shared/look/fx";
/** a pulse ring (256 x 256), laid flat on the map at a line's end: a warm orange ring with an ink rim, opening out
 *  and thinning with its phase ph (0..1) */
export const fxRing = (p: Pen, ph: number) => {
  const g = p.g, r = 30 + 90 * ph, w = 20 * (1 - 0.6 * ph);
  g.lineWidth = w + 8; g.strokeStyle = `rgba(42,36,40,${0.85 * (1 - ph)})`; g.beginPath(); g.arc(128, 128, r, 0, 6.2832); g.stroke();
  g.lineWidth = w; g.strokeStyle = `rgba(255,150,60,${1 - ph})`; g.beginPath(); g.arc(128, 128, r, 0, 6.2832); g.stroke();
};
/** a little puff of breath (128 x 96): three soft white lobes with a thin ink line */
export const fxBreath = (p: Pen) => {
  for (const [x, y, r] of [[40, 52, 22], [66, 40, 26], [92, 54, 20]] as const) p.ell(x, y, r, r * 0.85, "#f6f8fb", 4);
  for (const [x, y, r] of [[40, 52, 22], [66, 40, 26], [92, 54, 20]] as const) p.ell(x, y, r - 3, r * 0.85 - 3, "#f6f8fb", 0);
};
/** a soft haze of coal smoke (512 x 256): dark grey-brown blots fading out at the edges */
export const fxSmog = (p: Pen, seed: number) => {
  const g = p.g;
  for (let k = 0; k < 12; k++) {
    const x = 60 + 390 * r1(seed + k), y = 90 + 80 * r1(seed + k + 20), r = 60 + 50 * r1(seed + k + 40), gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(52,46,50,0.55)"); gr.addColorStop(1, "rgba(52,46,50,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};
/** water rushing down a shaft (64 x 512): long pale-blue and white streaks sliding with the phase */
export const fxRush = (p: Pen, ph: number) => {
  const g = p.g;
  g.fillStyle = "rgba(60,120,190,0.55)"; g.fillRect(8, 0, 48, 512);
  for (let k = 0; k < 7; k++) {
    const x = 12 + k * 7, off = ((r1(k + 11) + ph) % 1) * 160;
    g.strokeStyle = k % 2 ? "rgba(210,236,255,0.9)" : "rgba(255,255,255,0.95)"; g.lineWidth = 3; g.lineCap = "round";
    for (let y = -160 + off; y < 512; y += 160) { g.beginPath(); g.moveTo(x, Math.max(0, y)); g.lineTo(x, Math.min(512, y + 110)); g.stroke(); }
  }
};
/** a towel over a shoulder (drawn on a card in design units): a soft fold of cloth hanging front and back */
export const towelOn = (p: Pen, sx: number, sy: number, u: number, col: string) => {
  const s = sx > 300 ? 1 : -1; // over the shoulder's top, the fold toward the neck, the end hanging down the front
  p.poly([[sx - s * 16 * u, sy - 9 * u], [sx + s * 10 * u, sy - 12 * u], [sx + s * 14 * u, sy + 6 * u], [sx + s * 8 * u, sy + 44 * u], [sx - s * 10 * u, sy + 46 * u], [sx - s * 13 * u, sy + 4 * u]], col, 3.6 * u);
  p.stroke([[sx - s * 9 * u, sy - 3 * u], [sx + s * 7 * u, sy - 5 * u]], 2.4 * u, "rgba(255,255,255,0.75)");
  for (let i = 0; i < 3; i++) p.stroke([[sx + s * (i * 6 - 6) * u, sy + 38 * u], [sx + s * (i * 6 - 5) * u, sy + 45 * u]], 1.6 * u, INK);
};

type P2 = [number, number];
/** a hand over the face (holding the nose, at the mouth): bodyFront draws a reached arm under the head, so this draws
 *  the same arm (reachArm, a teen's shoulder: stand mode) again over it, its hand on `to` (design units) */
export const handOver = (p: Pen, jacket: string, seed: number, facing: number, side: -1 | 1, to: P2) => {
  const H = headBlob(seed, 114, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, chin = 975 - 2.3 * HH, Ta = (0.38 * W) / 1.06, tcx = 300 + 3 * u * facing;
  const [a, k, b] = reachArm([tcx + side * 0.85 * Ta, chin + 0.12 * HH], to, side, u, HH), c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], pts: P2[] = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, s1 = 1 - t; pts.push([s1 * s1 * a[0] + 2 * s1 * t * c[0] + t * t * b[0], s1 * s1 * a[1] + 2 * s1 * t * c[1] + t * t * b[1]]); }
  p.stroke(pts.slice(4), 5.2 * u, mix(jacket, INK, 0.5)); p.dot(b[0], b[1], 6.5 * u);
};

/** a column of coal smoke (128 x 320): soft billows (the steam column's shapes) in a near-black brown-grey, thickest at
 *  its foot, no ink, so a town's columns merge into a pall */
export const fxSmokeCol = (p: Pen, seed: number) => {
  const g = p.g;
  steamBillows(seed).forEach(([x, y, r], i) => {
    const a = 0.9 * (1 - i / 12), gr = g.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r);
    gr.addColorStop(0, `rgba(56,50,50,${a})`); gr.addColorStop(0.6, `rgba(46,42,42,${a * 0.85})`); gr.addColorStop(1, "rgba(46,42,42,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  });
};
/** a wet cloth being rinsed (128 x 96): a white crumpled cloth with a fold, inked */
export const fxCloth = (p: Pen) => {
  p.poly([[14, 40], [52, 18], [96, 26], [118, 52], [92, 80], [40, 78]], "#f4f0e6", 5);
  p.stroke([[40, 44], [70, 36], [96, 50]], 3, "rgba(150,170,190,0.9)");
};
/** speed lines (256 x 64): three pale streaks, thinning to their tails */
export const fxSpeed = (p: Pen) => {
  for (const [y, x0, w] of [[14, 20, 7], [32, 0, 9], [50, 40, 6]] as const) p.poly([[x0, y - w / 2], [256, y - 1], [256, y + 1], [x0, y + w / 2]], "rgba(255,255,255,0.85)", 0);
};
