/* Shows the 3D glasses from model.js: they sway slowly by themselves, and turn all the way round with a drag or the arrow keys.
   Labels are ordinary page text that never moves; only their lines and the beam follow the glasses. With reduced motion nothing moves until it is dragged. */
import * as T from '../products-3d/vendor/three.min.js';
import{glasses,studio}from'./model.js';
const W=490,H=420,HOME=.8,SWAY=.42,TILT=.24,TILTS=[.1,.34],TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const PAUSE='M3 1h3v12H3zM8 1h3v12H8z',PLAY='M3 1l9 6-9 6z';
export async function start(fig){
 const box=fig.querySelector('.sg-img'),img=box.querySelector('img'),svg=box.querySelector('svg'),beam=svg.querySelector('.sg-beam'),line=svg.querySelector('.sg-line'),line2=line.cloneNode(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 await Promise.all(['600','700','800'].map(w=>document.fonts.load(w+' 40px "Noto Sans"').catch(()=>{})));
 const gl=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=gl.domElement;gl.setClearColor(0,0);gl.toneMapping=T.NeutralToneMapping;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene(),pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(studio(),.015).texture;pm.dispose();
 const model=glasses(),turn=new T.Group();model.position.set(0,.5,6);turn.add(model);scene.add(turn);
 const sun=new T.DirectionalLight('#FFF6E8',1.5);sun.position.set(-7,18,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:50});sun.shadow.radius=4;sun.shadow.normalBias=.05;sun.shadow.bias=-.0005;scene.add(sun);
 const cam=new T.PerspectiveCamera(24,W/H,1,120),D=45;
 let az=HOME,el=TILT,t=0,last=0,raf=0,seen=false,held=null,free=0,paused=false,slow=0,frames=0,asked=false,dpr=Math.min(devicePixelRatio||1,2);
 const v=new T.Vector3(),spot=p=>{v.copy(p).applyMatrix4(model.matrixWorld).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]},f=n=>n.toFixed(1);
 line.after(line2);
 function overlay(){const k=W/(box.clientWidth||W),off=H-box.clientHeight*k,at=(sel,x,y)=>{const e=box.querySelector(sel);return[(e.offsetLeft+x*e.offsetWidth)*k,(e.offsetTop+y*e.offsetHeight)*k+off]};
  const[cx,cy]=spot(model.anchor.camera),[mx,my]=spot(model.anchor.mic),c=at('.sg-l2',0,1),m=at('.sg-l3',0,0),a=at('.sg-hud',.04,1),b=at('.sg-hud',.96,1),q=model.anchor.lens.map(spot),front=Math.cos(az),side=Math.sin(az);
  line.setAttribute('d',`M${f(c[0]+8)} ${f(c[1]+5)}L${f(cx)} ${f(cy)}`);line.style.opacity=smooth(.05,.25,front)*smooth(-.75,-.5,side);
  line2.setAttribute('d',`M${f(m[0]+8)} ${f(m[1]-4)}L${f(mx)} ${f(my)}`);line2.style.opacity=smooth(.05,.25,side)*smooth(-.3,0,front);
  beam.setAttribute('d',`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(q[2][0])} ${f(q[2][1])}L${f(q[3][0])} ${f(q[3][1])}z`);beam.style.opacity=.22*smooth(.1,.35,front)*smooth(-.6,-.35,side)}
 function draw(){turn.rotation.y=-az;cam.position.set(0,D*Math.sin(el),D*Math.cos(el));cam.lookAt(0,0,0);cam.setViewOffset(W,H,0,-38,W,H);turn.updateMatrixWorld(true);cam.updateMatrixWorld();gl.render(scene,cam);overlay()}
 const size=()=>{const w=box.clientWidth;if(!w)return;gl.setPixelRatio(dpr);gl.setSize(w,Math.round(w*H/W),false);draw()};
 const auto=()=>!paused&&!reduce.matches&&!held;
 function tick(now){raf=0;const ms=last?now-last:16,dt=Math.min(ms,50)/1000;last=now;
  /* a device that can't keep up gets a coarser picture, then no self-turning */
  if(++frames>5&&ms<1000){slow=slow*.94+(ms>50?.06:0);if(slow>.6){slow=0;frames=0;if(dpr>1){dpr=1;size()}else if(!asked){paused=true;label()}}}
  if(auto()&&now>free){t+=dt;const aim=HOME+SWAY*Math.sin(t*TAU/15),gap=((aim-az)%TAU+TAU*1.5)%TAU-Math.PI,most=Math.min(.9,.05+(now-free)/1600)*dt;az+=clamp(gap,-most,most);el+=(TILT-el)*Math.min(1,dt*1.2)}
  draw();if(seen&&(auto()||held))raf=requestAnimationFrame(tick)}
 const go=()=>{if(!raf&&seen){last=0;raf=requestAnimationFrame(tick)}};
 /* controls */
 const cap=fig.querySelector('figcaption'),hint=document.createElement('span'),btn=document.createElement('button');hint.textContent='Drag to turn';btn.className='sg-btn';btn.type='button';btn.innerHTML='<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor"/></svg><span></span>';
 const label=()=>{btn.hidden=reduce.matches;btn.querySelector('path').setAttribute('d',paused?PLAY:PAUSE);btn.querySelector('span').textContent=paused?'Turn':'Pause';btn.setAttribute('aria-label',paused?'Start the glasses turning':'Pause the turning glasses')};
 btn.onclick=()=>{paused=!paused;asked=true;free=0;slow=0;label();go()};
 const say=()=>{const d=Math.round(((az%TAU)+TAU)%TAU*180/Math.PI)%360;canvas.setAttribute('aria-valuenow',d);canvas.setAttribute('aria-valuetext',`${d} degrees, ${d<45||d>315?'front':d<135?'side with the camera':d<225?'back':'other side'}`)};
 for(const[k,x]of Object.entries({role:'slider',tabindex:0,'aria-label':'Turn the 3D glasses','aria-valuemin':0,'aria-valuemax':359}))canvas.setAttribute(k,x);say();
 const rest=()=>{free=performance.now()+3500;say();go()};
 canvas.addEventListener('pointerdown',e=>{if(e.button)return;held={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);go()});
 canvas.addEventListener('pointermove',e=>{if(!held||held.id!==e.pointerId)return;az-=(e.clientX-held.x)/box.clientWidth*4.2;if(e.pointerType!=='touch')el=clamp(el+(e.clientY-held.y)*.003,...TILTS);held.x=e.clientX;held.y=e.clientY;go()});
 for(const n of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>{if(held){held=null;rest()}});
 canvas.addEventListener('keydown',e=>{const s={ArrowLeft:.2,ArrowRight:-.2}[e.key];if(e.key==='Home')az=HOME;else if(s)az+=s;else return;e.preventDefault();rest();if(!raf)draw()});
 reduce.addEventListener('change',()=>{label();go()});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();seen=false;watch.disconnect();fit.disconnect();cancelAnimationFrame(raf);az=HOME;el=TILT;turn.rotation.y=-az;turn.updateMatrixWorld(true);overlay();fig.classList.remove('sg-3d');line2.style.opacity=line.style.opacity=1;canvas.remove();btn.remove();hint.remove()});
 img.after(canvas);const fit=new ResizeObserver(size);fit.observe(box);size();label();cap.append(hint,btn);fig.classList.add('sg-3d');
 const watch=new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;seen?go():(cancelAnimationFrame(raf),raf=0)});watch.observe(box);
 /* for checks: hold one view */
 window.__obGlasses3d={view:(a,e=TILT)=>{paused=true;label();az=a;el=e;draw()},canvas};
}
