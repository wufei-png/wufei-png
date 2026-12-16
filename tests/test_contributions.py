"""Offline integrity checks for the public contribution graph."""
import json
import unittest
from datetime import date, datetime, timezone

from scripts.export_contributions import AUTHOR, OUTPUT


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
            self.assertEqual(set(row) - {'targets'}, {'repo', 'number', 'kind', 'state', 'title', 'date'})
            self.assertRegex(row['repo'], r'^[\w.-]+/[\w.-]+$')
            self.assertNotEqual(row['repo'].split('/')[0].lower(), AUTHOR)
            self.assertGreater(row['number'], 0)
            self.assertLessEqual(date.fromisoformat(row['date']), as_of)
            self.assertIn(row['kind'], ('pr', 'issue'))
            self.assertIn(row['state'], ('open', 'closed', 'merged'))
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
