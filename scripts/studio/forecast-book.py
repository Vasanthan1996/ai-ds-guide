"""Rebuild the self-contained forecasting notebook from the same training code and rental CSV."""

import json
from pathlib import Path

root = Path(__file__).resolve().parents[2] / "static" / "studio"
cells = []


def add(text, code=False):
    cell = dict(
        cell_type="code" if code else "markdown",
        metadata={},
        source=text.strip().splitlines(True),
    )
    if code:
        cell.update(execution_count=None, outputs=[])
    cells.append(cell)


add("""# Tomorrow’s rides · நாளைய மிதிவண்டித் தேவை

You plan next-day staffing. How far off is each forecast, and what evidence would justify a trial? Predict recorded rentals, without assuming every customer who wanted a bike got one. Run the cells in order. You need Python 3.11+, NumPy and Matplotlib. The next data cell writes a copy of the included dataset into a new temporary folder.

ஒரு நாள் முடிந்ததும் அடுத்த நாளுக்கான தேவையைக் கணிக்க வேண்டும். வண்டி கிடைக்காமல் திரும்பிச் சென்றவர்கள் இந்தப் பதிவுகளில் தெரிய மாட்டார்கள். ஒவ்வொரு பகுதியையும் வரிசையாக இயக்குங்கள்.

[UCI Bike Sharing · Hadi Fanaee-T](https://doi.org/10.24432/C5W894) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We selected and renamed six fields from the daily file. No external download is needed.""")
parts = (root / "forecast/train.py").read_text().split("# %% ")
add(parts[0], True)
add("""## 1 · First check the calendar

Each day must appear once in order. The weekly comparison is meaningful only when seven rows are seven days. Verify that member and casual counts add up, then exclude both from the same-day predictors. They would reveal the target.

வாரத்தில் ஒரு நாள் விடுபட்டாலும் ஏழு வரிகளுக்குப் பின்னால் உள்ள நாள் மாறலாம். உறுப்பினர்களையும் மற்றவர்களையும் கூட்டினால் விடை கிடைத்துவிடும். எனவே அதே நாளின் எண்ணிக்கைகளை உள்ளீடாக வைக்க வேண்டாம்.""")
add(
    "from tempfile import TemporaryDirectory\nworkspace = TemporaryDirectory()\nsource = Path(workspace.name) / 'bike-days.csv'\nsource.write_text('''"
    + (root / "bike-days.csv").read_text()
    + "''', encoding='utf-8')",
    True,
)
add(parts[1].split("\n", 1)[1], True)
add(
    """dates, rides = history(source)
print(len(dates), dates[7], features(rides[:7]), rides[7])
assert features(rides[:7])[:2] == [1510, 985]""",
    True,
)
add("""## 2 · Fit only on earlier dates

Subtract each training mean and divide by its standard deviation. Use those same constants later. Ridge minimises squared residuals plus twice the sum of squared coefficients. The matrix solve finds all three coefficients together. The network learns eight nonlinear responses and combines them. On the backward pass, each active unit passes its gradient, and the inactive ones pass zero. Compute all gradients before moving any weight. Both models train on the same standardised target.

பயிற்சித் தரவிலிருந்து கிடைத்த சராசரி, நிலை விலக்கம் ஆகியவற்றை மட்டுமே பிற்காலத் தரவுக்கும் பயன்படுத்துங்கள். ரிட்ஜ் மூன்று எடைகளையும் ஒன்றாகக் கணக்கிடுகிறது. நரம்பு வலையில் எட்டு மறை அலகுகள் உள்ளன. அனைத்து சரிவுகளையும் கணக்கிட்ட பிறகே எடைகளை மாற்றுகிறோம்.""")
add(parts[2].split("\n", 1)[1], True)
add("""## 3 · Restore units

The output is still standardised. Multiply by the training target spread, add the training target mean and round to a non-negative integer. Compare every method on identical dates using mean absolute error in rides per day. A smaller value means a smaller average miss.

மீண்டும் வாடகை எண்ணிக்கைக்குத் திரும்ப பயிற்சியின் நிலை விலக்கத்தால் பெருக்கி சராசரியைக் கூட்டுங்கள். ஒவ்வொரு நாளின் பிழை அளவையும் கூட்டி நாட்களின் எண்ணிக்கையால் வகுத்தால் சராசரிப் பிழை கிடைக்கும்.""")
add(parts[3].split("\n", 1)[1], True)
add("""## 4 · Select once, then audit

The first seven days initialise the features. Use 544 training targets, 90 validation days and 90 later test days. All three forecasts are frozen. Once a day ends its actual count becomes available for the next request. Before reading the final score, record which model validation selected. This is a series of one-day forecasts.

முதல் ஏழு நாட்கள் உள்ளீட்டுக்காக. அடுத்த 544 நாட்கள் பயிற்சிக்கு. அதன் பிறகு 90 நாட்களில் மாதிரியைத் தேர்ந்தெடுங்கள். கடைசி 90 நாட்களை வைத்து அந்தத் தேர்வைச் சோதியுங்கள்.""")
add(parts[4].split("\n", 1)[1], True)
add(
    """model, report = experiment(source)
print(report['training'], report['validation'], report['selected'])
assert report['valid'][-1]['date'] < report['test'][0]['date']""",
    True,
)
add("""## 5 · Examine the worst dates

Why can two similar average scores hide very different costs? Look at the five largest misses. Check the original records before proposing a cause. Compare the first forecast to the local service response.

அதிகப் பிழை வந்த ஐந்து நாட்களைச் சரிபாருங்கள். காரணத்தை ஊகிக்காமல் கூடுதல் ஆதாரத்தைக் கேளுங்கள்.""")
add(
    """import matplotlib.pyplot as plt
test = report['test']
chosen = report['selected']
print(report['final'])
def miss(row):
    return abs(row[chosen] - row['actual'])
for row in sorted(test, key=miss, reverse=True)[:5]:
    print(row['date'], row['actual'], row[chosen], miss(row))
plt.figure(figsize=(11,4))
for key in ['actual', chosen]:
    plt.plot([row[key] for row in test], label=key)
plt.xlabel('Day from 3 October 2012, starting at 0')
plt.ylabel('Rentals per day')
plt.legend()
plt.show()""",
    True,
)
add("""## 6 · Rehearse the rollback

Switch after two consecutive losses to the weekly forecast. Use the old route for the day that triggers the alert. Compare the policy with staying on the selected model. Change the threshold and explain why the replay alone cannot prove that a policy will work on future requests.

இரண்டு தொடர் தோல்விகளுக்குப் பின் அடுத்த நாளிலிருந்து பழைய முறைக்கு மாறுங்கள். புதிய விதியை நடைமுறைப்படுத்தும் முன் வேறு நாட்களில் சோதிக்க வேண்டும்.""")
add(
    """limit, losses = 2, 0
route = chosen
costs = []
for row in test:
    costs.append(abs(row[route] - row['actual']))
    losses = losses + 1 if miss(row) > abs(row['weekly'] - row['actual']) else 0
    if route != 'weekly' and losses >= limit:
        print('Switch after', row['date'])
        route = 'weekly'
print('Routed MAE', round(sum(costs)/len(costs), 2))""",
    True,
)
add("""**Independent task** · Compare the three forecasts by month. Keep the worst day and also report a sensitivity analysis excluding it. What operational evidence would justify either choice? Rebuild the API using the project download. Attach the exact request, prediction, fallback and a limitation to your portfolio.

**தனிப் பயிற்சி** · மாத வாரியாகப் பிழையை அளவிடுங்கள். அதிகப் பிழை உள்ள நாளைச் சேர்த்தும் நீக்கியும் கணக்கிட்டால் முடிவு எப்படி மாறுகிறது? காரணத்தை விளக்குங்கள்.""")
book = dict(
    cells=cells,
    metadata=dict(
        kernelspec=dict(display_name="Python 3", language="python", name="python3")
    ),
    nbformat=4,
    nbformat_minor=4,
)
(root / "notebooks/rides-release.ipynb").write_text(
    json.dumps(book, ensure_ascii=False) + "\n"
)
