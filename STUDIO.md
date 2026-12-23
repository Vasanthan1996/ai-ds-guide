# Publishing original lessons

## Learning flow

Open [the first Python class](https://ai-ds-guide.vercel.app/lessons/print?watch=1). Pick Tamil or English and play. The tea stall needs a greeting. Watch the function, brackets and quotes appear. Predict what the customer will see, run the code and personalise it for Meena. Compare the result with the next scene. Students can also read the transcript, select a chapter and save the video. The editable code remains independent of the video.

The 100 practicals have 200 short original animated films. These focus on one worked example per lab. Excel and Power BI have ten browser exercises and two Python cross-checks. Agent release is a simulation. The films do not replace full-length classroom recordings, product walkthroughs or the whole textbook. Authored text is paired with synthetic speech. A fluent instructor should review pronunciation, especially mixed Tamil and technical terminology. See [the teaching plan](TEACHING.md) for longer classes.

The [Matplotlib example](https://ai-ds-guide.vercel.app/lessons/matplotlib-line?watch=1) starts with four days of cup counts. Change Wednesday from 20 to 60 and run the program again. Tuesday’s peak of 50 should move to Wednesday. A fresh Python worker loads plotting packages when imported, uses the non-interactive Agg backend and returns up to four open figures as downloadable PNGs. The chart challenge checks that a figure exists and the printed answer matches. Ask learners to explain what changed in the image, since the checker cannot assess their interpretation.

The Notes tab pairs ruled, handwriting-style revision pages with a drawing pad and typed notes. Save a PNG of your drawing or print the lesson to PDF. Drawing data is stored per lesson in this browser.

## Retail workshop

The ten units in [the retail catalog](src/studio/retail/catalog.mjs) pair each worked step with English and Tamil narration. Add quiz translations to [tamil.mjs](src/studio/retail/tamil.mjs) in the same answer order. Each class has separate video positions per language. Practical changes invalidate the previous check. The final handover also requires both written answers. Quiz choices can be retried and are separate from the check results.

Preparation reads the existing workbook with [retail-data.mjs](scripts/studio/retail-data.mjs), checks its schema and key relationships and writes a runtime extract. Calculations use the recorded sales. The cleaning exercise adds spaces to one key in memory. The expression parser interprets only the functions and references in the class. Run both retail tests in the README after changing any exercise. Recalculate the example totals and record the affected scenes again if the workbook changes.

## Continuous SQL class and assignment checks

The SQL workshop plays the existing chapter files in course order. The displayed duration adds the cue lengths for the selected language. The student can pause between chapters and run edited code beside the video. Classroom drafts and playback position stay on the device. A separate lesson page always opens a fresh example.

The four role assignments have 57 practice cases covering daily totals, calendar gaps, time splits, asymmetric cost, invalid inputs, fallback choice, delayed rollback, retrieval, citation and release decisions. The fixtures and references are distributed with the client. A learner can inspect them. Use the assessment guide in TEACHING.md to review independent work. A ZIP includes the student's code, local test runner, case definitions, report server, decision notes and any reference-use indicators.

## Forecasting workshop

The five scripts in [forecast.mjs](src/studio/field/forecast.mjs) connect the ML, deep learning and operations courses. The first example uses the first eight observed days from the rental CSV. The hand calculations of slopes, gradients, staff hours and loss streaks are small teaching examples. The project page replays predictions computed in Python on the published data. The site does not retrain models when the user moves the slider.

Recreate the evaluation before regenerating the notebook. Keep the section markers in [train.py](static/studio/forecast/train.py). The notebook generator uses them to split the code for teaching. Run its cells in order, then run the service and browser checks in the README. The service uses the validation winner or an explicit weekly fallback. The learner’s exploratory selection only affects the replay.

## Interview room

[Interview practice](https://ai-ds-guide.vercel.app/interviews) offers four roles, five questions per round, a 126-entry answer bank and a 100-question quiz pool. The rule-based coach recognises skill names and lets you edit the detected project. It follows up on ownership, measurement or attribution, then selects three technical cases from the detected skills and role. It cannot judge answer correctness from keywords. Compare your reasoning with the sample, and use the report for personal practice only.

- Text PDFs up to 12 pages, DOCX and TXT up to 6 MB are parsed on the device. Scans require pasted text. The general opening audio deliberately excludes résumé excerpts.
- Voice input is optional. Browser speech recognition may send audio to its provider. Typed answers work without recognition. The site does not persist the résumé or interview answers. Reviews are only exported on request. Confidence and the last quiz result stay in the browser.
- The optional camera preview estimates brightness and frame changes locally. It does not identify people, judge appearance or infer character. Closing the interview or hiding the tab releases the camera. Use HTTPS or localhost for the camera and microphone.
- The site has no server-side interview service. File an issue with a synthetic example if something breaks. Keep real résumés and recordings out of the repository.

## Media toolchain

A normal build uses the committed MP4 and MP3 files and generates WebVTT captions from the scripts and cue times. The production server needs no TTS model.

For authors making new recordings, use Node 24, Python 3.12, FFmpeg with libx264, AAC and libmp3lame, and the DejaVu Sans, DejaVu Sans Mono and Noto Sans Tamil fonts. Prepare the website as described in the README. Install the media dependencies in a separate working directory. Download the model and adjacent JSON configuration for each voice into that directory. Use the filenames `ta.onnx`, `ta.onnx.json`, `en.onnx` and `en.onnx.json`.

- Tamil uses [ValluvarNeural medium from Jeyaram-K](https://huggingface.co/Jeyaram-K/piper-tamil-voices/tree/main/ta_IN-ValluvarNeural-medium).
- English uses [Lessac medium from the Piper voices collection](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium).

Review the model cards and licences before changing voices. The repository distributes finished media and scripts. Keep voice weights and local caches outside the repository.

```bash
# Run from the repository root. Point this at the folder with the four model files.
export MEDIA="$HOME/arivu-media"
python3 -m venv "$MEDIA/venv"
source "$MEDIA/venv/bin/activate"
python -m pip install piper-tts==1.9.2 onnxruntime==1.32.0
python -m pip install matplotlib seaborn pandas numpy
npm install --prefix "$MEDIA" @napi-rs/canvas@1.2.1
export NODE_PATH="$MEDIA/node_modules"
npm run prepare:studio
node scripts/studio/record.mjs > "$MEDIA/story.json"
python scripts/studio/plot-frames.py "$MEDIA"
for language in ta en
do
  python scripts/studio/voice.py "$MEDIA" "$language"
  python scripts/studio/prompts.py "$MEDIA" "$language"
  for slug in $(node -p "require(process.env.MEDIA+'/story.json').map(x=>x.slug).join(' ')")
  do
    node scripts/studio/render.cjs "$MEDIA" "$slug" "$language"
  done
done
node scripts/studio/record.mjs "$MEDIA"
npm run build
node tests/studio.mjs
python tests/films.py
```

Clear the working directory's `speaking` cache after changing voice models or synthesis parameters. Commit updated cue times and rendered media together. Inspect the first and final frames, seek through both languages, check every line against the lab, and listen for mispronunciation. Caption snippets are timed proportionally within spoken scenes. The media tests check stream decoding and timing. They cannot evaluate teaching quality.
