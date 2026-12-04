# E. Timeline (tímalína): Recipe T, task N.2

This step needs gate (c) for the chapter: a final `src/kaflar/kafliNN/words.json` and `hljod/kafliNN/voice.wav`.

**Reference implementation:**
- the pilot, `src/kaflar/kafli01/` (`story.ts`, `cues.ts`, `Overlays.tsx`, boards);
- the first finished N.2 after it, `src/kaflar/kafli02/`.

Shared pieces: `src/shared/{camera.ts, timeline.ts, timing.ts, film.tsx, overlays/*}` and
`tests/helpers/chapter.ts`.

## Order inside the task

1. **The carried world items first.** These are the leftovers from the N.1 review, recorded in STADA.md. They go in
   their own commit (`Kafli NN: heimur — síðustu lagfæringar`).
2. **Tests (RED)** in `tests/kafliNN.story.test.ts`, using `shiftedFixture`, `anchorsMatchSnapshot` and `captionsFit`:
   - shots contiguous; `1800 ≤ TOTAL ≤` the chapter's cap (`pipeline.json`: 2700, or `maxTotalBy` for 05, 07, 09);
   - every cue lands 0–3 frames before its word;
   - scenes within the chapter's set;
   - board caption top 1610;
   - **shifted fixture:** +1.0 s moves every word-anchored boundary and cue by exactly +30 frames;
   - **pause:** the `HVAÐ HELDURÐU?` caption holds through the spliced pause, and the reveal lands on the first word
     after it;
   - **caption fit:** `captionSize(t) * 0.62 * t.length ≤ 1000` for every chunk and slam. Long compounds like
     GRÓÐURHÚSALOFTTEGUND shrink.
   - `expectPerDrawSafe` on the posed World for every real shot.
3. **Implement `story.ts` `build(words)`.**
   - Every boundary comes from `wordAt` / `frameOf`. No hard-coded frames.
   - Use `shared/timeline.ts` (the `A`/`beat` helpers, rows → contiguous SHOTS) and `shared/camera.ts` (creeping
     holds, smootherstep glides, flip-kicks, 4–5° rolls).
   - It produces `SHOTS`, `TOTAL`, `XFADE`, `FLASHES` and `CUES`.
4. **`cues.ts`, `Overlays.tsx`, `boards/*.tsx`.**
   - One file per board family, each ≤ 400 lines.
   - Boards follow `kafli01/boards.tsx`: navy `BOARD_BG`, `Tag`, `Arrow`, `PenPic`, `pop`.
5. **Anchor snapshot.**
   - `UPDATE_SNAPSHOTS=1 npx vitest run tests/kafliNN.story.test.ts` writes `tests/fixtures/kafliNN-anchors.json`
     and still fails.
   - Review the file, commit it, and run again.
6. **Per-shot cameras and the look.**
   - Every real shot gets its own camera (fov, position, sky share, DOF focus).
   - Start from the N.1 review's YES WITH framing notes.
   - Apply the daylight rules in [heimur.md](heimur.md).
7. **Stills and output.**
   - Render a middle-of-shot still for every shot into `out/kNNt/`, then a sheet. `still_check.py` must exit 0.
   - `tools/regress.sh` must stay identical.
   - Run `npx tsx tools/export_shots.ts KafliNN`, which writes `out/kafliNN/shots.json` (used by sound and render).
8. **Commit** `Kafli NN: tímalína, yfirlag og skýringarspjöld`, then push.

## On-screen text rules (the pilot's and the user's direction)

- **Captions.**
  - Word by word: one to three words at a time, in the lower middle.
  - Bold uppercase Plus Jakarta Sans, white with a thick plum stroke. Key íðorð are yellow.
  - Caption top is 1390 on 3D shots and 1610 on boards.
  - Use the chapter default `captionChunks({ noOverlap: true })`.
- **Overlays.**
  - Slams: the hook word, numbers with units, the punch word ("BÚMM!").
  - Badges and stamps (dates, counters) where they carry the story.
- **Only terms the narrator says appear on screen.** Spell á, ð, þ, æ, ö correctly. Symbols → ≈ ² ° ₂ are in the
  font subsets; check new ones in `src/dev/GlyphTest.tsx`.
- **Placement.** Nothing covers a face or a board label. Every reaction lands 0–3 frames before its word.

## The review (the ≥ 7 gate)

A fresh reviewer scores every shot /10 against the pilot. The bar is ≥ 7 for every shot, in at most 3 look rounds.
The implementer's report carries a per-shot self-score table (shot | rows | still | self /10 | what would lift it).
Self-scores are not the gate.
