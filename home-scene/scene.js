/* Home page, "What is OpenBatch?": jobsite, then lab, then one shared record, in a 20 s loop.
   Same drawing style as the jobsite scene on the Technology page, whose figures, palette and easing are copied here
   so that the two can change separately. Illustration only: no times, strengths or other results are shown. */
(()=>{
const root=document.getElementById('homeScene');if(!root)return;
const svg=root.querySelector('svg'),view=root.querySelector('.hs-view'),cap=root.querySelector('.hs-cap span'),btn=root.querySelector('.pausebtn');
const L=2100,LOOP=20,TAU=2*Math.PI,TOP=110,HV=310;
const CH=['#FFFFFF','#F7F7F2','#D3D4CA','#A7AFA6'],CY=['#E3E7E4','#C9CFCC','#A3ABA8','#7F8986'],ST=['#FBFBF7','#EDECE5','#C9CAC1','#9BA39A'],SL=['#7A8B84','#52635D','#3D4C47','#2B3733'],GR=['#3A4A44','#2A3834','#1D2926','#141C1A'],LI=['#D6F5A2','#BDEB73','#8DB84E'];
const CONC='#8E9692',CONC_HI='#B8BFBB',CONC_LO='#78807C',WOOD=['#B79466','#8C6A43','#6E5233'],HOSE='#3C6A3A',WATERHI='#D6F0FA',MARK='#4E8F2E';
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const f=n=>Math.round(n*10)/10;
const logo=(x,y,s,c=LI[1])=>`<g transform="translate(${x} ${y}) scale(${s})"><polygon fill="${c}" points="50,4 94,29 77,39 50,24 23,39 6,29"/><polygon fill="${c}" points="6,37 23,47 23,69 43,81 43,100 6,79"/><polygon fill="${c}" points="94,37 94,79 57,100 57,81 77,69 77,47"/></g>`;
const bx=(x,y,w,h,d,r,hi)=>`<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="${r[1]}"/><path d="M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z" fill="${r[0]}"/><path d="M${x+w} ${y}l${d} ${-d}v${h}l${-d} ${d}z" fill="${r[2]}"/>${hi?`<path d="M${x+d} ${y-d}h${w}" stroke="#fff" stroke-opacity=".35"/>`:''}`;
const SKIN=['#8A6A55','#C49A7A','#5E4433','#A57B5C'];
const HEADS={bull:`<path d="M-26 -1.5h52l-3 4h-46z" fill="#C6CCC8"/><path d="M-26 -1.5h52" stroke="#fff" stroke-opacity=".6"/>`,none:''};
const person=(id,x,yb,dir,o={})=>{const s=dir,kn=!!o.kneel,Y=kn?yb+14:yb,H=Y-40,skin=o.skin||SKIN[0],v=o.vest||[LI[1],LI[2]],sl=o.sleeve||SL[2];
 const legs=kn?
  `<path d="M${x-3*s} ${H}L${x-6*s} ${yb-3}L${x-22*s} ${yb-1}" fill="none" stroke="${GR[1]}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x+4*s} ${H}L${x+15*s} ${H+2}L${x+16*s} ${yb-4}" fill="none" stroke="${GR[0]}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x+11*s} ${yb}h${11*s}v-9h${-6*s}z" fill="${GR[3]}"/><rect x="${x-14}" y="${yb-3}" width="18" height="4" rx="1.5" fill="${SL[1]}"/>`
 :`<path d="M${x-4*s} ${H}L${x-8*s} ${Y-20}L${x-10*s} ${Y-3}" fill="none" stroke="${GR[1]}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x+5*s} ${H}L${x+14*s} ${Y-21}L${x+12*s} ${Y-3}" fill="none" stroke="${GR[0]}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>`+
  `<path d="M${x-16*s} ${Y}h${13*s}v-15h${-8*s}v10z" fill="${GR[3]}"/><path d="M${x+6*s} ${Y}h${13*s}v-15h${-8*s}v10z" fill="${GR[3]}"/>`;
 return `<g id="hs-${id}">`+shade(x,yb,24,4.5,.8)+legs+
 `<path id="hs-${id}ab" fill="none" stroke="${sl}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`+
 `<g id="hs-${id}t"><path d="M${x-9} ${H+2}L${x-10} ${Y-70}Q${x} ${Y-74} ${x+10} ${Y-70}L${x+9} ${H+2}z" fill="${SL[2]}"/>`+
 `<path d="M${x-9} ${H-4}L${x-10} ${Y-69}Q${x} ${Y-72} ${x+10} ${Y-69}L${x+9} ${H-4}z" fill="${v[0]}"/><path d="M${x+(s>0?3:-9)} ${Y-70}L${x+(s>0?9:-3)} ${Y-70}L${x+(s>0?9:-3)} ${H-4}L${x+(s>0?3:-9)} ${H-4}z" fill="${v[1]}"/>${o.vest?'':`<path d="M${x-9.5} ${Y-52}h19" stroke="${CH[1]}" stroke-width="2.5"/>`}`+
 `<rect x="${x-2.5}" y="${Y-78}" width="5" height="6" fill="${skin}"/><circle cx="${x+1.5*s}" cy="${Y-82}" r="6.5" fill="${skin}"/>`+
 (o.hair?`<path d="M${x-6} ${Y-80}Q${x-8} ${Y-91} ${x+1} ${Y-91}Q${x+8} ${Y-91} ${x+7} ${Y-84}L${x-1} ${Y-85}z" fill="${o.hair}"/>`:`<path d="M${x-7} ${Y-83}Q${x-6} ${Y-93} ${x+1} ${Y-93}Q${x+8} ${Y-93} ${x+8} ${Y-83}z" fill="${CH[1]}"/><path d="M${x-9*s} ${Y-83}h${19*s}" stroke="${CH[1]}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x-5} ${Y-89}q3 -3 6 -3" stroke="#fff" stroke-width="1.4" fill="none"/>`)+`</g>`+
 `<path id="hs-${id}br" stroke="${o.handle||WOOD[1]}" stroke-width="2.6" stroke-linecap="round"/><g id="hs-${id}bh">${HEADS[o.tool||'none']}</g>`+
 `<path id="hs-${id}af" fill="none" stroke="${sl}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path id="hs-${id}ff" fill="none" stroke="${skin}" stroke-width="5" stroke-linecap="round"/></g>`};
const fir=(x,y,h,c)=>{const w=h*.36;let p='';for(let i=0;i<4;i++){const ty=y-h+i*h*.22,bw=w*(.45+i*.2);p+=`M${f(x)} ${f(ty)}L${f(x-bw)} ${f(ty+h*.34)}L${f(x+bw)} ${f(ty+h*.34)}z`}return `<path d="${p}M${f(x-1.2)} ${y-4}h2.4v6h-2.4z" fill="${c}"/>`};
const rot=(px,py,ox,oy,deg)=>{const a=deg*Math.PI/180,c=Math.cos(a),s_=Math.sin(a),x=px-ox,y=py-oy;return [ox+x*c-y*s_,oy+x*s_+y*c]};
function pole(c,x,yb,dir,T,len,lean,kneel){const Y=kneel?yb+14:yb,H=[x,Y-40];
 const sh=rot(x+3*dir,Y-68,H[0],H[1],lean),sb=rot(x-4*dir,Y-67,H[0],H[1],lean);
 const S0=rot(x+8*dir,Y-56,H[0],H[1],lean);let ux=S0[0]-T[0],uy=S0[1]-T[1];const D=Math.hypot(ux,uy);ux/=D;uy/=D;
 const g1d=Math.min(len*.62,D-16),g2d=Math.min(len*.92,D+6);
 const g1=[T[0]+ux*g1d,T[1]+uy*g1d],g2=[T[0]+ux*g2d,T[1]+uy*g2d],B=[T[0]+ux*len,T[1]+uy*len];
 const elb=(a,b)=>[(a[0]+b[0])/2-dir*2,(a[1]+b[1])/2+7];const e1=elb(sh,g1),e2=elb(sb,g2);
 c.br.setAttribute('d',`M${f(T[0])} ${f(T[1])}L${f(B[0])} ${f(B[1])}`);c.bh.setAttribute('transform',`translate(${f(T[0])} ${f(T[1])})`);
 c.ab.setAttribute('d',`M${f(sb[0])} ${f(sb[1])}L${f(e2[0])} ${f(e2[1])}L${f(g2[0])} ${f(g2[1])}`);
 c.af.setAttribute('d',`M${f(sh[0])} ${f(sh[1])}L${f(e1[0])} ${f(e1[1])}`);c.ff.setAttribute('d',`M${f(e1[0])} ${f(e1[1])}L${f(g1[0])} ${f(g1[1])}`);
 c.t.setAttribute('transform',`rotate(${f(lean)} ${H[0]} ${H[1]})`)}
function hands(c,x,yb,dir,p1,p2,lean){const H=[x,yb-40];const sh=rot(x+3*dir,yb-68,H[0],H[1],lean),sb=rot(x-4*dir,yb-67,H[0],H[1],lean);const elb=(a,b)=>[(a[0]+b[0])/2-dir*3,(a[1]+b[1])/2+6];const e1=elb(sh,p1),e2=elb(sb,p2);
 c.br.setAttribute('d','');c.bh.setAttribute('transform','translate(-999 -999)');
 c.ab.setAttribute('d',`M${f(sb[0])} ${f(sb[1])}L${f(e2[0])} ${f(e2[1])}L${f(p2[0])} ${f(p2[1])}`);c.af.setAttribute('d',`M${f(sh[0])} ${f(sh[1])}L${f(e1[0])} ${f(e1[1])}`);c.ff.setAttribute('d',`M${f(e1[0])} ${f(e1[1])}L${f(p1[0])} ${f(p1[1])}`);
 c.t.setAttribute('transform',`rotate(${f(lean)} ${H[0]} ${H[1]})`)}
function bez(x1,y1,x2,y2){const cx=3*x1,bx_=3*(x2-x1)-cx,ax=1-cx-bx_,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;const X=t=>((ax*t+bx_)*t+cx)*t,Y=t=>((ay*t+by)*t+cy)*t,D=t=>(3*ax*t+2*bx_)*t+cx;
 return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<8;i++){const d=D(t);if(Math.abs(d)<1e-6)break;t-=(X(t)-x)/d;t=Math.min(1,Math.max(0,t))}return Y(t)}}
const E={lin:x=>x,std:bez(.45,0,.2,1),out:bez(.2,.8,.2,1),in:bez(.6,0,.9,.4),drive:bez(.6,0,.3,1),pop:bez(.34,1.56,.64,1),sine:bez(.45,0,.55,1)};
function K(k,t){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++){if(t<=k[i][0]){const a=k[i-1],b=k[i];const p=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*E[b[2]||'std'](p)}}return k[k.length-1][1]}
const shade=(cx,cy,rx,ry=6,o=1)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#hs-sh)" opacity="${o}"/>`;
const text=(x,y,t,size,fill,o='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${o}>${t}</text>`;
const SF=362,SB=310,SD=21,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${a} ${SF}H${b}l${SD} ${SB-SF}H${a+SD}z`;
/* concrete test cylinder, origin at the middle of its base */
const cylinder=`<path d="M-7 -28V-2Q0 2 7 -2V-28z" fill="#A2AAA5"/><path d="M2 -28V0Q5 0 7 -2V-28z" fill="#838C87"/><ellipse cy="-28" rx="7" ry="2.4" fill="#C6CCC7"/>`;

/* ---------- drawing ---------- */
const defs=`<defs><linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7F918A"/><stop offset="1" stop-color="#C4CBC5"/></linearGradient>
<linearGradient id="hs-gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8F918A"/><stop offset="1" stop-color="#777A72"/></linearGradient>
<radialGradient id="hs-sh"><stop offset="0" stop-color="#1E2723" stop-opacity=".42"/><stop offset=".6" stop-color="#1E2723" stop-opacity=".18"/><stop offset="1" stop-color="#1E2723" stop-opacity="0"/></radialGradient>
<linearGradient id="hs-wet" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="130" y2="0" spreadMethod="reflect"><stop offset="0" stop-color="#E4EEF0" stop-opacity=".05"/><stop offset=".5" stop-color="#E4EEF0" stop-opacity=".3"/><stop offset="1" stop-color="#E4EEF0" stop-opacity=".08"/></linearGradient>
<pattern id="hs-gravel" width="50" height="50" patternUnits="userSpaceOnUse">${Array.from({length:26},()=>`<circle cx="${f(rnd()*50)}" cy="${f(rnd()*50)}" r="${f(.6+rnd()*1.1)}" fill="${rnd()<.5?'#5B5E57':'#C4C6BE'}" fill-opacity="${f(.25+rnd()*.3)}"/>`).join('')}</pattern></defs>`;
/* backdrop layers repeat at the distance they travel in one loop, so the loop has no seam */
const RP=L*.4,TP=L*.8,tile=(s,p)=>[-1,0,1,2].map(i=>`<g transform="translate(${i*p} 0)">${s}</g>`).join('');
const ridge=`<path d="M0 238L120 214L250 226L400 176L520 208L640 190L760 226L840 238V320H0z" fill="#8C9C95"/><path d="M0 268L160 250L330 266L520 246L700 262L840 268V320H0z" fill="#7F918A"/><path d="M40 152Q240 134 430 146T800 142Q640 162 420 158T40 152z" fill="#D3D9D4" opacity=".5"/>`;
let trees='';for(let x=20;x<TP-60;x+=70+rnd()*80){const n=1+Math.floor(rnd()*3);trees+=fir(x+26,310,34+rnd()*30,'#6F857B');for(let i=0;i<n;i++)trees+=fir(x+i*(12+rnd()*10),318,46+rnd()*62,i===n-1?'#3E5A4E':'#47645A')}

/* jobsite */
const sack=(x,y)=>shade(x+26,y,32,5)+`<path d="M${x+1} ${y-60}Q${x-3} ${y-30} ${x+1} ${y-3}Q${x+1} ${y} ${x+6} ${y}H${x+44}Q${x+48} ${y} ${x+48} ${y-3}Q${x+52} ${y-30} ${x+47} ${y-60}Q${x+46} ${y-66} ${x+40} ${y-66}H${x+8}Q${x+1} ${y-66} ${x+1} ${y-60}z" fill="${CH[1]}"/><path d="M${x+36} ${y-66}H${x+40}Q${x+46} ${y-66} ${x+47} ${y-60}Q${x+52} ${y-30} ${x+48} ${y-3}Q${x+48} ${y} ${x+44} ${y}H${x+36}z" fill="${CH[2]}"/><path d="M${x+6} ${y-65}q3 -12 9 -12q6 0 6 12M${x+27} ${y-65}q3 -12 9 -12q6 0 6 12" fill="none" stroke="${CH[2]}" stroke-width="3"/><rect x="${x+9}" y="${y-52}" width="28" height="22" rx="1.5" fill="#123B32"/>${logo(x+15.5,y-49,.15)}`;
let site=sack(152,340)+sack(208,340)+`<path d="${quad(232,610)}" fill="${CONC}"/><path d="${quad(300,400)}" fill="${CONC_HI}" opacity=".35"/><path id="hs-wetL" d="${quad(300,610)}" fill="url(#hs-wet)"/>
<path d="M${232+SD} ${SB}H${610+SD}" stroke="${WOOD[0]}" stroke-width="2.5"/><path d="M232 ${SF}h378v11h-378z" fill="${WOOD[1]}"/><path d="M232 ${SF}h378" stroke="${WOOD[0]}" stroke-width="2"/><path d="M610 ${SF}l${SD} ${SB-SF}v11l${-SD} ${SF-SB}z" fill="${WOOD[2]}"/>${[244,330,416,502,588].map(x=>`<path d="M${x} 366h5v18h-5z" fill="${WOOD[2]}"/><path d="M${x-.5} 364h6v4h-6z" fill="${CH[1]}"/>`).join('')}
<path id="hs-screed" stroke="${CY[1]}" stroke-width="5" stroke-linecap="round"/>`+person('cs',326,392,-1,{skin:SKIN[1]})+person('cb',412,392,1,{tool:'bull',skin:SKIN[2],handle:CY[2]})+
`<path d="M484 392h66v4h-66z" fill="${WOOD[0]}"/><path d="M484 396h66" stroke="${WOOD[2]}"/>`;

/* lab: cutaway building with a compression machine */
let lab=`<path d="M900 200H1270V392H900z" fill="#E4E8E1"/><path d="M900 330H1270V392H900z" fill="#D2D8D0"/><path d="M900 384H1270V394H900z" fill="#A9B2AB"/>
<path d="M884 200L896 178H1274L1286 200z" fill="${SL[2]}"/><path d="M884 200h402v8H884z" fill="${SL[3]}"/><path d="M892 208h10v186h-10zM1268 208h10v186h-10z" fill="${SL[1]}"/>
<path d="M1160 226h84v58h-84z" fill="#A9C0BE"/><path d="M1160 226h84v58h-84zM1202 226v58" fill="none" stroke="#fff" stroke-width="4"/><path d="M1172 280l22 -50M1214 280l22 -50" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>
<path d="M914 292h92v5h-92zM914 346h92v5h-92z" fill="${WOOD[1]}"/>${[928,950,972,994].map((x,i)=>`<g transform="translate(${x} 292)">${i===2?'':cylinder}</g><g transform="translate(${x} 346)">${cylinder}</g>`).join('')}
<rect x="914" y="222" width="104" height="30" rx="4" fill="#123B32"/>${text(966,243,'Testing lab',16,'#fff','text-anchor="middle"')}`;
lab+=shade(1080,393,60,6)+bx(1036,358,88,34,6,GR,true)+`<path d="M1046 262h9v96h-9zM1105 262h9v96h-9z" fill="${CY[1]}"/><path d="M1052 262h3v96h-3zM1111 262h3v96h-3z" fill="${CY[3]}"/>`+bx(1036,240,88,24,6,SL,true)+`<path d="M1062 352h36v6h-36z" fill="${CY[2]}"/>
<path id="hs-ram" d="M1074 264h12v30h-12z" fill="${CY[2]}"/><path id="hs-platen" d="M1062 292h36v8h-36z" fill="${SL[1]}"/>
<path d="M1138 336h4v56h-4z" fill="${GR[0]}"/><circle cx="1140" cy="318" r="21" fill="${GR[1]}"/><circle cx="1140" cy="318" r="17" fill="#F7F7F2"/><path d="M1129.4 328.6A15 15 0 1 1 1150.6 328.6" fill="none" stroke="${CY[2]}" stroke-width="3"/><path id="hs-needle" d="M1140 318L1140 305" stroke="${WOOD[2]}" stroke-width="2.6" stroke-linecap="round"/><circle cx="1140" cy="318" r="2.6" fill="${GR[2]}"/>`;
lab+=person('ct',1192,392,-1,{skin:SKIN[3],vest:['#FFFFFF','#D9DED9'],sleeve:'#EDEFEA',hair:'#33271F'});
const puffs=[[-14,-8],[14,-10],[-18,-20],[18,-18],[-9,-2],[10,-3]];

/* the record: one board, three kinds of evidence */
const ROWS=['Jobsite observations','Lab results','Project records'];
let rec=shade(1760,394,120,6)+`<path d="M1660 320h9v74h-9zM1851 320h9v74h-9z" fill="${WOOD[1]}"/><rect x="1636" y="152" width="248" height="184" rx="6" fill="${SL[3]}"/><rect x="1642" y="158" width="236" height="172" rx="3" fill="#F7F7F2"/><path d="M1642 161a3 3 0 0 1 3 -3h230a3 3 0 0 1 3 3v31h-236z" fill="#123B32"/>${logo(1652,165,.2)}${text(1680,181,'Project evidence',17,'#fff')}`;
ROWS.forEach((t,i)=>{const y=204+i*42;rec+=`<g transform="translate(1654 ${y})"><rect width="26" height="26" rx="5" fill="#fff" stroke="#A7AFA6" stroke-width="2"/><g id="hs-ck${i}" opacity="0"><rect width="26" height="26" rx="5" fill="${LI[1]}"/><path d="M6.5 13.5l4.5 4.5 9 -10" fill="none" stroke="#123B32" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>${text(38,14,t,14.5,'#182523')}<rect id="hs-ba${i}" x="38" y="20" width="0" height="6" rx="3" fill="#8DB84E"/></g>`});
rec+=person('r1',1606,392,1,{skin:SKIN[0]})+person('r2',1904,392,-1,{skin:SKIN[1],vest:['#5E7F8A','#4A6670'],sleeve:'#4A6670',hair:'#5A3C28'})+person('r3',1942,392,-1,{skin:SKIN[2],vest:['#B98A54','#9A7040'],sleeve:'#9A7040',hair:'#1F1916'});

/* pickup, origin at its tail on the ground; the cylinders ride between its two halves */
const wheel=(id,x)=>`<g transform="translate(${x} -13)"><circle r="14" fill="${GR[2]}"/><g id="hs-${id}"><circle r="7.5" fill="${CY[1]}"/><path d="M-6 0H6M0 -6V6" stroke="${SL[1]}" stroke-width="2"/></g></g>`;
const truckBack=shade(80,0,92,6)+`<path d="M4 -50h76v24H4z" fill="${ST[3]}"/>`;
const truckFront=`<path d="M0 -40h78v-26q1 -5 7 -5h25q5 0 8 4l15 23l24 5q6 2 6 8v20H0z" fill="${ST[1]}"/><path d="M0 -20h163v8H0z" fill="${ST[2]}"/><path d="M0 -40h78" stroke="#fff" stroke-width="3"/><path d="M85 -64h22q4 0 6 3l12 18H85z" fill="#8FA7AC"/><path d="M92 -45l9 -18" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M82 -40v26M126 -42v28" stroke="${ST[3]}" stroke-width="1.5"/><path d="M156 -34h7v7h-7z" fill="#F3E7B0"/><path d="M-3 -18h8v6h-8z" fill="${GR[0]}"/>`+wheel('w1',32)+wheel('w2',132);
const cyls=[0,1,2].map(i=>`<g id="hs-cy${i}">${cylinder}</g>`).join('');
const world=site+lab+rec+`<g id="hs-tb">${truckBack}</g>${cyls}<g id="hs-crack" opacity="0"><path d="M1076 324l5 8l-5 7l6 6l-3 7M1084 326l-2 6" fill="none" stroke="#2B3733" stroke-width="1.8"/></g>${puffs.map((_,i)=>`<circle id="hs-pf${i}" r="4" fill="#C6CCC7" opacity="0"/>`).join('')}<g id="hs-tf">${truckFront}</g>`;
let grass='';for(let x=10;x<L;x+=40+rnd()*50)grass+=`<path d="M${f(x)} 412l3 -${f(5+rnd()*6)}l2 5l3 -${f(4+rnd()*5)}l3 8z" fill="#5C6E5F"/>`;
svg.innerHTML=defs+`<rect y="${TOP}" width="1000" height="${HV}" fill="url(#hs-sky)"/><g id="hs-L1">${tile(ridge,RP)}</g><g id="hs-L2">${tile(trees,TP)}</g><g id="hs-L3"><path d="M-400 316H3400V420H-400z" fill="url(#hs-gnd)"/><path d="M-400 316H3400V420H-400z" fill="url(#hs-gravel)"/><path d="M-400 409H3400V420H-400z" fill="#4A5A50"/><g id="hs-world">${grass}${world}</g><use href="#hs-world" x="${L}"/></g>`;

/* ---------- motion ---------- */
const $=id=>svg.querySelector('#hs-'+id),el={};
['L1','L2','L3','screed','ram','platen','needle','tb','tf','w1','w2','crack','cy0','cy1','cy2'].forEach(k=>el[k]=$(k));
const C={};['cs','cb','ct','r1','r2','r3'].forEach(id=>C[id]={t:$(id+'t'),ab:$(id+'ab'),af:$(id+'af'),ff:$(id+'ff'),br:$(id+'br'),bh:$(id+'bh')});
const CAPS=[[0,'Crews place and finish the mix on a real jobsite'],[4.4,'Test cylinders go to the lab'],[8.2,'The lab loads a cylinder until it breaks'],[12,'It all goes into one record that others can check']];CAPS.push([18.6,CAPS[0][1]]);
const CAM=[[0,400],[4,400],[7,1080],[11.4,1080],[13.4,1760],[17.6,1760],[LOOP,L+400]];
const DRIVE=[[0,592],[3.9,592],[7,1236,'drive']],PRESS=[[0,0],[8.4,0],[9.2,24,'std'],[10.4,26.5,'lin'],[11.3,0,'std']],LOAD=[[0,-125],[9.1,-125],[10.4,95,'lin'],[10.6,-125,'out']];
const RESET=14.4;/* the camera is at the board, so the jobsite and lab can go back to their first positions unseen */
const STEPS=document.querySelectorAll('#howSteps li');/* Place, Test, Publish under the scene */
let V=496,lastCap='';
function size(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;V=HV*w/h;svg.setAttribute('viewBox',`0 ${TOP} ${f(V)} ${HV}`)}
const set=(e,x,y,r=0)=>e.setAttribute('transform',`translate(${f(x)} ${f(y)})`+(r?` rotate(${f(r)})`:''));
const hop=(a,b,p,h)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p-h*4*p*(1-p)];
function render(t,now){
 const cx=K(CAM,t)-V/2;set(el.L1,-cx*.4,0);set(el.L2,-cx*.8,0);set(el.L3,-cx,0);
 const w=t>RESET?0:t,wave=(p,o=0)=>Math.sin(TAU*now/p+o);
 /* crew */
 const sx=296+7*wave(5),saw=2.5*wave(.7),a=along(sx+saw,0),b=along(sx+saw,1);el.screed.setAttribute('d',`M${f(a[0])} ${f(a[1]-2)}L${f(b[0])} ${f(b[1]-2)}`);
 hands(C.cs,326,392,-1,[a[0]+2,a[1]-4],[a[0]+8,a[1]-2],-16-2*wave(.7));
 pole(C.cb,412,392,1,along(468+8*wave(4),.5+.36*wave(4)),130,5+3*wave(4));
 /* pickup */
 const tx=K(DRIVE,w),moving=w>3.9&&w<7,bob=moving?.8*wave(.35):0;set(el.tb,tx,404);set(el.tf,tx,404+bob);
 for(const k of['w1','w2'])el[k].setAttribute('transform',`rotate(${f((tx-592)/14*180/Math.PI%360)})`);
 /* cylinders: board, pickup, and one on to the press */
 for(let i=0;i<3;i++){const board=[498+i*19,392],bed=[tx+17+i*21,372+bob],p=E.sine(Math.max(0,Math.min(1,(w-1.5-(2-i)*.6)/.75)));let q=hop(board,bed,p,46);
  if(i===0){const p2=E.sine(Math.max(0,Math.min(1,(w-7.3)/.9)));if(p2>0)q=hop(bed,[1080,352],p2,112)}
  set(el['cy'+i],q[0],q[1])}
 /* press and dial */
 const pr=K(PRESS,w);set(el.platen,0,Math.min(26,pr));el.ram.setAttribute('d',`M1074 264h12v${f(30+Math.min(26,pr))}h-12z`);el.needle.setAttribute('transform',`rotate(${f(K(LOAD,w))} 1140 318)`);
 el.crack.setAttribute('opacity',w>10.4?1:0);
 puffs.forEach(([dx,dy],i)=>{const p=(w-10.4)/.9,e=$('pf'+i),on=p>0&&p<1;e.setAttribute('opacity',on?f(.8*(1-p)):0);if(on){e.setAttribute('cx',f(1080+dx*(.6+1.6*E.out(p))));e.setAttribute('cy',f(344+dy*(.6+E.out(p))));e.setAttribute('r',f(3+5*p))}});
 hands(C.ct,1192,392,-1,[1160,330+1.5*wave(2)],[1164,336],-4);
 /* board */
 ROWS.forEach((_,i)=>{const p=Math.max(0,Math.min(1,(t-13.2-i*.9)/.7)),e=$('ck'+i);e.setAttribute('opacity',f(Math.min(1,p*2)));$('ba'+i).setAttribute('width',f([150,118,136][i]*E.out(p)))});
 const row=Math.max(0,Math.min(2,(t-13.4)/.9)),lift=K([[0,0],[13,0],[13.6,1,'std'],[16.6,1],[17.4,0,'std']],t);
 hands(C.r1,1606,392,1,[1616+18*lift,346+(222+42*row-346+20)*lift*.72],[1618,350],0);
 hands(C.r2,1904,392,-1,[1893,345+wave(3)],[1895,350],-2*lift);hands(C.r3,1942,392,-1,[1931,328+wave(3.4)],[1934,346],0);
 el.wetG.setAttribute('gradientTransform',`translate(${f((now/9%1)*260)} 0)`);
 let c=CAPS[0][1];for(const [s,x] of CAPS)if(t>=s)c=x;if(c!==lastCap){cap.textContent=lastCap=c;const n=t<4.4?0:t<12?1:2;STEPS.forEach((e,i)=>e.classList.toggle('on',i===n))}}
el.wetG=svg.querySelector('#hs-wet');

/* ---------- play, pause, reduced motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let clock=0,last=0,raf=0,seen=false,held=false;
const frame=()=>render(reduce.matches?16.4:clock%LOOP,reduce.matches?0:clock);
function tick(n){clock+=Math.min(.1,(n-last)/1000);last=n;frame();raf=requestAnimationFrame(tick)}
function run(){cancelAnimationFrame(raf);raf=0;const on=seen&&!held&&!document.hidden&&!reduce.matches;if(on){last=performance.now();raf=requestAnimationFrame(tick)}else frame();
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});
reduce.addEventListener('change',run);document.addEventListener('visibilitychange',run);
new ResizeObserver(()=>{size();frame()}).observe(view);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.15}).observe(view);
size();run();
window.__obHome={seek(t){held=true;clock=t;run()},get t(){return clock}};
})();
