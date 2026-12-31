// the same code as TM in site-scene/flow.js: change both: when the tub tips, and where the rake head is
const TM=(()=>{const c=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=p=>(p=c(p),p*p*(3-2*p)),mix=(a,b,p)=>a+(b-a)*p;
const tilt=t=>t<9||t>12?0:t<10?64*ss(t-9):t<11.05?64+3*Math.sin((t-10)*24)*Math.exp(-(t-10)*5):64*(1-ss((t-11.05)/.95));
/* one stroke: lift and reach .5 s, set down .12, pull .73 */
const S0=10.6,P=1.35,far=[1494,1458,1466,1454],near=1508;
function rake(t){if(t<S0)return{x:near,z:15,pull:0,p:0,r:0,k:-1};const k=Math.floor((t-S0)/P),u=t-S0-k*P,X=far[k%4];
 if(u<.5){const e=ss(u/.5);return{x:mix(near,X,e),z:16+13*Math.sin(Math.PI*c(u/.5)),pull:0,p:0,r:u/.5,k}}
 if(u<.62)return{x:X,z:mix(16,11,ss((u-.5)/.12)),pull:0,p:0,r:1,k};
 const q=(u-.62)/.73,e=ss(q);return{x:mix(X,near,e),z:mix(11,15,e),pull:1,p:q,r:1,k}}
return{tilt,rake,c,ss,mix}})();if(typeof module!=='undefined')module.exports=TM;
