// Kafli 3's painted textures: Ok's rubble ground (grey stones of every size with ink rims, lichen and moss between,
// grey-scale so the vertex colours tint it), the far highland's grain, the dirty old ice of the last patches, and the
// copper plaque: its engraved face and, per state, the mask of the words that light up. Cache keys "k03:...".
import { ctex } from "../../shared/look/paint";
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

/** Ok's rubble (1024 x 1024, a 7 m tile): frost-shattered basalt, big stones and small, each with a lit top and a dark
 *  ink rim, grit between, yellow-green and rust lichen, a few moss cushions. Grey-scale-ish (the vertex colours tint
 *  the large-scale bands: scree, moss, scoria) */
export const rubbleTex = () => ctex(K("rubble"), 1024, 1024, (g, r) => {
  g.fillStyle = "#cbc8c2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const c = 140 + r() * 100; g.fillStyle = `rgba(${c},${c - 4},${c - 8},0.55)`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); } // grit
  for (let i = 0; i < 26; i++) { // moss cushions
    const x = r() * 1024, y = r() * 1024, R = 18 + r() * 40;
    wrap((ox, oy) => { stone(g, r, x + ox, y + oy, R, 0.7); g.fillStyle = "rgba(150,168,104,0.75)"; g.fill(); g.strokeStyle = "rgba(70,84,48,0.7)"; g.lineWidth = 2; g.stroke(); });
  }
  const sizes = [[34, 60], [18, 34], [9, 18]] as const, counts = [24, 90, 260];
  sizes.forEach(([a, b], si) => {
    for (let i = 0; i < counts[si]; i++) {
      const x = r() * 1024, y = r() * 1024, R = a + r() * (b - a), c = 150 + r() * 70, fl = 0.55 + 0.35 * r();
      wrap((ox, oy) => {
        stone(g, r, x + ox, y + oy, R, fl);
        g.fillStyle = `rgb(${c},${c - 3},${c - 6})`; g.fill();
        g.strokeStyle = "rgba(34,26,36,0.42)"; g.lineWidth = si === 2 ? 1.2 : 1.9; g.stroke();
        g.fillStyle = "rgba(255,250,240,0.28)"; g.beginPath(); g.ellipse(x + ox - R * 0.2, y + oy - R * 0.25 * fl, R * 0.5, R * 0.28 * fl, -0.2, 0, 7); g.fill();
        if (si < 2 && r() > 0.55) { g.fillStyle = r() > 0.5 ? "rgba(214,206,96,0.75)" : "rgba(214,124,64,0.6)"; g.beginPath(); g.ellipse(x + ox + R * 0.15, y + oy, R * 0.3, R * 0.2, r() * 3, 0, 7); g.fill(); } // lichen
      });
    }
  });
});

/** Ok's large-scale look (1024 x 1024, sampled by world position at 300 m and 83 m: shared/look/macro.ts): painted,
 *  hard-edged flat shapes with a darker rim, a multiplier over the vertex colours (1 = the palest): pale scree tongues
 *  down the slope, dark basalt rubble fields, moss and lichen cushions, rust-red scoria */
export const okMacroTex = () => ctex(K("okMacro"), 1024, 1024, (g, r) => {
  g.fillStyle = "#c6c4c0"; g.fillRect(0, 0, 1024, 1024);
  const shape = (x: number, y: number, rx: number, ry: number, a: number, fill: string, rim: string) => {
    const n = 9 + Math.floor(r() * 6), k = Array.from({ length: n }, () => 0.7 + 0.55 * r());
    wrap((ox, oy) => {
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const t = ((i % n) / n) * Math.PI * 2, px = Math.cos(t) * rx * k[i % n], py = Math.sin(t) * ry * k[i % n];
        g.lineTo(x + ox + px * Math.cos(a) - py * Math.sin(a), y + oy + px * Math.sin(a) + py * Math.cos(a));
      }
      g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = rim; g.lineWidth = 1.2; g.stroke();
    });
  };
  for (let i = 0; i < 30; i++) shape(r() * 1024, r() * 1024, 40 + r() * 110, 14 + r() * 30, (r() - 0.5) * 3, "rgba(255,252,244,0.32)", "rgba(80,74,70,0.22)"); // pale scree
  for (let i = 0; i < 26; i++) shape(r() * 1024, r() * 1024, 26 + r() * 80, 18 + r() * 50, r() * 3, "rgba(58,56,60,0.2)", "rgba(28,24,30,0.25)"); // dark basalt
  for (let i = 0; i < 22; i++) shape(r() * 1024, r() * 1024, 14 + r() * 46, 10 + r() * 30, r() * 3, "rgba(152,178,104,0.42)", "rgba(66,84,44,0.32)"); // moss
  for (let i = 0; i < 12; i++) shape(r() * 1024, r() * 1024, 20 + r() * 60, 14 + r() * 36, r() * 3, "rgba(206,124,86,0.3)", "rgba(110,56,38,0.25)"); // scoria
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(40,36,40,0.12)"; g.fillRect(r() * 1024, r() * 1024, 3, 3); }
});

/** boulders (512 x 512, a 1.5 m tile): dark basalt with a fine grain and cracks, lichen rosettes in rust, yellow-green
 *  and grey-white */
export const boulderTex = () => ctex(K("boulder"), 512, 512, (g, r) => {
  g.fillStyle = "#8d8a88"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { const c = 90 + r() * 90; g.fillStyle = `rgba(${c},${c - 2},${c - 4},0.5)`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.strokeStyle = "rgba(36,28,38,0.55)"; g.lineCap = "round";
  for (let i = 0; i < 14; i++) { const x = r() * 512, y = r() * 512; g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 120); g.stroke(); }
  for (let i = 0; i < 46; i++) {
    const x = r() * 512, y = r() * 512, R = 6 + r() * 22, col = ["rgba(214,128,62,0.8)", "rgba(196,196,92,0.8)", "rgba(226,224,214,0.75)"][i % 3];
    wrap((ox, oy) => { stone(g, r, x + ox, y + oy, R, 0.8); g.fillStyle = col; g.fill(); g.strokeStyle = "rgba(60,50,40,0.35)"; g.lineWidth = 1.2; g.stroke(); }, 512, 512);
  }
});

/** the far highland (512 x 512, a 60 m tile): grey-brown gravel flats, moss, darker lava fields, as soft flat shapes */
export const highlandTex = () => ctex(K("highland"), 512, 512, (g, r) => {
  g.fillStyle = "#bdb8ae"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    const x = r() * 512, y = r() * 512, R = 14 + r() * 50, col = ["rgba(140,150,104,0.45)", "rgba(110,104,100,0.4)", "rgba(220,214,200,0.35)"][i % 3];
    wrap((ox, oy) => { stone(g, r, x + ox, y + oy, R, 0.6); g.fillStyle = col; g.fill(); }, 512, 512);
  }
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(40,36,40,0.16)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});

/** old dirty glacier ice (512 x 512, a 3 m tile): grey-white with grit bands, cryoconite holes and blue cracks */
export const dirtyIceTex = () => ctex(K("dirtyIce"), 512, 512, (g, r) => {
  g.fillStyle = "#eef2f4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, R = 14 + r() * 40; wrap((ox, oy) => { stone(g, r, x + ox, y + oy, R, 0.7); g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.5)" : "rgba(150,170,190,0.18)"; g.fill(); }, 512, 512); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = "rgba(70,66,66,0.45)"; g.fillRect(r() * 512, r() * 512, 1.5, 1.5); } // grit
  for (let i = 0; i < 260; i++) { g.fillStyle = "rgba(60,56,58,0.55)"; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill(); }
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
export const plaqueFaceTex = () => ctex(K("plaqueFace"), PW, PH, (g, r) => {
  const grd = g.createLinearGradient(0, 0, PW, PH);
  grd.addColorStop(0, "#9a6444"); grd.addColorStop(0.3, "#c08a5e"); grd.addColorStop(0.42, "#e0b68a"); grd.addColorStop(0.55, "#9a623e"); grd.addColorStop(1, "#7a4a30");
  g.fillStyle = grd; g.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,220,170,0.12)" : "rgba(80,30,10,0.1)"; g.fillRect(r() * PW, r() * PH, 2, 2); } // brushed grain
  for (let i = 0; i < 40; i++) { // verdigris from the edges
    const e = i % 4, x = e === 0 ? r() * 40 : e === 1 ? PW - r() * 40 : r() * PW, y = e === 2 ? r() * 40 : e === 3 ? PH - r() * 40 : r() * PH;
    g.fillStyle = "rgba(96,170,140,0.35)"; g.beginPath(); g.ellipse(x, y, 10 + r() * 30, 6 + r() * 20, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "#6e3a1e"; g.lineWidth = 10; g.strokeRect(34, 34, PW - 68, PH - 68);
  g.strokeStyle = "rgba(255,214,170,0.5)"; g.lineWidth = 3; g.strokeRect(42, 42, PW - 84, PH - 84);
  for (const [x, y] of [[70, 70], [PW - 70, 70], [70, PH - 70], [PW - 70, PH - 70]]) {
    g.fillStyle = "#8a4c2a"; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();
    g.strokeStyle = "#3a1e10"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke();
  }
  g.textBaseline = "alphabetic";
  for (const L of layout(g)) {
    g.font = font(L.size, L.kind);
    for (const w of L.words) {
      g.fillStyle = "rgba(255,226,190,0.55)"; g.fillText(w.w, w.x + 1.5, L.y + 2.5); // the cut's lit lower edge
      g.fillStyle = "#3a1c0e"; g.fillText(w.w, w.x, L.y);
    }
  }
  g.strokeStyle = "rgba(58,28,14,0.6)"; g.lineWidth = 3; // rules round the title and above the date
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
