// Auraráð Kafli 4's overlay cues and captions, built from words.json (the pilot's pattern, kafli01/cues.ts). Every cue
// is a reaction to one spoken word: it lands `lead` (0-3) frames before the word's onset and ends on another word.
// Overlays.tsx draws the slams, the badges and the explainer boards from these; the boards time every step inside them
// from their own cues, so each diagram builds on the words that explain it.
import words from "./words.json";
import { captionChunks, frameOf, wordAt, type Chunk, type Word } from "../../shared/timing";
import { captionDefaults, cuesOf, cueLookup, type Cue, type CueSpec } from "../../shared/timeline";
import { FPS } from "./geo";

export type { Cue };
const L = 2; // the house lead: as the captions

const SPECS: CueSpec[] = [
  // row 1: Sóley's payslip from Kafli 2; its pension line lights, 4 %, a coin rolls into the fund's box
  ["board", "laun", "í", 0, L, ["en", 0, L]],
  ["board", "laun-4", "fjögur", 0, L, ["en", 0, L]],
  ["board", "laun-sjodur", "lífeyrissjóð", 0, L, ["en", 0, L]],
  // row 2: the fund's box turns slowly; a question mark over it
  ["board", "spurning", "en", 0, L, ["amma", 0, L]],
  ["board", "spurning-merki", "hvað", 0, L, ["amma", 0, L]],
  // row 3: more than forty years at work
  ["badge", "badge-40", "fjörutíu", 0, L, ["nú", 0, L]],
  // row 4: the 1st of every month
  ["badge", "badge-1", "mánaðamót", 0, L, ["og", 1, L]],
  // row 6: the payments are an old-age pension, largely from her fund
  ["board", "elli", "þessar", 0, L, ["já", 0, L]],
  ["board", "elli-nafn", "ellilífeyrir", 0, L, ["já", 0, L]],
  ["board", "elli-hluti", "stórum", 0, L, ["já", 0, L]],
  ["board", "elli-sjodur", "lífeyrissjóðnum", 0, L, ["já", 0, L]],
  // rows 9-11: the funds' money: the tower, per head, among the biggest in the world
  ["board", "turn", "íslensku", 0, L, ["það", 1, L]],
  ["board", "turn-sjodir", "lífeyrissjóðirnir", 0, L, ["það", 1, L]],
  ["board", "turn-vex", "eiga", 0, L, ["það", 1, L]],
  ["slam", "slam-8878", "níu", 0, L, ["það", 1, L]],
  ["board", "mann", "það", 1, L, ["miðað", 0, L]],
  ["board", "mann-skipt", "eru", 0, L, ["miðað", 0, L]],
  ["slam", "slam-225", "tuttugu", 0, L, ["miðað", 0, L]],
  ["board", "mann-kari", "einasta", 0, L, ["miðað", 0, L]],
  ["board", "sulur", "miðað", 0, L, ["en", 5, L]],
  ["board", "sulur-adrir", "þjóðarinnar", 0, L, ["en", 5, L]],
  ["board", "sulur-island", "stærsta", 0, L, ["en", 5, L]],
  ["board", "sulur-heimi", "heimi", 0, L, ["en", 5, L]],
  // row 15: the snow is the contributions: flakes into coins, one a month
  ["board", "snjor", "lífeyrissjóður", 1, L, ["þú", 1, L]],
  ["board", "snjor-flygsur", "snjórinn", 0, L, ["þú", 1, L]],
  ["board", "snjor-mynt", "iðgjöldin", 0, L, ["þú", 1, L]],
  ["board", "snjor-manudur", "mánuði", 0, L, ["þú", 1, L]],
  // rows 16-17: two buckets of snow: yours (4 %) and your employer's (11,5 %); together 15,5 %
  ["board", "fotur", "þú", 1, L, ["samtals", 1, L]],
  ["board", "fotur-thu", "fjögur", 1, L, ["samtals", 1, L]],
  ["board", "fotur-vinnu", "vinnuveitandinn", 0, L, ["samtals", 1, L]],
  ["board", "fotur-ellefu", "ellefu", 0, L, ["samtals", 1, L]],
  ["board", "samtals", "samtals", 1, L, ["brekkan", 0, L]],
  ["slam", "slam-155", "fimmtán", 0, L, ["brekkan", 0, L]],
  // row 19: the fund invests: coins into a company and housing, back bigger
  ["board", "fjarfest", "sjóðurinn", 0, L, ["ávöxtunin", 0, L]],
  ["board", "fjarfest-avaxtar", "ávaxtar", 0, L, ["ávöxtunin", 0, L]],
  ["board", "fjarfest-fyrirtaeki", "fyrirtækjum", 0, L, ["ávöxtunin", 0, L]],
  ["board", "fjarfest-husnaedi", "húsnæði", 0, L, ["ávöxtunin", 0, L]],
  // row 20: the return is a new layer of snow, and next year that layer gets its own
  ["board", "lag", "ávöxtunin", 0, L, ["skoðum", 1, L]],
  ["board", "lag-baetist", "við", 4, L, ["skoðum", 1, L]],
  ["board", "lag-naesta", "ávaxtast", 0, L, ["skoðum", 1, L]],
  ["board", "lag-vaxtavextir", "vaxtavextir", 0, L, ["skoðum", 1, L]],
  // rows 21-22: the example: 1.000 kr. at 17; 3,5 % real return, above inflation
  ["board", "daemi", "skoðum", 1, L, ["lífeyrissjóðir", 0, L]],
  ["slam", "slam-1000", "þúsund", 1, L, ["þegar", 2, L]],
  ["board", "daemi-sedill", "þúsund", 1, L, ["lífeyrissjóðir", 0, L]],
  ["board", "daemi-17", "sautján", 0, L, ["lífeyrissjóðir", 0, L]],
  ["board", "verdb", "lífeyrissjóðir", 0, L, ["eftir", 1, L]],
  ["board", "verdb-35", "þrjú", 0, L, ["eftir", 1, L]],
  ["board", "verdb-raun", "raunávöxtun", 0, L, ["eftir", 1, L]],
  ["board", "verdb-avoxtun", "ávöxtun", 0, L, ["eftir", 1, L]],
  ["board", "verdb-umfram", "umfram", 0, L, ["eftir", 1, L]],
  ["board", "verdb-verdbolga", "verðbólgu", 0, L, ["eftir", 1, L]],
  // rows 23-24: the ball's sum as it rolls past the signs; 5.600 kr. at the bottom, and the footnote
  ["badge", "badge-1400", "fjórtán", 0, L, ["eftir", 2, L]],
  ["badge", "badge-2800", "tvö", 0, L, ["og", 14, L]],
  ["slam", "slam-5600", "fimm", 0, L, ["þannig", 0, L]],
  ["board", "fotnota", "fimm", 0, L, ["þannig", 0, L]],
  // rows 27-30: the fund turns into an umbrella: insurance, shared; disability and children's pensions
  ["board", "trygging", "en", 7, L, ["það", 4, L]],
  ["board", "trygging-sparn", "sparnaður", 0, L, ["það", 4, L]],
  ["board", "trygging-snu", "trygging", 0, L, ["það", 4, L]],
  ["board", "samtr", "það", 4, L, ["ef", 0, L]],
  ["board", "samtr-regnhlif", "samtrygging", 0, L, ["ef", 0, L]],
  ["board", "samtr-folk", "sjóðfélagarnir", 0, L, ["ef", 0, L]],
  ["board", "samtr-hver", "tryggja", 0, L, ["ef", 0, L]],
  ["board", "orka", "ef", 0, L, ["ef", 1, L]],
  ["board", "orka-slys", "slysi", 0, L, ["ef", 1, L]],
  ["board", "orka-umslag", "greitt", 0, L, ["ef", 1, L]],
  ["board", "orka-nafn", "örorkulífeyri", 0, L, ["ef", 1, L]],
  ["board", "born", "ef", 1, L, ["og", 18, L]],
  ["board", "born-born", "börnin", 0, L, ["og", 18, L]],
  ["board", "born-umslag", "barnalífeyri", 0, L, ["og", 18, L]],
  ["board", "born-18", "átján", 0, L, ["og", 18, L]],
  // rows 33-35: the nation ages: five holding up one, then two, buckling
  ["board", "eldast", "ástæðan", 0, L, ["eftir", 3, L]],
  ["board", "eldast-eldri", "eldast", 0, L, ["eftir", 3, L]],
  ["board", "eldast-fimm", "fimm", 1, L, ["eftir", 3, L]],
  ["board", "eldast-hlutfall", "borgara", 0, L, ["eftir", 3, L]],
  ["board", "tvaer", "eftir", 3, L, ["ef", 2, L]],
  ["board", "tvaer-fara", "fimmtíu", 1, L, ["ef", 2, L]],
  ["board", "tvaer-hlutfall", "tvær", 1, L, ["ef", 2, L]],
  ["board", "thungt", "ef", 2, L, ["þess", 0, L]],
  ["board", "thungt-unga", "unga", 0, L, ["þess", 0, L]],
  ["board", "thungt-sag", "þungt", 0, L, ["þess", 0, L]],
  // rows 37-38: the summary: savings and insurance; pay in, it grows, it comes back
  ["board", "saman", "svo", 0, L, ["þú", 8, L]],
  ["board", "saman-baedi", "lífeyrissjóður", 2, L, ["þú", 8, L]],
  ["board", "saman-sparn", "sparnaður", 1, L, ["þú", 8, L]],
  ["board", "saman-trygg", "trygging", 1, L, ["þú", 8, L]],
  ["board", "thrju", "þú", 8, L, ["og", 23, L]],
  ["board", "thrju-fotur", "vinnuveitandinn", 1, L, ["og", 23, L]],
  ["board", "thrju-vaxa", "vaxa", 0, L, ["og", 23, L]],
  ["board", "thrju-baka", "baka", 0, L, ["og", 23, L]],
];

/** every overlay cue, from a word list */
export const build = (W: Word[]): Cue[] => cuesOf(SPECS, W);
export const CUES = build(words as Word[]);
/** the cue with this id (throws on a typo) */
export const cue = cueLookup(CUES);

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights (LÍFEYRISSJÓÐ, ALLA ÆVI, ELLILÍFEYRIR, SNJÓBOLTA, IÐGJÖLDIN, TÍMINN,
 *  ÁVAXTAR, VAXTAVEXTIR, RAUNÁVÖXTUN, TRYGGING, SAMTRYGGING, ÖRORKULÍFEYRI, BARNALÍFEYRI), the three íðorð again in the
 *  summary, and the key numbers */
const YELLOW: [string, number][] = [
  ["lífeyrissjóð", 0], ["fjögur", 0], ["prósent", 0], ["alla", 0], ["ævi", 0], ["ellilífeyrir", 0], ["níu", 0], ["milljarða", 0],
  ["snjóbolta", 0], ["iðgjöldin", 0], ["fimmtán", 0], ["tíminn", 0], ["ávaxtar", 0], ["vaxtavextir", 0], ["raunávöxtun", 0],
  ["trygging", 0], ["samtrygging", 0], ["örorkulífeyri", 0], ["barnalífeyri", 0], ["æviloka", 0], ["sparnaður", 1], ["trygging", 1],
];
/** the questions on a coloured field (like the Geysir short's "SÁPA?"): why pay (row 2), Kári's doubt (row 7), his
 *  question held through the spliced pause after "máli" until the reveal, "Einmitt" (row 25), and why save (row 32) */
export const FIELDS = [
  { text: "Af hverju?", from: "field-afhverju", to: "field-afhverju/b" },
  { text: "Ekkert eftir?", from: "field-ekkert", to: "field-ekkert/b" },
  { text: "Mestu máli?", from: "field-mestu", to: "reveal" },
  { text: "Af hverju?", from: "field-safna", to: "field-safna/b" },
] as const;
export type K4Chunk = Chunk & { field?: boolean };
/** every word the captions anchor on, by name ([word, nth]; tests/kafli04.story.test.ts snapshots them): the yellow
 *  words, the fields' first words and the words after them, and the reveal after the pause */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-afhverju": ["af", 1], "field-afhverju/b": ["amma", 0],
  "field-ekkert": ["ekkert", 0], "field-ekkert/b": ["segir", 0],
  "field-mestu": ["mestu", 0], reveal: ["einmitt", 0],
  "field-safna": ["af", 4], "field-safna/b": ["getur", 2],
};
const CA = (k: string, W: Word[]) => frameOf(wordAt(W, ...CAPTION_ANCHORS[k])) - 2;

/** word-by-word captions: quote marks stripped, no overlaps; the four questions on their fields, the third held
 *  through the spliced second after "máli?" until the reveal, "Einmitt", lands on its own word */
export function captions(W: Word[]): K4Chunk[] {
  const clean = W.map((w) => ({ ...w, word: w.word.replace(/[„“”"]/g, "") }));
  const hlIdx = new Set(YELLOW.map(([w, n]) => wordAt(W, w, n).i));
  let out: K4Chunk[] = captionChunks(clean, new Set(), FPS, { ...captionDefaults, hlIdx });
  for (const fd of FIELDS) {
    const q0 = CA(fd.from, W), q1 = CA(fd.to, W), inQ = (c: Chunk) => c.a >= q0 && c.a < q1, i0 = out.findIndex(inQ);
    // the reveal field holds right up to the first word after the pause; the others end with their words
    const b = fd.to === "reveal" ? q1 : out.filter(inQ).pop()!.b;
    out = [...out.slice(0, i0).map((c) => (c.b > q0 ? { ...c, b: q0 } : c)), { text: fd.text, a: q0, b, hl: true, field: true }, ...out.filter((c) => c.a >= q1)];
  }
  return out;
}
export const CAPTIONS = captions(words as Word[]);
