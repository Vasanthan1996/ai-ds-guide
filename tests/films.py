"""Check every distributed film against the script's spoken language and timing metadata."""

import json
import subprocess
from pathlib import Path

root = Path("static/studio/class")
records = json.loads(Path("scripts/studio/times.json").read_text())
expected = {f"{slug}-{lang}" for slug in records for lang in ("en", "ta")}
assert {video.stem for video in root.glob("*.mp4")} == expected
for name in sorted(expected):
    slug, lang = name.rsplit("-", 1)
    movie = root / (name + ".mp4")
    streams = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", movie]
        )
    )["streams"]
    assert {s["codec_name"] for s in streams} == {"aac", "h264"}
    for stream in streams:
        assert abs(float(stream["duration"]) - records[slug][lang][-1]) < 0.2, name
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-xerror",
            "-threads",
            "1",
            "-i",
            movie,
            "-f",
            "null",
            "-",
        ],
        check=True,
    )
print("Verified streams, timings and decode for", len(expected), "movies.")

for lang in ["ta", "en"]:
    cues = json.loads(Path("scripts/studio/prompts-" + lang + ".json").read_text())
    for i in range(3):
        name = root / f"interview-{i}-{lang}.mp3"
        duration = float(
            subprocess.check_output(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "csv=p=0",
                    name,
                ]
            )
        )
        track = [v for v in cues.values() if v[0] == i]
        assert len(track) == 10 and abs(track[-1][2] - duration) < 0.15, name
        assert all(
            v[2] > v[1] and (v[1] == track[j - 1][2] if j else v[1] == 0)
            for j, v in enumerate(track)
        )
        subprocess.run(
            ["ffmpeg", "-v", "error", "-xerror", "-i", name, "-f", "null", "-"],
            check=True,
        )
print("Verified 60 interview prompts.")
