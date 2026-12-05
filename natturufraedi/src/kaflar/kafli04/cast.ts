// Kafli 4's people and effects per shot, as card placements (shared/cast/cards.ts). Today: Sóley at her shower (towel
// on her shoulder, her hand under the stream, ojbara; then holding her nose), the stream and its steam spreading, the
// smell rising; Kári at his kitchen sink sniffing, then blowing on his fingers like a magician; Sóley turning the tap on
// and both laughing; Sóley on her bike with her helmet, the hot brakes shimmering, the drawn thermometer. 1930: the
// women at their washing and the workers at the pipe's trench, the steam over the hot water; the kids' palms on the
// hot radiator; the warm glow over the seventy houses, the coal smoke from every other chimney and the people coughing
// in the street. The machine hall's pulses, the water rushing down the shaft, the map lines' ends.
import * as THREE from "three";
import { drawKari, drawSoley, SOLEY, KARI, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, hh, q, handOn, facingTo, fromCard, facePts } from "../../shared/cast/cards";
import { bodyFront, Outfit, SKINS, Pen, Expr, type FrontOpts } from "../../shared/look/toon";
import { fxGlow, fxSteam } from "../../shared/look/fx";
import { fxPuff, fxSteamCol, fxSteamWisp } from "../../shared/look/fx-world";
import { SPOTS, TAP_MOUTH, TAP_LEVER, COUNTER, SINK } from "../../shared/sets/eldhus";
import { fxStream, fxStink, fxShimmer, fxThermo, fxSparkle, fxBreath, fxSmog, fxRush, fxRing, towelOn, handOver, fxSmokeCol, fxCloth, fxSpeed } from "./fx";
import { ShotDef, stateAt, FACES, FPS, BAD_AT, ELDHUS_AT, SKOLI_AT, SALUR_AT, SNEID_AT, LAUGAR, REYKIR, SCHOOL, OSKJUHLID, WOMEN, WORKERS, TUBS, POOL, streamAt, atLaugar, townPlan, STREET, streetAt, landH, SHAFT, type V3 } from "./story";
import { SHOWER_HEAD, SHOWER, SOLEY_AT, ROOM as BAD_ROOM, WIN } from "./bad";
import { KIDS_AT, RADIATOR } from "./skoli";
import { SALUR } from "./virkjun";
import { chimneyTop } from "./reykjavik";

type St = ReturnType<typeof stateAt>;
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; st: St; bike?: THREE.Object3D };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sm01 = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
export const KID_SCALE = 0.95;

// (facePts, a teen card's face points, moved to shared/cast/cards.ts on its first reuse, Kafli 5)
// ---------------- today: the bathroom ----------------
const bath = (c: Ctx, s: ShotDef) => {
  const W = (p: V3) => add(BAD_AT, p), fc = FACES(s.row!), [hx, hy, hz] = SHOWER_HEAD, floor = SHOWER.tray;
  // the stream: from the head down to the tray, a little fanned; a splash where it lands
  const ph = q((c.t * 2.2) % 1, 10);
  c.out.fx.push({ key: `stream${ph}`, cw: 128, ch: 512, draw: (p) => fxStream(p, ph, 1.6), x: BAD_AT[0] + hx, y: BAD_AT[1] + (hy + floor) / 2, z: BAD_AT[2] + hz + 0.05, w: 0.34, h: hy - floor, upright: true, mode: "soft", tint: [0.86, 0.9, 0.96], opacity: 0.74 });
  // the steam: puffs rising round the shower, and (row 30) spreading through the room and out of the window
  const k = c.st.steam, n = Math.round(8 + 22 * k);
  for (let i = 0; i < n; i++) {
    const u = (c.t * 0.05 + hh(i, 2)) % 1, spread = k > 0.6 ? hh(i, 5) * k : 0.15 * hh(i, 5);
    const sx = hx + (hh(i, 1) - 0.5) * 0.7, sz = hz + 0.45 + (hh(i, 3) - 0.5) * 0.6;
    const tx = BAD_ROOM.x0 - 0.6, tz = (WIN.z0 + WIN.z1) / 2, x = sx + (tx - sx) * spread, z = sz + (tz - sz) * spread, y = 0.6 + 1.7 * u * (1 - spread) + (WIN.y0 + 0.2) * spread + 0.2 * Math.sin(i);
    const sz2 = 0.5 + 0.8 * hh(i, 4) + 0.6 * spread;
    c.out.fx.push({ key: `steam${i % 3}`, cw: 256, ch: 256, draw: (p) => fxSteam(p, (i % 3) * 0.3), x: BAD_AT[0] + x, y: BAD_AT[1] + y, z: BAD_AT[2] + z, w: sz2, h: sz2, mode: "soft", tint: [0.84, 0.85, 0.89], opacity: (0.72 + 0.25 * k) * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.1)) });
  }
  // inked cartoon clouds of steam under the ceiling, rolling toward the open window as it spreads (row 30)
  // (see-through, so the window and the fogging mirror stay the subject: at 0.55-0.9 they hid both at luma 0.95); once
  // the steam spreads (k > 0.6) each puff runs on out through the open window and thins away beyond it
  for (let i = 0; i < Math.round(2 + 5 * k); i++) {
    const u = (c.t * 0.04 + hh(i, 21)) % 1, sp = Math.min(1, k * (0.3 + 0.9 * hh(i, 22))), out = k > 0.6 ? Math.max(0, (c.t * 0.12 + hh(i, 26)) % 1.4 - 0.4) * sm01((k - 0.6) / 0.3) : 0;
    const x = hx - 0.3 + (BAD_ROOM.x0 - 0.2 - hx) * sp + 0.3 * u - 1.4 * out, y = 1.75 + 0.45 * hh(i, 23) + 0.15 * u - (1.75 + 0.45 * hh(i, 23) - (WIN.y0 + WIN.y1) / 2) * Math.min(1, out * 2), z = hz + 0.5 + ((WIN.z0 + WIN.z1) / 2 - hz - 0.5) * Math.max(sp, Math.min(1, out * 3)) + 0.4 * (hh(i, 24) - 0.5) * (1 - Math.min(1, out * 2));
    const r = 0.35 + 0.35 * hh(i, 25) + 0.3 * sp;
    c.out.fx.push({ key: `bpuff${i % 4}`, cw: 256, ch: 224, draw: (pp) => fxPuff(pp, 1, i % 4, 6), x: BAD_AT[0] + x, y: BAD_AT[1] + y, z: BAD_AT[2] + z, w: r, h: r * 0.875, mode: "soft", tint: [0.8, 0.8, 0.85], opacity: (0.3 + 0.15 * k) * (1 - Math.min(1, out)) });
  }
  if (!fc.soley) return;
  // Sóley at the shower: her hand under the stream (1) or holding her nose (11), the towel on her other shoulder
  const at = W(SOLEY_AT), fac = facingTo(c.cam, at, W([hx, 1, hz])), lid = lidAt(c.f, 21), P = facePts(SEEDS.soley, fac);
  const hand = fc.hand === "stream" ? handOn(c.cam, at, KID_SCALE, W([hx - 0.1, 1.15, hz + 0.08])) : { side: fac, to: [P.nose[0] + fac * 4 * P.u, P.nose[1]] as [number, number] };
  const opts: Partial<FrontOpts> = { facing: fac, look: fac, lookY: fc.hand === "nose" ? -1.3 : 0.4, blink: lid, reach: [hand] };
  c.out.places.push(card(c.cam, "soley", { e: fc.soley, l: lid, h: hand, fac }, (pp, light) => {
    drawSoley(pp, fc.soley!, { ...opts, light });
    if (fc.towel) { const sh = P.shoulder(-hand.side); towelOn(pp, sh[0], sh[1], P.u, "#e8743a"); }
    if (fc.hand === "nose") handOver(pp, SOLEY.jacket, SEEDS.soley, fac, hand.side, hand.to);
  }, at[0], at[1], at[2], KID_SCALE));
  blob(c.out, at[0], at[1], at[2], c.contact, KID_SCALE);
  // the smell rising toward her nose
  const nz = fromCard(c.cam, at, KID_SCALE, [P.nose[0] + fac * 40 * P.u, P.nose[1] - 40 * P.u], 0.15), ps = q((c.t * 0.8) % 1, 8);
  c.out.fx.push({ key: `stink${ps}`, cw: 256, ch: 256, draw: (p) => fxStink(p, ps), x: nz[0], y: nz[1], z: nz[2], w: 0.22, h: 0.22, mode: "cut" });
};

// ---------------- today: Kári's kitchen ----------------
const kitchen = (c: Ctx, s: ShotDef) => {
  const W = (p: V3) => add(ELDHUS_AT, p), fc = FACES(s.row!), on = c.st.tap > 0.05, ph = q((c.t * 2.4) % 1, 10);
  const bottom = COUNTER.top - SINK.depth, [mx, my, mz] = TAP_MOUTH;
  if (on) {
    const full = s.row === 31; // (row 31: the new hot stream gushing into the sink, the shot's point; wider, more steam)
    c.out.fx.push({ key: `tap${ph}`, cw: 128, ch: 512, draw: (p) => fxStream(p, ph, full ? 1.1 : 0.7), x: ELDHUS_AT[0] + mx, y: ELDHUS_AT[1] + (my + bottom) / 2, z: ELDHUS_AT[2] + mz, w: full ? 0.16 : 0.1, h: my - bottom, upright: true, mode: "soft", opacity: 0.95 });
    for (let i = 0; i < (full ? 8 : 5); i++) { const u = (c.t * 0.25 + i / 5) % 1, sz = 0.25 + 0.25 * u; c.out.fx.push({ key: `kwisp${i % 3}`, cw: 128, ch: 320, draw: (p) => fxSteamWisp(p, i % 3), x: ELDHUS_AT[0] + mx + (hh(i, 1) - 0.5) * 0.3, y: ELDHUS_AT[1] + COUNTER.top + 0.1 + 0.35 * u, z: ELDHUS_AT[2] + mz + 0.05, w: sz * 0.5, h: sz * 1.2, mode: "soft", opacity: 0.8 * Math.sin(Math.PI * u) }); }
  }
  const people: { who: "kari" | "soley"; at: V3; e: Expr }[] = [];
  const twin = !!fc.soley;
  // (row 31 wide apart, the new stream between them; row 32 close, both laughing faces filling the frame)
  const pair = s.row === 32 ? [-0.2, 0.44] : [-0.34, 0.6];
  if (fc.kari) people.push({ who: "kari", at: W(twin ? [pair[1], 0, -0.62] : fc.sniff ? [SPOTS.sink[0] + 0.05, 0, SPOTS.sink[2] - 0.15] : SPOTS.sink), e: fc.kari });
  if (fc.soley) people.push({ who: "soley", at: W([pair[0], 0, -0.62]), e: fc.soley });
  for (const pp of people) {
    const seed = pp.who === "kari" ? SEEDS.kari : SEEDS.soley, tap = W(TAP_MOUTH), fac = twin ? facingTo(c.cam, pp.at, pp.who === "kari" ? people[1].at : people[0].at) : facingTo(c.cam, pp.at, tap);
    const P = facePts(seed, fac), lid = lidAt(c.f, pp.who === "kari" ? 34 : 21);
    // each kid keeps their own head tilt (recurring.ts) unless the pose sets one: Kári sniffing cocks his to the stream
    let reach: FrontOpts["reach"] = [], lookY = 0, tilt = 0, head: { headTilt?: number } = {};
    // (canvas rotation is clockwise-positive and fac +1 faces the card's right: the same sign leans him into the stream)
    if (pp.who === "kari" && fc.sniff) { tilt = fac * 9; head = { headTilt: fac * 12 }; lookY = 0.9; }
    // the magician: one hand still on the tap's lever (off), the other raised beside his face, two fingertips up at his
    // mouth, the breath going over them
    const lever = pp.who === "kari" && fc.blow ? handOn(c.cam, pp.at, KID_SCALE, W(TAP_LEVER)) : null, blowing = !!lever && c.st.late;
    // (the hand's centre just below and beside the mouth: its two fingers rise 17 u from it to the lips)
    if (lever) reach = blowing ? [lever, { side: (-lever.side) as -1 | 1, to: [P.mouth[0] - lever.side * 12 * P.u, P.mouth[1] + 15 * P.u] }] : [lever];
    if (pp.who === "soley" && fc.hand === "tap") { reach = [handOn(c.cam, pp.at, KID_SCALE, W(TAP_LEVER))]; lookY = 0.5; }
    const draw = pp.who === "kari" ? drawKari : drawSoley;
    c.out.places.push(card(c.cam, pp.who, { e: pp.e, l: lid, r: reach, fac, tilt, lookY, ...head }, (pen, light) => {
      draw(pen, pp.e, { facing: fac, look: fac, lookY, blink: lid, tilt, ...head, reach, light });
      if (blowing) { const r = reach![1], u = P.u; handOver(pen, KARI.jacket, seed, fac, r.side, r.to); for (const dx of [-3, 4]) { pen.stroke([[r.to[0] + dx * u, r.to[1] - 2 * u], [r.to[0] + dx * u * 1.3, r.to[1] - 17 * u]], 7.5 * u, "#241726"); pen.stroke([[r.to[0] + dx * u, r.to[1] - 2 * u], [r.to[0] + dx * u * 1.3, r.to[1] - 17 * u]], 4.2 * u, "#f5c9a0"); } }
    }, pp.at[0], pp.at[1], pp.at[2], KID_SCALE));
    blob(c.out, pp.at[0], pp.at[1], pp.at[2], c.contact, KID_SCALE);
    if (s.row === 32) { const nz = fromCard(c.cam, pp.at, KID_SCALE, [P.nose[0] + fac * 46 * P.u, P.nose[1] - 30 * P.u], 0.2), ps = q((c.t * 0.8) % 1, 8); c.out.fx.push({ key: `stink${ps}`, cw: 256, ch: 256, draw: (p) => fxStink(p, ps), x: nz[0], y: nz[1], z: nz[2], w: 0.2, h: 0.2, mode: "cut" }); }
    if (fc.sniff) { // the smell rising off the hot stream toward his nose: a quarter of the way from the stream, drawn a
      // step toward the lens so his head card never hides it (at 0.4 of the way it sat behind his head)
      const nz = fromCard(c.cam, pp.at, KID_SCALE, [P.nose[0], P.nose[1]], 0), st = W([mx, my - 0.12, mz]), ps = q((c.t * 0.8) % 1, 8), k2 = 0.25;
      const sp = [st[0] + (nz[0] - st[0]) * k2, st[1] + (nz[1] - st[1]) * k2, st[2] + (nz[2] - st[2]) * k2], tc = [c.cam.pos.x - sp[0], c.cam.pos.y - sp[1], c.cam.pos.z - sp[2]], tn = Math.hypot(tc[0], tc[1], tc[2]);
      c.out.fx.push({ key: `stink${ps}`, cw: 256, ch: 256, draw: (p) => fxStink(p, ps), x: sp[0] + (0.3 * tc[0]) / tn, y: sp[1] + (0.3 * tc[1]) / tn, z: sp[2] + (0.3 * tc[2]) / tn, w: 0.18, h: 0.18, mode: "cut" });
    }
    if (blowing) {
      const m = fromCard(c.cam, pp.at, KID_SCALE, [P.mouth[0] - lever.side * 16 * P.u, P.mouth[1] - 8 * P.u], 0.2); // (the puff off the fingertips)
      c.out.fx.push({ key: "breath", cw: 128, ch: 96, draw: fxBreath, x: m[0], y: m[1], z: m[2], w: 0.12, h: 0.09, mode: "cut" });
      for (let i = 0; i < 4; i++) { const sp = fromCard(c.cam, pp.at, KID_SCALE, [P.mouth[0] + (40 + 30 * hh(i, 1)) * P.u * (i % 2 ? 1 : -0.6), P.mouth[1] - (30 + 50 * hh(i, 2)) * P.u], 0.25), tw = 0.5 + 0.5 * Math.sin(c.t * 7 + i * 2); c.out.fx.push({ key: "sparkle", cw: 128, ch: 128, draw: fxSparkle, x: sp[0], y: sp[1], z: sp[2], w: 0.05 + 0.04 * tw, h: 0.05 + 0.04 * tw, mode: "cut" }); }
    }
  }
};

// ---------------- 1930: Þvottalaugar ----------------
const WOMEN_1930: Outfit[] = [
  { jacket: "#e8e0d0", dress: "#3a3f4a", pants: "#2b2a30", boots: "#2b2a30", hat: "bun", hair: "#5a3b2a", skin: SKINS[0] },
  { jacket: "#e8e0d0", dress: "#5a3a3a", pants: "#2b2a30", boots: "#2b2a30", hat: "bun", hair: "#2f241f", skin: SKINS[1] },
  { jacket: "#e8e0d0", dress: "#2f3f52", pants: "#2b2a30", boots: "#3a3030", hat: "hair", hair: "#a8532e", braids: "#a8532e", skin: SKINS[2] },
  { jacket: "#e8e0d0", dress: "#4a4a3a", pants: "#2b2a30", boots: "#2b2a30", hat: "bun", hair: "#bdb4a4", skin: SKINS[0], build: "stout" },
];
const WORKERS_1930: Outfit[] = [
  { jacket: "#3b3d42", noButtons: false, pants: "#2f3238", boots: "#2b2a30", hat: "cap", cap: "#3a3a40", moustache: "#4a3020", skin: SKINS[1] },
  { jacket: "#4a3f36", lopi: ["#e8e0d0", "#3a3440"], noButtons: true, pants: "#3a3f4a", boots: "#2b2a30", hat: "cap", cap: "#5a4636", skin: SKINS[0] },
  { jacket: "#2f3a4a", pants: "#2f3238", boots: "#3a3030", hat: "cap", cap: "#2b2a30", moustache: "#2f241f", skin: SKINS[2], build: "stout" },
];
const laugar = (c: Ctx, s: ShotDef) => {
  const fc = FACES(s.row!);
  WOMEN.forEach(([x, z], i) => {
    // rinsing: each woman dips her cloth in the tub and lifts it out, a 26-frame cycle, each on her own phase
    const dip = 0.5 - 0.5 * Math.cos((c.t / (26 / FPS)) * 2 * Math.PI + i * 1.9), tub = TUBS[[0, 1, 2, 4][i]] ?? TUBS[0];
    const at = atLaugar(x, z), o = WOMEN_1930[i % 4], tp = atLaugar(tub[0] - 0.12, tub[1] - 0.1, 0.3 + 0.24 * dip), fac = facingTo(c.cam, at, atLaugar(tub[0] - 0.12, tub[1] - 0.1, 0.3)), lid = lidAt(c.f, 80 + i);
    const hand = handOn(c.cam, at, 1, tp);
    c.out.fx.push({ key: "cloth", cw: 128, ch: 96, draw: fxCloth, x: tp[0], y: tp[1] + 0.06 - 0.1 * dip, z: tp[2], w: 0.32, h: 0.24 + 0.14 * dip, mode: "cut" }); // the wet cloth in her hand, hanging longer as it lifts
    c.out.places.push(card(c.cam, `woman${i}`, { fac, lid, h: hand }, (pp, light) => bodyFront(pp, o, { mode: "stand", expr: fc.women ?? "neutral", seed: 90 + i, light, facing: fac, look: fac, lookY: 1.2, blink: lid, reach: [hand], tilt: -fac * 8 }), at[0], at[1], at[2], 1));
    blob(c.out, at[0], at[1], at[2], c.contact, 1);
  });
  WORKERS.forEach(([x, z], i) => {
    const at = atLaugar(x, z), o = WORKERS_1930[i], lid = lidAt(c.f, 90 + i), fac: -1 | 1 = i % 2 ? 1 : -1;
    c.out.places.push(card(c.cam, `worker${i}`, { fac, lid }, (pp, light) => bodyFront(pp, o, { mode: "stand", expr: fc.workers ?? "neutral", seed: 120 + i, light, facing: fac, look: fac, blink: lid }), at[0], at[1], at[2], 1.02));
    blob(c.out, at[0], at[1], at[2], c.contact, 1.02);
  });
  // steam: columns over the pool, wisps and columns along the hot stream, drifting with the breeze
  const steam = (x: number, z: number, w: number, h: number, i: number, op: number) => {
    const p = atLaugar(x + 0.4 * Math.sin(c.t * 0.6 + i), z), u = (c.t * 0.08 + hh(i, 7)) % 1;
    c.out.fx.push({ key: `lsteam${i % 4}`, cw: 128, ch: 320, draw: (pp) => fxSteamCol(pp, i % 4), x: p[0] + 1.2 * u, y: p[1] + h / 2 + 0.3, z: p[2], w, h, mode: "soft", opacity: op * (0.7 + 0.3 * Math.sin(Math.PI * u)), upright: true });
  };
  for (let i = 0; i < 4; i++) steam((hh(i, 1) - 0.5) * POOL.r * 1.2, (hh(i, 2) - 0.5) * POOL.r, 3.2, 7, i, 0.85);
  for (let i = 0; i < 14; i++) { const [x, z] = streamAt(0.05 + 0.9 * (i / 14)); steam(x, z, 2.4, 4.4, i + 10, 0.7); }
};

// ---------------- 1930: the map shots' ends, the classroom, the town ----------------
const kort = (c: Ctx, s: ShotDef) => {
  const big = s.pipe === "1943", a = big ? REYKIR : LAUGAR, b = big ? OSKJUHLID : SCHOOL, w = big ? 420 : 90;
  // the line's end, the shot's point (the school; the tanks on Öskjuhlíð): pulse rings open out on the ground there
  // from the start, marking where the line is going, and its glow swells as the line arrives
  const arr = sm01((c.st.pipe - 0.88) / 0.12), rw = w * (big ? 3 : 7);
  for (const [p, k] of [[a, 1.4], [b, 1 + 1.4 * arr]] as const) c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: p[0], y: Math.max(0, p[1]) + w * 0.2, z: p[2], w: w * k, h: w * k, mode: "add", tint: [1.4, 0.7, 0.25], opacity: 0.9 });
  for (let j = 0; j < 2; j++) { const ph = q((c.t * 1.1 + j / 2) % 1, 8); c.out.fx.push({ key: `ring${ph}`, cw: 256, ch: 256, draw: (pp) => fxRing(pp, ph), x: b[0], y: Math.max(0, landH(b[0], b[2])) + 3, z: b[2], w: rw, h: rw, flat: true, rot: 0, mode: "soft", opacity: 0.6 + 0.4 * arr }); }
  for (let i = 0; i < 5; i++) c.out.fx.push({ key: `ksteam${i % 4}`, cw: 128, ch: 320, draw: (pp) => fxSteamCol(pp, i % 4), x: a[0] + (hh(i, 1) - 0.5) * w * 0.6, y: Math.max(0, a[1]) + w * 0.55, z: a[2] + (hh(i, 2) - 0.5) * w * 0.4, w: w * 0.45, h: w * 1.1, mode: "soft", opacity: 0.8, upright: true });
};
const KIDS_1930: Outfit[] = [
  { jacket: "#8a6a4a", lopi: ["#efe6d2", "#3a3440"], noButtons: true, pants: "#3a3f4a", boots: "#2b2a30", hat: "cap", cap: "#4a4448", skin: SKINS[0], build: "teen" },
  { jacket: "#efe6d2", dress: "#7a3a3a", pants: "#2b2a30", boots: "#2b2a30", hat: "hair", hair: "#d8b25a", braids: "#d8b25a", hatBand: "#2f4470", skin: SKINS[1], build: "teen" },
  { jacket: "#3f5a7a", noButtons: true, pants: "#4a3f36", boots: "#3a3030", hat: "hair", hair: "#5a3b2a", skin: SKINS[2], build: "teen", freckles: true },
];
const skoli = (c: Ctx, s: ShotDef) => {
  const W = (p: V3) => add(SKOLI_AT, p), fc = FACES(s.row!), R = RADIATOR;
  KIDS_AT.forEach((l, i) => {
    const at = W(l), o = KIDS_1930[i], lid = lidAt(c.f, 60 + i), h1 = handOn(c.cam, at, 0.92, W([R.x - 0.1, R.top + 0.01, l[2] - 0.13])), h2 = handOn(c.cam, at, 0.92, W([R.x - 0.1, R.top + 0.01, l[2] + 0.13]));
    const expr: Expr = c.st.glow > 0.5 ? "relief_open" : fc.kids ?? "relief"; // (they beam as the warmth comes up on "Austurbæjarskóla")
    c.out.places.push(card(c.cam, `kid${i}`, { lid, h1, h2, expr }, (pp, light) => bodyFront(pp, o, { mode: "stand", expr, seed: 140 + i, light, facing: 0, look: 0, lookY: 0.3, blink: lid, reach: [h1, h2] }), at[0], at[1], at[2], 0.92));
    // the warmth on each face
    const fg = W([l[0] + 0.05, 1.32, l[2]]);
    c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: fg[0], y: fg[1], z: fg[2], w: 0.55, h: 0.55, mode: "add", tint: [0.9, 0.5, 0.18], opacity: 0.45 * c.st.glow });
    blob(c.out, at[0], at[1], at[2], c.contact, 0.92);
  });
  const gl = 0.35 + 0.65 * c.st.glow; // (the heat comes up on "Austurbæjarskóla": the shot's glow ramp)
  for (let i = 0; i < 3; i++) { const ps = q((c.t * 0.7 + i / 3) % 1, 8), p = W([R.x + 0.12, R.top + 0.07 + 0.06 * c.st.glow, R.z0 + 0.22 + i * 0.44]); c.out.fx.push({ key: `shim${ps}`, cw: 256, ch: 256, draw: (pp) => fxShimmer(pp, ps), x: p[0], y: p[1], z: p[2], w: 0.3, h: 0.14 + 0.12 * c.st.glow, mode: "soft", opacity: 0.5 * gl + 0.2 }); }
  const g0 = W([R.x - 0.1, R.top - 0.2, (R.z0 + R.z1) / 2]);
  c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: g0[0], y: g0[1], z: g0[2], w: 1.9, h: 1.3, mode: "add", tint: [0.85, 0.45, 0.16], opacity: 0.75 * gl });
};
/** the town's houses (built once) */
let TOWN: ReturnType<typeof townPlan> | null = null;
const town = () => (TOWN ??= townPlan());
const loft = (c: Ctx, s: ShotDef) => {
  const smoke = c.st.smoke, street = s.set === "gata";
  if (!smoke) {
    // row 7: the warm knot glows (coming up on "sjötíu": the shot's glow): a warm halo over the warm houses, the cold
    // rest left grey
    const g = c.st.glow;
    if (g <= 0) return;
    town().filter((h) => h.warm).forEach((h, i) => { if (i % 2) return; c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: h.x, y: landH(h.x, h.z) + 10, z: h.z, w: 90, h: 60, mode: "add", tint: [1.0, 0.55, 0.16], opacity: 0.45 * g }); });
    c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: SCHOOL[0], y: SCHOOL[1] + 40, z: SCHOOL[2], w: 760, h: 420, mode: "add", tint: [0.8, 0.42, 0.12], opacity: 0.4 * g });
    return;
  }
  // row 8: black smoke rising from the cold chimneys (not the warm seventy's: they burn no coal), leaning downwind and
  // rising several house-heights, and a soft pall lying over the roofs
  const near = (h: { x: number; z: number }) => (street ? Math.hypot(h.x - c.cam.pos.x, h.z - c.cam.pos.z) < 260 : true);
  town().forEach((h, i) => {
    if (h.warm || !near(h) || (!street && hh(i, 3) > 0.3)) return;
    const top = chimneyTop(h), H = (street ? 22 : 46) * (0.8 + 0.4 * hh(i, 5)), W2 = H * 0.32, sway = Math.sin(c.t * 0.5 + i) * 0.04;
    c.out.fx.push({ key: `smoke${i % 4}`, cw: 128, ch: 320, draw: (pp) => fxSmokeCol(pp, i % 4), x: top[0] + H * 0.18, y: top[1] + H * 0.48, z: top[2] - H * 0.05, w: W2, h: H, mode: "soft", opacity: Math.min(1, smoke * 1.1), upright: true, rot: -0.22 + sway });
  });
  const lay = street ? { y: 30, w: 90, n: 12, d: 120 } : { y: 70, w: 520, n: 22, d: 1300 };
  for (let i = 0; i < lay.n; i++) {
    const a = (i / lay.n) * Math.PI * 2 + hh(i, 2), d = lay.d * Math.sqrt(hh(i, 1)), cx = street ? c.cam.pos.x + 70 : -100, cz = street ? c.cam.pos.z : -200;
    const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d * 0.7;
    c.out.fx.push({ key: `smog${i % 3}`, cw: 512, ch: 256, draw: (pp) => fxSmog(pp, i % 3), x, y: Math.max(0, landH(x, z)) + lay.y * (0.85 + 0.4 * hh(i, 5)), z, w: lay.w, h: lay.w * 0.5, mode: "soft", opacity: 0.55 * smoke, flat: true, rot: hh(i, 6) * 6 });
  }
  if (street) streetPeople(c, s);
};
const STREET_1930: Outfit[] = [
  { jacket: "#2f3440", pants: "#2b2e36", boots: "#2b2a30", hat: "cap", cap: "#3a3a40", moustache: "#4a3020", skin: SKINS[0] },
  { jacket: "#e8e0d0", dress: "#4a3a52", pants: "#2b2a30", boots: "#2b2a30", hat: "bun", hair: "#5a3b2a", skin: SKINS[1] },
  { jacket: "#6a4a3a", lopi: ["#efe6d2", "#3a3440"], noButtons: true, pants: "#3a3f4a", boots: "#2b2a30", hat: "cap", cap: "#5a4636", skin: SKINS[2], build: "kid" },
];
const streetPeople = (c: Ctx, s: ShotDef) => {
  const fc = FACES(s.row!), spots: [number, number, number][] = [[STREET.x0 + 81.5, 0.25, 1], [STREET.x0 + 87, 1.35, 1], [STREET.x0 + 90, 0.85, 0.92]]; // (staggered down the street: the man near, the woman and the boy further on, all inside the lens)
  spots.forEach(([x, a, sc], i) => {
    const at = streetAt(x, a), o = STREET_1930[i], lid = lidAt(c.f, 100 + i), fac: -1 | 1 = i === 1 ? -1 : 1, P = facePts(120 + i, fac);
    const reach = [{ side: (i % 2 ? -1 : 1) as -1 | 1, to: [P.mouth[0] + 4 * P.u, P.mouth[1] + 8 * P.u] as [number, number] }];
    c.out.places.push(card(c.cam, `street${i}`, { lid, fac }, (pp, light) => bodyFront(pp, o, { mode: "stand", expr: fc.street ?? "pained", seed: 120 + i, light, facing: fac, look: fac * 0.5, blink: lid, reach, tilt: 6 * fac }), at[0], at[1], at[2], sc));
    blob(c.out, at[0], at[1], at[2], c.contact, sc);
  });
};

// ---------------- today: the hill ----------------
/** Sóley in her helmet */
const SOLEY_HELMET: Outfit = { ...SOLEY, hat: "helmet", cap: "#e9b949" };
const brekka = (c: Ctx, s: ShotDef) => {
  const fc = FACES(s.row!), bike = c.bike!;
  bike.updateMatrixWorld(true);
  const W = (l: V3): V3 => { const v = new THREE.Vector3(...l).applyMatrix4(bike.matrixWorld); return [v.x, v.y, v.z]; };
  const lid = lidAt(c.f, 21), cal = W([0.47, 0.56, 0]);
  if (fc.onBike && s.row !== 19) {
    const at = W([-0.04, 0.2, 0]), grips = [W([0.32, 0.97, -0.28]), W([0.32, 0.97, 0.28])].map((g) => handOn(c.cam, at, KID_SCALE, g)), fac = 0 as const;
    c.out.places.push(card(c.cam, "soleyBike", { e: fc.soley, lid, g: grips }, (pp, light) => bodyFront(pp, SOLEY_HELMET, { mode: "stand", expr: fc.soley, seed: SEEDS.soley, headTilt: 4, light, facing: fac, look: 0, blink: lid, reach: grips }), at[0], at[1], at[2], KID_SCALE));
  } else if (!fc.onBike) {
    const at = W([0.1, 0, -0.78]), fac = facingTo(c.cam, at, cal);
    c.out.places.push(card(c.cam, "soleyStand", { e: fc.soley, lid, fac }, (pp, light) => bodyFront(pp, SOLEY_HELMET, { mode: "stand", expr: fc.soley, seed: SEEDS.soley, headTilt: 4, light, facing: fac, look: fac, lookY: 0.9, blink: lid }), at[0], at[1], at[2], KID_SCALE));
    blob(c.out, at[0], at[1], at[2], c.contact, KID_SCALE);
  }
  if (s.row === 19) { // on the move: speed lines streaming back past the wheel
    const [dx, dz] = [Math.cos(-bike.rotation.y), Math.sin(-bike.rotation.y)], sx = dx * c.cam.right.x + dz * c.cam.right.z, sy = dx * c.up.x + dz * c.up.z;
    for (let i = 0; i < 4; i++) { const p = W([0.2 - 0.5 * hh(i, 71), 0.15 + 0.6 * hh(i, 72), (hh(i, 73) - 0.5) * 0.5]); c.out.fx.push({ key: "speed", cw: 256, ch: 64, draw: fxSpeed, x: p[0], y: p[1], z: p[2], w: 0.42, h: 0.1, rot: Math.atan2(sy, sx), mode: "soft", opacity: 0.7 }); }
  }
  const heat = c.st.heat;
  if (heat > 0.3) c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: cal[0], y: cal[1], z: cal[2], w: 0.22, h: 0.22, mode: "add", tint: [1.6, 0.5, 0.12], opacity: Math.min(1, (heat - 0.3) * 1.5) });
  if (heat > 0.3) for (let i = 0; i < 2; i++) { const ps = q((c.t * 1.1 + i / 2) % 1, 8); c.out.fx.push({ key: `shim${ps}`, cw: 256, ch: 256, draw: (pp) => fxShimmer(pp, ps), x: cal[0], y: cal[1] + 0.16 + 0.05 * i, z: cal[2], w: 0.3, h: 0.32, mode: "soft", opacity: Math.min(1, (heat - 0.3) * 1.6) }); }
  if (!fc.onBike) {
    const th = W([1.42, 0, 0.5]), lv = q(heat, 20); // (ahead of the front wheel on the lens side: clear of the wheel in row 20, O4)
    c.out.fx.push({ key: `thermo${lv}`, cw: 128, ch: 512, draw: (pp) => fxThermo(pp, lv), x: th[0], y: th[1] + 0.8, z: th[2], w: 0.2, h: 0.8, mode: "cut", upright: true }); // (its bulb above the frame's foot, O4)
  }
};

// ---------------- the power station ----------------
const sneid = (c: Ctx) => {
  const ph = q((c.t * 1.4) % 1, 10), x = SNEID_AT[0] + SHAFT.x;
  for (let y = SHAFT.top; y > SHAFT.bottom; y -= 90) { const h = Math.min(90, y - SHAFT.bottom); c.out.fx.push({ key: `rush${ph}`, cw: 64, ch: 512, draw: (pp) => fxRush(pp, ph), x, y: SNEID_AT[1] + y - h / 2, z: SNEID_AT[2] + 1.5, w: SHAFT.r * 1.8, h, mode: "soft", opacity: 0.95, upright: true }); }
};
const salur = (c: Ctx, s: ShotDef) => {
  const S = SALUR, ux = S.units[0];
  // the pulses run out along the cables from the shot's swap word ("raforku"), the first ones leaving the wheel then
  const t0 = s.swap === undefined ? -1e9 : s.swap / FPS;
  S.cableY.forEach((y, k) => {
    for (let i = 0; i < 4; i++) {
      const run = c.t * 0.18 + i / 4 + k * 0.13, u = run % 1, since = c.t - t0 - (u / 0.18);
      if (since < 0) continue;
      const x = SALUR_AT[0] + ux + 6 + (S.x1 - ux - 6) * u;
      c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x, y: SALUR_AT[1] + y, z: SALUR_AT[2] + S.cableZ - 0.3, w: 1.6, h: 1.6, mode: "add", tint: [2.2, 1.7, 0.7], opacity: 0.95 });
    }
  });
  for (let x = S.x0 + 6; x < S.x1; x += 12) {
    c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: SALUR_AT[0] + x, y: SALUR_AT[1] + S.top - 3.5, z: SALUR_AT[2], w: 9, h: 5, mode: "add", tint: [0.6, 0.42, 0.2], opacity: 0.6 });
    for (const z of [-S.half + 0.4, S.half - 0.4]) c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: SALUR_AT[0] + x, y: SALUR_AT[1] + 10, z: SALUR_AT[2] + z, w: 10, h: 8, mode: "add", tint: [0.55, 0.38, 0.18], opacity: 0.55 }); // the lamps' pools on the walls
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], bike?: THREE.Object3D): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st, bike };
  if (s.scene === "bad") bath(c, s);
  else if (s.scene === "eldhus") kitchen(c, s);
  else if (s.set === "kort") kort(c, s);
  else if (s.scene === "laugar") laugar(c, s);
  else if (s.scene === "skoli") skoli(c, s);
  else if (s.scene === "baer") loft(c, s);
  else if (s.scene === "brekka") brekka(c, s);
  else if (s.set === "sneid") sneid(c);
  else if (s.set === "salur") salur(c, s);
  return out;
};
