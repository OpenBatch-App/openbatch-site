/* Home, the two cards under the hero buttons. "Watch the film" opens the introduction film large, over the page, in Plyr
   (vendor/, fetched only when someone asks for the film). Its small moving picture is a short silent piece of the film,
   played once on arrival and again under the mouse. Film, captions and cover come from the player further down the page.
   Without this script the card is a plain link to that player. */
(()=>{
const card=document.querySelector('.hx-film'),src=document.querySelector('#film .film video');if(!card)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)');
/* the moving picture */
if(!reduce.matches){const pic=card.querySelector('.hx-pic'),v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=here+'preview.mp4';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.disableRemotePlayback=true;
 const go=()=>{v.currentTime=0;v.play().catch(()=>{})};v.addEventListener('playing',()=>pic.classList.add('on'),{once:true});pic.querySelector('img').after(v);
 const first=()=>setTimeout(go,900),cover=document.documentElement;
 if(cover.classList.contains('ob-cover')){const m=new MutationObserver(()=>{if(!cover.classList.contains('ob-cover')){m.disconnect();first()}});m.observe(cover,{attributes:true,attributeFilter:['class']})}else first();
 card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&(v.paused||v.ended))go()})}
if(!src||!window.HTMLDialogElement)return;
let box=null,player=null,lib=null;
const load=()=>lib||(lib=Promise.all([import(here+'vendor/plyr.min.mjs'),new Promise((ok,no)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=here+'vendor/plyr.css';l.onload=ok;l.onerror=no;document.head.append(l)})]).then(([m])=>m.default));
const build=()=>{box=document.createElement('dialog');box.className='theater';box.setAttribute('aria-label',src.getAttribute('aria-label')||'Film');
 box.innerHTML='<div class="th-in"><button class="th-x" type="button" aria-label="Close the film"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button><div class="th-v"></div></div>';
 box.querySelector('.th-x').addEventListener('click',()=>box.close());box.addEventListener('click',e=>{if(e.target===box||e.target.classList.contains('th-in'))box.close()});
 box.addEventListener('close',()=>{if(player){player.destroy();player=null}box.querySelector('.th-v').replaceChildren();document.documentElement.classList.remove('th-open');card.focus({preventScroll:true})});
 document.body.append(box)};
const open=async()=>{if(!box)build();
 document.querySelectorAll('.film video').forEach(o=>o.pause());
 const v=src.cloneNode(true);v.removeAttribute('width');v.removeAttribute('height');v.controls=true;v.preload='auto';v.tabIndex=0;box.querySelector('.th-v').replaceChildren(v);
 document.documentElement.classList.add('th-open');box.showModal();v.play().catch(()=>{});
 try{const Plyr=await load();if(!box.open||!v.isConnected)return;
  player=new Plyr(v,{iconUrl:here+'vendor/plyr.svg',blankVideo:'',loadSprite:true,storage:{enabled:false},captions:{active:true,language:'en',update:true},settings:['captions','speed'],keyboard:{focused:true,global:true},controls:['play','progress','current-time','mute','volume','captions','settings','fullscreen'],hideControls:true});
  player.once('ended',()=>player&&player.fullscreen.active&&player.fullscreen.exit());if(v.paused)player.play()}catch(e){}};
card.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();open()});
card.addEventListener('pointerenter',()=>{load().catch(()=>{lib=null})},{once:true});
})();
