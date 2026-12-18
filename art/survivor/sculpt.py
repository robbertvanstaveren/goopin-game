"""Head study, pass 2. Open survivor.blend before running this Blender script.
Keeps the original rig, body, materials and weights. Measurements in cm.
"""
from pathlib import Path
from math import sin, cos, pi, tau, sqrt, exp, atan2
from random import Random

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
bpy.context.preferences.filepaths.save_version = 0
bpy.context.preferences.filepaths.file_preview_type = 'NONE'
objects = bpy.data.objects
rand = Random(4581)


def rgb(code):
    return Vector(((v/255 + .055)/1.055)**2.4 for v in bytes.fromhex(code))


def fade(lo, hi, x):
    t = min(1., max(0., (x-lo)/(hi-lo)))
    return t*t*(3-2*t)


def g(x, width):
    return exp(-(x/width)**2)


def shape_hat():
    hat = objects['08 • Fisherman rib'].data
    dye = hat.color_attributes['Dye']
    for v in hat.vertices:
        x, y, z = v.co*100
        # Pin the rolled edge. Gather the crown into uneven panels around
        # a thumb-sized depression, with a loose fold slumping to the left.
        h = z - .3*y + .086*x
        t = fade(164, 175, h)
        a = atan2(x+2*t, -y-1.6-4*t)
        r = sqrt((x+2*t)**2 + (y+1.6+4*t)**2)
        ridge = sin(7*a+.29*h) + .43*cos(12*a-.16*h)
        pinch = g(r-4.1, 3.8) * t
        dent = g(x+6,3.8)*g(y+11.5,3.8)*t
        d = (ridge*.5-.25)*t - dent*1.35
        z += 1.23 + .046*y + .48*cos(3*a) + .29*sin(a*5)
        z += pinch*ridge*.43 - .68*dent - 1.02*g(r,2.1)*t
        v.co = Vector((x+d*sin(a)-1.42*t,y-d*cos(a)-.9*t,z-.87*t))*.01
        col = dye.data[v.index]
        tone = .96 + pinch*ridge*.26 - .29*dent - .3*g(r,1.9)*t
        col.color = (*[k*tone for k in col.color[:3]],1)


class Surface:
    """Replace the surface on the original skinned object, preserving its slot."""
    def __init__(self):
        self.pos, self.faces, self.dye = [], [], []

    def point(self, p, color):
        self.pos.append(Vector(p)*.01)
        self.dye.extend((*color, 1))
        return len(self.pos)-1

    def strip(self, prev, row, loop=False):
        if prev is None:
            return
        for i in range(0 if loop else 1,len(row)):
            self.faces.append((prev[i-1],prev[i],row[i],row[i-1]))

    def strand(self, points, radii, color, sides=7, flat=1, sheen=.12):
        points = list(map(Vector, points))
        prev = None
        for i,p in enumerate(points):
            direction = (points[min(i+1,len(points)-1)] - points[max(i-1,0)]).normalized()
            if prev is None:
                axis = direction.orthogonal().normalized()
            else:
                axis = (axis - direction*axis.dot(direction)).normalized()
            cross = direction.cross(axis)
            row = []
            for j in range(sides):
                a = tau*j/sides
                shade = (1+sheen*cos(3*a+i*.12))*(.86+.14*sin(pi*i/len(points)))
                pos = p+float(radii[i])*(axis*cos(a)+cross*flat*sin(a))
                row.append(self.point(pos, color*shade))
            self.strip(prev,row,True)
            if prev is None:
                self.faces.append(row[::-1])
            prev = row
        self.faces.append(prev)

    def ellipsoid(self,center,size,color,n=12,m=7):
        x,y,z = center
        rx,ry,rz = size
        prev = None
        for h in range(m+1):
            t = (h/m-.5)*3.11
            row = [self.point((x+rx*cos(t)*sin(a),y-ry*cos(t)*cos(a),z+rz*sin(t)),color)
                   for a in (tau*i/n for i in range(n))]
            self.strip(prev,row,True)
            if prev is None:
                self.faces.append(row[::-1])
            prev = row
        self.faces.append(prev)

    def apply(self, name, joint="Neck"):
        obj = objects[name]
        old = obj.data
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.pos, [], self.faces)
        mesh.materials.append(old.materials[0])
        mesh.update()
        mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),bool))
        mesh.uv_layers.new(name='Canvas',do_init=False)
        layer = mesh.color_attributes.new(name='Dye',type='BYTE_COLOR',domain='POINT')
        layer.data.foreach_set('color',np.asarray(self.dye,np.float32))
        obj.data = mesh
        obj.vertex_groups.new(name=joint).add(list(range(len(self.pos))),1.,'REPLACE')
        if not old.users:
            bpy.data.meshes.remove(old)
        mesh.name = name


# Face sections: height, half breadth, rear and front at the midline.
# Interpolate with cubic slopes to keep the silhouette smooth at the jaw.
profiles = [
    (146.6,1.7,7.8,11.1),(147.1,3.8,3.1,12.41),(148.3,5.51,.3,12.86),
    (149.6,6.78,-1.7,12.31),(151.3,7.34,-3.9,12.77),(153.5,7.81,-6.2,12.42),
    (155.6,8.52,-8,12.26),(157.2,8.86,-9.24,12.13),(158.7,8.76,-9.76,11.88),
    (160.8,8.96,-10,12.43),(163.5,9.21,-10.13,12.21),(166.2,9.31,-9.7,11.5),
    (169.4,8,-8,9.88),(172.3,5.3,-4.76,6.5),(173.7,1.4,-1,2.64)]
levels = [p[0] for p in profiles]


def section(z):
    i = max(0,min(len(levels)-2, int(np.searchsorted(levels,z))-1))
    a,b,c,d = [profiles[j] for j in (max(0,i-1),i,i+1,min(len(levels)-1,i+2))]
    h = c[0]-b[0]
    t = (z-b[0])/h
    return tuple(b[k]+(c[k]-b[k])*t*t*(3-2*t)
                 + h*t*(1-t)*((1-t)*(c[k]-a[k])/(c[0]-a[0])-t*(d[k]-b[k])/(d[0]-b[0]))
                 for k in range(1,4))


def sculpt(x,z):
    # Recess the sockets and temples. Raise the zygoma, bridge and soft tip.
    u = abs(x)
    depth = -.84*g(u-3.68,2.35)*g(z-158.57,1.24)
    depth += .66*g(u-4.74,2.42)*g(z-156.26,1.47)
    depth += .56*g(u-3.48,2.49)*g(z-160.75,.94)
    depth -= .32*g(u-5.31,1.86)*g(z-153.04,1.65)
    depth += (1.14*g(z-157.46,2.37)+1.96*g(z-155.61,1.24))*g(x,1.19)
    depth += 1.28*g(u-1.34,.66)*g(z-155.03,.64)
    depth -= .23*g(x,.42)*g(z-153.53,.61)
    depth += .26*g(u-1.38,1.02)*g(z-152.63,.88)
    depth -= .25*g(u-2.53,.42)*g(z-152.03,.44)
    return depth


def front(x,z):
    rx,back,tip = section(z)
    f = sqrt(max(0,1-(x/rx)**2))
    return (back+tip)*.5 + (tip-back)*.5*f + f*sculpt(x,z)


skin = rgb('d69470')
rose = rgb('bd715b')
brown = rgb('422d26')
lash = rgb('271b1c')


def portrait():
    face = Surface()
    face.ellipsoid((0,1,147),(5.63,6.18,10.36),skin*.76,22,12)
    prev = None
    heights = [146.6,147,147.45,148,148.66,149.41,150.1]+list(np.arange(150.55,161.7,.32))+[162,163,164,166,168,170,171,172,173,173.7]
    for z in heights:
        r,back,tip = section(z)
        row = []
        # Concentrate loops around the nose and eyes.
        angles = [pi+pi*i/16 for i in range(16)] + [pi*(.5+(t+.64*t**3)/3.28) for t in ((i-32)/32 for i in range(64))]
        for a in angles:
            x = r*cos(a)
            f = sin(a)
            y = (tip+back)*.5+(tip-back)*.5*f+max(0,f)*sculpt(x,z)
            u = abs(x)
            blush = .56*g(u-4.82,2.72)*g(z-155.6,1.67)+.65*g(x,2.1)*g(z-155.25,1.18)
            shade = .24*g(u-3.66,2.45)*g(z-158.55,1.68)+.17*fade(160,164,z)
            beard = fade(154.14,150.9,z-2.73*fade(4,7.35,u))
            beard *= 1-.86*g(x,3.42)*g(z-151.02,1.74)
            c = skin.lerp(rose,blush).lerp(brown,beard*.71)*(1-shade)*rand.uniform(.966,1.035)
            row.append(face.point((x,y,z),c))
        face.strip(prev,row,True)
        if prev is None:
            face.faces.append(row[::-1])
        prev = row
    face.faces.append(prev)
    for s in (-1,1):
        ear = (9.04*s,2.26,156.1)
        face.ellipsoid(ear,(1.53,1.74,2.95),skin*.96)
        face.ellipsoid((10.1*s,2.37,156.3),(.55,1.08,1.92),rose*.73)
        face.ellipsoid((10.41*s,2.97,155.82),(.43,.58,.82),skin*.94,9,6)
        face.strand([(s*10.08,2.2+1.13*sin(t),156.18+2.06*cos(t))
                     for t in np.linspace(-2.81,1.64,14)], [.27]*14,skin,6)
        x = s*1.19
        face.ellipsoid((x,front(x,154.84)+.01,154.84),(.29,.048,.095),brown*1.41,10,5)
        for i in range(14):
            x = rand.uniform(2.16,6.28)*s
            z = rand.uniform(155.52,156.93)+abs(x)*.06
            size = rand.uniform(.039,.101)
            face.ellipsoid((x,front(x,z),z),(size,.05,size*.86),rgb('a2644d'),6,3)
        eye(face,s)
    lips(face)
    for _ in range(345):
        z = rand.uniform(148.1,153.51)
        r = section(z)[0]
        x = rand.uniform(-.91,.91)*r
        if abs(x)<3.45 and z>150.29:
            continue
        if z>150.84+abs(x)*.37:
            continue
        a = Vector((x,front(x,z),z))
        b = Vector((x+.036,front(x+.036,z+.117),z+.117))
        face.strand([a,b],[.027,.014],rgb('684438'),4)
    face.apply('06 • Freckles')


def eye(face,s):
    # Convex almond patch with upper and lower lids following the socket.
    def surface(u, v):
        x = s*(3.74+1.93*u)
        z = 158.52+.13*u+.085*s+v*(.94 if v>0 else .58)*(1-u*u)**.78
        y = front(x,z)+.094+.86*(1-u*u)*(1-.89*v*v)
        return Vector((x,y,z))

    prev = None
    for v in np.linspace(-1,1,13):
        row = []
        for u in np.linspace(-1,1,25):
            x,y,z = surface(u,v)
            c = rgb('ddc4a8')
            row.append(face.point((x,y,z),c*(1-.46*fade(.38,1,v))))
        face.strip(prev,row if s<0 else row[::-1])
        prev = row if s<0 else row[::-1]
    # A thin radial iris follows the curvature of the eyeball.
    prev = None
    for radius, color in [(0.01,'17161a'),(.355,'191718'),(.404,'80532a'),
                          (.59,'815a38'),(.664,'4f3422'),(.71,'231d1a')]:
        row = []
        for i in range(28):
            theta = tau*i/28
            u = -.077+s*.047+radius*cos(theta)/1.93
            h = .073+radius*sin(theta)
            v = h/((.94 if h>0 else .58)*(1-u*u)**.78)
            q = surface(u,max(-.99,min(v,.99)))
            q.y += .035
            row.append(face.point(q,rgb(color)*(.85-.31*sin(theta))))
        if s>0:
            row.reverse()
        if prev is None:
            face.faces.append(row)
        face.strip(prev,row,True)
        prev = row
    pt = surface(-.093-.083*s,.35)
    pt.y += .069
    face.ellipsoid(pt,(.113,.065,.114),rgb('fff1d8'),8,4)
    for k in (-1,1):
        path = [surface(u,k) for u in np.linspace(-1,1,17)]
        w = [.052+.16*sin(pi*i/16) for i in range(17)]
        face.strand(path,w,rose if k<0 else skin*.77)
        if k>0:
            face.strand([p+Vector((0,.135,-.079)) for p in path],[r*.52 for r in w],brown)
    brow = []
    for u in np.linspace(-1,1,14):
        x = s*(3.89+2.36*u)
        z = 160.61+.56*(1-u*u)+.2*s-.16*u
        brow.append((x,front(x,z)+.09,z))
    face.strand(brow,[.059+.31*sin(.42+2.72*i/13) for i in range(14)],brown,8,.63)


def lips(face):
    for k in (1,-1):
        prev = None
        for v in (0,.4,.72,1):
            row = []
            for t in np.linspace(-1,1,27):
                x = t*2.75
                span = 1-t*t
                bow = .41+.12*g(abs(x)-.73,.43) if k>0 else .58
                z = 151.89+.31*t*t+.123*t+k*bow*v*span
                y = front(x,z)+.058+(.21+.21*sin(v*pi)-.19*v)*span
                c = rose.lerp(skin,.52*v) * (.79 if k>0 else 1)
                row.append(face.point((x,y,z),c))
            if k>0:
                row.reverse()
            face.strip(prev,row)
            prev = row
    line = []
    for t in np.linspace(-1,1,19):
        x,z = 2.81*t,151.89+.31*t*t+.123*t
        line.append((x,front(x,z)+.1+.23*(1-t*t),z))
    face.strand(line,[.028+.065*sin(i*pi/18) for i in range(19)],brown,6)


def curls():
    hair = Surface()
    dark = rgb('30231e')
    hair.ellipsoid((0,-2.49,159.36),(11.24,11.27,10.16),dark*.64,28,14)
    hair.ellipsoid((0,1.76,165.48),(10.39,10.54,7.23),dark,28,12)

    def lock(path, width, tint, highlights):
        # Catmull-Rom interpolation through the roots, bend and rolled tip.
        pts = [Vector(q) for q in path]
        pts = [pts[0]]+pts+[pts[-1]]
        strip = []
        for j in range(len(pts)-3):
            a,b,c,d = pts[j:j+4]
            for t in (0,.333,.667):
                strip.append(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a))))
        strip.append(pts[-1])
        radii = [width*(.022+.99*sin(.71+2.43*f)**.96)*(1-.75*f**3)
                 for f in np.linspace(0,1,len(strip))]
        hair.strand(strip,radii,tint,9,.8,.42)
        if highlights:
            # A broken glint along the outside edge, following the curl.
            edge = []
            for i,p in enumerate(strip):
                n = Vector((p.x,p.y,0)).normalized()
                edge.append(p+n*radii[i]*.909+Vector((0,0,.15)))
            hair.strand(edge,[r*.104 for r in radii],tint*1.71,4)

    # Offset, overlapping rows. Some locks fold under the brim, others
    # kick out beyond the outline at the nape.
    for count,span,h,r in [(12,1.19,153.66,11.35),(14,1.32,155.21,12.13),(15,1.45,158.24,10.5)]:
        for i in range(count):
            a = span*(2*i/(count-1)-1)+rand.uniform(-.041,.041)
            n,t = Vector((sin(a),-cos(a),0)),Vector((cos(a),sin(a),0))
            b = Vector((0,0,1))
            side = rand.choice((-1,1))
            p = n*(r+rand.uniform(-.47,.51))+b*(h+rand.uniform(-.89,.81)+1.4*abs(a))
            path = []
            roll = rand.uniform(4.66,7.23)
            slope = rand.uniform(-1.29,1.29)
            for u in np.linspace(0,1,8):
                angle = u*roll
                extent = 2.67-1.89*u*u
                offset = side*(extent*sin(angle)+2.32*(u-.5))
                height = (2.76-1.86*u*u)*cos(angle)+.48-1.58*u
                q = p+n*(-1.05+2.94*sin(u*1.93))+t*(offset*cos(slope)+height*sin(slope))+b*(height*cos(slope)-offset*sin(slope))
                q -= n*fade(155,160,q.z)*2
                path.append(q)
            lock(path,rand.uniform(1.47,2.01),dark*rand.uniform(.92,1.87),i%2==0)
    for s in (-1,1):
        for i in range(4):
            z = 153.71+i*1.7
            y = -5.66+i*.81
            lock([(8*s,y,z+4),(10*s,y,z+1),(11.8*s,y,z-1),
                  ((13.42+.4*i)*s,y-.8,z-.62),(14*s,y-.11,z+1.15),
                  (13.47*s,y+.18,z+1.47)], 1.21,dark*1.49,True)
        lock([(8.6*s,5.2,165),(8.91*s,5.31,161),(8.54*s,5.17,158),
              (8.12*s,4.78,156),(8.14*s,4.74,155.21)],1.27,dark,True)
        for i in range(4):
            z = 159.5+i*.85
            lock([(8.6*s,1.1,z+2),(9.91*s,2.7,z+.84),(10.51*s,4.27,z-.5),
                  (9.74*s,5.46,z-1.33),(9.59*s,6.14,z-.49)],1.15,dark*1.26,True)
        for i in range(3):
            y = -2.02-i*1.13
            z = 152.87+i*.57
            lock([(7.2*s,y,z+1.69),(8.93*s,y,z),(11.8*s,y-.8,z-.72),
                  ((13.3+.81*i)*s,y-.74,z-.28),(14.6*s,y+.43,z+1.61)],
                 .91,dark*1.32,False)
    # Part the forelock so the eyes stay clear.
    for i in range(12):
        x = -9.1+i*1.59
        y = 12.35-.056*x*x
        z = 162.14+sin(i*1.86)*.51+.65*cos(i*2.5)
        side = -1 if i<4 else 1
        z += .31*sin(i*1.25)
        y += rand.uniform(-.81,.57)
        twist = rand.uniform(.49,1.75)
        lock([(x-1.6*side,y-3,165.7),(x-1.3*side,y-.84,164.1),(x+.34*side,y+.5,z+1.32),
              (x+1.34*side,y+.92,z),(x+2.29*side,y+1.2,z+rand.uniform(-.25,.84)),
              (x+(1.46+twist)*side,y+.28,z+twist),(x+1.64*side,y+.34,z+twist+.49)],
             rand.uniform(1.32,1.98),dark*rand.uniform(1.1,1.69),i%3==0)
    hair.apply('07 • Chestnut curls')


def shade():
    # Short ambient rays darken the crown roots, orbital planes, and nape.
    targets = [objects[name] for name in ('06 • Freckles','07 • Chestnut curls','01 • Patched pullover')]
    vertices, faces = [], []
    for obj in targets+[objects['08 • Fisherman rib']]:
        start = len(vertices)
        vertices.extend(v.co for v in obj.data.vertices)
        faces.extend(tuple(start+i for i in f.vertices) for f in obj.data.polygons)
    tree = BVHTree.FromPolygons(vertices,faces)
    rays = []
    for i in range(52):
        z = (i+.5)/26-1
        r = sqrt(1-z*z)
        rays.append(Vector((r*sin(i*2.4),r*cos(i*2.4),z)))
    for obj in targets:
        mesh = obj.data
        mesh.update()
        dye = mesh.color_attributes['Dye']
        for v in mesh.vertices:
            if obj == targets[2] and v.co.z < 1.33:
                continue
            p = v.co+.00043*v.normal
            total = 0
            for ray in rays:
                value = v.normal.dot(ray)
                if value < .02:
                    continue
                distance = tree.ray_cast(p,ray,.082)[3]
                if distance is not None:
                    total += value*(1-distance/.082)
            color = dye.data[v.index]
            shade = max(.22,1-total/15.5)
            if obj == targets[0]:
                x,y,z = v.co*100
                shade *= 1-.17*g(abs(x)-3.4,2.4)*g(z-159,1.9)
            color.color = (*[k*shade for k in color.color[:3]],1)
    # The hair, with its own roughness, can be edited independently.
    curls = targets[1].data.materials
    mat = curls[0].copy()
    mat.name = 'Chestnut • soft highlights'
    mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .84
    curls[0] = mat


if __name__ == '__main__':
    assert Path(bpy.data.filepath).resolve() == HERE / 'survivor.blend'
    shape_hat()
    portrait()
    curls()
    shade()
    objects['Satchel'].hide_set(False)
    objects['Satchel'].hide_render = False
    bpy.ops.export_scene.gltf(filepath=str(HERE.parents[1]/'public/models/survivor.glb'),
                              export_animations=False, export_vertex_color='ACTIVE',
                              export_image_format='JPEG',export_jpeg_quality=90)
    objects['Satchel'].hide_set(True)
    objects['Satchel'].hide_render = True
    # Open on the study, with the head selected for further sculpting.
    head = objects['06 • Freckles']
    bpy.context.view_layer.objects.active = head
    head.select_set(True)
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active.region_3d
            view.view_location = (0,0,1.574)
            view.view_distance = .89
            view.view_rotation = Vector((-.51,-1,-.12)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'survivor-v2.blend'),compress=True)
