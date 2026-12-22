"""Check local files and HTML fragments without contacting external sites."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1] / "build" / "client"
SITE = "https://pitu.sokmo.io/"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        for key in ("href", "src"):
            if attrs.get(key):
                self.links.append(attrs[key])
        if attrs.get("srcset") and not attrs["srcset"].startswith("data:"):
            for candidate in attrs["srcset"].split(","):
                self.links.append(candidate.strip().split()[0])
        if tag == "meta" and (attrs.get("property") == "og:image"
                              or attrs.get("name") == "twitter:image"):
            self.links.append(attrs["content"])


pages = {path: Page(path) for path in ROOT.rglob("*.html")}
if not pages:
    raise SystemExit("No HTML files in build/client. Run npm run build first.")
errors = []
for path, page in pages.items():
    relative = path.relative_to(ROOT)
    for link in page.links:
        url = urlsplit(urljoin(SITE + relative.as_posix(), link))
        if url.hostname != "pitu.sokmo.io":
            continue
        target = ROOT / unquote(url.path).lstrip("/")
        if target.is_dir():
            target /= "index.html"
        if not target.is_file():
            errors.append(f"{relative}: missing file for {link}")
        elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            errors.append(f"{relative}: missing fragment for {link}")

if errors:
    raise SystemExit("\n".join(errors))
print(f"Internal links OK in {len(pages)} HTML file(s).")
