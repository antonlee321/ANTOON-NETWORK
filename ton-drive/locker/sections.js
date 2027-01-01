let page=0,entry=0,activeRows=[],slide=0,unlockedPhone=false
const btn=(id,txt)=>'<button type="button" id="'+id+'">'+txt+'</button>'
const exitBtn=()=>'<button class="quit" aria-label="Close" onclick="document.getElementById(\'archive\').close()">×</button>'
const years=['2026','2025','2024','2023']
function filters(){
 return '<div class="filters"><input id="searchText" type="search" placeholder="'+tr('关键词或日期','Search or date')+'">'+
 ['year','month'].map((k,i)=>'<select id="'+k+'" aria-label="'+k+'"><option value="">'+(i?tr('月份','Month'):tr('年份','Year'))+'</option>'+(i?Array.from({length:12},(_,j)=>String(j+1).padStart(2,'0')):years).map(n=>'<option>'+n+'</option>').join('')+'</select>').join('')+
 (mode==='text'?'':'<button id="liked" aria-label="Favorites">♡</button>')+'</div>'
}
function resetPage(){page=entry=slide=0;group='';paint()}
function initFilter(){
 wireTools()
 $('#searchText').oninput=e=>{query=e.target.value.trim().toLowerCase();resetPage()}
 $('#year').onchange=e=>{year=e.target.value;resetPage()}
 $('#month').onchange=e=>{month=e.target.value;resetPage()}
 if($('#liked'))press('#liked',()=>{favOnly=!favOnly;$('#liked').textContent=favOnly?'♥':'♡';resetPage()})
}
function tabs(opts,labels){return '<div class="tabs">'+opts.map((x,i)=>'<button data-type="'+x+'">'+labels[i]+'</button>').join('')+'</div>'}
function syncTabs(){all('#archive [data-type]').forEach(b=>{b.classList.toggle('selected',kind===b.dataset.type);b.onclick=()=>{kind=b.dataset.type;resetPage()}})}
function swipe(el,action,vertical=false){
 let x,y
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 el.ontouchend=e=>{let a=x-e.changedTouches[0].clientX,b=y-e.changedTouches[0].clientY;if(vertical)[a,b]=[b,a];if(Math.abs(a)>42&&Math.abs(a)>1.2*Math.abs(b))action(Math.sign(a))}
}

function toolsRow(){
 return '<div class="toolsRow">'+btn('filterToggle',tr('筛选','Filter'))+(mode==='text'?btn('indexToggle',tr('目录','Index')):'')+'</div>'
}
function wireTools(){
 const toggle=(id,cls)=>{
  const b=$(id);if(!b)return
  b.setAttribute('aria-expanded','false')
  b.onclick=()=>{const showing=A.classList.toggle(cls);b.setAttribute('aria-expanded',showing);if(showing&&cls==='indexed'&&activeRows.length){directory(entry);const current=document.querySelector(".indexList .selected");if(current)current.scrollIntoView({block:"nearest"})}}
 }
 toggle('#filterToggle','searching');toggle('#indexToggle','indexed')
}
function startSection(k){
 page=entry=slide=0;unlockedPhone=false
 A.className='edition '+k+'Book'
 A.innerHTML=exitBtn()+'<div id="inside"></div>'
 A.showModal();A.scrollTop=0
 let spot=all('#shelves .main').find(b=>b.textContent===nameOf[k])
 if(spot){let box=spot.getBoundingClientRect();A.style.transformOrigin=(box.x+box.width/2-A.getBoundingClientRect().left)+'px '+(box.y+box.height/2-A.getBoundingClientRect().top)+'px'}
 if(k==='mp4')return phoneLock()
 if(k==='jpg')$('#inside').innerHTML='<div class="albumHead"><h2>TON.JPG</h2><small>'+tr('个人视频封面试排','Video stills · Preview')+'</small>'+toolsRow()+'</div>'+filters()+tabs(['ALBUM','GRID','CALENDAR'],[tr('翻相册','Album'),tr('平铺','Grid'),tr('日历','Calendar')])+'<div id="pages"></div><div class="turns"></div><div class="bookCover"><div><i></i><b>TON.JPG</b><em>Anton’s photo album</em></div></div>'
 if(k==='text')$('#inside').innerHTML='<div class="noteHead"><div><small>TON.TEXT</small><b>Field Notes</b></div>'+toolsRow()+'</div>'+filters()+tabs(['Post','Moment'],['Post','Moment'])+'<div id="journal"></div><div class="bookCover"><div><b>FIELD NOTES</b><em>Anton Lee</em></div></div>'
 if(k==='pov')$('#inside').innerHTML='<div class="deckHead"><small>TON.POV　 /　 TAPES</small><h2>Through Anton’s Eyes</h2>'+toolsRow()+'</div>'+filters()+'<div id="deck"></div>'
 initFilter();paint()
}
function paint(){
 syncTabs()
 if(mode==='text')return journal()
 items=(mode==='jpg'?photos:media.filter(x=>mode==='pov'?x.category==='POV':x.category!=='POV'&&(!kind||x.category===kind))).filter(x=>match(x.date,x.title+' '+x.id)&&(!favOnly||favs.includes(x.id)))
 if(mode==='jpg')album()
 if(mode==='mp4'&&unlockedPhone)phoneGrid()
 if(mode==='pov')tapes()
}
function blank(){return '<div class="none">'+tr('没有匹配的记录','No matches')+'</div>'}
function phase(el,dir=1){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{transform:'perspective(1000px) rotateY('+dir*62+'deg)',opacity:.25},{transform:'perspective(1000px) rotateY(0)',opacity:1}],{duration:440,easing:'ease-out'})
}
function pagers(index,total){return '<button class="before" '+(index<=0?'disabled':'')+'>'+tr('上一页','Prev')+'</button><small>'+String(index+1).padStart(2,'0')+'　/　'+String(total).padStart(2,'0')+'</small><button class="after" '+(index>=total-1?'disabled':'')+'>'+tr('下一页','Next')+'</button>'}
function bindPagers(el,fn){el.querySelector('.before').onclick=()=>fn(-1);el.querySelector('.after').onclick=()=>fn(1)}
function album(){
 const el=$('#pages'),foot=$('.turns')
 foot.innerHTML='';el.className='layout'+kind;el.scrollTop=0
 if(!items.length){el.innerHTML=blank();return}
 const card=(x,i)=>'<button class="print" data-picture="'+i+'"><div>'+img(x)+'</div><small>'+x.date+'</small></button>'
 if(kind==='ALBUM'){
  let n=matchMedia('(max-width:680px)').matches?4:8,N=Math.ceil(items.length/n)
  page=Math.min(page,N-1)
  el.innerHTML='<div class="sheet">'+items.slice(page*n,page*n+n).map((x,i)=>card(x,page*n+i)).join('')+'</div><div class="rings"></div>'
  foot.innerHTML=pagers(page,N)
  function turn(d){if(page+d<0||page+d>=N)return;page+=d;album();phase($('.sheet'),d);ping(290)}
  bindPagers(foot,turn);swipe(el,turn)
 }else if(kind==='GRID'){el.innerHTML=items.map(card).join('');el.ontouchend=null}
 else{
  el.ontouchend=null
  el.innerHTML=[...new Set(items.map(x=>x.date.slice(0,7)))].map(m=>{
   let [y,mo]=m.split('-').map(Number),days=new Date(y,mo,0).getDate(),pad=new Date(y,mo-1,1).getDay()
   return '<h3>'+m+'</h3><div class="cal">'+[...'SMTWTFS'].map(z=>'<b>'+z+'</b>').join('')+'<span></span>'.repeat(pad)+Array.from({length:days},(_,i)=>{
    let a=items.findIndex(x=>x.date===m+'-'+String(i+1).padStart(2,'0'));return a<0?'<span>'+(i+1)+'</span>':'<button data-picture="'+a+'">'+(i+1)+'</button>'
   }).join('')+'</div>'}).join('')
 }
 all('[data-picture]').forEach(b=>b.onclick=()=>view(+b.dataset.picture))
}
function journal(){
 activeRows=notes.filter(x=>match(x[0],x[3]+' '+x[2]+' '+translationFor(x))&&(!kind||kind===x[2]))
 if(!activeRows.length){$('#journal').innerHTML=blank();return}
 $('#journal').innerHTML='<div class="indexList"></div><div class="coil"></div><div id="writing"></div>'
 selectNote(0,true)
}
function directory(i){
 const start=Math.floor(i/16)*16, l=$('.indexList')
 if(l.dataset.start===String(start))return
 l.dataset.start=start
 l.innerHTML=(start?'<button id="earlier">↑ '+tr('上一组','Previous entries')+'</button>':'')+activeRows.slice(start,start+16).map((x,j)=>'<button data-note="'+(start+j)+'">'+listing(x)+'</button>').join('')+(start+16<activeRows.length?'<button id="later">↓ '+tr('下一组','More entries')+'</button>':'')
 if(start)press('#earlier',()=>selectNote(start-16))
 if(start+16<activeRows.length)press('#later',()=>selectNote(start+16))
 all('[data-note]').forEach(b=>b.onclick=()=>{selectNote(+b.dataset.note);A.classList.remove('indexed');$('#indexToggle').setAttribute('aria-expanded',false)})
 l.scrollTop=0
}
function selectNote(i,init=false){
 if(!activeRows[i])return
 directory(i)
 let dir=i>=entry?1:-1;entry=i
 let [date,t,type,body,flag,url]=activeRows[i],w=$('#writing')
 const zh=translationFor(activeRows[i]), copy=zh?'<div class="zhTranslation"><small class="translationLabel">中文翻译 · 原文节选</small>'+E(zh)+'</div><details class="noteOriginal" open><summary>原文</summary><p lang="'+(/[가-힣]/.test(body)?'ko':'en')+'">'+E(body)+'</p></details>':'<p>'+E(body)+'</p>'
 w.innerHTML='<div class="ruled"><small class="stamp">'+date+' '+(t?E(t)+' KST':'')+'　/　'+type+'</small>'+copy+'<small class="postSource">'+E(flag)+' · <a href="'+E(url)+'" target="_blank" rel="noopener">'+tr('查看原帖','Weverse')+'</a></small></div><div class="turns">'+pagers(i,activeRows.length)+'</div>'
 mountPhoto(activeRows[i])
 let l=$('.indexList'),b=$('[data-note="'+i+'"]');l.querySelector('.selected')?.classList.remove('selected');b.classList.add('selected')
 if(b.offsetTop<l.scrollTop||b.offsetTop+b.offsetHeight>l.scrollTop+l.clientHeight)l.scrollTop=Math.max(0,b.offsetTop-35)
 if(!init)phase($('.ruled'),dir)
 bindPagers(w,d=>selectNote(entry+d));swipe(w,d=>selectNote(entry+d))
}
function phoneLock(){
 $('#inside').innerHTML='<div class="glass"><button id="wake"><span>03:21</span><small>Saturday, March 21</small><strong>TON.MP4<br><em>Your memories are ready.</em></strong><i>'+tr('轻点或上滑进入','Tap or swipe up')+'</i></button></div>'
 press('#wake',phone);swipe($('#wake'),d=>{if(d>0)phone()},true)
}
function phone(){
 if(unlockedPhone)return
 unlockedPhone=true;ping(600)
 $('#inside').innerHTML='<div class="glass phoneIn"><div class="status">03:21 <i>▮▮▮</i></div><div class="phoneTitle"><h2>Videos</h2>'+toolsRow()+btn('saved','♡')+'</div>'+tabs(['','个人','合作挑战','其他合作'],['ALL','SOLO','CHALLENGE','COLLAB'])+filters()+'<div id="camera"></div></div>'
 initFilter();$('#saved').setAttribute('aria-label',tr('收藏','Favorites'));press('#saved',()=>$('#liked').click());paint()
}
function phoneGrid(){
 let camera=$('#camera');$('#saved').classList.toggle('selected',favOnly);$('#saved').textContent=favOnly?'♥':'♡'
 camera.innerHTML=items.map((x,i)=>'<button data-clip="'+i+'">'+img(x)+'<small>▶ '+x.date.slice(2).replaceAll('-','.')+'</small></button>').join('')||blank()
 camera.scrollTop=0;all('[data-clip]').forEach(b=>b.onclick=()=>view(+b.dataset.clip))
}
function tapes(){
 let deck=$('#deck'),keys=[...new Set(items.map(series))]
 if(!keys.length){deck.innerHTML=blank();return}
 const shell=(title,meta)=>'<div class="cass"><b>'+E(title)+'</b><div class="wheels"><i></i><s></s><i></i></div><small>'+meta+'</small></div>'
 deck.innerHTML='<div class="cassRack">'+keys.map((key,i)=>{let a=items.filter(x=>series(x)===key);return '<button data-tape="'+i+'">'+shell(seriesName(a[0]),a[0].date.slice(0,4)+'　/　'+a.length+' EP')+'</button>'}).join('')+'</div><div class="trayLabel">ANTON　 ✦　 PERSONAL TAPES</div>'
 all('[data-tape]').forEach((b,i)=>b.onclick=async()=>{
  if(deck.classList.contains('loading'))return
  let saved=items.filter(x=>series(x)===keys[i]).reverse()
  b.classList.add('picked');deck.classList.add('loading');ping(320)
  await wait(430)
  deck.classList.remove('loading')
  if(!A.open||!b.isConnected)return
  group=keys[i];items=saved;slide=0;playTape()
 })
}
function playTape(){
 let a=items[slide],deck=$('#deck');A.scrollTop=0
 if(!a){group='';paint();return}
 deck.innerHTML='<div class="tapePlayer"><button id="eject">⏏ '+tr('退带','Eject')+'</button><div class="monitor"><button id="tv">'+img(a)+'<em>▶ PLAY　 /　EP. '+String(slide+1).padStart(2,'0')+'</em></button></div><h3>'+E(a.title)+'</h3><small>'+a.date+'</small><div class="episodes">'+items.map((x,i)=>'<button class="'+(slide===i?'selected':'')+'" data-ep="'+i+'">EP. '+(i+1)+'</button>').join('')+'</div><button class="primary" id="watch">'+tr('站内播放','Play episode')+'</button></div>'
 press('#eject',()=>{group='';paint()});$('#tv').onclick=$('#watch').onclick=()=>view(slide)
 all('[data-ep]').forEach(b=>b.onclick=()=>{slide=+b.dataset.ep;playTape()})
}
const defaultView=view
view=function(i){
 let a=items[i];if(!a)return
 let book=a.id.startsWith('jpg'),phone=A.open&&mode==='mp4'
 if(!book)return videoPlayer(i)
 V.className=book?'photoView':phone?'clipView':'tapeView'
 defaultView(i)
 if(book){
  let pic=$('.viewpic')
  swipe(pic,d=>view(i+d))
 }
}

const shorts={"nyc-2026-3":"xANr1DYuPnY","nyc-2026-2":"1xUMrnnxjbY","nyc-2026-1":"hLStX7EXq9I","v261215-1":"zxLAmyAiT54","v261210-2":"amKOOU1WezA","v261208-1":"rkXeYeiwXfk","v261207-1":"dZUqVK7Ow6g","v261204-1":"BgpoQgPNYuU","v261201-1":"LF9tkZotwas","v261129-1":"TrFiTACnzOw","v261125-1":"uD10qAq-1wU","v261114-1":"WexqjnnWKNg","v261030-1":"41u7LH6yCYU","ysl-2026-2":"IQCG6qupstw","ysl-2026-1":"B8JX9AlwY0g","v261007-1":"XqCaoF2WuwY","v260930-1":"MsfGpMMhvOA","v260928-1":"wHWpdaBe3LQ","v260928-2":"lFIQjG9eCEw","v260926-1":"2Kq_DltAWQk","v260921-1":"RB8bZKLFv7c","v260910-1":"KjwKOoMe-2I","v260827-1":"qLLVs4TJ8I0","v260812-1":"IKy5H4hwax8","v260811-1":"It0miYoc0Ec","v260729-1":"-joyh02V0CU","v260724-1":"6Ghk6k55DH4","v260707-1":"zD6IeHxmoV8","v260706-1":"mvvxZed-hmA","v260704-1":"xgoaXiw9c04","v260704-2":"M39V1HMGKdY","v260704-3":"ks5fft0K2eI","v260703-1":"XFyxAPw6qbE","v260629-1":"qEhHfRfyNL0","v260628-1":"C0iS3_gJnvc","v260623-1":"qwmnfaIRvMI","v260620-1":"03SBuYXoS3A","v260617-1":"TTwYaskR0Ew","v260614-1":"D1xO_MaOnFQ","v260613-1":"3fT9LsRRMoc","v260524-1":"GRvrZtnWOkQ","v260520-1":"_iu-dKvhYqY","v260511-1":"sfL-xqibfRw","v260430-1":"eUa3qGq-aBs","v260427-1":"4RKWEB__Fz8","lollapalooza-2026-3":"qlFrPdqAZx4","lollapalooza-2026-2":"_BJROjcNP1A","v260331-1":"RDkB1Y2JEQQ","lollapalooza-2026-1":"-U_uJXzdgJI","v260321-1":"-VsQVc_w06g","v260313-1":"wWpja85NxiU","v260309-1":"P218k3EkQsM","v260303-1":"IHnR5LTa7_Q","v260223-1":"Jclet2yh8vs","v260218-1":"Xxvk897E3WQ","v260217-1":"EOUJpOS-9Yc","v260213-1":"LdZNef0F8IQ","v260212-1":"FjVhEUqb4rU","v260211-1":"hts3ls6RqSU","v260207-1":"7y7WhlCB7hc","v260122-1":"8Wmw7HFAY0c","vegas-2026-2":"XydXap_30Gg","vegas-2026-1":"2CM5MK3QugY","v260107-1":"GZibqeQhNU8","v251129-1":"I7AlLY-zprA","v251126-1":"9_5PFKwMAKQ","v251126-2":"B2F1GETiQ7s","lets-go-home-to-new-york-2025-2":"z6tlet5K-xk","lets-go-home-to-new-york-2025-1":"nteQcxzJD5Y","our-acl-journey-2025-2":"Z5rdmqt75l8","our-acl-journey-2025-1":"FQCdygCqd5s","v250821-1":"2xSHIxDFgAo","v250812-1":"ChJCwkX9Svw","v250701-1":"urmawSHK8d0","v250601-1":"tvlHFM_fZAc","v250531-1":"ZMC6jM2b3yg","v250526-1":"Mjm-NnuPazo","v250526-2":"mKwu5glUAu8","v250524-1":"bGGY8O1Y0Yo","v250523-1":"knX36AJpUuw","v250522-1":"iDwkN_OW4hA","v250518-1":"rvh6lYRbj7w","v250501-1":"0mYIlTEUIXA","v250321-1":"Fi3OhXjLq9k","v250226-1":"84QtewrOgBI","v241225-1":"QgcxChYE_us","our-rolling-loud-journey-2024-1":"nZK35HeZ-ps","our-mama-journey-2024-1":"I9mM1cEfzXE","v241122-1":"VtrvOsBtkxA","v241003-1":"zianKEWkG_k","v240826-1":"ddFNKB7L0n4","v240803-1":"Z_B_yK7XXmo","v240728-1":"2z5zXubkLS8","v240716-1":"iD8VebUN0lc","v240708-1":"YInXsIh7GlQ","v240708-2":"FXkAotGsy3A","v240629-1":"7-wuAFJ6uGQ","v240628-1":"yYG5i_o1XYY","v240625-1":"wdRs-NMiC2M","v240512-1":"tjtddUKAIB8","v240408-1":"Xo9xU3WSpNg","v240321-1":"4bg4KGg6DZo","v240304-1":"Az2wPiipFz4","v240304-2":"NLpe2dA0rak","v240229-1":"yvCeyYhVfEk","anton-in-paris-2024-3":"93cRCec50eM","anton-in-paris-2024-2":"-o3EdteYT50","v240224-1":"4C2GBqw9hc4","anton-in-paris-2024-1":"xhbXAY3E0JA","v240122-1":"D_JzDOJ54LY","v240120-1":"AguzjkH5eqg","v230909-1":"zMS7i-j7AoE"}
function streams(x){
 const yt=shorts[x.id],tt=x.tiktok.match(/\/video\/(\d+)/)?.[1],ig=x.instagram.match(/\/(?:reels?|p)\/([\w-]+)/)?.[1]
 return [
 yt&&['YouTube','https://www.youtube.com/embed/'+yt+'?playsinline=1&autoplay=1&rel=0','https://www.youtube.com/shorts/'+yt],
 tt&&['TikTok','https://www.tiktok.com/player/v1/'+tt+'?autoplay=1&controls=1&description=0&music_info=0',x.tiktok],
 ig&&['Instagram','https://www.instagram.com/p/'+ig+'/embed/',x.instagram]
 ].filter(Boolean)
}
V.addEventListener('close',()=>{V.querySelector('iframe')?.remove()})
function videoPlayer(i){
 const a=items[i];if(!a)return
 const sources=streams(a),links=[['抖音',a.douyin],['IG',a.instagram],['TikTok',a.tiktok],['YouTube',sources.find(s=>s[0]==='YouTube')?.[2]],['出处',a.reference]]
 V.className='cinema'
 V.innerHTML='<div class="transport"><button id="prev" aria-label="Prev" '+(!i?'disabled':'')+'>‹</button><span>'+a.date+'　·　'+(i+1)+' / '+items.length+'</span><button id="next" aria-label="Next" '+(i===items.length-1?'disabled':'')+'>›</button><button id="fav" aria-label="Favorite"></button><button id="leavePlayer" aria-label="Close player">×</button></div><div id="screen"></div><div class="track">'+E(a.title)+'</div><div id="providers">'+sources.map((s,k)=>'<button data-provider="'+k+'">'+s[0]+'</button>').join('')+'</div><div class="outlinks">'+links.filter(l=>l[1]).map(l=>'<a target="_blank" rel="noopener" href="'+E(l[1])+'">'+l[0]+' ↗</a>').join('')+'</div>'
 V.onkeydown=e=>{if(e.key==='ArrowLeft')view(i-1);if(e.key==='ArrowRight')view(i+1)}
 press('#prev',()=>view(i-1));press('#next',()=>view(i+1));press('#leavePlayer',()=>V.close())
 const mark=()=>$('#fav').textContent=favs.includes(a.id)?'♥':'♡'
 mark();press('#fav',()=>{favs=favs.includes(a.id)?favs.filter(x=>x!==a.id):favs.concat(a.id);mark();try{localStorage.driveFav=JSON.stringify(favs)}catch{}})
 const start=k=>{
  const frame=document.createElement('iframe')
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
  frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.title=sources[k][0]+' · '+a.title
  frame.src=sources[k][1];$('#screen').replaceChildren(frame)
  all('[data-provider]').forEach((b,n)=>b.setAttribute('aria-pressed',n===k))
 }
 all('[data-provider]').forEach((b,k)=>b.onclick=()=>start(k))
 if(!V.open)V.showModal()
 if(sources.length)start(Math.max(0,sources.findIndex(s=>s[0]==='TikTok')))
 else $('#screen').innerHTML='<p>'+tr('暂无站内播放源，请查看下方出处。','No embedded video. See source below.')+'</p>'
 if(mode==='pov'){slide=i;playTape()}
 swipe($('.track'),d=>view(i+d),true)
}

// Nested section navigation: do not destroy the phone when an app opens.
// A native dialog sits above the previous one, preserving the previous screen and scroll.
const sectionStack=[];
let historyClose=false;
function currentFrame(){return sectionStack.at(-1)}
function trackSection(dialog,key,frame=null){
 const entry={dialog,key,frame};sectionStack.push(entry)
 try{history.pushState({...history.state,tonSectionDepth:sectionStack.length},'',location.href)}catch{}
 dialog.addEventListener('close',()=>{
  const i=sectionStack.indexOf(entry);if(i<0)return
  sectionStack.splice(i,1)
  if(frame)dialog.remove()
  if(!historyClose&&history.state?.tonSectionDepth>sectionStack.length)history.back()
 },{once:true})
 return entry
}
window.addEventListener('popstate',e=>{
 const depth=Number(e.state?.tonSectionDepth)||0
 if(depth>=sectionStack.length)return
 historyClose=true
 while(sectionStack.length>depth){
  const entry=sectionStack.pop()
  if(entry.dialog.open)entry.dialog.close()
  if(entry.frame)entry.dialog.remove()
 }
 historyClose=false
})
function openSectionFrame(key){
 const parentKey=currentFrame()?.key;
 const names={jpg:'../album/',mp4:'../phone/',pov:'../pov/',schedule:'../../schedule/',air:'../../ton-air/',cam:'../../stage/'};
 const linked=['schedule','air','cam'].includes(key);
 const dialog=document.createElement('dialog'),frame=document.createElement('iframe');
 dialog.className='ton-section-frame';frame.className='ton-section-content';
 frame.title={jpg:'TON.JPG',mp4:'TON.MP4',pov:'TON.POV',schedule:'Schedule',air:'TON-AIR',cam:'TON.CAM'}[key];
 frame.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';frame.allowFullscreen=true;
 frame.src=names[key]+'?locker'+(parentKey==='mp4'?'&from=phone':'');
 dialog.append(frame);
 if(linked){
  dialog.classList.add('phone-linked');
  const bar=document.createElement('div');bar.className='phone-linked-bar';
  const back=document.createElement('button');back.type='button';back.textContent='返回手机桌面';back.onclick=()=>dialog.close();bar.append(back);dialog.append(bar);
 }
 document.body.append(dialog);dialog.showModal();
 trackSection(dialog,key,frame)
}
window.addEventListener('message',e=>{
 const active=currentFrame()
 if(e.origin!==location.origin||!active?.frame||e.source!==active.frame.contentWindow)return
 const command=e.data
 if(command==='ton-album-close'||command==='locker'){active.dialog.close();return}
 if(active.key==='mp4'&&['jpg','text','pov','schedule','air','cam'].includes(command))launch(command)
})
