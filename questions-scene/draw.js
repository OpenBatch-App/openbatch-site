/* The drawn pictures for "Four questions we ask on every project". scene.js plays them; each one answers to the few video words it uses:
   currentTime, duration, play(), pause(), and the events "playing" and "ended".
   People, land, bags and trucks come from scene-kit/kit.js. Every picture is a function of its time in seconds, so it can be stopped anywhere.
   Lengths match the earlier rendered films, which stay in this folder: place 6.5 s, load 3.5 s, cost 4.67 s, count 5.75 s, miss 3 s.
   Illustrations only: no amounts, times, loads or prices are drawn, and the four are never added up into a score.
   After a change, make the still pictures again: node tools/questions-stills.mjs */
window.__obFour=(()=>{
const A=window.__obArt;if(!A)return null;
const TAU=2*Math.PI,W=960,H=672;
let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,ease=p=>{p=clamp(p);return p*p*(3-2*p)},span=(t,a,b)=>clamp((t-a)/(b-a));
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const {P,Ln}=A,INK='#123B32',LIME='#BDEB73';
const words=(x,y,s,t,c=INK,o='text-anchor="middle"')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${o}>${t}</text>`;
const lg=(id,stops,v='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="@-${id}" ${v}>${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const DEFS=[A.GRADS.sky,A.GRADS.gnd].join('').replaceAll('hs-','@-')+
 `<radialGradient id="@-sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".25" stop-color="#FFEFC0" stop-opacity=".7"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>`+
 lg('wood',[[0,'#D9AE76'],[1,'#96693B']])+lg('conc',[[0,'#CFD4CE'],[1,'#A3ABA5']],'x1="0" y1="0" x2="1" y2=".4"')+lg('face',[[0,'#A9B1AB'],[1,'#7C8680']])+
 lg('steel',[[0,'#EEF2F0'],[.45,'#B7C1BE'],[1,'#6F7C78']])+lg('grn',[[0,'#3B7568'],[1,'#1D4940']],'x1="0" y1="0" x2="1" y2="0"')+
 lg('iron',[[0,'#1E2725'],[.3,'#53605C'],[.55,'#2A3431'],[1,'#121917']],'x1="0" y1="0" x2="1" y2="0"')+lg('wall',[[0,'#EEF1EA'],[1,'#D3DAD2']],'x1="0" y1="0" x2="1" y2=".5"')+lg('floor',[[0,'#BDB9A8'],[1,'#8E8B7C']])+
 [['b1','#E4F9B4','#A8D858','#6F9A3A'],['b2','#DDE1DC','#A3ABA5','#6B7570'],['b3','#5F9486','#245A4C','#12352C']].map(([k,a,b,c])=>`<radialGradient id="@-${k}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('');
const G=k=>`url(#@-${k})`;

/* ---------- places ---------- */
const land=()=>{seed=77;const fir=(x,y,h)=>`<g transform="translate(${x} ${y})">${A.firArt(h,['#5F8A6B','#35594A'])}</g>`;
 return`<path d="M0 0H${W}V460H0z" fill="${G('sky')}"/><circle cx="196" cy="230" r="230" fill="${G('sun')}"/><g transform="translate(250 96) scale(1.5)">${A.cloud(0,0,.9)}</g><g transform="translate(760 150) scale(1.3)">${A.cloud(0,0,.8)}</g>
<g transform="translate(-30 40) scale(1.45)">${A.peaks}</g><g transform="translate(0 40) scale(1.45)">${A.hills}${A.midBase}${A.mids.filter(m=>m[0]<680).map(m=>m[1]).join('')}</g><path d="M0 478H${W}V${H}H0z" fill="${G('gnd')}"/>
${fir(38,494,170)}${fir(92,488,118)}${fir(876,488,132)}${fir(928,496,186)}${times(90,()=>{const y=rr(500,664),r=rr(1,2.6)*(y-400)/170;return`<ellipse cx="${f(rr(0,W))}" cy="${f(y)}" rx="${f(r*1.3)}" ry="${f(r*.65)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".7"/>`})}${times(13,i=>A.tuft(i*78+rr(0,30),rr(662,672),1.7,['#7E9B62','#5F8056','#6F9059'][i%3]))}`};
const lab=(line=452)=>`<path d="M0 0H${W}V${line+4}H0z" fill="${G('wall')}"/><path d="M0 ${line}H${W}V${H}H0z" fill="${G('floor')}"/><path d="M0 ${line-10}H${W}V${line}H0z" fill="#A9B5AC"/><path d="M0 ${line}H${W}" stroke="#7F8C83" stroke-width="2"/>`;
const pane=(x,y,w,h,k)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="M0 0H${w}V${h}H0z" fill="${G('sky')}"/><g transform="translate(${-60-k*90} ${h-190}) scale(.8)">${A.peaks}</g>${times(4,i=>`<g transform="translate(${14+i*w/3.4} ${h+4})">${A.firArt([64,92,56,80][(i+k)%4],['#5F8A6B','#35594A'])}</g>`)}</svg><path d="M${x} ${y}h${w}v${h}h${-w}zM${x+w/2} ${y}v${h}" fill="none" stroke="#FBFCF8" stroke-width="9"/><path d="M${x-10} ${y+h+3}h${w+20}v9h${-w-20}z" fill="#B9C5BB"/>`;

/* ---------- people. A person stands at (x, y) at size s; hands are given in picture units ---------- */
const crew=(pre,list)=>{const F=A.people(pre),art={};for(const[k,d,s,o]of list)art[k]=`<g id="${pre}-${k}at">${F.figure(k,d,o)}</g>`;const at={};
 const wire=q=>{for(const[k,d,s]of list){const g=n=>q(k+n),E={root:g(''),t:g('t'),hd:g('hd'),ab:g('ab'),af:g('af'),lb:g('lb'),lf:g('lf'),hbe:g('hb'),hfe:g('hf'),fbe:g('fb'),ffe:g('ff'),sh:g('sh'),tool:g('tool')};F.FIG[k].el=E;at[k]={g:g('at'),d,s}}};
 /* o: x,y feet; walk: distance travelled so far; lean, head, dip; hf, hb hands */
 const stand=(k,o)=>{const{g,d,s}=at[k];g.setAttribute('transform',`translate(${f(o.x)} ${f(o.y)}) scale(${s})`);const L=h=>[(h[0]-o.x)/s,(h[1]-o.y)/s];let ff=[(o.ff??12)*d,0],fb=[(o.fb??-13)*d,-2],bob=0;
  if(o.walk!=null&&o.go>0){const st=k2=>{const p=((o.walk/s/92+k2)%1+1)%1,q=(p-.5)*2;return p<.5?[23-92*p,0]:[-23+46*ease(q),-9*Math.sin(Math.PI*q)]},a=st(0),b=st(.5),m=(u,v)=>[mix(u[0],v[0],o.go),mix(u[1],v[1],o.go)];ff=m(ff,a);fb=m(fb,b);bob=o.go*1.6*Math.cos(TAU*o.walk/s/46)}
  const hx=o.hip??0;F.pose(k,{hip:[hx*d,-86+(o.dip||0)+bob],lean:(o.lean||0)*d,head:(o.head||0)*d,hf:L(o.hf),hb:L(o.hb),ff,fb})};
 return{art,wire,stand,tool:(k,h)=>{F.FIG[k].el.tool.innerHTML=h}}};

/* ---------- 1. Constructability: pour, strike off, finish ---------- */
const place={d:6.5,build(){
 const F=590,B=486,D=88,X0=168,X1=742,q=(a,b)=>`M${f(a)} ${F}L${f(b)} ${F}L${f(b+D)} ${B}L${f(a+D)} ${B}z`,pt=(x,u)=>[x+D*u,F-(F-B)*u];
 const C=crew('@',[['a',-1,1.62,{skin:'s2',hat:1,sleeve:'teal',pants:'denim',boots:'rubber',glove:'glove',hair:'#1D1411'}],['b',-1,1.45,{skin:'s1',hat:1,sleeve:'navy',pants:'khaki',boots:'rubber',glove:'glove',belt:1,beard:1,hair:'#6B4526'}],['c',1,1.55,{skin:'s4',hat:1,sleeve:'shirt',pants:'pants',boots:'rubber',glove:'glove',hair:'#17110E'}]]);
 seed=19;const lump=(x,y,r,i)=>`<path d="M${f(x-r)} ${f(y+r*.4)}Q${f(x-r*.7)} ${f(y-r*.7)} ${f(x)} ${f(y-r*.55)}T${f(x+r)} ${f(y+r*.35)}Q${f(x)} ${f(y+r*.8)} ${f(x-r)} ${f(y+r*.4)}z" fill="${['#8D9690','#99A29C','#A6AEA8'][i%3]}"/>`;
 const lumps=times(230,i=>{const u=1-i/230,[x,y]=pt(rr(X0-10,X1+4),u*.97+.01);return lump(x,y,rr(7,14)*(1-.3*u),Math.floor(rnd()*3))});
 const gravel=times(70,()=>{const[x,y]=pt(rr(X0+8,X1-8),rr(.05,.95));return`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr(2,4.4))}" ry="${f(rr(1.2,2.4))}" fill="${rnd()<.5?'#A89A78':'#6E6148'}"/>`});
 const swirl=times(26,()=>{const u=rr(.08,.9),[x,y]=pt(rr(X0+20,X1-90),u);return`<path d="M${f(x)} ${f(y)}q${f(rr(22,40))} ${f(rr(-7,-3))} ${f(rr(50,84))} 0" fill="none" stroke="${rnd()<.6?'#EDF1EC':'#87918B'}" stroke-width="1.6" stroke-linecap="round" opacity="${f(rr(3,6))/10}"/>`});
 seed=5;const PILE=Array.from({length:30},(_,i)=>{const u=rnd(),r=rr(8,15);return{x:X1+34+D*u+rr(-24,40),y:F+18-(F-B)*u+rr(-4,8),r,d:rr(0,.45),u}}).sort((a,b)=>a.y-b.y);
 const art=`${land()}<path d="M${X0-10} ${F+22}L${X1+D+12} ${B+20}L${X1+D+64} ${B+26}L${X1+62} ${F+36}H${X0}z" fill="#3A2E1C" opacity=".22"/>${C.art.b}
<path d="${q(X0,X1)}" fill="#8B7B5B"/>${gravel}<g clip-path="url(#@-in)"><path id="@-bed" fill="#87908B"/><g clip-path="url(#@-wetc)">${lumps}</g><g clip-path="url(#@-flatc)"><path d="${q(X0,X1)}" fill="#A7AFA9"/>${times(40,i=>{const[x,y]=pt(X0+i*15,0);return`<path d="M${f(x)} ${y}L${f(x+D)} ${B}" stroke="${i%2?'#929B95':'#BAC1BB'}" stroke-width="1.6" opacity=".5"/>`})}</g><g clip-path="url(#@-donec)"><path d="${q(X0,X1)}" fill="${G('conc')}"/>${swirl}</g></g>
<path d="M${X0+D} ${B}H${X1+D}" stroke="#8E6438" stroke-width="7"/><path d="M${X0+D} ${B-3}H${X1+D}" stroke="#E5BE88" stroke-width="2.6"/>
<g id="@-roll"></g>
<path d="M${X1} ${F}L${X1+D} ${B}v20L${X1} ${F+24}z" fill="#7A5430"/><path d="M${X0-6} ${F}H${X1}V${F+24}H${X0-6}z" fill="${G('wood')}"/><path d="M${X0-6} ${F+1}H${X1}" stroke="#F0CD9A" stroke-width="3"/><path d="M${X0+20} ${F+10}q90 5 190 0t210 2t130 -1M${X0+70} ${F+18}q140 -4 260 0t200 0" fill="none" stroke="#7A5430" stroke-opacity=".5" stroke-width="1.6"/>${times(5,i=>`<path d="M${X0+34+i*122} ${F}h11v40h-11z" fill="${G('wood')}"/><path d="M${X0+34+i*122} ${F+1}h11" stroke="#F0CD9A" stroke-width="2"/>`)}
<g id="@-board"><path d="M-8 9.4L${f(D*1.08)} ${f((B-F)*1.08)}v-22L-8 -13z" fill="#C2C9C5"/><path d="M-8 -13L${f(D*1.08)} ${f((B-F)*1.08-22)}l10 2L2 -11z" fill="#F2F5F2"/><path d="M-8 9.4L${f(D*1.08)} ${f((B-F)*1.08)}" stroke="#6C7976" stroke-width="2"/></g>
<g id="@-pile">${PILE.map((p,i)=>`<g id="@-k${i}">${lump(0,0,p.r,i)}</g>`).join('')}</g>
<path id="@-pour" fill="#959E98"/><path id="@-pour2" fill="none" stroke="#B9C0BA" stroke-width="5" stroke-linecap="round"/>
<g id="@-chute"><path d="M-520 -214L4 -18L-4 12L-520 -178z" fill="${G('steel')}"/><path d="M-520 -214L4 -18L2 -8L-520 -204z" fill="#F4F7F5"/><path d="M-520 -178L-4 12L-7 20L-520 -168z" fill="#4E5B57"/><path d="M-150 -76L-160 -40M-300 -132L-310 -96" stroke="#55635F" stroke-width="4"/><path d="M-6 13L-18 34" stroke="#33413D" stroke-width="6" stroke-linecap="round"/></g>${C.art.c}<g id="@-frz"><path id="@-hdl" fill="none" stroke="#5F6D69" stroke-width="8" stroke-linecap="round"/><path id="@-hdl2" fill="none" stroke="#E9EFED" stroke-width="3" stroke-linecap="round"/><path id="@-blade" fill="#EEF3F0" stroke="#6C7976" stroke-width="1.6"/><path id="@-bk" fill="none" stroke="#4A5753" stroke-width="7" stroke-linecap="round"/></g>${C.art.a}`;
 const defs=`<clipPath id="@-in"><path d="M${X0-2} ${F}L${X0+D-2} ${B}V${B-26}H${X1+D+20}L${X1+D} ${B}L${X1} ${F}z"/></clipPath>${['wetc','flatc','donec'].map(k=>`<clipPath id="@-${k}"><path id="@-${k}p"/></clipPath>`).join('')}`;
 return{art,defs,init(e,q){C.wire(q);this.C=C},draw(e,t){
  const show=(g,o)=>{g.style.display=o?'':'none'};
  /* concrete: the chute swings along the form and the front runs ahead of it */
  const po=ease(span(t,.05,2.15)),tip=[mix(236,470,ease(span(t,.1,2)))-560*ease(span(t,2.1,2.7)),mix(436,424,po)-190*ease(span(t,2.1,2.7))],front=mix(X0-60,X1+40,Math.pow(span(t,.12,2.2),.8)),on=t>.06&&t<2.16;
  e.chute.setAttribute('transform',`translate(${f(tip[0])} ${f(tip[1])}) rotate(${f(mix(3,0,po))})`);
  show(e.pour,on);show(e.pour2,on);if(on){const g=span(t,.06,.2),y=mix(tip[1]+4,548,g),c=1-span(t,2.04,2.16),w=15*Math.sqrt(c),k=2*Math.sin(t*31);e.pour.setAttribute('d',`M${f(tip[0]-9)} ${f(tip[1]-8)}Q${f(tip[0]+16)} ${f(tip[1]+12)} ${f(tip[0]+18+k)} ${f(y)}H${f(tip[0]+18+w*1.7)}Q${f(tip[0]+30)} ${f(tip[1]+6)} ${f(tip[0]+2)} ${f(tip[1]-20)}z`);e.pour2.setAttribute('d',`M${f(tip[0]+12)} ${f(tip[1]+10)}Q${f(tip[0]+22)} ${f(tip[1]+40)} ${f(tip[0]+25+k)} ${f(Math.max(tip[1]+20,y-14))}`)}
  const bx=mix(X0+6,X1+2,ease(span(t,2.75,4.45)*.96+.02)),fr=clamp(front,X0-60,X1+90),edge=`M${X0-20} ${F+2}L${f(fr-26)} ${F+2}Q${f(fr+18)} ${F-20} ${f(fr+D*.4)} ${f(mix(F,B,.45))}T${f(fr+D-20)} ${B-10}H${X0+D-30}z`;
  const past=t<2.75?X0-40:bx;const ahead=`M${f(past)} ${F+4}L${f(past+D)} ${B-12}H${X1+D+20}V${F+4}z`;e.bed.setAttribute('d',t<2.75?edge:t<4.45?ahead:'M0 0');e.wetcp.setAttribute('d',t<2.75?edge:ahead);e.flatcp.setAttribute('d',t<2.75?'M0 0':q(X0-10,bx));
  /* the board, resting on the top of both forms and overhanging each, and the roll of extra concrete it pushes ahead. Its short sawing stroke runs along its own length */
  const off=ease(span(t,4.5,5.35)),lift=Math.sin(Math.PI*.5*ease(span(t,4.44,4.62))),saw=t>2.75&&t<4.45?.022*Math.sin(t*17)*span(t,2.75,2.95)*(1-span(t,4.25,4.45)):0,bp=[bx+430*off+D*saw,F-24*lift-(F-B)*saw];
  e.board.setAttribute('transform',`translate(${f(bp[0])} ${f(bp[1])})`);
  const push=span(t,2.75,3.3)*(1-span(t,4.3,4.55));show(e.roll,push>.01);if(push>.01)e.roll.innerHTML=`<path d="M${f(bx+2)} ${F-1}Q${f(bx+38*push+6)} ${F-24*push} ${f(bx+34*push+10)} ${F}zM${f(bx)} ${F}L${f(bx+D-6)} ${B+2}Q${f(bx+D+22*push)} ${B-16*push} ${f(bx+D+26*push)} ${B+4}L${f(bx+34*push+10)} ${F}z" fill="#8C9590"/>`+[0,.2,.4,.6,.8,1].map((u,i)=>lump(bx+16*push+D*u+3*Math.sin(t*9+i*2),mix(F-8,B-2,u),(13-4*u)*push,i+Math.floor(t*5))).join('');
  PILE.forEach((p,i)=>{const s=span(t,4.02+p.d*.9,4.36+p.d*.9),g=e['k'+i];show(g,s>0);if(s>0){const x0=X1+D*p.u+4,y0=F-(F-B)*p.u-10;g.setAttribute('transform',`translate(${f(mix(x0,p.x,Math.sqrt(s)))} ${f(mix(y0,p.y,s*s))})`)}});
  /* near worker guides the chute, then both take the board */
  const g1=ease(span(t,2.05,2.7)),ax0=tip[0]+66,axb=bp[0]+58,ax=t<2.05?ax0:mix(470+66,axb,g1),ay=652,bw=t<2.05?ax0:t<2.75?-ax:ax,str=t>=2.7;
  const hA=str?[bp[0]+6,bp[1]-12]:t<2.05?[tip[0]-10,tip[1]+22]:[mix(460,bp[0]+6,g1),mix(446,bp[1]-12,g1)];
  const goA=t<2.05?.75*span(t,.05,.3)*(1-span(t,1.8,2.05)):t<2.7?Math.sin(Math.PI*span(t,2.05,2.75)):Math.max(span(t,2.75,2.95)*(1-span(t,4.35,4.5))*.8,span(t,4.5,4.6)*(1-span(t,5.3,5.5)));
  C.stand('a',{x:ax,y:ay,walk:-bw,go:goA,lean:str?mix(16,6,off):mix(4,16,g1),dip:str?mix(9,0,lift):9*g1,head:str?4:-3,hf:hA,hb:str?[hA[0]+13,hA[1]-3]:[hA[0]+16,hA[1]-4],hip:str?-4:0});
  const wb=ease(span(t,2.0,2.7)),bh=[bp[0]+D+2,bp[1]+B-F-20],bxp=bp[0]+D+44+(1-wb)*8,rest=[bxp-26,B-104];
  C.stand('b',{x:bxp,y:B+1,walk:-bp[0],go:Math.max(span(t,2.75,2.95)*(1-span(t,4.35,4.5))*.8,span(t,4.5,4.6)),lean:mix(2,48,wb)-24*off,dip:mix(0,22,wb)*(1-lift*.4),head:mix(4,3,wb)+2*Math.sin(t*2.4)*(1-wb),hf:[mix(rest[0],bh[0],wb),mix(rest[1]+16,bh[1],wb)],hb:[mix(rest[0]+18,bh[0]+12,wb),mix(rest[1]+24,bh[1]-3,wb)]});
  /* the finisher walks in from the left with a long-handled steel trowel */
  const inn=ease(span(t,4.45,5.1)),out=ease(span(t,5.1,5.85)),back=ease(span(t,5.9,6.5)),cx=mix(-90,96,inn),blade=[mix(mix(cx+140,X0+66,inn),X1-40,out)-190*back,mix(F,B,.42)-6*(1-inn)*4];
  const hh=[cx+46+22*out-14*back,424-10*out],dx=blade[0]-hh[0],dy=blade[1]-8-hh[1],n=Math.hypot(dx,dy),pp=k=>[hh[0]+dx/n*k,hh[1]+dy/n*k],tail=pp(-Math.max(20,560-n)),show3=t>4.4;
  show(e.frz,show3);show(e.cat,show3);
  if(show3){const h=`M${f(tail[0])} ${f(tail[1])}L${f(blade[0])} ${f(blade[1]-8)}`;e.hdl.setAttribute('d',h);e.hdl2.setAttribute('d',h);const s=34;e.blade.setAttribute('d',`M${f(blade[0]-s-10)} ${f(blade[1]+s*.9)}L${f(blade[0]+s-10)} ${f(blade[1]-s*.9)}H${f(blade[0]+s+10)}L${f(blade[0]-s+10)} ${f(blade[1]+s*.9)}z`);e.bk.setAttribute('d',`M${f(blade[0]-9)} ${f(blade[1]+6)}L${f(blade[0]+9)} ${f(blade[1]-14)}`);
   C.stand('c',{x:cx,y:560,walk:cx,go:Math.sin(Math.PI*clamp(span(t,4.4,5.15)))>.1?1-span(t,5,5.15):0,lean:mix(5,14,out)-7*back,head:4,hf:pp(-4),hb:pp(30),ff:20,fb:-20})}
  const lead=t<5.1?X0-60:blade[0]-D*.42;const done=Math.max(lead,t>5.85?X1-40-D*.42:0);e.donecp.setAttribute('d',t<5.05?'M0 0':q(X0-20,Math.min(X1+10,done+(t>5.6?60*span(t,5.6,5.9):0))));}}}};

/* ---------- 2. Performance: weights go on step by step ---------- */
const beam=miss=>({d:miss?3:3.5,build(){
 const TY=404,XL=214,XR=690,SD=46,DY=-22,GR=606;
 const C=crew('@',[['a',-1,1.62,{skin:'s3',top:'lime',hat:1,sleeve:'teal',pants:'khaki',cut:'long',glasses:1,hair:'#2A1C14'}]]);
 const weight=(s)=>`<g transform="scale(${s})"><path d="M-9 -92Q-9 -108 0 -108T9 -92" fill="none" stroke="#7F8B87" stroke-width="7"/><path d="M-46 -78V-6Q0 10 46 -6V-78z" fill="${G('iron')}"/><path d="M-46 -50V-34Q0 -18 46 -34V-50Q0 -34 -46 -50z" fill="${LIME}"/><path d="M20 -44V-28Q34 -30 46 -34V-50Q34 -46 20 -44z" fill="#7FA947" opacity=".55"/><ellipse cy="-78" rx="46" ry="12" fill="#4B5753"/><ellipse cy="-79" rx="38" ry="8.6" fill="#36413D"/><path d="M-9 -80h18v-10h-18z" fill="#8A9692"/></g>`;
 const hook=`<path d="M0 -700V-34" stroke="#4F5C58" stroke-width="5"/><path d="M0 -700V-34" stroke="#B9C4C0" stroke-width="2" stroke-dasharray="7 6"/><path d="M-11 -38h22v18h-22z" fill="#D5A93F"/><path d="M0 -20v8q0 12 -9 12t-9 -8" fill="none" stroke="#3B4643" stroke-width="6" stroke-linecap="round"/>`;
 const leg=x=>`<path d="M${x-40} ${GR+4}h96l18 -14h-90z" fill="#3A2E1C" opacity=".2"/><path d="M${x-30} ${TY+52}H${x+30}V${GR}H${x-30}z" fill="${G('grn')}"/><path d="M${x+30} ${TY+52}l32 -15V${GR-15}l-32 15z" fill="#14352E"/><path d="M${x-30} ${TY+52}l32 -15h60l-32 15z" fill="#4E8779"/><path d="M${x-42} ${GR-8}h84v12h-84z" fill="#173E37"/><path d="M${x-22} ${TY+40}H${x+22}V${TY+52}H${x-22}z" fill="${G('steel')}"/>`;
 seed=63;const stones=(a,b,y0,y1,n)=>times(n,()=>{const r=rr(2,6);return`<ellipse cx="${f(rr(a+8,b-8))}" cy="${f(rr(y0+6,y1-6))}" rx="${f(r*1.25)}" ry="${f(r)}" fill="${['#6F7A74','#C4CAC4','#8D9791'][Math.floor(rnd()*3)]}" opacity=".7"/>`});
 /* the slab is six pieces with matching broken edges; whole, they show no joint */
 const cuts=[XL,XL+88,XL+172,XL+246,XL+330,XR-86,XR],jag=[[0,0,0],[7,-6,4],[-5,6,-3],[5,-4,6],[-7,4,-5],[6,-5,3],[0,0,0]];
 const piece=i=>{const a=cuts[i],b=cuts[i+1],p=jag[i],q=jag[i+1],cx=(a+b)/2,cy=TY+20;return`<g id="@-s${i}"><g transform="translate(${-cx} ${-cy})">${`<path d="M${b+q[0]-.4} ${TY}L${b+q[0]+SD} ${TY+DY}V${TY+40+DY}L${b+q[2]-.4} ${TY+40}L${b+q[1]} ${TY+20}z" fill="${i===5?'#69736D':'#7E8882'}"/>`}<path d="M${a+p[0]} ${TY}L${b+q[0]+.6} ${TY}L${b+q[1]+.6} ${TY+20}L${b+q[2]+.6} ${TY+40}H${a+p[2]}L${a+p[1]} ${TY+20}z" fill="${G('face')}"/><path d="M${a+p[0]} ${TY}H${b+q[0]+.6}L${b+q[0]+SD+.6} ${TY+DY}H${a+p[0]+SD}z" fill="#CBD1CB"/><path d="M${a+p[0]} ${TY}H${b+q[0]+.6}" stroke="#E6EAE5" stroke-width="2"/>${stones(a,b,TY+3,TY+40,9)}</g></g>`};
 const shelf=`<path d="M56 318H190V328H56z" fill="${G('wood')}"/>${[82,122,162].map(x=>`<g transform="translate(${x} 318) scale(1.5)">${A.cylinder()}</g>`).join('')}<path d="M56 218H190V228H56z" fill="${G('wood')}"/>${[82,122].map(x=>`<g transform="translate(${x} 218) scale(1.5)">${A.cylinder()}</g>`).join('')}`;
 const art=`${lab()}${shelf}${pane(726,96,170,190,1)}<path d="M130 612H742L772 640H96z" fill="none" stroke="#D5A93F" stroke-width="5" stroke-dasharray="26 14" opacity=".85"/>
<g id="@-slabsh"><path d="M${XL-6} ${GR+2}H${XR+20}L${XR+70} ${GR-26}H${XL+60}z" fill="#2C332E" opacity=".16"/></g>${leg(XL+34)}${leg(XR-40)}<g id="@-slab"><g id="@-whole"><path d="M${XL} ${TY}H${XR}V${TY+40}H${XL}z" fill="${G('face')}"/><path d="M${XR} ${TY}l${SD} ${DY}v40l${-SD} ${-DY}z" fill="#69736D"/><path d="M${XL} ${TY}H${XR}l${SD} ${DY}H${XL+SD}z" fill="#CBD1CB"/><path d="M${XL} ${TY}H${XR}" stroke="#E6EAE5" stroke-width="2"/>${stones(XL,XR,TY+3,TY+40,54)}</g>${times(6,piece)}<path id="@-crk" fill="none" stroke="#2D3632" stroke-width="3" stroke-linejoin="round"/></g>
${[0,1,2].map(i=>`<g id="@-h${i}">${hook}</g>`).join('')}
${[0,1,2].map(i=>`<g id="@-w${i}">${weight([.86,.86,1.12][i])}</g>`).join('')}<g id="@-dust"></g>${C.art.a}`;
 return{art,defs:'',init(e,q){C.wire(q);C.tool('a',`<g transform="rotate(8)"><path d="M-19 -15H17V13H-19z" fill="#1B2D28"/><path d="M-16 -12H14V10H-16z" fill="#F4F6EE"/><path d="M-12 -7H8M-12 -2H10M-12 3H3" stroke="#7F918A" stroke-width="2"/></g>`)},draw(e,t){
  const WX=[XL+130,XR-104,XL+262],top=TY-10,T=miss?[-1,-1,.35]:[.02,.72,1.5],LAND=.72,scale=[.86,.86,1.12];
  const crack=miss?span(t,1.12,1.32):0,fall=miss?span(t,1.32,1.66):0;let sag=0;
  [0,1,2].forEach(i=>{const p=span(t,T[i],T[i]+LAND),down=ease(p),y=mix(-20,top,down),up=ease(span(t,T[i]+LAND+.1,T[i]+LAND+.75)),h=108*scale[i];
   if(p>=1)sag+=[1.6,1.6,3][i]*(1+.9*Math.exp(-(t-T[i]-LAND)*9)*Math.cos((t-T[i]-LAND)*38));
   let wy=y,wx=WX[i],r=0;if(p>=1&&!miss)wy=top;
   if(miss&&fall>0){const F2=[[4,GR-46,-15],[-14,GR-44,7],[0,GR-42,2]][i],q=fall*fall;wx+=F2[0]*fall;wy=mix(top,F2[1],q)-7*Math.sin(Math.PI*span(t,1.66,1.86))*(t<1.86);r=F2[2]*ease(span(t,1.34,1.7))}
   e['w'+i].setAttribute('transform',`translate(${f(wx)} ${f(wy+(p>=1&&!fall?sag:0))}) rotate(${f(r)})`);
   e['h'+i].setAttribute('transform',`translate(${WX[i]+0} ${f((p<1?y-h+12:mix(top-h+12,-60,up)))})`)});
  e.whole.style.display=fall>0?'none':'';e.whole.setAttribute('transform',`translate(0 ${f(sag*.5)})`);for(let i=0;i<6;i++)e['s'+i].style.display=fall>0?'':'none';
  if(!miss)e.slab.setAttribute('transform',`translate(0 ${f(sag*.35)})`);
  const END=[[0,0,-2],[14,GR-TY-26,9],[4,GR-TY-18,-4],[-4,GR-TY-20,3],[-14,GR-TY-26,-8],[0,0,2]];
  for(let i=0;i<6;i++){const cx=(cuts[i]+cuts[i+1])/2,E=END[i],q=fall*fall;e['s'+i].setAttribute('transform',`translate(${f(cx+E[0]*fall)} ${f(TY+20+E[1]*q-(E[1]?5*Math.sin(Math.PI*span(t,1.66,1.84))*(t<1.84):0)+sag*(E[1]?.6:.1)*(fall?0:1))}) rotate(${f(E[2]*fall)})`)}
  e.crk.setAttribute('d',crack>0&&fall<=0?[1,2,3,4,5].map(i=>{const x=cuts[i],p=jag[i],n=ease(clamp(crack*1.5-Math.abs(i-3)*.12));return n<=0?'':`M${f(x+p[2])} ${TY+40}L${f(mix(x+p[2],x+p[1],Math.min(1,n*2)))} ${f(mix(TY+40,TY+20,Math.min(1,n*2)))}${n>.5?`L${f(mix(x+p[1],x+p[0],n*2-1))} ${f(mix(TY+20,TY,n*2-1))}`:''}`}).join(''):'M0 0');
  const du=span(t,1.6,2.7);e.dust.innerHTML=miss&&du>0&&du<1?times(9,i=>`<ellipse cx="${f(452+(i-4)*(40+34*du))}" cy="${f(GR-6-22*du*(1+i%3*.5))}" rx="${f(20+38*du)}" ry="${f(8+16*du)}" fill="#D9DAD0" opacity="${f(5*(1-du))/10}"/>`):'';
  const step=miss?ease(span(t,1.35,1.95)):0,ax=836+44*step,nod=2.5*Math.sin(t*3),hd=[ax-38,GR-112];
  C.stand('a',{x:ax,y:GR+30,walk:-44*step,go:miss?Math.sin(Math.PI*span(t,1.35,1.95)):0,lean:mix(1,-7,step),head:(t>1.2&&miss?2:nod-2),hf:[hd[0]+2,hd[1]+8+18],hb:[hd[0]+10,hd[1]+36]});q3(e,hd)}};
 function q3(e,hd){const g=e.atool;g.setAttribute('transform',`translate(${f((hd[0]-gx(e))/1.62-2)} ${f((hd[1]-(GR+30))/1.62+10)})`)}
 function gx(e){return +/translate\(([-\d.]+)/.exec(e.aat.getAttribute('transform'))[1]}
}});

/* ---------- 3. Economics: six things on one platform ---------- */
const cost={d:14/3,build(){
 const BW=246,BH=74,PX=226,PY=566,GAP=12;
 const C=crew('@',[['a',1,1.6,{skin:'s2',hat:1,sleeve:'navy',pants:'khaki',glove:'glove',beard:1,hair:'#17110E'}],['b',-1,1.6,{skin:'s5',hat:1,sleeve:'teal',pants:'denim',glasses:1,cut:'long',hair:'#A56A35'}]]);
 const ico=[`<path d="M-15 -14Q-18 2 -15 17H15Q18 2 15 -14z" fill="#FBFAF3" stroke="${INK}" stroke-width="2.4"/><path d="M-13 -14q1 -8 7 -6M13 -14q-1 -8 -7 -6" fill="none" stroke="${INK}" stroke-width="2.6"/><path d="M-8 -4H8V9H-8z" fill="${INK}"/>`,
  `<path d="M-24 -12L-6 -17L4 -10L6 5H-20z" fill="#5B7F92"/><path d="M-14 -15L-8 5M-4 -16L1 5" stroke="#fff" stroke-width="3.4"/><path d="M8 -8H16L23 0V9H8z" fill="${INK}"/><path d="M-24 6H23V10H-24z" fill="${INK}"/><g fill="${INK}" stroke="#F1F1E9" stroke-width="2"><circle cx="-15" cy="12" r="6"/><circle cx="-3" cy="12" r="6"/><circle cx="16" cy="12" r="6"/></g>`,
  `<circle r="17" fill="#FFFEF8" stroke="${INK}" stroke-width="3"/><path d="M0 -10V0L8 5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  `<path d="M-19 -12H13L4 7H-10z" fill="${LIME}" stroke="#0E2F28" stroke-width="1.6"/><path d="M-24 -8L20 12M-8 7L-12 16" stroke="#E8EDE6" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="11" r="7" fill="#E8EDE6"/><circle cx="12" cy="11" r="3" fill="${INK}"/>`,
  `<path d="M-20 9Q-12 1 -4 7T12 5T20 9V15H-20z" fill="#4E8779"/><path d="M-20 9Q-12 1 -4 7T12 5T20 9" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M-20 16H20" stroke="#8B9690" stroke-width="5"/><path d="M-11 -17v13M-16.6 -13.700l11.200 6.500M-5.400 -13.700l-11.200 6.500" stroke="#437FA0" stroke-width="2.4" stroke-linecap="round"/>`,
  `<path d="M-19 14V3H-11V14zM-7 14V-4H1V14zM5 14V-12H13V14z" fill="${INK}"/><path d="M-19 -6L-5 -15M-5 -15l-8 0M-5 -15l-3 7" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`];
 const LOOK=[['Materials','#B9C0BA','#8B958F','#D6DBD5',INK],['Delivery','#F1F1E9','#C3C8BF','#FFFFFF',INK],['Crew hours','#D3A468','#97693A','#EBC793',INK],['Equipment','#2F665C','#173E37','#5F958B','#fff'],['Protection','#E6EBE4','#B3BDB4','#FAFCF8',INK],['Production rate','#B4E365','#7FA947','#DDF7A6',INK]];
 const block=i=>{const[t,c,d,l,k]=LOOK[i];return`<path d="M0 ${-BH}H${BW}V0H0z" fill="${c}"/><path d="M0 ${-BH}l20 -14H${BW+20}l-20 14z" fill="${l}"/><path d="M${BW} ${-BH}l20 -14V-14L${BW} 0z" fill="${d}"/><path d="M0 -9H${BW}V0H0z" fill="${d}" opacity=".35"/><g transform="translate(36 ${-BH/2})">${ico[i]}</g>${words(68,-BH/2+7.5,21,t,k,'')}`};
 const sling=`<path d="M0 -900V-150" stroke="#4F5C58" stroke-width="5"/><path d="M-12 -168h24v20h-24z" fill="#D5A93F"/><path d="M0 -150V-136L-88 ${-BH-6}M0 -136L98 ${-BH-6}" fill="none" stroke="#3B4643" stroke-width="4" stroke-linejoin="round"/>`;
 const art=`${land()}<path d="M${PX-30} ${PY+48}H${PX+560}L${PX+610} ${PY+30}H${PX+40}z" fill="#3A2E1C" opacity=".24"/>${[0,1,2,3].map(i=>`<path d="M${PX+6+i*158} ${PY+20}h30v30h-30z" fill="${G('wood')}"/><path d="M${PX+36+i*158} ${PY+20}l9 -6v30l-9 6z" fill="#7A5430"/>`).join('')}<path d="M${PX-22} ${PY}H${PX+528}V${PY+22}H${PX-22}z" fill="${G('steel')}"/><path d="M${PX-22} ${PY}l28 -18H${PX+556}l-28 18z" fill="#D3DBD8"/><path d="M${PX+528} ${PY}l28 -18v22l-28 18z" fill="#5E6B67"/>
${C.art.a}${C.art.b}${[0,1,2,3,4,5].map(i=>`<g id="@-b${i}">${block(i)}</g><g id="@-l${i}">${sling}</g>`).join('')}`;
 return{art,defs:'',init(e,q){C.wire(q);C.tool('b',`<g transform="rotate(6)"><path d="M-15 -20H15V20H-15z" fill="#7A5430"/><path d="M-12 -16H12V17H-12z" fill="#FFFEF8"/><path d="M-6 -23H6V-17H-6z" fill="#8A9692"/><path d="M-8 -9H8M-8 -3H8M-8 3H8M-8 9H3" stroke="#9AA8A1" stroke-width="2"/></g>`)},draw(e,t){
  let cur=0;for(let i=0;i<6;i++){const t0=-.12+i*.62,x=PX+(i%2)*(BW+GAP),y=PY-9-Math.floor(i/2)*(BH+1),p=ease(span(t,t0,t0+.68)),yy=mix(-190,y,p),sw=(1-p)*4*Math.sin(t*5+i);if(t>t0)cur=i;
   e['b'+i].setAttribute('transform',`translate(${f(x+sw)} ${f(yy)})`);const up=ease(span(t,t0+.74,t0+1.2));e['l'+i].setAttribute('transform',`translate(${f(x+BW/2+sw)} ${f(p<1?yy:mix(y,y-720,up))})`);e['l'+i].style.display=up<1&&t>t0?'':'none'}
  const p=span(t,-.12+cur*.62,.56+cur*.62),done=span(t,3.7,4.1),ay=638,hand=[mix(178,150,done),mix(mix(372,452,ease(p)),506,done)];
  C.stand('a',{x:104,y:ay,lean:3-2*done,head:mix(-9,3,ease(p))*(1-done)-2*done,hf:[mix(96,112,done),506],hb:hand});
  const w=[846+1.6*Math.sin(t*11)*(1-done),ay-128+1.6*Math.cos(t*9)*(1-done)];C.stand('b',{x:876,y:ay,lean:2,head:3+3*Math.sin(t*2.1)-6*done,hf:w,hb:[850,ay-104]});
  e.btool.setAttribute('transform',`translate(${f((838-876)/1.6)} ${f(-118/1.6)})`)}}}};

/* ---------- 4. Carbon: three boundaries, one inside the other ---------- */
const count={d:5.75,build(){
 const CX=470,CY=520,box=(w,d,h)=>{const sx=d*.36,sy=d*.5;return{w,d,h,p:(u,v,z=0)=>[CX+(u-.5)*w+(v-.5)*2*sx*.5+(v-.5)*sx,CY-(v-.5)*sy*1.5-z]}};
 const B=[box(170,84,96),box(400,186,74),box(640,292,50)],line=a=>`M${a.map(p=>`${f(p[0])} ${f(p[1])}`).join('L')}`;
 const back=b=>{const h=b.h,q=[b.p(0,0),b.p(0,1),b.p(1,1),b.p(1,0)],t=[b.p(0,0,h),b.p(0,1,h),b.p(1,1,h),b.p(1,0,h)];return`<path d="${line([q[0],q[1],q[2],q[3]])}z" fill="#CFE3DC" opacity=".35"/><path d="${line([q[1],q[2],t[2],t[1]])}z" fill="#DDEDE8" opacity=".5"/><path d="${line([q[0],q[1],t[1],t[0]])}z" fill="#BCD6CE" opacity=".4"/><path d="${line([t[0],t[1],t[2],t[3]])}M${line([q[1],t[1]]).slice(1)}M${line([q[2],t[2]]).slice(1)}" fill="none" stroke="#8FB8AC" stroke-width="3" stroke-linejoin="round"/>`};
 const front=b=>{const h=b.h,q=[b.p(0,0),b.p(1,0),b.p(1,1)],t=[b.p(0,0,h),b.p(1,0,h),b.p(1,1,h)];return`<path d="${line([q[0],q[1],t[1],t[0]])}z" fill="#E6F3EF" opacity=".14"/><path d="${line([q[1],q[2],t[2],t[1]])}z" fill="#BCD6CE" opacity=".16"/><path d="${line([q[0],q[1],q[2]])}M${line([q[0],t[0],t[1],t[2],q[2]]).slice(1)}M${line([q[1],t[1]]).slice(1)}" fill="none" stroke="#6FA193" stroke-width="3.4" stroke-linejoin="round"/><path d="M${f(t[0][0]+10)} ${f(t[0][1]+12)}v${f(h-26)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`};
 seed=101;const balls=[];const R=13,inside=(b,x,y,m)=>{/* is the floor point within box b, grown by m? */const v=(CY-y)/(b.d*.5*1.5)+.5,u=(x-CX-(v-.5)*b.d*.36*2)/b.w+.5;return u>-m/b.w&&u<1+m/b.w&&v>-m/(b.d*.75)&&v<1+m/(b.d*.75)};
 B.forEach((b,k)=>{const nu=Math.floor(b.w/23),nv=Math.max(3,Math.round(b.d*.75/17)),layers=[3,2,1][k];for(let z=0;z<layers;z++)for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=(i+.5+(j+z)%2*.35)/(nu+.35),v=(j+.5)/nv;const[x,y]=b.p(u,v);if(k&&inside(B[k-1],x,y,k===1?14:15))continue;balls.push({k,x:x+rr(-2,2),y:y+rr(-1.5,1.5),z:R+z*19+rr(-2,2),v:y,d:rnd(),r:R*rr(.92,1.04)})}});
 balls.sort((a,b)=>a.v-b.v||a.z-b.z);
 const C=crew('@',[['a',1,1.5,{skin:'s3',top:'coat',coat:1,sleeve:'coat',pants:'navy',cut:'long',glasses:1,glove:'nitrile',hair:'#2A1C14'}]]);
 const card=(i,x,art)=>`<path d="M${x+4} 62h176v132h-176z" fill="#2B3B37" opacity=".14"/><path d="M${x} 56h176v132h-176z" fill="#FFFEF8"/><g id="@-c${i}"><path d="M${x} 56h176v132h-176z" fill="none" stroke="${[LIME,'#8B8E89',INK][i]}" stroke-width="8"/></g>${art}`;
 const cards=card(0,318,`<g transform="translate(406 176) scale(1)">${A.bag(0,0,{s:1.9})}</g>`)+card(1,532,`<g transform="translate(546 160) scale(.37)">${A.truckIcon('mixer')}</g>`)+card(2,746,`<path d="M764 160L808 104H898L890 160z" fill="${G('conc')}"/><path d="M764 160H890V171H764z" fill="#8E9792"/><path d="M890 160L898 104V114L890 171z" fill="#6F7A74"/><path d="M806 160L838 104M848 160L868 104M786 132H894" stroke="#7E8882" stroke-width="2"/>`);
 const TB=396;
 const art=`${lab(470)}<g transform="translate(336 20) scale(.66)">${cards}</g>${C.art.a}<path d="M40 ${TB}H886L950 642H-14z" fill="#DDB37C"/><path d="M40 ${TB}H886L890 ${TB+12}H36z" fill="#EBC793"/>${[430,470,520,580].map(y=>`<path d="M${f(40-(y-TB)*.2)} ${y}Q480 ${y+7} ${f(886+(y-TB)*.24)} ${y}" fill="none" stroke="#B98A52" stroke-width="1.8" opacity=".5"/>`).join('')}<path d="M-14 642H950V${H}H-14z" fill="${G('wood')}"/><path d="M-14 642H950" stroke="#F3D6A8" stroke-width="3"/>
<path id="@-sh" d="${line([B[2].p(-.02,-.05),B[2].p(.02,1),B[2].p(1.05,1),B[2].p(1.03,-.05)])}z" fill="#5C4224"/>
<g id="@-g2">${back(B[2])}</g><g id="@-g1">${back(B[1])}</g><g id="@-g0">${back(B[0])}</g>`;
 /* back to front: outer balls behind, middle balls behind, the binder, then the same again in front */
 const ball=(b,i)=>`<circle id="@-o${i}" r="${f(b.r)}" fill="${G('b'+(b.k+1))}"/>`,idx=balls.map((b,i)=>({b,i})),behind=(k,inner)=>idx.filter(({b})=>b.k===k&&b.v<=B[inner].p(0,1)[1]+4),rest=(k,inner)=>idx.filter(({b})=>b.k===k&&b.v>B[inner].p(0,1)[1]+4);
 const out=a=>a.map(({b,i})=>ball(b,i)).join('');
 const full=art+out(behind(2,1))+out(behind(1,0))+out(idx.filter(({b})=>b.k===0))+`<g id="@-f0">${front(B[0])}</g>`+out(rest(1,0))+`<g id="@-f1">${front(B[1])}</g>`+out(rest(2,1))+`<g id="@-f2">${front(B[2])}</g>`;
 return{art:full,defs:'',init(e,q){C.wire(q);this.o=balls.map((_,i)=>q('o'+i))},draw(e,t){
  const S=[[.05,1.05],[1.72,2.72],[3.45,4.6]],drop=[0,ease(span(t,1.15,1.7)),ease(span(t,2.85,3.42))];
  e.sh.setAttribute('opacity',(.16*drop[2]).toFixed(3));
  [1,2].forEach(k=>{const y=f(-620*(1-drop[k]));for(const n of['g','f']){e[n+k].setAttribute('transform',`translate(0 ${y})`);e[n+k].style.display=drop[k]>0?'':'none'}});
  balls.forEach((b,i)=>{const s=S[b.k],t0=s[0]+(s[1]-s[0])*(b.d*.6+.4*clamp(b.z/60)),p=(t-t0)/.42,g=this.o[i];if(p<=0){g.style.display='none';return}g.style.display='';const y0=-60-b.d*60,yy=b.y-b.z;const h=p<1?mix(y0,yy,p*p):yy-Math.max(0,9*Math.sin(Math.PI*clamp((p-1)/.45)));g.setAttribute('cx',f(b.x));g.setAttribute('cy',f(h))});
  [0,1,2].forEach(k=>{const o=span(t,[.1,1.6,3.3][k],[.1,1.6,3.3][k]+.25);e['c'+k].setAttribute('opacity',f(10*o)/10)});
  const i=t<1.5?0:t<3.2?1:2,ph=ease(span(t,[0,1.5,3.2][i],[.01,1.95,3.65][i])),L=[[196,300],[204,292],[210,284]],a=L[Math.max(0,i-1)],b=L[i],hd=[mix(a[0],b[0],ph),mix(a[1],b[1],ph)];
  C.stand('a',{x:142,y:TB+128,lean:4,head:mix(-3,4,.5+.5*Math.sin(t*1.7)),hf:[mix(168,176,ph),TB-2],hb:hd})}}}};

/* ---------- the player ---------- */
const SCENES={place,load:beam(false),cost,count,miss:beam(true)};let made=0;
function make(name){const S=SCENES[name],p='fq'+(++made),built=S.build(),own=s=>s.replaceAll('@-',p+'-'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('preserveAspectRatio','xMidYMid slice');svg.setAttribute('class','fq-draw');svg.innerHTML=own(`<defs>${DEFS}${built.defs}</defs>${built.art}`);
 const e={};for(const x of svg.querySelectorAll(`[id^="${p}-"]`))e[x.id.slice(p.length+1)]=x;const q=k=>e[k];built.init(e,q);
 let now=0,run=false,last=0;const paint=()=>built.draw(e,Math.min(now,S.d-.0001)),step=ms=>{if(!run)return;now+=Math.min(.1,(ms-last)/1000);last=ms;if(now>=S.d){now=S.d;run=false}paint();svg.ontimeupdate?.();run?requestAnimationFrame(step):svg.dispatchEvent(new Event('ended'))};
 Object.defineProperty(svg,'currentTime',{get:()=>now,set:v=>{now=clamp(v,0,S.d);paint()}});svg.duration=S.d;svg.pause=()=>{run=false};
 svg.play=()=>{if(!run){if(now>=S.d)now=0;run=true;last=performance.now();paint();requestAnimationFrame(step);svg.dispatchEvent(new Event('playing'))}return Promise.resolve()};
 paint();return svg}
return{make,names:Object.keys(SCENES)};
})();
