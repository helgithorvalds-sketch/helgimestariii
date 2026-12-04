// Kafli 2's painted textures for the supermarket (bud.ts) and the living room's calendar (stofa-extra.ts): the shelves'
// goods, the chilled wall's dairy, the produce in its crates, the floor's vinyl tiles, the belt's rubber, the till's
// screen, the stockroom's concrete and its boxes, the signs. Each takes the cache key it is stored under, so Kafli 3
// and 4 (which build these sets through this chapter, never a copy) keep their textures under their own keys where a
// text differs. Every word on them is Icelandic.
import { ctex } from "../../shared/look/paint";

const INK = "#241726";
/** a sign: `text` centred on `bg`, as large as fits, in `fg`, with an optional inner border */
export const signTex = (key: string, w: number, h: number, text: string, bg: string, fg: string, o: { border?: string; weight?: number; shadow?: string } = {}) =>
  ctex(key, w, h, (g) => {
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

const GOODS = ["#c8402f", "#e9a23a", "#2f5d8f", "#3f8a6a", "#f2c230", "#efe6d2", "#d9553f", "#4a7fb5", "#8a4a3a", "#2f6f73"];
/** one item of goods at (x, y = its foot), w x h: a cereal box, a can, a bottle, a jar or a bag, in colour `c` */
const item = (g: CanvasRenderingContext2D, kind: number, x: number, y: number, w: number, h: number, c: string, c2: string) => {
  g.lineWidth = 3; g.strokeStyle = INK;
  if (kind === 0) { // a box: a band and a round emblem
    g.fillStyle = c; g.fillRect(x, y - h, w, h); g.fillStyle = c2; g.fillRect(x, y - h * 0.62, w, h * 0.2);
    g.fillStyle = "#f4efe3"; g.beginPath(); g.arc(x + w / 2, y - h * 0.3, w * 0.22, 0, 7); g.fill(); g.strokeRect(x, y - h, w, h);
  } else if (kind === 1) { // a can
    g.fillStyle = c; g.fillRect(x, y - h, w, h); g.fillStyle = "#c9ccd2"; g.fillRect(x, y - h, w, h * 0.12); g.fillRect(x, y - h * 0.1, w, h * 0.1);
    g.fillStyle = c2; g.fillRect(x, y - h * 0.62, w, h * 0.22); g.strokeRect(x, y - h, w, h);
  } else if (kind === 2) { // a bottle
    const nw = w * 0.36;
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * 0.6); g.quadraticCurveTo(x, y - h * 0.72, x + (w - nw) / 2, y - h * 0.8); g.lineTo(x + (w - nw) / 2, y - h);
    g.lineTo(x + (w + nw) / 2, y - h); g.lineTo(x + (w + nw) / 2, y - h * 0.8); g.quadraticCurveTo(x + w, y - h * 0.72, x + w, y - h * 0.6); g.lineTo(x + w, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c2; g.fillRect(x + 2, y - h * 0.48, w - 4, h * 0.22); g.fillStyle = "#f4efe3"; g.fillRect(x + (w - nw) / 2, y - h, nw, h * 0.07);
  } else if (kind === 3) { // a jar: a lid
    g.fillStyle = c; g.fillRect(x, y - h * 0.86, w, h * 0.86); g.fillStyle = c2; g.fillRect(x - 2, y - h, w + 4, h * 0.16);
    g.fillStyle = "#f4efe3"; g.fillRect(x + 4, y - h * 0.6, w - 8, h * 0.28); g.strokeRect(x, y - h * 0.86, w, h * 0.86);
  } else { // a bag: a pillow shape
    g.fillStyle = c; g.beginPath(); g.moveTo(x + 4, y); g.quadraticCurveTo(x - 4, y - h / 2, x + 4, y - h); g.lineTo(x + w - 4, y - h); g.quadraticCurveTo(x + w + 4, y - h / 2, x + w - 4, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c2; g.beginPath(); g.ellipse(x + w / 2, y - h * 0.48, w * 0.3, h * 0.2, 0, 0, 7); g.fill();
  }
};
/** a shelf run's goods (1024 x 1024 = 2 m x 2 m, `n` shelves): rows of goods stood face out, a theme per shelf, the
 *  shelf's shadowed back between them, a yellow price strip along each shelf's edge */
export const goodsTex = (key: string, v: number, n = 5) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = "#e9e4d8"; g.fillRect(0, 0, 1024, 1024);
  const rowH = 1024 / n;
  for (let row = 0; row < n; row++) {
    const y1 = (row + 1) * rowH - 16, kind = (row + v) % 5, gr = g.createLinearGradient(0, y1 - rowH + 10, 0, y1 - rowH + 60);
    g.fillStyle = "#cfc8b8"; g.fillRect(0, y1 - rowH + 16, 1024, rowH - 16);
    let x = 10 + r() * 8, i = Math.floor(r() * 10);
    const w0 = [58, 44, 40, 48, 66][kind], h0 = [rowH * 0.78, rowH * 0.5, rowH * 0.8, rowH * 0.46, rowH * 0.66][kind];
    while (x < 1000) {
      const w = w0 + Math.round(r() * 6), h = h0 * (0.92 + 0.1 * r());
      if (x + w > 1014) break;
      const c = GOODS[(i * 3 + row + v) % GOODS.length], c2 = GOODS[(i * 7 + 4 + v) % GOODS.length];
      // the same product in facings of 2-4, then the next
      const run = 2 + Math.floor(r() * 3);
      for (let k = 0; k < run && x + w <= 1014; k++) { item(g, kind, x, y1, w, h, c, c2); x += w + 3; }
      x += 6; i++;
    }
    gr.addColorStop(0, "rgba(0,0,0,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, y1 - rowH + 16, 1024, 50);
    g.fillStyle = "#f2c230"; g.fillRect(0, y1, 1024, 16);
    for (let px = 30 + r() * 30; px < 1000; px += 110 + r() * 40) { g.fillStyle = "#f4efe3"; g.fillRect(px, y1 + 2, 34, 12); g.fillStyle = "#c8402f"; g.fillRect(px + 4, y1 + 5, 18, 5); }
  }
});
/** the chilled wall's dairy (1024 x 512 = 4 m x 2 m, 4 shelves): milk cartons, skyr tubs, cheese, butter */
export const dairyTex = (key: string) => ctex(key, 1024, 512, (g, r) => {
  g.fillStyle = "#e7eef2"; g.fillRect(0, 0, 1024, 512);
  for (let row = 0; row < 4; row++) {
    const y1 = (row + 1) * 128 - 10;
    let x = 8;
    while (x < 1010) {
      const kind = (row + Math.floor(x / 160)) % 4;
      if (kind === 0) { // milk: a carton, white with a blue band and a gable top
        const w = 30, h = 92; if (x + w > 1016) break;
        g.fillStyle = "#f4f6f8"; g.fillRect(x, y1 - h + 10, w, h - 10); g.beginPath(); g.moveTo(x, y1 - h + 10); g.lineTo(x + w / 2, y1 - h); g.lineTo(x + w, y1 - h + 10); g.fill();
        g.fillStyle = r() < 0.5 ? "#2f5d8f" : "#3f8a6a"; g.fillRect(x, y1 - 50, w, 22); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y1 - h + 10, w, h - 10); x += w + 3;
      } else if (kind === 1) { // skyr: small tubs in stacks
        const w = 34, h = 36; if (x + w > 1016) break;
        for (let k = 0; k < 2; k++) { g.fillStyle = ["#e9a23a", "#c8402f", "#4a7fb5", "#f4efe3"][Math.floor(r() * 4)]; g.fillRect(x, y1 - h * (k + 1), w, h - 3); g.fillStyle = "#f4efe3"; g.fillRect(x, y1 - h * (k + 1), w, 6); }
        x += w + 3;
      } else if (kind === 2) { // cheese: yellow wheels' wedges
        const w = 60, h = 40; if (x + w > 1016) break;
        g.fillStyle = "#f2c230"; g.fillRect(x, y1 - h, w, h); g.fillStyle = "#c8402f"; g.fillRect(x, y1 - h, w, 8); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y1 - h, w, h); x += w + 4;
      } else { // butter: gold blocks
        const w = 44, h = 26; if (x + w > 1016) break;
        g.fillStyle = "#e9bf4c"; g.fillRect(x, y1 - h, w, h); g.fillStyle = "#3f8a6a"; g.fillRect(x + 8, y1 - h + 8, w - 16, 10); x += w + 3;
      }
    }
    g.fillStyle = "#c9d2d8"; g.fillRect(0, y1, 1024, 10);
  }
});
/** a crate of produce seen from above (256 x 160): apples, oranges, bananas, cucumbers or potatoes heaped in a crate */
export const produceTex = (key: string, kind: number) => ctex(key, 256, 160, (g, r) => {
  g.fillStyle = "#8a5a35"; g.fillRect(0, 0, 256, 160);
  g.fillStyle = "#6b4a35"; g.fillRect(10, 10, 236, 140);
  const col = ["#c8402f", "#e98a2a", "#f2c230", "#4f7a3a", "#b88a5a"][kind % 5];
  for (let i = 0; i < 70; i++) {
    const x = 20 + r() * 216, y = 20 + r() * 120;
    g.fillStyle = col; g.strokeStyle = "rgba(36,23,38,0.55)"; g.lineWidth = 2;
    if (kind % 5 === 2) { g.beginPath(); g.ellipse(x, y, 26, 8, r() * 0.6 - 0.3, 0, 7); g.fill(); g.stroke(); }
    else if (kind % 5 === 3) { g.beginPath(); g.ellipse(x, y, 22, 7, r() * 3, 0, 7); g.fill(); g.stroke(); }
    else { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(x - 4, y - 4, 4, 0, 7); g.fill(); }
  }
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 250, 154);
});
/** the shop's vinyl floor (256 x 256 = 1.2 m: four pale tiles), a soft speckle */
export const floorTex = (key: string) => ctex(key, 256, 256, (g, r) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = (i + j) % 2 ? 224 : 214; g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(i * 128, j * 128, 128, 128); }
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.14)" : "rgba(70,60,50,0.08)"; g.fillRect(r() * 256, r() * 256, 3, 3); }
  g.fillStyle = "rgba(110,96,84,0.35)"; g.fillRect(0, 0, 256, 2); g.fillRect(0, 127, 256, 2); g.fillRect(0, 0, 2, 256); g.fillRect(127, 0, 2, 256);
});
/** the conveyor belt's rubber (256 x 128, x along the belt): near-black with faint ribs across it */
export const beltTex = (key: string) => ctex(key, 256, 128, (g) => {
  g.fillStyle = "#2c2d33"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "rgba(255,255,255,0.08)"; for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 5, 128);
});
/** the till's screen, toward the cashier (256 x 192): a list of items and a total */
export const tillTex = (key: string) => ctex(key, 256, 192, (g) => {
  g.fillStyle = "#14224a"; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#9fd8f0"; for (let i = 0; i < 5; i++) { g.fillRect(16, 18 + i * 24, 140, 10); g.fillRect(186, 18 + i * 24, 54, 10); }
  g.fillStyle = "#ffd23f"; g.fillRect(16, 150, 224, 24);
  g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 248, 184);
});
/** the stockroom's concrete floor (256 x 256 = 2 m), a few stains */
export const concreteTex = (key: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#b7b3ab"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "90,86,80" : "220,216,208"},0.12)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 20 + r() * 40, 10 + r() * 24, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(50,46,42,0.12)"; g.fillRect(r() * 256, r() * 256, 2, 2); }
});
/** a shipping carton's side (256 x 192): kraft brown, tape, a printed arrow and a product mark */
export const cartonTex = (key: string, v: number) => ctex(key, 256, 192, (g, r) => {
  g.fillStyle = ["#c39a62", "#b88c56", "#cda46c"][v % 3]; g.fillRect(0, 0, 256, 192);
  for (let x = 0; x < 256; x += 8) { g.fillStyle = "rgba(120,84,44,0.07)"; g.fillRect(x, 0, 3, 192); }
  g.fillStyle = "#d9c79a"; g.fillRect(0, 0, 256, 16);
  g.fillStyle = GOODS[(v * 3) % GOODS.length]; g.fillRect(150, 60, 80, 60);
  g.strokeStyle = "#4a3624"; g.lineWidth = 7; g.beginPath(); g.moveTo(40, 150); g.lineTo(40, 70); g.moveTo(22, 92); g.lineTo(40, 70); g.lineTo(58, 92); g.stroke();
  g.fillStyle = "rgba(90,60,30,0.2)"; g.fillRect(0, 186, 256, 6); if (r() < 0.5) g.fillRect(250, 0, 6, 192);
});
/** a wall calendar (384 x 540): its month in a red band, the big day's number, a small grid below */
export const calendarTex = (key: string, month: string, day: string) => ctex(key, 384, 540, (g) => {
  g.fillStyle = "#f7f3ea"; g.fillRect(0, 0, 384, 540);
  g.fillStyle = "#c8402f"; g.fillRect(0, 34, 384, 92);
  g.fillStyle = "#f7f3ea"; g.font = "900 62px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(month, 192, 82);
  g.fillStyle = INK; g.font = "900 230px sans-serif"; g.fillText(day, 192, 270);
  g.fillStyle = "rgba(36,23,38,0.28)"; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) g.fillRect(30 + j * 47, 400 + i * 24, 34, 14);
  g.fillStyle = "#8a8f9a"; for (let x = 60; x < 384; x += 66) { g.beginPath(); g.arc(x, 16, 8, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 376, 532);
});
