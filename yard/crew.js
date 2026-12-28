/* Home, "Help shape the future of concrete": one busy jobsite with six people on it, one for each way to take part. Pressing a person
   opens their card, and opening a card shows who it is for. Everyone keeps working at their own pace; the chosen person does more.
   Illustration only: these are not real people, products or documents. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,clamp,ease,times,show,at,words,own,defs,find,people,stand,land,turf,bag,truck,slabBase,forms,floatArt,reduce,clock,tween}from'./kit-first.js';
const P='yc',W=900,H=660;
/* where each person stands: x, ground y, size, and the middle of the picture when a phone moves in on them */
const WHO=[{x:112,y:404,s:.95,cx:190},{x:150,y:628,s:1.22,cx:200},{x:758,y:628,s:1.22,cx:724},{x:478,y:596,s:1.22,cx:470},{x:560,y:404,s:.95,cx:540},{x:712,y:404,s:.95,cx:748}];
const IDS=['ca','cb','cc','cd','ce','cf'],HAT={hat:1,glove:'glove'};

/* ---------- things around the site ---------- */
const plan=`<path d="M196 396L300 390L314 398H200z" fill="url(#hs-cast)"/><path d="M204 262h7v136h-7zM290 262h7v136h-7z" fill="${G('wood')}"/><path d="M190 232H310V322H190z" fill="#1B2825"/><path d="M194 236H306V318H194z" fill="#FDFCF6"/><path d="M194 236H306V256H194z" fill="${INK}"/>${words(202,250.6,12.5,'Next project')}<path d="M202 302L240 270H298L262 302z" fill="#CFE0D6" stroke="${INK}" stroke-width="1.6"/><path d="M221 302L259 270M236 302L274 270" stroke="${INK}" stroke-width="1" opacity=".6"/><path d="M202 310h64" stroke="#B4C2BA" stroke-width="2.4" stroke-linecap="round"/>`;
const flip=`<path d="M762 402L862 396L876 403H768z" fill="url(#hs-cast)"/><path d="M786 300L772 400M846 300L860 400M816 300V396" stroke="${PAL.wood[1]}" stroke-width="5" stroke-linecap="round"/><path d="M768 236H864V322H768z" fill="#1B2825"/><path d="M771 239H861V319H771z" fill="#FDFCF6"/><path d="M771 239H861V256H771z" fill="${LIME}"/>${words(816,251.4,10.4,'What we learned',INK,1)}<path id="hs-n0" d="M782 271h44" /><path id="hs-n1" d="M782 285h62"/><path id="hs-n2" d="M782 299h34"/>${[271,285,299].map(y=>`<circle cx="777" cy="${y}" r="2.4" fill="${INK}"/>`).join('')}`;
const pallet=`<path d="M190 628L366 618L386 628L200 636z" fill="url(#hs-cast)"/><path d="M196 612H342V618H196zM202 618h16v10h-16zM262 618h16v10h-16zM320 618h16v10h-16zM196 626H342v4H196z" fill="${G('wood')}"/><path d="M196 612H342" stroke="#F0CD9A" stroke-width="1.8"/>${[[222,612],[269,612],[316,612],[245,556],[292,556]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(1.16)">${bag}</g>`).join('')}`;
const lab=`<path d="M616 630L760 621L780 630L624 637z" fill="url(#hs-cast)"/><path d="M622 572h8v56h-8zM728 572h8v56h-8z" fill="${G('wood')}"/><path d="M612 562H746V573H612z" fill="${G('wood')}"/><path d="M612 562H746" stroke="#F0CD9A" stroke-width="2"/>${[628,654].map(x=>`<g transform="translate(${x} 562) scale(1.12)">${K.cylinder()}</g>`).join('')}<g transform="translate(698 562)"><path d="M-25 0h50v-4h-50z" fill="#59645F"/><path id="hs-slump" fill="#A8AFA9"/><g id="hs-cone"><path d="M-17 -4L-8 -40H8L17 -4z" fill="${G('steel')}"/><path d="M-8 -40H8" stroke="#fff" stroke-width="2"/><path d="M-15 -22h-6v6h7M15 -22h6v6h-7" fill="none" stroke="#6C7976" stroke-width="2.4"/></g></g>`;
const SX0=300,SX1=560,SF=560,SB=478,SD=62;
/* a building going up behind the trees, with a tower crane */
const beyond=`<g opacity=".9">${times(5,i=>`<path d="M${330+i*52} 322V214" stroke="#7E918B" stroke-width="5"/>`)}${[214,250,286].map(y=>`<path d="M326 ${y}H542" stroke="#7E918B" stroke-width="5"/>`).join('')}${times(4,i=>`<path d="M${330+i*52} 286l52 -36" stroke="#9AAAA4" stroke-width="2"/>`)}<path d="M326 250H382V286H326zM434 286H486V322H434z" fill="#C9CFC3" opacity=".8"/></g>
<path d="M452 214V14" stroke="#C99F58" stroke-width="9"/><path d="M447.6 322V14M456.4 322V14" stroke="#91703A" stroke-width="1.3"/>${times(13,i=>`<path d="M448 ${212-i*15}l8 -14" stroke="#91703A" stroke-width="1.4"/>`)}<path d="M376 14H664M452 -20L380 12M452 -20L620 12M452 -20V14" stroke="#C99F58" stroke-width="4" fill="none"/><path d="M376 24H664" stroke="#91703A" stroke-width="1.6"/>${times(20,i=>`<path d="M${460+i*10} 24l5 -10l5 10" stroke="#91703A" stroke-width="1.2" fill="none"/>`)}<path d="M372 14h30v22h-30z" fill="#6C7976"/><path d="M458 17h18v19h-18z" fill="${G('paint')}"/><path d="M462 20h10v8h-10z" fill="#BFE3E6"/><g id="hs-hook"><path id="hs-rope" stroke="#3B4643" stroke-width="1.8"/><path id="hs-beam" d="M-34 0H34" stroke="#59645F" stroke-width="7"/><path d="M-26 0L0 -16L26 0" stroke="#3B4643" stroke-width="1.4" fill="none"/></g>`;
const slab=`${slabBase(SX0,SX1,SF,SB,SD,31)}<path d="M${SX0} ${SF}H${SX1}L${SX1+SD} ${SB}H${SX0+SD}z" fill="url(#hs-slab)"/><path id="hs-shine" fill="none" stroke="#EEF2EC" stroke-width="2" stroke-linecap="round" opacity=".7"/>${forms(SX0,SX1,SF,SB,SD)}`;
const ring=i=>`<ellipse id="hs-ring${i}" cx="${WHO[i].x}" cy="${WHO[i].y+3}" rx="${f(48*WHO[i].s)}" ry="${f(10*WHO[i].s)}" fill="${LIME}" fill-opacity=".5" stroke="${LIME}" stroke-width="3"/>`;
const who=(i,o)=>`${ring(i)}<g id="hs-g${i}" transform="translate(${WHO[i].x} ${WHO[i].y}) scale(${WHO[i].s}) translate(0 ${-GY})">${figure(IDS[i],o.d,o)}<g id="hs-x${i}"></g></g>`;
/* a round marker over each head, so it is plain that people can be pressed */
const mark=(i,c)=>`<g id="hs-m${i}"><path d="M-6 13L0 21L6 13z" fill="#fff"/><circle r="15" fill="#fff" stroke="${INK}" stroke-width="2.4"/><g transform="translate(-9.6 -9.6) scale(.8)" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${c}</g></g>`;
const leaf='<path d="M-9 7C-10 -5 -1 -10 10 -10C10 1 5 9 -5 8M-11 11C-7 4 -2 0 4 -4" fill="none" stroke="#2F6B3C" stroke-width="2.4" stroke-linecap="round"/>';

export function start(root){
 const view=root.querySelector('.yd-view'),svg=view.querySelector('svg'),items=[...root.querySelectorAll('.yc-list>li')],icons=items.map(e=>e.querySelector('button svg').innerHTML);
 const art=`${land(W,43,[[20,118],[52,86],[318,92],[640,110],[668,80],[878,132]],-260).replace('<path d="M-300 322',beyond+'<path d="M-300 322')}<path d="M-300 420H1200V760H-300z" fill="#75694F" opacity=".22"/><path d="M-20 404Q440 392 940 408V424Q440 410 -20 420z" fill="#8D8673" opacity=".5"/>
 ${plan}${who(0,{d:1,...HAT,skin:'s2',top:'navy',sleeve:'navy',pants:'khaki',cut:'long',hair:'#1D1411'})}
 <g transform="translate(428 402) scale(1.16)">${truck(0)}</g>${who(4,{d:-1,...HAT,glove:0,skin:'s5',top:'teal',sleeve:'teal',pants:'denim',cut:'long',glasses:1,hair:'#8A4F2A'})}
 ${flip}${who(5,{d:1,...HAT,glove:0,skin:'s4',top:'rust',sleeve:'navy',pants:'pants',beard:1,hair:'#17110E'})}
 ${slab}<g id="hs-flt"></g>${who(3,{d:-1,...HAT,skin:'s1',belt:1,boots:'rubber',pants:'denim',hair:'#6B4526'})}
 ${pallet}${who(1,{d:1,...HAT,skin:'s3',pants:'navy',hair:'#2A1C14'})}
 ${lab}${who(2,{d:-1,skin:'s2',top:'coat',coat:1,sleeve:'coat',pants:'pants',cut:'long',glasses:1,glove:'nitrile',hair:'#1A120E'})}
 ${turf(-20,W+20,652,1.6,9)}${icons.map((c,i)=>mark(i,c)).join('')}${WHO.map((q,i)=>`<rect data-i="${i}" x="${f(q.x-58*q.s)}" y="${f(q.y-150*q.s)}" width="${f(116*q.s)}" height="${f(160*q.s)}" fill="transparent" style="cursor:pointer"/>`).join('')}`;
 svg.innerHTML=`<defs>${defs(P)}</defs>`+own(P,art);const el=find(svg,P);people(el,IDS);
 el.n0.parentNode.querySelectorAll('[id^="yc-n"]').forEach(e=>{e.setAttribute('stroke','#7F918A');e.setAttribute('stroke-width','3.4');e.setAttribute('stroke-linecap','round')});
 FIG.ca.el.tool.innerHTML='<path d="M-3 -34h9v44h-9z" fill="#fff" stroke="#A9B7B0"/><path d="M-3 -28h9M-3 4h9" stroke="#437778" stroke-width="2"/>';
 FIG.ce.el.tool.innerHTML=`<path d="M-24 -38h34v44h-34z" fill="#fff" stroke="#A9B7B0" stroke-width="1.2"/><path d="M-24 -38h34v10h-34z" fill="${LIME}"/>${words(-7,-30,8.5,'EPD',INK,1)}<path d="M-19 -21h24M-19 -15h18M-19 -9h22M-19 -3h12" stroke="#8FA097" stroke-width="2"/>`;
 FIG.cb.el.tool.innerHTML=own(P,`<g transform="translate(0 6) scale(.82)">${bag}</g>`);
 el.x5.innerHTML=`<g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round">${times(3,i=>`<path id="yc-say${i}" d="M${22+i*9} ${-(7+i*6)}Q${29+i*11} 0 ${22+i*9} ${7+i*6}"/>`)}</g>`;const say=[0,1,2].map(i=>svg.querySelector('#yc-say'+i));
 el.x4.innerHTML=`<g id="yc-lf"><circle r="19" fill="#fff" stroke="${INK}" stroke-opacity=".2"/>${leaf}</g>`;const lf=svg.querySelector('#yc-lf');

 const S={T:0,x:W/2,z:0},A=[0,0,0,0,0,0].map(v=>({v}));let shape=1.4,sel=0,cam=null;const phone=matchMedia('(max-width:820px)');
 function draw(){const T=S.T,w=(s,o=0)=>Math.sin(TAU*T/s+o),a=A.map(q=>q.v);
  WHO.forEach((q,i)=>{const r=el['ring'+i];show(r,a[i]>.02);r.setAttribute('opacity',a[i].toFixed(2));const hop=a[i]*2.5*w(1.6),top=q.y-[196,196,190,190,198,196][i]*q.s+hop;at(el['m'+i],q.x+(i===5?-4:0),top,1+.28*a[i]);el['m'+i].querySelector('circle').setAttribute('fill',a[i]>.5?LIME:'#fff');el['m'+i].querySelector('path').setAttribute('fill',a[i]>.5?LIME:'#fff')});
  /* owner: a rolled drawing under one arm, the other hand on the site plan */
  {const p=.35+.65*a[0],h=[-4,322];place(FIG.ca.el.tool,h[0]-2,h[1]+2,-62);stand('ca',0,{head:2*w(4)-3*a[0],lean:2+4*a[0],hf:[mix(26,62,p),mix(318,272,p)+3*a[0]*w(.9)],hb:h})}
  /* supplier: holds a sack out, higher when chosen */
  {const u=a[1],h=[30,mix(322,300,u)+2*u*w(1.4)];place(FIG.cb.el.tool,h[0]+4,h[1]+6,0);stand('cb',0,{lean:mix(4,-3,u),head:1.5*w(3.7,1)-2*u,hf:[h[0]-4,h[1]+2],hb:[h[0]-10,h[1]-6],hip:[0,312]})}
  /* lab: lifts the slump cone and lets the concrete settle; when idle, the cone rests */
  {const k=(T%5.2)/5.2,l=.25+.75*a[2],up=ease(clamp((k-.18)/.2))*ease(clamp((.92-k)/.16))*l,dr=ease(clamp((k-.24)/.2))*ease(clamp((.96-k)/.14))*l;at(el.cone,0,-34*up);const h=mix(36,23,dr),b=mix(16,21,dr);el.slump.setAttribute('d',`M${f(-b)} -4Q${f(-b+2)} ${f(-4-h*.6)} ${f(-8-2*dr)} ${f(-4-h)}Q0 ${f(-6-h)} ${f(8+2*dr)} ${f(-4-h)}Q${f(b-2)} ${f(-4-h*.6)} ${f(b)} -4z`);
   const q=[(698-758)/1.22+16,(562-628)/1.22+GY-20-28*up];stand('cc',0,{lean:-7,head:6+w(3.3),hf:[q[0],q[1]],hb:[q[0]+4,q[1]-3],hip:[2,312]})}
  /* finisher: the float runs out and back across the slab */
  {const k=.5-.5*Math.cos(TAU*T/mix(5.2,3.4,a[3]>.5?1:0)),fx=mix(424,346,k),fy=mix(534,524,k),hf=[mix(-24,-34,k),mix(320,314,k)],hb=[hf[0]+20,hf[1]-9],q=WHO[3],X=v=>q.x+v*q.s,Y=v=>q.y+(v-GY)*q.s;el.flt.innerHTML=own(P,floatArt([X(hb[0]+10),Y(hb[1]-5)],[fx,fy]));
   pose('cd',{hip:[mix(6,-4,k),313],lean:mix(-6,-15,k),head:3,hf,hb,ff:[-14,GY],fb:[16,GY-2]});el.shine.setAttribute('d',times(5,i=>`M${f(338+i*11)} ${546-i*14}H${f(mix(520,500,i/5)+i*14-20*(1-k))}`))}
  /* carbon: reads a declaration; a leaf appears when chosen */
  {const u=a[4],h=[-28,mix(312,290,u)+w(3)];place(FIG.ce.el.tool,h[0]+2,h[1]+10,0);stand('ce',0,{lean:-2,head:mix(-3,3,u)+2*w(2.6)*u,hf:[h[0]+8,h[1]+8],hb:[h[0]-8,h[1]+12]});show(lf,u>.02);at(lf,-62,232+2*w(2.2),Math.max(.01,u))}
  /* speaker: turns to the board and talks */
  {const u=.3+.7*a[5],g=w(1.7)*u;stand('cf',0,{lean:2,head:-3+2*w(1.1)*u,hf:[mix(30,52,u),mix(320,290,u)+8*g],hb:[-20,mix(330,316,u)-4*g]});say.forEach((e,i)=>{const o=a[5]*(.35+.65*clamp(w(1.2,-i*1.1)));e.setAttribute('opacity',o.toFixed(2));e.parentNode.setAttribute('transform',`translate(12 254)`)});for(let i=0;i<3;i++)el['n'+i].setAttribute('opacity',a[5]>.5?1:.8)}
  {const x=560+44*w(15),y=mix(96,150,.5+.5*w(11,1));at(el.hook,x,y);el.rope.setAttribute('d',`M0 ${f(24-y)}V-16`)}
  el.spin0.setAttribute('transform',`translate(${f(T*12%24)} 0)`);
  /* a phone moves in on the chosen person */
  const vw0=Math.max(W,H*shape),vw=mix(vw0,Math.max(450,360*shape),S.z),vh=vw/shape,cx=clamp(mix(W/2,S.x,S.z),vw/2-(vw0-W)/2,W-vw/2+(vw0-W)/2),low=WHO[sel].y>500;S.b??=H;const y1=mix(H,S.b,S.z);svg.setAttribute('viewBox',`${f(cx-vw/2)} ${f(y1-vh)} ${f(vw)} ${f(vh)}`)}

 const c=clock(view,d=>{S.T+=d},draw);
 function pick(i,user){sel=i;items.forEach((e,k)=>{const b=e.querySelector('button');e.classList.toggle('on',k===i);b.setAttribute('aria-expanded',k===i)});
  A.forEach((q,k)=>tween(q,{v:k===i?1:0},{duration:500,onUpdate:draw}));cam?.pause?.();cam=tween(S,{x:WHO[i].cx,b:WHO[i].y>500?H:452,z:phone.matches?1:0},{duration:900,onUpdate:draw})}
 items.forEach((e,i)=>{const b=e.querySelector('button');b.disabled=false;b.addEventListener('click',()=>pick(i,true))});
 svg.addEventListener('click',e=>{const i=e.target.dataset?.i;if(i!==undefined)pick(+i,true)});
 root.classList.add('js');Object.assign(S,{x:WHO[0].cx,b:452,z:phone.matches?1:0});A[0].v=1;pick(0);
 phone.addEventListener('change',()=>pick(sel));
 new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(w&&h){shape=w/h;draw()}}).observe(view);
 window.__obCrew={S,set:pick,clock:c}}
