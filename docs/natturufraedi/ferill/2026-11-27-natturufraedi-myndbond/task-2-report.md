# Task 2 report

Status: DONE_WITH_CONCERNS. Commit cc7240b, pushed to claude/amazing-gauss-pxcxzh.

## Implemented
- git mv of the nine look modules to src/shared/look/ and Geysir.tsx story/world/build/cast/Overlays/words.json to src/kaflar/geysir/ (import paths only; no look module imports anything chapter-specific).
- src/shared/timing.ts (Word, norm, Chunk, captionChunks unchanged algorithm, captionSize, wordAt, frameOf).
- src/shared/overlays/{Captions,Slam,Burst,Stamp,Badge}.tsx + util.ts (INK/YEL/ease/lin shared helpers).
- Geysir Overlays.tsx exports GEYSIR_HL, computes CHUNKS once with captionChunks, passes top 1610 (board) / 1390; Timer and boards stay local. Badge shows the digit in the calendar icon parsed from its text.
- src/dev/GlyphTest.tsx + Root.tsx registers GeysirShort (same id/props) and GlyphTest (1080x1920, 60f).
- tools/img_diff.py, vitest 5.1.2 pinned, "test" script, README paths updated.

## TDD
- Fixture dumped first from the original CHUNKS (117 chunks) via throwaway vitest, then removed.
- RED: `npx vitest run tests/timing.test.ts` -> FAIL, cannot resolve ../src/kaflar/geysir/words.json (module missing).
- GREEN: `npx vitest run` -> 1 file, 6 tests passed. `npx tsc --noEmit` clean.

## Regression
PSNR vs baseline: g_100 inf, g_800 inf, g_1500 inf (pixel-identical). Gate 35 dB passed.

## Glyph still (out/after/glyph_0.jpg)
"ÞÉTTING ÐÆÖÁ ÍÚÝÓ" rendered on one line, all letters in the bold geometric display face, white fill with dark stroke; Þ, Ð, Æ, Ö, and all accents present, no serif/system fallback. fonts-data.ts needs no change. Text spans nearly the full width (about 5..1075 px of 1080 at the pop-in scale of frame 0).

## Files
Moves as above; new: shared/timing.ts, shared/overlays/*, dev/GlyphTest.tsx, tests/timing.test.ts, tests/fixtures/geysir-chunks.json, tools/img_diff.py; modified: Root.tsx, package.json, package-lock.json, README.md.

## Self-review
Diff is moves plus lifted code; overlay math preserved (Burst/Stamp/Badge offsets expressed relative to a). Not committed: out/, node_modules, __pycache__.

## Concerns
1. The brief's "chunks never overlap" cannot hold for the unchanged Geysir algorithm: 8 consecutive pairs overlap by 1-5 frames (the 6-frame minimum duration stretch), and the fixture pins that output. The Geysir overlap was harmless before (Captions uses the first match). I tested strict non-overlap on spaced synthetic words and asserted Geysir overlap <= 5 frames. Task 9 may want to fix this for new chapters (e.g. clamp b to next a).
2. GlyphTest caption nearly touches the screen edges at 17 chars (by design of captionSize's 1000 px budget plus pop scale).
