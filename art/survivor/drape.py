"""Rest-shape sculpt for the third-person camera. Run with survivor-v3.blend open."""
from pathlib import Path
from math import sin, cos, pi, atan2, sqrt
from random import Random
import sys
import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
assert Path(bpy.data.filepath).resolve() == HERE / 'survivor-v3.blend'
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
from sculpt import Surface, rgb, g, fade, objects
rng=Random(44017)

def gather(mesh, seed):
    verts=set()
    todo=[mesh.verts[seed]]
    while todo:
        v=todo.pop()
        if v in verts: continue
        verts.add(v)
        todo.extend(e.other_vert(v) for e in v.link_edges)
    return verts

def refine(obj, seeds):
    # Tessellate only the fabric. Stitches and pocket flaps stay independent.
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    shell=set().union(*(gather(bm,i) for i in seeds))
    print(obj.name,len(shell))
    bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.verts[0] in shell],
                              cuts=1,use_grid_fill=True,smooth=.32)
    bm.normal_update()
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()

def stitch(obj,paths,bone):
    # Cast against the actual deformed surface so double seams follow its ripples.
    trim=Surface()
    mesh=obj.data
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[tuple(p.vertices) for p in mesh.polygons])
    for path,col in paths:
        last=None
        for x,z in path:
            hit=tree.ray_cast(Vector((x*.01,-.4,z*.01)),Vector((0,1,0)),.41)[0]
            if hit is None:
                last=None
                continue
            p=hit*100+Vector((0,-.045,0))
            if last is not None and (last-p).length<1.38:
                trim.strand([last,last.lerp(p,.78)],[.081,.068],col,4)
            last=p
    start=len(mesh.vertices)
    bm=bmesh.new()
    bm.from_mesh(mesh)
    points=[bm.verts.new(p) for p in trim.pos]
    for ids in trim.faces:
        bm.faces.new([points[k] for k in ids]).smooth=True
    bm.to_mesh(mesh)
    bm.free()
    for i in range(len(points)):
        mesh.color_attributes['Dye'].data[start+i].color=trim.dye[i*4:i*4+4]
    obj.vertex_groups[bone].add(list(range(start,len(mesh.vertices))),1.,'REPLACE')
    mesh.update()

def tuck(t,w):
    return g(t,w)-1.36*g(t+w*1.12,w*.54)

def sculpt(obj,kind,s=0):
    mesh=obj.data
    colors=mesh.color_attributes['Dye']
    for v in mesh.vertices:
        x,y,z=v.co*100
        k=colors.data[v.index]
        tone=Vector(k.color[:3])
        back=fade(0,-8,y)
        d=0
        shade=1.
        wear=0
        if kind=='top':
            a=atan2(x,-y)
            low=fade(94,99,z)*fade(130,117,z)
            # Pull of the waistband against the spine, bias folds converging at armpits.
            d=.79*tuck(z-99.8-2.2*sin(x*.245)-.08*x,1.14)
            d+=.74*tuck(z-105.4+3.51*cos(x*.21-.45)-.21*x,1.61)
            d+=.6*tuck(z-111+.4*x+2*sin(.29*x),1.81)*g(x+5,12)
            d-=.59*g(x-11+.44*(z-111),1.18)*g(z-111,9)
            d=d*low*back+.69*back*g(z-123,9)*tuck(abs(x)-13.2+.49*(z-122),1.62)
            hood=fade(-12.4,-15.7,y)*fade(122,131,z)*fade(151,144,z)
            d+=hood*(.91*tuck(z-136-.29*abs(x),1.34)+.5*sin(5*a+.28*z))
            y-=hood*1.05
            z-=hood*(1.9+g(x,4.7))
            # Interrupted stitching and a worn ridge on the raised centre seam.
            seam=g(x+.63*sin(z*.44),.35)*hood
            d+=.23*seam
            shade*=1-.38*seam-.25*g(z-128-.36*abs(x),2.16)*back
            wear=fade(118,94,z)*.79+.18*hood
        elif kind=='leg':
            a=atan2(x-10.2*s,-y)
            bend=(z-48.6)+s*3*sin(a)+1.4*cos(2*a+.41*s)
            d=.62*tuck(bend,1.65)+.39*tuck(bend+4.1,1.31)
            d+=.78*tuck(z-58.6+4.25*sin(a*2+s*.68),2.17)
            d+=.56*tuck(z-69.6-4.9*sin(a*2+s*1.43),2.03)
            d+=.42*tuck(z-36.2-1.6*cos(a*3),1.37)
            d*=fade(31,35,z)*fade(77,71,z)
            shade*=1-.16*g(z-78,1.4)*back
            wear=.19+.72*fade(57,31,z)
        elif kind=='arm':
            h=z-(101 if s<0 else 94)
            a=atan2(x-s*20.6,-y)
            d=.55*tuck(h-4.2-1.25*cos(2*a),1.2)+.55*tuck(h-9.2+1.6*sin(3*a),1.46)
            d+=.43*tuck(z-119+2.7*sin(a),1.85)
            d+=.56*tuck(z-130+2.55*s*sin(a),2.16)*back
            d*=fade(.7,3,h)*(1-fade(101,107,z)*fade(121,117,z)*back if s>0 else 1)
            wear=.52*fade(123,97,z)
        elif kind=='carrier':
            a=atan2(x-20.6,-y)
            d=.45*(sin(a*14+.21*z)+.61*sin(a*23-.27*z))*fade(34,39,z)*fade(60,54,z)
            d*=1-.89*g(x-20.6,4)*back
        elif kind=='pack':
            a=atan2(x,-y-16)
            d=.2*sin(9*a+.46*z)*g(z-107,11)
            wear=fade(124,100,z)
        v.co=Vector((x+d*sin(a),y-d*cos(a),z))*.01
        shade*=1+min(.3,d*.31)
        shade*=1+.044*sin(x*1.1+sin(y*2))*cos(z*.68)+rng.uniform(-.041,.041)
        speck=sin(.7*x+.39*z+sin(y))*cos(z*.81-.21*y)+rng.uniform(-.58,.58)
        amount=wear*max(0,speck-.77)
        tone=tone.lerp(rgb('aa8054'),min(.48,amount))*max(.36,shade)
        k.color=(*tone,1.)
    mesh.update()

top=objects['01 • Patched pullover']
refine(top,[0,44*17+168*4])
sculpt(top,'top')
stitch(top,[
    ([(.53*sin(i*.27),129+i*.56) for i in range(31)],rgb('688083')),
    ([(x*.55,97.3+.38*sin(x*.27)) for x in range(-32,33)],rgb('938875')),
    *[([(s*(14.5+.13*i),110+.66*i) for i in range(39)],rgb('4e6266')) for s in [-1,1]]
], 'Chest')
for sign,side in [(-1,'.L'),(1,'.R')]:
    for prefix,kind in [('04 • Dungarees','leg'),('02 • Sleeve','arm')]:
        obj=objects[prefix+side]
        refine(obj,[0])
        sculpt(obj,kind,sign)
for name,kind in [('Tomatoes','carrier'),('Satchel','pack')]:
    refine(objects[name],[0])
    sculpt(objects[name],kind)
bag=objects['Satchel']
bag.hide_set(False)
bag.hide_render=False
bpy.ops.export_scene.gltf(filepath=str(HERE.parents[1]/'public/models/survivor.glb'),
    export_animations=False,export_vertex_color='ACTIVE',export_image_format='JPEG',export_jpeg_quality=90)
bag.hide_set(True)
bag.hide_render=True
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'survivor-v4.blend'),compress=True)
