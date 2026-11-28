"""Generate the fictional Kaveri Analytics HRMS extract used by the agent modules (Part 10).

Writes static/data/hrms_employees.csv — 24 employees with grades, managers, locations and leave balances.
Run: python scripts/data/make_hrms.py
"""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "static" / "data" / "hrms_employees.csv"

rows = [
    # emp_id, name, department, grade, manager_id, location, join_date, CL, SL, EL
    ("KA-1001", "Meenakshi Sundaram", "Leadership", "G8", "", "Chennai", "2014-06-02", 9, 10, 30),
    ("KA-1002", "Arvind Krishnan", "Data Science", "G7", "KA-1001", "Chennai", "2015-01-12", 6, 8, 27),
    ("KA-1003", "Farah Siddiqui", "Engineering", "G7", "KA-1001", "Bengaluru", "2016-03-21", 10, 10, 30),
    ("KA-1004", "Rajesh Iyer", "Finance", "G6", "KA-1001", "Chennai", "2017-08-01", 4, 9, 22),
    ("KA-1005", "Lakshmi Narayanan", "People & HR", "G6", "KA-1001", "Chennai", "2018-02-15", 8, 10, 25),
    ("KA-1011", "Karthik Raja", "Data Science", "G5", "KA-1002", "Chennai", "2019-07-08", 3, 6, 19),
    ("KA-1012", "Sneha Pillai", "Data Science", "G5", "KA-1002", "Coimbatore", "2020-01-06", 7, 10, 16),
    ("KA-1013", "Mohammed Irfan", "Engineering", "G5", "KA-1003", "Bengaluru", "2019-11-18", 5, 7, 21),
    ("KA-1014", "Divya Menon", "Engineering", "G5", "KA-1003", "Bengaluru", "2020-09-14", 11, 10, 14),
    ("KA-1021", "Vignesh Kumar", "Finance", "G4", "KA-1004", "Chennai", "2021-04-05", 6, 8, 12),
    ("KA-1022", "Anitha Raj", "People & HR", "G4", "KA-1005", "Puducherry", "2021-06-21", 9, 10, 13),
    ("KA-1031", "Harish Babu", "Data Science", "G4", "KA-1011", "Chennai", "2022-01-10", 2, 5, 9),
    ("KA-1032", "Nandhini Selvam", "Data Science", "G3", "KA-1011", "Puducherry", "2022-08-16", 8, 10, 8),
    ("KA-1033", "Suresh Babu", "Engineering", "G3", "KA-1013", "Bengaluru", "2023-02-01", 12, 10, 6),
    ("KA-1034", "Revathi Shankar", "Engineering", "G3", "KA-1013", "Bengaluru", "2023-03-13", 0, 4, 7),
    ("KA-1041", "Gokul Prakash", "Data Science", "G3", "KA-1012", "Coimbatore", "2023-07-03", 5, 9, 5),
    ("KA-1042", "Priya Raman", "Data Science", "G3", "KA-1011", "Chennai", "2023-09-11", 7, 10, 11),
    ("KA-1043", "Abdul Rahman", "Engineering", "G2", "KA-1014", "Bengaluru", "2024-01-08", 10, 10, 4),
    ("KA-1044", "Keerthana Vasu", "Finance", "G2", "KA-1021", "Chennai", "2024-06-17", 6, 10, 3),
    ("KA-1045", "Bala Murugan", "Data Science", "G2", "KA-1012", "Coimbatore", "2024-07-01", 4, 8, 3),
    ("KA-1046", "Shalini Joseph", "People & HR", "G2", "KA-1022", "Puducherry", "2025-01-06", 12, 10, 2),
    ("KA-1047", "Ramesh Chandran", "Engineering", "G1", "KA-1014", "Bengaluru", "2025-07-14", 10, 10, 1),
    ("KA-1048", "Aishwarya Ganesh", "Data Science", "G1", "KA-1031", "Chennai", "2026-02-02", 11, 10, 0),
    ("KA-1049", "Tamilselvan R", "Finance", "G1", "KA-1021", "Chennai", "2026-05-18", 12, 10, 0),
]
cols = ["emp_id", "name", "department", "grade", "manager_id", "location", "join_date", "cl_balance", "sl_balance", "el_balance"]
df = pd.DataFrame(rows, columns=cols)
df.insert(2, "email", df["name"].str.lower().str.replace(r"[^a-z ]", "", regex=True).str.replace(" ", ".") + "@kaveri-analytics.example")
OUT.parent.mkdir(parents=True, exist_ok=True)
df.to_csv(OUT, index=False)
print(f"wrote {OUT.relative_to(ROOT)} ({len(df)} employees)")
