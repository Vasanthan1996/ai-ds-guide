/* ==========================================================================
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
    (1, N'Data Science', N'Chennai'),
    (2, N'Sales', N'Mumbai'),
    (3, N'Engineering', N'Bengaluru'),
    (4, N'HR', N'Chennai'),
    (5, N'Finance', N'Delhi');

INSERT INTO dbo.Employees (EmpID, FullName, DeptID, ManagerID, JobTitle, Salary, HireDate, Email) VALUES
    (101, N'Lakshmi Narayanan', 3, NULL, N'CTO', 250000, '2015-04-01', 'lakshmi@retail.in'),
    (102, N'Arjun Mehta', 1, 101, N'Lead Data Scientist', 180000, '2018-07-15', 'arjun@retail.in'),
    (103, N'Priya Sharma', 1, 102, N'Data Scientist', 120000, '2021-02-01', 'priya@retail.in'),
    (104, N'Karthik Raja', 1, 102, N'Data Analyst', 85000, '2022-06-20', NULL),
    (105, N'Sneha Iyer', 2, 101, N'Sales Manager', 140000, '2017-09-10', 'sneha@retail.in'),
    (106, N'Rahul Verma', 2, 105, N'Sales Executive', 65000, '2023-01-09', 'rahul@retail.in'),
    (107, N'Divya Nair', 2, 105, N'Sales Executive', 68000, '2022-11-14', NULL),
    (108, N'Mohammed Irfan', 3, 101, N'ML Engineer', 135000, '2020-03-23', 'irfan@retail.in'),
    (109, N'Anitha Kumar', 4, 101, N'HR Manager', 95000, '2019-05-06', 'anitha@retail.in'),
    (110, N'Vikram Singh', NULL, 101, N'Intern', 25000, '2025-06-02', NULL);

INSERT INTO dbo.Customers (CustomerID, FullName, City, Segment, JoinDate, Email) VALUES
    (1, N'Asha Reddy', N'Chennai', 'Consumer', '2023-01-15', 'asha.r@mail.com'),
    (2, N'Ravi Shankar', N'Bengaluru', 'Corporate', '2023-03-02', 'ravi@techcorp.in'),
    (3, N'Meena Krishnan', N'Chennai', 'Small Business', '2023-05-20', 'meena@kmstores.in'),
    (4, N'John Mathew', N'Kochi', 'Consumer', '2023-08-11', NULL),
    (5, N'Fatima Sheikh', N'Mumbai', 'Corporate', '2024-01-05', 'fatima@finserv.in'),
    (6, N'Suresh Babu', NULL, 'Consumer', '2024-02-18', 'suresh.b@mail.com'),
    (7, N'Kavya Menon', N'Bengaluru', 'Consumer', '2024-07-30', 'kavya.m@mail.com'),
    (8, N'Imran Khan', N'Delhi', 'Small Business', '2025-01-12', 'imran@khantraders.in');

INSERT INTO dbo.Products (ProductID, ProductName, Category, UnitPrice, IsActive) VALUES
    (1, N'Laptop Pro 14', N'Electronics', 72000, 1),
    (2, N'Wireless Mouse', N'Electronics', 899, 1),
    (3, N'Noise-Cancelling Headphones', N'Electronics', 8999, 1),
    (4, N'Ergonomic Chair', N'Furniture', 15500, 1),
    (5, N'Standing Desk', N'Furniture', 32000, 1),
    (6, N'Notebook Pack (5)', N'Stationery', 350, 1),
    (7, N'Fountain Pen', N'Stationery', 1250, 0);

INSERT INTO dbo.Orders (OrderID, CustomerID, EmpID, OrderDate, Status) VALUES
    (1001, 1, 106, '2025-01-05', 'Delivered'),
    (1002, 2, 107, '2025-01-18', 'Delivered'),
    (1003, 1, 106, '2025-02-02', 'Delivered'),
    (1004, 3, 107, '2025-02-14', 'Delivered'),
    (1005, 5, 105, '2025-03-03', 'Delivered'),
    (1006, 4, 106, '2025-03-21', 'Returned'),
    (1007, 2, 107, '2025-04-09', 'Delivered'),
    (1008, 6, 106, '2025-04-27', 'Cancelled'),
    (1009, 7, 107, '2025-05-15', 'Delivered'),
    (1010, 5, 105, '2025-06-01', 'Shipped'),
    (1011, 3, 106, '2025-06-19', 'Placed'),
    (1012, 1, NULL, '2025-06-28', 'Placed');

INSERT INTO dbo.OrderItems (OrderID, ProductID, Quantity, UnitPrice, Discount) VALUES
    (1001, 1, 1, 72000, 0.05),
    (1001, 2, 2, 899, 0),
    (1002, 5, 2, 32000, 0.1),
    (1002, 4, 2, 15500, 0.1),
    (1003, 3, 1, 8999, 0),
    (1003, 6, 4, 350, 0),
    (1004, 6, 10, 350, 0.05),
    (1004, 2, 3, 899, 0),
    (1005, 1, 3, 72000, 0.08),
    (1005, 3, 3, 8999, 0.05),
    (1006, 4, 1, 15500, 0),
    (1007, 1, 2, 72000, 0.1),
    (1007, 2, 2, 899, 0),
    (1008, 3, 1, 8999, 0),
    (1009, 2, 1, 899, 0),
    (1009, 6, 2, 350, 0),
    (1010, 5, 1, 32000, 0.05),
    (1010, 4, 4, 15500, 0.05),
    (1011, 6, 6, 350, 0),
    (1012, 3, 2, 8999, 0.05);
GO

SELECT 'Departments' AS TableName, COUNT(*) AS RowsLoaded FROM dbo.Departments
UNION ALL SELECT 'Employees',  COUNT(*) FROM dbo.Employees
UNION ALL SELECT 'Customers',  COUNT(*) FROM dbo.Customers
UNION ALL SELECT 'Products',   COUNT(*) FROM dbo.Products
UNION ALL SELECT 'Orders',     COUNT(*) FROM dbo.Orders
UNION ALL SELECT 'OrderItems', COUNT(*) FROM dbo.OrderItems;
