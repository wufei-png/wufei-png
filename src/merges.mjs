export function recentMerges(items, limit = 4) {
  const seen = new Set()
  return items.filter(row => row.state === 'merged' && row.merged_at)
    .sort((a, b) => b.merged_at.localeCompare(a.merged_at))
    .filter(({repo}) => {
      if (seen.has(repo)) return false
      seen.add(repo)
      return true
    }).slice(0, limit)
}

export function readableTitle(title) {
  const match = title.match(/^(?:fix|feat|docs|perf|refactor|test|chore)(?:\(([^)]+)\))?!?:\s+(.+)$/i)
  if (!match) return title
  const [, scope, text] = match
  return (scope ? scope + ' · ' : '') + text[0].toUpperCase() + text.slice(1)
}
