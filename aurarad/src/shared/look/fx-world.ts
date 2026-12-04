// World effect drawings shared by every chapter (moved from Kafli 1's fx.ts on their first reuse, Kafli 4; Kafli 1
// re-exports them): the inked cartoon puff (ash or coal smoke, tone 0; steam, tone 1), the soft billowing steam
// column and the thin swaying steam wisp. The sea's (moved from Kafli 1's fx.ts and cast.ts on their first reuse,
// Kafli 7: its moonlit and sunlit sea, its returning boat): light glinting on rippled water and the path of glints it
// lays toward the lens (seaPath), a whitecap, a boat's foam wake. And a column of inked puffs rising from a source,
// ash or steam (plume, with inkPx, the outline width that keeps one weight on screen: moved from Kafli 1's cast.ts on
// their first reuse, Kafli 6). Every drawing is a pure function of its arguments, so the card pool caches canvases by key.
import * as THREE from "three";
import { Pen } from "./toon";
import { r1, hh } from "../math";
import type { Stage } from "../cast/cards";

type P2 = [number, number];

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

/** a soft steam column (128 x 320), see-through: dense and warm-lit at its foot, thinning to nothing at a lumpy top;
 *  no ink, so neighbouring columns merge into one wall of steam */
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

// ---------------- the sea (moved from Kafli 1, Kafli 7) ----------------
/** foam wake on the water (400 x 400, lying flat): a V of white scallops opening backward (-y) */
export const fxWake = (p: Pen, seed: number) => {
  for (let i = 0; i < 14; i++) {
    const t = i / 13, s = i % 2 ? 1 : -1, x = 200 + s * (20 + 150 * t), y = 60 + 320 * t, r = 16 + 14 * (1 - t) * r1(seed + i);
    p.ell(x, y, r * 1.4, r, "#f4fbff", 3);
  }
  p.ell(200, 50, 40, 26, "#ffffff", 3);
};

/** fire reflected on rippled water (128 x 256, lying flat): stacked horizontal glints, longer near the middle */
export const fxGlints = (p: Pen, seed: number) => {
  for (let i = 0; i < 22; i++) {
    const y = 6 + i * 11.4 + 4 * r1(seed + i), w = 20 + 80 * r1(seed + i + 30) * Math.sin(Math.PI * (0.2 + 0.6 * (i / 22))), x = 64 + (r1(seed + i + 60) - 0.5) * 40;
    p.stroke([[x - w / 2, y], [x - w / 6, y - 1.5], [x + w / 6, y + 1.5], [x + w / 2, y]], 3.5 + 2 * r1(seed + i + 90), "#ffffff");
  }
};

/** a whitecap on the storm sea (256 x 96, lying flat) */
export const fxWhitecap = (p: Pen, seed: number) => {
  for (let i = 0; i < 7; i++) { const x = 30 + 196 * (i / 6), y = 52 + 14 * Math.sin(i * 1.7 + seed); p.ell(x, y, 26 + 10 * r1(seed + i), 12 + 5 * r1(seed + i + 3), "#f1f7fb", 2); }
};

/** light on rippled water (moved from Kafli 1's cast.ts, where it laid the fire's light on the harbour): flat additive
 *  glint cards from (x, z) toward the lens at `cam`, `len` m long, `w` wide, into `out`; at the sea's height, or at `y`
 *  (opt-in, Kafli 7: a lamp's sheen on a wet street) */
export const seaPath = (out: Stage, cam: { pos: THREE.Vector3 }, x: number, z: number, len: number, w: number, tint: [number, number, number], seed: number, opacity = 0.9, y = 0.06) => {
  const dx = cam.pos.x - x, dz = cam.pos.z - z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, n = Math.max(2, Math.round(len / 9));
  for (let k = 0; k < n; k++) {
    const s0 = (len * (k + 0.5)) / n;
    out.fx.push({ key: `glints${(seed + k) % 3}`, cw: 128, ch: 256, draw: (p) => fxGlints(p, (seed + k) % 3), x: x + ux * s0, y, z: z + uz * s0,
      w: w * (1 - 0.35 * (k / n)), h: len / n + 1, flat: true, rot: Math.atan2(-ux, -uz), mode: "add", tint, opacity: opacity * (1 - 0.5 * (k / n)) });
  }
};

// ---- the inked puff's column (moved from Kafli 1's cast.ts on their first reuse, Kafli 6: the power plant's steam;
// Kafli 1 re-exports them). What they read of a chapter's cast context: the lens (its position and right vector), the
// film time, the stage they add to, and kpx (full-frame screen px per metre at 1 m from the lens: 1920 / 2 tan(fov/2)) ----
export type InkCtx = { cam: { pos: THREE.Vector3 }; kpx: number };
export type PlumeCtx = InkCtx & { cam: { pos: THREE.Vector3; right: THREE.Vector3 }; t: number; out: Stage };
/** outline width (canvas px) that draws ~`target` px on the full frame for a card `size` m wide drawn on `canvas` px */
export const inkPx = (c: InkCtx, x: number, y: number, z: number, size: number, canvas: number, target = 3.2) => {
  const d = Math.max(1, Math.hypot(x - c.cam.pos.x, y - c.cam.pos.y, z - c.cam.pos.z)), screen = (size * c.kpx) / d;
  return Math.round(Math.max(1.5, Math.min(18, (target * canvas) / Math.max(1, screen))) * 2) / 2;
};
export type PlumeOpts = { soft?: number; spread?: number; lean?: number };
/** a column of inked cartoon puffs rising from (x, y, z): ash plume (tone 0) or steam (tone 1); bot / top = tint at the
 *  foot (lit by the fire) and the head of the column. Puffs are drawn back to front so the column reads as one cloud.
 *  The outline keeps one weight on screen whatever the puff's size or distance. opts.soft = see-through opacity. */
export const plume = (c: PlumeCtx, x: number, y: number, z: number, n: number, H: number, size: number, tone: number, bot: [number, number, number], top: [number, number, number], seed: number, rate = 0.05, opts: PlumeOpts = {}) => {
  const ps: { u: number; k: number }[] = [];
  for (let k = 0; k < n; k++) ps.push({ u: (c.t * rate + k / n + hh(k, seed) * 0.3) % 1, k });
  ps.sort((a, b) => b.u - a.u);
  for (const { u, k } of ps) {
    const side = (hh(k, seed + 1) - 0.5) * 2, sz = size * (0.55 + 1.1 * u) * (0.8 + 0.4 * hh(k, seed + 3)), tint = bot.map((v, i) => v + (top[i] - v) * Math.min(1, u * 1.6)) as [number, number, number];
    const toward = 0.4 + 0.02 * k, spread = size * (0.25 + 0.85 * u) * side * (opts.spread ?? 1), lean = H * 0.28 * u * u * (opts.lean ?? 1); // wind leans the head
    const big = size > 30, cw = big ? 512 : 256, ch = big ? 448 : 224;
    const px = x + c.cam.right.x * (spread + lean) + (c.cam.pos.x - x) * 0.002 * toward, py = y + H * u + 0.12 * size * Math.sin(k * 2.3);
    const pz = z + c.cam.right.z * (spread + lean) + (c.cam.pos.z - z) * 0.002 * toward, ink = inkPx(c, px, py, pz, sz, 256);
    c.out.fx.push({ key: `puff${tone > 0.5 ? 1 : 0}|${k % 4}|${ink}`, cw, ch, draw: (p) => { if (big) p.g.scale(2, 2); fxPuff(p, tone, k % 4, ink); }, x: px, y: py, z: pz,
      w: sz, h: sz * 0.875, tint, rot: side * 0.2, ...(opts.soft ? { mode: "soft" as const, opacity: opts.soft * Math.min(1, (1 - u) * 4) } : {}) });
  }
};
