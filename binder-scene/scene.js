/* OpenBinder page, top: a 27.8 s loop of what holds concrete together. Four powders go into one sack, the powder meets water and a
   magnifying glass shows it knitting, two masons place and finish a slab with it, and a ring binder opens to what is known and what isn't.
   The camera travels from one scene to the next and back round to the start without a cut. The buttons name each scene and jump to it.
   Figures, colours, hills and trees come from home-scene/scene.js, so it matches the other scenes. Built like scm-scene/scene.js.
   Illustration only: the blend isn't a real recipe, and no amounts, strengths, times or other results are shown.
   Reduced motion shows one still picture for each button. */
(()=>{
const K=window.__obKit,root=document.getElementById('binderScene');if(!K||!root)return;
const {PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.as-view'),svg=view.querySelector('svg'),tabs=[...root.querySelectorAll('.as-tabs button')],btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=398,W=448,H=280,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)};
let seed=137;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* four scenes, STEP apart. Hills and distant trees move at fractions of the camera's speed that line up again after one lap. */
const N=4,STEP=640,LEN=N*STEP,MOVE=1.4,START=[0,8.6,15,21.4],LOOP=27.8,STILL=[7.05,13.5,17.7,26.2],CX=[0,1,2,3].map(i=>230+i*STEP),HILL=K.hillP/LEN,MID=K.midP/LEN;
const INK='#123B32',LIME='#BDEB73';
/* the four powders, bottom of the sack first */
const POWDER=[['Clinker','#7E898D','#5F6B70'],['Slag','#B9CEC4','#93AFA4'],['Heated clay','#D28A62','#A9623F'],['Limestone','#EFE6CF','#CFC3A2']];

/* ---------- props ---------- */
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const words=(x,y,s,t,c='#fff',a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`;
const mug=(x,y,c)=>`<path d="M${x} ${y-10}h9v9q-4.5 2 -9 0z" fill="${c}"/><path d="M${x+9} ${y-8}q5 0 4 4t-4 2" fill="none" stroke="${c}" stroke-width="1.8"/><ellipse cx="${x+4.5}" cy="${y-10}" rx="4.5" ry="1.3" fill="#4A2F20"/>`;
/* the binder: a paper sack with a clear strip, so its layers show. It stands on its own middle and turns up in every scene */
const sack=(own,full)=>`<path d="M-21 -58Q-25 -30 -21 -3Q-20 0 -16 0H16Q20 0 21 -3Q25 -30 21 -58z" fill="url(#hs-white)"/><path d="M-13 -51H13V-7H-13z" fill="#E4E7DF"/>${POWDER.map((c,i)=>`<path ${own?`id="bn-y${i}"`:''} d="M-13 ${-18-i*11}H13V${-7-i*11}H-13z" fill="${c[1]}"/>`).join('')}<path d="M-13 -51H13V-7H-13z" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M-9 -49V-10" stroke="#fff" stroke-width="2.4" opacity=".55"/>${full?`<path d="M-21 -58L-18.5 -65H18.5L21 -58z" fill="#D8D4C2"/><path d="M-18 -61.5H18" stroke="#8D8673" stroke-width="1.3" stroke-dasharray="2.6 1.8"/>`:`<ellipse cy="-58" rx="21" ry="4.6" fill="#B9B4A2"/><path d="M-21 -58A21 4.6 0 0 0 21 -58" fill="none" stroke="#fff" stroke-width="2"/>`}`;
const bag=(x,y,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${sack(0,1)}</g>`;

/* 1. What goes in: a workroom, cut away at the sides */
const E=236,room=art=>`<path d="M${E} 402q25 -7 84 -2q4 5 -13 6q-42 3 -71 -4z" fill="url(#hs-cast)"/><path d="M${-E} 168H${E}V402H${-E}z" fill="url(#bn-warm)"/><path d="M${-E} 366H${E}V402H${-E}z" fill="url(#bn-floor)"/><path d="M${-E} 365H${E}" stroke="#8FA097" stroke-width="3"/>${art}<path d="M${-E-14} 150H${E+14}V170H${-E-14}z" fill="#22322E"/><path d="M${-E} 170H${E}V178H${-E}z" fill="#22322E" opacity=".16"/><path d="M${-E-8} 168h14v236h-14zM${E-6} 168h14v236h-14z" fill="${G('paint')}"/>`;
const pane=(x,w)=>`<path d="M${x} 196h${w}v86h${-w}z" fill="url(#hs-sky)"/><path d="M${x} 262l${w*.24} -20l${w*.2} 12l${w*.26} -22l${w*.3} 18v32h${-w}z" fill="#8FB0AC"/>${fir(x+w*.24,281,42,1)}${fir(x+w*.72,281,34,0)}<path d="M${x} 196h${w}v86h${-w}zM${x+w/2} 196v86" fill="none" stroke="#fff" stroke-width="5"/><path d="M${x-6} 283h${w+12}v6h${-w-12}z" fill="#C4CEC6"/>`;
const board=`<path d="M-213 183H-85V291H-213z" fill="#1B2825"/><path d="M-210 186H-88V288H-210z" fill="#FDFCF6"/><path d="M-210 186H-88V207H-210z" fill="${INK}"/>${words(-201,201,12,'What goes in')}${POWDER.map((c,i)=>`<g transform="translate(0 ${219+i*18.6})"><circle cx="-195" r="6.4" fill="#fff" stroke="#A9B7B0" stroke-width="1.6"/><circle id="bn-c${i}" cx="-195" r="6.4" fill="${c[1]}" stroke="${INK}" stroke-width="1.6"/>${words(-182,4.3,12,c[0],INK)}</g>`).join('')}`;
const TUB=[-121,-82,82,121],BAG=0,tub=(x,c)=>`<path d="M${x-19} 316H${x+19}L${x+16} 345Q${x} 349 ${x-16} 345z" fill="${G('paint')}"/><ellipse cx="${x}" cy="316" rx="19" ry="5" fill="#12332D"/><path d="M${x-17} 316Q${x-5} 305 ${x+3} 307T${x+17} 316Q${x} 321 ${x-17} 316z" fill="${c[1]}"/><path d="M${x-9} 312Q${x-3} 307.6 ${x+3} 308.4" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/><path d="M${x-9} 328H${x+9}V339H${x-9}z" fill="${c[1]}" stroke="#fff" stroke-width="1.6"/>`;
const bench=`<path d="M-144 404L144 398L176 405H-134z" fill="url(#hs-cast)"/><path d="M-140 354H140V402H-140z" fill="${G('paint')}"/><path d="M-146 346H146V355H-146z" fill="${G('wood')}"/><path d="M-146 346H146" stroke="#F3D6A8" stroke-width="1.8"/><path d="M-129 364h80v30h-80zM-40 364h80v30h-80zM49 364h80v30h-80z" fill="none" stroke="#12332D" stroke-opacity=".5" stroke-width="1.6"/>${TUB.map((x,i)=>tub(x,POWDER[i])).join('')}<path d="M-26 340h52v6h-52z" fill="#33473F"/><path d="M-22 336h44v4h-44z" fill="${G('steel')}"/>`;

/* 2. Add water: a drum mixer, open toward the reader, and the close-up */
const mixer=`<path d="M-104 402L8 396L48 404H-96z" fill="url(#hs-cast)"/><path d="M-92 398L-74 330M8 398L-10 330" stroke="#33473F" stroke-width="7" stroke-linecap="round"/><path d="M-100 398H-80M0 398H18" stroke="#22322E" stroke-width="6" stroke-linecap="round"/>
<path d="M-84 322Q-88 378 -42 382Q4 378 0 322z" fill="${G('paint')}"/><path d="M-86 338Q-42 350 2 338V346Q-42 358 -85.6 346z" fill="#12332D" opacity=".55"/><path d="M-72 334Q-73 362 -56 372" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/><path d="M-84 322L-76 306H-8L0 322z" fill="#2F665C"/><ellipse cx="-42" cy="322" rx="42" ry="9" fill="#245248"/>
<ellipse cx="-42" cy="306" rx="34" ry="10" fill="#0E211D"/><g clip-path="url(#bn-mouth)"><ellipse id="bn-mixt" cx="-42" rx="34" ry="10"/><path id="bn-swirl" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/></g><ellipse cx="-42" cy="306" rx="34" ry="10" fill="none" stroke="#8DBDB2" stroke-width="3.4"/>`;
/* grains in the glass: [x, y, size, which powder] and which pairs join up */
const GR=[[-30,-24,14,0],[8,-32,11,1],[36,-8,13,0],[-4,2,12,2],[-38,14,11,3],[24,26,14,1],[-14,36,13,0],[-56,-6,9,1],[52,24,9,2],[46,-38,10,3]],TIE=[[0,1],[1,2],[0,3],[3,2],[3,4],[3,5],[4,6],[5,6],[0,7],[4,7],[5,8],[2,8],[1,9],[2,9],[3,6]];
const lump=(s,c)=>{const k=7,p=times(k,i=>{const a=TAU*i/k+.3,q=s*(.86+.22*rnd());return`${i?'L':'M'}${f(q*Math.cos(a))} ${f(q*Math.sin(a))}`});return`<path d="${p}z" fill="${c[1]}"/><path d="M${f(-s*.55)} ${f(-s*.2)}L${f(-s*.1)} ${f(-s*.6)}L${f(s*.3)} ${f(-s*.45)}L${f(-s*.05)} ${f(-s*.05)}z" fill="#fff" opacity=".32"/>`};
const glass=`<g id="bn-glass"><path d="M46 46L78 80" stroke="#735230" stroke-width="13" stroke-linecap="round"/><path d="M45 45L77 79" stroke="#B0824C" stroke-width="7" stroke-linecap="round"/><circle r="66" fill="#17443A"/><g clip-path="url(#bn-lens)"><path id="bn-ties" fill="none" stroke="#DCE3DA" stroke-linecap="round" opacity=".9"/><g id="bn-spk" stroke="#F3F6F0" stroke-width="1.5" stroke-linecap="round"/>${GR.map((g,i)=>`<g id="bn-g${i}">${lump(g[2],POWDER[g[3]])}</g>`).join('')}</g><circle r="64" fill="none" stroke="#E9EFEA" stroke-width="7"/><circle r="67.6" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M-46 -30Q-34 -47 -14 -52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></g>`;

/* 3. Place it: a slab, wet and lumpy on the right until it has been spread */
const X0=-196,X1=140,SF=382,SB=336,SD=42,wood=PAL.wood[2];
const lumps=times(46,()=>{const u=rnd(),x=rr(20,X1-8)+SD*u,y=SF-3-(SF-SB-6)*u,q=rr(5,10)*(1-.35*u);return`<path d="M${f(x-q)} ${f(y+q*.3)}Q${f(x-q*.5)} ${f(y-q*.75)} ${f(x)} ${f(y-q*.45)}T${f(x+q)} ${f(y+q*.25)}Q${f(x)} ${f(y+q*.75)} ${f(x-q)} ${f(y+q*.3)}z" fill="${['#8C9590','#A3ABA6','#B9C0BA'][Math.floor(rnd()*3)]}"/>`});
const slab=`<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#AEB6B1"/><path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="url(#bn-wet)"/>${times(20,()=>{const u=rnd(),x=rr(X0+14,X1-50)+SD*u,y=SF-(SF-SB)*u;return`<path d="M${f(x)} ${f(y)}q16 -4 34 0" fill="none" stroke="${rnd()<.6?'#E9EDE8':'#828B86'}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`})}
<g clip-path="url(#bn-slabc)"><g id="bn-lumps">${lumps}</g></g><path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${wood}" stroke-width="4"/><path d="M${X0+SD} ${SB-2}H${X1+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${X1} ${SF}L${X1+SD} ${SB}v11L${X1} ${SF+13}z" fill="${wood}"/>
<path d="M${X0-3} ${SF}H${X1}V${SF+13}H${X0-3}z" fill="${G('wood')}"/><path d="M${X0-3} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/>${times(4,i=>`<path d="M${X0+26+i*88} ${SF}h7v24h-7z" fill="${G('wood')}"/>`)}`;

/* 4. Write it down: a table by the finished slab, and the binder that opens above it */
const far=`<path d="M-214 344H214L238 328H-184z" fill="#C3CAC4"/><path d="M-214 344H214V349H-214z" fill="${G('wood')}"/><path d="M-184 328H238" stroke="${wood}" stroke-width="2.4"/><path d="M-70 344L-46 328M74 344L98 328" stroke="#98A19B" stroke-width="1.8"/>`;
const table=`<path d="M-98 402L116 396L150 403H-90z" fill="url(#hs-cast)"/><path d="M-86 362h9v38h-9zM77 362h9v38h-9z" fill="${G('wood')}"/><path d="M-94 333H94L105 357H-105z" fill="#D9B27F"/><path d="M-105 357H105V364H-105z" fill="${G('wood')}"/><path d="M-105 357H105" stroke="#F3D6A8" stroke-width="1.8"/><path d="M-27 351L-22 337H22L27 351z" fill="${INK}"/><path d="M-24 349.4L-19.6 338H-.6V349.4zM24 349.4L19.6 338H.6V349.4z" fill="#fff"/>`;
const mark=(x,y,q)=>`<circle cx="${x}" cy="${y}" r="6.4" fill="${q?'#F2B84B':LIME}" stroke="${INK}" stroke-width="1.5"/>${q?words(x,y+3.9,10.5,'?',INK,'text-anchor="middle"'):`<path d="M${x-3} ${y+.3}L${x-.8} ${y+2.5}L${x+3.2} ${y-2.4}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`}`;
const leaf=(d,t,q)=>`<path d="M0 -92H${d*92}Q${d*96} -92 ${d*96} -88V-4Q${d*96} 0 ${d*92} 0H0z" fill="#FDFCF6" stroke="#C9D2CB"/>${words(d>0?52:-52,-76,10.8,t,INK,'text-anchor="middle"')}<path d="M${d>0?14:-88} -69H${d>0?90:-12}" stroke="${q?'#F2B84B':LIME}" stroke-width="3" stroke-linecap="round"/>`;
const lines=(d,q)=>times(3,i=>`<g id="bn-${q?'q':'k'}${i}">${mark(d>0?22:-80,-54+i*19,q)}<path d="M${d>0?35:-67} ${-57+i*19}h${[44,50,38][i]}M${d>0?35:-67} ${-51+i*19}h${[30,24,34][i]}" stroke="#A9B7B0" stroke-width="2.6" stroke-linecap="round"/></g>`);
const book=`<g id="bn-book"><g id="bn-cl2"><path d="M4 -100H-98Q-104 -100 -104 -94V2Q-104 8 -98 8H4z" fill="${INK}"/>${leaf(-1,'What we know',0)}${lines(-1,0)}</g><path d="M-4 -100H98Q104 -100 104 -94V2Q104 8 98 8H-4z" fill="${INK}"/>${leaf(1,'Still open',1)}${lines(1,1)}<g id="bn-cover"><path d="M-4 -100H98Q104 -100 104 -94V2Q104 8 98 8H-4z" fill="${INK}"/><path d="M14 -76H90V-34H14z" fill="#fff"/>${K.logo(43,-70,.18,INK)}${words(52,-40,11.5,'OpenBinder',INK,'text-anchor="middle"')}</g>${[-80,-46,-12].map(y=>`<path d="M-8 ${y}Q-8 -7.6 0 -7.6T8 ${y}" fill="none"/><path d="M-7 ${y}a7 5.4 0 0 1 14 0" fill="none" stroke="#6C7976" stroke-width="3.4" stroke-linecap="round"/><path d="M-7 ${y-.6}a7 5.4 0 0 1 14 0" fill="none" stroke="#F2F6F5" stroke-width="1.2"/>`).join('')}</g>`;

/* ---------- people. The woman in rust and the lead look the same in every scene they are in ---------- */
const MAKER={skin:'s3',top:'rust',sleeve:'rust',pants:'pants',cut:'long',hair:'#2A1C14'},LEAD={skin:'s4',hat:1,sleeve:'shirt',pants:'khaki',beard:1,hair:'#17110E'};
const P={
 a:figure('bna',1,{...MAKER,glove:'nitrile',glasses:1}),j:figure('bnj',-1,{...MAKER,glove:'nitrile',glasses:1}),b:figure('bnb',-1,{skin:'s5',top:'navy',sleeve:'navy',pants:'khaki',glasses:1,hair:'#9A9C98'}),
 c:figure('bnc',1,{...MAKER,top:'lime',hat:1,glove:'nitrile',glasses:1}),d:figure('bnd',-1,{skin:'s2',hat:1,sleeve:'teal',pants:'pants',glove:'glove',boots:'rubber',hair:'#1D1411'}),
 e:figure('bne',1,{skin:'s1',hat:1,sleeve:'navy',pants:'denim',boots:'rubber',belt:1,glove:'glove',hair:'#6B4526'}),g:figure('bng',-1,{skin:'s2',hat:1,sleeve:'teal',pants:'pants',glove:'glove',boots:'rubber',hair:'#1D1411'}),
 h:figure('bnh',1,LEAD),i:figure('bni',-1,{...MAKER,top:'lime',hat:1})};

/* the maker seen from the front, for the moment when she turns round: her face slides across as she comes about. Origin on her middle line, heights as in the scene */
const turned=`<g id="bn-front"><path d="M-12 346L-11.500 314H11.500L12 346H1L0 326L-1 346z" fill="#6B7772"/><path d="M1 346L0 326V314H11.500L12 346z" fill="#505C57"/><path d="M-10 262C-14.500 256 -13.500 234 0 234S14.500 256 10 262Q0 266 -10 262z" fill="#2A1C14"/><path d="M-4.200 254H4.200V268H-4.200z" fill="#B57C52"/>
<path id="bn-far" fill="none" stroke="#9C5A33" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle id="bn-fist" r="4.400" fill="#5890AC"/><path d="M-5 263.500Q-15 265 -16.500 272L-13 317.500Q0 321 13 317.500L16.500 272Q15 265 5 263.500L0 272z" fill="#C4794A"/><path d="M3 264.500L5 263.500Q15 265 16.500 272L13 317.500Q8 319 4 319.300Q9 292 3 264.500z" fill="#9C5A33" opacity=".7"/><path d="M-5 262.500L0 276L5 262.500Q0 266.500 -5 262.500z" fill="#F7F7F2"/><path d="M0 276V319.500" stroke="#9C5A33" stroke-width="1.100"/>
<g id="bn-look"><path d="M-8 244C-8 236 8 236 8 244C8.600 254 5 261.500 0 261.500S-8.600 254 -8 244z" fill="#D49C70"/><path d="M-8.600 247C-9 236 -4 235 0 235S9 236 8.600 247C6 243 4 240.500 1 239.500C-3 240.500 -6 243 -8.600 247z" fill="#2A1C14"/><path d="M-6.400 244.600h5v3.200q-2.500 2 -5 0zM1.400 244.600h5v3.200q-2.500 2 -5 0z" fill="#E4EFEA" fill-opacity=".35" stroke="#2B3A37" stroke-width=".8"/><path d="M-1.400 245.400H1.400" stroke="#2B3A37" stroke-width=".9"/><circle cx="-3.900" cy="246.700" r="1" fill="#1D1714"/><circle cx="3.900" cy="246.700" r="1" fill="#1D1714"/><path d="M0 248V252H1.600M-2.400 256Q0 257.400 2.400 256" fill="none" stroke="#B57C52" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"/></g>
<path id="bn-arm" fill="none" stroke="#C4794A" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path id="bn-crease" fill="none" stroke="#9C5A33" stroke-width="1.200" stroke-linecap="round"/><circle id="bn-hand" r="5" fill="#7DB4CF"/></g>`;

/* ---------- ground and assembly ---------- */
const turf=(x0,x1,y,s)=>{let o='';for(let x=x0;x<x1;x+=rr(12,38))o+=K.tuft(x,rr(y,y+8),s,['#7E9B62','#5F8056','#6F9059'][Math.floor(rnd()*3)]);return o};
const pebbles=times(430,()=>{const y=rr(338,424),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(-20,LEN+500))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`});
const gap=i=>{const x=CX[i]+STEP/2;return`${fir(x-34,325,126,1)}${fir(x+4,322,90,0)}${fir(x+38,325,140,1)}${turf(x-60,x+60,328,.7)}${turf(x-60,x+60,420,1.3)}`};
const lap=(p,n,art)=>times(n,i=>`<g transform="translate(${i*p} 0)">${art}</g>`),at=(id,x,art)=>`<g id="bn-${id}" transform="translate(${x} 0)">${art}</g>`;
/* gradients in a hidden drawing can't be used from another one, so this scene keeps its own copies under its own names */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="bk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#bk-');
const lg=(id,a,b,v)=>`<linearGradient id="bn-${id}" ${v}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
svg.innerHTML=mine(`<defs>${lg('warm','#F6EFDD','#DDD9C6','x1="0" y1="0" x2="1" y2=".6"')}${lg('floor','#B9B5A2','#8F8C7C','x1="0" y1="0" x2="0" y2="1"')}<linearGradient id="bn-wet" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#55605B" stop-opacity=".35"/></linearGradient><clipPath id="bn-mouth"><ellipse cx="-42" cy="306" rx="34" ry="10"/></clipPath><clipPath id="bn-lens"><circle r="62"/></clipPath><clipPath id="bn-slabc"><path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z"/></clipPath>${kit}</defs>
<path d="M-20 100H${W+20}V340H-20z" fill="url(#hs-sky)"/><circle cx="70" cy="196" r="130" fill="url(#hs-sun)"/><g id="bn-sky">${K.cloud(120,186,.7)}${K.cloud(350,172,.9)}</g><g id="bn-pk"><g transform="translate(-30 26)">${K.peaks}</g></g>
<g id="bn-hills">${lap(K.hillP,3,K.hills)}</g><g id="bn-mids">${lap(K.midP,3,K.midBase+K.mids.map(m=>`<g transform="translate(${f(m[0])} 0)">${m[1].replace(/^<g transform="translate\([-\d.]+ /,'<g transform="translate(0 ')}</g>`).join(''))}</g>
<g id="bn-world"><path d="M-400 322H${LEN+800}V450H-400z" fill="url(#hs-gnd)"/>${pebbles}${[-1,0,1,2,3].map(i=>`<g transform="translate(${i<0?-STEP:0} 0)">${gap(Math.max(0,i))}</g>`).join('')}
${at('s3',CX[3],`${fir(-232,324,118,1)}${fir(226,322,130,1)}${far}${P.h}${P.i}${table}${mug(-78,350,'#437778')}<g transform="translate(72 352) scale(.8)">${K.cylinder()}</g>${book}`)}
${at('s2',CX[2],`${fir(-226,322,120,1)}${fir(214,322,126,1)}${bag(-206,366,.8)}${slab}${P.e}<g id="bn-float"></g>${P.g}<g id="bn-rake"></g>`)}
${at('s1',CX[1],`${fir(-222,322,130,1)}${fir(-196,320,86,0)}${bag(-196,392)}<path id="bn-cone" fill="#fff"/>${P.d}${mixer}<path id="bn-dust" stroke="#C6BFAE" stroke-linecap="round" fill="none"/><path id="bn-water" stroke="#7FC0DD" stroke-linecap="round" fill="none"/><g id="bn-pail"><path d="M-12 -12H12L9 10Q0 13 -9 10z" fill="${G('steel')}"/><ellipse cy="-12" rx="12" ry="3.2" fill="#7FC0DD" stroke="#6C7976" stroke-width="1.4"/></g><g id="bn-tip">${sack(0,1)}</g>${P.c}${glass}`)}
${at('s0',CX[0],room(`${board}${pane(142,72)}${P.b}${P.a}${P.j}${turned}<g id="bn-bench">${bench}</g><g transform="translate(${BAG} 336)">${sack(1,0)}</g><path id="bn-fall" stroke-linecap="round" fill="none"/>`))}</g>`);
const $=id=>svg.querySelector('#bn-'+id),el={};
for(const k of['pk','bench','front','look','far','fist','arm','crease','hand','sky','hills','mids','world','s0','s1','s2','s3','fall','dust','water','pail','tip','cone','glass','ties','spk','mixt','swirl','float','rake','lumps','book','cl2','cover',...[0,1,2,3].flatMap(i=>['y'+i,'c'+i]),...GR.map((_,i)=>'g'+i),...[0,1,2].flatMap(i=>['k'+i,'q'+i])])el[k]=$(k);
for(const n in P){const id='bn'+n,q=k=>svg.querySelector('#hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild}
for(const k of['bna','bnb','bnj']){const d=FIG[k].d;FIG[k].el.t.insertAdjacentHTML('beforeend',`<path d="M${d} -49L${d*7} -36L${d*10} -46z" fill="#F7F7F2"/>`)}
/* the scoop is drawn on its own, since it goes behind the tubs to dig and in front of the sack to pour */
el.s0.insertAdjacentHTML('beforeend','<g id="bn-scoop"><path d="M-3 0L10 1" stroke="#6C7976" stroke-width="3" stroke-linecap="round"/><path d="M9 -4H23Q25 3 20 6H12Q8 3 9 -4z" fill="#B4BFBD" stroke="#6C7976" stroke-width="1"/><path id="bn-dose" d="M10 -4Q16 -11 22 -4z"/></g>');el.scoop=$('scoop');el.dose=$('dose');
FIG.bnb.el.tool.innerHTML=mine(`<g transform="scale(-1 1) rotate(-12)"><path d="M-4 -24h25v32h-25z" fill="#437778"/><path d="M-2 -21h21v27h-21z" fill="#fff"/><path d="M4 -26h9v5h-9z" fill="${G('steel')}"/><path d="M1 -15h15M1 -10h15M1 -5h10M1 0h13" stroke="#8FA097" stroke-width="1.6"/></g>`);
FIG.bnh.el.tool.innerHTML='<path d="M-2 8L6 -11" stroke="#E0B23C" stroke-width="2.6" stroke-linecap="round"/>';
/* long handles run under both hands, the way the shared kit holds them */
const{grip,clasp}=window.__obArt,handle=(id,a,b)=>{for(const l of FIG[id].el.tool.children)l.setAttribute('d',`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`)};
for(const[id,c,w]of[['bne',['#6C7976','#F2F6F5'],3.8],['bng',['#8A6238','#B98A55'],4]]){FIG[id].el.tool.innerHTML=c.map((k,i)=>`<path stroke="${k}" stroke-width="${i?1.3:w}" stroke-linecap="round"/>`).join('');clasp(FIG[id].el)}
/* spikes round each grain in the glass, drawn once and stretched */
const SPK=GR.map(g=>Array.from({length:Math.round(g[2]*1.6)},(_,i)=>{const a=TAU*i/Math.round(g[2]*1.6)+rr(-.1,.1);return[Math.cos(a),Math.sin(a),rr(6,13)]}));

/* ---------- movement ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'},fade=(e,p)=>{show(e,p>.01);e.setAttribute('opacity',clamp(p).toFixed(2))};
const pop=(e,x,y,t,a,b)=>{const p=clamp((t-a)/.4),q=clamp((b-t)/.3),s=Math.min(p<1?1-Math.pow(1-p,3)+.12*Math.sin(Math.PI*p):1,ease(q));show(e,s>.01);if(s>.01)e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`);return s};
const talk=(id,t,a,b)=>{const on=clamp((t-a)/.15)*clamp((b-t)/.15);FIG[id].m.setAttribute('ry',f(on*Math.max(0,.8+.8*Math.sin(t*15)+.6*Math.sin(t*23+1))));return on};
const hold=(id,h,r=0)=>place(FIG[id].el.tool,h[0],h[1],r),nod=(t,a,b)=>3.5*Math.sin((t-a)*7)*clamp((t-a)/.3)*clamp((b-t)/.3),wave=u=>(p,o=0)=>Math.sin(TAU*u/p+o);
const still=(id,x,o)=>{const d=FIG[id].d;pose(id,{hip:[x,311],lean:2*d,head:0,hf:[x+12*d,334],hb:[x+4*d,336],ff:[x+12*d,GY],fb:[x-11*d,GY-2],...o})};

/* She works along the bench from left to right, and the powders stack in that order. She stands between the tubs and the sack and always faces
   what she reaches for: she faces the tub to dig, turns round, and faces the sack to pour. Nobody in these scenes reaches behind their back.
   GOES is when each scoop begins, WALK how long she takes to get to that tub; the rest is the same every time */
const STAND=[-79,-42,42,79],WALK=[0,.5,.75,.5],DIG=1.3,GOES=[.3];for(let i=0;i<4;i++)GOES.push(GOES[i]+WALK[i]+DIG);let at0;
function sackScene(u){const w=wave(u);
 const n=u<GOES[0]?0:GOES.filter(g=>g<=u).length-1,i=Math.min(n,3),done=n>3,x=TUB[i],s=x<0?-1:1,q=u-GOES[i],e=q-WALK[i],on=(a,b)=>ease((e-a)/(b-a));
 /* k is the way she faces, 1 right and -1 left; between the two she is turning toward the reader and looks narrower */
 const came=i?(TUB[i-1]<0?1:-1):s,walk=WALK[i]?ease(q/WALK[i]):1,turn=on(.42,.8),k=mix(mix(came,s,walk),-s,turn),d=k<0?-1:1,ak=Math.abs(k),thin=.78+.22*ak,facing=ak<.6;
 const near=STAND[s<0?1:2],body=mix(mix(i?STAND[TUB[i-1]<0?1:2]:STAND[0],STAND[i],walk),near,turn);
 /* hand: out in front of her, down into the tub, up, round with her, over the sack, tip, back in */
 const dig=on(0,.22)*(1-on(.26,.46)),over=on(.7,.88)*(1-on(1.16,1.3)),tip=on(.86,.99)*(1-on(1.14,1.26)),rest=done?ease((u-GOES[4])/.5):0;
 const reach=20+7*dig+9*over-3*rest,hy=288+11*dig-29*over+10*rest,hx=body+d*reach*ak,sx=d*Math.max(.4,ak);
 for(const[id,z]of[['bna',1],['bnj',-1]]){const o=FIG[id].el.root;show(o,z===d&&!facing);if(z!==d||facing)continue;o.setAttribute('transform',`translate(${f(body*(1-thin))} 0) scale(${thin.toFixed(3)} 1)`);
  still(id,f(body),{lean:d*(2+5*dig+3*over)*ak,head:d*(7*dig+4*over)*ak+nod(u,7.4,8.4),hf:[body+d*reach*ak/thin,hy],hb:[body+d*13,331]})}
 /* half way round: the arm that was nearer the reader holds the scoop in front of her, the other hangs */
 show(el.front,facing);if(facing){const a=-(turn>0?s:came),X=hx-body;el.front.setAttribute('transform',`translate(${f(body)} 0)`);el.look.setAttribute('transform',`translate(${f(5*k)} 0)`);
  el.arm.setAttribute('d',`M${a*13} 271L${a*17} 291L${f(X+a*3)} ${f(hy+1)}`);el.crease.setAttribute('d',`M${a*13.5} 288L${a*17.5} 285`);place(el.hand,X,hy);el.far.setAttribute('d',`M${-a*13} 271L${-a*17} 293L${-a*16} 318`);place(el.fist,-a*15.5,326)}
 const layer=over>.02?el.fall:el.bench;if(layer!==at0){at0=layer;el.s0.insertBefore(el.scoop,layer)}
 el.scoop.setAttribute('transform',`translate(${f(hx)} ${f(hy)}) scale(${sx.toFixed(3)} 1) rotate(${f(38*dig+62*tip)})`);el.dose.setAttribute('fill',POWDER[i][1]);show(el.dose,!done&&e>.22&&e<1.04);
 const fall=!done&&e>.94&&e<1.18;show(el.fall,fall);if(fall){const fx=hx+d*10;el.fall.setAttribute('d',`M${f(fx)} ${f(hy+17)}V${f(280+2*w(.2))}`);el.fall.setAttribute('stroke',POWDER[i][1]);el.fall.setAttribute('stroke-width',f(7+w(.13)))}
 for(let k=0;k<4;k++){const p=k<n?1:k===n?ease((e-.96)/.3):0;show(el['y'+k],p>.01);el['y'+k].setAttribute('d',`M-13 ${f(-7-k*11-11*p)}H13V${-7-k*11}H-13z`);const c=k<n?1:k===n?clamp((e-.99)/.22):0;show(el['c'+k],c>.01);el['c'+k].setAttribute('r',f(6.4*c))}
 const g=[166,303];hold('bnb',[g[0]+3,g[1]+4]);still('bnb',192+.5*w(3.6),{head:mix(0,-7,.5+.5*Math.sin(u*2.7)),hf:[g[0]-5+1.6*w(.4),g[1]-3+w(.8)],hb:[g[0]+5,g[1]+8]})}

function waterScene(u){const w=wave(u);
 /* the sack tips into the drum, then the pail, and the glass comes up to show what that starts */
 const l=ease((u+.2)/.8)*ease((2.9-u)/.6),pour=ease((u-.5)/.35)*ease((2.2-u)/.35),b=[mix(-124,-98,l),mix(338,286,l)];
 el.tip.setAttribute('transform',`translate(${f(b[0])} ${f(b[1])}) rotate(${f(18*l+76*pour)}) scale(.82)`);
 const a=(18*l+76*pour)*Math.PI/180,mo=[b[0]+53*.82*Math.sin(a)*1.15,b[1]-53*.82*Math.cos(a)*1.15],on=pour>.75;
 show(el.dust,on);if(on){el.dust.setAttribute('d',`M${f(mo[0])} ${f(mo[1]+3)}Q${f(mo[0]+7)} ${f(mo[1]+6)} ${f(mo[0]+8)} 304`);el.dust.setAttribute('stroke-width',f(8+1.4*w(.17)))}
 still('bnc',mix(-150,-140,l),{lean:mix(3,8,l),head:mix(3,5,l)+nod(u,4,5.2),hf:[b[0]+24*Math.sin(a)-4,b[1]-24*Math.cos(a)+4],hb:[b[0]-7,b[1]-7]});
 const k=ease((u-1.4)/.6)*ease((4-u)/.6),run=ease((u-2)/.3)*ease((3.5-u)/.3),p=[mix(30,14,k),mix(334,280,k)];
 el.pail.setAttribute('transform',`translate(${f(p[0])} ${f(p[1])}) rotate(${f(-68*run)})`);show(el.water,run>.6);if(run>.6){el.water.setAttribute('d',`M${f(p[0]-17)} ${f(p[1]-1)}Q${f(p[0]-29)} ${f(p[1]+2)} ${f(p[0]-32)} 304`);el.water.setAttribute('stroke-width',f(6+w(.15)))}
 still('bnd',mix(50,46,k),{lean:mix(-2,-6,k),head:mix(2,-3,k)+nod(u,4.4,5.4),hf:[p[0]-1,p[1]-12],hb:[p[0]+9,p[1]+4]});
 const full=ease((u-.9)/1.4),wet=ease((u-2.3)/1.3);el.mixt.setAttribute('cy',f(mix(326,309,full)));el.mixt.setAttribute('fill',wet>.5?'#A3ABA6':'#C6BFAE');
 el.swirl.setAttribute('d',times(3,i=>{const q=u*3.4+i*TAU/3,x=-42+20*Math.cos(q),y=mix(326,309,full)+5*Math.sin(q);return`M${f(x)} ${f(y)}q${f(-9*Math.sin(q))} ${f(3*Math.cos(q))} ${f(-14*Math.sin(q)-4*Math.cos(q))} ${f(4*Math.cos(q)-1.4*Math.sin(q))}`}));
 const s=pop(el.glass,140,226,u,2.2,6.9),gx=140,gy=226;fade(el.cone,.3*s);el.cone.setAttribute('d',`M-30 303L${f(mix(-30,gx-34,s))} ${f(mix(303,gy-54,s))}L${f(mix(-30,gx-34,s))} ${f(mix(303,gy+54,s))}z`);
 const q=ease((u-2.7)/2.6);el.spk.setAttribute('opacity',.95);let d='';GR.forEach((g,i)=>{el['g'+i].setAttribute('transform',`translate(${f(g[0]+.8*w(2.6,i))} ${f(g[1]+.8*w(3.1,i*2))}) scale(${f(10*(1-.14*q))/10})`);for(const v of SPK[i]){const r0=g[2]*.8,r1=r0+2+v[2]*q;d+=`M${f(g[0]+v[0]*r0)} ${f(g[1]+v[1]*r0)}L${f(g[0]+v[0]*r1)} ${f(g[1]+v[1]*r1)}`}});
 el.spk.innerHTML=q>.02?`<path d="${d}"/>`:'';const j=ease((u-3.7)/1.5);show(el.ties,j>.01);el.ties.setAttribute('stroke-width',f(11*j));el.ties.setAttribute('d',TIE.map(([m,n])=>{const A=GR[m],B=GR[n],x=(A[0]+B[0])/2,y=(A[1]+B[1])/2;return`M${f(mix(A[0],x,j))} ${f(mix(A[1],y,j))}L${A[0]} ${A[1]}M${f(mix(B[0],x,j))} ${f(mix(B[1],y,j))}L${B[0]} ${B[1]}`}).join(''))}

function slabScene(u){const w=wave(u);
 /* one mason floats the near end, out and back; the other pulls the last fresh concrete level. Tool and hands move together, so each handle keeps its length */
 const go=.5-.5*Math.cos(TAU*u/3.25),fx=mix(-62,-32,go),fy=358,g=grip([fx,fy-3],[fx-79,298],28);
 handle('bne',[fx,fy-3],g.end);
 el.float.innerHTML=`<path d="M${f(fx-20)} ${fy+5}L${f(fx-2)} ${fy-9}H${f(fx+10)}L${f(fx-7)} ${fy+5}z" fill="#D5DCDA" stroke="#6C7976" stroke-width="1.2"/><path d="M${f(fx-20)} ${fy+5}H${f(fx-7)}v2.4H${f(fx-20)}z" fill="#6C7976"/>`;
 pose('bne',{hip:[mix(-157,-141,go),312],lean:mix(6,14,go),head:mix(3,-2,go),hf:g.near,hb:g.far,ff:[-126,GY-4],fb:[-162,GY-2]});
 const v=.5-.5*Math.cos(TAU*u/1.6),rx=mix(78,98,v),lift=4*Math.max(0,-Math.sin(TAU*u/1.6)),q=grip([rx,358-lift],[rx+68,298-lift],28);
 handle('bng',[rx,358-lift],q.end);
 el.rake.innerHTML=`<path d="M${f(rx-15)} ${f(364-lift)}L${f(rx+7)} ${f(351-lift)}l3 9L${f(rx-12)} ${f(373-lift)}z" fill="#B4BFBD" stroke="#6C7976" stroke-width="1.3" stroke-linejoin="round"/>`;
 pose('bng',{hip:[mix(161,171,v),312],lean:mix(-13,-6,v),head:mix(-2,2,v),hf:q.near,hb:q.far,ff:[146,GY+4],fb:[178,GY+2]});
 el.lumps.setAttribute('opacity',mix(1,.12,ease((u+.2)/5.2)).toFixed(2))}

function bookScene(u){const w=wave(u);
 /* the binder rises from the table and its cover turns; the things known are ticked, and the open questions go in beside them */
 const up=ease((u-.1)/.8)*ease((6.6-u)/.4),op=clamp((u-.9)/1.1),e=ease(op);el.book.setAttribute('transform',`translate(${f(mix(0,mix(-52,0,e),up))} ${f(mix(340,274,up))}) scale(${mix(.2,1,up).toFixed(3)})`);show(el.book,up>.01);
 const turn=Math.cos(Math.PI*e);show(el.cover,turn>0);show(el.cl2,turn<=0);el.cover.setAttribute('transform',`scale(${Math.max(.01,turn).toFixed(3)} 1)`);el.cl2.setAttribute('transform',`scale(${Math.max(.01,-turn).toFixed(3)} 1)`);
 ['k','q'].forEach((c,j)=>[0,1,2].forEach(i=>fade(el[c+i],ease((u-(2+j*1.2+i*.4))/.35))));
 const qa=talk('bnh',u,1.8,3.2),an=talk('bni',u,3.3,4.9),p1=ease((u-1.8)/.5)*ease((3.4-u)/.5),p2=ease((u-3.2)/.5)*ease((5.2-u)/.5);hold('bnh',[mix(-136,-116,p1)+2,mix(328,290,p1)-2]);
 still('bnh',-154+2*p1+.4*w(3.6),{lean:2+2*p1,head:nod(u,3.6,4.8)-3*p1,hf:[mix(-136,-116,p1),mix(328,290,p1)+2*p1*w(.9)],hb:[-148,334]});
 still('bni',156-2*p2+.4*w(3.9),{lean:-2-2*p2,head:nod(u,2,3)+3*p2,hf:[mix(140,118,p2),mix(330,290,p2)+2*p2*w(.8)],hb:[150,334]})}
const SCENE=[sackScene,waterScene,slabScene,bookScene];

/* shot list for each place, from its own middle: [seconds in, x, y, zoom] */
const SHOTS=[[[0,0,288,1],[.5,0,288,1],[1.5,-62,274,1.42],[3.4,-56,274,1.45,'lin'],[4.2,56,280,1.45],[5.9,50,282,1.45,'lin'],[6.5,8,284,1.75],[7.15,8,283,1.8,'lin'],[8.5,0,288,1]],
 [[0,0,288,1],[.2,0,288,1],[1,-70,296,1.6],[1.7,-66,296,1.62,'lin'],[2.4,-8,292,1.5],[3.1,-4,290,1.5,'lin'],[3.9,132,230,1.85],[4.9,134,228,1.92,'lin'],[6.2,0,288,1]],
 [[0,0,288,1],[.2,0,288,1],[1.2,-64,300,1.5],[2.4,-60,299,1.54,'lin'],[3.2,88,300,1.5],[4.4,84,299,1.54,'lin'],[5.4,0,288,1]],
 [[0,0,288,1],[1,0,288,1],[2,0,234,1.62],[4.6,0,233,1.72,'lin'],[5.5,0,288,1]]];
let cap=-1;
function draw(t){
 const k=START.findLastIndex(s=>t>=s),SHOT=(START[k+1]||LOOP)-START[k],u=t-START[k],p=ease((u-(SHOT-MOVE))/MOVE),next=k<N-1?CX[k+1]:CX[0]+LEN;
 /* a slow drift while people work, then the move to the next place */
 const a=CX[k]+10*(Math.min(u,SHOT-MOVE)/(SHOT-MOVE)-.5),cx=mix(a,next-5,p),x=cx-W/2,Z=window.__obCam,C=reduce.matches?[0,288,1]:Z.at(SHOTS[k],u),wx=cx+C[0],set=(e,v,m,dy)=>Z.put(e,C,v,m,dy);
 set(el.world,1,wx,0);set(el.hills,.4,(x+100+C[0])*HILL+W/2,18);set(el.mids,.55,(x+100+C[0])*MID+W/2,14);set(el.pk,.16,W/2,0);set(el.sky,.1,W/2-8*Math.sin(TAU*t/LOOP),0);
 for(let i=0;i<N;i++){const wrap=i===0&&cx>CX[N-1],c=CX[i]+(wrap?LEN:0),on=Math.abs(cx-c)<W/2+270;show(el['s'+i],on);if(!on)continue;
  /* each scene's clock runs a little past its shot, so nobody freezes as the camera leaves */
  let v=t-START[i];if(v>LOOP/2)v-=LOOP;else if(v<-LOOP/2)v+=LOOP;el['s'+i].setAttribute('transform',`translate(${c} 0)`);SCENE[i](v)}
 const c=(u>SHOT-MOVE/2?k+1:k)%N;if(c!==cap){cap=c;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===c))}}

/* ---------- play, pause, reduced motion ---------- */
svg.setAttribute('viewBox',`0 ${428-H} ${W} ${H}`);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,prev=0,raf=0,seen=false,held=false,stillAt=STILL[0];
const loop=n=>{clock=(clock+clamp((n-prev)/1000,0,.1))%LOOP;prev=n;draw(clock);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(stillAt);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});tabs.forEach((b,i)=>b.addEventListener('click',()=>{stillAt=STILL[i];clock=held?stillAt:START[i];run()}));document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
window.__obBinder={seek(t){held=true;run();clock=t;draw(t)}};
})();
