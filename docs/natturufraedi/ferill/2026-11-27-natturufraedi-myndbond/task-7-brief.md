### Task 7: Chapter 1 timeline, cameras, overlays and explainer boards

*Starts only after gate (c).*

**Files:**
- Modify: `natturufraedi/src/kaflar/kafli01/story.ts`. Replace the sampler with the real timeline:
  - `SHOTS`, `XFADE`, `FLASHES`, cameras, `dofAt`;
  - every boundary derived from `words.json` via `wordAt`/`frameOf`, never typed in as a frame number;
  - `TOTAL = frameOf(last word end) + 18`.
- Create: `natturufraedi/src/kaflar/kafli01/cues.ts`:
  - `type Cue = { kind: "slam" | "burst" | "stamp" | "badge" | "flash" | "board"; id: string; word: string; nth: number; lead: number; a: number; b: number }`
  - `export const CUES: Cue[]`, where `a = frameOf(wordAt(W, word, nth)) - lead`.
- Create: `natturufraedi/src/kaflar/kafli01/Overlays.tsx`, composing the shared `Captions` / `Slam` / `Burst` / `Badge`
  from `CUES` plus 4 boards:
  - `BoardLayers`: jarðskorpa, möttull, ytri/innri kjarni, as a cutaway under the town;
  - `BoardPlates`: Norður-Ameríkuflekinn ← → Evrasíuflekinn, "2 cm á ári" next to a fingernail;
  - `BoardLavaLamp`: hraunlampi → kvika; hot means lighter, so it rises; the mapping is labelled;
  - `BoardCooling`: kvika + sjór → hraun storknar; a thermometer drops from about 1000 °C.
  - Highlight set: kvika, flekaskil, flekar, storknar/storknun, hraun, eldgos, Heimaey, plus the numbers.
- Create: `natturufraedi/tools/export_shots.ts`, run with `npx tsx`. It writes `out/kafli01/shots.json` in
  `short_qa.py`'s format (`shots`, `flash`, `xfade`).
- Test: `natturufraedi/tests/kafli01.story.test.ts`

**Interfaces:**
- Consumes: `words.json` (Task 5), `timing.ts` and the overlays (Task 2), scenes, `lavaFront` and `fissure` (Task 6).
- Produces: `CUES`, `TOTAL`, `SHOTS`, and `out/kafli01/shots.json` for Tasks 8–9.

- [ ] **Step 1: Write the failing tests.**
  - `SHOTS` are contiguous from 0 to `TOTAL`.
  - `1800 ≤ TOTAL ≤ 2700`.
  - Every cue has `0 ≤ lead ≤ 3`.
  - Every scene in `SHOTS` is in the Task 6 set.
  - Board shots put captions at top 1610.
  - **Shifted fixture:** rebuild `SHOTS` and `CUES` from `words.json` with every time +1.0 s (export a
    `build(words: Word[])` factory from `story.ts` and `cues.ts`). Every word-anchored boundary and every cue `a` moves
    by exactly +30 frames.
- [ ] **Step 2: Run the tests to verify they fail.** Expected: FAIL.
- [ ] **Step 3: Implement** the story timeline, cues, overlays and boards from the Skotlisti.
  - Camera grammar as in the Geysir `story.ts`: `dolly`/`zoom`/`pushK`, glides 18–40 f, creeping holds, 4–5° rolls on
    drama, flip-kicks on impacts.
  - Lens blur on close-ups only.
- [ ] **Step 4: Run the tests and the typecheck.** Expected: PASS.
- [ ] **Step 5: Render stills.** Render a still at the middle of every shot, then run `still_check.py`.
  Fix any shot where a caption or slam covers a face or a board label.
- [ ] **Step 6: Export the shots, commit and push** ("Kafli 1: tímalína, yfirlag og skýringarspjöld").

