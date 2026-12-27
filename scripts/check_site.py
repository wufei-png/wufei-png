"""Check the built Pages project under its real URL prefix, without a server."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
BASE = "https://wufei-png.github.io/wufei-png/"


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.ids = set()
        self.targets = []
        self.feed(file.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        for key in ("href", "src"):
            if attrs.get(key):
                self.targets.append(attrs[key])
        if attrs.get("property") == "og:image":
            self.targets.append(attrs["content"])


def check():
    pages = {file: Page(file) for file in DIST.rglob("*.html")}
    errors = []
    for file, page in pages.items():
        url = urljoin(BASE, str(file.relative_to(DIST)))
        for target in page.targets:
            link = urlsplit(urljoin(url, target))
            if link.netloc != urlsplit(BASE).netloc:
                continue
            if not link.path.startswith(urlsplit(BASE).path):
                errors.append(f"{file.name}: outside project base: {target}")
                continue
            path = DIST / unquote(link.path.removeprefix(urlsplit(BASE).path))
            if path.is_dir():
                path /= "index.html"
            if not path.is_file() or not path.resolve().is_relative_to(DIST):
                errors.append(f"{file}: missing {target}")
            elif link.fragment and path in pages and unquote(link.fragment) not in pages[path].ids:
                errors.append(f"{file}: broken fragment {target}")
    posts = {file.stem for file in (ROOT / "src/generated-posts").glob("*.md")}
    expected = {BASE + "writing/" + slug + "/" for slug in posts}
    for slug in posts:
        card = DIST / 'cards' / (slug + '.png')
        page = pages.get(DIST / 'writing' / slug / 'index.html')
        if not page or BASE + 'cards/' + slug + '.png' not in page.targets or not card.is_file():
            errors.append(f"Missing share card for {slug}")
        elif card.read_bytes()[16:24] != (1200).to_bytes(4, 'big') + (630).to_bytes(4, 'big'):
            errors.append(f"Expected a 1200 by 630 PNG for {slug}")
    for path in ['404.html', 'assets/geist.woff2', 'articles-revision.txt']:
        if not (DIST / path).is_file():
            errors.append(f"Missing {path}")
    feed = ElementTree.parse(DIST / "rss.xml")
    urls = [item.findtext("link") for item in feed.findall("channel/item")]
    archive = pages[DIST / "writing/index.html"]
    if not posts or set(urls) != expected or len(urls) != len(expected):
        errors.append("RSS must contain every essay exactly once")
    if not expected.issubset({urljoin(BASE, href) for href in archive.targets}):
        errors.append("Missing essay from Writing")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {len(pages)} HTML pages and {len(posts)} feed entries.")


if __name__ == "__main__":
    check()
