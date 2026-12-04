### Task 4.1: Kafli 04 world (Recipe W)
- **New sets:**
  - `bad`: Sóley's bathroom, the shower and steam;
  - `eldhus` → `src/shared/sets/eldhus.ts`: Kári's kitchen in Akureyri.
    - Includes the sink, a table, a window onto the town, and a door frame (with options for chapter 9's pencil
      marks).
    - Options: `{ marks: boolean, stove: boolean, table: "tomt" | "sodavatn" | "pankokur", people: … }`.
    - Chapters 6, 8 and 9 reuse it.
  - `laugar`: Þvottalaugar 1930, steam, laying the pipe;
  - `skoli`: Austurbæjarskóli 1930 and a hot radiator;
  - `baer`: Reykjavík 1930 aerial, roofs and chimneys, coal smoke; built from shared houses;
  - `brekka`: Sóley on a bike, with a helmet, down a long hill;
  - `virkjun`: the reservoir, the penstock, the underground machine hall.
- **Lights:** day, interior, and a warm-sepia 1930 grade (new preset).
- **Cast:** Sóley and Kári (`pained`, `grin`, `shock`, `laugh`) and 1930 workers.


---

## Recipe W (from the plan's "## Chapter recipe"), which this task follows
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


## Controller additions (ledger), which are part of this task

- **Shared base.** Build on what Kafli 02 and Kafli 03 now use. Read `src/kaflar/kafli03/` as the newest worked example:
  - ChapterFilm, applyLook and the light rig (`src/shared/look/rig.ts`);
  - `src/shared/camera.ts`, `src/shared/math.ts` (including `vnoise`), `src/shared/kit/terrain.ts` and `jokull.ts`;
  - `src/shared/kit/sandur.ts` and `houses.ts` (for the 1930 `baer`);
  - `src/shared/sets/herbergi.ts`;
  - cache keys `key("04", …)`;
  - register `Kafli04` in `registry.ts` and `Root.tsx`.
- **The `eldhus` set** is a SHARED set: `src/shared/sets/eldhus.ts`, with the plan's option object. Chapters 6, 8 and 9 reuse it. Chapter 9 needs the door frame with pencil marks and years.
- **Daylight pack (Task 0.3).** Opt every daylight scene in and follow the plan's "Daylight look rules" in its Global Constraints:
  - simplify with depth of field, not fog;
  - haze is the horizon colour, never white, and fills ≤ 10 % of the frame;
  - texture budget: broad tones with sparse accents, and ink rims only near the lens;
  - the subject fills ≥ 25–30 % of the frame height;
  - outdoor key at `sunAz` ±(100–130) and `sunEl` 22–32;
  - use `DAYLIGHT_FADE`, and call `tests/helpers/daylight.ts` from your world test.
- **Read the reviews of Kafli 02 and Kafli 03** to learn what fails review, so you get it right the first time. All are in `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/`:
  - `task-2.1-review-1.md`, `task-2.1-review-2.md`, `task-2.1-review-3.md`;
  - `task-3.1-review-1.md` (especially "Daylight pattern");
  - `task-0.3-review-1.md`.

  These are the recurring failures:
  - front light;
  - empty or pale skies;
  - busy outlined ground textures;
  - small subjects;
  - periodic noise lattices (use `vnoise`);
  - warm light on warm ground;
  - elements of the Skotlisti missing from the world.
- **The 1930 sepia grade** is a new opt-in preset and grade. Add it to the fingerprint test's finished set only after the chapter ships.
- **Interiors** (`bad`, `eldhus`, `skoli`, the machine hall in `virkjun`) get warm practical light, a window key, and shadows. The pilot's `stofa` and Kafli 03's `herbergi` show the bar.
- **Look references:** `natturufraedi/tests/fixtures/regress/Kafli01/*.jpg`, `tests/fixtures/regress/GeysirShort/*.jpg`, and `docs/natturufraedi/look-reference.webp`.
- **The script** is `natturufraedi/handrit/kafli-04.md` (trimmed and re-voiced in Task 0.2; take 4). Its Skotlisti is current.
- **Seven sets** make this the largest world so far. If a set appears in ≤ 2 shots, build it lean but readable. If the work outgrows one dispatch, report DONE_WITH_CONCERNS with the sets that remain, rather than rushing them.
- **Regress:** run `tools/regress.sh` on your final commit and keep its outputs.
