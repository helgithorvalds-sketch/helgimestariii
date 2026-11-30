// The painted textures of the shared set `herbergi` (Sóley's room in Akureyri; herbergi.ts builds it): the walls'
// brushed plaster, the floorboards, the rug, the duvet covers (hers and the spares chapter 3 piles on), the posters,
// the curtains, and the view through the window: Eyjafjörður at dusk, autumn or winter. Cache keys "set:herbergi:...".
import { ctex } from "../look/paint";
import { Pen, INK } from "../look/toon";

const K = (name: string) => `set:herbergi:${name}`;
/** draw fn at every wrap of a w x h tile, so a shape across the edge repeats seamlessly */
const wrap = (w: number, h: number, fn: (ox: number, oy: number) => void) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) fn(ox, oy); };

/** brushed plaster (512 x 512, a 1.6 m tile): soft roller marks and flecks over white, coloured by the material */
export const plasterTex = () => ctex(K("plaster"), 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) {
    const x = r() * 512, y = r() * 512, w = 60 + r() * 140, h = 20 + r() * 50, a = r() * 0.5 - 0.25, light = r() > 0.5;
    wrap(512, 512, (ox, oy) => {
      g.save(); g.translate(x + ox, y + oy); g.rotate(a);
      g.fillStyle = light ? "rgba(255,255,255,0.5)" : "rgba(150,150,160,0.08)";
      g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.fill(); g.restore();
    });
  }
  for (let i = 0; i < 1800; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.3)" : "rgba(80,80,90,0.06)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});

/** floorboards (512 x 512, a 2 m tile): honey oak, 8 boards with butt joints, grain and knots */
export const floorTex = () => ctex(K("floor"), 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) {
    const c = 168 + r() * 26; g.fillStyle = `rgb(${c},${Math.round(c * 0.7)},${Math.round(c * 0.46)})`; g.fillRect(0, i * 64, 512, 64);
    for (let k = 0; k < 7; k++) {
      g.strokeStyle = `rgba(110,62,34,${0.12 + 0.08 * r()})`; g.lineWidth = 1.5 + r() * 1.5;
      const y = i * 64 + 6 + k * 8 + r() * 4;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y - 4 + r() * 8, 340, y - 4 + r() * 8, 512, y); g.stroke();
    }
    if (r() > 0.4) { g.fillStyle = "rgba(100,56,30,0.35)"; g.beginPath(); g.ellipse(60 + r() * 400, i * 64 + 20 + r() * 24, 6, 3.5, 0, 0, 7); g.fill(); }
    g.fillStyle = "rgba(58,30,22,0.55)"; g.fillRect(0, i * 64, 512, 2.5);
    const j = ((i * 197) % 380) + 60; g.fillRect(j, i * 64, 2.5, 64);
  }
});

/** the rug (512 x 512, one per rug): a round rag rug in rings of red, cream, mustard and navy */
export const rugTex = () => ctex(K("rug"), 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  const rings = ["#2f4470", "#efe2c6", "#c94a3a", "#e9b949", "#efe2c6", "#2f4470", "#c94a3a", "#efe2c6", "#3f7a6e", "#e9b949"];
  rings.forEach((col, i) => {
    const R = 250 - i * 24;
    g.fillStyle = col; g.beginPath(); g.arc(256, 256, R, 0, 7); g.fill();
    g.strokeStyle = "rgba(40,20,30,0.35)"; g.lineWidth = 2;
    for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283 + i; g.beginPath(); g.arc(256, 256, R - 8, a, a + 0.06); g.stroke(); }
  });
  for (let i = 0; i < 1200; i++) { const a = r() * 6.283, d = r() * 248; g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.1)"; g.fillRect(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 2, 2); }
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.stroke();
});

/** duvet covers (512 x 512, a 0.9 m tile): 0 = Sóley's (dusty coral, cream dots and little stars), 1 = mustard
 *  stripes, 2 = mint checks, 3 = navy with white snowflakes; a stitched seam along the edges of the tile */
export const DUVETS = 4;
export const duvetTex = (v: number) => ctex(K("duvet" + v), 512, 512, (g, r) => {
  const base = ["#d9776a", "#e2b448", "#8fc7b0", "#2f4470"][v % 4];
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  if (v === 0) {
    for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) {
      const o = (y / 64) % 2 ? 32 : 0;
      g.fillStyle = "#f6e6d2"; g.beginPath(); g.arc(x + o + 16, y + 16, 7, 0, 7); g.fill();
      const sx = x + o + 48, sy = y + 46; g.fillStyle = "#f3d27a"; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 - 1.571, R = k % 2 ? 4 : 10; g.lineTo(sx + Math.cos(a) * R, sy + Math.sin(a) * R); }
      g.closePath(); g.fill();
    }
  } else if (v === 1) {
    for (let x = 0; x < 512; x += 64) { g.fillStyle = "#f4ead2"; g.fillRect(x + 6, 0, 18, 512); g.fillStyle = "#c98f2c"; g.fillRect(x + 40, 0, 6, 512); }
  } else if (v === 2) {
    g.fillStyle = "rgba(255,255,255,0.45)";
    for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 28, 512);
    for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 28);
  } else {
    g.strokeStyle = "#f2f4fb"; g.lineWidth = 3; g.lineCap = "round";
    for (let y = 0; y < 512; y += 96) for (let x = 0; x < 512; x += 96) {
      const cx = x + 48 + ((y / 96) % 2) * 24, cy = y + 48;
      for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16); g.stroke(); }
    }
  }
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 512, r() * 512, 2, 2); } // the weave
  g.strokeStyle = "rgba(40,20,30,0.3)"; g.setLineDash([8, 6]); g.lineWidth = 2; g.strokeRect(6, 6, 500, 500); g.setLineDash([]);
});

/** the pillowcases (256 x 256): white cotton with a pale blue piping */
export const pillowTex = () => ctex(K("pillow"), 256, 256, (g, r) => {
  g.fillStyle = "#f5f3ee"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.4)" : "rgba(120,130,160,0.08)"; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.strokeStyle = "#9fc0dc"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248);
});

/** curtains (256 x 512): heavy linen in deep teal with pleat shadows and a mustard band at the hem */
export const curtainTex = () => ctex(K("curtain"), 256, 512, (g) => {
  g.fillStyle = "#2f6f6a"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 32) {
    const gr = g.createLinearGradient(x, 0, x + 32, 0);
    gr.addColorStop(0, "rgba(0,0,0,0.25)"); gr.addColorStop(0.45, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0.25)");
    g.fillStyle = gr; g.fillRect(x, 0, 32, 512);
  }
  g.fillStyle = "#e2b448"; g.fillRect(0, 470, 256, 18);
});

/** posters (384 x 512): 0 = a glacier under a big sky, 1 = an Icelandic horse, 2 = the planets round the sun */
export const posterTex = (k: number) => ctex(K("poster" + k), 384, 512, (g) => {
  const p = new Pen(g);
  g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 384, 512);
  if (k === 0) {
    g.fillStyle = "#7fb6e6"; g.fillRect(24, 24, 336, 300);
    p.poly([[24, 260], [120, 150], [190, 200], [260, 120], [360, 230], [360, 324], [24, 324]], "#5a6f86", 4);
    p.poly([[96, 178], [120, 150], [146, 170], [190, 200], [228, 150], [260, 120], [300, 160], [250, 190], [200, 230], [150, 196], [110, 210]], "#ffffff", 4);
    p.poly([[24, 324], [360, 324], [360, 420], [24, 420]], "#3d4a5a", 4);
    g.fillStyle = "#2f4470"; g.font = "bold 44px 'DejaVu Sans', sans-serif"; g.textAlign = "center"; g.fillText("JÖKLAR", 192, 476);
  } else if (k === 1) {
    g.fillStyle = "#e9b949"; g.fillRect(24, 24, 336, 464);
    p.poly([[110, 380], [120, 260], [170, 220], [250, 214], [290, 170], [318, 182], [306, 230], [280, 250], [282, 380], [262, 380], [252, 300], [160, 300], [140, 380]], "#6e4328", 5);
    p.poly([[288, 172], [262, 140], [236, 150], [258, 200], [290, 190]], "#f2e6d0", 4); // the mane
    p.poly([[110, 262], [74, 300], [86, 330], [120, 300]], "#f2e6d0", 4); // the tail
  } else {
    g.fillStyle = "#1f2a5a"; g.fillRect(24, 24, 336, 464);
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(30 + ((i * 97) % 320), 30 + ((i * 53) % 450), 2, 2); }
    p.ell(70, 256, 40, 40, "#ffc94a", 4);
    [["#c9b08a", 6], ["#e8c37a", 9], ["#4f8fd8", 10], ["#d0603e", 8], ["#d9b07c", 20], ["#e3cf98", 17]].forEach(([c, R], i) => {
      g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 2; g.beginPath(); g.arc(70, 256, 70 + i * 44, -0.7, 0.7); g.stroke();
      p.ell(70 + (70 + i * 44) * Math.cos(0.3 - i * 0.12), 256 + (70 + i * 44) * Math.sin(0.3 - i * 0.12), R as number, R as number, c as string, 3);
    });
  }
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 378, 506);
});

/** the corkboard (512 x 384): cork with pinned notes and photos */
export const corkTex = () => ctex(K("cork"), 512, 384, (g, r) => {
  const p = new Pen(g);
  g.fillStyle = "#c79a62"; g.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,230,190,0.3)" : "rgba(90,50,20,0.3)"; g.fillRect(r() * 512, r() * 384, 2, 2); }
  const notes: [number, number, number, number, string][] = [[40, 40, 120, 110, "#fff07a"], [190, 30, 150, 110, "#ffffff"], [370, 60, 110, 100, "#9fd6f0"], [60, 200, 130, 120, "#ffffff"], [230, 190, 120, 110, "#f7a8b8"], [380, 200, 100, 130, "#fff07a"]];
  notes.forEach(([x, y, w, h, c], i) => {
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((i % 3 - 1) * 0.06);
    p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], c, 3);
    if (c === "#ffffff") { g.fillStyle = ["#7fb6e6", "#9cc46a", "#e8a07a"][i % 3]; g.fillRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 34); }
    else for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(40,40,60,0.5)"; g.fillRect(-w / 2 + 12, -h / 2 + 18 + k * 18, w - 30 - (k % 2) * 20, 4); }
    p.ell(0, -h / 2 + 8, 7, 7, "#d9453c", 2);
    g.restore();
  });
  g.strokeStyle = "#7a5230"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 370);
});

/** Eyjafjörður from Sóley's window (1024 x 768), dusk: the sky deep blue overhead, a rose band over Vaðlaheiði across
 *  the fjord (snow on its top in autumn, white all over in winter), the fjord, the town's roofs and lit windows below,
 *  street lights along the shore. season "haust" | "vetur" */
export const viewTex = (season: string) => ctex(K("view-akureyri-" + season), 1024, 768, (g, r) => {
  const p = new Pen(g), winter = season === "vetur";
  const sky = g.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, winter ? "#0f1a40" : "#1c2c66"); sky.addColorStop(0.55, winter ? "#25387a" : "#3d5aa0");
  sky.addColorStop(0.86, winter ? "#5a6aa8" : "#c98fa6"); sky.addColorStop(1, winter ? "#8a8fc0" : "#f0b48e");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < (winter ? 90 : 40); i++) { g.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * r()})`; const s = 1 + r() * 2; g.fillRect(r() * 1024, r() * 250, s, s); }
  // Vaðlaheiði: a long ridge across the fjord, dark blue-violet, snow on its top (autumn) or all over (winter)
  const ridge: [number, number][] = [[0, 420]];
  for (let x = 0; x <= 1024; x += 32) ridge.push([x, 360 - 40 * Math.sin(x * 0.004 + 0.6) - 18 * Math.sin(x * 0.013) - 8 * Math.sin(x * 0.041)]);
  ridge.push([1024, 470], [0, 470]);
  p.poly(ridge, winter ? "#a9b4d6" : "#3b3f6e", 4);
  const snow: [number, number][] = [];
  for (let x = 0; x <= 1024; x += 32) snow.push([x, 360 - 40 * Math.sin(x * 0.004 + 0.6) - 18 * Math.sin(x * 0.013) - 8 * Math.sin(x * 0.041)]);
  for (let x = 1024; x >= 0; x -= 32) snow.push([x, 360 - 40 * Math.sin(x * 0.004 + 0.6) - 18 * Math.sin(x * 0.013) + (winter ? 120 : 14 + 14 * Math.sin(x * 0.05))]);
  p.poly(snow, winter ? "#e8eef8" : "#d6dcf0", 0);
  // the fjord: dark water with the lights' reflections
  g.fillStyle = winter ? "#1d2650" : "#232c5c"; g.fillRect(0, 462, 1024, 90);
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 462); g.lineTo(1024, 462); g.stroke();
  for (let i = 0; i < 26; i++) { const x = r() * 1024, y = 470 + r() * 70; g.fillStyle = `rgba(255,200,120,${0.25 + 0.3 * r()})`; g.fillRect(x, y, 14 + r() * 24, 2.5); }
  // the far shore's few lights
  for (let i = 0; i < 18; i++) { g.fillStyle = "#ffd890"; g.fillRect(r() * 1024, 452 + r() * 8, 3, 3); }
  // the town below: rows of roofs stepping down to the shore, lit windows, the church's two towers
  const roofs = winter ? ["#e9eef6", "#dde4f0", "#f2f5fa"] : ["#b8402e", "#3f6f5a", "#2f4f7a", "#7a3a3a", "#5a5a6a"];
  for (let row = 0; row < 4; row++) {
    const y0 = 540 + row * 58;
    for (let x = -40 + (row % 2) * 60; x < 1080; x += 100 + (Math.abs(row * 37 + x) % 40)) {
      const w = 70 + (Math.abs(x * 13 + row * 7) % 40), h = 40 + row * 6, wall = ["#e9dcc0", "#c9d6e0", "#efe0b0", "#d8c0b0"][Math.abs(x + row) % 4];
      p.poly([[x, y0 + h], [x, y0 + 12], [x + w, y0 + 12], [x + w, y0 + h]], wall, 3);
      p.poly([[x - 6, y0 + 14], [x + w / 2, y0 - 14], [x + w + 6, y0 + 14]], roofs[Math.abs(Math.floor(x / 10) + row) % roofs.length], 3);
      for (let k = 0; k < 2; k++) if (Math.abs(x + k + row) % 3) { const wx = x + 12 + k * (w - 34), wy = y0 + 22; p.poly([[wx, wy], [wx + 14, wy], [wx + 14, wy + 12], [wx, wy + 12]], "#ffd36a", 2); }
    }
  }
  // Akureyrarkirkja on its hill, to the left: two towers with lit windows
  const cx = 190, cy = 540;
  p.poly([[cx - 60, cy + 30], [cx - 60, cy - 30], [cx + 60, cy - 30], [cx + 60, cy + 30]], "#e8e2d6", 3);
  for (const s of [-1, 1]) {
    p.poly([[cx + s * 40 - 16, cy - 30], [cx + s * 40 - 16, cy - 110], [cx + s * 40 + 16, cy - 110], [cx + s * 40 + 16, cy - 30]], "#ece6da", 3);
    p.poly([[cx + s * 40 - 18, cy - 110], [cx + s * 40, cy - 140], [cx + s * 40 + 18, cy - 110]], "#3f6f5a", 3);
    p.poly([[cx + s * 40 - 5, cy - 90], [cx + s * 40 + 5, cy - 90], [cx + s * 40 + 5, cy - 70], [cx + s * 40 - 5, cy - 70]], "#ffd36a", 1.5);
  }
  // street lights along the shore road
  for (let i = 0; i < 12; i++) { const x = 40 + i * 88; g.fillStyle = "rgba(255,210,130,0.35)"; g.beginPath(); g.arc(x, 520, 14, 0, 7); g.fill(); g.fillStyle = "#fff0c0"; g.beginPath(); g.arc(x, 520, 4, 0, 7); g.fill(); }
});

/** the lamp's warm pool on the wall behind it (256 x 256, alpha 0 at the edge): a soft radial falloff, brightest a
 *  little above the shade, the shade's cut-off a faint darker band under it */
export const poolTex = () => ctex(K("pool"), 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(128, 112, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.6)"); gr.addColorStop(0.65, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});


/** the window's glass (opt-in, Kafli 5; 512 x 512 over the whole window): "clear" a faint cool sheen with two soft
 *  diagonal glints; "frost" the same with frost (héla) grown in from the corners and along the edges: white feathers
 *  branching inward over a milky rim, the middle left clear to see out */
export const paneTex = (kind: "clear" | "frost") => ctex(K("pane-" + kind), 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  g.fillStyle = "rgba(210,226,240,0.06)"; g.fillRect(0, 0, 512, 512);
  for (const [x, w] of [[120, 46], [300, 22]] as const) {
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.save(); g.translate(256, 256); g.rotate(-0.5); g.translate(-256, -256); g.fillStyle = gr; g.fillRect(x, -200, w, 900); g.restore();
  }
  if (kind === "clear") return;
  // the milky rim: thickest in the corners, thinning along the edges toward their middles
  for (const [cx, cy] of [[0, 0], [512, 0], [0, 512], [512, 512]] as const) {
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 230);
    gr.addColorStop(0, "rgba(240,246,252,0.85)"); gr.addColorStop(0.45, "rgba(232,240,250,0.4)"); gr.addColorStop(1, "rgba(232,240,250,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  }
  for (const [x, y, w, h] of [[0, 0, 512, 34], [0, 478, 512, 34], [0, 0, 34, 512], [478, 0, 34, 512]] as const) { g.fillStyle = "rgba(236,243,250,0.35)"; g.fillRect(x, y, w, h); }
  // the feathers: a stem from the rim inward, side branches off it, each branch its own twigs
  g.lineCap = "round";
  const fern = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
    let px = x, py = y;
    const n = 6;
    for (let i = 1; i <= n; i++) {
      const qx = x + Math.cos(a) * (len * i) / n, qy = y + Math.sin(a) * (len * i) / n;
      g.strokeStyle = `rgba(255,255,255,${0.55 + 0.25 * r()})`; g.lineWidth = w * (1 - i / (n + 2));
      g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke();
      if (depth > 0) for (const s of [-1, 1]) if (r() < 0.8) fern(qx, qy, a + s * (0.7 + 0.3 * r()), len * (0.32 + 0.12 * r()) * (1 - i / (n + 1)), w * 0.6, depth - 1);
      px = qx; py = qy;
    }
  };
  for (let i = 0; i < 46; i++) {
    const side = i % 4, t = r() * 512, inward = [Math.PI / 2, -Math.PI / 2, 0, Math.PI][side];
    const [x, y] = [[t, 0], [t, 512], [0, t], [512, t]][side], corner = Math.min(t, 512 - t) < 140 ? 1.6 : 0.8;
    fern(x, y, inward + (r() - 0.5) * 1.1, (40 + 70 * r()) * corner, 3.2, 2);
  }
});
