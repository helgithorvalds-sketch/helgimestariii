// Kafli 1's people and effects per shot, as card placements (shared/cast/cards.ts). In Leikjabúðin: Kári at the counter
// holding up the game he buys, then holding it at his chest by the customer display, its screen's soft glow. On the
// street: Kári outside the shop with his bag and a question over his head (why does he pay tax?); at dusk walking home
// along the pavement, the street lamps and the lit windows glowing. In Amma's living room: Kári and Sóley on the sofa,
// Amma in her armchair.
import * as THREE from "three";
import { SOLEY, KARI, AMMA_GOMUL, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, facePts } from "../../shared/cast/cards";
import { bodyFront, Outfit, Expr, INK, type FrontOpts, type Reach } from "../../shared/look/toon";
import { fxGlow, fxQuestion } from "../../shared/look/fx";
import { ShotDef, stateAt, walkAt, FACES, FPS, SHOP, SCREEN, GATA, ROOM_SPOTS, LAMPS, lampHead, type Faces, type V3 } from "./story";
import { paintGameCover } from "./gata-paint";

type St = ReturnType<typeof stateAt>;
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; st: St; s: ShotDef; w: Faces; fov: number };
const T3 = (a: number, b: number, c: number): [number, number, number] => [a, b, c];
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
export const KID_SCALE = 0.95, AMMA_SCALE = 0.97;

type Pen2 = Parameters<typeof bodyFront>[0];
type Who = { id: string; o: Outfit; seed: number; expr: Expr; at: V3; sc: number; mode?: "stand" | "sit" | "stroll"; phase?: number; facing?: -1 | 0 | 1; look?: number; lookY?: number; reach?: Reach[]; tilt?: number; headTilt?: number;
  /** drawn over the body (props in the hands), in design units */
  over?: (pp: Pen2, u: number) => void; key?: object; noBlob?: boolean };
const person = (c: Ctx, p: Who) => {
  const lid = p.expr === "shock" || p.expr === "laugh" ? 0 : lidAt(c.f, p.seed * 3 + p.id.length);
  const mode = p.mode ?? "stand";
  const o: FrontOpts = { mode, expr: p.expr, seed: p.seed, facing: p.facing ?? 0, look: p.look ?? 0, lookY: p.lookY ?? 0, blink: lid, ...(p.phase !== undefined ? { phase: p.phase } : {}), ...(p.reach ? { reach: p.reach } : {}), ...(p.tilt ? { tilt: p.tilt } : {}), ...(p.headTilt !== undefined ? { headTilt: p.headTilt } : {}) };
  const u = facePts(p.seed, p.facing ?? 0, mode === "sit" ? "sit" : "stand").u;
  c.out.places.push(card(c.cam, p.id, { e: p.expr, b: lid, f: p.facing ?? 0, l: p.look ?? 0, ly: p.lookY ?? 0, ph: p.phase ?? 0, r: p.reach?.map((r) => r.to) ?? [], ...p.key }, (pp, light) => { bodyFront(pp, p.o, { ...o, light }); p.over?.(pp, u); }, p.at[0], p.at[1], p.at[2], p.sc));
  if (!p.noBlob && mode !== "sit") blob(c.out, p.at[0], p.at[1], p.at[2], c.contact, p.sc);
};
/** a glow halo (additive) */
const glow = (c: Ctx, p: V3, size: number, tint: [number, number, number], opacity = 1, flat = false) => c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: p[0], y: p[1], z: p[2], w: size, h: size, mode: "add", tint, opacity, ...(flat ? { flat: true } : {}) });

// ---------------- props drawn in the hands (design units) ----------------
/** the game's box at (cx, cy), w x h, turned by `rot`: its cover and an inked edge */
const gameBox = (pp: Pen2, cx: number, cy: number, w: number, h: number, rot: number) => {
  const g = pp.g;
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.fillStyle = INK; g.fillRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10);
  g.fillStyle = "#1f2c5c"; g.fillRect(w / 2 - 2, -h / 2 + 4, 8, h - 4); // the box's spine edge
  paintGameCover(g, -w / 2, -h / 2, w, h, 0);
  g.restore();
};
/** a hand (Kári's skin) over a point, a little inked */
const hand = (pp: Pen2, x: number, y: number, r = 15) => { pp.dot(x, y, r + 3, INK); pp.dot(x, y, r, KARI.skin ?? "#f5c9a0"); };
/** Leikjabúðin's bag hanging from a hand at (hx, hy): navy paper with the yellow game pad, two handles */
const bag = (pp: Pen2, hx: number, hy: number) => {
  const w = 120, h = 140, x0 = hx - w / 2, y0 = hy + 36;
  pp.stroke([[hx - 30, y0 + 4], [hx - 14, hy], [hx + 14, hy], [hx + 30, y0 + 4]], 6, INK);
  pp.poly([[x0, y0], [x0 + w, y0], [x0 + w + 4, y0 + h], [x0 - 4, y0 + h]], "#1f2c5c", 6);
  pp.poly([[x0, y0], [x0 + w, y0], [x0 + w - 6, y0 + 12], [x0 + 6, y0 + 12]], "#2f4470", 0);
  pp.ell(hx, y0 + 74, 34, 20, "#ffd23f", 4);
  pp.dot(hx - 14, y0 + 74, 5, "#1f2c5c"); pp.dot(hx + 14, y0 + 72, 5, "#c8402f");
  hand(pp, hx, hy, 14);
};

// ---------------- Leikjabúðin ----------------
const verslun = (c: Ctx) => {
  const { w } = c, K = SHOP.kari;
  // the display's screen glowing softly into the room
  glow(c, add(SHOP.screen, [0, 0, 0.06]), SCREEN.w * 2.2, T3(0.25, 0.4, 0.75), 0.55);
  if (w.game === "up") {
    // Kári holds the game up beside his head (outside its silhouette), grinning at us
    // (on his left, so the display on the counter beside him stays clear)
    person(c, { id: "kariUp", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: K, sc: KID_SCALE, look: 0.2, headTilt: 5, reach: [{ side: -1, to: [130, 392] }],
      over: (pp) => { gameBox(pp, 122, 330, 104, 144, -0.14); hand(pp, 134, 394); } });
  } else if (w.game === "chest") {
    // Kári holds it at his chest in both hands, looking over at the price on the display
    person(c, { id: "kariGame", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: K, sc: KID_SCALE, look: 0.8, lookY: -0.4, headTilt: 4, reach: [{ side: -1, to: [236, 640] }, { side: 1, to: [364, 636] }],
      over: (pp) => { gameBox(pp, 300, 612, 128, 172, -0.05); hand(pp, 238, 640); hand(pp, 362, 636); } });
  }
};

// ---------------- the street ----------------
/** the street lamps' glow at dusk (their heads and a soft halo), for the lamps in front of the lens within r m */
const lampGlows = (c: Ctx, r: number) => {
  const fwd = new THREE.Vector3().crossVectors(c.up, c.cam.right);
  for (const L of LAMPS) {
    const h = lampHead(L), dx = h[0] - c.cam.pos.x, dz = h[2] - c.cam.pos.z, d = Math.hypot(dx, dz);
    if (d > r || dx * fwd.x + dz * fwd.z < 0) continue;
    glow(c, add(h, [0, -0.05, 0]), 1.3 + 0.02 * d, T3(1.25, 0.86, 0.45), 0.95);
    glow(c, add(h, [0, -0.3, 0]), 4.2 + 0.05 * d, T3(0.5, 0.33, 0.16), 0.7);
  }
};
const gata = (c: Ctx) => {
  const { w, s } = c;
  if (s.dusk) lampGlows(c, 220);
  if (w.walk) {
    // Kári walks home toward the lens along the pavement, his bag in his hand
    const p = walkAt(c.st.walk), phase = Math.round(((c.t * 0.95) % 1) * 24) / 24; // (quantized: the card's key names it)
    person(c, { id: "kariWalk", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: p, sc: KID_SCALE, mode: "stroll", phase, look: -0.15, headTilt: -3, reach: [{ side: -1, to: [204, 690] }],
      over: (pp) => bag(pp, 204, 690) });
  } else if (w.bag) {
    // Kári outside the shop, his bag in his hand, puzzled; a question over his head
    person(c, { id: "kariBag", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: GATA.kari, sc: KID_SCALE, look: -0.4, lookY: -0.8, headTilt: 7, reach: [{ side: -1, to: [204, 690] }],
      over: (pp) => bag(pp, 204, 690) });
    if (w.question) {
      const q = add(GATA.kari, [0.42, 1.78 + 0.03 * Math.sin(c.t * 4), 0]), bob = 1 + 0.04 * Math.sin(c.t * 5);
      c.out.fx.push({ key: "question", cw: 200, ch: 260, draw: fxQuestion, x: q[0], y: q[1], z: q[2], w: 0.3 * bob, h: 0.39 * bob, mode: "cut", rot: -0.15 });
    }
  }
};

// ---------------- Amma's living room ----------------
const stofa = (c: Ctx) => {
  const { w } = c, R = ROOM_SPOTS;
  person(c, { id: "soleySofa", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soley, sc: KID_SCALE, mode: "sit", facing: 1, look: 0.6, headTilt: 5 });
  person(c, { id: "kariSofa", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kari, sc: KID_SCALE, mode: "sit", facing: -1, look: -0.4, headTilt: -4 });
  person(c, { id: "ammaChair", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", look: -0.5, lookY: 0.2 });
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st, s, w: FACES(s.row ?? 0, st.k), fov };
  if (s.scene === "verslun") verslun(c);
  if (s.scene === "gata") gata(c);
  if (s.scene === "stofa") stofa(c);
  return out;
};
