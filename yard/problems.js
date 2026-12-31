/* Why OpenBatch, "What's standing between a good mix and a real pour?": one small picture for each of the four cards.
   Each svg[data-pic] plays its own short story, the problem first and then what a trial does, and starts again after a soft fade.
   The heroes are the mix, the crew and the record, so no mobile plant is drawn here. Nothing is a result: no figures, names or strengths.
   The camera is scene-kit/lens.js: SHOTS are [start, x, y, zoom, ease]. Close shots hold a tool with nobody in it, or a whole person.
   The loops differ in length so the four pictures don't cut together. Reduced motion shows STILL, the wide shot with the answer in place. */
import{K,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,ease,span,times,words,own,defs,find,people,stand,land,silo,slabBase,forms,floatArt,post,turf,show,at,reduce,clock}from'./kit.js';
const Z=window.__obCam,W=480,H={hat:1,glove:'glove',belt:1},wave=(T,s,o=0)=>Math.sin(TAU*T/s+o),bump=(T,a,b,c,d)=>ease(span(T,a,b))*(1-ease(span(T,c,d)));
/* the logo is on the crane skip, the sacks and the slump cone's plate, so the row carries no corner badge */
const line=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* comes up with a small overshoot between a and b */
const pop=(T,a,b)=>{const p=span(T,a,b);return p<=0?0:p>=1?1:1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
const tick=(id,x,y,r=13)=>`<g transform="translate(${x} ${y})"><g id="hs-${id}"><circle r="${r}" fill="${LIME}" stroke="${INK}" stroke-width="2"/>${line(`M${-r*.42} 0l${r*.32} ${r*.36}l${r*.56} ${-r*.7}`,INK,3)}</g></g>`;
const grow=(e,p)=>{e.setAttribute('transform',`scale(${Math.max(.001,p).toFixed(3)})`);e.style.opacity=p>0?1:0};
const cast=(x,y,w)=>`<path d="M${x} ${y}q${w*.3} -7 ${w} -2q${w*.05} 5 ${-w*.15} 6q${-w*.5} 3 ${-w*.85} -4z" fill="url(#hs-cast)"/>`;

/* three concrete steps: front face, top, and the number cast into the front. The number lights up when that step is done */
const step=(x,y,w,n,cx)=>`<path d="M${x} ${y}h${w}V520h${-w}z" fill="#B9C0B9"/><path d="M${x} ${y}h${w}V${y+30}h${-w}z" fill="#C6CDC7"/><path d="M${x} ${y}l14 -14h${w}l-14 14z" fill="#E3E8E1"/><path d="M${x} ${y}V520" stroke="#8F9A93" stroke-width="2"/>${times(5,i=>`<circle cx="${x+18+i*w/5.4}" cy="${y+52+(i*23%31)}" r="${1.4+i%2}" fill="#98A29B"/>`)}<g transform="translate(${cx} ${y+36})"><g id="hs-n${n}"><circle r="18" fill="${LIME}" stroke="${INK}" stroke-width="2"/></g></g>${words(cx,y+44.5,24,n,INK,1)}`;
const quad=(x0,x1,sf,sb,sd)=>`M${x0} ${sf}H${x1}L${x1+sd} ${sb}H${x0+sd}z`;
/* an empty form that concrete spreads into. c is the wet concrete, m the mound under the skip, s the light on its surface */
const pour=(n,x0,x1,sf,sb,sd)=>`<clipPath id="hs-k${n}"><path d="${quad(x0,x1,sf,sb,sd)}"/></clipPath>${slabBase(x0,x1,sf,sb,sd,17+n)}<g clip-path="url(#hs-k${n})"><path id="hs-c${n}" fill="#A3ABA6"/><path id="hs-m${n}" fill="#B9C0BB"/><path id="hs-s${n}" fill="#fff" opacity=".3"/></g>${forms(x0,x1,sf,sb,sd)}`;
/* the uneven edge of concrete that is still moving */
const blob=(x,y,rx,ry,s)=>{if(rx<1)return'';const P=Array.from({length:14},(_,i)=>{const a=i/14*TAU,r=1+.07*Math.sin(a*3+s)+.05*Math.sin(a*5+s*2);return[x+rx*r*Math.cos(a),y+ry*r*Math.sin(a)]}),m=(a,b)=>`${f((a[0]+b[0])/2)} ${f((a[1]+b[1])/2)}`;return`M${m(P[13],P[0])}`+P.map((p,i)=>`Q${f(p[0])} ${f(p[1])} ${m(p,P[(i+1)%14])}`).join('')+'z'};
const bowl=`<path d="M-26 0h52v20h-52z" fill="${G('wood')}"/><path d="M-26 9h52" stroke="#8A5A2E" stroke-width="1.6"/><g id="hs-stick"><path d="M0 0V-44" stroke="#6C4A33" stroke-width="5" stroke-linecap="round"/></g><path d="M-26 -34Q0 -46 26 -34Q0 -26 -26 -34z" fill="#8F9893"/><path id="hs-swirl" fill="none" stroke="#C3CAC5" stroke-width="2" stroke-linecap="round"/><path d="M-30 -34Q0 -24 30 -34Q28 -4 10 0H-10Q-28 -4 -30 -34z" fill="${G('white')}"/><path d="M-30 -34Q0 -24 30 -34" stroke="#6C7976" stroke-width="2.600" fill="none"/>`;
/* a crane skip, origin at its outlet */
const skip=`<path d="M0 -400V-86" stroke="#3B4643" stroke-width="2.400"/><path d="M0 -88L-24 -58M0 -88L24 -58" stroke="#3B4643" stroke-width="2"/><circle cy="-88" r="4.500" fill="#E0A93B"/><path d="M-28 -58H28V-34L9 -6H-9L-28 -34z" fill="${G('paint')}"/><path d="M-30 -62H30V-55H-30z" fill="${INK}"/><path d="M-22 -52V-36L-8 -13" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>${K.logo(-9,-51,.18,'#fff')}<path d="M-10 -8H10V0H-10z" fill="#3B4643"/>`;

const tank=(x,name)=>`<g transform="translate(${x} 366)">${cast(-34,2,92)}${silo(68,206)}<path d="M-34 -156h68v28h-68z" fill="${INK}"/>${words(0,-136,15,name,'#fff',1)}</g>`;
const sack=`<path d="M-24 -76q-1 -18 8 -19q8 0 10 18M7 -77q2 -18 10 -18q8 0 8 19" fill="none" stroke="#C9A24E" stroke-width="3"/><path d="M-32 -77Q-38 -38 -33 -5Q-32 0 -26 0H26Q32 0 33 -5Q38 -38 32 -77Q0 -84 -32 -77z" fill="${G('white')}"/><path d="M-32 -77Q-14 -69 0 -76T32 -77M-27 -72Q-31 -38 -27 -8M27 -72Q31 -40 27 -8" fill="none" stroke="#A9AEA3" stroke-width="1.4"/><rect x="-31" y="-55" width="62" height="26" rx="3" fill="${LIME}"/>${words(0,-36.5,15,'New',INK,1)}${K.logo(-8,-25,.16,'#2F665C')}`;
/* origin where the loops hang */
const hook=`<path d="M0 -460V-26" stroke="#3B4643" stroke-width="2.400"/><path d="M-6 -30h12v12h-12z" fill="#E0A93B"/><path d="M0 -18V-11Q8 -9 6 -3Q2 3 -5 -1" fill="none" stroke="#3B4643" stroke-width="3" stroke-linecap="round"/><path d="M0 -8L-17 6M0 -8L18 6" stroke="#C9A24E" stroke-width="2.600"/>`;
const board='<path d="M-6 -22h25v31h-25z" fill="#437778"/><path d="M-4 -19h21v26h-21z" fill="#fff"/><path d="M-1 -13h15M-1 -8h15M-1 -3h10" stroke="#8FA097" stroke-width="1.6"/>';
const ROWS=['Mix','Fresh tests','Strength','Crew notes'],RY=i=>187+i*29,DONE=[2.6,6,9,11.4];
/* the slump cone, origin at the middle of its base */
const cone=`<path d="M-17 0L-9 -44H9L17 0z" fill="${G('steel')}"/><path d="M-10.500 -44H10.500" stroke="#3B4643" stroke-width="3"/><path d="M-20 -1H20" stroke="#3B4643" stroke-width="3"/><path d="M11 -30h8v9h-6" fill="none" stroke="#3B4643" stroke-width="3"/>`;
const press=`<path d="M-24 0V-58H24V0" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-28 -4H28V2H-28z" fill="${INK}"/><g transform="translate(0 -4)">${K.cylinder()}</g><g id="hs-ram"><path d="M-4 -26h8v18h-8z" fill="#8F9A93"/><path d="M-11 -9H11V-3H-11z" fill="#3B4643"/></g><circle cx="34" cy="-50" r="11" fill="#FDFCF6" stroke="${INK}" stroke-width="2.600"/><path id="hs-dial" d="M0 2V-7.500" stroke="#B5522F" stroke-width="2.200" stroke-linecap="round"/>`;
/* a soft-bristled finishing broom on a long pole */
const broom=(h,b)=>`<path d="M${f(h[0])} ${f(h[1])}L${f(b[0]+2)} ${f(b[1]-9)}" stroke="#A8703C" stroke-width="3.600" stroke-linecap="round"/><path d="M${f(b[0]-11)} ${f(b[1]+5)}L${f(b[0]+9)} ${f(b[1]-17)}h6L${f(b[0]-5)} ${f(b[1]+5)}z" fill="#8A5A2E"/><path d="M${f(b[0]-11)} ${f(b[1]+5)}h6L${f(b[0]+15)} ${f(b[1]-17)}v6L${f(b[0]-4)} ${f(b[1]+11)}h-7z" fill="#E9C46A"/>`;
const X0=66,X1=300,SF=404,SB=350,SD=42;

const PICS={
 /* small batch, mock-up, full pour: each step holds more concrete than the one before */
 steps:{p:'pa',ids:['pf'],LOOP:15,STILL:12.500,
  SHOTS:[[0,142,280,1.5],[2.8,146,280,1.55,'lin'],[4.3,262,288,1.62],[6.700,266,288,1.68,'lin'],[8,392,256,1.42],[10.200,398,256,1.47,'lin'],[11.800,240,270,1],[15,240,270,1.03,'lin']],
  art:()=>`${land(W,41,[[26,92],[236,70],[452,86],[560,104]])}${cast(300,404,300)}${step(18,362,138,'1',87)}${step(156,322,138,'2',225)}${step(294,282,300,'3',394)}
${pour(2,176,262,316,298,20)}${pour(3,308,478,276,240,28)}<path id="hs-j" fill="#A3ABA6"/><g id="hs-skip">${skip}</g>
${cast(34,358,60)}<g transform="translate(108 334)">${bowl}</g>${figure('pf',1,{...H,skin:'s3',top:'lime',sleeve:'navy',pants:'denim',cut:'long',hair:'#15100E'})}`,
  draw(e,T){
   const on=1-ease(span(T,3.2,3.9)),a=T*TAU/1.15,sx=9*Math.cos(a)*on,sy=2.500*Math.sin(a)*on;e.stick.setAttribute('transform',`translate(${f(sx*.5)} ${f(-36+sy)}) rotate(${f(sx*1.1-6)})`);
   e.swirl.setAttribute('d',`M${f(-13+sx*.5)} ${f(-36+sy*.4)}q7 -4 14 -.5t11 .5`);
   [['1',2.4],['2',6.1],['3',10]].forEach(([n,t])=>grow(e['n'+n],pop(T,t,t+.6)));
   /* the skip comes down, empties into the mock-up, moves on to the full pour and leaves */
   const p2=span(T,4.6,6),p3=span(T,7.7,10),mv=ease(span(T,6.1,7.6)),up=ease(span(T,10.1,11.6));
   const x=mix(mix(228,346,mv),436,ease(p3)),y=mix(mix(mix(40,284,ease(span(T,3.1,4.5))),240,mv),20,up)-26*Math.sin(Math.PI*mv);
   at(e.skip,x,y,1,2.600*Math.sin(Math.PI*2*mv)-1.500*Math.sin(TAU*T/2.6)*(1-p3)*(1-mv));show(e.skip,T>3&&T<11.7);
   const run=p2>0&&p2<1?[bump(T,4.6,4.75,5.8,6),307]:p3>0&&p3<1?[bump(T,7.7,7.85,9.8,10),258]:0;
   e.j.setAttribute('d',run?`M${f(x-7*run[0])} ${f(y-1)}h${f(14*run[0])}q${f(-3+wave(T,.21))} ${f((run[1]-y)/2)} 3 ${f(run[1]-y+3)}h${f(-20*run[0])}q5 ${f(-(run[1]-y)/2)} 3 ${f(y-run[1])}z`:'');
   const fill=(n,p,cx,cy,hw,hh,mx,s)=>{const q=Math.pow(p,.62);e['c'+n].setAttribute('d',blob(cx,cy,hw*1.55*q,hh*1.75*q,s+p*3));const lump=bump(p,.02,.2,.72,1);e['m'+n].setAttribute('d',lump>0?blob(mx,cy-3*lump,hw*.4*lump,hh*.6*lump,s+T*2):'')};
   fill(2,p2,229,307,53,9,229,1);fill(3,p3,mix(350,407,ease(p3)),258,99,18,x,4);
   [[2,6.1,176,282,318,296],[3,10.3,308,506,278,238]].forEach(([n,t,a,b,lo,hi])=>{const u=mix(a-60,b+20,ease(span(T,t,t+1.6)));e['s'+n].setAttribute('d',`M${f(u)} ${lo}h26L${f(u+50)} ${hi}h-26z`)});
   const look=ease(span(T,3.3,4.2)),h=[108+sx*.5+mix(-3,5,.5+sx/20)-5,256+sy];
   pose('pf',{hip:[52,267],lean:mix(9,1,look),head:mix(9,-9,look)+wave(T,3.4),hf:[mix(h[0],74,look),mix(h[1],288,look)],hb:[mix(74,58,look),mix(270,292,look)],ff:[68,356],fb:[42,354]})}},
 /* every silo is busy, so the new cement arrives in sacks and the trial goes ahead beside them */
 silo:{p:'pb',ids:['pg'],LOOP:14,STILL:11.500,
  SHOTS:[[0,128,235,1.27],[2.7,130,231,1.32,'lin'],[4.2,394,304,1.5],[8.2,396,304,1.54,'lin'],[10.200,240,270,1],[14,240,270,1.03,'lin']],
  art:()=>`${land(W,29,[[288,86],[350,112],[462,96],[540,120]])}<path d="M-20 284H222" stroke="#4E5C57" stroke-width="5"/>${tank(50,'Cement')}${tank(124,'Slag')}${tank(198,'Fly ash')}
${[50,124,198].map((x,i)=>`<g transform="translate(${x} 142)"><g id="hs-b${i}"><rect x="-31" y="-14" width="62" height="25" rx="12.500" fill="#fff" stroke="${INK}" stroke-width="2"/>${words(0,4,14,'In use',INK,1)}</g></g>`).join('')}
${[0,1].map(i=>`<ellipse id="hs-o${i}" cx="${[289,363][i]}" cy="404" ry="6" fill="#24403A"/><g id="hs-h${i}">${hook}</g><g id="hs-s${i}">${sack}</g><g id="hs-d${i}" fill="#E4D9BC"></g>`).join('')}${tick('t0',326,272,16)}
${cast(436,404,60)}${figure('pg',-1,{...H,skin:'s1',pants:'khaki',beard:1,hair:'#4A2C1A'})}`,
  init(e){FIG.pg.el.tool.innerHTML=board},
  draw(e,T){[0,1,2].forEach(i=>grow(e['b'+i],pop(T,.5+i*.55,1.1+i*.55)));
   [[289,3.3],[363,5.5]].forEach(([x,t],i)=>{const p=1-Math.pow(1-span(T,t,t+1.9),2.2),L=t+1.9,b=Math.sin(Math.PI*span(T,L,L+.4)),y=mix(40,404,p),sw=2.600*Math.sin(TAU*(T-t)/1.7)*(1-p),off=ease(span(T,L+.5,L+1.7));
    show(e['s'+i],T>t);show(e['h'+i],T>t&&off<1);e['s'+i].setAttribute('transform',`translate(${x} ${f(y)}) rotate(${f(sw)} 0 -120) scale(${f(112*(1+.035*b))/100} ${f(112*(1-.05*b))/100})`);
    e['h'+i].setAttribute('transform',`translate(${x} ${f(y-300*off)}) rotate(${f(sw)} 0 -120) translate(0 -110)`);
    e['o'+i].setAttribute('rx',f(mix(14,44,p)));e['o'+i].setAttribute('opacity',T>t?f(.18*p*10)/10:0);
    const d=span(T,L-.05,L+1.1);e['d'+i].innerHTML=d>0&&d<1?times(6,k=>{const s=k%2?1:-1,r=1-Math.pow(1-d,3);return`<ellipse cx="${f(x+s*(34+(9+k*5)*r))}" cy="${f(402-(3+k*1.8)*r)}" rx="${f(5+(8-k*.6)*r)}" ry="${f(3+5*r)}" opacity="${f((1-d)*6)/10}"/>`}):''});
   grow(e.t0,pop(T,8.4,9));
   /* the mason guides each sack down with a flat hand, then goes back to the board */
   const g=bump(T,3.2,3.9,7.4,8.1),dn=5*wave(T,.95)*g;
   stand('pg',450,{lean:0,head:-2+7*bump(T,3,3.6,4.6,5.2)+7*bump(T,5.5,6,6.8,7.4)+wave(T,3.3),hf:[mix(419,411,g),mix(304,258,g)+dn],hb:[430,314]});place(FIG.pg.el.tool,427,314,0)}},
 /* the engineer faces an empty record, then each line is earned in front of them */
 record:{p:'pc',ids:['ph','pi'],LOOP:16,STILL:13.800,
  SHOTS:[[0,164,258,1.1],[1.700,166,256,1.13,'lin'],[3.500,308,296,1.62],[6.500,310,296,1.65,'lin'],[7.600,218,305,2],[9.300,218,305,2.04,'lin'],[10.600,318,273,1.5],[11.900,319,273,1.53,'lin'],[13.200,240,270,1],[16,240,270,1.03,'lin']],
  art:()=>`${land(W,53,[[24,106],[196,84],[300,92],[456,110],[-40,90]])}<path d="M168 290V404M312 290V404" stroke="#4F3725" stroke-width="7"/><rect x="142" y="126" width="196" height="170" rx="9" fill="${INK}"/><rect x="151" y="135" width="178" height="152" rx="4" fill="#FDFCF6"/><path d="M151 139q0 -4 4 -4h170q4 0 4 4v29h-178z" fill="${LIME}"/>${words(240,158,18,'Trial record',INK,1)}
${ROWS.map((t,i)=>`<path id="hs-w${i}" d="M151 ${RY(i)-14}h178v28h-178z" fill="${LIME}" opacity=".34"/>${i?`<path d="M164 ${RY(i)-14.500}H316" stroke="#D5DCD2" stroke-width="1.5"/>`:''}${words(166,RY(i)+6,17,t,INK)}<circle cx="304" cy="${RY(i)}" r="10" fill="none" stroke="#8FA097" stroke-width="2" stroke-dasharray="4 3.500"/>${tick('r'+i,304,RY(i),11)}`).join('')}
${cast(148,406,220)}<path d="M150 372h9v34h-9zM322 372h9v34h-9z" fill="${G('wood')}"/><path d="M140 362H342V374H140z" fill="${G('wood')}"/><path d="M140 362H342" stroke="#F0CD9A" stroke-width="2"/>
<g transform="translate(174 362) scale(.72)"><path d="M-26 -34Q0 -46 26 -34Q0 -26 -26 -34z" fill="#8F9893"/><path d="M-30 -34Q0 -24 30 -34Q28 -4 10 0H-10Q-28 -4 -30 -34z" fill="${G('white')}"/><path d="M8 -36L22 -60" stroke="#6C4A33" stroke-width="5" stroke-linecap="round"/></g><g transform="translate(232 362)">${press}</g>
<path d="M282 359h44v4h-44z" fill="#3B4643"/><path id="hs-slump" fill="#A3ABA6"/><path id="hs-sl2" fill="none" stroke="#C3CAC5" stroke-width="2" stroke-linecap="round"/>
${figure('ph',1,{skin:'s2',hat:1,top:'teal',sleeve:'teal',pants:'navy',cut:'long',hair:'#17110E',glasses:1})}<g id="hs-cone">${cone}</g>${figure('pi',-1,{...H,skin:'s4',top:'lime',sleeve:'navy',pants:'denim',boots:'rubber',hair:'#15100E'})}`,
  init(e){FIG.pi.el.tool.innerHTML=board},
  draw(e,T){const beg=[1.6,3.4,6.9,9.6];ROWS.forEach((_,i)=>{grow(e['r'+i],pop(T,DONE[i],DONE[i]+.6));e['w'+i].style.opacity=.34*bump(T,beg[i],beg[i]+.4,DONE[i]+.7,DONE[i]+1.2)});
   /* the cone comes straight up and the concrete settles; then it is set down beside it */
   const l=ease(span(T,4,5)),s=1-Math.pow(1-span(T,4.25,5.5),2.4),ht=mix(43,27,s),tw=mix(8.500,14,s),bw=mix(16.500,21,s);
   e.slump.setAttribute('d',`M${f(304-bw)} 359Q${f(304-bw+1)} ${f(359-ht*.45)} ${f(304-tw)} ${f(359-ht+3)}Q304 ${f(359-ht-3-2*s)} ${f(304+tw)} ${f(359-ht+3)}Q${f(304+bw-1)} ${f(359-ht*.45)} ${f(304+bw)} 359z`);
   e.sl2.setAttribute('d',s>.05?`M${f(304-tw+3)} ${f(362-ht)}q${f(tw-3)} -5 ${f(2*tw-7)} 0`:'');
   const away=ease(span(T,5.15,5.8)),cx=304+40*away,low=ease(span(T,5.7,6.35));at(e.cone,cx,mix(359-46*l,398,low));
   const ram=ease(span(T,7,7.8));e.ram.setAttribute('transform',`translate(0 ${f(-28+9*ram-(1-ram)*3)})`);e.dial.setAttribute('transform',`translate(34 -50) rotate(${f(-120+190*span(T,7.7,8.9)+2*wave(T,.3)*bump(T,7.7,8,8.8,9))})`);
   const hold=bump(T,3.2,3.9,6.35,6.7),wr=ease(span(T,6.5,7.2)),ch=[cx+13,mix(359-46*l,398,low)-27],scr=bump(T,9.6,9.9,11.2,11.5);
   const X=mix(410,384,ease(span(T,2.6,3.4)));
   const hb=[mix(X-6,X-22,wr),mix(334,304,wr)],hf=[mix(mix(X-12,ch[0],hold),X-34+3*wave(T,.32)*scr,wr),mix(mix(334,ch[1],hold),297+2*wave(T,.55)*scr,wr)];
   stand('pi',X,{lean:mix(mix(-1,-9,hold),-2,wr),head:mix(mix(-2,-9,hold),mix(-2,-8,scr),wr)+wave(T,3.7),hf,hb});const tl=FIG.pi.el.tool;tl.style.opacity=wr>.5?1:0;place(tl,hb[0]-12,hb[1]+4,0);
   const nod=bump(T,12.4,12.8,14.4,14.800);stand('ph',76,{lean:2+3*nod,head:2+1.5*wave(T,4.1)+4*nod*Math.sin(TAU*T/1),hf:[mix(91,104,nod),mix(332,296,nod)],hb:[80,336]})}},
 /* two masons and a panel small enough to get wrong: floated flat, then a light broom finish */
 finish:{p:'pd',ids:['pj','pk'],LOOP:14.500,STILL:12.400,
  SHOTS:[[0,184,364,2],[3.600,190,362,2.06,'lin'],[5.300,312,308,1.66],[7.600,313,308,1.7,'lin'],[9.300,240,270,1],[14.500,240,270,1.03,'lin']],
  art:()=>`${land(W,31,[[18,96],[226,78],[462,112],[540,96]])}${post(222,216,'Mock-up',116)}${cast(20,402,60)}${figure('pj',1,{...H,skin:'s1',top:'navy',sleeve:'navy',pants:'khaki',cut:'long',hair:'#7A4A2A'})}
${cast(70,420,320)}<clipPath id="hs-kq"><path d="${quad(X0,X1,SF,SB,SD)}"/></clipPath><g clip-path="url(#hs-kq)"><path d="${quad(X0,X1,SF,SB,SD)}" fill="#A3ABA6"/>${times(26,i=>{const x=78+(i*67%240),y=356+(i*19%46);return`<path d="M${x} ${y}q8 -5 17 0" stroke="${i%3?'#7F8984':'#C3CAC5'}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`})}<path id="hs-sm" fill="#D3DAD4"/><path id="hs-br" fill="none" stroke="#9BA69F" stroke-width="1.100"/><path id="hs-lt" fill="#fff" opacity=".34"/></g>${forms(X0,X1,SF,SB,SD)}
<path id="hs-rg" fill="#8F9893"/><g id="hs-fl"></g>${cast(352,404,70)}${figure('pk',-1,{...H,skin:'s3',sleeve:'navy',boots:'rubber',cut:'long',hair:'#2A1C14'})}`,
  draw(e,T){const fl=T<8.2,go=fl?span(T,.2,7.700)*3:span(T,8.700,12)*2,n=fl?3:2,k=Math.min(n-1,Math.floor(go)),u=go-k;
   const m=fl?(u<.62?ease(u/.62):1-ease((u-.62)/.38)):(u<.4?ease(u/.4):1-ease((u-.4)/.6)),v=fl?[.18,.5,.82][k]:[.26,.74][k],y=mix(SF,SB,v),sh=SD*v,l=86+sh,r=282+sh,lift=!fl&&u<.4?9*Math.sin(Math.PI*u/.4):0,bl=[mix(r,l+18,m),y-3-lift];
   const done=i=>!fl||i<k||T>=7.700?1:i===k?(u<.62?m:1):0;
   e.sm.setAttribute('d',[0,1,2].map(i=>{const p=done(i);if(p<=0)return'';const a=mix(SF,SB,i/3)-(i?0:1),b=mix(SF,SB,(i+1)/3),sa=SD*i/3,sb=SD*(i+1)/3,xa=mix(X1,X0,p);return`M${f(xa+sa)} ${f(a)}H${f(X1+sa)}L${f(X1+sb)} ${f(b)}H${f(xa+sb)}z`}).join(''));
   /* the broom leaves its lines on the way back only */
   e.br.setAttribute('d',fl?'':[0,1].map(i=>{const p=i<k||T>=12?1:i===k&&u>.4?ease((u-.4)/.6):0;if(p<=0)return'';return Array.from({length:9},(_,j)=>{const q=(i+(j+.5)/9)/2,yy=mix(SF,SB,q);return`M${f(X0+SD*q)} ${f(yy)}H${f(mix(X0+SD*q,X1+SD*q,p))}`}).join('')}).join(''));
   const push=fl&&u<.62&&T>.2&&T<7.700?Math.sin(Math.PI*u/.62):0;e.rg.setAttribute('d',push>.05?`M${f(bl[0]-24)} ${f(bl[1]+6)}q${f(-9*push)} -3 ${f(-3*push)} -8q9 -10 20 -11l-1 5z`:'');
   const q=mix(X0-110,X1+60,(T*.13)%1);e.lt.setAttribute('d',fl?`M${f(q)} 406h22L${f(q+66)} 348h-22zM${f(q+34)} 406h7L${f(q+85)} 348h-7z`:'');
   const hf=[mix(364,318,m),mix(312,306,m)],hb=[hf[0]+20,hf[1]-8];e.fl.innerHTML=own('pd',(fl?floatArt:broom)([hb[0]+12,hb[1]-5],bl));
   pose('pk',{hip:[mix(392,366,m),312],lean:mix(-4,-13,m),head:2,hf,hb,ff:[368,GY+4],fb:[398,GY+2]});
   const nod=bump(T,12.200,12.600,13.600,14);stand('pj',36,{lean:mix(2,6,ease(span(T,8.6,9.6))),head:5+2*wave(T,3.1)+4*nod*Math.sin(TAU*T/.95),hf:[50,334],hb:[40,336]})}}
};
/* far things move less than the ground the crew stands on */
const SHARE=[['.ld-cl',.1],['.ld-pk',.22],['.ld-hl',.5],['.ld-md',.75]];
const frame=`<radialGradient id="hs-vg" cx=".5" cy=".42" r=".78"><stop offset=".62" stop-color="#1B2B25" stop-opacity="0"/><stop offset="1" stop-color="#1B2B25" stop-opacity=".3"/></radialGradient>`;

export function start(root){
 const live=[...root.querySelectorAll('svg[data-pic]')].map(svg=>{const p=PICS[svg.dataset.pic];svg.innerHTML=`<defs>${defs(p.p)}${own(p.p,frame)}</defs>`+own(p.p,`<g id="hs-cam">${p.art()}${turf(-40,540,428,1.5,p.LOOP*10|0)}</g><path d="M0 120h480v300H0z" fill="url(#hs-vg)"/><path id="hs-fade" d="M0 120h480v300H0z" fill="#F3E3C0"/>`);
  const el=find(svg,p.p),far=SHARE.map(([q,s])=>[svg.querySelector(q),s]);people(el,p.ids);p.init?.(el);
  const S={t:reduce.matches?p.STILL:0,n:0},draw=()=>{const t=S.t,[X,Y,z]=Z.at(p.SHOTS,t);
   el.cam.setAttribute('transform',`translate(${f(240-X*z)} ${f(270-Y*z)}) scale(${z.toFixed(4)})`);
   far.forEach(([e,s],i)=>{const q=Math.pow(z,s-1);e.setAttribute('transform',`translate(${f(X-(240+(X-240)*s)*q+(i?0:S.n*2.2%430-215))} ${f(322-322*q)}) scale(${q.toFixed(4)})`)});
   el.fade.style.opacity=reduce.matches?0:Math.max(1-ease(span(t,0,.45)),ease(span(t,p.LOOP-.45,p.LOOP)));p.draw(el,t)};
  /* each picture has its own clock, so on a phone a card starts its story when it is reached */
  const c=clock(svg.parentNode,d=>{S.t=(S.t+d)%p.LOOP;S.n+=d},()=>{if(reduce.matches)S.t=p.STILL;draw()});return{S,draw,c}});
 root.classList.add('js');const btn=root.querySelector(':scope>.pausebtn');
 if(btn){const set=h=>{live.forEach(l=>l.c.hold(h));btn.setAttribute('aria-label',h?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',h?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')};
  btn.hidden=reduce.matches;reduce.addEventListener('change',()=>btn.hidden=reduce.matches);btn.addEventListener('click',()=>set(btn.getAttribute('aria-label')!=='Play animation'));set(false)}
 window.__obProblems={seek(t){live.forEach(l=>{l.c.hold(true);l.S.t=t;l.draw()})}}}
