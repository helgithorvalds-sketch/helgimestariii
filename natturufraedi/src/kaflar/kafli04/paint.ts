// Kafli 4's painted textures (cache keys k04:...): the bathroom's tiles and shower curtain, the misted mirror, the 1930
// classroom's blackboard, map of Iceland and wainscot, the grounds inside the daylight pack's texture budget (the
// town's and the meadows' grass, the hill's grass, the highland's gravel: soft macro shapes at alpha <= 0.15, no rims),
// the gravel streets, the dam's concrete, the cut's layered basalt, the cavern's rock and the generator's paint.
import { ctex } from "../../shared/look/paint";
import { budgetMacroTex } from "../../shared/look/macro";
import { INK } from "../../shared/look/toon";
import { key } from "../../shared/kit/batch";

const K = (n: string) => key("04", n);

/** square wall tiles (512 x 512, a 0.8 m tile: 5 x 5), white with grey grout, a glint each; coloured by the material */
export const wallTileTex = () => ctex(K("wallTile"), 512, 512, (g, r) => {
  const s = 512 / 5;
  g.fillStyle = "#9a9aa2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const v = 246 - Math.round(r() * 10); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(i * s + 10, j * s + 10, s * 0.35, 5);
  }
});
/** small floor tiles (512 x 512, a 0.6 m tile: 8 x 8), warm grey with dark grout */
export const floorTileTex = () => ctex(K("floorTile"), 512, 512, (g, r) => {
  const s = 64;
  g.fillStyle = "#6a6670"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 196 + Math.round(r() * 18); g.fillStyle = `rgb(${v},${v - 6},${v - 12})`; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); }
});
/** the shower curtain (512 x 512): teal with white bubbles and yellow ducks */
export const curtainTex = () => ctex(K("curtain"), 512, 512, (g) => {
  g.fillStyle = "#3fa39a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 96) for (let x = 0; x < 512; x += 96) {
    const o = (y / 96) % 2 ? 48 : 0;
    g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 4; g.beginPath(); g.arc(x + o + 24, y + 24, 12, 0, 7); g.stroke();
    g.fillStyle = "#f2c230"; g.beginPath(); g.ellipse(x + o + 66, y + 70, 16, 11, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + o + 78, y + 58, 8, 0, 7); g.fill();
    g.fillStyle = "#e8743a"; g.beginPath(); g.moveTo(x + o + 85, y + 58); g.lineTo(x + o + 93, y + 61); g.lineTo(x + o + 85, y + 63); g.fill();
  }
});
/** the mirror (256 x 256): the room reflected in it (the rose wall over the mint tiles, the open door's white frame, a
 *  towel on its hook), cooled and lightened like glass, with two bright diagonal glints */
export const mirrorTex = () => ctex(K("mirror2"), 256, 256, (g) => {
  g.fillStyle = "#d6a690"; g.fillRect(0, 0, 256, 150);
  g.fillStyle = "#a9ddd0"; g.fillRect(0, 150, 256, 106);
  g.strokeStyle = "rgba(120,120,128,0.5)"; g.lineWidth = 2; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x, 256); g.stroke(); } for (let y = 150; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.fillStyle = "#f6f4ee"; g.fillRect(150, 20, 18, 236); g.fillRect(150, 20, 106, 14);
  g.fillStyle = "#5a4a40"; g.fillRect(168, 34, 88, 222);
  g.fillStyle = "#e8743a"; g.fillRect(40, 60, 46, 90); g.fillStyle = "#c95f2e"; g.fillRect(40, 60, 46, 10);
  g.fillStyle = "rgba(220,235,245,0.35)"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 16; g.beginPath(); g.moveTo(30, 170); g.lineTo(150, 50); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(70, 210); g.lineTo(190, 90); g.stroke();
});
/** steam misting a mirror (256 x 256): a soft white veil, thicker at the bottom, with a few run-down drips */
export const mistTex = () => ctex(K("mirrorMist"), 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(240,244,248,0.75)"); gr.addColorStop(1, "rgba(250,252,255,0.95)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { const x = 20 + r() * 216, y = 40 + r() * 120; g.strokeStyle = "rgba(150,175,195,0.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 40 + r() * 50); g.stroke(); }
});
/** the classroom's blackboard (1024 x 512): green-black slate with chalk sums, a sun and "9. nóv. 1930" */
export const boardTex = () => ctex(K("blackboard"), 1024, 512, (g) => {
  g.fillStyle = "#2c3a32"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 30; i++) g.fillRect(i * 37 % 1000, (i * 71) % 480, 160, 24);
  g.strokeStyle = "rgba(240,240,232,0.85)"; g.fillStyle = "rgba(240,240,232,0.9)"; g.lineWidth = 5;
  g.font = "bold 54px serif"; g.fillText("9. nóv. 1930", 60, 100);
  g.font = "48px serif"; g.fillText("3 + 4 = 7", 80, 220); g.fillText("12 · 6 = 72", 80, 300);
  g.beginPath(); g.arc(760, 200, 60, 0, 7); g.stroke();
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; g.beginPath(); g.moveTo(760 + Math.cos(a) * 75, 200 + Math.sin(a) * 75); g.lineTo(760 + Math.cos(a) * 105, 200 + Math.sin(a) * 105); g.stroke(); }
  g.fillText("HEITT VATN!", 600, 420);
});
/** a wall map of Iceland (512 x 384): pale sea, the island in green and ochre with its glaciers, a dark wooden roller */
export const mapTex = () => ctex(K("islandMap"), 512, 384, (g) => {
  g.fillStyle = "#cfe0e6"; g.fillRect(0, 0, 512, 384);
  const pts = [[70, 210], [110, 150], [90, 110], [150, 90], [190, 120], [240, 80], [300, 100], [360, 80], [420, 120], [450, 170], [430, 230], [380, 270], [300, 300], [230, 290], [170, 280], [120, 250]];
  g.fillStyle = "#9cbf72"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#f4f6f8"; for (const [x, y, rx, ry] of [[330, 200, 50, 26], [250, 160, 24, 14], [190, 190, 16, 10]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
  g.fillStyle = "#d9453c"; g.beginPath(); g.arc(128, 236, 6, 0, 7); g.fill();
  g.fillStyle = "#5a3b2a"; g.fillRect(0, 0, 512, 14); g.fillRect(0, 370, 512, 14);
});
/** painted wainscot boards (512 x 512, a 1 m tile): vertical boards with grooves, coloured by the material */
export const wainscotTex = () => ctex(K("wainscot"), 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(30,30,40,0.25)"; g.fillRect(x, 0, 3, 512); g.fillStyle = `rgba(0,0,0,${0.02 + 0.04 * r()})`; g.fillRect(x + 3, 0, 61, 512); }
});
/** floorboards, oiled pine (512 x 512, a 2 m tile) */
export const boardsTex = () => ctex(K("boards"), 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) {
    const c = 150 + r() * 26; g.fillStyle = `rgb(${c},${Math.round(c * 0.72)},${Math.round(c * 0.46)})`; g.fillRect(0, i * 64, 512, 64);
    g.fillStyle = "rgba(50,28,18,0.55)"; g.fillRect(0, i * 64, 512, 2.5);
    for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(100,58,30,${0.1 + 0.08 * r()})`; g.lineWidth = 2; const y = i * 64 + 8 + k * 11; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y - 4, 340, y + 4, 512, y); g.stroke(); }
  }
});

// ---------------- grounds (the texture budget) ----------------
/** the 1930 town's and the meadows' grass and gardens: a mid green with soft lighter and darker fields */
export const meadowMacro = () => budgetMacroTex(K("meadowMacro"), "#e2e6dc", [
  { n: 22, rx: [60, 160], ry: [40, 110], rgb: [255, 255, 240], alpha: 0.14 },
  { n: 18, rx: [40, 120], ry: [30, 80], rgb: [70, 90, 60], alpha: 0.12 },
  { n: 10, rx: [20, 60], ry: [14, 40], rgb: [150, 120, 80], alpha: 0.1 },
]);
/** a meadow's near grass (512 x 512, a 4 m tile): soft blades in two greens, a few flowers; coloured by the vertex tint */
export const grassNearTex = () => ctex(K("grassNear"), 512, 512, (g, r) => {
  g.fillStyle = "#e6eadf"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = r() > 0.5 ? "rgba(70,100,50,0.16)" : "rgba(255,255,230,0.18)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 8 - r() * 8); g.stroke(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = ["#f4f0e6", "#f2d34a", "#d98ab8"][i % 3]; g.beginPath(); g.arc(r() * 512, r() * 512, 3, 0, 7); g.fill(); }
});
/** the highland's gravel and moss: grey with soft paler fields and sparse moss */
export const highlandMacro = () => budgetMacroTex(K("highlandMacro"), "#dcdcdc", [
  { n: 20, rx: [60, 170], ry: [30, 90], rgb: [255, 255, 255], alpha: 0.13 },
  { n: 14, rx: [40, 110], ry: [30, 70], rgb: [60, 60, 66], alpha: 0.12 },
  { n: 10, rx: [30, 80], ry: [20, 50], rgb: [110, 150, 80], alpha: 0.12 },
]);
/** gravel (512 x 512, a 3 m tile): fine pale stones over a grey-brown bed; a street's or a path's surface */
export const gravelTex = () => ctex(K("gravel"), 512, 512, (g, r) => {
  g.fillStyle = "#cfc6b6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const v = 150 + r() * 90; g.fillStyle = `rgba(${v},${v - 8},${v - 18},0.55)`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { g.strokeStyle = "rgba(110,96,80,0.18)"; g.lineWidth = 10; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 40); g.stroke(); }
});
/** the dam's concrete face (512 x 512, a 20 m tile): pale grey slabs with dark joints and soft stains */
export const damTex = () => ctex(K("damFace"), 512, 512, (g, r) => {
  g.fillStyle = "#d4d2cc"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,250" : "110,110,104"},0.08)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 60, 10 + r() * 30, 0, 0, 7); g.fill(); }
  g.fillStyle = "rgba(60,60,66,0.45)"; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 3, 512); for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 3);
});
/** the cut face's basalt (512 x 1024 over w x h m): four broad lava flows in three tones, broad enough to read on a phone
 *  (about 230 m each), each with a red scoria parting and an ink line on its wavy top, faint columnar joints inside it,
 *  and the whole darkening with depth */
export const basaltTex = (w: number, h: number) => ctex(K(`basalt${w}x${h}`), 512, 1024, (g) => {
  const flows = ["#6c6158", "#7c6452", "#585049", "#6f665d"], th = [0.21, 0.27, 0.25, 0.27], ky = 1024 / h;
  let y = 0;
  th.forEach((t, i) => {
    const top = (x: number) => y + (i ? 3 * ky * (Math.sin(x * 0.012 + i * 1.7) + 0.4 * Math.sin(x * 0.05 - i)) : 0), hb = t * 1024;
    g.fillStyle = flows[i]; g.beginPath(); g.moveTo(0, top(0)); for (let x = 0; x <= 512; x += 8) g.lineTo(x, top(x)); g.lineTo(512, 1024); g.lineTo(0, 1024); g.closePath(); g.fill();
    g.strokeStyle = "rgba(24,20,22,0.14)"; g.lineWidth = 2;
    for (let x = 9 + 13 * i; x < 512; x += 26 + 6 * Math.sin(x * 0.3 + i)) { g.beginPath(); g.moveTo(x, top(x) + 10); g.lineTo(x + 3 * Math.sin(x), top(x) + hb - 10); g.stroke(); }
    if (i) {
      g.strokeStyle = "rgba(150,72,52,0.75)"; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, top(x) + 4); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, top(x)); g.stroke();
    }
    y += hb;
  });
  const dark = g.createLinearGradient(0, 0, 0, 1024); dark.addColorStop(0, "rgba(20,16,20,0)"); dark.addColorStop(1, "rgba(20,16,20,0.35)");
  g.fillStyle = dark; g.fillRect(0, 0, 512, 1024);
});
/** the cavern's sprayed rock (512 x 512, an 8 m tile): grey shotcrete over the rock's lumps, soft stains */
export const rockTex = () => ctex(K("cavernRock"), 512, 512, (g, r) => {
  g.fillStyle = "#bdbab4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "250,248,240" : "80,76,72"},${0.05 + 0.07 * r()})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, 7); g.fill(); }
});
/** a rockfill dam's face (512 x 512, a 40 m tile): grey boulders of mixed size packed edge to edge, soft-shaded, no grid */
export const rockfillTex = () => ctex(K("rockfill"), 512, 512, (g, r) => {
  g.fillStyle = "#9a958e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    const x = r() * 512, y = r() * 512, rr = 4 + r() * 12, v = 120 + r() * 70;
    for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.beginPath(); g.ellipse(x + ox, y + oy, rr, rr * 0.75, r() * 3, 0, 7); g.fill(); }
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = "rgba(40,38,40,0.25)"; g.fillRect(r() * 512, r() * 512, 3, 2); }
});
