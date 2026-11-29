#!/usr/bin/env bash
# Test for tools/regress.sh on GlyphTest (two stills, through its REGRESS_* seams, so tools/regress.txt and the
# committed references are not touched): blessed references and an unchanged tree give exit 0; a changed reference
# gives exit 1 and names that still only; --bless of a composition not in the list is refused; and a list with
# nothing to compare (empty, or not there) is a failure, never "all 0 stills byte-identical".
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
