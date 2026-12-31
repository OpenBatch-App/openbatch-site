import json,base64,random,math
F=json.load(open('mpm.json'));DX=5;N=64;random.seed(4)
n0=len(F[0]['p']);nl=len(F[-1]['p'])
H=[]
for f in F:
  cols=[[] for _ in range(N)]
  for x,z in f['p']:
    i=int((x-1400)/DX)
    if 0<=i<N: cols[i].append(z)
  h=[]
  for c in cols:
    c.sort();top=0
    for z in c:
      if z-top>4.2:break
      top=z
    h.append(top+.8 if top else 0)
  H.append(h)
def sm(a,k):
  return [sum(a[max(0,min(len(a)-1,i+j))]*w for j,w in zip(range(-k,k+1),W[k]))/sum(W[k]) for i in range(len(a))]
W={1:[1,2,1],2:[1,3,4,3,1]}
H=[sm(sm(h,1),1) for h in H];T=list(zip(*H));T=[sm(list(c),2) for c in T];H=list(zip(*T))
hb=bytes(max(0,min(255,round(v*4))) for h in H for v in h)
# falling slug before it lands: outline by rows
S=[]
for f in F:
  if not 9.4<f['t']<10.25:continue
  rows={}
  for x,z in f['p'][n0:]:
    rows.setdefault(int(z/3),[]).append(x)
  S.append([round(f['t'],3),[[k*3+1.5,round(min(v)-1,1),round(max(v)+1,1)] for k,v in sorted(rows.items())]])
# stones: tracers
ids=random.sample(range(n0,nl),70)+random.sample(range(0,n0),46)
sb=bytearray()
for f in F:
  for i in ids:
    if i<len(f['p']): x,z=f['p'][i]
    else: x,z=1400,0
    sb+=bytes((max(0,min(255,round((x-1400)/320*255))),max(0,min(255,round(z*4)))))
open('flow.js','w').write('const FLOW={t0:%s,fps:24,n:%d,cols:%d,dx:%d,stones:%d,h:"%s",s:"%s",slug:%s};'%(F[0]['t'],len(F),N,DX,len(ids),base64.b64encode(hb).decode(),base64.b64encode(bytes(sb)).decode(),json.dumps(S,separators=(',',':'))))
