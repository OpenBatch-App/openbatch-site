# OpenBatch sound logo: three original takes, synthesised from scratch (no samples). Hit lands at 0.75 s in each.
import numpy as np, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; N=int(SR*2.9); T=np.arange(N)/SR; HIT=.75; r=np.random.default_rng(8)
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
noise=lambda:r.standard_normal(N)
def at(sig,t):
    o=np.zeros(N); i=int(t*SR); n=min(len(sig),N-i); o[i:i+n]=sig[:n]; return o
def decay(tau,n=N,att=.001): t=np.arange(n)/SR; return np.minimum(1,t/att)*np.exp(-t/tau)
def thud(f0=52,drop=70,tau=.34,click=.5):
    f=f0+drop*np.exp(-T/.028); body=np.sin(2*np.pi*np.cumsum(f)/SR)*decay(tau)
    knock=bp(noise(),180,900)*decay(.035)*.9+bp(noise(),1500,5200)*decay(.007)*click
    return np.tanh(1.7*(body+knock*.6))
def modes(fs,taus,amps): return sum(a*np.sin(2*np.pi*f*T+r.random()*6)*decay(t) for f,t,a in zip(fs,taus,amps))
def warm(root,parts=(1,1.5,2,3,4),tau=1.0,att=.02):
    return sum((1/(i+1.4))*np.sin(2*np.pi*root*p*(1+d)*T)*decay(tau/(1+.28*i),att=att) for i,p in enumerate(parts) for d in(-.0012,.0014))*.5
def grit(rate,a,b,lo,hi):   # aggregate clicks
    o=np.zeros(N)
    for t in np.sort(r.uniform(a,b,rate)):
        n=int(SR*.02); g=bp(r.standard_normal(n),*sorted((r.uniform(lo,hi*.6),hi)))*np.exp(-np.arange(n)/SR/r.uniform(.0015,.005)); o+=at(g*r.uniform(.2,1),t)
    return o
def room(x,tau=.32,mix=.22):
    outs=[]
    for s in(1,2):
        q=np.random.default_rng(s); n=int(SR*1.3); ir=lp(q.standard_normal(n),4200)*np.exp(-np.arange(n)/SR/tau); ir/=np.sqrt((ir**2).sum()); outs.append(x+mix*fftconvolve(x,ir)[:N])
    return np.stack(outs,1)
def env(points): return np.interp(T,*zip(*points))
def trowel():
    e=env([(0,0),(.05,.25),(.38,.95),(.62,.7),(.74,0),(3,0)]); scr=noise(); f=900+3600*np.clip(T/.7,0,1)**1.4
    out=np.zeros(N); edges=np.linspace(900,4500,9)
    for c in edges: out+=bp(scr,c*.8,c*1.25)*np.exp(-((f-c)/520)**2)
    ring=sum(np.sin(2*np.pi*np.cumsum(fr*(1+.02*T))/SR)*a for fr,a in((3110,.05),(4870,.035)))
    chat=1+.28*bp(noise(),20,60)/.05*.05
    return (out*.9*chat+ring*e)*e
def a():  # trowel sweep, deep thud, warm chord
    return trowel()*.36+at(thud(),HIT)+at(warm(110),HIT+.01)*.42
def b():  # three form pins and hammer knocks, then the slab drops
    x=np.zeros(N)
    for t,k in((.0+.06,.55),(.29,.7),(.52,.85)): x+=at((modes([1240*k+500,2790*k+700,4480],[.16,.10,.05],[.34,.22,.12])+thud(150,120,.05,.9)*.45),t)*k
    return x*.75+at(thud(46,80,.42),HIT)*1.05+at(modes([523.3,1046.5,1574],[.9,.5,.25],[.20,.10,.05]),HIT)+at(warm(130.8),HIT+.01)*.34
def c():  # stones pour down the chute, land, low engine-like bloom
    g=grit(520,.02,.74,900,7000)*env([(0,0),(.1,.35),(.6,1),(.75,.8),(.8,0),(3,0)])*.55
    rum=lp(noise(),120)*env([(0,0),(.7,1),(.78,0),(3,0)])*2.2
    tail=grit(46,HIT+.03,HIT+.5,1200,6000)*env([(0,1),(HIT,1),(1.4,0),(3,0)])*.22
    return g+rum*.6+tail+at(thud(49,95,.40,.8),HIT)*1.05+at(warm(98,(1,2,2.5,3,4),1.1,.06),HIT+.02)*.40
for n,f in(('1-trowel-and-thud',a),('2-hammer-and-slab',b),('3-stones-and-drop',c)):
    s=room(f()); s=hp(s.T,28).T; s*=np.interp(T,[0,2.3,2.89],[1,1,0])[:,None]; s=np.tanh(s/np.abs(s).max()*1.25); s*=.84/np.abs(s).max()
    w=wave.open(f'{sys.argv[1]}/{n}.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((s*32767).astype('<i2').tobytes()); w.close()
    e=[float(np.sqrt((s[int(t*SR):int((t+.1)*SR)]**2).mean())) for t in np.arange(0,2.8,.2)]; print(n,[round(x,3) for x in e], 'peak at',round(np.abs(s).max(1).argmax()/SR,3))
