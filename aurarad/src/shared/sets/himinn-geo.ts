// Shared set `himinn`'s geography, pure (no three.js; Task 5.1, reused by Kafli 10): Akureyri on the west shore of
// Eyjafjörður at its head. The town climbs from the shore (Pollurinn, the Oddeyri spit) up the brekka and on up the
// slope toward Hlíðarfjall; across the fjord the long ridge of Vaðlaheiði; the fjord runs out north between mountains
// to the sea; south of its head the valley floor and the mountains closing it. Akureyrarkirkja on its knoll over the
// centre; Sóley's house on the upper brekka (HOME: a level lot with its garden, clear of the town's other houses);
// the town's contour streets and their houses, the street lamps; how strongly the windows glow at each time.
// Metres; x east, z south, y up; the shore by the town's centre at x ~ 0, sea level y = 0.
import { sm, hh, vnoise } from "../math";

export type V3 = [number, number, number];
/** the sky's three times: a January evening (Kafli 5), winter noon in blue twilight and the bright June night (Kafli 10) */
export type HiminnTime = "kvold" | "hadegi-vetur" | "jonott";
export const WINTER: Record<HiminnTime, boolean> = { kvold: true, "hadegi-vetur": true, jonott: false };
/** how strongly the lit windows glow at each time (an emissive, HDR above 1: the bloom takes it) */
export const WINDOW_GLOW: Record<HiminnTime, number> = { kvold: 1.6, "hadegi-vetur": 0.9, jonott: 0 };

// ---------------- the fjord ----------------
/** the fjord's west shore (the town's) at z: the Oddeyri spit north of the centre, the head of the fjord south of town */
export const shoreX = (z: number) => 300 * Math.exp(-(((z + 1050) / 420) ** 2)) + 45 * Math.sin(z / 650 + 0.4) + 700 * sm(1100, 2300, z);
/** the fjord's east shore (under Vaðlaheiði) at z: it widens northward toward the sea, and closes at the head */
export const eastX = (z: number) => 1750 + 0.07 * Math.max(0, -z) - 950 * sm(1100, 2300, z);
/** is (x, z) on the fjord's water */
export const inFjord = (x: number, z: number) => { const a = shoreX(z), b = eastX(z); return b - a > 60 && x > a && x < b; };

// ---------------- the land ----------------
/** the town's side, d m in from the shore: the flat centre, the steep brekka, the long upper slope, the hills, and
 *  Hlíðarfjall's mass (about 1150 m) */
const westProfile = (d: number) => 2.5 + 50 * sm(50, 380, d) + 95 * sm(380, 1700, d) + 280 * sm(1500, 3800, d) + 720 * sm(3400, 7800, d);
/** the far side, e m in from its shore: Vaðlaheiði's ridge (about 560 m), the dip of the valley behind it, the mountains
 *  beyond */
const eastProfile = (e: number) => 1.5 + 560 * sm(0, 3300, e) ** 0.85 - 140 * sm(4200, 6500, e) * (1 - sm(7500, 9500, e)) + 500 * sm(8000, 13000, e);
/** a V-crease's share (0 on the ribs .. 1 in the gully's bed) at `along` m across a slope, `down` m down it: the gullies
 *  the ink, the low key and the land's tint model the mountains with */
const crease = (along: number, down: number, spacing: number) =>
  (1 - Math.abs(Math.sin((along / spacing) * Math.PI + 0.8 * Math.sin(down / 600) + 1.8 * vnoise(along, down, 1 / 900)))) ** 2
  * (0.3 + 0.7 * sm(-0.3, 0.35, vnoise(along + 700, down, 1 / 650))); // (warped and broken up: a regular comb of gullies reads as a lattice of dashes far off)
const gullies = (along: number, down: number, spacing: number, depth: number) => depth * crease(along, down, spacing);
/** Akureyrarkirkja's knoll over the centre */
const KNOLL = { x: -195, z: -60, r: 95, h: 12 };

/** the land without Sóley's level lot */
const rawH = (x: number, z: number) => {
  const xs = shoreX(z), xe = eastX(z), mid = (xs + xe) / 2;
  let h: number;
  if (x < mid) {
    const d = xs - x, dd = Math.max(0, d);
    let land = westProfile(dd)
      + 5 * vnoise(x, z, 1 / 250) * sm(30, 200, dd) * (1 - sm(1800, 2600, dd))                 // the town's gentle rolls
      + 120 * vnoise(x + 900, z, 1 / 2600) * sm(2600, 5200, dd)                                // Hlíðarfjall's shoulders
      - gullies(z, dd, 420, 45) * sm(2800, 4200, dd) * (1 - sm(7400, 8600, dd))               // its gullies
      + KNOLL.h * Math.exp(-((x - KNOLL.x) ** 2 + (z - KNOLL.z) ** 2) / (KNOLL.r * KNOLL.r));
    land -= 22 * Math.exp(-(((z + 1550) / 45) ** 2)) * sm(80, 400, dd) * (1 - sm(2500, 4000, dd)); // the Glerá's gorge
    h = -8 + (land + 8) * sm(-25, 6, d);
  } else {
    const e = x - xe, ee = Math.max(0, e);
    const land = eastProfile(ee)
      + 60 * vnoise(x, z + 300, 1 / 1800) * sm(1500, 3300, ee)                                 // the ridge's top undulating
      - gullies(z, ee, 360, 32) * sm(250, 900, ee) * (1 - sm(2700, 3400, ee));                // its gullies toward the town
    h = -8 + (land + 8) * sm(-25, 6, e);
  }
  if (xe - xs < 60) h = Math.max(h, 1.5 + 2 * vnoise(x, z, 1 / 400));                          // the fjord's head: the delta
  h += 700 * sm(7000, 15000, z) * sm(-200, 600, Math.abs(x - 800));                            // the mountains closing the valley south
  h += 450 * sm(-9000, -20000, z) * sm(1500, 4000, Math.abs(x - (shoreX(z) + eastX(z)) / 2));    // and the fjord's mountains north
  return h;
};

/** how deep in a gully (x, z) is (0..1): Hlíðarfjall's and Vaðlaheiði's creases, where the rock and the scrub show */
export const creaseK = (x: number, z: number) => {
  const xs = shoreX(z), xe = eastX(z);
  if (x < (xs + xe) / 2) { const dd = Math.max(0, xs - x); return crease(z, dd, 420) * sm(2800, 4200, dd) * (1 - sm(7400, 8600, dd)); }
  const ee = Math.max(0, x - xe);
  return crease(z, ee, 360) * sm(250, 900, ee) * (1 - sm(2700, 3400, ee));
};

/** Sóley's house: its lot on the upper brekka (the level ground under the house and its garden, `y` its height) and
 *  its turn about y: the room's window (local -z, the shared set herbergi) looks out east-north-east over the roofs to
 *  the fjord and the northern sky */
export const HOME = (() => {
  const z = -260, x = shoreX(z) - 520;
  return { x, z, y: rawH(x, z), yaw: -Math.PI / 3, r: 15 };
})();
/** a point of Sóley's lot (in the room's own frame: x across, z toward the garden at -z) in the world, y above the lot */
export const lot = (l: V3): V3 => {
  const c = Math.cos(HOME.yaw), s = Math.sin(HOME.yaw);
  return [HOME.x + l[0] * c + l[2] * s, HOME.y + l[1], HOME.z - l[0] * s + l[2] * c];
};
/** the land's height at (x, z), with Sóley's lot levelled */
export const himinnH = (x: number, z: number) => {
  const r = Math.hypot(x - HOME.x, z - HOME.z), h = rawH(x, z), k = sm(HOME.r, HOME.r + 12, r);
  return HOME.y + (h - HOME.y) * k;
};

/** Akureyrarkirkja on its knoll (the foot of its front, facing east down to the centre) */
export const CHURCH: V3 = [KNOLL.x, rawH(KNOLL.x, KNOLL.z) - 0.4, KNOLL.z];

// ---------------- the town ----------------
/** the contour streets: each runs along the shore `d` m up from it (from z0 to z1) */
export const STREETS: { d: number; z0: number; z1: number }[] = Array.from({ length: 22 }, (_, k) => {
  const d = 42 + 76 * k;
  return { d, z0: d < 1300 ? -2700 + 0.25 * d : -2300, z1: d < 1300 ? 900 - 0.35 * d : -200 };
});
/** the cross streets climbing the slope at these z, from the shore up to `d1` */
export const CROSS: { z: number; d1: number }[] = [-2400, -2050, -1750, -1300, -1000, -720, -430, -140, 150, 450, 720].map((z) => ({ z, d1: z > 300 ? 900 : 1650 }));
/** the shore road */
export const SHORE_ROAD = { d: 16, z0: -2800, z1: 1300 };
/** the gorge, the church's knoll and Sóley's lot keep clear of houses */
const clear = (x: number, z: number, d: number) =>
  Math.abs(z + 1550) > 70 && Math.hypot(x - CHURCH[0], z - CHURCH[2]) > 55 && Math.hypot(x - HOME.x, z - HOME.z) > 24 && d > 24;

/** a house of the town: the shared kit's bárujárnshús (its size, colours and seed), where it stands, its turn */
export type HouseSpot = { x: number; z: number; yaw: number; w: number; d: number; h: number; wall: string; roof: string; seed: number };
const WALL_COLS = ["#c94a2c", "#3f6fa8", "#e9bf4c", "#efe9dc", "#efe9dc", "#7fa8c9", "#d98a5a", "#8fae86", "#c9c4ba"];
const ROOF_COLS = ["#b33a2e", "#3f7a4e", "#4a4f5a", "#b33a2e", "#2f4f6f"];
/** the town: houses either side of each contour street, facing it, about every 26 m; gaps for gardens and parks */
export const townPlan = (seed: number): HouseSpot[] => {
  const out: HouseSpot[] = [];
  let k = 0;
  for (const st of STREETS) for (let z = st.z0; z <= st.z1; z += 0) {
    const i = k++, step = 22 + 9 * hh(i, seed);
    z += step;
    for (const side of [-1, 1]) {
      const j = i * 2 + (side > 0 ? 1 : 0), d = st.d + side * (13 + 3 * hh(j, seed + 1)), zz = z + 4 * (hh(j, seed + 2) - 0.5), x = shoreX(zz) - d;
      if (vnoise(x + seed * 97, zz, 1 / 260) < -0.32 || hh(j, seed + 3) < 0.12) continue; // gardens, parks
      if (!clear(x, zz, d) || inFjord(x, zz) || himinnH(x, zz) < 1.6) continue;
      const big = hh(j, seed + 4) < 0.45;
      out.push({
        x, z: zz, yaw: (side > 0 ? -Math.PI / 2 : Math.PI / 2) + 0.06 * (hh(j, seed + 5) - 0.5),
        w: [8, 9.5, 11][Math.floor(hh(j, seed + 6) * 3)], d: [7, 8.5, 10][Math.floor(hh(j, seed + 7) * 3)], h: big ? 5.8 : 3.6,
        wall: WALL_COLS[Math.floor(hh(j, seed + 8) * WALL_COLS.length)], roof: ROOF_COLS[Math.floor(hh(j, seed + 9) * ROOF_COLS.length)], seed: 500 + (j % 23),
      });
    }
  }
  return out;
};
/** the street lamps: along every contour street (its downhill side) and the shore road, about every 36 m */
export const lampSpots = (): [number, number][] => {
  const out: [number, number][] = [];
  for (const st of [SHORE_ROAD, ...STREETS]) for (let z = st.z0; z <= st.z1; z += 36) {
    const d = st.d - 6, x = shoreX(z) - d;
    if (!inFjord(x, z) && Math.abs(z + 1550) > 30) out.push([x, z]);
  }
  for (const c of CROSS) for (let d = 30; d <= c.d1; d += 40) out.push([shoreX(c.z) - d, c.z + 6]);
  return out;
};
