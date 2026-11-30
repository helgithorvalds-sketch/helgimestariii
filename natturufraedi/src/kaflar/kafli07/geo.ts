// Kafli 7 (Hafið og lífríki þess: the puffling rescue in Vestmannaeyjar, and the food chain under it): the world's
// contract, pure (no three.js). Heimaey is the pilot's island today (kaflar/kafli01/heimaey.ts): where the night street
// is (the kids, Amma, the parked car with the puffling under it, the lamp it lands under, the fence with the cat), the
// street lamps along the town's streets and the quay's lights; the puffin slope on Heimaklettur's upper grass and its
// burrows; Höfðavík's beach on the south coast; Amma's living room (the shared set stofa, far off the island); the sea
// off the islands under water (its layers: the sunlit surface, the algae near it, the sandeels in mid-water, the sand
// bottom). Who looks how in each Skotlisti row, the shot definition, its sub-sets and its story state, and the keys.
// story.ts builds the timeline on top of it and re-exports it; cast and world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01, smooth, hh } from "../../shared/math";
import { LAND_Y, STREETS_X, STREETS_Z, type V3 } from "../kafli01/geo";
import { STOFA_SPOTS } from "../../shared/sets/stofa-geo";
export { clamp01, smooth, LAND_Y };
export type { V3 };

export const FPS = 30;
/** the seed every Kafli 7 set is built with */
export const SEED = 7;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

// ---------------- the night street (rows 1, 2, 8, 9, 10) ----------------
/** the street lamps (x, z): along every east-west street of the pilot's town every 32 m, on alternate sides (4.8 m off
 *  its middle, on its edge), clear of the north-south streets; and along the north-south streets in the blocks' middles,
 *  between the rows of houses. Each a 6 m pole with its lamp head over the street */
export const LAMPS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (const sz of STREETS_Z) for (let k = 0; k < 12; k++) out.push([-184 + 32 * k, sz + (k % 2 ? -4.8 : 4.8)]);
  for (const sx of STREETS_X) for (const [i, bz] of [25, 75, 125].entries()) out.push([sx + (i % 2 ? -4.8 : 4.8), bz]);
  return out;
})();
/** the lamp heads' height over the street, and how far each head reaches out over the street from its pole */
export const LAMP_H = 6.2, LAMP_ARM = 1.1;
/** the quay's floodlights (x, z) along the harbour, and the beacons' lamps on the breakwaters' heads (x, y, z, colour) */
export const QUAY_LIGHTS: [number, number][] = Array.from({ length: 14 }, (_, i) => [-310 + 40 * i, -37.5]);
export const BEACON_LAMPS: [number, number, number, string][] = [[300, 4.5 + 9.7, -142, "#ff5a4a"], [330, 4.5 + 9.7, -194, "#5ae07a"]];
/** the night street: the east-west street at z = 100 between the rows of houses (asphalt z 96..104), its lamps at
 *  x 8, 40, 72, 104; the kids (in reflective vests, with torches and boxes) and Amma under the lamp at x 40; the parked
 *  green car on the street's south edge past the lamp at x 72 and the puffling under it (row 2); where the puffling lands,
 *  under the lamp at x 72 (row 8); Sóley lifting it over the open box at her feet, Amma's torch on it, Kári's empty box
 *  (row 10); the garden fence in front of the yellow house and the cat on it, a car coming slowly down the street far
 *  off (row 9) */
export const GATA = (() => {
  const Y = LAND_Y, z = 100;
  return {
    street: { z, x0: -200, x1: 200 },
    soley: [40, Y, 99.4] as V3, kari: [41.2, Y, 100.5] as V3, amma: [38.5, Y, 100.7] as V3,
    /** the neighbours out with them (row 1): a father and his daughter, further down the street */
    pabbi: [33.4, Y, 101.4] as V3, stelpa: [32.2, Y, 99.7] as V3,
    car: { x: 92, z: 102.55, yaw: 0, body: "#4f6f5a" },
    pysja: [92.35, Y, 102.3] as V3,
    land: [71.3, Y, 103.2] as V3,
    pick: { soley: [44.3, Y, 101.2] as V3, box: [44.32, Y, 100.5] as V3, amma: [45.45, Y, 101.45] as V3, kari: [43.1, Y, 101.35] as V3 },
    box: [44.32, Y, 100.5] as V3,
    fence: { x0: 52.5, x1: 63.5, z: 106.4, h: 1.05 },
    cat: [60.2, Y + 1.05, 106.4] as V3,
    /** the far car (row 9): its road from x0 to x1 along the street (it comes slowly toward the lens) */
    farCar: { x0: 150, x1: 128, z: 98.2 },
  };
})();

// ---------------- the puffin slope on Heimaklettur (rows 5, 30) ----------------
/** the slope: Heimaklettur's upper grass south-east of its summit, ~27 degrees, falling south toward the cliff over the
 *  harbour (its middle `at`, 0.15 m over the pilot's own ground there, as the patch lies; it reaches `r` m either way);
 *  the burrows lie on it */
export const BREKKA = { at: [200, 116.77, -300] as V3, r: 20 };
/** the burrows (x, z offsets from BREKKA.at): a loose scatter across the slope, never closer than a metre; the first is
 *  the puffling's (row 5), near the patch's middle */
export const BURROWS: [number, number][] = (() => {
  const out: [number, number][] = [[0, 0]];
  for (let i = 0; out.length < 64 && i < 2000; i++) {
    const x = (hh(i, 71) - 0.5) * 32, z = (hh(i, 72) - 0.5) * 28;
    if (out.every(([a, b]) => Math.hypot(a - x, b - z) > 1.4)) out.push([x, z]);
  }
  return out;
})();
/** the burrows that still have a puffling in row 30 (the lean years: a few, most burrows empty) */
export const FULL_BURROWS = [18, 43];

// ---------------- Höfðavík (rows 33, 34) ----------------
/** Höfðavík's beach on the island's south coast (the pilot's coastline, here at its south bend under Helgafell): `at`
 *  on the coast, the beach running seaward (+z) and down into the water; where Sóley, Amma and Kári stand on the sand */
export const FJARA = (() => {
  const at: V3 = [222, 0, 655], on = (x: number, z: number): V3 => [at[0] + x, beachY(at[0] + x, at[2] + z), at[2] + z];
  return { at, soley: on(0.2, 10.5), amma: on(-1.6, 10.0), kari: on(1.7, 9.4), sea: add(at, [0, 0, 60]), on,
    /** row 34: the two on the sand, looking up after the puffling */
    soley34: on(-0.5, 9.7), kari34: on(0.9, 10.0) };
})();
/** the sand's height over the sea at d metres seaward of the coast (the beach's top 3.2 m up under the grass bank,
 *  under the water's edge 24 m out, on to 2 m down) */
export function sandY(d: number) { return 3.2 - 4.6 * clamp01(d / 34) ** 1.15 - 0.6 * clamp01((d - 34) / 30); }
/** how far (x, z) lies seaward of Höfðavík's stretch of the pilot's coastline (its segment from [300, 640] to
 *  [150, 670]: the same line the island's coastDist measures from there, tests/kafli07.world.test.ts) */
export function beachD(x: number, z: number) { return ((x - 300) * 30 + (z - 640) * 150) / Math.hypot(30, 150); }
/** the beach's height at (x, z) (its sand, without fjara.ts's fine ripples and swells: within ~0.2 m of it) */
export function beachY(x: number, z: number) { return sandY(beachD(x, z)); }

// ---------------- Amma's living room (rows 4, 12, 13, 22) ----------------
/** the shared set stofa, placed far off the island (where Kafli 1 placed it) */
export const STOFA: V3 = [0, 0, 4000];
const inStofa = (p: V3): V3 => add(STOFA, p);
/** who is where in the room: Amma in her armchair (knitting, row 4; the album, row 12); Sóley and Kári either side of
 *  the window, turned to it (row 4); Sóley sitting cross-legged on the floor by the box in the dark corner (row 13: her
 *  card's seat a hair over the floor); Kári in the middle of the room (row 22) */
export const ROOM = {
  amma: inStofa(STOFA_SPOTS.amma),
  winS: inStofa([0.5, 0, -1.95]), winK: inStofa([2.78, 0, -1.72]),
  floorS: inStofa([-2.58, -0.046, 1.75]), box: inStofa(STOFA_SPOTS.box),
  kari: inStofa([0.55, 0, 0.6]),
};

// ---------------- the sea under water (rows 15-19, 21, 23, 24) ----------------
/** the sea off the islands, far off the island: the surface at y = 0 (the set's frame), the algae in the sunlit layer
 *  just under it (between algae[0] and algae[1] m), the sandeel school in mid-water, the sand bottom; where the
 *  dead fish comes to rest on it (row 21) */
export const HAF = { at: [-4000, 0, 0] as V3, surface: 0, bottom: -15, algae: [-6.5, -0.8] as [number, number], school: -8.5, fish: [0.6, -14.75, -1.2] as V3 };

// ---------------- who looks how ----------------
export type Faces = {
  soley?: Expr; kari?: Expr; amma?: Expr;
  /** the kids (and the grown-ups out with them) in reflective vests */
  vests?: boolean;
  /** torches in the kids' hands (row 1), in Amma's (row 10) */
  torch?: boolean;
  /** cardboard boxes in the kids' hands */
  boxes?: boolean;
  /** the neighbours out with them (row 1) */
  others?: boolean;
  /** Sóley picks the puffling up with both hands (row 10) */
  pick?: boolean;
  /** Amma knitting in her armchair (row 4); paging an old photo album (row 12) */
  knit?: boolean; album?: boolean;
  /** Sóley and Kári at the window, looking out at the lights (row 4) */
  window?: boolean;
  /** Sóley sitting on the floor by the closed box, whispering (row 13) */
  sitFloor?: boolean;
  /** Kári holding his nose (row 22) */
  nose?: boolean;
  /** Sóley holding the puffling up in both hands, its wings free, to throw it gently up over the sea (row 33) */
  release?: boolean;
};
/** who is on stage and how they look for Skotlisti row `row`, k = 0..1 through the shot (Task 7.2 times the changes) */
export const FACES = (row: number, _k: number): Faces => {
  switch (row) {
    case 1: return { soley: "grin", kari: "grin", amma: "smile", vests: true, torch: true, boxes: true, others: true };        // spennt
    case 4: return { amma: "smile_closed", soley: "smile", kari: "smile", knit: true, window: true };                          // hlý; forvitin
    case 10: return { soley: "smile", amma: "relief", kari: "smile", vests: true, torch: true, pick: true, boxes: true };      // blíð; stolt
    case 12: return { amma: "neutral", album: true };                                                                          // alvarleg
    case 13: return { soley: "whistle", sitFloor: true };                                                                      // forvitin, hvíslar
    case 22: return { kari: "pained", nose: true };                                                                            // ojbara
    case 33: return { soley: "relief_open", amma: "smile", kari: "smile", release: true };                                     // glöð
    case 34: return { soley: "laugh", kari: "smile" };                                                                         // hlær; brosir
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "nott" | "stofa" | "idag" | "haf" | "bord";
/** a scene's sub-sets: the night street, the aerial at dusk, over the dark sea (nott); the puffin slope, Höfðavík (idag) */
export type SubSet = "gata" | "loft" | "sjor" | "brekka" | "fjara";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-07.md) this shot stages */
  row?: number;
  /** the word the shot cuts on (story.build) */
  anchor?: { word: string; nth: number; lead: number };
  set?: SubSet;
  /** the puffling's flight over the shot (0 in the burrow or on the ground .. 1 flown on), as [from, to] */
  fly?: [number, number];
  /** the algae's glow and their number (row 16: they multiply) over the shot, 0..1 */
  bloom?: [number, number];
  /** the dead fish sinking to the bottom (row 21), 0 high in the water .. 1 resting */
  sink?: [number, number];
  /** the decomposers gathering round the fish (row 23), 0..1 */
  rot?: [number, number];
  /** the fish dissolving into glittering particles carried up to the surface (row 24), 0..1 */
  dissolve?: [number, number];
  /** the lit windows' and lamps' glow (dusk: coming on), 0..1; default 1 at night, 0 by day */
  lights?: [number, number];
  /** the key light scaled down (a dark corner of the room, row 13), 0..1 */
  dim?: number;
};
/** where a shot is: its sub-set, or its scene (the room, the sea) */
export type Where = SubSet | "stofa" | "haf";
export const whereOf = (s: Pick<ShotDef, "scene" | "set">): Where => (s.set ?? (s.scene === "stofa" ? "stofa" : "haf"));
/** each place's light: the street under its lamps, the aerial and the slope at dusk (the daylight pack's rokkur), the dark
 *  sea by the moon (the pilot's night), Amma's room by its lamps (the series' room evening), Höfðavík by day, under
 *  the sea */
export const LIGHT_OF: Record<Where, Light> = { gata: "gotuljos", loft: "rokkur", sjor: "night", brekka: "rokkur", fjara: "clearday", stofa: "evening", haf: "underwater" };

/** the default key per place, from beside or behind the lens's shoulder (|az| 100-130): outdoors on the ground el
 *  22-32 (lens-facing faces lit), the aerial low (el 16) to model Heimaklettur and the town, the street lamps and the
 *  sea's surface high overhead. A shot's own sunAz / sunEl override it */
export const KEYS: Record<Where, { az: number; el: number }> = {
  gata: { az: 112, el: 50 }, loft: { az: -118, el: 16 }, sjor: { az: 120, el: 38 }, brekka: { az: 116, el: 24 },
  fjara: { az: -116, el: 28 }, stofa: { az: 108, el: 32 }, haf: { az: 120, el: 64 },
};
export const keyOf = (s: ShotDef) => {
  const k = KEYS[whereOf(s)];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};

/** story state of shot s at frame f */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const lerp = (r?: [number, number], d = 0) => (r ? r[0] + (r[1] - r[0]) * k : d);
  const night = s.light === "gotuljos" || s.light === "night" || s.light === "evening";
  return {
    k, fly: lerp(s.fly), bloom: lerp(s.bloom), sink: smooth(lerp(s.sink)), rot: lerp(s.rot), dissolve: lerp(s.dissolve),
    lights: lerp(s.lights, night ? 1 : s.light === "rokkur" ? 0.6 : 0),
  };
};
