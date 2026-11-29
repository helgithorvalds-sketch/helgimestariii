// Kafli 1's people and effects per shot, as card placements (shared/cast/cards.ts): Amma, Sóley and Kári in the
// living room (stofa.ts, row by row); young Amma at her window (window.ts) and in the boat's hold (hold.ts); islanders
// crowding the boats; the hose men in pollagallar spraying the lava front (a close crew, long lines for the wide shots,
// men on the lava with the pump ship's hoses); men cheering the boat home. Effects: fire fountains (HDR kvika, bloom),
// lava bombs, the glow over the fissure, the ash plume, steam where sea meets kvika, the front bubbling, hose water
// jets, white water at the boats, the moon, and the storm's breakers, whitecaps and rain on today's lava wall.
import * as THREE from "three";
import { bodyFront, bodySide, Expr, sideHoseTip } from "../../shared/look/toon";
import { Stage, CamInfo, card, blob, lidAt, hh, q, SU } from "../../shared/cast/cards";
import { EYJAMADUR, FLOTTAFOLK } from "./folk";
import { fxGlow, fxBreaker } from "../../shared/look/fx";
import { fxFountain, fxBomb, fxWake, fxMoon, fxPuff, fxHose, fxImpact, fxGlints, fxRain, fxWhitecap, fxJet, fxSteamCol, fxSteamWisp, fxLobe, fxBubbleSoft, fxAshFlake, lavaBomb } from "./fx";
import { FPS, LAND_Y, ELDFELL, ELDFELL_H, FISSURE, ShotDef, stateAt, hoseCrew, hookCrew, hoseLine, lobeEdge, lavaLobe, BoatPose, BEATS } from "./story";
export { boatsAt, N_BOATS } from "./story";
import { fissureX, groundAt, coastDist, seaEdge, lavaTopAt, MOLE_W, MOLE_CREST, onMole } from "./build";
import { windowStage } from "./window";
import { holdStage } from "./hold";
import { stofaStage } from "./stofa";
import { Fleet } from "../../shared/kit/boats";
import { boatMatrix, passengers, wakeSpots, SPOTS } from "./deck";

/** kpx: screen pixels (at the 1920-px-tall full frame) per metre at 1 m from the lens = 1920 / (2 tan(fov / 2)) */
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; kpx: number };
const T3 = (a: number, b: number, c: number): [number, number, number] => [a, b, c];

// ---------------- boats ----------------
/** every boat by the same matrix its passengers use (deck.ts), so they ride its roll and pitch */
export const poseFleet = (fleet: Fleet, boats: BoatPose[], t: number) => {
  boats.forEach((b, i) => fleet.setMatrix(i, boatMatrix(b, i, t)));
  fleet.commit();
};

// ---------------- effects ----------------
/** a fire fountain at (x, y, z), H tall; seed varies its flicker phase */
const fountain = (c: Ctx, x: number, y: number, z: number, H: number, seed: number) => {
  if (H < 1) return;
  const ph = q(((c.t * 2.3 + seed * 0.37) % 1), 3), w = 0.3 * H + 6;
  c.out.fx.push({ key: `fount${ph}`, cw: 300, ch: 1000, draw: (p) => fxFountain(p, ph), x, y: y + H * 0.5 - 2, z, w, h: H + 4, upright: true, tint: T3(1.3, 1.7, 1.1) });
  for (let k = 0; k < 4; k++) { // lava bombs arcing out of the crown, never drawn on the jet's body (fx.ts lavaBomb)
    const { off, dy, show } = lavaBomb((c.t * 0.7 + hh(k, seed)) % 1, (hh(k, seed + 1) - 0.5) * 2, H);
    // tinted at most ~1 so the tone map leaves them saturated orange (brighter ones turned pale pink rings), each its own
    // size so two in flight never pair up like eyes
    const sz = (0.04 * H + 1.2) * (0.7 + 0.6 * hh(k, seed + 2));
    if (show) c.out.fx.push({ key: "bomb", cw: 96, ch: 96, draw: fxBomb, x: x + c.cam.right.x * off, y: y + dy, z: z + c.cam.right.z * off, w: sz, h: sz, tint: T3(1.0, 1.1, 0.8) });
  }
};
/** additive glow halo (tint linear, kept < 1 at the core so it does not bloom by itself) */
const glow = (c: Ctx, x: number, y: number, z: number, s: number, tint: [number, number, number], opacity = 1) =>
  c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x, y, z, w: s, h: s * 0.8, mode: "add", tint, opacity });
/** outline width (canvas px) that draws ~`target` px on the full frame for a card `size` m wide drawn on `canvas` px */
const inkPx = (c: Ctx, x: number, y: number, z: number, size: number, canvas: number, target = 3.2) => {
  const d = Math.max(1, Math.hypot(x - c.cam.pos.x, y - c.cam.pos.y, z - c.cam.pos.z)), screen = (size * c.kpx) / d;
  return Math.round(Math.max(1.5, Math.min(18, (target * canvas) / Math.max(1, screen))) * 2) / 2;
};
type PlumeOpts = { soft?: number; spread?: number; lean?: number };
/** a column of inked cartoon puffs rising from (x, y, z): ash plume (tone 0) or steam (tone 1); bot / top = tint at the
 *  foot (lit by the fire) and the head of the column. Puffs are drawn back to front so the column reads as one cloud.
 *  The outline keeps one weight on screen whatever the puff's size or distance. opts.soft = see-through opacity. */
const plume = (c: Ctx, x: number, y: number, z: number, n: number, H: number, size: number, tone: number, bot: [number, number, number], top: [number, number, number], seed: number, rate = 0.05, opts: PlumeOpts = {}) => {
  const ps: { u: number; k: number }[] = [];
  for (let k = 0; k < n; k++) ps.push({ u: (c.t * rate + k / n + hh(k, seed) * 0.3) % 1, k });
  ps.sort((a, b) => b.u - a.u);
  for (const { u, k } of ps) {
    const side = (hh(k, seed + 1) - 0.5) * 2, sz = size * (0.55 + 1.1 * u) * (0.8 + 0.4 * hh(k, seed + 3)), tint = bot.map((v, i) => v + (top[i] - v) * Math.min(1, u * 1.6)) as [number, number, number];
    const toward = 0.4 + 0.02 * k, spread = size * (0.25 + 0.85 * u) * side * (opts.spread ?? 1), lean = H * 0.28 * u * u * (opts.lean ?? 1); // wind leans the head
    const big = size > 30, cw = big ? 512 : 256, ch = big ? 448 : 224;
    const px = x + c.cam.right.x * (spread + lean) + (c.cam.pos.x - x) * 0.002 * toward, py = y + H * u + 0.12 * size * Math.sin(k * 2.3);
    const pz = z + c.cam.right.z * (spread + lean) + (c.cam.pos.z - z) * 0.002 * toward, ink = inkPx(c, px, py, pz, sz, 256);
    c.out.fx.push({ key: `puff${tone > 0.5 ? 1 : 0}|${k % 4}|${ink}`, cw, ch, draw: (p) => { if (big) p.g.scale(2, 2); fxPuff(p, tone, k % 4, ink); }, x: px, y: py, z: pz,
      w: sz, h: sz * 0.875, tint, rot: side * 0.2, ...(opts.soft ? { mode: "soft" as const, opacity: opts.soft * Math.min(1, (1 - u) * 4) } : {}) });
  }
};
/** the fissure: a curtain of overlapping fountains (tallest near Eldfell's vent; once the cone stands, the fire is
 *  mostly in its crater), glows hugging the curtain, and the ash plume leaning away over it */
const fissureFx = (c: Ctx, fis: number, cone: number) => {
  // the first night (rows 5-6, no cone yet): twice as many fountains, low ones between tall ones of very different
  // heights, so the fire reads as one unbroken curtain along the tear rather than a row of separate jets
  // (its glows are amber, not red: red light added onto the blue night sky turns it pink)
  const early = cone < 0.3, z0 = FISSURE.z0 + 8, z1 = FISSURE.z1 - 8, n = early ? 44 : 22, AMBER = T3(0.8, 0.42, 0.06);
  for (let i = 0; i < n; i++) {
    const z = z0 + ((z1 - z0) * i) / (n - 1) + (early ? 3 : 6) * (hh(i, 9) - 0.5), prof = 0.4 + 0.6 * Math.exp(-(((z - ELDFELL[2]) / 180) ** 2));
    const wob = !early ? 0.75 + 0.5 * hh(i, 5) : i % 2 ? 0.3 + 0.25 * hh(i, 5) : 0.55 + 0.85 * hh(i, 5);
    const H = fis * prof * wob * (early ? 1 : 0.35);
    fountain(c, fissureX(z), LAND_Y, z, H, i);
    if (H > 3 && i % 3 === 0) glow(c, fissureX(z), LAND_Y + H * 0.35, z, H * 1.3 + 24, early ? AMBER : T3(0.8, 0.3, 0.07), 0.8);
  }
  if (!early) { // the main vent in Eldfell's crater
    const top = LAND_Y + ELDFELL_H * (0.15 + 0.85 * cone) * 0.62;
    fountain(c, ELDFELL[0], top, ELDFELL[2], Math.max(45, fis * 0.9), 77);
    glow(c, ELDFELL[0], top + 25, ELDFELL[2], 180, T3(0.85, 0.32, 0.08), 0.8);
  }
  // the plume rises over Eldfell's vent once the cone stands; on the first night over the stretch of fissure the lens
  // is looking at (where the view ray crosses the fissure line), so it stands above the fountains in frame
  const fwd = new THREE.Vector3().crossVectors(c.up, c.cam.right);
  const mz = !early || Math.abs(fwd.x) < 0.2 ? ELDFELL[2]
    : Math.max(FISSURE.z0 + 60, Math.min(FISSURE.z1 - 60, c.cam.pos.z + ((FISSURE.x - c.cam.pos.x) * fwd.z) / fwd.x));
  glow(c, FISSURE.x, LAND_Y + 20, mz, 420, early ? T3(0.42, 0.21, 0.03) : T3(0.42, 0.14, 0.04), 0.8);
  // the plume stands a little behind the fire (away from the lens), so the crater fountain stays in front of it
  const bx = c.cam.pos.x - FISSURE.x, bz = c.cam.pos.z - mz, bl = Math.hypot(bx, bz) || 1;
  plume(c, FISSURE.x + 30 - (bx / bl) * 40, LAND_Y + (early ? 45 : 150) + fis * 0.3, mz + 20 - (bz / bl) * 40, 18, 360, 120, 0, T3(1.3, 0.62, 0.42), T3(0.48, 0.5, 0.68), 11, 0.025);
};

// ---------------- people ----------------
/** ash flakes drifting down in front of the lens, toward the point (x, z) */
const ashFlakes = (c: Ctx, x: number, z: number, n = 26, y0 = LAND_Y) => {
  const { cam, out } = c, fwdx = x - cam.pos.x, fwdz = z - cam.pos.z, l = Math.hypot(fwdx, fwdz) || 1;
  for (let k = 0; k < n; k++) {
    const u = (c.t * 0.12 + hh(k, 3)) % 1, d = 6 + 30 * hh(k, 4), side = (hh(k, 5) - 0.5) * d * 0.8;
    out.fx.push({ key: `ashflake${k % 3}`, cw: 64, ch: 64, draw: (p) => fxAshFlake(p, k % 3), x: cam.pos.x + (fwdx / l) * d + cam.right.x * side, y: y0 + 12 - 13 * u + 2 * Math.sin(k + c.t),
      z: cam.pos.z + (fwdz / l) * d + cam.right.z * side, w: 0.09 + 0.05 * hh(k, 6), h: 0.07 + 0.04 * hh(k, 6), rot: c.t * 2 + k });
  }
};
/** the town at night: row 3 sleeps (nobody about); row 5's street is empty until the ground tears, then neighbours
 *  stumble out at the far end, black against the fire, and the first ash drifts down */
const nott = (c: Ctx, s: ShotDef) => {
  const { cam, f, out } = c, tear = s.fissureAt ?? Infinity;
  if (f < tear + 10) return;
  const folk: [number, number, Expr][] = [[96, 47.6, "shock"], [118, 53.2, "nervous"], [141, 48.6, "shock"]];
  folk.forEach(([fx2, fz, e], i) => {
    if (f < tear + 10 + i * 6) return;
    const o = FLOTTAFOLK[(i + 1) % FLOTTAFOLK.length];
    out.places.push(card(cam, "folk" + i, { e, b: lidAt(f, 60 + i) }, (p, light) => bodyFront(p, o, { mode: "stand", expr: e, light, blink: lidAt(f, 60 + i), seed: 5 + i, facing: i % 2 ? 1 : -1 }), fx2, LAND_Y, fz));
    blob(out, fx2, LAND_Y, fz, c.contact);
  });
  if (f > tear + 18) ashFlakes(c, 200, 51, 18);
};
/** fire light on rippled water: flat additive glint cards from (x, z) toward the lens, `len` m long, `w` wide */
const seaPath = (c: Ctx, x: number, z: number, len: number, w: number, tint: [number, number, number], seed: number, opacity = 0.9) => {
  const dx = c.cam.pos.x - x, dz = c.cam.pos.z - z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, n = Math.max(2, Math.round(len / 9));
  for (let k = 0; k < n; k++) {
    const s0 = (len * (k + 0.5)) / n;
    c.out.fx.push({ key: `glints${(seed + k) % 3}`, cw: 128, ch: 256, draw: (p) => fxGlints(p, (seed + k) % 3), x: x + ux * s0, y: 0.06, z: z + uz * s0,
      w: w * (1 - 0.35 * (k / n)), h: len / n + 1, flat: true, rot: Math.atan2(-ux, -uz), mode: "add", tint, opacity: opacity * (1 - 0.5 * (k / n)) });
  }
};
const hofn = (c: Ctx, boats: BoatPose[]) => {
  const { cam, f, out, t } = c;
  boats.forEach((b, i) => {
    // white water at the bow and churned at the stern
    for (const w of wakeSpots(b)) out.fx.push({ key: `wake${i % 3}`, cw: 400, ch: 400, draw: (p) => fxWake(p, i % 3), x: w.x, y: 0.5, z: w.z, w: 7 * w.k, h: 3.2 * w.k, mode: "cut", tint: T3(0.75, 0.78, 0.95) });
    // an overloaded boat: islanders standing on the deck (it rises toward the bow), sitting on the hatch and the
    // wheelhouse roof; all ride the boat's roll and pitch (deck.ts)
    for (const ps of passengers(b, i, t)) {
      const k = ps.k, sit = ps.on !== "deck", o = FLOTTAFOLK[(i + k) % FLOTTAFOLK.length], seed = 3 + ((i + k) % 7);
      // worried, not comic or unbothered: no spiral (dazed), grimacing (pained) or half-lidded (neutral) faces among the
      // fleeing (Skotlisti: "órólegt")
      const e: Expr = (["nervous", "shock", "nervous", "shock", "nervous"] as Expr[])[(i + k) % 5], lid = lidAt(f, i * 17 + k);
      // the card key names everything the drawing depends on (outfit, head seed, pose)
      out.places.push(card(cam, `deck${(i + k) % FLOTTAFOLK.length}|${seed}|${sit ? "s" : "t"}`, { e, b: lid }, (p, light) => bodyFront(p, o, { mode: sit ? "sit" : "stand", expr: e, light, blink: lid, seed, facing: SPOTS[k].lz > 0 ? -1 : 1 }),
        ps.seat[0], ps.seat[1] - (sit ? 0.095 : 0), ps.seat[2], 1));
    }
  });
  // the fire's light on the water, running from behind the nearest boat toward the lens
  const near = boats.reduce((m, b) => (Math.hypot(b.x - cam.pos.x, b.z - cam.pos.z) < Math.hypot(m.x - cam.pos.x, m.z - cam.pos.z) ? b : m), boats[0]);
  const fx0 = near.x + (FISSURE.x - near.x) * 0.06, fz0 = near.z + (ELDFELL[2] + 120 - near.z) * 0.06;
  seaPath(c, fx0, fz0, Math.hypot(fx0 - cam.pos.x, fz0 - cam.pos.z) - 4, 9, T3(1.1, 0.42, 0.1), 3, 0.85);
  // the fire's glow just behind the crowd: an orange halo that backlights the silhouettes on deck
  const bx = near.x + (FISSURE.x - near.x) * 0.03, bz = near.z + (ELDFELL[2] + 120 - near.z) * 0.03;
  glow(c, bx, Fleet.DECK + 2.2, bz, 26, T3(0.55, 0.22, 0.06), 0.8);
};
type Crew = ReturnType<typeof hoseCrew>;
/** a soft steam column rising from (x, y, z): see-through, warm-lit at its foot; neighbours merge into a wall.
 *  `wisp`: thin swaying strands that rise from nothing instead of stacked billows (the hook's vertical steam) */
const steamCol = (c: Ctx, x: number, y: number, z: number, w: number, h: number, seed: number, opacity = 0.7, wisp = false, tint = T3(1.3, 1.24, 1.18)) =>
  c.out.fx.push({ key: `steam${wisp ? "wisp" : "col"}${seed % 4}`, cw: 128, ch: 320, draw: (p) => (wisp ? fxSteamWisp : fxSteamCol)(p, seed % 4), x, y: y + h * 0.45, z, w, h, upright: true, mode: "soft",
    tint, opacity: opacity * (0.85 + 0.15 * Math.sin(c.t * 1.7 + seed)) });
/** a hose crew: side views facing the wall, each jet from his nozzle in an arc that stays below the wall top onto the
 *  wall 3-8 m up, a splash where it hits, steam rising from the hit along the wall face (world.ts cools the crust
 *  there), and the hose lying on the ground behind him, back toward the pumps. `wide` = fewer pieces per man (long lines
 *  seen from afar); `ground` gives each man's ground height (the land, or the lava top) */
const slongur = (c: Ctx, crew: Crew, wide = false, ground: (x: number, z: number) => number = groundAt, seed0 = 0, face?: Expr, steam: [number, number, number, boolean?] = [4, 13, 0.72]) => {
  const { cam, f, out, t } = c, [steamW, steamH, steamO, wisp = false] = steam; // steam: width, height, opacity, wisps
  crew.forEach((m, i) => {
    const mirror = m.face[0] * cam.right.x + m.face[1] * cam.right.z < 0; // +x of the side view points at the wall
    const j = i + seed0, o = EYJAMADUR[j % EYJAMADUR.length], seed = 3 + (j % 7), e: Expr = face ?? (j % 3 ? "stern" : "grin"), gy = ground(m.x, m.z);
    out.places.push(card(cam, `hose${j % 7}|${j % EYJAMADUR.length}`, { e, b: lidAt(f, 80 + j), m: mirror }, (p, light) => bodySide(p, o, { mode: "stand", prop: "hose", expr: e, light, seed, blink: lidAt(f, 80 + j) }), m.x, gy, m.z, 1, mirror));
    if (!wide) blob(out, m.x, gy, m.z, c.contact);
    // the hose on the ground: from his heels away from the wall, in a lazy S
    let hx = m.x, hz = m.z;
    for (let k = 1; k <= (wide ? 4 : 7); k++) {
      const back = (wide ? 4 : 2.6) * k, wig = 1.2 * Math.sin(k * 0.9 + j), nx = m.x - m.face[0] * back - m.face[1] * wig, nz = m.z - m.face[1] * back + m.face[0] * wig;
      const dx = nx - hx, dz = nz - hz, l = Math.hypot(dx, dz);
      out.fx.push({ key: "hose", cw: 256, ch: 32, draw: fxHose, x: (hx + nx) / 2, y: ground(hx, hz) + 0.035, z: (hz + nz) / 2, w: l + 0.12, h: wide ? 0.3 : 0.16, flat: true, rot: Math.atan2(-dz, dx) });
      hx = nx; hz = nz;
    }
    // nozzle mouth in the world: the side card faces the camera; design x right of centre = +cam.right (or - mirrored)
    const tip = sideHoseTip(o, seed), sx = (tip[0] - 300) * SU * (mirror ? -1 : 1), sy = (975 - tip[1]) * SU;
    const n0 = new THREE.Vector3(m.x + cam.right.x * sx, gy + sy, m.z + cam.right.z * sx), hit = new THREE.Vector3(...m.hit);
    // the jet: a flat arc (apex well below the wall top) drawn as lengths laid out in SCREEN space (both ends projected
    // through the lens), so a jet running away into depth still reads as one clean continuous stroke
    // the jet: a flat arc (apex well below the wall top), one continuous tapered stroke laid out in SCREEN space (both
    // ends of every length projected through the lens), so a jet running away into depth still reads as one stream
    const N = 24, arc = 0.8 + 0.05 * n0.distanceTo(hit), fwd = new THREE.Vector3().crossVectors(c.up, cam.right);
    const at = (u: number) => n0.clone().lerp(hit, u).add(new THREE.Vector3(0, arc * 4 * u * (1 - u) + 0.05 * Math.sin(t * 9 + u * 20 + j), 0));
    const scr = (P: THREE.Vector3) => { const r = P.clone().sub(cam.pos), z = r.dot(fwd); return [r.dot(cam.right) / z, r.dot(c.up) / z, z] as const; };
    for (let k = 0; k < N - 1; k++) {
      const A = at(k / N), B = at((k + 1) / N), [ax, ay, az] = scr(A), [bx, by, bz] = scr(B), M = A.clone().add(B).multiplyScalar(0.5), zm = (az + bz) / 2;
      const L = Math.hypot(bx - ax, by - ay), thick = (wide ? 0.85 : 1) * (0.0045 + 0.006 * Math.sin(Math.PI * Math.min(1, (k + 1) / N + 0.1)));
      out.fx.push({ key: `jet${(k + j) % 3}`, cw: 160, ch: 64, draw: (p) => fxJet(p, (k + j) % 3), x: M.x, y: M.y, z: M.z, w: L * zm * 1.15, h: thick * zm * 2.1, rot: Math.atan2(by - ay, bx - ax), mode: "cut" });
    }
    // splash where the water hits the hot rock, nudged off the wall toward the lens
    const ph = q((t * (2.4 + 1.4 * hh(j, 7)) + hh(j, 8)) % 1, 3), off = hit.clone().add(new THREE.Vector3(cam.pos.x - hit.x, 0, cam.pos.z - hit.z).normalize().multiplyScalar(1.2));
    const sp = (wide ? 3.4 : 2.6) * (0.65 + 0.7 * hh(j, 9)); // each splash its own size and rhythm
    out.fx.push({ key: `impact${ph}`, cw: 200, ch: 200, draw: (p) => fxImpact(p, ph), x: off.x, y: off.y + 0.3, z: off.z, w: sp, h: sp, rot: (hh(j, 10) - 0.5) * 0.5 });
    if (!wide) steamCol(c, off.x, off.y - 0.5, off.z, 6, 11, 30 + j, 0.75);
    // steam boiling off the impact and climbing the wall face (see-through, fire-lit at its foot); the wide lines make
    // a wall of steam out of taller, broader columns
    // (wisps rise out of the splash itself: slid 5 m toward the lens along its line of sight, so they keep their place on
    // screen but stand in front of the sloping face, which would otherwise cut their foot)
    if (wisp) { const w = hit.clone().add(cam.pos.clone().sub(hit).normalize().multiplyScalar(5)); steamCol(c, w.x, w.y - 0.3, w.z, steamW, steamH, 20 + j, steamO, true); }
    else if (wide) steamCol(c, hit.x - m.face[0] * 1.5, hit.y - 1, hit.z - m.face[1] * 1.5, steamW, steamH, 20 + j, steamO);
    else plume(c, hit.x - m.face[0] * 1.6, hit.y + 2.2, hit.z - m.face[1] * 1.6, 5, 13, 3.2, 1, T3(1.2, 0.9, 0.74), T3(1.0, 0.97, 0.98), 20 + j, 0.14, { soft: 0.68, spread: 0.4, lean: 0.35 });
  });
};
/** row 22: men part-way up the lava's front face, right above the pump ship, spraying the face below them (dEdge 11 -> 4) */
const faceCrew = (D: number): Crew => {
  const { ax, az, len, half } = lavaLobe(D), px = -az, pz = ax, out: Crew = [];
  for (const w of [-0.12, -0.095, -0.07, -0.045, -0.02]) { // a tight group near the tip, facing the pump ship
    const se = len - 45 * w * w, P = (s0: number): [number, number] => [ELDFELL[0] + ax * s0 + px * w * half, ELDFELL[2] + az * s0 + pz * w * half];
    const [x, z] = P(se - 11 - 1.5 * Math.sin(w * 90)), [hx, hz] = P(se - 4);
    out.push({ x, z, face: [ax, az], hit: [hx, (lavaTopAt(D, hx, hz) ?? 8) + 0.4, hz] });
  }
  return out;
};
/** row 22: the pump ship's hoses, as paths for world.ts to draw as continuous tubes: from the ship's rail a slack sag
 *  down to the water, floating across it to the lava's foot, then up the face to each man (following the surface) */
export const hosePaths = (ship: BoatPose, crew: Crew, D: number): THREE.Vector3[][] => {
  const { ax, az } = lavaLobe(D), px = -az, pz = ax;
  return crew.map((m, i) => {
    const along = (i - (crew.length - 1) / 2) * 3.4, sx = ship.x + px * along, sz = ship.z + pz * along, pts: THREE.Vector3[] = [];
    pts.push(new THREE.Vector3(sx - ax * 1.6, Fleet.DECK + 0.7, sz - az * 1.6), new THREE.Vector3(sx - ax * 2.5, Fleet.DECK + 0.3, sz - az * 2.5));
    for (let k = 1; k <= 3; k++) pts.push(new THREE.Vector3(sx - ax * (2.5 + 1.6 * k), Math.max(0.25, Fleet.DECK + 0.3 - 1.1 * k * k * 0.45), sz - az * (2.5 + 1.6 * k))); // the slack belly into the water
    const wx = sx - ax * 7.3, wz = sz - az * 7.3;
    for (let k = 1; k <= 16; k++) { // across the water and up the face, with a gentle wander
      const u = k / 16, wob = Math.sin(u * 6 + i * 1.7) * 0.8, x = wx + (m.x - wx) * u + px * wob, z = wz + (m.z - wz) * u + pz * wob;
      pts.push(new THREE.Vector3(x, Math.max(0.25, (lavaTopAt(D, x, z) ?? 0) + 0.25), z));
    }
    return pts;
  });
};
/** row 22: two deck hands at the pump ship's rail, paying out the hoses */
const deckHands = (c: Ctx, ship: BoatPose, D: number) => {
  const { ax, az } = lavaLobe(D), px = -az, pz = ax;
  for (const k of [0, 1]) {
    const along = (k ? 4.5 : -5.5), x = ship.x + px * along - ax * 1.2, z = ship.z + pz * along - az * 1.2, o = EYJAMADUR[(k + 2) % EYJAMADUR.length], lid = lidAt(c.f, 120 + k);
    c.out.places.push(card(c.cam, `deckhand${k}`, { b: lid }, (p, light) => bodyFront(p, o, { mode: "stand", expr: "stern", light, blink: lid, seed: 13 + k, facing: k ? -1 : 1 }), x, Fleet.DECK, z));
  }
};
/** where the lava front meets the sea: steam boiling off the waterline, fire-lit from below, and the front's glow on the
 *  water running toward the lens. Row 19 (close on the front): kvika bubbles swelling and bursting on the wall face.
 *  As the front cools (front 0..1, rows 24-26) the glow on the water dies and the steam thins to white wisps. */
const hraun = (c: Ctx, D: number, row: number, front: number, cool: number, D0 = D) => {
  // the points in the sea keep their numbers through the shot (build.ts seaEdge): row 8's steam no longer jumps
  const wet = seaEdge(D, D0), hot = 1 - Math.max(front * 0.85, cool);
  wet.forEach(([[x, z], i]) => {
    if (Math.hypot(x - c.cam.pos.x, z - c.cam.pos.z) < 45) return; // never fill the lens with steam
    // (row 24 draws its own steam along the front, below)
    if (i % 4 === 0) {
      if (row === 8) steamCol(c, x, 0.3, z, 16 + 6 * hh(i, 43), 44 + 18 * hh(i, 44), 40 + i, 0.55, true, T3(1.15, 0.86, 0.72)); // the night front: fire-lit wisps
      else if (row > 24) steamCol(c, x, 0.3, z, 3, 14 + 5 * hh(i, 44), 40 + i, 0.42); // the cooled front: thin white wisps
      else if (row < 24) plume(c, x, 0.5, z, 6, 34 * (0.5 + 0.5 * hot), 9, 1, T3(0.75 + 0.65 * hot, 0.75, 0.6 + 0.0 * hot), T3(0.5 + 0.4 * (1 - hot), 0.55 + 0.35 * (1 - hot), 0.82), 40 + i, 0.07, { soft: 0.72 * (0.45 + 0.55 * hot), spread: 0.4, lean: 0.6 });
    }
    if (hot > 0.15 && i % 3 === 0) glow(c, x, 5, z, 40, T3(0.75 * hot, 0.28 * hot, 0.06 * hot), 0.85);
    if (hot > 0.15 && i % 4 === 1) seaPath(c, x, z, 70, 14, T3(1.1 * hot, 0.38 * hot, 0.08 * hot), i, 0.8);
  });
  if (row === 24 && front > 0) { // behind the dark, cooled front the kvika still glows and bulges over its top, held back
    const { ax, az, len, half } = lavaLobe(D), px = -az, pz = ax;
    for (let k = 0; k < 11; k++) { // overlapping lobes along the whole crest: one glowing, bulging ridge
      const w = (k / 10) * 1.7 - 0.85, s0 = len - 45 * w * w - 34, x = ELDFELL[0] + ax * s0 + px * w * half, z = ELDFELL[2] + az * s0 + pz * w * half;
      const y = (lavaTopAt(D, x, z) ?? LAND_Y + 20) - 3, sw = 26 + 8 * hh(k, 43), swell = 1 + 0.05 * Math.sin(c.t * 1.3 + k);
      if (k % 2 === 0) glow(c, x, y + 6, z, 50, T3(0.8 * front, 0.3 * front, 0.06 * front), 0.8);
      c.out.fx.push({ key: `lobe${k % 3}`, cw: 256, ch: 192, draw: (p) => fxLobe(p, k % 3), x, y: y + sw * 0.2 * swell, z, w: sw, h: sw * 0.5 * swell, upright: true, tint: T3(0.6 + 1.4 * front, 0.6 + 0.9 * front, 0.6 + 0.4 * front) });
    }
  }
  if (row === 24) { // steam along the waterline in the shot's ~25 m wide view (half 95 m: w within ±0.12), the whole shot:
    // broad dense plumes while the front is still hot, thinning to small faint wisps as it sets; spacing, set-back and
    // height jittered so they never stand in a row
    const { ax, az, len, half } = lavaLobe(D), px = -az, pz = ax, u = 1 - front;
    for (let k = 0; k < 7; k++) {
      const w = (k / 6) * 0.24 - 0.12 + 0.034 * (hh(k, 46) - 0.5), s0 = len - 45 * w * w + 0.5 + 4 * hh(k, 47);
      const sw = (1.8 + 0.9 * hh(k, 48)) * (1 + 1.1 * u), sh = (6 + 9 * hh(k, 45)) * (1 + 1.1 * u);
      steamCol(c, ELDFELL[0] + ax * s0 + px * w * half, 0.2, ELDFELL[2] + az * s0 + pz * w * half, sw, sh, 60 + k, 0.45 + 0.2 * hh(k, 49) + 0.4 * u, true);
    }
  }
  if (row === 19) { // kvika swelling and bursting on the face facing the lens: emissive swellings with a dark crust rim
    const { ax, az, len, half } = lavaLobe(D), px = -az, pz = ax;
    for (let k = 0; k < 11; k++) {
      const w = (hh(k, 31) - 0.5) * 0.8, dEdge = 3 + 14 * hh(k, 33), s0 = len - 45 * w * w - dEdge, x = ELDFELL[0] + ax * s0 + px * w * half, z = ELDFELL[2] + az * s0 + pz * w * half;
      const y = (lavaTopAt(D, x, z) ?? 6) + 0.3, ph = q((c.t * (0.5 + 0.4 * hh(k, 34)) + hh(k, 35)) % 1, 6), sz = 2.4 + 2.6 * hh(k, 36);
      c.out.fx.push({ key: `bubbleS${ph}`, cw: 128, ch: 128, draw: (p) => fxBubbleSoft(p, ph), x: x + ax * 0.8, y: y + sz * 0.3, z: z + az * 0.8, w: sz, h: sz, mode: "soft", tint: T3(2.0, 1.45, 1.1) });
      if (ph > 0.8) for (let s2 = 0; s2 < 3; s2++) { // spatter flung from the burst
        const u = (ph - 0.8) * 5, sx = (hh(k * 3 + s2, 37) - 0.5) * 2;
        c.out.fx.push({ key: "bomb", cw: 96, ch: 96, draw: fxBomb, x: x + ax * (1 + 3 * u) + c.cam.right.x * sx * u * 2, y: y + sz * 0.5 + 4 * u - 3 * u * u, z: z + az * (1 + 3 * u) + c.cam.right.z * sx * u * 2, w: 0.45, h: 0.45, tint: T3(2.6, 1.6, 0.9) });
      }
    }
  }
};
/** row 26: dawn, the harbour saved: a boat sails in through the mouth, its crew waving; men on the breakwater cheer
 *  (relief_open, arms up) from "bjargast" */
const homecoming = (c: Ctx, boats: BoatPose[]) => {
  const { cam, f, out, t } = c, cheer = f >= BEATS.cheer.f;
  const b = boats[0], i = 0;
  for (const ps of passengers(b, i, t).filter((p) => p.on === "deck").slice(0, 6)) {
    const k = ps.k, o = FLOTTAFOLK[(k + 2) % FLOTTAFOLK.length], lid = lidAt(f, 90 + k), w = cheer ? Math.sin(c.t * 9 + k) : undefined;
    out.places.push(card(cam, `crew${k}|${cheer ? q((w ?? 0) * 0.5 + 0.5, 2) : "s"}`, { b: lid }, (p, light) => bodyFront(p, o, { mode: "stand", expr: cheer ? "relief_open" : "smile", light, blink: lid, seed: 3 + k, ...(w !== undefined ? { wave: w } : {}) }), ps.seat[0], ps.seat[1], ps.seat[2], 1));
  }
  for (const w of wakeSpots(b)) out.fx.push({ key: "wake1", cw: 400, ch: 400, draw: (p) => fxWake(p, 1), x: w.x, y: 0.5, z: w.z, w: 7 * w.k, h: 3.2 * w.k, mode: "cut", tint: T3(1.0, 0.95, 0.9) });
  // the welcome on the breakwater crest (4.5 m up), in front of the lens
  const men = [0.74, 0.79, 0.84, 0.89, 0.94].map((u, k) => onMole(MOLE_W, u, (k % 2 ? 1 : -1) * 1.2));
  men.forEach(([x, z], k) => {
    const o = (k % 2 ? EYJAMADUR : FLOTTAFOLK)[k % 4], lid = lidAt(f, 100 + k), w = cheer ? Math.sin(c.t * 8 + k * 1.7) : undefined;
    const e: Expr = cheer ? "relief_open" : "relief";
    out.places.push(card(cam, `quay${k}|${cheer ? q((w ?? 0) * 0.5 + 0.5, 2) : "s"}`, { e, b: lid }, (p, light) => bodyFront(p, o, { mode: "stand", expr: e, light, blink: lid, seed: 9 + k, facing: k % 2 ? 1 : -1, ...(w !== undefined ? { wave: w } : {}) }), x, MOLE_CREST, z));
    blob(out, x, MOLE_CREST, z, c.contact);
  });
};
/** row 29: a storm on today's island: waves break white on the lava wall's sea side, whitecaps run in, rain slants
 *  past the lens; the harbour behind the wall lies calm (no breakers there) */
const storm = (c: Ctx, k: number) => {
  const { cam, out, t } = c;
  const { ax, az, len, half } = lavaLobe(100), px = -az, pz = ax;
  // the sea-facing edges: the front arc and the east flank
  const edge: [number, number][] = [];
  for (let i = 0; i <= 16; i++) { const w = (i / 16) * 1.6 - 0.6; edge.push([ELDFELL[0] + ax * (len - 45 * w * w) + px * w * half, ELDFELL[2] + az * (len - 45 * w * w) + pz * w * half]); }
  for (let i = 1; i <= 8; i++) { const s0 = len - 45 - i * 14; edge.push([ELDFELL[0] + ax * s0 + px * half, ELDFELL[2] + az * s0 + pz * half]); }
  edge.filter(([x, z]) => coastDist(x, z) < -6).forEach(([x, z], i) => {
    const ph = q((t * 0.55 + hh(i, 51)) % 1, 6), sz = (9 + 7 * hh(i, 52)) * k;
    const ox = x - ELDFELL[0], oz = z - ELDFELL[2], ol = Math.hypot(ox, oz);
    out.fx.push({ key: `breaker${ph}`, cw: 256, ch: 320, draw: (p) => fxBreaker(p, ph), x: x + (ox / ol) * 5, y: sz * 0.62 - 1, z: z + (oz / ol) * 5, w: sz, h: sz * 1.25, upright: true });
  });
  for (let i = 0; i < 26; i++) { // whitecaps running in toward the wall from the open sea (north-east)
    const u = (t * 0.05 + hh(i, 61)) % 1, x = 420 + 260 * hh(i, 62) - 90 * u, z = -120 - 200 * hh(i, 63) + 40 * u;
    const wx = x - ELDFELL[0], wz = z - ELDFELL[2];
    if (coastDist(x, z) > -10 || (lavaTopAt(100, x, z) ?? -9) > -2 || wx * px + wz * pz < half * 0.9) continue; // open sea only: not the calm harbour
    out.fx.push({ key: `whitecap${i % 3}`, cw: 256, ch: 96, draw: (p) => fxWhitecap(p, i % 3), x, y: 0.15, z, w: 14 + 8 * hh(i, 64), h: 4, flat: true, rot: 0.6, mode: "cut", opacity: 1 });
  }
  const fwd = new THREE.Vector3().crossVectors(c.up, cam.right);
  for (let i = 0; i < 34; i++) { // rain slanting past the lens, in the foreground only (none over the calm harbour)
    const d = 6 + 24 * hh(i, 71), side = (hh(i, 72) - 0.5) * d * 0.9, u = (t * 1.6 + hh(i, 73)) % 1;
    out.fx.push({ key: "rain", cw: 16, ch: 128, draw: fxRain, x: cam.pos.x + fwd.x * d + cam.right.x * side, y: cam.pos.y - 0.25 * d - d * 0.6 * u, z: cam.pos.z + fwd.z * d + cam.right.z * side, w: 0.02 * d, h: 0.14 * d, rot: 0.25, mode: "soft", opacity: 0.55 * k });
  }
};

/** the hose men a slongur shot stages on the land for front distance D (world.ts cools the crust where the first six hit) */
export const crewFor = (row: number, D: number): Crew =>
  row === 1 ? hookCrew(D) : row === 22 ? faceCrew(D) : row === 23 ? hoseLine(D, 28, 0.12, 0.95, 2) : hoseCrew(D);

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], boats: BoatPose[], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), t = f / FPS, kpx = 1920 / (2 * Math.tan((fov * Math.PI) / 360));
  const c: Ctx = { cam, up, t, f, out, contact, kpx }, row = s.row ?? 0;
  if (s.set === "window") { windowStage(out, cam, f, t); return out; }
  if (s.set === "hold") { holdStage(out, cam, f, BEATS.dread.f); return out; }
  if (s.scene === "stofa") { stofaStage(out, cam, f, row, contact); return out; }
  if (!st.today && st.open) fissureFx(c, st.fis, st.cone);
  if (s.light === "night") { // the moon: up and to the left in the sleeping town's sky (row 3), else high behind the lens
    const fw = new THREE.Vector3().crossVectors(up, cam.right), m = row === 3 ? cam.pos.clone().addScaledVector(fw, 1000).addScaledVector(cam.right, -140).add(new THREE.Vector3(0, 290, 0)) : new THREE.Vector3(cam.pos.x - 900, 520, cam.pos.z - 700);
    out.fx.push({ key: "moon", cw: 128, ch: 128, draw: fxMoon, x: m.x, y: m.y, z: m.z, w: 46, h: 46, tint: T3(1.4, 1.4, 1.35) });
  }
  if (s.scene === "nott") nott(c, s);
  if (s.scene === "hofn") { if (s.boats === "home") homecoming(c, boats); else hofn(c, boats); }
  if (s.scene === "hraun" && st.D !== null) hraun(c, st.D, row, st.front, st.cool, stateAt(id, s.a).D ?? st.D);
  if (s.scene === "slongur" && st.D !== null) { // the front's cooling (st.cool) dims the lava in world.ts
    const D = st.D;
    // the Skotlisti's faces: determined (stern) in the wide shots and at the pumps; the nozzle man grins (row 2)
    if (row === 22) { const fc = crewFor(22, D); slongur(c, fc, true, (x, z) => (lavaTopAt(D, x, z) ?? LAND_Y) - 0.05, 2, "stern", [2.6, 7, 0.55]); deckHands(c, boats[0], D); }
    else slongur(c, crewFor(row, D), row !== 2, groundAt, 0, row === 2 ? undefined : "stern", row === 23 ? [9, 18, 0.6] : row === 1 ? [5, 17, 0.85, true] : undefined);
  }
  if (st.storm > 0) storm(c, st.storm);
  if (st.ash > 0.5 && (s.scene === "slongur" || s.scene === "hraun") && row !== 25) ashFlakes(c, cam.pos.x + 10 * cam.right.z, cam.pos.z - 10 * cam.right.x, 8, cam.pos.y - 6);
  return out;
};
