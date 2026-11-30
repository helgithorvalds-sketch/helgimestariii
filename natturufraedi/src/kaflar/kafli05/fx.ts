// Kafli 5's own drawings, in the cast's pen (plum ink, flat fills): the static spark (a jagged blue-white bolt, the
// flash's star) and the crackle in the hat's wool; the red lopahúfa; the hair standing up with static; snow on a
// parka's shoulders; Kári's open book and his hand mirror; the close-up hand with its pointing finger (rows 8, 9);
// the aurora's green on a window's glass; the moonlight's or the aurora's window-shaped pool on the floor; a light's
// streak on the fjord. Every drawing is a pure function of its arguments, so the card pool caches them by key.
import { Pen, INK, SKIN, mix, shade } from "../../shared/look/toon";
import { r1 } from "../../shared/math";

type P2 = [number, number];

// ---------------- the spark ----------------
/** the spark's jagged path across its 256 x 128 card, left to right, and the forks off it (seeded: four flickers) */
const boltPts = (seed: number) => {
  const pts: P2[] = [[8, 64]];
  for (let i = 1; i < 7; i++) pts.push([8 + (240 * i) / 7, 64 + (i % 2 ? -1 : 1) * (14 + 22 * r1(seed * 7 + i))]);
  pts.push([248, 64]);
  const forks = [2, 4].map((k): P2[] => { const [x, y] = pts[k]; return [[x, y], [x + 18, y + (r1(seed + k) - 0.5) * 50], [x + 34, y + (r1(seed + k + 9) - 0.5) * 60]]; });
  return { pts, forks };
};
const pathOf = (g: CanvasRenderingContext2D, q: P2[], w: number, col: string) => {
  g.strokeStyle = col; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round";
  g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
};
/** the spark as light (256 x 128): the jagged bolt, a blue glow round a white core, its forks; drawn additive and
 *  tinted past 1, so the bloom takes it */
export const fxSpark = (p: Pen, seed: number) => {
  const g = p.g, { pts, forks } = boltPts(seed);
  pathOf(g, pts, 26, "rgba(60,110,255,0.3)"); pathOf(g, pts, 12, "rgba(120,175,255,0.9)"); pathOf(g, pts, 5, "#ffffff");
  for (const f of forks) { pathOf(g, f, 6, "rgba(140,190,255,0.7)"); pathOf(g, f, 2, "#ffffff"); }
};
/** the same bolt as a comic cut-out (256 x 128), for a lit room where light alone washes out on a pale door: plum ink
 *  round a saturated blue body, a white core; drawn with a normal blend (Task 5.1 review 1, O2) */
export const fxSparkInk = (p: Pen, seed: number) => {
  const g = p.g, { pts, forks } = boltPts(seed);
  pathOf(g, pts, 24, INK); for (const f of forks) pathOf(g, f, 13, INK);
  pathOf(g, pts, 15, "#3c78ff"); for (const f of forks) pathOf(g, f, 7, "#3c78ff");
  pathOf(g, pts, 5, "#ffffff"); for (const f of forks) pathOf(g, f, 2.5, "#ffffff");
};
/** the flash's star (256 x 256): eight thin rays round a white core */
export const fxStar = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 60);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(170,205,255,0.7)"); gr.addColorStop(1, "rgba(90,140,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(220,235,255,0.9)"; g.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2, l = i % 2 ? 70 : 120;
    g.lineWidth = i % 2 ? 3 : 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 14, 128 + Math.sin(a) * 14); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke();
  }
};
/** the crackle in the wool (256 x 128): four or five tiny zigzag sparks scattered along a line */
export const fxCrackle = (p: Pen, seed: number) => {
  const g = p.g;
  g.lineCap = "round"; g.lineJoin = "round";
  for (let k = 0; k < 5; k++) {
    const x0 = 20 + 216 * r1(seed * 13 + k), y0 = 30 + 68 * r1(seed * 17 + k), n = 3 + Math.floor(3 * r1(seed + k * 5)), pts: P2[] = [[x0, y0]];
    for (let i = 1; i <= n; i++) pts.push([x0 + (r1(seed + k + i) - 0.5) * 30, y0 + (i % 2 ? -1 : 1) * (6 + 10 * r1(seed * 3 + k + i))]);
    for (const [w, col] of [[8, "rgba(120,170,255,0.5)"], [2.5, "#ffffff"]] as const) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    }
  }
};

// ---------------- the hat, the hair, the snow (drawn on a card, design units) ----------------
/** the red lopahúfa at (x, y) (its brim's middle), w wide, turned rot (radians): a knitted dome, a white band of
 *  pattern at the brim, a white pompom */
export const hufa = (p: Pen, x: number, y: number, w: number, rot = 0) => {
  const g = p.g, u = w / 100;
  g.save(); g.translate(x, y); g.rotate(rot);
  const dome: P2[] = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; dome.push([Math.cos(a) * 50 * u, Math.sin(a) * 42 * u - 6 * u]); }
  dome.push([50 * u, 8 * u], [-50 * u, 8 * u]);
  p.poly(dome, "#c8402f", 4.5 * u);
  p.poly([[-50 * u, -14 * u], [50 * u, -14 * u], [50 * u, 8 * u], [-50 * u, 8 * u]], "#f4efe3", 4 * u);
  for (let i = -4; i <= 4; i++) p.poly([[i * 11 * u, -11 * u], [i * 11 * u + 5 * u, -3 * u], [i * 11 * u, 5 * u], [i * 11 * u - 5 * u, -3 * u]], "#c8402f", 0);
  for (let i = -3; i <= 3; i++) p.stroke([[i * 14 * u, -20 * u], [i * 11 * u, -40 * u]], 2 * u, shade("#c8402f", 0.8)); // the knit's ribs
  p.ell(0, -50 * u, 14 * u, 13 * u, "#f4efe3", 4 * u);
  g.restore();
};
/** hair standing up with static: strands out of the head (centre cx, cy, radius r) all round its top, k (0..1) how far:
 *  wavy, tapering, of uneven length, in loose clumps, two tones of her hair; drawn before the body, so the head hides
 *  their roots */
export const staticHair = (p: Pen, cx: number, cy: number, r: number, k: number, col: string, seed: number) => {
  const dark = shade(col, 0.8);
  for (let i = 0; i < 56; i++) {
    const clump = Math.floor(i / 7), a = -Math.PI * (0.02 + 0.96 * ((clump + 0.5) / 8)) + (r1(seed + i) - 0.5) * 0.4;
    const len = r * (0.18 + 0.72 * k) * (0.5 + 0.65 * r1(seed * 3 + i)), freq = 1.5 + 2.2 * r1(seed * 5 + i), amp = r * (0.035 + 0.05 * r1(seed * 7 + i));
    const pts: P2[] = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10, d = r * 0.74 + (len + r * 0.26) * t, wob = Math.sin(t * Math.PI * freq + i * 1.7) * amp * t;
      pts.push([cx + Math.cos(a) * d - Math.sin(a) * wob, cy + Math.sin(a) * d + Math.cos(a) * wob]);
    }
    const w0 = r * 0.026, c = i % 3 ? col : dark;
    p.stroke(pts.slice(0, 8), w0 + r * 0.022, INK); p.stroke(pts.slice(7), w0 * 0.6 + r * 0.018, INK);
    p.stroke(pts.slice(0, 8), w0, c); p.stroke(pts.slice(7), w0 * 0.6, c);
  }
};
/** snow on a shoulder at (x, y), u design units a percent of the head's width: a few soft clumps */
export const snowClumps = (p: Pen, x: number, y: number, u: number, seed: number) => {
  for (let i = 0; i < 5; i++) {
    const dx = (r1(seed + i) - 0.5) * 30 * u, dy = (r1(seed * 2 + i) - 0.5) * 6 * u - 2 * u, rr = (4 + 4 * r1(seed * 3 + i)) * u;
    p.ell(x + dx, y + dy, rr * 1.3, rr, "#f4f7fb", 1.2 * u);
    p.ell(x + dx + rr * 0.2, y + dy + rr * 0.3, rr * 0.8, rr * 0.45, "#cdd8e6", 0);
  }
};
/** Kári's open book between his hands (a box x0..x1, y0..y1): the red cover behind, two cream pages, lines of print */
export const book = (p: Pen, x0: number, y0: number, x1: number, y1: number) => {
  const m = (x0 + x1) / 2, u = (x1 - x0) / 100;
  p.poly([[x0 - 3 * u, y0 + 4 * u], [m, y0 + 10 * u], [x1 + 3 * u, y0 + 4 * u], [x1 + 3 * u, y1 + 4 * u], [m, y1 + 10 * u], [x0 - 3 * u, y1 + 4 * u]], "#b8402e", 3 * u);
  p.poly([[x0, y0], [m, y0 + 6 * u], [m, y1 + 6 * u], [x0, y1]], "#f6efdc", 2.4 * u);
  p.poly([[m, y0 + 6 * u], [x1, y0], [x1, y1], [m, y1 + 6 * u]], "#f2ead4", 2.4 * u);
  for (let i = 0; i < 6; i++) for (const [a, b] of [[x0 + 7 * u, m - 6 * u], [m + 6 * u, x1 - 7 * u]] as const) {
    const y = y0 + 14 * u + i * ((y1 - y0 - 24 * u) / 6);
    p.stroke([[a, y], [b - (i % 3) * 4 * u, y]], 1.6 * u, "#8a8070");
  }
};
/** Kári's hand mirror at (x, y) (its glass's middle), s its glass's radius: a teal frame, the glass catching the
 *  aurora's green, its handle down to his hand */
export const mirror = (p: Pen, x: number, y: number, s: number) => {
  p.band([[x, y + s * 0.9], [x + s * 0.12, y + s * 2.2]], "#2f6f68", s * 0.28, s * 0.08, "round");
  p.ell(x, y, s * 1.12, s * 1.25, "#2f8a7a", s * 0.1);
  p.ell(x, y, s * 0.92, s * 1.05, "#cfe8e6", 0);
  p.ell(x - s * 0.25, y - s * 0.3, s * 0.45, s * 0.6, "#a8f0c8", 0);
  p.stroke([[x - s * 0.55, y + s * 0.1], [x - s * 0.1, y - s * 0.55]], s * 0.12, "#ffffff");
};

// ---------------- the hand close-up (rows 8, 9) ----------------
/** design-space (600 x 1000) points of the pointing hand: where its fingertip is (the card stands so that it sits a
 *  centimetre off the handle) */
export const HAND_TIP: P2 = [96, 470];
/** the close-up hand (600 x 1000 design; the hand about 330 units long): Sóley's cream lopapeysa sleeve coming in from
 *  the right with its navy and red band at the cuff, a mitten-round hand, the index finger pointing left, the thumb
 *  tucked; plum ink, a soft shade crescent on the light's far side */
export const drawHand = (p: Pen, light = -2.1) => {
  const skinS = mix(SKIN, "#c98f7a", 0.35), shadeC = mix(SKIN, "#b07a6e", 0.5);
  // a filled shape shaded away from the key (as the cast's), then its ink outline
  const shape = (pts: P2[], base: string, w: number) => { p.gradFill(pts, base, base === SKIN ? shadeC : shade(base, 0.72), light, 0.3); p.poly(pts, null, w); };
  // the sleeve
  shape([[600, 410], [430, 432], [400, 470], [416, 560], [600, 590]], "#efe6d2", 6);
  p.poly([[430, 432], [452, 428], [470, 566], [416, 560], [400, 470]], "#2f4470", 0);
  p.poly([[452, 428], [462, 427], [478, 566], [470, 566]], "#d9553f", 0);
  for (let i = 0; i < 6; i++) p.stroke([[520 + i * 14, 418 - i], [526 + i * 14, 582 - i]], 2, shade("#efe6d2", 0.85));
  // the hand: a round fist, the finger out to the left, the thumb along it
  const fist: P2[] = [];
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2; fist.push([330 + Math.cos(a) * 92 + (Math.cos(a) < 0 ? -10 : 0), 505 + Math.sin(a) * 70]); }
  shape(fist, SKIN, 6);
  shape([[250, 452], [HAND_TIP[0] + 18, HAND_TIP[1] - 18], [HAND_TIP[0] - 2, HAND_TIP[1] - 8], [HAND_TIP[0] - 4, HAND_TIP[1] + 10], [HAND_TIP[0] + 16, HAND_TIP[1] + 20], [258, 498]], SKIN, 6);
  p.ell(HAND_TIP[0] + 24, HAND_TIP[1] - 4, 10, 6, "#ffd9d0", 0); // the nail
  shape([[300, 520], [236, 512], [226, 532], [300, 548]], SKIN, 5);                                    // the thumb
  for (const y of [530, 552]) p.stroke([[286, y], [330, y + 4]], 3.5, skinS);                          // the folded fingers
  p.stroke([[262, 560], [400, 566]], 4, skinS);
};

// ---------------- light on things ----------------
/** the aurora's green on a window's glass (512 x 512): soft curtains of green from the top, their lower borders brighter */
export const fxGlassAurora = (p: Pen, seed: number) => {
  const g = p.g;
  for (let i = 0; i < 4; i++) {
    const x = 60 + 120 * i + 60 * r1(seed + i), w = 60 + 70 * r1(seed * 2 + i), y = 140 + 160 * r1(seed * 3 + i);
    const gr = g.createLinearGradient(0, y - 200, 0, y);
    gr.addColorStop(0, "rgba(40,180,140,0)"); gr.addColorStop(0.8, "rgba(80,230,140,0.35)"); gr.addColorStop(1, "rgba(180,255,190,0.6)");
    g.fillStyle = gr; g.fillRect(x - w / 2, y - 200, w, 200);
  }
};
/** a window's light thrown on the floor (512 x 512): the four panes' bright shapes with the cross of the frame dark
 *  between them, soft at the edges (tinted blue for the moon, green for the aurora) */
export const fxWindowPool = (p: Pen) => {
  const g = p.g;
  for (const [x, y, w, h] of [[40, 30, 196, 270], [276, 30, 196, 270], [40, 330, 196, 150], [276, 330, 196, 150]] as const) {
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0.35)");
    g.fillStyle = gr; g.fillRect(x, y, w, h);
  }
};
/** a light's long streak on the dark water (64 x 512): bright and whole at its top, breaking down it into soft ripples
 *  of uneven length and spacing (no two alike: seed) */
export const fxStreak = (p: Pen, seed: number) => {
  const g = p.g;
  for (let y = 0; y < 512; ) {
    const k = 1 - y / 512, h = 3 + 9 * r1(seed * 11 + y), w = 10 + 40 * r1(seed + y) * (0.4 + 0.6 * k), a = (0.2 + 0.7 * r1(seed * 3 + y)) * k ** 0.7;
    const gr = g.createLinearGradient(32 - w / 2, 0, 32 + w / 2, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(32 - w / 2, y, w, h);
    y += h + 2 + 14 * r1(seed * 5 + y) * (1 - 0.6 * k);
  }
};
