// Kafli 3's 2D effect drawings (cards; cast.ts places them): the fat inked arrows lying on the ice cap that show it
// creeping out under its own weight, the thermal camera's heat (a hot glow and the wisps of heat leaking out of the
// duvet), a drip of meltwater, a glint, a mist wisp drifting over the slope, and a sweat drop.
import { Pen, INK } from "../../shared/look/toon";

/** a fat arrow pointing up the card (256 x 512): yellow with a paler top edge and a thick ink outline */
export const fxArrow = (p: Pen) => {
  const pts: [number, number][] = [[128, 20], [236, 190], [168, 190], [168, 492], [88, 492], [88, 190], [20, 190]];
  p.poly(pts, "#f2c230", 16);
  p.poly([[128, 58], [196, 166], [150, 166], [150, 470], [128, 470]], "#ffe27a", 0);
};

/** a thermal-camera hot spot (256 x 256): white-yellow core, orange, red, magenta at the rim, fading out */
export const fxHeat = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,250,200,1)"); gr.addColorStop(0.25, "rgba(255,214,60,0.95)"); gr.addColorStop(0.5, "rgba(255,110,30,0.8)");
  gr.addColorStop(0.75, "rgba(220,30,60,0.5)"); gr.addColorStop(1, "rgba(130,20,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};

/** the heat's outer ramp (256 x 256): red in the middle to magenta and violet at its rim, fading out */
export const fxHeatRim = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,70,40,0.9)"); gr.addColorStop(0.45, "rgba(230,30,90,0.7)"); gr.addColorStop(0.8, "rgba(130,20,140,0.35)"); gr.addColorStop(1, "rgba(60,10,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};

/** heat leaking out (256 x 384): a wavy red-orange plume, fading upward */
export const fxHeatWisp = (p: Pen, ph: number) => {
  const g = p.g;
  for (let k = 0; k < 7; k++) {
    const y = 340 - k * 46, x = 128 + 34 * Math.sin(k * 0.9 + ph * 6.283), r = 58 - k * 5, a = 0.55 * (1 - k / 7);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,${120 + k * 12},40,${a})`); gr.addColorStop(1, "rgba(200,30,80,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};

/** a falling drop of meltwater (64 x 96): clear blue with a white glint and an ink rim */
export const fxDrip = (p: Pen) => {
  p.poly([[32, 6], [48, 50], [46, 70], [32, 88], [18, 70], [16, 50]], "#9fd4f2", 4);
  p.ell(27, 62, 5, 9, "#ffffff", 0);
};

/** a star glint (128 x 128): four thin white rays */
export const fxGlint = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#ffffff";
  for (const [w, h] of [[6, 120], [120, 6]] as const) { g.beginPath(); g.ellipse(64, 64, w / 2, h / 2, 0, 0, 7); g.fill(); }
  g.beginPath(); g.arc(64, 64, 10, 0, 7); g.fill();
};

/** a drifting band of mist (512 x 192): soft, its bottom flat, its top lumpy */
export const fxMist = (p: Pen, seed: number) => {
  const g = p.g;
  for (let k = 0; k < 9; k++) {
    // (every puff inside the card, its gradient gone to nothing before the card's edge: no hard-edged veils)
    const x = 100 + k * 39 + 8 * Math.sin(seed * 3 + k), y = 96 - 8 * Math.sin(seed + k * 1.7), r = 54 + 12 * Math.sin(seed * 2 + k);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};

/** a sweat drop (64 x 96): pale blue, ink rim, a glint */
export const fxSweat = (p: Pen) => {
  p.poly([[32, 8], [50, 56], [44, 80], [32, 88], [20, 80], [14, 56]], "#bfe6fb", 5);
  p.stroke([[26, 60], [24, 72]], 4, "#ffffff");
};

/** a little thermal scale bar (96 x 512): white-hot at the top to cold violet, inked, for the corner of row 22 */
export const fxThermalBar = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 20, 0, 492);
  for (const [t, c] of [[0, "#fffbe0"], [0.2, "#ffd23a"], [0.45, "#ff6a1a"], [0.7, "#d81e5a"], [1, "#2a1a6a"]] as const) gr.addColorStop(t, c);
  g.fillStyle = gr; g.fillRect(24, 20, 48, 472);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(24, 20, 48, 472);
};
