/* OpenSCM page, top: a 32 s loop of how OpenBatch works with someone who makes an SCM. The maker tests the material in the lab,
   hands it and the lab results to OpenBatch, a crew places and finishes it on a jobsite, what the crew noticed goes back to the maker,
   and the lab tests and the field test are joined in one report that others can read.
   The camera travels from one scene to the next and back round to the start without a cut. The buttons name each scene and jump to it.
   Figures, the pickup, colours, hills and trees come from home-scene/scene.js, so it matches the other scenes.
   Illustration only: the people and the material are not real, and no strengths, times or other results are shown.
   Reduced motion shows one still picture for each button. */
(()=>{
const K=window.__obKit,B=window.__obBreak,root=document.getElementById('scmScene');if(!K||!B||!root)return;
const {PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.as-view'),svg=view.querySelector('svg'),tabs=[...root.querySelectorAll('.as-tabs button')],btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=398,W=448,H=280,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)};
let seed=71;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* five scenes, STEP apart. Hills and distant trees move at fractions of the camera's speed that line up again after one lap. */
const N=5,STEP=640,LEN=N*STEP,SHOT=6.4,MOVE=1.4,LOOP=SHOT*N,STILL=[4.4,8.4,17,23.6,30.2],CX=[0,1,2,3,4].map(i=>230+i*STEP),HILL=K.hillP/LEN,MID=K.midP/LEN;
const INK='#123B32',LIME='#BDEB73',st=`fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;

/* ---------- props ---------- */
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const shadow=(x,y,w)=>`<path d="M${x} ${y}q${w*.3} -7 ${w} -2q${w*.05} 5 ${-w*.15} 6q${-w*.5} 3 ${-w*.85} -4z" fill="url(#hs-cast)"/>`;
const mug=(x,y,c)=>`<path d="M${x} ${y-10}h9v9q-4.5 2 -9 0z" fill="${c}"/><path d="M${x+9} ${y-8}q5 0 4 4t-4 2" fill="none" stroke="${c}" stroke-width="1.8"/><ellipse cx="${x+4.5}" cy="${y-10}" rx="4.5" ry="1.3" fill="#4A2F20"/>`;
const words=(x,y,s,t,c='#fff',a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`;
const tick=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="8" fill="${LIME}" stroke="${INK}" stroke-width="1.6"/><path d="M-3.6 .3L-1 3L3.8 -2.8" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const paper=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L5 -9H29L26 0z" fill="#fff"/><path d="M7 -6.4H24M6 -3.6H22" stroke="#A9B7B0" stroke-width="1.1"/></g>`;
const bubble=(id,d,art)=>`<g id="sm-${id}"><path d="M${d*2} 0L${d*-3} -13H${d*9}z" fill="#fff"/><rect x="-23" y="-48" width="46" height="37" rx="11" fill="#fff" stroke="${INK}" stroke-opacity=".16"/><g transform="translate(0 -29.5)">${art}</g></g>`;
/* the material: a paper sack, standing on its own middle. It turns up in every scene */
const bag=`<path d="M-15 -39Q-18 -20 -15 -2Q-14 0 -11 0H11Q14 0 15 -2Q18 -20 15 -39z" fill="url(#hs-white)"/><path d="M-15 -39L-13.5 -44H13.5L15 -39z" fill="#D8D4C2"/><path d="M-13 -41.5H13" stroke="#8D8673" stroke-width="1.2" stroke-dasharray="2.4 1.6"/><path d="M-16.2 -31H16.2V-13H-16.2z" fill="${INK}"/>${words(0,-17.6,11,'SCM',LIME,'text-anchor="middle"')}<path d="M-11 -36Q-12.6 -20 -10.6 -4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
const sack=(x,y,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${bag}</g>`;
/* pictures for the speech bubbles */
const PAGE=`<path d="M-9 -11H4L9 -6V11H-9z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-5 -2H5M-5 2.5H5M-5 7H1" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
const TRUCK=`<path d="M-14 -5H4V6H-14z" fill="${LIME}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 -1H10L14 3V6H4z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="-8" cy="7" r="3.2" fill="${INK}"/><circle cx="8" cy="7" r="3.2" fill="${INK}"/>`;
const TROWEL=`<path d="M-14 6H12L14 9H-14z" fill="${LIME}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-5 6V0M5 6V0" ${st}/><path d="M-9 -2H9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
const IDEA=`<path d="M-4 5Q-9 1 -8 -4A8 8 0 0 1 8 -4Q9 1 4 5z" fill="${LIME}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-3.4 8.6H3.4M-1.6 12H1.6" ${st}/>`;
const OK=`<path d="M-9 0L-2.5 7L10 -7" ${st.replace('2.6','3.6')}/>`;
const SHARE=`<path d="M-6 1L7 -7M-6 1L7 8" ${st}/><circle cx="-7" cy="1" r="4.4" fill="${LIME}" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="-7" r="4.4" fill="${LIME}" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="8" r="4.4" fill="${LIME}" stroke="${INK}" stroke-width="2"/>`;

/* ---------- rooms, drawn round their own middle and cut away at the sides ---------- */
const E=236,room=(wall,art)=>`${shadow(E,402,84)}<path d="M${-E} 168H${E}V402H${-E}z" fill="url(#sm-${wall})"/><path d="M${-E} 366H${E}V402H${-E}z" fill="url(#sm-floor)"/><path d="M${-E} 365H${E}" stroke="#8FA097" stroke-width="3"/>${art}<path d="M${-E-14} 150H${E+14}V170H${-E-14}z" fill="#22322E"/><path d="M${-E} 170H${E}V178H${-E}z" fill="#22322E" opacity=".16"/><path d="M${-E-8} 168h14v236h-14zM${E-6} 168h14v236h-14z" fill="${G('paint')}"/>`;
const pane=(x,w)=>`<path d="M${x} 196h${w}v86h${-w}z" fill="url(#hs-sky)"/><path d="M${x} 262l${w*.24} -20l${w*.2} 12l${w*.26} -22l${w*.3} 18v32h${-w}z" fill="#8FB0AC"/>${fir(x+w*.24,281,42,1)}${fir(x+w*.72,281,34,0)}<path d="M${x} 196h${w}v86h${-w}zM${x+w/2} 196v86" fill="none" stroke="#fff" stroke-width="5"/><path d="M${x-6} 283h${w+12}v6h${-w-12}z" fill="#C4CEC6"/>`;
const frame=(x,y,w,h)=>`<path d="M${x-4} ${y-4}h${w+8}v${h+8}h${-w-8}z" fill="#0E2F28" opacity=".16" transform="translate(3 4)"/><path d="M${x-4} ${y-4}h${w+8}v${h+8}h${-w-8}z" fill="#1B2825"/>`;
const chair=(x,d)=>`<g transform="translate(${x} 0) scale(${d} 1)"><path d="M-18 362L-24 308" stroke="#2B3B37" stroke-width="6" stroke-linecap="round"/><path d="M-20 362H20" stroke="#33473F" stroke-width="8" stroke-linecap="round"/><path d="M0 366V390M-15 398L0 389L15 398" fill="none" stroke="#3B4643" stroke-width="4" stroke-linecap="round"/></g>`;
const table=`<path d="M-98 402L116 396L150 403H-90z" fill="url(#hs-cast)"/><path d="M-86 362h9v38h-9zM77 362h9v38h-9z" fill="${G('wood')}"/><path d="M-94 333H94L105 357H-105z" fill="#D9B27F"/><path d="M-105 357H105V364H-105z" fill="${G('wood')}"/><path d="M-105 357H105" stroke="#F3D6A8" stroke-width="1.8"/>`;
const shelfOf=(x,y,w,items)=>`<path d="M${x} ${y}h${w}v5h${-w}z" fill="${G('wood')}"/><path d="M${x} ${y+5}h${w}v5h${-w}z" fill="#2B3B37" opacity=".15"/>${items}`;
/* a wall screen: the outline, the dark bar and its title, in place of (x, y) and w wide */
const wall=(x,y,w,h,t)=>`${frame(x,y,w,h)}<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#FDFCF6"/><path d="M${x} ${y}h${w}v21h${-w}z" fill="${INK}"/>${words(x+9,y+15,12,t)}`;

/* 1. Lab work: the maker weighs out the material, a cylinder is pressed, and the tests are ticked off */
const jar=(x,y,c)=>`<path d="M${x-7} ${y-19}h14v17q0 2 -2 2h-10q-2 0 -2 -2z" fill="#E8F1EE" opacity=".95"/><path d="M${x-7} ${y-11}q7 -3 14 0v9q0 2 -2 2h-10q-2 0 -2 -2z" fill="${c}"/><path d="M${x-8} ${y-23}h16v5h-16z" fill="#33473F"/>`;
const TEST=['Chemistry','Fineness','Strength'];
const lab=room('cool',`${shelfOf(-222,214,78,jar(-208,214,'#D9D3C3')+jar(-188,214,'#8F8B84')+jar(-168,214,'#C98F63'))}${pane(158,62)}
${wall(-112,184,124,92,'Lab tests')}${TEST.map((t,i)=>`<g transform="translate(0 ${219+i*22})">${words(-102,4.3,12,t,INK)}${i<2?'<path d="M-112 11H12" stroke="#DDE3DB" stroke-width="1.2"/>':''}<circle cx="-3" r="7" fill="#fff" stroke="#A9B7B0" stroke-width="1.6"/><g id="sm-k${i}">${tick(-3,0,.9)}</g></g>`).join('')}`);
const bench=`<path d="M-128 404L28 398L56 405H-120z" fill="url(#hs-cast)"/><path d="M-124 354H16V402H-124z" fill="${G('paint')}"/><path d="M-130 346H22V355H-130z" fill="${G('wood')}"/><path d="M-130 346H22" stroke="#F3D6A8" stroke-width="1.8"/><path d="M-114 364h54v30h-54zM-48 364h54v30h-54z" fill="none" stroke="#12332D" stroke-opacity=".5" stroke-width="1.6"/>
<path d="M-66 340h40v6h-40z" fill="#33473F"/><path d="M-62 336h32v4h-32z" fill="${G('steel')}"/><path d="M-60 326Q-46 340 -32 326z" fill="#E8F1EE"/><ellipse cx="-46" cy="326" rx="14" ry="2.6" fill="#F7FAF8"/><path id="sm-heap" fill="#CFC6B2"/>${sack(0,346)}${jar(-108,346,'#D9D3C3')}`;
const press=`<path d="M136 398L176 393L196 401L60 404z" fill="url(#hs-cast)"/><path d="M46 334h88v64h-88z" fill="${G('paint')}"/><path d="M46 334l6 -7h88l-6 7z" fill="#8DBDB2"/><path d="M134 334l6 -7v64l-6 7z" fill="#12332D"/><path d="M56 348h36v34h-36z" fill="none" stroke="#12332D" stroke-opacity=".6" stroke-width="1.6"/><path d="M100 348h26v17h-26z" fill="#0E211D"/><path id="sm-read" stroke="${LIME}" stroke-width="2.4" fill="none"/><circle cx="106" cy="375" r="3.4" fill="#D65A40"/><circle cx="118" cy="375" r="3.4" fill="${LIME}"/>
<path d="M54 246h11v82h-11zM115 246h11v82h-11z" fill="${G('steel')}"/><path d="M46 220h88v30h-88z" fill="${G('paint')}"/><path d="M46 220l6 -7h88l-6 7z" fill="#8DBDB2"/><path d="M134 220l6 -7v30l-6 7z" fill="#12332D"/><path d="M68 320h44v8h-44z" fill="${G('steel')}"/><g transform="translate(90 320)">${K.cylinder()}<g id="sm-crack">${B.art(7.5,30)}</g></g><path id="sm-ram" fill="${G('steel')}"/><path id="sm-plat" d="M68 256h44v9h-44z" fill="${G('steel')}"/>`;

/* 2. Handoff: the maker's store on the left, and the pickup waiting. The pickup is drawn apart, because it drives on to the jobsite */
const store=`${shadow(-104,401,70)}<path d="M-236 186H-104V400H-236z" fill="url(#sm-warm)"/>${times(5,i=>`<path d="M${-214+i*24} 186V400" stroke="#B9B39C" stroke-width="1.4"/>`)}<path d="M-222 246H-130V400H-222z" fill="#2B3B37"/><path d="M-222 246H-130V278H-222z" fill="${G('steel')}"/>${times(4,i=>`<path d="M-222 ${253+i*7}H-130" stroke="#6C7976" stroke-width="1.2"/>`)}<path d="M-232 200H-112V228H-232z" fill="${INK}"/>${words(-172,218.6,13,'SCM maker','#fff','text-anchor="middle"')}<path d="M-250 170H-92L-98 188H-250z" fill="url(#hs-roof)"/>
<path d="M-224 388h84v5h-84zM-218 393h9v7h-9zM-186 393h9v7h-9zM-154 393h9v7h-9z" fill="${G('wood')}"/>${sack(-204,388)}${sack(-170,388)}${sack(-187,346,1,-2)}`;
const borrow=id=>document.querySelector('#homeScene #hs-'+id).innerHTML.replace(/id="hs-/g,'id="sm-');
const pickup=`<g id="sm-truck">${borrow('tb')}${sack(92,-46,1.3)}${sack(58,-46,1.3)}<g id="sm-laid">${sack(24,-46,1.3)}</g>${borrow('tf')}</g>`;

/* 3. Field trial: a crew floats a slab made with the material, and what happens goes into the record */
const X0=-196,X1=140,SF=382,SB=336,SD=42,wood=PAL.wood[2];
const slab=`<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#AEB6B1"/><path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="url(#sm-wet)"/>${times(24,()=>{const u=rnd(),x=rr(X0+14,X1-50)+SD*u,y=SF-(SF-SB)*u;return`<path d="M${f(x)} ${f(y)}q16 -4 34 0" fill="none" stroke="${rnd()<.6?'#E9EDE8':'#828B86'}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`})}
<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${wood}" stroke-width="4"/><path d="M${X0+SD} ${SB-2}H${X1+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${X1} ${SF}L${X1+SD} ${SB}v11L${X1} ${SF+13}z" fill="${wood}"/>
<path d="M${X0-3} ${SF}H${X1}V${SF+13}H${X0-3}z" fill="${G('wood')}"/><path d="M${X0-3} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/>${times(4,i=>`<path d="M${X0+26+i*88} ${SF}h7v24h-7z" fill="${G('wood')}"/>`)}`;

/* a list that opens from the tablet, like a large speech bubble */
const NOTE=['Placing','Finishing','Setting'];
const notes=`<g id="sm-notes"><path d="M0 0L-15 -17H5z" fill="#fff"/><rect x="-104" y="-104" width="122" height="88" rx="10" fill="#fff" stroke="${INK}" stroke-opacity=".16"/><path d="M-104 -83V-94Q-104 -104 -94 -104H8Q18 -104 18 -94V-83z" fill="${INK}"/>${words(-94,-89.4,12,'Field record')}${NOTE.map((t,i)=>`<g transform="translate(0 ${-70+i*20})">${words(-94,4.3,12,t,INK)}<circle cx="4" r="7" fill="#fff" stroke="#A9B7B0" stroke-width="1.6"/><g id="sm-n${i}">${tick(4,0,.9)}</g></g>`).join('')}</g>`;

/* 4. Feedback: the finisher tells the maker how it went. The marks slide without numbers: this is not a result */
const back=room('warm',`${pane(-222,66)}${pane(156,62)}${wall(-76,184,152,104,'From the crew')}${NOTE.map((t,i)=>`<g transform="translate(0 ${219+i*18})">${words(-66,4.3,12,t,INK)}<path d="M8 0H64" stroke="#C4CEC6" stroke-width="4" stroke-linecap="round"/><circle id="sm-f${i}" r="5.4" fill="#fff" stroke="${INK}" stroke-width="2.6"/></g>`).join('')}<g id="sm-next"><path d="M-76 267H76V288H-76z" fill="${LIME}"/>${words(0,281.6,12,'What to change next',INK,'text-anchor="middle"')}</g>`);

/* 5. Share it: the lab tests and the field test meet as the two halves of one report */
const half=(x,t,art)=>`<path d="M${x} 210h70v68h-70z" fill="#fff" stroke="#A9B7B0" stroke-width="1.4"/>${words(x+35,224,11.5,t,INK,'text-anchor="middle"')}${art}<path d="M${x+10} 266h50M${x+10} 272h34" stroke="#C4CEC6" stroke-width="2.6" stroke-linecap="round"/>`;
const share=room('cool',`${pane(-226,52)}${pane(178,46)}${wall(-80,182,160,104,'One shared report')}<g id="sm-hl">${half(-70,'Lab tests',`<g transform="translate(-35 259) scale(.86)">${K.cylinder()}</g>`)}</g><g id="sm-hr">${half(0,'Field test',`<path d="M8 256L18 236H60L50 256z" fill="#C9CEC8"/><path d="M8 256H50V261H8zM50 256L60 236V241L50 261z" fill="#8E9691"/><path d="M58 229L36 246" stroke="#6C7976" stroke-width="2.4" stroke-linecap="round"/><path d="M27 249L33 243H42L36 249z" fill="#F2F6F5" stroke="#6C7976" stroke-width="1.2"/>`)}</g>
<path id="sm-ring" d="M-70 210H70V278H-70z" fill="none" stroke="${LIME}" stroke-width="4" stroke-linejoin="round"/><g id="sm-join">${tick(0,0,1.25)}</g>`);
const sheet=i=>`<g id="sm-d${i}"><path d="M-9 -11H9V11H-9z" fill="#fff" stroke="${INK}" stroke-width="1.6"/><path d="M-9 -11H0V-1H-9z" fill="#B4CDC8"/><path d="M0 -11H9V-1H0z" fill="${LIME}"/><path d="M-5.4 3.4H5.4M-5.4 7H2" stroke="#7F918A" stroke-width="1.7"/></g>`;

/* ---------- people. The maker, the OpenBatch lead and the finisher look the same in every scene they are in ---------- */
const MAKER={skin:'s3',top:'rust',sleeve:'rust',pants:'pants',cut:'long',hair:'#2A1C14'},LEAD={skin:'s4',hat:1,sleeve:'shirt',pants:'khaki',beard:1,hair:'#17110E'},MASON={skin:'s1',hat:1,sleeve:'navy',pants:'denim',boots:'rubber',belt:1,hair:'#6B4526'};
const P={
 a:figure('sma',1,{...MAKER,top:'coat',coat:1,sleeve:'coat',glove:'nitrile'}),
 b:figure('smb',-1,{skin:'s5',top:'coat',coat:1,sleeve:'coat',pants:'navy',glasses:1,hair:'#9A9C98'}),
 c:figure('smc',1,MAKER),d:figure('smd',-1,LEAD),
 e:figure('sme',1,{skin:'s2',hat:1,sleeve:'teal',pants:'pants',glove:'glove',hair:'#1D1411'}),
 g:figure('smg',1,{...MASON,glove:'glove'}),h:figure('smh',-1,LEAD),i:figure('smi',-1,{...MAKER,top:'lime',hat:1}),
 j:figure('smj',1,LEAD),k:figure('smk',-1,MASON),l:figure('sml',1,MAKER),
 m:figure('smm',-1,{skin:'s5',top:'navy',sleeve:'navy',pants:'khaki',glasses:1,hair:'#9A9C98'}),
 n:figure('smn',1,LEAD),o:figure('smo',1,MAKER),
 p:figure('smp',-1,{skin:'s2',top:'teal',sleeve:'teal',pants:'pants',cut:'long',glasses:1,hair:'#1A120E'}),
 q:figure('smq',-1,{skin:'s1',top:'navy',sleeve:'navy',pants:'khaki',beard:1,hair:'#8A4F2A'}),
 r:figure('smr',-1,{skin:'s4',hat:1,sleeve:'denim',pants:'denim',boots:'rubber',hair:'#15100E'})};

/* ---------- ground and assembly ---------- */
const turf=(x0,x1,y,s)=>{let o='';for(let x=x0;x<x1;x+=rr(12,38))o+=K.tuft(x,rr(y,y+8),s,['#7E9B62','#5F8056','#6F9059'][Math.floor(rnd()*3)]);return o};
const pebbles=times(520,()=>{const y=rr(338,424),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(-20,LEN+500))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`});
const gap=i=>{const x=CX[i]+STEP/2;return`${fir(x-34,325,126,1)}${fir(x+4,322,90,0)}${fir(x+38,325,140,1)}${turf(x-60,x+60,328,.7)}${turf(x-60,x+60,420,1.3)}`};
const lap=(p,n,art)=>times(n,i=>`<g transform="translate(${i*p} 0)">${art}</g>`);
const at=(id,x,art)=>`<g id="sm-${id}" transform="translate(${x} 0)">${art}</g>`;
/* gradients in a hidden drawing can't be used from another one, so this scene keeps its own copies under its own names */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="sk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#sk-');
const lg=(id,a,b,v)=>`<linearGradient id="sm-${id}" ${v}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
svg.innerHTML=mine(`<defs>${lg('warm','#F6EFDD','#DDD9C6','x1="0" y1="0" x2="1" y2=".6"')}${lg('cool','#EEF3EC','#CBD9D2','x1="0" y1="0" x2="1" y2=".6"')}${lg('floor','#B9B5A2','#8F8C7C','x1="0" y1="0" x2="0" y2="1"')}<linearGradient id="sm-wet" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#55605B" stop-opacity=".35"/></linearGradient>${kit}</defs>
<path d="M-20 100H${W+20}V340H-20z" fill="url(#hs-sky)"/><circle cx="70" cy="196" r="130" fill="url(#hs-sun)"/><g id="sm-cl">${K.cloud(120,186,.7)}${K.cloud(350,172,.9)}</g><g id="sm-pk"><g transform="translate(-30 26)">${K.peaks}</g></g>
<g id="sm-hills">${lap(K.hillP,3,K.hills)}</g><g id="sm-mids">${lap(K.midP,3,K.midBase+K.mids.map(m=>`<g transform="translate(${f(m[0])} 0)">${m[1].replace(/^<g transform="translate\([-\d.]+ /,'<g transform="translate(0 ')}</g>`).join(''))}</g>
<g id="sm-world"><path d="M-400 322H${LEN+800}V450H-400z" fill="url(#hs-gnd)"/>${pebbles}${[-1,0,1,2,3,4].map(i=>gap(i<0?0:i).replace(/^/,i<0?`<g transform="translate(${-STEP} 0)">`:'<g>')+'</g>').join('')}
${at('s1',CX[1],store)}${pickup}
${at('s4',CX[4],`${share}${P.r}${P.q}${P.p}${P.o}${P.n}${times(3,sheet)}${bubble('q4',1,SHARE)}${bubble('r4',-1,OK)}`)}
${at('s3',CX[3],`${back}${P.j}${chair(-134,1)}${chair(136,-1)}${P.k}${P.l}${P.m}${table}${paper(-52,350,1.1)}${paper(38,350)}${mug(66,347,'#437778')}${sack(4,350,.9)}${bubble('q3',-1,TROWEL)}${bubble('r3',1,IDEA)}`)}
${at('s2',CX[2],`${fir(-226,322,120,1)}${fir(206,322,126,1)}${slab}${P.g}<g id="sm-float"></g>${P.i}${P.h}${notes}${bubble('q2',1,TROWEL)}`)}
${at('t1',CX[1],`${P.e}<g id="sm-lift">${bag}</g>${P.d}${P.c}<g id="sm-file"><path d="M-13 -9H-3L0 -6H13V10H-13z" fill="#E0B23C"/><path d="M-11 -6.4H11V6H-11z" fill="#fff"/><path d="M-13 -3H13V10H-13z" fill="#EBC75F"/><path d="M-8 2H6M-8 5.6H1" stroke="#7C5633" stroke-width="1.6"/></g>${bubble('q1',1,PAGE)}${bubble('r1',-1,TRUCK)}`)}
${at('s0',CX[0],`${lab}${P.b}${press}${P.a}${bench}`)}</g>`);
const $=id=>svg.querySelector('#sm-'+id),el={};
for(const k of['cl','pk','hills','mids','world','s0','s1','t1','s2','s3','s4','truck','laid','w1','w2','heap','read','crack','ram','plat','lift','file','float','notes','next','hl','hr','ring','join','q1','r1','q2','q3','r3','q4','r4','k0','k1','k2','n0','n1','n2','f0','f1','f2','d0','d1','d2'])el[k]=$(k);
for(const n in P){const id='sm'+n,q=k=>svg.querySelector('#hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild}
/* open collars, and the things people hold */
for(const k of['smc','sml','smm','smo','smp','smq']){const d=FIG[k].d;FIG[k].el.t.insertAdjacentHTML('beforeend',`<path d="M${d} -49L${d*7} -36L${d*10} -46z" fill="#F7F7F2"/>`)}
const tablet='<path d="M-20 -17h27v20h-27z" fill="#22322E"/><path d="M-18 -15h23v16h-23z" fill="#DCE8DD"/><path d="M-15 -11h12M-15 -7h17M-15 -3h9" stroke="#437778" stroke-width="1.8"/>',pencil=d=>`<path d="M${d*-2} 8L${d*6} -11" stroke="#E0B23C" stroke-width="2.6" stroke-linecap="round"/>`;
FIG.smh.el.tool.innerHTML=tablet;FIG.sml.el.tool.innerHTML=pencil(-1);FIG.smm.el.tool.innerHTML=pencil(1);
FIG.sma.el.tool.innerHTML='<path d="M-4 -1L13 -4" stroke="#6C7976" stroke-width="2.6" stroke-linecap="round"/><path d="M11 -8Q22 -10 23 -4Q18 1 12 -1z" fill="#B4BFBD"/><path id="sm-dose" d="M12 -7Q17 -12 22 -6z" fill="#CFC6B2"/>';
FIG.smb.el.tool.innerHTML=mine(`<g transform="scale(-1 1) rotate(-12)"><path d="M-4 -24h25v32h-25z" fill="#437778"/><path d="M-2 -21h21v27h-21z" fill="#fff"/><path d="M4 -26h9v5h-9z" fill="${G('steel')}"/><path d="M1 -15h15M1 -10h15M1 -5h10M1 0h13" stroke="#8FA097" stroke-width="1.6"/></g>`);
const dose=svg.querySelector('#sm-dose');

/* ---------- movement ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'},fade=(e,p)=>{show(e,p>.01);e.setAttribute('opacity',clamp(p).toFixed(2))};
const pop=(e,x,y,t,a,b)=>{const p=clamp((t-a)/.35),q=clamp((b-t)/.25),s=Math.min(p<1?1-Math.pow(1-p,3)+.18*Math.sin(Math.PI*p):1,ease(q));show(e,s>.01);if(s>.01)e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`)};
const talk=(id,t,a,b)=>{const on=clamp((t-a)/.15)*clamp((b-t)/.15);FIG[id].m.setAttribute('ry',f(on*Math.max(0,.8+.8*Math.sin(t*15)+.6*Math.sin(t*23+1))));return on};
const hold=(id,h,r=0)=>place(FIG[id].el.tool,h[0],h[1],r),nod=(t,a,b)=>3.5*Math.sin((t-a)*7)*clamp((t-a)/.3)*clamp((b-t)/.3);
const wave=u=>(p,o=0)=>Math.sin(TAU*u/p+o);
const left=(id,o)=>pose(id,{hip:[-130,352],lean:6,head:0,hf:[-72,340],hb:[-80,341],ff:[-96,GY],fb:[-112,GY-2],...o}),right=(id,o)=>pose(id,{hip:[132,352],lean:-6,head:0,hf:[92,341],hb:[98,340],ff:[96,GY],fb:[112,GY-2],...o});

const still=(id,x,o)=>{const d=FIG[id].d;pose(id,{hip:[x,311],lean:2*d,head:0,hf:[x+12*d,334],hb:[x+4*d,336],ff:[x+12*d,GY],fb:[x-11*d,GY-2],...o})};
const ticks=(k,u,at,x)=>at.forEach((a,i)=>{const s=clamp((u-a)/.3);show(el[k+i],s>.01);el[k+i].setAttribute('transform',`translate(${f(x*(1-s))} 0) scale(${s.toFixed(2)})`)});

const PRESS={start:.3,touch:.85,peak:2.7,rest:3.4,clear:4.2};
function labScene(u){const w=wave(u);
 /* three scoops go into the bowl; the platen meets the cylinder, the load climbs until it cracks, and the platen lifts once the load is gone; each test is ticked */
 const c=clamp(u,0,3.9)%1.3/1.3,go=ease(c/.45)*ease((1-c)/.4),on=u>0&&u<3.9,h=on?[mix(-88,-70,go),mix(326,306,go)]:[-88,326],tip=on&&c>.45&&c<.72,n=on?Math.floor(u/1.3)+ease((c-.5)/.2):u>=3.9?3:0;
 hold('sma',h,tip?24:0);show(dose,on&&c<.58);const q=4*n;el.heap.setAttribute('d',`M-59 327Q-46 ${f(326-2*q)} -33 327Q-46 334 -59 327z`);show(el.heap,n>.05);
 still('sma',-134+2*go,{lean:5+3*go,head:mix(3,7,go),hf:h,hb:[-112,336]});
 const s=B.at(u,PRESS),y=f(25*s.down);
 el.plat.setAttribute('transform',`translate(0 ${y})`);el.ram.setAttribute('d',`M79 248h22v${f(8+ +y)}h-22z`);B.draw(el.crack.firstElementChild,s);el.read.setAttribute('d',B.trace(102.5,362,21,11,u,PRESS));
 ticks('k',u,[.9,2,3.2],-3);
 const b=[162,302],wr=ease((u-2.8)/.3)*ease((4.6-u)/.4);hold('smb',[b[0]+3,b[1]+4]);
 still('smb',186+.5*w(3.6),{head:mix(1,-10,wr)-3*clamp((u-2.7)/.1)*Math.exp(-3*Math.max(0,u-2.7)),hf:[b[0]-5+2.6*wr*w(.36),b[1]-3+wr*w(.8)],hb:[b[0]+5,b[1]+8]})}

function handScene(u){const w=wave(u);
 /* the lab results change hands, then a handshake; the last sack goes into the pickup, which leaves */
 const give=ease((u-.7)/.8),took=ease((u-1.8)/.7),sh=ease((u-2.7)/.5)*ease((4.5-u)/.5),bob=3*Math.sin((u-3.1)*13)*clamp((u-3.1)/.2)*clamp((3.9-u)/.2),m=[-52,309+bob];
 const fl=[mix(mix(-66,-53,give),-33,took),mix(mix(312,302,give),318,took)];place(el.file,fl[0],fl[1],mix(-8,4,took));
 const qa=talk('smc',u,.2,1.6),an=talk('smd',u,2.4,3.6),away=ease((u-1.9)/.4);
 still('smc',-92+2*give+.4*w(3.8),{lean:3+2*give,head:nod(u,3,4)-1,hf:[mix(mix(fl[0]-9,-76,away),m[0]-3,sh),mix(mix(fl[1]+2,328,away),m[1],sh)],hb:[mix(fl[0]-11,-86,away),mix(fl[1]+7,334,away)]});
 still('smd',-10+.4*w(3.4),{lean:-3,head:nod(u,.6,1.8)+1,hf:[mix(mix(-24,fl[0]+8,ease((u-1.1)/.6)),m[0]+3,sh),mix(mix(332,fl[1]+1,ease((u-1.1)/.6)),m[1],sh)],hb:[mix(-14,fl[0]+11,ease((u-1.2)/.6)),mix(335,fl[1]+6,ease((u-1.2)/.6))]});
 /* the loader: down to the sack, up, over the side and back upright */
 const r=ease((u-.5)/.9),o=ease((u-1.5)/.8),off=ease((u-2.6)/.6),b=[mix(mix(90,92,r),124,o),mix(mix(398,324,r),324+4*o,o)];show(el.lift,u<2.6);place(el.lift,b[0],b[1],0);show(el.laid,u>=2.6);
 still('sme',58+8*o*(1-off),{hip:[mix(56,66,o*(1-off)),mix(322,312,r)],lean:mix(mix(50,14,r),4,off)+6*o*(1-off),head:mix(-8,1,r)+nod(u,3.4,4.4),hf:[mix(b[0]-9,74,off),mix(b[1]-18,334,off)],hb:[mix(b[0]-5,66,off),mix(b[1]-28,336,off)],ff:[74,GY],fb:[44,GY-2]});
 pop(el.q1,-82,222,u,.3,2.2);pop(el.r1,-20,222,u,2.6,4.6)}

function fieldScene(u){const w=wave(u);
 /* the mason works a bull float out and back while the lead keeps the record and the maker watches */
 const go=.5-.5*Math.cos(TAU*u/3.25),fx=mix(-62,8,go),fy=356,h1=[mix(-126,-104,go),mix(312,306,go)],h2=[h1[0]-20,h1[1]-9];
 el.float.innerHTML=`<path d="M${f(h2[0]-10)} ${f(h2[1]-5)}L${f(fx)} ${fy-3}" stroke="#6C7976" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(h2[0]-10)} ${f(h2[1]-5.8)}L${f(fx)} ${fy-3.8}" stroke="#F2F6F5" stroke-width="1.2" stroke-linecap="round"/><path d="M${f(fx-20)} ${fy+5}L${f(fx-2)} ${fy-9}H${f(fx+10)}L${f(fx-7)} ${fy+5}z" fill="#D5DCDA" stroke="#6C7976" stroke-width="1.2"/><path d="M${f(fx-20)} ${fy+5}H${f(fx-7)}v2.4H${f(fx-20)}z" fill="#6C7976"/>`;
 pose('smg',{hip:[mix(-150,-138,go),312],lean:mix(3,11,go),head:mix(3,-2,go),hf:h1,hb:h2,ff:[-122,GY-4],fb:[-158,GY-2]});
 const said=talk('smg',u,.5,1.9),t=[92,302];hold('smh',[t[0]+6,t[1]+2]);
 const tap=[1.6,2.5,3.4].reduce((a,q)=>a+clamp((u-q+.3)/.25)*clamp((q+.2-u)/.2),0);
 still('smh',122+.4*w(3.6),{lean:-3,head:mix(-1,-9,ease((u-1.2)/.3)*ease((4.6-u)/.5)),hf:[90+tap*-3,303-4*tap],hb:[t[0]+4,t[1]+5],ff:[110,GY+8],fb:[132,GY+6]});
 const pt=ease((u-2.2)/.6)*ease((5.4-u)/.6);talk('smi',u,3.8,5);
 still('smi',184+.5*w(4),{lean:-2-2*pt,head:nod(u,1.3,2.2),hf:[mix(170,154,pt),mix(332,294,pt)+2*pt*w(1.2)],hb:[178,335],ff:[172,GY+8],fb:[196,GY+6]});
 pop(el.q2,-118,228,u,.5,2.1);pop(el.notes,84,284,u,1,5.7);ticks('n',u,[1.6,2.5,3.4],4)}

function backScene(u){const w=wave(u);
 /* the finisher says how it placed and finished; the marks settle; the maker writes down what to change */
 const qa=talk('smk',u,.3,2.5),an=talk('sml',u,3.8,5.1),pt=ease((u-.9)/.6)*ease((5.4-u)/.6);
 [[.7,50,.9],[.5,24,1.6],[.6,40,2.3]].forEach(([a,b,s],i)=>el['f'+i].setAttribute('cx',f(mix(36,8+b,ease((u-s)/.6)))));fade(el.next,ease((u-3.2)/.5));
 pose('smj',{hip:[-108+3*pt+.5*w(3.7),308],lean:1+3*pt,head:mix(-2,1,pt)+nod(u,3.8,4.8),hf:[mix(-98,-76,pt),mix(320,256,pt)+2.4*pt*w(1.4)],hb:[-112,322],ff:[-98,GY-10],fb:[-118,GY-11]});
 pose('smk',{hip:[98+.5*w(3.5),308],lean:-2-2*qa,head:nod(u,3.6,4.8),hf:[mix(86,68,qa),mix(320,290,qa)+4*qa*w(.8)],hb:[mix(92,82,qa),mix(322,300,qa)-3*qa*w(.95)],ff:[88,GY-10],fb:[108,GY-11]});
 const wr=ease((u-2.9)/.4)*ease((5.9-u)/.4),h=[-46+2.4*wr*w(.36),343+wr*w(.8)];hold('sml',[h[0]+2,h[1]-2]);left('sml',{lean:7+2*wr,head:mix(-6,4-5*an,wr),hf:h});
 const w2=ease((u-1.2)/.4)*ease((4-u)/.4),g=[mix(92,72,w2)+2.4*w2*w(.4),mix(341,343,w2)+w2*w(.7)];hold('smm',[g[0]-2,g[1]-2]);right('smm',{lean:-8,head:mix(2,-7,w2),hf:g});
 pop(el.q3,92,222,u,.4,2.7);pop(el.r3,-146,262,u,3.4,5.5)}

function shareScene(u){const w=wave(u);
 /* the two halves close up into one report, and a copy goes to each person who came to hear about it */
 const p=ease((u-.7)/1),on=ease((u-1.7)/.3);el.hl.setAttribute('transform',`translate(${f(-6*(1-p))} 0)`);el.hr.setAttribute('transform',`translate(${f(6*(1-p))} 0)`);
 el.hl.setAttribute('opacity',f(10*ease((u+.4)/.5))/10);el.hr.setAttribute('opacity',f(10*ease((u-.1)/.6))/10);fade(el.ring,on);show(el.join,on>.01);el.join.setAttribute('transform',`translate(0 278) scale(${(on+.25*Math.sin(Math.PI*on)).toFixed(2)})`);
 const qa=talk('smn',u,.2,2),an=talk('smo',u,2.4,4),pt=ease((u-.2)/.6)*ease((2.6-u)/.6),op=ease((u-2.2)/.5)*ease((4.6-u)/.6);
 still('smn',-176+3*pt+.4*w(3.8),{lean:2+2*pt,head:nod(u,2.8,4),hf:[mix(-162,-146,pt),mix(332,288,pt)+2.5*pt*w(1)],hb:[-172,335]});
 still('smo',-122+3*op+.4*w(3.4),{lean:2+2*op,head:nod(u,.8,1.8),hf:[mix(-108,-90,op),mix(332,284,op)+2.5*op*w(.9)],hb:[mix(-116,-100,op),mix(335,300,op)]});
 [['smp',108,2.3],['smq',154,2.6],['smr',198,2.9]].forEach(([id,x,a],i)=>{const q=ease((u-a)/.8),got=ease((u-a-.6)/.3),e=el['d'+i],to=[x-20,302],y=mix(244,to[1],q)-46*Math.sin(Math.PI*q);
  show(e,q>.01);e.setAttribute('transform',`translate(${f(mix(0,to[0],q))} ${f(y)}) rotate(${f(-8*q)}) scale(${mix(.5,1,q).toFixed(2)})`);
  const r=ease((u-a)/.6);still(id,x+.4*w(3.3+i*.4,i),{lean:-2,head:mix(1,-9,got)+nod(u,a+1.2,a+2.2),hf:[mix(x-12,to[0]+4,r),mix(333,to[1]+8,r)],hb:[mix(x-5,to[0]+9,r),mix(335,to[1]+4,r)]})});
 pop(el.q4,-112,222,u,2.3,4.3);pop(el.r4,150,222,u,3.8,5.8)}
const SCENE=[labScene,handScene,fieldScene,backScene,shareScene];
/* the pickup waits at the maker's store, then goes ahead of the camera and parks behind the slab */
function drive(t){const p=t>SHOT*3.6||t<SHOT?0:ease((t-SHOT-4.3)/2.5),x=mix(CX[1]+102,CX[2]-196,p),s=mix(.86,.68,p);el.truck.setAttribute('transform',`translate(${f(x)} ${f(mix(376,334,p)+(p>0&&p<1?.7*Math.sin(t*15):0))}) scale(${s.toFixed(3)})`);
 for(const k of['w1','w2'])el[k].setAttribute('transform',`rotate(${f((x-CX[1])/(24*s)*57.3%360)})`)}

/* shot list for each place, from its own middle: [seconds in, x, y, zoom]. Each starts and ends on the whole place */
const SHOTS=[[[0,0,288,1],[.2,0,288,1],[1.1,-66,274,1.5],[1.7,-62,274,1.53,'lin'],[2.5,92,290,1.9],[3.5,94,290,1.95,'lin'],[4.4,-20,262,1.3],[5.8,0,288,1]],
 [[0,0,288,1],[.2,0,288,1],[1.2,-34,266,1.4],[3.5,-42,262,1.55,'lin'],[4.9,0,288,1]],
 [[0,0,288,1],[.3,0,288,1],[1.2,-6,350,2.5],[2.1,-2,350,2.55,'lin'],[3,96,248,1.55],[4.3,98,248,1.6,'lin'],[5.5,0,288,1]],
 [[0,0,288,1],[.2,0,288,1],[1.1,0,236,1.65],[4,0,235,1.78,'lin'],[5.2,0,288,1]],
 [[0,0,288,1],[.2,0,288,1],[1.1,0,234,1.65],[2.2,0,234,1.72,'lin'],[3.4,80,266,1.5],[4.4,82,266,1.52,'lin'],[5.5,0,288,1]]];
let cap=-1;
function draw(t){
 const k=Math.floor(t/SHOT)%N,u=t-k*SHOT,p=ease((u-(SHOT-MOVE))/MOVE),next=k<N-1?CX[k+1]:CX[0]+LEN;
 /* a slow drift while people work, then the move to the next place */
 const a=CX[k]+10*(Math.min(u,SHOT-MOVE)/(SHOT-MOVE)-.5),cx=mix(a,next-5,p),x=cx-W/2;
 const Z=window.__obCam,C=reduce.matches?[0,288,1]:Z.at(SHOTS[k],u);Z.put(el.world,C,1,cx+C[0]);Z.put(el.hills,C,.4,(x+100+C[0])*HILL+W/2,18);Z.put(el.mids,C,.55,(x+100+C[0])*MID+W/2,14);Z.put(el.pk,C,.16,W/2);Z.put(el.cl,C,.1,W/2-8*Math.sin(TAU*t/LOOP));
 for(let i=0;i<N;i++){const wrap=i===0&&cx>CX[N-1],c=CX[i]+(wrap?LEN:0),on=Math.abs(cx-c)<W/2+270;show(el['s'+i],on);if(i===1)show(el.t1,on);if(!on)continue;
  /* each scene's clock runs a little past its shot, so nobody freezes as the camera leaves */
  let v=t-i*SHOT;if(v>LOOP/2)v-=LOOP;else if(v<-LOOP/2)v+=LOOP;el['s'+i].setAttribute('transform',`translate(${c} 0)`);SCENE[i](v)}
 drive(t);
 const c=(u>SHOT-MOVE/2?k+1:k)%N;if(c!==cap){cap=c;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===c))}}

/* ---------- play, pause, reduced motion ---------- */
svg.setAttribute('viewBox',`0 ${428-H} ${W} ${H}`);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,prev=0,raf=0,seen=false,held=false,stillAt=STILL[0];
const loop=n=>{clock=(clock+clamp((n-prev)/1000,0,.1))%LOOP;prev=n;draw(clock);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(stillAt);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});tabs.forEach((b,i)=>b.addEventListener('click',()=>{stillAt=STILL[i];clock=held?stillAt:i*SHOT;run()}));document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
/* scm-story/, further down the page, draws with these: ids get their own prefix, gradients stay shared */
const lend=p=>Object.fromEntries(Object.entries({sack:sack(0,0),press,pickup,slab,tick:tick(0,0)}).map(([k,v])=>[k,mine(v).replace(/id="sm-/g,`id="${p}-`)]));
window.__obScm={lend,mine,seek(t){held=true;run();clock=t;draw(t)}};
})();
