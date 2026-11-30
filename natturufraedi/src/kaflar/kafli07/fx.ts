// Kafli 7's props and light effects, drawn with the cast's Pen (plum ink, flat fills) so they sit in the inked world:
// what the people hold (a torch, a cardboard box held in both hands, Amma's knitting, her old photo album open at the
// page with one puffling), a torch's beam and the pool it throws, a car's headlight beam on the road, the street's wet
// sheen under a lamp. Every drawing is a pure function of its arguments, so the card pools cache canvases by key.
import { Pen, INK } from "../../shared/look/toon";
import { drawPysja } from "./dyr";

type P2 = [number, number];

/** a torch held in a hand at h (design units), pointing at angle a (canvas radians): a dark grey barrel, a chrome ring
 *  and its bright lens at the far end */
export const torch = (p: Pen, h: P2, a: number, u: number) => {
  const c = Math.cos(a), s = Math.sin(a), L = 34 * u, w = 7 * u;
  const tail: P2 = [h[0] - c * L * 0.35, h[1] - s * L * 0.35], head: P2 = [h[0] + c * L * 0.65, h[1] + s * L * 0.65];
  p.line([tail, head], "#3c3e46", 2 * w);
  p.line([head, [head[0] + c * 6 * u, head[1] + s * 6 * u]], "#c9ced6", 2.6 * w);
  p.ell(head[0] + c * 8 * u, head[1] + s * 8 * u, 1.1 * w, 1.1 * w, "#fff6c8", 3 * u);
  p.dot(h[0], h[1], 5.5 * u, "#ffe2c2");
};
/** a cardboard box held in front at the chest in both hands (design units: its middle cx, top y0, width w): kraft
 *  brown, its flaps open, the dark inside; with `chick` the puffling's head and back peeping over its rim */
export const heldBox = (p: Pen, cx: number, y0: number, w: number, u: number, chick = false) => {
  const h = w * 0.62, d = w * 0.22;
  if (chick) { p.g.save(); p.g.translate(cx, y0 - 6 * u); p.g.scale(0.32 * w / 300, 0.32 * w / 300); p.g.translate(-300, -730); drawPysja(p, { pose: "stand", look: 0.3 }); p.g.restore(); }
  p.poly([[cx - w / 2, y0], [cx + w / 2, y0], [cx + w / 2 - d * 0.4, y0 - d], [cx - w / 2 + d * 0.4, y0 - d]], "#5a4330", 4 * u);
  p.poly([[cx - w / 2, y0], [cx + w / 2, y0], [cx + w / 2, y0 + h], [cx - w / 2, y0 + h]], "#c39a62", 5 * u);
  for (const s of [-1, 1]) p.poly([[cx + s * w / 2, y0], [cx + s * (w / 2 + 16 * u), y0 - 22 * u], [cx + s * (w / 2 - 22 * u), y0 - 26 * u], [cx + s * (w / 2 - 26 * u), y0]], "#b38a56", 4 * u);
  for (const [x, y] of [[-0.22, 0.42], [0, 0.36], [0.22, 0.42]]) p.dot(cx + x * w, y0 + y * h, 3.2 * u, "#3a2a1c");
  for (const s of [-1, 1]) p.dot(cx + s * w / 2, y0 + h * 0.45, 6 * u, "#ffe2c2");
};
/** Amma's knitting in her lap (design units: its middle at (cx, cy)): two needles crossing, the knitted piece hanging
 *  from them in red-and-cream stripes, and a ball of wool beside it with its thread */
export const knitting = (p: Pen, cx: number, cy: number, u: number) => {
  const piece: P2[] = [[cx - 40 * u, cy - 6 * u], [cx + 36 * u, cy - 10 * u], [cx + 32 * u, cy + 34 * u], [cx - 36 * u, cy + 38 * u]];
  p.poly(piece, "#c8402f", 4 * u);
  p.clip(piece, () => { for (let k = 0; k < 4; k++) { const y = cy + k * 11 * u; p.stroke([[cx - 44 * u, y], [cx + 40 * u, y - 3 * u]], 4 * u, "#f4efe3"); } });
  p.poly(piece, null, 4 * u);
  p.stroke([[cx - 56 * u, cy - 26 * u], [cx + 20 * u, cy + 2 * u]], 3.2 * u, "#c9ced6"); p.stroke([[cx + 54 * u, cy - 30 * u], [cx - 18 * u, cy + 2 * u]], 3.2 * u, "#c9ced6");
  p.ell(cx + 66 * u, cy + 36 * u, 18 * u, 16 * u, "#c8402f", 4 * u);
  p.arc(cx + 66 * u, cy + 36 * u, 10 * u, 8 * u, 200, 340, 2.5 * u, "#e86a58");
  p.stroke([[cx + 52 * u, cy + 30 * u], [cx + 34 * u, cy + 18 * u], [cx + 24 * u, cy + 26 * u]], 2 * u, "#c8402f");
};
/** the old photo album open in Amma's lap (design units: its middle at (cx, cy), `W` its half-width): a brown cover,
 *  two cream pages, on the left page four small photos of puffins on the slope, on the right page one photo with a
 *  single puffling */
export const album = (p: Pen, cx: number, cy: number, W: number, u: number) => {
  const H = W * 0.62, k = W / 96;
  p.poly([[cx - W, cy - H], [cx + W, cy - H], [cx + W, cy + H], [cx - W, cy + H]], "#6b4a35", 4 * u);
  for (const s of [-1, 1]) p.poly([[cx, cy - H + 5 * k], [cx + s * (W - 5 * k), cy - H + 2 * k], [cx + s * (W - 5 * k), cy + H - 5 * k], [cx, cy + H - 3 * k]], "#f1e6cc", 2.5 * u);
  const photo = (x: number, y: number, w: number, h: number, n: number) => {
    p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], "#9fc2a0", 2 * u);
    p.poly([[x, y + h * 0.55], [x + w, y + h * 0.4], [x + w, y + h], [x, y + h]], "#6f9a46", 0);
    for (let i = 0; i < n; i++) p.dot(x + w * (0.22 + 0.56 * ((i * 0.37) % 1)), y + h * (0.62 + 0.18 * ((i * 0.61) % 1)), Math.max(2, 3.2 * k), "#4b4852");
  };
  photo(cx - W + 12 * k, cy - H + 12 * k, 32 * k, 24 * k, 7); photo(cx - W + 50 * k, cy - H + 12 * k, 32 * k, 24 * k, 9);
  photo(cx - W + 12 * k, cy + 4 * k, 32 * k, 24 * k, 8); photo(cx - W + 50 * k, cy + 4 * k, 32 * k, 24 * k, 6);
  photo(cx + 16 * k, cy - 30 * k, 64 * k, 52 * k, 0);
  p.g.save(); p.g.translate(cx + 48 * k, cy + 6 * k); p.g.scale(0.07 * k, 0.07 * k); p.g.translate(-300, -800); drawPysja(p, { pose: "stand" }); p.g.restore();
  p.stroke([[cx, cy - H + 3 * k], [cx, cy + H - 3 * k]], 2 * u, INK);
};
/** a beam of light (128 x 512): a soft wedge widening from a bright point at the bottom to the top, for an additive card
 *  standing along the beam (a torch's, a headlight's) */
export const fxBeam = (p: Pen) => {
  const g = p.g;
  for (let y = 0; y < 512; y += 2) {
    const v = y / 512, hw = 6 + 58 * (1 - v), a = 0.65 * v ** 0.6 * (0.35 + 0.65 * (1 - v));
    const gr = g.createLinearGradient(64 - hw, 0, 64 + hw, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(64 - hw, y, 2 * hw, 2);
  }
};
