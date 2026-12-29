/* OpenMaterials, "From one good pour to regular supply", and the Technology page, "What could a mobile plant add to yours?".
   Each svg[data-pic] gets one small picture. Steps that have happened are photographs on the page; these drawings are only the ones
   that haven't, so nothing here is a result: no quantities, prices or customers. Reduced motion shows the pictures still.
   The truck and mobile plant are the site's earlier drawings, like the rest of this folder. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,times,at,words,own,defs,find,people,stand,land,turf,truck,silo,slabBase,forms,floatArt,post,reduce,clock}from'./kit-first.js';
const W=480,H={hat:1,glove:'glove',belt:1},wave=(T,s,o=0)=>Math.sin(TAU*T/s+o);
/* a bulk sack on the ground at 0, 0 */
const sack=(name,c=INK)=>`<path d="M-24 -76q-1 -18 8 -19q8 0 10 18M7 -77q2 -18 10 -18q8 0 8 19" fill="none" stroke="#C9A24E" stroke-width="3"/><path d="M-32 -77Q-38 -38 -33 -5Q-32 0 -26 0H26Q32 0 33 -5Q38 -38 32 -77Q0 -84 -32 -77z" fill="${G('white')}"/><path d="M-32 -77Q-14 -69 0 -76T32 -77M-27 -72Q-31 -38 -27 -8M27 -72Q31 -40 27 -8" fill="none" stroke="#A9AEA3" stroke-width="1.4"/><rect x="-31" y="-55" width="62" height="26" rx="3" fill="${c}"/>${words(0,-36.5,15,name,c===LIME?INK:'#fff',1)}`;
/* a silo with a name on it; a new one is lime */
const tank=(x,y,w,h,name,fresh)=>`<g transform="translate(${x} ${y})">${silo(w,h)}<path d="M${-w/2} ${-h+50}h${w}v28h${-w}z" fill="${fresh?LIME:INK}"/>${words(0,-h+70,15,name,fresh?INK:'#fff',1)}</g>`;
const road=y=>`<path d="M-40 ${y}H520V460H-40z" fill="#59625E"/><path d="M-40 ${y}H520" stroke="#D9D0B8" stroke-width="3"/>`;
const plan='<path d="M-24 -15L22 -19L26 13L-20 17z" fill="#FDFCF6" stroke="#8FA097" stroke-width="1.2"/><path d="M-15 -7l28 -2.500M-14 0l20 -1.800M-13 7l26 -2.300" stroke="#2F665C" stroke-width="2.200" stroke-linecap="round"/>';
const board='<path d="M-6 -22h25v31h-25z" fill="#437778"/><path d="M-4 -19h21v26h-21z" fill="#fff"/><path d="M-1 -13h15M-1 -8h15M-1 -3h10" stroke="#8FA097" stroke-width="1.6"/>';

const PICS={
 /* a second crew, a second record */
 repeat:{ids:['ka','kb'],
  art:()=>`${land(W,31,[[30,96],[226,74],[452,122]])}${post(414,226,'Pour 2',104)}<g id="hs-rec">${figure('ka',1,{skin:'s1',hat:1,top:'teal',sleeve:'teal',pants:'khaki',cut:'long',hair:'#7A4A2A'})}</g>
${slabBase(-70,282,392,342,38,17)}<path d="M-70 392H282L320 342H-32z" fill="#A9B1AC"/><path id="hs-shine" fill="#DDE3DC" opacity=".6"/>${forms(-70,282,392,342,38)}
<g id="hs-flt"></g>${figure('kb',-1,{...H,skin:'s3',sleeve:'navy',boots:'rubber',cut:'long',hair:'#2A1C14'})}
<path d="M388 414h84v8h-84z" fill="${G('wood')}"/>${[406,430,454].map(x=>`<g transform="translate(${x} 414) scale(1.6)">${K.cylinder()}</g>`).join('')}`,
  init(e){FIG.ka.el.tool.innerHTML=board},
  draw(e,T){const m=.5-.5*Math.cos(TAU*T/5.4),bl=[mix(222,104,m),mix(369,364,m)],hf=[mix(326,290,m),mix(312,306,m)],hb=[hf[0]+20,hf[1]-8];
   e.shine.setAttribute('d',`M${f(bl[0])} 392H282L320 342H${f(bl[0]+38)}z`);e.flt.innerHTML=own('kr',floatArt([hb[0]+12,hb[1]-5],bl));
   pose('kb',{hip:[mix(356,334,m),312],lean:mix(-4,-13,m),head:2,hf,hb,ff:[334,GY+4],fb:[362,GY+2]});
   at(e.rec,0,-52);const b=[88,304];place(FIG.ka.el.tool,b[0],b[1]+4,0);stand('ka',58,{hip:[58,308],head:3+3*wave(T,3.1),hf:[b[0]+7+2.4*wave(T,.42),b[1]-2+wave(T,.9)],hb:[b[0]-2,b[1]+7],ff:[70,GY-6],fb:[48,GY-8]})}},
 /* an owner and an engineer over the drawings; sacks and a mobile plant wait behind them */
 order:{ids:['kc','kd'],
  art:()=>`${land(W,53,[[20,110],[196,88],[330,116],[462,92]])}<g transform="translate(236 372)"><g id="hs-shake">${K.plant(0)}</g></g>${[[32,376],[250,404]].map(([x,y])=>`<g transform="translate(${x} ${y})">${sack('New',LIME)}</g>`).join('')}
${figure('kc',1,{skin:'s4',hat:1,top:'teal',sleeve:'teal',pants:'khaki',cut:'long',hair:'#15100E'})}${figure('kd',-1,{skin:'s2',hat:1,pants:'navy',cut:'long',hair:'#17110E',glasses:1})}`,
  init(e){FIG.kd.el.tool.innerHTML=plan},
  draw(e,T){const y=314+1.2*wave(T,3.6);place(FIG.kd.el.tool,137,y,0);
   stand('kc',92,{lean:3,head:5+3*wave(T,3.8),hf:[mix(126,136,.5+.5*wave(T,2.6)),y-2],hb:[114,y+12]});
   stand('kd',182,{lean:-3,head:-4+2.5*wave(T,4.6,1),hf:[161,y-10],hb:[160,y+10]})}},
 /* the new cement has its own silo, and an ordinary truck takes it out */
 stock:{ids:[],
  art:()=>`${land(W,71,[[16,100],[430,124],[468,96]])}<path d="M90 282H320" stroke="#4E5C57" stroke-width="5"/>${tank(112,362,74,206,'Cement')}${tank(202,362,74,206,'Slag')}${tank(292,362,74,206,'New',1)}${road(372)}<g id="hs-rig">${truck(0)}</g>`,
  draw(e,T){at(e.rig,262,414+.5*wave(T,.8),1.42);e.spin0.setAttribute('transform',`translate(${f(T*13%24)} 0)`)}},
 /* three full silos keep working while a small pour is made from sacks beside them */
 trial:{ids:['ke'],
  art:()=>`${land(W,29,[[210,84],[300,112],[460,120]])}<path d="M12 282H210" stroke="#4E5C57" stroke-width="5"/>${tank(40,362,66,206,'Cement')}${tank(114,362,66,206,'Slag')}${tank(188,362,66,206,'Fly ash')}
<g transform="translate(262 388)"><g id="hs-shake">${K.plant(0)}</g></g><g transform="translate(238 402)">${sack('New',LIME)}</g>${figure('ke',1,{...H,skin:'s1',pants:'denim',beard:1,hair:'#4A2C1A'})}`,
  init(e){FIG.ke.el.tool.innerHTML=board},
  draw(e,T){place(FIG.ke.el.tool,164,308,0);stand('ke',134,{head:3+3*wave(T,3.3),hf:[171+2.2*wave(T,.45),303],hb:[162,314]})}},
 /* one large slab, fed by the producer's trucks and by a plant on site */
 big:{ids:['kf','kg'],
  art:()=>`${land(W,83,[[12,92],[236,96],[466,104]])}<g id="hs-rig">${truck(0)}</g><g transform="translate(300 350) scale(.92)"><g id="hs-shake">${K.plant(0)}</g></g>
${slabBase(112,330,396,346,38,17)}<path d="M112 396H330L368 346H150z" fill="#A9B1AC"/>${times(5,i=>`<path d="M${150+i*36} ${358+i*17%30}q16 -4 32 0" stroke="#E8EBE4" stroke-width="1.5" fill="none" opacity=".7"/>`)}${forms(112,330,396,346,38)}
${figure('kf',1,{...H,skin:'s3'})}<g id="hs-flt"></g>${figure('kg',-1,{...H,skin:'s1',boots:'rubber',hair:'#2A1C14'})}`,
  init(e){FIG.kf.el.tool.innerHTML=board},
  draw(e,T){at(e.rig,126,350,1.14);e.spin0.setAttribute('transform',`translate(${f(T*13%24)} 0)`);
   const m=.5-.5*Math.cos(TAU*T/5),bl=[mix(270,176,m),mix(374,368,m)],hf=[mix(376,342,m),310],hb=[hf[0]+20,302];e.flt.innerHTML=own('kb',floatArt([hb[0]+12,hb[1]-5],bl));
   pose('kg',{hip:[mix(408,388,m),312],lean:mix(-4,-12,m),head:2,hf,hb,ff:[388,GY+4],fb:[416,GY+2]});
   place(FIG.kf.el.tool,80,308,0);stand('kf',50,{head:3+3*wave(T,3.7),hf:[87+2.2*wave(T,.45),303],hb:[78,314]})}}
};
const PRE={repeat:'kr',order:'ko',stock:'ks',trial:'kt',big:'kb'};

export function start(root){
 const live=[...root.querySelectorAll('svg[data-pic]')].map(svg=>{const p=PICS[svg.dataset.pic],P=PRE[svg.dataset.pic];svg.innerHTML=`<defs>${defs(P)}</defs>`+own(P,p.art());const el=find(svg,P);people(el,p.ids);p.init?.(el);return{p,el}});
 let T=3.1;clock(root,d=>{T+=d},()=>live.forEach(({p,el})=>{p.draw(el,T);el.shake?.setAttribute('transform',`translate(${f(.6*Math.sin(T*47))} ${f(.5*Math.sin(T*61))})`)}));root.classList.add('js')}
