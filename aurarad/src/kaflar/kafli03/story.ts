// Timeline of Auraráð Kafli 3 (Uppsafnaður persónuafsláttur), the world sampler (Recipe W): one 20-frame shot per
// distinct 3D setup of the Skotlisti, in its light. In the supermarket: Kári and Sóley arrive in matching vests (1,
// Skotlisti 3); side by side in an aisle with a carton each (2, Skotlisti 4); in the stockroom on two cartons comparing
// payslips (3, Skotlisti 5), Sóley up off hers waving it (4, Skotlisti 7); Kári stacking a shelf, whistling (5,
// Skotlisti 20); Sóley, hands on hips, in front of him (6, Skotlisti 21). In Amma's living room by day: Amma's hand on
// Sóley's shoulder on the sofa, the calendar behind (7, Skotlisti 26); Bjarki, Kári's little brother, rolling in on his
// skateboard (8, Skotlisti 30). The `simi` rows are a phone on a board and the `bord` rows are boards, so neither is
// in the world. The real timeline replaces this from the narration's words and keeps the world's contract (geo.ts).
import { cameras, dolly, pushK, type Key, type Shot } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { ShotDef, lightOf, stateOf, SHOP_SPOTS, ROOM_SPOTS, inShop, inRoom, type V3 } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light">;
export type Timeline = ChapterTimeline<ShotDef>;
export const SAMPLE = 20;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const mid = (a: V3, b: V3, d: V3 = [0, 0, 0]): V3 => add([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], d);

/** where Bjarki is on his board (row 8) at roll m still to go */
export const bjarkiAt = (roll: number): V3 => add(ROOM_SPOTS.bjarki, [roll, 0, 0.1 * roll]);

export function build(): Timeline {
  const ROWS: Row[] = [
    { row: 1, scene: "bud" },   // Skotlisti 3: arriving in matching vests
    { row: 2, scene: "bud" },   // Skotlisti 4: side by side at the shelves with their cartons
    { row: 3, scene: "bud" },   // Skotlisti 5: the stockroom, comparing payslips
    { row: 4, scene: "bud" },   // Skotlisti 7: Sóley up off her carton
    { row: 5, scene: "bud" },   // Skotlisti 20: Kári stacking, whistling
    { row: 6, scene: "bud" },   // Skotlisti 21: Sóley, hands on hips
    { row: 7, scene: "stofa" }, // Skotlisti 26: Amma pats Sóley's shoulder
    { row: 8, scene: "stofa" }, // Skotlisti 30: Bjarki on his skateboard
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, light: lightOf(r), id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  const P = SHOP_SPOTS, R = ROOM_SPOTS;
  const C: Record<number, (f: number, a: number) => Shot> = {
    1: (f, a) => dolly(inShop([-0.7, 1.45, 5.7]), mid(P.kariIn, P.soleyIn, [0, 0.95, 0]), pushK(f, a, 0.004), { fov: 50 }),
    2: (f, a) => dolly(inShop([-3.95, 1.45, 1.55]), mid(P.kariAisle, P.soleyAisle, [0, 0.98, 0]), pushK(f, a, 0.003), { fov: 46 }),
    3: (f, a) => dolly(inShop([4.05, 1.15, -8.4]), mid(P.kariBox, P.soleyBox, [0, 0.62, 0]), pushK(f, a, 0.003), { fov: 52 }),
    4: (f, a) => dolly(inShop([3.95, 1.25, -8.35]), mid(P.kariBox, P.soleyUp, [0, 0.85, 0]), pushK(f, a, 0.003), { fov: 54 }),
    5: (f, a) => dolly(inShop([-0.55, 1.4, 0.2]), add(P.kariShelf, [-0.2, 0.98, 0]), pushK(f, a, 0.003), { fov: 42 }),
    6: (f, a) => dolly(inShop([-0.98, 1.4, 1.15]), mid(P.kariBack, P.soleyHips, [0, 0.92, 0]), pushK(f, a, 0.003), { fov: 46 }),
    7: (f, a) => dolly(inRoom([-0.95, 1.22, 1.15]), mid(R.soley, R.amma, [0, 0.72, -0.1]), pushK(f, a, 0.003), { fov: 42 }),
    8: (f, a) => dolly(inRoom([1.2, 1.2, 2.2]), add(R.bjarki, [0.25, 0.9, 0]), pushK(f, a, 0.003), { fov: 44 }),
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: (f: number) => C[s.row!](f, s.a) }]]));
  const focus: Record<number, () => V3> = {
    1: () => mid(P.kariIn, P.soleyIn, [0, 1.2, 0]), 2: () => mid(P.kariAisle, P.soleyAisle, [0, 1.2, 0]), 3: () => mid(P.kariBox, P.soleyBox, [0, 0.8, 0]),
    4: () => mid(P.kariBox, P.soleyUp, [0, 1.0, 0]), 5: () => add(P.kariShelf, [0, 1.2, 0]), 6: () => add(P.soleyHips, [0, 1.2, 0]),
    7: () => mid(R.soley, R.amma, [0, 0.8, 0]), 8: () => add(R.bjarki, [0.2, 1.1, 0]),
  };
  const DOF: Dof[] = SHOTS.map((s) => ({ f: s.a, cInf: 6, focus: focus[s.row!] }));
  return { SHOTS, TOTAL, XFADE: {}, FLASHES: [], BEATS: {}, CAMS, DOF, KICKS: [] };
}

export const TL = build();
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord" && SHOTS[id - 1].scene !== "simi";
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
