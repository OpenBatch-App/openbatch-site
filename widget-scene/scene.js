/* /widgets/: the pictures under "How to know it's really ours" and "What do you work out by hand?".
   1 An address is read on a phone, and the visitor says whether it is ours. The false ones use names nobody can register (.example, example.com).
   2 A flagger at a gate turns away the three things our widgets never ask for, and lets a web page through.
   3 A phone cut open: notes pile up inside it, and nobody's voice gets in until the microphone is allowed.
   4 A mason writes a sum on a sheet of plywood, one pencil stroke at a time, for the question picked from a pile of offcuts.
   Matter.js (material-lab/vendor/) moves everything that falls, Rough Notation (people-scene/vendor/) marks the address, and EMS Tech
   (vendor/), a single-line font, gives the pencil its strokes. Figures, colours and trees come from home-scene/scene.js.
   All jobs and numbers are made up. The offcuts are examples of questions, not a list of widgets that are coming.
   Reduced motion: nothing moves by itself, and every press shows its finished picture. */
(()=>{
const K=window.__obKit,safe=document.getElementById('wsSafe'),sums=document.getElementById('wsSums');if(!K||!safe||!sums)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),{PAL,G,FIG,figure,pose,place}=K,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TAU=2*Math.PI,INK='#123B32',LIME='#BDEB73',RED='#B8402A',f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*(3-2*p)},times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let M=null,notes=null,held=false,T=0;

/* ---------- shared drawing ---------- */
/* gradients in the hidden kit drawing can't be used from here, so this file keeps its own copies */
const mine=s=>s.replace(/url\(#hs-/g,'url(#wk-');
{const d=document.createElement('div');d.innerHTML='<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'+$$('#homeScene defs>[id^="hs-"]').map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="wk-')+'</defs></svg>';safe.before(d.firstChild)}
const words=(x,y,s,t,c='#fff',a='text-anchor="middle"')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`;
const fir=(x,y,h,i)=>`<g transform="translate(${x} ${y})">${K.firArt(h,i%2?['#5F8A6B','#35594A']:['#527E63','#2D4F42'])}</g>`;
const land=(w,y,sun)=>`<path d="M0 0H${w}V${y+4}H0z" fill="url(#hs-sky)"/><circle cx="${sun}" cy="${y-96}" r="120" fill="url(#hs-sun)"/><g transform="translate(-20 ${y-232}) scale(.9)">${K.peaks}</g><path d="M0 ${y-26}Q${w*.25} ${y-46} ${w*.5} ${y-28}T${w} ${y-32}V${y+4}H0z" fill="#7F9F83"/>`;
const soil=(w,y,h)=>`<path d="M0 ${y}H${w}V${h}H0z" fill="url(#hs-gnd)"/>`;
const man=(x,y,s,id,d,o,more='')=>`<g transform="translate(${x} ${y}) scale(${s}) translate(0 -398)">${more}${figure(id,d,o)}</g>`;
const wire=(svg,id)=>{const q=k=>$('#hs-'+id+k,svg);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')};
 q('hd').insertAdjacentHTML('beforeend',`<ellipse cx="${FIG[id].d*7}" cy="-6.7" rx="2" ry="0" fill="#5A211B"/>`);FIG[id].m=q('hd').lastElementChild};
const talk=(id,t,on)=>FIG[id].m.setAttribute('ry',f(on*Math.max(0,.8+.8*Math.sin(t*15)+.6*Math.sin(t*23+1))));
const stand=(id,x,o)=>{const d=FIG[id].d;pose(id,{hip:[x,311],lean:2*d,head:0,hf:[x+12*d,334],hb:[x+4*d,336],ff:[x+12*d,398],fb:[x-11*d,396],...o})};
const tile=(s,on=1)=>`<rect x="${-s/2}" y="${-s/2}" width="${s}" height="${s}" rx="${s*.22}" fill="${INK}"/>${on?K.logo(-s*.31,-s*.32,s*.0062,LIME):''}`;
const NS='http://www.w3.org/2000/svg',piece=(home,art)=>{const g=document.createElementNS(NS,'g');g.innerHTML=mine(art);home.append(g);return g};
const put=(g,b,o=1)=>{g.setAttribute('transform',`translate(${f(b.position.x)} ${f(b.position.y)}) rotate(${f(b.angle*180/Math.PI)})`);g.setAttribute('opacity',f(o*10)/10)};
const world=()=>M.Engine.create({gravity:{x:0,y:1}}),wall=(e,x0,y0,x1,y1,o={})=>{const b=M.Bodies.rectangle((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,{isStatic:true,friction:.5,...o});M.Composite.add(e.world,b);return b};
/* run a scene ahead without showing it, for people who turned motion off */
const skip=(s,sec)=>{for(let i=0;i<sec*60;i++)s.step(1/60);s.draw()};

/* ---------- 1. the address ---------- */
const one=(()=>{const box=$('[data-w="address"]',safe),svg=$('svg',box),bar=$('.wq-bar',box),yes=$('[data-a="yes"]',box),no=$('[data-a="no"]',box),next=$('[data-a="next"]',box),say=$('.wq-say',box);
 /* before, the part that decides it, after, ours or not, why */
 const Q=[['','openbatch.app','/widgets/',1,'Yes, it’s ours. Only openbatch.app comes before the first slash.'],['','openbatch.app.example','/widgets/',0,'Not ours. The name carries on after openbatch.app. The page can still look the same.'],['','openbatch.app','/site-reach/',1,'Yes, it’s ours. What comes after the first slash is just the page.'],
  ['','example.com','/openbatch.app/',0,'Not ours. Our name comes after the first slash, so the site is really example.com.'],['','openbatch-app.example','/widgets/',0,'Not ours. It has a dash and a different ending.']];
 let k=0,mood=0,at=-9,mark=null;
 svg.innerHTML=mine(`${land(380,214,330)}${fir(300,216,74,0)}${fir(364,217,96,1)}${soil(380,212,250)}
<path d="M24 246L290 240L330 250H24z" fill="url(#hs-cast)"/><rect x="12" y="16" width="272" height="260" rx="28" fill="#0B1512"/><rect x="21" y="25" width="254" height="260" rx="20" fill="#E9EEE6"/><rect x="116" y="31" width="64" height="9" rx="4.5" fill="#0B1512"/>
<rect x="30" y="48" width="236" height="36" rx="18" fill="#fff" stroke="#A9B7B0" stroke-width="1.4"/><path d="M21 98H275V250H21z" fill="#F7F7F2"/><path d="M21 98H275V134H21z" fill="${INK}"/>${K.logo(33,106,.2,LIME)}${words(62,121.5,15,'OpenWidgets','#fff','')}
<g transform="translate(66 176)">${tile(52)}</g><g transform="translate(66 236)">${tile(52,0)}</g><path d="M106 164H244M106 178H214M106 192H232M106 226H240M106 240H206" stroke="#C3CEC5" stroke-width="7" stroke-linecap="round"/>
<path d="M21 25" /><g id="wq-badge"></g>${man(332,240,.95,'wga',-1,{skin:'s3',hat:1,sleeve:'navy',pants:'denim',belt:1,beard:1,hair:'#2A1C14'})}`);
 wire(svg,'wga');const badge=$('#wq-badge',svg);
 FIG.wga.el.tool.innerHTML=`<path d="M-2 0L-14 -13" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><circle cx="-27" cy="-27" r="18" fill="#fff" opacity=".3"/><circle cx="-27" cy="-27" r="18" fill="none" stroke="${INK}" stroke-width="4.4"/><path d="M-38 -32Q-35 -39 -27 -40" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
 const show=()=>{mark?.remove();mark=null;const q=Q[k];$('span',bar).innerHTML=`${q[0]}<b>${q[1]}</b>${q[2]}`;box.dataset.r='';yes.hidden=no.hidden=false;next.hidden=true;say.textContent='Is this address ours?';mood=0};
 const answer=a=>{const q=Q[k],right=a===q[3];box.dataset.r=q[3]?'ok':'no';mood=right?1:-1;at=T;say.innerHTML=`<b>${right?'Right.':'Look again.'}</b> ${q[4]}`;yes.hidden=no.hidden=true;next.hidden=false;next.focus({preventScroll:true});
  if(notes){mark=notes.annotate($('b',bar),{type:q[3]?'circle':'strike-through',color:q[3]?'#3F7A2A':RED,strokeWidth:2.4,padding:q[3]?[3,5]:0,iterations:2,animationDuration:650,animate:!reduce.matches});mark.show()}
  if(reduce.matches)draw()};
 yes.onclick=()=>answer(1);no.onclick=()=>answer(0);next.onclick=()=>{k=(k+1)%Q.length;show();yes.focus({preventScroll:true});if(reduce.matches)draw()};
 function draw(){const w=(p,o=0)=>Math.sin(TAU*T/p+o),still=reduce.matches,u=still?2:T-at,go=mood?ease(u*3):0,wag=mood&&!still?Math.exp(-u*1.1)*Math.sin(u*11):0,scan=still||mood?0:w(5);
  const h=[mix(-34+16*scan,-24,go),mix(262+3*w(2.5),300,go)];place(FIG.wga.el.tool,h[0],h[1],mix(4*scan,16,go));
  stand('wga',.7*w(4),{lean:mix(-7,-2,go),head:mix(8+3*scan,box.dataset.r==='ok'?0:-4,go)+9*wag,hf:h,hb:[mix(4,-8,go),mix(338,334,go)]});
  const s=mood?clamp(u*4)*(1+.25*Math.sin(Math.PI*clamp(u*4))):0,ok=box.dataset.r==='ok';badge.innerHTML=s?`<g transform="translate(248 206) scale(${s.toFixed(2)})"><circle r="25" fill="${ok?LIME:RED}" stroke="#fff" stroke-width="4"/><path d="${ok?'M-11 1L-3 9L12 -8':'M-8.500 -8.500L8.500 8.500M8.500 -8.500L-8.500 8.500'}" fill="none" stroke="${ok?INK:'#fff'}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`:''}
 show();return{view:box,draw,step(){},start(){}}})();

/* ---------- 2. the gate ---------- */
const two=(()=>{const box=$('[data-w="gate"]',safe),svg=$('svg',box),say=$('.wq-say',box),btns=$$('[data-send]',box),DY=152,GAP=[142,210];
 const phone=`<path d="M352 ${DY}h34l8 5h-46z" fill="url(#hs-cast)"/><rect x="318" y="${DY-92}" width="50" height="92" rx="9" fill="#0B1512"/><rect x="322.500" y="${DY-87}" width="41" height="82" rx="5" fill="#CFE0D6"/>${times(6,i=>`<rect x="${326+i%3*12}" y="${DY-80+Math.floor(i/3)*13}" width="9" height="9" rx="2.400" fill="${['#8FB0AC','#C6A77A','#9FB79A','#B79F9A','#A9B7B0','#8CA6B8'][i]}"/>`)}<g id="wq-icon"></g>`;
 const plank=(a,b)=>`<path d="M${a} ${DY}H${b}V${DY+11}H${a}z" fill="${G('wood')}"/><path d="M${a} ${DY+.8}H${b}" stroke="#F3D6A8" stroke-width="1.800"/>`,leg=x=>`<path d="M${x} ${DY+10}h9V236h-9z" fill="${G('wood')}"/>`;
 svg.innerHTML=mine(`${land(380,214,60)}${fir(20,217,92,1)}${fir(64,216,64,0)}${fir(300,216,70,1)}${soil(380,212,250)}
<path d="M112 240L250 234L282 243H120z" fill="url(#hs-cast)"/>${leg(14)}${leg(100)}${leg(262)}${leg(356)}<path d="M108 180H244L236 238H116z" fill="#22322E"/><g id="wq-bin"></g><g id="wq-door">${plank(GAP[0],GAP[1])}</g><path d="M106 198H246L238 240H114z" fill="${G('rust')}"/><path d="M103 194H249V201H103z" fill="#7E4826"/>${words(176,226,16,'Turned away')}
${plank(-4,GAP[0])}${plank(GAP[1],384)}${phone}<g id="wq-belt"></g>${man(264,DY,.8,'wgb',-1,{skin:'s4',hat:1,sleeve:'teal',pants:'pants',cut:'long',glove:'glove',hair:'#17110E'})}`);
 wire(svg,'wgb');const q=id=>$('#wq-'+id,svg),bin=q('bin'),belt=q('belt'),door=q('door'),icon=q('icon');
 const oct=Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return`${f(25*Math.cos(a))} ${f(25*Math.sin(a))}`}).join('L');
 FIG.wgb.el.tool.innerHTML=`<path d="M0 14V-30" stroke="#C9A06A" stroke-width="5" stroke-linecap="round"/><g id="wq-sign" transform="translate(0 -44)"><g id="wq-stop"><path d="M${oct}z" fill="${RED}" stroke="#fff" stroke-width="2.400"/>${words(0,6,16,'STOP')}</g><g id="wq-slow"><path d="M0 -29L29 0L0 29L-29 0z" fill="#E9963A" stroke="${INK}" stroke-width="2.200"/>${words(0,5.4,14.5,'SLOW',INK)}</g></g>`;
 const sign=q('sign'),stop=q('stop'),slow=q('slow');
 const card=(c,t,sub)=>`<rect x="-31" y="-17" width="62" height="34" rx="5" fill="${c}" stroke="#fff" stroke-width="2"/>${words(0,sub?-1.500:4.800,sub?12:13,t)}${sub?words(0,11.500,sub.length>7?10.5:12,sub):''}`;
 const KIND={file:[0,card('#7A3B52','App file'),'<b>Turned away.</b> We never send an app file.'],settings:[0,card('#46566E','Security','settings'),'<b>Turned away.</b> We never ask you to change your phone’s security settings.'],password:[0,card('#8A4B1E','Password').replace('font-size="13"','font-size="11.5"'),'<b>Turned away.</b> You never need a password to use a widget.'],page:[1,`<rect x="-31" y="-17" width="62" height="34" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/><g transform="translate(-17 0)">${tile(22)}</g>${words(-3,-2,11,'Web',INK,'')}${words(-3,10.500,11,'page',INK,'')}`,'<b>Let through.</b> A widget is a web page with an icon.']};
 const ORDER=['file','page','password','settings'];let eng=null,lid=null,items=[],n=0,wait=.4,open=0,face=0,arrive=-9,quiet=0,sent=0;
 function send(k){if(!M)return;if(items.filter(i=>!i.in).length>3)return;const body=M.Bodies.rectangle(-34,DY-19,62,34,{chamfer:{radius:4},friction:.3,frictionAir:.006,restitution:.2,density:.002,collisionFilter:{category:2,mask:3}});M.Composite.add(eng.world,body);items.push({b:body,g:piece(belt,KIND[k][1]),ok:KIND[k][0],o:1})}
 const drop=i=>{i.g.remove();M.Composite.remove(eng.world,i.b);items.splice(items.indexOf(i),1)};
 btns.forEach(b=>b.onclick=()=>{say.innerHTML=KIND[b.dataset.send][2];quiet=9;send(b.dataset.send);if(reduce.matches||held)skip(self,5)});
 function start(){eng=world();wall(eng,-120,DY,GAP[0],DY+11);wall(eng,GAP[1],DY,420,DY+11);wall(eng,88,170,113,250);wall(eng,239,166,264,250);wall(eng,100,207,252,262);lid=wall(eng,GAP[0],DY,GAP[1],DY+11);if(reduce.matches){for(const k of['password','file','page']){send(k);skip(self,5)}}else{send('password');for(let i=0;i<270;i++)step(1/60)}}
 function step(d){if(!eng)return;quiet-=d;if((wait-=d)<=0&&quiet<=0&&!reduce.matches){send(ORDER[n++%4]);wait=4.200}
  let bad=0,near=0;for(const i of[...items]){const{x,y}=i.b.position;if(i.in){M.Body.setAngularVelocity(i.b,i.b.angularVelocity*.9-i.b.angle*.03);M.Body.setVelocity(i.b,{x:(i.to-x)*.12,y:i.b.velocity.y});continue}
   if(y>DY+22){i.in=1;bin.append(i.g);/* in the bin they lie side by side and stay out of the way of the door */i.b.collisionFilter={...i.b.collisionFilter,category:4,mask:1};i.to=sent++%2?207:145;const full=items.filter(z=>z.in);if(full.length>2)(full.find(z=>!z.fade&&z!==i)||{}).fade=1;continue}
   const mid=(GAP[0]+GAP[1])/2;if(x>60&&x<GAP[1]+20){near=1;if(!i.ok)bad=1}
   if(!i.ok&&x>=mid-2){M.Body.setPosition(i.b,{x:mid,y});M.Body.setVelocity(i.b,{x:0,y:Math.max(i.b.velocity.y,0)});i.stay=(i.stay||0)+d;if(i.stay>.25&&i.stay<.3)M.Body.setAngularVelocity(i.b,-.05);if(i.stay>.25)i.fall=1}
   else if(y>DY-30)M.Body.setVelocity(i.b,{x:1.5,y:i.b.velocity.y});
   if(i.ok&&x>312){i.o-=d*3;if(i.o<=0){drop(i);arrive=T}}}
  for(const i of[...items])if(i.fade&&(i.o-=d*2)<=0)drop(i);
  const fall=items.some(i=>i.fall&&!i.in);lid.collisionFilter={...lid.collisionFilter,mask:fall?0:-1};open+=((fall?1:0)-open)*Math.min(1,d*14);face+=((near&&!bad?1:0)-face)*Math.min(1,d*9);M.Engine.update(eng,1000/60)}
 function draw(){const w=(p,o=0)=>Math.sin(TAU*T/p+o),c=Math.cos(Math.PI*face);for(const i of items)put(i.g,i.b,i.o);door.setAttribute('transform',`rotate(${f(open*82)} ${GAP[0]} ${DY+5})`);
  stop.style.display=c>0?'':'none';slow.style.display=c>0?'none':'';sign.setAttribute('transform',`translate(0 -44) scale(${Math.max(.08,Math.abs(c)).toFixed(2)} 1)`);
  const h=[mix(-46,-34,face)-6*open,mix(296,302,face)-6*open];place(FIG.wgb.el.tool,h[0],h[1],mix(-6,3,face)-4*open);stand('wgb',.6*w(4),{lean:-3-3*open,head:3+2*w(3.300),hf:h,hb:[mix(6,-30,face),mix(338,322,face)+4*face*w(1)]});
  const a=reduce.matches?1:T-arrive,s=a<0?0:clamp(a*4)*(1+.35*Math.sin(Math.PI*clamp(a*4)));icon.innerHTML=arrive>-9?`<g transform="translate(343 ${DY-34}) scale(${s.toFixed(2)})">${tile(24)}</g>`:`<rect x="332" y="${DY-45}" width="22" height="22" rx="5" fill="none" stroke="${INK}" stroke-width="1.600" stroke-dasharray="3 3"/>`}
 const self={view:box,draw,step,start};return self})();

/* ---------- 3. the microphone ---------- */
const three=(()=>{const box=$('[data-w="mic"]',safe),svg=$('svg',box),sw=$('[role=switch]',box),tap=$('[data-a="tap"]',box),say=$('.wq-say',box),X0=196,X1=330,Y1=232;
 svg.innerHTML=mine(`${land(380,214,120)}${fir(24,217,80,0)}${fir(362,218,104,1)}${soil(380,212,250)}<path d="M200 240L340 234L380 244H200z" fill="url(#hs-cast)"/>
<rect x="${X0-9}" y="8" width="${X1-X0+18}" height="234" rx="24" fill="#0B1512"/><rect x="${X0}" y="17" width="${X1-X0}" height="${Y1-17}" rx="16" fill="#F7F7F2"/><path d="M${X0} 58V33Q${X0} 17 ${X0+16} 17H${X1-16}Q${X1} 17 ${X1} 33V58z" fill="${INK}"/>${words((X0+X1)/2,44,14,'On your phone')}<g id="wq-notes"></g>
<g id="wq-waves" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"></g>${man(74,240,.95,'wgc',1,{skin:'s2',hat:1,sleeve:'shirt',pants:'khaki',hair:'#15100E'})}
<g transform="translate(${X0-5} 112)"><circle id="wq-dot" r="21" stroke="#fff" stroke-width="3.500"/><g id="wq-mic" fill="none" stroke-width="3" stroke-linecap="round"><rect x="-4.500" y="-12" width="9" height="15" rx="4.500"/><path d="M-9 -2Q-9 7 0 7T9 -2M0 7V12"/></g><path id="wq-slash" d="M-12 -12L12 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`);
 wire(svg,'wgc');const q=id=>$('#wq-'+id,svg),home=q('notes'),waves=q('waves'),dot=q('dot'),mic=q('mic'),slash=q('slash');let eng=null,items=[],on=false,next=1.2,n=0,turn=-9;
 const VOICE=`<rect x="-31" y="-14" width="62" height="28" rx="14" fill="${LIME}" stroke="${INK}" stroke-width="1.800"/><path d="M-21 -7V7L-10 0z" fill="${INK}"/><path d="M-3 -4V4M3 -8V8M9 -5V5M15 -9V9M21 -4V4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  NOTE=c=>`<rect x="-31" y="-14" width="62" height="28" rx="5" fill="#fff" stroke="${INK}" stroke-width="1.800"/><circle cx="-18" r="7.500" fill="${c}"/><path d="M-21.500 .3L-19 3L-14.500 -2.800" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5 -4H22M-5 4H14" stroke="#8FA097" stroke-width="3" stroke-linecap="round"/>`;
 function add(v){if(!M)return;const x=v?X0+36:mix(X0+38,X1-38,(n*.618)%1),b=M.Bodies.rectangle(x,v?112:76,62,28,{chamfer:{radius:v?12:4},friction:.35,frictionAir:.01,restitution:.3,density:.002});M.Body.setAngle(b,(n%2?1:-1)*.35);if(v)M.Body.setVelocity(b,{x:2.500,y:-1});M.Composite.add(eng.world,b);items.push({b,g:piece(home,v?VOICE:NOTE(['#3F7A6E','#8A6A32','#4B647C'][n%3])),o:1});n++;const live=items.filter(i=>!i.fade);if(live.length>9)live[0].fade=1}
 const paint=()=>{sw.setAttribute('aria-checked',on);$('i',sw).textContent=on?'Allowed':'Blocked';dot.setAttribute('fill',on?LIME:RED);mic.setAttribute('stroke',on?INK:'#fff');slash.style.display=on?'none':''};
 sw.onclick=()=>{on=!on;turn=T;next=.9;paint();say.innerHTML=on?'<b>Allowed.</b> A voice note is saved, and it stays on this phone.':'<b>Blocked.</b> The widget can’t hear you. You can still tap.';if(on&&(reduce.matches||held)){add(1);skip(self,2)}else draw()};
 tap.onclick=()=>{add(0);say.innerHTML='<b>Saved.</b> Your note stays on this phone.';if(reduce.matches||held)skip(self,2)};
 function start(){eng=world();wall(eng,X0-40,-60,X0,Y1+30);wall(eng,X1,-60,X1+40,Y1+30);wall(eng,X0-40,Y1,X1+40,Y1+30);for(let i=0;i<4;i++){add(0);for(let k=0;k<50;k++)step(1/60)}for(let k=0;k<60;k++)step(1/60);draw()}
 function step(d){if(!eng)return;if(on&&!reduce.matches&&(next-=d)<=0){add(1);next=2.600}for(const i of[...items])if(i.fade&&(i.o-=d*2)<=0){i.g.remove();M.Composite.remove(eng.world,i.b);items.splice(items.indexOf(i),1)}M.Engine.update(eng,1000/60)}
 function draw(){const w=(p,o=0)=>Math.sin(TAU*T/p+o),t=reduce.matches?.6:T;for(const i of items)put(i.g,i.b,i.o);
  /* sound leaves the mouth: it goes in when the microphone is allowed, and breaks up in front of it when it isn't */
  const end=on?172:158;waves.innerHTML=times(4,i=>{const p=(t*.7+i/4)%1,x=mix(108,end,p),r=mix(7,20,p),a=on?Math.min(1,p*5)*(p>.9?(1-p)*10:1):Math.min(1,p*5)*clamp((.95-p)*2.600);return`<path d="M${f(x)} ${f(112-r)}Q${f(x+r*.7)} 112 ${f(x)} ${f(112+r)}" opacity="${f(a*10)/10}" ${on?'':`stroke="${RED}" stroke-dasharray="${f(mix(12,2,p))} ${f(mix(3,9,p))}"`}/>`});
  const g=Math.sin(T*2.300),u=reduce.matches?0:Math.exp(-Math.max(0,T-turn)*3);talk('wgc',T,reduce.matches?.7:1);stand('wgc',.6*w(3.600),{lean:3+u*3,head:-1+2*w(1.900),hf:[24+3*g,298-4*g],hb:[mix(6,16,.5+.5*g),326-4*g]})}
 paint();const self={view:box,draw,step,start};return self})();

/* ---------- 4. the sum on the plywood, and the pile of offcuts ---------- */
const four=(()=>{const view=$('.wh-view',sums),svg=$('svg',view),pile=$('.wh-pile',sums),picks=$$('.wh-pile li button',sums),out=$('.wh-out',sums),go=$('.wh-go',sums),form=$('form',sums),box=$('input',form);
 const SUM={yards:['20 x 30 ft x 4 in','= 200 ft³','÷ 27 = 7.4 yd³'],bags:['4 x 4 ft x 4 in','= 5.33 ft³ ÷ 0.6','8.9 = 9 bags'],fall:['40 ft of slab','x 1/4 in a foot','= 10 in'],joints:['60 ft ÷ 10 ft','= 6 panels','= 5 joints'],gap:['10 yd³ a truck','÷ 40 yd³ an hour','= 15 minutes'],loads:['46 ÷ 10 yd³ each','= 4.6','= 5 loads'],waste:['Bought 42, used 40','2 ÷ 42','= 4.8%']};
 /* the offcuts a widget already answers */
 const HAS={yards:['PourCount','/pour-count/'],bags:['PourCount','/pour-count/'],joints:['JointPlan','/joint-plan/'],gap:['SiteReach','/site-reach/'],loads:['SiteReach','/site-reach/'],waste:['WasteWatch','/waste-watch/'],fall:['SlopeCheck','/slope-check/']};
 const SAY={yards:'A slab 20 by 30 feet and 4 inches thick is 200 cubic feet, or 7.4 cubic yards.',bags:'A pad 4 by 4 feet and 4 inches thick takes 9 bags, if an 80-pound bag makes 0.6 cubic feet.',fall:'A slab 40 feet long that falls a quarter inch a foot drops 10 inches.',joints:'A slab 60 feet long with a joint every 10 feet has 6 panels and 5 joints.',gap:'If you place 40 cubic yards an hour, you need a 10-yard truck every 15 minutes.',loads:'46 cubic yards in 10-yard trucks is 5 loads.',waste:'If you bought 42 cubic yards and used 40, you wasted 4.8%.'};
 const BX=44,BY=186,BW=356,BH=166,saw=(x)=>`<path d="M${x-26} 400L${x-4} 340h9L${x-15} 400zM${x+26} 400L${x+4} 340h-9L${x+15} 400z" fill="${G('wood')}"/>`;
 svg.innerHTML=mine(`${land(640,344,520).replace(/<g transform="translate\(-20[^>]*>/,'<g transform="translate(-20 70) scale(1.1)">')}${K.cloud(210,66,1)}${K.cloud(470,104,.7)}${fir(18,348,150,1)}${fir(440,346,120,0)}${fir(486,347,168,1)}${fir(604,348,140,0)}${fir(566,346,96,1)}${soil(640,342,430)}${times(46,i=>K.tuft((i*97)%640,350+(i*53%74),.7+(i%5)*.16,['#7E9B62','#5F8056','#6F9059'][i%3]))}
<path d="M40 400L430 392L520 404H50z" fill="url(#hs-cast)"/>${saw(96)}${saw(348)}<path d="M${BX+6} ${BY-6}H${BX+BW+6}V${BY+BH-6}H${BX+6}z" fill="#8F6638"/><path d="M${BX} ${BY}H${BX+BW}V${BY+BH}H${BX}z" fill="#E2BF8D"/>
<g fill="none" stroke="#C79D65" stroke-width="1.500" opacity=".55">${times(9,i=>`<path d="M${BX+4} ${BY+12+i*18}q${60+i*9} ${i%2?9:-8} ${BW/2} ${i%3-1}t${BW/2-8} ${i%2?-3:5}"/>`)}<ellipse cx="${BX+302}" cy="${BY+128}" rx="13" ry="5"/><ellipse cx="${BX+302}" cy="${BY+128}" rx="6" ry="2"/></g><path d="M${BX} ${BY+1}H${BX+BW}" stroke="#F7DEB5" stroke-width="2.400"/>
<path id="wq-ink" fill="none" stroke="#1D2B3A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path id="wq-ring" fill="none" stroke="${RED}" stroke-width="3.400" stroke-linecap="round"/>
<g transform="translate(560 398)"><path d="M-40 2L44 -4L70 5H-36z" fill="url(#hs-cast)"/><path d="M-34 -58H34V0H-34z" fill="${G('wood')}"/><path d="M-34 -58H34M-34 -39H34M-34 -20H34" stroke="${PAL.wood[2]}" stroke-width="1.800"/><path d="M-40 -64H40V-56H-40z" fill="${G('wood')}"/></g><g id="wq-ph" transform="translate(560 334)"></g>
${man(0,398,1,'wgd',-1,{skin:'s5',hat:1,sleeve:'denim',pants:'khaki',boots:'boot',belt:1,beard:1,hair:'#9A9C98'})}<g id="wq-pencil"><path d="M0 0L6 -6.500L9.500 -3z" fill="#EBC793"/><path d="M0 0L2.600 -2.800L4 -1.300z" fill="#1D2B3A"/><path d="M6 -6.500L30 -31L33.500 -27.500L9.500 -3z" fill="${RED}"/></g>`);
 wire(svg,'wgd');const q=id=>$('#wq-'+id,svg),ink=q('ink'),ring=q('ring'),pencil=q('pencil'),ph=q('ph');
 let font=null,pen=null,t0=0,text=[],pick='yards',hx=440,tip=[430,300],vh=430,vx=0,vw=640;
 /* turn lines of text into a path for the pencil: [x, y, length so far, drawing or lifted] */
 const widthOf=(s,k)=>[...s].reduce((a,c)=>a+(font[c]||font[' '])[0]*k,0);
 function write(lines){text=lines;if(!font)return;const size=Math.min(.041,...lines.map(l=>(BW-44)/widthOf(l,1))),gap=lines.length>2?49:56,top=BY+(BH-gap*(lines.length-1))/2+size*330;const pts=[];let L=0,last=[BX+BW,BY+40];
  const to=(x,y,d)=>{L+=Math.hypot(x-last[0],y-last[1])*(d?1:.45);last=[x,y];pts.push([x,y,L,d])};let end=null;
  lines.forEach((l,i)=>{let x=BX+22;const cut=i===lines.length-1?l.lastIndexOf('=')+1:-1;[...l].forEach((c,j)=>{const g=font[c]||font[' '];if(cut>=0&&j===cut)end={x0:x+(cut?8:-4),y:top+i*gap};for(const s of g.slice(1))for(let p=0;p<s.length;p+=2)to(x+s[p]*size,top+i*gap-s[p+1]*size,p>0);x+=g[0]*size});if(cut>=0)end.x1=x+6});
  const cx=(end.x0+end.x1)/2,cy=end.y-size*300,rx=(end.x1-end.x0)/2+7,ry=22,from=pts.length;for(let a=0;a<=26;a++){const v=-2+a/26*TAU*1.080,k=1+.05*a/26;to(cx+rx*k*Math.cos(v),cy+ry*k*Math.sin(v),a>0)}
  pen={pts,L,from,time:clamp(L/430,2.500,7)};t0=T}
 const wrap=s=>{const o=[''];for(const w of s.split(/\s+/)){const l=o[o.length-1];if(l&&(l+' '+w).length>17&&o.length<3)o.push(w);else o[o.length-1]=l?l+' '+w:w}return o};
 function phone(done){const real=HAS[pick],s=done?1+.12*Math.sin(Math.PI*clamp((T-t0-pen.time)*3)):1;ph.innerHTML=`<rect x="-34" y="-122" width="68" height="122" rx="12" fill="#0B1512"/><rect x="-28.500" y="-116" width="57" height="110" rx="7" fill="#DCE8DD"/><g transform="translate(0 -70) scale(${s.toFixed(2)})">${done&&pick==='loads'?tile(40):`<rect x="-20" y="-20" width="40" height="40" rx="9" fill="${done?LIME:'none'}" stroke="${INK}" stroke-width="2.200" stroke-dasharray="5 4"/>${words(0,8,23,'?',INK)}`}</g>${words(0,-33,real&&done?10.5:11.5,done?(real?real[0]:'Your idea'):'',INK)}`}
 function choose(id,label,own){pick=id;picks.concat($$('.wh-own',pile)).forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===id));
  out.innerHTML='';const b=document.createElement('b');b.textContent=label;out.append(b,own?' Send it to us, and tell us how you work it out now.':' '+SAY[id]);
  const real=HAS[id];go.textContent=real?'Open '+real[0]:'Suggest this widget';go.href=real?real[1]:go.dataset.form;go.dataset.idea=real?'':label;
  write(own?wrap(label):SUM[id]);if(reduce.matches||held)draw()}
 go.addEventListener('click',()=>{try{go.dataset.idea?sessionStorage.setItem('obIdea',go.dataset.idea):sessionStorage.removeItem('obIdea')}catch{}});
 function draw(){const still=reduce.matches,u=still?99:T-t0,w=(p,o=0)=>Math.sin(TAU*T/p+o);let done=true,busy=0;
  if(pen){const D=pen.L*clamp((u-.5)/pen.time);let a='',b='',P=pen.pts[0],i=0;done=u>pen.time+.5;for(;i<pen.pts.length;i++){const p=pen.pts[i],c=`${p[3]?'L':'M'}${f(p[0])} ${f(p[1])}`;if(p[2]>D){const o=i?pen.pts[i-1]:[BX+BW,BY+40,0],k=clamp((D-o[2])/(p[2]-o[2]||1));P=[mix(o[0],p[0],k),mix(o[1],p[1],k),0,p[3]];if(p[3]){const e=`L${f(P[0])} ${f(P[1])}`;i>=pen.from?b+=e:a+=e}break}i>=pen.from?b+=c:a+=c;P=p}
   ink.setAttribute('d',a);ring.setAttribute('d',b);busy=done?0:ease(u*3);tip=done?tip:P}
  /* he stands to the right of the pencil and steps along with it, then steps back so the sum can be read */
  const rest=vw<560?vx+vw-34:466,want=done?rest:Math.min(tip[0]+42,rest+6);hx=still?rest:hx+(want-hx)*Math.min(1,dt*5);
  const foot=o=>{const s=hx/30+o,k=Math.floor(s),p=ease((s-k-.5)*2);return[30*(k+p-o)+(o?13:-12),398-7*Math.sin(Math.PI*p)]};
  const low=(tip[1]-268)*busy,h=done?[hx-14,330]:[Math.max(tip[0]+11,hx-52),tip[1]-5+(tip[0]+11<hx-52?6:0)],bk=done?0:busy;
  pencil.setAttribute('transform',done?`translate(${f(h[0]-9)} ${f(h[1]+7)})`:`translate(${f(h[0]-11)} ${f(h[1]+5)})`);
  pose('wgd',{hip:[hx+5*bk*0,311+Math.max(0,low*.34)],lean:mix(-1,-6-Math.max(0,low*.14),bk),head:mix(done?-2+2*w(4):0,7,bk),hf:h,hb:[hx+mix(3,-6,bk),mix(336,328,bk)],ff:foot(0),fb:foot(.5)});phone(done&&!!pen)}

 /* the pile: real buttons, moved by Matter.js */
 let eng=null,sc=[],W=0,H=0,sides=[],grab=null;
 const seat=(b,x,y)=>{b.style.left=b.style.top='0';const w=b.offsetWidth,h=b.offsetHeight,q=M.Bodies.rectangle(x,y,w,h,{friction:.45,frictionAir:.018,restitution:.18,density:.001,chamfer:{radius:3}});M.Body.setInertia(q,q.inertia*3);M.Composite.add(eng.world,q);const s={b:q,e:b,w,h};sc.push(s);hold(s);return s};
 function bounds(){W=pile.clientWidth;H=pile.clientHeight-54;sides.forEach(b=>M.Composite.remove(eng.world,b));sides=[wall(eng,-80,-900,0,H+80),wall(eng,W,-900,W+80,H+80),wall(eng,-80,H,W+80,H+80)]}
 function start(){/* not laid out yet: with no width, every board would land against the left side */if(!pile.clientWidth){const o=new ResizeObserver(()=>{if(pile.clientWidth){o.disconnect();start();draw()}});o.observe(pile);return}
  eng=world();pile.classList.add('live');bounds();picks.forEach((b,i)=>{const s=seat(b,0,0);M.Body.setPosition(s.b,{x:mix(s.w/2+8,W-s.w/2-8,(i*.618+.2)%1),y:-40-i*74});M.Body.setAngle(s.b,(i%2?.14:-.12))});if(reduce.matches)skip(self,8)
  new ResizeObserver(()=>{if(!eng||(Math.abs(pile.clientWidth-W)<2&&Math.abs(pile.clientHeight-54-H)<2))return;bounds();for(const s of sc)M.Body.setPosition(s.b,{x:clamp(s.b.position.x,s.w/2,Math.max(s.w/2,W-s.w/2)),y:Math.min(s.b.position.y,H-s.h/2)});if(reduce.matches||held)skip(self,2)}).observe(pile)}
 function step(){if(!eng)return;for(const s of sc){const b=s.b;/* a spring keeps the words nearly level */M.Body.setAngularVelocity(b,b.angularVelocity*.93-b.angle*.012);if(b.position.y>H+60||Math.abs(b.position.x-W/2)>W)M.Body.setPosition(b,{x:W/2,y:-60})}
  if(grab){const b=grab.s.b,dx=grab.x-b.position.x,dy=grab.y-b.position.y;M.Body.setVelocity(b,{x:clamp(dx*.35,-26,26),y:clamp(dy*.35,-26,26)})}M.Engine.update(eng,1000/60)}
 function place_(){for(const s of sc)s.e.style.transform=`translate(${f(s.b.position.x-s.w/2)}px,${f(s.b.position.y-s.h/2)}px) rotate(${(s.b.angle*180/Math.PI).toFixed(2)}deg)`}
 function hold(s){let moved=false,from=null;const at=e=>{const r=pile.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  s.e.addEventListener('pointerdown',e=>{if(reduce.matches||held||e.button)return;from=at(e);moved=false});
  s.e.addEventListener('pointermove',e=>{if(!from)return;const[x,y]=at(e);if(!moved&&Math.hypot(x-from[0],y-from[1])>7){moved=true;try{s.e.setPointerCapture(e.pointerId)}catch{}grab={s,ox:s.b.position.x-x,oy:s.b.position.y-y}}if(moved&&grab){grab.x=clamp(x+grab.ox,s.w/2,W-s.w/2);grab.y=clamp(y+grab.oy,s.h/2-30,H-s.h/2)}});
  const up=()=>{from=null;if(grab?.s===s)grab=null};s.e.addEventListener('pointerup',up);s.e.addEventListener('pointercancel',up);
  s.e.addEventListener('click',e=>{if(moved){moved=false;return}choose(s.e.dataset.q,s.e.textContent,s.e.classList.contains('wh-own'));if(!reduce.matches&&!held)M.Body.setVelocity(s.b,{x:0,y:-5})})}
 $('.wh-toss',sums).onclick=()=>{if(reduce.matches||!eng)return;if(held)flip();for(const s of sc){M.Body.setVelocity(s.b,{x:(Math.random()-.5)*16,y:-9-Math.random()*8});M.Body.setAngularVelocity(s.b,(Math.random()-.5)*.25)}};
 form.addEventListener('submit',e=>{e.preventDefault();const t=box.value.replace(/\s+/g,' ').trim();if(!t){box.focus();return}
  let b=$('.wh-own',pile);if(b){const s=sc.find(x=>x.e===b);if(s){M.Composite.remove(eng.world,s.b);sc.splice(sc.indexOf(s),1)}b.parentNode.remove()}
  const li=document.createElement('li');b=document.createElement('button');b.type='button';b.className='wh-own';b.dataset.q='own';b.textContent=t;li.append(b);$('ul',pile).append(li);if(eng){const s=seat(b,0,0);M.Body.setPosition(s.b,{x:clamp(W/2,s.w/2,W),y:-40})}choose('own',t,true);box.value='';if(reduce.matches||held)skip(self,4)});
 new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;const r=w/h;/* narrow screens see the board and the mason; wide ones see all of it */
  if(r>1.35){vw=640;vh=640/r;vx=0}else{vw=Math.max(470,Math.min(640,430*r));vh=vw/r;vx=22}svg.setAttribute('viewBox',`${vx} ${f(424-vh)} ${f(vw)} ${f(vh)}`);draw()}).observe(view);
 const self={view:sums,start,step,draw(){draw();if(eng)place_()},font(m){font=m.default;choose('yards',picks[0].textContent)}};return self})();

/* ---------- play and pause ---------- */
const all=[one,two,three,four],btns=[...$$('.sc-pause',safe),...$$('.sc-pause',sums)];let raf=0,prev=0,dt=0,rest=0;
function tick(n){raf=0;dt=clamp((n-prev)/1000,0,.05);prev=n;T+=dt;rest+=dt;let k=0;while(rest>=1/60&&k++<3){rest-=1/60;for(const s of all)if(s.on)s.step(1/60)}if(rest>.1)rest=0;for(const s of all)if(s.on)s.draw();run()}
function run(){const go=!held&&!reduce.matches&&!document.hidden&&all.some(s=>s.on);if(go&&!raf){prev=performance.now();raf=requestAnimationFrame(tick)}else if(!go&&raf){cancelAnimationFrame(raf);raf=0}for(const b of btns){b.hidden=reduce.matches;b.textContent=held?'Play motion':'Pause motion'}$('.wh-toss',sums).hidden=reduce.matches}
function flip(){held=!held;run()}btns.forEach(b=>b.addEventListener('click',flip));
for(const s of all)new IntersectionObserver(es=>{s.on=es[es.length-1].isIntersecting;run()},{threshold:.1}).observe(s.view);
document.addEventListener('visibilitychange',run);reduce.addEventListener('change',()=>{all.forEach(s=>s.draw());run()});
safe.classList.add('js');sums.classList.add('js');all.forEach(s=>s.draw());run();
new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();
 import(here+'../people-scene/vendor/rough-notation.esm.js').then(m=>{notes=m}).catch(()=>{});
 import(here+'vendor/ems-tech.js').then(m=>four.font(m)).catch(()=>{});
 import(here+'../material-lab/vendor/matter-delaunay.min.js').then(m=>{M=m;[two,three,four].forEach(s=>{s.start();s.draw()})}).catch(()=>{})},{rootMargin:'700px'}).observe(safe);
window.__obWidgets={all,run(s){for(let i=0;i<s*60;i++){T+=1/60;dt=1/60;for(const x of all)x.step(1/60)}all.forEach(x=>x.draw())},pause(){held=true;run()}};
})();
