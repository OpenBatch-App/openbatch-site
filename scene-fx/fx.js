/* Light, dust and wet concrete drawn over the Technology page jobsite scene with PixiJS (MIT, vendor/).
   site-scene/scene.js calls window.__obFx(state) after each frame. Everything here is worked out from the scene's own
   clock, so pausing, jumping to a step and looping need no extra code. Loaded by load.js. Units are the scene's SVG units. */
import{WebGLRenderer,Container,Sprite,Texture,Filter,Rectangle,defaultFilterVert}from'./vendor/pixi.min.js';
const TOP=68,HV=346,G=430;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};

/* soft round blob, and three uneven puffs lit from the upper left like the rest of the scene */
function canvas(s,draw){const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);return Texture.from(c)}
const dot=(g,x,y,r,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=8;i++){const u=i/8;q.addColorStop(u,`rgba(${rgb},${a*(1-u)*(1-u)*(1+2*u)})`)}g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const puffs=n=>canvas(128,g=>{for(let i=0;i<16;i++){const a=hash(n*50+i)*6.283,r=hash(n*70+i)*30;dot(g,66+Math.cos(a)*r,68+Math.sin(a)*r,24+hash(n*90+i)*18,'200,196,182',.17)}
 g.globalCompositeOperation='source-atop';dot(g,44,40,62,'255,250,232',.95)});

/* low sun: shafts from the sun, and cloud shadows moving over the ground */
const AIR=`precision highp float;in vec2 vTextureCoord;out vec4 finalColor;uniform vec4 uInputSize;uniform vec4 uOutputFrame;uniform float uTime;uniform float uLeft;uniform float uScale;uniform float uSun;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
float low(float y){return smoothstep(270.,350.,y);}
void main(){vec2 p=vTextureCoord*uInputSize.xy/uScale;p.y+=${TOP}.;vec2 d=p-vec2(150.,150.);float r=length(d),a=atan(d.y,d.x);
 float s=n(vec2(a*9.+uTime*.05,uTime*.07))*.6+n(vec2(a*23.-uTime*.08,4.))*.4;s=smoothstep(.42,.85,s);
 float ray=s*smoothstep(20.,150.,r)*exp(-r/520.)*smoothstep(-.1,.35,a)*.46*(1.-.72*low(p.y))+exp(-r/120.)*.34;
 float g=smoothstep(304.,322.,p.y),c=smoothstep(.5,.7,fb(vec2((p.x+uLeft-uTime*26.)/330.+p.y*.004,(p.y-300.)/70.+uTime*.01)))*g*.2;
 vec3 sun=vec3(1.,.9,.66)*ray;ray*=uSun;finalColor=vec4(sun*uSun+vec3(.06,.11,.11)*c,clamp(ray*.55+c,0.,1.));}`;
/* turns overlapping blobs into one body of wet concrete: cut to an edge, shaded from its slope, with a wet highlight */
const WET=`precision highp float;in vec2 vTextureCoord;out vec4 finalColor;uniform sampler2D uTexture;uniform vec4 uInputSize;uniform float uPx;
float f(vec2 o){return texture(uTexture,vTextureCoord+o*uInputSize.zw).a;}
void main(){float a=f(vec2(0));float e=1.6*uPx;vec2 g=vec2(f(vec2(e,0))-f(vec2(-e,0)),f(vec2(0,e))-f(vec2(0,-e)));
 float k=smoothstep(.4,.5,a);vec3 N=normalize(vec3(-g*2.6,.55));vec3 L=normalize(vec3(-.6,-.62,.55));float l=max(dot(N,L),0.);
 vec3 c=mix(vec3(.36,.4,.38),vec3(.8,.83,.8),l)+pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),34.)*vec3(.5,.48,.42);finalColor=vec4(c,1.)*k;}`;
const filter=(fragment,u)=>Filter.from({gl:{vertex:defaultFilterVert,fragment},resources:{u:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v,type:'f32'}]))}});

export async function start(box){
 const r=new WebGLRenderer(),dpr=Math.min(2,devicePixelRatio||1);
 await r.init({backgroundAlpha:0,antialias:false,resolution:dpr,autoDensity:true,width:box.clientWidth||800,height:box.clientHeight||400,powerPreference:'low-power'});
 const cv=r.canvas;cv.className='fx-cv';cv.setAttribute('aria-hidden','true');
 const stage=new Container(),air=new Sprite(Texture.WHITE),world=new Container(),dust=new Container(),wet=new Container(),motes=new Container();
 const airF=filter(AIR,{uTime:0,uLeft:0,uScale:1,uSun:1}),wetF=filter(WET,{uPx:1});wetF.resolution=dpr;wetF.padding=0;air.filters=[airF];wet.filters=[wetF];
 world.addChild(dust,wet,motes);stage.addChild(air,world);
 const soft=canvas(64,(g,s)=>dot(g,32,32,32,'255,255,255',1)),puff=[1,2,3].map(puffs);
 const pool=(to,n,tex,o={})=>Array.from({length:n},(_,i)=>{const s=new Sprite(Array.isArray(tex)?tex[i%tex.length]:tex);s.anchor.set(.5);s.visible=false;Object.assign(s,o);to.addChild(s);return s});
 const P={bag:pool(dust,150,puff),fall:pool(dust,90,puff),track:pool(dust,70,puff),tip:pool(dust,26,puff),dump:pool(wet,120,soft),mote:pool(motes,46,soft,{tint:0xFFF1C4,blendMode:'add'})};
 const put=(s,x,y,d,a,rot=0)=>{s.visible=a>.004;s.position.set(x,y);s.width=s.height=d;s.alpha=a;s.rotation=rot};
 /* each particle repeats every `life` seconds; `on(b)` says how strongly the source runs at its birth time b */
 const emit=(list,t,life,on,draw)=>{const n=list.length;for(let i=0;i<n;i++){const o=(t/life+i/n)%1,age=o*life,b=t-age,q=b<0?0:on(b);if(q>0){const id=i+n*Math.floor(b/life+1e-6);draw(list[i],age,o,q,hash(id+.31),hash(id+.67),b)}else list[i].visible=false}};
 const ramp=(t,a,b,e=.25)=>clamp((t-a)/e)*clamp((b-t)/e);
 let W=0,H=0;const area=wet.filterArea=new Rectangle(0,TOP,1,HV); /* in scene units */
 const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(w&&h&&(w!==W||h!==H)){W=w;H=h;r.resize(w,h)}};
 function draw(s){fit();if(!W||s.still){cv.style.opacity=0;return}cv.style.opacity=1;
  const k=H/HV,{t,now,left,w,ox,bx,tip}=s,V=W/k;world.scale.set(k);world.position.set(-left*k,-TOP*k);
  air.width=W;air.height=H;area.x=left;area.width=V;
  const a=airF.resources.u.uniforms;a.uTime=now;a.uLeft=left;a.uScale=k;a.uSun=clamp(V/1000,.5);/* gentler on phones, where the step tags pass in front of the sun */wetF.resources.u.uniforms.uPx=dpr*k;
  const near=(p,q)=>left+V+80>p&&left-80<q;
  /* dry material: the falling stream, and the cloud it raises over the hopper, which drifts off to the right */
  const yard=near(ox+700,ox+1100),bagOn=b=>yard&&w===t?ramp(b,.45,2.9):0,u=clamp((t-.4)/2.4),mouth=tip[1]+116-54*u*u*(3-2*u);
  emit(P.fall,t,.42,bagOn,(p,g,o,q,h1,h2)=>put(p,ox+868+(h1-.5)*mix(9,26,o),mix(mouth+4,212,o*o*.7+o*.3),mix(12,18,h2)+o*10,.7*q*Math.min(1,o*6),h1*6));
  emit(P.bag,t,2.4,bagOn,(p,g,o,q,h1,h2)=>{const d=h1-.5,out=1-Math.exp(-g*2.6);put(p,ox+868+d*100*out+20*g*g*.6+18*g,208-(10+h2*46)*out-5*g,18+(30+46*h2)*Math.sqrt(o),.62*q*Math.min(1,o*9)*Math.pow(1-o,1.4),h1*6+g*(h2-.5))});
  /* dust off the buggy tracks, stronger the faster it travels */
  const speed=b=>Math.abs(s.at(b+.03)-s.at(b-.03))/.06;
  const bug=near(ox+1000,ox+1500)&&w===t;
  emit(P.track,t,1.3,b=>bug?clamp(speed(b)/170):0,(p,g,o,q,h1,h2,b)=>{const v=Math.sign(s.at(b+.03)-s.at(b-.03));put(p,ox+s.at(b)+1170-v*(46+h1*20)-v*g*14+g*8,394-h2*8-(8+h1*20)*Math.sqrt(o),12+(22+30*h2)*Math.sqrt(o),.7*q*Math.min(1,o*8)*(1-o),h1*6)});
  /* concrete: off the lip of the tipped tub, then spreading over the heap */
  emit(P.dump,t,.8,b=>near(1380,1640)?ramp(b,9.4,10.3,.16):0,(p,g,o,q,h1,h2)=>{const v=16+h1*22,T=Math.sqrt(2*(26+h2*8)/G),fall=Math.min(g,T),slide=g-fall,side=h1<.45?-1:1,x=1491+h2*5+v*fall+side*slide*(50+95*h2),y=314+h2*5+.5*G*fall*fall+slide*(16+14*h1);put(p,x,y,(17+11*h2)*q*(o<.55?1:(1-o)/.45),1)});
  emit(P.tip,t,1,b=>near(1380,1640)?ramp(b,9.7,10.5):0,(p,g,o,q,h1,h2)=>put(p,1515+(h1-.5)*80,350-20*o,16+30*o,.2*q*(1-o)*Math.min(1,o*6),h1*6));
  /* specks in the air, close to the viewer, catching the sun */
  P.mote.forEach((p,i)=>{const z=.7+hash(i+.2)*1.1,X=((hash(i)*V*1.2+now*(5+9*hash(i+.5))-left*z*.6)%(V*1.2)+V*1.2)%(V*1.2),Y=TOP+60+hash(i+.8)*250+10*Math.sin(now*.6+i),near=Math.exp(-Math.hypot(X-150,Y-170)/620);put(p,left+X-V*.1,Y,(2.2+hash(i+.4)*4.6)*z,(.25+.75*near)*(.35+.4*Math.sin(now*(.7+hash(i+.9))+i*2)))});
  r.render(stage)}
 cv.addEventListener('webglcontextlost',()=>stop());
 const stop=()=>{window.__obFx=null;cv.remove();box.classList.remove('fx-on')};
 box.querySelector('svg').after(cv);box.classList.add('fx-on');window.__obFx=draw;
 return stop}
