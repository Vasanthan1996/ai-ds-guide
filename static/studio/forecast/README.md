# Bike rental release rehearsal

Prepare next-day staffing using seven completed days. The target is recorded rides, which may differ from unmet demand. This historical teaching model is unsuitable for current staffing. Its only inputs are yesterday’s count, the count seven days ago and their full seven-day window mean. It does not see weather or closures. The ZIP includes the source, model parameters, predictions, data and checks. Your review file records the policy choice separately from the fixed training experiment.

## Reproduce

Use Python 3.11 or later. In an empty folder, unpack the archive and read the source before running it. The reference run used Python 3.12 with NumPy 2.3.5. Start in the extracted directory.

```sh
python -m venv .venv
# On macOS or Linux
source .venv/bin/activate
# In Windows PowerShell use .venv\Scripts\Activate.ps1 instead
python -m pip install numpy==2.3.5
python train.py
python verify.py
python serve.py
```

Use another terminal in the same folder to request the first held-out forecast. In Windows PowerShell use curl.exe.

```sh
curl http://127.0.0.1:8765/health
curl -H "Content-Type: application/json" --data-binary @request.json http://127.0.0.1:8765/forecast
```

Expect 6,112 rides from Ridge on 3 October 2012. Stop with Ctrl+C. Run `python serve.py --fallback` and repeat the request. Expect 7,733 from the same weekday one week earlier. The replay in the browser illustrates delayed routing. The local server changes routes only on restart. All endpoints are for localhost. It neither publishes nor changes a cloud service.

## Model review

The first seven days initialise lagged features. A fixed 544 training targets end on 4 July 2012. Compare three fixed forecasts on the next 90 days. Use validation mean absolute error, rounded to two decimals, breaking ties in the order weekly, Ridge and neural. Repeat on the last 90 days with frozen parameters and the observed history available as each day ends. Do not interpret this as a 90-day forecast from a single origin. The network has eight hidden ReLU units and uses full-batch gradient descent. The download records each day’s predictions including the alternatives.

Check the training period, missing dates and schema, the quality of delayed labels, and the five largest misses. Compare results by month. Changing the rollback threshold after seeing the outcomes is an exploratory exercise. For a new decision, freeze the policy and collect a fresh period. Record the release version, request time and both forecasts before outcomes arrive. For a managed pilot, add authentication, monitoring, resource limits and an approved fallback procedure. Test with shadow traffic before any change affects staffing.

## Portfolio

Include the experiment date, software versions, a plot, one explanation of a failure, validation result, test result and a revised proposal. Explain whether the service should proceed to a monitored trial. Use the numbers from your own verified run. Do not claim a live release or cost savings from this exercise.

Data adapted from Bike Sharing by Hadi Fanaee-T, UCI Machine Learning Repository, https://doi.org/10.24432/C5W894 under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Six selected and renamed fields from day.csv. The derived predictions, operating policy and staffing question are teaching material.
