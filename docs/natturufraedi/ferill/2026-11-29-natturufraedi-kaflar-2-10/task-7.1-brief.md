### Task 7.1: Kafli 07 world (Recipe W)
- **Reused sets:** the Heimaey world from `kaflar/kafli01/`, imported through an explicit export, today's version:
  - `nott` is the town today with street and harbour lights;
  - `stofa` is Amma's living room, with a cardboard box in a calm dark spot;
  - `idag` is the puffin colony on Heimaklettur's grass slope at dusk, plus Höfðavík beach by day.
  - `stofa` moves to `src/shared/sets/stofa.ts` (from `kafli01/build.ts:551-617`, `stofa.ts` and the STOFA
    constants).
  - Heimaey-today (island, town, harbour, green Eldfell) becomes importable through `kaflar/kafli01/heimaey.ts`
    rather than being copied.
  - The sea, wake and steam effects move to `shared/look/fx-world.ts` on this first reuse.
  - Kafli01's pixels must not change (`regress.sh`).
- **New sets:** `haf`: underwater off the islands, with a sunlit surface, phytoplankton, zooplankton, a sand-eel
  school, a diving puffin and a sand bottom.
  - Uses a new `"underwater"` light preset with caustics.
- **Cast:** Sóley and Kári (`nervous`, `whistle`, `pained`), Amma (`gomul`), and a puffin chick (pysja) card.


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


## Controller additions (ledger), part of this task

- **The gate (Ruling 20) is WORLD READINESS.** Every scene must be YES, or YES WITH named 7.2 framing; none may be NO.
- **This chapter reuses the approved pilot's Heimaey.** Kafli01 must stay BYTE-IDENTICAL, and `tools/regress.sh` covers 8 Kafli01 stills.
  - Moving `stofa` to `src/shared/sets/stofa.ts` (from `kafli01/build.ts:551-617`, `stofa.ts` and the STOFA constants) must be a pure move.
  - Making Heimaey-today importable through `kaflar/kafli01/heimaey.ts` must also be pure.
  - Prove both with regress after each move, before you build anything new on top. Today's Heimaey is a new set of options (street and harbour lights at night, the puffin slope, Höfðavík beach), never edits to the pilot's code paths.
  - The sea, wake and steam effects move to `shared/look/fx-world.ts` on this first reuse.
- **Shared base.** Build on what chapters 2–6 use; `src/kaflar/kafli05/` and `kafli06/` are the newest examples:
  - ChapterFilm, applyLook, rig, camera, `math.ts` (`vnoise`), `kit/terrain.ts` and `kit/houses.ts` (including the low-detail far house);
  - `key("07", …)`;
  - register `Kafli07`.
- **Per-draw safety (the new rule from the Kafli 05 review, I1).** three r170 sorts opaque draws by `material.id` and uploads a material's uniforms only when the material changes. A per-draw `onBeforeRender` write is defeated whenever an UNHOOKED mesh shares that material and draws first.
  - Every material you hook must have only hooked users. Give hooked meshes chapter-keyed materials of their own; never `.clone()`, because that drops twoTone's `onBeforeCompile`.
  - Call the shared guard `tests/helpers/perDraw.ts` on your posed World.
  - Also never write to page-wide cached materials outside a draw. Kafli 03, 04 and 05 all shipped variants of this.
- **The new `haf` set: underwater off the islands.** It has a sunlit surface, phytoplankton, zooplankton, a sand-eel school, a diving puffin and a sand bottom.
  - Use a new opt-in `"underwater"` light preset with caustics.
  - Simplify with depth and colour (the pilot's lesson): a deep blue gradient, light on the subjects, and no busy outlined texture.
- **Cast.** Sóley and Kári (`nervous`, `whistle`, `pained`), Amma (`gomul`), and the pysja (puffin chick) card. The pilot already has `drawAmma`.
- **Read the reviews of chapters 3–6** to learn what fails, so this world passes in round one. They are in `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/`:
  - `task-5.1-review-1.md` (especially I1);
  - `task-4.1-review-1.md` and `task-4.1-review-2.md`;
  - `task-3.1-review-1.md` ("Daylight pattern");
  - `task-0.3-review-1.md`.
- **Daylight shots** (Höfðavík beach by day, the puffin slope at dusk) opt into the daylight pack and follow the plan's "Daylight look rules".
- **Look references:**
  - `natturufraedi/tests/fixtures/regress/Kafli01/*.jpg` (this is the same island);
  - `tests/fixtures/regress/GeysirShort/*.jpg`;
  - `docs/natturufraedi/look-reference.webp`.
- **The script `handrit/kafli-07.md` is NOT final.** Chapter 07 is waiting on the user's length decision (Ruling 10). It may lose Kári's "Oj!" line, two story sentences and two glosses, or one slam. Build the world for the whole Skotlisti as it stands: a cut removes shots, not sets.
- **Regress.** Run `tools/regress.sh` on your final commit and keep its outputs. cmp a few Kafli 02–06 stills.
