/* The moving Phase I photographs, in two places: the Speaking page ("Real concrete. Real crews. Real questions.", one question at a
   time) and the top of the home page (data-shots="home", one subject at a time). SHOTS holds the order and camera moves for each.
   A photograph is drawn with its depth map (field-photos/depth/, made by tools/photo-depth.py), so near things move more than
   far ones as the view drifts, pushes in or follows the pointer. One photograph fades out to the dark ground before the next
   fades in, so two are never seen at once. Nothing in a photograph is added, removed or redrawn.
   Drawn with OGL 1.0.11 (Unlicense, https://github.com/oframe/ogl, field-photos/vendor/), loaded when the section comes near.
   Without WebGL, on a device that can't keep up, or with reduced motion, the same photographs simply change. */
(()=>{
const root=document.getElementById('fieldPhotos');if(!root)return;
const src=document.currentScript.src,box=root.querySelector('.fp-photos'),figs=[...box.querySelectorAll('figure')],cap=box.querySelector('.fp-cap'),marks=box.querySelector('.fp-marks'),btn=box.querySelector('.pausebtn');
const home=root.dataset.shots==='home',state=home?'aria-pressed':'aria-expanded';
const items=[...root.querySelectorAll('.fp-q')],words=[...root.querySelectorAll('h2 span')],list=root.querySelector('.fp-list');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,smooth=x=>x*x*(3-2*x);

/* A shot without its own start carries on from exactly where the one before it stopped.
   z: the push into the depth at the start and end; a move that pulls back runs it backwards. q: question, or subject on the home page. p: photograph. from, to: centre x, centre y (0 to 1 from the top left) and zoom. f: the depth that holds still.
   marks: x, y, depth there (0 far, 1 near), label */
const SHOTS=home?[
 {q:0,p:0,s:8,from:[.5,.5,1.08],to:[.68,.56,1.5],f:.6,marks:[]},
 {q:0,p:0,s:7,to:[.42,.46,1.08],f:.5,z:[.1,-.1],marks:[]},
 {q:1,p:1,s:9,from:[.44,.52,1.06],to:[.66,.42,1.5],f:.45,marks:[]},
 {q:2,p:2,s:9,from:[.58,.5,1.05],to:[.6,.42,1.2],f:.72,marks:[]}]:[
 {q:0,p:0,s:5,from:[.45,.5,1.02],to:[.52,.48,1.12],f:.45,marks:[[.7,.23,.2,'Dry material',1],[.27,.6,.72,'Tracked buggy']]},
 {q:0,p:1,s:5.5,from:[.5,.56,1.2],to:[.46,.5,1.05],f:.5,z:[.1,-.1],marks:[[.42,.7,.8,'Fresh concrete']]},
 {q:1,p:1,s:7.5,to:[.68,.56,1.5],f:.6,marks:[[.728,.65,.62,'Edging the slab',1]]},
 {q:2,p:2,s:9,from:[.46,.55,1.06],to:[.36,.6,1.32],f:.5,marks:[[.27,.54,.62,'Cylinders'],[.63,.62,.45,'Beam',1]]},
 {q:3,p:3,s:8,from:[.5,.5,1.02],to:[.5,.32,1.2],f:.35,marks:[[.5,.42,.4,'Curing blankets']]}];
const LIT=[0,1,2,2],FADE=1.1,OUT=.45,GROUND=home?[.071,.231,.196]:[.039,.149,.129]; // the section's own dark green

const VERT=`attribute vec2 uv;attribute vec2 position;varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position,0.,1.);}`;
const FRAG=`precision highp float;varying vec2 v;uniform sampler2D tA,dA,tB,dB;uniform vec4 cA,cB;uniform vec4 mA,mB;uniform vec2 sA,sB;uniform float pr;uniform vec3 dark;
/* past its edge the photograph is mirrored, so the edge never smears. c: centre x, centre y, zoom, still depth. m: slide x, slide y, push */
vec2 look(sampler2D d,vec4 c,vec4 m,vec2 s){vec2 p=c.xy+(v-.5)*s/c.z,q=p;for(int i=0;i<10;i++){float k=texture2D(d,q).r-c.w;q=mix(q,p-(m.xy+(p-c.xy)*m.z)*k,.7);}return 1.-abs(1.-abs(q));}
void main(){vec2 a=look(dA,cA,mA,sA);vec3 A=texture2D(tA,a).rgb;
 if(pr<=0.){gl_FragColor=vec4(A,1.);return;}
 vec3 B=texture2D(tB,look(dB,cB,mB,sB)).rgb;
 gl_FragColor=vec4(pr<.45?mix(A,dark,smoothstep(0.,.45,pr)):mix(dark,B,smoothstep(.45,1.,pr)),1.);}`;

/* ---------- which shot, and the words beside it ---------- */
let i=0,t=0,old=-1,oldT=0,fade=1,stay=false,seen=false,held=false,raf=0,prev=0,gl=null,mx=0,my=0,px=0,py=0,vx=0,vy=0,clock=0;
/* on the home page the movement begins as the opening animation (opening/) clears the page */
const covered=()=>home&&/\bob-(cover|opening)\b/.test(document.documentElement.className);
const live=()=>seen&&!held&&!document.hidden&&!reduce.matches&&!covered();
function words_(){const S=SHOTS[i];items.forEach((e,k)=>{const on=k===S.q;e.classList.toggle('on',on);e.querySelector('button').setAttribute(state,on)});
 words.forEach((w,k)=>w.classList.toggle('lit',k===LIT[S.q]));cap.textContent=figs[S.p].querySelector('figcaption').textContent;figs.forEach((e,k)=>e.classList.toggle('on',k===S.p));
 marks.innerHTML=S.marks.map(m=>`<span class="fp-mark${m[4]?' flip':''}"><i></i><b></b></span>`).join('');[...marks.children].forEach((e,k)=>e.querySelector('b').textContent=S.marks[k][3])}
function go(n){if(n===i&&old<0&&t>0)return;const same=SHOTS[n].p===SHOTS[i].p&&(old<0||fade>=OUT);
 if(same)SHOTS[n].start=pose(i,t);else{delete SHOTS[n].start;
  /* asked for in the middle of a change: carry on from the brightness on the screen */
  if(old<0||fade>=OUT){fade=old<0?0:OUT*(1-(fade-OUT)/(1-OUT));old=i;oldT=t}}
 i=n;t=0;words_();draw()}
/* where the camera is: centre x, centre y, zoom, still depth, push. Only the two ends of a move are kept inside the photograph;
   everything between them then is too, so the camera never runs into an edge and stops */
const PAD=home?.024:.018,SPILL=.5; // SPILL: seconds a move keeps gliding while its photograph fades out
function keep(c,p){const s=fit(p),o=[...c];for(const k of[0,1]){const half=s[k]/c[2]/2+PAD;o[k]=half>=.5?.5:clamp(c[k],half,1-half)}return o}
const first=n=>{const S=SHOTS[n],P=SHOTS[n-1];return S.from?[...S.from,S.f,(S.z||[-.1,.1])[0]]:[...P.to,P.f,(P.z||[-.1,.1])[1]]};
function pose(n,time){const S=SHOTS[n],a=keep(S.start||first(n),S.p),b=keep([...S.to,S.f,(S.z||[-.1,.1])[1]],S.p),e=smooth(clamp(time/S.s));return a.map((v,k)=>mix(v,b[k],e))}
const fit=p=>{const w=box.clientWidth,h=box.clientHeight,im=figs[p].firstElementChild,ia=im.getAttribute('width')/im.getAttribute('height'),a=w/h;return a>ia?[1,ia/a]:[a/ia,1]};
function view(n,time){const c=pose(n,time);
 return{c:c.slice(0,4),s:fit(SHOTS[n].p),m:[px*.03+Math.sin(clock*.5)*.012,py*.018+Math.cos(clock*.41)*.006,c[4],0]}}

function spots(){const S=SHOTS[i],V=gl?view(i,t):{c:[.5,.5,1,.5],s:fit(S.p),m:[0,0,0]},w=box.clientWidth,h=box.clientHeight,ready=fade>=1&&(!live()||t>(old<0&&S.start?1.2:.4));
 [...marks.children].forEach((e,k)=>{const M=S.marks[k],d=M[2]-V.c[3],q=[0,1].map(j=>{const p=(M[j]+V.m[j]*d-V.c[j]*V.m[2]*d)/(1-V.m[2]*d);return.5+(p-V.c[j])*V.c[2]/V.s[j]}),x=q[0]*w,y=q[1]*h;
  e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;const wide=e.querySelector('b').offsetWidth,l=M[4]?x-wide+14:x-14,lo=w>620?w*.16:6;
  e.classList.toggle('on',ready&&l>lo&&l+wide<w-6&&y>90&&y<h-54)})}
function draw(){const S=SHOTS[i];
 if(!reduce.matches){const mine=SHOTS.filter(s=>s.q===S.q),done=mine.slice(0,mine.indexOf(S)).reduce((a,s)=>a+s.s,0)+Math.min(t,S.s);items.forEach((e,k)=>e.querySelector('.fp-bar').style.transform=k===S.q?`scaleX(${stay?1:done/mine.reduce((a,s)=>a+s.s,0)})`:'')}
 spots();if(gl)gl.draw()}
/* the view swings after the mouse like a weight on a spring: it starts and stops gently */
function follow(dt){const w=5;for(let k=0;k<4;k++){const h=dt/4;vx+=((mx-px)*w*w-2*w*vx)*h;vy+=((my-py)*w*w-2*w*vy)*h;px+=vx*h;py+=vy*h}}
function tick(n){const dt=Math.min(.1,(n-prev)/1000);prev=n;clock+=dt;t+=dt;oldT+=dt;follow(dt);
 if(fade<1&&(fade=Math.min(1,fade+dt/(gl?FADE:.7)))>=1)old=-1;
 const S=SHOTS[i],next=(i+1)%SHOTS.length;if((!stay||SHOTS[next].q===S.q)&&t>=S.s-(SHOTS[next].p===S.p?0:SPILL))go(next);
 draw();if(!document.getElementById('obOpen'))gl?.pace(dt);raf=requestAnimationFrame(tick)}
function run(){cancelAnimationFrame(raf);raf=0;if(live()){prev=performance.now();raf=requestAnimationFrame(tick)}else{draw()}
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play photographs':'Pause photographs');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;if(held){fade=1;old=-1}else stay=false;run()});
items.forEach((e,k)=>e.querySelector('button').addEventListener('click',()=>{stay=true;const n=SHOTS.findIndex(s=>s.q===k);if(SHOTS[i].q!==k)go(n);if(!live()&&fade<1){fade=1;old=-1}run()}));
/* the view follows the mouse, and stays put when the mouse leaves. On the home page it follows it across the whole opening, the headline and the menu included */
const ears=home?document.documentElement:root;
ears.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=box.getBoundingClientRect(),mid=home?innerWidth/2:r.left+r.width/2;mx=clamp((e.clientX-mid)/r.width*2,-1,1);my=clamp((e.clientY-r.top)/r.height*2-1,-1,1)});
document.addEventListener('visibilitychange',run);

/* ---------- the photographs with depth ---------- */
const picture=url=>new Promise((ok,no)=>{const m=new Image();m.crossOrigin='anonymous';m.onload=()=>m.decode().then(()=>ok(m),()=>ok(m));m.onerror=no;m.src=url});
async function start(){
 const[O,...pics]=await Promise.all([import(new URL('vendor/ogl.min.mjs',src)),...figs.flatMap(f=>{const u=f.firstElementChild.src;return[picture(u),picture(new URL('depth/'+u.split('/').pop().split('?')[0].replace('.jpg','.webp'),src).href)]})]);
 const R=new O.Renderer({alpha:false,antialias:false,dpr:Math.min(1.5,devicePixelRatio||1),powerPreference:'high-performance'}),g=R.gl;if(!g)return;
 const tex=pics.map(image=>new O.Texture(g,{image,flipY:false,generateMipmaps:false,minFilter:g.LINEAR,magFilter:g.LINEAR,wrapS:g.CLAMP_TO_EDGE,wrapT:g.CLAMP_TO_EDGE}));
 const U={pr:{value:0},dark:{value:GROUND}};for(const k of['tA','dA','tB','dB'])U[k]={value:tex[0]};for(const k of['cA','cB','mA','mB'])U[k]={value:[0,0,1,0]};U.sA={value:[1,1]};U.sB={value:[1,1]};
 const mesh=new O.Mesh(g,{geometry:new O.Triangle(g),program:new O.Program(g,{vertex:VERT,fragment:FRAG,uniforms:U,depthTest:false})});
 tex.forEach(x=>x.update()); // sent to the graphics card now, so no change of photograph has to wait for it
 if(!g.getProgramParameter(mesh.program.program,g.LINK_STATUS))return;
 const cv=g.canvas;cv.setAttribute('aria-hidden','true');figs[figs.length-1].after(cv);if(home&&!covered())cv.animate([{opacity:0},{opacity:1}],{duration:700}).finished.then(()=>{if(gl)root.classList.add('fp-gl')},()=>{});else root.classList.add('fp-gl');
 const set=(L,n,time)=>{const V=view(n,time),p=SHOTS[n].p*2;U['t'+L].value=tex[p];U['d'+L].value=tex[p+1];U['c'+L].value=V.c;U['m'+L].value=V.m;U['s'+L].value=V.s};
 const stop=()=>{gl=null;cv.remove();root.classList.remove('fp-gl');draw()};
 let n=0,sum=0,low=0;
 gl={draw(){const two=old>=0&&fade<1;set('A',two?old:i,two?oldT:t);if(two)set('B',i,t);U.pr.value=two?Math.max(.0001,fade):0;R.render({scene:mesh})},
  size(){R.setSize(box.clientWidth,box.clientHeight)},
  /* slower than about 22 frames a second: fewer pixels first. Still under 15 after that: plain photographs */
  pace(dt){if(root.dataset.keep)return;sum+=dt;if(++n<45)return;const f=sum/n;n=sum=0;if(low){if(f>.066)stop()}else if(f>.045){low=1;R.dpr=.7;this.size();this.draw()}}};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()});gl.size();draw()}

/* the list keeps the height of its longest answer, so the page below never jumps */
function room(){if(!list)return;const a=items.map(e=>e.querySelector('.fp-a>div').scrollHeight);list.style.minHeight='';const closed=items.reduce((s,e)=>s+e.querySelector('h3').offsetHeight+1,0);list.style.minHeight=closed+Math.max(...a)+'px'}
root.classList.add('fp-on');words_();room();run();
new ResizeObserver(()=>{room();gl?.size();draw()}).observe(box);document.fonts?.ready.then(room);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.15}).observe(box);
const load=()=>{if(load.done)return;load.done=true;figs.forEach(f=>f.firstElementChild.loading='eager');if(!reduce.matches)start().catch(()=>{})};
const near=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;near.disconnect();load()},{rootMargin:'700px'});
/* under the opening, the photographs are made ready part way through, so they are already moving when the page appears */
if(covered()){setTimeout(load,4000);const w=new MutationObserver(()=>{if(covered())return;w.disconnect();load();run()});w.observe(document.documentElement,{attributeFilter:['class']})}else near.observe(root);
window.__obPhotos={seek(n,time,p){held=true;if(n!==i)go(n);t=time;oldT=5;if(p!=null){fade=p;if(p>=1)old=-1}else{fade=1;old=-1}run()},get gl(){return!!gl}};
})();
