CREATE TABLE orders (
    id TEXT PRIMARY KEY,
    sold TEXT NOT NULL,
    district TEXT NOT NULL,
    category TEXT NOT NULL,
    revenue INTEGER NOT NULL CHECK(revenue > 0),
    cost INTEGER NOT NULL CHECK(cost >= 0)
);

CREATE VIEW monthly AS
SELECT substr(sold,1,4) AS year, CAST(substr(sold,6,2) AS INTEGER) AS month,
       district, category, SUM(revenue) AS sales,
       SUM(revenue-cost) AS profit, COUNT(*) AS orders
FROM orders GROUP BY year,month,district,category;
