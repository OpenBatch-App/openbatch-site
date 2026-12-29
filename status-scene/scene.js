/* Technology page, "What exists today, and what's planned": one picture per card.
   All six are drawn first as dashed plans. Only what is real then turns to full colour and moves: Science, the Phase I mobile
   production and, on the Intelligence card, the field scorecard alone. The planned cards stay as still outlines. When something
   ships, give its drawing a colour layer here and change its badge in src/pages/products.html.
   Plays once as the cards are reached, with pause and replay. Reduced motion, or no Anime.js, shows the finished pictures.
   Figures, landscape and colours come from home-scene/scene.js, the plant and buggy from capacity-scene/scene.js; timing is
   Anime.js 5 (MIT, start-scene/vendor/). Illustrations only: no strengths, times or carbon figures; the ratings are an example. */
(()=>{
const K=window.__obKit,grid=document.getElementById('statusCards'),home=document.querySelector('#homeScene defs');if(!K||!K.plant||!grid||!home)return;
const src=document.currentScript.src,{G,FIG,figure,pose}=K,reduce=matchMedia('(prefers-reduced-motion: reduce)');
const GY=398,TAU=2*Math.PI,H=210,GR=178,f=n=>Math.round(n*100)/100,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* the kit's ids start hs-; each use here gets its own prefix, and all share one copy of the gradients */
const own=(s,p)=>s.replaceAll('url(#hs-','url(#sx-').replaceAll('id="hs-',`id="${p}-`);
const defs=`<defs>${own(home.innerHTML,'sx')}<linearGradient id="sx-sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F9DA8"/><stop offset=".5" stop-color="#A9C7C5"/><stop offset=".85" stop-color="#F3E4C3"/></linearGradient><linearGradient id="sx-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9EFE6"/><stop offset="1" stop-color="#BFD0C6"/></linearGradient></defs>`;
/* k: how much the group is shrunk, so that plan lines keep one weight */
const at=(x,y,s,art,o='')=>`<g ${o} data-k="${f(1/s)}" style="--k:${f(1/s)}" transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const T=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
/* .c: colour layer only. .n: plan layer only */
const ground=`<path class="n" d="M8 ${GR}H352" fill="none"/>`;

/* ---------- Science: a mix design, a test and a publication ---------- */
const PRESS=[180,84];
const science=p=>own(`<g class="c"><path d="M0 0H360V${H}H0z" fill="url(#sx-wall)"/><path d="M0 0H150L60 ${GR}H0z" fill="#fff" opacity=".28"/><path d="M0 ${GR-6}H360V${GR+4}H0z" fill="#DDB37C"/><path d="M0 ${GR+4}H360V${H}H0z" fill="#8A6236"/><path d="M0 ${GR-6}H360" stroke="#F0CD9A" stroke-width="1.6"/><path d="M34 ${GR-2}h92l10 4H40zM138 ${GR-2}h96l12 4H146zM244 ${GR-2}h96l10 4H252z" fill="#4A3524" opacity=".32"/></g>${ground}
<g transform="rotate(-3 76 110)"><path d="M27 46H113V${GR-6}H27z" fill="#FFFEF8" stroke="#A7B2AB"/><path d="M27 46H113V64H27z" fill="#123B32"/>${T(31,59.5,'Test method','class="inv"')}${times(4,i=>`<path class="row" d="M40 ${80+i*21}H${[74,66,78,70][i]}" fill="none" stroke="#52635D" stroke-width="3" stroke-linecap="round"/><path class="row" d="M86 ${80+i*21}H${[100,97,100,95][i]}" fill="none" stroke="#4E8F2E" stroke-width="3" stroke-linecap="round"/>`)}</g>
<path d="M144 ${GR-6}V44H216V${GR-6}H204V58H156V${GR-6}z" fill="${G('paint')}"/><path d="M144 44H216V58H144z" fill="${G('paint')}"/><path class="c" d="M146 46H214" stroke="#A9D2C8" stroke-width="1.6"/><path d="M156 156H204V${GR-6}H156z" fill="${G('steel')}"/>
<g class="ram"><path d="M173 58H187V88H173z" fill="${G('steel')}"/><path d="M162 88H198V95H162z" fill="#59645F"/></g>
<path d="M165 108V154Q180 158 195 154V108z" fill="${G('conc')}"/><ellipse cx="180" cy="108" rx="15" ry="4" fill="#DADED8"/><path class="c crack" d="M184 111L177 122L185 131L176 141L181 154" fill="none" stroke="#3B4643" stroke-width="2.2" stroke-linejoin="round" pathLength="1"/>
<g class="c dust">${[[-22,0],[-17,5],[19,-2],[24,4]].map(([x,y])=>`<path d="M${180+x} ${148+y}l5 -3l3 4l-5 3z" fill="#8B938D"/>`).join('')}</g>
<g><path d="M250 158H334V${GR-6}H250z" fill="${G('paint')}"/><path d="M246 145H328V158H246z" fill="${G('white')}"/><path class="c" d="M254 163h12M250 150h14" stroke="#BDEB73" stroke-width="3"/>
<path d="M290 74Q270 62 246 70V140Q270 132 290 144z" fill="#FFFEF8" stroke="#A7B2AB"/><path d="M290 74Q310 62 334 70V140Q310 132 290 144z" fill="#F4F3EA" stroke="#A7B2AB"/>${times(4,i=>`<path class="c" d="M253 ${84+i*12}Q268 ${79+i*12} 283 ${87+i*12}" fill="none" stroke="#9BA8A1" stroke-width="2.4" stroke-linecap="round"/>`)}<path class="n" d="M253 90Q268 85 283 93M253 106Q268 101 283 109M253 122Q268 117 283 125" fill="none"/><path class="chart" d="M298 122L307 108L315 112L327 86" fill="none" stroke="#4E8F2E" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/><path class="c leaf" fill="#FFFEF8" stroke="#A7B2AB"/></g>`,p);

/* ---------- Mobile: the plant fills a buggy, the buggy fills the slab ---------- */
const SX0=226,SX1=330,SF=186,SB=164,SD=12;
/* the planned state is a dashed outline, so there the machines are a few plain shapes with the same proportions and moving parts */
const planned=p=>/p\d?$/.test(p),plantArt=(k,p)=>own(planned(p)?'<path d="M-50 -76H-42V0H-50zM128 -76H136V0H128z" fill="#fff"/><path d="M-66 -132H148L118 -80H-30z" fill="#fff"/><path d="M-22 -80H100V-42H-22z" fill="#fff"/><path d="M92 -34L172 -90L188 -76L104 -18z" fill="#fff"/>':K.plant(0),k);
const buggyArt=p=>own(planned(p)?'<path d="M-60 -26H52Q66 -24 66 -13T52 0H-60Q-74 -2 -74 -13T-60 -26z" fill="#fff"/><path d="M-76 -56H-18V-26H-76z" fill="#fff"/><path id="hs-tread" d="" fill="#fff"/><g id="hs-tub"><path id="hs-ld" d="M-22 -73Q22 -92 66 -73z" fill="#fff"/><path d="M-32 -73H76L52 -34H-8z" fill="#fff"/></g>':K.buggy,p);
const mobile=p=>`<g class="c"><path d="M0 0H360V${H}H0z" fill="url(#sx-sky2)"/><g transform="translate(-20 -22) scale(.6)">${own(K.peaks,p+'z')}</g><g transform="translate(-10 -34) scale(.6)">${own(K.hills,p+'z')}</g>${[[212,60],[236,44],[330,66],[349,48]].map(([x,h])=>`<g transform="translate(${x} 160)">${K.firArt(h,['#5F8A6B','#35594A'])}</g>`).join('')}<path d="M0 156H360V${H}H0z" fill="url(#sx-gnd)"/><path d="M0 162H360V171H0z" fill="#9C9078" opacity=".6"/></g>${ground}
${at(46,172,.62,plantArt(p,p))}<path class="c pour" fill="#9DA59F"/>
<g class="who">${at(0,0,.3,own(figure('sxm'+p,-1,{hat:1,skin:'s3',boots:'rubber',glove:'glove',belt:1,hair:'#2A1C14'}),p))}</g>
<path d="M${SX0} ${SF}H${SX1}L${SX1+SD} ${SB}H${SX0+SD}z" fill="#A59C85"/><path class="c" d="${times(6,i=>`M${SX0+8+i*17} ${SF}l${SD} ${SB-SF}`)}M${SX0+4} 178H${SX1+4}M${SX0+8} 171H${SX1+8}" stroke="#7E5A42" stroke-width="1.2" opacity=".8"/><path class="c wet" fill="#B3BBB4"/><path class="c heap" fill="#9BA39E"/>
<path class="c rake" fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/><path class="c rk2" fill="none" stroke="#3B4643" stroke-width="4" stroke-linecap="round"/>
<path d="M${SX0} ${SF}H${SX1}V${SF+7}H${SX0}z" fill="url(#sx-form)"/><path class="c" d="M${SX1} ${SF}L${SX1+SD} ${SB}V${SB+5}L${SX1} ${SF+7}z" fill="#735230"/>
<g class="bug">${at(0,0,.52,buggyArt(p))}</g><path class="c dump" fill="#9DA59F"/>`;

/* ---------- Intelligence: only the scorecard on the phone is real ---------- */
const RATE=[['Placing',4],['Screeding',3],['Finishing',4]],rx=i=>146+i*17;
const phone=`<g class="real"><path d="M136 12H224Q236 12 236 24V186Q236 198 224 198H136Q124 198 124 186V24Q124 12 136 12z" fill="#0B1412" stroke="#46655D" stroke-width="1.5"/><path d="M137 20H223Q229 20 229 26V184Q229 190 223 190H137Q131 190 131 184V26Q131 20 137 20z" fill="#F7F7F2"/><path class="c" d="M137 20H223Q229 20 229 26V46H131V26Q131 20 137 20z" fill="#123B32"/>${T(180,38,'Scorecard','class="b inv" text-anchor="middle"')}
${RATE.map(([t,v],r)=>`<g>${T(139,64+r*38,t)}${times(5,i=>`<circle cx="${rx(i)}" cy="${77+r*38}" r="6.4" fill="#fff" stroke="#8B958F" stroke-width="1.3"/>`)}<circle class="c pick" data-r="${r}" cx="${rx(v-1)}" cy="${77+r*38}" r="7.6" fill="#4E8F2E"/><path class="c tick" data-r="${r}" d="M${rx(v-1)-3.4} ${77+r*38}l2.6 2.8l4.6 -5.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}${T(180,181,'Example','class="c ex" text-anchor="middle"')}<circle class="c tap" r="11" fill="#BDEB73"/></g>`;
const ticket=(x,t)=>`<path d="M${x} 62H${x+78}V146l-6.5 6l-6.5 -6l-6.5 6l-6.5 -6l-6.5 6l-6.5 -6l-6.5 6l-6.5 -6l-6.5 6l-6.5 -6l-6.5 6l-6.5 -6z"/>`+T(x+39,80,t,'class="b" text-anchor="middle"');
const intel=()=>`<g class="n">${ticket(12,'Batch')}<path d="M24 94H78M24 108H66M24 122H74" fill="none"/>
<path d="M270 62H348V152H270z"/>${T(309,80,'Carbon','class="b" text-anchor="middle"')}<path d="M281 140V116H293V140zM303 140V104H315V140zM325 140V94H337V140z"/>
<path d="M92 107H122M238 107H268" fill="none"/></g>${phone}`;

/* ---------- planned: outlines only ---------- */
const premix=()=>`${ground}<path d="M64 98L70 ${GR-2}Q96 ${GR+4} 122 ${GR-2}L128 98z"/><ellipse cx="96" cy="97" rx="35" ry="7.5"/><path d="M62 101Q66 56 96 56T130 101" fill="none"/><path d="M76 118H116V152H76z"/>${T(96,140,'65 lb','class="b" text-anchor="middle"')}
<path d="M208 62Q200 108 207 158Q208 164 216 164H298Q306 164 307 158Q314 108 306 62Q257 50 208 62z"/><path d="M213 60Q215 28 228 28T240 56M274 56Q275 28 287 28T301 60" fill="none"/><path d="M222 84H292V124H222z"/>${T(257,109,'3,000 lb','class="b" text-anchor="middle"')}<path d="M200 164H314V169H200zM206 169H220V${GR}H206zM250 169H264V${GR}H250zM294 169H308V${GR}H294z"/>${T(96,200,'Pail','text-anchor="middle"')}${T(257,200,'Supersack','text-anchor="middle"')}`;
const training=p=>`${ground}<path d="M22 34H112V98H22zM40 98L30 ${GR}M94 98L104 ${GR}"/><path d="M34 82L52 62L66 72L98 48M34 48H60" fill="none"/>
<path d="M196 ${GR}L214 156H350L340 ${GR}z"/><path d="M203 170H343" fill="none"/>
${at(146,GR,.72,`<g transform="translate(0 ${-GY})">${own(figure('sxt'+p,1,{hat:1,skin:'s2',beard:1}),p)}</g>`)}<path class="pole" d="M226 104L300 163" fill="none"/><path d="M284 160L312 163L314 168L286 165z"/>
${at(212,GR,.72,`<g transform="translate(0 ${-GY})">${own(figure('sxl'+p,1,{hat:1,skin:'s5',cut:'long'}),p)}</g>`)}`;
const enterprise=p=>`${ground}<path d="M150 ${GR}V72H296V${GR}M150 72L162 62H308L296 72M308 62V${GR}M166 62V52H190V62M214 62V52H238V62M262 62V52H286V62"/><path d="M326 ${GR}V26M322 ${GR}V26H330V${GR}M292 32H352M326 18L296 32M326 18L350 32M302 32V50" fill="none"/>
${[196,104,12].map((x,i)=>at(x+26,GR-4,.33,plantArt(p+i,p))).join('')}`;

/* ---------- people ---------- */
const bind=(id,p,svg)=>{const q=s=>svg.querySelector(`#${p}-${id}${s}`);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')}};

/* ---------- moving parts: S runs from its start to its end, and the end is the finished picture ---------- */
const stream=(x,y0,y1,w,t)=>w<.2?'':`M${f(x-w)} ${y0}Q${f(x-w-1+Math.sin(t*19))} ${(y0+y1)/2} ${f(x-w*1.4)} ${y1}H${f(x+w*1.4)}Q${f(x+w+1+Math.sin(t*23))} ${(y0+y1)/2} ${f(x+w)} ${y0}z`;
const BUG=[150,190];
const CARDS={
 science:{art:science,ms:3900,start:{rows:0,ram:0,crack:0,leaf:0,chart:0},end:{rows:1,ram:1,crack:1,leaf:1,chart:1},
  plan(t,A){A({rows:1},1500,250,'linear');A({ram:.72},800,900,'inOut(2)');A({ram:1},500,1800,'in(2)');A({crack:1},350,2050,'linear');A({leaf:1},900,2350,'inOut(2)');A({chart:1},900,2950,'inOut(2)')},
  draw(g,s){g.all('.row').forEach((e,i)=>{const p=clamp(s.rows*8-i);e.style.opacity=p?1:0;e.style.strokeDasharray=`${f(40*p)} 99`});
   g.one('.ram').setAttribute('transform',`translate(0 ${f(mix(-14,10.5,s.ram))})`);g.one('.crack').style.strokeDasharray=`${s.crack} 2`;g.one('.crack').style.opacity=s.crack?1:0;g.one('.dust').setAttribute('opacity',s.crack);
   /* one page turns from right to left */
   const a=Math.cos(Math.PI*s.leaf),x=290+44*a,l=9*Math.sin(Math.PI*s.leaf),e=g.one('.leaf');e.setAttribute('d',s.leaf>0&&s.leaf<1?`M290 74Q${f(290+20*a)} ${f(62-l)} ${f(x)} ${f(70-l)}V${f(140-l)}Q${f(290+20*a)} ${f(132-l)} 290 144z`:'');
   g.one('.chart').style.strokeDasharray=`${s.chart} 2`;g.one('.chart').style.opacity=s.chart?1:0}},
 mobile:{art:mobile,ms:5600,start:{pour:0,ld:0,bug:BUG[0],tub:0,dump:0,slab:0,heap:0,t:0},end:{pour:0,ld:0,bug:BUG[0],tub:0,dump:0,slab:1,heap:0,t:0},
  ready(svg,p){bind('sxm'+p,p,svg)},
  plan(t,A){A({t:5.6},5600,0,'linear');A({pour:1},180,200);A({ld:1},1050,300,'linear');A({pour:0},180,1300);A({bug:BUG[1]},900,1550,'inOut(2)');A({tub:52},500,2450,'inOut(2)');A({dump:1},180,2650);A({ld:0},650,2650,'linear');A({heap:1},650,2700);A({dump:0},200,3250);A({tub:0},450,3400,'inOut(2)');A({slab:1},1700,3300,'inOut(2)');A({heap:0},1300,3700,'linear');A({bug:BUG[0]},900,3900,'inOut(2)')},
  draw(g,s,p){const b=s.bug,id='sxm'+p,k=.3;g.one('.bug').setAttribute('transform',`translate(${f(b)} 176)`);g.id('tread').setAttribute('stroke-dashoffset',f(-b*2));g.id('tub').setAttribute('transform',`rotate(${f(s.tub)} ${window.__obArt.TIP})`);g.id('ld').setAttribute('transform',`translate(0 ${f((1-s.ld)*17)})`);g.id('ld').setAttribute('opacity',s.ld>.03?1:0);
   g.one('.pour').setAttribute('d',stream(161,125,142,2*s.pour,s.t));g.one('.dump').setAttribute('d',s.dump>.05?`M${f(b+40)} 155Q${f(b+48)} 157 ${f(b+50)} 180h${f(9*s.dump)}Q${f(b+56)} 154 ${f(b+46)} 150z`:'');
   const x=mix(SX0,SX1,s.slab);g.one('.wet').setAttribute('d',s.slab>.01?`M${SX0} ${SF}H${f(x)}L${f(x+SD)} ${SB}H${SX0+SD}z`:'');const h=s.heap;g.one('.heap').setAttribute('d',h>.03?`M${SX0+4} ${SF-3}Q${SX0+14} ${f(SF-10-12*h)} ${SX0+28} ${f(SF-12-9*h)}T${SX0+52} ${SF-5}z`:'');
   const q=s.slab>0&&s.slab<1?Math.sin(TAU*s.t/.9):0,mx=mix(288,322,s.slab),hx=mx-8+2*q,hy=138,tx=mx-30+4*q,gx=mx/k,gy=168/k,to=(X,Y)=>[(X-mx)/k,GY+(Y-168)/k];
   g.one('.who').setAttribute('transform',`translate(${f(mx)} ${f(168-GY*k)})`);pose(id,{hip:[2*q,319],lean:8+4*q,head:4,hf:to(hx-4,hy+4),hb:to(hx+4,hy-3),ff:[-13,GY],fb:[13,GY-2]});
   g.one('.rake').setAttribute('d',`M${f(hx+8)} ${hy-7}L${f(tx)} 174`);g.one('.rk2').setAttribute('d',`M${f(tx-5)} 174.5h10`)}},
 intelligence:{art:intel,ms:3200,start:{r0:0,r1:0,r2:0,x:240,y:200,tap:0},end:{r0:1,r1:1,r2:1,x:240,y:200,tap:0},
  plan(t,A){A({tap:.55},200,200);RATE.forEach(([,v],r)=>{const w=350+r*900;A({x:rx(v-1),y:77+r*38},500,w,'inOut(2)');A({['r'+r]:1},350,w+520,'outBack(1.7)')});A({tap:0},250,3000-150)},
  draw(g,s){RATE.forEach(([,v],r)=>{const p=s['r'+r],e=g.all('.pick')[r],c=`${rx(v-1)}px ${77+r*38}px`;for(const o of[e,g.all('.tick')[r]]){o.style.transformOrigin=c;o.style.transform=`scale(${f(Math.max(0,p))})`}});const t=g.one('.tap');t.setAttribute('cx',f(s.x));t.setAttribute('cy',f(s.y));t.setAttribute('opacity',f(s.tap))}},
 premix:{art:premix},
 training:{art:training,ready(svg,p){
  bind('sxt'+p,p,svg);pose('sxt'+p,{hip:[0,317],lean:3,head:4,hf:[52,286],hb:[-6,322],ff:[12,GY],fb:[-10,GY]});
  bind('sxl'+p,p,svg);pose('sxl'+p,{hip:[0,318],lean:9,head:6,hf:[39,310],hb:[24,298],ff:[17,GY],fb:[-13,GY]})}},
 enterprise:{art:enterprise}};

/* ---------- build ---------- */
const NS='http://www.w3.org/2000/svg',cards=[...grid.children].map((box,i)=>{
 const c=CARDS[box.dataset.part],real=!!c.plan,svg=document.createElementNS(NS,'svg'),p='sx'+i;svg.setAttribute('viewBox',`0 0 360 ${H}`);svg.setAttribute('aria-hidden','true');
 svg.innerHTML=`${i?'':defs}<g class="sx-p">${c.art(p+'p')}</g>${real?`<clipPath id="${p}clip"><path/></clipPath><g class="sx-c" clip-path="url(#${p}clip)">${c.art(p+'c')}</g><path class="sx-edge" d="M0 0H360" stroke="#BDEB73" stroke-width="3"/>`:''}`;
 const view=box.querySelector('.art');view.prepend(svg);
 const layer=k=>{const root=svg.querySelector('.sx-'+k),pre=p+k,memo={};return root&&{one:s=>memo[s]||(memo[s]=root.querySelector(s)),all:s=>memo['*'+s]||(memo['*'+s]=[...root.querySelectorAll(s)]),id:s=>memo['#'+s]||(memo['#'+s]=root.querySelector(`#${pre}-${s}`)||root.querySelector(`[id^="${pre}-${s}"]`))}};
 const L={p:layer('p'),c:layer('c')};if(c.ready){c.ready(svg,p+'p');if(real)c.ready(svg,p+'c')}
 if(c.draw)c.draw(L.p,c.start,p+'p');
 return{box,c,real,svg,view,p,L,S:{plan:0,fill:0,...c.start},mode:'wait',seen:false,lines:null}});

/* plan lines: a dashed line that grows from its start. Dashes are 5 on, 4 off, in the drawing's own scale */
const lines=k=>k.lines||(k.lines=[...k.svg.querySelectorAll('.sx-p :is(path,rect,ellipse,circle)')].flatMap(e=>{if(getComputedStyle(e).display==='none'||e.closest('defs,.c')||!e.getAttribute('d')&&e.tagName==='path')return[];const g=e.closest('[data-k]'),q=g?+g.dataset.k:1,len=e.getTotalLength();
 /* shading lines and small parts of figures and machines would clutter a plan */
 if(g&&(e.hasAttribute('stroke')||e.parentNode.hasAttribute('fill')||len/q<26)){e.style.display='none';return[]}return[{e,k:q,len}]}));
function paint(k){const s=k.S,all=lines(k),n=all.length;
 all.forEach(({e,k:q,len},i)=>{const v=clamp(s.plan*1.7-.7*i/n);e.style.fillOpacity=v;if(v>=1){e.style.strokeDasharray=`${5*q} ${4*q}`;e.style.opacity=1;return}
  const d=v*len,m=Math.floor(d/(9*q)),rest=Math.min(5*q,d-m*9*q);e.style.opacity=v>0?1:0;e.style.strokeDasharray=`${5*q} ${4*q} `.repeat(m)+`${f(rest)} ${f(len*2+9)}`});
 k.svg.querySelectorAll('.sx-p text').forEach(e=>e.style.opacity=clamp(s.plan*3-2));
 if(!k.real)return;
 const y=f(H*(1-s.fill)),edge=k.svg.querySelector('.sx-edge');k.svg.querySelector(`#${k.p}clip path`).setAttribute('d',`M0 ${y}H360V${H}H0z`);edge.setAttribute('transform',`translate(0 ${y})`);edge.setAttribute('opacity',s.fill>0&&s.fill<1?1:0);
 k.box.classList.toggle('lit',s.fill>.5);if(s.fill>0)k.c.draw(k.L.c,s,k.p+'c')}
const finish=k=>{if(k.tl)k.tl.pause();k.tl=null;Object.assign(k.S,{plan:1,fill:1},k.c.end);k.mode='done';paint(k)};

/* ---------- play: plans are drawn as cards are reached; the real ones then take turns in colour ---------- */
let A=null,held=false;
const bar=document.createElement('div');bar.className='sx-bar';bar.innerHTML='<p>Full color is here today, or in pilot. Dashed outlines are planned.</p><button class="pausebtn" type="button" hidden><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg><span></span></button>';grid.before(bar);
const btn=bar.querySelector('button'),busy=k=>k.mode==='plan'||k.mode==='life';
const run=(k,mode,fill)=>{k.mode=mode;const t=k.tl=A.createTimeline({autoplay:false,onUpdate:()=>paint(k),onComplete:()=>{if(k.tl!==t)return;k.tl=null;if(mode==='plan'&&k.real){k.S.plan=1;k.mode='ready';paint(k)}else finish(k);step()}});fill(t,(o,ms,w,ease='out(2)')=>t.add(k.S,{...o,duration:ms,ease},w));t.init();t.play()};
function step(){
 if(A&&!held&&!reduce.matches){
  let i=0;for(const k of cards)if(k.mode==='wait'&&k.seen){const d=120*i++;run(k,'plan',(t,a)=>a({plan:1},1700,d,'inOut(2)'))}
  const next=cards.find(k=>k.mode==='ready'&&k.seen);
  if(next&&!cards.some(k=>k.mode==='life'&&k.seen))run(next,'life',(t,a)=>{a({fill:1},900,200,'inOut(2)');next.c.plan(t,(o,ms,w,e)=>a(o,ms,w+1100,e))})}
 const on=cards.some(k=>busy(k)&&k.seen)||cards.some(k=>k.mode==='ready'&&k.seen),word=held?'Play':on?'Pause':'Replay';
 btn.hidden=!A||reduce.matches;btn.querySelector('span').textContent=word;btn.setAttribute('aria-label',`${word} animation`);
 btn.querySelector('path').setAttribute('d',{Pause:'M2 1h3.5v12H2zM8.5 1H12v12H8.5z',Play:'M3 1.5v11l9.5-5.5z',Replay:'M7 1.2V-1L11 2.4L7 5.8V3.4A3.9 3.9 0 1 0 10.9 7.3H13A6 6 0 1 1 7 1.2z'}[word])}
const sync=()=>{for(const k of cards)if(k.tl)held||!k.seen?k.tl.pause():k.tl.play();step()};
btn.addEventListener('click',()=>{const again=btn.textContent.trim()==='Replay';if(again)for(const k of cards){if(k.tl)k.tl.pause();k.tl=null;Object.assign(k.S,{plan:0,fill:0},k.c.start);k.mode='wait';paint(k)}else held=!held;sync()});

grid.classList.add('sx-on');
const all=()=>{held=false;cards.forEach(finish);step()};
/* sizes of lines can only be read while the page is showing */
if(reduce.matches||!('IntersectionObserver'in window))all();
else{
 new IntersectionObserver((e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();import(new URL('../start-scene/vendor/anime.esm.min.js',src)).then(m=>{A=m;step()}).catch(all)},{rootMargin:'700px 0px'}).observe(grid);
 cards.forEach(paint);
 const io=new IntersectionObserver(e=>{for(const x of e)cards.find(k=>k.view===x.target).seen=x.intersectionRatio>=.3;sync()},{threshold:[0,.3]});cards.forEach(k=>io.observe(k.view))}
reduce.addEventListener('change',()=>{if(reduce.matches)all()});
addEventListener('beforeprint',all);
window.__obStatus={cards,finish:all,paint};
})();
