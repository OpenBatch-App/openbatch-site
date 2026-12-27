/* OpenBinder: the close-up of a binder hardening ("Add water and watch it harden", and "How it hardens" on each profile).
   This script runs the list of kinds and the pictures. paste.js draws the close-up in 3D and is fetched only when it comes near;
   where WebGL is missing, the still pictures (still-<kind>.webp) stay and change with the list.
   It also starts the picture of the paper sack when it comes into view. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,'');
for(const s of document.querySelectorAll('.obd-sack'))new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){s.classList.add('seen');o.disconnect()}},{threshold:.5}).observe(s);
const root=document.getElementById('pasteLab');if(!root)return;
const glass=root.querySelector('.obd-glass'),img=glass.querySelector('img'),key=root.querySelector('.obd-key'),kinds=[...root.querySelectorAll('.obd-kinds li')];let lab=null;
function choose(li,play){for(const k of kinds){k.classList.toggle('on',k===li);k.querySelector('button').setAttribute('aria-expanded',k===li)}
 const id=li.dataset.paste;glass.dataset.paste=id;img.src=`/binder-lab/still-${id}.webp`;key.innerHTML=JSON.parse(li.dataset.key).map(([n,c])=>`<li><i style="background:${c}"></i>${n}</li>`).join('');lab?.show(id,play)}
for(const li of kinds){const h=li.querySelector('h3'),b=document.createElement('button');b.type='button';b.append(...h.childNodes);h.append(b);li.classList.add('js');b.setAttribute('aria-expanded',li.classList.contains('on'));b.addEventListener('click',()=>choose(li,true))}
if(!('IntersectionObserver'in window)||!('ResizeObserver'in window))return;
const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 import(here+'paste.js').then(m=>{lab=m.start(root,glass);lab.show(glass.dataset.paste,!matchMedia('(prefers-reduced-motion: reduce)').matches);window.__obPaste=lab}).catch(()=>{})},{rootMargin:'500px'});io.observe(glass);
})();
