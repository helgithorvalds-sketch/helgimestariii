// Kafli 2's people and effects per shot, as card placements (shared/cast/cards.ts). People: Kári and Sóley belted in
// the back seat today (shared/cast/recurring.ts, sitting, the seat belt drawn on their cards), each shot's faces from
// WHO. Effects: the flood's foam rafts, the spray crowns on the bridge's piers and where the torn spans fall, the
// burst at the outlet in the snout, mist; the cauldron's steam, the vent's glow and the cracks under the ice; the
// trickle into the cliff's crack and the dust where the flake's pieces land; the drifting snow in the yard.
import * as THREE from "three";
import { Expr } from "../../shared/look/toon";
import { drawKari, drawSoley } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, lidAt, hh, q } from "../../shared/cast/cards";
import { fxGlow, fxCrown, fxSteam } from "../../shared/look/fx";
import { fxPuff as fxDust } from "../../shared/look/toon";
import { fxFoamRaft, fxSprayCrown, fxCrack, fxTrickle, fxSnowStreak, fxFlake, fxSnowHaze } from "./fx";
import { FPS, ShotDef, stateAt, carAt, SNOUT, BRIDGE, ROAD_Z, floodX, floodHalf, spanPose, SNEID, ICE_CUT, FLAKE, flakeAt, talusY, SKAFL, HOUSE, DRIFT } from "./story";
import { floodWave } from "./flood";
import { sneidTop, sneidLift } from "./cutaways";

type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number] };
const T3 = (a: number, b: number, c: number): [number, number, number] => [a, b, c];

// ---------------- the car: who sits where, which face ----------------
/** the kids on the back seat (car frame: x forward, z to the car's right): Kári behind the driver's right (+z, screen
 *  left from the front), Sóley on the left by the glacier side (-z, screen right) */
const SEAT = { x: -1.24, y: 0.62, kari: 0.37, soley: -0.37, scale: 0.86 };
const BELT = "#30333b";
type Who = { kari: Expr; soley: Expr; kariLook?: number; soleyLook?: number; kariY?: number; soleyY?: number };
/** the faces per Skotlisti row (Task 2.2 times the changes to the words) */
const WHO = (row: number): Who => {
  switch (row) {
    case 17: return { kari: "smile", soley: "whistle", soleyLook: 1 };
    case 28: return { kari: "whistle", soley: "smile", kariLook: -1, kariY: 2 };
    default: return { kari: "grin", soley: "whistle", soleyLook: -1 }; // 12: Kári doubts (grin), Sóley watches him
  }
};
const bill = (c: Ctx, s: ShotDef) => {
  const [cx, cy, cz] = carAt(c.t), w = WHO(s.row ?? 12), y = cy + SEAT.y - 0.095 * SEAT.scale, lk = lidAt(c.f, 34), ls = lidAt(c.f, 21);
  c.out.places.push(card(c.cam, "kari-bil", { e: w.kari, b: lk, l: w.kariLook ?? -1, y: w.kariY ?? 0 }, (p, light) =>
    drawKari(p, w.kari, { mode: "sit", facing: -1, look: w.kariLook ?? -1, lookY: w.kariY ?? 0, light, blink: lk, seatbelt: { col: BELT, side: -1 } }), cx + SEAT.x, y, cz + SEAT.kari, SEAT.scale));
  c.out.places.push(card(c.cam, "soley-bil", { e: w.soley, b: ls, l: w.soleyLook ?? 1, y: w.soleyY ?? 0 }, (p, light) =>
    drawSoley(p, w.soley, { mode: "sit", facing: 1, look: w.soleyLook ?? 1, lookY: w.soleyY ?? 0, light, blink: ls, seatbelt: { col: BELT, side: 1 } }), cx + SEAT.x, y, cz + SEAT.soley, SEAT.scale));
};

// ---------------- the flood ----------------
/** a spray crown at (x, y, z), w m wide, its phase from the time and a seed */
const spray = (c: Ctx, x: number, y: number, z: number, w: number, seed: number, rate = 1.6) => {
  const ph = q((c.t * rate + hh(seed, 3)) % 1, 6);
  c.out.fx.push({ key: `spray${ph}|${seed % 3}`, cw: 400, ch: 400, draw: (p) => fxSprayCrown(p, ph, seed % 3), x, y: y + w * 0.42, z, w, h: w, upright: true, tint: T3(1.02, 0.98, 0.92) });
};
const hlaup = (c: Ctx, s: ShotDef, k: number, brk: number) => {
  if (k < 0.05) return;
  const { t, out } = c;
  // foam rafts riding the flood: a dense band around the bridge, a sparse one the whole way up to the snout
  const raft = (i: number, z0: number, range: number, w: number, seed: number) => {
    const qq = (hh(i, seed) - 0.5) * 1.6, v = 7 + 7 * k * (1 - 0.6 * qq * qq), z = z0 + ((hh(i, seed + 1) * range + v * t) % range);
    const x = floodX(z) + qq * floodHalf(z, k), y = floodWave(x, z, Math.abs(qq), k, t).y + 0.1;
    out.fx.push({ key: `raft${i % 4}`, cw: 256, ch: 160, draw: (p) => fxFoamRaft(p, i % 4), x, y, z, w: w * (0.6 + 0.8 * hh(i, seed + 2)), h: w * 1.4, flat: true, rot: (hh(i, seed + 3) - 0.5) * 0.6 });
  };
  for (let i = 0; i < 90; i++) raft(i, ROAD_Z - 220, 380, 5, 11);
  for (let i = 0; i < 70; i++) raft(i + 90, SNOUT.z + 60, 1500, 16, 13);
  // the outlet: white water bursting from under the ice, crowns and mist
  for (let i = 0; i < 9; i++) {
    const z = SNOUT.z + 10 + 34 * hh(i, 41), x = floodX(z) + (hh(i, 42) - 0.5) * 120, y = floodWave(x, z, 0.2, k, t).y;
    spray(c, x, y - 2, z, 18 + 14 * hh(i, 43), 50 + i, 1.1);
  }
  out.fx.push({ key: "mistO", cw: 256, ch: 256, draw: (p) => fxSteam(p, 0), x: floodX(SNOUT.z + 30), y: floodWave(floodX(SNOUT.z), SNOUT.z + 30, 0, k, t).y + 14, z: SNOUT.z + 30, w: 150, h: 70, mode: "soft", opacity: 0.6 });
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
  // where the torn spans fall into the flood: a big crown while they go down
  for (const i of [2, 3]) {
    const p = spanPose(i, brk);
    if (p.dz < 1 || p.dy < -BRIDGE.deck - 3) continue;
    const x = BRIDGE.x0 + (i + 0.5) * BRIDGE.span + p.dx, z = ROAD_Z + p.dz;
    for (let k2 = 0; k2 < 3; k2++) spray(c, x + (k2 - 1) * 9, floodWave(x, z, 0, k, t).y - 1.2, z + 3, 8 + 3 * k2, 100 + i * 3 + k2, 1.3);
  }
  out.fx.push({ key: "mistB", cw: 256, ch: 256, draw: (p) => fxSteam(p, 0), x: floodX(ROAD_Z), y: BRIDGE.deck + 1, z: ROAD_Z - 8, w: 90, h: 22, mode: "soft", opacity: 0.32 });
};

// ---------------- under the ice ----------------
const sneid = (c: Ctx, melt: number, crack: number) => {
  const { t, out } = c, [sx, sy, sz] = SNEID, I = ICE_CUT;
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
  // cracks: up the cut face of the shelf where it bends, and across its top
  if (crack > 0.01) {
    const kk = q(Math.min(1, crack), 8);
    for (let i = 0; i < 5; i++) {
      const x = sx + I.lake0 + 10 + 22 * i + 8 * hh(i, 9), y0 = sy + sneidLift(x - sx, melt);
      out.fx.push({ key: `crackF${kk}|${i % 3}`, cw: 512, ch: 96, draw: (p) => fxCrack(p, kk, i % 3), x, y: y0 + 26 + 8 * hh(i, 10), z: sz + 0.3, w: 56, h: 7, rot: Math.PI / 2 + (hh(i, 11) - 0.5) * 0.4 });
      out.fx.push({ key: `crackT${kk}|${(i + 1) % 3}`, cw: 512, ch: 96, draw: (p) => fxCrack(p, kk, (i + 1) % 3), x, y: sy + sneidTop(x - sx, -30 - 25 * i, melt) + 0.3, z: sz - 30 - 25 * i, w: 70, h: 12, flat: true, rot: 0.2 * (hh(i, 12) - 0.5) });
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
  if (wind <= 0) return;
  const { t, out } = c, [sx, sy, sz] = SKAFL, hw = HOUSE.w / 2, hd = HOUSE.d / 2;
  /** the snow's speed at x (local): full in the open, slowed in the house's lee over the drift */
  const lee = (x: number, z: number) => (x > hw - 1 && x < hw + DRIFT.len && Math.abs(z) < hd + 3 ? 0.25 + 0.75 * Math.min(1, (x - hw) / DRIFT.len) ** 2 : 1);
  for (let i = 0; i < 420; i++) { // streaks low over the snow, left to right; they slow and sink in the lee
    const z = -18 + 42 * hh(i, 1), y0 = 0.08 + 2.6 * hh(i, 2) ** 2, v = (9 + 6 * hh(i, 3)) * wind;
    let x = -40 + ((hh(i, 4) * 80 + v * t) % 80);
    if (Math.abs(z) < hd + 0.3 && x > -hw - 0.3 && x < hw + 0.3) x = -hw - 0.5 - 2 * hh(i, 5); // not through the house
    const k = lee(x, z), sink = k < 1 ? (1 - k) * y0 : 0, w = (1.0 + 1.4 * hh(i, 6)) * (0.5 + 0.5 * k);
    out.fx.push({ key: "streak", cw: 128, ch: 24, draw: fxSnowStreak, x: sx + x, y: sy + 0.15 + y0 - sink * 0.9, z: sz + z, w, h: 0.1 + 0.07 * hh(i, 7), mode: "soft", rot: -0.04 - 0.06 * hh(i, 8), tint: T3(1.15, 1.17, 1.2) });
  }
  for (let i = 0; i < 140; i++) { // flakes higher up, blowing across and falling
    const z = -16 + 40 * hh(i, 11), v = (6 + 5 * hh(i, 12)) * wind, x = -40 + ((hh(i, 13) * 80 + v * t) % 80), y = 0.5 + ((7 * hh(i, 14) - 0.6 * t) % 7 + 7) % 7;
    out.fx.push({ key: "flake", cw: 32, ch: 32, draw: fxFlake, x: sx + x, y: sy + y, z: sz + z, w: 0.07, h: 0.07, mode: "soft" });
  }
  for (let i = 0; i < 14; i++) { // haze bands along the ground, and snow smoking off the ridge and the drift's crest
    const z = -14 + 30 * hh(i, 21), x = -50 + ((hh(i, 22) * 100 + 8 * wind * t) % 100);
    out.fx.push({ key: `haze${i % 3}`, cw: 512, ch: 96, draw: (p) => fxSnowHaze(p, i % 3), x: sx + x, y: sy + 0.5, z: sz + z, w: 14, h: 1.6, mode: "soft", opacity: 0.55 });
  }
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.7 + i / 3) % 1;
    out.fx.push({ key: "hazeR", cw: 512, ch: 96, draw: (p) => fxSnowHaze(p, 4), x: sx + 1 + 7 * u, y: sy + HOUSE.h + 2.4 + 0.8 * u, z: sz + (i - 1) * 2.2, w: 6 + 4 * u, h: 1.2, mode: "soft", opacity: 0.6 * (1 - u) });
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number]): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact };
  if (s.scene === "bill") bill(c, s);
  if (s.scene === "hlaup") hlaup(c, s, st.flood, st.brk);
  if (s.set === "sneid") sneid(c, st.melt, st.crack);
  if (s.scene === "berg") berg(c, st.spall);
  if (s.scene === "skafl") skafl(c, st.wind);
  return out;
};
