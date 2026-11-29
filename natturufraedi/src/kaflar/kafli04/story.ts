// Timeline of Kafli 4 (Orka: jarðhiti og vatnsafl), the world sampler (Recipe W): a 20-frame shot per row of the
// Skotlisti (handrit/kafli-04.md) whose world differs, in its light: Sóley's bathroom (1, 11, 30), Kári's kitchen (2, 15,
// 31, 32), Þvottalaugar in 1930 (3, 4) and the map of its pipe (5), the classroom with the hot radiator (6), Reykjavík
// 1930 from the air (7, 8) and its smoky street (8), the map of the 1943 pipe (9), the long hill (18-20), the reservoir
// (24), the cut through the mountain (26, 27) and the machine hall (28). Task 4.2 replaces this with the real timeline
// from the narration's words (shared/timeline.ts), keeping the world's contract (geo.ts, re-exported here).
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, stateOf, V3, BAD_AT, ELDHUS_AT, SKOLI_AT, BREKKA_AT, LON_AT, SNEID_AT, SALUR_AT, STREET, streetAt, landH, roadAt, ROAD_DIR, SHAFT, CHURCH_X, atLaugar } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/** where the bike is in the hill's frame at ride s, and a point `f` m ahead, `r` m to its right, `u` m up from it */
const onRoad = (s: number, f: number, r: number, u: number): V3 => {
  const p = roadAt(s), [dx, dz] = ROAD_DIR;
  return add(BREKKA_AT, [p[0] + dx * f - dz * r, p[1] + u, p[2] + dz * f + dx * r]);
};
/** 1930 Reykjavík on its land: a point h m above the ground at (x, z) */
const rvk = (x: number, z: number, h: number): V3 => [x, Math.max(0, landH(x, z)) + h, z];

export function build(): Timeline {
  const ROWS: Row[] = [
    // 1: the bathroom: steam pours from the shower; Sóley (lopapeysa, towel on her shoulder) puts her hand under it, ojbara
    { row: 1, scene: "bad", light: "day", steam: [0.2, 0.3] },
    // 2: Kári at his kitchen sink sniffs the hot stream and sniggers
    { row: 2, scene: "eldhus", light: "day" },
    // 3: Þvottalaugar 1930: steam over the hot stream, tubs on the bank, the pipe's trench being dug
    { row: 3, scene: "laugar", light: "fortid" },
    // 4: women in long skirts rinse washing in the hot water
    { row: 4, scene: "laugar", light: "fortid" },
    // 5: the map: the pipe drawn from the springs up to the school on Skólavörðuholt
    { row: 5, scene: "laugar", set: "kort", pipe: "1930", draw: [0.55, 0.7], light: "fortid" },
    // 6: a 1930 classroom: kids with their palms on the hot radiator, glowing
    { row: 6, scene: "skoli", light: "fortid" },
    // 7: Reykjavík 1930 from the air: a small knot of houses on Skólavörðuholt glows warm, the rest grey and cold
    { row: 7, scene: "baer", set: "loft", light: "fortid" },
    // 8: black smoke rises from the chimneys and lies over the town; the sun dims
    { row: 8, scene: "baer", set: "loft", light: "fortid", smoke: [0.75, 0.85] },
    // 8: in the street, people cough in it
    { row: 8, scene: "baer", set: "gata", light: "fortid", smoke: [0.8, 0.85] },
    // 9: the map: a new, long pipe from the town to Reykir in the countryside (1943)
    { row: 9, scene: "baer", set: "kort", pipe: "1943", draw: [0.6, 0.75], light: "fortid" },
    // 11: Sóley holds her nose and looks up at the shower head
    { row: 11, scene: "bad", light: "day", steam: [0.35, 0.4] },
    // 15: Kári turns the hot water off and blows on his fingers like a magician
    { row: 15, scene: "eldhus", light: "day", tap: [0, 0] },
    // 18: Sóley on her bike, helmet on, at the top of the long hill; she rolls off holding the brakes
    { row: 18, scene: "brekka", light: "clearday", ride: [0.025, 0.025] },
    // 19: the brakes close up, on the move
    { row: 19, scene: "brekka", light: "clearday", ride: [0.405, 0.405], heat: [0.4, 0.45] },
    // 20: the foot of the hill: heat shimmers over the brakes, the drawn thermometer shoots up; Sóley stares
    { row: 20, scene: "brekka", light: "clearday", ride: [1, 1], heat: [0.85, 1] },
    // 24: the dam and its blue reservoir on the highland
    { row: 24, scene: "virkjun", set: "lon", light: "clearday" },
    // 26: the cut: the water plunges down the vertical shaft through the mountain
    { row: 26, scene: "virkjun", set: "sneid", light: "clearday" },
    // 27: five Hallgrímskirkjur stacked beside the shaft, falling short of its top
    { row: 27, scene: "virkjun", set: "sneid", light: "clearday", churches: [5, 5] },
    // 28: the machine hall: the huge wheel turns, glowing pulses run out along the cables
    { row: 28, scene: "virkjun", set: "salur", light: "evening" },
    // 30: the steam spreads through the bathroom and out of the window; the mirror mists
    { row: 30, scene: "bad", light: "day", steam: [0.85, 0.95] },
    // 31: Sóley at Kári's turns the tap on: a new hot stream into the sink
    { row: 31, scene: "eldhus", light: "day", tap: [1, 1] },
    // 32: both wrinkle their noses and burst out laughing
    { row: 32, scene: "eldhus", light: "day" },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  // ---- cameras: one framing per shot ----
  const B = (p: V3) => add(BAD_AT, p), E = (p: V3) => add(ELDHUS_AT, p), K = (p: V3) => add(SKOLI_AT, p), Lo = (p: V3) => add(LON_AT, p), Sn = (p: V3) => add(SNEID_AT, p), Sa = (p: V3) => add(SALUR_AT, p);
  const C: ((f: number, a: number) => ReturnType<typeof zoom>)[] = [
    (f, a) => dolly(B([-0.72, 1.28, 1.15]), B([0.42, 1.12, -0.78]), pushK(f, a, 0.003), { fov: 46 }),                                   // 1
    (f, a) => dolly(E([0.95, 1.32, 0.85]), E([0.02, 1.12, -0.95]), pushK(f, a, 0.003), { fov: 46 }),                                    // 2
    (f, a) => dolly(atLaugar(-33, 17.5, 1.6), atLaugar(-12, 2, 1.4), pushK(f, a, 0.002), { fov: 46 }),                                   // 3
    (f, a) => dolly(atLaugar(10.2, 7.6, 1.35), atLaugar(13.4, 2.2, 1.0), pushK(f, a, 0.002), { fov: 44 }),                               // 4
    (f, a) => zoom(rvk(3930, -1090, 520), rvk(900, -40, 0), 40, pushK(f, a, 0.0015)),                                                   // 5
    (f, a) => dolly(K([-0.75, 1.12, 0.68]), K([-3.1, 0.95, 0.3]), pushK(f, a, 0.003), { fov: 50 }),                                     // 6
    (f, a) => zoom(rvk(880, 1760, 300), rvk(330, -300, 0), 40, pushK(f, a, 0.0015)),                                                    // 7
    (f, a) => zoom(rvk(820, 1650, 280), rvk(250, -350, 0), 40, pushK(f, a, 0.0015)),                                                    // 8 loft
    (f, a) => dolly(add(streetAt(STREET.x0 + 76, 0.3), [0, 1.5, 0]), add(streetAt(STREET.x0 + 120, -0.3), [0, 2.4, 0]), pushK(f, a, 0.002), { fov: 44 }), // 8 gata
    (f, a) => zoom(rvk(-2700, 2550, 2300), rvk(6200, -2200, 0), 42, pushK(f, a, 0.0015)),                                                // 9
    (f, a) => dolly(B([-0.55, 0.98, 0.95]), B([0.45, 1.5, -0.85]), pushK(f, a, 0.003), { fov: 48 }),                                    // 11
    (f, a) => dolly(E([-0.75, 1.28, 0.85]), E([0.12, 1.15, -0.85]), pushK(f, a, 0.003), { fov: 44 }),                                   // 15
    (f, a) => dolly(onRoad(0.025, 3.6, -2.0, 1.7), onRoad(0.025, 0.1, 0.0, 0.95), pushK(f, a, 0.002), { fov: 46 }),                       // 18
    (f, a) => dolly(onRoad(0.405, 1.2, 0.62, 0.8), onRoad(0.405, 0.47, 0, 0.56), pushK(f, a, 0.003), { fov: 38 }),                      // 19
    (f, a) => dolly(onRoad(1, 2.6, 1.6, 1.15), onRoad(1, 0.3, -0.25, 0.72), pushK(f, a, 0.003), { fov: 46 }),                            // 20
    (f, a) => zoom(Lo([200, 420, 1300]), Lo([-30, -90, 0]), 40, pushK(f, a, 0.0015)),                                                     // 24
    (f, a) => zoom(Sn([-60, -190, 960]), Sn([-150, -235, 0]), 44, pushK(f, a, 0.0015)),                                                  // 26
    (f, a) => zoom(Sn([-60, -190, 960]), Sn([(SHAFT.x + CHURCH_X) / 2, -235, 0]), 44, pushK(f, a, 0.0015)),                              // 27
    (f, a) => dolly(Sa([-11, 7.5, -7.2]), Sa([6, -1.0, 1.2]), pushK(f, a, 0.002), { fov: 54 }),                                           // 28
    (f, a) => dolly(B([1.15, 1.55, 1.6]), B([-1.25, 1.45, -0.25]), pushK(f, a, 0.002), { fov: 52 }),                                    // 30
    (f, a) => dolly(E([0.12, 1.25, 2.15]), E([0.12, 1.0, -0.9]), pushK(f, a, 0.003), { fov: 48 }),                                      // 31
    (f, a) => dolly(E([0.12, 1.22, 1.75]), E([0.12, 1.1, -0.7]), pushK(f, a, 0.003), { fov: 50 }),                                      // 32
  ];
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s, i) => [s.id, [{ f: s.a, s: (f: number) => C[i](f, s.a) }]]));
  // ---- lens: the daylight pack outdoors (a subject in focus, cInf 8; aerials a tilt-shift 6); rooms a soft 6-7 ----
  const look = (i: number) => (f: number) => C[i](f, SHOTS[i].a).look;
  const DOF: Dof[] = SHOTS.map((s, i) => {
    const aerial = s.set === "kort" || s.set === "loft" || s.set === "lon";
    if (s.scene === "bad" || s.scene === "eldhus" || s.scene === "skoli" || s.set === "salur") return { f: s.a, cInf: 6, focus: look(i) };
    if (aerial) return daylightDof(s.a, look(i), "aerial");
    if (s.row === 19) return daylightDof(s.a, () => onRoad(0.405, 0.47, 0, 0.56), "ground", 9);
    if (s.set === "gata") return daylightDof(s.a, () => add(streetAt(STREET.x0 + 81.5, 0), [0, 1.3, 0]));
    if (s.row === 3) return daylightDof(s.a, () => atLaugar(-22, 11.4, 1.3));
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
