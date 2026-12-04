// Timeline of Auraráð Kafli 4 (Af hverju borgum við í lífeyrissjóð?), the world sampler (Recipe W): one 20-frame shot
// per distinct 3D setup of the Skotlisti, in its light. In Amma's living room by day: Amma, just retired, on the sofa
// by her colleagues' bouquet and card (1, Skotlisti 3); Kári leaning back in the armchair, arms crossed (2, Skotlisti
// 7); Amma putting on her glasses, Sóley grinning beside her (3, Skotlisti 8). On the snowy hill below Esja: the
// little snowball in mittens at the top (4, Skotlisti 13); rolling down past the 27 sign, bigger (5, Skotlisti 23);
// huge, stopped by the 67 sign at the bottom (6, Skotlisti 24); the broad slope, every generation rolling its own (7,
// Skotlisti 36). Back in the room: Amma with the old photo of herself young, Kári beside her on the sofa (8, Skotlisti 39).
// The `bord` rows are boards, not in the world. The real timeline replaces this and keeps the world's contract.
import { cameras, dolly, pushK, type Key, type Shot } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, lightOf, stateOf, ROOM_SPOTS, VASE, inRoom, ballAt, ballR, runK, signAt, GENERATIONS, type V3 } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light">;
export type Timeline = ChapterTimeline<ShotDef>;
export const SAMPLE = 20;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const mid = (a: V3, b: V3, d: V3 = [0, 0, 0]): V3 => add([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], d);

export function build(): Timeline {
  const ROWS: Row[] = [
    { row: 1, scene: "stofa" },                 // Skotlisti 3: Amma by the bouquet
    { row: 2, scene: "stofa" },                 // Skotlisti 7: Kári, arms crossed, in the armchair
    { row: 3, scene: "stofa" },                 // Skotlisti 8: Amma's glasses, Sóley's grin
    { row: 4, scene: "brekka", ball: 0 },       // Skotlisti 13: the little snowball at the top
    { row: 5, scene: "brekka", ball: 0.62 },    // Skotlisti 23: rolling past the 27 sign
    { row: 6, scene: "brekka", ball: 1 },       // Skotlisti 24: huge at the bottom, by the 67 sign
    { row: 7, scene: "brekka", ball: 0.91, many: true }, // Skotlisti 36: every generation's own ball
    { row: 8, scene: "stofa" },                 // Skotlisti 39: Amma's old photo
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, light: lightOf(r), id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  const R = ROOM_SPOTS, B = (t: number) => ballAt(runK(t));
  const C: Record<number, (f: number, a: number) => Shot> = {
    1: (f, a) => dolly(inRoom([-0.72, 1.28, 2.3]), mid(R.amma, inRoom(VASE), [0, 0.72, -0.2]), pushK(f, a, 0.003), { fov: 44 }),
    2: (f, a) => dolly(inRoom([0.4, 1.22, 3.85]), inRoom([0.12, 0.85, 1.1]), pushK(f, a, 0.003), { fov: 42 }),
    3: (f, a) => dolly(inRoom([-0.55, 1.22, 1.15]), mid(R.amma, R.soley, [0, 0.72, -0.1]), pushK(f, a, 0.003), { fov: 42 }),
    4: (f, a) => dolly(add(B(0), [0.3, 0.05, 1.1]), add(B(0), [0, 0.22, 0]), pushK(f, a, 0.004), { fov: 40 }),
    5: (f, a) => dolly(add(B(0.62), [0.7, 0.5, 3.8]), add(B(0.62), [-0.4, 1.2, -6]), pushK(f, a, 0.003), { fov: 44 }),
    6: (f, a) => dolly(add(B(1), [4.5, -0.6, 16]), add(B(1), [1.2, 0.3, 0]), pushK(f, a, 0.003), { fov: 48 }),
    // from above the nearest generation's run, a little ahead of it: its ball fills the lower middle (>= 30 % of the
    // frame's height), the others recede up the slope beside it, each down its own track, none hiding another
    7: (f, a) => dolly([-4, 6, 0], [-2, 3, -60], pushK(f, a, 0.003), { fov: 50 }),
    8: (f, a) => dolly(inRoom([-0.75, 1.15, 1.0]), mid(R.amma, R.kariSofa, [0, 0.62, -0.1]), pushK(f, a, 0.003), { fov: 40 }),
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: (f: number) => C[s.row!](f, s.a) }]]));
  // ---- lens: the hill the daylight pack's cInf 8 on the ball; the room a soft 6 ----
  const ballFocus = (t: number) => () => B(t);
  const focus: Record<number, (f: number) => V3> = {
    1: () => add(R.amma, [0, 0.75, 0]), 2: () => add(R.kariChair, [0, 0.7, 0]), 3: () => mid(R.amma, R.soley, [0, 0.8, 0]),
    4: ballFocus(0), 5: ballFocus(0.62), 6: () => add(B(1), [0, 0, ballR(1)]), 7: () => ballAt(GENERATIONS[0].s, GENERATIONS[0].x),
    8: () => mid(R.amma, R.kariSofa, [0, 0.8, 0]),
  };
  const DOF: Dof[] = SHOTS.map((s) => (s.scene === "brekka" ? daylightDof(s.a, focus[s.row!]) : { f: s.a, cInf: 6, focus: focus[s.row!] }));
  return { SHOTS, TOTAL, XFADE: {}, FLASHES: [], BEATS: {}, CAMS, DOF, KICKS: [] };
}

export const TL = build();
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord";
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
/** the age sign nearest a shot's ball (for its framing and the test) */
export const signNear = (i: number) => signAt(i);
