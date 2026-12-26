"""Step 2 of the "Four questions we ask on every project" films: renders them with Blender's Cycles
(GPL, https://github.com/blender/blender) from the motion recorded by tools/bake-questions.mjs.

  pip install bpy                       (needs the Python version that bpy names)
  node tools/bake-questions.mjs WORK    (and put a bold Noto Sans at WORK/NotoSans.ttf for the block lettering)
  WORK=WORK python tools/film-questions.py place 0:156:1 960 10 OUT

Arguments: film (place, load, miss, cost or count), frames (first:last:step, or a list), width, samples, folder for the frames.
Lengths at 24 frames a second: place 156, load 84, miss 72, cost 112, count 138. TH=.1 was used for the noise threshold.
Then: ffmpeg -framerate 24 -i OUT/place-%04d.png -c:v libx264 -crf 21 -preset veryslow -pix_fmt yuv420p -movflags +faststart place.mp4
The last frame of each film is also its still (.webp). Nothing drawn is test data: no strengths, costs or carbon amounts."""
import bpy,sys,json,math,random,os
import numpy as np
from mathutils import Vector,Quaternion,Matrix
import addon_utils;addon_utils.enable('cycles')
D=os.environ.get('WORK','.')+'/';clip,fr,W,SPP,OUT=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
THREADS=int(os.environ.get('THREADS','4'))
meta=json.load(open(D+'meta.json'));FPS=meta['fps'];random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True);addon_utils.enable('cycles')
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.use_adaptive_sampling=True;C.adaptive_threshold=float(os.environ.get('TH','.03'));C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=6;C.diffuse_bounces=3;C.glossy_bounces=3;C.transparent_max_bounces=32;C.transmission_bounces=4;C.caustics_reflective=C.caustics_refractive=False;C.sample_clamp_indirect=6
S.render.resolution_x=W;S.render.resolution_y=round(W*.7/2)*2;S.render.threads_mode='FIXED';S.render.threads=THREADS;S.render.use_persistent_data=True
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.2
co=S.collection.objects
P=lambda x,y,z:Vector((x,-z,y))                       # y-up recording to z-up
QC=Quaternion((1,0,0),math.radians(90))               # same change of axes for rotations
def hexc(h):
    if len(h)==4:h='#'+''.join(q*2 for q in h[1:])
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return[*(v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4 for v in c),1]
# ---- materials
def mat(name,col,rough=.5,metal=0,build=None,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n.get('Principled BSDF') or next(x for x in n if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=hexc(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for a,v in k.items():b.inputs[a].default_value=v
    if build:build(n,l,b)
    return m
def stone(lo,hi,scale=3,bump=.25,pores=1,rough=(.55,.8),coord='Object'):
    def f(n,l,b):
        t=n.new('ShaderNodeTexCoord');src=t.outputs[coord]
        big=n.new('ShaderNodeTexNoise');big.inputs['Scale'].default_value=scale;big.inputs['Detail'].default_value=8;big.inputs['Roughness'].default_value=.62;l.new(src,big.inputs['Vector'])
        r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=hexc(lo);r.color_ramp.elements[1].color=hexc(hi);l.new(big.outputs['Fac'],r.inputs['Fac'])
        fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=90;fine.inputs['Detail'].default_value=4;l.new(src,fine.inputs['Vector'])
        vo=n.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=26;l.new(src,vo.inputs['Vector'])
        pr=n.new('ShaderNodeValToRGB');pr.color_ramp.elements[0].position=.03;pr.color_ramp.elements[1].position=.11;l.new(vo.outputs['Distance'],pr.inputs['Fac'])
        # only some cells get a pore
        gate=n.new('ShaderNodeMath');gate.operation='GREATER_THAN';gate.inputs[1].default_value=.22*pores;sep=n.new('ShaderNodeSeparateColor');l.new(vo.outputs['Color'],sep.inputs[0]);l.new(sep.outputs[0],gate.inputs[0])
        mx=n.new('ShaderNodeMath');mx.operation='MAXIMUM';l.new(pr.outputs['Color'],mx.inputs[0]);l.new(gate.outputs[0],mx.inputs[1])
        mul=n.new('ShaderNodeMix');mul.data_type='RGBA';mul.blend_type='MULTIPLY';mul.inputs['Factor'].default_value=.55;l.new(r.outputs['Color'],mul.inputs[6]);l.new(mx.outputs[0],mul.inputs[7]);l.new(mul.outputs[2],b.inputs['Base Color'])
        add=n.new('ShaderNodeMath');add.operation='MULTIPLY_ADD';add.inputs[1].default_value=.25;l.new(fine.outputs['Fac'],add.inputs[0]);l.new(mx.outputs[0],add.inputs[2])
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.012;l.new(add.outputs[0],bp.inputs['Height']);l.new(bp.outputs['Normal'],b.inputs['Normal'])
        mr=n.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=rough[0];mr.inputs['To Max'].default_value=rough[1];l.new(big.outputs['Fac'],mr.inputs['Value']);l.new(mr.outputs[0],b.inputs['Roughness'])
    return f
def timber(n,l,b):
    t=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.2,14,14);l.new(t.outputs['Object'],mp.inputs[0])
    w=n.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=2.2;w.inputs['Detail'].default_value=7;w.inputs['Distortion'].default_value=.6;l.new(mp.outputs[0],w.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=hexc('#8A5F37');r.color_ramp.elements[1].color=hexc('#CFA672');l.new(w.outputs['Fac'],r.inputs['Fac']);l.new(r.outputs['Color'],b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;bp.inputs['Distance'].default_value=.01;l.new(w.outputs['Fac'],bp.inputs['Height']);l.new(bp.outputs['Normal'],b.inputs['Normal'])
M=dict(conc=mat('conc','#aaa',build=stone('#8B8E89','#B4B6AF',8,.3,1.3)),plinth=mat('plinth','#aaa',build=stone('#A9A79D','#CFCCC1',6,.3,1.3)),
 fresh=mat('fresh','#888',build=stone('#5F6461','#7F847F',7,.9,1.6,(.3,.5))),finish=mat('finish','#888',build=stone('#8D918C','#A6A9A3',4,.1,.1,(.3,.45))),
 wood=mat('wood','#C79A62',.6,build=timber),steel=mat('steel','#C9CDCB',.24,1),dark=mat('dark','#1D2422',.38,.6),green=mat('green','#123B32',.38,**{'Coat Weight':.4}),
 lime=mat('lime','#A9DB57',.4,**{'Coat Weight':.3}),chalk=mat('chalk','#ECEAE0',.55),brass=mat('brass','#BDEB73',.3),
 rubber=mat('rubber','#20262A',.7))
# ---- shapes
def obj(me,m,name='o'):
    o=bpy.data.objects.new(name,me);co.link(o)
    for x in(m if isinstance(m,list) else[m]):me.materials.append(x)
    return o
def box(w,h,d,m,x=0,y=0,z=0,bev=.012,seg=3):
    v=[(sx*w/2,sy*d/2,sz*h/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)];f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new('b');me.from_pydata(v,[],f);o=obj(me,m);o.location=P(x,y,z)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;me.shade_smooth();o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def cyl(r,h,m,x=0,y=0,z=0,n=96,bev=.012):
    import bmesh;bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=h);me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=obj(me,m);o.location=P(x,y,z)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;b.limit_method='ANGLE';me.shade_smooth();o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def rod(a,b,r,m):
    a,b=P(*a),P(*b);o=cyl(r,(b-a).length,m,n=32,bev=0);o.data.shade_smooth();o.location=(a+b)/2;o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y');return o
def parent(kids,p=None):
    p=p or bpy.data.objects.new('g',None)
    if p.name not in co:co.link(p)
    p.rotation_mode='QUATERNION'
    for k in kids:k.parent=p
    return p
font=None
for f in(D+'NotoSans.ttf',):
    if os.path.exists(f):font=bpy.data.fonts.load(f)
def text(t,size,m,x,y,z,extr=.004):
    cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.size=size;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=extr
    if font:cu.font=font
    cu.materials.append(m);o=bpy.data.objects.new('t',cu);co.link(o);o.location=P(x,y,z);o.rotation_euler=(math.radians(90),0,0);return o
# ---- studio
wall='#D9D6CB'
import bmesh
bm=bmesh.new();prof=[(-9,-.3)]+[(3.2+1.8*math.sin(a),-.3+1.8*(1-math.cos(a))) for a in[i/16*math.pi/2 for i in range(17)]]+[(5,9)]
vs=[[bm.verts.new((x,y,z)) for y,z in prof] for x in(-14,14)]
for i in range(len(prof)-1):bm.faces.new((vs[0][i],vs[1][i],vs[1][i+1],vs[0][i+1]))
me=bpy.data.meshes.new('cyc');bm.to_mesh(me);bm.free();me.shade_smooth();obj(me,mat('wall',wall,.85))
box(2.9,.3,1.9,M['plinth'],0,-.15,0,.018);box(2.86,.02,1.86,M['lime'],0,-.292,0,.002)
def area(loc,size,power,col,look=(0,.3,0),sy=None):
    L=bpy.data.lights.new('a','AREA');L.energy=power;L.color=col;L.size=size;L.shape='RECTANGLE';L.size_y=sy or size;o=bpy.data.objects.new('a',L);co.link(o);o.location=P(*loc);o.rotation_euler=(P(*look)-P(*loc)).to_track_quat('-Z','Y').to_euler()
area((-4.2,4.6,2.6),1.7,560,(1,.93,.84));area((4.5,2.6,3.5),4,60,(.82,.92,1));area((1.5,4.5,-3.4),3,150,(1,.98,.94))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(.86,.9,.92,1);bg.inputs[1].default_value=.36
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c'));co.link(cam);S.camera=cam;cam.data.lens=62;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=1.1
VIEW={'place':[(.02,.12,0),6.5,-.44,.52,-.3,.44],'load':[(0,.5,0),6.5,-.4,.2,-.26,.24],'miss':[(0,.5,0),6.5,-.26,.24,-.2,.27],'cost':[(0,.5,0),6.5,-.3,.2,-.12,.2],'count':[(0,.16,0),6.5,-.5,.5,-.34,.56]}[clip]
clamp=lambda v,a=0,b=1:max(a,min(b,v));smooth=lambda x:x*x*(3-2*x);mix=lambda a,b,p:a+(b-a)*p
DUR={'place':9,'load':4.4,'miss':4.2,'cost':5.6,'count':8}[clip]
def aim(t):
    c,d,a0,h0,a1,h1=VIEW;p=smooth(clamp(t/DUR));a,h=mix(a0,a1,p),mix(h0,h1,p);cam.location=P(c[0]+d*math.sin(a)*math.cos(h),c[1]+d*math.sin(h),c[2]+d*math.cos(a)*math.cos(h));cam.rotation_euler=(P(*c)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.dof.focus_distance=d-.35
# ---- recording
tr=meta['tracks'][clip];data=np.fromfile(D+clip+'.f32',dtype=np.float32).reshape(tr['F'],tr['N'],7)
def pose(i,t):
    f=clamp(t*FPS,0,tr['F']-1);a=int(f);b=min(a+1,tr['F']-1);A,B=data[a,i],data[b,i];p=f-a
    if A[1]<-10:return None
    loc=P(*(A[:3]*(1-p)+B[:3]*p));qa=Quaternion((A[6],A[3],A[4],A[5]));qb=Quaternion((B[6],B[3],B[4],B[5]));q=qa.slerp(qb,p);return loc,QC@q@QC.inverted()
def put(o,r):
    o.hide_render=r is None
    for k in o.children:k.hide_render=r is None
    if r:o.location,o.rotation_quaternion=r
def cloud(t):
    f=min(int(round(t*FPS)),tr['F']-1);a=data[f];on=a[:,1]>-10;return np.stack([a[:,0],-a[:,2],a[:,1]],1),on
def setpts(me,co_,rad):
    me.clear_geometry();me.vertices.add(len(co_));me.vertices.foreach_set('co',co_.astype(np.float32).ravel());at=me.attributes.new('rad','FLOAT','POINT');at.data.foreach_set('value',rad.astype(np.float32));me.update()
def geonodes(o,build):
    ng=bpy.data.node_groups.new('g','GeometryNodeTree');ng.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry');ng.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry');i=ng.nodes.new('NodeGroupInput');u=ng.nodes.new('NodeGroupOutput');build(ng,i.outputs[0],u.inputs[0]);o.modifiers.new('g','NODES').node_group=ng
def attr(ng,name):
    a=ng.nodes.new('GeometryNodeInputNamedAttribute');a.data_type='FLOAT';a.inputs[0].default_value=name;return a.outputs[0]

if clip=='place':
    X,Z,H=tr['form']['X'],tr['form']['Z'],tr['form']['H'];SC=tr['screed'];size=np.array(tr['size']);L=X*2
    me=bpy.data.meshes.new('pts');pts=obj(me,M['fresh'])
    def b(ng,i,o):                                    # loose balls become one lumpy mass
        n=ng.nodes;l=ng.links;mp=n.new('GeometryNodeMeshToPoints');l.new(i,mp.inputs['Mesh']);l.new(attr(ng,'rad'),mp.inputs['Radius'])
        v=n.new('GeometryNodePointsToVolume');v.inputs['Density'].default_value=1
        for s in v.inputs:
            if s.name=='Voxel Size':s.default_value=.013
            if s.name=='Resolution Mode':
                try:s.default_value='Size'
                except Exception:pass
        if hasattr(v,'resolution_mode'):v.resolution_mode='VOXEL_SIZE'
        l.new(mp.outputs[0],v.inputs['Points']);l.new(attr(ng,'rad'),v.inputs['Radius'])
        vm=n.new('GeometryNodeVolumeToMesh');vm.inputs['Threshold'].default_value=.1;l.new(v.outputs[0],vm.inputs['Volume'])
        sp=n.new('GeometryNodeSetPosition');bl=n.new('GeometryNodeBlurAttribute');bl.data_type='FLOAT_VECTOR';pos=n.new('GeometryNodeInputPosition')
        vi=[s for s in bl.inputs if s.type=='VECTOR'][0];l.new(pos.outputs[0],vi);[s for s in bl.inputs if s.name=='Iterations'][0].default_value=5;l.new(vm.outputs[0],sp.inputs[0]);l.new([s for s in bl.outputs if s.type=='VECTOR'][0],sp.inputs['Position'])
        sm=n.new('GeometryNodeSetShadeSmooth');l.new(sp.outputs[0],sm.inputs[0]);sm2=n.new('GeometryNodeSetMaterial');sm2.inputs['Material'].default_value=M['fresh'];l.new(sm.outputs[0],sm2.inputs[0]);l.new(sm2.outputs[0],o)
    geonodes(pts,b)
    for s in(-1,1):box(L+.12,H,.055,M['wood'],0,H/2,s*(Z+.0275),.006);box(.055,H,Z*2,M['wood'],s*(X+.0275),H/2,0,.006)
    for x in(-.7,0,.7):box(.07,H+.05,.045,M['wood'],x,(H+.05)/2,Z+.078,.005)
    wet=box(1,H,Z*2,M['fresh'],bev=0);fin=box(1,.004,Z*2,M['finish'],bev=0)
    scr=parent([box(.06,.15,Z*2+.26,M['steel'],0,0,0,.008),*[rod((0,.05,z),(-.36,.6,z*.8),.014,M['dark']) for z in(-.34,.34)],rod((-.36,.6,-.36),(-.36,.6,.36),.022,M['wood'])])
    tw=parent([box(.44,.01,.13,M['steel'],0,0,0,.004),rod((-.1,0,0),(-.1,.09,0),.01,M['dark']),rod((.1,0,0),(.1,.09,0),.01,M['dark']),rod((-.17,.1,0),(.17,.1,0),.022,M['wood'])])
    def lay(o,p,y):
        o.hide_render=p<=.004;o.scale.x=max(.001,L*p);o.location=P(-X+L*p/2,y,0)
    def draw(t):
        p=smooth(clamp((t-SC['from'])/SC['time']));x=-1+2.12*p;off=smooth(clamp((t-SC['from']-SC['time']-.1)/.6));sv=t>SC['down'] and off<1
        scr.location=P(x,H+.09+.7*(1-smooth(clamp((t-SC['down'])/.5)))+.9*off,.025*math.sin(p*38))
        for k in scr.children:k.hide_render=not sv
        q,on=cloud(t);hid=(q[:,0]<min(x-.03,X))&(q[:,0]>-X)&(abs(q[:,1])<Z)&(q[:,2]<H+.06);keep=on&~hid;c=q[keep]
        if not len(c):c=np.array([[0,0,-3.]]);r=np.array([.01])
        else:r=size[keep]*1.75
        setpts(me,c,r);pts.data.materials.clear();pts.data.materials.append(M['fresh'])
        lay(wet,clamp((x+X)/L),H/2+.012);u=clamp((t-6.6)/2);lay(fin,u,H+.0135);tw.location=P(-X+.12+(L-.24)*u,H+.024,(Z-.12)*math.sin(u*math.pi*7));tw.rotation_quaternion=Quaternion((0,0,1),.5*math.cos(u*math.pi*7))
        for k in tw.children:k.hide_render=not 0<u<1
elif clip in('load','miss'):
    B=meta['slab'];top=B['Y']-B['H']/2
    for s in(-1,1):box(.2,top-.03,.88,M['green'],s*.95,(top-.03)/2,0,.014);box(.26,.03,.94,M['steel'],s*.95,top-.015,0,.005)
    slab=box(B['L']*2,B['H'],B['Z']*2,M['conc'],0,B['Y'],0,.004)
    bits=[]
    F=[(0,1,2,3),(7,6,5,4),(4,5,1,0),(3,2,6,7),(5,6,2,1),(4,0,3,7)]
    for pc in meta['pieces']:
        m2=bpy.data.meshes.new('p');m2.from_pydata([tuple(P(*v)) for v in pc['p']],[],F);import bmesh as bmm;bq=bmm.new();bq.from_mesh(m2);bmm.ops.recalc_face_normals(bq,faces=bq.faces);bmm.ops.subdivide_edges(bq,edges=bq.edges,cuts=9,use_grid_fill=True)
        # roughen broken faces only: outer faces stay flat
        c=pc['c']
        from mathutils import noise
        for v in bq.verts:
            wx,wy,wz=v.co.x+c[0],v.co.z+c[1],-v.co.y+c[2]
            if abs(abs(wx)-B['L'])<1e-3:continue
            e=min(B['H']/2-abs(wy),B['Z']-abs(wz));k=.016
            if any(abs(f.normal.x)>.5 or abs(f.normal.y)>.5 for f in v.link_faces) :
                nn=noise.noise_vector(Vector((wx,wy,wz))*16);v.co.x+=nn.x*k*(1 if any(abs(f.normal.x)>.5 for f in v.link_faces) else 0)
                if abs(abs(wz)-B['Z'])>1e-3 and any(abs(f.normal.y)>.5 for f in v.link_faces):v.co.y+=nn.y*k
        bq.to_mesh(m2);bq.free();o=obj(m2,M['conc']);o.rotation_mode='QUATERNION';bits.append(o)
    ws=[]
    for _,r,_t in meta['weights']:
        h=r*1.24;ws.append(parent([cyl(r,h,M['dark'],bev=.02),cyl(r+.0015,.03,M['lime'],0,0,0,bev=.002),cyl(r*.34,.03,M['steel'],0,h/2+.008,0,bev=.006),cyl(r*.1,.09,M['steel'],0,h/2+.04,0,bev=.006)]))
    def draw(t):
        u=t if clip=='load' else 2.7+t*.85;gone=clip=='miss' and u>tr['broke'];slab.hide_render=gone;n=len(bits) if clip=='miss' else 0
        for i,b_ in enumerate(bits):
            b_.hide_render=True
            if gone:put(b_,pose(i,u))
        for i,o in enumerate(ws):put(o,pose(n+i,u))
elif clip=='cost':
    x,y,z=tr['box'];kinds=[('Materials','conc','green'),('Delivery','chalk','green'),('Crew hours','wood','dark'),('Equipment','green','chalk'),('Protection','chalk','green'),('Production rate','lime','green')];bs=[]
    for t_,m,tm in kinds:bs.append(parent([box(x*2,y*2,z*2,M[m],0,0,0,.014),text(t_,.142,M[tm],0,-.005,z+.001,.0015)]))
    box(2.24,.05,1.0,M['steel'],0,.155,0,.01);box(2.1,.05,.86,M['dark'],0,.105,0,.006);box(1.8,.08,.6,M['dark'],0,.04,0,.006)
    def draw(t):
        for i,o in enumerate(bs):put(o,pose(i,t))
else:
    kinds=tr['kind'];cols=['lime','conc','green'];ms=[]
    a=0
    for k,n in enumerate(kinds):
        m2=bpy.data.meshes.new('q');o=obj(m2,M[cols[k]])
        def b(ng,i,out,k=k):
            n_=ng.nodes;l=ng.links;ic=n_.new('GeometryNodeMeshIcoSphere');ic.inputs['Radius'].default_value=.0445;ic.inputs['Subdivisions'].default_value=4;ss=n_.new('GeometryNodeSetShadeSmooth');l.new(ic.outputs[0],ss.inputs[0]);sm=n_.new('GeometryNodeSetMaterial');sm.inputs['Material'].default_value=M[cols[k]];l.new(ss.outputs[0],sm.inputs[0]);ip=n_.new('GeometryNodeInstanceOnPoints');l.new(i,ip.inputs['Points']);l.new(sm.outputs[0],ip.inputs['Instance']);l.new(ip.outputs[0],out)
        geonodes(o,b);ms.append((m2,a,a+n));a+=n
    def gl(n,l,b):
        o=next(x for x in n if x.type=='OUTPUT_MATERIAL');tr_=n.new('ShaderNodeBsdfTransparent');tr_.inputs[0].default_value=(.93,.97,.95,1);g=n.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.03;fr_=n.new('ShaderNodeFresnel');fr_.inputs[0].default_value=1.45;fr_=n.new('ShaderNodeLayerWeight');fr_.inputs[0].default_value=.18;mx=n.new('ShaderNodeMixShader');l.new(fr_.outputs['Facing'],mx.inputs[0]);l.new(tr_.outputs[0],mx.inputs[1]);l.new(g.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o.inputs[0])
    glass=mat('glass','#fff',build=gl);edge=mat('edge','#8FBFAF',.2,**{'Emission Color':hexc('#8FD0C0'),'Emission Strength':.12});tanks=[]
    for x,z,h in meta['bounds']:
        ks=[]
        for s in(-1,1):ks+=[box(x*2+.024,h,.012,glass,0,h/2,s*z,0),box(.012,h,z*2,glass,s*x,h/2,0,0),box(x*2+.024,.007,.013,edge,0,h,s*z,0),box(.013,.007,z*2,edge,s*x,h,0,0)]+[box(.013,h,.013,edge,s*x,h/2,r*z,0) for r in(-1,1)]
        tanks.append(parent(ks))
    def draw(t):
        q,on=cloud(t)
        for m2,a,b_ in ms:
            c=q[a:b_][on[a:b_]];c=c if len(c) else np.array([[0,0,-3.]]);setpts(m2,c,np.ones(len(c)))
        for k,g in enumerate(tanks):
            p=smooth(clamp((t-k*2.2)/.5));g.scale.z=max(.01,p)
            for o in g.children:o.hide_render=p<=0
PLAY={'place':(.25,1.35),'load':(.8,1),'miss':(0,1),'cost':(.3,1.12),'count':(.2,1.35)}[clip]
frames=[int(x) for x in fr.split(',')] if ':' not in fr else range(*[int(x) for x in fr.split(':')])
S.render.image_settings.file_format='PNG';S.render.image_settings.compression=15
import time
for f in frames:
    out=f'{OUT}/{clip}-{f:04d}.png'
    if os.path.exists(out):continue
    t0=time.time();t=min(PLAY[0]+f/24*PLAY[1],DUR);draw(t);aim(t);S.render.filepath=out;bpy.ops.render.render(write_still=True);print('FRAME',clip,f,round(time.time()-t0,1),flush=True)
