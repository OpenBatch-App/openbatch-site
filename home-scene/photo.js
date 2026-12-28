/* Home page, Point Edwards photograph: the three callouts appear in order the first time it is seen, and a button
   opens the whole photograph. The viewer is PhotoSwipe 5.4.4 (MIT, github.com/dimsemenov/PhotoSwipe), shared with the
   Merch page and fetched only when someone goes to use it. Without this script the callouts are simply there. */
(()=>{
const fig=document.getElementById('pjPhoto');if(!fig)return;
const vendor=new URL('../merch-zoom/vendor/',document.currentScript.src).href,img=fig.querySelector('img'),reduce=matchMedia('(prefers-reduced-motion: reduce)');

if('IntersectionObserver' in window&&fig.animate&&!reduce.matches&&fig.getBoundingClientRect().top>innerHeight){
 const lines=[...fig.querySelectorAll('.pj-lines g')],marks=[...fig.querySelectorAll('.pj-mk')];
 fig.classList.add('pj-wait');
 const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();fig.classList.remove('pj-wait');if(reduce.matches)return;
  marks.forEach((m,i)=>{const delay=350+i*550,o={fill:'backwards',easing:'ease-out'},line=lines[i].querySelector('path'),dot=lines[i].querySelector('circle');
   m.animate([{opacity:0},{opacity:1}],{...o,duration:350,delay});
   line.setAttribute('pathLength','1');
   line.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{...o,duration:450,delay:delay+200}).onfinish=()=>line.removeAttribute('pathLength');
   dot.animate([{opacity:0},{opacity:1}],{...o,duration:200,delay:delay+600})})},{threshold:.35});
 io.observe(fig)}

let lib,open=false;
const load=()=>lib||(lib=Promise.all([import(vendor+'photoswipe.esm.min.js'),new Promise((ok,no)=>{
 const l=document.createElement('link');l.rel='stylesheet';l.href=vendor+'photoswipe.css';l.onload=ok;l.onerror=no;document.head.prepend(l)})]).then(r=>r[0].default).catch(e=>{lib=null;throw e}));
const b=document.createElement('button');b.type='button';b.className='pj-zoom';
b.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5M8.5 6v5M6 8.5h5"/></svg><span>Enlarge</span>';
b.setAttribute('aria-label','Enlarge the photograph');
b.addEventListener('pointerenter',()=>load().catch(()=>{}),{once:true});
b.addEventListener('click',async()=>{
 if(open)return;open=true;
 let PhotoSwipe;try{PhotoSwipe=await load()}catch(_){open=false;location.href=img.dataset.full;return}
 const p=new PhotoSwipe({dataSource:[{src:img.dataset.full,width:1600,height:1205,alt:img.alt}],index:0,bgOpacity:1,wheelToZoom:true,showHideAnimationType:reduce.matches?'none':'fade',
  initialZoomLevel:'fit',secondaryZoomLevel:1,maxZoomLevel:2,returnFocus:false});
 p.on('uiRegister',()=>p.ui.registerElement({name:'credit',order:9,isButton:false,appendTo:'root',onInit:el=>{el.textContent=fig.querySelector('.pcr').textContent;
  el.style.cssText='position:absolute;right:0;bottom:0;padding:6px 12px;background:rgba(6,23,19,.72);color:#fff;font-size:13px;line-height:1.4;pointer-events:none'}}));
 p.on('destroy',()=>{open=false;b.focus()});p.init()});
fig.append(b);
})();
