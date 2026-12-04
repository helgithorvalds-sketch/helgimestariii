// Timeline of Auraráð Kafli 3 (Uppsafnaður persónuafsláttur): the Skotlisti (handrit/kafli-03.md, 36 rows) as shots
// timed to the narration's word onsets (words.json), the world's ramps and the faces on their words, and the cameras in
// the shared camera grammar (shared/camera.ts: hard cuts on the word, every hold creeps in), each 3D shot with its own
// lens key (a soft one indoors, on the speaker). Nothing here is typed in as a frame number: build(words) derives every
// boundary, beat, ramp and camera key from a word (shared/timeline.ts: frameOf(wordAt(words, word, nth)) - lead), so a
// re-timed narration re-times the film. 3D shots render the world (world.ts: the supermarket and its stockroom, Amma's
// living room); "bord" shots are the flat explainer boards and "simi" shots the phone close-ups (Overlays.tsx,
// boards/), with no 3D layer: well over half the chapter. The world's contract lives in geo.ts and is re-exported here.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { at, cameras, dolly, pushK, zoom, type Key, type Shot } from "../../shared/camera";
import { anchors, lookups, shotsOf, type Beat, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { ShotDef, lightOf, stateOf, SHOP_SPOTS, ROOM_SPOTS, inShop, inRoom, type V3 } from "./geo";
export * from "./geo";
export { TAIL } from "../../shared/timeline";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light"> & { at?: [string, number] };
export type Timeline = ChapterTimeline<ShotDef>;
const mid = (a: V3, b: V3, d: V3 = [0, 0, 0]): V3 => at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], d);

/** where Bjarki is on his board (row 30) at roll m still to go */
export const bjarkiAt = (roll: number): V3 => at(ROOM_SPOTS.bjarki, [roll, 0, 0.1 * roll]);

/** the whole timeline from a word list (seconds): shots, beats, ramps, cameras, lens */
export function build(W: Word[]): Timeline {
  const { A, beat, TOTAL } = anchors(W);
  const BEATS: Record<string, Beat> = {
    vid: beat("við", 1),                    // row 7: "Við vinnum sömu vinnu": Sóley's shock turns stern
    nytti: beat("nýtti", 0),                // row 8: "hann nýtti": Kári's hands come down, the stamped statement up
    endurg: beat("endurgreiðslan", 0),      // row 29: the calendar starts flipping
    juni: beat("júní", 3),                  // row 29: "í júní árið eftir": it lands on June
    yngri: beat("sextán", 2),               // row 30: "yngri en sextán": Bjarki rolls in
    bjarki: beat("bjarki", 0),              // row 30: named, he stops
  };
  const B = (k: string) => BEATS[k].f;

  // ---- the Skotlisti, row by row (one shot each) ----
  const ROWS: Row[] = [
    { row: 1, scene: "bord" },
    { row: 2, at: ["en", 0], scene: "bord" },
    { row: 3, at: ["kári", 0], scene: "bud" },
    { row: 4, at: ["þau", 1], scene: "bud" },
    { row: 5, at: ["fyrstu", 0], scene: "bud" },
    { row: 6, at: ["sóley", 1], scene: "bord" },
    { row: 7, at: ["hvernig", 0], scene: "bud", swap: B("vid") },
    { row: 8, at: ["kári", 2], scene: "bud", swap: B("nytti") },
    { row: 9, at: ["rifjum", 0], scene: "bord" },
    { row: 10, at: ["árið", 0], scene: "bord" },
    { row: 11, at: ["ef", 0], scene: "bord" },
    { row: 12, at: ["en", 1], scene: "bord" },
    { row: 13, at: ["hugsaðu", 0], scene: "simi" },
    { row: 14, at: ["ef", 1], scene: "simi" },
    { row: 15, at: ["en", 2], scene: "simi" },
    { row: 16, at: ["skoðum", 0], scene: "bord" },
    { row: 17, at: ["í", 12], scene: "bord" },
    { row: 18, at: ["í", 13], scene: "bord" },
    { row: 19, at: ["það", 0], scene: "bord" },
    { row: 20, at: ["þess", 0], scene: "bud" },
    { row: 21, at: ["en", 4], scene: "bud" },
    { row: 22, at: ["af", 3], scene: "bord" },
    { row: 23, at: ["kári", 3], scene: "bord" },
    { row: 24, at: ["það", 3], scene: "simi" },
    { row: 25, at: ["sóley", 4], scene: "bord" },
    { row: 26, at: ["en", 5], scene: "stofa" },
    { row: 27, at: ["eftir", 0], scene: "bord" },
    { row: 28, at: ["þá", 2], scene: "bord" },
    { row: 29, at: ["gallinn", 0], scene: "stofa", ramp: [B("endurg"), B("juni")] },
    { row: 30, at: ["en", 7], scene: "stofa", ramp: [B("yngri"), B("bjarki")] },
    { row: 31, at: ["hann", 13], scene: "bord" },
    { row: 32, at: ["þau", 3], scene: "bord" },
    { row: 33, at: ["af", 4], scene: "bord" },
    { row: 34, at: ["svo", 0], scene: "bord" },
    { row: 35, at: ["þú", 5], scene: "bord" },
    { row: 36, at: ["og", 16], scene: "simi" },
  ];
  const SHOTS: ShotDef[] = shotsOf(ROWS.map((r) => ({ ...r, light: lightOf(r) })), A, TOTAL);
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;
  /** no crossfades: every cut lands on its word; no flashes or kicks (a calm, teaching chapter) */
  const XFADE: Record<number, number> = {};
  const FLASHES: number[] = [];
  const KICKS: [number, number][] = [];

  // ---- cameras: every 3D shot its own, every hold creeping in ----
  const P = SHOP_SPOTS, R = ROOM_SPOTS;
  // 3: by the produce stand: Kári and Sóley walk in side by side in their matching vests
  const C3 = (f: number) => dolly(inShop([-0.75, 1.42, 5.6]), mid(P.kariIn, P.soleyIn, [0, 0.95, 0]), pushK(f, sh(3).a, 0.0006), { fov: 50 });
  // 4: down the first aisle: side by side at the shelves, a carton each
  const C4 = (f: number) => dolly(inShop([-3.95, 1.45, 1.6]), mid(P.kariAisle, P.soleyAisle, [0, 0.98, 0]), pushK(f, sh(4).a, 0.0004), { fov: 54 });
  // 5: the stockroom: the two on their cartons with their payslips, the LAGER sign over them
  const C5 = (f: number) => dolly(inShop([4.05, 1.15, -8.4]), mid(P.kariBox, P.soleyBox, [0, 0.62, 0]), pushK(f, sh(5).a, 0.0008), { fov: 60 });
  // 7: a little lower and wider: Sóley up off her carton, waving her payslip
  const C7 = (f: number) => dolly(inShop([3.82, 1.1, -8.2]), mid(P.kariBox, P.soleyUp, [-0.12, 0.9, 0]), pushK(f, sh(7).a, 0.0003), { fov: 63 });
  // 8: close on Kári on his carton: hands up, then the stamped statement
  const C8 = (f: number) => zoom(at(P.kariBox, [-0.35, 0.95, 2.35]), at(P.kariBox, [0.02, 0.72, 0]), 44, pushK(f, sh(8).a, 0.0006));
  // 20: Kári at the second shelf run, holding a can up to it, whistling
  const C20 = (f: number) => dolly(inShop([-0.5, 1.5, 0.3]), at(P.kariShelf, [-0.2, 1.16, 0]), pushK(f, sh(20).a, 0.0011), { fov: 44 });
  // 21: along the aisle between them: Sóley, hands on hips, Kári sheepish at the shelf
  const C21 = (f: number) => dolly(inShop([-0.98, 1.4, 1.15]), mid(P.kariBack, P.soleyHips, [0, 0.92, 0]), pushK(f, sh(21).a, 0.0006), { fov: 52 });
  // 26: the sofa from the front left: Amma's hand on Sóley's shoulder
  const C26 = (f: number) => dolly(inRoom([-0.95, 1.22, 1.15]), mid(R.soley, R.amma, [0, 0.72, -0.1]), pushK(f, sh(26).a, 0.001), { fov: 56 });
  // 29: from the front right, up at the wall: Sóley alone on the sofa, the calendar flipping over her head
  const C29 = (f: number) => dolly(inRoom([-0.45, 1.2, 0.75]), at(R.soley, [-0.15, 0.82, -0.45]), pushK(f, sh(29).a, 0.0005), { fov: 44 });
  // 30: the open floor by the window: Bjarki rolls in on his board
  const C30 = (f: number) => dolly(inRoom([1.15, 1.18, 2.2]), at(R.bjarki, [0.25, 0.9, 0]), pushK(f, sh(30).a, 0.0008), { fov: 50 });

  const one = (row: number, s: (f: number) => Shot): [number, Key[]] => [sh(row).id, [{ f: sh(row).a, s }]];
  const CAMS: Record<number, Key[]> = Object.fromEntries([
    one(3, C3), one(4, C4), one(5, C5), one(7, C7), one(8, C8), one(20, C20), one(21, C21), one(26, C26), one(29, C29), one(30, C30),
  ]);

  // ---- lens: a soft 6-8 indoors, on the speaker ----
  const head = (p: V3, dy = 1.15): V3 => at(p, [0, dy, 0]);
  const DOF: Dof[] = [
    { f: sh(3).a, cInf: 6, focus: () => head(mid(P.kariIn, P.soleyIn), 1.2) },
    { f: sh(4).a, cInf: 6, focus: () => head(mid(P.kariAisle, P.soleyAisle), 1.2) },
    { f: sh(5).a, cInf: 6, focus: () => head(mid(P.kariBox, P.soleyBox), 0.8) },
    { f: sh(7).a, cInf: 6, focus: () => head(P.soleyUp, 1.2) },
    { f: sh(8).a, cInf: 8, focus: () => head(P.kariBox, 0.85) },
    { f: sh(20).a, cInf: 7, focus: () => head(P.kariShelf, 1.2) },
    { f: sh(21).a, cInf: 6, focus: () => head(P.soleyHips, 1.2) },
    { f: sh(26).a, cInf: 6, focus: () => head(mid(R.soley, R.amma), 0.8) },
    { f: sh(29).a, cInf: 6, focus: () => head(R.soley, 0.9) },
    { f: sh(30).a, cInf: 7, focus: () => head(R.bjarki, 1.1) },
  ];
  return { SHOTS, TOTAL, XFADE, FLASHES, BEATS, CAMS, DOF, KICKS };
}

// ---------------- the film, from the recorded narration ----------------
export const TL = build(words as Word[]);
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
/** the boards (bord) and the phone close-ups (simi) are flat: no 3D layer */
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord" && SHOTS[id - 1].scene !== "simi";
/** story state of shot `id` at frame f */
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
