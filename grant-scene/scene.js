/* OpenGrants page, top: a 26 s loop of how a grant application comes together. Volunteers find a grant that fits, write the application
   with someone from the jobsite, check its claims against the record, and, if it is funded, a crew places the next trial.
   The camera travels from one scene to the next and back round to the start without a cut. The buttons name each scene and jump to it.
   Figures, colours, hills and trees come from home-scene/scene.js, so it matches the other scenes.
   Illustration only: the people, grants and documents are not real, and no award or result is shown.
   Reduced motion shows one still picture for each button. */
(()=>{
const K=window.__obKit,root=document.getElementById('grantScene');if(!K||!root)return;
const {PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.as-view'),svg=view.querySelector('svg'),tabs=[...root.querySelectorAll('.as-tabs button')],btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=398,W=448,H=280,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)};
let seed=57;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* four scenes, STEP apart. Hills and distant trees move at fractions of the camera's speed that line up again after one lap. */
const N=4,STEP=640,LEN=N*STEP,SHOT=6.5,MOVE=1.4,LOOP=SHOT*N,STILL=[4.3,11,17.6,22.6],CX=[0,1,2,3].map(i=>230+i*STEP),HILL=K.hillP/LEN,MID=K.midP/LEN;
const INK='#123B32',LIME='#BDEB73',st=`fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;

/* ---------- props ---------- */
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const shadow=(x,y,w)=>`<path d="M${x} ${y}q${w*.3} -7 ${w} -2q${w*.05} 5 ${-w*.15} 6q${-w*.5} 3 ${-w*.85} -4z" fill="url(#hs-cast)"/>`;
const mug=(x,y,c)=>`<path d="M${x} ${y-10}h9v9q-4.5 2 -9 0z" fill="${c}"/><path d="M${x+9} ${y-8}q5 0 4 4t-4 2" fill="none" stroke="${c}" stroke-width="1.8"/><ellipse cx="${x+4.5}" cy="${y-10}" rx="4.5" ry="1.3" fill="#4A2F20"/>`;
const words=(x,y,s,t,c='#fff',a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`;
const tick=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="8" fill="${LIME}" stroke="${INK}" stroke-width="1.6"/><path d="M-3.6 .3L-1 3L3.8 -2.8" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const laptop=(x,y,d)=>`<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M-14 0H16L20 4H-14z" fill="#8E9A96"/><path d="M14 0L23 -23H27L18 1z" fill="#33473F"/><path d="M-14 4H20V6H-14z" fill="#5F6B67"/></g>`;
const paper=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L5 -9H29L26 0z" fill="#fff"/><path d="M7 -6.4H24M6 -3.6H22" stroke="#A9B7B0" stroke-width="1.1"/></g>`;
const bubble=(id,d,art)=>`<g id="gs-${id}"><path d="M${d*2} 0L${d*-3} -13H${d*9}z" fill="#fff"/><rect x="-23" y="-48" width="46" height="37" rx="11" fill="#fff" stroke="${INK}" stroke-opacity=".16"/><g transform="translate(0 -29.5)">${art}</g></g>`;
const DUE=`<rect x="-11" y="-9" width="22" height="19" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/><path d="M-11 -3H11M-5 -12v5M5 -12v5" ${st}/><rect x="1" y="1" width="5.5" height="5" fill="#C2543B"/>`;
const PEN=`<path d="M-9 9L-7 2L5 -10L10 -5L-2 7z" fill="${LIME}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M2 -7L7 -2" ${st}/>`;
const SLAB=`<path d="M-13 3L-5 -5H13L6 3z" fill="#C9CEC8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-13 3H6V9H-13zM6 3L13 -5V1L6 9z" fill="#9DA49F" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
const ASK=`<path d="M-5.5 -4.5a5.5 5.5 0 1 1 8.5 4.7q-3 2 -3 4.3" ${st}/><circle cy="9.5" r="1.9" fill="${INK}"/>`;
const OK=`<path d="M-9 0L-2.5 7L10 -7" ${st.replace('2.6','3.6')}/>`;
const SHARE=`<path d="M-6 1L7 -7M-6 1L7 8" ${st}/><circle cx="-7" cy="1" r="4.4" fill="${LIME}" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="-7" r="4.4" fill="${LIME}" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="8" r="4.4" fill="${LIME}" stroke="${INK}" stroke-width="2"/>`;

/* ---------- rooms, drawn round their own middle and cut away at the sides ---------- */
const E=236,room=(wall,art)=>`${shadow(E,402,84)}<path d="M${-E} 168H${E}V402H${-E}z" fill="url(#gs-${wall})"/><path d="M${-E} 366H${E}V402H${-E}z" fill="url(#gs-floor)"/><path d="M${-E} 365H${E}" stroke="#8FA097" stroke-width="3"/>${art}<path d="M${-E-14} 150H${E+14}V170H${-E-14}z" fill="#22322E"/><path d="M${-E} 170H${E}V178H${-E}z" fill="#22322E" opacity=".16"/><path d="M${-E-8} 168h14v236h-14zM${E-6} 168h14v236h-14z" fill="${G('paint')}"/>`;
const pane=(x,w)=>`<path d="M${x} 196h${w}v86h${-w}z" fill="url(#hs-sky)"/><path d="M${x} 262l${w*.24} -20l${w*.2} 12l${w*.26} -22l${w*.3} 18v32h${-w}z" fill="#8FB0AC"/>${fir(x+w*.24,281,42,1)}${fir(x+w*.72,281,34,0)}<path d="M${x} 196h${w}v86h${-w}zM${x+w/2} 196v86" fill="none" stroke="#fff" stroke-width="5"/><path d="M${x-6} 283h${w+12}v6h${-w-12}z" fill="#C4CEC6"/>`;
const frame=(x,y,w,h)=>`<path d="M${x-4} ${y-4}h${w+8}v${h+8}h${-w-8}z" fill="#0E2F28" opacity=".16" transform="translate(3 4)"/><path d="M${x-4} ${y-4}h${w+8}v${h+8}h${-w-8}z" fill="#1B2825"/>`;
const chair=(x,d)=>`<g transform="translate(${x} 0) scale(${d} 1)"><path d="M-18 362L-24 308" stroke="#2B3B37" stroke-width="6" stroke-linecap="round"/><path d="M-20 362H20" stroke="#33473F" stroke-width="8" stroke-linecap="round"/><path d="M0 366V390M-15 398L0 389L15 398" fill="none" stroke="#3B4643" stroke-width="4" stroke-linecap="round"/></g>`;
const table=`<path d="M-98 402L116 396L150 403H-90z" fill="url(#hs-cast)"/><path d="M-86 362h9v38h-9zM77 362h9v38h-9z" fill="${G('wood')}"/><path d="M-94 333H94L105 357H-105z" fill="#D9B27F"/><path d="M-105 357H105V364H-105z" fill="${G('wood')}"/><path d="M-105 357H105" stroke="#F3D6A8" stroke-width="1.8"/>`;
const shelfOf=(x,y,w,items)=>`<path d="M${x} ${y}h${w}v5h${-w}z" fill="${G('wood')}"/><path d="M${x} ${y+5}h${w}v5h${-w}z" fill="#2B3B37" opacity=".15"/>${items}`;
const BOOK=['#437778','#B56C3B','#3E566E','#94835F','#7FA947','#C2543B'];
const books=(x,y,n)=>{let o='',q=x;for(let i=0;i<n;i++){const w=rr(5,8.5),h=rr(19,28);o+=`<path d="M${f(q)} ${f(y-h)}h${f(w)}v${f(h)}h${f(-w)}z" fill="${BOOK[Math.floor(rnd()*6)]}"/><path d="M${f(q+1)} ${f(y-h+4)}h${f(w-2)}" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>`;q+=w+.6}return o};

/* 1. Find: grant notices on a screen, and a lens that passes over them until one fits */
const CARD=i=>[-66+(i%3)*45,207+Math.floor(i/3)*33],FIT=4;
const SEAL=[`<path d="M-6 5H6M-5 -1H5L0 -5zM-4 -1V4M0 -1V4M4 -1V4" stroke="${INK}" stroke-width="1.4" fill="none"/>`,`<path d="M-5 5C-6 -3 0 -6 6 -6C6 1 2 5 -5 5z" fill="#7FA947"/>`,`<circle r="4.6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-dasharray="2.2 1.4"/>`];
const cards=times(6,i=>{const[x,y]=CARD(i);return`<g id="gs-c${i}"><rect x="${x}" y="${y}" width="41" height="29" rx="3" fill="#fff"/>${i===FIT?`<rect id="gs-fit" x="${x}" y="${y}" width="41" height="29" rx="3" fill="${LIME}"/>`:''}<g transform="translate(${x+10} ${y+11})">${SEAL[i%3]}</g><path d="M${x+20} ${y+8}h16M${x+20} ${y+13}h11M${x+5} ${y+23}h${[24,18,28,20,26,16][i]}" stroke="#7F918A" stroke-width="2.2" stroke-linecap="round"/></g>`});
const find=room('warm',`${shelfOf(-226,226,68,books(-222,226,8))}${shelfOf(-226,274,68,books(-220,274,7))}${pane(134,84)}${frame(-74,184,148,94)}<path d="M-74 184H74V278H-74z" fill="${INK}"/>${words(-66,199,11.5,'Open notices')}<circle cx="64" cy="195" r="3" fill="${LIME}"/>${cards}<g id="gs-tick">${tick(0,0)}</g><g id="gs-lens"><path d="M10 10L20 21" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle r="14" fill="#DDF3F5" fill-opacity=".35" stroke="${INK}" stroke-width="4.4"/><circle r="14" fill="none" stroke="#fff" stroke-width="1.6"/></g>`);

/* 2. Write: the application fills in line by line, and a jobsite record becomes its picture */
const LINES=[[-52,214,46],[-52,221,40],[-52,228,44],[-52,260,104],[-52,267,96],[-52,274,102],[-52,281,60]];
const write=room('warm',`${pane(-222,72)}${pane(150,72)}${frame(-64,182,128,110)}<path d="M-64 182H64V292H-64z" fill="#FDFCF6"/><path d="M-64 182H64V202H-64z" fill="${INK}"/>${words(0,196.5,11.5,'Grant application','#fff','text-anchor="middle"')}
<path d="M-52 208h26M-52 253h34" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>${LINES.map((l,i)=>`<path id="gs-l${i}" d="M${l[0]} ${l[1]}h${l[2]}" stroke="#8FA097" stroke-width="2.6" stroke-linecap="round" pathLength="1"/>`).join('')}
<path d="M2 208h50v36h-50z" fill="none" stroke="#C4CEC6" stroke-width="1.6" stroke-dasharray="4 3"/><g id="gs-pic"><path d="M2 208h50v36h-50z" fill="url(#hs-sky)"/><path d="M2 230l12 -9l10 6l12 -10l16 10v17h-50z" fill="#8FB0AC"/><path d="M2 232h50v12h-50z" fill="#8FA56E"/><path d="M20 232h9l17 12h-34z" fill="#D5DAD2"/></g><g id="gs-cur"><path d="M0 0L3 -9L12 -18L16 -14L7 -5z" fill="#E0B23C" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/></g>`);

/* 3. Check: each claim is held against the record. One doesn't match, and it is corrected before it goes in */
const ROW=['Evidence','Budget','Who can apply'];
const check=room('cool',`<g id="gs-cyl">${shelfOf(-226,250,62,[-211,-193,-175].map(x=>`<g transform="translate(${x} 250)">${K.cylinder()}</g>`).join(''))}</g>${pane(164,56)}${frame(-94,182,188,116)}<path d="M-94 182H94V298H-94z" fill="#FDFCF6"/><path d="M-94 182H94V204H-94z" fill="${INK}"/>${words(-84,197.5,12,'Final review')}${words(84,197.5,10,'Checked','#BDEB73','text-anchor="end"')}<path id="gs-mark" d="M-88 236h76v19h-76z" fill="#F8D48D"/>
${ROW.map((r,i)=>`<g transform="translate(0 ${217+i*29})">${words(-84,4.5,12.5,r,INK)}<path d="M-84 11H${i===1?-22:-40}" stroke="#C4CEC6" stroke-width="2.6" stroke-linecap="round"/>${i<2?`<path d="M-94 17H94" stroke="#DDE3DB" stroke-width="1.2"/>`:''}<circle cx="74" r="8" fill="#fff" stroke="#A9B7B0" stroke-width="1.6"/><g id="gs-k${i}">${tick(74,0)}</g></g>`).join('')}
<g id="gs-bad"><circle cx="74" cy="246" r="8" fill="#F2B84B" stroke="${INK}" stroke-width="1.6"/><path d="M74 241.5v5M74 250v.2" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>
<g fill="${G('bar')}">${[8,14,11,18].map((h,i)=>`<path id="gs-b${i}" d="M${4+i*11} ${254-h}h8v${h}h-8z"/>`).join('')}</g>`);
const counter=`<path d="M-88 404L110 398L142 405H-80z" fill="url(#hs-cast)"/><path d="M-84 352H84V402H-84z" fill="${G('paint')}"/><path d="M-90 344H90V353H-90z" fill="${G('wood')}"/><path d="M-90 344H90" stroke="#F3D6A8" stroke-width="1.8"/><path d="M-74 362h66v32h-66zM8 362h66v32H8z" fill="none" stroke="#12332D" stroke-opacity=".5" stroke-width="1.6"/>
<path d="M-70 338h44v6h-44z" fill="#437778"/><path d="M-66 332h38v6h-38z" fill="#B56C3B"/><path d="M-69 326h42v6h-42z" fill="${INK}"/><path d="M-64 329h14" stroke="${LIME}" stroke-width="1.8"/>${paper(-12,344,1.1)}<path d="M36 344l3 -13h20l3 13z" fill="#2B3B37"/><path d="M41 334h15l.8 3h-16.6z" fill="${LIME}"/><path d="M41 340.5h17" stroke="#C4CEC6" stroke-width="2.4" stroke-dasharray="2.6 1.8"/>`;

/* 4. If it's funded: a crew floats a new trial slab while the team keeps the record */
const X0=-196,X1=140,SF=382,SB=336,SD=42,wood=PAL.wood[2];
const slab=`<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#AEB6B1"/><path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="url(#gs-wet)"/>${times(24,()=>{const u=rnd(),x=rr(X0+14,X1-50)+SD*u,y=SF-(SF-SB)*u;return`<path d="M${f(x)} ${f(y)}q16 -4 34 0" fill="none" stroke="${rnd()<.6?'#E9EDE8':'#828B86'}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`})}
<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${wood}" stroke-width="4"/><path d="M${X0+SD} ${SB-2}H${X1+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${X1} ${SF}L${X1+SD} ${SB}v11L${X1} ${SF+13}z" fill="${wood}"/>
<path d="M${X0-3} ${SF}H${X1}V${SF+13}H${X0-3}z" fill="${G('wood')}"/><path d="M${X0-3} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/>${times(4,i=>`<path d="M${X0+26+i*88} ${SF}h7v24h-7z" fill="${G('wood')}"/>`)}`;

/* ---------- people: volunteers in everyday clothes, jobsite people in vests ---------- */
const P={
 a:figure('gsa',1,{skin:'s4',top:'rust',sleeve:'rust',pants:'denim',cut:'long',hair:'#17110E'}),
 b:figure('gsb',1,{skin:'s5',top:'teal',sleeve:'teal',pants:'pants',glasses:1,hair:'#9A9C98'}),
 c:figure('gsc',-1,{skin:'s2',top:'navy',sleeve:'navy',pants:'khaki',beard:1,hair:'#1D1411'}),
 d:figure('gsd',1,{skin:'s3',hat:1,sleeve:'shirt',pants:'denim',boots:'rubber',beard:1,hair:'#2A1C14'}),
 e:figure('gse',-1,{skin:'s1',top:'khaki',sleeve:'khaki',pants:'pants',cut:'long',hair:'#8A4F2A'}),
 g:figure('gsg',1,{skin:'s4',top:'denim',sleeve:'denim',pants:'pants',hair:'#15100E'}),
 h:figure('gsh',-1,{skin:'s3',top:'teal',sleeve:'teal',pants:'pants',cut:'long',glasses:1,hair:'#2A1C14'}),
 i:figure('gsi',1,{skin:'s2',top:'coat',coat:1,sleeve:'coat',pants:'navy',glasses:1,cut:'long',hair:'#1A120E'}),
 j:figure('gsj',-1,{skin:'s5',top:'navy',sleeve:'navy',pants:'khaki',beard:1,hair:'#7A4A2A'}),
 k:figure('gsk',1,{skin:'s1',hat:1,sleeve:'shirt',pants:'pants',boots:'rubber',glove:'glove',belt:1,hair:'#6B4526'}),
 l:figure('gsl',-1,{skin:'s4',hat:1,sleeve:'rust',pants:'denim',cut:'long',hair:'#17110E'}),
 m:figure('gsm',-1,{skin:'s2',hat:1,sleeve:'navy',pants:'khaki',glasses:1,hair:'#1D1411'})};

/* ---------- ground and assembly ---------- */
const turf=(x0,x1,y,s)=>{let o='';for(let x=x0;x<x1;x+=rr(12,38))o+=K.tuft(x,rr(y,y+8),s,['#7E9B62','#5F8056','#6F9059'][Math.floor(rnd()*3)]);return o};
const pebbles=times(420,()=>{const y=rr(338,424),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(-20,LEN+500))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`});
const gap=i=>{const x=CX[i]+STEP/2;return`${fir(x-34,325,126,1)}${fir(x+4,322,90,0)}${fir(x+38,325,140,1)}${turf(x-60,x+60,328,.7)}${turf(x-60,x+60,420,1.3)}`};
const lap=(p,n,art)=>times(n,i=>`<g transform="translate(${i*p} 0)">${art}</g>`);
const at=(id,x,art)=>`<g id="gs-${id}" transform="translate(${x} 0)">${art}</g>`;
/* gradients in a hidden drawing can't be used from another one, so this scene keeps its own copies under its own names */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="gk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#gk-');
const lg=(id,a,b,v)=>`<linearGradient id="gs-${id}" ${v}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
svg.innerHTML=mine(`<defs>${lg('warm','#F6EFDD','#DDD9C6','x1="0" y1="0" x2="1" y2=".6"')}${lg('cool','#EEF3EC','#CBD9D2','x1="0" y1="0" x2="1" y2=".6"')}${lg('floor','#B9B5A2','#8F8C7C','x1="0" y1="0" x2="0" y2="1"')}<linearGradient id="gs-wet" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#55605B" stop-opacity=".35"/></linearGradient>${kit}</defs>
<path d="M-20 100H${W+20}V340H-20z" fill="url(#hs-sky)"/><circle cx="70" cy="196" r="130" fill="url(#hs-sun)"/><g id="gs-cl">${K.cloud(120,186,.7)}${K.cloud(350,172,.9)}</g><g id="gs-pk"><g transform="translate(-30 26)">${K.peaks}</g></g>
<g id="gs-hills">${lap(K.hillP,3,K.hills)}</g><g id="gs-mids">${lap(K.midP,3,K.midBase+K.mids.map(m=>`<g transform="translate(${f(m[0])} 0)">${m[1].replace(/^<g transform="translate\([-\d.]+ /,'<g transform="translate(0 ')}</g>`).join(''))}</g>
<g id="gs-world"><path d="M-400 322H${LEN+800}V450H-400z" fill="url(#hs-gnd)"/>${pebbles}${[-1,0,1,2,3].map(i=>gap(i<0?0:i).replace(/^/,i<0?`<g transform="translate(${-STEP} 0)">`:'<g>')+'</g>').join('')}
${at('s3',CX[3],`${fir(-150,322,120,1)}${fir(-112,320,86,0)}${fir(70,320,96,0)}${fir(112,322,130,1)}<g transform="translate(-246 0) scale(.9 1)">${K.sack(0,352)}</g>${P.k}${slab}<g id="gs-float"></g>${P.l}${P.m}${bubble('q3',-1,SLAB)}${bubble('r3',-1,SHARE)}`)}
${at('s2',CX[2],`${check}${P.i}${P.j}${counter}${bubble('q2',1,ASK)}${bubble('r2',-1,OK)}`)}
${at('s1',CX[1],`${write}${P.d}${P.e}${chair(-134,1)}${chair(136,-1)}${P.g}${P.h}${table}${laptop(-72,344,1)}${paper(38,350)}${paper(-20,352,.9)}${mug(8,346,'#437778')}${bubble('q1',1,SLAB)}${bubble('r1',-1,PEN)}`)}
${at('s0',CX[0],`${find}${P.a}${chair(-134,1)}${chair(136,-1)}${P.b}${P.c}${table}${laptop(-72,344,1)}${paper(-14,350)}${paper(26,346,.9)}${mug(66,347,'#B56C3B')}${bubble('q0',1,ASK)}${bubble('r0',-1,DUE)}`)}</g>`);
const $=id=>svg.querySelector('#'+id),el={};
for(const k of['cl','pk','hills','mids','world','s0','s1','s2','s3','q0','r0','q1','r1','q2','r2','q3','r3','c0','c1','c2','c3','c4','c5','fit','tick','lens','pic','cur','k0','k1','k2','bad','mark','b0','b1','b2','b3','float',...LINES.map((_,i)=>'l'+i)])el[k]=$('gs-'+k);
for(const n in P){const id='gs'+n,q=k=>$('hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild}
/* open collars on the volunteers, and the things people hold */
for(const k of['gsb','gsc','gse','gsg','gsj']){const d=FIG[k].d;FIG[k].el.t.insertAdjacentHTML('beforeend',`<path d="M${d} -49L${d*7} -36L${d*10} -46z" fill="#F7F7F2"/>`)}
const board=(fill,art)=>mine(`<g transform="rotate(-12)"><path d="M-4 -24h25v32h-25z" fill="${fill}"/><path d="M-2 -21h21v27h-21z" fill="#fff"/><path d="M4 -26h9v5h-9z" fill="${G('steel')}"/>${art}</g>`),note='<path d="M1 -15h15M1 -10h15M1 -5h10M1 0h13" stroke="#8FA097" stroke-width="1.6"/>';
FIG.gsd.el.tool.innerHTML=board('#7C5633','<path d="M1 -17h15v9h-15z" fill="#B4CDC8"/><path d="M1 -11h15v3h-15z" fill="#9DA49F"/><path d="M1 -4h15M1 1h11" stroke="#8FA097" stroke-width="1.6"/>');
FIG.gsj.el.tool.innerHTML=mine('<g transform="scale(-1 1)">')+board('#437778',note)+'</g>';
FIG.gsm.el.tool.innerHTML='<path d="M-20 -17h27v20h-27z" fill="#22322E"/><path d="M-18 -15h23v16h-23z" fill="#DCE8DD"/><path d="M-15 -11h12M-15 -7h17M-15 -3h9" stroke="#437778" stroke-width="1.8"/>';
for(const k of['gsh','gsc'])FIG[k].el.tool.innerHTML='<path d="M2 8L-6 -11" stroke="#E0B23C" stroke-width="2.6" stroke-linecap="round"/>';

/* ---------- movement ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'},fade=(e,p)=>{show(e,p>.01);e.setAttribute('opacity',clamp(p).toFixed(2))};
const pop=(e,x,y,t,a,b)=>{const p=clamp((t-a)/.35),q=clamp((b-t)/.25),s=Math.min(p<1?1-Math.pow(1-p,3)+.18*Math.sin(Math.PI*p):1,ease(q));show(e,s>.01);if(s>.01)e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`)};
const talk=(id,t,a,b)=>{const on=clamp((t-a)/.15)*clamp((b-t)/.15);FIG[id].m.setAttribute('ry',f(on*Math.max(0,.8+.8*Math.sin(t*15)+.6*Math.sin(t*23+1))));return on};
const hold=(id,h,r=0)=>place(FIG[id].el.tool,h[0],h[1],r),nod=(t,a,b)=>3.5*Math.sin((t-a)*7)*clamp((t-a)/.3)*clamp((b-t)/.3);
const wave=u=>(p,o=0)=>Math.sin(TAU*u/p+o);
const left=(id,o)=>pose(id,{hip:[-130,352],lean:6,head:0,hf:[-72,340],hb:[-80,341],ff:[-96,GY],fb:[-112,GY-2],...o}),right=(id,o)=>pose(id,{hip:[132,352],lean:-6,head:0,hf:[92,341],hb:[98,340],ff:[96,GY],fb:[112,GY-2],...o});

const STOPS=[[.1,0],[.9,1],[1.7,5],[2.5,FIT]];
function findScene(u){const w=wave(u);
 /* one asks which grant fits; the lens passes over the notices, stops at one, and the third writes down when it closes */
 const c=i=>{const[x,y]=CARD(i);return[x+20,y+14]};let p=c(0);STOPS.forEach(([t,i],n)=>{if(n){const e=ease((u-t)/.55),q=c(i);p=[mix(p[0],q[0],e),mix(p[1],q[1],e)]}});
 const hit=ease((u-3.1)/.35)*ease((6.3-u)/.3),away=ease((u-3.2)/.5);el.lens.setAttribute('transform',`translate(${f(p[0]+30*away)} ${f(p[1]+12*away)}) rotate(${f(3*w(1.6))})`);fade(el.lens,1-away);
 for(let i=0;i<6;i++)el['c'+i].setAttribute('opacity',i===FIT?1:f(10*(1-.55*hit))/10);fade(el.fit,hit);show(el.tick,hit>.01);el.tick.setAttribute('transform',`translate(${c(FIT)[0]+19} ${c(FIT)[1]-13}) scale(${(hit*1.1).toFixed(2)})`);
 const qa=talk('gsb',u,.2,1.7),an=talk('gsa',u,2.6,4.4),pt=ease((u-2.3)/.6)*ease((6-u)/.6);
 pose('gsa',{hip:[-82+3*pt+.5*w(3.7),308],lean:1+3*pt,head:mix(-2,2,pt)+nod(u,.6,1.6),hf:[mix(-76,-52,pt),mix(318,262,pt)+2.5*an*w(1)],hb:[-88,mix(320,312,pt)],ff:[-72,GY-10],fb:[-92,GY-11]});
 left('gsb',{head:mix(1,-6,Math.max(qa,pt)),hf:[-70+1.5*w(.42),340-1.2*Math.abs(w(.5))],hb:[-79-1.5*w(.5),341-1.2*Math.abs(w(.42))]});
 const wr=ease((u-3.6)/.4),h=[92-wr*(1+2.4*w(.36)),341+wr*w(.8)];hold('gsc',[h[0]-2,h[1]-2]);right('gsc',{lean:-6-2*wr,head:mix(1,-7,wr),hf:h});
 pop(el.q0,-146,262,u,.3,1.9);pop(el.r0,112,262,u,3.6,5.8)}

function writeScene(u){const w=wave(u);
 /* the mason describes the pour and it becomes the picture; the lines fill in while the others type and edit */
 const jb=talk('gsd',u,.4,2.4),ed=talk('gse',u,3.2,4.8),give=ease((u-.2)/.6)*ease((3-u)/.6),pt=ease((u-3)/.6)*ease((5.7-u)/.6);
 let tip=null;LINES.forEach((l,i)=>{const a=i<3?.3+i*.55:2.5+(i-3)*.6,q=clamp((u-a)/.55);el['l'+i].setAttribute('stroke-dasharray',`${q.toFixed(3)} 2`);show(el['l'+i],q>.01);if(q>0&&q<1||(!tip&&i===0))tip=[l[0]+l[2]*q,l[1]]});
 if(u>4.85)tip=[8,281];if(!tip||(u>1.95&&u<2.5))tip=[mix(-8,-52,ease((u-1.95)/.5)),mix(228,260,ease((u-1.95)/.5))];place(el.cur,tip[0],tip[1],0);
 fade(el.pic,ease((u-1.3)/.7));
 const b=[mix(-66,-58,give),mix(306,290,give)+1.5*jb*w(.9)];hold('gsd',[b[0]-3,b[1]+4]);
 pose('gsd',{hip:[-92+2*give+.4*w(4),308],lean:2+2*give,head:mix(1,-1,give)+nod(u,3.6,4.8),hf:[b[0]+5,b[1]+1],hb:[b[0]-4,b[1]+8],ff:[-82,GY-10],fb:[-102,GY-11]});
 pose('gse',{hip:[96-3*pt+.5*w(3.5),308],lean:-1-3*pt,head:mix(-1,1,pt)+nod(u,.8,2.2),hf:[mix(80,60,pt),mix(318,268,pt)+2.5*ed*w(1)],hb:[88,mix(320,312,pt)],ff:[86,GY-10],fb:[106,GY-11]});
 left('gsg',{head:mix(-5,5,ease((u-1.4)/.5)*ease((5.6-u)/.4)),hf:[-70+1.6*w(.38),340-1.3*Math.abs(w(.46))],hb:[-79-1.6*w(.46),341-1.3*Math.abs(w(.38))]});
 const wr=ease((u-.6)/.5),h=[mix(94,68,wr)+wr*2.6*w(.38),mix(341,343,wr)+wr*w(.8)];hold('gsh',[h[0]-2,h[1]-2]);right('gsh',{lean:-9,head:mix(-1,-9+6*ed,wr),hf:h});
 pop(el.q1,-84,222,u,.5,2.6);pop(el.r1,90,222,u,3.2,5.1)}

function checkScene(u){const w=wave(u);
 /* the budget line doesn't match the record; it is questioned, corrected and ticked with the rest */
 const qa=talk('gsi',u,.9,2.3),an=talk('gsj',u,2.5,3.6),bad=ease((u-.8)/.3)*ease((3.3-u)/.3),fix=ease((u-2.7)/.7),pt=ease((u-.6)/.5)*ease((2.8-u)/.5)+ease((u-4)/.5)*ease((6-u)/.5);
 [[.2],[3.3],[4.2]].forEach(([a],i)=>{const s=clamp((u-a)/.3);show(el['k'+i],s>.01);el['k'+i].setAttribute('transform',`translate(${f(74*(1-s))} 0) scale(${s.toFixed(2)})`)});fade(el.bad,bad);fade(el.mark,bad);
 [8,14,11,18].forEach((h,i)=>{const v=h+[3,-5,2,-7][i]*fix;el['b'+i].setAttribute('d',`M${4+i*11} ${f(254-v)}h8v${f(v)}h-8z`)});
 pose('gsi',{hip:[-134+4*pt+.5*w(3.8),311],lean:2+3*pt,head:mix(1,0,pt)+nod(u,3.2,4),hf:[mix(-112,-88,pt),mix(318,264,pt)+2*qa*w(.9)],hb:[-122,322],ff:[-122,GY],fb:[-144,GY-2]});
 const b=[112,mix(302,298,an)];hold('gsj',[b[0]+3,b[1]+4]);
 pose('gsj',{hip:[138+.5*w(3.4),311],lean:-3,head:mix(-3,-11,ease((u-1.4)/.4)*ease((4-u)/.5))+nod(u,4.3,5.3),hf:[b[0]-5+2.4*fix*ease((3.7-u)/.3)*w(.36),b[1]-3],hb:[b[0]+5,b[1]+8],ff:[126,GY],fb:[148,GY-2]});
 pop(el.q2,-124,224,u,.9,2.5);pop(el.r2,126,224,u,4.2,5.9)}

function placeScene(u){const w=wave(u);
 /* the mason works a bull float out and back; one records the pour, another asks for it to be shared */
 const go=.5-.5*Math.cos(TAU*u/3.25),fx=mix(-62,8,go),fy=356,h1=[mix(-126,-104,go),mix(312,306,go)],h2=[h1[0]-20,h1[1]-9];
 el.float.innerHTML=`<path d="M${f(h2[0]-10)} ${f(h2[1]-5)}L${f(fx)} ${fy-3}" stroke="#6C7976" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(h2[0]-10)} ${f(h2[1]-5.8)}L${f(fx)} ${fy-3.8}" stroke="#F2F6F5" stroke-width="1.2" stroke-linecap="round"/><path d="M${f(fx-20)} ${fy+5}L${f(fx-2)} ${fy-9}H${f(fx+10)}L${f(fx-7)} ${fy+5}z" fill="#D5DCDA" stroke="#6C7976" stroke-width="1.2"/><path d="M${f(fx-20)} ${fy+5}H${f(fx-7)}v2.4H${f(fx-20)}z" fill="#6C7976"/>`;
 pose('gsk',{hip:[mix(-150,-138,go),312],lean:mix(3,11,go),head:mix(3,-2,go),hf:h1,hb:h2,ff:[-122,GY-4],fb:[-158,GY-2]});
 const qa=talk('gsm',u,.6,2.4),an=talk('gsl',u,2.8,4.6),pt=ease((u-.4)/.5)*ease((2.6-u)/.5),t=[82,302];hold('gsm',[t[0]+6,t[1]+2]);
 pose('gsm',{hip:[112+.4*w(3.6),311],lean:-3,head:mix(-9,0,pt)+nod(u,3,4.4),hf:[mix(80,62,pt),mix(299,284,pt)+2*qa*w(.9)],hb:[t[0]+4,t[1]+5],ff:[100,GY+8],fb:[122,GY+6]});
 pose('gsl',{hip:[178+.5*w(4),311],lean:-2,head:nod(u,1,2.2),hf:[mix(162,146,an),mix(322,292,an)+2.4*an*w(.95)],hb:[172,326],ff:[166,GY+8],fb:[190,GY+6]});
 pop(el.q3,98,224,u,.6,2.5);pop(el.r3,166,224,u,2.8,5.4)}
const SCENE=[findScene,writeScene,checkScene,placeScene];

/* shot list for each place, from its own middle: [seconds in, x, y, zoom]. Each starts and ends on the whole place */
const SHOTS=[[[0,0,288,1],[.3,0,288,1],[1.2,4,236,1.7],[3.6,6,238,1.8,'lin'],[4.6,52,270,1.35],[5.8,0,288,1]],
 [[0,0,288,1],[.3,0,288,1],[1.2,-40,256,1.55],[2.4,-32,254,1.6,'lin'],[3.4,16,246,1.55],[4.4,18,246,1.6,'lin'],[5.6,0,288,1]],
 [[0,0,288,1],[.1,0,288,1],[1,4,244,1.8],[3.5,4,245,1.88,'lin'],[4.7,0,288,1]],
 [[0,0,288,1],[.3,0,288,1],[1.2,-6,350,2.5],[2.3,-2,350,2.55,'lin'],[3.2,112,262,1.48],[4.4,114,262,1.52,'lin'],[5.6,0,288,1]]];
let cap=-1;
function draw(t){
 const k=Math.floor(t/SHOT)%N,u=t-k*SHOT,p=ease((u-(SHOT-MOVE))/MOVE),next=k<N-1?CX[k+1]:CX[0]+LEN;
 /* a slow drift while people work, then the move to the next place */
 const a=CX[k]+10*(Math.min(u,SHOT-MOVE)/(SHOT-MOVE)-.5),cx=mix(a,next-5,p),x=cx-W/2;
 const Z=window.__obCam,C=reduce.matches?[0,288,1]:Z.at(SHOTS[k],u);Z.put(el.world,C,1,cx+C[0]);Z.put(el.hills,C,.4,(x+100+C[0])*HILL+W/2,18);Z.put(el.mids,C,.55,(x+100+C[0])*MID+W/2,14);Z.put(el.pk,C,.16,W/2);Z.put(el.cl,C,.1,W/2-8*Math.sin(TAU*t/LOOP));
 for(let i=0;i<N;i++){const wrap=i===0&&cx>CX[N-1],c=CX[i]+(wrap?LEN:0),on=Math.abs(cx-c)<W/2+270;show(el['s'+i],on);if(!on)continue;
  /* each scene's clock runs a little past its shot, so nobody freezes as the camera leaves */
  let v=t-i*SHOT;if(v>LOOP/2)v-=LOOP;else if(v<-LOOP/2)v+=LOOP;el['s'+i].setAttribute('transform',`translate(${c} 0)`);SCENE[i](v)}
 const c=(u>SHOT-MOVE/2?k+1:k)%N;if(c!==cap){cap=c;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===c))}}

/* ---------- play, pause, reduced motion ---------- */
svg.setAttribute('viewBox',`0 ${428-H} ${W} ${H}`);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,prev=0,raf=0,seen=false,held=false,still=STILL[0];
const loop=n=>{clock=(clock+clamp((n-prev)/1000,0,.1))%LOOP;prev=n;draw(clock);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(still);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});tabs.forEach((b,i)=>b.addEventListener('click',()=>{still=STILL[i];clock=held?still:i*SHOT;run()}));document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
window.__obGrants={seek(t){held=true;run();clock=t;draw(t)}};
})();
