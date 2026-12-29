/* About page, "Why OpenBatch exists": one jobsite that holds the three areas of work and the four questions. A card or a question
   moves the camera to the place where that work happens. Left to itself it visits each one in turn.
   Illustration only: the scale never settles, the press shows no reading and the record shows no figures, because nothing here is a result. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,clamp,ease,span,times,show,at,words,own,defs,find,people,stand,land,turf,fir,bag,truck,slabBase,forms,floatArt,reduce,clock,tween,roll,TIP,RIDE}from'./kit.js';
const B=window.__obBreak,P='yw',W=1320,X0=905,X1=1150,SF=392,SB=342,SD=38,B0=684,B1=812;

/* ---------- the lab: a press, and a new mix weighed against the usual one ---------- */
const press=`<path d="M46 402L134 396L152 404H52z" fill="url(#hs-cast)"/><path d="M52 384H132V402H52z" fill="${G('paint')}"/><path d="M58 270h9v116h-9zM117 270h9v116h-9z" fill="${G('steel')}"/><path d="M48 252H136V274H48z" fill="${G('paint')}"/><path d="M48 252H136" stroke="#A9D2C8" stroke-width="2"/><path d="M74 376h36v8H74z" fill="#3B4643"/><g transform="translate(92 376) scale(1.5)">${K.cylinder()}<g id="hs-crk">${B.art(7.5,30)}</g></g><g id="hs-ram"><path d="M85 -40h14v44H85z" fill="${G('steel')}"/><path d="M74 2h36v8H74z" fill="#3B4643"/></g><path d="M52 254h80v18H52z" fill="${G('paint')}"/>
<g transform="translate(-58 -74)"><path d="M144 320h12v8h-12z" fill="#3B4643"/><circle cx="150" cy="306" r="16" fill="#3B4643"/><circle cx="150" cy="306" r="13" fill="#FDFCF6"/>${times(7,i=>{const a=Math.PI*(1+i/6);return`<path d="M${f(150+9*Math.cos(a))} ${f(308+9*Math.sin(a))}L${f(150+11.4*Math.cos(a))} ${f(308+11.4*Math.sin(a))}" stroke="#59645F" stroke-width="1.2"/>`})}<path id="hs-ndl" d="M0 1V-9.6" stroke="#B5522F" stroke-width="1.8" stroke-linecap="round"/><circle cx="150" cy="308" r="2" fill="#22322E"/></g>`;
const puff='<path d="M-19 0Q-27 -1 -25 -9Q-22 -16 -14 -14Q-10 -25 2 -22Q10 -21 12 -14Q23 -16 25 -7Q25 0 17 0z" fill="#8FA39C"/><path d="M-20 -8Q-17 -13 -11 -11M-9 -17Q-4 -21 2 -19" stroke="#DCE5E0" stroke-width="2" fill="none" stroke-linecap="round"/>';
const pan=(id,t)=>`<g id="hs-${id}"><path d="M0 0L-23 34M0 0L23 34" stroke="#59645F" stroke-width="1.4"/><path d="M-27 34H27Q24 42 0 42T-27 34z" fill="${G('steel')}"/><g transform="translate(0 34) scale(.86)">${puff}${words(0,-3.6,10.5,'CO₂','#fff',1)}</g>${words(0,54,10,t,INK,1)}</g>`;
const scale=`<path d="M206 346q4 -7 14 -8h16q10 1 14 8z" fill="${G('paint')}"/><path d="M225 340V266h6v74z" fill="${G('steel')}"/>${pan('pa','New mix')}${pan('pb','Usual mix')}<path id="hs-arm" d="M-52 0Q0 -9 52 0L52 3Q0 -3 -52 3z" fill="#2F665C"/><circle cx="228" cy="264" r="5.4" fill="#22322E"/><circle cx="228" cy="264" r="2.2" fill="${LIME}"/>`;
const lab=`<path d="M392 402l66 -6l12 7l-72 4z" fill="url(#hs-cast)"/><path d="M32 158H392V402H32z" fill="url(#hs-wall)"/><path d="M32 366H392V402H32z" fill="url(#hs-floor)"/><path d="M32 365H392" stroke="#8FA097" stroke-width="3"/>
<g transform="translate(252 6)"><path d="M58 178h74v56h-74z" fill="url(#hs-sky)"/><path d="M58 216l18 -16l14 9l20 -15l22 14v26h-74z" fill="#8FB0AC"/>${fir(76,233,30,1)}${fir(116,233,25,0)}<path d="M58 178h74v56h-74z" fill="none" stroke="#fff" stroke-width="5"/></g>
<path d="M160 232H300V239H160z" fill="${G('wood')}"/><path d="M160 232H300" stroke="#F3D6A8" stroke-width="1.8"/><path d="M172 239v9M288 239v9" stroke="#6C4A33" stroke-width="3"/><g transform="translate(188 232) scale(.8)">${bag}</g><g transform="translate(222 232)">${K.cylinder()}</g><g transform="translate(248 232)">${K.cylinder()}</g><path d="M264 232v-26l4 -6h10l4 6v26z" fill="#DCEBEA" stroke="#7FA5A5" stroke-width="1.2"/><path d="M264 232v-14h18v14z" fill="#BDEB73" opacity=".8"/>
<path d="M160 404L296 398L314 405H166z" fill="url(#hs-cast)"/><path d="M168 354h7v46h-7zM280 354h7v46h-7z" fill="${G('wood')}"/><path d="M158 346H298V355H158z" fill="${G('wood')}"/><path d="M158 346H298" stroke="#F3D6A8" stroke-width="1.8"/>${press}${scale}
<path d="M18 140H406V160H18z" fill="#22322E"/><path d="M32 160H392V168H32z" fill="#22322E" opacity=".16"/><path d="M24 158h14v246H24zM386 158h14v246h-14z" fill="${G('paint')}"/>`;

/* ---------- the board that counts batches, and the open record ---------- */
const board=(x,y,w,h,t)=>`<path d="M${x+16} 336V${y+h}M${x+w-16} 336V${y+h}" stroke="#6C4A33" stroke-width="6"/><path d="M${x+5} ${y+6}h${w}v${h}h${-w}z" fill="#0E2F28" opacity=".2"/><path d="M${x-4} ${y-4}h${w+8}v${h+8}h${-w-8}z" fill="#1B2825"/><path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#FDFCF6"/><path d="M${x} ${y}h${w}v22h${-w}z" fill="${INK}"/>${words(x+10,y+16,12.5,t)}`;
const tally=`${board(672,196,108,64,'Batch again')}${times(5,i=>`<path id="hs-tl${i}" d="${i<4?`M${692+i*15} 228v22`:'M684 246L746 232'}" stroke="${i<4?'#2F665C':'#B5522F'}" stroke-width="4" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`)}`;
const LN=[[1052,74],[1052,60],[1052,68],[1144,70],[1144,52],[1144,64]];
const record=`${board(1040,178,190,100,'The open record')}<path d="M1135 206v66" stroke="#C9D3CC" stroke-width="1.6"/>${words(1052,218,11,'Lab results',INK)}${words(1144,218,11,'Crew notes',INK)}${LN.map(([x,w],i)=>`<path id="hs-ln${i}" d="M${x} ${232+i%3*14}h${w}" stroke="${i<3?'#2F665C':'#7FA947'}" stroke-width="4.6" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`).join('')}`;

const H={hat:1,glove:'glove',belt:1};
const art=`${land(W,47,[[426,120],[660,92],[884,112],[1010,130],[1262,118],[1300,92]])}
<path d="M640 344Q900 338 1620 344V354Q900 348 640 354z" fill="#8D8673" opacity=".5"/><g id="hs-rm">${truck(0,0)}</g>
<path d="M420 404Q640 394 900 402L896 412Q640 404 424 412z" fill="#8D8673" opacity=".5"/>
${lab}${figure('wa',-1,{skin:'s4',top:'coat',coat:1,sleeve:'coat',pants:'navy',cut:'long',glasses:1,hair:'#15100E'})}
<g transform="translate(108 0)">${tally}</g><g transform="translate(500 354) scale(1.12)">${K.plant(0)}</g>
${record}<g id="hs-rec">${figure('wc',1,{skin:'s1',hat:1,top:'teal',sleeve:'teal',pants:'khaki',cut:'long',hair:'#7A4A2A'})}</g>
${slabBase(X0,X1,SF,SB,SD,17)}<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#A9B1AC"/><path id="hs-shine" fill="#DDE3DC" opacity=".6"/><path id="hs-lines" stroke="#EEF1EB" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".7"/>${forms(X0,X1,SF,SB,SD)}
<path id="hs-drop" d="M902 344Q920 348 928 382H904Q904 362 896 352z" fill="#8F9893"/><g id="hs-bug"><g transform="scale(1.3)">${K.buggy}</g><g transform="translate(${RIDE[0]*1.3} ${RIDE[1]*1.3}) scale(.72) translate(0 ${-GY})">${figure('wb',1,{...H,skin:'s2',beard:1,pants:'denim',hair:'#17110E'})}</g></g>
<g id="hs-flt"></g>${figure('wd',-1,{...H,skin:'s3',sleeve:'navy',pants:'pants',boots:'rubber',cut:'long',hair:'#2A1C14'})}${turf(-60,W+60,421,1.15,5)}`;

/* where the camera goes: middle x, middle y, height on a wide screen, height on a phone. Areas first, then the four questions */
const ALL=[W/2,256,400],CAM=[[205,292,290,330],[690,292,290,330],[1090,292,290,330],[1096,302,270,290],[108,308,204,220],[752,302,236,300],[238,304,196,205]];

export function start(root){
 const view=root.querySelector('.yd-view'),svg=view.querySelector('svg'),items=[...root.querySelectorAll('.pp-who>li,.msn-yq>li')];
 svg.innerHTML=`<defs>${defs(P)}</defs>`+own(P,art);const el=find(svg,P);people(el,['wa','wb','wc','wd']);
 FIG.wc.el.tool.innerHTML='<path d="M-6 -22h25v31h-25z" fill="#437778"/><path d="M-4 -19h21v26h-21z" fill="#fff"/><path d="M-1 -13h15M-1 -8h15M-1 -3h10" stroke="#8FA097" stroke-width="1.6"/>';
 const S={T:reduce.matches?40:23,x:ALL[0],y:ALL[1],h:ALL[2],hp:330};let shape=3.3,sel=-1,auto=true,left=5,cam=null;
 function draw(){const T=S.T,w=(s,o=0)=>Math.sin(TAU*T/s+o);
  /* the scale keeps swinging and never settles, because the answer depends on the mix */
  const a=6.5*w(5.2)+2*w(2.3,1),r=a*Math.PI/180;at(el.arm,228,264,1,a);at(el.pa,228-51*Math.cos(r),265-51*Math.sin(r));at(el.pb,228+51*Math.cos(r),265+51*Math.sin(r));
  stand('wa',354,{lean:-4,head:-3+2*w(4.4),hf:[319,mix(326,318,.5+.5*w(5.2))],hb:[325,336]});
  const u=T%8,s=B.at(u,{start:.5,touch:1.2,peak:4,rest:4.8,clear:5.8});at(el.ram,0,mix(290,321,s.down));at(el.ndl,150,308,1.001,mix(-88,30,s.load));B.draw(el.crk.firstElementChild,s);el.crk.style.opacity=u>7.2?f(clamp((7.8-u)/.5)*10)/10:'';
  /* batches go to the slab one after another; each trip adds a mark to the board */
  const n=Math.floor(T/7.4),k=(T%7.4)/7.4,go=ease(span(k,.12,.4)),home=ease(span(k,.62,.92)),x=mix(B0,B1,go-home),tip=ease(span(k,.42,.48))*(1-ease(span(k,.56,.61)));
  at(el.bug,x,392);el.tub.setAttribute('transform',`rotate(${f(48*tip)} ${TIP})`);show(el.ld,k>.05&&k<.47);el.tread.setAttribute('stroke-dashoffset',f(-x));show(el.drop,tip>.4&&k<.54);el.drop.setAttribute('transform','translate(8 -4)');
  for(let i=0;i<5;i++)el['tl'+i].setAttribute('stroke-dashoffset',f(100-100*(i<n%6?1:i===n%6?ease(span(k,.62,.7)):0))/100);
  pose('wb',{hip:[0,318],lean:5+4*tip,head:2*w(3.7),hf:[26,322],hb:[22,327],ff:[9,GY],fb:[-9,GY-1]});
  at(el.rm,mix(920,1010,.5-.5*Math.cos(TAU*T/36)),338,.74);roll(P,0,(920+90*(.5-.5*Math.cos(TAU*T/36)))/.74,T,{go:1});
  /* the mason closes the surface while someone writes it down, and both halves of the record fill in */
  const m=.5-.5*Math.cos(TAU*T/5.4),bl=[mix(1096,970,m),mix(369,364,m)],hf=[mix(1198,1162,m),mix(312,306,m)],hb=[hf[0]+20,hf[1]-8];
  el.shine.setAttribute('d',`M${f(bl[0])} ${SF}H${X1}L${X1+SD} ${SB}H${f(bl[0]+SD)}z`);el.lines.setAttribute('d',times(4,i=>`M${f(Math.max(bl[0],960)+20+i*8)} ${SF-8-i*10}H${f(X1-10+i*7)}`));el.flt.innerHTML=own(P,floatArt([hb[0]+12,hb[1]-5],bl));
  pose('wd',{hip:[mix(1228,1206,m),312],lean:mix(-4,-13,m),head:2,hf,hb,ff:[1206,GY+4],fb:[1234,GY+2]});
  at(el.rec,0,-52);const bd=[1004,304];place(FIG.wc.el.tool,bd[0],bd[1]+4,0);stand('wc',974,{hip:[974,308],head:3+3*w(3.1),hf:[bd[0]+7+2.4*w(.42),bd[1]-2+w(.9)],hb:[bd[0]-2,bd[1]+7],ff:[986,GY-6],fb:[964,GY-8]});
  const q=(T%15)/15;for(let i=0;i<6;i++)el['ln'+i].setAttribute('stroke-dashoffset',f(100-100*ease(span(q,.03+i*.1,.12+i*.1))*(1-ease(span(q,.95,1))))/100);
  /* camera */
  const wide=shape>2.4,h=wide?Math.max(S.h,0):S.hp,vh=wide&&sel<0?mix(h,W/shape,clamp((h-300)/100)):h,vw=vh*shape,cx=vw>W?W/2:clamp(S.x,vw/2-24,W+24-vw/2),cy=Math.min(S.y,446-vh/2);svg.setAttribute('viewBox',`${f(cx-vw/2)} ${f(cy-vh/2)} ${f(vw)} ${f(vh)}`)}
 const c=clock(view,d=>{S.T+=d;if(auto&&(left-=d)<=0){left=6;go(sel+1>=items.length?-1:sel+1)}},draw);
 function go(i,user){if(user)auto=false;sel=i;items.forEach((e,j)=>{e.classList.toggle('on',j===i);e.querySelector('button').setAttribute('aria-pressed',j===i)});
  const[x,y,h,hp]=i<0?[...ALL,330]:CAM[i];cam?.pause?.();cam=tween(S,{x,y,h,hp},{duration:1300,onUpdate:draw});c.wake()}
 items.forEach((e,i)=>{const b=e.querySelector('button');b.disabled=false;b.addEventListener('click',()=>go(sel===i&&!phone.matches?-1:i,true))});
 /* on a phone the picture stays in view and goes to the part being read */
 const phone=matchMedia('(max-width:820px)'),read=new IntersectionObserver(es=>{if(!phone.matches)return;for(const e of es)if(e.isIntersecting)go(items.indexOf(e.target),true)},{rootMargin:'-58% 0px -34% 0px'});items.forEach(e=>read.observe(e));
 if(phone.matches){[S.x,S.y,S.h,S.hp]=CAM[0]}
 new ResizeObserver(()=>{const a=view.clientWidth,b=view.clientHeight;if(a&&b){shape=a/b;draw()}}).observe(view);
 root.classList.add('js');window.__obWhy={S,set:i=>go(i,true),clock:c}}
