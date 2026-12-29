/* How Field Record works (/field-record-guide/): ten jobsite scenes in one long landscape.
   The page mounts it twice: a slow tour across all ten, and a close-up that follows the step being read.
   Figures, colours, trees, the lab and the pickup match site-scene/scene.js and home-scene/scene.js
   and are copied here so that each page can change on its own. Everything shown is an illustration with sample data. */
window.OBGuideScene=(()=>{
const STEP=760,N=10,L=STEP*N,D=12,TAU=2*Math.PI,GY=398;
let seed=47;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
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
const grad=(id,c,v)=>`<linearGradient id="fg-${id}" ${v||'x1="0" y1=".25" x2="1" y2=".55"'}>${c.map((k,i)=>`<stop offset="${[0,.42,1][i]}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const G=k=>`url(#fg-${k})`;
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
const limbEls=(id,c)=>`<g id="fg-${id}"><path fill="${c[2]}"/><path fill="${c[1]}"/><path fill="${c[0]}" opacity=".6"/><path fill="none" stroke="${c[2]}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/></g>`;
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
 const hc=PAL[o.glove||o.skin],hand=n=>`<g id="fg-${id}${n}"><path d="M-3.6 -4.2Q2 -5.4 6 -3.6Q8.6 -1 7.4 2.6Q4 5.2 -2 4.4Q-5 0 -3.6 -4.2z" fill="${hc[1]}"/><path d="M-3 -4Q2 -5.2 5.6 -3.4Q3 -1.6 -3.6 -1.4z" fill="${hc[0]}"/><path d="M3.4 -1.6L7.6 -1M3.2 .8L7.4 1.4M-1 -3.4Q2.6 -1 2 2.4" stroke="${hc[2]}" stroke-width=".9" stroke-linecap="round" fill="none"/></g>`;
 const bc=PAL[o.boots||'boot'],tall=o.boots==='rubber',boot=n=>`<g id="fg-${id}${n}"><path d="${m(tall?'M-6.4 -24 L6.6 -24 L6 -9 Q14 -8 17 -3 L17 0 L-7 0 Q-8 -12 -6.4 -24z':'M-6 -13 L6 -13 L6.4 -8 Q14 -7.4 16.4 -3 L16.4 0 L-7 0 Q-7.6 -7 -6 -13z')}" fill="${bc[1]}"/><path d="${m(tall?'M-5.6 -23 L-1 -23 L-2 -4 L-6.4 -4z':'M-5.4 -12 L-1 -12 L-1.6 -4 L-6.2 -4z')}" fill="${bc[d>0?0:2]}" opacity=".75"/><path d="${m('M-7 -2.2 L17 -2.2 L17 1.4 L-7 1.4z')}" fill="#121715"/></g>`;
 FIG[id]={d};
 return`<g id="fg-${id}"><path id="fg-${id}sh" d="M-16 -1Q30 -9 92 -1Q104 4 84 6Q20 9 -16 5z" fill="url(#fg-cast)"/>${limbEls(id+'ab',sl)}${hand('hb')}${boot('fb')}${limbEls(id+'lb',pants.map((c,i)=>pants[Math.min(2,i+1)]))}${boot('ff')}${limbEls(id+'lf',pants)}<g id="fg-${id}t">${torso}</g><g id="fg-${id}hd">${head}</g><g id="fg-${id}tool"></g>${limbEls(id+'af',sl)}${hand('hf')}</g>`}
const place=(e,x,y,r)=>e.setAttribute('transform',`translate(${f(x)} ${f(y)})${r?` rotate(${f(r)})`:''}`);

/* ---------- landscape: every layer repeats a whole number of times in one trip along the site ---------- */
const PIECE=300,WIDE=2400;
const TILE=(list,p)=>{let o='';for(let k=0;k*PIECE<p;k++){const a=list.filter(q=>q[0]>=k*PIECE&&q[0]<(k+1)*PIECE).map(q=>q[1]).join('');for(let x=-p;x+k*PIECE<p+WIDE;x+=p)if(x+k*PIECE>=-PIECE*2)o+=`<g class="fg-pc" data-x="${x+k*PIECE}" transform="translate(${x} 0)">${a}</g>`}return o};
const BASE=(s,p)=>times(Math.ceil(WIDE/p)+2,i=>`<g transform="translate(${i*p} 0)">${s}</g>`);
function firArt(h,c,trunk='#4A3B2C'){/* ragged boughs, lit on the left */
 let l='M0 '+-h,r='',lit='M0 '+-h;const n=9;for(let i=1;i<=n;i++){const y=-h+h*.93*i/n,w=h*.21*Math.pow(i/n,.85)*rr(.86,1.12);l+=`L${f(-w)} ${f(y+rr(1,4))}L${f(-w*.52)} ${f(y-1.5)}`;lit+=`L${f(-w*.96)} ${f(y+2)}L${f(-w*.42)} ${f(y-1)}`;r=`L${f(w*.5)} ${f(y-1.5)}L${f(w*rr(.88,1.1))} ${f(y+rr(1,4))}`+r}
 return`<path d="M-2.4 -10h4.8V2h-4.8z" fill="${trunk}"/><path d="${l}L0 ${f(-h*.05)}${r}z" fill="${c[1]}"/><path d="${lit}L${f(-h*.03)} ${f(-h*.07)}z" fill="${c[0]}"/>`}
const range=(p,base,amp,n,bot)=>{const k=Array.from({length:n},(_,i)=>base-amp*(.35+.65*rnd())*(i%2?1:.45));let s=`M0 ${f(k[0])}`;for(let i=1;i<=n;i++){const x=p*i/n,y=k[i%n],px=p*(i-1)/n,py=k[i-1];s+=`Q${f(px+(x-px)*.38)} ${f(py+(y-py)*.2)} ${f((x+px)/2)} ${f((y+py)/2+rr(-4,4)*(i<n?1:0))}T${f(x)} ${f(y)}`}return`<path d="${s}V${bot}H0z"/>`};
const peaks=`<path d="M-60 262L20 214L58 226L120 168L150 186L176 172L236 226L286 206L330 224L398 150L430 178L452 168L520 232L580 210L660 262z" fill="url(#fg-far)"/><path d="M120 168L104 183L117 181L124 192L133 180L150 186zM398 150L378 172L392 170L401 184L411 170L430 178zM176 172L166 179L178 184L187 183z" fill="#FBF7EC" opacity=".8"/><path d="M120 168L150 186L176 172L236 226L190 262L150 222zM398 150L430 178L452 168L520 232L470 262L420 206z" fill="#5F8285" opacity=".35"/>`;
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} ${s*.62})"><path d="M-70 14C-74 -2 -52 -12 -38 -8C-30 -26 -4 -30 8 -14C22 -24 46 -16 46 -2C64 -6 78 6 72 14z" fill="url(#fg-cloud)"/></g>`;

const tuft=(x,y,s,c)=>`<path d="${times(6,i=>`M${f(x+i*2.4*s)} ${y}q${f(rr(-3,1)*s)} ${f(-6*s)} ${f(rr(-5,6)*s)} ${f(-rr(8,17)*s)}q${f(1*s)} ${f(7*s)} ${f(2.6*s)} ${f(12*s)}z`)}" fill="${c}"/>`;
const hillP=L*.3/3,midP=L*.5/3,treeP=L*.8/3,gndP=L/3,frontP=L*1.3/3;
const hills=`<g fill="url(#fg-hill)">${range(hillP,262,46,6,330)}</g>`,midBase=`<g fill="url(#fg-mid)">${range(midP,288,20,8,340)}</g>`,mids=[],near=[],ground=[],front=[];
for(let x=8;x<midP-8;x+=rr(13,26))mids.push([x,`<g transform="translate(${f(x)} ${f(rr(296,303))})">${firArt(rr(20,40),['#88A596','#6B8C80'],'#6B8C80')}</g>`]);
for(let x=30;x<treeP-40;x+=rr(90,200)){const n=1+Math.floor(rnd()*3);for(let i=0;i<n;i++){const q=x+i*rr(22,34);near.push([q,`<g transform="translate(${f(q)} ${306+i*2})">${firArt(rr(62,140),['#5F8A6B','#35594A'])}</g>`])}}
for(let k=0;k<gndP;k+=PIECE)for(const c of['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'])ground.push([k,`<path d="${times(9,()=>{const y=rr(322,404),q=rr(.8,2.1)*(y-302)/102;return`M${f(k+rr(4,PIECE-64))} ${f(y)}q${f(q)} ${f(-q*1.4)} ${f(q*2.6)} 0q${f(-q)} ${f(q*1.4)} ${f(-q*2.6)} 0z`})}" fill="${c}" opacity=".8"/>`]);
for(let x=14;x<gndP-10;x+=rr(26,70))ground.push([x,tuft(x,rr(318,326),.62,rnd()<.5?'#7E9B62':'#5F8056')]);
for(let x=0;x<frontP-20;x+=rr(40,150))front.push([x,tuft(x,420,rr(1,1.7),['#2C4A35','#3A5D3F','#223B2C'][Math.floor(rnd()*3)])]);

/* ---------- formwork and concrete, shared by four scenes ---------- */
const SF=372,SB=306,SD=44;
const along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${f(a)} ${SF}L${f(b)} ${SF}L${f(b+SD)} ${SB}L${f(a+SD)} ${SB}z`;
const spot=(a,b)=>{const u=rnd(),x=rr(a,b);return[...along(x,u),1-.45*u]};
const forms=(a,b,inner)=>`<path d="${quad(a,b)}" fill="url(#fg-base)"/>${inner}
<path d="M${a+SD} ${SB}H${b+SD}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${a+SD} ${SB-2}H${b+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${a} ${SF}L${a+SD} ${SB}" stroke="${PAL.wood[1]}" stroke-width="4"/>
<path d="M${b} ${SF}L${b+SD} ${SB}L${b+SD} ${SB+11}L${b} ${SF+15}z" fill="${PAL.wood[2]}"/><path d="M${b} ${SF+15}L${b+SD} ${SB+11}L${b+90} ${SB+16}L${b+44} ${SF+20}z" fill="url(#fg-cast)"/>
<path d="M${a-3} ${SF}H${b}V${SF+15}H${a-3}z" fill="url(#fg-form)"/><path d="M${a-3} ${SF}H${b}" stroke="#F0CD9A" stroke-width="2"/>${times(Math.floor((b-a-20)/88)+1,i=>{const x=a+18+i*88;return`<path d="M${x+6} ${SF+24}l26 -1l4 3l-28 2z" fill="#25302C" opacity=".3"/><path d="M${x} ${SF}h7v26h-7z" fill="${G('wood')}"/><path d="M${x} ${SF}h7" stroke="#F0CD9A" stroke-width="1.6"/>`})}`;
const gravel=(a,b,n)=>times(n,()=>{const[x,y,k]=spot(a,b),r=rr(2,4.6)*k;return`<path d="M${f(x-r)} ${f(y)}L${f(x-r*.3)} ${f(y-r*.9)}L${f(x+r)} ${f(y-r*.3)}L${f(x+r*.5)} ${f(y+r*.6)}z" fill="${['#8F8874','#C3B99F','#77715F','#DBD2BB'][Math.floor(rnd()*4)]}"/>`});
const lumps=(a,b,n)=>times(n,()=>{const[x,y,k]=spot(a,b),r=rr(3,9)*k,t=rr(-16,16),q=rr(.3,.5);return`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(t)})"><path d="M${f(-r)} ${f(r*q)}Q${f(-r*.6)} ${f(-r*q*1.6)} ${f(r*.1)} ${f(-r*q)}T${f(r*1.1)} ${f(r*q*.8)}Q${f(r*.2)} ${f(r*q*1.9)} ${f(-r)} ${f(r*q)}z" fill="#7C8580"/><path d="M${f(-r)} ${f(r*q*.6)}Q${f(-r*.6)} ${f(-r*q*1.8)} ${f(r*.1)} ${f(-r*q*1.2)}T${f(r*.9)} ${f(r*q*.3)}Q${f(r*.1)} ${f(r*q)} ${f(-r)} ${f(r*q*.6)}z" fill="${['#9BA39E','#A8AFA9','#B6BCB5'][Math.floor(rnd()*3)]}"/></g>`});
const swirl=(a,b,n,o)=>times(n,()=>{const[x,y,k]=spot(a,b),w=rr(26,60)*k;return`<path d="M${f(x-w/2)} ${f(y)}q${f(w/2)} ${f(-9*k)} ${f(w)} 0" fill="none" stroke="${rnd()<.6?'#EEF1EA':'#7E8782'}" stroke-width="${f(1+k*.6)}" stroke-linecap="round" opacity="${f(rr(.25,.5)*o)}"/>`});
const broomed=(a,b)=>{const n=Math.floor((b-a)/4);return`<path d="${times(n,i=>`M${a+i*4} ${SF}l${SD} ${SB-SF}`)}" stroke="#848C86" stroke-width="1.1" opacity=".75"/><path d="${times(n,i=>`M${a+1.6+i*4} ${SF}l${SD} ${SB-SF}`)}" stroke="#F4F4EC" stroke-width=".9" opacity=".7"/>`};
const joint=x=>`<path d="M${x} ${SF}l${SD} ${SB-SF}" stroke="#59625D" stroke-width="3"/><path d="M${x+2.6} ${SF}l${SD} ${SB-SF}" stroke="#F1F2EB" stroke-width="1.3"/>`;
const cylinder=(c=G('conc'))=>`<path d="M-7.5 -30V-1.6Q0 2.4 7.5 -1.6V-30z" fill="${c}"/><path d="M-5 -14h2M1 -21h2.4M-2 -7h1.6M4 -10h1.4" stroke="#5E6661" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/><ellipse cy="-30" rx="7.5" ry="2.7" fill="#DADED8"/><ellipse cy="-30" rx="7.5" ry="2.7" fill="none" stroke="#7D8580" stroke-width=".6"/>`;
const tyre=(id,x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#171D1B"/><circle r="${r-3}" fill="none" stroke="#3A4441" stroke-width="6" stroke-dasharray="7 6"/><circle r="${r*.62}" fill="#232B28"/><g id="fg-${id}"><circle r="${r*.5}" fill="${G('steel')}"/>${times(6,i=>`<circle cx="${f(r*.32*Math.cos(i*TAU/6))}" cy="${f(r*.32*Math.sin(i*TAU/6))}" r="${f(r*.055)}" fill="#3B4643"/>`)}<circle r="${r*.16}" fill="#3B4643"/></g></g>`;
/* a round close-up of the thing being measured, with a leader to it */
const lens=(id,x,y,r,tx,ty,inner)=>`<g id="fg-${id}"><path id="fg-${id}-l" d="M${x} ${y}L${tx} ${ty}" stroke="#0E2F28" stroke-width="2" stroke-dasharray="3 4"/><circle id="fg-${id}-e" cx="${tx}" cy="${ty}" r="4" fill="#0E2F28"/><circle cx="${x}" cy="${y+3}" r="${r+6}" fill="#0E2620" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r+5}" fill="#0E2F28"/><clipPath id="fg-${id}c"><circle r="${r}"/></clipPath><g transform="translate(${x} ${y})"><g clip-path="url(#fg-${id}c)"><circle r="${r}" fill="url(#fg-paper)"/>${inner}</g><circle r="${r}" fill="none" stroke="#BDEB73" stroke-width="3"/></g></g>`;
/* what a person holds while recording: a phone whose screen lights when an entry is made */
const handset=`<path d="M-6 -11h12a2 2 0 0 1 2 2v19a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-19a2 2 0 0 1 2 -2z" fill="#0B1412"/><path d="M-5.6 -8.4h11.2v15.6h-11.2z" fill="#123B32"/><path d="M-4 -6h8M-4 -2.6h5M-4 1h8M-4 4.4h6" stroke="#BDEB73" stroke-width="1.5"/>`;

/* ---------- 1 set up ---------- */
const s0=`${forms(-215,190,`<g>${gravel(-215,186,190)}</g><path d="M-215 ${SF}L190 ${SF}L190 ${SF-7}L-211 ${SF-7}z" fill="#25302C" opacity=".28"/>`)}
<path d="M-190 ${SF-4}L-146 ${SB-8}M150 ${SF-4}L194 ${SB-8}" stroke="#F4F1E4" stroke-width="1.4"/><path d="M-190 ${SF-4}H150M-146 ${SB-8}H194" stroke="#D65A40" stroke-width="1.2" stroke-dasharray="7 4"/>
<g transform="translate(30 330)"><path d="M0 14V-34" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M2 -36h54l-10 13l10 13h-54z" fill="#123B32"/>${text(9,-17.5,'Area A',13,'#fff')}</g>
${figure('a1',1,{skin:'s2',hat:1,beard:1,hair:'#1D1512'})}${figure('a2',-1,{skin:'s5',hat:1,pants:'denim',hair:'#8A5B33',glasses:1})}
<g id="fg-vane"><path d="M-3 0h6v24h-6z" fill="#26302D"/><path d="M-5 14h10v12h-10z" fill="#123B32"/><circle cy="-6" r="11" fill="#F0EFE8" stroke="#26302D" stroke-width="2.4"/><g id="fg-fan">${times(4,i=>`<path d="M0 0Q5 -4 2 -9Q-3 -7 0 0z" fill="#2F665C" transform="rotate(${i*90})"/>`)}<circle r="2" fill="#26302D"/></g></g>
${times(3,i=>`<path id="fg-wind${i}" d="M0 0q22 -8 44 0t44 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0"/>`)}
${lens('lw',88,160,52,70,238,`${text(0,-20,'Air',12,'#52635D','text-anchor="middle"')}${text(0,2,'44 °F',21,'#123B32','text-anchor="middle"')}<path d="M-34 10h68" stroke="#C9CCC1"/>${text(0,27,'72% · 6 mph',12.5,'#182523','text-anchor="middle"')}`)}`;

/* ---------- mixer truck: origin at the rear, on the ground, driving right ---------- */
const DRUM='M36 250C58 232 96 212 138 211C190 210 228 232 233 264C236 296 214 316 176 320C128 324 78 302 38 280z';
const mixer=k=>`<path d="M-10 398Q160 382 344 394Q358 402 330 406Q120 409 -10 404z" fill="url(#fg-cast)"/>
<path d="M14 340H322V356H14z" fill="#1C2321"/><path d="M14 341H322" stroke="#5F6B67" stroke-width="1.6"/><path d="M40 340L58 282H74L62 340zM206 340L214 300H230L226 340z" fill="#3B4643"/>
<clipPath id="fg-dr${k}"><path d="${DRUM}"/></clipPath><path d="${DRUM}" fill="url(#fg-drum)"/><g clip-path="url(#fg-dr${k})"><g id="fg-dm${k}">${times(9,i=>`<path d="M${-60+i*46} 190q38 72 -6 146h17q44 -74 6 -146z" fill="${i%2?'#D9B98A':'#5B7F92'}"/>`)}</g><path d="M30 236Q120 190 236 232L236 214L30 200z" fill="#fff" opacity=".35"/><path d="M36 280Q130 330 232 292L236 330L30 330z" fill="#0E2620" opacity=".26"/></g><path d="${DRUM}" fill="none" stroke="#12332D" stroke-opacity=".35" stroke-width="1.4"/>
<path d="M8 224H50L42 250H22z" fill="${G('steel')}"/><path d="M8 224H50" stroke="#fff" stroke-width="2.4"/><path d="M16 250L10 340M34 252L30 340" stroke="#59645F" stroke-width="4"/><path d="M14 268h18M12 288h18M12 308h18" stroke="#8E9A94" stroke-width="3"/>
<path d="M238 268Q238 256 250 256H292Q303 256 307 266L320 300Q326 304 326 314V348H238z" fill="${G('truck')}"/><path d="M238 326H326V348H238z" fill="#5B7F92"/><path d="M262 264H290Q297 264 300 271L311 299H262z" fill="url(#fg-glass)"/><path d="M270 296L282 268" stroke="#fff" stroke-opacity=".5" stroke-width="5"/><path d="M258 262V346" stroke="#8B9791" stroke-width="1.4"/><path d="M264 310h12" stroke="#7B8782" stroke-width="3" stroke-linecap="round"/>${magnet(279,309,28)}<path d="M314 316h13v11h-10z" fill="#FFF3C4"/><path d="M306 344h26v12h-26z" fill="#26302D"/>
<path d="M44 336a30 30 0 0 1 58 0M92 336a30 30 0 0 1 58 0M246 348a31 31 0 0 1 60 0" fill="none" stroke="#12332D" stroke-width="6"/>${tyre('x'+k,72,371,27)}${tyre('y'+k,122,371,27)}${tyre('z'+k,276,371,27)}`;

/* ---------- 2 water contact, at the batch plant ---------- */
const s1=`<path d="M-250 392Q-60 376 170 392Q190 402 150 404Q-60 408 -250 402z" fill="url(#fg-cast)"/>
<path d="M112 300V398M146 300V398" stroke="#3B4643" stroke-width="6"/><path d="M96 74Q129 50 162 74V286L140 314H118L96 286z" fill="${G('white')}"/><path d="M96 74Q129 50 162 74" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M96 134H162M96 180H162M96 232H162M96 286H162" stroke="#B3B8AE" stroke-width="1.6"/><path d="M96 92H162V116H96z" fill="#2F665C"/>${text(129,109,'CEMENT',12.5,'#fff','text-anchor="middle"')}
<path d="M129 318L18 112" stroke="#59645F" stroke-width="15" stroke-linecap="round"/><path d="M128 315L17 109" stroke="#AEB9B6" stroke-width="8" stroke-linecap="round"/>
<path d="M-262 396L-96 96" stroke="#3B4643" stroke-width="15"/><path d="M-262 392L-96 92" stroke="#6C7976" stroke-width="7"/><path id="fg-belt" d="M-262 390L-96 90" stroke="#C3B99F" stroke-width="6" stroke-dasharray="3 9"/><path d="M-206 302V398M-160 214V398" stroke="#3B4643" stroke-width="5"/><path d="M-206 398L-160 300" stroke="#3B4643" stroke-width="3"/>
<path d="M-98 176V398M42 176V398" stroke="#3B4643" stroke-width="9"/><path d="M-98 330L42 250M42 330L-98 250" stroke="#59645F" stroke-width="3" opacity=".7"/>
<path d="M-108 86H52V150L18 184H-74L-108 150z" fill="${G('steel')}"/><path d="M-108 86H52" stroke="#fff" stroke-width="3"/><path d="M-54 90V180M-2 90V180" stroke="#5E6A66" stroke-width="1.6" opacity=".6"/><path d="M-108 108H52V134H-108z" fill="#33535F"/>${text(-28,127,'Ready-mix plant',14.5,'#fff','text-anchor="middle"')}<path d="M-108 86V66M-54 86V66M-2 86V66M52 86V66M-110 67H54" stroke="#59645F" stroke-width="2.6"/>
<path d="M-48 184H-8L-16 204H-40z" fill="#1C2321"/>
<path d="M60 398V194H-10" fill="none" stroke="#2B5E74" stroke-width="8" stroke-linejoin="round"/><path id="fg-water" d="M60 398V194H-14V204" fill="none" stroke="#BFE9F7" stroke-width="3.4" stroke-dasharray="7 12" opacity="0"/><path d="M60 154h54v40h-54z" fill="#0E211D"/><path d="M60 154h54v40h-54z" fill="none" stroke="#8CCBDD" stroke-width="2"/>${text(87,171,'Water',13,'#D6F0FA','text-anchor="middle"')}<path d="M66 179h42v7h-42z" fill="#24504A"/><path id="fg-meter" d="M66 179h0v7h0z" fill="#8CCBDD"/>
<g transform="translate(-58 0)">${mixer(1)}</g>
<path id="fg-dry" fill="#C9C3B1" opacity="0"/><path id="fg-wet" fill="#8CCBDD" opacity="0"/>${times(8,i=>`<circle id="fg-du${i}" fill="#F3F1E6" opacity="0"/>`)}
<g id="fg-wtag" opacity="0"><rect x="-172" y="196" width="118" height="30" rx="6" fill="#BDEB73"/>${text(-113,216,'Clock starts',15,'#123B32','text-anchor="middle"')}<path d="M-54 211h14" stroke="#BDEB73" stroke-width="3"/></g>
${figure('b1',1,{skin:'s4',hat:1,pants:'khaki',hair:'#15100E',beard:1})}`;

/* ---------- 3 the truck discharges ---------- */
const s2=`${forms(-66,230,`<g>${gravel(-66,226,120)}</g><g clip-path="url(#fg-fillc)"><g id="fg-fresh"><path d="${quad(-80,230)}" fill="#8F9792"/>${lumps(-66,220,170)}</g></g>`)}
<g id="fg-tk"><g transform="scale(-1 1)">${mixer(2)}</g><path d="M-14 296L20 306" stroke="#59645F" stroke-width="13" stroke-linecap="round"/><path d="M-22 282L64 322L58 334L-26 294z" fill="${G('steel')}"/><path d="M-22 282L64 322" stroke="#fff" stroke-width="2.4"/><path id="fg-slide" d="M-16 285L60 321" stroke="#8F9792" stroke-width="7" stroke-dasharray="16 3" opacity="0"/></g>
<path id="fg-fall" fill="#8F9792" opacity="0"/><path id="fg-pile" fill="#A8AFA9" opacity="0"/>
${figure('c2',-1,{skin:'s3',hat:1,boots:'rubber',glove:'glove',pants:'denim',hair:'#2A1C14'})}${figure('c1',-1,{skin:'s2',hat:1,beard:1,hair:'#1D1512'})}`;

/* ---------- 4 fresh tests ---------- */
const CONE='M-13 0L-6.6 -26H6.6L13 0z';
const s3=`<path d="M-190 398q50 -10 110 -3l-8 8h-96z" fill="url(#fg-cast)"/><path d="M-178 344L-84 344L-104 376H-160z" fill="${G('paint')}"/><path d="M-178 344H-84" stroke="#A9D2C8" stroke-width="2.4"/><path d="M-174 343Q-150 326 -128 332T-88 343z" fill="#8F9792"/><path d="M-160 341q14 -8 28 -4M-122 338q12 -3 20 2" stroke="#C4CAC4" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-160 376L-172 396M-110 374L-206 338" stroke="#3B4643" stroke-width="5" stroke-linecap="round"/><circle cx="-98" cy="385" r="13" fill="#171D1B"/><circle cx="-98" cy="385" r="5" fill="#8E9A94"/>
<path d="M-32 392H56L62 399H-38z" fill="${G('steel')}"/><path d="M-32 392H56" stroke="#fff" stroke-width="1.4"/>
<path id="fg-sl" fill="#8F9792"/><g id="fg-cone"><path d="${CONE}" fill="${G('steel')}"/><path d="M-13 0h26M-9.6 -14h-5v5M9.6 -14h5v5" stroke="#59645F" stroke-width="2.4" fill="none"/></g>
<path d="M140 398q36 -6 60 0l-6 4h-54z" fill="url(#fg-cast)"/><path d="M118 362h40v34h-40z" fill="${G('steel')}"/><path d="M114 356h48v9h-48z" fill="#59645F"/><path d="M126 356V344H150V356z" fill="#3B4643"/><circle cx="138" cy="332" r="15" fill="#F7F7F2" stroke="#26302D" stroke-width="3"/><path id="fg-needle" d="M138 332L138 321" stroke="#D65A40" stroke-width="2.4" stroke-linecap="round"/><path d="M118 374h40" stroke="#59645F" stroke-width="1.6"/>
${figure('d1',1,{skin:'s5',hat:1,pants:'khaki',hair:'#A56A35',cut:'long'})}${figure('d2',-1,{skin:'s1',hat:1,glove:'nitrile',pants:'denim',glasses:1,hair:'#6B4526'})}
${lens('ls',14,172,66,10,366,`<path d="M-70 48H70V70H-70z" fill="#AEB9B6"/><path d="M-70 48H70" stroke="#59645F" stroke-width="2"/><path id="fg-lsl" fill="#8F9792"/><path id="fg-lsh" fill="none" stroke="#C4CAC4" stroke-width="3" stroke-linecap="round"/><g id="fg-lcone"><path d="M-30 48L-15 -32H15L30 48z" fill="${G('steel')}"/><path d="M-30 47H30" stroke="#59645F" stroke-width="4"/></g><g id="fg-lrule" opacity="0"><path d="M-52 -34H18V-29H-52z" fill="#B0824C"/><path d="M-46 -29V48" stroke="#59645F" stroke-width="4"/><path d="M0 -26V3" stroke="#B15A26" stroke-width="2.6"/><path d="M-4 -20L0 -27L4 -20M-4 -3L0 4L4 -3" fill="none" stroke="#B15A26" stroke-width="2.6"/>${text(8,-8,'5.5 in',15.5,'#182523')}</g>`)}`;

/* ---------- 5 finishing ---------- */
const s4=`${forms(-300,262,`<path d="${quad(-300,262)}" fill="url(#fg-slab)"/><g clip-path="url(#fg-sl4)">${swirl(-290,-60,22,1.1)}<path d="${quad(-300,-40)}" fill="url(#fg-bleed)" opacity=".7"/>${swirl(-60,100,8,.5)}${broomed(104,262)}${joint(-40)}${joint(100)}<path id="fg-trk" fill="#EEF3EE" opacity=".25"/><path d="${quad(-300,262)}" fill="url(#fg-sheen)" opacity=".55"/></g>`)}
${figure('e4',-1,{skin:'s1',hat:1,hair:'#6B4526',beard:1})}<path id="fg-bl1" fill="${G('steel')}"/><path id="fg-bl1h" fill="#3B4643"/><path id="fg-bl2" fill="${PAL.wood[2]}"/><path id="fg-bl2h" fill="#3B4643"/>
${figure('e1',1,{skin:'s2',hat:1,boots:'rubber',glove:'glove',glasses:1,pants:'denim',hair:'#1D1512'})}
<g id="fg-etl"><path d="M-13 -2h27v5h-27z" fill="${G('steel')}"/><path d="M-6 -2q1 -10 9 -10q7 0 7 10" stroke="#26302D" stroke-width="3.6" fill="none"/></g>${figure('e2',1,{skin:'s3',hat:1,boots:'rubber',glove:'glove',belt:1,beard:1,hair:'#2A1C14'})}
${figure('e3',-1,{skin:'s5',hat:1,boots:'rubber',glove:'glove',pants:'khaki',hair:'#A56A35'})}`;

/* ---------- 6 specimens ---------- */
const SPX=[-96,-72,-48,-24,0,24];
const s5=`<path d="M-120 398Q0 386 130 396L120 404H-110z" fill="url(#fg-cast)"/><path d="M-104 344L-112 398M106 344L114 398" stroke="${PAL.wood[2]}" stroke-width="7"/><path d="M-118 336H122V346H-118z" fill="${G('wood')}"/><path d="M-118 336l8 -8h242l-10 8z" fill="#EBC793"/>
${SPX.map((x,i)=>`<g transform="translate(${x} 333)"><g transform="scale(1.12)">${cylinder()}<path d="M-7.5 -30h15v4h-15z" fill="#EFEFE8"/><path d="M-5 -21h10v11h-10z" fill="#fff"/><path d="M-3.4 -19.4h3v3h-3zM.8 -19.4h2.6v2.6h-2.6zM-3.4 -15h2.6v2.6h-2.6zM.6 -14.6h3" fill="#182523" stroke="#182523" stroke-width=".6"/></g><rect id="fg-hi${i}" x="-10.5" y="-36" width="21" height="38" rx="4" fill="none" stroke="#BDEB73" stroke-width="3" opacity="0"/></g>`).join('')}
<path d="M48 314h58v18h-58z" fill="${G('conc')}"/><path d="M48 314l7 -7h58l-7 7zM106 314l7 -7v18l-7 7z" fill="#C9CEC8"/><path d="M62 318h11v10h-11z" fill="#fff"/><path d="M64 320h3v3h-3zM69 320h2.6v2.6M64 325h5" stroke="#182523" fill="#182523" stroke-width=".8"/>
<path d="M158 396l80 -6l10 8l-84 6z" fill="url(#fg-cast)"/><path d="M152 350h70v46h-70z" fill="${G('teal')}"/><path d="M152 350l8 -8h70l-8 8z" fill="#EDEBDD"/><path d="M160 342L172 306H242L230 342z" fill="#4E8785"/><path d="M152 366h70" stroke="#2A5051" stroke-width="2"/>${text(187,385,'Cure box',12.5,'#fff','text-anchor="middle"')}
<path id="fg-scan" fill="url(#fg-beam)"/>${figure('f1',1,{skin:'s5',hat:1,pants:'khaki',hair:'#A56A35',cut:'long'})}${figure('f2',-1,{skin:'s1',hat:1,glove:'nitrile',pants:'denim',glasses:1,hair:'#6B4526'})}
${lens('lb',-14,176,62,-96,296,`<path d="M-31 -70V44Q0 58 31 44V-70z" fill="${G('conc')}"/><path d="M-26 -36H26V34H-26z" fill="#fff"/><g fill="#182523"><path d="M-18 -28h14v14h-14zM4 -28h14v14h-14zM-18 -6h14v14h-14z"/><path d="M2 -8h5v5h-5zM10 -6h8v4h-8zM4 1h4v7h-4zM12 2h6v6h-6zM-2 -26h3v8h-3zM-8 -11h6v3h-6z"/></g><g fill="#fff"><path d="M-14.6 -24.6h7.2v7.2h-7.2zM7.4 -24.6h7.2v7.2h-7.2zM-14.6 -2.6h7.2v7.2h-7.2z"/></g><g fill="#182523"><path d="M-13 -23h4v4h-4zM9 -23h4v4h-4zM-13 -1h4v4h-4z"/></g><text id="fg-lid" y="26" text-anchor="middle" font-family="Noto Sans Mono,monospace" font-weight="600" font-size="13" fill="#182523">1-1A-1</text>`)}`;

/* ---------- 7 cure, measure, close out ---------- */
const s6=`${forms(-262,240,`<path d="${quad(-262,240)}" fill="url(#fg-slab)"/>${broomed(-262,240)}${joint(-100)}${joint(66)}${[[-170,.3],[-110,.7],[-40,.35]].map((p,i)=>{const[x,y]=along(...p);return`<g transform="translate(${f(x)} ${f(y)})"><ellipse rx="9" ry="4.4" fill="#0E2F28"/><ellipse id="fg-pt${i}" rx="6.4" ry="3" fill="#BDEB73" opacity=".2"/></g>`}).join('')}`)}
<path id="fg-bk1" fill="url(#fg-blk)"/><path id="fg-bk2" fill="none" stroke="#A9B2AB" stroke-width="1.6"/>
${figure('g3',1,{skin:'s4',hat:1,glove:'glove',pants:'khaki',hair:'#17110E'})}<g id="fg-rul"><path d="M-3 -34h6v44h-6z" fill="#F0CD5C"/><path d="M-3 -28h3M-3 -22h4M-3 -16h3M-3 -10h4M-3 -4h3M-3 2h4" stroke="#26302D" stroke-width="1"/></g>${figure('g2',1,{skin:'s3',hat:1,glove:'glove',belt:1,beard:1,pants:'denim',hair:'#2A1C14'})}${figure('g1',1,{skin:'s2',hat:1,beard:1,hair:'#1D1512'})}
${lens('lt',-52,168,60,-92,362,`<path d="M-70 -70H70V-14H-70z" fill="#DCE5DE"/><path d="M-70 -16H70V34H-70z" fill="url(#fg-slab)"/>${times(16,()=>`<circle cx="${f(rr(-56,56))}" cy="${f(rr(-10,30))}" r="${f(rr(1.6,4))}" fill="${rnd()<.5?'#7E8782':'#E2E5DE'}"/>`)}<path d="M-70 -16H70" stroke="#F4F4EC" stroke-width="3"/><path d="M-70 34H70V70H-70z" fill="#A39A86"/>${times(18,()=>`<circle cx="${f(rr(-56,56))}" cy="${f(rr(38,58))}" r="${f(rr(2,4))}" fill="${rnd()<.5?'#77715F':'#C3B99F'}"/>`)}<path d="M-6 -46H6V34H-6z" fill="#F0CD5C"/><path d="${times(9,i=>`M-6 ${34-i*10}h${i%2?5:8}`)}" stroke="#26302D" stroke-width="1.6"/><g id="fg-ldim" opacity="0"><path d="M22 -14V32" stroke="#182523" stroke-width="2.6"/><path d="M18 -8L22 -15L26 -8M18 26L22 33L26 26" fill="none" stroke="#182523" stroke-width="2.6"/><rect x="27" y="-1" width="32" height="20" rx="3" fill="#fff"/>${text(30,14,'5 in',14,'#182523')}</g>`)}`;

/* ---------- 8 two people rate the same mix, apart ---------- */
const wheel=(id,x)=>`<g transform="translate(${x} -24)"><circle r="25" fill="#1A201E"/><circle r="22" fill="none" stroke="#39423F" stroke-width="2.6"/><g id="fg-${id}"><circle r="14.5" fill="${G('steel')}"/>${times(5,i=>`<path d="M-2.6 -4L-3.6 -12.6H3.6L2.6 -4z" fill="#3B4643" transform="rotate(${i*72})"/>`)}<circle r="3.6" fill="#EEF2F0"/></g></g>`;
const truckBack=`<path d="M-6 -3Q150 -14 344 -4Q356 4 330 7Q120 10 -6 6z" fill="url(#fg-cast)"/><path d="M6 -88H118V-50H6z" fill="#59635F"/><path d="M6 -88H118V-82H6z" fill="#3E4845"/>`;
const truckFront=`<path d="M22 -30H280V-16H22z" fill="#1C2321"/>
<path d="M0 -80H120L126 -122Q128 -131 138 -131H190Q199 -131 204 -124L226 -86L276 -79Q291 -76 292 -62V-28Q292 -22 286 -22H266A30 30 0 0 0 206 -22H88A30 30 0 0 0 28 -22H5Q0 -22 0 -28z" fill="${G('truck')}"/>
<path d="M0 -46H292V-28Q292 -22 286 -22H266A30 30 0 0 0 206 -22H88A30 30 0 0 0 28 -22H5Q0 -22 0 -28z" fill="#8E9A94" opacity=".32"/>
<path d="M0 -80H120" stroke="#fff" stroke-width="4"/><path d="M4 -58H290" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><path d="M4 -55.6H290" stroke="#7F8B86" stroke-opacity=".5" stroke-width="1.2"/>
<path d="M134 -86L138 -118Q139 -122 144 -122H163V-86zM169 -86V-122H188Q193 -122 196 -118L214 -86z" fill="url(#fg-glass)"/>
<path d="M176 -86C176 -98 181 -101 186 -101C184 -113 199 -113 197 -101L203 -86z" fill="#22312E" opacity=".62"/><path d="M181 -106Q190 -117 201 -106z" fill="#F1EFE6" opacity=".9"/>
<path d="M142 -88L156 -120M174 -88L186 -118" stroke="#fff" stroke-opacity=".5" stroke-width="4"/>
<path d="M121 -80V-24M166 -122V-26M219 -84Q222 -60 214 -46" fill="none" stroke="#8B9791" stroke-width="1.4"/><path d="M144 -72h12M174 -72h12" stroke="#7B8782" stroke-width="3" stroke-linecap="round"/>${magnet(178,-65,28)}
<path d="M208 -90q9 -6 11 2v6h-10z" fill="#33413D"/><path d="M279 -70h12v13h-9z" fill="#FFF3C4"/><path d="M0 -72h6v18H0z" fill="#C2543B"/><path d="M280 -36h16v12h-16zM-5 -36h12v11H-5z" fill="#3B4643"/><path d="M284 -54h8v12h-8z" fill="#2A3431"/>`+wheel('w1',58)+wheel('w2',236);
const rate=(id,x)=>`<g transform="translate(${x} 150)"><path d="M-52 -30a6 6 0 0 1 6 -6h92a6 6 0 0 1 6 6v54a6 6 0 0 1 -6 6h-38l-8 12l-8 -12h-38a6 6 0 0 1 -6 -6z" fill="#0E2F28"/>${[0,1,2].map(r=>`<path d="M-44 ${-22+r*18}h16" stroke="#7FA398" stroke-width="3" stroke-linecap="round"/>${times(5,i=>`<circle cx="${-14+i*14}" cy="${-22+r*18}" r="4.6" fill="none" stroke="#7FA398" stroke-width="1.6"/>`)}<circle id="fg-${id}${r}" cy="${-22+r*18}" r="5.6" fill="#BDEB73" opacity="0"/>`).join('')}</g>`;
const s7=`<path d="M0 108V300" stroke="#0E2F28" stroke-width="2.4" stroke-dasharray="4 7" opacity=".55"/><g transform="translate(-122 398) scale(.84)">${truckBack}<g transform="translate(64 -52)">${cylinder(G('paint'))}</g>${truckFront}</g>
${figure('h1',-1,{skin:'s3',hat:1,belt:1,beard:1,boots:'rubber',pants:'denim',hair:'#2A1C14'})}${figure('h2',1,{skin:'s4',hat:1,glasses:1,boots:'rubber',hair:'#15100E'})}${rate('ra',-140)}${rate('rb',140)}`;

/* ---------- 9 the testing lab ---------- */
const shelf=(y,n)=>`<path d="M1032 ${y}h84v5h-84z" fill="${G('wood')}"/><path d="M1032 ${y+5}h84v5h-84z" fill="#2B3B37" opacity=".16"/>${n.map(x=>`<g transform="translate(${x} ${y})"><path d="M7 -26h7v26H7z" fill="#2B3B37" opacity=".12"/>${cylinder()}</g>`).join('')}`;
const lab=`<path d="M1376 396L1470 388L1490 404H1376z" fill="url(#fg-cast)"/><path d="M1016 178H1376V400H1016z" fill="url(#fg-wall)"/><path d="M1016 366H1376V400H1016z" fill="url(#fg-floor)"/><path d="M1016 364H1376" stroke="#93A39B" stroke-width="3"/>
<path d="M1150 366L1240 366L1330 400H1190z" fill="#FFF8DC" opacity=".5"/>
<path d="M1288 204h70v62h-70z" fill="url(#fg-pane)"/><path d="M1288 250l14 -16l12 10l16 -20l28 30v12h-70z" fill="#7FA093"/><path d="M1288 204h70v62h-70zM1323 204v62" fill="none" stroke="#fff" stroke-width="5"/><path d="M1284 268h78v5h-78z" fill="#C7D0C9"/>
<path d="M1160 178h70v7h-70z" fill="#FFFDF0"/><path d="M1166 185L1224 185L1262 366H1128z" fill="url(#fg-lamp)"/>
<rect x="1026" y="196" width="112" height="30" rx="4" fill="#123B32"/>${text(1082,217,'Testing lab',17,'#fff','text-anchor="middle"')}
${shelf(276,[1044,1064,1104])}${shelf(334,[1044,1064,1084,1104])}
<path d="M996 180L1014 152H1380L1398 180z" fill="url(#fg-roof)"/><path d="M996 180H1398V190H996z" fill="#22322E"/><path d="M1016 190H1376V200H1016z" fill="#22322E" opacity=".18"/>${times(9,i=>`<path d="M${1036+i*42} 153L${1026+i*43} 180" stroke="#22322E" stroke-opacity=".5"/>`)}
<path d="M1006 190h12v210h-12z" fill="${G('paint')}"/><path d="M1374 190h12v210h-12z" fill="${G('paint')}"/>
<path d="M1240 398L1292 392L1310 400L1160 404z" fill="url(#fg-cast)"/><path d="M1144 332h96v66h-96z" fill="${G('paint')}"/><path d="M1144 332l6 -7h96l-6 7z" fill="#8DBDB2"/><path d="M1240 332l6 -7v66l-6 7z" fill="#12332D"/><path d="M1156 346h40v36h-40z" fill="none" stroke="#12332D" stroke-opacity=".6" stroke-width="1.6"/>
<path d="M1206 346h26v18h-26z" fill="#0E211D"/><path id="fg-read" d="M1209 360h20" stroke="#BDEB73" stroke-width="2.4" fill="none"/><circle cx="1212" cy="374" r="3.4" fill="#D65A40"/><circle cx="1224" cy="374" r="3.4" fill="#BDEB73"/>
<path d="M1153 240h11v86h-11zM1221 240h11v86h-11z" fill="${G('steel')}"/><path d="M1144 214h96v32h-96z" fill="${G('paint')}"/><path d="M1144 214l6 -7h96l-6 7z" fill="#8DBDB2"/><path d="M1240 214l6 -7v32l-6 7z" fill="#12332D"/><path d="M1150 220h52" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
<path d="M1240 302h8v6h-8z" fill="#3B4643"/><path d="M1246 290h11v30h-11z" fill="#1B2D28"/><path d="M1248 293h7v9h-7z" fill="#BDEB73" opacity=".85"/><path d="M1168 318h48v8h-48z" fill="${G('steel')}"/><path id="fg-ram" fill="${G('steel')}"/><path id="fg-platen" d="M1168 254h48v9h-48z" fill="${G('steel')}"/><path d="M1168 318h48" stroke="#fff" stroke-width="1.4"/>`;
const s8=`<g transform="translate(-1190 0)">${lab}<g id="fg-core">${cylinder()}<path id="fg-crack" d="M-3 -29L1 -22L-4 -15L2 -9L-1 -1M1 -22L6 -17M-4 -15L-7 -11" fill="none" stroke="#2B3733" stroke-width="1.5" stroke-linejoin="round"/></g>${times(6,i=>`<circle id="fg-pf${i}" fill="#E3E4DC" opacity="0"/>`)}${figure('i1',-1,{skin:'s5',top:'coat',coat:1,sleeve:'coat',pants:'navy',glove:'nitrile',glasses:1,hair:'#7A4A2A',cut:'long'})}</g>`;

/* ---------- 10 review ---------- */
const ROWS=['Specimen 7: fiber','Volume difference','Slump: two readings'];
const s9=`<path d="M-104 394L150 388L180 402L-90 404z" fill="url(#fg-cast)"/><path d="M-98 290h11v108h-11zM87 290h11v108h-11z" fill="${G('wood')}"/>
<rect x="-128" y="126" width="256" height="186" rx="7" fill="url(#fg-frame)"/><path d="M-124 128H122" stroke="#7FA79C" stroke-width="2" stroke-linecap="round"/><rect x="-121" y="133" width="242" height="172" rx="3" fill="url(#fg-paper)"/><path d="M-121 136a3 3 0 0 1 3 -3h236a3 3 0 0 1 3 3v31h-242z" fill="url(#fg-head)"/>${logo(-112,140,.2)}${text(-85,156.5,'Pour record',16.5,'#fff')}
<rect x="24" y="139" width="88" height="23" rx="11.5" fill="#EE9A63" id="fg-stc"/><text id="fg-stt" x="68" y="155.4" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="13" fill="#182523">In review</text>
${ROWS.map((t,i)=>`<g transform="translate(-108 ${180+i*40})"><rect width="26" height="26" rx="5" fill="#fff" stroke="#B15A26" stroke-width="2"/><path d="M13 6v8.4M13 18.4v2" stroke="#B15A26" stroke-width="3.4" stroke-linecap="round"/><g id="fg-ck${i}" opacity="0"><rect width="26" height="26" rx="5" fill="url(#fg-check)"/><path d="M6.6 13.4l4.6 4.6 8.6 -10" fill="none" stroke="#123B32" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>${text(37,13,t,14.5,'#182523')}<rect x="37" y="19.5" width="168" height="5.4" rx="2.7" fill="#182523" opacity=".08"/><rect id="fg-ba${i}" x="37" y="19.5" width="0" height="5.4" rx="2.7" fill="url(#fg-bar)"/></g>`).join('')}
${figure('j1',1,{skin:'s4',top:'teal',sleeve:'teal',glasses:1,pants:'khaki',hair:'#15100E'})}${figure('j2',-1,{skin:'s1',top:'rust',sleeve:'rust',pants:'navy',hair:'#8A5B33',cut:'long'})}`;

/* ---------- assembly ---------- */
const SETS=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9],TAGS=['Set up','Water contact','Trucks','Fresh tests','Finishing','Specimens','Close out','Crew rating','Lab results','Review'];
const lin=(id,v,st)=>`<linearGradient id="fg-${id}" ${v}>${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a==null?'':` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`,DN='x1="0" y1="0" x2="0" y2="1"',DG='x1="0" y1="0" x2="1" y2="1"';
const ART=`<defs>${Object.entries(PAL).map(([k,c])=>grad(k,c)).join('')}
${lin('sky','x1="0" y1="0" x2=".12" y2="1"',[[0,'#5F929D'],[.42,'#8DB3B8'],[.64,'#B9D0C9'],[.82,'#F3E4C3'],[1,'#F6DDB0']])}
<radialGradient id="fg-sun"><stop offset="0" stop-color="#FFF9E2"/><stop offset=".1" stop-color="#FFF3CC" stop-opacity=".95"/><stop offset=".3" stop-color="#FFE9B0" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>
${lin('cloud',DN,[[0,'#fff',.95],[1,'#FFF1D6',.25]])}${lin('far',DN,[[0,'#83A2A6'],[1,'#DCD9C2']])}${lin('hill',DN,[[0,'#86A79F'],[1,'#C9D0B4']])}${lin('mid',DN,[[0,'#7E9F8D'],[1,'#A9B892']])}${lin('mist',DN,[[0,'#F6E7C4',0],[1,'#F6E7C4',.62]])}${lin('gnd',DN,[[0,'#A9A67F'],[.14,'#B9AE90'],[1,'#857B66']])}
${lin('cast','x1="0" y1="0" x2="1" y2="0"',[[0,'#1C2A2A',.5],[1,'#1C2A2A',0]])}${lin('sheen','gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="190" y2="52" spreadMethod="reflect"',[[.3,'#FFF6DD',0],[.78,'#FFF6DD',.42],[1,'#FFFDF4',.62]])}${lin('bleed','gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="110" y2="30" spreadMethod="reflect"',[[0,'#EAF4F4',.1],[.5,'#EAF4F4',.65],[1,'#BFD8DC',.2]])}
${lin('form',DN,[[0,'#CFA269'],[1,'#8F6638']])}${lin('base',DN,[[0,'#B7AD96'],[1,'#968D78']])}${lin('slab',DN,[[0,'#C6CBC4'],[1,'#9FA7A2']])}${lin('blk','x1="0" y1="0" x2=".3" y2="1"',[[0,'#FFFFFB'],[1,'#CDD3CC']])}${lin('drum',DN,[[0,'#FFFFFF'],[.5,'#F0EFE8'],[1,'#B9BDB4']])}${lin('truck','x1="0" y1="0" x2=".12" y2="1"',[[0,'#fff'],[.5,'#F0EFE7'],[1,'#BCC3BB']])}${lin('glass',DG,[[0,'#E4EFEA'],[.5,'#8FB0B2'],[1,'#51767B']])}
${lin('wall','x1="0" y1="0" x2="1" y2=".5"',[[0,'#F8F5E8'],[1,'#D5DED6']])}${lin('floor',DN,[[0,'#B4C0B8'],[1,'#95A39B']])}${lin('lamp',DN,[[0,'#FFFBE6',.7],[1,'#FFFBE6',0]])}${lin('pane',DN,[[0,'#9CC2C6'],[1,'#F4E6C6']])}${lin('roof','x1="0" y1="0" x2="1" y2=".2"',[[0,'#6D8A82'],[1,'#34504A']])}${lin('frame',DG,[[0,'#48675F'],[1,'#1A2B27']])}${lin('paper',DG,[[0,'#FFFEF8'],[1,'#ECEBDF']])}${lin('head','x1="0" y1="0" x2="1" y2="0"',[[0,'#1C5548'],[1,'#0F332B']])}${lin('check',DG,[[0,'#D3F597'],[1,'#A5D858']])}${lin('bar','x1="0" y1="0" x2="1" y2="0"',[[0,'#6E9E3C'],[1,'#A5D858']])}${lin('beam','x1="0" y1="0" x2="1" y2="0"',[[0,'#BDEB73',.75],[1,'#BDEB73',.15]])}
<radialGradient id="fg-vig" cx=".42" cy=".42" r=".78"><stop offset=".62" stop-color="#0E2620" stop-opacity="0"/><stop offset="1" stop-color="#0E2620" stop-opacity=".34"/></radialGradient>
<clipPath id="fg-sl4"><path d="${quad(-300,262)}"/></clipPath><clipPath id="fg-fillc"><path id="fg-fill"/></clipPath></defs>
<rect y="-420" width="2400" height="840" fill="url(#fg-sky)"/><circle cx="150" cy="176" r="230" fill="url(#fg-sun)"/><g id="fg-sk">${times(5,i=>cloud(150+i*700,140,.9)+cloud(440+i*700,112,1.15)+cloud(680+i*700,164,.65)+cloud(300+i*700,30,1)+cloud(600+i*700,-40,1.3))}</g>${[[0,1],[610,.86],[1180,1.05],[1790,.9]].map(([x,s])=>`<g transform="translate(${x} ${f(262*(1-s))}) scale(${s})">${peaks}</g>`).join('')}
<g id="fg-L1">${BASE(hills,hillP)}</g><g id="fg-L2">${BASE(midBase,midP)}${TILE(mids,midP)}</g><rect y="244" width="2400" height="74" fill="url(#fg-mist)"/><g id="fg-L3">${TILE(near,treeP)}</g>
<path d="M0 304H2400V460H0z" fill="url(#fg-gnd)"/><path d="M0 389H2400V413H0z" fill="#9C9078" opacity=".55"/><path d="M0 397H2400M0 408H2400" stroke="#7D735F" stroke-width="3.4" opacity=".45"/><g id="fg-L4">${TILE(ground,gndP)}</g>
<g id="fg-world">${SETS.map((s,i)=>`<g id="fg-sc${i}">${s}<g id="fg-tg${i}">${(w=>`<rect x="${-w/2}" y="44" width="${w}" height="30" rx="6" fill="#0E2F28"/><rect id="fg-ta${i}" x="${-w/2}" y="44" width="${w}" height="30" rx="6" fill="#BDEB73" opacity="0"/><text id="fg-tx${i}" y="64.6" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="16.5" fill="#F7F7F2">${i+1}  ${TAGS[i]}</text>`)(TAGS[i].length*9.4+48)}</g></g>`).join('')}</g>
<g id="fg-L5">${TILE(front,frontP)}</g><rect id="fg-shade" y="68" width="1200" height="346" fill="url(#fg-vig)"/>`;

/* ---------- motion helpers ---------- */
const smooth=x=>x*x*(3-2*x),E={lin:x=>x,std:smooth,out:x=>1-Math.pow(1-x,3),in:x=>x*x};
function K(k,t){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*E[b[2]||'std']((t-a[0])/(b[0]-a[0]))}return k[k.length-1][1]}
const shown=(e,on)=>{const v=on?'':'none';if(e.style.display!==v)e.style.display=v;return on};
const LAY=[['L2',.5,midP],['L3',.8,treeP],['L4',1,gndP],['L5',1.3,frontP]];
/* the moments, in each scene's 12 s, when the person with the phone makes an entry */
const TAPS=[[1,2.6,4.2,5.8],[2.2,4.6],[1.9,3.1,3.6,7.6],[4,5.6,7.2],[1,2.4,3.8,5.2,6.6],[.6,2,3.4,4.8,6.2,7.6],[1.2,2.6,4,6.4],[1,2.6,4.2],[],[]];

let used=0;
function mount(svg,o={}){
 const P='fg'+(used++)+'-',$=id=>svg.querySelector('#'+P+id),F={},cache={};
 svg.innerHTML=ART.replace(/fg-(?!pc)/g,P);
 const e=k=>cache[k]||(cache[k]=$(k)),set=(k,a,v)=>e(k).setAttribute(a,v);
 for(const id in FIG)F[id]={d:FIG[id].d,el:{root:$(id),t:$(id+'t'),hd:$(id+'hd'),ab:$(id+'ab'),af:$(id+'af'),lb:$(id+'lb'),lf:$(id+'lf'),hbe:$(id+'hb'),hfe:$(id+'hf'),fbe:$(id+'fb'),ffe:$(id+'ff'),sh:$(id+'sh'),tool:$(id+'tool')}};
 for(const id of['a1','b1','c1','d1','e4','f1','g1','h1','h2']){F[id].el.tool.innerHTML=handset;F[id].el.root.insertAdjacentHTML('beforeend','<circle fill="none" stroke="#BDEB73" stroke-width="3" opacity="0"/>');F[id].ring=F[id].el.root.lastElementChild}
 for(const[id,a,b]of[['e1','#6C7976','#EAF0EE'],['e3',PAL.wood[2],PAL.wood[0]],['c2',PAL.wood[2],PAL.wood[0]]])F[id].el.tool.innerHTML=`<path fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="${b}" stroke-width="2" stroke-linecap="round"/>`+(id==='c2'?`<g><path d="M-3 -9L5 9" stroke="#26302D" stroke-width="5" stroke-linecap="round"/><path d="M-6 -8l-3 7M-3 -2l-3 7M0 4l-3 7" stroke="#26302D" stroke-width="2.4" stroke-linecap="round"/></g>`:'');
 /* the handle passes under both hands */
 for(const id of['e1','e3','c2']){const q=F[id].el;q.hbe.innerHTML=q.hfe.innerHTML;q.tool.after(q.hbe)}
 const pcs=LAY.map(([k,v,p])=>[k,v,p,[...e(k).children].filter(q=>q.classList.contains('fg-pc')).map(q=>[+q.dataset.x,q])]);
 const sheen=$('sheen'),bleed=$('bleed');
 /* hip, lean and head angle, two hands and two feet */
 function pose(id,p){const d=F[id].d,q=F[id].el,hip=p.hip,ln=p.lean||0,at=(x,y)=>rot([x*d,y],hip,ln),sf=at(3,-41),sb=at(-4,-41),nk=at(1.5,-47);
  place(q.t,hip[0],hip[1],ln);place(q.hd,nk[0],nk[1],ln*.45+(p.head||0));
  const arm=(s,h,g,k)=>{const[el,ha]=bend(s,h,28,27,-d);setLimb(g,[s,el,ha],[6.6,5.4,4]);const a=Math.atan2(ha[1]-el[1],ha[0]-el[0])*180/Math.PI;k.setAttribute('transform',`translate(${f(ha[0])} ${f(ha[1])}) rotate(${f(a)})${Math.abs(a)>90?' scale(1 -1)':''}`)};
  arm(sb,p.hb,q.ab,q.hbe);arm(sf,p.hf,q.af,q.hfe);
  const leg=(h,t,g,b)=>{const an=[t[0]-1*d,t[1]-10],[kn,a2]=bend(h,an,37,35,d);setLimb(g,[h,kn,a2],[8.6,7,5.4]);place(b,t[0],t[1],0)};
  leg(at(-3,2),p.fb,q.lb,q.fbe);leg(at(3,2),p.ff,q.lf,q.ffe);place(q.sh,(p.fb[0]+p.ff[0])/2,Math.max(p.fb[1],p.ff[1]),0)}
 /* a finisher with a long-handled tool: its head rests on the slab at T, the near hand is by the ribs and the far one a forearm further down.
    b runs from -1 (drawn in) to 1 (pushed out). The tool head T has to travel 16 each way with it, or the handle would change length */
 function reach(id,x,b,T){const d=F[id].d,h=[x+d*(19+16*b),300],dx=h[0]-T[0],dy=h[1]-T[1],n=Math.hypot(dx,dy),at=q=>[T[0]+dx/n*q,T[1]+dy/n*q],g=at(n+9),tl=F[id].el.tool.children;
  for(let i=0;i<2;i++)tl[i].setAttribute('d',`M${f(T[0])} ${f(T[1])}L${f(g[0])} ${f(g[1])}`);if(tl[2])place(tl[2],T[0],T[1],0);
  pose(id,{hip:[x+d*8*b,320+b*b],lean:d*(12+6*b),head:d*2,hf:h,hb:at(n-29),ff:[x+d*22,GY],fb:[x-d*20,GY-2]})}
 function blade(k,x,u,half,w){const a=along(x,u-half),b=along(x,u+half),c=along(x+2,u);set(k,'d',`M${f(a[0]-w)} ${f(a[1])}L${f(b[0]-w*.75)} ${f(b[1])}L${f(b[0]+w*.8)} ${f(b[1]-2)}L${f(a[0]+w*1.1)} ${f(a[1]-3)}z`);set(k+'h','d',`M${f(c[0]-6)} ${f(c[1]-1)}l12 -2l-2 -8l-8 1z`);return[c[0],c[1]-6]}
 /* someone recording: one hand holds the phone, the other taps it */
 function record(id,x,u,taps,sway=0,look=0){const d=F[id].d,q=F[id].el;let hit=0,ring=2;for(const t of taps){const p=u-t;if(p>-.35&&p<.35)hit=1-Math.abs(p)/.35;if(p>=0&&p<.9)ring=p/.9}
  const ph=[x+d*27,282+sway];pose(id,{hip:[x+sway*.6,317],lean:d*3,head:d*(13-look),hf:[mix(x+d*21,x+d*29,smooth(hit)),mix(296,284,smooth(hit))+sway],hb:[ph[0]-d*2,ph[1]+9],ff:[x+d*11,GY],fb:[x-d*11,GY-2]});
  place(q.tool,ph[0],ph[1],d*14);const r=F[id].ring;r.setAttribute('opacity',ring<1?f(10*(1-ring))/10:0);if(ring<1){r.setAttribute('cx',f(ph[0]));r.setAttribute('cy',f(ph[1]));r.setAttribute('r',f(10+20*ring))}}
 const puffs=(k,n,p0,x,y,sx)=>{for(let i=0;i<n;i++){const q=e(k+i),p=p0,on=p>0&&p<1,a=i/n*TAU+.4;q.setAttribute('opacity',on?f(7*(1-p))/10:0);if(on){q.setAttribute('cx',f(x+Math.cos(a)*(8+sx*E.out(p))));q.setAttribute('cy',f(y+Math.sin(a)*(5+12*E.out(p))-6*p));q.setAttribute('r',f(3+8*p))}}};

 const DRAW=[
 (u,now,w)=>{/* set up */
  record('a1',-128,u,TAPS[0],w(3.2));
  const hx=68+1.5*w(4),hy=254+1.5*w(3);place(e('vane'),hx,hy,2*w(5));set('fan','transform',`translate(0 -6) rotate(${f(now*340%360)})`);
  pose('a2',{hip:[98,317],lean:-2,head:4,hf:[hx,hy+18],hb:[86,328+w(3)],ff:[87,GY],fb:[111,GY-2]});
  for(let i=0;i<3;i++){const p=(now/3.6+i/3)%1;place(e('wind'+i),170-150*p,214+i*26);set('wind'+i,'opacity',f(6*Math.sin(Math.PI*p))/10)}
  const a=clamp((u-2)/.5)*clamp((11.6-u)/.4);set('lw','opacity',f(a*10)/10)},
 (u,now,w)=>{/* water contact */
  const on=clamp((u-1.2)*3)*clamp((8-u)*3),wet=clamp((u-2)*3)*clamp((8-u)*3),y=2*w(.21);
  set('belt','stroke-dashoffset',f(-now*26%12));set('water','opacity',f(wet*10)/10);set('water','stroke-dashoffset',f(-now*60%19));set('meter','d',`M66 179h${f(42*clamp((u-2)/6)*clamp((11.8-u)*2))}v7H66z`);
  set('dry','opacity',on);set('dry','d',`M-38 203H-20L${f(-22+y)} 226H${f(-38+y)}z`);set('wet','opacity',f(wet*8)/10);set('wet','d',`M-24 203H-17L${f(-21-y)} 226H${f(-26-y)}z`);
  for(let i=0;i<8;i++){const p=((now+i/8*1.5)%1.5)/1.5;set('du'+i,'opacity',f(4.5*(1-p)*on)/10);set('du'+i,'cx',f(-32+(i%2?1:-1)*(10+p*(14+i*2.4))));set('du'+i,'cy',f(222-p*(14+i%4*7)));set('du'+i,'r',f(3+p*9))}
  set('dm1','transform',`translate(${f(now*22%92)} 0)`);
  const g=clamp((u-2)/.4)*clamp((11.6-u)/.4);set('wtag','opacity',f(g*10)/10);set('wtag','transform',`translate(0 ${f(6*(1-g))})`);
  record('b1',-158,u,TAPS[1],w(3.4))},
 (u,now,w)=>{/* truck */
  const x=K([[0,-146],[1.5,-104],[10,-104],[11.6,-146],[12,-146]],u),go=u<1.7||u>10,wr=x/27*57.3,pour=clamp((u-3.1)*2.4)*clamp((7.6-u)*3);
  place(e('tk'),x,go?.6*w(.23):0);for(const k of['x2','y2','z2'])set(k,'transform',`rotate(${f(-wr)})`);set('dm2','transform',`translate(${f(pour>0?92-now*30%92:now*22%92)} 0)`);
  set('slide','opacity',f(pour*10)/10);set('slide','stroke-dashoffset',f(-now*58%19));set('fall','opacity',f(pour*10)/10);const q=2*w(.23),cx=x+80;
  set('fall','d',`M${f(cx-6)} 324L${f(cx+6)} 330Q${f(cx+12+q)} 338 ${f(cx+11+q)} 354H${f(cx-11+q)}Q${f(cx-6)} 340 ${f(cx-6)} 324z`);
  const far=K([[0,-70],[3.4,-70],[7.8,96,'lin'],[12,96]],u);set('fill','d',quad(-90,far));const gone=1-clamp((u-11.2)/.6);set('fresh','opacity',f(gone*10)/10);
  const h=K([[0,0],[3.3,0],[4.4,20],[7.4,18],[9,2]],u);set('pile','opacity',h>1?1:0);set('pile','d',`M${f(cx-38)} 356Q${f(cx-16)} ${f(352-h*1.2)} ${f(cx+4)} ${f(352-h)}T${f(cx+46)} 358Q${f(cx)} 366 ${f(cx-38)} 356z`);
  const r=w(2.3),k=clamp((u-3.6)*2)*clamp((9.4-u)*2),T=along(4+16*r*k,.36);reach('c2',76,-r*k,[T[0],T[1]-3]);
  record('c1',164,u,TAPS[2],w(3),u<2?11:0)},
 (u,now,w)=>{/* slump: lift the cone, let it settle, measure */
  const up=K([[0,0],[.9,0],[1.9,30],[2.7,30],[3.2,30],[11,30],[11.8,0]],u),sx=K([[0,0],[1.9,0],[2.7,34],[11,34],[11.8,0]],u),low=K([[0,0],[1.9,0],[2.7,30],[11,30],[11.8,0]],u),sag=K([[0,0],[1.75,0],[3,1,'out'],[11,1],[11.7,0]],u);
  const mound=(s,y0)=>{const h=26*s*(1-.46*sag),b=13*s*(1+.42*sag),t=6.6*s*(1+.75*sag);return`M${f(-b)} ${y0}Q${f(-b*.92)} ${f(y0-h*.55)} ${f(-t)} ${f(y0-h*.95)}Q0 ${f(y0-h*1.06)} ${f(t)} ${f(y0-h*.93)}Q${f(b*.94)} ${f(y0-h*.5)} ${f(b)} ${y0}z`};
  set('sl','d',mound(1,392));set('cone','transform',`translate(${f(sx)} ${f(392-up+low)})`);set('sl','transform','translate(8 0)');
  set('lsl','d',mound(3.08,48));set('lsh','d',`M${f(-16-8*sag)} ${f(20+4*sag)}q8 -8 20 -5M${f(4+6*sag)} ${f(34+3*sag)}q8 -4 13 0`);set('lcone','transform',`translate(0 ${f(-K([[0,0],[.9,0],[2.3,150,'in'],[11,150],[11.8,0,'out']],u))})`);
  set('lrule','opacity',f(10*clamp((u-3.2)/.4)*clamp((10.8-u)/.3))/10);
  const hold=clamp((3-u)/.4)+clamp((u-10.8)/.4),h=clamp(hold),cy=392-up+low;
  pose('d2',{hip:[70+w(3),360],lean:-40,head:12,hf:[mix(16,sx+15,h),mix(362+w(2),cy-12,h)],hb:[mix(24,sx+22,h),mix(366,cy-16,h)],ff:[46,GY],fb:[114,GY-1]});
  set('needle','d',`M138 332L${f(138+11*Math.sin(.9*clamp((u-4)/1.2)*clamp((11-u))-.6+.05*w(.5)))} ${f(332-11*Math.cos(.9*clamp((u-4)/1.2)*clamp((11-u))-.6))}`);
  record('d1',-66,u,TAPS[3],w(3.2))},
 (u,now,w)=>{/* finishing */
  const b=w(4),x=-98+16*b,a=along(x,.12),c=along(x,.8);reach('e1',-216,b,blade('bl1',x,.46,.34,7));set('trk','d',`M${f(a[0]-90)} ${f(a[1])}L${f(c[0]-90)} ${f(c[1])}L${f(c[0]-4)} ${f(c[1])}L${f(a[0]-4)} ${f(a[1])}z`);
  const s=w(1.7),q=26+13*s;place(e('etl'),q,369,0);pose('e2',{hip:[-32+5*s,361],lean:43+4*s,head:-8,hf:[q-2,358],hb:[q+7,358],ff:[-8,GY],fb:[-76,GY-1]});
  const g=w(3.2,1);reach('e3',206,g,blade('bl2',122-16*g,.5,.3,6));F.e4.el.root.setAttribute('transform','translate(66 -11) scale(.8)');record('e4',0,u,TAPS[4],w(3.3),4)},
 (u,now,w)=>{/* specimens */
  const i=Math.min(5,Math.floor(Math.max(0,u-.6)/1.4)),v=u-.6-i*1.4,on=u>.6&&u<9.2,beam=on?Math.min(1,v*5)*clamp((1.15-v)*6):0,tx=SPX[i];
  for(let k=0;k<6;k++)set('hi'+k,'opacity',u<11.4&&u>.9+k*1.4?(k===i&&u<9.2?1:.45):0);
  set('scan','opacity',f(10*beam)/10);set('scan','d',`M-124 281L${tx-9} ${302}V${327}z`);const id='1-1A-'+(u>11.4?1:i+1);if(e('lid').textContent!==id){e('lid').textContent=id;const q=SPX[u>11.4?0:i];set('lb-l','d',`M-14 176L${q} 296`);set('lb-e','cx',q)}
  record('f1',-152,u,TAPS[5],w(3.2));
  const r=w(1.9);pose('f2',{hip:[128,319],lean:-14+r,head:-6,hf:[86+5*r,308],hb:[97+4*r,312+r],ff:[114,GY],fb:[142,GY-2]})},
 (u,now,w)=>{/* cure and close out */
  const v=w(3),v2=w(2.3,1),X1=240,c=[94+2*v,337+2*v2];
  set('bk1','d',`M${f(c[0])} ${f(c[1])}Q116 ${f(352+2*v)} 132 ${SF-2}V${SF+17}Q190 ${f(SF+20+v)} ${X1+4} ${SF+17}V${SF-3}L${X1+SD+5} ${SB-4}Q220 ${f(SB-8-v2)} 160 ${SB-3}Q130 ${f(SB+2+2*v)} ${f(c[0])} ${f(c[1])}z`);
  set('bk2','d',`M132 ${SF-2}H${X1+4}M174 ${SF+17}V${SF-2}L214 ${SB-5}M154 ${f(SF-34)}H${X1+24}M${f(c[0]+4)} ${f(c[1]+1)}Q128 ${f(336+v)} 156 ${SB+4}`);
  pose('g3',{hip:[44+2*v,323],lean:27+1.5*v,head:-6,hf:[93+2*v,336+2*v2],hb:[100+2*v,330+2*v2],ff:[60,GY],fb:[26,GY-2]});
  const s=w(3.7);place(e('rul'),-86,372+s);pose('g2',{hip:[-126+s,361],lean:40+s,head:-4,hf:[-87,348+s],hb:[-90,358+s],ff:[-104,GY],fb:[-168,GY-1]});
  for(let i=0;i<3;i++)set('pt'+i,'opacity',u>1.2+i*1.4&&u<11.5?1:.2);set('ldim','opacity',f(10*clamp((u-1.2)/.4)*clamp((11.6-u)/.4))/10);
  record('g1',-206,u,TAPS[6],w(3.2))},
 (u,now,w)=>{/* two independent ratings */
  const A=[3,2,3],B=[2,3,1];record('h1',-150,u,TAPS[7],w(3.3));record('h2',148,u,TAPS[7].map(t=>t+.7),w(3.9,1));
  for(let r=0;r<3;r++)for(const[k,v,o]of[['ra',A,0],['rb',B,.7]]){const p=clamp((u-1-r*1.6-o)/.25)*clamp((11.5-u)/.4);set(k+r,'opacity',f(p*10)/10);set(k+r,'cx',-14+v[r]*14)}},
 (u,now,w)=>{/* the lab: load, press, record */
  const sx=K([[0,1262],[.6,1262],[1.5,1205],[1.9,1192]],u),sy=K([[0,300],[.6,300],[1.5,296],[1.9,318]],u),held=u<2,pr=K([[0,0],[2.4,0],[3.4,24.5],[4.9,26,'lin'],[6.2,0]],u),hit=u-4.9,brk=hit>0,back=clamp((u-10.4)/.9),vis=u<9.8?1:u<11.2?0:clamp((u-11.2)/.5);
  const hx=u>11?1262:sx,hy=u>11?300:sy,h2=held||u>11;place(e('core'),hx,hy);set('core','opacity',f(vis*clamp((10.2-u)*3+(u>11?9:0))*10)/10);set('crack','opacity',brk&&u<11?1:0);
  const y=Math.min(25.5,pr);place(e('platen'),0,y);set('ram','d',`M1181 244h22v${f(y+12)}h-22z`);const ld=K([[0,0],[3.4,0],[4.9,1,'in'],[5,.05],[6.2,0]],u);set('read','d',`M1209 360L1214 ${f(360-3*ld)}L1219 ${f(360-7*ld)}L1224 ${f(360-10*ld)}L1229 ${f(360-12*ld)}`);
  puffs('pf',6,hit/1.1,1192,304,26);
  const rl=h2?0:smooth(clamp((u-2)/.6)),lk=[1254,305+1.2*w(2.4)],m=clamp((1262-hx)/70)*(1-rl);
  pose('i1',{hip:[1277-10*m,318],lean:-3-7*m,head:-2,hf:h2?[hx+7,hy-12]:[mix(hx+7,lk[0],rl),mix(hy-12,lk[1],rl)],hb:h2?[hx+4,hy-21]:[mix(hx+4,1262,rl),mix(hy-21,330,rl)],ff:[1264,GY],fb:[1290,GY-2]})},
 (u,now,w)=>{/* review */
  for(let i=0;i<3;i++){const p=clamp((u-1.6-i*1.8)/.6)*clamp((11.6-u)/.4),s=p<=0?0:1+.35*Math.sin(Math.PI*Math.min(1,p*1.25))*(1-p);set('ck'+i,'opacity',f(Math.min(1,p*3)));set('ck'+i,'transform',`translate(13 13) scale(${s.toFixed(3)}) translate(-13 -13)`);set('ba'+i,'width',f([168,140,156][i]*E.out(p)))}
  const ok=u>7.4&&u<11.6;if(cache.ok!==ok){cache.ok=ok;set('stc','fill',ok?'#BDEB73':'#EE9A63');e('stt').textContent=ok?'Approved':'In review'}
  const up=K([[0,0],[.9,0],[1.5,1],[6,1],[6.8,0]],u),row=clamp((u-1.6)/1.8,0,2),n=w(3.2);
  pose('j1',{hip:[-166+3*up,317],lean:2+3*up,head:-7*up,hf:[mix(-152,-122,up),mix(330,204+row*36,up)],hb:[-158,332],ff:[-154,GY],fb:[-178,GY-2]});
  const nod=2.5*Math.sin(TAU*now/1.3)*clamp((u-7)/.4)*clamp((9-u)/.4);pose('j2',{hip:[160,317],lean:-1+.6*n,head:4+nod,hf:[138,304+n],hb:[150,331],ff:[149,GY],fb:[171,GY-2]})}];

 let V=1200,HV=346,TOP=68,lastOn=-2;
 const api={svg,
  size(w,h,hv){if(!w||!h)return;HV=hv||346;TOP=414-HV;V=HV*w/h;if(V>WIDE-60){V=WIDE-60;HV=V*h/w;TOP=414-HV}svg.setAttribute('viewBox',`0 ${f(TOP)} ${f(V)} ${f(HV)}`);const s=e('shade');s.setAttribute('y',f(TOP));s.setAttribute('height',f(HV));s.setAttribute('width',f(V))},
  get V(){return V},
  /* cam: x at the middle of the picture. local(i): seconds into scene i. on: the scene being described, or -1 */
  render(cam,now,local,on=-1){
   const left=cam-V/2,w=(p,q=0)=>Math.sin(TAU*now/p+q),mod=(a,b)=>((a%b)+b)%b;
   place(e('sk'),-(now*2.4%700),0);place(e('L1'),-mod(left*.3,hillP),0);
   for(const[k,v,p,ps]of pcs){const o=mod(left*v,p);place(e(k),-o,0);for(const[x,q]of ps)shown(q,x+PIECE+60>o-20&&x-60<o+V+20)}
   place(e('world'),-left,0);
   for(let i=0;i<N;i++){const x=(i+.5)*STEP,q=x+Math.round((cam-x)/L)*L,g=e('sc'+i);if(!shown(g,q+440>left&&q-440<left+V))continue;place(g,q,0);DRAW[i](local(i),now,w)}
   sheen.setAttribute('gradientTransform',`translate(${f(-left*.35%380+9*w(7))} 0)`);bleed.setAttribute('gradientTransform',`translate(${f(14*w(6))} 0)`);
   if(o.fx)window.__obFx?.[o.fx]?.({now,left,top:TOP,hv:HV,sun:[150,176,1],still:on<0});/* light on top (scene-fx/fx.js) */
   if(on!==lastOn){lastOn=on;for(let i=0;i<N;i++){const a=i===on;set('tg'+i,'opacity',o.tags?(a?1:.78):0);set('ta'+i,'opacity',a?1:0);set('tx'+i,'fill',a?'#123B32':'#F7F7F2')}}}};
 return api}
return{mount,STEP,N,L,D,TAPS,x:i=>(i+.5)*STEP}})();
