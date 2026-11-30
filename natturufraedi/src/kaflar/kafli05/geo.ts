// Kafli 5 (Rafmagn, segulmagn og norðurljós): the world's contract, pure (no three.js). Sóley's room (the shared set
// herbergi, a frosty January evening in Akureyri) stands in her house on her lot in the shared set himinn (Akureyri,
// Eyjafjörður, the aurora): where it stands and how it is turned, the options the chapter builds it with; who looks how
// in each Skotlisti row (the hat, the hair that rises, the hand at the handle or the switch, the window, the mirror,
// the garden); the shot definition, its sub-sets and its story state (the spark's flash at the handle, the crackle in
// the hat's wool, the hair, the hat coming off, the aurora's strength); the keys. story.ts builds the timeline on top
// of it and re-exports it; cast and world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import type { HerbergiOpts } from "../../shared/sets/herbergi";
import { clamp01, smooth, hh } from "../../shared/math";
import { HOME, lot, type V3 } from "../../shared/sets/himinn-geo";
export { clamp01, smooth };
export type { V3 };

export const FPS = 30;
/** the seed every Kafli 5 set is built with */
export const SEED = 5;

// ---------------- Sóley's room in her house ----------------
/** the room's floor stands this far over her lot (the house's plinth) */
export const FLOOR = 0.5;
/** the room's turn about y in the world (its window, local -z, looks east-north-east over the fjord) */
export const ROOM_YAW = HOME.yaw;
/** a point of Sóley's room (the shared set herbergi's own frame: the floor at y = 0, the window wall at z = -2) in
 *  the world */
export const inRoom = (l: V3): V3 => lot([l[0], l[1] + FLOOR, l[2]]);
/** the shared herbergi as Kafli 5 builds it: winter outside, the bedside lamp and the radiator under the window, frost
 *  on the window's glass, and the house's outside round the room (blue corrugated walls, snow on its sill and roof) */
export const ROOM_OPTS: HerbergiOpts = { seed: SEED, season: "vetur", city: "akureyri", lamp: true, radiator: true, torch: false, pane: "frost", outside: { wall: "#3f6fa8", snow: true } };
/** the shared himinn as Kafli 5 builds it: the January evening with the northern lights */
export const SKY_OPTS = { seed: SEED, time: "kvold", aurora: true, sunBehindHills: false } as const;

// ---------------- who looks how ----------------
export type Faces = {
  soley?: Expr; kari?: Expr;
  /** Sóley in her parka with snow on its shoulders (she has just come in) */
  parka?: boolean;
  /** her red lopahúfa in her hand, coming off her head (else on it outdoors, or not there) */
  hatInHand?: boolean;
  /** Kári sits on the bed reading a book */
  kariReads?: boolean;
  /** Sóley's hair standing up with static (0..1) */
  hair?: number;
  /** her hand to the door's metal handle, or to the light switch */
  reach?: "handle" | "switch";
  /** the close-up of her fingertip at the handle (row 8) */
  finger?: boolean;
  /** both at the window, their noses to the pane */
  atWindow?: boolean;
  /** Sóley's finger up (at her finger, then out of the window; at the sky in the garden) */
  point?: boolean;
  /** Kári holds a hand mirror up, as if sending the sun's beams */
  mirror?: boolean;
  /** out in the garden in their parkas and hats */
  outdoor?: boolean;
  /** where they look (-1 left .. 1 right, as the lens sees it) and up (- = up) */
  soleyLook?: number; soleyY?: number; kariLook?: number;
};
/** who is on stage and how they look for Skotlisti row `row`, k = 0..1 through the shot (Task 5.2 times the changes
 *  to the words) */
export const FACES = (row: number, k: number): Faces => {
  switch (row) {
    case 1: return { soley: "grin", hatInHand: true, hair: 0.35 };                                                  // the hook: the hat off, crackling
    case 4: return { soley: "smile", kari: "neutral", parka: true, hatInHand: true, kariReads: true, hair: 0.15, kariLook: -1 }; // köld en kát; Kári reads
    case 5: return { soley: "shock", kari: "laugh", hair: 0.9, soleyY: -1.6, kariLook: -1 };                         // the hair rises; Kári laughs
    case 6: return { soley: "pained", reach: "handle", hair: 0.5, soleyLook: -1 };                                  // ái!
    case 7: return { soley: "stern", reach: "switch", hair: 0.5, soleyLook: -1 };                                   // ákveðin: the light off
    case 8: return { finger: true };                                                                              // the fingertip, a cm off
    case 9: return { soley: k < 0.55 ? "shock" : "grin", reach: "handle", hair: 0.5, soleyLook: -1 };                // undrandi: the spark
    case 10: return { soley: "shock", kari: "shock", atWindow: true };                                             // agndofa at the pane
    case 11: return { soley: "curious", kari: "neutral", point: true, soleyLook: 1, kariLook: -1 };                // forvitin ("whistle" reads sleepy: see report)
    case 12: return { soley: "neutral", kari: "grin", mirror: true, soleyLook: 1 };                                // viss í sinni sök
    case 29: return { soley: "smile_closed", kari: "smile_closed", outdoor: true };                                 // sæl
    case 30: return { soley: "laugh", kari: "laugh", outdoor: true, hatInHand: true, hair: 0.85, point: true };      // the hair again, she laughs and points
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "herbergi" | "himinn" | "bord";
/** a scene's sub-sets: over the roofs (row 2), the wide town (3), the garden (29, 30); the room's window seen from
 *  outside (10) */
export type SubSet = "thok" | "breid" | "gardur" | "glugginn";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-05.md) this shot stages */
  row?: number;
  /** the word the shot cuts on (story.build) */
  anchor?: { word: string; nth: number; lead: number };
  set?: SubSet;
  /** the spark at the door's handle flashes at this share of the shot (0..1) */
  spark?: number;
  /** the hat's wool crackles at its brim (the static) */
  crackle?: boolean;
  /** the hat coming off her head over the shot (0 on .. 1 off and away) */
  hat?: [number, number];
  /** the aurora's strength over the shot (0..1); none: no aurora (row 3's frosty town is before it lights up) */
  aurora?: [number, number];
  /** the room's lights: the bedside lamp alone (the hook's half-dark), all on (the evening), or off */
  lamps?: "lamp" | "on" | "off";
};

/** the default key per scene and sub-set, from beside or behind the lens's shoulder (|az| 95-135): in the room the
 *  lamp's side by evening, the window's in the dark; outdoors the moon's or the aurora's; the wide town lower (el 20)
 *  to model the land. A shot's own sunAz / sunEl override it */
export const KEYS: Record<Scene | SubSet, { az: number; el: number }> = {
  herbergi: { az: 108, el: 30 }, himinn: { az: 115, el: 30 }, bord: { az: 115, el: 26 },
  thok: { az: 120, el: 26 }, breid: { az: -112, el: 20 }, gardur: { az: 118, el: 34 }, glugginn: { az: 112, el: 28 },
};
export const keyOf = (s: ShotDef) => {
  const k = KEYS[s.set ?? s.scene];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};

/** the spark's flash at frame offset d from its moment: a frame's rise, then it dies away over a few frames */
const flash = (d: number) => (d < -1 ? 0 : d < 0 ? 0.45 : Math.exp(-d / 2.5));
/** story state of shot s at frame f */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const lerp = (r?: [number, number], d = 0) => (r ? r[0] + (r[1] - r[0]) * k : d);
  const spark = s.spark === undefined ? 0 : flash(f - (s.a + Math.round(s.spark * (s.b - s.a))));
  // the crackle flickers: a few frames on, a frame off, never wholly gone while the wool is near the hair
  const crackle = s.crackle ? 0.55 + 0.45 * hh(Math.floor(f / 2), 51) : 0;
  return { k, spark, crackle, hat: lerp(s.hat), aurora: lerp(s.aurora), lamps: s.lamps ?? "on" };
};
