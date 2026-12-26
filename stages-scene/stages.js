/* Technology, "What's demonstrated, planned and possible": three scenes, loaded by scene.js.
   How real each thing is decides how it is drawn, and that is the rule to keep:
   done = solid models that work; planned = a line drawing on blueprint paper; possible = loose dots that never close up.
   When Phase II has been poured, move its scene to solid models. Drawing: three.js, with the shapes in products-3d/.
   Timing: Anime.js, through the player in explain-scene/scene.js. Illustrations only: no times, temperatures or quantities. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
const{mix,clamp,smooth,group,box,cyl,bar,mesh,M}=K,V=(...a)=>new T.Vector3(...a),TAU=Math.PI*2;
let seed=23;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;

export function start(cards,player,BTN){
const gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.04;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.setClearColor(0,0);
/* view: [target x, target height, distance, turn, height angle] */
function stage(view){const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1.6,.1,80);
 return{scene,cam,aim(turn){const[x,y,d,a,h]=view,r=d*Math.max(1,1.6/cam.aspect),b=a+turn;cam.position.set(x+r*Math.sin(b)*Math.cos(h),y+r*Math.sin(h),r*Math.cos(b)*Math.cos(h));cam.lookAt(x,y,0)}}}

/* ---------- done: solid ---------- */
/* a square beam of unit length that can be stretched between two points */
function beam(r,mat){const o=mesh(new T.BoxGeometry(r*2,1,r*2),mat);o.between=(a,b)=>{const d=b.clone().sub(a),l=d.length();o.position.copy(a).add(b).multiplyScalar(.5);o.scale.y=l;o.quaternion.setFromUnitVectors(V(0,1,0),d.multiplyScalar(1/l))};return o}
function done(){const st=stage([.5,1.1,13.7,-.12,.24]),S=st.scene;
 const pm=new T.PMREMGenerator(gl);S.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose();S.environmentIntensity=.5;
 const sun=new T.DirectionalLight('#FFF3E0',2.1);sun.position.set(-4,8,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=5;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:24});
 const floor=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.42,color:'#03110D'}));floor.receiveShadow=true;S.add(sun,floor);
 const PX=.1,pl=K.plant(),bg=K.buggy(),fm=K.forms(),sk=K.sack(),dry=K.fall(150,.04),wet=K.fall(60,.035,M.water),fill=K.fall(70,.05,M.fresh),dump=K.fall(70,.06,M.fresh);
 pl.position.set(PX,0,-.35);fm.position.set(4.15,0,.35);fm.scale.set(.8,.9,.8);sk.scale.setScalar(.56);sk.label.visible=false;
 /* material handler: the boom is redrawn from its pivot to the hook */
 const HX=-3.15,Y=new T.MeshStandardMaterial({color:'#D8A23C',roughness:.5}),wheel=(x,z)=>{const w=group(cyl(.3,.3,.2,M.rubber,0,0,0,36),cyl(.15,.15,.21,M.galv,0,0,0,24));w.rotation.x=Math.PI/2;w.position.set(x,.3,z);return w};
 const cab=group(box(.56,.06,.4,Y,0,.62,0,.02),box(.5,.5,.36,M.glass,0,.34,0,.03),...[-.25,.25].flatMap(x=>[-.18,.18].map(z=>box(.045,.56,.045,Y,x,.34,z,.01))));cab.position.set(-.1,.62,.3);
 const hd=group(box(1.75,.3,.62,Y,0,.5,0,.06),box(.6,.3,.5,Y,-.55,.75,-.08,.05),cab,...[-.55,.58].flatMap(x=>[-.42,.42].map(z=>wheel(x,z))),box(.1,.18,.6,M.dark,.9,.42,0,.02));hd.position.x=HX;
 const outer=beam(.12,Y),inner=beam(.085,M.steel),pin=cyl(.09,.09,.34,M.dark,0,0,0,24);pin.rotation.x=Math.PI/2;const forks=group(box(.46,.05,.07,M.dark,.12,0,.12,.01),box(.46,.05,.07,M.dark,.12,0,-.12,.01),box(.07,.26,.34,M.dark,-.12,.06,0,.01)),lines=[-1,1].flatMap(x=>[-1,1].map(z=>[beam(.009,M.strap),x,z]));
 S.add(pl,bg,fm,sk,dry,wet,fill,dump,hd,outer,inner,pin,forks,...lines.map(l=>l[0]));
 const P0=V(HX-.75,1.02,-.08),tips=[[-1.55,1.42,-.08],[-1.35,3.3,-.2],[PX-.12,3.42,-.35]].map(a=>V(...a)),OUTX=PX+K.OUT[0];
 return{st,len:15,end:{},caps:[[0,'A material handler lifts a sack of dry material'],[3.4,'The dry material goes into the mobile plant'],[5.9,'Water goes in beside the slab, so the working clock starts at the pour'],[8,'Buggies carry the concrete to the placement'],[14.4,'Done at Point Edwards in Phase I']],
  tags:[{t:'Water',at:[PX+.55,2.75,-.35],on:t=>t>5.9&&t<8.1}],
  draw(t){const up=smooth(clamp((t-.7)/1.4)),over=smooth(clamp((t-2)/1.4)),back=smooth(clamp((t-6.1)/1.6)),e=clamp((t-3.5)/2.1),q=t<6.1?over:1-back;
   const tip=tips[0].clone().lerp(tips[1],back>0?1-smooth(clamp(back*1.6-.6)):up).lerp(tips[2],q),dir=tip.clone().sub(P0).normalize();
   outer.between(P0,P0.clone().addScaledVector(dir,1.75));inner.between(P0.clone().addScaledVector(dir,.6),tip);pin.position.copy(P0);forks.position.copy(tip);
   const sag=1-.45*e,y=tip.y-.34-.84*sag;sk.scale.set(.56*(1-.12*e),.6*sag,.56*(1-.12*e));sk.position.set(tip.x+.12,Math.max(0,y),tip.z);
   for(const[l,x,z]of lines)l.between(V(tip.x+.12+x*.2,tip.y+.02,tip.z+z*.12),V(tip.x+.12+x*.27,sk.position.y+1.75*sk.scale.y,tip.z+z*.27));
   dry.pour([sk.position.x,sk.position.y+.05,-.35],[PX-.12,1.72,-.35],e,.09);wet.pour([PX+.55,2.75,-.35],[PX+.55,1.75,-.35],clamp((t-5.9)/2),.03);
   /* two buggy trips */
   let load=0,x=0,tilt=0,laid=0;fill.visible=dump.visible=false;
   for(const[a,share]of[[7.9,.5],[11.1,1]]){const u=t-a;if(u<0)continue;const go=smooth(clamp((u-1)/.7)),ret=smooth(clamp((u-2.5)/.6));x=go-ret;load=clamp(u/.9)*(1-clamp((u-1.9)/.45));tilt=smooth(clamp((u-1.65)/.35))*(1-smooth(clamp((u-2.35)/.3)));laid=mix(share-.5,share,smooth(clamp((u-1.95)/.6)));
    if(u<1.1)fill.pour([OUTX,.98,.37],[OUTX,.6,.37],clamp(u/1.05),.05);if(u>1.8&&u<2.6)dump.pour([OUTX+1.25,.45,.37],[OUTX+1.6,.16,.37],clamp((u-1.8)/.75),.09)}
   bg.position.set(OUTX+.18+.75*x-.36+.36*x,0,.37);bg.tub.rotation.z=-1.05*tilt;bg.load.visible=load>.02;bg.load.scale.set(.27+.12*load,.04+.1*load,.22+.12*load);bg.load.position.y=mix(.08,.4,load);
   fm.lay(laid,smooth(clamp((t-13.4)/1.2)))}}}

/* ---------- planned: a line drawing ---------- */
const PAPER='#123F4A',ink=new T.LineMaterial({color:'#CFEFF0',linewidth:1.5}),soft=new T.LineMaterial({color:'#7FB9BF',linewidth:1.1}),limeInk=new T.LineMaterial({color:'#BDEB73',linewidth:2}),
 fillMat=new T.MeshBasicMaterial({color:PAPER,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,side:T.DoubleSide,toneMapped:false});
for(const m of[ink,soft,limeInk])m.toneMapped=false;
function segs(pts,mat){const g=new T.LineSegmentsGeometry();g.setPositions(pts);const o=new T.LineSegments2(g,mat),n=pts.length/6;o.frustumCulled=false;o.show=p=>{o.visible=p>0;g.instanceCount=Math.round(n*clamp(p))};return o}
/* turn solid shapes into outlines that hide what is behind them */
function plan(parts,mat=ink,angle=20){const g=group(),ls=[];for(const p of parts){p.updateMatrixWorld(true);p.traverse(m=>{if(!m.isMesh)return;const geo=m.geometry.clone().applyMatrix4(m.matrixWorld),f=new T.Mesh(geo,fillMat),l=segs(new T.EdgesGeometry(geo,angle).attributes.position.array,mat);g.add(f,l);ls.push([f,l])})}
 g.show=p=>{ls.forEach(([f,l],i)=>{const q=clamp(p*(ls.length+4)/5-i/5);f.visible=q>.6;l.show(q)})};return g}
const B=(w,h,d,x,y,z)=>new T.Mesh(new T.BoxGeometry(w,h,d).translate(x,y,z)),C=(a,b,h,x,y,z,n=16)=>new T.Mesh(new T.CylinderGeometry(a,b,h,n).translate(x,y,z)),W=(x,z,r=.19)=>{const w=new T.Mesh(new T.CylinderGeometry(r,r,.14,20));w.rotation.x=Math.PI/2;w.position.set(x,r,z);return w};
function planned(){const st=stage([.05,.86,11.9,-.2,.36]),S=st.scene,grid=[],R=4.6;
 for(let i=-23;i<=23;i++){const k=i*.2;grid.push(k*1.0,-.002,-2.2,k,-.002,2.2);if(Math.abs(k)<=2.2)grid.push(-R,-.002,k,R,-.002,k)}
 const paper=segs(grid,new T.LineMaterial({color:'#2C6470',linewidth:1,toneMapped:false}));
 /* batch plant: two silos over a loading bay */
 const plant=plan([...[-.38,.38].flatMap(x=>[C(.32,.32,1.05,x,1.62,0),C(.32,.08,.34,x,.925,0),C(.06,.32,.16,x,2.225,0)]),...[-.7,.7].flatMap(x=>[-.34,.34].map(z=>B(.07,1.1,.07,x,.55,z))),B(1.56,.07,.8,0,1.1,0)],ink,8);plant.position.set(-2.75,0,-1.1);
 /* ready-mix truck, facing right */
 const s=new T.Shape();s.moveTo(-.28,0);s.lineTo(.3,0);s.lineTo(.3,.3);s.lineTo(.2,.66);s.lineTo(-.28,.66);s.closePath();const cab=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.62,bevelEnabled:false}).translate(.98,.34,-.31));
 const truck=plan([B(2.45,.09,.44,.02,.33,0),...[-.86,-.44,.94].flatMap(x=>[W(x,-.36),W(x,.36)]),cab,B(.2,.26,.52,1.2,.8,0),B(.1,.62,.5,.56,.62,0),B(.1,.4,.5,-.92,.56,0),B(.3,.16,.4,-1.1,1.34,0)]);
 const dg=new T.LatheGeometry([[.12,-.86],[.3,-.8],[.46,-.3],[.5,.05],[.42,.42],[.26,.74],[.24,.86]].map(p=>new T.Vector2(...p)),14),drum=plan([new T.Mesh(dg)],ink,3),dp=group(drum);dp.rotation.z=Math.PI/2-.22;dp.position.set(-.18,.98,0);
 const chute=plan([(()=>{const c=B(1.05,.05,.2,-.52,0,0);c.rotation.z=.72;return c})()]);chute.position.set(-1.14,1.06,0);const rig=group(truck,dp,chute);
 /* the slab, with a curing blanket that is laid over it at the end */
 const slab=plan([B(1.9,.12,1.15,0,.06,0),B(2.0,.16,.05,0,.08,.6),B(2.0,.16,.05,0,.08,-.6),B(.05,.16,1.2,1,.08,0),B(.05,.16,1.2,-1,.08,0)]);slab.position.set(.95,0,1.25);
 const bl=[];const wave=(x,z)=>.23+.022*Math.sin(x*9)+.014*Math.sin(z*8+x*3);for(let k=0;k<=12;k++){const x=-1.08+k*.18;for(let i=0;i<10;i++){const a=-.68+i*.136,b=a+.136;bl.push(x,wave(x,a),a,x,wave(x,b),b)}}for(const z of[-.68,-.34,0,.34,.68])for(let i=0;i<24;i++){const a=-1.08+i*.09;bl.push(a,wave(a,z),z,a+.09,wave(a+.09,z),z)}
 const blanket=segs(bl,limeInk);blanket.position.copy(slab.position);
 const road=[];for(let i=0;i<34;i++){const x=-2.75+i*.15;road.push(x,.004,.42,x+.085,.004,.42)}const route=segs(road,limeInk);
 S.add(paper,plant,rig,slab,blanket,route);const X0=-2.75,X1=2.35;
 return{st,lines:[ink,soft,limeInk,paper.material],len:12,caps:[[0,'Phase II is a plan. Nothing here has been built yet'],[3.2,'Water would go in at the batch plant'],[4.6,'The working window would include the drive'],[8.2,'Curing protection would cover the slab in cold weather'],[11.2,'Batch, arrival and discharge times will be logged']],
  tags:[{t:'Batch',at:[-2.75,2.62,-1.1],on:t=>t>3.2},{t:'Arrival',at:[2.35,1.95,-.1],on:t=>t>7.1},{t:'Discharge',at:[-.62,.3,1.25],on:t=>t>8.3}],
  draw(t){paper.show(clamp(t/1));plant.show(clamp((t-.3)/1.5));slab.show(clamp((t-1.3)/1));const p=clamp((t-1.1)/1.7);truck.show(p);drum.show(p);chute.show(p);
   const go=smooth(clamp((t-4.6)/2.6));route.show(go);rig.position.set(mix(X0,X1,go),0,-.1);chute.rotation.y=1.45*smooth(clamp((t-7.2)/.9));drum.rotation.y=t*1.1;blanket.show(smooth(clamp((t-8.2)/2)))}}}

/* ---------- possible: loose dots ---------- */
/* n points spread evenly over the surface of some meshes */
function scatter(o,n){o.updateMatrixWorld(true);const tri=[];let sum=0;const a=V(),b=V(),c=V();o.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;const p=m.geometry.attributes.position,ix=m.geometry.index,N=ix?ix.count:p.count,g=i=>ix?ix.getX(i):i;
  for(let i=0;i<N;i+=3){const v=[a,b,c].map((q,k)=>q.fromBufferAttribute(p,g(i+k)).applyMatrix4(m.matrixWorld).clone()),s=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length()/2;if(s>0){sum+=s;tri.push([sum,v])}}});
 const out=[];for(let i=0;i<n;i++){const r=rnd()*sum;let lo=0,hi=tri.length-1;while(lo<hi){const m=lo+hi>>1;tri[m][0]<r?lo=m+1:hi=m}let u=rnd(),w=rnd();if(u+w>1){u=1-u;w=1-w}const[p,q,s]=tri[lo][1];out.push(V().copy(p).addScaledVector(q.clone().sub(p),u).addScaledVector(s.clone().sub(p),w))}return out}
function possible(){const st=stage([.2,.84,9.3,-.16,.2]),S=st.scene,N=[2600,3000,4200],put=(o,x,z,s)=>{o.position.set(x,0,z);o.scale.setScalar(s);return o};
 const pail=K.pail();pail.bed.visible=false;const sets=[scatter(put(pail,-2.15,.5,.95),N[0]),scatter(put(K.sack(),-.75,-.25,.95),N[1]),scatter(put(K.plant(),1.55,-.2,.8),N[2])];
 const dot=document.createElement('canvas');dot.width=dot.height=64;const g=dot.getContext('2d'),r=g.createRadialGradient(32,32,4,32,32,31);r.addColorStop(0,'#fff');r.addColorStop(.6,'#fff');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);
 const clouds=sets.map((pts,k)=>{const geo=new T.BufferGeometry(),pos=new Float32Array(pts.length*3);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));const o=new T.Points(geo,new T.PointsMaterial({map:new T.CanvasTexture(dot),size:.075,transparent:true,depthWrite:false,color:['#BDEB73','#F4F3EC','#8FD0C0'][k],toneMapped:false}));o.frustumCulled=false;S.add(o);
  /* each dot: home, a far place to start from, its own drift, and how loosely it is held; a few never settle */
  const seeds=pts.map(p=>{const a=rnd()*TAU,l=1.4+rnd()*2.4,free=rnd()<.1?.12+rnd()*.35:.012+rnd()*.02;return{p,q:[p.x+Math.cos(a)*l,p.y+rnd()*2.2-.2,p.z+Math.sin(a)*l],w:rnd(),a:[rnd()*TAU,rnd()*TAU,rnd()*TAU],free}});
  return{show(t,i){const u=clamp(t/2.6);o.visible=t>0;o.material.opacity=.3+.7*u;const arr=geo.attributes.position.array;seeds.forEach((s,j)=>{const e=smooth(clamp(u*1.5-s.w*.5)),d=s.free;for(let c=0;c<3;c++)arr[j*3+c]=mix(s.q[c],[s.p.x,s.p.y,s.p.z][c],e)+d*Math.sin(i*1.3+s.a[c])+(c===1&&d>.1?d*.8:0)});geo.attributes.position.needsUpdate=true}}});
 return{st,len:11,caps:[[0,'Pre-proportioned packaged concrete is a concept'],[5.2,'So is dedicated on-site capacity'],[8.6,'None is for sale, and no availability date has been set']],tags:[],
  draw(t){clouds.forEach((c,k)=>c.show(t-[0,2.1,5][k]+.3,t))}}}

/* ---------- cards ---------- */
const all=[],make=[done,planned,possible];
cards.forEach((card,n)=>{const art=card.querySelector('.stg-art'),cap=card.querySelector('.q-cap'),line=cap.querySelector('span'),sc=make[n](),st=sc.st,cv=document.createElement('canvas'),g=cv.getContext('2d'),lay=document.createElement('div');
 cv.className='p3-cv';lay.className='p3-lay';cv.setAttribute('aria-hidden','true');lay.setAttribute('aria-hidden','true');
 const tags=sc.tags.map(t=>{const e=document.createElement('span');e.className='p3-tag';e.textContent=t.t;lay.append(e);return[t,e]});art.append(cv,lay);cap.insertAdjacentHTML('beforeend',BTN);
 const pose=sc.draw.bind(sc);let turn=0,W=0,H=0,now=0;
 const paint=()=>{if(!W)return;pose(now);st.aim(turn);if(gl.domElement.width!==cv.width||gl.domElement.height!==cv.height)gl.setSize(cv.width,cv.height,false);gl.render(st.scene,st.cam);g.clearRect(0,0,cv.width,cv.height);g.drawImage(gl.domElement,0,0);
  for(const[t,e]of tags){const p=V(...t.at).project(st.cam);e.style.opacity=t.on(now)?1:0;e.style.left=`${((p.x+1)*50).toFixed(2)}%`;e.style.top=`${((1-p.y)*50).toFixed(2)}%`}};
 new ResizeObserver(()=>{W=art.clientWidth;H=art.clientHeight;if(!W)return;const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);st.cam.aspect=W/H;st.cam.updateProjectionMatrix();
  for(const m of sc.lines||[]){m.userData.w??=m.linewidth;m.linewidth=m.userData.w*d;m.resolution.set(cv.width,cv.height)}paint()}).observe(art);
 /* drag sideways to look round; it eases back when let go */
 let from=null,back=0;cv.addEventListener('pointerdown',e=>{if(e.button)return;from=e.clientX+turn*220;cancelAnimationFrame(back);cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(from===null)return;turn=clamp((from-e.clientX)/220,-1,1);paint()});
 const drop=()=>{if(from===null)return;from=null;const ease=()=>{turn*=.9;if(Math.abs(turn)<.004)turn=0;paint();if(turn)back=requestAnimationFrame(ease)};ease()};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
 player(Object.assign(sc,{start:{f:0},end:{f:sc.len},view:art,btn:cap.querySelector('.pausebtn'),name:card.querySelector('.eyebrow').textContent,group:all,
  note(ms){const t=ms===null?1e9:ms/1000,s=sc.caps.reduce((a,c)=>t>=c[0]?c[1]:a,'');if(line.textContent!==s)line.textContent=s},
  draw(s){now=s.f;paint()},plan(tl){tl.add(sc.s,{f:sc.len,duration:sc.len*1000,ease:'linear'},0)}}));
 art.classList.add('live')});
gl.domElement.addEventListener('webglcontextlost',()=>{for(const c of cards)c.querySelector('.stg-art').classList.remove('live')});
}
