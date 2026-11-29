"""tools/music.py: the composition plan comes from music.json's anchored sections (each chunk is one section, its
length the frames to the next anchor), a plan that breaks the rules is refused before any paid call, and a 3rd
generation is refused, also when earlier calls failed after they may have been charged (each one is recorded as a
pending take before the call). Each take keeps the sections and frames it was made on. No test makes an API call:
credits() and compose() are replaced at the function boundary."""
import json
import pathlib
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(ROOT / "audio"))
import mixkit  # noqa: E402
import music  # noqa: E402

K1 = json.loads((ROOT / "hljod/kafli01/music.json").read_text())
K1_FRAMES = [s["frame"] for s in K1["takes"][1]["sections"]]  # take 2, the chosen one: 0, 165, 347, ..., 2674


@pytest.fixture(scope="module")
def k1_timing():
    import kafli01_mix
    meta = mixkit.ensure_shots(kafli01_mix.CH)
    return meta, json.loads(pathlib.Path(kafli01_mix.CH.words_path).read_text())


def k1_spec():
    """Kafli 1's music as a chapter writes music.json before generating (Recipe S): its section anchors, with take 2's
    styles; what every chunk shares (instrumental, the no-vocals list) said once at the top"""
    take2 = K1["takes"][1]["request"]
    chunks = take2["composition_plan"]["chunks"]
    shared_neg = chunks[0]["negative_styles"]
    sections = [{"name": c["text"].strip("[]"), "at": s["at"], "positive_styles": c["positive_styles"][1:],
                 "negative_styles": c["negative_styles"][len(shared_neg):], "context_adherence": c["context_adherence"]}
                for s, c in zip(K1["sections"], chunks)]
    sections.append({"name": "end", "at": K1["sections"][-1]["at"]})
    return {"model_id": take2["model_id"], "seed": take2["seed"], "positive_styles": ["instrumental"],
            "negative_styles": shared_neg, "sections": sections}


def test_the_plan_is_kafli_1s_take_2_request_rebuilt_from_its_anchors(k1_timing):
    meta, words = k1_timing
    body, frames = music.plan(k1_spec(), meta, words)
    assert body == K1["takes"][1]["request"]
    assert frames == K1_FRAMES == [0, 165, 347, 767, 1838, 2223, 2674]


def test_a_re_voice_moves_the_chunk_boundaries(k1_timing):
    """a take whose words come 1.0 s later: every boundary but the film's start moves 30 frames, so the first chunk
    is 1000 ms longer and the others keep their lengths"""
    meta, words = k1_timing
    m = json.loads(json.dumps(meta))
    for s in m["shots"] + m["cues"]:
        s["a"] += 30 if s["a"] else 0
        s["b"] += 30
    m["total"] += 30
    w = [dict(x, start=x["start"] + 1.0, end=x["end"] + 1.0) for x in words]
    body, frames = music.plan(k1_spec(), m, w)
    assert frames == [0] + [f + 30 for f in K1_FRAMES[1:]]
    was = [c["duration_ms"] for c in K1["takes"][1]["request"]["composition_plan"]["chunks"]]
    now = [c["duration_ms"] for c in body["composition_plan"]["chunks"]]
    assert now == [was[0] + 1000] + was[1:]


@pytest.mark.parametrize("break_it, says", [
    (lambda s: s["sections"][2].update(at="shot:2"), "after"),  # out of order
    (lambda s: s["sections"].__setitem__(-1, {"name": "end", "at": "shot:30"}), "TOTAL"),  # music shorter than the film
    (lambda s: s["sections"][0].update(at="shot:2"), "frame 0"),  # the music starts with the film
    (lambda s: s["sections"][1].update(at="shot:5"), "3000"),  # a 28-frame chunk, under the API's 3 s minimum
    (lambda s: s.update(positive_styles=[]), "instrumental"),
    (lambda s: s.update(negative_styles=s["negative_styles"][1:]), "vocals"),
    (lambda s: s["sections"][3].update(at="cue:no-such-cue"), "cue:no-such-cue"),
], ids=["order", "end", "start", "short", "instrumental", "vocals", "anchor"])
def test_a_plan_that_breaks_the_rules_is_refused_by_name(k1_timing, break_it, says):
    meta, words = k1_timing
    spec = k1_spec()
    break_it(spec)
    with pytest.raises((SystemExit, KeyError)) as e:
        music.plan(spec, meta, words)
    assert says in str(e.value)


def _no_paid_call(*a, **k):
    raise AssertionError("an API call was made")


def test_a_third_generation_is_refused_before_any_call(tmp_path, monkeypatch):
    folder = tmp_path / "hljod/kafli01"
    folder.mkdir(parents=True)
    (folder / "music.json").write_text(json.dumps(K1))  # Kafli 1: two takes already
    monkeypatch.setattr(music, "credits", _no_paid_call)
    monkeypatch.setattr(music, "compose", _no_paid_call)
    with pytest.raises(SystemExit, match="3rd"):
        music.generate("01", root=str(tmp_path))
    assert json.loads((folder / "music.json").read_text()) == K1


def test_a_generation_is_paid_for_once_logged_and_recorded(tmp_path, monkeypatch, k1_timing, capsys):
    """with the API replaced: the take is saved, character_count is logged before and after (the counter lags, so
    it is read again until it moves), and the take, its cost and the sections and frames it was made on go into
    music.json; choosing it is left to a person ("chosen")"""
    import time
    folder = tmp_path / "hljod/kafli01"
    folder.mkdir(parents=True)
    spec = k1_spec()
    (folder / "music.json").write_text(json.dumps(spec))
    counts = iter([25218, 25218, 26332])
    calls = []
    monkeypatch.setattr(music, "credits", lambda: next(counts))
    monkeypatch.setattr(music, "compose", lambda body: calls.append(body) or ((ROOT / "public/audio/music/kafli01.mp3").read_bytes(), "song-1"))
    monkeypatch.setattr(music, "timing", lambda nn, root: k1_timing)
    monkeypatch.setattr(time, "sleep", lambda s: None)
    music.generate("01", root=str(tmp_path))
    rec = json.loads((folder / "music.json").read_text())
    take = rec["takes"][0]
    assert "pending" not in take and "chosen" not in rec
    assert rec["sections"] == spec["sections"]  # the plan itself is not changed
    assert len(calls) == 1 and calls[0] == take["request"] == K1["takes"][1]["request"]
    assert (folder / "music-take-1.mp3").read_bytes() == (ROOT / "public/audio/music/kafli01.mp3").read_bytes()
    assert (take["take"], take["file"], take["song_id"]) == (1, "hljod/kafli01/music-take-1.mp3", "song-1")
    assert (take["credits_before"], take["credits_after"], take["sha256"]) == (25218, 26332, K1["takes"][1]["sha256"])
    assert take["duration_seconds"] == pytest.approx(89.232, abs=0.01)
    assert take["sections"] == [{"name": s["name"], "at": s["at"], "frame": f} for s, f in zip(spec["sections"], K1_FRAMES)]
    out = capsys.readouterr().out
    assert "character_count before: 25218" in out and "character_count after: 26332 (cost 1114)" in out


def test_a_call_that_fails_after_it_may_have_been_charged_still_counts(tmp_path, monkeypatch, k1_timing):
    """the take is recorded as pending (its request and credits_before) before the call: a call that dies (a dropped
    connection, a kill) still counts toward the 2 takes, so a 3rd call is refused"""
    folder = tmp_path / "hljod/kafli01"
    folder.mkdir(parents=True)
    (folder / "music.json").write_text(json.dumps(k1_spec()))

    def dropped(body):
        rec = json.loads((folder / "music.json").read_text())
        assert rec["takes"][-1]["pending"] is True and rec["takes"][-1]["request"] == body  # recorded before the call
        raise ConnectionResetError("connection reset (test)")

    monkeypatch.setattr(music, "credits", lambda: 25218)
    monkeypatch.setattr(music, "compose", dropped)
    monkeypatch.setattr(music, "timing", lambda nn, root: k1_timing)
    for k in (1, 2):
        with pytest.raises(ConnectionResetError):
            music.generate("01", root=str(tmp_path))
        take = json.loads((folder / "music.json").read_text())["takes"][k - 1]
        assert (take["take"], take["pending"], take["credits_before"]) == (k, True, 25218)
        assert take["request"] == K1["takes"][1]["request"]
    monkeypatch.setattr(music, "credits", _no_paid_call)
    monkeypatch.setattr(music, "compose", _no_paid_call)
    with pytest.raises(SystemExit, match="3rd"):
        music.generate("01", root=str(tmp_path))
