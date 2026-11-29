// Every chapter's story test (Recipe T) checks its timeline with these: the shifted fixture (a re-voice moves the
// film with its words), the anchor snapshot (an edited text never re-targets an anchor silently) and the caption fit
// (long Icelandic compounds shrink to fit 1000 px; Review Focus 4).
import { expect } from "vitest";
import PIPELINE from "../../pipeline.json";
import { captionSize, type Word } from "../../src/shared/timing";
import { anchorSnapshot, type Anchor, type Span } from "../../src/shared/timeline";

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
 *  (relative to the test file). A missing file is written (outside CI); after a deliberate re-voice or text edit,
 *  review the change and re-run with `npx vitest run -u`. */
export async function anchorsMatchSnapshot(file: string, SHOTS: Span[], CUES: Parameters<typeof anchorSnapshot>[1], W: Word[],
  BEATS: Record<string, Anchor> = {}) {
  const rows = anchorSnapshot(SHOTS, CUES, W, BEATS);
  await expect("[\n" + rows.map((r) => " " + JSON.stringify(r)).join(",\n") + "\n]\n").toMatchFileSnapshot(file);
}

/** Every caption chunk at captionSize and every slam at its own size fits 1000 px, at 0.62 em a character (the
 *  rule captionSize sizes by). `except` names slam texts known not to fit (Kafli 1 only, Ruling 2); each must really
 *  not fit, so a stale exception fails too. */
export function captionsFit(chunks: { text: string }[], slams: { text: string; size: number }[], except: string[] = []) {
  const wide = (text: string, size: number) => size * 0.62 * text.length > 1000;
  const over = [...chunks.filter((c) => wide(c.text, captionSize(c.text))), ...slams.filter((x) => wide(x.text, x.size))].map((x) => x.text);
  expect(over.filter((t) => !except.includes(t)), "wider than 1000 px").toEqual([]);
  expect(except.filter((t) => !over.includes(t)), "listed as too wide, but they fit").toEqual([]);
}
