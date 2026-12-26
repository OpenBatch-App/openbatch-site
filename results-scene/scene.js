/* Home, "Phase I at a glance": six reported results, each with a small drawing that plays once when it comes into view.
   The figures roll into place with NumberFlow (vendor/). Words, figures, asterisks and evidence labels come from
   OB.phase1.kpis in src/js/data.js and are in the page without this script. Every drawing is a function of p, from 0 to 1,
   and p=1 is the finished picture, shown at once when the device asks for reduced motion.
   Drawn to scale: the strength bars and the volume range. Not to scale: the bend, the shrinkage and the road. A dashed
   outline marks a figure under review. When a record is settled, update data.js and the dashed outlines here. */
(()=>{
const root=document.getElementById('homeKpis');if(!root)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const f=n=>Math.round(n*10)/10,clamp=v=>Math.max(0,Math.min(1,v)),part=(p,a,b)=>clamp((p-a)/(b-a)),ease=p=>1-Math.pow(1-p,3),soft=p=>p*p*(3-2*p),times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const LIME='#BDEB73',CON='#D9D8CF',PALE='#F1F3EE',WOOD='#C49A62',INK='#182523';
const text=(x,y,t,o='')=>`<text x="${f(x)}" y="${f(y)}" ${o}>${t}</text>`;

const DRAW={
/* a road seen from the near end, poured from the far end towards you, then broomed and jointed */
area:{ms:3400,box:'0 0 480 250',draw(p){
 const H=62,N=256,Y=z=>H+(N-H)/(1+z),X=(y,s)=>240+s*(y-H)/(N-H)*212,far=16,z=far*Math.pow(1-soft(part(p,0,.72)),2.2),y1=Y(z),y0=Y(far),fin=part(p,.6,1);
 const quad=(a,b,k=1)=>`M${f(X(a,-k))} ${f(a)}L${f(X(a,k))} ${f(a)}L${f(X(b,k))} ${f(b)}L${f(X(b,-k))} ${f(b)}z`;
 const tree=(x,h)=>`<path d="M${x} ${H+3-h}l${f(h*.2)} ${f(h*.42)}h${f(-h*.09)}l${f(h*.17)} ${f(h*.5)}h${f(-h*.56)}l${f(h*.17)} ${f(-h*.5)}h${f(-h*.09)}z"/>`;
 const lines=times(46,i=>{const y=Y(far*Math.pow(i/46,2.2));return y<=y1&&y>y0?`M${f(X(y,-.985))} ${f(y)}H${f(X(y,.985))}`:''});
 return`<g fill="#5E8F45" opacity=".55">${[[18,26],[42,32],[70,24],[104,30],[136,22],[166,27],[314,24],[342,31],[376,25],[404,33],[436,26],[462,30]].map(t=>tree(...t)).join('')}</g>
 <path d="M0 ${H+2}H480V250H0z" fill="#9CCB5B"/><path d="${quad(y0,N)}" fill="#7C8F66"/>
 <path d="${times(60,i=>{const y=Y(far*Math.pow(((i*37)%60)/60,2)),x=X(y,((i*53)%100)/50-1);return`M${f(x)} ${f(y)}h${f(1+(y-H)/50)}`})}" stroke="#5F7050" stroke-width="2" stroke-linecap="round"/>
 <path d="${quad(y0,y1)}" fill="${CON}"/><path d="${lines}" stroke="#A9AAA0" stroke-width="1" opacity="${f(fin)}"/>
 <path d="${times(6,i=>{const y=Y([.32,.8,1.6,3,5.6,10][i]);return y<y1?`M${f(X(y,-1))} ${f(y)}H${f(X(y,1))}`:''})}" stroke="#6F736B" stroke-width="2" opacity="${f(fin)}"/>
 ${z>.004?`<path d="${quad(Math.max(y0,y1-(y1-H)*.09),y1)}" fill="#8F938A"/>`:''}
 <path d="M${f(X(y0,-1.02))} ${f(y0)}L${f(X(N,-1.02))} ${N}M${f(X(y0,1.02))} ${f(y0)}L${f(X(N,1.02))} ${N}" stroke="${WOOD}" stroke-width="6"/>`}},
/* two bars to scale from zero, against the study target */
strength:{ms:2600,box:'0 0 620 150',draw(p){
 const X=v=>84+v/4400*520,bar=(y,v,name,q)=>{const x=X(v*ease(q)),x0=X(0);return`${text(0,y+27,name,'class="rz-t"')}<path d="M${x0} ${y}H${X(4400)}v40H${x0}z" fill="#0D2E27"/>
  <path d="M${x0} ${y}H${f(x)}v40H${x0}z" fill="${v>=4000?LIME:CON}"/><path d="${times(16,i=>{const gx=x0+14+i*31+(i%3)*5;return gx<x-6?`M${gx} ${y+9+(i*13)%24}h3`:''})}" stroke="${INK}" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>
  <path d="M${x0+1} ${y+1}H${f(Math.max(x0+1,x-1))}v38H${x0+1}z" fill="none" stroke="#123B32" stroke-width="2" stroke-dasharray="6 5"/>`},t=X(4000);
 return bar(38,3110,'28 days',part(p,0,.62))+bar(92,4050,'59 days',part(p,.2,.95))+`<path d="M${f(t)} 28V140" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 5"/>`+text(t+8,18,'4,000 psi study target','class="rz-t" text-anchor="end"')}},
/* a beam on two supports, pressed at its third points until it cracks */
flexure:{ms:2800,box:'0 0 300 130',draw(p){
 const d=16*(1-ease(part(p,0,.3))),s=9*soft(part(p,.3,.82)),c=ease(part(p,.8,.95)),y=54,h=24,at=x=>s*(1-Math.pow((x-150)/90,2));
 const edge=(y0,b)=>`Q150 ${f(y0+2*s)} ${b} ${f(y0)}`,ly=at(120)*.9-d;
 return`<path d="M0 108H300V130H0z" fill="#0F474B"/><path d="M60 80l13 28H47zM240 80l13 28h-26z" fill="${LIME}"/>
 <path d="M34 ${y}${edge(y,266)}V${y+h}${`Q150 ${f(y+h+2*s)} 34 ${y+h}`}z" fill="${CON}"/><path d="M54 ${y+10}h3M92 ${f(y+12+s*.6)}h3M128 ${f(y+8+s*.9)}h3M176 ${f(y+14+s*.9)}h3M214 ${f(y+9+s*.5)}h3M244 ${y+15}h3" stroke="#8F938A" stroke-width="3" stroke-linecap="round"/>
 <path d="M151 ${f(y+h+s)}l-3 -6 4 -6 -2 -5" fill="none" stroke="#7A2F12" stroke-width="2.4" stroke-linejoin="round" pathLength="1" stroke-dasharray="${f(c*100)/100} 2"${c?'':' opacity="0"'}/>
 <g transform="translate(0 ${f(ly)})" fill="${PALE}"><path d="M141 0h18v26h-18zM104 24h92v12h-92zM114 36h12v${y-36}h-12zM174 36h12v${y-36}h-12z"/></g>`}},
/* a prism shortens inside its original outline */
shrinkage:{ms:2800,box:'0 0 300 130',draw(p){
 const s=8*soft(part(p,.15,.85)),a=52+s,b=230-s,n=-60+100*soft(part(p,.15,.85)),q=part(p,.1,.3);
 return`<path d="M0 96H300V130H0z" fill="#1E3A63"/><path d="M${f(a)} 46H${f(b)}V86H${f(a)}z" fill="${CON}"/><path d="M${f(a)} 46l10 -9H${f(b+10)}l-10 9zM${f(b)} 46l10 -9v40l-10 9z" fill="#B9BCB3"/><path d="M70 60h3M98 74h3M126 56h3M150 70h3M178 60h3M200 76h3" stroke="#8F938A" stroke-width="3" stroke-linecap="round"/>
 <path d="M52 46l10 -9H240v40l-10 9H52z" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="5 4"/>
 <path d="M18 62h22m-7 -6l7 6 -7 6" fill="none" stroke="${LIME}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${f(q)}"/>
 <path d="M240 62h12" stroke="${PALE}" stroke-width="4"/><circle cx="268" cy="62" r="18" fill="${PALE}"/><circle cx="268" cy="62" r="14" fill="none" stroke="#52635D" stroke-width="2" stroke-dasharray="1.5 5.8"/><path d="M268 62V51" stroke="#B15A26" stroke-width="2.6" stroke-linecap="round" transform="rotate(${f(n)} 268 62)"/><circle cx="268" cy="62" r="2.6" fill="${INK}"/>
 ${text(52,117,'Movement enlarged','class="rz-t"')}`}},
/* the reported range and the figure the dimensions imply, on one scale */
volume:{ms:2400,box:'0 0 300 130',draw(p){
 const X=v=>28+(v-25)*49,w=26+2*ease(part(p,0,.6)),m=ease(part(p,.55,.9));
 return`<path d="M${X(26)} 52H${f(X(w))}V88H${X(26)}z" fill="${CON}"/><path d="M${X(26)+1} 53H${f(Math.max(X(26)+1,X(w)-1))}V87H${X(26)+1}z" fill="none" stroke="#7A3516" stroke-width="2" stroke-dasharray="6 5"/>
 <path d="M18 88H284" stroke="${PALE}" stroke-width="2.5"/>${times(6,i=>`<path d="M${X(25+i)} 88v7" stroke="${PALE}" stroke-width="2.5"/>`+text(X(25+i),113,25+i,'class="rz-t" text-anchor="middle"'))}
 <g opacity="${f(m)}"><path d="M${f(X(28.7))} ${f(38+50*(1-m))}V88" stroke="${LIME}" stroke-width="3" stroke-dasharray="6 4"/>${text(X(28.7),28,'28.7 implied','class="rz-t" text-anchor="middle" style="fill:#fff"')}</g>`}},
/* a magnifier passes over a broomed surface */
cracks:{ms:3600,box:'0 0 300 130',draw(p){
 const q=soft(p),x=44+q*180,y=66+Math.sin(q*Math.PI*2.5)*20,L=st=>times(Math.ceil(170/st)+1,i=>`M-10 ${f(-10+i*st)}L310 ${f(-26+i*st)}`);
 return`<defs><clipPath id="rzLens"><circle cx="${f(x)}" cy="${f(y)}" r="27"/></clipPath></defs><path d="M0 0H300V130H0z" fill="#CFCFC5"/><path d="${L(6)}" stroke="#B4B5AA" stroke-width="1.6"/><path d="M196 0V130" stroke="#85897F" stroke-width="3"/>
 <path d="M${f(x+19)} ${f(y+19)}l22 22" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><g clip-path="url(#rzLens)"><path d="M0 0H300V130H0z" fill="#E8E7DF"/><g transform="translate(${f(-x)} ${f(-y)}) scale(2)"><path d="${L(6)}" stroke="#BDBEB3" stroke-width="1.6"/><path d="M196 -20V150" stroke="#85897F" stroke-width="3"/></g></g><circle cx="${f(x)}" cy="${f(y)}" r="27" fill="none" stroke="#123B32" stroke-width="6"/>`}}
};

/* figures: the rolling copy lies over the plain text, which keeps its place and stays readable to screen readers */

const nums=[];
root.querySelectorAll('.rz-c').forEach(card=>card.querySelectorAll('b').forEach(b=>{const t=b.firstChild;if(!t||t.nodeType!==3)return;
 const bits=t.data.split(/(\d[\d,.]*)/);if(bits.length<3)return;
 t.replaceWith(...bits.filter(Boolean).map(x=>{if(!/^\d/.test(x))return x;const s=document.createElement('span');s.textContent=x;const v=+x.replace(/,/g,'');if(v)nums.push({card,s,v,d:(x.split('.')[1]||'').length});return s}))}));
const roll=n=>{if(!customElements.get('number-flow')||n.busy)return;n.busy=true;
 const e=document.createElement('number-flow');e.setAttribute('aria-hidden','true');e.format={minimumFractionDigits:n.d,maximumFractionDigits:n.d};
 e.transformTiming=e.spinTiming={duration:1500,easing:'cubic-bezier(.16,1,.3,1)'};e.opacityTiming={duration:400,easing:'ease-out'};
 n.s.classList.add('rz-roll');n.s.append(e);const end=()=>{n.busy=false;e.remove();n.s.classList.remove('rz-roll')};
 e.update(0);requestAnimationFrame(()=>requestAnimationFrame(()=>e.update(n.v)));setTimeout(end,1750)};

const cards=[...root.querySelectorAll('.rz-c')].map(el=>{const d=DRAW[el.dataset.pic],svg=el.querySelector('.rz-pic');svg.setAttribute('viewBox',d.box);
 const o={el,raf:0,show:p=>{svg.innerHTML=d.draw(p)}};
 o.play=()=>{cancelAnimationFrame(o.raf);const t0=performance.now(),step=t=>{const p=clamp((t-t0)/d.ms);o.show(p);if(p<1)o.raf=requestAnimationFrame(step);else o.raf=0};o.show(0);o.raf=requestAnimationFrame(step)};
 o.show(1);return o});
if(!('IntersectionObserver' in window))return;
const again=document.getElementById('rzAgain'),start=o=>{o.play();nums.filter(n=>n.card===o.el).forEach(roll)};
/* a drawing waits at its first frame only while it is still below the screen */
const io=new IntersectionObserver(es=>es.forEach(e=>{const o=cards.find(c=>c.el===e.target);if(!e.isIntersecting||o.seen)return;o.seen=true;io.unobserve(o.el);if(!reduce.matches)start(o)}),{threshold:.35});
if(!reduce.matches){cards.forEach(o=>{if(o.el.getBoundingClientRect().top>innerHeight)o.show(0)});import(here+'vendor/number-flow.min.js').catch(()=>{});if(again)again.hidden=false}
cards.forEach(o=>{io.observe(o.el);o.el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&o.seen&&!o.raf&&!reduce.matches)o.play()})});
if(again)again.addEventListener('click',()=>cards.forEach(start));
reduce.addEventListener('change',()=>{if(again)again.hidden=reduce.matches;if(reduce.matches)cards.forEach(o=>{cancelAnimationFrame(o.raf);o.raf=0;o.show(1)})});
addEventListener('beforeprint',()=>cards.forEach(o=>{cancelAnimationFrame(o.raf);o.raf=0;o.show(1)}));
})();
