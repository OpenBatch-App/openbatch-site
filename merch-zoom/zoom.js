/* Merch page: magnify any design. Uses PhotoSwipe 5.4.4 (MIT, github.com/dimsemenov/PhotoSwipe) from vendor/.
   The viewer and the large pictures in img/merch/large/ are fetched only when someone goes to magnify an item.
   Each picture's data-zoom holds the pixel size of its large version. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),imgs=[...document.querySelectorAll('[data-page=merch] img[data-zoom]')];
if(!imgs.length)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(hover: none)');
let lib,open=false;
const load=()=>lib||(lib=Promise.all([import(here+'vendor/photoswipe.esm.min.js'),new Promise((ok,no)=>{
 const l=document.createElement('link');l.rel='stylesheet';l.href=here+'vendor/photoswipe.css';l.onload=ok;l.onerror=no;document.head.prepend(l)})]).then(r=>r[0].default).catch(e=>{lib=null;throw e}));
const items=imgs.map((im,i)=>{
 const box=im.closest('.mc-pic'),card=im.closest('li,.mc-camp');
 const t=card.querySelector('h3').innerText.replace(/\s+/g,' ').trim(),side=card.matches('.mc-camp')?(/^Front/.test(im.alt)?' Front':' Back'):'';
 const b=document.createElement('button');b.type='button';b.className='mz-btn';b.setAttribute('aria-label','Magnify '+t+side);
 b.innerHTML='<span><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5M8.5 6v5M6 8.5h5"/></svg></span>';
 b.addEventListener('pointerenter',()=>load().catch(()=>{}),{once:true});
 b.addEventListener('click',()=>show(i,b));
 box.append(b);
 return{element:box,name:t,side};
});
/* models.js can swap a card's picture, so each item's address and size are read when the viewer opens. */
const fresh=()=>items.forEach((d,i)=>{const im=imgs[i],src=im.getAttribute('src'),[width,height]=im.dataset.zoom.split('x').map(Number);Object.assign(d,{src:src.replace(/([^/]+)$/,'large/$1'),msrc:src,width,height,alt:im.alt})});
/* The thumbnail is letterboxed inside its square, so work out where the picture itself sits. */
function bounds(i){const r=imgs[i].getBoundingClientRect(),{width:w,height:h}=items[i],s=Math.min(r.width/w,r.height/h);
 return{x:r.left+(r.width-w*s)/2,y:r.top+(r.height-h*s)/2,w:w*s}}
async function show(index,btn){
 if(open)return;open=true;fresh();
 let PhotoSwipe;try{PhotoSwipe=await load()}catch(_){open=false;location.href=items[index].src;return}
 const p=new PhotoSwipe({dataSource:items,index,bgOpacity:1,mainClass:'mz',wheelToZoom:true,
  imageClickAction:'zoom',tapAction:'zoom',doubleTapAction:false,bgClickAction:'close',
  initialZoomLevel:'fit',secondaryZoomLevel:z=>Math.min(1,z.fit*2.5),maxZoomLevel:z=>Math.max(1,z.fit*1.5),
  paddingFn:v=>({top:60,bottom:112,left:v.x>700?72:8,right:v.x>700?72:8}),
  showHideAnimationType:reduce.matches?'none':'zoom',zoomAnimationDuration:reduce.matches?false:300,
  closeTitle:'Close',zoomTitle:'Zoom in or out',arrowPrevTitle:'Previous item',arrowNextTitle:'Next item',errorMsg:'This picture could not be loaded.'});
 p.addFilter('thumbBounds',(b,d,i)=>bounds(i));
 p.on('uiRegister',()=>p.ui.registerElement({name:'caption',order:9,isButton:false,appendTo:'root',onInit:el=>{
  el.setAttribute('aria-live','polite');
  const hint=touch.matches?'Tap or pinch to zoom. Drag to move.':'Click or scroll to zoom. Drag to move.';
  p.on('change',()=>{const d=p.currSlide.data;el.innerHTML='<b></b><span>Price coming soon</span><small></small>';el.children[0].textContent=d.name+d.side;el.children[2].textContent=hint});
 }}));
 /* + and - step the zoom from the keyboard; PhotoSwipe already handles Z, the arrow keys and Esc. */
 p.on('keydown',e=>{const k=e.originalEvent.key,s=p.currSlide;if(!s||!/^[-+=_]$/.test(k)||e.originalEvent.ctrlKey||e.originalEvent.metaKey)return;
  e.preventDefault();e.originalEvent.preventDefault();const z=s.zoomLevels,to=s.currZoomLevel*(/[+=]/.test(k)?1.5:1/1.5);p.zoomTo(Math.min(z.max,Math.max(z.fit,to)),undefined,reduce.matches?0:200)});
 /* The browser's Back button closes the viewer instead of leaving the page. */
 const back=()=>p.close();
 history.pushState({mz:1},'');addEventListener('popstate',back);
 p.on('close',()=>{removeEventListener('popstate',back);if(history.state&&history.state.mz)history.back()});
 p.on('destroy',()=>{open=false;(imgs[p.currIndex].parentNode.querySelector('.mz-btn')||btn).focus({preventScroll:true})});
 p.init();p.element.setAttribute('aria-modal','true');p.element.setAttribute('aria-label','Magnified view');
}
})();
