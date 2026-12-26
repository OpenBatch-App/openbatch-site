"""Renders the cold-weather film on the home page, "Help test concrete in cold weather" (cold-scene/cold.mp4), with
Blender's Cycles (GPL, https://github.com/blender/blender). Three shots: finishing in the cold, unrolling an insulated
blanket over the slab, then snow on the covered slab. The mason, tools and materials come from film-learn.py.

  pip install bpy
  python tools/film-cold.py 0:276:1 1080 8 OUT      frames (first:last:step, or a list), width, samples, folder

Then: ffmpeg -framerate 24 -i OUT/cold-%04d.png -c:v libx264 -crf 23 -preset veryslow -pix_fmt yuv420p -movflags +faststart cold.mp4
Illustration only: Phase II is planned, not poured. Snow starts after the slab is covered, because fresh concrete is kept dry.
cold-scene/scene.js changes its caption at the times in SHOTS."""
import os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'film-learn.py')).read()
def part(a,b):
    """one section of film-learn.py, between two of its headings"""
    i=SRC.index('# ---------- '+a) if a else 0;return SRC[i:SRC.index('# ---------- '+b)]
exec(part('','set'))
from mathutils import noise as nz
S.render.resolution_y=round(W*2/3/2)*2;C.transparent_max_bounces=40;S.view_settings.exposure=.2
fbm=lambda x,y,s=0:nz.fractal(V((x,y,s)),1,2,4)
M['wall']=mat('wall2','#A3B6C5',.9);M['soil']=mat('soil2',rough=.95,build=two('#6E675C','#A9A79F',5,.7,.03,fine=26))
snow=mat('snow',rough=.6,build=two('#E6EDF2','#FAFCFD',3,.35,.02,fine=30),**{'Subsurface Weight':.12})
STONES=[mat('fs%d'%i,c,.8) for i,c in enumerate(('#85847F','#A9A8A3','#6B6B69','#CDD0D0','#E4E9EB'))]

# ---------- set: a winter jobsite on a plinth
bm=bmesh.new();prof=[(-16,-.42)]+[(7+3*math.sin(a),-.42+3*(1-math.cos(a))) for a in[i/16*math.pi/2 for i in range(17)]]+[(10,18)];vs=[[bm.verts.new((x,y,z)) for y,z in prof] for x in(-26,30)]
for i in range(len(prof)-1):bm.faces.new((vs[0][i],vs[1][i],vs[1][i+1],vs[0][i+1]))
me=bpy.data.meshes.new('cyc');bm.to_mesh(me);bm.free();me.shade_smooth();obj(me,M['wall'])
X0,X1,Y0,Y1=-2.7,L+.95,-2.3,3.5
box(X1-X0,Y1-Y0,.4,M['rim'],((X0+X1)/2,(Y0+Y1)/2,-.22),.03);box(X1-X0-.08,Y1-Y0-.08,.04,M['soil'],((X0+X1)/2,(Y0+Y1)/2,-.012),.01)
def depth(x,y):
    """snow lies deep at the edges and is cleared, but for a dusting, where people work"""
    dx=max(-1.75-x,x-(L+.3),0);dy=max(-1.75-y,y-1.72,0);d=math.hypot(dx,dy)+.12*fbm(x*1.7,y*1.7)
    e=min(x-X0,X1-x,y-Y0,Y1-y)
    return min((.17+.09*fbm(x*.8,y*.8,3))*smooth(clamp(d/.5))+.035*fbm(x*2.6,y*2.6,9)-.012,.02+.3*math.sqrt(max(e,0)))
nx,ny=230,160;v=[];f=[]
for j in range(ny+1):
    for i in range(nx+1):
        x,y=mix(X0+.02,X1-.02,i/nx),mix(Y0+.02,Y1-.02,j/ny);v.append((x,y,depth(x,y)))
for j in range(ny):
    for i in range(nx):k=j*(nx+1)+i;f.append((k,k+1,k+nx+2,k+nx+1))
me=bpy.data.meshes.new('snow');me.from_pydata(v,[],f);me.shade_smooth();obj(me,snow)
def scatter(n,mats,make,at):
    ms=[]
    for m in mats:
        for k in range(3):me=make(k);me.materials.append(m);ms.append(me)
    for i in range(n):o=bpy.data.objects.new('i',random.choice(ms));co.link(o);at(o)
exec(SRC[SRC.index('def pebble(k):'):SRC.index('def lay(o):')])
def lay(o):
    while 1:
        x,y=random.uniform(X0+.06,X1-.06),random.uniform(-2.1,2.1)
        if not(-.12<x<L+.12 and abs(y)<SY+.1) and depth(x,y)<.03:break
    r=random.uniform(.012,.034);o.location=(x,y,.008+r*.3);o.scale=(r*random.uniform(.9,1.5),r,r*.7);o.rotation_euler=(random.random()*.5,random.random()*.5,random.random()*6.3)
scatter(3600,STONES,pebble,lay)
# snow-laden firs
def frond(k):
    me=bpy.data.meshes.new('fr');v,f=[],[];r=random.Random(k)
    for i in range(22):
        t=.08+.92*i/21;c=V((t,0,-.32*t*t));w=.3*(1-t*.72)
        for s in(-1,1):
            j=len(v);tip=c+V((w*.62,s*w,-.05-.06*r.random()));v+=[tuple(c+V((-.034,0,.012))),tuple(c+V((.034,0,0))),tuple(tip)];f.append((j,j+1,j+2))
    me.from_pydata(v,[],f);return me
def load(k):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)
    for q in bm.verts:
        x,y,z=q.co;t=.58+.38*x;w=1+.35*nz.noise(V((x*2,y*2,z*2+k*5)));q.co=V((t,y*.2*w*(1.2-t*.6),-.32*t*t+.035+z*(.075 if z>0 else .02)*w))
    me=bpy.data.meshes.new('ld');bm.to_mesh(me);bm.free();me.shade_smooth();return me
FIR=[mat('fir%d'%i,c,.7) for i,c in enumerate(('#274A38','#33604A','#1E3B2E'))]
fr_=[]
for m in FIR:
    for k in range(3):me=frond(k);me.materials.append(m);fr_.append(me)
ld_=[]
for k in range(5):me=load(k);me.materials.append(snow);ld_.append(me)
def fir(x,y,h):
    z0=depth(x,y);tube((x,y,z0-.05),(x,y,z0+h*.96),.035*h/1.6,M['boot'],.008);n=int(11+h*4)
    for i in range(n):
        t=i/(n-1);z=z0+h*(.1+.86*t);r=h*.31*(1-t)**.85+.05;c=max(6,int(17*(1-t)+5));a0=random.random()*6
        for j in range(c):
            a=a0+2*math.pi*(j+random.uniform(-.25,.25))/c;s=r*random.uniform(.85,1.12);q=Quaternion((0,0,1),a)@Quaternion((0,1,0),math.radians(mix(8,-28,t)+random.uniform(-6,6)))
            for me in(random.choice(fr_),)+((random.choice(ld_),) if random.random()<.42 else()):
                o=bpy.data.objects.new('i',me);co.link(o);o.location=(x,y,z);o.rotation_mode='QUATERNION';o.rotation_quaternion=q;o.scale=(s,s,s)
# the gap keeps open sky behind the first mason, so breath shows
for x,y,h in((-2.35,2.9,2.2),(.3,2.75,2.9),(1.2,2.95,1.9),(2.1,2.75,3.05),(3.1,2.95,1.9),(4.0,2.7,2.65),(4.95,2.85,2.0)):fir(x,y,h)
# forms and slab
for s in(-1,1):box(L+.1,.045,SH+.02,M['wood'],(L/2,s*(SY+.0225),(SH+.02)/2-.004),.004)
for x in(-.0225,L+.0225):box(.045,SY*2,SH+.02,M['wood'],(x,0,(SH+.02)/2-.004),.004)
for x in(.35,1.65,2.95,4.25):
    for s in(-1,1):box(.05,.04,SH,M['wood'],(x,s*(SY+.067),SH/2-.01),.004)
box(L,SY*2,SH,M['slab'],(L/2,0,SH/2+.002),0)
exec(part('tools','the mason').replace('POLE=4.5','POLE=5.2'))
for g in(edg,bro):shown(g,False)

# ---------- two masons dressed for the cold: padded coat, bib trousers, knitted liner, neck warmer
M.update(shirt=mat('coat',rough=.8,build=cloth('#1F4F86','#3A72AE')),jeans=mat('bibs',rough=.85,build=cloth('#2B2D33','#474B54')),glove=mat('mitt',rough=.75,build=cloth('#D8672A','#F08A48')))
knit=[mat('knit%d'%i,rough=.9,build=two(a,b,10,.7,.012,(1,1,5))) for i,(a,b) in enumerate((('#B8431F','#E2673A'),('#D9A92B','#F2CB57')))]
SKIN=['#9A6646','#C98F6C']
class Mason:
    def __init__(s,i):
        g=dict(globals());g['M']=dict(M,skin=mat('skin%d'%i,SKIN[i],.5,**{'Subsurface Weight':.08}),hair=knit[i])
        g['rings']=lambda rs,n=40,close=True:rings([(z,a*1.17,b*1.13,x) for z,a,b,x in rs],n,close)
        g['cone']=lambda a,b,ra,rb,n=18,h=5:cone(a,b,ra*1.2,rb*1.2,n,h)
        before=set(co);exec(part('the mason','light'),g);s.g=g
        warm=[ball(.108,knit[i],(1,.9,1.12),(-.026,0,.0)),ball(.05,knit[i],(1.3,1.25,.7),(.03,0,-.112))]
        for o in warm:o.parent=g['head']
        for o in g['hatp']:
            if abs(o.scale.y-.012)<1e-4:o.scale.x*=.84;o.location.z-=.012       # hat ribs sit closer to the shell
        for o in(ball(.1,knit[i],(1,1,.5),(.002,0,-.0)),ball(.13,M['shirt'],(.95,1.12,.42),(-.02,0,-.075)),ball(.1,M['shirt'],(.75,1.3,.8),(-.105,0,-.05))):o.parent=g['neck']
        s.all=[o for o in co if o not in before]
    def show(s,on):
        for o in s.all:o.hide_render=not on
    def pose(s,**p):s.g['mason'](p)
    def mouth(s):h=s.g['head'];return h.location+h.rotation_quaternion@V((.135,0,-.05)),h.rotation_quaternion@V((1,0,0))
A,B=Mason(0),Mason(1)

# ---------- insulated blanket: one quilted sheet that lies on the slab, lifts and winds onto a pole
SNOWED=[]
def quilt(n,l,b):
    uv=n.new('ShaderNodeTexCoord').outputs['UV'];s=n.new('ShaderNodeSeparateXYZ');l.new(uv,s.inputs[0])
    def seam(v,p):return math_(n,l,'ABSOLUTE',math_(n,l,'SINE',math_(n,l,'MULTIPLY',v,math.pi/p),0),0)
    h=math_(n,l,'POWER',math_(n,l,'MULTIPLY',seam(s.outputs[0],.23),seam(s.outputs[1],.2178)),.35);o=n.new('ShaderNodeTexCoord').outputs['Object'];big=noise(n,l,uv,7,6)
    body=ramp(n,l,h,'#0E3429','#24735A',.15,.8);pos=n.new('ShaderNodeNewGeometry').outputs['Position'];fine=noise(n,l,pos,3.2,7)
    v=n.new('ShaderNodeValue');SNOWED.append(v.outputs[0]);k=n.new('ShaderNodeMapRange');l.new(math_(n,l,'ADD',math_(n,l,'ADD',fine,v.outputs[0]),math_(n,l,'MULTIPLY',h,-.12)),k.inputs[0]);k.inputs['From Min'].default_value=.86;k.inputs['From Max'].default_value=.98
    m=n.new('ShaderNodeMix');m.data_type='RGBA';l.new(k.outputs[0],m.inputs['Factor']);l.new(body,m.inputs[6]);m.inputs[7].default_value=hexc('#F3F7FA');l.new(m.outputs[2],b.inputs['Base Color'])
    bump(n,l,b,math_(n,l,'ADD',h,math_(n,l,'MULTIPLY',big,.8)),.6,.02)
blanket=obj(bpy.data.meshes.new('bl'),mat('quilt',rough=.5,build=quilt),'blanket');q=blanket.modifiers.new('t','SOLIDIFY');q.thickness=.016;q.offset=0
HW,LEN,TH=.98,L+.3,.03
stick=tube((0,-1.27,0),(0,1.27,0),.021,M['alu'])
boards=[box(L-.3,.09,.04,M['wood'],(L/2+s*.05,s*.74,SH+.075),.005) for s in(-1,1)]
def cover(px,pz):
    """sheet from the far end of the slab to the roll at (px,pz); px None: all of it is down"""
    ns,nw=250,52;ds=LEN/ns;pts=[];x=L+.15;s0=0
    flat=LEN if px is None else None;core_=.03;top=lambda y,x:SH+.034-1.1*max(0,abs(y)-.9)-1.1*max(0,x-(L+.05))-1.1*max(0,-.05-x)
    if px is not None:
        span=1.05;pay=LEN-(L+.15-px)*1.06;r=math.sqrt(core_**2+max(0,pay)*TH/math.pi);xr=px+r
    ang=0;rr=0;P=[]
    for i in range(ns+1):
        if px is None:P.append((x,0,None));x-=ds;continue
        if x>xr:
            p=clamp(1-(x-xr)/span);z=(pz-SH-.034)*p**2.3;P.append((x,z,None));sl=(pz-SH)*2.3*p**1.3/span if p>0 else 0;x-=ds/math.sqrt(1+sl*sl);last=i
        else:
            if ang==0:rr=r
            P.append((px+rr*math.cos(ang),0,pz+rr*math.sin(ang)));ang+=ds/max(rr,.028);rr=max(core_,rr-TH*ds/max(rr,.028)/(2*math.pi))
    v,uv,f=[],[],[]
    for i,(x,lift,z) in enumerate(P):
        for j in range(nw+1):
            y=mix(-HW,HW,j/nw)
            if z is None:q=clamp(lift*9);w=.012*nz.noise(V((x*2.2,y*2.2,1)))+.02*lift*math.sin(y*7+x*3);zz=top(mix(y,0,q) if abs(y)>.9 else y,x)+lift*(1-.16*(1-(y/HW)**2))+w+.01*abs(math.sin(math.pi*i*ds/.23)*math.sin(math.pi*y/.2178))**.5
            else:zz=z
            v.append((x,y,zz));uv.append((i*ds,y))
    for i in range(ns):
        for j in range(nw):k=i*(nw+1)+j;f.append((k,k+nw+1,k+nw+2,k+1))
    me=blanket.data;me.clear_geometry();me.from_pydata(v,[],f);u=me.uv_layers.new(name='u');idx=np.zeros(len(me.loops),dtype=np.int32);me.loops.foreach_get('vertex_index',idx);u.data.foreach_set('uv',np.array(uv,dtype=np.float32)[idx].ravel());me.shade_smooth();me.update()

# ---------- breath and snowfall
def puffmat(n,l,b):
    for q in list(n):
        if q.type!='OUTPUT_MATERIAL':n.remove(q)
    o=n.new('ShaderNodeTexCoord').outputs['Object'];d=n.new('ShaderNodeVectorMath');d.operation='LENGTH';l.new(o,d.inputs[0]);i=n.new('ShaderNodeObjectInfo')
    mv=n.new('ShaderNodeVectorMath');mv.operation='ADD';l.new(o,mv.inputs[0]);l.new(i.outputs['Location'],mv.inputs[1]);wisp=noise(n,l,mv.outputs[0],2.1,6)
    r=n.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';l.new(math_(n,l,'ADD',d.outputs['Value'],math_(n,l,'MULTIPLY',wisp,1.5)),r.inputs[0]);r.inputs['From Min'].default_value=1.5;r.inputs['From Max'].default_value=.7
    e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(.93,.97,1,1);e.inputs[1].default_value=.95;t=n.new('ShaderNodeBsdfTransparent');m=n.new('ShaderNodeMixShader');l.new(math_(n,l,'MULTIPLY',r.outputs[0],i.outputs['Alpha']),m.inputs[0]);l.new(t.outputs[0],m.inputs[1]);l.new(e.outputs[0],m.inputs[2])
    l.new(m.outputs[0],next(q for q in n if q.type=='OUTPUT_MATERIAL').inputs[0])
pm=mat('puff',build=puffmat);me=bpy.data.meshes.new('pf');me.from_pydata([(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],[],[(0,1,2,3)]);me.materials.append(pm)
PUFFS=[bpy.data.objects.new('puff',me) for _ in range(60)]
for o in PUFFS:co.link(o);o.visible_shadow=o.visible_diffuse=o.visible_glossy=False;o.rotation_mode='QUATERNION'
EVERY,OUTB,LIFE,PER=1.9,.95,1.6,15
def breathe(who,u,off,slot,power,at):
    """each breath leaves as small puffs that slow, rise, spread and thin; at(t) gives mouth and direction when it left"""
    k=0
    for n in range(-2,int(u/EVERY)+2):
        for j in range(PER):
            born=n*EVERY+off+OUTB*j/PER;a=u-born
            if not 0<=a<LIFE or k>=30:continue
            m,d=at(max(0,born));r=random.Random(n*100+j+slot*7000);q=a/LIFE;go=.42*(1-math.exp(-3.2*a))
            o=PUFFS[slot+k];k+=1;o.hide_render=False;o.location=m+d*(.02+go)+V((r.uniform(-1,1)*.05*q+.1*a*a,r.uniform(-1,1)*.05*q,.11*a*a+r.uniform(-.03,.05)*q));z=.05+.16*q**.7*r.uniform(.8,1.2);o.scale=(z,z,z);o.color=(1,1,1,power*(1-q)*clamp(a/.05))
flake=bpy.data.materials.new('flake');flake.use_nodes=True;bs_=next(x for x in flake.node_tree.nodes if x.type=='BSDF_PRINCIPLED');bs_.inputs['Base Color'].default_value=(1,1,1,1);bs_.inputs['Emission Color'].default_value=(.95,.98,1,1);bs_.inputs['Emission Strength'].default_value=.55
seed=ball(1,flake);me=seed.data;co.unlink(seed);FL=[]
r=random.Random(5)
for i in range(1500):
    o=bpy.data.objects.new('fl',me);co.link(o);o.visible_shadow=False;s=r.uniform(.009,.02);o.scale=(s,s,s);FL.append((o,r.uniform(-5,8),r.uniform(-4,4.5),r.uniform(0,5),r.uniform(.75,1.15),r.random()*6.3,r.uniform(-.6,1.5)))
def snowfall(u):
    """u: seconds since the third shot began; the first flakes are already on their way"""
    for o,x,y,z,v,ph,late in FL:
        o.hide_render=u is None or u<late
        if not o.hide_render:o.location=(x+.28*u+.09*math.sin(u*1.9+ph),y+.07*math.cos(u*1.5+ph),(z-v*u)%5+.02)

# ---------- light: clear and low, then grey
sun=bpy.data.lights.new('sun','SUN');sun.angle=math.radians(3);so=bpy.data.objects.new('sun',sun);co.link(so)
def area(loc,size,power,col,look=(2,0,.3)):
    a=bpy.data.lights.new('a','AREA');a.energy=power;a.color=col;a.size=size;o=bpy.data.objects.new('a',a);co.link(o);o.location=loc;o.rotation_euler=(V(look)-V(loc)).to_track_quat('-Z','Y').to_euler()
area((9,-9,5),6,300,(.72,.86,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=(.66,.8,1,1)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c'));co.link(cam);S.camera=cam;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.35
# start and end seconds, first and last camera (look at, distance, side angle, height angle), first and last sun (side angle, height, strength, sky)
SHOTS=[(0,3.9,((-.1,.1,1.12),6.6,.3,.17),((1.0,.2,.92),11.6,.16,.27),(-58,24,4.6,.4),(-48,22,4.4,.4)),
 (3.9,7.7,((1.9,.1,.8),11.4,-.42,.34),((1.2,.1,.85),11.0,-.2,.29),(-34,21,4,.42),(-26,20,3.6,.44)),
 (7.7,11.5,((.2,.0,1.0),7.4,.3,.2),((1.0,.15,.95),10.6,.2,.27),(-20,24,1.5,.62),(-18,24,1.0,.66))]
def step(a,b,p,q0,q1):
    u=smooth(clamp((p-q0)/(q1-q0)));return mix(a,b,u),.07*math.sin(math.pi*u),14*math.sin(2*math.pi*u)*(0<u<1)
def walk(d,off):
    """foot at distance d along the walk: planted for just over half of each stride"""
    c=1.06;q=d/c+off;n=math.floor(q);u=q-n;s=clamp((u-.56)/.44);return (n-off+.28+smooth(s))*c,.085*math.sin(math.pi*s),16*math.sin(2*math.pi*s)*(0<s<1)
def shot1(u):
    out=smooth(clamp((u+.35)/1.25));back=smooth(clamp((u-1.1)/2.7));far,near=L-.16,.24;hx=mix(mix(1.7,far,out),near,back);y0=.2
    FRONT['float'].default_value=hx if back>0 else L+1;FRONT['edge'].default_value=FRONT['broom'].default_value=L+1
    flo.location=(hx,0,SH+.004);flo.rotation_quaternion=Quaternion((0,1,0),math.radians(-3 if back>0 else 3))
    reach=out*(1-back);bx=mix(-.62,-.42,out)-.62*back;lean=mix(9,24,reach)-5*math.sin(math.pi*back);fr=step(-.72,-1.34,back,.05,.45);fl=step(-.3,-.92,back,.45,.9)
    att=V((hx,0,SH))+HOLD+V((0,0,.02));front=V((bx+mix(.42,.56,reach),y0-.25,mix(1.1,1.02,reach)));L_=(front-att).length;p=aimpole(att,front)
    A.pose(hip=(bx,y0),lean=lean,turn=-4,drop=mix(.035,.06,reach)+.012*math.sin(back*6*math.pi)**2,nod=mix(18,10,reach),gl=p(L_),gr=p(L_+.4),dir=(front-att).normalized(),fr=(fr[0],y0-.13,fr[1],fr[2]),fl=(fl[0],y0+.13,fl[1],fl[2]))
def shot2(u):
    d=3.5*(u/3.8)*.93+.12*math.sin(u*1.2)*.2;bx=3.98-d
    for m,y,off,s in((A,-1.42,0,1),(B,1.42,.33,-1)):
        k=(d/1.06+off)*2;px=bx-.44;pz=.8+.012*math.sin(k*2*math.pi);n=(px,s*-1.05,pz);o=(px,s*-1.19,pz)
        fr,fl=walk(d,off),walk(d,off+.5)
        m.pose(hip=(bx,y),lean=9,turn=180,drop=.035+.014*math.cos(k*2*math.pi),nod=14 if s>0 else 20,gr=n if s>0 else o,gl=o if s>0 else n,dir=V((0,1,0)),fr=(3.98-fr[0],y+.13,fr[1],fr[2]),fl=(3.98-fl[0],y-.13,fl[1],fl[2]))
    px=bx-.44;cover(px,.8);stick.location=(px,0,.8)
def shot3(u):
    def stand(m,x,y,turn,arms,ph):
        R=Quaternion((0,0,1),math.radians(turn));at=lambda a,b,c:V((x,y,0))+R@V((a,b,c));sway=.012*math.sin(u*2.4+ph);sh=.004*math.sin(u*38+ph)*(.5+.5*math.sin(u*2.1+ph))
        def foot(s,o):
            q=((u+o)/1.3)%1;lift=.075*math.sin(math.pi*clamp(q/.38))**2;f=at(.02,s*.13,lift);return(f.x,f.y,f.z,0)
        if arms=='blow':rub=.018*math.sin(u*13);gr=at(.27+sh,-.035,1.385+rub);gl=at(.27+sh,.035,1.385-rub);d=V((0,0,1))
        else:gr=at(.165+sh,.12,1.25);gl=at(.2+sh,-.12,1.2);d=R@V((0,1,0))
        h=at(sway,sway,0);m.pose(hip=(h.x,h.y),lean=6,turn=turn,drop=.02+.01*math.sin(u*4.8+ph)**2,nod=16 if arms=='blow' else 10,gr=gr,gl=gl,dir=d,fr=foot(-1,0),fl=foot(1,.65))
    stand(A,-.72,-.35,-38,'blow',0);stand(B,2.75,1.42,-112,'hug',2)
POSE=[shot1,shot2,shot3];LAYED=[None]
def draw(t):
    k=next((i for i,s in enumerate(SHOTS) if t<s[1]),2);a,b,c0,c1,s0,s1=SHOTS[k];u=t-a;e=smooth(clamp(u/(b-a)))
    B.show(k>0);shown(flo,k==0);pole.hide_render=k>0;blanket.hide_render=k==0;stick.hide_render=k!=1
    for o in boards:o.hide_render=k!=2
    if k:
        for q in FRONT.values():q.default_value=-1
        FRONT['edge'].default_value=L+1
    SNOWED[0].default_value=mix(.0,.36,clamp(u/(b-a))) if k==2 else -1
    if k==2 and LAYED[0]!=2:cover(None,0)
    LAYED[0]=k
    c=V(c0[0]).lerp(V(c1[0]),e);d,az,h=[mix(x,y,e) for x,y in zip(c0[1:],c1[1:])]
    cam.location=c+V((d*math.sin(az)*math.cos(h),-d*math.cos(az)*math.cos(h),d*math.sin(h)));cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=62;cam.data.dof.focus_distance=d
    for o in PUFFS:o.hide_render=True;o.rotation_quaternion=cam.rotation_euler.to_quaternion()
    # a puff starts from where the mouth was, so pose each mason at that moment first
    who=[(A,.15,0,.95)]+([(B,.95,30,.8)] if k else []);seen={}
    def mouths(tt):
        tt=round(tt,3)
        if tt not in seen:POSE[k](tt);seen[tt]=[m.mouth() for m in(A,B)]
        return seen[tt]
    for i,(m,off,slot,pw) in enumerate(who):breathe(m,u,off,slot,pw,lambda tt,i=i:mouths(tt)[i])
    POSE[k](u);snowfall(u if k==2 else None)
    z,el,pw,sky=[mix(x,y,e) for x,y in zip(s0,s1)];z,el=math.radians(z),math.radians(el);dv=V((math.sin(z)*math.cos(el),-math.cos(z)*math.cos(el),math.sin(el)));so.rotation_euler=(-dv).to_track_quat('-Z','Y').to_euler();sun.energy=pw;sun.color=(1,.88,.74) if k<2 else (.92,.95,1);bg.inputs[1].default_value=sky
S.render.image_settings.file_format='PNG';S.render.image_settings.compression=15
frames=[int(x) for x in fr.split(',')] if ':' not in fr else range(*[int(x) for x in fr.split(':')])
os.makedirs(OUT,exist_ok=True)
for f in frames:
    out=f'{OUT}/cold-{f:04d}.png'
    if os.path.exists(out):continue
    t0=time.time();draw(f/FPS);S.render.filepath=out;bpy.ops.render.render(write_still=True);print('FRAME',f,round(time.time()-t0,1),flush=True)
