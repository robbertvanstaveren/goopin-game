import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('each plant family has instancing variants and embedded alpha cutouts', () => {
  const file = readFileSync(new URL('../public/models/hedgerow.glb', import.meta.url))
  expect(file.toString('ascii', 0, 4)).toBe('glTF')
  expect(file.readUInt32LE(8)).toBe(file.length)
  const model = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
  for (const name of ['fern', 'nettle', 'grass', 'shrub']) {
    const variants = model.nodes.filter((n) => n.name.startsWith(name + '_'))
    expect(variants.length).toBeGreaterThanOrEqual(2)
    for (const node of variants) {
      for (const prim of model.meshes[node.mesh].primitives) {
        expect(prim.attributes.TEXCOORD_0).toBeDefined()
        const mat = model.materials[prim.material]
        expect(['BLEND', 'MASK']).toContain(mat.alphaMode)
        const texture = model.textures[mat.pbrMetallicRoughness.baseColorTexture.index]
        const img = model.images[texture.source]
        expect(img.mimeType).toBe('image/png')
        expect(img.bufferView).toBeDefined()
      }
    }
  }
})

test('the material pairs and sky ship locally as JPEGs', () => {
  const files = ['kloofendal_48d_partly_cloudy_puresky']
  for (const id of [
    'brown_mud_02',
    'leafy_grass',
    'old_planks_02',
    'green_metal_rust',
    'denim_fabric_03',
    'bark_willow_02',
    'factory_brick',
  ]) {
    files.push(id + '_diff_1k', id + '_nor_dx_1k')
  }
  for (const name of files) {
    const file = readFileSync(new URL('../public/scans/' + name + '.jpg', import.meta.url))
    expect(file.readUInt16BE(0), name).toBe(0xffd8)
    expect(file.readUInt16BE(file.length - 2), name).toBe(0xffd9)
  }
})

test('the renderer distinguishes shader programs with different samplers', async () => {
  const { NullEngine } = await import('@babylonjs/core/Engines/nullEngine')
  const { Scene } = await import('@babylonjs/core/scene')
  const { weather } = await import('../src/finish')
  const engine = new NullEngine()
  const scene = new Scene(engine)
  try {
    weather(scene)
    const keys = ['Roadside', 'Willow', 'Weave', 'Thicket', 'Glazing', 'Paintwork'].map((name) => {
      const plugin = scene.materials.map((m) => m.pluginManager?.getPlugin(name)).find(Boolean)
      expect(plugin, name).toBeDefined()
      return plugin.getClassName()
    })
    expect(new Set(keys).size).toBe(keys.length)
  } finally {
    scene.dispose()
    engine.dispose()
  }
})
