// Kafli 3 (Okjökull 2019): the world's contract, pure (no three.js): Ok's shape (a broad shield, a steeper scree ring
// below its crown, the crater with its lake), the ice cap that once covered the top and how it thinned to a few
// patches, the arrows that show the ice creeping, the line of hikers in the fog, the ring of about a hundred people
// round the stone, the two kids carrying the copper plaque to it, the plaque's words, the far land with Langjökull,
// where Sóley's room stands, the faces in it, and the shot definition with its story state. story.ts builds the
// timeline on top of it and re-exports it; build / props / cast / world read the world from here.
import type { Light } from "../../shared/look/lights";
import type { Expr } from "../../shared/look/toon";
import { clamp01, smooth, sm, hh, noise, vnoise } from "../../shared/math";
export { clamp01, smooth };

export const FPS = 30;
export type V3 = [number, number, number];
/** the seed every Kafli 3 set is built with */
export const SEED = 3;

// ---------------- Ok (metres; x east, z south, y up; the summit's crown at y ~ 0) ----------------
/** the shield's slope (rise per metre) r m from the top: a gentle crown, a steeper scree ring below it (where the
 *  hikers climb), the long lower shield, and the highland plateau it stands on */
const slopeAt = (r: number) => 0.02 + 0.29 * sm(430, 700, r) * (1 - sm(1250, 1650, r)) + 0.085 * sm(1300, 2600, r) * (1 - sm(5200, 7600, r));
const STEP = 10, NPROF = 2400;
const PROF = (() => { const out = new Float64Array(NPROF + 1); let h = 0; for (let i = 1; i <= NPROF; i++) { h -= slopeAt((i - 0.5) * STEP) * STEP; out[i] = h; } return out; })();
/** the shield's height r m from the top (no lumps, gullies or crater) */
export const okProfile = (r: number) => { const x = Math.min(r, (NPROF - 1) * STEP) / STEP, i = Math.floor(x), t = x - i; return PROF[i] * (1 - t) + PROF[i + 1] * t; };
/** the crater on the top: its middle, radius and depth; its lake's level */
export const CRATER = { x: 190, z: -250, r: 165, depth: 24 };
export const LAKE_Y = okProfile(Math.hypot(CRATER.x, CRATER.z)) - CRATER.depth + 9;
/** the bed the ice cap lies on: the shield, the crown's mounds and the crater, without the gullies and the rubble (the
 *  ice fills those, so the cap's surface is a smooth dome) */
export const okBed = (x: number, z: number) => {
  const r = Math.hypot(x, z), d = Math.hypot(x - CRATER.x, z - CRATER.z) / CRATER.r;
  let h = okProfile(r) + 7 * noise(x * 0.011 + 4, z * 0.011 - 2) * (1 - sm(500, 1000, r));
  if (d < 1) h -= CRATER.depth * (1 - d * d) ** 1.4;
  return h + 9 * Math.exp(-(((d - 1.04) / 0.16) ** 2));
};
/** Ok's ground at (x, z): the shield, rubble mounds on the crown, radial gullies down the flanks (V-shaped, so their
 *  creases take the ink), the crater bowl and its sharp rim */
/** the bearing (from the top) of the spur the hikers climb (HIKE.th) */
const HIKE_TH = 2.42;
export const okHeight = (x: number, z: number) => {
  const r = Math.hypot(x, z), th = Math.atan2(z, x);
  let h = okProfile(r);
  // the spur the hikers climb: along the path's bearing the rubble and the gullies smooth out, so the slope climbs at
  // a steady 17 degrees (no brow hides the line); a rounded crest along it
  const along = x * Math.cos(HIKE_TH) + z * Math.sin(HIKE_TH), across = -x * Math.sin(HIKE_TH) + z * Math.cos(HIKE_TH);
  const spur = Math.exp(-((across / 60) ** 2)) * sm(850, 1050, along) * (1 - sm(1500, 1750, along));
  // the rubble's lumps, only where the mesh is fine enough to carry them: further out its rings sample the sines
  // too sparsely and they alias into radial stripes (rows 3, 7-9); the macro and the vertex tint take over there
  h += 2.4 * vnoise(x + 17, z - 29, 1 / 40) * sm(0, 120, r) * (1 - 0.92 * spur) * (1 - sm(220, 420, r)); // (vnoise: noise's 27 m sine striped the crown's slope tint from the air; no finer term: it aliased on the rings)
  h += 7 * noise(x * 0.011 + 4, z * 0.011 - 2) * (1 - sm(500, 1000, r));
  const env = sm(750, 1900, r) * (1 - sm(5500, 8000, r)) * (1 - spur), ph = th * 6.5 + 1.1 * Math.sin(r * 0.0016) + 0.3 * Math.sin(th * 17);
  h -= env * 22 * (1 - Math.abs(Math.sin(ph))) ** 2; // (V-creases: the ink takes them; no finer ones, whose low-sun shadows streak)
  h += 3.5 * Math.exp(-((across / 26) ** 2)) * spur;
  const d = Math.hypot(x - CRATER.x, z - CRATER.z) / CRATER.r;
  if (d < 1) h -= CRATER.depth * (1 - d * d) ** 1.4;
  h += 9 * Math.exp(-(((d - 1.04) / 0.16) ** 2)); // the rim, raised: it reads (and takes ink) from the air
  return h;
};

// ---------------- the ice cap (rows 7-9): Okjökull as it was, and how it went ----------------
/** the cap as it was (Okjökull in the 1980s, about 3 km2): its middle, radius (m) and the thickness scale (m) */
export const ICE = { cx: 110, cz: -170, R: 1050, H: 58 };
/** the hollows where the ice lasts longest (north-facing, in the crater's lee): [x, z, radius] */
export const HOLLOWS: [number, number, number][] = [[420, -480, 150], [-180, -470, 150], [470, -150, 130], [-300, -120, 120], [60, -640, 130], [260, 170, 100]];
const lasts = (x: number, z: number) => HOLLOWS.reduce((a, [hx, hz, hr]) => a + Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (hr * hr)), 0);
/** the ice's thickness (m) at (x, z) when the cap is at size k (1 = the thick cap, 0 = gone): the dome thins from its
 *  edge in as k falls, the thin parts going first, so what is left last is a few patches in the hollows */
export const iceThick = (x: number, z: number, k: number) => {
  if (k <= 0) return 0;
  const r = Math.hypot(x - ICE.cx, z - ICE.cz) / ICE.R;
  if (r >= 1.3) return 0;
  const dome = Math.max(0, 1 - r * r) ** 0.55; // (a convex dome that still ends in a low wall at its margin, not a feather)
  // the wobble (the noise, the north side's lean, the hollows) fades out at the margin: past r 1.02 only the dome,
  // which is 0 there, so the thick cap (k = 1) leaves no stray island off its edge (Task 3.1 review 3, item 6a)
  const edge = 1 - sm(0.96, 1.02, r);
  const keep = 0.78 * dome + ((0.14 * vnoise(x + 90, z, 1 / 380) + 0.06 * vnoise(x, z + 40, 1 / 140)) * (0.4 + 0.6 * dome) // (vnoise: noise's sines left rows of slivers at the margin)
    + 0.06 * Math.max(-1, Math.min(1, -(z - ICE.cz) / ICE.R)) + 0.58 * lasts(x, z)) * edge;
  return ICE.H * Math.max(0, keep - (1 - Math.min(1, k)) * 1.15);
};

/** the arrows lying on the cap that show the ice creeping out under its own weight (row 7) */
export const N_ARROWS = 8;
/** arrow i at film time t (s): where it lies (above the thick cap), its direction (unit, outward) and how far along
 *  its creep it is (u 0..1, for a fade at either end) */
export const arrowAt = (i: number, t: number) => {
  const a = (i / N_ARROWS) * Math.PI * 2 + 0.35 + 0.2 * (hh(i, 3) - 0.5), u = (0.1 + 0.7 * hh(i, 1) + 0.04 * t) % 1;
  const r = (0.34 + 0.4 * u) * ICE.R, x = ICE.cx + Math.cos(a) * r, z = ICE.cz + Math.sin(a) * r;
  // (170 m up: a 420 m sprite facing the lens keeps its head clear of the dome when it points at the lens)
  return { at: [x, okHeight(x, z) + iceThick(x, z, 1) + 170, z] as V3, dir: [Math.cos(a), Math.sin(a)] as [number, number], u };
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
  const fxx = (dx / L) * (1 - p) + nx * p, fzz = (dz / L) * (1 - p) + nz * p, fl = Math.hypot(fxx, fzz) || 1, face: [number, number] = [fxx / fl, fzz / fl];
  // their hands: one on each of its side edges, each kid's on the edge nearer them
  const rx = face[1], rz = -face[0], e1: V3 = [plaque[0] + rx * PLAQUE.w / 2, plaque[1], plaque[2] + rz * PLAQUE.w / 2], e2: V3 = [plaque[0] - rx * PLAQUE.w / 2, plaque[1], plaque[2] - rz * PLAQUE.w / 2];
  const near = (k: V3, e: V3) => Math.hypot(k[0] - e[0], k[2] - e[2]);
  const hands: [V3, V3] = near(a, e1) + near(b, e2) <= near(a, e2) + near(b, e1) ? [e1, e2] : [e2, e1];
  return { a, b, plaque, face, hands };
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
/** the far highland's ground at (x, z) (buildFar's; beyond Ok's own mesh): the shield's foot running on out, rolling
 *  hills on it */
export const farHeight = (x: number, z: number, seed = SEED) => {
  const r = Math.hypot(x, z);
  return okProfile(Math.min(r, 12000)) - 0.004 * Math.max(0, r - 12000) + sm(7200, 12000, r) * (28 * noise(x * 0.0021 + seed, z * 0.0021) + 10 * noise(x * 0.008, z * 0.008 - seed));
};
/** Langjökull to the north-east (about 19.4 km, hypot(11800, 15400)): a big convex ice dome sitting on the highland, its foot sunk into it all
 *  round (so it never floats), its top well over the land; middle, radius and top (y) */
export const LANGJOKULL = (() => {
  const x = 11800, z = -15400, R = 6200;
  let foot = Infinity;
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 24) foot = Math.min(foot, farHeight(x + Math.cos(a) * R * 1.02, z + Math.sin(a) * R * 1.02));
  return { at: [x, foot - 30, z] as V3, R, top: farHeight(x, z) + 820 }; // (its top about Ok's own height, as from the summit: a band on the sky, not a disc seen from above)
})();
/** the melting edge's close-up (row 29): a patch's lip of dirty ice on the rubble, north of the crater */
export const EDGE: V3 = [-150, okHeight(-150, -560), -560];
/** where Sóley's room (shared set herbergi) stands in the world, far from the mountain */
export const HERB_AT: V3 = [30000, 0, 30000];

// ---------------- the room: who looks how (Task 3.2 times the changes to the words) ----------------
export type Faces = { soley: Expr; kari?: Expr; tablet?: boolean; point?: boolean; carry?: boolean; soleyLook?: number; kariLook?: number; soleyY?: number; sweat?: boolean };
/** who is in the room and how they look for Skotlisti row `row`, k = 0..1 through the shot; `late` = after the shot's
 *  face change (its swap word, story.ts; a shot without one is all "late") */
export const FACES = (row: number, k: number, late = true): Faces => {
  switch (row) {
    // "Bíddu... hvað þýðir talan?": reading her tablet, then forvitin on "talan" (the Skotlisti's `whistle` has shut dash
    // eyes and reads sleepy on her tablet; `curious` keeps its round "o" mouth with open eyes and raised inner brows, as
    // Kafli 2's row 17 did)
    case 12: return late ? { soley: "curious", tablet: true, soleyY: 0.5 } : { soley: "smile", tablet: true, soleyY: 1 };
    case 16: return { soley: "smile", kari: "grin", point: true, soleyLook: 1, kariLook: -1 }; // sure of himself, pointing up
    case 21: return { soley: "smile_closed" };
    case 22: return { soley: "smile_closed" };
    case 27: return { soley: "relief" };
    // sweating and cross under the pile; Kári grins as he brings another, and laughs as it goes on ("of þykka")
    case 28: return { soley: "pained", kari: late ? "laugh" : "grin", carry: true, sweat: true, soleyLook: 1, kariLook: -1 };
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
  /** the ceremony's people (the ring, the two kids with the plaque) are on stage (rows 3-4, 2019) */
  crowd?: boolean;
  /** the creep arrows' strength over the shot (0..1) */
  arrows?: [number, number];
  /** the kids' walk to the stone and their press of the plaque onto it (0..1, row 4) */
  walk?: [number, number]; press?: [number, number];
  /** the plaque's bottom line lit (0..1, row 6) and how many words of its last sentence are lit (0..7, row 31) */
  lit?: [number, number]; words?: [number, number];
  /** how many duvets Sóley is wrapped in (row 28 piles them on; 1 otherwise) */
  duvets?: [number, number];
  /** how far down in the duvet Sóley is (1 under it, 0 her head out: row 21 "skríður undir og stingur höfðinu út") */
  burrow?: [number, number];
  /** the thermal camera's view (row 22) */
  thermal?: boolean;
  /** fog on the mountain (0 clear .. 1 thick mist, row 1) */
  mist?: number;
  /** fog distances x this (the wide shots see further) */
  clear?: number;
  /** the frames [f0, f1] each ramp runs over (story.build: each on its word); a ramp without one runs over the shot */
  ramps?: Partial<Record<Ramp, [number, number]>>;
  /** the frame each word of the last sentence lights on (row 31: its spoken word) */
  wordsAt?: number[];
  /** the frame the faces change (FACES' `late`) */
  swap?: number;
};
/** the world changes a shot ramps */
export type Ramp = "ice" | "arrows" | "walk" | "press" | "lit" | "duvets" | "burrow";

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

/** frames a word of the last sentence takes to light up fully (row 31) */
export const WORD_FADE = 4;
/** story state of shot s at frame f */
export const stateOf = (s: ShotDef, f: number) => {
  const n = Math.max(1, s.b - s.a - 1), k = clamp01((f - s.a) / n);
  const kOf = (c: Ramp) => { const r = s.ramps?.[c]; return r ? clamp01((f - r[0]) / Math.max(1, r[1] - r[0])) : k; };
  const lerp = (c: Ramp, r?: [number, number], d = 0) => (r ? r[0] + (r[1] - r[0]) * kOf(c) : d);
  const words = s.wordsAt ? s.wordsAt.reduce((a, w) => a + clamp01((f - w) / WORD_FADE), 0) : s.words ? s.words[0] + (s.words[1] - s.words[0]) * k : 0;
  return {
    k, ice: lerp("ice", s.ice), arrows: lerp("arrows", s.arrows), walk: lerp("walk", s.walk), press: lerp("press", s.press), lit: lerp("lit", s.lit), words,
    duvets: Math.round(lerp("duvets", s.duvets, 1)), burrow: lerp("burrow", s.burrow), thermal: s.thermal ?? false, mist: s.mist ?? 0, late: s.swap === undefined || f >= s.swap,
  };
};
