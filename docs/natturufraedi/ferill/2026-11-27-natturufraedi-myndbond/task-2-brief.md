### Task 2: Split out the shared kit (look, timing, overlays) without changing the Geysir short

**Files:**
- Move to `natturufraedi/src/shared/look/`: `ink.ts lensblur.ts grade.ts shade.ts cardshade.ts lights.ts paint.ts toon.ts fx.ts`.
  These import nothing chapter-specific; check with grep and fix import paths only.
- Move to `natturufraedi/src/kaflar/geysir/`: `Geysir.tsx story.ts world.ts build.ts cast.ts Overlays.tsx words.json`
- Create: `natturufraedi/src/shared/timing.ts`
- Create: `natturufraedi/src/shared/overlays/{Captions.tsx,Slam.tsx,Burst.tsx,Stamp.tsx,Badge.tsx}`, lifted from the
  Geysir `Overlays.tsx` (`Captions`, `Slam`, `Boom`→`Burst`, `Stamp`, `DayCounter`→`Badge`) and made generic through props.
- Create: `natturufraedi/src/dev/GlyphTest.tsx`, a composition `GlyphTest`, 1080×1920, 60 frames, `Captions` showing
  `ÞÉTTING ÐÆÖÁ ÍÚÝÓ` (Task 9's chunk test renders it too)
- Modify: `natturufraedi/src/Root.tsx` (import paths; register `GlyphTest`)
- Create: `natturufraedi/tools/img_diff.py` (`psnr(a: str, b: str) -> float`; CLI exits 1 below a threshold argument)
- Test: `natturufraedi/tests/timing.test.ts` (vitest) and `natturufraedi/tests/fixtures/geysir-chunks.json`

**Interfaces:**
- Produces, in `src/shared/timing.ts`:
  - `type Word = { i: number; word: string; start: number; end: number }` (seconds)
  - `norm(w: string): string`: lowercase; keeps `a–z áéíóúýþæöð 0–9`
  - `type Chunk = { text: string; a: number; b: number; hl: boolean }` (frames)
  - `captionChunks(words: Word[], highlight: ReadonlySet<string>, fps = 30): Chunk[]`: the Geysir `CHUNKS` algorithm, unchanged
  - `captionSize(text: string): number`: `min(GeysirRule(len), floor(1000 / (0.62 * len)))`, where GeysirRule gives
    112, then 98 above 9 characters, then 86 above 13
  - `wordAt(words: Word[], text: string, nth = 0): Word`: matches by `norm`. Throws `Error("word not found: <text>#<nth>")`
  - `frameOf(w: Word, fps = 30): number`, which is `Math.round(w.start * fps)`
- Produces, overlay components (props):
  - `Captions {f, chunks, top}`
  - `Slam {f, a, b, text, top, size, rot?, col?, sub?}`
  - `Burst {f, a, text}`
  - `Stamp {f, a, b, text}`
  - `Badge {f, a, b, text, icon?: "calendar" | "clock"}`
- Consumes: the Task 1 baseline stills.

- [ ] **Step 1: Save the regression fixture before moving anything.**
  Write a throwaway vitest step that imports the current Geysir `Overlays.tsx` `CHUNKS`.
  Export `CHUNKS` temporarily if needed, then dump it to `tests/fixtures/geysir-chunks.json`.
- [ ] **Step 2: Write the failing tests** in `tests/timing.test.ts`:
  - `captionChunks(geysirWords, GEYSIR_HL)` deep-equals the fixture (`GEYSIR_HL` is the Geysir highlight set, exported from `kaflar/geysir/Overlays.tsx`);
  - chunks never overlap: `chunks[k].b <= chunks[k+1].a`;
  - `norm("Þrýstingurinn,") === "þrýstingurinn"`;
  - `captionSize("EN") === 112`;
  - `captionSize("JARÐSKORPUFLEKARNIR") * 0.62 * 19 <= 1000`;
  - `wordAt(geysirWords, "BÚMM").word` starts with `"BÚMM"`;
  - `() => wordAt(geysirWords, "xyz")` throws `"word not found: xyz#0"`.
- [ ] **Step 3: Run the tests to verify they fail.** Run `npx vitest run tests/timing.test.ts`.
  Expected: FAIL (module missing).
- [ ] **Step 4: Implement `timing.ts`, the shared overlays and the moves.**
  The Geysir `Overlays.tsx` then composes the shared components. The `captionSize` rule replaces the inline size rule.
- [ ] **Step 5: Run the tests and the typecheck.** Run `npx vitest run && npx tsc --noEmit`. Expected: PASS, no errors.
- [ ] **Step 6: Regression check.**
  Re-render `GeysirShort` stills 100, 800 and 1500 to `out/after/`.
  Then run `python3 tools/img_diff.py out/baseline/g_800.jpg out/after/g_800.jpg 35` (and the same for 100 and 1500).
  Expected: PSNR ≥ 35 dB.
- [ ] **Step 7: Glyph check.**
  Render the `GlyphTest` still and view it. Every letter must be the bold display face; no letter may fall back to a
  serif or system font. If one does, extend `fonts-data.ts` with that glyph subset.
- [ ] **Step 8: Commit and push** ("Sameiginlegt útlit, tímasetning og yfirlag").

