/* Lesson 5, "Watch the glue grow": cement grains in water, very close up. A drawing of the idea, not a simulation and not to scale.
   s.v is time from 0 to 1; s.dry stops the reaction when the water leaves. */
(()=>{
const C=window.__obCourse;if(!C)return;const {f,clamp,mix,ease,rnd,rr,INK,LIME}=C;
let grains=[],needles=[],plates=[],pores=[];
function make(){C.reseed(23);grains=[];let n=0;while(grains.length<34&&n++<6000){const r=grains.length<9?rr(44,62):rr(17,36),x=rr(-20,920),y=rr(-10,530);if(grains.some(g=>Math.hypot(g.x-x,g.y-y)<g.r+r+13))continue;grains.push({x,y,r,p:Array.from({length:11},(_,i)=>[i*C.TAU/11+rr(-.16,.16),rr(.86,1.1)])})}
 needles=[];for(const g of grains){const k=Math.round(g.r*4.4);for(let i=0;i<k;i++){const a=i*C.TAU/k+rr(-.05,.05),x=g.x+Math.cos(a)*g.r*.96,y=g.y+Math.sin(a)*g.r*.96;let L=70;for(const h of grains)if(h!==g)for(let d=4;d<L;d+=4)if(Math.hypot(x+Math.cos(a)*d-h.x,y+Math.sin(a)*d-h.y)<h.r*.98){L=d;break}needles.push({x,y,a:a+rr(-.3,.3),L:L*rr(.55,1),w:rr(1.2,3.2),o:rnd(),c:['#F2F0E2','#DCE3D6','#C9D4C6','#F8F6EC'][Math.floor(rnd()*4)]})}}
 plates=[];n=0;while(plates.length<20&&n++<4000){const x=rr(20,880),y=rr(20,500),r=rr(9,19);if(grains.every(g=>Math.hypot(g.x-x,g.y-y)>g.r+r+6)&&plates.every(p=>Math.hypot(p.x-x,p.y-y)>p.r+r+10))plates.push({x,y,r,a:rr(0,1),o:rnd()})}
 pores=Array.from({length:900},()=>({x:rr(0,900),y:rr(0,520),r:rr(3,11),o:rnd()})).filter(p=>grains.every(g=>Math.hypot(g.x-p.x,g.y-p.y)>g.r+2))}
const poly=(c,g,k)=>{c.beginPath();g.p.forEach(([a,q],i)=>{const x=g.x+Math.cos(a)*g.r*q*k,y=g.y+Math.sin(a)*g.r*q*k;i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath()};
/* how much has reacted, 0 to 1: almost nothing while it is being mixed, then fast, then slower and slower */
const done=(v,dry)=>{const g=x=>x<.12?x*.25:.03+.97*(1-Math.exp(-3.1*(x-.12)))/(1-Math.exp(-3.1*.88));return dry&&v>.36?g(.36)+(g(v)-g(.36))*.08:g(v)};
C.scenes.hydration={W:900,H:520,done,stage:v=>v<.08?0:v<.3?1:v<.5?2:v<.78?3:4,init(){make()},reset(){},art:()=>'',
 draw(c,t,s){if(s.sv===undefined||s.still)s.sv=s.v;s.sv+=(s.v-s.sv)*Math.min(1,s.dt*7);s.sd=s.still?+!!s.dry:(s.sd||0)+((s.dry?1:0)-(s.sd||0))*Math.min(1,s.dt*4);const v=s.sv,q=mix(done(v,0),done(v,1),s.sd),dry=s.sd*clamp((v-.36)/.16);
  const g=c.createLinearGradient(0,0,0,520);g.addColorStop(0,'#A9D0D2');g.addColorStop(1,'#6FA6AB');c.fillStyle=g;c.fillRect(0,0,900,520);
  if(dry>0){c.globalAlpha=dry;c.fillStyle='#E7DFCB';c.fillRect(0,0,900,520);c.globalAlpha=1}
  /* water moving, while there is any */
  c.fillStyle='#fff';for(let i=0;i<46;i++){const p=pores[i*7%pores.length],m=s.still?0:1;c.globalAlpha=.35*(1-dry)*(1-q*.8);c.beginPath();c.arc(p.x+m*6*Math.sin(t*.8+i),p.y+m*5*Math.cos(t*.6+i*2),2,0,7);c.fill()}c.globalAlpha=1;
  for(const p of pores){const k=clamp((q-.38-p.o*.55)/.12);if(!k)continue;c.fillStyle=p.o<.5?'#D5DDCF':'#BECBBE';c.globalAlpha=.92;c.beginPath();c.arc(p.x,p.y,p.r*k,0,7);c.fill()}c.globalAlpha=1;
  c.lineCap='round';for(const n of needles){const k=clamp((q-n.o*.3)/.62);if(k<=0)continue;const L=n.L*ease(k);c.strokeStyle=n.c;c.lineWidth=n.w*(.7+k);c.beginPath();c.moveTo(n.x-Math.cos(n.a)*6,n.y-Math.sin(n.a)*6);c.lineTo(n.x+Math.cos(n.a)*L,n.y+Math.sin(n.a)*L);c.stroke()}
  for(const p of plates){const k=clamp((q-.24-p.o*.3)/.25);if(!k)continue;c.beginPath();for(let i=0;i<6;i++){const a=p.a+i*C.TAU/6;c.lineTo(p.x+Math.cos(a)*p.r*k,p.y+Math.sin(a)*p.r*k*.8)}c.closePath();c.fillStyle='#EAF6F4';c.fill();c.strokeStyle='#8DBDB2';c.lineWidth=1.6;c.stroke()}
  for(const e of grains){c.lineWidth=5*clamp(q*4)+1;c.strokeStyle='#E9EBDD';poly(c,e,1);c.fillStyle='#8D9691';c.fill();if(q>.02)c.stroke();poly(c,e,1-.34*q);c.fillStyle='#5A6661';c.fill();c.save();c.clip();c.fillStyle='#7B8781';c.beginPath();c.ellipse(e.x-e.r*.3,e.y-e.r*.34,e.r*.6,e.r*.46,-.5,0,7);c.fill();c.restore()}
  if(dry>0){c.strokeStyle='#7A6A4C';c.lineWidth=2.4;c.globalAlpha=dry*.8;c.beginPath();for(const [x,y,dx,dy] of [[120,0,1,1],[640,520,-.6,-1],[900,190,-1,.4]]){let a=x,b=y;c.moveTo(a,b);C.reseed(x+7);for(let i=0;i<9*dry;i++){a+=dx*24+rr(-13,13);b+=dy*24+rr(-13,13);c.lineTo(a,b)}}c.stroke();c.globalAlpha=1}
  /* strength, without a scale: damp and dry side by side */
  const H=290,x=826,y=440;c.fillStyle='rgb(255 255 255/.94)';c.beginPath();c.roundRect(x-52,y-H-52,104,H+100,14);c.fill();c.fillStyle=INK;c.font='700 17px "Noto Sans",Arial,sans-serif';c.textAlign='center';c.fillText('Strength',x,y-H-26);c.fillStyle='#DDE3DC';c.beginPath();c.roundRect(x-17,y-H,34,H,8);c.fill();
  const st=clamp((q-.16)/.84)*.94,h=st*H;c.save();c.beginPath();c.roundRect(x-17,y-H,34,H,8);c.clip();c.fillStyle=s.sd>.5?'#C4672F':'#2F665C';c.fillRect(x-17,y-h,34,h);c.restore();if(s.sd>.5){const w=clamp((done(v,0)-.16)/.84)*.94*H;c.strokeStyle='#2F665C';c.lineWidth=3;c.setLineDash([6,4]);c.beginPath();c.moveTo(x-26,y-w);c.lineTo(x+26,y-w);c.stroke();c.setLineDash([])}
  c.fillStyle=INK;c.font='600 14px "Noto Sans",Arial,sans-serif';c.fillText(s.sd>.5?'Left to dry':'Kept damp',x,y+28)}
};
})();
