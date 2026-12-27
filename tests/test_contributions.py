"""Offline integrity checks for the public contribution graph."""
import json
import unittest
from datetime import date, datetime, timezone

from pathlib import Path
from scripts.prepare_tour import AUTHOR, DEST, atlas

OUTPUT = DEST / 'data.json'
if not OUTPUT.exists():
    OUTPUT = Path(__file__).parent / 'fixtures/atlas.json'



class AtlasTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.snapshot = json.loads(OUTPUT.read_text())
        cls.items = cls.snapshot['items']

    def test_public_export_shape(self):
        as_of = date.fromisoformat(self.snapshot['asOf'])
        synced = datetime.fromisoformat(self.snapshot['syncedAt'])
        self.assertEqual(synced.tzinfo, timezone.utc)
        self.assertEqual(synced.date(), as_of)
        self.assertTrue(self.items)
        for row in self.items:
            self.assertEqual(set(row) - {'targets'}, {'repo', 'number', 'kind', 'state', 'title', 'date', 'created_at', 'merged_at'})
            self.assertRegex(row['repo'], r'^[\w.-]+/[\w.-]+$')
            self.assertNotEqual(row['repo'].split('/')[0].lower(), AUTHOR)
            self.assertGreater(row['number'], 0)
            self.assertLessEqual(date.fromisoformat(row['date']), as_of)
            self.assertIn(row['kind'], ('pr', 'issue'))
            self.assertIn(row['state'], ('open', 'closed', 'merged'))
            self.assertEqual(row['date'], row['created_at'][:10])
            self.assertEqual(bool(row['merged_at']), row['state'] == 'merged')
            if row['merged_at']:
                self.assertLessEqual(datetime.fromisoformat(row['created_at']), datetime.fromisoformat(row['merged_at']))
            if row['kind'] == 'issue':
                self.assertNotEqual(row['state'], 'merged')
                self.assertNotIn('targets', row)

    def test_graph_and_walkthrough(self):
        nodes = {f"{i['repo']}#{i['number']}": i for i in self.items}
        self.assertEqual(len(nodes), len(self.items))
        for item in self.items:
            for target in item.get('targets', []):
                self.assertEqual(nodes[target]['kind'], 'issue')
        fix = nodes['slidevjs/slidev#2960']
        self.assertIn('slidevjs/slidev#2958', fix['targets'])
        self.assertEqual(fix['state'], 'merged')


class AdapterTest(unittest.TestCase):
    def test_reviews_and_external_targets_stay_out_of_the_legacy_api(self):
        stamp = '2026-01-01T00:00:00Z'
        issue = dict(kind='issue', repo='a/b', number=1, title='Example', date=stamp[:10],
                     createdAt=stamp, state='OPEN', transitions=[], issues=[])
        pr = dict(issue, kind='pr', number=2, state='MERGED',
                  transitions=[dict(at=stamp, state='MERGED')],
                  issues=[dict(name='a/b#1'), dict(name='a/b#3')])
        data = dict(user=AUTHOR, demo=False, at=stamp, items=[issue, pr, dict(pr, kind='review')])
        result = atlas(data)['items']
        self.assertEqual(len(result), 2)
        self.assertEqual(result[1]['targets'], ['a/b#1'])
        self.assertEqual(result[1]['merged_at'], stamp)
        with self.assertRaises(ValueError):
            atlas(dict(data, demo=True))
