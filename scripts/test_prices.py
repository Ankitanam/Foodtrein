"""Offline regression checks for both Department of Consumer Affairs reports."""

import io
import json
import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import patch

from scripts import update_prices as importer


TODAY = datetime.now(importer.IST).date()
ROWS = (
    ("Broken Rice", "1 Kg", "32.10"),
    ("Rice", "1 Kg", "47.71"),
    ("Atta (Wheat)", "1 Kg", "38.71"),
    ("Masoor Dal", "1 Kg", "89.63"),
    ("Besan", "1 Kg", "98.95"),
    ("Sunflower Oil (Packed)", "1 Kg", "190.23"),
    ("Banana", "1 Kg", "46.70"),
    ("Milk (₹/ltr)", "1 Ltr", "62.33"),
    ("Eggs ", "1 Dozen", "87.18"),
    ("Tomato", "1 Kg", "30.54"),
)


def report(detailed=False, day=TODAY):
    stamp = day.strftime("%d/%m/%Y")
    if detailed:
        start = f"<tr><td>Date: {stamp}</td><td>All India Average Retail Price</td></tr>"
        rows = [f"<tr><td>{name}</td><td>{unit}</td><td>{rate}</td><td>61</td></tr>"
                for name, unit, rate in ROWS]
    else:
        start = f"<h2>All India Average Retail Price(&#8377/Kg) As on <span>{stamp}</span></h2>"
        rows = [f"<tr><td><span>{name}</span></td><td>{rate}</td></tr>"
                for name, _, rate in ROWS]
    return start + "".join(rows)


DASHBOARD = report().replace("Milk (₹/ltr)", "Milk @")
DETAILS = report(detailed=True)


class PriceTests(unittest.TestCase):
    def test_two_formats_and_rounding(self):
        data = importer.parse_prices(DETAILS)
        self.assertEqual(data, importer.parse_prices(DASHBOARD))
        self.assertEqual(data["date"], TODAY.isoformat())
        self.assertEqual(data["prices"], {
            "rice": 47.71, "atta": 38.71, "dal": 89.63, "besan": 98.95, "oil": 190.23,
            "banana": 46.7, "milk": 62.33, "egg": 7.27, "tomato": 30.54,
        })

    def test_ignores_wholesale_prices(self):
        footer = "<h2>All India Average Wholesale Price</h2><tr><td>Rice</td><td>4521.83</td></tr>"
        self.assertEqual(importer.parse_prices(DASHBOARD + footer)["prices"]["rice"], 47.71)
        with self.assertRaises(ValueError):
            importer.parse_prices(DASHBOARD.replace(">Rice<", ">Other<") + footer)

    def test_invalid_or_incomplete_reports(self):
        for invalid in [
            DETAILS.replace("1 Dozen", "1 Kg"),
            DETAILS.replace("1 Ltr", "1 Kg"),
            DASHBOARD.replace("30.54", "--"),
            DASHBOARD.replace("30.54", "0"),
            DASHBOARD.replace("Broken Rice", "Rice"),
            DASHBOARD.replace("Banana", "Other"),
            report(day=TODAY + timedelta(days=1)),
            report(day=TODAY - timedelta(days=8)),
            "Service unavailable",
        ]:
            with self.subTest(invalid=invalid[:100]), self.assertRaises(ValueError):
                importer.parse_prices(invalid)

    @patch.object(importer, "urlopen")
    def test_network_fallback(self, get):
        get.side_effect = [TimeoutError(), io.BytesIO(DETAILS.encode())]
        self.assertEqual(importer.fetch_prices(), importer.parse_prices(DASHBOARD))
        self.assertEqual(get.call_count, 2)

    @patch.object(importer, "urlopen")
    def test_keep_last_snapshot_on_regression_or_failure(self, get):
        older = report(detailed=True, day=TODAY - timedelta(days=1))
        get.side_effect = [io.BytesIO(older.encode()), OSError()]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "prices.json"
            original = json.dumps(importer.parse_prices(DASHBOARD))
            path.write_text(original)
            with self.assertRaises(RuntimeError):
                importer.update(path)
            self.assertEqual(path.read_text(), original)


if __name__ == "__main__":
    unittest.main()
