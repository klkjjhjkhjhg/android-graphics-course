"""Validate static navigation, lab resources and chapter anchors from any cwd."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent.parent
pages = [root / 'index.html', *root.glob('courses/**/*.html'), root / 'labs/index.html']
ids = {page: set() for page in pages}
links = []


class Page(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            ident = attrs['id']
            assert ident not in ids[page], (page, ident)
            ids[page].add(ident)
        for attr in ('href', 'src'):
            if attr in attrs:
                url = urlsplit(attrs[attr])
                if not url.scheme and not url.netloc:
                    links.append((page, url))


for page in pages:
    Page().feed(page.read_text('utf8'))

for page, url in links:
    target = (page.parent / url.path).resolve() if url.path else page
    if target.is_dir():
        target /= 'index.html'
    assert target.is_relative_to(root) and target.is_file(), (page, url)
    if url.fragment and target not in (root / 'index.html', root / 'courses/index.html'):
        assert url.fragment in ids[target], (page, url)

print(f'Checked {len(links)} local links in {len(pages)} pages.')
