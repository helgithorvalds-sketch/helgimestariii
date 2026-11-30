// Kafli 6 (Efnin í kringum okkur): the world's contract, pure (no three.js). Where each set stands; Hellisheiði (the
// mossy lava heath, its gentle hummocks, the gravel pads of the injection well HN-02 and the monitoring well HN-04 a few
// tens of metres from it, Hellisheiðarvirkjun some 750 m north-east with its cooling towers' fan stacks,
// Skarðsmýrarfjall and Hengill behind it, the steam pipes on their supports along their gravel tracks, today's domed
// well houses); the small crane over the monitoring well and the long pump it hauls up; the cut under the injection
// well (rock strata over a porous basalt whose pores fill with white crystals); who looks how in each row; and the shot
// definition with its story state. story.ts builds the timeline on it and re-exports it; the sets, cast and world read
// the world from here. The plant is pulled in from its real ~3 km to ~750 m so it and its steam read from the wells
// (a stylisation, like Kafli 3's Langjökull pulled in).
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01, smooth, sm, hh, vnoise } from "../../shared/math";
export { clamp01, smooth };

export const FPS = 30;
export type V3 = [number, number, number];
/** the seed every Kafli 6 set is built with */
export const SEED = 6;

// ---------------- where the sets stand ----------------
/** Hellisheiði's frame is the world's (x east, z south, y up, m; the injection well's pad at the origin); Kári's
 *  kitchen (the shared eldhus) and the cut under the injection well stand far off on their own */
export const ELDHUS_AT: V3 = [6400, 0, 30000], SNEID_AT: V3 = [-30000, 0, 0];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const gauss = (x: number, z: number, cx: number, cz: number, rx: number, rz = rx) => Math.exp(-(((x - cx) / rx) ** 2) - ((z - cz) / rz) ** 2);

// ---------------- the heath ----------------
/** a ridged noise in 0..1 (sharp crests where vnoise crosses 0): lava pressure ridges, gullies */
const ridged = (x: number, z: number, s: number) => 1 - Math.abs(vnoise(x, z, s));
/** the land without its flattened pads and tracks: the heath rising gently to the north-east, broad lava swells and
 *  low pressure ridges under the moss (non-periodic vnoise), Skarðsmýrarfjall's long steep-sided, flat-topped ridge
 *  north of the plant, Hengill's gullied massif beyond it, Húsmúli to the north-west; open lava to the south and west */
export const landLow = (x: number, z: number, seed = SEED) => {
  let h = 0.006 * (x - z) * sm(-400, 3000, x - z) + 4 * vnoise(x + seed * 70, z, 1 / 260) + 9 * vnoise(x, z - seed * 90, 1 / 1400);
  h += 2.6 * ridged(x - seed * 40, z, 1 / 110) ** 3 + 1.2 * ridged(x, z + seed * 30, 1 / 45) ** 4;      // lava swells and ridges
  // Hengill: a steep massif (a rounded cone, its ridge running north-east), gullied by ridged noise
  const u = (x - 3700) * 0.8 + (z + 4300) * 0.6, v = -(x - 3700) * 0.6 + (z + 4300) * 0.8, rh = Math.hypot(u / 2300, v / 1500);
  const cone = smooth(1 - rh) ** 1.15;
  h += cone * (580 + 40 * vnoise(x, z, 1 / 900) - 70 * ridged(x + 900, z, 1 / 520) * sm(0.05, 0.5, cone));
  const sk = Math.min(1, 1.7 * gauss(x, z, 1500, -2350, 1650, 680)) ** 1.6;                                  // Skarðsmýrarfjall
  h += sk * (300 + 25 * vnoise(x, z, 1 / 500) - 40 * ridged(x, z - 500, 1 / 380) * sm(0.2, 0.8, sk) * (1 - sm(0.92, 1, sk)));
  h += 190 * gauss(x, z, -700, -1900, 650) ** 1.3 * (0.85 + 0.15 * vnoise(x, z, 1 / 300));                       // Húsmúli
  return h;
};
/** the hummocks: lava blocks under the moss (a few decimetres, a few metres across) */
const hummocks = (x: number, z: number, seed = SEED) => 0.28 * vnoise(x + seed * 13, z, 1 / 5) + 0.42 * vnoise(x, z + seed * 7, 1 / 19);
/** the gravel pads (radius, m) round the wells */
export const PAD = { r: 11 };
const padsAt: [number, number][] = [[0, 0], [62, 30]];
/** the steam pipes' paths ([x, z] points): from production wells out on the field to the plant; P1 passes the wells */
const PIPE_PTS: [number, number][][] = [
  [[-470, -420], [-300, -190], [-80, -84], [140, -150], [330, -300], [462, -412]],
  [[1560, 340], [1280, 60], [980, -260], [690, -446]],
  [[260, -1460], [420, -1050], [536, -650]],
];
/** the distance (m) from (x, z) to a polyline */
const toPath = (x: number, z: number, P: [number, number][]) => {
  let d = Infinity;
  for (let i = 1; i < P.length; i++) {
    const [ax, az] = P[i - 1], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, t = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return d;
};
/** the plant's site (its middle, the radius levelled for it) */
const PLANT_XZ: [number, number] = [560, -500], PLANT_R = 230;
/** how much of a pipe's gravel track is at (x, z) (1 on it .. 0 off it), and of a well's pad */
export const trackK = (x: number, z: number) => { let d = Infinity; for (const P of PIPE_PTS) d = Math.min(d, toPath(x, z, P)); return 1 - sm(3.5, 9, d); };
export const padK = (x: number, z: number) => { let k = 0; for (const [px, pz] of padsAt) k = Math.max(k, 1 - sm(PAD.r - 1, PAD.r + 5, Math.hypot(x - px, z - pz))); return k; };
/** the levelled heights of the pads and the plant's site, per seed (computed once) */
const LEVELS = new Map<number, { pads: number[]; plant: number }>();
const levels = (seed: number) => {
  let l = LEVELS.get(seed);
  if (!l) { l = { pads: padsAt.map(([px, pz]) => landLow(px, pz, seed)), plant: landLow(...PLANT_XZ, seed) }; LEVELS.set(seed, l); }
  return l;
};
/** the heath's ground at (x, z): the land with its hummocks, levelled on the pads, along the pipes' gravel tracks and
 *  under the plant */
export const heathH = (x: number, z: number, seed = SEED) => {
  const low = landLow(x, z, seed), L = levels(seed);
  let h = low + hummocks(x, z, seed) * (1 - trackK(x, z));
  padsAt.forEach(([px, pz], i) => { const k = sm(PAD.r - 1, PAD.r + 5, Math.hypot(x - px, z - pz)); h = L.pads[i] * (1 - k) + h * k; });
  const kp = sm(PLANT_R, PLANT_R + 120, Math.hypot(x - PLANT_XZ[0], z - PLANT_XZ[1]));
  return L.plant * (1 - kp) + h * kp;
};
const onLand = (x: number, z: number): V3 => [x, heathH(x, z), z];
/** the injection well HN-02 (2012; today under a dome) and the monitoring well HN-04 */
export const BORHOLA = onLand(0, 0), MAELIHOLA = onLand(62, 30);
/** Hengill's top (seen behind the plant from the wells) */
export const HENGILL = onLand(3700, -4300);
/** the farthest land the heath draws (m) */
export const HEATH_R = 30000;

// ---------------- the power plant (heidi.ts builds it) ----------------
/** the plant's frame: its middle on the levelled site, turned so its long front faces the wells (local +z toward
 *  them, local +x along the front) */
const PYAW = Math.atan2(-PLANT_XZ[0], -PLANT_XZ[1]);
export const plantPt = (lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(PYAW), s = Math.sin(PYAW), y0 = heathH(...PLANT_XZ);
  return [PLANT_XZ[0] + lx * c + lz * s, y0 + ly, PLANT_XZ[1] - lx * s + lz * c];
};
/** the plant's parts in its frame (m): the power house and its taller turbine hall, the office wing, the row of
 *  cooling towers behind with a fan stack on each cell, the separator station, the two silencers */
export const PLANT_PARTS = {
  house: { x0: -72, x1: 48, z0: -20, z1: 20, h: 22 }, hall: { x0: -72, x1: -14, z0: -22, z1: 16, h: 31 },
  office: { x0: 48, x1: 96, z0: -2, z1: 22, h: 9 },
  towers: { x0: -84, x1: 92, z0: -78, z1: -56, h: 13, cells: 8, stackR: 6.4, stackH: 6 },
  separators: { x: 118, z: -26, r: 3, h: 16, n: 4 }, silencers: { x: 132, z: 34, r: 5, h: 22, n: 2 },
};
const T = PLANT_PARTS.towers, cellW = (T.x1 - T.x0) / T.cells;
export const PLANT = {
  at: plantPt(0, 0, 0), yaw: PYAW, r: PLANT_R,
  /** where the steam leaves the plant: the fan stacks' mouths and the silencers' tops */
  stacks: [
    ...Array.from({ length: T.cells }, (_, i) => plantPt(T.x0 + cellW * (i + 0.5), T.h + T.stackH, (T.z0 + T.z1) / 2)),
    ...Array.from({ length: PLANT_PARTS.silencers.n }, (_, i) => plantPt(PLANT_PARTS.silencers.x + 14 * i, PLANT_PARTS.silencers.h, PLANT_PARTS.silencers.z)),
  ],
};

// ---------------- the steam pipes ----------------
/** a pipe's path, its cumulative lengths */
export type Pipe = { pts: [number, number][]; cum: number[] };
const pipeOf = (pts: [number, number][]): Pipe => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum };
};
export const PIPES: Pipe[] = PIPE_PTS.map(pipeOf);
export const pipeLength = (P: Pipe) => P.cum[P.cum.length - 1];
/** the pipe's axis over its track (m above the ground), and its radius */
export const PIPE_LIFT = 1.1, PIPE_R = 0.45;
/** an expansion loop (an arch rising 4.5 m over ~18 m) every LOOP m along a pipe */
const LOOP = 230;
export const loopLift = (s: number) => { const q = ((s + LOOP / 2) % LOOP) - LOOP / 2; return 4.5 * smooth(1 - Math.abs(q) / 9); };
/** the point a share k (0..1) along a pipe: on its supports over the track, up over its expansion loops */
export const pipeAt = (P: Pipe, k: number): V3 => {
  const L = pipeLength(P) * clamp01(k);
  let i = 1; while (i < P.cum.length - 1 && P.cum[i] < L) i++;
  const t = (L - P.cum[i - 1]) / Math.max(1e-9, P.cum[i] - P.cum[i - 1]), [x0, z0] = P.pts[i - 1], [x1, z1] = P.pts[i];
  const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
  return [x, heathH(x, z) + PIPE_LIFT + (L > 30 && L < pipeLength(P) - 30 ? loopLift(L) : 0), z];
};

// ---------------- the wells (holur.ts) ----------------
/** today's domed well houses (r: the dome's radius, m): the 2012 injection well's among them */
export const DOMES: { at: V3; r: number }[] = [
  { at: BORHOLA, r: 3.6 }, { at: onLand(-74, 44), r: 3.1 }, { at: onLand(118, -46), r: 3.4 }, { at: onLand(34, 104), r: 3.0 }, { at: onLand(-190, -40), r: 3.2 },
];
/** the near lava round the wells and the domes: low moss-capped lava hummocks (w across, d deep, h tall, turned yaw),
 *  a band of them from just off each pad (or dome) out to ~45 m, never on a pad, a track or a dome */
export const HUMMOCKS: { x: number; z: number; w: number; d: number; h: number; yaw: number }[] = (() => {
  const out: { x: number; z: number; w: number; d: number; h: number; yaw: number }[] = [];
  const anchors: [number, number][] = [[BORHOLA[0], BORHOLA[2]], [MAELIHOLA[0], MAELIHOLA[2]], ...DOMES.filter((d) => d.at !== BORHOLA).map((d) => [d.at[0], d.at[2]] as [number, number])];
  anchors.forEach(([ax, az], ai) => {
    for (let k = 0, n = 0; n < 22 && k < 400; k++) {
      const q = ai * 1000 + k, r = 7 + 38 * hh(q, 81), a = 6.283 * hh(q, 82), x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r;
      const h = 0.4 + 0.8 * hh(q, 83) ** 1.3, w = h * (1.8 + 1.6 * hh(q, 84)), d = w * (0.6 + 0.35 * hh(q, 85));
      if (padK(x, z) > 0 || trackK(x, z) > 0 || DOMES.some((m) => Math.hypot(x - m.at[0], z - m.at[2]) < m.r + 2.5 + w / 2)) continue;
      if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 0.55 * (o.w + w))) continue;
      out.push({ x, z, w, d, h, yaw: 6.283 * hh(q, 86) }); n++;
    }
  });
  return out;
})();
/** the monitoring well's steel casing top (y) */
export const CASING_TOP = MAELIHOLA[1] + 0.75;
/** the small crane (a truck crane parked on the pad): the truck's middle on the ground, its boom's foot and its tip
 *  right over the well */
export const CRANE = {
  base: add(MAELIHOLA, [-5.6, 0, 1.2]), yaw: Math.atan2(5.6, -1.2),
  foot: add(MAELIHOLA, [-3.4, 2.3, 0.75]), tip: add(MAELIHOLA, [0, 7.8, 0]),
};
/** the long submersible pump (m) */
export const PUMP = { len: 1.8, r: 0.12 };
/** the pump at haul h (0 down the well .. 1 hauled clear, hanging in the crane, its foot about chest high): its top
 *  and bottom (y) */
export const pumpAt = (h: number) => { const top = CASING_TOP - 0.5 + 2.9 * clamp01(h); return { top, bottom: top - PUMP.len }; };
/** the control box on its post by the monitoring well: its front's middle (the gauge and the red lamp on it) */
export const BOX = { at: add(MAELIHOLA, [2.4, 0, -1.6]), h: 1.45 };

// ---------------- the cut under the injection well (sneid.ts; its own frame at SNEID_AT) ----------------
/** the cut's face (z = 0) from the surface down: its width and depth, where the porous basalt starts (y), and the
 *  borehole's x */
export const SNEID = { w: 46, depth: 120, poreTop: -64, bore: 0, boreR: 0.45 };
/** a pore's rim radius at angle a (radians, in the face's plane): its mean radius r on a slight ellipse turned its own
 *  way and lumped by three hashed harmonics, so no pore is a perfect circle (a button) */
export const poreR = (p: { i: number; r: number }, a: number) => {
  const e = 0.1 + 0.1 * hh(p.i, 45), rot = 6.283 * hh(p.i, 46);
  let k = 1 + e * Math.cos(2 * (a - rot));
  for (let h = 3; h <= 5; h++) k += 0.05 * Math.sin(h * a + 6.283 * hh(p.i, 44 + h));
  return p.r * k;
};
/** the points round a pore's rim (the face's hole and the cup share them, so their edge is one line for the ink) */
export const RIM_N = 40;
export const poreRim = (p: { i: number; x: number; y: number; r: number }): [number, number][] =>
  Array.from({ length: RIM_N }, (_, j) => { const a = (2 * Math.PI * j) / RIM_N, r = poreR(p, a); return [p.x + r * Math.cos(a), p.y + r * Math.sin(a)]; });
const rimMax = (p: { i: number; r: number }) => { let m = 0; for (let j = 0; j < RIM_N; j++) m = Math.max(m, poreR(p, (2 * Math.PI * j) / RIM_N)); return m; };
/** the pores cut into the face where the lens comes close (x, y and mean radius r in m; deterministic, their rims
 *  never touching) */
export const PORES: { i: number; x: number; y: number; r: number }[] = (() => {
  const out: { i: number; x: number; y: number; r: number; m: number }[] = [];
  for (let k = 0; out.length < 230 && k < 8000; k++) {
    const x = -13 + 26 * hh(k, 41), y = -104 + 38 * hh(k, 42), r = 0.34 + 1.0 * hh(k, 43) ** 1.6, m = rimMax({ i: out.length, r });
    if (Math.abs(x - SNEID.bore) < SNEID.boreR + m + 0.5) continue; // clear of the borehole
    if (out.some((p) => Math.hypot(p.x - x, p.y - y) < p.m + m + 0.22)) continue;
    out.push({ i: out.length, x, y, r, m });
  }
  return out.map(({ i, x, y, r }) => ({ i, x, y, r }));
})();
/** the crystals' reach into pore p at growth k (0..1): none at 0, each pore starting a little later than the last,
 *  never filling it to its rim */
export const crystalR = (p: { i: number; r: number }, k: number) => {
  const d = 0.35 * hh(p.i, 44), g = clamp01((k - d) / (1 - d));
  return g <= 0 ? 0 : 0.86 * p.r * g ** 0.75;
};

// ---------------- the cast: who looks how (the timeline task times the changes to the words) ----------------
export type Faces = {
  /** the scientists on the drill site (hard hats, high-visibility vests) */
  sci?: Expr; kari?: Expr; soley?: Expr;
  /** a scientist breaks a flake off the crust with her gloved hand (9); they cheer and pat the pump (31) */
  flake?: boolean; cheer?: boolean;
  /** Kári's long white beard (the thousand years, 12); the school bags dropping (13); the glass of ice lifted (14);
   *  the white stone on the table (18); the box of blocks tipped out (21); the soda bottle opened (25) */
  beard?: boolean; bags?: boolean; glass?: "lift"; stone?: boolean; tip?: boolean; bottle?: "open";
};
/** who is on stage and how they look for Skotlisti row `row` */
export const FACES = (row: number): Faces => {
  switch (row) {
    case 2: return { sci: "stern" };                                   // einbeittir at the wellhead in the snow
    case 6: return { sci: "nervous" };                                 // áhyggjufullir: the gauge falls, the red lamp
    case 7: return { sci: "curious" };                                 // at a safe distance while the crane hauls
    case 9: return { sci: "shock", flake: true };                      // undrandi: the white crust; a flake broken off
    case 30: return { sci: "whistle" };                                // hugsi, in a ring round the pump
    case 31: return { sci: "relief_open", cheer: true };              // they cheer; one pats the pump
    case 12: return { kari: "dazed", beard: true };                    // geispar: a thousand years at a borehole
    case 13: return { soley: "grin", kari: "curious", bags: true };    // glottir: two school years
    case 14: return { kari: "grin", glass: "lift" };                   // viss í sinni sök: "fraus það bara?"
    case 18: return { soley: "stern", stone: true };                   // ákveðin: the stone is a new substance
    case 21: return { soley: "smile", tip: true };                     // glöð: the box of blocks tipped out
    case 25: return { kari: "laugh", bottle: "open" };                 // skemmt: the soda water fizzes
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "hellisheidi" | "eldhus" | "bord";
/** Hellisheiði's framings: the heath wide from above, the injection well, the monitoring well, the cut */
export type SubSet = "heidi" | "borhola" | "maeli" | "sneid";
/** which Hellisheiði: the snow-dusted winter of 2012, the summer of 2013 (the pump), today (the domes) */
export type Era = "2012" | "2013" | "idag";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-06.md) this shot stages */
  row?: number;
  /** the word the shot cuts on (story.build) */
  anchor?: { word: string; nth: number; lead: number };
  set?: SubSet; ar?: Era;
  /** the pump hauled up (0 down the well .. 1 hanging clear in the crane); hanging in shadow (0..1, row 8) */
  haul?: [number, number]; shade?: [number, number];
  /** the gauge's needle (1 normal .. 0 dropped) and the control box's red lamp blinking */
  needle?: [number, number]; alarm?: boolean;
  /** the crystals growing in the cut's pores (0..1) */
  crystal?: [number, number];
  /** the gas cloud drifting to the injection well and sinking into it (0..1) */
  gas?: [number, number];
  /** the ice in the saucer melting to a puddle; the box of blocks tipping out; the school bags dropping (0..1) */
  melt?: [number, number]; tip?: [number, number]; bags?: [number, number];
};
/** which Hellisheiði a shot shows (default: summer 2013) */
export const eraOf = (s: ShotDef): Era => s.ar ?? "2013";

/** the default key per framing: outdoors from beside the lens's shoulder (|az| 100-130, el 22-32), the heath from
 *  above and the cut low (el 14-18) to model the land; the kitchen from its window's side. A shot's own sunAz / sunEl
 *  override it */
export const KEYS: Record<Scene | SubSet, { az: number; el: number }> = {
  hellisheidi: { az: 115, el: 26 }, heidi: { az: 116, el: 16 }, sneid: { az: -128, el: 16 }, borhola: { az: -118, el: 26 }, maeli: { az: 118, el: 28 },
  eldhus: { az: 120, el: 40 }, bord: { az: 115, el: 26 },
};
export const keyOf = (s: ShotDef) => {
  const k = KEYS[s.set ?? s.scene];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};

/** story state of shot s at frame f */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const lerp = (r?: [number, number], d = 0) => (r ? r[0] + (r[1] - r[0]) * k : d);
  return {
    k, haul: lerp(s.haul), shade: lerp(s.shade), needle: lerp(s.needle, 1), crystal: lerp(s.crystal), gas: lerp(s.gas), melt: lerp(s.melt), tip: lerp(s.tip), bags: lerp(s.bags),
    /** the red lamp: off 7 frames, on 8 (from the shot's start) */
    alarm: s.alarm ? ((((f - s.a) % 15) + 15) % 15 >= 7 ? 1 : 0) : 0,
  };
};
/** a point in a set's frame in the world */
export const inSet = (at: V3, p: V3) => add(at, p);
