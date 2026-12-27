"""Build a clean Astro collection from explicitly published articles only."""
from datetime import date
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://github.com/wufei-png/articles.git'
IMAGE = re.compile(r'!\[([^\]\n]*)\]\((?:<([^>\n]+)>|([^()\s]+))\)')


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError('Duplicate publish.json key')
    return result


def regular(root, relative):
    path = root / relative
    if (not path.is_file() or path.resolve() != path.absolute()
            or not path.resolve().is_relative_to(root) or Path(relative).is_absolute()):
        raise ValueError(f'Invalid publication path: {relative}')
    return path


def generate(source, output):
    source = source.resolve()
    posts = json.loads(regular(source, 'publish.json').read_text(), object_pairs_hook=unique)
    if not isinstance(posts, dict) or not posts:
        raise ValueError('Refusing to publish an empty manifest')
    output.mkdir()
    for slug, entry in posts.items():
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug):
            raise ValueError(f'Invalid article slug: {slug}')
        path = regular(source, entry['source'])
        if path.suffix != '.md' or path.parent == source:
            raise ValueError(f'Expected an article directory for {slug}')
        title, body = path.read_text().split('\n', 1)
        if not title.startswith('# ') or not title[2:].strip() or re.search(r'^# ', body, re.M):
            raise ValueError(f'Expected one opening H1 for {slug}')
        if re.search(r'<(?:script|iframe|object|embed|style|form|img|svg)\b|javascript:', body, re.I):
            raise ValueError(f'Use Markdown only in {slug}')
        meta = {'title': title[2:].strip(), 'english': entry['english'], 'summary': entry['summary'],
                'date': date.fromisoformat(entry['date']).isoformat(), 'order': entry.get('order', 0)}
        if 'part' in entry:
            meta['part'] = entry['part']
        if any(not isinstance(meta[k], str) or not meta[k].strip() for k in ('english', 'summary')):
            raise ValueError(f'English title and summary required for {slug}')

        if 'series' in entry:
            meta['series'] = entry['series']
        image_count = 0

        def image(match):
            nonlocal image_count
            relative = Path(match[2] or match[3])
            if relative.parts[:1] != ('assets',) or relative.suffix.lower() not in {'.png', '.jpg', '.jpeg', '.webp'}:
                raise ValueError(f'Expected local PNG, JPEG or WebP in {slug}/assets')
            original = regular(path.parent, relative)
            folder = output / 'images' / slug
            folder.mkdir(parents=True, exist_ok=True)
            image_count += 1
            dest = folder / f'{image_count:02}{original.suffix.lower()}'
            shutil.copyfile(original, dest)
            return f'![{match[1]}](./{dest.relative_to(output)})'

        if len(IMAGE.findall(body)) != body.count('!['):
            raise ValueError(f'Unsupported image syntax in {slug}')
        body = IMAGE.sub(image, body)
        # On the web, let a short opening scene precede the cover.
        if slug in {'feishu-shadow-agent', 'worktree-triage', 'human-readable', 'many-structures'}:
            blocks = body.strip().split('\n\n')
            if len(blocks) >= 3 and IMAGE.fullmatch(blocks[0]):
                position = 2 if blocks[2].startswith('>') else 1
                blocks.insert(position, blocks.pop(0))
                body = '\n' + '\n\n'.join(blocks) + '\n'
        front = ''.join(f'{key}: {json.dumps(value, ensure_ascii=False)}\n' for key, value in meta.items())
        (output / f'{slug}.md').write_text(f'---\n{front}---\n{body}')


def main():
    target = ROOT / 'src/generated-posts'
    cache = ROOT / '.astro'
    cache.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=cache) as folder:
        stage = Path(folder)
        if os.environ.get('ARTICLES_DIR'):
            source = Path(os.environ['ARTICLES_DIR']).resolve()
        else:
            source = stage / 'articles'
            subprocess.run(['git', 'clone', '--quiet', '--depth=1', '--branch=main',
                            SOURCE, str(source)], check=True)
        revision = subprocess.check_output(['git', '-C', str(source), 'rev-parse', 'HEAD'], text=True).strip()
        generate(source, stage / 'posts')
        if target.exists():
            target.rename(stage / 'previous')
        (stage / 'posts').rename(target)
        (target / 'revision.txt').write_text(revision + '\n')
        print(f'Imported {len(list(target.glob("*.md")))} essays at {revision}')


if __name__ == '__main__':
    main()
