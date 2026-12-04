// Auraráð Kafli 1 ("Við borgum skatta": why we pay taxes): the world's contract, pure (no three.js). Three places, far
// apart in one scene: the video-game shop Leikjabúðin inside (verslun: its walls of games, the counter with the till,
// the card terminal and the customer display showing the price); a Reykjavík residential street (gata: bárujárnshús
// behind their gardens, the pavement and kerb, the street lamps, parked cars, Leikjabúðin's shop front, the fire
// station, and the school across the end of the street, Esja far off), by day and at dusk; Amma's living room (the
// shared set stofa, by day). Who is where, who looks how in each Skotlisti row, the shot definition, its light and
// key, its story state, and the chapter's cache keys. story.ts builds the timeline on top of it and re-exports it; the
// cast and the world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01 } from "../../shared/math";
import { STOFA_SPOTS } from "../../shared/sets/stofa-geo";
export type V3 = [number, number, number];
export { clamp01 };

export const FPS = 30;
/** the seed every Kafli 1 set is built with */
export const SEED = 1;
/** this chapter's cache key for a material or texture (kmat, ctex are page-wide): "a01:name". Auraráð's keys carry
 *  the series' "a", so they never meet natturufraedi's "k1:" keys, which the shared stofa keeps */
export const akey = (name: string) => `a01:${name}`;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

// ---------------- the street (gata) ----------------
/** the pavement's top over the asphalt (the kerb's height) */
export const KERB = 0.14;
/** a Reykjavík residential street running east-west along x (the lens mostly looks west, -x, down it): the asphalt
 *  between z0 and z1, a pavement either side out to `walk`, then the gardens; the street runs from x0 to x1, where it
 *  meets the cross street in front of the school */
export const STREET = { x0: -80, x1: 90, z0: -3.6, z1: 3.6, walk: 6.2 } as const;
/** the cross street at the street's west end (along z), in front of the school */
export const CROSS = { x: -86, half: 4 } as const;
/** the school across the end of the street: its front (facing the street, +x) at x, its middle z, width along z,
 *  depth and height */
export const SKOLI = { x: -97, z: 0, w: 60, d: 16, h: 13.7 } as const;
/** the fire station on the street's south side, down from the shop: its middle x, its front (toward the street) at z,
 *  width along x, depth and height; three red engine doors on its front, its forecourt down to the kerb, its hose
 *  tower at its east end */
export const SLOKKVISTOD = { x: -44, z: 9.6, w: 18, d: 12, h: 8 } as const;
/** Leikjabúðin's building on the street's south side: its middle x, its front (the shop window, the sign) at z right
 *  behind the pavement, width, depth and height */
export const BUD = { x: 0, z: STREET.walk + 0.4, w: 12, d: 10, h: 7 } as const;
/** the bárujárnshús along the street (their middles' x, the side: +1 south, -1 north), clear of the shop and the fire
 *  station; each stands behind its garden, its door to the street */
export const HOUSES: { x: number; side: 1 | -1 }[] = (() => {
  const out: { x: number; side: 1 | -1 }[] = [];
  for (let x = 84; x > -76; x -= 13) {
    if (Math.abs(x - BUD.x) > BUD.w / 2 + 6 && Math.abs(x - SLOKKVISTOD.x) > SLOKKVISTOD.w / 2 + 8) out.push({ x, side: 1 });
    if (x - 6 > -76) out.push({ x: x - 6, side: -1 });
  }
  return out;
})();
/** the houses' front walls' distance from the street's middle (behind the garden) */
export const HOUSE_SETBACK = 9.5;
/** the street lamps (x, z): on the pavements' kerb edge every 18 m, alternating sides; each a 6 m pole with its head
 *  over the asphalt */
export const LAMPS: [number, number][] = Array.from({ length: 10 }, (_, k) => [88 - 18 * k, (k % 2 ? -1 : 1) * (STREET.z1 + 0.45)] as [number, number]);
export const LAMP_H = 6.2, LAMP_ARM = 1.2;
/** a lamp head's glowing underside (its arm reaches toward the street's middle) */
export const lampHead = ([x, z]: [number, number]): V3 => [x, LAMP_H - 0.2, z - Math.sign(z) * LAMP_ARM];
/** the parked cars (their middles; heading +x, so their right side is +z): at the kerbs */
export const CARS: { x: number; z: number; body: string }[] = [
  { x: -12, z: -2.45, body: "#2f5d8f" }, { x: 13.5, z: 2.45, body: "#b8402e" }, { x: -31, z: 2.45, body: "#e9e4d8" },
];
/** where the cast stands on the street: Kári outside the shop with his bag (rows 8, 9); his walk up to the shop with
 *  his pocket money (row 2, from `arrive.from` to the shop, `kari`); his walk home along the south pavement at dusk
 *  (row 39, from `walk.from` west toward the lens, which looks east up the street at the dusk horizon, to `walk.to`) */
export const GATA = {
  kari: [3.6, KERB, 4.75] as V3,
  arrive: { from: [8.8, KERB, 4.75] as V3 },
  walk: { from: [-7.4, KERB, 4.85] as V3, to: [-11.2, KERB, 4.85] as V3 },
};
/** Esja across the bay, far off to the west and north: the long flat-topped mountain on the horizon */
export const ESJA = { x: -2700, z0: -2200, z1: 1400, h: 270 } as const;
/** the farthest land the street draws (m): Esja */
export const HORIZON = 3200;

// ---------------- Leikjabúðin inside (verslun) ----------------
/** the shop's room in its own frame (floor y = 0, the back wall at z0, the shop window and door toward +z), placed far
 *  off the street at VERSLUN */
export const VERSLUN: V3 = [-4000, 0, 0];
export const ROOM = { x0: -4.6, x1: 4.6, z0: -4.2, z1: 4.5, h: 3.3 } as const;
/** the counter along the back (its front face at z1, its top at h), with the till on it */
export const COUNTER = { x0: -0.7, x1: 3.6, z0: -2.55, z1: -1.85, h: 1.02 } as const;
/** the customer display on the counter, facing the shop floor (+z): its screen's middle and size (m) */
export const SCREEN = { at: [1.05, 1.47, -1.98] as V3, w: 0.46, h: 0.3 } as const;
/** the card terminal on the counter, in front of the display */
export const TERMINAL = [1.55, COUNTER.h, -2.0] as V3;
/** the price on the display (the game's) */
export const PRICE = "10.000 kr.";
/** the shop's name, on its sign and over its back shelves */
export const SHOP_NAME = "LEIKJABÚÐIN";
const inShop = (p: V3): V3 => add(VERSLUN, p);
/** where Kári stands at the counter (scenes 1, 2), on the shop floor in front of it, left of the till */
export const SHOP = { kari: inShop([0.1, 0, -1.1]), screen: inShop(SCREEN.at), terminal: inShop(TERMINAL) };

// ---------------- Amma's living room (stofa) ----------------
/** the shared set stofa, placed far off the street */
export const STOFA: V3 = [0, 0, 4000];
const inStofa = (p: V3): V3 => add(STOFA, p);
/** the sofa's seat top (shared/sets/stofa.ts) and a sitting card's torso over its soles (stofa-geo) */
const SOFA_SEAT = 0.45, SIT = 0.095;
/** who sits where: Amma in her armchair, Sóley and Kári side by side on the sofa (a sitting card's soles just under
 *  the seat's front, its legs hanging in front of it) */
export const ROOM_SPOTS = {
  amma: inStofa(STOFA_SPOTS.amma),
  soley: inStofa([-0.62, SOFA_SEAT - SIT, -1.72]), kari: inStofa([0.4, SOFA_SEAT - SIT, -1.72]),
  /** Kári up off the sofa (rows 24, 25): on the floor in front of its right end, clear of the coffee table */
  kariUp: inStofa([0.62, 0, -1.22]),
};

// ---------------- who looks how ----------------
export type Faces = {
  kari?: Expr; soley?: Expr; amma?: Expr;
  /** Kári holds the game up beside his head (row 3) */
  game?: "up";
  /** Kári holds his pocket money, a banknote (row 2) */
  money?: boolean;
  /** Kári holds the receipt up to us, its VAT line lit (row 6) */
  receipt?: boolean;
  /** Kári carries the shop's bag (rows 8, 9, 39) */
  bag?: boolean;
  /** a question mark over Kári's head (row 8: why does he pay tax?) */
  question?: boolean;
  /** Kári shrugs to the lens (row 9) */
  shrug?: boolean;
  /** Kári walking (rows 2, 39) */
  walk?: boolean;
  /** Kári holds his first payslip (rows 18, 24, 31) */
  payslip?: boolean;
  /** Amma knits in her armchair (row 25: she looks up from it) */
  knit?: boolean;
  /** Sóley and Kári high-five (row 32) */
  five?: boolean;
};
/** who is on stage and how they look in Skotlisti row `row`; `late` once the shot's swap word is spoken */
export const FACES = (row: number, late = false): Faces => {
  switch (row) {
    case 2: return { kari: "curious", money: true, walk: true };                        // forvitinn með vasapeningana
    case 3: return { kari: "grin", game: "up" };                                        // glaður með leikinn
    case 6: return { kari: "curious", receipt: true };                                  // kvittunin: þar af VSK
    case 8: return { kari: late ? "stern" : "shock", bag: true, question: late };       // hissa, svo: af hverju?
    case 9: return { kari: "curious", bag: true, shrug: true };                         // góð spurning!
    case 18: return { kari: "curious", soley: "smile", amma: "smile_closed", payslip: true, knit: true };
    case 24: return { kari: "shock", soley: "nervous", amma: "smile_closed", payslip: true, knit: true };
    case 25: return { kari: late ? "curious" : "shock", soley: "curious", amma: late ? "smile_closed" : "neutral", payslip: true, knit: true };
    case 31: return { kari: "relief", soley: "smile", amma: "smile_closed", payslip: true, knit: true };
    case 32: return { kari: "grin", soley: "grin", amma: "smile", five: late, knit: true };
    case 39: return { kari: "smile", bag: true, walk: true };                           // sáttur á leiðinni heim
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "verslun" | "gata" | "stofa" | "bord";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-01.md) this shot stages */
  row?: number;
  anchor?: { word: string; nth: number; lead: number };
  /** the street at dusk: the lamps and the windows lit */
  dusk?: boolean;
  /** the key light scaled down, 0..1 */
  dim?: number;
  /** the shot's world change runs over these frames (word-anchored): Kári's walk (2, 39), the receipt's line lighting
   *  (6), the lamps coming on one by one (39) */
  ramp?: [number, number];
  /** the frame Kári gets up off the sofa (row 24) */
  stand?: number;
  /** the frame Kári sits back down (row 31) */
  sit?: number;
  /** the frame the faces change (on a word) */
  swap?: number;
};
export type Where = Exclude<Scene, "bord">;
export const whereOf = (s: Pick<ShotDef, "scene">): Where => (s.scene === "bord" ? "stofa" : s.scene);
/** each shot's light: the shop under its warm lamps (salur: warm key, near-neutral shade), the street by day (the
 *  daylight pack's clear day) and at dusk (its rokkur), Amma's room by day (the pilot's) */
export const lightOf = (s: Pick<ShotDef, "scene" | "dusk">): Light => (s.scene === "verslun" ? "salur" : s.scene === "gata" ? (s.dusk ? "rokkur" : "clearday") : "day");

/** the default key per place, from beside the lens's shoulder (|az| 100-130): the street el 22-32 (faces turned to the
 *  lens lit), the rooms from their lamps and windows a little higher. A shot's own sunAz / sunEl override it */
export const KEYS: Record<Where, { az: number; el: number }> = {
  verslun: { az: 112, el: 38 }, gata: { az: -116, el: 28 }, stofa: { az: 120, el: 40 },
};
export const keyOf = (s: ShotDef) => {
  const k = KEYS[whereOf(s)];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};

/** story state of shot s at frame f: k through the shot, r through its ramp, the windows' glow (dusk: on), the lamps
 *  coming on (dusk: over the ramp), Kári's walk (over the ramp), whether he is up off the sofa, the faces' swap */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const r = s.ramp ? clamp01((f - s.ramp[0]) / Math.max(1, s.ramp[1] - s.ramp[0])) : 0;
  const up = s.stand !== undefined ? (f >= s.stand ? 1 : 0) : s.sit !== undefined ? (f >= s.sit ? 0 : 1) : 0;
  return { k, r, glow: s.dusk ? 1 : 0, lamps: s.dusk ? r : 0, walk: r, up, late: s.swap !== undefined && f >= s.swap };
};
