"""Refresh the public, authored contribution snapshot with an authenticated gh CLI."""
import json
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

AUTHOR = 'wufei-png'
OUTPUT = Path(__file__).resolve().parents[1] / 'site/contributions/data.json'


def gh(*args):
    for attempt in range(3):
        try:
            return json.loads(subprocess.check_output(['gh', 'api', *args], timeout=60))
        except (subprocess.SubprocessError, json.JSONDecodeError):
            if attempt == 2:
                raise
            time.sleep(2 ** (attempt + 1))


def collect(kind):
    query = f'author:{AUTHOR} is:{kind} is:public -user:{AUTHOR}'
    pages = gh('--paginate', '--slurp', '-X', 'GET', 'search/issues',
               '-f', f'q={query}', '-F', 'per_page=100', '-f', 'sort=created')
    items = [item for page in pages for item in page['items']]
    if (any(p['incomplete_results'] or p['total_count'] != len(items) for p in pages)
            or len({i['id'] for i in items}) != len(items)):
        raise ValueError(f'Incomplete or changing {kind} search. Retry or split by date.')
    for item in items:
        repo = item['repository_url'].split('/repos/')[1]
        if (item['user']['login'] != AUTHOR or repo.split('/')[0].lower() == AUTHOR
                or (kind == 'pr') != ('pull_request' in item)):
            raise ValueError('Unexpected GitHub search result')
        merged = item.get('pull_request', {}).get('merged_at')
        yield item['node_id'], dict(repo=repo, number=item['number'], kind=kind,
                                    title=item['title'], date=item['created_at'][:10],
                                    created_at=item['created_at'], merged_at=merged,
                                    state='merged' if merged else item['state'])


def snapshot():
    rows = dict([*collect('pr'), *collect('issue')])
    # Only show closing references between contributions that are both in this snapshot.
    query = """query($ids:[ID!]!){nodes(ids:$ids){
      id ... on PullRequest { closingIssuesReferences(first:100){nodes{id} pageInfo{hasNextPage}} }
      ... on RepositoryNode {repository {visibility nameWithOwner}}
    }}"""
    ids = list(rows)
    for start in range(0, len(ids), 40):
        batch = ids[start:start+40]
        result = gh('graphql', '-f', f'query={query}', *[v for i in batch for v in ('-f', f'ids[]={i}')])
        nodes = result['data']['nodes']
        if [node['id'] for node in nodes] != batch:
            raise ValueError('Missing records')
        for node in nodes:
            row = rows[node['id']]
            if node['repository'] != {'visibility': 'PUBLIC', 'nameWithOwner': row['repo']}:
                raise ValueError('Repository visibility or name changed')
            if row['kind'] == 'pr':
                refs = node['closingIssuesReferences']
                if refs['pageInfo']['hasNextPage']:
                    raise ValueError('Closing references truncated')
                links = [rows[n['id']] for n in refs['nodes'] if n['id'] in rows]
                if links:
                    row['targets'] = [f"{i['repo']}#{i['number']}" for i in links]
    return sorted(rows.values(), key=lambda i: i['date'], reverse=True)


if __name__ == '__main__':
    records = snapshot()
    now = datetime.now(timezone.utc)
    metadata = json.dumps({'asOf': now.date().isoformat(), 'syncedAt': now.isoformat(timespec='seconds')})
    lines = [json.dumps(row, ensure_ascii=False) for row in records]
    OUTPUT.write_text(metadata[:-1] + ', "items":[\n' + ',\n'.join(lines) + '\n]}\n')
    print(f'Exported {len(records)} public contributions at {now.isoformat()}')
