/* Washington rules page, "What the law asks for, and when": a public building that grows with the slider. One floor stands for 10,000
   square feet, so the two reporting sizes in the law are lines a visitor can watch the building pass.
   The sizes and dates come from the three cards below the picture. Change both together, and check them against RCW 39.116. */
import{K,PAL,G,FIG,figure,place,GY,TAU,INK,LIME,f,mix,clamp,ease,span,times,show,at,words,own,defs,find,people,stand,land,turf,fir,truck,reduce,clock,anime,tween}from'./kit.js';
const P='yr',W=1320,BX=574,BW=178,BD=26,FH=16,B0=364,TOP=n=>B0-n*FH;

/* one storey, origin at its bottom left corner */
const floor=`<path d="M0 0V${-FH}H${BW}V0z" fill="#E4E6DC"/><path d="M${BW} 0V${-FH}l${BD} -7V-7z" fill="#A3AFA8"/>${times(8,i=>`<path d="M${7+i*21.4} -13h14v9h-14z" fill="url(#hs-pane)"/>`)}${times(2,i=>`<path d="M${BW+4+i*11} ${-14.4-i*3}l7 -1.9v8.4l-7 1.9z" fill="#7FA0A0"/>`)}<path d="M0 -.8H${BW}" stroke="#B3BCB2" stroke-width="1.6"/>`;
const roof=`<path d="M0 0l${BD} -7H${BW+BD}l${-BD} 7z" fill="#F4F5EC"/>${times(5,i=>`<path d="M${16+i*36} -2v-17" stroke="#6C7976" stroke-width="3"/>`)}<path d="M16 -17H160" stroke="#6C7976" stroke-width="2.4"/><path d="M96 -4h34v-16h-34z" fill="${G('steel')}"/>`;
const line=(n,a,b,id)=>`<g id="hs-${id}"><path d="M552 ${TOP(n)}H800" stroke="#fff" stroke-width="5" opacity=".55"/><path d="M552 ${TOP(n)}H800" stroke="${INK}" stroke-width="2.4" stroke-dasharray="7 5"/><rect id="hs-${id}b" x="410" y="${TOP(n)-23}" width="144" height="46" rx="6" fill="${INK}"/><rect x="412.5" y="${TOP(n)-20.5}" width="139" height="41" rx="4" fill="none" stroke="${LIME}" stroke-width="1.3" opacity=".75"/>${words(482,TOP(n)-4,13,a,'#fff',1)}${words(482,TOP(n)+13,12,b,LIME,1)}</g>`;
const doc=(i,t,art)=>`<g id="hs-doc${i}"><path d="M-31 -39h66v82h-66z" fill="#0E2F28" opacity=".16"/><path d="M-33 -42h66v82h-66z" fill="#FDFCF6" stroke="#B4C2BA"/><path d="M-33 -42h66v19h-66z" fill="${INK}"/>${words(0,-28.6,10.4,t,'#fff',1)}${art}</g>`;
const bars=times(4,i=>`<path d="M-25 ${-12+i*12}h${[44,32,48,24][i]}" stroke="${i%2?'#7FA947':'#2F665C'}" stroke-width="5" stroke-linecap="round"/>`);
const sheet=`<path d="M-24 -13h48M-24 -5h36" stroke="#B4C2BA" stroke-width="3" stroke-linecap="round"/><path d="M-24 6h20v24h-20zM4 6h20v24H4z" fill="#CFE0D6"/><path d="M-24 18h20M4 18h20" stroke="#2F665C" stroke-width="2"/>`;
const pin=`<path d="M-26 -14h52v46h-52z" fill="#CFE0D6"/><path d="M-26 16Q-8 0 4 12T26 2" fill="none" stroke="#8FB0AC" stroke-width="3"/><path d="M0 22Q-13 6 -11 -2A11 11 0 0 1 11 -2Q13 6 0 22z" fill="#C2543B"/><circle cy="-1" r="4.4" fill="#fff"/>`;
/* the college next door */
const hall=`<path d="M40 372L330 364L352 374H46z" fill="url(#hs-cast)"/><path d="M60 250H310V366H60z" fill="#C98F6C"/><path d="M310 250l16 -7v116l-16 7z" fill="#9A6748"/><path d="M52 250l22 -18H318l12 11l-14 7z" fill="#5B4636"/>${times(6,i=>i===2||i===3?'':`<path d="M${74+i*39} 268h24v30h-24zM${74+i*39} 314h24v30h-24z" fill="url(#hs-pane)" stroke="#F3E2D2" stroke-width="3"/>`)}<path d="M138 252L185 216L232 252z" fill="#EFE3D3"/><path d="M144 252H226V262H144z" fill="#EFE3D3"/>${times(4,i=>`<path d="M${149+i*22} 262h7v98h-7z" fill="#F6EEE2"/>`)}<path d="M172 306h26v58h-26z" fill="#22322E"/><path d="M136 360h98v7h-98z" fill="#D8CDBB"/>${words(185,248,11,'College',INK,1)}`;
const art=`${land(W,83,[[26,110],[372,96],[1010,120],[1046,88],[1292,130]],-60)}
<path d="M-60 372Q500 360 1400 372V398Q500 386 -60 398z" fill="#8D8673" opacity=".5"/>${hall}
<path d="M${BX-14} ${B0+4}L${BX+BW+70} ${B0-6}L${BX+BW+96} ${B0+4}H${BX-10}z" fill="url(#hs-cast)"/>${times(15,i=>`<g id="hs-f${i}">${floor}</g>`)}<g id="hs-roof">${roof}</g>
${line(10,'Over 100,000 sq ft','since July 1, 2025','la')}${line(5,'Over 50,000 sq ft','from July 1, 2027','lb')}
${fir(392,371,54,0)}${fir(1000,376,70,1)}<g transform="translate(1160 392) scale(1.15)">${truck(0)}</g>
${doc(0,'Quantities',bars)}${doc(1,'EPD',sheet)}${doc(2,'Location',pin)}
${figure('ra',-1,{hat:1,skin:'s3',top:'navy',sleeve:'navy',pants:'khaki',cut:'long',hair:'#2A1C14'})}${figure('rb',-1,{hat:1,glove:'glove',belt:1,skin:'s5',beard:1,pants:'denim',hair:'#7A4A2A'})}${turf(-40,W+40,421,1.15,5)}`;

export function start(root){
 const view=root.querySelector('.yd-view'),svg=view.querySelector('svg'),bar=root.querySelector('input[type=range]'),out=root.querySelector('output'),cards=[...root.querySelectorAll('.pp-who>li')];
 svg.innerHTML=`<defs>${defs(P)}</defs>`+own(P,art);const el=find(svg,P);people(el,['ra','rb']);
 FIG.ra.el.tool.innerHTML='<path d="M-20 -26h25v32h-25z" fill="#437778"/><path d="M-18 -23h21v27h-21z" fill="#fff"/><path d="M-15 -16h15M-15 -11h15M-15 -6h10" stroke="#8FA097" stroke-width="1.6"/>';
 const S={T:0,n:3},D=[0,0,0].map(()=>({v:0}));let shape=3.3,run=null,last=-1,said='';
 function draw(){const T=S.T,n=S.n,w=(s,o=0)=>Math.sin(TAU*T/s+o);
  for(let i=0;i<15;i++){const v=clamp(n-i),e=el['f'+i];show(e,v>.01);if(v>.01)e.setAttribute('transform',`translate(${BX} ${f(B0-i*FH)}) scale(1 ${v.toFixed(3)})`)}
  at(el.roof,BX,TOP(n));el.lab.setAttribute('fill',n>10?'#2F665C':INK);el.lbb.setAttribute('fill',n>5?'#2F665C':INK);
  D.forEach((d,i)=>{const e=el['doc'+i];show(e,d.v>.01);at(e,mix(880,shape>2.4?848+i*72:806+i*46,ease(d.v)),mix(300,188+3*w(3.4,i),ease(d.v)),Math.max(.01,d.v))});
  const u=D[0].v,h=[866,mix(318,302,u)+.8*w(3)];place(FIG.ra.el.tool,h[0]+4,h[1]+4,0);stand('ra',900,{head:mix(0,-7,u)+2*w(4),lean:-2,hf:[h[0]+4,h[1]+3],hb:[h[0]+10,h[1]+8]});
  stand('rb',990,{head:mix(-6,-3,clamp(n/15))+2*w(3.4,2),lean:-1,hf:[974,mix(332,322,.5+.5*w(2.6))],hb:[986,336]});el.spin0.setAttribute('transform',`translate(${f(T*13%24)} 0)`);
  const wide=shape>2.4,vh=wide?W/shape:396,vw=wide?W:vh*shape,cx=wide?W/2:clamp(664,vw/2,W-vw/2);svg.setAttribute('viewBox',`${f(cx-vw/2)} ${f(442-vh)} ${f(vw)} ${f(vh)}`)}
 /* what the slider says, and which card it lights. "Over" means over: exactly 50,000 or 100,000 is not */
 function say(){const k=Math.round(S.n*10),r=k>100?2:k>50?1:0,t=`${k},000 square feet: `+['smaller than both reporting sizes','reporting starts with new contracts on July 1, 2027','reporting is already required on new contracts'][r];
  if(t!==said){said=out.textContent=t;bar.setAttribute('aria-valuetext',t)}bar.style.setProperty('--at',`${f((k-10)/1.4)}%`);cards.forEach((c,i)=>c.classList.toggle('on',i===0||i===(r===2?1:r===1?2:9)));
  if(r!==last){last=r;D.forEach((d,i)=>{d.a?.pause?.();d.a=tween(d,{v:r?1:0},{duration:r?650:300,delay:r?i*140:0,ease:r?'outBack':'inCubic',onUpdate:draw})})}}
 const c=clock(view,d=>{S.T+=d},draw);
 const go=(v,ms)=>{run?.pause?.();run=tween(S,{n:v/10},{duration:ms,onUpdate(){bar.value=Math.round(S.n*10);say();draw()}})};
 bar.disabled=false;let touched=false;bar.addEventListener('input',()=>{touched=true;run?.pause?.();S.n=bar.value/10;say();draw();c.wake()});
 S.n=reduce.matches?12:3;bar.value=S.n*10;say();
 new ResizeObserver(()=>{const a=view.clientWidth,b=view.clientHeight;if(a&&b){shape=a/b;draw()}}).observe(view);
 /* it grows once by itself, so the lines explain themselves */
 if(!reduce.matches)new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();anime.then(()=>{if(!touched&&!c.held)go(120,5200)})},{threshold:.55}).observe(view);
 root.classList.add('js');window.__obRules={S,set:v=>{touched=true;run?.pause?.();S.n=v/10;bar.value=v;say();draw()},clock:c}}
