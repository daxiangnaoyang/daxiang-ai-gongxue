const all=s=>[...document.querySelectorAll(s)]
all('.work button').forEach((button,i)=>button.onclick=()=>{
 all('.work button').forEach(b=>b.setAttribute('aria-pressed',b===button))
 all('.work article').forEach((a,j)=>a.hidden=i!==j)
})
const search=document.querySelector('input[type=search]')
if(search){
 const chapters=all('#lessons details'), mode=document.querySelector('#mode')
 const titles=['从一件小事开始','大模型','与 AI 协作','智能体','工具选择','WorkBuddy','多工具进阶','个人工作系统','实战案例','编程与开源']
 const routes=[
  ['零基础入门','新手 小白 入门','0-1 1-3 2-2','从今天的待办里挑一件，写出给 AI 的任务说明和自己要检查的两件事。'],
  ['日常办公','周报 报告 办公 效率','2-3 5-2 2-6','给 AI 一周记录，整理一份带出处的周报。逐条核对日期和数字。'],
  ['公众号与自媒体','写作 内容创作 文章','2-2 8-2 8-5','口述一个观点，追问出细节，留下文章初稿和一条待审核的朋友圈文案。'],
  ['整理知识库','知识管理 笔记 收藏','7-2 7-4 7-5','把三篇收藏分到同一个项目，写下查找规则，试着找回一段原文。'],
  ['处理重复任务','自动化 定时 重复','3-1 7-6 7-13','把每天整理信息的步骤写成清单，手动跑通后再设置定时任务。'],
  ['个人工作系统','工作流 工作空间','7-2 7-5 7-14','建一个项目文件夹，留下说明书和验收清单。换一份材料再跑一次。']
 ]
 const picks=document.querySelector('.picks'), suggestion=document.querySelector('.suggestion')
 function recommend(index){
  all('.picks button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index))
  const route=routes[index]
  suggestion.replaceChildren()
  const task=document.createElement('p')
  task.textContent=route[3]
  suggestion.append(task)
  route[2].split(' ').forEach((id,i)=>{
   const link=document.createElement('a')
   link.href='#ch'+id
   link.textContent=(i+1)+' · '+document.getElementById('ch'+id).firstChild.textContent+' ↗'
   suggestion.append(link)
  })
 }
 routes.forEach(([label],i)=>{
  const btn=document.createElement('button')
  btn.textContent=label
  btn.onclick=()=>{search.value='';reset();show();recommend(i)}
  picks.append(btn)
 })
 recommend(0)
 const atlas=document.querySelector('#atlas')
 const render=drawCourse(atlas,chapters,titles)
 atlas.addEventListener('click',e=>{
  if(!e.target.closest('.topics button'))return
  search.value=''
  reset()
  show()
 })
 document.querySelector('#roadmap').addEventListener('click',e=>{
  if(!e.target.closest('.station'))return
  search.value=''
  reset()
  show()
 })
 mode.hidden=false
 function show(target,full=false){
 const q=search.value.trim().toLowerCase()
 const route=routes.find(([label,aliases])=>q&&(label.includes(q)||aliases.split(' ').includes(q)))
 const matches=route?.[2].split(' ').map(id=>'ch'+id)??[]
 document.querySelector('#ppt-guide').hidden=!['ppt','幻灯片'].includes(q)
 let count=0
 chapters.forEach(c=>{
 for(const item of c.querySelectorAll('li')){
 item.hidden=!matches.includes(item.id)&&!item.textContent.toLowerCase().includes(q)
 if(!item.hidden)count++
 }
 c.hidden=q?!c.querySelector('li:not([hidden])'):!full&&c!==target
 c.open=!c.hidden
 })
 all('#lessons h3').forEach(h=>h.hidden=!full)
 mode.textContent=full||q||target?'返回地图 ↑':'查看全部目录'
 document.querySelector('output').textContent=q==='ppt'||q==='幻灯片'?'目录没有 PPT 专节。请看下方免费案例。':q?(count?'找到 '+count+' 节':'没有找到，试试更短的关键词。'):''
 }

 function reset(){history.replaceState(null,'','#curriculum')}
 search.oninput=()=>{reset();show()}
 mode.onclick=()=>{
 const full=mode.textContent==='查看全部目录'
 search.value=''
 reset()
 show(null,full)
 document.querySelector(full?'.controls':'#curriculum').scrollIntoView()
 }
 function jump(){
 const el=document.getElementById(location.hash.slice(1))
 const c=el?.closest('#lessons details')
 if(!c&&el?.id!=='curriculum')return
 search.value=''
 show(c)
 if(c){render(chapters.indexOf(c));document.querySelector('.controls').scrollIntoView()}
 if(el?.matches('li'))el.scrollIntoView({block:'center'})
 }
 show()
 window.addEventListener('hashchange',jump)
 window.addEventListener('load',jump)
 document.addEventListener('click',e=>{if(e.target.closest('a')?.href===location.href)jump()})
}
const orbit=document.querySelector('.orbit')
if(orbit){
 const toggle=orbit.querySelector('.spin')
 function pause(paused){
 orbit.classList.toggle('paused',paused)
 orbit.classList.toggle('play',!paused)
 toggle.textContent=paused?'▶':'Ⅱ'
 toggle.setAttribute('aria-label',paused?'开始旋转':'暂停旋转')
 }
 pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
 toggle.onclick=()=>pause(!orbit.classList.contains('paused'))
}

for (const panel of all('.try')) {
 const input=panel.querySelector('textarea')
 const status=panel.querySelector('output')
 input.oninput=()=>status.textContent=''
 panel.querySelector('.restore').onclick=()=>{
  input.value=input.defaultValue
  status.textContent='已恢复原文'
 }
 panel.querySelector('.copy').onclick=async()=>{
  if(!input.value.trim()){status.textContent='先写下想交给 AI 的任务。';return}
  try {
   await navigator.clipboard.writeText(input.value)
   signal('prompt_copy')
   status.textContent='已复制，打开你常用的 AI 粘贴即可。'
  } catch {
   input.focus()
   input.select()
   status.textContent='已选中文字，请用系统菜单复制。'
  }
 }
}

const reader=document.querySelector('#feedback dialog')
if(reader){
 const enlarged=reader.querySelector('img')
 for(const button of all('.scraps button')){
  button.onclick=()=>{
   const img=button.querySelector('img')
   enlarged.src=img.src
   enlarged.alt=img.alt
   reader.showModal()
  }
 }
 reader.onclick=e=>{if(e.target===reader)reader.close()}
}

for(const demo of all('.demo')){
 const video=demo.querySelector('video')
 const cues=[...demo.querySelectorAll('[data-time]')]
 for(const cue of cues)cue.onclick=()=>{
  video.currentTime=Number(cue.dataset.time)
  video.play().catch(()=>video.focus())
  if(!video.matches(':fullscreen')) video.scrollIntoView({block:'nearest'})
 }
 video.ontimeupdate=()=>{
  const current=cues.filter(c=>Number(c.dataset.time)<=video.currentTime).pop()
  for(const cue of cues){
   if(cue===current)cue.setAttribute('aria-current','time')
   else cue.removeAttribute('aria-current')
  }
 }
}

// Local UI events only. Do not collect text, clipboard contents or identifiers.
function signal(action){
 document.dispatchEvent(new CustomEvent('journey:action',{detail:{action}}))
}
const copyWechat=document.querySelector('#copy-wechat')
if(copyWechat)copyWechat.onclick=async()=>{
 const state=document.querySelector('#copy-state')
 try{
  await navigator.clipboard.writeText(document.querySelector('#wechat').textContent)
  state.textContent='已复制'
  signal('wechat_copy')
 }catch{state.textContent='请长按微信号复制'}
}
document.addEventListener('click',event=>{
 const el=event.target.closest('a,button')
 if(!el)return
 if(el.matches('.picks button,.station,.topics button,.suggestion a'))signal('map_select')
 if(el.matches('a[href="#compare"]'))signal('compare_click')
 if(el.matches('a[href^="join.html"],a[href="#contact"]'))signal('join_click')
 if(el.matches('a[href="qrcode-personal.jpg"]'))signal('qr_open')
})
for(const v of all('.demo video')){
 v.addEventListener('play',()=>signal('video_play'),{once:true})
 v.addEventListener('ended',()=>signal('video_end'))
}
if('IntersectionObserver' in window){
 const seen=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   signal(entry.target.closest('#compare')?'compare_view':'sample_end_view')
   seen.unobserve(entry.target)
  }
 })
 all('#compare h2,section.sample:not(:has(.try)) > :last-child').forEach(el=>seen.observe(el))
}
