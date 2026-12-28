/* Lesson 5, "Watch the glue grow": cement grains in water, very close up, with a small picture of what the crew is doing to the slab at the same time.
   A drawing of the idea, not a simulation and not to scale. s.v is time from 0 to 1; s.dry stops the reaction when the water leaves. */
(()=>{
const C=window.__obCourse;if(!C)return;const {f,clamp,mix,ease,rnd,rr,times,at,words,INK,TAU,fine:F}=C,{P,Ln,R,U}=F;
let grains=[],spikes=[],plates=[],tufts=[],specks=[];
const STONE=['#CDD2C9','#AEB6AE','#8D9791','#6A756F','#4E5A55'],GEL=['#A9BBAB','#BECBB9','#D3DAC8','#E8E9D9','#FAF6E8'];
function make(){C.reseed(23);grains=[];let n=0;while(grains.length<32&&n++<6000){const r=grains.length<9?rr(46,64):rr(18,36),x=rr(-20,920),y=rr(-10,530);if(grains.some(g=>Math.hypot(g.x-x,g.y-y)<g.r+r+15))continue;const k=r>40?9:7,a0=rnd()*TAU,p=Array.from({length:k},(_,i)=>{const a=a0+i*TAU/k+rr(-.16,.16),q=rr(.88,1.08);return[Math.cos(a)*q*r,Math.sin(a)*q*r]});
  /* a flat top, set toward the light, and one facet for each side */
  grains.push({x,y,r,p,t:p.map(v=>[v[0]*.52-r*.13,v[1]*.52-r*.16]),c:p.map((v,i)=>{const w=p[(i+1)%k],nx=w[1]-v[1],ny=v[0]-w[0],d=(nx*-.62+ny*-.78)/(Math.hypot(nx,ny)||1);return STONE[Math.round(clamp((1-d)*2,0,4))]})})}
 spikes=[];for(const g of grains)for(let l=0;l<3;l++){const k=Math.round(g.r*[1.5,1.35,1.1][l]);for(let i=0;i<k;i++){const a=i*TAU/k+rr(-.1,.1),x=g.x+Math.cos(a)*g.r*.86,y=g.y+Math.sin(a)*g.r*.86;let L=74;for(const h of grains)if(h!==g)for(let d=8;d<L;d+=5)if(Math.hypot(x+Math.cos(a)*d-h.x,y+Math.sin(a)*d-h.y)<h.r*.95){L=d+4;break}const b=a+rr(-.3,.3),lit=Math.cos(b)*-.5+Math.sin(b)*-.6;spikes.push({x,y,cx:Math.cos(b),cy:Math.sin(b),L:L*rr(.55,1)*[1,.86,.62][l],w:rr(3.2,6)*[1.2,1,.85][l],o:rnd()*[1,.9,.6][l],k:Math.round(clamp(l+lit*1.3+rr(.2,1),0,4))})}}
 spikes.sort((a,b)=>a.k-b.k);
 plates=[];n=0;while(plates.length<17&&n++<4000){const x=rr(20,740),y=rr(20,500),r=rr(11,20);if(grains.every(g=>Math.hypot(g.x-x,g.y-y)>g.r+r+5)&&plates.every(p=>Math.hypot(p.x-x,p.y-y)>p.r+r+16))plates.push({x,y,r,a:rr(0,1),o:rnd()})}
 tufts=Array.from({length:560},()=>({x:rr(0,900),y:rr(0,520),r:rr(13,28),o:rnd(),a:rnd()*TAU,k:Math.floor(rnd()*3)+1})).filter(p=>grains.every(g=>Math.hypot(g.x-p.x,g.y-p.y)>g.r+4));
 specks=Array.from({length:60},()=>[rr(0,900),rr(0,520),rr(1.2,2.6)])}
const path=(c,p,x,y,k)=>{p.forEach((v,i)=>i?c.lineTo(x+v[0]*k,y+v[1]*k):c.moveTo(x+v[0]*k,y+v[1]*k));c.closePath()};
/* how much has reacted, 0 to 1: almost nothing while it is being mixed, then fast, then slower and slower */
const done=(v,dry)=>{const g=x=>x<.12?x*.25:.03+.97*(1-Math.exp(-3.1*(x-.12)))/(1-Math.exp(-3.1*.88));return dry&&v>.36?g(.36)+(g(v)-g(.36))*.08:g(v)};
const stage=v=>v<.08?0:v<.3?1:v<.5?2:v<.78?3:4,power=q=>clamp((q-.16)/.84)*.94;

/* ---------- the slab at the same moment, in a small picture; x runs 0 to 264 and the ground is at 128 ---------- */
const slab=(c,art='')=>`${P('M18 134H214L246 104H58z',c)}${art}${P('M58 104H246V101H59z','#C2935C')}${P('M214 134L246 104V110L216 142z','#8A6844')}${P('M15 134H215V142H15z',U('form'))}${Ln('M15 134.4H215','#F2D3A2',1.2)}${[40,112,184].map(x=>P(`M${x} 135h5v12l-2.5 4l-2.5 -4z`,'#A2743F')).join('')}`;
const bare=(c,art='')=>`${P('M18 134H214L246 104H58z',c)}${art}${P('M18 134H214V142H18z','#98A19A')}${P('M214 134L246 104V111L214 142z','#7F8983')}`;
const cracks=Ln('M84 104L78 112L88 119L80 127L86 134M164 104L170 113L160 121L168 134M122 118L132 122L160 121','#59645F',1.6);
const ripple=Ln('M52 122q14 -5 28 0t28 -1M92 113q18 -4 34 0M136 127q16 -4 30 0t20 -1','#E9ECE4',1.6)+Ln('M54 125q14 -5 28 0t28 -1M138 130q16 -4 30 0','#7F8983',1.2,'opacity=".6"');
const inset=()=>`<clipPath id="oo-in"><rect width="264" height="158" rx="10"/></clipPath><rect x="-4" y="-4" width="272" height="166" rx="13" fill="#FBF8EC"/><g clip-path="url(#oo-in)">${R(0,0,264,158,U('sky'))}<circle cx="58" cy="26" r="70" fill="${U('sun')}"/>${F.mount(200,86,56,70,80,['#94ACA6','#6F8D8B','#FBF5E6','#C9D6D2'])}${F.mount(118,86,38,60,60,['#BFCBBF','#A9BBB3','#EFE6D0','#D2D8CB'])}${P('M0 82Q70 74 140 81T264 78V158H0z','#A9BFA5')}${times(15,i=>F.fir(8+i*18+rr(-4,4),86,rr(12,22),2))}${P('M0 90Q120 84 264 90V158H0z','#A3B67A')}${P('M0 100Q120 94 264 98V158H0z','#D3C195')}
<g class="oo-when">${slab('#8F9A94',ripple)}${F.worker('y0',74,126,.5,{skin:'d',hair:'#17110E',hat:'yellow',shirt:'teal',pants:'khaki',boots:'rubber',grip:'grip',tool:Ln('M-16 -26L68 32','#B0824C',4.6)+P('M56 22L78 36L74 44L54 30z','#8F9A93')})}</g>
<g class="oo-when">${slab('#A3ABA5',Ln('M70 116H226M62 122H220','#C6CBC2',1.4))}${F.worker('y1',30,148,.5,{skin:'c',hair:'#17110E',cut:'tie',hat:'white',shirt:'navy',pants:'denim',boots:'rubber',grip:'grip',tool:Ln('M-34 -16L172 22','#C9CFC8',4.2)+P('M150 18H214L206 30H142z','#E3E7E0')+P('M142 30H206V34H142z','#8F9A93')})}</g>
<g class="oo-when">${slab('#B4BBB2',P('M84 130L92 121H176L168 130z','#C2935C')+P('M84 130H168V132H84z','#8A6844'))}${F.worker('y2',122,127,.52,{skin:'a',hair:'#7A4A2A',beard:1,hat:'white',shirt:'check',pants:'denim',boots:'rubber',grip:'grip',tool:P('M-26 6H28V10H-28z','#C9CFC8')+P('M-12 -4H14V2H-12z','#B0824C')+Ln('M0 2V7','#59645F',3)})}</g>
<g class="oo-when"><g class="oo-wet">${bare('#8D9791')}${P('M10 137Q18 118 56 100Q150 95 252 101Q250 118 220 140Q210 134 198 141Q184 134 168 141Q150 135 132 141Q112 135 94 141Q72 135 54 142Q34 134 10 137z','#D9C79C')}${P('M56 100Q150 95 252 101Q250 112 238 122Q150 108 40 110z','#EDE0BC')}${Ln('M96 102Q88 120 92 138M150 100Q146 120 150 138M204 101Q202 120 196 138','#B49F74',1.4)}${F.worker('y3',34,150,.5,{skin:'b',hair:'#2A1C14',hat:'white',shirt:'rust',pants:'grey',grip:'grip',tool:P('M-4 -5H22V3H-4z','#2F665C')+Ln('M-4 0Q-30 10 -30 60T-90 92','#2F665C',6)})}<path id="oo-mist" fill="none" stroke="#EAF5F0" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 5"/></g><g class="oo-bare">${bare('#D6D3C4',cracks)}<circle cx="58" cy="30" r="15" fill="#FFF3CB"/></g></g>
<g class="oo-when"><g class="oo-wet">${bare('#C6C9C0',Ln('M132 104L116 134','#8F9A93',1.4))}${at(150,125,1.25,F.car('oo-hc','blue',1))}</g><g class="oo-bare">${bare('#D6D3C4',cracks+Ln('M58 104L52 116L62 124L56 134M200 104L194 114L206 122L198 134','#59645F',1.6))}${at(34,150,.8,`${P('M-9 -30H9L15 0H-15z','#E58A50')}${P('M-11.5 -18H11.5L13.4 -9H-13.4z','#FBF8EC')}${P('M3 -30H9L15 0H5z','#BC6536','opacity=".6"')}${R(-18,-2,36,4,'#BC6536')}`)}${at(238,152,.8,`${P('M-9 -30H9L15 0H-15z','#E58A50')}${P('M-11.5 -18H11.5L13.4 -9H-13.4z','#FBF8EC')}${P('M3 -30H9L15 0H5z','#BC6536','opacity=".6"')}${R(-18,-2,36,4,'#BC6536')}`)}</g></g></g>`;
const H=272,GX=826,GY=428;
C.scenes.hydration={W:900,H:520,done,stage,init(){make()},reset(){},art:()=>'',
 defs:F.defs+F.lin('form',0,'#DDB37C','#B0824C'),
 over:()=>{C.reseed(9);return`${at(24,338,1,inset())}<rect x="${GX-50}" y="${GY-H-48}" width="100" height="${H+94}" rx="10" fill="#FBF8EC"/>${words(GX,GY-H-22,17,'Strength',INK)}<clipPath id="oo-gc"><rect x="${GX-18}" y="${GY-H}" width="36" height="${H}" rx="5"/></clipPath><g clip-path="url(#oo-gc)">${R(GX-18,GY-H,36,H,'#DDE1D9')}<rect id="oo-bar" x="${GX-18}" width="36" height="${H}"/>${R(GX+6,GY-H,12,H,'#14231F','opacity=".12"')}${times(9,i=>Ln(`M${GX-18} ${f(GY-H*(i+1)/10)}h8`,'#FBF8EC',1.6))}</g><path id="oo-want" stroke="#2F665C" stroke-width="3" stroke-dasharray="6 4"/><g id="oo-lab">${words(GX,GY+27,14,'Kept damp',INK)}</g>`},
 tick(t,s,$){if(s.sv===undefined||s.still)s.sv=s.v;s.sv+=(s.v-s.sv)*Math.min(1,s.dt*7);s.sd=s.still?+!!s.dry:(s.sd||0)+((s.dry?1:0)-(s.sd||0))*Math.min(1,s.dt*4);
  const q=mix(done(s.sv,0),done(s.sv,1),s.sd),o=$('ooOver');if(!o)return;const bar=$('oo-bar'),dry=s.sd>.5;
  bar.setAttribute('y',f(GY-power(q)*H));bar.setAttribute('fill',dry?'#C96A30':'#2F665C');const w=GY-power(done(s.sv,0))*H;$('oo-want').setAttribute('d',dry?`M${GX-28} ${f(w)}H${GX+28}`:'');const l=$('oo-lab').firstElementChild,n=dry?'Left to dry':'Kept damp';if(l.textContent!==n)l.textContent=n;
  const g=stage(s.sv);s.fa=s.fa||[1,0,0,0,0];o.querySelectorAll('.oo-when').forEach((e,i)=>{s.fa[i]=s.still||s.jump?+(i===g):clamp(s.fa[i]+(i===g?1:-1)*s.dt*4);e.setAttribute('opacity',f(s.fa[i]*10)/10);e.style.display=s.fa[i]?'':'none'});
  o.querySelectorAll('.oo-wet').forEach(e=>e.style.display=dry?'none':'');o.querySelectorAll('.oo-bare').forEach(e=>e.style.display=dry?'':'none');
  const a=Math.sin(t*1.5);F.pose('y0',{hip:[-10,-82],lean:30,hf:[30+8*a,-64],hb:[48+8*a,-50],ff:[14,0],fb:[-24,0],head:2,tool:[2,0,0]});F.pose('y1',{lean:8,hf:[24+12*a,-92],hb:[40+12*a,-84],ff:[16,0],fb:[-16,0],tool:[0,0,0]});
  F.pose('y2',{hip:[-20,-44],lean:46,hf:[50+12*a,-13],hb:[26,-8],rf:12,kf:[12,-8],ff:[-30,-5],tf:76,fb:[16,-1],kb:[24,-42],head:-12,tool:[2,4,0]});F.pose('y3',{hf:[30,-92],hb:[16,-88],rf:4,head:4,tool:[8,0,0]});
  $('oo-mist').setAttribute('d','M53 105Q90 92 116 112M53 103Q104 80 150 108M53 106Q78 100 92 116');$('oo-mist').setAttribute('stroke-dashoffset',f(-t*30%9))},
 /* once there are crystals the picture takes a while to draw, so it is kept and shown again until enough has changed */
 draw(c,t,s){const w=c.canvas,q=mix(done(s.sv,0),done(s.sv,1),s.sd);if(q<.12){this.paint(c,t,s);return}
  const k=this.kept=this.kept||document.createElement('canvas'),key=[w.width,Math.round(q*220),Math.round(s.sd*12),Math.round(s.sv*60)].join();if(s.keep!==key&&(s.still||t-(s.kt||0)>.07||k.width!==w.width)){if(k.width!==w.width){k.width=w.width;k.height=w.height}const x=k.getContext('2d'),z=w.width/900;x.setTransform(z,0,0,z,0,0);this.paint(x,t,s);s.keep=key;s.kt=t}
  c.drawImage(k,0,0,900,520)},
 paint(c,t,s){const v=s.sv,q=mix(done(v,0),done(v,1),s.sd),dry=s.sd*clamp((v-.36)/.16);
  const g=c.createLinearGradient(0,0,0,520);g.addColorStop(0,'#B4D6D0');g.addColorStop(1,'#5F9A9C');c.fillStyle=g;c.fillRect(0,0,900,520);if(dry>0){c.globalAlpha=dry;c.fillStyle='#E9DFC6';c.fillRect(0,0,900,520);c.globalAlpha=1}
  /* the water turns into solid as it is used up */
  const u=clamp((q-.45)/.5)*(1-.5*dry);if(u>0){c.globalAlpha=u*.62;c.fillStyle=GEL[1];c.fillRect(0,0,900,520);c.globalAlpha=1}
  /* water moving, while there is any */
  c.fillStyle='#fff';const m=s.still?0:1;c.globalAlpha=.5*(1-dry)*(1-q*.8);c.beginPath();specks.forEach(([x,y,r],i)=>{const a=x+m*7*Math.sin(t*.8+i),b=y+m*6*Math.cos(t*.6+i*2);c.moveTo(a+r,b);c.arc(a,b,r,0,7)});c.fill();c.globalAlpha=1;
  const spike=(x,y,ux,uy,L,w)=>{c.moveTo(x-uy*w*.5,y+ux*w*.5);c.lineTo(x+ux*L*.45-uy*w*.42,y+uy*L*.45+ux*w*.42);c.lineTo(x+ux*L,y+uy*L);c.lineTo(x+ux*L*.45+uy*w*.42,y+uy*L*.45-ux*w*.42);c.lineTo(x+uy*w*.5,y-ux*w*.5);c.closePath()};
  /* the last gaps fill with small tufts */
  for(let k=1;k<4;k++){c.fillStyle=GEL[k];c.beginPath();for(const p of tufts)if(p.k===k){const e=clamp((q-.36-p.o*.56)/.14);if(e)for(let i=0;i<6;i++){const a=p.a+i*TAU/6;spike(p.x,p.y,Math.cos(a),Math.sin(a),p.r*e,6)}}c.fill()}
  /* a coat on each grain, then the crystals, darkest first */
  if(q>.02){c.fillStyle=GEL[1];c.beginPath();for(const e of grains)path(c,e.p,e.x,e.y,1+.2*ease(clamp(q*2)));c.fill()}
  let now=-1;for(const n of spikes){if(n.k!==now){if(now>=0)c.fill();now=n.k;c.fillStyle=GEL[now];c.beginPath()}const k=clamp((q-n.o*.32)/.6);if(k>0)spike(n.x,n.y,n.cx,n.cy,n.L*ease(k)+4,n.w*(.6+.6*k))}c.fill();
  for(const p of plates){const k=ease(clamp((q-.24-p.o*.3)/.25));if(!k)continue;const hex=(dx,dy,z)=>{c.beginPath();for(let i=0;i<6;i++){const a=p.a+i*TAU/6;c.lineTo(p.x+dx+Math.cos(a)*p.r*k*z,p.y+dy+Math.sin(a)*p.r*k*.78*z)}c.closePath();c.fill()};c.fillStyle='#6FA39B';hex(1.5,5*k,1);c.fillStyle='#CFE6E2';hex(0,0,1);c.fillStyle='#F4FBF8';hex(-p.r*k*.1,-p.r*k*.08,.7)}
  for(const e of grains){const k=1-.32*q;if(q>.02){c.fillStyle='#D9DDCB';c.beginPath();path(c,e.p,e.x,e.y,1);c.fill()}
   e.p.forEach((a,i)=>{const j=(i+1)%e.p.length;c.fillStyle=c.strokeStyle=e.c[i];c.lineWidth=.8;c.beginPath();path(c,[a,e.p[j],e.t[j],e.t[i]],e.x,e.y,k);c.fill();c.stroke()});c.fillStyle='#BFC6BD';c.beginPath();path(c,e.t,e.x,e.y,k);c.fill()}
  if(dry>0){c.strokeStyle='#8A7450';c.lineJoin='round';c.globalAlpha=dry*.9;for(const [x,y,dx,dy] of [[150,0,.8,1],[560,520,-.4,-1],[770,150,-1,.4]]){let a=x,b=y;C.reseed(x+7);for(let i=0;i<9*dry;i++){c.lineWidth=5-i*.5;c.beginPath();c.moveTo(a,b);a+=dx*26+rr(-14,14);b+=dy*24+rr(-14,14);c.lineTo(a,b);c.stroke()}}c.globalAlpha=1}}
};
})();
