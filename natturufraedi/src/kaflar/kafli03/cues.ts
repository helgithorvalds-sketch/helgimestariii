// Kafli 3's overlay cues and captions, built from words.json (the pilot's pattern, kafli01/cues.ts). Every cue is a
// reaction to one spoken word: it lands `lead` (0-3) frames before the word's onset and ends on another word (or after
// a fixed run). Overlays.tsx draws the slams, badges, the stamp, the burst, the insets and the explainer boards from
// these; the boards time every reveal inside them from their own cues.
import words from "./words.json";
import { type Word } from "../../shared/timing";
import { cuesOf, cueLookup, heldCaptions, type Cue, type CueSpec, type HeldChunk } from "../../shared/timeline";
import { FPS } from "./geo";

export type { Cue };
const L = 2; // the house lead: as the captions

const SPECS: CueSpec[] = [
  // the hook: a funeral... for a glacier?!
  ["slam", "slam-jokul", "fyrir", 0, L, ["fjallið", 0, L]],
  // 2019 on Ok
  ["badge", "badge-agust", "ágúst", 0, L, ["krakkar", 0, L]],
  // the plaque's bottom line: 415
  ["slam", "slam-415", "fimmtán", 0, L, ["jökull", 0, L]],
  // the cap thins: 2014; no longer a glacier
  ["badge", "badge-2014", "okjökull", 0, L, ["hann", 0, L]],
  ["stamp", "stamp-ekki", "ekki", 0, L, ["en", 1, L]],
  // rows 10-11: the map; Ok goes grey on "byrjunin", every glacier fades over the 200 years
  ["board", "kort", "en", 1, L, ["bíddu", 0, L]],
  ["board", "kort-ok", "byrjunin", 0, L, ["bíddu", 0, L]],
  ["board", "kort-allir", "allir", 0, L, ["bíddu", 0, L]],
  ["badge", "badge-200", "tvö", 1, L, ["bíddu", 0, L]],
  // rows 13-15: a million molecules, 415 of them CO2 (the counter lands on "fimmtán"); back to 280 on "áttatíu" (coal,
  // oil), 415 again by the cut to row 15 ("þeim") and on up from "fjölgar"
  ["board", "ppm", "af", 0, L, ["er", 3, L]],
  ["board", "ppm-milljon", "milljón", 0, L, ["er", 3, L]],
  ["board", "ppm-count", "fjögur", 1, L, ["er", 3, L]],
  ["board", "ppm-415", "fimmtán", 1, L, ["er", 3, L]],
  ["board", "ppm-co2", "koltvíoxíð", 0, L, ["er", 3, L]],
  ["board", "ppm-back", "áður", 0, L, ["er", 3, L]],
  ["board", "ppm-kol", "kolum", 0, L, ["er", 3, L]],
  ["board", "ppm-oliu", "olíu", 0, L, ["er", 3, L]],
  ["board", "ppm-280", "áttatíu", 0, L, ["er", 3, L]],
  ["board", "ppm-aftur", "þeim", 0, L, ["er", 3, L]],
  ["board", "ppm-fjolgar", "fjölgar", 0, L, ["er", 3, L]],
  // row 17: the ozone layer stops the sunburn arrows; Kári gapes
  ["board", "oson", "nei", 0, L, ["málið", 0, L]],
  ["board", "oson-lag", "ósonlagið", 0, L, ["málið", 0, L]],
  ["board", "oson-vorn", "sólarvörn", 0, L, ["málið", 0, L]],
  ["board", "kari-hissa", "nei", 0, 0, ["ósonlagið", 0, L]],
  // rows 18-20: the greenhouse: the clear layer; sunlight in, heat out; held and sent back
  ["board", "hjup", "málið", 0, L, ["þær", 1, L]],
  ["board", "hjup-co2", "koltvíoxíð", 1, L, ["þær", 1, L]],
  ["board", "hjup-lag", "gróðurhúsalofttegund", 0, L, ["þær", 1, L]],
  ["board", "hjup-sol", "sólin", 0, L, ["þær", 1, L]],
  ["board", "hjup-hitar", "hitar", 0, L, ["þær", 1, L]],
  ["board", "hjup-ut", "sendir", 0, L, ["þær", 1, L]],
  ["board", "hjup-halda", "halda", 0, L, ["þær", 1, L]],
  ["board", "hjup-tag", "gróðurhúsaáhrif", 0, L, ["þær", 1, L]],
  // row 22: the thermal camera's view
  ["board", "hitamynd", "sængin", 1, L, ["jörðin", 1, L]],
  // rows 23-26: the likeness; the duvet pulled off; the freezer; -18
  ["board", "liking", "jörðin", 1, L, ["sængin", 3, L]],
  ["board", "liking-thu", "þú", 0, L, ["sængin", 3, L]],
  ["board", "liking-loft", "lofttegundirnar", 0, L, ["sængin", 3, L]],
  ["board", "liking-saeng", "sængin", 2, L, ["sængin", 3, L]],
  ["board", "liking-meira", "meira", 0, L, ["sængin", 3, L]],
  ["board", "liking-co2", "koltvíoxíð", 2, L, ["sængin", 3, L]],
  ["board", "spa", "hvað", 1, L, ["hún", 1, L]],
  ["board", "liking-pull", "enga", 0, L, ["sængin", 3, L]],
  ["board", "kista", "hún", 1, L, ["sængin", 3, L]],
  ["burst", "burst-frysti", "frystikista", 0, L, 34],
  ["board", "kari-skelfur", "yrði", 0, L, ["átján", 0, L]],
  ["board", "frost", "átján", 0, L, ["sængin", 3, L]],
  ["board", "frost-kista", "meðaltali", 0, L, ["sængin", 3, L]],
  ["slam", "slam-18", "frost", 0, L, ["sængin", 3, L]],
];

/** every overlay cue, from a word list */
export const build = (W: Word[]): Cue[] => cuesOf(SPECS, W);
export const CUES = build(words as Word[]);
/** the cue with this id (throws on a typo) */
export const cue = cueLookup(CUES);

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights (JARÐARFÖR, SKJÖLD, JÖKULLINN, SKRÍÐA, BYRJUNIN, KOLTVÍOXÍÐ,
 *  FJÖLGAR, SÓLARVÖRN, GRÓÐURHÚSALOFTTEGUND, GRÓÐURHÚSAÁHRIF, SÆNGIN, HELDUR, KOLTVÍOXÍÐ, GÓÐ, OF ÞYKKA, BRÁÐNA, TIL
 *  ÞÍN, ÞÚ); SKRÍÐA is spoken "skríður" */
const YELLOW: [string, number][] = [
  ["jarðarför", 0], ["skjöld", 0], ["jökullinn", 0], ["skríður", 0], ["byrjunin", 0], ["koltvíoxíð", 0], ["fjölgar", 0],
  ["sólarvörn", 0], ["gróðurhúsalofttegund", 0], ["gróðurhúsaáhrif", 0], ["sængin", 0], ["heldur", 0], ["koltvíoxíð", 2],
  ["góð", 0], ["of", 1], ["þykka", 0], ["bráðna", 0], ["til", 2], ["þín", 1], ["þú", 1],
];
/** the question held through the one-second prediction pause (row 24) */
export const PAUSE_Q = "Hvað heldurðu?";
/** Sóley's question on a coloured field (row 12; the Skotlisti's „HVAÐ ÞÝÐIR 415?“), from its first word until the word
 *  after it */
export const FIELDS = [{ text: "Hvað þýðir 415?", from: "field-soley", to: "field-soley/b" }] as const;
export type K3Chunk = HeldChunk;
/** every word the captions anchor on, by name ([word, nth]; tests/kafli03.story.test.ts snapshots them): the yellow
 *  words, the field's first and last words, the pause's end and the reveal */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-soley": ["hvað", 0], "field-soley/b": ["af", 0],
  "pause/b": ["hún", 1], reveal: ["frystikista", 0],
};

/** word-by-word captions: quote marks stripped, no overlaps; Sóley's question on its field; the prediction question
 *  held for the second before "Hún yrði" (the spliced pause, in the "?" of "sæng" or after it); FRYSTIKISTA on its own
 *  word (shared/timeline.ts heldCaptions) */
export const captions = (W: Word[]): K3Chunk[] => heldCaptions(W, {
  fps: FPS, yellow: YELLOW,
  fields: FIELDS.map((fd) => ({ text: fd.text, from: CAPTION_ANCHORS[fd.from], to: CAPTION_ANCHORS[fd.to] })),
  pause: { text: PAUSE_Q, until: CAPTION_ANCHORS["pause/b"] },
  reveals: [CAPTION_ANCHORS.reveal],
});
export const CAPTIONS = captions(words as Word[]);
