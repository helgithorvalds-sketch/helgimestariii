// Kafli 1's overlay cues and captions, built from words.json. Every cue is a reaction to one spoken word: it lands
// `lead` (0-3) frames before the word's onset, a = frameOf(wordAt(words, word, nth)) - lead, and ends on another word
// (or after a fixed run). Overlays.tsx draws the slams, badges, bursts, the stamp and the explainer boards from these;
// the boards time every reveal inside them from their own cues.
import words from "./words.json";
import { captionChunks, frameOf, wordAt, type Chunk, type Word } from "../../shared/timing";
import { captionDefaults, type Anchor } from "../../shared/timeline";
import { FPS } from "./geo";

/** a cue starts on [word, nth] `lead` frames early, and ends on the word `until` names or after a fixed run */
export type Cue = { kind: "slam" | "burst" | "stamp" | "badge" | "flash" | "board"; id: string; word: string; nth: number; lead: number; a: number; b: number; until?: Anchor };
/** [kind, id, word, nth, lead, until]: until = [word, nth, lead] the cue ends on, or a run in frames */
type Spec = [Cue["kind"], string, string, number, number, [string, number, number] | number];
const L = 2; // the house lead: as the captions

const SPECS: Spec[] = [
  // the hook
  ["slam", "slam-hose", "brunaslöngur", 0, L, ["heimaey", 0, L]],
  // 1973: the date, the hour, the tear
  ["badge", "badge-jan", "nítján", 0, L, ["amma", 0, L]],
  ["badge", "badge-clock", "um", 0, L, ["rifnar", 0, L]],
  ["burst", "burst-bumm", "rifnar", 0, L, 35],
  // row 9: no harbour, no fish… no town
  ["board", "stakes", "engin", 0, L, ["bíddu", 0, L]],
  ["board", "x-hofn", "höfn", 0, L, ["bíddu", 0, L]],
  ["board", "x-fiskur", "fiskur", 0, L, ["bíddu", 0, L]],
  ["board", "x-baer", "bær", 1, L, ["bíddu", 0, L]],
  // row 11: the map of the volcanic zones
  ["board", "map", "málið", 0, L, ["það", 0, L]],
  ["board", "map-iceland", "ísland", 0, L, ["það", 0, L]],
  ["board", "map-rift", "rifna", 0, L, ["það", 0, L]],
  // rows 12-14: two plates pull apart, 2 cm a year, as fast as toenails grow
  ["board", "plates", "það", 0, L, ["upp", 0, L]],
  ["board", "plates-boundary", "flekaskilum", 0, L, ["upp", 0, L]],
  ["board", "plates-names", "tveir", 0, L, ["upp", 0, L]],
  ["board", "plates-apart", "færast", 0, L, ["upp", 0, L]],
  ["board", "ruler", "tvo", 0, L, ["upp", 0, L]],
  ["slam", "slam-2cm", "tvo", 0, L, ["jafnhratt", 0, L]],
  ["board", "toe", "táneglurnar", 0, L, ["upp", 0, L]],
  ["board", "kari-laugh", "þér", 0, L, ["upp", 0, L]],
  // rows 15-16: kvika rises into the rift; the lava lamp
  ["board", "lamp", "upp", 0, L, ["af", 1, L]],
  ["board", "lamp-rift", "rifuna", 0, L, ["af", 1, L]],
  ["board", "lamp-rise", "rís", 0, L, ["af", 1, L]],
  ["board", "lamp-kvika", "kvika", 0, L, ["af", 1, L]],
  ["board", "lamp-in", "hún", 0, L, ["af", 1, L]],
  ["board", "tag-lettari", "léttari", 0, L, ["af", 1, L]],
  ["board", "tag-berg", "bergið", 0, L, ["af", 1, L]],
  ["board", "tag-vax", "vaxið", 0, L, ["af", 1, L]],
  // row 19: over a thousand degrees
  ["slam", "slam-1000", "þúsund", 0, L, ["hvað", 0, L]],
  // rows 20-21: what happens if it cools? (the prediction pause) … it solidifies
  ["board", "cool", "hvað", 0, L, ["þannig", 0, L]],
  ["board", "cool-hover", "kólnar", 0, L, ["það", 3, L]],
  ["burst", "cool-snap", "storknar", 0, L, 35],
  ["board", "cool-rock", "grjóti", 0, L, ["þannig", 0, L]],
  // rows 22-23: months of pumping, six million tonnes
  ["badge", "badge-months", "mánuðum", 0, L, ["sex", 0, L]],
  ["slam", "slam-6m", "sex", 0, L, ["fremsta", 0, L]],
  // rows 25-27: 100 m short, the harbour saved, the island grown
  ["slam", "slam-100m", "hundrað", 0, L, ["en", 2, L]],
  ["stamp", "stamp-saved", "bjargast", 0, L, ["eyjan", 0, L]],
  ["slam", "slam-area", "þrjú", 1, L, ["og", 6, L]],
];

/** every overlay cue, from a word list */
export function build(W: Word[]): Cue[] {
  const A = (w: string, nth: number, lead: number) => frameOf(wordAt(W, w, nth)) - lead;
  return SPECS.map(([kind, id, word, nth, lead, until]) => {
    const a = A(word, nth, lead);
    if (typeof until === "number") return { kind, id, word, nth, lead, a, b: a + until };
    return { kind, id, word, nth, lead, a, b: A(...until), until: { word: until[0], nth: until[1], lead: until[2] } };
  });
}
export const CUES = build(words as Word[]);
const BY_ID = new Map(CUES.map((c) => [c.id, c]));
/** the cue with this id (throws on a typo) */
export const cue = (id: string): Cue => { const c = BY_ID.get(id); if (!c) throw new Error(`no cue ${id}`); return c; };

// ---------------- captions ----------------
/** yellow words (Word.i): the Skotlisti's highlights, the íðorð (kvika, flekaskil, storknar), Heimaey and the numbers */
const YELLOW: [string, number][] = [
  ["stríð", 0], ["eldfjall", 0], ["heimaey", 0], ["nítján", 0], ["hundruð", 0], ["sjötíu", 0], ["þrjú", 0], ["tólf", 0],
  ["rifnar", 0], ["fiskibátum", 0], ["dauðhrædd", 0], ["höfninni", 0], ["rifna", 0], ["flekaskilum", 0], ["risaflekar", 0],
  ["tvo", 0], ["sentímetra", 0], ["táneglurnar", 0], ["kvika", 0], ["léttari", 0], ["hraunlampa", 0], ["hraun", 0],
  ["ekki", 1], ["eldur", 0], ["kvika", 1], ["þúsund", 0], ["storknar", 0], ["grjóti", 0], ["sex", 0], ["milljónum", 0],
  ["storknar", 1], ["vegg", 0], ["hundrað", 0], ["þrjú", 1], ["hundruð", 1], ["enn", 0], ["að", 7], ["verða", 0], ["til", 0],
  ["ver", 0], ["hana", 0], ["stríðið", 0], ["lið", 0],
];
/** the question held through the one-second prediction pause (row 20) */
export const PAUSE_Q = "Hvað heldurðu?";
/** Sóley's question, on a coloured field like the Geysir short's "SÁPA?" (row 10) */
export const FIELD_Q = "Af hverju?";
export type K1Chunk = Chunk & { field?: boolean };
/** every word the captions anchor on, by name ([word, nth]; tests/kafli01.story.test.ts snapshots them): the yellow
 *  words, Sóley's question on its field (from "af" until "málið"), the pause question (until "það" #3) and the two
 *  reveals, each STORKNAR on its own word */
export const CAPTION_ANCHORS: Record<string, [string, number]> = {
  ...Object.fromEntries(YELLOW.map(([w, n]) => [`yellow:${w}#${n}`, [w, n]])),
  "field-q": ["af", 0], "field-q/b": ["málið", 0], "pause/b": ["það", 3], "reveal#0": ["storknar", 0], "reveal#1": ["storknar", 1],
};
const CA = (k: string, W: Word[]) => frameOf(wordAt(W, ...CAPTION_ANCHORS[k])) - 2;

/** word-by-word captions: quote marks stripped, no overlaps; Sóley's question on its field; the prediction question
 *  held from the end of "kólnar" (its "?" holds the spliced one-second pause) until "Það storknar" */
export function captions(W: Word[]): K1Chunk[] {
  const clean = W.map((w) => ({ ...w, word: w.word.replace(/[„“”"]/g, "") }));
  const hlIdx = new Set(YELLOW.map(([w, n]) => wordAt(W, w, n).i));
  const ch: K1Chunk[] = captionChunks(clean, new Set(), FPS, { ...captionDefaults, hlIdx });
  // row 10: "af hverju rifnar jörðin bara si svona?" -> one held question on a coloured field
  const q0 = CA("field-q", W), q1 = CA("field-q/b", W);
  const inQ = (c: Chunk) => c.a >= q0 && c.a < q1;
  const i0 = ch.findIndex(inQ);
  const out: K1Chunk[] = [...ch.slice(0, i0), { text: FIELD_Q, a: q0, b: ch.filter(inQ).pop()!.b, hl: true, field: true }, ...ch.filter((c) => c.a >= q1)];
  // row 20: the pause. The question holds for the full second before "Það" (wherever the take put the silence: in
  // the "?" of "kólnar", or in the gap after it)
  const p1 = CA("pause/b", W), p0 = p1 - FPS;
  const j = out.findIndex((c) => c.a >= p1);
  if (j <= 0) throw new Error("the prediction pause has no caption before it");
  for (const c of out.slice(0, j)) if (c.b > p0) c.b = Math.max(c.a + 1, p0);
  out.splice(j, 0, { text: PAUSE_Q, a: p0, b: p1, hl: true });
  // the reveal word is never shown before it is spoken: "Það storknar" splits so STORKNAR lands on its own word
  for (let nth = 0; nth < 2; nth++) {
    const at = CA(`reveal#${nth}`, W), i = out.findIndex((c) => /storknar/i.test(c.text) && c.a < at - 1 && c.b > at);
    if (i < 0) continue;
    const c = out[i], [pre, post] = c.text.split(/(?=storknar)/i);
    out.splice(i, 1, { ...c, text: pre.trim(), b: at, hl: false }, { ...c, text: post, a: at });
  }
  return out;
}
export const CAPTIONS = captions(words as Word[]);
