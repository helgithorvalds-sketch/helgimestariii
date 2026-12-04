### Task 0.2b: Narration for 05, 07 and 09 under the ~100 s allowance (Ruling 29)

The user said to finish the series while their answer on 05/07 length was pending. The recorded default (Ruling 10, `natturufraedi/STADA.md` Q1 option A) is now the decision: **chapters 05, 07 and 09 may run to TOTAL ≤ 3000 frames (~100 s); every other chapter stays ≤ 2700.** 05 and 07 keep their whole content; 09 gets back what it lost to the 90 s cap.

Read first:
- `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-0.2-brief.md` and `task-0.2-report.md`: the voice recipe, what was trimmed for length and why, and how picks and pause splices work.
- The ledger `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/progress.md`, Rulings 10–12 and the Task 0.2 review lines (I1, I4, M3, M6, M8).
- `.claude/skills/natturufraedi-kafli/rodd.md` (the voice stage as it is run now) and `natturufraedi/README.md`.
- `natturufraedi/tools/voice.py`, `tools/handrit_check.py`, `pipeline.json`, `tests/test_voice.py`.

## Scope, in order

1. **A per-chapter TOTAL cap, not a global loosening.**
   - `pipeline.json` keeps `"maxTotal": 2700` and gains a per-chapter override, e.g. `"maxTotalBy": {"05": 3000, "07": 3000, "09": 3000}`.
   - Every consumer reads the chapter's cap: `voice.py` (pick refuses over cap), `handrit_check.py --strict` (its 90 s estimate becomes the chapter's cap in seconds, about 100 s, for these three only), `tests/test_voice.py` (the `(TAIL, MAX_TOTAL) == (18, 2700)` assertion and the per-chapter TOTAL test), and any TypeScript test helper that asserts `1800 ≤ TOTAL ≤ 2700` (grep `2700` under `tests/` and `src/`). Find every use; leave none hard-coded.
   - Tests first (RED): a chapter outside the override still fails at 2701; 05/07/09 pass up to 3000 and fail at 3001.
2. **05:** the script as take 1 recorded it is whole. If anything in `handrit/kafli-05.md` was trimmed only for length before take 1 (check `git log -p handrit/kafli-05.md` and the 0.2 report), restore it and record a new take; otherwise pick take 1. Pause at `sjái` (PAUSE_WORD), with the resulting silence 1.0 ± 0.05 s (insert = 1.0 − the natural silence). Write `voice.wav`, `voice.mp3`, `pick.json`, `src/kaflar/kafli05/words.json`.
3. **07:** restore the "Þannig að" connector(s) and anything else trimmed only for length (the 0.2 review's I4 says 07's goes back "at its re-take"; M8: make sure "dýrasvif" stays glossed). Record take 2 (or the next free number), check STT, and pick with the pause at `sig`, silence 1.0 ± 0.05 s.
4. **09:** restore "eins og pabbi Kára" (I1, the familiar comparison for "næstum tveir metrar") and its "Þannig að" connector (I4-09). Apply M6 ("pabbi hans") and M3 (the facts line), per the 0.2 review. Record the next take (09 has used 3 of 5), and pick with the pause silence 1.0 ± 0.05 s. Remove 09 from `HELD`, and move the silence assertion into its own test (the 0.2 re-review's minor).
5. Keep the three script sections in step (Handrit, Skotlisti, Raddtexti), and keep the Icelandic natural: spoken, "þú", numbers as words, no abbreviations. `handrit_check.py --strict` passes for all ten scripts.

6. **Ruling 30, a render-env guard in `tools/regress.sh`.** A run with `REMOTION_BROWSER` unset made every reference look changed (PSNR 39–47), because Remotion then picks another browser. Make `regress.sh` exit 2 with a clear message when `REMOTION_BROWSER` is unset or not an executable file. Do the same in `tools/render_frozen.sh` if it doesn't check already. Test it RED first, using the script's seams (`REGRESS_LIST`, `REGRESS_REFS`, `REGRESS_OUT`) and the existing regress test file. It must not change a correct run.

## Budget and checks
- Log `character_count` before and after each paid call (`GET https://api.elevenlabs.io/v1/user/subscription`, header `xi-api-key: proxy-injected`). About 530 credits per take; at most 5 takes per chapter (05: 1 used, 07: 1, 09: 3). Before this task: 6,331 / 80,605 used.
- STT ≥ 95 % per pick. List every word ElevenLabs' STT doubts, with its time, for the by-ear check.
- `pytest` all green with no xfail left for 09; `npx vitest run` and both `tsc` runs unaffected.

## Rules
- `git add` your own paths only; leave `.claude/`, `docs/` and `natturufraedi/STADA.md` alone. Write no model names in any file or commit. A read-only reviewer may be working from an export.
- Commit in Icelandic with the attribution trailer, e.g. `Rödd: kaflar 05, 07 og 09, allt að 100 s (úrskurður 29)`; push to `claude/amazing-gauss-pxcxzh` only.

## Report
`.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-0.2b-report.md`: per chapter the take, STT %, TOTAL, pause word and measured silence, the restored lines (old → new text), the by-ear list, credits before/after; then every file changed and the test counts.
