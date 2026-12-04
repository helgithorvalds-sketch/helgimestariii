#!/usr/bin/env python3
"""A chapter's music from ElevenLabs Music (music_v2_5), planned on the picture's own boundaries.

Usage: music.py <nn> plan        print the request built from hljod/kafliNN/music.json (no API call)
       music.py <nn> generate    POST /v1/music with it -> hljod/kafliNN/music-take-<k>.mp3 (costs quota)

hljod/kafliNN/music.json, written by hand before the first take (Recipe S):
    {"model_id": "music_v2_5", "seed": <int>,
     "positive_styles": ["instrumental"], "negative_styles": ["vocals", "singing", ...],   (start every chunk's)
     "sections": [{"name": "Intro: ...", "at": "shot:1", "positive_styles": [...], "negative_styles": [...],
                   "context_adherence": "low"}, ..., {"name": "end", "at": "shot:<last>/b"}]}
Each section is one chunk of the composition plan: "[<name>]", from its anchor ("shot:<id>", "cue:<id>" or
"word:<text>#<nth>", "/b" for its end; resolved in out/kafliNN/shots.json and words.json as audio/mixkit.py does)
to the next one's, so the music's mood changes land on the picture's cuts. The first starts at frame 0 and the
last anchor ("end") is TOTAL. The plan is refused, before anything is paid for, when a chunk is not instrumental,
is outside the API's 3-120 s, or the anchors are out of order.

generate refuses a 3rd take (at most 2 per chapter, pending ones included). Before the call it logs character_count
(GET /v1/user/subscription) and records the take in music.json as pending (its request, credits before, and the
sections with the frames it is made on), so a call that dies after it may have been charged still counts. After it,
it saves the take, logs character_count again (the counter lags by about a minute, so it is read again until it
moves) and completes the record: file, sha256, song id, credits after, duration. A take costing over 10,000 credits
stops with BLOCKED. To use a take: git mv it to public/audio/music/kafliNN.mp3, then in music.json set that take's
"file" and "chosen": <its number>. audio/mixkit.py's check_music compares the chosen take's section frames with the
picture.
"""
import datetime
import hashlib
import json
import os
import pathlib
import subprocess
import sys
import urllib.request

TOOLS = pathlib.Path(__file__).resolve().parent
ROOT = TOOLS.parent
sys.path.insert(0, str(TOOLS))
sys.path.insert(0, str(ROOT / "audio"))
import mixkit  # noqa: E402
from elevenlabs import API, HEADERS, credits, credits_after, request  # noqa: E402

OUTPUT_FORMAT = "mp3_48000_192"
MAX_TAKES = 2  # Global Constraints: at most 2 music generations per chapter
MAX_COST = 10_000  # credits: one call costing more stops the chapter (BLOCKED)
CHUNK_MS = (3_000, 120_000)  # the API's limits on a chunk's duration_ms


def plan(spec: dict, meta: dict, words: list) -> tuple[dict, list]:
    """(the request body, each section's frame) from music.json's sections; SystemExit on a plan that breaks a rule"""
    secs = spec["sections"]
    if len(secs) < 2:
        raise SystemExit("music.json needs at least one section and the closing \"end\" anchor")
    frames = [mixkit.anchor_frame(s["at"], meta, words) for s in secs]
    if frames[0] != 0:
        raise SystemExit(f"the first section ({secs[0]['name']}, {secs[0]['at']}) is at frame {frames[0]}: the music "
                         "starts with the film, at frame 0")
    if frames[-1] != meta["total"]:
        raise SystemExit(f"the last anchor ({secs[-1]['at']}) is frame {frames[-1]}, not TOTAL {meta['total']}: the "
                         "music must end with the film")
    chunks = []
    for s, f, g, nxt in zip(secs, frames, frames[1:], secs[1:]):
        if g <= f:
            raise SystemExit(f"{nxt['name']} ({nxt['at']}, frame {g}) must come after {s['name']} ({s['at']}, frame {f})")
        ms = round((g - f) * 1000 / mixkit.FPS)
        if not CHUNK_MS[0] <= ms <= CHUNK_MS[1]:
            raise SystemExit(f"{s['name']} ({s['at']}) is {ms} ms long; a chunk must be {CHUNK_MS[0]}-{CHUNK_MS[1]} ms")
        pos = spec.get("positive_styles", []) + s.get("positive_styles", [])
        neg = spec.get("negative_styles", []) + s.get("negative_styles", [])
        if "instrumental" not in pos or "vocals" not in neg:
            raise SystemExit(f"{s['name']}: every chunk must be instrumental (\"instrumental\" in its positive styles, "
                             "\"vocals\" in its negative styles)")
        chunks.append({"text": f"[{s['name']}]", "duration_ms": ms, "positive_styles": pos, "negative_styles": neg,
                       "context_adherence": s.get("context_adherence", "low")})
    body = {"model_id": spec.get("model_id", "music_v2_5"), "composition_plan": {"chunks": chunks}}
    if "seed" in spec:
        body["seed"] = spec["seed"]
    return body, frames


def timing(nn: str, root: str) -> tuple[dict, list]:
    """the chapter's shots.json (exported again when stale) and words.json"""
    ch = mixkit.Chapter(nn=nn, effects=[], music_sections=[], beds=[], pause=None, loop=None, root=root)
    meta = mixkit.ensure_shots(ch)
    with open(ch.words_path) as f:
        return meta, json.load(f)


def compose(body: dict) -> tuple[bytes, str | None]:
    """POST /v1/music: (the mp3, its song id)"""
    req = urllib.request.Request(f"{API}/music?output_format={OUTPUT_FORMAT}", data=json.dumps(body).encode(),
                                 headers={**HEADERS, "Content-Type": "application/json"})
    with request(req, 600) as r:
        return r.read(), r.headers.get("song-id")


def _write(path: pathlib.Path, data: bytes) -> None:
    part = path.with_name(path.name + ".part")
    part.write_bytes(data)
    os.replace(part, path)


def _save(path: pathlib.Path, rec: dict) -> None:
    _write(path, (json.dumps(rec, ensure_ascii=False, indent=1) + "\n").encode())


def _duration(path: pathlib.Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return round(float(out), 3)


def generate(nn: str, root: str = str(ROOT)) -> pathlib.Path:
    folder = pathlib.Path(root) / f"hljod/kafli{nn}"
    rec_path = folder / "music.json"
    rec = json.loads(rec_path.read_text(encoding="utf-8"))
    takes = rec.get("takes", [])
    if len(takes) >= MAX_TAKES:
        pending = sum(1 for t in takes if t.get("pending"))
        raise SystemExit(f"Kafli {nn} already has {len(takes)} music takes ({pending} pending: calls that may have been "
                         f"charged): a 3rd generation is refused (at most {MAX_TAKES} per chapter)")
    body, frames = plan(rec, *timing(nn, root))
    k = len(takes) + 1
    out = folder / f"music-take-{k}.mp3"
    if out.exists():
        raise SystemExit(f"{out} already exists; a new take needs a new number")
    chunks = body["composition_plan"]["chunks"]
    print(f"Kafli {nn} music take {k}: {len(chunks)} chunks, {sum(c['duration_ms'] for c in chunks)} ms")
    before = credits()
    print(f"character_count before: {before}")
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    sections = [{"name": s["name"], "at": s["at"], "frame": f} for s, f in zip(rec["sections"], frames)]
    pending = {"take": k, "pending": True, "generated_at": stamp, "credits_before": before, "sections": sections,
               "request": body}
    rec["takes"] = takes + [pending]
    _save(rec_path, rec)  # counts toward the 2 takes from here on, whatever happens to the call
    try:
        audio, song_id = compose(body)
    except BaseException:
        print(f"take {k} stays recorded as pending in {rec_path}: it may have been charged, and it counts toward "
              f"the {MAX_TAKES} takes", file=sys.stderr)
        raise
    _write(out, audio)  # the paid take is on disk before anything else is done with it
    after = credits_after(before, credits)
    print(f"character_count after: {after} (cost {after - before})")
    rec["takes"][-1] = {
        "take": k, "file": str(out.relative_to(root)), "sha256": hashlib.sha256(audio).hexdigest(), "song_id": song_id,
        "generated_at": stamp, "credits_before": before, "credits_after": after, "duration_seconds": _duration(out),
        "sections": sections, "request": body}
    _save(rec_path, rec)
    print(f"{out}: {len(audio)} bytes; recorded in {rec_path}. To use it: git mv {out.relative_to(root)} "
          f"public/audio/music/kafli{nn}.mp3, then set the take's \"file\" and \"chosen\": {k} in music.json")
    if after - before > MAX_COST:
        raise SystemExit(f"BLOCKED: take {k} cost {after - before} credits, over the {MAX_COST} limit for one call")
    return out


def main(argv: list[str]) -> int:
    if len(argv) != 2 or argv[1] not in ("plan", "generate") or not argv[0].isdigit():
        print("\n".join(__doc__.strip().splitlines()[2:4]))
        return 2
    nn = f"{int(argv[0]):02d}"
    if argv[1] == "plan":
        rec = json.loads((ROOT / f"hljod/kafli{nn}/music.json").read_text(encoding="utf-8"))
        body, frames = plan(rec, *timing(nn, str(ROOT)))
        print(json.dumps(body, ensure_ascii=False, indent=1))
        print("frames " + ", ".join(f"{s['at']}={f}" for s, f in zip(rec["sections"], frames)), file=sys.stderr)
    else:
        generate(nn)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
