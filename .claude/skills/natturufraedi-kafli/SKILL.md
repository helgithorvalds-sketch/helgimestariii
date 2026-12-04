---
name: natturufraedi-kafli
description: Use when working on the Icelandic náttúrufræði animated shorts in this repo (natturufraedi/), at any stage. That covers a new chapter (kafli) from a curriculum topic, its script (handrit), ElevenLabs narration (rödd), 3D world (heimur), timeline and boards (tímalína), music and mix (hljóð), final render, or delivery. It also covers checking where a chapter stands, and requests such as "búðu til myndband", "kláraðu kafla N", "sendu mér myndbandið", "farðu í hreyfimyndirnar" or "sýndu mér skjámyndir".
---

# Náttúrufræði chapter, from A to Ö

Vertical (1080×1920, 30 fps, 60–90 s) Icelandic science shorts for 7th grade: 2D inked characters in a 3D world,
word-by-word captions, explainer boards, music and SFX. Built with Remotion 4 and three.js. The approved pilot
`natturufraedi/final/kafli-01.mp4` is the bar for everything: look, pace, captions and boards.

**Core principle:** every chapter goes through the same stages, with the user deciding at fixed gates. The repo's
tools enforce the numbers. This skill gives you the order, the gates, the process, and the lessons the tools can't
enforce.

## 1. First, find where things stand (always)

1. Read `natturufraedi/STADA.md`. It is the committed status board: each chapter's stage, open questions to the user,
   and **standing decisions** that bind you. Those decisions are the user's earlier answers and the project's rulings.
2. Check it against the repo:
   - `git log --oneline -15` and `git status`;
   - `ls natturufraedi/final/`;
   - `ls natturufraedi/hljod/kafliNN/`: `voice.wav` means voiced, `music.json` means sound;
   - `src/kaflar/kafliNN/story.ts`: a "sampler" header means the world is done and the timeline is not.
   - The repo wins over STADA.md. Fix STADA.md when they disagree.
3. If this session has a live ledger in `.superpowers/sdd/<plan>/progress.md`, read its tail too. It is git-ignored,
   so it never survives into a fresh clone. Archived copies live in `docs/natturufraedi/ferill/`. Per-scene framing
   notes, which N.2 needs, are in the `task-N.1-review-*.md` files there.
4. **A dirty tree with work under `natturufraedi/src`:**
   - If one of YOUR subagents is still working (ListAgents, or no hand-back yet), wait for its hand-back. Never
     commit, stash or edit its files, and never start a second implementer.
   - If no live agent owns it (a fresh session never inherits an old session's subagents), it is unfinished work.
     Read `git diff`, run the chapter's tests, and record it in STADA.md. Then finish it as a task, or ask the user
     if it is unclear what it was for.
5. **If STADA.md is missing or stale,** rebuild it from the repo (step 2) and the archived ledger, and commit it
   before other work. Stage only that file (`git add natturufraedi/STADA.md`) when the tree holds other work.
   - The repo can't show the user gates. A committed `voice.wav` means a take was picked, not that the user
     listened. If neither STADA.md nor the archive records gate (b) or (c) for a chapter, ask the user before that
     chapter's next gated stage, and do the ungated work meanwhile.
   - If the `task-N.1-review-*.md` framing notes are lost, a fresh read-only reviewer re-derives them from the
     chapter's world stills before its timeline starts.

## 2. The stages

`NN` is the two-digit chapter (`03`); the composition is `KafliNN`. Commands run from `natturufraedi/`.

| Stage | What | Output | User gate | Read |
|---|---|---|---|---|
| A. Efni | Topic → one core idea, a true Icelandic hook, the curriculum criterion | a row in the spec's chapter table | **Yes: topic** (new chapter only) | [handrit.md](handrit.md) |
| B. Handrit | Script: facts + sources, Handrit, Skotlisti, Raddtexti | `handrit/kafli-NN.md`, `handrit_check.py --strict` passes | **Yes: (b) script read** | [handrit.md](handrit.md) |
| C. Rödd | ElevenLabs takes, STT check, pick + pause splice | `hljod/kafliNN/voice.wav`, `src/kaflar/kafliNN/words.json` | **Yes: (c) listen** | [rodd.md](rodd.md) |
| D. Heimur (N.1) | Sets, cast, lights, sampler story | `src/kaflar/kafliNN/`, stills `out/kNNw/` | no (world-readiness review) | [heimur.md](heimur.md) |
| E. Tímalína (N.2) | Real timeline, cues, captions, boards, cameras | `story.ts`, `cues.ts`, `Overlays.tsx`, `boards/`, `out/kafliNN/shots.json` | no (≥ 7/10 per shot review); needs (c) | [timalina.md](timalina.md) |
| F. Hljóð (N.3) | Music generation + SFX mix | `hljod/kafliNN/music.json`, `public/audio/music/kafliNN.mp3`, `audio/kafliNN_mix.py` | no | [hljod-og-utgafa.md](hljod-og-utgafa.md) |
| G. Útgáfa (N.4) | Frozen render, mux, QA, bless, deliver | `final/kafli-NN.mp4` sent to the user | **(d) user watches it** (non-blocking) | [hljod-og-utgafa.md](hljod-og-utgafa.md) |

Stage D needs only the script, so it can run before (c). Stage E waits for that chapter's (c). The authoritative
recipe text is in `docs/superpowers/plans/2026-11-29-natturufraedi-kaflar-2-10.md` ("Global Constraints" and
"Chapter recipe": Recipes W, T, S and R). The commands are in `natturufraedi/README.md`. Where this skill and the
README disagree on a number, this skill is newer.

## 3. When to ask the user, and when not to

**Ask (stop and wait):**
- the topic and angle of a NEW chapter;
- (b) the script, before any paid voice take;
- (c) the narration, before that chapter's timeline;
- any content cut or length trade-off, such as a script over 90 s or dropping lines or facts;
- spending over the per-chapter caps (5 voice takes, 2 music generations), or any single call over 10,000 credits;
- before spending Higgsfield credits (not used by this pipeline).

**Do NOT ask.** These are standing approvals: the user said "gerðu öll hin myndböndin" and "keep going".
- Music generation within the cap.
- Commits, and pushes to the session's branch: every task ends with commit + push.
- Look and fix rounds, re-renders, and which shot to fix first.
- How to send the video: send the file, see §5.

When a user question is pending and the user says to continue, carry on with the work that doesn't depend on it, and
state the default you will take if no answer comes, as STADA.md records.

## 4. The process (how the work is run)

Run the stages as tasks with **superpowers:subagent-driven-development**. You are the controller.
- **One implementer at a time.** Reviewers are read-only and can run in parallel with it. Renders are background
  processes, not implementers.
- **Briefs and reviews.**
  - Write each task's brief: the plan's task text, its recipe, and "controller additions", which are the carried
    items, the lessons in [heimur.md](heimur.md), and the standing decisions.
  - After the hand-back, build a review package and dispatch a **fresh** reviewer.
  - A reviewer works on an export (`git archive <sha> natturufraedi | tar -x -C <scratch>`), never on the live tree.
- **Gates.**
  - **World (N.1):** every scene YES, or YES WITH a named N.2 framing; no NO. Do not chase ≥ 7 on throwaway sampler
    cameras.
  - **Timeline (N.2):** every real shot ≥ 7/10 against the pilot, in at most 3 look rounds. Leftover world items
    become the first steps of N.2.
- **Fix loop.** Resume the same implementer (SendMessage) with the scoped findings. Then run a scoped re-review.
- **The controller never commits while an implementer is running.** Its tests and renders read the tree.
- **Rate-limit stop** ("hit your limit"): the work is saved in the tree. When the limit resets, resume the same agent
  with SendMessage. Don't start over.
- **No subagent tool in this session:** run each task yourself with superpowers:executing-plans. Keep the same gates,
  and say in the report that the review was a self-review, which the next session with subagents re-runs fresh.
- **Mechanics.**
  - Dispatch with the Agent tool. Use the most capable model for implementers and reviewers, and a cheaper one for quick checks.
  - The superpowers SDD skill's `scripts/task-brief PLAN N` writes a brief, and `scripts/review-package PLAN BASE
    HEAD` writes the diff a reviewer reads.
  - Tell every implementer to `git add` its own paths only.
- **Record every decision.**
  - Log rulings and hand-backs in the ledger (`.superpowers/sdd/<plan>/progress.md`). It gets archived, so write
    no model names or personal details in it.
  - At the end of each task, copy that folder's `*.md` files (not the big `.diff` packages) to
    `docs/natturufraedi/ferill/<plan>/`.
  - Update `natturufraedi/STADA.md` when a stage finishes or the user answers a gate.
  - Commit them with the task, or right after it while no implementer runs.

## 5. Delivering to the user

- **"Send it when it's ready":** a chapter is ready when stage G is done and `final/kafli-NN.mp4` is committed.
  Until then, answer the status part at once (its stage, what is left, roughly how long), then keep working. Send
  the video the moment it lands.
- **Finished video:** commit `final/kafli-NN.mp4`, which is under 50 MB, and send the file itself with the
  session's file-send tool (SendUserFile). Do not just name a path, and don't email it.
  - If the session has no file-send tool, push the commit. Then tell the user the file is
    `natturufraedi/final/kafli-NN.mp4` on the branch, which they can download from GitHub. Don't stop to ask.
- **Screenshots or progress:** make a numbered contact sheet of the stills, one per shot in order, at about 432×768
  per tile, 10 per sheet. Send it with SendUserFile. Say it is unreviewed work in progress when it is.
- Talk to the user in Icelandic when they write in Icelandic: short, plain, and no internal task numbers or agent ids.

## 6. Hard rules

- **Never edit `geysir-short/`**, or the frozen Geysir files listed in the README.
- **No silent regressions.**
  - A change under `src/shared/`, or in another chapter's folder, must leave `tools/regress.sh` byte-identical
    (Kafli01, GeysirShort, every blessed chapter).
  - Shared changes are opt-in.
  - Move code to `src/shared/` on its first reuse. Never copy it.
- **Frozen looks.** Never edit the `evening` preset, `EVENING`, or the FINISHED fingerprints. A new look is a new
  opt-in preset.
- **Repo.**
  - No file over 50 MB.
  - Never commit `out/`, `node_modules/` or `public/audio/*-mix.wav`.
  - Commit messages are in Icelandic, like `Kafli NN: heimur, persónur og ljós`, and carry the session's
    attribution trailer.
  - No model names in commits or files.
  - Push only to the session's branch.
- **Budget (ElevenLabs).**
  - About 530 credits per voice take and about 1.1k per music generation.
  - At most 5 takes and 2 music generations per chapter.
  - Log `character_count` before and after each paid call.
  - The header is `xi-api-key: proxy-injected`; the proxy holds the key.
- **CPU rendering:**
  `REMOTION_GL=swangle REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REMOTION_TMP=/tmp/remotion-tmp`.
  Stills at scale 0.5 take about 7–15 s each. A full chapter render takes roughly 1–1.5 h.
- **Chapter 9 tone:** everyone fully clothed. No body shown except the height mark and a head in profile.

## 7. Common mistakes (each one has happened here)

| Mistake | Instead |
|---|---|
| Planning from the README alone | Read STADA.md (and the ledger) first. Gates and rulings live there. |
| Asking before every commit, push or music call | These are standing approvals (§3). Ask only at the listed gates. |
| Telling the user a file path | Send the file (§5). |
| Self-scoring and calling it reviewed | Dispatch a fresh reviewer. Self-scores run high. |
| A per-draw `onBeforeRender` write on a material an unhooked mesh also uses | Read "Per-draw safety" in [heimur.md](heimur.md). It shipped in four chapters. |
| Tuning a colour by its hex | Measure it on a render. Shade and grade shift hues to violet and saturate greens. |
| A new chapter's topic already covered | Check the spec's chapter table and `handrit/` first. Weather and climate is Kafli 03. |
| Chapter 11 or later | Record its parameters first ([handrit.md](handrit.md) §A). In `tests/test_voice.py`, extend `CHAPTERS = [... range(2, 11)]` and `PAUSE_WORD`, and keep `HELD` (voices held for a user answer) current. Register the chapter in `Root.tsx` and `registry.ts`, and add it to `regress.txt` at bless. |
