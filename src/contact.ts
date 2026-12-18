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
  patch('contact:west', [
    [-50.5, 0.008, 12.6, 7.6, 2.4, 0.95],
    [-51, 0.008, 4.4, 4.7, 1.8, 0.72],
    [-54.2, 0.007, 34, 2.8, 1.72, 0.88],
    [-56.2, 0.007, 38, 1.4, 4.2, 0.72],
    [-46, 0.007, 36, 1.6, 0.88, 0.72],
    [-50, 0.007, 41.5, 2.2, 1.07, 0.72],
    [-29, 0.008, 32.4, 1.4, 1.05, 0.72],
    [-28, 0.008, 40.5, 1.7, 1.1, 0.76],
    [-8.1, 0.008, 36.4, 2.3, 1.5, 0.66],
    ...[-31.2, -26.2, -22.6].map((x) => [x, 0.007, 10.7, 3.8, 2.05, 0.72]),
    ...[
      [-32.2, 30.8],
      [-25, 30],
      [-20.8, 34.5],
      [-32.2, 36.5],
      [-26.5, 35.6],
      [-32.5, 42.5],
    ].flatMap(([x, z]) => [
      [x, 0.007, z, 1.35, 1.35, 0.8],
      [x, 0.007, z, 3.7, 3.7, 0.35],
    ]),
  ])
  return patch('contact:feet', [
    [0, 0.013, 0, 0.68, 0.55, 0.69],
    [-0.12, 0.014, 0, 0.17, 0.24, 0.53],
    [0.12, 0.014, 0, 0.17, 0.24, 0.53],
  ])
}
