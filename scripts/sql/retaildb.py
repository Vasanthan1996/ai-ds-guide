#!/usr/bin/env python3
"""
RetailDB — the sample database used throughout Part 2 (SQL Server).

Single source of truth for the data:
  * `python3 scripts/sql/retaildb.py` writes static/sql/RetailDB.sql — a T-SQL script students run in SSMS
  * scripts/run_code.py imports `duckdb_setup()` to execute the notes' queries against identical data
"""
from __future__ import annotations

from pathlib import Path

DEPARTMENTS = [  # DeptID, DeptName, Location
    (1, "Data Science", "Chennai"),
    (2, "Sales", "Mumbai"),
    (3, "Engineering", "Bengaluru"),
    (4, "HR", "Chennai"),
    (5, "Finance", "Delhi"),          # no employees → outer-join demos
]

EMPLOYEES = [  # EmpID, FullName, DeptID, ManagerID, JobTitle, Salary, HireDate, Email
    (101, "Lakshmi Narayanan", 3, None, "CTO", 250000, "2015-04-01", "lakshmi@retail.in"),
    (102, "Arjun Mehta", 1, 101, "Lead Data Scientist", 180000, "2018-07-15", "arjun@retail.in"),
    (103, "Priya Sharma", 1, 102, "Data Scientist", 120000, "2021-02-01", "priya@retail.in"),
    (104, "Karthik Raja", 1, 102, "Data Analyst", 85000, "2022-06-20", None),
    (105, "Sneha Iyer", 2, 101, "Sales Manager", 140000, "2017-09-10", "sneha@retail.in"),
    (106, "Rahul Verma", 2, 105, "Sales Executive", 65000, "2023-01-09", "rahul@retail.in"),
    (107, "Divya Nair", 2, 105, "Sales Executive", 68000, "2022-11-14", None),
    (108, "Mohammed Irfan", 3, 101, "ML Engineer", 135000, "2020-03-23", "irfan@retail.in"),
    (109, "Anitha Kumar", 4, 101, "HR Manager", 95000, "2019-05-06", "anitha@retail.in"),
    (110, "Vikram Singh", None, 101, "Intern", 25000, "2025-06-02", None),   # no department
]

CUSTOMERS = [  # CustomerID, FullName, City, Segment, JoinDate, Email
    (1, "Asha Reddy", "Chennai", "Consumer", "2023-01-15", "asha.r@mail.com"),
    (2, "Ravi Shankar", "Bengaluru", "Corporate", "2023-03-02", "ravi@techcorp.in"),
    (3, "Meena Krishnan", "Chennai", "Small Business", "2023-05-20", "meena@kmstores.in"),
    (4, "John Mathew", "Kochi", "Consumer", "2023-08-11", None),
    (5, "Fatima Sheikh", "Mumbai", "Corporate", "2024-01-05", "fatima@finserv.in"),
    (6, "Suresh Babu", None, "Consumer", "2024-02-18", "suresh.b@mail.com"),
    (7, "Kavya Menon", "Bengaluru", "Consumer", "2024-07-30", "kavya.m@mail.com"),
    (8, "Imran Khan", "Delhi", "Small Business", "2025-01-12", "imran@khantraders.in"),   # no orders
]

PRODUCTS = [  # ProductID, ProductName, Category, UnitPrice, IsActive
    (1, "Laptop Pro 14", "Electronics", 72000, 1),
    (2, "Wireless Mouse", "Electronics", 899, 1),
    (3, "Noise-Cancelling Headphones", "Electronics", 8999, 1),
    (4, "Ergonomic Chair", "Furniture", 15500, 1),
    (5, "Standing Desk", "Furniture", 32000, 1),
    (6, "Notebook Pack (5)", "Stationery", 350, 1),
    (7, "Fountain Pen", "Stationery", 1250, 0),       # discontinued, never ordered
]

ORDERS = [  # OrderID, CustomerID, EmpID (sales rep), OrderDate, Status
    (1001, 1, 106, "2025-01-05", "Delivered"),
    (1002, 2, 107, "2025-01-18", "Delivered"),
    (1003, 1, 106, "2025-02-02", "Delivered"),
    (1004, 3, 107, "2025-02-14", "Delivered"),
    (1005, 5, 105, "2025-03-03", "Delivered"),
    (1006, 4, 106, "2025-03-21", "Returned"),
    (1007, 2, 107, "2025-04-09", "Delivered"),
    (1008, 6, 106, "2025-04-27", "Cancelled"),
    (1009, 7, 107, "2025-05-15", "Delivered"),
    (1010, 5, 105, "2025-06-01", "Shipped"),
    (1011, 3, 106, "2025-06-19", "Placed"),
    (1012, 1, None, "2025-06-28", "Placed"),           # online order, no sales rep
]

ORDER_ITEMS = [  # OrderID, ProductID, Quantity, UnitPrice, Discount
    (1001, 1, 1, 72000, 0.05), (1001, 2, 2, 899, 0),
    (1002, 5, 2, 32000, 0.10), (1002, 4, 2, 15500, 0.10),
    (1003, 3, 1, 8999, 0), (1003, 6, 4, 350, 0),
    (1004, 6, 10, 350, 0.05), (1004, 2, 3, 899, 0),
    (1005, 1, 3, 72000, 0.08), (1005, 3, 3, 8999, 0.05),
    (1006, 4, 1, 15500, 0),
    (1007, 1, 2, 72000, 0.10), (1007, 2, 2, 899, 0),
    (1008, 3, 1, 8999, 0),
    (1009, 2, 1, 899, 0), (1009, 6, 2, 350, 0),
    (1010, 5, 1, 32000, 0.05), (1010, 4, 4, 15500, 0.05),
    (1011, 6, 6, 350, 0),
    (1012, 3, 2, 8999, 0.05),
]


# --------------------------------------------------------------------------- helpers
def _lit(v, unicode=False):
    if v is None:
        return "NULL"
    if isinstance(v, str):
        return ("N" if unicode else "") + "'" + v.replace("'", "''") + "'"
    return str(v)


def _rows(rows, unicode_cols=()):
    out = []
    for r in rows:
        out.append("(" + ", ".join(_lit(v, i in unicode_cols) for i, v in enumerate(r)) + ")")
    return ",\n    ".join(out)


# --------------------------------------------------------------------------- T-SQL script
def tsql_script() -> str:
    return f"""/* ==========================================================================
   RetailDB — sample database for "AI & Data Science Mastery", Part 2
   Run this whole script in SSMS (F5). It is safe to re-run: it drops and
   recreates the database.
   ========================================================================== */
USE master;
GO
IF DB_ID(N'RetailDB') IS NOT NULL
BEGIN
    ALTER DATABASE RetailDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE RetailDB;
END
GO
CREATE DATABASE RetailDB;
GO
USE RetailDB;
GO

CREATE TABLE dbo.Departments (
    DeptID    INT           NOT NULL PRIMARY KEY,
    DeptName  NVARCHAR(50)  NOT NULL UNIQUE,
    Location  NVARCHAR(50)  NOT NULL
);

CREATE TABLE dbo.Employees (
    EmpID     INT            NOT NULL PRIMARY KEY,
    FullName  NVARCHAR(100)  NOT NULL,
    DeptID    INT            NULL REFERENCES dbo.Departments(DeptID),
    ManagerID INT            NULL REFERENCES dbo.Employees(EmpID),
    JobTitle  NVARCHAR(60)   NOT NULL,
    Salary    DECIMAL(10,2)  NOT NULL CHECK (Salary > 0),
    HireDate  DATE           NOT NULL,
    Email     VARCHAR(120)   NULL
);

CREATE TABLE dbo.Customers (
    CustomerID INT            NOT NULL PRIMARY KEY,
    FullName   NVARCHAR(100)  NOT NULL,
    City       NVARCHAR(50)   NULL,
    Segment    VARCHAR(20)    NOT NULL DEFAULT 'Consumer'
               CHECK (Segment IN ('Consumer', 'Corporate', 'Small Business')),
    JoinDate   DATE           NOT NULL,
    Email      VARCHAR(120)   NULL
);

CREATE TABLE dbo.Products (
    ProductID   INT            NOT NULL PRIMARY KEY,
    ProductName NVARCHAR(100)  NOT NULL,
    Category    NVARCHAR(50)   NOT NULL,
    UnitPrice   DECIMAL(10,2)  NOT NULL CHECK (UnitPrice >= 0),
    IsActive    BIT            NOT NULL DEFAULT 1
);

CREATE TABLE dbo.Orders (
    OrderID    INT          NOT NULL PRIMARY KEY,
    CustomerID INT          NOT NULL REFERENCES dbo.Customers(CustomerID),
    EmpID      INT          NULL REFERENCES dbo.Employees(EmpID),
    OrderDate  DATE         NOT NULL,
    Status     VARCHAR(20)  NOT NULL DEFAULT 'Placed'
);

CREATE TABLE dbo.OrderItems (
    OrderID   INT           NOT NULL REFERENCES dbo.Orders(OrderID),
    ProductID INT           NOT NULL REFERENCES dbo.Products(ProductID),
    Quantity  INT           NOT NULL CHECK (Quantity > 0),
    UnitPrice DECIMAL(10,2) NOT NULL,
    Discount  DECIMAL(4,2)  NOT NULL DEFAULT 0,
    CONSTRAINT PK_OrderItems PRIMARY KEY (OrderID, ProductID)
);
GO

INSERT INTO dbo.Departments (DeptID, DeptName, Location) VALUES
    {_rows(DEPARTMENTS, (1, 2))};

INSERT INTO dbo.Employees (EmpID, FullName, DeptID, ManagerID, JobTitle, Salary, HireDate, Email) VALUES
    {_rows(EMPLOYEES, (1, 4))};

INSERT INTO dbo.Customers (CustomerID, FullName, City, Segment, JoinDate, Email) VALUES
    {_rows(CUSTOMERS, (1, 2))};

INSERT INTO dbo.Products (ProductID, ProductName, Category, UnitPrice, IsActive) VALUES
    {_rows(PRODUCTS, (1, 2))};

INSERT INTO dbo.Orders (OrderID, CustomerID, EmpID, OrderDate, Status) VALUES
    {_rows(ORDERS)};

INSERT INTO dbo.OrderItems (OrderID, ProductID, Quantity, UnitPrice, Discount) VALUES
    {_rows(ORDER_ITEMS)};
GO

SELECT 'Departments' AS TableName, COUNT(*) AS RowsLoaded FROM dbo.Departments
UNION ALL SELECT 'Employees',  COUNT(*) FROM dbo.Employees
UNION ALL SELECT 'Customers',  COUNT(*) FROM dbo.Customers
UNION ALL SELECT 'Products',   COUNT(*) FROM dbo.Products
UNION ALL SELECT 'Orders',     COUNT(*) FROM dbo.Orders
UNION ALL SELECT 'OrderItems', COUNT(*) FROM dbo.OrderItems;
"""


# --------------------------------------------------------------------------- DuckDB mirror
def duckdb_setup() -> str:
    """Equivalent schema + data for DuckDB (used only to execute the notes' queries)."""
    return f"""
CREATE TABLE Departments (DeptID INTEGER PRIMARY KEY, DeptName VARCHAR NOT NULL, Location VARCHAR NOT NULL);
CREATE TABLE Employees (EmpID INTEGER PRIMARY KEY, FullName VARCHAR NOT NULL, DeptID INTEGER, ManagerID INTEGER,
    JobTitle VARCHAR NOT NULL, Salary DECIMAL(10,2) NOT NULL, HireDate DATE NOT NULL, Email VARCHAR);
CREATE TABLE Customers (CustomerID INTEGER PRIMARY KEY, FullName VARCHAR NOT NULL, City VARCHAR,
    Segment VARCHAR NOT NULL, JoinDate DATE NOT NULL, Email VARCHAR);
CREATE TABLE Products (ProductID INTEGER PRIMARY KEY, ProductName VARCHAR NOT NULL, Category VARCHAR NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL, IsActive INTEGER NOT NULL);
CREATE TABLE Orders (OrderID INTEGER PRIMARY KEY, CustomerID INTEGER NOT NULL, EmpID INTEGER,
    OrderDate DATE NOT NULL, Status VARCHAR NOT NULL);
CREATE TABLE OrderItems (OrderID INTEGER NOT NULL, ProductID INTEGER NOT NULL, Quantity INTEGER NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL, Discount DECIMAL(4,2) NOT NULL, PRIMARY KEY (OrderID, ProductID));
INSERT INTO Departments VALUES {_rows(DEPARTMENTS)};
INSERT INTO Employees VALUES {_rows(EMPLOYEES)};
INSERT INTO Customers VALUES {_rows(CUSTOMERS)};
INSERT INTO Products VALUES {_rows(PRODUCTS)};
INSERT INTO Orders VALUES {_rows(ORDERS)};
INSERT INTO OrderItems VALUES {_rows(ORDER_ITEMS)};
"""


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    out = root / "static" / "sql" / "RetailDB.sql"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(tsql_script(), encoding="utf-8")
    print("wrote", out.relative_to(root))
