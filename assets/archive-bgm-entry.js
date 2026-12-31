import {startBackgroundMusic} from './background-music.js';
const audio=document.querySelector('#opening-bgm');
if(audio) {
 const music=startBackgroundMusic(audio);
 // embedded media should never compete with ambient music
 let release;
 new MutationObserver(()=>{
   const hasMedia=!!document.querySelector('dialog.ton-section-frame[open],#viewer[open] iframe');
   if(hasMedia&&!release) release=music.suspend();
   else if(!hasMedia&&release){release();release=null;}
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
}