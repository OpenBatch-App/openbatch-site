/* The three product formats as 3D models, built from simple shapes in code: no downloaded models or textures.
   Generic equipment: no maker's marks, only our logo on the buggy, and proportions are for reading the picture, not for measuring from. */
import * as T from './vendor/three.min.js';
const TAU=Math.PI*2;
let seed=17;export const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
export const mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=x=>x*x*(3-2*x);
const v3=(x,y,z)=>new T.Vector3(x,y,z);

/* ---------- materials ---------- */
function speckle(base,spots,n,size){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);
 for(let i=0;i<n;i++){g.fillStyle=spots[Math.floor(rnd()*spots.length)];g.globalAlpha=rr(.15,.6);g.beginPath();g.ellipse(rr(0,256),rr(0,256),rr(.4,size),rr(.4,size*.7),rr(0,3),0,TAU);g.fill()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t}
const m=(color,roughness=.6,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
export const M={plastic:m('#F4F3EC',.42),green:m('#14493C',.5),lid:m('#4C8A7B',.45),lime:m('#BDEB73',.45,0,{emissive:'#BDEB73',emissiveIntensity:.35}),
 steel:m('#B9C4C1',.38,.75),galv:m('#9FACA9',.5,.6),dark:m('#262E2C',.7),rubber:m('#1B2120',.9),wood:m('#C79A62',.75),wood2:m('#9A7142',.8),
 rust:m('#C4683A',.5),white:m('#F1F1EB',.45,.05),cloth:m('#F2F1EA',.85,0,{side:T.DoubleSide}),strap:m('#D6D7CB',.8),glass:m('#14332B',.25),
 mix:m('#fff',1,0,{map:speckle('#A3987F',['#6F6A5B','#D9CDAF','#8C8674','#E6DDC6'],900,4)}),wet:m('#8D9691',.45,0),
 conc:m('#fff',.8,0,{map:speckle('#98A19C',['#7E8883','#BCC3BD','#8A948F'],1400,1.6)}),fresh:m('#fff',.42,0,{map:speckle('#7F8984',['#6C746F','#9DA49F'],900,2.4)}),
 soil:m('#fff',1,0,{map:speckle('#75694F',['#A09376','#5C523D','#B7AE97'],900,4)}),water:m('#3F9CCB',.12,0,{transparent:true,opacity:.86})};
export const setClip=(mat,planes)=>{const c=mat.clone();c.clippingPlanes=planes;c.clipShadows=true;return c};

/* ---------- shapes ---------- */
export const add=(g,...k)=>{if(k.length)g.add(...k);return g},group=(...k)=>add(new T.Group(),...k);
export const mesh=(geo,mat,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,mat);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);return o};
export const box=(w,h,d,mat,x,y,z,r=.02)=>mesh(new T.RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),mat,x,y,z);
export const cyl=(a,b,h,mat,x,y,z,seg=40)=>mesh(new T.CylinderGeometry(a,b,h,seg),mat,x,y,z);
export const tube=(pts,r,mat,n=40)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>v3(...p))),n,r,10),mat);
/* straight bar between two points */
export function bar(a,b,r,mat,square){const p=v3(...a),q=v3(...b),d=q.clone().sub(p),o=mesh(square?new T.RoundedBoxGeometry(r*2,d.length(),r*2,2,r*.2):new T.CylinderGeometry(r,r,d.length(),20),mat);o.position.copy(p).add(q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());return o}
const lathe=(pts,mat,n=72)=>mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),mat);
/* loose stones; at() gives [x,y,z] */
export function grains(n,at,size,o={}){const g=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),m('#fff',.95),n),d=new T.Object3D(),c=['#8C8674','#D9CDAF','#6F6A5B','#B7AE97','#C9C2AE'];g.castShadow=g.receiveShadow=true;
 for(let i=0;i<n;i++){d.position.set(...at());const s=rr(size*.45,size);d.scale.set(s,s*rr(.6,.9),s*rr(.7,1));d.rotation.set(rr(0,6),rr(0,6),rr(0,6));d.updateMatrix();g.setMatrixAt(i,d.matrix);g.setColorAt(i,new T.Color(c[Math.floor(rnd()*c.length)]))}return g}
/* four-sided shells: each ring is [width, depth, height] */
function loft(rings,mat){const p=[],q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),pt=([w,d,y],i)=>[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]][i%4];
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<4;i++)q(pt(rings[r],i),pt(rings[r],i+1),pt(rings[r+1],i+1),pt(rings[r+1],i));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const h=mat.clone();h.side=T.DoubleSide;return mesh(g,h)}

/* ---------- printed labels ---------- */
const hex=(g,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#BDEB73';g.fill(new Path2D('M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z'));g.restore()};
function print(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#123B32';g.fillRect(0,0,w,h);draw(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.55})}
const words=(g,x,y,k,line)=>{g.fillStyle='#fff';g.font=`800 ${70*k}px "Noto Sans",Arial,sans-serif`;g.fillText('OPENBATCH',x,y);g.fillStyle='#BDEB73';g.font=`700 ${52*k}px "Noto Sans",Arial,sans-serif`;g.fillText(line,x,y+72*k)};

/* ---------- pail: 1 high ---------- */
export function pail(){
 const body=lathe([[0,0],[.45,0],[.462,.015],[.522,.79],[.553,.795],[.553,.822],[.526,.83],[.53,.9],[.562,.905],[.565,.985],[.548,1],[.532,.985],[.455,.03],[0,.03]],M.plastic);
 const label=mesh(new T.CylinderGeometry(.5085,.4825,.36,96,1,true,-Math.PI,TAU),print(2048,236,g=>{for(const x of[1024,2048,0]){hex(g,x-315,46,1.42);words(g,x-150,116,.98,'PREMIX · 65 LB')}}),0,.37,0);label.castShadow=false;
 const bed=group(mesh(new T.CylinderGeometry(.516,.5,.05,48),M.mix,0,.86,0),grains(420,()=>{const a=rr(0,TAU),r=.49*Math.sqrt(rnd());return[r*Math.cos(a),.885+rr(0,.03)*(1-r),r*Math.sin(a)]},.034));
 const lid=group(lathe([[0,.025],[.44,.025],[.47,.05],[.572,.05],[.592,.035],[.594,-.07],[.576,-.072],[.572,.02],[0,0]],M.lid));for(let i=0;i<24;i++){const a=i/24*TAU,k=box(.03,.075,.02,M.lid,.594*Math.sin(a),-.02,.594*Math.cos(a),.008);k.rotation.y=a;lid.add(k)}
 const arc=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI;arc.push([.585*Math.cos(a),-.6*Math.sin(a),0])}
 const bail=group(tube(arc,.013,M.steel,60),bar([-.12,-.6,0],[.12,-.6,0],.034,M.dark));bail.position.y=.81;
 const ears=[-1,1].map(s=>{const e=cyl(.045,.045,.05,M.plastic,.572*s,.81,0,20);e.rotation.z=Math.PI/2;return e});
 const g=group(body,label,bed,lid,bail,...ears);return Object.assign(g,{lid,bed,bail,body})}

/* small tilting-drum mixer; drum turns about its axle at y .95 */
export function drumMixer(){
 const legs=group();for(const s of[-1,1]){legs.add(bar([0,.98,.5*s],[-.42,0,.56*s],.032,M.dark),bar([0,.98,.5*s],[.42,0,.56*s],.032,M.dark),bar([-.26,.4,.53*s],[.26,.4,.53*s],.022,M.dark));const w=cyl(.13,.13,.07,M.rubber,-.42,.13,.6*s,28);w.rotation.x=Math.PI/2;legs.add(w)}
 legs.add(bar([-.42,.13,-.58],[-.42,.13,.58],.022,M.dark),box(.34,.3,.2,M.green,0,.78,-.64,.04));
 const spin=group(lathe([[0,-.42],[.3,-.4],[.42,-.24],[.44,0],[.4,.16],[.25,.48],[.275,.5],[.275,.53],[.235,.53],[.23,.48],[.37,.15],[.4,-.2],[.28,-.36],[0,-.38]],M.rust,56),mesh(new T.CylinderGeometry(.462,.462,.07,56),M.galv));
 for(let i=0;i<3;i++){const a=i*TAU/3;spin.add(bar([.445*Math.cos(a),-.02,.445*Math.sin(a)],[.285*Math.cos(a+.25),.44,.285*Math.sin(a+.25)],.018,M.galv))}
 const load=mesh(new T.CylinderGeometry(.33,.3,.1,32),M.mix,0,.12,0);spin.add(load);const drum=group(spin);drum.position.y=.98;
 const axle=bar([0,.98,-.56],[0,.98,.56],.04,M.dark);return Object.assign(group(legs,axle,drum),{drum,spin,load})}

/* a piece of slab with a broken-out patch; patch floor is at the origin's level */
export function repair(){const shape=new T.Shape();shape.moveTo(-1,-.72);shape.lineTo(1,-.72);shape.lineTo(1,.72);shape.lineTo(-1,.72);shape.closePath();
 const edge=[[-.62,-.36],[-.2,-.42],[.24,-.35],[.62,-.4],[.66,.02],[.6,.4],[.16,.36],[-.24,.42],[-.6,.36],[-.67,0]],pts=edge.map(p=>new T.Vector2(...p)),hole=new T.Path(pts);shape.holes.push(hole);
 const ex=(s,d,b)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b,bevelSize:.012,bevelThickness:.012,bevelSegments:2}).rotateX(-Math.PI/2);
 const slab=mesh(ex(shape,.2,true),M.conc),floor=mesh(ex(new T.Shape(pts),.03,false),M.soil),fill=mesh(ex(new T.Shape(pts),.17,false),M.fresh),st=grains(70,()=>[rr(-.52,.52),.035,rr(-.3,.3)],.045);
 return Object.assign(group(slab,floor,fill,st),{fill})}

/* ---------- supersack on a pallet: base at y 0, 1.5 high ---------- */
const swell=(u,h)=>{/* u: -1..1 on each side, h: 0..1 up the sack */const e=Math.sin(Math.PI*clamp(h*.92+.06));return .7+.085*e-.05*h**6};
export function sackSkin(full,scale=1){const n=26,g=new T.BoxGeometry(2,1,2,n,n,n),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i)+.5,z=p.getZ(i);const l=Math.pow(x**4+z**4,.25)||1,r=Math.max(Math.abs(x),Math.abs(z)),a=Math.atan2(z,x);x=x/l*r;z=z/l*r;/* rounded-square section */
  const w=swell(0,y)*mix(.8,1,full),fold=r>.98?.012*Math.sin(a*7+y*3)*Math.sin(Math.PI*y)+(1-full)*.05*Math.sin(a*9+y*9)*Math.sin(Math.PI*y):0,crown=y>.98?.07*(1-r*r)*full+.012*Math.sin(a*8)*r:0;
  p.setXYZ(i,x*(w+fold)*scale,(y*1.4*mix(.42,1,full)+crown)*mix(1,scale,.6),z*(w+fold)*scale)}
 g.computeVertexNormals();return g}
export function sack(clip,clipIn){
 const skin=mesh(sackSkin(1),clip?setClip(M.cloth,clip):M.cloth),inner=clip&&mesh(sackSkin(1,.975),clipIn?setClip(M.mix,clipIn):M.mix);
 if(inner)inner.material.map.repeat.set(2,2);
 const straps=group();for(const[x,z]of[[-1,1],[1,1],[1,-1],[-1,-1]]){const a=.5*x,b=.5*z;straps.add(tube([[a-.13*x,1.3,b+.135*z],[a-.12*x,1.62,b+.05*z],[a,1.8,b],[a+.05*x,1.62,b-.12*z],[a+.135*x,1.3,b-.13*z]],.034,M.strap,30))}
 /* label follows the front of the sack */
 const lg=new T.PlaneGeometry(1.02,.546,20,8),p=lg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)-.19,y=p.getY(i)+.72,w=swell(0,y/1.4);p.setXYZ(i,x,y,w*Math.pow(1-Math.pow(Math.abs(x)/w,4),.25)+.022)}lg.computeVertexNormals();
 const label=mesh(lg,print(1024,548,g=>{hex(g,48,152,2.4);words(g,316,230,1.42,'PREMIX');g.fillText('3,000 LB',316,420)}));if(clip)label.material.clippingPlanes=clip;
 const g=group(skin,straps,label);if(inner)g.add(inner);return Object.assign(g,{skin,label,straps,inner})}
export function pallet(){const g=group();for(let i=0;i<7;i++)g.add(box(1.7,.04,.19,M.wood,0,.2,-.72+i*.24,.008));for(const x of[-.75,0,.75])for(const z of[-.66,0,.66])g.add(box(.16,.12,.18,M.wood2,x,.12,z,.01));for(const z of[-.66,0,.66])g.add(box(1.7,.04,.18,M.wood,0,.03,z,.008));return g}

/* ---------- mobile plant: hopper on a legged frame, screw conveyor to the right ---------- */
export const OUT=[2.02,1.0,.72];
export function plant(){const g=group();
 for(const x of[-1.25,1.0])for(const z of[-.5,.5])g.add(box(.12,.82,.12,M.white,x,.41,z,.012),box(.26,.05,.26,M.wood,x,.025,z,.006));
 for(const x of[-1.25,1.0])g.add(bar([x,.2,-.5],[x,.7,.5],.022,M.galv));for(const z of[-.5,.5])g.add(box(2.6,.1,.1,M.galv,-.12,.8,z,.01));g.add(box(2.5,.05,1,M.galv,-.12,.84,0,.01));
 const h=loft([[1.1,.6,.98],[2.9,1.34,1.6],[3.05,1.4,1.86]],M.white);h.position.x=-.12;const inn=loft([[1.06,.56,1.0],[2.84,1.28,1.6],[2.97,1.32,1.86]],M.galv);inn.position.x=-.12;g.add(h,inn);
 for(const z of[-.7,.7])g.add(box(3.09,.06,.05,M.white,-.12,1.87,z,.01));for(const x of[-1.64,1.4])g.add(box(.05,.06,1.44,M.white,x,1.87,0,.01));
 for(const x of[-.95,-.12,.7])g.add(bar([x*.62-.05,1.1,.37],[x,1.6,.685],.018,M.galv,1));
 const bed=group(box(2.6,.06,1.14,M.mix,-.12,1.66,0,.02),grains(300,()=>[rr(-1.36,1.12),1.7+rr(0,.03),rr(-.52,.52)],.045));g.add(bed);
 g.add(box(.62,.62,.18,M.white,-.62,1.14,.56,.03),box(.44,.3,.02,M.glass,-.62,1.22,.656,.01),box(.5,.02,.02,M.lime,-.62,.96,.655,.005));
 const a=cyl(.22,.22,1.1,M.galv,.2,.98,.3,32);a.rotation.z=Math.PI/2;g.add(a,box(.5,.42,.5,M.dark,.75,1.06,-.1,.03));
 g.add(bar([.42,.42,.72],[1.92,1.24,.72],.13,M.galv,1),bar([.42,.56,.72],[1.92,1.38,.72],.02,M.dark),bar([1.0,.8,.5],[1.24,.84,.72],.03,M.dark),cyl(.13,.13,.2,M.dark,.3,.38,.72,24));
 g.add(cyl(.17,.2,.24,M.white,OUT[0],1.32,OUT[2],36),cyl(.14,.12,.26,M.rubber,OUT[0],1.09,OUT[2],30));
 for(const z of[-.2,.2])g.add(bar([-1.86,.05,z],[-1.72,2.05,z],.022,M.galv));for(let i=0;i<7;i++)g.add(bar([-1.84+i*.02,.25+i*.26,-.2],[-1.84+i*.02,.25+i*.26,.2],.016,M.galv));
 return Object.assign(g,{bed})}

/* our logo as a thin plate, w wide, facing +z */
export function mark(w){const G=[[50,4,94,29,77,39,50,24,23,39,6,29],[6,37,23,47,23,69,43,81,43,100,6,79],[94,37,94,79,57,100,57,81,77,69,77,47]].map(p=>{const s=new T.Shape();for(let i=0;i<p.length;i+=2)s[i?'lineTo':'moveTo']((p[i]-50)/100*w,(52-p[i+1])/100*w);s.closePath();return s});
 return mesh(new T.ExtrudeGeometry(G,{depth:.004,bevelEnabled:false}),M.green)}

/* tracked buggy, facing right; tub tips about its front edge */
export function buggy(){const s=new T.Shape(),r=.15,l=.42;s.absarc(l,r,r,-Math.PI/2,Math.PI/2);s.absarc(-l,r,r,Math.PI/2,Math.PI*1.5);const g=group();
 for(const z of[-.36,.2]){g.add(mesh(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),M.rubber,0,0.012,z));for(const x of[-.42,-.21,0,.21,.42]){const w=cyl(.085,.085,.03,M.galv,x,.16,z<0?z-.022:z+.182,24);w.rotation.x=Math.PI/2;g.add(w)}}
 g.add(box(1.0,.08,.46,M.dark,0,.33,0,.01),box(.42,.36,.56,M.rust,-.36,.54,0,.05),box(.02,.2,.4,M.dark,-.575,.54,0,.004));for(let i=0;i<4;i++)g.add(box(.26,.018,.01,M.dark,-.36,.46+i*.05,.283,.002));
 for(const z of[-.2,.2])g.add(tube([[-.52,.7,z],[-.62,.92,z],[-.76,.95,z]],.018,M.dark,16));g.add(bar([-.76,.95,-.2],[-.76,.95,.2],.022,M.dark));
 const tub=group(),t=loft([[.5,.42,0],[.84,.74,.44]],M.white),i=loft([[.46,.38,.03],[.8,.7,.44]],M.white);t.position.x=i.position.x=-.26;tub.add(t,i,box(.46,.03,.38,M.white,-.26,.02,0,.005));for(const z of[-.37,.37])tub.add(box(.88,.035,.035,M.white,-.26,.44,z,.01));for(const x of[-.68,.16])tub.add(box(.035,.035,.76,M.white,x,.44,0,.01));
 const sign=mark(.3);sign.position.set(-.26,.235,.302);sign.rotation.x=.35;tub.add(sign);/* our logo, flat against the tub's sloping side */
 const load=group(mesh(new T.SphereGeometry(1,32,16),M.fresh));load.position.x=-.26;tub.add(load);tub.position.set(.44,.38,0);g.add(tub);return Object.assign(g,{tub,load})}

/* formwork on a stone base; concrete is laid in three widths */
export function forms(w=2.1,d=1.5){const g=group(box(w,.05,d,M.soil,0,.025,0,.005),grains(240,()=>[rr(-w/2+.05,w/2-.05),.055,rr(-d/2+.05,d/2-.05)],.045));
 for(const z of[-d/2,d/2])g.add(box(w+.1,.2,.05,M.wood,0,.1,z,.006));for(const x of[-w/2,w/2])g.add(box(.05,.2,d,M.wood,x,.1,0,.006));for(const x of[-.8,-.1,.6])g.add(box(.05,.22,.03,M.wood2,x,.09,d/2+.045,.006));/* the stakes stop level with the top of the forms, at .2 */
 const wet=mesh(new T.BoxGeometry(1,.12,d-.06),M.fresh),fin=mesh(new T.BoxGeometry(1,.004,d-.07),M.conc);g.add(wet,fin);
 const lay=(o,a,b,y)=>{o.visible=b-a>.01;o.scale.x=Math.max(.01,b-a);o.position.set((a+b)/2,y,0)};
 return Object.assign(g,{lay(f,q){const x0=-w/2+.03,k=w-.06;lay(wet,x0,x0+k*f,.12);lay(fin,x0,x0+k*q,.183)}})}

/* ---------- things that pour ---------- */
export function fall(n,size,mat){const g=new T.InstancedMesh(new T.IcosahedronGeometry(1,mat?1:0),mat||m('#fff',.95),n),d=new T.Object3D(),q=Array.from({length:n},()=>[rr(-1,1),rr(-1,1),rr(.5,1)]),c=['#8C8674','#D9CDAF','#B7AE97'];g.castShadow=true;g.frustumCulled=false;if(!mat)for(let i=0;i<n;i++)g.setColorAt(i,new T.Color(c[i%3]));
 /* p: 0..1 through the pour; pieces leave one after another and speed up as they drop */
 g.pour=(a,b,p,spread=.05)=>{g.visible=p>0&&p<1;if(!g.visible)return;for(let i=0;i<n;i++){const t=(p-i/n*.72)/.28,on=t>0&&t<1,s=on?size*q[i][2]:0;d.position.set(mix(a[0],b[0],Math.sqrt(clamp(t)))+q[i][0]*spread,mix(a[1],b[1],clamp(t)**1.6),mix(a[2],b[2],t)+q[i][1]*spread);d.scale.set(s,s*(mat?1.7:1),s);d.updateMatrix();g.setMatrixAt(i,d.matrix)}g.instanceMatrix.needsUpdate=true};g.visible=false;return g}
/* pail loop: two arrows round the base, drawn on */
export function loop(R=.98){const g=group(),arcs=[0,1].map(k=>{const pts=[];for(let i=0;i<=40;i++){const a=k*Math.PI+.28+i/40*2.35;pts.push([R*Math.cos(a),0,-R*Math.sin(a)])}const t=tube(pts,.034,M.lime,80),a=k*Math.PI+.28+2.35,h=mesh(new T.CylinderGeometry(0,.11,.24,24),M.lime,R*Math.cos(a+.08),0,-R*Math.sin(a+.08));h.quaternion.setFromUnitVectors(v3(0,1,0),v3(-Math.sin(a+.1),0,-Math.cos(a+.1)));g.add(t,h);return[t,h]});g.position.y=.06;
 g.show=p=>{g.visible=p>0;for(const[t,h]of arcs){t.geometry.setDrawRange(0,Math.floor(80*clamp(p))*60);h.scale.setScalar(clamp(p*6-5)||.001)}};return g}
