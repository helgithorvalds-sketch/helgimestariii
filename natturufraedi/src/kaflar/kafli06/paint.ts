// Kafli 6's painted textures (cache keys k06:...): the heath's grounds inside the daylight pack's texture budget (the
// woolly moss over the lava near the lens and its broad soft macro; the same under a thin snow), the gravel pads (bare
// and snow-dusted), the plant's walls with their window bands and the cooling towers' louvres, the injection hut's
// corrugated steel, the control box's door and its gauge's dial, the pump's white crystal crust, the cut's rock (its
// strata over the porous basalt) and the school bags' labels.
import { ctex } from "../../shared/look/paint";
import { budgetMacroTex } from "../../shared/look/macro";
import { INK } from "../../shared/look/toon";
import { key } from "../../shared/kit/batch";

const K = (n: string) => key("06", n);
const tiled = (g: CanvasRenderingContext2D, S: number, x: number, y: number, fn: (x: number, y: number) => void) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) fn(x + ox, y + oy); };

/** the woolly moss near the lens (1024 x 1024 over one uv tile, 6 m): a multiplier over the ground's vertex colour,
 *  soft rounded tufts (lighter crowns, darker gaps between), a few dark lava pebbles; low contrast, no ink */
export const mossNearTex = () => ctex(K("mossNear"), 1024, 1024, (g, r) => {
  g.fillStyle = "#d9dcd2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { // the gaps' shade first, then the tufts' crowns over them
    const x = r() * 1024, y = r() * 1024, s = 18 + r() * 30;
    tiled(g, 1024, x, y, (px, py) => { g.fillStyle = "rgba(70,80,60,0.13)"; g.beginPath(); g.ellipse(px, py + s * 0.25, s * 1.05, s * 0.8, 0, 0, 7); g.fill(); });
  }
  for (let i = 0; i < 1400; i++) {
    const x = r() * 1024, y = r() * 1024, s = 10 + r() * 22, v = 236 + Math.floor(r() * 19);
    tiled(g, 1024, x, y, (px, py) => { g.fillStyle = `rgba(${v},${v},${v - 6},0.5)`; g.beginPath(); g.ellipse(px, py, s, s * 0.82, r() * 3, 0, 7); g.fill(); });
  }
  for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, s = 4 + r() * 7; g.fillStyle = "rgba(60,58,64,0.55)"; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); }
});
/** the moss under a thin snow (1024 x 1024, 6 m): white, the tufts' crowns poking through as soft grey-olive blots
 *  where the snow is thinnest, a few wind ripples; a multiplier over the snow's vertex colour */
export const snowNearTex = () => ctex(K("snowNear"), 1024, 1024, (g, r) => {
  g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 420; i++) {
    const x = r() * 1024, y = r() * 1024, s = 8 + r() * 20, a = 0.12 + 0.22 * r();
    tiled(g, 1024, x, y, (px, py) => { g.fillStyle = `rgba(104,116,92,${a})`; g.beginPath(); g.ellipse(px, py, s, s * 0.7, r() * 3, 0, 7); g.fill(); });
  }
  g.strokeStyle = "rgba(170,186,206,0.18)"; g.lineWidth = 3;
  for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 8, x + 90, y + 2); g.stroke(); }
});
/** the heath's broad soft macro (300 m tile): darker olive hollows, paler yellow-green crowns, a few grey lava
 *  patches; soft shapes at alpha <= 0.15, no rims (the texture budget) */
export const heathMacro = () => budgetMacroTex(K("heathMacro3"), "#ffffff", [
  { n: 60, rx: [40, 120], ry: [26, 80], rgb: [74, 84, 68], alpha: 0.12 },
  { n: 40, rx: [30, 90], ry: [20, 60], rgb: [222, 226, 210], alpha: 0.12 },
  { n: 26, rx: [10, 34], ry: [8, 24], rgb: [84, 84, 92], alpha: 0.12 },
], 0.05);
/** the snow-dusted heath's macro: soft greyer patches where the moss shows, white drifts */
export const snowMacro = () => budgetMacroTex(K("snowMacro"), "#ffffff", [
  { n: 55, rx: [30, 110], ry: [20, 70], rgb: [120, 130, 118], alpha: 0.12 },
  { n: 30, rx: [40, 120], ry: [24, 70], rgb: [255, 255, 255], alpha: 0.14 },
], 0.04);

/** a gravel pad (1024 x 1024 over 6 m): grey-brown grit with a few bigger stones and soft worn patches; or (snow) the
 *  same under a thin snow */
export const padTex = (snow: boolean) => ctex(K(snow ? "padSnow2" : "pad2"), 1024, 1024, (g, r) => {
  g.fillStyle = snow ? "#eef1f4" : "#9a958e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < (snow ? 1800 : 9000); i++) {
    const v = snow ? 150 + r() * 60 : 100 + r() * 90, s = 2 + r() * 5;
    g.fillStyle = `rgba(${v},${v - 4},${v - 10},${snow ? 0.35 : 0.6})`; g.fillRect(r() * 1024, r() * 1024, s, s);
  }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, s = 8 + r() * 12; g.fillStyle = snow ? "rgba(120,126,134,0.35)" : "rgba(84,80,76,0.6)"; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = r() * 1024, y = r() * 1024, s = 60 + r() * 120; tiled(g, 1024, x, y, (px, py) => { g.fillStyle = snow ? "rgba(150,160,174,0.08)" : "rgba(70,66,62,0.08)"; g.beginPath(); g.ellipse(px, py, s, s * 0.6, r() * 3, 0, 7); g.fill(); }); }
});

/** the plant's walls (1024 x 512 over 40 m x 20 m): pale grey panels with fine seams, two bands of dark windows */
export const plantWallTex = () => ctex(K("plantWall"), 1024, 512, (g, r) => {
  g.fillStyle = "#e2e5e8"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "rgba(90,96,108,0.25)"; g.lineWidth = 2; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (const [y0, h] of [[110, 70], [300, 70]]) {
    g.fillStyle = "#3d4a5e"; g.fillRect(0, y0, 1024, h);
    g.fillStyle = "rgba(160,190,220,0.35)"; for (let x = 0; x < 1024; x += 64) g.fillRect(x + 8, y0 + 8, 20, h - 16);
    g.fillStyle = "#c9ced4"; for (let x = 0; x < 1024; x += 64) g.fillRect(x, y0, 6, h);
  }
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`; g.fillRect(r() * 1024, r() * 512, 40, 3); }
});
/** a cooling tower's louvred side (512 x 512 over 22 m x 13 m): grey slats, darker gaps */
export const louvreTex = () => ctex(K("louvre"), 512, 512, (g) => {
  g.fillStyle = "#b9bfc6"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#6f7782"; for (let y = 60; y < 470; y += 22) g.fillRect(16, y, 480, 9);
  g.fillStyle = "#9aa2ab"; g.fillRect(0, 0, 512, 40); g.fillRect(0, 486, 512, 26);
  g.strokeStyle = "rgba(60,66,76,0.5)"; g.lineWidth = 4; for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 486); g.stroke(); }
});
/** corrugated steel (512 x 512 over 2.4 m): white ribs; coloured by the material */
export const corrugTex = () => ctex(K("corrug"), 512, 512, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) { g.fillStyle = "rgba(80,90,104,0.18)"; g.fillRect(x, 0, 10, 512); g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(x + 14, 0, 6, 512); }
});
/** the control box's door (256 x 512): grey steel, a handle, a hinge side, the gauge's bezel spot and a warning sign */
export const boxDoorTex = () => ctex(K("boxDoor"), 256, 512, (g) => {
  g.fillStyle = "#b8bec6"; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(10, 10, 236, 492);
  g.fillStyle = "#3a3440"; g.fillRect(208, 250, 16, 70);
  g.fillStyle = "#f2c230"; g.beginPath(); g.moveTo(128, 360); g.lineTo(168, 430); g.lineTo(88, 430); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.fillRect(124, 378, 8, 30); g.fillRect(124, 414, 8, 8);
});
/** the gauge's dial (512 x 512): a white face, a scale from green through yellow to red along its arc, ticks */
export const gaugeTex = () => ctex(K("gauge"), 512, 512, (g) => {
  g.fillStyle = "#3a3440"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.fillStyle = "#f8f6f0"; g.beginPath(); g.arc(256, 256, 226, 0, 7); g.fill();
  const arc = (a0: number, a1: number, col: string) => { g.strokeStyle = col; g.lineWidth = 34; g.beginPath(); g.arc(256, 256, 176, a0, a1); g.stroke(); };
  const A0 = Math.PI * 0.75, A1 = Math.PI * 2.25, at = (t: number) => A0 + (A1 - A0) * t;
  arc(at(0), at(0.25), "#d9453c"); arc(at(0.25), at(0.45), "#f2c230"); arc(at(0.45), at(1), "#3f9a4f");
  g.strokeStyle = INK; g.lineWidth = 8; for (let i = 0; i <= 10; i++) { const a = at(i / 10); g.beginPath(); g.moveTo(256 + Math.cos(a) * 140, 256 + Math.sin(a) * 140); g.lineTo(256 + Math.cos(a) * 206, 256 + Math.sin(a) * 206); g.stroke(); }
});
/** the gauge's needle's sweep: its angle (radians, about the dial's z) for a reading 0 (dropped) .. 1 (normal) */
export const needleAngle = (v: number) => -(Math.PI * 0.75 + Math.PI * 1.5 * (0.08 + 0.8 * v)) - Math.PI / 2;
/** the pump's white crystal crust (512 x 512, around x along): creamy white with soft bumps and sparkly facets */
export const crustTex = () => ctex(K("crust"), 512, 512, (g, r) => {
  g.fillStyle = "#f1efe8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { const x = r() * 512, y = r() * 512, s = 6 + r() * 16; tiled(g, 512, x, y, (px, py) => { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.7)" : "rgba(196,190,176,0.4)"; g.beginPath(); g.ellipse(px, py, s, s * 0.8, r() * 3, 0, 7); g.fill(); }); }
  for (let i = 0; i < 160; i++) { const x = r() * 512, y = r() * 512, s = 3 + r() * 6; g.fillStyle = "rgba(170,160,140,0.6)"; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.6, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.6, y); g.closePath(); g.fill(); }
});
/** the cut's face (1024 x 2048 over SNEID.w x SNEID.depth, y down): moss and soil on top, young broken lava, broad
 *  dark basalt flows with rusty scoria between them (soft wavy edges, a few cracks), and the porous basalt below with
 *  its painted vesicles (the near ones are real holes in the face) */
export const sneidTex = (seed: number) => ctex(K("sneid8-" + seed), 1024, 2048, (g, r) => {
  const H = 2048, Y = (m: number) => (m / 120) * H; // metres down -> px
  const band = (y0: number, y1: number, col: string, wob: number, ph: number) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, Y(y0)); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, Y(y0) + wob * Math.sin(x / 130 + ph + seed) + 0.4 * wob * Math.sin(x / 47 + 2 * ph)); g.lineTo(1024, Y(y1) + 40); g.lineTo(0, Y(y1) + 40); g.closePath(); g.fill();
  };
  g.fillStyle = "#4a4a52"; g.fillRect(0, 0, 1024, H);
  band(0, 1.2, "#7e8c5e", 4, 0); band(0.9, 9, "#5e5a58", 10, 1); band(8.5, 22, "#46474f", 18, 2); band(21, 27, "#8a5a46", 14, 3);
  band(26, 41, "#4f5058", 22, 4); band(40, 46, "#7d6352", 12, 5); band(45, 62, "#44464e", 20, 6); band(61, 64.5, "#6e5850", 10, 7); band(64, 120, "#55524f", 16, 8);
  // (the lens comes close to the porous zone's middle, where the texture is magnified: there only soft mottling, no
  // speckle or crack that would blow up into blocks and streaks)
  const hero = (x: number, y: number) => x > 180 && x < 844 && y > Y(60) && y < Y(108);
  for (let i = 0; i < 2400; i++) { const y = r() * H, x = r() * 1024, s = 2 + r() * 4; if (hero(x, y)) continue; g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`; g.fillRect(x, y, s, s); }
  for (let i = 0; i < 140; i++) { const x = r() * 1024, y = Y(9 + r() * 52); g.fillStyle = "rgba(20,18,24,0.35)"; g.beginPath(); g.ellipse(x, y, 4 + r() * 10, 3 + r() * 6, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(16,14,20,0.45)"; g.lineWidth = 3;
  for (let i = 0; i < 22; i++) { let x = r() * 1024, y = Y(10 + r() * 42); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 50; y = Math.min(Y(58), y + 20 + r() * 40); g.lineTo(x, y); } g.stroke(); }
  // the near porous basalt (where the face has its real pores): dark rock in two broad tonal masses, its own small
  // unfilled vesicles soft-edged (painted large and blurred, so magnified they stay soft blobs, not blocks)
  // (a warm grey: the cool shade of the daylight key would turn a neutral or bluish one lavender)
  g.save(); g.filter = "blur(6px)"; g.fillStyle = "#5c5955"; g.fillRect(180, Y(62), 664, Y(108) - Y(62)); g.restore();
  g.save(); g.filter = "blur(40px)";
  for (const [x, y, rx, ry, col] of [[360, Y(76), 220, 140, "rgba(122,118,112,0.45)"], [690, Y(95), 200, 170, "rgba(58,55,52,0.45)"]] as const) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, 7); g.fill(); }
  g.restore();
  g.save(); g.filter = "blur(2px)";
  for (let i = 0; i < 90; i++) { const x = 190 + r() * 644, y = Y(63 + r() * 44), s = 3.5 + r() * 4.5; g.fillStyle = "rgba(48,45,42,0.32)"; g.beginPath(); g.ellipse(x, y, s, s * (0.6 + 0.3 * r()), r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(150,145,138,0.22)"; g.beginPath(); g.ellipse(x - s * 0.2, y - s * 0.35, s * 0.6, s * 0.28, 0, 0, 7); g.fill(); }
  g.restore();
  for (let i = 0; i < 520; i++) { // the porous zone's painted vesicles, deep teal (water-filled), a pale rim of crystal;
    // none where the face has its real pores and the lens comes close (x within ~15 m of the middle, 58-108 m down)
    const x = r() * 1024, y = Y(64.5 + r() * 55), s = 5 + r() * 16;
    if (x > 170 && x < 854 && y > Y(58) && y < Y(108)) continue;
    g.fillStyle = "#2a5a70"; g.beginPath(); g.ellipse(x, y, s, s * 0.85, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(236,232,220,0.4)"; g.lineWidth = 1 + s * 0.12; g.beginPath(); g.ellipse(x, y, s * 0.75, s * 0.62, 0, 0, 7); g.stroke();
  }
});
/** a school bag's label (256 x 128): a white patch with the class in black capitals */
export const bagLabelTex = (txt: string) => ctex(K("bag" + txt), 256, 128, (g) => {
  g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = INK; g.font = "900 44px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 68);
});
