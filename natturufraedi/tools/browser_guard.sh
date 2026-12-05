#!/usr/bin/env bash
# The render env's browser check (Ruling 30, 0.2b review M5), shared by every tool that renders: tools/regress.sh,
# tools/render_frozen.sh, tools/render_chunks.sh and scripts/bridge-stills.mjs. Without REMOTION_BROWSER Remotion picks
# another browser, and every still, reference and chunk would differ from the ones made with the README Toolchain's.
#
# Usage: bash tools/browser_guard.sh <tool>     exit 0 when REMOTION_BROWSER names an executable file of the README
#                                               Toolchain's build (its --version); else exit 2, saying why as <tool>
set -euo pipefail
tool=${1:?usage: browser_guard.sh <tool>}
build="Chrome for Testing 158.0.8127.36"  # the README Toolchain's browser, Playwright's Chromium build 1243
browser=${REMOTION_BROWSER:-}
if [[ ! -f $browser || ! -x $browser ]]; then
  echo "$tool: REMOTION_BROWSER (${browser:-unset}) is not an executable file. Set the render env first (README," \
    "Toolchain): without the browser the references and stills were made with, every render would differ from them." >&2
  exit 2
fi
if ! "$browser" --version 2> /dev/null | grep -qF "$build"; then
  echo "$tool: REMOTION_BROWSER ($browser) is not $build (it says: $("$browser" --version 2> /dev/null | head -1))." \
    "Set the render env first (README, Toolchain): another build would differ from every reference and still." >&2
  exit 2
fi
