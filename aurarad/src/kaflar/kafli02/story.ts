// Timeline of Auraráð Kafli 2 (Hvað færðu útborgað?): the Skotlisti (handrit/kafli-02.md, 38 rows) as shots timed to
// the narration's word onsets (words.json), the world's ramps and the faces on their words, and the cameras in the
// shared camera grammar (shared/camera.ts: hard cuts on the word, smootherstep glides, every hold creeps in), each 3D
// shot with its own lens key (a soft one indoors, on the speaker). Nothing here is typed in as a frame number:
// build(words) derives every boundary, beat, ramp and camera key from a word (shared/timeline.ts:
// frameOf(wordAt(words, word, nth)) - lead), so a re-timed narration re-times the film. 3D shots render the world
// (world.ts: the supermarket's till, Amma's living room); "bord" shots are the flat explainer boards (Overlays.tsx,
// boards/: the payslip line by line) with no 3D layer, about three quarters of the chapter; row 14 (`framtid`, Sóley
// at seventy on her sun deck) is an inset on a board. The world's contract lives in geo.ts and is re-exported here.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { at, cameras, dolly, glide, pushK, zoom, type Key, type Shot } from "../../shared/camera";
import { anchors, lookups, shotsOf, type Beat, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { ShotDef, lightOf, stateOf, BUD_SPOTS, ROOM_SPOTS, inShop, inRoom, type V3 } from "./geo";
export * from "./geo";
export { TAIL } from "../../shared/timeline";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light"> & { at?: [string, number] };
export type Timeline = ChapterTimeline<ShotDef>;
const lerp3 = (p: V3, q: V3, u: number): V3 => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];

/** the whole timeline from a word list (seconds): shots, beats, ramps, cameras, lens */
export function build(W: Word[]): Timeline {
  const { A, beat, TOTAL } = anchors(W);
  const BEATS: Record<string, Beat> = {
    scan: beat("sóley", 0),               // row 3: the goods start riding the belt as she is named
    frys: beat("þrjú", 0),                // row 6: "þrjú hundruð áttatíu og sex þúsund": the smile freezes
    hvert: beat("hvert", 0),              // row 7: shock turns to indignation on "hvert"
    reveal: beat("kári", 0),              // row 8: the first word after the spliced pause
    manstu: beat("manstu", 0),            // row 25: Amma's finger comes up from her knitting
    afsokun: beat("afsökunarbeiðni", 0),  // row 38: Kári's sheepish face eases into a smile
  };
  const B = (k: string) => BEATS[k].f;

  // ---- the Skotlisti, row by row (one shot each) ----
  const ROWS: Row[] = [
    { row: 1, scene: "bord" },
    { row: 2, at: ["þá", 0], scene: "bud" },
    { row: 3, at: ["sóley", 0], scene: "bud", ramp: [B("scan"), A("samkvæmt", 0)] },
    { row: 4, at: ["samkvæmt", 0], scene: "bord" },
    { row: 5, at: ["mánaðamótin", 0], scene: "stofa" },
    { row: 6, at: ["inn", 0], scene: "stofa", swap: B("frys") },
    { row: 7, at: ["bíddu", 0], scene: "stofa", swap: B("hvert") },
    { row: 8, at: ["kári", 0], scene: "stofa" },
    { row: 9, at: ["ekki", 1], scene: "stofa", sunAz: -120 },
    { row: 10, at: ["launaseðillinn", 0], scene: "bord" },
    { row: 11, at: ["hann", 0], scene: "bord" },
    { row: 12, at: ["efst", 0], scene: "bord" },
    { row: 13, at: ["fyrsti", 0], scene: "bord" },
    { row: 14, at: ["fjögur", 2], scene: "bord", inset: true },
    { row: 15, at: ["hjá", 1], scene: "bord" },
    { row: 16, at: ["næst", 0], scene: "bord" },
    { row: 17, at: ["stéttarfélag", 1], scene: "bord" },
    { row: 18, at: ["það", 5], scene: "bud" },
    { row: 19, at: ["síðasti", 0], scene: "bord" },
    { row: 20, at: ["staðgreiðsla", 1], scene: "bord" },
    { row: 21, at: ["skoðum", 0], scene: "bord" },
    { row: 22, at: ["eftir", 0], scene: "bord" },
    { row: 23, at: ["af", 5], scene: "bord" },
    { row: 24, at: ["hundrað", 2], scene: "stofa" },
    { row: 25, at: ["en", 2], scene: "stofa", swap: B("manstu") },
    { row: 26, at: ["hann", 4], scene: "bord" },
    { row: 27, at: ["þannig", 0], scene: "bord" },
    { row: 28, at: ["persónuafslátturinn", 0], scene: "bord" },
    { row: 29, at: ["það", 7], scene: "bord" },
    { row: 30, at: ["það", 8], scene: "bord" },
    { row: 31, at: ["þetta", 0], scene: "bord" },
    { row: 32, at: ["en", 3], scene: "bord" },
    { row: 33, at: ["vinnuveitandinn", 0], scene: "bord" },
    { row: 34, at: ["þannig", 1], scene: "stofa" },
    { row: 35, at: ["nákvæmlega", 0], scene: "bord" },
    { row: 36, at: ["svo", 0], scene: "bord" },
    { row: 37, at: ["af", 9], scene: "bord" },
    { row: 38, at: ["og", 26], scene: "stofa", swap: B("afsokun") },
  ];
  const SHOTS: ShotDef[] = shotsOf(ROWS.map((r) => ({ ...r, light: lightOf(r) })), A, TOTAL);
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;
  /** no crossfades: every cut lands on its word; no flashes or kicks (a calm, teaching chapter) */
  const XFADE: Record<number, number> = {};
  const FLASHES: number[] = [];
  const KICKS: [number, number][] = [];

  // ---- cameras ----
  const S = BUD_SPOTS.soleyTill, R = ROOM_SPOTS;
  const span = (row: number, f: number) => { const s = sh(row); return glide((f - s.a) / Math.max(1, s.b - s.a)); };
  // 2: a slow flight in from the doors, past the produce and the aisles, to the till: Sóley in her vest looks up
  const C2 = (f: number): Shot => {
    const u = span(2, f);
    return { pos: lerp3(inShop([-1.3, 2.1, 5.6]), inShop([4.1, 1.58, 4.1]), u), look: lerp3(inShop([2.3, 1.15, 0.4]), inShop([2.78, 1.16, 0.8]), u), fov: 44 - 6 * u };
  };
  // 3: from the belt's side: the goods riding toward the scanner's red glow, Sóley scanning the milk
  const C3 = (f: number) => dolly(inShop([2.0, 1.62, 3.55]), inShop([2.75, 1.0, 1.2]), pushK(f, sh(3).a, 0.0012), { fov: 40 });
  // 18: Sóley at the till again, square on, the dairy wall and the stockroom door behind her
  const C18 = (f: number) => zoom(inShop([3.05, 1.5, 3.4]), inShop([2.85, 1.2, 0.95]), 36, pushK(f, sh(18).a, 0.0012));
  // 5: Sóley on the sofa, the app opening in her lap; the calendar on the 1st over her
  const C5 = (f: number) => dolly(inRoom([-1.05, 1.2, 1.6]), inRoom([-1.3, 1.12, -2.0]), pushK(f, sh(5).a, 0.0016), { fov: 50 });
  // 6: close on her face and the phone's figure: 386.083 kr.
  const C6 = (f: number) => dolly(inRoom([-0.95, 1.12, 0.05]), inRoom([-1.03, 0.98, -1.72]), pushK(f, sh(6).a, 0.0005), { fov: 48 });
  // 7: lower and wider from the left: Sóley up off the sofa, the phone aloft
  const C7 = (f: number) => dolly(inRoom([-1.95, 1.08, 1.55]), inRoom([-1.55, 1.2, -1.1]), pushK(f, sh(7).a, 0.0010), { fov: 46 });
  // 8: Kári on the armchair's front edge, pointing; the room behind him (the dream in the bubble over his shoulder)
  const C8 = (f: number) => dolly(inRoom([0.55, 1.2, 4.2]), inRoom([0.12, 0.95, 1.4]), pushK(f, sh(8).a, 0.0012), { fov: 42 });
  // 9: from the front right, wide: Amma by the bin with the smoothed-out payslip, the bin at her side, Sóley on the sofa
  const C9 = (f: number) => dolly(inRoom([2.6, 1.35, 2.4]), inRoom([0.68, 0.95, -0.85]), pushK(f, sh(9).a, 0.0005), { fov: 60 });
  // 24: the sofa square on: Sóley's hands on her head, Kári beside her grinning at her
  const C24 = (f: number) => dolly(inRoom([0.75, 1.12, 1.55]), inRoom([-0.8, 0.86, -1.72]), pushK(f, sh(24).a, 0.0014), { fov: 46 });
  // 25: Amma in her armchair, from the front right: knitting, then a finger up
  const C25 = (f: number) => dolly(inRoom([0.85, 1.15, 4.5]), inRoom([0.02, 0.98, 1.66]), pushK(f, sh(25).a, 0.0008), { fov: 36 });
  // 34: close from the right of the coffee table: Sóley looks up from the payslip
  const C34 = (f: number) => dolly(inRoom([-0.25, 1.08, 0.55]), inRoom([-1.15, 0.8, -1.72]), pushK(f, sh(34).a, 0.0009), { fov: 40 });
  // 38: Kári scratching his neck, Amma holding out the biscuits, the window behind them
  const C38 = (f: number) => zoom(inRoom([1.45, 1.3, 2.6]), inRoom([1.95, 0.95, -0.8]), 50, pushK(f, sh(38).a, 0.0016));

  const one = (row: number, s: (f: number) => Shot): [number, Key[]] => [sh(row).id, [{ f: sh(row).a, s }]];
  const CAMS: Record<number, Key[]> = Object.fromEntries([
    one(2, C2), one(3, C3), one(5, C5), one(6, C6), one(7, C7), one(8, C8), one(9, C9), one(18, C18),
    one(24, C24), one(25, C25), one(34, C34), one(38, C38),
  ]);

  // ---- lens: indoors a soft 6-8 on the speaker ----
  const head = (p: V3, dy = 1.15): V3 => at(p, [0, dy, 0]);
  const DOF: Dof[] = [
    { f: sh(2).a, cInf: 6, focus: () => head(S, 1.25) },
    { f: sh(3).a, cInf: 6, focus: () => head(S, 1.15) },
    { f: sh(5).a, cInf: 6, focus: () => head(R.soleySofa, 0.75) },
    { f: sh(6).a, cInf: 8, focus: () => head(R.soleySofa, 0.7) },
    { f: sh(7).a, cInf: 6, focus: () => head(R.soleyUp, 1.2) },
    { f: sh(8).a, cInf: 7, focus: () => head(R.kariChair, 0.7) },
    { f: sh(9).a, cInf: 6, focus: () => head(R.ammaBin, 1.1) },
    { f: sh(18).a, cInf: 7, focus: () => head(S, 1.25) },
    { f: sh(24).a, cInf: 6, focus: () => head(R.soleySofa, 0.7) },
    { f: sh(25).a, cInf: 8, focus: () => head(R.ammaChair, 0.7) },
    { f: sh(34).a, cInf: 7, focus: () => head(R.soleySofa, 0.7) },
    { f: sh(38).a, cInf: 6, focus: () => head(R.kariStand, 1.1) },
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
