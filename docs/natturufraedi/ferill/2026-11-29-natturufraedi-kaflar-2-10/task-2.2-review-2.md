# Task 2.2 review 2: Kafli 02 timeline, look fix round 1 (5af8293..55cb6e2)

Scoped re-review of look round 1 (Ruling 28): I1 purity, the shared default changes, I2, I3, the eight rows below 7, a
spot check that no row at 7 or above dropped, the implementer's six concerns, and per-draw safety.

All checks ran on `git archive` exports in my scratch dir: 55cb6e2 (the round), 5af8293 (its base, for the
before/after proofs) and three throwaway copies of 55cb6e2 for camera experiments. Every render used the pinned env
(`REMOTION_GL=swangle REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REMOTION_TMP=/tmp/remotion-tmp`).
Nothing was written in the live repo except this file.

## Verdict

**LOOK ROUND 2 needed.** The engineering items all pass: I1 is a pure move, I2 and I3 are fixed, the Burst and
`kmat` defaults are byte-neutral, and per-draw safety holds. The look gate does not pass yet.
- **Mean: 6.95** (was 6.78).
- **Rows below 7: 1, 10, 17, 19 and 24.** Rows 5, 6 and 8 now pass. Row 1 dropped from 6.5 to 5.5: the hook got
  worse.
- I tested camera fixes for rows 1, 10, 17 and 24 on renders (numbers below). Each lifts its row to 7 or above.
  Row 19 needs a small geo, camera and shadow change, also tested on renders.

This is look round 2 of max 3.

## Checks

### 1. I1 purity: PASS
- `heldCaptions` (`shared/timeline.ts:111-134`) is the two chapters' algorithm, generalised but not changed:
  - the anchor offset `- CUT` is the old `- 2` (`CUT = 2`);
  - the field fold is Kafli 2's loop, which is Kafli 1's single fold when there is one field;
  - the pause hold is verbatim, including the error message;
  - the reveal split builds `new RegExp(word, "i")` and `(?=word)` from the anchor word, so for "storknar" and
    "missir" it is the old literal.
- Both chapters call it: `kafli01/cues.ts:97-102` (one field, the pause, two reveals) and `kafli02/cues.ts:101-106`
  (two fields, the pause, one reveal). No copy of the algorithm is left in either chapter.
- **Caption tables byte-identical:** I dumped `{C1: kafli01 CAPTIONS, C2: kafli02 CAPTIONS}` as JSON on both exports.
  5af8293 and 55cb6e2 give the same sha256 (`4e0fb4bb…`; 142 and 144 chunks).
- **Pilot `shots.json`:** `npx tsx tools/export_shots.ts Kafli01` on each export gives sha256 `8ff6cba1…` on both,
  matching the live `out/kafli01/shots.json`.
- **`tests/kafli01.story.test.ts`:** unchanged in 5af8293..55cb6e2 (the diff touches only `kafli01/cues.ts` under
  Kafli 1), and green.

### 2. Burst `dur`/`cy` and `kmat` `lift` defaults: byte-neutral, PROVEN
- **By construction:**
  - `Burst` with `dur = 35` and `cy = 420` evaluates to the old literals: fade `lin(f, a+28, a+35)`,
    `transformOrigin "540px 420px"`, svg `top 80`, word `top 380 + …`. These are integer sums, so they are exact.
  - `kmat(…, lift = 1)` calls `twoTone(m, 1)`. That is twoTone's own default, so it gives the same `LIFT_K 1.000`
    define and the same `twoTone5_1.000` program key.
- **By render:**
  - `tools/regress.sh` on the 55cb6e2 export, alone on an idle machine: **11/11 byte-identical**. GeysirShort/800
    and Kafli01/360 both hold a default Burst at full scale, and every Kafli01 3D frame draws `kmat` materials.
  - Regress only sees bursts at full scale, so I also rendered the default bursts mid-scale and mid-fade on **both**
    exports and compared them with `cmp`: Kafli01 349, 353, 378 (BÚMM), 1766, 1770, 1795 (STORKNAR, size 150) and
    Geysir 779, 783, 808. Result: **9/9 byte-identical** between 5af8293 and 55cb6e2.
  - Kafli 03–07 never use `Burst`; their only exposure is `kmat`. Kafli03/05/07 frames 30 and 90 on both exports:
    **6/6 byte-identical**.
- **Callers that differ from the default:** only Kafli 2's `BurstAt`, which passes `dur = cue.b - cue.a`.
  - BÚMM (row 2) runs 18 frames and the burst in row 7 runs 20.
  - KRAKK and MISSIR FARMINN keep 35.
  - The re-exported Kafli 02 `shots.json` differs from 5af8293 only in those two cue `b`s (102 → 85, 524 → 509),
    and the live `out/kafli02/shots.json` (`85a09931…`) matches mine.

### 3. I2 and I3: PASS
- **I3 (row 8):** I rendered frames 566–640, nineteen frames (cue frames: "fimmtíu" 570, "tonn" 602, "sekúndu" 618,
  cut 640).
  - The watch starts on "fimmtíu" at 570.
  - The hand and the odometer run together for exactly 30 frames. The counter reads 05.000 (573), 10.000 (576),
    25.000 (585) and 41.667 (595), and lands on **50.000 at 600, as "þúsund" ends**. TONN slams at 602, on "tonn".
  - **No half-scrolled leading digit** in any frame. Only the units place rolls, which is the odometer carry. The
    "½4 6.½9" and "50.098" readings from review 1 are gone.
  - From 600 the watch rests as a full pale disc with the hand at 12. It pulses on "sekúndu" (618–627).
  - The cut at 640 lands on a resting watch, **not mid-sweep**.
- **I2 (row 20):** frames 1652–1749.
  - Three yellow board arrows pop in at 1655/1658/1661, lying on the water along the flood's line in the middle of
    the frame.
  - They shorten steadily (115 m × slowFactor, so to about 28 % of their length at slow 0.85) and are shortest
    through the held HVAÐ HELDURÐU? (1721–1749).
  - The projection uses the World's own lens convention (`lookAt`, then `rotateZ(roll)`, fov, 9:16). Row 20 has no
    kick, so the arrows stay on the water.
  - `flowArrows.tsx` is SVG, so it adds no three material.

### 4. Per-draw safety: PASS
- **New or changed materials:**
  - `02:flake` (`sets.ts:79`, the flake and its 4 pieces): chapter-keyed `kmat`, lift 0.8, never written per frame
    (`world.ts` only moves the meshes and toggles their visibility), and no mesh of it is hooked.
  - `02:vcolMassif` (`build.ts:205-217`): chapter-keyed. Its `onBeforeCompile`/`customProgramCacheKey`
    (`_fog055`) are set once at creation, guarded by `userData.thinFog`, so both Worlds of a crossfade get the
    identical material. It is not written per draw, and nothing hooks it.
  - `02:basalt3`: moved from the private `LIFTED` map into the shared `kmat` map under the same key (no other caller
    uses that key), still not written per frame. The per-frame writes in `world.ts` (frost and rime `alphaTest`,
    crackIce colour) still hit this World's own materials.
  - `02:cliffGrass4` and `02:moss4`: static, chapter-keyed.
  - The crack cards' keys `crackF${kf}|${i%3}` / `crackT${kt}|${(i+j)%3}` name the quantised value they draw with
    (`q(…, 8)`), which follows the card-key rule.
- No `.clone()` of a material was added. Kafli 02 has no `onBeforeRender` of its own; the only hooks under its roots
  are the shared cards' `CARD_K.uPx`, a single global value.
- **`expectPerDrawSafe` covers every real shot:** one World posed at mid-shot on all 21 3D shots
  (`kafli02.story.test.ts:245`), plus both Worlds of each crossfade (`:253`). Row 19's pose (1602) has the pieces
  out and row 18's (1502) has the whole flake, so the flake material is exercised in both states. `npx vitest run`
  passes **384/384**, and `tsc --noEmit` and `tsc --noEmit -p tests` are clean.

### 5. Stills
- My 29 mid-shot renders match `out/k2t/s_*.jpg` in content but not in bytes: **PSNR 39–48 dB on every still.**
  That is the render-env drift the controller found (Ruling 30), so `out/k2t` and `out/k2t/mot` were rendered
  without the pinned browser (Minor 1).
- The untouched rows (3, 4, 9, 12–16, 21–23 and 27–29) compare the same way against `out/k2t/r0`: same content, no
  change.
- `still_check.py` passes on my 29 (exit 0).

## Look gate

I judged my 29 mid-shot renders and 83 motion frames on the 55cb6e2 export, at scale 0.5, against
`tests/fixtures/regress/Kafli01/*.jpg` and `GeysirShort/*.jpg`.

| row | still | r1 | now | fix if < 7 |
|---|---|---|---|---|
| 1 hook | s_31 | 6.5 | **5.5** | **Regressed.** C1 now sits 115 m out and 10 m up at fov 27. Through the whole shot (frames 5, 31, 50, 60) the frame is a grey mouth band across the top third, two blown-up breaker cards with soft edges (at 60 one fills the upper left), and a beige torrent filling the bottom 60 %. No glacier reads beyond a thin pale strip, there are no bergs and no black sand. The Skotlisti's "Breiðskot" (brown torrent with bergs bursting from under a white snout) is gone. **Fix (tested, frames 5/31/55):** `C1 = zoom([OUTLET.x + 100, 32, SNOUT.z + 330], [OUTLET.x - 4, 7, SNOUT.z + 40], 34, pushK(f, 0, 0.0016))`, with the DOF focus at `[OUTLET.x, 8, SNOUT.z + 10]`, cInf 6. The white snout then fills the top third, the arch mouth and its breakers cross the middle, and the brown torrent with 4–5 bergs pours at the lens below. It reads at a glance (≈ 7–7.5), and the torrent renders brown, not beige. |
| 2 bridge | s_98 | 7 | 7 | BÚMM now runs 67–85, gone before BRÚ?! lands at 86 (70/84/86/100). |
| 3 aerial | s_189 | 7 | 7 | Unchanged. |
| 4 eruption | s_287 | 7 | 7 | Unchanged (the lift change does not show at its melt). |
| 5 lake | s_378 | 6.5 | 7 | Square-on, the lake a mid-frame band growing from about 5 % (340) to about 13 % (410–423) of the height under the shelf, with its dark gap; the calendar turns. It is flat banding, but the beat reads. |
| 6 the ice gives | s_454 | 6 | 7 | Wide on the shelf, the dome and the steam. Five inked cracks rise from the lake through the cut face (460) and run on over the dome (478), and the kick lands on "heldur". The lift itself is still small. |
| 7 burst | s_503 | 7 | 7.5 | The burst at cy 250 for 20 frames; the lip's blocks read falling under it (492/505/515). |
| 8 50.000 tonn | s_581 | 6 | 7.5 | I3 fixed (check 3). Polish: Minor 3. |
| 9 20 pools | s_685 | 7 | 7 | Unchanged. |
| 10 bergs | s_759 | 6 | **6.5** | Better bergs: big, each rocking at its own rate, and the surge on "berast" shoves the near berg into frame (752–785). But the lens pitches 15° down, so the bergs sit in the top 25 % and the bottom 55–60 % is out-of-focus near water with a large blurred foam blob (745–770). **Fix (tested, 745/759/785):** keep the position and fov, and raise the look to `[37, -3, SNOUT.z + 187]` (pitch ≈ 6° down). The bergs then sit at 25–45 % of the height, the arch and breakers above them, with less and softer near water (≈ 45 %). I also tested a look y of −8: it still leaves ≈ 55 % blurred water. Optional: let two bergs touch on the surge, for "rekast á". |
| 11 HORFIN | s_822 | 7 | 7 | The massif is a little toned; cInf 6. |
| 12 VATN ER MJÚKT? | s_916 | 7 | 7 | Unchanged. |
| 13 river section | s_1041 | 7 | 7 | Unchanged. |
| 14 2× | s_1129 | 7.5 | 7.5 | Unchanged. |
| 15 64× | s_1206 | 7 | 7 | Unchanged. |
| 16 ROF | s_1322 | 7 | 7 | Unchanged. |
| 17 HVAÐAN? | s_1418 | 6.5 | **6.5** | The window now shows Lómagnúpur's mass, its green talus and the sand (concern 3 accepted). But the look points about 10° off her head, so **her face is cut by the left frame edge for the whole shot** (1390, 1418, 1440). **Fix (tested at two looks):** `C17` look `[c[0] - 1.35, c[1] + 1.12, c[2] - 0.68]`, fov 46. A look z of −0.62 at fov 40 keeps her face whole but squeezes the window to a strip; −0.74 at fov 46 keeps the window at ≈ 40 % but lets the push-in graze her head by 1445. |
| 18 frost | s_1502 | 7 | 7 | Grass measured on my render: hue 70°, saturation 0.37 (p90 0.39). Olive, not lime (Minor 4). |
| 19 KRAKK | s_1603 | 5.5 | **6.5** | A big gain. The flake breaks mid-frame under KRAKK! and tilts, falls and lands (1556–1590). The scar is bare rock inside its rime rim, and the slab and pieces are warm grey. Still short of the bar: (a) only one piece reads at a time (1595–1640), so "í mola" is not shown; (b) from 1620 the piece hops into the caption band, under ÞAÐ HEITIR and then VEÐRUN, the payoff word; (c) the flake's cast shadow on the face is lavender #66637b (hue 248°, saturation 0.20), about 18 % of the width for 1566–1592. **Fix:** **Fix (tested, frames 1575–1645):** (1) `geo.ts` `flakeAt`: `vz = 0.9 + 0.7 * hh(k, 21)` (was 1.8 + 1.4) and `vx = (hh(k, 22) - 0.5) * 4.0` (was 2.2). The pieces then break apart at the foot and spread across the talus instead of hopping up the frame, and three to four read side by side from 1603 on ("í mola"). (2) C19b look `at(FLAKE.c, [0.5, -4.0, 2.6])` (was −3.3). The pieces sit at 56–64 % of the height, above the caption band (≈ 76 %), and at 1575 the tilting flake sits just below the KRAKK! star. A look of −4.5 also clears the caption but puts the flake under the star; if you want −4.5, move the burst's cy from 150 to about 110. (3) `flake.castShadow = spall <= 0;` in `World.update`, before `if (p.pieces === 1)`: the lavender patch on the face is gone. With all three, the Kafli 02 world and story tests pass (45/45). Expected ≈ 7. See Minor 7 for the pieces' shadow on the talus. |
| 20 slowing | s_1701 | 7 | 7.5 | I2 fixed (check 3). |
| 21 MISSIR FARMINN | s_1773 | 7 | 7 | Unchanged. |
| 22 SET | s_1854 | 7 | 7 | Unchanged. |
| 23 kóf | s_1960 | 7 | 7 | Unchanged. |
| 24 drift | s_2066 | 6 | **6.5** | With the kóf off and the plumes thinned, the gable is clear. But from 5.5 m up, the drift is an ink line wandering across an open white yard away from the house: white on white, with no volume (2015–2122). **Fix (tested, 2040/2066/2110):** `C24 = zoom(at(SKAFL, [27, 1.4, 5]), at(SKAFL, [9, 2.2, -1]), 38, pushK(f, sh(24).a, 0.002))`. From the downwind side at 1.4 m, the lee face (#7389aa) faces the lens as a blue-grey bank with its inked crest on top, and the red gable rises out of it. By 2110 the drift has buried the boards to about half. It reads as a lee drift (≈ 7–7.5). Also drop the ground `haze` cards when wind < 0.6, as the kóf sheets already are: a white streak still crosses the wall at 2066. |
| 25 analogy | s_2189 | 7 | 7 | Arrows replace "=", as the Skotlisti says. |
| 26 car today | s_2282 | 7 | 7 | The massif is a little toned, with faint gullies. |
| 27 under the road | s_2350 | 7 | 7 | Unchanged. |
| 28 tók brúna | s_2420 | 7 | 7 | Unchanged. |
| 29 end | s_2510 | 7 | 7 | Unchanged. |

**Mean 6.95. Rows below 7: 1, 10, 17, 19 and 24.**

## Issues

### Critical
None.

### Important
1. **The look gate still fails: rows 1, 10, 17, 19 and 24 are below 7.** The fixes are in the table. Rows 1, 10,
   17 and 24 are camera numbers, tested on renders. Row 19 is three small changes, also tested.
   - Row 1 is a regression, from 6.5 to 5.5. Chasing review 1's "arch ≥ 25 % of the height" with a close, low lens
     lost the wide hook. Concern 2 explains why that target was impossible, and I withdraw it.
   - Row 17 traded an empty window for a face cut by the frame edge.

   I1, I2 and I3 from review 1 are **closed**.

### Minor
1. **`out/k2t` was rendered without the pinned browser.** That covers the 29 stills and `mot/`: every still sits at
   PSNR 39–48 dB against the same frame under the pinned env. They are the same pictures, but not the bytes a
   reviewer will reproduce. Render round 2's stills with the pinned env. Ruling 30 guards only `regress.sh`;
   consider the same `REMOTION_BROWSER` check in `scripts/bridge-stills.mjs`, which every still step uses.
2. **`kmat`'s cache ignores `lift`.** A second `kmat(k, make, 2.2)` after a `kmat(k, make)` silently returns the
   unlifted material. The doc comment states the convention ("a lifted one takes its own key"), but nothing enforces
   it. Store the lift in `userData` and throw on a mismatch: three lines, byte-neutral.
3. **Row 8:** the slam's sub line "Á SEKÚNDU" touches the stopwatch crown during the pulse (618–627), and the slam's
   pop overshoot at 602 covers the crown. Drop the watch group by about 40 px (y 640 → 680), or raise the slam.
4. **Row 18 grass** renders at hue 70° and saturation 0.37. That is olive, and I accept it. `heimur.md`'s target is
   Geysir's grass at hue 81–96 and saturation 0.21–0.34. Optional: nudge the albedo greener and greyer (around
   #687459), then measure the render.
5. **Row 10's "rekast á" (collide)** is still not shown: the surge shoves each berg its own way, but none touch.
   Optional.
6. **The `berast` beat** was added to the anchor snapshot with `UPDATE_SNAPSHOTS=1`. That is correct; the one new
   row is `["beat:berast","berast#0",58,"með"]`.
7. **Row 19's pieces cast a blue shadow on the talus:** #2e2e43 (hue 237°, saturation 0.3) against the olive talus
   #36382d (hue 71°). It is already in 55cb6e2 (about 800–2,800 px at 1600–1640). With four pieces it is about
   3,600–3,900 px, roughly 0.7 % of the frame, and reads as a small blue puddle beside them. Optional, untested: give
   the talus (`mat("talus2")`, `sets.ts:185`) a lift as the basalt has, then measure the shadow's hue on a render.

## The implementer's concerns
1. **The daylight DOF floor, cInf ≥ 6: ACCEPT.** It is the plan's daylight lens (`DAYLIGHT_DOF`, 6–10). Rows 1 and
   10 blur because of framing (too much near foreground), not because of the floor. The tested C1 and C10 keep
   cInf 6. Row 17's cInf 5 is a cabin lens, outside the daylight rule, and fine.
2. **Row 1's portal is too big for 9:16: ACCEPT the geometry, and withdraw review 1's target.** PORTAL is
   112 × 17 m (6.6 : 1). At 25 % of the height, its width is about three frame widths. Keep PORTAL: rows 7 and 10
   read with it. Row 1's subject is the snout, arch and torrent together, at ≥ 70 % of the frame, and the tested C1
   above delivers that. **A fix is still required** (the camera numbers).
3. **Row 17 shows Lómagnúpur, not the glacier: ACCEPT.** The mountains carry "horfir … á fjöllin og jökulinn". From
   the road, the glacier is a band about 5° high, and her window faces away from Öræfajökull. **A fix is required
   for the face crop only.**
4. **Row 19's face shadow, lavender-grey #64627a: REQUIRE A FIX** as part of row 19. I measured #66637b (hue 248°,
   saturation 0.20) over 1566–1592, at about 18 % of the frame width. That is what `heimur.md` flags as "shade goes
   violet". Keep the face's 2.2 lift, which is what stops the columns going navy, and stop the flake casting onto
   it once it leaves: `flake.castShadow = spall <= 0` in `World.update` (per frame, on this World's own mesh). This
   was tested with the row 19 fix (1575–1645): the patch is gone. The pieces' own shadow on the talus is a
   separate, smaller case (Minor 7).
5. **Row 24's drift, white on white: REQUIRE A FIX** (row 24 fails). Use the tested C24 above. It changes the
   viewpoint, not the drift, and the inked crest and blue-grey lee face then do the work.
6. **No ink on the massif in rows 11 and 26: ACCEPT for this gate.** Both rows pass at 7, and the thinner fog
   (0.55) and the gullies gave it tone. Carry it forward as optional polish for the final review.

## Carry-forward
- **Round 2 scope:** rows 1, 10, 17, 19 and 24, with the fixes in the table. Re-render all 29 stills with the pinned
  env (Minor 1), plus motion frames for rows 1, 10, 17, 19 and 24.
- **Round 2 re-review:** those five rows, plus a spot check of rows 2, 7, 11 and 20. Those four show the hero bergs;
  a C1/C10 change does not touch them, but a HERO change would.
- Minors 2–5 and 7 are optional polish. Minor 1 goes with the round-2 stills.
- **Ruling 30** (`regress.sh` refuses to run without `REMOTION_BROWSER`, Task 0.2b) stands. Extend it to the still
  renders.
- Review 1's Minor 8 (the "≈ 20" slam layout) stays optional and untaken. Every other review-1 minor is done:
  - `kmat` `lift` replaces `kmatLift`;
  - × and = are in GlyphTest, and × is in the fonts test;
  - the `magn.tsx` comment is fixed;
  - Burst has `dur`/`cy`;
  - the grass is muted;
  - the massif is partly toned;
  - the counter is an odometer;
  - row 25 has its arrows;
  - the whole-shot slowing has its test.

