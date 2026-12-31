/* The six pictures under "What is OpenBatch?" on the home page, in motion. tools/who-art.mjs draws them and cuts them into layers.
   Anime.js 5 (MIT, https://github.com/juliangarnier/anime) holds the timing. Each picture plays once, in under five seconds, when it comes
   on screen, and ends on the still picture; pointing at a card or tabbing to it plays its picture again. Nothing loops, so there is no
   pause button. With reduced motion, no script or a layer that won't load, the still picture stays. Illustration only: no numbers or results. */
import{f,mix,clamp,ease,span,times,LIME,reduce,anime}from'./kit.js';
const DIR=new URL('../who-art/',import.meta.url).href,ALL=[0,0,600,400];
const img=(n,[x,y,w,h]=ALL,o='')=>`<image href="${DIR}${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${o}/>`;
const put=(e,x,y,s=1,r=0)=>e.setAttribute('transform',`translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${(+s).toFixed(3)})`),see=(e,o)=>e.setAttribute('opacity',(+o).toFixed(2));
/* where something is at time t: a list of [time, x, y, ...], eased from one to the next */
const along=(k,t)=>{let i=k.findIndex(p=>p[0]>t);if(i<0)return k[k.length-1].slice(1);if(!i)return k[0].slice(1);const a=k[i-1],b=k[i],p=ease((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],p))};

/* every picture: its art, how long it takes, and frame(find, seconds). The last frame matches the still picture */
const PICS={
 makers:{len:4.4,art:()=>`${img('makers-base')}<g data-k="heap">${img('makers-heap',[-70,-60,140,120])}</g><g data-k="fall">${times(9,i=>`<circle cx="${[-16,9,-3,20,-24,4,14,-10,26][i]}" cy="${[-9,4,14,-14,8,-18,17,-2,-3][i]}" r="${2+i%3*.6}" fill="${i%2?'#E6EDC9':'#A6B682'}"/>`)}</g><g data-k="scoop">${img('makers-scoop',[-300,-80,460,640])}<g data-k="full">${img('makers-full',[-280,-60,150,110])}</g></g>`,
  frame($,t){const[x,y,r]=along([[0,420,352,14],[.9,306,214,6],[1.3,318,206,14],[2.2,546,166,14],[2.6,546,166,-6],[3.2,546,168,-8],[4.4,486,278,14]],t);put($.scoop,x,y,.62,r);
   const load=ease(span(t,.7,1.2)),out=span(t,2.35,3.15),k=load*(1-ease(out));see($.full,Math.min(1,k*2));$.full.setAttribute('transform',`translate(${f(-200*(1-k))} 0) scale(${Math.max(.01,k).toFixed(3)})`);
   const h=ease(span(t,2.45,3.4));put($.heap,432,142,Math.max(.01,.35+.65*h));see($.heap,Math.min(1,h*4));put($.fall,428,140,.7+out*1.1);see($.fall,Math.sin(Math.PI*out))}},
 owners:{len:4.6,LANE:'M78 298C150 306 176 262 214 222S300 168 362 184',art(){const L=this.LANE,line=(c,w,o='')=>`<path d="${L}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;return`<mask id="who-m" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="400">${line('#fff',26,'data-k="done" pathLength="1"')}</mask>${img('owners-base')}<g transform="translate(40 44) rotate(-4)"><g mask="url(#who-m)">${line('#6F9A3A',24)}${line(LIME,20)}${line('#fff',2,'stroke-dasharray="9 8"')}</g></g><g data-k="hand">${img('owners-hand',[-10,-80,440,360])}</g>`},
  frame($,t){const p=ease(span(t,.9,3.9)),e=$.done,q=e.getPointAtLength(p*e.getTotalLength()),a=-4*Math.PI/180,x=40+q.x*Math.cos(a)-q.y*Math.sin(a),y=44+q.x*Math.sin(a)+q.y*Math.cos(a);
   e.setAttribute('stroke-dasharray',`${p.toFixed(4)} 1.2`);e.style.display=p>.001?'':'none';
   const near=ease(span(t,0,.9)),up=ease(span(t,3.95,4.2))*(1-ease(span(t,4.2,4.6)));put($.hand,mix(x+230,x-11.900,near),mix(y+90,y+.7,near)-9*up,.92,6)}},
 producers:{len:4.6,art:()=>`<clipPath id="who-d"><path d="M16 -20Q18 -30 34 -33L92 -42Q120 -46 146 -40L180 -30Q190 -24 190 0Q190 24 180 30L146 40Q120 46 92 42L34 33Q18 30 16 20z"/></clipPath>${img('producers-base')}<g data-k="truck">${img('producers-truck',[-50,-80,390,170])}<g clip-path="url(#who-d)"><g data-k="roll"><path d="M-58 -60L-26 60M-14 -60L18 60M30 -60L62 60M74 -60L106 60M118 -60L150 60M162 -60L194 60M206 -60L238 60" stroke="#C96B3C" stroke-width="13" fill="none"/></g><path d="M0 8H200V58H0z" fill="#1C2A24" opacity=".2"/><path d="M0 -34H200V-24H0z" fill="#fff" opacity=".5"/></g></g>`,
  /* the truck rolls in, dips on its springs as it stops, and the drum turns to the end of a stripe */
  frame($,t){const p=1-Math.pow(1-span(t,.1,3.1),2.6),s=t-3;put($.truck,mix(-430,150,p)+(s>0?-3*Math.sin(s*9)*Math.exp(-s*3.4)*(1-span(t,4,4.6)):0),208,1.18);$.roll.setAttribute('transform',`translate(${f((1e3*44-176*(1-t/this.len)**2)%44)} 0)`)}},
 engineers:{len:4.6,art:()=>{const P='translate(120 38) rotate(-5) scale(1.06)';return`<clipPath id="who-l"><circle data-k="eye" r="74"/></clipPath>${img('engineers-base')}<g transform="${P}">${[78,124,170].map((y,i)=>`<path data-k="ok${i}" pathLength="1" d="M30 ${y+13}l6 7l11 -15" fill="none" stroke="#2F8F5B" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g><g clip-path="url(#who-l)"><path d="M0 0H600V400H0z" fill="#285A4F"/><g data-k="big"><g transform="${P}">${img('engineers-page',[0,0,330,440])}</g></g></g><g data-k="rim">${img('engineers-rim',[-90,-90,380,400])}</g>`},
  frame($,t){const[x,y]=along([[0,330,470],[1,204,129],[1.6,204,129],[2.2,208,177],[2.8,208,177],[3.4,212,226],[4.6,212,226]],t);$.eye.setAttribute('cx',f(x));$.eye.setAttribute('cy',f(y));put($.rim,x,y);$.big.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(1.55) translate(${f(-x)} ${f(-y)})`);
   [1.1,2.3,3.5].forEach((s,i)=>{const p=ease(span(t,s,s+.45));$['ok'+i].setAttribute('stroke-dasharray',`${p.toFixed(3)} 1.2`);$['ok'+i].style.display=p>.01?'':'none'})}},
 finishers:{len:4.2,art:()=>`<clipPath id="who-b"><rect data-k="cut" y="0" width="600"/></clipPath>${img('finishers-base')}<g clip-path="url(#who-b)">${img('finishers-track',[214,84,160,320])}</g><g data-k="broom">${img('finishers-broom',[-100,-40,420,470])}</g>`,
  frame($,t){const[x,y,s]=along([[0,330,300,1.05],[1.1,293,112,1.03],[1.35,293,112,.97],[4.2,293,236,.97]],t);put($.broom,x,y,s);$.cut.setAttribute('height',f(t<1.35?0:y))}},
 researchers:{len:4.4,art:()=>`${img('researchers-base')}<circle data-k="ask" cx="250" cy="268" r="40" fill="none" stroke="${LIME}"/><g data-k="core">${img('researchers-core',[-60,-60,126,130])}</g><g data-k="hand">${img('researchers-hand',[-40,-70,360,360])}</g>`,
  /* the core is set down, the hand lets go and comes back to it, and the empty place answers */
  frame($,t){const c=along([[0,640,440,1.08],[1.7,388,268,1.06],[2,388,268,1]],t),h=along([[2.1,0,0],[2.7,26,20],[3.3,26,20],[4.1,0,0]],t);put($.core,...c);put($.hand,c[0]+h[0],c[1]+h[1],c[2]);const p=span(t,2.4,3.6);$.ask.setAttribute('r',f(40+14*ease(p)));$.ask.setAttribute('stroke-width',f(5*(1-p)+.1));see($.ask,p>0&&p<1?1-p:0)}}
};

export async function start(root){
 const lib=await anime;if(!lib)return;
 [...root.querySelectorAll('[data-who]')].forEach(async(view,n)=>{const p=PICS[view.dataset.who],svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 600 400');svg.setAttribute('aria-hidden','true');svg.innerHTML=`<defs><radialGradient id="who-g${n}" cx=".15" cy=".02" r="1.15"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".42"/><stop offset=".55" stop-color="#FFE9B0" stop-opacity="0"/><stop offset="1" stop-color="#12302A" stop-opacity=".26"/></radialGradient></defs>${p.art()}<path d="M0 0H600V400H0z" fill="url(#who-g${n})"/>`;
  const $={};for(const e of svg.querySelectorAll('[data-k]'))$[e.dataset.k]=e;
  try{await Promise.all([...svg.querySelectorAll('image')].map(e=>{const i=new Image();i.src=e.getAttribute('href');return i.decode()}))}catch{return}
  const s={t:0};let run=null,played=false;const draw=()=>{svg.style.display=reduce.matches?'none':'';p.frame($,s.t)};
  const play=wait=>{if(reduce.matches||run)return;played=true;s.t=0;run=lib.animate(s,{t:p.len,duration:p.len*1000,delay:wait,ease:'linear',onUpdate:draw,onComplete(){run=null;s.t=p.len;draw()}})};
  view.append(svg);draw();reduce.addEventListener('change',()=>{run?.pause();run=null;s.t=p.len;draw()});
  const io=new IntersectionObserver(es=>{if(!played&&es.some(e=>e.isIntersecting)){io.disconnect();play(innerWidth>760?n%3*350:0)}},{threshold:.55});io.observe(view);
  const card=view.closest('li');card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&played)play(0)});card.addEventListener('focusin',()=>{if(played)play(0)});
  (window.__obWho||={})[view.dataset.who]={at(t){run?.pause();played=true;run=null;s.t=clamp(t,0,p.len);draw()},len:p.len}})
}
