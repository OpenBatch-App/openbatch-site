/* Speaking page: one picture for each of the eight talks, drawn as SVG, 640 x 360.
   The same picture is used on the topic card, on the screen in the auditorium and in the "Talks that fit" list.
   Figures, trees and colours come from home-scene/scene.js. Illustration only: no quantities or results are shown.
   A group with data-atropos-offset is a depth layer: Atropos slides it when the card tilts. Classes a-* move (src/css/site.css). */
(()=>{
const K=window.__obKit;if(!K)return;
const{PAL,G,FIG,figure,pose,place}=K,f=n=>Math.round(n*10)/10,TAU=2*Math.PI;
let seed=57;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const L=(depth,s)=>`<g data-atropos-offset="${depth}">${s}</g>`;
const bg=fill=>`<path d="M-60 -60H700V420H-60z" fill="${fill}"/>`;
const ramp=(id,...c)=>`<linearGradient id="tk-${id}" x1="0" y1="0" x2="0" y2="1">${c.map((k,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const glow=(id,c,o=.9)=>`<radialGradient id="tk-${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const across=(id,...c)=>`<linearGradient id="tk-${id}" x1="0" y1="0" x2="1" y2="0">${c.map((k,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const rock=(x,y,r,c)=>{const n=8,o=rr(0,1),p=Array.from({length:n},(_,i)=>{const a=(i+o)/n*TAU,q=r*rr(.8,1.08);return[x+Math.cos(a)*q,y+Math.sin(a)*q]});
 return`<path d="M${p.map(q=>f(q[0])+' '+f(q[1])).join('L')}z" fill="${c[1]}"/><path d="M${p.slice(3,7).map(q=>f(q[0])+' '+f(q[1])).join('L')}L${f(x-r*.1)} ${f(y-r*.05)}z" fill="${c[0]}"/>`};
const heap=(x,y,w,h,n,r,c)=>{const o=[];for(let i=0;i<n;i++){const u=rr(-1,1),v=rnd()*(1-Math.abs(u));o.push([x+u*w,y-v*h])}return o.sort((a,b)=>a[1]-b[1]).map(q=>rock(q[0],q[1],r*rr(.7,1.15),c)).join('')};

const defs=[
 ramp('b1','#0D3B3F','#1D6A66'),ramp('b2','#4A1D12','#A8481E'),ramp('b3','#2D5F78','#8FB9B4','#F6D9A2'),ramp('b4','#08293F','#1C6A8C'),
 ramp('b5w','#5F8FAE','#DCE9EC'),ramp('b5s','#F2A541','#FBE0A0'),ramp('b6','#5A2A14','#B9622B'),ramp('b8','#0B2B33','#1F6A62','#C9DC8B'),ramp('dusk','#3E7C86','#A9C7B6','#F7D79B'),
 glow('gl','#CFF39A',.75),glow('gw','#FFF3CC',.95),glow('gf','#FFB03A',.95),glow('gb','#A9E2F5',.6),
 across('cyl','#EEF1EA','#B4BCB5','#747E79'),across('stl','#F2F6F5','#A9B5B2','#5E6B67'),across('kiln','#7E8B88','#54615E'),ramp('road','#D5DAD2','#8F9893'),ramp('drop','#D9F4FC','#4FB4DA','#1E7DA6'),ramp('land','#6D9A6B','#2E5A45')].join('');

/* 01: a cylinder in the press, and a beam bending beside it */
const a1=()=>bg('url(#tk-b1)')+L(-3,`<circle cx="210" cy="170" r="240" fill="url(#tk-gl)" opacity=".45"/>${times(9,i=>`<path d="M${-40+i*90} -40V400" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>`)}`)
+L(0,`<path d="M-60 318H700V420H-60z" fill="#0A2C2E"/><path d="M-60 318H700" stroke="#3C8C84" stroke-width="3"/>`)
+L(2,`<ellipse cx="206" cy="322" rx="150" ry="14" fill="#04191A" opacity=".55"/><path d="M86 296H326V322H86z" fill="${G('paint')}"/><path d="M104 40H124V300H104zM288 40H308V300H288z" fill="url(#tk-stl)"/><path d="M80 18H332V62H80z" fill="${G('paint')}"/><path d="M80 18H332" stroke="#9CD0C2" stroke-width="3"/><path d="M188 62H224V92H188z" fill="url(#tk-stl)"/>`)
+L(4,`<g class="a-press"><path d="M146 90H266V108H146z" fill="url(#tk-stl)"/></g><path d="M146 278H266V296H146z" fill="url(#tk-stl)"/><path d="M160 110V270Q206 286 252 270V110z" fill="url(#tk-cyl)"/><ellipse cx="206" cy="110" rx="46" ry="9" fill="#F4F6F0"/>${times(26,()=>`<circle cx="${f(rr(168,244))}" cy="${f(rr(128,268))}" r="${f(rr(1.2,3.4))}" fill="#5E6661" opacity="${f(rr(.2,.5))}"/>`)}
<path class="a-crack" pathLength="1" d="M214 118L200 146L218 170L196 202L212 230L202 270M218 170L240 192M196 202L172 222" fill="none" stroke="#26312E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`)
+L(5,`<path d="M400 296L416 262H432L448 296zM556 296L572 262H588L604 296z" fill="url(#tk-stl)"/><path d="M388 296H616V318H388z" fill="${G('paint')}"/><g class="a-bend"><path d="M392 220Q502 246 612 220V256Q502 284 392 256z" fill="url(#tk-cyl)"/><path d="M392 220Q502 246 612 220" fill="none" stroke="#fff" stroke-width="3"/><path d="M502 270L497 254L506 246" fill="none" stroke="#26312E" stroke-width="3.4" stroke-linecap="round"/></g><path class="a-press" d="M490 130H514V194H532L502 226L472 194H490z" fill="#BDEB73"/>`)
+L(7,`<circle cx="566" cy="84" r="50" fill="#F7F7F2"/><circle cx="566" cy="84" r="50" fill="none" stroke="#0A2C2E" stroke-width="7"/>${times(9,i=>{const a=(-215+i*31)*Math.PI/180;return`<path d="M${f(566+34*Math.cos(a))} ${f(84+34*Math.sin(a))}L${f(566+41*Math.cos(a))} ${f(84+41*Math.sin(a))}" stroke="#182523" stroke-width="3"/>`})}<path class="a-dial" d="M563 88L540 62L569 81z" fill="#C2543B" style="transform-origin:566px 84px"/><circle cx="566" cy="84" r="6" fill="#182523"/>`);

/* 02: the kiln's clinker heap beside a larger heap of slag */
const a2=()=>bg('url(#tk-b2)')+L(-3,`<circle class="a-glow" cx="250" cy="170" r="230" fill="url(#tk-gf)" opacity=".7"/>`)
+L(-1,`<path d="M-60 250Q60 214 180 240T420 226T700 236V420H-60z" fill="#3A160E" opacity=".75"/>`)
+L(1,`<path d="M40 120H66V300H40zM170 160H196V300H170z" fill="#2B1510"/><g transform="rotate(12 130 110)"><path d="M-80 66H262V134H-80z" fill="url(#tk-kiln)"/><path d="M-80 68H262V82H-80z" fill="#C4CECB" opacity=".7"/>${times(4,i=>`<path d="M${-30+i*78} 58H${-12+i*78}V142H${-30+i*78}z" fill="#33403C"/>`)}<g class="a-roll">${times(6,i=>`<path d="M${-70+i*54} 96h20" stroke="#EAF0EE" stroke-width="4" stroke-linecap="round" opacity=".45"/>`)}</g><path d="M258 60H280V140H258z" fill="#241310"/><ellipse class="a-glow" cx="280" cy="100" rx="17" ry="38" fill="#FFD27A"/><ellipse cx="281" cy="104" rx="10" ry="24" fill="#FFF6D8"/></g>`)
+L(2,`<path d="M-60 316H700V420H-60z" fill="#2A100A"/>`)
+L(4,`${times(5,i=>`<g class="a-fall" style="animation-delay:${i*.28}s">${rock(284+i%2*10,186,8,['#FFC46B','#D9742A'])}</g>`)}${heap(284,318,74,62,46,13,['#A2857A','#5B4139'])}`)
+L(6,`${heap(484,322,128,150,150,13,['#F2F4E6','#B9CBA6'])}<path d="M470 176L484 146L498 176z" fill="#BDEB73" opacity="0"/>`)
+L(8,`<g class="a-sway" style="transform-origin:484px 180px"><path d="M484 182V132" stroke="#BDEB73" stroke-width="6" stroke-linecap="round"/><path d="M484 146C452 146 440 126 440 104C470 104 484 122 484 146zM484 134C484 108 502 94 530 94C530 120 512 134 484 134z" fill="#BDEB73"/><path d="M484 146Q466 128 450 114M484 134Q504 116 520 104" stroke="#6E9E3C" stroke-width="3" fill="none"/></g>`);

/* 03: one test panel becomes a finished road */
const a3=()=>bg('url(#tk-b3)')+L(-4,`<circle cx="452" cy="150" r="150" fill="url(#tk-gw)"/><circle cx="452" cy="150" r="32" fill="#FFF6D8"/><g class="a-drift">${K.cloud(150,70,1.2)}${K.cloud(560,54,.8)}</g>`)
+L(-2,`<g transform="translate(20 -76) scale(1.05)">${K.peaks}</g>`)
+L(0,`<path d="M-60 214Q120 176 300 204T700 190V420H-60z" fill="#7FA081"/><path d="M412 196V166h16v30M434 196v-48h22v48M462 196v-36h16v36M484 196v-22h22v22" fill="#46695F"/>`)
+L(1,`<path d="M-60 244Q140 210 340 226T700 218V420H-60z" fill="url(#tk-land)"/>${times(9,i=>`<g transform="translate(${[20,62,104,150,540,580,618,652,236][i]} ${[262,254,266,248,250,262,250,268,238][i]})">${K.firArt([92,70,84,56,66,92,74,100,40][i],['#6F9B72','#2F5545'])}</g>`)}`)
+L(3,`<path d="M452 200C540 232 330 238 330 268C330 306 470 306 520 420H110C140 330 240 300 262 262C286 226 420 224 440 200z" fill="url(#tk-road)"/><path d="M452 200C540 232 330 238 330 268C330 306 470 306 520 420" fill="none" stroke="#F4F6F0" stroke-width="4"/><path class="a-flow" d="M446 201C486 230 298 236 296 268C296 306 330 320 330 420" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="16 14"/>`)
+L(6,`<path d="M138 330L292 330L300 400H96z" fill="#EDF0E8" stroke="#BDEB73" stroke-width="6" stroke-linejoin="round"/>${times(12,i=>`<path d="M${150+i*12} 334l${f((i-6)*2)} 60" stroke="#9BA39E" stroke-width="1.6"/>`)}`)
+L(9,`<path d="M130 344V204" stroke="#182523" stroke-width="7" stroke-linecap="round"/><g class="a-sway" style="transform-origin:130px 230px"><path d="M130 208Q168 194 196 212T250 208V258Q222 270 196 258T130 258z" fill="#BDEB73"/><path d="M166 234l12 12l24 -26" fill="none" stroke="#123B32" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`);

/* 04: a drop of water lands and the clock starts */
const a4=()=>bg('url(#tk-b4)')+L(-3,`<circle cx="330" cy="190" r="270" fill="url(#tk-gb)" opacity=".6"/>`)
+L(-1,times(4,i=>`<ellipse class="a-ring" style="animation-delay:${i*.35}s;transform-origin:330px 300px" cx="330" cy="300" rx="${150+i*74}" ry="${24+i*13}" fill="none" stroke="#A9E2F5" stroke-width="3" opacity="${.6-i*.13}"/>`))
+L(3,`<ellipse cx="330" cy="318" rx="150" ry="18" fill="#041A29" opacity=".6"/><circle cx="330" cy="206" r="116" fill="#0C3A54"/><circle cx="330" cy="206" r="106" fill="#F7F7F2"/><path class="a-pie" d="M330 206V108A98 98 0 0 1 428 206z" fill="#BDEB73"/>${times(12,i=>{const a=i/12*TAU,b=i%3?88:82;return`<path d="M${f(330+Math.sin(a)*b)} ${f(206-Math.cos(a)*b)}L${f(330+Math.sin(a)*96)} ${f(206-Math.cos(a)*96)}" stroke="#182523" stroke-width="${i%3?4:7}" stroke-linecap="round"/>`})}<path d="M330 206L372 228" stroke="#182523" stroke-width="10" stroke-linecap="round"/><path class="a-tick" style="transform-origin:330px 206px" d="M330 206V126" stroke="#123B32" stroke-width="7" stroke-linecap="round"/><circle cx="330" cy="206" r="10" fill="#123B32"/>`)
+L(7,`<path class="a-drop" d="M330 -20C352 16 366 32 366 54A36 36 0 0 1 294 54C294 32 308 16 330 -20z" fill="url(#tk-drop)" stroke="#E9F9FE" stroke-width="3"/><path class="a-drop" d="M310 52A20 20 0 0 0 324 72" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${[[214,96,13],[176,150,8],[454,88,11],[498,142,7],[236,54,6],[430,40,7]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#tk-drop)"/>`).join('')}`)
+L(9,`<g transform="translate(24 392) scale(1.05)">${K.sack(14,-36)}</g>`);

/* 05: one calendar page, half winter and half summer */
const flake=(x,y,s,d)=>`<g class="a-snow" style="animation-delay:${d}s"><path d="M${x-s} ${y}h${2*s}M${x-s/2} ${f(y-s*.87)}l${s} ${f(s*1.74)}M${x+s/2} ${f(y-s*.87)}l${-s} ${f(s*1.74)}" stroke="#fff" stroke-width="${f(s/3.6)}" stroke-linecap="round"/></g>`;
const a5=()=>bg('url(#tk-b5w)')+`<path d="M356 -60H700V420H284z" fill="url(#tk-b5s)"/>`
+L(-3,`<g class="a-spin" style="transform-origin:548px 84px">${times(12,i=>`<path d="M541 20L548 -4L555 20z" fill="#FFF6D8" transform="rotate(${i*30} 548 84)"/>`)}</g><circle cx="548" cy="84" r="46" fill="#FFF6D8"/>`)
+L(-1,`<path d="M-60 268Q80 224 200 256T330 262L306 420H-60z" fill="#F4F8F7"/><path d="M316 262Q440 226 560 252T700 244V420H290z" fill="#8FA653"/>${times(5,i=>{const x=[24,70,118,52,150][i],h=[120,156,108,90,76][i];return`<g transform="translate(${x} ${[288,282,292,306,284][i]})">${K.firArt(h,['#EEF5F4','#4F7F7B'])}</g>`})}${times(4,i=>`<g transform="translate(${[520,566,612,650][i]} ${[284,276,290,280][i]})">${K.firArt([86,120,96,130][i],['#6F9B52','#35593B'])}</g>`)}`)
+L(3,[[36,60,12],[92,110,9],[150,46,14],[206,120,8],[60,178,8],[188,190,10],[120,220,7],[230,30,9]].map((q,i)=>flake(...q,i*.2)).join(''))
+L(5,`<path d="M220 84h208v240h-208z" fill="#182523" opacity=".25" transform="translate(12 14)"/><rect x="216" y="74" width="208" height="246" rx="14" fill="#FFFEF8"/><path d="M216 88a14 14 0 0 1 14 -14H410a14 14 0 0 1 14 14V122H216z" fill="#C2543B"/>${[258,320,382].map(x=>`<path d="M${x} 58V92" stroke="#182523" stroke-width="10" stroke-linecap="round"/>`).join('')}${times(20,i=>`<rect x="${234+i%5*36}" y="${138+Math.floor(i/5)*42}" width="28" height="32" rx="5" fill="${i%5<2?'#DCE9EC':i%5>2?'#FBE7BE':'#E8E7DF'}"/>`)}`)
+L(9,`<path d="M320 118a19 19 0 0 1 19 19V246a34 34 0 1 1 -38 0V137a19 19 0 0 1 19 -19z" fill="#fff" stroke="#182523" stroke-width="7"/><circle cx="320" cy="273" r="22" fill="#C2543B"/><path class="a-merc" d="M313 262V164h14V262z" fill="#C2543B" style="transform-origin:320px 268px"/>${times(5,i=>`<path d="M344 ${150+i*20}h12" stroke="#182523" stroke-width="4" stroke-linecap="round"/>`)}`);

/* 06: a cement mason at the microphone */
const own=s=>s.replaceAll('hs-','tk-');
let made=0;
const mason=(o,d=1)=>{const id='talk'+(++made);return[id,figure(id,d,o)]};
const a6=()=>{const[id,s]=mason({skin:'s4',hat:1,sleeve:'shirt',pants:'denim',beard:1,belt:1,hair:'#17110E'});
 return[bg('url(#tk-b6)')+L(-3,`<path d="M250 -60L60 420H520L330 -60z" fill="#FFE2A8" opacity=".28"/><circle cx="286" cy="150" r="200" fill="url(#tk-gw)" opacity=".5"/>`)
+L(0,`<path d="M-60 326H700V420H-60z" fill="#3B1A0C"/><ellipse cx="290" cy="330" rx="190" ry="17" fill="#FFE2A8" opacity=".3"/>`)
+L(4,`<g transform="translate(-26 -560) scale(2.72)">${s}</g>`)
+L(6,`<path d="M404 420V152" stroke="#1C2321" stroke-width="9"/><g transform="translate(12 -40)"><path d="M392 194L366 166" stroke="#1C2321" stroke-width="8" stroke-linecap="round"/><g transform="rotate(-45 360 160)"><rect x="342" y="118" width="36" height="58" rx="18" fill="#26302D"/><path d="M342 136h36M342 148h36M342 160h36" stroke="#7E8B88" stroke-width="3"/><path d="M340 164h40v10h-40z" fill="#BDEB73"/></g></g>`)
+L(8,times(4,i=>`<path class="a-wave" style="animation-delay:${i*.16}s" d="M${436+i*38} ${128-i*20}Q${470+i*44} 160 ${436+i*38} ${192+i*20}" fill="none" stroke="#BDEB73" stroke-width="${12-i}" stroke-linecap="round" opacity="${1-i*.2}"/>`)),
 e=>pose(id,{hip:[112,300],lean:3,head:0,hf:[150,268],hb:[128,312],ff:[122,398],fb:[98,396]}),id]};

/* 07: finishing the slab at Point Edwards */
const a7=()=>{const[id,s]=mason({skin:'s3',hat:1,sleeve:'shirt',pants:'khaki',glove:'glove',boots:'rubber'}),[i2,s2]=mason({skin:'s5',hat:1,sleeve:'navy',pants:'denim',hair:'#7A4A2A',cut:'long'},-1);
 return[bg('url(#tk-dusk)')+L(-4,`<circle cx="150" cy="140" r="210" fill="url(#tk-gw)"/><circle cx="150" cy="140" r="26" fill="#FFF9E2"/><g class="a-drift">${K.cloud(430,58,1.1)}</g>`)
+L(-2,`<g transform="translate(-10 -46) scale(1.12)">${K.peaks}</g>`)
+L(0,`<g transform="translate(0 -44)">${K.hills}</g><path d="M-60 236H700V420H-60z" fill="url(#tk-gnd)"/>${times(11,i=>`<g transform="translate(${-10+i*66+i%3*12} ${246+i%2*5})">${K.firArt([96,140,78,120,64,92,132,74,116,146,100][i],['#5F8A6B','#2F5545'])}</g>`)}`)
+L(3,`<path d="M-60 344L20 262H700V344z" fill="url(#tk-road)"/><path d="M-60 344H700V360H-60z" fill="url(#tk-form)"/><path d="M-60 344H700" stroke="#F0CD9A" stroke-width="3"/>${times(8,i=>`<path d="M${30+i*92} 344l58 -82" stroke="#7C8580" stroke-width="2.4"/>`)}${times(34,()=>`<path d="M${f(rr(0,330))} ${f(rr(274,338))}h${f(rr(20,60))}" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>`)}<path d="M-60 360H700V420H-60z" fill="#6E6652"/>`)
+L(6,`<g transform="translate(330 -292) scale(1.54)">${s2}</g>`),
 (v=0)=>float(i2,v),i2,1]};
/* The grip: both hands on the pole, a forearm apart, the near one by the ribs and the far one down the pole, as in the Point Edwards photographs.
   v is the stroke: 0 with the blade pushed out, 1 with it drawn in. The pole keeps its length and passes in front of the body, and the hands are
   worked out from it, so they never leave it. It is drawn in the figure's tool layer, over the vest, and both hands close over it */
const POLE=150,GRIP=33,END=9;
function float(id,v){const{tool,hbe,hfe}=FIG[id].el,b=[-60+20*v,387],y=309-4*v,h=[b[0]+Math.sqrt(POLE*POLE-(b[1]-y)**2),y],on=q=>[b[0]+(h[0]-b[0])*q/POLE,b[1]+(h[1]-b[1])*q/POLE],e=on(POLE+END);
 if(!tool.firstChild){tool.innerHTML=`<path fill="url(#tk-stl)"/><path stroke="#5E6B67" stroke-width="5.2" stroke-linecap="round"/><path stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/>`;hbe.innerHTML=hfe.innerHTML;tool.after(hbe)}
 const[blade,...pole]=tool.children;blade.setAttribute('d',`M${f(b[0]-27)} 396L${f(b[0]+9.4)} 378L${f(b[0]+25)} 380.5L${f(b[0]-11.4)} 400z`);
 pole.forEach(k=>k.setAttribute('d',`M${f(b[0])} ${b[1]}L${f(e[0])} ${f(e[1])}`));
 pose(id,{hip:[91+7*v,322],lean:9*v-16,head:-1-2*v,hf:h,hb:on(POLE-GRIP),ff:[78,402],fb:[111,400]})}

/* 08: a road into a lime sunrise */
const a8=()=>bg('url(#tk-b8)')+L(-4,times(40,()=>`<circle cx="${f(rr(-30,670))}" cy="${f(rr(-30,110))}" r="${f(rr(.8,2.2))}" fill="#fff" opacity="${f(rr(.3,.9))}"/>`)+`<g class="a-glow"><circle cx="320" cy="218" r="230" fill="url(#tk-gl)"/></g>${times(4,i=>`<circle class="a-ring" style="animation-delay:${i*.3}s;transform-origin:320px 218px" cx="320" cy="218" r="${112+i*34}" fill="none" stroke="#DDF7A6" stroke-width="3" opacity="${.5-i*.11}"/>`)}<circle cx="320" cy="218" r="86" fill="#DDF7A6"/>`)
+L(-1,`<g fill="#17483F"><path d="M20 236V150h40v86zM66 236V110h34v126zM106 236v-62h44v62zM156 236v-100l24 -14v114zM470 236v-92h36v92zM512 236V104l30 14v118zM548 236v-74h42v74zM596 236v-100h30v100z"/></g><g fill="#DDF7A6" opacity=".75">${times(34,()=>{const x=[28,42,72,86,114,130,478,492,520,556,574,602][Math.floor(rnd()*12)];return`<path d="M${x} ${Math.round(rr(17,23))*10}h7v5h-7z"/>`})}</g>`)
+L(1,`<path d="M-60 236H700V420H-60z" fill="#123B32"/>${times(12,i=>`<g transform="translate(${[-6,40,84,128,170,206,436,474,516,560,604,646][i]} ${[262,252,258,248,244,242,242,246,250,256,252,264][i]})">${K.firArt([84,60,72,50,38,28,28,40,52,66,58,88][i],['#5E9A72','#1C5444'])}</g>`)}`)
+L(4,`<path d="M300 236H340L560 420H80z" fill="url(#tk-road)"/><path d="M300 236L80 420M340 236L560 420" stroke="#F4F6F0" stroke-width="5"/>${times(6,i=>{const p=i/6,q=p*p,y=242+q*170;return`<path d="M${f(320-20-q*200)} ${f(y)}H${f(320+20+q*200)}" stroke="#6C746F" stroke-width="${f(1.4+q*4)}" opacity=".6"/>`})}<path class="a-flow" d="M320 240V420" stroke="#BDEB73" stroke-width="9" stroke-dasharray="22 18"/>`);

const DRAW=[a1,a2,a3,a4,a5,a6,a7,a8];
/* art(n): a new <svg> for talk n (1 to 8). One whose figure moves has tkMove(v), which scene.js calls while the picture plays */
window.__obTalkArt={own,defs,rig,art(n){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 640 360');svg.setAttribute('preserveAspectRatio','xMidYMid slice');svg.setAttribute('class','tk-svg');svg.setAttribute('aria-hidden','true');
 seed=57+n*1013;const r=DRAW[n-1](),[s,go,id,moves]=Array.isArray(r)?r:[r];svg.innerHTML=own(s);
 if(id){rig(id,svg);go();if(moves)svg.tkMove=go}
 return svg}};
function rig(id,at){const $=k=>at.querySelector('#tk-'+id+k);
 FIG[id].el={root:$(''),sh:$('sh'),t:$('t'),hd:$('hd'),tool:$('tool'),ab:$('ab'),af:$('af'),lb:$('lb'),lf:$('lf'),hbe:$('hb'),hfe:$('hf'),fbe:$('fb'),ffe:$('ff')}}
})();
