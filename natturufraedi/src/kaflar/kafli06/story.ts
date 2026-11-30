// Timeline of Kafli 6 (Efnin í kringum okkur), the world sampler (Recipe W): a 20-frame shot per row of the Skotlisti
// (handrit/kafli-06.md) whose world differs, in its light. Hellisheiði: the hook's wide shot over the heath to the
// plant and its steam (1) and the cut under the injection well, its pores filling with white crystals (1); the
// scientists at the injection well in the 2012 snow (2); the monitoring well in the summer of 2013: the gauge falls
// and the red lamp blinks (6), the small crane hauls the pump up (7), the pump hanging in the crane against the light
// (8) and lit, its white crust (9), the ring round it (30) and the cheer (31); today: the plant and the domed well
// houses on the lava (28). Kári's kitchen today (the shared eldhus, the soda water on the table): the beard of a
// thousand years (12), the two school bags (13), the glass of ice (14), the melting ice (16), the white stone (18), the
// blocks tipped out (21), the soda bottle opened (25). Task 6.2 replaces this with the real timeline from the
// narration's words (shared/timeline.ts), keeping the world's contract (geo.ts, re-exported here).
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, stateOf, BORHOLA, MAELIHOLA, ELDHUS_AT, SNEID_AT, BOX, pumpAt, heathH, type V3 } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/** where the kids stand and the props lie at Kári's kitchen table (the eldhus set's own frame; cast.ts stages them,
 *  the cameras frame them): behind the table (between it and the counter), facing the lens across it */
export const KITCHEN = {
  soley: [0.48, 0, 0.22] as V3, kari: [1.08, 0, 0.22] as V3,
  /** the saucer with its ice (16), the white stone (18) beside the glass, the bags' landing spots (13), the tipped box (21) */
  saucer: [0.62, 0, 0.95] as V3, stone: [0.98, 0, 0.88] as V3, bagA: [0.52, 0, 0.72] as V3, bagB: [1.0, 0, 0.75] as V3, box: [0.78, 0, 0.66] as V3,
};
/** a point on the heath h m above the ground */
const onHeath = (x: number, z: number, h: number): V3 => [x, heathH(x, z) + h, z];

export function build(): Timeline {
  const ROWS: Row[] = [
    // 1: wide: the plant on the heath under its steam; a greyish gas cloud drifts to the borehole and sinks into it
    { row: 1, scene: "hellisheidi", set: "heidi", ar: "2013", light: "clearday", gas: [0.62, 0.72] },
    // 1: the lens sinks into the cut: white crystals grow slowly in the porous rock
    { row: 1, scene: "hellisheidi", set: "sneid", light: "clearday", crystal: [0.55, 0.65] },
    // 2: 2012: the scientists in hard hats and high-visibility vests at the wellhead in the thin snow
    { row: 2, scene: "hellisheidi", set: "borhola", ar: "2012", light: "clearday" },
    // 6: the monitoring well: the gauge's needle falls, the red lamp blinks on the control box
    { row: 6, scene: "hellisheidi", set: "maeli", ar: "2013", light: "clearday", needle: [0.55, 0.2], alarm: true },
    // 7: the small crane winds its cable up; the pump comes up out of the wellhead; the people well back
    { row: 7, scene: "hellisheidi", set: "maeli", ar: "2013", light: "clearday", haul: [0.55, 0.65] },
    // 8: close: the pump hangs in the crane, in shadow (the prediction pause); against the light
    { row: 8, scene: "hellisheidi", set: "maeli", ar: "2013", light: "clearday", haul: [1, 1], shade: [1, 1], sunAz: 22, sunEl: 30 },
    // 9: the light falls on it: a white crystal crust; a scientist breaks a flake off with her gloved hand
    { row: 9, scene: "hellisheidi", set: "maeli", ar: "2013", light: "clearday", haul: [1, 1], sunAz: 122 },
    // 28: today: the plant and the domed well houses on the lava
    { row: 28, scene: "hellisheidi", set: "heidi", ar: "idag", light: "clearday", sunEl: 26 }, // (a lens on the ground: a dome is its subject)
    // 30: back at the monitoring well: the stone-crusted pump in the crane, the scientists round it
    { row: 30, scene: "hellisheidi", set: "maeli", ar: "2013", light: "clearday", haul: [1, 1] },
    // 31: they cheer; one pats the pump
    { row: 31, scene: "hellisheidi", set: "maeli", ar: "2013", light: "clearday", haul: [1, 1] },
    // 12: today: Kári at the kitchen table with a long white beard, waiting a thousand years (yawning)
    { row: 12, scene: "eldhus", light: "day" },
    // 13: two school bags (7. BEKKUR, 8. BEKKUR) drop on the table; the beard is gone; Sóley grins
    { row: 13, scene: "eldhus", light: "day", bags: [0.75, 0.85] },
    // 14: "fraus það bara?": Kári lifts the glass of ice
    { row: 14, scene: "eldhus", light: "day" },
    // 16: close: the ice in a saucer melts slowly to a puddle of water
    { row: 16, scene: "eldhus", light: "day", melt: [0.55, 0.65] },
    // 18: Sóley lays a white crystal stone on the table beside the glass
    { row: 18, scene: "eldhus", light: "day" },
    // 21: Sóley tips the box of coloured blocks out on the table
    { row: 21, scene: "eldhus", light: "day", tip: [0.6, 0.7] },
    // 25: Kári opens the soda bottle: it fizzes
    { row: 25, scene: "eldhus", light: "day" },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  // ---- cameras: one framing per shot ----
  const E = (p: V3) => add(ELDHUS_AT, p), S = (p: V3) => add(SNEID_AT, p), Mw = (p: V3) => add(MAELIHOLA, p), Bw = (p: V3) => add(BORHOLA, p);
  const top = pumpAt(1).top, mid = top - 0.9;
  const C: ((f: number, a: number) => ReturnType<typeof zoom>)[] = [
    (f, a) => zoom(onHeath(-26, 22, 13), onHeath(420, -372, -12), 44, pushK(f, a, 0.0015)),                                          // 1 heidi
    (f, a) => dolly(S([2.0, -68.6, 12]), S([2.4, -69.2, 0]), pushK(f, a, 0.003), { fov: 42 }),                                             // 1 sneid
    (f, a) => dolly(Bw([-3.6, 1.55, 3.3]), Bw([0.3, 1.2, -0.2]), pushK(f, a, 0.003), { fov: 44 }),                                      // 2
    (f, a) => dolly(add(BOX.at, [-2.0, 1.5, 3.4]), add(BOX.at, [0.1, 1.2, 0]), pushK(f, a, 0.003), { fov: 44 }),                        // 6
    (f, a) => dolly(Mw([-11, 2.6, 11]), Mw([-2.4, 2.8, 0]), pushK(f, a, 0.002), { fov: 46 }),                                           // 7
    (f, a) => dolly(Mw([-0.4, 1.6, 2.6]), Mw([0, mid - MAELIHOLA[1], 0]), pushK(f, a, 0.003), { fov: 42 }),                            // 8
    (f, a) => dolly(Mw([-1.5, 1.8, 3.3]), Mw([-0.3, 1.85, 0]), pushK(f, a, 0.003), { fov: 44 }),                                        // 9
    (f, a) => zoom(onHeath(-85, 56.5, 2.6), onHeath(380, -360, 25), 44, pushK(f, a, 0.0015)),                                  // 28
    (f, a) => dolly(Mw([0.4, 1.75, 6.4]), Mw([0, 1.55, -0.3]), pushK(f, a, 0.003), { fov: 50 }),                                         // 30
    (f, a) => dolly(Mw([0.5, 1.75, 6.4]), Mw([0.1, 1.6, -0.4]), pushK(f, a, 0.003), { fov: 50 }),                                          // 31
    (f, a) => dolly(E([0.66, 1.3, 2.0]), E([0.62, 1.28, 0.2]), pushK(f, a, 0.003), { fov: 46 }),                                       // 12
    (f, a) => dolly(E([0.8, 1.42, 2.4]), E([0.8, 1.0, 0.35]), pushK(f, a, 0.003), { fov: 50 }),                                        // 13
    (f, a) => dolly(E([0.95, 1.25, 1.75]), E([1.0, 1.2, 0.22]), pushK(f, a, 0.003), { fov: 44 }),                                       // 14
    (f, a) => dolly(E([0.42, 1.06, 1.36]), E([0.52, 0.75, 1.0]), pushK(f, a, 0.003), { fov: 38 }),                                     // 16
    (f, a) => dolly(E([0.98, 1.22, 1.8]), E([0.95, 1.02, 0.4]), pushK(f, a, 0.003), { fov: 46 }),                                        // 18
    (f, a) => dolly(E([0.5, 1.3, 1.9]), E([0.62, 0.95, 0.5]), pushK(f, a, 0.003), { fov: 46 }),                                       // 21
    (f, a) => dolly(E([0.98, 1.25, 1.8]), E([0.96, 1.2, 0.22]), pushK(f, a, 0.003), { fov: 44 }),                                         // 25
  ];
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s, i) => [s.id, [{ f: s.a, s: (f: number) => C[i](f, s.a) }]]));
  // ---- lens: the daylight pack outdoors (the subject in focus, cInf 8; the wide shots and the cut a tilt-shift 6);
  // the kitchen a soft 6 ----
  const look = (i: number) => (f: number) => C[i](f, SHOTS[i].a).look;
  const DOF: Dof[] = SHOTS.map((s, i) => {
    if (s.scene === "eldhus") return { f: s.a, cInf: 6, focus: look(i) };
    if (s.set === "heidi" && s.row === 1) return daylightDof(s.a, () => onHeath(4, -2, 4), "aerial");
    if (s.set === "heidi") return daylightDof(s.a, () => onHeath(-74, 44, 1.6));
    if (s.set === "sneid") return daylightDof(s.a, look(i), "aerial");
    if (s.row === 2) return daylightDof(s.a, () => Bw([0, 1.3, 0.6]));
    if (s.row === 6) return daylightDof(s.a, () => add(BOX.at, [0, 1.2, 0.2]));
    return daylightDof(s.a, look(i));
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
