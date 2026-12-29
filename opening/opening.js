// Plays the opening over the home page, then removes itself. It runs only when someone presses the #obPlay button under the film (src/_includes/opening-start.js).
import {create} from './search.js';
import {WEBSITE_PLANT} from './cuts.js'; // the words and timings; sound.mp3 is made to match them
const html=document.documentElement;
let now=null,ac=null,sound=null;

const css=document.createElement('style');
css.textContent=`#obOpen{position:fixed;inset:0;z-index:9000;background:#06140F;overflow:hidden;cursor:pointer;touch-action:none}
#obOpen canvas.show{position:absolute;inset:0;width:100%;height:100%;display:block}
#obOpen button{position:absolute;top:max(20px,env(safe-area-inset-top));min-height:44px;padding:0 18px;border-radius:6px;border:1.5px solid rgba(255,255,255,.55);background:rgba(6,20,15,.55);color:#fff;font:600 15px "Noto Sans",Arial,sans-serif;cursor:pointer}
#obOpen .ob-skip{right:max(20px,env(safe-area-inset-right))}#obOpen .ob-snd{left:max(20px,env(safe-area-inset-left))}
#obOpen button:focus-visible{outline:3px solid #BDEB73;outline-offset:3px}html.ob-opening{overflow:hidden}`;
document.head.append(css);

// Browsers allow sound only after a click, so the button starts the opening again with sound.
async function withSound(){
  try{ac||=new AudioContext();ac.resume();sound||=await fetch(new URL('sound.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))}catch{sound=null}
  play(true);
}
async function play(loud){
  now?.end(true);
  const root=document.createElement('div'),cv=document.createElement('canvas'),skip=document.createElement('button');
  root.id='obOpen';cv.className='show';cv.setAttribute('aria-hidden','true');
  skip.type='button';skip.className='ob-skip';skip.textContent='Skip';skip.setAttribute('aria-label','Skip the opening animation');root.append(cv,skip);
  if(!loud){const b=document.createElement('button');b.type='button';b.className='ob-snd';b.textContent='Play with sound';b.onclick=e=>{e.stopPropagation();withSound()};root.append(b)}
  document.body.prepend(root);html.classList.add('ob-opening');html.classList.remove('ob-cover');
  let fx,raf,src,first=0,frames=0,shown=false,done=false;
  const end=cut=>{if(done)return;done=true;cancelAnimationFrame(raf);removeEventListener('keydown',key);removeEventListener('resize',leave);
    html.classList.remove('ob-opening');if(now===me)now=null;if(src&&!shown)try{src.stop()}catch{}
    const kill=()=>{root.remove();try{fx?.dispose()}catch{}};
    if(cut)kill();else root.animate([{opacity:1},{opacity:0}],{duration:350,fill:'forwards'}).onfinish=kill};
  const me=now={end},leave=()=>end(false),key=e=>{if(e.key==='Escape'||((e.key==='Enter'||e.key===' ')&&e.target.tagName!=='BUTTON')){e.preventDefault();leave()}};
  addEventListener('keydown',key);addEventListener('resize',leave);root.addEventListener('wheel',leave,{passive:true});root.onclick=leave;
  try{
    const w=innerWidth,h=innerHeight,small=Math.min(w,h)<600;
    fx=await create(cv,WEBSITE_PLANT,{w,h,small,dpr:Math.min(devicePixelRatio||1,small?2:1.5)});if(done){fx.dispose();return}
    const tick=n=>{if(done)return;
      if(!first){first=n;if(loud&&sound&&ac.state==='running'){src=ac.createBufferSource();src.buffer=sound;src.connect(ac.destination);src.start()}}
      const t=(n-first)/1000;if(t>=fx.duration){end(true);return}
      if(++frames<15&&t>1.3){leave();return} // a device that can't keep up goes straight to the page
      fx.frame(t);root.style.background='transparent';
      if(!shown&&t>=fx.reveal){shown=true;root.style.pointerEvents='none';html.classList.remove('ob-opening'); // the page answers from here on
        root.querySelectorAll('button').forEach(b=>b.remove());
        const m=document.getElementById('main');m.style.transformOrigin=`50% ${innerHeight/2-m.getBoundingClientRect().top}px`;
        m.animate([{transform:'scale(1.07)'},{transform:'none'}],{duration:(fx.duration-t)*1000+250,easing:'cubic-bezier(.2,.7,.2,1)'})}
      raf=requestAnimationFrame(tick)};
    raf=requestAnimationFrame(tick);
  }catch(e){console.warn('Opening skipped:',e);end(true)}
}
if(html.classList.contains('ob-cover'))play(false);
window.obOpening=()=>play(false);
