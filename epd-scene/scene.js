/* EPD Assist, "Six things to check on any concrete EPD": a made-up declaration pinned up in a site office. The camera moves in on each of
   its six parts in turn, a pencil circles the thing to look at, and the part acts out what the text beside it says. Pressing a step, or a
   part of the sheet, goes there; on narrow screens the picture stays in view and follows the text being read.
   Figures, colours, hills and trees come from home-scene/scene.js. Anime.js (start-scene/vendor/) moves the camera; Rough Notation
   (people-scene/vendor/, MIT, https://github.com/rough-stuff/rough-notation) underlines the words.
   Everything on the sheet is invented and matches the small sample at the top of the page. 191 is 250 x 0.7646, one cubic yard in cubic meters. */
(()=>{
const K=window.__obKit,root=document.getElementById('epdScene');if(!K||!root)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),{G,FIG,figure,pose,place}=K,view=root.querySelector('.ft-view'),svg=view.querySelector('svg'),btn=view.querySelector('.pausebtn'),steps=[...root.querySelectorAll('.ft-steps>li')];
const TAU=2*Math.PI,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)},back=p=>{p=clamp(p);return 1-Math.pow(1-p,3)+.22*Math.sin(Math.PI*p)};
const INK='#123B32',LIME='#BDEB73',RED='#C2492B',MUT='#52635D',times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const words=(x,y,s,t,c=INK,a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`,mid='text-anchor="middle"';
const LEN=6.6,WIDE=5,CW=195,CH=165,CELL=[[230,126],[435,126],[230,296],[435,296],[230,466],[435,466]];

/* ---------- the six parts, each drawn from its own top left corner ---------- */
const head=(n,t,v,s=15)=>`<circle cx="17" cy="16" r="8.5" fill="${INK}"/>${words(17,19.7,10.5,n,'#fff',mid)}${words(31,19.7,10.5,t,MUT)}${v?words(11,44,s,v):''}`;
const plant=(x,y,s,on)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0v-30h12v30zM0 0v-22h17v22z" fill="${on?'#437778':'#AFBBB4'}"/><path d="M-16 -30q6 -7 12 0z" fill="${on?INK:'#8E9C94'}"/><path d="M-4 -26L14 -34l2 4L-4 -20z" fill="${on?LIME:'#C9D2CB'}"/><path d="M5 0v-11h7V0z" fill="#fff" opacity=".85"/><path d="M-19 0h39v2.4h-39z" fill="${on?INK:'#8E9C94'}"/></g>`;
const lorry=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 -5h34v3h-34z" fill="#26302D"/><path d="M8 -17h7l4 7v7H8z" fill="${c?LIME:'#C3CCC5'}"/><path d="M-17 -8L-14 -18Q-4 -23 5 -13L4 -6z" fill="${c?'#437778':'#AFBBB4'}"/>${[-11,-3,13].map(q=>`<circle cx="${q}" cy="-1.5" r="3.6" fill="#26302D"/><circle cx="${q}" cy="-1.5" r="1.4" fill="#DDE3DE"/>`).join('')}</g>`;
const cube=(x,y,a,t)=>{const h=a*.36,k=a*.42;return`<g transform="translate(${x} ${y})"><path d="M0 0h${a}v${-a}h${-a}z" fill="#B3BBB5"/><path d="M0 ${-a}l${k} ${-h}h${a}l${-k} ${h}z" fill="#D5DBD5"/><path d="M${a} 0l${k} ${-h}v${-a}l${-k} ${h}z" fill="#8B968F"/>${[[.2,.3],[.7,.2],[.5,.62],[.15,.8],[.82,.75]].map(p=>`<circle cx="${f(a*p[0])}" cy="${f(-a*p[1])}" r="1.7" fill="#8B968F"/>`).join('')}${words(a/2,-a/2+5,14,t,INK,mid)}</g>`};
const book=(id,x,t,on)=>`<g id="ec-${id}"><path d="M${x+3} 74h58v78h-58z" fill="#0E2F28" opacity=".16"/><path d="M${x} 70h58v78h-58z" fill="${on?INK:'#C5CDC6'}"/><path d="M${x} 70h6v78h-6z" fill="${on?LIME:'#9AA79F'}"/>${words(x+32,89,9.5,'Concrete',on?'#fff':MUT,mid)}${words(x+32,100,9.5,'rules',on?'#fff':MUT,mid)}${words(x+32,138,10,t,on?LIME:MUT,mid)}<path d="M${x+22} 124v-9h20v9zM${x+22} 115l4 -5h20l-4 5z" fill="${on?'#8DBDB2':'#A7B2AB'}"/></g>`;
const ART=[
 `${head(1,'Product','4,000 psi at 28 days')}<path d="M26 152h64v-5H26zM32 147V70h6v77zM78 147V70h6v77z" fill="#8FA097"/><path d="M26 64h64v9H26z" fill="#437778"/><path d="M42 142h32v5H42z" fill="#59645F"/><g transform="translate(58 142) scale(1.15)">${K.cylinder()}</g><path id="ec-crack" d="M56 109l4 8l-6 9l7 7l-3 8M60 117l7 5M54 126l-6 5" fill="none" stroke="#26302D" stroke-width="1.8" stroke-linejoin="round"/><path id="ec-ram" fill="#59645F"/>
 <path d="M115 77h64v72h-64z" fill="#0E2F28" opacity=".14"/><path d="M112 73h64v73h-64z" fill="#fff" stroke="#A9B7B0" stroke-width="1.4"/><path d="M112 73h64v18h-64z" fill="${RED}"/>${words(144,86.4,10.5,'Day','#fff',mid)}<path d="M126 68v10M162 68v10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><g id="ec-day">${words(144,132,34,'28',INK,mid)}</g>`,
 `${head(2,'Covers','One mix from one plant')}<g id="ec-one">${plant(35,124,1.25,1)}</g>${[[90,101],[80,124],[102,124]].map(p=>plant(...p,.58)).join('')}${times(9,i=>plant(142+i%3*17,90+(i/3|0)*17,.4))}${words(34,145,9.5,'One plant',INK,mid)}${words(93,145,9.5,'Company',MUT,mid)}${words(93,156,9.5,'average',MUT,mid)}${words(159,145,9.5,'Industry',MUT,mid)}${words(159,156,9.5,'average',MUT,mid)}`,
 `${head(3,'Rules used (PCR)','Concrete, Version 3')}${book('v2',26,'Version 2')}${book('v3',108,'Version 3',1)}`,
 `${head(4,'Stages counted','A1 to A3')}<path d="M9 62h111v65H9z" fill="#E9F6D2"/><path d="M125 62h62v65h-62z" fill="#EFEEE7"/><path d="M122.500 57v76" stroke="${INK}" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M12 105q7 -18 14 -20q6 -6 11 4q6 4 8 16z" fill="#A58F69"/><path d="M12 105q7 -18 14 -20l3 20z" fill="#BFA981"/>${plant(101,105,.86,1)}<path d="M14 107.500h102" stroke="${INK}" stroke-width="1.6"/><g id="ec-haul">${lorry(0,0,.85,1)}</g><g opacity=".75">${lorry(141,106,.8)}<path d="M160 107l5 -10h20l-4 10z" fill="#B9C1BA"/></g><path d="M128 107.500h56" stroke="#8E9C94" stroke-width="1.6"/>${['A1','A2','A3','A4','A5'].map((t,i)=>words([27,64,101,141,172][i],121,11,t,i<3?INK:MUT,mid)).join('')}${words(64,144,10.5,'Counted',INK,mid)}${words(156,144,10.5,'Left out',MUT,mid)}`,
 `<path d="M3 3h189v159H3z" fill="#E9F6D2"/>${head(5,'Global warming potential')}${words(11,54,27,'250')}${words(70,54,14.5,'kg CO₂e/m³')}<g id="ec-m3">${cube(18,136,46,'250')}</g><g id="ec-yd">${cube(114,136,42,'191')}</g>${words(97,116,13,'or',INK,mid)}${words(41,152,10.5,'kg per m³',INK,mid)}${words(135,152,10.5,'kg per yd³',INK,mid)}`,
 `${head(6,'Verified, valid until','Independent reviewer',14.5)}<g id="ec-stamp"><path d="M-44 -17H44V17H-44z" fill="#fff" fill-opacity=".6" stroke="#2F7A4B" stroke-width="3"/><path d="M-39.500 -12.500H39.500V12.500H-39.500z" fill="none" stroke="#2F7A4B" stroke-width="1.2"/>${words(0,5.300,15,'VERIFIED','#2F7A4B',mid)}</g><path d="M16 127H179" stroke="#D3D8D1" stroke-width="7" stroke-linecap="round"/><path id="ec-bar" stroke="#6FA93A" stroke-width="7" stroke-linecap="round"/><circle cx="16" cy="127" r="6" fill="${INK}"/><circle cx="179" cy="127" r="6" fill="${INK}"/>${words(11,151,13,'2026',MUT)}${words(184,151,13,'2031',INK,'text-anchor="end"')}`];
/* what the pencil circles in each part: middle, half width, half height */
const RING=[[86,39,84,14.500],[35,105,29,28.500],[139,109,41,49],[64,94,59,36,.55],[114,49,48,15],[168,146.500,23,14]];
const ring=(i)=>{const[x,y,a,b,e=.9]=RING[i],sq=v=>Math.sign(v)*Math.pow(Math.abs(v),e),n=54,p=[];for(let k=0;k<=n;k++){const q=k/n,t=-2.2+q*TAU*1.93,r=1+.045*Math.sin(t*1.7+i)+(q-.5)*.07;p.push([f(x+a*r*sq(Math.cos(t))),f(y+b*r*sq(Math.sin(t+.12)))])}return`M${p[0].join(' ')}`+p.slice(1,-1).map((q,k)=>`Q${q.join(' ')} ${f((q[0]+p[k+2][0])/2)} ${f((q[1]+p[k+2][1])/2)}`).join('')};

/* ---------- the site office and the two people reading ---------- */
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const windowAt=(x,w)=>`<path d="M${x} 96h${w}v190h${-w}z" fill="url(#hs-sky)"/><path d="M${x} 236l${w*.22} -44l${w*.2} 22l${w*.26} -50l${w*.32} 46v76h${-w}z" fill="#8FB0AC"/><path d="M${x} 262q${w*.4} -26 ${w} -8v32h${-w}z" fill="#6E9271"/>${fir(x+w*.2,286,84,1)}${fir(x+w*.52,287,64,0)}${fir(x+w*.84,286,92,1)}<path d="M${x+w/2} 96v190M${x} 96h${w}v190h${-w}z" fill="none" stroke="#fff" stroke-width="8"/><path d="M${x-10} 286h${w+20}v10h${-w-20}z" fill="#C9BFA2"/>`;
const hat=(x,c)=>`<path d="M${x-3} 336h6v12h-6z" fill="#8A6A3F"/><path d="M${x-22} 366q0 -25 22 -25t22 25z" fill="${c}"/><path d="M${x-27} 365h54v5h-54z" fill="${c}"/><path d="M${x-4} 342h8v23h-8z" fill="#fff" opacity=".35"/>`;
const figs=[figure('eca',1,{skin:'s4',top:'teal',sleeve:'teal',pants:'pants',cut:'long',glasses:1,hair:'#1A120E'}),figure('ecb',-1,{skin:'s1',hat:1,sleeve:'navy',pants:'denim',boots:'rubber',belt:1,beard:1,hair:'#6B4526'})];
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="ek-'),mine=s=>s.replace(/url\(#hs-/g,'url(#ek-');
const big=(x,art)=>`<g transform="translate(${x} 1) scale(1.78)">${art}</g>`,bubble=(id,x,y,d,w,art)=>`<g id="ec-${id}" data-x="${x}" data-y="${y}"><path d="M0 0L${-d*4} -22H${d*16}z" fill="#fff"/><rect x="${-w/2}" y="-70" width="${w}" height="52" rx="15" fill="#fff" stroke="${INK}" stroke-opacity=".16"/><g transform="translate(0 -44)">${art}</g></g>`;
svg.innerHTML=mine(`<defs>${kit}<linearGradient id="ec-wall" x2="1" y2=".7"><stop offset="0" stop-color="#F1E9D4"/><stop offset="1" stop-color="#D8D2BB"/></linearGradient><linearGradient id="ec-floor" x2="0" y2="1"><stop offset="0" stop-color="#A9946E"/><stop offset="1" stop-color="#806C4B"/></linearGradient></defs>
<path d="M-900 -500H1760V676H-900z" fill="url(#ec-wall)"/>${times(23,i=>`<path d="M${-840+i*112} -500V676" stroke="#BDB499" stroke-opacity=".5" stroke-width="2"/>`)}<path d="M-900 676H1760V1200H-900z" fill="url(#ec-floor)"/><path d="M-900 664H1760v12H-900z" fill="#8A7650"/>
${windowAt(12,150)}${windowAt(698,150)}${windowAt(-330,210)}${windowAt(980,210)}<path d="M-120 344h96v8h-96zM884 344h72v8h-72z" fill="#8A6A3F"/>${hat(-96,'#F4F1E6')}${hat(-44,'#E8B93E')}${hat(920,'#BDEB73')}
${[30,830].map(x=>`<path d="M${x} -500V-92" stroke="#22322E" stroke-width="4"/><path d="M${x-54} -48Q${x-46} -96 ${x} -98Q${x+46} -96 ${x+54} -48z" fill="${INK}"/><path d="M${x-54} -48h108v6h-108z" fill="${LIME}"/><path d="M${x-50} -42H${x+50}L${x+150} 300H${x-150}z" fill="#FFF6D8" opacity=".2"/>`).join('')}
<path d="M352 -120v-380M508 -120v-380" stroke="#22322E" stroke-width="3"/><path d="M300 -120H560V-52H300z" fill="${INK}"/><path d="M305 -115H555V-57H305z" fill="none" stroke="${LIME}" stroke-width="2.4" opacity=".8"/>${words(430,-75,32,'Site office','#fff',mid)}
<path d="M200 26H660V660H200z" fill="#0E2F28" opacity=".18" transform="translate(9 11)"/><path d="M200 26H660V660H200z" fill="#8A6A3F"/><path d="M207 33H653V653H207z" fill="#C79A5E"/>${times(70,i=>`<circle cx="${212+(i*137)%436}" cy="${38+(i*89)%610}" r="1.5" fill="#A97E47"/>`)}
<path d="M224 48H644V646H224z" fill="#0E2F28" opacity=".22"/><path d="M220 44H640V640H220z" fill="#FFFEFA"/>
${words(236,78,19,'Environmental Product')}${words(236,101,19,'Declaration')}<path d="M548 60h76v27h-76z" fill="${RED}"/>${words(586,79,15,'SAMPLE','#fff',mid)}${words(624,104,10.5,'Made up, not a real mix',MUT,'text-anchor="end"')}<path d="M230 117H630" stroke="${INK}" stroke-width="4"/>
<path d="M432 126V631M230 294H630M230 464H630" stroke="#CFD5CD" stroke-width="1.5"/>
${CELL.map((c,i)=>`<g transform="translate(${c[0]} ${c[1]})"><path id="ec-lit${i}" d="M0 -5H${CW+4}V${CH}H0z" fill="${LIME}" opacity="0"/>${ART[i]}</g>`).join('')}
${[[230,54],[630,54]].map(p=>`<circle cx="${p[0]+2}" cy="${p[1]-1}" r="6" fill="#0E2F28" opacity=".25"/><circle cx="${p[0]}" cy="${p[1]-4}" r="6" fill="#437778"/><circle cx="${p[0]-2}" cy="${p[1]-6}" r="2" fill="#fff" opacity=".7"/>`).join('')}
${CELL.map((c,i)=>`<path id="ec-ring${i}" transform="translate(${c[0]} ${c[1]})" d="${ring(i)}" pathLength="1" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.02"/>`).join('')}
<g id="ec-pen"><path d="M0 0L6 -15L15 -9z" fill="#E9CFA0"/><path d="M0 0L2.400 -6L6 -3.600z" fill="${RED}"/><path d="M6 -15L48 -80L57 -74L15 -9z" fill="#E8B93E"/><path d="M9 -13L51 -78" stroke="#F8DC8A" stroke-width="2.4"/><path d="M48 -80l3 -5l9 6l-3 5z" fill="#B9C1BA"/><path d="M51 -85l4 -6q6 0 9 6l-4 6z" fill="#D98A7C"/></g>
<g id="ec-folk">${big(-60,figs[0])}${big(640,figs[1])}${bubble('ask',150,372,1,150,words(0,6,18,'Is it any good?',INK,mid))}${bubble('yes',712,372,-1,92,`<path d="M-16 0L-5 12L17 -12" fill="none" stroke="${INK}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/>`)}</g>`);
const el={};svg.querySelectorAll('[id^="ec-"]').forEach(e=>el[e.id.slice(3)]=e);
for(const id of['eca','ecb']){const q=k=>svg.querySelector('#hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')}}
FIG.eca.el.tool.innerHTML='<path d="M-7 -17h27v22h-27z" fill="#8A6A3F"/><path d="M-5 -14h23v17h-23z" fill="#fff"/><path d="M-2 -10h15M-2 -6h17M-2 -2h11" stroke="#8FA097" stroke-width="1.7"/>';
FIG.ecb.el.tool.innerHTML=`<path d="M0 0L-13 -8" stroke="#E8B93E" stroke-width="3" stroke-linecap="round"/><path d="M-13 -8l-3 -2" stroke="${RED}" stroke-width="2.4" stroke-linecap="round"/>`;

/* ---------- movement ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'},about=(e,x,y,s,r=0)=>e.setAttribute('transform',`translate(${x} ${y}) rotate(${f(r)}) scale(${s.toFixed(3)}) translate(${-x} ${-y})`);
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width:1180px)');
const cam={x:430,y:350,w:860},LENS=RING.map((_,i)=>el['ring'+i].getTotalLength());
let shape=.83,at=-1,u=1,T=0,done=0,held=false,seen=false,raf=0,prev=0,rest=0,kitA=null,camA=null,notes=null;
/* each part's own small action; p is the time since the camera arrived */
const ACT=[p=>{const d=ease((p-.2)/1.2),n=Math.max(1,Math.min(28,Math.round(mix(1,28,d))));const t=el.day.firstElementChild;if(t.textContent!=n)t.textContent=n;const q=p>2.4;show(el.crack,q);el.ram.setAttribute('d',`M50 73h16v${f(mix(20,27,ease((p-1.3)/1.1))-1)}h-16zM42 ${f(mix(92,99,ease((p-1.3)/1.1)))}h32v5h-32z`)},
 p=>{const b=1+.12*Math.sin(Math.PI*clamp((p-.5)/.6));about(el.one,35,124,b)},
 p=>{const q=back((p-.4)/.6),r=ease((p-.4)/.6);el.v3.setAttribute('transform',`translate(0 ${f(4-6*q)})`);about(el.v2,55,148,mix(1,.93,r),-5*r);el.v2.setAttribute('opacity',f(mix(1,.62,r)*100)/100)},
 p=>{const q=ease((p-.3)/2.2);el.haul.setAttribute('transform',`translate(${f(mix(46,66,q))} 106)`)},
 p=>{const q=back((p-.3)/.6),r=back((p-1.5)/.7);about(el.m3,41,136,q);about(el.yd,135,136,r)},
 p=>{const q=clamp((p-.4)/.28),s=mix(1.9,1,q*q);el.stamp.setAttribute('transform',`translate(98 86) rotate(-7) scale(${s.toFixed(3)})`);el.stamp.setAttribute('opacity',f(clamp(q*2)*10)/10);el.bar.setAttribute('d',`M16 127H${f(mix(16.100,179,ease((p-.8)/1.1)))}`)}];
const START=[1.500,.9,.9,1.300,.9,1.700],DRAW=1.250;
function pencil(){let on=false;CELL.forEach((c,i)=>{const e=el['ring'+i],p=i===at?clamp((u-.9-START[i])/DRAW):i<done?1:0,q=p<.5?2*p*p:1-2*(1-p)*(1-p);show(e,p>0);e.setAttribute('stroke-dashoffset',(1.02*(1-q)).toFixed(3));el['lit'+i].setAttribute('opacity',(i===at?.16*clamp((u-.6)/.5):0).toFixed(2));
  if(i===at&&!reduce.matches){const a=u-.9-START[i],m=a<0?ease(1+a/.6):1-ease((a-DRAW-.15)/.6);if(m>.01){on=true;const P=e.getPointAtLength(LENS[i]*q),o=1-m;el.pen.setAttribute('transform',`translate(${f(c[0]+P.x+120*o)} ${f(c[1]+P.y-20*o+60*o*o)}) scale(${cam.w<420?.62:1})`);el.pen.setAttribute('opacity',clamp(m*2).toFixed(2))}}});show(el.pen,on)}
const pop=(id,a,b)=>{const e=el[id],s=reduce.matches?(id==='yes'?1:0):Math.min(back((u-a)/.4),ease((b-u)/.3));show(e,s>.01);e.setAttribute('transform',`translate(${e.dataset.x} ${e.dataset.y}) scale(${Math.max(0,s).toFixed(3)})`)};
function folk(){const vis=cam.w>380;show(el.folk,vis);if(!vis)return;el.folk.setAttribute('opacity',clamp((cam.w-400)/220).toFixed(2));
 const w=(p,o=0)=>Math.sin(TAU*T/p+o),fin=done>=6,a={x:88+.5*w(4),d:1},n=fin&&at<0?3*Math.sin(u*7)*clamp(u/.3)*clamp((2-u)/.3):0,g=[a.x+24,322+w(4)*.6];
 place(FIG.eca.el.tool,g[0],g[1],0);pose('eca',{hip:[a.x,311],lean:2,head:-9+n,hf:[g[0]-2,g[1]+3],hb:[g[0]-6,g[1]+7],ff:[a.x+12,398],fb:[a.x-11,396]});
 const x=60+.5*w(5,1),pt=.5+.5*w(3.400),h=[mix(20,24,pt),mix(262,286,pt)];place(FIG.ecb.el.tool,h[0],h[1],0);pose('ecb',{hip:[x,311],lean:-3,head:4,hf:h,hb:[x-6,335],ff:[x-12,398],fb:[x+11,396]});
 if(at<0&&!fin){pop('ask',.5,WIDE-.7);show(el.yes,false)}else if(at<0){pop('yes',.9,WIDE);show(el.ask,false)}else{show(el.ask,false);show(el.yes,false)}}
/* on a low, wide picture the part sits higher, clear of the label and the pause button */
const low=y=>shape>1.1?{y:y+97,w:200*shape}:{y:y+CH/2-2,w:238};
const shot=i=>i<0?{x:430,y:mix(352,330,clamp(shape-1)),w:Math.max(850,(shape>1.700?560:706)*shape)}:{x:CELL[i][0]+CW/2,...low(CELL[i][1])};
function draw(){const h=cam.w/shape;svg.setAttribute('viewBox',`${f(cam.x-cam.w/2)} ${f(cam.y-h/2)} ${f(cam.w)} ${f(h)}`);
 ACT.forEach((a,i)=>a(i===at&&!reduce.matches?u-.9:9));pencil();folk()}
/* going to a part leaves every earlier circle in place, so the sheet fills up as you read */
function go(i,user){if(user)rest=5;if(i===at&&!user)return;const from=at;at=i;u=0;if(i>=0)done=i;else if(from===5)done=6;else done=0;if(reduce.matches)u=9;
 steps.forEach((s,k)=>{s.classList.toggle('on',k===i);s.querySelector('button').setAttribute('aria-pressed',k===i)});mark();
 camA?.pause?.();const to=shot(i);if(kitA&&!reduce.matches&&!held)camA=kitA.animate(cam,{...to,duration:from<0||i<0?1500:1200,ease:'inOutQuint'});else{Object.assign(cam,to);if(held)u=9;draw()}run()}

let timers=[],live=[];
function mark(){timers.forEach(clearTimeout);timers=[];live.forEach(a=>a.hide());live=[];if(!notes||at<0)return;
 steps[at].querySelectorAll('.ec-m').forEach((m,k)=>{const a=m.note||=notes.annotate(m,{type:'underline',color:LIME,strokeWidth:2.4,padding:1,iterations:2,multiline:true,animationDuration:520,animate:!reduce.matches});live.push(a);timers.push(setTimeout(()=>a.show(),reduce.matches||held?0:1000*(START[at]+1.100+k*1.300)))})}

/* ---------- play, pause, choose ---------- */
function tick(n){raf=0;const d=clamp((n-prev)/1000,0,.1);prev=n;T+=d;u+=d;if(rest>0)rest-=d;
 /* beside the text the picture plays on by itself; above it, the text being read decides */
 if(!phone.matches&&rest<=0&&u>(at<0?WIDE:LEN)){go(at>=5?-1:at+1)}draw();run()}
function run(){const on=seen&&!held&&!reduce.matches&&!document.hidden;if(on&&!raf){prev=performance.now();raf=requestAnimationFrame(tick)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;if(held)camA?.pause?.();else if(camA&&!camA.completed)camA.play?.();run()});
steps.forEach((s,i)=>{const b=s.querySelector('button');b.disabled=false;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>go(i,true))});
svg.addEventListener('click',e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),i=CELL.findIndex(c=>p.x>c[0]&&p.x<c[0]+CW&&p.y>c[1]&&p.y<c[1]+CH);if(i===at||i<0)go(-1,true);else go(i,true)});
const read=new IntersectionObserver(es=>{if(!phone.matches||rest>4)return;for(const e of es)if(e.isIntersecting)go(steps.indexOf(e.target))},{rootMargin:'-58% 0px -30% 0px'});steps.forEach(s=>read.observe(s));
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;shape=w/h;camA?.pause?.();Object.assign(cam,shot(at));draw()}).observe(view);
document.addEventListener('visibilitychange',run);reduce.addEventListener('change',()=>{draw();run()});
new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;run()},{threshold:.2}).observe(view);
new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();
 import(here+'../start-scene/vendor/anime.esm.min.js').then(m=>{kitA=m}).catch(()=>{});
 import(here+'../people-scene/vendor/rough-notation.esm.js').then(m=>{notes=m;mark()}).catch(()=>{})},{rootMargin:'500px'}).observe(root);
root.classList.add('js');if(reduce.matches){done=6;u=9}draw();run();
window.__obEpd={go,seek(i,s){held=true;at=i;if(i>=0)done=i;Object.assign(cam,shot(i));u=s;run();draw()},cam,get at(){return at}};
})();
