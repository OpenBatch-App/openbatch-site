const TM=require('./timing.js'),fs=require('fs');
const dx=3,X0=1376,Z0=-6,NX=118,NZ=46,dt=4e-4,g=430,K=3.6e5,Gs=1.2e5,TY=+process.argv[2]||2200,LAM=+process.argv[3]||.004,sp=1.7,V0=sp*sp;
const px=[],pz=[],vx=[],vz=[],C=[],J=[],sxx=[],sxz=[];let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const add=(x,z,u,w)=>{px.push(x);pz.push(z);vx.push(u);vz.push(w);C.push([0,0,0,0]);J.push(1);sxx.push(0);sxz.push(0)};
for(let x=1540;x<1716;x+=sp)for(let z=.8;z<Math.min(14,(x-1540)*.42);z+=sp)add(x+rnd()*.4,z+rnd()*.4,0,0);
const frames=[],T0=9.3,T1=14.6;let t=T0,emitted=0,trav=0,nextF=T0;const N=NX*NZ,gm=new Float64Array(N),gx=new Float64Array(N),gz=new Float64Array(N);const VOL=+process.argv[4]||3300;
while(t<T1){
 const til=TM.tilt(t),f0=TM.c((til-34)/22),H=8+18*f0,v=95;
 if(til>34&&emitted<VOL&&t<11.3){trav+=v*dt;if(trav>=sp){trav-=sp;const a=til*Math.PI/180,lx=1450+4*Math.cos(a)+48*Math.sin(a),lz=359-(348+4*Math.sin(a)-48*Math.cos(a)),ux=.6,uz=-.8;
  for(let h=0;h<H;h+=sp){add(lx-h*.8+rnd()*.3,lz-h*.6+rnd()*.3,ux*v,uz*v);emitted+=V0}}}
 gm.fill(0);gx.fill(0);gz.fill(0);const n=px.length;
 for(let p=0;p<n;p++){const X=(px[p]-X0)/dx,Z=(pz[p]-Z0)/dx,i=Math.floor(X-.5),j=Math.floor(Z-.5),fx=X-i,fz=Z-j,wx=[.5*(1.5-fx)**2,.75-(fx-1)**2,.5*(fx-.5)**2],wz=[.5*(1.5-fz)**2,.75-(fz-1)**2,.5*(fz-.5)**2],c=C[p];
  const P=J[p]<1?K*(J[p]-1):0,s=-dt*V0*4/(dx*dx),a=s*(P+sxx[p])+V0*c[0],b=s*sxz[p]+V0*c[1],d=s*sxz[p]+V0*c[2],e=s*(P-sxx[p])+V0*c[3];
  for(let u=0;u<3;u++)for(let v=0;v<3;v++){const w=wx[u]*wz[v],k=(i+u)*NZ+j+v,ax=(u-fx)*dx,az=(v-fz)*dx;gm[k]+=w*V0;gx[k]+=w*(V0*vx[p]+a*ax+b*az);gz[k]+=w*(V0*vz[p]+d*ax+e*az)}}
 const R=TM.rake(t),R2=TM.rake(t+.01),rv=(R2.x-R.x)/.01;
 for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const k=i*NZ+j;if(gm[k]<=0)continue;gx[k]/=gm[k];gz[k]=gz[k]/gm[k]-g*dt;const x=X0+i*dx,z=Z0+j*dx;
  if(z<=0){gz[k]=Math.max(0,gz[k]);gx[k]*=z<0?0:.96}
  if(i<3||x<1400||x>1712)gx[k]=0;
  if(R.pull&&x>R.x-3&&x<R.x+4&&z>R.z-1&&z<R.z+22&&t>10.4)gx[k]=Math.max(gx[k],rv)}
 for(let p=0;p<n;p++){const X=(px[p]-X0)/dx,Z=(pz[p]-Z0)/dx,i=Math.floor(X-.5),j=Math.floor(Z-.5),fx=X-i,fz=Z-j,wx=[.5*(1.5-fx)**2,.75-(fx-1)**2,.5*(fx-.5)**2],wz=[.5*(1.5-fz)**2,.75-(fz-1)**2,.5*(fz-.5)**2];
  let u0=0,w0=0,a=0,b=0,c=0,d=0;for(let u=0;u<3;u++)for(let v=0;v<3;v++){const w=wx[u]*wz[v],k=(i+u)*NZ+j+v,gu=gx[k],gw=gz[k];u0+=w*gu;w0+=w*gw;const q=4*w/dx;a+=q*gu*(u-fx);b+=q*gu*(v-fz);c+=q*gw*(u-fx);d+=q*gw*(v-fz)}
  vx[p]=u0;vz[p]=w0;C[p]=[a,b,c,d];px[p]+=dt*u0;pz[p]=Math.max(.1,pz[p]+dt*w0);px[p]=TM.c(px[p],1400.1,1712);J[p]=Math.min(1.02,Math.max(.8,J[p]*(1+dt*(a+d))));
  const om=.5*(b-c),dd=.5*(a-d),sh=.5*(b+c),A=sxx[p],B=sxz[p];let na=A+dt*(2*Gs*dd+2*om*B),nb=B+dt*(2*Gs*sh-2*om*A);if(J[p]>1.015){na=nb=0}const m=Math.hypot(na,nb);if(m>TY){const r=1-(1-TY/m)*Math.min(1,dt/LAM);na*=r;nb*=r}sxx[p]=na;sxz[p]=nb}
 t+=dt;if(t>=nextF){frames.push({t:nextF,n,x:Float32Array.from(px),z:Float32Array.from(pz)});nextF+=1/24}}
fs.writeFileSync('mpm.json',JSON.stringify(frames.map(f=>({t:f.t,p:Array.from(f.x,(x,i)=>[+x.toFixed(1),+f.z[i].toFixed(1)])}))));console.log(frames.length,px.length,emitted);
