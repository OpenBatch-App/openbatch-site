/* Why OpenBatch, "What's standing between a good mix and a real pour?": one small picture for each of the four cards.
   Each svg[data-pic] plays its own short story, the problem first and then what a trial does, and starts again after a pause.
   The heroes are the mix, the crew and the record, so no mobile plant is drawn here. Nothing is a result: no figures, names or strengths.
   Reduced motion shows the last moment of each, where the answer is in place. Figures and land come from kit.js. */
import{K,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,ease,span,times,words,own,defs,find,people,stand,land,silo,slabBase,forms,floatArt,post,reduce,clock}from'./kit.js';
const W=480,LOOP=11,END=9.6,H={hat:1,glove:'glove',belt:1},wave=(T,s,o=0)=>Math.sin(TAU*T/s+o);
/* the logo is on the sacks, so the row carries no corner badge */
const line=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* comes up with a small overshoot between a and b */
const pop=(T,a,b)=>{const p=span(T,a,b);return p<=0?0:p>=1?1:1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
const tick=(id,x,y,r=13)=>`<g transform="translate(${x} ${y})"><g id="hs-${id}"><circle r="${r}" fill="${LIME}" stroke="${INK}" stroke-width="2"/>${line(`M${-r*.42} 0l${r*.32} ${r*.36}l${r*.56} ${-r*.7}`,INK,3)}</g></g>`;
const grow=(e,p)=>{e.setAttribute('transform',`scale(${Math.max(.001,p).toFixed(3)})`);e.style.opacity=p>0?1:0};

/* three concrete steps: front face, top, and the number cast into the front */
const step=(x,y,w,n)=>`<path d="M${x} ${y}h${w}V470h${-w}z" fill="#B9C0B9"/><path d="M${x} ${y}h${w}V${y+30}h${-w}z" fill="#C6CDC7"/><path d="M${x} ${y}l14 -14h${w}l-14 14z" fill="#E3E8E1"/><path d="M${x} ${y}V470" stroke="#8F9A93" stroke-width="2"/>${words(x+w/2,y+44,24,n,INK,1)}`;
const bowl=`<path d="M-30 -34H30Q28 -4 10 0H-10Q-28 -4 -30 -34z" fill="${G('white')}"/><path d="M-30 -34H30" stroke="#6C7976" stroke-width="3"/><path d="M-26 -34Q0 -46 26 -34z" fill="#8F9893"/><path d="M4 -38L20 -70" stroke="#6C4A33" stroke-width="5" stroke-linecap="round"/>`;
/* a small slab in its forms, seen from the near corner */
const panel=(x0,x1,sf,sb,sd)=>`${slabBase(x0,x1,sf,sb,sd,17)}<path d="M${x0} ${sf}H${x1}L${x1+sd} ${sb}H${x0+sd}z" fill="#A9B1AC"/>`;

const tank=(x,name)=>`<g transform="translate(${x} 366)">${silo(68,206)}<path d="M-34 -156h68v28h-68z" fill="${INK}"/>${words(0,-136,15,name,'#fff',1)}</g>`;
const sack=`<path d="M-24 -76q-1 -18 8 -19q8 0 10 18M7 -77q2 -18 10 -18q8 0 8 19" fill="none" stroke="#C9A24E" stroke-width="3"/><path d="M-32 -77Q-38 -38 -33 -5Q-32 0 -26 0H26Q32 0 33 -5Q38 -38 32 -77Q0 -84 -32 -77z" fill="${G('white')}"/><path d="M-32 -77Q-14 -69 0 -76T32 -77M-27 -72Q-31 -38 -27 -8M27 -72Q31 -40 27 -8" fill="none" stroke="#A9AEA3" stroke-width="1.4"/><rect x="-31" y="-55" width="62" height="26" rx="3" fill="${LIME}"/>${words(0,-36.5,15,'New',INK,1)}${K.logo(-8,-25,.16,'#2F665C')}`;
const board='<path d="M-6 -22h25v31h-25z" fill="#437778"/><path d="M-4 -19h21v26h-21z" fill="#fff"/><path d="M-1 -13h15M-1 -8h15M-1 -3h10" stroke="#8FA097" stroke-width="1.6"/>';
const ROWS=['Mix','Fresh tests','Strength','Crew notes'];

const PICS={
 /* small batch, mock-up, full pour: each step holds more concrete than the one before */
 steps:{p:'pa',ids:['pf'],
  art:()=>`${land(W,41,[[26,92],[236,70],[452,86]])}${step(18,362,138,'1')}${step(156,322,138,'2')}${step(294,282,200,'3')}
<g transform="translate(116 356)"><g id="hs-a0">${bowl}</g></g><g transform="translate(232 316)"><g id="hs-a1"><g transform="translate(-232 -346)">${panel(180,266,346,326,18)}${forms(180,266,346,326,18)}</g></g></g>
<g transform="translate(396 276)"><g id="hs-a2"><g transform="translate(-396 -306)">${panel(304,472,306,268,26)}${forms(304,472,306,268,26)}<path d="M330 296h110M342 286h112M352 277h108" stroke="#8F9893" stroke-width="1.4" opacity=".7"/></g></g></g>
${figure('pf',1,{...H,skin:'s3',top:'lime',sleeve:'navy',pants:'denim',cut:'long',hair:'#15100E'})}`,
  init(e){FIG.pf.el.tool.innerHTML=board},
  draw(e,T){[.6,3,5.4].forEach((t,i)=>grow(e['a'+i],pop(T,t,t+.8)));
   const look=ease(span(T,2.6,3.4))*5+ease(span(T,5,5.8))*6;place(FIG.pf.el.tool,82,266,0);
   stand('pf',50,{hip:[50,267],head:4-look+wave(T,3.4),hf:[89+2*wave(T,.45),261],hb:[80,272],ff:[62,356],fb:[39,354]})}},
 /* every silo is busy, so the new cement arrives in sacks and the trial goes ahead beside them */
 silo:{p:'pb',ids:['pg'],
  art:()=>`${land(W,29,[[288,86],[350,112],[462,96]])}<path d="M22 284H222" stroke="#4E5C57" stroke-width="5"/>${tank(50,'Cement')}${tank(124,'Slag')}${tank(198,'Fly ash')}
${[50,124,198].map((x,i)=>`<g transform="translate(${x} 142)"><g id="hs-b${i}"><rect x="-31" y="-14" width="62" height="25" rx="12.500" fill="#fff" stroke="${INK}" stroke-width="2"/>${words(0,4,14,'In use',INK,1)}</g></g>`).join('')}
<ellipse cx="324" cy="404" rx="96" ry="7" fill="#24403A" opacity=".14"/><g id="hs-s0">${sack}</g><g id="hs-s1">${sack}</g>${tick('t0',326,268,16)}
${figure('pg',-1,{...H,skin:'s1',pants:'khaki',beard:1,hair:'#4A2C1A'})}`,
  init(e){FIG.pg.el.tool.innerHTML=board},
  draw(e,T){[0,1,2].forEach(i=>grow(e['b'+i],pop(T,.4+i*.5,1+i*.5)));
   [[289,3.1],[363,4.1]].forEach(([x,t],i)=>{const p=ease(span(T,t,t+1.3)),b=Math.sin(Math.PI*span(T,t+1.3,t+1.7));e['s'+i].setAttribute('transform',`translate(${x} ${f(mix(60,404,p))}) scale(${f(1.12*100*(1+.03*b))/100} ${f(1.12*100*(1-.04*b))/100})`)});
   grow(e.t0,pop(T,6.1,6.7));place(FIG.pg.el.tool,424,308,0);
   stand('pg',450,{lean:0,head:-2-5*ease(span(T,2.9,3.6))*(1-ease(span(T,5,5.8)))+wave(T,3.3),hf:[417+2*wave(T,.45),303],hb:[426,314]})}},
 /* the engineer has an empty form to sign, then the record fills in */
 record:{p:'pc',ids:['ph','pi'],
  art:()=>`${land(W,53,[[24,106],[196,84],[300,92],[456,110]])}<path d="M168 330V404M312 330V404" stroke="#4F3725" stroke-width="7"/><rect x="142" y="136" width="196" height="206" rx="9" fill="${INK}"/><rect x="151" y="145" width="178" height="188" rx="4" fill="#FDFCF6"/><path d="M151 149q0 -4 4 -4h170q4 0 4 4v32h-178z" fill="${LIME}"/>${words(240,170,18,'Trial record',INK,1)}
${ROWS.map((t,i)=>`${i?`<path d="M164 ${184+i*37}H316" stroke="#D5DCD2" stroke-width="1.5"/>`:''}${words(166,209+i*37,17,t,INK)}<circle cx="304" cy="${203+i*37}" r="11" fill="none" stroke="#8FA097" stroke-width="2" stroke-dasharray="4 3.500"/>${tick('r'+i,304,203+i*37,12)}`).join('')}
<path d="M176 420h128v8h-128z" fill="${G('wood')}"/>${[204,240,276].map(x=>`<g transform="translate(${x} 420) scale(1.35)">${K.cylinder()}</g>`).join('')}
${figure('ph',1,{skin:'s2',hat:1,top:'teal',sleeve:'teal',pants:'navy',cut:'long',hair:'#17110E',glasses:1})}${figure('pi',-1,{...H,skin:'s4',top:'lime',sleeve:'navy',pants:'denim',boots:'rubber',hair:'#15100E'})}`,
  draw(e,T){ROWS.forEach((_,i)=>grow(e['r'+i],pop(T,2.2+i*1.1,2.8+i*1.1)));
   const pt=ease(span(T,1.4,2.1))*(1-ease(span(T,6.4,7.2))),y=mix(214,326,span(T,2.2,6));
   stand('pi',404,{lean:mix(-1,-3,pt),head:mix(-2,-4,pt)+1.5*wave(T,3.7),hf:[mix(392,346,pt),mix(336,Math.max(252,y),pt)],hb:[402,338]});
   const nod=ease(span(T,6.8,7.2))*(1-ease(span(T,8.6,9)));
   stand('ph',76,{lean:2,head:2+1.5*wave(T,4.1)+5*nod*Math.sin(TAU*T/.9),hf:[91,mix(332,318,nod)],hb:[80,336]})}},
 /* two masons and a panel small enough to get wrong */
 finish:{p:'pd',ids:['pj','pk'],
  art:()=>`${land(W,31,[[18,96],[226,78],[462,112]])}${post(222,216,'Mock-up',116)}${figure('pj',1,{...H,skin:'s1',top:'navy',sleeve:'navy',pants:'khaki',cut:'long',hair:'#7A4A2A'})}
${slabBase(66,300,404,350,42,17)}<path d="M66 404H300L342 350H108z" fill="#A9B1AC"/>${times(9,i=>`<path d="M${f(84+i*25)} ${f(396-(i*17%36))}q13 -5 27 1" stroke="#7F8984" stroke-width="2.200" fill="none" opacity=".75"/>`)}<path id="hs-sm" fill="#DDE3DC"/>${forms(66,300,404,350,42)}
<g id="hs-fl"></g>${figure('pk',-1,{...H,skin:'s3',sleeve:'navy',boots:'rubber',cut:'long',hair:'#2A1C14'})}`,
  draw(e,T){const go=span(T,.8,8.4)*3,k=Math.min(2,Math.floor(go)),u=go-k,m=u<.62?ease(u/.62):1-ease((u-.62)/.38),v=[.18,.5,.82][k],y=mix(404,350,v),sh=42*v;
   const l=86+sh,r=282+sh,bl=[mix(r,l+18,m),y-3];
   const done=i=>i<k||T>=8.4?1:i===k?(u<.62?m:1):0;
   e.sm.setAttribute('d',[0,1,2].map(i=>{const p=done(i);if(p<=0)return'';const a=mix(404,350,i/3)-(i?0:1),b=mix(404,350,(i+1)/3),sa=42*i/3,sb=42*(i+1)/3,L0=66,R0=300,xa=mix(R0,L0,p);return`M${f(xa+sa)} ${f(a)}H${f(R0+sa)}L${f(R0+sb)} ${f(b)}H${f(xa+sb)}z`}).join(''));
   const hf=[mix(364,318,m),mix(312,306,m)],hb=[hf[0]+20,hf[1]-8];e.fl.innerHTML=own('pd',floatArt([hb[0]+12,hb[1]-5],bl));
   pose('pk',{hip:[mix(392,366,m),312],lean:mix(-4,-13,m),head:2,hf,hb,ff:[368,GY+4],fb:[398,GY+2]});
   const nod=ease(span(T,8.6,9))*(1-ease(span(T,10,10.4)));
   stand('pj',36,{lean:2,head:5+2*wave(T,3.1)+4*nod*Math.sin(TAU*T/.9),hf:[50,334],hb:[40,336]})}}
};

export function start(root){
 const live=[...root.querySelectorAll('svg[data-pic]')].map((svg,i)=>{const p=PICS[svg.dataset.pic];svg.innerHTML=`<defs>${defs(p.p)}</defs>`+own(p.p,p.art());const el=find(svg,p.p);for(const id of p.ids)el[id]??=svg.querySelector(`[id^="${id}"]`);people(el,p.ids);p.init?.(el);
  const S={t:reduce.matches?END:0},draw=()=>p.draw(el,S.t);
  /* each picture has its own clock, so on a phone a card starts its story when it is reached */
  const c=clock(svg.parentNode,d=>{S.t=(S.t+d)%LOOP},()=>{if(reduce.matches)S.t=END;draw()});return{S,draw,c}});
 root.classList.add('js');const btn=root.querySelector(':scope>.pausebtn');
 if(btn){const set=h=>{live.forEach(l=>l.c.hold(h));btn.setAttribute('aria-label',h?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',h?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')};
  btn.hidden=reduce.matches;reduce.addEventListener('change',()=>btn.hidden=reduce.matches);btn.addEventListener('click',()=>set(btn.getAttribute('aria-label')!=='Play animation'));set(false)}
 window.__obProblems={seek(t){live.forEach(l=>{l.c.hold(true);l.S.t=t;l.draw()})}}}
