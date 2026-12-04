### Task 5.1: Kafli 05 world (Recipe W)
- **Reused sets:** `herbergi` (winter, frosty evening, a door with a metal handle, a light switch, a window to the
  sky).
- **New sets:** `himinn` → `src/shared/sets/himinn.ts`: Akureyri at night with snow-covered houses, Eyjafjörður and
  aurora.
  - Options: `{ time: "kvold" | "hadegi-vetur" | "jonott", aurora: boolean, sunBehindHills: boolean }`.
  - Chapter 10 reuses it.
- **Lights:** a new `"aurora"` preset (spec §7.5 "aurora green"), plus interior evening.
- **Cast:** Sóley (`pained` at the static shock, then `whistle`, `shock`) and Kári.
- **Look note:** the spark on the door handle must read at phone size.


---

## Recipe W (from the plan's "## Chapter recipe") — this task follows it
### Recipe W: world, sets, cast, lights (task N.1)

**Files:**
- Create `src/kaflar/kafliNN/{KafliNN.tsx, world.ts, build.ts, cast.ts, story.ts}`, plus a `geo.ts` when the world
  has a layout contract.
  - `KafliNN.tsx` is a `ChapterFilm` wrapper; `world.ts` lights through `applyLook`.
  - Register the chapter in `src/kaflar/registry.ts`.
- Create reusable sets in `src/shared/sets/<set>.ts` as `build<Set>(opts): THREE.Group` with option objects
  (season, time of day, props), never edits for a later chapter.
- Modify `src/Root.tsx` to register `KafliNN`.
- New light presets go in `shared/look/lights.ts` and `grade.ts` (opt-in), with a test.
- Test: `tests/kafliNN.world.test.ts`.

**Interfaces:**
- Produces `World.update(id, f, cam, scene)` (the pilot's contract) and the chapter's scene ids from its Skotlisti.
- Until N.2, `story.ts` is a sampler: one 20-frame shot per 3D scene, with its light.

- [ ] **Step 1: Write the failing test.**
  - Sampler `SHOTS` are contiguous from 0 to `TOTAL`.
  - Every 3D scene id in the chapter's Skotlisti appears in `SHOTS`, and `is3D` is true for it.
  - Every new set builder is deterministic for a fixed seed.
- [ ] **Step 2: Run it.** Run `npx vitest run tests/kafliNN.world.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the sets, world, cast use and lights from the chapter's parameters. Follow the Skotlisti
  ("Á skjá" and "Persóna – tilfinning") of `handrit/kafli-NN.md`.
- [ ] **Step 4: Run the tests and the typecheck.** Run `npx vitest run && npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5: Render the stills and run the regression check.**
  - Render one still per scene at scale 0.5 into `out/kNNw/` and make a sheet with `scripts/sbs_sheet.py`.
  - Run `python3 tools/still_check.py out/kNNw/*.jpg`. Expected: exit 0.
  - Run `tools/regress.sh`. Expected: all byte-identical.
- [ ] **Step 6: Commit and push** ("Kafli NN: heimur, persónur og ljós"). The task reviewer scores the stills /10
  per scene.


## Controller additions (ledger) — part of this task

- **Gate (Ruling 20):** WORLD READINESS. Every scene must be YES or YES WITH named 5.2 framing, with no NO. Sampler stills are not held to ≥ 7.
- **Shared base.** Build on what chapters 2–4 use; `src/kaflar/kafli03/` and `kafli04/` are the newest examples. That means:
  - ChapterFilm, applyLook and rig;
  - `src/shared/camera.ts`, `math.ts` (`vnoise`) and `kit/terrain.ts` (`gradedPolarGround`);
  - `kit/houses.ts` (including the low-detail far house) and `kit/jokull.ts`;
  - `key("05", …)`;
  - registering `Kafli05` in `registry.ts` and `Root.tsx`.
- **Reuse `src/shared/sets/herbergi.ts`** for winter in Akureyri on a frosty evening. Add the metal door handle and the light switch, and set the window to look out on `himinn`. Add options instead of editing the set in place: Kafli 03's stills must stay cmp-identical, so re-render 3–4 and compare.
- **New shared set `src/shared/sets/himinn.ts`:** Akureyri at night, with snow-covered houses, Eyjafjörður and the northern lights.
  - Options: `{ time: "kvold" | "hadegi-vetur" | "jonott", aurora, sunBehindHills }`.
  - Chapter 10 reuses it at winter noon in blue twilight and on the bright June night, so build those options now, even if Kafli 05 only renders `kvold`.
- **Light.** Add a new `"aurora"` light preset (spec §7.5, "aurora green"), opt-in.
  - This is a NIGHT chapter, so lean on what made the pilot work: darkness simplifies the frame, and light lands on the subjects (aurora, windows, the spark).
  - Keep the night free of magenta: the pilot was criticised for it.
  - Don't let shade go violet. The same problem showed up in V1 in Kafli 03 and Kafli 04.
- **The static spark** on the door handle must read at phone size. Use HDR emissive with bloom.
- **Crossfade safety.** No per-frame writes onto page-wide cached materials. Kafli 03 (`thermalMaps`) and Kafli 04 (`warmGlass`) both shipped that defect. Set per-draw state in `onBeforeRender`/`onAfterRender`, and add a two-World test for anything you swap.
- **Read these Kafli 02–04 reviews** to learn what fails, so this world clears the gate in round one. All are in `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/`:
  - `task-2.1-review-*.md`
  - `task-3.1-review-1.md` (especially "Daylight pattern"), `task-3.1-review-2.md`, `task-3.1-review-3.md`
  - `task-0.3-review-1.md`
  - `task-4.1-review-1.md`

  Recurring failures:
  - front light;
  - empty or pale skies;
  - busy outlined ground;
  - small subjects;
  - periodic noise lattices;
  - warm-on-warm and violet shade;
  - hot or bright things reading cold or white;
  - Skotlisti elements missing;
  - writes to shared materials.
- **Look references:**
  - `natturufraedi/tests/fixtures/regress/Kafli01/*.jpg` (night/eruption, closest to this chapter);
  - `tests/fixtures/regress/GeysirShort/*.jpg`;
  - `docs/natturufraedi/look-reference.webp`.
- **The script, `handrit/kafli-05.md`, is NOT final.** Chapter 05 is waiting for the user's decision on its length (Ruling 10). It may lose Kári's sea-ice misconception exchange (rows 12–13) and the "SÓLIN SEST" board. Build the world for the whole Skotlisti as it stands; a cut would only remove shots, not sets.
- **Regress:** run `tools/regress.sh` on your final commit, keep its outputs, and also cmp a few Kafli 03 and Kafli 04 stills.
