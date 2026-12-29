/* OpenMaterials, "It takes more than a material": one wide scene with a laboratory, a pour and an office side by side. The camera shows
   all three, then moves to each in turn. Pointing at, focusing or pressing one of the three texts below sends the camera there, and on a
   phone the picture stays in view and follows the text being read. While a place is shown, the words it acts out are marked by hand.
   Figures, colours, hills and trees come from home-scene/scene.js, so it matches the other scenes. Anime.js (start-scene/vendor/) moves the
   camera and the sack; Rough Notation (vendor/, MIT, https://github.com/rough-stuff/rough-notation) draws the marks.
   Illustration only: the people, the declarations and the tests are not real, and no results are shown. */
(()=>{
const K=window.__obKitFirst,root=document.getElementById('peopleScene');if(!K||!root)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),{PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.pp-view'),svg=view.querySelector('svg'),btn=view.querySelector('.pausebtn'),cards=[...root.querySelectorAll('.pp-who>li')];
const TAU=2*Math.PI,GY=398,W=1320,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)};
let seed=47;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* each place acts for LEN seconds and ends as it began, so it can repeat without a jump */
const CX=[222,662,1100],LEN=7.4,INK='#123B32',LIME='#BDEB73';

/* ---------- props ---------- */
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const words=(x,y,s,t,c='#fff',a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`,mid='text-anchor="middle"';
const tick=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="8" fill="${LIME}" stroke="${INK}" stroke-width="1.6"/><path d="M-3.6 .3L-1 3L3.8 -2.8" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const bag=`<path d="M-15 -39Q-18 -20 -15 -2Q-14 0 -11 0H11Q14 0 15 -2Q18 -20 15 -39z" fill="url(#hs-white)"/><path d="M-15 -39L-13.5 -44H13.5L15 -39z" fill="#D8D4C2"/><path d="M-13 -41.5H13" stroke="#8D8673" stroke-width="1.2" stroke-dasharray="2.4 1.6"/><path d="M-16.2 -31H16.2V-13H-16.2z" fill="${INK}"/><path d="M0 -29L6 -22L0 -15L-6 -22z" fill="${LIME}"/><path d="M-11 -36Q-12.6 -20 -10.6 -4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
const bubble=(id,d,w,art)=>`<g id="pp-${id}"><path d="M${d*2} 0L${d*-3} -13H${d*9}z" fill="#fff"/><rect x="${-w/2}" y="-46" width="${w}" height="35" rx="11" fill="#fff" stroke="${INK}" stroke-opacity=".16"/><g transform="translate(0 -28.5)">${art}</g></g>`;
const OK=`<path d="M-9 0L-2.5 7L10 -7" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`;
/* a room cut away at the sides, drawn round its own middle, with a sign on the roof */
const E=196,room=(wall,art)=>`<path d="M${E} 402l84 -6l12 7l-90 4z" fill="url(#hs-cast)"/><path d="M${-E} 168H${E}V402H${-E}z" fill="url(#pp-${wall})"/><path d="M${-E} 366H${E}V402H${-E}z" fill="url(#pp-floor)"/><path d="M${-E} 365H${E}" stroke="#8FA097" stroke-width="3"/>${art}<path d="M${-E-14} 150H${E+14}V170H${-E-14}z" fill="#22322E"/><path d="M${-E} 170H${E}V178H${-E}z" fill="#22322E" opacity=".16"/><path d="M${-E-8} 168h14v236h-14zM${E-6} 168h14v236h-14z" fill="${G('paint')}"/>`;
const sign=(t,w,y=150)=>`<path d="M${-w/2+16} ${y}v-9M${w/2-16} ${y}v-9" stroke="#22322E" stroke-width="5"/><rect x="${-w/2}" y="${y-43}" width="${w}" height="36" rx="6" fill="${INK}"/><rect x="${-w/2+2.5}" y="${y-40.5}" width="${w-5}" height="31" rx="4" fill="none" stroke="${LIME}" stroke-width="1.4" opacity=".75"/>${words(0,y-18.4,19,t,'#fff',mid)}`;
const pane=(x,w)=>`<path d="M${x} 196h${w}v86h${-w}z" fill="url(#hs-sky)"/><path d="M${x} 262l${w*.24} -20l${w*.2} 12l${w*.26} -22l${w*.3} 18v32h${-w}z" fill="#8FB0AC"/>${fir(x+w*.3,281,40,1)}${fir(x+w*.74,281,32,0)}<path d="M${x} 196h${w}v86h${-w}z" fill="none" stroke="#fff" stroke-width="5"/><path d="M${x-5} 283h${w+10}v6h${-w-10}z" fill="#C4CEC6"/>`;
const wall=(x,y,w,h,t)=>`<path d="M${x-1} ${y}h${w+8}v${h+8}h${-w-8}z" fill="#0E2F28" opacity=".16"/><path d="M${x-4} ${y-4}h${w+8}v${h+8}h${-w-8}z" fill="#1B2825"/><path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#FDFCF6"/><path d="M${x} ${y}h${w}v22h${-w}z" fill="${INK}"/>${words(x+9,y+15.6,13,t)}`;

/* 1. the laboratory: a test plan on the wall, a press with a cylinder in it, and the results written down */
const PLAN=['Comparison mix','Test methods','What counts as a pass'];
const lab=room('cool',`${pane(148,34)}${wall(-182,186,164,92,'Test plan')}${PLAN.map((t,i)=>`<g transform="translate(0 ${221+i*21})">${words(-154,4.4,12,t,INK)}<circle cx="-167" r="7" fill="#fff" stroke="#A9B7B0" stroke-width="1.6"/><g id="pp-p${i}">${tick(0,0,.9)}</g></g>`).join('')}`);
const bench=`<path d="M-176 404L-62 398L-40 405H-170z" fill="url(#hs-cast)"/><path d="M-176 354H-64V402H-176z" fill="${G('paint')}"/><path d="M-182 346H-58V355H-182z" fill="${G('wood')}"/><path d="M-182 346H-58" stroke="#F3D6A8" stroke-width="1.8"/><path d="M-168 364h44v30h-44zM-116 364h44v30h-44z" fill="none" stroke="#12332D" stroke-opacity=".5" stroke-width="1.6"/><g transform="translate(-158 346)">${bag}</g>${[-122,-98,-74].map(x=>`<g transform="translate(${x} 346) scale(.8)">${K.cylinder()}</g>`).join('')}`;
const press=`<path d="M136 398L176 393L190 401L60 404z" fill="url(#hs-cast)"/><path d="M46 334h88v64h-88z" fill="${G('paint')}"/><path d="M46 334l6 -7h88l-6 7z" fill="#8DBDB2"/><path d="M134 334l6 -7v64l-6 7z" fill="#12332D"/><path d="M56 348h36v34h-36z" fill="none" stroke="#12332D" stroke-opacity=".6" stroke-width="1.6"/><path d="M100 348h26v17h-26z" fill="#0E211D"/><path id="pp-read" stroke="${LIME}" stroke-width="2.4" fill="none"/><circle cx="106" cy="375" r="3.4" fill="#D65A40"/><circle cx="118" cy="375" r="3.4" fill="${LIME}"/>
<path d="M54 246h11v82h-11zM115 246h11v82h-11z" fill="${G('steel')}"/><path d="M46 220h88v30h-88z" fill="${G('paint')}"/><path d="M46 220l6 -7h88l-6 7z" fill="#8DBDB2"/><path d="M134 220l6 -7v30l-6 7z" fill="#12332D"/><path d="M68 320h44v8h-44z" fill="${G('steel')}"/><g transform="translate(90 320)">${K.cylinder()}<path id="pp-crack" d="M-3 -29L1 -22L-4 -15L2 -9L-1 -1M1 -22L6 -17M-4 -15L-7 -11" fill="none" stroke="#2B3733" stroke-width="1.7" stroke-linejoin="round"/></g><path id="pp-ram" fill="${G('steel')}"/><path id="pp-plat" d="M68 256h44v9h-44z" fill="${G('steel')}"/>${times(5,i=>`<circle id="pp-dust${i}" fill="#C9CEC8"/>`)}`;

/* 2. the plant and the jobsite: a ready-mix truck pours, a mason floats the slab, and the lead talks with the producer */
const X0=-206,X1=-42,SF=384,SB=340,SD=34;
const slab=`<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#75694F"/>${times(22,()=>{const u=rnd();return`<circle cx="${f(rr(X0+6,X1-6)+SD*u)}" cy="${f(SF-4-(SF-SB-8)*u)}" r="${f(rr(1.2,2.8))}" fill="#A09376"/>`})}<path id="pp-wet" fill="#A9B1AC"/><path id="pp-sheen" fill="none" stroke="#E9EDE8" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>
<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${X1} ${SF}L${X1+SD} ${SB}v10L${X1} ${SF+12}z" fill="${PAL.wood[2]}"/><path d="M${X0-3} ${SF}H${X1}V${SF+12}H${X0-3}z" fill="${G('wood')}"/><path d="M${X0-3} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/>`;
const wheel=x=>`<g transform="translate(${x} -13)"><circle r="13" fill="#1C2321"/><circle r="6.6" fill="${G('steel')}"/><circle r="2" fill="#59645F"/></g>`;
const truck=`<path d="M-84 0Q0 -8 92 -1Q104 4 84 5H-84z" fill="url(#hs-cast)"/><path d="M-82 -24H76V-15H-82z" fill="#26302D"/>${wheel(-60)}${wheel(-30)}${wheel(56)}<path d="M-76 -20q4 -9 14 -9h36q10 0 13 9M40 -20q3 -9 16 -9t16 9" fill="none" stroke="#1C2321" stroke-width="3.4"/>
<path d="M36 -72Q36 -76 40 -76H60Q65 -76 68 -70L76 -48Q80 -47 80 -42V-20H36z" fill="${G('lime')}"/><path d="M53 -70H61L69 -50H53z" fill="#BFE3E6"/><path d="M53 -70h8l3 7l-9 12h-2z" fill="#fff" opacity=".5"/><path d="M36 -28H80" stroke="${PAL.lime[2]}" stroke-width="2"/><path d="M75 -36h5v7h-5z" fill="#FFF3CC"/>${K.magnet(50,-47,17,1)}<path d="M42 -48h6" stroke="${PAL.lime[2]}" stroke-width="2.4" stroke-linecap="round"/><path d="M-70 -24L-62 -62h6L-50 -24zM22 -24L26 -44h5L34 -24z" fill="#3B4643"/>
<g clip-path="url(#pp-drum)"><path d="M-80 -110H40V-24H-80z" fill="${G('white')}"/><g id="pp-stripe">${times(9,i=>`<path d="M${-118+i*24} -20Q${-100+i*24} -66 ${-82+i*24} -110h9Q${-91+i*24} -66 ${-109+i*24} -20z" fill="#2F665C"/>`)}</g><path d="M-80 -50Q-10 -30 40 -34V-20H-80z" fill="#173E37" opacity=".28"/><path d="M-70 -80Q-20 -100 24 -72" stroke="#fff" stroke-width="5" opacity=".55" fill="none"/></g>
<path d="M-90 -100H-60L-66 -84H-82z" fill="${G('steel')}"/><path d="M-90 -100h30" stroke="#fff" stroke-width="1.8"/><path d="M-82 -84L-86 -60h14l2 -14z" fill="#59645F"/><path d="M-78 -66L-128 -36L-125 -29L-73 -56z" fill="${G('steel')}"/><path d="M-78 -66L-128 -36" stroke="#fff" stroke-width="1.6"/>`;
const silo=(x,w,h)=>`<path d="M${x+5} 324v-40M${x+w-5} 324v-40" stroke="#4E5C57" stroke-width="5"/><path d="M${x} ${290-h}V280L${x+w/2-6} 304H${x+w/2+6}L${x+w} 280V${290-h}z" fill="${G('white')}"/><path d="M${x} ${290-h}Q${x+w/2} ${268-h} ${x+w} ${290-h}z" fill="${G('paint')}"/><path d="M${x} ${318-h}H${x+w}M${x} 262H${x+w}" stroke="#A9AFA6" stroke-width="1.6"/>`;
const site=`${fir(-214,324,128,1)}${fir(-186,322,92,0)}${silo(96,40,96)}${silo(142,40,82)}<path d="M92 226H186" stroke="#4E5C57" stroke-width="4"/>${slab}<g transform="translate(118 390) scale(1.24)">${truck}</g><path id="pp-pour" fill="#8F9893"/>`;

/* 3. the office: two declarations are read side by side, then a new one is put together */
const ROW=['Same unit','Same rules','Same stages'],leaf=(x,t)=>`<path d="M${x} 213h62v78h-62z" fill="#fff" stroke="#A9B7B0" stroke-width="1.4"/><path d="M${x} 213h62v15h-62z" fill="#CFE0D6"/>${words(x+31,224.4,10.5,t,INK,mid)}${[0,1,2].map(i=>`<path d="M${x+8} ${239+i*18}h${[46,38,43][i]}M${x+8} ${244.5+i*18}h${[30,34,24][i]}" stroke="#B4C2BA" stroke-width="2.4" stroke-linecap="round"/>`).join('')}`;
const office=room('warm',`${pane(-186,34)}${pane(152,34)}${wall(-104,184,208,116,'Can these two be compared?')}${leaf(-97,'EPD')}${leaf(35,'EPD')}${ROW.map((t,i)=>`<g id="pp-w${i}">${tick(0,241+i*18,.92)}</g>`).join('')}<g id="pp-lens"><circle r="17" fill="#fff" opacity=".28"/><path d="M11.6 11.6L25 25" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><circle r="16.4" fill="none" stroke="${INK}" stroke-width="4"/><path d="M-10 -5Q-7 -11 -1 -11.6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`);
const table=`<path d="M-98 402L116 396L150 403H-90z" fill="url(#hs-cast)"/><path d="M-86 362h9v38h-9zM77 362h9v38h-9z" fill="${G('wood')}"/><path d="M-94 335H94L105 357H-105z" fill="#D9B27F"/><path d="M-105 357H105V364H-105z" fill="${G('wood')}"/><path d="M-105 357H105" stroke="#F3D6A8" stroke-width="1.8"/><path d="M-66 351L-60 341H-26L-29 351zM30 351L33 341H66L70 351z" fill="#fff"/><path d="M-56 344H-34M-58 347.6H-38M38 344H60M38 347.6H54" stroke="#A9B7B0" stroke-width="1.2"/>`;
const fresh=`<g id="pp-new"><path d="M-27 -70H27V0H-27z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-27 -70H27V-53H-27z" fill="${LIME}"/>${words(0,-57.6,11,'Your EPD',INK,mid)}<path id="pp-lines" d="M-19 -42H19M-19 -33H12M-19 -24H17M-19 -15H4" pathLength="1" stroke="#7F918A" stroke-width="3" stroke-linecap="round" fill="none" stroke-dasharray="1"/></g>`;

/* ---------- people ---------- */
const P=[figure('ppa',-1,{skin:'s3',top:'coat',coat:1,sleeve:'coat',pants:'pants',cut:'long',hair:'#2A1C14'}),figure('ppb',-1,{skin:'s5',top:'coat',coat:1,sleeve:'coat',pants:'navy',glasses:1,glove:'nitrile',hair:'#9A9C98'}),
 figure('ppc',1,{skin:'s1',hat:1,sleeve:'navy',pants:'denim',boots:'rubber',belt:1,glove:'glove',hair:'#6B4526'}),figure('ppd',1,{skin:'s4',hat:1,sleeve:'shirt',pants:'khaki',beard:1,hair:'#17110E'}),figure('ppe',-1,{skin:'s2',hat:1,top:'lime',sleeve:'teal',pants:'pants',cut:'long',hair:'#1D1411'}),
 figure('ppf',1,{skin:'s2',top:'teal',sleeve:'teal',pants:'pants',cut:'long',glasses:1,hair:'#1A120E'}),figure('ppg',-1,{skin:'s1',top:'navy',sleeve:'navy',pants:'khaki',beard:1,hair:'#8A4F2A'})];

/* ---------- assembly. Gradients in the hidden drawing can't be used from here, so this scene keeps its own copies ---------- */
const kit=[...K.defs.querySelectorAll(':scope>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="pk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#pk-');
const lg=(id,a,b,v)=>`<linearGradient id="pp-${id}" ${v}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const turf=(x0,x1,y,s)=>{let o='';for(let x=x0;x<x1;x+=rr(12,38))o+=K.tuft(x,rr(y,y+8),s,['#7E9B62','#5F8056','#6F9059'][Math.floor(rnd()*3)]);return o};
const ROUTE=['M222 100C330 22 540 14 650 96','M690 96C800 14 1000 22 1096 100'];
svg.innerHTML=mine(`<defs>${lg('warm','#F6EFDD','#DDD9C6','x1="0" y1="0" x2="1" y2=".6"')}${lg('cool','#EEF3EC','#CBD9D2','x1="0" y1="0" x2="1" y2=".6"')}${lg('floor','#B9B5A2','#8F8C7C','x1="0" y1="0" x2="0" y2="1"')}<clipPath id="pp-drum"><path d="M-72 -84L-54 -90C-22 -102 16 -88 32 -64C36 -46 26 -32 8 -30C-20 -28 -54 -46 -74 -68z"/></clipPath>${kit}</defs>
<g id="pp-back"><path d="M-300 -60H${W+300}V340H-300z" fill="url(#hs-sky)"/><circle cx="330" cy="150" r="190" fill="url(#hs-sun)"/>${K.cloud(120,64,1.1)}${K.cloud(560,110,.8)}${K.cloud(930,58,1.2)}${K.cloud(1240,96,.8)}${[-300,300,900].map(x=>`<g transform="translate(${x} 26)">${K.peaks}</g>`).join('')}</g>
${[0,1].map(i=>`<g transform="translate(${i*K.hillP-60} 18)">${K.hills}</g>`).join('')}${[0,1].map(i=>`<g transform="translate(${i*K.midP-100} 14)">${K.midBase}${K.mids.map(m=>`<g transform="translate(${f(m[0])} 0)">${m[1].replace(/^<g transform="translate\([-\d.]+ /,'<g transform="translate(0 ')}</g>`).join('')}</g>`).join('')}
<path d="M-300 322H${W+300}V470H-300z" fill="url(#hs-gnd)"/>${times(260,()=>{const y=rr(338,424),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(-100,W+100))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`})}
${fir(8,326,120,0)}${fir(446,324,104,1)}${fir(874,324,118,1)}${fir(1312,326,126,1)}${turf(-20,W+20,421,1.2)}
<g id="pp-routes" fill="none" stroke-linecap="round">${ROUTE.map((d,i)=>`<path d="${d}" stroke="#fff" stroke-width="7" opacity=".7"/><path id="pp-go${i}" d="${d}" stroke="${INK}" stroke-width="3.4" stroke-dasharray="2 10"/>`).join('')}</g>
<g transform="translate(${CX[0]} 0)">${lab}${sign('Test it',104)}${P[1]}${press}${bench}${P[0]}${bubble('q0',-1,46,OK)}</g>
<g transform="translate(${CX[1]} 0)"><g id="pp-post"><path d="M-39 330V132M39 330V132" stroke="#22322E" stroke-width="5"/>${sign('Place it',110)}</g>${site}${P[2]}<g id="pp-float"></g>${P[4]}${P[3]}${bubble('q1',1,82,words(0,5,13.5,'Will it fit?',INK,mid))}${bubble('r1',-1,46,OK)}</g>
<g transform="translate(${CX[2]} 0)">${office}${sign('Document it',148)}${P[5]}${P[6]}${table}${fresh}${bubble('q2',-1,58,words(0,5.4,15,'EPD?',INK,mid))}${bubble('r2',-1,46,OK)}</g>
<g id="pp-fly">${bag}</g><g id="pp-note"><path d="M-13 -34H7L13 -28V0H-13z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-8 -22H8M-8 -15H8M-8 -8H3" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M-13 -34H2V-27H-13z" fill="${LIME}"/></g>`);
const el={};svg.querySelectorAll('[id^="pp-"]').forEach(e=>el[e.id.slice(3)]=e);
for(const n of'abcdefg'){const id='pp'+n,q=k=>svg.querySelector('#hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild}
for(const k of['ppf','ppg']){const d=FIG[k].d;FIG[k].el.t.insertAdjacentHTML('beforeend',`<path d="M${d} -49L${d*7} -36L${d*10} -46z" fill="#F7F7F2"/>`)}
FIG.ppb.el.tool.innerHTML=mine(`<g transform="scale(-1 1) rotate(-12)"><path d="M-4 -24h25v32h-25z" fill="#437778"/><path d="M-2 -21h21v27h-21z" fill="#fff"/><path d="M4 -26h9v5h-9z" fill="${G('steel')}"/><path d="M1 -15h15M1 -10h15M1 -5h10M1 0h13" stroke="#8FA097" stroke-width="1.6"/></g>`);
FIG.ppd.el.tool.innerHTML='<path d="M-7 -17h27v20h-27z" fill="#22322E"/><path d="M-5 -15h23v16h-23z" fill="#DCE8DD"/><path d="M-2 -11h12M-2 -7h17M-2 -3h9" stroke="#437778" stroke-width="1.8"/>';
FIG.ppg.el.tool.innerHTML=`<path d="M-20 -26h25v32h-25z" fill="#fff" stroke="#A9B7B0" stroke-width="1.2"/><path d="M-20 -26h25v8h-25z" fill="#CFE0D6"/><path d="M-16 -13h17M-16 -8h13M-16 -3h15" stroke="#A9B7B0" stroke-width="1.8"/>`;

/* ---------- movement ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'};
const pop=(e,x,y,t,a,b)=>{const p=clamp((t-a)/.35),q=clamp((b-t)/.25),s=Math.min(p<1?1-Math.pow(1-p,3)+.18*Math.sin(Math.PI*p):1,ease(q));show(e,s>.01);if(s>.01)e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`)};
const talk=(id,t,a,b)=>{const on=clamp((t-a)/.15)*clamp((b-t)/.15);FIG[id].m.setAttribute('ry',f(on*Math.max(0,.8+.8*Math.sin(t*15)+.6*Math.sin(t*23+1))))};
const hold=(id,h,r=0)=>place(FIG[id].el.tool,h[0],h[1],r),nod=(t,a,b)=>3.5*Math.sin((t-a)*7)*clamp((t-a)/.3)*clamp((b-t)/.3),during=(u,a,b,k=.5)=>ease((u-a)/k)*ease((b-u)/k);
const stand=(id,x,o)=>{const d=FIG[id].d;pose(id,{hip:[x,311],lean:2*d,head:0,hf:[x+12*d,334],hb:[x+4*d,336],ff:[x+12*d,GY],fb:[x-11*d,GY-2],...o})};
const marks=(k,u,at)=>at.forEach((a,i)=>{const s=clamp((u-a)/.3)*clamp((LEN-.35-u)/.3),b=s*(1+.3*Math.sin(Math.PI*s)*(u<a+1)),g=el[k+i];show(g,s>.01);if(!g.o){const m=/translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.firstElementChild.getAttribute('transform'));g.o=[+m[1],+m[2]]}const[x,y]=k==='p'?[-167,0]:[0,0],[X,Y]=k==='p'?[0,0]:g.o;g.setAttribute('transform',`translate(${f(x+X*(1-b))} ${f(y+Y*(1-b))}) scale(${b.toFixed(2)})`)});

function labScene(u){const w=(p,o=0)=>Math.sin(TAU*u/p+o);
 /* the plan is ticked line by line, the press comes down until the cylinder cracks, and the result is written down */
 marks('p',u,[.7,1.4,2.1]);
 const pt=during(u,.2,2.7),row=clamp((u-.5)/.7,0,2);talk('ppa',u,.3,2.4);
 stand('ppa',14,{lean:-2-3*pt,head:mix(0,3,pt)+nod(u,5.2,6.6),hf:[mix(0,-26,pt),mix(334,mix(256,284,row/2),pt)+2*pt*w(.7)],hb:[10,336]});
 const down=38*ease((u-2.3)/1.1)+1.5*clamp((u-3.4)/.6)-39.5*ease((u-5.4)/.9),y=Math.max(0,down)*.61,br=u>4&&u<LEN-.5,hit=u-4;
 el.plat.setAttribute('transform',`translate(0 ${f(y)})`);el.ram.setAttribute('d',`M79 248h22v${f(8+y)}h-22z`);show(el.crack,br);
 const l=u<4?ease((u-3)/1):ease((LEN-.5-u)/.5);el.read.setAttribute('d',`M103 361L108 ${f(361-2*l)}L113 ${f(361-6*l)}L118 ${f(361-9*l)}L123 ${f(361-10*l)}`);
 for(let i=0;i<5;i++){const e=el['dust'+i],p=hit/.9,on=p>0&&p<1;show(e,on);if(on){e.setAttribute('cx',f(90+(i-2)*(6+13*p)));e.setAttribute('cy',f(306+4*(i%2)-10*p));e.setAttribute('r',f(2+6*p));e.setAttribute('opacity',f(.75*(1-p)*10)/10)}}
 const wr=during(u,4.4,6.3,.35),b=[150,304];hold('ppb',[b[0]+3,b[1]+4]);
 stand('ppb',172+.5*w(LEN/2),{head:mix(1,-9,wr)-3*clamp(hit/.1)*Math.exp(-3*Math.max(0,hit)),hf:[b[0]-5+2.6*wr*w(LEN/20),b[1]-3+wr*w(LEN/9)],hb:[b[0]+5,b[1]+8]});
 pop(el.q0,164,226,u,5.3,6.9)}

function siteScene(u,T){const w=(p,o=0)=>Math.sin(TAU*u/p+o);
 /* the drum turns, concrete fills the form, and the float smooths it; at the end the form is empty again behind a quick fade */
 el.stripe.setAttribute('transform',`translate(${f(T*14%24)} 0)`);
 const fill=ease(u/3.2),out=ease((LEN-u)/.5),x=mix(X1,X0,fill),q=v=>[mix(x,X1,v)],wob=2*Math.sin(u*5)*(1-fill);
 el.wet.setAttribute('d',`M${f(x+wob)} ${SF}H${X1}L${X1+SD} ${SB}H${f(x+SD-wob)}Q${f(x+SD*.5-9*(1-fill))} ${f((SF+SB)/2)} ${f(x+wob)} ${SF}z`);el.wet.setAttribute('opacity',f(out*10)/10);
 const on=clamp(u/.25)*clamp((3.3-u)/.25);show(el.pour,on>.02);const z=[-40,346],wd=5.5*on;el.pour.setAttribute('d',`M${z[0]-wd*.6} ${z[1]}Q${z[0]-9} ${z[1]+7} ${z[0]-12-wd} 372Q${z[0]-10} 377 ${z[0]+wd-6} 372Q${z[0]-1} ${z[1]+9} ${z[0]+wd*.6} ${z[1]+3}z`);
 const go=u<2.4?0:.5-.5*Math.cos(TAU*(u-2.4)/2.5),in_=ease((u-1.8)/.6)*ease((LEN-u)/.5),fx=mix(-150,mix(-118,-66,go),in_),fy=mix(366,360,in_),h1=[mix(-178,-158,go*in_),mix(316,308,go*in_)],h2=[h1[0]-20,h1[1]-9];
 el.sheen.setAttribute('d',u>2.6?times(4,i=>`M${f(mix(-172,-168,i/3)+i*7)} ${375-i*9}h${f(clamp((u-2.6-i*.2)/1.6)*86)}`):'');el.sheen.setAttribute('opacity',f(out*7)/10);
 el.float.innerHTML=`<path d="M${f(h2[0]-10)} ${f(h2[1]-5)}L${f(fx)} ${f(fy-3)}" stroke="#6C7976" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(h2[0]-10)} ${f(h2[1]-5.8)}L${f(fx)} ${f(fy-3.8)}" stroke="#F2F6F5" stroke-width="1.2" stroke-linecap="round"/><path d="M${f(fx-20)} ${f(fy+5)}L${f(fx-2)} ${f(fy-9)}H${f(fx+10)}L${f(fx-7)} ${f(fy+5)}z" fill="#D5DCDA" stroke="#6C7976" stroke-width="1.2"/><path d="M${f(fx-20)} ${f(fy+5)}H${f(fx-7)}v2.4H${f(fx-20)}z" fill="#6C7976"/>`;
 pose('ppc',{hip:[mix(-206,-194,go*in_),312],lean:mix(3,11,go*in_),head:mix(4,-2,go*in_),hf:h1,hb:h2,ff:[-184,GY+8],fb:[-216,GY+6]});
 /* the lead asks, the producer answers with a hand toward the truck */
 talk('ppd',u,.6,2.2);talk('ppe',u,2.8,4.6);const t=[52,322],ans=during(u,2.7,4.9);hold('ppd',[t[0]-6,t[1]+2]);
 stand('ppd',24+.4*w(LEN/2),{hip:[24+.4*w(LEN/2),326],lean:3,head:nod(u,3,4.6)+1-6*during(u,5,6.8),hf:[t[0]+2-3*during(u,5,6.8,.3)*Math.abs(w(.74)),t[1]+3],hb:[t[0]-4,t[1]+6],ff:[36,GY+16],fb:[12,GY+14]});
 stand('ppe',122+.5*w(LEN/2,1),{hip:[122+.5*w(LEN/2,1),325],lean:-2-2*ans,head:nod(u,.9,2.2),hf:[mix(108,92,ans),mix(348,308,ans)+3*ans*w(.92)],hb:[mix(116,108,ans),mix(351,326,ans)-2*ans*w(1.1)],ff:[110,GY+16],fb:[134,GY+14]});
 pop(el.q1,30,244,u,.4,2.5);pop(el.r1,116,244,u,3.2,5.2)}

function officeScene(u){const w=(p,o=0)=>Math.sin(TAU*u/p+o);
 /* someone brings a request; the lens checks the two row by row; then a new declaration is written */
 marks('w',u,[2,2.9,3.8]);const y=mix(241,277,clamp((u-1.9)/1.9)),s=during(u,1,4.7,.6),lx=mix(78,mix(-66,66,.5-.5*Math.cos(TAU*(u-1.4)/1.8)),s);place(el.lens,mix(120,lx,s),mix(316,y,s));show(el.lens,s>.02);el.lens.setAttribute('opacity',s.toFixed(2));
 talk('ppg',u,.4,1.5);talk('ppf',u,2,4);const pt=during(u,1.7,4.6),wr=during(u,4.8,6.7,.4);
 stand('ppf',-142+.4*w(LEN/2),{lean:2+2*pt+3*wr,head:nod(u,.6,1.6)+4*wr,hf:[mix(mix(-128,-112,pt),-104,wr),mix(mix(334,272,pt),332,wr)+2*(pt+wr)*w(.74)],hb:[-138,336]});
 const g=[122,308];hold('ppg',[g[0],g[1]+2]);stand('ppg',146+.4*w(LEN/3),{lean:-3,head:nod(u,2.4,4)-1,hf:[g[0]+2,g[1]+4],hb:[g[0]+8,g[1]+7]});
 const n=clamp((u-4.7)/.4)*clamp((LEN-.2-u)/.3),k=n*(1+.12*Math.sin(Math.PI*n));show(el.new,n>.01);el.new.setAttribute('transform',`translate(-64 350) scale(${k.toFixed(3)})`);el.lines.setAttribute('stroke-dashoffset',f((1-clamp((u-5)/1.3))*100)/100);
 pop(el.q2,140,226,u,.3,1.9);pop(el.r2,140,226,u,5.6,7)}
const PLAY=[labScene,siteScene,officeScene];

/* ---------- the camera ---------- */
const cam={x:W/2,w:W,p:0},reduce=matchMedia('(prefers-reduced-motion: reduce)');let shape=3.3,at=-1,auto=true,held=false,near=false,seen=false,raf=0,prev=0,left=3.4,T=0,kitA=null,notes=null,camA=null;
const clock=[2.2,.8,5];/* the three places start at different moments, so the wide view is never still */
const wide=()=>shape>2.4,shot=i=>i<0?{x:W/2,w:W}:{x:CX[i],w:Math.max(424,268*shape)};
const frame=()=>{const h=cam.w/shape,x=clamp(cam.x-cam.w/2,-8,W+8-cam.w);svg.setAttribute('viewBox',`${f(x)} ${f(430-h)} ${f(cam.w)} ${f(h)}`)};
/* what travels between the places: the sack from the lab to the pour, then the field record to the office */
function fly(){const p=cam.p%2,i=p<1?0:1,q=ease((p%1)*1.15),e=[el.fly,el.note],path=el['go'+i],on=!reduce.matches;e.forEach((g,k)=>show(g,on&&k===i&&q<.999));if(!on)return;const L=path.L||=path.getTotalLength(),a=path.getPointAtLength(L*q);e[i].setAttribute('transform',`translate(${f(a.x)} ${f(a.y+10)}) rotate(${f(8*Math.sin(p*9))})`);for(const k of[0,1])el['go'+k].setAttribute('stroke-dashoffset',f(-T*9))}
function draw(){frame();el.post.setAttribute('opacity',clamp((cam.w-900)/300).toFixed(2));const x0=cam.x-cam.w/2-240,x1=cam.x+cam.w/2+240;CX.forEach((c,i)=>{if(c>x0&&c<x1)PLAY[i](reduce.matches?[4.9,4.2,6.2][i]:clock[i],T)});fly()}
function go(i,user){if(user)left=9;else left=i<0?4:LEN-.2;if(i===at)return;at=i;if(i>=0&&!reduce.matches)clock[i]=0;
 cards.forEach((c,k)=>{c.classList.toggle('on',k===i);c.querySelector('button').setAttribute('aria-pressed',k===i)});mark();
 const to=shot(i);camA?.pause?.();if(kitA&&!reduce.matches&&!held)camA=kitA.animate(cam,{...to,duration:1500,ease:'inOutQuint'});else{Object.assign(cam,to);draw()}run()}

/* ---------- hand-drawn marks: each phrase is underlined when the place acts it out ---------- */
const marksOf=cards.map(c=>[...c.querySelectorAll('.pp-m')]);let timers=[],live=[];
function mark(){timers.forEach(clearTimeout);timers=[];live.forEach(a=>a.hide());live=[];if(!notes||at<0)return;
 marksOf[at].forEach(m=>{const a=m.note||=notes.annotate(m,{type:'underline',color:LIME,strokeWidth:2.4,padding:1,iterations:2,multiline:true,animationDuration:520,animate:!reduce.matches});live.push(a);timers.push(setTimeout(()=>a.show(),reduce.matches||held?0:900+1000*m.dataset.at))})}

/* ---------- play, pause, choose ---------- */
function tick_(n){raf=0;const d=clamp((n-prev)/1000,0,.1);prev=n;T+=d;for(let i=0;i<3;i++)clock[i]=(clock[i]+d)%LEN;cam.p+=d/3.4;
 if((left-=d)<=0&&auto)go(at>=2?(wide()?-1:0):at+1);else if(left<=0&&!auto)left=1;draw();run()}
function run(){const on=seen&&!held&&!reduce.matches&&!document.hidden;if(on&&!raf){prev=performance.now();raf=requestAnimationFrame(tick_)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;if(held)camA?.pause?.();else if(camA&&!camA.completed)camA.play?.();run()});
const phone=matchMedia('(max-width:820px)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
cards.forEach((c,i)=>{c.querySelector('button').addEventListener('click',()=>go(i,true));
 let t;c.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||phone.matches)return;t=setTimeout(()=>{auto=false;go(i,true)},160)});c.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;clearTimeout(t);auto=true;left=Math.min(left,2.5)})});
/* pressing a place in the picture goes there; pressing it again goes back out */
svg.addEventListener('click',e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),i=CX.findIndex(c=>Math.abs(c-p.x)<220);if(i>=0)go(i===at&&wide()?-1:i,true)});
/* on a phone the picture stays at the top and follows the text that is being read */
const read=new IntersectionObserver(es=>{if(!phone.matches)return;for(const e of es)if(e.isIntersecting)go(cards.indexOf(e.target),true)},{rootMargin:'-58% 0px -30% 0px'});cards.forEach(c=>read.observe(c));
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;shape=w/h;if(!wide()&&at<0)go(0);else{camA?.pause?.();Object.assign(cam,shot(at));draw()}}).observe(view);
document.addEventListener('visibilitychange',run);reduce.addEventListener('change',()=>{draw();run()});
new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;run()},{threshold:.2}).observe(view);
new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();
 import(here+'../start-scene/vendor/anime.esm.min.js').then(m=>{kitA=m}).catch(()=>{});
 import(here+'vendor/rough-notation.esm.js').then(m=>{notes=m;mark();const h=document.querySelector('#partners .pp-h');if(h)new IntersectionObserver((q,b)=>{if(q.some(e=>e.isIntersecting)){b.disconnect();m.annotate(h,{type:'underline',color:'#7FA947',strokeWidth:3,padding:2,iterations:2,multiline:true,animationDuration:900,animate:!reduce.matches}).show()}},{threshold:1}).observe(h)}).catch(()=>{})},{rootMargin:'500px'}).observe(root);
root.classList.add('js');cards.forEach(c=>c.querySelector('button').disabled=false);draw();run();
window.__obPeople={go,seek(i,u){held=true;run();clock[i]=u;draw()},cam,clock};
})();
