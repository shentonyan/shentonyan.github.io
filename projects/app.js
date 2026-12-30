/* Uses the project-list design by Anthony Fu. See licenses/Anthony-Fu-MIT.txt. */
(() => {
'use strict'
const {author,groups,projects}=window.portfolioData
const $=id=>document.getElementById(id)
const root=document.documentElement
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
const stored=k=>{try{return localStorage.getItem(k)} catch {return null}}
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
let zh=stored('sy-projects-lang')?stored('sy-projects-lang')==='zh':navigator.language.toLowerCase().startsWith('zh')
let quiet=stored('sy-motion')?stored('sy-motion')==='off':reduce.matches
const labels={
 gallery:['Gallery','画廊'],directory:['Index','目录'],prev:['Previous project','上一个项目'],next:['Next project','下一个项目'],
 bio:['About Shenton Yan','关于 Shenton Yan'],blog:['Blog','博客'],projects:['Projects','项目'],
 lede:['Research, tools and experiments by Shenton Yan.','Shenton Yan 的研究、工具与小实验'],
 latest:['Recent updates','最近更新'], languages:['Languages','项目语言'],
 theme:['Switch color scheme','切换明暗主题'],translate:['切换到中文','Switch to English'],
 index:['Jump to a group','跳到分组'],search:['Search projects (/)','搜索项目 (/)'],prism:['Open Black Prism','放大三棱镜'],
 rank:['All projects by stars','按星标数查看全部项目'],back:['Back to top','回到页首'],close:['Close','关闭'],clear:['Show all groups','查看所有分组'],
 current:['Recent Work','近期项目'],credits:['Credits','致谢'],stop:['Pause motion','暂停动效'],start:['Play motion','开启动效'],
 normal:['Browse by topic','按主题浏览'],stars:['By Stars','按星标排序'],all:['All languages','全部语言'],
 noMatch:['No projects found.','没有匹配的项目。'],placeholder:['Name, topic or language','项目名、主题或语言'],searchHeading:['Find a project','搜索项目'],
 tip:['Projects grouped by their primary language on GitHub.','每个仓库按 GitHub 标记的主语言计入一次。'],
 chron:['Latest Updates','最近更新'],notices:['Licenses and notices','许可与署名'],art:['Black Prism','三棱镜'],
 focus:['Updated','更新于'],dot:['Primary language','主语言']
}
const t=k=>labels[k][zh?1:0]
const txt=o=>o[zh?'zh':'en']
const svg=i=>'<svg aria-hidden="true" focusable="false"><use href="#i-'+i+'"/></svg>'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const href=p=>'https://github.com/'+author+'/'+encodeURIComponent(p.repo)
const ext=(url,title)=>'<a target="_blank" rel="noopener" href="'+url+'">'+title+'</a>'
const colors={Python:'#488cbc',TypeScript:'#3178c6',HTML:'#e86d4a',JavaScript:'#e0b21c',TeX:'#579344',Solidity:'#b3744d','Jupyter Notebook':'#e49231',Lean:'#738dd6',PowerShell:'#5b82ad',NetLogo:'#df6871'}
const color=l=>colors[l]||'#969ca5'
const languages=[...new Set(projects.map(p=>p.language))].map(lang=>[lang,projects.filter(p=>p.language===lang).length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
const byDate=(a,b)=>b.changed.localeCompare(a.changed)||a.repo.localeCompare(b.repo)
const sortDate=projects.slice().sort(byDate)
const category=p=>groups.find(g=>g.id===p.group)
const date=p=>new Intl.DateTimeFormat(zh?'zh-CN':'en-GB',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Hong_Kong'}).format(new Date(p.changed))
let order='topics', language='', themeBusy=false
const stateGroups=()=>{
  const pool=language?sortDate.filter(p=>p.language===language):sortDate
  if(order==='stars')return [{id:'stars',name:t('stars'),list:pool.slice().sort((a,b)=>b.stars-a.stars||byDate(a,b))}]
  if(order==='latest'||language)return [{id:'recent',name:language||t('chron'),list:pool}]
  const latest=pool.slice(0,3)
  return [{id:'recent',name:t('current'),list:latest},...groups.map(group=>({id:group.id,name:txt(group),list:projects.filter(p=>p.group===group.id&&!latest.includes(p))}))].filter(s=>s.list.length)
}
function setMotion(){
  root.classList.toggle('still',quiet)
  $('motion').textContent=quiet?t('start'):t('stop')
  for (const elem of document.querySelectorAll('[data-moving]')) {
    const attr=elem.tagName==='SOURCE'?'srcset':'src'
    if(!elem.dataset.still)elem.dataset.still=elem.getAttribute(attr)
    elem.setAttribute(attr,quiet?elem.dataset.still:elem.dataset.moving)
  }
}
function setThemeIcon(){$('workTheme').innerHTML=$('theme').innerHTML=svg(root.dataset.theme==='dark'?'moon':'sun')}
function translate(){
  root.lang=zh?'zh-CN':'en'
  document.title=t('projects')+' — Shenton Yan'
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i))
  document.querySelectorAll('[data-tip]').forEach(e=>{e.title=t(e.dataset.tip);e.setAttribute('aria-label',e.title)})
  setMotion()
  setThemeIcon()
}
function tile(p){
  const title=escape(p.title), lang=escape(p.language), content=escape(txt(p))
  const end=title.lastIndexOf(' ')+1
  const label=title.slice(0,end)+'<span class="tail">'+title.slice(end)
  const detail=order==='stars'?('★ '+p.stars+' · '+lang):order==='latest'||language?(escape(date(p))+' · '+lang):''
  return '<a class="item" href="'+href(p)+'" data-project="'+escape(p.repo)+'" target="_blank" rel="noopener" title="'+title+' · '+lang+' · '+escape(date(p))+'">'+
    '<svg class="pic" aria-hidden="true"><use href="#i-'+p.icon+'"/></svg><span class="copy">'+
    '<span class="name">'+label+'<span class="lang" style="--dot:'+color(p.language)+'" role="img" aria-label="'+t('dot')+' '+lang+'"></span></span></span>'+
    '<span class="desc">'+content+'</span>'+(detail?'<span class="date">'+detail+'</span>':'')+'</span></a>'
}
let sections=[]
function render(){
  const model=stateGroups()
  $('groups').innerHTML=model.map((s,i)=>'<section class="cluster" id="'+s.id+'" style="--order:'+i+'"><h2><a href="#'+s.id+'">'+escape(s.name)+'</a></h2><div class="grid">'+s.list.map(tile).join('')+'</div></section>').join('')
  $('toc-list').innerHTML=model.map(s=>'<a href="#'+s.id+'">'+escape(s.name)+'</a>').join('')
  sections=[...document.querySelectorAll('.cluster')]
  const filtered=order!=='topics'||!!language
  $('selection').hidden=!filtered
  $('selection').firstElementChild.textContent=[language,order==='stars'?t('stars'):order==='latest'?t('latest'):'',model.reduce((n,s)=>n+s.list.length,0)+' '+(zh?'个项目':'projects')].filter(Boolean).join(' · ')
  $('latest').setAttribute('aria-pressed',order==='latest')
  $('langs').setAttribute('aria-pressed',!!language)
  $('ranking').innerHTML=svg(filtered?'folders':'star')+'<span>'+t(filtered?'normal':'rank')+'</span>'
  closeToc()
  syncScroll()
}
function clearHash(){if(location.hash){try{history.replaceState({},'',location.href.split('#')[0])}catch{}}}
function show(next='topics',filter=''){
  try{history.replaceState({},'','#index')}catch{}
  order=next;language=filter
  render()
  window.scrollTo({top:0,behavior:'instant'})
}
$('workLang').onclick=$('translate').onclick=()=>{
  zh=!zh;save('sy-projects-lang',zh?'zh':'en')
  translate();render();drawGallery()
  window.refract()
  if($('work').open){
    const lab=$('lab'), scroll=work.scrollTop
    const chosen=[...lab.querySelectorAll('button[aria-pressed]')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
    const value=lab.querySelector('input')?.value,sealed=lab.querySelector('.al-closed')
    describe(current)
    if(chosen>=0)$('lab').querySelectorAll('button[aria-pressed]')[chosen]?.click()
    if(value){const slider=$('lab').querySelector('input');slider.value=value;slider.dispatchEvent(new Event('input'))}
    if(sealed)$('lab').querySelector('.al-mail')?.click()
    work.scrollTop=scroll
  }
}
$('motion').onclick=()=>{quiet=!quiet;save('sy-motion',quiet?'off':'on');setMotion();resizeDots()}
reduce.addEventListener('change',e=>{if(!stored('sy-motion')){quiet=e.matches;setMotion();resizeDots()}})
const systemTheme=matchMedia('(prefers-color-scheme:dark)')
systemTheme.addEventListener('change',ev=>{
  if(!['light','dark'].includes(stored('theme'))){root.dataset.theme=ev.matches?'dark':'light';setThemeIcon();resizeDots()}
})
$('theme').onclick=$('workTheme').onclick=async ev=>{
  if(themeBusy)return
  const flip=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'; save('theme',root.dataset.theme);setThemeIcon();resizeDots()}
  if (!document.startViewTransition||quiet||reduce.matches) {flip();return}
  themeBusy=true
  const r=ev.currentTarget.getBoundingClientRect(),x=ev.detail?ev.clientX:r.x+r.width/2,y=ev.detail?ev.clientY:r.y+r.height/2
  const dist=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))
  try {
    const transition=document.startViewTransition(flip)
    await transition.ready
    await root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+dist+'px at '+x+'px '+y+'px)']},
      {duration:430,easing:'ease-out',pseudoElement:'::view-transition-new(root)'}).finished
    await transition.finished
  }catch{}finally{themeBusy=false}
}
$('latest').onclick=()=>show(order==='latest'?'topics':'latest',language)
$('ranking').onclick=()=>show(order==='topics'&&!language?'stars':'topics')
$('selection').querySelector('button').onclick=()=>show()
$('back').onclick=()=>{
  if(document.body.dataset.view==='index'){try{history.replaceState({},'','#index')}catch{}}
  else clearHash()
  window.scrollTo({top:0,behavior:quiet?'instant':'smooth'})
}
function syncScroll(){
  $('back').hidden=scrollY<300
  const active=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.38).at(-1)||sections[0]
  for(const a of $('toc-list').children)a.classList.toggle('active',a.hash==='#'+active?.id)
}
let tocTimer,pinned=false
function toggleToc(open){
  clearTimeout(tocTimer)
  $('toc').classList.toggle('open',open)
  $('toc-list').hidden=!open
  $('toc-button').setAttribute('aria-expanded',open)
  if(!open)pinned=false
}
function closeToc(){toggleToc(false)}
$('toc-button').onclick=()=>{pinned=!pinned;toggleToc(pinned)}
$('toc').onpointerenter=e=>{if(e.pointerType==='mouse')toggleToc(true)}
$('toc').onpointerleave=()=>{if(!pinned)tocTimer=setTimeout(closeToc,230)}
$('toc-list').onclick=()=>closeToc()
document.addEventListener('pointerdown',e=>{if(!$('toc').contains(e.target))closeToc()})
document.addEventListener('focusin',e=>{if(!$('toc').contains(e.target))closeToc()})
window.addEventListener('scroll',syncScroll,{passive:true})

const popup=$('popup')
function dialog(title,html,art=false){
  closeToc()
  $('caption').textContent=title
  $('inside').innerHTML=html
  popup.classList.toggle('art',art)
  popup.showModal()
  popup.scrollTop=0
}
popup.querySelector('.close').onclick=()=>popup.close()
popup.addEventListener('close',()=>{$('inside').replaceChildren()})
popup.addEventListener('click',e=>{
  if(e.target!==popup)return
  const r=popup.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()
})
$('langs').onclick=()=>{
  const entries=[['',projects.length],...languages]
  dialog(t('languages'),'<p>'+t('tip')+'</p>'+entries.map(([l,count])=>
    '<button class="choice" data-language="'+escape(l)+'">'+(l?'<span class="lang" style="--dot:'+color(l)+'"></span>':svg('folders'))+
    '<span>'+escape(l||t('all'))+'</span>'+(language===l?svg('check'):'')+'<span>'+count+'</span></button>').join(''))
  $('inside').querySelectorAll('.choice').forEach(b=>b.onclick=()=>{popup.close();show(order,b.dataset.language)})
}
function search(){
  dialog(t('searchHeading'),'<input id="search" type="search" autocomplete="off" spellcheck="false" aria-label="'+t('placeholder')+'" placeholder="'+t('placeholder')+'"><div id="results"></div>')
  const input=$('search')
  function update(){
    const words=input.value.trim().toLowerCase().split(/\s+/)
    const results=sortDate.filter(p=>{
      const haystack=[p.title,p.repo,p.en,p.zh,p.language,category(p).en,category(p).zh].join(' ').toLowerCase()
      return words.every(w=>haystack.includes(w))
    })
    $('results').innerHTML=results.length?results.map(p=>'<a class="result" href="'+href(p)+'" target="_blank" rel="noopener">'+svg(p.icon)+'<span>'+escape(p.title)+'</span><small>'+escape(p.language)+'</small></a>').join(''):'<p>'+t('noMatch')+'</p>'
    $('results').scrollTop=0
  }
  input.oninput=update
  input.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();popup.close();return}
    if(e.key==='Enter')$('results').querySelector('a')?.click()
    if(e.key==='ArrowDown'){e.preventDefault();$('results').querySelector('a')?.focus()}
  }
  input.focus()
  update()
}
$('find').onclick=search
document.addEventListener('keydown',e=>{
  if(popup.open||$('work').open)return
  if(e.key==='Escape')closeToc()
  if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&e.key==='/'){e.preventDefault();search()}
})
$('prism').onclick=()=>{
  dialog(t('art'),'<img alt="Black Prism" src="'+$('prism').querySelector('img').getAttribute('src')+'"><p>'+ext('https://ascii.rest/black-prism/','Black Prism')+' · @bas3line · @satvikxs</p>',true)
}
$('about').onclick=()=>{
  const a=ext('https://antfu.me/projects','Anthony Fu'),b=ext('https://ascii.rest/black-prism/','Black Prism')
  dialog(t('credits'),'<p>Shenton Yan · '+ext('https://github.com/shentonyan','GitHub')+'</p><p>'+
    (zh?'项目布局参考 '+a+' 的作品页。页面数据来自公开仓库，时间按香港时区显示。':'Project layout adapted from '+a+'’s project page. Repository dates use Hong Kong time.')+
    '</p><p>'+(zh?'画廊灵感来自 ':'Gallery inspired by ')+ext('https://www.yanirnulman.com/','Yanir Nulman')+(zh?'。微缩物件为 AI 生成的插画。':'. Miniatures are AI-generated illustrations.')+'</p><p>'+b+' · @bas3line · @satvikxs<br>Phosphor Icons · Inter</p><details><summary>'+t('notices')+'</summary><pre></pre></details>')
  $('inside').querySelector('pre').textContent=$('licenses').textContent
}
// Framing for each miniature in the single transparent sprite, in original pixels.
const pieces=[
 ['RoomFlight-JEPA',10,48,418,382,1.05,'A drone follows Mandarin commands.','无人机听中文口令选房间。'],
 ['auction-gan-lab',429,49,823,400,.94,'See how auction rules change bids.','看拍卖规则如何改变出价。'],
 ['ExpoRide',848,42,1252,397,.97,'Find a cleaner ride for couriers.','比较骑行耗时与污染暴露。'],
 ['sealed-bid-award-erc',25,414,395,810,.82,'Open sealed bids and set a price.','开标，选出赢家并定价。'],
 ['Cathay-Hackathon-2026-TeamE507',416,454,844,760,1.13,'Plan repairs across a fleet.','给整支机队安排检修。'],
 ['heuristic-learning-imagenet',846,436,1243,791,.96,'Classify photos using statistics.','用统计特征给照片分类。'],
 ['stable-matching-lab',14,850,402,1243,.9,'See who ends up together.','看双方偏好如何影响配对。'],
 ['continuous-curvature',429,835,812,1215,.86,'Spot sudden bends in smooth curves.','找出圆角里曲率突变的位置。'],
 ['star-isles',849,813,1237,1248,.84,'Explore my work on a pixel island.','在像素海岛上逛我的作品。']
].map(([repo,x,y,right,bottom,size,en,zh],i)=>{
  const p=projects.find(p=>p.repo===repo),w=right-x,h=bottom-y
  const ray=['#fa4d58','#ff923b','#f7c12f','#59c67e','#18c5cd','#4795ff','#667df7','#8664f7','#c071ff'][i]
  return {p,i,size,ray,en,zh,style:'--art-width:'+size+';--ratio:'+w+'/'+h+';--crop:'+1254/w*100+'% '+1254/h*100+'%;--pos:'+x/(1254-w)*100+'% '+y/(1254-h)*100+'%;--ray:'+ray}
})
const figure=o=>'<span class="specimen" aria-hidden="true" style="'+o.style+'"><span class="model"><span class="cutout"></span></span></span>'
const work=$('work')
let current=0,source=null
function drawGallery(){
  $('shelf').innerHTML=pieces.map(o=>'<button class="piece" aria-haspopup="dialog" data-repo="'+escape(o.p.repo)+'">'+figure(o)+
    '<strong>'+escape(o.p.title)+'</strong><span class="summary">'+escape(txt(o))+'</span></button>').join('')
  $('allWorks').firstElementChild.textContent=zh?'查看全部 '+projects.length+' 个项目':'All '+projects.length+' projects'
  document.querySelectorAll('.piece').forEach((button,i)=>{
    button.onpointerenter=button.onfocus=()=>window.refract(i)
    button.onpointerleave=button.onblur=()=>window.refract()
    button.onpointermove=ev=>{
      if(quiet||reduce.matches||ev.pointerType!=='mouse')return
      const r=button.getBoundingClientRect()
      button.style.setProperty('--drift',((ev.clientX-r.left)/r.width-.5)*10+'px')
      button.style.setProperty('--lean',((ev.clientX-r.left)/r.width-.5)*8+'deg')
    }
    button.onclick=()=>openPiece(i,button,true)
  })
}
function changeView(index,reset=true){
  document.body.dataset.view=index?'index':'gallery'
  $('directory').hidden=$('toc').hidden=!index
  $('collection').hidden=index
  $('asIndex').setAttribute('aria-pressed',index)
  $('asGallery').setAttribute('aria-pressed',!index)
  closeToc()
  window.refract()
  if(reset){
    try{history.replaceState({},'',location.href.split('#')[0]+(index?'#index':''))}catch{}
    window.scrollTo({top:0,behavior:'instant'})
    const target=index?$('directory'):$('collection')
    if(!quiet&&!reduce.matches)target.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'})
  }
  syncScroll()
}
$('asIndex').onclick=()=>changeView(true)
$('allWorks').onclick=()=>{changeView(true);$('asIndex').focus({preventScroll:true})}
$('asGallery').onclick=()=>changeView(false)
const projectPath=id=>'#project/'+encodeURIComponent(pieces[id].p.repo)
function navigate(){
  const id=pieces.findIndex(o=>projectPath(o.i)===location.hash)
  if(id>=0){
    if(document.body.dataset.view!=='gallery')changeView(false,false)
    if(work.open)describe(id)
    else openPiece(id,$('shelf').children[id],false)
    return
  }
  if(work.open)work.close()
  changeView(location.hash==='#index'||sections.some(s=>'#'+s.id===location.hash),false)
}
window.addEventListener('hashchange',navigate)
function describe(i){
  current=(i+pieces.length)%pieces.length
  const o=pieces[current],p=o.p,story=txt(window.projectStories[p.repo])
  document.title=p.title+' — Shenton Yan'
  $('position').textContent=(current+1)+' / '+pieces.length
  $('detail').innerHTML='<div class="stage" style="--ray:'+o.ray+'">'+figure(o)+'</div>'+
    '<div class="note"><div class="data"><span class="lang" style="--dot:'+color(p.language)+'"></span>'+escape(p.language)+'<i>·</i>'+escape(date(p))+'</div>'+
    '<h2 id="work-title" aria-live="polite">'+escape(p.title)+'</h2>'+
    '<h3>'+escape(story.question)+'</h3><p>'+escape(story.body)+'</p><div id="lab"></div>'+
    '<a class="source" href="'+href(p)+'" target="_blank" rel="noopener">'+svg('github-logo')+(zh?'查看源代码':'View on GitHub')+'<span aria-hidden="true">↗</span></a></div>'
  window.mountRoutes($('lab'),p.repo,zh)
  window.mountAuctions($('lab'),p.repo,zh)
  work.scrollTop=0
}
function openPiece(i,button,clicked){
  source=button
  if(clicked){try{history.pushState({fromGallery:true},'',projectPath(i))}catch{}}
  const r=source.querySelector('.model').getBoundingClientRect()
  describe(i)
  work.showModal()
  window.refract()
  work.scrollTop=0
  if(!clicked||quiet||reduce.matches)return
  const obj=work.querySelector('.model'),dest=obj.getBoundingClientRect()
  const x=r.left+r.width/2-dest.left-dest.width/2, y=r.top+r.height/2-dest.top-dest.height/2
  obj.animate([{transform:'translate('+x+'px,'+y+'px) scale('+r.width/dest.width+')'},{transform:'none'}],{duration:490,easing:'cubic-bezier(.16,.75,.18,1)'})
  $('detail').querySelector('.note').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:365,easing:'ease-out'})
}
function step(delta){
  describe(current+delta)
  try{history.replaceState(history.state,'',projectPath(current))}catch{}
  if(!quiet&&!reduce.matches)$('detail').animate([{opacity:0,transform:'translateX('+delta*12+'px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'})
}
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
function leavePiece(){
  if(history.state?.fromGallery&&location.hash===projectPath(current)&&history.length>1){history.back();return}
  clearHash()
  work.close()
}
$('return').onclick=leavePiece
work.addEventListener('cancel',e=>{e.preventDefault();leavePiece()})
work.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,textarea,[role=slider]')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
})
work.addEventListener('close',()=>{
  if(work.open)return
  document.title=t('projects')+' — Shenton Yan'
  $('detail').replaceChildren()
  const back=source?.isConnected?source:$('shelf').children[current]
  back?.focus({preventScroll:true})
  window.refract()
})
// A shallow field of moving points. Draw only while this tab is visible.
const canvas=$('dots'), ctx=canvas.getContext('2d')
let nodes=[],animation,last=0
function paint(now=0){
  if(document.hidden)return
  if(!quiet)animation=requestAnimationFrame(paint)
  if(now>0 && now-last<48)return
  last=now
  const t=now*.00019
  ctx.clearRect(0,0,innerWidth,innerHeight)
  const dark=root.dataset.theme==='dark'
  ctx.fillStyle=dark?'#aab1bf':'#92a0b0'
  for(const p of nodes){
    const a=Math.sin(p.z+t),b=Math.cos(p.k-t*.68),c=Math.sin(p.h+t*.83)
    const x=p.x+3.4*b*c+2*a,y=p.y+3.7*a*b+1.85*c
    ctx.globalAlpha=(dark?.48:1)*p.seed*(.125+.115*Math.sin(a*3+b-c))
    ctx.fillRect(x,y,1.65,1.65)
  }
  ctx.globalAlpha=1
}
function resizeDots(){
  cancelAnimationFrame(animation)
  if(!ctx)return
  const d=Math.min(2,devicePixelRatio||1)
  canvas.width=Math.ceil(innerWidth*d);canvas.height=Math.ceil(innerHeight*d)
  ctx.setTransform(d,0,0,d,0,0)
  nodes=[]
  for(let x=6;x<innerWidth+15;x+=15)for(let y=7;y<innerHeight+15;y+=15)
    nodes.push({x,y,z:x*.013+Math.sin(y*.017)*1.8,k:y*.014-Math.cos(x*.015),h:(x+y)*.008,seed:.54+.45*Math.abs(Math.sin(x*y))})
  paint()
}
window.addEventListener('resize',resizeDots)
document.addEventListener('visibilitychange',resizeDots)
translate()
render()
drawGallery()
navigate()
resizeDots()
if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
})()
