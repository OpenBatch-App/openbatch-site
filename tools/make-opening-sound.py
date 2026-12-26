# The sound of the opening, made from scratch (no samples), one file per layer so each can be mixed or replaced.
# usage: cp opening/cuts.js /tmp/cuts.mjs; node --input-type=module -e "import * as c from '/tmp/cuts.mjs';console.log(JSON.stringify(c))" > cuts.json
#        python3 tools/make-opening-sound.py cuts.json outdir        needs numpy and scipy
import json,sys,wave
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; r=np.random.default_rng(8)
def flt(x,f,kind): return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x)
bp=lambda x,a,b:flt(x,[a,b],'band'); lp=lambda x,f:flt(x,f,'low'); hp=lambda x,f:flt(x,f,'high')
def score(C,dur):
    N=int(SR*dur); T=np.arange(N)/SR; noise=lambda:r.standard_normal(N)
    env=lambda *p:np.interp(T,*zip(*p))
    rms=lambda x:x/(np.sqrt((x**2).mean())+1e-9)
    def add(o,s,t,pan=0):
        i=int(t*SR); n=min(len(s),N-i)
        if n>0: o[i:i+n,0]+=s[:n]*np.sqrt((1-pan)/2); o[i:i+n,1]+=s[:n]*np.sqrt((1+pan)/2)
    def dec(tau,d,att=.001): t=np.arange(int(SR*d))/SR; return t,np.minimum(1,t/att)*np.exp(-t/tau)
    def room(x,tau=.35,mix=.25):
        o=x.copy()
        for c in (0,1):
            q=np.random.default_rng(c+1); n=int(SR*1.4); ir=lp(q.standard_normal(n),4200)*np.exp(-np.arange(n)/SR/tau); o[:,c]+=mix*fftconvolve(x[:,c],ir/np.sqrt((ir**2).sum()))[:N]
        return o
    z=lambda:np.zeros((N,2)); L={}
    cast,rush,go,end=C['cast'],C['rush'],C['go'],C['end']; hush=cast-.20
    # a low hum that widens as the world joins in, and stops just before the pieces meet
    e=env((0,0),(C['fade']+.4,.6),(C['pull'][1],.8),(rush,1),(hush-.12,1.05),(hush,0),(dur,0)); w=env((0,.05),(C['pull'][1],.35),(rush,.9),(dur,.9))
    hum=sum(a*np.sin(2*np.pi*f*T+p) for f,a,p in ((55,.9,0),(110,.5,1),(110.7,.4,2),(165,.22,3))); side=sum(a*np.sin(2*np.pi*f*T+p) for f,a,p in ((82.6,.4,0),(220.9,.16,2),(331,.08,4))); air=rms(bp(noise(),250,900))*.10
    L['atmosphere']=np.stack([(hum+air+side*w)*e,(hum+air-side*w)*e],1)*.055
    # keys: one soft click for each letter
    k=z()
    def keys(text,a,b,g):
        n=len(text)
        for i in range(n):
            t,d=dec(.006,.07); s=bp(r.standard_normal(len(t)),1400+r.uniform(-250,350),4600)*d; t2,d2=dec(.018,.07); s+=.5*np.sin(2*np.pi*r.uniform(170,215)*t2)*d2
            add(k,s*g*r.uniform(.65,1),a+(b-a)*(i+1)/n,r.uniform(-.12,.12))
    keys(C['first'],*C['type'],.5); t,d=dec(.03,.2); add(k,(bp(r.standard_normal(len(t)),500,2600)*d+.6*np.sin(2*np.pi*140*t)*d)*.55,C['press'])
    for q in C['searches']:
        if q.get('type'): keys(q['text'],q['in']+.05,q['in']+.05+q['type'],.16)
    if C.get('address'): keys(C['address']['text'],C['address']['in'],C['address']['full'],.42)
    L['typing']=k*.5
    # a short tone for each new place on the globe, higher and wider as they come
    p=z(); sc=[440,554.4,659.3,740,880,987.8,1108.7,1318.5]
    def ping(f,at,pan,g): t,d=dec(.10,.5,.004); add(p,(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*2*f*t)*np.exp(-t/.04))*d*g,at,pan)
    ping(440,C['press']+.02,-.25,.5)
    for i,q in enumerate(sorted(C['searches'],key=lambda q:q['in'])): ping(sc[i%8],q['in'],np.clip(q['place'][0]/150,-.85,.85),.18 if q.get('quiet') else .42)
    if C.get('links'):
        a,b=C['links']
        for n in range(10): ping(sc[(n*3)%8]*(1 if n%2 else .5),a+n*(b-a-.7)/10+.5,(-1)**n*(.2+.07*n),.15)
    L['pulses']=room(p*.22,.5,.5)
    # sand and stone gathering, rising, then silence
    G=z(); span=hush-.05-rush; M=int(1500*span)
    for u in np.sort(r.beta(2.4,1.0,M)):
        n=int(SR*.02); lo=r.uniform(500,2200)*(1+u); add(G,bp(r.standard_normal(n),lo,min(lo*2.6,12000))*np.exp(-np.arange(n)/SR/r.uniform(.0012,.006))*r.uniform(.15,1)*(.25+u),rush+u*span,r.uniform(-1,1)*(1-.7*u))
    e=env((0,0),(rush,0),(rush+span*.6,.35),(hush-.06,1),(hush,0),(dur,0)); sw=rms(bp(noise(),180,700))*e*.10; L['gathering']=G*env((0,1),(hush-.06,1),(hush-.02,0),(dur,0))[:,None]*.17+np.stack([sw,sw],1)
    # the three pieces lock: a deep, controlled impact with a warm tail
    I=z(); t=np.arange(int(SR*3))/SR; f=50+72*np.exp(-t/.028); body=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.36); q=lambda a,b,tau:bp(r.standard_normal(len(t)),a,b)*np.exp(-t/tau)
    s=np.tanh(1.6*(body+q(180,900,.035)*.55+q(1500,5200,.007)*.3)); s+=.38*sum((1/(i+1.4))*np.sin(2*np.pi*110*m*t)*np.minimum(1,t/.02)*np.exp(-t/(1.1/(1+.28*i))) for i,m in enumerate((1,1.5,2,3,4)))
    add(I,s,cast); L['impact']=room(I,.38,.22)*.42
    # through the mark: moving air, then a steel trowel closing the surface
    E=z(); mid=(go+end)/2; wsh=rms(bp(noise(),220,1500))*env((0,0),(go-.1,0),(mid,1),(end+.15,0),(dur+1,0))*.10; E+=np.stack([wsh*env((0,1),(go,1),(end,.4),(dur,.4)),wsh*env((0,.4),(go,.4),(end,1),(dur,1))],1)
    a,b=mid,min(end+.55,dur-.02); x=np.clip((T-a)/(b-a),0,1); fc=1100+3000*np.sin(np.pi*x*.55); scr=noise(); tr=sum(bp(scr,c*.8,c*1.25)*np.exp(-((fc-c)/520)**2) for c in np.linspace(900,4500,9)); ring=sum(g*np.sin(2*np.pi*np.cumsum(m*(1+.015*x))/SR) for m,g in ((3110,.04),(4870,.028)))
    e=np.sin(np.pi*x)**1.3*((T>=a)&(T<=b)); tr=(rms(tr)*.30+ring)*e; pan=env((0,-.5),(a,-.5),(b,.5),(dur+1,.5)); E+=np.stack([tr*np.sqrt((1-pan)/2),tr*np.sqrt((1+pan)/2)],1)*.8
    L['entry']=room(E,.25,.15)
    fade=env((0,1),(dur-.25,1),(dur,0))[:,None]
    return {k:v*fade for k,v in L.items()}
def save(p,x): w=wave.open(p,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close()
# How loud each layer peaks, in dB. The impact leads; a narration recorded afterwards sits above everything else.
PEAK={'atmosphere':-21,'typing':-17,'pulses':-19,'gathering':-13,'impact':-3.5,'entry':-13}
C=json.load(open(sys.argv[1]))
for cut,name,dur in (('WEBSITE','website',8.0),('WEBSITE_PLANT','website-plant',9.9),('FILM','film',14.0),('FILM_PLANT','film-plant',14.0)):
    L={k:v*10**(PEAK[k]/20)/np.abs(v).max() for k,v in score(C[cut],dur).items()}; mix=sum(L.values()); g=min(1,.70/np.abs(mix).max())
    for k,v in L.items(): save(f'{sys.argv[2]}/{name}-{k}.wav',v*g)
    save(f'{sys.argv[2]}/{name}-mix.wav',mix*g)
    print(name,'peak dB',round(20*np.log10(np.abs(mix*g).max()),1),'rms/s',[round(20*np.log10(np.sqrt((mix[i*SR//2:(i+1)*SR//2]**2).mean())*g+1e-6)) for i in range(int(dur*2))])
