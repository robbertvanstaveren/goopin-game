"""Third survivor pass. Run in Blender with survivor-v2.blend open.
Sculpt in centimetres on the existing rig. All imported mesh data is local.
"""
from pathlib import Path
from math import sin, cos, pi, tau, sqrt, atan2
from random import Random
import sys
import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
assert Path(bpy.data.filepath).resolve() == HERE / 'survivor-v2.blend'
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from sculpt import Surface, rgb, g, fade, objects

rand = Random(2601)
up = Vector((0,0,1))


def spline(controls, steps=3):
    pts = [Vector(q) for q in controls]
    pts = [pts[0]] + pts + [pts[-1]]
    for a,b,c,d in zip(pts,pts[1:],pts[2:],pts[3:]):
        for i in range(steps):
            t = i/steps
            yield b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)))
    yield pts[-1]


def sweep(hair,path,width,c,loose=False):
    """Ribbon-like sections turn from the hairline towards each tip."""
    path = list(spline(path,2 if loose else 3))
    count = 6 if loose else 12
    prev = None
    twist = rand.uniform(-1.3,1.3)
    for i,p in enumerate(path):
        t = i/(len(path)-1)
        tangent = (path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
        if not i:
            axis = tangent.cross(Vector((p.x,p.y,.1))).normalized()
        else:
            axis = (axis - tangent*axis.dot(tangent)).normalized()
        side = tangent.cross(axis)
        radius = width*(.015+.98*sin(.59+2.55*t)**.86)*(1-.59*t*t)
        row = []
        for j in range(count):
            angle = tau*j/count
            a = angle+twist*t
            comb = cos(angle*4+.56*sin(t*5))
            offset = axis*cos(a)+side*sin(a)*(.65 if not loose else .83)
            pigment = c*(.85+.22*comb+.13*sin(angle*3))*(.64+.47*sin(pi*t*.8))
            row.append(hair.point(p+offset*(radius*(1+.085*comb)),pigment))
        if not i:
            hair.faces.append(row[::-1])
        hair.strip(prev,row,True)
        prev = row
    hair.faces.append(row)


def hairline():
    hair = Surface()
    dark = rgb('362922')
    hair.ellipsoid((0,-2.36,159.42),(10.58,10.96,9.96),dark*.54,28,12)
    hair.ellipsoid((0,1.62,165.48),(10.34,10.72,7.23),dark*.62,28,12)
    # Both sides grow from under the cap, folding over the layer below.
    for layer,count in enumerate((13,14,12)):
        for i in range(count):
            a = (2*i/(count-1)-1)*(1.26+layer*.095)+rand.uniform(-.067,.067)
            n = Vector((sin(a),-cos(a),0))
            t = Vector((cos(a),sin(a),0))
            center = n*(10.3+layer*.26)+up*(152.72+layer*1.73+1.34*abs(a)+rand.uniform(-.84,.49))
            sign = 1 if sin(3*a+layer*.73)+rand.uniform(-.83,.62)>0 else -1
            r = rand.uniform(1.67,2.52)
            drift = rand.uniform(-1.24,1.24)
            offset = rand.uniform(-.9,.75)
            def point(x,y,h):
                return center + t*(sign*x+drift*h*.42) + n*(y+offset) + up*h
            tips = [
                point(-r*.64,-1.62,4.76),
                point(-r,.13,2.58),
                point(-r*.51,1.43,.5),
                point(r*.47,2.23,-1.05),
                point(r,2.84,-1.41+drift*.52),
                point(r*1.19,2.96,-.41+drift*.55),
                point(r*.71,2.81,.61+drift*.55),
                point(r*.4,2.54,.18+drift*.44)]
            if i%3==1:
                tips = tips[:5]+[point(r*1.48,2.5,-.87+drift*.64),point(r*1.58,2.3,.16+drift*.55)]
            c = dark*rand.uniform(.98,1.74)
            sweep(hair,tips,rand.uniform(1.91,2.26),c)
            if i%3!=1:
                sweep(hair,[p+up*.37+n*.69-t*.37 for p in tips[1:]],.36,c*1.51,True)

    for s in (-1,1):
        def side(points, width, tint=1.3):
            sweep(hair,[(s*x,y,z) for x,y,z in points],width,dark*tint,width<.7)
        # Sideburn, curls tucked behind the ear, escaping wisps.
        side([(8,3,165),(8.83,6.21,161.4),(8.68,6.33,159.1),(8.31,5.34,157.5),
              (8.44,4.45,156.62),(8.79,4.32,156.9)],1.26)
        for k in range(4):
            h = 154.12+k*1.43+rand.uniform(-.42,.51)
            y = -2.94+.41*k
            side([(7,-2,h+4),(9.63,y,h+1.25),(11.64,y-.55,h-.68),
                  (13.24,y-1.42,h-.61),(13.37,y-2.37,h+.73),(12.32,y-1.97,h+1.2)],1.53)
        side([(8,-4,155),(10.9,-4.97,152.37),(13,-6.47,151.22),
              (15.16,-7,151.52),(15.61,-6.9,153.06)],.44,1.88)
        side([(9,1,160.4),(11,2,159.6),(10.19,4.54,159.32),(10.04,5.01,160.6)],1.14)
        side([(9.4,6,162.6),(10.27,8.35,161.67),(10.34,8.38,159.1),(9.61,7.62,158.33)],.3)
        for k in range(3):
            y = -2.96-k*1.63
            z = 152.22+k*.56
            side([(6.5,y,z+1.45),(9.42,y+.86,z+.16),(9.41,y-.56,z-1.11),
                  (11.43,y-1.47,z-1.21),(12.47,y-2.37,z+.21),(12.25,y-1.97,z+.97)],1.74,1.39)
    # Forelock falls diagonally from a left part. All tips stay above the lids.
    paths = [
        [(-4,8,165),(-6,10,162),(-9,9,161),(-10,6,162),(-9,5,163)],
        [(-3,9,165),(-6,11.43,163),(-7,12,161),(-6.43,11.8,159.96),(-5.71,11.44,160.21)],
        [(-4.46,10.27,164),(-3.59,12.23,162),(-1.63,13.55,161),(.26,13.46,161.38),(1,12.62,162.41)],
        [(-4.33,9.28,165),(-1.61,11.83,164),(.36,13.12,162.15),(2.7,13.59,161.74),(4.18,13.42,162.82),(3.3,13,163.51)],
        [(0,10,165),(3,12,163.8),(6,11.76,162.3),(7.16,11,160.37),(6.12,10.8,159.62),(5.77,11,160.12)],
        [(3,9,165),(5,11,163.22),(8.57,10.62,161.79),(9.88,10.8,162.33),(10,10.52,163.64)],
        [(5,7,164),(8,9.4,162.45),(9.38,9,160.88),(8.83,8.66,159.44),(8.22,8.85,159.81)]]
    for i,p in enumerate(paths):
        sweep(hair,p,1.81,dark*rand.uniform(1.23,1.53))
        sweep(hair,[Vector(q)+Vector((.21,.41,.42)) for q in p],.58,dark*1.73,True)
    # Blend the roots beneath the tilted, rolled brim.
    for p in hair.pos:
        x,y,z = p*100
        h = z-.346*y+.086*x
        distance = sqrt(x*x+(y+1.1)**2)
        limit = 11.57+.56*fade(-2,9,y)
        ratio = max(0,1-limit/max(.01,distance))*fade(159.42,163.17,h)
        p.x *= 1-ratio
        p.y = (p.y+.011)*(1-ratio)-.011
    hair.apply('07 • Chestnut curls')


def face_planes():
    # Keep the eyelid and iris geometry together under the same smooth warp.
    mesh = objects['06 • Freckles'].data
    for v in mesh.vertices:
        x,y,z = v.co*100
        u = abs(x)
        mask = fade(6,11,y)
        jaw = g(z-149.64,3.42)
        mouth = g(z-151.84,1.3)
        temple = g(u-3.68,2.6)
        brow = g(z-160.46,1.96)*temple
        z += mask*(.67*jaw-.14*brow+.046*x*mouth*g(x,3.1)
                   -.045*(z-158.36)*temple*g(z-158.36,1.52))
        y += mask*(.28*brow-.24*jaw+.11*g(z-155,1.73)*g(x,2.75))
        x *= 1+.018*mouth+.013*g(z-154.38,2.98)-.019*jaw
        v.co = Vector((x,y,z))*.01
    mesh.update()


def arm(s, gripping):
    """Same vertex order for both poses. Finger lengths are measured in cm."""
    h = Surface()
    skin = rgb('d18c6a')
    knuckle = rgb('bb7357')
    def xyz(x,y,z):
        return Vector((s*(20.6+x),y,z))

    # From the metacarpals up the wrist to just inside the rolled sleeve.
    rings = [(72.9,1.56,3.54,.56),(73.75,2.14,4.27,.26),(75.58,2.37,4.25,.04),
             (77.42,2.44,4.09,0),(79.61,2.32,3.69,-.11),(80.28,2.52,3.52,-.1),
             (81.35,2.38,3.28,-.06),(82.75,2.49,3.34,0),(87.2,2.96,3.85,0),
             (91.6,3.53,4.02,0),(96.83,4.02,4.29,0),(100.42,4.08,4.34,0),(105,3.33,3.63,0)]
    prev = None
    for z,rx,ry,cx in rings:
        row = []
        for j in range(24):
            a = tau*j/24
            y = -ry*cos(a)
            outer = sin(a)*s
            x = cx+outer*rx
            if outer>.18:
                x += .19*g(z-75,4.87)*cos(3.21*y+.14*z)
                x += .39*g(z-80.33,1.05)*g(y+2.03,1.85)
            shade = 1-.26*g(z-(93 if s>0 else 99),3.12)
            row.append(h.point(xyz(x,y,z),skin.lerp(knuckle,.48*g(z-74,2.1))*shade))
        h.strip(prev,row,True)
        if prev is None:
            h.faces.append(row[::-1])
        prev = row
    h.faces.append(prev)

    def finger(path,width,thumb=False):
        points = list(spline(path,3))
        # Frame follows the joints so nails stay on the back of each fingertip.
        prev = None
        for i,p in enumerate(points):
            t = i/(len(points)-1)
            direction = (points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
            axis = Vector((0,1,0)) if not thumb else Vector((-.5*s,.5,.16))
            outward = direction.cross(axis).normalized()*s
            if thumb:
                outward = axis.normalized()
                outward = (outward-direction*direction.dot(outward)).normalized()
            across = direction.cross(outward)
            radius = width*(1-.21*t+.1*g(t-.41,.09)+.055*g(t-.74,.065))
            radius *= sqrt(max(.01,1-fade(.86,1,t)))
            row = []
            for j in range(12):
                a = tau*j/12
                pos = p+radius*(outward*cos(a)+across*.94*sin(a))
                tint = skin.lerp(knuckle,.57*g(t-.4,.13)+.44*g(t-.74,.1))
                if cos(a)>.63 and .73<t<.97:
                    tint = rgb('e1a184')
                row.append(h.point(pos,tint*(.9+.1*cos(a))))
            h.strip(prev,row,True)
            if prev is None:
                h.faces.append(row[::-1])
            prev = row
        h.faces.append(prev)

    for i,(length,width) in enumerate([(5.56,.84),(7.13,.97),(7.78,1.05),(7.05,.99)]):
        y = (i-1.5)*1.99
        start = 74.26-.34*sin(i*.91)
        if gripping:
            path = [(0,y*.77,start+1.48),(1.16,y*.94,73.41),(1.38,y,71.22),
                    (-.36,y,70.54),(-2.01,y,71.37),(-2.86,y,73.04),(-1.77,y*.91,74.53)]
        else:
            bend = .81-.128*i
            path = [(0,y*.77,start+1.48),(.99,y*.94,start-.07*length),
                    (1.29,y*1.03,start-.35*length),(1.12-bend,y*1.08,start-.63*length),
                    (.74-2*bend,y*1.12,start-.79*length),(.43-3*bend,y*1.14,start-.88*length),
                    (-.14-3*bend,y*1.14,start-.89*length)]
        finger([xyz(*v) for v in path],width)
    thumb = [(-.71,2.16,78.78),(-1.61,3.37,77.18),(-2.42,3.94,75.78)]
    thumb += ([(-3.11,3.55,74.01),(-3.29,2.45,72.26),(-3.04,1.36,71.81)]
              if gripping else [(-2.81,4.76,74.37),(-3.33,5.07,73.16),(-3.52,5.21,72.43)])
    finger([xyz(*v) for v in thumb],1.29,True)
    return h


def hands():
    for s,side in [(-1,'.L'),(1,'.R')]:
        name = '03 • Hands'+side
        arm(s,False).apply(name,'Elbow'+side)
        if s>0:
            obj = objects[name]
            obj.shape_key_add(name='Basis')
            grip = obj.shape_key_add(name='Grip')
            for pt,p in zip(grip.data,arm(s,True).pos,strict=True):
                pt.co = p
            grip.value = 1
    # Draw the handles through the fist. The lower bag still pivots on Handle.
    for v in objects['Tomatoes'].data.vertices:
        x,y,z = v.co*100
        k = fade(62,71,z)
        x = 20.6+(x-20.6)*(1-.39*k)-.54*k
        v.co = Vector((x,y,z-.73*k))*.01


def occlude(obj):
    mesh = obj.data
    mesh.update()
    dye = mesh.color_attributes['Dye']
    tree = BVHTree.FromPolygons([v.co for v in mesh.vertices],
                                [list(p.vertices) for p in mesh.polygons])
    rays = []
    for i in range(32):
        z = (i+.5)/16-1
        radius = sqrt(1-z*z)
        rays.append(Vector((radius*cos(i*2.4),radius*sin(i*2.4),z)))
    for v in mesh.vertices:
        p = v.co+.00031*v.normal
        dark = 0
        for ray in rays:
            value = v.normal.dot(ray)
            if value <= .03:
                continue
            distance = tree.ray_cast(p,ray,.046)[3]
            if distance is not None:
                dark += value*(1-distance/.046)
        tint = dye.data[v.index]
        tint.color = (*[k*max(.24,1-dark*.087) for k in tint.color[:3]],1)


def refine(obj, seeds):
    """Add loops to cloth shells only. Leave stitches, rivets and grit intact."""
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    shells = set()
    for seed in seeds:
        todo = [bm.verts[seed]]
        while todo:
            v = todo.pop()
            if v in shells:
                continue
            shells.add(v)
            todo.extend(e.other_vert(v) for e in v.link_edges)
    assert 400 < len(shells) < 1600, (obj.name,len(shells))
    edges = [e for e in bm.edges if e.verts[0] in shells]
    bmesh.ops.subdivide_edges(bm,edges=edges,cuts=1,use_grid_fill=True,smooth=.52)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def sculpt_cloth(obj, fn):
    mesh = obj.data
    dye = mesh.color_attributes['Dye']
    for v in mesh.vertices:
        x,y,z = v.co*100
        x,y,z,shade = fn(x,y,z)
        v.co = Vector((x,y,z))*.01
        tint = dye.data[v.index]
        tint.color = (*[k*max(.31,shade) for k in tint.color[:3]],1)
    mesh.update()


def wrinkle(x, width):
    """Offset a gathered ridge and carve the compression line underneath it."""
    return g(x,width)-.89*g(x+width*1.35,width*.66)


def sweatshirt():
    top = objects['01 • Patched pullover']
    refine(top,[0,44*17+168*4])

    def pleats(x,y,z):
        a = atan2(x,-y)
        back = fade(0,-8,y)
        side = fade(6,19,abs(x))
        fall = fade(94,100,z)*fade(138,121,z)
        low = 1.17*wrinkle(z-100.5-2.24*sin(3*a)-.04*x,2.1)
        low += .67*wrinkle(z-107.71+3.15*cos(3*a-.45)-.21*x,2.23)
        vertical = (.57*cos(a*8-.11*z)+.27*sin(a*15+.06*z))*g(z-118,15)
        pinch = -1.02*g(abs(x)-13+.22*(z-115),1.83)*g(z-118,9.78)
        d = (low+vertical+pinch)*fall
        # The hood compresses against the collarbones and flares over the scapulae.
        hood = fade(125,132,z)*back*fade(16,12,abs(x))*fade(-11,-15,y)
        d += hood*(.83*wrinkle(z-136-.34*abs(x),1.51)-.48*g(x+2,1.22))
        shade = 1+.17*d-.25*g(z-98.2,1.26)-.13*side*fall
        y -= hood*.67
        z += .88*hood*fade(132,144,z)-1.4*side*g(z-96,7.8)
        z -= fade(13.5,20,abs(x))*fade(136,143,z)*1.12
        z -= .93*fade(143,149,z)*fade(1,8,y)
        shade *= 1-.25*g(z-141,3.7)*fade(11,18,abs(x))
        return x+d*sin(a), y-d*cos(a),z,shade

    sculpt_cloth(top, pleats)


def clothing(s, side):
    arm = objects['02 • Sleeve'+side]
    leg = objects['04 • Dungarees'+side]
    refine(arm,[0])
    refine(leg,[0])
    def sleeve(x,y,z):
        a = atan2(s*x-20.6,-y)
        h = z-(101 if s<0 else 94)
        # Broad shoulder cap over the upper arm. Its slope flows into the neck.
        d = .76*g(z-136.8,4.27) * (.58+.42*sin(a))
        d -= .43*g(z-128,3.8)*sin(3*a+.16*z)
        d += .52*g(z-120.62,8.7)*cos(5*a+.08*z)
        shoulder = fade(129,137,z)
        z += shoulder*(.46-.61*sin(a))+.8*g(z-138,3.25)
        folds = (.66*wrinkle(h-3.1-1.33*sin(2*a+.51),1.16)
                 +.92*wrinkle(h-7.64+.81*sin(2*a+.13)-.7*sin(a),1.66)
                 +.67*wrinkle(h-12.47+1.6*cos(a*2+1.8),1.42))
        # Keep the patch face smooth and let the bunching continue around it.
        patch = fade(101,107,z)*fade(120,115,z)*fade(1.44,.68,abs(a-.45)) if s>0 else 0
        d += folds*fade(.63,2,h)*(1-patch)
        d -= .43*g(h-5.31,1.07)
        z += 1.24*sin(2*a+.86)*g(h-8,5.25)*(1-patch)
        shade = 1+.19*d-.16*g(h-5.6,1.76)-.11*g(z-128.76,1.46)
        shade *= 1-.24*fade(137,144,z)
        return x+s*sin(a)*d, y-cos(a)*d,z,shade

    def knee(x,y,z):
        a = atan2(s*x-10.2,-y)
        # Each knee has its own diagonal stack of folds and a slight sag.
        back = fade(3,-7,y)
        crease = z-49.5-s*1.7-s*3.61*sin(a)-1.14*cos(2*a+.71*s)
        d = (.71*wrinkle(crease,2.1)+.43*wrinkle(crease+5.25,2.13))*back
        d += .74*wrinkle(z-57.13+4.16*cos(2*a+.68*s),2.82)
        d += .54*wrinkle(z-68-5.1*sin(2*a+.7*s),2.6)
        d += .74*cos(a*5-.084*z)*g(z-39.2,6)
        d *= fade(31,35,z)*fade(78,72,z)
        # The two hems sit at slightly different heights.
        z += s*.53*g(z-30.5,4.55)
        shade = 1+.26*d-.16*g(z-33.12,1.38)
        if z>77 and y< -8:
            shade *= 1+.067*sin(1.36*x-.54*z)*cos(.64*z)
        return x+s*sin(a)*d, y-cos(a)*d,z,shade
    sculpt_cloth(arm,sleeve)
    sculpt_cloth(leg,knee)


def attach(obj, trim, bone):
    mesh = obj.data
    base = len(mesh.vertices)
    # Preserve the garment UVs. Extra trim samples a small area of the same cloth.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    points = [bm.verts.new(p) for p in trim.pos]
    for ids in trim.faces:
        f = bm.faces.new([points[k] for k in ids])
        f.smooth = True
    bm.to_mesh(mesh)
    bm.free()
    dye = mesh.color_attributes['Dye']
    for i in range(len(trim.pos)):
        dye.data[base+i].color = trim.dye[4*i:4*i+4]
    obj.vertex_groups[bone].add(list(range(base,len(mesh.vertices))),1.,'REPLACE')
    mesh.update()


def shoes(s,side):
    obj = objects['05 • Canal shoes'+side]
    mesh = obj.data
    trim = Surface()
    center = 10.2*s
    lace = rgb('ebdaba')
    rubber = rgb('ad966d')
    ink = rgb('373b43')
    def pt(x,y,z):
        return Vector((center+x-.031*s*(y+6),y,z))

    # The first twenty rings make up the sole, canvas, heel and ankle piping.
    # Lift the five existing lace bars to follow the instep and add their returns.
    dye = mesh.color_attributes['Dye']
    for v in mesh.vertices:
        x,y,z = v.co*100
        xx = x-center+.031*s*(y+6)
        color = dye.data[v.index]
        tone = Vector(color.color[:3])
        if 512<=v.index<602:
            i = (v.index-512)//18
            h = 7.54+i*.85
            off = (v.index-512)%18//6
            yy = 12.51-i*1.51
            x -= .031*s*(y+6)
            y += [.45,0,-.45][off]
            z += [.43,.71,.83][off]
            tone = lace*(.71+.16*cos((v.index%6)*pi/3))
        if v.index<440:
            z += .37*fade(3,8,z)*g(y-2.9,3.8)
            tone *= 1-.22*g(z-3.54,.48)-.17*g(y-8.37,3.78)
            dirt = fade(6,1,z)*(.24+.27*sin(xx*5-y*1.2)**4)
            tone = tone.lerp(rubber*.62,dirt)
        v.co = Vector((x,y,z))*.01
        color.color = (*tone,1)
    for i in range(5):
        h,y = 7.54+i*.85,12.51-i*1.51
        for sign in (-1,1):
            trim.ellipsoid(pt(3.41*sign,y,h+.01),(.69,.77,.34),ink,8,4)
        trim.strand([pt(-3.39,y-.32,h+.14),pt(0,y-.36,h+1.36),pt(3.4,y+.28,h+.14)],
                    [.31,.35,.31],lace,7)
    for sign in (-1,1):
        bow = [(0,6.28,12.47),(1.91,6.03,13.23),(3.97,6.51,13.39),(4.34,7.36,12.91),
               (3.17,7.4,12.67),(1.13,6.89,12.81),(0,6.41,12.57)]
        loop = list(spline([pt(sign*x,y,z) for x,y,z in bow],2))
        trim.strand(loop,[.27]*len(loop),lace,6)
        strand = list(spline([pt(0,6.41,12.77),pt(sign*1.97,7.55,12.31),
                              pt(sign*4.77,7.54,10.64),pt(sign*5.87,8.35,7.65)]))
        trim.strand(strand,[.23]*len(strand),lace,6)
    trim.ellipsoid(pt(0,6.66,12.75),(.88,.7,.66),lace,9,5)
    arc = [(6.33*(1-.13*cos(a))*sin(a),5.8-13.84*cos(a)) for a in [tau*i/48 for i in range(49)]]
    rim = [pt(x,y,3.01+.83*fade(12,20,y)) for x,y in arc]
    trim.strand(rim,[.16]*len(rim),rubber*.66,5)
    # Splashes near the heels and a worn stripe where the sole meets the canvas.
    for _ in range(38):
        x = rand.uniform(-4.42,4.42)
        y = 5.8-13.92*sqrt(1-(x/5.62)**2)
        r = rand.uniform(.1,.34)
        trim.ellipsoid(pt(x,y,rand.uniform(.46,2.38)),(r,.18,r*.84),rubber*.36,5,3)
    attach(obj,trim,'Foot'+side)


def soften_shoulder(obj):
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    upper = [v for v in bm.verts if v.co.z>1.31]
    # Remove the flat fan at the sleeve head and roll the cap under the yoke.
    for _ in range(4):
        bmesh.ops.smooth_vert(bm,verts=upper,factor=.62,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    for v in upper:
        x,y,z = v.co*100
        k = fade(135,144,z)
        x *= 1-.046*k
        z += k*(1.46-.18*(abs(x)-19)-.024*y*y)
        z += .74*g(z-138,3.8)*fade(17,26,abs(x))
        v.co = Vector((x,y,z))*.01
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def hoodie_details():
    obj = objects['01 • Patched pullover']
    trim = Surface()
    for s in (-1,1):
        # Draw cords continue into grommets in the raised hood.
        path = [Vector((s*x,y,z)) for x,y,z in [(6,10,144),(6.34,9.08,145.21),(6.48,7.85,146.79)]]
        trim.strand(path,[.326,.34,.31],rgb('c79a65'),7)
        trim.ellipsoid(path[-1],(.67,.58,.71),rgb('594438'),8,4)
    attach(obj,trim,'Chest')


def save():
    bag = objects['Satchel']
    bag.hide_set(False)
    bag.hide_render = False
    bpy.ops.export_scene.gltf(filepath=str(HERE.parents[1]/'public/models/survivor.glb'),
                              export_animations=False, export_vertex_color='ACTIVE',
                              export_image_format='JPEG',export_jpeg_quality=90)
    bag.hide_set(True)
    bag.hide_render = True
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active.region_3d
            view.view_location = (0,0,1.13)
            view.view_distance = 2.45
            view.view_rotation = Vector((-.48,1,-.12)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'survivor-v3.blend'),compress=True)


hairline()
face_planes()
hands()
sweatshirt()
for sign,side in [(-1,'.L'),(1,'.R')]:
    clothing(sign,side)
    soften_shoulder(objects['02 • Sleeve'+side])
    shoes(sign,side)
hoodie_details()
for name in ['07 • Chestnut curls','03 • Hands.L','03 • Hands.R']:
    occlude(objects[name])
save()
