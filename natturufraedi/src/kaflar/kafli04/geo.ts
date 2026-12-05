// Kafli 4 (Orka: jarðhiti og vatnsafl): the world's contract, pure (no three.js). Where each set stands; Reykjavík in
// 1930 (the land, the sea and Esja, the town's houses with the seventy round Austurbæjarskóli on the hot water, the
// 1930 pipe from Þvottalaugar and the 1943 one from Reykir); the long hill in Akureyri that Sóley rides down and where
// her bike is on it; the highland reservoir and the cut through the mountain with its 400 m shaft and the five
// Hallgrímskirkjur beside it; who looks how in each row; and the shot definition with its story state. story.ts builds
// the timeline on it and re-exports it; the set builders, cast and world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01, smooth, sm, hh, vnoise } from "../../shared/math";
export { clamp01, smooth };

export const FPS = 30;
export type V3 = [number, number, number];
/** the seed every Kafli 4 set is built with */
export const SEED = 4;

// ---------------- where the sets stand (only one is on stage at a time) ----------------
/** Sóley's bathroom (bad.ts), Kári's kitchen (shared/sets/eldhus.ts), the 1930 classroom (skoli.ts) */
export const BAD_AT: V3 = [6000, 0, 30000], ELDHUS_AT: V3 = [6400, 0, 30000], SKOLI_AT: V3 = [6800, 0, 30000];
/** the long hill in Akureyri (brekka.ts), its own frame */
export const BREKKA_AT: V3 = [-40000, 0, 0];
/** the highland reservoir (virkjun.ts lon), the cut through the mountain (sneid) and the machine hall (salur) */
export const LON_AT: V3 = [40000, 0, 0], SNEID_AT: V3 = [40000, 0, 30000], SALUR_AT: V3 = [7200, 0, 30000];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- Reykjavík 1930 (metres; x east, z south, y up; sea level 0; Skólavörðuholt's top at the origin) ----
/** how far north the town's shore lies at x (z, m): the bay north of the town, turning north past Laugarnes */
export const shoreZ = (x: number) => -960 + 110 * Math.sin((x + 500) / 900) - 0.55 * Math.max(0, x - 3300);
/** Esja's foot across the bay (z, m) */
const esjaFootZ = (x: number) => -9800 + 0.18 * x;
const gauss = (x: number, z: number, cx: number, cz: number, r: number) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
/** the sea's share at (x, z): the bay between the town's shore and Esja (closed east of the head of Kollafjörður), the
 *  open sea west of the Seltjarnarnes tip and south in Skerjafjörður */
export const seaK = (x: number, z: number) => {
  const bay = sm(0, 160, shoreZ(x) - z) * sm(0, 220, z - esjaFootZ(x)) * (1 - sm(9000, 10500, x));
  const west = sm(0, 300, -4300 - x + 300 * Math.sin(z / 700));
  const south = sm(0, 200, z - (1750 + 260 * Math.sin(x / 1100))) * (1 - sm(600, 1400, x));
  return Math.max(bay, west, south);
};
/** the land's height at (x, z): low ground by the sea; Skólavörðuholt and Öskjuhlíð; Laugardalur's shallow valley;
 *  the land rising east to the Mosfellssveit hills and Reykir; Esja's ridge across the bay; under the sea it dips */
export const landH = (x: number, z: number) => {
  let h = 10 + 4 * vnoise(x, z, 1 / 900) + 34 * gauss(x, z, 0, 0, 520) + 46 * gauss(x, z, -160, 1250, 420) - 6 * gauss(x, z, 2800, -700, 520);
  h += 0.012 * Math.max(0, x - 3000) + 160 * sm(6500, 13000, x) * (0.6 + 0.4 * vnoise(x, z, 1 / 2600)) * (1 - sm(-7000, -9000, z));
  const esja = 880 * Math.exp(-(((z - esjaFootZ(x) + 2600) / 2100) ** 2)) * sm(-7000, -2000, x) * (1 - sm(15000, 21000, x)) * (0.85 + 0.15 * vnoise(x, z, 1 / 1800));
  h = Math.max(h, esja);
  const s = seaK(x, z);
  return h * (1 - s) - 14 * s;
};
const onLand = (x: number, z: number): V3 => [x, landH(x, z), z];
/** Skólavörðuholt's top, Austurbæjarskóli on its east slope (the school's middle), the hot springs in Laugardalur,
 *  Reykir in Mosfellssveit (1943), the tanks on Öskjuhlíð the 1943 water ran to */
export const SKOLAVORDUHOLT = onLand(0, 0), SCHOOL = onLand(430, 120), LAUGAR = onLand(2800, -700), REYKIR = onLand(13200, -5600), OSKJUHLID = onLand(-160, 1250);

// ---------------- Þvottalaugar close up (laugar.ts; a frame centred on the pool, x east, z south, set at LAUGAR) ----
/** the pool's middle and radius; the stream's line from it (local x, z), meandering north-east */
export const POOL = { r: 3.2 };
export const streamAt = (t: number): [number, number] => [3 + 70 * t + 3 * Math.sin(t * 9), -1 - 34 * t + 4 * Math.sin(t * 6 + 1)];
/** the trench's line toward the town (local x, z: its start and end) */
export const TRENCH = { a: [-6, 3] as [number, number], b: [-66, 27] as [number, number], w: 1.1, depth: 0.9 };
/** the wash tubs on the stream's south bank (local x, z, radius) */
export const TUBS: [number, number, number][] = [[9, 3.4, 0.42], [12.5, 4.1, 0.4], [16, 3.0, 0.45], [20.5, 2.4, 0.4], [6.5, 5.0, 0.38]];
/** where the women kneel and stand at their washing (local x, z) and the workers at the trench */
export const WOMEN: [number, number][] = [[9.1, 2.35], [12.6, 3.05], [16.2, 1.9], [6.7, 4.0]];
export const WORKERS: [number, number][] = [[-16, 8.3], [-22, 11.4], [-27.5, 12.6]];
/** the patch's half size (m) */
export const LAUGAR_HALF = 80;
const HALF = LAUGAR_HALF;
/** the patch's ground (local): the land under it raised a little, a channel cut for the stream, the trench's spoil */
export const laugarH = (x: number, z: number) => {
  let dS = Infinity; for (let t = 0; t <= 1; t += 0.01) { const [sx, sz] = streamAt(t); dS = Math.min(dS, Math.hypot(x - sx, z - sz)); }
  let h = landH(LAUGAR[0] + x, LAUGAR[2] + z) - LAUGAR[1] + 0.6 + 0.25 * vnoise(x, z, 1 / 6) * sm(2.5, 6, dS); // (the banks flat by the water)
  h -= 0.3 * (1 - sm(0.8, 2.4, dS));                                       // a shallow channel: the water fills it to the banks
  const [ax, az] = TRENCH.a, [bx, bz] = TRENCH.b, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, along = (x - ax) * ux + (z - az) * uz, across = -(x - ax) * uz + (z - az) * ux;
  if (along > 0 && along < L) { h -= TRENCH.depth * (1 - sm(TRENCH.w * 0.4, TRENCH.w * 0.6, Math.abs(across))); h += 0.5 * Math.exp(-(((across - 1.6) / 0.7) ** 2)); }
  const edge = Math.max(Math.abs(x), Math.abs(z)) / HALF;
  return h - 1.6 * sm(0.85, 1, edge) - 0.5 * (1 - sm(POOL.r - 0.2, POOL.r + 0.1, Math.hypot(x, z)));
};
/** the hot water's surface (local y): the stream's at its line a share t along it, a hand's breadth under its banks;
 *  the pool's, up to its stone ring */
export const streamWaterY = (t: number) => { const [x, z] = streamAt(t); return laugarH(x, z) + 0.29; };
export const POOL_WATER_Y = laugarH(0, 0) + 0.47;
/** a point of the patch in the world */
export const atLaugar = (x: number, z: number, dy = 0): V3 => [LAUGAR[0] + x, LAUGAR[1] + laugarH(x, z) + dy, LAUGAR[2] + z];

// ---------------- the town's houses ----------------
export type House = { x: number; z: number; yaw: number; w: number; d: number; h: number; wall: string; roof: string; seed: number; warm: boolean };
/** how many houses the 1930 water heated (about seventy, round the school) */
export const WARM_N = 70;
/** 1930's palette: tarred and painted corrugated iron, mostly pale and grey, a few in colour; red and dark roofs */
export const WALLS_1930 = ["#c9c4ba", "#a9a49c", "#8f8b86", "#b7b2a8", "#d8d2c6", "#7d7a78", "#9aa4ae", "#c9c4ba"];
/** the cold roofs: mid grey-browns (dark ones read as black beetles from the air) and a weathered red */
export const ROOFS_1930 = ["#8a8078", "#7d7672", "#9a8a7a", "#857a70", "#9a6252"];
/** the warm seventy: warm paint and red roofs, a step brighter (with their windows aglow they stand out of the grey) */
export const WARM_WALLS = ["#f0c878", "#f2b060", "#e8784a", "#f6e0b0", "#eec068"], WARM_ROOFS = ["#c94a2c", "#d9603c", "#b8503a"];
/** how packed the town is at (x, z) (0..1): the old centre by the harbour and the school's slope, Laugavegur's line */
export const townCore = (x: number, z: number) => Math.max(Math.exp(-(((x + 700) / 800) ** 2) - ((z + 520) / 380) ** 2), Math.exp(-(((x - 250) / 650) ** 2) - ((z - 40) / 420) ** 2),
  0.8 * Math.exp(-(((z + 230) / 120) ** 2)) * (1 - sm(1400, 1900, x)));
/** an east-west street's line: its nominal z, bending gently with the land (no ruled lattice), and its slope */
export const streetZ = (z0: number, x: number) => z0 + 18 * Math.sin(x / 260 + z0 * 0.07) + 0.06 * x;
export const streetSlope = (z0: number, x: number) => (18 / 260) * Math.cos(x / 260 + z0 * 0.07) + 0.06;
/** the house shapes the town is stamped from (shared/kit/houses.ts HouseCache): widths, depths, heights, seeds */
const HW = [7, 8.5, 10, 11.5], HD = [7, 8, 9], HN = 12;
/** the 1930 town: houses along the east-west streets, dense in the old centre and on Skólavörðuholt and along
 *  Laugavegur, thinning to scattered houses at the edges; each on the land, never in the sea, none on the school's
 *  lot; the WARM_N nearest the school warm */
export const townPlan = (): House[] => {
  const out: House[] = [];
  let n = 0;
  for (let z = -800; z <= 520; z += 75) {
    const x0 = -2200 + 400 * sm(-800, 0, -z), x1 = z < -300 ? 1900 : 1200 - 0.4 * Math.max(0, z - 200);
    for (const side of [-1, 1]) {
      let x = x0 + 30 * hh(n, 1);
      while (x < x1) {
        const k = n++, big = hh(k, 11) < 0.25 * townCore(x, z), w = big ? 15 : HW[Math.floor(hh(k, 2) * HW.length)], d = big ? 10 : HD[Math.floor(hh(k, 3) * HD.length)], h = big ? 8.6 : hh(k, 4) < 0.45 ? 5.8 : 3.6;
        const xx = x + w / 2, zz = streetZ(z, xx) + side * (9 + d / 2 + 1.5 * hh(k, 5) + 4 * hh(k, 12) * (1 - townCore(xx, z))), gap = 3 + 9 * hh(k, 6);
        x += w + gap;
        if (Math.abs(((xx + 2400) % 140) - 70) > 62) continue;                 // the cross streets
        if (hh(k, 7) > 0.1 + 0.75 * townCore(xx, zz)) continue;                // gardens, yards, open land
        if (landH(xx, zz) < 3 || seaK(xx, zz) > 0.02) continue;                // never in the sea
        if (Math.abs(xx - SCHOOL[0]) < 60 && Math.abs(zz - SCHOOL[2]) < 34) continue; // the school's lot
        out.push({ x: xx, z: zz, yaw: (side < 0 ? Math.PI : 0) - Math.atan(streetSlope(z, xx)) + 0.06 * (hh(k, 8) - 0.5), w, d, h, wall: WALLS_1930[Math.floor(hh(k, 9) * WALLS_1930.length)], roof: ROOFS_1930[Math.floor(hh(k, 10) * ROOFS_1930.length)], seed: 1000 + (k % HN), warm: false });
      }
    }
  }
  const dist = (h: House) => Math.hypot(h.x - SCHOOL[0], h.z - SCHOOL[2]);
  [...out].sort((a, b) => dist(a) - dist(b) || a.x - b.x).slice(0, WARM_N).forEach((h, i) => { h.warm = true; h.wall = WARM_WALLS[i % WARM_WALLS.length]; h.roof = WARM_ROOFS[i % WARM_ROOFS.length]; });
  return out;
};
/** the street a still looks along (row 8, people coughing in the smoke): its line (z) and the stretch (x) */
export const STREET = { z: -200, x0: -420, x1: 80 };
/** a point on the street the still looks along, `a` m off its line */
export const streetAt = (x: number, a = 0): V3 => { const z = streetZ(STREET.z, x) + a; return [x, landH(x, z), z]; };

// ---------------- the pipes (rows 5 and 9: map shots) ----------------
/** a path on the land through these (x, z) points */
export type Path = { pts: [number, number][]; cum: number[] };
const pathOf = (pts: [number, number][]): Path => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum };
};
export const pathLength = (P: Path) => P.cum[P.cum.length - 1];
/** the point a share k (0..1) of the way along P, on the land */
export const pathAt = (P: Path, k: number): V3 => {
  const L = pathLength(P) * clamp01(k);
  let i = 1; while (i < P.cum.length - 1 && P.cum[i] < L) i++;
  const t = (L - P.cum[i - 1]) / Math.max(1e-9, P.cum[i] - P.cum[i - 1]), [x0, z0] = P.pts[i - 1], [x1, z1] = P.pts[i];
  return onLand(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t);
};
/** 1930: from the springs in Laugardalur along the line of Laugavegur to Austurbæjarskóli (about 2.5 km) */
export const PIPE_1930 = pathOf([[LAUGAR[0], LAUGAR[2]], [2450, -560], [1900, -380], [1350, -190], [900, -40], [600, 60], [SCHOOL[0] + 40, SCHOOL[2]]]);
/** 1943: the town reaching out (row 9): from the tanks on Öskjuhlíð up through the countryside to Reykir in
 *  Mosfellssveit (about 15 km); drawn from its start, so it grows from the town toward Reykir */
export const PIPE_1943 = pathOf([[OSKJUHLID[0] + 60, OSKJUHLID[2]], [700, 1100], [2300, 600], [4300, -300], [6600, -1700], [8900, -3100], [11200, -4300], [REYKIR[0], REYKIR[2]]]);

// ---------------- the long hill in Akureyri (brekka.ts; its own frame, x east toward the fjord, z south) -------------
/** the hillside's ground: rising west from the fjord's shore (x ~ 560), the fjord, the far shore's mountains */
export const hillH = (x: number, z: number, seed = SEED) => {
  const slope = 0.15 * Math.max(0, 520 - x) + 0.00006 * Math.max(0, 520 - x) ** 2, far = 520 * sm(2400, 4200, x) * (0.75 + 0.25 * vnoise(x + seed * 300, z, 1 / 1500));
  const water = sm(540, 620, x) * (1 - sm(2300, 2500, x));
  return (slope + 3 * vnoise(x, z + seed * 100, 1 / 140) + 2) * (1 - water) - 8 * water + far;
};
/** the road down the hill: from its top (north) to its foot by the town (south), traversing the slope */
const ROAD_A: [number, number] = [-170, -330], ROAD_B: [number, number] = [190, 300];
export const ROAD = { a: ROAD_A, b: ROAD_B, length: Math.hypot(ROAD_B[0] - ROAD_A[0], ROAD_B[1] - ROAD_A[1]), half: 3.2 };
/** the road's middle a share s (0 top .. 1 foot) of the way down: a straight line between its ends; its height falls
 *  steepest at the top (about 11 %) and eases out at its foot, cut into the hill (brekkaH), so it only ever falls */
export const roadAt = (s: number): V3 => {
  const u = clamp01(s), x = ROAD_A[0] + (ROAD_B[0] - ROAD_A[0]) * u, z = ROAD_A[1] + (ROAD_B[1] - ROAD_A[1]) * u;
  const y0 = hillH(ROAD_A[0], ROAD_A[1]), y1 = hillH(ROAD_B[0], ROAD_B[1]);
  return [x, y0 + (y1 - y0) * (1 - (1 - u) ** 1.6), z]; // (steepest at the top, about 11 %, easing out at its foot)
};
/** the hill's ground with the road cut into it: within ~6 m of the road's middle the ground is the road's height,
 *  blending back to the hill by ~18 m (so the road is never buried and never floats) */
export const brekkaH = (x: number, z: number, seed = SEED) => {
  const ax = ROAD_A[0], az = ROAD_A[1], dx = ROAD_B[0] - ax, dz = ROAD_B[1] - az, L2 = dx * dx + dz * dz;
  const t = Math.max(-0.05, Math.min(1.05, ((x - ax) * dx + (z - az) * dz) / L2)), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
  const ry = roadAt(Math.max(0, Math.min(1, t)))[1], k = 1 - sm(ROAD.half + 3, ROAD.half + 15, d);
  return hillH(x, z, seed) * (1 - k) + (ry - 0.05) * k;
};
/** the road's heading (unit, horizontal x-z) and its fall (rise per metre, negative downhill) */
export const ROAD_DIR: [number, number] = [(ROAD_B[0] - ROAD_A[0]) / ROAD.length, (ROAD_B[1] - ROAD_A[1]) / ROAD.length];
/** the bike at ride s (0 top .. 1 foot) at film time t: on the road's middle, its wheels' turn (radians) so far */
export const WHEEL_R = 0.3;
export const bikeAt = (s: number, t: number) => ({ at: roadAt(s), spin: (s * ROAD.length) / WHEEL_R + 0 * t, dir: ROAD_DIR });

// ---------------- the reservoir, the shaft, the churches (virkjun.ts) ----------------
/** the reservoir's surface in the cut's frame (m), the shaft's top and bottom (400 m: Fljótsdalsstöð's fall), its x */
export const LAKE_Y = -6;
export const SHAFT = { x: -190, top: -30, bottom: -430, r: 18 };
/** Hallgrímskirkja's height; the top of n of them stacked on the hall's floor beside the shaft */
export const CHURCH_H = 74.5;
export const churchTop = (n: number) => SHAFT.bottom + n * CHURCH_H;
/** the stacked churches' middle (x) and the face of the cut (z) they stand in front of */
export const CHURCH_X = -95;

// ---------------- the cast: who looks how (the timeline task times the changes to the words) ----------------
export type Faces = {
  soley?: Expr; kari?: Expr; women?: Expr; kids?: Expr; street?: Expr; workers?: Expr;
  /** Sóley's towel over her shoulder; her hand: under the stream, holding her nose, on the tap */
  towel?: boolean; hand?: "stream" | "nose" | "tap";
  /** Kári sniffing the stream, blowing on his fingers like a magician */
  sniff?: boolean; blow?: boolean;
  /** Sóley's helmet; on the bike (else standing by it) */
  helmet?: boolean; onBike?: boolean;
};
/** who is on stage and how they look for Skotlisti row `row` */
export const FACES = (row: number): Faces => {
  switch (row) {
    case 1: return { soley: "pained", towel: true, hand: "stream" };            // ojbara: her hand under the stream
    case 11: return { soley: "whistle", towel: true, hand: "nose" };           // forvitin, holding her nose
    case 2: return { kari: "grin", sniff: true };                              // he sniffs the hot stream and sniggers
    case 15: return { kari: "grin", blow: true };                              // montinn: tap off, blows on his fingers
    case 27: return { kari: "shock" };                                         // the inset: he gapes
    case 31: return { soley: "smile", kari: "smile", hand: "tap" };            // sátt: she turns the tap on
    case 32: return { soley: "laugh", kari: "laugh" };                         // both wrinkle their noses and laugh
    case 18: case 19: return { soley: "grin", helmet: true, onBike: true };   // spennt at the top, braking all the way
    case 20: return { soley: "shock", helmet: true, onBike: false };           // hissa at the hot brakes, hands off them
    case 4: return { women: "neutral" };                                       // the women at their washing, iðnar
    case 3: return { workers: "neutral", women: "neutral" };
    case 6: return { kids: "relief" };                                         // the 1930 kids' palms on the hot radiator
    case 8: return { street: "pained" };                                       // people in the street cough
    default: return {};
  }
};

// ---------------- shots ----------------
export type Scene = "bad" | "eldhus" | "laugar" | "skoli" | "baer" | "brekka" | "virkjun" | "bord";
/** a scene's sub-sets: the map shots (laugar, baer), the town from the air and its street, the reservoir, the cut, the
 *  machine hall */
export type SubSet = "kort" | "loft" | "gata" | "lon" | "sneid" | "salur";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-04.md) this shot stages */
  row?: number;
  /** the word the shot cuts on (story.build) */
  anchor?: { word: string; nth: number; lead: number };
  set?: SubSet;
  /** a map shot's pipe (1930 or 1943) and how much of it is drawn over the shot (0..1) */
  pipe?: "1930" | "1943"; draw?: [number, number];
  /** coal smoke over the town (0..1; it dims the sun) */
  smoke?: [number, number];
  /** the bike's ride down the hill (0 top .. 1 foot) and how hot its brakes are (0..1) */
  ride?: [number, number]; heat?: [number, number];
  /** the bathroom's steam spreading (0..1: the mirror fogs, it drifts out of the open window) */
  steam?: [number, number];
  /** the tap's flow (0 off .. 1 full; default on) */
  tap?: [number, number];
  /** how many Hallgrímskirkjur are stacked beside the shaft (0..5) */
  churches?: [number, number];
  /** the warm seventy's glow over the town (row 7: their windows and the halo come up on "sjötíu"; 0..1) */
  glow?: [number, number];
  /** the frame the shot's second beat starts (stateOf's `late`): Kári blows on his fingers (row 15), the pulses run
   *  out along the cables (row 28); a shot without one is all "late" */
  swap?: number;
  /** the frames [f0, f1] each ramp runs over (story.build: each on its word); a ramp without one runs over the shot */
  ramps?: Partial<Record<Ramp, [number, number]>>;
};
/** the world changes a shot ramps */
export type Ramp = "draw" | "smoke" | "ride" | "heat" | "steam" | "tap" | "churches" | "glow";

/** the default key per scene and sub-set: outdoors from beside or behind the lens's shoulder (|az| 100-130, el 22-32),
 *  the aerials and maps low (el 14-18) to model the land; indoors from the window's side. A shot's own sunAz / sunEl
 *  override it */
export const KEYS: Record<Scene | SubSet, { az: number; el: number }> = {
  bad: { az: 120, el: 40 }, eldhus: { az: 120, el: 40 }, skoli: { az: -125, el: 26 }, laugar: { az: 118, el: 26 }, baer: { az: 118, el: 26 },
  brekka: { az: 115, el: 28 }, virkjun: { az: 115, el: 28 }, bord: { az: 115, el: 26 },
  kort: { az: 112, el: 16 }, loft: { az: -115, el: 16 }, gata: { az: -118, el: 24 }, lon: { az: 115, el: 16 }, sneid: { az: 118, el: 28 }, salur: { az: 110, el: 34 },
};
export const keyOf = (s: ShotDef) => {
  const k = KEYS[s.set ?? s.scene];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};

/** story state of shot s at frame f */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const kOf = (c: Ramp) => { const r = s.ramps?.[c]; return r ? clamp01((f - r[0]) / Math.max(1, r[1] - r[0])) : k; };
  const lerp = (c: Ramp, r?: [number, number], d = 0) => (r ? r[0] + (r[1] - r[0]) * kOf(c) : d);
  const smoke = lerp("smoke", s.smoke);
  return {
    k, smoke, sun: 1 - 0.5 * smooth(smoke), ride: lerp("ride", s.ride), heat: lerp("heat", s.heat), steam: lerp("steam", s.steam), tap: lerp("tap", s.tap, 1),
    churches: lerp("churches", s.churches), pipe: lerp("draw", s.draw, 1), glow: lerp("glow", s.glow), late: s.swap === undefined || f >= s.swap,
  };
};
/** a point in a set's frame in the world */
export const inSet = (at: V3, p: V3) => add(at, p);
