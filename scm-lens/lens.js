/* A magnifying glass over a heap of powder, one for each kind of SCM and each OpenBinder blend. Outside the glass the grains are as small as they look
   on a table; under it the same grains are drawn close up, bend at the rim and pick up thin colour fringes.
   The glass drifts by itself, and follows the pointer when someone moves over the picture.
   The lens shader is adapted from ThreeJSPaperLens (MIT, https://github.com/SUDARSHANCHAUDHARI/ThreeJSPaperLens, paperlens.LICENSE.txt):
   the view under the glass is rendered first, by itself, and the glass then samples it.
   One hidden WebGL canvas draws every picture and copies it across, so eight pictures don't need eight contexts.
   The grain shapes are simplified from how each material looks under a microscope. Sizes are not to scale. */
import * as T from '../products-3d/vendor/three.min.js';
const TAU=2*Math.PI,W=360,H=150,RAD=59,ZOOM=5.4,REACH=1.5;
const mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*(3-2*p)};
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;

/* ---------- grain shapes, each about 1 unit in radius ---------- */
/* move the corners of a solid, keeping corners that share a place together, then give it flat faces */
function shape(geo,fn){const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,seen=new Map();
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!seen.has(k))seen.set(k,fn(p.getX(i),p.getY(i),p.getZ(i)));p.setXYZ(i,...seen.get(k))}
 g.deleteAttribute('uv');g.computeVertexNormals();return g}
function join(parts){const n=parts.reduce((a,g)=>a+g.attributes.position.count,0),o=new T.BufferGeometry();
 for(const k of['position','normal']){const a=new Float32Array(n*3);let at=0;for(const g of parts){a.set(g.attributes[k].array,at);at+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}return o}
const SHAPES={
 /* crushed glassy slag: sharp corners and broad flat faces */
 slag:r=>shape(new T.IcosahedronGeometry(1,0),(x,y,z)=>{const k=.62+.62*r();return[x*k*1.12,y*k*.92,z*k*.9]}),
 ball:()=>new T.SphereGeometry(.86,18,12),
 mote:()=>new T.SphereGeometry(.86,10,7),
 /* clay: a short stack of thin plates that have slipped over each other */
 plates:r=>{const out=[],n=3+Math.floor(r()*3);for(let i=0;i<n;i++){const g=new T.CylinderGeometry(1.05,1.05,.17,6,1),a=r()*.35,c=Math.cos(a),s=Math.sin(a),dx=(r()-.5)*.44,dz=(r()-.5)*.44,k=.8+r()*.35;out.push(shape(g,(x,y,z)=>[(x*c-z*s)*k+dx,y+(i-n/2)*.235,(x*s+z*c)*k*.82+dz]))}return join(out)},
 /* pumice: a rounded lump full of burst bubbles */
 pumice:r=>{const pits=Array.from({length:15},()=>{const a=r()*TAU,z=r()*2-1,q=Math.sqrt(1-z*z);return[q*Math.cos(a),q*Math.sin(a),z,.24+r()*.26]}),lump=[r()*6,r()*6,r()*6];
  return shape(new T.IcosahedronGeometry(1,7),(x,y,z)=>{let k=1+.13*Math.sin(x*3+lump[0])+.11*Math.sin(y*3.4+lump[1])+.1*Math.sin(z*3.1+lump[2]);for(const[a,b,c,w]of pits){const d=Math.hypot(x-a,y-b,z-c)/w;if(d<1)k-=.95*w*Math.sqrt(1-d*d);else if(d<1.25)k+=.05*(1.25-d)*4*w}return[x*k,y*k,z*k]})},
 /* zeolite: flat six-sided crystals with cut edges */
 crystal:r=>{const l=.8+r()*.35;return shape(new T.CylinderGeometry(1,1,1,6,3),(x,y,z)=>{const e=Math.abs(y)>.4?.78:1;return[x*e*l,Math.sign(y)*(Math.abs(y)>.4?.36:Math.abs(y)>.1?.2:0),z*e*.8]})},
 /* ground bottle glass: thin splinters */
 shard:r=>{const n=3+Math.floor(r()*2),a=Array.from({length:n},(_,i)=>[(i+.5*r())/n*TAU,.75+.65*r()]);return shape(new T.CylinderGeometry(1,1,1,n,1),(x,y,z)=>{if(Math.hypot(x,z)<.01)return[0,Math.sign(y)*.2,0];const i=Math.round((Math.atan2(x,z)/TAU*n+n)%n)%n,[t,q]=a[i],k=y>0?.82:1;return[Math.sin(t)*q*k,Math.sign(y)*.2,Math.cos(t)*q*k]})}};
/* back: the table. tones: grain colours. gap: distance between grains, in the picture's own pixels */
const KINDS={
 'slag':{back:'#DDE6DF',tones:['#F4F2E8','#DCE3DA','#C2CFC6','#EDE6D2'],parts:[['slag',4]],gap:4.6,rough:.32},
 'ash':{back:'#C9CFD1',tones:['#8D979B','#6F7A7F','#A9A79B','#B9BDBB','#5E676B'],parts:[['ball',1]],gap:4.2,rough:.22,vary:1.3},
 'fume':{back:'#B9BEC2',tones:['#4B5357','#383F43','#5F696E','#747E82'],parts:[['mote',1]],gap:2.3,rough:.5,vary:.4},
 'clay':{back:'#EBD6C4',tones:['#D79A78','#C07F5C','#E3B08F','#CB8D69'],parts:[['plates',4]],gap:5.2,rough:.62},
 'pumice':{back:'#E6DFCB',tones:['#F3ECDA','#DDD0B0','#CFC3A6'],parts:[['pumice',3]],gap:6.4,rough:.85},
 'zeolite':{back:'#CFE0D2',tones:['#9CC4A8','#7DAE8E','#C4DFCB','#6B9A7C'],parts:[['crystal',3]],gap:5,rough:.28},
 'glass':{back:'#CFE4E4',tones:['#8FCBC7','#BFE3E0','#6DB3B0','#A9D8C0'],parts:[['shard',5]],gap:4.8,rough:.06,clear:.62},
 'new':{back:'#E3E8D2',tones:['#BDEB73','#D79A78','#8D979B','#F4F2E8'],parts:[['slag',2],['ball',1],['plates',2],['crystal',1]],gap:4.9,rough:.35}};
/* OpenBinder powders are blends, so each part brings its own colours: [shape, how many of it, tones]. Not measured proportions */
const SLAG=n=>['slag',n,['#F4F2E8','#DCE3DA','#C2CFC6']],CLINKER=n=>['slag',n,['#6F7A7F','#58646A','#828C90']],LIME=n=>['slag',n,['#F3EBD6','#E6DCC0']],GYPSUM=n=>['crystal',n,['#F6D2BE','#EDB99F']],CLAY=n=>['plates',n,['#CB7F58','#D9966F','#B86D48']],ALKALI=n=>['ball',n,['#7FB2C9','#9CC8DA']],ASH=n=>['ball',n,['#8D979B','#A9A79B','#6F7A7F']];
Object.assign(KINDS,{
 'b-point':{back:'#DDE6DF',parts:[SLAG(5),GYPSUM(1)],gap:4.8,rough:.34},
 'b-plc':{back:'#DCDDD3',parts:[CLINKER(6),LIME(1)],gap:4.8,rough:.5},
 'b-sulfate':{back:'#DDE6DF',parts:[SLAG(6),GYPSUM(2),CLINKER(1)],gap:4.8,rough:.34},
 'b-activated':{back:'#D6E2E6',parts:[SLAG(4),GYPSUM(1),ALKALI(1)],gap:4.8,rough:.34},
 'b-lc3':{back:'#E7DACB',parts:[CLINKER(5),CLAY(3),LIME(2)],gap:5,rough:.52},
 'b-vaterite':{back:'#E3EBD3',parts:[['ball',3,['#E6F6C9','#CFEA9D','#F3F8E6']],CLINKER(1)],gap:4.6,rough:.42},
 'b-alkali':{back:'#D3E0E6',parts:[SLAG(2),ASH(2),ALKALI(1)],gap:4.6,rough:.28},
 'b-recycled':{back:'#DFD9D0',parts:[['pumice',3,['#B3A79C','#C9BFB3','#978B80']],CLINKER(1)],gap:5.6,rough:.8}});

/* ---------- renderer, light, and the glass ---------- */
let gl,env,view,cam,ortho,lensU,lensMesh,backMat,under;
const handle=new T.Group();
function setup(){
 gl=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.02;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;
 const pm=new T.PMREMGenerator(gl);env=pm.fromScene(new T.RoomEnvironment(),.04).texture;
 under=new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 ortho=new T.OrthographicCamera(-1,1,1,-1,1,200);ortho.position.z=100;cam=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,1,400);cam.position.z=200;
 view=new T.Scene();view.environment=env;view.environmentIntensity=.75;const sun=new T.DirectionalLight('#FFF1D2',2.2);sun.position.set(-90,120,140);view.add(sun);
 backMat=new T.ShaderMaterial({uniforms:{t:{value:null},c:{value:new T.Vector2()},f:{value:0}},depthWrite:false,vertexShader:'varying vec2 u;varying vec2 p;void main(){u=uv;p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  /* the table and the powder, the soft shadow of the glass, and the bright spot where it gathers the light */
  fragmentShader:`varying vec2 u;varying vec2 p;uniform sampler2D t;uniform vec2 c;uniform float f;
  float bar(vec2 q,vec2 a,vec2 b,float r){vec2 e=b-a,w=q-a;return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.))-r;}
  void main(){vec3 k=texture2D(t,u).rgb;vec2 s=p-c-vec2(12.,-13.);float d=abs(length(s)-${RAD}.)-4.,h=bar(s,vec2(41.,-49.),vec2(112.,-134.),6.);
  float sh=max(1.-smoothstep(-6.,9.,d),1.-smoothstep(-7.,10.,h));k*=1.-.42*sh;k*=1.+.12*(1.-smoothstep(0.,${RAD}.,length(s)));
  gl_FragColor=vec4(k,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const back=new T.Mesh(new T.PlaneGeometry(W,H),backMat);back.position.z=-20;view.add(back);
 lensU={tPage:{value:under.texture},uZoom:{value:ZOOM},uBlur:{value:0},uTilt:{value:new T.Vector2()}};
 lensMesh=new T.Mesh(new T.PlaneGeometry(RAD*2,RAD*2),new T.ShaderMaterial({uniforms:lensU,transparent:true,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D tPage;uniform float uZoom,uBlur;uniform vec2 uTilt;
  vec3 at(vec2 q){float b=uBlur*3.4;if(uBlur<.01)return texture2D(tPage,q).rgb;vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(tPage,q+vec2(cos(a),sin(a))*uBlur*.022,b).rgb;}return c/8.;}
  void main(){float r=length(u);if(r>1.)discard;
  /* from ThreeJSPaperLens: the middle enlarges by the zoom, the outer zone stretches more, and blue bends a little more than red */
  float s=(1.+.45*r*r)/${(2*REACH).toFixed(1)};vec3 col=vec3(at(.5+u*s/(1.+.035*r*r)).r,at(.5+u*s).g,at(.5+u*s/(1.-.035*r*r)).b);
  vec3 n=normalize(vec3(u*.85+uTilt,sqrt(max(0.,1.-r*r))+.15));float F=.04+.96*pow(1.-n.z,5.);
  col*=mix(1.,.7,smoothstep(.78,1.,r));col*=mix(vec3(1.),vec3(.97,1.,.985),.7);
  /* the sky in the glass: a window up on the left, and a thin second glint opposite */
  vec2 w=u-uTilt*1.6-vec2(-.46,.5);w=mat2(.76,-.65,.65,.76)*w;float win=smoothstep(.3,.24,abs(w.x))*smoothstep(.13,.09,abs(w.y+.55*w.x*w.x))*smoothstep(.012,.03,abs(w.x+.02));
  float arc=smoothstep(.035,.0,abs(r-.9))*smoothstep(.55,1.,dot(normalize(u+1e-4),normalize(vec2(.62,-.78)+uTilt)));
  col=mix(col,vec3(1.05,1.08,1.05),win*.42+arc*.55);col=mix(col,vec3(.86,.93,.92),F*.5);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));handle.add(lensMesh);
 const brass=new T.MeshStandardMaterial({color:'#C39A55',metalness:1,roughness:.26}),green=new T.MeshPhysicalMaterial({color:'#123B32',roughness:.34,clearcoat:.7,clearcoatRoughness:.2}),put=(g,m,y=0)=>{const o=new T.Mesh(g,m);o.position.y=y;return o};
 const ring=put(new T.TorusGeometry(RAD+2.4,4.6,20,96),green),bead=put(new T.TorusGeometry(RAD-.6,1.7,14,96),brass);bead.position.z=3.4;handle.add(ring,bead);
 const arm=new T.Group();arm.add(put(new T.CylinderGeometry(5,6.4,18,28),brass,-RAD-13),put(new T.CylinderGeometry(8.4,7,86,32),green,-RAD-64));arm.rotation.z=.695;handle.add(arm);view.add(handle)}

/* ---------- one heap of powder ---------- */
function heap(kind,seed){const k=KINDS[kind],r=rng(seed),s=new T.Scene();s.background=new T.Color(k.back);s.environment=env;s.environmentIntensity=.55;
 const sun=new T.DirectionalLight('#FFF0D0',2.5);sun.position.set(-70,80,75);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-150,right:150,top:80,bottom:-80,near:1,far:320});sun.shadow.mapSize.set(2048,1024);sun.shadow.bias=-.002;sun.shadow.normalBias=.12;sun.shadow.radius=2;s.add(sun,sun.target);
 const floor=new T.Mesh(new T.PlaneGeometry(W+40,H+40),new T.MeshStandardMaterial({color:k.back,roughness:.95}));floor.position.z=-4;floor.receiveShadow=true;s.add(floor);
 const geos=k.parts.flatMap(([n,c])=>Array.from({length:c},()=>SHAPES[n](r))),own=k.parts.flatMap(([,c,tones])=>Array(c).fill(tones)),mat=k.clear?new T.MeshPhysicalMaterial({color:'#fff',roughness:k.rough,transparent:true,opacity:k.clear,clearcoat:1}):new T.MeshStandardMaterial({color:'#fff',roughness:k.rough});
 /* where there is powder: a heap with a ragged edge, thinning out to stray grains */
 const wob=[r()*6,r()*6,r()*6],edge=(x,y)=>{const a=Math.atan2(y*2.1,x),q=Math.hypot(x/146,y/66);return q/(1+.09*Math.sin(a*3+wob[0])+.07*Math.sin(a*5+wob[1])+.05*Math.sin(a*11+wob[2]))};
 const spots=[],g=k.gap;for(const[z,dens,dark]of[[-1.6,1,.62],[0,1,.86],[1.7,.42,1]])for(let y=-H/2,row=0;y<H/2;y+=g*.86,row++)for(let x=-W/2+(row%2)*g/2;x<W/2;x+=g){const px=x+(r()-.5)*g*.7,py=y+(r()-.5)*g*.7,q=edge(px,py);if(r()>dens*(q<.8?1:q<1?mix(1,.25,(q-.8)/.2):z>0?0:Math.max(0,.1-(q-1)*.3)))continue;spots.push([px,py,(z+(r()-.5)*.8)*g/4.6-(q>1?1.2:0),dark])}
 const tones=geos.map((_,i)=>(own[i]||k.tones).map(c=>new T.Color(c))),pick=i=>tones[i][Math.floor(r()*tones[i].length)],o=new T.Object3D(),col=new T.Color(),bins=new Map(),loose=[];
 for(const p of spots){const c=Math.floor((p[0]+W/2)/45)+'|'+Math.floor((p[1]+H/2)/50)+'|'+Math.floor(r()*geos.length);if(p[3]===1&&loose.length<70&&Math.abs(p[0])<85&&Math.abs(p[1])<34&&r()<.12){loose.push(p);continue}(bins.get(c)||bins.set(c,[]).get(c)).push(p)}
 const size=()=>g*(.44+.17*r())*(k.vary?mix(1,.55+1.05*r()*r(),Math.min(1,k.vary)):1);
 const pose=(q,z)=>{o.position.set(q[0],q[1],z??q[2]);o.rotation.set(r()*TAU,r()*TAU,r()*TAU);o.scale.setScalar(size());o.updateMatrix()};
 for(const[c,list]of bins){const m=new T.InstancedMesh(geos[+c.split('|')[2]],mat,list.length);list.forEach((q,i)=>{pose(q);m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.copy(pick(+c.split('|')[2])).multiplyScalar(q[3]*(.92+.14*r())))});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();s.add(m)}
 /* a few grains lie loose on top: they roll and settle as the glass passes over */
 const rolls=geos.map((geo,j)=>{const mine=loose.filter((_,i)=>i%geos.length===j).map(q=>({q,s:size()*1.12,a:r()*TAU,b:r()*TAU,v:.25+r()*.5,h:r()*TAU}));if(!mine.length)return;const m=new T.InstancedMesh(geo,mat,mine.length);mine.forEach((_,i)=>m.setColorAt(i,col.copy(pick(j))));m.receiveShadow=true;m.frustumCulled=false;s.add(m);return{m,mine}}).filter(Boolean);
 const roll=t=>{for(const{m,mine}of rolls){mine.forEach((e,i)=>{o.position.set(e.q[0]+.9*Math.sin(t*e.v+e.h),e.q[1]+.7*Math.cos(t*e.v*.8+e.h),e.q[2]+1.5+.4*Math.sin(t*e.v*1.3+e.h));o.rotation.set(e.a+t*e.v,e.b+t*e.v*.7,0);o.scale.setScalar(e.s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true}};
 roll(0);return{s,roll}}

/* ---------- pictures on the page ---------- */
class Picture{
 constructor(box,i){this.box=box;this.kind=box.dataset.lens;this.i=i;this.cv=document.createElement('canvas');this.cv.setAttribute('aria-hidden','true');this.cx=this.cv.getContext('2d');box.append(this.cv);this.at=[0,0];this.v=[0,0];this.goal=null;this.born=-1;this.on=false;
  box.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=box.getBoundingClientRect(),s=Math.max(b.width/W,b.height/H);this.goal=[clamp((e.clientX-b.left-b.width/2)/s,-112,112),clamp(-(e.clientY-b.top-b.height/2)/s,-40,40)]});box.addEventListener('pointerleave',()=>this.goal=null)}
 size(){const d=Math.min(2,devicePixelRatio||1),b=this.box.getBoundingClientRect(),s=Math.max(b.width/W,b.height/H)*d;this.w=Math.round(b.width*d);this.h=Math.round(b.height*d);this.s=s;return this.w>0&&this.h>0}
 /* the powder as the eye sees it never changes, so it is drawn once for each size */
 table(){const w=Math.round(W*this.s),h=Math.round(H*this.s);if(this.flat?.width===w)return;this.flat?.dispose();this.flat=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4});this.bed??=heap(this.kind,31+this.i*977);
  Object.assign(ortho,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});ortho.position.set(0,0,100);ortho.updateProjectionMatrix();gl.shadowMap.needsUpdate=true;gl.setRenderTarget(this.flat);gl.render(this.bed.s,ortho);gl.setRenderTarget(null)}
 draw(t,dt,still){if(!this.size())return;this.table();if(this.born<0)this.born=t;const age=t-this.born,p=this.i*1.7;
  /* a slow figure of eight, or the pointer; the glass has some weight */
  const rx=clamp(this.w/this.s/2-RAD-10,0,72),g=still?[0,0]:this.goal||[rx*Math.sin(t*.42+p),9*Math.sin(t*.84+p*1.3)];if(still||age===0)this.at=[...g];
  const n=Math.max(1,Math.ceil(dt/.016));for(let j=0;j<n;j++)for(const a of[0,1]){this.v[a]+=((g[a]-this.at[a])*34-this.v[a]*10)*dt/n;this.at[a]+=this.v[a]*dt/n}
  const[x,y]=this.at,zoom=still?ZOOM:ZOOM+.7*Math.sin(t*.31+p),half=RAD*REACH/zoom,cx=clamp(x,-W/2,W/2);
  if(!still)this.bed.roll(t);
  Object.assign(ortho,{left:-half,right:half,top:half,bottom:-half});ortho.position.set(cx,y,100);ortho.updateProjectionMatrix();
  const px=Math.min(1024,Math.max(256,Math.ceil(RAD*2*REACH*this.s/64)*64));if(under.width!==px)under.setSize(px,px);
  gl.setRenderTarget(under);gl.render(this.bed.s,ortho);gl.setRenderTarget(null);
  lensU.uBlur.value=still?0:Math.max(1-ease(age/1.6),.28*ease((Math.sin(t*.31+p+1.2)-.93)/.07));lensU.uTilt.value.set(clamp(-this.v[0]/900,-.2,.2),clamp(-this.v[1]/900,-.2,.2));
  backMat.uniforms.t.value=this.flat.texture;backMat.uniforms.c.value.set(x,y);handle.position.set(x,y,40);handle.rotation.set(clamp(this.v[1]/700,-.16,.16),clamp(-this.v[0]/700,-.16,.16),clamp(-this.v[0]/1600,-.07,.07));
  const w=this.w/this.s,h=this.h/this.s;Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix();
  gl.setSize(this.w,this.h,false);gl.render(view,cam);
  if(this.cv.width!==this.w||this.cv.height!==this.h){this.cv.width=this.w;this.cv.height=this.h}this.cx.drawImage(gl.domElement,0,0);this.box.classList.add('on')}}

export function start(boxes){setup();const pics=boxes.map((b,i)=>new Picture(b,i)),reduce=matchMedia('(prefers-reduced-motion: reduce)'),btns=[...document.querySelectorAll('.sc-still')];let raf=0,last=0,clock=0,held=!!window.__scmHeld,turn=0;
 const frame=n=>{raf=requestAnimationFrame(frame);const dt=(n-last)/1000;if(dt<.03)return;last=n;const d=Math.min(.1,dt);clock+=d;
  const now=pics.filter(p=>p.on);/* on a slow device, draw the pictures in turns so that the page still scrolls smoothly */
  const cost=start.ms||0,batch=cost*now.length>24?Math.max(1,Math.floor(24/cost)):now.length,a=performance.now();
  for(let j=0;j<batch;j++){const p=now[(turn+j)%now.length];if(p){p.draw(clock,Math.min(.25,clock-(p.t??clock-d)),false);p.t=clock}}turn=now.length?(turn+batch)%now.length:0;if(batch)start.ms=mix(cost,(performance.now()-a)/batch,.15)};
 const run=()=>{cancelAnimationFrame(raf);raf=0;const any=pics.some(p=>p.on);for(const b of btns){b.hidden=reduce.matches;b.textContent=held?'Play motion':'Pause motion'}
  if(reduce.matches){for(const p of pics)if(p.on)p.draw(0,0,true)}else if(any&&!held&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}};
 const io=new IntersectionObserver(es=>{for(const e of es)pics.find(p=>p.box===e.target).on=e.isIntersecting;run()},{rootMargin:'60px'});boxes.forEach(b=>io.observe(b));
 new ResizeObserver(()=>{if(held||reduce.matches)for(const p of pics)if(p.on&&p.flat)p.draw(clock,0,reduce.matches)}).observe(boxes[0]);
 btns.forEach(b=>b.addEventListener('click',()=>{held=!held;run()}));document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
 window.__obLens={pics,seek(t){held=true;run();for(const p of pics)if(p.on)p.draw(t,.03,false)}}}
