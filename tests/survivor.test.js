import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// Guard the interface between the editable Blender rig and the in-game poses.
const file = readFileSync(new URL('../public/models/survivor.glb', import.meta.url))
const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))

test('survivor is a self-contained glTF 2 model with baked fabric and joint weights', () => {
  expect(file.toString('ascii', 0, 4)).toBe('glTF')
  expect(file.readUInt32LE(4)).toBe(2)
  expect(file.readUInt32LE(8)).toBe(file.length)
  expect(gltf.buffers.every((b) => !b.uri)).toBe(true)
  expect(gltf.images[0].bufferView).toBeDefined()
  for (const mesh of gltf.meshes) {
    for (const { attributes } of mesh.primitives) {
      expect(Object.keys(attributes)).toEqual(
        expect.arrayContaining(['NORMAL', 'COLOR_0', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0']),
      )
    }
  }
})

test('the game can pose each joint and change bags independently', () => {
  const names = gltf.skins[0].joints.map((index) => gltf.nodes[index].name)
  const limbs = ['L', 'R'].flatMap((side) =>
    ['Arm', 'Elbow', 'Thigh', 'Shin', 'Foot'].map((j) => j + '.' + side),
  )
  expect(names).toEqual(expect.arrayContaining(['Hips', 'Chest', 'Neck', 'Handle', ...limbs]))
  for (const name of ['Tomatoes', 'Satchel']) {
    const node = gltf.nodes.find((node) => node.name === name)
    expect(node.mesh).toBeDefined()
    expect(node.skin).toBe(0)
  }
  for (const [name, y] of [
    ['Hips', 0.892],
    ['Shin.L', -0.41],
    ['Foot.R', -0.4],
  ]) {
    expect(gltf.nodes.find((n) => n.name === name).translation[1]).toBeCloseTo(y, 4)
  }
})

test('the face starts with open eyes and shares textured skin with both hands', () => {
  const mesh = (name) => gltf.meshes.find((m) => m.name === name)
  const head = mesh('06 • Freckles')
  const index = head.extras.targetNames.indexOf('Blink')
  expect(index).toBeGreaterThanOrEqual(0)
  expect(head.weights[index]).toBe(0)
  expect(head.primitives[0].targets[index].POSITION).toBeDefined()
  const skin = head.primitives[0].material
  for (const side of ['L', 'R']) expect(mesh('03 • Hands.' + side).primitives[0].material).toBe(skin)
  const material = gltf.materials[skin]
  for (const texture of [material.normalTexture, material.pbrMetallicRoughness.baseColorTexture]) {
    expect(gltf.images[gltf.textures[texture.index].source].bufferView).toBeDefined()
  }
})

test('the carrier hand has the grip pose used when switching bags', () => {
  const hand = gltf.meshes.find((m) => m.name === '03 • Hands.R')
  const index = hand.extras.targetNames.indexOf('Grip')
  expect(index).toBeGreaterThanOrEqual(0)
  expect(hand.primitives[0].targets[index].POSITION).toBeDefined()
})

test('the head and curls are skinned to the neck and the hair has an embedded fibre map', () => {
  const skin = gltf.skins[0]
  const neck = skin.joints.findIndex((j) => gltf.nodes[j].name === 'Neck')
  const binStart = 20 + file.readUInt32LE(12) + 8
  for (const name of ['06 • Freckles', '07 • Chestnut curls']) {
    const node = gltf.nodes.find((n) => n.name === name)
    expect(node.skin).toBe(0)
    const prim = gltf.meshes[node.mesh].primitives[0]
    const accessor = gltf.accessors[prim.attributes.JOINTS_0]
    const view = gltf.bufferViews[accessor.bufferView]
    const offset = binStart + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0)
    const bytes = accessor.componentType === 5121 ? 1 : 2
    for (let i = 0; i < accessor.count; i += 113) {
      expect(file.readUIntLE(offset + i * (view.byteStride ?? 4 * bytes), bytes)).toBe(neck)
    }
    if (name.includes('curls')) {
      const material = gltf.materials[prim.material]
      expect(material.alphaMode).toBe('MASK')
      expect(material.alphaCutoff).toBeGreaterThan(0)
      const texture = material.pbrMetallicRoughness.baseColorTexture
      expect(gltf.images[gltf.textures[texture.index].source].mimeType).toBe('image/png')
      expect(gltf.images[gltf.textures[texture.index].source].bufferView).toBeDefined()
    }
  }
})
