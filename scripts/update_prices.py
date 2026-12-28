"""Refresh Foodtrein's public all-India retail price snapshot (Python 3.9+)."""

import json
import re
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from html.parser import HTMLParser
from http.client import HTTPException
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import urlopen

SNAPSHOT = Path(__file__).resolve().parents[1] / "prices.json"
REPORTS = (
    "https://fcainfoweb.nic.in/default.aspx",
    "https://fcainfoweb.nic.in/Reports/DB/DBprices.aspx",
)
IST = timezone(timedelta(hours=5, minutes=30))

# Units come from the detailed DBprices report. The quicker dashboard omits
# units, marks milk with @, and uses the same per-dozen figure for eggs.
ITEMS = {
    "rice": ("rice", "1 kg"),
    "atta (wheat)": ("atta", "1 kg"),
    "masoor dal": ("dal", "1 kg"),
    "besan": ("besan", "1 kg"),
    "sunflower oil (packed)": ("oil", "1 kg"),
    "tomato": ("tomato", "1 kg"),
    "banana": ("banana", "1 kg"),
    "milk @": ("milk", "1 ltr"),
    "milk (₹/ltr)": ("milk", "1 ltr"),
    "eggs": ("egg", "1 dozen"),
}


class Tables(HTMLParser):
    """Keep only heading and table cells, including their nested span text."""

    def __init__(self):
        super().__init__()
        self.rows = []
        self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag in ("tr", "h2"):
            self.rows.append([])
        if tag in ("td", "h2"):
            self.cell = []

    def handle_data(self, text):
        if self.cell is not None:
            self.cell.append(text)

    def handle_endtag(self, tag):
        if tag in ("td", "h2") and self.cell is not None and self.rows:
            self.rows[-1].append(" ".join("".join(self.cell).lower().split()))
            self.cell = None


def parse_prices(html, today=None):
    table = Tables()
    table.feed(html)
    table.close()
    prices = {}
    report_date = None
    for row in table.rows:
        text = " ".join(row)
        if "all india average retail price" in text:
            stamp = re.search(r"\b\d{1,2}/\d{1,2}/\d{4}\b", text)
            if not stamp or report_date:
                raise ValueError("Ambiguous retail report date")
            report_date = datetime.strptime(stamp.group(), "%d/%m/%Y").date()
            dashboard = len(row) == 1
            continue
        if not report_date:
            continue
        if "wholesale" in text:
            break
        if not row or row[0] not in ITEMS:
            continue
        key, unit = ITEMS[row[0]]
        if dashboard and len(row) == 2:
            raw = row[1]
        elif not dashboard and len(row) >= 3 and row[1] == unit:
            raw = row[2]  # Subsequent columns contain historical prices.
        else:
            raise ValueError(f"Unexpected units or columns for {key}")
        if key in prices or not re.fullmatch(r"\d{1,4}(?:\.\d{1,2})?", raw):
            raise ValueError(f"Duplicate or invalid price for {key}")
        amount = Decimal(raw)
        if not 5 <= amount <= 1000 or (key == "egg" and amount < 20):
            raise ValueError(f"Unexpected retail price for {key}")
        if key == "egg":
            amount = (amount / 12).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        prices[key] = float(amount)

    today = today or datetime.now(IST).date()
    if not report_date or not 0 <= (today - report_date).days <= 7:
        raise ValueError("Missing, stale or future retail report date")
    if prices.keys() != {key for key, unit in ITEMS.values()}:
        raise ValueError("Incomplete retail report")
    return {"date": report_date.isoformat(), "prices": prices}


def fetch_prices(timeout=45, min_date=None):
    errors = []
    for url in REPORTS:
        try:
            with urlopen(url, timeout=timeout) as response:
                data = parse_prices(response.read(1_000_000).decode("utf-8"))
            if min_date and data["date"] < min_date:
                raise ValueError(f"Report predates snapshot {min_date}")
            return data
        except (OSError, HTTPException, ValueError) as error:
            errors.append(f"{url} — {error}")
    raise RuntimeError("\n".join(errors))


def update(path=SNAPSHOT):
    previous = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    data = fetch_prices(min_date=previous.get("date"))
    if data != previous:
        with NamedTemporaryFile("w", dir=path.parent, encoding="utf-8", delete=False) as file:
            json.dump(data, file, indent=2, sort_keys=True)
            file.write("\n")
        tmp = Path(file.name)
        tmp.chmod(0o644)
        tmp.replace(path)
    print(f"Foodtrein · {len(data['prices'])} retail prices for {data['date']}")


if __name__ == "__main__":
    try:
        update()
    except (OSError, RuntimeError, ValueError) as error:
        raise SystemExit(f"Keeping the existing price snapshot. {error}")
