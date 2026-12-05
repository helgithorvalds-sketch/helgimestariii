// Timeline of Auraráð Kafli 4 (Af hverju borgum við í lífeyrissjóð?): the Skotlisti (handrit/kafli-04.md, 39 rows) as
// shots timed to the narration's word onsets (words.json), the world's ramps (the snowball's roll, the age signs
// springing up, the calendar flipping) and the faces on their words, and the cameras in the shared camera grammar
// (shared/camera.ts: hard cuts on the word, every hold creeps in), each 3D shot with its own lens key (the daylight
// pack's depth of field on the hill, a soft one indoors). Nothing here is typed in as a frame number: build(words)
// derives every boundary, beat, ramp and camera key from a word (shared/timeline.ts: frameOf(wordAt(words, word, nth))
// - lead), so a re-timed narration re-times the film. 3D shots render the world (world.ts: Amma's living room, the
// snowy hill below Esja); "bord" shots are the flat explainer boards (Overlays.tsx, boards/) with no 3D layer: more
// than half the chapter. The world's contract lives in geo.ts and is re-exported from here.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { at, cameras, dolly, pushK, type Key, type Shot } from "../../shared/camera";
import { anchors, lookups, shotsOf, type Beat, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, lightOf, stateOf, ROOM_SPOTS, VASE, inRoom, ballAt, ballR, GENERATIONS, MANY_END, type V3 } from "./geo";
export * from "./geo";
export { TAIL } from "../../shared/timeline";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light"> & { at?: [string, number] };
export type Timeline = ChapterTimeline<ShotDef>;
const mid = (a: V3, b: V3, d: V3 = [0, 0, 0]): V3 => at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], d);

/** the whole timeline from a word list (seconds): shots, beats, ramps, cameras, lens */
export function build(W: Word[]): Timeline {
  const { A, beat, TOTAL } = anchors(W);
  const BEATS: Record<string, Beat> = {
    peningar: beat("peningar", 0),     // row 4: "samt koma peningar": Amma puts down her knitting, her phone up
    heldur: beat("heldur", 0),         // row 5: "heldur áfram": the calendar starts flipping
    aevi: beat("ævi", 0),              // row 5: "alla ævi": ... and keeps on
    hvernig: beat("hvernig", 0),       // row 12: Kári uncrosses his arms and leans in
    rullar: beat("rúllar", 0),         // row 14: the snowball sets off
    festist: beat("hann", 5),          // row 14: "... festist við hann": rolling fast now
    brekkan: beat("brekkan", 0),       // row 18: the first age sign springs up ...
    timinn: beat("tíminn", 0),         // row 18: ... the last
    tiu: beat("tíu", 0),               // row 23: "eftir tíu ár": the ball passes the 27 sign
    thrjatiu: beat("þrjátíu", 0),      // row 23: "eftir þrjátíu ár": the 47 sign
    sjo: beat("sjö", 0),               // row 24: "sextíu og sjö ára": it stops by the 67 sign
    sjalf: beat("sjálf", 0),           // row 36: "hver kynslóð fyrir sig sjálf": every generation's ball comes to rest
    lengur: beat("lengur", 1),         // row 26: "því lengur ...": Kári grins
    brosir: beat("brosir", 0),         // row 39: "Hún brosir": Kári smiles with her
  };
  const B = (k: string) => BEATS[k].f;

  // ---- the Skotlisti, row by row (one shot each) ----
  const ROWS: Row[] = [
    { row: 1, scene: "bord" },
    { row: 2, at: ["en", 0], scene: "bord" },
    { row: 3, at: ["amma", 0], scene: "stofa" },
    { row: 4, at: ["nú", 0], scene: "stofa", swap: B("peningar") },
    { row: 5, at: ["og", 1], scene: "stofa", ramp: [B("heldur"), B("aevi")] },
    { row: 6, at: ["þessar", 0], scene: "bord" },
    { row: 7, at: ["já", 0], scene: "stofa" },
    { row: 8, at: ["þetta", 0], scene: "stofa" },
    { row: 9, at: ["íslensku", 0], scene: "bord" },
    { row: 10, at: ["það", 1], scene: "bord" },
    { row: 11, at: ["miðað", 0], scene: "bord" },
    { row: 12, at: ["en", 5], scene: "stofa", swap: B("hvernig") },
    { row: 13, at: ["ímyndaðu", 0], scene: "brekka", ball: 0, sunEl: 48 }, // a higher sun on the close ball: the low one cast a fin of shadow beside it
    { row: 14, at: ["en", 6], scene: "brekka", ramp: [B("rullar"), B("festist")], run: [0, 0.6], ease: "in", sunEl: 48 },
    { row: 15, at: ["lífeyrissjóður", 1], scene: "bord" },
    { row: 16, at: ["þú", 1], scene: "bord" },
    { row: 17, at: ["samtals", 1], scene: "bord" },
    { row: 18, at: ["brekkan", 0], scene: "brekka", ball: 0, ramp: [B("brekkan"), B("timinn")], signs: true },
    { row: 19, at: ["sjóðurinn", 0], scene: "bord" },
    { row: 20, at: ["ávöxtunin", 0], scene: "bord" },
    { row: 21, at: ["skoðum", 1], scene: "bord" },
    { row: 22, at: ["lífeyrissjóðir", 0], scene: "bord" },
    // the ball passes the 27 sign on "tíu" and the 47 sign on "þrjátíu", rolling on at that speed
    { row: 23, at: ["eftir", 1], scene: "brekka", ramp: [B("tiu"), B("thrjatiu")], run: [0.3, 0.62], ease: "lin", sunEl: 42 }, // shorter sign shadows: at 22 the passed signs threw long hard wedges into the frame
    { row: 24, at: ["og", 14], scene: "brekka", run: [0.86, 1], ease: "out" },
    { row: 25, at: ["þannig", 0], scene: "stofa" },
    { row: 26, at: ["einmitt", 0], scene: "stofa", swap: B("lengur") },
    { row: 27, at: ["en", 7], scene: "bord" },
    { row: 28, at: ["það", 4], scene: "bord" },
    { row: 29, at: ["ef", 0], scene: "bord" },
    { row: 30, at: ["ef", 1], scene: "bord" },
    { row: 31, at: ["og", 18], scene: "stofa" },
    { row: 32, at: ["en", 8], scene: "stofa" },
    { row: 33, at: ["ástæðan", 0], scene: "bord" },
    { row: 34, at: ["eftir", 3], scene: "bord" },
    { row: 35, at: ["ef", 2], scene: "bord" },
    { row: 36, at: ["þess", 0], scene: "brekka", run: [MANY_END - 0.07, MANY_END], ease: "out", many: true, sunEl: 48 }, // every generation rolls; a higher sun keeps the off-frame posts' shadows out
    { row: 37, at: ["svo", 0], scene: "bord" },
    { row: 38, at: ["þú", 8], scene: "bord" },
    { row: 39, at: ["og", 23], scene: "stofa", swap: B("brosir") },
  ];
  const SHOTS: ShotDef[] = shotsOf(ROWS.map((r) => ({ ...r, light: lightOf(r) })), A, TOTAL);
  const sh = (row: number) => SHOTS.find((s) => s.row === row)!;
  // row 24 comes to rest by the 67 sign on "sjö": its ramp from its own cut
  { const s = sh(24); s.ramp = [s.a, B("sjo")]; }
  // row 36: every generation's ball rolls from the cut, coming to rest on "sjálf"
  { const s = sh(36); s.ramp = [s.a, B("sjalf")]; }
  /** no crossfades: every cut lands on its word; no flashes or kicks (a calm, teaching chapter) */
  const XFADE: Record<number, number> = {};
  const FLASHES: number[] = [];
  const KICKS: [number, number][] = [];

  // ---- cameras ----
  const R = ROOM_SPOTS, run = (row: number, f: number) => stateOf(sh(row), f).run;
  const C: Record<number, (f: number) => Shot> = {
    // 3: Amma on the sofa, just retired, her colleagues' bouquet and card on the coffee table in front of her
    3: (f) => dolly(inRoom([-0.72, 1.28, 2.9]), inRoom([-0.76, 0.97, -1.456]), pushK(f, sh(3).a, 0.0006), { fov: 46 }),
    // 4: from the front left, Amma knitting under the wall calendar (on the 1st); her phone up on "peningar"
    4: (f) => dolly(inRoom([-0.37, 1.32, 2.225]), inRoom([-0.904, 1.35, -2.045]), pushK(f, sh(4).a, 0.0006), { fov: 44 }),
    // 5: up on the calendar flipping month after month, Amma's smile under it
    5: (f) => dolly(inRoom([-0.75, 1.42, 0.9]), inRoom([-1.121, 1.15, -2.315]), pushK(f, sh(5).a, 0.0008), { fov: 48 }),
    // 7: Kári leaning back in the armchair, arms crossed: from the front, the sofa behind him
    7: (f) => dolly(inRoom([0.4, 1.22, 3.85]), inRoom([-0.029, 0.8, 1.115]), pushK(f, sh(7).a, 0.0006), { fov: 46 }),
    // 8: Amma putting on her glasses, Sóley grinning beside her on the sofa
    8: (f) => dolly(inRoom([-0.525, 1.22, 2.047]), inRoom([-0.8, 0.875, -1.84]), pushK(f, sh(8).a, 0.0006), { fov: 48 }),
    // 12: Kári in the armchair from the front left, closer: he uncrosses his arms and leans in on "hvernig"
    12: (f) => dolly(inRoom([-0.463, 1.12, 3.523]), inRoom([0.02, 0.755, 1.43]), pushK(f, sh(12).a, 0.0008), { fov: 48 }),
    // 13: close on the hilltop, a little above: the little snowball in the mittens fills a third of the frame's width,
    //     above the captions
    13: (f) => dolly(at(ballAt(0), [0.3, 0.45, 1.7]), at(ballAt(0), [0, 0.02, 0]), pushK(f, sh(13).a, 0.0006), { fov: 40 }),
    // 14: just ahead of the ball and a little above it, looking up the slope at it as it sets off toward the lens (its
    //     faint groove behind it), backing away with it as it grows, the ball above the captions
    14: (f) => { const s = run(14, f), p = ballAt(s), r = ballR(s), d = 1.0 + 3.4 * r; return { pos: at(p, [0.06 * d, -0.5 * r - 0.05 * d + 0.6, 1.2 * d]), look: at(p, [-0.1 * d, -0.5 * r - 0.15 * d, -d]), fov: 46 }; },
    // 18: low beside the run-out, up the slope to the little ball at the top; the age signs spring up one by one,
    //     drawn flat over it (boards/skilti.tsx: from here the crest hides the 17 and 27 signs)
    18: (f) => dolly([5.6, 2.0, 5], [2.4, 2.6, -30], pushK(f, sh(18).a, 0.0012), { fov: 40 }),
    // 23: ahead of the ball, wide and high on its left as it rolls on down past the 27 and 47 signs, the lens keeping
    //     pace, the ball above the captions; each sign passes through the frame and is out of it by the cut (the badges
    //     carry the two signs' sums)
    23: (f) => { const s = run(23, f), p = ballAt(s), r = ballR(s), d = 2.2 + 4.2 * r; return { pos: at(p, [-0.9 * d, 0.5 * d + 0.3, 1.0 * d]), look: at(p, [0.45 * d, -0.3 * r, -0.5 * d]), fov: 54 }; },
    // 24: the run-out: the huge ball rolls in and stops by the 67 sign
    24: (f) => dolly(at(ballAt(1), [5.0, -0.2, 23]), at(ballAt(1), [1.2, 0.7, 0]), pushK(f, sh(24).a, 0.0012), { fov: 46 }),
    // 25: close on Kári on the armchair's edge, leaning in with his question (held through the pause)
    25: (f) => dolly(inRoom([0.75, 1.05, 3.635]), inRoom([0, 0.785, 1.43]), pushK(f, sh(25).a, 0.0006), { fov: 46 }),
    // 26: the two of them: Kári in the armchair in front on the right, Amma on the sofa behind him nodding
    26: (f) => dolly(inRoom([1.99, 1.25, 4.159]), inRoom([-0.322, 0.768, 0.696]), pushK(f, sh(26).a, 0.0006), { fov: 48 }),
    // 31: Amma from the front left, laughing, her coffee cup raised
    31: (f) => dolly(inRoom([-1.3, 1.22, 0.55]), inRoom([-0.949, 0.805, -1.729]), pushK(f, sh(31).a, 0.0008), { fov: 46 }),
    // 32: Kári shrugging in the armchair, looking round at Amma behind him
    32: (f) => dolly(inRoom([0.75, 1.2, 3.55]), inRoom([-0.2, 0.7, 0.6]), pushK(f, sh(32).a, 0.0006), { fov: 50 }),
    // 36: the broad slope from a raised lens far down the run-out, tilted down onto it: every generation rolling its own
    //     ball, side by side (no age signs here: geo.ts stateOf)
    36: (f) => dolly([4, 10, 26], [0, 6, -20], pushK(f, sh(36).a, 0.0006), { fov: 42 }),
    // 39: Amma with the old photo of herself young, Kári beside her on the sofa
    39: (f) => dolly(inRoom([-0.785, 1.15, 1.852]), inRoom([-0.635, 0.675, -1.84]), pushK(f, sh(39).a, 0.0005), { fov: 52 }),
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(Object.entries(C).map(([row, s]) => [sh(+row).id, [{ f: sh(+row).a, s }]]));

  // ---- lens: the hill the daylight pack's on the ball; the room a soft 6-8 on the speaker ----
  const head = (p: V3, dy: number): V3 => at(p, [0, dy, 0]);
  const ballF = (row: number) => (f: number) => ballAt(run(row, f));
  const DOF: Dof[] = [
    { f: sh(3).a, cInf: 6, focus: () => head(R.amma, 0.75) },
    { f: sh(4).a, cInf: 6, focus: () => head(R.amma, 0.75) },
    { f: sh(5).a, cInf: 6, focus: () => inRoom([-1.55, 1.7, -2.4]) },
    { f: sh(7).a, cInf: 6, focus: () => head(R.kariChair, 0.7) },
    { f: sh(8).a, cInf: 6, focus: () => mid(R.amma, R.soley, [0, 0.8, 0]) },
    { f: sh(12).a, cInf: 7, focus: () => head(R.kariEdge, 0.7) },
    daylightDof(sh(13).a, ballF(13)),
    daylightDof(sh(14).a, ballF(14)),
    daylightDof(sh(18).a, () => [3.8, 1.5, -6], "ground", 6),
    daylightDof(sh(23).a, ballF(23)),
    daylightDof(sh(24).a, (f) => at(ballF(24)(f), [0, 0, ballR(run(24, f))])),
    { f: sh(25).a, cInf: 8, focus: () => head(R.kariEdge, 0.7) },
    { f: sh(26).a, cInf: 5, focus: () => mid(R.amma, R.kariChair, [0, 0.75, 0]) },
    { f: sh(31).a, cInf: 7, focus: () => head(R.amma, 0.75) },
    { f: sh(32).a, cInf: 6, focus: () => head(R.kariChair, 0.7) },
    daylightDof(sh(36).a, () => ballAt(GENERATIONS[0].s, GENERATIONS[0].x)),
    { f: sh(39).a, cInf: 6, focus: () => mid(R.amma, R.kariSofa, [0, 0.8, 0]) },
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
