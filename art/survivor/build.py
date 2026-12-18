"""Rebuild the willow scavenger. Run in Blender in background with factory settings.
Coordinates below are in cm, +Y faces down the path, +Z is up.
"""
from pathlib import Path
import random
from math import sin, cos, pi, tau, exp, sqrt
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
random.seed(509)
rng = np.random.default_rng(815)

# One repeatable, worn twill swatch. Dye, sun fading and cavity shade live
# on the mesh, keeping UVs available for additional detail painting.
def fabric():
    n = 512
    y, x = np.indices((n, n))
    def noise(k):
        a = rng.standard_normal((k, k))
        u, v = x*k/n, y*k/n
        i, j = u.astype(int), v.astype(int)
        s, t = u-i, v-j
        return sum(a[(j+b)%k, (i+c)%k]*(t if b else 1-t)*(s if c else 1-s)
                   for b in (0, 1) for c in (0, 1))
    clouds = noise(9)*.6 + noise(25)*.36 + noise(83)*.31
    grain = noise(180)*.45 + noise(390)*.36
    weave = .038*np.sin(tau*(x*125+y*65)/n) + .022*np.sin(tau*(x*84-y*160)/n)
    stain = np.clip((clouds + grain - .84)*2.1, 0, 1)
    fleck = np.clip((-clouds + grain - .88)*4, 0, 1)
    paint = np.ones((n,n,4), np.float32)
    for i, tone in enumerate([.19, .13, .065]):
        paint[:,:,i] = .86 + clouds*.036 + grain*.086 + weave - stain*.15 + fleck*tone
    im = bpy.data.images.new('Canvas • rain and road dust', n, n)
    im.pixels.foreach_set(np.clip(paint, 0, 1).ravel())
    im.pack()
    return im

def material(name, textile):
    m = bpy.data.materials.new(name)
    nodes = m.node_tree.nodes
    link = m.node_tree.links.new
    shader = nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = .86 if textile else .61
    vc = nodes.new('ShaderNodeVertexColor')
    vc.layer_name = 'Dye'
    vc.location = (-630, -160)
    src = vc.outputs['Color']
    if textile:
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = fabric()
        tex.location = (-670, 250)
        mix = nodes.new('ShaderNodeMixRGB')
        mix.blend_type = 'MULTIPLY'
        mix.inputs[0].default_value = 1
        mix.location = (-360, 170)
        link(tex.outputs[0], mix.inputs[1])
        link(src, mix.inputs[2])
        src = mix.outputs[0]
    link(src, shader.inputs['Base Color'])
    return m

cloth, plain = material('Darned cotton', True), material('Skin, hair and trim', False)
def dye(hexcode):
    return Vector(
        ((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(hexcode))

def clamp(x):
    return min(1., max(0., x))

def fade(a, b, x):
    t = clamp((x-a)/(b-a))
    return t*t*(3-2*t)

def blend(first, second, w):
    return {first:1-w, second:w}

rig = bpy.data.objects.new('Willow', bpy.data.armatures.new('Scavenger'))
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
def joint(name, parent, x,y,z):
    b = rig.data.edit_bones.new(name)
    b.head = Vector((x,y,z))*.01
    b.tail = b.head + Vector((0,0,.065))
    if parent:
        b.parent = rig.data.edit_bones[parent]
joint('Hips',None,0,0,89.2)
joint('Chest','Hips',0,0,94)
joint('Neck','Chest',0,0,149)
for s, side in [(-1,'.L'), (1,'.R')]:
    joint('Arm'+side,'Chest',20.6*s,0,138.2)
    joint('Elbow'+side,'Arm'+side,20.6*s,0,110)
    joint('Thigh'+side,'Hips',10.2*s,0,89.2)
    joint('Shin'+side,'Thigh'+side,10.2*s,0,48.2)
    joint('Foot'+side,'Shin'+side,10.2*s,0,8.2)
joint('Handle','Elbow.R',20.6,0,74.5)
bpy.ops.object.mode_set(mode='OBJECT')
rig.show_in_front = False
rig.data.display_type = 'STICK'
rig.hide_set(True)
parts = []

class Piece:
    def __init__(self, name, bone, mat=cloth):
        self.name, self.bone, self.mat = name, bone, mat
        self.v, self.f, self.c, self.uv, self.weights = [], [], [], [], []
        parts.append(self)

    def point(self, pos, color, weight=None):
        p = Vector(pos)
        self.v.append(p)
        self.c.append(color)
        w = weight or self.bone
        self.weights.append(w(p) if callable(w) else {w: 1})
        return len(self.v)-1

    def face(self, ids, uv=None):
        self.f.append(ids)
        self.uv.extend(uv or [(0,0)]*len(ids))

    # Wrapped quads with the seam hidden on the inner/front side.
    def lathe(self, rings, n, color, shape=None, weight=None, repeats=1, cap=True):
        prev = None
        for row, ring in enumerate(rings):
            z, rx, ry, x, y = (*ring, 0, 0)[:5]
            ids = []
            for j in range(n):
                a = tau*(j/n-.5)
                p = (x + rx*sin(a), y - ry*cos(a), z)
                q, c = shape(p,a,row,color) if shape else (p,color)
                ids.append(self.point(q,c,weight))
            if prev:
                for j in range(n):
                    k = (j+1)%n
                    face = (prev[j],prev[k],ids[k],ids[j])
                    self.face(face, [((j+u)*repeats/n, self.v[i].z/43) for i,u in zip(face,(0,1,1,0))])
            elif cap:
                self.face(ids[::-1])
            prev = ids
        if cap:
            self.face(ids)

    def oval(self, center, radii, color, n=12, steps=7, weight=None, angle=0):
        x,y,z = center
        rx,ry,rz = radii
        def twist(p,a,i,c):
            dx,dz = p[0]-x,p[2]-z
            return (x+dx*cos(angle)-dz*sin(angle),p[1],z+dz*cos(angle)+dx*sin(angle)), c
        self.lathe([(z+rz*sin(t),rx*cos(t),ry*cos(t),x,y)
                    for t in ((i/steps-.5)*3.08 for i in range(steps+1))],n,color,twist,weight)

    def cord(self, path, r, color, n=6, weight=None):
        pts = [Vector(q) for q in path]
        last = None
        for j,p in enumerate(pts):
            d = (pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized()
            u = d.orthogonal().normalized() if last is None else (u-d*d.dot(u)).normalized()
            v = d.cross(u)
            ids = []
            for k in range(n):
                a = k*tau/n
                radius = r[j] if isinstance(r,list) else r
                ids.append(self.point(p+radius*(u*cos(a)+v*sin(a)),color*(.89+.11*cos(a)),weight))
            if last:
                for k in range(n):
                    self.face((last[k-1],last[k],ids[k],ids[k-1]))
            else:
                self.face(ids[::-1])
            last = ids
        self.face(ids)

    def finish(self):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata([p*.01 for p in self.v],[],self.f)
        mesh.update()
        mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),bool))
        obj = bpy.data.objects.new(self.name,mesh)
        scene.collection.objects.link(obj)
        obj.parent = rig
        obj.data.materials.append(self.mat)
        uv = mesh.uv_layers.new(name='Canvas')
        uv.data.foreach_set('uv',np.asarray(self.uv,np.float32).ravel())
        mod = obj.modifiers.new('Pose', 'ARMATURE')
        mod.object = rig
        groups = {}
        for i,weights in enumerate(self.weights):
            for name,w in weights.items():
                if w <= 0: continue
                if name not in groups:
                    groups[name] = obj.vertex_groups.new(name=name)
                groups[name].add([i], w, 'REPLACE')
        self.obj = obj
        self.colors = mesh.color_attributes.new(name='Dye',type='BYTE_COLOR',domain='POINT')

def spatter(part):
    # Anchor tiny dried flecks to the same quad and skin weights as the garment.
    rng = random.Random(183 + len(part.v))
    faces = list(part.f)
    for ids in faces:
        if len(ids)!=4 or rng.random()>.34: continue
        a,b,c,d = [part.v[i] for i in ids]
        if a.z>110 and part.name!='Satchel' and rng.random()>.12: continue
        u,v = b-a,d-a
        normal = u.cross(v)
        if normal.length < 1.32: continue
        for _ in range(rng.randint(1,4)):
            h,k = rng.uniform(.14,.86),rng.uniform(.14,.86)
            p = a+u*h+v*k+(c-b-d+a)*h*k+normal.normalized()*.07
            size = rng.uniform(.064,.31)
            r = u.normalized()*size
            t = v.normalized()*size*rng.uniform(.4,2.1)
            color = mud*rng.uniform(.45,1.56)
            part.face([part.point(q,color) for q in (p-r,p-.57*t,p+.83*r,p+t)])

def bake():
    # Keep removable equipment out of the body's occlusion bake.
    vertices, faces = [], []
    for part in parts:
        part.finish()
        if part.name in ('Satchel','Tomatoes'): continue
        base = len(vertices)
        faces.extend(tuple(i+base for i in f) for f in part.f)
        vertices.extend(part.v)
    tree = BVHTree.FromPolygons(vertices,faces)
    rays = []
    for i in range(40):
        z = (i+.5)/20 - 1
        r = sqrt(1-z*z)
        rays.append(Vector((r*sin(i*2.4),r*cos(i*2.4),z)))
    for part in parts:
        values = []
        for p,c,v in zip(part.v,part.c,part.obj.data.vertices):
            origin = p + .08*v.normal
            shadow = 0
            for ray in rays:
                w = v.normal.dot(ray)
                if w < .05: continue
                dist = tree.ray_cast(origin,ray,15)[3]
                if dist is not None: shadow += w*(1-dist/15)
            value = c*(1-.79*clamp(shadow/10))
            values.append((*value,1.))
        part.colors.data.foreach_set('color', np.array(values,np.float32).ravel())

ocean, rib, thread = map(dye, ['587780','465d63','c79a65'])
mud, pants, hem = map(dye, ['af825a','856854','685246'])
skin, flush, hair = map(dye,['ce8763','b56951','392921'])
ink, chalk = dye('272329'), dye('f6e5c4')
def weather(c,p,intensity):
    x,y,z = p
    dust = sin(1.7*x+sin(z)) * cos(z*1.65+y) + random.uniform(-1,1)
    return c.lerp(mud,.87*clamp((dust-.57)*intensity))*(1+random.uniform(-.07,.06))

def puff(p,a,rise,wave):
    x,y,z = p
    return (x+sin(a)*rise,y-cos(a)*rise,z+wave)

def jumper():
    top = Piece('01 • Patched pullover','Chest')
    def fold(p,a,i,c):
        x,y,z=p
        d = .38*sin(7*a+.13*z)+.27*sin(11*a-.05*z)
        d += 1.5*exp(-((z-108)/10)**2)*sin(2*a+.35*z+2*sin(3*a))
        wave = sin(3*a+z*.13) + .57*cos(5*a) + .69*x/20
        c = weather(c*(1+.145*d-.25*exp(-((z-104)/2.3)**2)),p,clamp((120-z)/12))
        return puff(p,a,d,wave), c
    top.lathe([(91,17,11),(94,19.5,12),(96,20,13),(97,21.5,14.4),
        (99,22,14),(101,21,13),(103,20,12),(106,20.4,12.6),(110,19.7,12.2),
        (116,19.6,12.2),(122,20.6,13),(128,21,13.1),(134,22,12.6),(138,22,11.4),
        (142,20,10.9),(144,16,10.3),(146,9,8)],44,ocean,fold,repeats=3)
    def knit(p,a,i,c):
        q = sin(63*a)
        return puff(p,a,.1*q,.65*sin(3*a)+.4*sin(5*a)), weather(c*(1+.27*q),p,.48)
    top.lathe([(89.5,20,13.3),(90,20.44,13.72),(94,20.58,13.85),(96,19.8,13.2)],168,rib,knit,repeats=3)
    # A sagging double hood with a tucked centre and rolled lip.
    def drape(p,a,i,c):
        back = (cos(a)+1)/2
        drop = back**4 * (1-.69*i/9)
        wave = sin(4*a+i*.52)+.34*sin(9*a)
        return puff(p,a,.51*wave,-12*drop+1.35*sin(2*a)+.53*wave), c*(1+.14*wave)*[.65,.85,1,.81,.56,.84,1,1.12,.84,.64][i]
    top.lathe([(136,8,7,0,-6),(137,11,10,0,-6),(139,13,12,0,-6),
        (141,14,12,0,-5),(142,12.5,10.65,0,-5),(144,14.4,13.2,0,-4),
        (149,14.5,13.1,0,-4),(150,13.9,12.6,0,-4),(149,12.3,11.6,0,-4),
        (143,8,9,0,-3)],44,ocean*1.05,drape,repeats=2)
    edge = []
    for a in np.linspace(-1.22,1.22,36):
        pos,_ = drape((14.51*sin(a),-4-13.19*cos(a),149.04),a,6,ocean)
        edge.append(pos)
    top.cord(edge,.39,ocean*1.32)
    for s in (-1,1):
        top.cord([(s*6,10,144),(s*5,12.5,139),(s*5.5,13.7,133),(s*5.2,13.4,129+s)],.33,thread)
        top.oval((s*5.2,13.4,129+s),(.4,.4,.93),ink,7,4)
        top.cord([(s*8,11.86,113),(s*12,11.1,108),(s*15.3,9.34,103)],.36,rib)

def sleeve(s,side):
    def bind(p):
        if p.z > 130:
            return blend('Arm'+side, 'Chest', .86*fade(130,143,p.z))
        return blend('Elbow'+side,'Arm'+side,fade(104,116,p.z))
    arm = Piece('02 • Sleeve'+side,bind)
    x = s*20.6
    end = 101 if s<0 else 94
    def bunch(p,a,i,c):
        z = p[2]
        ripple = (.46*sin(5*a+.28*z)+.31*cos(9*a-z*.13))
        wave = 1.24*sin(2*a+.36*z)+.55*cos(4*a+.25*z)+.81*cos(a)
        shoulder = fade(129,142,z)
        wave = wave*(1-.83*shoulder)-shoulder*s*1.41*sin(a)
        shade = 1+.17*ripple-.37*exp(-((z-end-5)/1.28)**2)-.32*exp(-((z-end-10)/1.03)**2)
        return puff((p[0]-s*3*shoulder,p[1],z),a,ripple,wave),weather(c*shade,p,.45)
    arm.lathe([(z, r,r*1.13,x+.3*s,0) for z,r in [
        (end,5.6),(end+1,7.55),(end+2.6,8),(end+4,6.6),(end+5,6.24),
        (end+6,7.9),(end+7.6,8.25),(end+9.4,7),(end+10.2,6.6),
        (end+12,7.6),(end+14,7.62),(118,7.45),(122,7.74),(128,7.3),
        (134,8.34),(137,8.2),(140,7.1),(142,5.6),(143.22,3.74)]],28,ocean,bunch)
    def cuff(p,a,i,c):
        return puff(p,a,.09*sin(28*a),.38*cos(3*a)),c*(1+.23*sin(28*a))
    arm.lathe([(end+z,r,r*1.05,x,0) for z,r in [(-4,4.52),(-3.7,4.95),(0,5.55),(2,5.7)]],76,rib,cuff)

    if s<0: return
    # Tartan squares, raised darn stitches and a dark piping border.
    def patch(u,v):
        a = .47+u*(.74-.14*v**4)+.13*v
        return (x+.3+8.66*sin(a),-9.78*cos(a),110+(7.35-.93*u**4)*v+u*.93)
    for i in range(7):
        for j in range(9):
            u,v = 2*i/7-1,2*j/9-1
            color = ['ae5851','d0975d','764046','ab7757','684044','d5996b'][(i%3)+3*(j%2)]
            ids = [arm.point(patch(u+du*2/7,v+dv*2/9),dye(color))
                   for du,dv in [(0,0),(1,0),(1,1),(0,1)]]
            arm.face(ids)
    for dim,n in [(0,7),(1,9)]:
        for i in range(n+1):
            t = i*2/n-1
            line = [patch(*(t,b)[::1 if dim==0 else -1]) for b in np.linspace(-1,1,9)]
            arm.cord(line,.17 if i in (0,n) else .083,hem,5)
        for k in (-1,1):
            for t in np.linspace(-.9,.9,6):
                arm.cord([patch(*(k+d,t+d*.23)[::1 if dim==0 else -1]) for d in (-.15,.15)],.174,chalk,5)

def fingers(s,side):
    hand = Piece('03 • Hands'+side,'Elbow'+side,plain)
    x = s*20.6
    hand.lathe([(z,r,b,x,y) for z,r,b,y in [(72,1.85,3.1,.2),(74,2.4,4.1,.1),
        (78,2.35,3.84,.1),(81,2.3,2.96,0),(83,2.55,3.09,0),(90,3.4,3.91,.1),
        (97,4.1,4.3,.2),(104,3.9,4.4,.2),(108,2.7,3,0)]],16,skin)
    for i in range(4):
        y = -2.72+i*1.79
        l = [4.5,5.8,6.4,5.7][i]
        curl = 1 if s<0 else 2.15
        hand.cord([(x+s*.4,y,75),(x+s*1.1,y,72.5),(x+s*.6,y,73-.52*l),
                   (x-s*curl,y+.16,73.4-l*.76),(x-s*1.83*curl,y+.3,73.6-l/curl)],
                  [1.03,1.02,.92,.78,.56],skin,8)
    hand.cord([(x-s*.6,2.1,78.4),(x-s*1.36,3.84,76.1),(x-s*2.35,4.06,73.4),
               (x-s*2.95,3.54,72.2)],[1.69,1.51,1.28,.86],skin,9)

def trousers(s,side):
    def bind(p):
        if p.z>79:
            return blend('Thigh'+side,'Hips',fade(79,94,p.z))
        return blend('Shin'+side,'Thigh'+side,fade(41,55,p.z))
    leg = Piece('04 • Dungarees'+side,bind)
    x = s*10.2
    def crinkle(p,a,i,c):
        z = p[2]
        amplitude = (.72+.49*exp(-((z-48)/9)**2))*fade(82,71,z)
        d = amplitude*(.66*sin(6*a+.24*z)+.92*sin(3*a-.36*z)+.24*sin(9*a-.06*z))
        wave = 1.48*sin(a+.11*z)+.83*cos(3*a+.18*z)
        return puff(p,a,d,wave),weather(c*(1+.26*d),p,.99)
    leg.lathe([(z,r,b,x*(.87 if z>77 else 1),y) for z,r,b,y in [
        (29,7.44,8.35,0),(31,8.5,8,0),(34,8.58,9,0),(38,8.35,9.12,-.33),
        (42,8.45,8.75,0),(45,8.09,8.85,.56),(47,8.53,9.43,.57),(49,7.95,9.2,1.3),
        (52,8.85,9.57,1.1),(56,8.49,9.66,.48),(61,8.85,10,0),(66,9.4,10.45,0),
        (72,9.62,10.54,0),(78,10.1,10.72,0),(82,10.15,10.24,-.31),
        (85,10.15,10.27,-.32),(89,9.55,9.68,-.18),(93,8.12,8.4,0)]],30,pants,crinkle)
    def turn(p,a,i,c):
        return puff(p,a,.29*sin(5*a),.57*sin(3*a)+.84*cos(a)),weather(c,p,.7)
    leg.lathe([(z,r,r*1.04,x,0) for z,r in [(30,6.42),(27.5,7.92),(27.4,8.8),
        (27.8,9.15),(31,9.26),(31.64,9.11),(31.69,8.24)]],29,hem,turn)
    def pocket(u,v):
        return (x*.9+5.43*u,-11.14+1.55*u*u+.45*v*v+.14*v,83.8+4.68*v+1.41*abs(u)-.52*s*u)
    rows = []
    for v in np.linspace(-1,1,6):
        ids = [leg.point(pocket(u,v),pants*(1.17-.16*v*v)) for u in np.linspace(-1,1,7)]
        if rows:
            for j in range(6):
                leg.face((rows[-1][j],rows[-1][j+1],ids[j+1],ids[j]))
        rows.append(ids)
    for k in (-1,1):
        leg.cord([pocket(u,k) for u in np.linspace(-1,1,9)],.22,hem*.77,5)
        leg.cord([pocket(k,v) for v in np.linspace(-1,1,6)],.21,hem*.77,5)
        for t in range(6):
            leg.cord([pocket(k*(t+h)/6,-.94) for h in (0,.67)],.114,thread,4)

    leg.lathe([(14,3.54,3.97,x),(25,4.14,4.42,x),(33,4.5,5,x)],14,skin)
    def wool(p,a,i,c):
        return puff(p,a,.14*cos(22*a),.34*sin(3*a+i*.6)), c*(1+.3*cos(22*a))
    sock = chalk if s<0 else dye('985479')
    leg.lathe([(z,r,r*1.1,x) for z,r in [(6,4.1),(12,4.55),(14,5.1),(15,4.54),
        (16,4.81),(17,4.51),(18,5.29),(21.83,5),(22,4.35)]],56,sock,wool)
    if s<0:
        for h in [17.41,19.82]:
            leg.lathe([(h,5.41,5.89,x),(h+1.14,5.37,5.92,x)],32,dye('ad4d3e'))
    else:
        leg.lathe([(15.7,5.35,5.85,x),(16.64,5.41,5.94,x)],32,dye('63394d'))

def trainers(s,side):
    shoe = Piece('05 • Canal shoes'+side,'Foot'+side)
    x = s*10.2
    navy = dye('425365')
    rubber = dye('ccb895')
    def form(p,a,i,c):
        xx,y,z=p
        return (x+(xx-x)*(1-.13*cos(a))-.031*s*(y+6),y,z+.77*max(0,-cos(a))**4),weather(c,p,.76)
    for color,profile in [
        (rubber,[(0,5.65,13.43,5.8),(.46,6.28,13.86,5.8),(2.9,6.43,13.94,5.8),(3.25,6.26,13.83,5.8)]),
        (hem,[(2.44,6.46,14,5.8),(2.82,6.46,14,5.8)]),
        (chalk,[(3,6.3,13.77,5.8),(4.5,6.16,13.66,5.8),(5.9,6.04,13.2,5.7),
                (6.94,5.93,11.74,4.53),(8.2,5.72,9.1,2.1),(10.9,5.53,7,-.31),(11.81,5.34,6.43,-.35)]),
        (navy,[(4,5.99,5.25,-2.61),(8,5.7,4.7,-3.18),(10.1,5.4,4.51,-3.16)]),
        (chalk,[(9.53,5.7,6.79,-.76),(11.4,5.67,6.9,-.79),(12.3,5.15,6.43,-.75),(11.73,4,5,-.51)])]:
        shoe.lathe([(h,w,d,x,y) for h,w,d,y in profile],22,color,form)
    for k in (-1,1):
        for j in range(2):
            shoe.cord([(x+5.99*k,3.8+j*3,3.44),(x+5.76*k,2.16+j*3,6.82),
                       (x+5.08*k,.43+j*3,8.93)],.91,navy,6)
    for i in range(5):
        h = 7.54+i*.85
        y = 12.51-i*1.51
        shoe.cord([(x-3.5,y,h-.57),(x,y+.2,h+.39),(x+3.4,y-.34,h-.38)],.36,chalk,6)
    shoe.oval((x,-7.41,8.46),(2.53,.6,2.13),rubber,10,5)
    shoe.cord([(x-1.42,-8,8),(x,-8.09,9.26),(x+1.37,-8,8)],.31,hem,5)

def portrait():
    face = Piece('06 • Freckles','Neck',plain)
    face.lathe([(139,6.1,6.1,0,1),(146,5.46,5.76,0,1),(153,5.64,6,0,1.8),
                (157,6,6.42,0,2.4)],18,skin)
    def cheeks(p,a,i,c):
        x,y,z = p
        w = max(0,-cos(a))
        hollow = exp(-((abs(x)-4.25)/2.51)**2)
        y += hollow*w*(1.12*exp(-((z-158.75)/1.9)**2)-.82*exp(-((z-161)/1.25)**2))
        c = c.lerp(flush,.53*w*exp(-((z-158)/2.3)**2))
        beard = fade(156,151.8,z+2*w-1.6*abs(sin(a)))
        return (x,y,z), c.lerp(hair,beard*.77)
    face.lathe([(z,rx,ry,0,y) for z,rx,ry,y in [(149.6,2.75,3.8,8.36),
        (150.4,4.6,5.93,6.58),(152.1,6.79,7.23,5.01),(154.63,7.66,8.57,3.82),
        (157.4,8.38,9.58,2.48),(159.2,8.8,10.05,1.8),(161.25,8.89,10.47,1.43),
        (163.21,9.07,10.76,1.38),(166.52,9.35,10.81,1),(170,9,10,1),
        (173.6,7,8,1),(175,4,5,1)]],32,skin,cheeks)
    face.lathe([(156.79,1.37,1.47,0,12.25),(157.67,1.69,1.99,0,13.07),
                (158.56,1.52,1.81,0,12.99),(160.84,1,1.23,0,11.86),
                (163.72,1.13,.97,0,11.3)],13,skin*.97)
    for s in (-1,1):
        face.oval((s*1.35,13.02,157.52),(.91,1,.65),flush,9,5)
        face.oval((s*1.19,13.79,157.13),(.55,.34,.28),hair,8,4)
        face.oval((s*8.97,1.74,158.17),(1.77,1.84,3.17),skin,12,8,angle=-s*.18)
        face.oval((s*9.97,1.37,158.43),(.91,1.16,2.09),flush*.73,9,6)
        face.oval((s*10.31,1.69,157.88),(.58,.73,1),skin,8,5)
        face.oval((s*4,10.51,161.06),(1.97,.94,1.16),hair,14,7,angle=s*.08)
        face.oval((s*3.86,10.69,160.89),(1.74,1,.91),chalk,14,7)
        face.oval((s*3.53,11.48,161.08),(.81,.43,.98),dye('49402d'),12,7)
        face.oval((s*3.48,11.81,161.17),(.49,.2,.63),ink,9,6)
        face.oval((s*3.48-.19,11.99,161.49),(.2,.14,.21),chalk,6,4)
        face.cord([(s*1.62,11.96,163.08),(s*3.68,11.45,163.83),
                   (s*5.31,10.34,163.93),(s*6.79,8.86,163.12)],[.28,.6,.51,.1],hair,7)
        for i in range(7):
            x = random.uniform(2.6,6.21)
            face.oval((s*x,2.21+10*sqrt(1-(x/8.61)**2)+.71*exp(-((x-4.25)/2.51)**2),
                       random.uniform(157.8,159.5)),(.114,.1,.11),flush*.51,5,3)
    face.oval((0,12.12,154.16),(2,.51,.42),flush,12,5)
    face.cord([(-2.51,11.95,154.97),(-1.6,12.48,154.69),(0,12.64,154.63),
               (1.61,12.48,154.7),(2.68,11.96,155.21)],[.1,.135,.17,.13,.06],hair,6)

def curls():
    locks = Piece('07 • Chestnut curls','Neck',plain)
    locks.oval((0,-3.6,161.82),(10.58,9.8,9.35),hair*.7,24,12)
    locks.oval((0,-.8,167),(10.4,11.11,7.5),hair*.72,24,10)
    # Layered C and S locks curl in tangent planes around the nape.
    for count,span,h,r,length in [(12,1.05,156,10.61,2.05),(14,1.28,158.66,11.37,2.38),
                                  (17,1.35,161.68,10.39,2.25),(10,1.68,164.23,9.74,2.29),
                                  (10,1.05,166,9.72,1.61)]:
        for i in range(count):
            angle = (2*i/(count-1)-1)*span+random.uniform(-.056,.056)
            if h==166: angle += pi + .06*sin(i)
            n = Vector((sin(angle),-cos(angle),0))
            t = Vector((cos(angle),sin(angle),0))
            b = Vector((0,0,1))
            p = n*r + Vector((0,-.45 if h<166 else 1.53,h+random.uniform(-.85,.85)))
            curl = random.choice((-1,1))
            c = hair*random.uniform(.72,1.42)
            path, radii, shine = [], [], []
            for j in range(12):
                f = j/11
                a = f*5.04+.22
                q = p+n*(1.99*sin(f*pi)-1.04+f-2.6*fade(157,161,h)*max(0,cos(angle)))+t*(curl*length*sin(a))+b*(length*cos(a)+1-2*f)
                rad = (1.42+.41*sin(f*pi))*min(1.0,2.46*(1-f)+.046)
                if h==166:
                    q.z += .94*sin(i*1.75)-.68
                    q += t*(1.17*sin(i*1.12)) - n*max(0,q.z-165)*.88
                path.append(q)
                radii.append(rad)
                shine.append(q+n*rad*.944)
            locks.cord(path,radii,c,7)
            if i%2==0:
                locks.cord(shine,[r*.145 for r in radii],c*1.58,4)

def cap():
    hat = Piece('08 • Fisherman rib','Neck')
    ochre = dye('eb991d')
    def slouch(p,a,i,c):
        x,y,z = p
        f = fade(166,180,z)
        ribs = cos(52*a)
        d = .19*ribs + f*(.61*sin(8*a+.21*z)+.27*cos(5*a))
        wave = .39*cos(4*a)+.17*sin(7*a)
        c = c * (1+.37*ribs)*(.97+.073*cos(8*a+.2*z))
        return puff((x-2*f,y-4*f,z),a,d,.30*y-.086*x+wave), c
    hat.lathe([(z,r,r*1.04,0,-1.69) for z,r in [(163,9.41),(165,11.93),(168,12),
        (171,11.73),(173,10.94),(175,9.73),(176.8,8.18),(178,6.51),
        (179,4.63),(179.48,3.1),(179,1.64),(178.4,.74)]],156,ochre,slouch,repeats=2)
    hat.lathe([(z,r,r*1.036,0,-1.73) for z,r in [(162.4,11.71),(162.7,13.54),
        (163.5,13.72),(167,13.36),(168.23,12.71),(168.53,12.09)]],156,ochre*1.05,slouch,repeats=2)
    for angle in [-1.6,-.65,-.61,.14,.38,1.3,1.96]:
        h=random.uniform(163.8,166.2)
        path=[slouch((13.8*sin(angle+d),-1.73-13.66*cos(angle+d),h+d*9),angle+d,0,ink)[0]
              for d in (-.039,0,.039)]
        hat.cord(path,.21,hem,5)

def carrier():
    bag = Piece('Tomatoes','Handle')
    x = 20.6
    def crinkle(p,a,i,c):
        f = .44*sin(12*a+p[2]*.08)+.21*cos(18*a-p[2]*.06)
        return puff(p,a,f,.81*sin(5*a)), c*(1+.21*f)
    bag.lathe([(z,r,b,x,0) for z,r,b in [(34,4,4),(35,7,6),(39,9.42,7.3),(43,9.1,7.62),
        (49,8,6.31),(56,7.19,4.31),(59,6.67,3),(58,5.9,1.89),(54,4,1)]],36,dye('fff9e9'),crinkle)
    for s in (-1,1):
        for k in (-1,1):
            bag.cord([(x+s*4.68,k*2,56),(x+s*4,k*1.76,62),(x+s*2.7,k*1.38,68),
                      (x,k*.17,73.75)],[2.12,1.26,.94,.71],chalk,7)
    for k in (-1,1):
        bag.oval((x+k*1.27,-7.12,44.38),(2.57,1.17,3.54),dye('e43c29'),14,8,angle=-k*.13)
        bag.cord([(x+k*2.55,-8.07,46.84),(x,-8.07,47.51),(x+.58,-8,49.52)],
                 [.06,.56,.26],dye('407435'))
    bag.oval((x-2,-8.31,45.46),(.35,.15,.65),chalk,7,4)

def satchel():
    bag = Piece('Satchel','Chest')
    blue = dye('494b59')
    hide = dye('b07c48')
    def panels(p,a,i,c):
        return puff(p,a,.29*sin(6*a+p[2]/9),.43*cos(3*a)),weather(c,p,1.34)
    bag.lathe([(z,r,d,0,-18.54) for z,r,d in [(97,9,3.42),(98,13.23,6.34),(101,14.53,7),
        (109,14.69,7.38),(117,13.81,7.1),(125,12.41,6.42),(130,9,4.53),(132,4,2)]],32,blue,panels)
    bag.lathe([(z,r,d,0,-24.12) for z,r,d in [(99,8,1.63),(101,11.31,3.76),(111,11.02,3.62),
        (113,10.25,2.78),(114,7,1.73)]],26,blue*1.14,panels)
    for s in (-1,1):
        bag.cord([(s*9,-19,125),(s*12,-12,136),(s*14,-7,142),(s*14,0,144),
                  (s*14,8,141),(s*14,11,132),(s*17,9,114),(s*19,2,106),
                  (s*16,-9,103),(s*11,-17,103)],2.26,blue,9)
        bag.cord([(s*14,-19.75,101),(s*14.43,-19.75,113),(s*12.98,-19.75,123),
                  (s*9,-19.75,129),(s*6,-19.75,131),(0,-19.75,132)],.36,hide)
        bag.cord([(s*10.51,-25.5,110),(s*8.15,-26.91,110),(0,-28.11,110)],.29,hide)
        bag.cord([(0,-25.4,124.4),(s*3.4,-25.93,121),(0,-26.1,117.6)],.61,hide)
        bag.cord([(s*.76,-26.04,119.71),(s*.76,-25.89,122.12)],.28,hide)
    bag.cord([(-3,-19,130),(-3,-19,134),(0,-19,135),(3,-19,134),(3,-19,130)],.72,hem)

jumper()
Piece('Seat','Hips').oval((0,0,89),(18,10,9),pants,20,9)
for sign, side in [(-1,'.L'),(1,'.R')]:
    sleeve(sign,side)
    fingers(sign,side)
    trousers(sign,side)
    trainers(sign,side)
portrait()
curls()
cap()
carrier()
satchel()
for part in parts:
    if part.name.startswith(('01','02','04','Satchel')):
        spatter(part)
    if part.name.startswith(('06','07','08')):
        for p in part.v:
            p.z -= 2.45
            p.y += .77
bake()
print('Vertices:',sum(len(p.v) for p in parts))
target = ROOT/'public/models'
target.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(target/'survivor.glb'), export_animations=False,
                          export_vertex_color='ACTIVE', export_image_format='JPEG', export_jpeg_quality=90)
parts[-1].obj.hide_set(True)
parts[-1].obj.hide_render=True
# Frame the model on opening in Blender. Vertex dye is visible in solid mode.
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        view = area.spaces.active
        view.overlay.show_overlays = False
        view.shading.color_type = 'VERTEX'
        view.region_3d.view_distance = 3.04
        view.region_3d.view_location = (0,0,.91)
        view.region_3d.view_rotation = Vector((-.27,1,-.12)).to_track_quat('-Z','Y')
        view.clip_start = .005
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'survivor.blend'),compress=True)
