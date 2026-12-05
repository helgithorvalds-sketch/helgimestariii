# Task 2.2 review 3: Kafli 02 timeline, look round 2 (a8a44b0..ab6d673)

This is a scoped re-review of look round 2 (one commit, `ab6d673`). It covers:
- the five rows below 7 in review 2 (1, 10, 17, 19, 24);
- row 8's slam and crown;
- the `kmat` lift cache;
- a check that no row at 7 or above dropped.

I scored from my own renders only. I did not give credit because my own review-2 numbers were used: three of the five fixes are those numbers verbatim.

**Setup:**
- Fresh `git archive` export of ab6d673 in my scratch dir, with node_modules linked. The name `rv22c` was taken by a review-2 experiment, so the export is `rv23`.
- Two throwaway copies for row 10 camera tests.
- Every render used the pinned env (`REMOTION_GL=swangle REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REMOTION_TMP=/tmp/remotion-tmp`).
- Nothing in the live repo was written except this file.

## Verdict

**LOOK GATE NOT PASSED.**
- **Mean 7.05** (review 2: 6.95).
- **One row is below 7: row 10, at 6.5.** It has a tested one-number fix (below).
- Rows 1, 17, 19 and 24 now pass at 7. Row 8 holds at 7.5.
- Everything else is clean:
  - the `kmat` fix is correct, and its test was red first;
  - the default path is byte-neutral;
  - regress is 11/11;
  - no other row moved.

Round 3 is the last round. Its scope is the one camera number for row 10.

## Checks

### 1. No row dropped: PASS (by bytes)
- **Mid-shot stills:** I rendered all 29 on the ab6d673 export and compared them with `cmp` against my 55cb6e2 mids from review 2 (same pinned env).
  - 23 are **byte-identical**.
  - The 6 that differ are exactly the touched rows: 1, 8, 10, 17, 19 and 24.
- **Untouched-row motion frames** are byte-identical to review 2's:
  - row 2: 70, 84, 86;
  - row 5: 340, 410;
  - row 6: 460, 478;
  - row 18: 1530;
  - row 20: 1656, 1721, 1745.
- **Row 23** (s_1960) is byte-identical. Its wind is 1 and constant, so the new `wind < 0.6` cut-offs never fire there.
  - Wind is a per-shot constant (`stateOf`: `wind: s.wind`, not lerped). Row 24 is 0.55 throughout, so the dropped kóf bands, haze and crest plumes cannot pop mid-shot.
- **The implementer's `out/k2t/s_*.jpg`:** all 29 are byte-identical to mine. Review 2's Minor 1 (stills made without the pinned browser) is closed.

### 2. `kmat` lift cache: PASS
- **RED confirmed independently.** I put back a8a44b0's `batch.ts` in the export. The new test then fails (`expected MeshLambertMaterial … not to be MeshLambertMaterial // Object.is`). With ab6d673's file restored, `tests/batch.test.ts` passes 4/4.
- The test checks the right things:
  - two lifts on one key give two materials;
  - each has its own program key (`twoTone5_2.200` / `twoTone5_1.000`);
  - repeat calls hit the cache;
  - `lift = 1` explicit and default share one material.
- **The default path is byte-neutral:**
  - `lift === 1` does the identical `mats.get(key)` lookup as before.
  - `tools/regress.sh`: **11/11 byte-identical**, on the first run, alone.
  - Kafli03/05/07 frames 30 and 90 against my 55cb6e2 renders: **6/6 byte-identical**.
  - Row 18 (s_1502), which draws both lifted materials (`02:basalt3` at 2.2, `02:flake` at 0.8) through the new keyed path, is byte-identical.
- There are only two non-default callers in the tree (`basalt3`, `flake`), with one call site each.

### 3. Per-draw: PASS
- `flake.castShadow = spall <= 0` is per-mesh state set on every `poseBerg`, not a material write.
- No material was added or changed in this round.
- `expectPerDrawSafe` still covers every 3D shot. Row 19's mid pose (1602) has the pieces out.

### 4. Tests
- vitest: **386/386**.
- `tsc --noEmit` and `tsc --noEmit -p tests`: clean.
- pytest: 166 passed and 1 failed in the export. The failure is `test_take_responses_are_not_committed`, which runs `git check-ignore`; a `git archive` export has no `.git`, so it is an artefact of the export. It holds in the live tree, which gives the report's 167.
- Pilot `shots.json` `8ff6cba1…` and Kafli 02 `shots.json` `85a09931…` re-exported unchanged.

## Look gate

I judged my 29 mids, plus motion frames for the touched rows (1: 5/20/45/60; 8: 600–625; 10: 735–785; 17: 1388–1449; 19: 1556–1650; 24: 2010–2122), at scale 0.5, against the Kafli 01 and Geysir regress refs.

| row | r2 | now | fix if < 7 |
|---|---|---|---|
| 1 hook | 5.5 | **7** | Holds 5–60. The white snout spans the top third and the blue ice face sits under it. The arch's dark mouth and three breakers are across the middle, and the brown torrent carries 4–5 bergs at the lens. It reads at a glance as a flood bursting from a glacier. It is not higher because the snout is a soft white band with no edge or ink, and the bottom quarter is heavy foreground blur. |
| 2–7, 9, 11–16, 18, 20–23, 25–29 | as r2 | as r2 | Byte-identical (check 1). |
| 8 50.000 tonn | 7.5 | 7.5 | "Á SEKÚNDU" clears the crown from 605, including the pulse peak (622): about 40 px at full scale. Only the slam's 2.1× entrance (602–604) still crosses the crown. |
| 10 bergs | 6.5 | **6.5** | Better upper half: the middle and right bergs sit at 24–46 % of the height, with the arch and its breakers behind them. But **the near berg (HERO[2], 22 m off) fills the left 30–55 % of the frame as two flat, untextured planes** (#c8c8d2) from 759 on. It hides the arch at 770, and at 785 it covers the lower-left 45 %, under the caption. The bottom third is blurred brown water with a long blurred flow streak, and a blurred foam blob sits at the bottom at 770. **Fix (tested at 740/759/770/785):** `C10 = zoom([44, 7.8, SNOUT.z + 287], [37, -3, SNOUT.z + 187], 40, pushK(f, sh(10).a, 0.0022))`, which only moves the lens 10 m to the right. The near berg leaves the frame, and the bergs (left, middle, and the big right one that lurches on "berast") cross the middle with the arch and breakers behind. The water below is clean brown with inked ripples, with no foam blobs or streak cards. That is ≈ 7. The Kafli 02 world and story tests pass with it (45/45). I also tested moving back and up (`[34, 9.5, SNOUT.z + 305]`): the near berg is still a flat plane on the left, and the near water still carries the streak and foam blobs. Do not use that one. |
| 17 HVAÐAN? | 6.5 | **7** | Her face is whole and inside the frame from 1400 to 1449, and the head only touches the left edge at 1388. The window holds the mountain, its green talus and the sky. The top quarter is blank cabin ceiling, and the window is soft at cInf 5. It reads, but no better than 7. |
| 19 KRAKK | 6.5 | **7** | The flake tilts out under KRAKK! and sits just below the star (1575). It falls (1590), strikes the talus and breaks at **1595**. Three or four pieces spread side by side at the foot, above the caption, under ÞAÐ HEITIR and VEÐRUN (1620–1650). The lavender patch on the face is gone. Still weak: the pieces are small (about 7 % of the height), the bottom half is empty talus, and the flake's colours are off (Minor 1). |
| 24 drift | 6.5 | **7** | From downwind at 1.4 m, the drift grows from a low inked line (2010) to a blue-grey bank under its inked crest. By 2110 it buries the wall to about half, under "sest … Í SKAFL". The kóf bands, haze and crest plumes are gone. The ridge plumes (opacity 0.55) still pale the wall's upper half and its window through the whole shot (Minor 3). |

**Mean 7.05 (204.5 / 29). Rows below 7: row 10 only.**

The implementer self-scored row 10 at 7. I disagree. The second half of the shot is dominated by the near berg's flat planes and blurred near water.

## Issues

### Critical
None.

### Important
1. **The look gate fails on row 10 (6.5).**
   - **Fix:** C10's position x 34 → 44, as above.
   - **Evidence:** tested on four frames, and the tests pass.
   - **Scope:** this is the only item for look round 3.

### Minor
1. **Row 19, the flake's colours.** It reads as cardboard beside the basalt it broke from:
   - the falling slab's lit face is tan (#78694d, hue 39°, saturation 0.36), against the face's grey (#5a524e);
   - its underside at 1575 is #433e48 (hue 270°);
   - the pieces' shade faces are #302c3a (hue 257°).

   This is the "shade goes violet" family again, on a small area. It is optional and untested. Options:
   - give `02:flake` the basalt's lift (0.8 → 2.2, the lift that stopped the columns going navy);
   - grey its side colour (`#a89c84` → about `#8a837c`).

   Measure the render either way. Review 2's Minor 7, the pieces' blue talus shadow, stays open. The implementer tried a 0.4 lift on the talus and it did not help.
2. **Row 8's entrance frames 602–604:** the 2.1× slam crosses the crown. Accept.
3. **Row 24's ridge plumes:** at `opacity: Math.min(1, wind)` = 0.55, they wash the upper wall. Optional: scale the ridge plumes by `wind ** 2` (≈ 0.3) in the lee, as the kóf bands already are.
4. **Row 10's lens focus,** once the fix is in, sits on the near berg's old spot (`[34, 5, SNOUT.z + 265]`), which is now off frame. The bergs still render crisp at cInf 6. Optional: refocus to about `[40, 5, SNOUT.z + 230]`.
5. **Row 17's top quarter** is blank ceiling. Optional; it does not block.

## Carry-forward

### Look round 3 (last)
- Row 10's C10 x 34 → 44.
- Re-render s_759 and row 10's motion frames with the pinned env.
- The re-review needs only row 10's frames, plus a `cmp` of the other 28 mids against `out/k2t` (they must stay byte-identical).

### To sound
- **Cue frames that changed in look rounds 1–2:**
  - BÚMM bursts end at 85 (row 2) and 509 (row 7);
  - the new `berast` beat (row 10's surge, kick 0.5).
- **Row 8:**
  - the odometer runs 570–600 (a fast tick roll), landing on 50.000 at 600;
  - the TONN slam is at 602;
  - the watch pulses on "sekúndu" at 618.
- **Row 19:**
  - KRAKK! runs 1558–1593;
  - the flake strikes the talus and breaks at **1595**, and the pieces hop for about a second after.
- **Row 20:** the arrows pop in at 1655, 1658 and 1661.
- **Row 24:** the wind is 0.55 from the 2007 cut. The visible snow (kóf bands, haze, crest plumes) now stops hard at that cut, so the wind bed should drop at 2007 too, not fade across row 24.

### To render
- The final render must use the pinned env. `tools/render_chunks.sh` passes `--browser-executable` only when `REMOTION_BROWSER` is set and has no Ruling 30 guard, and neither does `scripts/bridge-stills.mjs`. Give both the guard that `regress.sh` and `render_frozen.sh` already have, or set the env by hand. Unpinned renders drift to PSNR 39–48 dB (review 2).
- The crossfades (851–861, 2304–2316) are unchanged.

### Optional polish (final review)
- The Minors above.
- Review 2's open optionals: the greener grass (Minor 4), the bergs touching in row 10 (Minor 5), and ink on the massif in rows 11 and 26 (concern 6).
