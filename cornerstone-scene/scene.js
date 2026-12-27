/* Home page, "Foundational organizations": one pour passes through the four organizations, left to right, in a 16 s loop.
   Cement is lifted into the plant, the plant fills a buggy, the buggy feeds the crew placing the slab, and finishers follow.
   The stones that carry the logos drop into place under it first, then the work lights come on one after another.
   Wide screens see the whole scene; on narrower ones the view follows the concrete. Choosing a stone jumps to its part.
   The logos are never drawn, recoloured or moved by themselves: they are plain images on the stones (src/js/site.js).
   Figures and colours come from home-scene/scene.js, the plant and buggy from capacity-scene/scene.js; the stones and lights are timed
   with Anime.js 5 (MIT, start-scene/vendor/) and light and dust are added by scene-fx/fx.js. An illustration: no quantities or results. */
(()=>{
const K=window.__obKit,root=document.getElementById('csScene'),home=document.querySelector('#homeScene defs');if(!K||!K.plant||!root||!home)return;
const src=document.currentScript.src,{PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.cs-view'),svg=view.querySelector('svg'),btn=view.querySelector('.pausebtn'),stones=[...root.querySelectorAll('.stone')];
const TAU=2*Math.PI,GY=398,W=1440,HV=340,BOT=436,LOOP=16,f=n=>Math.round(n*10)/10,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,smooth=x=>x*x*(3-2*x);
let seed=91;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
/* the kit's ids start hs-; this scene gets its own copy, with the landscape in early-morning colours */
const own=s=>s.replaceAll('hs-','cs-');
const ramp=(id,c)=>`<linearGradient id="cs-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`;
const kit=document.createElementNS('http://www.w3.org/2000/svg','defs');kit.innerHTML=own(home.innerHTML);
for(const k of['far','hill','mid','gnd'])kit.querySelector('#cs-'+k)?.remove();

/* ---------- cement: a bulk sack, and the lens that looks inside it ---------- */
/* origin at the hook; the straps meet there and the bag hangs below */
const bag=(id='')=>`<g ${id}><path d="M0 0L-22 28M0 0L-8 26M0 0L9 26M0 0L22 28" stroke="#C9A24E" stroke-width="2.2"/><path d="M-25 27Q-31 56 -24 87Q-23 91 -17 91H18Q24 91 25 87Q31 56 25 27Q0 33 -25 27z" fill="${G('white')}"/><path d="M-25 27Q0 21 25 27Q0 33 -25 27z" fill="#D9DBD2"/><path d="M-15 34Q-19 60 -14 86M14 34Q19 60 15 86M-4 36Q-6 50 -3 62" fill="none" stroke="#B9BEB4" stroke-width="1.5"/><path d="M-11 52H12V72H-11z" fill="#6F8E85"/><path d="M-7 58H8M-7 63H8M-7 67.4H2" stroke="#EDF0EC" stroke-width="1.6"/></g>`;
const LX=122,LY=196,LR=80,GRAINS=[[-46,-34,19],[8,-50,15],[48,-20,20],[-6,-2,17],[-54,20,15],[28,32,19],[-18,48,18],[62,34,12],[-22,-66,10],[60,-54,10]];
const poly=(r,n=8)=>{const a0=rnd()*TAU;return'M'+times(n,i=>{const a=a0+i/n*TAU,q=r*rr(.78,1.08);return`${i?'L':''}${f(Math.cos(a)*q)} ${f(Math.sin(a)*q)}`})+'z'};
const needles=[];GRAINS.forEach(([x,y,r],g)=>{const n=Math.round(r*1.25);for(let i=0;i<n;i++){const a=i/n*TAU+rr(-.16,.16),l=rr(12,27);needles.push([x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,Math.cos(a+rr(-.3,.3))*l,Math.sin(a+rr(-.3,.3))*l,rr(0,.45)])}});
const lens=`<path d="M${LX-52} ${LY+58}L46 338L${LX+18} ${LY+76}z" fill="#CFF39A" opacity=".2"/><circle cx="46" cy="338" r="4" fill="#BDEB73" stroke="#0E2F28" stroke-width="1.5"/>
<g transform="translate(${LX} ${LY})"><circle r="${LR+7}" fill="#071C1B" opacity=".45" cx="3" cy="5"/><circle r="${LR}" fill="url(#cs-lensbg)"/><g clip-path="url(#cs-lensc)"><g id="cs-ndl">${needles.map(n=>`<path stroke="${n[4]<.2?'#EAF7DB':n[4]<.34?'#BDEB73':'#86C4B4'}" stroke-width="${f(rr(1.1,2.3))}" stroke-linecap="round"/>`).join('')}</g>
${GRAINS.map(([x,y,r])=>`<g class="gr" transform="translate(${x} ${y})"><path d="${poly(r)}" fill="#B9C2BC" stroke="#EEF2EC" stroke-width="1.2"/><path d="${poly(r*.62,6)}" fill="#8D9993"/><path d="M${f(-r*.5)} ${f(-r*.35)}l${f(r*.5)} ${f(-r*.25)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>`).join('')}</g>
<path d="M-62 -34A71 71 0 0 1 -18 -68" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><circle r="${LR+2}" fill="none" stroke="#0E2F28" stroke-width="9"/><circle r="${LR+2}" fill="none" stroke="#BDEB73" stroke-width="4"/></g>`;

/* ---------- telehandler: origin on the ground under the rear axle ---------- */
const tyre=(id,x)=>`<g transform="translate(${x} -25)"><circle r="25" fill="#141A18"/><circle r="21" fill="none" stroke="#38423F" stroke-width="4" stroke-dasharray="6 4"/><g id="cs-${id}"><circle r="12.5" fill="${G('steel')}"/>${times(5,i=>`<circle cx="${f(8*Math.cos(i/5*TAU))}" cy="${f(8*Math.sin(i/5*TAU))}" r="1.7" fill="#4B5753"/>`)}</g></g>`;
const lift=`<path d="M-40 -2Q50 -12 150 -3Q162 3 130 6H-40z" fill="url(#cs-cast)"/><path d="M-34 -52H122V-26H-34z" fill="#26302D"/><path d="M-38 -74H30V-38H-38z" fill="url(#cs-amber)"/><path d="M-38 -73H30" stroke="#FFE0A6" stroke-width="2"/><path d="M-30 -64h26M-30 -58h26M-30 -52h26" stroke="#8E5517" stroke-width="2"/>
<path d="M84 -48H126V-32H84z" fill="url(#cs-amber)"/>${tyre('tw1',0)}${tyre('tw2',100)}`;
const cab=`<path d="M30 -30V-92Q30 -104 42 -104H66Q74 -104 76 -98L86 -58V-30z" fill="url(#cs-amber)"/><path d="M37 -62V-91Q37 -97 43 -97H64Q69 -97 70 -93L78 -62z" fill="url(#cs-glass)"/><path d="M48 -62C48 -74 52 -76 57 -76C54 -88 69 -88 67 -76L73 -62z" fill="#22312E" opacity=".62"/><path d="M52 -81Q61 -91 71 -81z" fill="#F1EFE6"/><path d="M42 -65L54 -95" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M34 -108h12v5h-12z" fill="#FFB43A"/>`;

/* ---------- slab, shared by placing and finishing ---------- */
const DX=726,SF=372,SB=306,SD=44,X0=850,X1=1396,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u],quad=(a,b)=>`M${f(a)} ${SF}L${f(b)} ${SF}L${f(b+SD)} ${SB}L${f(a+SD)} ${SB}z`;
const onSlab=(a,b)=>{const u=rnd();return[...along(rr(a,b),u),1-.45*u]};
const lumps=times(130,()=>{const[x,y,k]=onSlab(X0-20,1034),r=rr(3,8)*k;return`<path d="M${f(x-r)} ${f(y+r*.4)}Q${f(x-r*.6)} ${f(y-r*.7)} ${f(x)} ${f(y-r*.4)}T${f(x+r)} ${f(y+r*.4)}z" fill="${['#A9B1AC','#C3C9C3','#8A938E'][Math.floor(rnd()*3)]}"/>`});
const swirl=times(26,()=>{const[x,y,k]=onSlab(1040,X1-30),w=rr(26,60)*k;return`<path d="M${f(x-w/2)} ${f(y)}q${f(w/2)} ${f(-9*k)} ${f(w)} 0" fill="none" stroke="${rnd()<.6?'#E4E8E1':'#7E8782'}" stroke-width="${f(1+k*.6)}" stroke-linecap="round" opacity="${f(rr(.25,.5))}"/>`});
const slab=`<path d="${quad(X0,X1)}" fill="url(#cs-slab2)"/><g clip-path="url(#cs-slabq)"><g clip-path="url(#cs-ruffc)"><path d="${quad(X0-60,1060)}" fill="#8F9792"/>${lumps}</g>${swirl}<path id="cs-shine" d="${quad(X0-60,X1)}" fill="url(#cs-sheen2)"/><path id="cs-trk1" fill="#fff" opacity=".22"/><path id="cs-trk2" fill="#fff" opacity=".18"/></g><path id="cs-heap" fill="#8B938D"/><path id="cs-heap2" fill="#C3C9C3"/>
<path d="M${X0+SD} ${SB}H${X1+SD}" stroke="${PAL.wood[2]}" stroke-width="4"/><path d="M${X0+SD} ${SB-2}H${X1+SD}" stroke="${PAL.wood[0]}" stroke-width="1.8"/><path d="M${X1} ${SF}L${X1+SD} ${SB}v11L${X1} ${SF+15}z" fill="${PAL.wood[2]}"/>`;
const forms=`<path d="M${X0-4} ${SF}H${X1}V${SF+15}H${X0-4}z" fill="url(#cs-form)"/><path d="M${X0-4} ${SF}H${X1}" stroke="#F0CD9A" stroke-width="2"/>${times(6,i=>`<path d="M${X0+30+i*98} ${SF+2}h7v24h-7z" fill="${G('wood')}"/>`)}`;

/* ---------- landscape, before sunrise on the left and sunrise on the right ---------- */
const stars=times(64,()=>{const x=rr(0,1060);return`<circle cx="${f(x)}" cy="${f(rr(98,215))}" r="${f(rr(.5,1.5))}" fill="#fff" opacity="${f((1-x/1150)*rr(.3,.95))}"/>`});
const trees=[];for(let x=-20;x<1470;x+=rr(26,96))trees.push(`<g transform="translate(${f(x)} ${f(rr(306,312))})">${K.firArt(rr(46,118),x>1050?['#5F7F66','#2C4B40']:['#2F5A4E','#173B34'],'#1B2621')}</g>`);
const pebbles=times(170,()=>{const r=rr(.7,1.9);return`<ellipse cx="${f(rr(0,W))}" cy="${f(rr(334,430))}" rx="${f(r*1.5)}" ry="${f(r*.8)}" fill="${['#55594C','#B7AE94','#77725F'][Math.floor(rnd()*3)]}" opacity=".7"/>`});
/* work lights: where the lamp is, and the far corners of its beam */
const LAMPS=[[12,112,70,340],[704,112,390,690],[708,112,740,1070],[1432,112,1100,1400]];
const head=(x,y,d)=>`<path d="M${x} ${y-9}h${26*d}v18h${-26*d}z" fill="#33433F"/>`;
const mast=x=>`<path d="M${x-3} 118h6V322h-6z" fill="#5C6B66"/><path d="M${x-15} 326L${x} 292L${x+15} 326" fill="none" stroke="#5C6B66" stroke-width="4"/>`;
const who=(id,d,o)=>figure(id,d,o);
svg.innerHTML=`<defs>${kit.innerHTML}${ramp('far',['#6D8F93','#345A59'])}${ramp('hill',['#3C675F','#27504A'])}${ramp('gnd',['#6F7560','#4D5143'])}
<linearGradient id="cs-dawn" x1="0" y1=".1" x2="1" y2=".25"><stop offset="0" stop-color="#0C2B31"/><stop offset=".42" stop-color="#235057"/><stop offset=".72" stop-color="#7C9A93"/><stop offset="1" stop-color="#F0C98E"/></linearGradient>
<radialGradient id="cs-low"><stop offset="0" stop-color="#F9D9A2" stop-opacity=".8"/><stop offset="1" stop-color="#F6CE93" stop-opacity="0"/></radialGradient>
<linearGradient id="cs-amber" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#F6BE5A"/><stop offset=".5" stop-color="#DE9230"/><stop offset="1" stop-color="#A9641A"/></linearGradient>
<radialGradient id="cs-lensbg" cx=".4" cy=".35"><stop offset="0" stop-color="#2F7A73"/><stop offset="1" stop-color="#0D3A3B"/></radialGradient>
<linearGradient id="cs-slab2" gradientUnits="userSpaceOnUse" x1="${X0}" y1="0" x2="${X1}" y2="0"><stop offset="0" stop-color="#98A19C"/><stop offset="1" stop-color="#CDD2CA"/></linearGradient>
<linearGradient id="cs-sheen2" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="190" y2="52" spreadMethod="reflect"><stop offset=".3" stop-color="#FFF1CF" stop-opacity="0"/><stop offset=".78" stop-color="#FFF1CF" stop-opacity=".5"/><stop offset="1" stop-color="#FFF1CF" stop-opacity="0"/></linearGradient>
<linearGradient id="cs-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4C9" stop-opacity=".5"/><stop offset="1" stop-color="#FFF4C9" stop-opacity="0"/></linearGradient>
<radialGradient id="cs-flare"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#FFF6D2" stop-opacity=".9"/><stop offset="1" stop-color="#FFEFB8" stop-opacity="0"/></radialGradient>
<linearGradient id="cs-dark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#051816" stop-opacity="0"/><stop offset=".2" stop-color="#051816"/><stop offset=".8" stop-color="#051816"/><stop offset="1" stop-color="#051816" stop-opacity="0"/></linearGradient>
<clipPath id="cs-lensc"><circle r="${LR}"/></clipPath><clipPath id="cs-slabq"><path d="${quad(X0,X1)}"/></clipPath><clipPath id="cs-ruffc"><path id="cs-ruff"/></clipPath></defs>`+own(`
<g id="hs-cam"><path d="M0 90H${W}V330H0z" fill="url(#hs-dawn)"/>${stars}<ellipse cx="1330" cy="318" rx="640" ry="170" fill="url(#hs-low)"/><circle cx="1330" cy="236" r="190" fill="url(#hs-sun)" opacity=".75"/>
<g transform="translate(0 14)">${[0,700,1400].map(x=>`<g transform="translate(${x} 0)">${K.peaks}</g>`).join('')}</g>${[0,1,2].map(i=>`<g transform="translate(${i*K.hillP} 12)">${K.hills}</g>`).join('')}${trees.join('')}
<path d="M0 304H${W}V440H0z" fill="url(#hs-gnd)"/><path d="M0 390H${W}V412H0z" fill="#3E4237" opacity=".5"/>${pebbles}
${LAMPS.map(([x,y,a,b],i)=>`<path class="lit${i}" d="M${x} ${y}L${a} 404H${b}z" fill="url(#hs-beam)"/>`).join('')}${mast(6)}${mast(706)}${mast(1434)}${head(3,112,1)}${head(706,112,-1)}${head(706,112,1)}${head(1437,112,-1)}
<g transform="translate(46 300)">${bag()}</g>${lens}<g transform="translate(300 300)">${bag('id="hs-next"')}</g>
<g id="hs-plant" transform="translate(432 396) scale(.92)"><g id="hs-shake">${K.plant(0).replace(K.logo(11,-95,.2,'#2F665C'),'')}<path id="hs-belt" d="M121 -71L173 -129" stroke="#66736E" stroke-width="5" stroke-dasharray="5 7"/></g></g>
<path id="hs-powder" fill="#D9DBD2" opacity=".9"/>
<g id="hs-lift">${lift}</g><path id="hs-bm1" stroke="#A9641A" stroke-width="19" stroke-linecap="round"/><path id="hs-bm1b" stroke="#EDAF49" stroke-width="13" stroke-linecap="round"/><path id="hs-bm2" stroke="#33433F" stroke-width="11" stroke-linecap="round"/><path id="hs-bm2b" stroke="#7D8C87" stroke-width="4" stroke-linecap="round"/><g id="hs-cab">${cab}</g><g id="hs-load">${bag('id="hs-bagin"')}<circle r="4.5" fill="#33433F"/></g>
<path id="hs-stream" fill="#9DA59F"/>${who('ca',-1,{hat:1,skin:'s2',top:'teal',sleeve:'teal',pants:'khaki',glasses:1,hair:'#17110E'})}
${slab}${who('cr',-1,{hat:1,skin:'s3',boots:'rubber',glove:'glove',belt:1,hair:'#2A1C14'})}<path id="hs-rk" stroke="#EAF0EE" stroke-width="3" stroke-linecap="round"/><path id="hs-rk2" stroke="#26302D" stroke-width="5" stroke-linecap="round"/>
${who('c2',1,{skin:'s3',hat:1,boots:'rubber',glove:'glove',glasses:1})}${who('c5',1,{hat:1,skin:'s5',boots:'rubber',glove:'glove',cut:'long',hair:'#7A4A2A'})}<g id="hs-fl2"></g>
<path id="hs-edge" fill="#E9EFEC" stroke="#55625D" stroke-width="1"/>${who('c1',1,{skin:'s1',hat:1,boots:'rubber',glove:'glove',belt:1})}
<g id="hs-fl1"></g>${forms}${who('c4',1,{hat:1,skin:'s4',boots:'rubber',glove:'glove',belt:1,hair:'#15100E'})}
${who('c6',-1,{hat:1,skin:'s2',beard:1,sleeve:'navy',pants:'denim',hair:'#8A8780'})}
<g id="hs-walk">${who('co',1,{hat:1,skin:'s1',glove:'glove',pants:'navy',beard:1})}</g><g id="hs-bug">${K.buggy}</g><path id="hs-dump" fill="#9DA59F"/>
${times(30,()=>K.tuft(rr(0,W),rr(434,440),rr(.8,1.4),rnd()<.5?'#1D3B2D':'#28493A'))}
${LAMPS.map((l,i)=>`<rect class="dark${i}" x="${i*360-(i?72:200)}" y="90" width="${i%3?504:632}" height="350" fill="url(#hs-dark)"/>`).join('')}
${LAMPS.map(([x,y],i)=>`<circle class="lit${i}" cx="${x+[16,-14,14,-16][i]}" cy="${y}" r="46" fill="url(#hs-flare)"/>`).join('')}</g>`);
const el={};for(const e of svg.querySelectorAll('[id^=cs-]'))el[e.id.slice(3)]=e;
for(const id of['ca','cr','c1','c2','c4','c5','c6','co'])FIG[id].el={root:el[id],t:el[id+'t'],hd:el[id+'hd'],ab:el[id+'ab'],af:el[id+'af'],lb:el[id+'lb'],lf:el[id+'lf'],hbe:el[id+'hb'],hfe:el[id+'hf'],fbe:el[id+'fb'],ffe:el[id+'ff'],sh:el[id+'sh'],tool:el[id+'tool']};
const ndl=[...el.ndl.children],grains=[...svg.querySelectorAll('.gr')],lit=[0,1,2,3].map(i=>svg.querySelectorAll('.lit'+i)),dark=[0,1,2,3].map(i=>svg.querySelector('.dark'+i));
el.edge.before(el.fl2);for(const k of['fl1','fl2'])el[k].innerHTML='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/><path fill="#EDF1EE" stroke="#4B5753"/><path fill="#33433F"/>';

/* ---------- motion ---------- */
function at(k,t){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i],p=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*(b[2]==='lin'?p:smooth(p))}return k[k.length-1][1]}
const PART=[0,4.3,7.9,12];/* when the concrete reaches each organization */
const CAMX=[186,556,892,1250],STILL=[2.6,6.4,10.1,14];
const TRUCK=[[0,86],[1.3,86],[3.1,180],[5.3,180],[8,86]],TIPX=[[0,300],[1.3,300],[3.1,494],[5.3,494],[8,300]],TIPY=[[0,300],[.5,300],[2.6,140],[3.4,140],[5.3,140],[8,300]];
const BUG=[[0,606],[8.1,606],[9.3,768],[11.2,768],[13.2,606]],bugAt=t=>at(BUG,t);
const stream=(x,y0,y1,w,t)=>w<.3?'':`M${f(x-w)} ${y0}Q${f(x-w-1+Math.sin(t*19))} ${f((y0+y1)/2)} ${f(x-w*1.5)} ${y1}H${f(x+w*1.5)}Q${f(x+w+1+Math.sin(t*23))} ${f((y0+y1)/2)} ${f(x+w)} ${y0}z`;
const pulse=(t,a,b,e=.3)=>clamp((t-a)/e)*clamp((b-t)/e);
const S={l0:0,l1:0,l2:0,l3:0};/* work lights, 0 to 1 */
let V=W,HT=HV,left=0,clock=0,cur=-1;
function size(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;V=Math.min(W,HV*w/h);HT=V*h/w;left=clamp(CAMX[Math.max(0,cur)]-V/2,0,W-V)}
/* bull float: pushed out and drawn back along the slab. The figure stands at (ox, oy), drawn at scale k */
function floater(id,g,trk,now,o){const b=Math.sin(TAU*now/4.6+o.lag),bx=o.x+34*b,u=o.u,b1=along(bx,u-.3),b2=along(bx,u+.3),c=along(bx+5,u),k=o.k,T=(x,y)=>[(x-o.ox)/k,(y-o.oy)/k],q=g.children;
 q[2].setAttribute('d',`M${f(b1[0]-7)} ${f(b1[1])}L${f(b2[0]-5)} ${f(b2[1])}L${f(b2[0]+6)} ${f(b2[1]-2)}L${f(b1[0]+8)} ${f(b1[1]-3)}z`);q[3].setAttribute('d',`M${f(c[0]-7)} ${f(c[1]-1)}l12 -2l-2 -8l-8 1z`);
 trk.setAttribute('d',`M${f(b1[0]-90)} ${f(b1[1])}L${f(b2[0]-90)} ${f(b2[1])}L${f(b2[0]-4)} ${f(b2[1])}L${f(b1[0]-4)} ${f(b1[1])}z`);
 const h=[o.ox+(30+11*b)*k,o.oy+(-102-1.5*b)*k],P=[c[0]-2,c[1]-6],dx=h[0]-P[0],dy=h[1]-P[1],l=Math.hypot(dx,dy),A=n=>[P[0]+dx/l*n,P[1]+dy/l*n],e=A(l+52*k);
 for(const i of[0,1])q[i].setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(e[0])} ${f(e[1])}`);
 FIG[id].el.root.setAttribute('transform',`translate(${o.ox} ${o.oy}) scale(${k})`);
 pose(id,{hip:[7*b,-79+1.4*b*b],lean:9+6*b,head:4,hf:T(...A(l-8*k)),hb:T(...A(l+20*k)),ff:[22,0],fb:[-20,-2]})}
function render(t,now){
 const wave=(p,o=0)=>Math.sin(TAU*now/p+o);
 svg.setAttribute('viewBox',`${f(left)} ${f(BOT-HT)} ${f(V)} ${f(HT)}`);
 const on=[S.l0,S.l1,S.l2,S.l3];on.forEach((v,i)=>{const a=clamp(v);for(const e of lit[i])e.setAttribute('opacity',f(a*100)/100*(i===cur?1:.62));dark[i].setAttribute('opacity',f((1-a)*74)/100)});
 /* cement grains react with water and grow needles that lock together */
 const g=at([[0,0],[.3,0],[4.4,1,'lin'],[14.9,1],[15.8,0]],t);
 needles.forEach((n,i)=>{const p=clamp((g*1.45-n[4])/1),e=ndl[i];e.setAttribute('d',p>.02?`M${f(n[0])} ${f(n[1])}l${f(n[2]*p)} ${f(n[3]*p)}`:'')});
 GRAINS.forEach(([x,y],i)=>grains[i].setAttribute('transform',`translate(${f(x+1.6*wave(5,i*2))} ${f(y+1.6*wave(6,i*3))}) rotate(${f(3*wave(9,i))})`));
 /* telehandler */
 const tx=at(TRUCK,t),px=at(TIPX,t),py=at(TIPY,t),piv=[tx-24,320],dx=px-piv[0],dy=py-piv[1],l=Math.hypot(dx,dy),B=q=>`${f(piv[0]+dx*q)} ${f(piv[1]+dy*q)}`,drop=at([[0,0],[3.5,0],[4.9,1],[16,1]],t),mid=Math.min(.86,205/l);
 place(el.lift,tx,GY);place(el.cab,tx,GY);for(const k of['tw1','tw2'])el[k].setAttribute('transform',`rotate(${f(tx/25*57.3%360)})`);
 for(const k of['bm1','bm1b'])el[k].setAttribute('d',`M${B(0)}L${B(mid)}`);for(const k of['bm2','bm2b'])el[k].setAttribute('d',`M${B(mid)}L${B(1)}`);
 const sway=(t>.6&&t<8?3.2:0)*wave(1.9)*clamp((t-.6)/1)*clamp((8-t)/1);place(el.load,px,py,sway);
 /* the bag empties into the hopper and goes back flat; the next one is already standing there */
 el.bagin.setAttribute('transform',`scale(${f((1-.62*drop)*100)/100} ${f((1-.12*drop)*100)/100})`);el.bagin.setAttribute('opacity',clamp((8.2-t)/.5)||(t<1?1:0));el.next.setAttribute('opacity',t<8?0:clamp((t-8)/1.2));if(t<.05)el.bagin.setAttribute('opacity',1);
 el.powder.setAttribute('d',stream(px,Math.round(py+88-10*drop),240,8*pulse(t,3.5,4.9),now));
 /* plant and buggy */
 const run=pulse(t,3.9,8,.5);el.shake.setAttribute('transform',`translate(${f(.9*run*Math.sin(now*47))} ${f(.7*run*Math.sin(now*61))})`);el.belt.setAttribute('stroke-dashoffset',f(-now*34*(run>0?1:0)));
 const fill=pulse(t,5.4,7.8,.25);el.stream.setAttribute('d',stream(597,304,326,5*fill,now));
 const b=bugAt(t),go=(bugAt(Math.min(LOOP,t+.04))-bugAt(Math.max(0,t-.04)))/.08,tip=at([[0,0],[9.3,0],[9.9,50],[10.7,50],[11.2,0]],t),ld=t<5.4?0:t<9.7?clamp((t-5.4)/2.3):clamp((10.6-t)/.9);
 el.bug.setAttribute('transform',`translate(${f(b)} ${f(GY+(Math.abs(go)>8?.6*Math.sin(now*40):0))}) scale(.8)`);el.tread.setAttribute('stroke-dashoffset',f(-b*1.25));el.tub.setAttribute('transform',`rotate(${f(tip)} 46 -50)`);el.ld.setAttribute('transform',`translate(0 ${f(24*(1-ld))})`);
 const dp=pulse(t,9.75,10.7,.2);el.dump.setAttribute('d',dp>.05?`M${f(b+50)} 341Q${f(b+66)} 336 ${f(b+76)} 344Q${f(b+86)} 352 ${f(b+80+8*dp)} 366H${f(b+88-14*dp)}Q${f(b+72)} 352 ${f(b+50)} 348z`:'');
 const h=at([[0,0],[9.8,0],[10.7,1],[13,0]],t);el.heap.setAttribute('d',h>.02?`M${f(858-6*h)} 366Q${f(868)} ${f(364-32*h)} ${f(892)} ${f(362-34*h)}T${f(926+8*h)} 366z`:'');el.heap2.setAttribute('d',h>.02?`M${f(866)} ${f(360-8*h)}Q${f(876)} ${f(360-26*h)} ${f(893)} ${f(361-31*h)}Q${f(886)} ${f(361-12*h)} ${f(866)} ${f(360-8*h)}z`:'');
 /* the buggy operator walks behind it, and backs up with it */
 {const s=Math.abs(go)>8?1:0,ph=b/15,x=b-66,k=.8,step=q=>[24*Math.sin(q)*s,GY-7*Math.max(0,Math.cos(q)*Math.sign(go||1))*s];el.walk.setAttribute('transform',`translate(${f(x)} ${f(GY-GY*k)}) scale(${k})`);
  const p1=step(ph),p2=step(ph+Math.PI);pose('co',{hip:[0,319-1.5*Math.abs(Math.cos(ph))*s],lean:5,head:2+wave(4),hf:[26,302],hb:[22,306],ff:s?p1:[9,GY],fb:s?p2:[-11,GY-1]})}
 /* plant attendant checks the panel while the plant runs */
 {const k=.74;FIG.ca.el.root.setAttribute('transform',`translate(676 ${f(334-GY*k)}) scale(${k})`);const up=pulse(t,4,8,.6);pose('ca',{hip:[0,318],lean:mix(0,3,up),head:mix(2,-3,up)+wave(5),hf:[mix(-10,-34,up),mix(334,mix(286,280,.5+.5*wave(1.1)),up)],hb:[9,330],ff:[-11,GY],fb:[10,GY-1]})}
 /* raking the load out */
 {const r=wave(1.7),k=.86,ox=946,oy=352;FIG.cr.el.root.setAttribute('transform',`translate(${ox} ${oy}) scale(${k})`);const tx2=886+17*r,ty=351,hx=ox-24+5*r,hy=oy-72,gx=ox+6+5*r,gy=oy-90,T=(x,y)=>[(x-ox)/k,(y-oy)/k];
  el.rk.setAttribute('d',`M${f(gx+12)} ${f(gy-10)}L${f(tx2)} ${ty}`);el.rk2.setAttribute('d',`M${f(tx2-9)} ${ty+3}L${f(tx2+9)} ${ty-3}`);
  pose('cr',{hip:[3*r,-78],lean:14+4*r,head:8,hf:T(hx,hy),hb:T(gx,gy),ff:[-16,0],fb:[16,-2]})}
 /* strike-off: two masons draw the straightedge along the forms with a short sawing stroke */
 {const s=wave(6),sx=284+10*s,saw=2.6*wave(.9),A=along(DX+sx+saw,-.06),E=along(DX+sx+saw,1.05);
  el.edge.setAttribute('d',`M${f(A[0]-4)} ${f(A[1]-1)}L${f(E[0]-3)} ${f(E[1]-1)}L${f(E[0]+3)} ${f(E[1]-6)}L${f(A[0]+4)} ${f(A[1]-8)}L${f(A[0]+4)} ${f(A[1]-2)}z`);el.ruff.setAttribute('d',quad(X0-60,DX+sx));
  pose('c1',{hip:[DX+sx*.6+66+1.4*wave(.9),332+1.2*s],lean:56+1.6*wave(.9),head:-16,hf:[A[0]+1,A[1]-9],hb:[A[0]+9,A[1]-15],ff:[DX+249,GY],fb:[DX+212,GY-2]});
  const k=.8,o=[E[0]-36-10*s,SB-1],T=(x,y)=>[(x-o[0])/k,(y-o[1])/k];FIG.c2.el.root.setAttribute('transform',`translate(${f(o[0])} ${o[1]}) scale(${k})`);
  pose('c2',{hip:[-1+1.4*wave(.9),-64],lean:54+1.6*wave(.9),head:-14,hf:T(E[0],E[1]-6),hb:T(E[0]-8,E[1]-9),ff:[10,0],fb:[-24,-1]})}
 /* two finishers, the second following the first a moment later, while the instructor points and nods */
 floater('c4',el.fl1,el.trk1,now,{x:1262,u:.3,ox:1118,oy:GY,k:1,lag:0});floater('c5',el.fl2,el.trk2,now,{x:1316,u:.74,ox:1204,oy:SB,k:.8,lag:-.75});
 {const p=.5+.5*wave(7.3),q=smooth(clamp(p*2-.5));pose('c6',{hip:[1408,319],lean:-1+2*q,head:3+3*wave(1.6)*(1-q),hf:[mix(1388,1366,q),mix(326,284+3*wave(1.2),q)],hb:[1417,322],ff:[1398,GY],fb:[1420,GY-1]})}
 sheen.setAttribute('gradientTransform',`translate(${f(26*wave(7))} 0)`);
 window.__obFx?.cornerstone?.({t,now,left,top:BOT-HT,hv:HT,sun:[1330-left,236,.8*clamp((left+V-900)/500)],at:bugAt,lights:on,still:reduce.matches})}
const sheen=el.sheen2;

/* ---------- which organization has the concrete ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let A=null,seen=false,held=false,entered=false,started=false,raf=0,last=0;
function focus(i){if(i===cur)return;cur=i;stones.forEach((s,n)=>{s.classList.toggle('on',n===i);s.setAttribute('aria-pressed',n===i)})}
function step(dt){const t=clock%LOOP;let i=0;PART.forEach((p,n)=>{if(t>=p)i=n});focus(i);
 const goal=clamp(CAMX[cur]-V/2,0,W-V);left+=(goal-left)*(1-Math.exp(-dt*2.6))}
function tick(n){const dt=Math.min(.1,(n-last)/1000);last=n;clock+=dt;step(dt);render(clock%LOOP,clock);raf=requestAnimationFrame(tick)}
function still(){left=clamp(CAMX[Math.max(0,cur)]-V/2,0,W-V);render(clock%LOOP,clock)}
function run(){cancelAnimationFrame(raf);raf=0;const on=started&&seen&&!held&&!document.hidden&&!reduce.matches;if(on){last=performance.now();raf=requestAnimationFrame(tick)}else still();
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
/* the finished picture: every light on */
function show(i){for(const k in S)S[k]=1;clock=STILL[i];focus(i);run()}
stones.forEach((s,i)=>s.addEventListener('click',()=>{if(held||reduce.matches||!started)show(i);else{const t=PART[i]+.05;clock=Math.floor(clock/LOOP)*LOOP+t;focus(i)}}));
btn.addEventListener('click',()=>{held=!held;run()});

/* ---------- entrance: the stones drop in and knock the scene, then the lights come on ---------- */
function enter(){if(entered||started)return;entered=true;root.classList.remove('wait');
 if(!A){started=true;show(3);return}
 const wide=getComputedStyle(root.querySelector('.stones')).gridTemplateColumns.split(' ').length>2,tl=A.createTimeline({onComplete:()=>stones.forEach(s=>{s.style.transform='';s.style.opacity=''})});
 stones.forEach((s,i)=>{const at=i*170,far=wide?-300:-120;A.utils.set(s,{y:far,opacity:0});tl.add(s,{opacity:{to:1,duration:120},y:[{to:0,duration:430,ease:'in(2.4)'},{to:-9,duration:90,ease:'out(2)'},{to:0,duration:110,ease:'in(2)'}]},at);
  tl.add(s.querySelector('.puff'),{opacity:[{to:.85,duration:40},{to:0,duration:760,ease:'out(2)'}],scaleX:[.5,1.25],scaleY:[.4,1.5],ease:'out(3)',duration:800},at+430);
  tl.add(svg,{y:[{to:5,duration:45},{to:-2,duration:70},{to:0,duration:90}]},at+430)});
 /* each lamp flickers once as it starts */
 [0,1,2,3].forEach(i=>tl.add(S,{['l'+i]:[{to:.8,duration:70},{to:.15,duration:90},{to:1,duration:460,ease:'out(3)'}]},1150+i*520));
 tl.call(()=>{started=true;run()},1100)}
root.classList.add('ready');
addEventListener('beforeprint',()=>{started=true;root.classList.remove('wait');show(3)});
reduce.addEventListener('change',()=>{root.classList.remove('wait');started=true;if(reduce.matches)show(Math.max(0,cur));else run()});
document.addEventListener('visibilitychange',run);new ResizeObserver(()=>{size();if(!raf)still()}).observe(view);
size();cur=0;stones[0].classList.add('on');stones[0].setAttribute('aria-pressed','true');
if(reduce.matches||!('IntersectionObserver'in window)){started=true;show(0)}
else{root.classList.add('wait');render(0,0);const lib=import(new URL('../start-scene/vendor/anime.esm.min.js',src)).then(m=>A=m).catch(()=>{});
 new IntersectionObserver((e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();lib.then(enter)},{threshold:.35}).observe(view);
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.1}).observe(view)}
window.__obCornerstone={seek(t,lights=1){started=held=true;root.classList.remove('wait');if(lights)for(const k in S)S[k]=1;clock=t;let i=0;PART.forEach((p,n)=>{if(t%LOOP>=p)i=n});cur=-1;focus(i);run()},get t(){return clock}};
})();
