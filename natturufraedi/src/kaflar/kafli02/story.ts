// Timeline of Kafli 2 (Skeiðarárhlaup 1996), the world sampler (Recipe W): a 20-frame shot per 3D scene of the
// Skotlisti (handrit/kafli-02.md) in its light, plus the scenes' second sets (the bridge close up, the slow water's
// bed, the cut under the ice, the pit under the road) and the rows the world stages on its own (the ice wall breaking,
// the flood slowing, Sóley at her window), so every set and every row's element has a still for the look review. Task 2.2 replaces this with the real
// timeline from the narration's words (shared/timeline.ts), keeping the world's contract (geo.ts, re-exported here).
// Cameras use the shared grammar (shared/camera.ts): every hold creeps in. The outdoor shots are in the daylight pack
// (Task 0.3: the clear day, depth of field on every outdoor shot, a low key on the aerials over the flat sand).
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, stateOf, V3, carOf, FLAKE, SKAFL, SNEID, LOG, BOTN, OUTLET, SNOUT } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;

const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

export function build(): Timeline {
  // keys: each scene's default (geo KEYS: from beside or behind the lens's shoulder, so what faces it is lit); the two
  // aerials over the flat sand take a low key (el 16) so the plain has light and shade to model it
  const ROWS: Row[] = [
    // 1: the hook: the brown flood bursting out of the arch in the white snout, bergs in it, the black sand either side
    { row: 1, scene: "hlaup", light: "clearday", flood: [1, 1] },
    // 2 / 11: the flood slams into the steel bridge; a span tips and drops, a pier leans; backlit spray
    { row: 2, scene: "hlaup", set: "bru", light: "clearday", flood: [1, 1], bridge: [0.45, 0.6] },
    // 3: Vatnajökull from the air (1996): white ice above, black sand below, the road a line across with its bridges
    { row: 3, scene: "jokull", light: "clearday", sunEl: 16 }, // (a low key over the flat sand: its swells and braids model)
    // 4-6: the cut under the ice: the eruption glowing at the bed, the cauldron steaming, the lake lifting the shelf
    { row: 5, scene: "jokull", set: "sneid", light: "clearday", melt: [0.62, 0.66], crack: [0.4, 0.45] },
    // 12: today, in the cabin: Kári, belted, pours water into his palm; Sóley watches; window light
    { row: 12, scene: "bill", inside: true, light: "cabin" },
    // 18-19: the cliff: water in the crack round a flake, frost creeping from it, the ice swelling; raking light
    { row: 18, scene: "berg", light: "clearday", frost: [0.55, 0.6], ice: [0.6, 0.65] },
    // 23-24: winter, drifting snow across the yard to the red house; the drift in its lee
    { row: 24, scene: "skafl", light: "overcast", drift: [0.75, 0.78], wind: 1 },
    // 26: today, the car crosses the wide black sand, the glacier white far off
    { row: 26, scene: "sandur", light: "clearday" },
    // 27: down through the road: layer on layer of sediment under the asphalt
    { row: 27, scene: "sandur", set: "log", light: "clearday" },
    // 7: the water bursts out: blocks break off the cliff's lip over the arch and fall into the flood
    { row: 7, scene: "hlaup", light: "clearday", flood: [1, 1], wall: [0.25, 0.55] },
    // 20: the flood slows and spreads out over the flat sand
    { row: 20, scene: "hlaup", light: "clearday", flood: [1, 1], slow: [0.45, 0.65], sunEl: 16 },
    // 21: it drops its load: a cut through the plain across a slow channel, stones and sand settling onto the bed
    { row: 21, scene: "hlaup", set: "botn", light: "clearday" },
    // 17: Sóley, belted, looks up and out of her window at the glacier (the car staged where it is nearest)
    { row: 17, scene: "bill", inside: true, light: "cabin", carX: 200 },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;

  // ---- cameras ----
  const car = (row: number, f: number): V3 => carOf(sh(row), f);
  const C: Record<number, (f: number) => ReturnType<typeof zoom>> = {
    // 1: a high oblique from the west bank: the flood a diagonal from the arch toward us, the bergs in its middle
    1: (f) => zoom([-260, 70, -980], [40, 8, -1250], 40, pushK(f, sh(1).a, 0.002)),
    // 2: low on the east bank downstream of the bridge, ~35 m from the nearest pier; the truss across the upper middle
    2: (f) => zoom([62, 5.5, 26], [-10, 5, -1], 38, pushK(f, sh(2).a, 0.003), { roll: -0.05 }),
    // 3: oblique from the air along the road: the bridges at Núpsvötn and Gígjukvísl, the glacier to the north
    3: (f) => zoom([-2200, 700, 1400], [300, 0, -1000], 44, pushK(f, sh(3).a, 0.0012)),
    // 5: in front of the cut, the steam's top in frame, the bed in the lower third
    5: (f) => zoom(add(SNEID, [-5, 75, 340]), add(SNEID, [-10, 45, 0]), 46, pushK(f, sh(5).a, 0.002)),
    // 12: between the front seats, back at the two of them
    12: (f) => { const c = car(12, f); return dolly([c[0] + 1.3, c[1] + 1.22, c[2] + 0.04], [c[0] - 1.24, c[1] + 1.05, c[2] - 0.02], pushK(f, sh(12).a, 0.003), { fov: 44 }); },
    // 18: the cliff from 10 m: its top and the sky above, the talus below, the flake and its crack in the middle
    18: (f) => dolly(add(FLAKE.c, [-1.6, -1.1, 10]), add(FLAKE.c, [-0.3, 1.1, 0]), pushK(f, sh(18).a, 0.003), { fov: 38 }),
    // 24: the yard from the south-west: the whole house, the drift in its lee, the snow streaming past
    24: (f) => zoom(add(SKAFL, [-15, 2.0, 30]), add(SKAFL, [3.5, 2.6, 0]), 40, pushK(f, sh(24).a, 0.002)),
    // 26: low on the road ahead of the car, three-quarter on its nose: the black sand both sides, the glacier far off
    26: (f) => { const c = car(26, f); return zoom(add(c, [16, 2.2, 3]), add(c, [0, 1.0, 0.4]), 34, pushK(f, sh(26).a, 0.002)); },
    // 27: from the pit's corner at its rim, three-quarter down onto the cut face under the road, the road and the plain beyond
    27: (f) => zoom([LOG.x + 8, 1.0, -17], [LOG.x - 8, -4.5, 0], 42, pushK(f, sh(27).a, 0.002)),
    // 7: frontal three-quarter on the cliff and its arch, the flood bursting toward us
    7: (f) => zoom([OUTLET.x + 60, 10, SNOUT.z + 170], [OUTLET.x, 16, SNOUT.z], 40, pushK(f, sh(7).a, 0.002)),
    // 20: high over the flood's fan as it spreads out and slows on the flat sand
    20: (f) => zoom([700, 130, 1350], [260, 0, 820], 44, pushK(f, sh(20).a, 0.0015)),
    // 21: three-quarter from above the cut: the channel's water receding to the glacier, the load sinking in the cut
    21: (f) => zoom(add(BOTN.at, [6, 5.5, 9]), add(BOTN.at, [0, 1.5, -2]), 40, pushK(f, sh(21).a, 0.002)),
    // 17: over Sóley's inner shoulder into her window: the black sand and the glacier going by
    17: (f) => { const c = car(17, f); return dolly([c[0] - 0.15, c[1] + 1.3, c[2] + 0.7], [c[0] - 1.35, c[1] + 1.12, c[2] - 0.84], pushK(f, sh(17).a, 0.003), { fov: 40 }); },
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: C[s.row!] }]]));
  // ---- lens: every shot (the daylight pack: simplify with depth of field, not fog): the cabin's close-ups, and each
  // outdoor shot on its subject (its camera's target unless named), the aerials a tilt-shift ----
  const look = (row: number) => (f: number) => C[row](f).look;
  const DOF: Dof[] = [
    daylightDof(sh(1).a, () => [OUTLET.x + 10, 8, SNOUT.z + 40]),          // the arch and the flood bursting out of it
    daylightDof(sh(2).a, look(2)),                                         // the truss
    daylightDof(sh(3).a, look(3), "aerial"),
    daylightDof(sh(5).a, look(5), "ground", 7),                            // the cut under the ice
    { f: sh(12).a, cInf: 9, focus: (f) => add(car(12, f), [-1.24, 1.1, 0.2]) },
    daylightDof(sh(18).a, () => FLAKE.c, "ground", 7),
    daylightDof(sh(24).a, look(24), "ground", 7),                          // the house and its drift
    daylightDof(sh(26).a, (f) => add(car(26, f), [0, 1.0, 0.4])),          // the car
    daylightDof(sh(27).a, look(27), "ground", 7),                          // the cut face under the road
    daylightDof(sh(7).a, look(7), "ground", 6),                            // the arch and the lip over it (the near flood a soft mass)
    daylightDof(sh(20).a, look(20), "aerial"),
    daylightDof(sh(21).a, look(21), "ground", 7),                          // the cut through the slow channel
    { f: sh(17).a, cInf: 9, focus: (f) => add(car(17, f), [-1.24, 1.15, -0.37]) },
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
