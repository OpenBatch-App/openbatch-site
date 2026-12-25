/* Field Research, "What we learned": a small picture for each of the four findings, and the list of what is still needed.
   The findings are written in index.html and stand alone without this script. The pictures play one after another, once, with the
   player in explain-scene/scene.js; with reduced motion the finished pictures are shown.
   Every figure, asterisk and caution is drawn from the first frame: only bars, tools and pages move, so no figure is ever seen
   without its mark. The strengths come from OB in index.html. Pages in the last picture never get a check mark while records are open.
   Figures, trees and colours come from home-scene/scene.js. */
(()=>{
const K=window.__obKit,player=window.__obPlayer,list=document.querySelector('#learned .learn'),home=document.querySelector('#homeScene defs');
const need=document.querySelector('#learned .needs');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

/* what is still needed: the line reaches each open ring once, and the rings stay open */
if(need&&'IntersectionObserver'in window&&!reduce.matches){need.classList.add('wait');
 new IntersectionObserver((es,io)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();need.classList.replace('wait','go')}},{threshold:.5}).observe(need)}

if(!K||!player||!list||!home)return;
const{PAL,G,FIG,figure,pose}=K,W=540,H=290;
/* the kit draws with ids that start hs-; they are renamed because its own gradients are hidden with the home page */
const own=s=>s.replaceAll('hs-','ln-');
const f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const text=(x,y,t,size,fill,o='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${o}>${t}</text>`;
const mid='text-anchor="middle"',MARK='#EE9A63';
const op=(e,v)=>e.setAttribute('opacity',f(clamp(v)*100)/100);

/* ---------- 1: familiar finishing, one mason and three tools ---------- */
const X0=150,X1=580,SF=262,SB=214,SK=40,MX=78,MY=268,MS=.95;
const quad=(a,b)=>`M${f(a)} ${SF}H${f(b)}L${f(b+SK)} ${SB}H${f(a+SK)}z`;
const STEPS=[['Float',16,84],['Edge',108,78],['Broom',194,96]];
const crew={note:'Illustration',name:'finishing with familiar tools',
 label:'Animated illustration. As the sun moves across the sky, one mason finishes a fresh slab with three familiar long-handled tools in turn: a float, an edger and a broom.',
 start:{x:0,k:0,fl:0,ed:0,br:0,sun:0},end:{x:0,k:3,fl:1,ed:1,br:1,sun:1},
 art(){return`<rect width="${W}" height="${H}" fill="url(#hs-sky)"/><circle id="hs-sun" r="21" fill="#FFF3CC"/>${K.cloud(420,58,.5)}
<path d="M0 176Q80 132 170 158T350 142T540 150V210H0z" fill="#93B0A4"/>${[18,150,186,300,352,392,470,522].map((x,i)=>`<g transform="translate(${x} 196)">${K.firArt([78,58,84,60,92,66,82,70][i],['#5F8A6B','#35594A'])}</g>`).join('')}
<path d="M0 194H${W}V${H}H0z" fill="#B3A889"/>${times(46,()=>`<ellipse cx="${f(rr(0,W))}" cy="${f(rr(200,H))}" rx="${f(rr(1,3))}" ry="1.2" fill="${rnd()<.5?'#978C70':'#CDC3A6'}"/>`)}
<path d="${quad(X0,X1)}" fill="#7F8984"/>${times(17,()=>{const u=rr(.1,.9),x=mix(X0,X1,rnd())+SK*u;return`<ellipse cx="${f(x)}" cy="${f(SF-(SF-SB)*u)}" rx="${f(rr(12,34))}" ry="${f(rr(1.6,3.6))}" fill="#C4DADB" opacity=".5"/>`})}
<path id="hs-fin" fill="#BEC5BE"/><clipPath id="hs-brc"><path id="hs-brp"/></clipPath><g clip-path="url(#hs-brc)">${times(15,i=>{const y=SF-2-i*3.2;return`<path d="M${X0} ${f(y)}H${W}" stroke="${i%2?'#EEF1EB':'#8B958F'}" stroke-width="1.3" opacity=".75"/>`})}</g>
<path d="M${X0+SK} ${SB}H${W}" stroke="${PAL.wood[2]}" stroke-width="3"/><path d="M${X0} ${SF}L${X0+SK} ${SB}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${X0-3} ${SF}H${W}V${SF+11}H${X0-3}z" fill="${G('wood')}"/><path d="M${X0-3} ${SF}H${W}" stroke="#F0CD9A" stroke-width="1.6"/><path id="hs-edge" stroke="#F7F9F4" stroke-width="4" stroke-linecap="round"/>
<g id="hs-t0"><path d="M-24 15H-2L24 -15H2z" fill="${G('steel')}" stroke="#59645F" stroke-width="1.2"/></g>
<g id="hs-t1"><path d="M-15 5H9L15 -5H-9z" fill="${G('steel')}" stroke="#59645F" stroke-width="1.2"/><path d="M-15 5H9v4H-15z" fill="#59645F"/></g>
<g id="hs-t2"><path d="M-19 21L15 -19l5 2L-14 25z" fill="#3B2B1C"/><path d="M-19 14L15 -26l6 0L-13 17z" fill="${G('wood')}"/></g>
<g transform="translate(${MX} ${MY}) scale(${MS})">${figure('ln1',1,{hat:1,glove:'glove',boots:'rubber',skin:'s2',pants:'denim',beard:1,hair:'#17110E'})}</g>
${STEPS.map(([t,x,w],i)=>`<g id="hs-c${i}"><rect x="${x}" y="14" width="${w}" height="36" rx="7"/>${text(x+w/2,39.5,t,22,'currentColor',mid)}</g>`).join('')}`},
 wire(el){const g=k=>el['ln1'+k];FIG.ln1.el={root:el.ln1,t:g('t'),hd:g('hd'),ab:g('ab'),af:g('af'),lb:g('lb'),lf:g('lf'),hbe:g('hb'),hfe:g('hf'),fbe:g('fb'),ffe:g('ff'),sh:g('sh'),tool:g('tool')};
  g('tool').innerHTML='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/>'},
 draw(s){const e=this.el,k=Math.min(2,Math.floor(s.k)),hx=mix(228,506,s.x),hy=k===1?257:238;
  e.sun.setAttribute('transform',`translate(${f(mix(320,500,s.sun))} ${f(78-34*Math.sin(Math.PI*mix(.15,.8,s.sun)))})`);
  const to=p=>mix(W+30,X0,p);
  e.fin.setAttribute('d',s.fl>0?quad(to(s.fl),X1):'M0 0');e.edge.setAttribute('d',s.ed>0?`M${f(to(s.ed))} ${SF-2}H${W}`:'M0 0');
  e.brp.setAttribute('d',s.br>0?quad(to(s.br),X1):'M0 0');
  for(const i of[0,1,2]){e['t'+i].style.display=i===k?'':'none';e['t'+i].setAttribute('transform',`translate(${f(hx)} ${hy})`);
   const on=s.k<3&&i===k,c=e['c'+i];c.firstChild.setAttribute('fill',on?'#BDEB73':'#123B32');c.setAttribute('color',on?'#123B32':'#FFFFFF')}
  const P=[(hx-MX)/MS,(hy-MY-3)/MS],hd=[mix(30,50,s.x),mix(-96,-95,s.x)],dx=hd[0]-P[0],dy=hd[1]-P[1],n=Math.hypot(dx,dy),at=q=>[P[0]+dx/n*q,P[1]+dy/n*q],b=at(424);
  for(const c of FIG.ln1.el.tool.children)c.setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(b[0])} ${f(b[1])}`);
  pose('ln1',{hip:[mix(0,10,s.x),-79],lean:mix(3,17,s.x),head:mix(5,-4,s.x),hf:at(n-8),hb:at(n+18),ff:[24,0],fb:[-20,-2]})},
 plan(tl){const T=(o,d,at,ease='inOutSine')=>tl.add(this.s,{...o,duration:d,ease},at);
  T({sun:1},10200,300,'linear');['fl','ed','br'].forEach((v,i)=>{const t=400+i*3400;T({x:1},1300,t);T({x:0},1700,t+1350);T({[v]:1},1700,t+1350);T({k:i+1},10,t+3150,'linear')})}};

/* ---------- 2: strength against the study target ---------- */
const psi=OB.phase1.results.filter(r=>/^strength-day-(7|28|59)$/.test(r.id)),DX=d=>66+d*7.15,BY=242,PY=v=>BY-v*.0405,CW=27,num=n=>n.toLocaleString('en-US');
const flagged=r=>r.status==='under review';
const tube=(x,y)=>`M${x-CW} ${f(y)}V${BY}A${CW} 7 0 0 0 ${x+CW} ${BY}V${f(y)}`;
const strength={note:'Reported results. * Under review. No laboratory report is on file yet for 59 days.',name:'strength by age',
 label:`Bar chart of reported compressive strength of fiber-free cylinders against a 4,000 psi study target: ${psi.map(r=>`${num(r.value)} psi${flagged(r)?' (under review)':''} at ${r.age_days} days`).join(', ')}.`,
 start:{day:0,b0:0,b1:0,b2:0},end:{day:59,b0:1,b1:1,b2:1},
 art(){return`<rect width="${W}" height="${H}" fill="#0E2F28"/><path d="M24 ${PY(4000)}H516" stroke="#F7F7F2" stroke-width="2.4" stroke-dasharray="9 7"/>${text(24,PY(4000)-12,'4,000 psi study target',21,'#F7F7F2')}
<path d="M24 ${BY}H516" stroke="#3C6A5F" stroke-width="3"/><path id="hs-run" stroke="#BDEB73" stroke-width="3"/>
${psi.map((r,i)=>{const x=f(DX(r.age_days)),y=PY(r.value),lx=i===2?516:x,a=i===2?'text-anchor="end"':mid;return`<path d="${tube(x,y)}M${x-CW} ${f(y)}A${CW} 7 0 0 1 ${x+CW} ${f(y)}A${CW} 7 0 0 1 ${x-CW} ${f(y)}" fill="none" stroke="${flagged(r)?MARK:'#A9BDB5'}" stroke-width="2" stroke-dasharray="${flagged(r)?'5 5':'none'}"/><path id="hs-b${i}" fill="${G('conc')}"/><ellipse id="hs-e${i}" cx="${x}" rx="${CW}" ry="7" fill="#DDE1DB"/>
${text(lx,f(y-13),`${num(r.value)} psi${flagged(r)?`<tspan fill="${MARK}">*</tspan>`:''}`,23,'#FFFFFF',a)}${text(x,277,`${r.age_days} days`,21,'#D3DED9',mid)}`}).join('')}<circle id="hs-dot" cy="${BY}" r="7" fill="#BDEB73" stroke="#0E2F28" stroke-width="2"/>`},
 draw(s){const e=this.el,x=DX(s.day);e.run.setAttribute('d',`M24 ${BY}H${f(x)}`);e.dot.setAttribute('cx',f(x));e.dot.style.display=s.day>0&&s.day<59?'':'none';
  psi.forEach((r,i)=>{const p=s['b'+i],bx=f(DX(r.age_days)),y=mix(BY,PY(r.value),p);e['b'+i].setAttribute('d',p>0?tube(bx,y)+'z':'M0 0');e['e'+i].setAttribute('cy',f(y));e['e'+i].style.display=p>0?'':'none'})},
 plan(tl){const T=(o,d,at,ease='linear')=>tl.add(this.s,{...o,duration:d,ease},at);let t=500,was=0;
  psi.forEach((r,i)=>{const d=(r.age_days-was)*62;T({day:r.age_days},d,t);t+=d;T({['b'+i]:1},1000,t,'outCubic');t+=1000;was=r.age_days})}};

/* ---------- 3: free shrinkage in a laboratory prism ---------- */
const PX=44,PL=282,PT=150,PH=54,shr=OB.phase1.results.find(r=>r.id==='shrinkage');
const prism={note:'Illustration. * Under review. Movement is enlarged so it can be seen.',name:'free shrinkage',
 label:`Animated illustration. A fiber-free laboratory prism dries and gets slightly shorter while a gauge follows its end. Reported value: ${shr.value}% (under review) at ${shr.age_days} days. The movement is enlarged. Beside it, a piece of pavement is marked: field cracking, not part of this test.`,
 start:{dry:0,sh:0},end:{dry:0,sh:1},
 art(){return`<rect width="${W}" height="${H}" fill="#E8EBE3"/><path d="M0 222H404V${H}H0z" fill="#C9CEC4"/><path d="M0 222H404" stroke="#fff" stroke-width="2.4"/>
${text(24,58,`${shr.value}%<tspan fill="#B15A26">*</tspan>`,46,'#123B32')}${text(222,58,`at ${shr.age_days} days`,22,'#182523')}${text(24,90,'Length change, lab prism',21,'#3F4F49')}
<g id="hs-vap" fill="none" stroke="#2F86B4" stroke-width="3.4" stroke-linecap="round">${times(5,i=>`<path d="M${78+i*52} 0q-7 -8 0 -16t0 -16"/>`)}</g>
<path d="M18 212H396V222H18z" fill="${G('steel')}"/><path d="M20 164H36V214H20z" fill="#59645F"/><path d="M36 173h9v8h-9z" fill="#3B4643"/>
<g id="hs-bar"><path d="M${PX} ${PT}H${PX+PL}V${PT+PH}H${PX}z" fill="${G('conc')}"/><path d="M${PX} ${PT}l9 -9H${PX+PL+9}l-9 9z" fill="#DDE1DB"/><path d="M${PX+PL} ${PT}l9 -9v${PH}l-9 9z" fill="#7B847E"/>${times(46,()=>`<ellipse cx="${f(rr(PX+7,PX+PL-7))}" cy="${f(rr(PT+7,PT+PH-6))}" rx="${f(rr(2,5))}" ry="${f(rr(1.6,3.4))}" fill="${['#7F8A85','#C3C9C2','#8C8674'][Math.floor(rnd()*3)]}"/>`)}</g>
<path d="M${PX} ${PT-9}H${PX+PL+9}V${PT+PH}H${PX}z" fill="none" stroke="#123B32" stroke-width="2" stroke-dasharray="6 5"/>
<path d="M58 206h14v7H58zM290 206h14v7h-14z" fill="#3B4643"/><path id="hs-pin" stroke="#3B4643" stroke-width="5"/>
<path d="M362 178V214" stroke="#59645F" stroke-width="10"/><circle cx="368" cy="173" r="29" fill="#123B32"/><circle cx="368" cy="173" r="23.5" fill="#FFFEF8"/>${times(12,i=>`<path d="M368 152v4" stroke="#52635D" stroke-width="2" transform="rotate(${i*30} 368 173)"/>`)}<path id="hs-hand" d="M368 178V156" stroke="#B0451C" stroke-width="3.4" stroke-linecap="round"/><circle cx="368" cy="173" r="3.6" fill="#123B32"/>
<path d="M24 259h34" stroke="#123B32" stroke-width="2.6" stroke-dasharray="6 5"/>${text(68,266,'Original length',20,'#182523')}
<rect x="404" width="136" height="${H}" fill="#123B32"/><g transform="translate(0 -30)"><path d="M414 128H536V140H414z" fill="#6C746F"/><path d="M414 128L452 66H574L536 128z" fill="#C3C9C2"/>${times(9,i=>`<path d="M${f(417+i*4.1)} ${f(123-i*6.7)}h130" stroke="${i%2?'#EEF1EB':'#929B95'}" stroke-width="1.3"/>`)}<path d="M482 128L520 66" stroke="#4E5753" stroke-width="3"/></g>
${['Field','cracking:','not part of','this test'].map((t,i)=>text(472,152+i*26+(i>1?10:0),t,20,i>1?'#F2B48A':'#fff',mid)).join('')}`},
 draw(s){const e=this.el,k=1-.075*s.sh,end=PX+PL*k;e.bar.setAttribute('transform',`translate(${PX} 0) scale(${k.toFixed(4)} 1) translate(${-PX} 0)`);
  e.pin.setAttribute('d',`M${f(end+4)} 177H342`);e.hand.setAttribute('transform',`rotate(${f(-110*s.sh)} 368 173)`);op(e.vap,s.dry*.8);e.vap.setAttribute('transform',`translate(0 ${f(136-6*s.sh)})`)},
 plan(tl){const T=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);T({dry:1},700,300);T({sh:1},3600,900,'outQuad');T({dry:0},800,4000)}};

/* ---------- 4: records still being checked ---------- */
const DOC=[['59-day','lab report'],['Production','tickets'],['Carbon','inventory']],CXS=[94,270,446];
const lines=(x,y,n,w)=>times(n,i=>`<path d="M${x} ${y+i*11}h${i%3===2?w*.6:w}" stroke="#A9B3AC" stroke-width="3.4" stroke-linecap="round"/>`);
const checks={note:'Illustration',name:'records being checked',
 label:'Animated illustration. A magnifying glass passes over three records: the 59-day laboratory report, the production tickets and the carbon inventory. All three stay marked as still open.',
 start:{m:0,a:0,p0:0,p1:0,p2:0},end:{m:3,a:0,p0:0,p1:0,p2:0},
 art(){const page=(i,a)=>`<g id="hs-d${i}">${a}</g>`;
  return`<rect width="${W}" height="${H}" fill="#DCE3D6"/><path d="M0 142H${W}V${H}H0z" fill="#C8D2C2"/>
${page(0,`<path d="M54 24H134V148H54z" fill="#FFFEF8" fill-opacity=".55" stroke="#52635D" stroke-width="2.4" stroke-dasharray="7 6"/>${lines(66,42,3,56)}<g transform="translate(94 134) scale(1.5)">${K.cylinder()}</g>`)}
${page(1,[[-7,'#E9E8DC'],[5,'#F3F2E8'],[0,'#FFFEF8']].map(([r,c],i)=>`<g transform="rotate(${r} 270 90)"><path d="M224 34H316V146H224z" fill="${c}" stroke="#A9B3AC" stroke-width="1.4"/>${i===2?`<path d="M224 34H316V54H224z" fill="#2F665C"/>${lines(236,70,6,68)}`:''}</g>`).join(''))}
${page(2,`<path d="M400 24H492V148H400z" fill="#FFFEF8" stroke="#A9B3AC" stroke-width="1.4"/><rect x="411" y="36" width="70" height="78" rx="5" fill="none" stroke="#2F665C" stroke-width="3"/><rect x="418" y="43" width="47" height="52" rx="4" fill="#E1EAD3" stroke="#2F665C" stroke-width="3"/><rect x="425" y="50" width="25" height="27" rx="3" fill="#fff" stroke="#2F665C" stroke-width="3"/>${lines(412,126,2,68)}`)}
${DOC.map((d,i)=>`${text(CXS[i],186,d[0],21,'#182523',mid)}${text(CXS[i],210,d[1],21,'#182523',mid)}<g><rect id="hs-s${i}" x="${CXS[i]-74}" y="228" width="148" height="38" rx="19" stroke="#B15A26" stroke-width="2"/><circle id="hs-r${i}" cx="${CXS[i]-54}" cy="247" r="7" fill="none" stroke="#B15A26" stroke-width="3.4"/>${text(CXS[i]+13,254.5,'Still open',21,'#7A3A14',mid)}</g>`).join('')}
<g id="hs-lens"><path d="M22 22L50 52" stroke="#3B2B1C" stroke-width="12" stroke-linecap="round"/><path d="M22 22L50 52" stroke="#8A6236" stroke-width="6" stroke-linecap="round"/><circle r="29" fill="#DDF1F2" fill-opacity=".42" stroke="#123B32" stroke-width="6"/><path d="M-17 -8Q-12 -19 0 -20" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>`},
 draw(s){const e=this.el,m=s.m,i=Math.min(2,Math.floor(m)),p=[...CXS,600],w=.5-.5*Math.cos(Math.PI*clamp((m-i-.62)/.38));
  /* over each page the glass reads down; then it moves on, and at the end it leaves the picture */
  const q=clamp((m-i)/.62),x=mix(p[i],i===2?620:p[i+1],w)+14*Math.sin(q*2*Math.PI*1.5)*(1-w),y=mix(mix(56,116,q),i===2?100:56,w);
  e.lens.setAttribute('transform',`translate(${f(m<=0?CXS[0]:x)} ${f(m<=0?56:y)})`);op(e.lens,s.a);
  for(const n of[0,1,2]){const v=s['p'+n];e['d'+n].setAttribute('transform',`translate(0 ${f(-6*v)})`);e['s'+n].setAttribute('fill',v>.5?'#FFE3CC':'#FFFEF8');e['r'+n].setAttribute('r',f(7+2*v))}},
 plan(tl){const T=(o,d,at,ease='linear')=>tl.add(this.s,{...o,duration:d,ease},at);T({a:1},400,200);T({m:3},7200,600);
  [0,1,2].forEach(i=>{const t=600+i*2400;T({['p'+i]:1},350,t,'inOutQuad');T({['p'+i]:0},350,t+1600,'inOutQuad')});T({a:0},300,7500)}};

/* ---------- put each picture above its finding ---------- */
const BTN='<button class="pausebtn" type="button" hidden aria-label="Play animation"><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg></button>';
const group=[];list.classList.add('ln');
[crew,strength,prism,checks].forEach((sc,i)=>{const li=list.children[i],box=document.createElement('div');box.className='ln-pic';
 box.innerHTML=`<svg role="img" viewBox="0 0 ${W} ${H}"></svg><div class="ln-bar"><small>${sc.note}</small>${BTN}</div>`;
 const svg=box.firstChild;svg.setAttribute('aria-label',sc.label);svg.innerHTML=own((i?'':`<defs>${home.innerHTML}</defs>`)+sc.art());
 sc.el={};for(const e of svg.querySelectorAll('[id^="ln-"]'))sc.el[e.id.slice(3)]=e;if(sc.wire)sc.wire(sc.el);
 li.prepend(box);sc.view=svg;sc.btn=box.querySelector('button');sc.note=()=>{};sc.group=group;player(sc)});
})();
