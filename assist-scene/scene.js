/* Get Involved page, top: a 21 s loop of three conversations. A lunch talk at a picnic table, a walk-through beside a slab,
   then a plan review in an office. The camera travels from one to the next and back round to lunch without a cut.
   Figures, colours, hills and trees come from home-scene/scene.js, so it matches the other scenes.
   Illustration only: the people are not real people, and the drawings show no real project or results.
   Reduced motion shows the lunch talk, still. */
(()=>{
const K=window.__obKit,root=document.getElementById('assistScene');if(!K||!root)return;
const {PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.as-view'),svg=view.querySelector('svg'),line=root.querySelector('.as-line'),btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=398,W=448,H=280,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)};
let seed=91;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* the ground repeats every LEN. Hills and distant trees move at 3/8 and 5/8 of the camera, so they line up again after one lap. */
const LEN=1920,SHOT=7,MOVE=1.5,LOOP=SHOT*3,STILL=3.1,CX=[230,870,1510],CAPS=['Over lunch with the crew','Beside the work in the field','Around the plans in the office'];

/* ---------- props ---------- */
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const shadow=(x,y,w)=>`<path d="M${x} ${y}q${w*.3} -7 ${w} -2q${w*.05} 5 ${-w*.15} 6q${-w*.5} 3 ${-w*.85} -4z" fill="url(#hs-cast)"/>`;
const hat=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0C-12 -13 -5 -17 1 -17C9 -17 13 -11 13 0z" fill="${G('hat')}"/><path d="M-4 -15.6Q-7 -8 -6.6 -.6M5 -16Q8 -8 7.6 -.6" fill="none" stroke="${PAL.hat[2]}" stroke-width="1.1"/><path d="M-13 -1Q3 -3 20 0Q19 2.4 14 2.4H-13z" fill="${PAL.hat[1]}"/></g>`;
const mug=(x,y,c)=>`<path d="M${x} ${y-10}h9v9q-4.5 2 -9 0z" fill="${c}"/><path d="M${x+9} ${y-8}q5 0 4 4t-4 2" fill="none" stroke="${c}" stroke-width="1.8"/><ellipse cx="${x+4.5}" cy="${y-10}" rx="4.5" ry="1.3" fill="#4A2F20"/>`;
const lunchbox=(x,y,c)=>`<path d="M${x} ${y-13}h30v13h-30z" fill="${c[1]}"/><path d="M${x} ${y-13}h30v4h-30z" fill="${c[2]}"/><path d="M${x+1} ${y-14}l-3 -14q14 -5 28 0l3 14z" fill="${c[0]}"/><path d="M${x+3} ${y-16}l-2 -9q12 -3 23 0l2 9z" fill="${c[2]}" opacity=".55"/><path d="M${x+12} ${y-10}h6v4h-6z" fill="${G('steel')}"/>`;
const bubble=(id,d,art)=>`<g id="as-${id}" ><path d="M${d*2} 0L${d*-3} -13H${d*9}z" fill="#fff"/><rect x="-23" y="-48" width="46" height="37" rx="11" fill="#fff" stroke="#123B32" stroke-opacity=".16"/><g transform="translate(0 -29.5)">${art}</g></g>`;
const INK='#123B32',st=`fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
const ASK=`<path d="M-5.5 -4.5a5.5 5.5 0 1 1 8.5 4.7q-3 2 -3 4.3" ${st}/><circle cy="9.5" r="1.9" fill="${INK}"/>`;
const CYL=`<path d="M-7 -8V8Q0 12 7 8V-8" fill="#C9CEC8" stroke="${INK}" stroke-width="2.2"/><ellipse cy="-8" rx="7" ry="2.8" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`;
const CLOCK=`<circle r="10.5" ${st}/><path d="M0 -6V0L4 3" ${st}/>`;
const SKY=`<circle cx="-5" cy="-4" r="5" fill="#F2B84B"/><path d="M-9 8a5 5 0 0 1 1 -9.8a7 7 0 0 1 13 -1a5.5 5.5 0 0 1 1 10.8z" fill="#DCE8EC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
const LAYERS=`<path d="M-12 -7H12V-1H-12z" fill="#BDEB73" stroke="${INK}" stroke-width="2"/><path d="M-12 -1H12V8H-12z" fill="#D8CFB8" stroke="${INK}" stroke-width="2"/><path d="M-7 3.5h1M0 4.5h1M6 3h1" ${st}/>`;

/* ---------- lunch: a picnic table seen from its end ---------- */
const plank=(x,y,w,h=7)=>`<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="${G('wood')}"/><path d="M${x} ${y}h${w}" stroke="#F0CD9A" stroke-width="1.8"/>`;
const wood=PAL.wood[2];
const lunchBack=fir(26,326,150,1)+fir(66,322,112,0)+fir(392,325,142,1)+fir(432,322,104,0)+fir(470,326,150,1);
const lunch=`${shadow(110,402,300)}<path d="M206 346L182 399M254 346L278 399" stroke="${wood}" stroke-width="7" stroke-linecap="round"/><path d="M112 371H348" stroke="${wood}" stroke-width="7"/>${plank(108,362,56)}${plank(296,362,56)}`;
const lunchTop=`${plank(168,341,124)}${lunchbox(182,341,PAL.teal)}${lunchbox(250,341,PAL.rust)}<path d="M219 341l2 -4h18l2 4z" fill="#F7F3E4"/><path d="M222 337l8 -7l8 7z" fill="#E7C48E"/><path d="M223 336.5h14" stroke="#7FA947" stroke-width="2"/><circle cx="246" cy="337" r="4" fill="#C2543B"/>`;
const cooler=`${shadow(366,402,70)}<path d="M362 372h50v28h-50z" fill="${G('navy')}"/><path d="M359 364h56v9h-56z" fill="#fff"/><path d="M359 370h56v3h-56z" fill="#C2C6BD"/>`+hat(386,363,.95);

/* ---------- field: a new slab in its forms ---------- */
const FX0=868,FX1=1190,FF=378,FB=334,FD=40;
const slab=`<path d="M${FX0} ${FF}H${FX1}L${FX1+FD} ${FB}H${FX0+FD}z" fill="#AEB6B1"/><path d="M${FX0} ${FF}H${FX1}L${FX1+FD} ${FB}H${FX0+FD}z" fill="url(#as-wet)"/>${times(26,()=>{const u=rnd(),x=rr(FX0+14,FX1-50)+FD*u,y=FF-(FF-FB)*u;return`<path d="M${f(x)} ${f(y)}q16 -4 34 0" fill="none" stroke="${rnd()<.6?'#E9EDE8':'#828B86'}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`})}
<path d="M${FX0+FD} ${FB}H${FX1+FD}" stroke="${wood}" stroke-width="4"/><path d="M${FX0+FD} ${FB-2}H${FX1+FD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${FX0-3} ${FF}L${FX0+FD-3} ${FB-2}h5L${FX0+3} ${FF}z" fill="${PAL.wood[1]}"/>
<path d="M${FX0-3} ${FF}H${FX1}V${FF+13}H${FX0-3}z" fill="${G('wood')}"/><path d="M${FX0-3} ${FF}H${FX1}" stroke="#F0CD9A" stroke-width="2"/>${times(4,i=>`<path d="M${FX0+26+i*84} ${FF+2}h7v22h-7z" fill="${G('wood')}"/>`)}`;
const field=K.sack(612,372)+K.sack(690,369);
const cone=(x,y)=>`${shadow(x-9,y+1,34)}<path d="M${x-11} ${y-3}h22v4h-22z" fill="#A9481F"/><path d="M${x-7} ${y-3}L${x-2} ${y-27}h4L${x+7} ${y-3}z" fill="#DD7434"/><path d="M${x-5} ${y-12}l1.5 -6h7l1.5 6z" fill="#fff"/>`;

/* ---------- office: cut away like the testing lab in the home page scene ---------- */
const O0=1268,O1=1752;
const office=`${shadow(O1,402,90)}<path d="M${O0} 168H${O1}V402H${O0}z" fill="url(#as-wall)"/><path d="M${O0} 366H${O1}V402H${O0}z" fill="url(#as-floor)"/><path d="M${O0} 365H${O1}" stroke="#8FA097" stroke-width="3"/>
<g clip-path="url(#as-pane)"><path d="M1300 196h112v86h-112z" fill="url(#hs-sky)"/><path d="M1300 262l24 -22l18 12l26 -30l20 22l24 -12v60h-112z" fill="#8FB0AC"/>${fir(1318,290,46,1)}${fir(1342,292,34,0)}${fir(1394,290,52,1)}</g><path d="M1300 196h112v86h-112zM1356 196v86" fill="none" stroke="#fff" stroke-width="5"/><path d="M1294 283h124v6h-124z" fill="#C4CEC6"/><path d="M1300 366L1412 366L1470 402H1330z" fill="#FFF6D6" opacity=".45"/>
<path d="M1566 190h150v92h-150z" fill="#0E2F28" opacity=".14" transform="translate(3 4)"/><path d="M1566 190h150v92h-150z" fill="#FDFCF6" stroke="${G('wood')}" stroke-width="5"/>
<g fill="none" stroke="#4E7F93" stroke-width="1.5"><path d="M1578 262H1704M1590 262V214H1640V230H1690V262M1614 214V262M1590 238H1614M1664 230V262"/><path d="M1590 206H1640M1590 203v6M1640 203v6M1698 230V262M1695 230h6M1695 262h6" stroke-width="1"/></g><path id="as-hi" d="M1614 262V214H1640V230H1690V262z" fill="#BDEB73"/><path d="M1590 262V214H1640V230H1690V262z" fill="none" stroke="#123B32" stroke-width="2.2"/><path d="M1578 270h50M1578 275h34" stroke="#A9B7B0" stroke-width="2"/>
<path d="M1486 168v14M1534 168v14" stroke="#33433E" stroke-width="2"/><path d="M1472 182h76l8 12h-92z" fill="${G('paint')}"/><path d="M1466 194h88l66 142h-220z" fill="url(#hs-lamp)" opacity=".7"/>
<path d="M1254 150H1766V170H1254z" fill="#22322E"/><path d="M${O0} 170H${O1}V179H${O0}z" fill="#22322E" opacity=".16"/><path d="M${O0-8} 168h14v236h-14zM${O1-6} 168h14v236h-14z" fill="${G('paint')}"/>`;
const chair=(x,d)=>`<g transform="translate(${x} 0) scale(${d} 1)"><path d="M-18 362L-24 308" stroke="#2B3B37" stroke-width="6" stroke-linecap="round"/><path d="M-20 362H20" stroke="#33473F" stroke-width="8" stroke-linecap="round"/><path d="M0 366V390M-15 398L0 389L15 398" fill="none" stroke="#3B4643" stroke-width="4" stroke-linecap="round"/></g>`;
const TT=333,TB=357,tx=(x,v)=>1510+(x-1510)*(1+.12*v);/* v: 0 at the far edge of the table, 1 at the near edge */
const P=(x,v)=>`${f(tx(x,v))} ${f(TT+(TB-TT)*v)}`;
const table=`<path d="M1412 402L1626 396L1660 403H1420z" fill="url(#hs-cast)"/><path d="M1424 362h9v38h-9zM1587 362h9v38h-9z" fill="${G('wood')}"/><path d="M${P(1416,0)}L${P(1604,0)}L${P(1604,1)}L${P(1416,1)}z" fill="#D9B27F"/><path d="M${P(1416,1)}H${f(tx(1604,1))}V${TB+7}H${f(tx(1416,1))}z" fill="${G('wood')}"/><path d="M${P(1416,1)}H${f(tx(1604,1))}" stroke="#F3D6A8" stroke-width="1.8"/>
<path d="M${P(1450,.14)}L${P(1568,.1)}L${P(1572,.95)}L${P(1446,.92)}z" fill="#6E5130" opacity=".35"/><path d="M${P(1449,.06)}L${P(1567,.06)}L${P(1570,.86)}L${P(1445,.86)}z" fill="#FBFBF5"/>
<path d="M${P(1460,.2)}L${P(1512,.2)}L${P(1512,.4)}L${P(1552,.4)}L${P(1553,.74)}L${P(1458,.74)}zM${P(1484,.2)}L${P(1483,.74)}M${P(1459,.46)}L${P(1484,.46)}M${P(1530,.4)}L${P(1530,.74)}" fill="none" stroke="#4E7F93" stroke-width="1.3"/><path id="as-trace" pathLength="1" d="M${P(1484,.2)}L${P(1512,.2)}L${P(1512,.4)}L${P(1552,.4)}L${P(1553,.74)}L${P(1483,.74)}z" fill="none" stroke="#5B9A2E" stroke-width="2.6" stroke-linejoin="round"/>
${hat(1590,345,.8)}${mug(1432,350,'#B56C3B')}`;

/* ---------- people ---------- */
const ppl={
 a:figure('asa',1,{skin:'s3',top:'lime',sleeve:'shirt',pants:'denim',belt:1,hair:'#2A1C14'}),
 b:figure('asb',-1,{skin:'s4',top:'lime',sleeve:'rust',pants:'pants',cut:'long',hair:'#1A120E'}),
 c:figure('asc',1,{skin:'s1',top:'teal',sleeve:'teal',pants:'khaki',beard:1,hair:'#6B4A30'}),
 d:figure('asd',1,{skin:'s2',hat:1,sleeve:'shirt',pants:'pants',belt:1,hair:'#1D1411'}),
 e:figure('ase',1,{skin:'s5',hat:1,top:'navy',sleeve:'navy',pants:'khaki',glasses:1,hair:'#7A4A2A'}),
 g:figure('asg',-1,{skin:'s4',hat:1,sleeve:'rust',pants:'denim',boots:'rubber',beard:1,hair:'#15100E'}),
 h:figure('ash',1,{skin:'s2',top:'navy',sleeve:'navy',pants:'pants',glasses:1,hair:'#1D1411'}),
 i:figure('asi',1,{skin:'s1',top:'teal',sleeve:'teal',pants:'pants',cut:'long',hair:'#6B3E22'}),
 j:figure('asj',-1,{skin:'s4',top:'lime',sleeve:'shirt',pants:'denim',beard:1,hair:'#15100E'}),
 k:figure('ask',-1,{skin:'s3',top:'rust',sleeve:'rust',pants:'khaki',cut:'long',hair:'#2A1C14'})};
const pebbles=(x0,x1)=>times(Math.round((x1-x0)/3),()=>{const y=rr(338,424),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(x0,x1))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`});
const turf=(x0,x1,y,s)=>{let o='';for(let x=x0;x<x1;x+=rr(12,38))o+=K.tuft(x,rr(y,y+8),s,['#7E9B62','#5F8056','#6F9059'][Math.floor(rnd()*3)]);return o};
/* the first stretch is drawn again after the office, where the camera ends its lap */
const verge=`${turf(-20,560,328,.7)}${turf(-10,520,420,1.3)}`,ground=`<path d="M-20 322H2460V450H-20z" fill="url(#hs-gnd)"/><path d="M-60 322H520Q600 330 640 450H-60z" fill="#8FA56E" opacity=".75"/>`;
const lap=(p,n,art)=>times(n,i=>`<g transform="translate(${i*p} 0)">${art}</g>`);
/* gradients in a hidden drawing can't be used from another one, so this scene keeps its own copies under its own names */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join(''),own=s=>s.replace(/id="hs-/g,'id="ag-');
const markup=`<defs><linearGradient id="as-wall" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#F3F0E4"/><stop offset="1" stop-color="#D5DDD4"/></linearGradient><linearGradient id="as-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9B5A2"/><stop offset="1" stop-color="#8F8C7C"/></linearGradient>
<linearGradient id="as-wet" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#55605B" stop-opacity=".35"/></linearGradient><clipPath id="as-pane"><path d="M1300 196h112v86h-112z"/></clipPath>${own(kit)}</defs>
<g id="as-sky"><path d="M-20 100H${W+20}V340H-20z" fill="url(#hs-sky)"/><circle cx="70" cy="196" r="130" fill="url(#hs-sun)"/><g id="as-cl">${K.cloud(120,186,.7)}${K.cloud(350,172,.9)}</g><g transform="translate(-30 26)">${K.peaks}</g></g>
<g id="as-hills" transform="translate(0 0)">${lap(K.hillP,3,K.hills)}</g><g id="as-mids">${lap(K.midP,3,K.midBase+K.mids.map(m=>`<g transform="translate(${f(m[0])} 0)">${m[1].replace(/^<g transform="translate\([-\d.]+ /,'<g transform="translate(0 ')}</g>`).join(''))}</g>
<g id="as-world">${ground}<g transform="translate(${LEN} 0)"><path d="M-60 322H520V450H-60Q-100 380 -60 322z" fill="#8FA56E" opacity=".75"/></g>
${fir(560,324,128,1)}${fir(600,322,92,0)}${fir(806,322,118,1)}${fir(842,320,84,0)}${fir(1040,320,96,0)}${fir(1078,322,136,1)}${fir(1120,320,102,0)}${fir(1200,324,140,1)}${fir(1236,322,100,0)}${fir(1800,324,130,1)}
${pebbles(590,1830)}
<g id="as-field">${field}${slab}${ppl.g}${ppl.d}${ppl.e}${cone(1012,411)}${bubble('q2',-1,SKY)}${bubble('r2',1,CLOCK)}</g>
<g id="as-office">${office}${ppl.i}${ppl.j}${chair(1376,1)}${chair(1646,-1)}${ppl.h}${ppl.k}${table}<g id="as-pen"><path stroke="#E0B23C" stroke-width="3" stroke-linecap="round"/><path stroke="#26312E" stroke-width="2" stroke-linecap="round"/></g>${bubble('q3',-1,ASK)}${bubble('r3',-1,LAYERS)}</g>
<g id="as-lunch">${lunchBack}${verge}${ppl.c}${lunch}${ppl.a}${ppl.b}${lunchTop}${cooler}${bubble('q1',1,ASK)}${bubble('r1',-1,CYL)}</g></g>`;
const mine=s=>s.replace(/url\(#hs-/g,'url(#ag-');
svg.innerHTML=mine(markup);
const $=id=>svg.querySelector('#'+id),el={};for(const k of['pen','cl','hills','mids','world','field','office','lunch','hi','trace','q1','r1','q2','r2','q3','r3'])el[k]=$('as-'+k);
for(const n of'abcdeghijk'){const id='as'+n,q=k=>$('hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse class="as-m" cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild}
/* things held: they follow a hand, and sit in front of the figure's body */
FIG.asa.el.tool.innerHTML=mine('<path d="M-1 -9l12 1l1 7l-13 1z" fill="#E7C48E"/><path d="M-1 -5l13 1" stroke="#7FA947" stroke-width="2.2"/>');
FIG.asb.el.tool.innerHTML=mine(mug(-5,4,'#437778'));
FIG.asc.el.tool.innerHTML=mine(`<g transform="scale(.8)">${K.cylinder()}</g>`);
FIG.asd.el.tool.innerHTML=mine(`<g transform="rotate(-14)"><path d="M-4 -24h25v32h-25z" fill="#7C5633"/><path d="M-2 -21h21v27h-21z" fill="#fff"/><path d="M4 -26h9v5h-9z" fill="${G('steel')}"/><path d="M1 -15h15M1 -10h15M1 -5h10M1 0h13" stroke="#8FA097" stroke-width="1.6"/></g>`);
FIG.ase.el.tool.innerHTML=mine('<path d="M-20 -3.5h42v8h-42z" fill="#FBFBF5"/><path d="M-20 1h42v3.5h-42z" fill="#C9D3CF"/><ellipse cx="22" cy=".5" rx="2.2" ry="4" fill="#A9B7B0"/><path d="M-2 -3.5h4v8h-4z" fill="#C2543B"/>');
FIG.asg.el.tool.innerHTML=mine(`<path d="M-16 6h30l3 3h-34z" fill="${G('steel')}"/><path d="M-4 6q0 -6 6 -6" fill="none" stroke="#3B4643" stroke-width="2.6"/>`);
FIG.ash.el.tool.innerHTML=mine('<path d="M-1 9L8 -10" stroke="#E0B23C" stroke-width="2.6" stroke-linecap="round"/><path d="M-2.4 12L-1 9" stroke="#26312E" stroke-width="2"/>');
FIG.ask.el.tool.innerHTML=mine(mug(-4,5,'#F1EFE6'));

/* ---------- movement ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'};
const pop=(e,x,y,t,a,b)=>{const p=clamp((t-a)/.35),q=clamp((b-t)/.25),s=Math.min(p<1?1-Math.pow(1-p,3)+.18*Math.sin(Math.PI*p):1,ease(q));show(e,s>.01);if(s>.01)e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`)};
/* a mouth that opens unevenly, as in speech, between a and b */
const talk=(id,t,a,b)=>{const on=clamp((t-a)/.15)*clamp((b-t)/.15);FIG[id].m.setAttribute('ry',f(on*Math.max(0,1.1+1.1*Math.sin(t*15)+.8*Math.sin(t*23+1))));return on};
const hold=(id,h,r=0)=>place(FIG[id].el.tool,h[0],h[1],r);
const nod=(t,a,b)=>3.5*Math.sin((t-a)*7)*clamp((t-a)/.3)*clamp((b-t)/.3);

function lunchScene(u){const w=(p,o=0)=>Math.sin(TAU*u/p+o);
 /* the visitor shows a test cylinder; one mason asks, the visitor answers */
 const qa=talk('asb',u,1,2.7),an=talk('asc',u,3.1,5.7),up=ease((u-2.9)/.6)*ease((6.3-u)/.6);
 const cy=[mix(256,262,up),mix(306,288,up)+1.2*w(1.7)];hold('asc',[cy[0],cy[1]+13]);
 pose('asc',{hip:[226,307+.5*w(3)],lean:3+2*up,head:2+nod(u,1.6,2.8)-2*an,hf:cy,hb:[mix(214,250,up),mix(312,298,up)+3*an*w(.9)],ff:[232,GY-10],fb:[214,GY-11]});
 const bite=ease((u-.2)/.5)*ease((1.5-u)/.5)+ease((u-4.3)/.5)*ease((5.7-u)/.5),s=[mix(166,153,bite),mix(331,303,bite)];hold('asa',[s[0]+3,s[1]-1],-14*bite);
 pose('asa',{hip:[136,353],lean:7-3*bite,head:-3+nod(u,3.2,4.3),hf:s,hb:[s[0]-2+6*(1-bite),s[1]+3],ff:[178,GY],fb:[164,GY-2]});
 const g=[mix(300,284,qa),mix(332,306,qa)+3*qa*w(.8)],m=[298,334];hold('asb',[m[0]-2,m[1]+2]);
 pose('asb',{hip:[324,353],lean:-6-3*qa,head:-3*qa-4+nod(u,3.5,5.5),hf:g,hb:m,ff:[284,GY],fb:[298,GY-2]});
 pop(el.q1,302,262,u,1,2.9);pop(el.r1,196,226,u,3.1,5.8)}

function fieldScene(u){const w=(p,o=0)=>Math.sin(TAU*u/p+o);
 /* the finisher raises the weather; the engineer points along the slab; the foreman writes it down */
 const qa=talk('asg',u,.6,2.7),an=talk('ase',u,3,5.6),pt=ease((u-2.9)/.6)*ease((6.3-u)/.6),wr=ease((u-3.2)/.5);
 const gl=[964,mix(330,326,qa)];hold('asg',[gl[0]-2,gl[1]]);
 pose('asg',{hip:[984+.6*w(3.5),312],lean:-3-3*qa,head:qa*-5+3*pt+nod(u,3.7,5.4),hf:[mix(966,950,qa),mix(322,280,qa)+3*qa*w(.85)],hb:gl,ff:[974,GY-6],fb:[996,GY-8]});
 const roll=[848,326];hold('ase',[roll[0]+3,roll[1]],-24);
 pose('ase',{hip:[846+4*pt,317],lean:2+5*pt,head:1+4*pt+nod(u,1.2,2.6),hf:[mix(862,904,pt),mix(322,297,pt)+2*an*w(1)],hb:roll,ff:[858,GY],fb:[834,GY-2]});
 const b=[792,302];hold('asd',[b[0]-4,b[1]+4]);
 pose('asd',{hip:[762+.5*w(3.2),317],lean:3,head:mix(1,11,wr)+nod(u,1.5,2.5),hf:[b[0]+4+wr*(3*w(.34)),b[1]-6+wr*2*w(.9)],hb:[b[0]-4,b[1]+8],ff:[772,GY],fb:[748,GY-2]});
 pop(el.q2,966,226,u,.7,2.9);pop(el.r2,874,226,u,3.1,5.7)}

function officeScene(u){const w=(p,o=0)=>Math.sin(TAU*u/p+o);
 /* a question from the end of the table; the answer is traced on the plan, and the wall drawing lights up to match */
 const qa=talk('ash',u,.5,2.2),an=talk('asi',u,2.6,5.7),tr=ease((u-2.7)/2.6),out=ease((7.2-u)/.5);
 el.trace.setAttribute('stroke-dasharray',`${tr.toFixed(3)} 2`);el.trace.setAttribute('opacity',tr>.002?1:0);el.hi.setAttribute('opacity',f(ease((u-3)/1.6)*85)/100);
 const path=[[1484,.2],[1512,.2],[1512,.4],[1552,.4],[1553,.74],[1483,.74],[1484,.2]],len=[28,5,41,8,74,13],q=(()=>{let s=tr*169,i=0;while(i<5&&s>len[i])s-=len[i++];return i+Math.min(1,s/len[i])})(),n=Math.min(path.length-2,Math.floor(q)),z=q-n,v=mix(path[n][1],path[n+1][1],z),fx=tx(mix(path[n][0],path[n+1][0],z),v),fy=TT+(TB-TT)*v,on=ease((u-2.1)/.5);
 const hp=[mix(1488,Math.min(fx-6,1530),on),mix(324,fy-22,on)],tip=[mix(1498,fx,on),mix(338,fy,on)],le=Math.hypot(tip[0]-hp[0],tip[1]-hp[1]),nb=[tip[0]+(hp[0]-tip[0])*4/le,tip[1]+(hp[1]-tip[1])*4/le];
 el.pen.children[0].setAttribute('d',`M${f(hp[0])} ${f(hp[1])}L${f(nb[0])} ${f(nb[1])}`);el.pen.children[1].setAttribute('d',`M${f(nb[0])} ${f(nb[1])}L${f(tip[0])} ${f(tip[1])}`);
 pose('asi',{hip:[1462+16*on,308],lean:mix(5,34,on),head:mix(0,-12,on)-1.5*an,hf:hp,hb:[1478,337],ff:[1470,GY-10],fb:[1450,GY-11]});
 pose('asj',{hip:[1562,308],lean:-14,head:-8+nod(u,3.6,5.6),hf:[1540,338],hb:[1572,338],ff:[1552,GY-10],fb:[1574,GY-11]});
 const wr=ease((u-3.4)/.5),hd=[1424-10*qa+3*wr*w(.36),341-26*qa+1.3*wr*w(.8)+2*qa*w(.8)];hold('ash',[hd[0]+3,hd[1]-2]);
 pose('ash',{hip:[1380,352],lean:9,head:mix(-6,7,wr),hf:hd,hb:[1412,344],ff:[1414,GY],fb:[1398,GY-2]});
 const g=[1612,343],m=[1606,341];hold('ask',[m[0]-2,m[1]+1]);
 pose('ask',{hip:[1642,352],lean:-6+.5*w(3.4),head:-2+nod(u,1,2)+nod(u,3.9,5.4),hf:g,hb:m,ff:[1606,GY],fb:[1622,GY-2]});
 pop(el.q3,1398,258,u,.6,2.3);pop(el.r3,1470,228,u,2.7,5.7)}

let cap=-1;
function draw(t){
 const k=Math.floor(t/SHOT)%3,u=t-k*SHOT,p=ease((u-(SHOT-MOVE))/MOVE),next=CX[k+1]||CX[0]+LEN;
 /* a slow drift while people talk, then the move to the next place */
 const drift=(q,s)=>s*14*(q/(SHOT-MOVE)-.5),a=CX[k]+drift(Math.min(u,SHOT-MOVE),1),cx=mix(a,next-7,p),x=cx-W/2;
 el.world.setAttribute('transform',`translate(${f(-x)} 0)`);el.hills.setAttribute('transform',`translate(${f(-(x+200)*.375)} 18)`);el.mids.setAttribute('transform',`translate(${f(-(x+200)*.625)} 14)`);el.cl.setAttribute('transform',`translate(${f(8*Math.sin(TAU*t/LOOP))} 0)`);
 const vis=c=>Math.abs(cx-c)<W/2+260,wrap=cx>1300;
 /* each scene's clock keeps running a little past its shot, so nobody freezes as the camera leaves */
 const local=i=>{let v=t-i*SHOT;if(v<-SHOT*1.5)v+=LOOP;else if(v>SHOT*1.5)v-=LOOP;return v};
 show(el.lunch,vis(CX[0])||wrap);el.lunch.setAttribute('transform',`translate(${wrap?LEN:0} 0)`);
 if(vis(CX[0])||wrap)lunchScene(local(0));if(vis(CX[1]))fieldScene(local(1));if(vis(CX[2]))officeScene(local(2));
 show(el.field,vis(CX[1]));show(el.office,vis(CX[2]));
 const c=(u>SHOT-MOVE/2?k+1:k)%3;if(c!==cap)line.textContent=CAPS[cap=c]}

/* ---------- play, pause, reduced motion ---------- */
svg.setAttribute('viewBox',`0 ${428-H} ${W} ${H}`);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,prev=0,raf=0,seen=false,held=false;
const loop=n=>{clock=(clock+Math.min(.1,(n-prev)/1000))%LOOP;prev=n;draw(clock);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(STILL);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
window.__obAssist={seek(t){held=true;run();clock=t;draw(t)}};
})();
