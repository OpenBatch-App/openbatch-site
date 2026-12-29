/* 29R, two production routes (Technology), as it was before the redraw. Waits for an equipment check, like the scenes named in scene-kit/first.js.
   Plays once when reached, with pause and replay. The Technology page loads this in place of explain-scene/scene.js.
   Timing: Anime.js (MIT, start-scene/vendor/). Without it, or with reduced motion, the finished picture is shown.
   Illustration only: no quantities or times are drawn. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,'');
const TAU=2*Math.PI,GY=398,sh=80;
let seed=29;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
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
const grad=(id,c,v)=>`<linearGradient id="xs-${id}" ${v||'x1="0" y1=".25" x2="1" y2=".55"'}>${c.map((k,i)=>`<stop offset="${[0,.42,1][i]}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const G=k=>`url(#xs-${k})`;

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
const limbEls=(id,c)=>`<g id="xs-${id}"><path fill="${c[2]}"/><path fill="${c[1]}"/><path fill="${c[0]}" opacity=".6"/><path fill="none" stroke="${c[2]}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/></g>`;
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
 const hc=PAL[o.glove||o.skin],hand=n=>`<g id="xs-${id}${n}"><path d="M-3.6 -4.2Q2 -5.4 6 -3.6Q8.6 -1 7.4 2.6Q4 5.2 -2 4.4Q-5 0 -3.6 -4.2z" fill="${hc[1]}"/><path d="M-3 -4Q2 -5.2 5.6 -3.4Q3 -1.6 -3.6 -1.4z" fill="${hc[0]}"/><path d="M3.4 -1.6L7.6 -1M3.2 .8L7.4 1.4M-1 -3.4Q2.6 -1 2 2.4" stroke="${hc[2]}" stroke-width=".9" stroke-linecap="round" fill="none"/></g>`;
 const bc=PAL[o.boots||'boot'],tall=o.boots==='rubber',boot=n=>`<g id="xs-${id}${n}"><path d="${m(tall?'M-6.4 -24 L6.6 -24 L6 -9 Q14 -8 17 -3 L17 0 L-7 0 Q-8 -12 -6.4 -24z':'M-6 -13 L6 -13 L6.4 -8 Q14 -7.4 16.4 -3 L16.4 0 L-7 0 Q-7.6 -7 -6 -13z')}" fill="${bc[1]}"/><path d="${m(tall?'M-5.6 -23 L-1 -23 L-2 -4 L-6.4 -4z':'M-5.4 -12 L-1 -12 L-1.6 -4 L-6.2 -4z')}" fill="${bc[d>0?0:2]}" opacity=".75"/><path d="${m('M-7 -2.2 L17 -2.2 L17 1.4 L-7 1.4z')}" fill="#121715"/></g>`;
 FIG[id]={d,coat};
 return`<g id="xs-${id}"><path id="xs-${id}sh" d="M-16 -1Q30 -9 92 -1Q104 4 84 6Q20 9 -16 5z" fill="url(#xs-cast)"/>${limbEls(id+'ab',sl)}${hand('hb')}${boot('fb')}${limbEls(id+'lb',pants.map((c,i)=>pants[Math.min(2,i+1)]))}${boot('ff')}${limbEls(id+'lf',pants)}<g id="xs-${id}t">${torso}</g><g id="xs-${id}hd">${head}</g><g id="xs-${id}tool"></g>${limbEls(id+'af',sl)}${hand('hf')}</g>`}
const place=(e,x,y,r)=>e.setAttribute('transform',`translate(${f(x)} ${f(y)})${r?` rotate(${f(r)})`:''}`);
/* hip, lean and head angle, two hands and two feet, all in the figure's own space */
function pose(id,p){const F=FIG[id],d=F.d,e=F.el,hip=p.hip,ln=p.lean||0,at=(x,y)=>rot([x*d,y],hip,ln);
 const sf=at(3,-41),sb=at(-4,-41),nk=at(1.5,-47);
 place(e.t,hip[0],hip[1],ln);place(e.hd,nk[0],nk[1],ln*.45+(p.head||0));
 const arm=(s,h,g,k)=>{const[el,ha]=bend(s,h,28,27,-d);setLimb(g,[s,el,ha],[6.6,5.4,4]);const a=Math.atan2(ha[1]-el[1],ha[0]-el[0])*180/Math.PI;k.setAttribute('transform',`translate(${f(ha[0])} ${f(ha[1])}) rotate(${f(a)})${Math.abs(a)>90?' scale(1 -1)':''}`)};
 arm(sb,p.hb,e.ab,e.hbe);arm(sf,p.hf,e.af,e.hfe);
 const leg=(h,t,g,b)=>{const an=[t[0]-1*d,t[1]-10],[kn,a2]=bend(h,an,37,35,d);setLimb(g,[h,kn,a2],[8.6,7,5.4]);place(b,t[0],t[1],0)};
 leg(at(-3,2),p.fb,e.lb,e.fbe);leg(at(3,2),p.ff,e.lf,e.ffe);place(e.sh,(p.fb[0]+p.ff[0])/2,Math.max(p.fb[1],p.ff[1]),0)}

function firArt(h,c,trunk='#4A3B2C'){/* ragged boughs, lit on the left */
 let l='M0 '+-h,r='',lit='M0 '+-h;const n=9;for(let i=1;i<=n;i++){const y=-h+h*.93*i/n,w=h*.21*Math.pow(i/n,.85)*rr(.86,1.12);l+=`L${f(-w)} ${f(y+rr(1,4))}L${f(-w*.52)} ${f(y-1.5)}`;lit+=`L${f(-w*.96)} ${f(y+2)}L${f(-w*.42)} ${f(y-1)}`;r=`L${f(w*.5)} ${f(y-1.5)}L${f(w*rr(.88,1.1))} ${f(y+rr(1,4))}`+r}
 return`<path d="M-2.4 -10h4.8V2h-4.8z" fill="${trunk}"/><path d="${l}L0 ${f(-h*.05)}${r}z" fill="${c[1]}"/><path d="${lit}L${f(-h*.03)} ${f(-h*.07)}z" fill="${c[0]}"/>`}
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} ${s*.62})"><path d="M-70 14C-74 -2 -52 -12 -38 -8C-30 -26 -4 -30 8 -14C22 -24 46 -16 46 -2C64 -6 78 6 72 14z" fill="url(#xs-cloud)"/></g>`;
function sackPath(full){const h=sh*(.4+.6*full),b=5*full-6*(1-full),k=11*(1-full),y0=20,y1=y0+h,s=4*full+1;
 return{y1,body:`M-34 ${y0}Q0 ${f(y0-7)} 34 ${y0}Q${f(38+b)} ${f(y0+h*.5)} ${f(35-k)} ${f(y1-3)}Q0 ${f(y1+s)} ${f(-35+k)} ${f(y1-3)}Q${f(-38-b)} ${f(y0+h*.5)} -34 ${y0}z`,
  fold:`M-24 ${y0+1}Q${f(-28-3*full)} ${f(y0+h*.5)} ${f(-22+k*.6)} ${f(y1-4)}M23 ${y0}Q${f(29+3*full)} ${f(y0+h*.5)} ${f(22-k*.6)} ${f(y1-4)}M-12 ${f(y1-13*full-3)}Q0 ${f(y1-6*full-3)} 13 ${f(y1-12*full-3)}`}}
const wheel=(x,r)=>`<circle cx="${x}" cy="${GY-r}" r="${r}" fill="#171D1B"/><circle cx="${x}" cy="${GY-r}" r="${r-2.6}" fill="none" stroke="#3A4441" stroke-width="3"/><circle cx="${x}" cy="${GY-r}" r="${r*.52}" fill="${G('steel')}"/><circle cx="${x}" cy="${GY-r}" r="${r*.17}" fill="#3B4643"/>`;
const plant=`<path d="M764 394Q860 384 960 393Q972 401 940 404H764z" fill="url(#xs-cast)"/><path d="M766 352H902V362H766z" fill="#26302D"/><path d="M746 366h22v-5h-22z" fill="#3B4643"/><path d="M752 366v24h-5v5h15v-5h-5v-24z" fill="#59645F"/>${wheel(806,18)}${wheel(845,18)}<path d="M782 366q3 -10 14 -10h60q12 0 14 10" fill="none" stroke="#1C2321" stroke-width="4.6"/>
<g id="xs-pb"><path d="M780 226H876L858 272H798z" fill="${G('steel')}"/><path d="M876 226l8 -7L866 265l-8 7z" fill="#6C7976"/><path d="M780 226l8 -7h96l-8 7z" fill="#A08F6D"/><path d="M790 224q14 -11 32 -8t44 4l-3 5z" fill="#CDB98F"/><path d="M780 226l8 -7h96l-8 7z" fill="none" stroke="#F4F7F5" stroke-width="2.2"/><path d="M804 230l9 38M828 230v38M853 230l-9 38" stroke="#5E6A66" stroke-opacity=".5" stroke-width="1.6"/>
<path d="M766 272H896V353H766z" fill="${G('white')}"/><path d="M766 272l8 -7h130l-8 7z" fill="#FDFDF9"/><path d="M896 272l8 -7v80l-8 8z" fill="#98A19A"/><path d="M766 332H896V353H766z" fill="#A9AFA6" opacity=".5"/><path d="M766 288H896V293H766z" fill="#2F665C"/><path d="M808 272v81M852 272v81" stroke="#B3B8AE" stroke-width="1.5"/>${times(4,i=>`<path d="M816 ${304+i*5}h28" stroke="#A3A99F" stroke-width="2"/>`)}${logo(777,303,.2,'#2F665C')}
<path d="M862 300h26v30h-26z" fill="#1B2D28"/><path d="M866 304h18v11h-18z" fill="#0E211D"/><path d="M868 312l4 -4l4 2l5 -4" stroke="#BDEB73" stroke-width="1.6" fill="none"/><circle cx="870" cy="323" r="3" fill="#D65A40"/><circle id="xs-lamp2" cx="880" cy="323" r="3.6" fill="#BDEB73"/>
<path d="M892 334L944 276" stroke="#59645F" stroke-width="24" stroke-linecap="round"/><path d="M891 331L943 273" stroke="#AEB9B6" stroke-width="17" stroke-linecap="round"/><path d="M886 326L938 268" stroke="#F2F6F5" stroke-width="5" stroke-linecap="round"/><path d="M930 262h28v17h-28z" fill="#3B4643"/><path d="M936 279h20l-3 15h-14z" fill="#1C2321"/></g>`;
const store=`<path d="M746 396L790 390L800 402H746z" fill="url(#xs-cast)"/><path d="M684 284H748V398H684z" fill="${G('paint')}"/><path d="M684 284l7 -8h64l-7 8z" fill="#8DBDB2"/><path d="M748 284l7 -8v114l-7 8z" fill="#12332D"/><path d="M696 288v106M708 288v106M720 288v106M732 288v106" stroke="#12332D" stroke-opacity=".5" stroke-width="2"/>`;

/* ---------- shared drawing ---------- */
const DEFS=`${Object.entries(PAL).map(([k,c])=>grad(k,c)).join('')}
<linearGradient id="xs-sky" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="#7FAAB2"/><stop offset=".45" stop-color="#B4CDC8"/><stop offset="1" stop-color="#F6E3BC"/></linearGradient>
<linearGradient id="xs-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#FFF1D6" stop-opacity=".25"/></linearGradient>
<linearGradient id="xs-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86A79F"/><stop offset="1" stop-color="#C9D0B4"/></linearGradient>
<linearGradient id="xs-gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9A67F"/><stop offset=".3" stop-color="#B9AE90"/><stop offset="1" stop-color="#8F856F"/></linearGradient>
<linearGradient id="xs-cast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1C2A2A" stop-opacity=".5"/><stop offset="1" stop-color="#1C2A2A" stop-opacity="0"/></linearGradient>
<linearGradient id="xs-form" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFA269"/><stop offset="1" stop-color="#8F6638"/></linearGradient>
<linearGradient id="xs-slab" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#CDD2CC"/><stop offset="1" stop-color="#98A19C"/></linearGradient>
<linearGradient id="xs-water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9DCF2"/><stop offset="1" stop-color="#2F86B4"/></linearGradient>
<linearGradient id="xs-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFEF8"/><stop offset="1" stop-color="#ECEBDF"/></linearGradient>
<linearGradient id="xs-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C7A5E"/><stop offset="1" stop-color="#5F5140"/></linearGradient>`;
const drop=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14C5 -6 9 -1 9 5A9 9 0 0 1 -9 5C-9 -1 -5 -6 0 -14z" fill="url(#xs-water)"/>`;
const pill=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}"/>`;
const smooth=x=>x*x*(3-2*x);
const show=(e,o)=>{e.setAttribute('opacity',f(clamp(o)*100)/100);e.style.display=o<=0?'none':''};
const pop=(e,x,y,p)=>{show(e,p*3);e.setAttribute('transform',`translate(${x} ${y}) scale(${(p<=0?.01:p+.22*Math.sin(Math.PI*clamp(p))).toFixed(3)}) translate(${-x} ${-y})`)};
const wheelAt=(x,r)=>wheel(x,r).replaceAll(`cy="${GY-r}"`,`cy="${-r}"`);
const figAt=(id,x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
/* paint art into an svg under its own id prefix, and hand back the marked parts */
function mount(svg,p,art){const own=s=>s.replaceAll('xs-',p+'-');svg.innerHTML=own(`<defs>${DEFS}</defs>${art}`);const el={};
 for(const e of svg.querySelectorAll(`[id^="${p}-"]`))el[e.id.slice(p.length+1)]=e;return el}
const wire=(el,id)=>{const g=k=>el[id+k];FIG[id].el={root:el[id],t:g('t'),hd:g('hd'),ab:g('ab'),af:g('af'),lb:g('lb'),lf:g('lf'),hbe:g('hb'),hfe:g('hf'),fbe:g('fb'),ffe:g('ff'),sh:g('sh'),tool:g('tool')}};

/* ---------- 29R: water starts the clock ---------- */
const S0=330,S1=530,SK=26,SY=258,ST=236,quad=(a,b)=>`M${f(a)} ${SY}L${f(b)} ${SY}L${f(b+SK)} ${ST}L${f(a+SK)} ${ST}z`;
const scenery=dx=>`<rect width="720" height="270" fill="url(#xs-sky)"/>${cloud(120+dx,132,.5)}${cloud(610-dx,128,.42)}
<path d="M0 206Q90 160 190 190T400 176T600 188T720 170V240H0z" fill="url(#xs-hill)"/>${[24,186,214,250,470,498,560,704].map((x,i)=>`<g transform="translate(${x+dx/3} 214)">${firArt([54,40,62,46,44,60,42,56][i],['#5F8A6B','#35594A'])}</g>`).join('')}
<path d="M0 208H720V270H0z" fill="url(#xs-gnd)"/><path d="M0 226H720V242H0z" fill="#857A65" opacity=".5"/>`;
const slabArt=k=>`<path d="${quad(S0,S1)}" fill="#75694F"/>${times(16,()=>{const u=rnd();return`<circle cx="${f(rr(S0+6,S1-6)+SK*u)}" cy="${f(SY-3-(SY-ST-6)*u)}" r="${f(rr(1,2.2))}" fill="#A09376"/>`})}<path id="xs-${k}wet" fill="#7F8984"/><path id="xs-${k}fin" fill="url(#xs-slab)"/>
<path d="M${S0+SK} ${ST}H${S1+SK}" stroke="${PAL.wood[2]}" stroke-width="3"/><path d="M${S1} ${SY}L${S1+SK} ${ST}V${ST+5}L${S1} ${SY+8}z" fill="${PAL.wood[2]}"/><path d="M${S0-3} ${SY}H${S1}V${SY+8}H${S0-3}z" fill="url(#xs-form)"/><path d="M${S0-3} ${SY}H${S1}" stroke="#F0CD9A" stroke-width="1.6"/>`;
const mixer=`<path d="M-84 0Q0 -8 92 -1Q104 4 84 5H-84z" fill="url(#xs-cast)"/>
<path d="M-82 -24H76V-15H-82z" fill="#26302D"/>${wheelAt(-60,13)}${wheelAt(-30,13)}${wheelAt(56,13)}<path d="M-76 -20q4 -9 14 -9h36q10 0 13 9M40 -20q3 -9 16 -9t16 9" fill="none" stroke="#1C2321" stroke-width="3.4"/>
<path d="M36 -72Q36 -76 40 -76H60Q65 -76 68 -70L76 -48Q80 -47 80 -42V-20H36z" fill="${G('lime')}"/><path d="M53 -70H61L69 -50H53z" fill="#BFE3E6"/><path d="M53 -70h8l3 7l-9 12h-2z" fill="#fff" opacity=".5"/><path d="M36 -28H80" stroke="${PAL.lime[2]}" stroke-width="2"/><path d="M75 -36h5v7h-5z" fill="#FFF3CC"/><path d="M42 -48h6" stroke="${PAL.lime[2]}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-70 -24L-62 -62h6L-50 -24zM22 -24L26 -44h5L34 -24z" fill="#3B4643"/>
<g clip-path="url(#xs-drum)"><path d="M-80 -110H40V-24H-80z" fill="${G('white')}"/><g id="xs-stripe">${times(9,i=>`<path d="M${-118+i*24} -20Q${-100+i*24} -66 ${-82+i*24} -110h9Q${-91+i*24} -66 ${-109+i*24} -20z" fill="#2F665C"/>`)}</g><path d="M-80 -50Q-10 -30 40 -34V-20H-80z" fill="#173E37" opacity=".28"/><path d="M-70 -80Q-20 -100 24 -72" stroke="#fff" stroke-width="5" opacity=".55" fill="none"/></g>
<path d="M-90 -100H-60L-66 -84H-82z" fill="${G('steel')}"/><path d="M-90 -100h30" stroke="#fff" stroke-width="1.8"/><path d="M-82 -84L-86 -60h14l2 -14z" fill="#59645F"/>
<g id="xs-chute"><path d="M-78 -66L-128 -36L-125 -29L-73 -56z" fill="${G('steel')}"/><path d="M-78 -66L-128 -36" stroke="#fff" stroke-width="1.6"/></g>`;
const drumClip=`<clipPath id="xs-drum"><path d="M-72 -84L-54 -90C-22 -102 16 -88 32 -64C36 -46 26 -32 8 -30C-20 -28 -54 -46 -74 -68z"/></clipPath>`;
const silo=(x,w)=>`<path d="M${x} 82V124L${x+w/2-6} 142H${x+w/2+6}L${x+w} 124V82z" fill="${G('white')}"/><path d="M${x} 82Q${x+w/2} 62 ${x+w} 82z" fill="${G('paint')}"/><path d="M${x} 104H${x+w}" stroke="#A9AFA6" stroke-width="1.4"/><path d="M${x+w/2-6} 140h12v8h-12z" fill="#3B4643"/>`;
const batchPlant=`<path d="M12 238Q70 230 150 237Q160 242 130 243H12z" fill="url(#xs-cast)"/><path d="M14 118h7V238h-7zM126 118h7V238h-7z" fill="${G('steel')}"/><path d="M21 172L126 128" stroke="#8C9895" stroke-width="2"/>${silo(20,46)}${silo(78,46)}${logo(33,88,.13,'#2F665C')}${logo(91,88,.13,'#2F665C')}<path d="M10 122H138V128H10z" fill="${G('paint')}"/>`;
const flatbed=`<path d="M-88 0Q0 -8 92 -1Q104 4 84 5H-88z" fill="url(#xs-cast)"/><path d="M-84 -30H34V-22H-84z" fill="${G('steel')}"/><path d="M-84 -22H76V-15H-84z" fill="#26302D"/>${wheelAt(-60,13)}${wheelAt(-30,13)}${wheelAt(56,13)}
<path d="M36 -72Q36 -76 40 -76H60Q65 -76 68 -70L76 -48Q80 -47 80 -42V-20H36z" fill="${G('paint')}"/><path d="M53 -70H61L69 -50H53z" fill="#BFE3E6"/><path d="M53 -70h8l3 7l-9 12h-2z" fill="#fff" opacity=".5"/><path d="M75 -36h5v7h-5z" fill="#FFF3CC"/>${magnet(44,-47,17,1)}<path d="M36 -28H80" stroke="${PAL.paint[2]}" stroke-width="2"/>`;
const sk=sackPath(1),bag=(id,s)=>`<g id="xs-${id}"><g transform="scale(${s}) translate(0 -${f(sk.y1)})"><path d="M-30 21q-1 -13 7 -13q8 0 9 11M12 19q1 -11 9 -11q8 0 9 13" fill="none" stroke="#CDD0C5" stroke-width="4.4"/><path d="${sk.body}" fill="${G('white')}"/><path d="${sk.fold}" fill="none" stroke="#A9AEA3" stroke-width="1.5"/><path d="M-17 40h34v30h-34z" fill="#123B32"/>${logo(-11,44,.22)}</g></g>`;
const dial=(k,x,y)=>`<g transform="translate(${x} ${y})"><circle r="39" fill="#0E2F28"/><circle r="34" fill="#FFFEF8"/><path id="xs-${k}arc" fill="#9BD149"/>${times(12,i=>`<path d="M0 -33V${i%3?-29:-26}" stroke="#52635D" stroke-width="${i%3?1.6:2.6}" transform="rotate(${i*30})"/>`)}<path id="xs-${k}hand" d="M0 6V-25" stroke="#123B32" stroke-width="4" stroke-linecap="round"/><circle r="4.4" fill="#123B32"/></g>`;
const head=(k,t,w)=>`${pill(14,14,w,40,'#123B32')}${text(28,42,t,24,'#fff')}${dial(k,356,58)}<g id="xs-${k}no">${pill(404,38,150,40,'#FFFEF8')}${text(479,65.5,'Not started',23,'#52635D','text-anchor="middle"')}</g><g id="xs-${k}go">${pill(404,38,150,40,'#BDEB73')}${text(479,65.5,'Running',23,'#123B32','text-anchor="middle"')}</g>`;
const waterTag=(k,x,y)=>`<g id="xs-${k}tag">${pill(x,y,136,38,'#fff')}${drop(x+20,y+21,1)}${text(x+38,y+27,'Water in',22,'#1F5F82')}</g>`;
const HAT={hat:1,glove:'glove',boots:'rubber'};
const PL='translate(615 238) scale(-.78 .78) translate(-850 -398)';
const routes={n:'29R',aspect:'720/540',
 label:'Animated illustration of two production routes, each with its own clock. Ready-mix truck: water goes in at the plant, the clock starts there and keeps running during the drive to the pour. Mixed at the pour: materials travel by truck with the clock stopped, and it starts when water goes in at the mobile plant beside the slab. Both routes end with a crew placing and finishing. The clocks show order only, not measured times.',
 end:{wa:1,wb:1,ta:1,tb:1,drive:1,ca:14,cb:6,chute:1,fa:1,fb:1,pa:0,pb:0,fl:2,hoist:1,gone:1,wk:1},
 start:{wa:0,wb:0,ta:0,tb:0,drive:0,ca:0,cb:0,chute:0,fa:0,fb:0,pa:0,pb:0,fl:0,hoist:0,gone:0,wk:0},
 caps:[[0,'Two routes to the same slab. Neither clock has started'],[1500,'Ready-mix: water goes in at the plant, so the clock starts there'],[4200,'The ready-mix clock runs during the drive. The other load is only materials'],[9300,'Mixed at the pour: water goes in beside the slab, and that clock starts'],[12600,'Both crews place and finish. What differs is where the clock started']],
 build(svg){const lane=(k,y,art,clip)=>`<g transform="translate(0 ${y})" clip-path="url(#xs-lane)">${art}</g>`;
  const m=(id,o)=>`<g transform="translate(300 252) scale(.6)">${figure(id,1,{...HAT,...o})}</g>`;
  this.el=mount(svg,'xa',`<clipPath id="xs-lane"><path d="M0 0H720V270H0z"/></clipPath>${drumClip}
${lane('a',0,`${scenery(0)}${batchPlant}<g id="xs-truck">${mixer}</g><path id="xs-wa" fill="url(#xs-water)"/><path id="xs-poura" fill="#8F9792"/>${slabArt('a')}${m('r1',{skin:'s2',pants:'denim',beard:1,hair:'#17110E'})}${head('a','Ready-mix truck',222)}${waterTag('a',150,70)}`)}
${lane('b',270,`${scenery(30)}<g transform="translate(-478 -52) scale(.74)">${store.replaceAll('xs-cast','xs-cast')}</g><g transform="translate(110 240)">${bag('y1',.5)}</g><g id="xs-flat">${flatbed}</g><g id="xs-bed">${bag('b1',.5)}</g><path id="xs-boom" fill="none" stroke="#D9925E" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g id="xs-lift">${bag('b2',.5)}</g><g id="xs-mob"><g transform="${PL}">${plant}</g></g><path id="xs-wb" fill="url(#xs-water)"/><path id="xs-pourb" fill="#8F9792"/>${slabArt('b')}${m('r2',{skin:'s5',pants:'khaki',hair:'#6B4526'})}${head('b','Mixed at the pour',246)}${waterTag('b',570,60)}`)}
<path d="M0 270H720" stroke="#0E2F28" stroke-width="5"/>`);
  for(const id of['r1','r2']){wire(this.el,id);FIG[id].el.tool.innerHTML='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/><path fill="#E7EDEB" stroke="#6C7976" stroke-width="1.2"/>'}},
 draw(s){const e=this.el,tx=mix(145,618,s.drive),jig=s.drive>0&&s.drive<1?.7*Math.sin(s.drive*160):0;
  place(e.truck,tx,238+jig);e.stripe.setAttribute('transform',`translate(${f((s.ca*16)%24)} 0)`);
  e.chute.setAttribute('transform',`rotate(${f(mix(-50,0,s.chute))} -76 -62)`);
  const stream=(x,y0,y1,p,w)=>{if(p<=0||p>=1)return'';const a=mix(y0,y1,clamp(p*4)),b=mix(y0,y1,clamp(p*4-3));return`M${f(x-w)} ${f(b)}H${f(x+w)}L${f(x+w*.7)} ${f(a)}H${f(x-w*.7)}z`};
  e.wa.setAttribute('d',stream(72,148,146+0,0,4)+(s.wa>0&&s.wa<1?`M66 146h12l-2 ${f(8*clamp(s.wa*6))}h-8z`:''));
  e.wb.setAttribute('d',stream(664,60,112,s.wb,5));
  pop(e.atag,218,108,s.ta);pop(e.btag,638,98,s.tb);
  /* clocks: elapsed since water, in the same units on both */
  for(const k of['a','b']){const v=s['c'+k],a=Math.min(359,v*24)*Math.PI/180;e[k+'hand'].setAttribute('transform',`rotate(${f(v*24)})`);
   e[k+'arc'].setAttribute('d',v<=0?'M0 0':`M0 0V-34A34 34 0 ${a>Math.PI?1:0} 1 ${f(34*Math.sin(a))} ${f(-34*Math.cos(a))}z`);show(e[k+'no'],v>0?0:1);show(e[k+'go'],v>0?1:0)}
  /* flatbed: out to the pour, lifts one sack to the hopper, leaves behind the plant */
  const fx=s.fl<=1?mix(-110,470,s.fl):mix(470,860,s.fl-1);place(e.flat,fx,238);place(e.bed,fx-56,208);show(e.flat,s.gone>=1?0:1);show(e.bed,s.gone>=1?0:1);
  const base=[fx+22,206],h=s.hoist,p=[mix(fx-14,636,smooth(h)),mix(208,120,Math.sin(Math.min(1,h*1.35)*Math.PI/2))-34*Math.sin(Math.PI*h)],top=[p[0],p[1]-50];
  const[kn,en]=bend(base,h>=1?[fx-20,150]:top,92,92,-1);e.boom.setAttribute('d',`M${f(base[0])} ${f(base[1])}L${f(kn[0])} ${f(kn[1])}L${f(en[0])} ${f(en[1])}`);show(e.boom,s.gone>=1?0:1);
  place(e.lift,p[0],p[1]);show(e.lift,h>=1?0:1);
  place(e.mob,0,s.wb>0&&s.fb<1?.8*Math.sin(s.cb*60):0);
  /* concrete reaches the slab, then the float closes it from the far end */
  for(const k of['a','b']){const fl=s['f'+k],w=S1-(S1-S0)*fl,fin=clamp((s.wk-.12)/.88);e[k+'wet'].setAttribute('d',fl>0?quad(w,S1):'M0 0');e[k+'fin'].setAttribute('d',fin>0&&fl>=1?quad(mix(S1,S0,fin),S1):'M0 0')}
  const pour=(x,y,p)=>p<=0||p>=1?'M0 0':`M${x-5} ${y}h10l${f(3+Math.sin(p*70))} ${248-y}h-16z`;
  e.poura.setAttribute('d',pour(tx-124,206,s.pa));e.pourb.setAttribute('d',pour(542,156,s.pb));
  const on=s.wk>0&&s.wk<1,b=on?-Math.cos(TAU*s.wk*3):-1;
  for(const id of['r1','r2']){const c=[150+58*b*(on?1:0)-(on?0:40),-8],hd=[34+9*b,-104],P=[c[0]-2,c[1]-5],dx=hd[0]-P[0],dy=hd[1]-P[1],n=Math.hypot(dx,dy),pt=k=>[P[0]+dx/n*k,P[1]+dy/n*k],q=pt(n+34),t=FIG[id].el.tool.children;
   for(const i of[0,1])t[i].setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(q[0])} ${f(q[1])}`);t[2].setAttribute('d',`M${f(c[0]-20)} ${c[1]+9}L${f(c[0]+8)} ${c[1]-9}L${f(c[0]+20)} ${c[1]-9}L${f(c[0]-6)} ${c[1]+9}z`);
   pose(id,{hip:[2+6*b,-79],lean:8+6*b,head:4,hf:pt(n-8),hb:pt(n+18),ff:[22,0],fb:[-20,-2]})}},
 plan(tl){const T=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);
  T({wa:1},1900,1500,'linear');T({ta:1},450,1500);T({ca:14},14000,1500,'linear');
  T({drive:1},4000,4200,'inOutSine');T({fl:1},3600,4200,'inOutSine');T({hoist:1},1500,7800);
  T({chute:1},500,8300);T({pa:1},2300,8800,'linear');T({fa:1},2100,9000,'linear');
  T({wb:1},1700,9500,'linear');T({tb:1},450,9500);T({cb:6},6000,9500,'linear');T({fl:2},1700,9400,'inSine');T({gone:1},10,11200);
  T({pb:1},1700,10700,'linear');T({fb:1},1500,10900,'linear');T({wk:1},3000,12500,'linear')}};

/* ---------- players ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let lib;const anime=()=>lib||(lib=import(here+'../start-scene/vendor/anime.esm.min.js'));
const ICON={pause:'M2 1h3.5v12H2zM8.5 1H12v12H8.5z',play:'M3 1.5v11l9.5-5.5z',again:'M7 1.2V-1l4.2 3.4L7 5.8V3.4A3.9 3.9 0 1 0 10.9 7.3h2.2A6.1 6.1 0 1 1 7 1.2z'};
/* o: view to watch, button, start and end state, draw(state), plan(timeline), note(ms or null when finished).
   Players that share a group start by themselves one at a time, in order, and stop doing so once someone pauses one. */
function player(o){let tl=null,mode='wait',seen=false,near=false,going=false;const G=o.group;if(G)G.push(o);const s=o.s={...o.start};
 const paint=()=>o.draw(s),word={wait:'Play',run:'Pause',held:'Play',done:'Replay'};
 const mark=()=>{o.btn.hidden=false;o.btn.setAttribute('aria-label',`${word[mode]} animation${o.name?': '+o.name:''}`);const p=o.btn.querySelector('path');p.setAttribute('d',ICON[mode==='run'?'pause':mode==='done'?'again':'play']);if(o.word)o.word.textContent=word[mode]};
 const finish=()=>{Object.assign(s,o.end);paint();o.note(null);mode='done';going=false;mark();next()};
 /* a short wait, so cards that arrive together start in order */
 const next=()=>{if(!G)return;clearTimeout(G.t);G.t=setTimeout(()=>G.forEach(x=>x.auto()),200)};
 o.busy=()=>going&&seen;o.auto=()=>{if(mode==='wait'&&near&&!going&&!reduce.matches&&!(G&&(G.held||G.some(x=>x.busy()))))play()};
 const ready=()=>tl?Promise.resolve():anime().then(a=>{if(tl)return;Object.assign(s,o.start);tl=a.createTimeline({autoplay:false,onUpdate:t=>{paint();o.note(t.currentTime)},onComplete:finish});o.plan(tl)});
 const play=()=>{going=true;return ready().then(()=>{if(mode==='done'||mode==='wait'){tl.seek(0,true);Object.assign(s,o.start);paint();o.note(0);tl.restart()}else tl.resume();mode='run';mark();if(!seen)tl.pause()}).catch(()=>{finish();o.btn.hidden=true})};
 o.btn.addEventListener('click',()=>{if(mode==='run'){tl.pause();mode='held';going=false;if(G)G.held=true;mark()}else{seen=true;play()}});
 if(reduce.matches||!('IntersectionObserver'in window))finish();else{paint();o.note(0);mark()}
 if('IntersectionObserver'in window){
  new IntersectionObserver((es,io)=>{if(es.some(x=>x.isIntersecting)){io.disconnect();if(!reduce.matches)ready().catch(()=>{finish();o.btn.hidden=true})}},{rootMargin:'700px'}).observe(o.view);
  new IntersectionObserver(es=>{const r=es[es.length-1];seen=r.isIntersecting;near=r.intersectionRatio>=.55;if(mode==='run'&&tl)seen?tl.resume():tl.pause();G?next():o.auto()},{threshold:[0,.55]}).observe(o.view)}
 reduce.addEventListener('change',()=>{if(reduce.matches){if(tl)tl.pause();finish()}});
 addEventListener('beforeprint',()=>{if(tl)tl.pause();if(mode!=='done')finish()})}

/* stages-scene/ uses the same player */
window.__obPlayer=player;

const BTN='<button class="pausebtn" type="button" hidden aria-label="Play animation"><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg></button>';
for(const sc of[routes]){const still=document.querySelector(`[data-explain="${sc.n}"] .obfig .obfig-btn`);if(!still)continue;
 const box=document.createElement('div');box.className='hs xs';box.innerHTML=`<div class="hs-view"><svg role="img" viewBox="0 0 720 540"></svg></div><div class="hs-cap"><p><span></span><small>Illustration</small></p>${BTN}</div>`;
 const svg=box.querySelector('svg'),cap=box.querySelector('.hs-cap span');svg.setAttribute('aria-label',sc.label);sc.build(svg);still.replaceWith(box);
 let was=-1;sc.view=box.querySelector('.hs-view');sc.btn=box.querySelector('.pausebtn');
 sc.note=t=>{const i=t===null?sc.caps.length-1:sc.caps.reduce((a,c,k)=>t>=c[0]?k:a,0);if(i!==was){was=i;cap.textContent=sc.caps[i][1]}};
 player(sc)}

})();
