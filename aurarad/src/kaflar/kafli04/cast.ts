// Kafli 4's people and effects per shot, as card placements (shared/cast/cards.ts), drawn through Kafli 2's person
// helper (kafli02/cast.ts). In Amma's living room: Amma, just retired, on the sofa; Kári in the armchair, arms crossed;
// Amma putting on her glasses beside a grinning Sóley; Amma with the old photo of herself at her first job, Kári
// beside her on the sofa. On the hill: red lopi mittens cupping the little snowball at the top (an effect card in front of the
// world's ball).
import * as THREE from "three";
import { SOLEY, KARI, AMMA_GOMUL, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo } from "../../shared/cast/cards";
import { INK } from "../../shared/look/toon";
import { person, hand, type Ctx, type Pen2 } from "../kafli02/cast";
import { fxMittens } from "./paint";
import { ShotDef, stateAt, FACES, FPS, ROOM_SPOTS, ballAt, ballR, type Faces } from "./story";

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

// ---------------- Amma's living room ----------------
const stofa = (c: C4) => {
  const { w } = c, R = ROOM_SPOTS, ak = AMMA_GOMUL.skin!, kk = KARI.skin!;
  switch (c.s.row) {
    case 1:
      person(c, { id: "ammaSofa", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", facing: 1, look: 0.4, headTilt: 4 });
      break;
    case 2:
      // arms crossed: each hand on the other side's upper arm
      person(c, { id: "kariCross", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kariChair, sc: KID_SCALE, mode: "sit", look: -0.3, lookY: -0.2, headTilt: -7, reach: [{ side: -1, to: [352, 806] }, { side: 1, to: [250, 820] }],
        over: (pp) => { pp.stroke([[236, 790], [364, 800]], 30, INK); pp.stroke([[238, 790], [362, 800]], 22, "#a8392a"); hand(pp, 352, 800, kk); hand(pp, 250, 790, kk); } });
      break;
    case 3:
      person(c, { id: "ammaGlasses", o: { ...AMMA_GOMUL, glasses: undefined }, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", facing: 1, look: 0.2, reach: [{ side: -1, to: [226, 560] }, { side: 1, to: [374, 560] }],
        over: (pp) => { glassesUp(pp, 300, 552); hand(pp, 226, 566, ak); hand(pp, 374, 566, ak); } });
      person(c, { id: "soleyGrin", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: R.soley, sc: KID_SCALE, mode: "sit", facing: -1, look: -0.6, headTilt: -5 });
      break;
    case 8:
      person(c, { id: "ammaPhoto", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: R.amma, sc: AMMA_SCALE, mode: "sit", look: 0.1, lookY: 0.8, headTilt: 5, reach: [{ side: -1, to: [236, 820] }, { side: 1, to: [364, 816] }],
        over: (pp) => { photo(pp, 300, 800); hand(pp, 236, 820, ak); hand(pp, 364, 816, ak); } });
      person(c, { id: "kariPhoto", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: R.kariSofa, sc: KID_SCALE, mode: "sit", facing: -1, look: -0.7, lookY: 0.6, headTilt: -6 });
      break;
  }
};

// ---------------- the hill ----------------
const brekka = (c: C4) => {
  if (!c.w.mittens) return;
  // the mittens cupping the little ball: a card a hand's breadth in front of it, toward the lens
  const p = ballAt(c.st.run), r = ballR(c.st.run), to = new THREE.Vector3(c.cam.pos.x - p[0], 0, c.cam.pos.z - p[2]).normalize();
  c.out.fx.push({ key: "mittens", cw: 512, ch: 384, draw: fxMittens, x: p[0] + to.x * r * 0.9, y: p[1] - r * 0.4, z: p[2] + to.z * r * 0.9, w: r * 3.0, h: r * 2.25, mode: "cut" });
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: C4 = { cam, up, t: f / FPS, f, out, contact, fov, st, s, w: FACES(s.row ?? 0, st.k) };
  if (s.scene === "stofa") stofa(c);
  if (s.scene === "brekka") brekka(c);
  return out;
};
