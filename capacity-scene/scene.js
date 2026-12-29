/* Technology page, "Dedicated capacity where supply runs thin": the four points, played once in turn when the section is reached.
   The jobsite is on the left; the panel beside it explains each point with a small drawing. Choosing a point plays that one alone.
   This is a future direction, not a current offering: captions say "would", the scene is tagged as a concept, and the panel drawings
   carry no quantities. Figures, colours and trees come from home-scene/scene.js; the timelines use Anime.js 5
   (MIT, start-scene/vendor/). Every chapter also has a finished state, which is all that reduced motion shows. */
(()=>{
const K=window.__obKit,root=document.getElementById('capScene'),grid=document.getElementById('capPoints'),home=document.querySelector('#homeScene defs');if(!K||!home)return;
const src=document.currentScript.src,{PAL,G,FIG,figure,pose,place}=K;
const TAU=2*Math.PI,GY=398,f=n=>Math.round(n*10)/10;
let seed=57;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* the kit draws with ids that start hs-; they are renamed here because its own gradients are hidden with the home page */
const own=s=>s.replaceAll('hs-','dc-');

/* ---------- plant, buggy and tow truck are the shared true-scale drawings in scene-kit/kit.js ---------- */
const A0=window.__obArt,TOW=.95;
const plant=i=>A0.plantRig(i),buggy=A0.buggyRig();
/* the same truck chassis as everywhere else, with its deck empty, pulling a plant that rides on its own axle */
const tractor=i=>{let t=A0.truck('hs-tow'+i,'flat');for(const x of[26,71,116,161,206])t=t.replace(A0.bag(x+5,-52),'');return t.replace(/<path d="M\d+ -51L[^>]*stroke="#D8694A"[^>]*>/g,'')};
/* status-scene/ draws with the same plant and buggy */
Object.assign(K,{plant,buggy});
if(!root||!grid)return;/* the home page only needs the drawings above */
const view=root.querySelector('.dc-view'),svg=view.querySelector('svg'),art=root.querySelector('.dc-art'),cap=root.querySelector('.dc-cap'),btn=root.querySelector('.pausebtn'),cells=[...grid.children];

/* ---------- campus under construction ---------- */
const frame=times(5,i=>`<path d="M${1186+i*38} 316V226" stroke="#74847F" stroke-width="4"/>`)+[226,270].map(y=>`<path d="M1184 ${y}H1340" stroke="#74847F" stroke-width="4"/>`).join('')+times(4,i=>`<path d="M${1186+i*38} 270l38 -44" stroke="#8E9C97" stroke-width="1.6"/>`);
const campus=`<g><path d="M760 318V232H1150V318z" fill="#D9DDD2"/><path d="M1150 232l22 -8V314l-22 4z" fill="#9EABA4"/><path d="M760 232l22 -8H1172l-22 8z" fill="#EEF0E6"/><path d="M760 232H1150V238H760z" fill="#6F8E85"/>${times(9,i=>`<path d="M${776+i*42} 252h28v34h-28z" fill="#A9B6AF"/><path d="M${776+i*42} 260h28M${776+i*42} 268h28M${776+i*42} 276h28" stroke="#C9D1C9" stroke-width="2"/>`)}${times(6,i=>`<path d="M${800+i*58} 210h34v15h-34z" fill="#B7C1BA"/><path d="M${800+i*58} 210h34" stroke="#EEF0E6" stroke-width="2"/><ellipse cx="${817+i*58}" cy="210" rx="9" ry="2.4" fill="#7C8B85"/>`)}</g>${frame}
<path d="M1254 318V92" stroke="#C99F58" stroke-width="7"/><path d="M1250.6 318V92M1257.4 318V92" stroke="#91703A" stroke-width="1"/>${times(14,i=>`<path d="M1251 ${308-i*16}l6 -12" stroke="#91703A" stroke-width="1.3"/>`)}<path d="M1196 98H1420M1254 72L1200 96M1254 72L1410 96M1254 72V98" stroke="#C99F58" stroke-width="3.4" fill="none"/><path d="M1194 98h22v16h-22z" fill="#6C7976"/><path d="M1258 100h13v14h-13z" fill="#2F665C"/><g id="hs-hook"><path id="hs-rope" stroke="#3B4643" stroke-width="1.6"/><path id="hs-beam" stroke="#74847F" stroke-width="5"/></g>`;

/* ---------- slab: forms with a base at first, filled from the left ---------- */
const SF=388,SB=342,SD=28,X0=770,X1=1070,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${f(a)} ${SF}L${f(b)} ${SF}L${f(b+SD)} ${SB}L${f(a+SD)} ${SB}z`;
const base=times(150,()=>{const[x,y]=along(rr(X0,X1),rnd());return`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr(1,3))}" ry="${f(rr(.6,1.5))}" fill="${['#8D8673','#C9BFA4','#6F6A5B'][Math.floor(rnd()*3)]}"/>`});
const swirl=times(38,()=>{const u=rnd(),[x,y]=along(rr(X0,X1),u),w=rr(16,40);return`<path d="M${f(x-w/2)} ${f(y)}q${f(w/2)} -5 ${f(w)} 0" fill="none" stroke="${rnd()<.6?'#E8EBE4':'#7E8782'}" stroke-width="1.4" stroke-linecap="round" opacity="${f(rr(.3,.6))}"/>`});
const slab=`<path d="${quad(X0,X1)}" fill="#A59C85"/>${base}<path d="${times(9,i=>`M${X0+16+i*34} ${SF}l${SD} ${SB-SF}`)}M${X0+9} 374H${X1+9}M${X0+19} 357H${X1+19}" stroke="#7E5A42" stroke-width="1.8" opacity=".8"/>
<path id="hs-wet" fill="#B3BBB4"/><g clip-path="url(#hs-wetc)">${swirl}</g><path id="hs-heap" fill="#8B938D"/><path id="hs-heap2" fill="#B9C0BA"/>
<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${PAL.wood[2]}" stroke-width="3.4"/><path d="M${X0+SD} ${SB-1.6}H${X1+SD}" stroke="${PAL.wood[0]}" stroke-width="1.6"/><path d="M${X1} ${SF}L${X1+SD} ${SB}v9L${X1} ${SF+12}z" fill="${PAL.wood[2]}"/>`;
const forms=`<path d="M${X0} ${SF}H${X1}V${SF+12}H${X0}z" fill="url(#hs-form)"/><path d="M${X0} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="1.8"/>${times(5,i=>`<path d="M${X0+20+i*64} ${SF}h6v20h-6z" fill="${G('wood')}"/>`)}`;

const bench=`<path d="M1150 402L1262 393L1282 402L1160 408z" fill="url(#hs-cast)"/><path d="M1152 368h5v33h-5zM1246 368h5v33h-5z" fill="${G('wood')}"/><path d="M1144 362H1259V368H1144z" fill="${G('wood')}"/><path d="M1144 362H1259" stroke="#F0CD9A" stroke-width="1.6"/>${times(4,i=>`<g transform="translate(${1164+i*25} 362) scale(.92)">${K.cylinder()}<g id="hs-lab${i}"><path d="M-6.4 -22h12.8v12h-12.8z" fill="#FFFEF6" stroke="#A7B2AB" stroke-width=".7"/><path d="M-4 -18.4h8M-4 -15h8M-4 -12.4h4" stroke="#2F665C" stroke-width="1.3"/></g></g>`)}`;
const PINS=[['Cement',472,318],['Mixed concrete',592,214],['Placed pavement',884,300]];
const pin=(i,[t,x,y])=>{const w=t.length*8.1+42;return`<g id="hs-pin${i}"><path d="M${x} ${y+4}v${[14,20,58][i]}" stroke="#0E2F28" stroke-width="2"/><circle cx="${x}" cy="${y+[18,24,62][i]}" r="4" fill="#BDEB73" stroke="#0E2F28" stroke-width="2"/><rect x="${f(x-w/2)}" y="${y-22}" width="${f(w)}" height="28" rx="14" fill="#0E2F28"/><circle cx="${f(x-w/2+14)}" cy="${y-8}" r="9" fill="#BDEB73"/><text x="${f(x-w/2+14)}" y="${y-3.6}" text-anchor="middle" fill="#123B32">${i+1}</text><text x="${f(x-w/2+29)}" y="${y-3}" fill="#fff">${t}</text></g>`};

const trees=[];for(let x=-500;x<1700;x+=rr(52,170))if(x<700||x>1360)trees.push(`<g transform="translate(${f(x)} ${f(rr(308,314))})">${K.firArt(rr(64,128),['#5F8A6B','#35594A'])}</g>`);
const pebbles=times(210,()=>{const y=rr(338,424),r=rr(.7,1.9);return`<ellipse cx="${f(rr(-300,1600))}" cy="${f(y)}" rx="${f(r*1.4)}" ry="${f(r*.8)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".8"/>`});
const who=(id,d,o)=>`<g id="hs-${id}g">${figure(id,d,o)}</g>`;
svg.innerHTML=`<defs>${own(home.innerHTML)}<clipPath id="dc-wetc"><path id="dc-wetp"/></clipPath><linearGradient id="dc-sky2" x1="0" y1="0" x2=".1" y2="1"><stop offset="0" stop-color="#6F9DA8"/><stop offset=".5" stop-color="#A9C7C5"/><stop offset=".84" stop-color="#F3E4C3"/><stop offset="1" stop-color="#F6DDB0"/></linearGradient></defs>`+own(`<rect x="-900" y="-500" width="3000" height="840" fill="url(#dc-sky2)"/><g id="hs-l0"><circle cx="20" cy="150" r="230" fill="url(#hs-sun)"/><g id="hs-cl">${times(5,i=>K.cloud(-500+i*520,80+i%2*40,1.1)+K.cloud(-250+i*520,152,.8))}</g>${[-700,0,700,1400].map(x=>`<g transform="translate(${x} 0)">${K.peaks}</g>`).join('')}</g>
<g id="hs-l1">${times(5,i=>`<g transform="translate(${(i-2)*K.hillP} 0)">${K.hills}</g>`)}</g><g id="hs-l2">${times(4,i=>`<g transform="translate(${(i-1)*K.midP} 0)">${K.midBase}${K.mids.map(m=>m[1]).join('')}</g>`)}</g><rect x="-900" y="244" width="3000" height="74" fill="url(#hs-mist)"/>
${campus}${trees.join('')}<path d="M-900 306H2100V470H-900z" fill="url(#hs-gnd)"/><path d="M-900 319H2100V338H-900z" fill="#9C9078" opacity=".7"/><path d="M-900 324H2100M-900 333H2100" stroke="#7D735F" stroke-width="2.4" opacity=".45"/>${pebbles}
${[2,1,0].map(i=>`<g id="hs-tr${i}"><g transform="scale(${TOW})">${tractor(i)}</g></g>`).join('')}${[2,1,0].map(i=>A0.plantRig(i,{axle:1})).join('')}<path id="hs-pour" fill="#9DA59F"/>
${who('dm',-1,{hat:1,skin:'s3',boots:'rubber',glove:'glove',belt:1,hair:'#2A1C14'})}${slab}<path id="hs-rk1" stroke="#EAF0EE" stroke-width="3" stroke-linecap="round"/><path id="hs-rk2" fill="#3B4643"/>
<g id="hs-bug">${buggy}</g><path id="hs-dump" fill="#9DA59F"/>${who('do',1,{hat:1,skin:'s2',glove:'glove',pants:'navy',beard:1,hair:'#17110E'})}${forms}
<g transform="translate(440 122) scale(.7)">${K.sack(0,398)}</g>${bench}${who('dt',1,{hat:1,skin:'s5',top:'rust',sleeve:'teal',pants:'khaki',glove:'nitrile',glasses:1,hair:'#7A4A2A',cut:'long'})}${who('de',-1,{hat:1,skin:'s4',sleeve:'navy',pants:'denim',hair:'#15100E'})}
${times(26,()=>K.tuft(rr(-300,1600),rr(424,430),rr(.7,1.2),rnd()<.5?'#2C4A35':'#3A5D3F'))}<g class="dc-pins">${PINS.map((p,i)=>pin(i,p)).join('')}</g>`);
const el={};for(const e of svg.querySelectorAll('[id^=dc-]'))el[e.id.slice(3)]=e;
for(const id of['dm','do','dt','de'])FIG[id].el={root:el[id],t:el[id+'t'],hd:el[id+'hd'],ab:el[id+'ab'],af:el[id+'af'],lb:el[id+'lb'],lf:el[id+'lf'],hbe:el[id+'hb'],hfe:el[id+'hf'],fbe:el[id+'fb'],ffe:el[id+'ff'],sh:el[id+'sh'],tool:el[id+'tool']};
FIG.de.el.tool.innerHTML='<path d="M-13 -17L13 -14L10 16L-16 13z" fill="#1C2321"/><path d="M-10.4 -13.4L10.2 -11L7.6 12.4L-13 10z" fill="#CFE2DF"/><path d="M-7 -7l12 1.4M-7.6 -1l12 1.4M-8.2 5l8 1" stroke="#2F665C" stroke-width="2"/>';
const SC=.62;/* people beside plants and buildings */

/* ---------- panel drawings, 330 x 176 ---------- */
const T=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
const drop=(x,y,c)=>`<path class="${c}" d="M${x} ${y-9}C${x+5} ${y-3} ${x+5.4} ${y+3} ${x} ${y+3}C${x-5.4} ${y+3} ${x-5} ${y-3} ${x} ${y-9}z" fill="#3F8FB5"/>`;
const tick=(x,y,c='')=>`<g class="${c}"><circle cx="${x}" cy="${y}" r="8" fill="#BDEB73"/><path d="M${x-4} ${y}l3 3l5.4 -6" fill="none" stroke="#123B32" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
/* 1: an example run of days; each plant raises the line until it clears the tallest */
const DAY=[.34,.5,.42,.72,.96,.8,.62,.88,.46,.3],BY=150,BH=112,LV=[.36,.69,1.02],peak=4,bx=i=>12+i*24.6,ly=k=>f(BY-LV[k]*BH);
const c1=`${T(4,15,'Concrete needed each day','class="b"')}${DAY.map((v,i)=>`<rect class="db" x="${f(bx(i))}" y="${f(BY-v*BH)}" width="17" height="${f(v*BH)}" rx="2.5" fill="#E0A27C"/>${LV.map((l,k)=>{const lo=k?LV[k-1]:0,h=Math.min(v,l)-lo;return h>0?`<rect class="dg${k}" x="${f(bx(i))}" y="${f(BY-(lo+h)*BH)}" width="17" height="${f(h*BH+.6)}" ${v<=l?'rx="2.5"':''} fill="#4E8F2E"/>`:''}).join('')}`).join('')}<path d="M4 ${BY}H262" stroke="#8B958F" stroke-width="1.4"/>
${T(4,168,'Example schedule, day by day','class="m"')}${LV.map((l,k)=>`<g class="lv${k}"${k<2?' data-off':''}><path d="M4 ${ly(k)}H262" stroke="#123B32" stroke-width="2" stroke-dasharray="6 4"/>${T(268,ly(k)+4.5,k?`${k+1} plants`:'1 plant','class="b"')}</g>`).join('')}<g class="pk">${T(f(bx(peak)+8.5),f(BY-7),'peak','text-anchor="middle" transform="rotate(-90 '+f(bx(peak)+8.5)+' '+(BY-7)+') translate(22 4.4)" fill="#fff"')}</g>`;
/* 2: the same working time, spent two ways */
const c2=(()=>{const w=[14,316],y1=57,y2=134,bar=(y,a,b,c,k)=>`<path class="${k}" d="M${a} ${y}H${b}" stroke="${c}" stroke-width="18"/>`;
 const truck=`<g transform="translate(0 4) scale(.115)">${A0.truckIcon()}</g>`;
 return`${T(4,15,'Hauled from a distant plant','class="b"')}${drop(10,y1-19,'d1')}${T(20,y1-16,'water in','class="d1" fill="#2B6F90"')}<path d="M${w[0]-4} ${y1}H${w[1]+2}" stroke="#E3E5DC" stroke-width="18" stroke-linecap="round"/>${bar(y1,w[0],190,'#A9B1AB','r1')}${bar(y1,190,w[1],'#4E8F2E','g1')}${T(100,y1+4.5,'on the road','text-anchor="middle" class="r1t" fill="#182523"')}${T(254,y1+4.5,'left to place','text-anchor="middle" class="g1t" fill="#fff"')}<g class="tk" transform="translate(140 ${y1-13})">${truck}</g>
 <path d="M4 81H326" stroke="#D3D7CE"/><g class="l2">${T(4,100,'Batched beside the pour','class="b"')}${drop(10,y2-18,'d2')}${T(20,y2-15,'water in','class="d2" fill="#2B6F90"')}<path d="M${w[0]-4} ${y2}H${w[1]+2}" stroke="#E3E5DC" stroke-width="18" stroke-linecap="round"/>${bar(y2,w[0],26,'#A9B1AB','r2')}${bar(y2,26,w[1],'#4E8F2E','g2')}${T(171,y2+4.5,'left to place','text-anchor="middle" class="g2t" fill="#fff"')}</g>${T(4,168,'Bars show working time, not to scale','class="m"')}`})();
/* 3: each state includes the one before it. Equal blocks, because no quantities are shown */
const ST=[['Cement','the binder'],['Mixed concrete','+ aggregate, water, batching'],['Placed pavement','+ fibers, placing, curing']],SCOL=['#B0824C','#3F8FB5','#4E8F2E'];
const c3=`${[2,1].map(k=>`<g class="bk${k}"><path d="M${8+k*7} ${26-k*7}H${312+k*7}V${156-k*7}H${8+k*7}z" fill="#FFFEF8" stroke="#A7B2AB"/></g>`).join('')}<path d="M8 26H312V166H8z" fill="#FFFEF8" stroke="#8B958F"/><path d="M8 26H312V49H8z" fill="#123B32"/>${T(18,42,'Batch carbon record','class="b" fill="#fff"')}${T(303,42,'example','text-anchor="end" fill="#BDEB73"')}
${ST.map(([a,b],i)=>{const y=74+i*36;return`<g class="st${i}">${T(18,y,a,'class="b"')}${T(18,y+14,b,'class="m"')}</g>${times(i+1,k=>`<rect class="sq${i}" x="${218+k*29}" y="${y-13}" width="25" height="22" rx="4" fill="${SCOL[k]}"/>`)}${i?`<path d="M18 ${y-15.5}H302" stroke="#E3E5DC"/>`:''}`}).join('')}`;
/* 4: one record. Wetter aggregate brings more water, so less is added and the total holds */
const WX=128,WT=188,AG=[24,78];
const chip=(x,w,t,c)=>`<g class="${c}"><rect x="${x}" y="33" width="${w}" height="22" rx="11" fill="#E4EEE6" stroke="#2F665C"/>${T(x+w/2,48.4,t,'text-anchor="middle"')}</g>`;
const c4=`<path d="M4 4H326V172H4z" fill="#FFFEF8" stroke="#8B958F"/><path d="M4 4H326V25H4z" fill="#123B32"/>${T(14,19,'One batch, one record','class="b" fill="#fff"')}${T(317,19,'example','text-anchor="end" fill="#BDEB73"')}
<g class="r0">${T(14,48.4,'Traceability','class="b"')}</g><path class="ln" d="M150 44H280" stroke="#2F665C" stroke-width="2"/>${chip(116,56,'lots','k0')}${chip(188,56,'batch','k1')}${chip(260,56,'area','k2')}<path d="M14 65H316" stroke="#E3E5DC"/>
<g class="r1">${T(14,84,'Moisture','class="b"')}${T(14,100,'correction','class="b"')}</g><g class="mo"><rect x="${WX}" y="75" width="${WT}" height="20" rx="3" fill="#A9D3E6"/><rect class="ag" x="${WX}" y="75" width="${AG[1]}" height="20" rx="3" fill="#2B6F90"/><path d="M${WX+WT} 70V100" stroke="#123B32" stroke-width="2.4"/>${T(WX,111,'in aggregate','fill="#2B6F90"')}${T(WX+WT+2,111,'same total','text-anchor="end" class="m tw"')}${T(WX+WT-8,89.4,'added','text-anchor="end" fill="#123B32"')}</g><path d="M14 122H316" stroke="#E3E5DC"/>
<g class="r2">${T(14,144,'Test','class="b"')}${T(14,160,'records','class="b"')}</g>${[['Slump',104],['Air',182],['Strength',240]].map(([t,x],i)=>`${tick(x,147,'tk'+i)}<g class="tt${i}">${T(x+13,151.4,t)}</g>`).join('')}`;

/* ---------- four chapters ---------- */
const UX=[-154,126,406],OFF=-1100,BUG=[566,694];
/* px: plants, sp: chutes out, tr: tow trucks, bug/tub/ld/pour/dump: the buggy, fill: slab, pins and labels */
const ALL={u0:0,u1:0,u2:0,s0:1,s1:1,s2:1,t0:1500,t1:1500,t2:1500,bug:BUG[0],tub:0,ld:1,pour:0,dump:0,fill:X0,heap:0,pin0:0,pin1:0,pin2:0,lab:4,mw:0};
const CH=[
 {ms:9400,cam:[-250,930],card:c1,text:'A big project’s demand rises and falls. Mobile plants would be added until they can cover the busiest day.',from:{u0:OFF,u1:OFF,u2:OFF-150,s0:0,s1:0,s2:0,t0:0,t1:0,t2:0,ld:0,lab:0},to:{ld:0,lab:0}},
 {ms:9200,cam:[330,960],card:c2,text:'Working time starts when water goes in. Batched beside the pour, almost none of it would be spent on the road.',from:{ld:0,lab:0,fill:X0},to:{ld:0,lab:0,fill:850,heap:1,bug:BUG[1]}},
 {ms:8200,cam:[330,980],card:c3,text:'Each batch would get its own record in three states you can check. No reduction is claimed here.',from:{ld:0,fill:850,lab:0},to:{ld:0,fill:930,heap:1,pin0:1,pin1:1,pin2:1,lab:0,bug:BUG[1]}},
 {ms:9000,cam:[1010,1390],card:c4,text:'Where the materials came from, how water was corrected and how the concrete tested would sit in one record.',from:{ld:0,fill:X1,lab:0},to:{ld:0,fill:X1}}];
const S={...ALL,...CH[0].to,cx:0,cw:900};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let W=0,H=0,cur=0,A=null,tl=null,all=true,done=false,held=false,seen=false,started=false,clock=0,prev=0,raf=0;
const goal=()=>{const r=W/H||1.9,[a,b]=cur||r>1.6?CH[cur].cam:[-250,670],w=Math.max(b-a,r*(cur===3?170:cur?272:300));return{cx:(a+b)/2,cw:w}};
const stream=(x,y0,y1,w,t)=>`M${f(x-w)} ${y0}Q${f(x-w-1.5+Math.sin(t*19))} ${(y0+y1)/2} ${f(x-w*1.4)} ${y1}H${f(x+w*1.4)}Q${f(x+w+1.5+Math.sin(t*23))} ${(y0+y1)/2} ${f(x+w)} ${y0}z`;
const man=(id,x,y,p)=>{el[id+'g'].setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${SC}) translate(0 ${-GY})`);pose(id,p)};
const show2=(e,v)=>{e.style.display=v?'':'none'};
function draw(){
 if(!W)return;const r=W/H,h=S.cw/r,x0=S.cx-S.cw/2,t=reduce.matches?0:clock,n=Math.sin(TAU*t/3.4),m=Math.sin(TAU*t/4.3+1),off=S.cx-430;
 svg.setAttribute('viewBox',`${f(x0)} ${f(420-h)} ${f(S.cw)} ${f(h)}`);
 place(el.l0,off*.8,0);place(el.l1,off*.55,0);place(el.l2,off*.3,0);place(el.cl,(t*2.4)%520-260,0);
 for(let i=0;i<3;i++){const x=UX[i]+S['u'+i],s=S['s'+i];place(el['u'+i],x,330+(s<.02?Math.sin(x*.09)*.7:0));el['sp'+i].setAttribute('transform',`translate(112 -31) scale(${f(30+70*s)/100}) translate(-112 31)`);el['leg'+i].setAttribute('opacity',s>.05?1:0);{const d=S['t'+i],X=x+176+d;el['tr'+i].setAttribute('transform','translate(0 328)');show2(el['tr'+i],d<1490&&X<1700);if(d<1490)A0.drive('dc-tow'+i,X/TOW,t,{go:Math.abs(S['u'+i])>1||d>1?1:0,load:.2})}}
 /* crane */
 {const x=1330+26*Math.sin(TAU*t/15),y=176+10*Math.sin(TAU*t/11);el.rope.setAttribute('d',`M${f(x)} 98V${f(y-16)}L${f(x-22)} ${f(y)}M${f(x)} ${f(y-16)}L${f(x+22)} ${f(y)}`);el.rope.setAttribute('fill','none');el.beam.setAttribute('d',`M${f(x-28)} ${f(y)}h56`)}
 /* buggy and operator */
 const b=S.bug;place(el.bug,b,362);el.bug.setAttribute('transform',`translate(${f(b)} 362) scale(.86)`);el.tread.setAttribute('stroke-dashoffset',f(-b));
 el.tub.setAttribute('transform',`rotate(${f(S.tub)} ${A0.TIP})`);place(el.ld,0,(1-S.ld)*17);el.ld.setAttribute('opacity',S.ld>.03?1:0);
 el.pour.setAttribute('d',S.pour>.02?stream(592,256,298,4.4*S.pour,t):'');el.dump.setAttribute('d',S.dump>.02?`M${f(b+68)} 326Q${f(b+82)} 330 ${f(b+86)} 372h${f(16*S.dump)}Q${f(b+96)} 326 ${f(b+80)} 318z`:'');
 {const l=S.tub*.12;/* he rides on the platform at the back, hands on the controls */man('do',b-83,345,{hip:[0,318],lean:6+l,head:-2+m,hf:[24,320-S.tub*.1],hb:[22,325],ff:[8,GY],fb:[-8,GY-1]})}
 /* slab */
 const x=S.fill,wet=x>X0+1;el.wet.setAttribute('d',wet?`M${X0} ${SF}H${f(x)}Q${f(x+20)} ${(SF+SB)/2} ${f(x+SD)} ${SB}H${X0+SD}z`:'');el.wetp.setAttribute('d',quad(X0,Math.max(X0+.1,x)));
 const k=S.heap*(x<X1-4?1:0);for(const[e,q]of[['heap',1],['heap2',.72]])el[e].setAttribute('d',k>.02?`M${f(X0+4+22*(1-q))} ${f(SF-10-5*(1-q))}Q${X0+24} ${f(SF-22-20*k*q)} ${X0+48} ${f(SF-28-16*k*q)}T${f(X0+94-22*(1-q))} ${f(SF-14-6*(1-q))}Q${X0+52} ${SF-4} ${f(X0+4+22*(1-q))} ${f(SF-10-5*(1-q))}z`:'');
 /* mason behind the forms, pulling concrete along */
 {const mx=Math.min(X1+2,Math.max(X0+176,x+92)),q=S.mw,s=Math.sin(TAU*t/1.9)*q,hx=mx-26+5*s,hy=292,tx=Math.min(mx-62,Math.max(X0+96,x-2))+9*s,ty=366;
  man('dm',mx,344,{hip:[2*s,319],lean:8+4*s,head:4+m,hf:[(hx-8-mx)/SC,GY+(hy+7-344)/SC],hb:[(hx+7-mx)/SC,GY+(hy-5-344)/SC],ff:[-13,GY],fb:[13,GY-2]});
  el.rk1.setAttribute('d',`M${f(hx+15)} ${hy-13}L${f(tx)} ${ty}`);el.rk2.setAttribute('d',`M${f(tx-9)} ${ty-3}h17l3 7h-20z`)}
 /* testing */
 {const j=Math.min(3,Math.floor(S.lab)),fr=S.lab>=4?0:Math.sin(Math.PI*(S.lab%1)),lx=1164+j*25;
  man('dt',1128,400,{hip:[6,318],lean:7+3*fr,head:7+n,hf:[(1150-1128+(lx-1150)*fr)/SC*.92,GY+(350-400)/SC-4*fr],hb:[34,322],ff:[16,GY],fb:[-8,GY-2]});
  for(let i=0;i<4;i++)el['lab'+i].setAttribute('opacity',S.lab>i+.5?1:0);
  const q=[-28,296+.8*n];man('de',1316,401,{hip:[0,317],lean:2+.5*n,head:9+1.4*m,hb:[q[0]-3,q[1]+10],hf:[q[0]+12+2*n,q[1]+6],ff:[-12,GY],fb:[10,GY-2]});place(FIG.de.el.tool,q[0]-4,q[1],-6)}
 for(let i=0;i<3;i++){const v=S['pin'+i],p=PINS[i],y=p[2]+[18,24,62][i];el['pin'+i].setAttribute('opacity',f(Math.min(1,v*1.6)));el['pin'+i].setAttribute('transform',`translate(${p[1]} ${y}) scale(${f(100*(.6+.4*v))/100}) translate(${-p[1]} ${-y})`)}
 /* light and dust on top (scene-fx/fx.js), if it has loaded */
 window.__obFx?.capacity?.({now:t,left:x0,top:420-h,hv:h,sun:[20+off*.8-x0,150,1],bug:b,dump:S.dump,still:reduce.matches})}

/* ---------- timelines ---------- */
function cycle(t,at){/* fill the buggy, carry it a few steps, tip it, come back */
 t.add(S,{pour:1,duration:200},at).add(S,{ld:1,duration:1100,ease:'linear'},at+150).add(S,{pour:0,duration:200},at+1200)
 .add(S,{bug:BUG[1],duration:900,ease:'inOut(2)'},at+1450).add(S,{tub:52,duration:600,ease:'inOut(2)'},at+2350).add(S,{dump:1,duration:200},at+2550).add(S,{ld:0,duration:650,ease:'linear'},at+2550).add(S,{heap:1,duration:700},at+2700).add(S,{dump:0,duration:200},at+3150).add(S,{tub:0,duration:500,ease:'inOut(2)'},at+3300)}
function story(){
 const c=CH[cur],q=s=>[...art.querySelectorAll(s)],D=s=>A.svg.createDrawable(q(s));
 Object.assign(S,ALL,c.from);
 const t=A.createTimeline({autoplay:false,defaults:{ease:'out(3)',duration:550},onComplete:ended});
 const pop=(s,at,step=0)=>q(s).forEach((e,i)=>{e.style.transformBox='fill-box';e.style.transformOrigin='center';t.add(e,{opacity:[0,1],scale:[.6,1],ease:'outBack(1.7)'},at+i*step)});
 const fade=(s,at,o=[0,1])=>t.add(q(s),{opacity:o},at),draw=(s,at,ms,e='linear')=>t.add(D(s),{draw:['0 0','0 1'],duration:ms,ease:e},at);
 const grow=(s,at,step=0,ms=600)=>q(s).forEach((e,i)=>{e.style.transformBox='fill-box';e.style.transformOrigin='50% 100%';t.add(e,{scaleY:[0,1],duration:ms},at+i*step)});
 t.add(cells[cur].querySelector('i'),{scaleX:[0,1],duration:c.ms,ease:'linear'},0);
 t.add(cap,{opacity:[0,1],translateY:[8,0]},100);
 [()=>{grow('.db',200,60);
   [2,1,0].forEach((u,k)=>{const at=1000+k*1900;t.add(S,{['u'+u]:0,duration:1700,ease:'out(2)'},at-300).add(S,{['s'+u]:1,duration:600,ease:'inOut(2)'},at+1300).add(S,{['t'+u]:1500,duration:3000,ease:'in(2)'},at+1500);
    grow('.dg'+k,at+1450,25,500);fade('.lv'+k,at+1350);if(k)fade('.lv'+(k-1),at+1350,[1,0])});fade('.pk',6700)},
  ()=>{cycle(t,500);t.add(S,{fill:812,duration:900,ease:'inOut(2)'},3100).add(S,{bug:BUG[0],duration:900,ease:'inOut(2)'},4250);cycle(t,5000);t.add(S,{fill:850,duration:900,ease:'inOut(2)'},7550).add(S,{mw:1,duration:500},2900);
   pop('.d1',500);draw('.r1',800,2600);t.add(q('.tk'),{translateX:[8,140],translateY:[44,44],duration:2600,ease:'linear'},800);fade('.r1t',1700);draw('.g1',3400,900);fade('.g1t',3700);
   fade('.l2',4500,[.15,1]);pop('.d2',4800);draw('.r2',5100,250);draw('.g2',5350,1500);fade('.g2t',5900)},
  ()=>{t.add(S,{mw:1,duration:400},0);t.add(S,{pin0:1,ease:'outBack(1.7)'},700);fade('.st0',800);pop('.sq0',950);
   cycle(t,1500);t.add(S,{pin1:1,ease:'outBack(1.7)'},2300);fade('.st1',2400);pop('.sq1',2550,140);
   t.add(S,{fill:930,duration:1100,ease:'inOut(2)'},4200).add(S,{pin2:1,ease:'outBack(1.7)'},4700);fade('.st2',4800);pop('.sq2',4950,140);
   t.add(q('.bk1'),{opacity:[0,1],translateY:[7,0]},6200);t.add(q('.bk2'),{opacity:[0,1],translateY:[7,0]},6700)},
  ()=>{fade('.r0',500);pop('.k0',700);draw('.ln',900,1300,'inOut(2)');pop('.k1',1400);pop('.k2',2100);
   fade('.r1',2900);fade('.mo',3000);t.add(q('.ag'),{width:[AG[0],AG[1]],duration:1500,ease:'inOut(2)'},3800);fade('.tw',5000);
   fade('.r2',5700);[0,1,2].forEach(i=>{fade('.tt'+i,5900+i*650);pop('.tk'+i,6050+i*650)});t.add(S,{lab:4,duration:6200,ease:'linear'},700)}][cur]();
 t.call(()=>{},c.ms);t.init();return t}
function show(i,ms=1300){
 if(tl){tl.pause();tl=null}cur=i;done=false;const c=CH[i];
 cells.forEach((e,k)=>{e.classList.toggle('on',k===i);e.querySelector('button').setAttribute('aria-pressed',k===i);const p=e.querySelector('i');p.style.transform=k===i&&!(A&&!reduce.matches)?'none':''});
 art.innerHTML=c.card;art.querySelectorAll('[data-off]').forEach(e=>e.style.opacity=0);cap.textContent=c.text;cap.removeAttribute('style');
 Object.assign(S,ALL,c.to);
 if(A&&!reduce.matches){tl=story();A.animate(S,{...goal(),duration:ms,ease:'inOut(3)'});}else Object.assign(S,goal());
 run()}
function ended(){if(all&&cur<3)setTimeout(()=>{if(all&&done)next()},700);else all=false;done=true;if(all)return;run()}
const next=()=>{if(held||!seen){done=true;return}show(cur+1)};

/* ---------- play, pause, replay, reduced motion ---------- */
const live=()=>seen&&!held&&!document.hidden&&!reduce.matches&&!!A;
function loop(n){clock+=Math.min(.1,(n-prev)/1000);prev=n;draw();raf=requestAnimationFrame(loop)}
const ICON={pause:'M2 1h3.5v12H2zM8.5 1H12v12H8.5z',play:'M3 1.5v11l9.5-5.5z',again:'M7 1.2V-1L11 2.4L7 5.8V3.4A3.9 3.9 0 1 0 10.9 7.3H13A6 6 0 1 1 7 1.2z'};
function run(){cancelAnimationFrame(raf);raf=0;const over=done&&!all,on=live()&&!over;
 if(tl&&!done)on?tl.play():tl.pause();
 if(on&&done&&all&&cur<3){show(cur+1);return}
 if(on){prev=performance.now();raf=requestAnimationFrame(loop)}else draw();
 const k=over?'again':held?'play':'pause';btn.hidden=reduce.matches||!A;btn.querySelector('path').setAttribute('d',ICON[k]);btn.querySelector('span').textContent={again:'Replay',play:'Play',pause:'Pause'}[k];btn.setAttribute('aria-label',{again:'Replay animation',play:'Play animation',pause:'Pause animation'}[k])}
btn.addEventListener('click',()=>{if(done&&!all){all=true;held=false;show(0)}else{held=!held;run()}});
cells.forEach((c,i)=>{const b=c.querySelector('b');b.innerHTML=`<button type="button" aria-pressed="false">${b.textContent}</button>`;c.insertAdjacentHTML('beforeend','<i aria-hidden="true"></i>');b.firstChild.addEventListener('click',()=>{all=false;held=false;started=true;show(i);if(view.getBoundingClientRect().top<60)root.scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'})})});
document.addEventListener('visibilitychange',run);
const size=()=>{W=view.clientWidth;H=view.clientHeight};
new ResizeObserver(()=>{size();if(W){Object.assign(S,goal());draw()}}).observe(view);

root.hidden=false;grid.classList.add('dc-on');size();show(0);
const load=()=>A||reduce.matches?Promise.resolve():import(new URL('../start-scene/vendor/anime.esm.min.js',src)).then(m=>{A=m;begin();run()}).catch(()=>{});
function begin(){if(A&&seen&&!started&&!reduce.matches){started=true;show(0,1)}}
reduce.addEventListener('change',()=>{load();all=false;show(cur)});
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();load()}},{rootMargin:'700px 0px'}).observe(root);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;begin();run()},{threshold:.45}).observe(view);
window.__obCap={show(i){all=false;started=true;show(i)},seek(ms){held=true;run();if(tl){tl.seek(ms);Object.assign(S,goal());draw()}},get state(){return{cur,all,done,held,seen}}};
})();
