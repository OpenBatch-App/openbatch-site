/* OpenVote, "What happens to your answer": one answer, the lime speech bubble, travels through the four steps.
   The four pictures are windows on one drawing (320 units each), so the bubble leaves one and enters the next.
   Anime.js 5 (MIT, https://github.com/juliangarnier/anime) holds the timing: one timeline moves the numbers in S and paint() draws them.
   Side by side, the pictures share one clock. Stacked on a phone, each plays its own part (PART) while it is on screen.
   The three notes under the steps have small pictures of their own. Reduced motion shows STILL. One button pauses everything.
   Illustration only: the marks and bars carry no numbers, and the lime bar is not the longest on purpose. */
import{G,INK,LIME,f,mix,clamp,ease,span,times,words,own,defs,land,turf,reduce,clock,anime,TAU}from'./kit.js';
const P='an',W=320,END=16.4,PART=[[0,4.8],[2.2,7.4],[5.6,10.8],[9.2,END-.6]],STILL=[3,5.6,9.2,14],LIT=[0,4.4,7.1,10.5];
const rr=(x,y,w,h,r,c,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${o}/>`;
const line=(d,c,w,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
/* a speech bubble around 0 0, 46 wide */
const BUB='M-17 -16H17Q23 -16 23 -10V6Q23 12 17 12H-3L-12 21V12H-17Q-23 12 -23 6V-10Q-23 -16 -17 -16z';
const bubble=(c,inner,e=INK)=>`<path d="${BUB}" fill="${c}" stroke="${e}" stroke-width="2.2" stroke-linejoin="round"/>${inner}`;
const said=(c,a=22,b=14)=>rr(-14,-8,a+4,4,2,c)+rr(-14,1,b,4,2,c),tickMark=line('M-9 -2l6 6l12 -13',INK,4);
const mine=k=>`<g data-k="${k}">${bubble(LIME,`<g data-k="${k}T">${tickMark}</g><g data-k="${k}Q" opacity="0">${words(0,6.5,24,'?',INK,1)}</g>`)}</g>`;

/* ---------- the drawing ---------- */
const slab=(a,b)=>`<path d="M${a} 386H${b}L${b+12} 364H${a+12}z" fill="#D3D9D2"/><path d="M${a} 386H${b}V400H${a}z" fill="#A9B2AC"/><path d="M${b} 386L${b+12} 364V378L${b} 400z" fill="#8B9690"/><path d="M${a} 386H${b}" stroke="#EDF1EA" stroke-width="1.6"/>`;
const joints=xs=>xs.map(x=>`<path d="M${x} 400V386L${x+12} 364" fill="none" stroke="#8B9690" stroke-width="1.6"/>`).join('');
const GAP=[1086,1196],shade=(x,w)=>`<ellipse cx="${x}" cy="377" rx="${w}" ry="5" fill="#1C2A24" opacity=".2"/>`;
const world=()=>`${land(4*W,7,[[30,92],[300,120],[338,84],[486,112],[655,128],[940,96],[985,122],[1228,132],[1264,96]],100)}${turf(-20,1300,362,.7,5)}
<path d="M${GAP[0]-4} 400H${GAP[1]+4}L${GAP[1]+16} 372H${GAP[0]+8}z" fill="#8F7F61"/>${times(34,i=>`<circle cx="${GAP[0]+8+i*37%104}" cy="${378+i*13%19}" r="${1.5+i%3*.6}" fill="${i%2?'#B7A987':'#746749'}"/>`)}
${slab(-20,GAP[0])}${slab(GAP[1],1320)}${joints([106,213,426,533,746,853,1300])}`;
const ROW=i=>262+i*20,ART=[
()=>`${shade(162,96)}${line('M92 340V376M230 340V376','#6B4A2E',7)}${rr(56,200,210,142,9,INK)}${rr(63,207,196,128,5,'#FBFBF6')}
 <circle cx="84" cy="230" r="12" fill="${INK}"/>${words(84,236.4,18,'?',LIME,1)}<g data-k="ask">${rr(104,221,134,7,3.5,'#33504A')}${rr(104,233,86,7,3.5,'#33504A')}</g>
 ${times(4,i=>`<g data-k="row${i}"><rect data-k="hot${i}" x="72" y="${ROW(i)-9}" width="178" height="18" rx="5" fill="${LIME}" opacity="0"/><circle cx="84" cy="${ROW(i)}" r="5.6" fill="#fff" stroke="${INK}" stroke-width="2"/>${rr(100,ROW(i)-3.5,[92,118,80,104][i],7,3.5,'#8FA39B')}</g>`)}<circle data-k="dot" cx="84" r="3.2" fill="${INK}"/>${mine('b')}`,
()=>`${shade(410,66)}${line('M366 330L356 377M454 330L464 377M410 330V370','#6B4A2E',6)}${rr(346,206,128,128,6,G('wood'))}${rr(354,214,112,112,3,'#1C4038')}${rr(362,334,96,6,2,'#8A5A2E')}
 ${times(5,i=>line(i<4?`M${377+i*20} 243q2 26 -1 54`:'M366 288Q410 268 452 250',i<4?'#F1F3EE':LIME,5,`data-k="m${i}" pathLength="1"`))}
 ${shade(562,62)}<path d="M512 322H612L604 312H520z" fill="#5B3D25"/>${times(4,i=>`<g data-k="c${i}">${bubble(['#fff','#F2A65E','#fff','#DDEBE4'][i],said(['#8FA39B','#7A3A10','#8FA39B','#5F7A71'][i],[22,20,16,22][i],[14,18,20,10][i]))}</g>`)}${mine('b')}
 ${times(3,i=>rr(508,320+i*19,108,17,2,G('wood')))}${rr(508,320,9,55,2,'#8A5A2E')}${rr(607,320,9,55,2,'#8A5A2E')}`,
()=>`${shade(800,112)}${line('M694 206V376M906 206V376','#6B4A2E',8)}<clipPath id="hs-sheet"><rect data-k="cut" x="700" y="204" width="200" height="0"/></clipPath>
 <g clip-path="url(#hs-sheet)">${rr(706,190,188,168,3,'#FBFBF6')}${rr(722,220,128,8,4,'#33504A')}${rr(722,233,84,6,3,'#8FA39B')}
 ${times(4,i=>rr(722,250+i*17,156,10,3,'#E3E8E1')+rr(722,250+i*17,0,10,3,i===2?LIME:'#5F8A7D',`data-k="bar${i}"${i===2?` stroke="${INK}" stroke-width="1.6"`:''}`))}
 ${times(2,i=>`<g data-k="say${i}"><g transform="translate(${744+i*82} 335) scale(.74)">${bubble(i?'#F2A65E':'#fff',said(i?'#7A3A10':'#8FA39B',20,14))}</g>${rr(766+i*82,326,30,4.500,2,'#8FA39B')}${rr(766+i*82,335,20,4.500,2,'#C2CCC4')}</g>`)}</g>
 <g data-k="roll">${rr(702,-6,196,13,6.5,'#E3E8E1','stroke="#9AA79F" stroke-width="1.4"')}</g>${rr(684,198,232,13,5,G('wood'))}${mine('b')}`,
()=>`<g data-k="miss"><path data-k="ghost" d="M${GAP[0]+3} 384H${GAP[1]-3}L${GAP[1]+9} 362H${GAP[0]+15}z" fill="${LIME}" opacity="0"/>${line(`M${GAP[0]+3} 384H${GAP[1]-3}l12 -22`,INK,1.4,'opacity=".55"')}${[INK,LIME].map((c,i)=>line(`M${GAP[0]+3} 398V384L${GAP[0]+15} 362H${GAP[1]+9}V376L${GAP[1]-3} 398z`,c,i?3.4:7,'data-k="dash" stroke-dasharray="10 8"')).join('')}</g>
 ${line('M0 0','#6B4A2E',8,'data-k="stake"')}<g data-k="arrow">${['#123B32',LIME].map((c,i)=>`<path data-k="arc" d="M1094 256Q1142 260 1145 328" pathLength="1" fill="none" stroke="${c}" stroke-width="${i?4:8.5}" stroke-linecap="round"/><path data-k="tip" d="M1134 322L1145.500 337L1156 321" fill="none" stroke="${c}" stroke-width="${i?4:8.5}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>${mine('b')}`];

/* ---------- the timing: seconds on the shared clock ---------- */
const S={x:186,y:ROW(2),s:0,r:0,up:0,q:0,ask:0,row0:0,row1:0,row2:0,row3:0,hot:0,pick:0,c0:0,c1:0,c2:0,c3:0,m0:0,m1:0,m2:0,m3:0,m4:0,sheet:0,bar0:0,bar1:0,bar2:0,bar3:0,say0:0,say1:0,stake:0,arc:0,miss:0};
const LAND=[[534,308],[588,311],[560,302],[536,291]],SHARE=[.52,.78,.34,.62];
function score(lib){const tl=lib.createTimeline({autoplay:false,defaults:{ease:'inOut(2)'}}),go=(to,at,d,e)=>tl.add(S,{...to,duration:d*1e3,...(e&&{ease:e})},at*1e3),back='outBack(1.6)';
 const fly=(x,y,at,d,up)=>{go({x,ease:'inOut(1.6)'},at,d);go({y},at,d);go({up:[0,up,0]},at,d);go({r:[0,-9,6,0]},at,d)};
 go({ask:1},.1,.6);[0,1,2,3].forEach(i=>go({['row'+i]:1},.5+i*.16,.4,'out(3)'));
 go({hot:1},1.3,.2);go({hot:3,ease:'linear'},1.500,.9);go({hot:2},2.4,.3);go({pick:1},2.6,.25,back);
 go({s:1,y:ROW(2)-14},2.75,.45,back);fly(562,277,3.35,1.4,56);
 [2.5,3,3.5,4].forEach((t,i)=>{go({['c'+i]:1},t,.55,'outBounce');go({['m'+i]:1},t+.35,.25)});go({m4:1},4.8,.35);
 fly(812,289,6.05,1.4,50);go({s:.62},6.7,.75);
 go({sheet:1},5.8,.95,'outBack(1.1)');[0,1,3].forEach((i,k)=>go({['bar'+i]:1},7+k*.14,.8,'out(3)'));go({bar2:1},7.45,.7,'out(3)');[0,1].forEach(i=>go({['say'+i]:1},8+i*.3,.45,back));
 fly(1040,258,9.500,1.4,34);go({s:1.75},10.2,.8,back);go({q:1},10.75,.35);go({stake:1},10.6,.45,'out(3)');
 go({arc:1},11.3,.6);go({miss:1},11.8,.6,'out(3)');tl.add({z:0},{z:1,duration:1},END*1e3-1);return tl}

/* ---------- paint one picture from S. t is only for movement that never stops ---------- */
const see=(e,o)=>e.setAttribute('opacity',clamp(o).toFixed(2)),draw=(e,p)=>{e.setAttribute('stroke-dasharray',`${p.toFixed(3)} 1.2`);e.style.display=p>.01?'':'none'},put=(e,x,y,s=1,r=0)=>{e.style.display=s>.02?'':'none';e.setAttribute('transform',`translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${Math.max(.01,s).toFixed(3)})`)};
const paint=[
 $=>{see($.ask[0],S.ask);for(let i=0;i<4;i++){const e=$['row'+i][0];see(e,S['row'+i]);e.setAttribute('transform',`translate(${f(-14*(1-S['row'+i]))} 0)`);see($['hot'+i][0],(S.hot>0?Math.max(0,1-Math.abs(S.hot-i)):0)*(i===2&&S.pick?1:.45))}
  $.dot[0].setAttribute('cy',ROW(2));$.dot[0].setAttribute('r',f(3.2*S.pick))},
 $=>{for(let i=0;i<4;i++){const c=S['c'+i],[x,y]=LAND[i];put($['c'+i][0],x,mix(150,y,c),c>0?.92:0,[-7,8,-3,5][i]);draw($['m'+i][0],S['m'+i])}draw($.m4[0],S.m4)},
 $=>{const h=Math.max(0,S.sheet*150);$.cut[0].setAttribute('height',f(h));put($.roll[0],0,206+h,1);for(let i=0;i<4;i++)$['bar'+i][0].setAttribute('width',f(156*SHARE[i]*S['bar'+i]));for(let i=0;i<2;i++)see($['say'+i][0],S['say'+i])},
 ($,t)=>{$.stake[0].setAttribute('d',`M1040 376V${f(mix(376,280,S.stake))}`);see($.stake[0],S.stake*8);$.arc.forEach(e=>draw(e,S.arc));$.tip.forEach(e=>see(e,(S.arc-.85)*7));
  const beat=.5+.5*Math.sin(TAU*t/2.4);put($.arrow[0],0,S.miss*-4*beat,1);see($.miss[0],S.miss);put($.miss[0],0,-26*(1-S.miss),1);see($.ghost[0],S.miss*(.22+.3*beat));$.dash.forEach(e=>e.setAttribute('stroke-dashoffset',f(-t*9%18)))}];
const answer=($,t)=>{const bob=S.s>.5&&S.q<.5?Math.sin(TAU*t/2.2)*1.2:0;put($.b[0],S.x,S.y-S.up+bob,S.s,S.r);see($.bT[0],1-S.q*1.6);see($.bQ[0],S.q*1.6-.6)};

/* ---------- the notes: three small pictures, 132 by 96, each on a loop of its own ---------- */
const who=(x,y,k)=>`<g transform="translate(${x} ${y})" ${k}><circle cy="-6" r="4.600"/><path d="M-8.500 8Q-8.500 0 0 0T8.500 8z"/></g>`,ON=[0,1,5,6,10];
const NOTES={
 means:{len:7,still:4,art:()=>`${times(15,i=>who(18+i%5*25+(i%5>1)*3,20+Math.floor(i/5)*28,`data-k="w${i}" class="an-off"`))}<path data-k="ring" class="an-ln" pathLength="1" d="M14 5H47Q56 5 56 14V53Q56 61 48 61H38Q30 61 30 69V82Q30 90 22 90H14Q5 90 5 81V14Q5 5 14 5z"/>`,
  frame($,t){const out=1-span(t,6.2,6.8);ON.forEach((i,k)=>$['w'+i][0].classList.toggle('an-on',t>.4+k*.28&&t<6.4));draw($.ring[0],ease(span(t,1.9,3)));see($.ring[0],out)}},
 write:{len:8,still:2.3,art:()=>`<clipPath id="an-env"><path d="M0 -20H132V90H0z"/></clipPath><path class="an-back" d="M22 46H110V88H22z"/><path class="an-back" data-k="open"/><g clip-path="url(#an-env)"><g data-k="page"><rect class="an-page" x="32" y="6" width="68" height="70" rx="3"/>${times(4,i=>`<path data-k="ln" pathLength="1" d="M42 ${19+i*11}q6 -5 11 0t11 0${i<3?'t11 0':''}${i%2?'':'t9 0'}" class="an-ln"/>`)}</g></g><path class="an-env" d="M22 46L66 72L110 46V86Q110 90 106 90H26Q22 90 22 86z"/><path class="an-env" data-k="shut"/><circle data-k="seal" cx="66" cy="68" r="7.500" fill="${LIME}" stroke="${INK}" stroke-width="2"/>`,
  frame($,t){const inn=ease(span(t,3,3.9)),flap=ease(span(t,3.9,4.5)),out=1-ease(span(t,7.2,7.8)),y=46+44*Math.sin((flap-.5)*Math.PI)*.52;$.ln.forEach((e,i)=>draw(e,span(t,.3+i*.6,.9+i*.6)));put($.page[0],0,mix(0,44,inn));see($.page[0],inn>.98?0:1);
   const d=`M22 46L66 ${f(y)}L110 46z`;$.open[0].setAttribute('d',d);$.shut[0].setAttribute('d',d);$.open[0].style.display=flap<.5?'':'none';$.shut[0].style.display=flap<.5?'none':'';
   const s=span(t,4.5,4.8);put($.seal[0],66*(1-s*out),68*(1-s*out),s*out);$.root.setAttribute('opacity',(.001+(t>7?out:ease(span(t,0,.3)))).toFixed(2))}},
 total:{len:7.500,still:5,art:()=>`${times(3,i=>`<g data-k="tag${i}"><rect class="an-page" x="16" y="${6+i*29}" width="100" height="24" rx="5"/>${who(32,18+i*29,'class="an-on"')}<rect class="an-nm" x="50" y="${15+i*29}" width="${[52,40,46][i]}" height="6" rx="3"/></g>`)}<g data-k="sum"><rect class="an-page" x="8" y="24" width="116" height="48" rx="7"/><text x="66" y="44" text-anchor="middle" class="an-tx">Total</text><rect class="an-nm" x="20" y="53" width="92" height="9" rx="4.500" opacity=".3"/><rect data-k="fill" x="20" y="53" height="9" rx="4.500" fill="${LIME}" stroke="${INK}" stroke-width="1.6"/></g>`,
  frame($,t){const g=ease(span(t,1.8,2.7)),out=ease(span(t,6.500,7.1));for(let i=0;i<3;i++){const a=ease(span(t,.1+i*.25,.6+i*.25)),e=$['tag'+i][0];see(e,a*(1-span(t,2.4,2.7)));e.setAttribute('transform',`translate(${f(-20*(1-a))} ${f((1-i)*29*g)})`)}see($.sum[0],span(t,2.4,2.8)*(1-out));$.fill[0].setAttribute('width',f(Math.max(3.2,92*.7*ease(span(t,2.9,3.8)))))}}};

export async function start(box){const lib=await anime;if(!lib)throw 0;
 const steps=[...box.querySelectorAll('.an-steps>li')],pics=steps.map(s=>s.querySelector('svg:last-of-type')),lands=steps.map(s=>s.querySelector('svg')),keys=svg=>{const $={root:svg};svg.querySelectorAll('[data-k]').forEach(e=>($[e.dataset.k]??=[]).push(e));return $};
 /* the first picture owns the landscape and the gradients; the others borrow them. The landscape lies in a drawing of its own under the moving one, so it is painted once */
 const $=pics.map((s,i)=>{for(const e of[s,lands[i]])e.setAttribute('viewBox',`${i*W} 186 ${W} 230`);lands[i].innerHTML=own(P,(i?'':`<defs>${defs(P)}<g id="hs-world">${world()}</g></defs>`)+'<use href="#hs-world"/>');s.innerHTML=own(P,ART[i]());return keys(s)});
 const notes=[...box.querySelectorAll('[data-note]')].map(s=>{const n=NOTES[s.dataset.note];s.innerHTML=n.art();return{n,$:keys(s),t:0,in:true}});
 const tl=score(lib),row=matchMedia('(min-width:1101px)'),own4=[0,1,2,3].map(i=>({t:PART[i][0],in:false}));let T=0,life=0;
 const io=new IntersectionObserver(es=>es.forEach(e=>{own4[pics.indexOf(e.target)].in=e.isIntersecting}),{threshold:.45});pics.forEach(p=>io.observe(p));
 const heads=steps.map(s=>lib.splitText(s.querySelector('h3 span'),{words:true,chars:true}).chars),lit=[0,0,0,0];
 /* the heading takes a small wave, and its lime underline draws, as the answer arrives */
 const light=(i,on)=>{if(on===!!lit[i])return;lit[i]=on;steps[i].classList.toggle('on',on);if(on&&!reduce.matches)lib.animate(heads[i],{y:[0,-5,0],duration:520,delay:lib.stagger(22),ease:'inOut(2)'})};
 const FADE=.45,time=i=>reduce.matches?STILL[i]:row.matches?T:own4[i].t,last=i=>row.matches?END:PART[i][1]+2.4;
 function drawAll(){for(let i=0;i<4;i++){const t=time(i),a=row.matches?0:PART[i][0],far=!row.matches&&!own4[i].in&&!reduce.matches;light(i,reduce.matches||t>=(row.matches?LIT[i]:a+.3));if(far&&own4[i].done)continue;own4[i].done=1;
   tl.seek(t*1e3);paint[i]($[i],life);answer($[i],life);pics[i].style.opacity=reduce.matches?1:1-span(t,last(i)-FADE,last(i))}
  notes.forEach(o=>o.n.frame(o.$,reduce.matches?o.n.still:o.t))}
 row.addEventListener('change',()=>{own4.forEach(o=>o.done=0);drawAll()});
 clock(box,dt=>{life+=dt;T+=dt;if(T>END)T=0;own4.forEach((o,i)=>{if(!row.matches&&o.in){o.t+=dt;if(o.t>last(i))o.t=PART[i][0]}});notes.forEach(o=>o.t=(o.t+dt)%o.n.len)},drawAll);
 box.classList.add('js')}
