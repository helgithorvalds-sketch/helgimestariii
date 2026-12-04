// Kafli 1's painted textures for the street (gata.ts): the asphalt, the pavement's slabs, the garden grass near the
// lens and its macro, the signs (LEIKJABÚÐIN, SLÖKKVISTÖÐ, GRUNNSKÓLI), Leikjabúðin's shop window, the fire station's
// engine doors, the school's window bands, the lamps' pools of light. Every key is this chapter's (akey: "a01:...");
// every sign is spelled in full Icelandic.
import { ctex } from "../../shared/look/paint";
import { budgetMacroTex } from "../../shared/look/macro";
import { akey, SHOP_NAME } from "./geo";

/** a sign: `text` centred on `bg`, as large as fits, in `fg`, with an optional inner border */
export const signTex = (name: string, w: number, h: number, text: string, bg: string, fg: string, o: { border?: string; weight?: number; shadow?: string } = {}) =>
  ctex(akey("sign:" + name), w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = Math.max(4, h * 0.06); g.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16); }
    let s = Math.round(h * 0.6);
    const font = () => `${o.weight ?? 900} ${s}px sans-serif`;
    g.font = font();
    while (g.measureText(text).width > w * 0.86 && s > 8) { s -= 2; g.font = font(); }
    g.textAlign = "center"; g.textBaseline = "middle";
    if (o.shadow) { g.fillStyle = o.shadow; g.fillText(text, w / 2 + s * 0.05, h / 2 + s * 0.09); }
    g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + s * 0.04);
    g.strokeStyle = "rgba(36,23,38,0.6)"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  });

/** asphalt (256 x 256, 4 m a tile): a mid blue-grey with soft patches and a fine speckle; the material colours it */
export const asphaltTex = () => ctex(akey("asphalt"), 256, 256, (g, r) => {
  g.fillStyle = "#c8c6c2"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 12; i++) { const x = r() * 256, y = r() * 256, rad = 20 + r() * 50; g.fillStyle = `rgba(${r() > 0.5 ? "90,92,104" : "230,232,236"},0.1)`; g.beginPath(); g.ellipse(x, y, rad, rad * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(40,42,50,0.18)"; g.fillRect(r() * 256, r() * 256, 2, 2); }
});
/** the pavement's concrete slabs (256 x 256 = 1 m: four slabs of 0.5 m), each a little different, their joints */
export const slabTex = () => ctex(akey("slabs"), 256, 256, (g, r) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 214 + Math.round(r() * 16); g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(i * 128, j * 128, 128, 128); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.14)" : "rgba(60,56,52,0.12)"; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.fillStyle = "rgba(70,64,60,0.45)"; g.fillRect(0, 0, 256, 3); g.fillRect(0, 127, 256, 3); g.fillRect(0, 0, 3, 256); g.fillRect(127, 0, 3, 256);
});
/** garden grass near the lens (256 x 256, 2 m a tile): soft tufts, grey-scale (the material colours it) */
export const grassNearTex = () => ctex(akey("grassNear"), 256, 256, (g, r) => {
  g.fillStyle = "#d6d6d0"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = r() > 0.5 ? "rgba(255,255,250,0.22)" : "rgba(60,64,50,0.2)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - r() * 6); g.stroke(); }
});
/** the grass's macro (the daylight pack's budget): soft broad patches, no rims */
export const grassMacro = () => budgetMacroTex(akey("grassMacro"), "#dcdcd6", [
  { n: 26, rx: [60, 160], ry: [40, 110], rgb: [120, 130, 96], alpha: 0.12 },
  { n: 20, rx: [50, 130], ry: [30, 90], rgb: [236, 232, 214], alpha: 0.1 },
], 0.05);
/** the soft round pool of a street lamp's light on the ground (256 x 256), warm, brightest under the head */
export const poolTex = () => ctex(akey("lampPool"), 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,218,158,1)"); gr.addColorStop(0.3, "rgba(255,200,128,0.62)"); gr.addColorStop(0.65, "rgba(255,186,110,0.2)"); gr.addColorStop(1, "rgba(255,180,100,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

/** a game's box seen through a window or on a shelf: a coloured cover with a simple emblem and a title band */
export const paintGameCover = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, i: number) => {
  const COVERS = ["#c8402f", "#2f5d8f", "#3f8a6a", "#e9a23a", "#6a4a9a", "#1f2c5c", "#d9553f", "#2f8a8a", "#b8402e", "#f2c230"];
  const EMB = ["#ffd23f", "#f4efe3", "#ff8a5a", "#7fd0ff", "#ffe2c2", "#ffb347"];
  const c = COVERS[i % COVERS.length], e = EMB[(i * 7 + 3) % EMB.length];
  g.fillStyle = c; g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(x, y, w * 0.18, h);
  g.fillStyle = "#f4efe3"; g.fillRect(x, y, w, h * 0.12);              // the platform band on top
  g.fillStyle = e;
  const cx = x + w / 2, cy = y + h * 0.56, r = Math.min(w, h) * 0.28;
  switch (i % 4) {
    case 0: g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); break;
    case 1: g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(cx + r * 0.35, cy - r * 0.2, r * 0.7, 0, 7); g.fill(); break;
    case 2: g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r * 0.9, cy + r * 0.8); g.lineTo(cx - r * 0.9, cy + r * 0.8); g.closePath(); g.fill(); break;
    default: g.fillRect(cx - r * 0.8, cy - r * 0.5, r * 1.6, r); g.fillStyle = c; g.fillRect(cx - r * 0.5, cy - r * 0.2, r * 0.3, r * 0.3); g.fillRect(cx + r * 0.2, cy - r * 0.2, r * 0.3, r * 0.3);
  }
  g.fillStyle = "rgba(36,23,38,0.55)"; g.fillRect(x + w * 0.12, y + h * 0.84, w * 0.76, h * 0.06); // the title
  g.strokeStyle = "rgba(36,23,38,0.8)"; g.lineWidth = Math.max(1.5, w * 0.04); g.strokeRect(x, y, w, h);
};

/** Leikjabúðin's shop window (1024 x 512 = 7 x 3.5 m): the shop's warm inside behind the glass, its shelves of games, a
 *  poster (NÝIR LEIKIR), the window's frame and a soft sky reflection; also the emissive mask at dusk */
export const shopWindowTex = () => ctex(akey("shopWindow"), 1024, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4a5f7a"); gr.addColorStop(1, "#2f3d55");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // the shelves inside, rows of game boxes
  for (let row = 0; row < 3; row++) {
    const y = 120 + row * 110;
    g.fillStyle = "#7a5638"; g.fillRect(40, y + 80, 940, 12);
    for (let i = 0, x = 50; x < 960; i++) { const w = 46 + Math.round(r() * 8); paintGameCover(g, x, y + 10, w, 68, i + row * 5); x += w + 8; }
  }
  // the poster in the window
  g.fillStyle = "#ffd23f"; g.fillRect(700, 30, 250, 150); g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(700, 30, 250, 150);
  g.fillStyle = "#c8402f"; g.font = "900 44px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NÝIR", 825, 80); g.fillText("LEIKIR", 825, 132);
  // a soft reflection of the sky across the glass
  g.fillStyle = "rgba(220,235,255,0.16)"; g.beginPath(); g.moveTo(80, 0); g.lineTo(300, 0); g.lineTo(120, 512); g.lineTo(-100, 512); g.closePath(); g.fill();
  g.fillStyle = "rgba(220,235,255,0.1)"; g.beginPath(); g.moveTo(420, 0); g.lineTo(500, 0); g.lineTo(340, 512); g.lineTo(260, 512); g.closePath(); g.fill();
  // the frame and its mullion
  g.strokeStyle = "#f4f0e6"; g.lineWidth = 20; g.strokeRect(10, 10, 1004, 492); g.fillStyle = "#f4f0e6"; g.fillRect(506, 0, 12, 512);
  g.strokeStyle = "rgba(36,23,38,0.6)"; g.lineWidth = 5; g.strokeRect(2, 2, 1020, 508);
});
/** the shop's glass door (256 x 512): the inside through it, a handle, a little OPIÐ card */
export const shopDoorTex = () => ctex(akey("shopDoor"), 256, 512, (g) => {
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 256, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4a5f7a"); gr.addColorStop(1, "#2f3d55");
  g.fillStyle = gr; g.fillRect(22, 22, 212, 468);
  g.fillStyle = "#ffffff"; g.fillRect(70, 130, 116, 50); g.fillStyle = "#2f7a4e"; g.font = "900 34px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("OPIÐ", 128, 156);
  g.fillStyle = "#c9c4b8"; g.fillRect(196, 240, 14, 90);
  g.strokeStyle = "rgba(36,23,38,0.6)"; g.lineWidth = 5; g.strokeRect(2, 2, 252, 508);
});
/** the shop's sign (2048 x 256): LEIKJABÚÐIN in yellow on navy, a game pad either side */
export const shopSignTex = () => ctex(akey("shopSign"), 2048, 256, (g) => {
  g.fillStyle = "#1f2c5c"; g.fillRect(0, 0, 2048, 256);
  g.strokeStyle = "#ffd23f"; g.lineWidth = 10; g.strokeRect(18, 18, 2012, 220);
  g.font = "900 168px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#c8402f"; g.fillText(SHOP_NAME, 1024 + 8, 140 + 10);
  g.fillStyle = "#ffd23f"; g.fillText(SHOP_NAME, 1024, 140);
  for (const x of [150, 1898]) { // a game pad
    g.fillStyle = "#f4efe3"; g.beginPath(); g.ellipse(x, 128, 92, 54, 0, 0, 7); g.fill();
    g.fillStyle = "#1f2c5c"; g.fillRect(x - 62, 120, 44, 16); g.fillRect(x - 48, 106, 16, 44);
    g.fillStyle = "#c8402f"; g.beginPath(); g.arc(x + 38, 112, 12, 0, 7); g.fill(); g.fillStyle = "#2f8a6a"; g.beginPath(); g.arc(x + 58, 136, 12, 0, 7); g.fill();
  }
});
/** a fire engine's door (256 x 320): red panels with a band of windows */
export const engineDoorTex = () => ctex(akey("engineDoor"), 256, 320, (g) => {
  g.fillStyle = "#c8352b"; g.fillRect(0, 0, 256, 320);
  for (let y = 0; y < 320; y += 40) { g.fillStyle = "rgba(60,10,10,0.25)"; g.fillRect(0, y, 256, 3); }
  g.fillStyle = "#56638f"; for (let i = 0; i < 4; i++) g.fillRect(16 + i * 60, 88, 46, 30);
  g.strokeStyle = "rgba(36,23,38,0.6)"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 314);
});
/** a band of windows on a white concrete wall (512 x 128 = 8 x 2 m): four cross windows (the school's, the fire
 *  station's upper floor) */
export const windowBandTex = (name: string, wall: string, frame: string) => ctex(akey("winBand:" + name), 512, 128, (g) => {
  g.fillStyle = wall; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 4; i++) {
    const x = 22 + i * 124;
    g.fillStyle = frame; g.fillRect(x - 6, 18, 92, 92);
    const gr = g.createLinearGradient(x, 24, x + 80, 104); gr.addColorStop(0, "#6f80a8"); gr.addColorStop(1, "#46557e");
    g.fillStyle = gr; g.fillRect(x, 24, 80, 80);
    g.fillStyle = frame; g.fillRect(x + 37, 24, 6, 80); g.fillRect(x, 58, 80, 6);
    g.strokeStyle = "rgba(220,230,255,0.4)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 8, 100); g.lineTo(x + 34, 30); g.stroke();
  }
});
/** the window bands' glow mask (512 x 128, as windowBandTex): the panes white (lit at dusk, warm), the wall black */
export const windowBandGlowTex = () => ctex(akey("winBandGlow"), 512, 128, (g) => {
  g.fillStyle = "#000000"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 4; i++) { if (i === 2) continue; g.fillStyle = i === 1 ? "#b0b0b0" : "#ffffff"; g.fillRect(22 + i * 124, 24, 80, 80); }
});
