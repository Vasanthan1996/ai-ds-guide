// Companion cells use only datasets already distributed with this textbook.
function dataset(file) {
  return (
    `from pathlib import Path
import pandas as pd
filename = "` +
    file +
    `"
source = next((p for p in [Path(filename), Path("static/data") / filename] if p.exists()),
              "https://raw.githubusercontent.com/Vasanthan1996/ai-ds-guide/main/static/data/" + filename)
raw = pd.read_csv(source)
print(raw.shape)
print(raw.head())`
  )
}

export function caseStudies(course, add) {
  if (course === '10') {
    add(`## Classroom · Inspect 2,025 customer rows

[Download the textbook CSV](https://ai-ds-guide.vercel.app/data/customers_churn.csv). The next cell reads a local copy or loads the same file from GitHub.

நான்கு வரிகளில் பார்த்ததைப் பெரிய அட்டவணையிலும் செய்வோம். முதலில் தலைப்புகளைப் பாருங்கள். மாதக் கட்டணமும் இதுவரை செலுத்திய மொத்தத் தொகையும் ஒரே தகவலா? எந்த நிரலில் காலி இருக்கும் என்று நினைக்கிறீர்கள்?

**Predict** · Do you expect a total charge to be text? Inspect the first rows and types before changing anything.`)
    add(dataset('customers_churn.csv'), true)
    add(
      `print(raw.dtypes)
print(raw.isna().sum())
print("Repeated rows:", raw.duplicated().sum())
cells = raw.total_charges.astype("string").str.strip()
print("Empty after trimming:", int(cells.eq("").sum()))
print(raw.loc[cells.eq(""), ["tenure_months","monthly_charges","total_charges"]].head())`,
      true,
    )
    add(`**Pause** · We saw 25 exact repeats and 23 whitespace-only totals in the raw export. isna checks missing values. It can miss an ordinary space.

கண்ணுக்கு வெற்றிடமாகத் தெரிந்தாலும் அங்கே ஒரு இடைவெளி இருக்கலாம். முதலில் ஓரத்து இடைவெளிகளை நீக்கினோம். இப்போது எண்களாக மாற்றுவோம். மாற்ற முடியாத ஒவ்வொரு மதிப்பையும் தனியாகச் சோதிப்போம்.

Here a row represents one customer snapshot. Confirm that dropping exact repeats leaves one row per customer. Preserve the reason for a blank. Check the tenure before assuming any amount is zero. These are teaching data.`)
    add(
      `customers = raw.drop_duplicates().copy()
assert customers.customer_id.is_unique
text = customers.total_charges.astype("string").str.strip()
values = pd.to_numeric(text, errors="coerce")
unexpected = values.isna() & text.ne("").fillna(False)
assert not unexpected.any(), text[unexpected].unique()
customers["total_missing"] = values.isna()
customers["total_charges"] = values
print(customers.groupby("total_missing").tenure_months.agg(["count","min","max"]))`,
      true,
    )
    add(`## Fit only on the training sample

ஒரே வாடிக்கையாளர் இரு பகுதிகளிலும் வந்தால் சோதனை நியாயமாக இருக்காது. பிரித்த பிறகு பயிற்சிப் பகுதியிலிருந்து மட்டும் நடுமதிப்பையும் எல்லைகளையும் கணக்கிடுவோம்.

Split by customer after checking uniqueness. Hold out one fifth. Keep the missingness indicator and learn the median on training rows. Treat this as one candidate policy to compare later.`)
    add(
      `from sklearn.model_selection import train_test_split
train, test = train_test_split(customers, test_size=0.2, random_state=42, stratify=customers.churned)
assert set(train.customer_id).isdisjoint(test.customer_id)
middle = train.total_charges.median()
filled = test.total_charges.fillna(middle)
print("Training median:", middle)
print("Test blanks before and after:", test.total_charges.isna().sum(), filled.isna().sum())
assert filled.notna().all()`,
      true,
    )
    add(`## Inspect the three columns one at a time

For each training column compute the middle 50% span. Apply the fences to held-out rows. A record outside either fence needs investigation. Keep the original values.

முதல் நிரலில் மட்டும் எல்லை மீறும் மதிப்புகளைப் பார்த்தோம். இப்போது அதே சோதனையை மூன்று நிரல்களுக்கும் செய்வோம். ஒவ்வொரு நிரலுக்கும் எல்லை மாறும். காரணம் என்ன?`)
    add(
      `for col in ["monthly_charges", "total_charges", "tenure_months"]:
    q1, q3 = train[col].quantile([0.25, 0.75])
    gap = q3 - q1
    low, high = q1 - 1.5 * gap, q3 + 1.5 * gap
    flag = test[col].notna() & ~test[col].between(low, high)
    print(col, "fences", round(low, 2), round(high, 2), "flagged", int(flag.sum()))
    print(test.loc[flag, [col, "plan"]].head())`,
      true,
    )
    add(
      `**Independent task** · Replace the multiplier 1.5 with 2. Keep the same split. Which flags disappeared? A wider fence can only remove flags or leave them unchanged. Explain why removing every expensive plan could distort a churn study.`,
    )
  }
  if (course === '11') {
    add(`## Classroom · Validate a house-price model

[Download the textbook CSV](https://ai-ds-guide.vercel.app/data/house_prices.csv). Use these practice prices in lakhs to compare two models. This is an educational regression exercise.

ஒரு வீட்டின் பரப்பளவு மட்டும் பார்த்து விலை சொல்ல முடியுமா? முதலில் எல்லா வீடுகளுக்கும் ஒரே விலை என்று சொல்லிப் பார்ப்போம். அடுத்து பரப்பளவையும் அறைகளின் எண்ணிக்கையையும் சேர்ப்போம்.`)
    add(dataset('house_prices.csv'), true)
    add(
      `from sklearn.model_selection import train_test_split
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
work = raw.drop_duplicates().dropna(subset=["price_lakh"])
features = ["area_sqft","bedrooms","age_years","metro_distance_km"]
X_train, X_test, y_train, y_test = train_test_split(
    work[features], work.price_lakh, test_size=0.2, random_state=42)
print(X_train.shape, X_test.shape)
print(X_train.head())`,
      true,
    )
    add(`**Pause** · Which column must never be an input? Keep price_lakh exclusively in the target. Fit preprocessing separately inside each model. Give models the same test rows.

சோதனைத் தொகுப்பின் விடைகளைப் பயிற்சியில் சேர்க்கக்கூடாது. மூன்று முறைக்கும் ஒரே வீடுகளைப் பயன்படுத்தினால்தான் பிழையை ஒப்பிட முடியும்.`)
    add(
      `for name, estimator in [("Median",DummyRegressor(strategy="median")),
                         ("Linear",LinearRegression()), ("Ridge",Ridge(alpha=1))]:
    pipe = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), estimator)
    pipe.fit(X_train, y_train)
    pred = pipe.predict(X_test)
    print(name)
    print(pd.DataFrame({"actual":y_test, "predicted":pred}).head().round(2))
    mae = mean_absolute_error(y_test, pred)
    rmse = mean_squared_error(y_test, pred) ** 0.5
    print("MAE (lakh)", round(mae, 3), "RMSE (lakh)", round(rmse, 3), "R²", round(r2_score(y_test,pred),3))
    assert rmse + 1e-9 >= mae`,
      true,
    )
    add(`**Explain the result** · Why can a large error affect RMSE more than MAE? RMSE squares each error before averaging. A single large miss can dominate. R² compares total squared error with a reference based on the test mean. It can be negative. To tune Ridge use cross-validation inside the training data and reserve fresh holdout rows for final reporting.

**Practice** · Use only area_sqft, keep the split fixed and repeat the comparison. Report the change in MAE in lakhs. Explain why a random split of this practice file cannot prove performance on future sales.`)
  }
}
