"""tools/tile_check.py: a frame that is one tile repeated is caught; real, flat and low-contrast frames are not."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import tile_check  # noqa: E402


def _video(tmp_path, frames, lossless=True):
    """Write grey frames (1920 x 1080, uint8) as an h264 mp4: lossless, or with libx264's default settings."""
    out = tmp_path / "v.mp4"
    quality = ["-qp", "0"] if lossless else []
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", "1080x1920", "-r", "30",
                          "-i", "-", "-c:v", "libx264", *quality, "-pix_fmt", "yuv420p", str(out)], stdin=subprocess.PIPE)
    for f in frames:
        p.stdin.write(f.astype(np.uint8).tobytes())
    p.stdin.close()
    assert p.wait() == 0
    return str(out)


def test_tiled_frames_are_caught_and_others_are_not(tmp_path):
    rng = np.random.default_rng(1)
    y, x = np.mgrid[0:1920, 0:1080]
    real = (128 + 60 * np.sin(x / 90.0) * np.cos(y / 140.0) + rng.normal(0, 8, (1920, 1080))).clip(0, 255)  # a busy picture
    tile = real[600:980, 100:880]  # a 780 x 380 tile, as the capture fault repeats
    tiled = np.tile(tile, (6, 2))[:1920, :1080]
    flat = np.full((1920, 1080), 250.0)  # a white flash
    lowc = np.full((1920, 1080), 60.0)  # dark, low-contrast lava: crust plates a little lighter or darker, std ~5
    for _ in range(160):
        cx, cy, w, h = rng.integers(0, 1080), rng.integers(0, 1920), rng.integers(40, 200), rng.integers(30, 160)
        lowc[cy:cy + h, cx:cx + w] += rng.normal(0, 6)
    lowc_tiled = np.tile(lowc[600:980, 100:880], (6, 2))[:1920, :1080]
    across = np.broadcast_to(40 + 150 * (x / 1080.0) ** 2, (1920, 1080))  # varies only across: repeats down, not across
    s = tile_check.tile_scores(_video(tmp_path, [real, tiled, flat, lowc, lowc_tiled, across]))
    assert s[0] >= tile_check.LIMIT
    assert s[1] < tile_check.LIMIT
    assert s[2] >= tile_check.LIMIT  # uniform: skipped, not called tiled
    assert s[3] >= tile_check.LIMIT
    assert s[4] < tile_check.LIMIT  # a tiled low-contrast frame is still caught
    assert s[5] >= tile_check.LIMIT  # repeating in one direction only is not the fault


def _starry_sky(seed):
    """a smooth dark night sky (K05, K10): a gentle vertical gradient with sparse stars. It repeats itself almost as
    well at every shift (std ~5, mean |shifted difference| ~2 everywhere), but has no one tile offset."""
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:1920, 0:1080]
    sky = 12 + 12 * (y / 1919.0) + 0.0 * x
    for _ in range(150):
        cx, cy, r = rng.integers(2, 1078), rng.integers(2, 1500), rng.integers(1, 3)
        sky[cy - r:cy + r, cx - r:cx + r] = rng.integers(120, 256)
    return sky


@pytest.mark.parametrize("lossless", [True, False], ids=["lossless", "h264-default"])
def test_a_smooth_starry_sky_is_not_tiled_but_a_tiled_one_is(tmp_path, lossless):
    """also through libx264's default (lossy) settings, as a chunk is encoded: its noise must not blur the guard"""
    sky = _starry_sky(7)
    sky_tiled = np.tile(sky[600:980, 100:880], (6, 2))[:1920, :1080]
    s = tile_check.tile_scores(_video(tmp_path, [sky, sky_tiled], lossless))
    assert s[0] >= tile_check.LIMIT  # no sharp minimum at any offset: not the capture fault
    assert s[1] < tile_check.LIMIT  # the same sky as a mosaic of one tile still is


TOOL = str(Path(__file__).resolve().parents[1] / "tools" / "tile_check.py")


def _run(*args, env=None):
    return subprocess.run([sys.executable, TOOL, *args], capture_output=True, text=True, env=env)


def test_exit_1_means_tiled_frames_and_nothing_else(tmp_path):
    rng = np.random.default_rng(2)
    real = rng.integers(0, 255, (1920, 1080)).astype(np.float64)
    clean = _run(_video(tmp_path, [real, real]))
    assert clean.returncode == 0, clean.stderr
    tiled = _run(_video(tmp_path, [np.tile(real[600:980, 100:880], (6, 2))[:1920, :1080]]))
    assert tiled.returncode == 1 and "tiled 0" in tiled.stdout


def test_any_error_exits_2_with_a_message(tmp_path):
    bad = tmp_path / "not-a-video.mp4"
    bad.write_bytes(b"\x00 not an mp4")
    r = _run(str(bad))  # ffmpeg cannot decode it
    assert r.returncode == 2 and "tile_check: error" in r.stderr
    r = _run(str(bad), "not-a-number")  # bad first_frame
    assert r.returncode == 2 and "tile_check: error" in r.stderr
    fake = tmp_path / "fakemods"  # numpy missing: an import that fails
    fake.mkdir()
    (fake / "numpy.py").write_text("raise ImportError('No module named numpy (test)')\n")
    r = _run(str(bad), env={**__import__("os").environ, "PYTHONPATH": str(fake)})
    assert r.returncode == 2 and "tile_check: error" in r.stderr
    (fake / "numpy.py").write_text("raise RuntimeError('numpy is broken (test)')\n")  # any import failure, not only ImportError
    r = _run(str(bad), env={**__import__("os").environ, "PYTHONPATH": str(fake)})
    assert r.returncode == 2 and "tile_check: error" in r.stderr and "numpy is broken" in r.stderr
