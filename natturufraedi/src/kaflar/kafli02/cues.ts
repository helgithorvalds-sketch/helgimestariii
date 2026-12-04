// Kafli 2's overlay cues and captions, built from words.json (the pilot's pattern, kafli01/cues.ts). Every cue is a
// reaction to one spoken word: it lands `lead` (0-3) frames before the word's onset and ends on another word (or after
// a fixed run). Overlays.tsx draws the slams, badges, bursts, the stamp, the insets and the explainer boards from these;
// the boards time every reveal inside them from their own cues.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { cuesOf, cueLookup, heldCaptions, type Cue, type CueSpec, type HeldChunk } from "../../shared/timeline";
import { FPS } from "./geo";

export type { Cue };
const L = 2; // the house lead: as the captions

const SPECS: CueSpec[] = [
  // the hook: BÚMM as the flood snatches the bridge; a bridge?!
  ["burst", "burst-bumm", "hrifsaði", 0, L, 18],
  ["slam", "slam-bru", "brú", 0, L, ["skeiðarársandur", 0, L]],
  // 1996: the month; five weeks under the ice (the calendar's pages turn); it bursts out
  ["badge", "badge-nov", "nóvember", 0, L, ["eldgos", 0, L]],
  ["badge", "badge-weeks", "fimm", 0, L, ["en", 0, L]],
  ["burst", "burst-brystur", "brýst", 0, L, 20],
  // rows 8-9: the counter rolls to 50,000 tonnes while a stopwatch counts one second; 20 Olympic pools a second
  ["board", "tonn", "þegar", 0, L, ["það", 1, L]],
  ["board", "tonn-count", "fimmtíu", 0, L, ["það", 1, L]],
  ["board", "tonn-tick", "sekúndu", 0, L, ["það", 1, L]],
  ["slam", "slam-tonn", "tonn", 0, L, ["það", 1, L]],
  ["board", "laugar", "það", 1, L, ["ísjakar", 0, L]],
  ["board", "laugar-20", "tuttugu", 0, L, ["ísjakar", 0, L]],
  ["slam", "slam-20", "ólympíulaugar", 0, L, ["ísjakar", 0, L]],
  // row 11: the bridge is gone
  ["stamp", "stamp-horfin", "hverfur", 0, L, ["bíddu", 0, L]],
  // rows 13-15: the river's section: fast water carries ice, rock and sand; twice as fast; 64 times heavier
  ["board", "farvegur", "málið", 0, L, ["þegar", 1, L]],
  ["board", "farvegur-flow", "hratt", 0, L, ["þegar", 1, L]],
  ["board", "farvegur-is", "ís", 0, L, ["þegar", 1, L]],
  ["board", "farvegur-grjot", "grjót", 0, L, ["þegar", 1, L]],
  ["board", "farvegur-sand", "sand", 0, L, ["þegar", 1, L]],
  ["board", "farvegur-2x", "tvöfalt", 0, L, ["þegar", 1, L]],
  ["slam", "slam-2x", "tvöfalt", 0, L, ["getur", 0, L]],
  ["board", "farvegur-roll", "velt", 0, L, ["þegar", 1, L]],
  ["board", "farvegur-64", "sextíu", 0, L, ["þegar", 1, L]],
  ["slam", "slam-64x", "sextíu", 0, L, ["þegar", 1, L]],
  ["board", "kari-gapir", "þyngri", 0, L, ["þegar", 1, L]],
  // row 16: water, ice or wind carry material away: ROF
  ["board", "rof", "þegar", 1, L, ["en", 1, L]],
  ["board", "rof-vatn", "vatn", 2, L, ["en", 1, L]],
  ["board", "rof-is", "ís", 1, L, ["en", 1, L]],
  ["board", "rof-vindur", "vindur", 0, L, ["en", 1, L]],
  ["board", "rof-carry", "flytur", 0, L, ["en", 1, L]],
  ["board", "rof-tag", "rof", 0, L, ["en", 1, L]],
  // row 19: the rock breaks
  ["burst", "burst-krakk", "brýtur", 1, L, 35],
  // row 21: after the pause, the reveal
  ["burst", "burst-farm", "missir", 0, L, 35],
  // row 22: grains settle into a layer: SET
  ["board", "set", "grjótið", 1, L, ["þetta", 0, L]],
  ["board", "set-sand", "sandurinn", 0, L, ["þetta", 0, L]],
  ["board", "set-tag", "set", 0, L, ["þetta", 0, L]],
  // row 24: Sóley nods
  ["board", "soley-kinkar", "skjóli", 0, L, ["vindurinn", 1, L]],
  // row 25: the drift is the sediment
  ["board", "likning", "vindurinn", 1, L, ["og", 8, L]],
  ["board", "likning-vindur", "flóðið", 1, L, ["og", 8, L]],
  ["board", "likning-snjor", "sandurinn", 1, L, ["og", 8, L]],
  ["board", "likning-skafl", "setið", 0, L, ["og", 8, L]],
];

/** every overlay cue, from a word list */
export const build = (W: Word[]): Cue[] => cuesOf(SPECS, W);
export const CUES = build(words as Word[]);
/** the cue with this id (throws on a typo) */
export const cue = cueLookup(CUES);

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights (FLÓÐ, ELDGOS, HELDUR, ÍSJAKAR, FRÝS, VEÐRUN, SKAFL, SETI, FLÓÐ),
 *  the íðorð (rof, veðrun, set) and the numbers */
const YELLOW: [string, number][] = [
  ["flóð", 0], ["nítján", 0], ["hundruð", 0], ["níutíu", 0], ["sex", 0], ["eldgos", 0], ["fimm", 0], ["vikur", 0],
  ["heldur", 0], ["fimmtíu", 0], ["þúsund", 0], ["tonn", 0], ["tuttugu", 0], ["ísjakar", 0], ["tvöfalt", 0],
  ["sextíu", 0], ["fjórum", 0], ["rof", 0], ["frýs", 0], ["veðrun", 0], ["set", 0], ["skafl", 0], ["setið", 0], ["seti", 0], ["flóð", 2],
];
/** the question held through the one-second prediction pause (row 20) */
export const PAUSE_Q = "Hvað heldurðu?";
/** the two questions on a coloured field (like the Geysir short's "SÁPA?"): Kári's (row 12) and Sóley's (row 17), each
 *  from its first word until the word after it */
export const FIELDS = [
  { text: "Vatn er mjúkt?", from: "field-kari", to: "field-kari/b" },
  { text: "Hvaðan?", from: "field-soley", to: "field-soley/b" },
] as const;
export type K2Chunk = HeldChunk;
/** every word the captions anchor on, by name ([word, nth]; tests/kafli02.story.test.ts snapshots them): the yellow
 *  words, the fields' first and last words, the pause's end and the reveal */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-kari": ["vatn", 0], "field-kari/b": ["hvernig", 0], "field-soley": ["en", 1], "field-soley/b": ["úr", 0],
  "pause/b": ["það", 7], reveal: ["missir", 0],
};

/** word-by-word captions: quote marks stripped, no overlaps; the two questions on their fields; the prediction
 *  question held for the second before "Það missir" (the spliced pause, in the "?" of "sér" or after it); MISSIR on its
 *  own word (shared/timeline.ts heldCaptions) */
export const captions = (W: Word[]): K2Chunk[] => heldCaptions(W, {
  fps: FPS, yellow: YELLOW,
  fields: FIELDS.map((fd) => ({ text: fd.text, from: CAPTION_ANCHORS[fd.from], to: CAPTION_ANCHORS[fd.to] })),
  pause: { text: PAUSE_Q, until: CAPTION_ANCHORS["pause/b"] },
  reveals: [CAPTION_ANCHORS.reveal],
});
export const CAPTIONS = captions(words as Word[]);
