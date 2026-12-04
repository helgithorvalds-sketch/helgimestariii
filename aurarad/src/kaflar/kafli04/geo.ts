// Auraráð Kafli 4 ("Af hverju borgum við í lífeyrissjóð?": why we pay into a pension fund): the world's contract,
// pure (no three.js). Two places, far apart in one scene: Amma's living room (the shared set stofa, by day, with the
// calendar on the 1st and her colleagues' farewell bouquet on the coffee table: kafli02/stofa-extra.ts), and the
// snowy hill below Esja (brekka) on a clear winter day: a long slope falling toward the lens from a plateau, the age
// signs along the snowball's run (17, 27, 47 and 67 ÁRA), spruce at its sides, Esja's long flat-topped ridge behind
// with its snow-covered lava terraces. The snowball is made small at the top and rolls down the slope, growing faster
// the bigger it gets, to stop huge by the 67 sign; in the wide shot every generation rolls its own. Who is where, who
// looks how, the shot definition, its light and key, its story state, the ball's run and the chapter's cache keys.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01, sm, vnoise } from "../../shared/math";
import { STOFA_AT, SOFA_SEAT, SIT } from "../kafli02/geo";
import { STOFA_SPOTS } from "../../shared/sets/stofa-geo";
export type V3 = [number, number, number];
export { clamp01, STOFA_AT, SOFA_SEAT, SIT };

export const FPS = 30;
/** the seed every Kafli 4 set is built with */
export const SEED = 4;
/** this chapter's cache key for a material or texture: "a04:name" */
export const akey = (name: string) => `a04:${name}`;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

// ---------------- the snowy hill below Esja (brekka) ----------------
/** the slope: it falls toward +z (the lens mostly looks up it, -z, at Esja) from its top edge at zTop (height h above
 *  its foot) to its foot at zFoot, then the flat run-out; a broad shallow trough across x (the run); past the top a
 *  plateau rising gently to Esja's foot */
export const SLOPE = { zTop: -125, zFoot: 0, h: 30, trough: 0.004, troughMax: 1.6 } as const;
/** the ground's height at (x, z) (m): the slope's smooth rise, the trough's sides, a little drift */
export const brekkaH = (x: number, z: number) => {
  const t = clamp01(-z / -SLOPE.zTop), rise = SLOPE.h * t * t * (3 - 2 * t);
  const beyond = z < SLOPE.zTop ? 28 * sm(0, 600, SLOPE.zTop - z) : 0;
  const side = Math.min(SLOPE.troughMax, SLOPE.trough * x * x) * (1 - 0.6 * sm(300, 600, Math.abs(z)));
  return rise + beyond + side + 0.25 * vnoise(x, z, 1 / 18) * sm(4, 14, Math.abs(x));
};
/** Esja: the long ridge behind the hill, across x from x0 to x1, its foot at zFoot (toward the hill), its crest at
 *  zCrest, height h over the plateau */
export const ESJA = { x0: -7000, x1: 7000, zFoot: -1500, zCrest: -2700, h: 880, base: 28 } as const;
/** the farthest land the hill draws (m): Esja's back */
export const HORIZON = 4200;
/** the snowball's run down the middle of the slope: k = 0 at the top (made), 1 stopped on the run-out */
export const RUN = { z0: SLOPE.zTop + 7, z1: -6, r0: 0.12, r1: 2.4 } as const;
/** how far down its run the ball is at time share k (0..1): it starts slow and speeds up */
export const runK = (k: number) => clamp01(k) ** 1.7;
/** the ball's radius at run share s: small for a long while, then growing faster and faster */
export const ballR = (s: number) => RUN.r0 + (RUN.r1 - RUN.r0) * clamp01(s) ** 2.4;
/** the ball's middle at run share s on a run offset x across the slope */
export const ballAt = (s: number, x = 0): V3 => {
  const z = RUN.z0 + (RUN.z1 - RUN.z0) * clamp01(s), r = ballR(s);
  return [x, brekkaH(x, z) + r * 0.94, z];
};
/** how far the ball has turned (radians) at run share s: the path length over its mean radius so far */
export const ballTurn = (s: number) => {
  let a = 0; const n = 40, L = RUN.z1 - RUN.z0;
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n) * s; a += (L * s / n) / ballR(u); }
  return a;
};
/** the age signs along the run (the slope is the time): at run share s, on the lens's right of the run */
export const AGE_SIGNS = [
  { text: "17 ÁRA", s: 0.0, side: 0.9 }, { text: "27 ÁRA", s: 0.3, side: 1.2 },
  { text: "47 ÁRA", s: 0.62, side: 1.5 }, { text: "67 ÁRA", s: 1.0, side: 1.4 },
] as const;
export const signAt = (i: number): V3 => { const S = AGE_SIGNS[i], z = RUN.z0 + (RUN.z1 - RUN.z0) * S.s, x = S.side + ballR(S.s); return [x, brekkaH(x, z), z]; };
/** the generations' balls in the wide shot (row 7): their run offsets across the slope and how far down they are */
export const GENERATIONS = [
  { x: -4.2, s: 0.93 }, { x: 4.0, s: 0.74 }, { x: -2.8, s: 0.5 }, { x: 2.7, s: 0.3 },
] as const;

// ---------------- Amma's living room (stofa) ----------------
const inRoom = (p: V3): V3 => add(STOFA_AT, p);
export { inRoom };
/** the bouquet's vase on the coffee table (kafli02/stofa-extra.ts) */
export const VASE: V3 = [0.05, 0.45, -0.78];
/** who sits or stands where: Amma on the sofa's left half (rows 1, 3, 8), Sóley beside her (row 3); Kári in the
 *  armchair (row 2) and beside her on the sofa, in Sóley's place (row 8) */
export const ROOM_SPOTS = {
  amma: inRoom([-0.95, SOFA_SEAT - SIT, -1.72]), soley: inRoom([-0.32, SOFA_SEAT - SIT, -1.76]),
  kariChair: inRoom(STOFA_SPOTS.amma), kariSofa: inRoom([-0.32, SOFA_SEAT - SIT, -1.76]),
};

// ---------------- who looks how ----------------
export type Faces = {
  kari?: Expr; soley?: Expr; amma?: Expr;
  /** Kári's arms crossed (row 2); Amma putting on her glasses (row 3); the old photo in her hands (row 8) */
  cross?: boolean; glasses?: boolean; photo?: boolean;
  /** the mittens round the little snowball (row 4) */
  mittens?: boolean;
};
export const FACES = (row: number, _k: number): Faces => {
  switch (row) {
    case 1: return { amma: "smile" };                                   // nýhætt að vinna, blómvöndurinn
    case 2: return { kari: "stern", cross: true };                      // „ekkert eftir í sjóðnum“
    case 3: return { amma: "curious", soley: "grin", glasses: true };    // Amma setur upp gleraugun
    case 4: return { mittens: true };                                   // lítill snjóbolti efst
    case 8: return { amma: "smile_closed", kari: "smile", photo: true }; // gamla myndin
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "stofa" | "brekka" | "bord";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  row?: number;
  anchor?: { word: string; nth: number; lead: number };
  dim?: number;
  /** the snowball's time share in this shot (0 made at the top .. 1 stopped at the bottom) */
  ball?: number;
  /** every generation's ball on the broad slope (row 7) */
  many?: boolean;
};
export type Where = Exclude<Scene, "bord">;
export const whereOf = (s: Pick<ShotDef, "scene">): Where => (s.scene === "bord" ? "stofa" : s.scene);
/** each shot's light: Amma's room by day, the hill in the daylight pack's clear day */
export const lightOf = (s: Pick<ShotDef, "scene">): Light => (s.scene === "brekka" ? "clearday" : "day");
/** the key per place, from beside the lens's shoulder (|az| 100-130): the hill a winter sun, low (el 22) */
export const KEYS: Record<Where, { az: number; el: number }> = { stofa: { az: 120, el: 40 }, brekka: { az: -118, el: 22 } };
export const keyOf = (s: ShotDef) => {
  const k = KEYS[whereOf(s)];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};
/** story state of shot s at frame f: k through the shot; the snowball's run share (it rolls on through the shot) */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const t = s.ball === undefined ? 0 : s.ball >= 1 || s.ball <= 0 ? s.ball : clamp01(s.ball + 0.02 * (k - 0.5));
  return { k, run: runK(t) };
};
