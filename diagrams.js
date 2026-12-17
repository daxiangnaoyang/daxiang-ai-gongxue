function drawCourse(atlas,chapters,titles){
 const blue='#2358ce',mint='#90e0c6',gold='#ffda71',pink='#ffad92'
 const path=(d,fill='none',stroke='#183458')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
 const arrow=d=>`<path d="${d}" fill="none" stroke="${blue}" stroke-width="3" marker-end="url(#tip)"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const txt=(x,y,t,size=20,c='#142d52')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}">${t}</text>`
 const at=(x,y,s,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`
 const paper=(x,y,colors,k)=>at(x,y,path('M-48 -60H22L48 -34V60H-48Z','white')+path('M22 -60V-34H48')+colors.map((c,i)=>path('M-31 '+(i*18-20)+'h'+[54,65,43,59][i],'none',c)).join(''),k)
 const folder=(x,y)=>at(x,y,path('M-66 42V-44H-18L-6 -30H64V42Z',gold)+path('M-66 42L-52 -14H78L64 42Z','#ffeb9e'))
 const person=(x,y)=>at(x,y,dot(0,0,23,pink)+path('M-38 61Q-33 19 0 27Q33 19 38 61Z',blue)+path('M-21 -4Q-33 -30 3 -27Q25 -27 24 -6L4 -17L-9 -5Z','#19335b'))
 const bot=(x,y)=>at(x,y,path('M0 -23V-37M-36 -20Q-36 -28 -26 -28H26Q36 -28 36 -20V20Q36 28 26 28H-26Q-36 28 -36 20Z',mint)+dot(0,-38,6,blue)+dot(-14,0,5,blue)+dot(14,0,5,blue))
 const cloud=(x,y)=>at(x,y,path('M-44 26C-88 20 -74 -29 -42 -21C-29 -75 37 -57 39 -23C85 -28 84 25 48 26Z','#c4ddff'))
 const stages=[
  ['认识 AI','开篇 · 第一章','分清哪些任务可以交给 AI',0,cloud(80,64)+at(95,64,person(0,0),.72)],
  ['学会协作','第二章','把一个模糊想法说清楚',2,at(63,54,person(0,0),.85)+at(108,60,paper(0,0,[blue,mint,blue],.66),.88)],
  ['用上智能体','第三至六章','挑一个工具，交出第一个任务',3,bot(80,64)+dot(133,27,8,gold)],
  ['搭建工作系统','第七章','把重复的要求写成规则',7,at(83,60,folder(0,0),.84)+paper(86,42,[blue,mint,blue],.5)+path('M28 95L39 58H145L133 95Z','#ffeb9e')],
  ['做出成果','第八章','从实际工作里挑一件来练',8,paper(76,56,[blue,mint,blue,gold],.76)+dot(114,78,21,mint)+path('M104 77l8 8 14 -16')],
  ['探索开源','第九章','试着把一个开源项目跑起来',9,path('M26 19H134V94H26Z','#fff')+path('M26 38H134')+dot(37,29,4,pink)+dot(50,29,4,gold)+dot(63,29,4,mint)+path('M61 53L48 66L61 79M99 53L112 66L99 79M87 49L74 82','none',blue)]
 ]
 const map=document.getElementById('roadmap')
 map.innerHTML=`<svg class="trail" aria-hidden="true" viewBox="0 0 1080 420" preserveAspectRatio="none">
  <path d="M180 86H900C1080 86 1080 295 900 295H180" stroke="#fff" stroke-width="24" fill="none"/>
  <path d="M180 86H900C1080 86 1080 295 900 295H180" stroke="#82a5e9" stroke-width="3" stroke-dasharray="8 8" fill="none"/>
  </svg>`+stages.map(([title,range,action,chapter,art],i)=>`
  <button type="button" aria-controls="atlas" class="station">
   <svg viewBox="0 0 160 112" aria-hidden="true">${art}</svg>
   <span><small>0${i+1}　${range}</small><strong>${title}</strong>${action}</span>
  </button>`).join('')
 const stations=[...map.querySelectorAll('button')]
 const scenes=[
 ['怎样让 AI 听懂你？','你知道事情的来龙去脉，AI 只能用它拿到的信息。说出背景、补一个例子，再让它追问遗漏的细节，双方共享的信息就多了。',()=>`<g opacity=".72">${dot(196,130,114,gold)+dot(334,130,114,mint)}</g>`+txt(151,122,'你的经历')+txt(265,124,'已说清',18)+txt(265,149,'的部分',18)+txt(380,122,'AI 的知识')+arrow('M142 164Q189 202 243 166')+txt(265,277,'把脑子里的细节，说给它听')],
 ['为什么聊得越久，越容易漏掉前文？','每段文字都会占用上下文空间。空间有限时，较早的内容可能被截断或压缩。把关键事实单独整理出来，开始新任务时再提供。',()=>Array.from({length:12},(_,i)=>dot(39+41*i,125,17,i<3?'#dae0ea':i<8?mint:gold)).join('')+path('M148 85V68H509V85M148 165V182H509V165')+txt(326,48,'这次能参考的上下文')+txt(78,181,'较早信息',17)+arrow('M76 203Q102 263 262 236')+paper(301,233,[blue,blue,mint],.45)+txt(417,244,'提炼后再补入',18)],
 ['同一份材料，为什么写出来差这么多？','任务决定往哪写，原始材料限定能写什么，样例给出表达方式。最后把稿子里的事实逐条对回原文，没出处的地方先留下问题。',()=>[gold,mint,pink].map((c,i)=>paper(55,51+i*94,[c,c,c],.58)+txt(132,60+i*94,['需求','材料','样例'][i])+arrow('M169 '+(51+i*94)+'Q220 145 252 145')).join('')+bot(299,145)+arrow('M342 145H395')+paper(460,145,[gold,mint,pink,blue])+arrow('M459 214Q392 294 180 195')+txt(335,281,'回原文核对事实')],
 ['智能体为什么能接着往下做？','把任务交出去后，模型选择工具，工具返回实际结果。读不到文件，就要检查路径或请人补权限。只有结果符合要求，才进入交付。',()=>bot(142,138)+folder(395,136)+arrow('M162 91Q259 2 370 80')+txt(265,30,'选择工具，读取文件')+arrow('M365 197Q253 283 156 186')+txt(269,268,'看结果，再决定下一步')+arrow('M100 138H45')+txt(56,175,'验收',17)],
 ['挑工具时，先看材料放在哪儿','同一个整理任务，材料在电脑上就要看能否读取本地文件，在云端就要看连接和授权。先用同一份样本试跑，比较结果和限制。',()=>paper(77,141,[mint,blue,blue])+arrow('M134 141H221Q256 141 264 74H339')+arrow('M221 141Q256 141 264 218H339')+folder(425,68)+cloud(425,220)+txt(425,138,'本地目录')+txt(425,276,'云端资料')+txt(183,111,'在哪里？')],
 ['定时任务到了，谁在执行？','定时只决定何时触发。还要确认执行环境是否在线、能否访问文件、结果保存到哪里。先手动试跑，确认输出后再设时间。',()=>dot(83,126,57,gold)+path('M83 84V126L110 146')+arrow('M150 126H218')+bot(265,126)+arrow('M312 126H387')+paper(450,126,[mint,blue,mint])+txt(83,222,'时间到了')+txt(265,222,'环境可用？')+txt(450,222,'检查产物')+path('M265 233V256H149','none',pink)+txt(92,263,'失败排查',18)],
 ['换了智能体，工作怎么接上？','让不同工具读取同一份项目材料。上一位把决定和进度写回文件，下一位先读记录，再接着做。各自对话里的记忆不会自动同步。',()=>folder(265,147)+bot(75,68)+bot(453,68)+arrow('M116 68Q190 68 203 101')+arrow('M328 102Q343 68 405 68')+txt(76,137,'写进度')+txt(454,137,'读进度')+txt(265,225,'共享项目目录')+txt(265,260,'原始材料 · 决定 · 下一步',18)],
 ['一套工作系统，怎么越用越顺手？','文件夹保存材料，AGENTS.md 说明做事的规矩。先手动跑通，再把反复有效的步骤做成 Skill。每次验收发现的遗漏，写回规则供下次使用。',()=>folder(88,124)+paper(88,81,[blue,blue,mint],.56)+arrow('M169 113H213')+bot(262,113)+arrow('M308 113H382')+paper(444,111,[blue,mint,mint,gold])+txt(89,201,'材料与规则')+txt(264,201,'调用 Skill')+txt(444,201,'验收成果')+arrow('M445 218C443 288 89 288 89 218')+txt(264,250,'把修正写回去',18)],
 ['反向采访，怎样把碎碎念变成文章？','AI 一次只问一个问题，根据回答继续追问。采访结束后，把同一主题的回答放到一起。你再对照原话，检查例子和判断有没有变味。',()=>person(52,87)+bot(204,103)+arrow('M177 55Q126 2 65 51')+txt(122,23,'追问',17)+arrow('M83 142Q132 193 192 145')+txt(124,196,'回答',17)+[mint,pink,mint,pink].map((c,i)=>path('M260 '+(57+i*43)+'C330 '+(57+i*43)+' 345 '+([83,153,102,172][i])+' 425 '+([83,153,102,172][i]),'none',c)+dot(260,57+i*43,7,c)).join('')+paper(466,127,[mint,mint,pink,pink],1.12)+txt(265,255,'按主题重排，保留原话与例子')],
 ['两个软件怎么通过 API 合作？','一个程序按约定提交请求，另一个检查权限、处理数据，返回结果或错误。排查时分清请求有没有发对、服务有没有响应、结果有没有被正确使用。',()=>bot(79,132)+[0,1,2].map(i=>path('M392 '+(73+i*42)+'h111v34H392Z',mint)+dot(408,90+i*42,5,blue)).join('')+arrow('M123 96H376')+txt(249,73,'请求 · 参数与授权')+arrow('M377 175H124')+txt(248,211,'响应 · 数据或错误')+txt(79,249,'调用方')+txt(445,249,'服务端')]
 ]

 chapters.forEach((c,i)=>c.querySelectorAll('li').forEach((li,k)=>{li.value=k+1;li.id='ch'+i+'-'+(k+1)}))
 atlas.innerHTML='<div class="topics">'+titles.map((t,i)=>'<button>'+t+'</button>').join('')+'</div><div class="scene"></div>'
 const buttons=[...atlas.querySelectorAll('button')]
 function render(i){
 const [title,copy,paint]=scenes[i]
 const stage=stages.findLastIndex(s=>i>=s[3])
 stations.forEach((b,j)=>b.setAttribute('aria-pressed',j===stage))
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 atlas.querySelector('.scene').innerHTML=`<div class="explain"><svg viewBox="0 0 530 300" role="img" aria-label="${title}"><defs><marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#2358ce"/></marker></defs>${paint()}</svg><div><small>${i?'第 '+i+' 章':'开篇'}　/　${titles[i]}</small><h2>${title}</h2><p>${copy}</p><a href="#ch${i}">查看本章全部内容 ↓</a>${i===7?'　<a href="#system">看周报流程 ↓</a>':i===8?'　<a href="cases.html">试用提示词 ↗</a>':''}</div></div><div class="links">${[...chapters[i].querySelectorAll('li')].map(li=>'<a href="#'+li.id+'">'+li.value+'　'+li.innerHTML+'</a>').join('')}</div>`
 }
 buttons.forEach((b,i)=>b.onclick=()=>render(i))
 stations.forEach((b,i)=>b.onclick=()=>{
  render(stages[i][3])
  buttons[stages[i][3]].focus({preventScroll:true})
  atlas.scrollIntoView({block:'start'})
 })
 render(0)
 return render
}
