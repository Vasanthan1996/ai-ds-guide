"""Generate stand-alone project notebooks. Run from the repository root."""
import json
from pathlib import Path

folder = Path("static/studio/notebooks")
folder.mkdir(parents=True, exist_ok=True)


def project(name, title, intro, source, steps):
    cells = []

    def add(body, code=False):
        cell = dict(cell_type="code" if code else "markdown", metadata={}, source=body.splitlines(True))
        if code:
            cell.update(outputs=[], execution_count=None)
        cells.append(cell)

    add(f"# {title}\n\n{intro}\n\n{source}\n\nRun in Colab or install pandas, openpyxl, scikit-learn and matplotlib in a Python 3 notebook. The first run downloads a public UCI archive. You can instead put its ZIP file beside this notebook using the name below.")
    for text, code in steps:
        add(text)
        if code:
            add(code, True)
    notebook = dict(cells=cells, metadata={"kernelspec": {"display_name": "Python 3", "name": "python3", "language": "python"}}, nbformat=4, nbformat_minor=4)
    (folder / f"{name}.ipynb").write_text(json.dumps(notebook, ensure_ascii=False, indent=1) + "\n")


def get(file, url):
    return f"""from pathlib import Path
from urllib.request import urlretrieve
from zipfile import ZipFile
import pandas as pd
archive = Path("{file}.zip")
if not archive.exists():
    urlretrieve("https://archive.ics.uci.edu/static/public/{url}.zip", archive)
print(ZipFile(archive).namelist())"""


retail = get("retail", "352/online+retail")
bikes = get("bikes", "275/bike+sharing+dataset")
bike_credit = "Source · Hadi Fanaee-T, [Bike Sharing](https://doi.org/10.24432/C5W894), UCI Machine Learning Repository, CC BY 4.0. We use the daily table, derive time features and export aggregate errors."
project("shop-report", "Monthly sales close", "Can the shop owner trust the November 2011 net amount? Return a full-month report in pounds, with negative quantities shown separately. கடைக்கு வந்த பணத்தையும் திரும்பக் கொடுத்ததையும் பிரித்துப் பார்ப்போம்.", "Source · Daqing Chen, [Online Retail](https://doi.org/10.24432/C5BW33), UCI Machine Learning Repository, CC BY 4.0. We filter rows and aggregate amounts by month.", [
("## 1 · Inspect the archive\n\nThe archive is about 23 MB. Opening the workbook may take a minute. Check the member name before continuing.", retail),
("## 2 · Read only the fields we need\n\nOne invoice may contain several products. One row is one line, so counting rows would overstate the number of sales. Check the date range and inspect missing fields before multiplying.", """with ZipFile(archive) as z:
    df = pd.read_excel(z.open("Online Retail.xlsx"), usecols=["InvoiceNo", "InvoiceDate", "UnitPrice", "Quantity"])
print(df.head())
print(df.isna().sum())
print(df.InvoiceDate.min(), df.InvoiceDate.max())
assert df.notna().all().all()"""),
("## 3 · Define a comparable month\n\nThe last December covers only part of the month. Exclude it. Count and exclude non-positive unit prices pending a policy decision. Negative quantities at positive prices are credits for this analysis. Verify that assumption with the owner.", """print("Excluded price rows", (df.UnitPrice <= 0).sum())
a = df.loc[(df.InvoiceDate < "2011-12-01") & (df.UnitPrice > 0)].copy()
a["month"] = a.InvoiceDate.dt.to_period("M")
a["net"] = a.Quantity * a.UnitPrice
a["gross"] = a.net.clip(lower=0)
a["credit"] = -a.net.clip(upper=0)
print(a.head())"""),
("## 4 · Reconcile before publishing\n\nSum the three columns separately. A difference over half a penny indicates a reconciliation failure. Match November with a second calculation from the original lines. A passing identity alone cannot validate your policy.", """monthly = a.groupby("month")[["gross", "credit", "net"]].sum()
assert (monthly.gross - monthly.credit - monthly.net).abs().max() < 0.005
nov = df[(df.InvoiceDate.dt.to_period("M") == "2011-11") & (df.UnitPrice > 0)]
assert abs((nov.Quantity * nov.UnitPrice).sum() - monthly.loc["2011-11","net"]) < 0.005
print(monthly.round(2))
monthly.round(2).to_csv("sales-close.csv")
monthly.net.plot.bar(ylabel="Net GBP", title="Complete months only", color="#593bdf")"""),
("## 5 · Ship and defend\n\nUpload only the aggregate CSV and a chart with date coverage and exclusions. In your README list the dataset licence, workbook version, checks and limitations. Try including zero-price rows and explain what changes in the row count versus the totals.\n\n**Portfolio line** · Built a monthly sales close in pandas with an independent November total and gross-to-net checks.", None)])
load = ("## 2 · Check the time axis\n\nEach row is a day. Sort before making lagged features. A missing date would make row offsets unreliable.", """with ZipFile(archive) as z:
    df = pd.read_csv(z.open("day.csv"), parse_dates=["dteday"]).sort_values("dteday")
assert df.dteday.diff().dropna().eq(pd.Timedelta(days=1)).all()
assert (df.cnt == df.casual + df.registered).all()
print(df[["dteday", "cnt"]].head())""")
project("bike-forecast", "Forecast tomorrow’s rentals", "An operations lead needs a daily staffing forecast. At the end of each day, predict the next total and beat last week’s count on mean absolute error. நாளைய தேவையை இன்றே கணிக்க முடியுமா?", bike_credit, [
("## 1 · Obtain the historical counts", bikes),load,
("## 3 · Features available before tomorrow\n\nThe row date is the prediction target. Shift counts back one and seven days. Shift before averaging. The same-day casual and registered columns would directly reveal the answer.", """df["yesterday"] = df.cnt.shift(1)
df["last_week"] = df.cnt.shift(7)
df["weekly_mean"] = df.cnt.shift(1).rolling(7).mean()
data = df.dropna().copy()
features = ["weekday","holiday","workingday","mnth","yesterday","last_week","weekly_mean"]
train, test = data.iloc[:-90], data.iloc[-90:]
assert train.dteday.max() < test.dteday.min()
print(test.dteday.min(), test.dteday.max())"""),
("## 4 · Compare with a simple rule\n\nFit a fixed forest on earlier dates only. Each day we receive the previous actual count. This simulates a daily refresh. It cannot forecast all 90 days at once.", """from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
model = RandomForestRegressor(n_estimators=100, min_samples_leaf=4, random_state=7)
model.fit(train[features], train.cnt)
report = test[["dteday","cnt","last_week"]].copy()
report["prediction"] = model.predict(test[features])
for column in ["last_week","prediction"]:
    print(column, "MAE in rentals", round(mean_absolute_error(report.cnt, report[column]), 2))
report.to_csv("rentals-holdout.csv", index=False)
report.set_index("dteday")[["cnt","prediction"]].plot()"""),
("## 5 · Release decision\n\nInspect the largest errors. Averages can hide days with sharp demand drops. Recommend keeping the baseline if it wins. For a pilot, schedule a nightly batch after counts close and flag missing data before forecasting. Publish a dependency list, dates, plot and both MAEs.\n\n**Portfolio line** · Evaluated one-day rental forecasts against a seasonal baseline on a chronological 90-day holdout.", """report["absolute_error"] = (report.cnt - report.prediction).abs()
print(report.nlargest(5,"absolute_error"))""")])
project("bike-monitor", "Monitor a demand model", "When should an operations team pause its forecast? Produce a reproducible weekly release report and a fallback policy. மாதிரியின் பிழை அதிகரித்தால் எப்போது பழைய முறைக்குத் திரும்ப வேண்டும்?", bike_credit, [
("## 1 · Load the original archive",bikes), load,
("## 3 · Build a walk-forward evaluation\n\nKeep 12 weeks for simulation. Each prediction can use the previous day’s actual. Fit once per week with expanding history. Record a baseline for exactly the same dates.", """from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error
df["lag1"] = df.cnt.shift(1)
df["lag7"] = df.cnt.shift(7)
data = df.dropna()
columns = ["lag1", "lag7", "workingday", "holiday"]
rows = []
for start in range(len(data)-84, len(data), 7):
    train, week = data.iloc[:start], data.iloc[start:start+7]
    assert train.dteday.max() < week.dteday.min() and len(week) == 7
    model = make_pipeline(StandardScaler(), Ridge(alpha=1))
    model.fit(train[columns], train.cnt)
    pred = model.predict(week[columns]).clip(min=0)
    rows.append([week.dteday.iloc[0], mean_absolute_error(week.cnt, pred),
                 mean_absolute_error(week.cnt, week.lag7)])
scores = pd.DataFrame(rows, columns=["start","model","baseline"])
print(scores.round(2))"""),
("## 4 · Make the decision after outcomes arrive\n\nFor this exercise, use last week’s rule next week if the model lost both of the previous two weeks. Shift the decision one week to prevent hindsight. Compare against deploying either candidate unconditionally.", """lost = scores.model > scores.baseline
scores["fallback"] = lost.rolling(2).sum().eq(2).shift(1, fill_value=False)
scores["policy"] = scores.model.where(~scores.fallback, scores.baseline)
assert not scores.fallback.iloc[:2].any()
print(scores[["model","baseline","policy"]].mean().round(2))
scores.to_csv("weekly-monitor.csv", index=False)
scores.plot(x="start", y=["model","baseline","policy"], ylabel="Weekly MAE")"""),
("## 5 · Deliver a runbook\n\nRun the report on Monday after verifying seven new outcomes, using versioned inputs and model settings. Log which model produced each prediction. Simulate a missing day to confirm the date check stops the job. Keep the prior model version and get an operator to review a rollback. Reserve fresh dates before choosing a policy in production.\n\n**Portfolio line** · Built a walk-forward model monitor and compared a delayed fallback policy across twelve weekly windows.", None)])
