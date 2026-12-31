/* About page, "Why OpenBatch exists": one jobsite that holds the three areas of work and the four questions. A card or a question
   takes the camera to the place where that work happens, and each place has its own shot list (SHOTS). Left to itself it visits each one in turn.
   Everything on the site repeats every BEAT seconds and each visit lasts one BEAT, so the camera always arrives as the thing it came for happens.
   Illustration only: the press shows no reading, the record shows no figures and the scale carries no numbers. It leans the way the work is meant to go,
   with the new mix the lighter in carbon; it isn't a result. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,clamp,ease,span,times,show,at,words,own,defs,random,find,people,stand,land,turf,fir,bag,truck,slabBase,forms,floatArt,reduce,clock,tween,roll,TIP,RIDE}from'./kit.js';
const B=window.__obBreak,Z=window.__obCam,BEAT=8,P='yw',W=1320,X0=905,X1=1150,SF=392,SB=342,SD=38,B0=684,B1=812;

/* ---------- the lab: a press, and a new mix weighed against the usual one ---------- */
const press=`<path d="M46 402L134 396L152 404H52z" fill="url(#hs-cast)"/><path d="M52 384H132V402H52z" fill="${G('paint')}"/><path d="M58 270h9v116h-9zM117 270h9v116h-9z" fill="${G('steel')}"/><path d="M48 252H136V274H48z" fill="${G('paint')}"/><path d="M48 252H136" stroke="#A9D2C8" stroke-width="2"/><path d="M74 376h36v8H74z" fill="#3B4643"/><g transform="translate(92 376) scale(1.5)">${K.cylinder()}<g id="hs-crk">${B.art(7.5,30)}</g></g><g id="hs-puffs" fill="#C9CFC9"/><g id="hs-ram"><path d="M85 -50h14v54H85z" fill="${G('steel')}"/><path d="M74 2h36v8H74z" fill="#3B4643"/></g><path d="M52 254h80v18H52z" fill="${G('paint')}"/>
<g transform="translate(-58 -74)"><path d="M144 320h12v8h-12z" fill="#3B4643"/><circle cx="150" cy="306" r="16" fill="#3B4643"/><circle cx="150" cy="306" r="13" fill="#FDFCF6"/>${times(7,i=>{const a=Math.PI*(1+i/6);return`<path d="M${f(150+9*Math.cos(a))} ${f(308+9*Math.sin(a))}L${f(150+11.4*Math.cos(a))} ${f(308+11.4*Math.sin(a))}" stroke="#59645F" stroke-width="1.2"/>`})}<path id="hs-ndl" d="M0 1V-9.6" stroke="#B5522F" stroke-width="1.8" stroke-linecap="round"/><circle cx="150" cy="308" r="2" fill="#22322E"/></g>`;
const puff='<path d="M-19 0Q-27 -1 -25 -9Q-22 -16 -14 -14Q-10 -25 2 -22Q10 -21 12 -14Q23 -16 25 -7Q25 0 17 0z" fill="#8FA39C"/><path d="M-20 -8Q-17 -13 -11 -11M-9 -17Q-4 -21 2 -19" stroke="#DCE5E0" stroke-width="2" fill="none" stroke-linecap="round"/>';
const pan=(id,t)=>`<g id="hs-${id}"><path d="M0 0L-23 34M0 0L23 34" stroke="#59645F" stroke-width="1.4"/><path d="M-27 34H27Q24 42 0 42T-27 34z" fill="${G('steel')}"/><g transform="translate(0 34) scale(.86)">${puff}${words(0,-3.6,10.5,'CO₂','#fff',1)}</g>${words(0,54,10,t,INK,1)}</g>`;
const scale=`<path d="M206 346q4 -7 14 -8h16q10 1 14 8z" fill="${G('paint')}"/><path d="M225 340V266h6v74z" fill="${G('steel')}"/>${pan('pa','New mix')}${pan('pb','Usual mix')}<path id="hs-arm" d="M-52 0Q0 -9 52 0L52 3Q0 -3 -52 3z" fill="#2F665C"/><circle cx="228" cy="264" r="5.4" fill="#22322E"/><circle cx="228" cy="264" r="2.2" fill="${LIME}"/>`;
const lab=`<path d="M392 402l66 -6l12 7l-72 4z" fill="url(#hs-cast)"/><path d="M32 158H392V402H32z" fill="url(#hs-wall)"/><path d="M32 366H392V402H32z" fill="url(#hs-floor)"/><path d="M32 365H392" stroke="#8FA097" stroke-width="3"/>
<g transform="translate(252 6)"><path d="M58 178h74v56h-74z" fill="url(#hs-sky)"/><path d="M58 216l18 -16l14 9l20 -15l22 14v26h-74z" fill="#8FB0AC"/>${fir(76,233,30,1)}${fir(116,233,25,0)}<path d="M58 178h74v56h-74z" fill="none" stroke="#fff" stroke-width="5"/></g>
<path d="M160 232H300V239H160z" fill="${G('wood')}"/><path d="M160 232H300" stroke="#F3D6A8" stroke-width="1.8"/><path d="M172 239v9M288 239v9" stroke="#6C4A33" stroke-width="3"/><g transform="translate(188 232) scale(.8)">${bag}</g><g transform="translate(222 232)">${K.cylinder()}</g><g transform="translate(248 232)">${K.cylinder()}</g><path d="M264 232v-26l4 -6h10l4 6v26z" fill="#DCEBEA" stroke="#7FA5A5" stroke-width="1.2"/><path d="M264 232v-14h18v14z" fill="#BDEB73" opacity=".8"/>
<path d="M160 404L296 398L314 405H166z" fill="url(#hs-cast)"/><path d="M168 354h7v46h-7zM280 354h7v46h-7z" fill="${G('wood')}"/><path d="M158 346H298V355H158z" fill="${G('wood')}"/><path d="M158 346H298" stroke="#F3D6A8" stroke-width="1.8"/><path id="hs-ray" d="M313 187L381 187L262 402H128z" fill="url(#hs-beam)"/><g id="hs-motes" fill="#FFF6DC"/>${press}${scale}
<path d="M18 140H406V160H18z" fill="#22322E"/><path d="M32 160H392V168H32z" fill="#22322E" opacity=".16"/><path d="M24 158h14v246H24zM386 158h14v246h-14z" fill="${G('paint')}"/>`;

/* ---------- the board that counts batches, and the open record ---------- */
const board=(x,y,w,h,t)=>`<path d="M${x+16} 336V${y+h}M${x+w-16} 336V${y+h}" stroke="#6C4A33" stroke-width="6"/><path d="M${x+5} ${y+6}h${w}v${h}h${-w}z" fill="#0E2F28" opacity=".2"/><path d="M${x-4} ${y-4}h${w+8}v${h+8}h${-w-8}z" fill="#1B2825"/><path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#FDFCF6"/><path d="M${x} ${y}h${w}v22h${-w}z" fill="${INK}"/>${words(x+10,y+16,12.5,t)}`;
const tally=`${board(672,196,108,64,'Batch again')}${times(5,i=>`<path id="hs-tl${i}" d="${i<4?`M${692+i*15} 228v22`:'M684 246L746 232'}" stroke="${i<4?'#2F665C':'#B5522F'}" stroke-width="4" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`)}`;
const LN=[[1052,74],[1052,60],[1052,68],[1144,70],[1144,52],[1144,64]];
const record=`${board(1040,178,190,100,'The open record')}<path d="M1135 206v66" stroke="#C9D3CC" stroke-width="1.6"/>${words(1052,218,11,'Lab results',INK)}${words(1144,218,11,'Crew notes',INK)}${LN.map(([x,w],i)=>`<path id="hs-ln${i}" d="M${x} ${232+i%3*14}h${w}" stroke="${i<3?'#2F665C':'#7FA947'}" stroke-width="4.6" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`).join('')}`;

/* ---------- the same slab from above. It lies far below the jobsite in the drawing, and the camera cuts to it ---------- */
const OY=2000,{rr,rnd}=random(83),stone=(x0,x1,y0,y1,n,c)=>times(n,()=>{const r=rr(.8,2.6);return`<ellipse cx="${f(rr(x0,x1))}" cy="${f(rr(y0,y1))}" rx="${f(r*1.2)}" ry="${f(r)}" fill="${c[Math.floor(rnd()*c.length)]}"/>`});
const above=`<g id="hs-above" transform="translate(0 ${OY})"><path d="M300 -400H1900V500H300z" fill="#C9B88C"/>${stone(560,1660,-190,300,420,['#A89A74','#DCCFA9','#8D8673','#E8DDBF'])}
${times(26,()=>{const x=rr(600,1600),y=rr(196,280);return`<path d="M${f(x)} ${f(y)}l-5 -9M${f(x)} ${f(y)}l1 -12M${f(x)} ${f(y)}l7 -8" stroke="${['#7E9B62','#5F8056'][Math.floor(rnd()*2)]}" stroke-width="2.4" stroke-linecap="round"/>`})}
<path d="M838 -8H1168V152H838z" fill="#4B4231" opacity=".28"/><path d="M828 -18H1158V142H828z" fill="${G('wood')}"/><path d="M828 -18H1158V-15H828z" fill="#F3D6A8"/>${times(5,i=>`<path d="M${862+i*64} 142h12v8h-12zM${862+i*64} -26h12v8h-12z" fill="#B98A50"/>`)}
<path d="M838 -8H1148V132H838z" fill="#A3ACA6"/>${times(120,()=>{const x=rr(844,1136),y=rr(66,128);return`<path d="M${f(x)} ${f(y)}q${f(rr(4,9))} ${f(rr(-5,-2))} ${f(rr(10,17))} ${f(rr(-1,2))}" stroke="${['#8A948E','#BCC4BE','#7F8984'][Math.floor(rnd()*3)]}" stroke-width="${f(rr(1.4,2.8))}" fill="none" stroke-linecap="round"/>`})}
<path d="M838 -8H1148V62H838z" fill="#B4BCB6"/>${times(6,i=>`<path d="M842 ${2+i*10.5}H1144" stroke="#C6CDC7" stroke-width="1.3"/>`)}<path id="hs-oslick" fill="#BEC6C0"/><path id="hs-oshine" fill="none" stroke="#E6EBE6" stroke-width="1.6" stroke-linecap="round"/>
<path d="M838 -8H1148V-4H838zM838 -8H842V132H838z" fill="#59645F" opacity=".35"/>
<g id="hs-oflt"><path d="M7 -26h13v64H7z" fill="#3A423E" opacity=".3"/><path d="M-6 -32H7V32H-6z" fill="#D5DCDA" stroke="#6C7976" stroke-width="1.4"/><path d="M-3 -30V30" stroke="#fff" stroke-width="2"/><path d="M-3 -6H8V6H-3z" fill="#6C7976"/></g><path id="hs-opsh" stroke="#3A423E" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/><path id="hs-opole" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path id="hs-opole2" stroke="#F2F6F5" stroke-width="1.8" stroke-linecap="round"/>
<g id="hs-oman"><path d="M-12 -26Q26 -30 42 6T-2 42Q-24 20 -12 -26z" fill="#4B4231" opacity=".25"/><path d="M-22 -21h22v13h-22q-6 -6 0 -13zM-10 9h22v13h-22q-6 -6 0 -13z" fill="#2B3A37"/>
<path id="hs-oarm" fill="none" stroke="#2B4A63" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9 -27Q0 -34 9 -27Q17 0 9 27Q0 34 -9 27Q-14 0 -9 -27z" fill="#C5DE4B"/><path d="M4 -30Q17 0 4 30Q12 31 12 24Q18 0 12 -24Q11 -30 4 -30z" fill="#93AB31"/><path d="M-11 -17Q0 -20 13 -17M-11 17Q0 20 13 17" stroke="#EDF1EC" stroke-width="4.4" fill="none"/>
<ellipse cx="-7" rx="19" ry="15" fill="#D9DDD6"/><ellipse cx="-3" rx="15.500" ry="14" fill="#FBFAF3"/><path d="M-17 0H11M-14 -6Q-2 -9 9 -6M-14 6Q-2 9 9 6" stroke="#CDD2CB" stroke-width="2" fill="none" stroke-linecap="round"/></g>
<g id="hs-oh"><circle id="hs-oh0" r="6" fill="#D9A33B"/><circle id="hs-oh1" r="6" fill="#D9A33B"/></g></g>`;

const H={hat:1,glove:'glove',belt:1};
const art=`${land(W,47,[[426,120],[660,92],[884,112],[1010,130],[1262,118],[1300,92]])}
<path d="M640 344Q900 338 1620 344V354Q900 348 640 354z" fill="#8D8673" opacity=".5"/><g id="hs-rm">${truck(0,0)}</g>
<path d="M420 404Q640 394 900 402L896 412Q640 404 424 412z" fill="#8D8673" opacity=".5"/>
${lab}${figure('wa',-1,{skin:'s4',top:'coat',coat:1,sleeve:'coat',pants:'navy',cut:'long',glasses:1,hair:'#15100E'})}
<g transform="translate(108 0)">${tally}</g><g transform="translate(500 354) scale(1.12)">${K.plant(0)}</g>
${record}<g id="hs-rec">${figure('wc',1,{skin:'s1',hat:1,top:'teal',sleeve:'teal',pants:'khaki',cut:'long',hair:'#7A4A2A'})}</g>
${slabBase(X0,X1,SF,SB,SD,17)}<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#A9B1AC"/><path id="hs-shine" fill="#DDE3DC" opacity=".6"/><path id="hs-lines" stroke="#EEF1EB" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".7"/>${forms(X0,X1,SF,SB,SD)}
<path id="hs-heap" fill="#8F9893"/><path id="hs-heap2" fill="none" stroke="#C3CAC4" stroke-width="2" stroke-linecap="round"/><path id="hs-drop" fill="#8F9893"/><path id="hs-drop2" stroke="#BFC7C1" stroke-width="2" stroke-linecap="round" fill="none"/><g id="hs-dust" fill="#D9C79C"/><path id="hs-feed" fill="#97A09A"/><g id="hs-bug"><g transform="scale(1.3)">${K.buggy}</g><g transform="translate(${RIDE[0]*1.3} ${RIDE[1]*1.3}) scale(.72) translate(0 ${-GY})">${figure('wb',1,{...H,skin:'s2',beard:1,pants:'denim',hair:'#17110E'})}</g></g>
<g id="hs-flt"></g>${figure('wd',-1,{...H,skin:'s3',sleeve:'navy',pants:'pants',boots:'rubber',cut:'long',hair:'#2A1C14'})}${turf(-60,W+60,421,1.15,5)}
<g id="hs-front">${times(15,i=>{const x=-330+i*142+[0,46,-30,18][i%4],c=['#54774D','#65895A'][i%2];return`<g transform="translate(${x} ${462+[0,7,3][i%3]})">${times(9,j=>`<path d="M${j*6-26} 14Q${j*6.6-28} ${-10-(j*7%11)} ${j*9.4-40} ${-22-(j*13%17)}Q${j*6.6-21} ${-10-(j*7%11)} ${j*6-20} 14z" fill="${c}"/>`)}</g>`})}</g>${above}`;

/* ---------- the camera ----------
   One shot list for the whole picture and one for each area and question: [seconds, x, y, height on a wide screen, height on a phone, ease].
   'cut' jumps instead of travelling. x may be a function of what is live, to follow the buggy or the float. Each list ends where it starts, so it can repeat.
   Hold a close-up on a tool with nobody in it, or wide enough for the whole head. STILL is the one picture for reduced motion. */
const ALL=[[0,660,250,400,330],[4,664,254,386,312,'soft'],[BEAT,660,250,400,330,'soft']],
 SHOTS=[
 /* new materials: the press, a quick pan to the scale, then the whole lab */
 [[0,120,300,204,240],[1.5,112,328,128,180],[4.5,114,338,116,160,'lin'],[5.1,246,300,198,186],[6.7,250,298,190,176,'lin'],[BEAT,120,300,204,240]],
 /* making it on site: the spout, then along with the buggy to the pour, then up and back */
 [[0,l=>l.bug+14,300,226,250],[1.2,l=>l.bug+30,301,214,235],[3.3,l=>l.bug+58,301,212,230,'lin'],[4.5,l=>l.bug+70,302,210,225,'lin'],[6,760,276,326,290],[6.9,740,278,322,290,'lin'],[BEAT,l=>l.bug+14,300,226,250]],
 /* the pour on record: the crew, in on the float, and up to the board */
 [[0,1098,300,272,300],[1.1,1098,302,264,285,'lin'],[2.5,l=>l.blade+60,301,212,230],[4.1,l=>l.blade+60,301,208,225,'lin'],[5.2,1142,236,170,192],[6.9,1146,234,162,184,'lin'],[BEAT,1098,300,272,300]],
 /* can crews finish it: the float from the side, then from straight above */
 [[0,l=>l.blade+74,302,218,250],[2.6,l=>l.blade+66,301,206,230,'lin'],[2.6,l=>l.blade+60,OY+66,168,260,'cut'],[6.4,l=>l.blade+60,OY+60,206,310,'lin'],[6.4,1096,300,264,290,'cut'],[BEAT,l=>l.blade+74,302,218,250]],
 /* does it perform: the dial, down to the cylinder as the load climbs, the break, and back */
 [[0,132,244,112,120],[1.7,132,240,100,104],[2.9,126,346,98,112],[4.4,126,349,90,104,'lin'],[5.8,130,302,206,235],[6.8,132,302,204,235,'lin'],[BEAT,132,244,112,120]],
 /* can it be done more than once: a batch lands, then a mark goes on the board */
 [[0,760,300,268,280],[2.4,820,306,238,260,'soft'],[4.2,846,308,226,255,'lin'],[5.1,838,242,146,150],[6.6,836,240,136,142,'lin'],[BEAT,760,300,268,280]],
 /* does it lower carbon: a slow move in on the scale */
 [[0,248,296,226,200],[2,250,292,190,186,'soft'],[6,254,288,164,174,'lin'],[BEAT,248,296,226,200,'soft']]],
 STILL=[[205,292,290,330],[690,292,290,330],[1090,292,290,330],[1096,302,270,290],[108,308,204,220],[752,302,236,300],[238,304,196,205]];
const FAR=[['cl',.06],['pk',.14],['hl',.42],['md',.62]];

export function start(root){
 const view=root.querySelector('.yd-view'),svg=view.querySelector('svg'),items=[...root.querySelectorAll('.pp-who>li,.msn-yq>li')];
 svg.innerHTML=`<defs>${defs(P)}<linearGradient id="${P}-beam" x1=".8" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFF1C9" stop-opacity=".5"/><stop offset="1" stop-color="#FFF1C9" stop-opacity="0"/></linearGradient></defs>`+own(P,art);const el=find(svg,P);people(el,['wa','wb','wc','wd']);
 FIG.wc.el.tool.innerHTML='<path d="M-6 -22h25v31h-25z" fill="#437778"/><path d="M-4 -19h21v26h-21z" fill="#fff"/><path d="M-1 -13h15M-1 -8h15M-1 -3h10" stroke="#8FA097" stroke-width="1.6"/>';
 const dots=(e,n)=>{e.innerHTML=times(n,()=>'<circle/>');return[...e.children]},put=(c,x,y,r,o)=>{c.setAttribute('cx',f(x));c.setAttribute('cy',f(y));c.setAttribute('r',f(r));c.setAttribute('opacity',Math.max(0,o).toFixed(2))};
 const motes=dots(el.motes,12),dust=dots(el.dust,9),puffs=dots(el.puffs,7),far=FAR.map(([k,v])=>[svg.querySelector('.ld-'+k),v]),live={bug:B0,blade:1000};
 /* T starts so that the whole picture is held for five seconds before the first visit */
 const S={T:reduce.matches?51:3,p:1,d:1.3};let shape=3.3,sel=-1,auto=true,from=null,move=null;
 function draw(){const T=S.T,u=(T%BEAT+BEAT)%BEAT,w=(s,o=0)=>Math.sin(TAU*T/s+o);
  /* the scale leans toward the usual mix, the heavier in carbon. The technician sets it swinging a little each time, and it comes to rest leaning the same way */
  const a=7+4*Math.exp(-.6*u)*ease(u/.5)*Math.sin(u*3.4)+.5*w(4),r=a*Math.PI/180;at(el.arm,228,264,1,a);at(el.pa,228-51*Math.cos(r),265-51*Math.sin(r));at(el.pb,228+51*Math.cos(r),265+51*Math.sin(r));
  const tap=ease(u/.35)*(1-ease((u-.35)/.7));stand('wa',354,{lean:-4-3*tap,head:-3+2*w(4),hf:[mix(321,309,tap),mix(326,316,tap)+w(4)],hb:[325,336]});
  motes.forEach((c,i)=>{const q=(T/16+i*.0833)%1,x=352-i*31%96-q*92,y=206+q*150+5*Math.sin(TAU*(T/8+i*.37));put(c,x+8*w(16,i),y,.7+i%3*.35,.75*Math.sin(Math.PI*q))});
  const s=B.at(u,{start:.5,touch:1.2,peak:4,rest:4.8,clear:5.8});at(el.ram,0,mix(290,321,s.down));at(el.ndl,150,308,1.001,mix(-88,30,s.load)+(s.load>.5&&u<4?1.4*Math.sin(u*46):0));B.draw(el.crk.firstElementChild,s);el.crk.style.opacity=u>7.2?f(clamp((7.8-u)/.5)*10)/10:'';
  puffs.forEach((c,i)=>{const q=clamp((u-4)/1.1),d=i%2?1:-1;put(c,92+d*(12+q*(9+i*2.6)),340+i*5-8*Math.sin(q*2.4)+6*q,1.4+q*(3+i%3),q>0&&q<1?.62*(1-q):0)});
  /* batches go to the slab one after another; each trip adds a mark to the board */
  const n=Math.floor(T/BEAT),k=u/BEAT,go=ease(span(k,.12,.4)),home=ease(span(k,.62,.92)),x=mix(B0,B1,go-home),tip=ease(span(k,.42,.48))*(1-ease(span(k,.56,.61))),run=Math.sin(Math.PI*span(k,.12,.4))+Math.sin(Math.PI*span(k,.62,.92));live.bug=x;
  at(el.bug,x,392+.7*run*Math.sin(x*.33),1,.35*run*Math.sin(x*.12));el.tub.setAttribute('transform',`rotate(${f(48*tip)} ${TIP})`);show(el.ld,k>.05&&k<.47);el.tread.setAttribute('stroke-dashoffset',f(-x));
  dust.forEach((c,i)=>{const q=(T/.9+i/9)%1,d=k<.5?-1:1;put(c,x+d*(48+q*46),392-q*(8+i%4*4),2+q*7,.42*run*(1-q)*Math.min(1,q*6))});
  const fd=ease(span(k,.01,.03))*(1-ease(span(k,.085,.105))),wb=.8*Math.sin(T*31);show(el.feed,fd>.02);if(fd>.02)el.feed.setAttribute('d',`M${f(716-5*fd)} 280H${f(716+5*fd)}L${f(720+4*fd+wb)} 326H${f(720-4*fd+wb)}z`);
  el['mp0-mb'].setAttribute('stroke-dashoffset',f(-T*49));
  /* it slides off the lip, lands in a heap and slumps */
  const on=ease(span(k,.445,.475))*(1-ease(span(k,.535,.565))),wv=1.3*Math.sin(T*27),hp=ease(span(k,.46,.55)),sl=ease(span(k,.5,.86)),hh=26*hp*(1-sl),hw=hp*(30+34*sl);
  show(el.drop,on>.03);show(el.drop2,on>.03);if(on>.03){el.drop.setAttribute('d',`M${f(912-7*on)} 341Q${f(925+4*on)} 345 ${f(932+7*on+wv)} 382H${f(932-9*on+wv)}Q${f(920-3*on)} 358 ${f(906-4*on)} 351z`);el.drop2.setAttribute('d',`M${f(915+wv*.3)} 347Q${f(927)} 356 ${f(932+wv)} 378`);el.drop2.setAttribute('stroke-dasharray','9 5');el.drop2.setAttribute('stroke-dashoffset',f(-T*150))}
  show(el.heap,hh>.4);show(el.heap2,hh>1.5);if(hh>.4){const c=940+12*sl;el.heap.setAttribute('d',`M${f(Math.max(c-hw,914))} 386Q${f(c-hw*.5)} ${f(384-hh*.7)} ${f(c-4)} ${f(380-hh)}T${f(c+hw*.62)} ${f(382-hh*.34)}T${f(c+hw)} 386Q${f(c)} 391 ${f(Math.max(c-hw,914))} 386z`);el.heap2.setAttribute('d',`M${f(c-hw*.36)} ${f(383-hh*.6)}Q${f(c-hw*.2)} ${f(380-hh*.9)} ${f(c)} ${f(381-hh*.9)}`)}
  /* five marks, then the board is wiped as the next trip sets out */
  const m5=(n+3)%5,wipe=m5?0:ease(span(k,.3,.42));for(let i=0;i<5;i++){const e=el['tl'+i],v=i===m5&&(m5||k>.5)?ease(span(k,.62,.7)):i<m5||(!m5&&k<.5)?1:0;e.setAttribute('stroke-dashoffset',f(100-100*v)/100);e.setAttribute('opacity',!m5&&k<.5?1-wipe:1)}
  pose('wb',{hip:[0,318+.6*w(1.6)*(1-run)],lean:5+4*tip+1.5*run,head:2*w(4),hf:[26,322],hb:[22,327],ff:[9,GY],fb:[-9,GY-1]});
  at(el.rm,mix(920,1010,.5-.5*Math.cos(TAU*T/36)),338,.74);roll(P,0,(920+90*(.5-.5*Math.cos(TAU*T/36)))/.74,T,{go:1});
  /* the mason closes the surface while someone writes it down, and both halves of the record fill in */
  const m=.5-.5*Math.cos(TAU*T/BEAT*1.5),bl=[mix(1096,970,m),mix(369,364,m)],hf=[mix(1198,1162,m),mix(312,306,m)],hb=[hf[0]+20,hf[1]-8];live.blade=bl[0];
  el.shine.setAttribute('d',`M${f(bl[0])} ${SF}H${X1}L${X1+SD} ${SB}H${f(bl[0]+SD)}z`);el.lines.setAttribute('d',times(4,i=>`M${f(Math.max(bl[0],960)+20+i*8)} ${SF-8-i*10}H${f(X1-10+i*7)}`));el.flt.innerHTML=own(P,floatArt([hb[0]+12,hb[1]-5],bl));
  pose('wd',{hip:[mix(1228,1206,m),312],lean:mix(-4,-13,m),head:2,hf,hb,ff:[1206,GY+4],fb:[1234,GY+2]});
  at(el.rec,974*.16,398*.16-52,.84);const bd=[1004,304];place(FIG.wc.el.tool,bd[0],bd[1]+4,0);stand('wc',974,{hip:[974,308],head:3+3*w(4),hf:[bd[0]+7+2.4*w(.5),bd[1]-2+w(1)],hb:[bd[0]-2,bd[1]+7],ff:[986,GY-6],fb:[964,GY-8]});
  const q=(T+BEAT)%16/16;for(let i=0;i<6;i++)el['ln'+i].setAttribute('stroke-dashoffset',f(100-100*ease(span(q,.03+i*.1,.12+i*.1))*(1-ease(span(q,.95,1))))/100);
  /* camera: each list is worked out for this moment, and a change of place blends from the old one to the new, rising a little on a long trip */
  const wide=shape>2.4,X=v=>typeof v==='function'?v(live):v;
  const cam=i=>{if(reduce.matches)return i<0?[660,256,wide?400:330]:[STILL[i][0],STILL[i][1],STILL[i][wide?2:3]];const L=i<0?ALL:SHOTS[i];let j=0;while(j<L.length-1&&u>=L[j+1][0])j++;const A=L[j],N=L[j+1]||A,g=wide?3:4,ca=[X(A[1]),A[2],1/A[g]];
   if(N===A||N[5]==='cut')return[ca[0],ca[1],A[g]];const c=Z.go(ca,[X(N[1]),N[2],1/N[g]],Z.E[N[5]||'soft'](clamp((u-A[0])/(N[0]-A[0]))));return[c[0],c[1],1/c[2]]};
  let c=cam(sel);if(from!==null&&S.p<1){let o=typeof from==='number'?cam(from):from;if((o[1]>1000)!==(c[1]>1000))o=c;const e=Z.E.io(S.p),z=Z.go([o[0],o[1],1/o[2]],[c[0],c[1],1/c[2]],e),up=1+Math.min(.5,Math.abs(o[0]-c[0])/1300)*clamp((400-Math.max(o[2],c[2]))/150)*Math.sin(Math.PI*e);c=[z[0],z[1]-(up-1)*60,up/z[2]]}
  S.c=c;const over=c[1]>1000,all=W/shape,vh=wide?(c[2]>300?mix(c[2],c[2]*all/400,clamp((c[2]-300)/100)):c[2]):Math.max(c[2],0),vw=vh*shape,hit=reduce.matches?[0,0]:Z.jolt(u-4,sel===4||sel===0?1.5:0);
  const cx=(over?c[0]:vw>W+200?W/2:clamp(c[0],vw/2-200,W+200-vw/2))+hit[0],cy=(over?c[1]:Math.min(c[1],446-vh/2))+hit[1];svg.setAttribute('viewBox',`${f(cx-vw/2)} ${f(cy-vh/2)} ${f(vw)} ${f(vh)}`);
  /* mountains, hills and distant trees keep back as the camera comes in; the grass in front goes by faster */
  show(el.above,over);if(!over){const z=Math.max(.8,400/vh);for(const[e,v]of far){const s=Math.pow(z,v-1),d=v<.1?9*w(48):0;e.setAttribute('transform',`translate(${f(cx-(W/2+(cx-W/2)*v)*s+d)} ${f(322-322*s)}) scale(${s.toFixed(4)})`)}
   const s=Math.pow(z,.35);el.front.setAttribute('transform',`translate(${f(cx-(W/2+(cx-W/2)*1.35)*s)} ${f(cy+vh/2+Math.max(0,446-cy-vh/2)*1.7-446*s)}) scale(${s.toFixed(4)})`)}
  else{const b=bl[0],mx=mix(1214,1190,m);at(el.oflt,b,97);const ha=[mx-24,95],hc=[mx-46,97],P0=[b+6,97],P1=[mx-8,93],ln=`M${f(P0[0])} 97L${f(P1[0])} 93`;el.opole.setAttribute('d',ln);el.opole2.setAttribute('d',ln);el.opsh.setAttribute('d',`M${f(P0[0]+7)} 108L${f(P1[0]+7)} 104`);at(el.oman,mx,97);
   el.oarm.setAttribute('d','M0 24L-14 18L-24 -1M0 -24L-24 -18L-44 0');at(el.oh0,...ha);at(el.oh1,...hc);el.oslick.setAttribute('d',`M${f(b)} 65H1148V129H${f(b)}z`);el.oshine.setAttribute('d',times(4,i=>`M${f(b+16+i*7)} ${74+i*15}H${1138-i*9}`))}}
 const clk=clock(view,d=>{const b=Math.floor(S.T/BEAT);S.T+=d;S.p=Math.min(1,S.p+d/S.d);if(auto&&Math.floor(S.T/BEAT)>b)go(sel+1>=items.length?-1:sel+1)},draw);
 function go(i,user){if(user)auto=false;from=S.p<1&&S.c?S.c:sel;sel=i;items.forEach((e,j)=>{e.classList.toggle('on',j===i);e.querySelector('button').setAttribute('aria-pressed',j===i)});
  /* the running clock moves the camera; while the picture is paused or still, a tween does */
  move?.pause?.();S.p=0;S.d=S.c&&i>=0&&Math.abs(S.c[0]-STILL[i][0])>500?1.8:1.3;if(clk.held||reduce.matches)move=tween(S,{p:1},{duration:1300,ease:'linear',onUpdate:draw});clk.wake()}
 items.forEach((e,i)=>{const b=e.querySelector('button');b.disabled=false;b.addEventListener('click',()=>go(sel===i&&!phone.matches?-1:i,true))});
 /* on a phone the picture stays in view and goes to the part being read */
 const phone=matchMedia('(max-width:820px)'),read=new IntersectionObserver(es=>{if(!phone.matches)return;for(const e of es)if(e.isIntersecting&&sel!==items.indexOf(e.target))go(items.indexOf(e.target),true)},{rootMargin:'-58% 0px -34% 0px'});items.forEach(e=>read.observe(e));
 if(phone.matches)sel=0;
 new ResizeObserver(()=>{const a=view.clientWidth,b=view.clientHeight;if(a&&b){shape=a/b;draw()}}).observe(view);
 root.classList.add('js');
 /* for checking and recording: still(i, t) shows place i at t seconds; seek(t) shows the unattended film at t seconds */
 window.__obWhy={S,set:i=>go(i,true),clock:clk,still(i,t){move?.pause?.();auto=false;clk.hold(true);from=null;S.p=1;sel=i;S.T=t;draw()},
  seek(t){move?.pause?.();auto=false;clk.hold(true);const at=t+3,n=Math.floor(at/BEAT)%(items.length+1),u=at%BEAT;sel=n-1;from=n?n-2:items.length-1;S.p=t<5?1:clamp(u/1.3);S.T=at;items.forEach((e,j)=>e.classList.toggle('on',j===sel));draw()}}}
