"""Survivor v6. Preserve the v5 rig, use its locks as guides and bind skin textures."""
from math import atan2, cos, sin, tau, pi, sqrt
from pathlib import Path
from random import Random
import sys

import bpy
import numpy as np
from mathutils import Vector

HERE = Path(__file__).resolve().parent
assert Path(bpy.data.filepath).resolve() == HERE / 'survivor-v5.blend'
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from sculpt import Surface, objects, rgb, g, fade

rng = Random(765)
wisps = Random(231)
noise = np.random.default_rng(8731)
hair = objects['07 • Chestnut curls']
head = objects['06 • Freckles']


def texture(name, values, raw=False):
    height, width, channels = values.shape
    image = bpy.data.images.new(name, width=width, height=height, alpha=channels == 4)
    if raw:
        image.colorspace_settings.name = 'Non-Color'
    data = np.ones((height, width, 4), dtype=np.float32)
    data[:, :, :channels] = np.clip(values, 0, 1)
    image.pixels.foreach_set(data.ravel())
    image.pack()
    return image


def finish(name, albedo, roughness, normal=None, cutout=False):
    mat = bpy.data.materials.new(name)
    nodes = mat.node_tree.nodes
    link = mat.node_tree.links.new
    shader = nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = roughness
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = albedo
    tex.location = (-780, 260)
    dye = nodes.new('ShaderNodeVertexColor')
    dye.layer_name = 'Dye'
    dye.location = (-750, -90)
    mix = nodes.new('ShaderNodeMixRGB')
    mix.location = (-340, 210)
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = 1
    link(tex.outputs[0], mix.inputs[1])
    link(dye.outputs[0], mix.inputs[2])
    link(mix.outputs[0], shader.inputs['Base Color'])
    if normal:
        n = nodes.new('ShaderNodeTexImage')
        n.location = (-775, -331)
        n.image = normal
        bump = nodes.new('ShaderNodeNormalMap')
        bump.location = (-337, -180)
        bump.inputs['Strength'].default_value = .21
        link(n.outputs[0], bump.inputs['Color'])
        link(bump.outputs[0], shader.inputs['Normal'])
    if cutout:
        gate = nodes.new('ShaderNodeMath')
        gate.operation = 'GREATER_THAN'
        gate.inputs[1].default_value = .405
        gate.location = (-340, -40)
        link(tex.outputs['Alpha'], gate.inputs[0])
        link(gate.outputs[0], shader.inputs['Alpha'])
    return mat


def strands():
    # Four combs in a single map. Each stroke tapers separately. An opaque
    # strip at the edge is reserved for the scalp and the innermost locks.
    n = 512
    data = np.zeros((n, n, 4))
    data[:,:,:3] = [.44,.38,.34]
    data[:,:12,3] = 1
    y = np.arange(n)
    v = y/(n-1)
    for real in range(4):
        for j in range(72):
            offset = rng.uniform(-1,1)
            phase = rng.random()*tau
            freq = rng.uniform(3,10)
            curl = rng.uniform(1,5)
            stop = rng.uniform(.72,1.1) - .105*abs(offset)
            start = rng.uniform(-.11,.05)
            width = rng.uniform(.39,1.21)*np.clip((stop-v)*12,0,1)*np.clip((v-start)*14,0,1)
            x = 78+real*124 + offset*(44-19*v**3)
            x += curl*np.sin(phase+v*freq)+4*np.sin(v*8+real+offset)
            k = x.astype(int)
            tone = rng.uniform(.13,.99)
            for dx in range(-2,4):
                alpha = np.clip(width+.62-np.abs(k+dx-x),0,1)
                col = tone*(.8+.15*np.sin(v*16+phase)+.05*np.cos(v*37+phase))
                old = data[y,k+dx,:3]
                data[y,k+dx,:3] = old+(col[:,None]-old)*alpha[:,None]
                data[y,k+dx,3] = np.maximum(data[y,k+dx,3],alpha)
    return texture('Chestnut • combed ribbons', data)


def groom():
    # The v5 locks have 12-sided caps, with six sides on the smaller wisps.
    # Convert their frames into overlapping, curved anisotropic hair cards.
    src = hair.data
    coords = [v.co*100 for v in src.vertices]
    caps = sorted((min(p.vertices),len(p.vertices)) for p in src.polygons if len(p.vertices) in (6,12))
    assert caps[0] == (728,12) and len(caps)%2 == 0
    surf = Surface()
    uv = []
    def point(p, c, u=.009, v=.5):
        uv.append((u,v))
        return surf.point(p,c)
    for i in range(728):
        point(coords[i],rgb('231c18'))
    surf.faces = [tuple(f.vertices) for f in src.polygons if max(f.vertices)<728]
    for (a,n),(b,end) in zip(caps[::2],caps[1::2]):
        assert n==end and (b-a)%n == 0
        rings = [coords[i:i+n] for i in range(a,b+1,n)]
        path = [sum(row,Vector())/n for row in rings]
        length = len(path)-1
        phase = rng.random()*tau
        front = fade(6,11,path[length//2].y)
        drift = Vector((rng.uniform(-1.27,1.27),rng.uniform(-.83,1.04),rng.uniform(-1.13,1.27)))
        tint = rgb(rng.choice(['50342b','49342b','543b2e','614032','4c362b']))
        for k in range(9 if n==12 else 3):
            angle = tau*k/8 + rng.uniform(-.18,.18)
            spread = rng.uniform(.72,1.28) if k else .09
            lift = rng.uniform(.12,.77)
            variant = rng.randrange(4)
            lane = 78+variant*124
            twist = rng.uniform(-.81,.81)
            shade = rng.uniform(.78,1.84)
            last = None
            for j,(c,row) in enumerate(zip(path,rings)):
                t = j/length
                u = angle+twist*t+.27*sin(t*7+phase+k)
                def radial(theta):
                    f = (theta/tau*n)%n
                    i = int(f)
                    return row[i].lerp(row[(i+1)%n], f-i)-c
                axis = radial(u)
                side = radial(u+pi*.5)
                p = c + drift*t**1.55
                p += axis.normalized()*lift*sin(t*pi*.87)
                p.z += .26*sin(phase+t*8)*t - front*.28
                p += axis*spread
                width = .57 if k else .71
                # A shallow arch breaks up specular highlights along the lock.
                line = []
                for i in (-1,0,1):
                    q = p+side*(width*i)+axis*(.19-.38*i*i)
                    col = tint*shade*(.59+.62*sin(pi*t*.75))*(1-.18*abs(i))
                    if k:
                        line.append(point(q,col,(lane+58*i)/512,.016+.966*t))
                    else:
                        line.append(point(q,col*.31))
                surf.strip(last,line)
                last = line
        # Loose fibres follow the guide but lift away at the ends. Narrow
        # triangular tubes stay visible even when the cards turn edge-on.
        for _ in range(6 if n == 12 else 1):
            angle = wisps.random()*tau
            swing = wisps.uniform(-1.6,1.6)
            loosen = wisps.uniform(.32,1.35)
            width = wisps.uniform(.021,.039)
            dye = rgb(wisps.choice(['83573b','412b1e','573628','372620','684331']))
            points = []
            radii = []
            for j,(c,row) in enumerate(zip(path,rings)):
                t = j/length
                f = (angle/tau*n + swing*t + .36*sin(t*9+phase))%n
                k = int(f)
                axis = row[k].lerp(row[(k+1)%n],f-k)-c
                lift = (loosen+.19*sin(10*t+angle))*sin(2.85*t)
                p = c + drift*t**1.55 + axis*1.29 + axis.normalized()*lift
                p.z += .26*sin(phase+t*8)*t-front*.28+.27*sin(phase+angle+t*11)
                points.append(p)
                radii.append(width*(1-.88*t**3))
            surf.strand(points,radii,dye,3)
            uv.extend([(.009,.5)]*(3*len(points)))
    hair.vertex_groups.clear()
    surf.apply(hair.name)
    mesh = hair.data
    uvs = mesh.uv_layers['Canvas'].data
    for loop in mesh.loops:
        uvs[loop.index].uv = uv[loop.vertex_index]
    mesh.materials[0] = finish('Chestnut • hair cards',strands(),.79,cutout=True)


def hands(obj, side):
    # Subdivide v5's original ring grids in both poses. This keeps the
    # right hand and the carrier in contact throughout the Grip morph.
    mesh = obj.data
    original = mesh.shape_keys
    base = [v.co*100 for v in mesh.vertices]
    grip = [v.co*100 for v in original.key_blocks['Grip'].data] if original else None
    dye = [Vector(v.color[:3]) for v in mesh.color_attributes['Dye'].data]
    grids = [(13,24)]+[(19,12)]*4+[(16,12)]
    assert sum(rows*cols for rows,cols in grids)==len(base)
    def refine(points):
        surf = Surface()
        start = 0
        for part,(rows,cols) in enumerate(grids):
            def sample(data,i,j):
                return data[start+min(max(i,0),rows-1)*cols+j%cols]
            def smooth(i,j):
                def spline(a,b,c,d):
                    return (b+c)*.5625-(a+d)*.0625
                def row(r):
                    if j%2==0:
                        return sample(points,r,j//2)
                    return spline(*(sample(points,r,j//2+k) for k in (-1,0,1,2)))
                if i%2==0:
                    return row(i//2)
                return spline(*(row(i//2+k) for k in (-1,0,1,2)))
            last = None
            for i in range(2*rows-1):
                line = []
                for j in range(2*cols):
                    p = smooth(i,j).copy()
                    col = sum((sample(dye,r,c) for r in (i//2,(i+1)//2)
                               for c in (j//2,(j+1)//2)),Vector())*.25
                    if part==0:
                        x,y,z = p
                        outer = fade(.18,1.94,x*side-20.6)
                        # Four raised knuckles converge toward the wrist.
                        for k in range(4):
                            track = (k-1.5)*1.99*(1-.48*fade(74,81,z))
                            ridge = g(y-track,.48)
                            joint = g(z-74-.24*sin(k*1.6),1.01)
                            p.x += side*outer*ridge*(.28*joint+.12*g(z-76,3.8))
                            col *= 1+outer*(ridge-.66)*joint*.32
                        crease = g(z-80.39-.17*y,.37)
                        vein = g(y-.82*sin(z*.49)-.52,.47)*g(z-83,5.6)*outer
                        p.x += side*(.069*vein-.074*crease)
                        col.x *= 1-.16*vein
                        col *= 1-.18*crease-.24*g(z-73.2,.43)
                    else:
                        t = i/(2*rows-2)
                        groove = g(t-.44,.023)+g(t-.72,.025)
                        col *= 1-.26*groove-.2*g(t-.06,.16)
                    line.append(surf.point(p,col))
                surf.strip(last,line,True)
                if last is None:
                    surf.faces.append(line[::-1])
                last = line
            surf.faces.append(last)
            start += rows*cols
        return surf
    relaxed = refine(base)
    if grip:
        obj.shape_key_clear()
    obj.vertex_groups.clear()
    relaxed.apply(obj.name,'Elbow'+('.L' if side<0 else '.R'))
    if grip:
        obj.shape_key_add(name='Basis')
        pose = obj.shape_key_add(name='Grip')
        for v,co in zip(pose.data,refine(grip).pos,strict=True):
            v.co=co
        pose.value=1


def skin_maps():
    # Periodic, multi-scale noise for vascular colour, pores and fine grain.
    n = 512
    def octave(count):
        a = noise.normal(size=(count,count))
        t = np.arange(n)*count/n
        i = t.astype(int)
        f = t-i
        f = f*f*(3-2*f)
        v = (1-f)*a[:,i]+f*a[:,(i+1)%count]
        return v[i,:]*(1-f[:,None])+v[(i+1)%count,:]*f[:,None]
    warmth = octave(9)*.58+octave(23)*.38+octave(96)*.24
    grain = octave(n)
    pores = np.maximum(0,octave(241)-.65)
    pigment = .91+.023*octave(56)+.032*grain-.052*pores
    speckles = np.zeros((n,n))
    for _ in range(830):
        x,y = noise.integers(3,n-3,size=2)
        r = rng.uniform(.31,1.52)
        yy,xx=np.mgrid[-2:3,-2:3]
        speckles[y-2:y+3,x-2:x+3] += rng.uniform(.07,.42)*np.exp(-(xx*xx+yy*yy)/r**2)
    pigment -= speckles*.54
    data = np.stack((pigment+.023*warmth,pigment-.016*warmth,pigment-.023*warmth),axis=-1)
    height = .14*octave(113)+grain*.077-pores*.33
    dy,dx = np.gradient(height)
    normals = np.stack((-dx,-dy,np.ones_like(dy)),axis=-1)
    normals /= np.linalg.norm(normals,axis=-1)[:,:,None]
    # The eyes and lashes sample an untextured corner of the map.
    data[:8,:8] = 1
    normals[:8,:8] = [0,0,1]
    return finish('Skin • sun and wind',texture('Skin • albedo',data),.645,
                  texture('Skin • relief',.5*normals+.5,True))


def skin(obj,mat):
    mesh = obj.data
    layer = mesh.color_attributes['Dye']
    is_head = obj == head
    side = -1 if obj.name.endswith('.L') else 1
    mesh.materials[0] = mat
    uv = []
    # In v5 each eye starts with the 13 x 25 sclera and ends with the upper
    # lashes. All eye islands will close under the same shape key.
    eyes = set()
    if is_head:
        for first in (5181,6918):
            assert 158 < mesh.vertices[first+162].co.z*100 < 159
            eyes.update(range(first,first+325+168+40+3*119))
    for v in mesh.vertices:
        x,y,z = v.co*100
        u = abs(x)
        d = layer.data[v.index]
        tone = Vector(d.color[:3])
        if is_head:
            sign = 1 if x>0 else -1
            h = z-158.37-sign*.085
            mask = fade(6,10,y)
            orbital = g(u-3.49,2.1)
            crease = g(h-1.08+.068*(u-3.4)**2,.16)*orbital
            lower = g(h+.86-.07*(u-3.3)**2,.19)*orbital
            temple = g(u-6.3,1.8)*g(h+1.6,1.81)
            lip = g(z-152.2,.72)*g(x,2.55)
            philtrum = g(x,.31)*g(z-153.7,.74)
            nose = g(u-.83,.63)*g(z-155.25,.78)
            jaw = g(z-150,2.8)*fade(1,6,u)
            # Deepen the lid crease, tear trough and hollow of the cheek,
            # break symmetry in the chin and soften the former hard lip edge.
            y += mask*(-.146*crease-.073*lower-.24*g(h,1.24)*orbital
                       +.14*temple-.12*philtrum+.121*nose+.12*lip-.24*jaw)
            z += mask*(-(.12*g(x,2.3)*g(z-148.8,1.4))-.12*h*orbital*g(h,.89)-.115*g(u-2.56,.54)*lip+.011*x*lip)
            x *= 1-.024*jaw
            v.co = Vector((x,y,z))*.01
            if v.index in eyes:
                uv.append((.007+x*.0007,.007+h*.002))
                if tone.x>.35 and tone.z<.71:
                    tone *= .76
                d.color = (*tone,1)
                continue
            flushed = g(z-155.3,1.7)*g(u-4.9,2.9)+nose+.45*lip
            tone *= 1.045*(1-.32*crease-.129*lower-.12*philtrum-.11*jaw)
            tone.x *= 1+.022*flushed
            tone.y *= 1-.029*flushed
            tone.z *= 1+.12*orbital*g(h+1,1.22)
            uv.append((.5+atan2(x,y)/pi,(z-145)/23))
        else:
            uv.append((.5+atan2(x-20.6*side,y)/tau,(z-62)/21))
            # Sunburn at the wrist, cool shadow under the cuff, ground-in dirt.
            knuckle = g(z-73.2,1.7)
            dirt = .33*fade(74,70,z)+.12*g(z-80,.63)
            tone *= 1.065*(1-dirt-.19*g(z-96,4.7))
            tone.y *= 1-.12*knuckle
            tone.z *= 1-.11*knuckle
        d.color = (*tone,1)
    layer_uv = mesh.uv_layers['Canvas'].data
    for polygon in mesh.polygons:
        pts = [uv[i] for i in polygon.vertices]
        seam = max(u for u,t in pts)-min(u for u,t in pts)>.55
        for index,(u,t) in zip(polygon.loop_indices,pts):
            layer_uv[index].uv = (u+((2 if is_head else 1) if seam and u<.5 else 0),t)
    mesh.update()
    if is_head:
        obj.shape_key_add(name='Basis')
        blink = obj.shape_key_add(name='Blink')
        blink.value = 0
        for index in eyes:
            x,y,z = mesh.vertices[index].co*100
            s = 1 if x>0 else -1
            u = (abs(x)-3.46)/1.59
            center = 158.37+s*.085+.128*u
            # Sweep down around the convex cornea to the lower lid. Tuck
            # the sclera and iris behind the lashes at full closure.
            local = (index-5181)%1737
            scale = .05 if local<533 else .17
            z = center-.18*(1-u*u)+scale*(z-center)
            y -= max(0,1-u*u)*(.98 if local<533 else .081)
            blink.data[index].co = Vector((x,y,z))*.01


groom()
hands(objects['03 • Hands.L'],-1)
hands(objects['03 • Hands.R'],1)
material = skin_maps()
for obj in [head,objects['03 • Hands.L'],objects['03 • Hands.R']]:
    skin(obj,material)
bag = objects['Satchel']
bag.hide_set(False)
bag.hide_render = False
bpy.ops.export_scene.gltf(filepath=str(HERE.parents[1]/'public/models/survivor.glb'),
    export_animations=False, export_vertex_color='ACTIVE', export_image_format='AUTO')
bag.hide_set(True)
bag.hide_render = True
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'survivor-v6.blend'),compress=True)
