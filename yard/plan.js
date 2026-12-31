/* Why OpenBatch, "From design intent to field performance": one jobsite drawn twice, as the design team draws it and as the crew builds it.
   Dragging the handle, or the arrow keys, wipes between them. The slider is img-comparison-slider 8.0.7 (MIT, https://github.com/sneas/img-comparison-slider),
   unmodified in vendor/ apart from the source map line. Both drawings use the same coordinates and the same people: on the drawing they are flat
   shapes of the figures that are moving on site, so the two always line up. The numbers match the list under the picture.
   Illustration only: not a real building, plan or result, so the drawing carries no dimensions. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,ease,span,times,own,defs,find,people,stand,land,turf,random,slabBase,forms,floatArt,reduce,clock}from'./kit.js';
import'./vendor/img-comparison-slider.js';
const P='yq',W=1200,X0=150,X1=1010,SF=396,SB=330,SD=56,LN='#CFE6DC',HAT={hat:1,glove:'glove'},wave=(T,s,o=0)=>Math.sin(TAU*T/s+o),IDS=['qa','qb','qc','qd'];
const JOINT=[293,436,579],SPOT=[[516,366],[604,366],[760,366],[1077,366]];
const mark=(dark)=>SPOT.map(([x,y],i)=>`<g transform="translate(${x} ${y+62})"><path d="M0 -14V-58" stroke="${dark?LIME:INK}" stroke-width="2.5"/><circle cy="-60" r="4" fill="${dark?LIME:INK}"/><g class="d2f-n"><circle r="15" fill="${dark?LIME:INK}"/><text y="6" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="17" fill="${dark?INK:'#fff'}">${i+1}</text></g></g>`).join('');

/* ---------- on site ---------- */
const{rnd,rr}=random(73);
const house=`<path d="M196 322L640 316L700 324H210z" fill="url(#hs-cast)"/><path d="M210 206H470V322H210z" fill="#E9E4D3"/>${times(9,i=>`<path d="M210 ${218+i*12}H470" stroke="#CFC8B2" stroke-width="1.2"/>`)}<path d="M470 236H640V322H470z" fill="${G('wood')}"/>${times(16,i=>`<path d="M${480+i*10} 236V322" stroke="${PAL.wood[2]}" stroke-opacity=".45" stroke-width="1.2"/>`)}
<path d="M196 206L340 150L484 206z" fill="#3E566E"/><path d="M196 206L340 150L484 206" fill="none" stroke="#27394A" stroke-width="5" stroke-linejoin="round"/><path d="M462 228H656V238H462z" fill="#27394A"/>
${[[232,234,64,50],[400,234,48,50],[560,256,58,42]].map(([x,y,w,h])=>`<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="url(#hs-sky)"/><path d="M${x} ${y+h}l${w*.5} ${-h*.9}h${w*.24}l${-w*.5} ${h*.9}z" fill="#fff" opacity=".35"/><path d="M${x} ${y}h${w}v${h}h${-w}zM${x+w/2} ${y}v${h}" fill="none" stroke="#fff" stroke-width="4"/>`).join('')}<path d="M322 240H372V322H322z" fill="#2F665C"/><path d="M330 248h34v28h-34z" fill="#CFE0D6"/><circle cx="363" cy="288" r="3" fill="#F3D6A8"/><path d="M496 256h38v66h-38z" fill="#2F665C"/>`;
const broom=times(190,()=>{const u=rnd(),x=rr(X0+4,560),y=SF-(SF-SB)*u;return`<path d="M${f(x+SD*u)} ${f(y)}l${f(3+u*2)} -7" stroke="${rnd()<.5?'#fff':'#7F8883'}" stroke-opacity=".32" stroke-width=".9"/>`});
const cyl=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${K.cylinder()}</g>`;
const tableX=1052,site=`${land(W,91,[[22,130],[60,96],[104,118],[704,104],[748,80],[1140,126],[1176,92]])}${house}
${slabBase(X0,X1,SF,SB,SD,17)}<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#AEB6B0"/>${broom}<path id="hs-wet" fill="#8E9893"/><path id="hs-sheen" fill="none" stroke="#EEF3EE" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
${JOINT.map(x=>`<path d="M${x} ${SF}L${x+SD} ${SB}" stroke="#737C77" stroke-width="2.4"/><path d="M${x+2.4} ${SF}L${x+SD+2.4} ${SB}" stroke="#fff" stroke-opacity=".45"/>`).join('')}${forms(X0,X1,SF,SB,SD)}<g id="hs-flt"></g>
<path d="M${tableX-30} 402L1190 398L1196 405H${tableX-24}z" fill="url(#hs-cast)"/><path d="M${tableX-14} 352h8v50h-8zM${tableX+84} 352h8v50h-8z" fill="${PAL.wood[1]}"/><path d="M${tableX-24} 344h126v10h-126z" fill="${G('wood')}"/>${cyl(tableX,344,1.15)}${cyl(tableX+25,344,1.15)}${cyl(tableX+50,344,1.15)}
<g id="hs-crew">${figure('qa',1,{skin:'s5',hat:1,top:'teal',sleeve:'teal',pants:'pants',cut:'long',glasses:1,hair:'#4A2C1A'})}${figure('qb',-1,{...HAT,skin:'s3',sleeve:'navy',belt:1,boots:'rubber',pants:'denim',hair:'#2A1C14'})}${figure('qc',1,{...HAT,glove:0,skin:'s4',pants:'navy',beard:1,hair:'#15100E'})}</g>${turf(-20,W+20,440,1.2,5)}${mark(0)}`;

/* ---------- on the drawing ---------- */
const hatch=times(26,i=>`<path d="M${X0+i*33.08} ${SF+15}l12 -15" />`),paper=`<defs><pattern id="hs-gr" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${LN}" stroke-opacity=".12"/></pattern><pattern id="hs-gR" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="${LN}" stroke-opacity=".2"/></pattern>
<filter id="hs-flat" x="-10%" y="-10%" width="120%" height="120%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="6" intercept="-3"/></feComponentTransfer><feFlood flood-color="#4F8274"/><feComposite in2="a" operator="in" result="body"/><feMorphology in="a" operator="dilate" radius="1.1" result="b"/><feFlood flood-color="${LN}"/><feComposite in2="b" operator="in"/><feComposite in="body" operator="over"/><feMerge><feMergeNode/></feMerge></filter></defs>
<path d="M-300 -160H1500V760H-300z" fill="${INK}"/><path d="M-300 -160H1500V760H-300z" fill="url(#hs-gr)"/><path d="M-300 -160H1500V760H-300z" fill="url(#hs-gR)"/>
<g fill="none" stroke="${LN}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M-300 322H${1500}" stroke-width="1.4" stroke-dasharray="18 6 4 6"/>
<path d="M210 206V322H640V238M470 206V322" stroke-width="2.6"/><path d="M196 206L340 150L484 206zM462 228H656V238H462z" stroke-width="3.2"/>${times(9,i=>`<path d="M212 ${218+i*12}H468" stroke-width=".7" opacity=".55"/>`)}${times(16,i=>`<path d="M${480+i*10} 238V322" stroke-width=".7" opacity=".55"/>`)}
<g fill="${INK}"><path d="M232 234h64v50h-64zM264 234v50M400 234h48v50h-48zM424 234v50M560 256h58v42h-58zM589 256v42M322 240H372V322H322zM330 248h34v28h-34zM496 256h38v66h-38z"/></g>
<g stroke-width="1.3" stroke="${LIME}"><path d="M196 128H656M196 118v20M656 118v20M340 118v20"/><path d="M191 133l10 -10M335 133l10 -10M651 133l10 -10"/><path d="M196 142V200M656 142V222" stroke-dasharray="4 5" opacity=".6"/><path d=""/></g>
<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" stroke-width="3" fill="${INK}"/><path d="M${X0} ${SF}V${SF+15}H${X1}V${SF}M${X1} ${SF+15}L${X1+SD} ${SB+13}V${SB}" stroke-width="2.6"/><g stroke-width="1" opacity=".8">${hatch}</g>
${JOINT.map(x=>`<path d="M${x} ${SF}L${x+SD} ${SB}" stroke="${LIME}" stroke-width="2.4" stroke-dasharray="9 6"/>`).join('')}${[722,866].map(x=>`<path d="M${x} ${SF}L${x+SD} ${SB}" stroke="${LIME}" stroke-width="2.4" stroke-dasharray="9 6"/>`).join('')}
${[[40,110],[90,78],[724,92],[1160,104]].map(([x,h])=>`<path d="M${x} 326V${326-h}M${x} ${326-h}L${x-h*.24} 318H${x+h*.24}z" stroke-width="1.5"/><path d="M${x-h*.1} ${326-h*.55}L${x} ${326-h*.7}L${x+h*.1} ${326-h*.55}M${x-h*.17} ${326-h*.3}L${x} ${326-h*.5}L${x+h*.17} ${326-h*.3}" stroke-width="1"/>`).join('')}
<path d="M${tableX-24} 344h126v10h-126zM${tableX-14} 354v48M${tableX+90} 354v48"/>${[0,25,50].map(d=>`<path d="M${tableX+d-8.6} 344v-34h17.2v34M${tableX+d-8.6} 310q8.6 5 17.2 0q-8.6 -5 -17.2 0" stroke-width="1.7"/>`).join('')}</g>
<use href="#hs-crew" filter="url(#hs-flat)"/>${mark(1)}`;

export function start(view){
 const box=view.querySelector('img-comparison-slider'),[plan,real]=box.querySelectorAll('svg');
 real.innerHTML=`<defs>${defs(P)}</defs>`+own(P,site);plan.innerHTML=own(P,paper);const e=find(real,P);people(e,IDS.slice(0,3));let T=0,used=false;
 function draw(){const t=reduce.matches?2.2:T;
  /* the mason floats the last panels: the blade goes out over the fresh concrete and comes back */
  const m=.5-.5*Math.cos(TAU*t/5),b=[mix(872,722,m),mix(384,362,m)],h=[mix(938,914,m),mix(314,306,m)],g=[h[0]+20,h[1]-8];
  e.wet.setAttribute('d',`M${579} ${SF}H${X1}L${X1+SD} ${SB}H${579+SD}z`);e.sheen.setAttribute('d',times(7,i=>{const x=640+i*52+4*wave(t,6,i),y=344+(i*23)%44;return`M${f(x)} ${y}q22 -6 44 0`}));
  e.flt.innerHTML=own(P,floatArt([g[0]+12,g[1]-5],b));pose('qb',{hip:[mix(968,954,m),312],lean:mix(-4,-12,m),head:2,hf:h,hb:g,ff:[950,GY+8],fb:[978,GY+6]});
  /* the architect holds the drawing up against the job; the engineer checks the cylinders */
  const k=.5+.5*wave(t,7);FIG.qa.el.tool.innerHTML='<path d="M-6 -30h50v36h-50z" fill="#FDFCF6" stroke="#8FA097" stroke-width="1.4"/><path d="M2 -2V-14L16 -23L30 -14V-2zM12 -2v-9h8v9" fill="none" stroke="#123B32" stroke-width="1.7"/><path d="M34 -24h6M34 -18h6M34 -12h6" stroke="#8FA097" stroke-width="1.6"/>';
  place(FIG.qa.el.tool,128,316-3*k,0);stand('qa',98,{lean:2,head:5-9*k,hf:[126,316-3*k],hb:[122,320-3*k]});
  stand('qc',1016,{lean:4,head:7+2*wave(t,5),hf:[1042,322+2*wave(t,3)],hb:[1012,336]})}
 const size=()=>{const a=view.clientWidth/view.clientHeight,ph=phone.matches,vw=ph?640:Math.min(1200,416*a),vh=vw/a,x=ph?484:600-vw/2;for(const s of[plan,real])s.setAttribute('viewBox',`${f(x)} ${f((ph?560:498)-vh)} ${f(vw)} ${f(vh)}`)},phone=matchMedia('(max-width:620px)');
 new ResizeObserver(size).observe(view);size();
 /* until someone takes the handle, it drifts slowly so it is plain that it moves */
 for(const n of['pointerdown','keydown','touchstart'])box.addEventListener(n,()=>{used=true},{passive:true});
 const say=()=>{const v=Math.round(box.value);box.setAttribute('aria-valuenow',v);box.setAttribute('aria-valuetext',`${v}% drawing, ${100-v}% jobsite`)};box.addEventListener('slide',say);say();
 const c=clock(view,d=>{T+=d;if(!used&&T<9)box.value=50-20*Math.sin(TAU*T/9)},draw);view.classList.add('js');window.__obPlan={seek(t,v){c.hold(true);used=true;T=t;draw();if(v!=null)box.value=v}}}
