#!/usr/bin/env bash
# Pixel regression check for the finished films (review I2): for each line "<Comp> <frame>..." of tools/regress.txt,
# stills at scale 0.5 rendered through scripts/bridge-stills.mjs into out/regress/<Comp>/<frame>.jpg and compared byte
# for byte (cmp) with the committed references tests/fixtures/regress/<Comp>/<frame>.jpg. Renders are deterministic
# with this toolchain (the same tree gives the same bytes), so any difference is a change. Run it before every commit
# that touches src/shared/ or another chapter's folder (Global Constraints).
#
# Usage: tools/regress.sh                  exit 0 when every still is byte-identical, 1 naming each one that is not
#        tools/regress.sh --bless <Comp>   render <Comp>'s listed frames and make them its references (a newly
#                                          finished chapter, Recipe R; or a change the user has approved)
# Exit 2: bad arguments, no browser from the render env, a render that failed, or nothing to compare (no list, or no
# stills in it).
# Env: the render env (REMOTION_BROWSER, REMOTION_TMP; REMOTION_GL defaults to swangle). REMOTION_BROWSER must name an
# executable file of the README Toolchain's build (its --version), or it refuses before it renders or blesses anything
# (Ruling 30, 0.2b review M5: without it Remotion picks another browser and every still differs from its reference).
# REGRESS_LIST, REGRESS_REFS and REGRESS_OUT replace
# tools/regress.txt, tests/fixtures/regress and out/regress (the test's seams).
set -euo pipefail
cd "$(dirname "$0")/.."

list=${REGRESS_LIST:-tools/regress.txt}
refs=${REGRESS_REFS:-tests/fixtures/regress}
out=${REGRESS_OUT:-out/regress}
export REMOTION_GL=${REMOTION_GL:-swangle}
usage="usage: regress.sh [--bless <Comp>]"
bless=
case $# in
  0) ;;
  2) [[ $1 == --bless ]] || { echo "$usage" >&2; exit 2; }; bless=$2 ;;
  *) echo "$usage" >&2; exit 2 ;;
esac
browser=${REMOTION_BROWSER:-}
if [[ ! -f $browser || ! -x $browser ]]; then
  echo "regress: REMOTION_BROWSER (${browser:-unset}) is not an executable file. Set the render env first (README," \
    "Toolchain); without the browser the references were made with, every still would differ." >&2
  exit 2
fi
build="Chrome for Testing 158.0.8127.36"  # the README Toolchain's browser, Playwright's Chromium build 1243
if ! "$browser" --version 2> /dev/null | grep -qF "$build"; then
  echo "regress: REMOTION_BROWSER ($browser) is not $build (it says: $("$browser" --version 2> /dev/null | head -1))." \
    "Set the render env first (README, Toolchain); another build would differ from every reference." >&2
  exit 2
fi

[[ -f $list ]] || { echo "regress: no list $list" >&2; exit 2; }
mapfile -t lines < <(grep -v -e '^[[:space:]]*#' -e '^[[:space:]]*$' "$list")
if [[ -n $bless ]] && ! printf '%s\n' "${lines[@]}" | grep -q "^$bless[[:space:]]"; then
  echo "regress: $bless is not in $list" >&2
  exit 2
fi

changed=() total=0
for line in "${lines[@]}"; do
  read -ra words <<< "$line"
  comp=${words[0]} frames=("${words[@]:1}")
  [[ -z $bless || $comp == "$bless" ]] || continue
  rm -rf "${out:?}/$comp"
  mkdir -p "$out/$comp"
  if ! COMP=$comp node scripts/bridge-stills.mjs "$out/$comp/" "$(IFS=,; echo "${frames[*]}")" 0.5 \
      > "$out/$comp.log" 2>&1 < /dev/null; then
    tail -n 20 "$out/$comp.log" >&2
    echo "regress: rendering $comp failed" >&2
    exit 2
  fi
  if [[ -n $bless ]]; then
    rm -rf "${refs:?}/$comp"
    mkdir -p "$refs/$comp"
    for f in "${frames[@]}"; do cp "$out/$comp/$f.jpg" "$refs/$comp/$f.jpg"; done
    echo "blessed $comp ${frames[*]} -> $refs/$comp/"
    continue
  fi
  for f in "${frames[@]}"; do
    total=$((total + 1))
    still=$comp/$f.jpg
    if [[ ! -f $refs/$still ]]; then
      changed+=("$still")
      echo "CHANGED $still: no reference in $refs (bless it with --bless $comp)"
    elif ! cmp -s "$out/$still" "$refs/$still"; then
      changed+=("$still")
      echo "CHANGED $still: $(python3 tools/img_diff.py "$out/$still" "$refs/$still" 2>&1 | tail -n 1) against the reference"
    else
      echo "same $still"
    fi
  done
done

[[ -z $bless ]] || exit 0
if ((total == 0)); then
  echo "regress: no stills to compare in $list" >&2
  exit 2
fi
if ((${#changed[@]})); then
  echo "regress: ${#changed[@]} of $total stills changed: ${changed[*]} (renders in $out, references in $refs)"
  exit 1
fi
echo "regress: all $total stills byte-identical"
