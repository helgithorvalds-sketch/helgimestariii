#!/usr/bin/env bash
# Test for tools/render_frozen.sh: a final render uses the committed sources only, however the working tree changes
# while it runs (Review Focus 3), so it refuses uncommitted sources, the render tools among them; a TERM to the PID in
# <outdir>/render.pid stops all of it at once; and a folder or a worktree is never shared by two renders (a frozen
# render holds <outdir>/.frozen.lock from before it writes render.pid to its end). Renders
# GlyphTest (60 frames, chunks of 30): once from this tree as a reference, then frozen while src/dev/GlyphTest.tsx is
# given a red background here as soon as the worktree exists, then frozen again and stopped.
# Without the render env's browser (REMOTION_BROWSER unset, not an executable file, or another build than the README
# Toolchain's) it refuses at once (Ruling 30).
# Run from natturufraedi/ with the render env (REMOTION_BROWSER, REMOTION_TMP), with src/ and the render tools
# committed: bash tests/test_render_frozen.sh. The files it edits are restored on exit.
set -euo pipefail
cd "$(dirname "$0")/.."

tmp=$(mktemp -d)
glyph=src/dev/GlyphTest.tsx
probes=(src/dev/render-frozen-probe.ts public/render-frozen-probe.txt)
cp -p "$glyph" "$tmp/GlyphTest.tsx.orig"
cp -p pipeline.json "$tmp/pipeline.json.orig"
tools=(tools/render_chunks.sh tools/tile_check.py)
for t in "${tools[@]}"; do cp -p "$t" "$tmp/$(basename "$t").orig"; done
bg=
sleeper=
cleanup() {
  [[ -z $bg ]] || kill -TERM "$bg" 2>/dev/null || true
  [[ -z $sleeper ]] || kill -TERM "$sleeper" 2>/dev/null || true
  cp -p "$tmp/GlyphTest.tsx.orig" "$glyph"
  cp -p "$tmp/pipeline.json.orig" pipeline.json
  for t in "${tools[@]}"; do cp -p "$tmp/$(basename "$t").orig" "$t"; done
  rm -f "${probes[@]}"
  rm -rf "$tmp"
  git worktree prune
}
trap cleanup EXIT
fail() { echo "FAIL: $*"; exit 1; }
decoded() { ffmpeg -v error -i "$1" -map 0:v:0 -f md5 -; }
# the render's own processes: render_frozen.sh in step 4 runs with this tag in its environment, which everything it
# starts inherits (the browser too, though it runs in a session of its own and may be re-parented), so a browser
# another render starts meanwhile (a reviewer's) is never counted as this one's
tag=render-frozen-test-$$-$RANDOM
tagged() {  # the live processes carrying the tag, $1 = a pattern their command line matches (default: any)
  local p
  for p in $(pgrep -f -- "${1:-.}" || true); do
    tr '\0' '\n' < "/proc/$p/environ" 2> /dev/null | grep -qx "RENDER_FROZEN_TEST_TAG=$tag" && echo "$p"
  done
  return 0
}

[ -z "$(git status --porcelain -- src public pipeline.json package-lock.json remotion.config.ts "${tools[@]}")" ] ||
  fail "commit src/, public/, the render config and the render tools first (render_frozen.sh refuses uncommitted sources)"
sha=$(git rev-parse HEAD)
wt=/tmp/render-GlyphTest-$sha
wt_glyph=$wt/$(git rev-parse --show-prefix)$glyph

echo "== 0. no browser from the render env (REMOTION_BROWSER missing, not executable, unset, another build): exit 2 with the reason,"
echo "     before it makes <outdir>, a worktree or a render (Ruling 30)"
browser=${REMOTION_BROWSER:?run this test with the render env (REMOTION_BROWSER)}
[[ -f $browser && -x $browser ]] || fail "REMOTION_BROWSER=$browser is not an executable file"
touch "$tmp/not-executable"
nobrowser() {  # $1: what REMOTION_BROWSER is
  local rc=0
  timeout 300 bash tools/render_frozen.sh GlyphTest "$tmp/nobrowser" 30 > "$tmp/log" 2>&1 || rc=$?
  cat "$tmp/log"
  [ "$rc" -eq 2 ] || fail "exit $rc with REMOTION_BROWSER $1, not 2"
  grep -q "REMOTION_BROWSER" "$tmp/log" || fail "no reason given with REMOTION_BROWSER $1"
  [ ! -e "$tmp/nobrowser" ] || fail "<outdir> was made with REMOTION_BROWSER $1"
  [ ! -e "$wt" ] || fail "a worktree was made with REMOTION_BROWSER $1"
}
(export REMOTION_BROWSER=$tmp/no-such-browser; nobrowser missing)
(export REMOTION_BROWSER=$tmp/not-executable; nobrowser "not executable")
(unset REMOTION_BROWSER; nobrowser unset)
# another browser build, executable: not the README Toolchain's build, so refused too (0.2b review, M5)
printf '#!/bin/sh\necho "Google Chrome for Testing 150.0.7000.1"\n' > "$tmp/other-build"; chmod +x "$tmp/other-build"
(export REMOTION_BROWSER=$tmp/other-build; nobrowser "another build"; grep -q "158.0.8127.36" "$tmp/log" || fail "the refusal does not name the build")

echo "== 1. uncommitted sources are refused with exit 2, before a worktree or a render: src/, public/, pipeline.json,"
echo "     and the render tools the worktree runs (tools/render_chunks.sh, tools/tile_check.py)"
refused() {  # $1: what was made dirty
  local rc=0
  bash tools/render_frozen.sh GlyphTest "$tmp/dirty" 30 > "$tmp/log" 2>&1 || rc=$?
  cat "$tmp/log"
  [ "$rc" -eq 2 ] || fail "exit $rc with $1, not 2"
  grep -q "uncommitted" "$tmp/log" || fail "no reason given for $1"
  [ ! -e "$wt" ] || fail "a worktree was made with $1"
  [ ! -e "$tmp/dirty/picture.mp4" ] || fail "something was rendered with $1"
}
echo "// render_frozen test probe" > "${probes[0]}"
refused "an untracked file in src/"
rm -f "${probes[0]}"
echo "render_frozen test probe" > "${probes[1]}"
refused "an untracked file in public/"
rm -f "${probes[1]}"
printf ' ' >> pipeline.json
refused "an edited pipeline.json"
cp -p "$tmp/pipeline.json.orig" pipeline.json
for t in "${tools[@]}"; do
  printf '\n# render_frozen test probe\n' >> "$t"
  refused "an edited $t"
  cp -p "$tmp/$(basename "$t").orig" "$t"
done
[ ! -e "$tmp/dirty/render.pid" ] || fail "a refused render wrote render.pid"

echo "== 2. the reference: GlyphTest rendered from this (clean) tree"
bash tools/render_chunks.sh GlyphTest "$tmp/ref" 30 > "$tmp/ref.log" 2>&1 || { cat "$tmp/ref.log"; fail "the reference render failed"; }
ref=$(decoded "$tmp/ref/picture.mp4")

echo "== 3. frozen, in the background, while GlyphTest.tsx is edited here once the worktree exists"
# a worktree registered at the same path but gone from disk (a cleared /tmp) must not block it
git worktree add --detach "$wt" "$sha" > /dev/null 2>&1
rm -rf "$wt"
bash tools/render_frozen.sh GlyphTest "$tmp/frozen" 30 > "$tmp/frozen.log" 2>&1 &
pid=$!
for _ in $(seq 1200); do [ -e "$wt_glyph" ] && break; sleep 0.1; done
[ -e "$wt_glyph" ] || { kill "$pid" 2>/dev/null || true; cat "$tmp/frozen.log"; fail "the worktree never appeared at $wt"; }
[ "$(cat "$tmp/frozen/render.pid" 2>/dev/null)" = "$pid" ] || fail "render.pid does not hold render_frozen.sh's PID $pid while it runs"
sed -i 's/#3a5a8c/#c0392b/' "$glyph"  # a red background: a render from this tree would show it in every frame
grep -q c0392b "$glyph" || fail "the edit did not apply"
rc=0
wait "$pid" || rc=$?
cp -p "$tmp/GlyphTest.tsx.orig" "$glyph"
cat "$tmp/frozen.log"
[ "$rc" -eq 0 ] || fail "render_frozen.sh exited $rc"
[ "$(decoded "$tmp/frozen/picture.mp4")" = "$ref" ] || fail "the frozen render is not the committed GlyphTest (it picked up the edit)"
[ "$(cat "$tmp/frozen/render.sha")" = "$sha" ] || fail "render.sha is not HEAD ($sha)"
[ ! -e "$wt" ] || fail "the worktree $wt is still there"
! git worktree list --porcelain | grep -qx "worktree $wt" || fail "the worktree is still registered"
[ ! -e "$tmp/frozen/render.pid" ] || fail "render.pid is left behind after the render"

echo "== 4. while a frozen render runs, a second render into its folder and a second one of its commit are refused,"
echo "     and render.pid stays its PID; kill \$(cat <outdir>/render.pid) (the README's stop) then stops all of it at once:"
echo "     no process, no worktree, no new chunk, no render.sha, no render.pid, the folder free"
out=$tmp/killed
mkdir -p "$out"
echo "0000000 (a render.sha left from an earlier run)" > "$out/render.sha"
RENDER_FROZEN_TEST_TAG=$tag bash tools/render_frozen.sh GlyphTest "$out" 30 > "$tmp/killed.log" 2>&1 &
bg=$!
for _ in $(seq 1200); do grep -q "render chunk-0" "$tmp/killed.log" && break; sleep 0.1; done
grep -q "render chunk-0" "$tmp/killed.log" || { cat "$tmp/killed.log"; fail "the render never started"; }
sleep 3  # chrome is up and capturing frames
# an unrelated browser-named process (a reviewer's render, say) starts while this one runs: it is not the render's,
# so it must not count as left behind
bash -c 'exec -a "/elsewhere/chrome-linux64/chrome --unrelated" sleep 300' &
sleeper=$!
ours=$(tagged 'chrome-linux64/chrome')
[ -n "$ours" ] || fail "no browser process of the render's was found while it runs (the check would be empty)"
[ ! -e "$out/render.sha" ] || fail "a stale render.sha was kept while a new render runs"
! flock -n "$out/.frozen.lock" true || fail ".frozen.lock is not held while the frozen render runs"
rc=0
timeout 60 bash tools/render_chunks.sh GlyphTest "$out" 30 > "$tmp/second.log" 2>&1 || rc=$?
cat "$tmp/second.log"
[ "$rc" -ne 0 ] && [ "$rc" -ne 124 ] || fail "a second render into the same folder was not refused (exit $rc)"
grep -q "another render" "$tmp/second.log" || fail "the second render's refusal gives no reason"
rc=0
timeout 60 bash tools/render_frozen.sh GlyphTest "$tmp/other" 30 > "$tmp/third.log" 2>&1 || rc=$?
cat "$tmp/third.log"
[ "$rc" -ne 0 ] && [ "$rc" -ne 124 ] || fail "a second frozen render of the same commit was not refused (exit $rc)"
[ -e "$wt_glyph" ] || fail "the second frozen render removed the running render's worktree"
[ ! -e "$tmp/other/render.pid" ] || fail "the refused frozen render wrote render.pid into its folder"
rc=0
timeout 60 bash tools/render_frozen.sh GlyphTest "$out" 30 > "$tmp/fourth.log" 2>&1 || rc=$?
cat "$tmp/fourth.log"
[ "$rc" -eq 2 ] || fail "a second frozen render into the same folder exited $rc, not 2"
[ "$(cat "$out/render.pid" 2>/dev/null)" = "$bg" ] || fail "render.pid is not the running render's PID $bg"
kill -0 "$bg" 2>/dev/null || { cat "$tmp/killed.log"; fail "the render ended before it could be stopped"; }
kill -TERM "$(cat "$out/render.pid")"
for _ in $(seq 100); do kill -0 "$bg" 2>/dev/null || break; sleep 0.1; done
kill -0 "$bg" 2>/dev/null && fail "render_frozen.sh is still running 10 s after TERM"
rc=0
wait "$bg" || rc=$?
bg=
cat "$tmp/killed.log"
[ "$rc" -eq 130 ] || fail "exit $rc after TERM, not 130"
! pgrep -af -- "$out" || fail "a render process for $out is still running"
left=$(tagged)
[ -z "$left" ] || fail "processes of the render left behind: $(ps -o pid=,args= -p "$(echo $left | tr ' ' ,)")"
kill -0 "$sleeper" 2> /dev/null || fail "the unrelated browser-named process was stopped too"
kill -TERM "$sleeper" 2> /dev/null || true
sleeper=
[ ! -e "$wt" ] || fail "the worktree $wt is still there after TERM"
! git worktree list --porcelain | grep -qx "worktree $wt" || fail "the worktree is still registered after TERM"
chunks=$(ls "$out")
sleep 5
[ "$(ls "$out")" = "$chunks" ] || fail "files appeared in $out after the TERM: $(ls "$out")"
[ ! -e "$out/render.sha" ] || fail "render.sha was written for a stopped render"
[ ! -e "$out/render.pid" ] || fail "render.pid is left behind after the stop"
flock -n "$out/.render.lock" true || fail "the folder is still locked after the render stopped"
flock -n "$out/.frozen.lock" true || fail ".frozen.lock is still held after the render stopped"

echo "== 5. a frozen render of another commit holds a folder (its .frozen.lock, its render.pid; its worktree lock is not"
echo "     this commit's): a second frozen render into it is refused at once, before it writes anything"
out=$tmp/held
mkdir -p "$out"
flock -o "$out/.frozen.lock" sleep 60 &  # -o: only flock holds the lock, so killing it frees the folder
holder=$!
echo "$holder" > "$out/render.pid"
sleep 0.5
rc=0
timeout 120 bash tools/render_frozen.sh GlyphTest "$out" 30 > "$tmp/held.log" 2>&1 || rc=$?
kill "$holder" 2> /dev/null || true
cat "$tmp/held.log"
[ "$rc" -eq 2 ] || fail "a frozen render into a folder another frozen render holds exited $rc, not 2"
grep -q "another frozen render" "$tmp/held.log" || fail "the refusal gives no reason"
[ "$(cat "$out/render.pid")" = "$holder" ] || fail "the refused render changed the first run's render.pid"
[ ! -e "$wt" ] || fail "the refused render made a worktree"
[ ! -e "$out/picture.mp4" ] && [ ! -e "$out/render.json" ] || fail "the refused render rendered into the held folder"

echo "PASS test_render_frozen"
