// Kafli 4's overlay cues and captions, built from words.json (the pilot's pattern, kafli01/cues.ts). Every cue is a
// reaction to one spoken word: it lands `lead` (0-3) frames before the word's onset and ends on another word (or after
// a fixed run). Overlays.tsx draws the slams, the badges, the stamp, the burst, Kári's inset, the hall's tags and the
// explainer boards from these; the boards time every reveal inside them from their own cues.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { cuesOf, cueLookup, heldCaptions, type Cue, type CueSpec, type HeldChunk } from "../../shared/timeline";
import { FPS } from "./geo";

export type { Cue };
const L = 2; // the house lead: as the captions

const SPECS: CueSpec[] = [
  // the hook: or a fart!
  ["slam", "slam-prump", "prump", 0, L, ["reykjavík", 0, L]],
  // 1930 at Þvottalaugar
  ["badge", "badge-1930", "þrjátíu", 0, L, ["heitt", 0, L]],
  // only about seventy houses
  ["slam", "slam-70", "sjötíu", 0, L, ["og", 2, L]],
  // the town reaches out: 1943
  ["badge", "badge-1943", "bærinn", 0, L, ["nú", 0, L]],
  // row 10: Iceland today: the smoke goes and the houses light one after another on "jarðhiti"
  ["board", "kort", "nú", 0, L, ["bíddu", 0, L]],
  ["board", "kort-hiti", "jarðhiti", 0, L, ["bíddu", 0, L]],
  ["board", "kort-hus", "langflest", 0, L, ["bíddu", 0, L]],
  // row 12: under the land: the magma glows on "kviku", the gas bubbles rise from "lofttegund" into the water and the pipe
  ["board", "kvika", "lyktin", 0, L, ["nefið", 0, L]],
  ["board", "kvika-gas", "lofttegund", 0, L, ["nefið", 0, L]],
  ["board", "kvika-glod", "kviku", 0, L, ["nefið", 0, L]],
  ["board", "kvika-djupt", "djúpt", 0, L, ["nefið", 0, L]],
  // row 13: the giant nose sniffs a tiny cloud ("örlítið"); the green tick and the stamp on "hættulaus"
  ["board", "nef", "nefið", 0, L, ["heita", 0, L]],
  ["board", "nef-sky", "örlítið", 0, L, ["heita", 0, L]],
  ["board", "nef-vatn", "vatninu", 0, L, ["heita", 0, L]],
  ["board", "nef-hak", "hættulaus", 0, L, ["heita", 0, L]],
  ["stamp", "stamp-haettulaus", "hættulaus", 0, L, ["heita", 0, L]],
  // row 14: the energy's thread from the hot rock up the borehole and the pipe into your shower
  ["board", "thradur", "heita", 0, L, ["en", 2, L]],
  ["board", "thradur-orku", "orku", 0, L, ["en", 2, L]],
  ["board", "thradur-inn", "inn", 0, L, ["en", 2, L]],
  // rows 16-17: the star nobody can rub out ("hverfur aldrei"); it changes form: a bolt, an arrow, a heat wave
  ["board", "stjarna", "málið", 0, L, ["hún", 0, L]],
  ["board", "stjarna-strok", "orka", 0, L, ["hún", 0, L]],
  ["board", "stjarna-aldrei", "aldrei", 0, L, ["hún", 0, L]],
  ["board", "form", "hún", 0, L, ["hugsaðu", 0, L]],
  ["board", "form-skiptir", "skiptir", 0, L, ["hugsaðu", 0, L]],
  ["board", "form-form", "form", 0, L, ["hugsaðu", 0, L]],
  // row 20: the hot brakes
  ["burst", "burst-heitar", "hitna", 0, L, ["efst", 0, L]],
  // rows 21-23: the hill and its three meters
  ["board", "metrar", "efst", 0, L, ["vatnsaflsvirkjun", 0, L]],
  ["board", "metrar-stodu", "stöðuorku", 0, L, ["vatnsaflsvirkjun", 0, L]],
  ["board", "metrar-nidur", "leiðinni", 0, L, ["vatnsaflsvirkjun", 0, L]],
  ["board", "metrar-hreyfi", "hreyfiorku", 0, L, ["vatnsaflsvirkjun", 0, L]],
  ["board", "metrar-bremsur", "bremsurnar", 1, L, ["vatnsaflsvirkjun", 0, L]],
  ["board", "metrar-varmi", "varma", 0, L, ["vatnsaflsvirkjun", 0, L]],
  // row 25: the likeness: you at the top = the water in the lake
  ["board", "liking", "vatnið", 3, L, ["í", 10, L]],
  ["board", "liking-lon", "lóninu", 0, L, ["í", 10, L]],
  ["board", "liking-thu", "þú", 1, L, ["í", 10, L]],
  ["board", "liking-efst", "efst", 1, L, ["í", 10, L]],
  ["board", "liking-stodu", "brekkunni", 1, L, ["í", 10, L]],
  // row 26: 400 m down; row 27: higher than five Hallgrímskirkjur (and Kári gapes)
  ["slam", "slam-400", "fjögur", 0, L, ["hærra", 0, L]],
  ["slam", "slam-kirkjur", "fimm", 0, L, ["en", 4, L]],
  ["board", "kari-gapir", "hærra", 0, 0, ["en", 4, L]],
  // row 28: the hall: the moving water turns the machine into electricity
  ["board", "salur-hreyfi", "hreyfiorkunni", 1, L, ["að", 5, L]],
  ["board", "salur-raf", "raforku", 0, L, ["að", 5, L]],
  // row 29: the chain, every arrow ending in heat
  ["board", "kedja", "að", 5, L, ["hún", 2, L]],
  ["board", "kedja-lokum", "lokum", 0, L, ["hún", 2, L]],
  ["board", "kedja-oll", "öll", 0, L, ["hún", 2, L]],
  ["board", "kedja-varma", "varma", 1, L, ["hún", 2, L]],
];

/** every overlay cue, from a word list */
export const build = (W: Word[]): Cue[] => cuesOf(SPECS, W);
export const CUES = build(words as Word[]);
/** the cue with this id (throws on a typo) */
export const cue = cueLookup(CUES);

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights (FÚLEGG, ÞVOTTALAUGUNUM, AUSTURBÆJARSKÓLA, KOLAREYKUR, JARÐHITI, KVIKU,
 *  ORKU, HVERFUR ALDREI, FORM, BREMSIR, STÖÐUORKU, HREYFIORKU, VARMA, VATNSAFLSVIRKJUN, RAFORKU, VARMA, DREIFIST,
 *  FÚLEGGJALYKT). Row 25's STÖÐUORKA is not spoken there: it is the board's yellow tag */
const YELLOW: [string, number][] = [
  ["fúlegg", 0], ["þvottalaugunum", 0], ["austurbæjarskóla", 0], ["kolareykur", 0], ["jarðhiti", 0], ["kviku", 0], ["orku", 0],
  ["hverfur", 0], ["aldrei", 0], ["form", 0], ["bremsir", 0], ["stöðuorku", 0], ["hreyfiorku", 0], ["varma", 0], ["vatnsaflsvirkjun", 0],
  ["raforku", 0], ["varma", 1], ["dreifist", 0], ["fúleggjalykt", 0],
];
/** the question held through the one-second prediction pause (row 19) */
export const PAUSE_Q = "Hvað heldurðu?";
/** the questions on a coloured field, each from its first word until the word after it: Sóley's (row 11, the
 *  Skotlisti's „AF HVERJU?“) and Kári's claim turned to a question (row 15, „HORFIN?“) */
export const FIELDS = [
  { text: "Af hverju?", from: "field-soley", to: "field-soley/b" },
  { text: "Horfin?", from: "field-kari", to: "field-kari/b" },
] as const;
export type K4Chunk = HeldChunk;
/** every word the captions anchor on, by name ([word, nth]; tests/kafli04.story.test.ts snapshots them): the yellow
 *  words, the fields' first and last words, the pause's end and the reveal */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-soley": ["af", 0], "field-soley/b": ["lyktin", 0],
  "field-kari": ["er", 4], "field-kari/b": ["segir", 0],
  "pause/b": ["þær", 0], reveal: ["hitna", 0],
};

/** word-by-word captions: quote marks stripped, no overlaps; the two questions on their fields; the prediction
 *  question held for the second before "Þær hitna" (the spliced pause, in the "?" of "bremsurnar" or after it); HITNA
 *  on its own word (shared/timeline.ts heldCaptions) */
export const captions = (W: Word[]): K4Chunk[] => heldCaptions(W, {
  fps: FPS, yellow: YELLOW,
  fields: FIELDS.map((fd) => ({ text: fd.text, from: CAPTION_ANCHORS[fd.from], to: CAPTION_ANCHORS[fd.to] })),
  pause: { text: PAUSE_Q, until: CAPTION_ANCHORS["pause/b"] },
  reveals: [CAPTION_ANCHORS.reveal],
});
export const CAPTIONS = captions(words as Word[]);
