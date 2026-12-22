"""Build the course's attributed data extract from the UCI Bike Sharing archive."""

import csv
import sys
from datetime import date, timedelta
from pathlib import Path
from zipfile import ZipFile
from io import TextIOWrapper

with ZipFile(sys.argv[1]) as archive:
    days = list(csv.DictReader(TextIOWrapper(archive.open("day.csv"))))
assert len(days) == 731
target = Path("static/studio/bike-days.csv")
with target.open("w", newline="") as out:
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow("id,ride_date,workday,casual,members,rides".split(","))
    for i, row in enumerate(days, 1):
        assert row["dteday"] == str(date(2011, 1, 1) + timedelta(days=i - 1))
        assert int(row["cnt"]) == int(row["casual"]) + int(row["registered"])
        writer.writerow(
            [
                i,
                row["dteday"],
                row["workingday"],
                row["casual"],
                row["registered"],
                row["cnt"],
            ]
        )
