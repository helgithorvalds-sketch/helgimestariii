// Kafli 2 (Skeiðarárhlaup 1996): the world's contract, pure (no three.js): Skeiðarársandur's geography (the plain, the
// glacier's snout, the Ring Road, the steel bridge over Gígjukvísl, the flood's course), the flood's shape and motion,
// the bridge breaking away, the ice riding the flood, the car on the road today, the cliff whose flake spalls off,
// the yard with the drift, the two cutaways, and the shot definition with its story state. story.ts builds the
// timeline on top of it and re-exports it; build / flood / cutaways / cast / world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01, smooth, hh } from "../../shared/math";
export { clamp01, smooth };

export const FPS = 30;
export type V3 = [number, number, number];

// ---------------- Skeiðarársandur (metres; x east, z south toward the sea, y up; the sand at y = 0) ----------------
/** the plain as built (the glacier's lobe lies on its north part; the sea beyond z1) */
export const PLAIN = { x0: -5200, x1: 5200, z0: -3400, z1: 3400 };
/** the seed every Kafli 2 set is built with */
export const SEED = 2;
/** Skeiðarárjökull's snout: the ice front's centre (z), the cliff's height, and the lobe (a broad piedmont lobe whose
 *  front curves back at the sides) */
export const SNOUT = { x: 0, z: -1300, cliff: 24, width: 9000, length: 9000, height: 900, curve: 0.18 };
/** the Ring Road along x on a low embankment, its two lanes either side of z = ROAD_Z */
export const ROAD_Z = 0, ROAD_W = 7.2, ROAD_Y = 1.2;
/** the flood's centre line across the plain: from the outlet in the snout, past the bridge (x = 0 at the road), to the
 *  sea */
export const floodX = (z: number) => 55 * Math.sin(((z - SNOUT.z) * Math.PI) / 1300);
/** the outlet in the ice front the flood bursts out of (x on the front, its half width) */
export const OUTLET = { x: floodX(SNOUT.z), half: 70 };
/** the arch in the snout's cliff the flood bursts out of (shared kit jokull's portal): its half width and height (m) */
export const PORTAL = { half: 56, h: 17 };
/** Gígjukvísl's steel bridge (1996): spans of `span` m from x0, deck top `deck` m above the sand, truss `truss` m tall */
export const BRIDGE = { x0: -90, spans: 6, span: 30, deck: 5.2, truss: 3.4, width: 8 };
/** the spans the flood takes (the middle two, where the current runs) */
export const BREAK_SPANS = [2, 3];
/** the bridges on the plain (Gígjukvísl, rebuilt after 1996; Núpsvötn to the west, Skeiðará to the east): x0, x1,
 *  deck top; the road climbs to each deck */
export const BRIDGES: [number, number, number][] = [[-95, 95, BRIDGE.deck], [-1080, -920, 3.6], [960, 1140, 3.6]];
/** the three rivers' braid fans (Núpsvötn, Gígjukvísl, Skeiðará): centre x at the road and the width they wander over */
export const RIVERS = [{ x: -1000, width: 260 }, { x: 0, width: 300 }, { x: 1050, width: 340 }];
/** the road's top (y) at x: the embankment, climbing to each bridge's deck over its approach */
export const roadY = (x: number) => {
  let y = ROAD_Y;
  for (const [a, b, deck] of BRIDGES) {
    const d = Math.max(0, a - x, x - b), ramp = deck > 5 ? 70 : 50;
    y = Math.max(y, ROAD_Y + (deck - ROAD_Y) * smooth(1 - d / ramp));
  }
  return y;
};

/** the flood at size k (0 = the river before it, 1 = the peak): the water's half width at z; `slow` (0..1, row 20) is
 *  the flood slowing on the flat sand: it spreads wider */
export const floodHalf = (z: number, k: number, slow = 0) => {
  const u = smooth((z - SNOUT.z) / 1300), lobe = 0.7 * Math.sin(z * 0.012 + 1.2) + 0.3 * Math.sin(z * 0.031 + 0.4);
  // slowing, it spreads, and spreads in tongues along its sides
  return ((25 + 35 * k) + (50 + 150 * k) * u + 0.1 * k * Math.max(0, z)) * (1 + 0.45 * slow + 0.16 * slow * lobe);
};
/** how much a slowing flood (0..1) holds the water back: the speed's factor */
export const slowFactor = (slow: number) => 1 - 0.85 * slow;
/** the water's level at z (y; the sand is 0): it bursts out high at the snout and runs down the plain */
export const floodLevel = (z: number, k: number) => -0.3 + 3.0 * k + 2.5 * k * Math.exp(-Math.max(0, z - SNOUT.z) / 200) - 0.0004 * k * Math.max(0, z);
/** the current's speed (m/s) at lateral position q (-1..1 across the flood): fastest in the middle; slower as it slows */
export const floodSpeed = (q: number, k: number, slow = 0) => (3 + 9 * k) * (1 - 0.6 * q * q) * slowFactor(slow);

// ---------------- the bridge breaking away ----------------
/** span i's offset when the bridge is broken by k (0..1): the middle spans tear off one after the other, swing
 *  downstream (+z), tip over and sink; every other span stays put */
export const spanPose = (i: number, k: number) => {
  const j = BREAK_SPANS.indexOf(i);
  if (j < 0) return { dx: 0, dy: 0, dz: 0, yaw: 0, roll: 0 };
  const p = smooth((k - 0.2 * j) / 0.62), side = j ? 1 : -1;
  if (p === 0) return { dx: 0, dy: 0, dz: 0, yaw: 0, roll: 0 };
  // it tips over first (the water's push on its upstream side), then drops and is carried off
  return { dx: side * 6 * p, dy: -(BRIDGE.deck + 4.5) * p ** 1.4, dz: 85 * p ** 2, yaw: side * 0.55 * p, roll: 0.8 * p ** 0.6 };
};
/** pier j (0..spans) under a breaking span topples downstream with it (radians about its foot), else stands */
export const pierTilt = (j: number, k: number) => {
  const left = BREAK_SPANS.indexOf(j - 1), right = BREAK_SPANS.indexOf(j);
  if (left < 0 || right < 0) return 0; // only a pier between two breaking spans goes
  return 1.25 * smooth((k - 0.1) / 0.6);
};

// ---------------- ice in the flood ----------------
export const N_ICE = 72;
/** where the ice starts (just out of the outlet) and how far it rides before it starts again (past the bridge) */
const ICE_S0 = 30, ICE_RANGE = 1950;
/** ice chunk i at time t (s) in a full flood: s = metres from the snout, q = across (-1..1), r = its size (m), roll =
 *  its tumble about the across axis, yaw, bob (m); wrap = at either end of its ride (it re-enters at the outlet).
 *  bump = s since a surge jolted the ice (row 10's "berast"; -1 none): each chunk tumbles a quarter turn more its own
 *  way and bobs up, ringing down */
export const iceAt = (i: number, t: number, bump = -1) => {
  const r = 1.8 + 9 * hh(i, 1) ** 1.7, q = (hh(i, 2) - 0.5) * 1.5 * (0.5 + 0.5 * hh(i, 3));
  const v = floodSpeed(q, 1) * (0.92 - 0.25 * (r / 9)), u = (hh(i, 4) * ICE_RANGE + v * t) % ICE_RANGE, s = ICE_S0 + u;
  const spin = (0.5 + 1.4 * hh(i, 5)) * (r < 3 ? 1.6 : 1) / Math.sqrt(r), roll = (hh(i, 6) * 6.283 + spin * t) % 6.283;
  const jolt = bump < 0 ? 0 : 1, kick = jolt * (1 - Math.exp(-3 * bump)) * (hh(i, 10) > 0.5 ? 1.6 : -1.6) / Math.sqrt(r / 3);
  return { s, q, r, roll: roll + kick, yaw: hh(i, 7) * 6.283 + 0.12 * t * (hh(i, 8) - 0.5), bob: 0.25 * Math.sin(t * 1.7 + i) + jolt * 0.7 * Math.exp(-2.5 * bump) * Math.sin(bump * 9 + i), wrap: u < 0.02 * ICE_RANGE || u > 0.98 * ICE_RANGE, dirty: hh(i, 9) < 0.45, seed: i };
};

/** the big bergs lodged in the torrent below the outlet (it boils round them): [metres from the snout, across (-1..1),
 *  size]; four of 10-15 m in the middle 120-300 m down, where the hook sees them over the crests; three of them stand
 *  in a staggered line (265 m left, 240 m right, 178 m between), the corridor row 10's water-level lens looks up */
export const HERO: [number, number, number][] = [[130, -0.3, 12], [178, 0.32, 14], [265, -0.16, 12], [240, 0.34, 11], [85, 0.7, 8], [60, -0.55, 7]];

// ---------------- the ice wall breaking at the outlet (row 7) ----------------
export const N_WALL = 7;
/** the blocks on the cliff's lip over the outlet's arch when it breaks by k (0 standing .. 1 gone): each topples out
 *  (rotation about x), drops into the flood and is carried off downstream; at = its centre, r = its size */
export const wallBlocks = (k: number) => Array.from({ length: N_WALL }, (_, i) => {
  const side = i % 2 ? 1 : -1, r = 4.5 + 4 * hh(i, 51), x = OUTLET.x + ((i + 0.5) / N_WALL - 0.5) * 2 * (PORTAL.half + 4) + (hh(i, 53) - 0.5) * 6;
  const y0 = SNOUT.cliff + 0.75 * r, z0 = SNOUT.z - 1 - 0.9 * r * (0.8 + 0.4 * hh(i, 55)), yw = floodLevel(SNOUT.z, 1) - 0.3 * r;
  const p = smooth((k - 0.07 * i) / 0.5);
  return { at: [x + side * 4 * p, y0 + (yw - y0) * p ** 1.5, z0 + 18 * p + 26 * p * p] as V3, rot: [1.7 * p * (0.8 + 0.4 * hh(i, 56)), (hh(i, 57) - 0.5) * 0.8, side * 0.5 * p] as V3, r, fallen: p, seed: 300 + i };
});

// ---------------- the slow water's bed (row 21): stones and sand settle out ----------------
/** a cut through the plain across a slow channel, between the road and the glacier (no river or flood near): `at` is
 *  the cut's floor (the bed's base) under the channel's middle, the water `depth` m deep over it and its top 0.3 m
 *  under the banks; the channel `half` m either side, running `back` m north; the cut face (facing +z, south) spans
 *  `W` m either side; the plain is cut away `front` m south of it */
export const BOTN = { at: [530, -3.7, -450] as V3, half: 7, depth: 3.4, W: 40, front: 30, back: 300 };
export const N_GRAIN = 64;
/** the bed's top (m above the cut's floor) at x after u seconds: the settled sand builds it up */
export const botnBed = (x: number, u: number) => 0.18 + 0.6 * smooth(u / 3.2) * (0.85 + 0.15 * Math.sin(x * 1.3 + 0.4));
const grain = (i: number) => {
  const stone = i < 16, r = stone ? 0.1 + 0.1 * hh(i, 61) : 0.025 + 0.035 * hh(i, 61);
  // (stones sink fast, sand slowly; the sand starts in the upper water, where the current held it longest)
  return { x0: (hh(i, 62) - 0.5) * 2 * (BOTN.half - 1), y0: stone ? 1.0 + (BOTN.depth - 1.25) * hh(i, 63) : 1.8 + (BOTN.depth - 2.0) * hh(i, 63), r, v: 0.5 + 9 * r, drift: 0.35, stone };
};
/** grain i (the first 16 stones, the rest sand) u seconds after the water slows: it sinks (bigger ones faster) and
 *  drifts a little downstream until it lands on the bed, then lies there (the sand that follows may cover it) */
export const settleAt = (i: number, u: number) => {
  const g = grain(i), fall = (t: number) => g.y0 - g.v * t, xAt = (t: number) => g.x0 + g.drift * t;
  let land = 0;
  const above = (t: number) => fall(t) - g.r > botnBed(xAt(t), t);
  while (land < 6 && above(land)) land += 1 / 120;
  for (let lo = Math.max(0, land - 1 / 120), k = 0; k < 24 && land > 0; k++) { const mid = (lo + land) / 2; if (above(mid)) lo = mid; else land = mid; } // to the touch
  const t = Math.min(Math.max(0, u), land);
  return { at: [xAt(t), u >= land ? fall(land) : fall(t), -0.4 - 1.4 * hh(i, 64)] as V3, r: g.r, landed: u >= land, stone: g.stone };
};

// ---------------- faces per row (cast.ts); story.ts times each change to its word (ShotDef.swap) ----------------
export type Faces = { kari: Expr; soley: Expr; kariLook?: number; soleyLook?: number; kariY?: number; soleyY?: number; bottle?: boolean };
/** who looks how in the back seat for Skotlisti row `row`; `late` = after the shot's face change (its swap word) */
export const FACES = (row: number, late: boolean): Faces => {
  switch (row) {
    case 12: return { kari: "grin", soley: "whistle", soleyLook: -1, bottle: true }; // "vatn er mjúkt!": Kári pours, doubting
    // Sóley, forvitin: whistling (the Skotlisti's `whistle`), then wide-eyed on "grjótið?" (`curious`: open eyes, so
    // they can be seen on the window; a logged deviation), looking up and out of it
    case 17: return { kari: "smile", soley: late ? "curious" : "whistle", soleyLook: 1, soleyY: -0.3 };
    case 28: return { kari: late ? "shock" : "whistle", soley: "smile", kariLook: -1, kariY: late ? 0 : 2 }; // thinking -> it dawns on "brúna"
    default: return { kari: "grin", soley: "whistle", soleyLook: -1 };
  }
};

// ---------------- today: the car on the Ring Road ----------------
/** the car drives east along the south lane at 22 m/s (80 km/h); at film time t it is at x = CAR.x0 + CAR.v t */
export const CAR = { x0: -1400, v: 22, z: ROAD_Z + 1.8 };
export const carX = (t: number) => CAR.x0 + CAR.v * t;
/** the car's ground point at film time t: on the south lane, on the road's top */
export const carAt = (t: number): V3 => { const x = carX(t); return [x, roadY(x), CAR.z]; };
/** the car in shot s at frame f: staged at x = s.carX on the shot's first frame (where its view needs it, e.g. the
 *  glacier nearest), then on at its speed; unstaged, on film time */
export const carOf = (s: ShotDef, f: number): V3 => {
  if (s.carX === undefined) return carAt(f / FPS);
  const x = s.carX + (CAR.v * (f - s.a)) / FPS;
  return [x, roadY(x), CAR.z];
};

// ---------------- the cliff (berg): a basalt face with a crack; the flake that spalls off ----------------
/** the cliff set, off the plain: the face stands at z = BERG.z (facing +z), its foot on a talus falling away south */
export const BERG: V3 = [-9000, 0, 8000];
/** the talus in front of the face: y at (x, z) (it falls away from the foot, 0.55 m per m) */
export const talusY = (_x: number, z: number) => BERG[1] - 0.55 * Math.max(0, z - BERG[2]);
/** the flake at rest: its centre (world; its front flush with the face round it), half size (w, h, thickness) */
export const FLAKE = { c: [BERG[0] + 1.5, BERG[1] + 3.7, BERG[2] - 0.06] as V3, hw: 0.85, hh: 1.15, ht: 0.22 };
/** the flake's outline around its centre (x, y in m, counter-clockwise): a jagged, roughly squared slab, s = scale */
export const flakeOutline = (s = 1): [number, number][] => Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), sq = 1 / Math.max(Math.abs(c) ** 4 + Math.abs(sn) ** 4, 1e-6) ** 0.25;
  const j = 0.84 + 0.2 * hh(i, 41);
  return [c * sq * FLAKE.hw * j * s, sn * sq * FLAKE.hh * j * s] as [number, number];
});
/** is (x, y) (around the flake's centre) inside its outline at scale s? */
export const inFlake = (x: number, y: number, s = 1) => {
  const P = flakeOutline(s);
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; }
  return c;
};
const FLAKE_N = 4;
/** the flake u seconds after it spalls (u <= 0: in the cliff): tilts out about its foot, falls, strikes the talus and
 *  breaks into FLAKE_N pieces that hop down it. at = the centre of each piece; rot = each one's [x, z] rotation */
export const flakeAt = (u: number) => {
  const [cx, cy, cz] = FLAKE.c, rest = { at: [FLAKE.c] as V3[], rot: [[0, 0]] as [number, number][], pieces: 1, y: cy };
  if (u <= 0) return rest;
  const TILT = 0.3;
  if (u < TILT) { // hinged on its foot, the top swings out
    const a = 0.9 * (u / TILT) ** 2, foot = cy - FLAKE.hh;
    return { ...rest, at: [[cx, foot + FLAKE.hh * Math.cos(a), cz + FLAKE.hh * Math.sin(a)] as V3], rot: [[a, 0] as [number, number]] };
  }
  const tf = u - TILT, foot = cy - FLAKE.hh, y0 = foot + FLAKE.hh * Math.cos(0.9), z0 = cz + FLAKE.hh * Math.sin(0.9);
  const fall = (t: number): V3 => [cx + 0.3 * t, y0 - 4.9 * t * t, z0 + 1.6 * t];
  // when it strikes: the first time its lowest point (~ its half thickness under the centre) meets the talus
  let ti = 0;
  while (ti < 3) { const p = fall(ti); if (p[1] - 0.3 <= talusY(p[0], p[2])) break; ti += 1 / 240; }
  if (tf < ti) { const p = fall(tf); return { ...rest, at: [p], rot: [[0.9 + 3.2 * tf, 0.6 * tf] as [number, number]], y: p[1] }; }
  const hit = fall(ti), th = tf - ti, at: V3[] = [], rot: [number, number][] = [];
  for (let k = 0; k < FLAKE_N; k++) {
    // each piece hops on from the foot where it broke: 3 bounces, each lower and shorter, short down the slope and
    // wide across it, then lies still (they spread side by side over the talus, "í mola", under the caption band)
    const vz = 0.9 + 0.7 * hh(k, 21), vx = (hh(k, 22) - 0.5) * 4.0, h0 = 0.55 + 0.4 * hh(k, 23);
    let t = th, h = h0, d = 0, x = hit[0], z = hit[2];
    for (let b = 0; b < 3 && t > 0; b++) {
      const T = 2 * Math.sqrt((2 * h) / 9.8), s = Math.min(t, T);
      x += vx * s * 0.6 ** b; z += vz * s * 0.6 ** b;
      d = s < T ? 4 * h * (s / T) * (1 - s / T) : 0;
      t -= s; h *= 0.4;
    }
    at.push([x, talusY(x, z) + 0.14 + d, z]);
    rot.push([(th * (4 + 3 * hh(k, 24))) % 6.283, (th * (2 * hh(k, 25) - 1)) % 6.283]);
  }
  return { at, rot, pieces: FLAKE_N, y: hit[1] };
};

// ---------------- the yard (skafl): a red house, the wind from the west, the drift in its lee ----------------
export const SKAFL: V3 = [9000, 0, 8000];
/** the house's footprint (width along x, depth along z, wall height), front (door) facing +z */
export const HOUSE = { w: 9, d: 7, h: 3.6 };
/** the lee drift: from the house's east wall out to `len` m, `h` m high against the wall at full size */
export const DRIFT = { len: 15, h: 2.9 };

// ---------------- the cutaways ----------------
/** under Vatnajökull (row 4-6): a cut through the ice and the bed, off the plain; the cut face at z = SNEID.z */
export const SNEID: V3 = [0, 0, 9000];
/** the cutaway's geometry in its own frame: the painted middle's half width (the cut runs on to `wide` either side),
 *  the ice's thickness, the bed's depth, how far back it all goes, the vent's x, the lake's x range, the melted cavity
 *  over the vent (radius, height) and how far the water lifts the shelf */
export const ICE_CUT = { half: 150, wide: 700, ice: 62, bed: 220, depth: 1800, vent: -48, lake0: -8, lake1: 92, cavR: 30, cavH: 24, lift: 30, sag: 26, chamber: [-62, 40, 13] as V3 };
/** under the road today (row 27): a pit dug north of the road's middle (z from -pit to ROAD_Z) and the block south of it
 *  (to +back), cut along the road's middle: the cut face (facing north, -z) shows the road and the sediment under it */
export const LOG = { x: -520, half: 15, pit: 34, back: 30, depth: 14 };

// ---------------- shots ----------------
export type Scene = "hlaup" | "jokull" | "bill" | "berg" | "skafl" | "sandur" | "bord";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-02.md) this shot stages */
  row?: number;
  /** the word the shot cuts on (story.build) */
  anchor?: { word: string; nth: number; lead: number };
  /** the frames [f0, f1] the shot's ramps (flood, bridge, wall, melt, crack, frost, ice, drift) run over, each on a word
   *  (story.build); unset, they run over the whole shot. `slow` always runs over the whole shot (flowT integrates it) */
  ramp?: [number, number];
  /** the frame the shot's face changes (rows 17, 28: FACES' late), on its word */
  swap?: number;
  /** a scene's second set: the bridge close up (hlaup), the slow water's bed (hlaup), the cut under the ice (jokull),
   *  the pit under the road (sandur) */
  set?: "bru" | "botn" | "sneid" | "log";
  /** the ice wall at the outlet breaking over the shot (0..1, row 7) */
  wall?: [number, number];
  /** the flood slowing and spreading on the flat sand over the shot (0..0.85, row 20; the water's motion runs on flowT) */
  slow?: [number, number];
  /** the lens is in the car's cabin: its glass and front seats are dropped (bill) */
  inside?: boolean;
  /** stage the car at this x on the shot's first frame (carOf); else it runs on film time */
  carX?: number;
  /** the flood's size over the shot (0 = the river before it, 1 = the peak); hlaup only */
  flood?: [number, number];
  /** the bridge breaking away over the shot (0 standing .. 1 gone) */
  bridge?: [number, number];
  /** the cutaway under the ice: the lake filling and the shelf lifting (0..1), and the cracks running (0..1) */
  melt?: [number, number]; crack?: [number, number];
  /** the cliff: frost creeping (0..1), the water in the crack freezing and swelling (0..1), the frame it spalls */
  frost?: [number, number]; ice?: [number, number]; spall?: number;
  /** the frame the flood jolts its bergs (row 10, on "berast"): a surge rolls and lifts them */
  bump?: number;
  /** the yard: the drift's size (0..1) and the wind (1 = skafrenningur) */
  drift?: [number, number]; wind?: number;
  /** fog distances x this (the aerials see further) */
  clear?: number;
};

/** the default key per scene and set (X1, review 2): camera-relative (shotSun), from beside or behind the lens's
 *  shoulder and 22-32 degrees up, so what faces the lens is lit and day shade stays an accent on the far faces, as in
 *  the pilot; the cabin's is the low window light. A shot's own sunAz / sunEl override it */
export const KEYS: Record<Scene | NonNullable<ShotDef["set"]>, { az: number; el: number }> = {
  hlaup: { az: -115, el: 26 }, bru: { az: 120, el: 26 }, botn: { az: -120, el: 32 }, jokull: { az: 110, el: 24 }, sneid: { az: 115, el: 26 },
  bill: { az: 100, el: 12 }, berg: { az: 105, el: 24 }, skafl: { az: -115, el: 28 }, sandur: { az: 125, el: 28 }, log: { az: 120, el: 32 },
  bord: { az: 115, el: 26 },
};
/** the key of shot s (az, el; shotSun's camera-relative degrees) */
export const keyOf = (s: ShotDef) => {
  const k = KEYS[s.set ?? s.scene];
  return s.sunAz === undefined && s.sunEl === undefined ? k : { az: s.sunAz ?? k.az, el: s.sunEl ?? k.el };
};

/** story state of shot s at frame f */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const kr = s.ramp ? clamp01((f - s.ramp[0]) / Math.max(1, s.ramp[1] - s.ramp[0])) : k;
  const lerp = (r?: [number, number]) => (r ? r[0] + (r[1] - r[0]) * kr : 0);
  // the water's own clock: film time, held back by the slowing (the integral of slowFactor over the shot so far)
  const d = Math.min(Math.max(0, f - s.a), n), [s0, s1] = s.slow ?? [0, 0];
  const flowT = (s.a + d - 0.85 * (s0 * d + ((s1 - s0) * d * d) / (2 * n)) + Math.max(0, f - s.a - n) * slowFactor(s1)) / FPS;
  return {
    wall: lerp(s.wall), slow: s.slow ? s.slow[0] + (s.slow[1] - s.slow[0]) * k : 0, flowT, inside: s.inside ?? false, late: s.swap !== undefined && f >= s.swap,
    k, flood: lerp(s.flood), brk: lerp(s.bridge), melt: lerp(s.melt), crack: lerp(s.crack),
    frost: lerp(s.frost), ice: lerp(s.ice), spall: s.spall === undefined ? -1 : (f - s.spall) / FPS,
    bump: s.bump === undefined ? -1 : (f - s.bump) / FPS,
    drift: lerp(s.drift), wind: s.wind ?? (s.scene === "skafl" ? 1 : 0),
    today: s.scene === "bill" || s.scene === "sandur",
  };
};
