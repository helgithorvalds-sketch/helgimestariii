// Kafli 2's people and effects per shot, as card placements (shared/cast/cards.ts). People: Kári and Sóley belted in
// the back seat today (shared/cast/recurring.ts, sitting, the seat belt drawn on their cards), each shot's faces from
// WHO. Effects: the flood's foam rafts, the spray crowns on the bridge's piers and where the torn spans fall, the
// burst at the outlet in the snout, mist; the cauldron's steam, the vent's glow and the cracks under the ice; the
// trickle into the cliff's crack and the dust where the flake's pieces land; the drifting snow in the yard.
import * as THREE from "three";
import { drawKari, drawSoley } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, lidAt, hh, q } from "../../shared/cast/cards";
import { fxGlow, fxCrown, fxSteam, fxBreaker } from "../../shared/look/fx";
import { fxPuff as fxDust } from "../../shared/look/toon";
import { fxFoamRaft, fxSprayCrown, fxCrack, fxTrickle, fxSnowStreak, fxFlakeStreak, fxSnowPlume, fxSnowHaze, fxDebris } from "./fx";
import { ShotDef, stateAt, carOf, SNOUT, BRIDGE, ROAD_Z, floodX, floodHalf, floodSpeed, spanPose, SNEID, ICE_CUT, FLAKE, flakeAt, talusY, SKAFL, HOUSE, DRIFT, FACES, FPS } from "./story";
import { floodWave } from "./flood";
import { sneidTop, sneidLift } from "./cutaways";

type St = ReturnType<typeof stateAt>;
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; st: St };
const T3 = (a: number, b: number, c: number): [number, number, number] => [a, b, c];

// ---------------- the car: who sits where, which face ----------------
/** the kids on the back seat (car frame: x forward, z to the car's right): Kári on the right (+z), Sóley on the left,
 *  the glacier side (-z) */
const SEAT = { x: -1.24, y: 0.62, kari: 0.37, soley: -0.37, scale: 0.86 };
const BELT = "#30333b";
/** Kári and Sóley belted in the back seat (in the cabin, or seen through the windows from outside); faces per row (geo
 *  FACES), Kári pouring from his bottle into his palm in row 12 */
const bill = (c: Ctx, s: ShotDef) => {
  const [cx, cy, cz] = carOf(s, c.f), w = FACES(s.row ?? 12, c.st.late), y = cy + SEAT.y - 0.095 * SEAT.scale, lk = lidAt(c.f, 34), ls = lidAt(c.f, 21);
  c.out.places.push(card(c.cam, "kari-bil", { e: w.kari, b: lk, l: w.kariLook ?? -1, y: w.kariY ?? 0, bt: !!w.bottle }, (p, light) =>
    drawKari(p, w.kari, { mode: "sit", facing: -1, look: w.kariLook ?? -1, lookY: w.kariY ?? 0, light, blink: lk, seatbelt: { col: BELT, side: -1 }, ...(w.bottle ? { prop: ["bottle", 1] as ["bottle", number] } : {}) }),
    cx + SEAT.x, y, cz + SEAT.kari, SEAT.scale));
  c.out.places.push(card(c.cam, "soley-bil", { e: w.soley, b: ls, l: w.soleyLook ?? 1, y: w.soleyY ?? 0 }, (p, light) =>
    drawSoley(p, w.soley, { mode: "sit", facing: 1, look: w.soleyLook ?? 1, lookY: w.soleyY ?? 0, light, blink: ls, seatbelt: { col: BELT, side: 1 } }), cx + SEAT.x, y, cz + SEAT.soley, SEAT.scale));
};

// ---------------- the flood ----------------
/** a spray crown at (x, y, z), w m wide, its phase from the time and a seed */
const spray = (c: Ctx, x: number, y: number, z: number, w: number, seed: number, rate = 1.6) => {
  const ph = q((c.t * rate + hh(seed, 3)) % 1, 6);
  c.out.fx.push({ key: `spray${ph}|${seed % 3}`, cw: 400, ch: 400, draw: (p) => fxSprayCrown(p, ph, seed % 3), x, y: y + w * 0.42, z, w, h: w, upright: true, tint: T3(1.02, 0.98, 0.92) });
};
const hlaup = (c: Ctx, k: number, brk: number) => {
  if (k < 0.05) return;
  const { out } = c, t = c.st.flowT, slow = c.st.slow; // the water's own clock: held back as the flood slows
  // foam rafts riding the flood: a dense band around the bridge, a sparse one the whole way up to the snout
  const raft = (i: number, z0: number, range: number, w: number, seed: number) => {
    const qq = (hh(i, seed) - 0.5) * 1.6, v = floodSpeed(qq, k) * 0.8, z = z0 + ((hh(i, seed + 1) * range + v * t) % range);
    const x = floodX(z) + qq * floodHalf(z, k, slow), y = floodWave(x, z, Math.abs(qq), k, t, slow).y + 0.1;
    out.fx.push({ key: `raft${i % 4}`, cw: 256, ch: 160, draw: (p) => fxFoamRaft(p, i % 4), x, y, z, w: w * (0.6 + 0.8 * hh(i, seed + 2)), h: w * 1.4, flat: true, rot: (hh(i, seed + 3) - 0.5) * 0.6 });
  };
  for (let i = 0; i < 90; i++) raft(i, ROAD_Z - 220, 380, 5, 11);
  for (let i = 0; i < 36; i++) raft(i + 90, SNOUT.z + 60, 1500, 8, 13);
  // the outlet: white water bursting out of the arch: spiky inked breakers 18-25 m wide across its mouth, and mist
  if (slow < 0.3) for (let i = 0; i < 4; i++) {
    const z = SNOUT.z + 6 + 18 * hh(i, 41), x = floodX(z) + ((i + 0.5) / 4 - 0.5) * 80 + (hh(i, 42) - 0.5) * 12, y = floodWave(x, z, 0.2, k, t).y, w = 18 + 7 * hh(i, 43), ph = q((c.t * 0.7 + hh(i, 44)) % 1, 6);
    out.fx.push({ key: `breaker${ph}`, cw: 256, ch: 320, draw: (p) => fxBreaker(p, ph), x, y: y - 2 + w * 0.5, z, w, h: w * 1.25, upright: true });
  }
  out.fx.push({ key: "mistO", cw: 256, ch: 256, draw: (p) => fxSteam(p, 0), x: floodX(SNOUT.z + 12), y: floodWave(floodX(SNOUT.z), SNOUT.z + 12, 0, k, t).y + 9, z: SNOUT.z + 12, w: 110, h: 30, mode: "soft", opacity: 0.35 });
  // the bridge: crowns on every standing pier's upstream face, spray where the waves hit the girders
  for (let j = 0; j <= BRIDGE.spans; j++) {
    const x = BRIDGE.x0 + j * BRIDGE.span, qq = (x - floodX(ROAD_Z)) / floodHalf(ROAD_Z, k);
    if (Math.abs(qq) > 0.9) continue;
    const y = floodWave(x, ROAD_Z - 5, Math.abs(qq), k, t).y;
    spray(c, x, y - 1.0, ROAD_Z - 5.5, 4.5 + 2 * hh(j, 61), 70 + j);
    spray(c, x + 2, y - 0.8, ROAD_Z - 4.5, 3 + 1.5 * hh(j, 62), 80 + j, 2.3);
  }
  for (let i = 0; i < 9; i++) {
    const x = BRIDGE.x0 + 8 + (BRIDGE.spans * BRIDGE.span - 16) * hh(i, 71), span = Math.floor((x - BRIDGE.x0) / BRIDGE.span), p = spanPose(span, brk);
    if (p.dz > 2) continue;
    spray(c, x, BRIDGE.deck - 2.4, ROAD_Z - 4.4, 2.5 + 1.5 * hh(i, 72), 90 + i, 1.9 + hh(i, 73));
  }
  // where the torn spans fall into the flood: a big crown while they go down, and debris riding off (railings, slabs)
  for (const i of [2, 3]) {
    const p = spanPose(i, brk);
    if (p.dz < 1) continue;
    const x = BRIDGE.x0 + (i + 0.5) * BRIDGE.span + p.dx, z = ROAD_Z + p.dz;
    if (p.dy > -BRIDGE.deck - 3) for (let k2 = 0; k2 < 3; k2++) spray(c, x + (k2 - 1) * 9, floodWave(x, z, 0, k, t).y - 1.2, z + 3, 6 + 3 * k2, 100 + i * 3 + k2, 1.3);
    for (let d = 0; d < 4; d++) {
      const dx = x + (hh(d + i * 4, 81) - 0.5) * 30, dz = z + 6 + 22 * hh(d + i * 4, 82) * p.dz / 40, y = floodWave(dx, dz, 0.2, k, t).y, sz2 = 3 + 3 * hh(d, 83);
      out.fx.push({ key: `debris${d % 2}`, cw: 256, ch: 128, draw: (pp) => fxDebris(pp, d % 2), x: dx, y: y + 0.3, z: dz, w: sz2, h: sz2 / 2, upright: true, rot: (hh(d, 84) - 0.5) * 0.8 });
    }
  }
};

// ---------------- under the ice ----------------
const sneid = (c: Ctx, melt: number, crack: number) => {
  const { t, out } = c, [sx, sy, sz] = SNEID, I = ICE_CUT;
  // the magma glows: halos over the chamber and up the dike, in front of the cut (the bed round them painted dark)
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: sx + I.vent, y: sy + I.chamber[0], z: sz + 1, w: I.chamber[1] * 3.2, h: I.chamber[2] * 5, mode: "add", tint: T3(0.85, 0.32, 0.05), opacity: 0.75 });
  for (let i = 0; i < 4; i++) out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: sx + I.vent, y: sy + I.chamber[0] * (0.2 + 0.2 * i), z: sz + 1, w: 26, h: 34, mode: "add", tint: T3(0.8, 0.3, 0.05), opacity: 0.6 });
  // the vent's glow in the cavity, and steam boiling in it
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: sx + I.vent, y: sy + 5, z: sz - 10, w: 34, h: 24, mode: "add", tint: T3(0.9, 0.38, 0.08), opacity: 0.9 });
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.25 + i / 3) % 1;
    out.fx.push({ key: "steamCav", cw: 256, ch: 256, draw: (p) => fxSteam(p, 0.1), x: sx + I.vent + (hh(i, 3) - 0.5) * 16, y: sy + 5 + 10 * u, z: sz - 14, w: 10 + 8 * u, h: 8 + 6 * u, mode: "soft", opacity: 0.3 * (1 - u) });
  }
  // the cauldron steams: inked puffs climbing from the sag in the ice over the vent, leaning in the wind
  const cy = sy + sneidTop(I.vent, -18, melt), n = 14;
  for (let i = 0; i < n; i++) { // a column: puffs packed from the cauldron's floor up, growing and leaning as they rise
    const u = (t * 0.05 + i / n) % 1, sz2 = 14 + 40 * u;
    out.fx.push({ key: `steam${i % 2}`, cw: 500, ch: 420, draw: (p) => { fxCrown(p, 0.2 + 0.4 * (i % 2)); }, x: sx + I.vent + 26 * u * u + (hh(i, 6) - 0.5) * 10 * (0.4 + u), y: cy + 4 + 95 * u, z: sz - 22 - 6 * hh(i, 7),
      w: sz2, h: sz2 * 0.84, tint: T3(1.02, 1.03, 1.06), rot: (hh(i, 8) - 0.5) * 0.4 });
  }
  out.fx.push({ key: "steamFoot", cw: 256, ch: 256, draw: (p) => fxSteam(p, 0), x: sx + I.vent, y: cy + 6, z: sz - 18, w: 70, h: 28, mode: "soft", opacity: 0.8 });
  // cracks: each runs from the lake up through the shelf's cut face to its bulging top, then on back over the dome;
  // they grow on "heldur" (crack 0..1) and widen as they go (the kick lands with them). The face's cards stand out
  // from it by half their width, so a three-quarter lens sees them whole
  if (crack > 0.01) {
    const kc = Math.min(1, crack), wide = 5 + 9 * kc;
    for (let i = 0; i < 5; i++) {
      const lx = I.lake0 + 8 + 20 * i + 6 * hh(i, 9), x = sx + lx, y0 = sy + sneidLift(lx, 0, melt), y1 = sy + sneidTop(lx, 0, melt), kf = q(Math.min(1, kc * 2), 8);
      out.fx.push({ key: `crackF${kf}|${i % 3}`, cw: 512, ch: 96, draw: (p) => fxCrack(p, kf, i % 3), x, y: (y0 + y1) / 2, z: sz + 0.5 * wide + 0.5, w: y1 - y0, h: wide, rot: Math.PI / 2 + (hh(i, 11) - 0.5) * 0.25 });
      for (let j = 0; j < 3; j++) { // over the top, in three 22 m runs (the dome curves under them)
        const kt = q(Math.max(0, Math.min(1, Math.max(0, kc * 2 - 1) * 3 - j)), 8), lz = -11 - 22 * j;
        if (kt <= 0) continue;
        out.fx.push({ key: `crackT${kt}|${(i + j) % 3}`, cw: 512, ch: 96, draw: (p) => fxCrack(p, kt, (i + j) % 3), x: x + 2 * (hh(i + j, 12) - 0.5), y: sy + sneidTop(lx, lz, melt) + 0.6, z: sz + lz, w: 22, h: wide, flat: true, rot: Math.PI / 2 + 0.15 * (hh(i + j, 13) - 0.5) });
      }
    }
  }
};

// ---------------- the cliff ----------------
const berg = (c: Ctx, spall: number) => {
  const { t, out } = c, [fx, fy, fz] = FLAKE.c;
  if (spall < 0.3) { // the trickle down the face into the top of the crack
    const ph = q((t * 0.8) % 1, 8);
    out.fx.push({ key: `trickle${ph}`, cw: 48, ch: 512, draw: (p) => fxTrickle(p, ph), x: fx - 0.32, y: fy + FLAKE.hh + 1.15, z: fz + 0.16, w: 0.09, h: 2.3, rot: 0.06 });
  }
  if (spall > 0) { // dust where the pieces strike
    const now = flakeAt(spall), before = flakeAt(Math.max(0, spall - 0.25));
    if (now.pieces > 1 && before.pieces === 1) for (let i = 0; i < 3; i++) {
      const [x, , z] = now.at[i], u = q(Math.min(1, (spall - 0.4) * 1.4), 6);
      out.fx.push({ key: `dust${u}`, cw: 300, ch: 300, draw: (p) => fxDust(p, u), x, y: talusY(x, z) + 0.4, z, w: 1.6, h: 1.6, mode: "soft" });
    }
  }
};

// ---------------- the yard ----------------
const skafl = (c: Ctx, wind: number) => {
  const { t, out } = c, [sx, sy, sz] = SKAFL, hw = HOUSE.w / 2, hd = HOUSE.d / 2;
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: sx + 3.2, y: sy + 3.25, z: sz + 8.7, w: 1.6, h: 1.4, mode: "add", tint: T3(0.9, 0.62, 0.3), opacity: 0.9 }); // the lantern
  if (wind <= 0) return;
  // skafrenningur near the lens: long smears 2-4 m wide streaming past, 5-15 m off, low (the lens stands at z ~ 30)
  const cx = c.cam.pos.x - sx, cz = c.cam.pos.z - sz;
  for (let i = 0; i < 26; i++) {
    const d = 5 + 10 * hh(i, 31), v = (11 + 5 * hh(i, 33)) * wind;
    const x = cx - 24 + ((hh(i, 34) * 60 + v * t) % 60), z = cz - d, y = 0.1 + 1.6 * hh(i, 35) ** 1.6, w = 2 + 2 * hh(i, 36);
    out.fx.push({ key: "streakN", cw: 128, ch: 24, draw: fxSnowStreak, x: sx + x, y: sy + y, z: sz + z, w, h: 0.14 + 0.1 * hh(i, 37), mode: "soft", rot: -0.05, tint: T3(1.05, 1.08, 1.15), opacity: 0.85 * Math.min(1, wind) ** 2 });
  }
  // the kóf near the lens: big sheets of blowing snow 20-30 m wide and 3-4 m tall, 4-12 m off along the view, sweeping
  // past downwind (+x) over the house's lower half
  // (each sheet's wisps, the lower part of its card, sit on the line from the lens to the house's lower half)
  // (none in the lee, where the wind has dropped under 0.6: row 24 sees the drift clear)
  const fwd = c.up.clone().cross(c.cam.right).setY(0).normalize(), D = Math.max(8, Math.hypot(sx - c.cam.pos.x, sz - c.cam.pos.z));
  for (let i = 0; i < (wind < 0.6 ? 0 : 4); i++) {
    const d = 4 + 8 * hh(i, 51), v = (7 + 4 * hh(i, 52)) * wind, x = c.cam.pos.x + fwd.x * d - 30 + ((hh(i, 53) * 60 + v * t) % 60), z = c.cam.pos.z + fwd.z * d;
    const h = 3 + hh(i, 54), y = c.cam.pos.y + (sy + 0.3 + 1.2 * hh(i, 57) - c.cam.pos.y) * (d / D) + 0.2 * h;
    out.fx.push({ key: `kofN${i % 3}`, cw: 512, ch: 96, draw: (p) => fxSnowHaze(p, 7 + (i % 3)), x, y, z, w: 20 + 10 * hh(i, 55), h, mode: "soft", opacity: 0.5 * Math.min(1, wind), tint: T3(1.08, 1.1, 1.15) });
  }
  // a blizzard of flakes near the lens: 3:1 streaks 2-14 m off along the view, blowing across it (+x) and sinking
  const rot = Math.atan2(c.up.x, c.cam.right.x) - 0.12;
  for (let i = 0; i < 160; i++) {
    const d = 2 + 12 * hh(i, 91), v = (8 + 6 * hh(i, 92)) * wind, x = c.cam.pos.x + fwd.x * d - 14 + ((hh(i, 93) * 28 + v * t) % 28), z = c.cam.pos.z + fwd.z * d;
    const y = sy + 0.15 + ((5 * hh(i, 94) - 0.7 * t) % 5 + 5) % 5, w = 0.14 + 0.08 * hh(i, 95);
    out.fx.push({ key: "flakeS", cw: 48, ch: 16, draw: fxFlakeStreak, x, y, z, w, h: w / 3, rot, mode: "soft", tint: T3(1.1, 1.1, 1.15) });
  }
  // the kóf: bands of blowing snow 0-1.5 m deep sweeping across the yard, the house front and the fence (none in the
  // lee's calm under 0.6: row 24 stands in the lee, where it slows and the drift and the wall behind it show clear)
  for (let i = 0; i < (wind < 0.6 ? 0 : 10); i++) {
    const z = [hd + 1.2, 9.6, 12, 6, 15][i % 5] + (hh(i, 41) - 0.5) * 2, x = -40 + ((hh(i, 42) * 80 + 10 * wind * t) % 80);
    out.fx.push({ key: `kof${i % 3}`, cw: 512, ch: 96, draw: (p) => fxSnowHaze(p, i % 3), x: sx + x, y: sy + 0.7, z: sz + z, w: 16, h: 1.8, mode: "soft", opacity: 0.75 * Math.min(1, wind) ** 2, tint: T3(1.08, 1.1, 1.15) });
  }
  /** the snow's speed at x (local): full in the open, slowed in the house's lee over the drift */
  const lee = (x: number, z: number) => (x > hw - 1 && x < hw + DRIFT.len && Math.abs(z) < hd + 3 ? 0.25 + 0.75 * Math.min(1, (x - hw) / DRIFT.len) ** 2 : 1);
  for (let i = 0; i < 420; i++) { // streaks low over the snow, left to right; they slow and sink in the lee
    const z = -18 + 42 * hh(i, 1), y0 = 0.08 + 2.6 * hh(i, 2) ** 2, v = (9 + 6 * hh(i, 3)) * wind;
    let x = -40 + ((hh(i, 4) * 80 + v * t) % 80);
    if (Math.abs(z) < hd + 0.3 && x > -hw - 0.3 && x < hw + 0.3) x = -hw - 0.5 - 2 * hh(i, 5); // not through the house
    const k = lee(x, z), sink = k < 1 ? (1 - k) * y0 : 0, w = (1.0 + 1.4 * hh(i, 6)) * (0.5 + 0.5 * k);
    out.fx.push({ key: "streak", cw: 128, ch: 24, draw: fxSnowStreak, x: sx + x, y: sy + 0.15 + y0 - sink * 0.9, z: sz + z, w, h: 0.1 + 0.07 * hh(i, 7), mode: "soft", rot: -0.04 - 0.06 * hh(i, 8), tint: T3(1.15, 1.17, 1.2) });
  }
  // flakes higher up, blowing across and falling: 3:1 streaks along the wind as the lens sees it (+x, sinking a little)
  for (let i = 0; i < 140; i++) {
    const z = -16 + 40 * hh(i, 11), v = (6 + 5 * hh(i, 12)) * wind, x = -40 + ((hh(i, 13) * 80 + v * t) % 80), y = 0.5 + ((7 * hh(i, 14) - 0.6 * t) % 7 + 7) % 7;
    out.fx.push({ key: "flakeS", cw: 48, ch: 16, draw: fxFlakeStreak, x: sx + x, y: sy + y, z: sz + z, w: 0.3, h: 0.09, rot, mode: "soft", tint: T3(1.1, 1.1, 1.15) });
  }
  for (let i = 0; i < (wind < 0.6 ? 0 : 14); i++) { // haze bands along the ground (none in the lee's calm, row 24)
    const z = -14 + 30 * hh(i, 21), x = -50 + ((hh(i, 22) * 100 + 8 * wind * t) % 100);
    out.fx.push({ key: `haze${i % 3}`, cw: 512, ch: 96, draw: (p) => fxSnowHaze(p, i % 3), x: sx + x, y: sy + 0.5, z: sz + z, w: 14, h: 1.6, mode: "soft", opacity: 0.55 * Math.min(1, wind) ** 2 });
  }
  // plumes: snow smoking off the roof's ridge and its lee eave, and off the drift's crest, streaming downwind (+x), thinning
  // as the wind drops (row 24, in the lee, sees the gable through them)
  const plume = (x: number, y: number, z: number, w: number, seed: number) => {
    const ph = q((t * 0.9 + hh(seed, 61)) % 1, 6), k = 0.85 + 0.3 * Math.sin(ph * Math.PI * 2);
    out.fx.push({ key: `plume${seed % 3}`, cw: 256, ch: 96, draw: (p) => fxSnowPlume(p, seed % 3), x: x + w * 0.45, y, z, w: w * k, h: w * 0.38 * k, rot, mode: "soft", opacity: Math.min(1, wind), tint: T3(1.12, 1.14, 1.18) });
  };
  for (let i = 0; i < 3; i++) plume(sx + hw - 0.3, sy + HOUSE.h + 1.9 - 0.6 * i, sz + (i - 1) * 2.4, 9 + 2.5 * i, 70 + i);
  const crest = DRIFT.h * 0.9 * c.st.drift;
  // (the crest smokes only in a wind: in the lee's calm its plumes stood between the lens and the wall the drift banks against)
  if (crest > 0.4 && wind >= 0.6) for (let i = 0; i < 4; i++) plume(sx + hw + 0.6 * DRIFT.len, sy + crest + 0.3, sz + (i - 1.5) * 2.6, 5 + 1.5 * hh(i, 62), 80 + i);
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number]): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st };
  if (s.scene === "bill" || s.scene === "sandur") bill(c, s);
  if (s.scene === "hlaup" && s.set !== "botn") hlaup(c, st.flood, st.brk);
  if (s.set === "sneid") sneid(c, st.melt, st.crack);
  if (s.scene === "berg") berg(c, st.spall);
  if (s.scene === "skafl") skafl(c, st.wind);
  return out;
};
