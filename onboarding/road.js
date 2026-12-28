/* OpenOnboarding, the course page: a road in twelve panels, one for each lesson. A panel is gravel and steel until its lesson is done, then it is
   poured and finished. Nothing here has to be clicked; the lessons are listed under it. */
(()=>{
const C=window.__obCourse,view=document.getElementById('ooRoad'),O=window.__ooCourse;if(!C||!view||!O)return;
const {K,PAL,G,INK,LIME,f,clamp,mix,ease,times,rr,rnd,at,words,fir,back,turf,truck,fine:F}=C;C.reseed(37);
const ids=[...document.querySelectorAll('.oo-les')].map(a=>a.dataset.id),P=140,W=12*P+460,X=i=>250+i*P,Y=352,D=62,SH=44;
const isDone=i=>!!O.S.done[ids[i]];let now=ids.findIndex((_,i)=>!isDone(i));if(now<0)now=ids.length;
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="ok-'),own=s=>s.replace(/url\(#hs-/g,'url(#ok-');
const q=i=>`M${X(i)} ${Y}h${P}l${SH} ${-D}h${-P}z`;
const panel=i=>`<path d="${q(i)}" fill="#8A7C60"/>${times(60,()=>{const v=rnd(),u=rnd();return`<ellipse cx="${f(X(i)+u*(P-6)+v*SH+3)}" cy="${f(Y-v*D)}" rx="${f(rr(1.6,4))}" ry="${f(rr(1,2.4))}" fill="${['#6E624A','#B3A585','#CDBF9D'][Math.floor(rnd()*3)]}"/>`})}<g stroke="#8A5A3B" stroke-width="2.6">${times(4,k=>`<path d="M${f(X(i)+18+k*34)} ${Y-3}l${SH} ${-D+6}"/>`)}${times(3,k=>`<path d="M${f(X(i)+(k+.6)*SH/3)} ${f(Y-(k+.6)*D/3)}h${P}"/>`)}</g><clipPath id="oo-cp${i}"><path d="${q(i)}"/></clipPath><g clip-path="url(#oo-cp${i})"><g id="oo-pn${i}"><path d="M${X(i)-60} ${Y+2}h${P+60}l${SH} ${-D-4}h${-P-60}z" fill="#B7BEB8"/>${times(9,k=>`<path d="M${X(i)-60} ${f(Y-4-k*7)}h${P+120}" stroke="#A5ADA7" stroke-width="1.4"/>`)}</g></g><path d="M${X(i)+P} ${Y}l${SH} ${-D}" stroke="#7F8883" stroke-width="2.4"/>${words(X(i)+P/2,Y+36,17,i+1,INK)}`;
const svg=`<svg aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax slice"><defs>${kit}</defs>${own(`${back(W,268,420)}${[60,330,620,1010,1300,1610,1880].map((x,i)=>fir(x,rr(280,288),rr(86,150),i)).join('')}<path d="M-400 ${Y-D-26}H${W+400}V${Y-D-4}H-400z" fill="#9A8E72" opacity=".55"/><g id="oo-tr">${at(0,Y-D-6,1.02,truck('r'))}</g>
<path d="M${X(0)+SH-30} ${Y-D}H${X(12)+SH}" stroke="${PAL.wood[2]}" stroke-width="6"/>${times(12,panel)}<path d="M${X(12)} ${Y}l${SH} ${-D}v12l${-SH} ${D}z" fill="${PAL.wood[2]}"/><path d="M${X(0)-3} ${Y}H${X(12)}V${Y+15}H${X(0)-3}z" fill="${G('wood')}"/><path d="M${X(0)-3} ${Y}H${X(12)}" stroke="#F0CD9A" stroke-width="2.4"/>${times(12,i=>`<circle cx="${X(i)+P/2}" cy="${Y+30}" r="15" fill="${isDone(i)?LIME:'#fff'}" stroke="${INK}" stroke-width="2"/>${words(X(i)+P/2,Y+35.5,15,i+1,INK)}`)}
${F.worker('w1',0,0,.86,{skin:'b',hair:'#6B4526',beard:1,hat:'white',shirt:'navy',pants:'denim',boots:'rubber',grip:'grip'})}${F.worker('w2',0,0,.86,{skin:'d',hair:'#17110E',cut:'tie',hat:'white',shirt:'teal',pants:'denim',glove:0})}<g id="oo-fl"></g><path id="oo-jt" fill="#A9B1AC"/>${turf(-200,W+200,412,1)}`)}</svg>`;
view.insertAdjacentHTML('afterbegin',svg);const pic=view.querySelector('svg'),$=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)'),last=Math.min(now,12);
/* the newest finished panel is poured while you watch, once */
const newest=ids.reduce((m,_,i)=>isDone(i)&&!(O.S.poured||[]).includes(ids[i])?i:m,-1);O.S.poured=ids.filter((_,i)=>isDone(i));O.save();
for(let i=0;i<12;i++)$('oo-pn'+i).setAttribute('transform',isDone(i)&&i!==newest?'':`translate(${-P-SH-80} 0)`);
const wx=newest>=0?X(newest)+P-6:X(Math.min(last,11))-2;
$('wk-w1').parentNode.setAttribute('transform',`translate(${wx-34} ${Y+4})`);$('wk-w2').parentNode.setAttribute('transform',`translate(${wx-104} ${Y+8})`);
const size=()=>{const w=view.clientWidth,h=view.clientHeight,vh=420,vw=vh*w/h,x=clamp(wx-vw*.42,0,Math.max(0,W-vw));pic.setAttribute('viewBox',`${f(W<vw?(W-vw)/2:x)} 0 ${f(vw)} ${vh}`)};new ResizeObserver(size).observe(view);size();
const frame=t=>{const p=newest<0?1:clamp((t-.7)/3),s=Math.sin(t*1.7);if(newest>=0)$('oo-pn'+newest).setAttribute('transform',`translate(${f(-(P+SH+80)*(1-ease(p)))} 0)`);
 $('oo-tr').setAttribute('transform',`translate(${f(wx+190)} 0)`);pic.querySelector('.oo-drum').setAttribute('transform',`translate(${f(t*15%24)} 0)`);const g=9*s,k=wx-34;
 F.pose('w1',{hip:[-6,-80],lean:24+g*.3,head:2,hf:[38+g,-73],rf:46,hb:[22+g,-91],rb:46,ff:[14,0],fb:[-20,0]});F.pose('w2',{hf:[14,-81],hb:[-6,-79],head:5+3*Math.sin(t*.8),lean:3});
 $('oo-fl').innerHTML=`<path d="M${f(k+10+g*.86)} ${Y-84}L${f(k+73+g*.86)} ${Y-14}" stroke="#6C7976" stroke-width="4" stroke-linecap="round"/><path d="M${f(k+57+g*.86)} ${Y-10}h34l6 -8h-34z" fill="#D5DCDA" stroke="#6C7976"/>`};
let raf=0,seen=false,paused=false,t0=0,clock=0;const btn=view.querySelector('.pausebtn'),step=n=>{clock+=Math.min(.05,(n-t0)/1000);t0=n;frame(clock);raf=requestAnimationFrame(step)},run=()=>{const on=seen&&!paused&&!calm.matches&&!document.hidden;if(on&&!raf){t0=performance.now();raf=requestAnimationFrame(step)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}};
const draw=()=>{btn.innerHTML=`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="${paused?'M3 1.5v11l9-5.5z':'M2.5 1.5h3v11h-3zM8.5 1.5h3v11h-3z'}"/></svg><span>${paused?'Play motion':'Pause motion'}</span>`};draw();btn.hidden=calm.matches;btn.onclick=()=>{paused=!paused;draw();run()};
frame(calm.matches?9:0);new IntersectionObserver(e=>{seen=e[0].isIntersecting;run()}).observe(view);document.addEventListener('visibilitychange',run);
})();
