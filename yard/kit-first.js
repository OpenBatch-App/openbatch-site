/* Shared by the scenes in this folder: landscape, machines, walking, and the clock that runs only while a scene is on screen.
   Figures, colours, hills and trees come from home-scene/scene.js; the mobile plant and the tracked buggy from capacity-scene/scene.js. */
export const K=window.__obKitFirst,{PAL,G,FIG,figure,pose,place}=K;
export const TAU=2*Math.PI,GY=398,INK='#123B32',LIME='#BDEB73';
export const f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*(3-2*p)};
export const span=(v,a,b)=>clamp((v-a)/(b-a)),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const random=seed=>{const rnd=()=>(seed=seed*16807%2147483647)/2147483647;return{rnd,rr:(a,b)=>a+(b-a)*rnd()}};
export const show=(e,on)=>{e.style.display=on?'':'none'},at=(e,x,y,s=1,r=0)=>e.setAttribute('transform',`translate(${f(x)} ${f(y)})${r?` rotate(${f(r)})`:''}${s===1?'':` scale(${(+s).toFixed(3)})`}`);
export const words=(x,y,s,t,c='#fff',mid)=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}"${mid?' text-anchor="middle"':''}>${t}</text>`;
/* every scene keeps its own copy of the gradients and ids, because the original may be in a hidden drawing */
export const own=(p,s)=>s.replaceAll('hs-',p+'-');
export const defs=p=>own(p,[...K.defs.querySelectorAll(':scope>[id^="hs-"]')].map(g=>g.outerHTML).join(''))+`<clipPath id="${p}-drum"><path d="M-72 -84L-54 -90C-22 -102 16 -88 32 -64C36 -46 26 -32 8 -30C-20 -28 -54 -46 -74 -68z"/></clipPath>`;
export const find=(svg,p)=>{const el={};for(const e of svg.querySelectorAll(`[id^="${p}-"]`))el[e.id.slice(p.length+1)]=e;return el};
export const people=(el,ids)=>ids.forEach(id=>{FIG[id].el={root:el[id],t:el[id+'t'],hd:el[id+'hd'],ab:el[id+'ab'],af:el[id+'af'],lb:el[id+'lb'],lf:el[id+'lf'],hbe:el[id+'hb'],hfe:el[id+'hf'],fbe:el[id+'fb'],ffe:el[id+'ff'],sh:el[id+'sh'],tool:el[id+'tool']}});
/* someone standing at x, as a starting point for their own pose */
export const stand=(id,x,o={})=>{const d=FIG[id].d;pose(id,{hip:[x,311],lean:2*d,head:0,hf:[x+12*d,334],hb:[x+4*d,336],ff:[x+12*d,GY],fb:[x-11*d,GY-2],...o})};
/* feet for walking right: x is how far the body has gone, so a planted foot stays put on the ground */
export const feet=(x,go=1,step=46)=>{const foot=o=>{const p=((x/(2*step)+o)%1+1)%1,q=(p-.5)*2;return p<.5?[step*(.5-2*p),0]:[step*(ease(q)-.5),-9*Math.sin(Math.PI*q)]};
 const a=foot(0),b=foot(.5);return{ff:[mix(12,a[0],go),a[1]*go],fb:[mix(-11,b[0],go),b[1]*go-2]}};

/* ---------- land ---------- */
export function land(W,seed,trees=[],y0=-120){const{rnd,rr}=random(seed),n=Math.ceil((W+600)/600);
 return`<path d="M-300 ${y0}H${W+300}V340H-300z" fill="url(#hs-sky)"/><circle cx="${f(W*.2)}" cy="150" r="200" fill="url(#hs-sun)"/>${times(n+1,i=>K.cloud(-120+i*430,[66,108,52,92][i%4],[1.1,.8,1.2,.9][i%4]))}${times(n,i=>`<g transform="translate(${i*600-300} 26)">${K.peaks}</g>`)}
${times(Math.ceil((W+400)/K.hillP),i=>`<g transform="translate(${f(i*K.hillP-160)} 18)">${K.hills}</g>`)}${times(Math.ceil((W+400)/K.midP),i=>`<g transform="translate(${f(i*K.midP-200)} 14)">${K.midBase}${K.mids.map(m=>m[1]).join('')}</g>`)}
<path d="M-300 322H${W+300}V760H-300z" fill="url(#hs-gnd)"/>${times(Math.round(W/5),()=>{const y=rr(338,424),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(-100,W+100))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`})}
${trees.map(([x,h],i)=>fir(x,325,h,i)).join('')}`}
export const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
export const turf=(x0,x1,y,s,seed)=>{const{rnd,rr}=random(seed);let o='';for(let x=x0;x<x1;x+=rr(14,42))o+=K.tuft(x,rr(y,y+8),s,['#7E9B62','#5F8056','#6F9059'][Math.floor(rnd()*3)]);return o};
export const sign=(x,y,t,w)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-36" width="${w}" height="36" rx="6" fill="${INK}"/><rect x="${-w/2+2.5}" y="-33.5" width="${w-5}" height="31" rx="4" fill="none" stroke="${LIME}" stroke-width="1.4" opacity=".75"/>${words(0,-11.4,19,t,'#fff',1)}</g>`;
export const post=(x,y,t,w)=>`<path d="M${x-w*.36} 330V${y-4}M${x+w*.36} 330V${y-4}" stroke="#22322E" stroke-width="5"/>${sign(x,y,t,w)}`;

/* ---------- things ---------- */
/* a paper bag of powder, origin at the middle of its base */
export const bag=`<path d="M-17 -44Q-20 -22 -17 -2Q-16 0 -13 0H13Q16 0 17 -2Q20 -22 17 -44z" fill="url(#hs-white)"/><path d="M-17 -44L-15.5 -50H15.5L17 -44z" fill="#D8D4C2"/><path d="M-15 -47H15" stroke="#8D8673" stroke-width="1.2" stroke-dasharray="2.4 1.6"/><path d="M-18.4 -35H18.4V-14H-18.4z" fill="${INK}"/><path d="M0 -33L7 -24.5L0 -16L-7 -24.5z" fill="${LIME}"/><path d="M-12.6 -41Q-14.2 -22 -12 -4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
const wheel=x=>`<g transform="translate(${x} -13)"><circle r="13" fill="#1C2321"/><circle r="6.6" fill="${G('steel')}"/><circle r="2" fill="#59645F"/></g>`;
/* ready-mix truck facing right, origin on the ground under its middle; n keeps the drum stripes apart */
/* own: with our logo on the door. A ready-mix producer’s truck goes without it */
export const truck=(n,own=1)=>`<path d="M-84 0Q0 -8 92 -1Q104 4 84 5H-84z" fill="url(#hs-cast)"/><path d="M-82 -24H76V-15H-82z" fill="#26302D"/>${wheel(-60)}${wheel(-30)}${wheel(56)}<path d="M-76 -20q4 -9 14 -9h36q10 0 13 9M40 -20q3 -9 16 -9t16 9" fill="none" stroke="#1C2321" stroke-width="3.4"/>
<path d="M36 -72Q36 -76 40 -76H60Q65 -76 68 -70L76 -48Q80 -47 80 -42V-20H36z" fill="${G('lime')}"/><path d="M53 -70H61L69 -50H53z" fill="#BFE3E6"/><path d="M53 -70h8l3 7l-9 12h-2z" fill="#fff" opacity=".5"/><path d="M36 -28H80" stroke="${PAL.lime[2]}" stroke-width="2"/><path d="M75 -36h5v7h-5z" fill="#FFF3CC"/>${own?K.magnet(50,-47,17,1):''}<path d="M-70 -24L-62 -62h6L-50 -24zM22 -24L26 -44h5L34 -24z" fill="#3B4643"/>
<g clip-path="url(#hs-drum)"><path d="M-80 -110H40V-24H-80z" fill="${G('white')}"/><g id="hs-spin${n}">${times(9,i=>`<path d="M${-118+i*24} -20Q${-100+i*24} -66 ${-82+i*24} -110h9Q${-91+i*24} -66 ${-109+i*24} -20z" fill="#2F665C"/>`)}</g><path d="M-80 -50Q-10 -30 40 -34V-20H-80z" fill="#173E37" opacity=".28"/><path d="M-70 -80Q-20 -100 24 -72" stroke="#fff" stroke-width="5" opacity=".55" fill="none"/></g>
<path d="M-90 -100H-60L-66 -84H-82z" fill="${G('steel')}"/><path d="M-90 -100h30" stroke="#fff" stroke-width="1.8"/><path d="M-82 -84L-86 -60h14l2 -14z" fill="#59645F"/><path d="M-78 -66L-128 -36L-125 -29L-73 -56z" fill="${G('steel')}"/><path d="M-78 -66L-128 -36" stroke="#fff" stroke-width="1.6"/>`;
/* silo with its legs on the ground at y 0 */
export const silo=(w,h)=>`<path d="M${-w/2+5} 0v-46M${w/2-5} 0v-46" stroke="#4E5C57" stroke-width="5"/><path d="M${-w/2+5} -4L${w/2-5} -36M${w/2-5} -4L${-w/2+5} -36" stroke="#6C7976" stroke-width="1.8"/><path d="M${-w/2} ${-h}V-46L-6 -22H6L${w/2} -46V${-h}z" fill="${G('white')}"/><path d="M${-w/2} ${-h}Q0 ${-h-22} ${w/2} ${-h}z" fill="${G('paint')}"/><path d="M${-w/2} ${-h+26}H${w/2}M${-w/2} -62H${w/2}" stroke="#A9AFA6" stroke-width="1.6"/><path d="M${w/2-9} -50V${-h+4}" stroke="#6C7976" stroke-width="1.4"/>`;
/* a slab seen from the near corner. X0 to X1 along the front, SF front edge, SB back edge, SD how far the back is shifted */
export const slabBase=(X0,X1,SF,SB,SD,seed)=>{const{rr,rnd}=random(seed);return`<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#75694F"/>${times(Math.round((X1-X0)/8),()=>{const u=rnd();return`<circle cx="${f(rr(X0+6,X1-6)+SD*u)}" cy="${f(SF-4-(SF-SB-8)*u)}" r="${f(rr(1.2,2.8))}" fill="#A09376"/>`})}`};
export const forms=(X0,X1,SF,SB,SD)=>`<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${X1} ${SF}L${X1+SD} ${SB}v10L${X1} ${SF+12}z" fill="${PAL.wood[2]}"/><path d="M${X0-3} ${SF}H${X1}V${SF+12}H${X0-3}z" fill="${G('wood')}"/><path d="M${X0-3} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/>`;
/* a bull float: pole from the hands to a blade lying on the slab */
export const floatArt=(h,b)=>`<path d="M${f(h[0])} ${f(h[1])}L${f(b[0])} ${f(b[1]-3)}" stroke="#6C7976" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(h[0])} ${f(h[1]-.8)}L${f(b[0])} ${f(b[1]-3.8)}" stroke="#F2F6F5" stroke-width="1.2" stroke-linecap="round"/><path d="M${f(b[0]-20)} ${f(b[1]+5)}L${f(b[0]-2)} ${f(b[1]-9)}H${f(b[0]+10)}L${f(b[0]-7)} ${f(b[1]+5)}z" fill="#D5DCDA" stroke="#6C7976" stroke-width="1.2"/><path d="M${f(b[0]-20)} ${f(b[1]+5)}H${f(b[0]-7)}v2.4H${f(b[0]-20)}z" fill="#6C7976"/>`;

/* ---------- clock, camera, pause ---------- */
export const reduce=matchMedia('(prefers-reduced-motion: reduce)');
/* step(dt) runs once a frame while the picture is on screen and not paused. It may return false to stop until wake() */
export function clock(view,step,draw){let raf=0,prev=0,seen=false,held=false,idle=false;const btn=view.querySelector('.pausebtn');
 const tick=n=>{raf=0;const d=clamp((n-prev)/1000,0,.1);prev=n;idle=step(d)===false;draw();run()};
 function run(){const on=seen&&!held&&!idle&&!reduce.matches&&!document.hidden;if(on&&!raf){prev=performance.now();raf=requestAnimationFrame(tick)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}
  if(btn){btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}}
 btn?.addEventListener('click',()=>{held=!held;run()});
 new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;run()},{threshold:.15}).observe(view);
 document.addEventListener('visibilitychange',run);reduce.addEventListener('change',()=>{draw();run()});draw();run();
 return{wake(){idle=false;run()},hold(v){held=v;run()},get held(){return held}}}
/* Anime.js 5 (MIT, https://github.com/juliangarnier/anime) moves numbers between states. The copy is the one the rest of the site uses. */
let lib=null;export const anime=import(new URL('../start-scene/vendor/anime.esm.min.js',import.meta.url)).then(m=>lib=m).catch(()=>null);
export function tween(o,to,p){if(!lib||reduce.matches){Object.assign(o,to);p.onUpdate?.();p.onComplete?.();return null}return lib.animate(o,{...to,ease:'inOutCubic',...p})}
