// Timeline of Kafli 2 (Skeiðarárhlaup 1996): the Skotlisti (handrit/kafli-02.md) as shots timed to the narration's word
// onsets (words.json), the world's ramps and the faces on their words, story beats, white flashes, and the cameras in
// the shared camera grammar (shared/camera.ts: hard cuts on the word, smootherstep glides, every hold creeps in, kicks
// on impacts, rolls on drama), each 3D shot with its own lens key (the daylight pack: depth of field on every outdoor
// shot, a tilt-shift on the aerials over the flat sand, which take a low key). Nothing here is typed in as a frame
// number: build(words) derives every boundary, beat, ramp and camera key from a word (shared/timeline.ts:
// frameOf(wordAt(words, word, nth)) - lead), so a re-timed narration re-times the film. 3D shots render the
// Skeiðarársandur world; "bord" shots are flat explainer boards (Overlays.tsx, boards/) with no 3D layer.
// The world's contract (geography, the flood, the bridge, the cliff, the yard, ShotDef, stateOf) lives in geo.ts and is
// re-exported from here.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { at, cameras, dolly, pushK, rolled, zoom, type Key, type Shot } from "../../shared/camera";
import { anchors, lookups, shotsOf, type Beat, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, stateOf, V3, carOf, FLAKE, SKAFL, SNEID, LOG, BOTN, OUTLET, SNOUT, HOUSE } from "./geo";
export * from "./geo";
export { TAIL } from "../../shared/timeline";

type Row = Omit<ShotDef, "id" | "a" | "b"> & { at?: [string, number] };
export type Timeline = ChapterTimeline<ShotDef>;

/** the whole timeline from a word list (seconds): shots, beats, ramps, flashes, cameras, lens, kicks */
export function build(W: Word[]): Timeline {
  const { A, beat, TOTAL } = anchors(W);
  const BEATS: Record<string, Beat> = {
    tear: beat("hrifsaði"), melt: beat("brætt"), holds: beat("heldur"), burst: beat("brýst"), hverfur: beat("hverfur"),
    frost: beat("vatn", 3), swell: beat("út"), krakk: beat("brýtur", 1), grjotid: beat("grjótið"), missir: beat("missir"),
    lee: beat("hægir", 1), skafl: beat("skafl"), bruna: beat("brúna"), berast: beat("berast"),
  };
  const B = (k: string) => BEATS[k].f;

  // ---- the Skotlisti, row by row (one shot each); the hook (rows 1-2) shows the flood and the bridge going, then the
  // story runs from 1996's aerial; a shot's ramp runs its world change over the words that speak it ----
  const ROWS: Row[] = [
    { row: 1, scene: "hlaup", light: "clearday", flood: [1, 1] },
    { row: 2, at: ["og", 0], scene: "hlaup", set: "bru", light: "clearday", flood: [1, 1], bridge: [0, 0.72], ramp: [B("tear"), A("skeiðarársandur", 0, 2)] },
    { row: 3, at: ["skeiðarársandur", 0], scene: "jokull", light: "clearday", sunEl: 16 },
    { row: 4, at: ["eldgos", 0], scene: "jokull", set: "sneid", light: "clearday", melt: [0, 0.3], ramp: [B("melt"), A("í", 0, 2)] },
    { row: 5, at: ["í", 0], scene: "jokull", set: "sneid", light: "clearday", melt: [0.3, 0.8] },
    { row: 6, at: ["en", 0], scene: "jokull", set: "sneid", light: "clearday", melt: [0.8, 1], crack: [0, 1], ramp: [B("holds"), A("það", 0, 2)] },
    { row: 7, at: ["það", 0], scene: "hlaup", light: "clearday", flood: [1, 1], wall: [0, 0.9], ramp: [B("burst"), A("þegar", 0, 2)] },
    { row: 8, at: ["þegar", 0], scene: "bord", light: "day" },
    { row: 9, at: ["það", 1], scene: "bord", light: "day" },
    { row: 10, at: ["ísjakar", 0], scene: "hlaup", light: "clearday", flood: [1, 1], bump: B("berast") },
    { row: 11, at: ["brúin", 0], scene: "hlaup", set: "bru", light: "clearday", flood: [1, 1], bridge: [0.18, 1], ramp: [A("brúin", 0, 2), B("hverfur") + 8] },
    { row: 12, at: ["bíddu", 0], scene: "bill", inside: true, light: "cabin" },
    { row: 13, at: ["málið", 0], scene: "bord", light: "day" },
    { row: 14, at: ["ef", 0], scene: "bord", light: "day" },
    { row: 15, at: ["getur", 0], scene: "bord", light: "day" },
    { row: 16, at: ["þegar", 1], scene: "bord", light: "day" },
    { row: 17, at: ["en", 1], scene: "bill", inside: true, light: "cabin", carX: -3600, swap: B("grjotid") },
    { row: 18, at: ["úr", 0], scene: "berg", light: "clearday", sunAz: 120, frost: [0.05, 1], ice: [0, 1], ramp: [B("frost"), B("swell") + 8] },
    { row: 19, at: ["og", 4], scene: "berg", light: "clearday", sunAz: 120, frost: [1, 1], ice: [1, 1], spall: B("krakk") },
    { row: 20, at: ["hvað", 0], scene: "hlaup", light: "clearday", flood: [1, 1], slow: [0, 0.85], sunEl: 16 },
    { row: 21, at: ["það", 7], scene: "hlaup", set: "botn", light: "clearday" },
    { row: 22, at: ["grjótið", 1], scene: "bord", light: "day" },
    { row: 23, at: ["þetta", 0], scene: "skafl", light: "overcast", drift: [0.12, 0.2], wind: 1 },
    { row: 24, at: ["en", 2], scene: "skafl", light: "overcast", drift: [0.2, 0.95], wind: 0.55, ramp: [B("lee"), B("skafl") + 6] },
    { row: 25, at: ["vindurinn", 1], scene: "bord", light: "day" },
    { row: 26, at: ["og", 8], scene: "sandur", light: "clearday" },
    { row: 27, at: ["hann", 1], scene: "sandur", set: "log", light: "clearday" },
    { row: 28, at: ["þannig", 0], scene: "bill", inside: true, light: "cabin", carX: -45, swap: B("bruna") },
    { row: 29, at: ["en", 3], scene: "sandur", light: "clearday", sunEl: 16 },
  ];
  const SHOTS: ShotDef[] = shotsOf(ROWS, A, TOTAL);
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;

  /** crossfades (frames) at a change of time and place: 1996's flood into today's car, the road into the cut under it */
  const XFADE: Record<number, number> = { [sh(12).id]: 10, [sh(27).id]: 12 };
  /** white flashes: the hook's payoff (the bridge torn away) and the water bursting out */
  const FLASHES = [B("tear"), B("burst")];
  /** impact kicks (frame, gain) */
  const KICKS: [number, number][] = [[B("tear"), 1.4], [B("holds"), 0.8], [B("burst"), 1.8], [B("berast"), 0.5], [B("hverfur"), 0.6], [B("krakk"), 1.0], [B("missir"), 0.7]];

  // ---- cameras ----
  const car = (row: number) => (f: number): V3 => carOf(sh(row), f);
  // 1: the hook, wide: 330 m out over the flood's east bank, 32 m up: the white snout across the top third, the arch's
  // mouth and its breakers across the middle, the brown torrent with its bergs pouring at the lens below
  const C1 = (f: number) => zoom([OUTLET.x + 100, 32, SNOUT.z + 330], [OUTLET.x - 4, 7, SNOUT.z + 40], 34, pushK(f, 0, 0.0016));
  // 2: the steel bridge from the downstream bank, 3-4 m over the water: the truss runs from the right foreground into
  // the frame, the flood fills the lower half, the glacier behind it (not Lómagnúpur); on "hrifsaði" a roll and a push
  const s2 = sh(2);
  const C2 = (f: number) => zoom([62, 13, 58], [-10, 4.5, -2], 34, pushK(f, s2.a, 0.0018));
  const C2b = (f: number) => zoom([62, 13, 58], [-6, 4, 2], 34, pushK(f, B("tear"), 0.0035, 0.009, 24), { roll: -0.07 });
  // 3: Skeiðarársandur from the air (1996): the road a line across the black sand with its bridges, the glacier above
  const C3 = (f: number) => zoom([-260, 520, 1250], [60, 0, -260], 40, pushK(f, sh(3).a, 0.0011));
  // 4-6: the cut under the ice: the whole column (chamber, vent, ice, the cauldron's steam), then the lake under the
  // shelf, then the shelf lifting and cracking (the bed never more than a third of the frame)
  const C4 = (f: number) => zoom(at(SNEID, [-30, 62, 300]), at(SNEID, [-30, 32, 0]), 44, pushK(f, sh(4).a, 0.0018));
  const C5 = (f: number) => zoom(at(SNEID, [26, 14, 165]), at(SNEID, [26, 10, 0]), 40, pushK(f, sh(5).a, 0.0022));
  const C6 = (f: number) => zoom(at(SNEID, [180, 70, 330]), at(SNEID, [45, 38, -10]), 44, pushK(f, sh(6).a, 0.0025, 0.007, 26), { roll: 0.04 });
  // 7: the burst: low and close on the arch, the lip's blocks breaking and falling in the upper half
  const C7 = (f: number) => zoom([OUTLET.x + 62, 26, SNOUT.z + 175], [OUTLET.x, 13, SNOUT.z], 36, pushK(f, sh(7).a, 0.002, 0.008, 20), { roll: -0.05 });
  // 10: at the water, 4.5 m up, 290 m below the outlet, among the lodged bergs (the near one 22 m off filling the left,
  // one 45 m off on the right, one between them 110 m up), pitched about 6 degrees down: the bergs across the middle,
  // the arch and its breakers over them, the brown torrent running at the lens; they roll and lurch in the surge on
  // "berast"
  const C10 = (f: number) => zoom([34, 7.8, SNOUT.z + 287], [37, -3, SNOUT.z + 187], 40, pushK(f, sh(10).a, 0.0022));
  // 11: down the bridge from the west bank, long lens: its standing spans either side, the middle ones torn off and gone
  const s11 = sh(11);
  const C11 = (f: number) => zoom([-125, 12, 22], [-10, 3.5, 0], 24, pushK(f, s11.a, 0.0018));
  const C11b = rolled((f: number) => zoom([-125, 12, 22], [-6, 2.5, 3], 24, pushK(f, B("hverfur"), 0.002)), 0.05);
  // 12: today, in the cabin: Kári (screen left) pours from his bottle into his palm, doubting; Sóley beside him
  const C12 = (f: number) => { const c = car(12)(f); return dolly([c[0] + 1.3, c[1] + 1.24, c[2] + 0.18], [c[0] - 1.24, c[1] + 0.98, c[2] + 0.16], pushK(f, sh(12).a, 0.0025), { fov: 44 }); };
  // 17: from the front passenger seat at her eye level, three-quarter on Sóley at her window: Lómagnúpur's cliffs and
  // green talus fill the window behind her (the car staged under the mesa, at carX -3600), her face whole through the
  // push-in, she wonders
  const C17 = (f: number) => { const c = car(17)(f); return dolly([c[0], c[1] + 1.12, c[2] + 0.5], [c[0] - 1.35, c[1] + 1.12, c[2] - 0.68], pushK(f, sh(17).a, 0.0022), { fov: 46 }); };
  // 18-19: the cliff three-quarter from the left, the key from behind the lens's right shoulder: the crack, its water
  // freezing and the rime; then wider, the flake breaking off and its pieces hopping down the talus
  const C18 = (f: number) => dolly(at(FLAKE.c, [-6.2, 0.3, 9.6]), at(FLAKE.c, [0.6, 0.9, 0]), pushK(f, sh(18).a, 0.0028), { fov: 40 });
  const C19 = (f: number) => dolly(at(FLAKE.c, [-5, -8.5, 15]), at(FLAKE.c, [0.3, -2.7, 2.3]), pushK(f, sh(19).a, 0.002), { fov: 42 });
  const C19b = (f: number) => dolly(at(FLAKE.c, [-5, -8.5, 15]), at(FLAKE.c, [0.5, -4.0, 2.6]), pushK(f, B("krakk"), 0.003, 0.008, 20), { fov: 47, roll: 0.04 });
  // 20: a low oblique over the flood's fan as it spreads and slows on the flat sand, its lobed edge in the lower middle
  const C20 = (f: number) => zoom([560, 58, 1180], [270, 0, 800], 40, pushK(f, sh(20).a, 0.0016));
  // 21: close on the cut through the slow channel: the load sinking onto the bed, the channel and the arch beyond
  const C21 = (f: number) => zoom(at(BOTN.at, [5, 4.4, 11.5]), at(BOTN.at, [0, 1.7, -1.5]), 38, pushK(f, sh(21).a, 0.003, 0.008, 18));
  // 23: winter, low on the windward side: the kóf streaming across the yard to the red house
  const C23 = (f: number) => zoom(at(SKAFL, [-15, 0.9, 19]), at(SKAFL, [1.5, 2.6, 0]), 40, pushK(f, sh(23).a, 0.002));
  // 24: the lee from downwind, low (1.4 m): the drift's lee face turned to the lens as a blue-grey bank under its inked
  // crest, the red gable rising out of it and buried to about half its boards by the end; the wind calmer
  const C24 = (f: number) => zoom(at(SKAFL, [27, 1.4, 5]), at(SKAFL, [9, 2.2, -1]), 38, pushK(f, sh(24).a, 0.002));
  // 26: today: a low three-quarter chase close on the car crossing the wide black sand, the glacier white far off
  const C26 = (f: number) => { const c = car(26)(f); return zoom(at(c, [-13, 4.5, 9.5]), at(c, [7, 1.2, -6]), 36, pushK(f, sh(26).a, 0.0015)); };
  // 27: down through the road: from over the pit's rim, sinking into it, three-quarter onto the cut face under the road
  const s27 = sh(27);
  const C27a = (f: number) => zoom([LOG.x + 7, 11, -22], [LOG.x - 4, -1, 0], 42, pushK(f, s27.a, 0.001));
  const C27 = (f: number) => zoom([LOG.x + 8, 0.6, -17], [LOG.x - 7, -5, 0], 42, pushK(f, s27.a + 30, 0.0018));
  // 28: on Kári at his window, the new bridge's rail and the river going by below; it dawns on him
  const C28 = (f: number) => { const c = car(28)(f); return dolly([c[0] - 0.35, c[1] + 1.26, c[2] - 0.7], [c[0] - 1.3, c[1] + 1.0, c[2] + 0.55], pushK(f, sh(28).a, 0.0025), { fov: 42 }); };
  // 29: from the air: the road a thin line over the sand the rivers braid across, the glacier above; ends on "á"
  const C29 = (f: number) => zoom([300, 520, 1500], [-80, 0, -300], 40, pushK(f, sh(29).a, 0.001));

  const one = (row: number, s: (f: number) => Shot): [number, Key[]] => [sh(row).id, [{ f: sh(row).a, s }]];
  const CAMS: Record<number, Key[]> = Object.fromEntries([
    one(1, C1),
    [s2.id, [{ f: s2.a, s: C2 }, { f: B("tear"), dur: 14, s: C2b }]],
    one(3, C3), one(4, C4), one(5, C5), one(6, C6), one(7, C7), one(10, C10),
    [s11.id, [{ f: s11.a, s: C11 }, { f: B("hverfur"), dur: 16, s: C11b }]],
    one(12, C12), one(17, C17), one(18, C18),
    [sh(19).id, [{ f: sh(19).a, s: C19 }, { f: B("krakk"), dur: 14, s: C19b }]],
    one(20, C20), one(21, C21), one(23, C23), one(24, C24), one(26, C26),
    [s27.id, [{ f: s27.a, s: C27a }, { f: s27.a + 30, dur: 30, s: C27 }]],
    one(28, C28), one(29, C29),
  ]);

  // ---- lens: every outdoor shot on its subject (daylightDof: cInf 6-10, the aerials a tilt-shift of 6), the cabin's
  // close-ups on the speaker's head ----
  const look = (s: (f: number) => Shot) => (f: number) => s(f).look as V3;
  const head = (row: number, dz: number) => (f: number): V3 => at(car(row)(f), [-1.24, 1.12, dz]);
  const DOF: Dof[] = [
    daylightDof(sh(1).a, () => [OUTLET.x, 8, SNOUT.z + 10], "ground", 6),     // the arch and the torrent bursting out
    daylightDof(s2.a, () => [0, 5.5, 0], "ground", 6),                         // the truss's breaking middle
    daylightDof(sh(3).a, look(C3), "aerial"),
    daylightDof(sh(4).a, look(C4), "ground", 6),                               // the cut under the ice (a section: sharp)
    daylightDof(sh(5).a, look(C5), "ground", 6),
    daylightDof(sh(6).a, look(C6), "ground", 6),
    daylightDof(sh(7).a, look(C7), "ground", 7),                               // the arch and the lip over it
    daylightDof(sh(10).a, () => [34, 5, SNOUT.z + 265], "ground", 6),          // the near berg's edge in mid-flood
    daylightDof(s11.a, () => [-30, 5, 0], "ground", 6),                          // the bridge (the massif behind it kept firmer)
    { f: sh(12).a, cInf: 9, focus: head(12, 0.37) },                           // Kári
    { f: sh(17).a, cInf: 5, focus: head(17, -0.37) },                          // Sóley (the mesa in her window legible)
    daylightDof(sh(18).a, () => FLAKE.c, "ground", 8),                         // the crack round the flake
    daylightDof(sh(19).a, () => at(FLAKE.c, [0.5, -1.6, 1.8]), "ground", 7),   // the flake and the talus it hops down
    daylightDof(sh(20).a, look(C20), "aerial"),
    daylightDof(sh(21).a, look(C21), "ground", 7),                             // the cut through the slow channel
    daylightDof(sh(23).a, () => at(SKAFL, [0, 1.8, HOUSE.d / 2]), "ground", 7), // the house through the kóf
    daylightDof(sh(24).a, look(C24), "ground", 7),                             // the drift in the lee
    daylightDof(sh(26).a, (f) => at(car(26)(f), [0, 1, 0]), "ground", 8),     // the car
    daylightDof(s27.a, look(C27), "ground", 6),                                // the cut face under the road
    { f: sh(28).a, cInf: 9, focus: head(28, 0.37) },                           // Kári
    daylightDof(sh(29).a, look(C29), "aerial"),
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
