"""Pack a small selection of Poly Haven CC0 foliage into one game GLB.
Use Blender background mode with each 1k glTF, .bin, diffuse and alpha JPEG
in output/flora. See the asset register for the source identifiers.
"""
import json
from pathlib import Path
import bpy
import numpy as np

root=Path(__file__).resolve().parents[2]
src=root/'output/flora'
bpy.ops.wm.read_factory_settings(use_empty=True)
for name, variants, pixels in [
    ('fern_02',[0,2],768),
    ('shrub_02',[0,1,3],768),
    ('grass_medium_01',[3,4,6],512),
    ('nettle_plant',[0,4],512)
]:
    # The published glTF uses JPEG and loses leaf cutouts. Reunite the
    # original opacity and colour channels in the model's base colour map.
    data=json.loads((src/(name+'_1k.gltf')).read_text())
    for key in ['images','textures','materials','samplers']: data.pop(key,None)
    for mesh in data['meshes']:
        for p in mesh['primitives']: p.pop('material',None)
    data['nodes']=[data['nodes'][i] for i in variants]
    data['scenes'][0]['nodes']=list(range(len(variants)))
    temp=src/(name+'_subset.gltf')
    temp.write_text(json.dumps(data))
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str(temp))
    objects=list(bpy.context.selected_objects)
    assert len(objects)==len(variants)
    channels=[]
    for role in ('diff','alpha'):
        image=bpy.data.images.load(str(src/(name+'_'+role+'_1k.jpg')))
        image.colorspace_settings.name='Non-Color'
        image.scale(pixels,pixels)
        channels.append(np.array(image.pixels[:],dtype='f').reshape(-1,4))
    rgba=channels[0]
    rgba[:,3]=channels[1][:,0]
    rgba[rgba[:,3]<.12,:]=0
    rgba[rgba[:,3]>.67,3]=1
    img=bpy.data.images.new(name,pixels,pixels,alpha=True)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    m=bpy.data.materials.new(name)
    m.surface_render_method='DITHERED'
    nodes=m.node_tree.nodes
    tex=nodes.new('ShaderNodeTexImage')
    tex.image=img
    bsdf=nodes.get('Principled BSDF')
    m.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color'])
    m.node_tree.links.new(tex.outputs['Alpha'],bsdf.inputs['Alpha'])
    for o in objects:
        o.location=(0,0,0)
        o.data.materials.clear()
        o.data.materials.append(m)
        print(o.name, o.dimensions[:])
bpy.ops.export_scene.gltf(filepath=str(root/'public/models/hedgerow.glb'),export_animations=False,
    export_image_format='AUTO',export_yup=True)
