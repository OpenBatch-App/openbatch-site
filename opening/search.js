// People around the world search for better concrete. The searches gather, become the OpenBatch mark, and the page opens through it.
// Every frame is a function of time alone, so the website plays it live and HyperFrames renders the same scene as video.
import * as T from '../products-3d/vendor/three.min.js';
import LAND from './land.js';
import {drawLogo,BOX} from './logo.js';
import {clamp,ramp,smooth,lerp,rng} from './util.js';
const TAU=Math.PI*2,DEG=57.2958,CY=37;
const FONT='"Noto Sans",Arial,"Noto Sans CJK SC","Hiragino Sans","PingFang SC","Yu Gothic","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
// outward direction of each of the three pieces of the mark
const OUT=[[0,1],[-.87,-.5],[.87,-.5]];

export async function create(canvas,C,{w,h,dpr,small}){
  const asp=w/h,wide=asp>1.05,tan=.3839,D=Math.max(114/tan/asp,(wide?116:112)/tan)*.1,R3=wide?D*tan*.60:D*tan*asp*.86;
  const G=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'});G.setPixelRatio(dpr);G.setSize(w,h,false);G.setClearColor(0,0);G.autoClear=false;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(42,asp,.05,300);
  // the words are their own layer above the 3D
  const ui=document.createElement('canvas');ui.className='show';ui.width=w*dpr;ui.height=h*dpr;ui.setAttribute('aria-hidden','true');canvas.after(ui);const g=ui.getContext('2d');
  try{await Promise.race([Promise.all([600,700].map(k=>document.fonts.load(`${k} 20px "Noto Sans"`))),new Promise(r=>setTimeout(r,900))])}catch{}

  // logo pixels, and the same logo as pictures
  const K=6,cw=BOX.w*K,ch=(BOX.bottom-BOX.top+8)*K;
  const pic=part=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const q=c.getContext('2d',{willReadFrequently:part==='all'});q.setTransform(K,0,0,K,cw/2,(4-BOX.top)*K);drawLogo(q,part);return c};
  const px=pic('all').getContext('2d').getImageData(0,0,cw,ch).data,hit=[],marks=[0,1,2].map(pic),wordC=pic('word');
  for(let y=0;y<ch;y+=2)for(let x=0;x<cw;x+=2)if(px[(y*cw+x)*4+3]>150)hit.push(y*cw+x);

  // every dot of land becomes part of the logo
  const raw=atob(LAND),land=(lo,la)=>{const i=clamp(Math.floor(lo+180),0,359),j=clamp(Math.floor(90-la),0,179),n=j*360+i;return raw.charCodeAt(n>>3)>>(n&7)&1};
  const dots=[],F=small?11000:26000;for(let i=0;i<F;i++){const la=Math.asin(1-2*(i+.5)/F)*DEG,lo=((i*137.50776)%360)-180;if(land(lo,la))dots.push(lo,la)}
  const n=dots.length/2,N=small?17000:42000,r=rng(4),ll=new Float32Array(N*3),to=new Float32Array(N*3),se=new Float32Array(N*4),dr=new Float32Array(N*2);
  for(let i=0;i<N;i++){const d=i%n;ll.set([dots[d*2]/DEG,dots[d*2+1]/DEG,i<n?1:0],i*3);
    const p=hit[Math.floor((i*.61803399%1)*hit.length)],x=(p%cw-cw/2)/K,y=(p/cw|0)/K-4+BOX.top,word=px[p*4+2]>200;
    to.set([x*.1,-(y-CY)*.1,word?1:0],i*3);se.set([r(),r(),r(),r()],i*4);
    if(!word)dr.set(OUT[y+Math.abs(x)*.588<4.9?0:x<0?1:2],i*2)}
  const u={t:{value:0},R:{value:R3},flt:{value:0},lon:{value:0},k:{value:h*dpr/(2*tan)},px:{value:dpr},mw:{value:D*tan*asp*.95/Math.PI},go:{value:C.go},rush:{value:C.rush},gat:{value:C.gather},ct:{value:C.cast},cst:{value:0},sep:{value:0},lit:{value:1},
    res:{value:new T.Vector2(w*dpr,h*dpr)},z:{value:1},c:{value:new T.Vector2()},u0:{value:h*dpr/(2*tan*D)*.1}};
  // colour is blended, transparency of the canvas is left to the backdrop
  const over={transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
  // backdrop with the hexagon that opens onto the page
  const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform vec2 res,c;uniform float t,go,z,u0,rush,ct,lit;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
   void main(){vec2 q=gl_FragCoord.xy-res*.5;float d=length(q)/length(res*.5);vec3 a=mix(vec3(.052,.185,.147),vec3(.013,.052,.042),smoothstep(0.,1.,d))*mix(.28,1.,lit);
    vec2 m=(gl_FragCoord.xy-c)/u0;float r=length(m);float gl=smoothstep(rush,ct,t)*.5+exp(-pow((t-ct)*3.2,2.));a+=vec3(.42,.66,.22)*gl*exp(-r/(34.+gl*26.))*.40;
    a+=(h(gl_FragCoord.xy)-.5)*.010;
    vec2 e=abs(m);float x=max(e.x,e.x*.4856+e.y*.8742);float s=x-27.*z;float o=step(go,t);float op=mix(1.,smoothstep(-1.2,1.2,s*u0),o);
    a+=vec3(.74,.92,.45)*exp(-max(s,0.)/(5.+z*2.))*o*.75;gl_FragColor=vec4(a*op,op);}`}));bg.frustumCulled=false;bg.renderOrder=-2;S.add(bg);
  // dark globe body with an atmosphere edge
  const ball=new T.Mesh(new T.SphereGeometry(1,64,40),new T.ShaderMaterial({uniforms:{a:{value:1},lit:u.lit},...over,vertexShader:'varying vec3 n,p;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float a,lit;varying vec3 n,p;void main(){float f=1.-max(0.,dot(normalize(n),normalize(-p)));vec3 c=vec3(.014,.06,.048)+vec3(.30,.62,.36)*pow(f,3.2)*.75;gl_FragColor=vec4(c*a*lit,a*.86);}'}));ball.scale.setScalar(R3*.992);ball.renderOrder=-1;S.add(ball);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(to,3));geo.setAttribute('ll',new T.BufferAttribute(ll,3));geo.setAttribute('se',new T.BufferAttribute(se,4));geo.setAttribute('dr',new T.BufferAttribute(dr,2));
  // on the way in, some dots turn into stone, sand, water and fibre; they land as solid lime
  const pts=new T.Points(geo,new T.ShaderMaterial({...over,uniforms:u,vertexShader:`attribute vec3 ll;attribute vec4 se;attribute vec2 dr;uniform float t,R,flt,lon,k,px,mw,go,rush,gat,cst,sep,lit;varying vec4 vc;varying vec3 vk;
   void main(){float lo=ll.x-lon;vec3 s=vec3(cos(ll.y)*sin(lo),sin(ll.y),cos(ll.y)*cos(lo));
    vec3 f=vec3(ll.x*mw,(ll.y-.22)*mw*1.05,0.);vec3 b=mix(s*R,f,flt);
    float face=mix(smoothstep(-.05,.35,s.z),1.,flt);
    float q=clamp((t-rush-length(b.xy)*.03-se.x*.2)/gat,0.,1.);float e=q*q*(3.-2.*q);e=mix(e,1.-pow(1.-q,4.),.35);
    float sw=q*(1.-q)*4.;vec3 g=vec3(position.xy+dr*sep,0.);vec3 p=mix(b,g,e);vec2 o=normalize(p.xy+.001);p.xy+=vec2(-o.y,o.x)*sw*(1.1+se.y*2.4);p.z+=sw*(se.z*6.-.6);
    vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
    float ty=se.w<.085?1.:se.w<.125?2.:se.w<.19?3.:se.w<.5?4.:0.;float mat=ty>0.?smoothstep(.12,.45,q)*(1.-smoothstep(.80,.99,q)):0.;
    float tw=.62+.38*sin(t*(2.+se.x*5.)+se.y*6.28);float a=mix(ll.z*tw*face*mix(.45,1.,lit),mix(1.,.9,se.z),smoothstep(0.,.35,q));
    float big=ty==1.?.20+.26*se.x*se.x:ty==2.?.17+.08*se.x:ty==3.?.42:.075;
    float w=mix(mix(.055+.02*se.x,.075,e),big,mat)*(1.+1.7*(1.-lit));gl_PointSize=clamp(w*k/max(.1,-m.z),1.2*px,30.*px);
    vec3 lime=mix(vec3(.55,.86,.24),vec3(.85,.9,.84),position.z);vec3 cl=mix(vec3(.34,.62,.42),lime,smoothstep(.1,.9,q));cl=mix(cl,vec3(.8,1.,.5),sw*.4);
    vec3 mc=ty==1.?mix(vec3(.50,.52,.49),vec3(.72,.68,.60),se.y):ty==2.?vec3(.62,.86,.90):ty==3.?vec3(.93,.95,.90):mix(vec3(.80,.70,.50),vec3(.62,.60,.55),se.y);
    vc=vec4(mix(cl,mc,mat),a*(1.-cst)*mix(.95,mix(.55,1.,step(.5,1.-ll.z)*.25),e));vk=vec3(ty,mat,se.y*6.2832+t*(se.x-.5)*7.);if(a<.01||cst>.99)gl_Position=vec4(9.);}`,
   fragmentShader:`varying vec4 vc;varying vec3 vk;void main(){vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;float d=length(p);float dot_=smoothstep(1.,.55,d);vec3 c=vc.rgb*dot_;float a=dot_;float op=0.;
    if(vk.y>.02&&vk.x>.5&&vk.x<3.5){vec3 c2;float a2;
     if(vk.x<1.5){float an=atan(p.y,p.x)+vk.z;float rr=.84+.10*sin(an*3.)+.06*sin(an*5.+1.7);a2=1.-smoothstep(.92,1.,d/rr);vec3 n=normalize(vec3(p,sqrt(max(0.,1.-d*d))+.2));n=normalize(floor(n*3.+.5)/3.*.5+n*.6);c2=vc.rgb*(.22+1.05*max(0.,dot(n,normalize(vec3(-.5,.75,.6)))));}
     else if(vk.x<2.5){a2=(1.-smoothstep(.8,.95,d));float rim=smoothstep(.45,.9,d);float hi=1.-smoothstep(.0,.26,length(p-vec2(-.32,.36)));c2=vc.rgb*(.22+.7*rim)+hi;a2*=.45+.4*rim+.5*hi;a2=min(a2,1.);}
     else{vec2 q=vec2(cos(vk.z)*p.x+sin(vk.z)*p.y,-sin(vk.z)*p.x+cos(vk.z)*p.y);q.y+=.12*q.x*q.x;a2=(1.-smoothstep(.05,.12,abs(q.y)))*(1.-smoothstep(.85,.95,abs(q.x)));c2=vc.rgb*(.75+.35*(1.-abs(q.y)*8.));}
     c=mix(c,c2*a2,vk.y);a=mix(a,a2,vk.y);op=vk.y*a2;}
    if(a<=.004)discard;gl_FragColor=vec4(c*vc.a,op*vc.a);}`}));pts.frustumCulled=false;S.add(pts);

  // ---- words, lines and sparks ----
  const seg=s=>[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s)].map(x=>x.segment);
  const unit=wide?clamp(Math.min(w/1440,h/810),.62,1.6):clamp(w/390,.8,1.25),fsFirst=(wide?38:20)*unit,fsMain=(wide?25:16.5)*unit,fsQuiet=(wide?14:11.5)*unit,cx=w/2,ppu=h/(2*tan*D)*.1,my=h/2-CY*ppu,sh=ppu;
  const list=[{text:C.first,place:C.seattle,at:C.firstAt,phone:C.firstPhone,in:0,first:true,out:C.firstOut},...C.searches].map((q,i)=>({...q,i,pos:wide?q.at:q.phone,ch:seg(q.text)})).filter(q=>q.pos);
  const v=new T.Vector3(),onMap=(lo,la)=>{const l=lo/DEG,b=la/DEG,o=l-u.lon.value,f=u.flt.value,s=[Math.cos(b)*Math.sin(o),Math.sin(b),Math.cos(b)*Math.cos(o)],m=u.mw.value;
    v.set(lerp(s[0]*R3,l*m,f),lerp(s[1]*R3,(b-.22)*m*1.05,f),lerp(s[2]*R3,0,f)).project(cam);return[(v.x+1)*w/2,(1-v.y)*h/2,lerp(smooth(ramp(s[2],.05,.35)),1,f)]};
  const glow=(x,y,rad,a)=>{if(a<=0||rad<=0)return;const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,`rgba(235,255,200,${a})`);q.addColorStop(.18,`rgba(189,235,115,${a*.7})`);q.addColorStop(1,'rgba(140,210,80,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,rad,0,TAU);g.fill()};
  const wide_=(s,fs)=>{g.font=`600 ${fs}px ${FONT}`;return g.measureText(s).width+fs*3.5};
  function box(q,x,y,fs,k,t,a,hot){const W=wide_(q.text,fs),H=fs*2.35,typed=q.ch.slice(0,Math.floor(k*q.ch.length+1e-6)).join('');
    g.save();g.globalAlpha=a;g.translate(x,y);const sc=1+.05*Math.sin(Math.PI*clamp(hot));g.scale(sc,sc);
    g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=fs*1.1*dpr;g.shadowOffsetY=fs*.3*dpr;g.beginPath();g.roundRect(-W/2,-H/2,W,H,H/2);g.fillStyle=hot>.35?'#BDEB73':'#F7F7F2';g.fill();g.shadowColor='transparent';
    g.strokeStyle='#123B32';g.lineWidth=fs*.13;g.lineCap='round';const ix=-W/2+fs*1.15;g.beginPath();g.arc(ix,-fs*.06,fs*.33,0,TAU);g.moveTo(ix+fs*.25,fs*.19);g.lineTo(ix+fs*.47,fs*.41);g.stroke();
    g.font=`600 ${fs}px ${FONT}`;g.fillStyle='#182523';g.textAlign='left';const tx=-W/2+fs*2.05;g.fillText(typed,tx,fs*.36);
    if(hot<=0&&!q.quiet&&(k<1||Math.floor(t*3.2)%2===0)){g.fillStyle='#123B32';g.fillRect(tx+g.measureText(typed).width+fs*.08,-fs*.55,Math.max(1.2,fs*.08),fs*1.1)}g.restore()}
  // a box breaks into points that travel to the mark, or home to their place on the map
  function dissolve(q,x,y,fs,t){const T0=q.out,dur=.75;if(t<T0||t>T0+dur+.3)return;const W=wide_(q.text,fs),H=fs*2.35,[mx,my2]=onMap(...q.place),ex=C.toCentre?cx:mx,ey=C.toCentre?my:my2,rr=rng(q.i*97+5),M=q.quiet?40:110;
    g.globalCompositeOperation='lighter';for(let i=0;i<M;i++){const a=(rr()-.5)*W,b=(rr()-.5)*H,s=rr(),d=rr(),f=ramp(t,T0+s*.25,T0+s*.25+dur),e=f*f*(3-2*f),bend=Math.sin(Math.PI*e)*(d-.5)*120*unit;if(f>=1)continue;
      const X=lerp(x+a,ex,e)+bend*.6,Y=lerp(y+b,ey,e)-bend,z=(q.quiet?1.1:1.7)*unit*(1-.4*e)*(.6+d);g.fillStyle=`rgba(${d>.5?'214,240,170':'247,247,242'},${(q.quiet?.5:.95)*(1-f*f*f)})`;g.fillRect(X-z/2,Y-z/2,z,z)}
    g.globalCompositeOperation='source-over'}
  const piece=(c,a,s,dx=0,dy=0)=>{if(a<=0)return;g.globalAlpha=a;const W=cw/K*sh*s,H=ch/K*sh*s;g.drawImage(c,cx-W/2+dx*sh*s,my+(BOX.top-4)*sh*s+dy*sh*s,W,H);g.globalAlpha=1};
  const LINKS=[[0,1],[1,2],[2,3],[3,4],[2,5],[0,6],[4,7],[5,8],[1,6],[4,5]],HUBS=[C.seattle,[-79.4,43.7],[2.35,48.9],[55.3,25.2],[116.4,39.9],[36.8,-1.3],[-46.6,-23.5],[139.7,35.7],[151.2,-33.9]];

  function words(t){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.textBaseline='alphabetic';
    const sea=t-C.press;if(sea>0&&sea<1.5&&t<C.rush){const[X,Y,a]=onMap(...C.seattle);glow(X,Y,26*unit,a*Math.exp(-sea*1.6));g.strokeStyle=`rgba(189,235,115,${a*.8*(1-sea/1.5)})`;g.lineWidth=2*unit;g.beginPath();g.arc(X,Y,(6+70*(1-Math.pow(1-sea/1.5,3)))*unit,0,TAU);g.stroke()}
    // each search has a pulse at its place and a thin line to it
    for(const q of list){const a0=q.first?C.pull[1]-.15:q.in,a=ramp(t,a0,a0+.25)*(1-ramp(t,q.out-.05,q.out+.1));if(a<=0)continue;const[X,Y,vis]=onMap(...q.place),k=a*vis*(q.quiet?.45:1);if(k<=.01)continue;
      if(!q.quiet){g.strokeStyle=`rgba(189,235,115,${.6*k})`;g.lineWidth=1.3*unit;g.beginPath();g.moveTo(q.pos[0]*w,q.pos[1]*h);g.lineTo(X,Y);g.stroke()}
      glow(X,Y,(q.quiet?7:11)*unit,k);const s=t-a0;if(s<.8&&!q.first){g.strokeStyle=`rgba(189,235,115,${k*(1-s/.8)})`;g.lineWidth=1.5*unit;g.beginPath();g.arc(X,Y,(4+34*smooth(s/.8))*unit,0,TAU);g.stroke()}}
    // connections between regions
    if(C.links){const[a,b]=C.links,out=1-ramp(t,C.rush-.1,C.rush+.35);if(t>a&&out>0){LINKS.forEach(([i,j],n)=>{const s=a+n*(b-a-.7)/LINKS.length,f=smooth(ramp(t,s,s+.7));if(f<=0)return;const A=onMap(...HUBS[i]),B=onMap(...HUBS[j]),X=(A[0]+B[0])/2,Y=(A[1]+B[1])/2-Math.hypot(A[0]-B[0],A[1]-B[1])*.24;
        g.strokeStyle=`rgba(189,235,115,${.42*out})`;g.lineWidth=1.1*unit;g.beginPath();let e;for(let k=0;k<=40*f;k++){const c=Math.min(f,k/40),o=1-c;e=[o*o*A[0]+2*o*c*X+c*c*B[0],o*o*A[1]+2*o*c*Y+c*c*B[1]];g[k?'lineTo':'moveTo'](...e)}g.stroke();if(e)glow(e[0],e[1],9*unit,.85*out)})}}
    // quiet boxes sit behind the ones meant to be read
    for(const q of [...list].sort((a,b)=>(b.quiet?1:0)-(a.quiet?1:0))){let x=q.pos[0]*w,y=q.pos[1]*h,fs=q.quiet?fsQuiet:fsMain,k,a,hot=0;
      if(q.first){const m=smooth(ramp(t,C.pull[0]+.05,C.pull[1]-.05));x=lerp(cx,x,m);y=lerp(h/2,y,m);fs=lerp(fsFirst,fsMain*.86,m);k=ramp(t,...C.type);a=smooth(ramp(t,C.fade*.25,C.fade*.25+.3));hot=ramp(t,C.press,C.press+.1)*(1-ramp(t,C.press+.2,C.press+.4))}
      else{if(t<q.in-.05)continue;k=q.type?ramp(t,q.in+.05,q.in+.05+q.type):1;a=smooth(ramp(t,q.in,q.in+.18));fs*=lerp(.8,1,a);a*=q.quiet?.5:1}
      const gone=ramp(t,q.out,q.out+.16);if(gone<1)box(q,x,y,fs,k,t,a*(1-gone),hot);dissolve(q,x,y,fs,t)}
    // the line, whole by its full time and held
    if(C.line){const L=C.line,out=smooth(ramp(t,L.out,L.out+.3)),fs=(wide?(L.box?46:57):15)*unit,y=h*.5;if(t>L.in&&out<1){
      if(L.box){const a=smooth(ramp(t,L.in,L.in+.25));box({text:L.text,ch:seg(L.text)},cx,y,fs*lerp(.9,1,a),1,t,a*(1-out),0)}
      else{const H=fs*2.6,s=g.createLinearGradient(0,y-H,0,y+H),a=smooth(ramp(t,L.in,L.full))*(1-out);s.addColorStop(0,'rgba(5,20,16,0)');s.addColorStop(.5,`rgba(5,20,16,${.82*a})`);s.addColorStop(1,'rgba(5,20,16,0)');g.fillStyle=s;g.fillRect(0,y-H,w,H*2);
        g.font=`700 ${fs}px ${FONT}`;g.textAlign='left';const W=L.text.split(' '),sp=g.measureText(' ').width,ws=W.map(x=>g.measureText(x).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(W.length-1);let x=cx-tot/2;
        W.forEach((s,i)=>{const d=(L.full-L.in-.25)*i/(W.length-1),e=smooth(ramp(t,L.in+d,L.in+d+.25));g.globalAlpha=e*(1-out);g.fillStyle='#fff';g.fillText(s,x,y+fs*.34+(1-e)*fs*.3);x+=ws[i]+sp});g.globalAlpha=1}}}
    // the three pieces close, then rest as the exact flat logo
    const solid=smooth(ramp(t,C.cast-.32,C.cast-.04)),z=u.z.value,sep=u.sep.value*10;
    if(t<C.end)marks.forEach((c,i)=>piece(c,solid,z,OUT[i][0]*sep,-OUT[i][1]*sep));
    piece(wordC,smooth(ramp(t,C.cast+.02,C.cast+.28))*(1-ramp(t,C.go,C.go+.2)),lerp(1,1.5,smooth(ramp(t,C.go,C.go+.3))));
    const ta=smooth(ramp(t,C.cast+.18,C.cast+.42))*(1-ramp(t,C.go,C.go+.15));if(ta>0){const fs=Math.max(13,9*sh);g.globalAlpha=ta;g.font=`600 ${fs}px ${FONT}`;g.fillStyle='#BDEB73';g.textAlign='center';g.fillText(C.tagline,cx,my+128*sh);g.globalAlpha=1}
    const fl=t-C.cast;if(fl>-.05&&fl<.9){g.globalCompositeOperation='lighter';glow(cx,my,Math.max(w,h)*.40,.42*Math.exp(-Math.pow(fl*7,2)));const q=ramp(fl,0,.85),e=1-Math.pow(1-q,3);g.strokeStyle=`rgba(189,235,115,${.6*(1-q)})`;g.lineWidth=lerp(7,.5,q)*unit;g.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6,R=(50+e*170)*sh;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*R,my+Math.sin(a)*R)}g.closePath();g.stroke();g.globalCompositeOperation='source-over'}
    // a film ends on the address
    if(C.address&&t>C.address.in-.3){const A=C.address,a=smooth(ramp(t,A.in-.3,A.in+.1));g.fillStyle=`rgba(5,20,16,${.62*a})`;g.fillRect(0,0,w,h);box({text:A.text,ch:seg(A.text)},cx,h/2,54*unit*lerp(.92,1,a),ramp(t,A.in,A.full),t,a,0)}
  }
  const zMax=1.3*Math.hypot(w,h)/(27*ppu);
  function pose(t){u.t.value=t;const p=smooth(ramp(t,...C.pull)),fl=wide&&C.flat?smooth(ramp(t,...C.flat)):0;u.flt.value=fl;u.lit.value=smooth(ramp(t,0,C.fade));
    let L=C.spin[0][1];for(let i=1;i<C.spin.length;i++){const[a,x]=C.spin[i-1],[b,y]=C.spin[i];if(t>=a)L=lerp(x,y,i===1?ramp(t,a,b):smooth(ramp(t,a,b)))}u.lon.value=L/DEG;
    const la=44/DEG,ex=1-Math.pow(1-p,2);cam.position.set(0,lerp(R3*Math.sin(la),0,ex),lerp(R3*Math.cos(la)+1.7-Math.min(t,2)*.12,D,ex));cam.rotation.set(0,0,0);cam.updateMatrixWorld();
    const a=(1-fl)*(1-fl)*(1-smooth(ramp(t,C.rush-.1,C.rush+.5)));ball.material.uniforms.a.value=a;ball.visible=a>.002;
    const s=ramp(t,C.cast-.34,C.cast);u.sep.value=1.5*(1-s*s*s);
    u.cst.value=smooth(ramp(t,C.cast-.12,C.cast+.1));
    u.z.value=t<C.go?1:Math.pow(zMax,Math.pow(ramp(t,C.go,C.end-.06),1.25));u.c.value.set(cx*dpr,(h-my)*dpr)}
  pose(C.pull[1]);await G.compileAsync(S,cam);
  return{duration:C.end,reveal:C.go+.03,frame(t){pose(t);G.clear();if(t<C.end)G.render(S,cam);words(t)},dispose(){geo.dispose();G.dispose();G.forceContextLoss();ui.remove()}};
}
