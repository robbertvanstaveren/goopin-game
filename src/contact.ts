import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import type { Scene } from '@babylonjs/core/scene'

// Grounding for objects in shade, including the camper under the willow.
export function contact(scene: Scene) {
  const material = new StandardMaterial('ambient occlusion', scene)
  material.disableLighting = true
  material.emissiveColor = new Color3(0.085, 0.061, 0.033)
  material.backFaceCulling = false
  material.disableDepthWrite = true
  function patch(name: string, blobs: number[][]) {
    const data = new VertexData()
    const colors: number[] = [],
      positions: number[] = [],
      indices: number[] = [],
      normals: number[] = []
    for (const [x, y, z, rx, rz, a] of blobs) {
      const offset = positions.length / 3
      for (let j = 0; j <= 4; j++)
        for (let i = 0; i < 24; i++) {
          const angle = (i * Math.PI) / 12
          positions.push(x + (Math.sin(angle) * rx * j) / 4, y, z + (Math.cos(angle) * rz * j) / 4)
          normals.push(0, 1, 0)
          colors.push(1, 1, 1, a * (1 - j / 4) ** 1.35)
          const k = offset + j * 24 + i,
            n = offset + j * 24 + ((i + 1) % 24)
          if (j) indices.push(k, n, n - 24, k, n - 24, k - 24)
        }
    }
    data.positions = positions
    data.colors = colors
    data.indices = indices
    data.normals = normals
    const m = new Mesh(name, scene)
    data.applyToMesh(m)
    m.material = material
    m.isPickable = false
    m.hasVertexAlpha = true
    return m
  }
  patch('contact:camp', [
    [1.55, 0.007, 1.75, 0.79, 0.79, 0.83],
    [2.86, 0.008, 1.85, 1.12, 2.14, 0.65],
    [2.26, 0.009, 1.35, 0.27, 0.25, 0.89],
    [4.8, 0.008, 2.8, 2, 2, 0.61],
    [-2.4, 0.007, 13, 1.88, 0.6, 0.51],
    [0, 0.008, 24, 3.8, 1.49, 0.62],
    ...[-1, 1].flatMap((k) => [
      [1.66 * k, 0.009, 23.67, 0.43, 0.45, 0.69],
      [1.66 * k, 0.009, 24.33, 0.43, 0.45, 0.69],
      [1.52 * k, 0.905, 24.22, 0.42, 0.29, 0.7],
      [2.93 * k, 0.011, 22, 1.35, 8, 0.95],
    ]),
  ])
  return patch('contact:feet', [
    [0, 0.013, 0, 0.68, 0.55, 0.69],
    [-0.12, 0.014, 0, 0.17, 0.24, 0.53],
    [0.12, 0.014, 0, 0.17, 0.24, 0.53],
  ])
}
