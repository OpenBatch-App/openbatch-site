/* The first drawing set, from before the redraw of December 28, 2026, with the earlier plant and buggy. move-scene/ and yard/kit-first.js use it;
   everything else uses scene-kit/kit.js. It draws nothing on the page: window.__obKitFirst holds the figures, and .defs their gradients. */
(()=>{
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
const L=2400,LOOP=20,TAU=2*Math.PI,GY=398;
let seed=23;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const text=(x,y,t,size,fill,o='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${o}>${t}</text>`;
const logo=(x,y,s,c='#BDEB73')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z"/></g>`;
/* our logo on a door, the way a sign company's magnet sits on it: w is its width, light is for a colored door */
const magnet=(x,y,w,light)=>`<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${w*.12}" fill="${light?'#FBFAF3':'#123B32'}" stroke="#12332D" stroke-opacity=".28" stroke-width="${w*.035}"/>${logo(x+w*.13,y+w*.11,w*.0074,light?'#2F665C':'#BDEB73')}`;

/* ---------- colour: [lit, base, shade] ---------- */
const PAL={lime:['#DDF7A6','#B4E365','#7FA947'],shirt:['#5F7A73','#435A54','#2B3D39'],navy:['#5C7690','#3E566E','#28394B'],
 pants:['#5A665F','#3E4A45','#27302D'],denim:['#6D87A0','#4B647C','#304354'],khaki:['#B7A684','#94835F','#6A5C41'],
 rubber:['#4B5653','#262E2C','#141A18'],boot:['#A77A4C','#7C5633','#4E351F'],coat:['#FFFFFF','#EDF0EC','#BFC9C6'],
 teal:['#6FA3A3','#437778','#2A5051'],rust:['#D9925E','#B56C3B','#7E4826'],hat:['#FFFFFF','#F1EFE6','#B9BDB4'],
 glove:['#E8C98A','#C99F58','#91703A'],nitrile:['#8CC6E0','#5599BC','#356C8A'],
 white:['#FFFFFF','#F0EFE8','#C2C6BD'],steel:['#F2F6F5','#B4BFBD','#6C7976'],paint:['#5F958B','#2F665C','#173E37'],
 wood:['#DDB37C','#B0824C','#735230'],conc:['#C9CEC8','#9DA49F','#6C746F'],
 s1:['#EBB892','#CB8F68','#965F42'],s2:['#A5714E','#7D4F34','#52301F'],s3:['#D9A074','#B0774D','#7C4D2F'],s4:['#7E523A','#5B3827','#3A2218'],s5:['#F3CBAA','#DBA380','#A87153']};
const grad=(id,c,v)=>`<linearGradient id="hs-${id}" ${v||'x1="0" y1=".25" x2="1" y2=".55"'}>${c.map((k,i)=>`<stop offset="${[0,.42,1][i]}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const G=k=>`url(#hs-${k})`;

/* ---------- figures ---------- */
/* mirror a path of absolute M L C Q commands left to right */
const mir=(d,p)=>d>0?p:p.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g,(_,x,y)=>`${-x} ${y}`);
const rot=(p,o,deg)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[o[0]+p[0]*c-p[1]*s,o[1]+p[0]*s+p[1]*c]};
function bend(a,c,l1,l2,side){let dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy)||.01;const m=l1+l2-.3;if(d>m){c=[a[0]+dx/d*m,a[1]+dy/d*m];dx=c[0]-a[0];dy=c[1]-a[1];d=m}
 const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;return[[a[0]+dx/d*k+dy/d*h,a[1]+dy/d*k-dx/d*h],c]}
/* tapered limb: two rounded wedges sharing a joint */
function wedge(a,b,ra,rb){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01,nx=-dy/d,ny=dx/d;
 return`M${f(a[0]+nx*ra)} ${f(a[1]+ny*ra)}L${f(b[0]+nx*rb)} ${f(b[1]+ny*rb)}A${f(rb)} ${f(rb)} 0 0 0 ${f(b[0]-nx*rb)} ${f(b[1]-ny*rb)}L${f(a[0]-nx*ra)} ${f(a[1]-ny*ra)}A${f(ra)} ${f(ra)} 0 0 0 ${f(a[0]+nx*ra)} ${f(a[1]+ny*ra)}z`}
const limb=(p,w,k,ox,oy)=>{const q=p.map((v,i)=>[v[0]+ox*w[i],v[1]+oy*w[i]]);return wedge(q[0],q[1],w[0]*k,w[1]*k)+wedge(q[1],q[2],w[1]*k,w[2]*k)};
const limbEls=(id,c)=>`<g id="hs-${id}"><path fill="${c[2]}"/><path fill="${c[1]}"/><path fill="${c[0]}" opacity=".6"/><path fill="none" stroke="${c[2]}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/></g>`;
const setLimb=(e,p,w)=>{const c=e.children;c[0].setAttribute('d',limb(p,w,1,0,0));c[1].setAttribute('d',limb(p,w,.76,-.22,-.08));c[2].setAttribute('d',limb(p,w,.3,-.5,-.16));
 /* two creases where the cloth bunches at the joint */
 const[a,b,d]=p,u=[b[0]-a[0],b[1]-a[1]],n=Math.hypot(u[0],u[1])||1,x=u[0]/n,y=u[1]/n,r=w[1]*.8;
 c[3].setAttribute('d',[-3.4,2.6].map(k=>`M${f(b[0]+x*k-y*r)} ${f(b[1]+y*k+x*r)}Q${f(b[0]+x*(k+2))} ${f(b[1]+y*(k+2))} ${f(b[0]+x*(k-1)+y*r*.4)} ${f(b[1]+y*(k-1)-x*r*.4)}`).join(''))};
const FIG={};
function figure(id,d,o){
 const sk=PAL[o.skin],top=o.top||'lime',m=p=>mir(d,p),coat=o.coat,sl=PAL[o.sleeve||'shirt'],pants=PAL[o.pants||'pants'];
 const hemY=coat?36:5;
 const body=m(`M-10 ${hemY} C-13 -8 -15 -28 -11 -41 C-8 -49 7 -51 11.5 -43 C15 -32 13 -10 ${coat?13:11} ${hemY} Q0 ${hemY+4} -10 ${hemY}z`);
 const torso=`<path d="${m('M-6 -44 C-5 -52 7 -53 9 -45 L6 -40 L-4 -40z')}" fill="${sl[1]}"/><path d="${body}" fill="${G(top)}"/>`+
  `<path d="${m('M-8 -6 Q-2 -10 5 -7M-9 -27 Q-5 -23 1 -24M9 -30 Q6 -25 7 -20')}" fill="none" stroke="${PAL[top][2]}" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>`+
  `<path d="${m(`M6 -47 Q9 -20 8 ${hemY+1}`)}" fill="none" stroke="${PAL[top][2]}" stroke-width="1.2"/>`+
  (top==='lime'?`<path d="${m('M-12.6 -11 Q0 -6 12 -11 L12.6 -17.5 Q0 -12.5 -13.4 -17.5z')}" fill="${G('steel')}"/><path d="${m('M-5 -47.5 Q-7 -32 -6.6 -15 L-1.6 -14 Q-2 -32 0 -48.5z')}" fill="${G('steel')}"/>`:'')+
  (o.belt?`<path d="${m('M-10.6 1 Q0 5 11 1 L11 6 Q0 10 -10.4 6z')}" fill="#4A3524"/><path d="${m('M-9 3 L0 5 L-1 18 Q-5 20 -9 17z')}" fill="${G('boot')}"/><path d="${m('M-7 5 L-6 -3M-4 6 L-3 -1')}" stroke="${PAL.steel[1]}" stroke-width="1.6"/>`:'')+
  (coat?`<path d="${m('M2 -48 L6 -34 L10 -46z')}" fill="${sl[1]}"/><path d="${m('M-8 8 L1 9 L1 20 L-8 19z')}" fill="none" stroke="${PAL.coat[2]}" stroke-width="1.2"/>`:'');
 const hair=o.hair||'#33251B';
 const hatC=`<path d="${m('M-10.6 -20.5 C-12 -33 -4 -38 2.5 -38 C10.5 -38 15 -31 14.4 -21z')}" fill="${G('hat')}"/><path d="${m('M-3 -36.6 C-6 -32 -6.6 -27 -6 -21.4M5 -37.6 C8 -33 9 -27 8.6 -21.6')}" fill="none" stroke="${PAL.hat[2]}" stroke-width="1.1"/><path d="${m('M-12 -21.6 Q3 -23.6 15 -22 Q20.5 -21 21.4 -18.8 Q8 -20.4 -11.6 -18.6z')}" fill="${PAL.hat[1]}"/><path d="${m('M-11.6 -18.6 Q8 -20.4 21.4 -18.8 Q12 -17.6 -10 -17.4z')}" fill="#1D2A27" opacity=".35"/><path d="M-6.4 -30Q-4.6 -34.6 -1 -35.6" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`;
 const hairC={short:'M-7.4 -10 C-11 -22 -6 -32 3 -31.6 C11 -31 12.4 -25 10 -20.4 C6 -21.4 3.6 -24 1 -23 C-.6 -20 -1.4 -18 -3.4 -17 L-4.4 -9.6z',
  long:'M-7 -4 C-13 -12 -11 -31 2 -32 C11 -32 13 -25 10.4 -19.6 C7 -21 5 -24.6 2 -24 C-1 -20 -1 -10 -3 -2 C-4 2 -7 1 -7 -4z'}[o.cut||'short'];
 const head=`<path d="${m('M-5 3 L-4.6 -9 L4.6 -7 L5.6 2 Q0 6 -5 3z')}" fill="${sk[2]}"/>`+
  `<path d="${m('M-6.6 -20 C-7.4 -12 -5 -5.4 -.4 -3 C3.4 -1.4 8 -2.4 8.8 -5.8 L9.1 -8.8 C11 -9.6 12.4 -10.8 11.8 -12 L9.9 -16 C10.2 -20 9.6 -24 7 -27 L-6 -27z')}" fill="${G(o.skin)}"/>`+
  `<path d="${m('M-5 -8 C-3 -4.6 1 -2.4 5 -2.4 C1 -1 -4 -2.6 -5.6 -7z')}" fill="${sk[2]}" opacity=".7"/>`+
  (o.beard?`<path d="${m('M-4.6 -12 C-4.4 -5 0 -1.4 4 -1.6 C8 -1.8 9.4 -4 9 -8.6 C7 -10 5.4 -9.6 3.6 -9.8 C1 -10 -2 -10 -2.6 -14z')}" fill="${hair}"/><path d="${m('M5.4 -7 L8.6 -7.2')}" stroke="${sk[2]}" stroke-width="1.1" stroke-linecap="round"/>`:`<path d="${m('M5.2 -7 Q7 -6 8.8 -7.2')}" stroke="${sk[2]}" stroke-width="1.2" stroke-linecap="round" fill="none"/>`)+
  `<path d="${m('M5 -19.4 Q7 -20.8 9.2 -19.4')}" stroke="${hair}" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="${m('M7 -17.2 L7.4 -14.8')}" stroke="#1D1714" stroke-width="1.9" stroke-linecap="round"/>`+
  (o.hat?`<path d="${m('M-6.8 -20 C-8 -14 -6.4 -10 -4 -9.6 L-3 -14 L-1.6 -20z')}" fill="${hair}"/>`:`<path d="${m(hairC)}" fill="${hair}"/><path d="M-5.4 -24Q-3.6 -29 .8 -29.4" stroke="#fff" stroke-opacity=".14" stroke-width="2" stroke-linecap="round" fill="none"/>`)+
  `<path d="${m('M-3.4 -15.6 C-3.6 -18 .2 -18 .4 -15.4 C.4 -13 -1 -11.4 -2.2 -11.8 C-3.2 -12.2 -3.4 -14 -3.4 -15.6z')}" fill="${sk[1]}"/><path d="${m('M-2 -15.4 Q-.6 -15.6 -1 -13.2')}" stroke="${sk[2]}" stroke-width=".9" fill="none"/>`+
  (o.glasses?`<path d="${m('M4.6 -18.2 L10.6 -17.6 Q10.6 -13.6 7.6 -13.4 Q4.6 -13.6 4.6 -18.2z')}" fill="#BFE3E6" opacity=".62"/><path d="${m('M10.6 -17.7 L4.4 -18.2 L-2 -16.6')}" stroke="#2B3A37" stroke-width="1.2" fill="none"/>`:'')+(o.hat?hatC:'');
 const hc=PAL[o.glove||o.skin],hand=n=>`<g id="hs-${id}${n}"><path d="M-3.6 -4.2Q2 -5.4 6 -3.6Q8.6 -1 7.4 2.6Q4 5.2 -2 4.4Q-5 0 -3.6 -4.2z" fill="${hc[1]}"/><path d="M-3 -4Q2 -5.2 5.6 -3.4Q3 -1.6 -3.6 -1.4z" fill="${hc[0]}"/><path d="M3.4 -1.6L7.6 -1M3.2 .8L7.4 1.4M-1 -3.4Q2.6 -1 2 2.4" stroke="${hc[2]}" stroke-width=".9" stroke-linecap="round" fill="none"/></g>`;
 const bc=PAL[o.boots||'boot'],tall=o.boots==='rubber',boot=n=>`<g id="hs-${id}${n}"><path d="${m(tall?'M-6.4 -24 L6.6 -24 L6 -9 Q14 -8 17 -3 L17 0 L-7 0 Q-8 -12 -6.4 -24z':'M-6 -13 L6 -13 L6.4 -8 Q14 -7.4 16.4 -3 L16.4 0 L-7 0 Q-7.6 -7 -6 -13z')}" fill="${bc[1]}"/><path d="${m(tall?'M-5.6 -23 L-1 -23 L-2 -4 L-6.4 -4z':'M-5.4 -12 L-1 -12 L-1.6 -4 L-6.2 -4z')}" fill="${bc[d>0?0:2]}" opacity=".75"/><path d="${m('M-7 -2.2 L17 -2.2 L17 1.4 L-7 1.4z')}" fill="#121715"/></g>`;
 FIG[id]={d,coat};
 return`<g id="hs-${id}"><path id="hs-${id}sh" d="M-16 -1Q30 -9 92 -1Q104 4 84 6Q20 9 -16 5z" fill="url(#hs-cast)"/>${limbEls(id+'ab',sl)}${hand('hb')}${boot('fb')}${limbEls(id+'lb',pants.map((c,i)=>pants[Math.min(2,i+1)]))}${boot('ff')}${limbEls(id+'lf',pants)}<g id="hs-${id}t">${torso}</g><g id="hs-${id}hd">${head}</g><g id="hs-${id}tool"></g>${limbEls(id+'af',sl)}${hand('hf')}</g>`}
const place=(e,x,y,r)=>e.setAttribute('transform',`translate(${f(x)} ${f(y)})${r?` rotate(${f(r)})`:''}`);
/* hip, lean and head angle, two hands and two feet, all in the figure's own space */
function pose(id,p){const F=FIG[id],d=F.d,e=F.el,hip=p.hip,ln=p.lean||0,at=(x,y)=>rot([x*d,y],hip,ln);
 const sf=at(3,-41),sb=at(-4,-41),nk=at(1.5,-47);
 place(e.t,hip[0],hip[1],ln);place(e.hd,nk[0],nk[1],ln*.45+(p.head||0));
 const arm=(s,h,g,k)=>{const[el,ha]=bend(s,h,28,27,-d);setLimb(g,[s,el,ha],[6.6,5.4,4]);const a=Math.atan2(ha[1]-el[1],ha[0]-el[0])*180/Math.PI;k.setAttribute('transform',`translate(${f(ha[0])} ${f(ha[1])}) rotate(${f(a)})${Math.abs(a)>90?' scale(1 -1)':''}`)};
 arm(sb,p.hb,e.ab,e.hbe);arm(sf,p.hf,e.af,e.hfe);
 const leg=(h,t,g,b)=>{const an=[t[0]-1*d,t[1]-10],[kn,a2]=bend(h,an,37,35,d);setLimb(g,[h,kn,a2],[8.6,7,5.4]);place(b,t[0],t[1],0)};
 leg(at(-3,2),p.fb,e.lb,e.fbe);leg(at(3,2),p.ff,e.lf,e.ffe);place(e.sh,(p.fb[0]+p.ff[0])/2,Math.max(p.fb[1],p.ff[1]),0)}

/* ---------- landscape ---------- */
/* a layer is a row of pieces, each a list of [x, art]; pieces out of view are not drawn */
const PIECE=300,TILE=(list,p,to)=>{let o='';for(let k=0;k*PIECE<p;k++){const a=list.filter(q=>q[0]>=k*PIECE&&q[0]<(k+1)*PIECE).map(q=>q[1]).join('');for(let x=-p;x+k*PIECE<to;x+=p)o+=`<g class="hs-pc" data-x="${x+k*PIECE}" transform="translate(${x} 0)">${a}</g>`}return o};
function firArt(h,c,trunk='#4A3B2C'){/* ragged boughs, lit on the left */
 let l='M0 '+-h,r='',lit='M0 '+-h;const n=9;for(let i=1;i<=n;i++){const y=-h+h*.93*i/n,w=h*.21*Math.pow(i/n,.85)*rr(.86,1.12);l+=`L${f(-w)} ${f(y+rr(1,4))}L${f(-w*.52)} ${f(y-1.5)}`;lit+=`L${f(-w*.96)} ${f(y+2)}L${f(-w*.42)} ${f(y-1)}`;r=`L${f(w*.5)} ${f(y-1.5)}L${f(w*rr(.88,1.1))} ${f(y+rr(1,4))}`+r}
 return`<path d="M-2.4 -10h4.8V2h-4.8z" fill="${trunk}"/><path d="${l}L0 ${f(-h*.05)}${r}z" fill="${c[1]}"/><path d="${lit}L${f(-h*.03)} ${f(-h*.07)}z" fill="${c[0]}"/>`}
const range=(p,base,amp,n,bot)=>{const k=Array.from({length:n},(_,i)=>base-amp*(.35+.65*rnd())*(i%2?1:.45));let s=`M0 ${f(k[0])}`;for(let i=1;i<=n;i++){const x=p*i/n,y=k[i%n],px=p*(i-1)/n,py=k[i-1];s+=`Q${f(px+(x-px)*.38)} ${f(py+(y-py)*.2)} ${f((x+px)/2)} ${f((y+py)/2+rr(-4,4)*(i<n?1:0))}T${f(x)} ${f(y)}`}return`<path d="${s}V${bot}H0z"/>`};
const peaks=`<path d="M-60 262L20 214L58 226L120 168L150 186L176 172L236 226L286 206L330 224L398 150L430 178L452 168L520 232L580 210L660 262z" fill="url(#hs-far)"/><path d="M120 168L104 183L117 181L124 192L133 180L150 186zM398 150L378 172L392 170L401 184L411 170L430 178zM176 172L166 179L178 184L187 183z" fill="#FBF7EC" opacity=".8"/><path d="M120 168L150 186L176 172L236 226L190 262L150 222zM398 150L430 178L452 168L520 232L470 262L420 206z" fill="#5F8285" opacity=".35"/>`;
const hillP=L*.3,midP=L*.5,treeP=L*.8;
const hills=`<g fill="url(#hs-hill)">${range(hillP,266,44,5,330)}</g>`;
const midBase=`<g fill="url(#hs-mid)">${range(midP,288,20,6,340)}</g>`,mids=[];for(let x=8;x<midP-8;x+=rr(13,26))mids.push([x,`<g transform="translate(${f(x)} ${f(rr(296,303))})">${firArt(rr(20,40),['#88A596','#6B8C80'],'#6B8C80')}</g>`]);
const near=[];for(let x=30;x<treeP-40;x+=rr(90,190)){const n=1+Math.floor(rnd()*3);for(let i=0;i<n;i++){const q=x+i*rr(22,34);near.push([q,`<g transform="translate(${f(q)} ${306+i*2})">${firArt(rr(62,132),['#5F8A6B','#35594A'])}</g>`])}}
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} ${s*.62})"><path d="M-70 14C-74 -2 -52 -12 -38 -8C-30 -26 -4 -30 8 -14C22 -24 46 -16 46 -2C64 -6 78 6 72 14z" fill="url(#hs-cloud)"/></g>`;

/* ---------- jobsite ---------- */
const SF=372,SB=306,SD=44,X0=120,X1=606,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${a} ${SF}L${b} ${SF}L${b+SD} ${SB}L${a+SD} ${SB}z`;
const onSlab=(x0,x1)=>{const u=rnd(),x=rr(x0,x1);return[...along(x,u),1-.45*u]};
const cylinder=(c=G('conc'))=>`<path d="M-7.5 -30V-1.6Q0 2.4 7.5 -1.6V-30z" fill="${c}"/><path d="M-5 -14h2M1 -21h2.4M-2 -7h1.6M4 -10h1.4" stroke="#5E6661" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/><ellipse cy="-30" rx="7.5" ry="2.7" fill="#DADED8"/><ellipse cy="-30" rx="7.5" ry="2.7" fill="none" stroke="#7D8580" stroke-width=".6"/>`;
const sack=(x,y)=>`<path d="M${x+20} ${y}L${x+150} ${y-3}L${x+168} ${y+4}L${x+30} ${y+9}z" fill="url(#hs-cast)"/><path d="M${x+2} ${y-88}Q${x-6} ${y-44} ${x+1} ${y-5}Q${x+2} ${y} ${x+9} ${y}H${x+64}Q${x+71} ${y} ${x+72} ${y-5}Q${x+79} ${y-44} ${x+71} ${y-88}Q${x+36} ${y-97} ${x+2} ${y-88}z" fill="${G('white')}"/><path d="M${x+12} ${y-86}Q${x+7} ${y-46} ${x+13} ${y-8}M${x+58} ${y-88}Q${x+66} ${y-50} ${x+60} ${y-6}M${x+25} ${y-22}Q${x+36} ${y-14} ${x+50} ${y-20}M${x+20} ${y-84}Q${x+30} ${y-78} ${x+42} ${y-86}" fill="none" stroke="#A9AEA3" stroke-width="1.4" stroke-linecap="round"/><path d="M${x+6} ${y-89}q3 -20 12 -20q8 0 9 17M${x+46} ${y-92}q3 -18 11 -18q9 0 11 20" fill="none" stroke="#C9CCC1" stroke-width="4.6"/><path d="M${x+17} ${y-72}h40v32h-40z" fill="#123B32"/>${logo(x+26,y-68,.23)}`;
/* fresh concrete ahead of the screed, struck-off concrete behind it */
const lumps=times(230,()=>{const[x,y,k]=onSlab(X0-20,300),r=rr(3,9)*k,a=rr(-16,16),q=rr(.3,.5);return`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M${f(-r)} ${f(r*q)}Q${f(-r*.6)} ${f(-r*q*1.6)} ${f(r*.1)} ${f(-r*q)}T${f(r*1.1)} ${f(r*q*.8)}Q${f(r*.2)} ${f(r*q*1.9)} ${f(-r)} ${f(r*q)}z" fill="#7C8580"/><path d="M${f(-r)} ${f(r*q*.6)}Q${f(-r*.6)} ${f(-r*q*1.8)} ${f(r*.1)} ${f(-r*q*1.2)}T${f(r*.9)} ${f(r*q*.3)}Q${f(r*.1)} ${f(r*q)} ${f(-r)} ${f(r*q*.6)}z" fill="${['#9BA39E','#A8AFA9','#B6BCB5'][Math.floor(rnd()*3)]}"/></g>`});
const swirl=times(20,()=>{const[x,y,k]=onSlab(300,X1-30),w=rr(26,60)*k;return`<path d="M${f(x-w/2)} ${f(y)}q${f(w/2)} ${f(-9*k)} ${f(w)} 0" fill="none" stroke="${rnd()<.6?'#E4E8E1':'#7E8782'}" stroke-width="${f(1+k*.6)}" stroke-linecap="round" opacity="${f(rr(.25,.5))}"/>`});
const site=sack(-32,366)+sack(48,364)+`<path d="${quad(X0,X1)}" fill="url(#hs-slab)"/><g clip-path="url(#hs-slabc)"><g id="hs-lumps"><path d="${quad(X0-60,300)}" fill="#8F9792"/>${lumps}</g>${swirl}<path d="${quad(X0-60,X1)}" fill="url(#hs-sheen)"/><path id="hs-track" fill="#EEF3EE" opacity=".25"/></g>
<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${X0+SD} ${SB-2}H${X1+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/>
<path d="M${X1} ${SF}L${X1+SD} ${SB}L${X1+SD} ${SB+11}L${X1} ${SF+15}z" fill="${PAL.wood[2]}"/><path d="M${X1} ${SF+15}L${X1+SD} ${SB+11}L${X1+90} ${SB+16}L${X1+44} ${SF+20}z" fill="url(#hs-cast)"/>
<path d="M${X0-4} ${SF}H${X1}V${SF+15}H${X0-4}z" fill="url(#hs-form)"/><path d="M${X0-4} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/><path d="M${X0+20} ${SF+6}q60 3 130 0t150 1t170 -1M${X0+60} ${SF+11}q90 -2 180 0t190 0" fill="none" stroke="${PAL.wood[2]}" stroke-opacity=".55"/>
${[150,246,342,438,534].map(x=>`<path d="M${x+6} ${SF+24}l26 -1l4 3l-28 2z" fill="#25302C" opacity=".3"/><path d="M${x} ${SF+2}h7v24h-7z" fill="${G('wood')}"/><path d="M${x} ${SF+2}h7" stroke="#F0CD9A" stroke-width="1.6"/>`).join('')}`;
const crate=`<path d="M700 ${GY}l66 -4l12 6l-60 4z" fill="url(#hs-cast)"/><path d="M690 ${GY-46}h32v46h-32z" fill="${G('wood')}"/><path d="M690 ${GY-46}l5 -5h32l-5 5z" fill="#EBC793"/><path d="M722 ${GY-46}l5 -5v46l-5 5z" fill="${PAL.wood[2]}"/><path d="M690 ${GY-31}h32M690 ${GY-15}h32" stroke="${PAL.wood[2]}" stroke-width="1.6"/>`;

/* ---------- pickup: origin at the tailgate, on the ground ---------- */
const wheel=(id,x)=>`<g transform="translate(${x} -24)"><circle r="25" fill="#1A201E"/><circle r="22" fill="none" stroke="#39423F" stroke-width="2.6"/><g id="hs-${id}"><circle r="14.5" fill="${G('steel')}"/>${times(5,i=>`<path d="M-2.6 -4L-3.6 -12.6H3.6L2.6 -4z" fill="#3B4643" transform="rotate(${i*72})"/>`)}<circle r="3.6" fill="#EEF2F0"/></g></g>`;
const truckBack=`<path d="M-6 -3Q150 -14 344 -4Q356 4 330 7Q120 10 -6 6z" fill="url(#hs-cast)"/><path d="M6 -88H118V-50H6z" fill="#59635F"/><path d="M6 -88H118V-82H6z" fill="#3E4845"/>`;
const truckFront=`<path d="M22 -30H280V-16H22z" fill="#1C2321"/>
<path d="M0 -80H120L126 -122Q128 -131 138 -131H190Q199 -131 204 -124L226 -86L276 -79Q291 -76 292 -62V-28Q292 -22 286 -22H266A30 30 0 0 0 206 -22H88A30 30 0 0 0 28 -22H5Q0 -22 0 -28z" fill="${G('truck')}"/>
<path d="M0 -46H292V-28Q292 -22 286 -22H266A30 30 0 0 0 206 -22H88A30 30 0 0 0 28 -22H5Q0 -22 0 -28z" fill="#8E9A94" opacity=".32"/>
<path d="M0 -80H120" stroke="#fff" stroke-width="4"/><path d="M4 -58H290" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><path d="M4 -55.6H290" stroke="#7F8B86" stroke-opacity=".5" stroke-width="1.2"/>
<path d="M134 -86L138 -118Q139 -122 144 -122H163V-86zM169 -86V-122H188Q193 -122 196 -118L214 -86z" fill="url(#hs-glass)"/>
<path d="M176 -86C176 -98 181 -101 186 -101C184 -113 199 -113 197 -101L203 -86z" fill="#22312E" opacity=".62"/><path d="M181 -106Q190 -117 201 -106z" fill="#F1EFE6" opacity=".9"/>
<path d="M142 -88L156 -120M174 -88L186 -118" stroke="#fff" stroke-opacity=".5" stroke-width="4"/>
<path d="M121 -80V-24M166 -122V-26M219 -84Q222 -60 214 -46" fill="none" stroke="#8B9791" stroke-width="1.4"/><path d="M144 -72h12M174 -72h12" stroke="#7B8782" stroke-width="3" stroke-linecap="round"/>
<path d="M208 -90q9 -6 11 2v6h-10z" fill="#33413D"/><path d="M279 -70h12v13h-9z" fill="#FFF3C4"/><path d="M0 -72h6v18H0z" fill="#C2543B"/><path d="M280 -36h16v12h-16zM-5 -36h12v11H-5z" fill="#3B4643"/><path d="M284 -54h8v12h-8z" fill="#2A3431"/>`+wheel('w1',58)+wheel('w2',236);

/* ---------- testing lab ---------- */
const shelf=(y,n)=>`<path d="M1032 ${y}h84v5h-84z" fill="${G('wood')}"/><path d="M1032 ${y+5}h84v5h-84z" fill="#2B3B37" opacity=".16"/>${n.map(x=>`<g transform="translate(${x} ${y})"><path d="M7 -26h7v26H7z" fill="#2B3B37" opacity=".12"/>${cylinder()}</g>`).join('')}`;
const lab=`<path d="M1376 396L1470 388L1490 404H1376z" fill="url(#hs-cast)"/><path d="M1016 178H1376V400H1016z" fill="url(#hs-wall)"/><path d="M1016 366H1376V400H1016z" fill="url(#hs-floor)"/><path d="M1016 364H1376" stroke="#93A39B" stroke-width="3"/>
<path d="M1150 366L1240 366L1330 400H1190z" fill="#FFF8DC" opacity=".5"/>
<path d="M1288 204h70v62h-70z" fill="url(#hs-pane)"/><path d="M1288 250l14 -16l12 10l16 -20l28 30v12h-70z" fill="#7FA093"/><path d="M1288 204h70v62h-70zM1323 204v62" fill="none" stroke="#fff" stroke-width="5"/><path d="M1284 268h78v5h-78z" fill="#C7D0C9"/>
<path d="M1160 178h70v7h-70z" fill="#FFFDF0"/><path d="M1166 185L1224 185L1262 366H1128z" fill="url(#hs-lamp)"/>
<rect x="1026" y="196" width="112" height="30" rx="4" fill="#123B32"/>${text(1082,217,'Testing lab',17,'#fff','text-anchor="middle"')}
${shelf(276,[1044,1064,1104])}${shelf(334,[1044,1064,1084,1104])}
<path d="M996 180L1014 152H1380L1398 180z" fill="url(#hs-roof)"/><path d="M996 180H1398V190H996z" fill="#22322E"/><path d="M1016 190H1376V200H1016z" fill="#22322E" opacity=".18"/>${times(9,i=>`<path d="M${1036+i*42} 153L${1026+i*43} 180" stroke="#22322E" stroke-opacity=".5"/>`)}
<path d="M1006 190h12v210h-12z" fill="${G('paint')}"/><path d="M1374 190h12v210h-12z" fill="${G('paint')}"/>
<path d="M1240 398L1292 392L1310 400L1160 404z" fill="url(#hs-cast)"/><path d="M1144 332h96v66h-96z" fill="${G('paint')}"/><path d="M1144 332l6 -7h96l-6 7z" fill="#8DBDB2"/><path d="M1240 332l6 -7v66l-6 7z" fill="#12332D"/><path d="M1156 346h40v36h-40z" fill="none" stroke="#12332D" stroke-opacity=".6" stroke-width="1.6"/>
<path d="M1206 346h26v18h-26z" fill="#0E211D"/><path id="hs-read" d="M1209 360h20" stroke="#BDEB73" stroke-width="2.4" fill="none"/><circle cx="1212" cy="374" r="3.4" fill="#D65A40"/><circle cx="1224" cy="374" r="3.4" fill="#BDEB73"/>
<path d="M1153 240h11v86h-11zM1221 240h11v86h-11z" fill="${G('steel')}"/><path d="M1144 214h96v32h-96z" fill="${G('paint')}"/><path d="M1144 214l6 -7h96l-6 7z" fill="#8DBDB2"/><path d="M1240 214l6 -7v32l-6 7z" fill="#12332D"/><path d="M1150 220h52" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
<path d="M1240 302h8v6h-8z" fill="#3B4643"/><path d="M1246 290h11v30h-11z" fill="#1B2D28"/><path d="M1248 293h7v9h-7z" fill="#BDEB73" opacity=".85"/><path d="M1168 318h48v8h-48z" fill="${G('steel')}"/><path id="hs-ram" fill="${G('steel')}"/><path id="hs-platen" d="M1168 254h48v9h-48z" fill="${G('steel')}"/><path d="M1168 318h48" stroke="#fff" stroke-width="1.4"/>`;

/* ---------- the record ---------- */
const ROWS=['Jobsite observations','Lab results','Project records'];
const rec=`<path d="M1862 394L2110 388L2140 402L1880 404z" fill="url(#hs-cast)"/><path d="M1868 290h11v108h-11zM2041 290h11v108h-11z" fill="${G('wood')}"/>
<rect x="1839" y="140" width="242" height="172" rx="7" fill="url(#hs-frame)"/><path d="M1842 142H2076" stroke="#7FA79C" stroke-width="2" stroke-linecap="round"/><rect x="1846" y="147" width="228" height="158" rx="3" fill="url(#hs-paper)"/><path d="M1846 150a3 3 0 0 1 3 -3h222a3 3 0 0 1 3 3v31h-228z" fill="url(#hs-head)"/><path d="M1846 181h228v5h-228z" fill="#182523" opacity=".12"/>${logo(1856,154,.2)}${text(1884,170.5,'Project evidence',17.5,'#fff')}`+
ROWS.map((t,i)=>`<g transform="translate(1858 ${193+i*37})"><rect y="1.5" width="25" height="25" rx="5" fill="#182523" opacity=".14"/><rect width="25" height="25" rx="5" fill="#fff" stroke="#A7B2AB" stroke-width="1.6"/><g id="hs-ck${i}" opacity="0"><rect width="25" height="25" rx="5" fill="${G('check')}"/><path d="M6.4 13l4.4 4.4 8.4 -9.6" fill="none" stroke="#123B32" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>${text(36,13.5,t,15,'#182523')}<rect x="36" y="19.5" width="150" height="5.4" rx="2.7" fill="#182523" opacity=".08"/><rect id="hs-ba${i}" x="36" y="19.5" width="0" height="5.4" rx="2.7" fill="${G('bar')}"/></g>`).join('');

/* ---------- ground, foreground, assembly ---------- */
const tuft=(x,y,s,c)=>`<path d="${times(6,i=>`M${f(x+i*2.4*s)} ${y}q${f(rr(-3,1)*s)} ${f(-6*s)} ${f(rr(-5,6)*s)} ${f(-rr(8,17)*s)}q${f(1*s)} ${f(7*s)} ${f(2.6*s)} ${f(12*s)}z`)}" fill="${c}"/>`;
const ground=[];for(let k=0;k<L;k+=PIECE)for(const c of['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'])ground.push([k,`<path d="${times(9,()=>{const y=rr(322,404),q=rr(.8,2.1)*(y-302)/102;return`M${f(k+rr(4,PIECE-4))} ${f(y)}q${f(q)} ${f(-q*1.4)} ${f(q*2.6)} 0q${f(-q)} ${f(q*1.4)} ${f(-q*2.6)} 0z`})}" fill="${c}" opacity=".8"/>`]);
for(let x=14;x<L;x+=rr(26,70))ground.push([x,tuft(x,rr(318,326),.62,rnd()<.5?'#7E9B62':'#5F8056')]);
const frontP=L*1.3,front=[];for(let x=0;x<frontP;x+=rr(34,120))front.push([x,tuft(x,422,rr(1.2,2),['#2C4A35','#3A5D3F','#223B2C'][Math.floor(rnd()*3)])]);
const pts=times(6,i=>`<circle id="hs-pf${i}" fill="#E3E4DC" opacity="0"/>`)+times(7,i=>`<path id="hs-ch${i}" d="M-2.4 -1.4L1.4 -2.2L2.6 1L-.8 2.2z" fill="#8B938D" opacity="0"/>`);
svg.innerHTML=`<defs>${Object.entries(PAL).map(([k,c])=>grad(k,c)).join('')}
<linearGradient id="hs-sky" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="#7FAAB2"/><stop offset=".34" stop-color="#B4CDC8"/><stop offset=".62" stop-color="#F3E4C3"/><stop offset="1" stop-color="#F6DDB0"/></linearGradient>
<radialGradient id="hs-sun"><stop offset="0" stop-color="#FFF9E2"/><stop offset=".1" stop-color="#FFF3CC" stop-opacity=".95"/><stop offset=".3" stop-color="#FFE9B0" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>
<linearGradient id="hs-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#FFF1D6" stop-opacity=".25"/></linearGradient>
<linearGradient id="hs-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#83A2A6"/><stop offset="1" stop-color="#DCD9C2"/></linearGradient>
<linearGradient id="hs-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86A79F"/><stop offset="1" stop-color="#C9D0B4"/></linearGradient>
<linearGradient id="hs-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7E9F8D"/><stop offset="1" stop-color="#A9B892"/></linearGradient>
<linearGradient id="hs-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E7C4" stop-opacity="0"/><stop offset="1" stop-color="#F6E7C4" stop-opacity=".62"/></linearGradient>
<linearGradient id="hs-gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9A67F"/><stop offset=".14" stop-color="#B9AE90"/><stop offset="1" stop-color="#857B66"/></linearGradient>
<linearGradient id="hs-cast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1C2A2A" stop-opacity=".5"/><stop offset="1" stop-color="#1C2A2A" stop-opacity="0"/></linearGradient>
<linearGradient id="hs-slab" gradientUnits="userSpaceOnUse" x1="${X0}" y1="${SB}" x2="${X1}" y2="${SF}"><stop offset="0" stop-color="#C4CAC4"/><stop offset=".5" stop-color="#A7AFAA"/><stop offset="1" stop-color="#8D9691"/></linearGradient>
<linearGradient id="hs-sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="190" y2="52" spreadMethod="reflect"><stop offset=".3" stop-color="#FFF6DD" stop-opacity="0"/><stop offset=".78" stop-color="#FFF6DD" stop-opacity=".42"/><stop offset="1" stop-color="#FFFDF4" stop-opacity=".62"/></linearGradient>
<linearGradient id="hs-form" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFA269"/><stop offset="1" stop-color="#8F6638"/></linearGradient>
<linearGradient id="hs-truck" x1="0" y1="0" x2=".12" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#F0EFE7"/><stop offset="1" stop-color="#BCC3BB"/></linearGradient>
<linearGradient id="hs-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4EFEA"/><stop offset=".5" stop-color="#8FB0B2"/><stop offset="1" stop-color="#51767B"/></linearGradient>
<linearGradient id="hs-wall" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#F8F5E8"/><stop offset="1" stop-color="#D5DED6"/></linearGradient>
<linearGradient id="hs-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4C0B8"/><stop offset="1" stop-color="#95A39B"/></linearGradient>
<linearGradient id="hs-lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBE6" stop-opacity=".7"/><stop offset="1" stop-color="#FFFBE6" stop-opacity="0"/></linearGradient>
<linearGradient id="hs-pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CC2C6"/><stop offset="1" stop-color="#F4E6C6"/></linearGradient>
<linearGradient id="hs-roof" x1="0" y1="0" x2="1" y2=".2"><stop offset="0" stop-color="#6D8A82"/><stop offset="1" stop-color="#34504A"/></linearGradient>
<linearGradient id="hs-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#48675F"/><stop offset="1" stop-color="#1A2B27"/></linearGradient>
<linearGradient id="hs-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFEF8"/><stop offset="1" stop-color="#ECEBDF"/></linearGradient>
<linearGradient id="hs-head" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1C5548"/><stop offset="1" stop-color="#0F332B"/></linearGradient>
<linearGradient id="hs-check" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D3F597"/><stop offset="1" stop-color="#A5D858"/></linearGradient>
<linearGradient id="hs-bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E9E3C"/><stop offset="1" stop-color="#A5D858"/></linearGradient>
<radialGradient id="hs-vig" cx=".42" cy=".42" r=".78"><stop offset=".62" stop-color="#0E2620" stop-opacity="0"/><stop offset="1" stop-color="#0E2620" stop-opacity=".34"/></radialGradient>
<clipPath id="hs-slabc"><path d="${quad(X0,X1)}"/></clipPath><clipPath id="hs-roughc"><path id="hs-rough"/></clipPath></defs>
<rect y="80" width="900" height="360" fill="url(#hs-sky)"/><g id="hs-cam"><circle cx="86" cy="176" r="190" fill="url(#hs-sun)"/><g id="hs-sk">${times(3,i=>cloud(120+i*700,168,.8)+cloud(400+i*700,150,1.05)+cloud(610+i*700,186,.6))}</g><g id="hs-pk">${peaks}</g>
<g id="hs-L1">${times(6,i=>`<g transform="translate(${(i-1)*hillP} 0)">${hills}</g>`)}</g><g id="hs-L2">${times(5,i=>`<g transform="translate(${(i-1)*midP} 0)">${midBase}</g>`)}${TILE(mids,midP,midP+700)}</g><rect x="-60" y="244" width="1100" height="74" fill="url(#hs-mist)"/><g id="hs-L3">${TILE(near,treeP,treeP+700)}</g>
<g id="hs-L4"><path d="M-400 304H3800V450H-400z" fill="url(#hs-gnd)"/><path d="M-400 389H3800V413H-400z" fill="#9C9078" opacity=".55"/><path d="M-400 397H3800M-400 408H3800" stroke="#7D735F" stroke-width="3.4" opacity=".45"/>${TILE(ground,L,L+700)}
<g id="hs-site">${site}${figure('m2',1,{skin:'s3',hat:1,boots:'rubber',glove:'glove',glasses:1})}<g id="hs-bar2"></g><path id="hs-edge" fill="#E9EFEC" stroke="#55625D" stroke-width="1"/>${figure('m1',1,{skin:'s1',hat:1,boots:'rubber',glove:'glove',belt:1,beard:1,hair:'#6B4526'})}<path id="hs-blade" fill="${G('steel')}"/><path id="hs-hub" fill="#3B4643"/>${figure('m3',1,{skin:'s2',hat:1,boots:'rubber',glove:'glove',glasses:1,pants:'denim',hair:'#1D1512'})}${crate}</g>
<g id="hs-lab">${lab}<g id="hs-core">${cylinder()}<path id="hs-crack" d="M-3 -29L1 -22L-4 -15L2 -9L-1 -1M1 -22L6 -17M-4 -15L-7 -11" fill="none" stroke="#2B3733" stroke-width="1.5" stroke-linejoin="round"/></g>${pts}${figure('te',-1,{skin:'s5',top:'coat',coat:1,sleeve:'coat',pants:'navy',glove:'nitrile',glasses:1,hair:'#7A4A2A',cut:'long'})}</g>
<g id="hs-rec">${rec}${figure('v1',1,{skin:'s4',hat:1,glasses:1,pants:'khaki',hair:'#15100E'})}${figure('v3',-1,{skin:'s2',top:'rust',sleeve:'rust',pants:'denim',hair:'#17110E'})}${figure('v2',-1,{skin:'s1',top:'teal',sleeve:'teal',pants:'khaki',hair:'#8A5B33',cut:'long'})}</g>
<g id="hs-ldr">${figure('ld',1,{skin:'s3',hat:1,glove:'glove',belt:1,hair:'#2A1C14'})}</g><g id="hs-tb">${truckBack}</g><g id="hs-c1">${cylinder()}</g><g id="hs-c2">${cylinder()}</g><g id="hs-c3">${cylinder()}</g><g id="hs-tf">${truckFront}</g><g id="hs-lh"></g></g>
<g id="hs-L5">${TILE(front,frontP,frontP+700)}</g></g><rect id="hs-shade" y="80" width="900" height="360" fill="url(#hs-vig)"/>`;

/* ---------- plant on a trailer, origin at the rear, on the ground ---------- */
const rubber=(x,r)=>`<circle cx="${x}" cy="${-r}" r="${r}" fill="#171D1B"/><circle cx="${x}" cy="${-r}" r="${r-2.6}" fill="none" stroke="#3A4441" stroke-width="3"/><circle cx="${x}" cy="${-r}" r="${f(r*.52)}" fill="${G('steel')}"/><circle cx="${x}" cy="${-r}" r="${f(r*.17)}" fill="#3B4643"/>`;
const plant=i=>`<g id="hs-u${i}"><path d="M-4 -4Q92 -14 200 -5Q212 3 180 6H-4z" fill="url(#hs-cast)"/><path d="M0 -46H136V-36H0z" fill="#26302D"/><path id="hs-leg${i}" d="M118 -40v36h-6v4h20v-4h-6v-36zM6 -40v36H0v4h20v-4h-6v-36z" fill="#59645F"/>${rubber(42,18)}${rubber(82,18)}
<path d="M14 -172H110L92 -126H32z" fill="${G('steel')}"/><path d="M110 -172l8 -7L100 -133l-8 7z" fill="#6C7976"/><path d="M14 -172l8 -7h96l-8 7z" fill="#A08F6D"/><path d="M24 -174q14 -11 32 -8t44 4l-3 5z" fill="#CDB98F"/><path d="M14 -172l8 -7h96l-8 7z" fill="none" stroke="#F4F7F5" stroke-width="2.2"/><path d="M38 -168l9 38M62 -168v38M87 -168l-9 38" stroke="#5E6A66" stroke-opacity=".5" stroke-width="1.6"/>
<g id="hs-sp${i}"><path d="M126 -64L178 -122" stroke="#59645F" stroke-width="24" stroke-linecap="round"/><path d="M125 -67L177 -125" stroke="#AEB9B6" stroke-width="17" stroke-linecap="round"/><path d="M120 -72L172 -130" stroke="#F2F6F5" stroke-width="5" stroke-linecap="round"/><path d="M164 -136h28v17h-28z" fill="#3B4643"/><path d="M170 -119h20l-3 15h-14z" fill="#1C2321"/></g>
<path d="M0 -126H130V-45H0z" fill="${G('white')}"/><path d="M0 -126l8 -7h130l-8 7z" fill="#FDFDF9"/><path d="M130 -126l8 -7v80l-8 8z" fill="#98A19A"/><path d="M0 -66H130V-45H0z" fill="#A9AFA6" opacity=".5"/><path d="M0 -110H130V-105H0z" fill="#2F665C"/><path d="M42 -126v81M86 -126v81" stroke="#B3B8AE" stroke-width="1.5"/>${times(4,k=>`<path d="M50 ${-94+k*5}h28" stroke="#A3A99F" stroke-width="2"/>`)}${logo(11,-95,.2,'#2F665C')}
<path d="M96 -98h26v30h-26z" fill="#1B2D28"/><path d="M100 -94h18v11h-18z" fill="#0E211D"/><path d="M102 -86l4 -4l4 2l5 -4" stroke="#BDEB73" stroke-width="1.6" fill="none"/><circle cx="104" cy="-75" r="3" fill="#D65A40"/><circle cx="114" cy="-75" r="3.6" fill="#BDEB73"/></g>`;

/* ---------- tracked buggy, origin on the ground under its middle ---------- */
const buggy=`<path d="M-78 -2Q0 -10 112 -3Q122 4 92 6H-78z" fill="url(#hs-cast)"/><path d="M-58 -26V-88q0 -8 8 -8h-14" stroke="#3B4643" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-54 -48H56V-28H-54z" fill="${G('paint')}"/><path d="M-54 -47H56" stroke="#A9D2C8" stroke-width="1.6"/>
<g id="hs-tub"><path id="hs-ld" d="M-32 -100Q-8 -116 16 -110T66 -100V-86H-32z" fill="#A8AFA9"/><path d="M-34 -98H56L46 -48H-22z" fill="${G('white')}"/><path d="M56 -98l7 -6l-9 47l-8 9z" fill="#98A19A"/><path d="M-34 -98H56" stroke="#fff" stroke-width="3"/><path d="M-24 -80H-8M28 -80H52" stroke="#B3B8AE" stroke-width="1.6"/>${logo(-6,-91,.34,'#2F665C')}</g>
<rect x="-62" y="-36" width="124" height="36" rx="18" fill="#1C2321"/><path id="hs-tread" d="M-44 -34.5H44A16.5 16.5 0 0 1 44 -1.5H-44A16.5 16.5 0 0 1 -44 -34.5z" fill="none" stroke="#46514D" stroke-width="4.4" stroke-dasharray="6 5"/>${[-43,43].map(x=>`<circle cx="${x}" cy="-18" r="11" fill="${G('steel')}"/><circle cx="${x}" cy="-18" r="4" fill="#59645F"/>`).join('')}${[-18,0,18].map(x=>`<circle cx="${x}" cy="-11" r="5" fill="#59645F"/>`).join('')}`;
window.__obKitFirst={plant,buggy,PAL,G,FIG,figure,pose,place,firArt,cylinder,sack,logo,magnet,cloud,peaks,hills,hillP,midBase,midP,mids,tuft,defs:svg.querySelector('defs')};
})();
