// Kafli 1 (Heimaey 1973): the world's contract, pure (no three.js): the geography, the eruption (lavaFront, fissure,
// the lava lobe), the hose crews, the boats, the shot definition and a shot's story state. story.ts builds the timeline
// on top of it and re-exports all of it; build / cast / world / deck read the world from here.
import type { Light } from "../../shared/look/lights";
import { STOFA_SPOTS } from "../../shared/sets/stofa-geo";
/** the lights Kafli 1 uses (the shared presets also hold later chapters' ones) */
export type K1Light = Extract<Light, "day" | "golden" | "night" | "eruption">;

export const FPS = 30;
export type V3 = [number, number, number];
import { clamp01, smooth } from "../../shared/math";
export { clamp01, smooth };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// ---------------- the place (metres; x east, z south, y up; sea level y = 0) ----------------
/** quay / town ground height above the sea */
export const LAND_Y = 2.5;
/** the harbour mouth: the gap between the two breakwater heads, opening east */
export const HARBOUR_MOUTH: V3 = [315, 0, -168];
/** the quay line along the harbour's south shore (z), from x0 to x1 */
export const QUAY = { z: -40, x0: -330, x1: 250 };
/** the town's streets: the east-west ones (z) and the north-south ones (x) (moved here from build.ts, Kafli 7) */
export const STREETS_Z = [0, 50, 100, 150], STREETS_X = [-160, -80, 0, 80, 160];
/** Eldfell's vent (the 1973 cone grows here) and the north-south fissure through it, east of the town */
export const ELDFELL: V3 = [520, LAND_Y, 60];
/** Eldfell's base radius and height (the full 1973 cone, and today) */
export const ELDFELL_R = 140, ELDFELL_H = 110;
export const FISSURE = { x: 520, z0: -55, z1: 450 };
export const HELGAFELL: V3 = [170, LAND_Y, 440];
/** Heimaklettur: the massif north of the harbour (footprint centre, half extents, height) */
export const HEIMAKLETTUR = { x: 20, z: -335, ax: 330, az: 100, h: 190 };
/** where young Amma stands in the street the night the ground tears (the sampler's nott shot) */
export const AMMA_STREET: V3 = [44, LAND_Y, 50.82];
/** Amma's living room today (the shared set stofa): a set far off the island (the window shows a painted Heimaey) */
export const STOFA: V3 = [0, 0, 4000];

/** the living room (the shared set stofa, placed at STOFA): Amma in her armchair front and centre, the kids standing
 *  either side just behind her; the old photo she holds, for the close-up (row 4); Sóley's spot for the hug (row 30) */
const inStofa = (p: V3): V3 => [STOFA[0] + p[0], STOFA[1] + p[1], STOFA[2] + p[2]];
export const SOLEY_SPOT: V3 = inStofa(STOFA_SPOTS.soley);
export const KARI_SPOT: V3 = inStofa(STOFA_SPOTS.kari);
export const AMMA_SOFA: V3 = inStofa(STOFA_SPOTS.amma);
export const PHOTO: V3 = inStofa(STOFA_SPOTS.photo);
export const HUG_SPOT: V3 = inStofa(STOFA_SPOTS.hug);
/** Amma's bedroom window, 1973 (row 5), a small set off the island: the house's outer wall faces east (+x) through WIN;
 *  the room floor is at WIN's height and the sill 1.0 m above it */
export const WIN: V3 = [0, 0, -4000];
/** young Amma's face at the open window, just inside the wall */
export const WIN_AMMA: V3 = [WIN[0] - 0.5, WIN[1] + 1.38, WIN[2]];
/** the fishing boat's hold (row 7), a small set off the island: floor centre */
export const HOLD: V3 = [4000, 0, 0];
/** young Amma's face, sitting wrapped in a blanket on a crate near the lens */
export const HOLD_AMMA: V3 = [HOLD[0], HOLD[1] + 1.11, HOLD[2] + 1.1];
/** the hold's oil lamp (its glass), hanging just off Amma's right shoulder: her warm key light */
export const HOLD_LAMP: V3 = [HOLD[0] + 0.85, HOLD[1] + 1.62, HOLD[2] + 0.95];

/** the two breakwaters' centre lines (x, z), from the root to the head; the crest is 4.5 m up, 6 m wide */
export const MOLE_W: [number, number][] = [[245, QUAY.z], [268, -80], [292, -122], [300, -142]];
export const MOLE_E: [number, number][] = [[372, -262], [352, -222], [330, -194]];
export const MOLE_CREST = 4.5;
export const QUAY_Z = QUAY.z;
/** a point on a breakwater's crest: u 0..1 along its centre line from the root, v metres across (+ = to the left of the
 *  direction of travel) */
export const onMole = (pts: [number, number][], u: number, v = 0): [number, number] => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), L = segs.reduce((a, b) => a + b, 0);
  let k = Math.max(0, Math.min(1, u)) * L, i = 0;
  while (i < segs.length - 1 && k > segs[i]) { k -= segs[i]; i++; }
  const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], t = k / segs[i], dx = (x1 - x0) / segs[i], dz = (z1 - z0) / segs[i];
  return [x0 + (x1 - x0) * t + dz * v, z0 + (z1 - z0) * t - dx * v];
};
/** the storm's calm water (row 29): the harbour basin inside the quay, the west breakwater, the mouth line between the
 *  two heads, and Heimaklettur's shore; it never reaches past the mouth onto the open sea */
export const CALM_BASIN: [number, number][] = [[-330, QUAY.z], ...MOLE_W, MOLE_E[MOLE_E.length - 1], [300, -240], [-330, -240]];

// ---------------- the eruption ----------------
/** where the lava front stopped: 100 m short of the harbour mouth */
export const LAVA_STOP = 100;
/** how far the front is from the mouth when it starts to threaten the harbour (u = 0) */
export const LAVA_FAR = 320;
/** the lava front's distance from the harbour mouth (m) for advance u: 0 = just out of the vent area, 1 = stopped
 *  100 m short. Creeps (smoothstep), never passes the stop. Task 7 maps its shots' frames onto u. */
export const lavaFront = (u: number) => LAVA_STOP + (LAVA_FAR - LAVA_STOP) * (1 - smooth(u));
/** fire-fountain height along the fissure (m) t seconds after the ground tears open: nothing before, a fast climb
 *  over ~1.2 s, then a roaring, pulsing curtain (~60-80 m). */
export const fissure = (t: number) => {
  if (t <= 0) return 0;
  const rise = easeOut(t / 1.2), burst = 1 + 0.25 * Math.exp(-((t - 1.3) ** 2) / 0.5);
  return 70 * rise * burst * (0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1));
};
/** the lava lobe, from the vent toward the harbour mouth, for front distance D (lavaFront): its axis (unit, xz),
 *  length from the vent to the tip, half width, and the tip itself */
export const lavaLobe = (D: number) => {
  const dx = HARBOUR_MOUTH[0] - ELDFELL[0], dz = HARBOUR_MOUTH[2] - ELDFELL[2], L = Math.hypot(dx, dz);
  const ax = dx / L, az = dz / L, len = Math.max(0, L - D);
  return { ax, az, len, half: 95, tip: [ELDFELL[0] + ax * len, ELDFELL[2] + az * len] as [number, number] };
};

/** the hose men's line on the lobe's west flank (the side facing the town) for front distance D: the flank point at
 *  fraction k of the lobe's length, the unit vector out of the lava toward the town (o), and the axis (a) */
export const flankAt = (D: number, k: number) => {
  const { ax, az, len, half } = lavaLobe(D), ox = az, oz = -ax; // -perp: out of the lobe, toward the town
  const s = len * k;
  return { x: ELDFELL[0] + ax * s + ox * half, z: ELDFELL[2] + az * s + oz * half, ox, oz, ax, az };
};

/** the lava's thickness above the land, and its edge profile: height (m, from -3 under the sea / ground) at distance
 *  dEdge inside the lobe's edge; the front and flanks rise steeply over ~26 m (build.ts LavaLobe uses this) */
export const LAVA_T = 20;
export const lavaHeight = (dEdge: number) => -3 + (LAND_Y + 3 + LAVA_T) * Math.min(1, Math.max(0, dEdge) / 26) ** 0.55;
/** how far inside the edge the wall reaches (absolute) height y (inverse of lavaHeight) */
export const lavaInset = (y: number) => 26 * clamp01((y + 3) / (LAND_Y + 3 + LAVA_T)) ** (1 / 0.55);
/** points along the lobe's front and flanks (x, z), front first: for steam and glow where the edge meets the sea */
export const lobeEdge = (D: number, n = 24): [number, number][] => {
  const { ax, az, len, half } = lavaLobe(D), px = -az, pz = ax, out: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const w = (i / n) * 2 - 1, s = len - 45 * w * w; out.push([ELDFELL[0] + ax * s + px * w * half, ELDFELL[2] + az * s + pz * w * half]); }
  for (let i = 1; i <= n / 2; i++) for (const sd of [-1, 1]) { const s = len - 45 - (i / (n / 2)) * (len - 45 + 40); out.push([ELDFELL[0] + ax * s + px * sd * half, ELDFELL[2] + az * s + pz * sd * half]); }
  return out;
};

// ---------------- the hose crew (slongur) ----------------
/** where the camera stands for the hose shots: on the town side of the west flank, at hose height */
const CREW_K = 0.56;
/** the hose crew for front distance D, laid out in the flank's frame (u along the lobe axis from flankAt(D, CREW_K),
 *  v out from the wall's foot toward the town): each man's feet (x, z), the way he faces (toward the wall) and the point
 *  on the wall face his jet hits, 3-8 m up. world.ts cools the crust around the hits (storknun). */
export const hoseCrew = (D: number) => {
  const f = flankAt(D, CREW_K);
  const W = (u: number, v: number): [number, number] => [f.x + f.ax * u + f.ox * v, f.z + f.az * u + f.oz * v];
  // [u, v, hit height above the land, hit u]: the men spray diagonally ahead along the wall, so every jet lands in frame
  return ([[-2.0, 13.9, 4.0, 8], [2.4, 10.8, 6.8, 13], [6.0, 8.6, 3.8, 18.5], [9.8, 7.4, 7.2, 24]] as const).map(([u, v, hy, hu]) => {
    const [x, z] = W(u, v), [hx, hz] = W(hu, -lavaInset(LAND_Y + hy)); // on the wall face at that height
    return { x, z, face: [-f.ox, -f.oz] as [number, number], hit: [hx, LAND_Y + hy, hz] as V3 };
  });
};
/** the hose shot's camera: behind the crew at hose height, the wall rising on the right */
export const hoseCam = (D: number): { pos: V3; look: V3 } => {
  const f = flankAt(D, CREW_K);
  const W = (u: number, v: number, y: number): V3 => [f.x + f.ax * u + f.ox * v, y, f.z + f.az * u + f.oz * v];
  return { pos: W(-6.8, 19.0, LAND_Y + 1.15), look: W(10, 2, LAND_Y + 7.3) };
};

/** the hook's crew (row 1): six men in a line receding along the wall's foot toward Eldfell, each spraying the face a
 *  little further on (same shape as hoseCrew, laid out from flankAt(D, CREW_K)) */
export const hookCrew = (D: number) => {
  const f = flankAt(D, CREW_K);
  const W = (u: number, v: number): [number, number] => [f.x + f.ax * u + f.ox * v, f.z + f.az * u + f.oz * v];
  return ([[2.0, 13.9, 4.0, -8], [-2.4, 10.8, 6.8, -13], [-6.0, 8.6, 3.8, -18.5], [-9.8, 7.4, 7.2, -24], [-14.5, 6.6, 5.2, -29], [-19.5, 6.2, 6.4, -34]] as const).map(([u, v, hy, hu]) => {
    const [x, z] = W(u, v), [hx, hz] = W(hu, -lavaInset(LAND_Y + hy));
    return { x, z, face: [-f.ox, -f.oz] as [number, number], hit: [hx, LAND_Y + hy, hz] as V3 };
  });
};
/** a long hose line for the wide shots: n men along the west flank between fractions k0 and k1 of the lobe's length,
 *  6-16 m out from the wall's foot, each jet landing 3-8 m up the wall a little ahead of him (same shape as hoseCrew) */
export const hoseLine = (D: number, n: number, k0: number, k1: number, seed = 1, dir: 1 | -1 = 1) => {
  const out: ReturnType<typeof hoseCrew> = [];
  for (let i = 0; i < n; i++) {
    const r = (j: number) => { const v = Math.sin((i + 1) * 127.1 + (seed + j) * 311.7) * 43758.5453; return v - Math.floor(v); };
    const f = flankAt(D, k0 + ((k1 - k0) * (i + 0.5)) / n), v = 6 + 10 * r(1), hy = 3 + 5 * r(2), ahead = dir * (4 + 6 * r(3));
    const inset = lavaInset(LAND_Y + hy);
    out.push({ x: f.x + f.ox * v, z: f.z + f.oz * v, face: [-f.ox, -f.oz], hit: [f.x + f.ax * ahead - f.ox * inset, LAND_Y + hy, f.z + f.az * ahead - f.oz * inset] });
  }
  return out;
};

// ---------------- boats (pure: World poses the fleet, the cast boards it, cameras follow it) ----------------
export type BoatPose = { x: number; z: number; yaw: number; moving: boolean };
export const N_BOATS = 10;
/** the evacuation route: quay -> across the basin -> the harbour mouth -> out to sea */
const ROUTE: [number, number][] = [[-120, -62], [60, -88], [210, -128], [HARBOUR_MOUTH[0], HARBOUR_MOUTH[2]], [420, -230], [560, -300]];
const along = (u: number): [number, number, number] => {
  const segs = ROUTE.length - 1, x = Math.max(0, Math.min(segs - 1e-6, u * segs)), i = Math.floor(x), k = x - i;
  const [x0, z0] = ROUTE[i], [x1, z1] = ROUTE[i + 1];
  return [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, Math.atan2(-(z1 - z0), x1 - x0)];
};
/** how boat i rides the water: waterline height, roll and pitch (radians) */
export const boatMotion = (b: BoatPose, i: number, t: number) => ({
  y: b.moving ? -0.1 : 0.05,
  roll: (b.moving ? 0.05 : 0.015) * Math.sin(t * 1.3 + i * 1.7),
  pitch: (b.moving ? 0.03 : 0.008) * Math.sin(t * 0.9 + i * 2.3),
});
/** how the boats lie: "flee" = the first night's evacuation out through the mouth (hofn), "anchor" = five boats at
 *  anchor in the basin (hraun), "home" = boat 0 sails in through the mouth at dawn (row 26), "pump" = boat 0 lies at the
 *  front of the lava as the pump ship (row 22); every other boat is moored along the quay */
export type BoatMode = "flee" | "anchor" | "home" | "pump" | "moor";
/** the pump ship (row 22): moored broadside to the stopped front, 14 m off its edge beside the tip, hoses up the face */
export const PUMP_SHIP = (() => {
  const { ax, az, tip } = lavaLobe(LAVA_STOP), px = -az, pz = ax;
  return { x: tip[0] + ax * 14 - px * 14, z: tip[1] + az * 14 - pz * 14, yaw: Math.atan2(-pz, px) };
})();
/** the way home: from the open sea in through the harbour mouth toward the quay */
const HOME: [number, number][] = [[470, -250], [HARBOUR_MOUTH[0] + 20, HARBOUR_MOUTH[2] - 8], [230, -128], [120, -96]];
const homeAt = (s: number): [number, number, number] => {
  let k = Math.max(0, s);
  for (let i = 0; i < HOME.length - 1; i++) {
    const [x0, z0] = HOME[i], [x1, z1] = HOME[i + 1], l = Math.hypot(x1 - x0, z1 - z0);
    if (k <= l || i === HOME.length - 2) { const u = Math.min(1, k / l); return [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, Math.atan2(-(z1 - z0), x1 - x0)]; }
    k -= l;
  }
  return [HOME[0][0], HOME[0][1], 0];
};
/** where boat i is in a scene at film time t: moored along the quay, under way out of the harbour (hofn), at anchor
 *  (hraun), sailing home or pumping. mode defaults by scene; t0 = the shot's first second (the boat home starts there,
 *  just outside the mouth, and makes 3.6 m/s) */
export const boatsAt = (scene: Scene, t: number, mode?: BoatMode, t0 = 0): BoatPose[] => {
  const m: BoatMode = mode ?? (scene === "hofn" ? "flee" : scene === "hraun" ? "anchor" : "moor");
  const out: BoatPose[] = [];
  for (let i = 0; i < N_BOATS; i++) {
    if (m === "flee") {
      const [x, z, yaw] = along(0.18 + 0.075 * i + t * 0.0045);
      out.push({ x: x + 6 * Math.sin(i * 2.1), z: z + 5 * Math.cos(i * 1.7), yaw, moving: true });
    } else if (m === "anchor" && i < 5) { // at anchor in the basin, between the lens and the harbour mouth
      const [x, z, yaw] = ([[257, -188, 0.6], [283, -177, 0.25], [292, -158, 0.95], [303, -196, 0.45], [268, -146, 1.25]] as const)[i];
      out.push({ x, z, yaw, moving: false });
    } else if (m === "home" && i === 0) {
      const [x, z, yaw] = homeAt(138 + 3.6 * (t - t0));
      out.push({ x, z, yaw, moving: true });
    } else if (m === "pump" && i === 0) { // the pump ship, moored off the lava front inside the harbour
      out.push({ ...PUMP_SHIP, moving: false });
    } else {
      const row = i % 3 === 2 ? 1 : 0, x = -250 + i * 46 + 6 * Math.sin(i * 1.3);
      out.push({ x, z: QUAY.z - 3.3 - row * 5.6, yaw: i % 2 ? Math.PI : 0, moving: false });
    }
  }
  return out;
};
/** the boats of shot s at frame f: the one pose the hulls, their crews and their wakes all share (world.ts computes it
 *  once per frame and hands it to the fleet and to the cast) */
export const boatsFor = (s: ShotDef, f: number) => boatsAt(s.scene, f / FPS, s.boats, s.a / FPS);
// ---------------- shots ----------------
export type Scene = "stofa" | "nott" | "hofn" | "hraun" | "slongur" | "idag" | "bord";
export type ShotDef = {
  id: number; a: number; b: number; light: K1Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** eruption light: the world point the fire key comes from (default: the fissure level with the look target, or
   *  Eldfell's vent once the cone stands). Put it off the lens axis for an orange rim / back light. */
  keyFrom?: V3;
  /** film frame the fissure tears open (fountains = fissure((f - fissureAt) / FPS)); omitted = no fissure */
  fissureAt?: number;
  /** lava advance u (lavaFront) at the shot's first and last frame; omitted = no 1973 lava */
  lava?: [number, number];
  /** how far the hosed front has cooled and darkened, 0..1 */
  cool?: number;
  /** ash fall, 0..1. world.ts: above 0.05 the ash layer lies on every roof; above 0.5 the island ground turns to black
   *  tephra too (the streets and fields of the weeks after the first night). Today's scenes never show ash. */
  ash?: number;
  /** Eldfell's 1973 cone: 0 (the first night, none yet) .. 1 (full height) */
  cone?: number;
  // ---- Task 7: the timeline (story.build sets these per Skotlisti row) ----
  /** the Skotlisti row (handrit/kafli-01.md) this shot stages; a row can take more than one shot */
  row?: number;
  /** the word the shot cuts on: a = frameOf(wordAt(words, word, nth)) - lead (story.build) */
  anchor?: { word: string; nth: number; lead: number };
  /** a small set built for one row, shown instead of the island: Amma's bedroom window (row 5), the boat's hold (7) */
  set?: "window" | "hold";
  /** how the boats lie (default by scene, see boatsAt) */
  boats?: BoatMode;
  /** lit-window glow at night (default 1.6; the sleeping town is darker) */
  windows?: number;
  /** frames [f0, f1]: the hosed front cools into a dark wall over them (cool spots grow along the lava front) */
  frontCool?: [number, number];
  /** a storm over today's island, 0..1: grey sky and sea, waves breaking on the lava wall (row 29) */
  storm?: number;
  /** frames [f0, f1]: today's new land is outlined in yellow, drawn on over them (row 27) */
  outline?: [number, number];
  /** frame the 100 m gap between the lava front and the harbour mouth is measured from (row 25) */
  gap?: number;
  /** the lava front wall's even glow (default 0.7): a close-up turns it down so the crust plates and cracks read */
  wallGlow?: number;
  /** fog distances x this (default 1): the aerials see further */
  clear?: number;
};

/** story state of shot s at frame f */
export const stateOf = (s: ShotDef, f: number) => {
  const k = clamp01((f - s.a) / Math.max(1, s.b - s.a - 1));
  const u = s.lava ? s.lava[0] + (s.lava[1] - s.lava[0]) * k : -1;
  return {
    fis: s.fissureAt === undefined ? 0 : fissure((f - s.fissureAt) / FPS),
    open: s.fissureAt !== undefined && f >= s.fissureAt,
    lava: s.lava ? u : null, D: s.lava ? lavaFront(u) : null,
    cool: s.cool ?? 0, ash: s.ash ?? 0, cone: s.cone ?? 0,
    today: s.scene === "idag" || s.scene === "stofa",
    front: s.frontCool ? smooth((f - s.frontCool[0]) / Math.max(1, s.frontCool[1] - s.frontCool[0])) : 0,
    storm: s.storm ?? 0,
    outline: s.outline ? smooth((f - s.outline[0]) / Math.max(1, s.outline[1] - s.outline[0])) : 0,
    gap: s.gap === undefined ? 0 : smooth((f - s.gap) / 14),
    wallGlow: s.wallGlow ?? 0.7,
  };
};
