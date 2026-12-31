const $=s=>document.querySelector(s),body=document.body,scene=$('#scene'),wall=$('#wall'),full=$('#full'),mobile=()=>innerWidth<=760,slow=!matchMedia('(prefers-reduced-motion: reduce)').matches
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('ton.'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('ton.'+k,JSON.stringify(v))}catch{}}
const all=data.sort((a,b)=>b[1].localeCompare(a[1])),N=all.length,src=(r,i=0)=>'photos/'+r[0]+'-'+r[4][i]+'.webp',key=(r,i)=>r[0]+':'+r[4][i],mod=(i,n)=>(i%n+n)%n,fmt=n=>String(n).padStart(3,'0'),fav=new Set(),network=r=>r[2]==='Weverse'?'Weverse':'Instagram'
const legacy=new Set(load('stars',[])),stored=load('soloStars',null),marked=new Set(stored||[])
for(const r of all)r[4].forEach((_,j)=>{if(stored?marked.has(key(r,j)):legacy.has(r[0]+':'+r[7][j]))fav.add(key(r,j))})
put('soloStars',[...fav])
let index=Math.max(0,all.findIndex(r=>r[0]===load('last','C8OGt6dBVV9'))),page=0,mode='closed',locked=false,drag=null,saved=false,toastTimer,tapTimer,hold,wheelAt=0
const row=()=>all[index],setMode=m=>{body.className=mode=m;$('#desk').inert=m!='closed';$('#open').inert=m!='closed'},tell=t=>{$('#toast').textContent=t;$('#toast').style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.opacity=0,1600)}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,slow?ms:1))
async function openBook(target='browse'){
 if(locked||mode!='closed')return
 locked=true;$('#insert img').src=src(row(),page);setMode('opening')
 await pause(860);$('#space').hidden=false;setMode(target);draw(true)
 await pause(750);locked=false
}
async function closeBook(){
 if(locked||mode==='closed')return
 locked=true;clearTimeout(tapTimer);tapTimer=0;$('#insert img').src=src(row(),page);setMode('opening')
 for(let el of scene.children){el.style.transform='translate(-50%,-50%) rotate(-4deg) scale(.65)';el.style.opacity=0}
 await pause(610);$('#space').hidden=true;scene.replaceChildren();setMode('closed');await pause(950);locked=false
}
$('#open').onclick=$('#cover').onclick=()=>openBook()
$('#home').onclick=()=>mode==='closed'?openBook():closeBook()
$('#close').onclick=closeBook
$('#random').onclick=()=>{if(locked)return;index=mod(index+1+Math.floor(Math.random()*(N-1)),N);page=0;if(mode==='closed')openBook();else{setMode('browse');draw()}tell('03:21　✦　随机回忆')}
$('#years').onclick=()=>{$('#full img').src='photos/C8bGGc1T2yw-1.webp';$('#message').textContent='Little moments, kept together. ♡';full.showModal()}
for(let y of ['2026','2025','2024','2023']){let b=document.createElement('button');b.textContent=y;b.onclick=()=>{if(locked)return;index=all.findIndex(x=>x[1].startsWith(y));page=0;draw()};$('#rail').append(b)}
function transform(d,extra=0){
 let detail=mode==='detail',sign=Math.sign(d),n=Math.abs(d),offset=detail?(mobile()?0:-19):sign*(n===1?(mobile()?66:31):(mobile()?110:55)),ang=detail?0:sign*n*9-3
 let scale=detail?1:n===0?1:n===1?.8:.62
 return 'translate(-50%,-50%) translate3d('+offset+'vw,'+(n*2)+'vh,0) rotateY('+(-sign*n*12)+'deg) rotate('+(ang+(extra?extra*(extra%2?2:-1.7):0))+'deg) translate('+extra*1.6+'%,'+(-extra*1.1)+'%) scale('+scale+')'
}
function draw(enter=false,dir=0){
 for(const node of scene.querySelectorAll('.photo:not([data-key])'))node.remove()
 let r=row(),detail=mode==='detail',used=new Set(),old=new Map([...scene.children].map(x=>[x.dataset.key,x]))
 let count=r[4].length
 function place(d,j,depth){
  let ix=mod(index+d,N),a=all[ix],k=key(a,j),el=old.get(k),fresh=!el
  used.add(k)
  if(fresh){
   el=document.createElement('div');el.className='photo';el.dataset.key=k;el.innerHTML='<img draggable="false" alt=""><i></i><small></small><b></b>';el.firstChild.src=src(a,j);scene.append(el)
  }
  el.dataset.offset=d;el.classList.toggle('center',!d&&!depth);el.style.zIndex=40-Math.abs(d)*10-depth;el.style.pointerEvents=depth?'none':'auto'
  el.querySelector('i').textContent=a[1].replaceAll('-','.');el.querySelector('small').textContent=detail?(j+1)+' / '+count:a[4].length+' PRINT'+(a[4].length===1?'':'S')
  el.querySelector('b').textContent=fav.has(k)?'★':''
  let tr=transform(d,depth)
  el.style.transition='';el.style.transform=tr;el.style.opacity=1
  if(fresh&&slow)el.animate([{transform:enter?'translate(-50%,-50%) rotate(-4deg) scale(.62)':detail?transform(0,3):transform(d+dir),opacity:enter||!detail?0:.6},{transform:tr,opacity:1}],{duration:enter?740:400,easing:'cubic-bezier(.22,.76,.23,1)'})
 }
 for(let d of detail?[0]:[-2,-1,0,1,2]){
  let a=all[mod(index+d,N)],p=d?0:page
  for(let z=Math.min(a[4].length-1,d?1:detail?4:2);z>=0;z--)place(d,(p+z)%a[4].length,z)
 }
 for(let [k,el] of old)if(k&&!used.has(k)){
  el.style.pointerEvents='none';el.style.opacity=0;el.style.transform=transform((Math.sign(+el.dataset.offset)||-dir)*3);el.removeAttribute('data-key');el.classList.remove('center');el.style.zIndex=1;setTimeout(()=>el.remove(),540)
 }
 $('#caption time').textContent=r[1].replaceAll('-','  /  ')+'　·　'+network(r).toUpperCase()
 $('h1').textContent=r[3];$('#meta').textContent=r[1]+'　/　'+(r[2]==='Weverse'?r[5]:r[2]==='多人帖'?'ANTON 单人精选':r[2]);$('#info h2').textContent=r[3];$('#source').textContent=network(r)+' 原帖';$('#source').href=r[6]
 $('#save').classList.toggle('on',fav.has(key(r,page)));$('#save').setAttribute('aria-pressed',fav.has(key(r,page)))
 $('#num').textContent=detail?(page+1)+' / '+count:fmt(index+1)+' / '+N
 $('#prev').hidden=$('#next').hidden=detail&&count===1
 for(let el of $('#rail').children)el.classList.toggle('active',el.textContent===r[1].slice(0,4))
 put('last',r[0])
}
function change(n){
 if(locked)return
 if(mode==='detail'){
  let len=row()[4].length;if(len===1){draw();return}
  let el=$('.photo.center');locked=true
  el.style.transition='transform .22s ease-in,opacity .22s';el.style.transform+=' translateX('+(-n*108)+'%) rotate('+(-n*15)+'deg)';el.style.opacity=.1
  setTimeout(()=>{el.remove();page=mod(page+n,len);draw();locked=false},slow?216:0)
 }else if(mode==='browse'){index=mod(index+n,N);page=0;draw(false,Math.sign(n))}
}
function back(){if(locked)return;setMode('browse');draw()}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);$('#back').onclick=back
function favorite(){
 if(locked)return
 let k=key(row(),page),yes=fav.has(k)
 if(yes)fav.delete(k);else fav.add(k)
 put('soloStars',[...fav]);draw();tell(yes?'已移出收藏':'★　已收藏照片')
}
$('#save').onclick=favorite
function zoom(){ $('#message').textContent='';$('#full img').src=src(row(),page);full.showModal()}
$('#zoom').onclick=zoom;$('#dismiss').onclick=()=>full.close();full.onclick=e=>{if(e.target===full)full.close()}
scene.onpointerdown=e=>{
 if(locked||!e.isPrimary||e.button!==0)return
 let el=e.target.closest('.photo');scene.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,el:$('.photo.center'),d:el?+el.dataset.offset:null,t:performance.now()}
 if(mode==='detail'&&e.pointerType==='touch')hold=setTimeout(()=>{if(drag){drag=null;draw();zoom()}},540)
}
scene.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(Math.hypot(x,y)<5)return
 clearTimeout(hold);drag.moved=true
 let el=drag.el;el.style.transition='none';el.style.transform=transform(0)+' translate('+x+'px,'+(mode==='detail'?y:y*.25)+'px) rotate('+x/22+'deg)'
}
scene.onpointercancel=()=>{clearTimeout(hold);drag=null;if(!locked)draw()}
scene.onpointerup=e=>{
 clearTimeout(hold);if(!drag||!e.isPrimary)return
 let {x,y,d,el,t,moved}=drag;drag=null;let dx=e.clientX-x,dy=e.clientY-y
 el.style.transition=''
 if(mode==='detail'&&dy>65&&dy>Math.abs(dx)){back();return}
 let delta=mode==='browse'&&Math.abs(dy)>Math.abs(dx)?dy:dx
 if(Math.abs(delta)>Math.min(72,innerWidth*.13)||(Math.abs(delta)>21&&performance.now()-t<220)){change(-Math.sign(delta));return}
 if(moved||d===null){draw();return}
 if(mode==='browse'){if(d)change(d);else{setMode('detail');draw()}}
 else if(tapTimer){clearTimeout(tapTimer);tapTimer=0;favorite()}
 else tapTimer=setTimeout(()=>{tapTimer=0;if(mode==='detail'&&!wall.open&&!full.open)zoom()},260)
}
scene.onwheel=e=>{let n=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(n)>10&&Date.now()-wheelAt>550){wheelAt=Date.now();change(Math.sign(n))}}
for(let i=1;i<=12;i++)$('#month').add(new Option(i+' 月',String(i).padStart(2,'0')))
const filters=['query','year','month','platform','kind']
function clear(){for(let k of filters)$('#'+k).value='';filter()}
function showWall(stars){
 if(locked||wall.open)return
 clearTimeout(tapTimer);tapTimer=0;clearTimeout(hold);drag=null
 saved=stars;$('.heading h2').textContent=stars?'Favorites':'Index';wall.showModal();clear()
}
let matches=[],sheet=0,delay
const size=12
function filter(){
 clearTimeout(delay)
 let [q,y,m,p,c]=filters.map(k=>$('#'+k).value.trim());q=q.toLowerCase();matches=[]
 all.forEach((r,i)=>{
  if(!r[1].startsWith(y)||(m&&r[1].slice(5,7)!==m)||(p&&network(r)!==p)||(c&&(r[2]==='Weverse'?r[5]:r[2])!==c)||![r[3],r[1],r[1].replaceAll('-',''),r[0],r[5]].join(' ').toLowerCase().includes(q))return
  if(!saved)matches.push([i,0])
  else r[4].forEach((_,j)=>{if(fav.has(key(r,j)))matches.push([i,j])})
 })
 renderSheet(0)
}
function renderSheet(n){
 if(!wall.open)return
 let total=matches.length,limit=Math.ceil(total/size),grid=$('#grid')
 sheet=Math.max(0,Math.min(n,limit-1))
 grid.replaceChildren()
 for(const [i,j] of matches.slice(sheet*size,(sheet+1)*size)){
  let r=all[i],b=document.createElement('button')
  b.innerHTML='<img loading="lazy" decoding="async" alt=""><small></small>'
  b.firstChild.src=src(r,j).replace('photos/','thumbs/');b.title=r[3];b.lastChild.textContent=r[1].replaceAll('-','.')+' '+(r[2]==='Weverse'?'W':'IG')
  b.onclick=()=>{wall.close();index=i;page=j;if(mode==='closed')openBook('detail');else{setMode('detail');scene.replaceChildren();draw(true)}}
  grid.append(b)
 }
 $('#count').textContent=total+(saved?' 张':' 帖')
 $('#pg').hidden=limit<2;$('#pgNo').textContent=(sheet+1)+' / '+limit
 $('#older').disabled=sheet+1>=limit;$('#newer').disabled=!sheet
 if(!total)grid.innerHTML='<p>'+(saved&&!fav.size?'还没有收藏。打开一帖，双击照片或轻点爱心。':'没有匹配的照片，试试清除筛选。')+'</p>'
 wall.scrollTop=0
}
$('#older').onclick=()=>renderSheet(sheet+1)
$('#newer').onclick=()=>renderSheet(sheet-1)
wall.onclose=()=>{if(!wall.open){clearTimeout(delay);matches=[];$('#grid').replaceChildren()}}
full.onclose=()=>$('#full img').removeAttribute('src')
filters.forEach(k=>$('#'+k).oninput=()=>{clearTimeout(delay);if(k==='query')delay=setTimeout(filter,175);else filter()})
$('#clear').onclick=clear;$('#quit').onclick=()=>wall.close();$('#index').onclick=()=>showWall(false);$('#likes').onclick=()=>showWall(true)
document.onkeydown=e=>{
 if(full.open||wall.open||locked)return
 if(e.key==='Escape'){if(mode==='detail')back();else closeBook()}
 if(e.key==='ArrowLeft')change(-1)
 if(e.key==='ArrowRight')change(1)
 if(e.key==='Enter'&&e.target===body){if(mode==='closed')openBook();else if(mode==='browse'){setMode('detail');draw()}else zoom()}
}
window.onresize=()=>{if(!wall.open&&!full.open&&!locked&&mode!=='closed'&&!drag)draw()}

if(window.parent!==window && location.search.includes('locker')){
 const exit=document.createElement('button');exit.id='leave';exit.textContent='×';exit.setAttribute('aria-label',location.search.includes('from=phone')?'返回手机':'返回储物柜')
 exit.onclick=()=>parent.postMessage('ton-album-close',location.origin);$('nav').append(exit)
}

if(window.parent===window){
 const exit=document.createElement('button');exit.id='leave';exit.textContent='×';exit.setAttribute('aria-label','返回储物柜')
 exit.onclick=()=>location.assign('../locker/');$('nav').append(exit)
}
