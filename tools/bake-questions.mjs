/* Records the motion for questions-scene/ ("Four questions we ask on every project") with Rapier, a physics engine
   (Apache-2.0, https://github.com/dimforge/rapier). Only the recording is published, so visitors never download the engine.
   Run:  npm install --no-save @dimforge/rapier3d-compat@0.21.0 && node tools/bake-questions.mjs
   Writes questions-scene/motion.json (what is in the recording) and motion.bin.gz (30 poses a second).
   The weights, sizes and counts are chosen to read well in a small picture. They are not test data. */
import R from '@dimforge/rapier3d-compat';
import {gzipSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';
await R.init();
const FPS=30,POS=2000,ROT=4000,AWAY=-15,out=new URL('../questions-scene/',import.meta.url);
let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const quat=(x,y,z)=>{const[a,b,c]=[x/2,y/2,z/2],[s1,s2,s3]=[a,b,c].map(Math.sin),[c1,c2,c3]=[a,b,c].map(Math.cos);return{x:s1*c2*c3+c1*s2*s3,y:c1*s2*c3-s1*c2*s3,z:c1*c2*s3+s1*s2*c3,w:c1*c2*c3-s1*s2*s3}};

function world(){const w=new R.World({x:0,y:-9.81,z:0});w.timestep=1/120;
 const fixed=(hx,hy,hz,x,y,z,f=.8)=>w.createCollider(R.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(f));
 fixed(20,.5,20,0,-.8,0);          /* ground, .3 below the top of the plinth */
 fixed(1.45,.15,.95,0,-.15,0);     /* plinth, top at y 0 */
 return{w,fixed}}
const body=(w,desc,col)=>{const b=w.createRigidBody(desc);w.createCollider(col,b);return b};

/* run the world and note every body's pose; a waiting body is noted far below and drawn as absent */
function record(w,seconds,bodies,each){const F=Math.round(seconds*FPS)+1,N=bodies.length,data=new Int16Array(F*N*7),last=new Int16Array(N*7);
 for(let f=0;f<F;f++){
  bodies.forEach((o,i)=>{const t=o.b.translation(),q=o.b.rotation(),on=o.b.isEnabled(),v=on?[t.x*POS,t.y*POS,t.z*POS,q.x*ROT,q.y*ROT,q.z*ROT,q.w*ROT].map(Math.round):[0,AWAY*POS,0,0,0,0,ROT];
   /* leave a body that is only trembling where it was, so finished pictures are still and the file is small */
   const still=f&&v.every((x,k)=>Math.abs(x-last[i*7+k])<=(k<3?3:12));
   for(let k=0;k<7;k++){if(!still)last[i*7+k]=v[k];data[(f*N+i)*7+k]=last[i*7+k]}});
  for(let s=0;s<4;s++){each?.(f/FPS+s/120);w.step()}}
 return{F,N,data}}

/* 1. Constructability: fresh concrete goes into a form and a screed takes off the extra */
function place(){const{w,fixed}=world(),X=.92,Z=.5,H=.17;
 for(const s of[-1,1]){fixed(X+.05,H/2,.025,0,H/2,s*(Z+.025),.5);fixed(.025,H/2,Z,s*(X+.025),H/2,0,.5)}
 fixed(.02,.3,.95,1.44,.3,0);fixed(.3,.3,.02,1.2,.3,.93);fixed(.3,.3,.02,1.2,.3,-.93); /* unseen edge that keeps the extra on the stand */
 const balls=[];for(let i=0;i<275;i++){const r=rr(.043,.056);balls.push({r,b:body(w,R.RigidBodyDesc.dynamic().setTranslation(0,-9,0).setEnabled(false).setLinearDamping(.5).setAngularDamping(1.5),R.ColliderDesc.ball(r).setFriction(.75).setRestitution(0).setDensity(2300))})}
 const board=body(w,R.RigidBodyDesc.kinematicPositionBased().setTranslation(-1.3,H+.09,0),R.ColliderDesc.cuboid(.035,.085,Z+.12).setFriction(.3));
 let next=0;const POUR=2.7,GO=3.5,TIME=2.6,ease=x=>x*x*(3-2*x);
 const rec=record(w,6.9,balls,t=>{
  while(next<balls.length&&t>.35+next/balls.length*POUR){const p=next/balls.length,x=-.72+1.4*(.5-.5*Math.cos(p*Math.PI*3)),b=balls[next++].b;b.setEnabled(true);b.setTranslation({x:x+rr(-.09,.09),y:1.25+rr(-.05,.05),z:rr(-.2,.2)},true);b.setLinvel({x:rr(-.2,.2),y:-2.2,z:rr(-.7,.7)},true)}
  /* what the screed pushes over the end should stop close by */
  for(const o of balls)if(o.b.isEnabled()&&o.b.translation().x>X+.05)o.b.setLinearDamping(5);
  const p=ease(Math.max(0,Math.min(1,(t-GO)/TIME)));board.setNextKinematicTranslation({x:-1.0+2.12*p,y:H+.09+.7*(1-ease(Math.max(0,Math.min(1,(t-2.9)/.5)))),z:.025*Math.sin(p*38)})});
 return{...rec,size:balls.map(o=>o.r),screed:{from:GO,time:TIME,down:2.9},form:{X,Z,H}}}

/* 2. Performance: weights go onto a slab. Once it holds, once it does not */
const SLAB={L:1.12,Z:.42,H:.17,Y:.62};
function chunks(){const xs=[-SLAB.L,-.74,-.44,-.2,-.03,.16,.41,.72,SLAB.L],N=xs.length,cuts=xs.map((x,i)=>i&&i<N-1?[x+rr(-.06,.06),x+rr(-.06,.06),x+rr(-.05,.05)]:[x,x,x]),split=xs.map(()=>rr(-.13,.13)),list=[];
 /* each cut is [x at the top, x at the bottom, x shift from front to back]; both sides of a cut share it, so the pieces fit */
 const pt=(i,top,zi)=>{const z=[-SLAB.Z,split[i],SLAB.Z][zi],k=i&&i<N-1?(cuts[i][2]-xs[i])*z/SLAB.Z:0;return[cuts[i][top?0:1]+k,(top?1:-1)*SLAB.H/2,z]};
 for(let i=0;i<N-1;i++)for(const z of[0,1])list.push([[i,0,z],[i+1,0,z],[i+1,0,z+1],[i,0,z+1],[i,1,z],[i+1,1,z],[i+1,1,z+1],[i,1,z+1]].map(a=>pt(...a)));
 return list}
const PIECES=chunks().map(p=>{const c=[0,1,2].map(k=>p.reduce((s,v)=>s+v[k],0)/8);return{c,p:p.map(v=>v.map((x,k)=>+(x-c[k]).toFixed(4)))}});
const WEIGHTS=[[-.5,.2,1.0],[.5,.2,1.9],[0,.27,2.8]];
function load(miss){const{w,fixed}=world();for(const s of[-1,1])fixed(.12,(SLAB.Y-SLAB.H/2)/2,.46,s*.95,(SLAB.Y-SLAB.H/2)/2,0,.9);
 const slab=miss?body(w,R.RigidBodyDesc.fixed().setTranslation(0,SLAB.Y,0),R.ColliderDesc.cuboid(SLAB.L,SLAB.H/2,SLAB.Z).setFriction(.9)):null;
 if(!miss)fixed(SLAB.L,SLAB.H/2,SLAB.Z,0,SLAB.Y,0,.9);
 const ws=WEIGHTS.map(([x,r])=>({b:body(w,R.RigidBodyDesc.dynamic().setTranslation(x,SLAB.Y+SLAB.H/2+.95,0).setEnabled(false).setAngularDamping(.6),R.ColliderDesc.cylinder(r*.62,r).setFriction(.8).setRestitution(.02).setDensity(7800))}));
 const ps=miss?PIECES.map(({c,p})=>({b:body(w,R.RigidBodyDesc.dynamic().setTranslation(c[0],c[1]+SLAB.Y,c[2]).setEnabled(false),R.ColliderDesc.convexHull(new Float32Array(p.flat().map(x=>x*.985))).setFriction(.75).setRestitution(.02).setDensity(2300))})):[];
 let broke=0;const all=[...ps,...ws];
 const rec=record(w,miss?6.2:4.4,all,t=>{WEIGHTS.forEach((d,i)=>{if(t>=d[2]&&!ws[i].b.isEnabled())ws[i].b.setEnabled(true)});
  if(miss&&!broke&&t>WEIGHTS[2][2]+.3&&ws[2].b.linvel().y>-.6){broke=t;w.removeRigidBody(slab);ps.forEach(o=>o.b.setEnabled(true))}});
 return{...rec,broke}}

/* 3. Economics: the six parts of installed cost land on one platform */
function cost(){const{w,fixed}=world();fixed(1.12,.05,.5,0,.13,0,.9);const HX=.49,HY=.15,HZ=.27;
 const at=[[-.52,0],[.52,0],[-.5,1],[.54,1],[-.54,2],[.5,2]];
 const bs=at.map(([x,l])=>({b:body(w,R.RigidBodyDesc.dynamic().setTranslation(x,.18+HY+l*HY*2+1.5,rr(-.03,.05)).setRotation(quat(rr(-.05,.05),rr(-.1,.1),rr(-.13,.13))).setEnabled(false).setAngularDamping(.4),R.ColliderDesc.roundCuboid(HX-.02,HY-.02,HZ-.02,.02).setFriction(.8).setRestitution(.12).setDensity(900))}));
 return{...record(w,6,bs,t=>bs.forEach((o,i)=>{if(t>.4+i*.62&&!o.b.isEnabled())o.b.setEnabled(true)})),box:[HX,HY,HZ]}}

/* 4. Carbon: three boundaries, each filled in turn. The balls stand for "something is counted here", not for amounts */
const BOUNDS=[[.36,.27,.46],[.74,.52,.3],[1.12,.78,.16]];
function count(){const{w,fixed}=world();for(const[x,z,h]of BOUNDS)for(const s of[-1,1]){fixed(x,h/2+.4,.012,0,h/2+.4,s*z,.2);fixed(.012,h/2+.4,z,s*x,h/2+.4,0,.2)}
 const N=[58,92,64],balls=[];N.forEach((n,k)=>{for(let i=0;i<n;i++)balls.push({k,i,n,b:body(w,R.RigidBodyDesc.dynamic().setTranslation(0,-9,0).setEnabled(false).setLinearDamping(.25).setAngularDamping(1),R.ColliderDesc.ball(.064).setFriction(.3).setRestitution(.12).setDensity(1200))})});
 const R0=.064,rec=record(w,8,balls,t=>{for(const o of balls){if(o.b.isEnabled()||t<.4+o.k*2.2+o.i/o.n*1.35)continue;
  const[X,Z]=BOUNDS[o.k],inn=BOUNDS[o.k-1];let x,z;do{x=rr(-X+R0*1.2,X-R0*1.2);z=rr(-Z+R0*1.2,Z-R0*1.2)}while(inn&&Math.abs(x)<inn[0]+R0*1.2&&Math.abs(z)<inn[1]+R0*1.2);
  o.b.setEnabled(true);o.b.setTranslation({x,y:rr(1.1,1.5),z},true);o.b.setLinvel({x:0,y:-1.2,z:0},true)}});
 return{...rec,kind:N}}

const made={place:place(),load:load(false),miss:load(true),cost:cost(),count:count()},meta={fps:FPS,pos:POS,rot:ROT,slab:SLAB,pieces:PIECES,weights:WEIGHTS,bounds:BOUNDS,tracks:{}},parts=[];let at=0;
for(const k in made){const{data,F,N,...rest}=made[k],d=new Int16Array(data.length);
 /* one channel at a time, as differences between poses: much smaller once compressed */
 let j=0;for(let i=0;i<N;i++)for(let c=0;c<7;c++){let was=0;for(let f=0;f<F;f++){const v=data[(f*N+i)*7+c];d[j++]=v-was;was=v}}
 meta.tracks[k]={F,N,at,...rest};at+=d.length;parts.push(Buffer.from(d.buffer))
 let low=0,wide=0;for(let i=0;i<N;i++){const y=data[((F-1)*N+i)*7+1]/POS,x=data[((F-1)*N+i)*7]/POS;if(y<0)low++;if(Math.abs(x)>1.45)wide++}
 let end=0;for(let f=1;f<F;f++)for(let i=0;i<N*7;i++)if(data[f*N*7+i]!==data[(f-1)*N*7+i])end=f;
 console.log(k,'poses',F,'bodies',N,'below plinth top',low,'off plinth',wide,'last movement',(end/FPS).toFixed(2)+'s',rest.broke?'breaks '+rest.broke.toFixed(2):'')}
const bin=gzipSync(Buffer.concat(parts),{level:9});writeFileSync(new URL('motion.bin.gz',out),bin);writeFileSync(new URL('motion.json',out),JSON.stringify(meta));console.log('motion.bin.gz',bin.length)
