// Someone types a search. The view pulls back: the whole world is searching. Every search streams in and becomes OpenBatch.
// Everything is a function of t, so HyperFrames can seek it frame by frame and the website can play it live.
import * as T from '../products-3d/vendor/three.min.js';
import LAND from './land.js';
import {drawLogo,BOX} from './logo.js';
import {clamp,ramp,smooth,lerp,rng} from './util.js';
export const END=6.5;
// Pace of the whole scene: 1 is the first version, 1.2 is 20% slower (Kevin, Dec 25 2026).
export const SLOW=1.2;
const ENTER=1.45,PULL=1.5,RUSH=3.55,CAST=4.42,GO=5.45,TAU=Math.PI*2,CY=37,LON=-101,LAT=44;
const FONT='"Noto Sans",Arial,"Noto Sans CJK JP","Hiragino Sans","Yu Gothic","PingFang SC","Nirmala UI",sans-serif';
// text, longitude, latitude, slot on wide screens (x,y as fractions), slot on phones or null
const Q=[
 ['low carbon concrete',-122.3,47.6,[.17,.30],[.36,.185]],
 ['cold weather concrete',-93.2,45,[.31,.135],null],
 ['hormigón bajo en carbono',-99.1,19.4,[.155,.56],[.38,.86]],
 ['concreto de baixo carbono',-46.6,-23.5,[.30,.80],[.62,.79]],
 ['fiber reinforced concrete',-79.4,43.7,[.375,.40],[.62,.25]],
 ['béton bas carbone',2.35,48.9,[.485,.20],[.32,.315]],
 ['carbon footprint of concrete',-.1,51.5,[.55,.085],[.45,.12]],
 ['CO₂-armer Beton',13.4,52.5,[.665,.245],[.68,.38]],
 ['on site concrete batching',36.8,-1.3,[.555,.66],[.40,.715]],
 ['sulfated slag cement',55.3,25.2,[.655,.45],[.66,.635]],
 ['कम कार्बन कंक्रीट',77.2,28.6,[.70,.585],[.28,.555]],
 ['低碳混凝土',121.5,31.2,[.85,.42],[.75,.50]],
 ['低炭素コンクリート',139.7,35.7,[.865,.27],[.31,.44]],
 ['concrete finishing time',151.2,-33.9,[.80,.79],[.56,.93]],
 ['concrete shrinkage',18.4,-33.9,[.545,.885],null]
];
export async function create(canvas,{w,h,dpr,small,root}){
  const asp=w/h,wide=asp>1.05,tan=.3839,D=Math.max(114/tan/asp,(wide?116:112)/tan)*.1,R3=wide?D*tan*.62:D*tan*asp*.86;
  const G=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'});G.setPixelRatio(dpr);G.setSize(w,h,false);G.setClearColor(0,0);G.autoClear=false;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(42,asp,.05,300);
  const ui=document.createElement('canvas');ui.className='show';ui.width=w*dpr;ui.height=h*dpr;ui.setAttribute('aria-hidden','true');canvas.after(ui);const g=ui.getContext('2d');
  try{await Promise.race([Promise.all([600,700].map(k=>document.fonts.load(`${k} 20px "Noto Sans"`))),new Promise(r=>setTimeout(r,900))])}catch{}

  // logo pixels
  const K=6,cw=BOX.w*K,ch=(BOX.bottom-BOX.top+8)*K,lc=document.createElement('canvas');lc.width=cw;lc.height=ch;const lx=lc.getContext('2d',{willReadFrequently:true});lx.setTransform(K,0,0,K,cw/2,(4-BOX.top)*K);drawLogo(lx);
  const px=lx.getImageData(0,0,cw,ch).data,hit=[];for(let y=0;y<ch;y+=2)for(let x=0;x<cw;x+=2)if(px[(y*cw+x)*4+3]>150)hit.push(y*cw+x);
  const mk=part=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const q=c.getContext('2d');q.setTransform(K,0,0,K,cw/2,(4-BOX.top)*K);drawLogo(q,part);return c},markC=mk('mark'),wordC=mk('word');

  // every dot of land becomes part of the logo
  const raw=atob(LAND),land=(lo,la)=>{const i=clamp(Math.floor(lo+180),0,359),j=clamp(Math.floor(90-la),0,179),n=j*360+i;return raw.charCodeAt(n>>3)>>(n&7)&1};
  const dots=[],F=small?11000:26000;for(let i=0;i<F;i++){const la=Math.asin(1-2*(i+.5)/F)*57.2958,lo=((i*137.50776)%360)-180;if(land(lo,la))dots.push(lo,la)}
  const n=dots.length/2,N=small?17000:42000,r=rng(4),ll=new Float32Array(N*3),to=new Float32Array(N*3),se=new Float32Array(N*4);
  for(let i=0;i<N;i++){const d=i%n;ll.set([dots[d*2]/57.2958,dots[d*2+1]/57.2958,i<n?1:0],i*3);const p=hit[Math.floor((i*.61803399%1)*hit.length)],x=(p%cw-cw/2)/K,y=(p/cw|0)/K-4+BOX.top;to.set([x*.1,-(y-CY)*.1,px[p*4+2]>200?1:0],i*3);se.set([r(),r(),r(),r()],i*4)}
  const u={t:{value:0},R:{value:R3},flt:{value:0},lon:{value:0},k:{value:h*dpr/(2*tan)},px:{value:dpr},mw:{value:D*tan*asp*.95/Math.PI},go:{value:GO},rush:{value:RUSH},cst:{value:0},res:{value:new T.Vector2(w*dpr,h*dpr)},z:{value:1},c:{value:new T.Vector2()},u0:{value:h*dpr/(2*tan*D)*.1}};
  const add={transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
  // backdrop with the hexagon that opens onto the page
  const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform vec2 res,c;uniform float t,go,z,u0,rush;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
   float hex(vec2 p){p=abs(p);return max(p.x*.8660254+p.y*.5,p.y)-0.;}
   void main(){vec2 q=gl_FragCoord.xy-res*.5;float d=length(q)/length(res*.5);vec3 a=mix(vec3(.052,.185,.147),vec3(.013,.052,.042),smoothstep(0.,1.,d));
    vec2 m=(gl_FragCoord.xy-c)/u0;float r=length(m);float gl=smoothstep(2.3,3.9,t)*.55+exp(-pow((t-${CAST}+.05)*3.4,2.))*1.0;a+=vec3(.42,.66,.22)*gl*exp(-r/(34.+gl*26.))*.42;
    a+=(h(gl_FragCoord.xy)-.5)*.010;
    vec2 e=abs(m);float x=max(e.x*1.0,e.x*.4856+e.y*.8742);float ap=27.*z;float s=(x*1.0-ap);float o=step(go,t);float op=mix(1.,smoothstep(-1.2,1.2,(s)*u0),o);
    a+=vec3(.74,.92,.45)*exp(-max(s,0.)/(5.+z*2.))*o*.75;gl_FragColor=vec4(a*op,op);}`}));bg.frustumCulled=false;bg.renderOrder=-2;S.add(bg);
  // dark globe body with an atmosphere edge
  const ball=new T.Mesh(new T.SphereGeometry(1,64,40),new T.ShaderMaterial({uniforms:{a:{value:1}},transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:'varying vec3 n,p;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float a;varying vec3 n,p;void main(){float f=1.-max(0.,dot(normalize(n),normalize(-p)));vec3 c=vec3(.014,.06,.048)+vec3(.30,.62,.36)*pow(f,3.2)*.75;gl_FragColor=vec4(c*a,a*.86);}'}));ball.scale.setScalar(R3*.992);ball.renderOrder=-1;S.add(ball);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(to,3));geo.setAttribute('ll',new T.BufferAttribute(ll,3));geo.setAttribute('se',new T.BufferAttribute(se,4));
  const pts=new T.Points(geo,new T.ShaderMaterial({...add,uniforms:u,vertexShader:`attribute vec3 ll;attribute vec4 se;uniform float t,R,flt,lon,k,px,mw,go,rush,cst;varying vec4 vc;
   void main(){float lo=ll.x-lon;vec3 s=vec3(cos(ll.y)*sin(lo),sin(ll.y),cos(ll.y)*cos(lo));
    vec3 f=vec3(ll.x*mw,(ll.y-.22)*mw*1.05,0.);vec3 b=mix(s*R,f,flt);
    float face=mix(smoothstep(-.05,.35,s.z),1.,flt);
    float dl=length(b.xy)*.035;float q=clamp((t-rush-dl-se.x*.22)/.78,0.,1.);float e=q*q*(3.-2.*q);e=mix(e,1.-pow(1.-q,4.),.45);
    float sw=q*(1.-q)*4.;vec3 g=vec3(position.xy,0.);vec3 p=mix(b,g,e);vec2 o=normalize(p.xy+.001);p.xy+=vec2(-o.y,o.x)*sw*(1.2+se.y*2.6);p.z+=sw*(se.z*5.-.6);
    vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
    float tw=.62+.38*sin(t*(2.+se.x*5.)+se.y*6.28);float base=ll.z*tw;float a=mix(base*face,mix(1.,.9,se.z),smoothstep(0.,.35,q));
    float w=mix(.055+.02*se.x,.075,e);gl_PointSize=clamp(w*k/max(.1,-m.z),1.2*px,26.*px);
    vec3 cl=mix(vec3(.34,.62,.42),mix(vec3(.55,.86,.24),vec3(.85,.9,.84),position.z),smoothstep(.1,.9,q));cl=mix(cl,vec3(.8,1.,.5),sw*.6);
    vc=vec4(cl,a*(1.-cst)*mix(.95,.55,e));if(a<.01||cst>.99)gl_Position=vec4(9.);}`,
   fragmentShader:'varying vec4 vc;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.55,d);if(a<=0.)discard;gl_FragColor=vec4(vc.rgb*vc.a*a,0.);}'}));pts.frustumCulled=false;S.add(pts);

  // the 2D layer: search boxes, sparks and the exact logo
  const phone=!wide,list=Q.map(([s,lo,la,a,b],i)=>({s,lo,la,at:phone?b:a,i})).filter(q=>q.at),cs=[...'x'];
  list.forEach((q,i)=>{q.ch=[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(q.s)].map(x=>x.segment);const o=(i*7)%list.length;q.t0=i?1.95+o*(1.0/list.length):.35;q.td=i?clamp(q.ch.length*.035,.3,.72):.92;q.go=i?Math.max(q.t0+q.td+.16,2.95+o*(.75/list.length)):3.0;q.fly=.62});
  const unit=phone?clamp(w/390,.8,1.25):clamp(Math.min(w/1440,h/810),.62,1.6),big=phone?20*unit:34*unit,sm=phone?13*unit:17.5*unit,cx=w/2,ppu=h/(2*tan*D)*.1,my=h/2-CY*ppu;
  const shapes=(q,fs)=>{g.font=`600 ${fs}px ${FONT}`;return g.measureText(q.s).width+fs*3.5};
  const rr=(x,y,W,H,r)=>{g.beginPath();g.roundRect(x,y,W,H,r)};
  function pill(q,x,y,fs,t,a,press){const W=shapes(q,fs),H=fs*2.35,k=clamp((t-q.t0)/q.td)*q.ch.length,typed=q.ch.slice(0,Math.floor(k+1e-6)).join(''),hot=press;
    g.save();g.globalAlpha=a;g.translate(x,y);const sc=1+.05*Math.sin(Math.PI*clamp(hot));g.scale(sc,sc);
    g.shadowColor=`rgba(0,0,0,.45)`;g.shadowBlur=fs*1.1*dpr;g.shadowOffsetY=fs*.3*dpr;rr(-W/2,-H/2,W,H,H/2);g.fillStyle=hot>.35?'#BDEB73':'#F7F7F2';g.fill();g.shadowColor='transparent';
    g.strokeStyle='#123B32';g.lineWidth=fs*.13;g.lineCap='round';const ix=-W/2+fs*1.15;g.beginPath();g.arc(ix,-fs*.06,fs*.33,0,TAU);g.moveTo(ix+fs*.25,fs*.19);g.lineTo(ix+fs*.47,fs*.41);g.stroke();
    g.font=`600 ${fs}px ${FONT}`;g.fillStyle='#182523';g.textBaseline='alphabetic';g.textAlign='left';const tx=-W/2+fs*2.05;g.fillText(typed,tx,fs*.36);
    if(hot<=0&&(k<q.ch.length||Math.floor(t*3.2)%2===0)){const cw=g.measureText(typed).width;g.fillStyle='#123B32';g.fillRect(tx+cw+fs*.08,-fs*.55,Math.max(1.2,fs*.08),fs*1.1)}g.restore()}
  function glow(x,y,rad,a){const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,`rgba(235,255,200,${a})`);q.addColorStop(.18,`rgba(189,235,115,${a*.7})`);q.addColorStop(1,'rgba(140,210,80,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,rad,0,TAU);g.fill()}
  const flatXY=q=>{const mw=u.mw.value*ppu*10;return[cx+q.lo/57.2958*mw,h/2-(q.la/57.2958-.22)*mw*1.05]};

  function draw2(t){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
    // thin lines tie each box to its place on the map
    if(wide)for(const q of list){const a=ramp(t,Math.max(q.t0,2.35),Math.max(q.t0,2.35)+.25)*(1-ramp(t,q.go,q.go+.12));if(a<=0)continue;const[X,Y]=flatXY(q),x=q.at[0]*w,y=q.at[1]*h;g.strokeStyle=`rgba(189,235,115,${.55*a})`;g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();glow(X,Y,9*unit,.9*a)}
    for(const q of list){const first=!q.i;let x=q.at[0]*w,y=q.at[1]*h,fs=sm;if(t<q.t0-.25)continue;
      if(first){const k=smooth(ramp(t,PULL+.05,PULL+.95));x=lerp(cx,x,k);y=lerp(h/2,y,k);fs=lerp(big,sm,k)}
      const inn=first?smooth(ramp(t,.02,.3)):smooth(ramp(t,q.t0-.12,q.t0+.1)),end=ramp(t,q.go,q.go+.16);
      const press=first&&t<2.4?ramp(t,ENTER,ENTER+.1)*(1-ramp(t,ENTER+.2,ENTER+.42)):ramp(t,q.go-.13,q.go);
      if(end<1){const s=(first?lerp(.94,1,inn):lerp(.6,1,inn))*(1-end*end);pill(q,x,y,Math.max(.1,fs*s),t,inn*(1-end*.4),press)}
      // the search leaves as a spark and lands in the mark
      const f=(t-q.go-.06)/q.fly;if(f>0&&f<1.4){g.globalCompositeOperation='lighter';const bx=(x+cx)/2+(y-my)*.32*(q.i%2?1:-1),by=(y+my)/2-(x-cx)*.32*(q.i%2?1:-1),at=k=>{const e=k*k*(1.6-.6*k),i=1-e;return[i*i*x+2*i*e*bx+e*e*cx,i*i*y+2*i*e*by+e*e*my]};
        for(let j=0;j<22;j++){const k0=f-j*.017,k1=k0-.019;if(k0<=0||k0>1.001)continue;const[a,b]=at(k0),[c,d]=at(Math.max(0,k1));g.strokeStyle=`rgba(189,235,115,${(1-j/22)*.85})`;g.lineWidth=(1-j/22)*5*unit;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
        const[a,b]=at(Math.min(1,f));glow(a,b,22*unit*(f>1?1+(f-1)*8:1),f>1?Math.max(0,1-(f-1)*2.9):1);g.globalCompositeOperation='source-over'}}
    // logo
    const landed=list.reduce((s,q)=>s+ramp(t,q.go+.06+q.fly,q.go+.2+q.fly),0)/list.length,ca=smooth(ramp(t,CAST-.08,CAST+.2)),z=u.z.value,sh=ppu;
    const seed=landed*.0;const put=(c,a,s)=>{if(a<=0)return;g.globalAlpha=a;const W=cw/K*sh*s,H=ch/K*sh*s;g.drawImage(c,cx-W/2,my+(BOX.top-4)*sh*s,W,H);g.globalAlpha=1};
    put(markC,ca,z);put(wordC,ca*(1-ramp(t,GO,GO+.22)),lerp(1,1.5,smooth(ramp(t,GO,GO+.3))));
    if(ca>0&&t<GO+.2){const ta=smooth(ramp(t,CAST+.2,CAST+.5))*(1-ramp(t,GO-.02,GO+.15)),fs=Math.max(13,8.2*sh);g.globalAlpha=ta;g.font=`600 ${fs}px ${FONT}`;g.fillStyle='#BDEB73';g.textAlign='center';g.fillText('Open science. Batch concrete anywhere.',cx,my+128*sh);g.globalAlpha=1}
    // flash and ring when the logo locks in
    const fl=t-CAST;if(fl>-.1&&fl<.9){g.globalCompositeOperation='lighter';glow(cx,my,Math.max(w,h)*.42,.5*Math.exp(-Math.pow((fl-.02)*7,2)));const q=ramp(fl,0,.85),e=1-Math.pow(1-q,3);g.strokeStyle=`rgba(189,235,115,${.6*(1-q)})`;g.lineWidth=lerp(7,.5,q)*unit;g.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6,R=(50+e*170)*sh;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*R,my+Math.sin(a)*R)}g.closePath();g.stroke();g.globalCompositeOperation='source-over'}
  }
  const zMax=1.3*Math.hypot(w,h)/(27*ppu);
  function pose(t){u.t.value=t;const p=smooth(ramp(t,PULL,PULL+1.15)),fl=wide?smooth(ramp(t,PULL+.45,PULL+1.35)):0;u.flt.value=fl;
    const lon0=LON/57.2958;u.lon.value=wide?lerp(lon0+(1-ramp(t,0,PULL))*-.14,0,fl)+0:lon0+(t<PULL?(t-PULL)*.09:Math.pow(t-PULL,1.25)*1.75);
    const la=LAT/57.2958,ex=1-Math.pow(1-p,2);cam.position.set(0,lerp(R3*Math.sin(la),0,ex),lerp(R3*Math.cos(la)+1.7-t*.12,D,ex));cam.rotation.set(0,0,0);
    ball.material.uniforms.a.value=(1-fl)*(1-fl)*(1-smooth(ramp(t,RUSH-.1,RUSH+.45)));ball.visible=ball.material.uniforms.a.value>.002;
    u.cst.value=smooth(ramp(t,CAST+.02,CAST+.26));u.z.value=t<GO?1-.05*Math.sin(Math.PI*ramp(t,GO-.3,GO)):Math.pow(zMax,Math.pow(ramp(t,GO,END-.08),1.25));u.c.value.set(cx*dpr,(h-my)*dpr)}
  pose(2);await G.compileAsync(S,cam);
  return{duration:END*SLOW,reveal:(GO+.05)*SLOW,hit:(CAST+.04)*SLOW,frame(s){const t=s/SLOW;pose(t);G.clear();G.render(S,cam);draw2(t)},dispose(){geo.dispose();G.dispose();G.forceContextLoss();ui.remove()}};
}
