**O1 (I1, plus the guard on posed Kafli 06 Worlds): ADDRESSED.**
- **The fix.** The pump's taped cable has its own key, `mat("pumpCable", …)` (`holur.ts:140`).
  - `k06:cableBlack` is now used only by the control box's power cable (`holur.ts:100`) and the crane's cable (`:117`), and neither is hooked.
  - `maeliPerDraw` (`holur.ts:160-170`) hooks every mesh under `pump`. The pump's three materials, `pumpSteel` (`:127`), `crust` (`:136`) and `pumpCable` (`:140`), are used by no other mesh (grep).
- **The guard.**
  - `kafli06.crossfade.test.ts:55-59` poses one World on each of the 17 sampler shots in turn and calls `expectPerDrawSafe(W.root, …)` after each one.
  - The RED run (`t61f/red-o1.txt`) lists exactly the gap review 1 found: `#26232a`, hooked `maeli-sumar/pump/(unnamed)`, unhooked `maeli-sumar/(unnamed)` (the power cable) and `maeli-sumar/cable`. The GREEN run (`green-o1.txt`) passes 7/7.
- **M2.** The test header (`crossfade.test.ts:1-9`) now says the hooks are called by hand and that the guard is what covers the GPU's uniform caching.

**O2 (I2: the steam, via a shared `plume`/`inkPx`): ADDRESSED.**
- **The move is pure.**
  - `fx-world.ts:125-152` holds `InkCtx`, `PlumeCtx`, `inkPx`, `PlumeOpts` and `plume`. `kafli01/cast.ts:12-13` imports them and re-exports them.
  - I diffed the removed block (`kafli01/cast.ts`, old 64-86) against the added one, ignoring only the `c: Ctx` → `c: InkCtx | PlumeCtx` change and the `export` keyword. **The bodies are identical.**
  - `hh` now comes from `shared/math`, which is the very function `cards.ts:124-125` re-exports.
  - Kafli 01's `fxPuff` is the `fx-world` re-export (`kafli01/fx.ts:9`). So the moved `plume` calls the same functions as before.
- **Call sites.**
  - Kafli 01 calls `plume` at `cast.ts:81`, `:185` and `:234`, all unchanged. Its `kpx` formula (`cast.ts:323`) is the same as Kafli 06's new one (`kafli06/cast.ts` `stage`).
  - Kafli 07 imports only `fxGlints`, `fxWhitecap`, `fxWake` and `seaPath` (`kafli07/cast.ts:16`). The `fx-world` change is purely additive.
- **Regress on my export of cab1502.** `tools/regress.sh` gives **11/11 byte-identical**. The renders were fresh, 13:04–13:05 into the export's `out/regress`.
- **The implementer's extra `cmp`s.** `fr1/base` (aa73959) against `fr1/move` and against `fr1/final`: **34/34 identical**. That covers Kafli 01 frames 200, 450, 1618, 2060 and 2100, plus 9 stills from Kafli 02–05 and 3 from Kafli 07.
- **The Kafli 06 steam.**
  - `kafli06/cast.ts:32-49` draws three shared plumes: fans 1–4 (n 18), fans 5–8 (n 16) and the silencers (n 10). Each has its own rate, size and seed. The plumes use soft mode, which fades each puff out over the last quarter of its rise.
  - `inkFor` and `WIND` are gone (grep finds nothing), and the cast context carries `kpx`.
  - The test (`world.test.ts:220-243`) went from RED with 60 pops to GREEN with 0.
- **Motion, checked on a hacked copy of the export** (only `SAMPLE` raised to 400; frames 0, 50, 51, 146, 147, 150, 195, 196 and 300):
  - The lattice is gone. The plumes are leaning, billowing columns whose heads go see-through as they fade.
  - The shared `plume` has no fade-in, so each puff is **born at full opacity**: 29 births in 20 s, each 13–40 m. My probe is `rr61c/popin.txt`.
  - In this framing the births sit at roof height and are masked by the plant and the young puffs. The two masked births I diffed differ by at most 36/255 and 87/255 in the plume region (`pair_146z.png`, `pair_195_196x.png`). That is not a visible pop. See N5 for framings where the base is clear.

**O3 (the s_30 cut, plus M3 and M6): ADDRESSED. The NO is cleared; two residuals are listed as Minors N2 and N3.**
- **Pores are no longer buttons.**
  - `geo.ts:187-198`: `poreR` gives each pore a turned ellipse (e 0.10–0.20) plus three hashed harmonics, and `poreRim` gives its 40 rim points.
  - `PORES` (`geo.ts:200`) spaces the pores by their maximum rim radius.
  - Tested at `world.test.ts:246-258`: the radius varies by ≥ 15 % round each rim, stays ≤ 1.45 r, and no two rims touch.
- **No dashed rims (M6).**
  - The face's holes are built on the rim points (`sneid.ts:59`). Each cup's ring 0 is the rim (`sneid.ts:32-45`).
  - The slot's edges carry a point at every wall row (`:63`), and the slot opening sits 4 cm inside the wall (`:66`).
  - Tested at `world.test.ts:260-270` (float32 identity of every rim point).
  - By eye, the rims and both slot edges are solid ink (`rr61c/s30_crop.png`).
- **Crystals.**
  - `XTALS` (`sneid.ts:20-27`): 5–14 per pore, at uneven angles, 55 % drawn on the lower wall. Each length is a share of the wall's own radius.
  - The cup's vertex colours give a pale calcite lining near the rim (`:29,36`).
  - Tested at `world.test.ts:272-278`.
- **Water.**
  - The source is the review's `#2a5f70` (`sneid.ts:29`).
  - The slot's water plane is 0.9 r wide (was 1.4 r) and `#2f5d74` (`:81`).
  - Measured: the pore water is deeper (V 0.69 → 0.53), and its share of the frame fell from 0.13 to 0.075. Its saturation as rendered is unchanged (0.95 → 0.93): N3.
  - The slot reads as a dark-blue channel, no longer a pale-blue bar.
- **The hero face.**
  - It is warm grey `#5c5955` with two tonal masses and 90 soft pits (`paint.ts:129-139`). The deviation from the review's `#3e3f46` is justified: in my probe of the descent, the cool darks above render navy-violet.
  - At s_30's scale the masses don't show. The rock's luma standard deviation is 0.017 (r0: 0.037), and one pit reads as a dirt smudge: N2.
- **M3.** `CLIP.sneid` far is 6000 m (`world.ts:37`), tested at `world.test.ts:280-284`. My level probe of the cut (`rr61c/seq/sky_450.jpg`) draws the sky dome and the clouds, not the clear colour.

**O4 (the heath reads as a lawn): ADDRESSED. The hummocks' close read is Minor N1.**
- **Moss.** `heidi.ts:27` `MOSS` holds `#a4b09a`, `#869678`, `#5e6a54` and `#7a866c`, plus the caps and the macro (`paint.ts` `heathMacro3`). Tested at `world.test.ts:288-296`. My measurement (median HSV of the greenish pixels in the lower 60 %):

  | still | before | after |
  |---|---|---|
  | s_10 | hue 73 / sat 0.46 | **hue 83 / sat 0.30** |
  | s_150 | hue 73 / sat 0.50 | **hue 83 / sat 0.31** |
  | s_90 | hue 71 / sat 0.40 | hue 82 / sat 0.26 |
  | s_170 | hue 71 / sat 0.41 | hue 81 / sat 0.27 |

  - Both wide stills are within the review's target (hue 80–88, sat 0.30–0.36) and in Geysir's grass range.
  - **The `haze.py` mud rise is a metric artefact.** My brown/ochre share (hue 15–55°, sat > 0.2) is unchanged: s_10 0.003 → 0.002, s_150 0.030 → 0.037.
  - By eye, s_10 and s_150 read as grey-green sage moss, not brown mud.
- **Hummocks.** `geo.ts:151-170` places them (pure; 22 per anchor, 7–45 m out, off pads, tracks and domes) and `heidi.ts:103-113` builds them; tested at `world.test.ts:298-310`. They read as mossy mounds in mid shot (s_90, s_110, s_170, s_190). The nearest one, in s_150, reads as a mushroom or helmet (N1).

### New Breakage in the Fix Diff

**Critical / Important: none.**

**Minor:**
- **N1 (world; fold into 6.2's first world step, before row 28 renders). The hummocks read as mushrooms or helmets at close range.** Where: `heidi.ts:106-111`; crop `rr61c/s150_hum.png`.
  - The cap is a smooth hemisphere, 1.06× the block's footprint, so it overhangs.
  - It renders paler than the ground (164,182,142 against 121,144,90), because its lit top lacks the near-map mottling.
  - The `lavaRock` block (`#57565c`) renders violet-navy (59,59,85), the same "cool dark goes violet" behaviour the implementer met on the cut.
  - Fix:
    - cap no wider than about 0.9× the block;
    - vnoise lumps on the cap's vertices;
    - the cap on the moss mid tone or the ground's near map;
    - a warm dark rock (about `#4a4744`).

    Or keep every hummock ≥ 20 m from the lens. The implementer flagged this as concern 4.
- **N2 (world; 6.2). The hero face renders flatter than before, and its pits read as smudges.** Where: `paint.ts:133-139`.
  - The two tonal masses (blur 40 px, about 10 m across) are larger than s_30's whole view, so they show as ±3 luma.
  - The 90 pits are smaller and fainter than the review's "≥ 10 px, blurred" vesicles. One shows in s_30 at about (140, 700) as a dirt smudge, and a couple more in the hero end key.
  - Fix: either drop the pits, or make a few of them small vesicles with dark cores and a lit lower lip; plus one tonal mass at the end key's scale (3–5 m, ±8–10 luma).
- **N3 (world; 6.2). The pore water's rendered saturation is unchanged (0.93).**
  - The look chain lifts chroma (as on the moss), so the source hex landed only darker.
  - Fix: measure it on the render the way the moss was. Try a greyer teal (about `#3b5a60`) and aim for a rendered sat of about 0.6, so the white crystals carry the pore.
- **N4 (nit). The hero rectangle straightens a stratum.** Its fill starts at `Y(62)` (`paint.ts:133`), inside the rusty scoria band (61–64.5 m). Across x ±15 m that band's lower edge becomes a straight blurred line, where elsewhere it is wavy. My mid-descent probe (`rr61c/cut_probe.png`, third panel) shows it. Start the fill at `Y(64.5)`, or give its top the band's wobble.
- **N5 (latent; the 6.2 steam). Two behaviours of the shared plume need care in 6.2.**
  - **Births at full opacity.** `fx-world.ts:150` fades puffs out only, so births are masked only while the plume's base sits behind the plant. The "never pops" test (`world.test.ts:220`) checks disappearance only.
  - **Lean and spread follow `cam.right`.** A lens that pans or yaws within a shot swings the plume (concern 1). Row 1's move toward the steep wellhead key does both.
  - Both can be handled chapter-locally, with no edit to shared code:
    - pass `plume` a context whose `cam.right` is a fixed wind-perpendicular vector (`{ ...c, cam: { ...c.cam, right: WIND_R } }`);
    - frame the plume's base behind the plant.

    A fade-in, if one is wanted, would be an opt-in in the shared code, proven with regress.
- **Nit.** `hh(p.i, 48)` seeds both `poreR`'s 4th-harmonic phase (`geo.ts:190`) and the crystal count in `XTALS` (`sneid.ts:21`). The two are correlated, which is harmless.

**Per-draw rule for the new materials:** none is hooked, and nothing writes a cached material outside a draw.
- The cut: `poreCup` (vertex colours), `boreWater2`, `calcite` (also used by the `props.ts` stone).
- The heath: `lavaRock` (boulders and hummocks), `rockMoss3`, `mossCushion2`, `snowCushion`.
- The steam: Fx cards, each with its own per-instance material (`cards.ts:80-98`); the pool keys include the canvas size, so big and small puffs never collide.
- `setSneid` writes only this World's `InstancedMesh` matrices.
- The guard passes on all 17 posed shots.

### World readiness (changed stills)

**Method.** All 10 changed stills viewed at full size against round 1's (`out/k6w/r0`). My re-renders of s_10, s_30 and s_150 from the export are `cmp`-identical to `out/k6w`. `still_check` exits 0. The seven kitchen stills are byte-identical to round 1's.

| still | row | r1 | now | score | 6.2 framing / steps |
|---|---|---|---|---|---|
| s_10 | 1 heidi | YES WITH 5 | **YES WITH** | 6 | Review 1's lower, nearer lens and cooler grey gas. If the move to the wellhead key pans, pass the plume a fixed wind `right` (N5). The steam reads as plumes, and the moss reads grey-green, not mud. |
| s_30 | 1 sneid | **NO** 4 | **YES WITH** | 5 | Review 1's descent: `S([1.5,-30,20])→S([1.5,-40,0])`, then `S([2.0,-78,10])→S([2.4,-79,0])`. Crystals 0 → 1 over the last 60 %, so they read as growing (still, a lower-wall row can read as teeth). Small steps N2 and N3 (N4 optional). No buttons, solid ink, sky drawn. |
| s_50 | 2 | YES WITH 6 | **YES WITH** | 6 | Review 1's framing; M4 (O5). The background steam is now plumes. |
| s_70 | 6 | YES WITH 5.5 | **YES WITH** | 5.5 | Review 1's two keys; M5 and M7 (O5). |
| s_90 | 7 | YES WITH 6 | **YES WITH** | 6.5 | Review 1's framing. The hummocks read as mossy mounds at this range. |
| s_110 | 8 | YES WITH 5.5 | **YES WITH** | 5.5 | Review 1's sky-only lens. I1 fixed. |
| s_130 | 9 | YES WITH 6.5 | **YES WITH** | 6.5 | Review 1's framing. |
| s_150 | 28 | YES WITH 5 | **YES WITH** | 5.5 | Review 1's framing, with N1 before the render (or the hummocks ≥ 20 m from the lens). The lawn read is fixed, and the plumes are behind. |
| s_170 | 30 | YES WITH 6 | **YES WITH** | 6 | Review 1's framing. |
| s_190 | 31 | YES WITH 5.5 | **YES WITH** | 5.5 | Review 1's framing. |

**Means.**
- **Changed stills:** ≈ 5.8, up from 5.5 for the same ten.
- **All 17:** ≈ **6.0**. The kitchen stills carry their review 1 verdicts and scores (s_210 YES 6.5; the other six YES WITH). Round 1 was 5.85.
- **No NO remains.**

### Out-of-Scope Observations

- **O5 is untouched, as scoped:** M4 (the plum cellar), M5 (the lamp), M7 (the tablet hands), M8 (the trestles) and the block box in rows 14, 18 and 25.
- **Cool darks render violet-navy across Kafli 06.** It affects the strata above the porous zone (`#46474f`, `#44464e`, `#4f5058`), `boreRock #2a2e36`, `cellarDark` (M4) and `lavaRock` (N1).
  - A single palette pass in 6.2 could warm them, the way the implementer warmed the hero face.
  - With it, the descent wouldn't shift from navy strata to a warm-grey porous zone.
- **The cut's slab plateau shows in any level view** (my sky probe). Review 1's condition, that the cut is seen only from close, steep keys, still stands.
- **A verdict mismatch on s_310.** The implementer's table marks s_310 YES; review 1 had it YES WITH. The still is unchanged, so review 1's verdict stands.
- **RED timing.** The RED logs are grep-filtered summaries, written 16–130 s before their GREEN runs. The diffs show they fail for the right reasons: 60 pops, `2000 < 4000`, and missing exports for the new pure functions.

Evidence is in `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/rr61c/`:
- `regress.log`, `popin.txt`, `still_check.txt`;
- `steam_seq.png`, `pair_146z.png`, `pair_195_196x.png`;
- `s30_crop.png`, `s30_rock.png`, `cut_probe.png`, `seq/sky_450.jpg`;
- `s150_hum.png`.

The export is `…/scratchpad/rr61/`. The hacked copy, with `SAMPLE` 400 and probe cameras on the cut shot, is `…/scratchpad/rr61h/`.

### Verdict

- **Fix round: all findings addressed, no new Critical/Important breakage.** O1–O4 are addressed, and regress is 11/11 on the export. Five Minors (N1–N5) and one nit are new; N1–N3 belong in 6.2's first world step.
- **World: READY FOR 6.2.** s_30 goes from NO to YES WITH, and every changed still is YES WITH named 6.2 framing. Do N1 before row 28 renders, and N2 and N3 before the cut renders.
