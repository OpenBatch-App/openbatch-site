/* Lesson 11, "Where does most of it come from?": three stages. The bars rise only after a guess, to the industry-average ranges in
   the NRMCA industry-average EPD, Version 4 (2026): solid to the low end, striped to the high end. */
(()=>{
const C=window.__obCourse;if(!C)return;const {K,PAL,G,INK,LIME,f,ease,times,rr,at,fir,back,turf,person,stand,truck,tanker,batchPlant,silo,words,stone,puff}=C;
C.reseed(61);const X=[150,450,750],PX=2.5,BASE=318;
C.scenes.carbon={W:900,H:520,guess:1,cams:null,
 art:()=>`<defs><pattern id="oo-hat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H9V9H0z" fill="#E9B08D"/><path d="M0 0H4.5V9H0z" fill="#C4672F"/></pattern></defs>${back(900,396)}
<g id="oo-bars">${X.map((x,i)=>`<path d="M${x-58} 60H${x+58}V${BASE}H${x-58}z" fill="#fff" opacity=".4"/><rect id="oo-hi${i}" x="${x-58}" width="116" fill="url(#oo-hat)"/><rect id="oo-lo${i}" x="${x-58}" width="116" fill="#C4672F"/><path d="M${x-66} ${BASE}H${x+66}" stroke="${INK}" stroke-width="4"/><g id="oo-tx${i}"><rect x="${x-62}" y="-36" width="124" height="32" rx="6" fill="${INK}"/>${words(x,-13,18,['78 to 93.5%','5 to 15.5%','1.5 to 6.5%'][i])}</g>`).join('')}</g>
<g id="oo-cl">${X.map((x,i)=>`<g class="oo-cq">${puff(x,190,34,'#fff',.92)}${words(x,206,34,'?',INK)}</g>`).join('')}</g>
${at(150,470,.78,`<path d="M-150 0V-70L-110 -74L-96 -40L-60 -36L-46 0z" fill="#C9B68E"/><path d="M-150 -44L-100 -46L-96 -40L-150 -36z" fill="#A8946B"/>${stone(-40,-10,12,['#EFE6D0','#D8CAA9','#B7A580'])}${stone(-18,-6,9,['#EFE6D0','#D8CAA9','#B7A580'])}<path d="M-4 0V-150H36V0" fill="none" stroke="#4E5C57" stroke-width="6"/>${times(3,i=>`<path d="M${2+(i%2)*12} ${-140+i*42}h20l-6 20l-4 10l-4 -10z" fill="${G('steel')}"/>`)}<path d="M36 -56L150 -36V-8L36 -26z" fill="${G('steel')}"/><path d="M70 -52h9v32h-9zM116 -44h9v32h-9z" fill="#59645F"/><path d="M64 -20h20l4 20H60zM110 -14h20l4 14h-28z" fill="#8D9590"/>`)}
<path d="M320 474H590V482H320z" fill="#646B66"/><g id="oo-tr2">${at(470,474,.86,tanker)}</g>${at(750,474,.72,batchPlant)}${at(745,474,.84,truck('c'))}${turf(0,900,506,1.1)}`,
 tick(t,s,$,one,all){const k=s.done?(s.still?1:ease((s.p-.15)/1.5)):0;
  X.forEach((x,i)=>{const lo=C.items[i][2]*PX*k,hi=C.items[i][3]*PX*k;$('oo-lo'+i).setAttribute('y',f(BASE-lo));$('oo-lo'+i).setAttribute('height',f(lo));$('oo-hi'+i).setAttribute('y',f(BASE-hi));$('oo-hi'+i).setAttribute('height',f(Math.max(0,hi-lo)));$('oo-tx'+i).setAttribute('transform',`translate(0 ${f(BASE-hi-4)})`)});
  $('oo-bars').setAttribute('opacity',s.done?1:0);$('oo-cl').setAttribute('opacity',s.done?0:1);all('.oo-cq').forEach((c,i)=>c.setAttribute('transform',`translate(0 ${f(7*Math.sin(t*1.3+i*2))})`));
  $('oo-tr2').setAttribute('transform',`translate(${f(22*Math.sin(t*.7))} 0)`);all('.oo-drum').forEach(d=>d.setAttribute('transform',`translate(${f(t*14%24)} 0)`))}
};
})();
