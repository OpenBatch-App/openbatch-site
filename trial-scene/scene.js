/* OpenMaterials, "From first questions to a field trial": a building cut open, one floor for each step. Ideas arrive as sacks at the top and
   ride down. Someone looks at each one on every floor; many go into the "Not yet" bin on the second, some on the third, and a few reach the
   last floor, where the result is shared. The button drops in another idea, and pressing a step drops one on that floor.
   Matter.js (material-lab/vendor/) moves the sacks; Rough Notation (people-scene/vendor/) draws the marks on the text.
   Figures, colours and trees come from home-scene/scene.js. Illustration only: how many sacks stop says nothing about real materials,
   so never add numbers. Reduced motion shows one still picture. */
(()=>{
const K=window.__obKit,B=window.__obBreak,root=document.getElementById('trialScene');if(!K||!B||!root)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),{PAL,G,FIG,figure,pose,place}=K,view=root.querySelector('.ft-view'),svg=view.querySelector('svg'),btn=view.querySelector('.pausebtn'),more=view.querySelector('.ft-add'),steps=[...root.querySelectorAll('.ft-steps>li')];
const TAU=2*Math.PI,GY=398,S=.66,W=620,FL=140,F=k=>130+FL*k,H=F(4)+60,DIR=[1,-1,1,-1,1],STOP=[330,330,330,330,330],BIN={1:150,2:482},HOLD=[1.7,1.7,3.3,1.7,1.7],TEST={start:0,touch:.35,peak:1.8,rest:2.4,clear:3},LEN=7.2;
const INK='#123B32',LIME='#BDEB73',f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*(3-2*p)},times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const words=(x,y,s,t,c='#fff',a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`,mid='text-anchor="middle"';
const tick=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="8" fill="${LIME}" stroke="${INK}" stroke-width="1.6"/><path d="M-3.6 .3L-1 3L3.8 -2.8" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;

/* ---------- the building ---------- */
const gap=k=>k===4?null:DIR[k]>0?[548,606]:[14,72];
const deck=k=>{const y=F(k),g=gap(k),[a,b]=!g?[14,606]:g[0]>300?[14,g[0]]:[g[1],606];return`<path d="M${a} ${y}H${b}v14H${a}z" fill="#22322E"/><path d="M${a} ${y}H${b}v4.5H${a}z" fill="#4E8272"/><path id="tr-belt${k}" d="M${a+4} ${y+2.2}H${b-4}" stroke="${LIME}" stroke-width="2" stroke-dasharray="5 9" opacity=".8"/>`};
const room=(k,art,fill)=>{const y=F(k)-FL+14;return`<g><path d="M14 ${y}H606V${F(k)+(k===4?0:14)}H14z" fill="${fill}"/><path d="M14 ${F(k)-22}H606V${F(k)+(k===4?0:14)}H14z" fill="${k===3?'#A8A088':'url(#tr-floor)'}"/>${art}</g>`};
const pane=(x,k,w=40)=>{const y=F(k)-108;return`<path d="M${x} ${y}h${w}v52h${-w}z" fill="url(#hs-sky)"/><path d="M${x} ${y+36}l${w*.3} -13l${w*.25} 8l${w*.45} -12v33h${-w}z" fill="#8FB0AC"/>${fir(x+w*.32,y+51,26,1)}${fir(x+w*.72,y+51,20,0)}<path d="M${x} ${y}h${w}v52h${-w}z" fill="none" stroke="#fff" stroke-width="4"/>`};
const board=(x,k,w,rows,id)=>{const y=F(k)-116,h=rows.length*18+8;return`<path d="M${x-2} ${y}h${w+7}v${h+6}h${-w-7}z" fill="#0E2F28" opacity=".16"/><path d="M${x-3} ${y-3}h${w+6}v${h+6}h${-w-6}z" fill="#1B2825"/><path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#FDFCF6"/>${rows.map((t,i)=>`${words(x+25,y+17.6+i*18,12.4,t,INK)}<circle cx="${x+13}" cy="${y+13+i*18}" r="6" fill="#fff" stroke="#A9B7B0" stroke-width="1.4"/><g id="tr-${id}${i}">${tick(x+13,y+13+i*18,.8)}</g>`).join('')}`};
const bin=(k)=>{const x=BIN[k],y=F(k);return[`<path d="M${x-35} ${y-33}h70v33h-70z" fill="#5E351B"/>`,`<path d="M${x-38} ${y-25}h76l-5 25h-66z" fill="${G('rust')}"/><path d="M${x-40} ${y-28}h80v5h-80z" fill="#7E4826"/>${words(x,y-7.5,13.5,'Not yet','#fff',mid)}`]};
const press=`<path d="M46 334h88v64h-88z" fill="${G('paint')}"/><path d="M46 334l6 -7h88l-6 7z" fill="#8DBDB2"/><path d="M134 334l6 -7v64l-6 7z" fill="#12332D"/><path d="M100 348h26v17h-26z" fill="#0E211D"/><path id="tr-read" stroke="${LIME}" stroke-width="2.4" fill="none"/><circle cx="106" cy="375" r="3.4" fill="#D65A40"/><circle cx="118" cy="375" r="3.4" fill="${LIME}"/><path d="M54 246h11v82h-11zM115 246h11v82h-11z" fill="${G('steel')}"/><path d="M46 220h88v30h-88z" fill="${G('paint')}"/><path d="M46 220l6 -7h88l-6 7z" fill="#8DBDB2"/><path d="M134 220l6 -7v30l-6 7z" fill="#12332D"/><path d="M68 320h44v8h-44z" fill="${G('steel')}"/><g transform="translate(90 320)">${K.cylinder()}<g id="tr-crack">${B.art(7.5,30)}</g></g><path id="tr-ram" fill="${G('steel')}"/><path id="tr-plat" d="M68 256h44v9h-44z" fill="${G('steel')}"/>`;
const slab=`<path d="M96 ${F(3)-6}L118 ${F(3)-27}H250L236 ${F(3)-6}z" fill="#B7BEB9"/><path id="tr-shine" d="M116 ${F(3)-12}H222M126 ${F(3)-18}H230" stroke="#EEF2ED" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="110" fill="none"/><path d="M94 ${F(3)-7}H236v6H94z" fill="${G('wood')}"/><path d="M236 ${F(3)-7}L250 ${F(3)-28}v6L236 ${F(3)-1}z" fill="${PAL.wood[2]}"/>`;
const report=(()=>{const y=F(4)-120,h=62;return`<path d="M274 ${y-3}h112v${h+6}h-112z" fill="#1B2825"/><path d="M277 ${y}h106v${h}h-106z" fill="#FDFCF6"/><path d="M277 ${y}h106v17h-106z" fill="${INK}"/>${words(330,y+13,12.4,'What happened','#fff',mid)}<path d="M288 ${y+28}H372M288 ${y+38}H358M288 ${y+48}H366" stroke="#DDE3DB" stroke-width="5" stroke-linecap="round"/><path id="tr-bars" d="M288 ${y+28}H372M288 ${y+38}H358M288 ${y+48}H366" stroke="#7FA947" stroke-width="5" stroke-linecap="round" stroke-dasharray="90" fill="none"/>`})();

/* ---------- people: [id, floor, x, direction, looks] ---------- */
const COAT={top:'coat',coat:1,sleeve:'coat'},CAST=[['fta',0,262,1,{skin:'s4',top:'navy',sleeve:'navy',pants:'khaki',glasses:1,hair:'#17110E'}],['ftb',0,404,-1,{skin:'s3',top:'rust',sleeve:'rust',cut:'long',hair:'#2A1C14'}],
 ['ftc',1,396,-1,{skin:'s2',...COAT,glasses:1,glove:'nitrile',cut:'long',hair:'#1A120E'}],['ftd',1,254,1,{skin:'s1',top:'teal',sleeve:'teal',pants:'denim',beard:1,hair:'#8A4F2A'}],
 ['fte',2,262,1,{skin:'s5',...COAT,pants:'navy',glasses:1,hair:'#9A9C98'}],['ftf',2,400,-1,{skin:'s4',...COAT,hair:'#17110E'}],
 ['ftg',3,276,-1,{skin:'s1',hat:1,sleeve:'navy',pants:'denim',boots:'rubber',belt:1,glove:'glove',hair:'#6B4526'}],['fth',3,408,-1,{skin:'s3',hat:1,sleeve:'teal',cut:'long',hair:'#1D1411'}],
 ['fti',4,236,1,{skin:'s4',hat:1,sleeve:'shirt',pants:'khaki',beard:1,hair:'#17110E'}],['ftj',4,424,-1,{skin:'s3',top:'rust',sleeve:'rust',cut:'long',hair:'#2A1C14'}],['ftk',4,474,-1,{skin:'s5',top:'navy',sleeve:'navy',pants:'khaki',glasses:1,hair:'#9A9C98'}],['ftl',4,528,-1,{skin:'s2',hat:1,sleeve:'denim',pants:'denim',hair:'#15100E'}]];
const crew=k=>`<g transform="translate(0 ${f(F(k)-3-GY*S)}) scale(${S})">${k===2?`<g transform="translate(${190/S-90} 0)">${press}</g>`:''}${k===3?'<g id="tr-float"></g>':''}${CAST.filter(c=>c[1]===k).map(c=>figure(c[0],c[3],c[4])).join('')}</g>`;
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="tk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#tk-');
const lg=(id,a,b,v)=>`<linearGradient id="tr-${id}" ${v}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const out=F(3),hill=`<clipPath id="tr-out"><path d="M14 ${out-FL+14}H606V${out-20}H14z"/></clipPath><g clip-path="url(#tr-out)"><path d="M14 ${out-FL+14}H606V${out}H14z" fill="url(#hs-sky)"/><circle cx="470" cy="${out-84}" r="70" fill="url(#hs-sun)"/><path d="M0 ${out-54}L70 ${out-96}L118 ${out-70}L176 ${out-108}L250 ${out-62}L330 ${out-100}L400 ${out-66}L470 ${out-92}L560 ${out-60}L620 ${out-84}V${out}H0z" fill="#8FB0AC"/><path d="M0 ${out-44}Q100 ${out-70} 210 ${out-46}T420 ${out-48}T620 ${out-52}V${out}H0z" fill="#7C9B84"/>${[[44,64],[74,46],[470,56],[500,78],[536,60],[574,82]].map(([x,h],i)=>fir(x,out-19,h,i)).join('')}</g>`;
svg.innerHTML=mine(`<defs>${lg('warm','#F6EFDD','#DDD9C6','x1="0" y1="0" x2="1" y2=".6"')}${lg('cool','#EEF3EC','#CBD9D2','x1="0" y1="0" x2="1" y2=".6"')}${lg('floor','#C2BEAB','#98957F','x1="0" y1="0" x2="0" y2="1"')}${kit}</defs>
<path d="M0 0H${W}V${H}H0z" fill="#22322E"/>
${room(0,pane(500,0)+board(76,0,122,['What it is','Where from','What it does','What’s tested'],'a'),'url(#tr-warm)')}
${room(1,pane(70,1)+board(446,1,104,['Safety','Variation','Standards'],'b'),'url(#tr-cool)')}
${room(2,pane(44,2)+pane(92,2,30)+pane(530,2,30),'url(#tr-cool)')}
${room(3,hill+slab,'#A8A088')}
${room(4,pane(60,4)+pane(118,4)+report,'url(#tr-warm)')}
${[0,1,2,3,4].map(crew).join('')}${[1,2].map(k=>bin(k)[0]).join('')}<g id="tr-inbin"></g>${[1,2].map(k=>bin(k)[1]).join('')}
${[0,1,2,3,4].map(deck).join('')}<g id="tr-sacks"></g>
<path d="M0 0h14v${H}h-14zM606 0h14v${H}h-14z" fill="${G('paint')}"/><path d="M0 0H26V7H0zM96 0H${W}V7H96z" fill="#22322E"/><path d="M0 ${F(4)+14}H${W}V${H}H0z" fill="#17211E"/>
${[0,1,2,3,4].map(k=>`<g transform="translate(${DIR[k]>0?586:34} ${F(k)-102})"><circle id="tr-n${k}" r="13" fill="${INK}" stroke="#fff" stroke-width="2"/><text id="tr-t${k}" y="5.4" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="15" fill="#fff">${k+1}</text></g>`).join('')}`);
const el={};svg.querySelectorAll('[id^="tr-"]').forEach(e=>el[e.id.slice(3)]=e);
for(const[id]of CAST){const q=k=>svg.querySelector('#hs-'+id+k);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild}
const clip=d=>mine(`<g transform="scale(${d} 1) rotate(-12)"><path d="M-4 -24h25v32h-25z" fill="#437778"/><path d="M-2 -21h21v27h-21z" fill="#fff"/><path d="M4 -26h9v5h-9z" fill="${G('steel')}"/><path d="M1 -15h15M1 -10h15M1 -5h10M1 0h13" stroke="#8FA097" stroke-width="1.6"/></g>`);
for(const[id,d]of[['fta',1],['ftd',1],['fte',1],['fth',-1]])FIG[id].el.tool.innerHTML=clip(d);
FIG.ftc.el.tool.innerHTML=`<path d="M-3 2L-15 12" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="-25" cy="21" r="14" fill="#fff" opacity=".35"/><circle cx="-25" cy="21" r="14" fill="none" stroke="${INK}" stroke-width="4"/>`;

/* ---------- people at work. b[k] is how far the look at a sack has got, 0 to 1, or 0 when nobody is there ---------- */
const show=(e,on)=>{e.style.display=on?'':'none'},hold=(id,h,r=0)=>place(FIG[id].el.tool,h[0],h[1],r);
const talk=(id,t,on)=>FIG[id].m.setAttribute('ry',f(on*Math.max(0,.8+.8*Math.sin(t*15)+.6*Math.sin(t*23+1))));
const stand=(id,x,o)=>{const d=FIG[id].d;pose(id,{hip:[x,311],lean:2*d,head:0,hf:[x+12*d,334],hb:[x+4*d,336],ff:[x+12*d,GY],fb:[x-11*d,GY-2],...o})};
const ticks=(k,n,p,bad)=>{for(let i=0;i<n;i++){const s=clamp((p*(n+.6)-i-.4)*3);show(el[k+i],s>.02&&!(bad&&i===n-1));el[k+i].setAttribute('opacity',f(s*10)/10)}};
function people(b,t,bad){const w=(p,o=0)=>Math.sin(TAU*t/p+o),up=k=>ease(b[k]*4)*ease((1-b[k])*4+.0001),X=x=>x/S;
 {const p=up(0),x=X(262),c=[x+32,306];hold('fta',c);stand('fta',x+.6*w(3.6),{lean:3,head:mix(0,9,p),hf:[c[0]+2+2.6*p*w(.36),c[1]-1],hb:[c[0]-5,c[1]+7]});const y=X(404);talk('ftb',t,p);stand('ftb',y+.6*w(3.1),{lean:-2-3*p,head:3*p*w(.8),hf:[mix(y-12,y-38,p),mix(334,300,p)+4*p*w(.9)],hb:[mix(y-4,y-22,p),mix(336,312,p)-3*p*w(1.1)]});ticks('a',4,b[0])}
 {const p=up(1),x=X(396),h=[mix(x-22,x-34,p),mix(318,328,p)];hold('ftc',h);stand('ftc',x-6*p,{lean:mix(-3,-20,p),head:mix(2,-8,p),hf:h,hb:[x-8,334]});const y=X(254),c=[y+30,306],wr=up(1);hold('ftd',c);stand('ftd',y+.6*w(3.4),{lean:3,head:mix(-1,8,wr)+3*w(5),hf:[c[0]+2+2.4*wr*w(.38),c[1]-1],hb:[c[0]-5,c[1]+7]});ticks('b',3,b[1],bad[1])}
 {const p=b[2]*HOLD[2],s=B.at(p,TEST),y=25*s.down;el.plat.setAttribute('transform',`translate(0 ${f(y)})`);el.ram.setAttribute('d',`M79 248h22v${f(8+y)}h-22z`);B.draw(el.crack.firstElementChild,s);el.read.setAttribute('d',B.trace(102.5,362,21,11,p,TEST));
  const x=X(262),c=[x+30,304],u=up(2);hold('fte',c);stand('fte',x,{lean:3,head:mix(-1,8,u),hf:[c[0]+2+2.4*u*w(.38),c[1]-1],hb:[c[0]-5,c[1]+7]});const z=X(400);stand('ftf',z+.6*w(3.8),{lean:-2-5*u,head:-6*u,hf:[mix(z-12,z-34,u),mix(334,318,u)],hb:[z-6,336]})}
 {const u=up(3),g=.5-.5*Math.cos(TAU*t/2.8),x=X(276),fx=mix(232,310,g),fy=374,h=[mix(x-36,x-20,g),mix(308,314,g)],h2=[h[0]+19,h[1]-9];el.float.innerHTML=`<path d="M${f(h2[0]+10)} ${f(h2[1]-5)}L${f(fx)} ${fy-3}" stroke="#6C7976" stroke-width="4" stroke-linecap="round"/><path d="M${f(fx-14)} ${fy+5}L${f(fx+2)} ${fy-9}H${f(fx+20)}L${f(fx+6)} ${fy+5}z" fill="#E3E9E6" stroke="#6C7976" stroke-width="1.6"/>`;
  pose('ftg',{hip:[mix(x-8,x,g),312],lean:mix(-11,-4,g),head:mix(2,-3,g),hf:h,hb:h2,ff:[x-18,GY],fb:[x+14,GY-2]});el.shine.setAttribute('stroke-dashoffset',f(110*g-55));
  const y=X(408),c=[y-30,305];hold('fth',c);stand('fth',y+.6*w(3.3),{lean:-3,head:mix(1,-9,u),hf:[c[0]-2+2.6*u*w(.36),c[1]-1],hb:[c[0]+5,c[1]+7]})}
 {const p=b[4],u=up(4),x=X(236);el.bars.setAttribute('stroke-dashoffset',f(90*(1-ease(p*1.8))));talk('fti',t,u);stand('fti',x+.6*w(3.7),{lean:2+3*u,head:-5*u,hf:[mix(x+12,x+42,u),mix(334,268,u)+3*u*w(1)],hb:[x+4,335]});
  [['ftj',424],['ftk',474],['ftl',528]].forEach(([id,a],i)=>{const q=X(a),cl=ease((p-.55)*5)*ease((1-p)*6);stand(id,q+.6*w(3.1+i*.4,i),{lean:-2,head:mix(0,-5,u)+2.5*u*w(.9+i*.13),hf:[mix(q-12,q-22+2.6*w(.3,i),cl),mix(334,300,cl)],hb:[mix(q-4,q-20-2.6*w(.3,i),cl),mix(336,302,cl)]})})}}

/* ---------- the sacks ---------- */
const TONE=[LIME,'#E9A06E','#8CC6E0','#F1D27A','#C7B6E6'],FATE=[4,1,2,1,4,1];/* the floor each one stops on: a repeating order, not a rate */
const bag=c=>mine(`<g transform="scale(.82) translate(0 21)"><path d="M-15 -39Q-18 -20 -15 -2Q-14 0 -11 0H11Q14 0 15 -2Q18 -20 15 -39z" fill="url(#hs-white)" stroke="#8D8673" stroke-width=".9"/><path d="M-15 -39L-13.5 -44H13.5L15 -39z" fill="#D8D4C2"/><path d="M-16.2 -31H16.2V-12H-16.2z" fill="${INK}"/><path d="M0 -28.6L7 -21.5L0 -14.4L-7 -21.5z" fill="${c}"/></g>`);
const SH=18,bags=[],b=[0,0,0,0,0],bad=[0,0,0,0,0],held=[null,null,null,null,null];let M=null,eng=null,n=0,T=0;
const put=(x,y,r=0,o=1)=>`translate(${f(x)} ${f(y)}) rotate(${f(r)})${o<1?` scale(${o.toFixed(2)})`:''}`;
const make=(x,y,home=el.sacks)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=bag(TONE[n%5]);home.append(g);g.setAttribute('transform',put(x,y));return g};
function setup(m){M=m;eng=m.Engine.create({gravity:{x:0,y:1}});const o={isStatic:true,friction:.5,collisionFilter:{category:2}},R=(x0,y0,x1,y1,q=o)=>m.Bodies.rectangle((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,{...q}),l=[R(-26,-300,14,H),R(606,-300,646,H)];
 for(let k=0;k<5;k++){const g=gap(k),y=F(k);l.push(!g?R(14,y,606,y+14):g[0]>300?R(14,y,g[0],y+14):R(g[1],y,606,y+14))}
 for(const k of[1,2]){const x=BIN[k],y=F(k),q={isStatic:true,friction:.6,collisionFilter:{category:4}};l.push(R(x-60,y-2,x+60,y+12,q),R(x-46,y-38,x-32,y,q),R(x+32,y-38,x+46,y,q))}m.Composite.add(eng.world,l)}
function drop(k=0,fate){if(!M||bags.filter(s=>!s.out).length>9)return false;const x=k===0?60:DIR[k]>0?44:576,y=k===0?-24:F(k)-104,g=make(x,y),body=M.Bodies.rectangle(x,y,27,2*SH,{chamfer:{radius:4},friction:.25,frictionAir:.004,restitution:.12,density:.002,collisionFilter:{category:1,mask:3}});M.Body.setAngle(body,.25*(n%2?1:-1));M.Composite.add(eng.world,body);bags.push({g,b:body,fate:fate??FATE[n%6],done:k-1,o:1});n++;return true}
const lose=s=>{s.g.remove();M.Composite.remove(eng.world,s.b);bags.splice(bags.indexOf(s),1)};
function physics(d){const{Body}=M;
 for(const s of[...bags]){const q=s.b,{x,y}=q.position,k=clamp(Math.floor((y+SH-6)/FL),0,4);
  if(s.fade){s.o-=d*2;if(s.o<=0)lose(s);continue}
  if(y>H+60||s.out&&y>F(s.out)+10){lose(s);continue}
  if(s.out)continue;
  const near=Math.abs(y+SH-F(k))<9;
  if(s.wait!=null){s.wait+=d;b[k]=clamp(s.wait/HOLD[k]);Body.setVelocity(q,{x:0,y:0});Body.setAngle(q,0);
   if(s.wait>HOLD[k]){s.wait=null;s.done=k;held[k]=null;
    if(k===4)s.fade=true;else if(s.fate===k&&BIN[k]){s.out=k;q.collisionFilter={...q.collisionFilter,category:8,mask:12};q.frictionAir=0;const N=46,g=.2778;el.inbin.append(s.g);Body.setPosition(q,{x,y:y-3});Body.setVelocity(q,{x:(BIN[k]-x)/N,y:-g*N/2+.4});Body.setAngularVelocity(q,-DIR[k]*.02);
     const full=bags.filter(z=>z.out===k&&!z.fade);if(full.length>4)full[0].fade=true}}
   continue}
  if(near){const on=(STOP[k]-x)*DIR[k];if(s.done<k&&!held[k]&&on<3&&on>-26){held[k]=s;s.wait=0;bad[k]=s.fate===k&&k<4;light(k);continue}
   Body.setVelocity(q,{x:DIR[k]*Math.min(2,Math.abs(q.velocity.x)+.25),y:q.velocity.y});Body.setAngle(q,q.angle*.9);Body.setAngularVelocity(q,q.angularVelocity*.7)}}
 for(let k=0;k<5;k++)if(!held[k]&&b[k]>0){b[k]=b[k]>=1?Math.max(0,1-1e-3):b[k];s_[k]=(s_[k]||0)+d;if(s_[k]>.9){b[k]=0;s_[k]=0;bad[k]=0}}else if(held[k])s_[k]=0;
 M.Engine.update(eng,1000/60)}
const s_=[];
let lit=-1;function light(k){if(k===lit)return;lit=k;steps.forEach((e,i)=>e.classList.toggle('on',i===k));for(let i=0;i<5;i++){el['n'+i].setAttribute('fill',i===k?LIME:INK);el['t'+i].setAttribute('fill',i===k?INK:'#fff')}}

/* ---------- play, pause, camera ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width:1180px)');let raf=0,prev=0,seen=false,stopped=false,rest=0,next=.2,cy=0,want=0,vh=H;
const frame=()=>svg.setAttribute('viewBox',`0 ${f(cy)} ${W} ${f(vh)}`);
function draw(){people(M?b:[.8,.8,.8,.8,.8],M?T:1.4,bad);for(const s of bags)s.g.setAttribute('transform',put(s.b.position.x,s.b.position.y,s.b.angle*180/Math.PI,s.o));for(let k=0;k<5;k++)el['belt'+k].setAttribute('stroke-dashoffset',f(-DIR[k]*T*60%14));frame()}
function tick_(t){raf=0;const d=clamp((t-prev)/1000,0,.05);prev=t;T+=d;rest+=d;if((next-=d)<=0){drop();next=4.4}for(let i=0;rest>=1/60&&i<3;i++){rest-=1/60;physics(1/60)}if(rest>.1)rest=0;cy+=(want-cy)*Math.min(1,d*5);draw();run()}
function run(){const on=M&&seen&&!stopped&&!reduce.matches&&!document.hidden;if(on&&!raf){prev=performance.now();raf=requestAnimationFrame(tick_)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}
 btn.hidden=more.hidden=reduce.matches||!M;btn.setAttribute('aria-label',stopped?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',stopped?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{stopped=!stopped;run()});more.addEventListener('click',()=>{if(stopped)stopped=false;if(phone.matches)look(0);drop();next=Math.max(next,3);run()});
const look=k=>{want=clamp(F(k)-FL/2+7-vh/2,0,H-vh)};
steps.forEach((e,k)=>e.querySelector('button').addEventListener('click',()=>{look(k);light(k);if(reduce.matches){cy=want;frame();return}stopped=false;drop(k,k===1||k===2?k:4);run()}));
const read=new IntersectionObserver(es=>{if(!phone.matches)return;for(const e of es)if(e.isIntersecting){const k=steps.indexOf(e.target);look(k);if(reduce.matches||!raf){cy=want;frame()}}},{rootMargin:'-58% 0px -30% 0px'});steps.forEach(e=>read.observe(e));
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;vh=Math.min(H,W*h/w);want=cy=clamp(cy,0,H-vh);draw()}).observe(view);
document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;run()},{threshold:.15}).observe(view);
/* the still picture: one sack on each floor, two in the bin, every look half done. It is cleared when the sacks start to move */
const still=[make(300,F(0)-SH),make(334,F(1)-SH),make(330,F(2)-SH),make(334,F(3)-SH),make(330,F(4)-SH)];n=1;still.push(make(136,F(1)-22,el.inbin));n=3;still.push(make(164,F(1)-20,el.inbin));n=0;
people([.8,.8,.8,.8,.8],1.4,bad);frame();
new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();
 if(!reduce.matches)import(here+'../material-lab/vendor/matter-delaunay.min.js').then(m=>{still.forEach(g=>g.remove());setup(m);
  /* start with a few already on their way, so no floor is empty for long */
  drop(2,4);drop(1,1);drop(3,4);drop(0,2);next=3.2;run()}).catch(()=>{});
 import(here+'../people-scene/vendor/rough-notation.esm.js').then(m=>{document.querySelectorAll('#steps .ft-m').forEach(e=>new IntersectionObserver((q,x)=>{if(q.some(z=>z.isIntersecting)){x.disconnect();m.annotate(e,{type:e.dataset.mark||'underline',color:e.dataset.c||'#7FA947',strokeWidth:2.6,padding:2,iterations:2,multiline:true,animationDuration:900,animate:!reduce.matches}).show()}},{threshold:1,rootMargin:'0px 0px -12% 0px'}).observe(e))}).catch(()=>{})},{rootMargin:'500px'}).observe(root);
const list=document.querySelector('#steps .ft-first');if(list)new IntersectionObserver((e,o)=>{if(e.some(q=>q.isIntersecting)){o.disconnect();list.classList.add('seen')}},{threshold:.4}).observe(list);
root.classList.add('js');for(const e of steps)e.querySelector('button').disabled=false;run();
window.__obTrial={bags,run:s=>{for(let i=0;i<s*60;i++){T+=1/60;if((next-=1/60)<=0){drop();next=4.4}physics(1/60)}draw()},pause(){stopped=true;run()}};
})();
