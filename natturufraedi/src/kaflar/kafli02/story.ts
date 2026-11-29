// Timeline of Kafli 2 (Skeiðarárhlaup 1996), the world sampler (Recipe W): one 20-frame shot per 3D scene of the
// Skotlisti (handrit/kafli-02.md) in its light, plus the scenes' second sets (the bridge close up, the cut under the
// ice, the pit under the road), so every set has a still for the look review. Task 2.2 replaces this with the real
// timeline from the narration's words (shared/timeline.ts), keeping the world's contract (geo.ts, re-exported here).
// Cameras use the shared grammar (shared/camera.ts): every hold creeps in.
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { FPS, ShotDef, stateOf, V3, carAt, FLAKE, SKAFL, SNEID, LOG } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;

const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

export function build(): Timeline {
  const ROWS: Row[] = [
    // 1: the hook, wide: the brown flood out from under the white snout across the black sand, ice in it, the bridge
    { row: 1, scene: "hlaup", light: "day", flood: [1, 1], sunAz: 120, sunEl: 30, clear: 2.2 },
    // 2 / 11: the flood slams into the steel bridge; the middle spans tear away
    { row: 2, scene: "hlaup", set: "bru", light: "day", flood: [1, 1], bridge: [0.3, 0.42], sunAz: 110, sunEl: 34 },
    // 3: Vatnajökull from the air, white above, the black sand below, the road a thin line with little bridges (1996)
    { row: 3, scene: "jokull", light: "day", sunAz: 100, sunEl: 32, clear: 5 },
    // 4-6: the cut under the ice: the eruption glowing at the bed, the cauldron steaming, the lake lifting the shelf
    { row: 5, scene: "jokull", set: "sneid", light: "day", melt: [0.62, 0.66], crack: [0.4, 0.45], sunAz: 130, sunEl: 36, clear: 2 },
    // 12 / 17 / 28: today, Kári and Sóley belted in the back seat, the sandur going by outside
    { row: 12, scene: "bill", light: "day", sunAz: 160, sunEl: 30 },
    // 18-19: the cliff close up: water in the crack, frost creeping, the ice swelling
    { row: 18, scene: "berg", light: "day", frost: [0.55, 0.6], ice: [0.6, 0.65], sunAz: 140, sunEl: 42 },
    // 23-24: winter, drifting snow across the yard to the red house; the drift in its lee
    { row: 24, scene: "skafl", light: "overcast", drift: [0.75, 0.78], wind: 1, sunAz: -70, sunEl: 30 },
    // 26: today, the car crosses the wide black sand, the glacier white far off
    { row: 26, scene: "sandur", light: "day", sunAz: 115, sunEl: 30, clear: 2.4 },
    // 27: down through the road: layer on layer of sediment under the asphalt
    { row: 27, scene: "sandur", set: "log", light: "day", sunAz: 150, sunEl: 40 },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  const sh = (scene: string, set?: string) => SHOTS.find((s) => s.scene === scene && s.set === set)!;

  // ---- cameras ----
  const s1 = sh("hlaup"), s2 = sh("hlaup", "bru"), s3 = sh("jokull"), s4 = sh("jokull", "sneid"), s5 = sh("bill");
  const s6 = sh("berg"), s7 = sh("skafl"), s8 = sh("sandur"), s9 = sh("sandur", "log");
  // 1: from above the torrent, up it to the outlet in the snout: the brown water racing at us between black banks
  const C1 = (f: number) => zoom([105, 58, -860], [-5, 4, -1295], 50, pushK(f, s1.a, 0.002));
  // 2: low on the downstream side, the water racing at us under the bridge as it tears
  const C2 = (f: number) => zoom([52, 9.5, 50], [-14, 4.6, -4], 44, pushK(f, s2.a, 0.003), { roll: -0.06 });
  // 3: the aerial, looking north over the road to the ice
  const C3 = (f: number) => zoom([150, 1700, 3900], [60, 0, -1100], 50, pushK(f, s3.a, 0.0015));
  // 4: in front of the cut, the eruption at the bed in the lower third, the ice and the cauldron above
  const C4 = (f: number) => zoom(add(SNEID, [8, 120, 290]), add(SNEID, [6, -4, 0]), 52, pushK(f, s4.a, 0.002));
  // 5: a hood-mount shot through the windscreen: the two of them side by side on the back seat
  const car = (f: number): V3 => carAt(f / FPS);
  const C5 = (f: number) => { const c = car(f); return dolly([c[0] + 2.9, c[1] + 1.42, c[2] + 0.05], [c[0] - 1.2, c[1] + 1.1, c[2]], pushK(f, s5.a, 0.003), { fov: 33 }); };
  // 6: close on the crack and the flake, raking light from the right
  const C6 = (f: number) => dolly(add(FLAKE.c, [-0.9, -0.2, 5.4]), add(FLAKE.c, [-0.3, 0.5, 0]), pushK(f, s6.a, 0.003), { fov: 46 });
  // 7: the yard from the south-west: the snow blows left to right past the house into the drift
  const C7 = (f: number) => zoom(add(SKAFL, [1, 1.7, 19]), add(SKAFL, [6.5, 1.9, 0]), 46, pushK(f, s7.a, 0.002));
  // 8: from the sand south of the road, the car coming east with the glacier behind it
  const C8 = (f: number) => { const c = car(f); return zoom([c[0] + 4, 2.8, c[2] + 22], [c[0] - 3, 3.0, c[2] - 30], 40, pushK(f, s8.a, 0.002)); };
  // 9: down in the pit north of the road, looking south at the cut face under it: layer on layer
  const C9 = (f: number) => zoom([LOG.x + 1.5, -5.2, -24], [LOG.x, -5.8, 0], 48, pushK(f, s9.a, 0.002));
  const CAMS: Record<number, Key[]> = {
    [s1.id]: [{ f: s1.a, s: C1 }], [s2.id]: [{ f: s2.a, s: C2 }], [s3.id]: [{ f: s3.a, s: C3 }], [s4.id]: [{ f: s4.a, s: C4 }],
    [s5.id]: [{ f: s5.a, s: C5 }], [s6.id]: [{ f: s6.a, s: C6 }], [s7.id]: [{ f: s7.a, s: C7 }], [s8.id]: [{ f: s8.a, s: C8 }],
    [s9.id]: [{ f: s9.a, s: C9 }],
  };
  // ---- lens: blur on the close-ups only ----
  const DOF: Dof[] = [
    { f: s1.a, cInf: 0 },
    { f: s5.a, cInf: 9, focus: (f) => add(car(f), [-0.55, 1.0, 0]) },
    { f: s6.a, cInf: 4, focus: () => FLAKE.c },
    { f: s7.a, cInf: 0 },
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
