"""Server pratinjau lokal yang meniru alamat pendek di vercel.json.

Jalankan dari folder proyek:  npm run serve   (atau: python scripts/serve.py)
Lalu buka http://127.0.0.1:8765/
"""
import http.server
import os
import sys
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765

REWRITES = {
    "/": "/homepage_desktop/index.html",
    "/layanan": "/layanan_biaya_desktop/index.html",
    "/guidelines": "/guidelines_desktop/index.html",
}
REDIRECTS = {
    "/homepage_desktop": "/",
    "/layanan_biaya_desktop": "/layanan",
    "/guidelines_desktop": "/guidelines",
}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _route(self):
        parts = urlsplit(self.path)
        path = parts.path
        if path != "/" and path.endswith("/"):
            path = path.rstrip("/")
        for old, new in REDIRECTS.items():
            if path == old or path.startswith(old + "/"):
                target = new + ("?" + parts.query if parts.query else "")
                self.send_response(308)
                self.send_header("Location", target)
                self.end_headers()
                return False
        if path in REWRITES:
            self.path = REWRITES[path] + ("?" + parts.query if parts.query else "")
        return True

    def do_GET(self):
        if self._route():
            super().do_GET()

    def do_HEAD(self):
        if self._route():
            super().do_HEAD()


if __name__ == "__main__":
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as httpd:
        print(f"Pratinjau: http://127.0.0.1:{PORT}/")
        httpd.serve_forever()
