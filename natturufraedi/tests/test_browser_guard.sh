#!/usr/bin/env bash
# Test for the render env's browser guard (Ruling 30; tools/browser_guard.sh): every tool that renders refuses, exit 2,
# naming REMOTION_BROWSER, before it bundles, renders or writes anything, when REMOTION_BROWSER is unset, empty, missing,
# not executable, a directory, or another build than the README Toolchain's: tools/render_chunks.sh and
# scripts/bridge-stills.mjs (the guard regress.sh and render_frozen.sh already had, now one shared helper), and
# tools/regress.sh and tools/render_frozen.sh through the same helper. With the render env's own browser the guard
# passes.
# Run from natturufraedi/ with the render env (REMOTION_BROWSER): bash tests/test_browser_guard.sh
set -euo pipefail
cd "$(dirname "$0")/.."

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fail() { echo "FAIL: $*"; exit 1; }
browser=${REMOTION_BROWSER:?run this test with the render env (REMOTION_BROWSER)}
[[ -f $browser && -x $browser ]] || fail "REMOTION_BROWSER=$browser is not an executable file"

touch "$tmp/not-executable"
printf '#!/bin/sh\necho "Google Chrome for Testing 150.0.7000.1"\n' > "$tmp/other-build"; chmod +x "$tmp/other-build"

# each tool, as it is run, with the place it would write to (nothing may appear there)
run() {  # $1: tool; its output goes to $tmp/log, its exit code is echoed
  local rc=0
  case $1 in
    render_chunks) bash tools/render_chunks.sh GlyphTest "$tmp/chunks" 30 > "$tmp/log" 2>&1 || rc=$? ;;
    bridge-stills) COMP=GlyphTest timeout 120 node scripts/bridge-stills.mjs "$tmp/still_" 0 0.5 > "$tmp/log" 2>&1 || rc=$? ;;
    regress) REGRESS_LIST=$tmp/list.txt REGRESS_REFS=$tmp/refs REGRESS_OUT=$tmp/regress bash tools/regress.sh > "$tmp/log" 2>&1 || rc=$? ;;
    render_frozen) bash tools/render_frozen.sh GlyphTest "$tmp/frozen" 30 > "$tmp/log" 2>&1 || rc=$? ;;
  esac
  echo "$rc"
}
printf 'GlyphTest 0\n' > "$tmp/list.txt"
nothing_written() {
  for p in "$tmp/chunks" "$tmp/still_0.jpg" "$tmp/regress" "$tmp/refs" "$tmp/frozen"; do [ ! -e "$p" ] || fail "$p was written ($*)"; done
}
refused() {  # $1: what REMOTION_BROWSER is
  for tool in render_chunks bridge-stills regress render_frozen; do
    rc=$(run "$tool")
    cat "$tmp/log"
    [ "$rc" -eq 2 ] || fail "$tool: exit $rc with REMOTION_BROWSER $1, not 2"
    grep -q "^$tool: REMOTION_BROWSER" "$tmp/log" || fail "$tool: no '$tool: REMOTION_BROWSER ...' reason with REMOTION_BROWSER $1"
    if [[ $1 == "another build" ]]; then grep -q "158.0.8127.36" "$tmp/log" || fail "$tool: the Toolchain's build is not named"; fi
    nothing_written "$tool, REMOTION_BROWSER $1"
  done
}

echo "== 1. every rendering tool refuses (exit 2, the reason) before it writes anything"
(unset REMOTION_BROWSER; refused unset)
(export REMOTION_BROWSER=; refused empty)
(export REMOTION_BROWSER=$tmp/no-such-browser; refused missing)
(export REMOTION_BROWSER=$tmp/not-executable; refused "not executable")
(export REMOTION_BROWSER=$tmp; refused "a directory")
(export REMOTION_BROWSER=$tmp/other-build; refused "another build")

echo "== 2. the render env's own browser passes the guard"
bash tools/browser_guard.sh test || fail "the guard refused the render env's browser $browser"
echo "PASS test_browser_guard"
