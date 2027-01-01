"""Build a deterministic public retail sample and a monthly SQLite cube."""
import csv
import datetime as dt
import json
import random
import re
import sqlite3
from pathlib import Path
from shutil import copyfile

ROOT = Path(__file__).parent
CITIES = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal"]
CATEGORIES = ["Electronics", "Home & living", "Fashion", "Accessories"]


def samples(source):
    rng = random.Random(703)
    with source.open(encoding="utf-8-sig") as f:
        for i, row in enumerate(csv.DictReader(f)):
            key = row["order"].strip()
            day = dt.date.fromisoformat(row["date"])
            city = row["district"].strip()
            if (not re.fullmatch(r"[A-Z][A-Z0-9-]{1,16}", key)
                    or city not in CITIES or day.year not in (2025, 2026)):
                raise ValueError(f"Invalid record {key}")
            yield (key, day.isoformat(), city, CATEGORIES[i % 4],
                   int(row["revenue"]), int(row["cost"]))

    for year, volumes in [(2025, [94,108,99,122,114,135,128,150,132,152,145,172]),
                          (2026, [123,137,119,161,144,178,163,196,169,205,192,239])]:
        for month, volume in enumerate(volumes, 1):
            for n in range(volume):
                day = dt.date(year, month, rng.randint(1, 28))
                city = rng.choices(CITIES, [35,21,15,12,10,7])[0]
                k = rng.choices(range(4), [25,26,30,19])[0]
                sales = rng.randrange(45, 140) * [140,90,70,55][k]
                margin = [0.17,0.28,0.37,0.32][k] + rng.uniform(-.08,.08)
                if year == 2026:
                    margin -= .014
                yield (f"BD-{year%100}{month:02}-{n+1:03}", day.isoformat(),
                       city, CATEGORIES[k], sales, round(sales*(1-margin)))


def model(source):
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    try:
        db.executescript((ROOT/"model.sql").read_text())
        db.executemany("INSERT INTO orders VALUES(?,?,?,?,?,?)", samples(source))
        return {
            "cube": list(map(dict, db.execute("SELECT * FROM monthly"))),
            "rows": list(map(dict, db.execute("SELECT * FROM orders ORDER BY sold DESC,id")))
        }
    finally:
        db.close()


if __name__ == "__main__":
    data = model(ROOT/"seed.csv")
    print(len(data["rows"]), "orders")
    out = ROOT/"dist"
    out.mkdir(exist_ok=True)
    copyfile(ROOT/"index.html", out/"index.html")
    (out/"sales.json").write_text(json.dumps(data, separators=(",", ":")))

