// Kafli 1's video-game shop inside (verslun): Leikjabúðin. Walls of games on wooden shelves (the back wall behind the
// counter and both side walls), the shop's name over the back shelves, posters (NÝIR LEIKIR, TILBOÐ, a game's), the
// counter along the back with its red front, the card terminal and the customer display on it showing the price
// (10.000 kr.), a stack of games and a display table of games on the shop floor, a tiled floor, warm light panels in
// the ceiling. In metres in the set's own frame (geo.ts ROOM: the floor at y = 0, the back wall at z0, the shop window
// toward +z); the World places the group at VERSLUN. Every key is this chapter's (akey); every word in it is Icelandic.
import * as THREE from "three";
import { Batch, kmat, box, quad, V, rp } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { akey, ROOM, COUNTER, SCREEN, TERMINAL, PRICE, SHOP_NAME } from "./geo";
import { paintGameCover, signTex } from "./gata-paint";

const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(akey(name), make);
export type VerslunOpts = { seed: number };

// ---------------- painted textures ----------------
/** a shelving unit's games (1024 x 1024 = w x 2.1 m, 5 shelves): rows of game boxes stood face out, a few leaning,
 *  a gap here and there, the shelf's shadowed back between them */
const shelfTex = (v: number) => ctex(akey("shelf" + v), 1024, 1024, (g, r) => {
  g.fillStyle = "#3d2f2a"; g.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 5; row++) {
    const y1 = (row + 1) * 204.8 - 10, gr = g.createLinearGradient(0, y1 - 200, 0, y1 - 150);
    gr.addColorStop(0, "rgba(0,0,0,0.45)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    let x = 14 + r() * 10, i = Math.floor(r() * 40) + v * 13 + row * 7;
    while (x < 1000) {
      const w = 60 + Math.round(r() * 8), h = 92 + Math.round(r() * 8);
      if (x + w > 1012) break;
      if (r() < 0.06) { x += w * 0.7; continue; } // a gap
      paintGameCover(g, x, y1 - h, w, h, i++);
      x += w + 4 + Math.round(r() * 4);
    }
    g.fillStyle = gr; g.fillRect(0, y1 - 200, 1024, 50);
  }
});
/** the floor's tiles (256 x 256 = 1 m: four warm grey tiles), a soft sheen */
const tileTex = () => ctex(akey("shopTiles"), 256, 256, (g, r) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = (i + j) % 2 ? 206 : 196; g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.fillRect(i * 128, j * 128, 128, 128); }
  for (let i = 0; i < 200; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.1)" : "rgba(60,50,40,0.08)"; g.fillRect(r() * 256, r() * 256, 3, 3); }
  g.fillStyle = "rgba(90,74,60,0.4)"; g.fillRect(0, 0, 256, 3); g.fillRect(0, 127, 256, 3); g.fillRect(0, 0, 3, 256); g.fillRect(127, 0, 3, 256);
});
/** the customer display's screen (512 x 336): the price big and bright on a dark navy screen, a thin top line */
const screenTex = () => ctex(akey("screen"), 512, 336, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 336); gr.addColorStop(0, "#14224a"); gr.addColorStop(1, "#0b1530");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 336);
  g.fillStyle = "#7fd0ff"; g.font = "700 40px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Samtals", 256, 74);
  g.fillStyle = "#ffffff"; g.font = "900 104px sans-serif";
  let s = 104; while (g.measureText(PRICE).width > 470 && s > 20) { s -= 4; g.font = `900 ${s}px sans-serif`; }
  g.fillText(PRICE, 256, 188);
  g.fillStyle = "#ffd23f"; g.fillRect(70, 262, 372, 10);
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 326);
});
/** the card terminal's face (128 x 192): a small screen and a keypad */
const terminalTex = () => ctex(akey("terminal"), 128, 192, (g) => {
  g.fillStyle = "#2c2f38"; g.fillRect(0, 0, 128, 192);
  g.fillStyle = "#9fd8b8"; g.fillRect(16, 14, 96, 50);
  g.fillStyle = "#1d3a2c"; g.font = "700 22px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Kort", 64, 40);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = i === 3 ? ["#c8402f", "#e9bf4c", "#3f8a4f"][j] : "#d8d6d0"; g.fillRect(18 + j * 33, 78 + i * 27, 26, 20); }
  g.strokeStyle = "#241726"; g.lineWidth = 5; g.strokeRect(2.5, 2.5, 123, 187);
});
/** the counter's front (1024 x 256): red, the shop's name in cream with a game pad */
const counterTex = () => ctex(akey("counterFront"), 1024, 256, (g) => {
  g.fillStyle = "#c8402f"; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "rgba(0,0,0,0.12)"; for (let x = 0; x < 1024; x += 64) g.fillRect(x, 0, 4, 256);
  g.fillStyle = "#1f2c5c"; g.fillRect(0, 196, 1024, 60);
  g.font = "900 92px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f4efe3"; g.fillText(SHOP_NAME, 560, 104);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.ellipse(120, 104, 62, 38, 0, 0, 7); g.fill();
  g.fillStyle = "#1f2c5c"; g.fillRect(78, 98, 30, 12); g.fillRect(87, 89, 12, 30);
  g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(4, 4, 1016, 248);
});
/** a game poster (256 x 360): a hero and a dragon's head under a title band (the title a stripe, no words) */
const posterTex = (v: number) => ctex(akey("poster" + v), 256, 360, (g) => {
  const bg = ["#2f5d8f", "#3f8a6a", "#6a4a9a"][v % 3];
  g.fillStyle = bg; g.fillRect(0, 0, 256, 360);
  g.fillStyle = "rgba(255,255,255,0.15)"; g.beginPath(); g.arc(128, 150, 110, 0, 7); g.fill();
  g.fillStyle = v % 2 ? "#e9a23a" : "#c8402f"; g.beginPath(); g.moveTo(40, 260); g.quadraticCurveTo(70, 90, 200, 110); g.lineTo(230, 80); g.lineTo(212, 140); g.quadraticCurveTo(150, 150, 120, 260); g.closePath(); g.fill();
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(190, 118, 9, 0, 7); g.fill();
  g.fillStyle = "#f4efe3"; g.fillRect(0, 286, 256, 74); g.fillStyle = "#241726"; g.fillRect(40, 310, 176, 22);
  g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 352);
});
/** the upper wall (256 x 256, 1 m): a warm teal with a faint stripe */
const upperTex = () => ctex(akey("shopUpper"), 256, 256, (g) => {
  g.fillStyle = "#2f6f73"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.05)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256);
});

/** the shop inside as a Group at the set's origin (named parts: "screen") */
export function buildVerslun(o: VerslunOpts): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), { x0, x1, z0, z1, h } = ROOM, seed = o.seed;
  const wood = mat("shelfWood", () => ({ color: "#a8703f" })), woodD = mat("shelfWoodD", () => ({ color: "#6b4a35" })), dark = mat("shopDark", () => ({ color: "#2c2f38" }));
  // floor, ceiling, walls (the shelves cover the walls' lower 2.5 m; the teal upper wall over them)
  const floorT = rp(tileTex());
  b.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), x1 - x0, z1 - z0), mat("shopFloor", () => ({ map: floorT })));
  b.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1)), mat("shopCeiling", () => ({ color: "#efe9dc" })));
  const upper = mat("shopUpperWall", () => ({ map: rp(upperTex()) }));
  b.add(quad(V(x0, 0, z0), V(x1, 0, z0), V(x1, h, z0), V(x0, h, z0), x1 - x0, h), upper);
  b.add(quad(V(x0, 0, z1), V(x0, 0, z0), V(x0, h, z0), V(x0, h, z1), z1 - z0, h), upper);
  b.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, h, z1), V(x1, h, z0), z1 - z0, h), upper);
  b.add(quad(V(x1, 0, z1), V(x0, 0, z1), V(x0, h, z1), V(x1, h, z1), x1 - x0, h), upper);
  b.add(box(V(x0, h - 0.18, z0), V(x1, h, z0 + 0.12)), mat("shopCornice", () => ({ color: "#f4f0e6" })));
  // ---- the shelving units: a back panel of games, the boards, the uprights ----
  const unit = (m: THREE.Matrix4, w: number, v: number) => {
    const H = 2.3, D = 0.38, base = 0.12;
    b.add(quad(V(-w / 2, base, -D + 0.02), V(w / 2, base, -D + 0.02), V(w / 2, base + 2.1, -D + 0.02), V(-w / 2, base + 2.1, -D + 0.02)).applyMatrix4(m), mat("shelfGames" + v, () => ({ map: shelfTex(v) })));
    b.add(box(V(-w / 2, 0, -D), V(w / 2, base, 0)).applyMatrix4(m), woodD);
    for (let k = 0; k <= 5; k++) b.add(box(V(-w / 2, base + k * 0.42 - 0.03, -D), V(w / 2, base + k * 0.42 + 0.01, 0.02)).applyMatrix4(m), wood);
    for (const s of [-1, 1]) b.add(box(V(s * w / 2 - 0.04, 0, -D), V(s * w / 2 + 0.04, H, 0.03)).applyMatrix4(m), woodD);
    b.add(box(V(-w / 2 - 0.05, H, -D), V(w / 2 + 0.05, H + 0.06, 0.04)).applyMatrix4(m), woodD);
  };
  const at = (x: number, z: number, yaw: number) => new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1));
  // the back wall (four units), each side wall (four units along it)
  for (let i = 0; i < 4; i++) unit(at(x0 + 1.15 + i * 2.3, z0 + 0.38, 0), 2.26, (i + seed) % 4);
  for (let i = 0; i < 3; i++) { unit(at(x0 + 0.38, z0 + 2.2 + i * 2.3, Math.PI / 2), 2.26, (i + 1 + seed) % 4); unit(at(x1 - 0.38, z0 + 2.2 + i * 2.3, -Math.PI / 2), 2.26, (i + 2 + seed) % 4); }
  // the shop's name over the back shelves, posters on the upper walls
  b.add(quad(V(-2.6, 2.48, z0 + 0.03), V(2.6, 2.48, z0 + 0.03), V(2.6, 3.06, z0 + 0.03), V(-2.6, 3.06, z0 + 0.03)), mat("shopName", () => ({ map: signTex("shopName", 1536, 172, SHOP_NAME, "#1f2c5c", "#ffd23f", { border: "#ffd23f", shadow: "#c8402f" }) })));
  const poster = (x: number, z: number, yaw: number, name: string, t: () => THREE.Texture, w = 0.56, hh = 0.79, y = 2.45) =>
    b.add(quad(V(-w / 2, y, 0), V(w / 2, y, 0), V(w / 2, y + hh, 0), V(-w / 2, y + hh, 0)).applyMatrix4(at(x, z, yaw)), mat("posterM:" + name, () => ({ map: t() })));
  poster(x0 + 0.02, -1.2, Math.PI / 2, "p0", () => posterTex(0));
  poster(x0 + 0.02, 1.3, Math.PI / 2, "tilbod", () => signTex("tilbod", 400, 300, "TILBOÐ", "#ffd23f", "#c8402f", { border: "#c8402f" }), 0.8, 0.6, 2.5);
  poster(x1 - 0.02, -1.6, -Math.PI / 2, "p1", () => posterTex(1));
  poster(x1 - 0.02, 0.9, -Math.PI / 2, "nyir", () => signTex("nyir", 400, 300, "NÝIR LEIKIR", "#2f8a6a", "#f4efe3", { border: "#f4efe3" }), 0.8, 0.6, 2.5);
  poster(-3.35, z0 + 0.02, 0, "p2", () => posterTex(2), 0.5, 0.7, 2.42); poster(3.35, z0 + 0.02, 0, "p0", () => posterTex(0), 0.5, 0.7, 2.42);
  // ---- the counter: its red front, its dark top; the till, the terminal and the display on it ----
  const { x0: cx0, x1: cx1, z0: cz0, z1: cz1, h: ch } = COUNTER;
  b.add(box(V(cx0, 0, cz0), V(cx1, ch - 0.05, cz1)), woodD);
  b.add(quad(V(cx0, 0.06, cz1 + 0.01), V(cx1, 0.06, cz1 + 0.01), V(cx1, ch - 0.07, cz1 + 0.01), V(cx0, ch - 0.07, cz1 + 0.01)), mat("counterFront", () => ({ map: counterTex() })));
  b.add(box(V(cx0 - 0.05, ch - 0.05, cz0 - 0.05), V(cx1 + 0.05, ch, cz1 + 0.06)), mat("counterTop", () => ({ color: "#3a3f4c" })));
  b.add(box(V(cx0, 0, cz1 - 0.05), V(cx1, 0.06, cz1 + 0.02)), dark);
  // the customer display: a dark bezel on a short post, facing the shop floor; its screen is this set's own (unlit)
  const [sx, sy, sz] = SCREEN.at, hw = SCREEN.w / 2 + 0.035, hh = SCREEN.h / 2 + 0.035;
  b.add(box(V(sx - hw, sy - hh, sz - 0.07), V(sx + hw, sy + hh, sz - 0.005)), dark);
  b.add(box(V(sx - 0.03, ch, sz - 0.07), V(sx + 0.03, sy - hh, sz - 0.03)), dark);
  b.add(box(V(sx - 0.14, ch, sz - 0.14), V(sx + 0.14, ch + 0.03, sz + 0.02)), dark);
  // the till's body beside it (a dark box with a drawer), the card terminal in front, a stack of games
  b.add(box(V(sx - 0.75, ch, sz - 0.45), V(sx - 0.3, ch + 0.16, sz - 0.05)), dark);
  const [tx, ty, tz] = TERMINAL, tq = new THREE.Matrix4().compose(V(tx, ty + 0.05, tz), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.95, -0.25, 0)), V(1, 1, 1));
  b.add(box(V(-0.06, -0.09, -0.025), V(0.06, 0.09, 0.0)).applyMatrix4(tq), dark);
  b.add(quad(V(-0.055, -0.085, 0.002), V(0.055, -0.085, 0.002), V(0.055, 0.085, 0.002), V(-0.055, 0.085, 0.002)).applyMatrix4(tq), mat("terminalFace", () => ({ map: terminalTex() })));
  const cover = (i: number) => mat("gameBox" + i, () => ({ map: gameBoxTex(i) }));
  for (let k = 0; k < 4; k++) { const y = ch + k * 0.018; b.add(box(V(2.6 - 0.07 + k * 0.01, y, -2.2 - 0.095), V(2.6 + 0.07 + k * 0.01, y + 0.017, -2.2 + 0.095)), cover(k)); }
  // ---- a display table of games on the shop floor, near the window ----
  const tb = (x: number, z: number) => {
    b.add(box(V(x - 0.8, 0, z - 0.5), V(x + 0.8, 0.72, z + 0.5)), woodD);
    b.add(box(V(x - 0.85, 0.72, z - 0.55), V(x + 0.85, 0.76, z + 0.55)), wood);
    for (let i = 0; i < 12; i++) {
      const gx = x - 0.62 + (i % 6) * 0.25, gz = z - 0.22 + Math.floor(i / 6) * 0.42, tilt = new THREE.Matrix4().compose(V(gx, 0.82, gz), new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.05, 0, 0)), V(1, 1, 1));
      b.add(box(V(-0.07, -0.095, -0.008), V(0.07, 0.095, 0.008)).applyMatrix4(tilt), cover(i + 3));
    }
  };
  tb(-2.6, 1.4);
  // ---- the ceiling's warm light panels ----
  const panel = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.12, 0.92), fog: false });
  const pg: THREE.BufferGeometry[] = [];
  for (const x of [-2.6, 0, 2.6]) for (const z of [-2.6, -0.2, 2.2]) pg.push(new THREE.PlaneGeometry(1.1, 0.6).rotateX(Math.PI / 2).translate(x, h - 0.01, z));
  for (const gg of pg) g.add(Object.assign(new THREE.Mesh(gg, panel), { name: "light" }));
  b.build(g);
  // the display's screen: unlit, so the price reads in any light
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), new THREE.MeshBasicMaterial({ map: screenTex(), color: new THREE.Color(0.96, 0.96, 0.96), fog: false }));
  screen.position.set(sx, sy, sz); screen.name = "screen";
  g.add(screen);
  return g;
}
/** a game's box front (128 x 180) */
const gameBoxTex = (i: number) => ctex(akey("gameBox" + (i % 8)), 128, 180, (g) => paintGameCover(g, 0, 0, 128, 180, i % 8 + 2));
