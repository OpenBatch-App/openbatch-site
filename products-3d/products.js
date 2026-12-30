/* Technology, "Products come after the proof": three short 3D scenes, loaded by scene.js when the cards come near.
   Models: models.js. 3D: three.js (MIT, vendor/). Timing: Anime.js, through the player in explain-scene/scene.js, which plays them
   once, one after another. One WebGL renderer draws all three and copies the picture onto each card's canvas.
   The pail and the supersack are concepts: keep "would" in their captions. No water, moisture, yield or carbon figures. */
import * as T from './vendor/three.min.js';
import * as K from './models.js';
const{mix,clamp,smooth,group}=K,TAU=Math.PI*2,v=a=>new T.Vector3(...a);

export function start(cards,player,BTN){
const gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.02;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.localClippingEnabled=true;gl.setClearColor(0,0);
const pm=new T.PMREMGenerator(gl),env=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose();

function stage(reach){const scene=new T.Scene();scene.environment=env;scene.environmentIntensity=.5;
 const sun=new T.DirectionalLight('#FFF3E0',2.05);sun.position.set(-4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=6;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.5,far:24});
 const floor=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.42,color:'#03110D'}));floor.receiveShadow=true;scene.add(sun,sun.target,floor);
 return{scene,sun,cam:new T.PerspectiveCamera(26,1.5,.1,80)}}
/* shot: [target x,y,z, distance, turn, height angle] */
function aim(st,a,b,p,turn){const s=a.map((x,i)=>mix(x,b[i],p)),y=s[4]+turn,h=s[5],t=v(s);st.cam.position.set(t.x+s[3]*Math.sin(y)*Math.cos(h),t.y+s[3]*Math.sin(h),t.z+s[3]*Math.cos(y)*Math.cos(h));st.cam.lookAt(t);st.sun.target.position.set(t.x,0,t.z);st.sun.position.set(t.x-4,7,t.z+5)}
const grow=(o,p)=>{o.visible=p>.01;o.scale.setScalar(Math.max(.01,p+.12*Math.sin(Math.PI*clamp(p))))};

/* ---------- 65 lb pail ---------- */
function pailScene(){const st=stage(3.4),p=K.pail(),mx=K.drumMixer(),rp=K.repair(),dry=K.fall(150,.032),wet=K.fall(70,.026,K.M.water),out=K.fall(170,.05,K.M.fresh),ring=K.loop();
 mx.position.set(.1,0,-.35);rp.position.set(1.62,0,-.3);st.scene.add(p,mx,rp,dry,wet,out,ring);
 const HOME=[-1.45,0,.35],near=[HOME[0],.5,HOME[2],4.5,-.12,.3],far=[.36,1.02,0,9.3,.06,.3];
 return{st,start:{set:0,lid:0,wide:0,eq:0,up:0,tip:0,mt:0,wt:0,spin:0,sw:0,out:0,fill:0,ref:1,loop:0},end:{set:1,lid:0,wide:0,eq:0,up:0,tip:0,mt:1,wt:1,spin:0,sw:0,out:1,fill:1,ref:1,loop:1},
  caps:[[0,'The dry mix would arrive already proportioned'],[3000,'On site, the crew would add water and mix'],[8600,'Sized for repairs and small pours'],[11600,'The empty pail would go back to be refilled']],
  draw(s,turn){aim(st,near,far,smooth(s.wide),turn);const l=smooth(s.lid);
   p.position.set(mix(HOME[0],-.78,smooth(s.up)),mix(0,1.42,smooth(s.up))+.05*(1-s.set),mix(HOME[2],-.35,smooth(s.up)));
   /* tip about the middle of the pail */
   const a=-2.05*s.tip;p.rotation.set(0,0,a);p.position.x+=.5*Math.sin(a);p.position.y+=.5-.5*Math.cos(a);
   p.lid.position.set(1.0*l,1+.24*Math.sin(Math.PI*Math.min(1,l*.7)),-.25*l);p.lid.rotation.z=-.5*Math.sin(Math.PI*l*.5);p.lid.visible=s.up<=0&&s.wide<.6;p.lid.scale.setScalar(clamp(1-s.wide*1.8,.01));
   p.bail.rotation.x=mix(-1.1,-.5,clamp(s.up*3));p.bed.visible=s.ref>.5&&s.mt<.55;
   grow(mx,s.eq);grow(rp,clamp(s.eq*1.3-.3));mx.drum.rotation.z=mix(.62,-2.05,smooth(s.sw));mx.spin.rotation.y=s.spin*TAU*4;mx.load.visible=s.mt>.4&&s.out<.8;mx.load.material=s.wt>.5?K.M.fresh:K.M.mix;
   const r=mx.drum.rotation.z,mo=[.1-.5*Math.sin(r),.98+.5*Math.cos(r),-.35],lip=[p.position.x-Math.sin(a)*.98+.06,p.position.y+Math.cos(a)*.98-.3*Math.abs(Math.sin(a)),-.35];
   dry.pour(lip,[mo[0]+.05,mo[1]-.25,mo[2]],s.mt,.07);wet.pour([mo[0]+.02,2.35,mo[2]],[mo[0]+.02,mo[1]-.2,mo[2]],s.wt,.022);out.pour(mo,[1.32,.1,-.3],s.out,.07);
   rp.fill.visible=s.fill>0;rp.fill.position.y=.022;rp.fill.scale.y=Math.max(.02,s.fill);
   ring.position.set(HOME[0],.06,HOME[2]);ring.show(s.loop);ring.rotation.y=.4+.5*s.loop},
  tags:[{at:s=>[.05,2.35,-.35],t:'Water',cls:'w',on:s=>s.wt>0&&s.wt<1?1:0}],
  plan(tl){const A=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);
   A({set:1},500,150,'outBounce');A({lid:1},1500,900);A({wide:1},1400,2500);A({eq:1},700,2800);A({up:1},1100,3700);A({tip:1},900,4600);A({mt:1},1400,5150,'linear');A({spin:1},3800,5200,'linear');A({tip:0},700,6400);A({up:0},900,6900);
   A({wt:1},1500,6900,'linear');A({ref:0},10,6500);A({sw:1},900,8500);A({out:1},1900,9000,'linear');A({fill:1},1700,9350);A({eq:0},600,11600);A({wide:0},1300,11600);A({lid:0},1000,11900);A({ref:1},10,12000);A({loop:1},1500,12700)}}}

/* ---------- 3,000 lb supersack ---------- */
function sackScene(){const st=stage(5),cutA=new T.Plane(v([-1,0,0]),0),bag=K.sack([cutA]),pal=K.pallet(),pl=K.plant(),dry=K.fall(200,.05),wet=K.fall(70,.045,K.M.water),hook=group();
 pl.scale.setScalar(1.25);const unit=group(pl);unit.position.set(3.7,0,-.2);
 const S=.98,Y=.22;bag.scale.setScalar(S);hook.add(K.box(.5,.08,.08,K.M.dark,0,2.42,0,.02),K.bar([0,2.42,0],[0,9,0],.028,K.M.dark),...[-.5,.5].flatMap(x=>[-.5,.5].map(z=>K.bar([x,1.78,z],[x<0?-.2:.2,2.42,0],.016,K.M.dark))));
 const probes=[1.14,.74,.34].map(y=>{const g=group(K.bar([-.12,0,0],[1.0,0,0],.018,K.M.steel),K.mesh(new T.SphereGeometry(.062,24,16),K.M.lime,-.12,0,0));g.position.y=y*S+Y;return g});
 st.scene.add(bag,pal,unit,hook,dry,wet,...probes);let was=1;
 const near=[.42,.95,0,6.5,.16,.2],far=[2.25,2.25,0,16.4,.06,.2];
 return{st,start:{set:0,cut:0,p0:0,p1:0,p2:0,wide:0,eq:0,hk:0,lift:0,over:0,full:1,wt:0,gone:0},end:{set:1,cut:1,p0:1,p1:1,p2:1,wide:0,eq:0,hk:0,lift:0,over:0,full:1,wt:1,gone:0},
  caps:[[0,'One sack would hold the dry mix for on-site mixing'],[2300,'In qualification, moisture is checked top, middle and bottom'],[6900,'On site, it would be lifted, emptied and mixed with water'],[13200,'Top, middle and bottom readings are part of qualification']],
  draw(s,turn){aim(st,near,far,smooth(s.wide),turn);const x=3.55*smooth(s.over),y=Y+2.75*smooth(s.lift)+.1*(1-s.set);
   bag.position.set(x,y,0);hook.position.set(x,y-Y+.2+3*(1-smooth(s.hk)),0);hook.visible=s.hk>0;bag.visible=s.gone<.5;
   if(Math.abs(s.full-was)>.012||(s.full===1&&was!==1)||(s.full===0&&was!==0)){was=s.full;bag.skin.geometry.dispose();bag.skin.geometry=K.sackSkin(was);bag.skin.position.y=(1-mix(.42,1,was))*1.4;bag.label.position.y=.42*(1-was)}
   /* the wrapper is cut away from the right to show what it holds */
   bag.inner.visible=s.cut>0;cutA.constant=mix(1.2,.36,smooth(s.cut))+x;
   probes.forEach((g,i)=>{const p=s['p'+i];g.visible=p>0;g.position.set(.62+1.1*(1-smooth(p)),g.position.y,.7)});
   grow(unit,s.eq);dry.pour([x,y+.62*S,0],[x,2.2,0],s.full<1&&s.full>0?1-s.full:0,.09);wet.pour([4.5,4.2,-.2],[4.5,2.2,-.2],s.wt,.04)},
  tags:[...['Top','Middle','Bottom'].map((t,i)=>({t,cls:'m',at:()=>[1.6,[1.14,.74,.34][i]*S+Y,.7],on:s=>s['p'+i]>=.95?1:0})),{at:()=>[4.5,4.2,-.2],t:'Water',cls:'w',on:s=>s.wt>0&&s.wt<1?1:0}],
  plan(tl){const A=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);
   A({set:1},500,150,'outBounce');A({cut:1},1300,1300);[0,1,2].forEach(i=>A({['p'+i]:1},700,2800+i*900));
   [0,1,2].forEach(i=>A({['p'+i]:0},400,6300));A({cut:0},700,6400);A({wide:1},1500,6700);A({eq:1},800,7000);A({hk:1},700,7200);A({lift:1},1300,7900);A({over:1},1400,8800);A({full:0},1600,10100,'linear');A({wt:1},1400,11500,'linear');
   A({gone:1},10,12600);A({hk:0},10,12600);A({eq:0},600,12900);A({wide:0},1300,12900);A({full:1,lift:0,over:0,set:0},10,12700);A({gone:0},10,13000);A({set:1},500,13050,'outBounce');A({cut:1},900,13900);[0,1,2].forEach(i=>A({['p'+i]:1},500,14600+i*150))}}}

/* ---------- mobile production, Phase I ---------- */
function mobileScene(){const st=stage(5.2),pl=K.plant(),bg=K.buggy(),fm=K.forms(),wet=K.fall(70,.035,K.M.water),fill=K.fall(80,.06,K.M.fresh),dump=K.fall(80,.07,K.M.fresh);
 pl.position.set(-1.75,0,-.55);fm.position.set(2.75,0,.17);st.scene.add(pl,bg,fm,wet,fill,dump);const X0=.45,shot=[.42,1.0,0,12.3,-.14,.33],shot2=[.42,1.0,0,12.3,.07,.33];
 return{st,rec:3,start:{pan:0,wt:0,bx:0,load:0,dis:0,tip:0,pour:0,fill:0,fin:0,r0:0,r1:0,r2:0},end:{pan:1,wt:1,bx:0,load:0,dis:1,tip:0,pour:1,fill:1,fin:1,r0:1,r1:1,r2:1},
  caps:[[0,'The plant works beside the pour'],[1500,'Water goes in on site, and the concrete is mixed there'],[3700,'A buggy carries each batch a short way to the slab'],[9800,'Each batch gets its own line in the record']],
  draw(s,turn){aim(st,shot,shot2,s.pan,turn);const x=mix(X0,1.35,s.bx),jig=s.bx>0&&s.bx<1?.006*Math.sin(s.bx*70):0;
   bg.position.set(x,jig,.17);bg.tub.rotation.z=-1.05*s.tip;const l=s.load;bg.load.visible=l>.02;bg.load.scale.set(.27+.12*l,.04+.1*l,.22+.12*l);bg.load.position.y=mix(.08,.4,l);
   wet.pour([-1.2,2.75,-.55],[-1.2,1.75,-.55],s.wt,.03);fill.pour([.27,.98,.17],[.27,.62,.17],s.dis,.05);dump.pour([x+.5,.45,.17],[x+.82,.16,.17],s.pour,.09);fm.lay(s.fill,s.fin)},
  tags:[{at:()=>[-1.2,2.75,-.55],t:'Water',cls:'w',on:s=>s.wt>0&&s.wt<1?1:0}],
  plan(tl){const A=(o,d,at,ease='inOutQuad')=>tl.add(this.s,{...o,duration:d,ease},at);
   A({pan:1},13500,0,'inOutSine');A({wt:1},1700,1500,'linear');
   [0,1,2].forEach(i=>{const t=3000+i*3200;if(i)A({dis:0,pour:0},10,t-60);A({dis:1},1100,t,'linear');A({load:1},900,t+200,'linear');A({['r'+i]:1},350,t+1000);A({bx:1},800,t+1150);A({tip:1},450,t+1850);A({pour:1},800,t+2000,'linear');A({load:0},500,t+2050,'linear');A({fill:(i+1)/3},700,t+2150);A({tip:0},300,t+2650);A({bx:0},650,t+2700)});A({fin:1},2200,11000)}}}

/* ---------- cards ---------- */
const make={pail:pailScene,sack:sackScene,mobile:mobileScene},all=[];
for(const card of cards){const art=card.querySelector('.art'),k=card.dataset.format,sc=make[k](),cv=document.createElement('canvas'),g=cv.getContext('2d'),st=sc.st;
 cv.className='p3-cv';cv.setAttribute('aria-hidden','true');const lay=document.createElement('div');lay.className='p3-lay';lay.setAttribute('aria-hidden','true');
 const tags=sc.tags.map(t=>{const e=document.createElement('span');e.className='p3-tag '+t.cls;e.textContent=t.t;lay.append(e);return[t,e]}),rows=[...art.querySelectorAll('.p3-rec li')];
 art.append(cv,lay);const cap=card.querySelector('.pcap'),line=cap.querySelector('span');cap.insertAdjacentHTML('beforeend',BTN);
 let turn=0,W=0,H=0;
 const paint=()=>{if(!W)return;const s=sc.s;sc.pose(s,turn);if(gl.domElement.width!==cv.width||gl.domElement.height!==cv.height)gl.setSize(cv.width,cv.height,false);gl.render(st.scene,st.cam);g.clearRect(0,0,cv.width,cv.height);g.drawImage(gl.domElement,0,0);
  for(const[t,e]of tags){const p=v(t.at(s)).project(st.cam),o=t.on(s);e.style.opacity=o;e.style.left=`${((p.x+1)*50).toFixed(2)}%`;e.style.top=`${((1-p.y)*50).toFixed(2)}%`}
  rows.forEach((r,i)=>r.classList.toggle('on',s['r'+i]>.5))};
 sc.pose=sc.draw.bind(sc);
 new ResizeObserver(()=>{W=art.clientWidth;H=art.clientHeight;const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);st.cam.aspect=W/H;st.cam.updateProjectionMatrix();if(sc.s)paint()}).observe(art);
 /* drag sideways to look round the model; it eases back when let go */
 let from=null,back=0;cv.addEventListener('pointerdown',e=>{if(e.button)return;from=e.clientX-turn*-220;cancelAnimationFrame(back);cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(from===null)return;turn=clamp((from-e.clientX)/220,-1.1,1.1);paint()});
 const drop=()=>{if(from===null)return;from=null;const ease=()=>{turn*=.9;if(Math.abs(turn)<.004)turn=0;paint();if(turn)back=requestAnimationFrame(ease)};ease()};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
 let was=-1;const note=t=>{const i=t===null?sc.caps.length-1:sc.caps.reduce((a,c,j)=>t>=c[0]?j:a,0);if(i!==was){was=i;line.textContent=sc.caps[i][1]}};
 player(Object.assign(sc,{view:art,btn:cap.querySelector('.pausebtn'),name:card.querySelector('h3').textContent,group:all,note,draw:()=>paint()}));
 art.classList.add('live')}
/* if the graphics driver gives up, go back to the still pictures */
gl.domElement.addEventListener('webglcontextlost',()=>{for(const c of cards)c.querySelector('.art').classList.remove('live')});
}
