/* Explainers that play once when reached, with pause and replay:
   29R two production routes (Technology), 32 stress and resistance (How we evaluate),
   14R three carbon boundaries and the crew timeline (Field Research). Also the partner steps on About.
   Each picture takes the place of the still graphic in its figure; the caption, evidence label and links stay.
   Timing: Anime.js (MIT, start-scene/vendor/), fetched only when a scene comes near. Without it, or with reduced motion, the finished picture is shown.
   Drawing kit shared in style with home-scene/ and site-scene/. Illustrations only: no quantities, times or carbon figures are drawn. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,'');
const TAU=2*Math.PI,GY=398,sh=80;
let seed=29;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const text=(x,y,t,size,fill,o='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${o}>${t}</text>`;
const logo=(x,y,s,c='#BDEB73')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z"/></g>`;

/* ---------- colour: [lit, base, shade] ---------- */
const PAL={lime:['#DDF7A6','#B4E365','#7FA947'],shirt:['#5F7A73','#435A54','#2B3D39'],navy:['#5C7690','#3E566E','#28394B'],
 pants:['#5A665F','#3E4A45','#27302D'],denim:['#6D87A0','#4B647C','#304354'],khaki:['#B7A684','#94835F','#6A5C41'],
 rubber:['#4B5653','#262E2C','#141A18'],boot:['#A77A4C','#7C5633','#4E351F'],coat:['#FFFFFF','#EDF0EC','#BFC9C6'],
 teal:['#6FA3A3','#437778','#2A5051'],rust:['#D9925E','#B56C3B','#7E4826'],hat:['#FFFFFF','#F1EFE6','#B9BDB4'],
 glove:['#E8C98A','#C99F58','#91703A'],nitrile:['#8CC6E0','#5599BC','#356C8A'],
 white:['#FFFFFF','#F0EFE8','#C2C6BD'],steel:['#F2F6F5','#B4BFBD','#6C7976'],paint:['#5F958B','#2F665C','#173E37'],
 wood:['#DDB37C','#B0824C','#735230'],conc:['#C9CEC8','#9DA49F','#6C746F'],
 s1:['#EBB892','#CB8F68','#965F42'],s2:['#A5714E','#7D4F34','#52301F'],s3:['#D9A074','#B0774D','#7C4D2F'],s4:['#7E523A','#5B3827','#3A2218'],s5:['#F3CBAA','#DBA380','#A87153']};
const grad=(id,c,v)=>`<linearGradient id="xs-${id}" ${v||'x1="0" y1=".25" x2="1" y2=".55"'}>${c.map((k,i)=>`<stop offset="${[0,.42,1][i]}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const G=k=>`url(#xs-${k})`;

/* ---------- people, trees and land come from scene-kit/kit.js ---------- */
const A=window.__obArt,{FIG,figure,pose,place}=A.people('xs');
const bend=A.bend;

const firArt=A.firArt;
const cloud=A.cloud;
function sackPath(full){const h=sh*(.4+.6*full),b=5*full-6*(1-full),k=11*(1-full),y0=20,y1=y0+h,s=4*full+1;
 return{y1,body:`M-34 ${y0}Q0 ${f(y0-7)} 34 ${y0}Q${f(38+b)} ${f(y0+h*.5)} ${f(35-k)} ${f(y1-3)}Q0 ${f(y1+s)} ${f(-35+k)} ${f(y1-3)}Q${f(-38-b)} ${f(y0+h*.5)} -34 ${y0}z`,
  fold:`M-24 ${y0+1}Q${f(-28-3*full)} ${f(y0+h*.5)} ${f(-22+k*.6)} ${f(y1-4)}M23 ${y0}Q${f(29+3*full)} ${f(y0+h*.5)} ${f(22-k*.6)} ${f(y1-4)}M-12 ${f(y1-13*full-3)}Q0 ${f(y1-6*full-3)} 13 ${f(y1-12*full-3)}`}}
const store=`<path d="M746 396L790 390L800 402H746z" fill="url(#xs-cast)"/><path d="M684 284H748V398H684z" fill="${G('paint')}"/><path d="M684 284l7 -8h64l-7 8z" fill="#8DBDB2"/><path d="M748 284l7 -8v114l-7 8z" fill="#12332D"/><path d="M696 288v106M708 288v106M720 288v106M732 288v106" stroke="#12332D" stroke-opacity=".5" stroke-width="2"/>`;

/* ---------- shared drawing ---------- */
const DEFS=`${Object.entries(PAL).map(([k,c])=>grad(k,c)).join('')}
${A.GRADS.sky.replaceAll('hs-','xs-')}
${A.GRADS.cloud.replaceAll('hs-','xs-')}
<linearGradient id="xs-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86A79F"/><stop offset="1" stop-color="#C9D0B4"/></linearGradient>
${A.GRADS.gnd.replaceAll('hs-','xs-')}
<linearGradient id="xs-cast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1C2A2A" stop-opacity=".5"/><stop offset="1" stop-color="#1C2A2A" stop-opacity="0"/></linearGradient>
<linearGradient id="xs-form" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFA269"/><stop offset="1" stop-color="#8F6638"/></linearGradient>
<linearGradient id="xs-slab" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#CDD2CC"/><stop offset="1" stop-color="#98A19C"/></linearGradient>
<linearGradient id="xs-water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9DCF2"/><stop offset="1" stop-color="#2F86B4"/></linearGradient>
<linearGradient id="xs-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFEF8"/><stop offset="1" stop-color="#ECEBDF"/></linearGradient>
<linearGradient id="xs-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C7A5E"/><stop offset="1" stop-color="#5F5140"/></linearGradient>`;
const drop=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14C5 -6 9 -1 9 5A9 9 0 0 1 -9 5C-9 -1 -5 -6 0 -14z" fill="url(#xs-water)"/>`;
const pill=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}"/>`;
const smooth=x=>x*x*(3-2*x);
const show=(e,o)=>{e.setAttribute('opacity',f(clamp(o)*100)/100);e.style.display=o<=0?'none':''};
const pop=(e,x,y,p)=>{show(e,p*3);e.setAttribute('transform',`translate(${x} ${y}) scale(${(p<=0?.01:p+.22*Math.sin(Math.PI*clamp(p))).toFixed(3)}) translate(${-x} ${-y})`)};
const figAt=(id,x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
/* paint art into an svg under its own id prefix, and hand back the marked parts */
function mount(svg,p,art){const own=s=>s.replaceAll('xs-',p+'-');svg.innerHTML=own(`<defs>${DEFS}</defs>${art}`);const el={};
 for(const e of svg.querySelectorAll(`[id^="${p}-"]`))el[e.id.slice(p.length+1)]=e;return el}
const wire=(el,id)=>{const g=k=>el[id+k];FIG[id].el={root:el[id],t:g('t'),hd:g('hd'),ab:g('ab'),af:g('af'),lb:g('lb'),lf:g('lf'),hbe:g('hb'),hfe:g('hf'),fbe:g('fb'),ffe:g('ff'),sh:g('sh'),tool:g('tool')}};

/* ---------- 29R: water starts the clock ---------- */
const SPAN={a:[214,404],b:[352,536]},SK=26,SY=258,ST=236,MS=.72,quad=(a,b)=>`M${f(a)} ${SY}L${f(b)} ${SY}L${f(b+SK)} ${ST}L${f(a+SK)} ${ST}z`;
const scenery=dx=>`<rect width="720" height="270" fill="url(#xs-sky)"/>${cloud(120+dx,132,.5)}${cloud(610-dx,128,.42)}
<path d="M0 206Q90 160 190 190T400 176T600 188T720 170V240H0z" fill="url(#xs-hill)"/>${[24,186,214,250,470,498,560,704].map((x,i)=>`<g transform="translate(${x+dx/3} 214)">${firArt([54,40,62,46,44,60,42,56][i],['#5F8A6B','#35594A'])}</g>`).join('')}
<path d="M0 208H720V270H0z" fill="url(#xs-gnd)"/><path d="M0 226H720V242H0z" fill="#857A65" opacity=".5"/>`;
const slabArt=(k,[S0,S1]=SPAN[k])=>`<path d="${quad(S0,S1)}" fill="#75694F"/>${times(16,()=>{const u=rnd();return`<circle cx="${f(rr(S0+6,S1-6)+SK*u)}" cy="${f(SY-3-(SY-ST-6)*u)}" r="${f(rr(1,2.2))}" fill="#A09376"/>`})}<path id="xs-${k}wet" fill="#7F8984"/><path id="xs-${k}fin" fill="url(#xs-slab)"/>
<path d="M${S0+SK} ${ST}H${S1+SK}" stroke="${PAL.wood[2]}" stroke-width="3"/><path d="M${S1} ${SY}L${S1+SK} ${ST}V${ST+5}L${S1} ${SY+8}z" fill="${PAL.wood[2]}"/><path d="M${S0-3} ${SY}H${S1}V${SY+8}H${S0-3}z" fill="url(#xs-form)"/><path d="M${S0-3} ${SY}H${S1}" stroke="#F0CD9A" stroke-width="1.6"/>`;
/* trucks, plant and bags are the shared true-scale drawings, 40 units a metre times MS; the crew is drawn to match them */
const loadPlant=`<g transform="translate(34 238) scale(${MS})"><path d="M-60 2H262L278 8H-76z" fill="#3A2E1C" opacity=".18"/>${[112,166,184,238].map(x=>`<path d="M${x-3} -112h6V0h-6z" fill="#6C7A75"/>`).join('')}<path d="M112 -14L166 -66M112 -66L166 -14M184 -14L238 -66M184 -66L238 -14" stroke="#6C7A75" stroke-width="1.8"/>${A.silo(108,62,-232,-122,-90)}${A.silo(180,62,-232,-122,-90)}<path d="M126 -92L72 -214L80 -217L134 -94z" fill="#8F9A93"/><path d="M127 -93L74 -214" stroke="#D5DAD3" stroke-width="1.8"/>
<path d="M-42 -226h7V2h-7zM92 -226h7V2h-7z" fill="#7D8A84"/><path d="M-42 -226h2.400V2h-2.400zM92 -226h2.400V2h-2.400z" fill="#C3C9C2"/><path d="M-46 -230H103V-222H-46z" fill="#2F665C"/><path d="M-14 -236H70L44 -196H12z" fill="url(#tk-left)"/><path d="M44 -236H70L44 -196H34z" fill="#55645F" opacity=".4"/><path d="M12 -198H44L40 -178H18z" fill="#39434A"/><path d="M150 -190H54Q46 -190 46 -182V-176" fill="none" stroke="#3F6F8C" stroke-width="5"/></g>`;
const lastBag=s=>{const b=A.bag(211,-52),k=(s.match(/<path d="M191 -51L[^>]*>/)||[''])[0];return s.replace(k,'').replace(b,`<g id="xs-b5">${b}${k}</g>`)};
const sk=sackPath(1),bag=(id,s)=>`<g id="xs-${id}"><g transform="scale(${s}) translate(0 -${f(sk.y1)})"><path d="M-30 21q-1 -13 7 -13q8 0 9 11M12 19q1 -11 9 -11q8 0 9 13" fill="none" stroke="#CDD0C5" stroke-width="4.4"/><path d="${sk.body}" fill="${G('white')}"/><path d="${sk.fold}" fill="none" stroke="#A9AEA3" stroke-width="1.5"/><path d="M-17 40h34v30h-34z" fill="#123B32"/>${logo(-11,44,.22)}</g></g>`;
const dial=(k,x,y)=>`<g transform="translate(${x} ${y})"><circle r="39" fill="#0E2F28"/><circle r="34" fill="#FFFEF8"/><path id="xs-${k}arc" fill="#9BD149"/>${times(12,i=>`<path d="M0 -33V${i%3?-29:-26}" stroke="#52635D" stroke-width="${i%3?1.6:2.6}" transform="rotate(${i*30})"/>`)}<path id="xs-${k}hand" d="M0 6V-25" stroke="#123B32" stroke-width="4" stroke-linecap="round"/><circle r="4.4" fill="#123B32"/></g>`;
const head=(k,t,w)=>`${pill(14,14,w,40,'#123B32')}${text(28,42,t,24,'#fff')}${dial(k,356,58)}<g id="xs-${k}no">${pill(404,38,150,40,'#FFFEF8')}${text(479,65.5,'Not started',23,'#52635D','text-anchor="middle"')}</g><g id="xs-${k}go">${pill(404,38,150,40,'#BDEB73')}${text(479,65.5,'Running',23,'#123B32','text-anchor="middle"')}</g>`;
const waterTag=(k,x,y)=>`<g id="xs-${k}tag">${pill(x,y,136,38,'#fff')}${drop(x+20,y+21,1)}${text(x+38,y+27,'Water in',22,'#1F5F82')}</g>`;
const HAT={hat:1,glove:'glove',boots:'rubber'};
const routes={n:'29R',aspect:'720/540',
 label:'Animated illustration of two production routes, each with its own clock. Ready-mix truck: water goes in at the plant, the clock starts there and keeps running during the drive to the pour. Mixed at the pour: dry materials travel by truck with the clock stopped, and it starts when water goes in at the mobile plant beside the slab. Both routes end with a crew placing and finishing. The clocks show order only, not measured times.',
 end:{wa:1,wb:1,ta:1,tb:1,drive:1,ca:14,cb:6,chute:1,fa:1,fb:1,pa:0,pb:0,fl:2,hoist:1,home:1,wk:1},
 start:{wa:0,wb:0,ta:0,tb:0,drive:0,ca:0,cb:0,chute:0,fa:0,fb:0,pa:0,pb:0,fl:0,hoist:0,home:0,wk:0},
 caps:[[0,'Two routes to the same slab. Neither clock has started'],[1500,'Ready-mix: water goes in at the plant, so the clock starts there'],[4200,'The ready-mix clock runs during the drive. The other load travels dry'],[9300,'Mixed at the pour: water goes in beside the slab, and that clock starts'],[12600,'Both crews place and finish. What differs is where the clock started']],
 build(svg){const lane=(k,y,art,clip)=>`<g transform="translate(0 ${y})" clip-path="url(#xs-lane)">${art}</g>`;
  const m=(id,o)=>`<g transform="translate(${id==='r1'?178:316} 254) scale(.32)">${figure(id,1,{...HAT,...o})}</g>`;
  this.el=mount(svg,'xa',`<clipPath id="xs-lane"><path d="M0 0H720V270H0z"/></clipPath>
${lane('a',0,`${scenery(0)}${loadPlant}<g transform="translate(0 238) scale(${MS})">${A.truck("xs-ta","mixer",0)}</g><path id="xs-wa" fill="url(#xs-water)"/><path id="xs-poura" fill="#8F9792"/>${slabArt('a')}${m('r1',{skin:'s2',pants:'denim',beard:1,hair:'#17110E'})}${head('a','Ready-mix truck',222)}${waterTag('a',222,106)}`)}
${lane('b',270,`${scenery(30)}<g transform="translate(-430 0) scale(.62) translate(0 -18)">${store}</g>${A.bag(62,240,{s:MS})}${A.bag(100,242,{s:MS})}<g transform="translate(0 234) scale(${MS})">${lastBag(A.truck('xs-tb','flat'))}</g><path id="xs-boom" fill="none" stroke="#C4902F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g id="xs-lift">${A.bag(0,0,{s:MS})}</g><g id="xs-mob"><g transform="translate(712 238) scale(${-MS} ${MS})">${A.mobile('xs-mp').replace(/<text[^]*?<\/text>/g,'')}</g></g><path id="xs-wb" fill="url(#xs-water)"/><path id="xs-pourb" fill="#8F9792"/>${slabArt('b')}${m('r2',{skin:'s5',pants:'khaki',hair:'#6B4526'})}${head('b','Mixed at the pour',246)}${waterTag('b',572,88)}`)}
<path d="M0 270H720" stroke="#0E2F28" stroke-width="5"/>`);
  for(const id of['r1','r2']){wire(this.el,id);FIG[id].el.tool.innerHTML='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/><path fill="#E7EDEB" stroke="#6C7976" stroke-width="1.2"/>'}},
 draw(s){const e=this.el,tx=mix(40,430,s.drive),go=s.drive>0&&s.drive<1?1:0;
  A.drive('xa-ta',tx/MS,s.ca,{go,ext:s.chute,pour:s.pa>0&&s.pa<1?1:0,load:1-s.fa,spin:22});
  const stream=(x,y0,y1,p,w)=>{if(p<=0||p>=1)return'';const a=mix(y0,y1,clamp(p*4)),b=mix(y0,y1,clamp(p*4-3));return`M${f(x-w)} ${f(b)}H${f(x+w)}L${f(x+w*.7)} ${f(a)}H${f(x-w*.7)}z`};
  e.wa.setAttribute('d',s.wa>0&&s.wa<1?`M62 111h9l-1 ${f(13*clamp(s.wa*8))}h-7z`:'');
  e.wb.setAttribute('d',stream(660,128,157,s.wb,4));
  pop(e.atag,224,125,s.ta);pop(e.btag,640,126,s.tb);
  /* clocks: elapsed since water, in the same units on both */
  for(const k of['a','b']){const v=s['c'+k],a=Math.min(359,v*24)*Math.PI/180;e[k+'hand'].setAttribute('transform',`rotate(${f(v*24)})`);
   e[k+'arc'].setAttribute('d',v<=0?'M0 0':`M0 0V-34A34 34 0 ${a>Math.PI?1:0} 1 ${f(34*Math.sin(a))} ${f(-34*Math.cos(a))}z`);show(e[k+'no'],v>0?0:1);show(e[k+'go'],v>0?1:0)}
  /* flatbed: out to the pour, lifts one sack to the hopper, leaves behind the plant */
  const fx=s.fl<=1?mix(-420,276,s.fl):mix(276,760,s.fl-1),rolling=(s.fl>0&&s.fl<1)||(s.fl>1&&s.fl<2);A.drive('xa-tb',fx/MS,s.cb+s.fl*4,{go:rolling?1:0,load:1-.3*s.hoist});
  const h=s.hoist,up=h>0,base=[fx+276*MS,196],p=[mix(fx+211*MS,660,smooth(clamp(h*1.5-.2))),h<.72?mix(197,150,smooth(clamp(h*3))):mix(150,204,smooth((h-.72)/.28))],top=[p[0],p[1]-41],rest=[fx+214*MS,150];
  const tip=!up?rest:s.fl>1?rest:h>=1?[mix(660,rest[0],smooth(s.home)),mix(150,rest[1],smooth(s.home))]:top;
  const[kn,en]=bend(base,tip,88,88,-1);e.boom.setAttribute('d',`M${f(base[0])} ${f(base[1]+4)}L${f(kn[0])} ${f(kn[1])}L${f(en[0])} ${f(en[1])}`);show(e.b5,up?0:1);
  place(e.lift,p[0],p[1]);show(e.lift,up&&h<1?1:0);
  place(e.mob,0,s.wb>0&&s.fb<1?.5*Math.sin(s.cb*60):0);A.mobileRun('xa-mp',s.cb,{turn:s.wb,belt:s.pb>0&&s.pb<1?1:0});
  /* concrete reaches the slab, then the float closes it from the far end */
  for(const k of['a','b']){const[S0,S1]=SPAN[k],fl=s['f'+k],w=S1-(S1-S0)*fl,fin=clamp((s.wk-.12)/.88);e[k+'wet'].setAttribute('d',fl>0?quad(w,S1):'M0 0');e[k+'fin'].setAttribute('d',fin>0&&fl>=1?quad(mix(S1,S0,fin),S1):'M0 0')}
  const pour=(x,y,p)=>p<=0||p>=1?'M0 0':`M${x-5} ${y}h10l${f(3+Math.sin(p*70))} ${248-y}h-16z`;
  e.poura.setAttribute('d',pour(tx-56,220,s.pa));e.pourb.setAttribute('d',pour(554,190,s.pb));
  const on=s.wk>0&&s.wk<1,b=on?-Math.cos(TAU*s.wk*3):-1;
  for(const id of['r1','r2']){const c=[150+58*b*(on?1:0)-(on?0:40),-8],hd=[34+9*b,-104],P=[c[0]-2,c[1]-5],dx=hd[0]-P[0],dy=hd[1]-P[1],n=Math.hypot(dx,dy),pt=k=>[P[0]+dx/n*k,P[1]+dy/n*k],q=pt(n+34),t=FIG[id].el.tool.children;
   for(const i of[0,1])t[i].setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(q[0])} ${f(q[1])}`);t[2].setAttribute('d',`M${f(c[0]-20)} ${c[1]+9}L${f(c[0]+8)} ${c[1]-9}L${f(c[0]+20)} ${c[1]-9}L${f(c[0]-6)} ${c[1]+9}z`);
   pose(id,{hip:[2+6*b,-79],lean:8+6*b,head:4,hf:pt(n-8),hb:pt(n+18),ff:[22,0],fb:[-20,-2]})}},
 plan(tl){const T=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);
  T({wa:1},1900,1500,'linear');T({ta:1},450,1500);T({ca:14},14000,1500,'linear');
  T({drive:1},4000,4200,'inOutSine');T({fl:1},3600,4200,'inOutSine');T({hoist:1},1500,7900);T({home:1},600,9400);
  T({chute:1},500,8300);T({pa:1},2300,8800,'linear');T({fa:1},2100,9000,'linear');
  T({wb:1},1700,9500,'linear');T({tb:1},450,9500);T({cb:6},6000,9500,'linear');T({fl:2},2200,10100,'inSine');
  T({pb:1},1700,10700,'linear');T({fb:1},1500,10900,'linear');T({wk:1},3000,12500,'linear')}};

/* ---------- 32: stress and resistance ---------- */
const SX0=112,SX1=608,CX=360,TOPY=232,BOT=292;
const crackPts=[[0,TOPY],[5,TOPY+11],[-4,TOPY+22],[4,TOPY+35],[-3,TOPY+47],[2,BOT]];
const arrow=(id,c)=>`<g id="xs-${id}"><path d="M-46 0H10" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M6 -15L30 0L6 15z" fill="${c}"/></g>`;
const shrink={n:'32',aspect:'720/540',
 label:'Animated illustration, concept only. A concrete slab shortens as it dries. The ground and neighboring pavement hold it back, so stress builds inside. When the stress passes the concrete’s resistance, a crack opens. Less shrinkage may lower the stress, and more tensile strength may raise the resistance. No values are shown.',
 start:{dry:0,sh:0,hold:0,st:0,rs:.56,cr:0,free:0,pull:0,ok:0},end:{dry:0,sh:0,hold:1,st:.36,rs:.8,cr:0,free:0,pull:.5,ok:1},
 caps:[[0,'As concrete dries, it shortens. Free to move, that’s all it would do'],[4200,'On a job, the ground and the pavement beside it hold the slab back'],[7400,'The slab can’t shorten, so stress builds. Past its resistance, it can crack'],[11400,'Less shrinkage may lower the stress'],[14200,'More tensile strength may raise the resistance'],[17000,'Cracking risk depends on both']],
 build(svg){const stones=(x0,x1,y0,y1,n,c)=>times(n,()=>{const r=rr(2,6);return`<ellipse cx="${f(rr(x0+6,x1-6))}" cy="${f(rr(y0+6,y1-6))}" rx="${f(r*1.2)}" ry="${f(r)}" fill="${c[Math.floor(rnd()*c.length)]}"/>`});
  const side=(x,w)=>`<path d="M${x} ${TOPY-4}h${w}V${BOT}h${-w}z" fill="#6F7B76"/><path d="M${x} ${TOPY-4}h${w}v8h${-w}z" fill="#93A09A"/>${stones(x,x+w,TOPY+4,BOT,12,['#5C6863','#87938D'])}`;
  this.el=mount(svg,'xb',`<rect width="720" height="380" fill="url(#xs-sky)"/>${cloud(170,92,.9)}${cloud(520,70,.7)}<path d="M0 196Q110 128 230 168T470 150T720 160V240H0z" fill="url(#xs-hill)"/>${[30,70,250,284,450,560].map((x,i)=>`<g transform="translate(${x} 232)">${firArt([96,70,84,58,76,62][i],['#5F8A6B','#35594A'])}</g>`).join('')}
<path d="M0 ${BOT}H720V380H0z" fill="url(#xs-soil)"/><path d="M0 ${BOT}H720V${BOT+30}H0z" fill="#A8977A"/>${stones(0,720,BOT,BOT+30,90,['#C5B694','#8B7B60','#D9CDB0'])}${stones(0,720,BOT+32,380,40,['#75654E','#4F4335'])}
${side(0,SX0)}${side(SX1,720-SX1)}
<g id="xs-teeth" fill="#123B32">${times(9,i=>`<path d="M${SX0+40+i*52} ${BOT+13}l9 -15l9 15z"/>`)}</g><g id="xs-locks" fill="#123B32"><path d="M${SX0-13} ${TOPY+8}h16v42h-16zM${SX1-3} ${TOPY+8}h16v42h-16z"/></g>
<g id="xs-slabg"><g id="xs-half0"></g><g id="xs-half1"></g></g><path id="xs-gap" fill="#2A2119"/>
<rect id="xs-ghost" x="${SX0}" y="${TOPY}" width="${SX1-SX0}" height="${BOT-TOPY}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/>
<g id="xs-vap" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round">${times(6,i=>`<path d="M${170+i*76} 0q-9 -12 0 -24t0 -24"/>`)}</g>
<g id="xs-in">${arrow('i0','#123B32')}${arrow('i1','#123B32')}</g><g id="xs-out">${arrow('o0','#B0451C')}${arrow('o1','#B0451C')}</g>
<g transform="translate(668 ${TOPY-3}) scale(.86)">${figure('w1',-1,{hat:1,skin:'s3',glasses:1,pants:'denim',belt:1,hair:'#2A1C14'})}</g>
<path d="M0 380H720V540H0z" fill="#F7F7F2"/><path d="M0 380H720" stroke="#0E2F28" stroke-width="5"/>
${text(24,430,'Stress',26,'#182523')}${text(24,500,'Resistance',26,'#182523')}<rect x="184" y="406" width="510" height="34" rx="6" fill="#E2E3DA"/><rect x="184" y="476" width="510" height="34" rx="6" fill="#E2E3DA"/>
<path id="xs-bs"/><path id="xs-br" fill="#2F665C"/><path id="xs-lim" stroke="#182523" stroke-width="4" stroke-dasharray="8 6"/>`);
  const half=(a,b,i)=>{let s='';for(let k=0;k<44;k++){const r=rr(2.4,7),x=rr(a+9,b-9),y=rr(TOPY+15,BOT-9);s+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r*1.15)}" ry="${f(r)}" fill="${['#7F8A85','#C3C9C2','#8C8674','#A9B0AA'][k%4]}"/>`}
   const mid=crackPts.map(p=>`${CX+p[0]} ${p[1]}`),o=i?`M${mid.join('L')}L${b} ${BOT}V${TOPY}z`:`M${mid.join('L')}L${a} ${BOT}V${TOPY}z`;return`<path d="${o}" fill="#A2ABA5" stroke="#A2ABA5"/>${s}<path d="M${a} ${TOPY}H${b}V${TOPY+7}H${a}z" fill="#D5DAD3" stroke="#D5DAD3" stroke-width=".8"/>`};
  this.el.half0.innerHTML=half(SX0,CX,0);this.el.half1.innerHTML=half(CX,SX1,1);wire(this.el,'w1')},
 draw(s){const e=this.el,k=1-.075*s.sh;e.slabg.setAttribute('transform',`translate(${CX} 0) scale(${k.toFixed(4)} 1) translate(${-CX} 0)`);
  const g=6*s.cr;place(e.half0,-g/2,0);place(e.half1,g/2,0);
  e.gap.setAttribute('d',s.cr<=0?'M0 0':`M${crackPts.map(p=>`${f(CX+p[0]-g/2-.5)} ${p[1]}`).join('L')}L${crackPts.slice().reverse().map(p=>`${f(CX+p[0]+g/2+.5)} ${p[1]}`).join('L')}z`);
  show(e.ghost,s.free);show(e.teeth,s.hold);show(e.locks,s.hold);show(e.vap,s.dry*.85);place(e.vap,0,TOPY-10-10*s.dry);
  show(e.in,s.free);const n=18*(1-s.sh);e.i0.setAttribute('transform',`translate(${f(196-n)} 262)`);e.i1.setAttribute('transform',`translate(${f(524+n)} 262) scale(-1 1)`);
  show(e.out,s.pull>0&&s.cr<=0?1:0);const o=.55+.6*s.pull;e.o0.setAttribute('transform',`translate(206 262) scale(${f(-o*10)/10} ${f(o*10)/10})`);e.o1.setAttribute('transform',`translate(514 262) scale(${f(o*10)/10})`);
  const bar=(x,y,w)=>w<.004?'M0 0':`M${x} ${y}h${f(510*w)}v34h${f(-510*w)}z`,over=s.st>s.rs;e.bs.setAttribute('d',bar(184,406,s.st));e.bs.setAttribute('fill',over?'#B0451C':'#D9925E');e.br.setAttribute('d',bar(184,476,s.rs));const x=f(184+510*s.rs);e.lim.setAttribute('d',`M${x} 396V514`);
  const w=s.hold*(s.ok?.4:1);pose('w1',{hip:[2,-79],lean:-3-7*w,head:4+12*w,hf:[-20-4*w,-92+6*w],hb:[-14,-84],ff:[-10,0],fb:[14,-2]})},
 plan(tl){const T=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);
  T({dry:1},900,500);T({free:1},500,900);T({sh:1},2300,1200);T({dry:0},700,3400);
  T({hold:1},700,4400);T({free:0},400,5100);T({sh:0},900,5100);T({pull:1},900,5500);T({st:.4},1500,5700);
  T({st:.72},2100,7700,'linear');T({cr:1},500,9000,'outQuad');
  T({cr:0},700,11300);T({ok:1},400,11300);T({st:.36},1700,11700);T({pull:.5},1500,11700);T({rs:.8},1700,14400);T({ok:1},900,17000)}};

/* ---------- 14R: three carbon boundaries ---------- */
const ico=(i,x,y,t,art,dy=54)=>`<g id="xs-i${i}"><g transform="translate(${x} ${y})">${art}</g>${text(x,y+dy,t,22,'#182523','text-anchor="middle"')}</g>`;
const barrel=`<path d="M-34 32L-24 6h7l-8 26zM34 32L24 6h-7l8 26z" fill="${G('steel')}"/><path d="M-30 -12L-16 -32L22 -22Q34 -4 22 12L-16 14z" fill="${G('lime')}"/><path d="M-30 -12L-16 -32L-14 14z" fill="#3B4643"/><path d="M0 -28Q-8 -8 0 13M12 -25Q6 -6 12 12" fill="none" stroke="${PAL.lime[2]}" stroke-width="3"/>`;
const carbon={n:'14R',aspect:'720/540',
 label:'Animated illustration of three nested accounting boundaries. State 1, cement. State 2, mixed concrete, adds aggregate, water, transport and batching. State 3, placed pavement, adds fibers, placement and curing. No carbon quantities are shown.',
 start:{b1:0,b2:0,b3:0,i0:0,i1:0,i2:0,i3:0,i4:0,i5:0,i6:0,i7:0,sl:0},end:{b1:1,b2:1,b3:1,i0:1,i1:1,i2:1,i3:1,i4:1,i5:1,i6:1,i7:1,sl:1},
 caps:[[0,'State 1 counts the cement alone'],[3000,'State 2 is the mixed concrete: aggregate, water, transport and batching are added'],[8000,'State 3 is the placed pavement: fibers, placement and curing are added'],[12200,'Each state includes everything inside its line. Quantities are still being reconciled']],
 build(svg){const box=(i,x,y,w,h,c,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${c}"/><rect id="xs-b${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="#123B32" stroke-width="6" pathLength="1" stroke-dasharray="1 1"/>`;
  const tag=(i,x,y,t,w)=>`${pill(x,y,w,38,'#123B32')}<circle cx="${x+22}" cy="${y+19}" r="13" fill="#BDEB73"/>${text(x+22,y+27,i,21,'#123B32','text-anchor="middle"')}${text(x+44,y+27.5,t,23,'#fff')}`;
  this.el=mount(svg,'xc',`<rect width="720" height="540" fill="#E8E7DF"/>${box(3,14,14,692,512,'#F7F7F2')}${box(2,30,30,458,344,'#E1EAD3')}${box(1,46,46,190,184,'#FFFFFF')}
${ico(0,141,110,'',`<g transform="translate(0 50)">${bag('cb',.98)}</g>`)}${tag(1,56,182,'Cement',146)}
${ico(1,302,102,'Aggregate',`<path d="M-46 30Q-30 2 -12 -14Q0 -26 14 -12Q34 6 46 30z" fill="#8C8674"/>${times(30,()=>{const u=rnd(),x=rr(-34,34)*(.35+.65*u);return`<ellipse cx="${f(x)}" cy="${f(-14+40*u)}" rx="${f(rr(4,7))}" ry="${f(rr(3,5))}" fill="${['#B7AE97','#6F6A5B','#D3CBB4','#9DA49F'][Math.floor(rnd()*4)]}"/>`})}`)}
${ico(2,420,102,'Water',drop(0,-4,2.15))}
${ico(3,302,238,'Batching',`<g transform="translate(0 -2)">${barrel}</g>`)}${ico(4,420,238,'Transport',`<g transform="translate(-1 30) scale(.29) translate(-199 0)">${A.truck('xs-ic','flat')}</g>`)}
${tag(2,46,322,'Mixed concrete',238)}
${ico(5,597,82,'Fibers',times(15,i=>{const a=rr(-1.3,1.3),x=rr(-26,26),y=rr(-20,20);return`<path d="M${f(x-19*Math.cos(a))} ${f(y-19*Math.sin(a))}q${f(rr(8,16))} ${f(rr(-6,6))} ${f(38*Math.cos(a))} ${f(38*Math.sin(a))}" fill="none" stroke="${['#5F958B','#2F665C','#8DBDB2'][i%3]}" stroke-width="3.4" stroke-linecap="round"/>`}))}
${ico(6,597,206,'Placement',`<path d="M-44 20H40L52 4H-32z" fill="url(#xs-slab)"/><path d="M-44 20H40V30H-44z" fill="url(#xs-form)"/><path d="M-22 14L20 8L26 -2L-14 4z" fill="${G('steel')}"/><path d="M2 5L16 -34" stroke="${PAL.wood[1]}" stroke-width="7" stroke-linecap="round"/>`)}
${ico(7,597,322,'Curing',`<path d="M-44 24H40V32H-44z" fill="url(#xs-form)"/><path d="M-50 22Q-46 2 -30 0H44Q56 4 50 22Q40 28 28 22T4 22T-20 22T-50 22z" fill="${G('navy')}"/><path d="M-34 4Q-30 14 -34 21M-10 2Q-6 12 -10 21M14 2Q18 12 14 21M36 3Q40 12 36 20" fill="none" stroke="${PAL.navy[2]}" stroke-width="2.4"/>`)}
<g id="xs-pave"><path d="M52 450H640L676 414H88z" fill="url(#xs-slab)"/><g stroke="#7E8782" stroke-width="1.4" opacity=".6">${times(42,i=>`<path d="M${60+i*14} 449L${95+i*14} 415"/>`)}</g><path d="M247 450L283 414M443 450L479 414" stroke="#4E5753" stroke-width="4"/><path d="M52 450H640V463H52z" fill="#87918B"/><path d="M640 450L676 414V427L640 463z" fill="#59645F"/></g>
${tag(3,40,474,'Placed pavement',252)}`)},
 draw(s){const e=this.el;for(const i of[1,2,3]){e['b'+i].setAttribute('stroke-dashoffset',(1-s['b'+i]).toFixed(3));e['b'+i].style.visibility=s['b'+i]>0?'':'hidden'}
  const C=[[141,120],[302,110],[420,110],[302,246],[420,246],[597,90],[597,214],[597,330]];C.forEach(([x,y],i)=>{const v=s['i'+i],k=.92+.08*v+.1*Math.sin(Math.PI*v);e['i'+i].setAttribute('opacity',f((.3+.7*v)*100)/100);e['i'+i].setAttribute('transform',`translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})`)});e.pave.setAttribute('opacity',f((.3+.7*s.sl)*100)/100)},
 plan(tl){const T=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);
  T({i0:1},600,500);T({b1:1},1500,900);
  [1,2,4,3].forEach((k,i)=>T({['i'+k]:1},600,3300+i*750));T({b2:1},1900,5900);
  [5,6,7].forEach((k,i)=>T({['i'+k]:1},600,8300+i*750));T({sl:1},900,9900);T({b3:1},2100,10300);T({sl:1},1200,13200)}};

/* ---------- players ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let lib;const anime=()=>lib||(lib=import(here+'../start-scene/vendor/anime.esm.min.js'));
const ICON={pause:'M2 1h3.5v12H2zM8.5 1H12v12H8.5z',play:'M3 1.5v11l9.5-5.5z',again:'M7 1.2V-1l4.2 3.4L7 5.8V3.4A3.9 3.9 0 1 0 10.9 7.3h2.2A6.1 6.1 0 1 1 7 1.2z'};
/* o: view to watch, button, start and end state, draw(state), plan(timeline), note(ms or null when finished).
   Players that share a group start by themselves one at a time, in order, and stop doing so once someone pauses one. */
function player(o){let tl=null,mode='wait',seen=false,near=false,going=false;const G=o.group;if(G)G.push(o);const s=o.s={...o.start};
 const paint=()=>o.draw(s),word={wait:'Play',run:'Pause',held:'Play',done:'Replay'};
 const mark=()=>{o.btn.hidden=false;o.btn.setAttribute('aria-label',`${word[mode]} animation${o.name?': '+o.name:''}`);const p=o.btn.querySelector('path');p.setAttribute('d',ICON[mode==='run'?'pause':mode==='done'?'again':'play']);if(o.word)o.word.textContent=word[mode]};
 const finish=()=>{Object.assign(s,o.end);paint();o.note(null);mode='done';going=false;mark();next()};
 /* a short wait, so cards that arrive together start in order */
 const next=()=>{if(!G)return;clearTimeout(G.t);G.t=setTimeout(()=>G.forEach(x=>x.auto()),200)};
 o.busy=()=>going&&seen;o.auto=()=>{if(mode==='wait'&&near&&!going&&!reduce.matches&&!(G&&(G.held||G.some(x=>x.busy()))))play()};
 const ready=()=>tl?Promise.resolve():anime().then(a=>{if(tl)return;Object.assign(s,o.start);tl=a.createTimeline({autoplay:false,onUpdate:t=>{paint();o.note(t.currentTime)},onComplete:finish});o.plan(tl)});
 const play=()=>{going=true;return ready().then(()=>{if(mode==='done'||mode==='wait'){tl.seek(0,true);Object.assign(s,o.start);paint();o.note(0);tl.restart()}else tl.resume();mode='run';mark();if(!seen)tl.pause()}).catch(()=>{finish();o.btn.hidden=true})};
 o.btn.addEventListener('click',()=>{if(mode==='run'){tl.pause();mode='held';going=false;if(G)G.held=true;mark()}else{seen=true;play()}});
 if(reduce.matches||!('IntersectionObserver'in window))finish();else{paint();o.note(0);mark()}
 if('IntersectionObserver'in window){
  new IntersectionObserver((es,io)=>{if(es.some(x=>x.isIntersecting)){io.disconnect();if(!reduce.matches)ready().catch(()=>{finish();o.btn.hidden=true})}},{rootMargin:'700px'}).observe(o.view);
  new IntersectionObserver(es=>{const r=es[es.length-1];seen=r.isIntersecting;near=r.intersectionRatio>=.55;if(mode==='run'&&tl)seen?tl.resume():tl.pause();G?next():o.auto()},{threshold:[0,.55]}).observe(o.view)}
 reduce.addEventListener('change',()=>{if(reduce.matches){if(tl)tl.pause();finish()}});
 addEventListener('beforeprint',()=>{if(tl)tl.pause();if(mode!=='done')finish()})}

/* products-3d/ uses the same player */
window.__obPlayer=player;

const BTN='<button class="pausebtn" type="button" hidden aria-label="Play animation"><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg></button>';
for(const sc of[routes,shrink,carbon]){const still=document.querySelector(`[data-explain="${sc.n}"] .obfig .obfig-btn`);if(!still)continue;
 const box=document.createElement('div');box.className='hs xs';box.innerHTML=`<div class="hs-view"><svg role="img" viewBox="0 0 720 540"></svg>${sc===routes?'<i class="ob-mark" aria-hidden="true"></i>':''/* the other two have words in that corner */}</div><div class="hs-cap"><p><span></span></p>${BTN}</div>`;
 const svg=box.querySelector('svg'),cap=box.querySelector('.hs-cap span');svg.setAttribute('aria-label',sc.label);sc.build(svg);still.replaceWith(box);
 let was=-1;sc.view=box.querySelector('.hs-view');sc.btn=box.querySelector('.pausebtn');
 sc.note=t=>{const i=t===null?sc.caps.length-1:sc.caps.reduce((a,c,k)=>t>=c[0]?k:a,0);if(i!==was){was=i;cap.textContent=sc.caps[i][1]}};
 player(sc)}

/* crew timeline: a marker runs along the reported times; every label and bar outline is there from the start */
const line=document.getElementById('timeline');
if(line){const MAX=190,END=180,rows=[...line.querySelectorAll('.row')].map(r=>{const i=r.querySelector('i'),g=i.cloneNode();g.classList.add('gh');i.before(g);const a=parseFloat(i.style.left)/100*MAX,w=parseFloat(i.style.width)/100*MAX;return{r,i,a,w}});
 const head=document.createElement('div');head.className='now';head.innerHTML='<b></b>';line.append(head);
 const bar=document.createElement('p');bar.className='tlbar';bar.innerHTML=`<span></span>`;bar.innerHTML=BTN;line.after(bar);const word=document.createElement('span');bar.querySelector('button').append(word);
 const tag=head.firstChild;
 player({view:line,btn:bar.querySelector('button'),word,start:{m:0,o:1},end:{m:END,o:0},note(){},
  draw(s){const m=s.m;head.style.left=`${(m/MAX*100).toFixed(2)}%`;head.style.opacity=s.o;tag.textContent=`${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')}`;
   for(const x of rows){const p=clamp((m-x.a)/x.w);x.i.style.clipPath=p>=1?'none':`inset(0 ${(100-100*p).toFixed(1)}% 0 0)`;x.r.classList.toggle('on',s.o>0&&m>=x.a&&m<=x.a+Math.max(x.w,9)&&m>0)}},
  plan(tl){tl.add(this.s,{m:END,duration:11000,ease:'linear'},700).add(this.s,{o:0,duration:500,ease:'linear'},12000)}})}

/* About: Develop, Make, Place, Finish light up once, in order */
const chain=document.querySelector('.pchain ol');
if(chain&&'IntersectionObserver'in window&&!reduce.matches)new IntersectionObserver((es,io)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();[...chain.children].forEach((li,i)=>{setTimeout(()=>li.classList.add('on'),500+i*1100);setTimeout(()=>li.classList.remove('on'),1600+i*1100)})}},{threshold:.6}).observe(chain);
})();
