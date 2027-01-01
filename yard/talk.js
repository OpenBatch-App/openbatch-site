/* The interview page: a host and a mason either side of a microphone, beside a new slab. They take turns, and what they are talking about
   appears above them in pictures. Illustration only: no real people or interviews. */
import{K,G,FIG,figure,pose,TAU,GY,INK,LIME,f,mix,clamp,ease,times,at,own,defs,find,people,land,turf,clock}from'./kit.js';
const P='yt',W=720,ID=['ta','tb'],X=[236,484],D=[1,-1],MIC=[360,262],LOOP=16;
const O=[{skin:'s2',top:'navy',sleeve:'navy',pants:'khaki',hair:'#2A1C14'},{skin:'s4',top:'lime',pants:'denim',hat:1,beard:1,hair:'#15100E'}];
/* what is being said, each around 0 0: a question, a slab being finished, a cylinder on its way to the lab, an idea that changed */
const SAY=[
 `<path d="M-15 -10Q-15 -27 1 -27Q17 -27 17 -12Q17 -2 6 4Q1 7 1 14" fill="none" stroke="#2F665C" stroke-width="8" stroke-linecap="round"/><circle cx="1" cy="28" r="5.4" fill="#2F665C"/>`,
 `<path d="M-62 26L-38 -12H62L38 26z" fill="#CFD5CF"/><path d="M-62 26H38V33H-62z" fill="#A8703C"/><path d="M-44 16Q-14 -8 14 8T50 -6" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".85"/><g id="hs-tw"><path d="M-22 5H15L10 9H-22z" fill="#D5DCDA" stroke="#59645F" stroke-width="1.4"/><path d="M-5 5Q-7 -3 1 -3H7" fill="none" stroke="#59645F" stroke-width="3"/><path d="M-4 -4h16" stroke="#6C4A33" stroke-width="6" stroke-linecap="round"/></g>`,
 `<g transform="translate(-34 32) scale(1.9)">${K.cylinder()}</g><path d="M-6 2H26M16 -9L28 2L16 13" fill="none" stroke="#2F665C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 -22H62V30H38z" fill="#EEF3EA" stroke="${INK}" stroke-width="2.4"/><path d="M43 -10H57M43 0H57M43 10H52" stroke="#9DB0A7" stroke-width="3.4" stroke-linecap="round"/>`,
 `<path d="M-60 20L-30 -14L-6 8" fill="none" stroke="#9DB0A7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M-14 -2L2 16M2 -2L-14 16" stroke="#B4532A" stroke-width="6" stroke-linecap="round"/><path d="M14 20L34 -4L60 -24M44 -25L61 -25L60 -8" fill="none" stroke="#2F665C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`];
/* who speaks, from when to when, and the picture that goes with it */
const TURN=[[0,.3,3.6,0],[1,4,8,1],[1,8.4,11.6,2],[1,12,15.6,3]];
const bubble=i=>{const s=D[TURN[i][0]];return`<g id="hs-bb${i}"><path d="M-82 -104H82Q96 -104 96 -90V-16Q96 -2 82 -2H${s*14+14}L${s*16-6} 18L${s*4-14} -2H-82Q-96 -2 -96 -16V-90Q-96 -104 -82 -104z" fill="#FDFCF6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g transform="translate(0 -54)">${SAY[i]}</g></g>`};
const slab=`<path d="M-80 372L-44 346H764L800 372z" fill="#CDD3CC"/><path d="M-80 372H800V382H-80z" fill="${G('wood')}"/><path d="M-80 372H800" stroke="#F0CD9A" stroke-width="2"/>${times(4,i=>`<path d="M${70+i*200} 372L${98+i*200} 346" stroke="#A3ABA4" stroke-width="1.6"/>`)}`;
const mic=`<ellipse cx="360" cy="${GY+1}" rx="42" ry="5" fill="#22322E" opacity=".18"/><path d="M360 ${GY-26}L332 ${GY}M360 ${GY-26}L388 ${GY}M360 ${GY-26}V${GY}" stroke="#33443F" stroke-width="5" stroke-linecap="round"/><path d="M360 ${GY-24}V286" stroke="#51625C" stroke-width="5"/><path d="M352 280h16v10h-16z" fill="#33443F"/><rect x="348" y="244" width="24" height="38" rx="12" fill="#22322E"/><path d="M350 254H370M350 261H370M350 268H370" stroke="#8FA097" stroke-width="1.6"/><path d="M348 273h24" stroke="${LIME}" stroke-width="3"/>`;
const waves=`<g id="hs-wv" fill="none" stroke="${LIME}" stroke-width="4" stroke-linecap="round">${[0,1].map(i=>`<path id="hs-wl${i}" d="M${338-i*11} ${252-i*6}Q${331-i*13} 263 ${338-i*11} ${274+i*6}"/><path id="hs-wr${i}" d="M${382+i*11} ${252-i*6}Q${389+i*13} 263 ${382+i*11} ${274+i*6}"/>`).join('')}</g>`;

export function start(root){
 const view=root.querySelector('.yd-talk'),svg=view.querySelector('svg');
 svg.innerHTML=`<defs>${defs(P)}</defs>`+own(P,land(W,37,[[36,128],[112,92],[612,98],[690,132]])+slab+turf(-60,780,424,1,5)+ID.map((id,i)=>figure(id,D[i],O[i])).join('')+mic+waves+TURN.map((_,i)=>bubble(i)).join(''));
 const el=find(svg,P);people(el,ID);let T=2,shape=1.6;
 const live=i=>{const[,a,b]=TURN[i];return ease(clamp((T-a)/.45))*ease(clamp((b-T)/.35))};
 function draw(){const w=(s,o=0)=>Math.sin(TAU*T/s+o),on=[0,0];TURN.forEach((t,i)=>{const v=live(i);on[t[0]]=Math.max(on[t[0]],v);at(el['bb'+i],X[t[0]]+(t[0]?24:-24),198+1.5*w(3.2,i),Math.max(.001,v));el['bb'+i].style.display=v>.01?'':'none'});
  ID.forEach((id,i)=>{const d=D[i],x=X[i],v=on[i];/* the near hand opens as they talk, the far one rests */
   pose(id,{hip:[x,311+.5*w(4,i)],lean:d*(1.5+2*v),head:1.1*w(4,i+1)-d*1.5*(1-v)+1.4*v*w(1,i),hf:[x+d*mix(15,37,v),mix(333,292,v)+3*v*w(2,i)],hb:[x+d*5,334],ff:[x+12*d,GY],fb:[x-11*d,GY-2]})});
  const s=Math.max(on[0],on[1]);for(let i=0;i<2;i++)for(const k of['wl','wr'])el[k+i].setAttribute('opacity',f(100*s*clamp(.55+.45*w(1,-i*1.3)))/100);
  at(el.tw,16*w(4),8-5*w(4));
  const H=Math.max(360,W/shape),vw=H*shape;svg.setAttribute('viewBox',`${f(360-vw/2)} ${f(430-H)} ${f(vw)} ${f(H)}`)}
 const c=clock(view,d=>{T=(T+d)%LOOP},draw);
 new ResizeObserver(()=>{const a=view.clientWidth,b=view.clientHeight;if(a&&b){shape=a/b;draw()}}).observe(view);
 window.__obTalk={set:t=>{c.hold(true);T=t;draw()}}}
