#!/usr/bin/env bash
# Test for tools/render_frozen.sh: a final render uses the committed sources only, however the working tree changes
# while it runs (Review Focus 3). Renders GlyphTest (60 frames, chunks of 30) twice: once from this tree as a
# reference, then frozen, while src/dev/GlyphTest.tsx is given a red background here as soon as the worktree exists.
# Run from natturufraedi/ with the render env (REMOTION_BROWSER, REMOTION_TMP), with src/ committed: bash
# tests/test_render_frozen.sh. GlyphTest.tsx is restored on exit.
set -euo pipefail
cd "$(dirname "$0")/.."

tmp=$(mktemp -d)
glyph=src/dev/GlyphTest.tsx
probe=src/dev/render-frozen-probe.ts
cp -p "$glyph" "$tmp/GlyphTest.tsx.orig"
trap 'cp -p "$tmp/GlyphTest.tsx.orig" "$glyph"; rm -f "$probe"; rm -rf "$tmp"' EXIT
fail() { echo "FAIL: $*"; exit 1; }
decoded() { ffmpeg -v error -i "$1" -map 0:v:0 -f md5 -; }

[ -z "$(git status --porcelain -- src)" ] || fail "src/ has uncommitted changes: commit them first (render_frozen.sh refuses a dirty src/)"
sha=$(git rev-parse HEAD)
wt=/tmp/render-GlyphTest-$sha
wt_glyph=$wt/$(git rev-parse --show-prefix)$glyph

echo "== 1. a dirty src/ (here an untracked file) is refused with exit 2, before a worktree or a render"
echo "// render_frozen test probe" > "$probe"
rc=0
bash tools/render_frozen.sh GlyphTest "$tmp/dirty" 30 > "$tmp/log" 2>&1 || rc=$?
rm -f "$probe"
cat "$tmp/log"
[ "$rc" -eq 2 ] || fail "exit $rc on a dirty src/, not 2"
grep -q "uncommitted" "$tmp/log" || fail "no reason given"
[ ! -e "$wt" ] || fail "a worktree was made"
[ ! -e "$tmp/dirty/picture.mp4" ] || fail "something was rendered"

echo "== 2. the reference: GlyphTest rendered from this (clean) tree"
bash tools/render_chunks.sh GlyphTest "$tmp/ref" 30 > "$tmp/ref.log" 2>&1 || { cat "$tmp/ref.log"; fail "the reference render failed"; }
ref=$(decoded "$tmp/ref/picture.mp4")

echo "== 3. frozen, in the background, while GlyphTest.tsx is edited here once the worktree exists"
bash tools/render_frozen.sh GlyphTest "$tmp/frozen" 30 > "$tmp/frozen.log" 2>&1 &
pid=$!
for _ in $(seq 1200); do [ -e "$wt_glyph" ] && break; sleep 0.1; done
[ -e "$wt_glyph" ] || { kill "$pid" 2>/dev/null; cat "$tmp/frozen.log"; fail "the worktree never appeared at $wt"; }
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

echo "PASS test_render_frozen"
