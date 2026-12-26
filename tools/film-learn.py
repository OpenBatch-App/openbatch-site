"""Renders the "Crews placed and finished it with familiar methods" film (learn-scene/crew.mp4) with Blender's Cycles
(GPL, https://github.com/blender/blender). One mason, three tools, three shots: float, edge, broom.

  pip install bpy
  python tools/film-learn.py 0:216:1 1080 12 OUT      frames (first:last:step, or a list), width, samples, folder

Then: ffmpeg -framerate 24 -i OUT/crew-%04d.png -c:v libx264 -crf 21 -preset veryslow -pix_fmt yuv420p -movflags +faststart crew.mp4
The last frame is also the still (crew.webp). The shots change at the times in SHOTS; learn-scene/scene.js lights the labels at the same times.
Illustration only: it shows the order of the work, not measured times."""
import bpy,bmesh,sys,math,random,os,time
import numpy as np
from mathutils import Vector,Quaternion,Matrix
import addon_utils
fr,W,SPP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
random.seed(7);V=Vector;FPS=24
bpy.ops.wm.read_factory_settings(use_empty=True);addon_utils.enable('cycles')
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.use_adaptive_sampling=True;C.adaptive_threshold=float(os.environ.get('TH','.1'))
C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=5;C.diffuse_bounces=2;C.glossy_bounces=2;C.caustics_reflective=C.caustics_refractive=False;C.sample_clamp_indirect=5
S.render.resolution_x=W;S.render.resolution_y=round(W*290/540/2)*2;S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('THREADS','4'));S.render.use_persistent_data=True
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.25
co=S.collection.objects
clamp=lambda v,a=0,b=1:max(a,min(b,v));smooth=lambda x:x*x*(3-2*x);mix=lambda a,b,p:a+(b-a)*p
def hexc(h):
    if len(h)==4:h='#'+''.join(q*2 for q in h[1:])
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return[*(v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4 for v in c),1]

# ---------- materials
def mat(name,col='#888',rough=.5,metal=0,build=None,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree.nodes;b=next(x for x in N if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=hexc(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for a,v in k.items():b.inputs[a].default_value=v
    if build:build(N,m.node_tree.links,b)
    return m
def math_(n,l,op,a,b,c=None):
    m=n.new('ShaderNodeMath');m.operation=op
    for i,v in enumerate((a,b,c)):
        if v is None:continue
        if isinstance(v,(int,float)):m.inputs[i].default_value=v
        else:l.new(v,m.inputs[i])
    return m.outputs[0]
def noise(n,l,src,scale,detail=4,stretch=None):
    if stretch:mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;l.new(src,mp.inputs[0]);src=mp.outputs[0]
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=detail;l.new(src,t.inputs['Vector']);return t.outputs['Fac']
def ramp(n,l,f,a,b,p=.3,q=.7):
    r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=p;e[1].position=q;e[0].color=hexc(a);e[1].color=hexc(b);l.new(f,r.inputs[0]);return r.outputs[0]
def bump(n,l,b,h,strength,dist):
    p=n.new('ShaderNodeBump');p.inputs['Strength'].default_value=strength;p.inputs['Distance'].default_value=dist;l.new(h,p.inputs['Height']);l.new(p.outputs[0],b.inputs['Normal'])
def two(lo,hi,scale,st=.2,dist=.01,stretch=None,fine=None):
    def f(n,l,b):
        o=n.new('ShaderNodeTexCoord').outputs['Object'];a=noise(n,l,o,scale,7,stretch);l.new(ramp(n,l,a,lo,hi),b.inputs['Base Color']);bump(n,l,b,noise(n,l,o,fine,3) if fine else a,st,dist)
    return f
def cloth(lo,hi):
    return two(lo,hi,5,.5,.02,fine=14)
FRONT={}
def slabmat(n,l,b):
    """fresh, floated, broomed and edged concrete in one surface; FRONT says how far (in x) each tool has come back"""
    pos=n.new('ShaderNodeNewGeometry').outputs['Position'];sx=n.new('ShaderNodeSeparateXYZ');l.new(pos,sx.inputs[0]);x,y=sx.outputs[0],sx.outputs[1]
    wob=noise(n,l,pos,9,2);xx=math_(n,l,'MULTIPLY_ADD',wob,.06,x)
    def done(k):
        v=n.new('ShaderNodeValue');FRONT[k]=v.outputs[0];d=math_(n,l,'SUBTRACT',xx,v.outputs[0]);m=n.new('ShaderNodeMapRange');m.inputs['From Min'].default_value=.02;m.inputs['From Max'].default_value=.06;l.new(d,m.inputs[0]);return m.outputs[0]
    fl,br,ed0=done('float'),done('broom'),done('edge')
    band=n.new('ShaderNodeMapRange');band.inputs['From Min'].default_value=-SY+.115;band.inputs['From Max'].default_value=-SY+.1;l.new(y,band.inputs[0]);ed=math_(n,l,'MULTIPLY',ed0,band.outputs[0])
    big=noise(n,l,pos,1.6,6);wet=ramp(n,l,big,'#5C625F','#858B86');flt=ramp(n,l,big,'#8E938E','#A6AAA4');dry=ramp(n,l,big,'#A3A7A0','#BBBEB6')
    def mx(f,a,c):
        m=n.new('ShaderNodeMix');m.data_type='RGBA';l.new(f,m.inputs['Factor']);l.new(a,m.inputs[6]);l.new(c,m.inputs[7]);return m.outputs[2]
    # broom lines run the way the broom is pulled
    ln=noise(n,l,pos,1,2,(.45,52,1));c=mx(br,mx(fl,wet,flt),dry)
    sh=n.new('ShaderNodeMix');sh.data_type='RGBA';sh.blend_type='MULTIPLY';l.new(math_(n,l,'MULTIPLY',br,.52),sh.inputs['Factor']);l.new(c,sh.inputs[6]);l.new(ramp(n,l,ln,'#8A8E88','#FFFFFF',.38,.6),sh.inputs[7])
    edge=n.new('ShaderNodeRGB');edge.outputs[0].default_value=hexc('#E2E4DC');l.new(mx(ed,sh.outputs[2],edge.outputs[0]),b.inputs['Base Color'])
    lump=math_(n,l,'ADD',math_(n,l,'MULTIPLY',noise(n,l,pos,7,6),2.6),math_(n,l,'MULTIPLY',noise(n,l,pos,34,3),.7))
    rough=math_(n,l,'MULTIPLY',lump,math_(n,l,'SUBTRACT',1,fl));lines=math_(n,l,'MULTIPLY',math_(n,l,'MULTIPLY',ln,2.2),math_(n,l,'MULTIPLY',br,math_(n,l,'SUBTRACT',1,ed)))
    bump(n,l,b,math_(n,l,'ADD',rough,lines),.75,.02)
    # bleed water makes the fresh surface shine; it is gone after the float
    pool=n.new('ShaderNodeMapRange');pool.inputs['From Min'].default_value=.42;pool.inputs['From Max'].default_value=.58;pool.inputs['To Min'].default_value=.5;pool.inputs['To Max'].default_value=.12;l.new(big,pool.inputs[0])
    r1=n.new('ShaderNodeMix');l.new(fl,r1.inputs['Factor']);l.new(pool.outputs[0],r1.inputs[2]);r1.inputs[3].default_value=.4;r2=n.new('ShaderNodeMix');l.new(br,r2.inputs['Factor']);l.new(r1.outputs[0],r2.inputs[2]);r2.inputs[3].default_value=.8;l.new(r2.outputs[0],b.inputs['Roughness'])
def vest(n,l,b):
    """hi-vis vest: two reflective belts and braces, from the garment's own coordinates"""
    o=n.new('ShaderNodeTexCoord').outputs['Object'];s=n.new('ShaderNodeSeparateXYZ');l.new(o,s.inputs[0])
    def band(v,at,w,ab=0):
        if ab:v=math_(n,l,'ABSOLUTE',v,0)
        return math_(n,l,'LESS_THAN',math_(n,l,'ABSOLUTE',math_(n,l,'SUBTRACT',v,at),0),w)
    up=math_(n,l,'GREATER_THAN',s.outputs[2],.12)
    f=math_(n,l,'MAXIMUM',band(s.outputs[2],.1,.026),math_(n,l,'MULTIPLY',up,band(s.outputs[1],.105,.026,1)))
    f2=math_(n,l,'MAXIMUM',band(s.outputs[2],.1,.042),math_(n,l,'MULTIPLY',up,band(s.outputs[1],.105,.042,1)))
    a=n.new('ShaderNodeMix');a.data_type='RGBA';l.new(f2,a.inputs['Factor']);a.inputs[6].default_value=hexc('#B9E23F');a.inputs[7].default_value=hexc('#E8702A')
    c=n.new('ShaderNodeMix');c.data_type='RGBA';l.new(f,c.inputs['Factor']);l.new(a.outputs[2],c.inputs[6]);c.inputs[7].default_value=hexc('#E6EAE8');l.new(c.outputs[2],b.inputs['Base Color'])
    r=n.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=.75;r.inputs['To Max'].default_value=.3;l.new(f,r.inputs[0]);l.new(r.outputs[0],b.inputs['Roughness']);bump(n,l,b,noise(n,l,o,11,3),.45,.018)
L,SY,SH=4.6,.85,.14                                     # slab: x 0..L, y -SY..SY, top at SH
M=dict(slab=mat('slab',build=slabmat),wood=mat('wood',rough=.65,build=two('#94683C','#D6AC75',2.4,.15,.006,(1.2,16,16))),soil=mat('soil',rough=.95,build=two('#6F6250','#978869',5,.7,.03,fine=26)),
 rim=mat('rim',rough=.7,build=two('#A9A79D','#CFCCC1',6,.2,.01)),steel=mat('steel','#C9CDCB',.26,1),alu=mat('alu','#D5D9D7',.34,1),dark=mat('dark','#1D2422',.5),bristle=mat('bristle',rough=.8,build=two('#2A2019','#4A382A',4,.8,.02,(40,40,1))),
 cap=mat('cap','#E8702A',.45),jeans=mat('jeans',rough=.85,build=cloth('#2C3F55','#425D7A')),shirt=mat('shirt',rough=.85,build=cloth('#2E4A44','#46675E')),vest=mat('vest',build=vest),
 hat=mat('hat','#F4F3EC',.28,**{'Coat Weight':.5}),skin=mat('skin','#9A6646',.5,**{'Subsurface Weight':.08}),hair=mat('hair','#17110E',.8),glove=mat('glove',rough=.8,build=cloth('#B98A45','#D9AE66')),
 boot=mat('boot','#3A3028',.42),lens=mat('lens','#101614',.08),wall=mat('wall','#D9D6CB',.9))
STONES=[mat('st%d'%i,c,.85) for i,c in enumerate(('#8E8A7E','#B3AD9D','#6F6C64','#C6C1B3'))]
LEAF=[mat('lf%d'%i,c,.42,**{'Coat Weight':.15}) for i,c in enumerate(('#5E8C36','#7DAB42','#457030','#9CC152'))]

# ---------- shapes
def obj(me,m,name='o'):
    o=bpy.data.objects.new(name,me);co.link(o)
    if m:me.materials.append(m)
    return o
def box(sx,sy,sz,m,loc=(0,0,0),bev=.008):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts);me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();o=obj(me,m);o.location=loc
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;me.shade_smooth();o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def tube(a,b,r,m,r2=None):
    a,b=V(a),V(b);bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=24,radius1=r,radius2=r if r2 is None else r2,depth=(b-a).length);me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free();me.shade_smooth();o=obj(me,m);o.location=(a+b)/2;o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y');return o
def ball(r,m,scale=(1,1,1),loc=(0,0,0)):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r);me=bpy.data.meshes.new('s');bm.to_mesh(me);bm.free();me.shade_smooth();o=obj(me,m);o.scale=scale;o.location=loc;return o
def group(kids):
    p=bpy.data.objects.new('g',None);co.link(p);p.rotation_mode='QUATERNION'
    for k in kids:k.parent=p
    return p
def shown(g,on):
    for k in g.children_recursive:k.hide_render=not on
def rings(rs,n=40,close=True):
    """loft through (z, half depth, half width, x offset) rings; squarish sections read as clothing"""
    v,f=[],[]
    for z,a,b,x in rs:
        for i in range(n):
            t=2*math.pi*i/n;c,s=math.cos(t),math.sin(t);k=lambda q:math.copysign(abs(q)**.82,q);v.append((x+a*k(c),b*k(s),z))
    for j in range(len(rs)-1):
        for i in range(n):f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    if close:f+=[tuple(range(n))[::-1],tuple(range((len(rs)-1)*n,len(rs)*n))]
    return v,f
def cone(a,b,ra,rb,n=18,h=5):
    """capsule with two radii, from joint to joint"""
    a,b=V(a),V(b);d=b-a;ln=d.length or 1e-4;q=d.to_track_quat('Z','Y');v,f=[],[]
    rs=[(-ra*math.cos(i/h*math.pi/2),ra*math.sin(i/h*math.pi/2)) for i in range(h)]+[(0,ra),(ln/2,(ra+rb)/2),(ln,rb)]+[(ln+rb*math.sin(i/h*math.pi/2),rb*math.cos(i/h*math.pi/2)) for i in range(1,h+1)]
    for z,r in rs:
        for i in range(n):t=2*math.pi*i/n;v.append(a+q@V((max(r,1e-4)*math.cos(t),max(r,1e-4)*math.sin(t),z)))
    for j in range(len(rs)-1):
        for i in range(n):f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    f+=[tuple(range(n))[::-1],tuple(range((len(rs)-1)*n,len(rs)*n))];return v,f
def soft(m,vox=.011,it=7):
    """parts are melted together, so a sleeve or trouser leg is one piece of cloth"""
    o=obj(bpy.data.meshes.new('soft'),m);r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.factor=.6;s.iterations=it;return o
def fill(o,parts):
    v,f=[],[]
    for a,b in parts:k=len(v);v+=[tuple(p) for p in a];f+=[tuple(i+k for i in q) for q in b]
    me=o.data;me.clear_geometry();me.from_pydata(v,[],f);me.update()

# ---------- set: a model on a plinth, like the other films
bm=bmesh.new();prof=[(-14,-.42)]+[(6+3*math.sin(a),-.42+3*(1-math.cos(a))) for a in[i/16*math.pi/2 for i in range(17)]]+[(9,16)];vs=[[bm.verts.new((x,y,z)) for y,z in prof] for x in(-24,28)]
for i in range(len(prof)-1):bm.faces.new((vs[0][i],vs[1][i],vs[1][i+1],vs[0][i+1]))
me=bpy.data.meshes.new('cyc');bm.to_mesh(me);bm.free();me.shade_smooth();obj(me,M['wall'])
X0,X1,Y0,Y1=-2.35,L+.55,-1.75,2.25
box(X1-X0,Y1-Y0,.4,M['rim'],((X0+X1)/2,(Y0+Y1)/2,-.22),.03);box(X1-X0-.08,Y1-Y0-.08,.04,M['soil'],((X0+X1)/2,(Y0+Y1)/2,-.012),.01)
def scatter(n,mats,make,at):
    ms=[]
    for m in mats:
        for k in range(3):me=make(k);me.materials.append(m);ms.append(me)
    for i in range(n):o=bpy.data.objects.new('i',random.choice(ms));co.link(o);at(o)
def pebble(k):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    for v in bm.verts:v.co*=1+.22*math.sin(v.co.x*4+k)*math.cos(v.co.y*3+2*k)
    me=bpy.data.meshes.new('p');bm.to_mesh(me);bm.free();me.shade_smooth();return me
def lay(o):
    while 1:
        x,y=random.uniform(X0+.06,X1-.06),random.uniform(Y0+.06,1.35)
        if not(-.12<x<L+.12 and abs(y)<SY+.1):break
    r=random.uniform(.012,.034);o.location=(x,y,.008+r*.3);o.scale=(r*random.uniform(.9,1.5),r,r*.7);o.rotation_euler=(random.random()*.5,random.random()*.5,random.random()*6.3)
scatter(4200,STONES,pebble,lay)
# laurel hedge behind the pour, as at Point Edwards
def leaf(k):
    me=bpy.data.meshes.new('l');v=[(0,0,0),(.35,.2,.05),(.75,.17,.06),(1,0,-.03),(.75,-.17,.06),(.35,-.2,.05),(.35,0,0),(.75,0,0)];me.from_pydata(v,[],[(0,6,1),(1,6,7,2),(2,7,3),(0,5,6),(6,5,4,7),(7,4,3)]);me.shade_smooth();return me
HX0,HX1=X0+.12,X1-.12;top=lambda x:1.2+.16*math.sin(x*1.3+.5)+.09*math.sin(x*3.1)
core=mat('core','#20361A',.9)
for i in range(64):
    x=mix(HX0,HX1,(i+.5)/64);h=top(x)-.07;box((HX1-HX0)/64+.01,.46,h,core,(x,1.86,h/2),0)
def grow(o):
    x=random.uniform(HX0,HX1);t=top(x);s=random.random()
    if s<.55:p=V((x,1.58-.07*random.random(),random.uniform(.03,t-.05)));n=V((random.uniform(-.7,.7),-1,random.uniform(-.1,.8)))
    elif s<.88:p=V((x,random.uniform(1.6,2.12),t-.1+.1*random.random()));n=V((random.uniform(-.6,.6),random.uniform(-.8,.4),1))
    else:e=random.random()<.5;p=V((HX0 if e else HX1,random.uniform(1.6,2.12),random.uniform(.03,top(HX0 if e else HX1)-.05)));n=V((-1 if e else 1,random.uniform(-.6,.6),random.uniform(0,.7)))
    o.location=p;o.rotation_mode='QUATERNION';o.rotation_quaternion=n.to_track_quat('X','Z')@Quaternion((1,0,0),random.uniform(-1.2,1.2));z=random.uniform(.09,.15);o.scale=(z,z,z)
scatter(13000,LEAF,leaf,grow)
# forms, stakes, slab
for s in(-1,1):box(L+.1,.045,SH+.02,M['wood'],(L/2,s*(SY+.0225),(SH+.02)/2-.004),.004)
for x in(-.0225,L+.0225):box(.045,SY*2,SH+.02,M['wood'],(x,0,(SH+.02)/2-.004),.004)
for x in(.35,1.65,2.95,4.25):
    for s in(-1,1):box(.05,.04,.27,M['wood'],(x,s*(SY+.067),.13),.004);box(.075,.065,.035,M['cap'],(x,s*(SY+.067),.28),.008)
box(L,SY*2,SH,M['slab'],(L/2,0,SH/2+.002),0)

# ---------- tools: the head rests on the slab at the origin, the handle leaves from HOLD
HOLD=V((-.03,0,.1));POLE=4.5
def bracket():return[tube((0,-.07,.02),(-.03,0,.1),.012,M['dark']),tube((0,.07,.02),(-.03,0,.1),.012,M['dark'])]
flo=group([box(.2,1.5,.022,M['alu'],(0,0,.012),.006),box(.035,1.46,.03,M['alu'],(-.03,0,.034),.006),box(.035,1.46,.03,M['alu'],(.04,0,.034),.006)]+bracket())
edg=group([box(.34,.16,.012,M['steel'],(0,.02,.008),.005),box(.3,.018,.05,M['steel'],(0,-.066,-.012),.006)]+bracket())
bro=group([box(.09,1.5,.045,M['wood'],(0,0,.085),.01),box(.07,1.46,.07,M['bristle'],(.004,0,.034),.012)]+[tube((0,-.35,.1),(-.03,0,.13),.012,M['dark']),tube((0,.35,.1),(-.03,0,.13),.012,M['dark'])])
pole=tube((0,0,0),(0,0,POLE),.02,M['alu'])
def aimpole(a,b):
    d=(V(b)-V(a)).normalized();pole.location=V(a)+d*POLE/2;pole.rotation_quaternion=d.to_track_quat('Z','Y');return lambda s:V(a)+d*s

# ---------- the mason, 1.78 m, facing +x
TORSO=[(-.1,.115,.165,0),(-.02,.122,.172,0),(.08,.112,.158,.004),(.2,.118,.168,.008),(.32,.13,.19,.008),(.42,.12,.2,0),(.48,.09,.17,-.006),(.515,.06,.1,-.01)]
VEST=[(-.075,.137,.19,0),(0,.139,.19,0),(.08,.133,.182,.004),(.2,.138,.188,.008),(.32,.15,.208,.008),(.42,.14,.2,0),(.475,.112,.165,-.006),(.51,.08,.105,-.01)]
shirt,pants,gloves=soft(M['shirt']),soft(M['jeans']),soft(M['glove'],.007,4);boots=soft(M['boot'],.009,5)
v,f=rings(VEST,56,False);me=bpy.data.meshes.new('vest');me.from_pydata(v,[],f);me.shade_smooth();ve=obj(me,M['vest']);q=ve.modifiers.new('s','SUBSURF');q.levels=q.render_levels=1;q=ve.modifiers.new('t','SOLIDIFY');q.thickness=.012;q.offset=1
hem=group([ve])
face=[ball(.1,M['skin'],(1.02,.8,1.24),(.012,0,.0)),ball(.03,M['skin'],(1.1,.7,1.15),(.112,0,-.012)),*[ball(.024,M['skin'],(.8,.45,1.3),(-.002,s*.081,-.005)) for s in(-1,1)],
 ball(.098,M['hair'],(.98,.86,1),(-.022,0,.02)),
 box(.02,.135,.036,M['lens'],(.098,0,.03),.01),*[box(.1,.006,.01,M['lens'],(.045,s*.079,.034),.002) for s in(-1,1)]]
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=56,v_segments=28,radius=1);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-.02],context='VERTS');me=bpy.data.meshes.new('hat');bm.to_mesh(me);bm.free();me.shade_smooth();dome=obj(me,M['hat']);dome.scale=(.138,.116,.118);dome.location=(0,0,.058)
hatp=[dome,ball(1,M['hat'],(.158,.126,.011),(.012,0,.056)),ball(1,M['hat'],(.06,.075,.009),(.135,0,.05)),*[ball(1,M['hat'],(.118,.012,.022),(-.004,s,.158-abs(s)*.55)) for s in(-.04,0,.04)]]
head=group(face+hatp)
def ik(a,b,l1,l2,pole_):
    a,b=V(a),V(b);d=b-a;n=min(d.length,l1+l2-.004);u=d.normalized();b=a+u*n;k=(l1*l1-l2*l2+n*n)/(2*n);h=math.sqrt(max(0,l1*l1-k*k));p=V(pole_);p=(p-u*p.dot(u)).normalized();return a+u*k+p*h,b
def mason(p):
    """p: hip (x,y), lean and turn in degrees, height drop, the two grips and the two feet (x,y,z,pitch)"""
    R=Quaternion((0,0,1),math.radians(p['turn']));T=R@Quaternion((0,1,0),math.radians(p['lean']));hip=V((*p['hip'],.945-p['drop']));at=lambda x,y,z:hip+T@V((x,y,z))
    hem.location=hip;hem.rotation_quaternion=T
    v,f=rings(TORSO);arms,hands=[],[]
    for s,g in((-1,p['gr']),(1,p['gl'])):                 # right hand is toward the camera
        sh=at(0,s*.185,.425);el,wr=ik(sh,V(g)+V((-.03,s*.012,.03)),.29,.27,R@V((-.25,s*.7,-1)));arms+=[cone(at(0,s*.12,.44),sh,.062,.068),cone(sh,el,.068,.05),cone(el,wr,.05,.038)]
        d=(wr-el).normalized();u=p['dir'];hands+=[cone(wr-d*.02,wr+d*.035,.034,.036),cone(V(g)-u*.032,V(g)+u*.032,.037,.036),cone(wr+d*.02,V(g),.034,.034)]
    fill(shirt,[([hip+T@V(q) for q in v],f)]+arms);fill(gloves,hands)
    legs,bs=[],[]
    for s,ft in((-1,p['fr']),(1,p['fl'])):
        x,y,z,pitch=ft;F=R@Quaternion((0,1,0),math.radians(pitch));o=V((x,y,z));an=o+F@V((0,0,.105));hj=hip+R@V((0,s*.09,-.02));kn,an=ik(hj,an,.435,.425,R@V((1,s*.12,0)));legs+=[cone(hj,kn,.092,.066),cone(kn,kn.lerp(an,.55),.065,.06)]
        bs+=[cone(kn.lerp(an,.42),an,.066,.05),cone(an+F@V((-.03,0,-.045)),an+F@V((.13,0,-.062)),.05,.041),cone(an+F@V((-.045,0,-.08)),an+F@V((.145,0,-.082)),.024,.024)]
    fill(pants,legs+[([hip+T@V((a,b,c)) for a,b,c in rings([(-.13,.09,.13,0),(-.08,.118,.168,0),(.03,.112,.16,0)])[0]],rings([(-.13,.09,.13,0),(-.08,.118,.168,0),(.03,.112,.16,0)])[1])]);fill(boots,bs)
    nk=at(.008,0,.51);H=R@Quaternion((0,1,0),math.radians(p['nod']));hd=nk+H@V((.03,0,.15));head.location=hd;head.rotation_quaternion=H;neck.location=(nk+hd)/2-V((.008,0,.03));neck.rotation_quaternion=H
neck=group([tube((0,0,-.09),(0,0,.07),.052,M['skin'])])

# ---------- light: the sun moves on from shot to shot
sun=bpy.data.lights.new('sun','SUN');sun.energy=5.2;sun.angle=math.radians(2.2);so=bpy.data.objects.new('sun',sun);co.link(so)
def area(loc,size,power,col,look=(2,0,.3)):
    a=bpy.data.lights.new('a','AREA');a.energy=power;a.color=col;a.size=size;o=bpy.data.objects.new('a',a);co.link(o);o.location=loc;o.rotation_euler=(V(look)-V(loc)).to_track_quat('-Z','Y').to_euler()
area((9,-8,5),6,260,(.82,.92,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=(.8,.88,.95,1);bg.inputs[1].default_value=.42
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c'));co.link(cam);S.camera=cam;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.32
# each shot: start and end seconds, tool, first and last camera (look at, distance, side angle, height angle, lens)
SHOTS=[(0,3.1,'float',((1.45,.1,.72),13.6,.2,.34,62),((1.35,.1,.72),13.2,.1,.31,62)),(3.1,5.7,'edge',((2.0,-.4,.62),10.4,.62,.3,62),((.35,-.35,.84),8.0,.42,.26,62)),(5.7,9,'broom',((1.55,.1,.66),13.6,-.04,.46,62),((1.5,.1,.72),13.5,.1,.35,62))]
SUN={'float':(-62,-50),'edge':(-40,-25),'broom':(-12,14)}
def step(a,b,p,q0,q1):
    """a foot stays put, then swings from a to b while p runs from q0 to q1"""
    u=smooth(clamp((p-q0)/(q1-q0)));return mix(a,b,u),.07*math.sin(math.pi*u),14*math.sin(2*math.pi*u)*(0<u<1)
def draw(t):
    k=next((i for i,s in enumerate(SHOTS) if t<s[1]),2);a,b,name,c0,c1=SHOTS[k];u=t-a;D=b-a
    out=smooth(clamp((u+.35)/1.15)) if name!='broom' else smooth(clamp((u+.35)/1.2));back=smooth(clamp((u-1.0)/(1.7 if name=='edge' else 1.95)))
    far,near=(L-.16,.24) if name!='edge' else (L-.25,.2);start=1.7;hx=mix(mix(start,far,out),near,back);y0=-.22 if name=='edge' else .2
    lift=.05*math.sin(math.pi*clamp(out))*(name=='broom')*(back<=0)
    FRONT['float'].default_value=(hx if back>0 else L+1) if name=='float' else -1
    FRONT['edge'].default_value=(hx if back>0 else L+1) if name=='edge' else (L+1 if name=='float' else -1)
    FRONT['broom'].default_value=(hx if back>0 else L+1) if name=='broom' else L+1
    if back>=1:FRONT[name].default_value=-1
    hy=-SY+.088 if name=='edge' else 0
    for g,n_ in((flo,'float'),(edg,'edge'),(bro,'broom')):shown(g,n_==name)
    g={'float':flo,'edge':edg,'broom':bro}[name];g.location=(hx,hy,SH+.004+lift);tilt=(-3 if back>0 else 3) if name=='float' else 0;g.rotation_quaternion=Quaternion((0,1,0),math.radians(tilt))
    # the body leans out after the tool, then walks back with it
    reach=out*(1-back);bx=mix(-.62,-.42,out)-.72*back;lean=mix(8,24,reach)-5*math.sin(math.pi*back);foot=lambda s,x,p0,p1:step(x,x-.72,back,p0,p1)
    fr,fl=foot(-1,-.72,.05,.45),foot(1,-.3,.45,.9)
    att=V((hx,hy,SH+lift))+HOLD+V((0,0,.02));gy=y0-.23;gz=mix(1.1,1.02,reach);front=V((bx+mix(.4,.56,reach),gy,gz));L_=(front-att).length;p=aimpole(att,front);dr=(front-att).normalized()
    mason(dict(hip=(bx,y0),lean=lean,turn=-4,drop=mix(.035,.06,reach)+.012*math.sin(back*6*math.pi)**2,nod=mix(20,12,reach),gl=p(L_),gr=p(L_+.4),dir=dr,fr=(fr[0],y0-.12,fr[1],fr[2]),fl=(fl[0],y0+.12,fl[1],fl[2])))
    e=back if name=='edge' else smooth(clamp(u/D));q=[mix(x,y,e) if not isinstance(x,tuple) else V(x).lerp(V(y),e) for x,y in zip(c0,c1)];c,d,az,h,ln=q
    cam.location=c+V((d*math.sin(az)*math.cos(h),-d*math.cos(az)*math.cos(h),d*math.sin(h)));cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=ln;cam.data.dof.focus_distance=d
    z=math.radians(mix(*SUN[name],e));el=math.radians(38);dv=V((math.sin(z)*math.cos(el),-math.cos(z)*math.cos(el),math.sin(el)));so.rotation_euler=(-dv).to_track_quat('-Z','Y').to_euler();sun.color=(1,mix(.9,.86,e),mix(.78,.7,e)) if name=='broom' else (1,.93,.83)
S.render.image_settings.file_format='PNG';S.render.image_settings.compression=15
frames=[int(x) for x in fr.split(',')] if ':' not in fr else range(*[int(x) for x in fr.split(':')])
os.makedirs(OUT,exist_ok=True)
for f in frames:
    out=f'{OUT}/crew-{f:04d}.png'
    if os.path.exists(out):continue
    t0=time.time();draw(f/FPS);S.render.filepath=out;bpy.ops.render.render(write_still=True);print('FRAME',f,round(time.time()-t0,1),flush=True)
