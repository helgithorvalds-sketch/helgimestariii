// The painted views through the window of the shared set `stofa` (Amma's living room on Heimaey): flat shapes with
// ink lines, like the boards. The summer day (moved from Kafli 1's fx.ts on its first reuse, Kafli 7; Kafli 1
// re-exports it). Every drawing is a pure function of its Pen.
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
