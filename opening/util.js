export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ramp=(t,a,b)=>clamp((t-a)/(b-a));
export const smooth=x=>x*x*(3-2*x);
export const lerp=(a,b,k)=>a+(b-a)*k;
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
