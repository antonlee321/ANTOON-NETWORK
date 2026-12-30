const $=s=>document.querySelector(s),map=$('#map'),world=$('#world'),pins=$('#pins'),sheet=$('#sheet'),player=$('#player'),ink=$('#lines'),intro=$('#intro'),head=$('#head'),trip=$('#trip'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const cities={LA:['Los Angeles','USA',-118.244,34.052,15],PT:['Pattaya','Thailand',100.883,12.934,14],NY:['New York','USA',-74,40.71,2],PA:['Paris','France',2.35,48.86,16],LV:['Las Vegas','USA',-115.14,36.17,8],AT:['Austin','USA',-97.74,30.27,12],SP:['São Paulo','Brazil',-46.63,-23.55,5],SC:['Santiago','Chile',-70.67,-33.45,6],BA:['Buenos Aires','Argentina',-58.38,-34.61,7]}
const keys=Object.keys(cities),heart=h=>'<svg viewBox="0 0 24 24" fill="'+(h?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.5"><path d="M12 21C7 16 2 13 2 8a5.5 5.5 0 0110-3 5.5 5.5 0 0110 3c0 5-5 8-10 13Z"/></svg>'
const read=k=>{try{return JSON.parse(localStorage.getItem('ton.pov.1.'+k))||[]}catch{return []}},write=(k,v)=>{try{localStorage.setItem('ton.pov.1.'+k,JSON.stringify(v))}catch{}}
let saved=new Set(read('saved')),seen=new Set(read('seen')),routeMode=false,city='',year='',fav=false,active=null,queue=[],zoom=1,x=0,y=0,w,h,base,fitZ,phone,viewFrame,flight,animTimer,hideTimer
const watched=()=>Array.from(seen,id=>clips.find(c=>c.id===id)).filter(Boolean),pathKeys=()=>[...new Set(watched().map(c=>c.city).filter(Boolean))]
const point=k=>[(180+cities[k][2])*10,(90-cities[k][3])*10]
const photo=c=>c.pic?'<img draggable="false" alt="" src="'+c.pic+'">':'POV' 
function camera(z,a,b){zoom=Math.min(Math.max(1.35,base*7),Math.max(base,z));x=w>3600*zoom?(w-3600*zoom)/2:Math.min(0,Math.max(w-3600*zoom,a));y=h>1800*zoom?Math.max(-100,Math.min(h-1800*zoom+130,b)):Math.min(0,Math.max(h-1800*zoom,b));world.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';position();if(routeMode&&!flight)planeAt(.64)}
function position(){
 for(let b of pins.children){let k=b.dataset.k,[u,v]=point(k),left=u*zoom+x,top=v*zoom+y

 let dx=0,dy=0
 if(!city){
 const shift={LV:[0,-39],LA:[-4,35],AT:[22,29],SC:[-12,12],BA:[6,34],SP:[12,0]}
 if(shift[k]&&(zoom<.36||k==='LV'||k==='LA'))[dx,dy]=shift[k]
 }
 b.style.left=left+dx+'px';b.style.top=top+dy+'px'
 b.style.setProperty('--lead',Math.hypot(dx,dy)+'px')
 b.style.setProperty('--angle',Math.atan2(-dy,-dx)+'rad')
 b.classList.toggle('offset',!!(dx||dy))
 b.classList.toggle('tight',zoom<.36)
 
 b.classList.toggle('left',k==='SC'||(left>w-94&&k!=='BA'))
 b.style.visibility=(top<75&&Math.abs(left-w/2)<110||top<0||top>h)?'hidden':'visible'
 }
}
function focus(z,cx,cy,fx=.5,fy=.5,smooth=true){
 cancelAnimationFrame(viewFrame);let a=x,b=y,s=zoom,t=performance.now(),dx=w*fx-cx*z,dy=h*fy-cy*z
 function step(now){let f=!smooth||reduce?1:1-Math.pow(1-Math.min(1,(now-t)/620),3);camera(s+(z-s)*f,a+(dx-a)*f,b+(dy-b)*f);if(f<1)viewFrame=requestAnimationFrame(step)}
 step(t)
}
function home(smooth=true){
 let arr=routeMode&&pathKeys().length?pathKeys():keys
 let xx=arr.map(k=>point(k)[0]),yy=arr.map(k=>point(k)[1]),l=Math.min(...xx),r=Math.max(...xx),t=Math.min(...yy),b=Math.max(...yy)
 fitZ=Math.max(base,Math.min((w-(phone?90:280))/Math.max(500,r-l),(h*(routeMode?.55:.52))/Math.max(425,b-t),.95))
 focus(fitZ,(l+r)/2,(t+b)/2,.5,routeMode?.52:.565,smooth)
}
function size(){w=map.clientWidth;h=map.clientHeight;phone=w<=700;base=Math.max(.08,Math.min(w/3000,h/1400));world.style.width='3600px';world.style.height='1800px';if(city)closeUp();else home(false)}
function draw(){
 let stops=pathKeys(),a=watched(),onMap=a.filter(c=>c.city)
 $('#likes').innerHTML=heart(saved.size>0);$('#route span').textContent=routeMode?'EXPLORE':'MY ROUTE'
 let total=new Set(stops.map(k=>cities[k][1])).size
 head.innerHTML=routeMode?'<h1>MY ROUTE</h1><em>'+total+(total===1?' country':' countries')+'　·　'+stops.length+(stops.length===1?' city':' cities')+'　·　'+onMap.length+(onMap.length===1?' video':' videos')+'</em>':'<h1>TON.POV</h1><em>Through Anton’s Eyes</em>'
 pins.innerHTML=keys.filter(k=>!routeMode||stops.includes(k)).map((k,i)=>{
 let [name,co,,,n]=cities[k],star=clips.some(c=>c.city===k&&saved.has(c.id))
 let pic=!routeMode&&(city?k===city:['NY','PA','SP','PT'].includes(k))
 return '<button class="pin '+(stops.includes(k)?'seen ':'')+(city?(city===k?'selected':'dim'):'')+'" data-k="'+k+'" aria-label="'+name+'"><span class="point"></span><b>'+name+(star?' ✦':'')+'</b>'+(pic?'<span class="card" style="--a:'+(i%2?4:-5)+'deg">'+photo(clips[n])+'</span>':'')+'</button>'
 }).join('')
 position()
 trip.innerHTML=routeMode?(stops.length>1?'<button id="replay">↻　Replay route</button>':'<p>'+(stops.length?'再看一个城市，就能连成航线。':'播放有地点的 POV，开启你的第一段航线。')+'</p>'):''
 if($('#replay'))$('#replay').onclick=replay
 drawRoute()
}
function drawRoute(){
 cancelAnimationFrame(flight);ink.innerHTML=''
 let stops=pathKeys();if(stops.length<2||!routeMode)return
 let d='M'+point(stops[0]).join(' ')
 for(let i=1;i<stops.length;i++){let [a,b]=point(stops[i-1]),[u,v]=point(stops[i]),bend=Math.min(155,Math.hypot(a-u,b-v)*.24);d+=' Q'+((a+u)/2+bend*.25)+' '+((b+v)/2-bend)+' '+u+' '+v}
 ink.innerHTML='<path id="track" d="'+d+'" fill="none" stroke="#183962" stroke-width="1.65" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/><use id="fly" href="#plane"/>'
 planeAt(.64)
}
function planeAt(f){let p=$('#track');if(!p)return;let l=p.getTotalLength(),a=p.getPointAtLength(f*l),b=p.getPointAtLength(Math.min(l,f*l+1));$('#fly').setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+') scale('+1.22/zoom+')')}
function replay(){
 if(!$('#track'))return
 home(false);cancelAnimationFrame(flight);ink.querySelector('defs')?.remove();let path=$('#track'),len=path.getTotalLength();ink.insertAdjacentHTML('afterbegin','<defs><mask id="paper" maskUnits="userSpaceOnUse" x="0" y="0" width="3600" height="1800"><path stroke="white" stroke-width="48" fill="none" d="'+path.getAttribute('d')+'" stroke-dasharray="'+len+' '+len+'" stroke-dashoffset="'+len+'"/></mask></defs>');path.setAttribute('mask','url(#paper)');let mask=$('#paper path');let start=performance.now(),dur=reduce?1:(pathKeys().length-1)*1300
 function fly(now){let f=Math.min((now-start)/dur,1);mask.setAttribute('stroke-dashoffset',(1-f)*len);planeAt(f);if(f<1)flight=requestAnimationFrame(fly);else{flight=null;path.removeAttribute('mask');planeAt(.63)}}
 $('#fly').setAttribute('opacity','1');flight=requestAnimationFrame(fly)
}
function hide(){clearTimeout(animTimer);clearTimeout(hideTimer);intro.hidden=true;map.classList.remove('intro')}
function welcome(){
 hide();routeMode=false;draw();home(false);intro.hidden=false;map.classList.add('intro');intro.style.opacity=1
 intro.querySelector('img').src='intro.svg?t='+Date.now()
 animTimer=setTimeout(()=>{intro.style.opacity=0;hideTimer=setTimeout(hide,500)},reduce?2400:4250)
}
$('#again').onclick=welcome;intro.onclick=hide
$('#route').onclick=()=>{hide();routeMode=!routeMode;draw();home(false);if(routeMode)replay()}
$('#exit').onclick=()=>{if(parent!==window)parent.postMessage('locker',location.origin);else if(location.pathname.includes('/ton-drive/'))location.href='../locker/';else location.href='https://antonlee321.github.io/ANTOON-NETWORK/ton-drive/locker/'}
function scale(v,u=w/2,t=h/2){cancelAnimationFrame(viewFrame);let z=Math.min(Math.max(1.35,base*7),Math.max(base,zoom*v));camera(z,u-(u-x)*z/zoom,t-(t-y)*z/zoom)}
$('#plus').onclick=()=>scale(1.35);$('#minus').onclick=()=>scale(.74);$('#reset').onclick=()=>home()
let pts=new Map(),moved=false,down
map.onwheel=e=>{e.preventDefault();hide();scale(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY-map.getBoundingClientRect().top)}
map.onpointerdown=e=>{if(e.target.closest('#zoom,#trip'))return;cancelAnimationFrame(viewFrame);if(!pts.size)moved=false;pts.set(e.pointerId,[e.clientX,e.clientY]);(e.target.closest('button')||map).setPointerCapture(e.pointerId)}
map.onpointermove=e=>{
 let old=pts.get(e.pointerId);if(!old)return
 let u=e.clientX,v=e.clientY,dx=u-old[0],dy=v-old[1];if(!moved&&Math.abs(dx)+Math.abs(dy)<5)return
 moved=true;hide();pts.set(e.pointerId,[u,v])
 if(pts.size===1)camera(zoom,x+dx,y+dy)
 else{let [a,b]=Array.from(pts.values()).find(p=>p!==pts.get(e.pointerId));scale(Math.hypot(a-u,b-v)/Math.max(1,Math.hypot(a-old[0],b-old[1])),a,b-map.getBoundingClientRect().top)}
}
map.onpointerup=map.onpointercancel=e=>pts.delete(e.pointerId)
pins.onclick=e=>{let k=e.target.closest('.pin')?.dataset.k;if(k&&(!moved||!e.detail))selectCity(k)}
let prior=null
function closeUp(){let [a,b]=point(city);focus(Math.min(Math.max(1.35,base*7),Math.max(fitZ*2.4,.75)),a,b,phone?.5:.28,phone?.31:.53)}
function selectCity(k){
 hide();prior=[zoom,x,y];city=k;year=clips.find(c=>c.city===k).date.slice(0,4);sheet.className='city';draw();closeUp();cityList();sheet.showModal();sheet.querySelector('.close').focus({preventScroll:true})
}
const closeButton='<button class="close" aria-label="关闭">×</button>'
function cityList(){
 let group=clips.filter(c=>c.city===city)
 sheet.innerHTML='<div class="top"><h2>'+cities[city][0]+'</h2>'+closeButton+'</div><div class="tabs">'+[...new Set(group.map(c=>c.date.slice(0,4)))].sort().map(y=>'<button data-year="'+y+'" class="'+(y===year?'on':'')+'">'+y+'</button>').join('')+'</div><div class="list"></div>'
 rows(group.filter(c=>c.date.startsWith(year)).reverse())
}
function openIndex(f){
 hide();fav=f;sheet.className='';sheet.innerHTML='<div class="top"><h2>'+(fav?'Saved':'Index')+'</h2>'+closeButton+'</div><div class="tabs"><input aria-label="搜索" placeholder="城市、标题或日期"><select aria-label="年份"><option value="">All years</option><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></div><div class="list"></div>'
 indexList();sheet.showModal()
}
function indexList(){let kw=sheet.querySelector('input').value.trim().toLowerCase(),yr=sheet.querySelector('select').value;rows(clips.filter(c=>(!fav||saved.has(c.id))&&c.date.startsWith(yr)&&(c.title+' '+c.date+' '+({NY:'纽约 nyc',AT:'奥斯汀',SC:'圣地亚哥 智利',SP:'圣保罗 巴西',BA:'布宜诺斯艾利斯 阿根廷',LV:'拉斯维加斯',PA:'巴黎 法国',LA:'洛杉矶 la 美国',PT:'芭提雅 泰国'}[c.city]||'')+' '+(cities[c.city]||[]).slice(0,2).join(' ')).toLowerCase().includes(kw)))}
function rows(arr){
 queue=arr;$('.list').innerHTML=arr.map((c,i)=>'<button class="row" data-i="'+i+'"><span class="thumb">'+photo(c)+'</span><span>'+c.title+'<small>'+c.date.replaceAll('-','.')+(saved.has(c.id)?'　♥':'')+(seen.has(c.id)?'　✓':'')+'</small></span><i>'+((c.yt||c.tiktok||c.instagram)?'▶':'↗')+'</i></button>').join('')||'<div class="empty">'+(fav?'没有符合条件的收藏':'没有匹配的记录')+'</div>'
}
$('#index').onclick=()=>openIndex(false);$('#likes').onclick=()=>openIndex(true)
sheet.oninput=indexList
function outside(d,e){let r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)}
sheet.onclick=e=>{let b=e.target.closest('button');if(outside(sheet,e)||b?.classList.contains('close'))sheet.close();else if(b?.dataset.year){year=b.dataset.year;cityList()}else if(b?.dataset.i!=null)movie(+b.dataset.i)}
sheet.onclose=()=>{if(city){map.scrollTo(0,0);pins.scrollTo(0,0);city='';draw();if(prior){let [z,a,b]=prior;focus(z,(w/2-a)/z,(h/2-b)/z)}prior=null}}
let pos=0,ytTimer,source=''
function mark(){if(!active)return;seen.add(active.id);write('seen',[...seen]);$('#mark').textContent='✓ 已观看'}
function listenYT(){
 clearInterval(ytTimer);let f=$('.stage iframe')
 ytTimer=setInterval(()=>{if(!f?.isConnected){clearInterval(ytTimer);return}f.contentWindow.postMessage(JSON.stringify({event:'listening',id:'pov',channel:'widget'}),'https://www.youtube.com')},650)
}
window.addEventListener('message',e=>{
 if(active&&e.source===$('.stage iframe')?.contentWindow&&e.origin==='https://www.tiktok.com'&&e.data?.type==='onStateChange'&&Number(e.data.value)===1){mark();return}if(!active||e.source!==$('.stage iframe')?.contentWindow||e.origin!=='https://www.youtube.com')return
 let data;try{data=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}
 if(data?.info?.playerState===1||data?.info?.currentTime>0.15||data?.event==='onStateChange'&&data.info===1){mark();clearInterval(ytTimer)}
})
function movie(i){
 if(!queue[i])return
 clearInterval(ytTimer);pos=i;let c=active=queue[i],tt=c.tiktok?.match(/video\/(\d+)/)?.[1],ig=c.instagram?.match(/\/(?:reels?|p)\/([\w-]+)/)?.[1]
 let sources=[c.yt&&['YouTube','https://www.youtube.com/embed/'+c.yt+'?autoplay=1&playsinline=1&enablejsapi=1&origin='+encodeURIComponent(location.origin)],tt&&['TikTok','https://www.tiktok.com/player/v1/'+tt+(c.id==='pov-2023-2023-1'?'?embed_from=oembed&music_info=1&description=1&autoplay=1&muted=1':'?autoplay=1&controls=1')],ig&&['IG','https://www.instagram.com/p/'+ig+'/embed/']].filter(Boolean)
 let links=[['抖音',c.douyin],['IG',c.instagram],['TikTok',c.tiktok],['YouTube',c.yt&&'https://youtu.be/'+c.yt],['出处',!sources.length&&c.reference]].filter(l=>l[1])
 player.innerHTML='<div class="top">'+closeButton+'<b>TON.POV</b><small>'+(i+1)+' / '+queue.length+'</small><button id="save" aria-label="收藏视频">'+heart(saved.has(c.id))+'</button></div><div class="stage">'+(sources.length?'<div class="poster">'+photo(c)+'</div><button id="play">▶　播放</button>':'<a target="_blank" rel="noopener" href="'+c.reference+'">暂无站内播放源 · 查看出处 ↗</a>')+'</div><div class="caption"><button id="prev" aria-label="上一条" '+(!i?'disabled':'')+'>‹</button><div>'+c.title+'<small>'+c.date+'</small></div><button id="next" aria-label="下一条" '+(i===queue.length-1?'disabled':'')+'>›</button></div><div class="bar">'+sources.map(([n],j)=>'<button data-source="'+j+'">'+n+'</button>').join('')+'<button id="mark">'+(seen.has(c.id)?'✓ 已观看':'标为已看')+'</button></div><div class="bar">原帖 '+links.map(([n,l])=>'<a target="_blank" rel="noopener" href="'+l+'">'+n+' ↗</a>').join('')+'</div>'
 if(!player.open)player.showModal();player.querySelector('.close').focus({preventScroll:true})
 function play(j){
 clearInterval(ytTimer);let [n,url]=sources[j];source=n
 $('.stage').innerHTML='<iframe title="'+n+'" src="'+url+'" allowfullscreen allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>'
 player.querySelectorAll('[data-source]').forEach((b,k)=>b.classList.toggle('on',k===j));if(n==='YouTube')listenYT()
 }
 function startPlayback(){
  if(!c.video)return play(0)
  const v=document.createElement('video')
  v.controls=true;v.playsInline=true;v.poster='ep1.jpg'
  v.onplaying=()=>{if(active===c&&v.isConnected)mark()}
  v.onerror=()=>{if(active===c&&v.isConnected)play(0)}
  $('.stage').replaceChildren(v);v.src=c.video;v.play().catch(()=>{})
 }
 player.onclick=e=>{let b=e.target.closest('button');if(outside(player,e)||b?.classList.contains('close'))player.close();else if(b?.id==='play')startPlayback();else if(b?.dataset.source!=null)play(+b.dataset.source)}
 $('#prev').onclick=()=>movie(pos-1);$('#next').onclick=()=>movie(pos+1);$('#mark').onclick=mark
 $('#save').onclick=()=>{if(saved.has(c.id))saved.delete(c.id);else saved.add(c.id);write('saved',[...saved]);$('#save').innerHTML=heart(saved.has(c.id))}

}
player.onclose=()=>{clearInterval(ytTimer);player.replaceChildren();active=null;let scroll=$('.list').scrollTop;if(city)cityList();else indexList();$('.list').scrollTop=scroll;draw()}
document.onkeydown=e=>{if(player.open){if(e.key==='ArrowLeft')movie(pos-1);if(e.key==='ArrowRight')movie(pos+1)}}
window.addEventListener('resize',size);size();try{if(sessionStorage.getItem('ton.pov.intro')){hide();draw()}else{welcome();sessionStorage.setItem('ton.pov.intro','1')}}catch{welcome()}
