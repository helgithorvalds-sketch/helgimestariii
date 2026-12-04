// Auraráð Kafli 2 ("Hvað færðu útborgað?": what lands in your account): the world's contract, pure (no three.js). Two
// places, far apart in one scene: the supermarket where Sóley (18) works on the till (bud: the aisles of shelves, the
// chilled wall, the produce stand by the door, the checkout with its conveyor belt, the till and the scanner, and the
// stockroom LAGER behind the back wall, which Kafli 3 uses too), and Amma's living room (the shared set stofa, by day,
// with this chapter's calendar on the wall and a waste bin by the sofa). Who is where, who looks how in each sampler
// scene, the shot definition, its light and key, its story state, and the chapter's cache keys. story.ts builds the
// timeline on top of it and re-exports it; the cast and the world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01 } from "../../shared/math";
import { STOFA_SPOTS } from "../../shared/sets/stofa-geo";
export type V3 = [number, number, number];
export { clamp01 };

export const FPS = 30;
/** the seed every Kafli 2 set is built with */
export const SEED = 2;
/** this chapter's cache key for a material or texture: "a02:name" (Auraráð's own, never natturufraedi's "k1:") */
export const akey = (name: string) => `a02:${name}`;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

// ---------------- the supermarket (bud) ----------------
/** the shop in its own frame (floor y = 0, the back wall at z0, the doors toward +z), placed far off at BUD_AT */
export const BUD_AT: V3 = [-4000, 0, 0];
export const BUD_ROOM = { x0: -7.5, x1: 7.5, z0: -8, z1: 6, h: 3.6 } as const;
/** the shop's name, over the chilled wall and on the checkout's front */
export const BUD_NAME = "MATVÖRUBÚÐIN";
/** the double-sided shelf runs (gondolas) along z: their middle x, from z0 to z1, depth, height; the sign over each */
export const GONDOLAS = [
  { x: -5.4, z0: -6.2, z1: 0.6, signs: ["MORGUNMATUR", "BRAUÐ"] },
  { x: -2.6, z0: -6.2, z1: 0.6, signs: ["DRYKKIR", "SÆLGÆTI"] },
] as const;
export const GONDOLA = { d: 0.92, h: 1.86, shelves: 5 } as const;
/** the chilled wall along the back (its front face at z), from x0 to x1 */
export const KAELIR = { x0: -7.4, x1: 1.6, z: -7.15, h: 2.1, sign: "MJÓLKURVÖRUR" } as const;
/** the checkout: the counter (its body) along x; the conveyor belt on it toward the till (the belt's top at belt);
 *  the till and the scanner at the counter's right end, the cashier's side toward -z */
export const KASSI = { x0: 0.4, x1: 4.0, z0: 1.45, z1: 2.25, h: 0.86, belt: 0.9, beltX0: 0.55, beltX1: 2.5 } as const;
/** the scanner's glass (in the counter's top, right of the belt) and the till's screen */
export const SCANNER: V3 = [2.8, KASSI.h + 0.01, 1.85];
export const TILL: V3 = [3.72, KASSI.h, 1.62];
/** the produce stand by the doors (its middle, size) */
export const AVEXTIR = { x: -4.2, z: 3.4, w: 2.4, d: 1.2, sign: "ÁVEXTIR OG GRÆNMETI" } as const;
/** the stockroom behind the back wall (its own walls; the door in the back wall at doorX): x0..x1, z0..z1 */
export const LAGER = { x0: 1.6, x1: 7.4, z0: -14, z1: -8.2, h: 3.4, doorX: 4.6, sign: "LAGER" } as const;
/** the sign on the stockroom's door, on the shop's side */
export const LAGER_DOOR_SIGN = "AÐEINS STARFSFÓLK";
/** the stockroom's racks (along its back wall and its left wall) and the boxes the kids sit on (their tops) */
export const LAGER_SEATS = { a: [3.68, 0.44, -11.2] as V3, b: [4.42, 0.44, -11.2] as V3 };
const inBud = (p: V3): V3 => add(BUD_AT, p);
/** where the cast stands in the shop: Sóley behind the till (row 2, 3), on the cashier's side of the scanner */
export const BUD_SPOTS = { soleyTill: inBud([2.85, 0, 0.95]), scanner: inBud(SCANNER) };
export const inShop = inBud;

// ---------------- Amma's living room (stofa) ----------------
/** the shared set stofa, placed far off the shop */
export const STOFA_AT: V3 = [0, 0, 4000];
const inStofa = (p: V3): V3 => add(STOFA_AT, p);
/** the sofa's seat top (shared/sets/stofa.ts) and a sitting card's torso over its soles (stofa-geo) */
export const SOFA_SEAT = 0.45, SIT = 0.095;
/** this chapter's things in the room: the calendar on the back wall left of the photos (its middle, size), the waste
 *  bin on the floor right of the sofa */
export const CALENDAR = { at: [-1.62, 1.88, -2.57] as V3, w: 0.5, h: 0.7 } as const;
export const BIN: V3 = [1.35, 0, -1.75];
/** the armchair's seat front face (shared/sets/stofa.ts: the seat box runs z 0.98..1.62) */
export const CHAIR_FRONT = 1.62;
/** who sits or stands where: Sóley on the sofa's left end, under the calendar (rows 5, 6, 24, 34), standing up off it
 *  (row 7); Kári on the front edge of Amma's armchair (row 8), beside Sóley on the sofa (row 24), standing (row 38);
 *  Amma by the bin (row 9), in her armchair knitting (row 25), by the sofa with the biscuits (row 38) */
export const ROOM_SPOTS = {
  soleySofa: inStofa([-1.15, SOFA_SEAT - SIT, -1.72]),
  soleyUp: inStofa([-1.6, 0, -1.1]),
  /** on the front edge of Amma's armchair (its seat top 0.42 m, its front face at z 1.62): the card just in front of
   *  the seat's face, so his legs hang over it instead of hiding behind it */
  kariChair: inStofa([STOFA_SPOTS.amma[0], STOFA_SPOTS.amma[1], CHAIR_FRONT + 0.04]),
  /** Kári beside Sóley on the sofa (row 24) */
  kariSofa: inStofa([-0.35, SOFA_SEAT - SIT, -1.72]),
  kariStand: inStofa([1.55, 0, -0.9]),
  ammaBin: inStofa([0.75, 0, -0.85]),
  ammaPlate: inStofa([2.4, 0, -0.7]),
  /** Amma in her own armchair (row 25), on its front edge like Kári in row 8 */
  ammaChair: inStofa([STOFA_SPOTS.amma[0], STOFA_SPOTS.amma[1], CHAIR_FRONT + 0.04]),
  calendar: inStofa(CALENDAR.at), bin: inStofa(BIN),
};
export const inRoom = inStofa;

// ---------------- who looks how ----------------
export type Faces = {
  kari?: Expr; soley?: Expr; amma?: Expr;
  /** what Sóley holds: the phone in her lap (row 5), up at her face (row 6) or aloft (row 7); an item she scans */
  phone?: "lap" | "face" | "up";
  scan?: boolean;
  /** Kári points (row 8), scratches his neck (row 38) */
  point?: boolean; scratch?: boolean;
  /** Amma holds the payslip (row 9) or the biscuit plate (row 38) */
  slip?: boolean; plate?: boolean;
  /** Sóley's hands on her head (row 24); Kári beside her on the sofa, turned to her (row 24) */
  head?: boolean; kariBeside?: boolean;
  /** Amma knitting in her armchair, a finger lifted from it once `late` (row 25) */
  knit?: boolean; finger?: boolean;
  /** Sóley on the sofa reading the payslip, looking up from it (row 34) */
  reading?: boolean;
};
/** who is on stage and how they look in Skotlisti row `row`; `late` once the shot's swap word is spoken */
export const FACES = (row: number, late = false): Faces => {
  switch (row) {
    case 2: return { soley: "curious" };                                          // lítur upp við kassann
    case 3: return { soley: "grin", scan: true };                                 // skannar vörur
    case 5: return { soley: "grin", phone: "lap" };                               // opnar bankaappið, spennt
    case 6: return { soley: late ? "shock" : "grin", phone: "face" };            // brosið frýs
    case 7: return { soley: late ? "stern" : "shock", phone: "up" };             // stekkur upp: hvert fóru þær?
    case 8: return { kari: "stern", point: true };                                // yfirmaðurinn tók þær!
    case 9: return { amma: "smile_closed", soley: "curious", slip: true };        // launaseðillinn úr ruslinu
    case 18: return { soley: "smile" };                                           // stéttarfélagið samdi um launin
    case 24: return { soley: "shock", kari: "grin", head: true, kariBeside: true }; // nærri þriðjungur!
    case 25: return { amma: "smile", knit: true, finger: late };                  // manstu eftir persónuafslættinum?
    case 34: return { soley: "curious", reading: true };                          // kosta ég meira en launin?
    case 38: return { kari: late ? "smile_closed" : "nervous", amma: "smile", scratch: true, plate: true }; // afsökunarbeiðni
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "bud" | "stofa" | "bord";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-02.md) this shot stages */
  row?: number;
  anchor?: { word: string; nth: number; lead: number };
  /** the key light scaled down, 0..1 */
  dim?: number;
  /** the shot's world change runs over these frames (word-anchored): the goods riding the belt (row 3) */
  ramp?: [number, number];
  /** the frame the faces change (on a word) */
  swap?: number;
  /** a board row drawn as an inset scene (row 14: Sóley at seventy on her sun deck, `framtid`) */
  inset?: boolean;
};
export type Where = Exclude<Scene, "bord">;
export const whereOf = (s: Pick<ShotDef, "scene">): Where => (s.scene === "bord" ? "stofa" : s.scene);
/** each shot's light: the shop under its warm ceiling panels (salur: warm key, near-neutral shade), Amma's room by
 *  day (the pilot's) */
export const lightOf = (s: Pick<ShotDef, "scene">): Light => (s.scene === "bud" ? "salur" : "day");
/** the default key per place, from beside the lens's shoulder (|az| 100-130), from the panels and the window a little
 *  high. A shot's own sunAz / sunEl override it */
export const KEYS: Record<Where, { az: number; el: number }> = { bud: { az: 112, el: 40 }, stofa: { az: 120, el: 40 } };
export const keyOf = (s: ShotDef) => {
  const k = KEYS[whereOf(s)];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};

/** story state of shot s at frame f: k through the shot, r through its ramp, the belt's run (m the goods have moved,
 *  while Sóley scans: row 3), the faces' swap */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const r = s.ramp ? clamp01((f - s.ramp[0]) / Math.max(1, s.ramp[1] - s.ramp[0])) : 0;
  return { k, r, belt: s.row === 3 ? 0.3 * r : 0, late: s.swap !== undefined && f >= s.swap };
};
