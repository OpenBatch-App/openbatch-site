/* OpenBatch SiteReach: mixer trucks going round between a plant and a jobsite. reach.js sets the times, and the trucks are spread along
   the trip in the same proportions, so a long haul fills the road and a short one fills the two ends. When there are more trucks than fit,
   it draws some of them and reach.js says so. One round trip always takes TRIP seconds here, whatever it takes on the road.
   Hills, trees, figures and colours come from home-scene/scene.js. Reduced motion shows a still picture. */
(()=>{
const K=window.__obKit,root=document.getElementById('srScene');if(!K||!root)return;
const {G,PAL,FIG,figure,pose}=K,view=root.querySelector('.sr-view'),svg=view.querySelector('svg'),btn=root.querySelector('.pausebtn');
const TRIP=26,H=300,FAR=206,NEAR=252,MOST=12,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*(3-2*p)};
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="rk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#rk-');
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const words=(x,y,s,t,id='')=>`<text ${id&&`id="${id}"`} x="${x}" y="${y}" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="#fff">${t}</text>`;

/* ---------- mixer truck, driving right, origin under its middle ---------- */
const DRUM='M-42 -24L-34 -41Q-16 -52 4 -45L17 -33V-22L-2 -17Q-26 -14 -42 -24z';
const wheel=x=>`<circle cx="${x}" cy="-6.5" r="6.5" fill="#1A201E"/><circle cx="${x}" cy="-6.5" r="3" fill="${G('steel')}"/>`;
const truck=`<path d="M-46 -1Q0 -6 52 -1Q58 3 40 4H-42z" fill="url(#hs-cast)"/><path d="M-42 -14H42V-8H-42z" fill="#26302D"/>
<path d="M-36 -14L-30 -26H-24L-28 -14zM8 -14V-26H14V-14z" fill="#59645F"/><path d="${DRUM}" fill="${G('white')}"/><g clip-path="url(#sr-drum)"><g class="spin">${times(6,i=>`<path d="M${-58+i*18} -56q13 20 -3 44h7q15 -24 3 -44z" fill="#2F665C"/>`)}</g><path d="M-46 -26Q-20 -10 20 -24V-10H-46z" fill="#0E2620" opacity=".22"/></g>
<path d="M-50 -46H-38L-41 -36H-47z" fill="${G('steel')}"/><path d="M-45 -36L-49 -20" stroke="#8E9A94" stroke-width="4" stroke-linecap="round"/>
<path d="M20 -10V-40Q20 -43 24 -43H35Q38 -43 40 -39L45 -27L48 -25V-10z" fill="${G('paint')}"/><path d="M27 -28V-38H34.5Q36 -38 37 -36L40 -28z" fill="url(#hs-glass)"/><path d="M45 -20h4v5h-4z" fill="#FFF3C4"/>${wheel(-31)}${wheel(-17)}${wheel(34)}`;

/* ---------- the plant, on the left, and the jobsite, on the right; each on the ground at y 178 ---------- */
const plant=`<path d="M-8 178H128L142 184H0z" fill="url(#hs-cast)"/><path d="M8 178V92M34 178V92" stroke="#59645F" stroke-width="5"/><path d="M8 170L34 128M34 170L8 128" stroke="#8E9A94" stroke-width="2.4"/><path d="M2 42Q21 32 40 42V104L27 128H15L2 104z" fill="${G('white')}"/><path d="M2 62H40V68H2z" fill="#2F665C"/>${K.logo?K.logo(13,76,.16,'#2F665C'):''}
<path d="M118 160L58 78" stroke="#59645F" stroke-width="9"/><path d="M117 157L57 75" stroke="#B4BFBD" stroke-width="4"/><path d="M42 72H84V104L74 122H52L42 104z" fill="${G('steel')}"/><path d="M42 72H84V79H42z" fill="#2F665C"/><path d="M48 178V104M78 178V104" stroke="#59645F" stroke-width="5"/><path d="M92 178Q104 150 124 152T158 178z" fill="#B7A684"/><path d="M92 178Q104 150 124 152Q116 164 118 178z" fill="#D2C29D"/>`;
const site=`<path d="M-150 178H4L26 150H-112z" fill="#A59C85"/><path d="M-150 178H-52L-22 150H-112z" fill="#C9CEC8"/><path d="M-52 178L-22 150H-8Q-26 160 -34 178z" fill="#8B938D"/><path d="M-150 178H4V186H-150z" fill="${G('wood')}"/><path d="M4 178L26 150V157L4 186z" fill="#735230"/><path d="${times(2,i=>`M${-30+i*18} 178l24 -28`)}" stroke="#7E5A42" stroke-width="1.6"/>`;

let W=0,world={trucks:[]},job={drive:113,load:10,unload:20,fleet:43,label:''},shown=1;
const small=matchMedia('(max-width:620px)');
function build(){
 W=small.matches?440:720;const R=W;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const crew=figure('srm',-1,{skin:'s2',hat:1,sleeve:'navy',pants:'denim',boots:'rubber',glove:'glove'});
 svg.innerHTML=mine(`<defs>${kit}<clipPath id="sr-drum"><path d="${DRUM}"/></clipPath><linearGradient id="sr-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9B58C"/><stop offset="1" stop-color="#B9AE90"/></linearGradient></defs>
<rect y="-20" width="${W}" height="220" fill="url(#hs-sky)"/><circle cx="${f(W*.3)}" cy="80" r="130" fill="url(#hs-sun)"/>${K.cloud(W*.42,34,.7)}${K.cloud(W*.8,52,.55)}
${times(3,i=>`<g transform="translate(${-40+i*400} -62) scale(.8)">${K.peaks}</g>`)}<path d="M0 146Q${W*.25} 128 ${W*.5} 143T${W} 138V320H0z" fill="#7F9F83"/><path d="M0 160Q${W*.3} 150 ${W*.55} 158T${W} 154V320H0z" fill="url(#sr-land)"/>
${times(Math.round((W-330)/26),i=>fir(180+i*26+(i*53%17)-8,160+i%3*4,32+(i*41%30),i%2))}
<path d="M0 184H${W}V276H0z" fill="#6F7672"/><path d="M0 184H${W}M0 276H${W}" stroke="#565C59" stroke-width="2"/><path d="M0 189H${W}M0 270H${W}" stroke="#E8E7DF" stroke-width="1.8"/><path d="M0 218H${W}" stroke="#F0C98B" stroke-width="2.6" stroke-dasharray="20 14"/><path d="M0 277H${W}V320H0z" fill="#A79C7E"/>
<g transform="translate(6 0)">${plant}</g><g transform="translate(${R-34} 0)">${site}</g><g transform="translate(${R-104} 0) scale(.44) translate(0 -20)"><g id="sr-rake"></g>${crew}</g>
<g id="sr-far"></g><g id="sr-near"></g>
<rect id="sr-pill" y="12" height="30" rx="15" fill="#123B32"/>${words(W/2+(small.matches?22:0),32,15,'','sr-label')}`).replace(/id="hs-(srm)/g,'id="rk-$1');
 const q=k=>svg.querySelector('#rk-srm'+k);FIG.srm.el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 world={trucks:[],far:svg.querySelector('#sr-far'),near:svg.querySelector('#sr-near'),rake:svg.querySelector('#sr-rake')};
 for(let i=0;i<MOST;i++){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=mine(truck);world.far.append(g);world.trucks.push({g,spin:g.querySelector('.spin')})}
 fit()}

/* how many trucks can be drawn without piling up: each part of the trip has only so much room */
const S=()=>small.matches?.62:.72,ends=()=>({a:small.matches?56:74,b:small.matches?W-52:W-84});
function fit(){
 const {drive,load,unload,fleet,label}=job,all=2*drive+load+unload,{a,b}=ends(),wide=104*S(),room=Math.min(...[[b-a,drive],[wide*1.6,load],[wide*1.6,unload]].map(([l,t])=>t>0?l/wide*all/t:99));
 shown=Math.max(1,Math.min(fleet,MOST,Math.floor(room+.01)));
 const t=svg.querySelector('#sr-label'),p=svg.querySelector('#sr-pill');t.textContent=label;const w=label.length*8.4+30;p.setAttribute('width',w);p.setAttribute('x',t.getAttribute('x')-w/2)}

/* where a truck is, p of the way round: loading, driving out, unloading, driving back */
function spot(p){const {drive,load,unload}=job,all=2*drive+load+unload,{a,b}=ends();let m=p*all;
 /* at each end it swings round and pulls into the other lane */
 const turn=(q,x,d)=>{const e=ease((q-.25)/.5),c=Math.cos(Math.PI*e);return{x:x+d*30*Math.sin(Math.PI*q),y:d<0?mix(FAR,NEAR,e):mix(NEAR,FAR,e),s:d<0?-c:c,go:0}};
 if(m<load)return turn(m/load,a,-1);m-=load;if(m<drive)return{x:mix(a,b,m/drive),y:NEAR,s:1,go:1};m-=drive;if(m<unload)return turn(m/unload,b,1);m-=unload;return{x:mix(b,a,m/drive),y:FAR,s:-1,go:1}}
function draw(t){
 world.trucks.forEach((k,i)=>{k.g.style.display=i<shown?'':'none';if(i>=shown)return;const c=spot((t/TRIP+i/shown)%1),z=S()*mix(.88,1,(c.y-FAR)/(NEAR-FAR)),sx=(Math.abs(c.s)<.12?.12*(c.s<0?-1:1):c.s)*z;
  const lane=c.y>(FAR+NEAR)/2?world.near:world.far;if(k.g.parentNode!==lane)lane.append(k.g);
  k.g.setAttribute('transform',`translate(${f(c.x)} ${f(c.y+(c.go?.5*Math.sin(t*19+i*2):0))}) scale(${sx.toFixed(3)} ${z.toFixed(3)})`);k.spin.setAttribute('transform',`translate(${f((t*7+i*5)%18)} 0)`)});
 const w=.5-.5*Math.cos(t*Math.PI/1.6),h=[mix(-34,-20,w),318],tip=[mix(-96,-72,w),392];
 world.rake.innerHTML=`<path d="M${f(h[0]+22)} 296L${f(tip[0])} ${tip[1]}" stroke="${PAL.wood[1]}" stroke-width="4" stroke-linecap="round"/><path d="M${f(tip[0]-9)} 386l18 10" stroke="#59645F" stroke-width="6" stroke-linecap="round"/>`;
 pose('srm',{hip:[mix(4,9,w),312],lean:mix(-13,-6,w),head:3,hf:h,hb:[h[0]+18,301],ff:[-10,398],fb:[24,396]})}

/* ---------- play, pause, reduced motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let clock=3,prev=0,raf=0,seen=false,held=false;
const loop=n=>{clock+=clamp((n-prev)/1000,0,.1);prev=n;draw(clock);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(seen&&!held&&!document.hidden&&!reduce.matches){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
const tell=new Set();small.addEventListener('change',()=>{build();run();tell.forEach(fn=>fn())});
build();run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.2}).observe(view);
/* set() takes minutes and a truck count, and answers with how many trucks are drawn; changed() runs when that number may differ */
window.__obReach={set(j){job={...job,...j};fit();if(!raf)draw(clock);return shown},changed:fn=>tell.add(fn),seek(t){held=true;clock=t;run()}};
})();
