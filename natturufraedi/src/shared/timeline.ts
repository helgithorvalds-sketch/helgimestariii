// The timeline scaffolding of every chapter's story.ts (moved from Kafli 1's): build(words) derives every shot
// boundary, beat and camera key from a word, frameOf(wordAt(words, word, nth)) - lead, so a re-timed narration re-times
// the film. This module gives it the word anchors (anchors: A, beat, TOTAL), the Skotlisti rows as contiguous shots
// (shotsOf), the frame lookups the film and the world read (lookups: shotAt, layersAt, dofAt), the chapters' caption
// default and the anchor snapshot its story test commits (review Minors 4 and 5).
import PIPELINE from "../../pipeline.json";
import { captionChunks, frameOf, wordAt, type Chunk, type ChunkOpts, type Word } from "./timing";
import type { Key, V3 } from "./camera";

/** cuts and beats land this many frames before their word (the captions' lead) */
export const CUT = 2;
/** frames the picture holds after the last word ends (pipeline.json, shared with voice.py and handrit_check.py) */
export const TAIL = PIPELINE.tail;
const FPS = PIPELINE.fps;

/** a word an event lands on: `lead` frames before the onset of the nth occurrence of `word` */
export type Anchor = { word: string; nth: number; lead: number };
export type Beat = Anchor & { f: number };
/** the lens from frame f: blur cInf (circle of confusion at infinity, px), glided over dur from the previous key */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
/** a shot: id (1..n), frames [a, b), the word it cuts on */
export type Span = { id: number; a: number; b: number; anchor?: Anchor };
/** what a chapter's build(words) returns */
export type Timeline<S extends Span> = {
  SHOTS: S[]; TOTAL: number; XFADE: Record<number, number>; FLASHES: number[]; BEATS: Record<string, Beat>;
  CAMS: Record<number, Key[]>; DOF: Dof[]; KICKS: [number, number][];
};

/** the word anchors of build(words): A(word, nth, lead) is the frame `lead` frames before the word's onset, beat(...)
 *  the same as a named Beat, TOTAL the last word's end + TAIL */
export function anchors(W: Word[], cut = CUT) {
  const A = (word: string, nth = 0, lead = cut) => frameOf(wordAt(W, word, nth)) - lead;
  const beat = (word: string, nth = 0, lead = cut): Beat => ({ word, nth, lead, f: A(word, nth, lead) });
  return { A, beat, TOTAL: Math.round(W[W.length - 1].end * FPS) + TAIL };
}

/** the Skotlisti rows as contiguous shots 1..n: row k cuts on its `at` word ([word, nth], `lead` frames early; the
 *  first row has none and starts at 0) and runs to the next row's cut, the last to `total` */
export function shotsOf<R extends { at?: [string, number] }>(rows: R[], A: (word: string, nth: number, lead: number) => number,
  total: number, lead = CUT): (Omit<R, "at"> & Span)[] {
  const SHOTS = rows.map(({ at: an, ...r }, i) => {
    const a = an ? A(an[0], an[1], lead) : 0;
    return { ...r, id: i + 1, a, b: 0, ...(an ? { anchor: { word: an[0], nth: an[1], lead } } : {}) };
  });
  SHOTS.forEach((s, i) => (s.b = i < SHOTS.length - 1 ? SHOTS[i + 1].a : total));
  return SHOTS;
}

/** a chapter's frame lookups: the shot under frame f, the 3D layers to draw (two across a crossfade XFADE[id] frames
 *  wide, centred on shot id's cut, the new one fading in), and the lens */
export function lookups<S extends Span>(TL: { SHOTS: S[]; XFADE: Record<number, number>; DOF: Dof[] }) {
  const { SHOTS, XFADE, DOF } = TL;
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  const layersAt = (f: number): { id: number; alpha: number }[] => {
    for (const s of SHOTS) {
      const x = XFADE[s.id];
      if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
    return [{ id: shotAt(f).id, alpha: 1 }];
  };
  const dofAt = (f: number) => {
    let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
    const d = DOF[i], p = DOF[Math.max(0, i - 1)];
    const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
    return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
  };
  return { shotAt, layersAt, dofAt };
}

/** an overlay cue (moved from Kafli 1's cues.ts on its first reuse, Kafli 2): a reaction to one spoken word. It lands
 *  `lead` (0-3) frames before the word's onset, a = frameOf(wordAt(words, word, nth)) - lead, and ends on another word
 *  (`until`) or after a fixed run */
export type Cue = { kind: "slam" | "burst" | "stamp" | "badge" | "flash" | "board"; id: string; word: string; nth: number; lead: number; a: number; b: number; until?: Anchor };
/** a chapter's cue table row: [kind, id, word, nth, lead, until]; until = [word, nth, lead] the cue ends on, or a run in
 *  frames */
export type CueSpec = [Cue["kind"], string, string, number, number, [string, number, number] | number];
/** every overlay cue of a chapter, from its table and a word list */
export function cuesOf(specs: CueSpec[], W: Word[]): Cue[] {
  const A = (w: string, nth: number, lead: number) => frameOf(wordAt(W, w, nth)) - lead;
  return specs.map(([kind, id, word, nth, lead, until]) => {
    const a = A(word, nth, lead);
    if (typeof until === "number") return { kind, id, word, nth, lead, a, b: a + until };
    return { kind, id, word, nth, lead, a, b: A(...until), until: { word: until[0], nth: until[1], lead: until[2] } };
  });
}
/** a chapter's cue lookup: the cue with this id (throws on a typo) */
export function cueLookup(CUES: Cue[]) {
  const BY_ID = new Map(CUES.map((c) => [c.id, c]));
  return (id: string): Cue => { const c = BY_ID.get(id); if (!c) throw new Error(`no cue ${id}`); return c; };
}

/** captionChunks' options for every chapter (review Minor 5): no chunk runs into the next. Geysir keeps the default. */
export const captionDefaults: Readonly<ChunkOpts> = { noOverlap: true };

/** a caption chunk; `field` puts it on a coloured field (a held question, like the Geysir short's "SÁPA?") */
export type HeldChunk = Chunk & { field?: boolean };
/** a chapter's caption rules, each on a [word, nth] anchor (CUT frames before the word): the yellow words; the
 *  questions folded onto a field (every chunk from `from` until `to` becomes the one question); the prediction pause
 *  (its question held for the second before `until`); the reveal words, each split onto its own word */
export type CaptionRules = {
  fps: number;
  yellow: [string, number][];
  fields?: { text: string; from: [string, number]; to: [string, number] }[];
  pause?: { text: string; until: [string, number] };
  reveals?: [string, number][];
};
/** word-by-word captions (moved from Kafli 1's and Kafli 2's cues.ts on the second copy, review 2.2 Important 1):
 *  quote marks stripped, no overlaps, the yellow words highlighted; then the fields folded, the pause held for the full
 *  second before its end word (wherever the take put the silence: in the "?" of the word before, or in the gap after
 *  it) and each reveal split so the answer is never shown before it is spoken */
export function heldCaptions(W: Word[], r: CaptionRules): HeldChunk[] {
  const at = ([w, n]: [string, number]) => frameOf(wordAt(W, w, n)) - CUT;
  const clean = W.map((w) => ({ ...w, word: w.word.replace(/[„“”"]/g, "") }));
  const hlIdx = new Set(r.yellow.map(([w, n]) => wordAt(W, w, n).i));
  let out: HeldChunk[] = captionChunks(clean, new Set(), r.fps, { ...captionDefaults, hlIdx });
  for (const fd of r.fields ?? []) {
    const q0 = at(fd.from), q1 = at(fd.to), inQ = (c: Chunk) => c.a >= q0 && c.a < q1, i0 = out.findIndex(inQ);
    out = [...out.slice(0, i0), { text: fd.text, a: q0, b: out.filter(inQ).pop()!.b, hl: true, field: true }, ...out.filter((c) => c.a >= q1)];
  }
  if (r.pause) {
    const p1 = at(r.pause.until), p0 = p1 - r.fps;
    const j = out.findIndex((c) => c.a >= p1);
    if (j <= 0) throw new Error("the prediction pause has no caption before it");
    for (const c of out.slice(0, j)) if (c.b > p0) c.b = Math.max(c.a + 1, p0);
    out.splice(j, 0, { text: r.pause.text, a: p0, b: p1, hl: true });
  }
  for (const rv of r.reveals ?? []) {
    const t = at(rv), word = rv[0], i = out.findIndex((c) => new RegExp(word, "i").test(c.text) && c.a < t - 1 && c.b > t);
    if (i < 0) continue;
    const c = out[i], [pre, post] = c.text.split(new RegExp(`(?=${word})`, "i"));
    out.splice(i, 1, { ...c, text: pre.trim(), b: t, hl: false }, { ...c, text: post, a: t });
  }
  return out;
}

/** [id, "word#nth", the word's Word.i, the word after it (null at the end)] */
export type AnchorRow = [id: string, ref: string, wordIndex: number, nextWord: string | null];
/** what else anchorSnapshot resolves: the story's beats, and `extra` anchors under their own names (caption-level ones:
 *  the highlighted words, the pause question, a field caption's first and last word) */
export type SnapshotOpts = { beats?: Record<string, Anchor>; extra?: Record<string, [word: string, nth: number]> };
/** every word anchor of a chapter, resolved (review Minor 4): shots ("shot:<id>"), cue starts and ends ("cue:<id>",
 *  "cue:<id>/b"), the extra anchors (their keys) and beats ("beat:<name>"). Anchors resolve by occurrence, so a text
 *  edit after the timing silently re-targets every later one; the chapter's story test commits this list and fails
 *  when a row changes. */
export function anchorSnapshot(SHOTS: Span[], CUES: { id: string; word: string; nth: number; until?: { word: string; nth: number } }[],
  W: Word[], { beats = {}, extra = {} }: SnapshotOpts = {}): AnchorRow[] {
  const row = (id: string, word: string, nth: number): AnchorRow => {
    const w = wordAt(W, word, nth), next = W[W.indexOf(w) + 1];
    return [id, `${word}#${nth}`, w.i, next ? next.word : null];
  };
  return [
    ...SHOTS.filter((s) => s.anchor).map((s) => row(`shot:${s.id}`, s.anchor!.word, s.anchor!.nth)),
    ...CUES.flatMap((c) => [row(`cue:${c.id}`, c.word, c.nth), ...(c.until ? [row(`cue:${c.id}/b`, c.until.word, c.until.nth)] : [])]),
    ...Object.entries(extra).map(([k, [word, nth]]) => row(k, word, nth)),
    ...Object.entries(beats).map(([k, b]) => row(`beat:${k}`, b.word, b.nth)),
  ];
}
