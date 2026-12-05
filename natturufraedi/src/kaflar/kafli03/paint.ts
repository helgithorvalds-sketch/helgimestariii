// Kafli 3's painted textures: Ok's rubble ground (grey stones of every size with ink rims, lichen and moss between,
// grey-scale so the vertex colours tint it), the far highland's grain, the dirty old ice of the last patches, and the
// copper plaque: its engraved face and, per state, the mask of the words that light up. Cache keys "k03:...".
import { ctex, rng } from "../../shared/look/paint";
import { budgetMacroTex } from "../../shared/look/macro";
import { key } from "../../shared/kit/batch";
import { PLAQUE_LINES } from "./geo";

const K = (name: string) => key("03", name);
const wrap = (fn: (ox: number, oy: number) => void, w = 1024, h = 1024) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) fn(ox, oy); };

/** a lumpy stone outline round (x, y): n points, radius jittered, flattened by `fl` */
const stone = (g: CanvasRenderingContext2D, r: () => number, x: number, y: number, R: number, fl: number) => {
  const n = 7 + Math.floor(r() * 4), k = Array.from({ length: n }, () => 0.75 + 0.4 * r()), a0 = r() * 6.283;
  g.beginPath();
  for (let i = 0; i <= n; i++) { const t = a0 + ((i % n) / n) * 6.283; g.lineTo(x + Math.cos(t) * R * k[i % n], y + Math.sin(t) * R * k[i % n] * fl); }
  g.closePath();
};

/** an angular shard round (x, y): 4-6 corners, sharp, of radius about R, turned at random */
const shard = (g: CanvasRenderingContext2D, r: () => number, x: number, y: number, R: number) => {
  const n = 4 + Math.floor(r() * 3), a0 = r() * 6.283;
  g.beginPath();
  for (let i = 0; i < n; i++) { const t = a0 + (i / n) * 6.283 + (r() - 0.5) * 0.9, k = 0.6 + 0.55 * r(); g.lineTo(x + Math.cos(t) * R * k, y + Math.sin(t) * R * k * 0.8); }
  g.closePath();
};
/** Ok's rubble (1024 x 1024, a 7 m tile): frost-shattered basalt scree, angular shards of very mixed size packed edge
 *  to edge, low in value contrast; a finer gravel between them; a dark rim (alpha <= 0.12) only on the big ones; the
 *  odd muted lichen. Grey-scale (the vertex colours tint it). The ground fades it to its mean by 60 m */
export const rubbleTex = () => ctex(K("rubble2"), 1024, 1024, (g, r) => {
  g.fillStyle = "#b4b5b7"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 14000; i++) { const c = 150 + r() * 60; g.fillStyle = `rgba(${c},${c},${c + 2},0.6)`; shard(g, r, r() * 1024, r() * 1024, 1.5 + r() * 3); g.fill(); } // gravel
  const sizes = [[30, 52], [16, 30], [8, 16]] as const, counts = [40, 160, 520];
  sizes.forEach(([lo, hi], si) => {
    for (let i = 0; i < counts[si]; i++) {
      const x = r() * 1024, y = r() * 1024, R = lo + r() * (hi - lo), c = 158 + r() * 46, lichen = si < 2 && r() > 0.8;
      wrap((ox, oy) => {
        shard(g, r, x + ox, y + oy, R);
        g.fillStyle = `rgb(${c},${c + 1},${c + 4})`; g.fill();
        if (si === 0) { g.strokeStyle = "rgba(34,30,40,0.12)"; g.lineWidth = 1.6; g.stroke(); }
        if (lichen) { g.fillStyle = r() > 0.5 ? "rgba(176,168,120,0.4)" : "rgba(168,128,104,0.35)"; g.beginPath(); g.ellipse(x + ox, y + oy, R * 0.3, R * 0.22, r() * 3, 0, 7); g.fill(); }
      });
    }
  });
});

/** wet pebbles at the melting edge (1024 x 1024, a 0.9 m tile): rounded stones of mixed grey packed close, dark wet
 *  gaps, a small wet glint on each */
/** the wet pebbles' tile: its base (the gaps) and the stones' grey range (0-255); mid greys, so the wet ground round
 *  the lip reads as wet stones in the sun, not near-black (Task 3.2's row 29 still) */
export const PEBBLES = { base: "#5c5f65", stone: [108, 150] as const }; // (a narrow range: the ground calm, the lip and the water lead)
export const pebbleTex = () => ctex(K("pebbles3"), 1024, 1024, (g, r) => {
  g.fillStyle = PEBBLES.base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) {
    const x = r() * 1024, y = r() * 1024, R = 10 + r() * 34 * r(), c = PEBBLES.stone[0] + r() * (PEBBLES.stone[1] - PEBBLES.stone[0]), tone = r();
    wrap((ox, oy) => {
      g.fillStyle = tone > 0.93 ? `rgb(${c + 12},${c - 2},${c - 8})` : `rgb(${c},${c + 2},${c + 8})`;
      g.beginPath(); g.ellipse(x + ox, y + oy, R, R * (0.6 + 0.3 * tone), tone * 3, 0, 7); g.fill();
      g.strokeStyle = "rgba(20,18,24,0.35)"; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(x + ox - R * 0.3, y + oy - R * 0.3, R * 0.22, R * 0.12, -0.5, 0, 7); g.fill();
    });
  }
});

/** the trickle texture's size (px): 64 across the film, 512 along it (it repeats along v) */
export const TRICKLE_TEX = [64, 512] as const;
/** a run of the trickle's water: a round-capped stroke from (x0, y0) to (x1, y1) (texels), w wide */
export type TrickleRun = { x0: number; y0: number; x1: number; y1: number; w: number; cap: "round" };
/** the trickle's runs down one tile (Task 3.1 review 3: one stream, not beads): long round-capped strokes, each
 *  starting inside the one before it (they overlap, so the film is continuous), with now and then (at most once a
 *  tile) a short break where it slips between pebbles; the last runs past the tile's end into the next */
export const trickleRuns = (): TrickleRun[] => {
  const r = rng(29), [tw, th] = TRICKLE_TEX, out: TrickleRun[] = [];
  let y = 0, breaks = 0, x = tw / 2;
  while (y < th) {
    const l = 100 + r() * 60, w = 38 + r() * 14, x1 = tw / 2 + (r() - 0.5) * 9;
    out.push({ x0: x, y0: y, x1, y1: y + l, w, cap: "round" });
    const brk = breaks < 1 && out.length > 1 && r() > 0.5;
    if (brk) breaks++;
    y += brk ? l + 10 + r() * 10 : l - 22 - r() * 26;
    x = x1;
  }
  return out;
};
/** the trickle's water (64 x 512, along v; its alpha is the water): one see-through film of long overlapping runs
 *  (trickleRuns; their union drawn opaque and then set to one alpha, so no overlap reads darker, no bead), paler
 *  down its middle, a few scattered glints where it catches the sky. The world scrolls it along v per draw */
export const trickleTex = () => ctex(K("trickle5"), TRICKLE_TEX[0], TRICKLE_TEX[1], (g, r) => {
  const [tw, th] = TRICKLE_TEX, runs = trickleRuns();
  const path = (c: CanvasRenderingContext2D, q: TrickleRun, oy: number, k: number) => {
    c.beginPath(); c.moveTo(q.x0, q.y0 + oy);
    c.quadraticCurveTo((q.x0 + q.x1) / 2 + 3 * Math.sin(q.y0), (q.y0 + q.y1) / 2 + oy, q.x1, q.y1 + oy);
    c.lineWidth = q.w * k; c.lineCap = q.cap; c.stroke();
  };
  const layer = (rgb: string, alpha: number, k: number) => {
    const cv = document.createElement("canvas"); cv.width = tw; cv.height = th;
    const c = cv.getContext("2d")!;
    c.strokeStyle = rgb;
    for (const q of runs) for (const oy of [-th, 0, th]) path(c, q, oy, k);
    c.globalCompositeOperation = "destination-in"; c.fillStyle = `rgba(255,255,255,${alpha})`; c.fillRect(0, 0, tw, th);
    g.drawImage(cv, 0, 0);
  };
  g.clearRect(0, 0, tw, th);
  layer("rgb(92,112,128)", 0.62, 1);     // the film: a dark sky-grey (the wet stones show through)
  layer("rgb(132,152,170)", 0.3, 0.45);  // a paler, wider middle (no hard thread: a centre line would read as a road)
  // a few glints, scattered across the film and of uneven size (an even row of them reads as a road's dashes)
  g.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 7; i++) { const x = 14 + r() * 36, y = r() * th, a = 1 + r() * 2.2; g.beginPath(); g.ellipse(x, y, a, a * (1.2 + r() * 2), 0, 0, 7); g.fill(); }
});
/** the foam head where the trickle starts under the lip (128 x 128; u across, v along: dense at v 0, gone by v 1):
 *  small white bubbles and a soft froth, faint */
export const trickleFoamTex = () => ctex(K("trickleFoam"), 128, 128, (g, r) => {
  g.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 90; i++) {
    const v = r() ** 1.8, x = 64 + (r() - 0.5) * 100 * (1 - 0.5 * v), y = v * 120 + 4, R = 1.5 + 4 * r() * (1 - v);
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * (1 - v)})`; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    g.strokeStyle = "rgba(190,214,232,0.6)"; g.lineWidth = 0.8; g.stroke();
  }
});

/** Ok's large-scale look (1024 x 1024, sampled by world position at 300 m and 83 m: shared/look/macro.ts), inside the
 *  daylight pack's texture budget: soft flat shapes, alpha <= 0.15 and no rims, a multiplier over the vertex colours'
 *  broad bands (1 = the palest): pale scree tongues down the slope, dark basalt rubble fields, a little moss, and the
 *  odd rust scoria patch as an accent */
export const okMacroTex = () => budgetMacroTex(K("okMacroSoft"), "#c4c5c8", [ // (a neutral-cool base: no warmth added to the scree)
  { n: 30, rx: [50, 140], ry: [14, 40], rgb: [255, 252, 246], alpha: 0.15, turn: 1.5 }, // pale scree
  { n: 26, rx: [30, 90], ry: [20, 56], rgb: [58, 56, 62], alpha: 0.14 },                // dark basalt
  { n: 16, rx: [18, 50], ry: [12, 32], rgb: [112, 146, 86], alpha: 0.12 },              // moss
  { n: 6, rx: [20, 50], ry: [14, 30], rgb: [190, 120, 88], alpha: 0.1 },                // scoria (sparse)
]);

/** boulders (512 x 512, a 1.5 m tile): grey basalt with a fine grain and a few fine cracks, 10 muted lichen rosettes
 *  (desaturated rust, ochre, grey-green) */
export const boulderTex = () => ctex(K("boulder2"), 512, 512, (g, r) => {
  g.fillStyle = "#8e9094"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) { const c = 110 + r() * 70; g.fillStyle = `rgba(${c},${c + 1},${c + 4},0.45)`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.strokeStyle = "rgba(36,30,40,0.35)"; g.lineCap = "round";
  for (let i = 0; i < 8; i++) { const x = r() * 512, y = r() * 512; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90); g.stroke(); }
  for (let i = 0; i < 10; i++) {
    const x = r() * 512, y = r() * 512, R = 8 + r() * 18, col = ["rgba(160,116,92,0.5)", "rgba(170,154,100,0.5)", "rgba(140,156,130,0.5)"][i % 3];
    wrap((ox, oy) => { for (let k = 0; k < 5; k++) { g.fillStyle = col; g.beginPath(); g.ellipse(x + ox + (r() - 0.5) * R, y + oy + (r() - 0.5) * R, R * 0.4, R * 0.3, r() * 3, 0, 7); g.fill(); } }, 512, 512);
  }
});

/** the big stone close up (1024 x 1024, a 0.5 m tile): basalt grain, small vesicles, fine cracks, a little muted lichen */
export const stoneFaceTex = () => ctex(K("stoneFace"), 1024, 1024, (g, r) => {
  g.fillStyle = "#87898e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40000; i++) { const c = 100 + r() * 80; g.fillStyle = `rgba(${c},${c + 1},${c + 5},0.5)`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, R = 2 + r() * 5; g.fillStyle = "rgba(40,38,46,0.6)"; g.beginPath(); g.ellipse(x, y, R, R * 0.8, 0, 0, 7); g.fill(); g.fillStyle = "rgba(230,230,236,0.35)"; g.beginPath(); g.ellipse(x - 1, y - 1.5, R * 0.6, R * 0.3, 0, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(30,26,36,0.4)"; g.lineCap = "round";
  for (let i = 0; i < 10; i++) { let x = r() * 1024, y = r() * 1024; g.lineWidth = 1.5 + r() * 1.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += 10 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = r() * 1024, y = r() * 1024, R = 20 + r() * 40; for (let k = 0; k < 7; k++) { g.fillStyle = ["rgba(160,116,92,0.4)", "rgba(170,154,100,0.4)", "rgba(140,156,130,0.4)"][i % 3]; g.beginPath(); g.ellipse(x + (r() - 0.5) * R, y + (r() - 0.5) * R, R * 0.35, R * 0.25, r() * 3, 0, 7); g.fill(); } }
});

/** old dirty glacier ice (512 x 512, a 3 m tile): grey-white with grit bands, cryoconite holes and blue cracks */
export const dirtyIceTex = () => ctex(K("dirtyIce2"), 512, 512, (g, r) => {
  g.fillStyle = "#eef2f4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, R = 14 + r() * 40; wrap((ox, oy) => { stone(g, r, x + ox, y + oy, R, 0.7); g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.5)" : "rgba(150,170,190,0.18)"; g.fill(); }, 512, 512); }
  for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(70,66,66,0.3)"; g.fillRect(r() * 512, r() * 512, 1.2, 1.2); } // grit
  for (let i = 0; i < 50; i++) { g.fillStyle = "rgba(60,56,58,0.4)"; g.beginPath(); g.arc(r() * 512, r() * 512, 0.6 + r() * 1.2, 0, 7); g.fill(); } // (few and small: no leopard spots)
  g.strokeStyle = "rgba(80,140,190,0.55)"; g.lineCap = "round";
  for (let i = 0; i < 18; i++) { const x = r() * 512, y = r() * 512, l = 30 + r() * 80; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y + (r() - 0.5) * 30, x + l, y + (r() - 0.5) * 20); g.stroke(); }
});

// ---------------- the plaque ----------------
const PW = 880, PH = 1160;
/** the plaque's lines laid out on its 880 x 1160 face: font size (px) and baseline per line, and each word's box in
 *  the line (the engraved face and the lit mask share this, so the light falls exactly on the letters) */
const layout = (g: CanvasRenderingContext2D) => {
  const out: { size: number; y: number; words: { w: string; x: number; width: number }[]; kind: string }[] = [];
  let y = 116;
  PLAQUE_LINES.forEach((l, i) => {
    const prev = PLAQUE_LINES[i - 1]?.kind, size = l.kind === "title" ? 54 : l.kind === "ppm" ? 58 : l.kind === "date" ? 40 : l.kind === "last" ? 46 : 42;
    if (prev && prev !== l.kind) y += l.kind === "ppm" ? 22 : 30;
    g.font = font(size, l.kind);
    let s = size;
    while (g.measureText(l.text).width > PW - 140 && s > 24) { s -= 2; g.font = font(s, l.kind); }
    const space = g.measureText(" ").width, ws = l.text.split(" ").map((w) => ({ w, width: g.measureText(w).width }));
    const total = ws.reduce((a, b) => a + b.width, 0) + space * (ws.length - 1);
    let x = (PW - total) / 2;
    out.push({ size: s, y, kind: l.kind, words: ws.map((w) => { const o = { w: w.w, x, width: w.width }; x += w.width + space; return o; }) });
    y += s * 1.25;
  });
  return out;
};
const font = (size: number, kind: string) => `${kind === "body" || kind === "last" ? "" : "bold "}${size}px 'DejaVu Serif', serif`;
/** the y (0 top .. 1 bottom of the face) of the plaque's last-sentence lines and of its ppm line (their baselines),
 *  for the cameras */
export const PLAQUE_ROWS = { last: [0.675, 0.725], ppm: 0.86 };

/** the engraved face (880 x 1160): warm copper with a darker rim, verdigris creeping in from the edges, the screw
 *  heads at the corners, a raised border, the letters cut in (dark fill, a light lower edge) */
export const plaqueFaceTex = () => ctex(K("plaqueFace3"), PW, PH, (g, r) => {
  const grd = g.createLinearGradient(0, 0, PW, PH);
  grd.addColorStop(0, "#8e5a3c"); grd.addColorStop(0.32, "#b07a52"); grd.addColorStop(0.45, "#c9966a"); grd.addColorStop(0.6, "#94603e"); grd.addColorStop(1, "#6e4430");
  g.fillStyle = grd; g.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 260; i++) { const y = r() * PH; g.fillStyle = r() > 0.5 ? "rgba(255,226,186,0.07)" : "rgba(60,26,10,0.07)"; g.fillRect(0, y, PW, 1 + r() * 2); } // brushed, across
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,220,170,0.1)" : "rgba(80,30,10,0.1)"; g.fillRect(r() * PW, r() * PH, 2, 2); }
  // oxidised toward the edges: a darker rim, and verdigris creeping in from them and blooming in the field
  const ox = g.createRadialGradient(PW / 2, PH / 2, PH * 0.3, PW / 2, PH / 2, PH * 0.72);
  ox.addColorStop(0, "rgba(40,20,10,0)"); ox.addColorStop(1, "rgba(40,20,10,0.5)");
  g.fillStyle = ox; g.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 70; i++) {
    const e = i % 5, x = e === 0 ? r() * 60 : e === 1 ? PW - r() * 60 : e === 4 ? 80 + r() * (PW - 160) : r() * PW, y = e === 2 ? r() * 60 : e === 3 ? PH - r() * 60 : e === 4 ? 80 + r() * (PH - 160) : r() * PH;
    g.fillStyle = e === 4 ? "rgba(86,160,132,0.2)" : "rgba(86,166,138,0.36)"; g.beginPath(); g.ellipse(x, y, 4 + r() * 12, 3 + r() * 8, r() * 3, 0, 7); g.fill(); // (small: not paint dots)
  }
  g.strokeStyle = "#5a2e18"; g.lineWidth = 10; g.strokeRect(34, 34, PW - 68, PH - 68);
  g.strokeStyle = "rgba(255,214,170,0.45)"; g.lineWidth = 3; g.strokeRect(42, 42, PW - 84, PH - 84);
  for (const [x, y] of [[70, 70], [PW - 70, 70], [70, PH - 70], [PW - 70, PH - 70]]) {
    g.fillStyle = "#7a4428"; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();
    g.strokeStyle = "#2a140a"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke();
  }
  g.textBaseline = "alphabetic";
  for (const L of layout(g)) {
    g.font = font(L.size, L.kind);
    for (const w of L.words) { // cut in: the lit lower lip, the shadowed upper wall, then the floor of the cut
      g.fillStyle = "rgba(255,228,192,0.7)"; g.fillText(w.w, w.x + 3, L.y + 3.5);
      g.fillStyle = "#1c0c06"; g.fillText(w.w, w.x - 1.5, L.y - 1.5);
      g.fillStyle = "#3e1e0e"; g.fillText(w.w, w.x, L.y);
    }
  }
  g.strokeStyle = "rgba(40,18,8,0.65)"; g.lineWidth = 3; // the rule under the title
  g.beginPath(); g.moveTo(180, 226); g.lineTo(PW - 180, 226); g.stroke();
});

/** the lit mask (880 x 1160, white letters on black): the ppm line lit by `line` (0..1, row 6) and the first `words`
 *  words of the last sentence (row 31; the word being lit fades in by its fraction) */
export const plaqueLitTex = (line: number, words: number) => ctex(K(`plaqueLit|${line.toFixed(2)}|${words.toFixed(2)}`), PW, PH, (g) => {
  g.fillStyle = "#000000"; g.fillRect(0, 0, PW, PH);
  g.textBaseline = "alphabetic";
  let n = 0;
  for (const L of layout(g)) {
    g.font = font(L.size, L.kind);
    for (const w of L.words) {
      const k = L.kind === "ppm" ? line : L.kind === "last" ? Math.max(0, Math.min(1, words - n++)) : 0;
      if (k <= 0) continue;
      g.fillStyle = `rgba(255,255,255,${k})`;
      g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = 18;
      g.fillText(w.w, w.x, L.y);
      g.shadowBlur = 0;
    }
  }
});
