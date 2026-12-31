/* Technology page: one placement at the jobsite, in a 24 s loop. The slab is the timeline: each section is older than the one before it.
   Finishing times: GLY Phase I record, "approximate elapsed time" from placement (OB-TI-001 Rev B; Dec 05 report). Joints on ~11 ft intervals.
   Equipment follows the Phase I photos: material handler, BlendPlant on legs and cribbing, tracked buggy.
   The concrete at the leading edge is a recorded simulation, played back from flow.js (see README).
   The figures, colours and trees match home-scene/scene.js and are copied here so that the two can change separately. */
(()=>{
const POUR=window.__obPour;if(!POUR)return;const{TM,FLOW,STONES}=POUR;
const svg=document.getElementById('sceneSvg');if(!svg)return;
const box=svg.parentElement,L=3360,LOOP=24,TAU=2*Math.PI,GY=398,TOP=68,HV=346;
let seed=31;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const text=(x,y,t,size,fill,o='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${o}>${t}</text>`;
const logo=(x,y,s,c='#BDEB73')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z"/></g>`;
/* our logo on a door, the way a sign company's magnet sits on it: w is its width, light is for a colored door */
const magnet=(x,y,w,light)=>`<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${w*.12}" fill="${light?'#FBFAF3':'#123B32'}" stroke="#12332D" stroke-opacity=".28" stroke-width="${w*.035}"/>${logo(x+w*.13,y+w*.11,w*.0074,light?'#2F665C':'#BDEB73')}`;

/* ---------- colour: [lit, base, shade] ---------- */
const PAL={lime:['#DDF7A6','#B4E365','#7FA947'],shirt:['#5F7A73','#435A54','#2B3D39'],navy:['#5C7690','#3E566E','#28394B'],
 pants:['#5A665F','#3E4A45','#27302D'],denim:['#6D87A0','#4B647C','#304354'],khaki:['#B7A684','#94835F','#6A5C41'],
 rubber:['#4B5653','#262E2C','#141A18'],boot:['#A77A4C','#7C5633','#4E351F'],coat:['#FFFFFF','#EDF0EC','#BFC9C6'],
 teal:['#6FA3A3','#437778','#2A5051'],rust:['#D9925E','#B56C3B','#7E4826'],hat:['#FFFFFF','#F1EFE6','#B9BDB4'],
 glove:['#E8C98A','#C99F58','#91703A'],nitrile:['#8CC6E0','#5599BC','#356C8A'],
 white:['#FFFFFF','#F0EFE8','#C2C6BD'],steel:['#F2F6F5','#B4BFBD','#6C7976'],paint:['#5F958B','#2F665C','#173E37'],
 wood:['#DDB37C','#B0824C','#735230'],conc:['#C9CEC8','#9DA49F','#6C746F'],
 s1:['#EBB892','#CB8F68','#965F42'],s2:['#A5714E','#7D4F34','#52301F'],s3:['#D9A074','#B0774D','#7C4D2F'],s4:['#7E523A','#5B3827','#3A2218'],s5:['#F3CBAA','#DBA380','#A87153']};
const grad=(id,c,v)=>`<linearGradient id="js-${id}" ${v||'x1="0" y1=".25" x2="1" y2=".55"'}>${c.map((k,i)=>`<stop offset="${[0,.42,1][i]}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const G=k=>`url(#js-${k})`;

/* ---------- people, trees and land come from scene-kit/kit.js ---------- */
const A=window.__obArt,{FIG,figure,pose,place}=A.people('js'),{grip,clasp}=A;
const rot=(p,o,deg)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[o[0]+p[0]*c-p[1]*s,o[1]+p[0]*s+p[1]*c]};


const BEATS=[[0,'A lot-numbered supersack of pre-proportioned material empties into the plant hopper',0,-1],
 [1.2,'Water goes in at the plant. Hydration starts the clock',2,-1],
 [3.0,'Mixed beside the pour and discharged into a tracked buggy',1,-1],
 [6.9,'Placed immediately at the leading edge and raked in',3,0],
 [10.6,'Screeded within 15 minutes of placement, and again within the hour',3,0],
 [12.4,'Magnesium bullfloat at about 1:30. Bleeding continued for about 90 minutes',3,1],
 [14.4,'Second float at 2:00, after bleeding subsided',3,2],
 [16.4,'Edged and Fresno-finished at 2:15; joints tooled on 11 ft intervals',3,3],
 [18.4,'Medium nylon broom finish at about 2.5 hours',3,4],
 [20.4,'Then covered with curing blankets',3,5]];
const TAGS=['0:15 Screed','1:30 Bullfloat','2:00 Float','2:15 Edge + joint','2:30 Broom','Cure'];
const MINS=[[9.6,0],[10.8,15,'lin'],[12.6,90,'std'],[14.6,120,'std'],[16.6,135,'std'],[18.6,150,'std'],[20.2,165,'std'],[24,165]];

/* ---------- landscape ---------- */
const PIECE=300,WIDE=2300,TILE=(list,p)=>{let o='';for(let k=0;k*PIECE<p;k++){const a=list.filter(q=>q[0]>=k*PIECE&&q[0]<(k+1)*PIECE).map(q=>q[1]).join('');for(let x=-p;x+k*PIECE<p+WIDE;x+=p)o+=`<g class="js-pc" data-x="${x+k*PIECE}" transform="translate(${x} 0)">${a}</g>`}return o},BASE=(s,p)=>times(Math.ceil(WIDE/p)+3,i=>`<g transform="translate(${(i-1)*p} 0)">${s}</g>`);
const firArt=A.firArt;
const range=(p,base,amp,n,bot)=>{const k=Array.from({length:n},(_,i)=>base-amp*(.35+.65*rnd())*(i%2?1:.45));let s=`M0 ${f(k[0])}`;for(let i=1;i<=n;i++){const x=p*i/n,y=k[i%n],px=p*(i-1)/n,py=k[i-1];s+=`Q${f(px+(x-px)*.38)} ${f(py+(y-py)*.2)} ${f((x+px)/2)} ${f((y+py)/2+rr(-4,4)*(i<n?1:0))}T${f(x)} ${f(y)}`}return`<path d="${s}V${bot}H0z"/>`};
const {peaks,hills,midBase,mids}=A;
const cloud=A.cloud;

const tuft=A.tuft;

const hillP=L*.3,midP=L*.5,treeP=L*.8,frontP=L*1.3;
const near=[],ground=[],front=[];
for(let x=30;x<treeP-40;x+=rr(90,200)){const n=1+Math.floor(rnd()*3);for(let i=0;i<n;i++){const q=x+i*rr(22,34);near.push([q,`<g transform="translate(${f(q)} ${306+i*2})">${firArt(rr(62,140),['#5F8A6B','#35594A'])}</g>`])}}
for(let k=0;k<L;k+=PIECE)for(const c of['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'])ground.push([k,`<path d="${times(9,()=>{const y=rr(322,404),q=rr(.8,2.1)*(y-302)/102;return`M${f(k+rr(4,PIECE-64))} ${f(y)}q${f(q)} ${f(-q*1.4)} ${f(q*2.6)} 0q${f(-q)} ${f(q*1.4)} ${f(-q*2.6)} 0z`})}" fill="${c}" opacity=".8"/>`]);
for(let x=14;x<L-10;x+=rr(26,70))ground.push([x,tuft(x,rr(318,326),.62,rnd()<.5?'#7E9B62':'#5F8056')]);
for(let x=0;x<frontP-20;x+=rr(40,150))front.push([x,tuft(x,420,rr(1,1.7),['#2C4A35','#3A5D3F','#223B2C'][Math.floor(rnd()*3)])]);
const SH=80;
function sackPath(full){const h=SH*(.4+.6*full),b=5*full-6*(1-full),k=11*(1-full),y0=20,y1=y0+h,s=4*full+1;
 return{y1,body:`M-34 ${y0}Q0 ${f(y0-7)} 34 ${y0}Q${f(38+b)} ${f(y0+h*.5)} ${f(35-k)} ${f(y1-3)}Q0 ${f(y1+s)} ${f(-35+k)} ${f(y1-3)}Q${f(-38-b)} ${f(y0+h*.5)} -34 ${y0}z`,
  fold:`M-24 ${y0+1}Q${f(-28-3*full)} ${f(y0+h*.5)} ${f(-22+k*.6)} ${f(y1-4)}M23 ${y0}Q${f(29+3*full)} ${f(y0+h*.5)} ${f(22-k*.6)} ${f(y1-4)}M-14 ${y0}Q-4 ${f(y0+6)} 9 ${y0-2}M-12 ${f(y1-13*full-3)}Q0 ${f(y1-6*full-3)} 13 ${f(y1-12*full-3)}`}}
const sackLabel=n=>`<path d="M-19 34h38v26h-38z" fill="#123B32"/>${logo(-15,37.5,.19)}<path d="M8 41h8M8 46h6M8 51h7" stroke="#BDEB73" stroke-width="1.8"/><text x="-14" y="78" transform="rotate(-5 -14 78)" font-family="'Marker Felt','Segoe Print','Comic Sans MS',cursive" font-weight="700" font-size="15" fill="#4E8F2E">${n}</text>`;
const loops=`<path d="M-30 21q-1 -13 7 -13q8 0 9 11M12 19q1 -11 9 -11q8 0 9 13" fill="none" stroke="#CDD0C5" stroke-width="4.4"/>`;
const fullSack=n=>{const p=sackPath(1);return`${loops}<path d="${p.body}" fill="${G('white')}"/><path d="${p.fold}" fill="none" stroke="#A9AEA3" stroke-width="1.4" stroke-linecap="round"/>${sackLabel(n)}`};
const standing=(x,y,n)=>`<path d="M${x-30} ${y}L${x+96} ${y-3}L${x+118} ${y+4}L${x-10} ${y+8}z" fill="url(#js-cast)"/><g transform="translate(${x} ${y-SH-20})">${fullSack(n)}</g>`;

/* ---------- material handler ---------- */
const tyre=(id,x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#171D1B"/><circle r="${r-3}" fill="none" stroke="#3A4441" stroke-width="6" stroke-dasharray="7 6"/><circle r="${r*.62}" fill="#232B28"/><g id="js-${id}"><circle r="${r*.5}" fill="${G('steel')}"/>${times(6,i=>`<circle cx="${f(r*.32*Math.cos(i*TAU/6))}" cy="${f(r*.32*Math.sin(i*TAU/6))}" r="${f(r*.055)}" fill="#3B4643"/>`)}<circle r="${r*.16}" fill="#3B4643"/></g></g>`;
const PV=[362,258];
const handler=`<path d="M340 392Q500 380 700 393Q720 402 690 405Q480 410 340 404z" fill="url(#js-cast)"/>
<g id="js-hb"><path id="js-ram" stroke="#3B4643" stroke-width="13" stroke-linecap="round"/><path id="js-rod" stroke="#DDE4E2" stroke-width="6" stroke-linecap="round"/>
<g id="js-boom"><g id="js-tele"><path d="M0 -9h262v18H0z" fill="${G('steelv')}"/><path d="M250 -13h14v26h-14z" fill="#3B4643"/></g><path d="M-18 -15H262V15H-6z" fill="${G('paintv')}"/><path d="M-16 -13.4H262" stroke="#A9D2C8" stroke-width="2"/><path d="M40 -3H236M40 5H236" stroke="#173E37" stroke-opacity=".6" stroke-width="1.6"/><path d="M254 -17h12v34h-12z" fill="#173E37"/><circle r="10" fill="#1C2321"/><circle r="4" fill="#8E9A94"/></g>
<path d="M326 298h34v46h-34z" fill="#26302D"/><path d="M340 350V304Q340 290 354 288H600Q616 290 618 306V350z" fill="${G('paint')}"/><path d="M344 296Q348 290 356 289.6H600" stroke="#A9D2C8" stroke-width="2" fill="none"/><path d="M340 332H618V350H340z" fill="#12332D" opacity=".5"/>
<path d="M530 300h64v24h-64z" fill="none" stroke="#12332D" stroke-opacity=".6" stroke-width="1.6"/>${times(6,i=>`<path d="M538 ${304+i*3.4}h48" stroke="#12332D" stroke-opacity=".55"/>`)}<path d="M608 300h10v12h-10z" fill="#FFF3C4"/>${magnet(462,306,38,1)}
<path d="M426 302V206Q427 196 438 195H494Q504 195 507 204L530 302z" fill="#173E37"/><path d="M434 294V210Q434 203 441 203H490Q496 203 498 209L519 294z" fill="url(#js-glass)"/>
<path d="M452 294V262Q452 250 464 249Q478 249 480 262V294z" fill="#B4E365"/><circle cx="467" cy="238" r="9.4" fill="${PAL.s2[1]}"/><path d="M455 236Q455 222 467 222Q479 223 479 235L484 237H455z" fill="#F1EFE6"/><path d="M478 268l18 6" stroke="#435A54" stroke-width="8" stroke-linecap="round"/><path d="M496 262l6 24" stroke="#1C2321" stroke-width="4" stroke-linecap="round"/>
<path d="M442 292L470 204M482 292L496 216" stroke="#fff" stroke-opacity=".32" stroke-width="7"/><path d="M420 192h94v8h-94z" fill="#173E37"/><path d="M420 192h94" stroke="#A9D2C8" stroke-width="1.6"/></g>
<path d="M354 352A46 46 0 0 1 446 352M510 352A46 46 0 0 1 602 352" fill="none" stroke="#12332D" stroke-width="8"/>${tyre('t1',400,357,41)}${tyre('t2',556,357,41)}`;

/* ---------- batch plant ---------- */
const crib=x=>`<path d="M${x-5} 340h10v38h-10z" fill="#3B4643"/><path d="M${x-13} 374h26v5h-26z" fill="#26302D"/><path d="M${x-22} 379h44v9h-44z" fill="${G('wood')}"/><path d="M${x-17} 388h34v10h-34z" fill="${PAL.wood[1]}"/><path d="M${x-22} 379h44M${x-17} 388h34" stroke="#EBC793" stroke-width="1.2"/>`;
const hopper=x=>`<path d="M${x} 214H${x+108}L${x+86} 264H${x+22}z" fill="${G('steel')}"/><path d="M${x+108} 214l9 -9L${x+94} 256l-8 8z" fill="#6C7976"/><path d="M${x} 214l9 -9h108l-9 9z" fill="#2B3532"/><path d="M${x+18} 213l5 -7M${x+42} 213l5 -7M${x+66} 213l5 -7M${x+90} 213l5 -7" stroke="#8E9A94" stroke-width="2"/><path d="M${x} 214l9 -9h108l-9 9z" fill="none" stroke="#F4F7F5" stroke-width="2.4"/><path d="M${x+28} 218l10 44M${x+54} 218v44M${x+80} 218l-10 44" stroke="#5E6A66" stroke-opacity=".5" stroke-width="1.6"/>`;
const plant=`<path d="M810 390Q960 378 1190 392Q1210 402 1180 405Q960 409 810 404z" fill="url(#js-cast)"/>${crib(824)}${crib(1082)}<path d="M800 344H1108V360H800z" fill="#26302D"/><path d="M800 345H1108" stroke="#5F6B67" stroke-width="1.6"/>${[916,954,992].map((x,i)=>tyre('p'+i,x,379,18)).join('')}<path d="M890 366q2 -13 16 -13h96q14 0 16 13" fill="none" stroke="#1C2321" stroke-width="5"/>
<g id="js-pb"><path d="M1040 262V222M1096 262V222M1034 226h68M1034 243h68" stroke="#5F6B67" stroke-width="3.4"/>${hopper(812)}${hopper(924)}
<path d="M800 262H1104V346H800z" fill="${G('white')}"/><path d="M800 262l9 -8h304l-9 8z" fill="#FDFDF9"/><path d="M1104 262l9 -8v84l-9 8z" fill="#98A19A"/><path d="M800 322H1104V346H800z" fill="#A9AFA6" opacity=".5"/><path d="M800 282H1040V288H800z" fill="#2F665C"/><path d="M892 262v84M968 262v84M1040 262v84" stroke="#B3B8AE" stroke-width="1.6"/>${times(5,i=>`<path d="M906 ${298+i*5}h46" stroke="#A3A99F" stroke-width="2"/>`)}${times(26,()=>`<circle cx="${f(rr(804,1100))}" cy="${f(rr(328,344))}" r="${f(rr(.8,2.8))}" fill="#7E8782" opacity=".6"/>`)}
<path d="M1050 270h42v44h-42z" fill="#1B2D28"/><path d="M1055 275h22v14h-22z" fill="#0E211D"/><path d="M1058 285l5 -4l5 2l6 -5" stroke="#BDEB73" stroke-width="1.8" fill="none"/><circle cx="1085" cy="280" r="4" fill="#D65A40"/><circle id="js-lamp" cx="1085" cy="293" r="4.6" fill="#BDEB73"/><path d="M1056 298h16M1056 304h12" stroke="#5F6B67" stroke-width="2.4"/>
<path d="M1092 336L1176 272" stroke="#59645F" stroke-width="30" stroke-linecap="round"/><path d="M1092 333L1176 269" stroke="#AEB9B6" stroke-width="22" stroke-linecap="round"/><path d="M1088 326L1171 263" stroke="#F2F6F5" stroke-width="6" stroke-linecap="round"/><path d="M1112 306l14 18M1136 288l14 18" stroke="#59645F" stroke-width="3"/><path d="M1162 254h32v20h-32z" fill="#3B4643"/><path d="M1168 274h24l-4 26h-16z" fill="#1C2321"/></g>
<path d="M804 322h24v18h-24z" fill="#3B4643"/><path d="M808 326h16v5h-16z" fill="#0E211D"/><path id="js-meter" d="M809 327h0v3h0z" fill="#8CCBDD"/><g id="js-valve"><circle cx="816" cy="306" r="9" fill="none" stroke="#D65A40" stroke-width="3.4"/><path d="M807 306h18M816 297v18" stroke="#D65A40" stroke-width="2.4"/></g><path d="M816 315v9" stroke="#3B4643" stroke-width="5"/>`;
const HOSE='M640 409C700 398 726 404 762 402S800 384 806 338';
const hose=`<path d="${HOSE}" fill="none" stroke="#1E3B2C" stroke-width="9" stroke-linecap="round"/><path d="${HOSE}" fill="none" stroke="#4E8059" stroke-width="5.4" stroke-linecap="round" transform="translate(-.6 -1.2)"/><path id="js-flow" d="${HOSE}" fill="none" stroke="#D6F0FA" stroke-width="2.4" stroke-dasharray="6 13" opacity="0"/>`;

/* ---------- tracked buggy, at rest under the spout ---------- */
const buggyBack=`<path d="M1090 396Q1180 388 1290 396Q1300 403 1270 405Q1170 408 1090 404z" fill="url(#js-cast)"/><path d="M1078 376h40v6h-40z" fill="#26302D"/><path d="M1112 372V310q0 -8 8 -8h10" stroke="#3B4643" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const buggyFront=`<path d="M1116 350H1226V370H1116z" fill="${G('paint')}"/><path d="M1116 351H1226" stroke="#A9D2C8" stroke-width="1.6"/>
<g id="js-tub"><path d="M1136 300H1226L1216 350H1148z" fill="${G('white')}"/><path d="M1136 300l7 -7h90l-7 7z" fill="#59645F"/><g clip-path="url(#js-mouth)"><path id="js-tfill" d="M1132 304Q1160 286 1184 292T1238 304V320H1132z" fill="#A8AFA9"/></g><path d="M1136 300H1226" stroke="#fff" stroke-width="3"/><path d="M1226 300l7 -7l-9 48l-8 9z" fill="#98A19A"/><path d="M1146 318H1222" stroke="#B3B8AE" stroke-width="1.6"/>${logo(1166,307,.34,'#2F665C')}<path d="M1160 304q3 14 -1 24M1196 304q-2 9 1 16" stroke="#8D9691" stroke-width="3.4" stroke-linecap="round" fill="none"/></g>
<rect x="1108" y="362" width="124" height="36" rx="18" fill="#1C2321"/><path id="js-tread" d="M1126 363.5H1214A16.5 16.5 0 0 1 1214 396.5H1126A16.5 16.5 0 0 1 1126 363.5z" fill="none" stroke="#46514D" stroke-width="4.4" stroke-dasharray="6 5"/>${[1127,1213].map((x,i)=>`<g transform="translate(${x} 380)"><g id="js-w${i}"><circle r="11" fill="${G('steel')}"/><path d="M-10 0H10M0 -10V10" stroke="#59645F" stroke-width="3"/></g></g>`).join('')}${[1152,1170,1188].map(x=>`<circle cx="${x}" cy="387" r="5" fill="#59645F"/>`).join('')}`;

/* ---------- slab ---------- */
const SF=372,SB=306,SD=44,X0=1400,X1=2980,Z=[[1400,1740],[1740,1980],[1980,2220],[2220,2470],[2470,2720],[2720,2980]];
const along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${f(a)} ${SF}L${f(b)} ${SF}L${f(b+SD)} ${SB}L${f(a+SD)} ${SB}z`;
const onSlab=(a,b)=>{const u=rnd(),x=rr(a,b);return[...along(x,u),1-.45*u]};
const lumps=times(210,()=>{const[x,y,k]=onSlab(X0-10,1720),r=rr(3,9)*k,a=rr(-16,16),q=rr(.3,.5);return`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M${f(-r)} ${f(r*q)}Q${f(-r*.6)} ${f(-r*q*1.6)} ${f(r*.1)} ${f(-r*q)}T${f(r*1.1)} ${f(r*q*.8)}Q${f(r*.2)} ${f(r*q*1.9)} ${f(-r)} ${f(r*q)}z" fill="#7C8580"/><path d="M${f(-r)} ${f(r*q*.6)}Q${f(-r*.6)} ${f(-r*q*1.8)} ${f(r*.1)} ${f(-r*q*1.2)}T${f(r*.9)} ${f(r*q*.3)}Q${f(r*.1)} ${f(r*q)} ${f(-r)} ${f(r*q*.6)}z" fill="${['#9BA39E','#A8AFA9','#B6BCB5'][Math.floor(rnd()*3)]}"/></g>`});
const swirl=(a,b,n,o)=>times(n,()=>{const[x,y,k]=onSlab(a,b),w=rr(26,60)*k;return`<path d="M${f(x-w/2)} ${f(y)}q${f(w/2)} ${f(-9*k)} ${f(w)} 0" fill="none" stroke="${rnd()<.6?'#EEF1EA':'#7E8782'}" stroke-width="${f(1+k*.6)}" stroke-linecap="round" opacity="${f(rr(.25,.5)*o)}"/>`});
const joint=x=>`<path d="M${x} ${SF}l${SD} ${SB-SF}" stroke="#59625D" stroke-width="3"/><path d="M${x+2.6} ${SF}l${SD} ${SB-SF}" stroke="#F1F2EB" stroke-width="1.3"/>`;
const stakes=[];for(let x=X0+30;x<X1;x+=96)stakes.push(x);
const slab=`<path d="${quad(X0,X1)}" fill="url(#js-slab)"/><g clip-path="url(#js-slabc)"><g id="js-q0"><path d="${quad(X0-60,1760)}" fill="#8F9792"/>${lumps}<path id="js-rough" fill="url(#js-slab)"/></g><g id="js-q1">${swirl(1770,1960,9,1)}<path d="${quad(1700,1980)}" fill="url(#js-bleed)"/></g><g id="js-q2">${swirl(1990,2210,22,1.2)}</g><g id="js-q3">${swirl(2230,2460,10,.6)}</g>
<g id="js-q4"><path d="${times(62,i=>`M${2474+i*4} ${SF}l${SD} ${SB-SF}`)}" stroke="#848C86" stroke-width="1.1" opacity=".75"/><path d="${times(62,i=>`M${2475.6+i*4} ${SF}l${SD} ${SB-SF}`)}" stroke="#F4F4EC" stroke-width=".9" opacity=".7"/></g>
<path d="M2220 ${SF-3}H2760M${2220+SD} ${SB+2.4}H${2760+SD}" stroke="#E6E8E0" stroke-width="5" opacity=".8"/>${joint(2300)}${joint(2560)}<path id="js-track" fill="#EEF3EE" opacity=".25"/><path d="${quad(X0-60,X1)}" fill="url(#js-sheen)" opacity=".55"/></g>
@@LEAD@@
<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${X0+SD} ${SB-2}H${X1+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${X1} ${SF}L${X1+SD} ${SB}L${X1+SD} ${SB+11}L${X1} ${SF+15}z" fill="${PAL.wood[2]}"/><path d="M${X1} ${SF+15}L${X1+SD} ${SB+11}L${X1+90} ${SB+16}L${X1+44} ${SF+20}z" fill="url(#js-cast)"/>
<path d="M${X0-4} ${SF}H${X1}V${SF+15}H${X0-4}z" fill="url(#js-form)"/><path d="M${X0-4} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/>${times(6,i=>`<path d="M${X0+20+i*262} ${SF+6}q60 3 120 0t110 1M${X0+50+i*262} ${SF+11}q80 -2 190 0" fill="none" stroke="${PAL.wood[2]}" stroke-opacity=".5"/>`)}${stakes.map(x=>`<path d="M${x+6} ${SF+24}l26 -1l4 3l-28 2z" fill="#25302C" opacity=".3"/><path d="M${x} ${SF}h7v26h-7z" fill="${G('wood')}"/><path d="M${x} ${SF}h7" stroke="#F0CD9A" stroke-width="1.6"/>`).join('')}${Z.map((z,i)=>`<path id="js-u${i}" d="M${z[0]+4} ${SF+1}H${z[1]-4}" stroke="#BDEB73" stroke-width="4" opacity="0"/>`).join('')}`;
const tags=Z.map((z,i)=>{const cx=(z[0]+z[1])/2+22,w=TAGS[i].length*9.6+26;return`<g id="js-g${i}"><path d="M${cx} 178V${SB-4}" stroke="#0E2F28" stroke-width="1.6" stroke-dasharray="2 4"/><circle cx="${cx}" cy="${SB-2}" r="3" fill="#0E2F28"/><rect x="${f(cx-w/2)}" y="148" width="${f(w)}" height="30" rx="6" fill="#0E2F28"/><rect id="js-a${i}" x="${f(cx-w/2)}" y="148" width="${f(w)}" height="30" rx="6" fill="#BDEB73" opacity="0"/><text id="js-x${i}" x="${cx}" y="168.6" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="16.5" fill="#F7F7F2">${TAGS[i]}</text></g>`}).join('');

/* ---------- the leading edge: gravel base, wet concrete with real slump, stones ---------- */
const flowB=k=>Uint8Array.from(atob(FLOW[k]),c=>c.charCodeAt(0)),FH=flowB('h'),FS=flowB('s');
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(p,r)=>hash(p*1.7+r*57.3);return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)-.5};
const ROWS=14,CX=5,NC=64,TONES=['#66706B','#707974','#79827D','#828B86','#8B948F','#969F9A','#AAB2AD'];
const NOISE=Array.from({length:(ROWS+1)*(NC+1)},(_,k)=>{const c=k%(NC+1),r=Math.floor(k/(NC+1));return vn(c*.34,r*.42)*3.3+vn(c*.8+9,r*.8+4)*1.1});
const WOB=Array.from({length:ROWS+1},(_,r)=>vn(3.3,r*.36)*30+vn(8.1,r*.9)*8);
const flowAt=t=>{const q=clamp((t-FLOW.t0)*FLOW.fps,0,FLOW.n-1.001),i=Math.floor(q);return[i,q-i]};
const HF=new Float64Array((ROWS+1)*(NC+1)),SHD=HF.slice();
const leadSvg=()=>{let g='';for(let i=0;i<330;i++){const u=rnd(),x=rr(X0-6,1640),r=rr(1.6,4)*(1.05-.4*u);g+=`<path d="${STONES[i%25]}" transform="translate(${f(x+SD*u)} ${f(SF+6-(SF-SB)*u)}) scale(${f(r)})" fill="${['#8C8168','#A79B80','#BDB197','#75694F','#CFC5AC'][Math.floor(rnd()*5)]}"/>`}
 return`<g clip-path="url(#js-slabc)"><path d="${quad(X0-60,1660)}" fill="#7F7459"/>${g}<path d="M${X0+SD-20} ${SB}H1700V${SB+12}H${X0+SD-20}z" fill="#7B5733"/><path d="M${X0+SD-20} ${SB+12}H1700V${SB+18}H${X0+SD-20}z" fill="#3E3522" opacity=".35"/></g><g id="js-mesh">${TONES.map(c=>`<path fill="${c}" stroke="${c}" stroke-width=".8" stroke-linejoin="round"/>`).join('')}</g><g id="js-ston">${times(FLOW.stones,i=>`<path d="${STONES[i%25]}" fill="${['#A3AAA5','#79827D','#969E99','#6D7671'][i%4]}" stroke="#58615C" stroke-opacity=".35" stroke-width=".25"/>`)}</g><path id="js-slug" fill="#828B86"/>`};
let mesh,ston;
function lead(t,sx){
 mesh||=[...svg.querySelector('#js-mesh').children];ston||=[...svg.querySelector('#js-ston').children];
 const[i,q]=flowAt(t),hAt=x=>{const c=clamp((x-1402.5)/FLOW.dx,0,FLOW.cols-1.001),a=Math.floor(c),b=c-a,r=k=>mix(FH[k*FLOW.cols+a],FH[k*FLOW.cols+a+1],b)/4;return mix(r(i),r(i+1),q)};
 const SIG=mix(.17,.42,smooth(clamp((t-9.7)/1.5))),S=mix(1,.12,smooth(clamp((t-10.3)/2.6)));
 /* how much of the load has reached this distance across the slab: it lands near the middle, then runs out to both forms */
 const win=(x,u)=>1-(1-Math.exp(-(((u-.42)/SIG)**2)))*S*(1-smooth(clamp((x-1548)/30)));
 const wk=x=>x>1535?1:smooth(clamp((t-9.85)/.9)); const height=(x,r,n)=>{const h=hAt(x+WOB[r]*wk(x)*(1-smooth(clamp((x-1600)/60))));let z=h*win(x,r/ROWS)*(x<1535?smooth(clamp((t-9.88)/.1)):1);if(z<.4)return 0;z+=n*clamp(z/9)*.9;const d=(sx-x)/10,u=r/ROWS;z+=3.4*Math.exp(-d*d);return clamp(z,0,13.4+72*u*(1-u))};
 const W=NC+1;let last=0;for(let c=0;c<=NC;c++){const x=Math.min(X0+c*CX,sx);if(X0+c*CX<sx+CX)last=c;for(let r=0;r<=ROWS;r++)HF[r*W+c]=height(x,r,NOISE[r*W+c])}
 const X=c=>Math.min(X0+c*CX,sx);
 /* light from the upper left, a little towards us */
 for(let r=0;r<=ROWS;r++)for(let c=0;c<=last;c++){const l=Math.max(0,c-1),e=Math.min(last,c+1),d=Math.max(0,r-1),u=Math.min(ROWS,r+1),gx=(HF[r*W+e]-HF[r*W+l])/Math.max(1,X(e)-X(l)),gu=(HF[u*W+c]-HF[d*W+c])/((u-d)*9);SHD[r*W+c]=clamp(((gx*.75+gu*.4+.7)/Math.hypot(gx,gu,1)-.22)/.72)}
 /* each tone is the part of the surface at least that bright, cut cleanly along its edge, so the shading stays in smooth flat shapes */
 const out=TONES.map(()=>''),P2=(c,r,z)=>[X(c)+SD*r/ROWS,SF+14-(SF-SB)*r/ROWS-z];
 for(let r=ROWS-1;r>=0;r--)for(let c=0;c<last;c++){const q=[[c,r],[c+1,r],[c+1,r+1],[c,r+1]].map(([a,b])=>({p:P2(a,b,HF[b*W+a]),h:HF[b*W+a],s:SHD[b*W+a]}));
  const cut=(poly,key,v)=>{const o=[];poly.forEach((A,i)=>{const B=poly[(i+1)%poly.length],a=A[key]>=v,b=B[key]>=v;if(a)o.push(A);if(a!==b){const m=(v-A[key])/(B[key]-A[key]);o.push({p:[mix(A.p[0],B.p[0],m),mix(A.p[1],B.p[1],m)],h:mix(A.h,B.h,m),s:mix(A.s,B.s,m)})}});return o};
  let poly=q.every(v=>v.h>=1)?q:cut(q,'h',1);const mn=Math.min(...q.map(v=>v.s));let from=0;TONES.forEach((_,k)=>{if(k&&mn>=k/TONES.length)from=k});
  for(let k=from;k<TONES.length&&poly.length>2;k++){if(k>from||!k)poly=k?cut(poly,'s',k/TONES.length):poly;if(poly.length>2)out[k]+='M'+poly.map(v=>f(v.p[0])+' '+f(v.p[1])).join('L')+'z'}}
 out.forEach((d,k)=>{if(mesh[k]._d!==d){mesh[k]._d=d;mesh[k].setAttribute('d',d)}});
 const j=Math.min(FLOW.n-1,i+1);
 ston.forEach((e,k)=>{const o=2*(i*FLOW.stones+k),p=2*(j*FLOW.stones+k),x0=FS[o],x=1400+mix(x0,FS[p],q)*320/255,z=mix(FS[o+1],FS[p+1],q)/4,u=.08+.84*hash(k+.4),w=win(x,u),h=hAt(x+WOB[Math.round(u*ROWS)]*wk(x)*(1-smooth(clamp((x-1600)/60))))*w,on=x0>0&&FS[p]>0&&z*w>h-4.2&&h>2.5&&x<sx-6;if(!shown(e,on))return;
  const s=(1.7+2.3*hash(k+.9))*(1.05-.35*u);e.setAttribute('transform',`translate(${f(x+SD*u)} ${f(SF+14-(SF-SB)*u-h-.6)}) rotate(${f((x*7+k*40)%360)}) scale(${f(s)})`)});
 /* the first of the load, in the air between the tub and the base */
 const sl=FLOW.slug,on=t>9.44&&t<10;shown(el.slug,on);
 if(on){let a=sl[0];for(const v of sl)if(v[0]<=t)a=v;const rs=a[1].filter(v=>v[0]>2),u=.42,p=(x,z)=>f(x+SD*u)+' '+f(SF+14-(SF-SB)*u-z);
  if(rs.length>1){const L=rs.map(v=>p(v[1]-SD*u,v[0])),R=rs.map(v=>p(v[2]-SD*u,v[0]));el.slug.setAttribute('d','M'+L.join('L')+'L'+R.reverse().join('L')+'z');}else el.slug.setAttribute('d','')}}
/* the raker: reaches out with a step, sets the head down, and leans back into the pull. Hands stay on the handle, boots stay where they land */
function raker(t,now){
 const R=TM.rake(t),{ss}=TM,idle=t<10.6,b=Math.sin(TAU*now/3.1),r=ss(R.r),p=R.p,out=idle?0:r*(1-ss(p)),mid=Math.sin(Math.PI*clamp(p));
 const step=(a,b,q)=>{const e=ss(clamp(q));return[mix(a,b,e),GY-7*Math.sin(Math.PI*clamp(q))*(clamp(q)>0&&clamp(q)<1?1:0)]};
 const lf=R.pull?step(1552,1580,(p-.5)/.42):step(1580,1552,(R.r-.08)/.55),bf=R.pull?step(1598,1619,(p-.08)/.4):step(1619,1598,(R.r-.5)/.5);
 const T=[R.x+SD*.36,SF+14-(SF-SB)*.36-R.z],hy=mix(311,316,out)+2*mid+.8*b,D=66,h=[T[0]+Math.sqrt(D*D-(hy-T[1])**2),hy],g=grip(T,h);
 const tl=FIG.rk.el.tool.children;for(let i=0;i<2;i++)tl[i].setAttribute('d',`M${f(T[0])} ${f(T[1])}L${f(g.end[0])} ${f(g.end[1])}`);if(tl[2])place(tl[2],T[0],T[1],0);
 pose('rk',{hip:[h[0]+mix(20,30,out)+5*mid,319+5*out+5*mid+.5*b],lean:-(mix(6,24,out)-10*mid),head:-(mix(9,2,out)+(idle?-7+2*b:0)),hf:g.near,hb:g.far,ff:lf,fb:[bf[0],bf[1]-2]})}
/* ---------- assembly ---------- */
const H={hat:1,glove:'glove'};
svg.innerHTML=`<defs>${Object.entries(PAL).map(([k,c])=>grad(k,c)).join('')}${grad('paintv',PAL.paint,'x1="0" y1="0" x2="0" y2="1"')}${grad('steelv',PAL.steel,'x1="0" y1="0" x2="0" y2="1"')}
${A.GRADS.sky.replaceAll('hs-','js-')}
<radialGradient id="js-sun"><stop offset="0" stop-color="#FFF9E2"/><stop offset=".1" stop-color="#FFF3CC" stop-opacity=".95"/><stop offset=".3" stop-color="#FFE9B0" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>
${A.GRADS.cloud.replaceAll('hs-','js-')}
<linearGradient id="js-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#83A2A6"/><stop offset="1" stop-color="#DCD9C2"/></linearGradient>
<linearGradient id="js-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86A79F"/><stop offset="1" stop-color="#C9D0B4"/></linearGradient>
<linearGradient id="js-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7E9F8D"/><stop offset="1" stop-color="#A9B892"/></linearGradient>
<linearGradient id="js-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E7C4" stop-opacity="0"/><stop offset="1" stop-color="#F6E7C4" stop-opacity=".62"/></linearGradient>
${A.GRADS.gnd.replaceAll('hs-','js-')}
<linearGradient id="js-cast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1C2A2A" stop-opacity=".5"/><stop offset="1" stop-color="#1C2A2A" stop-opacity="0"/></linearGradient>
<linearGradient id="js-sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="190" y2="52" spreadMethod="reflect"><stop offset=".3" stop-color="#FFF6DD" stop-opacity="0"/><stop offset=".78" stop-color="#FFF6DD" stop-opacity=".42"/><stop offset="1" stop-color="#FFFDF4" stop-opacity=".62"/></linearGradient>
<linearGradient id="js-form" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFA269"/><stop offset="1" stop-color="#8F6638"/></linearGradient>
<linearGradient id="js-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4EFEA"/><stop offset=".5" stop-color="#8FB0B2"/><stop offset="1" stop-color="#51767B"/></linearGradient>
<radialGradient id="js-vig" cx=".42" cy=".42" r=".78"><stop offset=".62" stop-color="#0E2620" stop-opacity="0"/><stop offset="1" stop-color="#0E2620" stop-opacity=".34"/></radialGradient>

<linearGradient id="js-slab" gradientUnits="userSpaceOnUse" x1="${X0}" y1="0" x2="${X1}" y2="0"><stop offset="0" stop-color="#98A19C"/><stop offset=".3" stop-color="#9FA7A2"/><stop offset=".52" stop-color="#B0B6B0"/><stop offset=".8" stop-color="#C9CCC4"/><stop offset="1" stop-color="#D3D5CC"/></linearGradient>
<linearGradient id="js-bleed" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="110" y2="30" spreadMethod="reflect"><stop offset="0" stop-color="#EAF4F4" stop-opacity=".1"/><stop offset=".5" stop-color="#EAF4F4" stop-opacity=".65"/><stop offset="1" stop-color="#BFD8DC" stop-opacity=".2"/></linearGradient>
<linearGradient id="js-blk" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFFFFB"/><stop offset="1" stop-color="#CDD3CC"/></linearGradient>
<clipPath id="js-slabc"><path d="${quad(X0,X1)}"/></clipPath><clipPath id="js-mouth"><path d="M1136 300l7 -14h90l-7 14z"/></clipPath></defs>
<rect y="${TOP}" width="2400" height="${HV}" fill="url(#js-sky)"/><circle cx="150" cy="176" r="230" fill="url(#js-sun)"/><g id="js-sk">${times(5,i=>cloud(150+i*700,140,.9)+cloud(440+i*700,118,1.15)+cloud(680+i*700,164,.65))}</g>${[[0,1],[610,.86],[1180,1.05],[1790,.9]].map(([x,s])=>`<g transform="translate(${x} ${f(262*(1-s))}) scale(${s})">${peaks}</g>`).join('')}
<g id="js-L1">${BASE(hills,hillP)}</g><g id="js-L2">${BASE(midBase,midP)}${TILE(mids,midP)}</g><rect y="244" width="2400" height="74" fill="url(#js-mist)"/><g id="js-L3">${TILE(near,treeP)}</g>
<g id="js-L4"><path d="M-800 304H7000V450H-800z" fill="url(#js-gnd)"/><path d="M-800 389H7000V413H-800z" fill="#9C9078" opacity=".55"/><path d="M-800 397H7000M-800 408H7000" stroke="#7D735F" stroke-width="3.4" opacity=".45"/>${TILE(ground,L)}
<g id="js-yard">${standing(76,352,31)}${standing(170,350,32)}${standing(262,352,33)}${standing(120,374,34)}${standing(216,376,35)}<g id="js-drop"><path d="M676 392Q700 372 724 378Q748 370 768 390Q776 398 760 400H684Q670 400 676 392z" fill="${G('white')}"/><path d="M690 392q16 -10 30 -6M728 384q18 0 28 10" stroke="#A9AEA3" stroke-width="1.6" fill="none"/></g><g id="js-stage">${standing(650,396,37)}</g>${handler}</g>
<g id="js-plant">${plant}${hose}<path id="js-powder" fill="#EFEDE2" opacity="0"/>${times(12,i=>`<circle id="js-d${i}" fill="#F3F1E6" opacity="0"/>`)}${figure('vo',1,{...H,skin:'s5',hair:'#7A4A2A',cut:'short',pants:'denim'})}</g>
<g id="js-sling"><path d="M-8 -20h16v14h-16z" fill="#1C2321"/><path d="M0 -7q-6 0 -6 6t6 6" stroke="#1C2321" stroke-width="3.4" fill="none"/><path id="js-ropes" d="M0 3L-22 12M0 3L22 12" stroke="#1C2321" stroke-width="2"/><g id="js-hs">${loops}<path id="js-hsb" fill="${G('white')}"/><path id="js-hsf" fill="none" stroke="#A9AEA3" stroke-width="1.4" stroke-linecap="round"/><g id="js-hsl">${sackLabel(38)}</g></g></g>
<g id="js-slb">${slab.replace('@@LEAD@@',leadSvg())}
${tags}${figure('m2',1,{...H,skin:'s3',boots:'rubber',glasses:1})}<path id="js-edge" fill="#E9EFEC" stroke="#55625D"/>
${['b1','b2','b3','b4'].map(k=>`<path id="js-${k}" /><path id="js-${k}h" fill="#3B4643"/>`).join('')}
${figure('rk',-1,{...H,skin:'s4',boots:'rubber',pants:'denim',hair:'#15100E'})}${figure('m1',1,{...H,skin:'s1',boots:'rubber',belt:1,beard:1,hair:'#6B4526'})}${figure('bf',1,{...H,skin:'s2',boots:'rubber',glasses:1,pants:'denim',hair:'#1D1512'})}${figure('f2',-1,{...H,skin:'s1',boots:'rubber',pants:'khaki',hair:'#8A5B33'})}
<g id="js-etool"><path d="M-13 -2h27v5h-27z" fill="${G('steel')}"/><path d="M-6 -2q1 -10 9 -10q7 0 7 10" stroke="#26302D" stroke-width="3.6" fill="none"/></g>${figure('ed',1,{...H,skin:'s3',boots:'rubber',belt:1,beard:1,hair:'#2A1C14'})}${figure('fr',-1,{...H,skin:'s4',boots:'rubber',glasses:1,hair:'#15100E'})}${figure('br',1,{...H,skin:'s5',boots:'rubber',pants:'denim',hair:'#A56A35'})}
<path id="js-blk1" fill="url(#js-blk)"/><path id="js-blk2" fill="none" stroke="#A9B2AB" stroke-width="1.6"/>${figure('cu',1,{...H,skin:'s2',pants:'khaki',hair:'#17110E'})}</g>
<path id="js-stream" fill="#8F9792" opacity="0"/><g id="js-bug">${buggyBack}${figure('op',1,{...H,skin:'s1',beard:1,hair:'#4A2F1C',pants:'denim'})}<g id="js-bugf">${buggyFront}</g><g id="js-oph"></g></g></g>
<g id="js-L5">${TILE(front,frontP)}</g><rect id="js-shade" y="${TOP}" width="1200" height="${HV}" fill="url(#js-vig)"/>`;

/* ---------- motion ---------- */
const $=id=>svg.querySelector('#js-'+id),el={};
['L1','L2','L3','L4','L5','sk','shade','yard','plant','hb','boom','tele','ram','rod','drop','stage','powder','flow','valve','meter','lamp','pb','sling','ropes','hs','hsb','hsf','hsl','slb','rough','q0','q1','q2','q3','q4','slug','edge','track','b1','b2','b3','b4','b1h','b2h','b3h','b4h','etool','blk1','blk2','stream','bug','bugf','tub','tfill','tread','w0','w1','oph'].forEach(k=>el[k]=$(k));
for(const id in FIG)FIG[id].el={root:$(id),t:$(id+'t'),hd:$(id+'hd'),ab:$(id+'ab'),af:$(id+'af'),lb:$(id+'lb'),lf:$(id+'lf'),hbe:$(id+'hb'),hfe:$(id+'hf'),fbe:$(id+'fb'),ffe:$(id+'ff'),sh:$(id+'sh'),tool:$(id+'tool')};
for(const k of['b1','b2','b3'])el[k].setAttribute('fill',G('steel'));el.b4.setAttribute('fill',PAL.wood[2]);
for(const[id,a,b]of[['rk',PAL.wood[2],PAL.wood[0]],['bf','#6C7976','#EAF0EE'],['f2','#6C7976','#EAF0EE'],['fr','#6C7976','#EAF0EE'],['br',PAL.wood[2],PAL.wood[0]]])FIG[id].el.tool.innerHTML=`<path fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="${b}" stroke-width="2" stroke-linecap="round"/>`+(id==='rk'?`<g><path d="M-3 -9L5 9" stroke="#26302D" stroke-width="5" stroke-linecap="round"/><path d="M-6 -8l-3 7M-3 -2l-3 7M0 4l-3 7" stroke="#26302D" stroke-width="2.4" stroke-linecap="round"/></g>`:'');
for(const id of['rk','bf','f2','fr','br'])clasp(FIG[id].el);
el.oph.append(FIG.op.el.af,FIG.op.el.hfe);
const dust=times(12,()=>'x').split('').map((_,i)=>$('d'+i)),zt=Z.map((_,i)=>({g:$('g'+i),a:$('a'+i),x:$('x'+i),u:$('u'+i)})),bleed=$('bleed'),sheen=$('sheen');
const LAYERS=[['L2',.5],['L3',.8],['L4',1],['L5',1.3]].map(([k,v])=>[v,[...el[k].children].filter(e=>e.classList.contains('js-pc')).map(e=>[+e.dataset.x,e])]);
const smooth=x=>x*x*(3-2*x),soft=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,E={lin:x=>x,std:smooth,cam:soft,out:x=>1-Math.pow(1-x,3),in:x=>x*x};
function K(k,t){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*E[b[2]||'std']((t-a[0])/(b[0]-a[0]))}return k[k.length-1][1]}

const clk={box:document.getElementById('sClock'),time:document.getElementById('sTime'),lbl:document.getElementById('sLbl'),ring:document.getElementById('sRing')};
const cap=document.getElementById('sCapT'),stBtns=[...document.querySelectorAll('.stations [data-st]')];
const CAM=[[0,840],[3,880,'lin'],[4.7,1080],[6.9,1130,'lin'],[8.7,1420],[10.6,1610],[12.3,1860],[14.1,1880,'lin'],[14.9,2090],[16.1,2105,'lin'],[17,2340],[18.1,2355,'lin'],[19,2600],[20.1,2612,'lin'],[21,2830],[21.9,2840,'lin'],[LOOP,L+840,'cam']];
/* boom tip: at the hopper, up and back, empty set down, over the next sack, and back */
const TIPX=[[0,868],[3,868],[4.4,700],[5.8,722],[6.4,722],[7.6,650],[8.4,650],[10,660],[12.2,868],[LOOP,868]],TIPY=[[0,94],[3,94],[4.4,110],[5.8,326],[6.4,326],[7.6,276],[8.4,276],[10,110],[12.2,94],[LOOP,94]];
const swing=t=>{let a=0;for(const[t0,A]of[[3,-3],[4.4,3],[10,2.5],[12.2,-3.5]])if(t>t0){const u=t-t0;a+=A*Math.exp(-u/.6)*Math.sin(TAU*u/1.3)}return a};
const TRIP=228,BX=[[0,0],[6.9,0],[9,TRIP,'cam'],[11.9,TRIP],[14.4,0,'cam']],TILT=[[0,0],[9,0],[9.7,50],[10.2,50],[10.8,0]],FILL=[[0,0],[4.8,0],[6.6,1,'lin'],[9.6,1],[10.9,0]];
let V=1200,lastCap=-1,lastSt=-1,reduceMotion=false;
const shown=(e,on)=>{const v=on?'':'none';if(e.style.display!==v)e.style.display=v;return on};
/* a finisher with a long-handled tool: its head rests on the slab at T */
/* b runs from -1 (drawn in) to 1 (pushed out). The tool head T has to travel 16 each way with it, or the handle would change length */
function reach(id,x,b,T){const d=FIG[id].d,g=grip(T,[x+d*(19+16*b),300]),tl=FIG[id].el.tool.children;
 for(let i=0;i<2;i++)tl[i].setAttribute('d',`M${f(T[0])} ${f(T[1])}L${f(g.end[0])} ${f(g.end[1])}`);if(tl[2])place(tl[2],T[0],T[1],0);
 pose(id,{hip:[x+d*8*b,320+b*b],lean:d*(9+6*b),head:d*4,hf:g.near,hb:g.far,ff:[x+d*22,GY],fb:[x-d*20,GY-2]})}
/* a flat blade or broom lying across the slab */
function blade(k,x,u,half,w){const a=along(x,u-half),b=along(x,u+half),c=along(x+2,u);el[k].setAttribute('d',`M${f(a[0]-w)} ${f(a[1])}L${f(b[0]-w*.75)} ${f(b[1])}L${f(b[0]+w*.8)} ${f(b[1]-2)}L${f(a[0]+w*1.1)} ${f(a[1]-3)}z`);el[k+'h'].setAttribute('d',`M${f(c[0]-6)} ${f(c[1]-1)}l12 -2l-2 -8l-8 1z`);return[c[0],c[1]-6]}
function render(t,o={}){
 const now=o.amb??t,cx=o.camX??K(CAM,t),left=cx-V/2,wave=(p,q=0)=>Math.sin(TAU*now/p+q);
 place(el.sk,-((now*2.4)%700),0);place(el.L1,-left*.3,0);place(el.L2,-left*.5,0);place(el.L3,-left*.8,0);place(el.L4,-left,0);place(el.L5,-left*1.3,0);
 for(const[v,ps]of LAYERS)for(const[x,e]of ps)shown(e,x+PIECE+60>left*v-20&&x-60<left*v+V+20);
 /* the yard, plant and buggy move one loop ahead once they are out of view */
 const near=(a,b)=>left+V+20>a&&left-20<b,ahead=t>12&&left>1480,ox=ahead?L:0,w=ahead?0:t;
 place(el.yard,ox,0);place(el.plant,ox,0);place(el.stream,ox,0);
 const tip=[K(TIPX,w),K(TIPY,w)];
 if(shown(el.yard,near(ox-20,ox+900))){
  const a=Math.atan2(tip[1]-PV[1],tip[0]-PV[0]),len=Math.hypot(tip[0]-PV[0],tip[1]-PV[1]),deg=a*180/Math.PI;
  place(el.hb,0,.5*wave(.5));place(el.boom,PV[0],PV[1],deg);place(el.tele,len-262,0);
  const A=rot([110,14],PV,deg),B=[452,322],m=[mix(B[0],A[0],.55),mix(B[1],A[1],.55)];el.ram.setAttribute('d',`M${B[0]} ${B[1]}L${f(m[0])} ${f(m[1])}`);el.rod.setAttribute('d',`M${f(m[0])} ${f(m[1])}L${f(A[0])} ${f(A[1])}`);
  shown(el.stage,w<8);shown(el.drop,w>=6.1)}
 if(shown(el.sling,near(ox+560,ox+960))){
  const full=w<8?K([[0,1],[.4,1],[2.8,0]],w):1,p=sackPath(full),on=w<6.1||w>=8,hk=[tip[0],tip[1]+20];
  el.sling.setAttribute('transform',`translate(${f(hk[0]+ox)} ${f(hk[1])}) rotate(${f(swing(w))})`);shown(el.hs,on);shown(el.ropes,on);
  el.hsb.setAttribute('d',p.body);el.hsf.setAttribute('d',p.fold);el.hsl.setAttribute('transform',`translate(0 20) scale(1 ${f(.45+.55*full)}) translate(0 -20)`);
  const pour=clamp((w-.4)*4)*clamp((2.9-w)*4),y=hk[1]+p.y1,wb=1.4*wave(.23);el.powder.setAttribute('opacity',f(pour));if(pour>0&&y<211)el.powder.setAttribute('d',`M${f(hk[0]-7)} ${f(y)}Q${f(hk[0]-5+wb)} ${f((y+211)/2)} ${f(hk[0]-12+wb)} 211H${f(hk[0]+12+wb)}Q${f(hk[0]+5+wb)} ${f((y+211)/2)} ${f(hk[0]+7)} ${f(y)}z`)}
 if(shown(el.plant,near(ox+620,ox+1230))){
  dust.forEach((c,i)=>{const life=1.5,p=((now+i/12*life)%life)/life,s=clamp((w-.5)*3)*clamp((3.3-w)*2);c.setAttribute('opacity',f((1-p)*.5*s));if(s>0){c.setAttribute('cx',f(868+(i%2?1:-1)*(16+p*(26+i*3))+p*14));c.setAttribute('cy',f(208-p*(26+i%4*8)));c.setAttribute('r',f(4+p*13))}});
  const open=K([[0,0],[1,0],[1.3,1],[2.9,1],[3.2,0]],w),turn=K([[0,0],[.8,0],[1.3,150],[2.8,150],[3.3,0]],w);
  el.flow.setAttribute('opacity',f(open));el.flow.setAttribute('stroke-dashoffset',f(-now*70));el.valve.setAttribute('transform',`rotate(${f(turn)} 816 306)`);el.meter.setAttribute('d',`M809 327h${f(14*K([[0,0],[1.3,0],[2.9,1,'lin'],[3.6,1],[3.8,0]],w))}v3H809z`);
  const mixing=clamp((w-3)*3)*clamp((6.8-w)*3);place(el.pb,0,.8*mixing*wave(.11));el.lamp.setAttribute('opacity',f(mixing?.55+.45*wave(.5):.45));
  const on=K([[0,0],[.4,0],[.9,1],[3.3,1],[4,0]],w),g=rot([-9,0],[816,306],mix(0,-60,turn/150));
  pose('vo',{hip:[768,317],lean:1+7*on,head:3+5*on,hf:[mix(782,g[0],on),mix(332,g[1],on)],hb:[mix(777,802,on),mix(334,322,on)],ff:[781,GY],fb:[755,GY-2]})}
 const st=clamp((w-4.6)*5)*clamp((6.6-w)*5);if(shown(el.stream,st>0&&near(ox+1100,ox+1260))){const q=2*wave(.21);el.stream.setAttribute('opacity',f(st));el.stream.setAttribute('d',`M1173 298H1187Q${f(1186+q)} 306 ${f(1190+q)} 314H${f(1170+q)}Q${f(1174+q)} 306 1173 298z`)}
 /* buggy: loads under the spout, drives over, tips at the leading edge */
 const bx=K(BX,w),fill=K(FILL,w),tilt=TM.tilt(w),h=.03,acc=(K(BX,w+h)-2*bx+K(BX,Math.max(0,w-h)))/(h*h),pitch=clamp(-acc*.008,-1.8,1.8);
 if(shown(el.bug,near(bx+ox+1060,bx+ox+1310))){
  el.bug.setAttribute('transform',`translate(${f(bx+ox)} 0) rotate(${f(pitch)} 1170 398)`);el.tub.setAttribute('transform',`rotate(${f(tilt)} 1222 348)`);place(el.tfill,0,18*(1-fill));
  el.tread.setAttribute('stroke-dashoffset',f(-bx));for(const k of['w0','w1'])el[k].setAttribute('transform',`rotate(${f(bx/16.5*57.3)})`);
  const r=clamp(tilt/64);pose('op',{hip:[1090-3*r,295+.8*wave(2.6)],lean:4+5*r-pitch,head:2,hf:[1128,302],hb:[1125,304],ff:[1098,376],fb:[1080,375]})}
 const sox=left>X1+120?L:0;
 if(shown(el.slb,near(X0+sox-20,X1+sox+120))){
  const see=(a,b)=>near(a+sox,b+sox);place(el.slb,sox,0);
  [[1330,1800],[1690,2030],[1950,2280],[2190,2530],[2460,2780]].forEach((z,i)=>shown(el['q'+i],see(...z)));zt.forEach((z,i)=>shown(z.g,see(Z[i][0]-60,Z[i][1]+100)));
  if(see(1380,1780))lead(t,1712+10*wave(6));
  if(shown(FIG.rk.el.root,see(1420,1680)))raker(t,now);
  const m=see(1540,1800);for(const e of[FIG.m1.el.root,FIG.m2.el.root,el.edge])shown(e,m);
  const s=wave(6),sx=1712+10*s;el.rough.setAttribute('d',quad(1702,1790));
  if(m){const saw=.02*wave(.9),A=along(sx,saw-.08),B=along(sx,saw+1.07);
   el.edge.setAttribute('d',`M${f(A[0]-4)} ${f(A[1])}L${f(B[0]-3)} ${f(B[1])}L${f(B[0]+3)} ${f(B[1]-5)}L${f(A[0]+4)} ${f(A[1]-7)}z`);
   pose('m1',{hip:[1664+6*s+1.4*wave(.9),332+1.2*s],lean:56+1.6*wave(.9),head:-16,hf:[A[0]+1,A[1]-9],hb:[A[0]+9,A[1]-15],ff:[1677,GY],fb:[1640,GY-2]});
   const k=.8,o2=[B[0]-36-10*s,SB-1],T=(x,y)=>[(x-o2[0])/k,(y-o2[1])/k];FIG.m2.el.root.setAttribute('transform',`translate(${f(o2[0])} ${o2[1]}) scale(${k})`);
   pose('m2',{hip:[2+.6*wave(.9),-55],lean:66+1.2*wave(.9),head:-14,hf:T(B[0],B[1]-6),hb:T(B[0]-8,B[1]-9),ff:[10,0],fb:[-24,-1]})}
  for(const[k,a,b]of[['b1',1700,2000],['b2',1980,2230],['b3',2300,2520],['b4',2480,2760]]){const on=see(a,b);shown(el[k],on);shown(el[k+'h'],on)}
  if(shown(FIG.bf.el.root,see(1700,2000))){const b=wave(4.6),x=1916+16*b,a=along(x,.12),c=along(x,.8);reach('bf',1796,b,blade('b1',x,.46,.34,7));el.track.setAttribute('d',`M${f(a[0]-90)} ${f(a[1])}L${f(c[0]-90)} ${f(c[1])}L${f(c[0]-4)} ${f(c[1])}L${f(a[0]-4)} ${f(a[1])}z`)}
  if(shown(FIG.f2.el.root,see(1980,2230)))reach('f2',2176,wave(5,1),blade('b2',2050-16*wave(5,1),.5,.34,7));
  if(shown(FIG.ed.el.root,see(2200,2380))){const e=wave(1.7),x=2312+13*e;place(el.etool,x,369,0);pose('ed',{hip:[2256+5*e,361],lean:43+4*e,head:-8,hf:[x-2,358],hb:[x+7,358],ff:[2280,GY],fb:[2212,GY-1]})}
  if(shown(FIG.fr.el.root,see(2300,2520)))reach('fr',2472,wave(4.3,2),blade('b3',2350-16*wave(4.3,2),.64,.27,5));
  if(shown(FIG.br.el.root,see(2480,2760))){const b=wave(3.2);reach('br',2546,b,blade('b4',2644+16*b,.5,.3,6))}
  if(see(2700,3060)){const v=wave(3),v2=wave(2.3,1),c=[2800+2*v,337+2*v2];
   el.blk1.setAttribute('d',`M${f(c[0])} ${f(c[1])}Q2822 ${f(352+2*v)} 2838 ${SF-2}V${SF+17}Q2900 ${f(SF+20+v)} ${X1+4} ${SF+17}V${SF-3}L${X1+SD+5} ${SB-4}Q2930 ${f(SB-8-v2)} 2866 ${SB-3}Q2836 ${f(SB+2+2*v)} ${f(c[0])} ${f(c[1])}z`);
   el.blk2.setAttribute('d',`M2838 ${SF-2}H${X1+4}M2880 ${SF+17}V${SF-2}L2920 ${SB-5}M2930 ${SF+18}V${SF-2}L2970 ${SB-5}M2860 ${f(SF-34)}H${X1+24}M${f(c[0]+4)} ${f(c[1]+1)}Q2834 ${f(336+v)} 2862 ${SB+4}`)}
  if(shown(FIG.cu.el.root,see(2690,2880))){const v=wave(3),v2=wave(2.3,1);pose('cu',{hip:[2750+2*v,323],lean:27+1.5*v,head:-6,hf:[2799+2*v,336+2*v2],hb:[2806+2*v,330+2*v2],ff:[2766,GY],fb:[2732,GY-2]})}}
 sheen.setAttribute('gradientTransform',`translate(${f((sox-left)*.35+9*wave(7))} 0)`);bleed.setAttribute('gradientTransform',`translate(${f(14*wave(6)+(left-sox)*.12)} 0)`);
 /* light, dust and wet concrete on top (scene-fx/fx.js), if it has loaded */
 window.__obFx?.site?.({t,now,left,top:TOP,hv:HV,sun:[150,176,1],w,ox,bx,tip,at:x=>K(BX,x),still:!!o.still});
 /* the current step: tag, edge line, caption, card and clock */
 let bi=0;BEATS.forEach((b,i)=>{if(t>=b[0])bi=i});const zi=BEATS[bi][3];
 if(o.still||bi!==lastCap){zt.forEach((z,i)=>{const on=i===zi&&!o.still;z.g.setAttribute('opacity',on||o.still?1:.72);z.a.setAttribute('opacity',on?1:0);z.x.setAttribute('fill',on?'#123B32':'#F7F7F2');z.u.setAttribute('opacity',on?1:0)});if(cap&&!o.still)cap.textContent=BEATS[bi][1];lastCap=o.still?-1:bi}
 const sn=BEATS[bi][2];if(sn!==lastSt){stBtns.forEach((b,i)=>b.classList.toggle('on',i===sn));lastSt=sn}
 if(clk.box){clk.box.style.opacity=o.still?0:f(K([[0,0],[1.1,0],[1.4,1,'lin'],[21.9,1],[22.4,0,'lin']],t));
  if(t<9.6){clk.time.textContent='Water in';clk.lbl.textContent='the clock starts';clk.ring.setAttribute('stroke-dashoffset',f(113.1*.75));clk.ring.setAttribute('transform',`rotate(${f(-90+t*240)} 22 22)`)}
  else{const m=Math.round(K(MINS,t));clk.time.textContent=Math.floor(m/60)+':'+String(m%60).padStart(2,'0');clk.lbl.textContent='since placement';clk.ring.setAttribute('transform','rotate(-90 22 22)');clk.ring.setAttribute('stroke-dashoffset',f(113.1*(1-m/MINS[MINS.length-1][1])))}}}

/* ---------- size, loop, pause, reduced motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),pb=document.getElementById('scenePause');
let clock=0,last=0,raf=0,seen=false,held=false;
function size(){const a=box.clientWidth,b=box.clientHeight;if(!a||!b)return;V=HV*a/b;svg.setAttribute('viewBox',`0 ${TOP} ${f(V)} ${HV}`);el.shade.setAttribute('width',f(V))}
/* still picture: the slab, with as many finishing stages as fit */
function still(){render(1.6,{amb:0,camX:V>900?2100:1900,still:true});if(cap)cap.textContent='Still image: the slab is the timeline. Each section is older than the one before it.'}
const frame=()=>reduceMotion?still():render(clock%LOOP,{amb:clock});
function tick(n){clock+=Math.min(.1,(n-last)/1000);last=n;frame();raf=requestAnimationFrame(tick)}
function run(){cancelAnimationFrame(raf);raf=0;reduceMotion=reduce.matches;lastCap=-1;
 if(seen&&!held&&!document.hidden&&!reduceMotion){last=performance.now();raf=requestAnimationFrame(tick)}else frame();
 stBtns.forEach(b=>b.disabled=reduceMotion);if(!pb)return;pb.hidden=reduceMotion;const s=held?'Play animation':'Pause animation';pb.querySelector('span').textContent=s;pb.setAttribute('aria-label',s);pb.querySelector('svg').innerHTML=`<path d="${held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z'}" fill="currentColor"/>`}
function toggle(){held=!held;run()}
function seek(t){clock=t;lastCap=-1;if(!raf)frame()}
pb&&pb.addEventListener('click',toggle);
/* the cards under the scene jump to their step */
const ST_T=[0,3,1.2,6.9];stBtns.forEach(b=>b.addEventListener('click',()=>{if(!reduceMotion)seek(ST_T[+b.dataset.st])}));
reduce.addEventListener('change',run);document.addEventListener('visibilitychange',run);
new ResizeObserver(()=>{size();if(!raf)frame()}).observe(box);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()}).observe(box);
size();run();
window.__obScene={toggle,seek,LOOP,get t(){return clock}};
})();
