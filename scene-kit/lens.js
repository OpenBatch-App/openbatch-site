/* The camera for the drawn scenes. A shot list is [[start, x, y, zoom, ease], ...] in the drawing's own units; zoom 1 is the scene's normal framing.
   Far layers are given a smaller share of each move, so hills hold back while people come forward. Every value depends only on time, so pausing, jumping and looping need nothing extra. */
window.__obCam=(()=>{
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),E={io:p=>p<.5?4*p*p*p:1-Math.pow(2-2*p,3)/2,soft:p=>p*p*(3-2*p),in:p=>p*p*p,out:p=>1-Math.pow(1-p,3),lin:p=>p};
 /* zoom changes by ratio, and what is looked at travels in a straight line over the screen */
 const go=(a,b,p)=>{const z=a[2]*Math.pow(b[2]/a[2],p),w=Math.abs(b[2]/a[2]-1)<.02?p:(1/a[2]-1/z)/(1/a[2]-1/b[2]);return[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,z]};
 const at=(K,t)=>{if(t<=K[0][0])return K[0].slice(1,4);for(let i=1;i<K.length;i++)if(t<=K[i][0])return go(K[i-1].slice(1,4),K[i].slice(1,4),(E[K[i][4]]||E.io)(clamp((t-K[i-1][0])/(K[i][0]-K[i-1][0]))));return K[K.length-1].slice(1,4)};
 /* a short jolt that dies away: when something breaks or lands */
 const jolt=(t,a)=>t<0||t>.4?[0,0]:[a*Math.exp(-t*11)*Math.sin(t*74),a*Math.exp(-t*11)*Math.cos(t*61)];
 /* one layer: v is its share of the sideways move (1 = the ground people stand on), hz the horizon it stands on, V and cy the picture's width and middle height */
 const layer=(c,v,hz,V,cy,o='')=>{const[X,Y,z]=c,s=Math.pow(z,v<1?.12+v*.75:v),x=V/2-(v*X-v*V/2+V/2)*s,y=cy+(hz-Y)*z-hz*s;return`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})${o}`};
 /* the travelling scenes (448 by 280): c is the camera, m the place on this layer that sits mid-picture, v how much of the zoom the layer takes, dy its own drop */
 const put=(e,c,v,m,dy=0)=>{const q=Math.pow(c[2],v);e.setAttribute('transform',`translate(${(224-m*q).toFixed(1)} ${(288+(322-c[1])*c[2]-322*q+dy*q).toFixed(1)}) scale(${q.toFixed(4)})`)};
 return{at,go,jolt,layer,put,clamp,E}})();
