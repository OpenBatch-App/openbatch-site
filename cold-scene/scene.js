/* Home, "Help test concrete in cold weather": a 15 s loop of two masons finishing a slab in the cold, covering it with an
   insulated blanket, then curing it under protection while snow falls. Figures, colours and hills come from
   home-scene/scene.js, so it matches the other scenes. Snow starts only once the slab is covered: fresh concrete is kept dry.
   Illustration only: Phase II is planned, so no times, temperatures or results are shown. Reduced motion shows the last shot, still. */
(()=>{
const K=window.__obKit,{grip,clasp}=window.__obArt,root=document.getElementById('coldScene');if(!K||!root)return;
const {PAL,G,FIG,figure,pose,place}=K,svg=root.querySelector('.cw-view>svg'),view=root.querySelector('.cw-view'),line=root.querySelector('.cw-line'),btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,GY=398,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*(3-2*p)};
let seed=57;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* start of each shot, and its caption */
const SHOT=[[0,'Finishing in the cold'],[5,'Unrolling an insulated blanket'],[9.8,'Curing under protection']],LOOP=15,STILL=13.4;

/* ---------- winter landscape ---------- */
const SF=374,SB=316,SD=30,XA=-60,XB=520,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u];
/* a fir like the ones in the other scenes, with snow lying on each bough */
function fir(h,c){const n=8;let l=`M0 ${-h}`,r='',s='';
 for(let i=1;i<=n;i++){const y=-h+h*.93*i/n,w=h*.22*Math.pow(i/n,.85)*rr(.88,1.1),v=h*.22*Math.pow(i/n,.85)*rr(.88,1.1),y0=y-h*.93/n;
  l+=`L${f(-w)} ${f(y+2)}L${f(-w*.52)} ${f(y-1.5)}`;r=`L${f(v*.5)} ${f(y-1.5)}L${f(v)} ${f(y+2)}`+r;
  s+=`M${f(-w*.98)} ${f(y+1.4)}Q${f(-w*.6)} ${f(y0+h*.045)} ${f(-w*.12)} ${f(y0+1)}Q${f(-w*.1)} ${f(y-h*.05)} ${f(-w*.42)} ${f(y-h*.028)}Q${f(-w*.66)} ${f(y+.6)} ${f(-w*.98)} ${f(y+1.4)}z`+(i%2?`M${f(v*.96)} ${f(y+1.2)}Q${f(v*.6)} ${f(y0+h*.06)} ${f(v*.2)} ${f(y0+h*.04)}Q${f(v*.4)} ${f(y-h*.02)} ${f(v*.96)} ${f(y+1.2)}z`:'')}
 return`<path d="M-2.4 -10h4.8V3h-4.8z" fill="#4A3B2C"/><path d="${l}L0 ${f(-h*.05)}${r}z" fill="${c}"/><path d="${s}" fill="#F4F8FA"/><path d="M0 ${-h-1.5}l${f(h*.03)} ${f(h*.07)}h${f(-h*.06)}z" fill="#fff"/>`}
const firs=[[-34,150],[6,104],[52,138],[236,96],[270,146],[312,112],[372,158],[414,108],[452,140],[500,120]].map(([x,h],i)=>`<g transform="translate(${x} ${308+i%3})">${fir(h,i%2?'#3F6A5C':'#2F5549')}</g>`).join('');
const far=[];for(let x=-60;x<520;x+=rr(13,24))far.push(`<g transform="translate(${f(x)} ${f(rr(292,299))})">${fir(rr(20,38),'#7F9FA3')}</g>`);
const bank=(y,a,fill)=>{let d=`M-80 440V${y}`;for(let x=-80;x<540;x+=62)d+=`q${f(rr(14,22))} ${f(-rr(a*.4,a))} 31 ${f(-rr(0,2))}t31 ${f(rr(0,2))}`;return`<path d="${d}V440z" fill="${fill}"/>`};
const pebbles=times(150,()=>{const y=rr(384,424),r=rr(.8,2.1);return`<ellipse cx="${f(rr(XA,XB))}" cy="${f(y)}" rx="${f(r*1.4)}" ry="${f(r*.8)}" fill="${['#6B6F6E','#D5DADB','#8A8E8C','#F4F7F8'][Math.floor(rnd()*4)]}" opacity=".85"/>`});
const drift=(x,y,w,h)=>`<path d="M${x} ${y}q${w*.2} ${-h} ${w*.45} ${-h*.9}t${w*.55} ${h*.9}q${-w*.5} ${h*.35} ${-w} 0z" fill="#F3F7FA"/><path d="M${x+w*.45} ${y-h*.9}q${w*.3} ${h*.1} ${w*.55} ${h*.9}q${-w*.3} ${h*.2} ${-w*.5} ${h*.1}q${w*.1} ${-h*.5} ${-w*.05} ${-h}z" fill="#C5D4DF" opacity=".7"/>`;
const wet=times(34,()=>{const u=rnd(),p=along(rr(XA,XB),u),w=rr(22,54);return`<path d="M${f(p[0]-w/2)} ${f(p[1])}q${f(w/2)} -6 ${f(w)} 0" fill="none" stroke="${rnd()<.65?'#E9EFF0':'#727D7D'}" stroke-width="1.4" stroke-linecap="round" opacity="${f(rr(.3,.65))}"/>`});
const broom=times(150,()=>{const u=rnd(),p=along(rr(XA,XB),u);return`<path d="M${f(p[0])} ${f(p[1])}l${f(3+u*2)} -7" stroke="${rnd()<.5?'#fff':'#7F8883'}" stroke-opacity=".38" stroke-width=".9"/>`});
/* small heaps that settle on the blanket one after another */
const flecks=Array.from({length:46},()=>{const u=rr(.04,.94),p=along(rr(-30,470),u),w=rr(9,24)*(1.1-u*.35);return`<path class="cw-fl" d="M${f(p[0]-w/2)} ${f(p[1])}q${f(w*.25)} ${f(-w*.2)} ${f(w*.5)} ${f(-w*.17)}t${f(w*.5)} ${f(w*.17)}q${f(-w*.5)} ${f(w*.1)} ${f(-w)} 0z" fill="#F6FAFC"/>`}).join('');

/* ---------- people: the kit's masons, with a knitted liner and neck warmer under the hard hat ---------- */
const warm=(a,b)=>`<path d="M-9.4 -18.4 C-10.4 -11 -8.4 -5 -6 -1.4 L-1.6 -3.4 C-3.2 -7.4 -2.6 -12 -1 -18.6z" fill="${a}"/><path d="M-7 -17.6 Q-8 -10 -4.6 -4M-4 -17.8 Q-5.4 -10 -2.8 -4.6" fill="none" stroke="${b}" stroke-width="1" opacity=".8"/>
<path d="M-7.4 -5.4 Q0 .4 7.6 -2.8 Q9.6 1.4 7.4 4.6 Q0 8.6 -7.8 4.4 Q-9.6 -1 -7.4 -5.4z" fill="${a}"/><path d="M-7.6 -1.4 Q0 3.6 8.2 .2M-7.4 2 Q0 6.6 7.8 3" fill="none" stroke="${b}" stroke-width="1.1" stroke-linecap="round"/>`;
const puffs=k=>times(12,i=>`<circle id="cw-${k}${i}" fill="url(#cw-puff)"/>`);
svg.innerHTML=`<defs>
<linearGradient id="cw-sky" x1="0" y1="0" x2=".12" y2="1"><stop offset="0" stop-color="#6E93AD"/><stop offset=".55" stop-color="#A9C2D0"/><stop offset=".86" stop-color="#E9E3DC"/><stop offset="1" stop-color="#F3E3D0"/></linearGradient>
<linearGradient id="cw-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7F9DB2"/><stop offset="1" stop-color="#D3DDE2"/></linearGradient>
<linearGradient id="cw-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FABBA"/><stop offset="1" stop-color="#C7D6DE"/></linearGradient>
<linearGradient id="cw-bank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBFDFE"/><stop offset=".5" stop-color="#D9E5EC"/></linearGradient>
<linearGradient id="cw-gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A3A49C"/><stop offset="1" stop-color="#7D7F7A"/></linearGradient>
<linearGradient id="cw-slab" x1="0" y1="0" x2="1" y2=".2"><stop offset="0" stop-color="#B9C1BF"/><stop offset="1" stop-color="#8F9A99"/></linearGradient>
<linearGradient id="cw-dry" x1="0" y1="0" x2="1" y2=".2"><stop offset="0" stop-color="#CDD2CD"/><stop offset="1" stop-color="#B3BBB6"/></linearGradient>
<linearGradient id="cw-bl" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#3F8D75"/><stop offset="1" stop-color="#1F5E4B"/></linearGradient>
<linearGradient id="cw-roll" x1=".2" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#6DB59C"/><stop offset=".45" stop-color="#2F7A63"/><stop offset="1" stop-color="#153F33"/></linearGradient>
<radialGradient id="cw-puff"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="cw-sun"><stop offset="0" stop-color="#FFFCF2"/><stop offset=".12" stop-color="#FFF3DC" stop-opacity=".85"/><stop offset="1" stop-color="#FFEBD0" stop-opacity="0"/></radialGradient></defs>
<path d="M-120 20H580V330H-120z" fill="url(#cw-sky)"/><circle cx="30" cy="176" r="150" fill="url(#cw-sun)"/>
<g id="cw-pk"><g transform="translate(-60 0)">${K.peaks.replace(/hs-far/g,'cw-far').replace('#5F8285','#6C8BA2')}</g><g transform="translate(-90 0)">${K.hills.replace(/hs-hill/g,'cw-hill')}</g>
</g><g id="cw-fa">${far.join('')}${bank(300,7,'url(#cw-bank)')}</g>${firs}${bank(311,6,'url(#cw-bank)')}<path id="cw-dim" d="M-120 20H580V330H-120z" fill="#7F97AC"/>
${figure('cwb',1,{skin:'s5',hat:1,sleeve:'rust',pants:'navy',glove:'glove',boots:'rubber',hair:'#7A4A2A'})}
<path d="M-120 326H580V450H-120z" fill="url(#cw-gnd)"/>
<path d="M${XA} ${SF}H${XB}L${XB+SD} ${SB}H${XA+SD}z" fill="url(#cw-slab)"/>${wet}<g id="cw-done"><path d="M${XA} ${SF}H${XB}L${XB+SD} ${SB}H${XA+SD}z" fill="url(#cw-dry)"/>${broom}</g><path id="cw-track" fill="#F1F5F3" opacity=".34"/>
<path d="M${XA+SD} ${SB}H${XB}" stroke="${PAL.wood[2]}" stroke-width="3"/><path d="M${XA} ${SF}H${XB}V${SF+13}H${XA}z" fill="url(#hs-form)"/><path d="M${XA} ${SF}H${XB}" stroke="#F0CD9A" stroke-width="2"/>${[20,128,236,344,452].map(x=>`<path d="M${x} ${SF}h7v24h-7z" fill="${G('wood')}"/><path d="M${x} ${SF}h7" stroke="#F0CD9A" stroke-width="1.6"/>`).join('')}
<g id="cw-cover"><path id="cw-hem" fill="#1B5241"/><path id="cw-top" fill="url(#cw-bl)"/><path id="cw-q1" fill="none" stroke="#164536" stroke-width="1.5" stroke-linecap="round" opacity=".6"/><path id="cw-q2" fill="none" stroke="#8CCBB5" stroke-width="1.2" opacity=".32"/></g>
<g id="cw-snowed">${flecks}<path d="M-60 372q60 -5 130 -2t150 -1t160 1t140 -1v4h-580z" fill="#F6FAFC"/></g>
${pebbles}${drift(-30,404,86,9)}${drift(300,410,120,10)}${drift(186,424,90,7)}
<path id="cw-blade" fill="${G('steel')}"/><path id="cw-hub" fill="#3B4643"/><path id="cw-rollb" fill="url(#cw-roll)"/><g id="cw-rolle"><ellipse id="cw-re" fill="#2A6F5A" stroke="#8CCBB5" stroke-width="1"/><path id="cw-rs" fill="none" stroke="#123B32" stroke-width="1.5"/></g>
${figure('cwa',1,{skin:'s4',hat:1,sleeve:'teal',pants:'pants',boots:'rubber',glove:'glove',belt:1,hair:'#15100E'})}
<g id="cw-breath">${puffs('b')}${puffs('a')}</g><g fill="none" stroke="#fff" stroke-linecap="round"><path id="cw-s0" stroke-width="1.6" opacity=".7"/><path id="cw-s1" stroke-width="2.6" opacity=".9"/><path id="cw-s2" stroke-width="4" opacity=".85"/></g>
<path id="cw-cut" d="M-120 20H580V450H-120z" fill="#EEF4F7" opacity="0"/>`;
const $=id=>svg.querySelector('#'+id),el={};for(const k of['pk','fa','dim','done','track','cover','hem','top','q1','q2','snowed','blade','hub','rollb','rolle','re','rs','s0','s1','s2','cut'])el[k]=$('cw-'+k);
const fl=[...svg.querySelectorAll('.cw-fl')],show=(e,on)=>{e.style.display=on?'':'none'};
for(const id of['cwa','cwb']){const q=k=>$('hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')}}
const A=FIG.cwa.el,B=FIG.cwb.el;A.hd.insertAdjacentHTML('beforeend',warm('#D9643A','#A5421F'));B.hd.insertAdjacentHTML('beforeend',warm('#E0B23C','#A77C1B'));
A.tool.innerHTML='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/>';clasp(A);

/* ---------- movement ---------- */
const mouth=(e,m)=>{const t=e.hd.transform.baseVal.consolidate().matrix,p=[10.5*t.a-7*t.c+t.e,10.5*t.b-7*t.d+t.f];return m?m(p):p};
/* each breath leaves as small puffs that slow, rise, spread and thin */
function breathe(k,t,off,m,dir,power,s){const every=2.3,out=.9;for(let i=0;i<12;i++){const e=$('cw-'+k+i),born=out*i/12,a=((t-off-born)%every+every)%every,q=a/1.7;
 if(q>=1||power<=0){e.setAttribute('opacity',0);continue}const go=(1-Math.exp(-2.6*a))*30*s,j=Math.sin(i*2.4);
 e.setAttribute('cx',f(m[0]+dir*(3+go)+j*3*q));e.setAttribute('cy',f(m[1]+go*.12-9*q*q*s+Math.cos(i*3.1)*4*q));e.setAttribute('r',f((2.6+11*Math.pow(q,.7))*s));e.setAttribute('opacity',f(power*Math.pow(1-q,1.2)*Math.min(1,a/.08)*100)/100)}}
/* planted for just over half of each stride, then swung forward */
const walk=(d,off)=>{const c=64,q=d/c+off,n=Math.floor(q),s=clamp((q-n-.56)/.44);return[(n-off+.28+ease(s))*c,GY-9*Math.sin(Math.PI*s)]};
const FL=Array.from({length:280},(_,i)=>({x:rr(-120,600),y:rr(0,330),v:rr(30,48)*[.8,1,1.35][i%3],p:rr(0,TAU),k:i%3,late:rr(-1,1.6)}));
function cover(x,r){/* laid from the left end up to x; r is what is left on the roll */
 const a=along(-40,0),q1=[],q2=[];const hem=`M${a[0]} ${SF-3}H${f(x)}V${SF+3}Q${f(x-8)} ${SF+9} ${f(x-16)} ${SF+7}`;let d=hem;for(let k=x-16;k>-40;k-=22)d+=`q-11 4 -22 0`;el.hem.setAttribute('d',d+`V${SF-3}z`);
 el.top.setAttribute('d',`M-40 ${SF-3}H${f(x)}L${f(x+SD)} ${SB-3}H${-40+SD}z`);
 for(let k=-40;k<x;k+=22){q1.push(`M${k} ${SF-3}L${k+SD} ${SB-3}M${k} ${SF-3}v8`);q2.push(`M${k+1.6} ${SF-4}L${k+SD+1.6} ${SB-3}`)}
 for(const u of[.24,.5,.76]){const p=along(0,u);q1.push(`M${f(-40+SD*u)} ${f(p[1]-3)}H${f(x+SD*u)}`);q2.push(`M${f(-40+SD*u)} ${f(p[1]-1.8)}H${f(x+SD*u)}`)}
 el.q1.setAttribute('d',q1.join(''));el.q2.setAttribute('d',q2.join(''));if(!r)return;
 const y0=SF-3-r,y1=SB-3-r*.86,x1=x+SD,R=r*.86,n=Math.hypot(SD,y1-y0),ux=(y0-y1)/n,uy=SD/n;
 el.rollb.setAttribute('d',`M${f(x-ux*r)} ${f(y0-uy*r)}L${f(x1-ux*R)} ${f(y1-uy*R)}A${f(R)} ${f(R)} 0 0 1 ${f(x1+ux*R)} ${f(y1+uy*R)}L${f(x+ux*r)} ${f(y0+uy*r)}A${f(r)} ${f(r)} 0 0 1 ${f(x-ux*r)} ${f(y0-uy*r)}z`);
 el.re.setAttribute('rx',f(r*.92));el.re.setAttribute('ry',f(r));let s='';for(let i=0;i<=46;i++){const t=i/46,w=t*TAU*2.4;s+=`${i?'L':'M'}${f(Math.cos(w)*r*.85*t)} ${f(Math.sin(w)*r*.9*t)}`}el.rs.setAttribute('d',s);
 el.rolle.setAttribute('transform',`translate(${f(x)} ${f(y0)}) rotate(${f(x/r*32)})`)}
/* shot list, in the drawing's units. 1 the float, then the mason, then in on the breath, which whites out the picture; 2 beside the roll, then back; 3 the first snow on the blanket, then the whole place */
const Z=window.__obCam,CAMS=[[[0,296,340,2.7],[.7,300,340,2.6,'lin'],[2.5,206,293,1],[3.2,204,293,1.02,'lin'],[5,146,264,2.7,'soft']],
 [[0,120,297,1.16],[2.3,190,296,1.14,'lin'],[3.6,246,293,.98],[3.9,240,293,.98,'lin'],[4.8,212,352,2.9]],
 [[0,212,352,2.9],[1,212,350,2.75,'lin'],[3.4,214,288,.95],[5.2,218,284,.92,'lin']]];
function draw(t){
 const k=t<SHOT[1][0]?0:t<SHOT[2][0]?1:2,u=t-SHOT[k][0],D=(SHOT[k+1]?SHOT[k+1][0]:LOOP)-SHOT[k][0],e=ease(u/D),wave=(p,o=0)=>Math.sin(TAU*t/p+o);
 /* camera: a slow move in each shot */
 const C=Z.at(CAMS[k],u),h=270/C[2];if(k===1&&u<3.5){const q=Z.clamp((3.5-u)/1.1),r=96+250*u/D;C[0]=mix(C[0],r-4,q*q*(3-2*q))}
 svg.setAttribute('viewBox',`${f(C[0]-h*.75)} ${f(C[1]-h/2)} ${f(h*1.5)} ${f(h)}`);
 /* mountains and distant trees keep back as the camera comes in */
 for(const[e,v]of[[el.pk,.14],[el.fa,.5]]){const s=Math.pow(C[2],v-1);e.setAttribute('transform',`translate(${f(C[0]-(206+(C[0]-206)*v)*s)} ${f(311-311*s)}) scale(${s.toFixed(4)})`)}
 show(el.done,k>0);show(el.track,k===0);show(el.blade,k===0);show(el.hub,k===0);show(A.tool,k===0);show(B.root,k>0);show(el.cover,k>0);show(el.rollb,k===1);show(el.rolle,k===1);show(el.snowed,k===2);
 el.dim.setAttribute('opacity',k===2?f(mix(.12,.34,e)*100)/100:0);let ma,mb=[0,0],dir=1;
 if(k===0){/* bull float: out, back, out, back, with the body following */
  const b=-Math.cos(TAU*u/2.5),bx=286+16*b,v=.44,p1=along(bx,v-.34),p2=along(bx,v+.34),c=along(bx+5,v);
  el.blade.setAttribute('d',`M${f(p1[0]-8)} ${f(p1[1])}L${f(p2[0]-6)} ${f(p2[1])}L${f(p2[0]+7)} ${f(p2[1]-2)}L${f(p1[0]+9)} ${f(p1[1]-3)}z`);el.hub.setAttribute('d',`M${f(c[0]-7)} ${f(c[1]-1)}l12 -2l-2 -8l-8 1z`);
  el.track.setAttribute('d',`M${f(bx+p1[0]-bx-2)} ${f(p1[1])}L${f(p2[0]-2)} ${f(p2[1])}L560 ${f(p2[1])}L560 ${f(p1[1])}z`);
  const P=[c[0]-2,c[1]-6],g=grip(P,[123+16*b,300]);for(const q of A.tool.children)q.setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(g.end[0])} ${f(g.end[1])}`);
  pose('cwa',{hip:[104+8*b,320+b*b],lean:9+6*b,head:2-2*b,hf:g.near,hb:g.far,ff:[128,GY],fb:[82,GY-2]})}
 else if(k===1){/* two people roll the blanket out, one on each side of the slab */
  const d=250*u/D,x=96+d,r=Math.sqrt(mix(23*23,11*11,u/D)),bob=1.4*Math.cos(TAU*d/32);cover(x,r);
  const y=SF-3-r;A.root.removeAttribute('transform');pose('cwa',{hip:[x-52,322+bob],lean:38,head:-14,hf:[x-r*.55,y-r*.72],hb:[x-r*.2+5,y-r*.95],ff:[x-50-d+walk(d,0)[0]-18+0,walk(d,0)[1]],fb:[x-50-d+walk(d,.5)[0]-18,walk(d,.5)[1]-2]});
  const o=v=>[(v[0]-SD-8)/.88,(v[1]+38)/.88],X=(x-10)/.88;B.root.setAttribute('transform',`translate(${SD+8} -38) scale(.88)`);const hb=[X+2,(SB-3-r*1.45+38)/.88];
  pose('cwb',{hip:[X-44,322-bob],lean:36,head:-12,hf:hb,hb:[hb[0]+7,hb[1]-1],ff:[X-42+walk(d+20,0)[0]-d-20-18,walk(d+20,0)[1]],fb:[X-42+walk(d+20,.5)[0]-d-20-18,walk(d+20,.5)[1]-2]});mb=mouth(B,p=>[p[0]*.88+SD+8,p[1]*.88-38])}
 else{cover(XB,0);const sh=.35*Math.sin(t*46)*(.5+.5*wave(1.9)),rub=1.6*Math.sin(t*11),st=o=>4.5*Math.max(0,Math.sin(TAU*(t+o)/1.5))**3;
  pose('cwa',{hip:[112+sh,318+.8*wave(1.5)],lean:5,head:9+wave(3),hf:[129+sh,271+rub],hb:[132+sh,273-rub],ff:[122,GY-st(0)],fb:[100,GY-2-st(.75)]});
  const X=332;B.root.setAttribute('transform',`translate(${X} -38) scale(-.88 .88)`);pose('cwb',{hip:[-sh,318+.7*wave(1.5,2)],lean:2,head:4+wave(3.4,1),hf:[13-sh,285+.6*rub],hb:[16-sh,293],ff:[10,GY-st(.4)],fb:[-10,GY-2-st(1.15)]});mb=mouth(B,p=>[X-p[0]*.88,p[1]*.88-38]);dir=-1;
  fl.forEach((q,i)=>q.setAttribute('opacity',f(clamp((u-.8-i*.075)/.9)*95)/100));el.snowed.lastElementChild.setAttribute('opacity',f(ease((u-1)/4)*90)/100)}
 ma=mouth(A);breathe('a',t,.1,ma,1,.95,1);breathe('b',t,1.2,mb,dir,k?.9:0,.88);
 const S=['','',''];if(k===2)for(const q of FL)if(u>q.late){const y=(q.y+q.v*u)%330;S[q.k]+=`M${f(q.x+9*u+5*Math.sin(u*1.7+q.p))} ${f(y+110)}h0`}
 S.forEach((d,i)=>el['s'+i].setAttribute('d',d));
 /* shots change through a short white-out */
 const wh=t>4&&t<5?Math.pow(clamp((t-4.35)/.6),2):t>=5&&t<6?1-clamp((t-5)/.35):1-clamp(Math.min(t,LOOP-t)/.18);el.cut.setAttribute('opacity',f(clamp(wh)*100)/100);
 if(line.textContent!==SHOT[k][1])line.textContent=SHOT[k][1]}

/* ---------- play, pause, reduced motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let clock=.3,prev=0,raf=0,seen=false,held=false;
const loop=n=>{clock=(clock+clamp((n-prev)/1000,0,.1))%LOOP;prev=n;draw(clock);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(STILL);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(clock);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
root.hidden=false;run();
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
window.__obCold={seek(t){held=true;run();clock=t;draw(t)}};
})();
