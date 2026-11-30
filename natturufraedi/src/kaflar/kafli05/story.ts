// Timeline of Kafli 5 (Rafmagn, segulmagn og norðurljós), the world sampler (Recipe W): a 20-frame shot per row of the
// Skotlisti (handrit/kafli-05.md) whose world differs, in its light: Sóley's room by the lamp (1 the hat's crackle,
// 4 she comes in, 5 the hair rises, 6 the shock at the handle), in the dark (7 the switch, 8 the fingertip, 9 the
// spark), lit green through its window (10 the sky through it, and the two at its pane from outside; 11 the question;
// 12 Kári's mirror); Akureyri (2 the aurora over the roofs, 3 the frosty town before it), the garden under the aurora
// (29, 30). Task 5.2 replaces this with the real timeline from the narration's words (shared/timeline.ts), keeping
// the world's contract (geo.ts, re-exported here).
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { HANDLE } from "../../shared/sets/herbergi";
import { lot } from "../../shared/sets/himinn-geo";
import { ShotDef, stateOf, inRoom, type V3 } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;

/** where they stand or sit in the room (its own frame; cast.ts stages them, the cameras frame them) */
export const SPOTS = {
  hook: [-0.6, 0, 0.2] as V3,                // row 1: in the middle of the room, the hat coming off
  enter: [-0.55, 0, 1.1] as V3,              // row 4: just in through the door
  middle: [0.0, 0, 0.45] as V3,              // row 5: the hair rising
  door: [-1.52, 0, 1.28] as V3,              // rows 8, 9: at the door, her hand to its handle
  door6: [-1.52, 0, 1.45] as V3,             // row 6: at the door, the handle clear of her braid
  switch: [-1.55, 0, 1.66] as V3,            // row 7: at the light switch
  kariBed: [-1.02, 0.53, -1.36] as V3,       // row 5: Kári on the bed's edge
  kariBed4: [-1.6, 0.53, -1.36] as V3,       // row 4: further along it, clear of her
  winS: [0.74, 0, -1.69] as V3, winK: [1.3, 0, -1.69] as V3, // rows 10, 11: at the window (her face in the left pane, his right of the mullion)
  winS11: [0.7, 0, -1.55] as V3, winK11: [1.62, 0, -1.6] as V3, // row 11: turned to us at the window
  kariMid: [0.3, 0, -0.85] as V3, soleyMid: [-0.42, 0, -1.25] as V3, // row 12
  gardS: [-0.5, 0, -6.9] as V3, gardK: [0.5, 0, -6.7] as V3,        // rows 29, 30: in the garden (her lot's frame)
};

export function build(): Timeline {
  const ROWS: Row[] = [
    // 1: the hook, close: her hand pulls the red lopahúfa off; tiny sparks crackle between the wool and her hair
    { row: 1, scene: "herbergi", light: "evening", lamps: "lamp", crackle: true, hat: [0.55, 0.62] },
    // 2: green ribbons of the aurora ripple over the snow-covered roofs
    { row: 2, scene: "himinn", set: "thok", light: "aurora", aurora: [1, 1] },
    // 3: wide: Akureyri in snow, lights in its windows, the fjord dark; a frosty evening, before the aurora
    { row: 3, scene: "himinn", set: "breid", light: "night", sunAz: -118, sunEl: 22 },
    // 4: Sóley comes in in her parka, snow on her shoulders, tearing the hat off; Kári on the bed reading
    { row: 4, scene: "herbergi", light: "evening", hat: [0.75, 0.8] },
    // 5: her hair rises and stands out every way; she rolls her eyes up at it; Kári laughs
    { row: 5, scene: "herbergi", light: "evening" },
    // 6: her finger nears the door's metal handle: a snap, a little flash; she jerks her hand back
    { row: 6, scene: "herbergi", light: "evening", spark: 0.5, sunAz: 135, sunEl: 26 }, // (the lamp's key lands on the door: in the evening's shade its white reads lavender)
    // 7: she presses the switch: the room goes blue with moonlight
    { row: 7, scene: "herbergi", light: "night", lamps: "off", sunAz: 118 },
    // 8: close in the dark: her fingertip a centimetre from the handle
    { row: 8, scene: "herbergi", light: "night", lamps: "off", sunAz: -118 },
    // 9: a tiny blue spark lights the finger and the handle; a blue glow on her face
    { row: 9, scene: "herbergi", light: "night", lamps: "off", spark: 0.5, sunAz: -118 },
    // 10: through the window: the sky fills with green aurora over the town
    { row: 10, scene: "herbergi", light: "aurora", lamps: "off", aurora: [0.85, 1] },
    // 10: from outside: Sóley and Kári with their noses to the frosted pane, the green on their faces
    { row: 10, scene: "herbergi", set: "glugginn", light: "aurora", lamps: "off", aurora: [1, 1] },
    // 11: "are the northern lights sparks too?": she points at her finger, then out of the window
    { row: 11, scene: "herbergi", light: "aurora", lamps: "off", aurora: [1, 1], sunAz: 112 },
    // 12: Kári holds a mirror up as if sending the sun's beams
    { row: 12, scene: "herbergi", light: "aurora", lamps: "off", aurora: [1, 1], sunAz: 112 },
    // 29: the two out in the garden in parkas and hats; the aurora dances over them
    { row: 29, scene: "himinn", set: "gardur", light: "aurora", aurora: [1, 1] },
    // 30: she pulls her hat off: the hair rises again; she points up laughing
    { row: 30, scene: "himinn", set: "gardur", light: "aurora", aurora: [1, 1], hat: [0.7, 0.78], crackle: true },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  // ---- cameras: one framing per shot (room points in the room's frame, garden points in the lot's) ----
  const R = inRoom, L = (p: V3) => lot(p), S = SPOTS, h = HANDLE as unknown as V3;
  const C: ((f: number, a: number) => ReturnType<typeof zoom>)[] = [
    (f, a) => dolly(R([-0.42, 1.42, 1.55]), R([-0.62, 1.45, 0.2]), pushK(f, a, 0.003), { fov: 42 }),                     // 1: her head and the hat in her hand
    (f, a) => zoom(L([-1.5, 10, -9]), L([60, 52, -260]), 56, pushK(f, a, 0.0015)),                                       // 2: over the roofs below her lot, up at the aurora
    (f, a) => zoom([1450, 105, -820], [-300, 40, -60], 32, pushK(f, a, 0.0015)),                                        // 3: over the fjord: the town's lights up its slope, the church, the lights' streaks on the water
    (f, a) => dolly(R([-0.45, 1.3, 2.7]), R([-0.95, 0.95, -0.26]), pushK(f, a, 0.003), { fov: 50 }),                     // 4: Sóley just in, Kári on the bed behind her to the left
    (f, a) => dolly(R([0.25, 1.22, 2.05]), R([-0.55, 1.0, -0.7]), pushK(f, a, 0.003), { fov: 50 }),                      // 5: her hair up, Kári behind laughing
    (f, a) => dolly(R([-0.42, 1.2, 0.58]), R([-1.88, 1.08, 1.34]), pushK(f, a, 0.003), { fov: 50 }),                     // 6: her and the door, its handle beside her
    (f, a) => dolly(R([-0.45, 1.25, 0.95]), R([-2.0, 1.15, 1.6]), pushK(f, a, 0.003), { fov: 50 }),                      // 7: her at the switch
    (f, a) => dolly(R([h[0] + 0.3, h[1] + 0.08, h[2] + 0.38]), R([h[0] + 0.1, h[1] - 0.01, h[2] + 0.0]), pushK(f, a, 0.004), { fov: 48 }), // 8: the fingertip at the handle
    (f, a) => dolly(R([-0.55, 1.15, 2.95]), R([-1.76, 1.1, 1.2]), pushK(f, a, 0.003), { fov: 40 }),                      // 9: the spark, her face over it
    (f, a) => dolly(R([1.05, 1.0, -0.55]), R([1.35, 2.6, -4.5]), pushK(f, a, 0.002), { fov: 52 }),                       // 10: the sky through the window
    (f, a) => dolly(R([1.08, 1.45, -4.35]), R([1.06, 1.25, -1.7]), pushK(f, a, 0.003), { fov: 46 }),                     // 10: at the pane, outside
    (f, a) => dolly(R([0.95, 1.22, 1.1]), R([1.02, 1.3, -1.7]), pushK(f, a, 0.003), { fov: 46 }),                        // 11
    (f, a) => dolly(R([0.05, 1.15, 1.95]), R([0.0, 1.3, -1.2]), pushK(f, a, 0.003), { fov: 50 }),                        // 12
    (f, a) => dolly(L([0.0, 1.05, -3.6]), L([-0.1, 2.3, -14]), pushK(f, a, 0.002), { fov: 50 }),                         // 29
    (f, a) => dolly(L([-0.1, 1.05, -3.9]), L([-0.2, 2.0, -14]), pushK(f, a, 0.002), { fov: 48 }),                        // 30
  ];
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s, i) => [s.id, [{ f: s.a, s: (f: number) => C[i](f, s.a) }]]));
  // ---- lens: rooms a soft 6 (close-ups sharper on their subject); outdoors focused on the subject ----
  const look = (i: number) => (f: number) => C[i](f, SHOTS[i].a).look;
  const DOF: Dof[] = SHOTS.map((s, i) => {
    if (s.row === 8 || s.row === 9) return { f: s.a, cInf: 9, focus: () => R([h[0] + 0.03, h[1], h[2]]) };
    if (s.row === 1) return { f: s.a, cInf: 8, focus: () => R([S.hook[0], 1.45, S.hook[2]]) };
    if (s.set === "breid") return { f: s.a, cInf: 2, focus: () => [-195, 40, -60] };
    if (s.set === "thok") return { f: s.a, cInf: 5, focus: () => L([10, 0, -70]) };
    if (s.set === "gardur") return { f: s.a, cInf: 7, focus: () => L([0, 1.2, -7.4]) };
    if (s.set === "glugginn") return { f: s.a, cInf: 7, focus: () => R([1.1, 1.3, -1.72]) };
    if (s.row === 10) return { f: s.a, cInf: 5, focus: () => R([1.1, 1.5, -2.05]) };
    return { f: s.a, cInf: 6, focus: look(i) };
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
