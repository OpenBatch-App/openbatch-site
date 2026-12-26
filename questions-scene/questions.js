/* Home, "Four questions we ask on every project": one short 3D scene per question, loaded by scene.js.
   The motion is a recording made with the Rapier physics engine (tools/bake-questions.mjs), so the engine itself is never downloaded.
   Drawing: three.js, with the materials and shapes in products-3d/. Timing: Anime.js, through the player in explain-scene/scene.js.
   Each question has its own stand on purpose: never add a combined score, and never let one scene change another.
   Illustrations only: no strengths, costs, times or carbon amounts. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
const{mix,clamp,smooth,group,box,cyl,bar,mesh,M}=K,at=n=>new URL(n,import.meta.url),clear=o=>new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.1,side:T.DoubleSide,...o});

async function recording(){const[meta,bin]=await Promise.all([fetch(at('motion.json')).then(r=>r.json()),fetch(at('motion.bin.gz')).then(r=>{if(!r.ok)throw Error(r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()})]),all=new Int16Array(bin);
 for(const k in meta.tracks){const c=meta.tracks[k],n=c.F*c.N*7,d=c.d=all.subarray(c.at,c.at+n);for(let i=0;i<n;i++)if(i%c.F)d[i]+=d[i-1]}
 const P=new T.Vector3(),q=[0,0,0,0];
 /* puts body i of a track where it was at t seconds; false when it has not appeared yet */
 meta.pose=(c,i,t,o)=>{const f=clamp(t*meta.fps,0,c.F-1),a=Math.floor(f),b=Math.min(a+1,c.F-1),g=k=>c.d[(i*7+k)*c.F+a],h=k=>c.d[(i*7+k)*c.F+b],p=f-a;
  if(g(1)<-10*meta.pos)return false;P.set(...[0,1,2].map(k=>mix(g(k),h(k),p)/meta.pos));o.position.copy(P);
  const s=[3,4,5,6].reduce((v,k)=>v+g(k)*h(k),0)<0?-1:1;for(let k=0;k<4;k++)q[k]=mix(g(3+k),s*h(3+k),p);const l=Math.hypot(...q)||1;o.quaternion.set(q[0]/l,q[1]/l,q[2]/l,q[3]/l);return true};
 return meta}

export async function start(cards,player,BTN){
const rec=await recording(),tr=rec.tracks;
const gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.04;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.setClearColor(0,0);
const pm=new T.PMREMGenerator(gl),env=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose();

/* view: [target height, distance, turn, height angle] */
function stage(view){const scene=new T.Scene();scene.environment=env;scene.environmentIntensity=.5;
 const sun=new T.DirectionalLight('#FFF3E0',2.1);sun.position.set(-3,6,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.5,far:14});
 const floor=new T.Mesh(new T.PlaneGeometry(40,40).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.42,color:'#03110D'}));floor.position.y=-.3;floor.receiveShadow=true;
 scene.add(sun,floor,box(2.9,.3,1.9,M.conc,0,-.15,0,.03),box(2.92,.035,1.92,M.lime,0,-.262,0,.01));
 const cam=new T.PerspectiveCamera(26,1.2,.1,60);
 return{scene,cam,aim(turn){const[y,d,a,h]=view,k=Math.max(1,1.18/cam.aspect),r=d*k,b=a+turn;cam.position.set(r*Math.sin(b)*Math.cos(h),y+r*Math.sin(h),r*Math.cos(b)*Math.cos(h));cam.lookAt(0,y,0)}}}
const dummy=new T.Object3D();
/* many like bodies drawn as one mesh */
function crowd(c,geo,mat,size,color){const g=new T.InstancedMesh(geo,mat,c.N);g.castShadow=g.receiveShadow=true;g.frustumCulled=false;if(color)for(let i=0;i<c.N;i++)g.setColorAt(i,color(i));
 g.show=(t,hide)=>{for(let i=0;i<c.N;i++){dummy.scale.setScalar(rec.pose(c,i,t,dummy)&&!hide?.(dummy.position)?size(i):0);dummy.updateMatrix();g.setMatrixAt(i,dummy.matrix)}g.instanceMatrix.needsUpdate=true};return g}

/* ---------- 1. Constructability ---------- */
function place(){const st=stage([.16,6.4,-.42,.5]),c=tr.place,{X,Z,H}=c.form,S=c.screed,L=X*2;
 const balls=crowd(c,new T.IcosahedronGeometry(1,2),M.fresh,i=>c.size[i]*1.2);
 const wet=mesh(new T.BoxGeometry(1,H,Z*2),M.fresh),fin=mesh(new T.BoxGeometry(1,.006,Z*2),M.conc);
 const lay=(o,p,y)=>{o.visible=p>.004;o.scale.x=Math.max(.001,L*p);o.position.set(-X+L*p/2,y,0)};
 const screed=group(box(.07,.17,Z*2+.24,M.steel,0,0,0,.012),...[-.34,.34].map(z=>bar([0,.06,z],[-.34,.62,z*.8],.018,M.dark)),bar([-.34,.62,-.32],[-.34,.62,.32],.022,M.wood));
 const trowel=group(box(.42,.016,.15,M.steel,0,0,0,.006),bar([-.09,.01,0],[-.09,.1,0],.012,M.dark),bar([.09,.01,0],[.09,.1,0],.012,M.dark),bar([-.15,.11,0],[.15,.11,0],.024,M.wood));
 st.scene.add(balls,wet,fin,screed,trowel);
 for(const s of[-1,1])st.scene.add(box(L+.1,H,.05,M.wood,0,H/2,s*(Z+.025),.006),box(.05,H,Z*2,M.wood,s*(X+.025),H/2,0,.006));
 for(const x of[-.7,0,.7])st.scene.add(box(.06,H+.06,.04,M.wood2,x,(H+.06)/2,Z+.07,.005));
 return{st,len:9.4,caps:[[0,'Concrete goes into the form'],[S.from,'The screed takes off the extra'],[6.5,'Then the surface is finished'],[9,'We look at time, effort and rework, not only the result']],
  draw(t){const p=smooth(clamp((t-S.from)/S.time)),x=-1+2.12*p,off=smooth(clamp((t-S.from-S.time-.1)/.6));
   screed.position.set(x,H+.09+.7*(1-smooth(clamp((t-S.down)/.5)))+.9*off,.025*Math.sin(p*38));screed.visible=t>S.down&&off<1;
   /* behind the screed the leveled surface takes the place of the loose concrete */
   balls.show(t,q=>q.x<Math.min(x-.03,X)&&q.x>-X&&Math.abs(q.z)<Z&&q.y<H+.06);
   lay(wet,clamp((x+X)/L),H/2+.012);const q=clamp((t-6.7)/2.2);lay(fin,q,H+.0135);
   trowel.visible=q>0&&q<1;trowel.position.set(-X+.12+(L-.24)*q,H+.026,(Z-.12)*Math.sin(q*Math.PI*7));trowel.rotation.y=.5*Math.cos(q*Math.PI*7)}}}

/* ---------- 2. Performance ---------- */
function load(){const st=stage([.56,6.5,-.36,.27]),B=rec.slab,top=B.Y-B.H/2;
 const slab=box(B.L*2,B.H,B.Z*2,M.conc,0,B.Y,0,.004),face=[[0,1,2,3],[7,6,5,4],[4,5,1,0],[3,2,6,7],[5,6,2,1],[4,0,3,7]];
 const bits=rec.pieces.map(({p})=>{const v=[],uv=[];for(const f of face)for(const i of[0,1,2,0,2,3]){const a=p[f[i]];v.push(...a);uv.push(a[0]+a[2]*.4,a[1]+a[2]*.7)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=M.conc.clone();m.side=T.DoubleSide;return mesh(g,m)});
 const weights=rec.weights.map(([,r])=>{const h=r*1.24;return group(cyl(r-.012,r-.012,h,M.dark,0,0,0,48),cyl(r,r,h-.03,M.dark,0,0,0,48),cyl(r+.002,r+.002,.035,M.lime,0,0,0,48),cyl(r*.3,r*.34,.03,M.steel,0,h/2+.01,0,32))});
 st.scene.add(slab,...bits,...weights);for(const s of[-1,1])st.scene.add(box(.24,top,.92,M.green,s*.95,top/2,0,.012));
 const pose=(c,i,t,o)=>{o.visible=rec.pose(c,i,t,o)};
 return{st,len:4.4,miss:null,caps:[[0,'Weight goes on, step by step'],[3.3,'The slab holds'],[4.2,'A project meets its requirements or it does not']],
  draw(t){const x=this.miss!==null,c=x?tr.miss:tr.load,n=bits.length,u=x?this.miss:t,gone=x&&u>tr.miss.broke;slab.visible=!gone;
   bits.forEach((b,i)=>{b.visible=false;if(gone)pose(c,i,u,b)});weights.forEach((w,i)=>pose(c,x?n+i:i,u,w))}}}

/* ---------- 3. Economics ---------- */
function words(t,bg,fg){const c=document.createElement('canvas');c.width=1024;c.height=314;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,314);g.fillStyle=fg;g.font='800 136px "Noto Sans",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,512,164,960);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return new T.MeshStandardMaterial({map:m,roughness:.55})}
function cost(){const st=stage([.56,6.5,-.2,.24]),c=tr.cost,[x,y,z]=c.box;
 const kinds=[['Materials','#BDEB73','#123B32'],['Delivery','#F4F3EC','#123B32'],['Crew hours','#C79A62','#1D2A27'],['Equipment','#2F665C','#FFFFFF'],['Protection','#F4F3EC','#123B32'],['Production rate','#BDEB73','#123B32']];
 const blocks=kinds.map(([t,bg,fg])=>{const f=mesh(new T.PlaneGeometry(x*2-.05,y*2-.05),words(t,bg,fg),0,0,z+.002);f.castShadow=false;return group(box(x*2,y*2,z*2,new T.MeshStandardMaterial({color:bg,roughness:.55}),0,0,0,.022),f)});
 st.scene.add(...blocks,box(2.24,.1,1,M.steel,0,.13,0,.02),box(1.7,.08,.7,M.dark,0,.04,0,.01));
 return{st,len:5.4,caps:[[0,'Everything it takes to install the concrete'],[4.6,'No installed-cost data has been collected yet']],
  draw(t){blocks.forEach((b,i)=>{b.visible=rec.pose(c,i,t,b)})}}}

/* ---------- 4. Carbon ---------- */
function count(){const st=stage([.2,6.5,-.42,.56]),c=tr.count,pal=['#BDEB73','#F4F3EC','#4C8A7B'].map(k=>new T.Color(k)),of=[];c.kind.forEach((n,k)=>{for(let i=0;i<n;i++)of.push(k)});
 const balls=crowd(c,new T.SphereGeometry(.064,24,16),new T.MeshStandardMaterial({color:'#fff',roughness:.42}),()=>1,i=>pal[of[i]]);st.scene.add(balls);
 const walls=rec.bounds.map(([x,z,h],k)=>{const g=group(),glass=clear({color:'#DFF3EC',opacity:.13}),edge=new T.MeshStandardMaterial({color:pal[k],roughness:.4,emissive:pal[k],emissiveIntensity:.3});
  for(const s of[-1,1]){const a=mesh(new T.PlaneGeometry(x*2,h),glass,0,h/2,s*z),b=mesh(new T.PlaneGeometry(z*2,h).rotateY(Math.PI/2),glass,s*x,h/2,0);a.castShadow=b.castShadow=false;g.add(a,b);
   for(const y of[.012,h])g.add(bar([-x,y,s*z],[x,y,s*z],.013,edge),bar([s*x,y,-z],[s*x,y,z],.013,edge));for(const r of[-1,1])g.add(bar([s*x,0,r*z],[s*x,h,r*z],.013,edge))}
  st.scene.add(g);return g});
  return{st,len:8,caps:[[0,'Start with the binder'],[2.5,'Then count the whole concrete mix'],[4.7,'Then the installed pavement'],[7.4,'We say which boundary each figure uses. The balls are not amounts']],
  key:[['Binder',0],['Concrete',2.2],['Installed pavement',4.4]],
  draw(t){balls.show(t);walls.forEach((g,k)=>{const p=smooth(clamp((t-k*2.2)/.5));g.visible=p>0;g.scale.y=Math.max(.01,p)})}}}

/* ---------- cards ---------- */
const all=[],make=[place,load,cost,count];
cards.forEach((card,n)=>{const art=card.querySelector('.q-art'),cap=card.querySelector('.q-cap'),line=cap.querySelector('span'),sc=make[n](),st=sc.st,cv=document.createElement('canvas'),g=cv.getContext('2d'),lay=document.createElement('div');
 cv.className='p3-cv';lay.className='p3-lay';cv.setAttribute('aria-hidden','true');lay.setAttribute('aria-hidden','true');
 const key=(sc.key||[]).map(([t,from],i)=>{const e=document.createElement('span');e.className='q-key k'+(i+1);e.textContent=t;lay.append(e);return[e,from]});
 art.append(cv,lay);cap.insertAdjacentHTML('beforeend',BTN);
 const pose=sc.draw.bind(sc);let turn=0,W=0,H=0,now=0;
 const paint=()=>{if(!W)return;pose(now);st.aim(turn);if(gl.domElement.width!==cv.width||gl.domElement.height!==cv.height)gl.setSize(cv.width,cv.height,false);gl.render(st.scene,st.cam);g.clearRect(0,0,cv.width,cv.height);g.drawImage(gl.domElement,0,0);
  for(const[e,from]of key)e.classList.toggle('on',now>from+.3)};
 new ResizeObserver(()=>{W=art.clientWidth;H=art.clientHeight;if(!W)return;const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);st.cam.aspect=W/H;st.cam.updateProjectionMatrix();paint()}).observe(art);
 /* drag sideways to look round; it eases back when let go */
 let from=null,back=0;cv.addEventListener('pointerdown',e=>{if(e.button)return;from=e.clientX+turn*220;cancelAnimationFrame(back);cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(from===null)return;turn=clamp((from-e.clientX)/220,-1,1);paint()});
 const drop=()=>{if(from===null)return;from=null;const ease=()=>{turn*=.9;if(Math.abs(turn)<.004)turn=0;paint();if(turn)back=requestAnimationFrame(ease)};ease()};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
 const say=t=>{if(line.textContent!==t)line.textContent=t};
 /* "What if it misses?": only this slab changes, which is the point */
 let what=null,run=0;const stop=()=>{cancelAnimationFrame(run);run=0;sc.miss=null;what.textContent='What if it misses?'};
 if(n===1){what=document.createElement('button');what.type='button';what.className='q-what';what.hidden=true;what.textContent='What if it misses?';art.append(what);
  what.addEventListener('click',()=>{if(sc.miss!==null){stop();paint();say(sc.caps.at(-1)[1]);return}
   const c=tr.miss,A=2.7,Z=(c.F-1)/rec.fps;let t0=null;sc.miss=A;what.textContent='Put the slab back';say('The same weight goes on a slab that misses');
   const step=t=>{t0??=t;sc.miss=Math.min(Z,A+(t-t0)/1000);paint();if(sc.miss>c.broke+.7)say('It missed. A good result on the other three cannot make up for it');if(sc.miss<Z)run=requestAnimationFrame(step)};run=requestAnimationFrame(step)})}
 const end={f:sc.len};
 player(Object.assign(sc,{start:{f:0},end,view:art,btn:cap.querySelector('.pausebtn'),name:card.querySelector('h3').textContent,group:all,
  note(ms){const t=ms===null?1e9:ms/1000;say(sc.caps.reduce((a,c)=>t>=c[0]?c[1]:a,''));if(what)what.hidden=ms!==null},
  draw(s){if(what&&sc.miss!==null)stop();now=s.f;paint()},
  plan(tl){tl.add(sc.s,{f:sc.len,duration:sc.len*1000,ease:'linear'},0)}}));
 art.classList.add('live')});
/* if the graphics driver gives up, go back to the still pictures */
gl.domElement.addEventListener('webglcontextlost',()=>{for(const c of cards)c.querySelector('.q-art').classList.remove('live')});
}
