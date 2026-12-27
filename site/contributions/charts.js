import { t } from './locale.js'
function library(name, file, github, hint) {
  let ready
  return { name, hint, url: 'https://github.com/' + github, load() {
    return ready ??= new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.onload = resolve
      script.onerror = reject
      script.src = 'vendor/' + file + '.min.js'
      document.head.append(script)
    })
  }}
}
export const engines = {
  map: library('Cytoscape.js','cytoscape','cytoscape/cytoscape.js',t('Drag to pan · Scroll to zoom · Select a node · Orange links show closing references','拖动画布 · 滚轮缩放 · 点击节点聚焦 · 橙线表示关闭关联')),
  space: library('3d-force-graph','3d-force-graph','vasturiano/3d-force-graph',t('Drag to rotate · Scroll to zoom · Select a star · Orange links show closing references','拖动旋转 · 滚轮缩放 · 点击星点聚焦 · 橙线表示关闭关联')),
  sun: library('Apache ECharts','echarts','apache/echarts',t('Inner ring: repositories · Outer ring: PRs and issues','内圈选仓库 · 外圈选 PR 或 Issue · 每格一条贡献'))
}
const tau = 2 * Math.PI
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const colors = {author:'#f5edff', repo:'#8abbff', merged:'#ab95ff', open:'#42dfbe', closed:'#fd8396', issue:'#ffbd63'}
const tip = document.querySelector('#tip')
function tooltip(text, x, y) {
  tip.hidden = !text
  if (!text) return
  tip.textContent = text
  tip.style.left = Math.max(0, Math.min(x+12, tip.parentNode.clientWidth-tip.offsetWidth-8)) + 'px'
  tip.style.top = Math.max(0, Math.min(y+12, tip.parentNode.clientHeight-tip.offsetHeight-8)) + 'px'
}

// Pack repository clusters along a spiral. Reserve space for all their leaf nodes.
function pack(groups, aspect) {
  const hubs = []
  const stretch = Math.min(1.6, Math.max(.68, aspect))
  for (const [id, rows] of groups) {
    const radius = 15 + 13 * Math.sqrt(rows.length)
    for (let step = 0; ; step++) {
      const angle = step * 2.39996 + .37
      const dist = 6 * Math.sqrt(step)
      const x = Math.cos(angle)*dist*stretch, y = Math.sin(angle)*dist
      if (Math.hypot(x,y) < radius + 45) continue
      if (hubs.some(h => Math.hypot(h.x-x,h.y-y) < radius+h.radius+5)) continue
      hubs.push({id,x,y,radius})
      break
    }
  }
  return hubs
}
// Distribute clusters on a sphere so rotation reveals repositories at different depths.
function sphere(groups) {
  return groups.map(([,rows],i) => {
    const y = 1 - 2*((i*0.61803399 + .34)%1)
    const angle = i*2.924 + .85
    const radius = 166 + Math.sqrt(rows.length)*15
    const equator = Math.sqrt(1-y*y)
    return {x:radius*equator*Math.cos(angle),y:radius*y,z:radius*equator*Math.sin(angle)}
  })
}
function network(groups, repo, selected, aspect, space) {
  const hubs = repo ? [{x:0,y:0,z:0}] : space ? sphere(groups) : pack(groups, aspect)
  const nodes = [], links = []
  const active = new Set([selected])
  const ids = new Set(groups.flatMap(([,rows]) => rows.map(i => i.id)))
  if (!repo) nodes.push({id:'author',x:0,y:0,z:0,size:27,label:'wufei-png',type:'author',info:'@wufei-png'})
  groups.forEach(([id, rows], index) => {
    const {x,y,z=0} = hubs[index]
    const name = id.split('/')[1]
    const size = repo ? 30 : 8 + Math.sqrt(rows.length)*2.7
    nodes.push({id,x,y,z,size,type:'repo',label: repo || index < 12 ? name : '',info:id+' · '+rows.length})
    if (!repo) links.push({source:'author',target:id,main:true})
    // Place connected pairs next to each other in the focused view.
    const sorted = []
    for (const item of rows) {
      if (sorted.includes(item)) continue
      sorted.push(item)
      if (repo) sorted.push(...rows.filter(r => item.related.includes(r.id) && !sorted.includes(r)))
    }
    sorted.forEach((item, j) => {
      const a = repo ? j*tau/rows.length - Math.PI/2 : j*2.39996 + index
      const r = repo ? 172 : 16 + 11.5*Math.sqrt(j+1)
      nodes.push({id:item.id, x:x+r*Math.cos(a), y:y+r*Math.sin(a),
        z:z+(repo ? 60 : 32)*Math.sin(j*2.3), size:repo ? 14 : 8, type:item.type,
        info:item.id+' · '+item.title, label:repo ? '#'+item.number : ''})
      links.push({source:id,target:item.id})
      for (const target of item.targets || []) {
        if (!ids.has(target)) continue
        links.push({source:item.id,target,pair:true})
        if (item.id === selected) active.add(target)
        if (target === selected) active.add(item.id)
      }
    })
  })
  for (const node of nodes) {
    node.active = active.has(node.id)
    node.color = colors[node.type]
  }
  return {nodes,links}
}

function mapChart(mount, graph, pick, repo) {
  const cy = window.cytoscape({
    container: mount, minZoom:.08, maxZoom:6, userPanningEnabled:true, boxSelectionEnabled:false,
    elements:[
      ...graph.nodes.map(n => ({data:n,position:{x:n.x,y:n.y},classes:n.active?'active':''})),
      ...graph.links.map(l => ({data:l,classes:l.pair?'pair':l.main?'main':''}))
    ],
    layout:{name:'preset',padding:36},
    style:[
      {selector:'node',style:{width:'data(size)',height:'data(size)','background-color':'data(color)',
        label:'data(label)',color:'#f1f5ff','font-size':repo?11:14,'font-weight':500,
        'text-outline-color':'#0d1526','text-outline-width':2,'text-margin-y':-5,
        'overlay-padding':4,'overlay-color':'data(color)','overlay-opacity':.09}},
      {selector:'node[type="repo"]',style:{'border-color':'#ccdeff','border-width':1.5,'overlay-padding':7,'overlay-opacity':.13}},
      {selector:'node[type="author"]',style:{'overlay-padding':12,'overlay-opacity':.16,'font-size':17}},
      {selector:'edge',style:{width:1.25,'line-color':'#526b91',opacity:.66,'curve-style':'straight'}},
      {selector:'edge.main',style:{width:1,'line-color':'#749edc',opacity:.32}},
      {selector:'edge.pair',style:{width:2.4,'line-color':colors.issue,opacity:1,'curve-style':'bezier'}},
      {selector:'.fade',style:{opacity:.13}},
      {selector:'node.active, node.hot',style:{'border-width':3,'border-color':'white','overlay-opacity':.4,'z-index':5}}
    ]
  })
  const fit = () => { cy.resize(); cy.fit(undefined, repo?48:26); if(cy.zoom()>1.65){cy.zoom(1.65);cy.center()} }
  fit()
  const observer = new ResizeObserver(fit)
  observer.observe(mount)
  cy.on('tap','node', e => pick(e.target.id()))
  cy.on('mouseover','node', e => {
    const node = e.target
    const pos = node.renderedPosition()
    tooltip(node.data('info'),pos.x,pos.y)
    mount.style.cursor = 'pointer'
    cy.batch(() => {
      cy.elements().difference(node.closedNeighborhood()).addClass('fade')
      node.addClass('hot')
    })
  })
  cy.on('mouseout drag pan zoom', () => {
    tooltip()
    mount.style.cursor = ''
    cy.elements('.fade, .hot').removeClass('fade hot')
  })
  return () => { observer.disconnect(); cy.destroy() }
}

function sunChart(mount, groups, pick, selected) {
  const chart = window.echarts.init(mount)
  const count = groups.reduce((sum,[,rows]) => sum+rows.length,0)
  const palette = ['#426aa4','#6f59ac','#307f90','#425586','#76508d','#386696']
  chart.setOption({
    animation:!reduce,
    title:{text:String(count),subtext:groups.length+t(' repos',' 个仓库'),left:'center',top:'center',
      textStyle:{color:'#fff',fontSize:32},subtextStyle:{color:'#acbdd9',fontSize:13}},
    series:[{type:'sunburst',radius:['24%','92%'],sort:null,nodeClick:false,
      emphasis:{focus:'ancestor'}, itemStyle:{borderColor:'#0d1423',borderWidth:1},
      levels:[{}, {radius:['24%','69%']},{radius:['69%','92%']}],
      data:groups.map(([repo,rows],i)=>({
        id:repo, name:repo.split('/')[1],info:repo+' · '+rows.length,
        itemStyle:{color:palette[i%palette.length]},
        label:{show:groups.length>1 && rows.length/count>.018,rotate:'radial',color:'#fff',width:Math.min(132,mount.clientWidth*.18,mount.clientHeight*.18),overflow:'truncate'},
        children:rows.map(item=>({
          id:item.id,name:'#'+item.number,value:1,info:item.id+' · '+item.title,
          itemStyle:{color:colors[item.type],borderColor:item.id===selected?'white':'#0e1423',borderWidth:item.id===selected?4:1},
          label:{show:count<=32 && mount.clientWidth>450,color:'#081126',rotate:'radial',fontSize:11}
        }))
      }))
    }]
  })
  chart.on('click', e => { if(e.data?.id) pick(e.data.id) })
  chart.on('mousemove', e => { if(e.data) tooltip(e.data.info,e.event.offsetX,e.event.offsetY) })
  chart.on('mouseout',()=>tooltip())
  const observer = new ResizeObserver(()=>chart.resize())
  observer.observe(mount)
  return () => {observer.disconnect(); chart.dispose()}
}

function spaceChart(mount, data, pick, repo) {
  mount.classList.add('cosmos')
  const spin = document.querySelector('#spin')
  const graph = new window.ForceGraph3D(mount, {controlType:'orbit',rendererConfig:{alpha:true,antialias:true}})
    .width(mount.clientWidth).height(mount.clientHeight).backgroundColor('rgba(0,0,0,0)')
    .showNavInfo(false).nodeLabel('').nodeColor('color').nodeOpacity(1).nodeResolution(16)
    .nodeVal(n=>Math.pow(n.size * (n.active ? .9 : .59),3)).nodeRelSize(1)
    .linkColor(l=>l.pair?colors.issue:l.main?'#729ae2':'#96b0de').linkOpacity(.44)
    .linkWidth(l=>l.pair?1.6:0).linkDirectionalParticles(l=>!reduce && l.main?1:0)
    .linkDirectionalParticleWidth(1.8).linkDirectionalParticleSpeed(.005)
    .enableNodeDrag(false).cooldownTicks(0)
    .onNodeClick(n=>pick(n.id))
    .onNodeHover(n=>{
      if (!n) return tooltip()
      const pos=graph.graph2ScreenCoords(n.x,n.y,n.z)
      tooltip(n.info,pos.x,pos.y)
    })
  const extent = Math.max(100,...data.nodes.map(n=>Math.hypot(n.x,n.y,n.z)))
  const distance = extent * (repo ? 2.65 : 2.42) * Math.max(1,mount.clientHeight/mount.clientWidth)
  graph.graphData(data).cameraPosition({x:0,y:0,z:distance})
  const controls = graph.controls()
  controls.autoRotateSpeed = .65
  function rotate(flag) {
    controls.autoRotate = flag
    spin.textContent = flag?t('Pause','暂停旋转'):t('Rotate','开始旋转')
  }
  rotate(!reduce)
  spin.hidden = false
  spin.onclick = () => rotate(!controls.autoRotate)
  controls.addEventListener('start',()=>{ rotate(false); tooltip() })
  const labels = data.nodes.filter(n=>n.label && (n.type==='repo' || n.type==='author' || n.active))
    .slice(0,repo?5:9).map(n=>{
      const label = document.createElement('span')
      label.className='tag'
      label.textContent=n.label
      mount.append(label)
      return {n,label,width:label.offsetWidth}
    })
  const glow = document.createElement('canvas')
  glow.className = 'glow'
  mount.append(glow)
  const ctx = glow.getContext('2d')
  const stars = data.nodes.filter(n=>n.type==='repo'||n.type==='author'||n.active)
  let frame
  function track() {
    if (glow.width!==mount.clientWidth || glow.height!==mount.clientHeight) {
      glow.width=mount.clientWidth
      glow.height=mount.clientHeight
    }
    ctx.clearRect(0,0,glow.width,glow.height)
    for (const n of stars) {
      const {x,y} = graph.graph2ScreenCoords(n.x,n.y,n.z)
      const r = n.size * (n.type==='author' ? 3.5 : 1.8)
      const light = ctx.createRadialGradient(x,y,0,x,y,r)
      light.addColorStop(0,n.color+'af')
      light.addColorStop(.3,n.color+'33')
      light.addColorStop(1,n.color+'00')
      ctx.fillStyle=light
      ctx.fillRect(x-r,y-r,r*2,r*2)
    }
    const occupied = []
    for (const {n,label,width} of labels) {
      const {x,y} = graph.graph2ScreenCoords(n.x,n.y,n.z)
      label.hidden = x < width/2+4 || x+width/2+4>mount.clientWidth || y<0 || y+34>mount.clientHeight ||
        occupied.some(p=>Math.abs(x-p.x)<(p.width+width)/2+6 && Math.abs(y-p.y)<24)
      if (!label.hidden) {
        occupied.push({x,y,width})
        label.style.left=x+'px'
        label.style.top=y+'px'
      }
    }
    frame=requestAnimationFrame(track)
  }
  track()
  const observer = new ResizeObserver(()=>graph.width(mount.clientWidth).height(mount.clientHeight))
  observer.observe(mount)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    graph.pauseAnimation()
    graph._destructor()
    graph.renderer().dispose()
    graph.renderer().forceContextLoss()
  }
}
export function render(view, mount, groups, repo, selected, pick) {
  if (view === 'sun') return sunChart(mount, groups, pick, selected)
  const data = network(groups, repo, selected, mount.clientWidth/mount.clientHeight, view === 'space')
  return view === 'map' ? mapChart(mount,data,pick,repo) : spaceChart(mount,data,pick,repo)
}
