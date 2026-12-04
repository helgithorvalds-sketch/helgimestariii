# Task 2.1 re-review 3: fix round 2 / look round 2 (e5370be..4114c0e)

**Verdict: Task quality Approved; one more short world round is needed.** Every scoped item is in, and regress is byte-identical (checked with cmp). One edit commented out a working line (`cutaways.ts:185`), a one-line fix.

On the world, 11 of 13 scenes are ready for 2.2 with named framing. Three things still need a world change:
- **`berg` and `skafl`:** a 2.2 camera can't fix them.
- **The log wedge:** the claimed fix isn't in the still.

Judged per Ruling 15: I did not mark any still down for sampler framing alone.

---

## 1. Scoped items

| Item | Status | Where | Note |
|---|---|---|---|
| X1: per-scene key table | ADDRESSED | `geo.ts:272` `KEYS`, `geo.ts:278` `keyOf`; `world.ts:82` | Faces turned to the lens are now lit in `s_10`, `s_150` and `s_190`. Two scenes still show navy (`s_170`, `s_110`); see below. |
| X3: mist card | ADDRESSED | `cast.ts` (`mistB` deleted) | The pale "box" behind the truss is Lómagnúpur in fog. Accepted: it is the real mesa's shape. 2.2 can frame it out, or lower that shot's fog. |
| X4: painted sand | ADDRESSED | `sandur.ts:96` `kit:sandMacro2` (hard-edged shapes, 300 m tile plus an 83 m octave) | From the air (`s_50`) it reads as textured black sand. Up close (`s_10`, `s_210`) the dark-green moss shapes read as camouflage or flagstones; a non-blocking tweak is listed below. |
| X5: outlet portal | ADDRESSED | `jokull.ts:32,45,121,125` (opt-in `portal`); `build.ts` (`portal:` instead of `outlet:`); `geo.ts:30` `PORTAL` | The dark arch with its ice-blue rim and ink reads in `s_10` and `s_190`. |
| Row 7: blocks from the lip | ADDRESSED | `geo.ts:103` `wallBlocks` (y0 = `SNOUT.cliff + 0.75 r`) | The lip is only about 7 m of ice over the 17 m arch (cliff 24 m), so the blocks sit on top rather than a wall breaking. A non-blocking tweak is listed below. |
| Row 21: botn cake-slice | ADDRESSED | `botn.ts` (new); `geo.ts:115` `BOTN`; `build.ts:45` holes; `world.ts:100-103` | It now reads as a cutaway: the channel recedes to the glacier and the arch, the stones fall with trails, and there's a new tan layer. |
| s_70: seam | ADDRESSED | `cutaways.ts:61` `iceLayers3` (3 whole waves per tile) | No seams in `s_70`. |
| s_70: lake, band, gap, dome | ADDRESSED with a regression | `cutaways.ts:75,89`; band and rim meshes; lake height 0.64 | **Regression at `cutaways.ts:185`:** a comment inserted mid-line ends in `// (a wider dark gap over it) lake.visible = m > 0.02;`, so the visibility line is now commented out. See section 2. |
| s_210: edge, foam rim, lobes | ADDRESSED | `flood.ts:84-87` `floodGrid`; `flood.ts:152` edge foam; `geo.ts:52` `floodHalf` lobes; `flood.ts:115-117` `uStreak` fade | The edge is smooth and lobed with a white rim. No saw-teeth. |
| Hook bergs | ADDRESSED | `geo.ts:97` `HERO`; `flood.ts:202-205,229` (tall, sink 0.1 r, `bergRise`) | Visible on the flood in `s_10` and `s_190`. |
| Aerial bridge slabs | ADDRESSED | `build.ts:125-140` | Present. At the sampler's 2 km they are a few pixels, which is a framing matter. |
| Sóley over the shoulder | ADDRESSED | `story.ts` row 17 camera; `geo.ts:144` (`soleyY` −0.3, `curious`); `geo.ts:158` `carOf`; `carX` 200 | Her eyes are open toward the window, and the glacier band shows in it. |
| Code minors | ADDRESSED | `sandur.ts:133` (`k0() + "|sandMacro2"`); dead `side * 0` gone (`cast.ts`); ice texture tiles; flood margin grid | |
| Regress outputs kept | ADDRESSED | `out/regress/*` (19:18–19:19, after commit 19:18:09) | See section 2. |

**The report says one thing the still contradicts.** It says the log's "face is fully lit; the shade is only on its own side wall". `s_170` still shows the diagonal navy wedge over the right third of the face.
- The wedge is the west pit wall's cast shadow. The key at az +120 comes from behind the lens, from the north-west.
- For a face point at 10 m depth, the sun ray must travel about 16 m horizontally to clear the rim, and in that distance it moves about 4.5 m west into the wall.

---

## 2. Regressions

- **Regress is byte-identical:**
  - `cmp` of `out/regress/{GeysirShort,Kafli01}/*.jpg` against `tests/fixtures/regress/*`: 11 of 11 the same.
  - The outputs were written after the commit, and the tree is clean.
- **The jokull `portal` is pure for any user who doesn't pass it:**
  - Without it, `sheer()` returns 0, so the ramp stays `sm(0, 16, d)` and the UVs are unchanged.
  - The portal group is only built on request.
  - `jokullShape` gains a `setBack` field in its return value, an additive change.
  - Today's users are Kafli 02 and the kit's tests.
  - Heads-up: the sand macro did change for every `sandur` user. If Task 3.1, running now (Ruling 16), uses the kit, it builds on the round-2 sand.
- **The sand holes and the botn lid don't leak:**
  - The holes exist only in the main plain (`plainOpts`, `build.ts:45`).
  - Every other `plainOpts` consumer overrides them with `holes: []`: the log lid, `buildLog`, and `buildBotnLid`.
  - `botnLid` is visible in every shot except botn (`world.ts:103`). The botn set is visible only in botn (`world.ts:101`).
  - The lid uses the same sand field and seed. Its macro is sampled by world position, so it has no texture seam.
  - T-junction gaps at the hole edges are under about 1 cm: the swells are 0.05–0.12 m with wavelengths of 120 m or more, against plain cells of about 23 m.
  - The plain's grid gains a few full-length lines at the hole edges. Harmless.
- **New regression, Minor, must fix before 2.2 uses `melt` ≤ 0.02:**
  - At `cutaways.ts:185` the lake's visibility line is commented out.
  - The lake stays visible at every melt, and at m ≤ 0.02 it shrinks to a 1 cm × 1 cm × 160 m stick, which the ink pass can draw as a line in row 4's early frames.
  - Fix: end the comment before the statement.
- **Nit:** `tests/kafli02.round2.test.ts` is named after the review round. Name it by topic (portal, botn, keys) so it outlives the round numbering.

---

## 3. World readiness per scene (and the stills' scores, for the record)

**Mean score: about 5.85** (round 2: about 5.4).

Recommended world tweaks, non-blocking:
- **Sand near-field contrast:** `sandur.ts:96`. Moss shapes at α .38 → about .22, and cap the shape radius about 40% smaller, so the foreground doesn't read as camouflage or flagstones.
- **A taller wall over the arch:** the cliff kept at 35 m or more at the portal, with `fxCrack` cards before it breaks.
- **Botn water:** silt that thickens toward the bed (a vertical gradient), and the silt plane ended at the banks, so the section isn't one flat grey-tan slab with the bank face showing through as a grey parallelogram.

### s_10 · hook (row 1) — 5.5 · **YES WITH**
- **What reads now:** the arch, the breakers, hero bergs on the flood, the black sand.
- **What's weak:** from the side bank the flood is a thin band, and sand fills 40% of the frame.
- **2.2 framing:**
  - A low frontal 3/4 on the flood's axis, 150–250 m below the arch: e.g. pos [OUTLET.x + 40, 12, SNOUT.z + 230], look [OUTLET.x, 10, SNOUT.z], fov 38.
  - The arch and breakers in the upper third; the flood with the bergs filling the lower half.

### s_30 · bridge (rows 2/11) — 5.5 · **YES WITH**
- The world has a truss, a tipped span, debris, crowns and a jam.
- **2.2 framing:**
  - Camera 3–5 m above the water, fov 34, the truss across 70% or more of the width.
  - Tilt down: water the lower 55%, sky 25% or less.
  - Keep Lómagnúpur out from behind the truss.

### s_50 · aerial (row 3) — 6 · **YES WITH**
- The painted sand reads from the air, and so do the braids and the road line.
- **2.2 framing:** fly at 1 km or less, so the bridge slabs read at phone size: e.g. pos [−400, 350, 600], look [0, 0, −600], fov 40.

### s_70 · sneid (rows 4–6) — 6.5 · **YES WITH**
- The cut is strong.
- **First:** fix `cutaways.ts:185`.
- **2.2 framing:** a lower camera, so the bed takes 35% or less.

### s_90 · bottle (rows 12/28) — 6.5 · **YES WITH**
- **2.2 framing:** tighter (fov about 36): the kids at about 55% of the frame height, the headliner 12% or less.

### s_110 · berg (rows 18–19) — 5 · **NO**
A 3/4 camera won't fix any of these world items:
1. **Frost:** a continuous rime rim along the crack. The scattered feathers read as confetti.
2. **Navy patches:** the column facets go navy under the key. Smooth the relief's high-frequency term `0.18·noise(x·3, y·3)` in `faceZ` (`sets.ts`), or lift this set's shade, so only the far faces of the columns shade.
3. **Grass:** desaturate the lime cliff-top grass (`#7a9a4c` → about `#6b8048`).

Then 2.2 can use the 3/4 view along the face.

### s_130 · skafl (rows 23–24) — 6 · **NO**
The house, windows, lantern and drift work. The skafrenningur doesn't read at any framing:
1. **Kóf sheets:** big sheets near the lens (`fxSnowHaze`, w 20–30 m, h 3–4 m, opacity .8, 4–12 m off) across the house's lower half.
2. **Streak flakes:** 3:1 streaks along the wind. The 0.2 m round dots read as snowballs.
3. **Plumes:** visible plumes off the ridge and the drift's crest.

### s_150 · sandur (rows 26/29) — 5.5 · **YES WITH**
- The car's side is now lit mustard, and a kid is visible in the windscreen.
- **2.2 framing:** a high 3/4 chase, about [car − 45, 18, car + 26] looking along the road, fov 40.

### s_170 · log (row 27) — 6 · **YES WITH**
- **Light:** a per-shot `sunAz` of about +160 (behind the lens), or build the pit walls so they don't cast onto the face (`buildLog`'s wall batch without `castShadow`).
- **Check:** the wedge is still in this still; confirm it is gone on a still.
- **2.2 framing:** 3/4 from the rim.

### s_190 · wall (row 7) — 6 · **YES WITH**
- It now reads: the arch, blocks falling, breakers, the flood toward the lens.
- **2.2 framing:** lower (y about 6) and closer (about 120 m), fov 36, so the arch, the lip and the falling blocks fill the upper half.
- The taller-wall tweak above would make it read as the wall breaking.

### s_210 · slowing (row 20) — 6 · **YES WITH**
- The lobed edge with its foam rim is right.
- **2.2 framing:** a lower oblique (y 50–60, fov 40), the edge in the lower middle.
- The sand near-field tweak applies here.

### s_230 · botn (row 21) — 5.5 · **YES WITH**
- The concept now works.
- **2.2 framing:** closer on the cut, fov about 36, the cut face 55% of the frame or more, with the channel and the glacier's arch as context at the top.
- The silt polish above would help.

### s_250 · window (row 17) — 6 · **YES WITH**
- **2.2 framing:** pull the lens back or widen it, so the window takes 50% of the frame or more and the glacier band is big; Sóley in the left third.
- Time `whistle` → `curious` to a word: a face change mid-shot with no cue can read as a glitch.

---

## 4. Sóley's `curious`

**A reasonable reading.**
- The Skotlisti's emotion for row 17 is "forvitin" (curious); `whistle` was the id it chose to stand for it.
- Her Raddtexti line is delivered `[curious]` ("En hvaðan kemur allt grjótið?" — "But where does all the rock come from?").
- The library's `curious` keeps whistle's "o" mouth, adds open dot eyes and raises the inner brows (`toon.ts:271`). The open eyes are what let her gaze toward the window read.
- Starting on `whistle` keeps the script's id.

**Two conditions:**
- Log it in the ledger as a deliberate Skotlisti deviation, or change that cell to `whistle → curious`, so a check keyed to the Skotlisti id doesn't flag it.
- In 2.2, cue the switch to a word ("grjótið?") rather than at a fixed k.

---

## 5. Verdict

- **Task quality: Approved.**
  - Every scoped item is in, regress is byte-identical by cmp, the portal is pure, and the holes and lid don't leak.
  - The one-line regression at `cutaways.ts:185` must be fixed in the next touch.
- **World: one more world round needed: short and targeted** (round 3 of 3). Every other scene is READY FOR 2.2 with the framing above.

**Must-fix list for that round:**
1. `cutaways.ts:185`: restore `lake.visible = m > 0.02;`.
2. `berg`: a rime rim along the crack; smoother relief, or lifted shade, so the facets don't go navy; muted grass.
3. `skafl`: kóf sheets near the lens, streak flakes, plumes off the ridge and the drift's crest.
4. `log`: the wall's cast-shadow wedge. Use walls that don't cast, or a log key at az about +160, and verify on a still.

The non-blocking tweaks above (sand near-field contrast, a taller wall over the arch, the botn silt gradient) can ride along in this round or move into 2.2.

If the controller would rather not spend the round, the four items can open 2.2 instead, before the look gates for rows 4, 18–19, 23–24 and 27. They are world-level, so a camera can't fix them.
