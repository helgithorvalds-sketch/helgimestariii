// Auraráð Kafli 3 ("Uppsafnaður persónuafsláttur": the saved-up personal allowance): the world's contract, pure (no
// three.js). Two places, far apart in one scene: the supermarket where Kári and Sóley (both 16) stack shelves all
// summer (Kafli 2's set bud, built through kafli02/bud.ts, never a copy: its shop floor and aisles, and the stockroom
// LAGER where they compare payslips sitting on cartons), and Amma's living room (the shared set stofa, by day, with
// the calendar on the 1st). Who is where, who looks how in each sampler scene, the shot definition, its light and
// key, its story state, and the chapter's cache keys. story.ts builds the timeline on top of it and re-exports it.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01 } from "../../shared/math";
import { BUD_AT, LAGER_SEATS, STOFA_AT, SOFA_SEAT, SIT } from "../kafli02/geo";
export type V3 = [number, number, number];
export { clamp01, BUD_AT, STOFA_AT, LAGER_SEATS, SOFA_SEAT, SIT };

export const FPS = 30;
/** the seed every Kafli 3 set is built with */
export const SEED = 3;
/** this chapter's cache key for a material or texture: "a03:name" */
export const akey = (name: string) => `a03:${name}`;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const inShop = (p: V3): V3 => add(BUD_AT, p);
const inRoom = (p: V3): V3 => add(STOFA_AT, p);
export { inShop, inRoom };

// ---------------- the supermarket (bud, Kafli 2's set) ----------------
/** where the kids stand or sit in the shop (its own frame, then placed): arriving by the produce stand (row 1); side by
 *  side in the first aisle with a carton each (row 2); on the stockroom's cartons with their payslips (rows 3, 4:
 *  Sóley up off hers); Kári at the second shelf run, stacking it (row 5), Sóley in front of him, hands on hips (row 6) */
export const SHOP_SPOTS = {
  kariIn: inShop([-0.95, 0, 2.75]), soleyIn: inShop([-0.22, 0, 2.6]),
  kariAisle: inShop([-4.38, 0, -1.4]), soleyAisle: inShop([-3.62, 0, -1.55]),
  kariBox: inShop([LAGER_SEATS.b[0], LAGER_SEATS.b[1] - SIT, LAGER_SEATS.b[2] + 0.22]),
  soleyBox: inShop([LAGER_SEATS.a[0], LAGER_SEATS.a[1] - SIT, LAGER_SEATS.a[2] + 0.22]),
  soleyUp: inShop([LAGER_SEATS.a[0] - 0.05, 0, LAGER_SEATS.a[2] + 0.7]),
  kariShelf: inShop([-1.62, 0, -2.7]), kariBack: inShop([-1.75, 0, -2.85]), soleyHips: inShop([-0.7, 0, -1.35]),
};

// ---------------- Amma's living room (stofa) ----------------
/** who sits or stands where: Sóley and Amma side by side on the sofa's left half (row 7); Bjarki rolling in on his
 *  skateboard in the open floor by the window (row 8) */
export const ROOM_SPOTS = {
  soley: inRoom([-1.32, SOFA_SEAT - SIT, -1.72]), amma: inRoom([-0.72, SOFA_SEAT - SIT, -1.66]),
  bjarki: inRoom([1.75, 0, -0.75]),
};

// ---------------- who looks how ----------------
export type Faces = {
  kari?: Expr; soley?: Expr; amma?: Expr; bjarki?: Expr;
  /** each carries a carton of goods (row 2); Kári holds a can up to the shelf (row 5) */
  carton?: boolean; stack?: boolean;
  /** the payslips in their hands (rows 3, 4); Sóley waves hers up off the carton (row 4) */
  slips?: boolean; wave?: boolean;
  /** Sóley's hands on her hips (row 6); Amma's hand on Sóley's shoulder (row 7); Bjarki on his board (row 8) */
  hips?: boolean; pat?: boolean; board?: boolean;
};
/** who is on stage and how they look in sampler scene `row`, k = 0..1 through the shot */
export const FACES = (row: number, _k: number): Faces => {
  switch (row) {
    case 1: return { kari: "grin", soley: "smile" };                        // í eins vestum, nafnspjöldin
    case 2: return { kari: "grin", soley: "smile", carton: true };          // hlið við hlið við hillurnar
    case 3: return { kari: "curious", soley: "curious", slips: true };       // bera saman launaseðlana
    case 4: return { kari: "curious", soley: "shock", slips: true, wave: true }; // hvernig getur þetta staðist?
    case 5: return { kari: "whistle", stack: true };                         // raðar í hillur og flautar
    case 6: return { kari: "nervous", soley: "stern", hips: true };          // af hverju fékk ég ekki það sama?
    case 7: return { soley: "relief", amma: "smile", pat: true };            // Amma klappar henni á öxlina
    case 8: return { bjarki: "curious", board: true };                       // Bjarki á hjólabretti
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "bud" | "stofa" | "bord" | "simi";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the sampler scene (1-8) this shot stages */
  row?: number;
  anchor?: { word: string; nth: number; lead: number };
  dim?: number;
};
export type Where = "bud" | "stofa";
export const whereOf = (s: Pick<ShotDef, "scene">): Where => (s.scene === "bud" ? "bud" : "stofa");
/** each shot's light: the shop and its stockroom under their panels (salur), Amma's room by day */
export const lightOf = (s: Pick<ShotDef, "scene">): Light => (s.scene === "bud" ? "salur" : "day");
export const KEYS: Record<Where, { az: number; el: number }> = { bud: { az: 112, el: 40 }, stofa: { az: 120, el: 40 } };
export const keyOf = (s: ShotDef) => {
  const k = KEYS[whereOf(s)];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};
/** story state of shot s at frame f: k through the shot; Bjarki's roll in (m along the floor) */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  return { k, roll: s.row === 8 ? 0.6 * (1 - k) : 0 };
};
