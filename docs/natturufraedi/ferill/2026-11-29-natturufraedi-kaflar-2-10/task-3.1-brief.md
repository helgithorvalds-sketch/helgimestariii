### Task 3.1: Kafli 03 world (Recipe W)
- **New sets:**
  - `ok`: Mount Ok in August 2019, people, the stone with the plaque, and Ok as a glacier "before" (a dissolve
    between the two);
  - `skjoldur`: a close-up of the copper plaque;
  - `herbergi` → `src/shared/sets/herbergi.ts`: Sóley's room, with bed and duvet; Kári visiting.
    - Options: `{ season: "haust" | "vetur", city: "akureyri", lamp: boolean, radiator: boolean, torch: boolean }`.
    - Chapters 5 and 10 reuse it.
- **Lights:** golden-day for `ok`; interior evening for `herbergi`.
- **Cast:** Sóley and Kári (`pained`, `whistle`, `grin`), plus adults and children at the ceremony (shared cards).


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


## Controller additions (ledger) — part of this task

- **Shared base.** Build on it, as Kafli 02 did; read `src/kaflar/kafli02/` as the newest worked example on the shared base:
  - `ChapterFilm`, `applyLook` and the shared light rig, `shotSun`/`lightRig`/`aimSun`/`skyDome`/`cloudCard` (`src/shared/look/rig.ts`);
  - `src/shared/camera.ts`, `src/shared/math.ts`, `src/shared/kit/terrain.ts`, `src/shared/kit/jokull.ts` (Ok "before" as a small glacier) and `src/shared/kit/sandur.ts`;
  - cache keys `key("03", …)`;
  - register `Kafli03` in `src/kaflar/registry.ts` and `src/Root.tsx`.
- **`herbergi` set.** Build it as a SHARED set in `src/shared/sets/herbergi.ts`, with the option object in the plan. Chapters 5 and 10 reuse it, in winter, with a radiator and a torch.
- **Look lessons from Kafli 02's look rounds.** Read both reviews:
  - `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-2.1-review-1.md`
  - `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-2.1-review-2.md`
  Apply what they teach from the start:
  - the outdoor key at `sunAz` ±(100–130), `sunEl` 22–32, so surfaces toward the lens are lit and shade is an accent;
  - clouds placed on each shot's heading;
  - tight fog and haze for depth;
  - sky at most 25 % of the frame;
  - big subjects and no empty foregrounds;
  - ink on forms;
  - painted textures that don't tile visibly;
  - people and characters wherever the Skotlisti has them;
  - every scene reads at phone size as its Skotlisti row.
- **Look references (Ruling 3):** `natturufraedi/tests/fixtures/regress/Kafli01/*.jpg`, `tests/fixtures/regress/GeysirShort/*.jpg`, and `docs/natturufraedi/look-reference.webp`.
- **Script.** `natturufraedi/handrit/kafli-03.md`, trimmed in Task 0.2. Its Skotlisti is current, with 31 rows.
- **Regress.** Run `tools/regress.sh` on your final commit, and keep its outputs in `out/regress/` for the reviewer.
