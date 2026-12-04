# Task 5.1 review 2: fix round 1 (21479ae..43ef3bb)

**Verdict:**
- **Task quality: Approved.**
- **World: READY FOR 5.2.**
  - All 15 stills are YES or YES WITH: 1 YES and 14 YES WITH. None is NO. Mean ≈ 5.8, up from ≈ 5.7.
  - O4–O6 open Task 5.2, as Ruling 24 set.

Review 1's two Important issues are fixed, and so is its one NO:
- **I1:** the handle has its own chapter-keyed metal, and the house's lit window has its own material.
- **I2:** the finger aims at the lever on screen.
- **`s_110`'s NO:** row 6's flash is now an inked cut-out that reads at phone width.

**The shared guard `tests/helpers/perDraw.ts`:**
- It catches the defect class I found: I ran it on 4d5c8f7 and it fails with exactly review 1's two pairs. It passes on 43ef3bb, and on posed Kafli 03 and 04 Worlds.
- It has three narrow blind spots. None is live in any World today (section 1), and each is a few lines to close.

## Method

- **The diff.** I read the whole commit (`git diff 21479ae 43ef3bb`, 9 files: the same set as the package) and the touched files at `git show 43ef3bb:…`.
- **Tests on an export of 43ef3bb** (`…/scratchpad/r52/`, `node_modules` symlinked):
  - `vitest run`: **34 files, 312/312 pass**;
  - `tsc --noEmit` and `tsc --noEmit -p tests`: both exit 0;
  - `still_check out/k5w/s_*.jpg`: exit 0.
  - No Python changed, so I didn't re-run pytest.
- **The guard on 4d5c8f7.** I copied `perDraw.ts` into the old export (`…/scratchpad/r51/`) and ran it over every Kafli 05 sampler shot. It finds exactly two gaps:
  - `#c9ced6`: hooked `herbergi/handle`, `handle/(lever)`; unhooked `herbergi/radiator`;
  - `#ffffff` (`kit:glassLit`): hooked `himinn/town/litWindows`; unhooked `herbergi/outside`.

  These are review 1's pairs. The implementer's `t51/red-fix1.txt` (10:38:46) shows the same, plus the two I2 tests failing.
- **A value probe** on the 43ef3bb export (deleted after). For every material with two or more hooked users in a posed World, I called each user's `onBeforeRender`, snapshotted the material (colour, emissive, intensity, map, opacity), then called `onAfterRender`. I posed every shot of Kafli 03, 04 and 05; rows 6 and 9 are posed at the spark's peak.
- **Timing.** The tests came first:

  | Time | Event |
  |---|---|
  | 10:37–10:38 | `perDraw.ts` and the test edits |
  | 10:38:46 | the RED log |
  | 10:39–10:44 | the source edits |
  | 10:46–10:48 | the stills |
  | 10:50:22 | the commit |
  | 10:50:33–10:51:08 | the regress outputs |

  The working-tree copies of every file the commit touched still equal 43ef3bb (Task 7.1 is working elsewhere in the tree).
- **The stills.** I viewed the changed `s_110` and `s_170` at full size, with crops of the bolt and finger and a phone-width (390 px) pair.
  - `stats.py` and `magenta.py` over all 15: the other 13 measure identical to review 1's numbers, to the third or fourth decimal. That is consistent with the report's "only `s_110` and `s_170` changed".
  - `s_110`: luma .483, violet .026, magenta .013. `s_170`: luma .338, violet .066, magenta .061. Both equal the report.

---

## 1. Items

| Item | Status | Where / evidence |
|---|---|---|
| **O1 (I1a)**: the handle shares its metal with the unhooked radiator pipe | **ADDRESSED** | `kafli05/world.ts:78-80`. The handle and lever get `kmat(key("05", "handleMetal"), …)`, not a clone (twoTone survives), with the set's colour. The per-draw hooks are kept. The radiator keeps `set:herbergi:metal`. Kafli 03's material ids are untouched. |
| **O1 (I1b)**: `litWindows` shares `kit:glassLit` with the unhooked lit window of `outside` | **ADDRESSED** | `herbergi.ts:303,337`. `outside`'s lit pane uses its own `set:herbergi:outsideLit`: the kit's map and glow mask, a steady emissive of 1.2. `kit:glassLit` now has only hooked users in Kafli 05. |
| **O1**: guard test | **ADDRESSED, shared** | `tests/helpers/perDraw.ts:13-43` (`hooked`, `perDrawGaps`, `expectPerDrawSafe`). It is called over every posed shot in `kafli05.crossfade.test.ts:74-78`, `kafli03.thermal.test.ts:73-77` and `kafli04.look.test.ts:163-167`. It is RED on 4d5c8f7 (above) and GREEN on 43ef3bb for all three chapters. |
| **O2**: row 6's flash reads on the lit door | **ADDRESSED** | `fx.ts:33-38` `fxSparkInk`: the same jagged path, with plum ink, a `#3c78ff` body and a white core. `cast.ts:93-101`: it is drawn `mode: "cut"` at 1.4× the bolt, only where the lights are on (`ink = !dark`, `:134`), under the additive bolt, star and glow. By lamplight the glow is smaller (0.26 × size, opacity 0.7). **At phone width `s_110` now shows a clear blue, inked zigzag from her fingertip down to the lever on the cream door** (`scratchpad/r52c/phone2.png`, `s110_bolt.png`). Violet is 0.029 → 0.026: no lavender came back. |
| **O3 (I2)**: the finger aims at the lever; the spark leaves the fingertip | **ADDRESSED** | `cast.ts:66-82`. `rayOnCard` takes the lever's point on her card's plane along the lens's ray, so card and screen agree. `fingerAt` gives the hand above the lever, the finger toward the lever's projection, and its tip a gap short of it. `drawSol` draws the finger to `fingerTip` (`:52`); `spark()` runs fingertip → lever (`:134`). **`s_110`:** a short finger stub points down-right at the lever, and the bolt starts at its tip. **`s_170`:** the finger points down at the lever, and the spark sits in the gap. Tests (`kafli05.world.test.ts:125-163`): the finger is within 25° of the lever direction on screen, its tip is nearer the lever than the hand, and the bolt's middle is within 0.02 NDC of the tip–lever midpoint. Row 11's raised finger keeps the arm direction (`:53-56`). |
| **M1**: `SU` | **ADDRESSED** | `cast.ts:143` |
| **M2**: the empty-factory `kmat` lookup | **ADDRESSED** | `world.ts:64-65` finds the hook's húfa by its colour, `#c8402f`. That colour is unique in `herbergi` (only `:261`), and the húfa is the only mesh of its material in the batch. |
| **M6**: the crossfade test's header overclaimed | **ADDRESSED** | `kafli05.crossfade.test.ts:5-7`: "calls their meshes' draw hooks … in a renderer's order; that cannot see three's uniform cache, so the per-draw guard … also checks". |

### Is `perDraw.ts` a sound guard for the defect class?

**Yes, for the class as found.** The class is a material that some mesh sets per draw and another mesh in the same World uses unhooked. three r170 groups opaque draws by material id, and it uploads uniforms only when the material changes, so the first draw's values reach every mesh of that material.

The guard is order-agnostic. It groups every mesh under the World's root by material (array materials included) and flags any hooked/unhooked mix. That makes it right for both sorts:
- **opaque**, where users are adjacent by construction;
- **transparent**, which sorts by depth, so same-material draws are adjacent only by chance. The same mix is just as unsafe there, and the guard flags it whatever the order.

Hidden meshes are counted too, which is conservative. It runs after every shot's pose, so lazily built sets (Kafli 04) and materials assigned in `update()` are seen.

**The cases you asked about:**

- **`onBeforeRender` on a Group.** three never calls it: `renderObject` runs only for meshes, lines, points and sprites. So a group hook is not a per-draw write at all, just a silent no-op, and outside this class. The guard ignores it.
  - Optional: add an assertion that no non-renderable object under the root has its own `onBeforeRender`, which would catch that mistake.
- **Materials swapped per frame.**
  - A swap made in `update()` is seen, because the guard checks after each pose. It samples one frame per shot (`s.a + 10`), so a swap that happens only at other frames of a shot would be missed. None exists: Kafli 05 assigns `handleMetal` once in the constructor.
  - A swap made *inside* a hook (`mesh.material = X` in `onBeforeRender`) has no effect on that draw, because three has already taken the material from the render list. That is a different bug, and none exists.
- **Transparent sorting.** Covered, as above.

**What it would miss.** None of these is live today.

1. **All users hooked, but writing different values per mesh.** This is the same GPU failure: the second user draws with the first one's upload. The guard passes it. My value probe found none in any World:
   - Kafli 03: 80 multi-hooked groups across its shots, all writing the same values;
   - Kafli 04: 14, all the same;
   - Kafli 05: 15, all the same, the handle and lever at the spark's peak included.

   Close it by adding the probe's check to `perDraw.ts`. For each material with two or more hooked users, bracket each user's hooks, snapshot the material's uniform-relevant fields, and assert they are all equal. That is about 10 lines.
2. **Only `isMesh` is walked.** Points, Line and Sprite go through the same `renderObject` and the same caching.
   - Today the only hooked non-mesh is Kafli 04's `outline` (`reykjavik.ts:149`). It writes a geometry draw range, not a material value, so it is safe.
   - Widen the walk to `isMesh || isLine || isPoints || isSprite`.
3. **Material-level hooks** (`material.onBeforeRender`) are not looked at.
   - The only one is the ink pass's override `normalMat` (`ink.ts:283-292`). It is safe, because a ShaderMaterial that sets `uniformsNeedUpdate = true` is re-uploaded per draw (`WebGLRenderer.js:2148`).
   - A Lambert or Basic material has no such path. A per-object write from a material hook on one would slip past the guard.
   - Note this in the helper's header comment, with the ShaderMaterial exception.

**Recommendation.** Fold items 1 and 2 (and the note for 3) into `perDraw.ts` the next time it is touched, for example when Task 6.1's fix adds `expectPerDrawSafe` to Kafli 06. This is not a gate for 5.1.

**Kafli 03 and 04.** Both guard tests pass on 43ef3bb. The implementer's claim is confirmed:
- Kafli 03: every user of each thermal-swapped material is hooked, with consistent values per material;
- Kafli 04: the warm windows are one material, the rim glow is one mesh per bike, and the bathroom's lamp, dome and mist are each their own material.

---

## 2. Regressions

- **Regress:** `cmp` of `out/regress/{GeysirShort,Kafli01}/*.jpg` against `tests/fixtures/regress/*`: **11/11 identical**. The outputs (10:50:33–10:51:08) are newer than the commit (10:50:22).
- **The `herbergi` `outsideLit` change does not affect Kafli 03.**
  - **By construction:** `outsideLit()` is only called inside `buildOutside`, which runs only with `o.outside` (`herbergi.ts:285`). Kafli 03 builds `{ season: "haust", lamp: true, radiator: false, torch: false }` (`kafli03/world.ts:108`), with no `outside`. Kafli 05 is the only caller with it.
  - **By `cmp`:** the implementer's `scratchpad/base2/` (10:37, before any source edit) against `new2/` (10:48–10:50, after): Kafli 03 s_230, s_290 and s_310 (room, thermal, pile) are identical. They are also identical to the approved `out/k3w/` stills.
- **Kafli 04 and 06:** s_10, s_130, s_250 and s_10, s_70, s_230, s_290 are identical by `cmp` (`base2` against `new2`). The commit doesn't touch `kafli04/` or `kafli06/`, only Kafli 04's test file.
- **Kafli 05's own stills:** 13 of 15 measure identical to review 1. `s_50` is unchanged at its distance: the near town's windows are now order-safe by construction, and the difference was not visible there, as review 1 said.

---

## 3. Readiness (Ruling 20): the list for Task 5.2

Scores are for the record. The framing below carries over review 1's section 4, updated for `s_110` and `s_170`.

### Conventions

- `R()`: a point in the room's frame; `L()`: a point in the lot's frame (`story.ts`). `HANDLE`, `SWITCH` and `WINDOW` come from `herbergi`; `LEVER` and `fingerAt` from `kafli05/cast.ts`.
- Captions start at y = 1390. Keep key elements above about 70 % of the frame height.
- **Every change of light between 3D shots is a cut, not a crossfade.** This is review 1's X1: `applyLook` writes page-global uniforms. The cuts are 1→2, 2→3, 3→4, 6→7 and 9→10. Crossfades are safe only within one light.
- **Keep `evening`'s ceiling out** of rows 1, 4 and 5 (review 1's X2). If 5.2's ≥ 7 gate still flags lavender, add an opt-in `lampi` preset; never edit `evening`.

| still | row | score | readiness | 5.2 framing: camera / fov / focus / subject share / word cue (and the O-item it waits on) |
|---|---|---|---|---|
| s_10 | 1 | 6 | **YES WITH** | Pull the lens about 0.25 m back and 0.1 m down from `R([-0.42,1.42,1.55])`, so the hat, **her raised hand on its brim** and her face are all in frame. Look at `R([-0.62,1.4,0.2])`; fov 44; focus her face (cInf 8). Head ≈ 45 % of frame height. Crackle at the brim in the middle third. **No ceiling**; keep the lamp-only half-dark. Cue: the hat lifts through "lopahúfunni"; crackle peaks on "**ljós**" (LJÓS yellow). |
| s_30 | 2 | 6.5 | **YES WITH** | Lower, among the roofs: lens about `L([-1, 5, -14])` at the garden fence, looking ENE over the first row of neighbours; fov 52; focus the nearest roofs (cInf 5). 3–5 snowy roofs whole in the lower 30 %. Aurora in the top 55–60 %; Vaðlaheiði ≤ 15 %. No lamp head within 15 m of the lens. Cue: the aurora rises 0.6 → 1 on "**norðurljósunum**". |
| s_50 | 3 | 5 | **YES WITH** (+ O6) | **Steps:** (a) far ink per shot for the wide town, about `{900, 2500}`; (b) `fxStreak` as continuous broken streaks, not beads. **Framing:** push in and tilt up: lens about 900 m out over the fjord, about 80 m up; fov 30; focus the church (cInf 2–3). Town 40 % of the frame across the middle; water ≤ 25–30 %; slope and sky ≤ 30 %; moon upper left. For "**héla á rúðum**", end on a key or cut inside her dark room (`lamps: "off"`, `night`), looking out through the frosted pane at the near roofs. Cue: "JANÚAR" badge on "**janúar**". |
| s_70 | 4 | 5.5 | **YES WITH** (+ O6: snow) | **Cast:** the shoulder snow as soft, irregular, un-inked white lumps with a cool shade crescent, not grey inked discs. **Framing:** from `R([-0.45,1.3,2.7])`, pull back about 0.3 m and pan right, so her raised arm and the hat in her hand are whole in the upper-right third. **Focus her face**; Sóley ≥ 45 % of frame height; Kári whole on the bed in the left third; ceiling out, floor ≤ 15 %; fov 48. Cue: the hat tears off on "**rífur af sér**"; LOPAHÚFUNA yellow. |
| s_90 | 5 | 6 | **YES WITH** | Ceiling and the dark globe out; floor ≤ 15 %. Kári clear of her strands (her card at least 0.1 frame-width right of him), or Kári as the Skotlisti's inset. fov 46–50; focus her face. Cue: hair 0.3 → 0.9 on "**rís**" (RÍS yellow); eyes up throughout. |
| s_110 | 6 | 5.5 (was 4.5) | **YES WITH** (was NO) | The flash reads at phone width: an inked blue bolt from her fingertip to the handle on the lit door. **Framing:** the lens about 0.15 m left of `R([-0.42,1.2,0.58])`, so her whole face is in with ≥ 10 % margin; hand, bolt and handle in the right third; fov 44–46; focus the handle. **Note:** by lamplight the gap is wide by design (the hand about 0.28 m off), so the "örlítill blossi" reads as a long zap. With a tighter lens, 5.2 may shorten it (`fingerAt`'s lit gap, `cast.ts:77-78`), provided the inked bolt still reads at phone width. Cue: flash on "**ái**"; the hand jerks back over the next 4–6 frames (5.2 animates the reach, because `fingerAt` has no time input yet); "ÁI!" burst. |
| s_130 | 7 | 5.5 | **YES WITH** | A two-shot pair, **cut** on "**slekkur**": 7a `evening` (hand on the switch), 7b `night`. Pan about 0.15 m right so her face is whole. **Her hand dot on the rocker**: it lands about 6 cm right of `SWITCH` in this lens, so adjust the reach target per shot. Hair strands off the switch; fov 46. Hat on and off as two beats on "**prófar aftur**" (`hat` 0 → 0.8 with the crackle). |
| s_150 | 8 | 4.5 | **YES WITH** (+ O4) | **Cast (O4):** `drawHand` with the knuckle strokes inside the fist, the thumb wrapped against it, and the lopapeysa cuff with its navy-and-red band visible. **Framing, grazing along the door's face** so the 1.4 cm gap shows (the card's finger points screen-left, so screen-left must be the door): lens about `HANDLE + [0.04, 0.03, 0.40]` → `HANDLE + [0.02, 0, 0]` in the room's frame; fov 40; cInf 9 on the gap. The lever and its rose readable; the hand ≈ 40 % of frame width; cuff at the right. Hold still through the 1 s prediction pause; "HVAÐ HELDURÐU?" on "**sjái**". |
| s_170 | 9 | 6 | **YES WITH** | The finger points down at the lever, and the spark sits in the gap. That is truer to "pínulítinn", but the bolt is now about half its 4d5c8f7 length: at phone width the flash reads through the glow, the star and the blue on her face, while the zigzag shape barely shows. **Framing:** tighter than the sampler (fov 34–38, lens about 0.4 m nearer along `R([-0.55,1.15,2.95])` → `R([-1.76,1.1,1.2])`), her face whole and ≥ 35 % of frame height; lever, spark and lit face on one diagonal; dark around them; focus the spark. If the zigzag still doesn't read, raise the dark bolt's size floor (`0.03·big` → about `0.06·big`, `cast.ts:93`). Cue: flash on "**neista**" (NEISTI! burst); `shock` → `grin` by the shot's end. |
| s_190 | 10 | 6.5 | **YES WITH** | POV, about 1 s: look up ≤ 15° (not 22°), so the window head's frame and reveal edges don't stack as blinds in the top panes. Aurora in the upper panes; the neighbour's snowy roof and lamp in the lower panes; frost ferns in the corners; fov 50. Cue: aurora 0.3 → 1 over "**En úti logar**", then cut to s_210. |
| s_210 | 10 | 5.5 | **YES WITH** (+ O6: glass aurora) | **Fx:** `fxGlassAurora` as wavy curtain bands with feathered sides, opacity about 0.35, not hard green panels. **Framing:** step back about 0.4 m and lower 0.2 m from `R([1.08,1.45,-4.35])`, so the snowy outer sill and the blue wall fill the bottom 20 % and the icicles show along the top edge. Each face ≥ 12 % of frame height; the potted plant off Kári's mouth; fov 46; focus the faces. Cue: "**grænn**" (GRÆNN yellow) lands here. |
| s_230 | 11 | 5.5 | **YES WITH** | A single on Sóley (Kári fully out) or a clean two-shot; chair out of frame. Lens 0.3 m higher and tighter (fov 40), so her head and raised finger fill the middle third with the window's aurora behind her head. Cue: finger up on "**Bíddu…**", the turn to the window on "**neistar**"; "LÍKA NEISTAR?" on its coloured field. `curious` is a logged deviation (M8). |
| s_250 | 12 | 6 | **YES WITH** | Tilt down about 8° or lower the lens, so the dark ceiling globe is out. Sóley whole on the bed; Kári ≥ 45 % of frame height; the mirror's glint in the upper third; fov 46. Cue: mirror up and glint on "**speglast**" (SPEGLAST yellow). |
| s_270 | 29 | 7 | **YES** | Keep the sampler's framing. Optional: breath puffs a touch denser. Cue: FRÆNDI yellow on "**frændi**". |
| s_290 | 30 | 6 | **YES WITH** (+ O5) | **Cast (O5):** the point as a raised reach hand with a drawn finger (as row 11), on the side away from the hat, aimed at the curtains, clear of her head and braids. **Framing:** pull back about 0.4 m or fov 52, so Kári is whole; crackle visible at the hat's brim. End on "**þinni**"; LOPAHÚFUNNI yellow. |

**Mean ≈ 5.8. 1 YES, 14 YES WITH, 0 NO.**

### What opens Task 5.2 (Ruling 24)

- **O4:** `drawHand` (row 8).
- **O5:** row 30's point as a reach hand plus finger.
- **O6:** the shoulder snow lumps (row 4); `fxGlassAurora` feathered (row 10, outside); `fxStreak` continuous and far ink per shot (row 3); review 1's M3 (`aurStreak` keys) and M4 (Kári's card key with his look and facing).
- **Optional, for the 5.2 gate:**
  - row 6's lit gap shortened once the lens is tighter;
  - row 9's dark bolt floor raised if the zigzag doesn't read.
- **Guard hardening, whenever `perDraw.ts` is next touched:** the value snapshot, the wider walk to lines, points and sprites, and the header note on material hooks (section 1).

### Notes for later tasks

- **For 10.1:** `outside`'s lit window now glows at a steady 1.2. If Kafli 10 builds `herbergi` with `outside` on the bright June night, it will want an opt-in glow level for that window.
- **For the controller, outside this task:** the implementer's guard run flags an I1-class pair in Kafli 06 (`holur.ts` `maeliPerDraw`: the pump's `k06:cableBlack` is also used by the unhooked cable and reel). That belongs to Task 6.1's review. Its fix should add `expectPerDrawSafe` to Kafli 06's tests.

---

## 4. Verdict

**Task quality: Approved.**
- I1 is fixed at both pairs without touching Kafli 03's materials.
- The guard is shared, fails on the old commit, and passes on Kafli 03, 04 and 05.
- I2, O2, M1, M2 and M6 are done.
- The tests came first. 312 tests and both `tsc` runs pass.
- Regress is 11/11, and Kafli 03, 04 and 06 are 10/10 by `cmp`.

**World: READY FOR 5.2.** There are no NOs. O4–O6 and the optional notes above open 5.2, and the framing table in section 3 is its list.

**Evidence:**
- crops and the phone-width pair are in `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/r52c/` (`phone2.png`, `s110_bolt.png`, `s170_bolt.png`);
- the guard run on 4d5c8f7 and the value probe on 43ef3bb were scratch tests in the exports, since deleted, with their results quoted above.
