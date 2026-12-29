/* A test cylinder in a press, shared by every drawn scene that shows one: window.__obBreak.
   at(t, k)   where one test is, t seconds in. k holds the moments, in seconds: start (the platen leaves the top), touch (it meets the
              cylinder), peak (the most load), rest (the load is gone) and clear (the platen is back up). Returns
              down 0..1 the platen, load 0..1, hair 0..1 fine cracks, open 0..1 the break, fall: seconds since the peak
   art(w, h)  the cracks, drawn over a cylinder w either side of its middle and h tall, standing on 0,0
   draw(e, s) shows state s on the element art() made
   trace(x, y, w, h, t, k)  the load drawn against time, as a path
   The platen touches first, the load climbs, fine cracks appear in the last third, it peaks, the cylinder cracks and the load falls
   away, and only then does the platen lift. The ends stay flat, the cracks are uneven and run down or across on a slant, a little
   of the face comes off at the top edge, and the cylinder keeps its height and shape. That is how cylinders commonly fail (ASTM C39
   shows six patterns). It is an illustration, never a record of one of our tests. */
(()=>{
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*(3-2*p)},f=n=>+n.toFixed(2),mix=(a,b,p)=>a+(b-a)*p;
const load=(t,k)=>t<=k.touch?0:t<k.peak?.04*clamp((t-k.touch)/.12)+.96*clamp((t-k.touch)/(k.peak-k.touch))**1.2:1-.42*ease((t-k.peak)/((k.rest-k.peak)*.3))-.58*ease((t-k.peak-(k.rest-k.peak)*.25)/((k.rest-k.peak)*.75));
const at=(t,k)=>({down:ease((t-k.start)/(k.touch-k.start))*(1-ease((t-k.rest)/(k.clear-k.rest))),load:load(t,k),hair:t<k.peak?clamp((load(t,k)-.66)/.34):1,open:t<=k.peak?0:1-(1-clamp((t-k.peak)/.28))**3,fall:t-k.peak});
const trace=(x,y,w,h,t,k)=>{const n=30,to=clamp((t-k.touch)/(k.rest-k.touch));let d=`M${x} ${y}`;for(let i=1;i<=n;i++){const p=Math.min(i/n,to);d+=`L${f(x+w*p)} ${f(y-h*load(k.touch+p*(k.rest-k.touch),k))}`;if(p>=to)break}return d};

/* on a cylinder 8 either side and 32 tall. Each crack: its points, and how far it opens at each */
const FOOT=.3,ROUGH=[
 [[[2.4,-26.8],[1.1,-23.6],[2.3,-20.2],[.7,-17.4],[1.9,-13.6],[.9,-10.4],[2.5,-6.6],[1.5,-2.8],[2,FOOT]],[.5,.8,.6,1,.75,.95,.6,.7,.45]],
 [[[.8,-17.6],[-1.4,-16.2],[-2.3,-13.3],[-4.5,-11.8],[-5.1,-8.2],[-6.6,-6.6],[-7.9,-3.4]],[.6,.5,.75,.5,.6,.4,.3]],
 [[[5.4,-22.8],[4.7,-19],[5.8,-15.4],[5,-11.6],[5.7,-8]],[.35,.3,.35,.2,0]],
 [[[-4.5,-29.6],[-5,-26],[-4.1,-22.7],[-4.8,-19.6]],[.3,.35,.2,0]]];
/* a small kink between every two points, so the lines look torn, not drawn */
const RUN=ROUGH.map(([p,w],n)=>[p.flatMap((q,i)=>{const b=p[i+1];if(!b)return[q];const k=.42*Math.sin(i*2.9+n*1.7+1),x=b[0]-q[0],y=b[1]-q[1],l=Math.hypot(x,y),m=.38+.2*Math.abs(Math.sin(i*4.1+n));return[q,[q[0]+x*m-y/l*k,q[1]+y*m+x/l*k]]}),w.flatMap((v,i)=>i<w.length-1?[v,(v+w[i+1])/2*(i%2?.7:1.15)]:[v])]);
const line=p=>p.map((q,i)=>`${i?'L':'M'}${f(q[0])} ${f(q[1])}`).join('');
const gap=([p,w],o)=>{const L=[],R=[];p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],n=Math.hypot(x,y),k=w[i]*o*.62;L.push([q[0]-y/n*k,q[1]+x/n*k]);R.unshift([q[0]+y/n*k,q[1]-x/n*k])});return[...L,...R].map((q,i)=>`${i?'L':'M'}${f(q[0])} ${f(q[1])}`).join('')+'z'};
const SPALL='M1.500 -29.500Q5 -30 8 -32V-24.100L7.300 -23.800L6.800 -22.500L6 -22.900L5.400 -24.300L4.500 -23.900L4 -24.900L3 -25.200L2.400 -26.800L1.900 -27.500z',SLIVER='M-8 -20.500L-6.900 -18.800L-7.200 -15L-6.500 -11.600L-8 -9z';
const BIT=[[5.4,-27,11.2,1.25,140],[6.6,-25.4,12.900,.8,-200],[4.2,-26,9.600,.55,90],[7,-28,14,.45,260],[-7.4,-14,-10.6,.7,-120]];
const art=(w=8,h=32)=>`<g class="ob-break" transform="scale(${f(w/8)} ${f(h/32)})"><g class="bk-gone" style="display:none"><path d="${SLIVER}" fill="#4B534E"/><path class="bk-sliver" d="${SLIVER}" fill="#A5ADA5"/><path d="${SPALL}" fill="#858D85"/><path d="M1.500 -29.500Q5 -30 8 -32V-30.200Q5 -28.300 2.200 -28z" fill="#5E6761"/><path d="M4 -27.300l1.300 -.5l.8 .9l-1 .9zM6.300 -25.700l1 -.3l.5 .9l-.9 .6zM6.300 -28.700l.9 -.3l.3 .8l-.8 .4z" fill="#B9B5A6"/></g>${RUN.map(r=>`<path class="bk-hair" d="${line(r[0])}" fill="none" stroke="#39423D" stroke-width=".36" stroke-linejoin="round" pathLength="1" style="display:none"/>`).join('')}${RUN.map(()=>'<path class="bk-gap" fill="#2B332F" style="display:none"/>').join('')}${BIT.map(b=>`<path class="bk-bit" d="M${f(-1.3*b[3])} ${f(.5*b[3])}L${f(-.6*b[3])} ${f(-1*b[3])}L${f(.9*b[3])} ${f(-.8*b[3])}L${f(1.4*b[3])} ${f(.5*b[3])}z" fill="#949C94" stroke="#6B746E" stroke-width=".25" style="display:none"/>`).join('')}</g>`;
const show=(e,on)=>{const v=on?'':'none';if(e.style.display!==v)e.style.display=v;return on};
function draw(e,s){
 const m=e.bk||(e.bk={gone:e.querySelector('.bk-gone'),sliver:e.querySelector('.bk-sliver'),hair:[...e.querySelectorAll('.bk-hair')],gap:[...e.querySelectorAll('.bk-gap')],bit:[...e.querySelectorAll('.bk-bit')]}),key=`${f(s.hair)} ${f(s.open)} ${f(clamp(s.fall,0,1))}`;
 if(m.key===key)return;m.key=key;
 /* the long crack starts first; the others follow */
 m.hair.forEach((h,i)=>{const p=clamp((s.hair-[0,.35,.15,.5][i])/.5);if(show(h,p>0))h.style.strokeDasharray=p<1?`${f(p)} 2`:'none'});
 m.gap.forEach((g,i)=>{if(show(g,s.open>0))g.setAttribute('d',gap(RUN[i],s.open))});
 if(show(m.gone,s.open>0))m.sliver.setAttribute('transform',`translate(${f(-.75*s.open)} ${f(.3*s.open)})`);
 m.bit.forEach((b,i)=>{const[x,y,X,k,r]=BIT[i],u=clamp((s.fall-.03*i)/.36);if(show(b,s.fall>0))b.setAttribute('transform',`translate(${f(mix(x,X,Math.min(1,u*1.15)))} ${f(mix(y,1-.5*k,u*u))}) rotate(${f(r*(u<1?u-1:0))})`)})}
window.__obBreak={at,art,draw,trace,find:r=>r.querySelector('.ob-break')};
})();
