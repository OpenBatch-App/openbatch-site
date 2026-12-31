/* Why OpenBatch, "Can you try a binder your local plant doesn’t stock?": the pictures on the last two of the three cards.
   silo: one plant cleans out a silo, another works from sacks, and a stopwatch runs for each. The two watches always read the same and
   never stop, because the card asks which costs less and nobody has timed it.
   bring: someone carries a new binder out of the lab to a mason at the forms, and the three things the card asks for are ticked off.
   Each [data-pic] is its own picture with its own pause button. Every value comes from the time alone, so both loop without a jump.
   The camera is scene-kit/lens.js; hills and trees move less than the ground. Reduced motion shows one still.
   Illustration only: no real people, products, times or results. */
import{K,PAL,G,FIG,figure,pose,TAU,GY,INK,LIME,f,mix,clamp,ease,span,times,show,at,words,own,defs,find,people,stand,feet,turf,fir,bag,silo,slabBase,forms,floatArt,random,reduce,clock}from'./kit.js';
const Z=window.__obCam,MID=380,wave=(T,s,o=0)=>Math.sin(TAU*T/s+o);
/* land in layers, each with its share of the camera's sideways move */
const land=(W,seed,trees)=>{const{rnd,rr}=random(seed),n=Math.ceil((W+900)/600);return`<path d="M-900 -300H${W+900}V340H-900z" fill="url(#hs-sky)"/><g id="hs-far"><circle cx="250" cy="150" r="200" fill="url(#hs-sun)"/>${times(n,i=>K.cloud(-250+i*390,[84,40,66][i%3],[1.2,.9,1.1][i%3]))}${times(n,i=>`<g transform="translate(${i*600-400} 26)">${K.peaks}</g>`)}</g><g id="hs-hil">${times(n,i=>`<g transform="translate(${f((i-1)*K.hillP+160)} 18)">${K.hills}</g>`)}</g><g id="hs-fir">${trees.map(([x,h],i)=>fir(x,325,h,i)).join('')}</g>
<path d="M-900 322H${W+900}V760H-900z" fill="url(#hs-gnd)"/>${times(Math.round(W/5),()=>{const y=rr(338,430),r=rr(.7,1.9)*(y-300)/90;return`<ellipse cx="${f(rr(-150,W+150))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.7)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".75"/>`})}`};
const SHARE=[['far',.16],['hil',.4],['fir',.8]];
const cast=(x,y,w)=>`<path d="M${x} ${y}q${w*.3} -7 ${w} -2q${w*.05} 5 ${-w*.15} 6q${-w*.5} 3 ${-w*.85} -4z" fill="url(#hs-cast)"/>`;
const sack=(x,y,s,name)=>`<g transform="translate(${x} ${y}) scale(${s})">${cast(-30,1,84)}<path d="M-24 -76q-1 -18 8 -19q8 0 10 18M7 -77q2 -18 10 -18q8 0 8 19" fill="none" stroke="#C9A24E" stroke-width="3"/><path d="M-32 -77Q-38 -38 -33 -5Q-32 0 -26 0H26Q32 0 33 -5Q38 -38 32 -77Q0 -84 -32 -77z" fill="${G('white')}"/><path d="M-32 -77Q-14 -69 0 -76T32 -77M-27 -72Q-31 -38 -27 -8M27 -72Q31 -40 27 -8" fill="none" stroke="#A9AEA3" stroke-width="1.4"/><rect x="-31" y="-55" width="62" height="26" rx="3" fill="${LIME}"/>${words(0,-36.5,15,name,INK,1)}</g>`;
const tank=(x,y,name,open)=>`<g transform="translate(${x} ${y})">${cast(-42,1,110)}${silo(84,318)}<path d="M-42 -232H42V-202H-42z" fill="${open?LIME:INK}"/>${words(0,-211.5,16,name,open?INK:'#fff',1)}</g>`;
/* a stopwatch on a post. It has no figures: nobody has timed either side */
const watch=(i,x,t)=>`${cast(x-8,399,40)}<path d="M${x-4} 270h8v130h-8z" fill="${G('steel')}"/><path d="M${x-6} 172h12v14h-12z" fill="#3B4643"/><path d="M${x-10} 164h20v10h-20z" rx="3" fill="${INK}"/><path d="M${x+31} 193l9 -9l7 7l-9 9z" fill="#3B4643"/><circle cx="${x}" cy="228" r="46" fill="${INK}"/><circle cx="${x}" cy="228" r="39" fill="#FDFCF6"/><path id="hs-arc${i}" fill="${LIME}"/>${times(12,k=>`<path d="M${x} 192v${k%3?5:9}" stroke="${INK}" stroke-width="${k%3?1.8:3}" transform="rotate(${k*30} ${x} 228)"/>`)}<path id="hs-hand${i}" d="M0 7V-32" stroke="#B5522F" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="228" r="4.500" fill="${INK}"/>
<path d="M${x-37} 284h74v28h-74z" fill="${INK}"/><path d="M${x-34} 287h68v22h-68z" fill="none" stroke="${LIME}" stroke-opacity=".75" stroke-width="1.4"/>${words(x,303.500,14.500,t,'#fff',1)}`;
/* a push broom from the hands to its head on the ground */
const broom=(h,b)=>`<path d="M${f(h[0])} ${f(h[1])}L${f(b[0])} ${f(b[1]-7)}" stroke="#A8703C" stroke-width="4" stroke-linecap="round"/><path d="M${f(b[0]-15)} ${f(b[1]-9)}h30v6h-30z" fill="#8A5A2E"/><path d="M${f(b[0]-14)} ${f(b[1]-3)}h28l2 6h-32z" fill="#E9C46A"/>`;
const HAT={hat:1,glove:'glove',boots:'rubber'},AX=372,BX=472,PX=590,PS=1.42;

/* ---------- the lab, open at the front ---------- */
const lab=`${cast(400,402,60)}<path d="M20 150H400V402H20z" fill="url(#hs-wall)"/><path d="M20 366H400V402H20z" fill="url(#hs-floor)"/><path d="M20 365H400" stroke="#8FA097" stroke-width="3"/>
<g transform="translate(78 -4)"><path d="M196 190h96v64h-96z" fill="#1B2825"/><path d="M200 194h88v56h-88z" fill="#FDFCF6"/><path d="M200 194h88v18h-88z" fill="${INK}"/>${words(208,207.500,11.500,'Lab tests')}${times(2,i=>`<path d="M208 ${224+i*15}h48" stroke="#8FA097" stroke-width="3.600" stroke-linecap="round"/><path d="M268 ${223+i*15}l4 4l8 -9" fill="none" stroke="#2F665C" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`)}</g>
<path d="M40 246H168V253H40z" fill="${G('wood')}"/><path d="M40 246H168" stroke="#F3D6A8" stroke-width="1.8"/>${[58,82].map(x=>`<g transform="translate(${x} 246)">${K.cylinder()}</g>`).join('')}${[[112,'#C98F63'],[138,'#8F8B84']].map(([x,c])=>`<path d="M${x-8} 222h16v22q0 2 -2 2h-12q-2 0 -2 -2z" fill="#E8F1EE"/><path d="M${x-8} 231h16v13q0 2 -2 2h-12q-2 0 -2 -2z" fill="${c}"/><path d="M${x-9} 217h18v6h-18z" fill="#33473F"/>`).join('')}
<path d="M168 404L300 398L318 405H174z" fill="url(#hs-cast)"/><path d="M176 346h8v54h-8zM284 346h8v54h-8z" fill="${G('wood')}"/><path d="M164 338H304V348H164z" fill="${G('wood')}"/><path d="M164 338H304" stroke="#F3D6A8" stroke-width="1.8"/><g transform="translate(276 338)">${K.cylinder()}</g>
<path d="M6 132H414V152H6z" fill="#22322E"/><path d="M20 152H400V160H20z" fill="#22322E" opacity=".16"/><path d="M12 150h14v254h-14zM394 150h14v254h-14z" fill="${G('paint')}"/>`;
const ASK=['What it is','How much','What to find out'],BD=[908,176];
const board=`<path d="M${BD[0]+16} 290V400M${BD[0]+146} 290V400" stroke="#6C4A33" stroke-width="7"/><path d="M${BD[0]-5} ${BD[1]-5}h172v122h-172z" fill="#1B2825"/><path d="M${BD[0]} ${BD[1]}h162v112h-162z" fill="#FDFCF6"/><path d="M${BD[0]} ${BD[1]}h162v28h-162z" fill="${INK}"/>${words(BD[0]+12,BD[1]+19.500,15,'Your material')}${ASK.map((t,i)=>`${words(BD[0]+36,BD[1]+49+i*24,14,t,INK)}<circle cx="${BD[0]+20}" cy="${BD[1]+44+i*24}" r="8.500" fill="#fff" stroke="#8FA097" stroke-width="1.8"/><g id="hs-ok${i}"><circle r="9.500" fill="${LIME}" stroke="${INK}" stroke-width="1.6"/><path d="M-4.200 .4L-1.200 3.600L4.600 -3.400" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}`;
const X0=1110,X1=1430,SF=392,SB=342,SD=38,LAB=212,MEET=716;

const PICS={
 silo:{P:'yta',W:800,ids:['ta','tb'],LOOP:16,STILL:1,
  /* the whole yard, the silo being swept out, the sacks and plant, then the two watches side by side */
  SHOTS:[[0,375,226,.9],[1.3,380,227,.92,'lin'],[3.1,232,300,1.95],[5.9,244,298,2.05,'lin'],[7.9,630,306,1.72],[10.5,652,304,1.8,'lin'],[12.1,422,240,2.8],[14.2,422,239,2.95,'lin'],[16,375,226,.9]],
  art:()=>`${land(800,41,[[-60,120],[30,92],[338,104],[420,74],[500,110],[812,126],[880,96]])}${tank(-6,374,'Cement')}${tank(94,374,'Slag')}${tank(194,380,'Empty',1)}
<path id="hs-dust" fill="#CFC6B2"/><path id="hs-heap" fill="#CFC6B2"/><g id="hs-ba"></g>${figure('ta',-1,{...HAT,skin:'s3',top:'lime',sleeve:'navy',pants:'denim',hair:'#2A1C14'})}
<g transform="translate(${PX} 384) scale(${PS})"><g id="hs-shake">${K.plant(0)}<path id="hs-belt" d="M121 -71L173 -129" stroke="#66736E" stroke-width="5" stroke-dasharray="5 7"/></g></g>${sack(566,396,.98,'New')}${sack(634,404,1.04,'New')}
<path id="hs-spill" fill="#CFC6B2"/><g id="hs-bb"></g>${figure('tb',-1,{...HAT,skin:'s1',top:'orange',sleeve:'teal',pants:'khaki',cut:'long',hair:'#6B4526'})}${watch(0,AX,'Silo')}${watch(1,BX,'Sacks')}
<g id="hs-q"><circle r="17" fill="${LIME}" stroke="${INK}" stroke-width="3"/>${words(0,8.500,24,'?',INK,1)}</g>${turf(-80,880,424,1.2,5)}`,
  draw(e,T,t){
   /* both watches make one full turn in a loop */
   const a=t/16*TAU,big=a>Math.PI?1:0;[AX,BX].forEach((x,i)=>{e['arc'+i].setAttribute('d',a<.02?'':`M${x} 228V197A31 31 0 ${big} 1 ${f(x+31*Math.sin(a))} ${f(228-31*Math.cos(a))}z`);at(e['hand'+i],x,228,1.001,a*180/Math.PI)});
   const q=ease(span(t,11.9,12.5))*(1-ease(span(t,14.4,14.9)));show(e.q,q>.01);if(q>.01)at(e.q,(AX+BX)/2,186+1.500*wave(T,1.6),q);
   /* the last of the cement falls from the cone and is swept up; the same broom work goes on beside the sacks */
   const s=.5-.5*Math.cos(TAU*T/2),fall=T*46%46;e.dust.setAttribute('d',times(6,i=>{const y=360+(fall+i*7.700)%46*.82;return`M${f(193+2*Math.sin(i*2.3))} ${f(y)}h2.400v3.400h-2.400z`}));
   e.heap.setAttribute('d',`M${f(170-3*s)} 402Q${f(192-4*s)} ${f(388+2*s)} ${f(222-14*s)} 402z`);
   const sweep=(g,id,x,s,p)=>{const b=[x-62-20*s,401],h=[x-10-9*s,322+3*s],o=[x-26-12*s,344+2*s];g.innerHTML=own(p,broom([h[0]+6,h[1]-12],b));pose(id,{hip:[x-2*s,312+s],lean:-7-6*s,head:6+2*wave(T,4),hf:o,hb:h,ff:[x-20,GY+3],fb:[x+15,GY+1]})};
   sweep(e.ba,'ta',274,s,'yta');const s2=.5-.5*Math.cos(TAU*T/2+2.2);e.spill.setAttribute('d',`M${f(650-3*s2)} 412Q${f(668-4*s2)} ${f(403+s2)} ${f(692-12*s2)} 412z`);sweep(e.bb,'tb',752,s2,'yta');
   e.shake.setAttribute('transform',`translate(${f(.5*Math.sin(TAU*T*7))} ${f(.4*Math.sin(TAU*T*9))})`);e.belt.setAttribute('stroke-dashoffset',f(-T*36))}},
 bring:{P:'ytb',W:1500,ids:['tc','td','te'],LOOP:18,STILL:12.5,
  /* the bench, along with the walk, the handover, the board as it is ticked, then back to the bench */
  SHOTS:[[0,226,282,2.15],[1.7,232,284,2.2,'lin'],[3.2,330,284,1.62],[6.4,690,284,1.62,'soft'],[8,722,296,2.15],[9.4,730,294,2.2,'lin'],[11,872,276,1.5],[15,886,274,1.56,'lin'],[16.5,434,284,2.5,'in'],[18,226,282,2.15,'out']],
  art:()=>`${land(1500,59,[[440,118],[492,86],[560,132],[640,92],[716,120],[800,98],[930,128],[1010,90],[1120,122],[1240,100]])}${lab}${board}
${slabBase(X0,X1,SF,SB,SD,17)}<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#A9B1AC"/><path id="hs-shine" fill="#DDE3DC" opacity=".6"/>${forms(X0,X1,SF,SB,SD)}<g id="hs-flt"></g>
${figure('te',-1,{...HAT,skin:'s2',sleeve:'navy',belt:1,pants:'pants',beard:1,hair:'#17110E'})}${figure('td',-1,{...HAT,skin:'s4',top:'orange',sleeve:'navy',belt:1,pants:'denim',hair:'#15100E'})}<g id="hs-bag"><g transform="scale(1.12)">${bag}</g></g>${figure('tc',1,{skin:'s5',top:'coat',coat:1,sleeve:'coat',pants:'navy',glasses:1,cut:'long',hair:'#4A2C1A'})}${turf(410,1400,424,1.2,7)}`,
  draw(e,T,t){
   /* lift the sack off the bench, carry it out, and hand it over. The way back to the bench happens out of the picture */
   const away=t>16.5,u=away?0:t,lift=ease(span(u,.7,1.7)),go=clamp((u-2)/5.2),run=go<.12?go*go/.24:go>.88?.88-(1-go)*(1-go)/.24:go-.06,x=mix(LAB,MEET-62,run/.88),w=ease(span(u,1.900,2.300))*(1-ease(span(u,6.900,7.300)));
   const give=ease(span(u,7.500,8.500)),free=ease(span(u,8.700,9.500)),hold=[x+30,344-2.200*w*Math.abs(wave(x,92))],B0=[LAB+38,338],nx=MEET+36,N=[nx-34,342];
   const b=u<1.7?[mix(B0[0],hold[0],lift),mix(B0[1],hold[1],lift)-10*Math.sin(Math.PI*lift)]:[mix(hold[0],N[0],give),mix(hold[1],N[1],give)-5*Math.sin(Math.PI*give)];at(e.bag,b[0],b[1]);
   const reach=ease(span(u,.1,.7)),ft=feet(x-LAB,w),pt=free*ease(span(u,10,10.700))*(1-ease(span(u,14.500,15.200)));
   const hf=[mix(mix(x+13,b[0]-6,reach),mix(x+14,x+38,pt),free),mix(mix(334,b[1]-8,reach),mix(335,300+3*wave(T,1.500),pt),free)],hb=[mix(mix(x+3,b[0]-15,reach),x+3,free),mix(mix(336,b[1]-22,reach),336,free)];
   pose('tc',{hip:[x,311+1.500*w*wave(x,46)],lean:3+3*w-1.500*lift,head:1+2*wave(T,3)-2*pt,hf,hb,ff:[x+ft.ff[0],GY+ft.ff[1]],fb:[x+ft.fb[0],GY+ft.fb[1]]});
   const tk=ease(span(u,7.300,8.200)),nod=3.500*Math.sin((u-9)*7)*span(u,9,9.300)*(1-span(u,10.300,10.700));
   stand('td',nx,{lean:-2-3*tk*(1-free),head:-1+2*wave(T,4.500)+nod,hf:[mix(nx-13,b[0]+7,tk),mix(334,b[1]-7,tk)],hb:[mix(nx-4,b[0]+15,tk),mix(336,b[1]-22,tk)]});
   for(let i=0;i<3;i++){const p=away?0:ease(span(t,11.200+i*.8,11.600+i*.8));show(e['ok'+i],p>.01);if(p>.01)at(e['ok'+i],BD[0]+20,BD[1]+44+i*24,p+.3*Math.sin(Math.PI*p))}
   /* the crew keeps working behind them */
   const m=.5-.5*Math.cos(TAU*T/4.500),bl=[mix(1186,1140,m),mix(371,364,m)],h=[mix(1268,1246,m),mix(312,306,m)],g=[h[0]+20,h[1]-8];
   e.shine.setAttribute('d',`M${f(bl[0])} ${SF}H${X1}L${X1+SD} ${SB}H${f(bl[0]+SD)}z`);e.flt.innerHTML=own('ytb',floatArt([g[0]+12,g[1]-5],bl));
   pose('te',{hip:[mix(1298,1284,m),312],lean:mix(-4,-12,m),head:2,hf:h,hb:g,ff:[1280,GY+8],fb:[1308,GY+6]})}}
};

export function start(view){
 const p=PICS[view.dataset.pic],svg=view.querySelector('svg');svg.innerHTML=`<defs>${defs(p.P)}</defs>`+own(p.P,p.art());const e=find(svg,p.P);people(e,p.ids);let T=0;
 function draw(){const now=reduce.matches?p.STILL:T,t=now%p.LOOP,[X,Y,z]=Z.at(p.SHOTS,t),w=760/z,h=w*9/16;
  svg.setAttribute('viewBox',`${f(X-w/2)} ${f(Y-h/2)} ${f(w)} ${f(h)}`);
  for(const[k,s]of SHARE){const q=Math.pow(z,s-1);e[k].setAttribute('transform',`translate(${f(X-(MID+(X-MID)*s)*q)} ${f(322-322*q)}) scale(${q.toFixed(4)})`)}
  p.draw(e,now,t)}
 const c=clock(view,d=>{T+=d},draw);view.classList.add('js');(window.__obTrial??={})[view.dataset.pic]={seek(t){c.hold(true);T=t;draw()}}}
