/* The concept smart glasses as a 3D model, built in code: no downloaded model, and not based on any maker's glasses.
   x runs across the face, y up, z towards the viewer; one unit is about a centimetre. Surfaces carry exact normals, so highlights run smoothly. */
import * as T from '../products-3d/vendor/three.min.js';
export const FLOOR=-2.72;
const TAU=Math.PI*2,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),V2=(x,y)=>new T.Vector2(x,y);
const step=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;

/* ---------- canvas pictures ---------- */
const picture=(w,h,draw,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const HEX='M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z';
/* the very fine grain of moulded plastic */
const grain=()=>{const t=picture(256,256,g=>{const d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=118+rnd()*34;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)},false);t.wrapS=t.wrapT=T.RepeatWrapping;return t};

/* ---------- geometry helpers ---------- */
/* triangles are turned to face the way their normals point */
const geo=(p,n,uv,ix)=>{ix=ix||p.slice(0,p.length/3).map((_,i)=>i);for(let i=0;i<ix.length;i+=3){const[a,b,c]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3],u=[0,1,2].map(k=>p[b+k]-p[a+k]),v=[0,1,2].map(k=>p[c+k]-p[a+k]);
  if((u[1]*v[2]-u[2]*v[1])*(n[a]+n[b]+n[c])+(u[2]*v[0]-u[0]*v[2])*(n[a+1]+n[b+1]+n[c+1])+(u[0]*v[1]-u[1]*v[0])*(n[a+2]+n[b+2]+n[c+2])<0)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g};
/* polygon with rounded corners [x, y, radius], sampled evenly */
function outline(pts,soft,gap=.07){const raw=[],L=pts.length,P=pts.map(p=>V2(p[0],p[1]));
 for(let i=0;i<L;i++){const p=P[i],a=P[(i+L-1)%L],b=P[(i+1)%L],r=Math.min(pts[i][2],.47*p.distanceTo(a),.47*p.distanceTo(b)),q=p.clone().add(a.clone().sub(p).setLength(r)),s=p.clone().add(b.clone().sub(p).setLength(r));for(let k=0;k<=24;k++){const t=k/24;raw.push(V2(q.x*(1-t)**2+2*p.x*t*(1-t)+s.x*t*t,q.y*(1-t)**2+2*p.y*t*(1-t)+s.y*t*t))}}
 const len=[0];for(let i=1;i<=raw.length;i++)len.push(len[i-1]+raw[i%raw.length].distanceTo(raw[i-1]));const all=len[raw.length],n=Math.round(all/gap),out=[];
 for(let k=0,i=0;k<n;k++){const d=k/n*all;while(len[i+1]<d)i++;out.push(raw[i].clone().lerp(raw[(i+1)%raw.length],(d-len[i])/(len[i+1]-len[i]||1)))}
 /* smoothing turns the corners and straights into one flowing line */
 let o=out;for(let r=0;r<soft;r++)o=o.map((p,i)=>V2(0,0).add(o[(i+n-1)%n]).add(p).add(p).add(o[(i+1)%n]).multiplyScalar(.25));return o}
const area=o=>o.reduce((s,p,i)=>{const q=o[(i+1)%o.length];return s+p.x*q.y-q.x*p.y},0)/2;
const outward=(o,side)=>o.map((p,i)=>{const a=o[(i+o.length-1)%o.length],b=o[(i+1)%o.length];return V2(b.y-a.y,a.x-b.x).normalize().multiplyScalar(side*Math.sign(area(o)))});
/* the front follows the face: a shallow curve across, a slighter one up and down */
const CX=.021,CY=.006,curve=(x,y)=>-CX*x*x-CY*y*y;
const bent=(p,n)=>{for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2],k=n[i+2],nx=n[i]+2*CX*x*k,ny=n[i+1]+2*CY*y*k,l=Math.hypot(nx,ny,k)||1;p[i+2]=z+curve(x,y);n[i]=nx/l;n[i+1]=ny/l;n[i+2]=k/l}};
/* flat plate with rounded edges and holes */
function plate(rim,holes,z0,z1,r){const P=[],N=[],U=[],I=[],put=(x,y,z,a,b,c)=>{P.push(x,y,z);N.push(a,b,c);U.push(x*.5,(y+z)*.5);return P.length/3-1},B=9;
 for(const[o,side]of[[rim,1],...holes.map(h=>[h,-1])]){const nn=outward(o,side),n=o.length,prof=[];
  for(let k=0;k<=B;k++){const a=(1-k/B)*Math.PI/2;prof.push([-r+r*Math.cos(a),z1-r+r*Math.sin(a),Math.cos(a),Math.sin(a)])}for(let k=0;k<=B;k++){const a=k/B*Math.PI/2;prof.push([-r+r*Math.cos(a),z0+r-r*Math.sin(a),Math.cos(a),-Math.sin(a)])}
  const s=P.length/3,m=prof.length;for(let i=0;i<=n;i++){const p=o[i%n],q=nn[i%n];for(const[d,z,c,w]of prof)put(p.x+q.x*d,p.y+q.y*d,z,q.x*c,q.y*c,w)}
  const flip=side*Math.sign(area(o))<0;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=s+i*m+j,b=a+m;flip?I.push(a,b,a+1,b,b+1,a+1):I.push(a,a+1,b,b,a+1,b+1)}}
 const inset=(o,side)=>{const q=outward(o,side);return o.map((p,i)=>p.clone().addScaledVector(q[i],-r))},sh=new T.Shape(inset(rim,1));sh.holes=holes.map(h=>new T.Path(inset(h,-1)));
 const e=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false}),ep=e.attributes.position,en=e.attributes.normal;for(let i=0;i<ep.count;i+=3){const nz=en.getZ(i);if(Math.abs(nz)<.9)continue;const k=[0,1,2].map(j=>put(ep.getX(i+j),ep.getY(i+j),nz>0?z1:z0,0,0,Math.sign(nz)));I.push(...k)}
 bent(P,N);return geo(P,N,U,I)}
function pane(o,z){const g=new T.ExtrudeGeometry(new T.Shape(o),{depth:1,bevelEnabled:false}),p=g.attributes.position,n=g.attributes.normal,P=[],N=[],U=[];for(let i=0;i<p.count;i++){if(n.getZ(i)<.9)continue;P.push(p.getX(i),p.getY(i),z);N.push(0,0,1);U.push(0,0)}bent(P,N);
 /* lenses are rounder than the frame they sit in, so reflections sweep across them */
 const cx=(Math.min(...o.map(q=>q.x))+Math.max(...o.map(q=>q.x)))/2;for(let i=0;i<P.length;i+=3){const nx=N[i]+(P[i]-cx)*.05,ny=N[i+1]+P[i+1]*.09,l=Math.hypot(nx,ny,N[i+2]);N[i]=nx/l;N[i+1]=ny/l;N[i+2]/=l}return geo(P,N,U)}

/* ---------- one arm: s runs from the hinge (0) to the tip (1), a runs round it ---------- */
const LEN=14.1;
function armAt(s){const z=-.98-LEN*s+1.1*step(.72,1,s)*s,drop=step(.6,1.02,s);return{x:6.95+.3*Math.sin(Math.PI*Math.min(1,s*1.05))-.85*step(.55,1,s),y:1.45-.1*step(0,.5,s)-3.15*drop*drop**.35,z,h:mix(mix(1.72,1.62,step(0,.3,s)),.82,step(.34,.64,s)),w:mix(mix(.66,.6,step(0,.3,s)),.36,step(.34,.66,s))+.06*step(.78,.97,s)}}
function armPoint(s,a,out=0){const e=1e-3,c=armAt(s),p=armAt(Math.max(0,s-e)),q=armAt(Math.min(1,s+e)),dy=q.y-p.y,dz=q.z-p.z,l=Math.hypot(dy,dz)||1,uy=-dz/l,uz=dy/l;/* up, square to the arm */
 const cap=Math.min(1,Math.sqrt(1-clamp((s-.96)/.04)**2)+1e-3),lip=1-.09*(1-step(0,.012,s)),k=.42,ca=Math.cos(a),sa=Math.sin(a),sx=Math.sign(ca)*Math.abs(ca)**k,sy=Math.sign(sa)*Math.abs(sa)**k,rx=(c.w/2+out)*cap*lip,ry=(c.h/2+out)*cap*lip;return[c.x+sx*rx,c.y+uy*sy*ry,c.z+uz*sy*ry]}
function normalAt(f,u,v){const e=2e-3,a=f(u+e,v),b=f(u-e,v),c=f(u,v+e),d=f(u,v-e),x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1;return n.map(q=>q/l)}
function skin(f,nu,nv,side,uv=(u,v)=>[u,v],us=u=>u){const P=[],N=[],U=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=us(i/nu),v=j/nv,p=f(u,v),n=normalAt(f,clamp(u,.003,.996),v);P.push(p[0]*side,p[1],p[2]);N.push(n[0]*side,n[1],n[2]);U.push(...uv(u,v))}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;side>0?I.push(a,a+1,b,b,a+1,b+1):I.push(a,b,a+1,b,b+1,a+1)}return geo(P,N,U,I)}

/* ---------- the glasses ---------- */
export function glasses(){
 const g=new T.Group(),std=(color,roughness,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o}),gr=grain();
 const shell=new T.MeshPhysicalMaterial({color:'#1B5F4E',roughness:.5,metalness:0,clearcoat:.75,clearcoatRoughness:.17,bumpMap:gr,bumpScale:.5}),dark=std('#0A1210',.5),steel=std('#C6CECB',.24,1),black=std('#050807',.12),lime=std('#BDEB73',.4,0,{emissive:'#BDEB73',emissiveIntensity:1.4}),rubber=std('#1B2A26',.62);
 const add=(geom,mat,x=0,y=0,z=0,p=g)=>{const m=new T.Mesh(geom,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m},cyl=(r,h,mat,x,y,z,p,axis='z',seg=48)=>{const m=add(new T.CylinderGeometry(r,r,h,seg),mat,x,y,z,p);if(axis==='z')m.rotation.x=Math.PI/2;if(axis==='x')m.rotation.z=Math.PI/2;return m};
 /* six soft sides to each lens, after the hexagon in the logo */
 const eye=s=>[[1.2,1.62,.6],[5.8,1.78,.62],[6.2,.35,.8],[5.4,-1.8,.8],[3.7,-2.2,.7],[1.9,-1.72,.7],[1.02,-.2,.7]].map(([x,y,r])=>[x*s,y,r]);
 const half=[[7.28,2.42,.5],[7.28,.75,.7],[6.02,-2.0,1.1],[3.8,-2.72,1.2],[1.62,-2.16,1.0],[.72,-.35,.7]],rim=[[-7.28,2.42,.5],[-3.4,2.3,1.2],[0,1.82,1.1],[3.4,2.3,1.2],...half,[0,.42,.5],...half.slice(1).reverse().map(([x,y,r])=>[-x,y,r])];
 const holes=[1,-1].map(s=>outline(eye(s),62));
 add(plate(outline(rim,45),holes,-.34,.34,.2),shell);
 /* lens: a faint tint, then its reflections added as light, the way clear glass looks */
 const tint=std('#0F3A2E',1,0,{transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false,envMapIntensity:0}),shine=std('#000',.03,0,{transparent:true,side:T.DoubleSide,depthWrite:false,blending:5,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,envMapIntensity:1.5});
 for(const o of holes){const big=o.map((p,i)=>p.clone().addScaledVector(outward(o,1)[i],.03)),pn=pane(big,.05);for(const[m,k]of[[tint,3],[shine,5]]){const l=add(pn,m);l.castShadow=l.receiveShadow=false;l.renderOrder=k}}
 /* the display, set in the wearer's right lens: readable from behind, a faint glow from in front */
 const ui=picture(640,400,c=>{c.fillStyle='rgba(9,30,24,.82)';c.beginPath();c.moveTo(44,0);c.arcTo(640,0,640,400,44);c.arcTo(640,400,0,400,44);c.arcTo(0,400,0,0,44);c.arcTo(0,0,640,0,44);c.fill();c.fillStyle='#CFF58E';c.font='600 56px "Noto Sans",Arial,sans-serif';c.fillText('Time since water',52,92);c.font='800 150px "Noto Sans",Arial,sans-serif';c.fillText('2:17',46,238);c.font='600 52px "Noto Sans",Arial,sans-serif';c.fillText('Next: start floating',52,334)});
 const disp=add(new T.PlaneGeometry(2.9,1.81),new T.MeshBasicMaterial({map:ui,transparent:true,depthWrite:false}),-3.75,.1,curve(-3.75,.1)-.08);disp.rotation.y=Math.PI-.16;disp.castShadow=disp.receiveShadow=false;disp.renderOrder=6;
 for(const s of[1,-1]){
  add(skin((u,v)=>armPoint(u,v*TAU),150,64,s,(u,v)=>[u*10,v*4],u=>u<.1?u*.4:u<.8?.04+(u-.1)*.88/.7:.92+.08*Math.sin((u-.8)/.2*Math.PI/2)),shell);
  /* closing face, seam and hinge at the front end of the arm */
  add(new T.RoundedBoxGeometry(.4,1.1,.5,4,.08),dark,s*6.98,1.45,-1.32);
  for(const y of[1.78,1.42,1.06])cyl(.15,.3,steel,s*6.52,y,-1.12,g,'y',28);add(new T.RoundedBoxGeometry(.06,.42,.8,3,.03),steel,s*6.62,1.42,-1.6);
  for(const z of[-1.5,-1.82])cyl(.07,.05,dark,s*6.58,1.42,z,g,'x',20);
  /* nose pads */
  const pad=add(new T.SphereGeometry(1,40,28),rubber,s*1.12,-1.02,-.52);pad.scale.set(.2,.72,.4);pad.rotation.set(.1,s*.5,s*.34);
  /* logo, printed on the outside of the arm and following its surface */
  const logo=picture(1536,320,c=>{c.save();c.translate(26,20);c.scale(2.7,2.7);c.fillStyle='#BDEB73';c.fill(new Path2D(HEX));c.restore();c.fillStyle='#F4F6F0';c.font='700 208px "Noto Sans",Arial,sans-serif';c.textBaseline='middle';c.fillText('OpenBatch',340,166)});
  const s0=.06,s1=.4,hgt=1.06,f=(u,v)=>{const q=mix(s0,s1,u),c=armAt(q),y=(v-.5)*hgt,k=.42,t=clamp(y/(c.h/2+.006),-1,1),a=Math.asin(Math.sign(t)*Math.abs(t)**(1/k));return armPoint(q,a,.006)};
  const dg=skin(f,40,12,s,(u,v)=>[s>0?u:1-u,v]);const d=add(dg,std('#fff',.38,0,{map:logo,emissive:'#fff',emissiveMap:logo,emissiveIntensity:.22,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));d.castShadow=false;d.renderOrder=1}
 /* camera in one corner of the front, a status light in the other */
 const corner=s=>{const c=new T.Group();c.position.set(s*6.62,1.62,curve(6.62,1.62)+.34);c.rotation.y=s*2*CX*6.62;g.add(c);return c};
 const cam=corner(1);cyl(.4,.08,steel,0,0,.0,cam);cyl(.355,.1,black,0,0,.012,cam);cyl(.23,.11,dark,0,0,.014,cam);const bead=add(new T.SphereGeometry(.2,40,24),std('#0B1D33',.02,.35),0,0,.04,cam);bead.scale.z=.35;const ring=add(new T.SphereGeometry(.08,24,16),std('#27507A',.02,.6),0,0,.085,cam);ring.scale.z=.4;
 cyl(.06,.04,lime,0,-.56,.0,cam,'z',24);const other=corner(-1);cyl(.2,.05,black,0,0,.0,other);cyl(.06,.04,lime,0,-.56,0,other,'z',24);
 /* microphone holes on the outside of the arm, below the logo */
 for(let i=0;i<4;i++){const q=.045+i*.016,c=armAt(q);cyl(.045,.03,dark,c.x+c.w/2-.005,c.y-.62,c.z,g,'x',16)}
 /* soft shadow where it rests, gathered from points all over the model: small and dark near the table, wide and faint higher up */
 const SW=24,SH=26,sz=-6.6,GW=120,GH=130,sum=new Float32Array(GW*GH),v=[0,1,2].map(()=>new T.Vector3());
 for(const m of[...g.children]){if(!m.isMesh||!m.castShadow)continue;m.updateMatrix();const p=m.geometry.attributes.position,ix=m.geometry.index,n=ix?ix.count:p.count;for(let i=0;i<n;i+=3){v.forEach((q,k)=>q.fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(m.matrix));const[a,b,c]=v,flat=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/2;if(flat<1e-6)continue;
   const h=Math.max(0,(a.y+b.y+c.y)/3-FLOOR),r=.2+h*.34,px=((a.x+b.x+c.x)/3/SW+.5)*GW,pz=(((a.z+b.z+c.z)/3-sz)/SH+.5)*GH,R=Math.ceil(r*2.6*5),w=flat/(r*r);for(let y=Math.max(0,Math.floor(pz-R));y<Math.min(GH,pz+R);y++)for(let x=Math.max(0,Math.floor(px-R));x<Math.min(GW,px+R);x++)sum[y*GW+x]+=w*Math.exp(-((x-px)**2+(y-pz)**2)/(50*r*r))}}
 const shade=picture(GW,GH,c=>{const d=c.createImageData(GW,GH);for(let i=0;i<sum.length;i++){d.data.set([16,30,25,225*(1-Math.exp(-sum[i]*.12))*Math.min(1,(i%GW)/14,(GW-1-i%GW)/14,Math.floor(i/GW)/14,(GH-1-Math.floor(i/GW))/14)],i*4)}c.putImageData(d,0,0)});
 const sh=add(new T.PlaneGeometry(SW,SH),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,FLOOR,sz);sh.rotation.x=-Math.PI/2;sh.castShadow=sh.receiveShadow=false;sh.renderOrder=-1;
 return Object.assign(g,{disp,shadow:sh,anchor:{camera:new T.Vector3(6.62,1.62,curve(6.62,1.62)+.45),mic:new T.Vector3(7.36,.82,-1.95),lens:[[-5.7,1.5],[-1.5,1.4],[-1.9,.1],[-5.9,.1]].map(([x,y])=>new T.Vector3(x,y,curve(x,y)+.3))}})}

/* a photo studio: one big soft light above, tall strips at the sides, a warm page below */
export function studio(){const s=new T.Scene(),b=(w,h,d,x,y,z,c,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:'#000',emissive:c,emissiveIntensity:i}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.add(new T.Mesh(new T.SphereGeometry(40,32,20),new T.MeshStandardMaterial({color:'#000',emissive:'#93A09A',emissiveIntensity:.3,side:1})));
 b(60,60,.1,0,-16,0,'#E9E4D6',.45);b(15,7,.1,-3,17,8,'#FFF6E8',13);b(2.4,20,.1,-18,5,9,'#FFFFFF',12);b(9,5,.1,19,10,-2,'#F3FBFF',9);b(1.6,14,.1,18,3,9,'#FFFFFF',9);b(16,1.6,.1,2,9,-19,'#FFFFFF',11);b(5,3.4,.1,6,13,17,'#FFFFFF',6);return s}
