#!/usr/bin/env python3
"""Find frames that came out as a mosaic of one repeated tile (a sporadic Chrome capture fault seen on CPU-only renders).

The fault repeats one 780 x 380 tile (195 x 95 at the 270 x 480 the check works at), so a tiled frame equals itself
shifted down by the tile height AND shifted across by the tile width. The score is the larger of the two best mean
|frame - frame shifted| (down 60..140 px, across 150..240 px): near 0 for a tiled frame, well above it for a real one
(Kafli01 picture: 235 tiled frames score <= 1.9, busy tiles highest; real frames >= 6.6, an empty board popping in). A near-uniform frame (a white flash, an empty board popping in) repeats itself
too and is not counted: grey std < 3 (low-contrast lava frames, std ~5, are still checked).

Usage: tile_check.py <video.mp4> [first_frame=0]  -> prints "tiled <frame> <score>" per bad frame and a summary;
exit 1 when any frame is tiled. Frame numbers are offset by first_frame (for a chunk that starts mid-film).
"""
import subprocess
import sys

import numpy as np

W, H = 270, 480
DOWN, ACROSS = range(60, 141), range(150, 241)
LIMIT = 4.0  # mean abs difference (0..255) below which a frame repeats itself: between tiled (<= 1.9) and real (>= 6.6)
FLAT = 3.0  # grey std (0..255) below which a frame is uniform, not tiled


def tile_scores(video: str) -> np.ndarray:
    """Per frame, how far it is from repeating itself both down and across (grey, 270 x 480); inf for a flat frame."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo",
                          "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
    out = np.empty(len(frames))
    for i, f in enumerate(frames):
        if f.std() < FLAT:
            out[i] = np.inf
            continue
        down = min(float(np.abs(f[s:] - f[:-s]).mean()) for s in DOWN)
        out[i] = down if down >= LIMIT else max(down, min(float(np.abs(f[:, s:] - f[:, :-s]).mean()) for s in ACROSS))
    return out


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    first = int(argv[1]) if len(argv) > 1 else 0
    scores = tile_scores(argv[0])
    bad = [i for i, v in enumerate(scores) if v < LIMIT]
    for i in bad:
        print(f"tiled {first + i} {scores[i]:.2f}")
    real = [v for v in scores if LIMIT <= v < np.inf]
    print(f"{len(scores)} frames, {len(bad)} tiled; lowest real-frame score {min(real, default=float('nan')):.2f}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
