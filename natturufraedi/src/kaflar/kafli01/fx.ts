// 2D effect drawings for the Heimaey eruption, drawn with the cast's Pen (plum ink, flat fills) so fire, steam and
// water sit in the same inked cartoon world. Fire and kvika are painted in plain colours: the cards are tinted HDR
// (> 1) by cast.ts, so the bloom (threshold 1.0) catches them. Every drawing is a pure function of its arguments.
import { Pen } from "../../shared/look/toon";

type P2 = [number, number];
const r1 = (s: number) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };

/** a fire fountain's shapes on its 300 x 1000 canvas for flicker phase ph: the jet's outline (widening upward, a ragged
 *  crown) and its spatter [x, y, r]. Spatter bursts off the crown, never sits inside it: two blobs side by side on the
 *  jet's body read as a pair of eyes. */
export const fountainShape = (ph: number) => {
  const W = 300, H = 1000, n = 22, L: P2[] = [], R: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const v = i / n, y = H - 20 - v * (H - 150);
    const w = 22 + 95 * v ** 0.9 + 18 * Math.sin(v * 17 + ph * 6.3) * v + 10 * Math.sin(v * 41 - ph * 9);
    L.push([W / 2 - w, y]); R.unshift([W / 2 + w * (0.9 + 0.1 * Math.sin(v * 11 + ph * 5)), y]);
  }
  const top: P2[] = []; // ragged crown between the two sides
  for (let k = 1; k < 7; k++) top.push([L[n][0] + ((R[0][0] - L[n][0]) * k) / 7, 150 - 70 * r1(k + ph * 13) - (k % 2 ? 40 : 0)]);
  const outline = [...L, ...top, ...R], rim = [L[n], ...top, R[0]];
  const crownY = (x: number) => {
    for (let i = 1; i < rim.length; i++) if (x <= rim[i][0]) { const [x0, y0] = rim[i - 1], [x1, y1] = rim[i]; return y0 + ((y1 - y0) * (x - x0)) / Math.max(1e-6, x1 - x0); }
    return rim[rim.length - 1][1];
  };
  const spatter: [number, number, number][] = [];
  for (let k = 0; k < 9; k++) {
    const x = 40 + 220 * r1(k * 3 + ph * 7), r = 9 + 10 * r1(k + 2), over = x > rim[0][0] - r && x < rim[rim.length - 1][0] + r;
    const y = 30 + 160 * r1(k * 5 + ph * 11), lift = over ? crownY(Math.max(rim[0][0], Math.min(rim[rim.length - 1][0], x))) - r * 1.15 - 2 : H;
    spatter.push([x, Math.max(r * 1.15 + 3, Math.min(y, lift)), r]);
  }
  return { outline, spatter };
};
/** a lava bomb thrown from a fountain H m tall: u 0..1 through its flight, a -1..1 its side and spread. off = metres
 *  across the fountain card (along the lens's right), dy = metres above the vent; show = drawn at all. A bomb leaves
 *  from the crown's top and is drawn only above the crown or clear of the jet's sides: a pale bomb on the jet's body
 *  reads as an eye (two side by side as a face). */
export const lavaBomb = (u: number, a: number, H: number) => {
  const off = a * 0.35 * H * u, dy = H * (0.95 + 0.6 * u - 1.1 * u * u);
  // clear of the sides = past the jet's widest half-width anywhere: 145 / 300 of the card's 0.3 H + 6 m
  return { off, dy, show: dy > 0 && (dy > 0.97 * H || Math.abs(off) > 0.15 * H + 3) };
};
/** a fire fountain (300 x 1000): a jet of kvika widening upward, ragged top breaking into spatter; ph = flicker phase */
export const fxFountain = (p: Pen, ph: number) => {
  const W = 300, H = 1000, { outline, spatter } = fountainShape(ph);
  p.poly(outline, "#e8431f", 7);
  const mid = outline.map(([x, y]) => [W / 2 + (x - W / 2) * 0.66, y + (H - y) * 0.06] as P2);
  p.poly(mid, "#ff8a1e", 0);
  const core = outline.map(([x, y]) => [W / 2 + (x - W / 2) * 0.32, y + (H - y) * 0.2] as P2);
  p.poly(core, "#fff0a0", 0);
  spatter.forEach(([x, y, r], k) => p.ell(x, y, r, r * 1.15, k % 3 ? "#ff8a1e" : "#fff0a0", 5));
};

/** a flake of ash drifting past the lens (64 x 64): a torn, flat grey scrap, never a round dark dot (on a white splash a
 *  dark dot reads as a pupil) */
export const fxAshFlake = (p: Pen, seed: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, r = 9 + 13 * r1(seed * 11 + i); pts.push([32 + Math.cos(a) * r * 1.25, 32 + Math.sin(a) * r * 0.7]); }
  p.poly(pts, "#6b6468", 0);
  p.poly(pts.map(([x, y]) => [32 + (x - 32) * 0.55 - 3, 32 + (y - 32) * 0.5 - 2] as P2), "#857e82", 0);
};

/** a glowing lava bomb (96 x 96) */
export const fxBomb = (p: Pen) => { p.ell(48, 48, 30, 34, "#ff8a1e", 6); p.ell(42, 42, 14, 16, "#fff0a0", 0); };

/** a soft round glow (256 x 256) for additive halos: white core, smooth fall-off */
export const fxGlow = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(0.6, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};

/** a length of hose-water jet (160 x 64), pointing right: pale blue rope with a white core and a few flying drops.
 *  No ink rim, so overlapping lengths along the arc read as one continuous jet. */
export const fxSpray = (p: Pen, seed: number) => {
  p.stroke([[18, 32], [142, 32]], 30, "#bfe3f6");
  p.stroke([[18, 30], [142, 30]], 13, "#ffffff");
  for (let i = 0; i < 4; i++) p.dot(20 + 120 * r1(seed + i), 32 + (r1(seed + i + 9) > 0.5 ? 1 : -1) * (19 + 8 * r1(seed + i + 3)), 3.5 + 2 * r1(seed + i + 5), "#e6f5fc");
};

/** foam wake on the water (400 x 400, lying flat): a V of white scallops opening backward (-y) */
export const fxWake = (p: Pen, seed: number) => {
  for (let i = 0; i < 14; i++) {
    const t = i / 13, s = i % 2 ? 1 : -1, x = 200 + s * (20 + 150 * t), y = 60 + 320 * t, r = 16 + 14 * (1 - t) * r1(seed + i);
    p.ell(x, y, r * 1.4, r, "#f4fbff", 3);
  }
  p.ell(200, 50, 40, 26, "#ffffff", 3);
};

/** the moon (128 x 128): pale disc, a few soft maria */
export const fxMoon = (p: Pen) => {
  p.ell(64, 64, 54, 54, "#f3f1e4", 0);
  p.ell(48, 52, 14, 11, "#dcdcd0", 0); p.ell(78, 74, 10, 8, "#dcdcd0", 0); p.ell(70, 40, 7, 6, "#e2e2d6", 0);
};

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

/** an inked cartoon cloud puff (256 x 224): 4-5 overlapping lobes, flat fill with a lighter crown and a plum outline.
 *  tone 0 = ash (dark grey-violet), 1 = steam (white); the card tint lights it (orange near the fire). `ink` is the
 *  outline width in canvas px: cast.ts sets it from the card's size on screen, so the line weight stays constant. */
export const fxPuff = (p: Pen, tone: number, seed: number, ink = 8) => {
  const base = tone > 0.5 ? "#f2f2f6" : "#5d5462", top = tone > 0.5 ? "#ffffff" : "#776c7c";
  const lobes: [number, number, number][] = [];
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.95 + 1.1 * (i / 4)), d = 52 + 14 * r1(seed + i);
    lobes.push([128 + Math.cos(a) * d * 1.15, 128 + Math.sin(a) * d * 0.75, 40 + 18 * r1(seed + i + 7)]);
  }
  lobes.push([128, 140, 66]);
  for (const [x, y, r] of lobes) p.ell(x, y, r, r * 0.9, base, ink);
  for (const [x, y, r] of lobes) p.ell(x, y, r - ink * 0.6, r * 0.9 - ink * 0.6, base, 0);
  for (const [x, y, r] of lobes.slice(0, 3)) p.arc(x, y, r * 0.62, r * 0.55, 200, 290, Math.max(3, ink * 0.8), top); // a light crescent on the upper lobes
};

/** a length of fire hose lying on the ground (256 x 32), seen from above: grey canvas with dark edges (never the
 *  mustard of the men's oilskin trousers) */
export const fxHose = (p: Pen) => {
  p.g.fillStyle = "#2b2d31"; p.g.fillRect(0, 4, 256, 24);
  p.g.fillStyle = "#8f9394"; p.g.fillRect(0, 8, 256, 16);
  p.g.fillStyle = "rgba(235,242,245,0.35)"; p.g.fillRect(0, 10, 256, 4);
};

/** where a jet hits the wall (200 x 200): a white splash crown with flying drops, inked thin */
export const fxImpact = (p: Pen, ph: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (1.05 + 0.9 * (i / 14)), r = (i % 2 ? 60 : 88) * (0.85 + 0.25 * r1(i + ph * 7));
    pts.push([100 + Math.cos(a) * r, 150 + Math.sin(a) * r * 0.9]);
  }
  pts.push([170, 160], [30, 160]);
  p.poly(pts, "#e9f6fd", 5);
  p.poly(pts.map(([x, y]) => [100 + (x - 100) * 0.6, 150 + (y - 150) * 0.6] as P2), "#ffffff", 0);
  for (let i = 0; i < 6; i++) p.ell(20 + 160 * r1(i + ph * 3), 20 + 60 * r1(i + 11 + ph), 6 + 5 * r1(i + 5), 8 + 5 * r1(i + 5), "#e9f6fd", 3);
};

/** fire reflected on rippled water (128 x 256, lying flat): stacked horizontal glints, longer near the middle */
export const fxGlints = (p: Pen, seed: number) => {
  for (let i = 0; i < 22; i++) {
    const y = 6 + i * 11.4 + 4 * r1(seed + i), w = 20 + 80 * r1(seed + i + 30) * Math.sin(Math.PI * (0.2 + 0.6 * (i / 22))), x = 64 + (r1(seed + i + 60) - 0.5) * 40;
    p.stroke([[x - w / 2, y], [x - w / 6, y - 1.5], [x + w / 6, y + 1.5], [x + w / 2, y]], 3.5 + 2 * r1(seed + i + 90), "#ffffff");
  }
};

/** a storm wave breaking on the lava wall (256 x 320): a tall white crown of spray over a curling foot, inked thin;
 *  ph = the burst's phase (0 rising .. 1 falling apart) */
export const fxBreaker = (p: Pen, ph: number) => {
  const h = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, ph * 1.4)), pts: P2[] = [];
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI * (1 + i / 18), r = (i % 2 ? 0.62 : 1) * (0.85 + 0.3 * r1(i + ph * 5));
    pts.push([128 + Math.cos(a) * 118 * r, 300 + Math.sin(a) * 280 * h * r]);
  }
  p.poly(pts, "#e9f2f8", 6);
  p.poly(pts.map(([x, y]) => [128 + (x - 128) * 0.62, 300 + (y - 300) * 0.7] as P2), "#ffffff", 0);
  p.poly([[8, 300], [40, 262], [100, 250], [160, 256], [220, 268], [250, 300]], "#cfe2ee", 5);
  for (let i = 0; i < 7; i++) { const x = 30 + 196 * r1(i + ph * 9), y = 300 - 290 * h * (0.7 + 0.3 * r1(i + 4)); p.ell(x, y, 7 + 5 * r1(i), 9 + 5 * r1(i), "#e9f2f8", 3); }
};
/** a rain streak (16 x 128) */
export const fxRain = (p: Pen) => { p.stroke([[8, 6], [8, 122]], 4, "rgba(225,235,245,0.75)"); };
/** a whitecap on the storm sea (256 x 96, lying flat) */
export const fxWhitecap = (p: Pen, seed: number) => {
  for (let i = 0; i < 7; i++) { const x = 30 + 196 * (i / 6), y = 52 + 14 * Math.sin(i * 1.7 + seed); p.ell(x, y, 26 + 10 * r1(seed + i), 12 + 5 * r1(seed + i + 3), "#f1f7fb", 2); }
};
/** a glowing kvika bubble swelling on the lava front (128 x 128): orange skin, a hot yellow core and a split */
export const fxBubble = (p: Pen, ph: number) => {
  const r = 30 + 26 * ph;
  p.ell(64, 70, r, r * 0.9, "#ff7a1e", 5);
  p.ell(58, 62, r * 0.55, r * 0.45, "#ffd75a", 0);
  if (ph > 0.75) p.stroke([[64 - r * 0.4, 56], [64, 66], [64 + r * 0.35, 52]], 5, "#fff3b0");
};

/** a length of jet (160 x 64) with no end caps, so lengths laid end to end read as one continuous tapered stroke (the
 *  card's height sets the taper); a white core and a few drops leaving it */
export const fxJet = (p: Pen, seed: number) => {
  const g = p.g;
  g.fillStyle = "#bfe3f6"; g.fillRect(0, 17, 160, 30);
  g.fillStyle = "#ffffff"; g.fillRect(0, 25, 160, 11);
  for (let i = 0; i < 3; i++) p.dot(20 + 120 * r1(seed + i), 32 + (r1(seed + i + 9) > 0.5 ? 1 : -1) * (20 + 7 * r1(seed + i + 3)), 3 + 2 * r1(seed + i + 5), "#e6f5fc");
};
/** a soft steam column (128 x 320), see-through: dense and warm-lit at its foot, thinning to nothing at a lumpy top;
 *  no ink, so neighbouring columns merge into one wall of steam */
/** the billows of a steam column (x, y, r) on its 128 x 320 canvas: every one stays 10 px inside every edge, so no
 *  billow is ever cut by the card's border (the column thins to a wisp at the top) */
export const steamBillows = (seed: number): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const sway = 8 * Math.sin(i * 1.3 + seed), x = 64 + sway;
    let y = 296 - i * 33 - 6 * r1(seed + i), r = 28 + 10 * r1(seed + i + 4) + i * 1.6;
    r = Math.min(r, 54 - Math.abs(sway), y - 10, 310 - y);
    if (r < 6) break;
    out.push([x, y, r]);
  }
  return out;
};
export const fxSteamCol = (p: Pen, seed: number) => {
  const g = p.g;
  steamBillows(seed).forEach(([x, y, r], i) => { // billows stacked up the column: a bright core, a soft rim, a cool shaded side
    const a = 0.92 * (1 - i / 11);
    const gr = g.createRadialGradient(x - r * 0.25, y - r * 0.25, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.55, `rgba(246,248,252,${a * 0.9})`); gr.addColorStop(0.82, `rgba(214,222,236,${a * 0.55})`); gr.addColorStop(1, "rgba(214,222,236,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  });
};
/** a steam wisp's layers on its 128 x 320 canvas: per strand (three, of different heights) a cool haze and a white strand,
 *  each a filled outline with its blur (px), colour, peak alpha and the y range its alpha fades over (from nothing at the
 *  foot, so a card dipping into the ground or a wall never shows its cut, to nothing at the top). Every point stays two
 *  blur radii inside the canvas (half-widths are clamped near the sides), so no strand is ever cut by the card's edge. */
export const wispLayers = (seed: number) => {
  const out: { blur: number; pts: P2[]; rgb: string; a: number; y0: number; y1: number }[] = [];
  [0, 1, 2].forEach((k) => {
    const r = (n: number) => r1(seed * 7 + k + n);
    const x0 = 64 + 14 * (k - 1) + 6 * (r(0) - 0.5), amp = 9 + 5 * r(3), ph = 6.3 * r(5), top = 9 + 5 * r(9), y1 = 24 + 110 * r(11);
    for (const [blur, wk, a, rgb] of [[6, 1.7, 0.12, "222,230,242"], [2.5, 1, 0.34 - 0.05 * k, "255,255,255"]] as const) {
      const L: P2[] = [], R: P2[] = [], y0 = 320 - 2 * blur - 1;
      for (let y = y0; y >= y1; y -= 5) {
        const v = (y0 - y) / (y0 - y1), x = x0 + amp * v * Math.sin(v * 5.5 + ph) + 3 * Math.sin(v * 13 + ph * 2);
        const hw = Math.max(0.5, Math.min(wk * (1.5 + top * v ** 0.9), x - 2 * blur - 1, 128 - x - 2 * blur - 1));
        L.push([x - hw, y]); R.unshift([x + hw, y]);
      }
      out.push({ blur, pts: [...L, ...R], rgb, a, y0, y1 });
    }
  });
  return out;
};
/** a wisp of steam (128 x 320): thin, swaying, see-through strands that rise from nothing, widen and fade out up high */
export const fxSteamWisp = (p: Pen, seed: number) => {
  const g = p.g;
  for (const { blur, pts, rgb, a, y0, y1 } of wispLayers(seed)) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.22, `rgba(${rgb},${a})`); gr.addColorStop(0.5, `rgba(${rgb},${a * 0.75})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = gr;
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.restore();
  }
};
/** a bulging lobe of kvika (256 x 192): hot orange-yellow, a darker skin cracking over it, inked thin */
export const fxLobe = (p: Pen, seed: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16), r = 1 + 0.12 * Math.sin(i * 2.1 + seed); pts.push([128 - Math.cos(a) * 118 * r, 182 - Math.sin(a) * 150 * r]); }
  pts.push([246, 186], [10, 186]);
  p.poly(pts, "#ff7a1e", 5);
  p.poly(pts.map(([x, y]) => [128 + (x - 128) * 0.66, 186 + (y - 186) * 0.7] as P2), "#ffd75a", 0);
  for (let i = 0; i < 3; i++) { // a few thin dark skin plates riding the bulge, cracking over it
    const x = 60 + 136 * r1(seed + i), y = 96 + 60 * r1(seed + i + 7), w = 16 + 12 * r1(seed + i + 3);
    p.poly([[x - w, y], [x - w * 0.3, y - 8], [x + w * 0.6, y - 6], [x + w, y + 3], [x, y + 8]], "#5a2e24", 2);
  }
  for (let i = 0; i < 4; i++) { const x = 40 + 176 * r1(seed + i + 20); p.stroke([[x, 60 + 30 * r1(seed + i)], [x + 14, 110], [x + 4, 160]], 4, "#fff3b0"); } // hot seams
};
/** a kvika bubble swelling on the lava's face (128 x 128): no ink ring, a dark crust rim, a hot glowing dome, and a split
 *  at the top as it bursts (ph 0..1) */
export const fxBubbleSoft = (p: Pen, ph: number) => {
  const g = p.g, r = 26 + 30 * ph, cx = 64, cy = 74;
  const rim = g.createRadialGradient(cx, cy, r * 0.55, cx, cy, r * 1.08);
  rim.addColorStop(0, "rgba(60,28,22,0.9)"); rim.addColorStop(0.75, "rgba(40,20,18,0.85)"); rim.addColorStop(1, "rgba(40,20,18,0)");
  g.fillStyle = rim; g.beginPath(); g.ellipse(cx, cy, r * 1.08, r * 0.95, 0, 0, Math.PI * 2); g.fill();
  const hot = g.createRadialGradient(cx - 4, cy - 6, 0, cx, cy, r * 0.8);
  hot.addColorStop(0, "#fff3b0"); hot.addColorStop(0.45, "#ffb02e"); hot.addColorStop(1, "rgba(232,67,31,0)");
  g.fillStyle = hot; g.beginPath(); g.ellipse(cx, cy, r * 0.82, r * 0.72, 0, 0, Math.PI * 2); g.fill();
  // (no split line: on a round glowing dome any dark stroke reads as a face; the burst is the spatter cast.ts throws)
};
/** Kári's imaginary jet (320 x 200): a dashed arc out of his fists and "PSSSS!" in cartoon lettering */
export const fxPsss = (p: Pen) => {
  const g = p.g;
  g.setLineDash([16, 14]); p.stroke([[18, 170], [80, 110], [160, 80], [250, 90], [305, 120]], 9, "#ffffff"); g.setLineDash([]);
  g.font = "800 58px 'Plus Jakarta Sans', Inter, sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
  g.lineWidth = 12; g.strokeStyle = "#241726"; g.strokeText("PSSSS!", 190, 58);
  g.fillStyle = "#7cc4ef"; g.fillText("PSSSS!", 190, 58);
};
