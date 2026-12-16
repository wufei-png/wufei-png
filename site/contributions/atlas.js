import { engines, render } from './charts.js'

const $ = selector => document.querySelector(selector)
function el(tag, text, cls) {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  if (cls) node.className = cls
  return node
}
const types = ['merged', 'open', 'closed', 'issue']
const params = new URLSearchParams(location.search)
let view = Object.hasOwn(engines, params.get('view')) ? params.get('view') : 'map'
let filter = 'all', repo = '', selected = '', story = false
let dispose, version = 0
const {items, asOf, syncedAt} = await fetch('data.json', {cache:'no-cache'}).then(r => {
  if (!r.ok) throw Error('snapshot')
  return r.json()
}).catch(() => {
  $('#stage').textContent = '数据加载失败，请刷新页面。'
  throw Error('Missing snapshot')
})
const byId = new Map()
for (const item of items) {
  item.id = item.repo + '#' + item.number
  item.type = item.kind === 'issue' ? 'issue' : item.state
  item.related = [...(item.targets || [])]
  byId.set(item.id, item)
}
for (const item of items) {
  for (const id of item.targets || []) byId.get(id).related.push(item.id)
}
const lastSync = syncedAt
  ? new Date(syncedAt).toLocaleString('zh-CN', {timeZone:'Asia/Shanghai',hour12:false,dateStyle:'short',timeStyle:'short'}) + ' 北京时间'
  : asOf + ' UTC'
$('#freshness').append(el('span', '上次同步 ' + lastSync), el('span', '每 6 小时'))
$('#snapshot').textContent = 'GitHub 公开数据快照 · ' + lastSync + '。每 6 小时计划同步一次，刷新页面可查看最新快照。'
$('#about').onclick = () => $('dialog').showModal()
const groups = rows => {
  const grouped = new Map()
  for (const row of rows) {
    if (!grouped.has(row.repo)) grouped.set(row.repo, [])
    grouped.get(row.repo).push(row)
  }
  return [...grouped].sort((a,b) => b[1].length - a[1].length)
}
function focusRepo(name, id = '', guided = false) {
  repo = name
  selected = id
  story = guided
  update()
}
function showCase() {
  filter = 'all'
  $('#search').value = ''
  focusRepo('slidevjs/slidev', 'slidevjs/slidev#2960', true)
}
$('#story').onclick = showCase
$('#reset').onclick = () => {
  filter = 'all'
  $('#search').value = ''
  focusRepo('')
}
$('#search').oninput = () => focusRepo('')
for (const btn of document.querySelectorAll('[data-type]')) {
  btn.onclick = () => {
    filter = btn.dataset.type
    focusRepo(repo)
  }
}
for (const btn of document.querySelectorAll('[data-view]')) {
  btn.onclick = () => {
    view = btn.dataset.view
    history.replaceState(null, '', '?view=' + view)
    update()
  }
}
function link(text, url) {
  const a = el('a', text)
  a.href = 'https://github.com/' + url
  a.target = '_blank'
  a.rel = 'noopener'
  return a
}
function entry(item) {
  const box = el('article', null, 'item' + (selected === item.id ? ' active' : ''))
  const head = el('div', null, 'line')
  const label = el('span', (item.kind === 'issue' ? 'Issue' : 'PR') + ' #' + item.number + ' · ' + item.state)
  label.prepend(el('i', null, item.type))
  head.append(label, el('span', item.date))
  const path = item.kind === 'issue' ? '/issues/' : '/pull/'
  box.append(head, link(item.title + ' ↗', item.repo + path + item.number))
  for (const id of item.related) {
    const target = byId.get(id)
    const button = el('button', '↳ 关联 ' + (target.kind === 'pr' ? 'PR' : 'Issue') + ' #' + target.number)
    button.onclick = () => {
      $('#search').value = ''
      filter = 'all'
      focusRepo(target.repo, id)
    }
    box.append(button)
  }
  return box
}
function sidebar(grouped, rows) {
  const panel = $('#panel'), list = $('#list')
  panel.replaceChildren()
  list.replaceChildren()
  list.scrollTop = 0
  $('#summary').replaceChildren()
  for (const [n, text] of [[grouped.length,'仓库'],[rows.filter(i=>i.kind==='pr').length,'PR'],
    [rows.filter(i=>i.kind==='issue').length,'Issue'],[rows.filter(i=>i.state==='merged').length,'已合并']]) {
    const cell = el('div', text)
    cell.prepend(el('strong', n))
    $('#summary').append(cell)
  }
  const head = el('div', null, 'line')
  panel.append(head)
  if (repo) {
    const back = el('button', '← 仓库列表')
    back.onclick = () => focusRepo('')
    head.append(back, el('span', rows.length + ' 条'))
    const title = el('h3')
    title.append(link(repo + ' ↗', repo))
    panel.append(title)
    if (story) list.append(el('div', '01　Issue #2958 报告导出的 PPTX 可能带出未选幻灯片的演讲备注。\n02　PR #2960 修复了导出范围，让 PNG 和 PPTX 遵循预览选择。', 'case'))
    const order = story ? [repo+'#2958',repo+'#2960'] : [selected,...(byId.get(selected)?.related || [])]
    const rank = i => order.includes(i.id) ? order.indexOf(i.id) : Infinity
    for (const row of [...rows].sort((a,b) => rank(a)-rank(b))) list.append(entry(row))
  } else {
    head.append(el('span', '仓库 · 按贡献数排序'), el('span', rows.length + ' 条'))
    for (const [name, group] of grouped) {
      const button = el('button', null, 'repo')
      const line = el('div', null, 'row')
      line.append(el('span', name.split('/')[1]), el('span', group.length, 'count'))
      const bar = el('div', null, 'bar')
      for (const type of types) {
        const part = el('span', null, type)
        part.style.width = group.filter(i => i.type === type).length / grouped[0][1].length * 100 + '%'
        bar.append(part)
      }
      button.append(el('small',name.split('/')[0]), line, bar)
      button.onclick = () => focusRepo(name)
      list.append(button)
    }
  }
}
function pick(id) {
  if (id === 'author') return focusRepo('')
  const item = byId.get(id)
  if (item) focusRepo(item.repo, id)
  else focusRepo(id)
}
async function update() {
  const current = ++version
  dispose?.()
  dispose = null
  $('#tip').hidden = $('#spin').hidden = true
  const stage = $('#stage')
  stage.replaceChildren()
  const query = $('#search').value.toLowerCase().trim()
  const matches = items.filter(i => (!repo || i.repo === repo) && (i.id + ' ' + i.title).toLowerCase().includes(query))
  for (const btn of document.querySelectorAll('[data-type]')) {
    const type = btn.dataset.type
    btn.setAttribute('aria-pressed', type === filter)
    btn.querySelector('b').textContent = matches.filter(i => type === 'all' || i.type === type).length
  }
  for (const btn of document.querySelectorAll('[data-view]')) btn.setAttribute('aria-pressed', view === btn.dataset.view)
  const rows = matches.filter(i => filter === 'all' || i.type === filter)
  const grouped = groups(rows)
  sidebar(grouped, rows)
  const engine = engines[view]
  $('#hint').textContent = engine.hint
  $('#engine').textContent = engine.name + ' ↗'
  $('#engine').href = engine.url
  if (!rows.length) {
    stage.textContent = '没有匹配记录，试试其他筛选条件。'
    return
  }
  const mount = el('div', null, 'mount')
  stage.append(mount)
  try {
    await engine.load()
    if (current !== version) return
    dispose = render(view, mount, grouped, repo, selected, pick)
  } catch (error) {
    if (current !== version) return
    console.error(error)
    stage.textContent = view === 'space' ? '3D 需要 WebGL 2，请切换至关系图。' : '图表加载失败，请刷新重试。'
  }
}
if (params.get('case') === 'slidev') showCase()
else update()
