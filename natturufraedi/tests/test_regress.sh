#!/usr/bin/env bash
# Test for tools/regress.sh on GlyphTest (two stills, through its REGRESS_* seams, so tools/regress.txt and the
# committed references are not touched): blessed references and an unchanged tree give exit 0; a changed reference
# gives exit 1 and names that still only; --bless of a composition not in the list is refused; a list with
# nothing to compare (empty, or not there) is a failure, never "all 0 stills byte-identical"; and without the render
# env's browser (REMOTION_BROWSER unset, not an executable file, or another build than the README Toolchain's) it
# refuses before it renders or blesses anything
# (Ruling 30: Remotion would pick another browser, and every still would differ).
# Run from natturufraedi/ with the render env (REMOTION_BROWSER, REMOTION_TMP): bash tests/test_regress.sh
set -euo pipefail
cd "$(dirname "$0")/.."

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fail() { echo "FAIL: $*"; exit 1; }
export REGRESS_LIST=$tmp/regress.txt REGRESS_REFS=$tmp/refs REGRESS_OUT=$tmp/out
printf '# test list\n\nGlyphTest 0 45\n' > "$REGRESS_LIST"
has() { grep -q -- "$1" "$tmp/log" || fail "expected '$1' in the output"; }
hasnt() { ! grep -q -- "$1" "$tmp/log" || fail "did not expect '$1' in the output"; }
code() { local rc=0; bash tools/regress.sh "$@" > "$tmp/log" 2>&1 || rc=$?; cat "$tmp/log" >&2; echo "$rc"; }

echo "== 0. no browser from the render env (REMOTION_BROWSER unset, empty, missing, not executable, a directory, or"
echo "     another build than the README Toolchain's):"
echo "     exit 2 with the reason, before anything is rendered or blessed"
browser=${REMOTION_BROWSER:?run this test with the render env (REMOTION_BROWSER)}
[[ -f $browser && -x $browser ]] || fail "REMOTION_BROWSER=$browser is not an executable file"
touch "$tmp/not-executable"
refused() {  # $1: what REMOTION_BROWSER is; the rest: regress.sh's arguments
  local what=$1; shift
  [ "$(code "$@")" -eq 2 ] || fail "exit is not 2 with REMOTION_BROWSER $what"
  has "REMOTION_BROWSER"
  [ ! -e "$REGRESS_OUT" ] || fail "something was rendered with REMOTION_BROWSER $what"
  [ ! -e "$REGRESS_REFS" ] || fail "references were written with REMOTION_BROWSER $what"
}
(unset REMOTION_BROWSER; refused unset; refused unset --bless GlyphTest)
(export REMOTION_BROWSER=; refused empty)
(export REMOTION_BROWSER=$tmp/no-such-browser; refused "missing"; refused "missing" --bless GlyphTest)
(export REMOTION_BROWSER=$tmp/not-executable; refused "not executable")
(export REMOTION_BROWSER=$tmp; refused "a directory")
# another browser build, executable: not the README Toolchain's build, so refused too (0.2b review, M5)
printf '#!/bin/sh\necho "Google Chrome for Testing 150.0.7000.1"\n' > "$tmp/other-build"; chmod +x "$tmp/other-build"
(export REMOTION_BROWSER=$tmp/other-build; refused "another build"; refused "another build" --bless GlyphTest; has "158.0.8127.36")

echo "== 1. --bless GlyphTest makes the references"
[ "$(code --bless GlyphTest)" -eq 0 ] || fail "bless failed"
[ -f "$REGRESS_REFS/GlyphTest/0.jpg" ] && [ -f "$REGRESS_REFS/GlyphTest/45.jpg" ] || fail "no references written"

echo "== 2. the same tree: exit 0, every still byte-identical"
[ "$(code)" -eq 0 ] || fail "exit non-zero on an unchanged tree"
has "all 2 stills byte-identical"

echo "== 3. a changed reference: exit 1, and it is named (the other is not)"
python3 - "$REGRESS_REFS/GlyphTest/45.jpg" <<'PY'
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB")
im.putpixel((10, 10), (255, 0, 0))
im.save(sys.argv[1], quality=88)
PY
[ "$(code)" -eq 1 ] || fail "exit is not 1 with a changed reference"
has "CHANGED GlyphTest/45.jpg"
hasnt "CHANGED GlyphTest/0.jpg"
has "1 of 2 stills changed: GlyphTest/45.jpg"

echo "== 4. --bless of a composition that is not listed: exit 2"
[ "$(code --bless Nope)" -eq 2 ] || fail "bless of an unlisted composition did not exit 2"
has "not in"

echo "== 5. nothing to compare fails (exit 2): a list with no stills, a list that is not there"
printf '# only a comment\n\n' > "$tmp/empty.txt"
[ "$(export REGRESS_LIST=$tmp/empty.txt; code)" -eq 2 ] || fail "an empty list did not exit 2"
has "no stills"
[ "$(export REGRESS_LIST=$tmp/no-such-list.txt; code)" -eq 2 ] || fail "a missing list did not exit 2"
has "no-such-list.txt"

echo "PASS test_regress"
