/* The Mission and Vision pictures on /partners/, in motion. tools/mission-art.mjs cuts each picture into layers; this file moves them.
   Anime.js 5 (MIT, https://github.com/juliangarnier/anime) holds the timing, and the clock in kit.js runs it only while a picture is on screen.
   Each picture tells its story once, ends on the still picture and then keeps a slow, quiet movement.
   With reduced motion, no script or a layer that won't load, the still picture stays. Illustration only: no numbers or results. */
import{f,mix,clamp,ease,span,times,TAU,LIME,reduce,clock,anime}from'./kit.js';
const DIR=new URL('../mission-art/',import.meta.url).href,ALL=[0,0,960,540];
const img=(n,[x,y,w,h]=ALL,o='')=>`<image href="${DIR}${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${o}/>`;
const bar=(x,y,w,h,c)=>`<rect data-w="${w}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${c}"/>`,tick=(x,y,k=1)=>`<path data-l pathLength="1" d="M${x} ${y}l${4*k} ${4*k}l${7*k} ${-9*k}" fill="none" stroke="#2F8F5B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
const draw=(e,p)=>{if(e.dataset.w){const w=e.dataset.w*p;e.setAttribute('width',f(w));e.style.display=w>1?'':'none'}else{e.setAttribute('stroke-dasharray',`${p} 1.1`);e.style.display=p>.01?'':'none'}};

/* ---------- Mission: the trowel closes the surface while the record fills in ---------- */
function mission(svg,tl){
 const C=[430,956],R=710,TIP=[8,66],W=[126,104,134,92],V=[80,112,70,54],row=i=>-53+32*i;
 const TILT='translate(0 150) rotate(-7)',BOARD='translate(806 92) scale(.94) rotate(17)';
 svg.innerHTML=`<defs><clipPath id="mc-cut"><path id="mc-arc" transform="${TILT}"/></clipPath><radialGradient id="mc-wet"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <radialGradient id="mc-glow" cx=".18" cy=".05" r="1.1"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".5"/><stop offset=".55" stop-color="#FFE9B0" stop-opacity="0"/><stop offset="1" stop-color="#12302A" stop-opacity=".3"/></radialGradient></defs>
 ${img('mission-base')}<g clip-path="url(#mc-cut)">${img('mission-swath')}<g transform="${TILT}"><ellipse id="mc-shine" rx="150" ry="70" fill="url(#mc-wet)"/></g></g>${img('mission-things')}
 <g transform="${TILT}"><g id="mc-trowel">${img('mission-trowel',[-230,-80,460,550])}</g><g transform="${BOARD}">${img('mission-board',[-130,-190,280,370])}<g id="mc-marks">${times(4,i=>tick(-86,-53+i*32)+bar(-60,-60+i*32,W[i],6,'#5F7A71')+bar(-60,-49+i*32,V[i],5,'#C2CCC4'))}
 <path id="mc-fill" d="M-88 122L-60 84H72L44 122z" fill="#D8DED3"/>${['M-88 122L-60 84H72L44 122z','M-44 122L-16 84M0 122L28 84'].map(d=>`<path data-l pathLength="1" d="${d}" fill="none" stroke="#2F665C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g><g id="mc-pen">${img('mission-pen',[0,20,430,250])}</g></g></g><path d="M0 0H960V540H0z" fill="url(#mc-glow)"/>`;
 const $=k=>svg.querySelector('#mc-'+k),marks=[...$('marks').querySelectorAll('[data-l],[data-w]')],s={a:-.62,x:-86,y:-53,up:0,k0:0,k1:0,l0:0,l1:0,l2:0,l3:0,sk:0};
 tl.add(s,{a:0,duration:5200,ease:'inOut(1.7)'},300);
 /* each line of the record: a tick, a line, a shorter line, then the hand moves on */
 [0,1,2,3].forEach(i=>{const t=500+i*1450;tl.add(s,{['l'+i]:1,duration:1050,ease:'linear'},t);if(i<3)tl.add(s,{up:[0,1,0],duration:400,ease:'inOut(2)'},t+1050)});
 tl.add(s,{sk:1,duration:2500,ease:'inOut(1.4)'},6500);
 return{len:9400,frame(t){
  /* where the pencil is follows from what has been written */
  const i=[0,1,2,3].findIndex(k=>s['l'+k]<1),done=t>=9400,n=i<0?3:i,p=i<0?1:s['l'+n],to=(a,b,q)=>[mix(a[0],b[0],q),mix(a[1],b[1],q)];let at;
  const end=k=>[-60+V[k],-46+k*32],q=span(p,0,.24),l=span(p,.3,.68),m=span(p,.74,1);
  if(s.sk>0)at=null;else if(i<0)at=to(end(3),[-88,122],ease(span(t,5900,6480)));else if(p===0)at=n?to(end(n-1),[-86,-53+n*32],ease(span(t,450+n*1450-350,500+n*1450))):[-86,-53];
  else if(p<.3)at=q<.4?to([-86,row(n)],[-82,row(n)+4],q/.4):to([-82,row(n)+4],[-75,row(n)-5],(q-.4)/.6);else if(p<.74)at=[-60+W[n]*l,-57+n*32];else at=[-60+V[n]*m,-46+n*32];
  if(!at){const pts=[[-88,122],[-60,84],[72,84],[44,122],[-88,122],[-44,122],[-16,84],[0,122],[28,84],TIP],u=s.sk*(pts.length-1),j=Math.min(pts.length-2,Math.floor(u));at=to(pts[j],pts[j+1],ease(u-j))}
  const rest=done?1.6*Math.sin((t-9400)/900):0,wr=!done&&s.up<.05?.8*Math.sin(t/38):0;
  $('pen').setAttribute('transform',`translate(${f(at[0]-TIP[0]+wr+rest+s.up*5)} ${f(at[1]-TIP[1]-wr-rest*.6-s.up*7)})`);
  marks.forEach((e,k)=>{if(k<12){const v=s['l'+Math.floor(k/3)];draw(e,[span(v,0,.24),span(v,.3,.68),span(v,.74,1)][k%3])}else draw(e,k===12?span(s.sk,0,.44):span(s.sk,.55,.9))});$('fill').setAttribute('opacity',f(span(s.sk,.4,.7)*10)/10);
  /* after the first pass the hand goes back over the closed surface in short strokes */
  const idle=t>5700?(t-5700)/1000:0,a=idle?-.055*(1-Math.cos(idle*TAU/4.6)):s.a,deg=a*180/Math.PI;
  $('trowel').setAttribute('transform',`rotate(${deg.toFixed(3)} ${C}) translate(${C[0]} ${C[1]-R})`);
  const edge=idle?0:s.a,pt=(r,b)=>`${f(C[0]+r*Math.sin(b))} ${f(C[1]-r*Math.cos(b))}`;$('arc').setAttribute('d',`M${C}L${pt(1000,-1.3)}A1000 1000 0 0 1 ${pt(1000,edge)}z`);
  $('shine').setAttribute('transform',`rotate(${f((a-.36)*180/Math.PI)} ${C}) translate(${C[0]} ${C[1]-R})`)}}}

/* ---------- Vision: first light, the road laid panel by panel, and people using it ---------- */
function vision(svg,tl){
 const HY=262,A=window.__obArt,{figure,pose,FIG}=A.people('mv'),mid=z=>-.62+1.35*Math.sin((z-1)*.62)*Math.min(1,z/3)+(z-1)*.16,joints=[.9,...Array.from({length:26},(_,i)=>1.02+i*.42*(1+i*.02))].map(z=>HY+300/z);
 const car=(id,c)=>`<g id="mc-${id}"><path d="M-14 0H14V2H-14z" fill="#33302A" opacity=".3"/><path d="M-14 -2V-7Q-13 -9 -9 -9L-5 -14H4L9 -9Q14 -8 14 -5V-2z" fill="${c}"/><path d="M-7 -9L-4 -13H0V-9zM1 -13H4L7 -9H1z" fill="#DCEBE6"/><circle cx="-8" cy="-2" r="3" fill="#20282A"/><circle cx="8" cy="-2" r="3" fill="#20282A"/></g>`;
 svg.innerHTML=`<defs><clipPath id="mc-laid"><rect id="mc-lay" x="0" width="960" height="600"/></clipPath><radialGradient id="mc-sun"><stop offset="0" stop-color="#FFF6D6" stop-opacity=".9"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient></defs>
 <g id="mc-sky">${img('vision-sky',ALL)}</g><path d="M0 500H960V540H0z" fill="#FAD79C"/><circle id="mc-halo" cx="664" cy="134" r="120" fill="url(#mc-sun)"/><g id="mc-c1">${A.cloud(0,0,1.1)}</g><g id="mc-c2">${A.cloud(0,0,.8)}</g>
 <g id="mc-far">${img('vision-far')}</g><g id="mc-near">${img('vision-near')}</g><g id="mc-land">${img('vision-land')}<g clip-path="url(#mc-laid)">${img('vision-road')}</g>${car('a','#B9693F')}${car('b','#5B7A92')}${img('vision-front')}
 <g id="mc-board" transform="translate(650 352)">${times(3,i=>tick(14,36+i*18)+bar(32,31+i*18,[44,36,48][i],5,'#5F7A71')+bar(32,39+i*18,[30,44,24][i],3.6,'#C2CCC4'))}<path data-l pathLength="1" d="M97 76Q108 48 122 44T152 36" fill="none" stroke="#2F665C" stroke-width="3.6" stroke-linecap="round"/></g>
 <g transform="translate(862 520) scale(1.02)">${figure('p',-1,{skin:'s3',top:'rust',sleeve:'rust',pants:'denim',cut:'long',hair:'#2A1C14'})}</g><g transform="translate(908 524) scale(.7)">${figure('c',-1,{skin:'s4',top:'teal',sleeve:'teal',pants:'khaki',hair:'#17110E'})}</g><g id="mc-grass">${img('vision-grass')}</g></g><path id="mc-dawn" d="M0 0H960V540H0z" fill="#12303A"/>`;
 for(const id of['p','c']){const q=k=>svg.querySelector(`#mv-${id}${k}`);FIG[id].el={root:q(''),t:q('t'),hd:q('hd'),ab:q('ab'),af:q('af'),lb:q('lb'),lf:q('lf'),hbe:q('hb'),hfe:q('hf'),fbe:q('fb'),ffe:q('ff'),sh:q('sh'),tool:q('tool')}}
 const $=k=>svg.querySelector('#mc-'+k),marks=[...$('board').children],s={d:0,lay:0,m0:0,m1:0,m2:0,cv:0,arm:0};
 tl.add(s,{d:1,duration:5200,ease:'out(2.4)'},0).add(s,{lay:26,duration:5000,ease:'inOut(1.8)'},400);
 [0,1,2].forEach(i=>tl.add(s,{['m'+i]:1,duration:900,ease:'out(2)'},2400+i*900));tl.add(s,{arm:1,duration:800,ease:'inOut(2.4)'},4900).add(s,{cv:1,duration:1700,ease:'inOut(1.6)'},5500);
 /* cars keep to the lane by the homes and take the road into the distance */
 const drive=(e,u,dir)=>{let x,y,k=1,o=1;if(u<.62){const t=1-u/.62;x=(1-t)**2*545+2*t*(1-t)*690+t*t*990;y=(1-t)**2*329+2*t*(1-t)*317+t*t*328}else{const z=mix(4.48,12,(u-.62)/.38);x=470+mid(z)*300/z;y=HY+300/z;k=4.48/z;o=clamp((1-u)*8)}
  e.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${(k*dir).toFixed(3)} ${k.toFixed(3)})`);e.setAttribute('opacity',o.toFixed(2))};
 return{len:7600,frame(t){const T=t/1000,back=(e,k)=>$(e).setAttribute('transform',`translate(470 ${HY}) scale(${(1+k*(1-s.d)).toFixed(4)}) translate(-470 ${-HY})`);
  back('far',.02);back('near',.045);back('land',.09);$('sky').setAttribute('transform',`translate(664 0) scale(${(1+.34*(1-s.d)).toFixed(4)}) translate(-664 0)`);$('dawn').setAttribute('opacity',(.36*(1-s.d)).toFixed(3));
  $('halo').setAttribute('opacity',(s.d*(.45+.25*Math.sin(T*.8))).toFixed(3));$('halo').setAttribute('cy',f(134+46*(1-s.d)));
  $('c1').setAttribute('transform',`translate(${f((190+T*5+130)%1220-130)} 74)`);$('c2').setAttribute('transform',`translate(${f((800+T*3.2+130)%1220-130)} 92)`);
  const j=Math.min(25,Math.floor(s.lay)),y=mix(joints[j],joints[j+1],ease(s.lay-j));$('lay').setAttribute('y',s.lay>25.9?0:f(y));
  const u=(T-5.2)/13;drive($('a'),u<0?0:u%1,-1);drive($('b'),u<.18?1:1-(u-.18)%1,1);
  marks.forEach((e,k)=>k<9?draw(e,span(s['m'+Math.floor(k/3)],[0,.2,.55][k%3],[.4,.75,1][k%3])):draw(e,s.cv));$('grass').setAttribute('transform',`translate(0 540) skewX(${f(12*Math.sin(T*1.5))/10}) translate(0 -540)`);
  const talk=t>7600?.5-.5*Math.cos((T-7.6)*TAU/6):0,r=s.arm*(1-.35*talk),br=.4*Math.sin(T*1.7),hy=mix(-101,-121,s.cv);
  pose('p',{hip:[0,-82.5],lean:-2+br*.4,head:mix(5,-1,s.arm)-3*talk,hf:[mix(-8,-46,r),mix(-72,hy,r)+br],hb:[8,-73],ff:[-8,0],fb:[10,-1]});
  pose('c',{hip:[0,-82.5],lean:1,head:mix(2,9,s.arm)+4*talk,hf:[2,-72+br],hb:[-9,-74],ff:[-7,0],fb:[8,-1]})}}}

export async function start(root){
 await anime;const{createTimeline}=await import(new URL('../start-scene/vendor/anime.esm.min.js',import.meta.url));
 for(const[name,make]of[['mission',mission],['vision',vision]]){const view=root.querySelector(`[data-card=${name}]`),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 960 540');svg.setAttribute('aria-hidden','true');
  const tl=createTimeline({autoplay:false}),sc=make(svg,tl);
  /* nothing changes on the page until every layer is here */
  try{await Promise.all([...svg.querySelectorAll('image')].map(e=>{const i=new Image();i.src=e.getAttribute('href');return i.decode()}))}catch{continue}
  view.querySelector('.pausebtn').before(svg);let t=0;const draw=()=>{svg.style.display=reduce.matches?'none':'';tl.seek(Math.min(t,sc.len),1);sc.frame(t)};
  const c=clock(view,d=>{t+=d*1000},draw);(window.__obCards||={})[name]={at(v){c.hold(true);t=v;draw()}}}
}
