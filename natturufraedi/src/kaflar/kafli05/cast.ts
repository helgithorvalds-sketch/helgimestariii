// Kafli 5's people and effects per shot, as card placements (shared/cast/cards.ts). In Sóley's room: Sóley pulling her
// red lopahúfa off (the wool crackling at her hair), in her parka with snow on its shoulders, her hair standing up
// with static, her hand at the door's metal handle or the light switch, the spark between her finger and the handle
// (its flash, its blue glow on her face), the close-up of her pointing finger; Kári on the bed reading, laughing, with
// his hand mirror held up; both at the window, their noses to the frosted pane, the aurora's green on their faces and
// on the glass; the lamp and the fairy lights, the window's light on the floor (the moon's blue, the aurora's green).
// Outdoors: the moon over the frosty town, the town's lights streaked on the fjord, the two in the garden under the
// aurora in parkas and hats, their breath smoking in the frost.
import * as THREE from "three";
import { SOLEY, KARI, SEEDS, drawKari } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, hh, q, handOn, onCard, facingTo, fromCard, facePts, SU } from "../../shared/cast/cards";
import { bodyFront, Pen, Outfit, Expr, type FrontOpts, type Reach } from "../../shared/look/toon";
import { fxGlow, fxMoon, fxSteam } from "../../shared/look/fx";
import { HANDLE, WINDOW, ROOM } from "../../shared/sets/herbergi";
import { roomGlows } from "../../shared/sets/herbergi-fx";
import { lot, shoreX, type V3 } from "../../shared/sets/himinn-geo";
import { ShotDef, stateAt, stateOf, FACES, FPS, inRoom, SPOTS, ROOM_YAW, type Faces } from "./story";
import { fxSpark, fxSparkInk, fxStar, fxCrackle, hufa, staticHair, snowClumps, book, mirror, drawHand, HAND_TIP, fxGlassAurora, fxWindowPool, fxStreak } from "./fx";

type St = ReturnType<typeof stateAt>;
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; st: St; s: ShotDef; w: Faces };
export const KID_SCALE = 0.95;
/** Sóley just in from the frost: a navy parka over her lopapeysa (its hood down), no hat (it is in her hand) */
const SOLEY_PARKA: Outfit = { ...SOLEY, jacket: "#2f4f7a", anorak: true, lopi: undefined };
/** Sóley in the garden: the parka and her red lopahúfa with its white band and pompom */
const SOLEY_UTI: Outfit = { ...SOLEY_PARKA, hat: "beanie", cap: "#c8402f", hatBand: "#f4efe3", pompom: "#f4efe3" };
/** the spark's blue (HDR, past 1: the bloom takes it) */
const SPARK: [number, number, number] = [1.7, 2.3, 3.4];

/** Sóley's card: her outfit, the hair standing up behind her head (drawn first, so the head hides its roots), the hat
 *  coming off in her hand (drawn over the body, her hand's dot on its brim), snow on her shoulders */
type Sol = { expr: Expr; outfit?: Outfit; mode?: "stand" | "sit"; facing: -1 | 0 | 1; look?: number; lookY?: number; blink?: number; reach?: Reach[]; hair?: number; hat?: number; hatSide?: -1 | 1; snow?: boolean; point?: boolean;
  /** her first reach hand's index finger out along the arm (raised: "look!") */
  finger?: boolean;
  /** her first reach hand's index finger toward this point of the card, its tip there (at the handle: fingerAt) */
  fingerTip?: [number, number] };
/** where the hat is (design units: its brim's middle, its turn) when it is k off her head (0 on .. 1 off), and the
 *  hand's point on its brim */
const hatAt = (k: number, side: -1 | 1, facing: -1 | 0 | 1, mode: "stand" | "sit" = "stand") => {
  const P = facePts(SEEDS.soley, facing, mode), W = 2 * P.a, x = 300 + side * W * (0.05 + 0.3 * k), y = P.crown + W * (0.26 - 0.55 * k);
  return { x, y, w: W * 0.92, rot: side * (0.1 + 0.45 * k), hand: [x + side * W * 0.38, y - W * 0.02] as [number, number] };
};
const drawSol = (pp: Pen, light: number, a: Sol) => {
  const P = facePts(SEEDS.soley, a.facing, a.mode ?? "stand"), side = a.hatSide ?? 1;
  if (a.hair) staticHair(pp, 300, P.hc, P.a * 1.04, a.hair, SOLEY.hair!, 21);
  const hat = a.hat !== undefined ? hatAt(a.hat, side, a.facing, a.mode) : null;
  const reach: Reach[] = [...(a.reach ?? []), ...(hat ? [{ side, to: hat.hand }] : [])];
  const o: FrontOpts = { mode: a.mode ?? "stand", expr: a.expr, seed: SEEDS.soley, headTilt: 4, facing: a.facing, look: a.look ?? 0, lookY: a.lookY ?? 0, blink: a.blink ?? 0, light,
    ...(reach.length ? { reach } : {}), ...(a.point ? { point: 1 } : {}) };
  bodyFront(pp, a.outfit ?? SOLEY, o);
  if (a.snow) for (const s of [-1, 1]) { const [x, y] = P.shoulder(s); snowClumps(pp, x, y - 3 * P.u, P.u, 7 + s); }
  if (a.fingerTip && a.reach?.length) { const h = a.reach[0].to; pp.stroke([h, a.fingerTip], 3.8 * P.u); pp.dot(a.fingerTip[0], a.fingerTip[1], 2.2 * P.u); }
  else if (a.finger && a.reach?.length) {
    const r = a.reach[0], S = P.shoulder(r.side), dx = r.to[0] - S[0], dy = r.to[1] - S[1], l = Math.hypot(dx, dy) || 1, tip: [number, number] = [r.to[0] + (dx / l) * 17 * P.u, r.to[1] + (dy / l) * 17 * P.u];
    pp.stroke([r.to, tip], 3.8 * P.u); pp.dot(tip[0], tip[1], 2.2 * P.u);
  }
  if (hat) { hufa(pp, hat.x, hat.y, hat.w, hat.rot); pp.dot(hat.hand[0], hat.hand[1], 5.5 * P.u); }
};

// ---------------- the room ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** the handle's lever where a finger meets it (the room's frame): its room-side face, a little toward the door's edge */
export const LEVER: V3 = [HANDLE[0] + 0.016, HANDLE[1], HANDLE[2] + 0.03];
/** where a world point appears on a card standing at `at` (turned to the lens about y): the point of the card's plane
 *  on the lens's ray to it, so a drawn mark there and the point line up on screen */
const rayOnCard = (cam: CamInfo, at: V3, P: V3): V3 => {
  const nx = cam.pos.x - at[0], nz = cam.pos.z - at[2], l = Math.hypot(nx, nz) || 1, n = [nx / l, 0, nz / l];
  const d = [P[0] - cam.pos.x, P[1] - cam.pos.y, P[2] - cam.pos.z], t = ((at[0] - cam.pos.x) * n[0] + (at[2] - cam.pos.z) * n[2]) / (d[0] * n[0] + d[2] * n[2]);
  return [cam.pos.x + d[0] * t, cam.pos.y + d[1] * t, cam.pos.z + d[2] * t];
};
/** Sóley's hand at the handle (rows 6, 9; Task 5.1 review 1, I2): where she stands, her facing, her reach to just above
 *  the lever's end, her finger from the hand toward the lever as the lens sees it (its tip a little short of it: the
 *  spark's gap), in card units (tipD) and in the world (hand, tip; and `lever`, the lever's point on her card's plane) */
export const fingerAt = (s: ShotDef, f: number, cam: CamInfo) => {
  // (by lamplight the gap is wider, so the flash's inked bolt has room to read on the pale door; in the dark it is light)
  const dark = stateOf(s, f).lamps === "off", at = inRoom(dark ? SPOTS.door : SPOTS.door6), fac = facingTo(cam, at, inRoom(HANDLE)), P = facePts(SEEDS.soley, fac);
  const hand = rayOnCard(cam, at, inRoom(add(LEVER, dark ? [0.05, 0.13, 0.05] : [0.09, 0.25, 0.09]))), lever = rayOnCard(cam, at, inRoom(LEVER)), gap = (dark ? 14 : 34) * P.u;
  const to = onCard(cam, at, KID_SCALE, hand), lv = onCard(cam, at, KID_SCALE, lever), reach: Reach = { side: to[0] >= 300 ? 1 : -1, to: [q(to[0], 1), q(to[1], 1)] };
  const dx = lv[0] - reach.to[0], dy = lv[1] - reach.to[1], l = Math.hypot(dx, dy) || 1, len = Math.min(16 * P.u, Math.max(5 * P.u, l - gap)); // (what is left is the spark's gap: the bolt's length)
  const tipD: [number, number] = [q(reach.to[0] + (dx / l) * len, 1), q(reach.to[1] + (dy / l) * len, 1)];
  return { at, fac, reach, tipD, hand: fromCard(cam, at, KID_SCALE, reach.to, 0), tip: fromCard(cam, at, KID_SCALE, tipD, 0), lever };
};
/** the spark between two world points: its jagged bolt turned along them as the lens sees them, the flash's star and a
 *  wide blue glow round it, all as bright as the spark is now */
const spark = (c: Ctx, a: V3, b: V3, k: number, big0: number, pull = 0.09, ink = false) => {
  if (k <= 0.02) return;
  // (its cards slide `pull` m along the view ray toward the lens, sized to keep their look: a billboard right at the gap
  // would cut into the door, and her braid can stand between)
  const m0: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], ray = new THREE.Vector3(c.cam.pos.x - m0[0], c.cam.pos.y - m0[1], c.cam.pos.z - m0[2]);
  const dist = ray.length(), sc = (dist - pull) / dist, toLens = ray.normalize().multiplyScalar(pull), big = big0 * sc;
  const m: V3 = [m0[0] + toLens.x, m0[1] + toLens.y, m0[2] + toLens.z], d = [(b[0] - a[0]) * sc, (b[1] - a[1]) * sc, (b[2] - a[2]) * sc];
  const sx = d[0] * c.cam.right.x + d[1] * c.cam.right.y + d[2] * c.cam.right.z, sy = d[0] * c.up.x + d[1] * c.up.y + d[2] * c.up.z, len = Math.hypot(...d);
  const T = (s: number): [number, number, number] => [SPARK[0] * s, SPARK[1] * s, SPARK[2] * s], ph = Math.floor(c.f / 2) % 4;
  // (the bolt spans the gap, a hair short of its ends; its inked cut-out 1.4x, so it touches the fingertip and the lever)
  const bw = Math.max(len * 0.9, 0.03 * big), bh = Math.max(bw * 0.55, 0.02 * big), rot = Math.atan2(sy, sx), gl = ink ? 0.26 : 0.5;
  // (by lamplight the light alone washes out to white on the pale door: under it the bolt as an inked comic cut-out)
  if (ink && k > 0.3) c.out.fx.push({ key: `sparkInk${ph}`, cw: 256, ch: 128, draw: (p) => fxSparkInk(p, ph + 1), x: m[0], y: m[1], z: m[2], w: 1.4 * bw, h: 1.4 * bh, rot, mode: "cut" });
  c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: m[0], y: m[1], z: m[2], w: gl * big, h: gl * big, mode: "add", tint: [0.08 * k, 0.2 * k, 0.85 * k], opacity: ink ? 0.7 : 1 });
  c.out.fx.push({ key: "star", cw: 256, ch: 256, draw: fxStar, x: m[0], y: m[1], z: m[2], w: 0.06 * big, h: 0.06 * big, mode: "add", tint: [0.8 * k, 1.3 * k, 2.6 * k] });
  // (the bolt's tint keeps its blue under the tone map: white only in its core)
  c.out.fx.push({ key: `spark${ph}`, cw: 256, ch: 128, draw: (p) => fxSpark(p, ph + 1), x: m[0], y: m[1], z: m[2], w: bw, h: bh, rot, mode: "add", tint: [0.9 * k, 1.45 * k, 2.8 * k] });
};
/** the window's light on the floor (the moon's blue in the dark, the aurora's green), a little into the room */
const windowPool = (c: Ctx, tint: [number, number, number]) => {
  const p = inRoom([(WINDOW.x0 + WINDOW.x1) / 2, 0.012, ROOM.z0 + 1.05]);
  c.out.fx.push({ key: "winpool", cw: 512, ch: 512, draw: fxWindowPool, x: p[0], y: p[1], z: p[2], w: 1.25, h: 1.5, flat: true, rot: ROOM_YAW, mode: "add", tint, opacity: 0.55 });
};
const room = (c: Ctx) => {
  const { s, w, st } = c, W = inRoom, ls = lidAt(c.f, 21), lk = lidAt(c.f, 34), dark = st.lamps === "off", aurora = s.light === "aurora";
  if (!dark) roomGlows(c.out, W, c.t, [0.7, 0.42, 0.16]);
  if (dark) windowPool(c, aurora ? [0.25, 0.85, 0.5] : [0.35, 0.5, 0.95]);
  // ---- Sóley ----
  // (row 10's first shot is the sky through the window, as they see it: no one in front of it)
  const pov = !!w.atWindow && s.set !== "glugginn";
  const spot = w.atWindow ? SPOTS.winS : w.reach === "handle" ? (dark ? SPOTS.door : SPOTS.door6) : w.reach === "switch" ? SPOTS.switch : s.row === 4 ? SPOTS.enter : s.row === 5 ? SPOTS.middle : s.row === 1 ? SPOTS.hook : w.mirror ? SPOTS.soleyMid : w.point ? SPOTS.winS11 : null;
  if (w.soley && spot && !pov) {
    const toHandle = w.reach === "handle", toSwitch = w.reach === "switch", fg = toHandle ? fingerAt(s, c.f, c.cam) : null, at = fg ? fg.at : W(spot);
    const fac: -1 | 0 | 1 = fg ? fg.fac : toSwitch ? facingTo(c.cam, at, W(HANDLE)) : w.soleyLook ? (w.soleyLook > 0 ? 1 : -1) : 0;
    // her hand: just above the handle's lever, its finger toward it (fingerAt), or on the switch's rocker
    const reach: Reach[] = fg ? [fg.reach] : toSwitch ? [handOn(c.cam, at, KID_SCALE, W([-2.05, 1.22, 1.44]))] : w.point && !w.outdoor ? [{ side: 1, to: [452, 352] }] : [];
    const sol: Sol = { expr: w.soley, outfit: w.parka ? SOLEY_PARKA : SOLEY, facing: fac, look: w.soleyLook ?? fac, lookY: w.soleyY ?? 0, blink: w.soley === "shock" || w.soley === "pained" ? 0 : ls,
      reach, hair: w.hair, hat: w.hatInHand ? st.hat : undefined, hatSide: 1, snow: w.parka, finger: !!w.point, ...(fg ? { fingerTip: fg.tipD } : {}) };
    c.out.places.push(card(c.cam, "soley", { ...sol, reach: reach.map((r) => r.to), f: undefined, outfit: w.parka ? 1 : 0 }, (pp, light) => drawSol(pp, light, sol), at[0], at[1], at[2], KID_SCALE));
    if (!w.atWindow || c.s.set !== "glugginn") blob(c.out, at[0], at[1], at[2], c.contact, KID_SCALE);
    // the crackle in the hat's wool, at its brim over her hair
    if (st.crackle > 0 && sol.hat !== undefined) {
      const h = hatAt(sol.hat, 1, fac);
      for (let i = 0; i < 3; i++) {
        const pt = fromCard(c.cam, at, KID_SCALE, [h.x + (i - 1) * 40, h.y + 18], 0.04), ph = (Math.floor(c.f / 2) + i) % 3;
        c.out.fx.push({ key: `crackle${ph}`, cw: 256, ch: 128, draw: (p) => fxCrackle(p, ph + 2), x: pt[0], y: pt[1], z: pt[2], w: 0.16, h: 0.08, rot: (i - 1) * 0.3, mode: "add", tint: [SPARK[0] * st.crackle, SPARK[1] * st.crackle, SPARK[2] * st.crackle] });
      }
    }
    // the spark from her fingertip to the handle (rows 6, 9; inked by lamplight); in the dark (row 9) its blue lights her face
    if (st.spark > 0 && fg) spark(c, fg.tip, fg.lever, st.spark, dark ? 1.6 : 2.2, dark ? 0.5 : 0.09, !dark);
    if (st.spark > 0 && toHandle && dark) {
      const P = facePts(SEEDS.soley, fac), fp = fromCard(c.cam, at, KID_SCALE, [300 + fac * 20, P.hc + 10], 0.1);
      c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: fp[0], y: fp[1], z: fp[2], w: 0.5, h: 0.5, mode: "add", tint: [0.12 * st.spark, 0.3 * st.spark, 1.1 * st.spark], opacity: 0.95 });
    }
  }
  // ---- the close-up: her pointing hand, its fingertip a centimetre off the lever (row 8) ----
  if (w.finger) {
    const tip = W(add(LEVER, [0.012, 0.004, 0.006])), sc = 0.26, rx = c.cam.right.x, rz = c.cam.right.z, rl = Math.hypot(rx, rz) || 1;
    const x = (HAND_TIP[0] - 300) * SU * sc, y = (975 - HAND_TIP[1]) * SU * sc, foot: V3 = [tip[0] - (rx / rl) * x, tip[1] - y, tip[2] - (rz / rl) * x];
    c.out.places.push(card(c.cam, "hand", {}, (pp, light) => drawHand(pp, light), foot[0], foot[1], foot[2], sc));
    if (st.spark > 0) spark(c, tip, W(LEVER), st.spark, 1);
  }
  // ---- Kári ----
  if (w.kari && !pov) {
    const kp = W(w.atWindow ? SPOTS.winK : w.point ? SPOTS.winK11 : w.kariReads ? SPOTS.kariBed4 : s.row === 5 ? SPOTS.kariBed : w.mirror ? SPOTS.kariMid : SPOTS.winK), sit = !!w.kariReads || s.row === 5;
    const kl = w.kariLook ?? -1, fac: -1 | 1 = kl > 0 ? 1 : -1;
    const opts: Partial<FrontOpts> = { facing: fac, look: kl, blink: w.kari === "laugh" || w.kari === "shock" ? 0 : lk, ...(sit ? { mode: "sit" as const } : {}) };
    if (w.kariReads) {
      // (sitting, his chin is low on the card: the book in his lap under it, his eyes down on it)
      const P = facePts(SEEDS.kari, kl > 0 ? 1 : -1, "sit"), y0 = P.chin + 18, hands: Reach[] = [{ side: -1, to: [226, y0 + 44] }, { side: 1, to: [374, y0 + 44] }];
      c.out.places.push(card(c.cam, "kari", { e: w.kari, b: lk, read: 2 }, (pp, light) => { drawKari(pp, w.kari!, { ...opts, light, lookY: 1.6, reach: hands }); book(pp, 214, y0, 386, y0 + 84); for (const h of hands) pp.dot(h.to[0], h.to[1], 6); }, kp[0], kp[1] - 0.1 * KID_SCALE, kp[2], KID_SCALE));
    } else if (w.mirror) {
      const hand: Reach = { side: 1, to: [438, 362] };
      c.out.places.push(card(c.cam, "kari", { e: w.kari, b: lk, mir: 1 }, (pp, light) => { drawKari(pp, w.kari!, { ...opts, light, look: 0.6, lookY: -1.2, reach: [hand] }); mirror(pp, 448, 300, 30); pp.dot(hand.to[0], hand.to[1], 6); }, kp[0], kp[1], kp[2], KID_SCALE));
      blob(c.out, kp[0], kp[1], kp[2], c.contact, KID_SCALE);
      // a glint of the aurora off the glass
      const g = fromCard(c.cam, kp, KID_SCALE, [440, 290], 0.05);
      c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: g[0], y: g[1], z: g[2], w: 0.22, h: 0.22, mode: "add", tint: [0.35, 1.3, 0.7], opacity: 0.9 });
    } else {
      c.out.places.push(card(c.cam, "kari", { e: w.kari, b: lk, sit }, (pp, light) => drawKari(pp, w.kari!, { ...opts, light }), kp[0], kp[1] - (sit ? 0.1 * KID_SCALE : 0), kp[2], KID_SCALE));
      if (!sit && c.s.set !== "glugginn") blob(c.out, kp[0], kp[1], kp[2], c.contact, KID_SCALE);
    }
  }
  // ---- at the window from outside: the aurora's green on their faces and on the glass ----
  if (w.atWindow && !pov) {
    for (const sp of [SPOTS.winS, SPOTS.winK]) {
      const at = W(sp), fp = fromCard(c.cam, at, KID_SCALE, [300, facePts(SEEDS.soley, 0).hc], 0.06);
      c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: fp[0], y: fp[1], z: fp[2], w: 0.55, h: 0.55, mode: "add", tint: [0.1, 0.42, 0.24], opacity: 0.45 });
    }
    if (c.s.set === "glugginn") {
      const p = W([(WINDOW.x0 + WINDOW.x1) / 2, (WINDOW.y0 + WINDOW.y1) / 2, ROOM.z0 - 0.07]);
      c.out.fx.push({ key: "glassAur", cw: 512, ch: 512, draw: (pp) => fxGlassAurora(pp, 3), x: p[0], y: p[1], z: p[2], w: WINDOW.x1 - WINDOW.x0, h: WINDOW.y1 - WINDOW.y0, upright: true, mode: "add", tint: [0.6, 1.2, 0.8], opacity: 0.55 });
    }
  }
};

// ---------------- outdoors ----------------
/** the moon over the frosty town (night): high in the frame's upper left, far off */
const moon = (c: Ctx, look: THREE.Vector3, fov: number) => {
  const fwd = new THREE.Vector3().subVectors(look, c.cam.pos).normalize(), t = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const d = fwd.clone().addScaledVector(c.up, t * 0.62).addScaledVector(c.cam.right, -t * 0.5625 * 0.5).normalize(), m = c.cam.pos.clone().addScaledVector(d, 900);
  c.out.fx.push({ key: "moon", cw: 128, ch: 128, draw: fxMoon, x: m.x, y: m.y, z: m.z, w: 0.05 * 900 * t, h: 0.05 * 900 * t, tint: [1.4, 1.4, 1.35] });
  c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: m.x, y: m.y, z: m.z, w: 0.2 * 900 * t, h: 0.2 * 900 * t, mode: "add", tint: [0.16, 0.2, 0.3], opacity: 0.8 });
};
/** the town's lamps and lit windows by the shore, streaked across the dark fjord toward the lens (and the aurora's
 *  green streaks further out): each a long ripple of light lying on the water from below its light toward the lens */
const streaks = (c: Ctx, aurora: boolean) => {
  for (let i = 0, z = -2700; z < 1000; i++) {
    z += 25 + 110 * hh(i, 3) ** 2; // (uneven: the lights along the shore are lamps, windows, a quay's floodlight)
    if (hh(i, 6) < 0.25) continue;
    const x = shoreX(z) + 8, dx = c.cam.pos.x - x, dz = c.cam.pos.z - z, l = Math.hypot(dx, dz);
    if (l < 200) continue;
    const len = l * (0.2 + 0.55 * hh(i, 4)), w = (3 + l * 0.005) * (0.6 + 0.9 * hh(i, 7)), mx = x + (dx / l) * len * 0.5, mz = z + (dz / l) * len * 0.5;
    const warm = hh(i, 8) < 0.6, tint: [number, number, number] = warm ? [1.4, 0.78, 0.32] : [1.3, 1.05, 0.55];
    c.out.fx.push({ key: `streak${i % 5}`, cw: 64, ch: 512, draw: (p) => fxStreak(p, i % 5), x: mx, y: 0.4, z: mz, w, h: len, flat: true, rot: Math.atan2(dx, dz) + Math.PI, mode: "add", tint, opacity: 0.35 + 0.45 * hh(i, 9) });
  }
  if (aurora) for (let i = 0; i < 8; i++) {
    const x = 500 + 140 * i, z = -900 - 300 * hh(i, 5), dx = c.cam.pos.x - x, dz = c.cam.pos.z - z, l = Math.hypot(dx, dz);
    c.out.fx.push({ key: `streak${i % 3}`, cw: 64, ch: 512, draw: (p) => fxStreak(p, i % 3 + 5), x: x + (dx / l) * 200, y: 0.4, z: z + (dz / l) * 200, w: 70, h: 420, flat: true, rot: Math.atan2(dx, dz) + Math.PI, mode: "add", tint: [0.15, 0.7, 0.35], opacity: 0.45 });
  }
};
/** the two in the garden under the aurora (29, 30): in parkas, her red húfa on (or coming off, her hair up, pointing at
 *  the sky), Kári in his beanie; their breath smoking in the frost */
const garden = (c: Ctx) => {
  const { w, st } = c, ls = lidAt(c.f, 21), lk = lidAt(c.f, 34);
  const sa = lot(SPOTS.gardS), ka = lot(SPOTS.gardK);
  if (w.soley) {
    const off = !!w.hatInHand, sol: Sol = { expr: w.soley, outfit: off ? SOLEY_PARKA : SOLEY_UTI, facing: 1, look: 0.4, lookY: w.point ? -1.2 : 0, blink: w.soley === "laugh" ? 0 : ls,
      hair: w.hair, hat: off ? st.hat : undefined, hatSide: -1, point: w.point };
    c.out.places.push(card(c.cam, "soleyUti", { e: w.soley, b: sol.blink, off, hat: q(st.hat, 20), hair: w.hair ?? 0, pt: !!w.point }, (pp, light) => drawSol(pp, light, sol), sa[0], sa[1], sa[2], KID_SCALE));
    blob(c.out, sa[0], sa[1], sa[2], c.contact, KID_SCALE);
    if (st.crackle > 0 && off) {
      const h = hatAt(st.hat, -1, 1);
      for (let i = 0; i < 3; i++) {
        const pt = fromCard(c.cam, sa, KID_SCALE, [h.x + (i - 1) * 40, h.y + 18], 0.05), ph = (Math.floor(c.f / 2) + i) % 3;
        c.out.fx.push({ key: `crackle${ph}`, cw: 256, ch: 128, draw: (p) => fxCrackle(p, ph + 2), x: pt[0], y: pt[1], z: pt[2], w: 0.18, h: 0.09, rot: (i - 1) * 0.3, mode: "add", tint: [SPARK[0] * st.crackle, SPARK[1] * st.crackle, SPARK[2] * st.crackle] });
      }
    }
  }
  if (w.kari) {
    c.out.places.push(card(c.cam, "kariUti", { e: w.kari, b: lk }, (pp, light) => drawKari(pp, w.kari!, { facing: -1, look: -0.4, blink: w.kari === "laugh" ? 0 : lk, light, lookY: -0.6 }), ka[0], ka[1], ka[2], KID_SCALE));
    blob(c.out, ka[0], ka[1], ka[2], c.contact, KID_SCALE);
  }
  // their breath in the frost: small soft puffs drifting up from their mouths
  for (const [at, side] of [[sa, 1], [ka, -1]] as const) {
    const mouth = fromCard(c.cam, at, KID_SCALE, [300 + side * 30, facePts(SEEDS.soley, 0).mouth[1]], 0.08);
    for (let i = 0; i < 3; i++) {
      const u = (c.t * 0.7 + i / 3 + (side > 0 ? 0 : 0.5)) % 1, r = 0.08 + 0.16 * u;
      c.out.fx.push({ key: "breath", cw: 256, ch: 256, draw: (p) => fxSteam(p, 0.1), x: mouth[0] + c.cam.right.x * side * 0.12 * u, y: mouth[1] + 0.22 * u, z: mouth[2] + c.cam.right.z * side * 0.12 * u, w: r, h: r, mode: "soft", opacity: 0.55 * Math.sin(Math.PI * u), tint: [0.7, 0.9, 0.85] });
    }
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], look: THREE.Vector3, fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st, s, w: FACES(s.row ?? 0, st.k) };
  if (s.scene === "herbergi") room(c);
  if (s.scene === "himinn") {
    if (s.light === "night") moon(c, look, fov);
    streaks(c, s.light === "aurora");
    if (s.set === "gardur") garden(c);
  }
  return out;
};
