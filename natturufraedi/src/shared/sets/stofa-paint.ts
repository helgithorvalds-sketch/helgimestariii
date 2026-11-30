// The painted views through the window of the shared set `stofa` (Amma's living room on Heimaey): flat shapes with
// ink lines, like the boards. The summer day (moved from Kafli 1's fx.ts on its first reuse, Kafli 7; Kafli 1
// re-exports it) and the same view by night (Kafli 7): the harbour dark under the moon, Heimaklettur a black
// silhouette, the town's windows and street lamps and the quay's lights warm, their streaks on the water. Every
// drawing is a pure function of its Pen.
import { Pen } from "../look/toon";
import { r1 } from "../math";

/** Heimaey seen from Amma's window today (1024 x 768): summer sky, the harbour, Heimaklettur, red-brown Eldfell with
 *  green slopes over the coloured roofs. Painted flat with ink lines, like the boards. */
export const fxWindowView = (p: Pen) => {
  const g = p.g, W = 1024, H = 768;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, "#5a96dc"); sky.addColorStop(1, "#bcd6ef");
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (const [x, y, s] of [[180, 120, 1], [700, 90, 1.3], [930, 170, 0.8]] as const) for (const [dx, dy, r] of [[0, 0, 46], [44, -16, 56], [96, 2, 42]] as const) p.ell(x + dx * s, y + dy * s, r * s, r * 0.72 * s, "#ffffff", 0);
  g.fillStyle = "#3f7fb8"; g.fillRect(0, H * 0.56, W, H * 0.44);                    // sea
  p.poly([[0, 300], [80, 210], [190, 170], [300, 200], [360, 290], [380, 440], [0, 440]], "#6f9e48", 7);          // Heimaklettur
  p.poly([[60, 330], [120, 300], [200, 330], [230, 440], [40, 440]], "#7d8a4a", 0);
  p.stroke([[110, 260], [150, 360]], 6, "#5b4f4a"); p.stroke([[250, 240], [290, 380]], 6, "#5b4f4a");
  p.poly([[560, 470], [700, 250], [770, 232], [820, 250], [960, 470]], "#9a4a32", 7);                              // Eldfell
  p.poly([[560, 470], [640, 360], [700, 400], [760, 340], [860, 380], [960, 470]], "#6f9e48", 0);
  p.poly([[560, 470], [700, 250], [770, 232], [820, 250], [960, 470]], null, 7);
  p.poly([[700, 250], [770, 270], [820, 250], [770, 232]], "#6a3324", 4);
  p.poly([[330, 500], [1024, 470], [1024, 560], [330, 560]], "#7ea85a", 0);                                        // town shore
  const cols = ["#c4473a", "#efe9dc", "#e9bf4c", "#3f6fa8"], roofs = ["#b33a2e", "#3f7a4e"];
  for (let i = 0; i < 16; i++) {
    const x = 360 + i * 42 + 8 * r1(i), y = 492 + 30 * r1(i + 9), w = 30, h = 20;
    p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cols[i % 4], 3);
    p.poly([[x - 4, y], [x + w / 2, y - 14], [x + w + 4, y]], roofs[i % 2], 3);
  }
  g.fillStyle = "#2f5d8f"; g.fillRect(0, 560, W, 6);
  p.poly([[300, 600], [520, 596], [522, 606], [300, 610]], "#b9b4aa", 3);                                          // breakwater
  for (const [x, y, c] of [[420, 640, "#2f5d8f"], [620, 680, "#b8402e"]] as const) { p.poly([[x, y], [x + 70, y], [x + 60, y + 16], [x + 8, y + 16]], c, 4); p.poly([[x + 12, y - 16], [x + 34, y - 16], [x + 34, y], [x + 12, y]], "#f2eee4", 3); }
};

/** a warm light (window, lamp) with a soft halo, on the night view */
const lamp = (p: Pen, x: number, y: number, r: number, core: string, halo: string, a = 0.5) => {
  const g = p.g, gr = g.createRadialGradient(x, y, 0, x, y, r * 4);
  gr.addColorStop(0, `rgba(${halo},${a})`); gr.addColorStop(1, `rgba(${halo},0)`);
  g.fillStyle = gr; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  g.fillStyle = core; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
};
/** a light's broken streak on the dark water below it, toward the window */
const streak = (p: Pen, x: number, y0: number, len: number, w: number, col: string, seed: number) => {
  const g = p.g;
  for (let k = 0; k < 7; k++) {
    const y = y0 + (len * k) / 7 + 4 * r1(seed + k), ww = w * (1 - 0.6 * (k / 7)) * (0.6 + 0.6 * r1(seed + k + 9));
    g.fillStyle = col; g.globalAlpha = 0.75 - 0.08 * k; g.fillRect(x - ww / 2 + 6 * (r1(seed + k + 3) - 0.5), y, ww, 3 + 2 * r1(seed + k + 5));
  }
  g.globalAlpha = 1;
};

/** the same view by night (1024 x 768; Kafli 7, September): a deep blue sky with a moon and a few stars, the sea
 *  near-black blue, Heimaklettur and Eldfell dark silhouettes with a moonlit rim, the town's lit windows and street
 *  lamps warm along the shore, the quay's lights and the two beacons (red, green), their streaks on the water */
export const fxWindowViewNott = (p: Pen) => {
  const g = p.g, W = 1024, H = 768;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, "#0e1a3c"); sky.addColorStop(1, "#2c4176");
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(235,240,255,0.8)"; g.fillRect(1024 * r1(i + 3), 260 * r1(i + 71), 2.5, 2.5); }
  lamp(p, 610, 110, 26, "#f4f2e4", "230,236,255", 0.35);                                                         // the moon
  g.fillStyle = "#16244a"; g.fillRect(0, H * 0.56, W, H * 0.44);                                                  // sea
  const glint = g.createLinearGradient(0, H * 0.56, 0, H); glint.addColorStop(0, "rgba(120,140,200,0.25)"); glint.addColorStop(1, "rgba(120,140,200,0)");
  g.fillStyle = glint; g.fillRect(560, H * 0.56, 100, H * 0.44);                                                  // the moon's path
  p.poly([[0, 300], [80, 210], [190, 170], [300, 200], [360, 290], [380, 440], [0, 440]], "#1d2a3a", 7);          // Heimaklettur
  p.stroke([[80, 212], [190, 172], [300, 202]], 5, "#4a6188");                                                    // its moonlit rim
  p.poly([[560, 470], [700, 250], [770, 232], [820, 250], [960, 470]], "#2a2430", 7);                              // Eldfell
  p.stroke([[700, 252], [770, 234], [820, 252]], 5, "#4a5578");
  p.poly([[330, 500], [1024, 470], [1024, 560], [330, 560]], "#1f2c2a", 0);                                        // town shore
  const cols = ["#7a3a36", "#8a8782", "#86733e", "#2e4366"], roofs = ["#4a2622", "#22382c"];
  for (let i = 0; i < 16; i++) {
    const x = 360 + i * 42 + 8 * r1(i), y = 492 + 30 * r1(i + 9), w = 30, h = 20;
    p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cols[i % 4], 3);
    p.poly([[x - 4, y], [x + w / 2, y - 14], [x + w + 4, y]], roofs[i % 2], 3);
    if (r1(i + 40) < 0.7) { g.fillStyle = "#ffd27a"; g.fillRect(x + 6, y + 6, 7, 7); if (r1(i + 50) < 0.5) g.fillRect(x + 18, y + 6, 7, 7); }
  }
  for (let i = 0; i < 9; i++) lamp(p, 350 + i * 78 + 10 * r1(i + 60), 482 + 18 * r1(i + 61), 3.5, "#fff1c4", "255,196,110", 0.55); // street lamps
  g.fillStyle = "#0c1834"; g.fillRect(0, 560, W, 6);
  p.poly([[300, 600], [520, 596], [522, 606], [300, 610]], "#3c4150", 3);                                          // breakwater
  for (const [x, c, h] of [[330, "#ff5a4a", "255,90,74"], [500, "#5ae07a", "90,224,122"]] as const) { lamp(p, x, 588, 4.5, c, h, 0.6); streak(p, x, 612, 120, 12, c, x); }
  for (let i = 0; i < 6; i++) { const x = 360 + i * 110 + 20 * r1(i + 80); lamp(p, x, 556, 4, "#fff0c0", "255,200,120", 0.5); streak(p, x, 568, 150, 16, "#ffd890", i); } // quay lights
  for (const [x, y] of [[420, 640], [620, 680]] as const) { p.poly([[x, y], [x + 70, y], [x + 60, y + 16], [x + 8, y + 16]], "#232a3c", 4); p.poly([[x + 12, y - 16], [x + 34, y - 16], [x + 34, y], [x + 12, y]], "#5a5e6a", 3); g.fillStyle = "#ffd27a"; g.fillRect(x + 16, y - 12, 6, 6); }
};
