/* Home page: a batch from dry materials to finished concrete.
   Illustration only: not to scale. Anime.js drives the values in S and each piece's fall; draw() paints them. */
(()=>{
const root=document.getElementById('batch');if(!root)return;
const cv=root.querySelector('canvas'),ctx=cv.getContext('2d');
const steps=[...root.querySelectorAll('.bt-steps button')],cap=root.querySelector('.bt-cap');
const ctl=root.querySelector('.bt-ctl');
const LIB='batch/vendor/anime-5.0.1.trim.min.js';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const rgb=(a,b,p)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],p)))})`;
/* start and end of each step, ms */
const AT=[0,3600,5800,9200,13200],END=16200,HOLD=[3500,5700,9100,13100,END];
/* everything the timeline moves */
const S={water:0,wet:0,spin:0,blend:0,x:0,broom:0,cure:0,day:0,tag:0};
let started=false,held=false,away=false;
let tl=null,loading=null,W=0,H=0,G=null,bits=[],step=-1,failed=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

/* same picture on every visit */
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const STONE=['#8D978F','#A8A08E','#6F7D76','#BDB6A4','#7F8A88','#9A8F7C'],SAND=['#DCC893','#CDB67C','#E6D7AC'],CEM=['#F2F0E8','#E3E1D6'];

/* place circles without overlap inside a region; big ones first */
function pack(list,pick,gap){const put=[];for(const b of list){let q=null;for(let k=0;k<260;k++){q=pick(b);if(put.every(o=>(o[0]-q[0])**2+(o[1]-q[1])**2>(o[2]+b.r+gap)**2))break}put.push([...q,b.r])}return put}

function build(){
 seed=7;
 const phone=W<700,r=phone?Math.min(108,W*.27+4):Math.min(172,W*.17),cx=phone?r+16:W*.665,cy=r+(phone?44:46);
 const sw=phone?W-8:W-40,sh=Math.PI*r*r/sw,sx=(W-sw)/2,top=phone?22:34,sy=H-(phone?34:40)-sh;
 G={phone,r,cx,cy,sw,sh,sx,sy,top};
 const u=r/172,inner=r-5;
 bits=[];
 const make=(kind,n,lo,hi,cols)=>{for(let i=0;i<n;i++){const rr=mix(lo,hi,rnd()**1.4)*(kind?1:u);const b={kind,r:rr,c:cols[Math.floor(rnd()*cols.length)],f:0,turns:2,rot:rnd()*TAU};
  if(!kind){const m=7+Math.floor(rnd()*3);b.poly=Array.from({length:m},(_,j)=>{const a=(j+rnd()*.5)/m*TAU,q=rr*(.86+rnd()*.2);return[Math.cos(a)*q,Math.sin(a)*q]})}bits.push(b)}};
 make(0,phone?46:58,9,19,STONE);bits.sort((a,b)=>b.r-a.r);
 make(1,phone?190:330,1.3,2.7,SAND);make(2,phone?90:150,.8,1.5,CEM);
 const A=bits.filter(b=>!b.kind),B=bits.filter(b=>b.kind);
 /* dry: three layers in the lower part of the mixer. Bounds are fractions of the radius, downwards */
 const layer=(b,y0,y1)=>{const m=b.r+1,y=mix(y0*inner,y1*inner,rnd()),h=Math.sqrt(Math.max(0,(inner-m)**2-y*y));return[(rnd()*2-1)*h,y]};
 G.L=[.22,-.2,-.42];
 const dryA=settle(A,inner,G.L[0]);A.forEach((b,i)=>{b.d=dryA[i]});
 B.forEach(b=>{b.d=b.kind===1?layer(b,G.L[1],G.L[0]):layer(b,G.L[2],G.L[1])});
 /* mixed, and then in the slab */
 const disc=b=>{const a=rnd()*TAU,q=Math.sqrt(rnd())*(inner-b.r-2);return[Math.cos(a)*q,Math.sin(a)*q]};
 const slab=b=>[(rnd()*2-1)*(sw/2-b.r-3),(rnd()*2-1)*(sh/2-b.r-2)];
 const m=pack(A,disc,1),s=pack(A,slab,1);
 A.forEach((b,i)=>{b.m=m[i];b.s=s[i]});
 B.forEach(b=>{b.m=disc(b);b.s=slab(b)});
 /* mixing moves each piece by angle and radius, the short way round, so nothing bunches at the center */
 bits.forEach(b=>{b.a0=Math.atan2(b.d[1],b.d[0]);b.q0=Math.hypot(...b.d);b.q1=Math.hypot(...b.m);const e=Math.atan2(b.m[1],b.m[0])-b.a0;b.da=Math.atan2(Math.sin(e),Math.cos(e));b.turns=Math.hypot(b.m[0],b.m[1])>r*.55?2:3});
}
/* loose stone settling to the bottom of the drum */
function settle(list,R,line){
 const p=list.map(b=>[(rnd()*2-1)*R*.75,mix(line*R,R*.85,rnd()),b.r]);
 for(let k=0;k<420;k++){for(const a of p)a[1]+=.35;
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const a=p[i],b=p[j],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01,o=(a[2]+b[2])*.94-d;if(o>0){const x=dx/d*o/2,y=dy/d*o/2;a[0]-=x;a[1]-=y;b[0]+=x;b[1]+=y}}
  for(const a of p){const d=Math.hypot(a[0],a[1]),lim=R-a[2]-1;if(d>lim){a[0]*=lim/d;a[1]*=lim/d}}}
 return p}

function stone(b,x,y,rot,wet){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();const q=b.poly,n=q.length;
 for(let i=0;i<=n;i++){const a=q[i%n],c=q[(i+1)%n],mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;i?ctx.quadraticCurveTo(a[0],a[1],mx,my):ctx.moveTo(mx,my)}
 ctx.fillStyle=b.c;ctx.fill();ctx.strokeStyle='rgba(24,37,35,.28)';ctx.lineWidth=1;ctx.stroke();
 ctx.rotate(-rot);ctx.beginPath();ctx.ellipse(-b.r*.25,-b.r*.32,b.r*.42,b.r*.24,-.5,0,TAU);ctx.fillStyle=`rgba(255,255,255,${.2-.08*wet})`;ctx.fill();ctx.restore()}

function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}

function draw(){
 if(!G)return;const {phone,r,cx,cy,sw,sh,sx,sy,top}=G,p=S.x,scy=sy+sh/2,scx=sx+sw/2;
 ctx.clearRect(0,0,W,H);
 /* ground and the waiting form */
 ctx.fillStyle='#0C2A24';ctx.fillRect(0,sy+sh,W,H-sy-sh);
 ctx.fillStyle='#2B4A41';ctx.fillRect(0,sy+sh,W,9);
 const skew=phone?14:30,face=()=>{ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+skew,sy-top);ctx.lineTo(sx+sw-skew,sy-top);ctx.lineTo(sx+sw,sy);ctx.closePath()};
 ctx.save();ctx.globalAlpha=1-clamp((p-.55)/.45);ctx.setLineDash([6,6]);ctx.strokeStyle='#7FA092';ctx.lineWidth=1.5;ctx.strokeRect(sx,sy,sw,sh);face();ctx.stroke();ctx.setLineDash([]);
 if(p<.02){ctx.fillStyle='#C3D2CB';ctx.font='500 14px "Noto Sans",Arial,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('Form, ready for the pour',sx+16,sy+sh/2)}
 ctx.restore();

 /* mixer */
 const dr=clamp(1-p*2.2);
 if(dr>0){ctx.save();ctx.globalAlpha=dr;
  ctx.fillStyle='#0B2721';ctx.beginPath();ctx.arc(cx,cy,r+4,0,TAU);ctx.fill();
  const gap=.62;ctx.strokeStyle='#E8E7DF';ctx.lineWidth=phone?6:8;ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,r+7,-Math.PI/2+gap,Math.PI*1.5-gap);ctx.stroke();
  /* hopper lips */
  for(const s of[-1,1]){const a=-Math.PI/2+s*gap,x=cx+Math.cos(a)*(r+7),y=cy+Math.sin(a)*(r+7);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s*r*.14,y-r*.16);ctx.stroke()}
  ctx.restore()}

 /* body: a disc that becomes the slab. Interpolating shape and pieces alike keeps every piece inside it */
 const bw=mix(2*(r-3),sw,p),bh=mix(2*(r-3),sh,p),br=mix(r-3,4,p),bx=mix(cx,scx,p),by=mix(cy,scy,p);
 const paste=rgb([104,117,110],[196,199,190],S.cure);
 ctx.save();rr(bx-bw/2,by-bh/2,bw,bh,br);ctx.clip();
 if(S.blend<1){const n=k=>bits.reduce((a,b)=>b.kind===k?[a[0]+b.f,a[1]+1]:a,[0,0]),amt=[0,1,2].map(k=>{const[a,c]=n(k);return a/c});
  ctx.save();ctx.globalAlpha=1-S.blend;ctx.translate(cx,cy);ctx.rotate(TAU*2*S.spin);ctx.translate(-cx,-cy);const ys=[r,G.L[0]*r,G.L[1]*r,G.L[2]*r],cols=['#46554E','#BFA973','#DAD7CA'];
  for(let k=0;k<3;k++){const y1=ys[k],y0=mix(ys[k],ys[k+1],amt[k]);if(amt[k]>.01){ctx.fillStyle=cols[k];ctx.beginPath();ctx.moveTo(cx-r,cy+y1+1);ctx.lineTo(cx-r,cy+y0);ctx.quadraticCurveTo(cx,cy+y0-12*amt[k],cx+r,cy+y0);ctx.lineTo(cx+r,cy+y1+1);ctx.fill()}}
  if(S.wet>0){const d=G.L[2]*r-8,g=mix(d,r,S.wet);ctx.fillStyle='rgba(38,84,92,.42)';ctx.fillRect(cx-r,cy+d-6,2*r,g-d+6)}
  ctx.restore()}
 if(S.blend>0){ctx.globalAlpha=S.blend;ctx.fillStyle=paste;ctx.fillRect(bx-bw/2,by-bh/2,bw,bh);ctx.globalAlpha=1}
 const one=(b,falling)=>{let x,y,rot=b.rot;
  const a=b.turns*TAU*S.spin,th=b.a0+b.da*S.blend+a,q=mix(b.q0,b.q1,S.blend);
  x=cx+Math.cos(th)*q;y=cy+Math.sin(th)*q;rot+=a;
  if(p>0){x=mix(x,scx+b.s[0],p);y=mix(y,scy+b.s[1],p)}
  if(b.f<1){x=mix(cx+b.d[0]*.3,x,b.f);y=mix(-24,y,b.f)}
  if(!b.kind)stone(b,x,y,rot,S.wet);
  else{ctx.globalAlpha=b.kind===2?1-S.blend:mix(1,.55,S.blend);ctx.fillStyle=b.c;ctx.beginPath();ctx.arc(x,y,b.r,0,TAU);ctx.fill();ctx.globalAlpha=1}};
 const still=bits.filter(b=>b.f>=1),fall=bits.filter(b=>b.f>0&&b.f<1);
 still.forEach(b=>one(b));
 /* streaks while the paste turns */
 const turning=Math.sin(Math.PI*clamp(S.spin))*(p>0?0:1);
 if(turning>.02){ctx.strokeStyle=`rgba(232,231,223,${.3*turning})`;ctx.lineWidth=2;ctx.lineCap='round';for(let i=0;i<9;i++){const a=S.spin*TAU*2.5+i*2.4,q=r*(.25+.075*i);ctx.beginPath();ctx.arc(cx,cy,q,a,a+.9);ctx.stroke()}}
 ctx.restore();
 fall.forEach(b=>one(b));

 /* water */
 if(S.water>0&&S.water<1){const a=Math.sin(Math.PI*S.water)**.4,surf=cy+G.L[2]*r-8;ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#8CCBDD';ctx.lineCap='round';
  for(let i=-1;i<=1;i++){ctx.lineWidth=phone?4:6;ctx.setLineDash([22,12]);ctx.lineDashOffset=-S.water*620-i*11;ctx.beginPath();ctx.moveTo(cx+i*11,0);ctx.lineTo(cx+i*(phone?14:20),surf);ctx.stroke()}
  ctx.restore()}

 /* top of the slab, broomed from left to right, then lighter as it cures */
 const tp=clamp((p-.8)/.2);
 if(tp>0){ctx.save();ctx.globalAlpha=tp;face();ctx.fillStyle=rgb([133,145,138],[222,223,215],S.cure);ctx.fill();ctx.clip();
  const lim=sx+sw*S.broom,n=Math.round(sw/7);ctx.strokeStyle=rgb([98,111,104],[176,179,169],S.cure);ctx.lineWidth=1;
  for(let i=0;i<=n;i++){const q=i/n,x0=sx+sw*q;if(x0>lim)break;ctx.beginPath();ctx.moveTo(x0,sy);ctx.lineTo(sx+skew+(sw-2*skew)*q,sy-top);ctx.stroke()}
  ctx.restore();
  if(S.broom>0&&S.broom<1){const q=S.broom,x0=sx+sw*q,x1=sx+skew+(sw-2*skew)*q;ctx.save();ctx.lineCap='round';ctx.strokeStyle='#BDEB73';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x0,sy-3);ctx.lineTo(x1,sy-top+3);ctx.stroke();ctx.strokeStyle='#E8E7DF';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo((x0+x1)/2,sy-top/2);ctx.lineTo((x0+x1)/2+(q<.5?1:-1)*(phone?44:92),sy-top-(phone?70:110));ctx.stroke();ctx.restore()}}

 /* names of the dry materials */
 if(S.tag>0){ctx.save();ctx.textBaseline='middle';ctx.textAlign='left';ctx.font=`600 ${phone?14:16}px "Noto Sans",Arial,sans-serif`;
  const x=cx+r+(phone?16:26);[['Slag cement',-.31,2],['Sand',.01,1],['Stone',.56,0]].forEach(([t,yy,k],i)=>{const al=clamp(S.tag*3-(2-i));if(!al)return;const y=cy+yy*r,ex=cx+Math.sqrt(1-yy*yy)*r*.82;ctx.globalAlpha=al;ctx.strokeStyle='#BDEB73';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(ex,y);ctx.lineTo(x-4,y);ctx.stroke();ctx.fillStyle='#BDEB73';ctx.beginPath();ctx.arc(ex,y,3.5,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(t,x+2,y)});ctx.restore()}
 /* age */
 if(S.cure>0){ctx.save();ctx.globalAlpha=clamp(S.cure*5);ctx.fillStyle='#fff';ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.font=`800 ${phone?44:72}px "Noto Sans",Arial,sans-serif`;ctx.fillText('Day '+Math.round(S.day),sx+sw-skew,sy-top-(phone?48:62));
  const x0=sx+sw-skew-(phone?200:330),x1=sx+sw-skew,y=sy-top-(phone?30:36);ctx.lineCap='round';ctx.lineWidth=4;ctx.strokeStyle='#2F5A4E';ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();ctx.strokeStyle='#BDEB73';ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(mix(x0,x1,S.day/59),y);ctx.stroke();
  [7,28,59].forEach(d=>{ctx.fillStyle=S.day>=d-.5?'#BDEB73':'#2F5A4E';ctx.beginPath();ctx.arc(mix(x0,x1,d/59),y,6,0,TAU);ctx.fill()});ctx.restore()}
}

function show(ms){let i=0;AT.forEach((t,k)=>{if(ms>=t)i=k});
 steps.forEach((b,k)=>b.style.setProperty('--p',clamp((ms-AT[k])/((AT[k+1]||END)-AT[k]))));
 if(i===step)return;step=i;steps.forEach((b,k)=>k===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));cap.textContent=steps[i].querySelector('small').textContent}
function button(){const m=!tl||reduce.matches?'':tl.currentTime>=END-1?'Replay':tl.paused?'Play':'Pause';ctl.hidden=!m;ctl.querySelector('span').textContent=m;ctl.setAttribute('aria-label',m+' batch animation');
 ctl.querySelector('path').setAttribute('d',m==='Pause'?'M2 1h3.5v12H2zM8.5 1H12v12H8.5z':m==='Replay'?'M7 2a5 5 0 1 0 5 5h-1.8A3.2 3.2 0 1 1 7 3.8V6l4-3.2L7 0z':'M3 1.5v11l9.5-5.5z')}
/* no library: show the finished slab */
function finished(){bits.forEach(b=>b.f=1);Object.assign(S,{water:1,wet:1,spin:1,blend:1,x:1,broom:1,cure:1,day:59,tag:0});draw();show(END)}

function timeline(){
 const {createTimeline,stagger}=window.anime,k=n=>bits.filter(b=>b.kind===n);
 bits.forEach(b=>b.f=0);
 const t=createTimeline({autoplay:false,defaults:{ease:'inOutSine'},onUpdate:self=>{draw();show(self.currentTime)},onComplete:button});
 t.add(k(0),{f:[0,1],duration:620,ease:'inQuad',delay:stagger(900/k(0).length,{reversed:true})},0)
  .add(k(1),{f:[0,1],duration:520,ease:'inQuad',delay:stagger(700/k(1).length)},1050)
  .add(k(2),{f:[0,1],duration:480,ease:'inQuad',delay:stagger(500/k(2).length)},1950)
  .add(S,{tag:[0,1],duration:700,ease:'linear'},2700)
  .add(S,{tag:0,duration:300,ease:'linear'},AT[1])
  .add(S,{water:[0,1],duration:2100,ease:'linear'},AT[1])
  .add(S,{wet:[0,1],duration:1700},AT[1]+300)
  .add(S,{spin:[0,1],duration:3300,ease:'inOutQuad'},AT[2])
  .add(S,{blend:[0,1],duration:2300},AT[2]+400)
  .add(S,{x:[0,1],duration:1500,ease:'inOutCubic'},AT[3])
  .add(S,{broom:[0,1],duration:1900,ease:'inOutSine'},AT[3]+1800)
  .add(S,{cure:[0,1],duration:3000,ease:'outSine'},AT[4])
  .add(S,{day:[0,59],duration:3000,ease:'inOutSine'},AT[4]);
 return t}

function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;const d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0);
 const at=tl?tl.currentTime:0,run=tl&&!tl.paused;if(tl)tl.pause();build();
 if(failed)finished();else if(tl){tl=timeline();tl.seek(at);draw();show(at);if(run&&at<END)tl.play()}else draw();button()}

function load(){return loading||(loading=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=no;document.head.append(s)}).then(()=>{tl=timeline();draw();if(reduce.matches)goto(4)}).catch(()=>{failed=true;finished()}))}
/* a step button plays on from that step; with reduced motion it shows that step's picture */
function goto(i){if(!tl)return;held=false;tl.pause();if(reduce.matches){tl.seek(HOLD[i]);draw();show(HOLD[i])}else{tl.seek(AT[i]);tl.play()}button()}
steps.forEach((b,i)=>b.addEventListener('click',()=>{started=true;load().then(()=>goto(i))}));
ctl.addEventListener('click',()=>{if(!tl)return;if(tl.currentTime>=END-1)return goto(0);tl.paused?tl.play():tl.pause();held=tl.paused;button()});

new ResizeObserver(size).observe(cv);size();
document.fonts&&document.fonts.ready.then(draw);
if('IntersectionObserver'in window){
 new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();load()}},{rootMargin:'700px'}).observe(cv);
 new IntersectionObserver(e=>{const on=e[e.length-1].intersectionRatio>=.45;
  if(on&&!started){started=true;load().then(()=>{if(tl&&!reduce.matches)goto(0)})}
  else if(tl&&!reduce.matches){if(!e[e.length-1].isIntersecting&&!tl.paused){tl.pause();away=true}else if(on&&away&&!held){away=false;tl.play()}button()}},{threshold:[0,.45]}).observe(cv);
}else load().then(()=>goto(0));
reduce.addEventListener('change',()=>{if(tl)goto(reduce.matches?4:0)});
window.__obBatch={S,goto,seek:ms=>{tl.pause();tl.seek(ms);draw();show(ms);button()},get tl(){return tl}};
})();
