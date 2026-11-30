// Timeline of Kafli 3 (Okjökull 2019), the world sampler (Recipe W): a 20-frame shot per row of the Skotlisti
// (handrit/kafli-03.md) whose world elements differ, in its light: on Ok the hikers in the fog (1), the summit with
// Langjökull far off (3), the ceremony (4), the ice cap before (7) and its last patches (9), the melting edge (29);
// the plaque on its stone (5, 6, 31); Sóley's room (12, 16, 21, 22 thermal, 28). Task 3.2 replaces this with the real
// timeline from the narration's words (shared/timeline.ts), keeping the world's contract (geo.ts, re-exported here).
// Cameras use the shared grammar (shared/camera.ts): every hold creeps in. Ok and its plaque are in the daylight pack
// (Task 0.3: the warm day, the mist on the slope, depth of field on every outdoor shot, a low key on the aerials).
import { cameras, dolly, pushK, zoom, type Key } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, stateOf, V3, STONE, PLAQUE, EDGE, HERB_AT, hikePath, ICE, okHeight } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;

const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
/** a point in Sóley's room (the shared set's frame) in the world */
const R = (l: V3): V3 => add(HERB_AT, l);
/** a point on the plaque: u across (-1..1), v down its face (0 top .. 1 bottom), d m out in front of it */
const onPlaque = (u: number, v: number, d: number): V3 => {
  const [nx, , nz] = PLAQUE.n, rx = nz, rz = -nx; // the face's right, seen from in front
  return [PLAQUE.at[0] + rx * u * PLAQUE.w / 2 + nx * d, PLAQUE.at[1] + PLAQUE.h * (0.5 - v), PLAQUE.at[2] + rz * u * PLAQUE.w / 2 + nz * d];
};

export function build(): Timeline {
  // the aerials over Ok's flat shield (3, 7, 9) take a low key (el 16), so its gullies and brow model
  const ROWS: Row[] = [
    // 1: a line of people in dark coats walks up the grey rubble slope in the fog
    { row: 1, scene: "ok", light: "mist", mist: 1 },
    // 3: wide over Ok's top: the crater and its lake, the stone with its ring of people, Langjökull white far off
    { row: 3, scene: "ok", light: "warmday", sunEl: 16, crowd: true },
    // 4: about a hundred people in a ring round the big stone; two kids carry the copper plaque to it
    { row: 4, scene: "ok", light: "warmday", walk: [0.55, 0.66], crowd: true },
    // 4, later: at the stone, the plaque turned to its face and pressed onto it, their hands on its edges
    { row: 4, scene: "ok", light: "warmday", walk: [1, 1], press: [0.45, 0.62], crowd: true },
    // 7: Ok before: a thick white ice cap on its top; arrows show the ice creeping out under its own weight
    { row: 7, scene: "ok", light: "warmday", ice: [1, 1], arrows: [1, 1], sunEl: 16 },
    // 8: the ice thins fast (time-lapse): mid-way, its margin pulled back, the arrows fading
    { row: 8, scene: "ok", light: "warmday", ice: [0.45, 0.35], arrows: [0.6, 0.4], sunEl: 16 },
    // 9: a few grey patches of ice left on the rubble
    { row: 9, scene: "ok", light: "warmday", ice: [0.07, 0.065], sunEl: 16 },
    // 29: a melting edge of ice; water drips off it and runs away
    { row: 29, scene: "ok", set: "jadar", light: "warmday" },
    // 5: over the stone and its plaque: behind it only grey rubble where the ice lay
    { row: 5, scene: "skjoldur", light: "warmday" },
    // 6: close on the plaque: its bottom line, 415 ppm, lights up
    { row: 6, scene: "skjoldur", light: "warmday", lit: [0.3, 1] },
    // 31: the last sentence's words light up one by one
    { row: 31, scene: "skjoldur", light: "warmday", words: [3, 4.6] },
    // 12: today: Sóley on her bed with her tablet and the plaque's photo
    { row: 12, scene: "herbergi", light: "evening" },
    // 16: Kári points up at the ceiling, sure of himself
    { row: 16, scene: "herbergi", light: "evening" },
    // 21: Sóley crawls under her thick duvet and pokes her head out
    { row: 21, scene: "herbergi", light: "evening" },
    // 22: the thermal camera: she glows under the duvet, the heat leaking out slowly
    { row: 22, scene: "herbergi", light: "evening", thermal: true },
    // 28: wrapped in her duvet, sweating, while Kári piles on more and more
    { row: 28, scene: "herbergi", light: "evening", duvets: [3, 4] },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!, press = SHOTS.find((s) => s.row === 4 && s.press)!;
  /** a shot's camera in C: its row's, or (row 4 at the press) 40 */
  const camOf = (s: ShotDef) => (s.press ? 40 : s.row!);

  // ---- cameras ----
  const S = STONE.at, th = 2.42, left: V3 = [Math.sin(th), 0, -Math.cos(th)], n = PLAQUE.n;
  /** a point h m above Ok's ground at (x, z) */
  const eye = (x: number, z: number, h: number): V3 => [x, okHeight(x, z) + h, z];
  const hk = hikePath(276.5), hk2 = hikePath(255);
  const C: Record<number, (f: number) => ReturnType<typeof zoom>> = {
    // 1: low on the slope just above the leader, looking down the line: they climb toward us out of the mist, the
    //    near ones' heads against it, the far ones fading where the slope falls away into it
    1: (f) => zoom(eye(hk[0] + left[0] * 1.0, hk[2] + left[2] * 1.0, 1.05), add(hk2, [0, 1.7, 0]), 38, pushK(f, sh(1).a, 0.002), { roll: 0.06 }),
    // 3: high from the south-west over the top: the crater and its lake, the stone and its ring, Langjökull beyond
    3: (f) => zoom([-640, 330, 640], [170, -40, -230], 40, pushK(f, sh(3).a, 0.0015)),
    // 4: inside the ring, north-west of the stone, up on a rock: the stone big at the left, the two kids coming at us
    //    with the plaque between them, the ring's far side behind them
    4: (f) => zoom(eye(S[0] - 2.9, S[2] - 1.9, 3.3), add(S, [2.0, 0.55, 2.15]), 38, pushK(f, sh(4).a, 0.002)),
    // 7 / 9: from the air, far to the south-west: the cap (or its patches) on the top, the dark flanks under it
    7: (f) => zoom([ICE.cx - 2300, 1250, ICE.cz + 2600], [ICE.cx + 60, -30, ICE.cz - 80], 46, pushK(f, sh(7).a, 0.0015)),
    8: (f) => zoom([ICE.cx - 2300, 1250, ICE.cz + 2600], [ICE.cx + 60, -30, ICE.cz - 80], 46, pushK(f, sh(8).a, 0.0015)),
    9: (f) => zoom([ICE.cx - 2300, 1250, ICE.cz + 2600], [ICE.cx + 60, -30, ICE.cz - 80], 46, pushK(f, sh(9).a, 0.0015)),
    // 4 at the press: south-east of the stone's face, the kids either side pressing the plaque onto it
    40: (f) => dolly(add(PLAQUE.at, [n[0] * 3.4 + 0.7, 0.45, n[2] * 3.4]), add(PLAQUE.at, [n[0] * 0.3, -0.15, n[2] * 0.3]), pushK(f, press.a, 0.003), { fov: 42 }),
    // 29: low and close on the lip: the drips off it, the trickle running toward us
    29: (f) => dolly(add(EDGE, [0.5, 0.78, 1.95]), add(EDGE, [-0.1, 0.22, 0.3]), pushK(f, sh(29).a, 0.003), { fov: 42 }),
    // 5: risen over the stone: its top and the plaque low in the frame, the bare rubble beyond where the ice lay
    5: (f) => zoom(onPlaque(0, -1.4, 1.6), [S[0] - n[0] * 30, S[1] - 4, S[2] - n[2] * 30], 50, pushK(f, sh(5).a, 0.002)),
    // 6: close on the plaque's foot: the date and 415 ppm
    6: (f) => dolly(onPlaque(0, 0.84, 0.62), onPlaque(0, 0.86, 0), pushK(f, sh(6).a, 0.003), { fov: 40 }),
    // 31: close on the last sentence
    31: (f) => dolly(onPlaque(0, 0.69, 0.8), onPlaque(0, 0.7, 0), pushK(f, sh(31).a, 0.002), { fov: 40 }),
    // 12: from the room's front: Sóley on her bed's edge left of middle, the bedside lamp and its warm pool right of her
    12: (f) => dolly(R([-0.2, 1.0, 0.7]), R([-0.36, 0.86, -1.5]), pushK(f, sh(12).a, 0.003), { fov: 44 }), // (the lamp and its pool on the wall right of her)
    // 16: low in the room, looking up at Kári: the ceiling and its lamp over him, the dusk window behind
    16: (f) => dolly(R([0.02, 0.55, 0.95]), R([0.3, 1.38, -0.45]), pushK(f, sh(16).a, 0.003), { fov: 50 }),
    // 21 / 22: Sóley in her duvet, her head poking out
    21: (f) => dolly(R([-0.55, 1.2, 0.2]), R([-1.0, 0.92, -1.5]), pushK(f, sh(21).a, 0.003), { fov: 40 }),
    22: (f) => dolly(R([-0.55, 1.2, 0.2]), R([-1.0, 0.92, -1.5]), pushK(f, sh(22).a, 0.003), { fov: 40 }),
    // 28: back in the room: the pile of duvets on the bed, Kári by it with another bundle
    28: (f) => dolly(R([-0.38, 1.2, 1.5]), R([-0.28, 0.88, -1.2]), pushK(f, sh(28).a, 0.003), { fov: 46 }), // (Kári and both ends of his bundle in frame)
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: C[camOf(s)] }]]));
  // ---- lens: every shot (the daylight pack outdoors: simplify with depth of field, not fog; aerials a tilt-shift) ----
  const look = (row: number) => (f: number) => C[row](f).look;
  const DOF: Dof[] = [
    daylightDof(sh(1).a, () => add(hk, [0, 1.3, 0]), "ground", 7),          // the leader and the line behind him
    daylightDof(sh(3).a, look(3), "aerial"),
    daylightDof(sh(4).a, () => add(S, [2.0, 1.0, 2.2])),                     // the kids and the plaque
    daylightDof(press.a, () => PLAQUE.at),                                     // the plaque between their hands
    daylightDof(sh(7).a, look(7), "aerial"),
    daylightDof(sh(8).a, look(8), "aerial"),
    daylightDof(sh(9).a, look(9), "aerial"),
    daylightDof(sh(29).a, () => add(EDGE, [-0.1, 0.34, 0.05]), "ground", 7), // the lip
    daylightDof(sh(5).a, () => onPlaque(0, 0.2, 0)),                         // the stone and its plaque
    daylightDof(sh(6).a, () => onPlaque(0, 0.86, 0), "ground", 7),
    daylightDof(sh(31).a, () => onPlaque(0, 0.7, 0), "ground", 7),
    { f: sh(12).a, cInf: 7, focus: () => R([-0.58, 1.0, -1.3]) },
    { f: sh(16).a, cInf: 6, focus: () => R([0.32, 1.3, -0.42]) },
    { f: sh(21).a, cInf: 7, focus: () => R([-1.02, 0.95, -1.52]) },
    { f: sh(28).a, cInf: 5, focus: () => R([-0.6, 0.95, -1.3]) },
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
