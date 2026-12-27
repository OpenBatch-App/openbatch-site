/* Six small experiments on /open-materials/, one for each kind of material. Every picture is a 360 by 180 stage drawn on a 2D canvas.
   Matter.js (MIT) makes the pieces fall, stack and push each other. d3-delaunay (ISC) breaks the old concrete into pieces and finds
   which grains are neighbours. Both are in vendor/.
   The cards play one after another while the section is on screen, and again when someone presses the picture or its button.
   With reduced motion nothing plays by itself: each picture shows its finished state, and a press shows the finished state again.
   These are teaching drawings: sizes, amounts and timing are not to scale, so never add numbers or results to them.
   Retake the stills (still-<kind>.webp) with window.__obMatLab.finish() if a drawing changes. */
import {Engine,Bodies,Body,Composite,Events,Vertices,Delaunay} from './vendor/matter-delaunay.min.js';
const W=360,H=180,TAU=2*Math.PI,STEP=1000/60;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,ease=p=>{p=clamp(p);return p*p*(3-2*p)},out=p=>1-(1-clamp(p))**3;
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;

/* ---------- drawing ---------- */
const trace=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath()};
const fill=(c,pts,col)=>{trace(c,pts);c.fillStyle=col;c.fill()};
/* flat shading: a darker edge and a lighter face pushed toward the light, up and to the left */
function lit(c,pts,x,y,r,[dark,light],k=.74){fill(c,pts,dark);fill(c,pts.map(p=>({x:x+(p.x-x)*k-r*.1,y:y+(p.y-y)*k-r*.14})),light)}
const ring=(n,r,rand,wob)=>Array.from({length:n},(_,i)=>{const a=(i+.55*rand())/n*TAU,q=r*(1-wob*rand());return{x:Math.cos(a)*q,y:Math.sin(a)*q}});
function sky(c,a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)}
const inside=(poly,x,y)=>Vertices.contains(poly,{x,y});

/* ---------- a stage with gravity, side walls and a floor ---------- */
class Stage{
 constructor(o={}){this.floorY=o.floor??166;this.e=Engine.create({gravity:{x:0,y:o.g??1}});this.w=this.e.world;this.all=[];
  const s={isStatic:true,friction:.7};Composite.add(this.w,[Bodies.rectangle(W/2,this.floorY+40,W+200,80,s),Bodies.rectangle(-40,0,80,900,s),Bodies.rectangle(W+40,0,80,900,s)]);
  /* an unseen finger that pushes the pieces when a mouse moves over them */
  this.finger=Bodies.circle(-99,-99,15,{isStatic:true});Composite.add(this.w,this.finger)}
 add(b,d={}){b.plugin=d;Composite.add(this.w,b);this.all.push(b);return b}
 drop(b){Composite.remove(this.w,b);this.all=this.all.filter(a=>a!==b)}
 clear(){for(const b of this.all)Composite.remove(this.w,b);this.all=[]}
 poke(x,y){const f=this.finger,v={x:clamp(x-f.position.x,-9,9),y:clamp(y-f.position.y,-9,9)};Body.setPosition(f,{x,y});Body.setVelocity(f,f.position.x<-50?{x:0,y:0}:v)}
 step(){Engine.update(this.e,STEP);for(const b of this.all)if(b.position.y>H+80||b.position.y<-900)this.drop(b)}}
const at=b=>b.vertices,from=pts=>{const c=Vertices.centre(pts);return[c,Bodies.fromVertices(c.x,c.y,[pts],{friction:.6,frictionStatic:.8,restitution:.05})]};

/* 1. Cement replacements: part of the cement goes, and slag, fly ash, clay and ground glass take its place */
function blend(){const s=new Stage({floor:168});let r,t,due;
 const GREY=[['#59666C','#7D8A8F'],['#4F5C62','#6E7B81'],['#667379','#8C989C']];
 const NEW=[['slag','#C9BF9F','#F5EFDC'],['ash','#8E6F4C','#C9A877'],['clay','#A85C3A','#DB8E67'],['glass','#3F9A94','#93D6CF']];
 const grain=(x,y,k)=>{const q=8.2+3.6*r();let b;if(k==='ash')b=Bodies.circle(x,y,q*.86,{friction:.3});else if(k==='clay')b=Bodies.rectangle(x,y,q*2.3,q*.95,{friction:.6,chamfer:{radius:1.6}});
  else b=Bodies.fromVertices(x,y,[Vertices.hull(ring(k==='glass'?4:7,q*(k==='glass'?1.25:1.05),r,k==='glass'?.3:.16))],{friction:.6});Body.setAngle(b,r()*TAU);return b};
 return{s,
  reset(){r=rng(71);s.clear();t=-1;for(let i=0;i<124;i++)s.add(grain(12+(i*.618%1)*(W-24),150-(i/124)*420,'cement'),{c:GREY[i%3],k:'cement',a:1})},
  settle(){for(let i=0;i<420;i++)s.step()},
  /* a wave runs across the heap: two grains in five shrink, and another material grows in the same spot with a small hop */
  act(){t=0;due=s.all.filter((_,i)=>i%5<2).map((b,i)=>({b,at:.25+b.position.x/W*1.7+r()*.25,k:NEW[i%4]})).sort((a,b)=>a.at-b.at)},
  step(dt){if(t>=0){t+=dt;while(due.length&&t>due[0].at){const{b,k:[k,d,l]}=due.shift(),{x,y}=b.position;s.drop(b);const n=s.add(grain(x,y,k),{c:[d,l],k,a:0});Body.setVelocity(n,{x:(r()-.5)*2,y:-2.6-2.4*r()})}
    for(const b of s.all)if(b.plugin.a<1)b.plugin.a=Math.min(1,b.plugin.a+dt*4)}s.step()},
  long:4,
  draw(c){sky(c,'#E4EAE2','#CBD7CE');c.fillStyle='#A9B8AE';c.fillRect(0,168,W,12);c.fillStyle='#BCC9C0';c.fillRect(0,168,W,3);
   for(const b of s.all){const p=b.plugin,{x,y}=b.position;const z=out(p.a);if(p.k==='ash'){const q=b.circleRadius*z;c.fillStyle=p.c[0];c.beginPath();c.arc(x,y,q,0,TAU);c.fill();c.fillStyle=p.c[1];c.beginPath();c.arc(x-q*.12,y-q*.16,q*.76,0,TAU);c.fill();c.fillStyle='#EBD7B4';c.beginPath();c.arc(x-q*.36,y-q*.4,q*.2,0,TAU);c.fill()}
    else lit(c,z<1?at(b).map(v=>({x:x+(v.x-x)*z,y:y+(v.y-y)*z})):at(b),x,y,9*z,p.c,p.k==='clay'?.8:.74)}}}}

/* 2. Captured CO2: gas drifts down, meets the stones and stays on them as pale mineral crystals */
function carbon(){const s=new Stage({floor:166});let r,t,due,gas,grown;
 const STONE=[['#5C6B66','#83938D'],['#6B6558','#968E7D'],['#54646B','#7B8D94']];
 const bed=[[34,30],[92,24],[143,31],[203,25],[259,32],[320,28],[66,21],[232,19],[175,20]];
 const land=(b,x,y,big)=>{const a=Math.atan2(y-b.position.y,x-b.position.x)-b.angle;for(let i=0;i<(big||6);i++){const q=a+(r()-.5)*.95;grown.push({b,a:q,s:3.2+4.6*r(),turn:(r()-.5)*1.1,p:0,wait:r()*.45})}};
 return{s,
  reset(){r=rng(29);s.clear();t=-1;gas=[];grown=[];due=[];bed.forEach(([x,q],i)=>{const pts=Vertices.hull(ring(11,q,r,.13));s.add(Bodies.fromVertices(x,i>5?70:130,[pts],{friction:.8,density:.01}),{c:STONE[i%3],r:q})})},
  settle(){for(let i=0;i<260;i++)s.step()},
  act(){t=0;for(let i=0;i<64;i++)due.push(i*.045)},
  step(dt){if(t>=0)t+=dt;
   while(due.length&&t>due[0]){due.shift();gas.push({x:10+r()*(W-20),y:-10-r()*12,vx:(r()-.5)*26,vy:58+r()*34,a:r()*TAU,va:(r()-.5)*3,ph:r()*9})}
   for(const g of gas){g.x+=(g.vx+Math.sin(t*2+g.ph)*16)*dt;g.y+=g.vy*dt;g.a+=g.va*dt;if(g.x<8||g.x>W-8)g.vx*=-1;for(const b of s.all)if(Math.hypot(b.position.x-g.x,b.position.y-g.y)<b.plugin.r+7&&inside(at(b).map(v=>({x:b.position.x+(v.x-b.position.x)*1.22,y:b.position.y+(v.y-b.position.y)*1.22})),g.x,g.y)){g.hit=1;land(b,g.x,g.y);break}if(g.y>164)g.hit=1}
   gas=gas.filter(g=>!g.hit);for(const g of grown)if((g.wait-=dt)<0)g.p=Math.min(1,g.p+dt*1.7);s.step()},
  long:6,
  draw(c){sky(c,'#173F37','#22584B');c.fillStyle='#0F2F28';c.fillRect(0,166,W,14);
   for(const b of s.all)lit(c,at(b),b.position.x,b.position.y,b.plugin.r*.6,b.plugin.c,.84);
   for(const g of grown){if(!g.p)continue;const b=g.b,a=b.angle+g.a,q=edge(b,a),x=b.position.x+Math.cos(a)*q,y=b.position.y+Math.sin(a)*q,k=g.s*out(g.p),d=a+g.turn,u=Math.cos(d),v=Math.sin(d);
    const P=(l,w)=>({x:x+u*l*k-v*w*k,y:y+v*l*k+u*w*k});fill(c,[P(-.5,-.62),P(.75,-.5),P(1.25,.12),P(.55,.62),P(-.5,.5)],'#CFC9AE');fill(c,[P(-.35,-.5),P(.7,-.42),P(1.02,.06),P(.3,.16)],'#FBF7E6')}
   for(const g of gas){const u=Math.cos(g.a),v=Math.sin(g.a);c.strokeStyle='#A9C6BC';c.lineWidth=2;c.beginPath();c.moveTo(g.x-u*7,g.y-v*7);c.lineTo(g.x+u*7,g.y+v*7);c.stroke();
    for(const k of[-1,1]){c.fillStyle='#E98B6B';c.beginPath();c.arc(g.x+u*7*k,g.y+v*7*k,3.5,0,TAU);c.fill()}c.fillStyle='#F2F5EE';c.beginPath();c.arc(g.x,g.y,3.9,0,TAU);c.fill()}}}}
/* how far a body's outline is from its middle in one direction */
function edge(b,a){const{x,y}=b.position,u=Math.cos(a),v=Math.sin(a),p=b.vertices;let best=b.plugin.r*.9;for(let i=0;i<p.length;i++){const m=p[i],n=p[(i+1)%p.length],ex=n.x-m.x,ey=n.y-m.y,d=u*ey-v*ex;if(Math.abs(d)<1e-6)continue;const l=((m.x-x)*ey-(m.y-y)*ex)/d,k=((m.x-x)*v-(m.y-y)*u)/d;if(l>0&&k>=0&&k<=1)best=l}return best}

/* 3. Alternative binders: water goes in, needles grow from grain to grain, and the gaps close */
function binder(){let t=-1,grains,links;const r=rng(53);
 let pts=Array.from({length:40},()=>[r()*W,r()*H]);
 for(let k=0;k<60;k++){const v=Delaunay.from(pts).voronoi([-24,-24,W+24,H+24]);pts=pts.map((p,i)=>{const c=v.cellPolygon(i);if(!c)return p;const q=Vertices.centre(c.slice(0,-1).map(([x,y])=>({x,y})));return[q.x,q.y]})}
 const TONE=[['#B9B08E','#F1EAD3'],['#B9B08E','#F1EAD3'],['#C48A3A','#F0C069'],['#8FA9A0','#D3E2DA']];
 grains=pts.map(([x,y],i)=>{const q=12.5+r()*5.5;return{x,y,q,c:TONE[Math.floor(r()*4)],pts:ring(8,q,r,.22),ph:r()*9}});
 const D=Delaunay.from(pts);links=[];pts.forEach((_,i)=>{for(const j of D.neighbors(i))if(j>i&&Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])<72)for(const[m,n]of[[i,j],[j,i]])for(let k=0;k<6;k++)links.push({a:grains[m],b:grains[n],off:(r()-.5)*1.15,end:(r()-.5)*15,reach:.5+.24*r(),at:1.5+pts[m][1]/H*.7+r()*1.1,w:1.1+r()*1.1})});
 return{reset(){t=-1},settle(){},act(){t=0},step(dt){if(t>=0)t+=dt},long:5.6,
  draw(c){const T=Math.max(t,0),wet=out(T/1.5),hard=ease((T-3.2)/1.5);sky(c,'#EDE9DA','#DDD6C0');
   if(wet>0){const y=H*wet*1.08;c.fillStyle='#7FB8C9';c.beginPath();c.moveTo(0,0);c.lineTo(W,0);for(let x=W;x>=0;x-=12)c.lineTo(x,y-6+Math.sin(x*.05+T*6)*4*(1-wet));c.closePath();c.fill()}
   if(hard>0){c.globalAlpha=hard;c.fillStyle='#A9BDB2';c.fillRect(0,0,W,H);c.globalAlpha=1}
   c.lineCap='round';for(const l of links){const p=out((T-l.at)/1.5);if(p<=0)continue;const a=Math.atan2(l.b.y-l.a.y,l.b.x-l.a.x),x=l.a.x+Math.cos(a+l.off)*l.a.q*.75,y=l.a.y+Math.sin(a+l.off)*l.a.q*.75,X=mix(l.a.x,l.b.x,l.reach)-Math.sin(a)*l.end,Y=mix(l.a.y,l.b.y,l.reach)+Math.cos(a)*l.end;
    c.lineWidth=l.w+hard*2.2;c.strokeStyle=l.w>1.6?'#FBFAF2':'#E3EBE2';c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,p),mix(y,Y,p));c.stroke()}
   for(const g of grains){const j=t>=0?(1-ease((T-1)/1.2))*wet:0,x=g.x+Math.sin(T*5+g.ph)*2*j,y=g.y+Math.cos(T*4+g.ph)*2*j,k=1-.14*ease((T-1.4)/2.4);lit(c,g.pts.map(p=>({x:x+p.x*k,y:y+p.y*k})),x,y,g.q,g.c)}}}}

/* 4. Recycled aggregate: jaws break an old piece of concrete; the coarse pieces stay on the screen and the fines fall through */
function crush(){const s=new Stage({floor:170}),DECK=122;let r,t,pieces,broken;
 for(let x=2;x<W;x+=14.6)Composite.add(s.w,Bodies.circle(x,DECK,2.4,{isStatic:true,friction:.5}));
 const block=[[112,24],[150,15],[226,18],[252,34],[256,78],[238,118],[122,118],[104,70]].map(([x,y])=>({x,y}));
 /* keep the part of a cell that lies inside the block */
 const cut=(poly,clip)=>{let o=poly;for(let i=0;i<clip.length&&o.length;i++){const a=clip[i],b=clip[(i+1)%clip.length],side=p=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x),n=[];o.forEach((p,j)=>{const q=o[(j+1)%o.length],sp=side(p),sq=side(q);if(sp>=0)n.push(p);if(sp*sq<0){const k=sp/(sp-sq);n.push({x:mix(p.x,q.x,k),y:mix(p.y,q.y,k)})}});o=n}return o};
 const pr=rng(17),stones=[];for(let k=0;k<900&&stones.length<34;k++){const q=5+pr()*6,x=100+pr()*160,y=14+pr()*108;if(stones.every(o=>Math.hypot(o.x-x,o.y-y)>o.q+q+1.5))stones.push({x,y,q,pts:ring(8,q,pr,.25).map(p=>({x:p.x+x,y:p.y+y})),c:['#8B8272','#A79A83','#6F7C7C','#BDAF94'][stones.length%4]})}
 const seeds=[];for(let k=0;k<4000&&seeds.length<46;k++){const x=102+pr()*156,y=14+pr()*106,m=11+17*clamp(1-Math.abs(x-180)/70);if(seeds.every(o=>Math.hypot(o[0]-x,o[1]-y)>m))seeds.push([x,y])}
 const vor=Delaunay.from(seeds).voronoi([90,0,270,130]),cells=seeds.map((_,i)=>cut(vor.cellPolygon(i).slice(0,-1).map(([x,y])=>({x,y})),block)).filter(p=>p.length>2&&Vertices.area(p)>14);
 const face=(c,pts)=>{fill(c,pts,'#B4B8AF');c.save();trace(c,pts);c.clip();for(const o of stones)fill(c,o.pts,o.c);c.restore()};
 return{s,
  reset(){r=rng(91);s.clear();t=-1;broken=false},settle(){},act(){t=0},
  step(dt){if(t>=0)t+=dt;if(t>.95&&!broken){broken=true;
    for(const p of cells){const[o,b]=from(p);s.add(b,{o,p,big:Vertices.area(p)>200});Body.setVelocity(b,{x:(o.x-180)*.028+(r()-.5)*1.2,y:-1.2*r()-.3});Body.setAngularVelocity(b,(r()-.5)*.12)}
    for(let i=0;i<70;i++){const q=1.5+r()*1.9;s.add(Bodies.polygon(116+r()*128,30+r()*80,5,q,{friction:.4}),{f:['#C9CBC0','#A9AEA5','#BDAF94'][i%3]})}}s.step()},
  long:5.4,
  draw(c){sky(c,'#F0E6D3','#E2D3B8');c.fillStyle='#B7A483';c.fillRect(0,170,W,10);
   if(!broken){const j=t>.55?Math.sin(t*90)*.8:0;c.save();c.translate(j,0);face(c,block);trace(c,block);c.strokeStyle='#8E948B';c.lineWidth=1.4;c.stroke();
     const p=clamp((t-.5)/.4);if(p>0){c.strokeStyle='#3E4743';c.lineWidth=1.5;c.globalAlpha=p;for(const q of cells){trace(c,q);c.stroke()}c.globalAlpha=1}c.restore()}
   for(const b of s.all){const p=b.plugin;if(p.f){fill(c,at(b),p.f);continue}c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);c.translate(-p.o.x,-p.o.y);face(c,p.p);trace(c,p.p);c.strokeStyle='#7C837A';c.lineWidth=1;c.stroke();c.restore()}
   c.fillStyle='#4D6A60';for(let x=2;x<W;x+=14.6){c.beginPath();c.arc(x,DECK,2.4,0,TAU);c.fill()}c.fillRect(0,DECK+2.2,W,1.6);
   /* the jaws come in, squeeze and go back */
   const k=t<0?0:t<.55?ease(t/.55):t<1?1+.05*ease((t-.55)/.4):1-ease((t-1)/.7);for(const m of[-1,1]){const x=180+m*(77+150*(1-k));c.save();c.translate(x,0);c.scale(m,1);const teeth=[{x:120,y:12}];for(let i=0;i<=8;i++)teeth.push({x:i%2?0:7,y:12+i*12});teeth.push({x:120,y:108});fill(c,teeth,'#2F5A4E');fill(c,[{x:14,y:18},{x:120,y:18},{x:120,y:28},{x:14,y:28}],'#4E8272');c.restore()}}}}

/* 5. Fibers: the slab is pulled, a crack opens, and the fibers across it hold the two sides. Drag the picture to pull it by hand */
function fiber(){const r=rng(37),L=22,R=W-22,TOP=60,BOT=158;let t=-1,o=0,v=0,hand=null;
 const crack=[];for(let y=TOP;y<=BOT;y+=7)crack.push({x:180+(r()-.5)*13+Math.sin(y*.07)*5,y});const cx=y=>{const i=clamp((y-TOP)/7,0,crack.length-1.001),k=Math.floor(i);return mix(crack[k].x,crack[k+1].x,i-k)};
 const stones=[];for(let k=0;k<2000&&stones.length<74;k++){const q=4+r()*7.5,x=L+r()*(R-L),y=TOP+r()*(BOT-TOP);if(Math.abs(x-cx(clamp(y,TOP,BOT)))>q+1.5&&x>L+q&&x<R-q&&y>TOP+q&&y<BOT-q&&stones.every(m=>Math.hypot(m.x-x,m.y-y)>m.q+q+2.2))stones.push({x,y,q,pts:ring(8,q,r,.22).map(p=>({x:p.x+x,y:p.y+y})),c:[['#7C8B8A','#97A6A4'],['#A0927A','#BDAF96'],['#6B7B80','#85959A']][stones.length%3],m:x<cx(y)?-1:1})}
 const loose=Array.from({length:34},()=>{const x=L+12+r()*(R-L-24),y=TOP+9+r()*(BOT-TOP-18);return{x,y,a:(r()-.5)*2.4,l:9+r()*7,b:(r()-.5)*7}}).filter(f=>Math.abs(f.x-cx(f.y))>21);
 const span=Array.from({length:9},(_,i)=>{const y=TOP+9+i*10;return{y,l:17+r()*13,r:17+r()*13,dl:(r()-.5)*15,dr:(r()-.5)*15,sag:(r()-.5)*15}});
 const strand=(c,a,b,m,w)=>{c.strokeStyle='#255F9A';c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(m.x,m.y,b.x,b.y);c.stroke();c.strokeStyle='#7FB4E6';c.lineWidth=w*.4;c.stroke()};
 return{reset(){t=-1;o=v=0},settle(){},act(){t=0},drag(d){hand=d==null?null:clamp(d,0,64)},
  step(dt){if(t>=0)t+=dt;const goal=hand!=null?hand*.55:t<.35?0:21*ease((t-.35)/.5);v+=((goal-o)*170-v*9)*dt;o=Math.max(0,o+v*dt)},
  long:4.6,
  draw(c){sky(c,'#DCE8EA','#C4D6D8');const pull=t<0&&hand==null?0:1;
   for(const m of[-1,1]){const d=m*o/2,pts=m<0?[{x:L,y:TOP},...crack,{x:L,y:BOT}]:[{x:R,y:TOP},...crack,{x:R,y:BOT}];c.save();c.translate(d,0);fill(c,pts,'#BFC5BD');c.save();trace(c,pts);c.clip();c.fillStyle='#D5D9D0';c.fillRect(0,TOP,W,5);c.fillStyle='#A5ADA5';c.fillRect(0,BOT-5,W,5);for(const s of stones)if(s.m===m)lit(c,s.pts,s.x,s.y,s.q,s.c,.8);c.restore();
    c.lineCap='round';for(const f of loose)if((f.x<cx(f.y)?-1:1)===m){const u=Math.cos(f.a)*f.l,w=Math.sin(f.a)*f.l;strand(c,{x:f.x-u,y:f.y-w},{x:f.x+u,y:f.y+w},{x:f.x-w*.3+f.b,y:f.y+u*.3+f.b},2)}
    if(o<1.2&&t>.2||o>=1.2){c.strokeStyle='#4B5753';c.lineWidth=1.3;c.beginPath();crack.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke()}
    /* the clamp that pulls this side */
    const e=m<0?L:R;fill(c,[[0,50],[13,50],[13,168],[0,168]].map(([x,y])=>({x:e+m*(6-x),y})),'#23483F');fill(c,[[2,56],[5,56],[5,162],[2,162]].map(([x,y])=>({x:e+m*(6-x),y})),'#4E8272');
    const q=pull*clamp(o/14)*6;c.fillStyle='#D9822B';c.beginPath();const ax=e+m*(9+q);c.moveTo(ax+m*7,109);c.lineTo(ax,102);c.lineTo(ax,116);c.closePath();c.globalAlpha=clamp(o/6);c.fill();c.globalAlpha=1;c.restore()}
   const tight=clamp(o/18);for(const f of span){const x=cx(f.y),a={x:x-f.l-o/2,y:f.y+f.dl},b={x:x+f.r+o/2,y:f.y+f.dr};strand(c,a,b,{x:(a.x+b.x)/2,y:(a.y+b.y)/2+f.sag*(1-.85*tight)},2.8)}}}}

/* 6. Something else: a sample tray. A shape is drawn and drops in. With a mouse or pen, people can draw their own */
function tray(){const s=new Stage({floor:160});let r=rng(5),t=-1,n=0,pen=null,made=null;
 const TONE=[['#6E9A3C','#A9D06B'],['#B25F3C','#E19A74'],['#3F7E92','#86BFD0'],['#A5822E','#E3C065'],['#6F6491','#A99FC9']];
 const guess=()=>{const k=n%5,q=21+r()*7;return k===1?Array.from({length:16},(_,i)=>({x:Math.cos(i/16*TAU)*q*1.25,y:Math.sin(i/16*TAU)*q*.72})):k===3?ring(5,q*1.1,r,.05):Vertices.hull(ring(6+k*2,q*1.1,r,.35))};
 const put=(pts,vx=0)=>{const h=Vertices.hull(pts.map(p=>({x:p.x,y:p.y})));if(h.length<3||Vertices.area(h)<90)return false;const[,b]=from(h);s.add(b,{c:TONE[n++%5]});Body.setAngularVelocity(b,(r()-.5)*.08);while(s.all.length>13)s.drop(s.all[0]);return true};
 return{s,own:true,
  reset(){r=rng(5);s.clear();n=0;t=-1;made=null;pen=null;for(const x of[70,150,250,300]){const g=guess().map(p=>({x:p.x+x,y:p.y+100-(x===300?60:0)}));put(g)}},
  settle(){for(let i=0;i<260;i++)s.step()},
  act(){const x=90+r()*180;made=guess().map(p=>({x:p.x+x,y:p.y+42}));t=0},
  pen(k,x,y){if(k==='down'){pen=[{x,y}];return}if(!pen)return;if(k==='move'){const l=pen[pen.length-1];if(Math.hypot(l.x-x,l.y-y)>2.5&&pen.length<400)pen.push({x:clamp(x,4,W-4),y:clamp(y,4,150)});return}const p=pen;pen=null;return p.length>5&&put(p)},
  step(dt){if(t>=0){t+=dt;if(t>1.25&&made){put(made);made=null}}s.step()},
  long:3.6,
  draw(c){sky(c,'#F6F7F1','#E7ECDF');c.strokeStyle='#D5DDCB';c.lineWidth=1;c.beginPath();for(let x=20;x<W;x+=20){c.moveTo(x,0);c.lineTo(x,160)}for(let y=20;y<160;y+=20){c.moveTo(0,y);c.lineTo(W,y)}c.stroke();
   c.fillStyle='#17443A';c.fillRect(0,160,W,20);c.fillStyle='#4E8272';c.fillRect(0,160,W,4);
   for(const b of s.all)lit(c,at(b),b.position.x,b.position.y,16,b.plugin.c,.82);
   const line=(p,k,shut)=>{c.save();c.strokeStyle='#17443A';c.lineWidth=2.6;c.lineJoin=c.lineCap='round';c.setLineDash([6,6]);c.beginPath();const q=shut?[...p,p[0]]:p,e=k*(q.length-1);c.moveTo(q[0].x,q[0].y);for(let i=1;i<=e;i++)c.lineTo(q[i].x,q[i].y);const f=Math.floor(e);if(f<q.length-1)c.lineTo(mix(q[f].x,q[f+1].x,e-f),mix(q[f].y,q[f+1].y,e-f));c.stroke();c.restore()};
   if(made&&t>=0){if(t>1){c.globalAlpha=ease((t-1)/.25);fill(c,made,TONE[n%5][1]);c.globalAlpha=1}line(made,ease(t/1),true)}if(pen&&pen.length>1)line(pen,1,false)}}}

const KINDS={blend,carbon,binder,crush,fiber,tray};

/* ---------- the player ---------- */
export function start(root){
 const still=matchMedia('(prefers-reduced-motion: reduce)'),pause=root.querySelector('.sc-pause');let paused=still.matches,seen=false,raf=0,last=0,turn=0,wait=.6;
 const cards=[...root.querySelectorAll('.om-pic')].map(el=>{const k=KINDS[el.dataset.mat](),cv=document.createElement('canvas'),btn=el.querySelector('button'),c=cv.getContext('2d');cv.setAttribute('aria-hidden','true');el.append(cv);
  k.reset();k.settle();const o={el,k,cv,c,busy:0,veil:0,hold:0,again:false,vis:false};
  const size=()=>{const w=el.clientWidth,d=Math.min(2,devicePixelRatio||1);if(!w)return;cv.width=Math.round(w*d);cv.height=Math.round(w*d*H/W);paint(o)};new ResizeObserver(size).observe(el);
  btn.hidden=false;btn.addEventListener('click',()=>{o.hold=16;play(o)});
  const spot=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width*W,(e.clientY-b.top)/b.height*H]};let down=null;
  cv.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=spot(e);down={x,y,id:e.pointerId};if(e.pointerType!=='touch'){if(k.pen){k.pen('down',x,y);cv.setPointerCapture(e.pointerId)}else if(k.drag)cv.setPointerCapture(e.pointerId)}});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const[x,y]=spot(e);if(k.drag){if(down&&Math.abs(x-down.x)>3){down.moved=true;k.drag(Math.abs(x-down.x));wake(o,2)}}else if(k.pen){if(down){k.pen('move',x,y);down.moved=down.moved||Math.hypot(x-down.x,y-down.y)>6;wake(o,3)}}else if(k.s){k.s.poke(x,y);wake(o,2.5)}});
  const up=e=>{const d=down;down=null;if(k.drag){k.drag(null);if(d?.moved){wake(o,3);return}}if(k.pen&&d){const made=k.pen('up');if(d.moved){if(made)wake(o,4);return}}if(d&&e.type==='pointerup'){o.hold=16;play(o)}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{down=null;k.drag?.(null);k.pen?.('up')});
  cv.addEventListener('pointerleave',()=>{if(k.s)k.s.poke(-99,-99)});
  return o});
 function paint(o){const{c,cv,k}=o;c.setTransform(cv.width/W,0,0,cv.width/W,0,0);k.draw(c);if(o.veil>0){c.globalAlpha=ease(o.veil);c.fillStyle='#F4F6F0';c.fillRect(0,0,W,H);c.globalAlpha=1}}
 const wake=(o,s)=>{o.hold=Math.max(o.hold,8);o.busy=Math.max(o.busy,s);run()};
 /* run a card to its finished state at once */
 const end=o=>{if(!o.k.own||!o.used){o.k.reset();o.k.settle()}o.k.act();for(let t=0;t<o.k.long+1;t+=1/60)o.k.step(1/60);o.used=true;o.busy=0;o.veil=0;paint(o)};
 function play(o){if(still.matches){end(o);return}if(o.used&&!o.k.own){o.fade=true}else begin(o);o.busy=o.k.long+.8;run()}
 function begin(o){if(o.used&&!o.k.own){o.k.reset();o.k.settle()}o.used=true;o.k.act()}
 function run(){if(!raf&&seen)raf=requestAnimationFrame(tick)}
 function tick(now){raf=0;const dt=Math.min(.05,last?(now-last)/1000:1/60);last=now;let on=false;
  for(const o of cards){o.hold-=dt;if(o.busy<=0)continue;on=true;o.busy-=dt;
   if(o.fade){o.veil+=dt*5;if(o.veil>=1){o.fade=false;begin(o)}}else if(o.veil>0)o.veil=Math.max(0,o.veil-dt*4);
   o.left=(o.left||0)+dt;for(let i=0;o.left>=1/60&&i<3;i++){o.left-=1/60;if(!o.fade)o.k.step(1/60)}if(o.left>.1)o.left=0;if(o.vis)paint(o)}
  if(!paused){on=true;wait-=dt;if(wait<=0){for(let i=0;i<cards.length;i++){const o=cards[turn++%cards.length];if(o.vis&&o.hold<=0&&o.busy<=0){play(o);break}}wait=2.7}}
  if(on)run();else last=0}
 const io=new IntersectionObserver(es=>{for(const e of es){const o=cards.find(q=>q.el===e.target);o.vis=e.isIntersecting}seen=cards.some(o=>o.vis)&&!document.hidden;if(seen){last=0;run()}else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.35});cards.forEach(o=>io.observe(o.el));
 document.addEventListener('visibilitychange',()=>{seen=cards.some(o=>o.vis)&&!document.hidden;if(seen){last=0;run()}});
 const label=()=>{pause.hidden=still.matches;pause.textContent=paused?'Play motion':'Pause motion'};
 pause.addEventListener('click',()=>{paused=!paused;if(paused)for(const o of cards){o.hold=0}else wait=.2;label();run()});still.addEventListener('change',()=>{paused=still.matches;if(paused)cards.forEach(end);label();run()});label();
 if(still.matches)cards.forEach(end);
 root.classList.add('on');window.__obMatLab={cards,finish(){paused=true;seen=false;cancelAnimationFrame(raf);raf=0;cards.forEach(end)}}}
