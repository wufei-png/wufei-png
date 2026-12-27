"""Build the pinned visitor app and derive the original Atlas API from one snapshot."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from urllib.error import HTTPError
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
REVISION = '3e5ca7b94cc28209b63beb4f0dea714be489ff70'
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
        environment = os.environ.copy()
        environment.pop('GH_TOKEN', None)
        subprocess.run(cmd, cwd=source, check=True, env={**environment, **env})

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
    if '--published' in sys.argv:
        # On the first cutover the previous deployment only has the preview.
        for path in ('contributions', 'contributions-preview'):
            try:
                with urlopen(f'https://wufei-png.github.io/wufei-png/{path}/tour.json', timeout=60) as response:
                    snapshot.write_bytes(response.read())
                break
            except HTTPError as error:
                if error.code != 404 or path == 'contributions-preview':
                    raise
    elif os.getenv('TOUR_SNAPSHOT'):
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


def prepared():
    files = ('revision.txt', 'tour.json', 'data.json', 'index.html')
    return (all((DEST / name).is_file() for name in files)
            and (DEST / 'revision.txt').read_text().strip() == REVISION
            and (DEST / 'tour.json').stat().st_mtime >= (ROOT / 'src/tour-profile.json').stat().st_mtime)


if __name__ == '__main__':
    if '--published' in sys.argv and prepared():
        sys.exit(0)
    with tempfile.TemporaryDirectory() as tmp:
        prepare(Path(os.environ.get('TOUR_SOURCE', tmp)).resolve())
