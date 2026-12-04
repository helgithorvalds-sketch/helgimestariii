// Timeline of Auraráð Kafli 1 (Við borgum skatta): the Skotlisti (handrit/kafli-01.md, 39 rows) as shots timed to the
// narration's word onsets (words.json), the world's ramps and the faces on their words, and the cameras in the shared
// camera grammar (shared/camera.ts: hard cuts on the word, smootherstep glides, every hold creeps in), each 3D shot with
// its own lens key (the daylight pack's depth of field on the street, a soft one indoors). Nothing here is typed in as
// a frame number: build(words) derives every boundary, beat, ramp and camera key from a word (shared/timeline.ts:
// frameOf(wordAt(words, word, nth)) - lead), so a re-timed narration re-times the film. 3D shots render the world
// (world.ts: Leikjabúðin, the street by day and at dusk, Amma's room); "bord" shots are the flat explainer boards
// (Overlays.tsx, boards/) with no 3D layer: about half the chapter. The world's contract lives in geo.ts and is
// re-exported from here.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { at, cameras, dolly, glide, pushK, zoom, type Key, type Shot } from "../../shared/camera";
import { anchors, lookups, shotsOf, type Beat, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, lightOf, stateOf, SHOP, GATA, ROOM_SPOTS, STOFA, SKOLI, SLOKKVISTOD, KERB, type V3 } from "./geo";
export * from "./geo";
export { TAIL } from "../../shared/timeline";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light"> & { at?: [string, number] };
export type Timeline = ChapterTimeline<ShotDef>;
const lerp3 = (p: V3, q: V3, u: number): V3 => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];

/** where Kári is on his walk up to the shop (row 2) at k = 0..1 */
export const arriveAt = (k: number): V3 => lerp3(GATA.arrive.from, GATA.kari, k);
/** where Kári is on his walk home (row 39) at k = 0..1 */
export const walkAt = (k: number): V3 => {
  const { from, to } = GATA.walk;
  return [from[0] + (to[0] - from[0]) * k, KERB, from[2] + (to[2] - from[2]) * k];
};

/** the whole timeline from a word list (seconds): shots, beats, ramps, cameras, lens */
export function build(W: Word[]): Timeline {
  const { A, beat, TOTAL } = anchors(W);
  const BEATS: Record<string, Beat> = {
    stops: beat("jafnvel", 0),        // row 2: Kári stops in front of the shop
    tharna: beat("þarna", 0),         // row 6: "en hann er þarna samt": the receipt's VAT line lights
    afhverju: beat("af", 2),          // row 8: shock turns to a frown, the question mark
    stands: beat("á", 5),             // row 24: "Bíddu, á ég...": Kári gets up off the sofa
    nefnilega: beat("nefnilega", 0),  // row 25: Amma looks up from her knitting
    sest: beat("lækkar", 0),          // row 31: Kári sits back down, relieved
    naakv: beat("nákvæmlega", 0),     // row 32: the high five
    heim: beat("hann", 9),            // row 39: "Hann gengur heim"
  };
  const B = (k: string) => BEATS[k].f;

  // ---- the Skotlisti, row by row (one shot each) ----
  const ROWS: Row[] = [
    { row: 1, scene: "gata" },
    { row: 2, at: ["og", 0], scene: "gata", ramp: [A("og", 0), B("stops")] },
    { row: 3, at: ["kári", 0], scene: "verslun" },
    { row: 4, at: ["hluti", 0], scene: "bord" },
    { row: 5, at: ["þetta", 0], scene: "bord" },
    { row: 6, at: ["þú", 2], scene: "verslun", ramp: [B("tharna"), B("tharna") + 10] },
    { row: 7, at: ["það", 1], scene: "bord" },
    { row: 8, at: ["bíddu", 0], scene: "gata", swap: B("afhverju") },
    { row: 9, at: ["góð", 0], scene: "gata" },
    { row: 10, at: ["ímyndaðu", 0], scene: "bord" },
    { row: 11, at: ["ef", 0], scene: "bord" },
    { row: 12, at: ["en", 1], scene: "bord" },
    { row: 13, at: ["skattar", 0], scene: "bord" },
    { row: 14, at: ["til", 2], scene: "gata" },
    { row: 15, at: ["hugsaðu", 0], scene: "bord" },
    { row: 16, at: ["þú", 5], scene: "bord" },
    { row: 17, at: ["þú", 6], scene: "bord" },
    { row: 18, at: ["en", 2], scene: "stofa" },
    { row: 19, at: ["hann", 4], scene: "bord" },
    { row: 20, at: ["segjum", 0], scene: "bord" },
    { row: 21, at: ["á", 4], scene: "bord" },
    { row: 22, at: ["árið", 0], scene: "bord" },
    { row: 23, at: ["ef", 2], scene: "bord" },
    { row: 24, at: ["bíddu", 1], scene: "stofa", stand: B("stands") },
    { row: 25, at: ["ekki", 5], scene: "stofa", swap: B("nefnilega") },
    { row: 26, at: ["persónuafsláttur", 0], scene: "bord" },
    { row: 27, at: ["árið", 1], scene: "bord" },
    { row: 28, at: ["hugsaðu", 1], scene: "bord" },
    { row: 29, at: ["skoðum", 0], scene: "bord" },
    { row: 30, at: ["þannig", 1], scene: "bord" },
    { row: 31, at: ["þannig", 2], scene: "stofa", sit: B("sest") },
    { row: 32, at: ["nákvæmlega", 0], scene: "stofa", swap: B("naakv") + 8 },
    { row: 33, at: ["og", 24], scene: "bord" },
    { row: 34, at: ["segjum", 1], scene: "bord" },
    { row: 35, at: ["það", 4], scene: "bord" },
    { row: 36, at: ["þú", 16], scene: "bord" },
    { row: 37, at: ["en", 7], scene: "bord" },
    { row: 38, at: ["svo", 1], scene: "bord" },
    { row: 39, at: ["og", 28], scene: "gata", dusk: true, dim: 0.55, ramp: [A("og", 28), TOTAL - 1] },
  ];
  const SHOTS: ShotDef[] = shotsOf(ROWS.map((r) => ({ ...r, light: lightOf(r) })), A, TOTAL);
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;
  /** no crossfades: every cut lands on its word; no flashes or kicks (a calm, teaching chapter) */
  const XFADE: Record<number, number> = {};
  const FLASHES: number[] = [];
  const KICKS: [number, number][] = [];

  // ---- cameras ----
  const K = SHOP.kari, R = ROOM_SPOTS, inRoom = (p: V3): V3 => at(STOFA, p);
  const span = (row: number, f: number) => { const s = sh(row); return glide((f - s.a) / Math.max(1, s.b - s.a)); };
  // 1: a slow flight down the street from above its east end, toward the school: the houses, the lamps, the fire
  // station on the left, the school across the end
  const C1 = (f: number): Shot => { const u = span(1, f); return { pos: lerp3([62, 13, -1.5], [34, 8.5, -0.8], u), look: lerp3([SKOLI.x + 30, 4, 1.5], [SKOLI.x + 20, 5, 2.5], u), fov: 50 }; };
  // 2: from the asphalt, Leikjabúðin's front: Kári walks in with his pocket money and stops under the sign
  const C2 = (f: number) => dolly([3.0, 1.32, 0.9], [4.2, 1.95, 6.6], pushK(f, sh(2).a, 0.0012), { fov: 50 });
  // 3: inside, Kári at the counter holding up the game, the display (10.000 kr.) beside him
  const C3 = (f: number) => dolly(at(K, [-1.3, 1.15, 3.3]), at(K, [0.55, 1.0, -0.6]), pushK(f, sh(3).a, 0.0016), { fov: 46 });
  // 6: close on the receipt in his hand, his face above it
  const C6 = (f: number) => dolly(at(K, [-0.3, 0.9, 2.62]), at(K, [0.0, 0.88, 0]), pushK(f, sh(6).a, 0.0005), { fov: 34 });
  // 8: outside the shop, along the pavement: Kári with his bag, the shop window behind him, the street going west
  const C8 = (f: number) => zoom([6.6, 1.1, 3.3], [-4.5, 2.0, 7.8], 44, pushK(f, sh(8).a, 0.0015));
  // 9: a medium shot from the kerb: Kári shrugs to the lens, the games in the window behind him
  const C9 = (f: number) => dolly([2.6, 1.22, 1.55], [3.75, 1.2, 4.75], pushK(f, sh(9).a, 0.002), { fov: 42 });
  // 14: gliding down the middle of the street at the lamps' height: the lamps, the road, the fire station, the school
  const C14 = (f: number): Shot => { const u = span(14, f); return { pos: lerp3([14, 5.2, -0.4], [-8, 4.6, 0.4], u), look: lerp3([SLOKKVISTOD.x - 20, 3.2, 3.5], [SKOLI.x, 5.5, 1.0], u), fov: 48 }; };
  // 18: the sofa from its right: Kári with his first payslip, Sóley beside him
  const C18 = (f: number) => dolly(inRoom([2.4, 1.0, 1.7]), inRoom([0.0, 0.66, -1.8]), pushK(f, sh(18).a, 0.0012), { fov: 40 });
  // 24: lower and wider from the front right: Kári up off the sofa, Sóley still sitting
  const C24 = (f: number) => dolly(inRoom([1.95, 0.95, 2.2]), inRoom([0.2, 0.92, -1.4]), pushK(f, sh(24).a, 0.0016), { fov: 44 });
  // 25: Amma in her armchair, from the front right: she looks up from her knitting and smiles
  const C25 = (f: number) => dolly(inRoom([1.45, 1.12, 4.3]), at(R.amma, [0.1, 0.6, 0]), pushK(f, sh(25).a, 0.0006), { fov: 38 });
  // 31: close on the sofa from the right: Kári sits back down, relieved
  const C31 = (f: number) => dolly(inRoom([2.1, 1.0, 1.05]), inRoom([-0.05, 0.74, -1.75]), pushK(f, sh(31).a, 0.0012), { fov: 40 });
  // 32: the whole room from the front right: Amma nods, Sóley and Kári high-five on the sofa
  const C32 = (f: number) => zoom(inRoom([1.6, 1.3, 2.3]), inRoom([-0.15, 0.85, -1.6]), 38, pushK(f, sh(32).a, 0.002));
  // 39: dusk, east up the street: Kári walks home toward the lens (it backs away with him), the lamps coming on
  // behind him, the peach horizon at the street's end
  const C39 = (f: number): Shot => {
    const s = sh(39), p = walkAt(stateOf(s, f).walk);
    return { pos: [p[0] - 5.5, 1.08, 4.3], look: [p[0] + 50, 3.6, 6.4], fov: 46 };
  };

  const one = (row: number, s: (f: number) => Shot): [number, Key[]] => [sh(row).id, [{ f: sh(row).a, s }]];
  const CAMS: Record<number, Key[]> = Object.fromEntries([
    one(1, C1), one(2, C2), one(3, C3), one(6, C6), one(8, C8), one(9, C9), one(14, C14),
    one(18, C18), one(24, C24), one(25, C25), one(31, C31), one(32, C32), one(39, C39),
  ]);

  // ---- lens: the street's daylight pack (cInf 6-10 on the subject), a soft 6-8 indoors on the speaker ----
  const look = (s: (f: number) => Shot) => (f: number) => s(f).look as V3;
  const head = (p: V3, dy = 1.15): V3 => at(p, [0, dy, 0]);
  const DOF: Dof[] = [
    daylightDof(sh(1).a, look(C1), "ground", 6),
    daylightDof(sh(2).a, (f) => head(arriveAt(stateOf(sh(2), f).walk), 1.0), "ground", 8),
    { f: sh(3).a, cInf: 6, focus: () => head(K, 1.2) },
    { f: sh(6).a, cInf: 8, focus: () => head(K, 0.95) },
    daylightDof(sh(8).a, () => head(GATA.kari, 1.0), "ground", 8),
    daylightDof(sh(9).a, () => head(GATA.kari, 1.1), "ground", 8),
    daylightDof(sh(14).a, look(C14), "ground", 6),
    { f: sh(18).a, cInf: 6, focus: () => head(R.kari, 0.6) },
    { f: sh(24).a, cInf: 6, focus: () => head(R.kariUp, 1.2) },
    { f: sh(25).a, cInf: 8, focus: () => head(R.amma, 0.65) },
    { f: sh(31).a, cInf: 7, focus: () => head(R.kari, 0.6) },
    { f: sh(32).a, cInf: 6, focus: () => inRoom([-0.1, 1.0, -1.2]) },
    daylightDof(sh(39).a, (f) => head(walkAt(stateOf(sh(39), f).walk), 1.0), "ground", 8),
  ];
  return { SHOTS, TOTAL, XFADE, FLASHES, BEATS, CAMS, DOF, KICKS };
}

// ---------------- the film, from the recorded narration ----------------
export const TL = build(words as Word[]);
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord";
/** story state of shot `id` at frame f */
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
