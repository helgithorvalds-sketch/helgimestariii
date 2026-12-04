# Task 2.2 review 1: Kafli 02 timeline (cab1502..deb8ebd)

All checks ran on an export of deb8ebd (`git archive`), with a cab1502 export used for the pilot comparison.

### Spec Compliance
- ✅ **29 shots and 8 boards.** The shots are rows 1–29 in Skotlisti order, and every scene matches the Skotlisti. The boards are rows 8, 9, 13, 14, 15, 16, 22 and 25. `TOTAL` = 2569 (85.039 s → 2551, plus the 18-frame tail). The exported `shots.json` has 29 shots, flashes at 67 and 489, crossfades at 851–861 and 2304–2316, and 40 cues. It is byte-identical to `out/kafli02/shots.json`.
- ✅ **The pause after `sér#1`.** "sér?" (i = 140, 57.143–58.324 s) carries the spliced second. HVAÐ HELDURÐU? holds frames 1720–1750. Row 20 ends at 1750, and row 21 cuts at 1750 on "Það" (`kafli02/cues.ts:111-115`, `story.ts:55-56`). MISSIR is split onto its own word (`cues.ts:117-121`). Rendered frames 1725 and 1745 show the held question.
- ✅ **The four carried world must-fixes.** The lake line is restored (`cutaways.ts:188`). Berg has the rime ribbons (`sets.ts:102-157`) and a lifted basalt shade; the face now renders warm grey (#635e55), not navy. Skafl has the kóf sheets, 3:1 flake streaks and plumes (`cast.ts:144-176`). The log pit's walls no longer cast shadows, and s_2350 shows no wedge. One partial: the grass is "muted" in albedo (#6b8048) but still renders lime, #779531 on s_1502 (Minor 5).
- ✅ **Per-draw guard on every real shot.** `expectPerDrawSafe` runs on one World posed on all 21 3D shots, and on both Worlds of each crossfade, with a check that `glassLitMat` is never written. The page-wide `setWindowGlow` is gone, and the yard now has its own per-World lit-window material. I also checked the half of the rule the guard can't see: every per-frame material write in `world.ts` (the frost and rime `alphaTest`, the crackIce colour, the sea colour) hits a material built per World. None hits a page-wide `kmat` cache.
- ✅ **Anchor snapshot committed.** It is in `tests/fixtures/kafli02-anchors.json` and is matched by `anchorsMatchSnapshot`. It includes the beats and caption anchors (pilot Minor 4).
- ✅ **Tests per Recipe T Step 1.** The test covers:
  - contiguity and 1800 ≤ TOTAL ≤ 2700;
  - a cue lead of 0–3;
  - scenes within the set;
  - caption top 1610 on boards and 1390 elsewhere;
  - the shifted fixture (the helper asserts shots, TOTAL, flashes, beats, cameras, DOF, kicks, cues and captions; the chapter test adds ramp, spall and swap);
  - the pause hold, including the variant with the silence in the gap;
  - captionsFit for every chunk, slam and burst, with no exceptions;
  - glyph coverage;
  - export_shots.

  On the export, `tests/kafli02.story.test.ts` and `tests/kafli01.story.test.ts` pass, 41/41.
- ✅ **Pilot byte-identity.**
  - `tools/regress.sh` on the export, alone on an idle machine: all 11 stills byte-identical.
  - The pilot's `shots.json` (`export_shots Kafli01`) is byte-identical between the cab1502 and deb8ebd exports (sha256 8ff6cba1…).
  - `tests/kafli01.story.test.ts` is unchanged in the diff and green.
  - The move is pure. `cuesOf` and `cueLookup` are the old `build` and `cue` bodies verbatim, and `FieldCaption` is verbatim with its prop type widened. No removed import is still used in `kafli01/Overlays.tsx`. The importers (`registry.ts`, `boards.tsx`, `Overlays.tsx`, the story test) resolve unchanged.
- ✅ **The daylight key.** `KEYS` sets every outdoor scene to |az| 100–130 and el 22–32. Rows 18–19 use az 120. The aerial rows 3, 20 and 29 use el 16. The contract test enforces this per shot.
- ✅ **Only spoken terms on screen.** Every slam, burst, badge, stamp, field and board label is either spoken or is a Skotlisti overlay (HORFIN, 1×/2×, 64×, VINDUR = FLÓÐ …). All files are ≤ 303 lines, and the boards are ≤ 152.
- ❌ **Row 20, Skotlisti "straumörvarnar styttast" (the current's arrows shorten).** Nothing draws arrows on row 20 (`story.ts:55`; no arrow anywhere in `cast.ts`, `world.ts` or `Overlays.tsx`). The deviation is not logged.
- ❌ **Row 8, Skotlisti "skeiðklukka telur eina sekúndu" (the stopwatch counts one second).** The stopwatch is cued on "sekúndu" (`cues.ts:24`, frame 618). The counter rolls over 570–602 with the hand standing at 12 (rendered frames 540, 600 and 615). The hand then runs for only 22 frames before the cut at 640 (frame 635), so the watch never counts the second alongside the count.
- ❌ **Move code, never copy it.** Kafli 02's `captions()` re-implements the pilot's field-fold, pause-hold and reveal-split algorithm line for line (Important 1).
- ⚠️ **Cannot verify from the diff:** the implementer's Kafli 03–07 `cmp` claim. Low risk: the shared changes are additive (new exports in `timeline.ts`, a new `FieldCaption.tsx`), and no other chapter's imports changed.

### Strengths
- The cross-cutting move is clean and proven three ways: regress, the pilot's `shots.json`, and the pilot story test. Kafli 1 keeps its exports (`build`, `cue`, `Cue`), so nothing downstream moved.
- The timeline is word-driven throughout:
  - `ShotDef.ramp` puts each world change on its words (the bridge tears on "hrifsaði", the wall breaks on "brýst", the frost runs "vatn" → "út", the drift runs "hægir" → "skafl");
  - `swap` puts the face changes on "grjótið?" and "brúna" (rendered frames 1395/1435 and 2400/2440 show the switch);
  - the shifted fixture pins all of it.
- The pause is handled exactly, including a re-aligned-take variant test.
- The per-draw fix is right: the page-wide window glow is replaced with a per-World material, and the crossfade test checks the cached glass is never written.
- The boards are clean pilot style: navy, ink, Tag/Arrow/pop, content in y 300–1560, and only spoken labels. Rows 13–16 and 22 are clear and lively explainers.
- The report is candid: it flags rows 6 and 10, the Burst overlap and the flaky regress under load. The stills in `out/k2t` are current: my 29 renders on the export are byte-identical to them.

### Issues

#### Critical
None.

#### Important
1. **Verbatim copy of the pilot's caption algorithm.** `src/kaflar/kafli02/cues.ts:101-122` and `src/kaflar/kafli01/cues.ts:97-120` share:
   - the quote strip and `hlIdx` lines;
   - the field fold;
   - the pause hold: `p1`/`p0`, the `findIndex`, `throw new Error("the prediction pause has no caption before it")`, the trim loop and the `splice`, all identical;
   - the reveal split (storknar → missir).

   *Why:* the global "move code, never copy it" rule, and the first-reuse moment is now. Every N.2 (chapters 3–10) needs this same pause, field and reveal logic, so leaving it would mean nine copies.

   *Fix:* move it into `src/shared/timeline.ts`, either as one `heldCaptions(W, { yellow, fields, pause, reveals, fps })` or as three helpers: `foldField`, `holdPause` and `splitReveal`. Both chapters call it; Kafli 1's single field and two reveals are the general case. Prove it with regress, the pilot `shots.json` and the pilot story test, as was done for `cuesOf`. The repeated `captionTop`/`SlamAt` one-liners can go with it.
2. **Row 20's current arrows are missing** (the Skotlisti's "Á skjá", not logged). This is the prediction shot, and the arrows are what make "hægir á sér" (slows down) explicit during the held question.

   *Fix:* add 3–4 shared `Arrow`s on row 20, in the Overlays or as world cards over the fan, whose length scales with `1 - st.slow`. Alternatively, get the deviation logged by the controller.
3. **Row 8: the stopwatch does not count the second with the counter.** See the spec item above (`cues.ts:23-24`, `boards/magn.tsx:44-49`).

   *Fix:* cue `tonn-tick` on "fimmtíu" with the count. Make the count run over exactly 30 frames (`interpolate(f, [cnt, cnt + 30], …)`), so the counter lands on 50.000 just as the hand completes one turn, and the slam lands on "tonn".
4. **Eight shots are below the look bar.** See the look-gate table for each fix.

#### Minor
1. **`kmatLift` duplicates the shared `kmat`** (`kafli02/sets.ts:74-81`, a second page-wide Map with the same 3-line body plus `lift`). Give `shared/kit/batch.ts` `kmat` an optional `lift = 1` (opt-in, byte-identical by default) and delete the copy.
2. **The brief said "check every board string renders in GlyphTest, or add it".** `×` is not in `src/dev/GlyphTest.tsx:12` (`SIGNS`). The coverage test is good, but add `×` and `=` to `SIGNS` as asked.
3. **`boards/magn.tsx:113`:** the comment says "top right", but the clock sits bottom right (`translate(900 1495)`).
4. **The shared `Burst`** (`shared/overlays/Burst.tsx`) has a fixed 35-frame life and a fixed centre (540, 500). The answer to the question asked: make it a shared, opt-in change, not a chapter hack. Add optional `dur` (default 35) and `cy` (default 420) props. The defaults reproduce today's bytes, and regress proves it. Wrapping it in a translated div chapter-side would be a workaround that every chapter repeats.
   - On row 2 the overlap with the truss top and BRÚ?! is tolerable (the shot passes at 7). A `dur` of about 18, ending before BRÚ?! lands at 86, would clean it up.
   - The props matter more on row 7 (the burst covers the falling lip blocks for 33 of the shot's 38 frames) and on row 19 (see the table).
5. **Row 18's grass still reads lime** (#779531 rendered, from the #6b8048 albedo). Drop its saturation further (e.g. #66704a), since the clear day's key pushes it.
6. **Rows 11 and 26: the far massif is a flat, uninked grey wedge** covering about 20 % of the frame. At fov 24 on row 11 it looms. Thin its fog, or give it ink and tone, so it reads as a mountain.
7. **The counter digits.** Every place rolls continuously by its own fraction, so mid-count the leading digits sit half-scrolled: s_581 reads "½4 6.½9 7 9", and frame 600 reads "50.098". That reads as a cut-off first digit and an overshoot. (It is not the frame edge: the box spans x 60–1020.) Fix: odometer carry, where a place rolls only while the place below passes 9 → 0.
8. **The "≈ 20 ÓLYMPÍULAUGAR" tilt** (rot −3) is the house slam style (the pilot uses ±4–5), so it is not a defect. At 86 px in white it reads as a heading. Optional: set "≈ 20" big, with "ÓLYMPÍULAUGAR Á SEKÚNDU" as the sub.
9. **Row 25** uses "=" tags where the Skotlisti says "örvar á milli" (arrows between). Fine, but log it.
10. **`ShotDef.slow`'s whole-shot run has no test of its own**, as the report says.

### Look gate
I judged the 29 mid-shot stills at full resolution, scale 0.5. They are byte-identical to `out/k2t`. I also rendered 75 motion and overlay frames on the export, saved in `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/rvk2/mot/`. The bar is `tests/fixtures/regress/Kafli01/*.jpg` and `GeysirShort/*.jpg`.

| shot | rows | still | score /10 | what holds it back / the fix (for any < 7) |
|---|---|---|---|---|
| 1 | 1 hook | s_31 | 6.5 | The DOF focus sits 120 m in front of the arch (`story.ts:147`), so the snout, the very "undan jökli", is a white smear with blurred ink across the top third, and the arch is about 8 % of the frame height. **Fix:** focus on the arch (z = SNOUT.z). Bring the lens lower and closer (C1, `story.ts:80`) so the arch and its breakers are ≥ 25 % of the height, with the torrent and bergs widening below. |
| 2 | 2 bridge snatched | s_98 | 7 | The tear reads well across frames 70–128. The truss is about 18–20 % of the height. The burst covers the truss top for its 35 frames, and three text layers stack (BÚMM, BRÚ?!, the caption). Polish: Minor 4, and a lower, closer lens. |
| 3 | 3 aerial 1996 | s_189 | 7 | Clean map read. The glacier is pale. |
| 4 | 4 eruption section | s_287 | 7 | Reads clearly; the cavity grows 250 → 320. |
| 5 | 5 lake, 5 VIKUR | s_378 | 6.5 | The lake is a 2–3 % sliver at the right edge, with no visible growth or lift between 340 and 415. The badge carries the meaning alone. **Fix:** reframe C5 (`story.ts:91`) so the lake lens sits mid-frame. Let melt 0.3 → 0.8 visibly thicken the water and lift the shelf (or scale the lake's thickness up in this set) so it reaches ≥ 15 % of the height by the end. |
| 6 | 6 the ice gives | s_454 | 6 | An abstract close-up of stripes. The "cracks" are floating zigzags that reach neither the lake nor the surface, and the lift isn't visible (430 → 478). **Fix:** pull C6 (`story.ts:92`) wide to the whole shelf over the lake. Draw the cracks as inked fractures running from the lake up through the ice to a bulging surface, widening on "heldur" with the kick. |
| 7 | 7 burst | s_503 | 7 | Strong. The blocks are under the burst for most of the shot (Minor 4). |
| 8 | 8 50.000 tonn | s_581 | 6 | The meaning breaks: the counter rolls while the stopwatch stands still, and the watch runs only in the last 22 frames and is cut mid-sweep (frames 540, 600, 615, 635). Half-scrolled digits (s_581) and "50.098" at frame 600. **Fix:** Important 3 and Minor 7. |
| 9 | 9 20 pools | s_685 | 7 | Drains and refills every tick (frames 665, 700, 725). Tilt per Minor 8. |
| 10 | 10 bergs | s_759 | 6 | The bergs are about 12 % of the height. The top 35 % is the out-of-focus glacier and sky, a smear with blurred ink. No rolling or colliding is visible (740 → 780). **Fix:** a water-level lens 3–5 m up, 40–60 m off, among 3–4 hero bergs that fill ≥ 30 % of the height, tilted down so the snout is ≤ 15 % and the sky gone. Give the bergs a roll and a bump on "berast" (a per-berg spin and an impulse in `iceAt`). |
| 11 | 11 HORFIN | s_822 | 7 | The bridge with its torn gap reads well, and HORFIN sits clear of it. Polish: Minor 6, the flat grey massif. |
| 12 | 12 VATN ER MJÚKT? | s_916 | 7 | Face, pour and field all read. Sóley is cut at the right edge. |
| 13 | 13 river section | s_1041 | 7 | Clean. Sparse until the load arrives at 1050. |
| 14 | 14 2× HRAÐAR | s_1129 | 7.5 | |
| 15 | 15 64× ÞYNGRI | s_1206 | 7 | The balance reads, and Kári's inset arrives at 1217. |
| 16 | 16 ROF | s_1322 | 7 | |
| 17 | 17 HVAÐAN? | s_1418 | 6.5 | Face, field and the swap on "grjótið?" are good. But what she looks at, the mountains and the glacier the line asks about, is absent: the window is a sky strip and the top quarter is blank headliner. **Fix:** frame C17 (`story.ts:104`) from the opposite front seat, three-quarter, so her side window fills the upper third with the glacier and mountains (the car at carX 200 is nearest them). Or lower the lens so the window band replaces the headliner. |
| 18 | 18 frost in the crack | s_1502 | 7 | The crack, the trickle and the rime read; the face is no longer navy. Grass per Minor 5. |
| 19 | 19 KRAKK | s_1603 | 5.5 | The key moment is lost:<br>• the flake breaks at the frame's top-left edge, under KRAKK! (1565/1580);<br>• the slab reads slate-navy (#4e4f6e) with a violet shadow (#23243a), against the "no violet casts" rule;<br>• the pieces hop out of frame, so frame 1640 ("VEÐRUN") is an empty face;<br>• frost feathers are scattered over the black void where the flake was.<br>**Fix:**<br>• reframe C19 and C19b (`story.ts:108-109`) so the flake starts mid-frame, below the burst's band, with the hop path down the talus in frame;<br>• give the slab's front the lifted basalt material and its sides a neutral grey (not #6b6d74 under the cool shade);<br>• mask the frost alpha out of the flake's bed;<br>• optionally `cy` on the burst (Minor 4). |
| 20 | 20 flood slows (pause) | s_1701 | 7 | The lobed fan and the slowing read (1660 → 1745), and the pause question is legible. The missing arrows are a spec item (Important 2). |
| 21 | 21 MISSIR FARMINN | s_1773 | 7 | Reads (1757/1785). Polish: the water is murky tan and the falling stones are dots. Clear the water a little and enlarge the near grains. |
| 22 | 22 SET | s_1854 | 7 | |
| 23 | 23 kóf to the red house | s_1960 | 7 | The house reads through the blowing snow. The plumes are faint. |
| 24 | 24 drift in the lee | s_2066 | 6 | The drift doesn't read as a drift. From this low head-on angle it is a white plane with blue diagonal smudges, and the crest line reads as a horizon. The kóf haze veils the house's lower half (2020 → 2110), though row 24 is "the lee, where it calms". Sóley's inset is good. **Fix:** shoot C24 (`story.ts:117`) side-on along the wall from the south, a little higher, so the drift's profile (high against the red boards, a crest, a long tail) reads against the wall and yard. Drop the near-lens kóf sheets on row 24 (scale by `wind` < 0.6) and deepen the lee-face shade. |
| 25 | 25 the analogy | s_2189 | 7 | Panels on the small side; all three equations land (2245). |
| 26 | 26 the car today | s_2282 | 7 | The car is about 22 % of the height, and the caption sits on its lower body (no face covered). Massif per Minor 6. |
| 27 | 27 layers under the road | s_2350 | 7 | The glide down into the cut reads (2320 → 2380). |
| 28 | 28 tók brúna | s_2420 | 7 | Whistle → shock on "brúna" (2400/2440). The window is barely in view. |
| 29 | 29 the end, aerial | s_2510 | 7 | Reads. Polish: a brighter, wider road line and a smaller washed glacier band for the closing image. |

**Mean 6.78. Eight shots are below 7: rows 1, 5, 6, 8, 10, 17, 19 and 24.** Row 19 is the furthest from the bar. Rows 6, 8, 10 and 24 are the next group.

### Assessment
- **Task quality:** Needs fixes.
- **Look:** Look round needed for rows 1, 5, 6, 8, 10, 17, 19 and 24, with the fixes in the table; row 8's fix is the same change as Important 3.
- **Reasoning:** The engineering is strong. The timeline is word-anchored and the tests are thorough. The pilot is provably untouched (regress 11/11, its `shots.json` byte-identical, its story test unchanged and green), and the per-draw work is correct. But the pilot's caption algorithm was copied rather than moved, two Skotlisti elements are missing or mis-timed (row 20's arrows and row 8's stopwatch), and eight shots sit below the pilot bar, row 19 well below it.
