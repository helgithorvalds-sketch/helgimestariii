// Kafli 3's people and effects per shot, as card placements (shared/cast/cards.ts). On Ok in 2019: the line of hikers
// in dark coats climbing in the fog (side view, marching), the ring of about a hundred people round the stone (grown-ups
// and children, solemn), the two kids carrying the plaque to it (stern); the mist drifting over the slope. Ok before:
// the arrows on the ice cap. The melting edge: drips off its lip, glints. In Sóley's room: Sóley on her bed with her
// tablet (the plaque's photo on its screen), wrapped in duvets, seen through the thermal camera (her card recoloured
// hot, the heat leaking from the duvet), sweating under the pile; Kári pointing up at the ceiling, laughing with a
// bundle of duvets in his arms.
import * as THREE from "three";
import { drawKari, drawSoley } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, hh, q } from "../../shared/cast/cards";
import { bodyFront, Outfit, SKINS, Pen, Expr } from "../../shared/look/toon";
import { BED, LAMP, ROOM } from "../../shared/sets/herbergi";
import { fxGlow } from "../../shared/look/fx";
import { fxArrow, fxHeat, fxHeatWisp, fxDrip, fxGlint, fxMist, fxSweat } from "./fx";
import { ShotDef, stateAt, crowd, kidsAt, hikerAt, N_HIKERS, hikePath, arrowAt, N_ARROWS, STONE, EDGE, HERB_AT, FACES, FPS, okHeight, type V3 } from "./story";
import { COCOON } from "./props";
import { lipFront } from "./build";

type St = ReturnType<typeof stateAt>;
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; st: St };

// ---------------- the people on Ok, 2019 ----------------
/** grown-ups on a cold August top: dark anoraks and parkas, a lopapeysa or two, beanies and hoods */
const ADULTS: Outfit[] = [
  { jacket: "#2f3a4f", anorak: true, noButtons: true, pants: "#2b2e36", boots: "#3a3030", hat: "beanie", cap: "#5a6a7a", hatBand: "#46525e", skin: SKINS[0] },
  { jacket: "#3b3d42", noButtons: true, pants: "#2f3238", boots: "#2b2d36", hat: "hair", hair: "#5a3b2a", skin: SKINS[1] },
  { jacket: "#2f4a3c", anorak: true, noButtons: true, pants: "#33363c", boots: "#4a3426", hat: "beanie", cap: "#b8402e", hatBand: "#8c2f24", skin: SKINS[2], moustache: "#5a3b2a" },
  { jacket: "#1f2228", noButtons: true, pants: "#2a2c32", boots: "#2b2d36", hat: "hair", hair: "#d8b25a", braids: "#d8b25a", skin: SKINS[0] },
  { jacket: "#5a2f36", anorak: true, noButtons: true, pants: "#2f3238", boots: "#3a3030", hat: "beanie", cap: "#2f4470", hatBand: "#22325a", skin: SKINS[3] },
  { jacket: "#8a8f99", lopi: ["#f4efe3", "#3a3f4a"], noButtons: true, pants: "#2f3a4a", boots: "#2b2d36", hat: "hair", hair: "#cfcac2", glasses: "#4a3a30", skin: SKINS[1], build: "stout" },
  { jacket: "#2e3440", noButtons: true, pants: "#2b2e36", boots: "#4a3426", hat: "cap", cap: "#3f5a4a", skin: SKINS[2] },
  { jacket: "#3d3a52", anorak: true, noButtons: true, pants: "#2a2c32", boots: "#2b2d36", hat: "bun", hair: "#6e4328", skin: SKINS[0] },
  { jacket: "#24303e", noButtons: true, pants: "#33363c", boots: "#3a3030", hat: "beanie", cap: "#e9b949", hatBand: "#c99a2e", skin: SKINS[1], build: "stout" },
  { jacket: "#bdb4a4", lopi: ["#f4efe3", "#5a4636"], noButtons: true, pants: "#2f3238", boots: "#4a3426", hat: "hair", hair: "#3a2a20", skin: SKINS[0] },
];
/** children, brighter */
const KIDS: Outfit[] = [
  { jacket: "#d9553f", anorak: true, noButtons: true, pants: "#2f3a4a", boots: "#2b2d36", hat: "beanie", cap: "#2f8a7a", hatBand: "#236b5f", pompom: "#f4efe3", skin: SKINS[0], build: "kid" },
  { jacket: "#e9b949", noButtons: true, pants: "#3b4f7a", boots: "#2b2d36", hat: "hair", hair: "#a8532e", braids: "#a8532e", skin: SKINS[1], build: "kid" },
  { jacket: "#3f6fb5", anorak: true, noButtons: true, pants: "#2f3238", boots: "#d9453c", hat: "beanie", cap: "#f2c230", hatBand: "#d9a521", skin: SKINS[2], build: "kid" },
  { jacket: "#5d7a3a", noButtons: true, pants: "#2f3a4a", boots: "#2b2d36", hat: "hair", hair: "#3a2a20", skin: SKINS[3], build: "kid" },
];
/** the two kids who carry the plaque */
const PLAQUE_KIDS: Outfit[] = [
  { jacket: "#e9b949", anorak: true, noButtons: true, pants: "#2f3a4a", boots: "#2b2d36", hat: "beanie", cap: "#2f4470", hatBand: "#22325a", pompom: "#f4efe3", skin: SKINS[0], build: "teen" },
  { jacket: "#3f7a5a", anorak: true, noButtons: true, pants: "#3b3f52", boots: "#7a3a2a", hat: "hair", hair: "#d8b25a", braids: "#d8b25a", hatBand: "#c8402f", skin: SKINS[1], build: "teen" },
];
/** which way a card on the ground looks: toward a point, as the lens sees it (-1 left, 1 right) */
const facingTo = (cam: CamInfo, from: V3, to: V3): -1 | 1 => ((to[0] - from[0]) * cam.right.x + (to[2] - from[2]) * cam.right.z >= 0 ? 1 : -1);

/** the ring round the stone: each person faces it; a few stern faces among the still ones; no blinks (shared canvases) */
const ring = (c: Ctx) => {
  for (const p of crowd()) {
    const list = p.kid ? KIDS : ADULTS, vi = p.v % list.length, o = list[vi], e: Expr = p.v % 6 === 2 ? "stern" : "neutral", fc = facingTo(c.cam, p.at, STONE.at);
    const sc = p.kid ? 0.98 : 1.0 + 0.06 * hh(p.v, 4);
    c.out.places.push(card(c.cam, `ring${p.kid ? "k" : "a"}${vi}`, { e, fc }, (pp, light) => bodyFront(pp, o, { mode: "stand", expr: e, seed: 200 + vi + (p.kid ? 50 : 0), light, facing: fc, look: fc }), p.at[0], p.at[1], p.at[2], sc));
    blob(c.out, p.at[0], p.at[1], p.at[2], c.contact, sc);
  }
};
/** the two kids with the plaque (stern, looking at the stone) */
const kids = (c: Ctx) => {
  const k = kidsAt(c.st.walk, c.st.press);
  [k.a, k.b].forEach((at, i) => {
    const o = PLAQUE_KIDS[i], fc = facingTo(c.cam, at, STONE.at), lid = lidAt(c.f, 70 + i), walking = c.st.walk > 0 && c.st.walk < 0.98;
    const ph = walking ? q((c.t * 1.6 + i * 0.5) % 1, 8) : 0;
    c.out.places.push(card(c.cam, `pkid${i}`, { fc, lid, ph }, (pp, light) => bodyFront(pp, o, { mode: walking ? "stroll" : "stand", phase: ph, expr: "stern", seed: 60 + i, light, facing: fc, look: fc, blink: lid }), at[0], at[1], at[2], 0.98));
    blob(c.out, at[0], at[1], at[2], c.contact, 0.98);
  });
};
/** the hikers in single file, climbing toward the lens (front view, solemn, some looking down at their feet), mist
 *  drifting past */
const hikers = (c: Ctx) => {
  for (let i = 0; i < N_HIKERS; i++) {
    const h = hikerAt(i, c.t), ahead = hikePath(h.s + 2), fc = facingTo(c.cam, h.at, ahead), kid = i % 5 === 3, list = kid ? KIDS : ADULTS, vi = i % list.length, o = list[vi];
    const ph = q(h.phase, 8), down = i % 3 === 1 ? 1.5 : 0;
    c.out.places.push(card(c.cam, `hiker${kid ? "k" : "a"}${vi}`, { ph, fc, down }, (pp, light) => bodyFront(pp, o, { mode: "stroll", phase: ph, expr: "neutral", seed: 200 + vi + (kid ? 50 : 0), light, facing: fc, look: fc * 0.4, lookY: down }),
      h.at[0], h.at[1], h.at[2], kid ? 0.98 : 1.02));
    blob(c.out, h.at[0], h.at[1], h.at[2], c.contact);
  }
  if (c.st.mist > 0) {
    // bands of mist drifting across the slope between them, and the low sun a warm glow through it
    for (let i = 0; i < 18; i++) {
      const s = 170 + 110 * hh(i, 31), p = hikePath(s), side = (hh(i, 32) - 0.5) * 40, drift = (c.t * 1.2 + 30 * hh(i, 33)) % 30 - 15;
      const x = p[0] - Math.sin(2.42) * (side + drift), z = p[2] + Math.cos(2.42) * (side + drift), w = 10 + 18 * hh(i, 34);
      if (Math.hypot(x - c.cam.pos.x, z - c.cam.pos.z) < 14 + w / 2) continue; // never a veil over the lens
      c.out.fx.push({ key: `mist${i % 3}`, cw: 512, ch: 192, draw: (pp) => fxMist(pp, i % 3), x, y: p[1] + 0.4 + 2.5 * hh(i, 35), z, w, h: w * 0.36, mode: "soft", opacity: 0.55 * c.st.mist, tint: [0.94, 0.97, 1.0] }); // (the mist light's blue-grey)
    }
    const sp = c.cam.pos, sd = c.cam.sun;
    c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: sp.x + sd.x * 60, y: sp.y + sd.y * 60, z: sp.z + sd.z * 60, w: 70, h: 70, mode: "add", tint: [0.55, 0.38, 0.16], opacity: 0.8 * c.st.mist });
  }
};
/** the arrows on the ice cap, creeping outward, fading at either end of their creep: drawn facing the lens, each
 *  turned in the picture to point the way its bit of ice flows (outward and down the cap), so they read from any view */
const arrows = (c: Ctx) => {
  for (let i = 0; i < N_ARROWS; i++) {
    const a = arrowAt(i, c.t), fade = Math.min(1, a.u / 0.12, (1 - a.u) / 0.12), op = q(c.st.arrows * fade, 20);
    if (op <= 0.02) continue;
    const dx = a.dir[0], dz = a.dir[1], dy = -0.08, sx = dx * c.cam.right.x + dz * c.cam.right.z, sy = dx * c.up.x + dy * c.up.y + dz * c.up.z;
    c.out.fx.push({ key: "arrow", cw: 256, ch: 512, draw: fxArrow, x: a.at[0], y: a.at[1], z: a.at[2], w: 95, h: 190, rot: Math.atan2(sy, sx) - Math.PI / 2, mode: op > 0.98 ? "cut" : "soft", opacity: op });
  }
};
/** the melting edge: drops running off its lip and falling, glints on the wet ice */
const edge = (c: Ctx) => {
  const [ex, ey, ez] = EDGE;
  for (let i = 0; i < 12; i++) {
    const lx = -1.5 + 3.0 * hh(i, 41), f2 = lipFront(lx), lip = ey + f2.y + okHeight(ex + lx, ez) - ey, u = (c.t * (1.3 + hh(i, 42)) + hh(i, 43)) % 1, y = lip - 0.03 - (lip - ey - 0.02) * u * u;
    c.out.fx.push({ key: "drip", cw: 64, ch: 96, draw: fxDrip, x: ex + lx, y, z: ez + f2.z + 0.03, w: 0.03, h: 0.045 });
    if (u > 0.85) c.out.fx.push({ key: "glint", cw: 128, ch: 128, draw: fxGlint, x: ex + lx, y: ey + 0.02, z: ez + f2.z + 0.05, w: 0.07, h: 0.07, mode: "add", tint: [1.1, 1.1, 1.05] });
  }
  for (let i = 0; i < 6; i++) {
    const tw = 0.5 + 0.5 * Math.sin(c.t * 5 + i * 2.1);
    if (tw < 0.35) continue;
    c.out.fx.push({ key: "glint", cw: 128, ch: 128, draw: fxGlint, x: ex - 1.4 + 2.8 * hh(i, 45), y: ey + 0.5 + 0.1 * hh(i, 46), z: ez - 0.6 + 0.8 * hh(i, 47), w: 0.12 * tw, h: 0.12 * tw, mode: "add", tint: [1.2, 1.15, 1.0] });
  }
};

// ---------------- Sóley's room ----------------
/** where they are in the room (the set's frame; world = HERB_AT + this): Sóley on the bed's edge (rows 12, 16), the
 *  cocoon on the bed (rows 21-28), Kári in the middle of the room (16), Kári by the bed with more duvets (28) */
export const SPOTS = { soleyBed: [-0.58, BED.top, -1.3] as V3, cocoon: [-1.02, BED.top, -1.52] as V3, kariStand: [0.32, 0, -0.42] as V3, kariPile: [0.02, 0, -0.96] as V3 };
export const KID_SCALE = 0.95;
const W = (l: V3): V3 => [HERB_AT[0] + l[0], HERB_AT[1] + l[1], HERB_AT[2] + l[2]];
/** the plaque's photo on Sóley's tablet: grey sky and rubble, the stone, the copper plaque with its lines */
const plaquePhoto = (p: Pen, [x0, y0, x1, y1]: [number, number, number, number]) => {
  const w = x1 - x0, h = y1 - y0;
  p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], "#a9b8c6", 0);
  p.poly([[x0, y0 + h * 0.72], [x1, y0 + h * 0.66], [x1, y1], [x0, y1]], "#7d7872", 0);
  p.ell(x0 + w * 0.5, y0 + h * 0.68, w * 0.4, h * 0.42, "#5f5c60", 1.5);
  p.poly([[x0 + w * 0.36, y0 + h * 0.36], [x0 + w * 0.64, y0 + h * 0.36], [x0 + w * 0.64, y0 + h * 0.82], [x0 + w * 0.36, y0 + h * 0.82]], "#c47a46", 1.5);
  for (let k = 0; k < 6; k++) p.stroke([[x0 + w * 0.4, y0 + h * (0.44 + k * 0.06)], [x0 + w * (0.6 - (k % 2) * 0.04), y0 + h * (0.44 + k * 0.06)]], 1, "#3a1c0e");
};
/** Sóley seen through the thermal camera: her drawing, recoloured by heat (white-hot face, orange, red, violet at the
 *  edges), luminance kept so the ink still reads */
const thermal = (p: Pen, draw: (p: Pen) => void) => {
  draw(p);
  const g = p.g, cv = g.canvas, m = g.getTransform(), tmp = document.createElement("canvas");
  tmp.width = cv.width; tmp.height = cv.height;
  const t = tmp.getContext("2d")!, hx = m.a * 300 + m.e, hy = m.d * 600 + m.f, R = m.a * 330;
  const gr = t.createRadialGradient(hx, hy, 0, hx, hy, R);
  for (const [s, col] of [[0, "#ffe14a"], [0.32, "#ff9a1a"], [0.58, "#ff3a1a"], [0.82, "#d0105a"], [1, "#5a1a9a"]] as const) gr.addColorStop(s, col);
  t.fillStyle = gr; t.fillRect(0, 0, tmp.width, tmp.height);
  t.globalCompositeOperation = "destination-in"; t.drawImage(cv, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "color"; g.drawImage(tmp, 0, 0); g.restore();
};
const room = (c: Ctx, s: ShotDef) => {
  const row = s.row ?? 12, w = FACES(row, c.st.k), ls = lidAt(c.f, 21), lk = lidAt(c.f, 34), cocoon = row >= 21;
  // Sóley: on the bed's edge (with the tablet), or in the cocoon (her chin at its collar)
  // (a seated card's chin is 0.555 x scale over its foot: in the cocoon it sits just under the duvet's collar)
  const sp = W(cocoon ? SPOTS.cocoon : SPOTS.soleyBed), y = cocoon ? sp[1] + COCOON.h - 0.555 * KID_SCALE + 0.03 : sp[1] - 0.095 * KID_SCALE;
  const th = c.st.thermal, look = w.soleyLook ?? 0;
  const drawS = (pp: Pen, light: number) => drawSoley(pp, w.soley, { mode: "sit", facing: look ? (look > 0 ? 1 : -1) : 0, look, lookY: w.soleyY ?? 0, light, blink: ls, ...(w.tablet ? { prop: "tablet" as const, screen: plaquePhoto } : {}) });
  c.out.places.push(card(c.cam, "soley", { e: w.soley, b: ls, l: look, y: w.soleyY ?? 0, tab: !!w.tablet, th }, (pp, light) => (th ? thermal(pp, (q2) => drawS(q2, light)) : drawS(pp, light)), sp[0], y, sp[2], KID_SCALE));
  // Kári: pointing up at the ceiling (16), or laughing with a bundle of duvets in his arms (28)
  if (w.kari) {
    const kp = W(row === 28 ? SPOTS.kariPile : SPOTS.kariStand), kl = w.kariLook ?? -1;
    c.out.places.push(card(c.cam, "kari", { e: w.kari, b: lk, pt: !!w.point, cr: !!w.carry }, (pp, light) =>
      drawKari(pp, w.kari!, { facing: kl > 0 ? 1 : -1, look: kl, light, blink: lk, ...(w.point ? { wave: 0.2, lookY: -1.5 } : {}), ...(w.carry ? { hug: -1 as const } : {}) }), kp[0], kp[1], kp[2], KID_SCALE));
    blob(c.out, kp[0], kp[1], kp[2], c.contact, KID_SCALE);
  }
  // the lamp's warm pool and the fairy lights' sparks (the room is lit by them)
  const lp = W(LAMP);
  c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: lp[0], y: lp[1] + 0.02, z: lp[2] + 0.1, w: 1.1, h: 1.0, mode: "add", tint: th ? [1.0, 0.8, 0.3] : [0.7, 0.42, 0.16], opacity: 0.8 });
  for (let i = 0; i < 12; i++) {
    const u = i / 11, x = -2.02 + 1.72 * u, k3 = (x + 2.02) / 0.57 % 1, fy = 2.12 - 0.16 * Math.sin(Math.PI * k3) - 0.03, fp = W([x, fy, ROOM.z0 + 0.06]);
    c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: fp[0], y: fp[1], z: fp[2], w: 0.16, h: 0.16, mode: "add", tint: [0.9, 0.62, 0.3], opacity: 0.7 + 0.3 * Math.sin(c.t * 3 + i) });
  }
  // under the pile she sweats
  if (w.sweat) for (let i = 0; i < 3; i++) {
    const u = (c.t * 0.9 + i / 3) % 1;
    c.out.fx.push({ key: "sweat", cw: 64, ch: 96, draw: fxSweat, x: sp[0] + (i - 1) * 0.17, y: y + 0.88 * KID_SCALE + 0.12 - 0.1 * u, z: sp[2] + 0.12, w: 0.045, h: 0.068 });
  }
  // the thermal camera: the body's heat glowing through the duvet, wisps of it leaking out round the collar and the edges
  if (th) {
    c.out.fx.push({ key: "heat", cw: 256, ch: 256, draw: fxHeat, x: sp[0], y: sp[1] + 0.22, z: sp[2] + 0.42, w: 0.95, h: 0.75, mode: "add", opacity: 0.75 });
    for (let i = 0; i < 6; i++) {
      const u = (c.t * 0.35 + i / 6) % 1, a = -1.2 + 2.4 * hh(i, 51), r = 0.18 + 0.32 * hh(i, 52), ph = q((c.t * 0.5 + hh(i, 53)) % 1, 6);
      c.out.fx.push({ key: `wisp${ph}`, cw: 256, ch: 384, draw: (pp) => fxHeatWisp(pp, ph), x: sp[0] + Math.sin(a) * r, y: sp[1] + COCOON.h * (0.4 + 0.6 * hh(i, 54)) + 0.35 * u, z: sp[2] + Math.cos(a) * r * 0.8, w: 0.22, h: 0.34, mode: "add", opacity: 0.55 * Math.sin(Math.PI * u) });
    }
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number]): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st };
  if (s.scene === "herbergi") room(c, s);
  if (s.scene === "ok" && s.set !== "jadar") {
    if (st.ice < 0.1) { if (s.row === 1) hikers(c); else { ring(c); kids(c); } }
    if (st.arrows > 0) arrows(c);
  }
  if (s.set === "jadar") edge(c);
  return out;
};
