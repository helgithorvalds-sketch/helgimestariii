#!/usr/bin/env python3
"""Find frames that came out as a mosaic of one repeated tile (a sporadic Chrome capture fault seen on CPU-only renders).

The fault repeats one 780 x 380 tile (195 x 95 at the 270 x 480 the check works at), so a tiled frame equals itself
shifted down by the tile height AND shifted across by the tile width. The score is the larger of the two best mean
|frame - frame shifted| (down 60..140 px, across 150..240 px): near 0 for a tiled frame, well above it for a real one
(Kafli01 picture: its 235 tiled frames score <= 1.9, busy tiles highest; real frames score >= 6.6, the lowest being a
board just popping in). A near-uniform frame (a white flash, an empty board) repeats itself too and is not counted:
grey std < 3 (low-contrast lava frames, std ~5, are still checked). Nor is a smooth one (a dark night sky with stars,
K05/K10): it repeats itself almost as well at every downward shift, while a tiled frame repeats at one offset only,
so the best downward shift must also be a sharp minimum, under 1/SHARP of the median over all the shifts (Kafli01's
235 tiled frames: under 1/8; smooth skies: about 1/1.6).

Usage: tile_check.py <video.mp4> [first_frame=0]  -> prints "tiled <frame> <score>" per bad frame and a summary.
Frame numbers are offset by first_frame (for a chunk that starts mid-film).
Exit codes: 0 = no tiled frame, 1 = tiled frames found (and only that), 2 = the check itself failed (bad arguments,
numpy missing, ffmpeg could not decode the file ...), with "tile_check: error: ..." on stderr. Callers act on 1 only.
"""
import subprocess
import sys

try:
    import numpy as np
except Exception as e:  # numpy missing or broken must not read as "tiled" (exit 1)
    if __name__ == "__main__":
        print(f"tile_check: error: {e}", file=sys.stderr)
        sys.exit(2)
    raise

W, H = 270, 480
DOWN, ACROSS = range(60, 141), range(150, 241)
LIMIT = 4.0  # mean abs difference (0..255) below which a frame repeats itself: between tiled (<= 1.9) and real (>= 6.6)
FLAT = 3.0  # grey std (0..255) below which a frame is uniform, not tiled
SHARP = 4.0  # a tiled frame's best downward shift scores under 1/SHARP of the median over DOWN (smooth frames: ~1/1.6)


def tile_scores(video: str) -> np.ndarray:
    """Per frame, how far it is from repeating itself both down and across (grey, 270 x 480); inf for a flat frame
    and for a smooth one (no sharp minimum among the downward shifts)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo",
                          "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
    out = np.empty(len(frames))
    for i, f in enumerate(frames):
        if f.std() < FLAT:
            out[i] = np.inf
            continue
        curve = np.array([np.abs(f[s:] - f[:-s]).mean() for s in DOWN])
        down = float(curve.min())
        if down >= LIMIT:
            out[i] = down
        elif down * SHARP >= float(np.median(curve)):
            out[i] = np.inf  # smooth: about as close at every shift, so no tile offset
        else:
            out[i] = max(down, min(float(np.abs(f[:, s:] - f[:, :-s]).mean()) for s in ACROSS))
    return out


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    first = int(argv[1]) if len(argv) > 1 else 0
    scores = tile_scores(argv[0])
    if not len(scores):
        raise ValueError(f"no frames decoded from {argv[0]}")
    bad = [i for i, v in enumerate(scores) if v < LIMIT]
    for i in bad:
        print(f"tiled {first + i} {scores[i]:.2f}")
    real = [v for v in scores if LIMIT <= v < np.inf]
    print(f"{len(scores)} frames, {len(bad)} tiled; lowest real-frame score {min(real, default=float('nan')):.2f}")
    return 1 if bad else 0


if __name__ == "__main__":
    try:
        code = main(sys.argv[1:])
    except Exception as e:  # every failure of the check exits 2, never 1 ("tiled")
        detail = (e.stderr or b"").decode(errors="replace").strip() if isinstance(e, subprocess.CalledProcessError) else ""
        print(f"tile_check: error: {e}" + (f": {detail}" if detail else ""), file=sys.stderr)
        code = 2
    sys.exit(code)
