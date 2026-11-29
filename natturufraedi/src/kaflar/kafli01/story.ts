// Timeline of Kafli 1 (Heimaey 1973): the Skotlisti (handrit/kafli-01.md) as shots timed to the narration's word
// onsets (words.json), story beats, white flashes and the camera grammar of the Geysir short: hard cuts on the word,
// smootherstep glides of 18-40 f, every hold creeps in, 7-frame sign-flipping kicks on impacts, 4-5 deg rolls on drama,
// lens blur on close-ups only. Nothing here is typed in as a frame number: build(words) derives every boundary, beat and
// camera key from a word (frameOf(wordAt(words, word, nth)) - lead), so a re-timed narration re-times the film.
// 3D shots render the Heimaey world; "bord" shots are flat explainer boards (Overlays.tsx) with no 3D layer.
// The world's contract (geography, eruption, boats, ShotDef, stateOf) lives in geo.ts and is re-exported from here.
import words from "./words.json";
import PIPELINE from "../../../pipeline.json";
import { frameOf, wordAt, type Word } from "../../shared/timing";
import {
  FPS, V3, clamp01, LAND_Y, ELDFELL, STOFA, FISSURE, lavaFront, lavaLobe, flankAt, hoseCrew,
  boatsAt, ShotDef, stateOf, WIN, WIN_AMMA, HOLD_LAMP, HOLD_AMMA, PHOTO, SOLEY_SPOT, KARI_SPOT, AMMA_SOFA, MOLE_W, MOLE_CREST, onMole,
} from "./geo";
export * from "./geo";

/** cuts and beats land this many frames before their word (the captions' lead) */
export const CUT = 2;
/** frames the picture holds after the last word ends (pipeline.json, shared with voice.py and handrit_check.py) */
export const TAIL = PIPELINE.tail;

// ---------------- camera grammar (as the Geysir short's story.ts) ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixc = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixc(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (subject grows ~rate per frame; punch raises it for n frames with 8 f soft edges) */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const at = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
/** a point in the west flank's frame for front distance D: u along the lobe axis (toward the harbour) from flankAt(D, k),
 *  v out from the wall's foot toward the town, y absolute */
const flankPt = (D: number, k: number) => { const fl = flankAt(D, k); return (u: number, v: number, y: number): V3 => [fl.x + fl.ax * u + fl.ox * v, y, fl.z + fl.az * u + fl.oz * v]; };
/** the lava's axis (unit, xz) from Eldfell toward the harbour mouth */
const AX = (() => { const { ax, az } = lavaLobe(200); return [ax, az] as const; })();
const tipAt = (D: number): V3 => { const t = lavaLobe(D).tip; return [t[0], LAND_Y, t[1]]; };

// ---------------- the timeline ----------------
type Anchor = { word: string; nth: number; lead: number };
export type Beat = Anchor & { f: number };
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
type Row = Omit<ShotDef, "id" | "a" | "b"> & { at?: [string, number] };
export type Timeline = {
  SHOTS: ShotDef[]; TOTAL: number; XFADE: Record<number, number>; FLASHES: number[]; BEATS: Record<string, Beat>;
  CAMS: Record<number, Key[]>; DOF: Dof[]; KICKS: [number, number][];
};

/** the whole timeline from a word list (seconds): shots, beats, flashes, cameras, lens, kicks */
export function build(W: Word[]): Timeline {
  const A = (word: string, nth = 0, lead = CUT) => frameOf(wordAt(W, word, nth)) - lead;
  const beat = (word: string, nth = 0, lead = CUT): Beat => ({ word, nth, lead, f: A(word, nth, lead) });
  const BEATS: Record<string, Beat> = {
    tear: beat("rifnar"), photo: beat("tólf"), alive: beat("ára"), dread: beat("dauðhrædd"), bumm: beat("brunaslöngur"),
    war: beat("stríð"), mime: beat("slökktuð"), kariShock: beat("ekki", 1),
    thousand: beat("þúsund"), six: beat("sex"), front0: beat("storknar", 1), front1: beat("stöðvar"),
    gap: beat("munar"), cheer: beat("bjargast"), grow: beat("stækkar"), grown: beat("fótboltavelli"),
    still: beat("enn"), hug: beat("stríðið"),
  };
  const B = (k: string) => BEATS[k].f;
  const lastEnd = Math.round(W[W.length - 1].end * FPS);
  const TOTAL = lastEnd + TAIL;

  // ---- the Skotlisti, row by row (row 5 takes two shots: the street, then Amma at her window) ----
  const D1 = lavaFront(0.975), Dstop = lavaFront(1);
  const ROWS: Row[] = [
    { row: 1, scene: "slongur", light: "golden", lava: [0.97, 0.975], cool: 0.1, ash: 1, cone: 1, fissureAt: B("tear"), sunAz: 160, sunEl: 16 },
    { row: 2, at: ["vopnin", 0], scene: "slongur", light: "golden", lava: [0.98, 0.98], cool: 0.1, ash: 1, cone: 1, fissureAt: B("tear"), sunAz: -150, sunEl: 16 },
    { row: 3, at: ["heimaey", 0], scene: "nott", light: "night", windows: 0.55, sunAz: -100, sunEl: 26 }, // moonlight from the left: Helgafell gets a lit and a shaded flank, the house fronts keep their colour
    { row: 4, at: ["amma", 0], scene: "stofa", light: "day", sunAz: 120, sunEl: 40 },
    { row: 5, at: ["um", 0], scene: "nott", light: "eruption", fissureAt: B("tear"), ash: 0, cone: 0, windows: 0.55 },
    { row: 5, at: ["rétt", 0], scene: "nott", light: "eruption", set: "window", keyFrom: at(WIN, [420, 90, -40]) },
    { row: 6, at: ["nær", 0], scene: "hofn", light: "eruption", fissureAt: B("tear"), ash: 0.6, cone: 0, keyFrom: [FISSURE.x, LAND_Y + 60, FISSURE.z0 + 20] },
    { row: 7, at: ["amma", 1], scene: "hofn", light: "eruption", set: "hold", keyFrom: HOLD_LAMP },
    { row: 8, at: ["en", 0], scene: "hraun", light: "night", fissureAt: B("tear"), lava: [0.7, 0.78], ash: 1, cone: 1, sunAz: -140, sunEl: 34 },
    { row: 9, at: ["engin", 0], scene: "bord", light: "day" },
    { row: 10, at: ["bíddu", 0], scene: "stofa", light: "day", sunAz: 120, sunEl: 40 },
    { row: 11, at: ["málið", 0], scene: "bord", light: "day" },
    { row: 12, at: ["það", 0], scene: "bord", light: "day" },
    { row: 13, at: ["um", 1], scene: "bord", light: "day" },
    { row: 14, at: ["jafnhratt", 0], scene: "bord", light: "day" },
    { row: 15, at: ["upp", 0], scene: "bord", light: "day" },
    { row: 16, at: ["hún", 0], scene: "bord", light: "day" },
    { row: 17, at: ["af", 1], scene: "stofa", light: "day", sunAz: 120, sunEl: 40 },
    { row: 18, at: ["hraun", 0], scene: "stofa", light: "day", sunAz: 120, sunEl: 40 },
    { row: 19, at: ["það", 1], scene: "hraun", light: "night", fissureAt: B("tear"), lava: [0.9, 0.91], ash: 1, cone: 1, sunAz: -120, sunEl: 30, wallGlow: 0.16 },
    { row: 20, at: ["hvað", 0], scene: "bord", light: "day" },
    { row: 21, at: ["það", 3], scene: "bord", light: "day" },
    { row: 22, at: ["þannig", 0], scene: "slongur", light: "golden", boats: "pump", lava: [0.985, 0.99], cool: 0.2, ash: 1, cone: 1, fissureAt: B("tear"), sunAz: 150, sunEl: 16 },
    { row: 23, at: ["sex", 0], scene: "slongur", light: "golden", lava: [0.995, 1], cool: 0.25, ash: 1, cone: 1, fissureAt: B("tear"), sunAz: 280, sunEl: 14 },
    { row: 24, at: ["fremsta", 0], scene: "hraun", light: "golden", lava: [1, 1], ash: 1, cone: 1, fissureAt: B("tear"), frontCool: [B("front0"), B("front1")], sunAz: 150, sunEl: 12 },
    { row: 25, at: ["það", 4], scene: "hraun", light: "golden", lava: [1, 1], cool: 0.35, ash: 0.3, cone: 1, gap: B("gap"), sunAz: 130, sunEl: 22, wallGlow: 0.35, clear: 2 },
    { row: 26, at: ["en", 2], scene: "hofn", light: "golden", boats: "home", lava: [1, 1], cool: 0.9, ash: 0.3, cone: 1, frontCool: [B("front0"), B("front1")], sunAz: 170, sunEl: 9 },
    { row: 27, at: ["eyjan", 0], scene: "idag", light: "day", outline: [B("grow"), B("grown")], sunAz: 110, sunEl: 40, clear: 2.4 },
    { row: 28, at: ["og", 6], scene: "stofa", light: "day", sunAz: 120, sunEl: 40 },
    { row: 29, at: ["hraunið", 3], scene: "idag", light: "day", storm: 1, sunAz: 60, sunEl: 25 },
    { row: 30, at: ["við", 2], scene: "stofa", light: "day", sunAz: 120, sunEl: 40 },
    { row: 31, at: ["og", 7], scene: "idag", light: "day", sunAz: 100, sunEl: 32, clear: 2.6 },
  ];
  const SHOTS: ShotDef[] = ROWS.map(({ at: an, ...r }, i) => {
    const a = an ? A(an[0], an[1]) : 0;
    return { ...r, id: i + 1, a, b: 0, ...(an ? { anchor: { word: an[0], nth: an[1], lead: CUT } } : {}) };
  });
  SHOTS.forEach((s, i) => (s.b = i < SHOTS.length - 1 ? SHOTS[i + 1].a : TOTAL));
  const id = (row: number, k = 0) => SHOTS.filter((s) => s.row === row)[k].id;
  const sh = (row: number, k = 0) => SHOTS[id(row, k) - 1];

  /** crossfades (frames) at place / time changes: into the memory, from 1973's aftermath to today */
  const XFADE: Record<number, number> = { [id(5)]: 10, [id(26)]: 8, [id(27)]: 10 };
  /** white flashes: the hook's payoff and the ground tearing open */
  const FLASHES = [B("bumm"), B("tear")];
  /** impact kicks (frame, gain) */
  const KICKS: [number, number][] = [[B("bumm"), 1.2], [B("tear"), 1.8], [B("thousand"), 0.6], [B("six"), 0.8], [B("cheer"), 0.5]];

  // ---- cameras ----
  const s1 = sh(1), s2 = sh(2), s3 = sh(3), s4 = sh(4), s5 = sh(5), s5b = sh(5, 1), s6 = sh(6), s7 = sh(7), s8 = sh(8);
  const s10 = sh(10), s17 = sh(17), s18 = sh(18), s19 = sh(19), s22 = sh(22), s23 = sh(23), s24 = sh(24), s25 = sh(25);
  const s26 = sh(26), s27 = sh(27), s28 = sh(28), s29 = sh(29), s30 = sh(30), s31 = sh(31);
  // 1: the hook, wide: tiny men with hoses before a huge glowing wall, Eldfell erupting behind it
  // low on the town side, the six men in the lower-middle, the wall rising into the top third, Eldfell's crater on top
  const P1 = flankPt(D1, 0.56);
  const C1 = (f: number) => zoom(P1(13, 25, LAND_Y + 1.3), P1(-30, -9, LAND_Y + 6), 44, pushK(f, s1.a, 0.0012, 0.004, 30));
  const C1b = (f: number) => zoom(P1(13, 25, LAND_Y + 1.3), P1(-30, -9, LAND_Y + 6.5), 44, pushK(f, B("war") - 20, 0.0012) * 0.92, { roll: -0.035 });
  // 2: close on the nozzle: the nearest hose man grins, his jet slams into the wall and boils off
  // behind his shoulder, down the line of his jet: him big on the left, the jet arcing into the wall, steam
  // over his shoulder: the nozzle and his fists in the lower third, the jet running into the wall mid-frame
  const man = hoseCrew(stateOf(s2, s2.a).D!)[0], jl = Math.hypot(man.hit[0] - man.x, man.hit[2] - man.z), jx = (man.hit[0] - man.x) / jl, jz = (man.hit[2] - man.z) / jl;
  const C2 = (f: number) => zoom([man.x - jx * 3.4 + jz * 0.6, LAND_Y + 2.3, man.z - jz * 3.4 - jx * 0.6], [man.hit[0], LAND_Y - 0.5, man.hit[2]], 54, pushK(f, s2.a, 0.001), { roll: 0.03 });
  const C2b = rolled(C2, -0.075);
  // 3: the sleeping town under Helgafell, from over the harbour
  const C3 = (f: number) => zoom([70, 18, -118], [135, 26, 300], 40, pushK(f, s3.a, 0.0014));
  // 4: Amma with her photo, the kids either side; then close on the photo, which comes alive
  const C4 = (f: number) => dolly(at(STOFA, [0, 1.0, 5.05]), at(STOFA, [0, 0.98, 0.6]), pushK(f, s4.a, 0.003), { fov: 40 });
  const C4b = (f: number) => dolly(at(PHOTO, [0.02, 0.13, 0.98]), at(PHOTO, [0, 0.1, 0]), pushK(f, B("photo"), 0.003), { fov: 38, roll: 0.02 });
  // 5: down the dark street to the east; the ground tears at its end; then young Amma at her window, lit by the fire
  const C5 = (f: number) => zoom([22, LAND_Y + 2.0, 50.4], [420, LAND_Y + 34, 52], 46, pushK(f, s5.a, 0.0018));
  // on the tear the lens pushes in (fov ~30) so the fire curtain fills the upper part of the frame over the street
  const C5t = (f: number) => zoom([22, LAND_Y + 2.0, 50.4], [420, LAND_Y + 36, 52], 30, pushK(f, B("tear"), 0.004), { roll: 0.075 });
  // pulled back and centred on the window, so its frame reads and the swung-out casement (with the fire in its glass) is in
  const C5b = (f: number) => dolly(at(WIN_AMMA, [3.7, -0.22, 0.1]), at(WIN_AMMA, [0, -0.1, -0.12]), pushK(f, s5b.a, 0.004, 0.01, 20), { fov: 40, roll: -0.07 });
  // 6: crowded boats leave the harbour, the fire curtain behind (the Task 6 framing, a touch wider first)
  const boatCam = (f: number, back: number, fov: number, rate: number) => {
    const b = boatsAt("hofn", (s6.a + 10) / FPS)[3], cs = Math.cos(b.yaw), sn = Math.sin(b.yaw);
    const cx = b.x + 3.6 * cs, cz = b.z - 3.6 * sn, dx = FISSURE.x - cx, dz = ELDFELL[2] + 120 - cz, l = Math.hypot(dx, dz);
    return zoom([cx - (dx / l) * back, 4.55 + back * 0.05, cz - (dz / l) * back], [cx + (dx / l) * 30, 1.5, cz + (dz / l) * 30], fov, pushK(f, s6.a, rate), { roll: -0.02 });
  };
  const C6 = (f: number) => boatCam(f, 15, 34, 0.0026);
  // 7: in the hold: Amma seasick in her blanket; the lens rocks with the boat
  const C7 = (f: number): Shot => {
    const t = (f - s7.a) / FPS, r = 0.055 * Math.sin(t * 1.9), bob = 0.05 * Math.sin(t * 1.9 + 0.8);
    const s = dolly(at(HOLD_AMMA, [0.45, 0.12 + bob, 2.45]), at(HOLD_AMMA, [0, -0.18 + bob * 0.5, 0]), pushK(f, s7.a, 0.0025, 0.008, 25), { fov: 42, roll: r });
    return s;
  };
  // 8: the lava front creeps toward the harbour mouth, boats small in front (the Task 6 framing)
  const C8 = (f: number) => zoom([228, 21, -212], [402, 10, -84], 38, pushK(f, s8.a, 0.0016));
  // 10: Sóley, head on one side: "Bíddu…"
  const C10 = (f: number) => dolly(at(SOLEY_SPOT, [0.32, 1.22, 2.7]), at(SOLEY_SPOT, [0.04, 1.08, 0]), pushK(f, s10.a, 0.0025), { fov: 38, roll: 0.035 });
  // 17: Kári sprays an imaginary hose; 18: Amma puts him right, he gapes
  const C17 = (f: number) => dolly(at(KARI_SPOT, [0.05, 0.95, 3.4]), at(KARI_SPOT, [0.32, 0.86, 0]), pushK(f, s17.a, 0.0022), { fov: 40 });
  const C18 = (f: number) => dolly(at(STOFA, [0.55, 1.05, 3.75]), at(STOFA, [0.32, 0.95, 1.05]), pushK(f, s18.a, 0.0022), { fov: 40, roll: -0.03 });
  // 19: close on the glowing front, bubbling
  const D19 = lavaFront(0.9), T19 = tipAt(D19);
  const C19 = (f: number) => zoom(at(T19, [AX[0] * 27 - AX[1] * 10, 6, AX[1] * 27 + AX[0] * 10]), at(T19, [-AX[0] * 6, 9, -AX[1] * 6]), 40, pushK(f, s19.a, 0.0022, 0.007, 30));
  // 22: the pump ship at the breakwater, men on the lava with hoses
  // beside the pump ship, a long lens up the front: the ship's hoses climb the face to the men near its crest
  const T22 = tipAt(Dstop), Q = (s0: number, w: number, y: number): V3 => [T22[0] + AX[0] * s0 - AX[1] * w, y, T22[2] + AX[1] * s0 + AX[0] * w];
  const C22 = (f: number) => zoom(Q(46, -24, 8), Q(-6, -9, 9), 30, pushK(f, s22.a, 0.0012)); // ship lower third, men middle third
  // 23: wide: dozens of hoses along the flank, a wall of steam. Reverse angle from up the flank toward the harbour
  // mouth (Eldfell behind the lens, sun from behind it): the line of jets and the merged steam wall fill the middle,
  // the west mole and its light sit in the top third
  const P23 = flankPt(Dstop, 0.55);
  const C23 = (f: number) => zoom(P23(-150, 50, LAND_Y + 50), P23(30, -8, LAND_Y + 3), 31, pushK(f, s23.a, 0.002, 0.007, 30), { roll: 0.075 });
  // 24: the front cools into a dark wall, the lava behind it still glowing (from the harbour mouth)
  // 10 m above the water, 70 m off the front: the dark cooled face fills the middle third, kvika bulging over its top
  const C24 = (f: number) => zoom(Q(70, 0, 10), Q(-20, 0, 12), 36, pushK(f, s24.a, 0.0015));
  // 25: aerial: the tongue all but closes the mouth; the 100 m gap is measured
  // the tip, the ruler and the mouth in the centre third; the town's ash roofs lower left; Heimaklettur above
  const C25 = (f: number) => zoom([90, 470, 400], [340, 0, -100], 48, pushK(f, s25.a, 0.001));
  // 26: dawn; a boat sails in through the narrow mouth, men cheer on the breakwater
  // low on the breakwater crest behind the cheering men, the boat coming in through the mouth beyond them
  const c26 = onMole(MOLE_W, 0.71, 0.6), m26 = onMole(MOLE_W, 1, 0);
  const C26 = (f: number) => zoom([c26[0], MOLE_CREST + 1.3, c26[1]], [m26[0] + 36, 8.5, m26[1] - 38], 46, pushK(f, s26.a, 0.0016));
  // 27: today, from the air: the new land outlined in yellow
  const C27 = (f: number) => zoom([760, 520, 220], [420, 0, -70], 40, pushK(f, s27.a, 0.0007));
  // 28: "Og þú?": the kids look down at the floor under them
  const C28 = (f: number) => dolly(at(STOFA, [0, 1.45, 5.9]), at(STOFA, [0, 0.8, 0.85]), pushK(f, s28.a, 0.0018), { fov: 42 });
  // 29: storm: waves break on today's lava wall, the harbour lies calm behind it
  // from over the open sea, across the tongue's wall: breakers below, its crest mid-frame, the calm harbour beyond
  const C29 = (f: number) => zoom([560, 58, -140], [330, -30, -100], 40, pushK(f, s29.a, 0.0014), { roll: -0.03 });
  // 30: Amma glows with pride, Sóley hugs her
  const C30 = (f: number) => dolly(at(AMMA_SOFA, [0.12, 0.82, 2.6]), at(AMMA_SOFA, [-0.24, 0.7, 0]), pushK(f, s30.a, 0.0028), { fov: 40 });
  // 31: Eldfell today, red-brown with green slopes, over the town and the harbour; ends on "lið"
  // (a touch north of the Task 7 framing, so more of the harbour is in)
  const C31 = (f: number) => zoom([-330, 112, 98], [300, 22, 40], 42, pushK(f, s31.a, 0.0016, 0.004, 40));

  const CAMS: Record<number, Key[]> = {
    [s1.id]: [{ f: s1.a, s: C1 }, { f: B("war") - 20, dur: 30, s: C1b }],
    [s2.id]: [{ f: s2.a, s: C2 }, { f: B("bumm"), dur: 18, s: C2b }],
    [s3.id]: [{ f: s3.a, s: C3 }],
    [s4.id]: [{ f: s4.a, s: C4 }, { f: B("photo"), cut: true, s: C4b }],
    [s5.id]: [{ f: s5.a, s: C5 }, { f: B("tear"), dur: 20, s: C5t }],
    [s5b.id]: [{ f: s5b.a, s: C5b }],
    [s6.id]: [{ f: s6.a, s: C6 }],
    [s7.id]: [{ f: s7.a, s: C7 }],
    [s8.id]: [{ f: s8.a, s: C8 }],
    [s10.id]: [{ f: s10.a, s: C10 }],
    [s17.id]: [{ f: s17.a, s: C17 }],
    [s18.id]: [{ f: s18.a, s: C18 }],
    [s19.id]: [{ f: s19.a, s: C19 }],
    [s22.id]: [{ f: s22.a, s: C22 }],
    [s23.id]: [{ f: s23.a, s: C23 }],
    [s24.id]: [{ f: s24.a, s: C24 }],
    [s25.id]: [{ f: s25.a, s: C25 }],
    [s26.id]: [{ f: s26.a, s: C26 }],
    [s27.id]: [{ f: s27.a, s: C27 }],
    [s28.id]: [{ f: s28.a, s: C28 }],
    [s29.id]: [{ f: s29.a, s: C29 }],
    [s30.id]: [{ f: s30.a, s: C30 }],
    [s31.id]: [{ f: s31.a, s: C31 }],
  };

  // ---- lens: blur on the close-ups only (cInf = circle of confusion at infinity, px) ----
  const head = (p: V3, y: number) => (): V3 => [p[0], p[1] + y, p[2]];
  const DOF: Dof[] = [
    { f: s1.a, cInf: 0 },
    { f: s2.a, cInf: 3, focus: () => [man.x, LAND_Y + 1.3, man.z] }, // a light blur: the man sharp, the cracked face still reads
    { f: s3.a, cInf: 0 },
    { f: s4.a, cInf: 9, focus: head(AMMA_SOFA, 0.7) },
    { f: B("photo"), cInf: 10, focus: () => PHOTO },
    { f: s5.a, cInf: 0 },
    { f: s5b.a, cInf: 10, focus: head(WIN_AMMA, 0) },
    { f: s6.a, cInf: 0 },
    { f: s7.a, cInf: 11, focus: head(HOLD_AMMA, 0.1) },
    { f: s8.a, cInf: 0 },
    { f: s10.a, cInf: 11, focus: head(SOLEY_SPOT, 1.2) },
    { f: sh(11).a, cInf: 0 },
    { f: s17.a, cInf: 9, focus: head(KARI_SPOT, 1.0) },
    { f: s18.a, cInf: 9, focus: () => at(STOFA, [0.32, 0.95, 1.05]) },
    { f: s19.a, cInf: 0 },
    { f: s28.a, cInf: 8, focus: () => at(STOFA, [0, 1.0, 0.85]) },
    { f: s29.a, cInf: 0 },
    { f: s30.a, cInf: 9, focus: head(AMMA_SOFA, 0.68) },
    { f: s31.a, cInf: 0 },
  ];
  return { SHOTS, TOTAL, XFADE, FLASHES, BEATS, CAMS, DOF, KICKS };
}

// ---------------- the film, from the recorded narration ----------------
export const TL = build(words as Word[]);
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord";
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** story state of shot `id` at frame f */
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);

/** impact kicks: image offset flips sign every frame and decays over 7 f */
export const kickAt = (f: number) => {
  let a = 0;
  for (const [f0, g] of TL.KICKS) {
    const n = f - f0;
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const keys = TL.CAMS[id];
  if (!keys?.length) throw new Error(`shot ${id} has no camera (board shots are flat)`);
  const c = run(keys, f), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const dofAt = (f: number) => {
  const D = TL.DOF;
  let i = 0; while (i + 1 < D.length && f >= D[i + 1].f) i++;
  const d = D[i], p = D[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
