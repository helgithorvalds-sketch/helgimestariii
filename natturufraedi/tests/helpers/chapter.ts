// Every chapter's story test (Recipe T) checks its timeline with these: the shifted fixture (a re-voice moves the
// film with its words), the anchor snapshot (an edited text never re-targets an anchor silently), the caption fit
// (long Icelandic compounds shrink to fit 1000 px; Review Focus 4) and caption chunks that never overlap.
import { expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import PIPELINE from "../../pipeline.json";
import { captionSize, fieldSize, type Word } from "../../src/shared/timing";
import { anchorSnapshot, type SnapshotOpts, type Span } from "../../src/shared/timeline";

/** Kafli nn's longest TOTAL in frames: pipeline.json's maxTotalBy[nn] (Ruling 29: 3000, about 100 s, for 05, 07 and
 *  09), else maxTotal (2700, 90 s). Every chapter's story test asserts 1800 <= TOTAL <= maxTotal("NN"). */
export function maxTotal(nn: string): number {
  return (PIPELINE.maxTotalBy as Record<string, number | undefined>)[nn] ?? PIPELINE.maxTotal;
}

/** what a chapter's story.build(words) returns, as far as the shifted fixture reads it */
type Story = {
  SHOTS: Span[]; TOTAL: number; FLASHES: number[]; BEATS: Record<string, { f: number }>;
  CAMS: Record<number, { f: number }[]>; DOF: { f: number }[]; KICKS: [number, number][];
};
type Timed = { a: number; b: number };

/** The shifted fixture: every word `s` seconds later. Asserts that every word-anchored frame moves by exactly
 *  s * fps: the shot boundaries (the film's first frame stays 0), TOTAL, the flashes, the beats, the camera and lens
 *  keys (a key at frame 0 stays there), the kicks, every cue's a and b, and the captions (same texts). Returns both
 *  builds and the shifted words, for the chapter's own story fields. */
export function shiftedFixture<T extends Story, C extends Timed & { id: string }, K extends Timed & { text: string }>(W: Word[],
  build: { story: (W: Word[]) => T; cues: (W: Word[]) => C[]; captions?: (W: Word[]) => K[] }, s = 1.0) {
  const S = W.map((w) => ({ ...w, start: w.start + s, end: w.end + s }));
  const d = Math.round(s * PIPELINE.fps), moved = (f: number) => (f ? f + d : 0);
  const A = build.story(W), B = build.story(S);
  expect(B.SHOTS.length).toBe(A.SHOTS.length);
  A.SHOTS.forEach((x, i) => {
    expect(B.SHOTS[i].a, `shot ${x.id} a`).toBe(moved(x.a));
    expect(B.SHOTS[i].b, `shot ${x.id} b`).toBe(x.b + d);
  });
  expect(B.TOTAL).toBe(A.TOTAL + d);
  expect(B.FLASHES).toEqual(A.FLASHES.map((f) => f + d));
  expect(Object.keys(B.BEATS)).toEqual(Object.keys(A.BEATS));
  for (const k of Object.keys(A.BEATS)) expect(B.BEATS[k].f, `beat ${k}`).toBe(A.BEATS[k].f + d);
  for (const id of Object.keys(A.CAMS)) expect(B.CAMS[+id].map((k) => k.f), `cams ${id}`).toEqual(A.CAMS[+id].map((k) => moved(k.f)));
  expect(B.DOF.map((x) => x.f)).toEqual(A.DOF.map((x) => moved(x.f)));
  expect(B.KICKS).toEqual(A.KICKS.map(([f, g]) => [f + d, g]));
  const ca = build.cues(W), cb = build.cues(S);
  expect(cb.map((c) => [c.id, c.a - d, c.b - d])).toEqual(ca.map((c) => [c.id, c.a, c.b]));
  if (build.captions) expect(build.captions(S).map((c) => [c.text, c.a - d, c.b - d])).toEqual(build.captions(W).map((c) => [c.text, c.a, c.b]));
  return { A, B, S };
}

/** The anchor snapshot (shared/timeline.ts anchorSnapshot), one row per line, compared with the committed `file`
 *  (relative to the test file). A missing or changed snapshot fails. With UPDATE_SNAPSHOTS=1 a missing or changed
 *  one is written instead, and the test still fails: review the file and commit it (after a deliberate re-voice or
 *  text edit, or for a new chapter's first snapshot). */
export function anchorsMatchSnapshot(file: string, SHOTS: Span[], CUES: Parameters<typeof anchorSnapshot>[1], W: Word[], opts: SnapshotOpts = {}) {
  const text = "[\n" + anchorSnapshot(SHOTS, CUES, W, opts).map((r) => " " + JSON.stringify(r)).join(",\n") + "\n]\n";
  const at = path.resolve(path.dirname(expect.getState().testPath ?? "."), file);
  const have = fs.existsSync(at) ? fs.readFileSync(at, "utf8") : null;
  if (process.env.UPDATE_SNAPSHOTS === "1" && have !== text) {
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, text);
    throw new Error(`wrote the anchor snapshot ${file}: review it, commit it, and run the test again without UPDATE_SNAPSHOTS`);
  }
  if (have === null) throw new Error(`no anchor snapshot ${file}: run the test with UPDATE_SNAPSHOTS=1 to write it, then review and commit it`);
  expect(text, `${file} no longer matches; after a deliberate re-voice or text edit: UPDATE_SNAPSHOTS=1, review, commit`).toBe(have);
}

/** a slam or other big word, as Slam.tsx sets it: `text` at `size` px (letterSpacing in em), and an optional sub line at
 *  subSize (default size x 0.28) with 0.12 em letter spacing */
export type BigText = { text: string; size: number; letterSpacing?: number; sub?: string; subSize?: number };
const GLYPH_EM = 0.62, MAX_W = 1000; // captionSize's rule: an average character is 0.62 em; the frame keeps 1000 px
const width = (text: string, size: number, spacing = 0) => text.length * size * (GLYPH_EM + spacing);

/** Every line fits 1000 px at 0.62 em a character: each caption chunk at captionSize (a field caption at fieldSize,
 *  x1.15), each slam at its size and its letter spacing, and each slam's sub line at its own size and 0.12 em. `except`
 *  names texts known not to fit: Kafli 1's hand-sized slams only (Ruling 2; any other chapter throws), and each must
 *  really not fit, so a stale exception fails too. */
export function captionsFit(chapter: string, chunks: { text: string; field?: boolean }[], slams: BigText[], except: string[] = []) {
  if (except.length && chapter !== "Kafli01") throw new Error(`captionsFit: only Kafli01 may list exceptions (Ruling 2), not ${chapter}`);
  const lines = [
    ...chunks.map((c) => ({ text: c.text, w: width(c.text, c.field ? fieldSize(c.text) : captionSize(c.text)) })),
    ...slams.flatMap((x) => [{ text: x.text, w: width(x.text, x.size, x.letterSpacing) },
      ...(x.sub ? [{ text: x.sub, w: width(x.sub, x.subSize ?? x.size * 0.28, 0.12) }] : [])]),
  ];
  const over = lines.filter((l) => l.w > MAX_W);
  const wide = over.filter((l) => !except.includes(l.text)).map((l) => `${l.text} (~${Math.round(l.w)} px)`);
  const stale = except.filter((t) => !over.some((l) => l.text === t));
  expect(wide, `wider than 1000 px: ${wide.join("; ")}`).toEqual([]);
  expect(stale, `listed as too wide, but they fit: ${stale.join("; ")}`).toEqual([]);
}

/** a Burst's word stays inside its star (shared/overlays/Burst.tsx): the star's yellow fill is 0.78 x its 840 px wide
 *  outer star, 655 px across its middle, and the word (0.62 em a character, as captionsFit) may take at most 0.9 of
 *  that, so its letters never stick out past the points (Kafli 03 review, look round 1, I4) */
export function burstsFit(bursts: { text: string; size: number }[]) {
  const fill = 0.78 * 2 * 420, wide = bursts.filter((b) => width(b.text, b.size) > 0.9 * fill).map((b) => `${b.text} at ${b.size} px (~${Math.round(width(b.text, b.size))} px)`);
  expect(wide, `wider than 0.9 of the burst star's fill (${Math.round(0.9 * fill)} px): ${wide.join("; ")}`).toEqual([]);
}

/** Caption chunks never overlap: each ends at or before the next one starts (captionDefaults' noOverlap) */
export function captionsNeverOverlap(chunks: { text: string; a: number; b: number }[]) {
  const bad = chunks.flatMap((c, k) => (k + 1 < chunks.length && c.b > chunks[k + 1].a ? [`${c.text} [${c.a}, ${c.b}) / ${chunks[k + 1].text} from ${chunks[k + 1].a}`] : []));
  expect(bad, `caption chunks overlap the next one: ${bad.join("; ")}`).toEqual([]);
}
