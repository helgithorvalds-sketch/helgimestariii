// Timeline of Kafli 2 (Skeiðarárhlaup 1996), the world sampler (Recipe W): a 20-frame shot per 3D scene of the
// Skotlisti (handrit/kafli-02.md) in its light, plus the scenes' second sets (the bridge close up, the slow water's
// bed, the cut under the ice, the pit under the road) and the rows the world stages on its own (the ice wall breaking,
// the flood slowing, Sóley at her window), so every set and every row's element has a still for the look review. Task 2.2 replaces this with the real
// timeline from the narration's words (shared/timeline.ts), keeping the world's contract (geo.ts, re-exported here).
// Cameras use the shared grammar (shared/camera.ts): every hold creeps in.
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { FPS, ShotDef, stateOf, V3, carAt, FLAKE, SKAFL, SNEID, LOG, BOTN } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;

const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

export function build(): Timeline {
  // side keys (sunAz 70-100 / -40..-65, sunEl 10-25), as the pilot's: forms split warm-lit and blue-shade
  const ROWS: Row[] = [
    // 1: the hook: from the bank just below the outlet, the brown flood racing at us out of the white snout, bergs in it
    { row: 1, scene: "hlaup", light: "day", flood: [1, 1], sunAz: -75, sunEl: 16, clear: 0.6 },
    // 2 / 11: the flood slams into the steel bridge; a span tips and drops, a pier leans; backlit spray
    { row: 2, scene: "hlaup", set: "bru", light: "day", flood: [1, 1], bridge: [0.45, 0.6], sunAz: -65, sunEl: 16, clear: 0.7 },
    // 3: Vatnajökull from the air (1996): white ice above, black sand below, the road a line across with its bridges
    { row: 3, scene: "jokull", light: "day", sunAz: 90, sunEl: 22 },
    // 4-6: the cut under the ice: the eruption glowing at the bed, the cauldron steaming, the lake lifting the shelf
    { row: 5, scene: "jokull", set: "sneid", light: "day", melt: [0.62, 0.66], crack: [0.4, 0.45], sunAz: 115, sunEl: 25 },
    // 12: today, in the cabin: Kári, belted, pours water into his palm; Sóley watches; window light
    { row: 12, scene: "bill", inside: true, light: "cabin", sunAz: 90, sunEl: 14 },
    // 18-19: the cliff: water in the crack round a flake, frost creeping from it, the ice swelling; raking light
    { row: 18, scene: "berg", light: "day", frost: [0.55, 0.6], ice: [0.6, 0.65], sunAz: 115, sunEl: 22 },
    // 23-24: winter, drifting snow across the yard to the red house; the drift in its lee
    { row: 24, scene: "skafl", light: "overcast", drift: [0.75, 0.78], wind: 1, sunAz: -70, sunEl: 26 },
    // 26: today, the car crosses the wide black sand, the glacier white far off
    { row: 26, scene: "sandur", light: "day", sunAz: -40, sunEl: 18 },
    // 27: down through the road: layer on layer of sediment under the asphalt
    { row: 27, scene: "sandur", set: "log", light: "day", sunAz: 80, sunEl: 45 },
    // 7: the water bursts out: the ice wall at the outlet breaks into the flood
    { row: 7, scene: "hlaup", light: "day", flood: [1, 1], wall: [0.25, 0.55], sunAz: -75, sunEl: 18 },
    // 20: the flood slows and spreads out over the flat sand
    { row: 20, scene: "hlaup", light: "day", flood: [1, 1], slow: [0.45, 0.65], sunAz: 95, sunEl: 22 },
    // 21: it drops its load: stones and sand settle out of the slow water onto the bed
    { row: 21, scene: "hlaup", set: "botn", light: "day", sunAz: 115, sunEl: 30 },
    // 17: Sóley, belted, looks out of her window at the mountains and the glacier
    { row: 17, scene: "bill", inside: true, light: "cabin", sunAz: 100, sunEl: 16 },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;

  // ---- cameras ----
  const car = (f: number): V3 => carAt(f / FPS);
  const C: Record<number, (f: number) => ReturnType<typeof zoom>> = {
    // 1: on the west bank ~130 m below the outlet, low, up the flow; the waves fill the lower half
    1: (f) => zoom([-84, 8, -1160], [10, 6, -1300], 38, pushK(f, sh(1).a, 0.002)),
    // 2: low on the east bank downstream of the bridge, ~35 m from the nearest pier; the truss across the upper middle
    2: (f) => zoom([62, 5.5, 26], [-10, 5, -1], 38, pushK(f, sh(2).a, 0.003), { roll: -0.05 }),
    // 3: oblique from the air along the road: the bridges at Núpsvötn and Gígjukvísl, the glacier to the north
    3: (f) => zoom([-2200, 700, 1400], [300, 0, -1000], 44, pushK(f, sh(3).a, 0.0012)),
    // 5: in front of the cut, the steam's top in frame, the bed in the lower third
    5: (f) => zoom(add(SNEID, [-5, 75, 340]), add(SNEID, [-10, 45, 0]), 46, pushK(f, sh(5).a, 0.002)),
    // 12: between the front seats, back at the two of them
    12: (f) => { const c = car(f); return dolly([c[0] + 1.3, c[1] + 1.22, c[2] + 0.04], [c[0] - 1.24, c[1] + 1.05, c[2] - 0.02], pushK(f, sh(12).a, 0.003), { fov: 44 }); },
    // 18: the cliff from 10 m: its top and the sky above, the talus below, the flake and its crack in the middle
    18: (f) => dolly(add(FLAKE.c, [-1.6, -1.1, 10]), add(FLAKE.c, [-0.3, 1.1, 0]), pushK(f, sh(18).a, 0.003), { fov: 38 }),
    // 24: the yard from the south-west: the whole house, the drift in its lee, the snow streaming past
    24: (f) => zoom(add(SKAFL, [-15, 2.0, 30]), add(SKAFL, [3.5, 2.6, 0]), 40, pushK(f, sh(24).a, 0.002)),
    // 26: low on the road ahead of the car, three-quarter on its nose: the black sand both sides, the glacier far off
    26: (f) => { const c = car(f); return zoom(add(c, [16, 2.2, 3]), add(c, [0, 1.0, 0.4]), 34, pushK(f, sh(26).a, 0.002)); },
    // 27: from the pit's corner at its rim, three-quarter down onto the cut face under the road, the road and the plain beyond
    27: (f) => zoom([LOG.x + 8, 1.0, -17], [LOG.x - 8, -4.5, 0], 42, pushK(f, sh(27).a, 0.002)),
    // 7: facing the outlet's ice wall as it breaks into the flood
    7: (f) => zoom([95, 9, -1215], [45, 15, -1300], 44, pushK(f, sh(7).a, 0.002)),
    // 20: high over the flood's fan as it spreads out and slows on the flat sand
    20: (f) => zoom([700, 130, 1350], [260, 0, 820], 44, pushK(f, sh(20).a, 0.0015)),
    // 21: square on to the side cut of slow water: the load sinking onto the bed
    21: (f) => zoom(add(BOTN.at, [0.4, 4.6, 9.5]), add(BOTN.at, [0, 1.4, 0]), 46, pushK(f, sh(21).a, 0.002)),
    // 17: past Sóley into her window: the black sand and the white glacier going by
    17: (f) => { const c = car(f); return dolly([c[0] + 0.3, c[1] + 1.24, c[2] + 0.55], [c[0] - 1.3, c[1] + 1.15, c[2] - 0.7], pushK(f, sh(17).a, 0.003), { fov: 40 }); },
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: C[s.row!] }]]));
  // ---- lens: blur on the close-ups only ----
  const DOF: Dof[] = [
    { f: 0, cInf: 0 },
    { f: sh(12).a, cInf: 9, focus: (f) => add(car(f), [-1.24, 1.1, 0.2]) },
    { f: sh(18).a, cInf: 3, focus: () => FLAKE.c },
    { f: sh(24).a, cInf: 0 },
    { f: sh(17).a, cInf: 9, focus: (f) => add(car(f), [-1.24, 1.15, -0.37]) },
  ];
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
