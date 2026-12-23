# Arivu teaching and release plan

## What learners can use today

The four career paths in [courses.mjs](src/studio/courses.mjs) share a textbook, runnable practice, Tamil and English explanations, a video directory and a personal study record. The path order is the recommended order. Experienced learners can open any lesson. Estimate a study week by dividing the hours for a stage by available study hours per week. These are planning estimates including reading and practice.

| Stage | Outcome to demonstrate |
| --- | --- |
| 01 · Computers | Open a file, explain memory and storage, run a first calculation |
| 02 · Python | Read a variable, write a function, handle input and test a program |
| 03 · Git | Review a diff, make a commit and explain a pull request |
| 04a and 04b · Mathematics | Explain percentages, dot products, matrices and a loss gradient |
| 05 · Statistics | Explain probability and sampling, report uncertainty, test a claim |
| 06 · Excel and Power BI | Reconcile receipts, model sales, calculate margin and defend a dashboard |
| 07 · SQL | Filter and group rows, join tables, inspect a plan |
| 08 · Python data tools | Load data, compute summaries and choose a labelled chart |
| 09 · Analytics | Define a metric and defend its denominator |
| 10 · EDA | Investigate blanks, flag outliers, learn preprocessing on training rows |
| 11 · ML | Compare a baseline and a fitted model on held-out observations |
| 12 · Deep learning | Follow forward and backward calculations through a network |
| 13 · NLP | Prepare text and evaluate a classifier |
| 14 · Computer vision | Trace a filter and evaluate transfer learning |
| 15 · Generative AI | Compare outputs and identify failures |
| 16 · LLMs | Reason about attention, context limits and model choice |
| 17 · Prompting | Test input and output contracts with edge cases |
| 18 · RAG and vector databases | Index text, retrieve sources, cite evidence and evaluate |
| 19 · Agents | Plan a tool call and enforce explicit approval |
| 20 · MCP | Explain client and server roles, validate a tool contract |
| 21 · Cloud | Package an API and rehearse a rollback |
| 22a and 22b · MLOps and LLMOps | Track drift, cost, quality and release criteria |
| 23 · Portfolio | Deliver a tested analysis, model or service and document limitations |
| 24 · Interviews | Explain a decision, trade-off, result and limitation |

## Independent assessment

Begin with a guided example. Close the solution, change a business rule and solve the exercise on fresh inputs. A learner who used the reference should repeat the task with a different date range or policy. Keep the first attempt, the correction and a short explanation of what failed.

| Role | Evidence required | Follow-up for a reviewer |
| --- | --- | --- |
| Analyst | A reconciled table, daily denominators, signed change and filtered dashboard | Add a duplicate and remove a date. Which checks changed? |
| Scientist | A comparison on identical dates, an operating-cost calculation and a later holdout | Why did the winner change between January 8–14 and January 8–31? |
| ML engineer | Rejected malformed inputs, explicit fallbacks and a dated rollback decision | Replay a missed label and a service failure. Which version served each request? |
| AI engineer | A retrieval test, cited or withheld answers and a release gate | Replace a policy, add conflicting evidence and verify the assistant requests review. |

Review the exported report with the learner. Ask them to reproduce one result on a fresh machine, explain one failure, respond to a changed constraint and walk through the recovery procedure without reading the solution. The automated checks cover the supplied cases. A portfolio review should separately assess the new problem, communication, reproducibility and failure handling.

## Excel and Power BI review

Ask the learner to explain why 74 of the 2,400 recorded amounts differ by ₹0.50 from the unrounded calculation. There are differences in both directions. Request the rounding rule from the owner and preserve the recorded sales until it is confirmed. For an independent check, have the learner group the raw rows by product and reconcile the profit total of ₹1,20,08,638.

After the South demonstration, ask for West with all categories selected. Expect 315 orders and ₹78,93,351 in sales. Electronics leads in sales while Accessories leads in margin. Ask which decision depends on absolute profit, how the learner would test a change, and which costs might be missing. Ask them to repeat the analysis on a different region without the worked solution, show the native report and refresh it in front of the reviewer. The browser exercise assesses selected operations and cannot verify a desktop file or judge the recommendation.

## Forecast review

Ask why the last observed day may enter a one-day forecast while the same-day member total must stay out. Have the learner select a model using only the validation MAE. The reference study selects Ridge at 713.62. On the final 90 dates Ridge scores 926.41, the neural network 931.04 and the weekly comparison 1,450.46 rides per day. These are historical results from fixed models. The small difference between fitted models does not by itself establish a reliable advantage.

Rehearse the October 4 alert. The second consecutive loss is known at the end of the day. The weekly fallback begins on October 5. It worsens MAE to 1,466.92 in this replay. Ask for a different safeguard, a fresh evaluation period, a check of the 22 rides recorded on October 29, and a comparison between the request file and the logged prediction. Ask the learner to demonstrate both normal and fallback API responses. Require evidence of a separate real release before accepting a claim of production deployment.

## Current video coverage

Each of the 100 labs has its own short, synthetic-voice animation in Tamil and English. Learners can run the example alongside the film. Open [the production guide](STUDIO.md) for authoring, screen checks and known limits. The plan below expands these short practicals into longer, instructor-led classes.

## Recording sequence for the next phase

Start with a Tamil question. Show the raw data before explaining syntax. Ask the learner to predict one value, type one cell, read its actual output, then deliberately change one input. Keep the cursor still when reading results. Use a fresh notebook and avoid personal data, student names and private meeting controls. Each recording should have a Tamil-speaking instructor, Tamil captions, an English transcript, the exercise file used on screen and chapter times checked against the final cut. The code walkthroughs already provide scripts for individual lines in [ta.mjs](src/studio/ta.mjs).

1. **Foundations.** Keyboard and files, print, types, variables, input, conditions, loops, functions, Git and percentages. Reuse the tea shop example with progressively less help.
2. **Analyst.** Spreadsheets, SQL filters and joins, pandas, missing values, outliers, scaling, visualisation and an invoice reconciliation. Complete the shop report.
3. **Modelling.** Vectors and probability, train and test splits, regression metrics, confusion matrices, regularisation, ensembles, clustering, basket rules, PCA and forecasting. Finish with the two rental notebooks.
4. **AI engineering.** Backpropagation, image filters, text, attention, sampling, structured outputs, grounded answers, tool contracts, agents and MCP. Follow with observability, rollback and a defended portfolio.

### Instructor script · first bill

**Screen** · Open the variables lab. Leave the editor visible and cover the output until the prediction.

ஒரு டீ பன்னிரண்டு ரூபாய். நம்ம மூணு பேருக்கும் டீ வாங்கினா எவ்வளவு ஆகும்? மனசுக்குள்ள கணக்குப் போடுங்க. இப்போ இதே கேள்வியைக் கணினிக்குச் சொல்லப் போறோம். எண்ணிக்கைக்கு `cups`, விலைக்கு `price` என்று பெயர் வைப்போம். இங்கே சமக்குறிக்கு வலது பக்கம் என்ன நடக்குதுன்னு முதல்ல பாருங்க. மூணு மடங்கு பன்னிரண்டு. அந்த விடையை `total` என்ற பெயரில் வைக்கிறோம். இப்போதான் அதைத் திரையில் காட்டப் போறோம்.

**Pause** · Run once. Change cups to five and ask which line must run again. Type a quoted quantity in a separate cell and compare the repeated text with numerical multiplication. Restore the example.

### Instructor script · missing charge and outlier

**Screen** · Open the missing-values lab and the EDA notebook. Use the same four rows on both screens. A blank in a source file and a zero charge represent different observations.

இரண்டாவது வாடிக்கையாளர் கட்டணம் எங்கே? பணம் வாங்கலையா, இல்ல பதிவு செய்யலையா? நமக்கு இன்னும் தெரியாது. அதனால பூஜ்ஜியம்னு நிரப்ப வேண்டாம். முதலில் `isna` என்ன காட்டுது என்று பார்ப்போம். எத்தனை இடம் காலி என்று கூட்டிப் பாருங்க. நமக்குத் தெரிந்த தொகை முப்பது, ஐம்பது, நூறு. நடுவில் இருப்பது ஐம்பது. இந்தப் பயிற்சிக்கு அதை எடுத்துக்கொள்வோம். நிரப்புவதற்கு முன் ஒரு காலி இருந்தது. இப்போ மறுபடியும் எண்ணினால் என்ன வர வேண்டும்?

**Pause** · Change 50 to 70. Ask why the imputed value changed. For predictive use, fit the median on training rows only. Keep a missingness flag when the reason for the blank may matter.

**Next cell** · Use the separate five-row outlier exercise. Mark Q1 = 40 and Q3 = 60. Draw lower and upper fences of 10 and 90. Change 200 to 90. Ask why it is no longer flagged.

தொண்ணூறு எல்லையில்தான் இருக்கு. எல்லையைத் தாண்டவில்லை. இருநூறு வந்தால் முதலில் ரசீதைப் பார்ப்போம். அதிக விலையுள்ள திட்டம் உண்மையாக இருக்கலாம். அதைத் தானாக நீக்கினால் எந்தக் கேள்விக்கு நாம் தவறான பதில் சொல்லக்கூடும்?

### Instructor script · regression validation

**Screen** · Draw separate boxes for the four training observations and the two held-out observations. Hide the held-out targets until the prediction is made.

ஐந்து, ஆறு என்று கொடுத்தால் கணிப்பு ஐம்பது, அறுபது. இப்போ உண்மைத் தொகைகளைப் பார்ப்போம். ஐம்பத்திரண்டு, ஐம்பத்தாறு. ஒரு பக்கம் இரண்டு குறைவு. இன்னொரு பக்கம் நான்கு அதிகம். குறிகளை விட்டுப் பார்த்தால் சராசரிப் பிழை மூன்று. இப்போ தனித்தனியாக வர்க்கம் எடுப்போம். நான்கு, பதினாறு. சராசரி பத்து. அதற்கு வர்க்கமூலம் எடுத்தால்தான் மூன்று புள்ளி ஒன்று ஆறு. எந்தப் படியில் வர்க்கம் எடுத்தோம் என்பதை மறக்கக் கூடாது.

**Board** · MAE = (2 + 4)/2 = 3. RMSE = √((4 + 16)/2) ≈ 3.16. R² = 1 − 20/8 = −1.5. The mean of the two test targets is the reference in this score. It is unavailable at forecast time. Compare with a deployable baseline separately. Two observations teach arithmetic only.

**Practice** · Change the held-out targets to 50 and 60. Ask learners to predict all scores, run, then explain why a perfect score here cannot establish performance on future data.

## Review and release gates

- Keep the original media under its existing links. The Arivu explainers use English narration with Tamil on screen. Keep the separate Tamil directory for creator links. Entries have source and chapter metadata checks. A Tamil-speaking reviewer still needs to check all audio, pacing and instructional accuracy end to end.
- Keep local class playback on the learner’s device. To add public recordings, obtain publication rights, edit out identifiable attendees, confirm the notebook matches the exact CSV/schema shown, run all cells from a fresh kernel and check each final chapter cue. Publish only the cleared cut.
- Test a first-time learner on a phone with sound disabled. They should be able to find the question, read the Tamil steps, run the exercise, retrieve notes and resume on the same device.
- Expand full Tamil textbook and quiz translations in teaching order. Check terminology with a bilingual instructor. Measure completion of the independent task and ability to explain mistakes before increasing the difficulty.
- Consider optional account sync only after defining retention, account recovery and deletion. The current completion certificates record local study. Any verified credential would need separate assessment and identity controls.
