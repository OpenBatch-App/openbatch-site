/* Lesson 10, "Meet the people on one job": the plant office with its front wall taken away, the pump, the building and the slab, and the eight
   people who make one pour happen. */
(()=>{
const C=window.__obCourse;if(!C)return;const {K,INK,LIME,f,times,rnd,rr,at,words,fine:F}=C,{P,Ln,R,U,fir,shrub,tuft}=F;
const seg=(d,w)=>Ln(d,'#8F3E27',w)+Ln(d,'#D8694A',w-2.4)+Ln(d,'#F0A083',1,'transform="translate(-.6 -1.2)" opacity=".8"');
const joint=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#24332F"/><circle cx="${x}" cy="${y}" r="${r*.45}" fill="#C9CFC8"/>`;
const screen=(x,y,art)=>`${R(x-15,y-22,30,20,'#24332F','rx="1.500"')}${R(x-13.200,y-20.200,26.400,16.400,'#CFE6E2')}${art}${P(`M${x-2} ${y-2}H${x+2}L${x+4} ${y}H${x-4}z`,'#59645F')}`;
const desk=(x,w)=>`${R(x,-50,w,4,'#DDB37C')}${R(x,-47,w,1.600,'#8A6844')}${[x+3,x+w-7].map(a=>R(a,-46,4,46,'#A2743F')+R(a+2.200,-46,1.800,46,'#735230')).join('')}`;
/* the plant office: floor at 0, 128 high, a batch room on the left and dispatch on the right */
const office=`${P('M-6 0H264L284 9H-2z','#3A2E1C','opacity=".2"')}${R(0,-128,126,128,'#E4EDE6')}${R(126,-128,132,128,'#F6EEDC')}${P('M0 -14H258V0H0z','#B9AE95')}${P('M0 -14H258V-12H0z','#8F866F')}${P('M0 -128H258V-120H0z','#24403A','opacity=".14"')}
${F.win(62,-114,56,36,1,0)}${desk(66,56)}${screen(82,-50,times(3,i=>R(73+i*7,-60-[5,8,3][i],4.500,[5,8,3][i]+3,['#2F665C','#C9962F','#C2543B'][i])))}${screen(108,-50,Ln('M98 -58l5 -5l5 3l8 -7','#C2543B',1.600))}
${R(196,-114,54,40,'#8A6844')}${R(198,-112,50,36,'#FBF8EC')}${R(198,-112,50,7,INK)}${times(4,i=>`<circle cx="203" cy="${-100+i*6.500}" r="1.800" fill="${i<2?'#97BF50':'#E3AE45'}"/>`+Ln(`M208 ${-100+i*6.500}h${[32,22,35,26][i]}`,'#A0A9A2',2))}${desk(196,56)}${screen(214,-50,times(3,i=>R(203.500,-67+i*4.600,[17,12,20][i],2,'#8FBDC0')))}${P('M234 -57H243V-50H234z','#F8F5EA')}
${[[0,1],[123,0],[252,0]].map(([x])=>R(x,-128,6,129,'#E3E1D3')+R(x+3.500,-128,2.500,129,'#AEB6AE')).join('')}${P('M-8 -128L0 -138H266L264 -128z','#2F665C')}${R(-8,-128,272,3.600,'#14352E')}`;
const frame=`${P('M-10 0H230L250 6H-16z','#B79F74')}${[0,54,108,162,210].map(x=>R(x,-124,9,124,'#C6C9C0')+R(x+6,-124,3,124,'#98A19A')).join('')}${[-66,-130].map(y=>R(-8,y,236,9,'#DEDED2')+R(-8,y+6,236,4,'#98A19A')).join('')}${[0,54,108,162,210].map(x=>Ln(`M${x+2} -130V-152M${x+6.500} -130V-152`,'#9C5632',1.600)).join('')}${Ln('M-8 -130V-146H228V-130M50 -146V-130M110 -146V-130M170 -146V-130','#E3AE45',1.300)}`;
const phone=R(-3,-10,6,17,'#24332F','rx="1.600"')+R(-1.800,-8,3.600,11,'#8FBDC0');
const remote=`${P('M-6 -9H17V5H-6z','#D65A40')}${P('M-6 1H17V5H-6z','#8F3E27')}${Ln('M0 -9V-14M10 -9V-14','#24332F',2.200)}<circle cx="0" cy="-15" r="2" fill="#24332F"/><circle cx="10" cy="-15" r="2" fill="#24332F"/>${Ln('M15 -9V-17','#24332F',1.200)}`;
/* the drawing faces the reader, so it is turned back round for someone who looks left */
const sheet=`<g transform="scale(-1 1)">${P('M-20 -28H18V-1H-20z','#EAF1F6',`stroke="${INK}" stroke-width="1.200"`)}${Ln('M-15 -6V-23H-1V-15H12V-6zM-1 -15V-6M-10 -23V-18H-15','#437778',1.500)}${P('M-20 -28H-17V-1H-20z','#B8CBD6')}</g>`;
C.scenes.people={W:900,H:520,ring:1,
 spots:[[52,300],[172,300],[340,428],[590,318],[752,318],[452,428],[676,448],[850,428]],
 cams:[[130,286,330],[170,286,330],[300,404,400],[560,290,380],[730,290,360],[480,404,380],[680,404,380],[760,404,380]],
 defs:F.defs,
 art:()=>{C.reseed(101);return`${F.vista(900)}${times(9,i=>fir(300+i*76+rr(-16,16),rr(346,356),rr(40,74),i%2))}${times(8,i=>shrub(300+i*82+rr(-20,20),rr(356,362),rr(6,11),[0,2,0][i%3]))}
${P('M-20 368Q300 356 560 362T920 360V900H-20z',U('dirt'))}${Ln('M-20 371Q300 359 560 365T920 363','#EBDDB8',3,'opacity=".8"')}${times(150,()=>{const y=rr(374,518);return`<ellipse cx="${f(rr(0,900))}" cy="${f(y)}" rx="${f(rr(.8,1.900)*(y-300)/100)}" ry="${f(rr(.5,.9)*(y-300)/100)}" fill="${['#A08A62','#EFE3C2','#8E7A56'][Math.floor(rnd()*3)]}" opacity=".7"/>`})}
${at(118,366,.62,F.plantBack+F.plantFront)}${at(4,374,1,office)}
${F.worker('p1',46,372,.62,{skin:'c',hair:'#1A120E',beard:1,hat:'white',shirt:'navy',pants:'denim',grip:'grip',glove:0})}${F.worker('p2',166,372,.62,{skin:'a',hair:'#8A4F2A',cut:'tie',hat:0,shirt:'rust',pants:'khaki',glove:0,vest:0,grip:'grip',tool:phone})}
${at(652,366,.96,frame)}${at(330,370,.52,F.pumpTruck)}${seg('M472 322L430 176',8)}${seg('M430 176L546 116',7)}${seg('M546 116L640 208',6)}${joint(472,322,7)}${joint(430,176,5)}${joint(546,116,4.500)}${joint(640,208,4)}
${F.worker('p4',588,380,.66,{skin:'b',hair:'#2A1C14',hat:'yellow',shirt:'teal',pants:'denim',vest:'orange',grip:'grip',tool:remote})}${F.worker('p5',752,380,.66,{skin:'d',hair:'#17110E',cut:'tie',hat:'white',shirt:'check',pants:'khaki',radio:1,grip:'grip',tool:R(-3,-10,7,16,'#24332F','rx="1.400"')+Ln('M-1 -10V-19','#24332F',1.600)})}
${at(28,494,.68,F.mixerTruck('p'))}
${at(478,494,1,F.slab(150,40,34,`${P('M0 0H150L184 -40H34z','#B2B9B1')}${P('M80 0H150L184 -40H114z','#98A19A')}${times(26,()=>{const y=-rr(3,37);return`<ellipse cx="${f(rr(86,146)-y*.85)}" cy="${f(y)}" rx="${f(rr(1,3))}" ry="${f(rr(.6,1.300))}" fill="${rnd()<.5?'#7F8983':'#C2C8BF'}"/>`})}${Ln('M20 -10h50M34 -26h54','#fff',1.600,'opacity=".5"')}`))}
<path id="oo-hs" stroke="#24332F" stroke-width="6.500" fill="none" stroke-linecap="round"/><path id="oo-hp" fill="#98A19A"/>
${F.worker('p3',338,498,.86,{skin:'d',hair:'#17110E',beard:1,hat:'yellow',shirt:'cream',pants:'navy',vest:'orange',grip:'grip',tool:F.clip})}
${F.worker('p6',448,500,.86,{skin:'c',hair:'#1A120E',hat:'white',shirt:'navy',pants:'denim',boots:'rubber',grip:'grip'})}<g id="oo-fl"></g>
${at(712,492,.94,`${P('M-20 1H58L64 -10H-12z','#D3A66E')}${P('M-20 1H58V5H-20z','#8A6844')}${at(2,-4,1,F.slumpCone)}${at(34,-4,.86,F.cylinder())}${at(50,-5,.86,F.cylinder())}`)}${F.worker('p7',676,500,.86,{skin:'b',hair:'#6B4526',cut:'tie',hat:'white',shirt:'teal',pants:'grey',glove:'blue',grip:'grip'})}
${F.worker('p8',852,502,.86,{skin:'a',hair:'#9A9C98',hat:'white',shirt:'cream',pants:'navy',grip:'grip',glove:0,tool:sheet},-1)}${times(34,()=>tuft(rr(-10,900),rr(511,519),rr(1.200,2),['#8FA867','#7A9657','#A3B67A'][Math.floor(rnd()*3)]))}`},
 tick(t,s,$,one){const w=(p,o=0)=>Math.sin(6.28*t/p+o),pose=F.pose;
  one('.oo-spin').setAttribute('transform',`translate(${f(-(t*14%44))} 0)`);
  pose('p1',{hf:[33,-88+2*w(1.700)],hb:[29,-88-2*w(1.700)],head:2+3*w(5),lean:2});pose('p2',{hf:[20,-150],rf:-78,hb:[36,-86],rb:6,lean:3,head:-2+3*w(4),tool:[5,-9,12]});
  pose('p3',{hf:[25,-102],hb:[21,-94],head:10+3*w(6),lean:2,tool:[3,0,-8]});pose('p4',{hf:[24,-98],hb:[21,-94],head:-9+3*w(5),tool:[2,-2,0]});
  pose('p5',{hf:[20,-146],rf:-70,hb:[-8,-79],head:3*w(4),lean:1,tool:[3,-6,10]});
  const g=6*w(3.600);pose('p6',{hip:[-3,-84],lean:15+.3*g,head:8,hf:[35+g,-78],hb:[19+g,-92],ff:[14,0],fb:[-17,0]});
  $('oo-fl').innerHTML=`${Ln(`M${f(462+.86*g)} 426L${f(520+.86*g)} 476`,'#8F661C',4.200)}${Ln(`M${f(462+.86*g)} 425L${f(520+.86*g)} 475`,'#E3AE45',2)}${P(`M${f(498+.86*g)} 480H${f(538+.86*g)}L${f(543+.86*g)} 473H${f(503+.86*g)}z`,'#E9ECE6')}${P(`M${f(498+.86*g)} 480H${f(538+.86*g)}V482H${f(498+.86*g)}z`,'#7F8983')}`;
  pose('p7',{hip:[-6,-46],lean:20+w(3),head:8+2*w(4),hf:[39,-26],hb:[34,-32],kf:[24,-42],ff:[22,0],fb:[-34,-4],kb:[-10,-6],tb:70});pose('p8',{hf:[26,-96],hb:[20,-90],head:12+3*w(5),lean:3,tool:[4,2,0]});
  const x=634+3*w(4,1);$('oo-hs').setAttribute('d',`M640 210Q${f(648+3*w(4))} 320 ${f(x)} 436`);$('oo-hp').setAttribute('d',`M${f(x-2.600)} 438Q${f(x-2)} 456 ${f(x-9)} 470H${f(x+10)}Q${f(x+2)} 456 ${f(x+2.600)} 438z`)}
};
})();
