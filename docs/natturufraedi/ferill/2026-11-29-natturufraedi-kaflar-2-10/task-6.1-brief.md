### Task 6.1: Kafli 06 world (Recipe W)
- **New sets:** `hellisheidi`: the plant on mossy lava, white steam clouds, pipes, the injection well and the
  monitoring well with a small crane, in 2012–13 and today.
- **Reused sets:** `eldhus` (a table with a soda-water bottle, a glass with ice, a box of blocks).
- **Cast:** scientists (`nervous`, `shock`, `grin`; shared cards), Sóley and Kári.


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

- **Gate (Ruling 20):** WORLD READINESS. Every scene must be YES or YES WITH named 6.2 framing; none may be NO.
- **Shared base:** build on what chapters 2–5 use. `src/kaflar/kafli04/` and `kafli05/` are the newest examples:
  - ChapterFilm, applyLook and rig;
  - `src/shared/camera.ts`, `math.ts` (`vnoise`) and `kit/terrain.ts` (`gradedPolarGround`);
  - `kit/houses.ts`;
  - the steam/smoke helpers moved in 9076727;
  - `key("06", …)`;
  - register `Kafli06` in `registry.ts` and `Root.tsx`.
- **Reuse `src/shared/sets/eldhus.ts`** (built in 4.1). Use its option object and `SPOTS`, and set the table to the soda bottle, the glass with ice cubes and the box of blocks. Add options rather than editing the set in place. Kafli 04's kitchen stills must stay cmp-identical: re-render 2–3 of them and compare.
- **New set `hellisheidi`.**
  - The geothermal plant on moss-covered lava, with white steam clouds and pipes.
  - The injection borehole, and the monitoring borehole with a small crane, in both 2012–13 and today's versions.
  - Use the daylight pack. Follow the plan's "Daylight look rules": simplify with DOF, haze as horizon colour, a texture budget, subjects at ≥ 25–30 % of the frame, outdoor key ±(100–130)/22–32.
  - Moss-covered lava is exactly the kind of busy ground the daylight reviews flagged. Keep it to broad soft tones with sparse accents, and use `vnoise`, not periodic noise.
- **Scientists** use the shared cards. Expressions: `nervous`, `shock`, `grin`.
- **Crossfade safety:** never write to page-wide cached materials per frame. Kafli 03 (`thermalMaps`) and Kafli 04 (`warmGlass`) both shipped that defect. Set per-draw state in onBeforeRender/onAfterRender, and add a two-World test for anything that changes per shot.
- **Read the reviews of chapters 2–5** to learn what fails, so this world passes the gate in round one. They are in `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/`:
  - `task-3.1-review-1.md`, especially "Daylight pattern";
  - `task-0.3-review-1.md`;
  - `task-4.1-review-1.md`;
  - `task-4.1-review-2.md`.
- **Look references:**
  - `natturufraedi/tests/fixtures/regress/Kafli01/*.jpg`;
  - `tests/fixtures/regress/GeysirShort/*.jpg`;
  - `docs/natturufraedi/look-reference.webp`.
- **Script:** `handrit/kafli-06.md` was trimmed and re-voiced in Task 0.2 (take 3); its Skotlisti is current.
- **Regress:** run `tools/regress.sh` on your final commit and keep its outputs. Also cmp a few Kafli 02–05 stills.
