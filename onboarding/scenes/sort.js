/* Lesson 6, "Where did it harden?": a precast plant on the left, a jobsite on the right. Pieces travel to the side they belong on and stay there. */
(()=>{
const C=window.__obCourse;if(!C)return;const {K,PAL,G,INK,LIME,f,mix,ease,times,rr,at,fir,back,turf,person,stand,truck,forms}=C;
C.reseed(41);const c=G('conc');
const pieces=[
 `<path d="M-54 6L-30 -22H58L40 6z" fill="#C9CEC8"/><path d="M-54 6H40V16H-54z" fill="${c}"/><path d="M40 6L58 -22V-12L40 16z" fill="#7F8883"/><path d="M-24 6L-2 -22M8 6L28 -22" stroke="#7F8883" stroke-width="2"/>`,
 `<path d="M-34 -8V20Q0 34 34 20V-8z" fill="${c}"/><path d="M-34 -24V-8Q0 6 34 -8V-24z" fill="#B7BEB8"/><path d="M-20 -48L-34 -24Q0 -10 34 -24L20 -48z" fill="${c}"/><ellipse cy="-48" rx="20" ry="6" fill="#D3D7D1"/><ellipse cy="-48" rx="13" ry="3.6" fill="#26332F"/><path d="M-34 -8Q0 6 34 -8M-34 -24Q0 -10 34 -24" stroke="#5E6661" stroke-width="1.8" fill="none"/>`,
 `<path d="M-52 20V-34H34V20z" fill="${c}"/><path d="M34 20V-34L52 -44V8z" fill="#7F8883"/><path d="M-52 -34L-34 -44H52L34 -34z" fill="#D3D7D1"/>${[-38,-14,10].map(x=>`<circle cx="${x}" cy="-18" r="2.4" fill="#5E6661"/><circle cx="${x}" cy="4" r="2.4" fill="#5E6661"/>`).join('')}${[-44,-26,-8,10,28].map(x=>`<path d="M${x+6} -38v-14" stroke="#8A5A3B" stroke-width="2.4"/>`).join('')}`,
 `<path d="M-72 -20H52L64 -28H-60z" fill="#D3D7D1"/><path d="M-72 -20H52V-11H46L38 -5V5L48 10V18H-68V10L-58 5V-5L-66 -11H-72z" fill="${c}"/><path d="M52 -20L64 -28V9L48 18V10L38 5V-5L46 -11H52z" fill="#7F8883"/>`,
 `<path d="M-64 14L-26 -30H72L52 14z" fill="#CBD0CA"/><path d="M-64 14H52V22H-64z" fill="${c}"/><path d="M-6 14L20 -30M-45 -8H62" stroke="#8C948E" stroke-width="2"/><path d="M52 14L72 -30V-22L52 22z" fill="#7F8883"/>`,
 `<path d="M-50 -24H42V24H-50z" fill="${c}"/><path d="M-50 -24H42V-10H-50z" fill="#fff" opacity=".3"/><ellipse cx="42" rx="13" ry="24" fill="#D3D7D1"/><ellipse cx="42" rx="8.5" ry="16" fill="#26332F"/><ellipse cx="-50" rx="13" ry="24" fill="${c}"/><path d="M-36 -24q-13 24 0 48" stroke="#5E6661" stroke-width="2" fill="none"/>`];
const HOME=[[640,466,.95],[74,446,.92],[806,390,.86],[214,472,1.02],[820,470,.95],[342,436,.86]];
C.scenes.sort={W:900,H:520,bins:[[222,220],[690,220]],
 art:()=>`${back(900,322)}${fir(470,336,104,0)}${fir(446,336,76,1)}
${at(210,352,1,`<path d="M170 0L236 -6L246 5H-180z" fill="url(#hs-cast)"/><path d="M-196 -150H190V0H-196z" fill="${G('white')}"/><path d="M-206 -164H200V-146H-206z" fill="${INK}"/><path d="M-176 -112H120V0H-176z" fill="#22322E"/><path d="M-176 -98H120" stroke="#E0A93E" stroke-width="7"/><path id="oo-hoist" d="M-30 -96V-62" stroke="#B4BFBD" stroke-width="2.4"/><path d="M-44 -104h28v12h-28z" fill="#E0A93E"/>${[-150,-84,30].map((x,i)=>`<path d="M${x} -30H${x+58}V0H${x}z" fill="${G('steel')}"/><path d="M${x+5} -30h48v7h-48z" fill="#A9B1AC"/>`).join('')}<path d="M134 -92h40V-60h-40z" fill="#BFE0E2"/>${K.logo(150,-134,.34,INK)}`)}
${person('s1',120,356,.62,'hand')}${person('s2',262,356,.62,'lab',-1)}
${at(712,352,1,`<path d="M-96 0V-128H-84V0zM84 0V-128H96V0z" fill="${G('wood')}"/><path d="M-104 -138H104V-126H-104z" fill="${G('wood')}"/>${times(7,i=>`<path d="M${-72+i*24} -126V0" stroke="#8A5A3B" stroke-width="3"/>`)}${times(4,i=>`<path d="M-84 ${-104+i*28}H84" stroke="#A56C49" stroke-width="2.4"/>`)}<path d="M-84 -54H84V0H-84z" fill="${G('wood')}"/><path d="M-84 -30H84M-84 -54H84" stroke="#F0CD9A" stroke-width="2"/>`)}
${at(850,356,.74,truck('s'))}${person('s3',596,360,.66,'mason')}${person('s4',650,360,.66,'boss',-1)}<path d="M450 368V520" stroke="#fff" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round" opacity=".8"/>${turf(0,900,508,1.1)}
<g id="oo-hold">${at(450,196,1,`<circle r="86" fill="#fff" opacity=".96"/><circle r="86" fill="none" stroke="${INK}" stroke-width="3"/>`)}</g>${pieces.map((p,i)=>`<g id="oo-pc${i}">${p}</g>`).join('')}`,
 tick(t,s,$){let any=0;pieces.forEach((_,i)=>{const e=$('oo-pc'+i),w=s.placed[i],h=HOME[i];if(w===undefined){const on=s.on===i;any|=on;e.setAttribute('opacity',on?1:0);if(on)e.setAttribute('transform',`translate(450 ${f(206+4*Math.sin(t*1.6))}) scale(1.18)`);return}
   const p=s.still?1:ease(w/.9);e.setAttribute('opacity',1);e.setAttribute('transform',`translate(${f(mix(450,h[0],p))} ${f(mix(206,h[1],p)-70*Math.sin(Math.PI*p))}) scale(${mix(1.18,h[2],p).toFixed(3)})`)});
  $('oo-hold').setAttribute('opacity',any?1:0);$('oo-hoist').setAttribute('d',`M-30 -96V${f(-62+10*Math.sin(t*.8))}`);
  stand('s1',{hf:[20,-96+4*Math.sin(t*2)],lean:4});stand('s2',{hf:[22,-94],hb:[14,-90],head:8});stand('s3',{hip:[-2,-74],lean:18,hf:[36+6*Math.sin(t*1.6),-60],hb:[18,-64]});stand('s4',{hf:[24,-112],head:-3*Math.sin(t)});}
};
})();
