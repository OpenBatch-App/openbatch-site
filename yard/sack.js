/* Home, "From a new material to a working slab": one picture from left to right. A sack of powder is read about, mixed in a small
   trial batch and placed by a crew. The whole scene is worked out from one number, p, from 0 to 1, so the slider, a drag across the
   picture and the three cards all move the same story forward or back.
   Illustration only: no real product, mix or result is shown. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,clamp,ease,span,times,random,show,at,words,own,defs,find,people,stand,feet,land,turf,fir,sign,post,bag,slabBase,forms,floatArt,reduce,clock,anime,tween}from'./kit.js';
const P='ys',W=1320,X0=952,X1=1236,SF=390,SB=338,SD=40,HOLD=[.28,.6,1],SAY=['The sack: read what is known','The trial batch','The placed slab'];
const {rnd,rr}=random(91);

/* ---------- 1. read about it ---------- */
const row=(y,t,i)=>`<g transform="translate(70 ${y})"><circle r="5.5" fill="${['#B0824C','#3F8FB5','#D9925E'][i]}"/>${words(14,4.6,13,t,INK)}<path d="M14 13h${[104,88,96][i]}" stroke="#B4C2BA" stroke-width="2.6" stroke-linecap="round"/></g>`;
const shed=`<path d="M392 402l84 -6l12 7l-90 4z" fill="url(#hs-cast)"/><path d="M32 168H392V402H32z" fill="url(#hs-wall)"/><path d="M32 366H392V402H32z" fill="url(#hs-floor)"/><path d="M32 365H392" stroke="#8FA097" stroke-width="3"/>
<path d="M51 190h180v128H51z" fill="#0E2F28" opacity=".16" transform="translate(5 6)"/><path d="M47 186h188v130H47z" fill="#1B2825"/><path d="M51 190h180v122H51z" fill="#FDFCF6"/><path d="M51 190h180v24H51z" fill="${INK}"/>${words(62,207,13.5,'Binder profile')}${row(234,'What goes in',0)}${row(262,'How it hardens',1)}${row(290,'What’s untested',2)}
<path d="M250 206h70v66h-70z" fill="url(#hs-sky)"/><path d="M250 254l18 -18l12 9l20 -16l20 15v28h-70z" fill="#8FB0AC"/>${fir(268,271,34,1)}${fir(304,271,28,0)}<path d="M250 206h70v66h-70z" fill="none" stroke="#fff" stroke-width="5"/>
<path d="M54 404L176 398L194 405H60z" fill="url(#hs-cast)"/><path d="M62 354h7v46h-7zM168 354h7v46h-7z" fill="${G('wood')}"/><path d="M54 346H184V355H54z" fill="${G('wood')}"/><path d="M54 346H184" stroke="#F3D6A8" stroke-width="1.8"/>
<g transform="translate(76 346)"><path d="M-9 0V-21L-4 -28V-38H4V-28L9 -21V0z" fill="#DCEBEA" stroke="#7FA5A5" stroke-width="1.2"/><path d="M-9 0V-13H9V0z" fill="#D9C7A0"/></g><g transform="translate(104 346)"><path d="M-14 0Q-15 -12 -17 -14H17Q15 -12 14 0z" fill="${G('steel')}"/><path d="M-13 -14Q0 -26 13 -14z" fill="#CDB98F"/></g><path d="M126 341h46v5h-46zM130 336h40v5h-40z" fill="#437778"/><path d="M130 336h40v5h-40z" fill="${LIME}"/>
<path d="M18 150H406V170H18z" fill="#22322E"/><path d="M32 170H392V178H32z" fill="#22322E" opacity=".16"/><path d="M24 168h14v236H24zM386 168h14v236h-14z" fill="${G('paint')}"/><path d="M132 150v-9M292 150v-9" stroke="#22322E" stroke-width="5"/>${sign(212,143,'Read about it',152)}`;

/* ---------- the hand truck, origin where its wheel meets the ground ---------- */
const cart=`<path d="M-8 -1Q14 -7 58 0Q64 4 46 5H-8z" fill="url(#hs-cast)"/><path d="M-30 -96L2 -12" stroke="#59645F" stroke-width="5" stroke-linecap="round"/><path d="M-30 -96L-39 -99" stroke="#1C2321" stroke-width="6" stroke-linecap="round"/><path d="M-1 -12H38" stroke="#59645F" stroke-width="5" stroke-linecap="round"/><circle cy="-10" r="10" fill="#171D1B"/><circle cy="-10" r="4.6" fill="${G('steel')}"/>`;

/* ---------- 2. a small tilting mixer ---------- */
const MX=604;
const mixerBack=`<path d="M-46 -2Q20 -12 84 -3Q92 3 70 6H-46z" fill="url(#hs-cast)"/><path d="M-30 -62L-44 0M30 -62L44 0M-38 -24H38" stroke="#2F665C" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="-42" cy="-8" r="9" fill="#171D1B"/><circle cx="-42" cy="-8" r="4" fill="${G('steel')}"/>`;
const drum=`<path d="M-37 -8C-39 20 -22 38 0 38S39 20 37 -8L25 -46H-25z" fill="${G('lime')}"/><path d="M-37 -8Q0 4 37 -8L36 2Q0 14 -36 2z" fill="#2F665C"/><g clip-path="url(#ys-drumc)"><g id="hs-fins">${times(8,i=>`<path d="M${-88+i*24} -46q9 40 0 84h7q9 -44 0 -84z" fill="#7FA947" opacity=".75"/>`)}</g></g><ellipse cy="-46" rx="25" ry="6.5" fill="#22322E"/><ellipse id="hs-in" cy="-45" rx="21" ry="4.6" fill="#A8AFA9"/><path d="M-30 6Q-26 28 -8 34" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>`;
const mixerFront=`<path d="M-34 -84h9v26h-9zM25 -84h9v26h-9z" fill="${G('paint')}"/><circle cx="-30" cy="-74" r="5.6" fill="${G('steel')}"/><circle cx="30" cy="-74" r="5.6" fill="${G('steel')}"/><path d="M-19 -40h38v22h-38z" fill="${G('paint')}"/><path d="M-13 -34h16M-13 -28h16" stroke="#12332D" stroke-width="2"/><circle cx="12" cy="-29" r="3.6" fill="${LIME}"/>`;
/* wheelbarrow, origin under the middle of its tray */
const barrow=`<path d="M-46 -62L-14 -53L24 -14" fill="none" stroke="${PAL.wood[2]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12 -50L-17 -2M-17 -2h8M6 -50L-2 -30" stroke="#3B4643" stroke-width="4" stroke-linecap="round" fill="none"/><path id="hs-load" fill="#A8AFA9"/><path d="M-27 -82H34L20 -50H-13z" fill="${G('rust')}"/><path d="M-27 -82H34" stroke="#F6D9BE" stroke-width="3" stroke-linecap="round"/><path d="M-20 -72H29" stroke="${PAL.rust[2]}" stroke-width="1.4"/><circle cx="26" cy="-13" r="13" fill="#171D1B"/><circle cx="26" cy="-13" r="6.6" fill="${G('steel')}"/><path id="hs-spoke" d="M19.4 -13h13.2M26 -19.6v13.2" stroke="#59645F" stroke-width="2"/>`;
const bench=`<path d="M828 404L920 398L938 405H834z" fill="url(#hs-cast)"/><path d="M830 356h6v45h-6zM908 356h6v45h-6z" fill="${G('wood')}"/><path d="M822 349H922V357H822z" fill="${G('wood')}"/><path d="M822 349H922" stroke="#F0CD9A" stroke-width="1.8"/>${[842,866,890].map((x,i)=>`<g id="hs-cyl${i}" transform="translate(${x} 349)">${K.cylinder()}</g>`).join('')}`;

/* ---------- 3. the slab, with its front cut away so the inside shows ---------- */
const cut=`<path d="M${X0} ${SF}H${X1}V${SF+25}H${X0}z" fill="#8F9893"/><g clip-path="url(#ys-cutc)">${times(150,()=>{const x=rr(X0,X1),y=rr(SF+3,SF+23),r=rr(1.6,4.6);return`<path d="M${f(x-r)} ${f(y)}Q${f(x-r*.6)} ${f(y-r)} ${f(x+r*.3)} ${f(y-r*.8)}T${f(x+r)} ${f(y+r*.3)}Q${f(x)} ${f(y+r)} ${f(x-r)} ${f(y)}z" fill="${['#C8B48C','#B56C3B','#6F7F86','#DAD6C6','#5E6B66'][Math.floor(rnd()*5)]}"/>`})}${times(46,()=>{const x=rr(X0,X1),y=rr(SF+4,SF+22),a=rr(0,TAU),l=rr(5,9);return`<path d="M${f(x)} ${f(y)}l${f(Math.cos(a)*l)} ${f(Math.sin(a)*l*.7)}" stroke="#F4F7F5" stroke-width="1.7" stroke-linecap="round"/>`})}</g><path d="M${X0} ${SF}H${X1}" stroke="#DDE2DC" stroke-width="2.4"/>`;
const tag=(x,t,w,tx)=>`<path d="M${tx} ${SF+14}L${x} 430" stroke="#fff" stroke-width="1.6"/><circle cx="${tx}" cy="${SF+14}" r="3.4" fill="${LIME}" stroke="${INK}" stroke-width="1.4"/><rect x="${x-w/2}" y="428" width="${w}" height="23" rx="11.5" fill="#0E2F28"/>${words(x,444,13,t,'#fff',1)}`;

const H={hat:1,glove:'glove',belt:1};
const art=`${land(W,29,[[418,112],[446,84],[540,126],[742,96],[884,132],[1262,118],[1300,92]])}
<path d="M420 404Q700 396 940 404L936 412Q700 406 424 412z" fill="#8D8673" opacity=".45"/>
${shed}<g id="hs-reader">${figure('ya',-1,{skin:'s4',top:'coat',coat:1,sleeve:'coat',pants:'navy',cut:'long',glasses:1,hair:'#15100E'})}</g>
${post(MX,136,'Try it',92)}${bench}${figure('yb',1,{skin:'s5',hat:1,top:'teal',sleeve:'teal',pants:'khaki',cut:'long',glove:'nitrile',glasses:1,hair:'#7A4A2A'})}
<g transform="translate(${MX} ${GY})">${mixerBack}</g><path id="hs-powder" fill="#D9CBA6"/><path d="M668 331L686 394M686 331L672 394" stroke="#59645F" stroke-width="4" stroke-linecap="round"/><path d="M648 309L732 327V336L648 324z" fill="${G('steel')}"/><path d="M648 309L732 327" stroke="#fff" stroke-width="1.8"/><path id="hs-out" fill="#8F9893"/><g id="hs-drm">${drum}</g><g transform="translate(${MX} ${GY})">${mixerFront}</g>${times(9,i=>`<circle id="hs-puff${i}" fill="#EFE6CC"/>`)}
<g id="hs-cart">${cart}</g>${figure('yc',1,{...H,skin:'s2',beard:1,pants:'denim',hair:'#17110E'})}<g id="hs-bag">${bag}</g><g id="hs-yarm"></g>
${post(1096,136,'Place it',112)}${slabBase(X0,X1,SF,SB,SD,17)}<path id="hs-wet" fill="#A9B1AC"/><path id="hs-shine" fill="#DDE3DC"/><path id="hs-lines" stroke="#EEF1EB" stroke-width="1.5" stroke-linecap="round" fill="none"/>${forms(X0,X1,SF,SB,SD)}<g id="hs-cutg">${cut}</g>
<path id="hs-tip" fill="#8F9893"/><g id="hs-bar"><path d="M-22 -2Q10 -9 62 -2Q70 3 50 5H-22z" fill="url(#hs-cast)"/></g>${figure('yd',1,{...H,skin:'s3',top:'lime',pants:'pants',hair:'#2A1C14'})}<g id="hs-tub">${barrow}</g><g id="hs-darm"></g>
${figure('ye',-1,{...H,skin:'s1',sleeve:'navy',pants:'denim',boots:'rubber',cut:'long',hair:'#6B4526'})}<g id="hs-flt"></g>
<g id="hs-tags">${tag(1010,'Aggregate',88,1022)}${tag(1106,'Fiber',56,1092)}${tag(1192,'Binder',64,1184)}</g>${turf(-20,930,421,1.15,5)}`;

export function start(root){
 const view=root.querySelector('.yd-view'),svg=view.querySelector('svg'),bar=root.querySelector('input[type=range]'),cards=[...root.querySelectorAll('.pp-who>li')];
 svg.innerHTML=`<defs>${defs(P)}<clipPath id="ys-drumc"><path d="M-37 -8C-39 20 -22 38 0 38S39 20 37 -8L25 -46H-25z"/></clipPath><clipPath id="ys-cutc"><path d="M${X0} ${SF}H${X1}V${SF+25}H${X0}z"/></clipPath></defs>`+own(P,art);
 const el=find(svg,P);people(el,['ya','yb','yc','yd','ye']);
 el.yarm.append(FIG.yc.el.af,FIG.yc.el.hfe);el.darm.append(FIG.yd.el.af,FIG.yd.el.hfe);
 FIG.ya.el.tool.innerHTML='<path d="M-20 -26h25v32h-25z" fill="#fff" stroke="#A9B7B0" stroke-width="1.2"/><path d="M-20 -26h25v8h-25z" fill="#BDEB73"/><path d="M-16 -13h17M-16 -8h13M-16 -3h15" stroke="#8FA097" stroke-width="1.8"/>';
 FIG.yb.el.tool.innerHTML='<path d="M-6 -22h25v31h-25z" fill="#437778"/><path d="M-4 -19h21v26h-21z" fill="#fff"/><path d="M-1 -13h15M-1 -8h15M-1 -3h10" stroke="#8FA097" stroke-width="1.6"/>';
 const S={p:0,T:0};let shape=3,run=null,touched=false,on=-1;
 const C0=398,C1=526,B0=742,B1=X0-32;

 function draw(){const p=S.p,T=S.T,w=(s,o=0)=>Math.sin(TAU*T/s+o);
  /* 1. the reader looks from the profile to the sack */
  const wave_=ease(span(p,.02,.1))*(1-ease(span(p,.2,.3))),h=[228,300];place(FIG.ya.el.tool,h[0]+4,h[1]+4,0);
  stand('ya',262,{head:mix(2,-4,wave_)+w(3.4),lean:-3,hf:[h[0]+4,h[1]+3+.6*w(2.8)],hb:[h[0]+10,h[1]+8]});
  /* the sack is wheeled to the mixer, lifted and emptied */
  const go=span(p,.03,.27),x=mix(C0,C1,go),mv=clamp(Math.min(go,1-go)*14),bx=x+18,lift=ease(span(p,.285,.345)),tip=ease(span(p,.345,.39)),back=ease(span(p,.45,.5)),pourP=span(p,.365,.45);
  at(el.cart,x,GY);const q=[mix(bx,MX-50,lift),mix(GY-14,263,lift)-10*Math.sin(Math.PI*lift)],r=mix(0,112,tip)*(1-back);
  const bag0=[mix(q[0],x+20,back),mix(q[1]-8*tip,GY-14,back)],flat=1-.55*ease(span(p,.37,.45));el.bag.setAttribute('transform',`translate(${f(bag0[0])} ${f(bag0[1])}) rotate(${f(r)}) scale(${f(flat*100)/100} 1)`);
  const hands=(1-back)*lift,hx=x-39,hy=GY-99,rest=[[hx+3,hy+3],[hx-2,hy]];
  const gr=[[bag0[0]-10,bag0[1]-14],[bag0[0]-17,bag0[1]-6]],sx=mix(x-60,MX-88,hands),ft=feet(x-C0,mv);
  pose('yc',{hip:[sx,312-1.6*mv*Math.abs(w(.5))],lean:mix(6+4*mv,10,hands),head:mix(0,-3,hands),hf:[mix(rest[0][0],gr[0][0],hands),mix(rest[0][1],gr[0][1],hands)],hb:[mix(rest[1][0],gr[1][0],hands),mix(rest[1][1],gr[1][1],hands)],ff:[sx+ft.ff[0],GY+ft.ff[1]],fb:[sx+ft.fb[0],GY+ft.fb[1]]});
  /* powder falls in, the drum turns, and the batch is tipped out */
  const pw=clamp(pourP*8)*clamp((1-pourP)*8);show(el.powder,pw>.02);{const m=[bag0[0]+44,bag0[1]+13],n=4+7*pw;el.powder.setAttribute('d',`M${f(m[0]-n)} ${f(m[1])}L${f(MX-7*pw)} 279H${f(MX+9*pw)}L${f(m[0]+n)} ${f(m[1]-5)}z`)}
  for(let i=0;i<9;i++){const e=el['puff'+i],k=((pourP*2.6+i/9)%1),v=pourP>0&&pourP<1;show(e,v);if(v){e.setAttribute('cx',f(MX+(i-4)*(4+7*k)));e.setAttribute('cy',f(272-26*k-(i%3)*4));e.setAttribute('r',f(3+7*k));e.setAttribute('opacity',(.6*(1-k)).toFixed(2))}}
  const turn=p>.33&&p<.62?1:.0,lean=ease(span(p,.505,.545))*(1-ease(span(p,.59,.625)));at(el.drm,MX,322,1,mix(0,88,lean));at(el.fins,(T*46*turn+p*900)%24,0);
  show(el.in,p>.37&&p<.6);el.in.setAttribute('fill',p<.46?'#D9CBA6':'#A8AFA9');
  /* the wheelbarrow is filled, wheeled to the slab and emptied */
  const fill=ease(span(p,.53,.59)),out=clamp(span(p,.53,.545))*clamp((.592-p)/.012);show(el.out,out>.02);{const n=out;el.out.setAttribute('d',`M${MX+40} ${f(318-5*n)}L${MX+48} ${f(311-4*n)}L730 ${f(328-4*n)}Q${f(738+3*n)} ${f(326-n)} 741 336H${f(734-3*n)}Q731 331 726 331L${MX+46} 316z`)}
  const g2=span(p,.61,.76),bx2=mix(B0,B1,g2),m2=clamp(Math.min(g2,1-g2)*16),dump=ease(span(p,.765,.81))*(1-ease(span(p,.88,.92))),up=4*m2;
  at(el.bar,bx2,GY);el.tub.setAttribute('transform',`translate(${f(bx2)} ${GY}) rotate(${f(-up*.7+48*dump)} 26 -13)`);el.spoke.setAttribute('transform',`rotate(${f(bx2*4.4%360)} 26 -13)`);
  const ld=fill*(1-ease(span(p,.775,.82)));show(el.load,ld>.03);el.load.setAttribute('d',`M-25 -80Q-10 ${f(-80-16*ld)} 6 ${f(-80-13*ld)}T32 -80z`);
  {const a=(-up*.7+48*dump)*Math.PI/180,rx=-44-26,ry=-62+13,hh=[bx2+26+rx*Math.cos(a)-ry*Math.sin(a),GY-13+rx*Math.sin(a)+ry*Math.cos(a)],sx2=mix(bx2-74,bx2-58,dump),ft2=feet(bx2-B0,m2);
   pose('yd',{hip:[sx2,314-1.4*m2*Math.abs(w(.5))],lean:5+4*m2+5*dump,head:-2,hf:[hh[0]+2,hh[1]],hb:[hh[0]-4,hh[1]-3],ff:[sx2+ft2.ff[0],GY+ft2.ff[1]],fb:[sx2+ft2.fb[0],GY+ft2.fb[1]]})}
  const tp=clamp(span(p,.785,.8))*clamp((.86-p)/.015);show(el.tip,tp>.02);el.tip.setAttribute('d',`M${B1+44} 350Q${B1+66} 352 ${f(B1+76+6*tp)} 380H${f(B1+52-4*tp)}Q${B1+54} 362 ${B1+44} 350z`);
  /* concrete spreads through the form; the float follows and leaves it smooth */
  const s=ease(span(p,.79,.9)),xe=mix(X0,X1,s),wob=(1-s)*12;show(el.wet,s>.005);el.wet.setAttribute('d',`M${X0} ${SF}H${f(xe)}Q${f(xe+SD*.5+wob)} ${(SF+SB)/2} ${f(Math.min(xe+SD,X1+SD))} ${SB}H${X0+SD}z`);
  const fl=span(p,.875,.985),sw=ease(fl),bl=[mix(X1-22,X0+58,sw),mix(368,364,sw)],sh=X1-(X1-X0)*sw;show(el.shine,sw>.01);el.shine.setAttribute('d',`M${f(sh)} ${SF}H${X1}L${X1+SD} ${SB}H${f(sh+SD)}z`);el.shine.setAttribute('opacity','.55');
  el.lines.setAttribute('d',sw>.05?times(5,i=>`M${f(sh+16+i*8)} ${SF-7-i*9}H${f(Math.max(sh+16+i*8,X1-12+i*8))}`):'');el.lines.setAttribute('opacity','.6');
  const reach=clamp((X1+20-bl[0])/200),hf=[mix(1262,1226,reach),mix(312,306,reach)],hb=[hf[0]+20,hf[1]-8];el.flt.innerHTML=own(P,floatArt([hb[0]+12,hb[1]-5],bl));
  pose('ye',{hip:[mix(1296,1270,reach),312],lean:mix(-4,-13,reach),head:2+.8*w(3),hf,hb,ff:[mix(1282,1258,reach),GY+4],fb:[mix(1308,1290,reach),GY+2]});
  const c=ease(span(p,.965,1));show(el.cutg,c>.01);el.cutg.setAttribute('opacity',c.toFixed(2));show(el.tags,c>.01);el.tags.setAttribute('opacity',c.toFixed(2));
  /* cylinders are cast beside the mixer, and someone writes the trial down */
  for(let i=0;i<3;i++){const k=ease(span(p,.6+i*.02,.63+i*.02));show(el['cyl'+i],k>.01);at(el['cyl'+i],842+i*24,349,Math.max(.01,k))}
  const wr=clamp(span(p,.5,.56))*clamp((.8-p)/.05),bd=[820,304];place(FIG.yb.el.tool,bd[0],bd[1]+4,0);
  stand('yb',790,{hip:[790,308],head:3*wr+w(3.1),hf:[bd[0]+7+2.4*wr*w(.42),bd[1]-2+wr*w(.9)],hb:[bd[0]-2,bd[1]+7],ff:[802,GY-6],fb:[780,GY-8]});
  /* camera: the whole picture on a wide screen, following the sack on a narrow one */
  const wide=shape>2.4,h_=wide?W/shape:452,vw=wide?W:h_*shape,k=[[0,212],[.05,250],[.27,520],[.45,606],[.6,690],[.76,930],[.86,1080],[1,1104]];let i=0;while(i<k.length-2&&p>k[i+1][0])i++;
  const cx=wide?W/2:mix(k[i][1],k[i+1][1],ease(span(p,k[i][0],k[i+1][0]))),lx=clamp(cx-vw/2,-6,W+6-vw);svg.setAttribute('viewBox',`${f(wide?0:lx)} ${f(456-h_)} ${f(vw)} ${f(h_)}`);
  const n=p<.305?0:p<.63?1:2;bar.value=f(p*100);if(n!==on){on=n;bar.setAttribute('aria-valuetext',SAY[n]);cards.forEach((c,j)=>{c.classList.toggle('on',j===n);c.querySelector('button').setAttribute('aria-pressed',j===n)})}
  bar.style.setProperty('--at',`${f(p*100)}%`)}

 const c=clock(view,d=>{S.T+=d;return!!run||S.p<1},draw);
 const stop=()=>{run?.pause?.();run=null};
 /* play from here to there at a steady pace */
 const play=(to,sec)=>{stop();if(reduce.matches){S.p=to;draw();return}let a=null;a=tween(S,{p:to},{duration:1000*(sec??Math.max(1.2,Math.abs(to-S.p)*19)),ease:'linear',onComplete(){if(run===a)run=null}});if(a)run=a;else{run=null}c.wake()};
 const set=v=>{touched=true;stop();S.p=clamp(v);draw();c.wake()};
 bar.disabled=false;bar.addEventListener('input',()=>set(bar.value/100));
 const FROM=[0,.3,.63];cards.forEach((e,i)=>{const b=e.querySelector('button');b.disabled=false;b.addEventListener('click',()=>{touched=true;c.hold(false);S.p=FROM[i];play(HOLD[i])})});
 /* a drag across the picture does the same as the slider; an up or down swipe still scrolls the page */
 let from=null;svg.addEventListener('pointerdown',e=>{from=[e.clientX,S.p];svg.setPointerCapture(e.pointerId)});svg.addEventListener('pointermove',e=>{if(from&&Math.abs(e.clientX-from[0])>3)set(from[1]+(e.clientX-from[0])/view.clientWidth/(shape>2.4?.8:2))});for(const n of['pointerup','pointercancel'])svg.addEventListener(n,()=>{from=null});
 /* on a phone the picture stays in view and plays the part being read */
 const phone=matchMedia('(max-width:820px)');let first=true;
 const read=new IntersectionObserver(es=>{if(!phone.matches)return;for(const e of es)if(e.isIntersecting){const i=cards.indexOf(e.target);if(first&&i===0){first=false;continue}first=false;touched=true;if(S.p<FROM[i]||S.p>HOLD[i]+.03)S.p=S.p<FROM[i]?FROM[i]:S.p;play(HOLD[i])}},{rootMargin:'-66% 0px -24% 0px'});cards.forEach(e=>read.observe(e));
 new ResizeObserver(()=>{const a=view.clientWidth,b=view.clientHeight;if(a&&b){shape=a/b;draw()}}).observe(view);
 /* it plays through once, unless someone has already moved it */
 if(reduce.matches){S.p=1;draw()}else new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();anime.then(()=>{if(!touched)play(phone.matches?HOLD[0]:1)})},{threshold:.55}).observe(view);
 root.classList.add('js');view.querySelector('.pausebtn').addEventListener('click',()=>{if(c.held)run?.pause?.();else if(run)run.play?.();else if(S.p>=1){S.p=0;play(1)}});
 window.__obSack={S,set,play}}
