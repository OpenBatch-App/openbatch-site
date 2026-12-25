/* Home page, "Smart glasses" (coming soon): the same pour recorded two ways, side by side, on one clock.
   On one side the finisher's hands are full, so the times are written down afterwards. On the other a concept
   pair of smart glasses saves each time as it happens. Plays once when reached and stops on the finished
   comparison, which is also what reduced motion shows. Without this script the section reads as plain text.
   Figures, colours and trees come from home-scene/scene.js. All times are made-up sample data. */
(()=>{
const K=window.__obKit,root=document.getElementById('glassesScene');if(!K||!root)return;
const {PAL,G,FIG,figure,pose,place}=K;
const f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,ease=x=>x*x*(3-2*x);
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
let seed=67;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
/* keyframes [time, value], eased between */
const key=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return mix(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
const lin=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return mix(k[i-1][1],k[i][1],(t-k[i-1][0])/(k[i][0]-k[i-1][0]));return k[k.length-1][1]};
/* rises from 0 to 1 at a, back to 0 at b */
const span=(t,a,b,r=.35)=>ease(clamp((t-a)/r))*ease(clamp((b-t)/r));

/* ---------- the story, in seconds ---------- */
const GONE=3.4,FLOAT=7.4,BROOM=10.4,DONE=13,WALK=13.5,WRITE=15.2,END=20;
const HM=(h,m)=>h*60+m,WATER=HM(9,7);
const CLOCK=[[0,HM(11,16)],[GONE,HM(11,24)],[4.8,HM(11,26)],[FLOAT,HM(11,40)],[BROOM,HM(11,58)],[DONE,HM(12,10)],[WRITE,HM(12,18)],[18,HM(12,24)]];
const hm=m=>`${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')}`;
const CAPS=[[0,'Two crews, the same pour. Both are waiting for the bleed water to go.'],[GONE,'It’s gone. That time matters, because floating should wait for it.'],[FLOAT-.3,'Floating starts. Both hands are on the tool.'],[BROOM,'Then the broom finish, before the concrete gets too stiff.'],[DONE+.6,'Without glasses, the first two times are now written from memory.'],[17.9,'With glasses, each time was saved as it happened, so the next pour can be planned on what really took place.']];
const SAVE=[GONE+.7,FLOAT+.9,DONE+.5],INK=[WRITE,WRITE+.9,WRITE+1.8];

/* ---------- drawing: the finisher stands at x = 0, feet at y = 398 ---------- */
const GY=398,SF=374,SB=316,SD=30,XA=-420,XB=520,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u];
const quad=(a,b)=>`M${f(a)} ${SF}L${f(b)} ${SF}L${f(b+SD)} ${SB}L${f(a+SD)} ${SB}z`;
const tag=(c,x,y,t,w)=>`<g class="${c}" opacity="0"><path d="M${x-w/2+7} ${y-13}h${w-14}q7 0 7 7v8q0 7 -7 7h${-(w/2-13)}l-6 7l-6 -7h${-(w/2-13+2)}q-7 0 -7 -7v-8q0 -7 7 -7z" fill="#FFFEF8"/><text x="${x}" y="${y+2}" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="11" fill="#182523">${t}</text></g>`;
const LOOK={skin:'s3',hat:1,boots:'rubber',glove:'glove',belt:1,glasses:1,hair:'#2A1C14'};
const trees=[[-170,96],[-128,70],[-64,112],[72,84],[118,120],[164,74],[236,104],[290,86],[352,118]].map(([x,h],i)=>`<g transform="translate(${x} ${306+i%3})">${K.firArt(h,['#5F8A6B','#35594A'])}</g>`).join('');
const pebbles=times(60,()=>{const y=rr(388,425);return`<ellipse cx="${f(rr(XA,XB))}" cy="${f(y)}" rx="${f(rr(1,2.6))}" ry="${f(rr(.7,1.4))}" fill="${['#6F6A5B','#D9D0B8','#8D8673'][Math.floor(rnd()*3)]}" opacity=".8"/>`});
const tufts=times(16,()=>K.tuft(rr(XA,XB),rr(426,432),rr(.9,1.4),['#2C4A35','#3A5D3F'][Math.floor(rnd()*2)]));
const texture=times(130,()=>{const u=rnd(),p=along(rr(-150,420),u);return`<path d="M${f(p[0])} ${f(p[1])}l${f(3+u*2)} -7" stroke="${rnd()<.5?'#fff':'#727B76'}" stroke-opacity=".5" stroke-width="1"/>`});
const water=times(16,()=>{const u=rnd(),p=along(rr(-120,380),u),w=rr(22,54);return`<path d="M${f(p[0]-w/2)} ${f(p[1])}q${f(w/2)} -7 ${f(w)} 0q${f(-w/2)} 5 ${f(-w)} 0z" fill="#F4FBFB" opacity="${f(rr(.45,.8))}"/>`});
const scene=k=>`<defs><clipPath id="sg-slab${k}"><path d="${quad(XA,XB)}"/></clipPath><clipPath id="sg-br${k}"><path class="brc"/></clipPath><linearGradient id="sg-sky${k}" x1="0" y1="0" x2=".1" y2="1"><stop offset="0" stop-color="#6F9DA8"/><stop offset=".5" stop-color="#A9C7C5"/><stop offset=".82" stop-color="#F3E4C3"/><stop offset="1" stop-color="#F6DDB0"/></linearGradient></defs>
<rect x="-800" y="-300" width="1900" height="640" fill="url(#sg-sky${k})"/><g transform="translate(-150 0)">${K.cloud(90,176,.7)}${K.cloud(330,160,.8)}${K.peaks}</g><g transform="translate(-520 0)">${K.hills}${K.hills.replace('<g','<g transform="translate('+(K.hillP-1)+' 0)"')}</g>
<rect x="-800" y="244" width="1900" height="74" fill="url(#hs-mist)"/>${trees}<path d="M-800 304H1100V480H-800z" fill="url(#hs-gnd)"/>
<path d="${quad(XA,XB)}" fill="#A3ABA6"/><g clip-path="url(#sg-slab${k})"><g class="water"><path d="${quad(XA,XB)}" fill="#7FA9B4" opacity=".5"/>${water}</g><g clip-path="url(#sg-br${k})">${texture}</g></g>
<path d="M${XA+SD} ${SB}H${XB}" stroke="${PAL.wood[2]}" stroke-width="3"/><path d="M${XA} ${SF}H${XB}V${SF+12}H${XA}z" fill="url(#hs-form)"/><path d="M${XA} ${SF}H${XB}" stroke="#F0CD9A" stroke-width="2"/>${pebbles}
${k?'':`<path d="M-90 402l70 -4l12 6l-70 4z" fill="url(#hs-cast)"/><path d="M-94 352h36v48h-36z" fill="${G('wood')}"/><path d="M-94 352l7 -6h36l-7 6z" fill="#EBC793"/><path d="M-58 352l7 -6v48l-7 6z" fill="${PAL.wood[2]}"/><path d="M-94 368h36M-94 384h36" stroke="${PAL.wood[2]}" stroke-width="1.6"/><path d="M-84 351l5 -4h22l-5 4z" fill="#FFFEF6" stroke="#8A6236" stroke-width="1.4"/>`}
<path class="blade"/><path class="hub" fill="#3B4643"/><path class="rest" fill="none" stroke="#B4BFBD" stroke-width="4" stroke-linecap="round"/>
<path class="beam" fill="url(#sg-beam)"/>${figure('sg'+k,1,LOOK)}${k?'':figure('sgw',-1,LOOK)}
${k?`<g class="rings" fill="none" stroke="#BDEB73" stroke-width="2.4"><circle/><circle/></g><g class="shot" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="0"><path d="M40 322v-12h14M104 310h14v12M118 356v12h-14M54 368h-14v-12"/></g>`:''}${tufts}
${k?tag('t1',12,214,'Pinch: saved',88)+tag('t2',16,214,'“Floating started”',118)+tag('t3',12,214,'Photo: saved',88):tag('t1',12,214,'I’ll write it later',112)+tag('t2',-30,222,'When was that?',104)}
${k?'<rect class="flash" x="-800" y="-300" width="1900" height="800" fill="#fff" opacity="0"/>':''}`;

const row=(l,v,n)=>`<div class="sg-row"><span>${l}<small>${n}</small></span><b>${v}</b></div>`;
const EV=['Bleed water gone','Floating starts','Broom finish'];
root.querySelector('.sg-pair').innerHTML=[
 ['Today: written down afterwards','sg-paper',`<p>Pour record<small>Filled in after the work</small></p>`,[['11:30?','from memory'],['11:45?','from memory'],['12:10','just done']]],
 ['With smart glasses: saved as it happens','sg-lens',`<p>Time since water<small><b class="sg-since">2:09</b></small></p>`,[['11:24','by pinch'],['11:40','by voice'],['12:10','with a photo']]]
].map(([h,c,top,v],k)=>`<div class="sg-side"><p class="sg-h">${h}</p><div class="sg-view"><div class="sg-pic"><svg preserveAspectRatio="none">${k?'<defs><linearGradient id="sg-beam"><stop offset="0" stop-color="#BDEB73" stop-opacity=".75"/><stop offset="1" stop-color="#BDEB73" stop-opacity=".12"/></linearGradient></defs>':''}${scene(k)}</svg></div><div class="sg-card ${c}">${top}${EV.map((l,i)=>row(l,...v[i])).join('')}</div></div></div>`).join('');

const sides=[...root.querySelectorAll('.sg-side')].map((e,k)=>{const q=s=>e.querySelector(s);const o={k,svg:q('svg'),pic:q('.sg-pic'),card:q('.sg-card'),rows:[...e.querySelectorAll('.sg-row')]};
 for(const c of['water','brc','blade','hub','rest','beam','shot','flash','t1','t2','t3'])o[c]=q('.'+c);o.rings=[...e.querySelectorAll('.rings circle')];return o});
for(const id of['sg0','sg1','sgw']){const $=s=>root.querySelector('#hs-'+id+s);FIG[id].el={root:$(''),t:$('t'),hd:$('hd'),ab:$('ab'),af:$('af'),lb:$('lb'),lf:$('lf'),hbe:$('hb'),hfe:$('hf'),fbe:$('fb'),ffe:$('ff'),sh:$('sh'),tool:$('tool')}}
const handle='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/>';
FIG.sg0.el.tool.innerHTML=FIG.sg1.el.tool.innerHTML=handle;
/* the concept glasses: a heavier dark frame and a lit lens over the ordinary safety glasses */
FIG.sg1.el.hd.insertAdjacentHTML('beforeend','<path d="M11.6 -18L4 -18.6L-3 -16.8" fill="none" stroke="#101816" stroke-width="2.6" stroke-linecap="round"/><path d="M4.4 -18.4L11.4 -17.8Q11.4 -13 7.8 -12.8Q4.4 -13 4.4 -18.4z" fill="#BDEB73" stroke="#101816" stroke-width="1.4"/>');
const capE=root.querySelector('.sg-cap'),clockE=root.querySelector('.sg-clock'),sinceE=root.querySelector('.sg-since'),bar=root.querySelector('.sg-prog i'),btn=root.querySelector('.sg-btn');

/* ---------- one finisher at the tool ---------- */
function work(o,t){
 const id='sg'+o.k,wait=1-ease(clamp((t-FLOAT+.4)/.5)),stop=ease(clamp((t-DONE+.3)/.4)),go=(1-wait)*(1-stop);
 const b=-Math.cos((t-FLOAT)*2*Math.PI/1.9)*go-(1-go)*.8,brush=t>=BROOM;
 const bx=94+18*b,u=.44,p1=along(bx,u-.3),p2=along(bx,u+.3),c=along(bx+5,u),th=brush?7:2;
 o.blade.setAttribute('d',`M${f(p1[0]-7)} ${f(p1[1])}L${f(p2[0]-5)} ${f(p2[1])}L${f(p2[0]+6)} ${f(p2[1]-th)}L${f(p1[0]+8)} ${f(p1[1]-th-1)}z`);o.blade.setAttribute('fill',brush?'#8A6236':G('steel'));
 o.hub.setAttribute('d',`M${f(c[0]-7)} ${f(c[1]-1-(brush?5:0))}l12 -2l-2 -8l-8 1z`);
 const P=[c[0]-2,c[1]-6-(brush?5:0)];
 /* broom texture spreads behind the broom */
 const br=clamp((t-BROOM)/(DONE-BROOM));o.brc.setAttribute('d',br?quad(-170,mix(60,130,br)):'M0 0');
 const away=o.k===0&&t>=WALK;o.rest.style.display=away?'':'none';
 FIG[id].el.root.style.display=away?'none':'';
 if(away){o.rest.setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(P[0]-84)} 368`);return P}
 const h=[27+8*b,300-1.5*b],dx=h[0]-P[0],dy=h[1]-P[1],l=Math.hypot(dx,dy),at=q=>[P[0]+dx/l*q,P[1]+dy/l*q],e=at(l+44),g1=at(l-8),g2=at(l+20);
 for(const q of FIG[id].el.tool.children)q.setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(e[0])} ${f(e[1])}`);
 /* the pinch: the near hand leaves the tool for a moment */
 const up=o.k?span(t,GONE,GONE+1.7,.45):0,say=o.k?span(t,FLOAT,FLOAT+1.7,.4):0,look=o.k?span(t,DONE-.1,DONE+1.7,.4):0,hf=[mix(g1[0],36,up),mix(g1[1],272,up)];
 pose(id,{hip:[6*b+2,318+b*b*.8],lean:mix(3,9+5*b,go),head:mix(5,1,go)-8*Math.max(up,say)+4*look,hf,hb:up>.01?[mix(g2[0],g1[0],up*.6),mix(g2[1],g1[1],up*.6)]:g2,ff:[22,GY],fb:[-20,GY-2]});
 if(o.k){const p=clamp((t-GONE-.45)/1);o.rings.forEach((r,i)=>{const q=clamp(p*1.4-i*.4);r.setAttribute('cx',f(hf[0]+4));r.setAttribute('cy',f(hf[1]-3));r.setAttribute('r',f(4+16*q));r.setAttribute('opacity',q>0&&q<1?f(1-q):0)})}
 return P}
/* ---------- the walk to the clipboard, and writing ---------- */
function toPaper(t){const on=t>=WALK;FIG.sgw.el.root.style.display=on?'':'none';if(!on)return;
 const p=clamp((t-WALK)/1.4),a=ease(clamp(p*2)),b=ease(clamp(p*2-1)),w=ease(clamp((t-WALK-1.1)/.5)),x=mix(0,-34,ease(p)),busy=t>INK[0]&&t<INK[2]+.8,s=busy?Math.sin(t*19)*1.6:0;
 pose('sgw',{hip:[x+mix(0,4,w),317+2*w],lean:mix(-4,-30,w),head:mix(-2,-6,w),hf:[mix(x-16,-66+s,w),mix(326,344+s*.4,w)],hb:[mix(x+12,-54,w),mix(328,342,w)],
  ff:[mix(-10,-48,a),GY-6*Math.sin(Math.PI*clamp(p*2))],fb:[mix(14,-16,b),GY-2-6*Math.sin(Math.PI*clamp(p*2-1))]})}

/* ---------- a frame: everything follows from t ---------- */
let W=[],lastCap='',narrow=false;
function size(){const v=sides[0].pic;narrow=v.clientWidth<v.clientHeight;W=sides.map(o=>{const r=o.pic.getBoundingClientRect(),c=o.card.getBoundingClientRect();return{w:r.width,h:r.height,cx:c.left-r.left,cy:c.top-r.top,cb:c.bottom-r.top}})}
function render(t){
 const m=lin(CLOCK,t);clockE.textContent=hm(m);sinceE.textContent=hm(m-WATER);bar.style.transform=`scaleX(${(t/END).toFixed(4)})`;
 let c=CAPS[0][1];for(const[s,x]of CAPS)if(t>=s)c=x;if(c!==lastCap)capE.textContent=lastCap=c;
 sides.forEach(o=>{const s=W[o.k];if(!s||!s.w)return;
  const HV=narrow?232:250,V=HV*s.w/s.h,pan=o.k?0:key([[WALK,0],[WALK+1.4,narrow?-52:-8]],t),x0=-V*(narrow?.33:.27)+pan,y0=430-HV,U=HV/s.h;
  o.svg.setAttribute('viewBox',`${f(x0)} ${f(y0)} ${f(V)} ${HV}`);
  o.water.setAttribute('opacity',f(10*(1-ease(clamp((t-.4)/(GONE-.4)))))/10);
  /* the words over the head move left where the record card would cover them */
  if(!narrow)[['t1',12,o.k?44:56],['t2',o.k?16:-30,o.k?59:52],['t3',12,44]].forEach(([n,x,w])=>o[n]&&o[n].setAttribute('transform',`translate(${f(Math.min(0,s.cx*U+x0-6-x-w))} 0)`));else['t1','t2','t3'].forEach(n=>o[n]&&o[n].removeAttribute('transform'));
  work(o,t);
  if(o.k){const eye=[21,253],R=Math.min(s.cx,s.w)*U+x0,hit=Math.max(...SAVE.map(q=>span(t,q-.5,q+.9)));
   o.beam.setAttribute('d',`M${eye[0]} ${eye[1]}L${f(R)} ${f(s.cy*U+y0)}V${f(Math.min(s.cb,s.h)*U+y0)}z`);o.beam.setAttribute('opacity',f(10*(.28+.5*hit))/10);
   const sh=span(t,DONE-.1,DONE+1.5,.25);o.shot.setAttribute('opacity',sh);o.shot.setAttribute('transform',narrow?'translate(12 68) scale(.8)':'');o.flash.setAttribute('opacity',f(100*.55*span(t,DONE+.35,DONE+.65,.12))/100);
   o.t1.setAttribute('opacity',span(t,GONE+.5,GONE+2.6));o.t2.setAttribute('opacity',span(t,FLOAT+.1,FLOAT+2.3));o.t3.setAttribute('opacity',span(t,DONE+.5,DONE+2.6));
   o.rows.forEach((r,i)=>r.classList.toggle('on',t>=SAVE[i]))}
  else{toPaper(t);o.t1.setAttribute('opacity',span(t,GONE+.5,GONE+2.6));o.t2.setAttribute('opacity',span(t,WRITE-.5,WRITE+1.6));
   o.rows.forEach((r,i)=>r.classList.toggle('on',t>=INK[i]))}})}

/* ---------- play once, then offer a replay ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let clock=0,prev=0,raf=0,seen=false,held=false;
const frame=()=>render(reduce.matches?END:clock);
function tick(n){clock=Math.min(END,clock+Math.min(.1,(n-prev)/1000));prev=n;frame();if(clock<END)raf=requestAnimationFrame(tick);else run()}
function run(){cancelAnimationFrame(raf);raf=0;const over=clock>=END;
 if(seen&&!held&&!over&&!document.hidden&&!reduce.matches){prev=performance.now();raf=requestAnimationFrame(tick)}else frame();
 btn.hidden=reduce.matches;btn.querySelector('span').textContent=over?'Replay':held?'Play':'Pause';
 btn.querySelector('path').setAttribute('d',over?'M7 1.6A5.4 5.4 0 1 0 12.4 7H10.5A3.5 3.5 0 1 1 7 3.5V6L11.2 2.7L7 -.6z':held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{if(clock>=END){clock=0;held=false}else held=!held;run()});
document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
root.hidden=false;size();
new ResizeObserver(()=>{size();if(!raf)frame()}).observe(root);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.35}).observe(root);
run();
window.__obGlasses={seek(t){held=true;clock=t;run()},get t(){return clock}};
})();
