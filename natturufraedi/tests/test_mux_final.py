"""tools/mux_final.sh: the delivery mux (h264 CRF 22 yuv420p, AAC 192k, faststart) on a 1 s synthetic picture and mix,
and its size limit (a too-large result fails and leaves no file at the output path)."""
import json
import os
import struct
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOOL = str(ROOT / "tools" / "mux_final.sh")


def _inputs(tmp_path):
    pic, mix = tmp_path / "picture.mp4", tmp_path / "mix.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=1080x1920:rate=30", "-frames:v", "30",
                    "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuvj420p", str(pic)], check=True)  # full range, as Remotion
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=1",
                    "-ac", "2", str(mix)], check=True)
    return str(pic), str(mix)


def _top_boxes(path):
    out, f = [], open(path, "rb")
    while (h := f.read(8)) and len(h) == 8:
        size, kind = struct.unpack(">I4s", h)
        if size == 1:
            size = struct.unpack(">Q", f.read(8))[0]
            f.seek(size - 16, 1)
        else:
            f.seek(size - 8, 1)
        out.append(kind.decode())
    return out


def test_mux_makes_the_delivery_format(tmp_path):
    pic, mix = _inputs(tmp_path)
    out = tmp_path / "final.mp4"
    r = subprocess.run(["bash", TOOL, pic, mix, str(out)], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_entries",
                                       "stream=codec_type,codec_name,profile,pix_fmt,nb_read_frames,sample_rate,channels",
                                       "-of", "json", str(out)], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    assert (v["codec_name"], v["profile"], v["pix_fmt"], v["nb_read_frames"]) == ("h264", "High", "yuv420p", "30")
    assert (a["codec_name"], a["sample_rate"], a["channels"]) == ("aac", "48000", 2)
    boxes = _top_boxes(out)
    assert boxes.index("moov") < boxes.index("mdat")  # faststart
    assert not (tmp_path / "final.part.mp4").exists()


def test_a_result_at_or_over_the_limit_fails_and_leaves_no_file(tmp_path):
    pic, mix = _inputs(tmp_path)
    out = tmp_path / "final.mp4"
    r = subprocess.run(["bash", TOOL, pic, mix, str(out)], capture_output=True, text=True, env={**os.environ, "MUX_MAX_BYTES": "1000"})
    assert r.returncode != 0 and "limit" in r.stderr
    assert not out.exists() and not (tmp_path / "final.part.mp4").exists()
