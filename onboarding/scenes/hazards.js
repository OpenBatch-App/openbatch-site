/* Lesson 3, "Spot the danger": six things that need attention on one site. What each one means is worded after OSHA and NIOSH. */
(()=>{
const C=window.__obCourse;if(!C)return;const {INK,f,mix,ease,times,rnd,rr,at,words,say,fine:F}=C,{P,Ln,R,U,lin,fir,shrub,tuft,tree}=F;
/* ---------- the power line ---------- */
const pole=(x,y,h)=>`${P(`M${x} ${y}L${x+90} ${y+10}L${x+100} ${y+14}L${x+4} ${y+4}z`,'#3A2E1C','opacity=".18"')}${P(`M${x-4.6} ${y}L${x-3} ${y-h}H${x+3}L${x+4.6} ${y}z`,'#9A7650')}${P(`M${x+.6} ${y}L${x+.6} ${y-h}H${x+3}L${x+4.6} ${y}z`,'#6E5236')}${R(x-38,y-h+16,76,6,'#8A6844')}${R(x-38,y-h+20,76,2,'#5F4730')}${Ln(`M${x-22} ${y-h+22}L${x} ${y-h+42}L${x+22} ${y-h+22}`,'#6E5236',2)}${[-33,-15,33].map(d=>P(`M${x+d-2.6} ${y-h+16}V${y-h+10}Q${x+d} ${y-h+4} ${x+d+2.6} ${y-h+10}V${y-h+16}z`,'#DCEDE6')+P(`M${x+d-4} ${y-h+13}h8v2h-8z`,'#8FBDC0')).join('')}`;
const wires=[[63,86,827,116],[81,86,845,118],[129,86,893,124]].map(([a,y,b,s])=>Ln(`M-60 ${y-12}Q${f(a*.4-20)} ${y+4} ${a} ${y}Q${(a+b)/2} ${s+12} ${b} ${y}Q930 ${y+3} 980 ${y-6}`,'#33403C',1.7)).join('');
/* ---------- a section of the pump's boom, with the pipe along it ---------- */
const beam=(a,b,w0,w1)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,up=Math.abs(r)>90?-1:1;return`<g transform="translate(${a[0]} ${a[1]}) rotate(${f(r)}) scale(1 ${up})">${P(`M0 ${-w0}H${f(d*.2)}L${f(d)} ${-w1}V${w1}L${f(d*.2)} ${w0}H0z`,'#E07A5A')}${P(`M0 ${w0*.2}H${f(d*.2)}L${f(d)} ${w1*.2}V${w1}L${f(d*.2)} ${w0}H0z`,'#B04A33')}${Ln(`M4 ${-w0-3}L${f(d-4)} ${-w1-3}`,'#C9CFC8',3.4)}${[.3,.62,.9].map(k=>Ln(`M${f(d*k)} ${f(-mix(w0,w1,k)-5)}v6`,'#59645F',2)).join('')}</g>`};
const J=[[709,312],[738,190],[664,108],[544,172]];
const joint=(p,r)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#33433F"/><circle cx="${p[0]}" cy="${p[1]}" r="${f(r*.42)}" fill="#C9CFC8"/>`;
/* ---------- things in people's hands ---------- */
const float=`${P('M-30 5H26Q30 5 30 8.600H-32z','#D9DED6')}${P('M-30 7H30V9H-32z','#7F8983')}${Ln('M-12 5V-1H8V5','#59645F',2.6)}${P('M-16 -5H12Q15 -3.6 12 -1H-16z','#B0824C')}`;
const board=`<g transform="rotate(-14)">${P('M-13 -36H14V2H-13z','#9A7650')}${P('M-10.6 -31H11.600V-1H-10.600z','#FBF8EC')}${P('M-5 -39H6V-33H-5z','#8F9A93')}${times(4,i=>Ln(`M-7 ${-25+i*6}H${[8,4,7,2][i]}`,'#8F9A93',1.4))}</g>`;
const saw=`${P('M-10 -6Q-4 -20 10 -18L24 -14V4H-6z','#E58A50')}${P('M-6 -2H24V6H-6z','#33433F')}${Ln('M-8 -6Q-20 -10 -16 2T-2 6','#33433F',4.6)}${Ln('M4 -18Q8 -30 20 -26L26 -12','#33433F',4)}${P('M20 -10L50 -2V6L20 4z','#8F9A93')}<g transform="translate(52 3)"><circle r="21" fill="#C9CFC8"/><circle r="20.4" fill="none" stroke="#8F9A93" stroke-width="1.6"/><g id="oo-blade">${times(12,i=>`<path d="M0 -21.4V-17.4" stroke="#59645F" stroke-width="1" transform="rotate(${i*30})"/>`)}</g><circle r="6" fill="#59645F"/>${P('M-24 -3A24 24 0 0 1 20 -13.600L4 -2.600A5 5 0 0 0 -5 -1z','#E58A50')}${P('M-3 -24A24 24 0 0 1 20 -13.600L4 -2.600z','#BC6536')}</g>`;
const bar=(x,y,h)=>`${P(`M${x-2.2} ${y}V${y-h}h4.4V${y}z`,'#B5683F')}${P(`M${x+.5} ${y}V${y-h}h1.700V${y}z`,'#7E4326')}${times(Math.floor(h/6),i=>Ln(`M${x-2} ${y-4-i*6}l4 -1.6`,'#D9966C',.9))}<ellipse cx="${x}" cy="${y-h}" rx="2.2" ry="1" fill="#E3AE88"/>`;
const PUFF=Array.from({length:15},(_,i)=>i);
C.scenes.hazards={W:900,H:520,
 spots:[[126,420],[494,462],[268,352],[668,432],[664,108],[818,384]],
 cams:[[140,400,400],[470,410,400],[330,350,420],[670,410,400],[640,200,460],[780,364,430]],
 init(){C.reseed(47)},
 defs:F.defs+`${lin('dirt',0,'#D8C69E','#C9B388','#B79F74')}${lin('wetc',0,'#A3ABA5','#B9BFB7','#C8CCC3')}${lin('form',0,'#DDB37C','#B0824C')}`,
 art:()=>{C.reseed(47);return`${F.land(900)}${P('M-20 336Q200 326 470 334T920 330V400H-20z','#93AE72')}${tree(196,352,70,0)}${fir(24,360,132,0)}${fir(58,354,92,1)}${fir(150,350,74,1)}${fir(838,352,86,1)}${fir(888,360,124,0)}${[[180,352,10,2],[150,356,9,0],[100,356,12,0]].map(v=>shrub(...v)).join('')}
${P('M-20 368Q140 350 380 354T920 356V900H-20z',U('dirt'))}${P('M-20 368Q140 350 380 354T920 356V362Q600 354 380 361T-20 376z','#EBDDB8','opacity=".8"')}${Ln('M-20 392Q300 372 920 386M-20 402Q300 382 920 396','#A88F64',3,'opacity=".35"')}
${times(70,()=>{const y=rr(372,518);return`<ellipse cx="${f(rr(-10,910))}" cy="${f(y)}" rx="${f(rr(.8,1.8)*(y-300)/90)}" ry="${f(rr(.5,.9)*(y-300)/90)}" fill="${['#A08A62','#EFE3C2','#8E7A56'][Math.floor(rnd()*3)]}" opacity=".7"/>`})}
${pole(96,366,300)}${pole(860,366,300)}
${at(506,392,.72,F.pumpTruck)}<g id="oo-boom">${beam(J[2],J[3],6.4,4)}${beam(J[1],J[2],8.4,6)}${beam(J[0],J[1],10.6,8)}${joint(J[0],8)}${joint(J[1],8)}${joint(J[2],6.6)}${joint(J[3],5)}<path id="oo-hose" fill="none" stroke="#2A3431" stroke-width="6.4" stroke-linecap="round"/></g>${wires}
<g id="oo-arc">${Ln('M660 98l-5 -7l7 -1l-4 -7M672 102l8 -5l-2 -6l8 -3','#F0B93A',3)}</g>
${F.worker('h3',262,416,.74,{skin:'b',beard:1,hair:'#2A1C14',hat:'white',shirt:'check',pants:'khaki',grip:'grip',tool:board},-1)}
<g id="oo-tr">${at(334,416,.95,F.mixerTruck('h'))}</g>
${at(10,484,1,`${P('M0 0H196L240 -58H44z',U('wetc'))}${P('M0 0H196L240 -58H44z','#fff','opacity=".06"')}${[[60,-16,40],[120,-30,52],[70,-42,44],[150,-10,30],[176,-46,30]].map(([x,y,w])=>Ln(`M${x} ${y}q${w/2} -7 ${w} 0`,'#DDE1D9',1.6,'opacity=".8"')+Ln(`M${x+6} ${y+3}q${w/2} -7 ${w} 0`,'#7F8983',1.2,'opacity=".5"')).join('')}${P('M44 -58H240V-64H46z','#C2935C')}${P('M44 -58H240V-60H45z','#8A6844')}${P('M196 0L240 -58V-46L200 14H196z','#8A6844')}${P('M-4 0H198V14H-4z',U('form'))}${Ln('M-4 .6H198','#F2D3A2',1.8)}${Ln('M10 6H80M96 9H180','#8A6844',.9,'opacity=".6"')}${[24,92,160].map(x=>P(`M${x} 2h8v22l-4 6l-4 -6z`,'#A2743F')+P(`M${x+5} 2h3v22l-4 6z`,'#735230')).join('')}`)}
${`<ellipse cx="112" cy="466" rx="46" ry="6" fill="#6C756F" opacity=".45"/>`}${F.worker('h1',112,464,.98,{skin:'a',beard:1,hair:'#7A4A2A',hat:'white',shirt:'navy',pants:'denim',glove:0,grip:'grip',tool:float})}
${P('M372 488L394 462H588L574 488z','#C6C9C0')}${P('M372 488H574V497H372z','#8F9A93')}${P('M574 488L588 462V471L574 497z','#6C7A75')}${Ln('M470 474H506','#59645F',2.4)}${Ln('M506 474H580','#8F9A93',1.2,'stroke-dasharray="5 4"')}
${F.worker('h2',414,478,1,{skin:'d',hair:'#17110E',hat:'yellow',shirt:'teal',pants:'khaki',ears:1,grip:'grip',tool:saw,vest:'orange'})}<g id="oo-dust">${PUFF.map(i=>`<circle fill="${i%3?'#EFE8D6':'#DCD2BA'}"/>`).join('')}</g>
${at(600,470,1,`${P('M0 18H150L186 24H20z','#3A2E1C','opacity=".2"')}${P('M0 0H132L152 -24H20z','#B9BFB7')}${P('M0 0H132V18H0z','#98A19A')}${P('M132 0L152 -24V-8L132 18z','#6F7B75')}${times(6,i=>bar(30+i*21,-17,72))}${Ln('M24 -46H142M24 -70H142','#8A4B2C',2.6)}${times(6,i=>bar(14+i*21,-6,76))}${Ln('M8 -34H128M8 -60H128','#9C5632',3)}${times(6,i=>Ln(`M${11+i*21} -36l6 4M${11+i*21} -62l6 4`,'#2F3A36',1.1))}`)}
${F.worker('h6',796,486,1,{skin:'c',hair:'#17110E',cut:'tie',hat:'lime',shirt:'teal',pants:'denim',radio:0})}${F.worker('h5',868,488,1.02,{skin:'a',hair:'#8E8A80',beard:1,hat:'white',shirt:'rust',pants:'grey',radio:1},-1)}<g id="oo-q">${say(810,300,40,words(0,-21,22,'?',INK),1)}</g>
${times(34,()=>{const x=rr(-10,910);return tuft(x,rr(508,519),rr(1.4,2.2),['#8FA867','#7A9657','#A3B67A'][Math.floor(rnd()*3)])})}`},
 tick(t,s,$){const w=Math.sin(t*1.7);
  F.pose('h1',{hip:[-20,-44],lean:46+2*w,hf:[48+9*w,-15],hb:[26,-10],rf:12,rb:60,kf:[12,-8],ff:[-30,-5],tf:76,fb:[16,-1],kb:[24,-42],head:-14,tool:[2,4,0]});
  const j=.5*Math.sin(t*31);F.pose('h2',{hip:[-14,-80],lean:46,hf:[34,-44+j],hb:[62,-52+j],rf:24,rb:60,ff:[14,0],fb:[-30,0],head:-8,tool:[14,8,22]});$('oo-blade').setAttribute('transform',`rotate(${f(t*760%360)})`);
  PUFF.forEach(i=>{const c=$('oo-dust').children[i],p=(t*.26+i/PUFF.length)%1,a=i*2.4;c.setAttribute('cx',f(500+p*78+14*Math.sin(a)*p));c.setAttribute('cy',f(470-Math.pow(p,.8)*88+12*Math.cos(a)*p));c.setAttribute('r',f(5+22*Math.sqrt(p)));c.setAttribute('opacity',f(100*Math.min(1,p*8)*(1-p)*.74)/100)});
  /* the truck creeps back, waits and pulls forward again; the wheels turn with it */
  const b=9*Math.sin(t*.7);$('oo-tr').setAttribute('transform',`translate(${f(-4+b)} 0)`);$('oo-tr').querySelectorAll('.oo-wh').forEach(g=>g.setAttribute('transform',`rotate(${f(b/19*57.3)})`));$('oo-tr').querySelector('.oo-spin').setAttribute('transform',`translate(${f(-(t*9%44))} 0)`);$('oo-tr').querySelector('.oo-rev').setAttribute('opacity',Math.cos(t*.7)<0?1:.25);
  F.pose('h3',{hf:[25,-104],hb:[20,-98],head:13+2*Math.sin(t*.8),tool:[3,2,0]});
  F.pose('h6',{hf:[27,-116+3*Math.sin(t*2)],rf:-50,hb:[-4,-80],head:-5+2*Math.sin(t*1.3)});F.pose('h5',{hf:[17,-84],hb:[-4,-80],lean:3,head:5+4*Math.sin(t*1.3+1),ff:[9,0],fb:[-9,0]});
  $('oo-q').setAttribute('transform',`translate(0 ${f(2*Math.sin(t*2))})`);$('oo-arc').setAttribute('opacity',Math.sin(t*9)>.2?1:.15);
  $('oo-hose').setAttribute('d',`M544 172Q${f(536+2*Math.sin(t))} 182 ${f(536+3*Math.sin(t))} 204T${f(534+7*Math.sin(t))} 258`)}
};
})();
