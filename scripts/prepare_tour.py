"""Build the pinned visitor app and derive the original Atlas API from one snapshot."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
REVISION = '04f1c789570e2c89fc29883a768919b83a9ebb48'
SOURCE = 'https://github.com/wufei-png/contribtour.git'
DEST = ROOT / 'src/generated-tour'
AUTHOR = 'wufei-png'


def atlas(data):
    if data['demo'] or data['user'] != AUTHOR or not data['items']:
        raise ValueError('Expected a real public snapshot for ' + AUTHOR)
    items = [x for x in data['items'] if x['kind'] in ('pr', 'issue')]
    issues = {f"{x['repo']}#{x['number']}" for x in items if x['kind'] == 'issue'}
    rows = []
    for x in items:
        merged = next((e['at'] for e in x['transitions'] if e['state'] == 'MERGED'), None)
        if (x['state'] == 'MERGED') != bool(merged):
            raise ValueError('Inconsistent merge event')
        row = {k: x[k] for k in ('repo', 'number', 'title', 'kind', 'date')}
        row.update(state=x['state'].lower(), created_at=x['createdAt'], merged_at=merged)
        targets = [i['name'] for i in x['issues'] if i['name'] in issues]
        if targets and x['kind'] == 'pr':
            row['targets'] = targets
        rows.append(row)
    return dict(asOf=data['at'][:10], syncedAt=data['at'],
                items=sorted(rows, key=lambda r: r['created_at'], reverse=True))


def prepare(source):
    def run(*cmd, **env):
        subprocess.run(cmd, cwd=source, check=True, env={**{k:v for k,v in os.environ.items() if k != 'GH_TOKEN'}, **env})

    if not os.getenv('TOUR_SOURCE'):
        run('git', 'init', '-q')
        run('git', 'fetch', '-q', '--depth=1', SOURCE, REVISION)
        run('git', 'checkout', '-q', '--detach', REVISION)
        run('npm', 'ci', '--ignore-scripts')
    run('node_modules/.bin/vite', 'build', 'apps/site', '--base', './',
        '--outDir', str(DEST), '--emptyOutDir')
    # A developer checkout can contain the demo or a previous account.
    (DEST / 'data.json').unlink(missing_ok=True)
    snapshot = DEST / 'tour.json'
    if os.getenv('TOUR_SNAPSHOT'):
        shutil.copyfile(os.environ['TOUR_SNAPSHOT'], snapshot)
    else:
        run('node', 'apps/cli/collect.ts', ATLAS_USER=AUTHOR, ATLAS_OUTPUT=str(snapshot),
            **({'GH_TOKEN': os.environ['GH_TOKEN']} if 'GH_TOKEN' in os.environ else {}))
    data = json.loads(snapshot.read_text())
    legacy = atlas(data)
    data['profile'] = json.loads((ROOT / 'src/tour-profile.json').read_text())
    snapshot.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    (DEST / 'data.json').write_text(json.dumps(legacy, ensure_ascii=False))
    (DEST / 'revision.txt').write_text(REVISION + '\n')
    for name in ('LICENSE','NOTICE'):
        shutil.copyfile(source / name, DEST / (name + '.txt'))


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        prepare(Path(os.environ.get('TOUR_SOURCE', tmp)).resolve())
