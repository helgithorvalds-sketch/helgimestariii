// Kafli 7's people, animals and effects per shot, as card placements (shared/cast/cards.ts). On the night street: the
// kids and the grown-ups in reflective vests with torches and cardboard boxes, the torches' beams and the pools they
// throw, the puffling under the parked car, landing dazed under a lamp, lifted into a box; the cat's glowing eyes on
// the fence and a car's headlights far off; the lamps' glow and the wet street's sheen under them. Over the harbour at
// dusk and over the dark sea: the lights' glow and their streaks on the water, the boat coming in with its wake, the
// moon and its glitter, the puffling flying. In Amma's room: Amma knitting or paging her album, the kids at the window,
// Sóley whispering by the box, Kári holding his nose; the lamps' glow. On the puffin slope: the puffling out of its
// burrow, the lean years' few. At Höfðavík: Sóley throwing the puffling up over the sea, Amma and Kári by her, the
// surf, the sun on the water. Under the sea: the algae, the copepods, the sandeel school, the diving puffin, the dead
// fish, the decomposers' glow and the glitter it dissolves into.
import * as THREE from "three";
import { SOLEY, KARI, AMMA_GOMUL, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, hh, q, facePts, fromCard } from "../../shared/cast/cards";
import { bodyFront, Outfit, Expr, PARENT, KID, type FrontOpts, type Reach } from "../../shared/look/toon";
import { fxGlow, fxMoon, fxSparkle, fxBubble } from "../../shared/look/fx";
import { fxGlints, fxWhitecap, fxWake, seaPath } from "../../shared/look/fx-world";
import { ShotDef, stateAt, FACES, FPS, SEED, GATA, LAMPS, QUAY_LIGHTS, BEACON_LAMPS, FULL_BURROWS, FJARA, HAF, ROOM, STOFA, LAND_Y, type Faces, type V3 } from "./story";
import { drawPysja, drawLundi, fxSili, fxAta, fxDauduFiskur, fxAlga, drawKottur, CAT_EYES, type PysjaOpts } from "./dyr";
import { torch, heldBox, knitting, album, fxBeam } from "./fx";
import { lampHead } from "./eyjar";
import { brekkaY } from "./brekka";
import { fjaraY } from "./fjara";
import type { BoatPose } from "../kafli01/heimaey";

type St = ReturnType<typeof stateAt>;
type Extra = { boats: BoatPose[]; brekka?: THREE.Object3D };
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; st: St; s: ShotDef; w: Faces; fov: number; x: Extra };
const T3 = (a: number, b: number, c: number): [number, number, number] => [a, b, c];
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
export const KID_SCALE = 0.95, AMMA_SCALE = 0.97, PYSJA_SCALE = 0.25;

// ---------------- the people ----------------
/** reflective vests: hi-vis yellow-green with silver bands */
const VEST: [string, string] = ["#cfe83a", "#e8edf0"];
const SOLEY_V: Outfit = { ...SOLEY, vest: VEST }, KARI_V: Outfit = { ...KARI, vest: VEST }, AMMA_V: Outfit = { ...AMMA_GOMUL, vest: VEST };
/** the neighbours out with them (row 1): a father in a dark anorak and beanie, his daughter in an orange coat */
const PABBI: Outfit = { ...PARENT, jacket: "#3f5a7a", hat: "beanie", cap: "#2e3440", hatBand: "#3a4250", vest: VEST };
const STELPA: Outfit = { ...KID, jacket: "#e07a3a", cap: "#3f7a4e", vest: VEST, build: "teen" };
/** a glow halo (additive) */
const glow = (c: Ctx, p: V3, size: number, tint: [number, number, number], opacity = 1) => c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: p[0], y: p[1], z: p[2], w: size, h: size, mode: "add", tint, opacity });
/** a beam of light from `a` toward `b` (a torch's): an additive card standing along it as the lens sees it, its bright
 *  narrow end at a; and the pool it throws where it lands */
const beam = (c: Ctx, a: V3, b: V3, width: number, tint: [number, number, number], opacity = 0.8, pool = true) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const sx = d[0] * c.cam.right.x + d[1] * c.cam.right.y + d[2] * c.cam.right.z, sy = d[0] * c.up.x + d[1] * c.up.y + d[2] * c.up.z;
  c.out.fx.push({ key: "beam", cw: 128, ch: 512, draw: fxBeam, x: m[0], y: m[1], z: m[2], w: width, h: len * Math.max(0.35, Math.hypot(sx, sy) / len), rot: Math.atan2(sy, sx) - Math.PI / 2 + Math.PI, mode: "add", tint, opacity });
  if (pool) c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: b[0], y: b[1] + 0.02, z: b[2], w: width * 1.4, h: width * 0.9, flat: true, mode: "add", tint: [tint[0] * 0.9, tint[1] * 0.9, tint[2] * 0.9], opacity });
};
const TORCH = T3(1.3, 1.08, 0.66);
type Who = { id: string; o: Outfit; seed: number; expr: Expr; at: V3; sc: number; mode?: "stand" | "sit"; facing?: -1 | 0 | 1; look?: number; lookY?: number; reach?: Reach[]; tilt?: number; headTilt?: number;
  /** drawn over the body (props in the hands), in design units */
  over?: (pp: Pen2, u: number) => void; key?: object; noBlob?: boolean };
type Pen2 = Parameters<typeof bodyFront>[0];
const person = (c: Ctx, p: Who) => {
  const lid = p.expr === "shock" || p.expr === "laugh" || p.expr === "relief_open" ? 0 : lidAt(c.f, p.seed * 3 + p.id.length);
  const o: FrontOpts = { mode: p.mode ?? "stand", expr: p.expr, seed: p.seed, facing: p.facing ?? 0, look: p.look ?? 0, lookY: p.lookY ?? 0, blink: lid, ...(p.reach ? { reach: p.reach } : {}), ...(p.tilt ? { tilt: p.tilt } : {}), ...(p.headTilt !== undefined ? { headTilt: p.headTilt } : {}) };
  const u = facePts(p.seed, p.facing ?? 0, p.mode ?? "stand").u;
  c.out.places.push(card(c.cam, p.id, { e: p.expr, b: lid, f: p.facing ?? 0, l: p.look ?? 0, ly: p.lookY ?? 0, r: p.reach?.map((r) => r.to) ?? [], ...p.key }, (pp, light) => { bodyFront(pp, p.o, { ...o, light }); p.over?.(pp, u); }, p.at[0], p.at[1], p.at[2], p.sc));
  if (!p.noBlob && (p.mode ?? "stand") === "stand") blob(c.out, p.at[0], p.at[1], p.at[2], c.contact, p.sc);
};
/** the puffling's card standing (or hovering) at `at` (drawn with the flap and the blink its key names: in steps) */
const pysja = (c: Ctx, id: string, at: V3, o: PysjaOpts, sc = PYSJA_SCALE, blob0 = true) => {
  const k: PysjaOpts = { ...o, flap: q(o.flap ?? 0.5, 8), blink: q(o.blink ?? 0, 4) };
  c.out.places.push(card(c.cam, "pysja" + id, k, (pp, light) => drawPysja(pp, { ...k, light }), at[0], at[1], at[2], sc));
  if (blob0) blob(c.out, at[0], at[1], at[2], c.contact, sc * 1.4, 0.8);
};
/** a world point of a card's drawing (design units), a little toward the lens */
const onCard = (c: Ctx, at: V3, sc: number, d: [number, number], out = 0.05): V3 => fromCard(c.cam, at, sc, d, out);

// ---------------- Heimaey: the street, the harbour, the sea ----------------
/** the street lamps' glow, and their wet sheen on the asphalt toward the lens, for the lamps within `r` m in front */
const lampGlows = (c: Ctx, r: number, size: number, sheen: boolean) => {
  const fwd = new THREE.Vector3().crossVectors(c.up, c.cam.right);
  LAMPS.forEach((L, i) => {
    const h = lampHead(L), dx = h[0] - c.cam.pos.x, dz = h[2] - c.cam.pos.z, d = Math.hypot(dx, dz);
    if (d > r || dx * fwd.x + dz * fwd.z < 0) return;
    glow(c, h, size * (0.6 + 0.004 * d), T3(1.0, 0.72, 0.38), 0.9);
    if (sheen && d > 3) seaPath(c.out, c.cam, h[0], h[2], Math.min(d - 1.5, 6 + 0.1 * d), 0.55, T3(0.55, 0.4, 0.2), i, 0.35, LAND_Y + 0.05);
  });
};
/** the quay's floodlights and the beacons' lamps, glowing, their light streaked across the harbour toward the lens */
const harbourLights = (c: Ctx, k: number, streaks: boolean) => {
  QUAY_LIGHTS.forEach(([x, z], i) => {
    const d = Math.hypot(x - c.cam.pos.x, z - c.cam.pos.z);
    glow(c, [x, LAND_Y + 8.6, z - 0.2], (5 + 0.012 * d) * k, T3(1.0, 0.86, 0.6), 0.9);
    if (streaks) seaPath(c.out, c.cam, x, z - 3, Math.min(d * 0.18, 110), 4 + 0.008 * d, T3(0.9 * k, 0.66 * k, 0.32 * k), i, 0.6);
  });
  for (const [x, y, z, col] of BEACON_LAMPS) {
    const cc = new THREE.Color(col), d = Math.hypot(x - c.cam.pos.x, z - c.cam.pos.z);
    glow(c, [x, y, z], (6 + 0.012 * d) * k, T3(cc.r, cc.g, cc.b), 0.85);
    if (streaks) seaPath(c.out, c.cam, x, z, Math.min(d * 0.16, 100), 4 + 0.006 * d, T3(cc.r * 0.7 * k, cc.g * 0.7 * k, cc.b * 0.7 * k), 7, 0.6);
  }
};
const gata = (c: Ctx) => {
  const { s, w, f } = c, G = GATA, row = s.row!;
  lampGlows(c, 160, 2.2, true);
  if (row === 1) {
    // the kids and the grown-ups out with their torches and boxes, Sóley and Kári in front, the neighbours further down
    const torchHand = (side: -1 | 1): Reach => ({ side, to: [300 + side * 92, 640] });
    person(c, { id: "soley", o: SOLEY_V, seed: SEEDS.soley, expr: w.soley!, at: G.soley, sc: KID_SCALE, facing: -1, look: -0.6, headTilt: 4, reach: [torchHand(1)], over: (pp, u) => torch(pp, [392, 640], 1.1, u) });
    person(c, { id: "kari", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: G.kari, sc: KID_SCALE, facing: -1, look: -1, headTilt: -3, reach: [{ side: -1, to: [222, 610] }, { side: 1, to: [378, 610] }], over: (pp, u) => heldBox(pp, 300, 596, 150, u) });
    person(c, { id: "amma", o: AMMA_V, seed: SEEDS.amma, expr: w.amma!, at: G.amma, sc: AMMA_SCALE, facing: 1, look: 0.6, reach: [{ side: -1, to: [204, 650] }], over: (pp, u) => torch(pp, [204, 650], 1.9, u) });
    person(c, { id: "pabbi", o: PABBI, seed: 9, expr: "smile", at: G.pabbi, sc: 1, facing: 1, reach: [{ side: 1, to: [396, 650] }], over: (pp, u) => torch(pp, [396, 650], 1.2, u) });
    person(c, { id: "stelpa", o: STELPA, seed: 15, expr: "grin", at: G.stelpa, sc: 0.9, facing: 1, reach: [{ side: -1, to: [226, 620] }, { side: 1, to: [374, 620] }], over: (pp, u) => heldBox(pp, 300, 606, 140, u) });
    // their torches' beams on the street ahead of them
    for (const [from, to] of [[add(G.soley, [0.25, 0.75, -0.05]), add(G.soley, [-2.6, 0, 0.9])], [add(G.amma, [-0.3, 0.72, 0]), add(G.amma, [-2.2, 0, -1.4])], [add(G.pabbi, [0.3, 0.75, 0]), add(G.pabbi, [-2.4, 0, 1.2])]] as [V3, V3][])
      beam(c, from, to, 1.2, TORCH, 0.75);
  }
  if (row === 2) {
    // under the parked car: the beam of a torch out of frame finds the puffling; it blinks
    pysja(c, "car", G.pysja, { pose: "stand", look: -0.4, blink: lidAt(f, 7) }, PYSJA_SCALE);
    beam(c, add(G.pysja, [-3.4, 0.9, -1.7]), add(G.pysja, [0, 0.02, 0]), 1.0, TORCH, 0.85);
  }
  if (row === 8) {
    // the puffling comes down on the wet street under the lamp, its wings still up, dazed but unhurt
    const k = c.st.fly;
    pysja(c, "land", add(G.land, [0, 0.9 * k, 0]), { pose: k > 0.05 ? "flap" : "land", flap: 0.8, look: 0.2, daze: k > 0.05 ? 0 : 0.6, blink: 0 });
  }
  if (row === 9) {
    // the cat on the fence, its eyes glowing in the lamplight; far off a car comes slowly, its headlights sweeping
    const at = G.cat, sc = 0.85;
    c.out.places.push(card(c.cam, "kottur", {}, (pp) => drawKottur(pp), at[0], at[1], at[2], sc));
    for (const e of CAT_EYES) { const p = onCard(c, at, sc, e, 0.06); glow(c, p, 0.11, T3(1.3, 1.25, 0.35), 1); glow(c, p, 0.035, T3(2.2, 2.2, 1.2), 1); }
    const x = G.farCar.x0 + (G.farCar.x1 - G.farCar.x0) * c.st.k;
    for (const dz of [-0.62, 0.62]) {
      const lamp: V3 = [x - 2.18, LAND_Y + 0.78, G.farCar.z + dz];
      glow(c, lamp, 1.2, T3(1.6, 1.5, 1.1), 1); glow(c, lamp, 4, T3(0.5, 0.46, 0.32), 0.6);
      beam(c, lamp, [x - 26, LAND_Y + 0.05, G.farCar.z + dz * 3 - 1.5 * Math.sin(c.t * 0.6)], 3.2, T3(0.75, 0.7, 0.5), 0.45);
    }
  }
  if (row === 10) {
    // Sóley lifts the puffling in both hands, its wings free, over the open box; Amma's torch on it; Kári's empty box
    const P = G.pick;
    person(c, { id: "soleyPick", o: SOLEY_V, seed: SEEDS.soley, expr: w.soley!, at: P.soley, sc: KID_SCALE, facing: 1, look: 0.7, lookY: 1.4, tilt: 6,
      reach: [{ side: -1, to: [258, 660] }, { side: 1, to: [356, 652] }],
      over: (pp) => { pp.g.save(); pp.g.translate(306, 676); pp.g.scale(0.36, 0.36); pp.g.translate(-300, -800); drawPysja(pp, { pose: "flap", flap: 0.55, look: 0.5 }); pp.g.restore(); for (const h of [[258, 660], [356, 652]] as [number, number][]) pp.dot(h[0], h[1], 12, "#ffe2c2"); } });
    person(c, { id: "ammaTorch", o: AMMA_V, seed: SEEDS.amma, expr: w.amma!, at: P.amma, sc: AMMA_SCALE, facing: -1, look: -0.8, lookY: 0.8, reach: [{ side: -1, to: [214, 600] }], over: (pp, u) => torch(pp, [214, 600], 2.3, u) });
    person(c, { id: "kariBox", o: KARI_V, seed: SEEDS.kari, expr: w.kari!, at: P.kari, sc: KID_SCALE, facing: 1, look: 0.5, lookY: 1, reach: [{ side: -1, to: [222, 610] }, { side: 1, to: [378, 610] }], over: (pp, u) => heldBox(pp, 300, 596, 150, u) });
    beam(c, add(P.amma, [-0.32, 1.1, -0.1]), add(P.box, [0, 0.3, 0]), 0.9, TORCH, 0.6);
  }
};
const loft = (c: Ctx) => {
  harbourLights(c, 1.6, true);
  // the boat coming in through the harbour mouth: its foam wake astern
  const b = c.x.boats[0];
  if (b?.moving) {
    const cs = Math.cos(b.yaw), sn = Math.sin(b.yaw);
    for (const k of [0, 1, 2]) c.out.fx.push({ key: `wake${k}`, cw: 400, ch: 400, draw: (p) => fxWake(p, k), x: b.x - cs * (9 + 13 * k), y: 0.5, z: b.z + sn * (9 + 13 * k), w: 9 + 5 * k, h: 14, flat: true, rot: b.yaw - Math.PI / 2, mode: "cut", tint: T3(0.8, 0.82, 0.92) });
  }
  lampGlows(c, 2000, 7, false);
};
/** the moon at `dir` (unit, toward it) seen from the lens, far off; its glittering path on the sea toward the lens */
const moon = (c: Ctx, az: number, el: number, glitter: number) => {
  const fwd = new THREE.Vector3().crossVectors(c.up, c.cam.right).setY(0).normalize(), a = Math.atan2(fwd.z, fwd.x) + THREE.MathUtils.degToRad(az);
  const D = 1400, m = c.cam.pos.clone().add(new THREE.Vector3(Math.cos(a) * Math.cos(THREE.MathUtils.degToRad(el)), Math.sin(THREE.MathUtils.degToRad(el)), Math.sin(a) * Math.cos(THREE.MathUtils.degToRad(el))).multiplyScalar(D));
  c.out.fx.push({ key: "moon", cw: 128, ch: 128, draw: fxMoon, x: m.x, y: m.y, z: m.z, w: 44, h: 44, tint: T3(1.5, 1.5, 1.42) });
  glow(c, [m.x, m.y, m.z], 230, T3(0.22, 0.26, 0.38), 0.85);
  if (glitter > 0) {
    const rx = c.cam.pos.x + Math.cos(a) * 700, rz = c.cam.pos.z + Math.sin(a) * 700;
    seaPath(c.out, c.cam, rx, rz, 690, 26, T3(0.9 * glitter, 0.95 * glitter, 1.05 * glitter), 2, 0.85);
  }
};
/** where the flying puffling is in rows 6 and 7 (its card's foot), ahead of the lens: 1.9 m out, a little below the
 *  middle (row 7: right of it, banking toward the town) */
export const flyAt = (pos: THREE.Vector3, fwd: THREE.Vector3, right: THREE.Vector3, up: THREE.Vector3, row: number): V3 => {
  const p = pos.clone().addScaledVector(fwd, 1.9).addScaledVector(right, row === 7 ? 0.22 : -0.08).addScaledVector(up, -0.42);
  return [p.x, p.y, p.z];
};
const sjor = (c: Ctx) => {
  const row = c.s.row!, fwd = new THREE.Vector3().crossVectors(c.up, c.cam.right);
  if (row === 6) moon(c, 4, 7, 1);
  else { moon(c, -32, 26, 0); harbourLights(c, 1.8, true); lampGlows(c, 900, 5, false); }
  // the puffling flying ahead of the lens (row 7: banking toward the town)
  const p = flyAt(c.cam.pos, fwd, c.cam.right, c.up, row);
  const flap = 0.5 + 0.5 * Math.sin(c.t * 14);
  pysja(c, "fly", p, { pose: row === 7 ? "turn" : "fly", flap, look: row === 7 ? 1 : 0 }, PYSJA_SCALE, false);
  // whitecaps here and there on the dark sea
  for (let i = 0; i < 18; i++) {
    const d = 20 + 160 * hh(i, 3), side = (hh(i, 4) - 0.5) * d * 1.1, x = c.cam.pos.x + fwd.x * d + c.cam.right.x * side, z = c.cam.pos.z + fwd.z * d + c.cam.right.z * side;
    c.out.fx.push({ key: `whitecap${i % 3}`, cw: 256, ch: 96, draw: (pp) => fxWhitecap(pp, i % 3), x, y: 0.1, z, w: 5 + 4 * hh(i, 5), h: 1.6, flat: true, rot: 0.4, mode: "cut", tint: T3(0.42, 0.48, 0.62) });
  }
};

// ---------------- Amma's living room ----------------
/** a sitting card's legs crossed on the floor in front of it (its own hanging legs are under the floor): two folded
 *  shins in its trouser colour, its shoes at their ends */
const crossedLegs = (pp: Pen2, o: Outfit) => {
  for (const s of [-1, 1]) {
    pp.line([[300 + s * 70, 928], [300 - s * 46, 944]], o.pants, 46);
    pp.ell(300 - s * 74, 942, 30, 20, o.boots, 8);
  }
};
/** a hand pinching the nose (design units: the nose's point): the arm up from the shoulder in the sleeve's colour, the
 *  inked fist over the nose, two fingers on it */
const pinch = (pp: Pen2, nose: [number, number], o: Outfit) => {
  const h: [number, number] = [nose[0] + 4, nose[1] + 10];
  pp.line([[372, 520], [438, 470], [h[0] + 30, h[1] + 22]], o.jacket, 30);
  pp.ell(h[0] + 8, h[1] + 4, 30, 24, "#f5c9a0", 7);
  pp.stroke([[h[0] - 14, h[1] - 6], [h[0] - 22, h[1] + 2]], 5); pp.stroke([[h[0] - 10, h[1] + 8], [h[0] - 20, h[1] + 14]], 5);
};
const stofa = (c: Ctx) => {
  const { w } = c, R = (p: V3) => add(STOFA, p);
  // the lamps' glow: the floor lamp's shade and the red pendant's bulb
  glow(c, R([-2.75, 1.62, -2.0]), 1.3, T3(0.9, 0.62, 0.3), 0.8); glow(c, R([-0.4, 2.3, -0.75]), 1.5, T3(1.0, 0.66, 0.32), 0.8);
  if (w.amma) {
    const A = ROOM.amma, u = facePts(SEEDS.amma, 0, "sit").u;
    if (w.knit) person(c, { id: "ammaKnit", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma, at: A, sc: AMMA_SCALE, mode: "sit", lookY: 1.3, reach: [{ side: -1, to: [262, 846] }, { side: 1, to: [340, 842] }], over: (pp) => knitting(pp, 300, 860, u) });
    else if (w.album) person(c, { id: "ammaAlbum", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma, at: A, sc: AMMA_SCALE, mode: "sit", lookY: 1.6, reach: [{ side: -1, to: [214, 872] }, { side: 1, to: [386, 872] }], over: (pp) => { album(pp, 300, 868, 40 * u, u); for (const x of [214, 386]) { pp.dot(x, 872, 6.5 * u, "#24172a"); pp.dot(x, 872, 5 * u, "#f5d6bc"); } } });
  }
  if (w.window) {
    // the kids at the window, turned to it, looking out at the lights
    person(c, { id: "soleyWin", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: ROOM.winS, sc: KID_SCALE, facing: 1, look: 1, lookY: -0.3, headTilt: 6 });
    person(c, { id: "kariWin", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: ROOM.winK, sc: KID_SCALE, facing: -1, look: -1, lookY: -0.3 });
  }
  if (w.sitFloor) person(c, { id: "soleyFloor", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: ROOM.floorS, sc: KID_SCALE, mode: "sit", facing: -1, look: -1, lookY: 0.9, tilt: -6, headTilt: 10,
    reach: [{ side: -1, to: [176, 870] }, { side: 1, to: [352, 905] }], over: (pp) => crossedLegs(pp, SOLEY) });
  if (w.nose) {
    const P = facePts(SEEDS.kari, 0);
    person(c, { id: "kariNose", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: ROOM.kari, sc: KID_SCALE, headTilt: -6, over: (pp) => pinch(pp, P.nose, KARI) });
  }
};

// ---------------- the puffin slope, Höfðavík ----------------
const brekka = (c: Ctx) => {
  const g = c.x.brekka, holes = g?.userData.holes as { x: number; z: number; d: [number, number] }[] | undefined;
  if (!g || !holes) return;
  const Yat = (x: number, z: number) => brekkaY(g, x, z);
  if (c.s.row === 5) {
    // the puffling waddles out of its burrow, flapping, about to take off
    const h = holes[0], k = c.st.fly, x = h.x + h.d[0] * (0.5 + 0.25 * k), z = h.z + h.d[1] * (0.5 + 0.25 * k);
    pysja(c, "out", [x, Yat(x, z) + 0.12 * Math.max(0, k - 0.5), z], { pose: "flap", flap: 0.5 + 0.5 * Math.sin(c.t * 16), look: 0.4, blink: lidAt(c.f, 5) });
  } else {
    // the lean years: a very few pufflings at their burrows, the rest empty
    FULL_BURROWS.forEach((i, n) => { const h = holes[i], x = h.x + h.d[0] * 0.45, z = h.z + h.d[1] * 0.45; pysja(c, "few" + n, [x, Yat(x, z), z], { pose: "stand", look: n ? -0.5 : 0.5, blink: lidAt(c.f, 11 + n) }); });
  }
};
const fjara = (c: Ctx) => {
  const { w } = c, row = c.s.row!, fwd = new THREE.Vector3().crossVectors(c.up, c.cam.right);
  // the surf along the water's edge and the sun's sparkle on the sea
  for (let i = 0; i < 26; i++) {
    const x = FJARA.at[0] - 70 + 140 * (i / 25) + 3 * hh(i, 7), z = FJARA.at[2] + 23 + 2.2 * Math.sin(i * 1.3 + c.t * 0.8) + 1.5 * hh(i, 8);
    c.out.fx.push({ key: `whitecap${i % 3}`, cw: 256, ch: 96, draw: (pp) => fxWhitecap(pp, i % 3), x, y: 0.12, z, w: 7 + 3 * hh(i, 9), h: 1.4, flat: true, rot: 0.05 * (hh(i, 10) - 0.5), mode: "cut", tint: T3(1.0, 1.02, 1.05) });
  }
  for (let i = 0; i < 30; i++) {
    const d = 30 + 260 * hh(i, 13), side = (hh(i, 14) - 0.5) * d * 1.2, x = c.cam.pos.x + fwd.x * d + c.cam.right.x * side, z = c.cam.pos.z + fwd.z * d + c.cam.right.z * side;
    if (z < FJARA.at[2] + 26) continue;
    c.out.fx.push({ key: `glints${i % 3}`, cw: 128, ch: 256, draw: (pp) => fxGlints(pp, i % 3), x, y: 0.08, z, w: 2 + 0.03 * d, h: 1.2 + 0.02 * d, flat: true, rot: Math.atan2(c.cam.pos.x - x, c.cam.pos.z - z), mode: "add", tint: T3(0.7, 0.7, 0.62), opacity: 0.7 });
  }
  const P = facePts(SEEDS.soley, 0), on = (p: V3): V3 => [p[0], fjaraY(p[0], p[2], SEED), p[2]];
  if (row === 33) {
    // Sóley holds the puffling in both hands in front of her, just under her chin, its wings free (as row 10's lift):
    // the hands stay below the chin, out of the head's silhouette (front arms draw behind the head); 7.2 animates the
    // gentle throw up over the sea. Amma and Kári by her
    const hands: [number, number][] = [[256, P.chin + 101], [354, P.chin + 95]], fl = q(Math.sin(c.t * 14), 4);
    person(c, { id: "soleyRel", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: on(FJARA.soley), sc: KID_SCALE, facing: 1, look: 0.5, lookY: 1.0, reach: hands.map((to, i) => ({ side: i ? 1 : -1, to })),
      over: (pp) => { pp.g.save(); pp.g.translate(305, P.chin + 113); pp.g.scale(0.36, 0.36); pp.g.translate(-300, -800); drawPysja(pp, { pose: "flap", flap: 0.8 + 0.2 * fl, look: 0.6 }); pp.g.restore(); for (const h of hands) pp.dot(h[0], h[1], 12, "#ffe2c2"); }, key: { fl } });
    person(c, { id: "ammaFj", o: AMMA_GOMUL, seed: SEEDS.amma, expr: w.amma!, at: on(FJARA.amma), sc: AMMA_SCALE, facing: 1, look: 0.7, lookY: -0.6 });
    person(c, { id: "kariFj", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: on(FJARA.kari), sc: KID_SCALE, facing: -1, look: -0.4, lookY: -1 });
  }
  if (row === 34) {
    // the puffling flies out over the sunlit sea; the two in the foreground, laughing and smiling up after it
    const p = c.cam.pos.clone().addScaledVector(fwd, 5).addScaledVector(c.up, 1.05).addScaledVector(c.cam.right, 0.35);
    pysja(c, "away", [p.x, p.y, p.z], { pose: "fly", flap: 0.5 + 0.5 * Math.sin(c.t * 14), look: 0.2 }, PYSJA_SCALE * 1.4, false);
    const s0 = on(FJARA.soley34), k0 = on(FJARA.kari34);
    person(c, { id: "soleyLaugh", o: SOLEY, seed: SEEDS.soley, expr: w.soley!, at: s0, sc: KID_SCALE, facing: 1, look: 0.6, lookY: -1.8 });
    person(c, { id: "kariSmile", o: KARI, seed: SEEDS.kari, expr: w.kari!, at: k0, sc: KID_SCALE, facing: -1, look: -0.2, lookY: -1.8 });
  }
};

// ---------------- under the sea ----------------
/** a point in the sea's own frame, in the world */
const Hs = (p: V3): V3 => add(HAF.at, p);
/** green algae up close (the Points carry the far ones): little inked green cells drifting, a soft green glow behind
 *  each that brightens as they bloom (row 16: the sun on them) */
const algaeNear = (c: Ctx, n: number, around: V3, r: number, bright: number, size = 0.07) => {
  for (let i = 0; i < n; i++) {
    const p = add(around, [(hh(i, 81) - 0.5) * 2 * r + 0.15 * Math.sin(c.t * 0.4 + i), (hh(i, 82) - 0.5) * r + 0.08 * Math.sin(c.t * 0.6 + i * 2), (hh(i, 83) - 0.5) * 2 * r]);
    const sz = size * (0.7 + 0.6 * hh(i, 84)), k = i % 3;
    glow(c, p, sz * 2.6, T3(0.18 * bright, 0.5 * bright, 0.16 * bright), 0.9);
    c.out.fx.push({ key: `alga${k}`, cw: 128, ch: 128, draw: (pp) => fxAlga(pp, k), x: p[0], y: p[1], z: p[2], w: sz, h: sz, mode: "cut", rot: 6.28 * hh(i, 85) + 0.2 * c.t, tint: T3(0.75 + 0.35 * bright, 0.9 + 0.35 * bright, 0.75 + 0.2 * bright) });
  }
};
/** the sun seen through the surface overhead: a bright soft window on the ceiling, toward the key */
const sunWindow = (c: Ctx) => {
  const s = c.cam.sun, k = (HAF.at[1] + HAF.surface - 0.3 - c.cam.pos.y) / Math.max(0.3, s.y), p: V3 = [c.cam.pos.x + s.x * k, HAF.at[1] + HAF.surface - 0.3, c.cam.pos.z + s.z * k];
  c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: p[0], y: p[1], z: p[2], w: 16, h: 16, flat: true, mode: "add", tint: T3(0.75, 0.95, 0.95), opacity: 0.9 });
  c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: p[0], y: p[1] - 0.05, z: p[2], w: 5, h: 5, flat: true, mode: "add", tint: T3(1.4, 1.5, 1.35), opacity: 1 });
};
const haf = (c: Ctx) => {
  const row = c.s.row!, { st } = c, F = Hs(HAF.fish);
  sunWindow(c);
  if (row === 15 || row === 16 || row === 17) algaeNear(c, row === 17 ? 40 : 70, Hs([0, row === 15 ? -2.6 : -2.4, row === 15 ? 0.8 : 0]), row === 17 ? 0.7 : 2.2, 0.6 + 1.2 * st.bloom, row === 17 ? 0.05 : 0.08);
  if (row === 24) algaeNear(c, 50, Hs([HAF.fish[0], -2.4, HAF.fish[2] - 2]), 3, 0.6 + 1.2 * st.bloom, 0.1);
  if (row === 16) for (let i = 0; i < 14; i++) { // the sun catching them: little flashes of light
    const p = Hs([(hh(i, 91) - 0.5) * 3.6, -2.2 + (hh(i, 92) - 0.5) * 1.4, (hh(i, 93) - 0.5) * 2]);
    const tw = 0.5 + 0.5 * Math.sin(c.t * 5 + i * 2.1);
    c.out.fx.push({ key: "sparkle", cw: 128, ch: 128, draw: fxSparkle, x: p[0], y: p[1], z: p[2], w: 0.12 * tw, h: 0.12 * tw, mode: "add", tint: T3(0.8, 1.2, 0.7), rot: i });
  }
  if (row === 17 || row === 18) for (let i = 0; i < (row === 17 ? 26 : 22); i++) { // the copepods
    const r = row === 17 ? 0.55 : 1.6, p = Hs([(hh(i, 101) - 0.5) * 2 * r + 0.05 * Math.sin(c.t * 3 + i), (row === 17 ? -3.0 : -8.4) + (hh(i, 102) - 0.5) * r * 0.8, (hh(i, 103) - 0.5) * 2 * r]);
    const sz = (row === 17 ? 0.09 : 0.06) * (0.8 + 0.4 * hh(i, 104));
    c.out.fx.push({ key: `ata${i % 4}`, cw: 128, ch: 128, draw: (pp) => fxAta(pp, i % 4), x: p[0], y: p[1], z: p[2], w: sz, h: sz, mode: "cut", tint: T3(0.95, 1.0, 1.0), rot: (hh(i, 105) - 0.5) * 1.2 });
  }
  if (row === 18 || row === 19) { // the sandeel school, sweeping across in a long curve
    const n = row === 18 ? 64 : 30, y0 = row === 18 ? -8.6 : -6.4;
    for (let i = 0; i < n; i++) {
      const u = i / n, sweep = c.t * 0.9 + 3 * u, x = -4 + 8 * ((u + c.t * 0.06) % 1), lane = (hh(i, 111) - 0.5);
      const p = Hs([x * 0.7, y0 + 0.7 * Math.sin(u * 5.2 + c.t) + lane * 0.8, 0.6 + 1.1 * Math.cos(u * 4.1) + lane * 1.2]);
      const len = 0.32 + 0.07 * hh(i, 112), dir = Math.cos(sweep) * 0.12;
      c.out.fx.push({ key: `sili${i % 4}`, cw: 256, ch: 64, draw: (pp) => fxSili(pp, i % 4), x: p[0], y: p[1], z: p[2], w: len, h: len * 0.3, mode: "cut", tint: T3(0.85, 1.0, 1.08), rot: dir });
    }
  }
  if (row === 19) { // the puffin flying under water, up toward the surface, a row of sandeels in its bill; its bubbles
    const p = Hs([0.2, -4.4, 0]), sc = 0.7;
    const stroke = q(Math.sin(c.t * 9), 4); // (its wings' stroke in steps, as the key names it)
    c.out.places.push(card(c.cam, "lundi", { st: stroke }, (pp, light) => drawLundi(pp, 1, 0.5 + 0.5 * stroke, true, light), p[0], p[1] - 0.52 * 2.16 * sc * 0.45, p[2], sc));
    for (let i = 0; i < 12; i++) { const u = (c.t * 0.8 + i / 12) % 1, b: V3 = add(p, [-0.6 - 1.6 * u + 0.1 * Math.sin(i * 3 + c.t * 4), 0.12 + 0.9 * u, (hh(i, 121) - 0.5) * 0.4]); c.out.fx.push({ key: "bubble", cw: 128, ch: 128, draw: fxBubble, x: b[0], y: b[1], z: b[2], w: 0.06 + 0.06 * hh(i, 122), h: 0.06 + 0.06 * hh(i, 122), mode: "soft", opacity: 0.9 * (1 - u) }); }
  }
  if (row === 21 || row === 23 || row === 24) { // the dead fish: sinking, resting on the sand, dissolving
    const y = F[1] + 0.13 + 3.6 * (1 - st.sink), fade = 1 - st.dissolve;
    if (fade > 0.02) c.out.fx.push({ key: "dauduFiskur", cw: 512, ch: 256, draw: fxDauduFiskur, x: F[0], y, z: F[2], w: 0.55, h: 0.275, mode: st.dissolve > 0 ? "soft" : "cut", opacity: fade, tint: T3(0.82, 0.98, 1.0), rot: (1 - st.sink) * 0.25 });
    if (row === 23 || row === 24) for (let i = 0; i < 48; i++) { // the decomposers gathering round it: tiny glowing dots
      const a = 6.28 * hh(i, 131), r0 = 1.4 * hh(i, 132) + 0.2, r = 0.16 + r0 * (1 - st.rot * 0.85), p: V3 = add(F, [Math.cos(a) * r * 1.3, 0.05 + 0.08 * hh(i, 133) + 0.03 * Math.sin(c.t * 3 + i), Math.sin(a) * r * 0.7]);
      const tw = 0.6 + 0.4 * Math.sin(c.t * 4 + i * 1.7);
      glow(c, p, 0.05 * tw, T3(0.7, 1.4, 1.1), Math.min(1, 0.3 + st.rot));
    }
    if (row === 24) for (let i = 0; i < 70; i++) { // the glitter it dissolves into, carried up by the current to the surface
      const u = (hh(i, 141) + c.t * 0.05) % 1, p: V3 = add(F, [(hh(i, 142) - 0.5) * 0.8 + 3.5 * u * u, 0.2 + 12 * u, (hh(i, 143) - 0.5) * 0.8 - 1.5 * u]);
      const tw = 0.5 + 0.5 * Math.sin(c.t * 6 + i);
      c.out.fx.push({ key: "sparkle", cw: 128, ch: 128, draw: fxSparkle, x: p[0], y: p[1], z: p[2], w: (0.09 + 0.08 * u) * tw * st.dissolve * 1.6, h: (0.09 + 0.08 * u) * tw * st.dissolve * 1.6, mode: "add", tint: T3(1.0, 1.2, 0.9), rot: i });
    }
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], _look: THREE.Vector3, fov: number, x: Extra): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st, s, w: FACES(s.row ?? 0, st.k), fov, x };
  if (s.set === "gata") gata(c);
  if (s.set === "loft") loft(c);
  if (s.set === "sjor") sjor(c);
  if (s.scene === "stofa") stofa(c);
  if (s.set === "brekka") brekka(c);
  if (s.set === "fjara") fjara(c);
  if (s.scene === "haf") haf(c);
  return out;
};
