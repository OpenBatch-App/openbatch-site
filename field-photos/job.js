/* Jobsite photographs that move a little where they stand: "On the job" on /field/, the gallery on /products/, the proof under
   "Will it still work when it leaves the lab?" and "Low-carbon concrete for roads" on the home page and "Our first roadway" on
   /roadways/. In a [data-job] gallery:
   figure[data-loop]  the photograph is the first frame of a short silent clip, which plays over it while it is on the screen.
   figure[data-depth] the photograph is drawn with its depth map (depth/, as in scene.js), so near things drift more than far ones, and it leans
                      after the mouse. It starts as the plain photograph and never resets, so there is no step to see.
   Nothing in a picture is added, removed or redrawn. One graphics context, OGL 1.0.11 (vendor/), draws every photograph on the page.
   Without WebGL, on a device that can't keep up, with data saving or with reduced motion, the plain photographs stay. */
(()=>{
const src=document.currentScript.src,galleries=[...document.querySelectorAll('[data-job]')];if(!galleries.length)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),lean=!!navigator.connection?.saveData;
const items=[];let raf=0,prev=0,gl=null,asked=false,n=0,sum=0,low=false,turn=0;
const smooth=x=>x*x*(3-2*x),still=()=>reduce.matches||lean;

for(const g of galleries){
 const S={held:false,btn:g.querySelector('.pausebtn')};
 for(const fig of g.querySelectorAll('[data-loop],[data-depth]')){
  const img=fig.querySelector('img'),it={S,fig,img,loop:fig.dataset.loop,on:false,t:0,ph:items.length*2.1,mx:0,my:0,px:0,py:0,vx:0,vy:0};
  items.push(it);
  if(!it.loop)fig.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=fig.getBoundingClientRect();it.mx=(e.clientX-r.left)/r.width*2-1;it.my=(e.clientY-r.top)/r.height*2-1});
 }
 S.btn?.addEventListener('click',()=>{S.held=!S.held;run()});
}
const live=it=>it.on&&!it.S.held&&!document.hidden&&!still();

/* ---------- clips ---------- */
function clip(it){
 if(!it.video){
  if(!live(it))return;
  const v=it.video=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto',disablePictureInPicture:true,tabIndex:-1});v.setAttribute('aria-hidden','true');
  v.addEventListener('playing',()=>v.classList.add('on'),{once:true});v.src=it.loop;it.img.after(v)}
 if(live(it))it.video.play().catch(()=>{});else it.video.pause();
 it.video.hidden=still()}

/* ---------- photographs with depth ---------- */
const VERT=`attribute vec2 uv;attribute vec2 position;varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position,0.,1.);}`;
const FRAG=`precision highp float;varying vec2 v;uniform sampler2D tA,dA;uniform vec4 c;uniform vec3 m;uniform vec2 s;
/* the same view as scene.js. c: centre x, centre y, zoom, still depth. m: slide x, slide y, push. s: how much of the photograph fits */
void main(){vec2 p=c.xy+(v-.5)*s/c.z,q=p;for(int i=0;i<10;i++){float k=texture2D(dA,q).r-c.w;q=mix(q,p-(m.xy+(p-c.xy)*m.z)*k,.7);}gl_FragColor=vec4(texture2D(tA,1.-abs(1.-abs(q))).rgb,1.);}`;
const picture=url=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i));i.onerror=no;i.src=url});
async function start(){
 const O=await import(new URL('vendor/ogl.min.mjs',src)),R=new O.Renderer({alpha:false,antialias:false,dpr:1}),g=R.gl;if(!g)return;
 const U={tA:{value:null},dA:{value:null},c:{value:[.5,.5,1,.5]},m:{value:[0,0,0]},s:{value:[1,1]}};
 const mesh=new O.Mesh(g,{geometry:new O.Triangle(g),program:new O.Program(g,{vertex:VERT,fragment:FRAG,uniforms:U,depthTest:false})});
 if(!g.getProgramParameter(mesh.program.program,g.LINK_STATUS))return;
 const size={w:0,h:0};
 g.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()});
 gl={async load(it){
   if(it.tex)return;it.tex=[];const u=it.img.currentSrc||it.img.src,name=u.split('/').pop().split('?')[0].replace(/\.jpe?g$/,'.webp');
   const pics=await Promise.all([picture(u),picture(new URL('depth/'+name,src).href)]);if(!gl)return;
   it.tex=pics.map(image=>new O.Texture(g,{image,flipY:false,generateMipmaps:false,minFilter:g.LINEAR,magFilter:g.LINEAR,wrapS:g.CLAMP_TO_EDGE,wrapT:g.CLAMP_TO_EDGE}));it.tex.forEach(t=>t.update());
   it.ia=pics[0].naturalWidth/pics[0].naturalHeight;const cv=it.cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');it.ctx=cv.getContext('2d',{alpha:false});it.img.after(cv);this.draw(it)},
  draw(it){
   if(!it.cv)return;const dpr=low?1:Math.min(1.5,devicePixelRatio||1),w=Math.round(it.fig.clientWidth*dpr),h=Math.round(it.fig.clientHeight*dpr);if(!w||!h)return;
   if(it.cv.width!==w||it.cv.height!==h){it.cv.width=w;it.cv.height=h}
   if(w>size.w||h>size.h){size.w=Math.max(w,size.w);size.h=Math.max(h,size.h);R.setSize(size.w,size.h)}
   /* where object-fit and object-position put the photograph */
   const a=w/h,s=a>it.ia?[1,it.ia/a]:[a/it.ia,1],at=getComputedStyle(it.img).objectPosition.split(' ').map(x=>parseFloat(x)/100),t=it.t,e=smooth(Math.min(1,t/4)),z=1+e*(.07+.022*Math.sin(t*.23+it.ph));
   U.tA.value=it.tex[0];U.dA.value=it.tex[1];U.s.value=s;U.c.value=[0,1].map(k=>s[k]/2+(at[k]||0)*(1-s[k])).concat(z,+it.fig.dataset.depth||.5);
   U.m.value=[e*(it.px*.022+Math.sin(t*.47+it.ph)*.018),e*(it.py*.013+Math.cos(t*.39+it.ph)*.007),e*.06*Math.sin(t*.23+it.ph)];
   R.width=w;R.height=h;R.render({scene:mesh});it.ctx.drawImage(g.canvas,0,size.h-h,w,h,0,0,w,h)}};
 for(const it of items)if(!it.loop&&it.near)gl.load(it).catch(()=>{});
 run()}
/* back to the plain photographs with a slow fade, so nothing jumps */
function stop(){gl=null;for(const it of items){const cv=it.cv;it.cv=null;if(cv)cv.animate([{opacity:1},{opacity:0}],{duration:1400,easing:'ease-in-out',fill:'forwards'}).finished.then(()=>cv.remove(),()=>cv.remove())}}

/* the photograph swings after the mouse like a weight on a spring, and stays put when the mouse leaves */
function follow(it,dt){const w=4.5;for(let k=0;k<4;k++){const h=dt/4;it.vx+=((it.mx-it.px)*w*w-2*w*it.vx)*h;it.vy+=((it.my-it.py)*w*w-2*w*it.vy)*h;it.px+=it.vx*h;it.py+=it.vy*h}}
/* the drift is so slow that each photograph needs only every second frame, unless it is following the mouse */
function tick(now){const gap=(now-prev)/1000,dt=Math.min(.05,gap);prev=now;let any=false;
 turn^=1;
 for(const [k,it] of items.entries())if(!it.loop&&it.cv&&live(it)){any=true;it.t+=dt;follow(it,dt);if(k%2===turn||Math.hypot(it.vx,it.vy)>.05)gl.draw(it)}
 /* slower than about 14 frames a second: fewer pixels first. Still under 10 after that: plain photographs. One long wait, as when the
    page is busy elsewhere, doesn't count */
 if(any&&gap<.25){sum+=gap;if(++n>=60){const f=sum/n;n=sum=0;if(low){if(f>.1)return stop()}else if(f>.07)low=true}}
 raf=requestAnimationFrame(tick)}
function run(){
 for(const g of new Set(items.map(i=>i.S)))if(g.btn){g.btn.hidden=still();g.btn.setAttribute('aria-label',g.held?'Play the moving pictures':'Pause the moving pictures');g.btn.querySelector('path').setAttribute('d',g.held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
 for(const it of items){if(it.loop)clip(it);else if(it.cv)it.cv.hidden=still()}
 cancelAnimationFrame(raf);raf=0;if(gl&&items.some(it=>!it.loop&&live(it))){prev=performance.now();raf=requestAnimationFrame(tick)}}

const seen=new IntersectionObserver(E=>{for(const e of E)items.find(i=>i.fig===e.target).on=e.isIntersecting;run()},{threshold:.12});
const near=new IntersectionObserver(E=>{for(const e of E){if(!e.isIntersecting)continue;const it=items.find(i=>i.fig===e.target);near.unobserve(it.fig);it.near=true;it.img.loading='eager';
 if(it.loop||still())continue;if(gl)gl.load(it).catch(()=>{});else if(!asked){asked=true;start().catch(()=>{})}}},{rootMargin:'500px'});
for(const it of items){seen.observe(it.fig);near.observe(it.fig)}
const fitted=new ResizeObserver(E=>{for(const e of E)gl?.draw(items.find(i=>i.fig===e.target))});
for(const it of items)if(!it.loop)fitted.observe(it.fig);
document.addEventListener('visibilitychange',run);
reduce.addEventListener('change',()=>{if(!still()&&!asked&&items.some(i=>!i.loop&&i.near)){asked=true;start().catch(()=>{})}run()});
window.__obJob={items,get gl(){return!!gl}};
run();
})();
