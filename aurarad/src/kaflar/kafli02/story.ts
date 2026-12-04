// Timeline of Auraráð Kafli 2 (Hvað færðu útborgað?), the world sampler (Recipe W): one 20-frame shot per distinct 3D
// setup of the Skotlisti, in its light. In the supermarket: Sóley in her shop vest at the till looks up, the shelves
// behind her (1, Skotlisti 2); a closer shot of her scanning goods off the belt (2, Skotlisti 3). In Amma's living
// room by day: Sóley on the sofa opening the bank app under the calendar turned to the 1st (3, Skotlisti 5); a close
// shot of her face and the phone, the smile frozen (4, Skotlisti 6); Sóley up off the sofa, the phone aloft (5,
// Skotlisti 7); Kári in the armchair pointing (6, Skotlisti 8); Amma with the payslip from the bin, Sóley on the sofa
// behind (7, Skotlisti 9); Kári embarrassed, Amma offering the biscuits (8, Skotlisti 38). The `bord` rows are boards
// and `framtid` is an inset on a board, so neither is in the world. The real timeline replaces this from the
// narration's words (shared/timeline.ts) and keeps the world's contract (geo.ts, re-exported here).
import { cameras, dolly, pushK, type Key, type Shot } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { ShotDef, lightOf, stateOf, BUD_SPOTS, ROOM_SPOTS, inShop, inRoom, type V3 } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

export function build(): Timeline {
  const ROWS: Row[] = [
    { row: 1, scene: "bud" },   // Skotlisti 2: at the till, looking up; the shelves behind
    { row: 2, scene: "bud" },   // Skotlisti 3: scanning the goods off the belt
    { row: 3, scene: "stofa" }, // Skotlisti 5: on the sofa, the app opening; the calendar on the 1st
    { row: 4, scene: "stofa" }, // Skotlisti 6: close: the phone's figure, the smile frozen
    { row: 5, scene: "stofa" }, // Skotlisti 7: up off the sofa, the phone aloft
    { row: 6, scene: "stofa" }, // Skotlisti 8: Kári in the armchair, pointing
    { row: 7, scene: "stofa", sunAz: -120 }, // Skotlisti 9: Amma with the payslip, Sóley behind
    { row: 8, scene: "stofa" }, // Skotlisti 38: Kári scratching his neck, Amma's biscuits
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, light: lightOf(r), id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  // ---- cameras: one framing per shot ----
  const S = BUD_SPOTS.soleyTill, R = ROOM_SPOTS;
  const C: Record<number, (f: number, a: number) => Shot> = {
    1: (f, a) => dolly(inShop([4.3, 1.58, 4.3]), inShop([2.75, 1.14, 0.75]), pushK(f, a, 0.006), { fov: 38 }),
    2: (f, a) => dolly(inShop([3.85, 1.45, 3.45]), inShop([2.62, 1.05, 1.15]), pushK(f, a, 0.003), { fov: 40 }),
    3: (f, a) => dolly(inRoom([-1.05, 1.2, 1.25]), inRoom([-1.3, 1.22, -2.0]), pushK(f, a, 0.003), { fov: 40 }),
    4: (f, a) => dolly(inRoom([-0.8, 1.12, 0.05]), inRoom([-0.88, 0.98, -1.72]), pushK(f, a, 0.004), { fov: 42 }),
    5: (f, a) => dolly(inRoom([-1.95, 1.15, 1.55]), inRoom([-1.55, 1.05, -1.1]), pushK(f, a, 0.003), { fov: 46 }),
    6: (f, a) => dolly(inRoom([0.45, 1.25, 3.85]), inRoom([0.15, 0.85, 1.1]), pushK(f, a, 0.003), { fov: 42 }),
    7: (f, a) => dolly(inRoom([2.25, 1.3, 1.0]), inRoom([-0.35, 0.95, -1.4]), pushK(f, a, 0.003), { fov: 46 }),
    8: (f, a) => dolly(inRoom([1.45, 1.3, 2.0]), inRoom([1.95, 0.95, -0.8]), pushK(f, a, 0.003), { fov: 46 }),
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: (f: number) => C[s.row!](f, s.a) }]]));
  // ---- lens: indoors a soft 6-8 on the subject ----
  const focus: Record<number, () => V3> = {
    1: () => add(S, [0, 1.25, 0]), 2: () => add(S, [-0.1, 1.15, 0.1]), 3: () => add(R.soleySofa, [0, 0.75, 0]), 4: () => add(R.soleySofa, [0.1, 0.65, 0.1]),
    5: () => add(R.soleyUp, [0, 1.2, 0]), 6: () => add(R.kariChair, [0, 0.7, 0]), 7: () => add(R.ammaBin, [0, 1.1, 0]), 8: () => add(R.kariStand, [0.4, 1.1, 0]),
  };
  const DOF: Dof[] = SHOTS.map((s) => ({ f: s.a, cInf: s.row === 4 ? 8 : 6, focus: focus[s.row!] }));
  return { SHOTS, TOTAL, XFADE: {}, FLASHES: [], BEATS: {}, CAMS, DOF, KICKS: [] };
}

// ---------------- the sampler ----------------
export const TL = build();
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord";
/** story state of shot `id` at frame f */
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
