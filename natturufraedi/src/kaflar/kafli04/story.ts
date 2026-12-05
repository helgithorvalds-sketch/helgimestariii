// Timeline of Kafli 4 (Orka: jarðhiti og vatnsafl): the Skotlisti (handrit/kafli-04.md) as shots timed to the
// narration's word onsets (words.json), the world's ramps on their words, the story beats and the cameras in the shared
// camera grammar (shared/camera.ts: hard cuts on the word, smootherstep glides, every hold creeps in, kicks on impacts),
// each 3D shot with its own lens key (the daylight pack: depth of field on every outdoor shot, the aerials over the
// flat town and the highland a tilt-shift and a low key; the rooms a soft focus on the face). Nothing here is typed in
// as a frame number: build(words) derives every boundary, beat, ramp and camera key from a word (shared/timeline.ts:
// frameOf(wordAt(words, word, nth)) - lead), so a re-timed narration re-times the film. 3D shots render today's
// bathroom and kitchen, Þvottalaugar and Reykjavík in 1930, the classroom, the long hill, the reservoir, the cut and
// the machine hall; "bord" shots are flat explainer boards (Overlays.tsx, boards/) with no 3D layer. The world's
// contract (geo.ts) is re-exported from here.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { at, cameras, dolly, pushK, zoom, type Key, type Shot } from "../../shared/camera";
import { anchors, lookups, shotsOf, type Beat, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import {
  ShotDef, stateOf, V3, BAD_AT, ELDHUS_AT, SKOLI_AT, BREKKA_AT, LON_AT, SNEID_AT, SALUR_AT, STREET, streetAt, landH, roadAt, ROAD_DIR, SHAFT,
  CHURCH_X, atLaugar, LAUGAR, SCHOOL, WOMEN,
} from "./geo";
export * from "./geo";
export { TAIL } from "../../shared/timeline";

type Row = Omit<ShotDef, "id" | "a" | "b"> & { at?: [string, number] };
export type Timeline = ChapterTimeline<ShotDef>;

/** a point in a set's frame in the world: the bathroom, the kitchen, the classroom, the reservoir, the cut, the hall */
const B = (p: V3) => at(BAD_AT, p), E = (p: V3) => at(ELDHUS_AT, p), K = (p: V3) => at(SKOLI_AT, p);
const Lo = (p: V3) => at(LON_AT, p), Sn = (p: V3) => at(SNEID_AT, p), Sa = (p: V3) => at(SALUR_AT, p);
/** where the bike is at ride s, and a point `f` m ahead of it, `r` m to its right (the uphill, west side) and `u` up */
export const onRoad = (s: number, f: number, r: number, u: number): V3 => {
  const p = roadAt(s), [dx, dz] = ROAD_DIR;
  return at(BREKKA_AT, [p[0] + dx * f - dz * r, p[1] + u, p[2] + dz * f + dx * r]);
};
/** 1930 Reykjavík on its land: a point h m above the ground (or the sea) at (x, z) */
const rvk = (x: number, z: number, h: number): V3 => [x, Math.max(0, landH(x, z)) + h, z];
/** the bathroom's window (its middle), the kitchen's (over the sink) */
const BAD_WIN = B([-1.4, 1.72, 0.6]), ELDHUS_WIN = E([0.05, 1.55, -1.6]);
/** the classroom's middle window, behind the kids (skoli.ts ROOM.x0, WINDOWS.z[1], between its sill and head) */
const SKOLI_WIN = K([-3.6, 1.95, 0.3]);

/** the key's azimuth (shared/look/rig.ts shotSun: degrees from the shot's mean heading) from the window's side (M9):
 *  toward the window from the shot's look point, kept 55-140 degrees off the heading so a face is never in full
 *  backlight nor lit flat from the lens */
export const windowAz = (cam: (f: number) => Shot, a: number, b: number, win: V3) => {
  let fx = 0, fz = 0, tx = 0, tz = 0;
  for (let f = a; f < b; f += 3) {
    const c = cam(f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1, wx = win[0] - c.look[0], wz = win[2] - c.look[2], m = Math.hypot(wx, wz) || 1;
    fx += x / n; fz += z / n; tx += wx / m; tz += wz / m;
  }
  const az = (Math.atan2(fx * tz - fz * tx, fx * tx + fz * tz) * 180) / Math.PI, mag = Math.min(140, Math.max(55, Math.abs(az)));
  return Math.round((az < 0 ? -1 : 1) * mag);
};

/** the whole timeline from a word list (seconds): shots, beats, ramps, cameras, lens, kicks */
export function build(W: Word[]): Timeline {
  const { A, beat, TOTAL } = anchors(W);
  const BEATS: Record<string, Beat> = {
    prump: beat("prump"), thrjatiu: beat("þrjátíu"), leitt: beat("leitt"), pipu: beat("pípu"), sjotiu: beat("sjötíu"), kolareykur: beat("kolareykur"),
    baenum: beat("bænum"), leitar: beat("leitar"), lengra: beat("lengra"), buinn: beat("búinn"), orkan: beat("orkan"), horfin: beat("horfin"), hjolir: beat("hjólir"), langa: beat("langa"),
    bremsir: beat("bremsir"), bremsurnar: beat("bremsurnar"), thaer: beat("þær"), hitna: beat("hitna"), fjogur: beat("fjögur"), fimm: beat("fimm"),
    kirkjur: beat("hallgrímskirkjur"), raforku: beat("raforku"), hverfur: beat("hverfur", 1), dreifist: beat("dreifist"), nytt: beat("nýtt"),
  };
  const F = (k: string) => BEATS[k].f;
  /** the prediction pause: the second before "Þær" (the question held, row 19) */
  const pause1 = F("thaer"), pause0 = pause1 - 30;

  // ---- the Skotlisti, row by row (one shot each); a ramp runs its world change over the words that speak it ----
  const ROWS: Row[] = [
    // today: the rotten-egg shower; Kári sniffing at his sink
    { row: 1, scene: "bad", light: "day", steam: [0.2, 0.3] },
    { row: 2, at: ["eða", 0], scene: "eldhus", light: "day" },
    // 1930: Þvottalaugar; the women at their washing; the pipe drawn to the school; the hot radiator
    { row: 3, at: ["reykjavík", 0], scene: "laugar", light: "fortid" },
    { row: 4, at: ["heitt", 0], scene: "laugar", light: "fortid" },
    { row: 5, at: ["er", 0], scene: "laugar", set: "kort", pipe: "1930", light: "fortid", draw: [0.08, 1], ramps: { draw: [F("leitt"), A("í", 1, 6)] } },
    { row: 6, at: ["í", 1], scene: "skoli", light: "fortid", glow: [0, 1], ramps: { glow: [A("austurbæjarskóla", 0), A("austurbæjarskóla", 0) + 12] } },
    // the town from the air: the warm seventy come up on "sjötíu"; the smoky street; the 1943 pipe out to Reykir
    { row: 7, at: ["en", 0], scene: "baer", set: "loft", light: "fortid", glow: [0.25, 1], ramps: { glow: [F("sjotiu"), F("sjotiu") + 14] } },
    { row: 8, at: ["og", 2], scene: "baer", set: "gata", light: "fortid", smoke: [0.45, 0.95], ramps: { smoke: [F("kolareykur"), F("baenum") + 6] } },
    { row: 9, at: ["þannig", 0], scene: "baer", set: "kort", pipe: "1943", light: "fortid", draw: [0, 1], ramps: { draw: [F("leitar"), F("lengra") + 18] } },
    // the map of today's hot water
    { row: 10, at: ["nú", 0], scene: "bord", light: "day" },
    // Sóley holds her nose: why does it smell?
    { row: 11, at: ["bíddu", 0], scene: "bad", light: "day", steam: [0.35, 0.4] },
    // the magma under the land; the nose and the harmless gas; the energy's thread into the shower
    { row: 12, at: ["lyktin", 0], scene: "bord", light: "day" },
    { row: 13, at: ["nefið", 0], scene: "bord", light: "day" },
    { row: 14, at: ["heita", 0], scene: "bord", light: "day" },
    // Kári turns the hot water off on "búinn" and blows on his fingers from "orkan bara horfin"
    { row: 15, at: ["en", 2], scene: "eldhus", light: "day", tap: [1, 0], ramps: { tap: [F("buinn"), F("buinn") + 6] }, swap: F("orkan") },
    // energy never goes; it changes its form
    { row: 16, at: ["málið", 0], scene: "bord", light: "day" },
    { row: 17, at: ["hún", 0], scene: "bord", light: "day" },
    // the long hill: she rolls off on "bremsir"; the brakes, the pause; at its foot they are hot
    { row: 18, at: ["hugsaðu", 0], scene: "brekka", light: "clearday", ride: [0, 0.028], ramps: { ride: [F("bremsir"), F("bremsir") + 46] } },
    { row: 19, at: ["hvað", 0], scene: "brekka", light: "clearday", ride: [0.4, 0.43], heat: [0.1, 0.6], ramps: { heat: [pause0, pause1] } },
    { row: 20, at: ["þær", 0], scene: "brekka", light: "clearday", ride: [1, 1], heat: [0.6, 1], ramps: { heat: [F("thaer"), F("hitna") + 10] } },
    // the meters: stöðuorka, hreyfiorka, varmi
    { row: 21, at: ["efst", 0], scene: "bord", light: "day" },
    { row: 22, at: ["á", 0], scene: "bord", light: "day" },
    { row: 23, at: ["og", 4], scene: "bord", light: "day" },
    // the reservoir; the likeness; the 400 m fall; five Hallgrímskirkjur stacked one per beat from "fimm"
    // (row 24 keyed from the lens's other shoulder: from the right the key left the canyon's far wall in a violet-navy shade)
    { row: 24, at: ["vatnsaflsvirkjun", 0], scene: "virkjun", set: "lon", light: "clearday", sunAz: -120, sunEl: 18 },
    { row: 25, at: ["vatnið", 3], scene: "bord", light: "day" },
    { row: 26, at: ["í", 10], scene: "virkjun", set: "sneid", light: "clearday" },
    { row: 27, at: ["hærra", 0], scene: "virkjun", set: "sneid", light: "clearday", churches: [0, 5], ramps: { churches: [F("fimm"), F("kirkjur") + 22] } },
    // the machine hall: the wheel turns; the pulses run out on "raforku"
    { row: 28, at: ["en", 4], scene: "virkjun", set: "salur", light: "salur", swap: F("raforku") },
    // the chain
    { row: 29, at: ["að", 5], scene: "bord", light: "day" },
    // the steam spreads through the bathroom and out of the window
    { row: 30, at: ["hún", 2], scene: "bad", light: "day", steam: [0.5, 0.95], ramps: { steam: [F("hverfur"), A("aftur", 0)] } },
    // at Kári's: she turns the tap on on "nýtt"; both laugh
    { row: 31, at: ["þess", 0], scene: "eldhus", light: "day", tap: [0, 1], ramps: { tap: [F("nytt"), F("nytt") + 6] } },
    { row: 32, at: ["fúleggjalykt", 0], scene: "eldhus", light: "day" },
  ];
  const SHOTS: ShotDef[] = shotsOf(ROWS, A, TOTAL);
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;

  /** crossfades (frames): today into 1930 (row 3), the springs into the women's washing (row 4), the cut down into the
   *  hall (row 28); never one into or out of the smoky street (M10) */
  const XFADE: Record<number, number> = { [sh(3).id]: 14, [sh(4).id]: 10, [sh(28).id]: 12 };
  /** impact kicks (frame, gain): the PRUMP slam, the hot brakes, the 400 m fall */
  const KICKS: [number, number][] = [[F("prump"), 0.7], [F("hitna"), 0.8], [F("fjogur"), 0.5]];
  /** the bike's ride at frame f on a shot (its ramp), for the cameras that ride with it */
  const ride = (s: ShotDef) => (f: number) => stateOf(s, f).ride;

  // ---- cameras ----
  // 1: three-quarter from the room's side, back a step: her whole face, her hand up in the stream and the shower head
  const s1 = sh(1);
  const C1 = (f: number) => dolly(B([-0.95, 1.2, 1.35]), B([0.45, 1.15, -0.8]), pushK(f, s1.a, 0.0025), { fov: 42 });
  // 2: three-quarter from his right, back a step: his head whole, the tap and its hot stream beside him, the smell
  //    rising off it to his nose
  const s2 = sh(2);
  const C2 = (f: number) => dolly(E([1.45, 1.3, 0.35]), E([0.05, 1.2, -1.05]), pushK(f, s2.a, 0.003), { fov: 40 });
  // 3: from up by the pool, looking down the stream: its steam columns lined up along the turquoise water through the
  //    middle of the frame, the women at their tubs on its bank (an establishing shot; across the stream the narrow
  //    upright frame held no steam at all)
  const s3 = sh(3);
  //    (a third closer to the women and tilted down: the sky under a fifth of the frame; turned a little south so the
  //    far women stand whole inside the right edge, the nearest woman in focus)
  const C3 = (f: number) => dolly(atLaugar(1.5, 7.1, 2.9), atLaugar(17, -0.8, -1.2), pushK(f, s3.a, 0.002), { fov: 46 });
  // 4: close on a woman at her tub, the steaming stream behind her
  const s4 = sh(4), w4 = WOMEN[1];
  const C4 = (f: number) => dolly(atLaugar(10.1, 7.9, 2.1), atLaugar(13.4, 2.4, -0.1), pushK(f, s4.a, 0.002), { fov: 42 }); // (back a step and tilted down: her tub and cloth above the captions)
  // 5: the map from beyond the springs, looking along the line to the school: the springs' steam in the lower middle
  //    (above the captions), the school's glow in the upper third
  const s5 = sh(5), u5 = [LAUGAR[0] - SCHOOL[0], LAUGAR[2] - SCHOOL[2]], n5 = Math.hypot(u5[0], u5[1]), d5: [number, number] = [u5[0] / n5, u5[1] / n5];
  //    (lower and tighter, fov 38: the line from the springs below the captions to the school in the top fifth, the
  //    town over it; the school's end pulses as the line arrives, cast.ts)
  const C5 = (f: number) => zoom(rvk(LAUGAR[0] + d5[0] * 1400, LAUGAR[2] + d5[1] * 1400 + 250, 1150), rvk(LAUGAR[0] - d5[0] * 750, LAUGAR[2] - d5[1] * 750, 0), 38, pushK(f, s5.a, 0.002));
  // 6: about 20 degrees down onto the radiator's top: the palms on it, the faces in the upper half, all three whole
  //    (back far enough that the outer two are not cut by the frame's sides)
  const s6 = sh(6);
  const C6 = (f: number) => dolly(K([-0.9, 1.75, 0.35]), K([-3.0, 0.95, 0.3]), pushK(f, s6.a, 0.002), { fov: 54 });
  // 7: the town from the south-east, the warm knot round the school in the middle, Esja's band at the top
  const s7 = sh(7);
  const C7 = (f: number) => zoom(rvk(615, 800, 230), rvk(400, 0, 0), 36, pushK(f, s7.a, 0.0015));
  // 8: low on the street, a little up: the nearest cougher big in the middle, two more down the street, the chimneys
  //    smoking into the smog over them
  const s8 = sh(8);
  const C8 = (f: number) => dolly(at(streetAt(STREET.x0 + 76.2, 0.6), [0, 1.0, 0]), at(streetAt(STREET.x0 + 120, -0.2), [0, 4.6, 0]), pushK(f, s8.a, 0.0005), { fov: 44 }); // (a slow push: at 0.002 the lens reached the near cougher's head)
  // 9: the 1943 map from high over the bay to the south-west, looking up the line: the town and the tanks' glow at the
  //    bottom left, Reykir's steam right of the badge at the top, the line growing between them through the frame's
  //    height (the bay a quarter of the frame, not half; at 11.5 km up the haze took the town); no sky
  const s9 = sh(9);
  const C9 = (f: number) => zoom(rvk(-5000, 6500, 7000), rvk(5000, -1500, 0), 44, pushK(f, s9.a, 0.0015));
  // 11: a little below her face, looking up past it to the shower head (her face in the middle, the head in the top
  //     third, the steam cropped at the top edge)
  const s11 = sh(11);
  const C11 = (f: number) => dolly(B([-0.7, 0.9, 1.0]), B([0.51, 1.22, -0.84]), pushK(f, s11.a, 0.0015), { fov: 46 });
  // 15: Kári at his sink from his right, three-quarter: the tap (off) beside him, his raised fingertips and the breath
  const s15 = sh(15);
  const C15 = (f: number) => dolly(E([1.35, 1.3, 1.25]), E([0.0, 1.1, -0.9]), pushK(f, s15.a, 0.0015), { fov: 40 });
  // 18: k0 behind her right shoulder at the top: Sóley on the bike low left of the middle, the long road falling away
  //     past her to the town and the fjord; from "hjólir" an orbit through the uphill side to k1 by "langa", ahead of
  //     her, riding down with her as she rolls off on "bremsir"
  const s18 = sh(18), r18 = ride(s18);
  //     (the look 5 m out along the line to the town, beside her: the slow push moves the lens centimetres, not metres
  //     past her, and the glide to k1 keeps her in the frame)
  const P18 = onRoad(0, -5, 0.9, 2.1), T18 = onRoad(0.3, 0, -30, -14), d18 = Math.hypot(T18[0] - P18[0], T18[1] - P18[1], T18[2] - P18[2]);
  const L18: V3 = [0, 1, 2].map((i) => P18[i] + ((T18[i] - P18[i]) * 5) / d18) as V3;
  const C18a = (f: number) => dolly(P18, L18, pushK(f, s18.a, 0.0015), { fov: 48 });
  const C18b = (f: number) => dolly(onRoad(r18(f), 5, 2, 1.6), onRoad(r18(f), 0, 0, 0.85), pushK(f, F("bremsir"), 0.002), { fov: 40 });
  // 19: the front brake close up from the side, riding with the bike: the calliper and its pads on the rim at about
  //     40 % of the height, the fork and the wheel's top below it
  const s19 = sh(19), r19 = ride(s19);
  const C19 = (f: number) => dolly(onRoad(r19(f), 1.05, 0.75, 0.62), onRoad(r19(f), 0.45, 0, 0.5), pushK(f, s19.a, 0.002), { fov: 36 });
  // 20: the foot of the hill, three-quarter: Sóley staring at her hot brake, the thermometer beside the bike
  const s20 = sh(20);
  const C20 = (f: number) => dolly(onRoad(1, 2.2, 1.9, 1.1), onRoad(1, 0.55, -0.25, 0.85), pushK(f, s20.a, 0.003), { fov: 44 });
  // 24: a wide shot from high over the canyon, south of the dam: the canyon leading up to the dam's face, the crest
  //     across the middle, the lake behind it receding to the glacier at the top
  const s24 = sh(24);
  const C24 = (f: number) => zoom(Lo([60, 330, 1500]), Lo([0, -40, 0]), 40, pushK(f, s24.a, 0.0015));
  // 26: the cut: the reservoir at the top left, the shaft falling to the hall; 27: the same lens panning right onto the
  //     churches as they stack (one move across the cut)
  const s26 = sh(26), s27 = sh(27);
  const C26 = (f: number) => zoom(Sn([-250, -320, 960]), Sn([-250, -320, 0]), 48, pushK(f, s26.a, 0.0012)); // (square on: the lake a third of the width at the top left, the hall clear of the captions)
  const C27 = (f: number) => zoom(Sn([-40, -270, 960]), Sn([(SHAFT.x + CHURCH_X) / 2 + 10, -315, 0]), 47, pushK(f, s27.a, 0.0012));
  // 28: from high at the hall's end, down onto the open wheel turning in its pit (the middle of the frame), the hall,
  //     its generators and the cables with their pulses beyond it in the top third
  const s28 = sh(28);
  const C28 = (f: number) => dolly(Sa([-13, 9.5, -7]), Sa([3, -1.2, 0.8]), pushK(f, s28.a, 0.0015), { fov: 50 });
  // 30: across the room to the left wall: the mirror (fogging) the subject, right of the middle, the open window's near
  //     half at the left, the steam rolling from the shower past the mirror and out of the window (a slow push: the
  //     mirror stays whole)
  const s30 = sh(30);
  const C30 = (f: number) => dolly(B([1.4, 1.4, 1.95]), B([-1.4, 1.32, -0.25]), pushK(f, s30.a, 0.001), { fov: 56 }); // (tilted down off the ceiling lamp)
  // 31: the two of them at the sink: her hand on the lever, the new stream in the middle, both faces whole; 32: its own
  //     lens, closer on the two laughing faces (the pair steps in on the cut, cast.ts, so the lens cuts with them)
  const s31 = sh(31), s32 = sh(32);
  const C31 = (f: number) => dolly(E([-0.1, 1.3, 2.05]), E([0.1, 1.05, -0.9]), pushK(f, s31.a, 0.0006), { fov: 54 });
  const C32 = (f: number) => dolly(E([0.12, 1.25, 1.75]), E([0.12, 1.15, -0.7]), pushK(f, s32.a, 0.0012), { fov: 54 });

  const one = (s: ShotDef, c: (f: number) => Shot): [number, Key[]] => [s.id, [{ f: s.a, s: c }]];
  const CAMS: Record<number, Key[]> = Object.fromEntries([
    one(s1, C1), one(s2, C2), one(s3, C3), one(s4, C4), one(s5, C5), one(s6, C6), one(s7, C7), one(s8, C8), one(s9, C9),
    one(s11, C11), one(s15, C15),
    [s18.id, [{ f: s18.a, s: C18a }, { f: F("hjolir"), dur: F("langa") - F("hjolir"), s: C18b }]],
    one(s19, C19), one(s20, C20), one(s24, C24), one(s26, C26),
    [s27.id, [{ f: s27.a, s: C26 }, { f: s27.a + 2, dur: 26, s: C27 }]],
    one(s28, C28), one(s30, C30), one(s31, C31),
    one(s32, C32),
  ]);

  // ---- the key from the window's side in the rooms that show it (M9) ----
  const camOf = (s: ShotDef) => (f: number) => { const ks = CAMS[s.id]; let c = ks[0].s(f); for (const k of ks) if (f >= k.f) c = k.s(f); return c; };
  const WIN_OF: Partial<Record<string, V3>> = { bad: BAD_WIN, eldhus: ELDHUS_WIN, skoli: SKOLI_WIN };
  for (const s of SHOTS.filter((x) => WIN_OF[x.scene])) s.sunAz = windowAz(camOf(s), s.a, s.b, WIN_OF[s.scene]!);

  // ---- lens: every outdoor shot on its subject (daylightDof: cInf 6-10, the aerials a tilt-shift of about 6), the
  // rooms' close-ups on the face (cInf 6) ----
  const look = (c: (f: number) => Shot) => (f: number) => c(f).look as V3;
  const face = (p: V3): V3 => [p[0], p[1] + 1.32, p[2]];
  const DOF: Dof[] = [
    { f: s1.a, cInf: 6, focus: () => B(face([0.12, 0, -0.5])) },                                             // her face
    { f: s2.a, cInf: 6, focus: () => E([0.1, 1.3, -0.77]) },                                                  // his nose
    daylightDof(s3.a, () => atLaugar(7.6, 3.4, 1.0), "ground", 7),                                           // the near women at their tubs
    daylightDof(s4.a, () => atLaugar(w4[0], w4[1], 1.4), "ground", 7),                                        // her face
    daylightDof(s5.a, look(C5), "aerial", 6),                                                                 // the line's middle
    { f: s6.a, cInf: 6, focus: () => K([-3.12, 1.3, 0.3]) },                                                  // the faces
    daylightDof(s7.a, () => rvk(SCHOOL[0], SCHOOL[2], 0), "aerial", 6),                                      // the school
    daylightDof(s8.a, () => at(streetAt(STREET.x0 + 81.5, 0.25), [0, 1.45, 0]), "ground", 7),                 // the nearest cougher
    daylightDof(s9.a, look(C9), "aerial", 6),
    { f: s11.a, cInf: 6, focus: () => B(face([0.12, 0, -0.5])) },
    { f: s15.a, cInf: 6, focus: () => E([0.1, 1.3, -0.62]) },
    daylightDof(s18.a, () => onRoad(0, 0, 0, 0.9), "ground", 8),                                            // Sóley at the top
    { f: F("hjolir"), dur: F("langa") - F("hjolir"), cInf: 7, focus: (f: number) => onRoad(r18(f), 0, 0, 0.9) },  // Sóley on the bike
    daylightDof(s19.a, (f) => onRoad(r19(f), 0.47, 0, 0.56), "ground", 9),                                  // the pads
    daylightDof(s20.a, () => onRoad(1, 0.47, 0, 0.56), "ground", 7),                                         // the calliper
    daylightDof(s24.a, () => Lo([0, 4, 0]), "aerial", 6),                                                    // the crest
    daylightDof(s26.a, () => Sn([SHAFT.x, -315, 0]), "ground", 6),                                           // the shaft
    daylightDof(s27.a, () => Sn([(SHAFT.x + CHURCH_X) / 2, -315, 0]), "ground", 6),
    { f: s28.a, cInf: 6, focus: () => Sa([0, -1.2, 0]) },                                                     // the wheel
    { f: s30.a, cInf: 6, focus: () => B([-1.38, 1.47, -0.7]) },                                               // the mirror
    { f: s31.a, cInf: 6, focus: () => E([-0.1, 1.12, -0.8]) },                                                // her face and the tap
    { f: s32.a, cInf: 6, focus: () => E([0.13, 1.3, -0.62]) },                                                // between them
  ];
  return { SHOTS, TOTAL, XFADE, FLASHES: [], BEATS, CAMS, DOF, KICKS };
}

// ---------------- the film, from the recorded narration ----------------
export const TL = build(words as Word[]);
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord";
/** story state of shot `id` at frame f */
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
