/* Home page, "Rethinking concrete production": three small pictures of one idea, left to right. A truck brings the ingredients,
   a mobile plant makes the concrete at the job, and a crew places it. Each picture is its own SVG above its own step, so the
   phone shows them one under another. People come from scene-kit/kit.js, the plant and buggy from capacity-scene/scene.js, and the
   truck is the flatbed from explain-scene/routes.js. Illustration only: no quantities, distances or results are shown.
   Reduced motion shows the finished picture, still. */
(()=>{
const root=document.getElementById('moveScene'),K=window.__obKitFirst,art=window.__obArt;if(!root||!K||!K.plant||!K.defs||!art)return;
const{PAL,G}=K,{FIG,figure,pose}=art.people('ms'),{grip,clasp}=art,views=[...root.querySelectorAll('.mvs-view>svg')],btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=398,W=480,f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),own=s=>s.replaceAll('hs-','ms-');
let seed=19;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const smooth=p=>p*p*(3-2*p);
function at(k,t){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*smooth((t-a[0])/(b[0]-a[0]))}return k[k.length-1][1]}

/* ---------- land and sky, shared by the three ---------- */
const PER=720;
const firs=times(9,i=>`<g transform="translate(${f(i*80+rr(0,46))} ${f(rr(307,313))})">${K.firArt(rr(56,118),['#5F8A6B','#35594A'])}</g>`);
const land=(x,trees)=>`<path d="M-40 60H520V330H-40z" fill="url(#hs-sky)"/><g class="ms-pk"><g transform="translate(${x} 0)">${K.peaks}</g></g><g class="ms-hl"><g transform="translate(${x*.6} 0)">${K.hills}</g><g transform="translate(${x*.6+K.hillP} 0)">${K.hills}</g></g><g class="ms-fr">${trees}</g><path d="M-40 306H520V450H-40z" fill="url(#hs-gnd)"/>`;
const pebbles=times(60,()=>{const r=rr(.8,2);return`<ellipse cx="${f(rr(0,W))}" cy="${f(rr(340,428))}" rx="${f(r*1.4)}" ry="${f(r*.8)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".8"/>`});
/* a bulk sack standing on the ground at 0, 0, with its contents on the label */
const sack=(name,sw)=>`<path d="M-24 -76q-1 -18 8 -19q8 0 10 18M7 -77q2 -18 10 -18q8 0 8 19" fill="none" stroke="#C9A24E" stroke-width="3"/><path d="M-32 -77Q-38 -38 -33 -5Q-32 0 -26 0H26Q32 0 33 -5Q38 -38 32 -77Q0 -84 -32 -77z" fill="${G('white')}"/><path d="M-32 -77Q-14 -69 0 -76T32 -77M-27 -72Q-31 -38 -27 -8M27 -72Q31 -40 27 -8" fill="none" stroke="#A9AEA3" stroke-width="1.4"/><rect x="-31" y="-55" width="62" height="26" rx="3" fill="${sw}"/><text y="-37" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="14" fill="#fff">${name}</text>`;

/* ---------- 1: the truck, drawn twice the size it has in explain-scene/routes.js ---------- */
const wheel=(i,x)=>`<g transform="translate(${x} -13)"><circle r="13" fill="#171D1B"/><circle r="11.4" fill="none" stroke="#3A4441" stroke-width="1.6"/><g id="hs-w${i}"><circle r="7" fill="${G('steel')}"/>${times(5,k=>`<circle cy="-4.6" r="1" fill="#3B4643" transform="rotate(${k*72})"/>`)}<circle r="2.2" fill="#3B4643"/></g></g>`;
const truck=`<path d="M-88 0Q0 -8 92 -1Q104 4 84 5H-88z" fill="url(#hs-cast)"/><path d="M-84 -30H34V-22H-84z" fill="${G('steel')}"/><path d="M-84 -22H76V-15H-84z" fill="#26302D"/>${wheel(0,-60)}${wheel(1,-30)}${wheel(2,56)}
<path d="M30 -58h4v30h-4z" fill="${G('steel')}"/><path d="M36 -72Q36 -76 40 -76H60Q65 -76 68 -70L76 -48Q80 -47 80 -42V-20H36z" fill="${G('paint')}"/><path d="M53 -70H61L69 -50H53z" fill="#BFE3E6"/><path d="M53 -70h8l3 7l-9 12h-2z" fill="#fff" opacity=".5"/><path d="M75 -36h5v7h-5z" fill="#FFF3CC"/>${K.magnet(44,-47,17,1)}<path d="M36 -28H80" stroke="${PAL.paint[2]}" stroke-width="1.6"/>`;
const one=land(-60,`<g id="hs-trees">${[0,1].map(i=>`<g transform="translate(${i*PER} 0)">${firs}</g>`).join('')}</g>`)+
 `<path d="M-40 352H520V424H-40z" fill="#59625E"/><path d="M-40 352H520M-40 424H520" stroke="#D9D0B8" stroke-width="3"/><path id="hs-dash" d="M-120 411H600" stroke="#F1EFE6" stroke-width="4" stroke-dasharray="44 36"/>
<g id="hs-truck" transform="translate(236 398)"><g transform="scale(2)">${truck}</g>${[['Cement','#123B32'],['Sand','#91703A'],['Stone','#4F5B57']].map(([n,c],i)=>`<g transform="translate(${-130+i*76} -60)">${sack(n,c)}</g>`).join('')}<path d="M-166 -62H66" stroke="#F4F7F5" stroke-width="3"/></g>`;

/* ---------- 2: the plant fills a buggy ---------- */
const PX=128,PS=1.12,BS=.96,BX=322;
const two=land(-250,`<g transform="translate(-150 0)">${firs}</g>`)+pebbles+
 `<g transform="translate(48 384)">${sack('Cement','#123B32')}</g><g transform="translate(${PX} 396) scale(${PS})"><g id="hs-shake">${K.plant(0)}<path id="hs-belt" d="M121 -71L173 -129" stroke="#66736E" stroke-width="5" stroke-dasharray="5 7"/></g></g>
<path id="hs-stream" fill="#9DA59F"/><g id="hs-walk">${figure('mo',1,{hat:1,skin:'s2',glove:'glove',pants:'navy',boots:'rubber',beard:1,hair:'#17110E'})}</g><g id="hs-bug">${K.buggy}</g>`;

/* ---------- 3: strike-off and floating on a roadway that runs through the picture ---------- */
const SF=372,SB=306,SD=44,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${f(a)} ${SF}L${f(b)} ${SF}L${f(b+SD)} ${SB}L${f(a+SD)} ${SB}z`,EX=168;
const lumps=times(110,()=>{const u=rnd(),[x,y]=along(rr(-80,EX+16),u),r=rr(3,8)*(1-.4*u);return`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.55)}" fill="${['#9BA39E','#A8AFA9','#B6BCB5','#7F8883'][Math.floor(rnd()*4)]}"/>`});
const swirl=times(22,()=>{const u=rnd(),[x,y]=along(rr(EX+20,480),u),w=rr(26,54);return`<path d="M${f(x-w/2)} ${f(y)}q${f(w/2)} -7 ${f(w)} 0" fill="none" stroke="${rnd()<.6?'#E8EBE4':'#7E8782'}" stroke-width="1.5" stroke-linecap="round" opacity="${f(rr(.25,.5))}"/>`});
const three=land(-420,`<g transform="translate(-200 0)">${firs}</g>`)+
 `<path d="${quad(-120,560)}" fill="url(#hs-slab)"/>${swirl}<path id="hs-trk" fill="#F1F5F3" opacity=".3"/><g clip-path="url(#ms-ruffc)"><path d="${quad(-120,EX+30)}" fill="#8F9792"/>${lumps}</g>
<path d="M-80 ${SB}H560" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M-80 ${SB-2}H560" stroke="${PAL.wood[0]}" stroke-width="1.8"/>
<path d="M-40 ${SF}H520V${SF+15}H-40z" fill="url(#hs-form)"/><path d="M-40 ${SF}H520" stroke="#F0CD9A" stroke-width="2"/>${[20,130,240,350,460].map(x=>`<path d="M${x} ${SF}h7v26h-7z" fill="${G('wood')}"/>`).join('')}
${figure('mb',1,{hat:1,skin:'s3',boots:'rubber',glove:'glove',glasses:1})}<path id="hs-edge" fill="#E9EFEC" stroke="#55625D"/>${figure('ma',1,{hat:1,skin:'s1',boots:'rubber',glove:'glove',belt:1})}
<g id="hs-fl"><path fill="#EDF1EE" stroke="#4B5753"/><path fill="#33433F"/></g>
${figure('mf',1,{hat:1,skin:'s4',boots:'rubber',glove:'glove',belt:1,hair:'#15100E'})}`;

/* the gradients of both kits, once, under this scene's own ids */
const box=document.createElementNS('http://www.w3.org/2000/svg','defs');box.innerHTML=own(document.querySelector('#homeScene svg defs').innerHTML);
for(const g of K.defs.children)if(!box.querySelector('#'+CSS.escape(own(g.id))))box.insertAdjacentHTML('beforeend',own(g.outerHTML));
views[0].innerHTML=own(one);views[0].prepend(box);views[1].innerHTML=own(two);views[2].innerHTML=own(`<defs><clipPath id="ms-ruffc"><path id="ms-ruff"/></clipPath></defs>`+three);
const el={};for(const v of views)for(const e of v.querySelectorAll('[id^=ms-]'))el[e.id.slice(3)]=e;
for(const id of['mo','ma','mb','mf']){const q=k=>el[id+k];FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')}}
FIG.mf.el.tool.innerHTML='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/>';clasp(FIG.mf.el);

/* ---------- motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const LOOP=11,BUG=[[0,BX],[5.4,BX],[7.6,600],[8.2,600],[10.4,BX]],STILL=4.6;
/* one picture moves in at a time, so the eye goes from the truck to the plant to the pour. Shot lists: [seconds, x, y, zoom] */
const Z=window.__obCam,WIDE=[240,264,1],SHOTS=[
 [[0,240,264,1],[6.9,240,264,1],[8,330,346,2.3],[8.9,322,342,2.2,'lin'],[9.8,170,300,1.75],[10.3,176,298,1.75,'lin'],[LOOP,240,264,1]],
 [[0,322,296,1.9],[.5,325,300,2.3],[2.4,325,304,2.35,'lin'],[3.9,240,264,1],[5.2,244,264,1,'lin'],[6.6,280,272,1.16],[7.6,240,264,1],[10.2,240,264,1],[LOOP,322,296,1.9]],
 [[0,240,264,1],[3.6,240,264,1],[4.7,196,310,1.6],[5.7,200,309,1.65,'lin'],[6.7,418,346,2.6],[7.7,422,346,2.6,'lin'],[8.9,240,264,1],[LOOP,240,264,1]]];
const FAR=views.map(v=>[['pk',.16],['hl',.4],['fr',.72]].map(([k,p])=>[v.querySelector('.ms-'+k),p]));
function film(t,still){views.forEach((v,i)=>{const[X,Y,z]=still?WIDE:Z.at(SHOTS[i],t);v.setAttribute('viewBox',`${f(X-240/z)} ${f(Y-160/z)} ${f(480/z)} ${f(320/z)}`);
 for(const[e,p]of FAR[i]){const s=Math.pow(z,p-1);e.setAttribute('transform',`translate(${f(X-(240+(X-240)*p)*s)} ${f(306-306*s)}) scale(${s.toFixed(4)})`)}})}
function draw(now){film(now%LOOP,reduce.matches);
 const t=now%LOOP,wave=(p,o=0)=>Math.sin(TAU*now/p+o),go=now*70;
 /* the truck keeps its place and the road goes by */
 el.trees.setAttribute('transform',`translate(${f(-(go*.45)%PER)} 0)`);el.dash.setAttribute('stroke-dashoffset',f(go%80));for(const i of[0,1,2])el['w'+i].setAttribute('transform',`rotate(${f(go/26*57.3%360)})`);
 el.truck.setAttribute('transform',`translate(236 ${f(398+.7*wave(.7))})`);
 /* fill the buggy, drive it off to the pour, come back empty */
 const fill=clamp((t-.5)/.3)*clamp((4.6-t)/.3),run=clamp(t/.4)*clamp((5-t)/.4);
 el.shake.setAttribute('transform',`translate(${f(.8*run*Math.sin(now*47))} ${f(.6*run*Math.sin(now*61))})`);el.belt.setAttribute('stroke-dashoffset',f(run>0?-now*34:0));
 const sx=PX+178*PS,y0=396-105*PS,w=5.5*fill;el.stream.setAttribute('d',w<.3?'':`M${f(sx-w)} ${f(y0)}Q${f(sx-w-1+Math.sin(now*19))} ${f(y0+12)} ${f(sx-w*1.5)} 312H${f(sx+w*1.5)}Q${f(sx+w+1+Math.sin(now*23))} ${f(y0+12)} ${f(sx+w)} ${f(y0)}z`);
 const b=at(BUG,t),v=(at(BUG,Math.min(LOOP,t+.04))-at(BUG,Math.max(0,t-.04)))/.08,ld=t<.6?0:t<7.9?clamp((t-.6)/3.8):0;
 el.bug.setAttribute('transform',`translate(${f(b)} ${f(GY+(Math.abs(v)>8?.6*Math.sin(now*40):0))}) scale(${BS})`);el.tread.setAttribute('stroke-dashoffset',f(-b*1.04));el.ld.setAttribute('transform',`translate(0 ${f(24*(1-ld))})`);
 {const s=Math.abs(v)>8?1:0,ph=b/15,k=.92,step=q=>[24*Math.sin(q)*s,GY-7*Math.max(0,Math.cos(q)*Math.sign(v||1))*s];el.walk.setAttribute('transform',`translate(${f(b-76)} ${f(GY-GY*k)}) scale(${k})`);
  pose('mo',{hip:[0,319-1.5*Math.abs(Math.cos(ph))*s],lean:5,head:2+wave(4),hf:[26,302],hb:[22,306],ff:s?step(ph):[9,GY],fb:s?step(ph+Math.PI):[-11,GY-1]})}
 /* two masons slide the straightedge along both forms, resting on them, with a short sawing stroke from end to end */
 {const s=wave(6),x=EX+8*s,saw=.02*wave(.9),A=along(x,saw-.08),E=along(x,saw+1.07),dx=EX-284;
  el.edge.setAttribute('d',`M${f(A[0]-4)} ${f(A[1])}L${f(E[0]-3)} ${f(E[1])}L${f(E[0]+3)} ${f(E[1]-5)}L${f(A[0]+4)} ${f(A[1]-7)}z`);el.ruff.setAttribute('d',quad(-140,EX-8));
  pose('ma',{hip:[dx+284*.6+66+5*s,332+1.2*s],lean:56+1.6*wave(.9),head:-16,hf:[A[0]+1,A[1]-9],hb:[A[0]+9,A[1]-15],ff:[dx+249,GY],fb:[dx+212,GY-2]});
  const k=.8,o=[E[0]-36-8*s,SB-1],T=(x,y)=>[(x-o[0])/k,(y-o[1])/k];FIG.mb.el.root.setAttribute('transform',`translate(${f(o[0])} ${o[1]}) scale(${k})`);
  pose('mb',{hip:[2+.6*wave(.9),-55],lean:66+1.2*wave(.9),head:-14,hf:T(E[0],E[1]-6),hb:T(E[0]-8,E[1]-9),ff:[10,0],fb:[-24,-1]})}
 /* bull float: pushed out and drawn back */
 {const s=wave(4.6),ox=276,bx=416+14*s,u=.34,p1=along(bx,u-.3),p2=along(bx,u+.3),c=along(bx+5,u),q=el.fl.children,T=(x,y)=>[x-ox,y-GY];
  q[0].setAttribute('d',`M${f(p1[0]-7)} ${f(p1[1])}L${f(p2[0]-5)} ${f(p2[1])}L${f(p2[0]+6)} ${f(p2[1]-2)}L${f(p1[0]+8)} ${f(p1[1]-3)}z`);q[1].setAttribute('d',`M${f(c[0]-7)} ${f(c[1]-1)}l12 -2l-2 -8l-8 1z`);
  el.trk.setAttribute('d',`M${f(p1[0]-90)} ${f(p1[1])}L${f(p2[0]-90)} ${f(p2[1])}L${f(p2[0]-4)} ${f(p2[1])}L${f(p1[0]-4)} ${f(p1[1])}z`);
  const P=T(c[0]-2,c[1]-6),h=grip(P,[15+14*s,-98],30);for(const e of FIG.mf.el.tool.children)e.setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(h.end[0])} ${f(h.end[1])}`);
  FIG.mf.el.root.setAttribute('transform',`translate(${ox} ${GY})`);pose('mf',{hip:[8*s,-78+s*s],lean:10+6*s,head:4,hf:h.near,hb:h.far,ff:[22,0],fb:[-20,-2]})}
}

let clock=STILL,seen=false,held=false,raf=0,last=0;
function tick(n){clock+=Math.min(.1,(n-last)/1000);last=n;draw(clock);raf=requestAnimationFrame(tick)}
function run(){cancelAnimationFrame(raf);if(seen&&!held&&!document.hidden&&!reduce.matches){last=performance.now();raf=requestAnimationFrame(tick)}else draw(reduce.matches?STILL:clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});reduce.addEventListener('change',run);document.addEventListener('visibilitychange',run);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()}).observe(root);
draw(STILL);root.classList.add('ready');run();window.__obMove={seek(t){held=true;clock=t;run()}};
})();
