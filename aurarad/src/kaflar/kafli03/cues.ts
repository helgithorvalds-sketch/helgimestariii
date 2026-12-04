// Auraráð Kafli 3's overlay cues and captions, built from words.json (Kafli 1's pattern). Every cue is a reaction to one
// spoken word: it lands `lead` (0-3) frames before the word's onset and ends on another word (or after a fixed run).
// Overlays.tsx draws the slams, the chips over the 3D shots and the explainer boards from these; the boards time every
// step inside them from their own cues, so each diagram builds on the words that explain it.
import words from "./words.json";
import { captionChunks, frameOf, wordAt, type Chunk, type Word } from "../../shared/timing";
import { TAIL, captionDefaults, cuesOf, cueLookup, type Cue, type CueSpec } from "../../shared/timeline";
import { FPS } from "./geo";

export type { Cue };
const L = 2; // the house lead: as the captions

const SPECS: CueSpec[] = [
  // row 1: the tax column; Kafli 2's shield marked PERSÓNUAFSLÁTTUR cuts its top off; 72.492 kr. a month
  ["board", "upp", "í", 0, L, ["en", 0, L]],
  ["board", "upp-skjoldur", "persónuafslátturinn", 0, L, ["en", 0, L]],
  ["board", "upp-laekkar", "lækkar", 0, L, ["en", 0, L]],
  ["board", "upp-72492", "sjötíu", 0, L, ["en", 0, L]],
  // row 2: the year's calendar, a shield on every month; the months without work go grey, their shields fade
  ["board", "ar", "en", 0, L, ["kári", 0, L]],
  ["board", "ar-manudir", "mánuðum", 0, L, ["kári", 0, L]],
  ["board", "ar-vinna", "vinna", 0, L, ["kári", 0, L]],
  ["board", "ar-hverfur", "hverfur", 0, L, ["kári", 0, L]],
  // rows 3, 4: the chips over the shop: 16 ÁRA; the three months on their words
  ["badge", "chip-16", "sextán", 0, L, ["þau", 1, L]],
  ["badge", "chip-juni", "júní", 0, L, ["laun", 0, L]],
  ["badge", "chip-juli", "júlí", 0, L, ["laun", 0, L]],
  ["badge", "chip-agust", "ágúst", 0, L, ["laun", 0, L]],
  ["slam", "slam-404823", "fjögur", 0, L, ["fyrstu", 0, L]],
  // row 6: the two payslips side by side: Sóley's tax line fills, Kári's stays at 0
  ["board", "sedlar", "sóley", 1, L, ["hvernig", 0, L]],
  ["board", "sedlar-soley", "borgað", 0, L, ["hvernig", 0, L]],
  ["slam", "slam-50", "fimmtíu", 0, L, ["kári", 1, L]],
  ["board", "sedlar-kari", "kári", 1, L, ["hvernig", 0, L]],
  ["board", "sedlar-0", "ekki", 1, L, ["hvernig", 0, L]],
  ["slam", "slam-0kari", "krónu", 0, L, ["hvernig", 0, L]],
  // row 9: everyone from the year they turn 16: the cake, the calendar's months each getting a shield, in work or not
  ["board", "sextan", "rifjum", 0, L, ["árið", 0, L]],
  ["board", "sextan-allir", "allir", 0, L, ["árið", 0, L]],
  ["board", "sextan-manudir", "hverjum", 0, L, ["árið", 0, L]],
  ["board", "sextan-16", "sextán", 1, L, ["árið", 0, L]],
  ["board", "sextan-vinna", "hvort", 0, L, ["árið", 0, L]],
  // row 10: the amount on the shield, 2026
  ["board", "upphaed", "árið", 0, L, ["ef", 0, L]],
  ["slam", "slam-72492", "sjötíu", 1, L, ["ef", 0, L]],
  // row 11: a month without pay: no payslip, no tax column, the shield unused
  ["board", "onotad", "ef", 0, L, ["hugsaðu", 0, L]],
  ["board", "onotad-laun", "vinna", 1, L, ["hugsaðu", 0, L]],
  ["board", "onotad-skattur", "engan", 0, L, ["hugsaðu", 0, L]],
  ["board", "onotad-skjoldur", "notarðu", 0, L, ["hugsaðu", 0, L]],
  // row 12: it does not vanish: the unused shields stack up into the meter
  ["board", "onotad-hverfur", "hverfur", 1, L, ["hugsaðu", 0, L]],
  ["board", "onotad-safnast", "safnast", 0, L, ["hugsaðu", 0, L]],
  // rows 13-15: the phone's credit: it grows every month, keeps, and empties at New Year
  ["board", "simi", "hugsaðu", 0, L, ["skoðum", 0, L]],
  ["board", "simi-inneign", "inneign", 0, L, ["skoðum", 0, L]],
  ["board", "simi-manudur", "hverjum", 1, L, ["skoðum", 0, L]],
  ["board", "simi-geymist", "geymist", 0, L, ["skoðum", 0, L]],
  ["board", "simi-seinna", "seinna", 0, L, ["skoðum", 0, L]],
  ["board", "simi-regla", "reglu", 0, L, ["skoðum", 0, L]],
  ["board", "simi-arid", "árið", 1, L, ["skoðum", 0, L]],
  ["board", "simi-aramot", "áramót", 0, L, ["skoðum", 0, L]],
  // rows 16-19: Kári's example: January to May on the sofa, the meter's cells filling, six of them, more than the tax
  ["board", "kari", "skoðum", 0, L, ["þess", 0, L]],
  ["board", "kari-jan", "janúar", 0, L, ["þess", 0, L]],
  ["board", "kari-mai", "maí", 0, L, ["þess", 0, L]],
  ["board", "kari-hverjum", "hverjum", 2, L, ["þess", 0, L]],
  ["board", "kari-notadi", "notaði", 0, L, ["þess", 0, L]],
  ["board", "kari-juni", "júní", 1, L, ["þess", 0, L]],
  ["board", "kari-sex", "sex", 1, L, ["þess", 0, L]],
  ["slam", "slam-434952", "fjögur", 3, L, ["það", 0, L]],
  ["board", "kari-meira", "meira", 0, L, ["þess", 0, L]],
  ["board", "kari-skattur", "tekjuskatturinn", 0, L, ["þess", 0, L]],
  ["board", "kari-sumar", "sumarlaununum", 0, L, ["þess", 0, L]],
  // row 20: no tax this summer
  ["slam", "slam-0sumar", "engan", 1, L, ["en", 4, L]],
  // rows 22-23: the meter full but its tap locked; Kári tells his employer, the one who pays him
  ["board", "las", "af", 3, L, ["það", 3, L]],
  ["board", "las-sjalfkrafa", "sjálfkrafa", 0, L, ["það", 3, L]],
  ["board", "las-kari", "kári", 3, L, ["það", 3, L]],
  ["board", "las-launagr", "launagreiðandann", 0, L, ["það", 3, L]],
  ["board", "las-laun", "launin", 0, L, ["það", 3, L]],
  // row 24: the tax office's service site on the phone: fetch the statement, send it; the lock opens
  ["board", "vefur", "það", 3, L, ["sóley", 4, L]],
  ["board", "vefur-thjonusta", "þjónustuvef", 0, L, ["sóley", 4, L]],
  ["board", "vefur-saekja", "sótti", 0, L, ["sóley", 4, L]],
  ["board", "vefur-senda", "sendi", 0, L, ["sóley", 4, L]],
  ["board", "vefur-opnast", "launagreiðandans", 0, L, ["sóley", 4, L]],
  // row 25: Sóley's meter full but locked; one shield a month to the tax, which stands too high
  ["board", "soley", "sóley", 4, L, ["en", 5, L]],
  ["board", "soley-manadar", "hvers", 0, L, ["en", 5, L]],
  ["board", "soley-of", "of", 0, L, ["en", 5, L]],
  // rows 27-28: the year settled after New Year: summer, New Year, the tax return; the overpaid part flows back
  ["board", "uppgjor", "eftir", 0, L, ["gallinn", 0, L]],
  ["board", "uppgjor-aramot", "áramót", 1, L, ["gallinn", 0, L]],
  ["board", "uppgjor-framtal", "skattframtali", 0, L, ["gallinn", 0, L]],
  ["board", "uppgjor-arid", "árið", 2, L, ["gallinn", 0, L]],
  ["board", "uppgjor-of", "of", 1, L, ["gallinn", 0, L]],
  ["board", "uppgjor-endur", "endurgreitt", 0, L, ["gallinn", 0, L]],
  // rows 29, 30: the chips over the room
  ["badge", "chip-juni-eftir", "júní", 3, L, ["en", 7, L]],
  ["badge", "chip-15", "fimmtán", 0, L, ["þau", 3, L]], // held on into row 31's board
  // rows 31-33: under 16: no shield; the children's rule: 300.000 kr. a year tax-free, 6 % above it
  ["board", "born", "hann", 13, L, ["svo", 0, L]],
  ["board", "born-ekki", "ekki", 15, L, ["svo", 0, L]],
  ["board", "born-stadinn", "staðinn", 0, L, ["svo", 0, L]],
  ["board", "born-born", "börn", 0, L, ["svo", 0, L]],
  ["board", "born-vinna", "vinna", 2, L, ["svo", 0, L]],
  ["slam", "slam-300", "þrjú", 0, L, ["það", 7, L]],
  ["board", "born-mark", "frítekjumark", 0, L, ["svo", 0, L]],
  ["board", "born-yfir", "yfir", 1, L, ["svo", 0, L]],
  ["slam", "slam-6", "sex", 2, L, ["svo", 0, L]],
  // rows 34-35: the summary: the meter fills; ask, and it comes the same year; or wait for the settlement
  ["board", "samantekt", "svo", 0, L, ["og", 16, L]],
  ["board", "samantekt-safnast", "safnast", 1, L, ["og", 16, L]],
  ["board", "leidir", "þú", 5, L, ["og", 16, L]],
  ["board", "samantekt-seinna", "seinna", 1, L, ["og", 16, L]],
  ["board", "samantekt-bidja", "biðja", 0, L, ["og", 16, L]],
  ["board", "samantekt-annars", "annars", 0, L, ["og", 16, L]],
  ["board", "samantekt-eftir", "uppgjörið", 0, L, ["og", 16, L]],
  // row 36: the reminder on Sóley's phone, saved on the last word
  ["board", "aminning", "og", 16, L, 260],
  ["board", "aminning-stillir", "áminningu", 0, L, 200],
  ["board", "aminning-muna", "muna", 0, L, 120],
  ["board", "aminning-vista", "persónuafslættinum", 0, L, 60],
];

/** every overlay cue, from a word list; the reminder's fixed runs end with the film */
export const build = (W: Word[]): Cue[] => {
  const total = Math.round(W[W.length - 1].end * FPS) + TAIL;
  return cuesOf(SPECS, W).map((c) => (c.b > total ? { ...c, b: total } : c));
};
export const CUES = build(words as Word[]);
/** the cue with this id (throws on a typo) */
export const cue = cueLookup(CUES);

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights (SÖMU, UPPSAFNAÐAN PERSÓNUAFSLÁTT, SAFNAST UPP, INNEIGN, SJÁLFKRAFA,
 *  LAUNAGREIÐANDANN, SKATTFRAMTALI, ENDURGREITT, FRÍTEKJUMARK, SAFNAST UPP again in the summary), the three íðorð where
 *  they are named, and the key numbers */
const YELLOW: [string, number][] = [
  ["persónuafslátturinn", 0], ["sjötíu", 0], ["sextán", 0], ["sömu", 0], ["sömu", 1], ["fjögur", 0], ["fimmtíu", 0],
  ["uppsafnaðan", 0], ["persónuafslátt", 0], ["sextán", 1], ["sjötíu", 1], ["safnast", 0], ["upp", 1], ["inneign", 0],
  ["sex", 1], ["fjögur", 3], ["uppsafnaður", 0], ["persónuafsláttur", 1], ["sjálfkrafa", 0], ["launagreiðandann", 0],
  ["skattframtali", 0], ["endurgreitt", 0], ["júní", 3], ["þrjú", 0], ["frítekjumark", 0], ["sex", 2], ["safnast", 1], ["upp", 5],
];
/** the three questions on a coloured field (like the Geysir short's "SÁPA?"): the hook's (row 2), Sóley's first (row 7)
 *  and her second (row 21, held through the spliced prediction pause until "Af") */
export const FIELDS = [
  { text: "Hverfur hann?", from: "field-hverfur", to: "field-hverfur/b" },
  { text: "Hvernig?", from: "field-hvernig", to: "field-hvernig/b" },
  { text: "Af hverju?", from: "field-afhverju", to: "reveal" },
] as const;
export type K3Chunk = Chunk & { field?: boolean };
/** every word the captions anchor on, by name ([word, nth]; tests/kafli03.story.test.ts snapshots them): the yellow
 *  words, the fields' first and last words, and the reveal after the pause */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-hverfur": ["hverfur", 0], "field-hverfur/b": ["kári", 0],
  "field-hvernig": ["hvernig", 0], "field-hvernig/b": ["við", 1],
  "field-afhverju": ["en", 4], reveal: ["af", 3],
};
const CA = (k: string, W: Word[]) => frameOf(wordAt(W, ...CAPTION_ANCHORS[k])) - 2;

/** word-by-word captions: quote marks stripped, no overlaps; the three questions on their fields, the last held through
 *  the spliced second after "spyr Sóley." until the reveal, "Af", lands on its own word */
export function captions(W: Word[]): K3Chunk[] {
  const clean = W.map((w) => ({ ...w, word: w.word.replace(/[„“”"]/g, "") }));
  const hlIdx = new Set(YELLOW.map(([w, n]) => wordAt(W, w, n).i));
  let out: K3Chunk[] = captionChunks(clean, new Set(), FPS, { ...captionDefaults, hlIdx });
  for (const fd of FIELDS) {
    const q0 = CA(fd.from, W), q1 = CA(fd.to, W), inQ = (c: Chunk) => c.a >= q0 && c.a < q1, i0 = out.findIndex(inQ);
    // the reveal field holds right up to the first word after the pause; the others end with their words
    const b = fd.to === "reveal" ? q1 : out.filter(inQ).pop()!.b;
    out = [...out.slice(0, i0).map((c) => (c.b > q0 ? { ...c, b: q0 } : c)), { text: fd.text, a: q0, b, hl: true, field: true }, ...out.filter((c) => c.a >= q1)];
  }
  return out;
}
export const CAPTIONS = captions(words as Word[]);
