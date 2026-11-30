// Painted textures for the shared set `himinn` (Task 5.1): the snow's near grain, the ploughed streets (winter) and
// the asphalt (June), the lamps' warm pools on the ground, the sun's glow behind the hills, and Akureyrarkirkja's walls
// (white concrete, its tall windows). Cache keys "set:himinn:...". Grey-scale where a material or vertex colour tints
// them; the texture budget's rule: a ground is 2-3 broad tones, never a busy outlined pattern.
import * as THREE from "three";
import { ctex } from "../look/paint";

const K = (name: string) => "set:himinn:" + name;

/** the snow up close (512 px, a 6 m tile): white with soft wind-smoothed undulations (no glints: tiled, they read as a
 *  lattice of dots far off); near-flat, so the vertex colour carries the land's tones */
export const snowTex = () => ctex(K("snow"), 512, 512, (g, r) => {
  g.fillStyle = "#f4f6f9"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    const x = r() * 512, y = r() * 512, rx = 40 + r() * 120, ry = 10 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rx);
    const v = r() > 0.5 ? "255,255,255" : "214,222,234";
    gr.addColorStop(0, `rgba(${v},${0.12 + 0.12 * r()})`); gr.addColorStop(1, `rgba(${v},0)`);
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore();
  }
});
/** a street (256 x 512: across x along, 8 m x 16 m): winter packed snow over the asphalt with the tyre tracks darker and
 *  the ploughed banks whiter at its edges; June plain asphalt with a faded line */
export const streetTex = (winter: boolean) => {
  const t = ctex(K("street-" + (winter ? "vetur" : "sumar")), 256, 512, (g, r) => {
    if (winter) {
      g.fillStyle = "#c9d0da"; g.fillRect(0, 0, 256, 512);
      for (const x of [70, 186]) { const gr = g.createLinearGradient(x - 24, 0, x + 24, 0); gr.addColorStop(0, "rgba(96,104,118,0)"); gr.addColorStop(0.5, "rgba(96,104,118,0.55)"); gr.addColorStop(1, "rgba(96,104,118,0)"); g.fillStyle = gr; g.fillRect(x - 24, 0, 48, 512); }
      for (const [x0, x1] of [[0, 22], [234, 256]]) { g.fillStyle = "#eef2f7"; g.fillRect(x0, 0, x1 - x0, 512); }
      for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "120,128,140"},${0.15 + 0.2 * r()})`; g.fillRect(r() * 256, r() * 512, 2, 2 + r() * 6); }
    } else {
      g.fillStyle = "#56585f"; g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 1500; i++) { const v = 70 + r() * 50; g.fillStyle = `rgba(${v},${v},${v + 4},0.5)`; g.fillRect(r() * 256, r() * 512, 2, 2); }
      g.fillStyle = "rgba(240,236,226,0.7)"; for (let y = 0; y < 512; y += 128) g.fillRect(124, y, 8, 70);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  return t;
};
/** a soft round pool of light (128 px): white at the middle falling to nothing at the rim (a material colour tints it) */
export const poolTex = () => ctex(K("pool"), 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** the sun's glow behind the hills (512 x 256): a warm half-ellipse rising from the middle of its foot, gold at its
 *  heart through peach to nothing at every edge of the card (no rim shows against the sky) */
export const sunGlowTex = () => {
  const t = ctex(K("sunGlow2"), 512, 256, (g) => {
    g.save(); g.translate(256, 256); g.scale(1, 0.94);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 256);
    gr.addColorStop(0, "rgba(255,238,190,1)"); gr.addColorStop(0.16, "rgba(255,204,128,0.8)"); gr.addColorStop(0.45, "rgba(255,166,96,0.32)"); gr.addColorStop(0.8, "rgba(255,150,90,0.06)"); gr.addColorStop(1, "rgba(255,150,90,0)");
    g.fillStyle = gr; g.fillRect(-256, -280, 512, 280); g.restore();
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; // (repeating, its bright foot would bleed into its top edge as a line)
  return t;
};
/** Akureyrarkirkja's walls (256 x 512, an 8 x 16 m tile): white concrete in courses, tall round-headed windows in pairs */
export const churchTex = () => ctex(K("church"), 256, 512, (g, r) => {
  g.fillStyle = "#f1eee8"; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "rgba(150,146,140,0.18)"; for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 2);
  for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(200,196,188,${0.1 + 0.1 * r()})`; g.beginPath(); g.arc(r() * 256, r() * 512, 10 + r() * 30, 0, 7); g.fill(); }
  for (const x of [56, 156]) {
    g.fillStyle = "#2c3550"; g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 150); g.arc(x + 22, 150, 22, Math.PI, 0); g.lineTo(x + 44, 420); g.closePath(); g.fill();
    g.strokeStyle = "#d9d4ca"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "rgba(255,214,140,0.85)"; g.fillRect(x + 8, 180, 28, 230);
  }
});
