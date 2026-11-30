// The painted textures of the shared set `eldhus` (Kári's kitchen in Akureyri; eldhus.ts builds it): the warm wall
// paint, the chequered floor, the tiled splashback, the cupboard doors, the fridge's magnets and drawing, the wall
// clock, the soda bottle's label, the door frame's pencil marks with their years, and the view through the window:
// the town on the slope above Eyjafjörður and the mountains across it, in winter or summer. Cache keys "set:eldhus:...".
import { ctex } from "../look/paint";
import { INK } from "../look/toon";

const K = (name: string) => `set:eldhus:${name}`;

/** soft roller marks over white (512 x 512, a 1.6 m tile), coloured by the material */
export const paintTex = () => ctex(K("paint"), 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    const x = r() * 512, y = r() * 512, w = 70 + r() * 140, h = 24 + r() * 40;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.4)" : "rgba(150,140,120,0.07)";
      g.beginPath(); g.ellipse(x + ox, y + oy, w / 2, h / 2, 0.3, 0, 7); g.fill();
    }
  }
});
/** chequered vinyl floor (512 x 512, a 1.2 m tile: 4 x 4 squares), cream and terracotta, worn a little */
export const floorTex = () => ctex(K("floor"), 512, 512, (g, r) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = (i + j) % 2 ? "#c9694a" : "#efe4cf"; g.fillRect(i * 128, j * 128, 128, 128);
    g.fillStyle = "rgba(40,20,20,0.18)"; g.fillRect(i * 128, j * 128, 128, 2); g.fillRect(i * 128, j * 128, 2, 128);
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.1)" : "rgba(60,30,20,0.06)"; g.fillRect(r() * 512, r() * 512, 3, 3); }
});
/** the splashback (512 x 256, 1.2 x 0.6 m): white square tiles with grey grout and a band of blue ones */
export const tileTex = () => ctex(K("tiles"), 512, 256, (g, r) => {
  const s = 64;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
    const blue = j === 1, c = blue ? (i % 2 ? "#3f78b8" : "#5b93cc") : `rgb(${246 - r() * 8},${246 - r() * 8},${242 - r() * 8})`;
    g.fillStyle = c; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(i * s + 6, j * s + 6, s * 0.3, 4);
  }
  g.strokeStyle = "rgba(120,120,128,0.6)"; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 256); g.stroke(); }
  for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(0, j * s); g.lineTo(512, j * s); g.stroke(); }
});
/** a cupboard door (256 x 256): a raised panel, a round knob, inked edges; coloured by the material */
export const doorTex = () => ctex(K("cupboard"), 256, 256, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(26, 26, 204, 204);
  g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(30, 30, 196, 8);
  g.strokeStyle = "rgba(36,23,38,0.55)"; g.lineWidth = 5; g.strokeRect(26, 26, 204, 204);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
});
/** the fridge's front (256 x 512): cream, its two doors' seam, handles, magnets and a child's drawing of a sun */
export const fridgeTex = () => ctex(K("fridge"), 256, 512, (g) => {
  g.fillStyle = "#f2eee4"; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "rgba(36,23,38,0.6)"; g.fillRect(0, 170, 256, 4);
  g.fillStyle = "#b9b4aa"; g.fillRect(210, 70, 12, 70); g.fillRect(210, 200, 12, 110);
  g.fillStyle = "#ffffff"; g.fillRect(40, 220, 120, 150); g.strokeStyle = "rgba(60,60,60,0.5)"; g.lineWidth = 2; g.strokeRect(40, 220, 120, 150);
  g.fillStyle = "#f2c230"; g.beginPath(); g.arc(100, 280, 26, 0, 7); g.fill();
  g.strokeStyle = "#f2c230"; g.lineWidth = 4; for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; g.beginPath(); g.moveTo(100 + Math.cos(a) * 34, 280 + Math.sin(a) * 34); g.lineTo(100 + Math.cos(a) * 46, 280 + Math.sin(a) * 46); g.stroke(); }
  g.fillStyle = "#3f8a4f"; g.fillRect(46, 340, 108, 22);
  for (const [x, y, c] of [[100, 214, "#d9453c"], [60, 60, "#2f6fb5"], [130, 110, "#e9b949"], [70, 420, "#3f8a4f"]] as const) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 250, 506);
});
/** the wall clock's face (256 x 256) */
export const clockTex = () => ctex(K("clock"), 256, 256, (g) => {
  g.fillStyle = "#f8f4ea"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; g.lineWidth = 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.stroke(); }
  g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke(); g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 140); g.stroke();
});
/** the soda-water bottle's label (256 x 128) */
export const labelTex = () => ctex(K("label"), 256, 128, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#2f6fb5"; g.fillRect(0, 18, 256, 22); g.fillRect(0, 88, 256, 22);
  g.fillStyle = "#d9453c"; g.beginPath(); g.arc(128, 64, 16, 0, 7); g.fill();
});
/** the door frame's pencil marks (128 x 1024 over the casing's 0.09 x 2.05 m face): a ruled line and its label at each
 *  height, each person's in their own pencil (Kári grey, Sóley red, anyone else blue) and on their own side of the
 *  jamb; the texture is keyed by the list, so every chapter's marks are their own (its name is the key's hash) */
export const marksTex = (marks: readonly { h: number; label: string; who?: string }[]) => {
  const data = JSON.stringify(marks.map((m) => [m.h, m.label, m.who ?? ""]));
  let hsh = 0; for (let i = 0; i < data.length; i++) hsh = (hsh * 31 + data.charCodeAt(i)) | 0;
  const id = (hsh >>> 0).toString(36), t = ctex(K("marks" + id), 128, 1024, (g) => {
    g.clearRect(0, 0, 128, 1024);
    for (const m of marks) {
      const y = 1024 * (1 - m.h / 2.05), who = m.who ?? "kari", soley = who === "soley", col = who === "kari" ? "60,58,70" : soley ? "168,40,60" : "40,70,140";
      const x0 = soley ? 50 : 6, x1 = soley ? 122 : 78;
      g.strokeStyle = `rgba(${col},0.85)`; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + 1); g.stroke();
      g.fillStyle = `rgba(${col},0.9)`; g.font = `bold ${m.label.length > 4 ? 18 : 22}px sans-serif`; g.fillText(m.label, soley ? 58 : 30 - (m.label.length > 4 ? 14 : 0), y - 6);
    }
  });
  t.name = id;
  return t;
};
/** the view through the window (1024 x 768): the town's roofs falling to Eyjafjörður, the mountains across it, a sky;
 *  "vetur" snowy roofs and white mountains under a pale winter blue, "sumar" green slopes and a deep summer blue */
export const viewTex = (season: "vetur" | "sumar") => ctex(K("view" + season), 1024, 768, (g, r) => {
  const w = season === "vetur", sky = g.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, w ? "#6f9ad0" : "#4f8ad6"); sky.addColorStop(1, w ? "#d9e4ef" : "#bcd8f0");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 768);
  for (const [x, y, s] of [[180, 120, 1], [700, 90, 0.8]] as const) { g.fillStyle = "rgba(255,255,255,0.9)"; for (const [dx, dy, rr] of [[0, 0, 50], [45, -14, 40], [90, 4, 44], [-40, 8, 34]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, rr * s, 0, 7); g.fill(); } }
  // the mountains across the fjord
  g.fillStyle = w ? "#e9eef5" : "#6f8a6a"; g.beginPath(); g.moveTo(0, 330);
  for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 300 - 70 * Math.sin(x / 260 + 0.6) - 24 * Math.sin(x / 90));
  g.lineTo(1024, 420); g.lineTo(0, 420); g.fill();
  g.fillStyle = w ? "#b9c6d8" : "#4f6a52"; g.beginPath(); g.moveTo(0, 380); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 372 - 18 * Math.sin(x / 140)); g.lineTo(1024, 420); g.lineTo(0, 420); g.fill();
  // the fjord
  g.fillStyle = w ? "#5a7fa8" : "#3f78b0"; g.fillRect(0, 410, 1024, 70);
  g.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 12; i++) g.fillRect(r() * 1024, 420 + r() * 50, 40 + r() * 40, 3);
  // the town's roofs falling toward it
  for (let i = 0; i < 26; i++) {
    const x = (i * 97 + 40 * r()) % 1080 - 40, y = 470 + (i % 3) * 70 + 30 * r(), ww = 90 + 50 * r(), hh = 50 + 20 * r();
    g.fillStyle = ["#c94a2c", "#efe9dc", "#3f6fa8", "#e9bf4c", "#efe9dc"][i % 5]; g.fillRect(x, y, ww, hh + 60);
    g.fillStyle = w ? "#f4f6fa" : ["#b33a2e", "#3f7a4e", "#5a5458"][i % 3];
    g.beginPath(); g.moveTo(x - 10, y + 4); g.lineTo(x + ww / 2, y - 34); g.lineTo(x + ww + 10, y + 4); g.closePath(); g.fill();
    g.strokeStyle = "rgba(36,23,38,0.5)"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#ffe7a0"; g.fillRect(x + 18, y + 24, 16, 18); g.fillRect(x + ww - 34, y + 24, 16, 18);
  }
  g.fillStyle = w ? "#f2f5f9" : "#7fa84a"; g.fillRect(0, 700, 1024, 68);
});
