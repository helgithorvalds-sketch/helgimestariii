// Kafli 1's people and effects per shot, as card placements (shared/cast/cards.ts), by Skotlisti row. On the street:
// Kári walking up to Leikjabúðin with his pocket money (2); outside it with his bag, startled, then a question over
// his head (8: why does he pay tax?), shrugging to the lens (9); at dusk walking home along the pavement as the lamps
// come on one by one (39). In Leikjabúðin: Kári at the counter holding up the game he buys (3), then the receipt held
// up to us, its VAT line lighting (6). In Amma's living room: Kári and Sóley on the sofa, his first payslip in his
// hands (18), Kári up off the sofa (24), Amma looking up from her knitting (25), Kári sitting back down relieved (31),
// Sóley and Kári high-fiving while Amma nods (32).
import * as THREE from "three";
import { SOLEY, KARI, AMMA_GOMUL, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, facePts } from "../../shared/cast/cards";
import { bodyFront, Outfit, Expr, INK, type FrontOpts, type Reach } from "../../shared/look/toon";
import { fxGlow, fxQuestion } from "../../shared/look/fx";
import { fxBurst } from "../../shared/look/toon";
import { ShotDef, stateAt, walkAt, arriveAt, FACES, FPS, SHOP, SCREEN, GATA, ROOM_SPOTS, LAMPS, lampHead, type Faces, type V3 } from "./story";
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

// ---------------- more props: the note, the receipt, the payslip, the knitting ----------------
/** a banknote (Kári's pocket money) at (cx, cy), turned by rot */
const note = (pp: Pen2, cx: number, cy: number, rot: number) => {
  const g = pp.g;
  g.save(); g.translate(cx, cy); g.rotate(rot);
  pp.poly([[-62, -32], [62, -32], [62, 32], [-62, 32]], "#8fb7d9", 6);
  pp.ell(-22, 0, 18, 20, "#5d8db8", 0); pp.poly([[18, -16], [48, -16], [48, 16], [18, 16]], "#b9d3ea", 0);
  pp.stroke([[-50, 22], [50, 22]], 4, "#4f7aa6");
  g.restore();
};
/** the receipt held up in both hands (x0..x1, y0..y1): the shop's name, the game, the total, and "þar af VSK" whose
 *  line lights yellow as hl goes 0 -> 1 */
const receipt = (pp: Pen2, x0: number, y0: number, x1: number, y1: number, hl: number) => {
  const g = pp.g, w = x1 - x0, zig = (y: number, up: number) => Array.from({ length: 13 }, (_, i) => [x0 + (w * i) / 12, y + (i % 2 ? up : 0)] as [number, number]);
  pp.poly([...zig(y0, -7), ...zig(y1, 7).reverse()], "#fbfaf4", 5);
  const line = (t: string, y: number, sz: number, al: CanvasTextAlign = "center", x = (x0 + x1) / 2, wt = 800) => {
    g.font = `${wt} ${sz}px sans-serif`; g.textAlign = al; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText(t, x, y);
  };
  const L = x0 + 14, Rr = x1 - 14;
  line("LEIKJABÚÐIN", y0 + 30, 25, "center", undefined, 900);
  pp.stroke([[L, y0 + 52], [Rr, y0 + 52]], 3, "#9a96a0");
  line("Tölvuleikur", y0 + 86, 22, "left", L, 600); line("10.000 kr.", y0 + 86, 22, "right", Rr, 700);
  pp.stroke([[L, y0 + 112], [Rr, y0 + 112]], 3, "#9a96a0");
  line("Samtals", y0 + 146, 23, "left", L, 900); line("10.000 kr.", y0 + 146, 23, "right", Rr, 900);
  // the VAT line: a yellow marker sweeps over it
  const hy = y0 + 198;
  if (hl > 0) pp.poly([[L - 6, hy - 22], [L - 6 + (Rr - L + 12) * hl, hy - 22], [L - 6 + (Rr - L + 12) * hl, hy + 22], [L - 6, hy + 22]], "#ffd23f", 0);
  line("þar af VSK", hy, 22, "left", L, 800); line("1.935 kr.", hy, 22, "right", Rr, 800);
  for (let i = 0; i < 10; i++) pp.stroke([[L + 30 + i * 18, y1 - 32], [L + 30 + i * 18, y1 - 14]], i % 3 ? 4 : 7, INK); // a barcode
};
/** the payslip on Kári's lap (x0..x1, y0..y1): LAUN at its head and a few lines */
const payslip = (pp: Pen2, x0: number, y0: number, x1: number, y1: number) => {
  const g = pp.g;
  pp.poly([[x0, y0], [x1, y0 + 6], [x1 - 4, y1], [x0 - 4, y1 - 6]], "#fbfaf4", 5);
  g.font = "900 26px sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#2f5d8f"; g.fillText("LAUN", x0 + 14, y0 + 26);
  for (let i = 0; i < 4; i++) pp.stroke([[x0 + 14, y0 + 54 + i * 18], [x1 - 22 - (i % 2) * 30, y0 + 56 + i * 18]], 5, "#b3b0b8");
};
/** Amma's knitting in her lap: two needles crossing, the red piece hanging, the ball of wool beside her */
const knitting = (pp: Pen2, cx: number, cy: number) => {
  pp.poly([[cx - 46, cy - 6], [cx + 40, cy - 10], [cx + 34, cy + 52], [cx - 40, cy + 56]], "#c8402f", 5);
  for (let i = 0; i < 4; i++) pp.stroke([[cx - 34, cy + 6 + i * 12], [cx + 30, cy + 3 + i * 12]], 3, "#9c2f22");
  pp.stroke([[cx - 70, cy - 40], [cx + 30, cy + 4]], 6, "#e8d7a8"); pp.stroke([[cx + 70, cy - 42], [cx - 28, cy + 2]], 6, "#e8d7a8");
  pp.ell(cx + 92, cy + 58, 30, 26, "#c8402f", 5); pp.arc(cx + 92, cy + 58, 18, 14, 200, 340, 3, "#9c2f22");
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
  } else if (w.receipt) {
    // Kári holds the receipt up to us in both hands, below his face; its VAT line lights on "þarna"
    const hl = Math.round(c.st.r * 8) / 8;
    person(c, { id: "kariReceipt", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: K, sc: KID_SCALE, look: 0, lookY: 0.7, headTilt: 3, key: { hl },
      reach: [{ side: -1, to: [178, 724] }, { side: 1, to: [422, 724] }],
      over: (pp) => { receipt(pp, 166, 478, 434, 742, hl); hand(pp, 178, 726); hand(pp, 422, 726); } });
  }
};

// ---------------- the street ----------------
/** the street lamps' glow at dusk (their heads and a soft halo), for the lamps in front of the lens within r m, each
 *  at its own strength (on: 0..1) */
const lampGlows = (c: Ctx, r: number, on: (i: number) => number) => {
  const fwd = new THREE.Vector3().crossVectors(c.up, c.cam.right);
  LAMPS.forEach((L, i) => {
    const h = lampHead(L), dx = h[0] - c.cam.pos.x, dz = h[2] - c.cam.pos.z, d = Math.hypot(dx, dz), k = on(i);
    if (d > r || dx * fwd.x + dz * fwd.z < 0 || k <= 0.02) return;
    glow(c, add(h, [0, -0.05, 0]), 1.3 + 0.02 * d, T3(1.25, 0.86, 0.45), 0.95 * k);
    glow(c, add(h, [0, -0.3, 0]), 4.2 + 0.05 * d, T3(0.5, 0.33, 0.16), 0.7 * k);
  });
};
/** each lamp's light at dusk (row 39) as the lamps come on one by one up the street away from Kári: 0..1 */
export const lampOn = (lamps: number) => (i: number) => {
  const x = LAMPS[i][0], t0 = 0.04 + 0.5 * Math.max(0, Math.min(1, (x + 6) / 96));
  return Math.max(0, Math.min(1, (lamps - t0) / 0.07));
};
const gata = (c: Ctx) => {
  const { w, s, st } = c;
  if (s.dusk) lampGlows(c, 220, lampOn(st.lamps));
  const phase = Math.round(((c.t * 0.95) % 1) * 24) / 24; // (quantized: the card's key names it)
  if (w.money) {
    // Kári walks up to the shop with his pocket money (row 2), then stops in front of it, looking at the window
    const moving = st.walk < 1, p = arriveAt(st.walk);
    person(c, { id: "kariMoney", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: p, sc: KID_SCALE, mode: moving ? "stroll" : "stand", ...(moving ? { phase } : {}),
      look: moving ? 0.5 : 0.35, lookY: moving ? 0 : -0.5, headTilt: 4, reach: [{ side: 1, to: [410, 640] }], over: (pp) => { note(pp, 430, 616, -0.35); hand(pp, 410, 640); } });
  } else if (w.walk) {
    // Kári walks home toward the lens along the pavement, his bag in his hand
    const p = walkAt(st.walk);
    person(c, { id: "kariWalk", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: p, sc: KID_SCALE, mode: "stroll", phase, look: -0.15, headTilt: -3, reach: [{ side: -1, to: [204, 690] }],
      over: (pp) => bag(pp, 204, 690) });
  } else if (w.shrug) {
    // Kári shrugs to the lens: both hands out at his shoulders, palms up, his bag hanging from one wrist
    person(c, { id: "kariShrug", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: GATA.kari, sc: KID_SCALE, look: 0, headTilt: -8,
      reach: [{ side: -1, to: [138, 536] }, { side: 1, to: [462, 536] }], over: (pp) => { bag(pp, 138, 548); hand(pp, 462, 536, 17); } });
  } else if (w.bag) {
    // Kári outside the shop, his bag in his hand: startled, then puzzled with a question over his head
    person(c, { id: "kariBag", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: GATA.kari, sc: KID_SCALE, look: -0.4, lookY: w.question ? -0.8 : 0, headTilt: w.question ? 7 : 0, reach: [{ side: -1, to: [204, 690] }],
      over: (pp) => bag(pp, 204, 690) });
    if (w.question) {
      const q = add(GATA.kari, [0.42, 1.78 + 0.03 * Math.sin(c.t * 4), 0]), bob = 1 + 0.04 * Math.sin(c.t * 5);
      c.out.fx.push({ key: "question", cw: 200, ch: 260, draw: fxQuestion, x: q[0], y: q[1], z: q[2], w: 0.3 * bob, h: 0.39 * bob, mode: "cut", rot: -0.15 });
    }
  }
};

// ---------------- Amma's living room ----------------
const stofa = (c: Ctx) => {
  const { w, st } = c, R = ROOM_SPOTS;
  // the high five (row 32): Kári slides over to Sóley and they meet hands over the seat between them
  const kariAt: V3 = w.five ? add(R.kari, [-0.24, 0, 0]) : R.kari;
  person(c, { id: "soleySofa", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soley, sc: KID_SCALE, mode: "sit", facing: 1, look: 0.6, headTilt: 5,
    ...(w.five ? { reach: [{ side: 1 as const, to: [488, 560] as [number, number] }], over: (pp: Pen2) => hand(pp, 488, 560, 16) } : {}) });
  if (st.up) {
    // Kári up off the sofa, the payslip in his hand
    person(c, { id: "kariUp", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kariUp, sc: KID_SCALE, look: -0.3, headTilt: -5, reach: [{ side: 1, to: [420, 600] }],
      over: (pp) => { payslip(pp, 382, 540, 520, 660); hand(pp, 420, 600); } });
  } else {
    person(c, { id: "kariSofa", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: kariAt, sc: KID_SCALE, mode: "sit", facing: -1, look: -0.4, headTilt: -4,
      ...(w.five ? { reach: [{ side: -1 as const, to: [112, 560] as [number, number] }], over: (pp: Pen2) => hand(pp, 112, 560, 16) }
        : w.payslip ? { lookY: 0.4, reach: [{ side: -1 as const, to: [228, 842] as [number, number] }, { side: 1 as const, to: [372, 842] as [number, number] }],
          over: (pp: Pen2) => { payslip(pp, 214, 770, 386, 880); hand(pp, 228, 846); hand(pp, 372, 846); } } : {}) });
  }
  if (w.five) {
    // a little star burst where their hands meet
    const m = add(R.kari, [-0.51, 0.98, 0.05]), k = 1 + 0.15 * Math.sin(c.t * 9);
    c.out.fx.push({ key: "five", cw: 256, ch: 256, draw: (p) => fxBurst(p, 0.6, "#fff3b0", 10, 30, 118), x: m[0], y: m[1], z: m[2], w: 0.42 * k, h: 0.42 * k, mode: "cut" });
  }
  // Amma in her armchair: knitting, her eyes on it, until she looks up
  const down = w.knit && (w.amma === "neutral");
  person(c, { id: "ammaChair", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", look: down ? 0 : -0.5, lookY: down ? 1 : 0.2,
    ...(down ? { nod: 0.25 } : {}), ...(w.knit ? { reach: [{ side: -1 as const, to: [262, 846] as [number, number] }, { side: 1 as const, to: [338, 846] as [number, number] }], over: (pp: Pen2) => { knitting(pp, 300, 852); } } : {}) });
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st, s, w: FACES(s.row ?? 0, st.late), fov };
  if (s.scene === "verslun") verslun(c);
  if (s.scene === "gata") gata(c);
  if (s.scene === "stofa") stofa(c);
  return out;
};
