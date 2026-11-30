// Kafli 6's people and effects per shot, as card placements (shared/cast/cards.ts). Hellisheiði: the plant's steam
// (soft columns from the fan stacks and silencers, and a few of the shared plumes of inked billows over them), the production
// huts' wisps, the greyish gas cloud drifting to the borehole and sinking into it (row 1); the scientists in hard hats
// and high-visibility vests (shared cards, toon's opt-in hardhat and vest): at the wellhead in the snow, one on the
// valve wheel and one with a tablet (2), nervous at the control box while its red lamp glows (6), well back while the
// crane hauls (7), one breaking a flake off the crust with her gloved hand (9), in a ring round the pump (30), cheering,
// a high five, a pat on the pump (31). Kári's kitchen: Kári with his beard and a thought bubble of a borehole (12), the
// two of them as the bags fall (13), Kári lifting the glass of ice (14), Sóley with the stone (18) and the tipped box
// (21), Kári with the open soda bottle fizzing (25).
import * as THREE from "three";
import { drawKari, drawSoley, SEEDS } from "../../shared/cast/recurring";
import { Stage, CamInfo, card, blob, lidAt, hh, q, handOn, facingTo, fromCard, facePts } from "../../shared/cast/cards";
import { bodyFront, SKINS, type Expr, type Outfit, type Pen } from "../../shared/look/toon";
import { fxGlow, fxSoda, fxBubble, fxSparkle } from "../../shared/look/fx";
import { fxSteamCol, fxSteamWisp, plume } from "../../shared/look/fx-world";
import { fxGas, fxFlake, fxThought, beardOn, gloveOn, glassIce, bottleMouth } from "./fx";
import { ShotDef, stateAt, FACES, FPS, PLANT, PIPES, BORHOLA, MAELIHOLA, BOX, ELDHUS_AT, pumpAt, heathH, KITCHEN, type V3 } from "./story";
import { PROPS_AT } from "./props";

type St = ReturnType<typeof stateAt>;
/** kpx: full-frame screen px per metre at 1 m from the lens (1920 / 2 tan(fov / 2)), for the shared plume's ink */
type Ctx = { cam: CamInfo; up: THREE.Vector3; t: number; f: number; out: Stage; contact: [number, number, number]; st: St; kpx: number };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const KID_SCALE = 0.95;
const T3 = (a: number, b: number, c: number): [number, number, number] => [a, b, c];

// ---------------- Hellisheiði: the steam, the gas ----------------
/** the plant's steam: a soft column from each stack's mouth, and above them a few plumes of inked billows (the shared
 *  plume: puffs rising from the source, growing, spreading and leaning downwind, each fading out before it rises again,
 *  drawn back to front so a plume reads as one cloud): two over the row of fan stacks, each its own rate and size, and
 *  one over the silencers */
const steam = (c: Ctx) => {
  PLANT.stacks.forEach((s, k) => {
    const sc = k >= PLANT.stacks.length - 2 ? 0.75 : 1;
    c.out.fx.push({ key: `col${k % 4}`, cw: 128, ch: 320, draw: (p) => fxSteamCol(p, k % 4), x: s[0], y: s[1] + 15 * sc, z: s[2], w: 15 * sc, h: 34 * sc, mode: "soft", opacity: 0.9, upright: true });
  });
  const fans = PLANT.stacks.slice(0, PLANT.stacks.length - 2), sil = PLANT.stacks.slice(PLANT.stacks.length - 2);
  const mid = (ps: V3[]): V3 => [ps.reduce((a, p) => a + p[0], 0) / ps.length, Math.max(...ps.map((p) => p[1])), ps.reduce((a, p) => a + p[2], 0) / ps.length];
  const groups: { at: V3; n: number; H: number; size: number; rate: number; seed: number }[] = [
    { at: mid(fans.slice(0, 4)), n: 18, H: 240, size: 64, rate: 0.03, seed: 61 },
    { at: mid(fans.slice(4)), n: 16, H: 210, size: 56, rate: 0.034, seed: 67 },
    { at: mid(sil), n: 10, H: 130, size: 30, rate: 0.042, seed: 79 },
  ];
  for (const g of groups) plume(c, g.at[0], g.at[1] + 8, g.at[2], g.n, g.H, g.size, 1, T3(0.97, 0.97, 1.0), T3(1.02, 1.02, 1.04), g.seed, g.rate, { soft: 0.97, spread: 0.75, lean: 1.0 });
  // the production wells' huts: a wisp from each one's short stack
  for (const [i, P] of PIPES.entries()) {
    const [x, z] = P.pts[0], y = heathH(x, z);
    for (let j = 0; j < 2; j++) c.out.fx.push({ key: `hwisp${(i + j) % 3}`, cw: 128, ch: 320, draw: (p) => fxSteamWisp(p, (i + j) % 3), x: x + 2 + 2 * j, y: y + 14, z, w: 7, h: 18, mode: "soft", opacity: 0.85, upright: true });
  }
};
/** the greyish gas cloud drifting in to the injection well and sinking into it (gas 0..1) */
const gasCloud = (c: Ctx) => {
  const k = c.st.gas, from: V3 = add(BORHOLA, [26, 17, 8]), to: V3 = add(BORHOLA, [0, 2.3, 0]), e = k * k * (3 - 2 * k);
  const at: V3 = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, from[2] + (to[2] - from[2]) * e], w = 1.2 + 9 * (1 - e);
  c.out.fx.push({ key: "gas0", cw: 256, ch: 224, draw: (p) => fxGas(p, 0), x: at[0], y: at[1], z: at[2], w, h: w * 0.875, mode: "soft", opacity: 0.92 });
  for (let i = 1; i <= 3; i++) { // its tail funnelling down into the wellhead
    const u = i / 4, p: V3 = [at[0] + (to[0] - at[0]) * u, at[1] + (to[1] - at[1]) * u, at[2] + (to[2] - at[2]) * u], ww = w * (1 - 0.7 * u);
    c.out.fx.push({ key: `gas${i}`, cw: 256, ch: 224, draw: (pp) => fxGas(pp, i), x: p[0], y: p[1], z: p[2], w: ww, h: ww * 0.8, mode: "soft", opacity: 0.8 - 0.15 * i });
  }
};

// ---------------- Hellisheiði: the scientists ----------------
/** the scientists: work clothes under hard hats (white, yellow, orange) and high-visibility vests (yellow, orange) */
const SCI: Outfit[] = [
  { jacket: "#2f3a52", vest: ["#d8f03a", "#e6e9ee"], hat: "hardhat", cap: "#f2f2ee", pants: "#3a3f4a", boots: "#2b2a30", moustache: "#4a3020", noButtons: true, skin: SKINS[1], build: "stout" },
  { jacket: "#b8443a", vest: ["#ff8a2a", "#e6e9ee"], hat: "hardhat", cap: "#e9b949", braids: "#6e4328", pants: "#2f3a4a", boots: "#2b2a30", noButtons: true, skin: SKINS[0] },
  { jacket: "#4a4f5e", vest: ["#d8f03a", "#e6e9ee"], hat: "hardhat", cap: "#f2f2ee", glasses: "#3a3440", pants: "#3a3f4a", boots: "#3a3030", noButtons: true, skin: SKINS[2] },
  { jacket: "#2f6a7a", vest: ["#ff8a2a", "#e6e9ee"], hat: "hardhat", cap: "#e8743a", pants: "#3a3f4a", boots: "#2b2a30", noButtons: true, skin: SKINS[3] },
];
type Reach = { side: -1 | 1; to: [number, number] };
type SciOpts = { look?: V3; reach?: Reach[]; tablet?: "graph" | "drop"; glove?: boolean };
/** a tablet's screen: a rising line (2012's readings) or a line that drops into the red (6) */
const screenOf = (kind: "graph" | "drop") => (p: Pen, [x0, y0, x1, y1]: [number, number, number, number]) => {
  p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], "#eaf2f6", 0);
  const w = x1 - x0, h = y1 - y0, pts: [number, number][] = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8, v = kind === "graph" ? 0.25 + 0.5 * t : t < 0.6 ? 0.7 : 0.7 - 1.3 * (t - 0.6); pts.push([x0 + w * (0.08 + 0.84 * t), y1 - h * (0.12 + 0.76 * v)]); }
  p.stroke(pts, Math.max(1.5, w * 0.05), kind === "graph" ? "#3f9a4f" : "#d9453c");
};
/** scientist i standing at `at`, looking toward `look`, with its expression and its hands */
const sci = (c: Ctx, i: number, at: V3, expr: Expr, o: SciOpts = {}) => {
  const fac = facingTo(c.cam, at, o.look ?? MAELIHOLA), lid = lidAt(c.f, 200 + i), reach = o.reach ?? [];
  c.out.places.push(card(c.cam, `sci${i}`, { expr, fac, lid, reach, tab: o.tablet ?? "", g: !!o.glove }, (pp, light) => {
    bodyFront(pp, SCI[i], { mode: "stand", expr, seed: 300 + i * 11, light, facing: fac, look: fac, lookY: 0.3, blink: lid, ...(reach.length ? { reach } : {}), ...(o.tablet ? { prop: "tablet", screen: screenOf(o.tablet) } : {}) });
    if (o.glove) for (const r of reach) gloveOn(pp, r.to[0], r.to[1], 2.36, "#e9b949");
  }, at[0], at[1], at[2], 1));
  blob(c.out, at[0], at[1], at[2], c.contact, 1);
};
const Mw = (dx: number, dz: number): V3 => [MAELIHOLA[0] + dx, MAELIHOLA[1], MAELIHOLA[2] + dz];
const Bw = (dx: number, dz: number): V3 => [BORHOLA[0] + dx, BORHOLA[1], BORHOLA[2] + dz];
/** a hand on a world point, for an adult card at `at` */
const hand = (c: Ctx, at: V3, P: V3): Reach => handOn(c.cam, at, 1, P);

const hellisheidi = (c: Ctx, s: ShotDef) => {
  steam(c);
  if (s.row === 1 && s.set === "heidi") gasCloud(c);
  const fc = FACES(s.row!), e = fc.sci;
  if (!e) return;
  const pump = pumpAt(c.st.haul), pmid: V3 = [MAELIHOLA[0], (pump.top + pump.bottom) / 2, MAELIHOLA[2]];
  if (s.set === "borhola") {
    // 2012: one turns the master valve's red wheel, one reads the tablet, one checks the gauge on the cap
    const a0 = Bw(-0.62, 0.78), a1 = Bw(0.92, 0.66), a2 = Bw(0.25, -1.45);
    sci(c, 0, a0, e, { look: BORHOLA, reach: [hand(c, a0, add(BORHOLA, [0, 0.86, 0.46]))] });
    sci(c, 1, a1, e, { look: BORHOLA, tablet: "graph" });
    sci(c, 2, a2, e, { look: add(BORHOLA, [0, 2.1, 0.3]) });
    return;
  }
  if (s.row === 6) {
    // the control box: she reads the falling line on her tablet, he stares at the gauge, hands at his mouth
    const a0 = add(BOX.at, [0.95, 0, 0.78]), a1 = add(BOX.at, [-0.78, 0, 0.6]);
    sci(c, 1, a1, e, { look: BOX.at, tablet: "drop" });
    sci(c, 0, a0, e, { look: BOX.at, reach: [hand(c, a0, add(a0, [-0.05, 1.32, 0])), hand(c, a0, add(a0, [0.07, 1.3, 0]))] });
    if (c.st.alarm > 0) { const l = add(BOX.at, [0.18, BOX.h + 0.47, 0.02]); c.out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: l[0], y: l[1], z: l[2], w: 0.55, h: 0.55, mode: "add", tint: [2.4, 0.35, 0.2], opacity: 0.95 }); }
    return;
  }
  if (s.row === 7) { // well back from the well while the crane hauls
    [Mw(-7.2, 3.8), Mw(-4.8, 5.0), Mw(-3.9, 2.7)].forEach((a, i) => sci(c, [0, 1, 2][i], a, e, { look: MAELIHOLA }));
    return;
  }
  if (s.row === 9) {
    // she breaks a flake off the crust with her gloved hand; he gapes behind; the crust glints in the light
    const a1 = Mw(-0.78, 0.5), on = add(MAELIHOLA, [-0.14, pump.bottom - MAELIHOLA[1] + 0.42, 0.08]);
    sci(c, 1, a1, e, { look: pmid, reach: [hand(c, a1, on)], glove: true });
    sci(c, 0, Mw(1.05, -0.85), e, { look: pmid });
    const fl = add(on, [-0.05, -0.02, 0.18]);
    c.out.fx.push({ key: "flake", cw: 128, ch: 128, draw: fxFlake, x: fl[0], y: fl[1], z: fl[2], w: 0.11, h: 0.11, mode: "cut" });
    for (let i = 0; i < 4; i++) { const tw = 0.5 + 0.5 * Math.sin(c.t * 6 + i * 2.1), g: V3 = add(pmid, [0.1 * Math.cos(i * 2.4), 0.6 * (hh(i, 31) - 0.5), 0.16]); c.out.fx.push({ key: "sparkle", cw: 128, ch: 128, draw: fxSparkle, x: g[0], y: g[1], z: g[2], w: 0.05 + 0.06 * tw, h: 0.05 + 0.06 * tw, mode: "cut" }); }
    return;
  }
  if (s.row === 30) { // in a ring round the stone-crusted pump
    [Mw(-1.45, 0.65), Mw(1.35, 0.85), Mw(-0.85, -1.35), Mw(0.95, -1.25)].forEach((a, i) => sci(c, i, a, e, { look: pmid }));
    return;
  }
  if (s.row === 31) { // they cheer: one pats the pump, two high-five behind it, one throws both arms up
    const a0 = Mw(-0.72, 0.55), a2 = Mw(-0.42, -1.25), a3 = Mw(0.42, -1.15), a1 = Mw(1.45, 0.75), five = add(MAELIHOLA, [0, 2.0, -1.2]);
    sci(c, 0, a0, e, { look: pmid, reach: [hand(c, a0, add(MAELIHOLA, [-0.13, pump.bottom - MAELIHOLA[1] + 0.35, 0.05]))], glove: true });
    sci(c, 2, a2, e, { look: a3, reach: [hand(c, a2, five)] });
    sci(c, 3, a3, e, { look: a2, reach: [hand(c, a3, five)] });
    sci(c, 1, a1, e, { look: pmid, reach: [hand(c, a1, add(a1, [-0.38, 1.98, 0])), hand(c, a1, add(a1, [0.38, 1.98, 0]))] });
    const f5 = add(five, [0, 0.05, 0.1]), tw = 0.5 + 0.5 * Math.sin(c.t * 9);
    c.out.fx.push({ key: "sparkle", cw: 128, ch: 128, draw: fxSparkle, x: f5[0], y: f5[1], z: f5[2], w: 0.14 + 0.06 * tw, h: 0.14 + 0.06 * tw, mode: "cut" });
  }
};

// ---------------- Kári's kitchen ----------------
const E = (p: V3) => add(ELDHUS_AT, p);
/** where the kids stand per row (the set's frame): behind the table, facing the lens across it */
const SPOT: Record<number, { soley?: V3; kari?: V3 }> = {
  12: { kari: [0.86, 0, 0.22] }, 13: { soley: KITCHEN.soley, kari: KITCHEN.kari }, 14: { kari: [0.98, 0, 0.22] },
  18: { soley: [1.02, 0, 0.24] }, 21: { soley: [0.84, 0, 0.24] }, 25: { kari: [0.98, 0, 0.22] },
};
const kitchen = (c: Ctx, s: ShotDef) => {
  const fc = FACES(s.row!), spot = SPOT[s.row!] ?? {};
  if (s.row === 16) { // the melting ice catches the light: a glint or two
    for (let i = 0; i < 2; i++) { const tw = 0.5 + 0.5 * Math.sin(c.t * 5 + i * 2.6), g = E(add(PROPS_AT.saucer, [0.012 - 0.022 * i, 0.03 + 0.012 * i, 0.03])); c.out.fx.push({ key: "sparkle", cw: 128, ch: 128, draw: fxSparkle, x: g[0], y: g[1], z: g[2], w: 0.012 + 0.01 * tw, h: 0.012 + 0.01 * tw, mode: "cut" }); }
  }
  const kids: { who: "kari" | "soley"; at: V3; e: Expr }[] = [];
  if (fc.soley && spot.soley) kids.push({ who: "soley", at: E(spot.soley), e: fc.soley });
  if (fc.kari && spot.kari) kids.push({ who: "kari", at: E(spot.kari), e: fc.kari });
  for (const k of kids) {
    const seed = k.who === "kari" ? SEEDS.kari : SEEDS.soley, other = kids.find((x) => x !== k);
    const look = other ? other.at : fc.stone ? E(PROPS_AT.stone) : fc.tip ? E(PROPS_AT.box) : E([0.78, 0.9, 1.6]);
    const fac = facingTo(c.cam, k.at, look), P = facePts(seed, fac), HH = P.chin - P.crown, lid = lidAt(c.f, k.who === "kari" ? 34 : 21);
    let reach: Reach[] = [], prop: ["bottle", number] | undefined;
    if (k.who === "kari" && fc.glass) reach = [{ side: 1, to: [q(P.mouth[0] + 1.05 * P.a, 1), q(P.chin - 0.05 * HH, 1)] }];
    if (k.who === "kari" && fc.bottle) { reach = [{ side: 1, to: [q(300 + 0.95 * P.a, 1), q(P.chin + 0.22 * HH, 1)] }]; prop = ["bottle", 2]; }
    if (k.who === "soley" && fc.stone) reach = [handOn(c.cam, k.at, KID_SCALE, E(add(PROPS_AT.stone, [-0.02, 0.06, 0])))];
    if (k.who === "soley" && fc.tip) reach = [handOn(c.cam, k.at, KID_SCALE, E(add(PROPS_AT.box, [0.11, 0.2, 0])))];
    const draw = k.who === "kari" ? drawKari : drawSoley;
    c.out.places.push(card(c.cam, k.who, { e: k.e, l: lid, r: reach, fac, b: !!fc.beard, g: !!fc.glass, p: prop ?? 0 }, (pen, light) => {
      draw(pen, k.e, { facing: fac, look: fac, lookY: 0.5, blink: lid, light, ...(reach.length ? { reach } : {}), ...(prop ? { prop } : {}) });
      if (k.who === "kari" && fc.beard) beardOn(pen, P);
      if (k.who === "kari" && fc.glass) glassIce(pen, reach[0].to[0], reach[0].to[1], P.u);
    }, k.at[0], k.at[1], k.at[2], KID_SCALE));
    blob(c.out, k.at[0], k.at[1], k.at[2], c.contact, KID_SCALE);
    if (k.who === "kari" && fc.beard) { // the thought bubble: a thousand years waiting at a borehole
      const tb = fromCard(c.cam, k.at, KID_SCALE, [300 - 1.6 * P.a, P.crown - 0.55 * HH], 0.1);
      c.out.fx.push({ key: "thought", cw: 512, ch: 512, draw: fxThought, x: tb[0], y: tb[1], z: tb[2], w: 0.62, h: 0.62, mode: "cut" });
    }
    if (k.who === "kari" && prop) { // the soda fizzing up out of the bottle's mouth, bubbles round it
      const [mx, my] = bottleMouth(reach[0].to[0], reach[0].to[1], P.u), m = fromCard(c.cam, k.at, KID_SCALE, [mx, my], 0.08), ph = q((c.t * 1.6) % 1, 8), h = 0.3;
      c.out.fx.push({ key: `soda${ph}`, cw: 300, ch: 640, draw: (pp) => fxSoda(pp, ph), x: m[0], y: m[1] + h / 2 - 0.01, z: m[2], w: h * 0.47, h, mode: "cut" });
      for (let i = 0; i < 6; i++) { const u = (c.t * 0.7 + hh(i, 41)) % 1, sz = 0.025 + 0.02 * hh(i, 42); c.out.fx.push({ key: "bubble", cw: 128, ch: 128, draw: fxBubble, x: m[0] + (hh(i, 43) - 0.5) * 0.22, y: m[1] + 0.05 + 0.3 * u, z: m[2] + 0.02, w: sz, h: sz, mode: "cut" }); }
    }
  }
};

/** everything on stage for shot s at frame f */
export const stage = (s: ShotDef, id: number, f: number, cam: CamInfo, up: THREE.Vector3, contact: [number, number, number], fov: number): Stage => {
  const out: Stage = { places: [], fx: [] }, st = stateAt(id, f), kpx = 1920 / (2 * Math.tan((fov * Math.PI) / 360)), c: Ctx = { cam, up, t: f / FPS, f, out, contact, st, kpx };
  if (s.scene === "hellisheidi" && s.set !== "sneid") hellisheidi(c, s);
  else if (s.scene === "eldhus") kitchen(c, s);
  return out;
};
