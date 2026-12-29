/* OpenVote page, top: a 15 s loop of someone from a ready-mix plant voting from the office. They read the question, look up and think it over,
   move the mouse to a choice, click it, and go back to their coffee. The view moves in for the click and out again.
   Figures, colours, hills, plant and truck come from home-scene/scene.js and scene-kit/kit.js, so it matches the other scenes.
   Illustration only: the question and its choices are gray lines and small pictures, never words, and no count or share is shown.
   Reduced motion shows one still picture, just after the vote. */
(()=>{
const K=window.__obKit,A=window.__obArt,root=document.getElementById('voteScene');if(!K||!A||!root)return;
const {G,FIG,figure,pose,place}=K,view=root.querySelector('.as-view'),svg=view.querySelector('svg'),btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=404,W=368,H=230,TOP=186,LOOP=15,STILL=10.1,INK='#123B32',LIME='#BDEB73';
const f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)},times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const words=(x,y,s,t,c,a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`;

/* ---------- the room ---------- */
const WX=22,WY=196,WW=158,WH=98;
const yard=`<g clip-path="url(#vs-win)"><path d="M0 186H200V300H0z" fill="url(#hs-sky)"/><circle cx="42" cy="222" r="70" fill="url(#hs-sun)"/><g id="vs-cloud">${K.cloud(76,212,.42)}${K.cloud(168,206,.34)}</g><g transform="translate(-20 128) scale(.5)">${K.hills}</g>
<path d="M0 276H200V300H0z" fill="url(#hs-gnd)"/><g transform="translate(108 281) scale(.215)">${A.own(A.plantBack,'vs')}${A.plantFront}</g>${A.fir(30,280,34,0)}${A.fir(43,281,25,1)}<g transform="translate(0 290) scale(.17)">${A.truck('vs','mixer',0)}</g></g>`;
const window_=`${yard}<path d="M${WX} ${WY}h${WW}v${WH}h${-WW}z" fill="none" stroke="#fff" stroke-width="6"/><path d="M${WX+38} ${WY}v${WH}" stroke="#fff" stroke-width="4"/><path d="M${WX+3} ${WY+3}h${WW-6}" stroke="#2B3B37" stroke-opacity=".16" stroke-width="3"/><path d="M${WX-8} ${WY+WH+2}h${WW+16}v7h${-WW-16}z" fill="#E6E3D4"/><path d="M${WX-4} ${WY+WH+9}h${WW+8}v4h${-WW-8}z" fill="#2B3B37" opacity=".13"/>`;
const hat=`<g transform="translate(330 217) scale(.3)"><path d="M-49 -6C-53 -43 -28 -65 2 -65C34 -65 49 -41 47 -12Q0 -19 -49 -6z" fill="#F8F5EA"/><path d="M14 -64C38 -59 49 -39 47 -12Q36 -14 22 -14.400C28 -33 26 -51 14 -64z" fill="#D3D1C2"/><path d="M2 -64.600C10 -51 13 -33 12 -15M-14 -62C-14 -47 -14 -31 -12 -14" fill="none" stroke="#D3D1C2" stroke-width="2.400"/><path d="M-53 -5Q0 -20 47 -14Q62 -12 71 -3Q72 0 68 -.6Q30 -9 -50 1Q-55 0 -53 -5z" fill="#F8F5EA"/><path d="M-51 1Q30 -9.400 69 -1" fill="none" stroke="#D3D1C2" stroke-width="3"/>${K.logo(20,-50,.2,'#2F665C')}</g>`;
const shelf=`${[214,236,258].map(x=>`<g transform="translate(${x} 216) scale(.82)">${A.cylinder()}</g>`).join('')}<path d="M276 216v-23h6v23zM283 216v-26h8v26z" fill="#437778"/><path d="M292 216v-21h5v21z" fill="#B56C3B"/><path d="M277.500 197h3M284.500 195h5" stroke="#fff" stroke-opacity=".6" stroke-width="1.400"/>${hat}<path d="M200 216H354V222H200z" fill="${G('wood')}"/><path d="M200 222H354V227H200z" fill="#2B3B37" opacity=".13"/>`;
const plans=`<path d="M6 402L40 400L60 406H8z" fill="url(#hs-cast)"/><path d="M12 368L8 318L16 317L21 368zM22 368L23 306L32 306L30 368z" fill="#FDFCF6"/><path d="M12.500 318L16 317L21 368H18zM28.500 306H32L30 368H27z" fill="#B4CDC8"/><path d="M6 358H36L33 403H9z" fill="#437778"/><path d="M27 358H36L33 403H25z" fill="#2E5A5C"/>`;
const chair=`<g transform="translate(36 0)"><path d="M58 405L112 401L138 407H62z" fill="url(#hs-cast)"/><path d="M86 368V392M64 402L86 391L110 402M86 391V402" fill="none" stroke="#3B4643" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="403" r="3.600" fill="#1C2523"/><circle cx="86" cy="404" r="3.600" fill="#1C2523"/><circle cx="110" cy="403" r="3.600" fill="#1C2523"/><path d="M66 366Q58 340 61 316" fill="none" stroke="#33473F" stroke-width="5" stroke-linecap="round"/><path d="M57 296Q53 322 60 346Q63 350 67 347Q62 322 65 297Q61 291 57 296z" fill="#2F665C"/><path d="M62 293.500Q65 294 65 297Q62 322 67 347Q65 349 63 348.500Q57 322 62 293.500z" fill="#1D4940"/><path d="M62 360H110Q114 360 114 364T110 368H62Q58 368 58 364T62 360z" fill="#2F665C"/><path d="M58.500 365H113.500Q112 368 110 368H62Q59 368 58.500 365z" fill="#1D4940"/></g>`;
/* the desk is cut off by the right edge of the picture */
const DY=332,DN=347,desk=`<path d="M192 404L380 398V408H202z" fill="url(#hs-cast)"/><path d="M196 ${DN+7}h9V403h-9z" fill="${G('wood')}"/><path d="M300 ${DN+7}H380V403H300z" fill="${G('paint')}"/><path d="M308 363h70v13h-70zM308 381h70v15h-70z" fill="none" stroke="#12332D" stroke-opacity=".5" stroke-width="1.500"/><path d="M338 369.500h12M338 388h12" stroke="#C3C9C2" stroke-width="2.400" stroke-linecap="round"/>
<path d="M156 ${DY}H380V${DN}H144z" fill="#D9B27F"/><path d="M156 ${DY}H380V${DY+4}H153z" fill="#fff" opacity=".18"/><path d="M144 ${DN}H380V${DN+7}H144z" fill="${G('wood')}"/><path d="M144 ${DN}H380" stroke="#F3D6A8" stroke-width="1.600"/>`;

/* ---------- the monitor, turned a little toward the reader. Its screen is 124 wide and 88 high in its own units ---------- */
const SX=216,SY=236,TURN=[.94,.09],on=(x,y)=>[SX+x*TURN[0],SY+x*TURN[1]+y];
const ICON=[
 '<path d="M-5 2.600H3L1.400 4.200H-6.200z" fill="#8D9A96" stroke="#123B32" stroke-width=".7"/><path d="M-2.400 2.400Q-3 -1.600 0 -1.600H1" fill="none" stroke="#123B32" stroke-width="1.100"/><path d="M-1.600 -1.800H5" stroke="#6C4A33" stroke-width="2.200" stroke-linecap="round"/>',
 '<path d="M-6 1.600L-4.600 -3.600L1.400 -4.400L2.600 1.600z" fill="#B4C6CB" stroke="#123B32" stroke-width=".7" stroke-linejoin="round"/><path d="M-3 -3.700L-1.200 1.600M-.4 -4L1 1.600" stroke="#D9A05E" stroke-width="1.100"/><path d="M3 2.600V-2H5L6.600 .4V2.600z" fill="#5B7F92"/><path d="M-6.400 2.200H6.600" stroke="#123B32" stroke-width="1"/><circle cx="-3.600" cy="3.500" r="1.400" fill="#1C2523"/><circle cx="4" cy="3.500" r="1.400" fill="#1C2523"/>',
 '<path d="M-5.400 -4H4.600V4H-5.400z" fill="#EEF3EA" stroke="#123B32" stroke-width=".8"/><path d="M-3.400 -1.800H.6M-3.400 .4H2.600M-3.400 2.400H-.4" stroke="#437778" stroke-width=".9"/>',
 '<path d="M-3 -4V3.400Q0 4.800 3 3.400V-4z" fill="#B7BDB4" stroke="#123B32" stroke-width=".7"/><ellipse cy="-4" rx="3" ry="1.100" fill="#E6E7DC" stroke="#123B32" stroke-width=".6"/>'];
const ROW=i=>34+i*13,PICK=1,BAR=[54,66,44,58];
const card=(k,live)=>`<g id="vs-${k}"><g ${live?'id="vs-ask"':''}><path d="M9 21.500H96M9 28H70" stroke="#40564F" stroke-width="3" stroke-linecap="round"/></g>${times(4,i=>`<g ${live?`id="vs-o${i}"`:''}><rect x="7" y="${ROW(i)}" width="110" height="11.400" rx="3" fill="#fff" stroke="#A9B7B0" stroke-width=".9"/>${live?`<rect id="vs-h${i}" x="7" y="${ROW(i)}" width="110" height="11.400" rx="3" fill="#DCEBDD" stroke="${INK}" stroke-width="1.100"/>`:''}<g transform="translate(17 ${ROW(i)+5.800}) scale(.95)">${ICON[i]}</g><path d="M28 ${ROW(i)+5.800}h${BAR[i]}" stroke="#71867E" stroke-width="2.600" stroke-linecap="round"/></g>`)}
${live?`<g id="vs-done">${words(9,29,10.4,'Your vote is in',INK)}</g><g id="vs-tick"><circle r="7.400" fill="${INK}"/><path d="M-3.300 .3L-.9 2.800L3.600 -2.600" fill="none" stroke="${LIME}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></g><circle id="vs-ring" fill="none" stroke="${INK}"/>`:''}</g>`;
const monitor=`<path d="M245 ${DY+7}L309 ${DY+3}L331 ${DY+8}L259 ${DY+12}z" fill="#24403A" opacity=".2"/><path d="M265 320h16v16h-16z" fill="#33473F"/><path d="M275 320h6v16h-6z" fill="#22322E"/><path d="M249 ${DY+5}Q273 ${DY-3} 299 ${DY+5}Q299 ${DY+8.500} 273 ${DY+8.500}T249 ${DY+5}z" fill="#3B4643"/>
<g transform="matrix(${TURN[0]} ${TURN[1]} 0 1 ${SX} ${SY})"><path d="M-5 -5L-2 -8H130L129 93H-5z" fill="#4C5F59"/><rect x="-5" y="-5" width="134" height="98" rx="3.500" fill="#1B2825"/><g clip-path="url(#vs-scr)"><rect width="124" height="88" fill="#F4F6EF"/><g id="vs-pages">${card('now',1)}<g transform="translate(132 0)">${card('next')}</g></g><path d="M0 0H124V14.500H0z" fill="${INK}"/>${K.logo(6,2.6,.092)}${words(18.500,10.600,8.600,'OpenVote','#fff')}<path d="M70 0H104L64 88H30z" fill="#fff" opacity=".07"/><g id="vs-cur"><path d="M0 0V10.500L2.600 8.200L4.600 12.600L6.600 11.700L4.700 7.400H8z" fill="#fff" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/></g></g></g>`;
const keys=`<g transform="translate(29 -.5)"><path d="M172 342L176 335.500H208L207 342z" fill="#EDEFE6"/><path d="M172 342H207V344.200H172z" fill="#AEB6AE"/><path d="M176.500 337.300H205.500M175.500 339.600H205" stroke="#9AA69F" stroke-width="1.300" stroke-dasharray="2.600 .9"/></g>`;
const mug=`<path d="M-5 -13H6V-1.500Q.5 .8 -5 -1.500z" fill="#F8F5EA"/><path d="M2.500 -13H6V-1.500Q4.500 -.8 2.500 -.5z" fill="#CFCBBB"/><path d="M-5 -10.500q-5.600 -.4 -4.600 4t4.600 3" fill="none" stroke="#E6E2D3" stroke-width="2"/><ellipse cx=".5" cy="-13" rx="5.500" ry="1.500" fill="#4A2F20"/>${K.logo(-2.900,-10.300,.066,'#2F665C')}`;

/* gradients in a hidden drawing can't be used from another one, so this scene keeps its own copies under its own names */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="vk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#vk-');
svg.setAttribute('viewBox',`0 ${TOP} ${W} ${H}`);
svg.innerHTML=mine(`<defs>${kit}<clipPath id="vs-win"><path d="M${WX} ${WY}h${WW}v${WH}h${-WW}z"/></clipPath><clipPath id="vs-scr"><rect width="124" height="88" rx="1.500"/></clipPath><linearGradient id="vs-wall" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#F6EFDD"/><stop offset="1" stop-color="#DAD8C7"/></linearGradient><linearGradient id="vs-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9B5A2"/><stop offset="1" stop-color="#8F8C7C"/></linearGradient></defs>
<g id="vs-cam"><path d="M-10 170H${W+10}V376H-10z" fill="url(#vs-wall)"/><path d="M-10 376H${W+10}V430H-10z" fill="url(#vs-floor)"/><path d="M-10 374H${W+10}" stroke="#8FA097" stroke-width="3.500"/><path d="M40 ${WY+WH+14}H150L214 376H92z" fill="#FFF8DC" opacity=".32"/>
${window_}${shelf}${plans}${chair}<g id="vs-legs"></g>${desk}${monitor}${keys}<g id="vs-mouse"><path d="M-7 2Q-7 -4 0 -4T9 2V3H-7z" fill="#22322E"/><path d="M-5.500 -.6Q-2 -3 3 -2.300" fill="none" stroke="#8FA097" stroke-width="1"/></g>${figure('vsp',1,{skin:'s4',top:'lime',sleeve:'navy',pants:'khaki',beard:1,hair:'#17110E'})}<g id="vs-mug">${mug}</g></g>`);
const $=k=>svg.querySelector('#vs-'+k),el={};
for(const k of['cam','cloud','legs','mouse','mug','pages','ask','done','tick','ring','cur',...[0,1,2,3].flatMap(i=>['o'+i,'h'+i])])el[k]=$(k);
{const q=k=>svg.querySelector('#hs-vsp'+k),e=FIG.vsp.el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 e.sh.style.display='none';el.legs.append(e.fbe,e.lb,e.ffe,e.lf);
 /* the far hand holds the mug: the mug sits between the two arms */
 e.t.before(el.mug)}

/* ---------- movement ---------- */
const show=(e,o)=>{e.style.display=o?'':'none'},fade=(e,p)=>{show(e,p>.01);e.setAttribute('opacity',clamp(p).toFixed(2))},span=(t,a,b,i=.6,o=.6)=>ease((t-a)/i)*ease((b-t)/o);
/* where the arrow is on the screen: it rests on each choice in turn while they read, waits while they think, then goes to one */
const GO=[[0,96,78],[.9,96,78],[1.500,88,42],[2.200,88,55],[2.900,92,68],[5.900,92,68],[6.900,86,48]];
const CLICK=7.300,END=13.900;
const arrow=t=>{if(t>END-.3){const p=ease((t-END+.3)/.9);return[mix(86,96,p),mix(48,78,p)]}let i=GO.length-1;while(i&&GO[i][0]>t)i--;const a=GO[i],b=GO[i+1];if(!b)return[a[1],a[2]];const p=ease((t-a[0])/(b[0]-a[0]));return[mix(a[1],b[1],p),mix(a[2],b[2],p)]};
const TX=t=>mix(-420,1500,clamp((t-.4)/13.5));
function draw(t){
 const w=(p,o=0)=>Math.sin(TAU*t/p*Math.round(LOOP/p)/(LOOP/p)+o),c=arrow(t),think=span(t,3,5.900,.7,.7),in_=span(t,5.600,9.400,1.300,1.300),sip=span(t,10.500,13.200,.9,.9),picked=t>=CLICK&&t<END+.75,press=span(t,CLICK-.12,CLICK+.2,.1,.14);
 /* the view moves in on the screen and the hand, and back out. The left, top and right edges of the room stay out of sight */
 const z=1+.62*in_,X=mix(W/2,250,in_),Y=mix(TOP+H/2,296,in_);el.cam.setAttribute('transform',`translate(${f(W/2-X*z)} ${f(TOP+H/2-Y*z)}) scale(${z.toFixed(4)})`);
 place(el.cloud,2.500*w(15),0);A.drive('vs',TX(t),t,{go:1,load:1,spin:40});
 /* the screen */
 const turn=ease((t-END)/.75);el.pages.setAttribute('transform',`translate(${f(-132*turn)} 0)`);place(el.cur,c[0],c[1]);
 const q=picked?ease((t-CLICK)/.35):0;
 for(let i=0;i<4;i++){const over=Math.abs(c[1]-ROW(i)-5.500)<6.500&&!picked&&t<END;show(el['h'+i],i===PICK&&picked||over);if(i===PICK)el['h'+i].setAttribute('fill',picked?LIME:'#DCEBDD');el['o'+i].setAttribute('opacity',i===PICK?1:f(10*(1-.55*q))/10)}
 fade(el.ask,1-2*q);fade(el.done,2*q-1);
 const s=picked?clamp((t-CLICK)/.4):0,k=s<1?1-Math.pow(1-s,3)+.22*Math.sin(Math.PI*s):1;show(el.tick,s>0);el.tick.setAttribute('transform',`translate(107 ${ROW(PICK)+5.700}) scale(${k.toFixed(3)})`);
 const r=clamp((t-CLICK)/.55),ring=t>=CLICK&&r<1;show(el.ring,ring);if(ring){el.ring.setAttribute('cx',c[0]);el.ring.setAttribute('cy',c[1]);el.ring.setAttribute('r',f(2+13*r));el.ring.setAttribute('stroke-width',f(2.200*(1-r)))}
 /* the person: one hand moves the mouse as the arrow moves, the other rests by the mug, goes to the chin, then lifts the mug */
 const m=[mix(170,175,(c[0]-80)/20),mix(341,345,(c[1]-38)/40)];place(el.mouse,m[0]+5,m[1]);
 const lean=11+1.500*in_-8*sip+.35*w(3.750),nod=2.600*Math.sin((t-8.300)*6.500)*span(t,8.300,10,.3,.4),read=t<3?1.600*w(3):0,head=-3+read-6*think+2*in_*(1-press)+nod-5*sip*ease((t-11.200)/.5)*ease((12.700-t)/.5);
 const hip=[122,355],a=lean*Math.PI/180,sh=(x,y)=>[hip[0]+x*Math.cos(a)-y*Math.sin(a),hip[1]+x*Math.sin(a)+y*Math.cos(a)],chin=sh(17,-56),lips=sh(23,-57),rest=[180,333],MUG=[189,338.500];
 /* the hand reaches the mug, lifts it, holds it at the lips, and puts it back */
 const to=ease((t-10.300)/.5)*ease((13.700-t)/.5),up=span(t,10.800,13.150,.75,.75);
 const mug=[mix(MUG[0],lips[0]+4,up),mix(MUG[1],lips[1]+8,up)-5*Math.sin(Math.PI*up)],tilt=-26*up*ease((t-11.350)/.4)*ease((12.500-t)/.4);
 place(el.mug,mug[0],mug[1],tilt);
 let hb=[mix(rest[0],chin[0],think),mix(rest[1],chin[1]+3,think)-8*Math.sin(Math.PI*think)];hb=[mix(hb[0],mug[0]-7,to),mix(hb[1],mug[1]-6,to)];
 pose('vsp',{hip,lean,head,hf:[m[0]-3,m[1]-4.500+1*press],hb,ff:[166,GY-1],fb:[178,GY-4]})}

/* ---------- play, pause, reduced motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let time=0,prev=0,raf=0,seen=false,held=false;
const loop=n=>{time=(time+clamp((n-prev)/1000,0,.1))%LOOP;prev=n;draw(time);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(STILL);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(time);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
window.__obVote={seek(t){held=true;run();time=t;draw(t)}};
})();
