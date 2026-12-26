import json
from pathlib import Path
import tempfile
import unittest

from scripts.sync_articles import generate


class ArticleImportTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.article = self.root / 'notes/article.md'
        self.output = self.root / 'generated'
        self.assets = self.article.parent / 'assets'
        self.assets.mkdir(parents=True)
        (self.assets / '图 A.png').write_bytes(b'published')
        (self.assets / 'candidate.png').write_bytes(b'candidate')
        (self.root / 'draft.md').write_text('# Draft')
        self.article.write_text('# 标题\n\n![图](<./assets/图 A.png>)')
        self.entry = dict(source='notes/article.md', date='2026-12-26', english='Title', summary='Summary')
        self.manifest = self.root / 'publish.json'
        self.manifest.write_text(json.dumps({'note': self.entry}))

    def test_only_selected_content_and_referenced_images(self):
        generate(self.root, self.output)
        self.assertEqual([p.name for p in self.output.glob('*.md')], ['note.md'])
        self.assertEqual([p.read_bytes() for p in self.output.rglob('*.png')], [b'published'])
        text = (self.output / 'note.md').read_text()
        self.assertIn('title: "标题"', text)
        self.assertIn('![图](./images/note/01.png)', text)

    def test_new_and_updated_posts(self):
        self.article.write_text('# Revised\n\nNew version')
        (self.article.parent / 'another.md').write_text('# Added\n\nNew post')
        self.manifest.write_text(json.dumps({'note': self.entry, 'second': {
            **self.entry, 'source': 'notes/another.md'}}))
        generate(self.root, self.output)
        self.assertIn('New version', (self.output / 'note.md').read_text())
        self.assertIn('New post', (self.output / 'second.md').read_text())

    def test_reject_missing_and_escaping_images(self):
        (self.assets / 'escape.png').symlink_to(self.root / 'draft.md')
        for i, name in enumerate(['assets/missing.png', 'assets/escape.png', 'assets/../private.png']):
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.article.write_text(f'# Title\n![X]({name})')
                generate(self.root, self.root / str(i))

    def test_bad_manifest_fails_closed(self):
        for i, text in enumerate(['{}', '{"note": {}, "note": {}}', '{"../bad": {}}']):
            with self.subTest(text=text), self.assertRaises(ValueError):
                self.manifest.write_text(text)
                generate(self.root, self.root / str(i))
