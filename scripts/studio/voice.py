"""Generate timestamped narration for the animation renderer. Usage in STUDIO.md."""

import json, sys, time, wave, hashlib
from pathlib import Path
import onnxruntime as ort
from piper_tts import PiperVoice, PiperConfig, SynthesisConfig

folder = Path(sys.argv[1]).resolve()
lang = sys.argv[2]
opts = ort.SessionOptions()
opts.intra_op_num_threads = 2
opts.inter_op_num_threads = 1
opts.add_session_config_entry("session.intra_op.allow_spinning", "0")
voice = PiperVoice(
    session=ort.InferenceSession(str(folder / (lang + ".onnx")), opts),
    config=PiperConfig.from_dict(
        json.loads((folder / (lang + ".onnx.json")).read_text())
    ),
)
rate = voice.config.sample_rate
config = SynthesisConfig(
    length_scale=1.05, noise_scale=0.5, noise_w_scale=0.6, sentence_silence=0.22
)
out = folder / "speaking"
out.mkdir(exist_ok=True)


def clean(text):
    if lang == "ta":
        for a, b in [
            ("Run code", "ரன் கோடு"),
            ("print", "பிரிண்ட்"),
            ("cups", "கப்ஸ்"),
            ("price", "பிரைஸ்"),
            ("total", "டோட்டல்"),
            ("sales.csv", "சேல்ஸ் சி எஸ் வி"),
            ("Excel", "எக்செல்"),
            ("H2", "எச் இரண்டு"),
            ("MCP", "எம் சி பி"),
            ("₹", ""),
            ("MAE", "எம் ஏ ஈ"),
            ("RMSE", "ஆர் எம் எஸ் ஈ"),
            ("R²", "ஆர் ஸ்கொயர்"),
            ("SELECT", "செலக்ட்"),
            ("WHERE", "வேர்"),
            ("ORDER BY", "ஆர்டர் பை"),
            ("FROM", "ஃப்ரம்"),
            ("Python", "பைத்தான்"),
            ("SQL", "எஸ் க்யூ எல்"),
            ("3 × 12 = 36", "மூன்று மடங்கு பன்னிரண்டு சமம் முப்பத்தாறு"),
        ]:
            text = text.replace(a, b)
    else:
        for a, b in [
            ("₹", "rupees "),
            ("×", " times "),
            ("÷", " divided by "),
            ("R²", "R squared"),
            ("MAE", "M A E"),
            ("RMSE", "R M S E"),
            ("MSE", "M S E"),
            ("=E2*F2*(1-G2)", "equals E two times F two times, one minus G two"),
            (
                "Margin = DIVIDE(SUM(Sales[Profit]), SUM(Sales[Sales]))",
                "a margin measure that divides total profit by total sales",
            ),
            ("≥", " greater than or equal to "),
            ("idxmin", "index min"),
            ("idxmax", "index max"),
            ("−", " minus "),
            ("**", " to the power of "),
            ("*", " times "),
            ("−", " minus "),
            (" = ", " equals "),
            ("IQR", "I Q R"),
            (" டீ", " tea"),
            (" நல்ல", " nalla"),
        ]:
            text = text.replace(a, b)
    return text


def speak(text):
    text = clean(text)
    path = out / (lang + "-" + hashlib.sha256(text.encode()).hexdigest()[:18] + ".pcm")
    if not path.exists():
        pcm = b"".join(
            chunk.audio_int16_bytes
            for chunk in voice.synthesize(text, syn_config=config)
        )
        if len(pcm) < rate * 0.3:
            raise ValueError(text)
        path.write_bytes(pcm)
    return path.read_bytes()


if __name__ == "__main__":
    priority = [
        "print",
        "variables",
        "sql-filter",
        "missing",
        "validation",
        "excel-sales",
        "power-bi",
        "agent-rollout",
    ]
    for l in sorted(
        json.loads((folder / "story.json").read_text()),
        key=lambda l: priority.index(l["slug"]) if l["slug"] in priority else 100,
    ):
        start = time.time()
        stem = out / (l["slug"] + "-" + lang)
        cues = []
        with wave.open(str(stem) + ".wav", "wb") as f:
            f.setparams((1, 2, rate, 0, "NONE", "none"))
            for scene in l["scenes"]:
                cues.append(round(f.tell() / rate, 3))
                f.writeframes(bytes(int(rate * 0.28) * 2))
                f.writeframes(speak(scene[2 if lang == "en" else 3]))
                f.writeframes(
                    bytes(int(rate * (1.5 if scene[0] == "predict" else 0.60)) * 2)
                )
            cues.append(round(f.tell() / rate, 3))
        Path(str(stem) + ".json").write_text(json.dumps(cues))
        print(stem.name, cues[-1], round(time.time() - start, 2), flush=True)
