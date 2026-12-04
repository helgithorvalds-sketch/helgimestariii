// Kafli 2's people and effects per shot, as card placements (shared/cast/cards.ts). In the supermarket: Sóley (18) in
// her green shop vest and name tag behind the till, looking up; scanning a carton of milk over the scanner's red glow.
// In Amma's living room: Sóley on the sofa with her phone in her lap (the bank app), then up at her face (386.083 kr.),
// then up off the sofa with it aloft; Kári in the armchair pointing; Amma with the smoothed-out payslip by the bin,
// Sóley on the sofa behind; Kári scratching his neck, Amma holding out the biscuit plate. Props in the hands are drawn
// on the card (design units), outside the head's silhouette. The props and the person helper are exported for Kafli 3
// and 4, which draw their people through this file.
import * as THREE from "three";
import { SOLEY, KARI, AMMA_GOMUL, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, facePts } from "../../shared/cast/cards";
import { bodyFront, Outfit, Expr, INK, type FrontOpts, type Reach } from "../../shared/look/toon";
import { fxGlow } from "../../shared/look/fx";
import { ShotDef, stateAt, FACES, FPS, BUD_SPOTS, ROOM_SPOTS, type Faces, type V3 } from "./story";

type St = ReturnType<typeof stateAt>;
export type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; fov: number };
type C2 = Ctx & { st: St; s: ShotDef; w: Faces };
const T3 = (a: number, b: number, c: number): [number, number, number] => [a, b, c];
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
/** card scales: Sóley at 18 a grown-up's height, Kári a little shorter, Amma */
export const SOLEY_SCALE = 1.0, KARI_SCALE = 0.97, AMMA_SCALE = 0.97;
/** the shop's work vest over Sóley's lopapeysa: green with darker seams (Kafli 3 dresses Kári in it too) */
export const VEST: [string, string] = ["#2e7d5b", "#246349"];
export const SOLEY_VINNA: Outfit = { ...SOLEY, vest: VEST };
export const KARI_VINNA: Outfit = { ...KARI, vest: VEST, anorak: false };

export type Pen2 = Parameters<typeof bodyFront>[0];
export type Who = { id: string; o: Outfit; seed: number; expr: Expr; at: V3; sc: number; mode?: "stand" | "sit" | "stroll"; phase?: number; facing?: -1 | 0 | 1; look?: number; lookY?: number; reach?: Reach[]; tilt?: number; headTilt?: number;
  /** drawn over the body (props in the hands), in design units */
  over?: (pp: Pen2, u: number) => void; key?: object; noBlob?: boolean; nod?: number };
export const person = (c: Ctx, p: Who) => {
  const lid = p.expr === "shock" || p.expr === "laugh" ? 0 : lidAt(c.f, p.seed * 3 + p.id.length);
  const mode = p.mode ?? "stand";
  const o: FrontOpts = { mode, expr: p.expr, seed: p.seed, facing: p.facing ?? 0, look: p.look ?? 0, lookY: p.lookY ?? 0, blink: lid, ...(p.phase !== undefined ? { phase: p.phase } : {}), ...(p.reach ? { reach: p.reach } : {}), ...(p.tilt ? { tilt: p.tilt } : {}), ...(p.headTilt !== undefined ? { headTilt: p.headTilt } : {}), ...(p.nod ? { nod: p.nod } : {}) };
  const u = facePts(p.seed, p.facing ?? 0, mode === "sit" ? "sit" : "stand").u;
  c.out.places.push(card(c.cam, p.id, { e: p.expr, b: lid, f: p.facing ?? 0, l: p.look ?? 0, ly: p.lookY ?? 0, ph: p.phase ?? 0, r: p.reach?.map((r) => r.to) ?? [], n: p.nod ?? 0, ...p.key }, (pp, light) => { bodyFront(pp, p.o, { ...o, light }); p.over?.(pp, u); }, p.at[0], p.at[1], p.at[2], p.sc));
  if (!p.noBlob && mode !== "sit") blob(c.out, p.at[0], p.at[1], p.at[2], c.contact, p.sc);
};
/** a glow halo (additive) */
export const glow = (c: Ctx, p: V3, size: number, tint: [number, number, number], opacity = 1) => c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: p[0], y: p[1], z: p[2], w: size, h: size, mode: "add", tint, opacity });

// ---------------- props drawn in the hands (design units) ----------------
/** a hand (skin `skin`) over a point, a little inked; a mitten when `mitten` is a colour */
export const hand = (pp: Pen2, x: number, y: number, skin: string, r = 15) => { pp.dot(x, y, r + 3, INK); pp.dot(x, y, r, skin); };
/** the phone at (cx, cy), w x h, turned by rot: a dark body, the bank app on its screen (a green header, the balance
 *  when `amount` is given, big enough to read in a close shot) */
export const phone = (pp: Pen2, cx: number, cy: number, w: number, h: number, rot: number, amount?: string) => {
  const g = pp.g;
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.fillStyle = INK; g.beginPath(); g.roundRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 14); g.fill();
  g.fillStyle = "#1c2230"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 10); g.fill();
  const sx = -w / 2 + 5, sy = -h / 2 + 8, sw = w - 10, sh = h - 16;
  g.fillStyle = "#f4f6f8"; g.fillRect(sx, sy, sw, sh);
  g.fillStyle = "#2f8a6a"; g.fillRect(sx, sy, sw, sh * 0.2);
  g.fillStyle = "#f4f6f8"; g.beginPath(); g.arc(sx + sw * 0.18, sy + sh * 0.1, sh * 0.05, 0, 7); g.fill();
  if (amount) {
    g.fillStyle = "#241726"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `700 ${Math.round(sw * 0.13)}px sans-serif`; g.fillText("Innborgun", 0, sy + sh * 0.34);
    let s = Math.round(sw * 0.26); g.font = `900 ${s}px sans-serif`;
    while (g.measureText(amount).width > sw * 0.92 && s > 6) { s -= 1; g.font = `900 ${s}px sans-serif`; }
    g.fillText(amount, 0, sy + sh * 0.5);
  }
  g.fillStyle = "#d8dde3"; for (let i = 0; i < 3; i++) g.fillRect(sx + sw * 0.1, sy + sh * (0.66 + i * 0.1), sw * 0.8, sh * 0.05);
  g.restore();
};
/** a payslip at (cx, cy), w x h: a crumpled-then-smoothed white sheet, its title and rows of figures */
export const payslip = (pp: Pen2, cx: number, cy: number, w: number, h: number, rot = 0, title = "LAUNASEÐILL") => {
  const g = pp.g;
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.fillStyle = INK; g.fillRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10);
  g.fillStyle = "#f7f3ea"; g.fillRect(-w / 2, -h / 2, w, h);
  g.strokeStyle = "rgba(120,110,100,0.35)"; g.lineWidth = 2;
  for (const [x0, y0, x1, y1] of [[-0.5, -0.1, 0.5, 0.05], [-0.2, -0.5, 0.1, 0.5], [-0.5, 0.3, 0.3, 0.5]]) { g.beginPath(); g.moveTo(x0 * w, y0 * h); g.lineTo(x1 * w, y1 * h); g.stroke(); }
  g.fillStyle = "#241726"; g.textAlign = "center"; g.textBaseline = "middle";
  let s = Math.round(w * 0.13); g.font = `900 ${s}px sans-serif`;
  while (g.measureText(title).width > w * 0.9 && s > 6) { s -= 1; g.font = `900 ${s}px sans-serif`; }
  g.fillText(title, 0, -h / 2 + h * 0.1);
  for (let i = 0; i < 6; i++) { const y = -h / 2 + h * (0.24 + i * 0.11); g.fillStyle = "#8a8f9a"; g.fillRect(-w * 0.4, y, w * 0.45, h * 0.035); g.fillStyle = i === 5 ? "#c8402f" : "#241726"; g.fillRect(w * 0.16, y, w * 0.24, h * 0.035); }
  g.restore();
};
/** a plate of biscuits at (cx, cy), w wide, seen a little from above */
export const biscuitPlate = (pp: Pen2, cx: number, cy: number, w: number) => {
  pp.ell(cx, cy, w / 2, w * 0.16, "#f4f1ea", 5);
  pp.ell(cx, cy, w * 0.36, w * 0.1, "#e3ddd0", 0);
  for (const [dx, dy] of [[-0.22, -0.02], [0, -0.06], [0.2, -0.02], [-0.1, 0.03], [0.1, 0.03]]) { pp.ell(cx + dx * w, cy + dy * w, w * 0.11, w * 0.05, "#c98a4a", 3); pp.dot(cx + dx * w - 4, cy + dy * w - 2, 3, "#6b4a35"); }
};
/** Amma's knitting in her lap: two needles crossing, the red piece hanging, the ball of wool beside her */
export const knitting = (pp: Pen2, cx: number, cy: number) => {
  pp.poly([[cx - 46, cy - 6], [cx + 40, cy - 10], [cx + 34, cy + 52], [cx - 40, cy + 56]], "#c8402f", 5);
  for (let i = 0; i < 4; i++) pp.stroke([[cx - 34, cy + 6 + i * 12], [cx + 30, cy + 3 + i * 12]], 3, "#9c2f22");
  pp.stroke([[cx - 70, cy - 40], [cx + 30, cy + 4]], 6, "#e8d7a8"); pp.stroke([[cx + 70, cy - 42], [cx - 28, cy + 2]], 6, "#e8d7a8");
  pp.ell(cx + 92, cy + 58, 30, 26, "#c8402f", 5); pp.arc(cx + 92, cy + 58, 18, 14, 200, 340, 3, "#9c2f22");
};
/** a carton of milk held at (cx, cy): white with a blue band, its gable top */
const milk = (pp: Pen2, cx: number, cy: number) => {
  pp.poly([[cx - 26, cy - 40], [cx + 26, cy - 40], [cx + 26, cy + 50], [cx - 26, cy + 50]], "#f4f6f8", 5);
  pp.poly([[cx - 26, cy - 40], [cx, cy - 62], [cx + 26, cy - 40]], "#e3e8ee", 5);
  pp.poly([[cx - 26, cy], [cx + 26, cy], [cx + 26, cy + 22], [cx - 26, cy + 22]], "#2f5d8f", 0);
};
/** the shop's name tag on the vest, on Sóley's left breast */
export const nameTag = (pp: Pen2, x: number, y: number, name: string) => {
  pp.poly([[x - 34, y - 14], [x + 34, y - 14], [x + 34, y + 14], [x - 34, y + 14]], "#f4efe3", 3);
  pp.g.fillStyle = INK; pp.g.font = "800 17px sans-serif"; pp.g.textAlign = "center"; pp.g.textBaseline = "middle"; pp.g.fillText(name, x, y + 1);
};

// ---------------- the supermarket ----------------
const bud = (c: C2) => {
  const { w } = c, S = BUD_SPOTS.soleyTill, skin = SOLEY.skin!;
  if (w.scan) {
    // Sóley scans a carton of milk over the scanner, its red glow under it
    glow(c, add(BUD_SPOTS.scanner, [0, 0.03, 0]), 0.32, T3(1.0, 0.18, 0.12), 0.8);
    person(c, { id: "soleyScan", o: SOLEY_VINNA, seed: SEEDS.soley, expr: w.soley!, at: S, sc: SOLEY_SCALE, look: -0.5, lookY: 0.5, headTilt: 5, reach: [{ side: -1, to: [160, 560] }],
      over: (pp) => { milk(pp, 146, 512); hand(pp, 160, 560, skin); nameTag(pp, 352, 560, "Sóley"); } });
  } else {
    person(c, { id: "soleyTill", o: SOLEY_VINNA, seed: SEEDS.soley, expr: w.soley!, at: S, sc: SOLEY_SCALE, look: 0.1, lookY: -0.2, headTilt: 6,
      over: (pp) => nameTag(pp, 352, 560, "Sóley") });
  }
};

// ---------------- Amma's living room ----------------
const stofa = (c: C2) => {
  const { w } = c, R = ROOM_SPOTS, sk = SOLEY.skin!, kk = KARI.skin!, ak = AMMA_GOMUL.skin!;
  if (w.phone === "lap") {
    // on the sofa, the phone in her lap, the app's glow on her face
    person(c, { id: "soleyLap", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soleySofa, sc: SOLEY_SCALE, mode: "sit", look: 0.1, lookY: 0.9, headTilt: 6, reach: [{ side: -1, to: [262, 850] }, { side: 1, to: [338, 848] }],
      over: (pp) => { phone(pp, 300, 828, 70, 118, -0.08); hand(pp, 262, 850, sk); hand(pp, 338, 848, sk); } });
  } else if (w.phone === "face") {
    // the phone held up by her face, its figure turned to us: 386.083 kr.; the smile frozen
    person(c, { id: "soleyFace", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soleySofa, sc: SOLEY_SCALE, mode: "sit", look: -0.4, lookY: 0.2, headTilt: -4, reach: [{ side: 1, to: [492, 700] }],
      over: (pp) => { phone(pp, 500, 610, 110, 190, 0.08, "386.083 kr."); hand(pp, 492, 700, sk, 17); } });
  } else if (w.phone === "up") {
    // up off the sofa, the phone aloft: where did the money go?
    person(c, { id: "soleyUp", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soleyUp, sc: SOLEY_SCALE, look: 0.5, lookY: -0.6, headTilt: 8, reach: [{ side: 1, to: [470, 236] }],
      over: (pp) => { phone(pp, 482, 196, 64, 108, 0.22); hand(pp, 470, 236, sk); } });
  }
  if (w.head) {
    // Sóley on the sofa, both hands at her temples (sit mode: the head's centre is at y 623, its sides at x 186 / 414)
    // (nearly a third of her pay!); Kári beside her, turned to her, grinning
    person(c, { id: "soleyHead", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soleySofa, sc: SOLEY_SCALE, mode: "sit", look: 0, lookY: -0.2, headTilt: -3,
      reach: [{ side: -1, to: [182, 580] }, { side: 1, to: [418, 580] }], over: (pp) => { hand(pp, 182, 580, sk, 17); hand(pp, 418, 580, sk, 17); } });
  } else if (w.reading) {
    // Sóley on the sofa with the payslip in both hands, looking up from it
    person(c, { id: "soleyRead", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soleySofa, sc: SOLEY_SCALE, mode: "sit", facing: 1, look: 0.35, lookY: -0.3, headTilt: 6,
      reach: [{ side: -1, to: [222, 806] }, { side: 1, to: [378, 806] }], over: (pp) => { payslip(pp, 300, 790, 170, 210, 0.05); hand(pp, 222, 806, sk); hand(pp, 378, 806, sk); } });
  }
  if (w.kariBeside) {
    person(c, { id: "kariBeside", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kariSofa, sc: KARI_SCALE, mode: "sit", facing: -1, look: -0.8, headTilt: -6 });
  }
  if (w.knit) {
    // Amma in her armchair knitting; on "manstu" a finger comes up out of the knitting, beside her face
    const k = knitting;
    person(c, { id: "ammaKnit", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.ammaChair, sc: AMMA_SCALE, mode: "sit", look: w.finger ? 0.1 : 0, lookY: w.finger ? -0.1 : 0.9, key: { fi: w.finger ? 1 : 0 },
      ...(w.finger ? { nod: 0 } : { nod: 0.22 }),
      reach: w.finger ? [{ side: -1, to: [262, 846] }, { side: 1, to: [470, 420] }] : [{ side: -1, to: [262, 846] }, { side: 1, to: [338, 846] }],
      over: (pp) => { k(pp, 300, 852); if (w.finger) { hand(pp, 470, 420, ak, 17); pp.stroke([[468, 408], [472, 352]], 15, INK); pp.stroke([[468, 408], [472, 354]], 9, ak); } } });
  }
  if (w.point) {
    // Kári in the armchair, sure of it, pointing: the boss took it
    person(c, { id: "kariPoint", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kariChair, sc: KARI_SCALE, mode: "sit", facing: 1, look: 0.8, headTilt: -5, reach: [{ side: 1, to: [520, 600] }],
      over: (pp) => { hand(pp, 520, 600, kk); pp.stroke([[528, 592], [562, 574]], 13, INK); pp.stroke([[528, 592], [560, 575]], 8, kk); } });
  }
  if (w.slip) {
    // Amma by the bin with the smoothed-out payslip; Sóley on the sofa behind, curious
    person(c, { id: "soleyBehind", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soleySofa, sc: SOLEY_SCALE, mode: "sit", facing: 1, look: 0.7, headTilt: 6 });
    person(c, { id: "ammaSlip", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.ammaBin, sc: AMMA_SCALE, facing: -1, look: -0.4, lookY: 0.6, reach: [{ side: -1, to: [214, 612] }, { side: 1, to: [386, 606] }],
      over: (pp) => { payslip(pp, 300, 620, 176, 224, -0.04); hand(pp, 214, 612, ak); hand(pp, 386, 606, ak); } });
  }
  if (w.plate) {
    // Kári scratching his neck, sheepish; Amma holding out the biscuit plate to him
    person(c, { id: "kariScratch", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kariStand, sc: KARI_SCALE, facing: 1, look: 0.6, lookY: 0.3, headTilt: 7, reach: [{ side: 1, to: [418, 446] }],
      over: (pp) => hand(pp, 418, 446, kk) });
    person(c, { id: "ammaPlate", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.ammaPlate, sc: AMMA_SCALE, facing: -1, look: -0.7, reach: [{ side: -1, to: [176, 596] }, { side: 1, to: [262, 612] }],
      over: (pp) => { biscuitPlate(pp, 196, 590, 190); hand(pp, 176, 600, ak); hand(pp, 262, 612, ak); } });
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: C2 = { cam, up, t: f / FPS, f, out, contact, st, s, w: FACES(s.row ?? 0, st.late), fov };
  if (s.scene === "bud") bud(c);
  if (s.scene === "stofa") stofa(c);
  return out;
};
