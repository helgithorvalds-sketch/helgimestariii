// Timeline of Kafli 7 (Hafið og lífríki þess), the world sampler (Recipe W): a 20-frame shot per 3D row of the
// Skotlisti (handrit/kafli-07.md), in its light. Heimaey at night: the kids out on the street with their torches and
// boxes (1), the puffling under the parked car (2), the chick landing under a lamp (8), the cat on the fence and a car
// far off (9), Sóley lifting the chick into a box (10); the aerial over the harbour at dusk as the lights come on (3);
// over the dark sea by the moon (6) and turning toward the town's lights (7). Amma's living room by its lamps: Amma
// knitting, the kids at the window (4), the photo album (12), Sóley by the box in the dark corner (13), Kári holding
// his nose (22). Heimaklettur's puffin slope at dusk: the chick out of its burrow (5), the lean years' empty burrows
// (30). Höfðavík by day: Sóley lets the chick go (33), it flies out over the sea (34). Under the sea: the sunlit
// surface and its algae (15), the sun on them (16), the copepods (17), the sandeels (18), the diving puffin (19), the
// dead fish sinking (21), the decomposers round it (23), the fish dissolving up to the surface (24). Task 7.2 replaces
// this with the real timeline from the narration's words (shared/timeline.ts), keeping the world's contract (geo.ts,
// re-exported here).
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, LIGHT_OF, whereOf, stateOf, GATA, BREKKA, BURROWS, FULL_BURROWS, FJARA, HAF, ROOM, STOFA, LAND_Y, type V3 } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const Y = LAND_Y;

export function build(): Timeline {
  const ROWS: Row[] = [
    // 1: a street on Heimaey at night: kids in reflective vests with torches and cardboard boxes, grown-ups with them
    { row: 1, scene: "nott", set: "gata" },
    // 2: a torch beam finds a downy grey puffling under a parked car; it blinks
    { row: 2, scene: "nott", set: "gata" },
    // 3: aerial at dusk: Heimaklettur, the harbour and the town's lights coming on
    { row: 3, scene: "nott", set: "loft", lights: [0.45, 0.6] },
    // 4: Amma knits in her chair; Sóley and Kári look out of the window at the lights
    { row: 4, scene: "stofa" },
    // 5: Heimaklettur's grass slope at dusk: a puffling waddles out of its burrow, flaps and takes off
    { row: 5, scene: "idag", set: "brekka", fly: [0.45, 0.55], lights: [0.7, 0.7] },
    // 6: the puffling flies over the dark sea; the moon in a glittering streak on the water
    { row: 6, scene: "nott", set: "sjor", fly: [1, 1] },
    // 7: the street and harbour lights shine brighter than the moon; the puffling turns toward the town
    { row: 7, scene: "nott", set: "sjor", fly: [1, 1] },
    // 8: it lands softly on the wet street under a lamp, dazed but unhurt
    { row: 8, scene: "nott", set: "gata", fly: [0.3, 0] },
    // 9: a cat's eyes glow on a fence; a car's lights sweep slowly over the street far off
    { row: 9, scene: "nott", set: "gata" },
    // 10: Sóley lifts the puffling with both hands, wings free, into a box with small air holes; Amma's torch; Kári's box
    { row: 10, scene: "nott", set: "gata" },
    // 12: Amma pages an old photo album: on one page a single puffling
    { row: 12, scene: "stofa" },
    // 13: Sóley sits on the floor by the closed box in the dark corner and whispers
    { row: 13, scene: "stofa", dim: 0.55 },
    // 22: Kári holds his nose and grimaces
    { row: 22, scene: "stofa" },
    // 15: the sunlit surface of the sea; green specks drift in the water
    { row: 15, scene: "haf", bloom: [0.25, 0.3] },
    // 16: sunbeams fall on the specks, which glow and multiply
    { row: 16, scene: "haf", bloom: [0.55, 0.75] },
    // 17: tiny shrimp-like crustaceans nibble at the green specks
    { row: 17, scene: "haf", bloom: [0.4, 0.4] },
    // 18: a silver school of slim sandeels swims through and gulps the crustaceans
    { row: 18, scene: "haf", bloom: [0.3, 0.3] },
    // 19: an adult puffin "flies" under water and comes up with a row of sandeels in its bill
    { row: 19, scene: "haf", bloom: [0.3, 0.3] },
    // 21: a drawn fish with crosses for eyes sinks slowly to the sand
    { row: 21, scene: "haf", sink: [0.55, 0.62] },
    // 23: on the bottom, tiny glowing dots gather round the fish
    { row: 23, scene: "haf", sink: [1, 1], rot: [0.65, 0.75] },
    // 24: the fish dissolves into glittering particles a current carries up to the sunlit surface; the algae bloom
    { row: 24, scene: "haf", sink: [1, 1], rot: [1, 1], dissolve: [0.55, 0.65], bloom: [0.7, 0.8] },
    // 30: the colony: many burrows empty, a very few pufflings
    { row: 30, scene: "idag", set: "brekka", lights: [0.7, 0.7] },
    // 33: Höfðavík by day: Sóley in the sand, Amma and Kári by her, the puffling in both hands, thrown gently up over the sea
    { row: 33, scene: "idag", set: "fjara", fly: [0, 0.05] },
    // 34: the puffling flies out over the sunlit sea
    { row: 34, scene: "idag", set: "fjara", fly: [1, 1] },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, light: LIGHT_OF[whereOf(r)], id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  // ---- cameras: one framing per shot ----
  const H = (p: V3) => add(HAF.at, p), F = HAF.fish, R = (p: V3) => add(STOFA, p), B = BREKKA.at, b0 = add(B, [BURROWS[0][0], 0, BURROWS[0][1]]);
  type Cam = (f: number, a: number) => ReturnType<typeof zoom>;
  const on = (dx: number, dz: number, up: number): V3 => add(FJARA.on(dx, dz), [0, up, 0]), P = GATA.pick;
  /** a point `up` m over the puffin slope at (dx, dz) from its middle (the slope's ~27-degree fall, south and a little
   *  east), and the first full burrow of row 30 */
  const slope = (dx: number, dz: number, up: number): V3 => add(B, [dx, -0.2 * dx - 0.46 * dz + up, dz]), f0 = BURROWS[FULL_BURROWS[0]];
  const C: Record<number, Cam> = {
    1: (f, a) => dolly([46.2, Y + 1.5, 101.6], [37.5, Y + 1.05, 100.4], pushK(f, a, 0.003), { fov: 46 }),
    2: (f, a) => dolly([91.0, Y + 0.5, 99.3], [92.3, Y + 0.28, 102.3], pushK(f, a, 0.003), { fov: 38 }),
    3: (f, a) => zoom([640, 200, -520], [140, 10, 10], 30, pushK(f, a, 0.0015)),
    4: (f, a) => dolly(R([0.9, 2.1, 6.5]), R([1.25, 0.95, -0.8]), pushK(f, a, 0.003), { fov: 50 }),
    5: (f, a) => dolly(add(b0, [-2.4, 1.15, 0.45]), add(b0, [0.6, 0.55, 0.15]), pushK(f, a, 0.003), { fov: 50 }),
    6: (f, a) => zoom([540, 9, -380], [900, 30, -760], 46, pushK(f, a, 0.002)),
    7: (f, a) => zoom([560, 16, -460], [120, 10, 20], 32, pushK(f, a, 0.002)),
    8: (f, a) => dolly([69.0, Y + 0.5, 101.35], [71.3, Y + 0.25, 103.2], pushK(f, a, 0.003), { fov: 44 }),
    9: (f, a) => dolly([57.0, Y + 1.15, 106.1], [86, Y + 0.95, 105.0], pushK(f, a, 0.003), { fov: 46 }),
    10: (f, a) => dolly([P.soley[0] + 0.1, Y + 1.35, 97.6], [P.soley[0], Y + 0.75, 101.0], pushK(f, a, 0.003), { fov: 50 }),
    12: (f, a) => dolly(add(ROOM.amma, [0.25, 0.8, 2.6]), add(ROOM.amma, [0, 0.58, 0]), pushK(f, a, 0.003), { fov: 42 }),
    13: (f, a) => dolly(R([-1.25, 1.0, 4.0]), R([-2.75, 0.35, 1.5]), pushK(f, a, 0.003), { fov: 42 }),
    22: (f, a) => dolly(add(ROOM.kari, [0.05, 1.2, 2.8]), add(ROOM.kari, [0, 1.05, 0]), pushK(f, a, 0.003), { fov: 40 }),
    15: (f, a) => dolly(H([0, -5.6, 5]), H([0, -2.4, -6]), pushK(f, a, 0.003), { fov: 50 }),
    16: (f, a) => dolly(H([1.4, -3.4, 3.0]), H([0, -2.3, -1.5]), pushK(f, a, 0.003), { fov: 46 }),
    17: (f, a) => dolly(H([0.2, -3.0, 1.4]), H([0, -3.0, 0]), pushK(f, a, 0.003), { fov: 40 }),
    18: (f, a) => dolly(H([-0.5, -8.4, 3.6]), H([0, -8.6, 0.6]), pushK(f, a, 0.003), { fov: 50 }),
    19: (f, a) => dolly(H([0.7, -5.4, 3.5]), H([0.1, -4.5, 0]), pushK(f, a, 0.003), { fov: 48 }),
    21: (f, a) => dolly(H(add(F, [0.2, 1.35, 2.6])), H(add(F, [0, 1.2, 0])), pushK(f, a, 0.003), { fov: 44 }),
    23: (f, a) => dolly(H(add(F, [0.35, 0.75, 2.1])), H(add(F, [0, 0.12, 0])), pushK(f, a, 0.003), { fov: 40 }),
    24: (f, a) => dolly(H(add(F, [0, 2.0, 6.8])), H(add(F, [0, 3.6, -1.5])), pushK(f, a, 0.003), { fov: 50 }),
    30: (f, a) => dolly(slope(f0[0] + 0.6, f0[1] - 3.8, 1.55), slope(f0[0] - 0.2, f0[1] + 5, 0.2), pushK(f, a, 0.003), { fov: 52 }),
    33: (f, a) => dolly(on(4.4, 2.2, 1.45), on(-0.4, 11.4, 1.6), pushK(f, a, 0.003), { fov: 46 }),
    34: (f, a) => dolly(on(0.2, 6.2, 1.55), on(0, 24, 4.2), pushK(f, a, 0.003), { fov: 50 }),
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: (f: number) => C[s.row!](f, s.a) }]]));
  // ---- lens: outdoors on the subject (the daylight pack's cInf 8 by day and dusk, a tilt-shift 6 on the aerial; the
  // night street and sea alike); the room a soft 6-8; under water the depth itself blurs, cInf 5-8 on the subject ----
  const look = (s: ShotDef) => (f: number) => C[s.row!](f, s.a).look;
  const focus: Record<number, V3> = {
    1: add(GATA.soley, [0, 1.25, 0]), 2: add(GATA.pysja, [0, 0.12, 0]), 10: add(GATA.pick.soley, [0, 0.9, 0]), 8: add(GATA.land, [0, 0.12, 0]), 9: GATA.cat,
    5: add(b0, [-0.6, 0.15, 0]), 30: slope(f0[0], f0[1], 0.2), 33: add(FJARA.soley, [0, 1.2, 0]), 34: add(FJARA.soley, [0, 1.3, 0]),
    4: add(ROOM.amma, [0, 0.7, 0]), 12: add(ROOM.amma, [0, 0.65, 0.15]), 13: add(ROOM.floorS, [0, 0.6, 0]), 22: add(ROOM.kari, [0, 1.15, 0]),
  };
  const DOF: Dof[] = SHOTS.map((s) => {
    const w = whereOf(s), fp = focus[s.row!];
    if (w === "loft") return daylightDof(s.a, () => [120, 0, -20], "aerial");
    if (w === "brekka" || w === "fjara") return daylightDof(s.a, () => fp);
    if (w === "sjor") return { f: s.a, cInf: 8, focus: (f: number) => { const c = C[s.row!](f, s.a), d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], l = Math.hypot(d[0], d[1], d[2]); return add(c.pos, [d[0] / l * 1.9, d[1] / l * 1.9 - 0.2, d[2] / l * 1.9]); } };
    if (w === "gata") return { f: s.a, cInf: s.row === 2 || s.row === 8 ? 9 : 8, focus: () => fp };
    if (w === "stofa") return { f: s.a, cInf: s.row === 4 ? 6 : 8, focus: () => fp };
    return { f: s.a, cInf: s.row === 18 || s.row === 24 ? 5 : 7, focus: look(s) };
  });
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
