"""Make one chaptered audio track per group of ten interview prompts in each language."""

import sys, json, subprocess, wave
from pathlib import Path
from voice import speak, rate, folder, lang

questions = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import {prompts} from './scripts/studio/prompts.mjs'; console.log(JSON.stringify(prompts))",
        ]
    )
)
directory = Path("static/studio/class")
directory.mkdir(exist_ok=True, parents=True)
timestamps = {}
for i in range(0, len(questions), 10):
    name = "interview-" + str(i // 10) + "-" + lang
    path = folder / (name + ".wav")
    with wave.open(str(path), "wb") as f:
        f.setparams((1, 2, rate, 0, "NONE", "none"))
        for q in questions[i : i + 10]:
            start = round(f.tell() / rate, 3)
            f.writeframes(bytes(int(rate * 0.36) * 2))
            line = q[lang]
            if lang == "ta":
                for key, value in [
                    ("pandas", "பாண்டாஸ்"),
                    ("MCP", "எம் சி பி"),
                    ("RAG", "ராக்"),
                    ("20%", "இருபது சதவீதம்"),
                    ("99%", "தொண்ணூற்று ஒன்பது சதவீதம்"),
                    ("₹50,000", "ஐம்பது ஆயிரம் ரூபாய்"),
                    ("₹500", "ஐந்நூறு ரூபாய்"),
                    ("23", "இருபத்தி மூன்று"),
                    ("5", "ஐந்து"),
                    ("100", "நூறு"),
                    ("20", "இருபது"),
                ]:
                    line = line.replace(key, value)
            f.writeframes(speak(line))
            f.writeframes(bytes(int(rate * 0.54) * 2))
            timestamps[q["course"]] = [i // 10, start, round(f.tell() / rate, 3)]
    dest = directory / (name + ".mp3")
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            str(path),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(dest),
        ],
        check=True,
    )
    print(name, dest.stat().st_size, flush=True)
Path("scripts/studio/prompts-" + lang + ".json").write_text(
    json.dumps(timestamps, indent=2) + "\n"
)
