/* OpenVote page, top: a 16 s loop of someone from a ready-mix plant voting from the office, seen from behind so that the reader faces the same
   screen they do. They read the choices, think, click one, and then the hand leaves the mouse for a sip of coffee. The view moves in for the click.
   Figures' colours, hills, plant and truck come from home-scene/scene.js and scene-kit/kit.js, so it matches the other scenes.
   Illustration only: the question and its choices are gray lines and small pictures, never words, and no count or share is shown.
   Reduced motion shows one still picture, just after the vote. */
(()=>{
const K=window.__obKit,A=window.__obArt,root=document.getElementById('voteScene');if(!K||!A||!root)return;
const {G,place}=K,view=root.querySelector('.as-view'),svg=view.querySelector('svg'),btn=root.querySelector('.pausebtn');
const TAU=2*Math.PI,W=368,H=230,TOP=186,LOOP=16,STILL=9.1,INK='#123B32',LIME='#BDEB73';
const f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=p=>{p=clamp(p);return p*p*p*(p*(6*p-15)+10)},times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const words=(x,y,s,t,c,a='')=>`<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" fill="${c}" ${a}>${t}</text>`;

/* ---------- the room ---------- */
const WX=14,WY=194,WW=144,WH=94;
const yard=`<g clip-path="url(#vs-win)"><path d="M0 186H200V300H0z" fill="url(#hs-sky)"/><circle cx="34" cy="220" r="70" fill="url(#hs-sun)"/><g id="vs-cloud">${K.cloud(110,208,.38)}</g><g transform="translate(-20 124) scale(.5)">${K.hills}</g>
<path d="M0 272H200V300H0z" fill="url(#hs-gnd)"/><g transform="translate(63 277) scale(.205)">${A.own(A.plantBack,'vs')}${A.plantFront}</g>${A.fir(140,277,38,0)}${A.fir(152,278,27,1)}<g transform="translate(0 286) scale(.16)">${A.truck('vs','mixer',0)}</g></g>`;
const window_=`${yard}<path d="M${WX} ${WY}h${WW}v${WH}h${-WW}z" fill="none" stroke="#fff" stroke-width="6"/><path d="M${WX+WW-46} ${WY}v${WH}" stroke="#fff" stroke-width="4"/><path d="M${WX+3} ${WY+3}h${WW-6}" stroke="#2B3B37" stroke-opacity=".16" stroke-width="3"/><path d="M${WX-8} ${WY+WH+2}h${WW+16}v7h${-WW-16}z" fill="#E6E3D4"/><path d="M${WX-4} ${WY+WH+9}h${WW+8}v4h${-WW-8}z" fill="#2B3B37" opacity=".13"/>${[24,41].map(x=>`<g transform="translate(${x} ${WY+WH+3}) scale(.72)">${A.cylinder()}</g>`).join('')}`;
const hat=`<g transform="translate(346 344) scale(.3)"><path d="M-52 2H74L92 8H-40z" fill="#24403A" opacity=".2"/><path d="M-49 -6C-53 -43 -28 -65 2 -65C34 -65 49 -41 47 -12Q0 -19 -49 -6z" fill="#F8F5EA"/><path d="M14 -64C38 -59 49 -39 47 -12Q36 -14 22 -14.400C28 -33 26 -51 14 -64z" fill="#D3D1C2"/><path d="M2 -64.600C10 -51 13 -33 12 -15M-14 -62C-14 -47 -14 -31 -12 -14" fill="none" stroke="#D3D1C2" stroke-width="2.400"/><path d="M-53 -5Q0 -20 47 -14Q62 -12 71 -3Q72 0 68 -.6Q30 -9 -50 1Q-55 0 -53 -5z" fill="#F8F5EA"/><path d="M-51 1Q30 -9.400 69 -1" fill="none" stroke="#D3D1C2" stroke-width="3"/>${K.logo(-30,-50,.26,'#2F665C')}</g>`;
/* the desk runs along the wall, out of the picture on both sides */
const DY=328,DN=352,desk=`<path d="M-10 ${DY}H380V${DN}H-10z" fill="#D9B27F"/><path d="M-10 ${DY}H380V${DY+3}H-10z" fill="#24403A" opacity=".12"/><path d="M-10 336h40M60 341h70M214 347h60M290 333h80" stroke="#C99F68" stroke-width="1.100" stroke-linecap="round" opacity=".7"/><path d="M-10 ${DN}H380V${DN+7}H-10z" fill="${G('wood')}"/><path d="M-10 ${DN}H380" stroke="#F3D6A8" stroke-width="1.600"/>
<path d="M-10 ${DN+7}H262V430H-10z" fill="#4A5F58"/><path d="M-10 ${DN+7}H262V${DN+13}H-10z" fill="#12332D" opacity=".3"/><path d="M262 ${DN+7}H380V430H262z" fill="${G('paint')}"/><path d="M272 367h100v19h-100zM272 392h100v30h-100z" fill="none" stroke="#12332D" stroke-opacity=".5" stroke-width="1.500"/><path d="M312 376.500h20M312 404h20" stroke="#C3C9C2" stroke-width="2.600" stroke-linecap="round"/>`;
const plans=`<path d="M6 345L64 339L72 343L14 349z" fill="#24403A" opacity=".16"/><path d="M4 336L58 330Q62 333 60 337L6 343Q2 340 4 336z" fill="#FDFCF6"/><path d="M5 340L60 334L60 337L6 343z" fill="#B4CDC8"/><ellipse cx="59" cy="333.500" rx="2" ry="3.600" fill="#8FB0AC"/>`;

/* ---------- the monitor, square to the reader. Its screen is 124 wide and 88 high in its own units ---------- */
const SX=180,SY=204,Z=1.2;
const ICON=[
 '<path d="M-5 2.600H3L1.400 4.200H-6.200z" fill="#8D9A96" stroke="#123B32" stroke-width=".7"/><path d="M-2.400 2.400Q-3 -1.600 0 -1.600H1" fill="none" stroke="#123B32" stroke-width="1.100"/><path d="M-1.600 -1.800H5" stroke="#6C4A33" stroke-width="2.200" stroke-linecap="round"/>',
 '<path d="M-6 1.600L-4.600 -3.600L1.400 -4.400L2.600 1.600z" fill="#B4C6CB" stroke="#123B32" stroke-width=".7" stroke-linejoin="round"/><path d="M-3 -3.700L-1.200 1.600M-.4 -4L1 1.600" stroke="#D9A05E" stroke-width="1.100"/><path d="M3 2.600V-2H5L6.600 .4V2.600z" fill="#5B7F92"/><path d="M-6.400 2.200H6.600" stroke="#123B32" stroke-width="1"/><circle cx="-3.600" cy="3.500" r="1.400" fill="#1C2523"/><circle cx="4" cy="3.500" r="1.400" fill="#1C2523"/>',
 '<path d="M-5.400 -4H4.600V4H-5.400z" fill="#EEF3EA" stroke="#123B32" stroke-width=".8"/><path d="M-3.400 -1.800H.6M-3.400 .4H2.600M-3.400 2.400H-.4" stroke="#437778" stroke-width=".9"/>',
 '<path d="M-3 -4V3.400Q0 4.800 3 3.400V-4z" fill="#B7BDB4" stroke="#123B32" stroke-width=".7"/><ellipse cy="-4" rx="3" ry="1.100" fill="#E6E7DC" stroke="#123B32" stroke-width=".6"/>'];
const ROW=i=>34+i*13,PICK=1,BAR=[54,66,44,58];
const card=(k,live)=>`<g id="vs-${k}"><g ${live?'id="vs-ask"':''}><path d="M9 21.500H96M9 28H70" stroke="#40564F" stroke-width="3" stroke-linecap="round"/></g>${times(4,i=>`<g ${live?`id="vs-o${i}"`:''}><rect x="7" y="${ROW(i)}" width="110" height="11.400" rx="3" fill="#fff" stroke="#A9B7B0" stroke-width=".9"/>${live?`<rect id="vs-h${i}" x="7" y="${ROW(i)}" width="110" height="11.400" rx="3" fill="#DCEBDD" stroke="${INK}" stroke-width="1.100"/>`:''}<g transform="translate(17 ${ROW(i)+5.800}) scale(.95)">${ICON[i]}</g><path d="M28 ${ROW(i)+5.800}h${BAR[i]}" stroke="#71867E" stroke-width="2.600" stroke-linecap="round"/></g>`)}
${live?`<g id="vs-done">${words(9,29,10.4,'Your vote is in',INK)}</g><g id="vs-tick"><circle r="7.400" fill="${INK}"/><path d="M-3.300 .3L-.9 2.800L3.600 -2.600" fill="none" stroke="${LIME}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></g><circle id="vs-ring" fill="none" stroke="${INK}"/>`:''}</g>`;
const monitor=`<path d="M216 336L292 334L306 340L228 342z" fill="#24403A" opacity=".2"/><path d="M243 312h23v22h-23z" fill="#33473F"/><path d="M243 312h23v6h-23z" fill="#1B2825"/><path d="M222 336Q222 331.500 230 331.500H279Q287 331.500 287 336V338H222z" fill="#3B4643"/><path d="M226 332.800Q228 331.500 230 331.500H279Q282 331.500 284 332.800z" fill="#6C7A75"/>
<g transform="translate(${SX} ${SY}) scale(${Z})"><rect x="-4.500" y="-4.500" width="133" height="98" rx="4" fill="#1B2825"/><path d="M-1 -3.600H125" stroke="#4C5F59" stroke-width="1" stroke-linecap="round"/><g clip-path="url(#vs-scr)"><rect width="124" height="88" fill="#F4F6EF"/><g id="vs-pages">${card('now',1)}<g transform="translate(132 0)">${card('next')}</g></g><path d="M0 0H124V14.500H0z" fill="${INK}"/>${K.logo(6,2.6,.092)}${words(18.500,10.600,8.600,'OpenVote','#fff')}<g id="vs-cur"><path d="M0 0V10.500L2.600 8.200L4.600 12.600L6.600 11.700L4.700 7.400H8z" fill="#fff" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/></g></g></g>`;
const keys=`<path d="M222 343H282L286 350H218z" fill="#EDEFE6"/><path d="M218 350H286V351.600H218z" fill="#AEB6AE"/><path d="M224 345.200H280.500M222.500 347.800H282" stroke="#9AA69F" stroke-width="1.500" stroke-dasharray="3 1"/>`;
const mug=`<path d="M6 -12.500H11Q16.500 -12.500 16.500 -7.500T11 -2.800H6" fill="none" stroke="#1D4940" stroke-width="3" stroke-linejoin="round"/><path d="M6 -13H11Q15.500 -13 16 -9" fill="none" stroke="#5B9384" stroke-width="1.200" stroke-linecap="round"/><path d="M-6 -15H7V-1.500Q.5 1.200 -6 -1.500z" fill="#2F665C"/><path d="M3 -15H7V-1.500Q5 -.6 3 -.3z" fill="#1D4940"/><ellipse cx=".5" cy="-15" rx="6.500" ry="1.900" fill="#7FB0A3"/><ellipse cx=".5" cy="-14.800" rx="5.300" ry="1.300" fill="#4A2F20"/>${K.logo(-4,-11.500,.07)}`;

/* ---------- the person, from behind, turned a little to the right. 0 0 is the base of the neck ---------- */
const SK=['#74492F','#573320'],HAIR='#17110E',NAVY=['#48627A','#33495E'],PX=112,PY=300;
const torso=`<path d="M-31 70H31L35 96H-35z" fill="#8C784F"/><path d="M-10 -5C-17 2 -30 3 -36 11C-41 30 -35 62 -32 80H32C35 62 41 30 36 11C30 3 17 2 10 -5z" fill="${NAVY[0]}"/><path d="M10 -5C17 2 30 3 36 11C41 30 35 62 32 80H20C27 50 26 20 10 -5z" fill="${NAVY[1]}" opacity=".7"/>
<path d="M-12 -3C-17 1.500 -23 3 -27 5.500C-29 24 -33 44 -32 82H32C33 44 29 24 27 5.500C23 3 17 1.500 12 -3Q0 5 -12 -3z" fill="#C8EA7C"/><path d="M12 -3C17 1.500 23 3 27 5.500C29 24 33 44 32 82H16C22 54 20 20 8 -1z" fill="#97BF50" opacity=".75"/><path d="M-23 3.500L-15.500 .6C-15 14 -15.500 26 -16 34H-24.500C-24.500 24 -24 14 -23 3.500zM23 3.500L15.500 .6C15 14 15.500 26 16 34H24.500C24.500 24 24 14 23 3.500zM-31 34Q0 39 31 34L31.800 44Q0 49 -31.800 44z" fill="#EDF0EA"/><path d="M-9 -4Q0 3 9 -4L11 -1.500Q0 6 -11 -1.500z" fill="${NAVY[1]}"/>`;
const chair=`<path d="M-44 113L-6 104M44 113L6 104M0 92V114" fill="none" stroke="#2B3734" stroke-width="6" stroke-linecap="round"/><path d="M-41 88Q0 80 41 88Q45 94 40 99H-40Q-45 94 -41 88z" fill="#1D4940"/><path d="M-27 46Q0 40 27 46Q32 47 32 53L29 84Q28 90 22 90.500Q0 93 -22 90.500Q-28 90 -29 84L-32 53Q-32 47 -27 46z" fill="#2F665C"/><path d="M27 46Q32 47 32 53L29 84Q28 90 22 90.500Q12 91.700 6 91.800Q22 74 21 45z" fill="#1D4940" opacity=".75"/><path d="M-25 49.500Q0 44 22 48" fill="none" stroke="#7FB0A3" stroke-width="1.600" stroke-linecap="round" opacity=".7"/><path d="M-4 66H4V98H-4z" fill="#24352F"/>`;
/* back of the head, an ear, and a sliver of brow, cheek and beard on the side the screen is */
const head=`<path d="M-8.500 -20H9.500L10.500 0Q1 6 -10 0z" fill="${SK[0]}"/><path d="M2 -20H9.500L10.500 0Q6 3 2 3Q6 -8 2 -20z" fill="${SK[1]}"/>
<path d="M-4 -52C12 -56 20 -50 20.500 -43Q22 -41 20.600 -38.500Q19.400 -37 20 -35Q23 -31.500 21 -30Q20 -27 20 -23C19 -15 11 -11.500 4 -12.500z" fill="${SK[1]}"/>
<path d="M-14 -30H9L8 -14Q-1 -9 -8.500 -16z" fill="${SK[0]}"/><path d="M8.500 -31C11 -27 15 -28 20.300 -27.500Q20.600 -20 17.500 -15.500C14 -11.500 8 -11 4.500 -13.500C8 -18 8.500 -24 8.500 -31z" fill="${HAIR}"/><path d="M-18 -38C-20 -56 -8 -64 3 -63.500C14 -63 21 -56 20.600 -46C16 -49 12.500 -47 11.500 -42L10 -33C8.500 -29.500 8 -27 6 -25C0 -21.500 -8 -21.500 -13 -25C-16 -28.500 -17.500 -33 -18 -38z" fill="${HAIR}"/><path d="M-14.500 -42C-14 -53 -6 -59 2 -59" fill="none" stroke="#4A372C" stroke-width="2.200" stroke-linecap="round" opacity=".8"/>
<path d="M6.500 -40C9 -43.500 14 -42 13.500 -36.500C13 -32 10 -28.500 7.500 -30C5.500 -31.500 5 -37 6.500 -40z" fill="${SK[0]}"/><path d="M8.500 -38.500Q11.500 -39.500 11 -35.500" fill="none" stroke="${SK[1]}" stroke-width="1.200" stroke-linecap="round"/>`;
const limb=k=>`<path id="vs-${k}d" fill="none" stroke="${NAVY[1]}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path id="vs-${k}l" fill="none" stroke="${NAVY[0]}" stroke-width="11.500" stroke-linecap="round" stroke-linejoin="round"/>`;
/* two hands for one arm: flat on the mouse, and closed round the handle of the mug, thumb on top */
const flat=`<path d="M-6 -5Q2 -7.500 9 -6.500L16 -4.500Q18.500 -3 16.500 -1.500L18 0Q18.500 2 16 2.500L16 4Q14 6 10 5.500Q2 7.500 -6 5z" fill="${SK[0]}"/><path d="M-6 5Q0 2 8 3Q13 4 16 4Q14 6 10 5.500Q2 7.500 -6 5z" fill="${SK[1]}"/><path d="M9.500 -1.800L16.500 -1.500M9.500 1.600L16 2.500" stroke="${SK[1]}" stroke-width=".9" stroke-linecap="round"/>`;
const fist=`<path d="M-5 -5Q-6.500 -8.500 -1 -8.500Q6 -9 8 -3L9.500 5Q9 9.500 3 9.500L-3.500 8Q-6.500 7 -6 4z" fill="${SK[0]}"/><path d="M8 -3L9.500 5Q9 9.500 3 9.500L-3.500 8Q-5 7.500 -5.600 6.400Q2 7.500 4.500 3T5 -7Q7.200 -5.600 8 -3z" fill="${SK[1]}"/><path d="M-6 -3.800H1.500M-6.200 0H2M-6 3.800H1.500" stroke="${SK[1]}" stroke-width="1.100" stroke-linecap="round"/><path d="M4 -6.500Q-1 -10.500 -7.500 -9.200Q-9 -8 -7.500 -6.800Q-3 -6.500 .5 -4.200z" fill="${SK[0]}"/><path d="M-7 -6.700Q-3 -6.500 .5 -4.200" fill="none" stroke="${SK[1]}" stroke-width="1" stroke-linecap="round"/>`;

/* gradients in a hidden drawing can't be used from another one, so this scene keeps its own copies under its own names */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="vk-'),mine=s=>s.replace(/url\(#hs-/g,'url(#vk-');
svg.setAttribute('viewBox',`0 ${TOP} ${W} ${H}`);
svg.innerHTML=mine(`<defs>${kit}<clipPath id="vs-win"><path d="M${WX} ${WY}h${WW}v${WH}h${-WW}z"/></clipPath><clipPath id="vs-scr"><rect width="124" height="88" rx="1.500"/></clipPath><linearGradient id="vs-wall" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#F6EFDD"/><stop offset="1" stop-color="#DAD8C7"/></linearGradient><linearGradient id="vs-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9B5A2"/><stop offset="1" stop-color="#8F8C7C"/></linearGradient></defs>
<g id="vs-cam"><path d="M-10 170H${W+10}V430H-10z" fill="url(#vs-wall)"/><path d="M150 190L300 186L372 328H208z" fill="#FFF8DC" opacity=".3"/>
${window_}${desk}${plans}${monitor}${keys}${hat}<g id="vs-mouse"><ellipse cx="2" cy="3.500" rx="10" ry="2.600" fill="#24403A" opacity=".22"/><path d="M-8 2.500Q-8 -5 1 -5T10 2.500V3.500H-8z" fill="#22322E"/></g><g id="vs-mug"><ellipse id="vs-mugsh" cx="3" cy="0" rx="10" ry="2.200" fill="#24403A" opacity=".22"/><g transform="scale(1.2)">${mug}</g></g>
<ellipse cx="${PX}" cy="416" rx="62" ry="6" fill="#12332D" opacity=".35"/><g id="vs-man">${limb('b')}${limb('a')}<g id="vs-hand"><g id="vs-flat">${flat}</g><g id="vs-fist">${fist}</g></g><g transform="translate(${PX} ${PY})">${torso}</g><g id="vs-head">${head}</g><g transform="translate(${PX} ${PY})">${chair}</g></g></g>`);
const $=k=>svg.querySelector('#vs-'+k),el={};
for(const k of['cam','cloud','mouse','mug','mugsh','pages','ask','done','tick','ring','cur','hand','flat','fist','head','ad','al','bd','bl',...[0,1,2,3].flatMap(i=>['o'+i,'h'+i])])el[k]=$(k);

/* ---------- movement ---------- */
const show=(e,o)=>{e.style.display=o?'':'none'},fade=(e,p)=>{show(e,p>.01);e.setAttribute('opacity',clamp(p).toFixed(2))},span=(t,a,b,i=.6,o=.6)=>ease((t-a)/i)*ease((b-t)/o);
/* where the arrow is on the screen: it rests on each choice in turn while they read, drifts between two while they think, then settles */
const GO=[[0,92,80],[.8,92,80],[1.400,86,40],[2,87,53],[2.600,90,67],[3.300,92,80],[4.100,92,80],[4.700,88,66],[5.400,85,53],[6,87,62],[6.800,84,49]];
const CLICK=7.200,END=14.400;
const arrow=t=>{if(t>END)return[mix(84,92,ease((t-END)/1.2)),mix(49,80,ease((t-END)/1.2))];let i=GO.length-1;while(i&&GO[i][0]>t)i--;const a=GO[i],b=GO[i+1];if(!b)return[a[1],a[2]];const p=ease((t-a[0])/(b[0]-a[0]));return[mix(a[1],b[1],p),mix(a[2],b[2],p)]};
const TX=t=>mix(-420,1300,clamp((t-.6)/14));
/* the sip, as places the right hand passes through: [time, x, y]. A smooth curve runs through them, so the hand never stops dead or turns a corner */
/* CUP and LIP are where the fist is, which stays closed on the handle; the mug hangs from it */
const REST=[197,344],CUP=[191,325],LIP=[154,273],GRIP=[17,-9.500],by=(a,x,y)=>[x+a[0]-REST[0],y+a[1]-REST[1]],HAND=[[9.300,0,0],[9.700,4,-9],[10.150,...by(CUP,0,0)],[10.400,...by(CUP,0,0)],[10.900,...by(CUP,-6,-22)],[11.500,...by(LIP,0,1)],[12,...by(LIP,-1,-.5)],[12.600,...by(LIP,0,1)],[13.250,...by(CUP,-5,-20)],[13.800,...by(CUP,0,0)],[14.050,...by(CUP,0,0)],[14.400,5,-8],[14.800,0,0]];
const HOLD=[10.300,13.950];
function through(k,t){const n=k.length-1;if(t<=k[0][0])return k[0].slice(1);if(t>=k[n][0])return k[n].slice(1);let i=0;while(k[i+1][0]<t)i++;const a=k[i],b=k[i+1],h=b[0]-a[0],p=(t-a[0])/h;
 return[1,2].map(j=>{const m=q=>{if(q<=0||q>=n)return 0;const l=(k[q][j]-k[q-1][j])/(k[q][0]-k[q-1][0]),r=(k[q+1][j]-k[q][j])/(k[q+1][0]-k[q][0]);return l*r<=0?0:2*l*r/(l+r)},p2=p*p,p3=p2*p;return(2*p3-3*p2+1)*a[j]+(p3-2*p2+p)*h*m(i)+(3*p2-2*p3)*b[j]+(p3-p2)*h*m(i+1)})}
/* an arm as one soft bend through the elbow */
const arm=(k,s,e,h)=>{const on=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p],u=on(s,e,.72),v=on(e,h,.28),d=o=>`M${f(s[0]+o)} ${f(s[1]+o)}L${f(u[0]+o)} ${f(u[1]+o)}Q${f(e[0]+o)} ${f(e[1]+o)} ${f(v[0]+o)} ${f(v[1]+o)}L${f(h[0]+o)} ${f(h[1]+o)}`;el[k+'d'].setAttribute('d',d(0));el[k+'l'].setAttribute('d',d(-1.500))};
function draw(t){
 const w=(p,o=0)=>Math.sin(TAU*t/LOOP*Math.round(LOOP/p)+o),c=arrow(t),think=span(t,3.300,6,.9,.9),in_=span(t,5.400,9.300,1.500,1.500),picked=t>=CLICK&&t<END+.8,press=span(t,CLICK-.12,CLICK+.2,.1,.14);
 /* the view moves in on the screen and the hand, and back out */
 const z=1+.42*in_,X=mix(W/2,232,in_),Y=mix(TOP+H/2,277,in_);el.cam.setAttribute('transform',`translate(${f(W/2-X*z)} ${f(TOP+H/2-Y*z)}) scale(${z.toFixed(4)})`);
 place(el.cloud,2.500*w(16),0);A.drive('vs',TX(t),t,{go:1,load:1,spin:40});
 /* the screen */
 const turn=ease((t-END)/.8);el.pages.setAttribute('transform',`translate(${f(-132*turn)} 0)`);place(el.cur,c[0],c[1]);
 const q=picked?ease((t-CLICK)/.35):0;
 for(let i=0;i<4;i++){const over=Math.abs(c[1]-ROW(i)-5.500)<6.500&&!picked&&t<END;show(el['h'+i],i===PICK&&picked||over);if(i===PICK)el['h'+i].setAttribute('fill',picked?LIME:'#DCEBDD');el['o'+i].setAttribute('opacity',i===PICK?1:f(10*(1-.55*q))/10)}
 fade(el.ask,1-2*q);fade(el.done,2*q-1);
 const s=picked?clamp((t-CLICK)/.4):0,k=s<1?1-Math.pow(1-s,3)+.22*Math.sin(Math.PI*s):1;show(el.tick,s>0);el.tick.setAttribute('transform',`translate(107 ${ROW(PICK)+5.700}) scale(${k.toFixed(3)})`);
 const r=clamp((t-CLICK)/.55),ring=t>=CLICK&&r<1;show(el.ring,ring);if(ring){el.ring.setAttribute('cx',c[0]);el.ring.setAttribute('cy',c[1]);el.ring.setAttribute('r',f(2+13*r));el.ring.setAttribute('stroke-width',f(2.200*(1-r)))}
 /* the person. They breathe all the time; the shoulder and elbow follow the hand, a little late */
 const br=.7*w(4),sway=.8*w(8,1),m=[(c[0]-88)*.35,(c[1]-62)*.07],o=through(HAND,t),late=through(HAND,t-.09),off=ease((t-9.300)/.4)*ease((14.800-t)/.4);
 place(el.mouse,REST[0]+6+m[0],REST[1]+4+m[1]);
 const h=[REST[0]+o[0]+m[0]*(1-off),REST[1]+o[1]+m[1]*(1-off)+press],up=clamp((REST[1]-late[1]-REST[1]-19)/52),grab=ease((t-9.300)/.8)*ease((14.800-t)/.8),sipping=ease((t-11.250)/.55)*ease((12.850-t)/.55);
 const shoulder=[PX+31+sway*.5+1.500*up,PY+17+br*.6-3.500*up],elbow=[mix(174,186,grab)+4*Math.sin(Math.PI*up),mix(346+3*grab,316,up)-2*Math.sin(Math.PI*up)+br*.4];
 const wrist=Math.atan2(h[1]-elbow[1],h[0]-elbow[0]),held=t>HOLD[0]&&t<HOLD[1],near=t>9.950&&t<14.200,tip=-26*sipping,rot=(x,y)=>{const a=tip*Math.PI/180;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]},joint=near?rot(7,8):[-6*Math.cos(wrist),-6*Math.sin(wrist)];
 arm('a',shoulder,elbow,[h[0]+joint[0],h[1]+joint[1]]);
 place(el.hand,h[0],h[1],near?tip:wrist*180/Math.PI*mix(.45,.8,grab));show(el.flat,!near);show(el.fist,near);
 /* the mug hangs from the fist by its handle, stays level on the way, and tips only at the lips */
 const g=held?h:CUP,m2=rot(...GRIP);place(el.mug,g[0]-m2[0],g[1]-m2[1],tip);show(el.mugsh,!held);
 arm('b',[PX-31+sway*.5,PY+18+br*.6],[PX-45+sway*.3,PY+47],[PX-26,PY+46]);
 const nod=3*Math.sin((t-8.100)*5.500)*span(t,8.100,9.300,.3,.5),look=(c[0]-88)*.12+(c[1]-62)*.05;
 place(el.head,PX+sway,PY+br*.6-.8*sipping,2.500+look*(1-off)-4.500*think-6.500*sipping+nod+.5*w(5.300))}

/* ---------- play, pause, reduced motion ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let time=0,prev=0,raf=0,seen=false,held=false;
const loop=n=>{time=(time+clamp((n-prev)/1000,0,.1))%LOOP;prev=n;draw(time);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);raf=0;if(reduce.matches)draw(STILL);else if(seen&&!held&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop)}else draw(time);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);
run();root.classList.add('on');
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(view);
window.__obVote={seek(t){held=true;run();time=t;draw(t)}};
})();
