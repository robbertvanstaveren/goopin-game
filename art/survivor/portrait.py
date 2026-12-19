"""Refine the face and comb the hair of survivor-v4. Dimensions in cm."""
from math import sin, cos, pi, tau
from pathlib import Path
from random import Random
import sys
import bpy
import bmesh
import numpy as np
from mathutils import Vector

HERE = Path(__file__).resolve().parent
assert Path(bpy.data.filepath).resolve() == HERE / 'survivor-v4.blend'
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from sculpt import Surface, g, fade, objects, rgb

rng = Random(774)
head = objects['06 • Freckles']
hair = objects['07 • Chestnut curls']


def face():
    # Keep the whites, lashes and lower lid attached as the socket narrows.
    mesh = head.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    shell = set()
    queue = [bm.verts[22*13]]
    while queue:
        v = queue.pop()
        if v not in shell:
            queue.extend(e.other_vert(v) for e in v.link_edges)
            shell.add(v)
    assert len(shell) > 3000
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.verts[0] in shell],
                              cuts=1, use_grid_fill=True, smooth=.47)
    bm.to_mesh(mesh)
    bm.free()
    dye = mesh.color_attributes['Dye']
    for v in mesh.vertices:
        x, y, z = v.co*100
        u = abs(x)
        s = 1 if x > 0 else -1
        mask = fade(5, 9.5, y)
        h = z - (158.44+.085*s)
        eye = fade(.12, 1.77, u)*fade(8.7, 5.61, u)*fade(2.95, .98, abs(h))
        arch = g(u-3.85, 2.75)*g(h-2.6, 1.05)
        jaw = g(z-149.7, 2.28)
        chin = g(z-148.9, 1.6)*g(x, 2.4)
        crease = g(u-2.1-.23*(154-z), .39)*g(z-153.4, 1.4)
        x -= s*mask*eye*(.28+.18*(u-3.73))
        z -= mask*(eye*.19*h+.72*arch+.44*jaw+.12*chin)
        y += mask*(-.27*eye+.155*arch+.22*chin-.15*crease
                   +.28*g(u-4.3, 2.)*g(z-155.25, 1.2)-.18*g(u-5.8, 1.8)*g(z-152, 1.35))
        v.co = Vector((x, y, z))*.01
        d = dye.data[v.index]
        circles = g(h+.83, .51)*g(u-3.97, 1.96)
        shade = (.31*circles+.34*g(h-.6, .54)*eye+.21*arch+.19*crease+
                 .3*jaw+.21*g(z-150.5, .47)*g(u, 1.9))
        c = Vector(d.color[:3])*(1-mask*shade)*rng.uniform(.942, 1.05)
        c.x *= 1-.18*jaw-.12*g(z-153.2,.51)*g(x,2.4)
        c.z *= 1+.17*circles
        d.color = (*c, 1)
    mesh.update()


def stubble():
    from mathutils.bvhtree import BVHTree
    mesh = head.data
    surface = Surface()
    surface.pos = [v.co.copy() for v in mesh.vertices]
    surface.dye = [v for d in mesh.color_attributes['Dye'].data for v in d.color]
    surface.faces = [tuple(f.vertices) for f in mesh.polygons]
    tree = BVHTree.FromPolygons(surface.pos, surface.faces)
    # Trimmed irregular beard, laying along the contour of the cheeks.
    for i in range(1950):
        x = rng.uniform(-7.9, 7.9)
        u = abs(x)
        z = rng.uniform(147.55, 154.4)
        moustache = 152.48 < z < 153.55 and .31 < u < 2.67
        if not moustache and z > 150.41 + 3.9*fade(2.56, 6.62, u):
            continue
        p = tree.ray_cast(Vector((x*.01, .25, z*.01)), Vector((0,-1,0)), .20)[0]
        if p is None:
            continue
        p *= 100
        s = 1 if x > 0 else -1
        direction = Vector((s*rng.uniform(-.07, .033), .07, -rng.uniform(.079, .194)))
        if moustache:
            direction.x = .093*s
        tone = rng.choice(['48312a', '774b3d', '583527', '704a39'])
        surface.strand([p, p+direction], [.024, .006], rgb(tone), 3)
    for s in (-1, 1):
        for i in range(130):
            t = rng.uniform(-.99, .98)
            x = s*(3.92 + 2.29*t)
            z = 159.72+.35*(1-t*t)+s*.17-.23*t+rng.uniform(-.22, .21)
            p = tree.ray_cast(Vector((x*.01, .25, z*.01)), Vector((0,-1,0)), .195)[0]
            if p is None:
                continue
            p *= 100
            direction = Vector((s*rng.uniform(.19, .41), -.08*t, .069-.22*t))
            surface.strand([p, p+direction*.46+Vector((0,.06,.04)), p+direction],
                           [.024,.035,.005], rgb(rng.choice(['301f17', '442d21', '5c3921'])), 3)
    head.vertex_groups.clear()
    surface.apply(head.name)


def fibres(mat):
    # A continuous greyscale fibre atlas. Periodic texture across the UV seam.
    n = 512
    v, u = np.mgrid[0:n, 0:n]/n*tau
    f = u + .014*np.sin(2*v+np.sin(5*u)) + .005*np.sin(11*u+v)
    val = .67 + .058*np.cos(f*14+np.sin(3*v))
    for k in (22, 38, 57, 78, 93, 122, 147, 177):
        val += .059*np.sin(k*f+2*np.sin(v*3+np.sin(u*7)+k))
    pixels = np.ones((n, n, 4), dtype=np.float32)
    pixels[:, :, :3] = np.clip(val, .21, 1)[:, :, None]
    image = bpy.data.images.new('Chestnut fibres', width=n, height=n)
    image.pixels.foreach_set(pixels.ravel())
    image.pack()
    nodes = mat.node_tree.nodes
    link = mat.node_tree.links.new
    shader = nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = .78
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = image
    tex.location = (-690, 250)
    mix = nodes.new('ShaderNodeMixRGB')
    mix.location = (-342, 160)
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = 1
    link(tex.outputs[0], mix.inputs[1])
    link(shader.inputs['Base Color'].links[0].from_socket, mix.inputs[2])
    link(mix.outputs[0], shader.inputs['Base Color'])


def comb():
    mesh = hair.data
    surf = Surface()
    surf.pos = [v.co.copy() for v in mesh.vertices]
    surf.faces = [tuple(f.vertices) for f in mesh.polygons]
    surf.dye = [c for d in mesh.color_attributes['Dye'].data for c in d.color]
    uv = {}
    # Each capped sweep in tailor.py is one lock. Keep its silhouette, then
    # scatter narrow, independent strands following the local moving frame.
    caps = sorted((min(p), len(p)) for p in surf.faces if len(p) in (6, 12))
    assert len(caps) % 2 == 0
    for (a, n), (b, m) in zip(caps[::2], caps[1::2]):
        assert n == m and (b-a) % n == 0
        length = (b-a)//n
        center = []
        for i in range(a, b+1, n):
            t = (i-a)/(b-a)
            c = sum(surf.pos[i:i+n], Vector())/n
            lift = .014*fade(.068, .112, c.y)*fade(1.57, 1.6, c.z)
            center.append(c + Vector((0, 0, lift)))
            for j in range(n):
                v = i+j
                uv[v] = (j/n, t)
                width = .81 + .064*sin(t*4+j*11)
                surf.pos[v] = center[-1]+(surf.pos[v]-c)*width
                for channel in range(3):
                    surf.dye[v*4+channel] *= 1.93
        if n == 6:
            continue
        for k in range(6):
            index = k*2+rng.random()
            slack = rng.uniform(.06, .48)
            strand = []
            for j, c in enumerate(center):
                t = j/length
                phase = index+.55*sin(pi*2*t+index)
                left = int(phase+n)
                p = surf.pos[a+n*j+left%n].lerp(surf.pos[a+n*j+(left+1)%n], phase+n-left)
                radial = p-c
                drift = .0014*sin(t*10+k)*sin(pi*t)
                strand.append((c+radial*(1.09+slack*sin(pi*t))+radial.normalized()*drift)*100)
            tint = rgb(rng.choice(['503320','533923','39251c','30231d','73462c']))
            size = rng.uniform(.019, .042)
            surf.strand(strand, [size*(.15+.85*sin(pi*i/length)**.6) for i in range(length+1)], tint, 3)
    hair.vertex_groups.clear()
    surf.apply(hair.name)
    mesh = hair.data
    layer = mesh.uv_layers['Canvas']
    for poly in mesh.polygons:
        if len(poly.vertices) != 4 or poly.vertices[0] not in uv:
            continue
        coords = [uv[k] for k in poly.vertices]
        seam = max(u for u, t in coords)-min(u for u, t in coords) > .5
        for index, (u, t) in zip(poly.loop_indices, coords):
            layer.data[index].uv = (1 if seam and u == 0 else u, t)
    mesh.materials[0] = mesh.materials[0].copy()
    fibres(mesh.materials[0])


face()
comb()
stubble()
bag = objects['Satchel']
bag.hide_set(False)
bag.hide_render = False
bpy.ops.export_scene.gltf(filepath=str(HERE.parents[1]/'public/models/survivor.glb'),
    export_animations=False, export_vertex_color='ACTIVE', export_image_format='JPEG', export_jpeg_quality=93)
bag.hide_set(True)
bag.hide_render = True
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'survivor-v5.blend'), compress=True)
