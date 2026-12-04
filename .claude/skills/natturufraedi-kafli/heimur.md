# D. World (heimur): Recipe W, task N.1

Recipe W in `docs/superpowers/plans/2026-11-29-natturufraedi-kaflar-2-10.md` is the step list. It runs: tests first,
then sets, cast and lights, then stills and regress, then commit. This page holds what you need to make a world pass
review the first time.

## Shape of a chapter folder

`src/kaflar/kafliNN/`:
- `KafliNN.tsx` is a `ChapterFilm` wrapper (`src/shared/film.tsx`).
- `world.ts` is built lazily per set and lights through `applyLook`, passing its `scene`.
- `geo.ts` is a pure layout contract (no three.js) that tests can check.
- `cast.ts` holds the cards; the sets are split by place.
- `story.ts` is a sampler until N.2: one 20-frame shot per 3D Skotlisti scene.

Register the chapter in `src/Root.tsx` and `src/kaflar/registry.ts`. Cache keys are `key("NN", name)`, i.e. `kNN:`.
The test is `tests/kafliNN.world.test.ts`.

## Reuse before you build

- **Sets** (`src/shared/sets/`):
  - `herbergi` (Sóley's room; options: pane, outside, outsideLit);
  - `eldhus` (kitchen; marks as data, `seats(n)`, SPOTS);
  - `himinn` (sky; time `kvold` | `hadegi-vetur` | `jonott`, aurora, sunBehindHills);
  - `stofa` (Amma's living room; options: view `nott`, box).
- **Heimaey today:** import it through `src/kaflar/kafli01/heimaey.ts`. Never copy it.
- **Kit** (`src/shared/kit/`):
  - `terrain` (gradedPolarGround);
  - `sandur` (black sand);
  - `jokull` (glacier tongue, portal);
  - `houses` (bárujárnshús, plus a low-detail far house for aerials);
  - `boats`, `car`, `kassi`, `batch`.
- **Look** (`src/shared/look/`): `fx-world.ts` holds the sea glints, `seaPath`, whitecap, wake, `plume` and
  `inkPx`. `caustics.ts` is for underwater.
- **Light presets** (`lights.ts` / `grade.ts`): day, golden, night, eruption, overcast, cabin, evening (frozen),
  clearday, warmday, mist, salur, aurora, gotuljos, rokkur, underwater, fortid.
  - `DAYLIGHT` lists the daylight-pack ones.
  - A new look is a new opt-in preset with a test. Never edit an existing preset another chapter uses.
- **Move, don't copy.** A helper that a second chapter needs moves to `src/shared/` on that first reuse.
  - Make it a commit of its own (`…, hrein tilfærsla`).
  - Prove it pure with `tools/regress.sh` (byte-identical), plus `cmp` of a few stills from other chapters that use
    it.

## Per-draw safety (the bug that shipped in four chapters)

**The mechanism:** three r170 sorts opaque draws by `material.id` and uploads a material's uniforms only when the
material changes between draws. So a per-mesh `onBeforeRender` that writes a material uniform is silently skipped
when an UNHOOKED mesh with the same material draws first.

**The rules:**
- Every mesh that shares a hooked material must itself be hooked. Easier: give hooked meshes their own
  chapter-keyed material (`kNN:pumpCable`, not the shared `kNN:cableBlack`).
- Never `.clone()` a twoTone material. It drops `onBeforeCompile`. Make a fresh `twoTone(new MeshLambertMaterial(…))`.
- Never write a page-wide cached material (`kmat`, `kit:*`, `set:*`) outside a draw. A crossfade renders two Worlds
  in one page, and the first one created wins.
- A set built lazily must not mutate another set's objects (e.g. `castShadow` on a shared mesh). Set such state per
  shot in `update()`.
- A card's cache key must name every value the drawing uses. Quantize the value, then draw with the quantized
  value.

**The guard:** call `expectPerDrawSafe(W.root, …)` from `tests/helpers/perDraw.ts` on the posed World for EVERY
sampler shot (later, every real shot). Where shots crossfade, add a two-World test (see
`tests/kafli05.crossfade.test.ts`). The guard can't see points, lines, sprites or material-level hooks, so keep
those off hooked paths.

## The look (judged against the pilot)

**Daylight rules (from the plan's Global Constraints):**
- Outdoor shots opt into the daylight pack: a `DAYLIGHT` light, the scene passed to `applyLook`, fog far at the
  set's horizon, `withMacro(…, { fade })` grounds, and the `daylightDof(…)` lens.
- Simplify with DOF, not fog. Haze is the horizon colour, never white, ≤ 10 % of the frame.
- Ground is 2–3 broad tones plus sparse accents; macro α ≤ 0.15. Ink rims only on detail near the lens.
- **The subject takes ≥ 25–30 % of the frame height** in every non-aerial outdoor shot. A tiny subject is the most
  common review failure.
- The outdoor key is `sunAz` ±(100–130), `sunEl` 22–32, so faces turned to the lens are lit. Aerials over flat land
  use a low key (`sunEl` 14–18).

**Lessons measured on renders (always measure on a render, not on the hex):**
- **Shade goes violet.** Cool shades and the grade push greys and creams to lavender or navy. Check for violet and
  magenta shares; lift the shade toward neutral.
- **Greens go lime.** The pilot island's grass and new moss read as lawn at saturation 0.44–0.90. Target Geysir's
  grass at hue 81–96, saturation 0.21–0.34. Icelandic moss is grey-green.
- **Hot things read cold** unless they have an emissive or per-draw glow and a speed cue.
- **Dusk inside the daylight pack** lives in the sky and the grade, not in darkness. Darken a shot with the per-shot
  `ShotDef.dim`, never by editing the preset.
- **Water seen from the side** needs its faces to point up. A down-facing ribbon culls to nothing.
- **Cards:** keep hands, beaks and held objects outside the head's silhouette, because front arms draw behind the
  head. Keep the drawing inside the card's canvas, or it clips.
- **The frozen `evening` preset** turns white ceilings lavender in dim corners. Accept it, or frame it out. If it
  must change, use a new opt-in lamp preset (like `salur`).

## Stills, sheet, regress

```bash
export REMOTION_GL=swangle REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REMOTION_TMP=/tmp/remotion-tmp
COMP=KafliNN node scripts/bridge-stills.mjs out/kNNw/s_ 10,30,50,... 0.5   # middle of each 20-frame sampler shot
python3 scripts/sbs_sheet.py ...                                            # sheet with a pilot row at the bottom
python3 tools/still_check.py out/kNNw/*.jpg                                 # exit 0
tools/regress.sh                                                            # 11+ refs byte-identical
npx vitest run && npx tsc --noEmit && npx tsc --noEmit -p tests && python3 -m pytest -q
```

Commit `Kafli NN: heimur, persónur og ljós` and push.

## The world review

The reviewer marks each scene:
- **YES**;
- **YES WITH** a named N.2 framing, i.e. the camera fix the timeline task will make;
- **NO**: needs a world fix first.

The gate is no NO. Don't chase ≥ 7 on sampler cameras; the real ≥ 7 gate is in N.2. Small items left over after
the review become N.2's first steps. Record them in STADA.md.
