const postId=row=>row[5].split('/').pop()
const pictures=row=>wPhotos[postId(row)]||[]
const photoPath=(row,j)=>'./weverse/'+postId(row)+'_'+j+(postId(row)==='2-147413356'&&j===2?'.png':'.jpg')
function setPhoto(el,row,j,large=false){
 const url=pictures(row)[j],key=postId(row)+'_'+j
 const candidates=[...(wLocal.has(key)?[photoPath(row,j)]:[]),url]
 el.referrerPolicy='no-referrer'
 el.alt='ANTON · '+row[0]+' · '+(j+1)+' / '+pictures(row).length
 el.onerror=()=>{
  if(candidates.length){el.src=candidates.shift();return}
  el.onerror=null
  el.alt=tr('图片加载失败，请查看原帖','Image unavailable. See original post.')
 }
 el.src=candidates.shift()
 el.dataset.key=key
 if(large){
  const hi=new Image()
  hi.referrerPolicy='no-referrer'
  hi.onload=()=>{if(el.isConnected&&el.dataset.key===key){el.onerror=null;el.src=hi.src}}
  hi.src=url.split('?')[0]
 }
}
function listing(row){
 const n=pictures(row).length
 return (n?'<img loading="lazy" class="noteMini" alt="" referrerpolicy="no-referrer" src="'+E(wLocal.has(postId(row)+'_0')?photoPath(row,0):pictures(row)[0])+'">':'')+'<b>'+row[0]+' · '+row[2]+'</b>'+E((translationFor(row)||row[3]).slice(0,44)||tr('照片','Photo'))
}
function mountPhoto(row){
 const pics=pictures(row),count=pics.length
 if(!count)return
 const paper=$('.ruled')
 paper.classList.add('illustrated')
 const block=document.createElement('div')
 block.className='mounted'
 block.innerHTML='<button class="takePhoto" aria-label="'+tr('查看大图','Expand photo')+'"><img alt=""></button><div class="photoSteps"></div>'
 ;(paper.querySelector('.noteOriginal')||paper.querySelector('.stamp')).after(block)
 let j=0
 const full=document.querySelector('#noteLight')
 function advance(n){
  if(n<0||n>=count)return
  const changing=j!==n
  j=n
  setPhoto(block.querySelector('img'),row,j)
  steps(block.querySelector('.photoSteps'))
  if(full.open)drawFull()
  else if(changing)paper.scrollTop=0
  if(j+1<count){const next=new Image();next.referrerPolicy='no-referrer';next.src=wLocal.has(postId(row)+'_'+(j+1))?photoPath(row,j+1):pics[j+1]}
 }
 function steps(el){
  el.innerHTML=count>1?'<button aria-label="'+tr('上一张','Previous photo')+'" '+(j?'':'disabled')+'>‹</button><span aria-live="polite">'+(j+1)+' / '+count+'</span><button aria-label="'+tr('下一张','Next photo')+'" '+(j===count-1?'disabled':'')+'>›</button>':''
  if(count>1){
   el.firstChild.onclick=()=>advance(j-1)
   el.lastChild.onclick=()=>advance(j+1)
  }
 }
 function drawFull(){
  full.classList.remove('magnified')
  const area=full.querySelector('.lightImage')
  area.scrollTop=area.scrollLeft=0
  setPhoto(area.querySelector('img'),row,j,true)
  steps(full.querySelector('.photoSteps'))
 }
 const open=()=>{
  full.innerHTML='<div class="lightHeader"><span>ANTON　 /　'+row[0]+'</span><button aria-label="Close">×</button></div><div class="lightImage"><img alt=""></div><div class="photoSteps"></div><a href="'+E(row[5])+'" target="_blank" rel="noopener">'+tr('查看原帖 ↗','Weverse ↗')+'</a>'
  full.querySelector('.lightHeader button').onclick=()=>full.close()
  full.onkeydown=e=>{if(e.key==='ArrowLeft')advance(j-1);if(e.key==='ArrowRight')advance(j+1)}
  const area=full.querySelector('.lightImage')
  area.onclick=()=>{let zoom=full.classList.toggle('magnified');if(zoom){area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;area.scrollTop=(area.scrollHeight-area.clientHeight)/2}}
  swipe(area,d=>{if(!full.classList.contains('magnified'))advance(j+d)})
  full.showModal();drawFull()
 }
 block.querySelector('.takePhoto').onclick=open
 block.addEventListener('touchstart',e=>e.stopPropagation())
 block.addEventListener('touchend',e=>e.stopPropagation())
 swipe(block,d=>advance(j+d))
 advance(0)
}
