/* Technology page, "From open research to concrete anywhere": five places on one road, one for each step, in a 21 s loop.
   Wide screens show all five at once above their steps and each takes its turn; narrow screens pan from one to the next.
   Same drawing kit as home-scene/scene.js: SVG, no library, low sun on the left, figures posed by hands, hips and feet.
   Illustration only: no results are shown, and the packaged concrete is marked as a concept. */
(()=>{
const root=document.getElementById('routeScene');if(!root)return;
root.hidden=false;
const svg=root.querySelector('svg'),view=root.querySelector('.hs-view'),cap=root.querySelector('.hs-cap span'),btn=root.querySelector('.pausebtn'),route=document.getElementById('routeSteps');
const L=1200,TAU=2*Math.PI,GY=398,START=[0,4,8,12,16.4],LOOP=21;
let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const text=(x,y,t,size,fill,o='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${o}>${t}</text>`;
const logo=(x,y,s,c='#BDEB73')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z"/></g>`;

/* ---------- colour: [lit, base, shade] ---------- */
const PAL={lime:['#DDF7A6','#B4E365','#7FA947'],shirt:['#5F7A73','#435A54','#2B3D39'],navy:['#5C7690','#3E566E','#28394B'],
 pants:['#5A665F','#3E4A45','#27302D'],denim:['#6D87A0','#4B647C','#304354'],khaki:['#B7A684','#94835F','#6A5C41'],
 rubber:['#4B5653','#262E2C','#141A18'],boot:['#A77A4C','#7C5633','#4E351F'],coat:['#FFFFFF','#EDF0EC','#BFC9C6'],
 teal:['#6FA3A3','#437778','#2A5051'],rust:['#D9925E','#B56C3B','#7E4826'],hat:['#FFFFFF','#F1EFE6','#B9BDB4'],
 glove:['#E8C98A','#C99F58','#91703A'],nitrile:['#8CC6E0','#5599BC','#356C8A'],
 white:['#FFFFFF','#F0EFE8','#C2C6BD'],steel:['#F2F6F5','#B4BFBD','#6C7976'],paint:['#5F958B','#2F665C','#173E37'],
 wood:['#DDB37C','#B0824C','#735230'],conc:['#C9CEC8','#9DA49F','#6C746F'],
 s1:['#EBB892','#CB8F68','#965F42'],s2:['#A5714E','#7D4F34','#52301F'],s3:['#D9A074','#B0774D','#7C4D2F'],s4:['#7E523A','#5B3827','#3A2218'],s5:['#F3CBAA','#DBA380','#A87153']};
const grad=(id,c,v)=>`<linearGradient id="rt-${id}" ${v||'x1="0" y1=".25" x2="1" y2=".55"'}>${c.map((k,i)=>`<stop offset="${[0,.42,1][i]}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const G=k=>`url(#rt-${k})`;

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
const limbEls=(id,c)=>`<g id="rt-${id}"><path fill="${c[2]}"/><path fill="${c[1]}"/><path fill="${c[0]}" opacity=".6"/><path fill="none" stroke="${c[2]}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/></g>`;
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
 const hc=PAL[o.glove||o.skin],hand=n=>`<g id="rt-${id}${n}"><path d="M-3.6 -4.2Q2 -5.4 6 -3.6Q8.6 -1 7.4 2.6Q4 5.2 -2 4.4Q-5 0 -3.6 -4.2z" fill="${hc[1]}"/><path d="M-3 -4Q2 -5.2 5.6 -3.4Q3 -1.6 -3.6 -1.4z" fill="${hc[0]}"/><path d="M3.4 -1.6L7.6 -1M3.2 .8L7.4 1.4M-1 -3.4Q2.6 -1 2 2.4" stroke="${hc[2]}" stroke-width=".9" stroke-linecap="round" fill="none"/></g>`;
 const bc=PAL[o.boots||'boot'],tall=o.boots==='rubber',boot=n=>`<g id="rt-${id}${n}"><path d="${m(tall?'M-6.4 -24 L6.6 -24 L6 -9 Q14 -8 17 -3 L17 0 L-7 0 Q-8 -12 -6.4 -24z':'M-6 -13 L6 -13 L6.4 -8 Q14 -7.4 16.4 -3 L16.4 0 L-7 0 Q-7.6 -7 -6 -13z')}" fill="${bc[1]}"/><path d="${m(tall?'M-5.6 -23 L-1 -23 L-2 -4 L-6.4 -4z':'M-5.4 -12 L-1 -12 L-1.6 -4 L-6.2 -4z')}" fill="${bc[d>0?0:2]}" opacity=".75"/><path d="${m('M-7 -2.2 L17 -2.2 L17 1.4 L-7 1.4z')}" fill="#121715"/></g>`;
 FIG[id]={d,coat};
 return`<g id="rt-${id}"><path id="rt-${id}sh" d="M-16 -1Q30 -9 92 -1Q104 4 84 6Q20 9 -16 5z" fill="url(#rt-cast)"/>${limbEls(id+'ab',sl)}${hand('hb')}${boot('fb')}${limbEls(id+'lb',pants.map((c,i)=>pants[Math.min(2,i+1)]))}${boot('ff')}${limbEls(id+'lf',pants)}<g id="rt-${id}t">${torso}</g><g id="rt-${id}hd">${head}</g><g id="rt-${id}tool"></g>${limbEls(id+'af',sl)}${hand('hf')}</g>`}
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
const PIECE=300,TILE=(list,p,to)=>{let o='';for(let k=0;k*PIECE<p;k++){const a=list.filter(q=>q[0]>=k*PIECE&&q[0]<(k+1)*PIECE).map(q=>q[1]).join('');for(let x=-p;x+k*PIECE<to;x+=p)o+=`<g class="rt-pc" data-x="${x+k*PIECE}" transform="translate(${x} 0)">${a}</g>`}return o};
function firArt(h,c,trunk='#4A3B2C'){/* ragged boughs, lit on the left */
 let l='M0 '+-h,r='',lit='M0 '+-h;const n=9;for(let i=1;i<=n;i++){const y=-h+h*.93*i/n,w=h*.21*Math.pow(i/n,.85)*rr(.86,1.12);l+=`L${f(-w)} ${f(y+rr(1,4))}L${f(-w*.52)} ${f(y-1.5)}`;lit+=`L${f(-w*.96)} ${f(y+2)}L${f(-w*.42)} ${f(y-1)}`;r=`L${f(w*.5)} ${f(y-1.5)}L${f(w*rr(.88,1.1))} ${f(y+rr(1,4))}`+r}
 return`<path d="M-2.4 -10h4.8V2h-4.8z" fill="${trunk}"/><path d="${l}L0 ${f(-h*.05)}${r}z" fill="${c[1]}"/><path d="${lit}L${f(-h*.03)} ${f(-h*.07)}z" fill="${c[0]}"/>`}
const range=(p,base,amp,n,bot)=>{const k=Array.from({length:n},(_,i)=>base-amp*(.35+.65*rnd())*(i%2?1:.45));let s=`M0 ${f(k[0])}`;for(let i=1;i<=n;i++){const x=p*i/n,y=k[i%n],px=p*(i-1)/n,py=k[i-1];s+=`Q${f(px+(x-px)*.38)} ${f(py+(y-py)*.2)} ${f((x+px)/2)} ${f((y+py)/2+rr(-4,4)*(i<n?1:0))}T${f(x)} ${f(y)}`}return`<path d="${s}V${bot}H0z"/>`};
const peaks=`<path d="M-60 262L20 214L58 226L120 168L150 186L176 172L236 226L286 206L330 224L398 150L430 178L452 168L520 232L580 210L660 262z" fill="url(#rt-far)"/><path d="M120 168L104 183L117 181L124 192L133 180L150 186zM398 150L378 172L392 170L401 184L411 170L430 178zM176 172L166 179L178 184L187 183z" fill="#FBF7EC" opacity=".8"/><path d="M120 168L150 186L176 172L236 226L190 262L150 222zM398 150L430 178L452 168L520 232L470 262L420 206z" fill="#5F8285" opacity=".35"/>`;
const hillP=L*.3,midP=L*.5,treeP=L*.8;
const hills=`<g fill="url(#rt-hill)">${range(hillP,266,44,5,330)}</g>`;
const midBase=`<g fill="url(#rt-mid)">${range(midP,288,20,6,340)}</g>`,mids=[];for(let x=8;x<midP-8;x+=rr(13,26))mids.push([x,`<g transform="translate(${f(x)} ${f(rr(296,303))})">${firArt(rr(20,40),['#88A596','#6B8C80'],'#6B8C80')}</g>`]);
const near=[];for(let x=30;x<treeP-40;x+=rr(90,190)){const n=1+Math.floor(rnd()*3);for(let i=0;i<n;i++){const q=x+i*rr(22,34);near.push([q,`<g transform="translate(${f(q)} ${306+i*2})">${firArt(rr(62,132),['#5F8A6B','#35594A'])}</g>`])}}
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} ${s*.62})"><path d="M-70 14C-74 -2 -52 -12 -38 -8C-30 -26 -4 -30 8 -14C22 -24 46 -16 46 -2C64 -6 78 6 72 14z" fill="url(#rt-cloud)"/></g>`;


/* ---------- 1. open research, x 0 to 240 ---------- */
const wallLab=`<path d="M226 396L300 389L316 404H226z" fill="url(#rt-cast)"/><path d="M14 188H228V400H14z" fill="url(#rt-wall)"/><path d="M14 366H228V400H14z" fill="url(#rt-floor)"/><path d="M14 364H228" stroke="#93A39B" stroke-width="2.6"/><path d="M70 188L104 188L150 366H36z" fill="url(#rt-lamp)"/>
<path d="M2 188L18 162H226L242 188z" fill="url(#rt-roof)"/><path d="M2 188H242V197H2z" fill="#22322E"/><path d="M14 197H228V206H14z" fill="#22322E" opacity=".18"/>${times(6,i=>`<path d="M${40+i*36} 163L${32+i*39} 188" stroke="#22322E" stroke-opacity=".5"/>`)}
<path d="M8 197h10v203H8zM224 197h10v203h-10z" fill="${G('paint')}"/>`;
const sheet=(i,x,art)=>`<path d="M${x+3} 238h38v50h-38z" fill="#2B3B37" opacity=".16"/><path d="M${x} 235h38v50h-38z" fill="url(#rt-paper)"/><path d="M${x} 235h38v9h-38z" fill="#1C5548"/><circle cx="${x+19}" cy="235" r="2.6" fill="#D65A40"/>${art}<g id="rt-ok${i}"><circle cx="${x+34}" cy="282" r="8" fill="${G('lime')}"/><path d="M${x+30} 282l3 3.2l5.4 -6" stroke="#123B32" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const lab=wallLab+`<rect x="26" y="205" width="140" height="23" rx="3.5" fill="#123B32"/>${text(96,221.4,'Open research',15,'#fff','text-anchor="middle"')}`+
 sheet(0,28,`<path id="rt-pg0" d="M33 252h26M33 259h28M33 266h20M33 273h24" stroke="#6C7976" stroke-width="2.4" pathLength="1" stroke-dasharray="1 1"/>`)+
 sheet(1,77,`<path d="M81 278h30" stroke="#6C7976" stroke-width="1.4"/><g id="rt-pg1"><path d="M83 262h5.4v16H83z" fill="#8CC6E0"/><path d="M91 254h5.4v24H91z" fill="#B0824C"/><path d="M99 268h5.4v10H99z" fill="#7FA947"/></g>`)+
 sheet(2,126,`<path d="M131 250v28h29" stroke="#6C7976" stroke-width="1.4" fill="none"/><path id="rt-pg2" d="M133 254Q142 255 146 264T159 273" stroke="#6E9E3C" stroke-width="3" fill="none" pathLength="1" stroke-dasharray="1 1" stroke-linecap="round"/>`)+
 `<path d="M150 396L206 391L214 402L60 403z" fill="url(#rt-cast)"/><path d="M34 346h7v52h-7zM144 346h7v52h-7z" fill="${G('wood')}"/><path d="M41 372H144V378H41z" fill="${PAL.wood[2]}"/><path d="M26 338H158V347H26z" fill="url(#rt-form)"/><path d="M26 338l6 -6H164l-6 6z" fill="#EBC793"/>
<path d="M38 336V318q0 -3 3 -3h4v-10h9v10h4q3 0 3 3v18z" fill="#BFE3E6" opacity=".55"/><path d="M38 336v-11h23v11z" fill="#9BB35C" opacity=".85"/><path d="M44 304h11" stroke="#fff" stroke-width="2"/>
${times(4,i=>`<circle id="rt-bu${i}" r="1.7" fill="#F1FAD9" opacity="0"/>`)}
<path d="M70 336l3 -21h12l3 21z" fill="${G('conc')}"/><ellipse cx="79" cy="315" rx="6" ry="2" fill="#DADED8"/>
<path d="M98 325H142L138 336H102z" fill="${G('steel')}"/><path d="M106 328h15v5h-15z" fill="#0E211D"/><path id="rt-wt" d="M108 330.6h0" stroke="#BDEB73" stroke-width="2"/><path d="M96 322H144V325H96z" fill="#6C7976"/>
<path d="M103 305H137Q136 322 126 322H114Q104 322 103 305z" fill="${G('white')}"/><path d="M103 305H137" stroke="#fff" stroke-width="2.4"/><path id="rt-pile" fill="#A8AFA9"/>`;

/* ---------- 2. field validation, x 240 to 480 ---------- */
const SF=372,SB=308,SD=40,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${f(a)} ${SF}L${f(b)} ${SF}L${f(b+SD)} ${SB}L${f(a+SD)} ${SB}z`;
const onSlab=(a,b)=>{const u=rnd(),x=rr(a,b);return[...along(x,u),1-.45*u]};
const swirl=(a,b,n)=>times(n,()=>{const[x,y,k]=onSlab(a,b),w=rr(18,44)*k;return`<path d="M${f(x-w/2)} ${f(y)}q${f(w/2)} ${f(-8*k)} ${f(w)} 0" fill="none" stroke="${rnd()<.6?'#E4E8E1':'#7E8782'}" stroke-width="${f(1+k*.6)}" stroke-linecap="round" opacity="${f(rr(.25,.5))}"/>`});
const formed=(a,b,stakes)=>`<path d="M${a+SD} ${SB}H${b+SD}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${a+SD} ${SB-2}H${b+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${b} ${SF}L${b+SD} ${SB}L${b+SD} ${SB+11}L${b} ${SF+15}z" fill="${PAL.wood[2]}"/><path d="M${b} ${SF+15}L${b+SD} ${SB+11}L${b+72} ${SB+18}L${b+30} ${SF+20}z" fill="url(#rt-cast)"/>
<path d="M${a-4} ${SF}H${b}V${SF+15}H${a-4}z" fill="url(#rt-form)"/><path d="M${a-4} ${SF}H${b}" stroke="#F0CD9A" stroke-width="2"/>${stakes.map(x=>`<path d="M${x+6} ${SF+24}l22 -1l4 3l-24 2z" fill="#25302C" opacity=".3"/><path d="M${x} ${SF+2}h7v24h-7z" fill="${G('wood')}"/><path d="M${x} ${SF+2}h7" stroke="#F0CD9A" stroke-width="1.6"/>`).join('')}`;
const A0=258,A1=436,site=`<path d="M${A0+SD-4} ${SB}L${A0-4} ${SF+15}V${SF}L${A0+SD-4} ${SB-3}z" fill="${PAL.wood[1]}"/><path d="${quad(A0,A1)}" fill="url(#rt-slab)"/><g clip-path="url(#rt-ca)">${swirl(A0,A1-30,16)}<path d="${quad(A0-40,A1)}" fill="url(#rt-sheen)" opacity=".8"/><path id="rt-track" fill="#EEF3EE" opacity=".25"/></g>${formed(A0,A1,[282,352,422])}`;

/* ---------- 3. packaged concrete, x 480 to 720 ---------- */
const BELT=370,P1=556,P2=622,P3=712,sh=80;
function sackPath(full){const h=sh*(.4+.6*full),b=5*full-6*(1-full),k=11*(1-full),y0=20,y1=y0+h,s=4*full+1;
 return{y1,body:`M-34 ${y0}Q0 ${f(y0-7)} 34 ${y0}Q${f(38+b)} ${f(y0+h*.5)} ${f(35-k)} ${f(y1-3)}Q0 ${f(y1+s)} ${f(-35+k)} ${f(y1-3)}Q${f(-38-b)} ${f(y0+h*.5)} -34 ${y0}z`,
  fold:`M-24 ${y0+1}Q${f(-28-3*full)} ${f(y0+h*.5)} ${f(-22+k*.6)} ${f(y1-4)}M23 ${y0}Q${f(29+3*full)} ${f(y0+h*.5)} ${f(22-k*.6)} ${f(y1-4)}M-12 ${f(y1-13*full-3)}Q0 ${f(y1-6*full-3)} 13 ${f(y1-12*full-3)}`}}
const sack=id=>`<g id="rt-${id}"><path d="M-30 21q-1 -13 7 -13q8 0 9 11M12 19q1 -11 9 -11q8 0 9 13" fill="none" stroke="#CDD0C5" stroke-width="4.4"/><path id="rt-${id}b" fill="${G('white')}"/><path id="rt-${id}f" fill="none" stroke="#A9AEA3" stroke-width="1.5" stroke-linecap="round"/><g id="rt-${id}l"><path d="M-17 34h34v30h-34z" fill="#123B32"/>${logo(-11,38,.22)}</g>
<g id="rt-${id}t"><g transform="translate(-3 58)"><path d="M23 -6l3 14" stroke="#59645F" stroke-width="1.6"/><path d="M14 8h24v26h-24z" fill="#FFFEF8" stroke="#A7B2AB"/><path d="M18 12h5v5h-5zM29 12h5v5h-5zM18 23h5v5h-5zM26 20h3v3h-3zM30 24h4v4h-4zM25 27h3v3h-3z" fill="#182523"/></g></g></g>`;
const pack=`<path d="M508 396Q600 384 716 394Q730 402 700 405H508z" fill="url(#rt-cast)"/>
<path d="M514 246h7v152h-7zM591 246h7v152h-7z" fill="${G('paint')}"/><path d="M521 300L591 254M521 254L591 300" stroke="#173E37" stroke-width="2.6" opacity=".7"/>
<path d="M508 190H604L578 250H534z" fill="${G('steel')}"/><path d="M604 190l8 -7L586 243l-8 7z" fill="#6C7976"/><path d="M508 190l8 -7h96l-8 7z" fill="#2B3532"/><path d="M508 190l8 -7h96l-8 7z" fill="none" stroke="#F4F7F5" stroke-width="2.2"/><path d="M510 246h92v8h-92z" fill="${G('paint')}"/>
<rect x="517" y="201" width="78" height="23" rx="4" fill="#BDEB73"/>${text(556,217.6,'Concept',15,'#123B32','text-anchor="middle"')}
<path d="M544 254h24l-4 28h-16z" fill="${G('steel')}"/><path id="rt-gate" d="M541 280h30v6h-30z" fill="#26302D"/>
<path d="M512 ${BELT}H700V${BELT+9}H512z" fill="${G('steel')}"/>${times(12,i=>`<circle cx="${520+i*15.6}" cy="${BELT+4.6}" r="4.2" fill="#59645F"/><path class="rt-ro" d="M-3 0H3" stroke="#DDE4E2" stroke-width="1.5" data-x="${f(520+i*15.6)}"/>`)}<path d="M534 ${BELT+9}h6v20h-6zM640 ${BELT+9}h6v20h-6z" fill="#3B4643"/>`;
const store=`<path d="M746 396L790 390L800 402H746z" fill="url(#rt-cast)"/><path d="M684 284H748V398H684z" fill="${G('paint')}"/><path d="M684 284l7 -8h64l-7 8z" fill="#8DBDB2"/><path d="M748 284l7 -8v114l-7 8z" fill="#12332D"/><path d="M696 288v106M708 288v106M720 288v106M732 288v106" stroke="#12332D" stroke-opacity=".5" stroke-width="2"/>`;

/* ---------- 4. mobile plant, x 740 to 960 ---------- */
const wheel=(x,r)=>`<circle cx="${x}" cy="${GY-r}" r="${r}" fill="#171D1B"/><circle cx="${x}" cy="${GY-r}" r="${r-2.6}" fill="none" stroke="#3A4441" stroke-width="3"/><circle cx="${x}" cy="${GY-r}" r="${r*.52}" fill="${G('steel')}"/><circle cx="${x}" cy="${GY-r}" r="${r*.17}" fill="#3B4643"/>`;
const plant=`<path d="M764 394Q860 384 960 393Q972 401 940 404H764z" fill="url(#rt-cast)"/><path d="M766 352H902V362H766z" fill="#26302D"/><path d="M746 366h22v-5h-22z" fill="#3B4643"/><path d="M752 366v24h-5v5h15v-5h-5v-24z" fill="#59645F"/>${wheel(806,18)}${wheel(845,18)}<path d="M782 366q3 -10 14 -10h60q12 0 14 10" fill="none" stroke="#1C2321" stroke-width="4.6"/>
<g id="rt-pb"><path d="M780 226H876L858 272H798z" fill="${G('steel')}"/><path d="M876 226l8 -7L866 265l-8 7z" fill="#6C7976"/><path d="M780 226l8 -7h96l-8 7z" fill="#A08F6D"/><path d="M790 224q14 -11 32 -8t44 4l-3 5z" fill="#CDB98F"/><path d="M780 226l8 -7h96l-8 7z" fill="none" stroke="#F4F7F5" stroke-width="2.2"/><path d="M804 230l9 38M828 230v38M853 230l-9 38" stroke="#5E6A66" stroke-opacity=".5" stroke-width="1.6"/>
<path d="M766 272H896V353H766z" fill="${G('white')}"/><path d="M766 272l8 -7h130l-8 7z" fill="#FDFDF9"/><path d="M896 272l8 -7v80l-8 8z" fill="#98A19A"/><path d="M766 332H896V353H766z" fill="#A9AFA6" opacity=".5"/><path d="M766 288H896V293H766z" fill="#2F665C"/><path d="M808 272v81M852 272v81" stroke="#B3B8AE" stroke-width="1.5"/>${times(4,i=>`<path d="M816 ${304+i*5}h28" stroke="#A3A99F" stroke-width="2"/>`)}${logo(777,303,.2,'#2F665C')}
<path d="M862 300h26v30h-26z" fill="#1B2D28"/><path d="M866 304h18v11h-18z" fill="#0E211D"/><path d="M868 312l4 -4l4 2l5 -4" stroke="#BDEB73" stroke-width="1.6" fill="none"/><circle cx="870" cy="323" r="3" fill="#D65A40"/><circle id="rt-lamp2" cx="880" cy="323" r="3.6" fill="#BDEB73"/>
<path d="M892 334L944 276" stroke="#59645F" stroke-width="24" stroke-linecap="round"/><path d="M891 331L943 273" stroke="#AEB9B6" stroke-width="17" stroke-linecap="round"/><path d="M886 326L938 268" stroke="#F2F6F5" stroke-width="5" stroke-linecap="round"/><path d="M930 262h28v17h-28z" fill="#3B4643"/><path d="M936 279h20l-3 15h-14z" fill="#1C2321"/></g>`;
/* wheelbarrow: origin on the ground under the middle of the tray */
const barrowBack=`<path d="M-22 -2Q10 -9 62 -2Q70 3 50 5H-22z" fill="url(#rt-cast)"/>`;
const barrow=`<path d="M-46 -62L-14 -53L24 -14" fill="none" stroke="${PAL.wood[2]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-46 -63.4L-14 -54.4" stroke="${PAL.wood[0]}" stroke-width="1.8" stroke-linecap="round"/><path d="M-12 -50L-17 -2M-17 -2h8M6 -50L-2 -30" stroke="#3B4643" stroke-width="4" stroke-linecap="round" fill="none"/>
<g clip-path="url(#rt-tubc)"><path id="rt-load" fill="#A8AFA9"/></g><path d="M-27 -82H34L20 -50H-13z" fill="${G('lime')}"/><path d="M-27 -82H34" stroke="#EDF9CF" stroke-width="3" stroke-linecap="round"/><path d="M-20 -72H29" stroke="${PAL.lime[2]}" stroke-width="1.4"/>
<circle cx="26" cy="-13" r="13" fill="#171D1B"/><g id="rt-bw"><circle cx="26" cy="-13" r="6.6" fill="${G('steel')}"/><path d="M19.4 -13h13.2M26 -19.6v13.2" stroke="#59645F" stroke-width="2"/></g>`;

/* ---------- 5. open to everyone, x 960 to 1200 ---------- */
const B0=1036,B1=1106;
const house=`<g transform="translate(-6 0)"><path d="M1180 312L1262 307L1270 314H1180z" fill="url(#rt-cast)"/><path d="M1084 236H1192V314H1084z" fill="${G('white')}"/>${times(7,i=>`<path d="M1084 ${246+i*10}H1192" stroke="#C2C6BD" stroke-width="1"/>`)}<path d="M1074 238L1100 194H1178L1204 238z" fill="url(#rt-roof)"/><path d="M1074 238H1204V244H1074z" fill="#22322E"/><path d="M1104 208v-26h13v22z" fill="#B56C3B"/>
<path d="M1096 256h26v28h-26z" fill="#fff"/><path d="M1099 259h20v22h-20z" fill="url(#rt-pane)"/><path d="M1109 259v22M1099 270h20" stroke="#fff" stroke-width="2"/><path d="M1136 254h24v60h-24z" fill="#fff"/><path d="M1139 257h18v57h-18z" fill="${G('paint')}"/><circle cx="1153" cy="288" r="1.8" fill="#EBC793"/><path d="M1130 314h36v5h-36z" fill="#C9CEC8"/></g>`;
const path2=`<path d="M${B0+SD-4} ${SB}L${B0-4} ${SF+15}V${SF}L${B0+SD-4} ${SB-3}z" fill="${PAL.wood[1]}"/><path d="${quad(B0,B1)}" fill="url(#rt-slab2)"/><g clip-path="url(#rt-cb)">${swirl(B0,B1-14,9)}<path d="${quad(B0-40,B1)}" fill="url(#rt-sheen)" opacity=".7"/><g id="rt-heap"><path id="rt-h1" fill="#7C8580"/><path id="rt-h2" fill="#A8AFA9"/><path id="rt-h3" fill="none" stroke="#D3D8D1" stroke-width="2.4" stroke-linecap="round"/></g></g>${formed(B0,B1,[1044,1088])}`;
const tablet=`<path d="M-19 -14H19V14H-19z" fill="#1B2D28"/><path d="M-16.4 -11.4H16.4V11.4H-16.4z" fill="url(#rt-paper)"/>${logo(-13,-8.6,.13,'#2F665C')}<path d="M4 -6h9M4 -1.6h9" stroke="#6C7976" stroke-width="1.8"/><path id="rt-tb" d="M-13 6.4h0" stroke="#7FA947" stroke-width="3"/>`;

/* ---------- ground, foreground, assembly ---------- */
const tuft=(x,y,s,c)=>`<path d="${times(6,i=>`M${f(x+i*2.4*s)} ${y}q${f(rr(-3,1)*s)} ${f(-6*s)} ${f(rr(-5,6)*s)} ${f(-rr(8,17)*s)}q${f(1*s)} ${f(7*s)} ${f(2.6*s)} ${f(12*s)}z`)}" fill="${c}"/>`;
const ground=[];for(let k=0;k<L;k+=PIECE)for(const c of['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'])ground.push([k,`<path d="${times(9,()=>{const y=rr(322,404),q=rr(.8,2.1)*(y-302)/102;return`M${f(k+rr(4,PIECE-4))} ${f(y)}q${f(q)} ${f(-q*1.4)} ${f(q*2.6)} 0q${f(-q)} ${f(q*1.4)} ${f(-q*2.6)} 0z`})}" fill="${c}" opacity=".8"/>`]);
for(let x=14;x<L;x+=rr(26,70))ground.push([x,tuft(x,rr(318,326),.62,rnd()<.5?'#7E9B62':'#5F8056')]);
const frontP=L*1.3,front=[];for(let x=0;x<frontP;x+=rr(44,140))front.push([x,tuft(x,423,rr(.9,1.6),['#2C4A35','#3A5D3F','#223B2C'][Math.floor(rnd()*3)])]);
const H={hat:1,glove:'glove'},TO=1400;
svg.innerHTML=`<defs>${Object.entries(PAL).map(([k,c])=>grad(k,c)).join('')}
<linearGradient id="rt-sky" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="#7FAAB2"/><stop offset=".34" stop-color="#B4CDC8"/><stop offset=".62" stop-color="#F3E4C3"/><stop offset="1" stop-color="#F6DDB0"/></linearGradient>
<radialGradient id="rt-sun"><stop offset="0" stop-color="#FFF9E2"/><stop offset=".1" stop-color="#FFF3CC" stop-opacity=".95"/><stop offset=".3" stop-color="#FFE9B0" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>
<linearGradient id="rt-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#FFF1D6" stop-opacity=".25"/></linearGradient>
<linearGradient id="rt-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#83A2A6"/><stop offset="1" stop-color="#DCD9C2"/></linearGradient>
<linearGradient id="rt-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86A79F"/><stop offset="1" stop-color="#C9D0B4"/></linearGradient>
<linearGradient id="rt-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7E9F8D"/><stop offset="1" stop-color="#A9B892"/></linearGradient>
<linearGradient id="rt-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E7C4" stop-opacity="0"/><stop offset="1" stop-color="#F6E7C4" stop-opacity=".62"/></linearGradient>
<linearGradient id="rt-gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9A67F"/><stop offset=".14" stop-color="#B9AE90"/><stop offset="1" stop-color="#857B66"/></linearGradient>
<linearGradient id="rt-cast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1C2A2A" stop-opacity=".5"/><stop offset="1" stop-color="#1C2A2A" stop-opacity="0"/></linearGradient>
<linearGradient id="rt-sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="190" y2="52" spreadMethod="reflect"><stop offset=".3" stop-color="#FFF6DD" stop-opacity="0"/><stop offset=".78" stop-color="#FFF6DD" stop-opacity=".42"/><stop offset="1" stop-color="#FFFDF4" stop-opacity=".62"/></linearGradient>
<linearGradient id="rt-form" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFA269"/><stop offset="1" stop-color="#8F6638"/></linearGradient>
<linearGradient id="rt-wall" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#F8F5E8"/><stop offset="1" stop-color="#D5DED6"/></linearGradient>
<linearGradient id="rt-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4C0B8"/><stop offset="1" stop-color="#95A39B"/></linearGradient>
<linearGradient id="rt-lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBE6" stop-opacity=".7"/><stop offset="1" stop-color="#FFFBE6" stop-opacity="0"/></linearGradient>
<linearGradient id="rt-pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CC2C6"/><stop offset="1" stop-color="#F4E6C6"/></linearGradient>
<linearGradient id="rt-roof" x1="0" y1="0" x2="1" y2=".2"><stop offset="0" stop-color="#6D8A82"/><stop offset="1" stop-color="#34504A"/></linearGradient>
<linearGradient id="rt-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFEF8"/><stop offset="1" stop-color="#ECEBDF"/></linearGradient>
<linearGradient id="rt-slab" gradientUnits="userSpaceOnUse" x1="${A0}" y1="${SB}" x2="${A1}" y2="${SF}"><stop offset="0" stop-color="#C4CAC4"/><stop offset=".5" stop-color="#A7AFAA"/><stop offset="1" stop-color="#8D9691"/></linearGradient>
<linearGradient id="rt-slab2" gradientUnits="userSpaceOnUse" x1="${B0}" y1="${SB}" x2="${B1}" y2="${SF}"><stop offset="0" stop-color="#C4CAC4"/><stop offset="1" stop-color="#98A19C"/></linearGradient>
<radialGradient id="rt-vig" cx=".45" cy=".45" r=".78"><stop offset=".62" stop-color="#0E2620" stop-opacity="0"/><stop offset="1" stop-color="#0E2620" stop-opacity=".3"/></radialGradient>
<clipPath id="rt-ca"><path d="${quad(A0,A1)}"/></clipPath><clipPath id="rt-cb"><path d="${quad(B0,B1)}"/></clipPath><clipPath id="rt-tubc"><path d="M-27 -100H34V-82L20 -50H-13L-27 -82z"/></clipPath><clipPath id="rt-beltc"><path d="M480 100H700V420H480z"/></clipPath></defs>
<rect y="80" width="1300" height="360" fill="url(#rt-sky)"/><circle cx="86" cy="176" r="190" fill="url(#rt-sun)"/><g id="rt-sk">${times(4,i=>cloud(120+i*700,168,.8)+cloud(400+i*700,150,1.05)+cloud(610+i*700,186,.6))}</g>${peaks}<g transform="translate(610 26) scale(.9)">${peaks}</g>
<g id="rt-L1">${times(7,i=>`<g transform="translate(${(i-1)*hillP} 0)">${hills}</g>`)}</g><g id="rt-L2">${times(5,i=>`<g transform="translate(${(i-1)*midP} 0)">${midBase}</g>`)}${TILE(mids,midP,midP+TO)}</g><rect width="1300" y="244" height="74" fill="url(#rt-mist)"/><g id="rt-L3">${TILE(near,treeP,treeP+TO)}</g>
<g id="rt-L4"><path d="M-600 304H3000V450H-600z" fill="url(#rt-gnd)"/><path d="M-600 389H3000V413H-600z" fill="#9C9078" opacity=".55"/><path d="M-600 397H3000M-600 408H3000" stroke="#7D735F" stroke-width="3.4" opacity=".45"/>${TILE(ground,L,L+TO)}
<g id="rt-p4">${house}${path2}${figure('ms',-1,{...H,skin:'s2',boots:'rubber',belt:1,beard:1,hair:'#17110E'})}<path id="rt-tr" fill="${G('steel')}"/><path id="rt-trh" fill="#4A3524"/>${figure('rd',-1,{skin:'s5',top:'teal',sleeve:'teal',pants:'denim',hair:'#7A4A2A',cut:'long'})}<g id="rt-tab">${tablet}</g><g id="rt-rdh"></g></g>
<g id="rt-p0">${lab}${figure('sc',-1,{skin:'s4',top:'coat',coat:1,sleeve:'coat',pants:'navy',glove:'nitrile',glasses:1,hair:'#15100E'})}</g>
<g id="rt-p1">${site}<path id="rt-bl" fill="${G('steel')}"/><path id="rt-blh" fill="#3B4643"/>${figure('fl',1,{...H,skin:'s1',boots:'rubber',pants:'denim',beard:1,hair:'#6B4526'})}${figure('ob',-1,{hat:1,skin:'s3',pants:'khaki',glasses:1,hair:'#2A1C14'})}<g id="rt-clip"><path d="M-12 -15H12V15H-12z" fill="${PAL.wood[1]}"/><path d="M-10 -12H10V13H-10z" fill="#FFFEF8"/><path d="M-5 -17h10v5h-10z" fill="#6C7976"/><path id="rt-cl" d="M-6 -6H6M-6 -1H6M-6 4H6M-6 9H3" stroke="#5E8F33" stroke-width="2" pathLength="1" stroke-dasharray="1 1"/></g><g id="rt-obh"></g></g>
<g id="rt-p2"><g clip-path="url(#rt-beltc)"><g id="rt-belt">${pack}${sack('k1')}${sack('k2')}<path id="rt-dust" fill="#EFEDE2"/></g></g>${store}${figure('pk',-1,{...H,skin:'s5',glasses:1,hair:'#A56A35',cut:'short'})}<path id="rt-beam" fill="#BDEB73"/><g id="rt-scan"><path d="M-9 -5h13v8h-13zM-2 2h6l2 9h-6z" fill="#26302D"/></g><g id="rt-pkh"></g><g id="rt-ok3"><circle r="13" fill="${G('lime')}"/><path d="M-6 0l4.4 4.6l8 -9" stroke="#123B32" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>
<g id="rt-p3">${plant}</g><g id="rt-bar"><path id="rt-st" fill="#8F9792"/><g id="rt-bk">${barrowBack}</g>${figure('wb',1,{...H,skin:'s3',belt:1,hair:'#2A1C14'})}<g id="rt-tub">${barrow}</g><g id="rt-wbh"></g><path id="rt-tip" fill="#8F9792"/></g></g>
<g id="rt-L5">${TILE(front,frontP,frontP+TO)}</g><rect id="rt-shade" y="80" width="1300" height="360" fill="url(#rt-vig)"/>`;

/* ---------- motion ---------- */
const $=id=>svg.querySelector('#rt-'+id),el={};
for(const e of svg.querySelectorAll('[id^=rt-]'))el[e.id.slice(3)]=e;
for(const id in FIG)FIG[id].el={root:$(id),t:$(id+'t'),hd:$(id+'hd'),ab:$(id+'ab'),af:$(id+'af'),lb:$(id+'lb'),lf:$(id+'lf'),hbe:$(id+'hb'),hfe:$(id+'hf'),fbe:$(id+'fb'),ffe:$(id+'ff'),sh:$(id+'sh'),tool:$(id+'tool')};
/* near hands pass in front of what they hold */
for(const[h,g]of[['rd','rdh'],['ob','obh'],['pk','pkh'],['wb','wbh']])el[g].append(FIG[h].el.af,FIG[h].el.hfe);
FIG.fl.el.tool.innerHTML=`<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/>`;
FIG.sc.el.tool.innerHTML=`<path d="M4 0L-16 6" stroke="#59645F" stroke-width="3" stroke-linecap="round"/><path d="M-14 1l-13 4q-1 8 8 8q8 -3 7 -10z" fill="${G('steel')}"/>`;
FIG.sc.el.root.insertBefore(FIG.sc.el.tool,FIG.sc.el.af);
const LAYERS=[['L2',.5],['L3',.8],['L4',1],['L5',1.3]].map(([k,v])=>[v,[...el[k].children].filter(e=>e.classList.contains('rt-pc')).map(e=>[+e.dataset.x,e])]);
const rollers=[...svg.querySelectorAll('.rt-ro')];
const smooth=x=>x*x*(3-2*x),soft=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,E={lin:x=>x,std:smooth,cam:soft,out:x=>1-Math.pow(1-x,3),in:x=>x*x};
function K(k,t){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*E[b[2]||'std']((t-a[0])/(b[0]-a[0]))}return k[k.length-1][1]}
const CAPS=['Methods, mix designs, carbon accounting and results are published','Cement masons and contractors place it on real jobs','Packaged dry concrete, traced to its batch. Concept only, not for sale','A mobile plant makes fresh concrete on site','Open knowledge for the industry, and products for those who build'];
const CAM=[[0,122],[3.5,122],[4.5,362,'cam'],[7.5,362],[8.5,606,'cam'],[11.5,606],[12.5,866,'cam'],[14.9,866],[16.6,1084,'cam'],[20.1,1084],[LOOP,L+122,'cam']];
const PUSH=62,BX=[[0,946],[14.9,946],[16.4,946+PUSH],[18.4,946+PUSH],[20.2,946]];
let V=1200,TOP=112,HV=300,wide=true,lastCap=-2;
function size(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;wide=w/h>3.4;HV=wide?1216*h/w:w/h<1.7?276:290;TOP=418-HV;V=HV*w/h;svg.setAttribute('viewBox',`0 ${f(TOP)} ${f(V)} ${f(HV)}`)}
const shown=(e,on)=>{const v=on?'':'none';if(e.style.display!==v)e.style.display=v;return on};
/* feet that stay planted while the body travels: s is the length of one step */
const foot=(x,s,o)=>{const u=x/(2*s)+o,k=Math.floor(u),q=u-k,p=q<.5?0:smooth((q-.5)*2);return[2*s*(k+p-o)+s/2,q<.5?0:-8*Math.sin(Math.PI*(q-.5)*2)]};
const pop=(e,x,y,s)=>e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`);
const bump=p=>p<=0?0:p>=1?1:E.out(p)+.3*Math.sin(Math.PI*p)*(1-p);
const dash=(e,p)=>e.setAttribute('stroke-dashoffset',(1-p).toFixed(3));
/* t is the place in the loop; still shows every step finished */
function render(t,now,still){
 const cx=wide?608:K(CAM,t),left=cx-V/2,wave=(p,o=0)=>Math.sin(TAU*now/p+o);
 place(el.sk,-((now*2.2)%700),0);place(el.L1,-left*.3,0);place(el.L2,-left*.5,0);place(el.L3,-left*.8,0);place(el.L4,-left,0);place(el.L5,-left*1.3,0);
 for(const[v,ps]of LAYERS)for(const[x,e]of ps)shown(e,x+PIECE+60>left*v-20&&x-60<left*v+V+20);
 /* each place is drawn once, at whichever end of the loop is nearer the view */
 const at=(e,m,r)=>{const ox=L*Math.round((cx-m)/L);place(e,ox,0);return shown(e,Math.abs(m+ox-cx)<V/2+r)};
 const step=still?-1:START.reduce((a,s,i)=>t>=s?i:a,0),w=i=>still?-1:t-START[i];

 if(at(el.p0,120,190)){const q=w(0);
  const d=(i,a)=>q<0||q>3.9?1:q<.35?1-smooth(q/.35):smooth(clamp((q-a)/.75)),p=[d(0,.5),d(1,1.4),d(2,2.3)];
  dash(el.pg0,p[0]);el.pg1.setAttribute('transform',`translate(0 278) scale(1 ${Math.max(.01,p[1]).toFixed(3)}) translate(0 -278)`);dash(el.pg2,p[2]);
  [47,96,145].forEach((x,i)=>{const s=q<0||q>3.9?1:q<.35?1-smooth(q/.35):bump((q-[1.25,2.15,3.05][i])/.4);el['ok'+i].setAttribute('transform',`translate(${x+15} 282) scale(${s.toFixed(3)}) translate(${-x-15} -282)`)});
  /* scoop: from beside the bowl, over it, tip, and back */
  const m=q<0?0:K([[0,0],[.5,0],[1.1,1],[1.9,1],[2.6,0]],q),tp=q<0?0:K([[0,0],[1.1,0],[1.4,-38],[1.8,-38],[2.3,0]],q),fill=q<0?1:q<.35?1-smooth(q/.35):K([[1.2,0],[1.8,1]],q);
  const hx=mix(158,146,m),hy=mix(308,292,m)+.7*wave(3.4);
  place(FIG.sc.el.tool,hx,hy,tp);el.pile.setAttribute('d',`M105 307Q113 ${f(306-8*fill)} 120 ${f(305-9*fill)}T135 307z`);el.wt.setAttribute('d',`M108 330.6h${f(11*fill)}`);
  pose('sc',{hip:[188-5*m,318],lean:-3-5*m,head:-1-3*m,hf:[hx,hy],hb:[mix(172,160,m),mix(326,322,m)],ff:[176,GY],fb:[201,GY-2]});
  for(let i=0;i<4;i++){const l=2.2,u=((now+i*l/4)%l)/l;el['bu'+i].setAttribute('opacity',still?0:f(Math.sin(Math.PI*u)*10)/10);el['bu'+i].setAttribute('cx',f(43+i*4.4+1.4*Math.sin(u*9+i)));el['bu'+i].setAttribute('cy',f(335-9*u))}}

 if(at(el.p1,360,190)){const q=w(1),on=q>0&&q<4,b=on?-Math.cos(TAU*q/2):-1;
  /* bull float: pushed out and drawn back twice, body weight following */
  const bx=390+30*b,u=.46,b1=along(bx,u-.32),b2=along(bx,u+.32),c=along(bx+4,u);
  el.bl.setAttribute('d',`M${f(b1[0]-7)} ${f(b1[1])}L${f(b2[0]-5)} ${f(b2[1])}L${f(b2[0]+6)} ${f(b2[1]-2)}L${f(b1[0]+8)} ${f(b1[1]-3)}z`);el.blh.setAttribute('d',`M${f(c[0]-7)} ${f(c[1]-1)}l12 -2l-2 -8l-8 1z`);
  el.track.setAttribute('d',`M${f(b1[0]-70)} ${f(b1[1])}L${f(b2[0]-70)} ${f(b2[1])}L${f(b2[0]-4)} ${f(b2[1])}L${f(b1[0]-4)} ${f(b1[1])}z`);
  const h=[300+11*b,296-1.5*b],P=[c[0]-2,c[1]-6],dx=h[0]-P[0],dy=h[1]-P[1],n=Math.hypot(dx,dy),pt=k=>[P[0]+dx/n*k,P[1]+dy/n*k],e=pt(n+40);
  for(const k of FIG.fl.el.tool.children)k.setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(e[0])} ${f(e[1])}`);
  pose('fl',{hip:[270+7*b,319+1.4*b*b],lean:9+6*b,head:4,hf:pt(n-8),hb:pt(n+20),ff:[292,GY],fb:[250,GY-2]});
  /* the contractor writes down what the crew sees */
  const wr=q<0||q>3.8?1:q<.3?1-smooth(q/.3):clamp((q-.4)/3),wg=on&&q>.4&&q<3.4?1:0;dash(el.cl,wr);
  const px=447,py=302+.6*wave(3.1);place(el.clip,px,py,-8);
  pose('ob',{hip:[473,318],lean:-1,head:wg?6+2*wave(1.7):1+2*wave(5),hb:[px+7,py+10],hf:[px+5+3*wg*wave(.34),py-2+6*wr*wg+1.2*wg*wave(.27)],ff:[461,GY],fb:[485,GY-2]})}

 if(at(el.p2,610,200)){const q=w(2),z=.78,on=q>=0&&q<4;
  /* fill, move along the rollers, tag scan; the finished sack leaves as the next arrives */
  const fill=on?K([[0,0],[.2,0],[1.5,1,'lin']],q):0,mv=on?K([[0,0],[1.6,0],[2.5,1]],q):0;
  const put=(k,x,full,tag)=>{const p=sackPath(full),g=el[k];g.setAttribute('transform',`translate(${f(x)} ${f(BELT-(20+sh)*z-1)}) scale(${z})`);const dy=sh*.6*(1-full);el[k+'b'].setAttribute('d',p.body);el[k+'f'].setAttribute('d',p.fold);el[k+'l'].setAttribute('transform',`translate(0 20) scale(1 ${f(.5+.5*full)}) translate(0 -20)`);shown(el[k+'t'],tag);return dy};
  const dn=on&&q>2.5?smooth(clamp((q-2.6)/.4)):1;
  if(mv<1){put('k1',mix(P1,P2,mv),fill,false);put('k2',mix(P2,P3+22,mv),1,true);shown(el.k1,true)}
  else{put('k1',P1,0,false);put('k2',P2,1,q>=2.75);shown(el.k1,dn>0);el.k1.setAttribute('opacity',f(dn*10)/10)}
  if(mv<1)el.k1.setAttribute('opacity',1);
  const fl=on?clamp((q-.15)*6)*clamp((1.6-q)*6):0,wb=wave(.21);el.dust.setAttribute('opacity',f(fl*10)/10);el.dust.setAttribute('d',`M551 284H561L${f(562+wb)} 312H${f(550+wb)}z`);
  el.gate.setAttribute('transform',`translate(${f(5*fl)} 0)`);
  for(const r of rollers)r.setAttribute('transform',`translate(${r.dataset.x} ${BELT+4.6}) rotate(${f(mv*66/4.2*180/Math.PI)})`);
  const sw=on?clamp((q-2.8)/.2)*clamp((3.5-q)/.2):0,rs=on?K([[0,0],[2.3,0],[2.8,1],[3.6,1],[3.95,0]],q):0,gx=mix(660,656,rs),gy=mix(332,341,rs)+.6*wave(3.3),ty=343;
  place(el.scan,gx,gy,0);el.beam.setAttribute('opacity',f(sw*7)/10);el.beam.setAttribute('d',`M${f(gx-9)} ${f(gy-1)}L${P2+20} ${f(ty-9+4*wave(.5))}V${f(ty+9+4*wave(.5))}z`);
  const ok=on?(q<1.6?1:q<1.9?1-smooth((q-1.6)/.3):bump((q-3.2)/.4)):1;pop(el.ok3,P2,276,ok);
  pose('pk',{hip:[682-3*rs,318],lean:-2-4*rs,head:2+3*rs,hf:[gx+2,gy+6],hb:[mix(664,658,rs),mix(340,350,rs)],ff:[670,GY],fb:[696,GY-2]})}

 const q=w(3),bx=still?946:K(BX,t),run=t>=START[3]&&!still;
 if(at(el.p3,850,170)){const mx=run?clamp((q-.1)*4)*clamp((2.7-q)*4):0;place(el.pb,0,.8*mx*wave(.11));el.lamp2.setAttribute('opacity',mx?f(.55+.45*wave(.5)):.6)}
 if(at(el.bar,(wide?0:bx-946)+930,170)){
  const fill=run?K([[12,0],[12.5,0],[14.3,1,'lin'],[16.9,1],[17.5,0]],t):0,tip=run?K([[12,0],[16.6,0],[17.2,42],[17.7,42],[18.4,0]],t):0,mvg=run&&bx>946.5&&bx<946+PUSH-.5;
  const lift=run?K([[14.5,0],[14.9,1],[20.2,1],[20.6,0]],t):0,ax=bx+26,ay=GY-13,ang=4*lift+tip;
  el.tub.setAttribute('transform',`rotate(${f(ang)} ${f(ax)} ${ay}) translate(${f(bx)} ${GY})`);place(el.bk,bx,GY);el.bw.setAttribute('transform',`rotate(${f((bx-946)/13*180/Math.PI-ang)} 26 -13)`);
  const lv=-52-36*fill;el.load.setAttribute('d',`M-40 -40V${f(lv)}Q-10 ${f(lv-7*fill)} 4 ${f(lv-5*fill)}T44 ${f(lv)}V-40z`);
  const st=run?clamp((q-.45)*5)*clamp((2.4-q)*5):0,wb=1.6*wave(.21);if(shown(el.st,st>0)){el.st.setAttribute('opacity',f(st*10)/10);el.st.setAttribute('d',`M940 293H952L${f(953+wb)} 322H${f(939+wb)}z`)}
  const pr=run?clamp((t-16.95)*6)*clamp((17.75-t)*5):0;if(shown(el.tip,pr>0)){const o=rot([8,-69],[ax,ay],ang);el.tip.setAttribute('opacity',f(pr*10)/10);el.tip.setAttribute('d',`M${f(o[0]-9)} ${f(o[1]-8)}Q${f(o[0]+7)} ${f(o[1]-2)} ${f(o[0]+8+wb)} 358H${f(o[0]-12+wb)}Q${f(o[0]-6)} ${f(o[1]+10)} ${f(o[0]-12)} ${f(o[1]+4)}z`)}
  const hd=rot([-70,-49],[ax,ay],ang),tq=tip/42,s=PUSH/2,x=bx-946+PUSH*tq,hx=hd[0]-22-4*tq,a=foot(x,s,0),b=foot(x,s,.5),B=946-70;
  pose('wb',{hip:[hx,318+(mvg?1.6*Math.abs(Math.sin(Math.PI*x/s)):0)],lean:4+5*lift+3*tq,head:2-4*tq,hf:hd,hb:[hd[0]+5,hd[1]-3],ff:[B+2+a[0],GY+a[1]],fb:[B-2+b[0],GY-2+b[1]]})}

 if(at(el.p4,1090,200)){const v=still?0:t;
  /* the new load slumps, then the mason works it flat */
  const g=K([[17,0],[17.7,1,'out'],[18.3,.8],[20.2,0]],v),sp=K([[17,.4],[17.9,.75],[20.2,1.2]],v),hc=along(1054,.42);
  if(shown(el.heap,g>.01)){const bump2=(k,o,h)=>`M${f(hc[0]-46*sp*k)} ${f(hc[1]+9)}Q${f(hc[0]-30*sp*k)} ${f(hc[1]-h*g*k)} ${f(hc[0]+o)} ${f(hc[1]-h*g*k)}T${f(hc[0]+50*sp*k)} ${f(hc[1]+9)}Q${f(hc[0])} ${f(hc[1]+9+9*k)} ${f(hc[0]-46*sp*k)} ${f(hc[1]+9)}z`;el.heap.setAttribute('opacity',f(clamp(g*4)*10)/10);el.h1.setAttribute('d',bump2(1,2,26));el.h2.setAttribute('d',bump2(.84,-3,28));el.h3.setAttribute('d',`M${f(hc[0]-26*sp)} ${f(hc[1]-10*g)}q14 ${f(-9*g)} 30 ${f(-7*g)}M${f(hc[0]-6)} ${f(hc[1]-3*g)}q12 -4 24 0`)}
  const wk=K([[17.7,0],[18.4,1],[20.1,1],[20.7,0]],v),ph=wk*Math.sin(TAU*(v-18.4)/.85),c0=along(1066+10*ph,.3),c=[mix(1112,c0[0],wk),mix(338,c0[1],wk)];
  el.tr.setAttribute('d',`M${f(c[0]-15)} ${f(c[1]+2)}L${f(c[0]+13)} ${f(c[1]+2)}L${f(c[0]+17)} ${f(c[1]-3)}L${f(c[0]-10)} ${f(c[1]-3)}z`);el.trh.setAttribute('d',`M${f(c[0]-6)} ${f(c[1]-3)}v-6h15v6h-3v-3h-9v3z`);
  pose('ms',{hip:[mix(1134,1118,wk)+3*ph,mix(318,333,wk)],lean:mix(-4,-56,wk),head:mix(3,20,wk),hf:[c[0]+2,c[1]-8],hb:[mix(1124,c[0]+13,wk),mix(332,c[1]-10,wk)],ff:[1116,GY],fb:[1144,GY-2]});
  /* the guide on the tablet is read as the work goes on */
  const rq=w(4),pr=rq<0||rq>4.4?1:rq<.3?1-smooth(rq/.3):smooth(clamp((rq-.6)/3)),tx=1163,ty=296+.7*wave(3.6);el.tb.setAttribute('d',`M-13 6.4h${f(26*pr)}`);place(el.tab,tx,ty,-6);
  const look=K([[17.6,0],[18,1],[19.2,1],[19.7,0]],v);
  pose('rd',{hip:[1194,318],lean:-1,head:4-9*look+wave(4.4),hf:[tx+17,ty+9],hb:[tx+13,ty+12],ff:[1182,GY],fb:[1206,GY-2]})}

 /* light and dust on top (scene-fx/fx.js), if it has loaded */
 window.__obFx?.route?.({t,now,left,top:TOP,hv:HV,sun:[86,176,wide?.45:cx<240||cx>L+20?.3:1],o:m=>L*Math.round((cx-m)/L),still});

 if(route){const n=START.length-1,i=Math.max(0,step),p=still?0:clamp((t-START[i])/((START[i+1]||LOOP)-START[i]));route.style.setProperty('--p',still?0:step<n?((i+p)/5).toFixed(4):(.8+.2*Math.min(1,p*1.3)).toFixed(4));route.style.setProperty('--o',still?0:t>LOOP-.6?((LOOP-t)/.6).toFixed(2):1)}
 if(step!==lastCap){lastCap=step;cap.textContent=still?'From published research to finished work, one step after another':CAPS[step];if(route)[...route.querySelectorAll('.stop')].forEach((e,i)=>e.classList.toggle('on',i===step))}}

/* ---------- play, pause, reduced motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let clock=0,last=0,raf=0,seen=false,held=false;
const frame=()=>render(clock%LOOP,reduce.matches?0:clock,reduce.matches);
function tick(n){clock+=Math.min(.1,(n-last)/1000);last=n;frame();raf=requestAnimationFrame(tick)}
function run(){cancelAnimationFrame(raf);raf=0;const on=seen&&!held&&!document.hidden&&!reduce.matches;if(on){last=performance.now();raf=requestAnimationFrame(tick)}else frame();
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});
reduce.addEventListener('change',run);document.addEventListener('visibilitychange',run);
new ResizeObserver(()=>{size();frame()}).observe(view);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.15}).observe(view);
size();run();
window.__obRoute={seek(t){held=true;clock=t;run()},get t(){return clock}};
})();
