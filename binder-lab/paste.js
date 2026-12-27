/* The close-up of a binder hardening, drawn with the three.js copy in products-3d/vendor/. One function in KINDS builds each of the six kinds.
   Everything is placed once; a single number, T (0 just mixed, 1 hardened), then grows or shrinks each piece in the vertex shader, so the
   slider can move either way and nothing is recalculated. The picture turns a little as it hardens, and by dragging or the arrow keys.
   It is a teaching drawing: which things form, and in what order, follow the sources on each profile page. Sizes, amounts and
   timing are not to scale, so never add numbers to it. Retake the stills with window.__obPaste.seek(1) if a drawing changes. */
import * as T from '../products-3d/vendor/three.min.js';
const TAU=2*Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,BG='#17443A',SPAN=9;
const uT={value:0};let r=Math.random;const rng=s=>()=>(s=s*16807%2147483647)/2147483647;

/* ---------- pieces ---------- */
function shape(geo,fn){const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,seen=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!seen.has(k))seen.set(k,fn(p.getX(i),p.getY(i),p.getZ(i)));p.setXYZ(i,...seen.get(k))}g.deleteAttribute('uv');g.computeVertexNormals();return g}
const rock=()=>shape(new T.IcosahedronGeometry(1,1),(x,y,z)=>{const k=.8+.34*r();return[x*k,y*k,z*k]}),shard=()=>shape(new T.IcosahedronGeometry(1,0),(x,y,z)=>{const k=.74+.5*r();return[x*k*1.15,y*k*.95,z*k*.85]});
const up=g=>g.translate(0,.5,0);
const GEO={spike:()=>up(new T.CylinderGeometry(.12,.5,1,5,1)),rod:()=>up(new T.CylinderGeometry(.5,.5,1,6,1)),blob:()=>new T.IcosahedronGeometry(1,2),hex:()=>new T.CylinderGeometry(1,1,.16,6,1),ball:()=>new T.SphereGeometry(1,20,14),
 rhomb:()=>shape(new T.BoxGeometry(1.3,1.3,1.3),(x,y,z)=>[x+.3*y,y,z+.22*y]),stack:()=>{const n=4,parts=[];for(let i=0;i<n;i++)parts.push(new T.CylinderGeometry(1,1,.2,6,1).toNonIndexed().rotateY(i*.35).translate((r()-.5)*.3,(i-1.5)*.28,(r()-.5)*.3));const o=new T.BufferGeometry();for(const k of['position','normal']){const a=new Float32Array(parts.reduce((s,g)=>s+g.attributes[k].array.length,0));let at=0;for(const g of parts){a.set(g.attributes[k].array,at);at+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}return o}};
/* each instance carries when it starts (x), how long it takes (y) and how much of it goes away later (z). Grains use the same numbers to shrink. */
function material(o,shrink){const m=new T.MeshStandardMaterial({roughness:.55,...o});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='attribute vec3 aG;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float g=smoothstep(aG.x,aG.x+aG.y,uT);${shrink?'g=1.-aG.z*g;':'g*=1.-aG.z*smoothstep(.5,.95,uT);'}transformed*=g;`);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float far=smoothstep(10.5,19.,vViewPosition.z);outgoingLight=mix(outgoingLight,vec3(.0089,.0578,.0423),far*.86);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>shrink?'s':'g';return m}
const O=new T.Object3D(),Y=new T.Vector3(0,1,0),V=new T.Vector3(),C=new T.Color();
/* list: {p:[x,y,z], n?:[direction], s:[sx,sy,sz], c:colour, g:[start,span,gone]} */
function put(group,geo,list,o={},shrink=false){if(!list.length)return;const m=new T.InstancedMesh(geo,material(o,shrink),list.length),g=new Float32Array(list.length*3);
 list.forEach((e,i)=>{O.position.set(...e.p);if(e.n){V.set(...e.n).normalize();O.quaternion.setFromUnitVectors(Y,V)}else O.rotation.set(r()*TAU,r()*TAU,r()*TAU);O.scale.set(...e.s);O.updateMatrix();m.setMatrixAt(i,O.matrix);C.set(e.c).multiplyScalar(.9+.18*r());m.setColorAt(i,C);g.set(e.g,i*3)});
 m.geometry.setAttribute('aG',inst(g));m.frustumCulled=false;group.add(m)}
/* InstancedBufferAttribute isn't in the shared bundle; a plain attribute with these two marks is treated the same way */
const inst=a=>{const b=new T.BufferAttribute(a,3);b.isInstancedBufferAttribute=true;b.meshPerAttribute=1;return b};

/* ---------- where the grains sit ---------- */
function pack(n,lo,hi){const a=[];for(let k=0;k<9000&&a.length<n;k++){const s=mix(lo,hi,1-Math.sqrt(k/9000*.9+r()*.1)),p=[(r()-.5)*15,(r()-.5)*10,(r()-.5)*8];if(a.every(q=>Math.hypot(q.p[0]-p[0],q.p[1]-p[1],q.p[2]-p[2])>q.s+s+.2))a.push({p,s})}return a}
const dir=()=>{const z=r()*2-1,a=r()*TAU,q=Math.sqrt(1-z*z);return[q*Math.cos(a),q*Math.sin(a),z]},on=(g,n,k)=>g.p.map((v,i)=>v+n[i]*g.s*k);
const pairs=(gs,reach)=>{const o=[];gs.forEach((a,i)=>gs.slice(i+1).forEach(b=>{const d=Math.hypot(...a.p.map((v,k)=>v-b.p[k]))-a.s-b.s;if(d<reach)o.push([a,b,d])}));return o};
const grains=(group,gs,mk,c,g=[0,1,0],o)=>{const forms=[mk(),mk(),mk()];forms.forEach((geo,j)=>put(group,geo,gs.filter((_,i)=>i%3===j).map(e=>({p:e.p,s:[e.s,e.s,e.s],c:Array.isArray(c)?c[Math.floor(r()*c.length)]:c,g})),o,true))};
/* the glue: a coat of short spikes on each grain, and lumps that bridge to the next one */
const coat=(group,gs,n,len,c,at,span)=>put(group,GEO.spike(),gs.flatMap(g=>Array.from({length:Math.round(n*g.s*g.s)},()=>{const d=dir(),l=len*(.6+.8*r());return{p:on(g,d,.82),n:d,s:[.15,l,.15],c,g:[at+.12*r(),span,0]}})),{roughness:.8});
const bridge=(group,ps,c,at,span,w=.34)=>put(group,GEO.blob(),ps.flatMap(([a,b,d])=>{const n=Math.max(4,Math.ceil((d+.7)/.15));return Array.from({length:n*2},(_,i)=>{const L=Math.hypot(...a.p.map((v,k)=>b.p[k]-v)),u=clamp((a.s*.8+(d+a.s*.2+b.s*.2)*(i/(n*2-1)))/L),m=1-Math.abs(i/(n*2-1)-.5),s=w*(1.25-.5*m)*(.7+.5*r());return{p:a.p.map((v,k)=>mix(v,b.p[k],u)+(r()-.5)*.3),s:[s,s,s],c,g:[at+.22*(1-Math.abs(i/(n*2-1)-.5)*2)+.05*r(),span,0]}})}),{roughness:.75});
/* flat six-sided crystals in the gaps between grains */
const plates=(group,gs,n,size,c,g,o)=>{const l=[];for(let k=0;k<6000&&l.length<n;k++){const p=[(r()-.5)*14,(r()-.5)*9.4,(r()-.5)*8],s=size*(.6+.7*r());if(gs.every(q=>Math.hypot(...q.p.map((v,i)=>v-p[i]))>q.s+s*.25))l.push({p,s:[s,s*(o?.thin||1),s],c,g:[g[0]+.18*r(),g[1],g[2]]})}put(group,GEO.hex(),l,{roughness:.2,...(o?.mat||{})})};

const GLUE='#D9E2D6',CLINKER=['#6F7A7F','#5F6B70','#7E898D'],SLAG=['#A9C2B8','#C0D3CA','#93AFA4'],BLUE='#8CC6E0';
const split=(gs,...w)=>{const o=w.map(()=>[]);let k=0;for(const g of gs){let a=(k++*.618)%1,i=0;while(i<w.length-1&&a>w[i]){a-=w[i];i++}o[i].push(g)}return o};
const KINDS={
 portland(G){const gs=pack(44,.5,1.15),[c,l]=split(gs,.86,.14);grains(G,c,rock,CLINKER,[.1,.9,.22]);grains(G,l.map(g=>({...g,s:g.s*.6})),rock,'#EFE6CF');
  coat(G,c,210,.44,GLUE,.1,.5);bridge(G,pairs(c,1),GLUE,.38,.42);plates(G,gs,34,.62,BLUE,[.22,.4,0])},
 pozzolan(G){const gs=pack(46,.5,1.1),[c,p]=split(gs,.6,.4);grains(G,c,rock,CLINKER,[.05,.7,.22]);grains(G,p,GEO.stack,['#CB7F58','#D9966F','#B86D48'],[.45,.55,.3]);
  coat(G,c,190,.42,GLUE,.06,.35);plates(G,gs,46,.6,BLUE,[.12,.28,.9]);coat(G,p,190,.42,'#EBD9C6',.52,.36);bridge(G,pairs(gs,1),GLUE,.56,.34)},
 lc3(G){const gs=pack(54,.42,1),[c,p,l]=split(gs,.5,.32,.18);grains(G,c,rock,CLINKER,[.05,.7,.25]);grains(G,p,GEO.stack,['#CB7F58','#D9966F','#B86D48'],[.3,.6,.35]);grains(G,l,rock,'#EFE6CF',[.3,.6,.4]);
  coat(G,c,190,.38,GLUE,.06,.4);coat(G,p,150,.34,'#EBD9C6',.42,.4);plates(G,gs,130,.5,'#F2B84B',[.34,.4,0],{thin:.55});bridge(G,pairs(gs,.8),GLUE,.5,.36,.28)},
 sulfate(G){const gs=pack(42,.55,1.15),[s,y]=split(gs,.76,.24);grains(G,s,shard,SLAG,[.1,.8,.24],{roughness:.25});grains(G,y.map(g=>({...g,s:g.s*.7})),GEO.rhomb,['#F3C9B4','#EDB99F'],[.05,.55,1]);
  put(G,GEO.rod(),s.flatMap(g=>Array.from({length:Math.round(70*g.s*g.s)},()=>{const d=dir(),l=(.8+1.1*r());return{p:on(g,d,.75),n:d.map(v=>v+(r()-.5)*.6),s:[.062,l,.062],c:'#FFFFFF',g:[.1+.3*r(),.42,0]}})),{roughness:.3});
  coat(G,s,120,.26,GLUE,.45,.45);bridge(G,pairs(s,.7),GLUE,.58,.36,.26)},
 alkali(G){const gs=pack(46,.55,1.12),[s,a]=split(gs,.52,.48);grains(G,s,shard,SLAG,[.05,.85,.45],{roughness:.25});grains(G,a,GEO.ball,['#8D979B','#A2ABAE','#79858A'],[.05,.85,.38],{roughness:.35});
  put(G,GEO.blob(),gs.flatMap(g=>Array.from({length:Math.round(58*g.s*g.s)},()=>{const d=dir(),q=.15+.17*r();return{p:on(g,d,.78+.1*r()),s:[q,q,q],c:r()<.5?'#7FB2C9':'#94C1D4',g:[.08+.25*r(),.4,0]}})),{roughness:.18});bridge(G,pairs(gs,1.35),'#7FB2C9',.3,.45,.42)},
 vaterite(G){const gs=pack(62,.45,.9);grains(G,gs,GEO.ball,['#BDEB73','#CDEF93','#AEDD62'],[.08,.72,1],{roughness:.5});
  put(G,GEO.rhomb(),gs.flatMap(g=>Array.from({length:7},()=>{const d=dir(),q=g.s*(.42+.42*r());return{p:on(g,d,.55+.7*r()),s:[q,q,q],c:r()<.5?'#F3EBD6':'#E6DAB8',g:[.16+.42*r(),.36,0]}})),{roughness:.28})}
};

/* ---------- the picture on the page ---------- */
export function start(root,glass){
 const gl=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.05;const cv=gl.domElement;cv.tabIndex=0;cv.setAttribute('role','img');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1.5,1,60);cam.position.z=15;scene.background=new T.Color(BG);
 scene.environment=new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(),.04).texture;scene.environmentIntensity=.5;
 const sun=new T.DirectionalLight('#FFF1D2',2.6);sun.position.set(-6,8,9);const rim=new T.DirectionalLight('#8FD0C0',1.1);rim.position.set(7,-3,-4);scene.add(sun,rim);
 const time=root.querySelector('.obd-time'),range=time.querySelector('input'),btn=time.querySelector('.obd-play'),built={};
 let now=null,t=0,going=false,spin=0,tip=0,vs=0,raf=0,last=0,seen=false,drag=null;
 const icon=()=>{btn.setAttribute('aria-label',going?'Pause':t>=1?'Play again':'Play');btn.querySelector('path').setAttribute('d',going?'M2 1h3.5v12H2zM8.5 1H12v12H8.5z':'M3 1.5v11l9.5-5.5z')};
 const draw=()=>{uT.value=t;if(now){now.rotation.set(tip+.1,spin-.45+.8*t,0)}gl.render(scene,cam);range.value=Math.round(t*100);range.setAttribute('aria-valuetext',t<.05?'Just mixed':t>.95?'Hardened':'Part way')};
 const frame=n=>{raf=0;const dt=Math.min(.05,(n-last)/1000);last=n;if(going){t=Math.min(1,t+dt/SPAN);if(t>=1){going=false;icon()}}if(!drag){spin+=vs*dt;vs*=Math.exp(-3*dt);if(Math.abs(vs)<.01)vs=0}draw();wake()};
 const wake=()=>{if(!raf&&seen&&!document.hidden&&(going||vs||drag)){if(performance.now()-last>200)last=performance.now();raf=requestAnimationFrame(frame)}};
 const size=()=>{const w=glass.clientWidth,h=glass.clientHeight;if(!w)return;gl.setPixelRatio(Math.min(2,devicePixelRatio||1));gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()};
 btn.addEventListener('click',()=>{if(!going&&t>=1)t=0;going=!going;icon();draw();wake()});
 range.addEventListener('input',()=>{going=false;t=range.value/100;icon();draw()});
 cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,performance.now()];cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=(e.clientX-drag[0])*.006,ms=Math.max(8,performance.now()-drag[2]);spin+=dx;vs=clamp(dx/ms*1000,-3,3);if(e.pointerType!=='touch')tip=clamp(tip+(e.clientY-drag[1])*.004,-.7,.6);drag=[e.clientX,e.clientY,performance.now()];draw()});
 for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>{drag=null;wake()});
 cv.addEventListener('keydown',e=>{const d={ArrowLeft:-.15,ArrowRight:.15}[e.key];if(d){e.preventDefault();spin+=d;draw()}});
 cv.addEventListener('webglcontextlost',()=>{glass.classList.remove('on');time.hidden=true});
 document.addEventListener('visibilitychange',wake);new ResizeObserver(size).observe(glass);
 new IntersectionObserver(es=>{seen=es.at(-1).isIntersecting;wake()},{threshold:.35}).observe(glass);
 return{seek(v){going=false;t=v;icon();draw()},
  show(id,play){if(now)scene.remove(now);if(!built[id]){r=rng(Object.keys(KINDS).indexOf(id)*7919+101);built[id]=new T.Group();KINDS[id](built[id])}now=built[id];scene.add(now);spin=tip=vs=0;t=play?0:1;going=!!play;
   cv.setAttribute('aria-label','Illustration you can turn with the arrow keys: grains of powder in water, close up, and what grows between them');size();icon();if(!cv.isConnected){glass.append(cv);time.hidden=false;requestAnimationFrame(()=>glass.classList.add('on'))}size();wake()}}}
