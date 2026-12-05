// Timeline of Kafli 3 (Okjökull 2019): the Skotlisti (handrit/kafli-03.md) as shots timed to the narration's word onsets
// (words.json), the world's ramps and the faces on their words, story beats, white flashes, and the cameras in the
// shared camera grammar (shared/camera.ts: hard cuts on the word, smootherstep glides, every hold creeps in, kicks on
// impacts), each 3D shot with its own lens key (the daylight pack: depth of field on every outdoor shot, a tilt-shift on
// the aerials over Ok's flat shield, which take a low key). Nothing here is typed in as a frame number: build(words)
// derives every boundary, beat, ramp and camera key from a word (shared/timeline.ts: frameOf(wordAt(words, word, nth))
// - lead), so a re-timed narration re-times the film. 3D shots render Ok, its plaque, the melting edge and Sóley's
// room; "bord" shots are flat explainer boards (Overlays.tsx, boards/) with no 3D layer. The world's contract (Ok, the
// ice cap, the ceremony, the plaque, the room's faces, ShotDef, stateOf) lives in geo.ts and is re-exported from here.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { at, cameras, dolly, pushK, zoom, type Key, type Shot } from "../../shared/camera";
import { anchors, lookups, shotsOf, type Beat, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, stateOf, V3, STONE, PLAQUE, EDGE, HERB_AT, hikePath, ICE, CRATER, okHeight, HIKE, FPS } from "./geo";
export * from "./geo";
export { TAIL } from "../../shared/timeline";

type Row = Omit<ShotDef, "id" | "a" | "b"> & { at?: [string, number] };
export type Timeline = ChapterTimeline<ShotDef>;

/** a point in Sóley's room (the shared set's frame) in the world */
const R = (l: V3): V3 => at(HERB_AT, l);
/** a point on the plaque: u across (-1 left .. 1 right, seen from in front), v down its face (0 top .. 1 bottom), d m out
 *  in front of it */
export const onPlaque = (u: number, v: number, d: number): V3 => {
  const [nx, , nz] = PLAQUE.n, rx = nz, rz = -nx; // the face's right, seen from in front
  return [PLAQUE.at[0] + rx * u * PLAQUE.w / 2 + nx * d, PLAQUE.at[1] + PLAQUE.h * (0.5 - v), PLAQUE.at[2] + rz * u * PLAQUE.w / 2 + nz * d];
};
/** a point h m above Ok's ground at (x, z) */
const eye = (x: number, z: number, h: number): V3 => [x, okHeight(x, z) + h, z];

/** the whole timeline from a word list (seconds): shots, beats, ramps, flashes, cameras, lens, kicks */
export function build(W: Word[]): Timeline {
  const { A, beat, TOTAL } = anchors(W);
  const BEATS: Record<string, Beat> = {
    jokul: beat("jökul"), agust: beat("ágúst"), skjold: beat("skjöld"), fjogur: beat("fjögur"), fimmtan: beat("fimmtán"),
    skridur: beat("skríður"), okjokull: beat("okjökull"), ekki: beat("ekki"), talan: beat("talan"), saengin: beat("sængin"),
    heldur: beat("heldur"), frysti: beat("frystikista"), frost: beat("frost"), thykka: beat("þykka"), bradna: beat("bráðna"),
    adeins: beat("aðeins"), eitthvad: beat("eitthvað"),
  };
  const B = (k: string) => BEATS[k].f;
  // the last sentence's words, each lit on its spoken word (row 31)
  const LAST: [string, number][] = [["aðeins", 0], ["þú", 1], ["veist", 0], ["hvort", 0], ["við", 1], ["gerðum", 0], ["eitthvað", 0]];

  // ---- the Skotlisti, row by row (one shot each); a ramp runs its world change over the words that speak it ----
  const ROWS: Row[] = [
    // the hook: the line of hikers in the fog; the camera rises over the top: rubble and a few snow patches, no glacier
    { row: 1, scene: "ok", light: "mist", mist: 1 },
    { row: 2, at: ["fyrir", 0], scene: "ok", light: "warmday", ice: [0.07, 0.07] },
    // 2019: the summit from the air, Langjökull far off; the ceremony: the ring, the two kids pressing the plaque on
    { row: 3, at: ["fjallið", 0], scene: "ok", light: "warmday", sunEl: 16, crowd: true, ice: [0.07, 0.07] },
    { row: 4, at: ["krakkar", 0], scene: "ok", light: "warmday", crowd: true, walk: [0.72, 1], press: [0, 1],
      ramps: { walk: [A("krakkar", 0, 2), B("skjold")], press: [B("skjold"), B("skjold") + 10] } },
    // the stone with the bare rubble behind it; its plaque, the ppm line lit on its number
    { row: 5, at: ["þar", 0], scene: "skjoldur", light: "warmday" },
    { row: 6, at: ["neðst", 0], scene: "skjoldur", light: "warmday", lit: [0, 1], ramps: { lit: [B("fjogur"), B("fimmtan")] } },
    // before: the thick cap creeping; it thins (time-lapse) and the arrows go; a few grey patches are left
    { row: 7, at: ["jökull", 0], scene: "ok", light: "warmday", sunEl: 16, ice: [1, 1], arrows: [1, 1] },
    { row: 8, at: ["en", 0], scene: "ok", light: "warmday", sunEl: 16, ice: [1, 0.12], arrows: [1, 0],
      ramps: { ice: [B("okjokull"), A("hann", 0, 8)], arrows: [B("okjokull"), A("þunnur", 0, 2)] } },
    { row: 9, at: ["hann", 0], scene: "ok", light: "warmday", sunEl: 16, ice: [0.075, 0.065] },
    // the map: Ok goes grey, then every glacier fades
    { row: 10, at: ["en", 1], scene: "bord", light: "day" },
    { row: 11, at: ["talið", 0], scene: "bord", light: "day" },
    // today: Sóley and the plaque's photo; "hvað þýðir talan?" (forvitin on "talan")
    { row: 12, at: ["bíddu", 0], scene: "herbergi", light: "evening", swap: B("talan") },
    // the molecules, the counter back to 280 and on past 415
    { row: 13, at: ["af", 0], scene: "bord", light: "day" },
    { row: 14, at: ["áður", 0], scene: "bord", light: "day" },
    { row: 15, at: ["þeim", 0], scene: "bord", light: "day" },
    // Kári: the ozone hole?
    { row: 16, at: ["er", 3], scene: "herbergi", light: "evening" },
    // the ozone layer; the greenhouse: sunlight in, heat out, held and sent back
    { row: 17, at: ["nei", 0], scene: "bord", light: "day" },
    { row: 18, at: ["málið", 0], scene: "bord", light: "day" },
    { row: 19, at: ["sólin", 0], scene: "bord", light: "day" },
    { row: 20, at: ["en", 3], scene: "bord", light: "day" },
    // the duvet: Sóley under it; the thermal camera
    { row: 21, at: ["þær", 1], scene: "herbergi", light: "evening", burrow: [1, 0], ramps: { burrow: [A("þær", 1, 2), A("þær", 1, 2) + 14] } },
    { row: 22, at: ["sængin", 1], scene: "herbergi", light: "evening", thermal: true },
    // the likeness; the duvet pulled off (the pause); the freezer; -18
    { row: 23, at: ["jörðin", 1], scene: "bord", light: "day" },
    { row: 24, at: ["hvað", 1], scene: "bord", light: "day" },
    { row: 25, at: ["hún", 1], scene: "bord", light: "day" },
    { row: 26, at: ["átján", 0], scene: "bord", light: "day" },
    // the duvet is good; but Kári piles them on ("of þykka": the next one, and his laugh)
    { row: 27, at: ["sængin", 3], scene: "herbergi", light: "evening" },
    { row: 28, at: ["en", 4], scene: "herbergi", light: "evening", duvets: [3, 4], ramps: { duvets: [B("thykka"), B("thykka") + 1] }, swap: B("thykka") },
    // the melting edge; the plaque's last sentence, lit word by word
    { row: 29, at: ["og", 9], scene: "ok", set: "jadar", light: "warmday" },
    { row: 30, at: ["síðasta", 0], scene: "skjoldur", light: "warmday" },
    { row: 31, at: ["aðeins", 0], scene: "skjoldur", light: "warmday", wordsAt: LAST.map(([w, n]) => A(w, n, 2)) },
  ];
  const SHOTS: ShotDef[] = shotsOf(ROWS, A, TOTAL);
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;

  /** crossfades (frames): 2019's plaque into the cap as it was; the thaw into its last patches; Sóley into the thermal
   *  view; the edge's water into the plaque */
  const XFADE: Record<number, number> = { [sh(7).id]: 12, [sh(9).id]: 12, [sh(22).id]: 10, [sh(30).id]: 12 };
  /** white flash: the Earth freezing over (row 25) */
  const FLASHES = [B("frysti")];
  /** impact kicks (frame, gain): the slam on "jökul", the plaque pressed on, the extra duvet landing */
  const KICKS: [number, number][] = [[B("jokul"), 0.8], [B("skjold"), 0.5], [B("thykka"), 0.6]];

  // ---- cameras ----
  const S = STONE.at, n = PLAQUE.n, th = HIKE.th, left: V3 = [Math.sin(th), 0, -Math.cos(th)];
  // 1: in the fog, eye-high 2.5 m to the left of the path 7 m above the leader, looking down at the path 4 m below him:
  //    he climbs toward us right of centre, about 28 % of the frame's height and in focus, and the line runs back from
  //    him on a diagonal up-left into the mist (the hikers' cards are front views, so the lens is up-slope of them; a
  //    9:16 frame is only ~23 degrees wide, so the lens aims near the leader)
  //    (the lens pans with him: it aims at the path 3.5 m below wherever he is)
  const s1 = sh(1), lead = HIKE.s0 + HIKE.speed * 1.3, c1 = hikePath(lead + 7), l1 = (f: number) => hikePath(HIKE.s0 + HIKE.speed * (f / FPS) - 3.5);
  const C1 = (f: number) => zoom(eye(c1[0] + left[0] * 2.5, c1[2] + left[2] * 2.5, 1.5), at(l1(f), [0, 1.0, 0]), 40, pushK(f, s1.a, 0.0018));
  // 2: on the crown's south-west edge, low over the rubble toward a hollow with a snow patch, rising and tilting down:
  //    the top bare, a few grey snow patches, no glacier
  const s2 = sh(2);
  const C2a = (f: number) => zoom(eye(-480, 130, 2.5), eye(-330, -40, 1.5), 44, pushK(f, s2.a, 0.001));
  const C2b = (f: number) => zoom(eye(-490, 145, 55), eye(-370, 5, 0), 44, pushK(f, s2.a, 0.001)); // (Langjökull a band of <= 8 %)
  // 3: 230 m over the crown's south-west edge, looking north-east down into the crater and its lake (mid-frame), the
  //    land and Langjökull beyond
  const s3 = sh(3);
  const C3 = (f: number) => zoom(eye(-230, 260, 230), eye(CRATER.x + 150, CRATER.z - 190, 0), 40, pushK(f, s3.a, 0.0012));
  // 4: a high three-quarter from outside the ring on the kids' side, south-east of the stone: the kids carry the
  //    plaque in and press it onto the stone's face; the ring an arc behind them
  const s4 = sh(4), d4: V3 = [0.62, 0, 0.79];
  const C4 = (f: number) => zoom(at(S, [d4[0] * 7.6, 3.6, d4[2] * 7.6]), at(PLAQUE.at, [n[0] * 0.5, 0.55, n[2] * 0.5]), 36, pushK(f, s4.a, 0.0025));
  // 5: the crane: low on the plaque's face, rising over the stone's top: behind it only grey rubble where the ice lay
  const s5 = sh(5);
  // (the plaque's text stays above the caption band: C5a looks a little under its middle; C5b pulls back and up, 6 m
  // off and over the stone, to end on the lone stone on a bare grey plain to the horizon, sky above: look round 2)
  const C5a = (f: number) => dolly(onPlaque(0, 0.52, 1.3), onPlaque(0, 0.52, 0), pushK(f, s5.a, 0.002), { fov: 46 });
  const C5b = (f: number) => dolly(onPlaque(0, -2.9, 6.0), [S[0] - n[0] * 40, S[1] - 6, S[2] - n[2] * 40], 1, { fov: 48 });
  // 6: the plaque's foot, its whole width in frame: the ppm line lights in the middle third
  const s6 = sh(6);
  const C6 = (f: number) => dolly(onPlaque(0, 0.8, 0.62), onPlaque(0, 0.86, 0), pushK(f, s6.a, 0.0018), { fov: 46 });
  // 7-8: from the air, 4.2 km south-west and 2.7 km up, aimed 39 degrees down (so Langjökull is above the frame, not
  //      cut by it): the thick cap a little above the middle on Ok's dark flanks, then the thaw in place (one creeping
  //      camera across the cut)
  const s7 = sh(7);
  const C7 = (f: number) => zoom([ICE.cx - 2960, 2720, ICE.cz + 2960], [ICE.cx + 40, -690, ICE.cz - 40], 52, pushK(f, s7.a, 0.0009));
  // 9: closer and lower: the last grey patches on the crown, the crater's lake
  const s9 = sh(9);
  const C9 = (f: number) => zoom([ICE.cx - 900, 560, ICE.cz + 900], [ICE.cx + 40, -60, ICE.cz - 60], 40, pushK(f, s9.a, 0.0012));
  // 12: Sóley on her bed's edge with her tablet, the lamp's warm pool in the right third
  const s12 = sh(12);
  const C12 = (f: number) => dolly(R([0.05, 1.0, 0.75]), R([-0.52, 0.9, -1.4]), pushK(f, s12.a, 0.0025), { fov: 40 });
  // 16: low, up at Kári pointing at the ceiling lamp
  const s16 = sh(16);
  const C16 = (f: number) => dolly(R([0.0, 0.42, 1.15]), R([0.3, 1.42, -0.45]), pushK(f, s16.a, 0.0025), { fov: 54 });
  // 21-22: Sóley's head out of the duvet, close; the thermal view the same framing, pushing on
  const s21 = sh(21);
  const C21 = (f: number) => dolly(R([-0.6, 1.2, 0.05]), R([-1.0, 0.98, -1.5]), pushK(f, s21.a, 0.0022), { fov: 40 });
  // 27: snug in the duvet: a little wider, from the lamp's side
  const s27 = sh(27);
  const C27 = (f: number) => dolly(R([-0.25, 1.15, 0.1]), R([-1.02, 0.95, -1.52]), pushK(f, s27.a, 0.0025), { fov: 44 });
  // 28: both of them: Sóley in her pile, Kári in the right third with the next one
  const s28 = sh(28);
  const C28 = (f: number) => dolly(R([-0.5, 1.25, 2.55]), R([-0.42, 0.9, -1.2]), pushK(f, s28.a, 0.0025), { fov: 50 });
  // 29: low past the trickle's end, 6 m from the lip (0.7 m over the ground there, which rises 1.2 m from the lip),
  //     looking back up it to the dripping lip in the upper third: the water an S from the bottom edge up to the lip
  const s29 = sh(29), c29x = EDGE[0] + 0.9, c29z = EDGE[2] + 6.0;
  const C29 = (f: number) => dolly([c29x, okHeight(c29x, c29z) + 0.7, c29z], at(EDGE, [0.3, -0.05, 1.4]), pushK(f, s29.a, 0.003), { fov: 34 });
  // 30: down the plaque from its title to the last sentence
  const s30 = sh(30);
  // (from the whole plaque, title at the top, down and in to the last sentence; the caption band always on the blank
  //  under its 415 ppm line or below the plaque)
  const C30a = (f: number) => dolly(onPlaque(0, 0.56, 1.2), onPlaque(0, 0.56, 0), 1, { fov: 40 });
  const C30b = (f: number) => dolly(onPlaque(0, 0.7, 0.95), onPlaque(0, 0.7, 0), pushK(f, s30.a + 40, 0.002), { fov: 40 });
  // 31: the last sentence, pushing in; it ends centred on "eitthvað"
  const s31 = sh(31);
  const C31 = (f: number) => dolly(onPlaque(0, 0.7, 0.85), onPlaque(0, 0.7, 0), pushK(f, s31.a, 0.002), { fov: 40 });
  // (the end frame: the whole lit last sentence, "eitthvað." in it, no word cut; the caption on the blank under 415 ppm)
  const C31b = (f: number) => dolly(onPlaque(0, 0.69, 0.75), onPlaque(0, 0.69, 0), 1, { fov: 40 });

  const one = (s: ShotDef, c: (f: number) => Shot): [number, Key[]] => [s.id, [{ f: s.a, s: c }]];
  const CAMS: Record<number, Key[]> = Object.fromEntries([
    one(s1, C1),
    [s2.id, [{ f: s2.a, s: C2a }, { f: s2.a + 3, dur: 22, s: C2b }]],
    one(s3, C3), one(s4, C4),
    [s5.id, [{ f: s5.a, s: C5a }, { f: s5.a + 3, dur: 36, s: C5b }]],
    one(s6, C6), one(s7, C7), one(sh(8), C7), one(s9, C9),
    one(s12, C12), one(s16, C16), one(s21, C21), one(sh(22), C21), one(s27, C27), one(s28, C28), one(s29, C29),
    [s30.id, [{ f: s30.a, s: C30a }, { f: s30.a + 4, dur: 44, s: C30b }]],
    [s31.id, [{ f: s31.a, s: C31 }, { f: B("eitthvad") - 34, dur: 40, s: C31b }]],
  ]);

  // ---- lens: every outdoor shot on its subject (daylightDof: cInf 6-10, the aerials a tilt-shift of about 6), the
  // room's close-ups on the face ----
  const look = (c: (f: number) => Shot) => (f: number) => c(f).look as V3;
  const DOF: Dof[] = [
    daylightDof(s1.a, () => at(hikePath(lead), [0, 1.3, 0]), "ground", 7),                                // the leader
    daylightDof(s2.a, () => eye(-430, 75, 0), "ground", 7),                                                  // the near rubble once risen (look round 1)
    daylightDof(s3.a, () => eye(CRATER.x - 120, CRATER.z + 110, 0), "aerial", 5.5),                           // the crater's rim
    daylightDof(s4.a, () => PLAQUE.at, "ground", 7),                                                          // the plaque between their hands
    daylightDof(s5.a, () => onPlaque(0, 0.3, 0), "ground", 7),                                                // the stone and its plaque
    daylightDof(s6.a, () => onPlaque(0, 0.86, 0), "ground", 7),
    daylightDof(s7.a, look(C7), "aerial", 6),
    daylightDof(sh(8).a, look(C7), "aerial", 6),
    daylightDof(s9.a, look(C9), "aerial", 6),
    { f: s12.a, cInf: 7, focus: () => R([-0.58, 1.0, -1.3]) },                                                // Sóley
    { f: s16.a, cInf: 6, focus: () => R([0.32, 1.3, -0.42]) },                                                // Kári
    { f: s21.a, cInf: 7, focus: () => R([-1.02, 0.95, -1.52]) },                                              // her face
    { f: sh(22).a, cInf: 6, focus: () => R([-1.02, 0.95, -1.52]) },
    { f: s27.a, cInf: 7, focus: () => R([-1.02, 0.95, -1.52]) },
    { f: s28.a, cInf: 5, focus: () => R([-0.6, 0.95, -1.3]) },
    daylightDof(s29.a, () => at(EDGE, [0.05, 0.3, 0.0]), "ground", 10),                                     // the lip and its drips (near pebbles soft)
    daylightDof(s30.a, look(C30b), "ground", 7),
    daylightDof(s31.a, () => onPlaque(0.2, 0.7, 0), "ground", 7),
  ];
  return { SHOTS, TOTAL, XFADE, FLASHES, BEATS, CAMS, DOF, KICKS };
}

// ---------------- the film, from the recorded narration ----------------
export const TL = build(words as Word[]);
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord";
/** story state of shot `id` at frame f */
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
