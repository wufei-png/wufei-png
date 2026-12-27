"""Keep the Astro host document and install only the public visitor files."""
from pathlib import Path
from shutil import copytree, copy2

root = Path(__file__).resolve().parents[1]
dest = root / 'dist/contributions-preview'
assert (dest / 'index.html').is_file()
for path in (root / 'src/generated-tour').iterdir():
    if path.name in ('vendor', 'assets'):
        copytree(path, dest / path.name, dirs_exist_ok=True)
    elif path.name in ('tour.json', 'data.json', 'revision.txt', 'icons-license.txt', 'LICENSE.txt', 'NOTICE.txt'):
        copy2(path, dest / path.name)
