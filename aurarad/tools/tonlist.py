#!/usr/bin/env python3
"""A chapter's music from ElevenLabs Music, its mood changes on the picture's own frames.

Usage: tonlist.py <NN> plan       print the request built from hljod/kafliNN/tonlist.json (no API call)
       tonlist.py <NN> generate   -> hljod/kafliNN/music-take-<k>.mp3 (costs quota; at most 2 takes a chapter)

tonlist.json: {"total": <frames>, "base": [styles every chunk shares], "negative": [...],
               "sections": [{"name": ..., "frame": <start frame>, "styles": [...]}, ...]}  (first frame 0)
"""
import json, pathlib, sys, time, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from elevenlabs import API, HEADERS, credits, credits_after, request  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
NEG = ["vocals", "singing", "choir", "humming", "whistling", "lyrics", "spoken word", "rap", "EDM drop", "dubstep",
       "distorted electric guitar", "heavy metal", "horror", "jump scare"]


def plan(spec):
    secs, total = spec["sections"], spec["total"]
    assert secs[0]["frame"] == 0, "first section must start at frame 0"
    edges = [s["frame"] for s in secs] + [total]
    chunks = []
    for s, a, b in zip(secs, edges, edges[1:]):
        ms = round((b - a) * 1000 / 30)
        assert 3000 <= ms <= 120000, f"{s['name']}: {ms} ms"
        chunks.append({"text": f"[{s['name']}]", "duration_ms": ms,
                       "positive_styles": ["instrumental"] + spec.get("base", []) + s.get("styles", []),
                       "negative_styles": NEG + spec.get("negative", []) + s.get("negative", []),
                       "context_adherence": s.get("adherence", "low")})
    body = {"model_id": spec.get("model_id", "music_v2_5"), "composition_plan": {"chunks": chunks}}
    if "seed" in spec:
        body["seed"] = spec["seed"]
    return body


def main(nn, cmd):
    folder = ROOT / f"hljod/kafli{nn}"
    spec = json.loads((folder / "tonlist.json").read_text(encoding="utf-8"))
    body = plan(spec)
    if cmd == "plan":
        print(json.dumps(body, ensure_ascii=False, indent=1)); return
    takes = spec.setdefault("takes", [])
    if len(takes) >= 2:
        raise SystemExit("at most 2 music takes a chapter")
    k = len(takes) + 1
    out = folder / f"music-take-{k}.mp3"
    before = credits(); print("character_count before:", before)
    takes.append({"take": k, "pending": True, "request": body})
    (folder / "tonlist.json").write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding="utf-8")
    req = urllib.request.Request(f"{API}/music?output_format=mp3_48000_192", data=json.dumps(body).encode(),
                                 headers={**HEADERS, "Content-Type": "application/json"})
    with request(req, 900) as r:
        out.write_bytes(r.read())
    after = credits_after(before, credits); print("character_count after:", after, "cost", after - before)
    takes[-1] = {"take": k, "file": str(out.relative_to(ROOT)), "credits_before": before, "credits_after": after, "request": body}
    (folder / "tonlist.json").write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding="utf-8")
    print(out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
