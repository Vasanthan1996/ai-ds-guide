"""Generate the guide's sample datasets into static/data/ (deterministic, seed-based).

Run:  python3 scripts/data/make_datasets.py

Every dataset is synthetic but built with realistic relationships and realistic
data-quality problems, so the cleaning / modelling lessons behave like real projects.
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd

OUT = Path(__file__).resolve().parents[2] / "static" / "data"
OUT.mkdir(parents=True, exist_ok=True)
SNAPSHOT = pd.Timestamp("2025-07-01")


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


# ---------------------------------------------------------------------------
# 1) customers_churn.csv — subscription churn with messy, real-world problems
# ---------------------------------------------------------------------------
def make_churn(n: int = 2000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    cities = ["Chennai", "Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Pune", "Kolkata"]
    city = rng.choice(cities, n, p=[0.22, 0.2, 0.16, 0.14, 0.12, 0.09, 0.07])
    plan = rng.choice(["Basic", "Standard", "Premium"], n, p=[0.45, 0.35, 0.2])
    contract = rng.choice(["Monthly", "Quarterly", "Yearly"], n, p=[0.55, 0.2, 0.25])
    signup = SNAPSHOT - pd.to_timedelta(rng.integers(0, 6 * 365 + 180, n), unit="D")
    tenure = ((SNAPSHOT - signup).days // 30).astype(int)
    age = rng.normal(38, 11, n).clip(18, 75).round()
    gender = rng.choice(["Male", "Female"], n, p=[0.54, 0.46])
    base = pd.Series(plan).map({"Basic": 399, "Standard": 749, "Premium": 1249}).to_numpy()
    monthly = (base + rng.normal(0, 60, n)).round(0)
    total = (monthly * tenure * rng.uniform(0.95, 1.05, n)).round(2)
    satisfaction = rng.choice([1, 2, 3, 4, 5], n, p=[0.08, 0.14, 0.3, 0.3, 0.18]).astype(float)
    tickets = rng.poisson(np.clip(3.2 - 0.55 * satisfaction, 0.2, None))
    last_login = rng.exponential(np.where(satisfaction <= 2, 25, 9)).round()
    payment = rng.choice(["UPI", "Credit Card", "Debit Card", "Net Banking", "Wallet"], n,
                         p=[0.38, 0.22, 0.18, 0.12, 0.1])

    z = (-1.75 + 1.3 * (contract == "Monthly") - 0.9 * (contract == "Yearly")
         - 0.035 * tenure + 0.32 * tickets - 0.45 * (satisfaction - 3)
         + 0.035 * last_login + 0.0006 * (monthly - 700) + 0.25 * (payment == "Wallet")
         + rng.normal(0, 0.4, n))
    churned = np.where(rng.random(n) < sigmoid(z), "Yes", "No")

    df = pd.DataFrame({
        "customer_id": [f"C{10001 + i}" for i in range(n)],
        "signup_date": signup.strftime("%Y-%m-%d"),
        "age": age, "gender": gender, "city": city, "plan": plan, "contract": contract,
        "tenure_months": tenure, "monthly_charges": monthly, "total_charges": total.astype(str),
        "support_tickets": tickets, "last_login_days": last_login, "payment_method": payment,
        "satisfaction": satisfaction, "churned": churned,
    })

    # ---- inject realistic data-quality problems ----
    idx = rng.choice(n, int(0.06 * n), replace=False)             # 6% missing age (MCAR)
    df.loc[idx, "age"] = np.nan
    low_engaged = df.index[df["last_login_days"] > 20]             # satisfaction missing more for disengaged users (MAR)
    df.loc[rng.choice(low_engaged, int(0.45 * len(low_engaged)), replace=False), "satisfaction"] = np.nan
    df.loc[rng.choice(n, int(0.06 * n), replace=False), "satisfaction"] = np.nan
    df.loc[df["tenure_months"] == 0, "total_charges"] = " "        # blank strings for brand-new customers
    df.loc[rng.choice(n, 3, replace=False), "age"] = 999           # data-entry errors
    df.loc[rng.choice(n, 5, replace=False), "monthly_charges"] *= 10   # extra zero typed
    messy = rng.choice(n, int(0.05 * n), replace=False)            # inconsistent city labels
    df.loc[messy, "city"] = [rng.choice([c.lower(), c.upper(), f" {c} ", f"{c} "]) for c in df.loc[messy, "city"]]
    df.loc[rng.choice(n, 30, replace=False), "gender"] = rng.choice(["M", "F", "male", "female"], 30)
    dmy = rng.choice(n, 40, replace=False)                         # a few dates typed day-first
    df.loc[dmy, "signup_date"] = pd.to_datetime(df.loc[dmy, "signup_date"]).dt.strftime("%d/%m/%Y")
    dups = df.sample(25, random_state=seed)                        # exact duplicate rows
    df = pd.concat([df, dups]).sample(frac=1, random_state=seed).reset_index(drop=True)
    return df


def clean_churn(raw: pd.DataFrame) -> pd.DataFrame:
    """Exactly the cleaning steps taught in module 4.1 (kept in sync with the lesson)."""
    df = raw.drop_duplicates().copy()
    df["city"] = df["city"].str.strip().str.title()
    df["gender"] = df["gender"].str.strip().str.lower().map({"m": "Male", "male": "Male", "f": "Female", "female": "Female"})
    iso = pd.to_datetime(df["signup_date"], format="%Y-%m-%d", errors="coerce")
    dmy = pd.to_datetime(df["signup_date"], format="%d/%m/%Y", errors="coerce")
    df["signup_date"] = iso.fillna(dmy)
    df["total_charges"] = pd.to_numeric(df["total_charges"], errors="coerce")
    df.loc[df["tenure_months"] == 0, "total_charges"] = 0.0
    df.loc[~df["age"].between(18, 100), "age"] = np.nan
    plan_median = df.groupby("plan")["monthly_charges"].transform("median")
    typo = df["monthly_charges"] > 5 * plan_median
    df.loc[typo, "monthly_charges"] = df.loc[typo, "monthly_charges"] / 10
    df["churned"] = (df["churned"] == "Yes").astype(int)
    return df.reset_index(drop=True)


# ---------------------------------------------------------------------------
# 2) house_prices.csv — Chennai apartments (regression)
# ---------------------------------------------------------------------------
def make_houses(n: int = 1200, seed: int = 7) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rate = {"Adyar": 14500, "Anna Nagar": 13800, "T Nagar": 15500, "Velachery": 9800, "OMR": 7600,
            "Porur": 7200, "Tambaram": 5600, "Sholinganallur": 8300}
    locality = rng.choice(list(rate), n, p=[0.11, 0.12, 0.08, 0.15, 0.17, 0.12, 0.13, 0.12])
    area = rng.lognormal(np.log(1100), 0.33, n).clip(380, 4200).round(-1)
    bedrooms = np.clip(np.round(area / 480 + rng.normal(0, 0.45, n)), 1, 5).astype(int)
    bathrooms = np.clip(bedrooms - rng.integers(0, 2, n), 1, 5).astype(float)
    age = rng.gamma(2.2, 4.5, n).clip(0, 45).round()
    total_floors = rng.choice([4, 5, 7, 10, 14, 20], n, p=[0.25, 0.2, 0.2, 0.15, 0.12, 0.08])
    floor = np.array([rng.integers(0, f + 1) for f in total_floors])
    metro_km = rng.gamma(2, 1.6, n).round(1)
    parking = rng.choice(["Yes", "No"], n, p=[0.72, 0.28])
    furnishing = rng.choice(["Unfurnished", "Semi-furnished", "Fully furnished"], n, p=[0.45, 0.4, 0.15])
    per_sqft = pd.Series(locality).map(rate).to_numpy()
    price = (area * per_sqft
             * (1 - 0.009 * age)
             * (1 + 0.012 * np.minimum(floor, 10))
             * (1 - 0.025 * np.minimum(metro_km, 10))
             * np.where(parking == "Yes", 1.05, 1.0)
             * pd.Series(furnishing).map({"Unfurnished": 1.0, "Semi-furnished": 1.04, "Fully furnished": 1.1}).to_numpy()
             * rng.lognormal(0, 0.08, n)) / 1e5                    # ₹ lakh
    df = pd.DataFrame({"locality": locality, "area_sqft": area, "bedrooms": bedrooms, "bathrooms": bathrooms,
                       "age_years": age, "floor": floor, "total_floors": total_floors,
                       "metro_distance_km": metro_km, "parking": parking, "furnishing": furnishing,
                       "price_lakh": price.round(2)})
    df.loc[rng.choice(n, 25, replace=False), "bathrooms"] = np.nan
    df.loc[rng.choice(n, 40, replace=False), "age_years"] = np.nan
    lux = rng.choice(n, 6, replace=False)                           # a handful of luxury penthouses
    df.loc[lux, "area_sqft"] = rng.choice([4800, 5200, 6100, 7400], 6)
    df.loc[lux, ["bedrooms", "bathrooms"]] = [5, 5]
    df.loc[lux, "price_lakh"] = (df.loc[lux, "area_sqft"] * rng.uniform(18500, 23500, 6) / 1e5).round(2)
    df.loc[rng.choice(n, 2, replace=False), "area_sqft"] = 55     # typo: 55 instead of 550
    return df


# ---------------------------------------------------------------------------
# 3) card_transactions.csv — fraud detection (~1.5% positive class)
# ---------------------------------------------------------------------------
def make_fraud(n: int = 20000, seed: int = 11) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    is_fraud = (rng.random(n) < 0.015).astype(int)
    # ~35% of frauds are "sophisticated": they look like normal spending
    looks_fraud = (is_fraud == 1) & (rng.random(n) > 0.35)
    cats = ["grocery", "fuel", "restaurant", "electronics", "travel", "online_shopping", "utilities"]
    normal_p = [0.26, 0.14, 0.18, 0.07, 0.06, 0.2, 0.09]
    fraud_p = [0.1, 0.06, 0.1, 0.22, 0.14, 0.33, 0.05]
    category = np.where(looks_fraud, rng.choice(cats, n, p=fraud_p), rng.choice(cats, n, p=normal_p))
    amount = np.where(looks_fraud, rng.lognormal(np.log(3200), 1.0, n), rng.lognormal(np.log(1100), 0.95, n)).round(2)
    night = np.r_[np.full(6, 1.0), np.full(18, 0.0)]
    p_fraud_hour = 0.55 * night / 6 + 0.45 * (1 - night) / 18
    p_legit_hour = 0.04 * night / 6 + 0.96 * (1 - night) / 18
    hour = np.where(looks_fraud, rng.choice(24, n, p=p_fraud_hour), rng.choice(24, n, p=p_legit_hour))
    distance = np.where(looks_fraud, rng.gamma(1.6, 16, n), rng.gamma(1.5, 6, n)).round(1)
    international = np.where(looks_fraud, rng.random(n) < 0.14, rng.random(n) < 0.03).astype(int)
    tx_24h = np.where(looks_fraud, rng.poisson(3.3, n), rng.poisson(2, n))
    card_age = np.where(looks_fraud, rng.gamma(2, 11, n), rng.gamma(3, 14, n)).round()
    avg_30d = (amount / np.where(looks_fraud, rng.uniform(0.9, 4.5, n), rng.uniform(0.5, 1.8, n))).round(2)
    popularity = 1 / np.arange(1, 401) ** 0.8                       # 400 merchants, a few very popular
    popularity /= popularity.sum()
    merchant = rng.choice(400, n, p=popularity)
    risky = rng.choice(np.arange(40, 400), 15, replace=False)      # 15 compromised merchants
    from_risky = (is_fraud == 1) & (rng.random(n) < 0.45)
    merchant[from_risky] = rng.choice(risky, from_risky.sum())
    merchant_id = np.char.add("M", (merchant + 1000).astype(str))
    return pd.DataFrame({"transaction_id": [f"T{500000 + i}" for i in range(n)], "amount": amount,
                         "hour": hour, "merchant_id": merchant_id, "merchant_category": category,
                         "distance_from_home_km": distance, "is_international": international,
                         "tx_last_24h": tx_24h, "card_age_months": card_age, "avg_amount_30d": avg_30d,
                         "is_fraud": is_fraud})


# ---------------------------------------------------------------------------
# 4) mall_customers.csv — customer segmentation (clustering)
# ---------------------------------------------------------------------------
def make_mall(seed: int = 3) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    segments = [  # (size, age, income ₹ lakh, spending score, visits/month, online share)
        (130, (45, 9), (4.5, 1.2), (22, 8), (2.0, 0.8), (0.25, 0.10)),    # budget-conscious
        (110, (24, 4), (5.0, 1.3), (78, 9), (6.5, 1.5), (0.60, 0.12)),    # young trend-seekers
        (170, (38, 10), (11.0, 2.0), (50, 8), (4.0, 1.0), (0.40, 0.12)),  # mainstream
        (90, (48, 8), (21.0, 3.5), (20, 8), (1.5, 0.6), (0.30, 0.10)),    # affluent but careful
        (100, (33, 6), (22.0, 3.5), (82, 7), (7.0, 1.5), (0.55, 0.12)),   # premium spenders
    ]
    rows = []
    for size, age, inc, score, visits, online in segments:
        rows.append(pd.DataFrame({
            "age": rng.normal(*age, size).clip(18, 70).round(),
            "annual_income_lakh": rng.normal(*inc, size).clip(1.5, 40).round(1),
            "spending_score": rng.normal(*score, size).clip(1, 100).round(),
            "visits_per_month": rng.normal(*visits, size).clip(0.5, 12).round(1),
            "online_share": rng.normal(*online, size).clip(0, 1).round(2),
        }))
    df = pd.concat(rows).sample(frac=1, random_state=seed).reset_index(drop=True)
    df.insert(0, "customer_id", [f"MC{1001 + i}" for i in range(len(df))])
    return df


# ---------------------------------------------------------------------------
# 5) grocery_baskets.csv — market-basket analysis (long format: one row per item)
# ---------------------------------------------------------------------------
def make_baskets(n: int = 3000, seed: int = 5) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    base = {"milk": 0.42, "bread": 0.38, "eggs": 0.25, "rice": 0.22, "dal": 0.15, "tea": 0.2, "coffee": 0.12,
            "sugar": 0.14, "biscuits": 0.18, "onions": 0.3, "tomatoes": 0.28, "chips": 0.12, "soft drink": 0.1,
            "pasta": 0.06, "bananas": 0.2, "curd": 0.18, "detergent": 0.08, "diapers": 0.05}
    rules = [("bread", "butter", 0.45), ("bread", "jam", 0.2), ("tea", "biscuits", 0.45), ("tea", "sugar", 0.3),
             ("rice", "dal", 0.55), ("chips", "soft drink", 0.6), ("pasta", "pasta sauce", 0.7),
             ("pasta sauce", "cheese", 0.45), ("diapers", "baby wipes", 0.6), ("onions", "tomatoes", 0.5),
             ("milk", "bread", 0.25), ("coffee", "milk", 0.4)]
    rows = []
    for tid in range(n):
        basket = {item for item, prob in base.items() if rng.random() < prob}
        for _ in range(2):                                   # apply association rules twice (chains)
            for a, b, prob in rules:
                if a in basket and rng.random() < prob:
                    basket.add(b)
        if not basket:
            basket = {rng.choice(list(base))}
        rows += [(f"B{100001 + tid}", item) for item in sorted(basket)]
    return pd.DataFrame(rows, columns=["transaction_id", "item"])


# ---------------------------------------------------------------------------
# 6) daily_sales.csv — store sales time series (3 years)
# ---------------------------------------------------------------------------
def make_sales(seed: int = 21) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    dates = pd.date_range("2022-01-01", "2024-12-31", freq="D")
    t = np.arange(len(dates))
    trend = 400 + 0.18 * t                                              # slow growth
    weekly = np.array([0.92, 0.9, 0.93, 0.97, 1.05, 1.22, 1.15])[dates.dayofweek]   # Mon..Sun
    yearly = 1 + 0.08 * np.sin(2 * np.pi * (dates.dayofyear - 80) / 365.25)
    promo = (rng.random(len(dates)) < 0.08).astype(int)
    holiday = pd.Series("", index=dates)
    for d, name in [("2022-01-14", "Pongal"), ("2023-01-15", "Pongal"), ("2024-01-15", "Pongal"),
                    ("2022-10-24", "Diwali"), ("2023-11-12", "Diwali"), ("2024-10-31", "Diwali"),
                    ("2022-12-25", "Christmas"), ("2023-12-25", "Christmas"), ("2024-12-25", "Christmas")]:
        holiday[pd.Timestamp(d)] = name
    festive = np.zeros(len(dates))
    for i, d in enumerate(dates):                                        # pre-festival shopping ramp
        for fd in holiday[holiday != ""].index:
            gap = (fd - d).days
            if 0 <= gap <= 6:
                festive[i] = max(festive[i], 0.6 * (1 - gap / 7))
    sales = trend * weekly * yearly * (1 + 0.25 * promo) * (1 + festive) * rng.lognormal(0, 0.06, len(dates))
    df = pd.DataFrame({"date": dates.strftime("%Y-%m-%d"), "sales": sales.round().astype(int),
                       "promo": promo, "holiday": holiday.to_numpy()})
    return df


if __name__ == "__main__":
    churn = make_churn()
    for name, frame in [("customers_churn", churn), ("customers_churn_clean", clean_churn(churn)),
                        ("house_prices", make_houses()), ("card_transactions", make_fraud()),
                        ("mall_customers", make_mall()), ("grocery_baskets", make_baskets()),
                        ("daily_sales", make_sales())]:
        path = OUT / f"{name}.csv"
        frame.to_csv(path, index=False)
        print(f"{path.relative_to(OUT.parents[1])}: {frame.shape[0]:,} rows × {frame.shape[1]} cols")
