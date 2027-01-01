# Prism · Retail business intelligence

**[Explore the live dashboard →](https://prism-bi-risan.onrender.com/)** · No sign-in required

[![Dashboard checks](https://github.com/CodeCraftRisan/Prism-BI-Dashboard/actions/workflows/check.yml/badge.svg)](https://github.com/CodeCraftRisan/Prism-BI-Dashboard/actions/workflows/check.yml)

**Did sales growth translate into higher margins?** Explore 3,589 simulated orders across six districts in Bangladesh. Compare 2026 with the same months of 2025 and follow a change in the dashboard down to individual transactions.

![Sales overview and district rankings](docs/overview.webp)

## What the sample shows

| Measure | 2025 | 2026 |
| --- | ---: | ---: |
| Revenue (BDT) | 12,948,080 | 17,000,980 |
| Gross profit (BDT) | 3,378,045 | 4,261,787 |
| Orders | 1,551 | 2,038 |
| Gross margin | 26.1% | 25.1% |

Revenue rose 31.3% while order volume grew 31.4%. Average order value stayed close to ৳8,350. Gross margin fell by about one percentage point. A useful follow-up is to compare margins within each category before attributing the decline to a change in product mix.

## Reproduce a result

1. Select **Q4 2026**, **Dhaka** and **Electronics**. The selection contains 56 orders worth ৳689,920.
2. Choose **Gross profit** on the chart. Hover over a month or focus its point with the keyboard to compare years.
3. Click Dhaka in the district table. Sort orders by revenue and use **Export CSV** to reconcile all matching rows. Searching an ID narrows the export. Print the overview to save a report as PDF.

## Data and calculations

- Python validates dates, district names and order IDs. SQLite enforces unique IDs, positive sales and nonnegative costs. The twelve starter orders in `seed.csv` get synthetic categories. A seeded generator adds fictional transactions for 2025 and 2026. This is a portfolio case study with simulated seasonality and margins.
- `model.sql` aggregates revenue, cost-adjusted gross profit and order counts by month, district and category. One order belongs to one category. Gross margin is total gross profit divided by total revenue. Margin deltas use percentage points.
- React renders the monthly aggregates as interactive SVGs. The order explorer reads the matching transaction detail. The build publishes both datasets as static JSON. Use only public sample data. No credentials, database server or paid API is required.

## Run locally

Use Node.js 24 and Python 3.12. From the project root run

```sh
npm ci
npm run build
python3 -m http.server 5199 --bind 127.0.0.1 -d dist
```

Open [localhost](http://127.0.0.1:5199). To run checks in another terminal with Chrome installed, use

```sh
python3 -m unittest -v
python3 -m pip install playwright==1.55.0
python3 browser_test.py
```

Tests reconcile every SQL group against the order ledger, reject invalid records and exercise filters, sorting, search, pagination and downloads. The browser suite checks six viewport widths. Render builds with `npm ci && npm run build` and publishes `dist`.
