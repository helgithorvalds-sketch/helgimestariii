# Task 5.1 report: Kafli 05 world (Recipe W)

**Status: DONE_WITH_CONCERNS** (concerns are look/staging notes for 5.2 and the frozen `evening` preset; nothing
blocks the gate).

**Commits** (branch `claude/amazing-gauss-pxcxzh`, pushed):
- `396d699` Kafli 05: sameiginleg hjálparföll færð í shared (stjörnur, tungl, andlitspunktar, ljós herbergisins)
- `4d5c8f7` Kafli 05: heimur, persónur og ljós

Base 34ffe90. 31 files, +2043 / −39.

---

## 1. What I built, scene by scene

The chapter's world is one scene: **Sóley's room (shared `herbergi`) stands inside her house on her lot in the new
shared `himinn` (Akureyri)**, so its window looks out on the real 3D town, fjord and aurora (by lamplight it keeps
the set's painted winter view — see concerns). Sampler: 15 shots × 20 frames (TOTAL 300), one per Skotlisti row whose
world differs; row 10 has two (the sky through the window, and the two faces at the pane from outside).

| still | row | scene / set | light | what it stages |
|---|---|---|---|---|
| s_10 | 1 | herbergi | evening (lamp only) | close: the red lopahúfa coming off in her hand, static crackle (HDR) at its brim, hair lifting, `grin` |
| s_30 | 2 | himinn / thok | aurora | green curtains over the snow-covered roofs below her lot, lit windows, a lamp and its warm pool |
| s_50 | 3 | himinn / breid | night | wide from over the fjord: the town's lights up its slope, Akureyrarkirkja floodlit, the dark mountain, moon and stars, irregular light streaks on the water; aurora hidden (before it lights up) |
| s_70 | 4 | herbergi | evening | Sóley just in, navy parka with snow on its shoulders, hat in hand, `smile`; Kári on the bed reading a book |
| s_90 | 5 | herbergi | evening | her hair standing up (static strands), `shock`, eyes up; Kári laughing on the bed behind |
| s_110 | 6 | herbergi | evening (key on the door) | her finger at the metal handle, the blue bolt across the gap, the handle lit blue per draw, `pained` |
| s_130 | 7 | herbergi | night | she presses the switch in the blue, dark room, `stern` |
| s_150 | 8 | herbergi | night | close-up: the pointing hand (lopapeysa cuff), fingertip a centimetre from the lever |
| s_170 | 9 | herbergi | night | the spark: blue bolt and flash at the handle, blue glow on her face, `shock` (→ `grin` late in the shot) |
| s_190 | 10 | herbergi | aurora | POV through the frosted window: the aurora over the town |
| s_210 | 10 | herbergi / glugginn | aurora | from outside: both faces at the frosted pane, `shock`, green on their faces, the aurora reflected on the glass, the house's blue wall and snowy sill |
| s_230 | 11 | herbergi | aurora | Sóley at the window, hand raised with the finger up (`curious`), Kári beside |
| s_250 | 12 | herbergi | aurora | Kári holds the hand mirror up (`grin`), a green glint off it; Sóley on the bed |
| s_270 | 29 | himinn / gardur | aurora | both in the garden in parkas (her red húfa, his teal beanie), `smile_closed`, frosty breath, the aurora over them |
| s_290 | 30 | himinn / gardur | aurora | she pulls the hat off: hair up, crackle, points up laughing; Kári `laugh` |

Boards (`bord`, rows 13–28) are flat and belong to 5.2.

## 2. Shared moves, new shared sets and options

**Pure moves (commit 396d699), each on its first reuse, nothing copied:**
- `starField()` → `shared/look/rig.ts` (from Kafli 1's world; Kafli 1 calls it; same 900 stars, same order).
- `fxMoon` → `shared/look/fx.ts` (kafli01/fx.ts re-exports it).
- `facePts(seed, facing, mode?)` → `shared/cast/cards.ts` (from Kafli 4's cast; gains `crown`, `a`, `chin` and a
  sit mode; Kafli 4 imports it).
- `roomGlows()` → new `shared/sets/herbergi-fx.ts` (the lamp + fairy-light glow cards from Kafli 3's cast; Kafli 3
  calls it with its exact arithmetic).

**New shared set `himinn`** (`shared/sets/himinn.ts` 269 lines, `himinn-geo.ts` 144 pure, `himinn-paint.ts` 67,
`himinn-aurora.ts` 95):
- `buildHiminn({ seed?, time: "kvold" | "hadegi-vetur" | "jonott", aurora, sunBehindHills })`, `setHiminn(g,
  { t, aurora, windows })`.
- Geography (pure): the fjord's two shores (Oddeyri spit, widening north, closing at the head), the town slope
  (centre, brekka, upper slope, Hlíðarfjall ~1150 m), Vaðlaheiði ~560 m with warped, broken gullies (no comb), the
  Glerá gorge, Akureyrarkirkja's knoll, **HOME** (Sóley's levelled lot on the upper brekka, `yaw` so the room's
  window faces ENE), `lot()` (lot frame → world), `townPlan` (3,455 houses on 22 contour streets), `lampSpots`
  (2,307), `WINDOW_GLOW` per time, `creaseK`.
- Parts: `land` (graded polar ground; winter snow in two tones, rock in creases and on steep slopes, Kjarnaskógur and
  scrub; June grass/scree/snow tops), `fjord`, `town` (kit houses: detailed with roof snow within 230 m of HOME,
  low-detail beyond; `litWindows` and `litBands` glow **per draw** from the set's own value), `streets` (ploughed /
  asphalt ribbons on NOINK), `lamps` (heads, poles, warm pools; not in June), `lampLights` / `windowLights`
  (unattenuated light points so the town reads as lights from kilometres), `church` (floodlit, roof snow), `garden`
  (fence, birch bare/in leaf, snowman in winter), `stars` (kvold), opt-in `aurora` (4 curtains: additive HDR shader,
  own materials per set, no fog/ink/depth write, green→teal, never pink), opt-in `sunGlow` (soft peach glow below the
  ridges: south at winter noon, north at midsummer).
- **Kafli 10's times built and checked now**: rendered in a temporary sandbox (not committed) under stand-in lights
  (`overcast`, `clearday`): winter noon = white town, lit windows, lamps, soft glow behind the southern hills; June =
  green town, asphalt streets, snow only on the tops. Evidence:
  `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/k10/sheet3.jpg` (and
  `sandbox-index.tsx` there).

**`herbergi` options (opt-in; nothing changes without them):**
- `pane?: "clear" | "frost"` — glass over the window (NOINK, no depth write); frost (héla) feathers in from the corners.
- `outside?: { wall, snow }` — the house round the room: corrugated walls, gable roof, the window's outer frame and
  `outerSill`, a lit and two dark windows, snow on sill/roof, icicles; never casts shadows.
- Kafli 5 hides the set's own red húfa on the door hook (chapter-side: she has the hat), no set edit.

**House kit:** `HouseOpts.snow?` adds a "snow" group on the roof slopes and ridge; the cache key changes only when set.

**Light:** new opt-in `aurora` preset + `GRADE_AURORA` (dim green-cyan key, deep teal-navy shade with g ≥ r, no
magenta anywhere, Cb/Cr shadows and mids pulled away from red). `evening` and `night` reused unchanged (EVENING and
FINISHED fingerprints pass).

## 3. Tests and TDD evidence

- RED first: `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/t51/red-1.txt`
  (01:42 UTC, before any implementation): 6 files failed, 7 tests failed ("Cannot find module …/himinn-geo",
  "…/kafli05/story", aurora preset undefined, pane undefined, starField / fxMoon / facePts not functions).
- New tests: `tests/kafli05.world.test.ts` (sampler contiguity, Skotlisti scenes {herbergi, himinn, bord} and is3D,
  rows and sub-sets, lights per row, aurora exactly in aurora shots, keys never from the lens, cameras finite, HOME and
  the window's outward normal over the fjord, FACES per row, spark only in rows 6/9 and crackle in 1/30, builders
  deterministic for himinn ×3 times and the chapter's herbergi, himinn changes with seed); `tests/himinn.test.ts`
  (geography, lot clear and level, houses on land, window glow per time, options exactly when asked and only their own
  part, parts per time, winter white / June green, **per-draw window glow across two sets**, **aurora materials per
  set**, aurora additive/NOINK/no depth/no fog, house kit snow opt-in); `tests/kafli05.crossfade.test.ts` (**two real
  Worlds**: the handle's spark glow per draw on the page-wide metal, both orders; aurora shown only in its World and
  lit windows' shared material untouched outside draws; aurora time per World); herbergi pane/outside tests; aurora
  preset test; `tests/shared-moves-k5.test.ts`.
- Final: **vitest 276/276**, `tsc --noEmit` and `tsc --noEmit -p tests` clean, **pytest 129 passed / 2 skipped / 1
  xfailed**, `tools/still_check.py out/k5w/s_*.jpg` exit 0.

## 4. Regress and cmp

- `tools/regress.sh` on the final commit 4d5c8f7 (committed 02:48:42; outputs written 02:49:04–02:49:42, kept in
  `out/regress/`): **all 11 stills byte-identical**.
- cmp of Kafli 02/03/04 stills against baselines rendered at HEAD 34ffe90 before any change
  (`…/scratchpad/base/`): Kafli 03 s_230, 250, 290, 310 (room, thermal, pile: herbergi + roomGlows), Kafli 04 s_10,
  130, 190, 250, 290 (facePts, HouseCache, brekka houses), Kafli 02 s_10, 90 — **11/11 identical** on the final
  commit (`…/scratchpad/final/`), and also before committing (`…/scratchpad/new/`).

## 5. Measurements (stats.py, haze.py, plus a magenta/violet mask, `…/scratchpad/magenta.py`)

| still | luma | massStd | busy | sat | R−B | pale | mud | magenta | violet | green |
|---|---|---|---|---|---|---|---|---|---|---|
| s_10 r1 | .369 | .171 | .054 | .57 | +.13 | .04 | .03 | .018 | .156 | .00 |
| s_30 r2 | .406 | .156 | .018 | .65 | −.24 | .00 | .00 | .000 | .000 | .56 |
| s_50 r3 | .190 | .130 | .044 | .79 | −.27 | .00 | .00 | .001 | .005 | .00 |
| s_70 r4 | .360 | .148 | .056 | .64 | +.17 | .02 | .02 | .073 | .154 | .01 |
| s_90 r5 | .354 | .138 | .060 | .61 | +.11 | .04 | .05 | .128 | .206 | .00 |
| s_110 r6 | .495 | .240 | .059 | .44 | +.07 | .13 | .01 | .014 | .029 | .00 |
| s_130 r7 | .270 | .172 | .038 | .69 | −.16 | .08 | .00 | .009 | .020 | .00 |
| s_150 r8 | .340 | .107 | .026 | .50 | −.24 | .02 | .00 | .000 | .002 | .00 |
| s_170 r9 | .332 | .165 | .054 | .59 | −.23 | .08 | .01 | .057 | .062 | .00 |
| s_190 r10 | .397 | .163 | .042 | .65 | −.22 | .00 | .00 | .000 | .000 | .59 |
| s_210 r10o | .362 | .128 | .059 | .66 | −.22 | .01 | .02 | .000 | .000 | .44 |
| s_230 r11 | .304 | .142 | .072 | .70 | −.14 | .01 | .02 | .001 | .003 | .25 |
| s_250 r12 | .267 | .114 | .053 | .73 | −.13 | .01 | .01 | .003 | .004 | .15 |
| s_270 r29 | .455 | .157 | .036 | .62 | −.18 | .01 | .01 | .002 | .003 | .67 |
| s_290 r30 | .448 | .154 | .040 | .61 | −.16 | .01 | .01 | .002 | .005 | .65 |

Pilot refs for comparison: luma .21–.45, massStd .10–.19, sat .29–.73; magenta 0–.11 and violet 0–.18 (360 has
.108/.184). Night and aurora shots carry **no magenta** (≤ .006 except s_170's .057 = blue glow over her red jumper
pattern). The **violet in s_10/s_70/s_90 is the frozen `evening` preset's blue shade on white surfaces (ceiling) and
the cast's plum ink**, which the mask also counts; the magenta there is Sóley's own orange-pink duvet from Kafli 3
under the evening grade. Row 6 went .287 → .029 violet once its key (az 135) landed on the door.

## 6. Stills and sheet

- Stills: `natturufraedi/out/k5w/s_{10,30,…,290}.jpg` (scale 0.5, rendered from the final code).
- Sheet with the pilot row: `natturufraedi/out/k5w/sheet.jpg` (row 1 ours, row 2 Kafli01 refs 50…2470).
- Phone-size spark check: `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/phone_spark6.jpg`.

## 7. World readiness self-check (conservative)

| still | row | verdict | 5.2 framing / note |
|---|---|---|---|
| s_10 | 1 | YES WITH | Pull back ~0.2 m (or fov 46) so her hand on the hat's brim is in frame; crackle timed to "lopahúfunni". |
| s_30 | 2 | YES WITH | Lower among the roofs (eye ~6 m), aurora in the top 55–60 %, Vaðlaheiði's band ≤ 15 %; no lamp head near the lens. |
| s_50 | 3 | YES WITH | Tilt up so the water is ≤ 30 % (today ~45 %), push toward the church; optionally open through her frosted pane (`pane: "frost"` exists) for "héla á rúðum". From afar the town reads as lights over small coloured blocks. |
| s_70 | 4 | YES WITH | Keep Kári in the left third as now; the hat's tear-off as a 2-pose beat; less ceiling (violet). |
| s_90 | 5 | YES | Kári's inset is an overlay; keep the ceiling out. |
| s_110 | 6 | YES WITH | Look ~0.1 m left so her whole face is in; the spark on "ái", her hand jerking back after. |
| s_130 | 7 | YES WITH | Cut evening → night on "slekkur" (a light is per shot); the hat on/off as beats; the moonlight's window pool in frame. |
| s_150 | 8 | YES WITH | The hand slides in to the lever and holds through the 1 s spáhlé. |
| s_170 | 9 | YES WITH | Spark on "neista", `shock` → `grin` (already in FACES by k). |
| s_190 | 10 | YES | Tilt up as the sky fills. |
| s_210 | 10 | YES WITH | Step back ~0.4 m to show the snowy outer sill and icicles; face glow fine. |
| s_230 | 11 | YES WITH | Kári fully in or out (cut at the right now); chair out of frame. |
| s_250 | 12 | YES WITH | Sóley either fully in (on the bed) or out. |
| s_270 | 29 | YES | — |
| s_290 | 30 | YES WITH | Kári fully in frame; her hand on the hat's brim visible. |

No NO by my own judgement. The likeliest reviewer objections: the lamp-lit evening's violet ceiling (s_10, s_70,
s_90), the wide town's small-block texture at distance (s_50), and the static hair reading a little like twigs.

## 8. Files changed

New: `src/kaflar/kafli05/{Kafli05.tsx, geo.ts, story.ts, cast.ts, fx.ts, world.ts}`; `src/shared/sets/{himinn.ts,
himinn-geo.ts, himinn-paint.ts, himinn-aurora.ts, herbergi-fx.ts}`; `tests/{kafli05.world, kafli05.crossfade,
himinn, shared-moves-k5}.test.ts`.
Modified: `src/Root.tsx`, `src/kaflar/registry.ts`, `src/shared/look/{lights.ts, grade.ts, rig.ts, fx.ts}`,
`src/shared/cast/cards.ts`, `src/shared/kit/houses.ts`, `src/shared/sets/{herbergi.ts, herbergi-paint.ts}`,
`src/kaflar/kafli01/{fx.ts, world.ts}` (moves only), `src/kaflar/kafli03/cast.ts` (move only),
`src/kaflar/kafli04/cast.ts` (move only), `tests/{herbergi, lights}.test.ts`.
`toon.ts` untouched. No file over 360 lines (largest new/changed: herbergi.ts 357, himinn.ts 269).

## 9. Concerns

1. **`evening` is frozen and its shade is blue (b/r 1.85):** white surfaces in shade read lavender (the ceiling in rows
   1/4/5; row 6's door until I moved its key to az 135). I kept it (the brief asks to reuse interior evening, and it is
   Kafli 3's room look). If 5.2's gate flags it beyond framing, the fix is a new opt-in Kafli 5 lamp preset with a
   near-neutral shade (as Kafli 4 did with `salur`), not an edit of `evening`.
2. **By lamplight the window shows herbergi's painted winter view**, not the 3D town: the room's warm key would light
   the real town warm. In the dark/aurora rows the window looks out on `himinn` itself. 5.2 should keep window-facing
   lamp-lit shots short or accept the painting (it matches the town's layout loosely).
3. **Row 7's switch-off must be a cut** (evening → night) in 5.2: presets and grades are per shot.
4. **Row 10 is staged as two shots** (POV through the window; faces at the pane from outside). Cards always face the
   lens, so "noses to the pane" reads from outside, as the pilot's Amma-at-the-window shot did.
5. **Row 11 uses `curious`, not the Skotlisti's `whistle`** (its dash eyes read sleepy; the same logged deviation as
   Kafli 2 row 17 / Kafli 3 row 12, Ruling 22). The finger-up is a raised `reach` hand with a drawn finger: the toon
   `point` arm hides behind her head and braids.
6. **The spark's cards slide along the view ray toward the lens** (`pull`) so the door and her braid never cut them;
   its readability depends on 5.2 keeping the gap clear of her body (rows 6/9 as framed read at 360 px wide).
7. **Script not final (Ruling 10):** if rows 12–13 go, only Kári's mirror (chapter cast) goes; no set depends on it.
8. **Kafli 10's `hadegi-vetur` / `jonott`** were checked only under stand-in lights; its own presets (Task 10.1) will
   decide the sky; the set's fjord colours per time are dark navy (winter) and blue (June).
9. Render cost is fine: 9–13 s a still at scale 0.5 (the town is ~3.5k houses, mostly low-detail).

---

## Fix round 1 (Ruling 24: O1–O3)

**Commit:** `43ef3bb` Kafli 05: heimur — lagfæringar (umferð 1) (on top of Task 6.1's 21479ae), pushed.

### O1 = I1: per-draw writes shared with unhooked meshes
- **Shared guard:** `tests/helpers/perDraw.ts` (`perDrawGaps` / `expectPerDrawSafe`). It walks a posed World's
  root, groups meshes by material, and fails for every material that some mesh hooks (its `onBeforeRender` is not
  `Object3D.prototype`'s) while another mesh uses it unhooked.
- **RED first:** on 4d5c8f7 it failed on Kafli 05 with exactly the review's two pairs (log:
  `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/t51/red-fix1.txt`):
  - `MeshLambertMaterial #c9ced6`: hooked `herbergi/handle`, `herbergi/handle/(lever)`; unhooked `herbergi/radiator/(pipe)`.
  - `MeshLambertMaterial #ffffff` (`kit:glassLit`): hooked `himinn/town/litWindows`; unhooked `herbergi/outside/(lit pane)`.
- **Fixes:**
  - The handle and its lever now use a chapter-keyed metal, `kmat(key("05", "handleMetal"))`, in Kafli 05's World. It is not a clone, so the two-tone survives. The per-draw hooks are kept.
  - `herbergi`'s opt-in `outside` lit pane now has its own set-keyed material, `set:herbergi:outsideLit`. It keeps the kit's lit-glass map and glow mask and holds a steady emissive of 1.2, never `kit:glassLit`.
  - Kafli 03 never builds `outside`, so it is untouched (cmp below).
- **Guard calls:**
  - Kafli 05: every sampler shot is posed and the guard runs after each pose (`kafli05.crossfade.test.ts`).
  - Kafli 03: every shot, the thermal row 22 among them (`kafli03.thermal.test.ts`).
  - Kafli 04: every shot, which builds the warm seventy, the classroom's radiator and the bike's calliper/rim (`kafli04.look.test.ts`).
  - **Kafli 03 and 04 are clean**, and the guard passed for them from the start.
- **Found outside my scope, reported only:** an informal guard run on **Kafli 06's World (Task 6.1, 21479ae) fails**. The cause is `holur.ts` `maeliPerDraw`:
  - it darkens the pump's meshes' colour per draw;
  - one pump mesh uses `k06:cableBlack` (`#26232a`), which the unhooked cable and the reel also use (in both `maeli-sumar` and `maeli-vetur`).
  - This is the same I1 class: row 8's shade can fail to reach the GPU, or can darken the cables.
  - Fix: give the pump its own cable material, or hook every user. Then add `expectPerDrawSafe` to Kafli 06's tests.
  - I did not touch `kafli06/`.
- Reworded `kafli05.crossfade.test.ts`'s header: it calls the hooks in a renderer's order and cannot see the uniform cache (M6).

### O2: row 6's flash reads on the lit door
- New `fxSparkInk`: the bolt's same jagged path as a comic cut-out, with plum ink, a saturated blue body (`#3c78ff`) and a white core.
  - It is drawn `mode: "cut"` (normal blend) at 1.4× the light bolt's size, under the additive bolt, star and glow.
  - It is used only where the room's lights are on.
- By lamplight the glow is smaller (0.26 × size, opacity 0.7), so the pale door does not wash lavender: `s_110` violet is 0.026.
- The key stays on the door (az 135).
- Row 6's gap is wider by lamplight (the hand reaches from about 0.28 m off the lever), so the inked bolt has room. At 360 px wide it reads as a clear blue zigzag from her fingertip to the handle.

### O3 = I2: the finger toward the lever, and the spark from the fingertip (rows 6 and 9)
- New `fingerAt(s, f, cam)` in `kafli05/cast.ts`:
  - It gives her spot, her hand just above the lever's end, and the lever's point on her card's plane along the lens's ray (`rayOnCard`), so card and screen agree.
  - It also gives the finger from the hand dot toward that point, stopping short of it (the gap), with the fingertip's world point.
- `drawSol` draws the finger to `fingerTip`. Row 11's raised finger keeps the arm direction.
- `spark()` runs from the fingertip to the lever, and the bolt spans the gap.
- **Tests:**
  - On screen, the finger points at the lever within 25° and its tip is nearer the lever than the hand.
  - The bolt's middle sits at the tip–lever midpoint (within 0.02 NDC).
  - Row 6 has the inked cut-out at 1.4×, with the additive star and glow over it; row 9 is light alone.

### Minors done along the way
- M1: `SU` replaces the hard-coded 0.00216.
- M2: the set's own húfa on the hook is found by its colour, not by the empty-factory `kmat` idiom.
- M6: done (above).
- Not done, by instruction: M3, M4 (part of O6), O4–O6 (Task 5.2).

### Tests, regress, cmp
- **Tests:** vitest **312/312**; `tsc --noEmit` and `tsc --noEmit -p tests` clean; `still_check` exit 0.
- **Regress on 43ef3bb:** committed 10:50:22, outputs written by 10:51:08 and kept in `out/regress/`. **All 11 stills are byte-identical.**
- **cmp against baselines** rendered at HEAD 21479ae before any change (`…/scratchpad/base2/` vs `new2/`), **10/10 identical**:
  - Kafli 03: s_230, 290, 310 (room, thermal, pile);
  - Kafli 04: s_10, 130, 250;
  - Kafli 06: s_10, 70, 230, 290.

### Stills and sheet
- All 15 were re-rendered from the final code into `natturufraedi/out/k5w/`. The sheet with the pilot row is at `natturufraedi/out/k5w/sheet.jpg`.
- The only still whose pixels changed since the round's first renders is `s_170`; `s_110` and `s_170` changed from 4d5c8f7.
- `s_50`'s lit windows are now order-safe by construction; the guard proves it. At this distance the difference is not visible, as the review said.
- Measurements:
  - `s_110`: luma .483, violet .026, magenta .013;
  - `s_170`: luma .338, violet .066, magenta .061 (the blue glow over her red jumper pattern);
  - `s_50` unchanged: luma .190, violet .005.

### Readiness self-check (after fix round 1)

| still | row | verdict |
|---|---|---|
| s_10 | 1 | YES WITH (review's 5.2 framing) |
| s_30 | 2 | YES WITH |
| s_50 | 3 | YES WITH (+ O6: far ink per shot, continuous streaks) |
| s_70 | 4 | YES WITH (+ O6: snow lumps) |
| s_90 | 5 | YES WITH |
| s_110 | 6 | **YES WITH** (was NO). The flash now reads at phone size as an inked blue bolt from her fingertip to the handle on the lit door. 5.2: pan ~0.15 m left so her whole face is in; flash on "ái". |
| s_130 | 7 | YES WITH (cut on "slekkur") |
| s_150 | 8 | YES WITH (+ O4: drawHand) |
| s_170 | 9 | YES WITH. The finger points to the lever and the spark leaves the fingertip. 5.2: fov 38, spark on "neista". |
| s_190 | 10 | YES WITH |
| s_210 | 10 | YES WITH (+ O6: feathered glass aurora) |
| s_230 | 11 | YES WITH |
| s_250 | 12 | YES WITH |
| s_270 | 29 | YES |
| s_290 | 30 | YES WITH (+ O5: reach and finger) |

No NO remains.
