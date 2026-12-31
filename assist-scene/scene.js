/* Get Involved page, top: a 21 s loop of the three ways OpenBatch helps. A lunchbox presentation to nine architects and engineers
   in a conference room, a site visit beside a new slab, then an office meeting over plans. The camera travels from one to the next
   and back round to the start without a cut. The buttons under the picture name each scene and jump to it.
   Figures, colours, hills and trees come from home-scene/scene.js, so it matches the other scenes.
   Illustration only: the people are not real people, and the slides and drawings show no real project or results.
   Reduced motion shows one still picture for each button. */
(()=>{
const K=window.__obKit,root=document.getElementById('assistScene');if(!K||!root)return;
const {PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.as-view'),svg=view.querySelector('svg'),tabs=[...root.querySelectorAll('.as-tabs button')],btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=398,W=448,H=280,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)};
let seed=91;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* the ground repeats every LEN. Hills and distant trees move at 3/8 and 5/8 of the camera, so they line up again after one lap. */
const LEN=1920,SHOT=7,MOVE=1.5,LOOP=SHOT*3,STILL=[2.2,11.3,18],CX=[230,870,1510];

/* ---------- props ---------- */
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const shadow=(x,y,w)=>`<path d="M${x} ${y}q${w*.3} -7 ${w} -2q${w*.05} 5 ${-w*.15} 6q${-w*.5} 3 ${-w*.85} -4z" fill="url(#hs-cast)"/>`;
const hat=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0C-12 -13 -5 -17 1 -17C9 -17 13 -11 13 0z" fill="${G('hat')}"/><path d="M-4 -15.6Q-7 -8 -6.6 -.6M5 -16Q8 -8 7.6 -.6" fill="none" stroke="${PAL.hat[2]}" stroke-width="1.1"/><path d="M-13 -1Q3 -3 20 0Q19 2.4 14 2.4H-13z" fill="${PAL.hat[1]}"/></g>`;
const mug=(x,y,c)=>`<path d="M${x} ${y-10}h9v9q-4.5 2 -9 0z" fill="${c}"/><path d="M${x+9} ${y-8}q5 0 4 4t-4 2" fill="none" stroke="${c}" stroke-width="1.8"/><ellipse cx="${x+4.5}" cy="${y-10}" rx="4.5" ry="1.3" fill="#4A2F20"/>`;
const lunchbox=(x,y,c)=>`<path d="M${x} ${y-13}h30v13h-30z" fill="${c[1]}"/><path d="M${x} ${y-13}h30v4h-30z" fill="${c[2]}"/><path d="M${x+1} ${y-14}l-3 -14q14 -5 28 0l3 14z" fill="${c[0]}"/><path d="M${x+3} ${y-16}l-2 -9q12 -3 23 0l2 9z" fill="${c[2]}" opacity=".55"/><path d="M${x+12} ${y-10}h6v4h-6z" fill="${G('steel')}"/>`;
const bubble=(id,d,art)=>`<g id="as-${id}" ><path d="M${d*2} 0L${d*-3} -13H${d*9}z" fill="#fff"/><rect x="-23" y="-48" width="46" height="37" rx="11" fill="#fff" stroke="#123B32" stroke-opacity=".16"/><g transform="translate(0 -29.5)">${art}</g></g>`;
const INK='#123B32',st=`fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
const ASK=`<path d="M-5.5 -4.5a5.5 5.5 0 1 1 8.5 4.7q-3 2 -3 4.3" ${st}/><circle cy="9.5" r="1.9" fill="${INK}"/>`;
const PLAN=`<path d="M-11 9V-9H2V-3H11V9z" fill="#BDEB73" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-11 1H-2M2 -3V9" ${st}/>`;
const CLOCK=`<circle r="10.5" ${st}/><path d="M0 -6V0L4 3" ${st}/>`;
const SKY=`<circle cx="-5" cy="-4" r="5" fill="#F2B84B"/><path d="M-9 8a5 5 0 0 1 1 -9.8a7 7 0 0 1 13 -1a5.5 5.5 0 0 1 1 10.8z" fill="#DCE8EC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
const LAYERS=`<path d="M-12 -7H12V-1H-12z" fill="#BDEB73" stroke="${INK}" stroke-width="2"/><path d="M-12 -1H12V8H-12z" fill="#D8CFB8" stroke="${INK}" stroke-width="2"/><path d="M-7 3.5h1M0 4.5h1M6 3h1" ${st}/>`;

/* ---------- conference room: a talk over lunch. The far side of the table is in side view, the near side from behind ---------- */
const wood=PAL.wood[2],R0=-14,R1=474,TF=333,TN=370;
const slide=(id,art)=>`<g id="as-${id}">${art}</g>`,words=(x,y,s,t,c='#fff')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}">${t}</text>`;
const screen=`<path d="M80 180h146v92h-146z" fill="#0E2F28" opacity=".16" transform="translate(3 5)"/><path d="M78 178h150v94h-150z" fill="#1B2825"/><g clip-path="url(#as-scr)"><path d="M82 182h142v86h-142z" fill="#123B32"/>
${slide('s0',`<path d="M82 200h142v68h-142z" fill="url(#hs-sky)"/><path d="M82 236l26 -18l20 12l30 -22l28 20l38 -14v54h-142z" fill="#8FB0AC"/><path d="M82 244h142v24h-142z" fill="#8FA56E"/><path d="M146 244h10l40 24h-86z" fill="#D5DAD2"/><path d="M151 246v3M151 253v4M151 261v6" stroke="#8B938D" stroke-width="1.4"/>${fir(98,248,26,1)}${fir(210,248,30,0)}`)}
${slide('s1',`<path d="M82 200h142v68h-142z" fill="#F7F7F2"/><g transform="translate(118 256) scale(1.35)">${K.cylinder()}</g><path d="M150 236h58v18h-58z" fill="${G('conc')}"/><path d="M150 236l5 -5h58l-5 5z" fill="#DADED8"/><path d="M208 236l5 -5v18l-5 5z" fill="#6C746F"/>`)}
${slide('s2',`<path d="M82 200h142v68h-142z" fill="#F7F7F2"/><path d="M98 222h110v14h-110z" fill="#BDEB73"/><path d="M98 236h110v12h-110z" fill="#C9BE9F"/><path d="M98 248h110v10h-110z" fill="#94835F"/><path d="M98 222h110" stroke="#123B32" stroke-width="2"/>${times(16,i=>`<circle cx="${102+i*6.8}" cy="${241+i%3*2}" r="1.5" fill="#7A6B4C"/>`)}`)}
${K.logo(88,185,.115)}${words(104,194.5,8.6,'Lower-carbon concrete')}</g>`;
const meal=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">${lunchbox(0,0,c)}</g>`;
const wrap=(x,y)=>`<path d="M${x-3} ${y}l3 -4h20l3 4z" fill="#F7F3E4"/><path d="M${x+2} ${y-3}l8 -7l8 7z" fill="#E7C48E"/><path d="M${x+3} ${y-3.6}h14" stroke="#7FA947" stroke-width="1.8"/>`;
const water=(x,y)=>`<path d="M${x} ${y}v-13q0 -3 2 -4v-3h4v3q2 1 2 4v13z" fill="#CFE6EC" stroke="#8FB9C6" stroke-width=".8"/><path d="M${x} ${y-10}h8v5h-8z" fill="#5599BC"/>`;
const pad=(x,y)=>`<path d="M${x} ${y}l4 -8h20l-2 8z" fill="#fff"/><path d="M${x+5} ${y-5.5}h13M${x+4} ${y-3}h12" stroke="#A9B7B0" stroke-width="1"/>`;
const room=`<path d="M${R0} 168H${R1}V360H${R0}z" fill="url(#as-wall)"/><path d="M${R0} 352H${R1}V452H${R0}z" fill="url(#as-floor)"/><path d="M${R0} 351H${R1}" stroke="#8FA097" stroke-width="3"/>
<g clip-path="url(#as-pane2)"><path d="M322 190h130v72h-130z" fill="url(#hs-sky)"/><path d="M322 244l24 -20l22 12l28 -28l24 20l32 -14v60h-130z" fill="#8FB0AC"/>${fir(340,268,44,1)}${fir(364,268,32,0)}${fir(436,268,48,1)}</g><path d="M322 190h130v72h-130zM387 190v72" fill="none" stroke="#fff" stroke-width="5"/><path d="M316 263h142v6h-142z" fill="#C4CEC6"/>
<circle cx="275" cy="212" r="15" fill="#fff" stroke="#22322E" stroke-width="3"/><path d="M275 212L276.5 203M275 212L281 202" stroke="#22322E" stroke-width="2" stroke-linecap="round"/>${screen}
<path d="M${R0-14} 150H${R1+14}V170H${R0-14}z" fill="#22322E"/><path d="M${R0} 170H${R1}V178H${R0}z" fill="#22322E" opacity=".16"/><path d="M${R0-8} 168h14v284h-14zM${R1-6} 168h14v284h-14z" fill="${G('paint')}"/>`;
const desk=`<path d="M140 372H452V414H140z" fill="#2B2F29" opacity=".34"/><path d="M160 ${TF}H436L462 ${TN}H126z" fill="#D9B27F"/><path d="M160 ${TF}H436L440 ${TF+6}H156z" fill="#fff" opacity=".18"/><path d="M126 ${TN}H462V${TN+8}H126z" fill="${G('wood')}"/><path d="M126 ${TN}H462" stroke="#F3D6A8" stroke-width="1.8"/><path d="M168 ${TN+8}h20v44h-20zM400 ${TN+8}h20v44h-20z" fill="${wood}"/>
${meal(176,349,.72,PAL.teal)}${pad(216,351)}${meal(258,349,.72,PAL.rust)}${wrap(290,350)}${meal(326,349,.72,PAL.navy)}${water(360,350)}${pad(378,351)}${wrap(414,350)}${water(206,366)}${wrap(268,366)}${mug(342,367,'#F1EFE6')}${pad(404,367)}`;
/* the near side, from behind: chair, shoulders, head and hair */
const back=(id,x,o)=>{const t=PAL[o.top],s=PAL[o.skin],h=o.hair;return`<g id="as-${id}"><path d="M${x-25} 432Q${x-31} 374 ${x-20} 361Q${x-11} 354 ${x-6} 350H${x+6}Q${x+11} 354 ${x+20} 361Q${x+31} 374 ${x+25} 432z" fill="${G(o.top)}"/><path d="M${x-5.5} 352V341H${x+5.5}V352Q${x} 356 ${x-5.5} 352z" fill="${s[1]}"/><path d="M${x-9} 351Q${x} 358 ${x+9} 351L${x+7} 347Q${x} 353 ${x-7} 347z" fill="${o.collar||t[0]}"/>
<g id="as-${id}h"><ellipse cx="${x-12}" cy="329" rx="2.6" ry="4" fill="${s[1]}"/><ellipse cx="${x+12}" cy="329" rx="2.6" ry="4" fill="${s[2]}"/><path d="M${x-12} 326C${x-13} 310 ${x+13} 310 ${x+12} 326C${x+12} 338 ${x+7} 344 ${x} 344C${x-7} 344 ${x-12} 338 ${x-12} 326z" fill="${s[1]}"/>${{
 short:`<path d="M${x-12.5} 329C${x-15} 308 ${x+15} 308 ${x+12.5} 329Q${x+10} 338 ${x+7} 339Q${x} 341 ${x-7} 339Q${x-10} 338 ${x-12.5} 329z" fill="${h}"/>`,
 bun:`<circle cx="${x}" cy="309" r="7" fill="${h}"/><path d="M${x-12.8} 330C${x-15} 309 ${x+15} 309 ${x+12.8} 330Q${x+8} 340 ${x} 341Q${x-8} 340 ${x-12.8} 330z" fill="${h}"/><path d="M${x-5} 314q5 3 10 0" stroke="#fff" stroke-opacity=".2" fill="none" stroke-width="1.5"/>`,
 curly:`<g fill="${h}">${times(11,i=>{const a=Math.PI*(.86+1.28*i/10);return`<circle cx="${f(x+13*Math.cos(a))}" cy="${f(326+13*Math.sin(a))}" r="6"/>`})}<circle cx="${x}" cy="327" r="14"/></g>`,
 long:`<path d="M${x-13} 328C${x-16} 307 ${x+16} 307 ${x+13} 328L${x+14} 358Q${x} 364 ${x-14} 358z" fill="${h}"/><path d="M${x-6} 318Q${x-9} 338 ${x-7} 358M${x+4} 316Q${x+7} 338 ${x+5} 359" stroke="#fff" stroke-opacity=".13" fill="none" stroke-width="1.6"/>`}[o.cut]}<path d="M${x-8} 322Q${x-6} 314 ${x+1} 313" stroke="#fff" stroke-opacity=".16" stroke-width="2" fill="none" stroke-linecap="round"/></g>
<path d="M${x-22} 440V386Q${x-22} 376 ${x-12} 376H${x+12}Q${x+22} 376 ${x+22} 386V440z" fill="#33473F"/><path d="M${x-18} 388Q${x-18} 380 ${x-10} 380H${x+8}" fill="none" stroke="#5E7A70" stroke-width="1.6" stroke-linecap="round"/></g>`};
const NEAR=[['n0',186,{skin:'s4',top:'shirt',cut:'short',hair:'#15100E',collar:'#fff'}],['n1',252,{skin:'s5',top:'rust',cut:'long',hair:'#B98A4A'}],['n2',318,{skin:'s1',top:'navy',cut:'short',hair:'#9A9C98',collar:'#fff'}],['n3',384,{skin:'s2',top:'teal',cut:'curly',hair:'#1A120E'}]];
/* far side: where each person sits. Drawn at .82 of full size */
const FS=.82,FY=57,FAR={asa:200,asb:253,asl:306,asm:359,asn:412};

/* ---------- field: a new slab in its forms ---------- */
const FX0=868,FX1=1190,FF=378,FB=334,FD=40;
const slab=`<path d="M${FX0} ${FF}H${FX1}L${FX1+FD} ${FB}H${FX0+FD}z" fill="#AEB6B1"/><path d="M${FX0} ${FF}H${FX1}L${FX1+FD} ${FB}H${FX0+FD}z" fill="url(#as-wet)"/>${times(26,()=>{const u=rnd(),x=rr(FX0+14,FX1-50)+FD*u,y=FF-(FF-FB)*u;return`<path d="M${f(x)} ${f(y)}q16 -4 34 0" fill="none" stroke="${rnd()<.6?'#E9EDE8':'#828B86'}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`})}
<path d="M${FX0+FD} ${FB}H${FX1+FD}" stroke="${wood}" stroke-width="4"/><path d="M${FX0+FD} ${FB-2}H${FX1+FD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${FX0-3} ${FF}L${FX0+FD-3} ${FB-2}h5L${FX0+3} ${FF}z" fill="${PAL.wood[1]}"/>
<path d="M${FX0-3} ${FF}H${FX1}V${FF+13}H${FX0-3}z" fill="${G('wood')}"/><path d="M${FX0-3} ${FF}H${FX1}" stroke="#F0CD9A" stroke-width="2"/>${times(4,i=>`<path d="M${FX0+26+i*84} ${FF}h7v24h-7z" fill="${G('wood')}"/>`)}`;
const field=K.sack(612,372)+K.sack(690,369);
const cone=(x,y)=>`${shadow(x-9,y+1,34)}<path d="M${x-11} ${y-3}h22v4h-22z" fill="#A9481F"/><path d="M${x-7} ${y-3}L${x-2} ${y-27}h4L${x+7} ${y-3}z" fill="#DD7434"/><path d="M${x-5} ${y-12}l1.5 -6h7l1.5 6z" fill="#fff"/>`;

/* ---------- office: cut away like the testing lab in the home page scene ---------- */
const O0=1268,O1=1752;
const office=`${shadow(O1,402,90)}<path d="M${O0} 168H${O1}V402H${O0}z" fill="url(#as-wall)"/><path d="M${O0} 366H${O1}V402H${O0}z" fill="url(#as-floor)"/><path d="M${O0} 365H${O1}" stroke="#8FA097" stroke-width="3"/>
<g clip-path="url(#as-pane)"><path d="M1300 196h112v86h-112z" fill="url(#hs-sky)"/><path d="M1300 262l24 -22l18 12l26 -30l20 22l24 -12v60h-112z" fill="#8FB0AC"/>${fir(1318,290,46,1)}${fir(1342,292,34,0)}${fir(1394,290,52,1)}</g><path d="M1300 196h112v86h-112zM1356 196v86" fill="none" stroke="#fff" stroke-width="5"/><path d="M1294 283h124v6h-124z" fill="#C4CEC6"/><path d="M1300 366L1412 366L1470 402H1330z" fill="#FFF6D6" opacity=".45"/>
<g transform="translate(-131 0)"><path d="M1566 190h150v92h-150z" fill="#0E2F28" opacity=".14" transform="translate(3 4)"/><path d="M1566 190h150v92h-150z" fill="#FDFCF6" stroke="${G('wood')}" stroke-width="5"/>
<g fill="none" stroke="#4E7F93" stroke-width="1.5"><path d="M1578 262H1704M1590 262V214H1640V230H1690V262M1614 214V262M1590 238H1614M1664 230V262"/><path d="M1590 206H1640M1590 203v6M1640 203v6M1698 230V262M1695 230h6M1695 262h6" stroke-width="1"/></g><path id="as-hi" d="M1614 262V214H1640V230H1690V262z" fill="#BDEB73"/><path d="M1590 262V214H1640V230H1690V262z" fill="none" stroke="#123B32" stroke-width="2.2"/><path id="as-trace" pathLength="1" d="M1614 262V214H1640V230H1690V262z" fill="none" stroke="#5B9A2E" stroke-width="3" stroke-linejoin="round"/><path d="M1578 270h50M1578 275h34" stroke="#A9B7B0" stroke-width="2"/></g>
<path d="M1664 196h66v86h-66z" fill="url(#hs-sky)"/><path d="M1664 262l22 -20l18 14l26 -18v44h-66z" fill="#8FB0AC"/>${fir(1682,281,40,0)}<path d="M1664 196h66v86h-66z" fill="none" stroke="#fff" stroke-width="5"/><path d="M1658 283h78v6h-78z" fill="#C4CEC6"/>
<path d="M1254 150H1766V170H1254z" fill="#22322E"/><path d="M${O0} 170H${O1}V179H${O0}z" fill="#22322E" opacity=".16"/><path d="M${O0-8} 168h14v236h-14zM${O1-6} 168h14v236h-14z" fill="${G('paint')}"/>`;
const chair=(x,d)=>`<g transform="translate(${x} 0) scale(${d} 1)"><path d="M-18 362L-24 308" stroke="#2B3B37" stroke-width="6" stroke-linecap="round"/><path d="M-20 362H20" stroke="#33473F" stroke-width="8" stroke-linecap="round"/><path d="M0 366V390M-15 398L0 389L15 398" fill="none" stroke="#3B4643" stroke-width="4" stroke-linecap="round"/></g>`;
const TT=333,TB=357,tx=(x,v)=>1510+(x-1510)*(1+.12*v);/* v: 0 at the far edge of the table, 1 at the near edge */
const P=(x,v)=>`${f(tx(x,v))} ${f(TT+(TB-TT)*v)}`;
const table=`<path d="M1412 402L1626 396L1660 403H1420z" fill="url(#hs-cast)"/><path d="M1424 362h9v38h-9zM1587 362h9v38h-9z" fill="${G('wood')}"/><path d="M${P(1416,0)}L${P(1604,0)}L${P(1604,1)}L${P(1416,1)}z" fill="#D9B27F"/><path d="M${P(1416,1)}H${f(tx(1604,1))}V${TB+7}H${f(tx(1416,1))}z" fill="${G('wood')}"/><path d="M${P(1416,1)}H${f(tx(1604,1))}" stroke="#F3D6A8" stroke-width="1.8"/>
<path d="M${P(1450,.14)}L${P(1568,.1)}L${P(1572,.95)}L${P(1446,.92)}z" fill="#6E5130" opacity=".35"/><path d="M${P(1449,.06)}L${P(1567,.06)}L${P(1570,.86)}L${P(1445,.86)}z" fill="#FBFBF5"/>
<path d="M${P(1460,.2)}L${P(1512,.2)}L${P(1512,.4)}L${P(1552,.4)}L${P(1553,.74)}L${P(1458,.74)}zM${P(1484,.2)}L${P(1483,.74)}M${P(1459,.46)}L${P(1484,.46)}M${P(1530,.4)}L${P(1530,.74)}" fill="none" stroke="#4E7F93" stroke-width="1.3"/>
${hat(1590,345,.8)}${mug(1432,350,'#B56C3B')}`;

/* ---------- people ---------- */
const ppl={
 a:figure('asa',-1,{skin:'s3',top:'navy',sleeve:'navy',pants:'pants',cut:'long',hair:'#17110E'}),
 b:figure('asb',-1,{skin:'s5',top:'khaki',sleeve:'khaki',pants:'pants',beard:1,glasses:1,hair:'#8A4F2A'}),
 l:figure('asl',-1,{skin:'s4',top:'rust',sleeve:'rust',pants:'pants',cut:'long',hair:'#1A120E'}),
 m:figure('asm',-1,{skin:'s1',top:'denim',sleeve:'denim',pants:'pants',glasses:1,hair:'#17110E'}),
 n:figure('asn',-1,{skin:'s2',top:'teal',sleeve:'teal',pants:'pants',cut:'long',hair:'#2A1C14'}),
 c:figure('asc',1,{skin:'s1',top:'navy',sleeve:'navy',pants:'khaki',beard:1,hair:'#6B4A30'}),
 d:figure('asd',1,{skin:'s2',hat:1,sleeve:'shirt',pants:'pants',belt:1,hair:'#1D1411'}),
 e:figure('ase',1,{skin:'s5',hat:1,top:'navy',sleeve:'navy',pants:'khaki',glasses:1,hair:'#7A4A2A'}),
 g:figure('asg',-1,{skin:'s4',hat:1,sleeve:'rust',pants:'denim',boots:'rubber',beard:1,hair:'#15100E'}),
 h:figure('ash',1,{skin:'s2',top:'navy',sleeve:'navy',pants:'pants',glasses:1,hair:'#1D1411'}),
 i:figure('asi',-1,{skin:'s1',top:'teal',sleeve:'teal',pants:'pants',cut:'long',hair:'#6B3E22'}),
 j:figure('asj',1,{skin:'s4',top:'lime',sleeve:'shirt',pants:'denim',beard:1,hair:'#15100E'}),
 k:figure('ask',-1,{skin:'s3',top:'rust',sleeve:'rust',pants:'khaki',cut:'long',hair:'#2A1C14'})};
const pebbles=(x0,x1)=>times(Math.round((x1-x0)/3),()=>{const y=rr(338,424),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(x0,x1))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`});
const turf=(x0,x1,y,s)=>{let o='';for(let x=x0;x<x1;x+=rr(12,38))o+=K.tuft(x,rr(y,y+8),s,['#7E9B62','#5F8056','#6F9059'][Math.floor(rnd()*3)]);return o};
/* the first stretch is drawn again after the office, where the camera ends its lap */
const verge=`${turf(490,570,328,.7)}${turf(496,560,420,1.3)}`,ground=`<path d="M-20 322H2460V450H-20z" fill="url(#hs-gnd)"/><path d="M-60 322H520Q600 330 640 450H-60z" fill="#8FA56E" opacity=".75"/>`;
const lap=(p,n,art)=>times(n,i=>`<g transform="translate(${i*p} 0)">${art}</g>`);
/* gradients in a hidden drawing can't be used from another one, so this scene keeps its own copies under its own names */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join(''),own=s=>s.replace(/id="hs-/g,'id="ag-');
const markup=`<defs><linearGradient id="as-wall" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#F3F0E4"/><stop offset="1" stop-color="#D5DDD4"/></linearGradient><linearGradient id="as-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9B5A2"/><stop offset="1" stop-color="#8F8C7C"/></linearGradient>
<linearGradient id="as-wet" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#55605B" stop-opacity=".35"/></linearGradient><clipPath id="as-pane"><path d="M1300 196h112v86h-112z"/></clipPath><clipPath id="as-pane2"><path d="M322 190h130v72h-130z"/></clipPath><clipPath id="as-scr"><path d="M82 182h142v86h-142z"/></clipPath>${own(kit)}</defs>
<g id="as-sky"><path d="M-20 100H${W+20}V340H-20z" fill="url(#hs-sky)"/><circle cx="70" cy="196" r="130" fill="url(#hs-sun)"/><g id="as-cl">${K.cloud(120,186,.7)}${K.cloud(350,172,.9)}</g><g id="as-pk"><g transform="translate(-30 26)">${K.peaks}</g></g></g>
<g id="as-hills" transform="translate(0 0)">${lap(K.hillP,3,K.hills)}</g><g id="as-mids">${lap(K.midP,3,K.midBase+K.mids.map(m=>`<g transform="translate(${f(m[0])} 0)">${m[1].replace(/^<g transform="translate\([-\d.]+ /,'<g transform="translate(0 ')}</g>`).join(''))}</g>
<g id="as-world">${ground}<g transform="translate(${LEN} 0)"><path d="M-60 322H520V450H-60Q-100 380 -60 322z" fill="#8FA56E" opacity=".75"/></g>
${fir(560,324,128,1)}${fir(600,322,92,0)}${fir(806,322,118,1)}${fir(842,320,84,0)}${fir(1040,320,96,0)}${fir(1078,322,136,1)}${fir(1120,320,102,0)}${fir(1200,324,140,1)}${fir(1236,322,100,0)}${fir(1800,324,130,1)}
${pebbles(590,1830)}
<g id="as-field">${field}${slab}${ppl.g}${ppl.d}${ppl.e}${cone(1012,411)}${bubble('q2',-1,SKY)}${bubble('r2',1,CLOCK)}</g>
<g id="as-office">${office}${ppl.i}${ppl.j}${chair(1376,1)}${chair(1646,-1)}${ppl.h}${ppl.k}${table}${bubble('q3',-1,ASK)}${bubble('r3',1,PLAN)}</g>
<g id="as-lunch">${fir(-44,326,140,1)}${fir(506,325,132,1)}${fir(536,322,96,0)}${verge}${room}${ppl.c}${Object.keys(FAR).map(k=>`<g transform="translate(${FAR[k]} ${FY}) scale(${FS})"><path d="M22 372V318Q22 306 12 306" fill="none" stroke="#2B3B37" stroke-width="7" stroke-linecap="round"/>${ppl[k[2]]}</g>`).join('')}${desk}${NEAR.map(q=>back(...q)).join('')}${bubble('q1',-1,ASK)}${bubble('r1',-1,LAYERS)}</g></g>`;
const mine=s=>s.replace(/url\(#hs-/g,'url(#ag-');
svg.innerHTML=mine(markup);
const $=id=>svg.querySelector('#'+id),el={};for(const k of['cl','pk','hills','mids','world','field','office','lunch','hi','trace','q1','r1','q2','r2','q3','r3','s1','s2','n0h','n1h','n2h','n3h'])el[k]=$('as-'+k);
for(const n of'abcdeghijklmn'){const id='as'+n,q=k=>$('hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse class="as-m" cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild}
/* things held: they follow a hand, and sit in front of the figure's body */
FIG.asa.el.tool.innerHTML='<path d="M-1 -9l12 1l1 7l-13 1z" fill="#E7C48E"/><path d="M-1 -5l13 1" stroke="#7FA947" stroke-width="2.2"/>';
FIG.asc.el.tool.innerHTML='<path d="M-2 -9h5v12h-5z" fill="#22322E"/><circle cx=".5" cy="-6" r="1.2" fill="#BDEB73"/>';
FIG.asm.el.tool.innerHTML='<path d="M2 8L-6 -11" stroke="#E0B23C" stroke-width="2.6" stroke-linecap="round"/>';
FIG.asn.el.tool.innerHTML=mine(mug(-5,5,'#B56C3B'));
/* open collars, and one pair of earrings */
for(const[k,q]of[['asa','#F7F7F2'],['asb','#F7F7F2'],['asm','#F7F7F2'],['asn','#F3E3C8'],['asc','#F7F7F2'],['ash','#F7F7F2']]){const d=FIG[k].d;FIG[k].el.t.insertAdjacentHTML('beforeend',`<path d="M${d*1} -49L${d*7} -36L${d*10} -46z" fill="${q}"/>`)}
FIG.asl.el.hd.insertAdjacentHTML('beforeend','<circle cx="1.5" cy="-9" r="1.6" fill="#E8C98A"/>');
FIG.asd.el.tool.innerHTML=mine(`<g transform="rotate(-14)"><path d="M-4 -24h25v32h-25z" fill="#7C5633"/><path d="M-2 -21h21v27h-21z" fill="#fff"/><path d="M4 -26h9v5h-9z" fill="${G('steel')}"/><path d="M1 -15h15M1 -10h15M1 -5h10M1 0h13" stroke="#8FA097" stroke-width="1.6"/></g>`);
FIG.ase.el.tool.innerHTML=mine('<path d="M-20 -3.5h42v8h-42z" fill="#FBFBF5"/><path d="M-20 1h42v3.5h-42z" fill="#C9D3CF"/><ellipse cx="22" cy=".5" rx="2.2" ry="4" fill="#A9B7B0"/><path d="M-2 -3.5h4v8h-4z" fill="#C2543B"/>');
FIG.asg.el.tool.innerHTML=mine(`<path d="M-16 6h30l3 3h-34z" fill="${G('steel')}"/><path d="M-4 6q0 -6 6 -6" fill="none" stroke="#3B4643" stroke-width="2.6"/>`);
FIG.ash.el.tool.innerHTML=mine('<path d="M-1 9L8 -10" stroke="#E0B23C" stroke-width="2.6" stroke-linecap="round"/><path d="M-2.4 12L-1 9" stroke="#26312E" stroke-width="2"/>');
FIG.ask.el.tool.innerHTML=mine(mug(-4,5,'#F1EFE6'));

/* ---------- movement ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'};
const pop=(e,x,y,t,a,b)=>{const p=clamp((t-a)/.35),q=clamp((b-t)/.25),s=Math.min(p<1?1-Math.pow(1-p,3)+.18*Math.sin(Math.PI*p):1,ease(q));show(e,s>.01);if(s>.01)e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`)};
/* a mouth that opens unevenly, as in speech, between a and b */
const talk=(id,t,a,b)=>{const on=clamp((t-a)/.15)*clamp((b-t)/.15);FIG[id].m.setAttribute('ry',f(on*Math.max(0,.8+.8*Math.sin(t*15)+.6*Math.sin(t*23+1))));return on};
const hold=(id,h,r=0)=>place(FIG[id].el.tool,h[0],h[1],r);
const nod=(t,a,b)=>3.5*Math.sin((t-a)*7)*clamp((t-a)/.3)*clamp((b-t)/.3);

function lunchScene(u){const w=(p,o=0)=>Math.sin(TAU*u/p+o);
 /* the presenter talks to a slide; an engineer raises a hand to ask; the presenter changes the slide and answers */
 const t1=talk('asc',u,.1,2.2),qa=talk('asl',u,2.5,3.8),an=talk('asc',u,4,6.2),ask=ease((u-2.1)/.5)*ease((4.2-u)/.5),pt=Math.max(ease((u+.6)/.6)*ease((2.3-u)/.5),ease((u-4)/.5)*ease((6.4-u)/.5));
 el.s1.setAttribute('opacity',f(ease((u-1.5)/.4)*100)/100);el.s2.setAttribute('opacity',f(ease((u-4.2)/.4)*ease((7.3-u)/.3)*100)/100);
 const hb=[66,307+1.5*w(1.9)];hold('asc',[hb[0]+3,hb[1]-2],20);
 pose('asc',{hip:[44+.8*w(3.6),311],lean:1+3*pt,head:mix(3,-3,pt)+nod(u,2.7,3.8),hf:[mix(70,92,pt),mix(298,250,pt)+2.5*(t1+an)*w(.9)],hb,ff:[56,392],fb:[34,390]});
 const sit=(id,o)=>pose(id,{hip:[0,352],lean:-5,head:0,hf:[-34,335],hb:[-24,337],ff:[-38,GY],fb:[-24,GY-2],...o});
 const bite=ease((u-.6)/.5)*ease((2.1-u)/.5)+ease((u-4.6)/.5)*ease((6-u)/.5),s=[mix(-32,-20,bite),mix(331,302,bite)];hold('asa',[s[0]-5,s[1]-1]);
 sit('asa',{lean:-5+2*bite,head:2+nod(u,4.2,4.7),hf:s,hb:[s[0]+3,s[1]+3]});
 sit('asb',{lean:-4+.6*w(4),head:-2+nod(u,1,2)+nod(u,4.7,6),hf:[-32,335],hb:[-22,336]});
 sit('asl',{lean:-5-2*ask,head:-3-3*qa+nod(u,4.6,5.8),hf:[mix(-32,-34,ask),mix(335,262,ask)+2*qa*w(.8)],hb:[-26,336]});
 const wr=ease((u-.2)/.4),nt=[-32+2.5*wr*w(.37),333+1.2*wr*w(.8)];hold('asm',[nt[0]-2,nt[1]-2]);sit('asm',{lean:-9,head:mix(-2,-9+4*ask,wr),hf:nt,hb:[-20,337]});
 const sip=ease((u-2.8)/.5)*ease((4.6-u)/.5),cu=[mix(-30,-17,sip),mix(333,304,sip)];hold('asn',[cu[0]-3,cu[1]]);sit('asn',{lean:-4+3*sip,head:-2+4*sip+nod(u,1.2,2.2),hf:cu,hb:[-22,337]});
 NEAR.forEach(([id,x],i)=>el[id+'h'].setAttribute('transform',`rotate(${f(2.2*w(3.5+i*.5,i*1.7)-(i?3:1))} ${x} 346)`));
 pop(el.q1,284,264,u,2.5,4);pop(el.r1,42,222,u,4.1,6.1)}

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
 /* a question from the end of the table; the answer comes with an open hand toward the wall drawing, where that part lights up */
 const qa=talk('ash',u,.5,2.2),an=talk('asi',u,2.6,5.7),tr=ease((u-2.9)/1.8),on=ease((u-2.2)/.7)*ease((6.6-u)/.7);
 el.trace.setAttribute('stroke-dasharray',`${tr.toFixed(3)} 2`);el.trace.setAttribute('opacity',tr>.002?1:0);el.hi.setAttribute('opacity',f(ease((u-3.6)/1.2)*85)/100);
 pose('asi',{hip:[1602-3*on+.5*w(3.6),308],lean:-1-3*on,head:mix(-2,1,on)+1.5*an*w(1.4),hf:[mix(1586,1555,on),mix(318,250,on)+(3*an*w(1.3))],hb:[1590,mix(320,308,on)],ff:[1592,GY-10],fb:[1612,GY-11]});
 pose('asj',{hip:[1432+.6*w(4),308],lean:1,head:-3+nod(u,3.6,5.6),hf:[1450,302],hb:[1444,308],ff:[1442,GY-10],fb:[1422,GY-11]});
 const wr=ease((u-3.4)/.5),hd=[1424-10*qa+3*wr*w(.36),341-26*qa+1.3*wr*w(.8)+2*qa*w(.8)];hold('ash',[hd[0]+3,hd[1]-2]);
 pose('ash',{hip:[1380,352],lean:9,head:mix(-6,7,wr),hf:hd,hb:[1412,344],ff:[1414,GY],fb:[1398,GY-2]});
 const g=[1612,343],m=[1606,341];hold('ask',[m[0]-2,m[1]+1]);
 pose('ask',{hip:[1642,352],lean:-6+.5*w(3.4),head:-2+nod(u,1,2)+nod(u,3.9,5.4),hf:g,hb:m,ff:[1606,GY],fb:[1622,GY-2]});
 pop(el.q3,1368,260,u,.6,2.3);pop(el.r3,1612,222,u,2.7,5.7)}

/* shot list for each place, from its own middle: [seconds in, x, y, zoom]. Each starts and ends on the whole place */
const SHOTS=[[[0,0,288,1],[.1,0,288,1],[1,-82,244,1.5],[2,-80,244,1.54,'lin'],[2.9,64,284,1.6],[3.7,66,284,1.63,'lin'],[4.6,-82,244,1.5],[5.3,-80,244,1.53,'lin'],[6.5,0,288,1]],
 [[0,0,288,1],[.2,0,288,1],[1.1,84,258,1.65],[2.5,82,258,1.7,'lin'],[3.4,-28,262,1.55],[4.9,-24,262,1.6,'lin'],[6.1,0,288,1]],
 [[0,0,288,1],[.2,0,288,1],[1.1,-92,284,1.65],[2.1,-90,284,1.68,'lin'],[3.1,30,246,1.55],[4.9,28,246,1.65,'lin'],[6.2,0,288,1]]];
let cap=-1;
function draw(t){
 const k=Math.floor(t/SHOT)%3,u=t-k*SHOT,p=ease((u-(SHOT-MOVE))/MOVE),next=CX[k+1]||CX[0]+LEN;
 /* a slow drift while people talk, then the move to the next place */
 const drift=(q,s)=>s*14*(q/(SHOT-MOVE)-.5),a=CX[k]+drift(Math.min(u,SHOT-MOVE),1),cx=mix(a,next-7,p),x=cx-W/2;
 const Z=window.__obCam,C=reduce.matches?[0,288,1]:Z.at(SHOTS[k],u);Z.put(el.world,C,1,cx+C[0]);Z.put(el.hills,C,.4,(x+200+C[0])*.375+W/2,18);Z.put(el.mids,C,.55,(x+200+C[0])*.625+W/2,14);Z.put(el.pk,C,.16,W/2);Z.put(el.cl,C,.1,W/2-8*Math.sin(TAU*t/LOOP));
 const vis=c=>Math.abs(cx-c)<W/2+320,wrap=cx>1300;
 /* each scene's clock keeps running a little past its shot, so nobody freezes as the camera leaves */
 const local=i=>{let v=t-i*SHOT;if(v<-SHOT*1.5)v+=LOOP;else if(v>SHOT*1.5)v-=LOOP;return v};
 show(el.lunch,vis(CX[0])||wrap);el.lunch.setAttribute('transform',`translate(${wrap?LEN:0} 0)`);
 if(vis(CX[0])||wrap)lunchScene(local(0));if(vis(CX[1]))fieldScene(local(1));if(vis(CX[2]))officeScene(local(2));
 show(el.field,vis(CX[1]));show(el.office,vis(CX[2]));
 const c=(u>SHOT-MOVE/2?k+1:k)%3;if(c!==cap){cap=c;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===c))}}

/* ---------- play, pause, reduced motion ---------- */
svg.setAttribute('viewBox',`0 ${428-H} ${W} ${H}`);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,prev=0,raf=0,seen=false,held=false,still=STILL[0];
const loop=n=>{clock=(clock+clamp((n-prev)/1000,0,.1))%LOOP;prev=n;draw(clock);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(still);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});tabs.forEach((b,i)=>b.addEventListener('click',()=>{still=STILL[i];clock=held?still:i*SHOT;run()}));document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
window.__obAssist={seek(t){held=true;run();clock=t;draw(t)}};
})();
