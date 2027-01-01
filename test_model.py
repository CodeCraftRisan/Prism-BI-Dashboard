import sqlite3
import tempfile
import unittest
from collections import defaultdict
from pathlib import Path
from build import ROOT, model


class ReportTests(unittest.TestCase):
    def test_reconciliation(self):
        data = model(ROOT/"seed.csv")
        expected = defaultdict(lambda: [0, 0, 0])
        for order in data["rows"]:
            group = (order["sold"][:4], int(order["sold"][5:7]),
                     order["district"], order["category"])
            totals = expected[group]
            totals[0] += order["revenue"]
            totals[1] += order["revenue"] - order["cost"]
            totals[2] += 1
        actual = {(r["year"], r["month"], r["district"], r["category"]):
                  [r["sales"], r["profit"], r["orders"]] for r in data["cube"]}
        self.assertEqual(expected, actual)
        self.assertEqual(len(data["rows"]), 3589)
        self.assertEqual(sum(x["sales"] for x in data["cube"]
                             if x["year"] == "2026"), 17000980)

    def test_validation(self):
        with tempfile.TemporaryDirectory() as directory:
            f = Path(directory)/"invalid.csv"
            good = "S01,2026-04-02,Dhaka,120,90\n"
            for invalid, error in [(good*2, sqlite3.IntegrityError),
                                   (good.replace("90", "-1"), sqlite3.IntegrityError),
                                   (good.replace("04-02", "02-31"), ValueError),
                                   (good.replace("Dhaka", " "), ValueError)]:
                f.write_text("order,date,district,revenue,cost\n"+invalid)
                with self.assertRaises(error):
                    model(f)

