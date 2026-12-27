/* Lesson 3, "Spot the danger": six things that need attention on one site. What each one means is worded after OSHA and NIOSH. */
(()=>{
const C=window.__obCourse;if(!C)return;const {K,PAL,G,INK,LIME,f,times,rr,at,fir,back,turf,person,stand,truck,forms,words,say,wheel}=C;
C.reseed(47);
const saw=`<path d="M-4 -6L-30 -22" stroke="#26302D" stroke-width="6" stroke-linecap="round"/><path d="M-10 -20h26v13h-26z" fill="#D65A40"/><circle class="oo-blade" cx="16" cy="-6" r="13" fill="${G('steel')}" stroke="#59645F" stroke-width="1.5" stroke-dasharray="4 3"/>`;
const pole=x=>`<path d="M${x-4} 402V74h8V402z" fill="${G('wood')}"/><path d="M${x-34} 92h68v7h-68z" fill="${PAL.wood[2]}"/>${[-28,28].map(d=>`<path d="M${x+d-3} 82h6v11h-6z" fill="#BFE3E6"/>`).join('')}`;
C.scenes.hazards={W:900,H:520,
 spots:[[112,432],[286,424],[452,404],[650,386],[632,122],[826,392]],
 cams:[[130,410,400],[300,390,400],[470,360,430],[650,350,400],[620,180,460],[800,370,380]],
 art:()=>`${back(900,330)}${fir(24,344,130,1)}${fir(232,340,92,0)}${fir(870,342,120,1)}${pole(720)}${pole(1010)}<path d="M-60 84Q330 128 692 84M748 84Q850 108 982 84M-60 88Q330 134 748 86" stroke="#26302D" stroke-width="2.2" fill="none"/>
<g>${at(560,414,1,`<path d="M-26 -20H60V-10H-26z" fill="#26302D"/>${wheel(-8,14)}${wheel(44,14)}<path d="M-24 -46H22V-20H-24z" fill="${G('white')}"/><path d="M30 -58h22q8 0 11 9l5 14v15h-38z" fill="${G('paint')}"/><path d="M44 -54h7l7 17h-14z" fill="#BFE3E6"/><path d="M-20 -10l-22 10h12zM26 -10l20 10h-12z" fill="#59645F"/>`)}
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M556 368L574 214L640 134L760 210" stroke="#7E4826" stroke-width="13"/><path d="M556 368L574 214L640 134L760 210" stroke="#D9925E" stroke-width="7"/></g><g fill="#3B4643"><circle cx="574" cy="214" r="8"/><circle cx="640" cy="134" r="8"/><circle cx="556" cy="368" r="9"/></g><path id="oo-hose" fill="none" stroke="#26302D" stroke-width="8" stroke-linecap="round"/></g>
<g id="oo-arc" stroke="#F5D25C" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M640 126l-6 -9l9 -3l-5 -9"/><path d="M652 126l8 -7l-3 -7l9 -4"/></g>
${at(24,462,1,forms(180,`<path d="M20 -8q30 -12 60 0t70 -6M44 -26q28 -10 56 0t54 -4" stroke="#DDE2DC" stroke-width="2" fill="none" opacity=".7"/>`))}${person('h1',112,446,.92,{...C.LOOK.mason,boots:'boot',glove:'',glasses:0})}<g id="oo-fl"></g>
${at(238,444,1,`<path d="M-8 0H112L132 -26H14z" fill="#B7BDB6"/><path d="M-8 0H112V8H-8z" fill="#8D9590"/><path d="M52 -4L62 -24" stroke="#3B4643" stroke-width="2.4"/>`)}${person('h2',250,446,.92,{...C.LOOK.hand,boots:'boot'})}${at(302,436,1,saw)}<g id="oo-dust">${times(16,i=>`<circle r="${f(rr(9,20))}" fill="#E9E2D0"/>`)}</g>
<g id="oo-tr">${at(522,452,1.3,truck('h'))}</g>${person('h3',372,456,.92,{...C.LOOK.boss},-1)}
${at(612,448,1,`<path d="M0 0H92L112 -20H18z" fill="#A9B1AB"/><path d="M0 0H92V12H0z" fill="#8D9590"/>${times(8,i=>`<path d="M${12+i*11.500} -8V-74" stroke="#8A4B2C" stroke-width="4.600" stroke-linecap="round"/><path d="M${11+i*11.5} -10V-72" stroke="#D08A5E" stroke-width="1.400"/>`)}<path d="M8 -36H100M8 -56H100" stroke="#8A4B2C" stroke-width="3"/>`)}
${person('h5',824,462,.98,'newbie',-1)}${person('h6',752,460,.98,'driver')}<g id="oo-q">${say(806,280,38,words(0,-21,20,'?',INK),1)}</g>${turf(-10,900,500,1.1)}`,
 tick(t,s,$,one){stand('h1',{hip:[-6,-38],lean:34+2*Math.sin(t*1.8),head:-14,hf:[46+8*Math.sin(t*1.8),-10],hb:[20,-6],ff:[16,-2],fb:[-44,0]});
  stand('h2',{hip:[0,-74],lean:26,head:8,hf:[46+Math.sin(t*30)*.8,-34],hb:[30,-36],ff:[18,0],fb:[-20,-2]});
  one('.oo-blade').setAttribute('transform',`rotate(${f(t*700%360)} 16 -6)`);
  [...$('oo-dust').children].forEach((c,i)=>{const p=(t*.32+i/16)%1;c.setAttribute('cx',f(318+p*70+16*Math.sin(i*2.1)));c.setAttribute('cy',f(430-p*96-10*Math.cos(i*1.7)));c.setAttribute('opacity',f(9*Math.sin(Math.PI*p)*.6)/10)});
  const b=6*Math.sin(t*1.1);$('oo-tr').setAttribute('transform',`translate(${f(-6+b)} 0)`);stand('h3',{head:8+3*Math.sin(t),lean:3,hf:[20,-96],hb:[14,-92]});
  stand('h5',{head:-4+3*Math.sin(t*1.3),hf:[24,-116+3*Math.sin(t*2)],hb:[-6,-74]});stand('h6',{head:2*Math.sin(t*1.3+1),hf:[24,-90],hb:[-8,-72]});
  $('oo-q').setAttribute('transform',`translate(0 ${f(2*Math.sin(t*2))})`);$('oo-arc').setAttribute('opacity',Math.sin(t*9)>.2?1:.25);
  $('oo-hose').setAttribute('d',`M760 210Q${f(768+4*Math.sin(t))} 270 ${f(760+8*Math.sin(t))} 330`)}
};
})();
