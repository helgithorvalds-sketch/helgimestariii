// Auraráð Kafli 2's overlay cues and captions, built from words.json (Kafli 1's pattern). Every cue is a reaction to one
// spoken word: it lands `lead` (0-3) frames before the word's onset and ends on another word (or after a fixed run).
// Overlays.tsx draws the slams, the badges, the dream bubble and the explainer boards from these; the boards time every
// step inside them from their own cues, so the payslip is read line by line on the words that explain it.
import words from "./words.json";
import { captionChunks, frameOf, wordAt, type Chunk, type Word } from "../../shared/timing";
import { captionDefaults, cuesOf, cueLookup, type Cue, type CueSpec } from "../../shared/timeline";
import { FPS } from "./geo";

export type { Cue };
const L = 2; // the house lead: as the captions

const SPECS: CueSpec[] = [
  // row 1: the phone, the bank app, the bubble of what you expected, popped by the lower figure
  ["board", "simi", "hefurðu", 0, 0, ["þá", 0, L]],
  ["board", "simi-laun", "laun", 0, L, ["þá", 0, L]],
  ["board", "simi-bola", "velt", 0, L, ["þá", 0, L]],
  ["board", "simi-app", "reikningnum", 0, L, ["þá", 0, L]],
  ["board", "simi-springur", "lægri", 0, L, ["þá", 0, L]],
  // row 3: her age
  ["badge", "badge-18", "átján", 0, L, ["samkvæmt", 0, L]],
  // row 4: the collective agreement slides in, its stamp, the wage written at its foot
  ["board", "samningur", "samkvæmt", 0, L, ["mánaðamótin", 0, L]],
  ["board", "samningur-stimpill", "kjarasamningi", 0, L, ["mánaðamótin", 0, L]],
  ["board", "samningur-tala", "fjögur", 0, L, ["mánaðamótin", 0, L]],
  ["slam", "slam-481932", "fjögur", 0, L, ["mánaðamótin", 0, L]],
  // rows 5-7: payday, the figure, the question
  ["badge", "badge-manadamot", "mánaðamótin", 0, L, ["inn", 0, L]],
  ["slam", "slam-386083", "þrjú", 0, L, ["bíddu", 0, L]],
  ["badge", "badge-95849", "næstum", 0, L, ["kári", 0, L]],
  // row 8: Kári's dream: the boss tiptoeing out with a sack of money
  ["board", "draumur", "yfirmaðurinn", 0, L, ["ekki", 1, L]],
  // rows 10-16: the payslip printed like a receipt, read line by line
  ["board", "sedill", "launaseðillinn", 0, L, ["fjögur", 2, L]],
  ["board", "sedill-kvittun", "kvittun", 0, L, ["hann", 0, L]],
  ["board", "sedill-inn", "vannst", 0, L, ["efst", 0, L]],
  ["board", "sedill-fra", "dregið", 0, L, ["efst", 0, L]],
  ["board", "sedill-afhverju", "hverju", 1, L, ["efst", 0, L]],
  ["board", "sedill-bendill", "línu", 0, L, ["efst", 0, L]],
  ["board", "sedill-efst", "heildarlaunin", 0, L, ["fyrsti", 0, L]],
  ["board", "sedill-stafli", "launin", 0, L, ["fyrsti", 0, L]],
  ["slam", "slam-481932b", "fjögur", 1, L, ["fyrsti", 0, L]],
  ["board", "sedill-lif", "iðgjald", 0, L, ["fjögur", 2, L]],
  ["board", "sedill-baukur", "lífeyrissjóð", 0, L, ["fjögur", 2, L]],
  // row 14: a slice of the stack into the piggy bank, which floats off to Sóley at seventy on her sun deck
  ["board", "framtid", "fjögur", 2, L, ["hjá", 1, L]],
  ["board", "framtid-4", "prósent", 0, L, ["hjá", 1, L]],
  ["board", "framtid-sneid", "fara", 0, L, ["hjá", 1, L]],
  ["board", "framtid-svif", "geymir", 0, L, ["hjá", 1, L]],
  ["board", "framtid-gomul", "hættir", 0, L, ["hjá", 1, L]],
  // row 15: the bank locked, the monthly sum, the arrow to the future: savings
  ["board", "baukur", "hjá", 1, L, ["næst", 0, L]],
  ["slam", "slam-19277", "nítján", 0, L, ["þessir", 0, L]],
  ["board", "baukur-las", "horfnir", 0, L, ["næst", 0, L]],
  ["board", "baukur-sparnadur", "sparnaður", 0, L, ["næst", 0, L]],
  // row 16: the union fee: the third line, a small coin off the stack
  ["board", "sedill-felag", "næst", 0, L, ["stéttarfélag", 1, L]],
  ["board", "sedill-felagslina", "félagsgjald", 0, L, ["stéttarfélag", 1, L]],
  ["board", "sedill-prosent", "stéttarfélag", 0, L, ["stéttarfélag", 1, L]],
  ["board", "sedill-mynt", "þrjú", 1, L, ["stéttarfélag", 1, L]],
  ["slam", "slam-3374", "þrjú", 1, L, ["stéttarfélag", 1, L]],
  // row 17: the union: people at the bargaining table; pay, holidays, rights, help, each on its word
  ["board", "felag", "stéttarfélag", 1, L, ["það", 5, L]],
  ["board", "felag-folk", "launafólks", 0, L, ["það", 5, L]],
  ["board", "felag-laun", "laun", 1, L, ["það", 5, L]],
  ["board", "felag-orlof", "orlof", 0, L, ["það", 5, L]],
  ["board", "felag-rettindi", "réttindi", 0, L, ["það", 5, L]],
  ["board", "felag-hjalp", "hjálpar", 0, L, ["það", 5, L]],
  // row 18: the agreement from row 4 drifts past the till, its stamp blinking
  ["board", "samningur-svif", "stéttarfélagið", 0, L, ["síðasti", 0, L]],
  // row 19: the biggest line; a shadow over the stack
  ["board", "stadgr", "síðasti", 0, L, ["staðgreiðsla", 1, L]],
  ["board", "stadgr-skuggi", "stærsti", 0, L, ["staðgreiðsla", 1, L]],
  ["board", "stadgr-lina", "staðgreiðsla", 0, L, ["staðgreiðsla", 1, L]],
  // row 20: through the gate, a slice cut off at once; the bill for later struck out
  ["board", "hlid", "staðgreiðsla", 1, L, ["skoðum", 0, L]],
  ["board", "hlid-fer", "dreginn", 0, L, ["skoðum", 0, L]],
  ["board", "hlid-strax", "strax", 0, L, ["skoðum", 0, L]],
  ["board", "hlid-reikningur", "borgir", 0, L, ["skoðum", 0, L]],
  ["board", "hlid-strika", "seinna", 0, L, ["skoðum", 0, L]],
  // rows 21-23: the sum written out
  ["board", "daemi", "skoðum", 0, L, ["hundrað", 2, L]],
  ["board", "daemi-laun", "fyrst", 0, L, ["hundrað", 2, L]],
  ["board", "daemi-lif", "lífeyrisiðgjaldið", 0, L, ["hundrað", 2, L]],
  ["board", "daemi-skattlaust", "skattur", 0, L, ["eftir", 0, L]],
  ["board", "daemi-eftir", "eftir", 0, L, ["hundrað", 2, L]],
  ["slam", "slam-462655", "fjögur", 3, L, ["af", 5, L]],
  ["board", "daemi-prosent", "þrjátíu", 0, L, ["hundrað", 2, L]],
  ["board", "daemi-skattur", "hundrað", 1, L, ["hundrað", 2, L]],
  ["slam", "slam-145690", "hundrað", 1, L, ["hundrað", 2, L]],
  // row 26: the shield cuts 72.492 kr. off the tax column
  ["board", "skjoldur", "hann", 4, L, ["þannig", 0, L]],
  ["board", "skjoldur-inn", "lækkar", 0, L, ["þannig", 0, L]],
  ["board", "skjoldur-sker", "sjötíu", 0, L, ["þannig", 0, L]],
  ["board", "skjoldur-eftir", "þá", 1, L, ["þannig", 0, L]],
  ["slam", "slam-73198", "sjötíu", 1, L, ["þannig", 0, L]],
  // row 27: two dials: the rate and what she really pays
  ["board", "skifur", "þannig", 0, L, ["persónuafslátturinn", 0, L]],
  ["board", "skifur-hlutfall", "skatthlutfallið", 0, L, ["persónuafslátturinn", 0, L]],
  ["board", "skifur-raun", "raun", 0, L, ["persónuafslátturinn", 0, L]],
  ["board", "skifur-fellur", "fimmtán", 0, L, ["persónuafslátturinn", 0, L]],
  ["slam", "slam-152", "fimmtán", 0, L, ["persónuafslátturinn", 0, L]],
  // row 28: the tax column splits in two; the shield swallows one half
  ["board", "helmingur", "persónuafslátturinn", 0, L, ["það", 7, L]],
  ["board", "helmingur-klofnar", "næstum", 1, L, ["það", 7, L]],
  ["board", "helmingur-gleypir", "helminginn", 0, L, ["það", 7, L]],
  // rows 29-31: what is left: take-home pay, spent or saved, disposable income
  ["board", "utborgad", "það", 7, L, ["en", 3, L]],
  ["board", "utborgad-lina", "útborguð", 0, L, ["en", 3, L]],
  ["slam", "slam-386083b", "útborguð", 0, L, ["það", 8, L]],
  ["board", "nota", "það", 8, L, ["en", 3, L]],
  ["board", "nota-mat", "mat", 0, L, ["en", 3, L]],
  ["board", "nota-simi", "símann", 0, L, ["en", 3, L]],
  ["board", "nota-straeto", "strætó", 0, L, ["en", 3, L]],
  ["board", "nota-lagt", "lagt", 0, L, ["en", 3, L]],
  ["slam", "slam-radstofun", "ráðstöfunartekjurnar", 0, L, ["en", 3, L]],
  // rows 32-33: the payslip turns over: the line that is not on it; the employer's 11,5 % into her pension
  ["board", "bakhlid", "en", 3, L, ["þannig", 1, L]],
  ["board", "bakhlid-snyst", "sést", 0, L, ["þannig", 1, L]],
  ["board", "bakhlid-gloir", "launaseðlinum", 1, L, ["þannig", 1, L]],
  ["board", "motframlag", "vinnuveitandinn", 0, L, ["þannig", 1, L]],
  ["board", "motframlag-prosent", "ellefu", 0, L, ["þannig", 1, L]],
  ["board", "motframlag-fylla", "ofan", 0, L, ["þannig", 1, L]],
  ["slam", "slam-55422", "fimmtíu", 0, L, ["þannig", 1, L]],
  // row 35: the scales: the pay on one pan; the employer's two extras tip the other
  ["board", "vog", "nákvæmlega", 0, L, ["svo", 0, L]],
  ["board", "vog-laun", "kostar", 0, L, ["svo", 0, L]],
  ["board", "vog-motframlag", "meira", 1, L, ["svo", 0, L]],
  ["board", "vog-trygging", "starfsmann", 0, L, ["svo", 0, L]],
  ["board", "vog-hallar", "bara", 1, L, ["svo", 0, L]],
  // rows 36-37: the summary: gross, the three deductions, take-home pay, each on its word
  ["board", "samantekt", "svo", 0, L, ["og", 26, L]],
  ["board", "samantekt-slip", "launaseðill", 0, L, ["og", 26, L]],
  ["board", "samantekt-heild", "heildarlaun", 0, L, ["og", 26, L]],
  ["board", "samantekt-lif", "lífeyrissjóður", 0, L, ["og", 26, L]],
  ["board", "samantekt-felag", "félagsgjald", 1, L, ["og", 26, L]],
  ["board", "samantekt-skattur", "staðgreiðsla", 2, L, ["og", 26, L]],
  ["board", "samantekt-utborgad", "útborguð", 1, L, ["og", 26, L]],
];

/** every overlay cue, from a word list */
export const build = (W: Word[]): Cue[] => cuesOf(SPECS, W);
export const CUES = build(words as Word[]);
/** the cue with this id (throws on a typo) */
export const cue = cueLookup(CUES);

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights (LAUN, KJARASAMNINGI, LAUNASEÐLINUM, KVITTUN, HEILDARLAUNIN,
 *  LÍFEYRISSJÓÐ, SPARNAÐUR, FÉLAGSGJALD, STÉTTARFÉLAG, STAÐGREIÐSLA, PERSÓNUAFSLÆTTINUM, HELMINGINN, ÚTBORGUÐ LAUN,
 *  RÁÐSTÖFUNARTEKJURNAR) and the summary's HEILDARLAUN and ÚTBORGUÐ LAUN */
const YELLOW: [string, number][] = [
  ["laun", 0], ["kjarasamningi", 0], ["launaseðlinum", 0], ["kvittun", 0], ["heildarlaunin", 0], ["lífeyrissjóð", 0],
  ["sparnaður", 0], ["félagsgjald", 0], ["stéttarfélag", 1], ["staðgreiðsla", 0], ["persónuafslættinum", 0], ["helminginn", 0],
  ["útborguð", 0], ["laun", 2], ["ráðstöfunartekjurnar", 0], ["heildarlaun", 0], ["útborguð", 1], ["laun", 3],
];
/** Sóley's two questions on a coloured field: where did it go (row 7, held through the spliced prediction pause until
 *  the first word after it, "Kári"), and does she cost more than her pay (row 34, until "Nákvæmlega") */
export const FIELDS = [
  { text: "Hvert?", from: "field-hvert", to: "reveal" },
  { text: "Meira en launin?", from: "field-meira", to: "field-meira/b" },
] as const;
export type K2Chunk = Chunk & { field?: boolean };
/** every word the captions anchor on, by name ([word, nth]; tests/kafli02.story.test.ts snapshots them): the yellow
 *  words, the fields' first and last words, and the reveal after the pause */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-hvert": ["hvert", 0], reveal: ["kári", 0], "field-meira": ["meira", 0], "field-meira/b": ["nákvæmlega", 0],
};
const CA = (k: string, W: Word[]) => frameOf(wordAt(W, ...CAPTION_ANCHORS[k])) - 2;

/** word-by-word captions: quote marks stripped, no overlaps; Sóley's two questions on their fields, the first held
 *  through the spliced second after "krónur?" until the reveal, "Kári", lands on its own word */
export function captions(W: Word[]): K2Chunk[] {
  const clean = W.map((w) => ({ ...w, word: w.word.replace(/[„“”"]/g, "") }));
  const hlIdx = new Set(YELLOW.map(([w, n]) => wordAt(W, w, n).i));
  let out: K2Chunk[] = captionChunks(clean, new Set(), FPS, { ...captionDefaults, hlIdx });
  for (const fd of FIELDS) {
    const q0 = CA(fd.from, W), q1 = CA(fd.to, W), inQ = (c: Chunk) => c.a >= q0 && c.a < q1, i0 = out.findIndex(inQ);
    // the pause's field holds right up to the first word after the pause; the other ends with its words
    const b = fd.to === "reveal" ? q1 : out.filter(inQ).pop()!.b;
    out = [...out.slice(0, i0).map((c) => (c.b > q0 ? { ...c, b: q0 } : c)), { text: fd.text, a: q0, b, hl: true, field: true }, ...out.filter((c) => c.a >= q1)];
  }
  return out;
}
export const CAPTIONS = captions(words as Word[]);
