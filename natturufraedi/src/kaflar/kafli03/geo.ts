// Kafli 3 (Okjökull 2019): the world's contract, pure (no three.js): Ok's shape (a broad shield, a steeper scree ring
// below its crown, the crater with its lake), the ice cap that once covered the top and how it thinned to a few
// patches, the arrows that show the ice creeping, the line of hikers in the fog, the ring of about a hundred people
// round the stone, the two kids carrying the copper plaque to it, the plaque's words, the far land with Langjökull,
// where Sóley's room stands, the faces in it, and the shot definition with its story state. story.ts builds the
// timeline on top of it and re-exports it; build / props / cast / world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01, smooth, sm, hh, noise } from "../../shared/math";
export { clamp01, smooth };

export const FPS = 30;
export type V3 = [number, number, number];
/** the seed every Kafli 3 set is built with */
export const SEED = 3;

// ---------------- Ok (metres; x east, z south, y up; the summit's crown at y ~ 0) ----------------
/** the shield's slope (rise per metre) r m from the top: a gentle crown, a steeper scree ring below it (where the
 *  hikers climb), the long lower shield, and the highland plateau it stands on */
const slopeAt = (r: number) => 0.02 + 0.33 * sm(430, 700, r) * (1 - sm(1250, 1650, r)) + 0.085 * sm(1300, 2600, r) * (1 - sm(5200, 7600, r));
const STEP = 10, NPROF = 2400;
const PROF = (() => { const out = new Float64Array(NPROF + 1); let h = 0; for (let i = 1; i <= NPROF; i++) { h -= slopeAt((i - 0.5) * STEP) * STEP; out[i] = h; } return out; })();
/** the shield's height r m from the top (no lumps, gullies or crater) */
export const okProfile = (r: number) => { const x = Math.min(r, (NPROF - 1) * STEP) / STEP, i = Math.floor(x), t = x - i; return PROF[i] * (1 - t) + PROF[i + 1] * t; };
/** the crater on the top: its middle, radius and depth; its lake's level */
export const CRATER = { x: 190, z: -250, r: 165, depth: 24 };
export const LAKE_Y = okProfile(Math.hypot(CRATER.x, CRATER.z)) - CRATER.depth + 9;
/** Ok's ground at (x, z): the shield, rubble mounds on the crown, radial gullies down the flanks (V-shaped, so their
 *  creases take the ink), the crater bowl and its sharp rim */
/** the bearing (from the top) of the spur the hikers climb (HIKE.th) */
const HIKE_TH = 2.42;
export const okHeight = (x: number, z: number) => {
  const r = Math.hypot(x, z), th = Math.atan2(z, x);
  let h = okProfile(r);
  h += 2.2 * noise(x * 0.9, z * 0.9) * sm(0, 120, r) + 0.6 * noise(x * 3.1 + 7, z * 3.1);
  h += 7 * noise(x * 0.011 + 4, z * 0.011 - 2) * (1 - sm(500, 1000, r));
  const env = sm(750, 1900, r) * (1 - sm(5500, 8000, r)), ph = th * 6.5 + 1.1 * Math.sin(r * 0.0016) + 0.3 * Math.sin(th * 17);
  h -= env * (16 * (1 - Math.abs(Math.sin(ph))) ** 2 + 5 * (1 - Math.abs(Math.sin(ph * 2.3 + 1))) ** 3);
  // the spur the hikers climb: a rounded crest down the flank along the path's bearing
  const along = x * Math.cos(HIKE_TH) + z * Math.sin(HIKE_TH), across = -x * Math.sin(HIKE_TH) + z * Math.cos(HIKE_TH);
  h += 3.5 * Math.exp(-((across / 26) ** 2)) * sm(700, 950, along) * (1 - sm(1450, 1800, along));
  const d = Math.hypot(x - CRATER.x, z - CRATER.z) / CRATER.r;
  if (d < 1) h -= CRATER.depth * (1 - d * d) ** 1.4;
  h += 3.5 * Math.exp(-(((d - 1.05) / 0.18) ** 2));
  return h;
};

// ---------------- the ice cap (rows 7-9): Okjökull as it was, and how it went ----------------
/** the cap as it was (Okjökull in the 1980s, about 3 km2): its middle, radius (m) and the thickness scale (m) */
export const ICE = { cx: 110, cz: -170, R: 1050, H: 58 };
/** the hollows where the ice lasts longest (north-facing, in the crater's lee): [x, z, radius] */
const HOLLOWS: [number, number, number][] = [[230, -390, 170], [-180, -470, 150], [470, -150, 130], [-300, -120, 120], [60, -640, 130], [260, 170, 100]];
const lasts = (x: number, z: number) => HOLLOWS.reduce((a, [hx, hz, hr]) => a + Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (hr * hr)), 0);
/** the ice's thickness (m) at (x, z) when the cap is at size k (1 = the thick cap, 0 = gone): the dome thins from its
 *  edge in as k falls, the thin parts going first, so what is left last is a few patches in the hollows */
export const iceThick = (x: number, z: number, k: number) => {
  if (k <= 0) return 0;
  const r = Math.hypot(x - ICE.cx, z - ICE.cz) / ICE.R;
  if (r >= 1.3) return 0;
  const dome = Math.max(0, 1 - r * r) ** 0.35; // (a thick cap with steep margins: it ends in a low wall, not a feather)
  const keep = 0.75 * dome + (0.08 * noise(x * 0.12 + 11, z * 0.12) + 0.05 * noise(x * 0.4, z * 0.4 + 5)) * (0.4 + 0.6 * dome)
    + 0.06 * Math.max(-1, Math.min(1, -(z - ICE.cz) / ICE.R)) + 0.58 * lasts(x, z);
  return ICE.H * Math.max(0, keep - (1 - Math.min(1, k)) * 1.15);
};

/** the arrows lying on the cap that show the ice creeping out under its own weight (row 7) */
export const N_ARROWS = 8;
/** arrow i at film time t (s): where it lies (above the thick cap), its direction (unit, outward) and how far along
 *  its creep it is (u 0..1, for a fade at either end) */
export const arrowAt = (i: number, t: number) => {
  const a = (i / N_ARROWS) * Math.PI * 2 + 0.35 + 0.2 * (hh(i, 3) - 0.5), u = (0.1 + 0.7 * hh(i, 1) + 0.04 * t) % 1;
  const r = (0.34 + 0.4 * u) * ICE.R, x = ICE.cx + Math.cos(a) * r, z = ICE.cz + Math.sin(a) * r;
  return { at: [x, okHeight(x, z) + iceThick(x, z, 1) + 12, z] as V3, dir: [Math.cos(a), Math.sin(a)] as [number, number], u };
};

// ---------------- the walk up in the fog (row 1) ----------------
/** the path the hikers climb: from the south-west up a gully-side ridge toward the top; bearing `th` (from the top),
 *  the leader `s0` m along it at t = 0, `gap` m apart, at `speed` m/s */
export const HIKE = { th: HIKE_TH, r0: 1500, s0: 270, gap: 5.6, speed: 0.85 };
export const N_HIKERS = 16;
/** a point `s` m along the path (it starts r0 m from the top and winds a little) */
export const hikePath = (s: number): V3 => {
  const r = HIKE.r0 - s, side = 2.5 * Math.sin(s * 0.021) + 1.2 * Math.sin(s * 0.057 + 1); // (it keeps near the spur's crest)
  const x = Math.cos(HIKE.th) * r - Math.sin(HIKE.th) * side, z = Math.sin(HIKE.th) * r + Math.cos(HIKE.th) * side;
  return [x, okHeight(x, z), z];
};
/** hiker i (0 = the leader, highest) at film time t: where, and the stride phase */
export const hikerAt = (i: number, t: number) => {
  const s = HIKE.s0 + HIKE.speed * t - i * HIKE.gap - 0.6 * hh(i, 2);
  return { at: hikePath(s), s, phase: (hh(i, 5) + t * 0.9) % 1 };
};

// ---------------- the ceremony (row 4): the stone, the plaque, the ring of people, the two kids ----------------
const SX = -90, SZ = 140;
/** the big stone the plaque was fixed to: its foot's middle on the ground, its radius, and its face's outward
 *  direction (horizontal, unit: toward the south, a little east) */
export const STONE = { at: [SX, okHeight(SX, SZ), SZ] as V3, r: 0.75, n: [0.16, 0, 0.987] as V3 };
/** the stone's flat face for the plaque: how far out from its middle (m) */
export const STONE_FACE = 0.5;
/** the copper plaque on the stone's face: its middle (world), width and height (m), facing STONE.n */
export const PLAQUE = { at: [SX + 0.16 * STONE_FACE, okHeight(SX, SZ) + 0.8, SZ + 0.987 * STONE_FACE] as V3, w: 0.44, h: 0.58, n: STONE.n };
/** the ring of people round the stone: the first row's radius, the rows and the gap between them (m) */
export const RING = { r0: 7.2, rows: 3, gap: 1.25 };
/** about a hundred people in the ring: grown-ups and children, their place on the ground, a look and a seed each */
export const crowd = () => {
  const out: { at: V3; kid: boolean; v: number; seed: number }[] = [];
  let n = 0;
  for (let j = 0; j < RING.rows; j++) {
    const R = RING.r0 + j * RING.gap, cnt = [36, 34, 30][j];
    for (let i = 0; i < cnt; i++, n++) {
      const a = ((i + 0.5 * (j % 2)) / cnt) * Math.PI * 2 + 0.3, rr = R + 0.3 * hh(n, 1);
      const x = SX + Math.cos(a) * rr, z = SZ + Math.sin(a) * rr;
      out.push({ at: [x, okHeight(x, z), z], kid: n % 7 === 3, v: n, seed: 100 + n });
    }
  }
  return out;
};
/** the bearing (unit, horizontal) the two kids come from: out of the ring to the east of the plaque's face */
const KIDS_FROM: [number, number] = [0.8, 0.6];
/** the kids carrying the plaque (row 4): walk 0..1 from their place in the ring to the stone's face, press 0..1 the
 *  plaque onto it. a, b = each kid's foot (either side of the plaque, a little behind it); plaque = its middle */
export const kidsAt = (walk: number, press: number) => {
  const [nx, , nz] = STONE.n, w = smooth(walk), p = smooth(press);
  const start: V3 = [SX + KIDS_FROM[0] * (RING.r0 - 0.4), 0, SZ + KIDS_FROM[1] * (RING.r0 - 0.4)];
  const held: V3 = [PLAQUE.at[0] + nx * 0.42, 0, PLAQUE.at[2] + nz * 0.42];
  // the plaque's middle: carried at their waists, raised to the face's height at the stone, then pressed onto it
  const x = start[0] + (held[0] - start[0]) * w, z = start[2] + (held[2] - start[2]) * w;
  const carry = okHeight(x, z) + 0.82 + (PLAQUE.at[1] - okHeight(SX, SZ) - 0.82) * w;
  const plaque: V3 = [x + (PLAQUE.at[0] - held[0]) * p, carry + (PLAQUE.at[1] - carry) * p, z + (PLAQUE.at[2] - held[2]) * p];
  // the kids: either side of it across the way they walk, a step behind it
  const dx = held[0] - start[0], dz = held[2] - start[2], L = Math.hypot(dx, dz) || 1, fx = w < 0.98 ? dx / L : -nx, fz = w < 0.98 ? dz / L : -nz;
  const px = -fz, pz = fx, back = 0.28;
  const a: V3 = [plaque[0] + px * 0.5 - fx * back, 0, plaque[2] + pz * 0.5 - fz * back], b: V3 = [plaque[0] - px * 0.5 - fx * back, 0, plaque[2] - pz * 0.5 - fz * back];
  a[1] = okHeight(a[0], a[2]); b[1] = okHeight(b[0], b[2]);
  // the plaque's face: toward where they walk (the people ahead see it) until they turn it onto the stone
  const fxx = (dx / L) * (1 - p) + nx * p, fzz = (dz / L) * (1 - p) + nz * p, fl = Math.hypot(fxx, fzz) || 1;
  return { a, b, plaque, face: [fxx / fl, fzz / fl] as [number, number] };
};

/** the plaque's words ("Bréf til framtíðarinnar", Andri Snær Magnason), line by line as engraved: the title, the
 *  letter, its last sentence on lines of its own (rows 30-31 light it word by word), the date and 415 ppm CO2 */
export const PLAQUE_LINES: { text: string; kind: "title" | "body" | "last" | "date" | "ppm" }[] = [
  { text: "BRÉF TIL", kind: "title" }, { text: "FRAMTÍÐARINNAR", kind: "title" },
  { text: "Ok er fyrsti nafnkunni", kind: "body" }, { text: "jökullinn til að missa", kind: "body" },
  { text: "titil sinn. Á næstu 200 árum", kind: "body" }, { text: "er talið að allir jöklar", kind: "body" },
  { text: "landsins fari sömu leið.", kind: "body" }, { text: "Þetta minnismerki er til", kind: "body" },
  { text: "vitnis um að við vitum", kind: "body" }, { text: "hvað er að gerast og", kind: "body" },
  { text: "hvað þarf að gera.", kind: "body" },
  { text: "Aðeins þú veist hvort", kind: "last" }, { text: "við gerðum eitthvað.", kind: "last" },
  { text: "ÁGÚST 2019", kind: "date" }, { text: "415 ppm CO₂", kind: "ppm" },
];
/** the last sentence's words in order (row 31 lights them one by one) */
export const LAST_SENTENCE = PLAQUE_LINES.filter((l) => l.kind === "last").flatMap((l) => l.text.split(" "));

// ---------------- the far land, the melting edge, the room ----------------
/** Langjökull to the north-east, its white dome long and low on the horizon: its middle, radius and top (y; brought
 *  in to ~11 km and scaled down with it, so the haze leaves it white) */
export const LANGJOKULL = { at: [8600, -700, -11400] as V3, R: 3200, top: -330 };
/** the melting edge's close-up (row 29): a patch's lip of dirty ice on the rubble, north of the crater */
export const EDGE: V3 = [-150, okHeight(-150, -560), -560];
/** where Sóley's room (shared set herbergi) stands in the world, far from the mountain */
export const HERB_AT: V3 = [30000, 0, 30000];

// ---------------- the room: who looks how (Task 3.2 times the changes to the words) ----------------
export type Faces = { soley: Expr; kari?: Expr; tablet?: boolean; point?: boolean; carry?: boolean; soleyLook?: number; kariLook?: number; soleyY?: number; sweat?: boolean };
/** who is in the room and how they look for Skotlisti row `row`, k = 0..1 through the shot */
export const FACES = (row: number, k: number): Faces => {
  switch (row) {
    case 12: return { soley: "whistle", tablet: true, soleyY: 1.2 }; // "Bíddu... hvað þýðir talan?": she looks down at the plaque
    case 16: return { soley: "smile", kari: "grin", point: true, soleyLook: 1, kariLook: -1 }; // sure of himself, pointing up
    case 21: return { soley: "smile_closed" };
    case 22: return { soley: "smile_closed" };
    case 27: return { soley: "relief" };
    case 28: return { soley: "pained", kari: "laugh", carry: true, sweat: true, soleyLook: 1, kariLook: -1 };
    default: return { soley: "smile" };
  }
};

// ---------------- shots ----------------
export type Scene = "ok" | "skjoldur" | "herbergi" | "bord";
export type ShotDef = {
  id: number; a: number; b: number; light: Light; scene: Scene; sunAz?: number; sunEl?: number;
  /** the Skotlisti row (handrit/kafli-03.md) this shot stages */
  row?: number;
  /** the word the shot cuts on (story.build) */
  anchor?: { word: string; nth: number; lead: number };
  /** a scene's second set: the melting edge close up (ok) */
  set?: "jadar";
  /** the ice cap's size over the shot (0 = none, 2019; 1 = the thick cap; rows 7-9) */
  ice?: [number, number];
  /** the creep arrows' strength over the shot (0..1) */
  arrows?: [number, number];
  /** the kids' walk to the stone and their press of the plaque onto it (0..1, row 4) */
  walk?: [number, number]; press?: [number, number];
  /** the plaque's bottom line lit (0..1, row 6) and how many words of its last sentence are lit (0..7, row 31) */
  lit?: [number, number]; words?: [number, number];
  /** how many duvets Sóley is wrapped in (row 28 piles them on; 1 otherwise) */
  duvets?: [number, number];
  /** the thermal camera's view (row 22) */
  thermal?: boolean;
  /** fog on the mountain (0 clear .. 1 thick mist, row 1) */
  mist?: number;
  /** fog distances x this (the wide shots see further) */
  clear?: number;
};

/** the default key per scene and set: outdoors from beside or behind the lens's shoulder (az 100-130, el 22-32: what
 *  faces the lens is lit, the shade an accent; Kafli 2's look lessons); in the room the lamp's side. A shot's own
 *  sunAz / sunEl override it */
export const KEYS: Record<Scene | NonNullable<ShotDef["set"]>, { az: number; el: number }> = {
  ok: { az: 118, el: 26 }, skjoldur: { az: 112, el: 28 }, jadar: { az: -120, el: 24 }, herbergi: { az: 96, el: 30 }, bord: { az: 115, el: 26 },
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
    k, ice: lerp(s.ice), arrows: lerp(s.arrows), walk: lerp(s.walk), press: lerp(s.press), lit: lerp(s.lit), words: lerp(s.words),
    duvets: Math.round(lerp(s.duvets, 1)), thermal: s.thermal ?? false, mist: s.mist ?? 0,
  };
};
