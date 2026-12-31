/* Home page, "What's available now, and what's planned": one road across both lists. What exists stands on finished concrete in full colour;
   what is planned is the same road carried on as a drawing. When the section comes on screen a mason floats the road from left to right and
   the drawing turns real behind the blade, up to the join. It plays once and stops there, because the planned half stays a drawing.
   Pointing at a line in either list, or tabbing to it, moves the thing it names; the things are links to the same places.
   When something is released, move its line in src/pages/home.html, and its drawing from PLAN to NOW here, in the same order.
   Illustration only: no real people and no results. The phone alone is in colour among the plans, because its demo is open. */
import{K,G,FIG,figure,pose,TAU,GY,INK,LIME,f,mix,clamp,ease,span,times,at,words,own,defs,find,people,land,turf,fir,truck,roll,floatArt,reduce,clock,tween}from'./kit.js';
const W=800,TOP=82,H=400,A=window.__obArt,MID=[84,242,400,558,716],SHOWS=8.2;
const box=(x,y,w,h,c,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${o}/>`,line=(d,c,w,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;

/* ---------- available now: each thing stands on 0 0 and is at most 150 wide ---------- */
const press=`<g transform="translate(-24 0) scale(.9)">${A.testPress}</g><g transform="translate(40 2) scale(1.35)">${K.cylinder()}</g><g transform="translate(62 6) scale(1.35)">${K.cylinder()}</g>`;
const plan=`${box(-50,-120,6,122,'#6C4A33')}${box(28,-120,6,122,'#6C4A33')}${box(-68,-160,122,92,'#1B2825','rx="4"')}${box(-63,-155,112,82,'#FDFCF6')}<path d="M-63 -100Q-20 -96 -4 -118T49 -146V-155H-63z" fill="#C9D6A9"/>${line('M-63 -88Q-6 -88 8 -110T49 -132','#A9B1AC',13)}${line('M-63 -88Q-6 -88 8 -110T49 -132','#fff',1.8,'stroke-dasharray="6 5"')}
<g id="hs-pin"><path d="M-14 -96C-26 -112 -30 -118 -30 -127A16 16 0 0 1 2 -127C2 -118 -2 -112 -14 -96z" fill="#C2543B"/><circle cx="-14" cy="-127" r="6" fill="#fff"/></g><g transform="translate(56 0) scale(.62)">${K.sack(-50,0)}</g>`;
const book=(x,h,c,id='')=>`<g ${id}>${box(x,-102-h,11,h,c)}${box(x,-102-h+6,11,3,'#fff','opacity=".7"')}</g>`;
const library=`${box(-6,-92,12,94,'#6C4A33')}<path d="M-52 -92H52V-100H-52z" fill="#8A5A2E"/>${box(-48,-168,96,68,'#F3E3C2')}${box(-41,-160,82,58,'#4F3725')}<g id="hs-bk">${book(-14,48,LIME)}</g>${book(-38,44,'#437778')}${book(-26,40,'#C2543B')}${book(-2,43,'#E9C46A')}${book(10,38,'#2F665C')}<g transform="rotate(12 30 -102)">${book(23,42,'#76A7A6')}</g><path d="M-41 -102H41" stroke="#F3D6A8" stroke-width="3"/><path d="M-60 -164L0 -200L60 -164L55 -157L0 -190L-55 -157z" fill="#2F665C"/><path d="M-48 -162L0 -190L48 -162V-160H-48z" fill="#F3E3C2"/>`;
const arm=(i,y,w,d,t,c,ink)=>`<g id="hs-ar${i}"><path d="${d>0?`M${-w*.36} ${y}H${w*.6}L${w*.6+15} ${y+13}L${w*.6} ${y+26}H${-w*.36}z`:`M${w*.36} ${y}H${-w*.6}L${-w*.6-15} ${y+13}L${-w*.6} ${y+26}H${w*.36}z`}" fill="${c}"/>${words(d*w*.13,y+19,16.5,t,ink,1)}</g>`;
const post=`${box(-5,-188,10,190,'#6C4A33')}<path d="M-7 -188L0 -198L7 -188z" fill="#4F3725"/>${arm(0,-180,92,1,'Map','#2F665C','#fff')}${arm(1,-148,92,-1,'Events','#E9C46A',INK)}${arm(2,-116,92,1,'Terms','#437778','#fff')}${arm(3,-84,92,-1,'Lessons',LIME,INK)}`;
const NOW=[press,plan,library,post];

/* ---------- planned ---------- */
const flake=(x,y,r)=>`<g transform="translate(${x} ${y})">${line([0,60,120].map(a=>{const c=r*Math.cos(a*TAU/360),s=r*Math.sin(a*TAU/360);return`M${f(-c)} ${f(-s)}L${f(c)} ${f(s)}`}).join(''),'#7FA5A5',2)}</g>`;
/* as a line drawing the truck's drum needs its outline, which in colour comes from a clip, and not the shading laid over its stripes */
const mixer=truck('p',0).replace(/<path d="M-4 -52H224V52H-4z" fill="url[^>]*>/,'').replace('<path d="M37 -35.500',m=>line(/-dc"><path d="([^"]+)/.exec(truck('p',0))?.[1]||'','#000',2)+m);
const cold=`<g transform="translate(9 -34) scale(.33)">${mixer}</g><path d="M-70 0L-52 -24H74L62 0z" fill="#C6CDC7"/><path d="M-60 -2Q-62 -24 -44 -32Q-20 -40 -6 -32Q12 -40 30 -32Q52 -40 66 -28Q74 -20 66 -2Q46 4 30 -2Q8 5 -10 -2Q-34 5 -60 -2z" fill="#E9C46A"/>${line('M-34 -34Q-40 -18 -34 0M-6 -32Q-12 -16 -10 -2M30 -32Q24 -16 30 -2','#A8703C',2)}${[[-54,-150,9],[-14,-172,7],[24,-148,9],[60,-166,7],[-34,-128,5],[50,-130,5]].map(v=>flake(...v)).join('')}`;
const road=`<path d="M-74 0L-6 -108H8L70 0z" fill="#C6CDC7"/>${line('M0 -6V-24M0 -40V-54M1 -68V-78M1 -90V-97','#fff',4)}${[[-58,0,1],[54,0,1],[-36,-44,.62],[35,-44,.62]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 -34H4L12 -3H-12z" fill="#D8694A"/><path d="M-7 -22H7L9 -13H-9z" fill="#fff"/><path d="M-16 -4H16V1H-16z" fill="#B24E33"/></g>`).join('')}
${box(-3,-134,6,30,'#6C4A33')}<path d="M-56 -178H56V-134H-56z" fill="#fff"/>${words(0,-150,18,'Your road',INK,1)}`;
const phone=`${box(-46,-178,92,180,'#1B2825','rx="15"')}<g class="yn-real">${box(-39,-168,78,158,'#FDFCF6','rx="8"')}<path d="M-39 -160Q-39 -168 -31 -168H31Q39 -168 39 -160V-142H-39z" fill="${INK}"/>${words(0,-150,11.5,'Field Record','#fff',1)}${times(4,i=>`${box(-31,-133+i*23,62,17,'#E8EEE6','rx="3"')}<g id="hs-ck${i}"><circle cx="-21" cy="${-124.500+i*23}" r="5.4" fill="#2F665C"/>${line(`M-23.600 ${-124.500+i*23}l2 2.200l3.600 -4.400`,'#fff',1.5)}</g>${line(`M-10 ${-124.500+i*23}h${[30,22,34,18][i]}`,'#8FA097',3)}`)}${box(-31,-36,62,18,LIME,'rx="9"')}</g>`;
const plant=`<g transform="translate(-33 0) scale(.52)">${K.plant(0)}</g>`;
const pail=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${line('M-19 -40Q0 -76 19 -40','#59645F',2)}<path d="M-20 -42H20L16 0H-16z" fill="#fff"/><path d="M-22 -47H22V-40H-22z" fill="#2F665C"/><path d="M-18.500 -29H18.500L17 -11H-17z" fill="#2F665C"/></g>`;
const premix=`<g transform="translate(-26 0) scale(1.08)">${K.sack(-50,0)}</g>${pail(38,2,.92)}${pail(64,8,.74)}`;
const PLAN=[cold,road,phone,plant,premix],TAGS=[['Results','Trials','Research','Tools','Talks'],['Phase II','Next road','App','Plant','Premix']];

/* ---------- the road: its top, its near face with each name set into it, and the ground around it ---------- */
const strip=(i,plan)=>`<path d="M-10 432L-10 410H${W+10}V432z" fill="#CDD3CC"/><path d="M-10 432H${W+10}V490H-10z" fill="#AEB6AF"/><path d="M-10 432H${W+10}" stroke="#F1F3EE" stroke-width="2.500"/>${MID.slice(1).map((x,j)=>`<path d="M${(x+MID[j])/2} 410V490" stroke="#8F9A93" stroke-width="2"/>`).join('')}${TAGS[i].map((t,j)=>`<text class="yn-tag" data-j="${j}" x="${MID[j]}" y="460" text-anchor="middle">${t}</text>`).join('')}`;
const stand=(list,j0='')=>list.map((a,j)=>`<g transform="translate(${MID[j]} 408)"><g id="hs-ob${j0}${j}" class="yn-ob">${a}</g></g>`).join('');
const hits=(list)=>list.map((href,j)=>`<a href="${href}" tabindex="-1" data-j="${j}"><rect x="${MID[j]-78}" y="190" width="156" height="286" fill="transparent"/></a>`).join('');
const TREE=[[24,104],[160,78],[322,96],[478,84],[636,108],[790,90]];

export function start(root){
 const views=[...root.querySelectorAll('.yn-view')],rows=views.map(v=>[...v.parentNode.querySelectorAll('li>a')]),S={T:reduce.matches?SHOWS:0,on:[0,0,0,0,0],ck:1},svgs=views.map(v=>v.querySelector('svg'));
 const crewed=`${figure('ya',-1,{skin:'s4',top:'lime',sleeve:'navy',pants:'denim',hat:1,cut:'long',hair:'#15100E'})}${figure('yb',-1,{skin:'s1',top:'navy',sleeve:'navy',pants:'khaki',hat:1,beard:1,hair:'#5A3B26'})}`;
 const drawn=(p,a)=>`<g class="yn-bp">${own(p,a)}</g>`,firs=t=>t.map(([x,h],i)=>fir(x,372,h,i)).join(''),ground='<path d="M-10 372H810" fill="none" stroke="#000"/>';
 /* the left half is there twice: the drawing underneath, and the finished one that the blade uncovers */
 svgs[0].innerHTML=`<defs>${defs('yn')}<clipPath id="yn-clip"><rect id="yn-cut" x="-10" y="0" width="0" height="500"/></clipPath></defs>${drawn('yo',firs(TREE)+ground+stand(NOW)+strip(0))}
<g clip-path="url(#yn-clip)">${own('yn',`<g transform="translate(70 46)">${land(W,71,TREE.map(([x,h])=>[x-70,h]),10).replace(K.cloud(-120,66,1.1),'').replace(K.cloud(310,108,.8),'')}</g>${stand(NOW)}<g id="hs-ob4">${crewed}</g>${strip(0)}`)}</g><path id="yn-wet" d="M0 410V432" stroke="#8F9A93" stroke-width="3"/>${own('yn',`<g id="hs-fl"></g>${figure('yc',1,{skin:'s3',top:'lime',sleeve:'navy',pants:'pants',boots:'rubber',hat:1,glove:'glove',belt:1,hair:'#2A1C14'})}`)}${hits(rows[0].map(a=>a.getAttribute('href')))}`;
 svgs[1].innerHTML=`<defs>${defs('yp')}</defs>${drawn('yp',firs(TREE.slice(1,-1))+ground+stand(PLAN)+strip(1))}${hits(rows[1].map(a=>a.getAttribute('href')))}`;
 const el=find(svgs[0],'yn'),pl=find(svgs[1],'yp');people(el,['ya','yb','yc']);roll('yp','p',0,0);
 for(const e of svgs)e.setAttribute('viewBox',`0 ${TOP} ${W} ${H}`);

 function draw(){const T=S.T,go=clamp(T/6.2),e=go<.86?go*1.075:mix(.9245,1,ease((go-.86)/.14)),X=mix(-190,655,e),up=ease(span(T,6.2,7.4)),talk=S.on[4],step=X+190,mv=1-ease(span(go,.92,1));
  /* walking, then the pole comes upright and the other hand opens towards the two who are listening */
  const cyc=TAU*step/92,foot=o=>{const p=((step/92+o)%1+1)%1,q=(p-.5)*2;return p<.5?[46*(.5-2*p),0]:[46*(ease(q)-.5),-9*Math.sin(Math.PI*q)]},a=foot(0),b=foot(.5),GD=26;
  const hip=[X,311+GD+1.6*Math.cos(2*cyc)*mv],hf=[mix(X+36,X+28,up),mix(316,312,up)+GD],wave=ease(span(T,7.2,8.2))*.55+talk*.45,hb=[mix(X+16,X+mix(20,50,wave),up),mix(324,mix(330,276,wave),up)+GD-6*Math.sin(TAU*talk)];
  const blade=[mix(X+176,X+30,up),mix(424,426,up)];
  el.fl.innerHTML=own('yn',up<.02?floatArt([hf[0]+0,hf[1]],blade):`<path d="M${f(blade[0])} ${f(blade[1]-4)}L${f(mix(hf[0],hf[0]+4,up))} ${f(mix(hf[1],228,up))}" stroke="#6C7976" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(blade[0]-18)} ${f(blade[1]+5)}l18 -14h12l-17 14z" fill="#D5DCDA" stroke="#6C7976" stroke-width="1.2"/>`);
  pose('yc',{hip,lean:mix(9,1,up),head:-3*talk,hf,hb,ff:[X+mix(12,a[0],mv),GY+GD+a[1]*mv],fb:[X+mix(-11,b[0],mv),GY+GD+b[1]*mv-2]});
  const edge=mix(X+170,W+12,ease(span(T,6,6.4)));el.cut.setAttribute('width',f(Math.max(0,(T>6?edge:X+170)+10)));at(el.wet,T>6?edge:X+170,0);el.wet.style.opacity=T<6.7?1:0;
  pose('ya',{hip:[738,317],lean:-2,head:-2-5*talk,hf:[726,340],hb:[734,342],ff:[726,GY+6],fb:[749,GY+4]});pose('yb',{hip:[781,317],lean:-2,head:-3+6*talk,hf:[769,341],hb:[777,342],ff:[769,GY+6],fb:[792,GY+4]});
  /* what each finished thing does when it is pointed at */
  const n=S.on;for(const r of svgs[0].querySelectorAll('.oo-ram'))r.setAttribute('transform',`translate(0 ${f(-14*n[0])})`);
  at(el.pin,0,-16*n[1]);at(el.bk,0,-17*n[2]);for(let i=0;i<4;i++)el['ar'+i].setAttribute('transform',`rotate(${f((i%2?1:-1)*5*Math.sin(Math.PI*2*n[3]))} 0 -100)`);
  for(let i=0;i<4;i++)pl['ck'+i].style.opacity=clamp(S.ck*4.6-i)}
 const c=clock(views[0],d=>{S.T=Math.min(SHOWS,S.T+d);return S.T<SHOWS},draw);

 let lib=null;import(new URL('../start-scene/vendor/anime.esm.min.js',import.meta.url)).then(m=>lib=m).catch(()=>{});
 /* a plan is drawn again, line by line */
 const ATT=['pathLength','stroke-dasharray','stroke-dashoffset','stroke-linecap','style'];let tidy=null;
 const redraw=j=>{if(!lib||reduce.matches)return;tidy?.();const all=[...pl['ob'+j].querySelectorAll('path,rect,circle,ellipse')].filter(e=>!e.closest('clipPath')),was=all.map(e=>ATT.map(a=>e.getAttribute(a)));
  const run=lib.animate(lib.svg.createDrawable(all),{draw:['0 0','0 1'],duration:900,ease:'inOutQuad',delay:lib.stagger(420/all.length),onComplete:()=>tidy?.()});
  tidy=()=>{tidy=null;run.pause();all.forEach((e,n)=>ATT.forEach((a,m)=>was[n][m]===null?e.removeAttribute(a):e.setAttribute(a,was[n][m])))};
  if(j===2){S.ck=0;tween(S,{ck:1},{duration:1500,ease:'linear',onUpdate:draw})}};
 const pick=(k,j,on)=>{const a=rows[k][j],was=a.classList.contains('on');a.classList.toggle('on',on);svgs[k].querySelectorAll(`.yn-tag[data-j="${j}"]`).forEach(t=>t.classList.toggle('on',on));if(!on||was)return;
  if(k)return redraw(j);if(S.T<SHOWS)return;const o={v:0};tween(o,{v:1},{duration:900,ease:'linear',onUpdate(){S.on[j]=j===3?o.v:Math.sin(Math.PI*o.v);draw()},onComplete(){S.on[j]=0;draw()}})};
 rows.forEach((r,k)=>r.forEach((a,j)=>{for(const t of[a,svgs[k].querySelector(`a[data-j="${j}"]`)]){t.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')pick(k,j,true)});t.addEventListener('pointerleave',()=>pick(k,j,false))}
  a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))pick(k,j,true)});a.addEventListener('blur',()=>pick(k,j,false))}));
 reduce.addEventListener('change',()=>{S.T=SHOWS;draw()});
 root.classList.add('js');window.__obReady={S,draw,pick,seek(t){c.hold(true);S.T=t;draw()}}}
