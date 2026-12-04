// Auraráð Kafli 1's overlay cues and captions, built from words.json (the pilot's pattern, natturufraedi kafli01 and
// kafli02 cues.ts). Every cue is a reaction to one spoken word: it lands `lead` (0-3) frames before the word's onset
// and ends on another word (or after a fixed run). Overlays.tsx draws the slams, the street's service chips and the
// explainer boards from these; the boards time every step inside them from their own cues, so each diagram builds on
// the words that explain it.
import words from "./words.json";
import { captionChunks, frameOf, wordAt, type Chunk, type Word } from "../../shared/timing";
import { captionDefaults, cuesOf, cueLookup, type Cue, type CueSpec } from "../../shared/timeline";
import { FPS } from "./geo";

export type { Cue };
const L = 2; // the house lead: as the captions

const SPECS: CueSpec[] = [
  // row 3: the game's price
  ["slam", "slam-10000", "tíu", 0, L, ["hluti", 0, L]],
  // row 4: the 10.000 kr. note splits: 8.065 kr. to the shop, 1.935 kr. to the state
  ["board", "skipting", "hluti", 0, L, ["þetta", 0, L]],
  ["board", "skipting-split", "peningunum", 0, L, ["þetta", 0, L]],
  ["board", "skipting-rikid", "fer", 1, L, ["þetta", 0, L]],
  ["slam", "slam-1935", "ríkisins", 0, L, ["þetta", 0, L]],
  // row 5: the game's price tag; its lid lifts: VSK 24 % inside the price
  ["board", "verdmidi", "þetta", 0, L, ["þú", 2, L]],
  ["board", "verdmidi-nafn", "virðisaukaskattur", 0, L, ["þú", 2, L]],
  ["board", "verdmidi-lok", "innifalinn", 0, L, ["þú", 2, L]],
  ["board", "verdmidi-vorur", "flestum", 0, L, ["þú", 2, L]],
  // row 7: three more price tags, each on its word, each lid lifting
  ["board", "thrir", "það", 1, L, ["bíddu", 0, L]],
  ["board", "thrir-heyrnartol", "heyrnartól", 0, L, ["bíddu", 0, L]],
  ["board", "thrir-skor", "fótboltaskó", 0, L, ["bíddu", 0, L]],
  ["board", "thrir-hamborgari", "hamborgara", 0, L, ["bíddu", 0, L]],
  // rows 10-13: the class pizza, one pupil's huge bill, everyone's coins into the shared pot, the pot turns into the
  // state's coffer and pays for services
  ["board", "pitsa", "ímyndaðu", 0, L, ["til", 2, L]],
  ["board", "pitsa-bekkur", "bekkurinn", 0, L, ["til", 2, L]],
  ["board", "pitsa-inn", "pítsu", 0, L, ["til", 2, L]],
  ["board", "pitsa-einn", "einn", 0, L, ["til", 2, L]],
  ["board", "pitsa-reikningur", "borga", 1, L, ["til", 2, L]],
  ["slam", "slam-dyrt", "ansi", 0, L, ["en", 1, L]],
  ["board", "pitsa-allir", "allir", 0, L, ["til", 2, L]],
  ["board", "pitsa-mynt", "smá", 0, L, ["til", 2, L]],
  ["board", "pitsa-pottur", "pott", 0, L, ["til", 2, L]],
  ["board", "pitsa-borda", "borða", 0, L, ["til", 2, L]],
  ["board", "pitsa-skattar", "skattar", 0, L, ["til", 2, L]],
  ["board", "pitsa-rikid", "leggjum", 0, L, ["til", 2, L]],
  ["board", "pitsa-ut", "notaðir", 0, L, ["til", 2, L]],
  ["board", "pitsa-thjonusta", "þjónustu", 1, L, ["til", 2, L]],
  // row 14: the services along the street, each chip on its word
  ["board", "gata-skoli", "skóla", 0, L, ["hugsaðu", 0, L]],
  ["board", "gata-sjukrahus", "sjúkrahús", 0, L, ["hugsaðu", 0, L]],
  ["board", "gata-logregla", "lögreglu", 0, L, ["hugsaðu", 0, L]],
  ["board", "gata-slokkvilid", "slökkvilið", 0, L, ["hugsaðu", 0, L]],
  ["board", "gata-vegir", "vegi", 0, L, ["hugsaðu", 0, L]],
  ["board", "gata-ljos", "götulýsingu", 0, L, ["hugsaðu", 0, L]],
  // rows 15-17: the bike: the skid, the arm in a sling; the hospital: the x-ray, the cast; the bill, mostly paid by
  // the shared tax money
  ["board", "hjol", "hugsaðu", 0, L, ["en", 2, L]],
  ["board", "hjol-dettur", "dettir", 0, L, ["en", 2, L]],
  ["board", "hjol-fatli", "handlegginn", 0, L, ["en", 2, L]],
  ["board", "hjol-sjukrahus", "sjúkrahús", 1, L, ["en", 2, L]],
  ["board", "hjol-rontgen", "myndatöku", 0, L, ["en", 2, L]],
  ["board", "hjol-gifs", "meðferð", 0, L, ["en", 2, L]],
  ["board", "hjol-reikningur", "kostnaðinn", 0, L, ["en", 2, L]],
  ["board", "hjol-strik", "stórum", 0, L, ["en", 2, L]],
  ["board", "hjol-skattpeningar", "skattpeningum", 0, L, ["en", 2, L]],
  // rows 19-23: income tax: the word, 400.000 kr. and the scissors, the brackets as stairs, the lowest step, the sum
  ["slam", "slam-tekjuskattur", "tekjuskattur", 0, L, ["segjum", 0, L]],
  ["board", "threp", "hann", 4, L, ["bíddu", 1, L]],
  ["board", "threp-bunki", "fjögur", 0, L, ["á", 4, L]],
  ["slam", "slam-400", "fjögur", 0, L, ["ríkið", 0, L]],
  ["board", "threp-skaeri", "ríkið", 0, L, ["á", 4, L]],
  ["board", "threp-sneid", "tekjuskatt", 0, L, ["á", 4, L]],
  ["board", "threp-troppur", "á", 4, L, ["ef", 2, L]],
  ["board", "threp-threpin", "skattþrepum", 0, L, ["ef", 2, L]],
  ["board", "threp-fylla", "hærri", 0, L, ["ef", 2, L]],
  ["board", "threp-yfir", "yfir", 0, L, ["ef", 2, L]],
  ["board", "threp-2026", "árið", 0, L, ["ef", 2, L]],
  ["board", "threp-laegsta", "lægsta", 0, L, ["ef", 2, L]],
  ["slam", "slam-3149", "þrjátíu", 0, L, ["ef", 2, L]],
  ["board", "threp-daemi", "ef", 2, L, ["bíddu", 1, L]],
  ["board", "threp-prosent", "þrjátíu", 1, L, ["bíddu", 1, L]],
  ["board", "threp-laun", "fjögur", 1, L, ["bíddu", 1, L]],
  ["board", "threp-utkoma", "tæplega", 0, L, ["bíddu", 1, L]],
  ["slam", "slam-126", "hundrað", 0, L, ["bíddu", 1, L]],
  // rows 26-30: the personal allowance: the shield in front of the tax column, 72.492 kr. a month, the credit card,
  // the example again: 125.960 minus 72.492 leaves about 53.000
  ["board", "afslattur", "persónuafsláttur", 0, L, ["þannig", 2, L]],
  ["board", "afslattur-skjoldur", "skattaafsláttur", 0, L, ["þannig", 2, L]],
  ["board", "afslattur-laekka", "lækka", 0, L, ["þannig", 2, L]],
  ["slam", "slam-72492", "sjötíu", 0, L, ["hugsaðu", 1, L]],
  ["board", "afslattur-inneign", "inneign", 0, L, ["þannig", 2, L]],
  ["board", "afslattur-moti", "móti", 0, L, ["þannig", 2, L]],
  ["board", "afslattur-daemi", "skoðum", 0, L, ["þannig", 2, L]],
  ["board", "afslattur-laun", "fjögur", 3, L, ["þannig", 2, L]],
  ["board", "afslattur-skattur", "skatturinn", 2, L, ["þannig", 2, L]],
  ["board", "afslattur-sker", "persónuafslátt", 0, L, ["þannig", 2, L]],
  ["board", "afslattur-72", "sjötíu", 1, L, ["þannig", 2, L]],
  ["board", "afslattur-dregst", "dregst", 0, L, ["þannig", 2, L]],
  ["board", "afslattur-strika", "hundrað", 2, L, ["þannig", 2, L]],
  ["slam", "slam-53", "fimmtíu", 0, L, ["þannig", 2, L]],
  // rows 33-37: when the tax is smaller than the allowance: the small column and the big shield, 100.000 kr. pays
  // 0 kr., the meter up to about 240.000 kr. a month, from the year you turn 16, not money into the bank
  ["board", "sleppur", "og", 24, L, ["svo", 1, L]],
  ["board", "sleppur-laegri", "lægri", 0, L, ["svo", 1, L]],
  ["board", "sleppur-100", "hundrað", 3, L, ["svo", 1, L]],
  ["board", "sleppur-skattur", "skatturinn", 4, L, ["svo", 1, L]],
  ["board", "sleppur-dekka", "dekka", 0, L, ["svo", 1, L]],
  ["slam", "slam-0", "ekkert", 0, L, ["það", 4, L]],
  ["board", "maelir", "það", 4, L, ["svo", 1, L]],
  ["board", "maelir-fylla", "sumarvinnu", 0, L, ["svo", 1, L]],
  ["board", "maelir-mork", "launin", 0, L, ["svo", 1, L]],
  ["board", "ara", "þú", 16, L, ["svo", 1, L]],
  ["board", "ara-dagatal", "ári", 0, L, ["svo", 1, L]],
  ["board", "ara-16", "sextán", 0, L, ["svo", 1, L]],
  ["board", "ara-vinna", "hvort", 0, L, ["svo", 1, L]],
  ["board", "banki", "en", 7, L, ["svo", 1, L]],
  ["board", "banki-0", "bankareikninginn", 0, L, ["svo", 1, L]],
  ["board", "banki-ekki", "hann", 8, L, ["svo", 1, L]],
  ["board", "banki-laekka", "lækka", 1, L, ["svo", 1, L]],
  // row 38: the summary: the price tag, the payslip, the shield, each on its word
  ["board", "samantekt", "svo", 1, L, ["og", 28, L]],
  ["board", "samantekt-vsk", "virðisaukaskattur", 1, L, ["og", 28, L]],
  ["board", "samantekt-tekju", "tekjuskattur", 1, L, ["og", 28, L]],
  ["board", "samantekt-afslattur", "persónuafslátturinn", 5, L, ["og", 28, L]],
];

/** every overlay cue, from a word list */
export const build = (W: Word[]): Cue[] => cuesOf(SPECS, W);
export const CUES = build(words as Word[]);
/** the cue with this id (throws on a typo) */
export const cue = cueLookup(CUES);

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights (SKATTA, VIRÐISAUKASKATTUR, PÍTSU, SAMEIGINLEGAN POTT, ÞJÓNUSTU,
 *  SAMEIGINLEGUM SKATTPENINGUM, SKATTÞREPUM, PERSÓNUAFSLÁTTURINN, INNEIGN), the three íðorð again in the summary, and
 *  the key numbers */
const YELLOW: [string, number][] = [
  ["skatta", 0], ["tíu", 0], ["þúsund", 0], ["virðisaukaskattur", 0], ["pítsu", 0], ["sameiginlegan", 0], ["pott", 0], ["þjónustu", 1],
  ["sameiginlegum", 0], ["skattpeningum", 0], ["tekjuskattur", 0], ["skattþrepum", 0], ["þrjátíu", 0], ["fjörutíu", 0], ["prósent", 0],
  ["persónuafslátturinn", 0], ["sjötíu", 0], ["inneign", 0], ["fimmtíu", 0], ["þrjú", 0], ["ekkert", 0], ["sextán", 0],
  ["virðisaukaskattur", 1], ["tekjuskattur", 1], ["persónuafslátturinn", 5],
];
/** Kári's two questions on a coloured field (like the Geysir short's "SÁPA?"): on the street (row 8) and in the room
 *  (row 24, held through the spliced prediction pause until "Ekki") */
export const FIELDS = [
  { text: "Af hverju?", from: "field-afhverju", to: "field-afhverju/b" },
  { text: "126.000 krónur?", from: "field-126", to: "reveal" },
] as const;
export type K1Chunk = Chunk & { field?: boolean };
/** every word the captions anchor on, by name ([word, nth]; tests/kafli01.story.test.ts snapshots them): the yellow
 *  words, the fields' first and last words, and the reveal after the pause */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-afhverju": ["af", 2], "field-afhverju/b": ["góð", 0], "field-126": ["hundrað", 1], reveal: ["ekki", 5],
};
const CA = (k: string, W: Word[]) => frameOf(wordAt(W, ...CAPTION_ANCHORS[k])) - 2;

/** word-by-word captions: quote marks stripped, no overlaps; Kári's two questions on their fields, the second held
 *  through the spliced second after "mínum?" until the reveal, "Ekki", lands on its own word */
export function captions(W: Word[]): K1Chunk[] {
  const clean = W.map((w) => ({ ...w, word: w.word.replace(/[„“”"]/g, "") }));
  const hlIdx = new Set(YELLOW.map(([w, n]) => wordAt(W, w, n).i));
  let out: K1Chunk[] = captionChunks(clean, new Set(), FPS, { ...captionDefaults, hlIdx });
  for (const fd of FIELDS) {
    const q0 = CA(fd.from, W), q1 = CA(fd.to, W), inQ = (c: Chunk) => c.a >= q0 && c.a < q1, i0 = out.findIndex(inQ);
    // the reveal field holds right up to the first word after the pause; the street's question ends with its words
    const b = fd.to === "reveal" ? q1 : out.filter(inQ).pop()!.b;
    out = [...out.slice(0, i0).map((c) => (c.b > q0 ? { ...c, b: q0 } : c)), { text: fd.text, a: q0, b, hl: true, field: true }, ...out.filter((c) => c.a >= q1)];
  }
  return out;
}
export const CAPTIONS = captions(words as Word[]);
