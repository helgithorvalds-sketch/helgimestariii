// Kafli 3's people and effects per shot, as card placements (shared/cast/cards.ts), drawn through Kafli 2's person
// helper and props (kafli02/cast.ts), by Skotlisti row. Kári and Sóley (16) in the shop's green vests and name tags:
// arriving (3); each with a carton at the shelves (4); on the stockroom's cartons comparing payslips (5), Sóley up off
// hers waving it (7); Kári on his, hands up, then holding up his stamped statement (8); Kári stacking a shelf,
// whistling (20); Sóley, hands on hips, in front of him (21). In Amma's living room: Amma's hand on Sóley's shoulder on
// the sofa (26); Sóley alone there, waiting (29); Bjarki (15), Kári's little brother, rolling in on his skateboard (30). Bjarki has no recurring card: drawBjarki
// below is this chapter's own, a smaller Kári in a blue cap and a mustard hoodie.
import * as THREE from "three";
import { SOLEY, KARI, AMMA_GOMUL, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo, blob } from "../../shared/cast/cards";
import { bodyFront, Outfit, Expr, INK, Pen, type FrontOpts } from "../../shared/look/toon";
import { person, hand, payslip, nameTag, VEST, type Ctx, type Pen2 } from "../kafli02/cast";
import { ShotDef, stateAt, FACES, FPS, SHOP_SPOTS, ROOM_SPOTS, bjarkiAt, type Faces } from "./story";

type St = ReturnType<typeof stateAt>;
type C3 = Ctx & { st: St; s: ShotDef; w: Faces };
/** card scales: both 16, Kári a touch taller; Amma; Bjarki (15) a head shorter than his brother */
export const KID_SCALE = 0.97, AMMA_SCALE = 0.97, BJARKI_SCALE = 0.88;
const SOLEY_V: Outfit = { ...SOLEY, vest: VEST }, KARI_V: Outfit = { ...KARI, vest: VEST, anorak: false };

/** Bjarki (15), Kári's little brother: Kári's build and freckles in a blue cap and a mustard hoodie (anorak cut) */
export const BJARKI: Outfit = {
  jacket: "#e9a23a", anorak: true, noButtons: true, pants: "#3b4f7a", boots: "#f4f1ea",
  hat: "cap", cap: "#2f5d8f", freckles: true, skin: "#f5c9a0", build: "teen",
};
/** his head shape: his brother's family (Kári is 34) */
export const BJARKI_SEED = 35;
/** Bjarki, front view: an eager lean (head cocked toward the facing side) */
export const drawBjarki = (pen: Pen, expr: Expr, opts: Partial<FrontOpts> = {}) =>
  bodyFront(pen, BJARKI, { mode: "stand", expr, seed: BJARKI_SEED, headTilt: 5, ...opts });

// ---------------- props (design units) ----------------
/** a carton of goods held at the chest, w x h, its top flaps open, cans inside */
const carton = (pp: Pen2, cx: number, cy: number, w: number, h: number) => {
  pp.poly([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], "#c39a62", 5);
  for (let i = 0; i < 4; i++) { const x = cx - w / 2 + (i + 0.5) * w / 4; pp.poly([[x - w / 10, cy - h / 2 - 26], [x + w / 10, cy - h / 2 - 26], [x + w / 10, cy - h / 2 + 4], [x - w / 10, cy - h / 2 + 4]], ["#c8402f", "#2f5d8f", "#f2c230", "#3f8a6a"][i], 4); }
  pp.poly([[cx - w / 2, cy - h / 2], [cx - w / 2 - 22, cy - h / 2 - 30], [cx - w / 2 + 8, cy - h / 2 - 30]], "#b88c56", 4);
  pp.poly([[cx + w / 2, cy - h / 2], [cx + w / 2 + 22, cy - h / 2 - 30], [cx + w / 2 - 8, cy - h / 2 - 30]], "#b88c56", 4);
  pp.poly([[cx - w / 2, cy - h / 2 + 18], [cx + w / 2, cy - h / 2 + 18], [cx + w / 2, cy - h / 2 + 32], [cx - w / 2, cy - h / 2 + 32]], "#d9c79a", 0);
};
/** a can held up (its label band) */
const can = (pp: Pen2, cx: number, cy: number) => {
  pp.poly([[cx - 24, cy - 34], [cx + 24, cy - 34], [cx + 24, cy + 34], [cx - 24, cy + 34]], "#c8402f", 5);
  pp.poly([[cx - 24, cy - 8], [cx + 24, cy - 8], [cx + 24, cy + 12], [cx - 24, cy + 12]], "#f2c230", 0);
  pp.poly([[cx - 24, cy - 34], [cx + 24, cy - 34], [cx + 24, cy - 26], [cx - 24, cy - 26]], "#c9ccd2", 0);
};
/** whistled notes drifting off the lips */
const notes = (pp: Pen2, x: number, y: number) => {
  for (const [dx, dy, s] of [[0, 0, 1], [34, -36, 0.8]] as const) {
    pp.ell(x + dx, y + dy, 11 * s, 8 * s, INK, 0, 0, 360, -0.4); pp.stroke([[x + dx + 10 * s, y + dy], [x + dx + 10 * s, y + dy - 38 * s]], 5, INK);
    pp.stroke([[x + dx + 10 * s, y + dy - 38 * s], [x + dx + 24 * s, y + dy - 28 * s]], 5, INK);
  }
};
/** a skateboard under the soles: the deck, its kicked-up ends, the wheels */
const skateboard = (pp: Pen2) => {
  pp.poly([[176, 966], [196, 976], [404, 976], [424, 966], [430, 978], [410, 986], [190, 986], [170, 978]], "#c8402f", 5);
  for (const x of [222, 378]) { pp.dot(x, 992, 9, INK); pp.dot(x, 992, 6, "#f2c230"); }
};
/** speed lines trailing him */
const speed = (pp: Pen2, x: number) => { for (const [y, l] of [[620, 70], [700, 96], [790, 80], [880, 60]] as const) pp.stroke([[x, y], [x + l, y]], 6, "rgba(36,23,38,0.55)"); };

/** the statement of saved-up allowance Kári fetched (row 8): a white sheet, YFIRLIT at its head, rows of figures, the
 *  last one green, and a red round stamp in its corner */
const yfirlit = (pp: Pen2, cx: number, cy: number, w: number, h: number, rot = 0) => {
  const g = pp.g;
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.fillStyle = INK; g.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
  g.fillStyle = "#f7f3ea"; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = "#2f5d8f"; g.fillRect(-w / 2, -h / 2, w, h * 0.2);
  g.fillStyle = "#f7f3ea"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.round(w * 0.16)}px sans-serif`; g.fillText("YFIRLIT", 0, -h / 2 + h * 0.105);
  for (let i = 0; i < 5; i++) { const y = -h / 2 + h * (0.32 + i * 0.12); g.fillStyle = "#8a8f9a"; g.fillRect(-w * 0.4, y, w * 0.4, h * 0.04); g.fillStyle = i === 4 ? "#2f8a5a" : INK; g.fillRect(w * 0.1, y, w * 0.3, h * 0.04); }
  g.strokeStyle = "#d62f2f"; g.lineWidth = w * 0.03; g.beginPath(); g.arc(w * 0.24, h * 0.3, w * 0.16, 0, 7); g.stroke();
  g.beginPath(); g.arc(w * 0.24, h * 0.3, w * 0.11, 0, 7); g.stroke();
  g.lineWidth = w * 0.035; g.lineCap = "round"; g.beginPath(); g.moveTo(w * 0.19, h * 0.3); g.lineTo(w * 0.23, h * 0.34); g.lineTo(w * 0.3, h * 0.25); g.stroke();
  g.restore();
};

// ---------------- the supermarket ----------------
const bud = (c: C3) => {
  const { w } = c, P = SHOP_SPOTS, sk = SOLEY.skin!, kk = KARI.skin!;
  switch (c.s.row) {
    case 3:
      person(c, { id: "kariIn", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kariIn, sc: KID_SCALE, mode: "stroll", phase: 0.25, facing: 1, look: 0.4, headTilt: -4, over: (pp) => nameTag(pp, 352, 540, "Kári") });
      person(c, { id: "soleyIn", o: SOLEY_V, seed: SEEDS.soley, expr: w.soley!, at: P.soleyIn, sc: KID_SCALE, mode: "stroll", phase: 0.75, facing: -1, look: -0.4, headTilt: 5, over: (pp) => nameTag(pp, 352, 560, "Sóley") });
      break;
    case 4:
      person(c, { id: "kariCarton", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kariAisle, sc: KID_SCALE, facing: 1, look: 0.3, reach: [{ side: -1, to: [204, 650] }, { side: 1, to: [396, 650] }],
        over: (pp) => { carton(pp, 300, 640, 196, 140); hand(pp, 204, 650, kk); hand(pp, 396, 650, kk); } });
      person(c, { id: "soleyCarton", o: SOLEY_V, seed: SEEDS.soley, expr: w.soley!, at: P.soleyAisle, sc: KID_SCALE, facing: -1, look: -0.3, reach: [{ side: -1, to: [204, 664] }, { side: 1, to: [396, 664] }],
        over: (pp) => { carton(pp, 300, 654, 196, 140); hand(pp, 204, 664, sk); hand(pp, 396, 664, sk); } });
      break;
    case 5: case 7:
      person(c, { id: "kariSlip", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kariBox, sc: KID_SCALE, mode: "sit", facing: -1, look: w.wave ? -0.6 : -0.5, lookY: w.wave ? -0.8 : 0.5, reach: [{ side: -1, to: [244, 836] }, { side: 1, to: [356, 832] }],
        over: (pp) => { payslip(pp, 300, 818, 136, 176, 0.06); hand(pp, 244, 836, kk); hand(pp, 356, 832, kk); } });
      if (w.wave) person(c, { id: "soleyWave", o: SOLEY_V, seed: SEEDS.soley, expr: w.soley!, at: P.soleyUp, sc: KID_SCALE, facing: 1, look: 0.4, lookY: -0.4, headTilt: 7, reach: [{ side: 1, to: [452, 250] }],
        over: (pp) => { payslip(pp, 466, 186, 120, 156, 0.22); hand(pp, 452, 250, sk); nameTag(pp, 352, 560, "Sóley"); } });
      else person(c, { id: "soleySlip", o: SOLEY_V, seed: SEEDS.soley, expr: w.soley!, at: P.soleyBox, sc: KID_SCALE, mode: "sit", facing: 1, look: 0.5, lookY: 0.5, reach: [{ side: -1, to: [244, 846] }, { side: 1, to: [356, 842] }],
        over: (pp) => { payslip(pp, 300, 828, 136, 176, -0.06); hand(pp, 244, 846, sk); hand(pp, 356, 842, sk); } });
      break;
    case 8:
      // Kári on his carton: hands up, innocent; then the statement held up in both hands
      if (w.handsUp) person(c, { id: "kariUp", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kariBox, sc: KID_SCALE, mode: "sit", facing: 0, look: -0.15, headTilt: 4, reach: [{ side: -1, to: [150, 360] }, { side: 1, to: [450, 360] }],
        over: (pp) => { hand(pp, 150, 360, kk, 17); hand(pp, 450, 360, kk, 17); } });
      else person(c, { id: "kariYfirlit", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kariBox, sc: KID_SCALE, mode: "sit", facing: 0, look: 0.1, headTilt: -4, reach: [{ side: -1, to: [196, 790] }, { side: 1, to: [404, 790] }],
        over: (pp) => { yfirlit(pp, 300, 770, 230, 250, -0.04); hand(pp, 196, 790, kk); hand(pp, 404, 790, kk); } });
      break;
    case 20:
      // Kári holds a can up to the shelf on his left, whistling
      person(c, { id: "kariStack", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kariShelf, sc: KID_SCALE, facing: -1, look: -0.6, lookY: -0.3, headTilt: 6, reach: [{ side: -1, to: [132, 470] }],
        over: (pp) => { can(pp, 120, 432); hand(pp, 132, 470, kk); notes(pp, 420, 300); nameTag(pp, 352, 540, "Kári"); } });
      break;
    case 21:
      // Sóley in front, hands on hips; Kári behind her at the shelf, sheepish
      person(c, { id: "kariBehind", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kariBack, sc: KID_SCALE, facing: 1, look: 0.5, headTilt: -6, over: (pp) => nameTag(pp, 352, 540, "Kári") });
      person(c, { id: "soleyHips", o: SOLEY_V, seed: SEEDS.soley, expr: w.soley!, at: P.soleyHips, sc: KID_SCALE, facing: -1, look: -0.7, headTilt: -6, reach: [{ side: -1, to: [214, 706] }, { side: 1, to: [386, 706] }],
        over: (pp) => { hand(pp, 214, 706, sk, 13); hand(pp, 386, 706, sk, 13); nameTag(pp, 352, 560, "Sóley"); } });
      break;
  }
};

// ---------------- Amma's living room ----------------
const stofa = (c: C3) => {
  const { w } = c, R = ROOM_SPOTS, ak = AMMA_GOMUL.skin!;
  if (w.pat) {
    person(c, { id: "soleyPat", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soley, sc: KID_SCALE, mode: "sit", facing: 1, look: 0.4, headTilt: -6 });
    person(c, { id: "ammaPat", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", facing: -1, look: -0.6, headTilt: 5, reach: [{ side: -1, to: [92, 740] }],
      over: (pp) => hand(pp, 92, 740, ak) });
  }
  if (w.wait) person(c, { id: "soleyWait", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soley, sc: KID_SCALE, mode: "sit", facing: 0, look: -0.1, lookY: -0.2, headTilt: -4 });
  if (w.board) {
    const p = bjarkiAt(c.st.roll);
    person(c, { id: "bjarkiBoard", o: BJARKI, seed: BJARKI_SEED, expr: w.bjarki!, at: [p[0], 0.055, p[2]], sc: BJARKI_SCALE, facing: -1, look: -0.5, headTilt: 5, tilt: -4, reach: [{ side: -1, to: [140, 560] }, { side: 1, to: [470, 600] }],
      over: (pp) => { skateboard(pp); speed(pp, 480); hand(pp, 140, 560, BJARKI.skin!); hand(pp, 470, 600, BJARKI.skin!); }, noBlob: true });
    blob(c.out, p[0], 0, p[2], c.contact, BJARKI_SCALE);
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: C3 = { cam, up, t: f / FPS, f, out, contact, fov, st, s, w: FACES(s.row ?? 0, st.late) };
  if (s.scene === "bud") bud(c);
  if (s.scene === "stofa") stofa(c);
  return out;
};
