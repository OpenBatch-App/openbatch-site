/* Light, dust and wet concrete drawn over the illustrated jobsite scenes with PixiJS (MIT, vendor/).
   Each scene script calls window.__obFx?.<name>?.(state) after it has drawn a frame. Nothing here keeps its own time: particles are
   worked out from the scene's clock, so pausing, jumping and looping need no extra code. Loaded by load.js.
   state: left, top, hv = left edge, top edge and height of the view in the drawing's units; now = running time; t = place in the loop;
   sun = [x from the left edge, y, strength]; still = true for a still picture. The rest belongs to one scene. */
import{WebGLRenderer,Container,Sprite,Texture,RenderTexture,Filter,Rectangle,defaultFilterVert}from'./vendor/pixi.min.js';
const G=430;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};

/* soft round blob, and three uneven puffs lit from the upper left like the rest of the scene */
function canvas(s,draw){const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);return Texture.from(c)}
const dot=(g,x,y,r,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=8;i++){const u=i/8;q.addColorStop(u,`rgba(${rgb},${a*(1-u)*(1-u)*(1+2*u)})`)}g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const puffs=n=>canvas(128,g=>{for(let i=0;i<16;i++){const a=hash(n*50+i)*6.283,r=hash(n*70+i)*30;dot(g,66+Math.cos(a)*r,68+Math.sin(a)*r,24+hash(n*90+i)*18,'200,196,182',.17)}
 g.globalCompositeOperation='source-atop';dot(g,44,40,62,'255,250,232',.95)});

/* low sun: shafts from the sun, and cloud shadows moving over the ground. Drawn small and stretched, since it is soft anyway */
const AIR=`precision highp float;in vec2 vTextureCoord;out vec4 finalColor;uniform vec4 uInputSize;uniform float uTime;uniform float uLeft;uniform float uTop;uniform float uScale;uniform float uSunX;uniform float uSunY;uniform float uSun;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){vec2 p=vTextureCoord*uInputSize.xy/uScale;p.y+=uTop;vec2 d=p-vec2(uSunX,uSunY-26.);float r=length(d),a=atan(d.y,d.x);
 float s=n(vec2(a*9.+uTime*.05,uTime*.07))*.6+n(vec2(a*23.-uTime*.08,4.))*.4;s=smoothstep(.42,.85,s);
 float ray=(s*smoothstep(20.,150.,r)*exp(-r/520.)*smoothstep(-.1,.35,a)*.46*(1.-.72*smoothstep(270.,350.,p.y))+exp(-r/120.)*.34)*uSun;
 float g=smoothstep(304.,322.,p.y),c=smoothstep(.5,.7,fb(vec2((p.x+uLeft-uTime*26.)/330.+p.y*.004,(p.y-300.)/70.+uTime*.01)))*g*.2;
 finalColor=vec4(vec3(1.,.9,.66)*ray+vec3(.06,.11,.11)*c,clamp(ray*.55+c,0.,1.));}`;
/* turns overlapping blobs into one body of wet concrete: cut to an edge, shaded from its slope, with a wet highlight */
const WET=`precision highp float;in vec2 vTextureCoord;out vec4 finalColor;uniform sampler2D uTexture;uniform vec4 uInputSize;uniform float uPx;
float f(vec2 o){return texture(uTexture,vTextureCoord+o*uInputSize.zw).a;}
void main(){float a=f(vec2(0));float e=1.6*uPx;vec2 g=vec2(f(vec2(e,0))-f(vec2(-e,0)),f(vec2(0,e))-f(vec2(0,-e)));
 float k=smoothstep(.4,.5,a);vec3 N=normalize(vec3(-g*2.6,.55));vec3 L=normalize(vec3(-.6,-.62,.55));float l=max(dot(N,L),0.);
 vec3 c=mix(vec3(.36,.4,.38),vec3(.8,.83,.8),l)+pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),34.)*vec3(.5,.48,.42);finalColor=vec4(c,1.)*k;}`;
const filter=(fragment,u)=>Filter.from({gl:{vertex:defaultFilterVert,fragment},resources:{u:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v,type:'f32'}]))}});


/* ---------- what each scene adds to the light: pools of particles, and how they move ---------- */
const ramp=(t,a,b,e=.25)=>clamp((t-a)/e)*clamp((b-t)/e);
/* concrete falling from (x,y) by `drop`, then sliding out over the heap */
const pour=(put,x,y,drop,size,spread,push=16,back=.45)=>(p,g,o,q,h1,h2)=>{const v=push+h1*22,fall=Math.min(g,Math.sqrt(2*(drop+h2*8)/G)),slide=g-fall,side=h1<back?-1:1;put(p,x+h2*5+v*fall+side*slide*spread*(50+95*h2),y+h2*5+.5*G*fall*fall+slide*(16+14*h1),(17+11*h2)*size*q*(o<.55?1:(1-o)/.45),1)};
/* dust thrown up behind wheels: at(b) is where the vehicle was at time b */
const trail=(put,at,y,back)=>(p,g,o,q,h1,h2,b)=>{const v=Math.sign(at(b+.03)-at(b-.03));put(p,at(b)-v*(back+h1*20)-v*g*14+g*8,y-h2*8-(8+h1*20)*Math.sqrt(o),12+(22+30*h2)*Math.sqrt(o),.7*q*Math.min(1,o*8)*(1-o),h1*6)};
const speed=(at,b)=>Math.abs(at(b+.03)-at(b-.03))/.06;
const SCENES={
site:{dust:{bag:150,fall:90,track:70,tip:26},wet:{dump:120},draw(P,s,{emit,put,near}){const{t,w,ox,bx,tip}=s,on=w===t;
  /* dry material: the falling stream, and the cloud it raises over the hopper, which drifts off to the right */
  const yard=near(ox+700,ox+1100),bagOn=b=>yard&&on?ramp(b,.45,2.9):0,u=clamp((t-.4)/2.4),mouth=tip[1]+116-54*u*u*(3-2*u);
  emit(P.fall,t,.42,bagOn,(p,g,o,q,h1,h2)=>put(p,ox+868+(h1-.5)*mix(9,26,o),mix(mouth+4,212,o*o*.7+o*.3),mix(12,18,h2)+o*10,.7*q*Math.min(1,o*6),h1*6));
  emit(P.bag,t,2.4,bagOn,(p,g,o,q,h1,h2)=>{const d=h1-.5,out=1-Math.exp(-g*2.6);put(p,ox+868+d*100*out+20*g*g*.6+18*g,208-(10+h2*46)*out-5*g,18+(30+46*h2)*Math.sqrt(o),.62*q*Math.min(1,o*9)*Math.pow(1-o,1.4),h1*6+g*(h2-.5))});
  const at=b=>ox+s.at(b)+1170,bug=near(ox+1000,ox+1500)&&on;
  emit(P.track,t,1.3,b=>bug?clamp(speed(at,b)/170):0,trail(put,at,394,46));
  const slab=near(1380,1640);
  emit(P.dump,t,.8,b=>slab?ramp(b,9.4,10.3,.16):0,pour(put,1491,314,26,1,1));
  emit(P.tip,t,1,b=>slab?ramp(b,9.7,10.5):0,(p,g,o,q,h1,h2)=>put(p,1515+(h1-.5)*80,350-20*o,16+30*o,.2*q*(1-o)*Math.min(1,o*6),h1*6));}},
home:{dust:{track:70,burst:60},draw(P,s,{emit,put,near}){const{t}=s;
  /* the pickup's rear wheels, then the puff as the cylinder breaks */
  const road=near(600,1560),at=b=>s.at(b)+60;
  emit(P.track,t,1.3,b=>road?.8*clamp(speed(at,b)/220):0,trail(put,at,396,10));
  const press=near(1050,1330);
  emit(P.burst,t,1.5,b=>press?ramp(b,10.36,10.62,.05):0,(p,g,o,q,h1,h2)=>{const a=h1*6.283,r=(10+34*h2)*(1-Math.exp(-g*4));put(p,1192+Math.cos(a)*r,304+Math.sin(a)*r*.6-8*g,8+24*o,.7*q*(1-o),a)})}},
route:{dust:{sack:40},wet:{tip:80},draw(P,s,{emit,put,near}){const{t}=s;
  const a=s.o(610),pk=near(a+480,a+740);
  emit(P.sack,t,1,b=>pk?ramp(b,8.2,9.6):0,(p,g,o,q,h1,h2)=>put(p,a+556+(h1-.5)*46*Math.sqrt(o)+8*g*g,308-(6+h2*26)*Math.sqrt(o),7+20*o,.45*q*(1-o)*Math.min(1,o*8),h1*6));
  const c=s.o(1070),sl=near(c+980,c+1160);
  emit(P.tip,t,.7,b=>sl?ramp(b,17,17.7,.14):0,pour(put,c+1080,334,16,.72,.5))}},
start:{draw(){}},
capacity:{dust:{puff:26},wet:{dump:110},draw(P,s,{emit,put,past}){const on=past('dump',s.dump);
  emit(P.dump,s.now,.85,on,pour(put,s.bug+57,300,54,.95,.5,72,.12));
  emit(P.puff,s.now,1,b=>on(b),(p,g,o,q,h1,h2)=>put(p,s.bug+112+(h1-.5)*70,366-20*o,14+26*o,.2*q*(1-o)*Math.min(1,o*6),h1*6))}},
tour:{draw(){}},
cornerstone:{dust:{bag:80,track:40,tip:24},wet:{fill:60,dump:90},draw(P,s,{emit,put,near}){const{t}=s,at=b=>s.at(b);
  const hop=near(380,640);
  emit(P.bag,t,1.9,b=>hop?ramp(b,3.55,4.9):0,(p,g,o,q,h1,h2)=>{const d=h1-.5,out=1-Math.exp(-g*2.4);put(p,494+d*96*out+16*g,236-(8+h2*44)*out,14+(26+38*h2)*Math.sqrt(o),.6*q*Math.min(1,o*9)*Math.pow(1-o,1.4),h1*6)});
  emit(P.track,t,1.1,b=>near(500,900)?.7*clamp(speed(at,b)/160):0,trail(put,at,396,30));
  emit(P.fill,t,.5,b=>hop||near(560,660)?ramp(b,5.4,7.7,.2):0,(p,g,o,q,h1,h2)=>put(p,597+(h1-.5)*7,303+30*o*o,(9+6*h2)*q,o<.92?1:0));
  const sl=near(780,980);
  emit(P.dump,t,.75,b=>sl?ramp(b,9.75,10.7,.16):0,pour(put,828,338,18,.72,.7,40,.2));
  emit(P.tip,t,1,b=>sl?ramp(b,9.9,10.8):0,(p,g,o,q,h1,h2)=>put(p,872+(h1-.5)*80,356-20*o,14+28*o,.22*q*(1-o)*Math.min(1,o*6),h1*6))}}};

export async function start(key,box){
 const def=SCENES[key],all=window.__obFx||(window.__obFx={}),r=new WebGLRenderer();let dpr=Math.min(2,devicePixelRatio||1);
 await r.init({backgroundAlpha:0,antialias:false,resolution:dpr,autoDensity:true,width:box.clientWidth||800,height:box.clientHeight||400,powerPreference:'low-power'});
 const cv=r.canvas;cv.className='fx-cv';cv.setAttribute('aria-hidden','true');
 const stage=new Container(),world=new Container(),dust=new Container(),wet=new Container(),motes=new Container();
 const airF=filter(AIR,{uTime:0,uLeft:0,uTop:0,uScale:1,uSunX:0,uSunY:0,uSun:1}),airBox=new Container(),airIn=new Sprite(Texture.WHITE),airTex=RenderTexture.create({width:64,height:64}),air=new Sprite(airTex);
 airBox.addChild(airIn);airIn.filters=[airF];airF.padding=0;
 const area=wet.filterArea=new Rectangle(0,0,1,1),airArea=airIn.filterArea=new Rectangle(0,0,1,1);let wetF=null;
 if(def.wet){wetF=filter(WET,{uPx:1});wetF.resolution=dpr;wetF.padding=0;wet.filters=[wetF]}
 world.addChild(dust,wet,motes);stage.addChild(air,world);
 const soft=canvas(64,g=>dot(g,32,32,32,'255,255,255',1)),puff=[1,2,3].map(puffs),P={};
 const pool=(to,n,tex,o={})=>Array.from({length:n},(_,i)=>{const s=new Sprite(Array.isArray(tex)?tex[i%tex.length]:tex);s.anchor.set(.5);s.visible=false;Object.assign(s,o);to.addChild(s);return s});
 for(const k in def.dust)P[k]=pool(dust,def.dust[k],puff);for(const k in def.wet)P[k]=pool(wet,def.wet[k],soft);const mote=pool(motes,46,soft,{tint:0xFFF1C4,blendMode:'add'});
 const put=(s,x,y,d,a,rot=0)=>{s.visible=a>.004;s.position.set(x,y);s.width=s.height=d;s.alpha=a;s.rotation=rot};
 /* each particle repeats every `life` seconds; `on(b)` says how strongly the source runs at its birth time b */
 const emit=(list,t,life,on,draw)=>{const n=list.length;for(let i=0;i<n;i++){const o=(t/life+i/n)%1,age=o*life,b=t-age,q=b<0?0:on(b);if(q>0){const id=i+n*Math.floor(b/life+1e-6);draw(list[i],age,o,q,hash(id+.31),hash(id+.67),b)}else list[i].visible=false}};
 let W=0,H=0,left=0,V=0,now=0,quality=1;const near=(p,q)=>left+V+80>p&&left-80<q;
 /* for scenes moved by a timeline rather than a clock: remember a value for two seconds so that particles can look it up */
 const log={},past=(k,v)=>{const l=log[k]||(log[k]=[]);while(l.length&&(l[l.length-1][0]>now||l[0][0]<now-2))l[l.length-1][0]>now?l.pop():l.shift();l.push([now,v]);return b=>{for(let i=l.length-1;i>=0;i--)if(l[i][0]<=b)return l[i][1];return 0}};
 const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(w&&h&&(w!==W||h!==H)){W=w;H=h;r.resize(w,h);airTex.resize(Math.ceil(w/3),Math.ceil(h/3))}};
 /* a device that cannot keep up gets fewer pixels, and if that is not enough, the plain drawing. Paused and hidden time is not counted */
 let prev=0,skip=20,gaps=[];
 const pace=()=>{const n=performance.now(),d=n-prev;prev=n;if(d>250||d<3){gaps=[];return}if(skip>0){skip--;return}gaps.push(d);if(gaps.length<30)return;
  const m=gaps.sort((a,b)=>a-b)[15];gaps=[];
  if(m>24&&quality===1&&dpr>1){quality=0;dpr=1;r.resolution=1;W=0;if(wetF)wetF.resolution=1;skip=20}else if(m>42){window.__obFxSlow=true;for(const k in all)all[k].stop()}};
 function draw(s){if(s.still){cv.style.opacity=0;return}pace();if(!all[key])return;fit();if(!W)return;cv.style.opacity=1;
  const k=H/s.hv;left=s.left;V=W/k;now=s.now;world.scale.set(k);world.position.set(-left*k,-s.top*k);Object.assign(area,{x:left,y:s.top,width:V,height:s.hv});
  const w=airTex.width,h=airTex.height,a=airF.resources.u.uniforms;airIn.width=airArea.width=w;airIn.height=airArea.height=h;air.width=W;air.height=H;
  a.uTime=now;a.uLeft=left;a.uTop=s.top;a.uScale=k*w/W;a.uSunX=s.sun[0];a.uSunY=s.sun[1];a.uSun=s.sun[2]*clamp(V/1000,.5);/* gentler on phones, where labels pass in front of the sun */
  if(wetF)wetF.resources.u.uniforms.uPx=dpr*k;
  def.draw(P,s,{emit,put,near,past});
  /* specks in the air, close to the viewer, catching the sun */
  const base=s.top+s.hv;
  mote.forEach((p,i)=>{const z=.7+hash(i+.2)*1.1,X=((hash(i)*V*1.2+now*(5+9*hash(i+.5))-left*z*.6)%(V*1.2)+V*1.2)%(V*1.2),Y=base-36-hash(i+.8)*250+10*Math.sin(now*.6+i),lit=Math.exp(-Math.hypot(X-s.sun[0],Y-s.sun[1]+6)/620);put(p,left+X-V*.1,Y,(2.2+hash(i+.4)*4.6)*z,s.sun[2]*(.25+.75*lit)*(.35+.4*Math.sin(now*(.7+hash(i+.9))+i*2)))});
  r.render({container:airBox,target:airTex,clear:true});r.render(stage)}
 draw.stop=()=>{delete all[key];cv.remove();box.classList.remove('fx-on')};
 cv.addEventListener('webglcontextlost',draw.stop);
 if(window.__obFxSlow)return;
 box.querySelector('svg').after(cv);box.classList.add('fx-on');all[key]=draw}
