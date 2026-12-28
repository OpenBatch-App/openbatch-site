/* Lesson 11, "Where does most of it come from?": a cement plant, the haul and the ready-mix plant. The bars rise only after a guess, to the
   industry-average ranges in the NRMCA industry-average EPD, Version 4 (2026): solid to the low end, striped to the high end. */
(()=>{
const C=window.__obCourse;if(!C)return;const {INK,f,ease,times,rnd,rr,at,words,puff,fine:F}=C,{P,Ln,R,U,fir,shrub,tuft,rock}=F;
const X=[150,450,750],PX=2.5,BASE=306;
/* a cement plant: the quarry face, the preheater tower, the kiln on its piers and the clinker silos */
const cement=`${P('M-146 0H150L166 8H-150z','#3A2E1C','opacity=".18"')}${P('M-150 0V-74L-122 -80L-112 -54L-92 -56L-84 -28L-66 -30L-58 0z','#D9CBA4')}${P('M-112 -54L-92 -56L-84 -28L-90 -28L-98 -50zM-84 -28L-66 -30L-58 0H-64L-72 -24zM-150 -74L-122 -80L-112 -54L-118 -54L-127 -73L-150 -68z','#B59F72')}${Ln('M-146 -50L-122 -52M-146 -28L-100 -30M-138 -12H-78','#C2AE80',1.500)}${rock(-52,-3,5,0)}${rock(-44,-2,3.500,1)}
${R(-20,-122,46,122,'#E9ECE6')}${times(5,i=>R(-23,-122+i*24,52,3.600,'#59645F')).concat(times(3,i=>R(-21+i*21,-122,3.600,122,'#6C7F78')))}${[[-9,-112],[9,-88],[-9,-64],[9,-40]].map(([x,y])=>P(`M${x-7} ${y}H${x+7}V${y+9}L${x+1.500} ${y+20}H${x-1.500}L${x-7} ${y+9}z`,U('steelh'))).join('')}${R(-26,-128,58,6,'#2F665C')}${R(34,-140,8,140,U('silo'))}${R(34,-140,8,8,'#C2543B')}
${[62,98].map(x=>P(`M${x-6} 0L${x-4} -26H${x+6}L${x+8} 0z`,'#98A19A')).join('')}${at(24,-44,1,`<g transform="rotate(6)">${R(0,-9,104,18,U('steelv'))}${[24,60,92].map(x=>R(x,-11,6,22,'#59645F')).join('')}${R(100,-10,8,20,'#C2543B')}</g>`)}${P('M124 -42H142V0H124z','#C9CFC8')}${P('M134 -42H142V0H134z','#8F9A93')}${P('M121 -46H145V-41H121z','#2F665C')}`;
const wagon=x=>at(x,0,1,`${P('M0 -34H62L54 -9H8z',U('red'))}${P('M0 -34H62V-30H0z','#F0A083')}${P('M6 -34Q18 -43 31 -42T56 -34z','#D9CBA4')}${[14,24,34,44].map(a=>Ln(`M${a} -29L${a+(a<31?2:-2)} -10`,'#7E2F20',1,'opacity=".5"')).join('')}${R(2,-9,58,3,'#33403C')}${[12,20,42,50].map(a=>`<circle cx="${a}" cy="-4.500" r="4.500" fill="#24332F"/><circle cx="${a}" cy="-4.500" r="1.800" fill="#AEB6AE"/>`).join('')}`);
C.scenes.carbon={W:900,H:520,guess:1,cams:null,
 defs:F.defs,
 art:()=>{C.reseed(61);return`<defs><pattern id="oo-hat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H9V9H0z" fill="#F0C2A6"/><path d="M0 0H4.500V9H0z" fill="#C2543B"/></pattern></defs>${at(0,20,1,F.vista(900))}
<g id="oo-stm">${[0,1,2].map(()=>puff(0,0,7,'#fff',1)).join('')}</g>
<g id="oo-bars">${X.map((x,i)=>`<path d="M${x-58} 60H${x+58}V${BASE}H${x-58}z" fill="#FBF8EC" opacity=".55"/><rect id="oo-hi${i}" x="${x-58}" width="116" fill="url(#oo-hat)"/><rect id="oo-lo${i}" x="${x-58}" width="116" fill="#C2543B"/><path d="M${x-66} ${BASE}H${x+66}" stroke="${INK}" stroke-width="4"/><g id="oo-tx${i}"><rect x="${x-62}" y="-34" width="124" height="30" rx="6" fill="${INK}"/>${words(x,-13,18,['78 to 93.5%','5 to 15.5%','1.5 to 6.5%'][i])}</g>`).join('')}</g>
<g id="oo-cl">${X.map((x,i)=>`<g class="oo-cq">${puff(x,190,34,'#fff',.94)}${words(x,206,34,'?',INK)}</g>`).join('')}</g>
${times(14,i=>fir(20+i*66+rr(-14,14),rr(378,386),rr(26,44),i%2))}${times(9,i=>shrub(40+i*104+rr(-20,20),rr(388,394),rr(5,9),[0,2,0][i%3]))}
${P('M-20 404Q300 394 560 398T920 396V900H-20z',U('dirt'))}${Ln('M-20 407Q300 397 560 401T920 399','#EBDDB8',3,'opacity=".8"')}${times(90,()=>{const y=rr(408,456);return`<ellipse cx="${f(rr(0,900))}" cy="${f(y)}" rx="${f(rr(.8,1.700))}" ry="${f(rr(.5,.9))}" fill="${['#A08A62','#EFE3C2','#8E7A56'][Math.floor(rnd()*3)]}" opacity=".7"/>`})}
${at(150,450,.96,cement)}
${P('M312 436H596L604 446H304z','#A79A7C')}${times(24,i=>R(314+i*12,437,5,4,'#735230'))}${Ln('M306 436H602','#59645F',2.400)}${[320,386,452].map(x=>at(x,436,1,wagon(0))).join('')}${Ln('M380 429H388M446 429H454M512 429H522','#24332F',2.600)}${at(520,436,1,`${P('M0 -10V-32H46V-46H72V-32L78 -26V-10z',U('grn'))}${P('M50 -42H68V-31H50z',U('glass'))}${P('M0 -32H46V-28H0z','#8DBDB2')}${Ln('M8 -26V-14M16 -26V-14M24 -26V-14M32 -26V-14','#14352E',1.400)}${P('M8 -38H14V-32H8z','#33433F')}${R(-2,-11,82,4,'#33403C')}${[10,20,58,68].map(a=>`<circle cx="${a}" cy="-4.500" r="4.500" fill="#24332F"/><circle cx="${a}" cy="-4.500" r="1.800" fill="#AEB6AE"/>`).join('')}`)}
${at(712,450,.375,F.plantBack)}${at(712,452,.375,F.mixerTruck('c'))}${at(712,450,.375,F.plantFront)}
${P('M-20 464H920V498H-20z',U('road'))}${P('M-20 464H920V466.500H-20zM-20 497H920V500H-20z','#C9CFC4')}${Ln('M-10 481H920','#F3E3B4',2.200,'stroke-dasharray="22 18"')}<g id="oo-tr2">${at(0,490,.46,F.powderTanker)}</g>${times(60,()=>tuft(rr(-10,900),rr(507,519),rr(1.200,2),['#8FA867','#7A9657','#A3B67A'][Math.floor(rnd()*3)]))}`},
 tick(t,s,$,one,all){const k=s.done?(s.still?1:ease((s.p-.15)/1.5)):0;
  X.forEach((x,i)=>{const lo=C.items[i][2]*PX*k,hi=C.items[i][3]*PX*k;$('oo-lo'+i).setAttribute('y',f(BASE-lo));$('oo-lo'+i).setAttribute('height',f(lo));$('oo-hi'+i).setAttribute('y',f(BASE-hi));$('oo-hi'+i).setAttribute('height',f(Math.max(0,hi-lo)));$('oo-tx'+i).setAttribute('transform',`translate(0 ${f(BASE-hi-4)})`)});
  $('oo-bars').setAttribute('opacity',s.done?1:0);$('oo-cl').setAttribute('opacity',s.done?0:1);all('.oo-cq').forEach((c,i)=>c.setAttribute('transform',`translate(0 ${f(6*Math.sin(t*1.3+i*2))})`));
  /* the tanker drives the whole road, from the cement plant's side to the ready-mix plant's, and leaves at the edge */
  const x=s.still?410:-210+(t*58+560)%1330;$('oo-tr2').setAttribute('transform',`translate(${f(x)} 0)`);all('#oo-tr2 .oo-wh').forEach(w=>w.setAttribute('transform',`rotate(${f(s.still?0:x/9*57.3%360)})`));
  one('.oo-spin').setAttribute('transform',`translate(${f(-(t*14%44))} 0)`);
  [...$('oo-stm').children].forEach((c,i)=>{const p=s.still?.2+i*.25:(t*.16+i/3)%1;c.setAttribute('transform',`translate(${f(187+22*p)} ${f(312-34*p)}) scale(${(.45+p*.9).toFixed(3)})`);c.setAttribute('opacity',f(9*Math.min(p*5,1)*(1-p))/10)})}
};
})();
