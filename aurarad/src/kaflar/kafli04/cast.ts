// Kafli 4's people and effects per shot, as card placements (shared/cast/cards.ts), by Skotlisti row, drawn through
// Kafli 2's person helper (kafli02/cast.ts). In Amma's living room: Amma, just retired, on the sofa by her colleagues'
// bouquet (3); knitting under the wall calendar, then her phone up as the pension comes in (4); the calendar flipping
// month after month above her smile (5); Kári leaning back in the armchair, arms crossed (7); Amma putting on her
// glasses beside a grinning Sóley (8); Kári uncrossing his arms and leaning in (12); on the armchair's edge with his
// question (25); Amma nodding behind him as he grins (26); Amma laughing with her coffee cup, the phone beeping again
// (31); Kári shrugging (32); Amma with the old photo of herself at her first job, Kári beside her on the sofa (39). On the
// hill: red lopi mittens cupping the little snowball at the top (13; an effect card in front of the world's ball).
import * as THREE from "three";
import { SOLEY, KARI, AMMA_GOMUL, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo } from "../../shared/cast/cards";
import { INK, type Pen } from "../../shared/look/toon";
import { person, hand, phone, type Ctx, type Pen2 } from "../kafli02/cast";
import { CALENDAR } from "../kafli02/geo";
import { fxMittens, fxCalendar, MONTHS } from "./paint";
import { ShotDef, stateAt, FACES, FPS, ROOM_SPOTS, inRoom, ballAt, ballR, type Faces, type V3 } from "./story";

type St = ReturnType<typeof stateAt>;
type C4 = Ctx & { st: St; s: ShotDef; w: Faces };
export const KID_SCALE = 0.97, AMMA_SCALE = 0.97;

/** the old photo in Amma's hands: a white-bordered print, sepia, a young woman in a work coat at a counter */
const photo = (pp: Pen2, cx: number, cy: number) => {
  pp.poly([[cx - 70, cy - 52], [cx + 70, cy - 52], [cx + 70, cy + 52], [cx - 70, cy + 52]], "#f4efe3", 5);
  pp.poly([[cx - 60, cy - 42], [cx + 60, cy - 42], [cx + 60, cy + 40], [cx - 60, cy + 40]], "#c9a77c", 0);
  pp.poly([[cx - 60, cy + 10], [cx + 60, cy + 10], [cx + 60, cy + 40], [cx - 60, cy + 40]], "#8a6a4a", 0);
  pp.dot(cx - 8, cy - 18, 13, "#e9d3b4"); pp.ell(cx - 8, cy + 12, 16, 22, "#f4efe3", 0); pp.ell(cx - 8, cy - 28, 15, 8, "#6e4328", 0);
};
/** the glasses held up by their arms in both hands, about to go on */
const glassesUp = (pp: Pen2, cx: number, cy: number) => {
  for (const s of [-1, 1]) pp.ell(cx + s * 34, cy, 26, 22, "rgba(220,235,245,0.35)", 6);
  pp.stroke([[cx - 9, cy - 4], [cx + 9, cy - 4]], 6, "#6b4a3a");
};
/** knitting in her lap: two needles crossing, the red piece hanging, the ball of wool beside her */
const knitting = (pp: Pen2, cx: number, cy: number) => {
  pp.poly([[cx - 44, cy - 4], [cx + 40, cy - 8], [cx + 36, cy + 48], [cx - 40, cy + 52]], "#2f6fb8", 5);
  for (let i = 0; i < 3; i++) pp.stroke([[cx - 32, cy + 8 + i * 13], [cx + 30, cy + 5 + i * 13]], 3, "#f4efe3");
  pp.stroke([[cx - 66, cy - 38], [cx + 28, cy + 4]], 6, "#e8d7a8"); pp.stroke([[cx + 66, cy - 40], [cx - 26, cy + 2]], 6, "#e8d7a8");
  pp.ell(cx - 96, cy + 52, 28, 24, "#2f6fb8", 5);
};
/** the coffee cup raised in one hand: white with a red band, a wisp of steam */
const cup = (pp: Pen2, cx: number, cy: number) => {
  pp.poly([[cx - 30, cy - 28], [cx + 30, cy - 28], [cx + 24, cy + 30], [cx - 24, cy + 30]], "#f7f3ea", 5);
  pp.poly([[cx - 28, cy - 10], [cx + 28, cy - 10], [cx + 27, cy + 2], [cx - 27, cy + 2]], "#c8402f", 0);
  pp.ell(cx + 36, cy, 12, 15, null, 6);
  pp.ell(cx, cy - 28, 30, 7, "#6b4a35", 4);
  for (const dx of [-10, 10]) pp.stroke([[cx + dx, cy - 44], [cx + dx + 8, cy - 62], [cx + dx - 2, cy - 82]], 4, "rgba(255,255,255,0.8)");
};
/** the phone's beep: two arcs of sound either side of it, while `on` */
const beep = (pp: Pen2, cx: number, cy: number) => {
  for (const s of [-1, 1]) for (const r of [58, 82]) pp.stroke(Array.from({ length: 7 }, (_, i) => { const a = (-40 + (i * 80) / 6) * (Math.PI / 180); return [cx + s * r * Math.cos(a), cy + r * Math.sin(a)] as [number, number]; }), 7, "#ffd23f");
};

// ---------------- Amma's living room ----------------
const stofa = (c: C4) => {
  const { w, st, f, s } = c, R = ROOM_SPOTS, ak = AMMA_GOMUL.skin!, kk = KARI.skin!;
  const row = s.row ?? 0;
  // ---- Amma on the sofa ----
  if (w.amma && !w.glasses && !w.photo) {
    // the phone beeps for 14 frames from the shot's swap (row 4) or its first frames (row 31)
    const beepAt = s.swap ?? s.a + 6, beeping = w.phone && f >= beepAt && f < beepAt + 16 && Math.floor((f - beepAt) / 4) % 2 === 0;
    const nod = w.nod ? Math.round(4 * Math.max(0, Math.sin(Math.max(0, f - s.a - 4) * 0.28)) * (f - s.a < 60 ? 1 : 0)) / 4 * 0.45 : 0;
    const props = w.knit
      ? { reach: [{ side: -1 as const, to: [262, 846] as [number, number] }, { side: 1 as const, to: [338, 846] as [number, number] }], lookY: 0.7, over: (pp: Pen2) => { knitting(pp, 300, 852); hand(pp, 262, 846, ak); hand(pp, 338, 846, ak); } }
      : w.cup && w.phone
        ? { reach: [{ side: 1 as const, to: [418, 640] as [number, number] }, { side: -1 as const, to: [212, 820] as [number, number] }], over: (pp: Pen2) => { cup(pp, 418, 600); hand(pp, 418, 640, ak); phone(pp, 196, 806, 62, 104, 0.25, "Lífeyrir"); hand(pp, 212, 828, ak); if (beeping) beep(pp, 196, 806); } }
        : w.phone
          ? { reach: [{ side: 1 as const, to: [418, 700] as [number, number] }], lookY: 0.15, look: 0.35, over: (pp: Pen2) => { phone(pp, 420, 662, 82, 136, 0.12, "Lífeyrir"); hand(pp, 418, 716, ak); if (beeping) beep(pp, 420, 662); } }
          : {};
    person(c, { id: "amma" + row, o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma, at: R.amma, sc: AMMA_SCALE, mode: "sit", facing: 1, look: 0.25, headTilt: 4, nod, key: { beeping }, ...props });
  }
  if (w.glasses) {
    person(c, { id: "ammaGlasses", o: { ...AMMA_GOMUL, glasses: undefined }, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", facing: 1, look: 0.2, reach: [{ side: -1, to: [226, 560] }, { side: 1, to: [374, 560] }],
      over: (pp) => { glassesUp(pp, 300, 552); hand(pp, 226, 566, ak); hand(pp, 374, 566, ak); } });
    person(c, { id: "soleyGrin", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soley, sc: KID_SCALE, mode: "sit", facing: -1, look: -0.6, headTilt: -5 });
  }
  if (w.photo) {
    person(c, { id: "ammaPhoto", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", look: 0.1, lookY: 0.8, headTilt: 5, reach: [{ side: -1, to: [236, 820] }, { side: 1, to: [364, 816] }],
      over: (pp) => { photo(pp, 300, 800); hand(pp, 236, 820, ak); hand(pp, 364, 816, ak); } });
    person(c, { id: "kariPhoto", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kariSofa, sc: KID_SCALE, mode: "sit", facing: -1, look: -0.7, lookY: st.late ? 0.1 : 0.6, headTilt: -6 });
  }
  // ---- Kári in the armchair ----
  if (w.kari && !w.photo) {
    const at = w.lean ? R.kariEdge : R.kariChair;
    if (w.cross) {
      // arms crossed: each hand on the other side's upper arm
      person(c, { id: "kariCross", o: KARI, seed: SEEDS.kari, expr: w.kari, at, sc: KID_SCALE, mode: "sit", look: -0.3, lookY: -0.2, headTilt: -7, reach: [{ side: -1, to: [352, 806] }, { side: 1, to: [250, 820] }],
        over: (pp) => { pp.stroke([[236, 790], [364, 800]], 30, INK); pp.stroke([[238, 790], [362, 800]], 22, "#a8392a"); hand(pp, 352, 800, kk); hand(pp, 250, 790, kk); } });
    } else if (w.shrug) {
      // a shrug: hands out wide, palms up, head on one side; his eyes on Amma behind him
      person(c, { id: "kariShrug", o: KARI, seed: SEEDS.kari, expr: w.kari, at, sc: KID_SCALE, mode: "sit", look: -0.75, lookY: -0.1, headTilt: 9, reach: [{ side: -1, to: [118, 690] }, { side: 1, to: [482, 690] }],
        over: (pp) => { hand(pp, 118, 690, kk, 17); hand(pp, 482, 690, kk, 17); } });
    } else {
      // leaning in, elbows on his knees, hands together in front
      person(c, { id: "kariLean", o: KARI, seed: SEEDS.kari, expr: w.kari, at, sc: KID_SCALE, mode: "sit", look: row === 26 ? -0.45 : 0.05, lookY: row === 26 ? -0.2 : 0.05, headTilt: row === 26 ? -5 : 4, nod: 0.08,
        reach: [{ side: -1, to: [276, 850] }, { side: 1, to: [324, 850] }], over: (pp) => { hand(pp, 276, 852, kk); hand(pp, 324, 852, kk); } });
    }
  }
  // ---- the calendar on the wall flipping month after month (row 5) ----
  if (w.flip && s.ramp) {
    const step = 5, n = Math.max(0, Math.floor((f - s.ramp[0]) / step)), p = Math.max(0, (f - s.ramp[0]) / step - n);
    const [cx, cy, cz] = inRoom(CALENDAR.at), W = CALENDAR.w, H = CALENDAR.h;
    const page = (i: number) => ({ key: "cal:" + (i % 12), cw: 384, ch: 540, draw: (pen: Pen) => fxCalendar(pen, MONTHS[i % 12], "1.") });
    c.out.fx.push({ ...page(n), x: cx, y: cy, z: cz + 0.03, w: W, h: H, mode: "cut" });
    if (n >= 1) {
      // the page just torn off flies up and out of the frame, turning
      c.out.fx.push({ ...page(n + 11), x: cx + 0.9 * p, y: cy + 0.15 + 0.9 * p, z: cz + 0.06 + 0.4 * p, w: W * (1 - 0.2 * p), h: H * (1 - 0.2 * p), rot: -1.4 * p, mode: "cut" });
    }
  }
};

// ---------------- the hill ----------------
const brekka = (c: C4) => {
  if (!c.w.mittens) return;
  // the mittens cupping the little ball: a card a hand's breadth in front of it, toward the lens; patting it round
  // (its centre a quarter of the ball low: the snow takes the cuffs, as if the arms reach in from below the lens)
  const p = ballAt(c.st.run), r = ballR(c.st.run), to = new THREE.Vector3(c.cam.pos.x - p[0], 0, c.cam.pos.z - p[2]).normalize();
  const pat = 0.04 * Math.sin(c.f * 0.5) * r;
  c.out.fx.push({ key: "mittens", cw: 512, ch: 384, draw: fxMittens, x: p[0] + to.x * r * 0.9, y: p[1] - r * 0.25 + pat, z: p[2] + to.z * r * 0.9, w: r * 3.0, h: r * 2.25, mode: "cut" });
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: C4 = { cam, up, t: f / FPS, f, out, contact, fov, st, s, w: FACES(s.row ?? 0, st.late) };
  if (s.scene === "stofa") stofa(c);
  if (s.scene === "brekka") brekka(c);
  return out;
};
export type { V3 };
