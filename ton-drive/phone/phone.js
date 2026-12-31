const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s)),main=q('main'),pages=[...main.children],lock=q('.p0'),feed=document.createElement('div'),grid=q('.grid'),nav=q('nav'),tabs=q('.tabs'),root=new URL('../../',location.href).href,base=root+'ton-drive/locker/',pod='6OFKutL6NnYdxuVmXEggB7scsMfkg'
const vids=clips.filter(a=>a.category!='POV'),povs=clips.filter(a=>a.category=='POV'),filters=['','个人','合作挑战','其他合作','heart','random'],favorites=new Set()
try{JSON.parse(localStorage.tonReels||'[]').forEach(x=>favorites.add(x))}catch{}
let current=0,category=0,list=[],playlist=[],idx=0,viewer=null,timer,origin,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const animate=(el,frames,d=320)=>el.animate(frames,{duration:reduce?1:d,easing:'cubic-bezier(.2,.8,.2,1)'})
function resize(){
 let mobile=innerWidth<=540,z=mobile?Math.min(innerWidth/372,innerHeight/624):Math.min((innerWidth-12)/396,(innerHeight-24)/831,1.07)
 main.style.setProperty('--z',z);main.style.setProperty('--h',innerHeight/z+'px');main.classList.toggle('short',innerHeight/z<718);main.style.setProperty('--gap',innerHeight/z<718?'10px':'22px')
}
resize();window.addEventListener('resize',resize)
function bind(el,label,fn){el.setAttribute('role','button');el.setAttribute('aria-label',label);el.tabIndex=0;el.onclick=fn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}}
function dismiss(){clearInterval(timer);q('.sheet')?.remove()}
function show(n,source){
 dismiss();let box=main.getBoundingClientRect(),pt=source?.getBoundingClientRect(),old=current
 if(old!==n&&pages[old].contains(document.activeElement)){main.tabIndex=-1;main.focus({preventScroll:true})}
 current=n;pages.forEach((p,i)=>p.classList.toggle('active',i===n))
 if(n===0)lock.classList.remove('revealed')
 pages[n].style.transformOrigin=pt?((pt.left+pt.width/2-box.left)/box.width*100)+'% '+((pt.top+pt.height/2-box.top)/box.height*100)+'%':'50% 60%'
 animate(pages[n],[{opacity:.35,transform:n===2?'scale(.24)':old===0?'translateY(6%) scale(1.06)':'scale(.94)'},{opacity:1,transform:'none'}],380)
}
function drag(el,fn){let a;el.addEventListener('pointerdown',e=>{a=e.clientY;e.target.setPointerCapture(e.pointerId)});el.addEventListener('pointerup',e=>{if(Math.abs(e.clientY-a)>40){fn(e.clientY<a?1:-1);el.addEventListener('click',e=>e.stopImmediatePropagation(),{once:true,capture:true})}})}
bind(lock,'轻点查看通知',e=>{if(e.target.closest('.bottom,.bar'))show(1);else if(e.target.closest('.notification'))show(2,e.target);else if(!lock.classList.contains('revealed'))lock.classList.add('revealed');else show(1)})
let start;lock.onpointerdown=e=>start=e.clientY;lock.onpointerup=e=>{if(start-e.clientY>42)show(1)}
for(let n of [1,2]){bind(q('.bar',pages[n]),n===1?'返回锁屏':'回到桌面',()=>show(n-1))}
const unlockButton=q('.bottom',lock);bind(unlockButton,'解锁手机，进入桌面',e=>{e.stopPropagation();show(1)});
function sheet(html){
 dismiss();let s=document.createElement('section');s.className='sheet';s.innerHTML=html+'<button>关闭</button>';main.append(s);s.lastChild.onclick=dismiss;animate(s,[{transform:'translateY(100%)'},{transform:'none'}]);return s
}
function clock(){let s=sheet('<b>World Clock</b><div></div>'),refresh=()=>q('div',s).innerHTML=['New Jersey','Seoul','New York','Shanghai'].map((c,i)=>'<div class="city">'+c+'<b>'+new Date().toLocaleTimeString('en-GB',{timeZone:['America/New_York','Asia/Seoul','America/New_York','Asia/Shanghai'][i]})+'</b></div>').join('');refresh();timer=setInterval(refresh,1000)}
function out(url){window.open(url,'_blank','noopener')}
let urlLink=(name,url)=>'<a target="_blank" rel="noopener" href="'+url+'">'+name+'</a>'
function music(){sheet('<iframe title="TON AIR" src="https://open.spotify.com/embed/episode/'+pod+'" allow="autoplay; encrypted-media"></iframe>'+urlLink('TON AIR · 全部节目',root+'ton-air/')+urlLink('Spotify','https://open.spotify.com/episode/'+pod))}
bind(q('.music'),'TON AIR 播放器',music);bind(q('.weather'),'世界时钟',clock)
function rememberPhone(){
 try{sessionStorage.setItem('ton.mp4.last',JSON.stringify({page:current,category,scroll:feed.scrollTop,search:!form.hidden,values:fields.map(f=>f.value)}))}catch{}
}
// Nested sections retain the live phone; opening the phone afresh starts locked.
function locker(dest){
 rememberPhone()
 if(parent!==window)parent.postMessage(dest,location.origin)
 else location.assign(base)
}
// One explicit global exit, separate from the phone's in-app back/home.
function backToLocker(){try{sessionStorage.removeItem('ton.mp4.last')}catch{};if(parent!==window)parent.postMessage('locker',location.origin);else location.assign(base)}
const leave=document.createElement('button');leave.className='phoneExit';leave.innerHTML='<span aria-hidden="true">×</span><strong>退出手机</strong>';leave.setAttribute('aria-label','退出手机，返回 TON DRIVE');leave.onclick=backToLocker;document.body.append(leave)
for(const n of [0,1,2]){const status=q('.status b',pages[n]);status.textContent='03:21'}
q('.snap').setAttribute('aria-label','照片小组件');
all('.dock>span').forEach((b,i)=>bind(b,['Instagram','Photos','Stage','Files'][i],[()=>show(2,b),()=>locker('jpg'),()=>out(root+'stage/'),()=>backToLocker()][i]))
all('.apps>div').forEach((b,i)=>bind(b,b.textContent.trim().slice(-5),[()=>locker('text'),()=>parent===window?location.assign('../pov/'):locker('pov'),()=>out(root+'ton-pool/'),clock][i]))
q('.dock>span:last-child').remove();
const apps=q('.apps');apps.replaceChildren();
[['▶','Videos',0],['◉','Solo',1],['✦','Challenge',2],['♡','Saved',4]].forEach(([symbol,label,idx])=>{let b=document.createElement('div');b.innerHTML='<div class="icon video-shortcut">'+symbol+'</div><span>'+label+'</span>';bind(b,label,()=>{category=idx;render();show(2,b)});apps.append(b)});
all('.dock>span').slice(1).forEach(b=>b.remove());
q('.music').remove();q('.snap').style.pointerEvents='none';q('.dock').style.justifyContent='center';

const [back,search]=all('svg',nav)
const profileLink=document.createElement('a');profileLink.href='https://www.instagram.com/yesitsanton';profileLink.target='_blank';profileLink.rel='noopener noreferrer';profileLink.textContent='yesitsanton';profileLink.className='profileLink';profileLink.setAttribute('aria-label','yesitsanton · Instagram 主页')
nav.replaceChildren(back,profileLink,search)
bind(back,'返回手机桌面',()=>show(1))
feed.className='feed';nav.after(feed);for(const el of all('.profile,article,.high,.tabs,.grid'))feed.append(el)
let form=document.createElement('div');form.className='find';form.hidden=true
form.innerHTML='<input type="search" placeholder="搜索标题或日期" aria-label="搜索"><select aria-label="年份"><option value="">年</option>'+[2026,2025,2024,2023].map(y=>'<option>'+y+'</option>').join('')+'</select><select aria-label="月份"><option value="">月</option>'+Array.from({length:12},(_,i)=>'<option>'+String(i+1).padStart(2,'0')+'</option>').join('')+'</select><button aria-label="清除">×</button>'
nav.after(form);bind(search,'搜索',()=>{form.hidden=!form.hidden;if(form.hidden)clear();else q('input',form).focus()})
let fields=all('input,select',form)
function clear(){fields.forEach(e=>e.value='');render()}
form.lastChild.onclick=clear;form.oninput=()=>render()
let reels=q('svg:nth-child(2)',tabs).outerHTML
const control=q('.high');control.className='categoryBar';control.replaceChildren()
;['全部','个人','挑战','合作','收藏'].forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed','false');b.onclick=()=>{category=i;render()};control.append(b)})
tabs.remove()
function render(reset=true){
 const [k,y,m]=fields.map(e=>e.value.trim().toLowerCase())
 list=vids.filter(x=>(category===4?favorites.has(x.id):!category||x.category===filters[category])&&x.date.startsWith(y)&&x.date.slice(5).startsWith(m)&&(x.date+' '+x.title+' '+x.date.replaceAll('-','')).toLowerCase().includes(k))
 all('.categoryBar button').forEach((e,i)=>{e.classList.toggle('selected',i===category);e.setAttribute('aria-pressed',String(i===category))})
 let old=feed.scrollTop;grid.replaceChildren()
 list.forEach((x,i)=>{let b=document.createElement('div');b.dataset.id=x.id;b.innerHTML=(x.pic?'<img loading="lazy" decoding="async" alt="" src="'+x.pic+'">':'')+reels+'<small>'+x.date.slice(2).replaceAll('-','.')+(favorites.has(x.id)?'　♥':'')+'</small>';if(!x.pic){b.className='placeholder';b.prepend(x.title.slice(0,34))}bind(b,x.date+' '+x.title,()=>openMovie(list,i,b));grid.append(b)})
 if(!list.length)grid.innerHTML='<p>'+(category===4?'还没有符合条件的收藏':'未找到视频，试试其他日期')+'</p>'
 feed.scrollTop=reset?0:old
}
function save(x){if(favorites.has(x.id))favorites.delete(x.id);else favorites.add(x.id);try{localStorage.tonReels=JSON.stringify([...favorites])}catch{}}
function openMovie(arr,i,b){playlist=arr;idx=i;origin=b;viewer=document.createElement('div');viewer.className='overlay';main.append(viewer);let a=b.getBoundingClientRect(),r=viewer.getBoundingClientRect();viewer.style.transformOrigin=((a.x+a.width/2-r.x)/r.width*100)+'% '+Math.max(0,Math.min(100,(a.y+a.height/2-r.y)/r.height*100))+'%';animate(viewer,[{transform:'scale(.27)',opacity:.5,borderRadius:'64px'},{transform:'none',opacity:1}]);paint(0)}
function exit(){if(!viewer)return;let old=viewer;viewer=null;old.querySelector('iframe')?.remove();old.style.pointerEvents='none';animate(old,[{transform:'none'},{transform:'scale(.28)',opacity:0}],230).onfinish=()=>old.remove();if(category===4)render(false);else all('.grid small').forEach((s,i)=>s.textContent=list[i].date.slice(2).replaceAll('-','.')+(favorites.has(list[i].id)?'　♥':''))}
function change(n){if(!viewer||idx+n<0||idx+n>=playlist.length)return;idx+=n;paint(n)}
function paint(dir){
 let x=playlist[idx],tt=x.tiktok?.match(/\/video\/(\d+)/)?.[1],ig=x.instagram?.match(/\/(?:reels?|p)\/([\w-]+)/)?.[1]
 let sources=[x.yt&&['YouTube','https://www.youtube.com/embed/'+x.yt+'?playsinline=1&autoplay=1&rel=0'],tt&&['TikTok','https://www.tiktok.com/player/v1/'+tt+'?autoplay=1&controls=1'],ig&&['IG','https://www.instagram.com/p/'+ig+'/embed/']].filter(Boolean)
 viewer.innerHTML='<div class="tools"><button aria-label="关闭视频">×</button><b>'+(x.category==='POV'?'TON.POV':'Reels')+'</b><span>'+(idx+1)+' / '+playlist.length+'</span><button aria-label="收藏视频"></button></div><div class="movie">'+(x.pic?'<img alt="" src="'+x.pic+'">':'')+'<button class="start">'+(sources.length?'▶　播放':'查看原帖')+'</button></div><div class="actions"><button aria-label="上一条">⌃</button><div class="desc"><b>'+x.date+' · '+x.category+'</b></div><button aria-label="下一条">⌄</button></div><div class="links sources"></div><div class="links external"></div><button class="end" aria-label="返回"></button>'
 const screen=q('.movie'),fav=q('.tools button:last-child'),mark=()=>{fav.textContent=favorites.has(x.id)?'♥':'♡';fav.style.color=favorites.has(x.id)?'#ff8595':'white'}
 mark();fav.onclick=()=>{save(x);mark()};q('.desc').append(x.title);q('.tools button').onclick=q('.end').onclick=exit
 const shortcut=q('.tools b',viewer);shortcut.textContent='视频';
 let [prev,next]=all('.actions button');prev.onclick=()=>change(-1);next.onclick=()=>change(1);prev.disabled=idx===0;next.disabled=idx===playlist.length-1
 drag(q('.actions'),change);drag(screen,change)
 function play(i){let f=document.createElement('iframe');f.title=sources[i][0];f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.src=sources[i][1];screen.replaceChildren(f);all('.sources button').forEach((b,j)=>b.classList.toggle('sel',j===i))}
 sources.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>play(i);q('.sources').append(b)})
 let links=[['抖音',x.douyin],['IG',x.instagram],['TikTok',x.tiktok],['YouTube',x.yt&&'https://youtu.be/'+x.yt],['出处',x.reference]].filter(a=>a[1])
 q('.external').innerHTML='原帖 '+links.map(l=>urlLink(...l)).join('')
 q('.start').onclick=()=>sources.length?play(0):out(links[0][1])
 if(dir)animate(screen,[{transform:'translateY('+dir*70+'%)',opacity:.4},{transform:'none',opacity:1}])
}
document.onkeydown=e=>{if(e.key==='Escape'){if(q('.sheet'))dismiss();else if(viewer)exit();else if(current>0)show(current-1);else backToLocker()}else if(viewer&&e.key==='ArrowDown')change(1);else if(viewer&&e.key==='ArrowUp')change(-1)}
let last
try{if(!new URLSearchParams(location.search).has('locker'))last=JSON.parse(sessionStorage.getItem('ton.mp4.last'))}catch{}
if(last&&[1,2].includes(last.page)){
 category=last.category;form.hidden=!last.search
 fields.forEach((f,i)=>f.value=last.values[i])
 render();show(last.page);feed.scrollTop=last.scroll
}else{render();show(0)}

