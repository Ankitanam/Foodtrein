"""Local Foodtrein preview with a same-origin refresh for the daily report."""
import argparse
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
from time import monotonic
from urllib.parse import urlsplit

from scripts.update_prices import SNAPSHOT, fetch_prices

ROOT = SNAPSHOT.parent
SITE = {"/", "/index.html", "/style.css", "/market.js", "/app.js", "/planner.js", "/nutrition.js"}
SITE.update("/assets/" + item.name for item in (ROOT / "assets").iterdir() if item.is_file())
cache = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
last_check = None
lock = Lock()


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        url = urlsplit(self.path)
        if url.path == "/prices.json":
            self.send_prices(url.query == "refresh=1")
            return None
        if url.path in SITE:
            return super().send_head()
        self.send_error(404)

    def send_prices(self, refresh):
        global cache, last_check
        with lock:
            # A manual refresh contacts the department at most once a minute.
            if refresh and (last_check is None or monotonic() - last_check > 60):
                try:
                    cache = fetch_prices(timeout=5, min_date=cache["date"])
                    last_check = monotonic()
                except RuntimeError as error:
                    self.log_error("%s", error)
                    self.send_error(503, "Price service unavailable")
                    return
            body = json.dumps(cache).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8085)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Preview) as server:
        print(f"Foodtrein preview at http://127.0.0.1:{args.port}/", flush=True)
        server.serve_forever()
