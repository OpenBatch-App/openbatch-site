/* Lesson 10, "Meet the people on one job". */
(()=>{
const C=window.__obCourse;if(!C)return;const {K,PAL,G,INK,LIME,f,times,rr,at,fir,back,turf,person,stand,truck,batchPlant,forms,cone,paper,words,wheel}=C;
C.reseed(29);
C.scenes.people={W:900,H:520,ring:1,
 spots:[[70,316],[212,316],[352,412],[494,310],[640,316],[520,414],[732,414],[856,414]],
 cams:[[120,290,360],[230,290,360],[330,380,400],[500,280,360],[640,280,360],[540,390,380],[720,390,380],[790,390,380]],
 art:()=>`${back(900,322)}${fir(300,338,96,1)}${fir(876,340,130,0)}
${at(94,352,.86,batchPlant)}${at(212,352,1,`<path d="M-44 -104H52V0H-44z" fill="${G('white')}"/><path d="M-50 -112H58V-102H-50z" fill="${INK}"/><path d="M-36 -92H44V-32H-36z" fill="#CFE6E6" stroke="#fff" stroke-width="4"/>`)}<clipPath id="oo-win"><path d="M178 262H254V318H178z"/></clipPath><g clip-path="url(#oo-win)">${person('q2',206,392,.86,'office')}</g><path d="M176 318H256V326H176z" fill="${G('wood')}"/><path d="M232 296h22v18h-22z" fill="#1B2825"/>
${at(500,352,1,`<path d="M-96 -20H52V-9H-96z" fill="#26302D"/>${wheel(-76,13)}${wheel(-48,13)}${wheel(30,13)}<path d="M-92 -44H4V-20H-92z" fill="${G('white')}"/><path d="M14 -60h24q8 0 11 10l5 14v16H14z" fill="${G('paint')}"/><path d="M28 -56h8l7 17h-15z" fill="#BFE3E6"/><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M-70 -44L-46 -196L62 -240L130 -128" stroke="#2F665C" stroke-width="11"/><path d="M-70 -44L-46 -196L62 -240L130 -128" stroke="#8DBDB2" stroke-width="5"/></g><circle cx="-46" cy="-196" r="7" fill="#22322E"/><circle cx="62" cy="-240" r="7" fill="#22322E"/>`)}<path id="oo-hs" stroke="#26302D" stroke-width="7" fill="none" stroke-linecap="round"/>
${person('q1',64,356,.78,'hand')}${person('q4',494,358,.78,'driver',-1)}<g id="oo-rc"><path d="M-9 -5H9V6H-9z" fill="#D65A40"/><path d="M-4 -5v-6M4 -5v-6" stroke="#26302D" stroke-width="2.4"/></g>${person('q5',640,360,.8,'boss')}<path d="M-20 392H920V400H-20z" fill="#7D735F" opacity=".3"/>
${at(262,470,1.22,truck('q'))}${person('q3',368,484,.98,{...C.LOOK.driver,skin:'s4',hair:'#17110E',sleeve:'navy'})}
${at(530,498,1,forms(130,'<path d="M30 -12q30 -9 60 0M52 -28q30 -8 56 0" stroke="#E9EDE8" stroke-width="2" fill="none" opacity=".7"/>'))}${person('q6',500,482,.98,'mason')}<g id="oo-fl"></g>
${at(778,490,1,`<path d="M-26 0H40L48 -10H-16z" fill="#C9A46C"/><path d="M-26 0H40V5H-26z" fill="#8F6638"/>${at(-2,-4,.9,cone)}${at(26,-4,.8,K.cylinder())}`)}${person('q7',726,484,.98,'tech')}${person('q8',862,488,.98,'engineer',-1)}<g id="oo-dw"><path d="M-22 -16H22V14H-22z" fill="#EAF1F6" stroke="${INK}" stroke-width="1.6"/><path d="M-16 8V-8H6V8zM6 0H16M-16 -2H-6" stroke="#437778" stroke-width="1.6" fill="none"/></g>${turf(-10,900,508,1.2)}`,
 tick(t,s,$,one){const w=(p,o=0)=>Math.sin(6.28*t/p+o);stand('q1',{hf:[24,-116+3*w(3)],head:-8});stand('q2',{hf:[24,-104],hb:[8,-128],head:5+3*w(4),lean:5});stand('q3',{hf:[22,-126+5*w(1.4)],head:-3});
  stand('q4',{hf:[20,-88],hb:[16,-86],head:-12+3*w(5)});$('oo-rc').setAttribute('transform',`translate(${494-17} ${358-68})`);stand('q5',{hf:[30,-108+2*w(2.6)],hb:[-4,-74],head:2*w(4)});
  const g=w(3.6);stand('q6',{hip:[-2,-74],lean:20+4*g,head:6,hf:[40+8*g,-52],hb:[20+8*g,-60],ff:[15,-2],fb:[-18,0]});$('oo-fl').innerHTML=`<path d="M${f(518+8*g)} 422L${f(572+8*g)} 476" stroke="#6C7976" stroke-width="4" stroke-linecap="round"/><path d="M${f(556+8*g)} 480h34l5 -7h-34z" fill="#D5DCDA" stroke="#6C7976"/>`;
  stand('q7',{hf:[36,-56],hb:[26,-54],lean:16,head:10+2*w(3),hip:[0,-76]});stand('q8',{hf:[22,-94],hb:[16,-88],head:12+3*w(5),lean:3});$('oo-dw').setAttribute('transform','translate(836 394) rotate(-6)');
  $('oo-hs').setAttribute('d',`M630 224Q${f(636+4*w(4))} 300 ${f(628+6*w(4,1))} 372`)}
};
})();
